// Laberinto tranquilo: llevar una luz hasta la flor. Sin tiempo, sin paredes que castiguen.
// Se mueve deslizando el dedo por los pasillos, con las flechas grandes o con el teclado.
import { t, vibrate } from '../state.js';
import { icon } from '../icons.js';
import { tone } from '../audio.js';
import { canvas, cssVar } from './util.js';

export const stages = 20;

// Laberinto perfecto con búsqueda en profundidad. walls[y][x] = { n, s, e, w } (true = hay pared).
function makeMaze(n) {
  const walls = Array.from({ length: n }, () => Array.from({ length: n }, () => ({ n: true, s: true, e: true, w: true })));
  const seen = Array.from({ length: n }, () => Array(n).fill(false));
  const stack = [[0, 0]]; seen[0][0] = true;
  const D = [[0, -1, 'n', 's'], [0, 1, 's', 'n'], [1, 0, 'e', 'w'], [-1, 0, 'w', 'e']];
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const opts = D.filter(([dx, dy]) => { const a = x + dx, b = y + dy; return a >= 0 && b >= 0 && a < n && b < n && !seen[b][a]; });
    if (!opts.length) { stack.pop(); continue; }
    const [dx, dy, w1, w2] = opts[Math.floor(Math.random() * opts.length)];
    walls[y][x][w1] = false; walls[y + dy][x + dx][w2] = false;
    seen[y + dy][x + dx] = true; stack.push([x + dx, y + dy]);
  }
  return walls;
}

export function start(el, n, done) {
  const N = Math.min(18, n + 3); // etapa 1 = 4×4 … desde la etapa 15, 18×18 (cada etapa es un laberinto distinto)
  const walls = makeMaze(N);
  el.classList.add('maze-wrap');
  el.innerHTML = `<div class="maze-board"></div>
    <div class="pad" role="group" aria-label="Flechas">
      <button data-d="n" aria-label="${t('games.up')}">${icon('arrowUp')}</button>
      <button data-d="w" aria-label="${t('games.left')}">${icon('arrowLeft')}</button>
      <button data-d="e" aria-label="${t('games.right')}">${icon('arrowRight')}</button>
      <button data-d="s" aria-label="${t('games.down')}">${icon('arrowDown')}</button>
    </div>`;
  const board = el.querySelector('.maze-board');
  const c = canvas(board);
  board.style.touchAction = 'none';
  let px = 0, py = 0, finished = false, timer;
  const trail = [[0, 0]];

  function geom() {
    const size = Math.max(40, Math.min(c.w, c.h) - 16); // nunca negativo (antes de medir la pantalla)
    return { cell: size / N, ox: (c.w - size) / 2, oy: (c.h - size) / 2 };
  }
  function draw() {
    const { ctx, w, h } = c, { cell, ox, oy } = geom();
    ctx.clearRect(0, 0, w, h);
    // camino recorrido
    ctx.strokeStyle = cssVar('--a1'); ctx.globalAlpha = 0.35; ctx.lineWidth = cell * 0.35; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); trail.forEach(([x, y], i) => { const X = ox + (x + 0.5) * cell, Y = oy + (y + 0.5) * cell; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
    ctx.globalAlpha = 1;
    // paredes
    ctx.strokeStyle = cssVar('--ink'); ctx.globalAlpha = 0.55; ctx.lineWidth = Math.max(2, cell * 0.08);
    ctx.beginPath();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const X = ox + x * cell, Y = oy + y * cell, W = walls[y][x];
      if (W.n) { ctx.moveTo(X, Y); ctx.lineTo(X + cell, Y); }
      if (W.w) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + cell); }
      if (y === N - 1 && W.s) { ctx.moveTo(X, Y + cell); ctx.lineTo(X + cell, Y + cell); }
      if (x === N - 1 && W.e) { ctx.moveTo(X + cell, Y); ctx.lineTo(X + cell, Y + cell); }
    }
    ctx.stroke(); ctx.globalAlpha = 1;
    // flor (meta)
    const gx = ox + (N - 0.5) * cell, gy = oy + (N - 0.5) * cell, r = cell * 0.18;
    ctx.fillStyle = cssVar('--a3');
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; ctx.beginPath(); ctx.arc(gx + Math.cos(a) * r, gy + Math.sin(a) * r, r * 0.9, 0, 6.283); ctx.fill(); }
    ctx.fillStyle = cssVar('--a4'); ctx.beginPath(); ctx.arc(gx, gy, r * 0.8, 0, 6.283); ctx.fill();
    // luz (jugador)
    const X = ox + (px + 0.5) * cell, Y = oy + (py + 0.5) * cell;
    ctx.fillStyle = cssVar('--a1'); ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.arc(X, Y, cell * 0.42, 0, 6.283); ctx.fill();
    ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(X, Y, cell * 0.26, 0, 6.283); ctx.fill();
  }
  const DIR = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  function step(d) {
    if (finished || walls[py][px][d]) return false;
    px += DIR[d][0]; py += DIR[d][1];
    // Si vuelvo sobre mis pasos, el rastro se recoge (como un hilo).
    const prev = trail[trail.length - 2];
    if (prev && prev[0] === px && prev[1] === py) trail.pop(); else trail.push([px, py]);
    if (px === N - 1 && py === N - 1) { finished = true; vibrate(40); timer = setTimeout(done, 500); }
    draw();
    return true;
  }
  // Deslizar: avanzo celda por celda hacia donde está el dedo, si hay pasillo.
  function toward(e) {
    const r = board.getBoundingClientRect(), { cell, ox, oy } = geom();
    const tx = Math.floor((e.clientX - r.left - ox) / cell), ty = Math.floor((e.clientY - r.top - oy) / cell);
    for (let k = 0; k < N && !(tx === px && ty === py); k++) {
      let d = null;
      if (ty === py) d = tx > px ? 'e' : 'w';
      else if (tx === px) d = ty > py ? 's' : 'n';
      else if (Math.abs(tx - px) + Math.abs(ty - py) === 2) d = !walls[py][px][tx > px ? 'e' : 'w'] ? (tx > px ? 'e' : 'w') : ty > py ? 's' : 'n';
      if (!d || !step(d)) break;
    }
  }
  let down = false;
  board.addEventListener('pointerdown', (e) => { down = true; board.setPointerCapture(e.pointerId); toward(e); });
  board.addEventListener('pointermove', (e) => { if (down) toward(e); });
  board.addEventListener('pointerup', () => { down = false; });
  board.addEventListener('pointercancel', () => { down = false; });
  el.querySelector('.pad').addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b && step(b.dataset.d)) tone(300, 0.25, 0.3); });
  const KEYS = { ArrowUp: 'n', ArrowDown: 's', ArrowLeft: 'w', ArrowRight: 'e' };
  const onKey = (e) => { if (KEYS[e.key]) { e.preventDefault(); step(KEYS[e.key]); } };
  document.addEventListener('keydown', onKey);
  c.onresize = draw;
  draw();
  return { stop: () => { clearTimeout(timer); document.removeEventListener('keydown', onKey); c.ro.disconnect(); } };
}
