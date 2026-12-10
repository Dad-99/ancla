// Plástico de burbujas: tocar y reventar. Cuando se acaban, se llenan de nuevo de a poco.
import { pop } from '../audio.js';
import { vibrate } from '../state.js';

export default function bubbles(stage) {
  stage.classList.add('bubbles');
  const N = 30;
  stage.innerHTML = Array.from({ length: N }, (_, i) => `<button class="bub" aria-label="Burbuja ${i + 1}" aria-pressed="false"></button>`).join('');
  const all = [...stage.querySelectorAll('.bub')];
  let refill = [];

  function popIt(b) {
    if (b.classList.contains('done')) return;
    b.classList.add('done');
    b.setAttribute('aria-pressed', 'true');
    pop(); vibrate(15);
    if (all.every((x) => x.classList.contains('done'))) {
      // Se llenan de nuevo una por una, lento.
      all.forEach((x, i) => refill.push(setTimeout(() => { x.classList.remove('done'); x.setAttribute('aria-pressed', 'false'); }, 1500 + i * 120)));
    }
  }
  // pointerdown responde más rápido que click; click queda para teclado.
  stage.addEventListener('pointerdown', (e) => { const b = e.target.closest('.bub'); if (b) { e.preventDefault(); popIt(b); } });
  stage.addEventListener('click', (e) => { const b = e.target.closest('.bub'); if (b && e.detail === 0) popIt(b); });
  // Arrastrar el dedo encima también revienta (como el plástico real).
  stage.addEventListener('pointermove', (e) => {
    if (e.buttons !== 1 && e.pointerType === 'mouse') return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (el && el.classList && el.classList.contains('bub') && e.pressure > 0) popIt(el);
  });
  return { stop: () => refill.forEach(clearTimeout) };
}
