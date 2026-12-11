// Rompecabezas: una imagen tranquila (dibujada aquí, sin fotos de internet) cortada en piezas.
// Tocar dos piezas las cambia de lugar. Las etapas suben de 4 a 20 piezas.
import { t } from '../state.js';
import { tone } from '../audio.js';
import { cssVar } from './util.js';

export const stages = 16;
const GRID = [[2, 2], [2, 2], [3, 2], [3, 3], [3, 3], [3, 4], [3, 4], [4, 4], [4, 4], [4, 5], [4, 5], [5, 5], [5, 5], [5, 6], [5, 6], [6, 6]]; // [columnas, filas]

// Dibuja un paisaje suave. Cada etapa cambia el tipo de paisaje y los colores.
function scene(n, W, H) {
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  const A = [1, 2, 3, 4, 5, 6].map((i) => cssVar('--a' + i));
  const g1 = cssVar('--g1'), g2 = cssVar('--g2'), g3 = cssVar('--g3');
  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, [g1, g2, g3][n % 3]); sky.addColorStop(1, [g3, g1, g2][n % 3]);
  x.fillStyle = sky; x.fillRect(0, 0, W, H);
  // sol o luna
  x.fillStyle = A[3]; x.globalAlpha = 0.9;
  x.beginPath(); x.arc(W * (0.25 + (n % 3) * 0.25), H * 0.25, Math.min(W, H) * 0.11, 0, 6.283); x.fill();
  x.globalAlpha = 1;
  // nubes
  x.fillStyle = '#ffffff'; x.globalAlpha = 0.6;
  for (let i = 0; i < 3; i++) { const cx = ((i * 0.37 + n * 0.13) % 1) * W, cy = H * (0.12 + i * 0.08); for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx + k * W * 0.05, cy, W * 0.045, 0, 6.283); x.fill(); } }
  x.globalAlpha = 1;
  // capas de colinas u olas
  const layers = [A[(n + 0) % 6], A[(n + 1) % 6], A[(n + 4) % 6], A[(n + 5) % 6]];
  layers.forEach((col, i) => {
    const base = H * (0.45 + i * 0.15), amp = H * (0.05 + (i % 2) * 0.03), f = 1 + ((n + i) % 3);
    x.fillStyle = col;
    x.beginPath(); x.moveTo(0, H);
    for (let px = 0; px <= W; px += 8) x.lineTo(px, base + Math.sin((px / W) * Math.PI * f + n + i) * amp);
    x.lineTo(W, H); x.closePath(); x.fill();
  });
  // flores en primer plano
  for (let i = 0; i < 7; i++) {
    const fx = ((i * 0.15 + n * 0.07) % 1) * W, fy = H * (0.88 + (i % 3) * 0.03), r = W * 0.018;
    x.fillStyle = '#ffffff';
    for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283; x.beginPath(); x.arc(fx + Math.cos(a) * r, fy + Math.sin(a) * r, r * 0.8, 0, 6.283); x.fill(); }
    x.fillStyle = A[3]; x.beginPath(); x.arc(fx, fy, r * 0.7, 0, 6.283); x.fill();
  }
  return cv.toDataURL('image/png');
}

export function start(el, n, done) {
  const [C, R] = GRID[n - 1];
  const total = C * R;
  const img = scene(n, 480, Math.round((480 * R) / C));
  let order = Array.from({ length: total }, (_, i) => i);
  do order.sort(() => Math.random() - 0.5); while (order.every((v, i) => v === i)); // nunca empieza resuelto
  el.innerHTML = `
    <p class="small center-t" aria-live="polite"></p>
    <div class="pz" style="--c:${C};--r:${R}"></div>
    <div class="pz-ref"><button class="btn soft mini" data-a="ref" aria-expanded="false">${t('games.seeImage')}</button><img src="${img}" alt="" hidden></div>`;
  const grid = el.querySelector('.pz'), status = el.querySelector('.small');
  let sel = null, timer;

  function draw() {
    grid.style.setProperty('--img', `url(${img})`);
    grid.innerHTML = order.map((p, i) => {
      const cx = p % C, cy = Math.floor(p / C);
      return `<button class="pc ${sel === i ? 'sel' : ''}" data-i="${i}" aria-label="Pieza ${i + 1}" aria-pressed="${sel === i}"
        style="background-size:${C * 100}% ${R * 100}%;background-position:${C > 1 ? (cx / (C - 1)) * 100 : 0}% ${R > 1 ? (cy / (R - 1)) * 100 : 0}%"></button>`;
    }).join('');
    const ok = order.filter((v, i) => v === i).length;
    status.textContent = t('games.placed', { a: ok, b: total });
    if (ok === total) { grid.classList.add('solved'); timer = setTimeout(done, 1100); }
  }
  el.addEventListener('click', (e) => {
    const r = e.target.closest('[data-a=ref]');
    if (r) { const im = el.querySelector('.pz-ref img'); im.hidden = !im.hidden; r.setAttribute('aria-expanded', String(!im.hidden)); r.textContent = t(im.hidden ? 'games.seeImage' : 'games.hideImage'); return; }
    const b = e.target.closest('.pc');
    if (!b || grid.classList.contains('solved')) return;
    const i = +b.dataset.i;
    if (sel === null) { sel = i; draw(); grid.querySelector(`[data-i="${i}"]`).focus(); return; }
    if (sel !== i) { [order[sel], order[i]] = [order[i], order[sel]]; tone(294 + (order[i] === i) * 100, 0.5, 0.4); }
    sel = null; draw();
    grid.querySelector(`[data-i="${i}"]`)?.focus();
  });
  draw();
  return { stop: () => clearTimeout(timer) };
}
