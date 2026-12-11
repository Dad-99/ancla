// Paisajes de sonido generados en el teléfono (sin archivos y sin internet).
// Siguen sonando al cambiar de pantalla. Suben y bajan despacio: nunca empiezan de golpe.

let ctx = null, master = null, nodes = [], timers = [], current = null, offTimer = null;
const listeners = new Set();
export const onChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => {
  listeners.forEach((f) => { try { f(current); } catch {} });
  import('./app.js').then((m) => m.soundPill(current, () => stop(), label)).catch(() => {});
};
export const playing = () => current;

function noiseBuffer(kind) {
  const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  let last = 0, b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    else if (kind === 'pink') { b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; d[i] = (b0 + b1 + b2 + w * 0.05) * 0.9; }
    else d[i] = w * 0.5;
  }
  return buf;
}
function loopNoise(kind) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuffer(kind); s.loop = true; s.start();
  nodes.push(s);
  return s;
}
function filt(type, f, q = 0.7) { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; nodes.push(n); return n; }
function gain(v) { const g = ctx.createGain(); g.gain.value = v; nodes.push(g); return g; }
function lfo(rate, depth, target, base) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = rate; g.gain.value = depth; target.value = base;
  o.connect(g).connect(target); o.start(); nodes.push(o, g);
}

// Nota suave con salida larga (campanas, cuenco).
function bellNote(f, t, v = 0.3, dur = 4) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.1);
}

const BUILD = {
  viento() {
    const bp = filt('bandpass', 500, 0.8), g = gain(0.6);
    loopNoise('pink').connect(bp).connect(g).connect(master);
    lfo(0.07, 300, bp.frequency, 550); // el viento sube y baja
    lfo(0.11, 0.3, g.gain, 0.55);
  },
  arroyo() {
    loopNoise('white').connect(filt('bandpass', 1800, 0.6)).connect(gain(0.25)).connect(master);
    const g = gain(0.3);
    loopNoise('pink').connect(filt('lowpass', 1200)).connect(g).connect(master);
    lfo(2.3, 0.08, g.gain, 0.3); // pequeño movimiento del agua
  },
  fuego() {
    loopNoise('brown').connect(filt('lowpass', 400)).connect(gain(0.6)).connect(master);
    // Crujidos suaves al azar.
    const crack = () => {
      const t = ctx.currentTime + Math.random() * 0.3;
      const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      s.buffer = noiseBuffer('white'); f.type = 'highpass'; f.frequency.value = 1500;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.15 + Math.random() * 0.15, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 3); s.stop(t + 0.08);
    };
    timers.push(setInterval(() => { if (Math.random() < 0.6) crack(); }, 260));
  },
  campanas() {
    const notes = [523, 587, 659, 784, 880, 1047]; // pentatónica: siempre suena armónico
    const ring = () => bellNote(notes[Math.floor(Math.random() * notes.length)], ctx.currentTime + 0.05, 0.22, 5);
    ring();
    timers.push(setInterval(() => { if (Math.random() < 0.55) ring(); }, 1800));
  },
  cuenco() {
    // Dos tonos muy cercanos crean un "batido" lento; se renueva cada 9 s.
    const strike = () => { const t = ctx.currentTime + 0.05; [[196, 0.35], [196.8, 0.3], [588, 0.08], [980, 0.04]].forEach(([f, v]) => bellNote(f, t, v, 11)); };
    strike();
    timers.push(setInterval(strike, 9000));
  },
  ronroneo() {
    const g = gain(0.6);
    loopNoise('brown').connect(filt('lowpass', 180)).connect(g).connect(master);
    lfo(24, 0.45, g.gain, 0.5); // vibración grave, como un gato
  },
  marron() { loopNoise('brown').connect(filt('lowpass', 500)).connect(gain(0.9)).connect(master); },
  lluvia() {
    loopNoise('white').connect(filt('highpass', 700)).connect(filt('lowpass', 5500)).connect(gain(0.35)).connect(master);
    loopNoise('brown').connect(filt('lowpass', 300)).connect(gain(0.35)).connect(master);
  },
  olas() {
    const g = gain(0.5);
    loopNoise('pink').connect(filt('lowpass', 900)).connect(g).connect(master);
    lfo(0.08, 0.45, g.gain, 0.5); // una ola cada ~12 segundos
  },
  latido() {
    // "Lub-dub" suave a 54 latidos por minuto.
    const beat = () => {
      const t = ctx.currentTime + 0.05;
      [[0, 1], [0.28, 0.7]].forEach(([dt, v]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(62, t + dt); o.frequency.exponentialRampToValueAtTime(40, t + dt + 0.25);
        g.gain.setValueAtTime(0.0001, t + dt); g.gain.exponentialRampToValueAtTime(0.9 * v, t + dt + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.35);
        o.connect(g).connect(master); o.start(t + dt); o.stop(t + dt + 0.4);
      });
    };
    beat();
    timers.push(setInterval(beat, 60000 / 54));
  },
};

let audioEl = null, label = '';
export const playingLabel = () => label;

// Sonido propio (archivo o grabación guardada en el teléfono).
export function playCustom(rec, volume = 0.5, minutes = 0) {
  stop(true);
  try {
    audioEl = new Audio(URL.createObjectURL(rec.blob));
    audioEl.loop = true; audioEl.volume = 0;
    audioEl.play().catch(() => {});
    let v = 0; const target = Math.min(1, volume);
    const up = setInterval(() => { v = Math.min(target, v + target / 30); if (audioEl) audioEl.volume = v; if (v >= target) clearInterval(up); }, 100); // sube en 3 s
    timers.push(up);
  } catch { return false; }
  current = 'mio:' + rec.id; label = rec.name;
  clearTimeout(offTimer);
  if (minutes > 0) offTimer = setTimeout(() => stop(), minutes * 60000);
  emit();
  return true;
}

export function play(kind, volume = 0.5, minutes = 0) {
  stop(true);
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch { return false; }
  master = ctx.createGain();
  master.gain.value = 0.0001;
  master.connect(ctx.destination);
  BUILD[kind]();
  master.gain.exponentialRampToValueAtTime(Math.max(0.001, volume * 0.6), ctx.currentTime + 3); // sube en 3 s
  current = kind; label = '';
  clearTimeout(offTimer);
  if (minutes > 0) offTimer = setTimeout(() => stop(), minutes * 60000);
  emit();
  return true;
}

export function setVolume(v) {
  if (audioEl) audioEl.volume = Math.min(1, v);
  if (master && ctx) master.gain.setTargetAtTime(Math.max(0.001, v * 0.6), ctx.currentTime, 0.4);
}

// Baja en 2 s y apaga.
export function stop(now = false) {
  clearTimeout(offTimer);
  timers.forEach(clearInterval); timers = [];
  if (audioEl) {
    const el = audioEl; audioEl = null;
    if (now) { el.pause(); URL.revokeObjectURL(el.src); }
    else { const down = setInterval(() => { el.volume = Math.max(0, el.volume - 0.05); if (el.volume <= 0) { clearInterval(down); el.pause(); URL.revokeObjectURL(el.src); } }, 100); }
  }
  const old = nodes, m = master;
  nodes = []; master = null;
  const end = () => { old.forEach((n) => { try { n.stop && n.stop(); } catch {} try { n.disconnect(); } catch {} }); try { m && m.disconnect(); } catch {} };
  if (m && ctx && !now) { m.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.5); setTimeout(end, 2200); } else end();
  if (current) { current = null; label = ''; emit(); }
}
