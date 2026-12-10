// Arena: al tocar y mover el dedo queda un rastro de partículas suaves que cae y se desvanece lento.
import { canvas, loop, pt, moving, soft } from './util.js';

export default function sand(stage) {
  const c = canvas(stage);
  const SOFT = soft();
  stage.style.touchAction = 'none';
  const parts = [];
  let down = false, hue = 0;

  function add(p) {
    const max = L.light ? 150 : 450; // modo liviano en teléfonos lentos
    for (let k = 0; k < (L.light ? 2 : 4); k++) {
      if (parts.length >= max) parts.shift();
      parts.push({
        x: p.x + (Math.random() - 0.5) * 14, y: p.y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 12, vy: 6 + Math.random() * 10,
        r: 2 + Math.random() * 3, life: 1, col: SOFT[hue % SOFT.length],
      });
    }
    if (!moving()) draw(0.4); // sin movimiento: dibujo quieto
  }

  function draw(dt) {
    const { ctx, w, h } = c;
    ctx.clearRect(0, 0, w, h);
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i];
      if (moving()) { q.x += q.vx * dt; q.y = Math.min(h - q.r, q.y + q.vy * dt); q.life -= dt * 0.12; }
      if (q.life <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, q.life);
      ctx.fillStyle = q.col;
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  stage.addEventListener('pointerdown', (e) => { down = true; hue++; stage.setPointerCapture(e.pointerId); add(pt(e, stage)); });
  stage.addEventListener('pointermove', (e) => { if (down) add(pt(e, stage)); });
  const up = () => { down = false; };
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);

  const L = loop(draw);
  if (moving()) L.start();
  return { pause: L.pause, resume: () => moving() && L.start(), stop: () => { L.stop(); c.ro.disconnect(); } };
}
