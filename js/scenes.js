// Escenas para "Solo mirar": dibujos animados que se mueven lento, sin sonidos ni sorpresas.
// Todo se dibuja aquí (sin fotos de internet): funciona sin conexión y no hay problemas de derechos.
// Cada escena: init(w, h) prepara sus elementos; draw(ctx, w, h, t, dt) dibuja un cuadro (t = segundos).

const R = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;

function grad(ctx, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

// ---------- Acuario ----------
const acuario = {
  init(w, h) {
    const cols = ['#f4a261', '#e9c46a', '#8ecae6', '#ffafcc', '#cdb4db', '#90e0a0'];
    this.fish = Array.from({ length: 8 }, (_, i) => ({ x: R(0, w), y: R(h * 0.15, h * 0.75), s: R(14, 26), v: R(14, 30) * (Math.random() < 0.5 ? -1 : 1), ph: R(0, TAU), c: cols[i % cols.length] }));
    this.bub = Array.from({ length: 22 }, () => ({ x: R(0, w), y: R(0, h), r: R(2, 6), v: R(12, 26) }));
    this.weed = Array.from({ length: 7 }, (_, i) => ({ x: (i + 0.5) * (w / 7) + R(-15, 15), hgt: R(h * 0.18, h * 0.38), ph: R(0, TAU), c: i % 2 ? '#2a9d8f' : '#3fa66b' }));
  },
  draw(ctx, w, h, t, dt) {
    ctx.fillStyle = grad(ctx, h, [[0, '#7fd3e6'], [0.6, '#2f8fb0'], [1, '#1d5f7a']]); ctx.fillRect(0, 0, w, h);
    // rayos de luz
    ctx.globalAlpha = 0.08; ctx.fillStyle = '#fff';
    for (let i = 0; i < 4; i++) { const x = (i * w) / 3 + Math.sin(t * 0.1 + i) * 30; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 60, 0); ctx.lineTo(x + 160, h); ctx.lineTo(x + 40, h); ctx.fill(); }
    ctx.globalAlpha = 1;
    // arena
    ctx.fillStyle = '#e6d3a3'; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 20) ctx.lineTo(x, h - 28 - Math.sin(x / 60) * 8); ctx.lineTo(w, h); ctx.fill();
    // algas que se mecen
    for (const s of this.weed) {
      ctx.strokeStyle = s.c; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s.x, h - 24);
      for (let k = 1; k <= 6; k++) ctx.lineTo(s.x + Math.sin(t * 0.6 + s.ph + k * 0.6) * k * 3, h - 24 - (s.hgt * k) / 6);
      ctx.stroke();
    }
    // peces
    for (const f of this.fish) {
      f.x += f.v * dt; f.ph += dt;
      if (f.x > w + 40) f.v = -Math.abs(f.v); if (f.x < -40) f.v = Math.abs(f.v);
      const y = f.y + Math.sin(f.ph * 0.8) * 8, dir = Math.sign(f.v), tail = Math.sin(f.ph * 6) * 0.25;
      ctx.save(); ctx.translate(f.x, y); ctx.scale(dir, 1);
      ctx.fillStyle = f.c; ctx.beginPath(); ctx.ellipse(0, 0, f.s, f.s * 0.55, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-f.s * 0.8, 0); ctx.lineTo(-f.s * 1.6, -f.s * (0.5 + tail)); ctx.lineTo(-f.s * 1.6, f.s * (0.5 - tail)); ctx.fill();
      ctx.fillStyle = '#1b2a33'; ctx.beginPath(); ctx.arc(f.s * 0.5, -f.s * 0.12, f.s * 0.1, 0, TAU); ctx.fill();
      ctx.restore();
    }
    // burbujas
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.5;
    for (const b of this.bub) { b.y -= b.v * dt; b.x += Math.sin(t + b.r) * 0.2; if (b.y < -10) { b.y = h + 10; b.x = R(0, w); } ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.stroke(); }
  },
};

