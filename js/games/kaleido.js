// Caleidoscopio: dibujar con el dedo; el trazo se refleja 16 veces alrededor del centro.
// Con movimiento, el dibujo se desvanece muy lento; sin movimiento, queda hasta tocar "Empezar de nuevo".
import { t } from '../state.js';
import { canvas, loop, moving, soft, pt } from './util.js';

export default function kaleido(stage) {
  stage.style.touchAction = 'none';
  const c = canvas(stage);
  const COL = soft();
  let last = null, hue = 0, fadeT = 0;
  const btn = document.createElement('button');
  btn.className = 'btn soft mini kal-clear';
  btn.textContent = t('games.clear');
  stage.appendChild(btn);

  function bg(alpha = 1) {
    const { ctx, w, h } = c;
    ctx.globalAlpha = alpha; ctx.fillStyle = '#16203a'; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1;
  }
  function seg(a, b) {
    const { ctx, w, h } = c, cx = w / 2, cy = h / 2;
    ctx.save(); ctx.translate(cx, cy);
    ctx.strokeStyle = COL[hue % 6]; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.shadowColor = COL[hue % 6]; ctx.shadowBlur = 8;
    for (let k = 0; k < 8; k++) {
      for (const m of [1, -1]) {
        ctx.save(); ctx.rotate((k * Math.PI) / 4); ctx.scale(1, m);
        ctx.beginPath(); ctx.moveTo(a.x - cx, a.y - cy); ctx.lineTo(b.x - cx, b.y - cy); ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }
  stage.addEventListener('pointerdown', (e) => { if (e.target === btn) return; last = pt(e, stage); hue++; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', (e) => { if (!last) return; const p = pt(e, stage); if (Math.hypot(p.x - last.x, p.y - last.y) > 2) { seg(last, p); last = p; } });
  const up = () => { last = null; };
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);
  btn.addEventListener('click', () => bg());
  // Desvanecer muy lento (una capa casi transparente cada 0,15 s).
  const L = loop((dt) => { fadeT += dt; if (fadeT > 0.15) { fadeT = 0; bg(0.035); } });
  c.onresize = () => bg();
  bg();
  if (moving()) L.start();
  return { pause: L.pause, resume: () => moving() && L.start(), stop: () => { L.stop(); c.ro.disconnect(); } };
}
