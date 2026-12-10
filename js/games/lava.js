// Mirar / lámpara de lava: formas grandes y suaves que se mueven muy lento.
// Sin movimiento: imagen quieta con las mismas formas.
import { canvas, loop, moving, soft } from './util.js';

export default function lava(stage) {
  const c = canvas(stage);
  const SOFT = soft();
  const blobs = Array.from({ length: 6 }, (_, i) => ({
    ph: Math.random() * 6.28, sp: 0.05 + Math.random() * 0.05, // muy lento
    ax: 0.25 + Math.random() * 0.2, ay: 0.3 + Math.random() * 0.15,
    r: 0.22 + Math.random() * 0.12, col: SOFT[i % SOFT.length],
  }));
  function paint(dt = 0, st = {}) {
    const { ctx, w, h } = c;
    ctx.clearRect(0, 0, w, h);
    const m = Math.min(w, h);
    const n = st.light ? 4 : blobs.length;
    for (let i = 0; i < n; i++) {
      const b = blobs[i];
      b.ph += b.sp * dt;
      const x = w / 2 + Math.sin(b.ph * 1.3 + i) * w * b.ax;
      const y = h / 2 + Math.cos(b.ph + i * 2) * h * b.ay;
      const r = m * b.r;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, b.col + 'cc');
      g.addColorStop(1, b.col + '00');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    }
  }
  const L = loop(paint);
  c.onresize = () => paint(0, L);
  if (moving()) L.start(); else paint();
  return {
    pause: L.pause,
    resume: () => moving() && L.start(),
    stop: () => { L.stop(); c.ro.disconnect(); },
  };
}
