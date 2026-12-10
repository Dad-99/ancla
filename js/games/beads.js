// Cuentas en un hilo (como un ábaco): deslizar con el dedo. Las cuentas se empujan entre sí, nunca se cruzan.
import { canvas, loop, pt, soft } from './util.js';
import { tone } from '../audio.js';

export default function beads(stage) {
  const c = canvas(stage);
  const SOFT = soft();
  stage.style.touchAction = 'none';
  const ROWS = 4, PER = 7;
  let rows = [], R = 14, drag = null, dirty = true;

  function layout() {
    R = Math.max(14, Math.min(24, c.w / (PER * 2 + 6)));
    const old = rows;
    rows = Array.from({ length: ROWS }, (_, r) => ({
      y: (c.h / (ROWS + 1)) * (r + 1),
      col: SOFT[r % SOFT.length],
      // posición como fracción 0..1 para conservarla al girar la pantalla
      xs: old[r] ? old[r].xs : null,
    }));
    // Al inicio todas juntas a la izquierda, tocándose (sin encimarse).
    const gap = (2 * R) / Math.max(1, (c.w - 32 - 2 * R));
    for (const row of rows) {
      if (!row.xs) row.xs = Array.from({ length: PER }, (_, i) => i * gap);
      else move(row, 0, row.xs[0]); // re-acomodar si cambió el tamaño
    }
    dirty = true;
  }
  const minX = () => 16 + R, maxX = () => c.w - 16 - R, toPx = (f) => minX() + f * (maxX() - minX()), toF = (x) => (x - minX()) / Math.max(1, maxX() - minX());

  // Mueve la cuenta i a x y empuja a las vecinas si chocan.
  function move(row, i, f) {
    const gap = (2 * R) / Math.max(1, maxX() - minX());
    const xs = row.xs;
    xs[i] = Math.max(i * gap, Math.min(1 - (PER - 1 - i) * gap, f));
    for (let k = i + 1; k < PER; k++) if (xs[k] < xs[k - 1] + gap) xs[k] = xs[k - 1] + gap;
    for (let k = i - 1; k >= 0; k--) if (xs[k] > xs[k + 1] - gap) xs[k] = xs[k + 1] - gap;
    dirty = true;
  }

  function draw() {
    if (!dirty) return;
    dirty = false;
    const { ctx, w, h } = c;
    ctx.clearRect(0, 0, w, h);
    const ink = getComputedStyle(stage).color;
    for (const row of rows) {
      ctx.strokeStyle = ink; ctx.globalAlpha = 0.35; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(12, row.y); ctx.lineTo(w - 12, row.y); ctx.stroke();
      ctx.globalAlpha = 1;
      for (const f of row.xs) {
        const x = toPx(f);
        ctx.fillStyle = row.col;
        ctx.beginPath(); ctx.arc(x, row.y, R, 0, 6.283); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.beginPath(); ctx.arc(x - R * 0.3, row.y - R * 0.3, R * 0.3, 0, 6.283); ctx.fill();
      }
    }
  }

  stage.addEventListener('pointerdown', (e) => {
    const p = pt(e, stage);
    let best = null, bd = 1e9;
    rows.forEach((row, ri) => row.xs.forEach((f, i) => {
      const d = Math.hypot(toPx(f) - p.x, row.y - p.y);
      if (d < bd) { bd = d; best = { ri, i, off: toPx(f) - p.x }; }
    }));
    if (best && bd < R * 2.2) { drag = best; stage.setPointerCapture(e.pointerId); }
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const p = pt(e, stage);
    move(rows[drag.ri], drag.i, toF(p.x + drag.off));
  });
  const end = () => { if (drag) tone(262 + drag.ri * 40, 0.5, 0.5); drag = null; };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);

  layout();
  c.onresize = layout;
  const L = loop(draw);
  L.start();
  return { pause: L.pause, resume: L.start, stop: () => { L.stop(); c.ro.disconnect(); } };
}
