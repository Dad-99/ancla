// Sonidos suaves generados con Web Audio API (sin archivos, sin derechos de autor).
// Solo suenan si el usuario activó el sonido. Volumen siempre bajo y con entrada/salida lenta.
import { settings } from './state.js';

let ctx = null;
// En los juegos manda el interruptor del juego (se elige al empezar); fuera de los juegos, el ajuste general.
let gameMode = false;
export const setGameMode = (on) => { gameMode = on; };
const enabled = () => (gameMode ? settings().gameSound : settings().sound);

function ac() {
  if (!enabled()) return null;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}

// Tono suave: sube despacio, baja despacio. Nunca golpes de volumen.
export function tone(freq = 220, dur = 1.2, vol = 1) {
  const c = ac(); if (!c) return;
  const v = Math.min(1, settings().volume) * 0.18 * vol; // tope bajo a propósito
  const o = c.createOscillator(), g = c.createGain(), now = c.currentTime;
  o.type = 'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), now + Math.min(0.4, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g).connect(c.destination);
  o.start(now); o.stop(now + dur + 0.05);
}

// "Pop" suave para las burbujas.
export function pop() {
  const c = ac(); if (!c) return;
  const v = Math.min(1, settings().volume) * 0.15;
  const o = c.createOscillator(), g = c.createGain(), now = c.currentTime;
  o.type = 'sine';
  o.frequency.setValueAtTime(520 + Math.random() * 120, now);
  o.frequency.exponentialRampToValueAtTime(180, now + 0.12);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), now + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  o.connect(g).connect(c.destination);
  o.start(now); o.stop(now + 0.2);
}

export function suspendAudio() { try { ctx && ctx.suspend(); } catch {} }