// ---------- Gatito durmiendo ----------
const gatito = {
  init() { this.z = []; this.zt = 0; },
  draw(ctx, w, h, t, dt) {
    ctx.fillStyle = grad(ctx, h, [[0, '#fde8d4'], [1, '#f2c9a8']]); ctx.fillRect(0, 0, w, h);
    // ventana con luz
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(w * 0.62, h * 0.08, w * 0.28, h * 0.22);
    ctx.strokeStyle = 'rgba(160,110,80,.35)'; ctx.lineWidth = 4; ctx.strokeRect(w * 0.62, h * 0.08, w * 0.28, h * 0.22);
    const cx = w / 2, cy = h * 0.62, s = Math.min(w, h) / 360;
    // cojín
    ctx.fillStyle = '#9db4c8'; ctx.beginPath(); ctx.ellipse(cx, cy + 40 * s, 150 * s, 48 * s, 0, 0, TAU); ctx.fill();
    const br = 1 + Math.sin(t * 1.1) * 0.03; // respiración
    // cola que se mueve lento
    ctx.strokeStyle = '#e8944a'; ctx.lineWidth = 22 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + 85 * s, cy + 18 * s); ctx.quadraticCurveTo(cx + 140 * s, cy + (Math.sin(t * 0.7) * 18 - 10) * s, cx + 115 * s, cy - 35 * s); ctx.stroke();
    // cuerpo enrollado
    ctx.fillStyle = '#f0a55c'; ctx.beginPath(); ctx.ellipse(cx + 10 * s, cy, 105 * s * br, 62 * s * br, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e8944a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(cx + (i * 32 - 30) * s, cy - 40 * s * br, 8 * s, 18 * s, 0.2, 0, TAU); ctx.fill(); }
    // cabeza
    const hx = cx - 70 * s, hy = cy - 10 * s;
    ctx.fillStyle = '#f0a55c';
    ctx.beginPath(); ctx.moveTo(hx - 38 * s, hy - 20 * s); ctx.lineTo(hx - 30 * s, hy - 62 * s); ctx.lineTo(hx - 6 * s, hy - 36 * s); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hx + 38 * s, hy - 20 * s); ctx.lineTo(hx + 30 * s, hy - 62 * s); ctx.lineTo(hx + 6 * s, hy - 36 * s); ctx.fill();
    ctx.beginPath(); ctx.arc(hx, hy, 44 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd1dc'; ctx.beginPath(); ctx.moveTo(hx - 30 * s, hy - 26 * s); ctx.lineTo(hx - 27 * s, hy - 50 * s); ctx.lineTo(hx - 14 * s, hy - 34 * s); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hx + 30 * s, hy - 26 * s); ctx.lineTo(hx + 27 * s, hy - 50 * s); ctx.lineTo(hx + 14 * s, hy - 34 * s); ctx.fill();
    // ojos cerrados, nariz, bigotes
    ctx.strokeStyle = '#5a3a28'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.arc(hx - 15 * s, hy - 2 * s, 9 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(hx + 15 * s, hy - 2 * s, 9 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#d97a8a'; ctx.beginPath(); ctx.arc(hx, hy + 12 * s, 4 * s, 0, TAU); ctx.fill();
    ctx.lineWidth = 1.5 * s; ctx.strokeStyle = 'rgba(90,58,40,.6)';
    [[-1, -4], [-1, 4], [1, -4], [1, 4]].forEach(([d, o]) => { ctx.beginPath(); ctx.moveTo(hx + d * 12 * s, hy + 14 * s + o * s * 0.3); ctx.lineTo(hx + d * 42 * s, hy + 10 * s + o * s); ctx.stroke(); });
    // patitas
    ctx.fillStyle = '#f7c08a'; ctx.beginPath(); ctx.ellipse(hx + 10 * s, hy + 44 * s, 18 * s, 10 * s, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(hx + 42 * s, hy + 46 * s, 18 * s, 10 * s, 0, 0, TAU); ctx.fill();
    // "z" que suben lento
    this.zt -= dt; if (this.zt <= 0) { this.z.push({ x: hx + 40 * s, y: hy - 50 * s, a: 1, k: R(0.8, 1.2) }); this.zt = 2.8; }
    ctx.fillStyle = '#7a5a8c'; ctx.font = `700 ${22 * s}px Nunito, sans-serif`;
    this.z = this.z.filter((z) => { z.y -= 14 * dt; z.x += 6 * dt; z.a -= dt * 0.22; ctx.globalAlpha = Math.max(0, z.a); ctx.fillText('z', z.x, z.y); return z.a > 0; });
    ctx.globalAlpha = 1;
  },
};

// ---------- Luciérnagas ----------
const luciernagas = {
  init(w, h) {
    this.f = Array.from({ length: 45 }, () => ({ x: R(0, w), y: R(h * 0.2, h * 0.9), vx: R(-8, 8), vy: R(-6, 6), ph: R(0, TAU), sp: R(0.6, 1.4) }));
    this.trees = Array.from({ length: 6 }, (_, i) => ({ x: (i / 5) * w + R(-30, 30), hgt: R(h * 0.35, h * 0.6), wd: R(50, 90) }));
  },
  draw(ctx, w, h, t, dt) {
    ctx.fillStyle = grad(ctx, h, [[0, '#0d1b2a'], [0.7, '#1b2f3f'], [1, '#14261c']]); ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f5f0d7'; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(w * 0.8, h * 0.15, Math.min(w, h) * 0.06, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#0b1610';
    for (const tr of this.trees) { ctx.beginPath(); ctx.moveTo(tr.x - tr.wd, h); ctx.lineTo(tr.x, h - tr.hgt); ctx.lineTo(tr.x + tr.wd, h); ctx.fill(); }
    for (const f of this.f) {
      f.ph += dt * f.sp; f.x += (f.vx + Math.sin(f.ph) * 6) * dt; f.y += (f.vy + Math.cos(f.ph * 0.7) * 5) * dt;
      if (f.x < 0 || f.x > w) f.vx *= -1; if (f.y < h * 0.15 || f.y > h) f.vy *= -1;
      const a = 0.35 + 0.65 * Math.max(0, Math.sin(f.ph * 1.3));
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 14);
      g.addColorStop(0, `rgba(240,255,150,${a})`); g.addColorStop(1, 'rgba(240,255,150,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, 14, 0, TAU); ctx.fill();
    }
  },
};

// ---------- Pétalos ----------
const petalos = {
  init(w, h) { this.p = Array.from({ length: 40 }, () => ({ x: R(0, w), y: R(-h, h), r: R(5, 10), v: R(14, 28), ph: R(0, TAU), rot: R(0, TAU), c: Math.random() < 0.5 ? '#ffc8dd' : '#ffafcc' })); },
  draw(ctx, w, h, t, dt) {
    ctx.fillStyle = grad(ctx, h, [[0, '#e3f2fd'], [1, '#fde2e4']]); ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#c9e4c5'; ctx.beginPath(); ctx.moveTo(0, h); ctx.quadraticCurveTo(w * 0.5, h * 0.78, w, h * 0.9); ctx.lineTo(w, h); ctx.fill();
    // rama
    ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-10, h * 0.12); ctx.quadraticCurveTo(w * 0.35, h * 0.05, w * 0.7, h * 0.16); ctx.stroke();
    ctx.fillStyle = '#ffb3c6'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc((i + 0.5) * w * 0.08, h * 0.1 + Math.sin(i) * 10, 14, 0, TAU); ctx.fill(); }
    for (const p of this.p) {
      p.ph += dt; p.y += p.v * dt; p.x += Math.sin(p.ph * 0.9) * 18 * dt; p.rot += dt * 0.8;
      if (p.y > h + 20) { p.y = -20; p.x = R(0, w); }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
  },
};

// ---------- Nubes ----------
const nubes = {
  init(w, h) {
    this.c = Array.from({ length: 6 }, (_, i) => ({ x: R(-100, w), y: R(h * 0.08, h * 0.5), s: R(0.6, 1.3), v: R(5, 12) }));
    this.b = []; this.bt = 4;
  },
  draw(ctx, w, h, t, dt) {
    ctx.fillStyle = grad(ctx, h, [[0, '#8ecdf2'], [1, '#d9f0fb']]); ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,240,180,.9)'; ctx.beginPath(); ctx.arc(w * 0.18, h * 0.16, Math.min(w, h) * 0.08, 0, TAU); ctx.fill();
    for (const c of this.c) {
      c.x += c.v * dt; if (c.x > w + 160) { c.x = -160; c.y = R(h * 0.08, h * 0.5); }
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      [[0, 0, 34], [30, -14, 40], [64, 0, 32], [30, 10, 34]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(c.x + dx * c.s, c.y + dy * c.s, r * c.s, 0, TAU); ctx.fill(); });
    }
    // pájaros lejanos, de vez en cuando
    this.bt -= dt; if (this.bt <= 0) { this.b.push({ x: -20, y: R(h * 0.15, h * 0.4), ph: 0 }); this.bt = R(8, 14); }
    ctx.strokeStyle = 'rgba(60,70,90,.6)'; ctx.lineWidth = 2;
    this.b = this.b.filter((b) => { b.x += 26 * dt; b.ph += dt * 4; const f = Math.sin(b.ph) * 4; ctx.beginPath(); ctx.moveTo(b.x - 8, b.y - f); ctx.quadraticCurveTo(b.x - 4, b.y - 6, b.x, b.y); ctx.quadraticCurveTo(b.x + 4, b.y - 6, b.x + 8, b.y - f); ctx.stroke(); return b.x < w + 20; });
    // colinas
    ctx.fillStyle = '#9fd39a'; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 10) ctx.lineTo(x, h * 0.82 - Math.sin(x / 110) * 22); ctx.lineTo(w, h); ctx.fill();
    ctx.fillStyle = '#7cc27a'; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 10) ctx.lineTo(x, h * 0.9 - Math.sin(x / 80 + 2) * 14); ctx.lineTo(w, h); ctx.fill();
  },
};

