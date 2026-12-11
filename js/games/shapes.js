// Encajar formas: llevar cada figura a su sombra. Si se suelta en otra, vuelve suave. Sin errores, sin tiempo.
import { t, vibrate } from '../state.js';
import { tone } from '../audio.js';
import { svg, SHAPES, SHAPE_NAME } from './shapesvg.js';

export const stages = 12;
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

export function start(el, n, done) {
  const count = Math.min(8, 3 + Math.floor((n - 1) / 2)); // 3 figuras al inicio, hasta 8
  const list = shuffle(Object.keys(SHAPES)).slice(0, count);
  el.classList.add('shapes-game');
  el.innerHTML = `
    <p class="small center-t" aria-live="polite"></p>
    <div class="holes">${shuffle(list).map((s) => `<button class="hole" data-s="${s}" aria-label="Sombra ${SHAPE_NAME[s]}">${svg(s, 'var(--line)')}</button>`).join('')}</div>
    <div class="pieces">${shuffle(list).map((s, i) => `<button class="piece" data-s="${s}" aria-label="Figura ${SHAPE_NAME[s]}">${svg(s, `var(--a${(i % 6) + 1})`)}</button>`).join('')}</div>`;
  const status = el.querySelector('.small');
  let fitted = 0, sel = null, drag = null, timer;
  const say = () => { status.textContent = t('games.fitted', { a: fitted, b: count }); };
  say();

  function fit(piece, hole) {
    if (piece.dataset.s !== hole.dataset.s || hole.classList.contains('full')) { back(piece); return; }
    hole.innerHTML = piece.innerHTML; hole.classList.add('full'); hole.disabled = true;
    piece.remove(); fitted++; say();
    tone(330 + fitted * 30, 0.7, 0.5); vibrate(20);
    if (fitted === count) timer = setTimeout(done, 800);
  }
  function back(p) { p.classList.remove('sel'); p.style.transform = ''; }

  el.addEventListener('click', (e) => {
    const p = e.target.closest('.piece'), h = e.target.closest('.hole');
    if (p && !drag?.moved) { if (sel) sel.classList.remove('sel'); sel = sel === p ? null : p; if (sel) sel.classList.add('sel'); }
    else if (h && sel) { fit(sel, h); sel = null; }
  });
  el.addEventListener('pointerdown', (e) => {
    const p = e.target.closest('.piece');
    if (!p) return;
    drag = { p, x: e.clientX, y: e.clientY, moved: false };
    p.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    if (drag.moved) { drag.p.classList.add('dragging'); drag.p.style.transform = `translate(${dx}px,${dy}px)`; }
  });
  el.addEventListener('pointerup', (e) => {
    if (!drag) return;
    const d = drag;
    d.p.classList.remove('dragging');
    if (d.moved) {
      d.p.style.visibility = 'hidden';
      const under = document.elementFromPoint(e.clientX, e.clientY);
      d.p.style.visibility = '';
      const h = under && under.closest && under.closest('.hole');
      if (h) fit(d.p, h); else back(d.p);
      if (sel) { sel.classList.remove('sel'); sel = null; }
    }
    setTimeout(() => { drag = null; }, 0);
  });
  el.addEventListener('pointercancel', () => { if (drag) back(drag.p); drag = null; });
  return { stop: () => clearTimeout(timer) };
}
