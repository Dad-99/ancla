// Mandala: pintar cada parte con el color que elijas. Cuando todo tiene color, la etapa termina.
// Las etapas suben de a poco la cantidad de anillos y partes.
import { t } from '../state.js';
import { tone } from '../audio.js';

export const stages = 16;
const RINGS = [1, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5];
const SEGS = [6, 6, 8, 8, 8, 10, 10, 12, 8, 10, 12, 12, 8, 10, 12, 12];

const P = (r, a) => [(r * Math.cos(a)).toFixed(2), (r * Math.sin(a)).toFixed(2)];
// Parte del anillo entre dos radios y dos ángulos. En anillos pares el borde exterior es curvo como un pétalo.
function sector(r0, r1, a0, a1, petal) {
  const [x0, y0] = P(r0, a0), [x1, y1] = P(r1, a0), [x2, y2] = P(r1, a1), [x3, y3] = P(r0, a1);
  const outer = petal ? `Q ${P(r1 + (r1 - r0) * 0.55, (a0 + a1) / 2).join(' ')} ${x2} ${y2}` : `A ${r1} ${r1} 0 0 1 ${x2} ${y2}`;
  return `M ${x0} ${y0} L ${x1} ${y1} ${outer} L ${x3} ${y3} A ${r0} ${r0} 0 0 0 ${x0} ${y0} Z`;
}

export function start(el, n, done) {
  const rings = RINGS[n - 1], segs = SEGS[n - 1];
  const inner = 16, outerMax = 78;
  const step = (outerMax - inner) / rings;
  let parts = `<circle class="mpart" cx="0" cy="0" r="${inner}" data-p="c"/>`;
  for (let r = 0; r < rings; r++) {
    const r0 = inner + r * step, r1 = r0 + step;
    const off = r % 2 ? Math.PI / segs : 0; // anillos girados para que se vea como flor
    for (let s = 0; s < segs; s++) {
      const a0 = off + (s / segs) * Math.PI * 2 - Math.PI / 2, a1 = a0 + (Math.PI * 2) / segs;
      parts += `<path class="mpart" d="${sector(r0, r1, a0, a1, r % 2 === 1)}" data-p="${r}-${s}"/>`;
    }
  }
  const total = 1 + rings * segs;
  el.innerHTML = `
    <p class="small center-t" aria-live="polite"></p>
    <svg class="mandala" viewBox="-100 -100 200 200" role="img" aria-label="Mandala">${parts}</svg>
    <div class="swatches" role="group" aria-label="Colores">
      ${[1, 2, 3, 4, 5, 6].map((i) => `<button class="sw" data-c="${i}" style="--tc:var(--a${i})" aria-label="Color ${i}" aria-pressed="${i === 1}"></button>`).join('')}
    </div>`;
  const status = el.querySelector('.small');
  let color = 1, painted = new Set(), timer;
  const say = () => { status.textContent = t('games.painted', { a: painted.size, b: total }); };
  say();

  el.addEventListener('click', (e) => {
    const sw = e.target.closest('.sw');
    if (sw) {
      color = +sw.dataset.c;
      el.querySelectorAll('.sw').forEach((b) => b.setAttribute('aria-pressed', String(b === sw)));
      return;
    }
    const p = e.target.closest('.mpart');
    if (!p) return;
    p.style.fill = `var(--a${color})`;
    p.classList.add('on');
    tone(262 + color * 30, 0.6, 0.4);
    painted.add(p.dataset.p); say();
    if (painted.size === total) { clearTimeout(timer); timer = setTimeout(done, 900); }
  });
  return { stop: () => clearTimeout(timer) };
}
