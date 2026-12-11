// Atrapa estrellas: estrellas que caen muy lento en un cielo de noche. Tocarlas las guarda en un frasco.
// Las que no se tocan simplemente se van: no se pierde nada. Sin movimiento: las estrellas quedan quietas.
import { t, vibrate } from '../state.js';
import { tone } from '../audio.js';
import { canvas, loop, moving, soft, pt } from './util.js';

export const stages = 15;

export function start(stage, n, done) {
  const goal = 4 + n;                       // etapa 1: 5 estrellas … etapa 15: 19
  const speed = 16 + n * 1.5;               // siempre lento (px por segundo)
  const maxOn = 3 + Math.floor(n / 3);
  stage.style.touchAction = 'none';
  const wrap = document.createElement('div');
  wrap.className = 'stars-wrap';
  stage.appendChild(wrap);
  const status = document.createElement('p');
  status.className = 'small center-t stars-status';
  status.setAttribute('aria-live', 'polite');
  stage.parentElement.insertBefore(status, stage);
  const c = canvas(wrap);
  const COL = soft();
  const stars = [], flying = [];
  let got = 0, spawnT = 0, finished = false, timer;
  const say = () => { status.textContent = t('games.starsLeft', { a: got, b: goal }); };
  say();

  function spawn() {
    const r = 14 + Math.random() * 8;
    stars.push({ x: r + Math.random() * (c.w - 2 * r), y: moving() ? -r : r + Math.random() * (c.h * 0.6), r, ph: Math.random() * 6.28, col: COL[Math.floor(Math.random() * 6)], sway: 10 + Math.random() * 14 });
  }
  function starPath(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath();
  }
  function draw(dt = 0) {
    const { ctx, w, h } = c;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1b2440'); g.addColorStop(1, '#3a3768');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // frasco abajo al centro
    const jx = w / 2, jy = h - 58, jw = 70, jh = 80;
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(jx - jw / 2, jy - jh / 2 + 10, jw, jh, 16) : ctx.rect(jx - jw / 2, jy - jh / 2 + 10, jw, jh); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(jx - jw / 2 + 6, jy - jh / 2, jw - 12, 10);
    // estrellas guardadas brillan dentro del frasco
    for (let i = 0; i < got; i++) { ctx.fillStyle = COL[i % 6]; starPath(ctx, jx - 22 + (i % 4) * 15, jy + 30 - Math.floor(i / 4) * 13, 6); ctx.fill(); }
    // estrellas que caen
    if (moving() && !finished) {
      spawnT -= dt;
      if (spawnT <= 0 && stars.length < maxOn) { spawn(); spawnT = 1.2 + Math.random() * 1.5; }
    }
    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i];
      if (moving()) { s.ph += dt; s.y += speed * dt; }
      const x = s.x + (moving() ? Math.sin(s.ph * 0.8) * s.sway : 0);
      s.cx = x;
      if (s.y - s.r > h) { stars.splice(i, 1); continue; } // se fue: no pasa nada
      ctx.fillStyle = s.col; ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(x, s.y, s.r * 1.6, 0, 6.283); ctx.fill();
      ctx.globalAlpha = 1; starPath(ctx, x, s.y, s.r); ctx.fill();
    }
    // estrellas volando al frasco
    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i];
      f.k = Math.min(1, f.k + dt * 1.6);
      const e = 1 - (1 - f.k) ** 3;
      const x = f.x + (jx - f.x) * e, y = f.y + (jy - f.y) * e;
      ctx.fillStyle = f.col; starPath(ctx, x, y, f.r * (1 - 0.6 * e)); ctx.fill();
      if (f.k >= 1) flying.splice(i, 1);
    }
  }
  stage.addEventListener('pointerdown', (e) => {
    if (finished) return;
    const p = pt(e, wrap);
    let best = -1, bd = 1e9;
    stars.forEach((s, i) => { const d = Math.hypot((s.cx ?? s.x) - p.x, s.y - p.y); if (d < bd) { bd = d; best = i; } });
    if (best >= 0 && bd < stars[best].r + 26) { // zona de toque generosa
      const s = stars.splice(best, 1)[0];
      flying.push({ x: s.cx ?? s.x, y: s.y, r: s.r, col: s.col, k: moving() ? 0 : 1 });
      got++; say();
      tone(523 + (got % 5) * 60, 0.9, 0.4); vibrate(15);
      if (!moving()) { spawn(); draw(); }
      if (got >= goal) { finished = true; timer = setTimeout(done, 900); }
    }
  });
  const L = loop(draw);
  c.onresize = () => draw();
  if (moving()) L.start(); else { for (let i = 0; i < maxOn; i++) spawn(); draw(); }
  return {
    pause: L.pause, resume: () => moving() && L.start(),
    stop: () => { L.stop(); c.ro.disconnect(); clearTimeout(timer); status.remove(); },
  };
}
