// Modo crisis: casi vacío. Una pregunta, cuatro respuestas grandes. Si no tocan nada, no pasa nada.
import { t, settings } from '../state.js';
import { icon } from '../icons.js';
import { getAll, put, saveSnap } from '../storage.js';

export default function crisis(main, { swap, go }) {
  // Si la persona eligió un anclaje preferido, voy directo ahí (sin dejar historial).
  // Anoto que empezó una crisis (solo la hora, en el teléfono) para ofrecer "Recuperarme" después.
  // Si ya anoté una hace menos de 30 minutos, no anoto otra.
  getAll('crises').then(async (rows) => {
    let last = rows.sort((x, y) => y.start - x.start)[0];
    if (!last || Date.now() - last.start > 30 * 60e3 || last.reflected) { last = await put('crises', { start: Date.now() }); saveSnap({ crisis: { start: last.start, reflected: false } }); }
    (await import('../learn.js')).markCrisis(last); // desde ahora anoto qué herramientas se usan
  }).catch(() => {});
  const a = settings().anchor;
  if (a && a !== 'ask') { swap(a, { dim: true }); return; }

  main.innerHTML = `
    <div class="crisis">
      <p class="lead">${t('crisis.ask')}</p>
      <button class="choice" data-to="burbuja"><span class="chipic" style="--tc:var(--a1)">${icon('ear')}</span><span>${t('crisis.noise')}</span></button>
      <button class="choice" data-to="tarjetas"><span class="chipic" style="--tc:var(--a5)">${icon('mouth')}</span><span>${t('crisis.noTalk')}</span></button>
      <button class="choice" data-to="mirar"><span class="chipic" style="--tc:var(--a2)">${icon('eye')}</span><span>${t('crisis.look')}</span></button>
      <button class="choice" data-to="lugares"><span class="chipic" style="--tc:var(--a6)">${icon('anchor')}</span><span>${t('crisis.place')}</span></button>
      <div class="best"></div>
      <p class="idle" aria-live="polite"></p>
    </div>`;
  main.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => go(b.dataset.to, { dim: ['respirar', 'mirar', 'burbuja'].includes(b.dataset.to) })));

  // Si Ancla ya sabe qué ayuda más a esta persona, lo muestro debajo (las 4 opciones no cambian de lugar).
  import('../learn.js').then(async ({ bestTool }) => {
    const b = await bestTool();
    const box = main.querySelector('.best');
    if (b && box) {
      box.innerHTML = `<p class="small">${t('crisis.best')}</p><button class="choice best-btn" data-to="${b.route}"><span class="chipic" style="--tc:var(--a4)">${icon('star')}</span><span>${b.label}</span></button>`;
      box.querySelector('button').addEventListener('click', () => go(b.route, { dim: b.route === 'respirar' || b.route === 'mirar' }));
    }
  }).catch(() => {});

  // A los 20 s sin tocar nada: solo un texto pequeño. Sin sonido, sin alertas.
  const idle = main.querySelector('.idle');
  let timer;
  const arm = () => { clearTimeout(timer); timer = setTimeout(() => { idle.textContent = t('crisis.idle'); }, 20000); };
  arm();
  main.addEventListener('pointerdown', arm);
  return { stop: () => clearTimeout(timer) };
}
