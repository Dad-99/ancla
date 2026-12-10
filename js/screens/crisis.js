// Modo crisis: casi vacío. Una pregunta, tres respuestas grandes. Si no tocan nada, no pasa nada.
import { t, settings } from '../state.js';
import { icon } from '../icons.js';

export default function crisis(main, { swap, go }) {
  // Si la persona eligió un anclaje preferido, voy directo ahí (sin dejar historial).
  const a = settings().anchor;
  if (a && a !== 'ask') { swap(a, { dim: true }); return; }

  main.innerHTML = `
    <div class="crisis">
      <p class="lead">${t('crisis.ask')}</p>
      <button class="choice" data-to="respirar"><span class="chipic" style="--tc:var(--a1)">${icon('ear')}</span><span>${t('crisis.noise')}</span></button>
      <button class="choice" data-to="tarjetas"><span class="chipic" style="--tc:var(--a5)">${icon('mouth')}</span><span>${t('crisis.noTalk')}</span></button>
      <button class="choice" data-to="mirar"><span class="chipic" style="--tc:var(--a2)">${icon('eye')}</span><span>${t('crisis.look')}</span></button>
      <p class="idle" aria-live="polite"></p>
    </div>`;
  main.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => go(b.dataset.to, { dim: b.dataset.to !== 'tarjetas' })));

  // A los 20 s sin tocar nada: solo un texto pequeño. Sin sonido, sin alertas.
  const idle = main.querySelector('.idle');
  let timer;
  const arm = () => { clearTimeout(timer); timer = setTimeout(() => { idle.textContent = t('crisis.idle'); }, 20000); };
  arm();
  main.addEventListener('pointerdown', arm);
  return { stop: () => clearTimeout(timer) };
}