// ---------- Aurora ----------
const aurora = {
  init(w, h) { this.s = Array.from({ length: 70 }, () => ({ x: R(0, w), y: R(0, h * 0.7), r: R(0.6, 1.6), ph: R(0, TAU) })); },
  draw(ctx, w, h, t) {
    ctx.fillStyle = grad(ctx, h, [[0, '#06101f'], [1, '#13263a']]); ctx.fillRect(0, 0, w, h);
    for (const s of this.s) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.5 + s.ph)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    [['rgba(90,255,170,', 0.32, 0], ['rgba(120,170,255,', 0.42, 2], ['rgba(200,120,255,', 0.52, 4]].forEach(([c, yy, o]) => {
      const g = ctx.createLinearGradient(0, h * (yy - 0.2), 0, h * (yy + 0.15));
      g.addColorStop(0, c + '0)'); g.addColorStop(0.5, c + '.35)'); g.addColorStop(1, c + '0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 12) ctx.lineTo(x, h * yy + Math.sin(x / 120 + t * 0.15 + o) * 40 + Math.sin(x / 50 + t * 0.25) * 10);
      ctx.lineTo(w, h * (yy - 0.25)); ctx.lineTo(0, h * (yy - 0.25)); ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = '#0a1620'; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 20) ctx.lineTo(x, h * 0.88 - Math.abs(Math.sin(x / 70)) * 30); ctx.lineTo(w, h); ctx.fill();
  },
};

export const SCENES = { acuario, gatito, luciernagas, petalos, nubes, aurora };
