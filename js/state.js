// Estado compartido y utilidades pequeñas: ajustes, textos, vibración, pantalla encendida.
import TXT from './i18n/es-CL.js';
import { loadSettings, saveSettings } from './storage.js';

let S = loadSettings();
export const settings = () => S;

export function setSetting(k, v) {
  S = { ...S, [k]: v };
  saveSettings(S);
  applySettings();
}
export function replaceSettings(s) { S = s; saveSettings(S); applySettings(); }

// Agrega textos (los que se cargan después). Mezcla por dentro para no borrar lo que ya estaba.
export function addTexts(more) {
  const merge = (a, b) => { for (const [k, v] of Object.entries(b)) { if (v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object') merge(a[k], v); else a[k] = v; } };
  merge(TXT, more);
}

// t('home.crisis') o t('help.call', { name: 'Ana' })
// Frases con género: {{masculino|femenino|neutro}}. Se elige según cómo la persona quiere que le hablen.
const G = { m: 0, f: 1, n: 2 };
export function gx(v) {
  if (typeof v === 'string') return v.includes('{{') ? v.replace(/\{\{([^}]*)\}\}/g, (_, a) => { const p = a.split('|'); return p[G[S.gender] ?? 2] ?? p[0]; }) : v;
  if (Array.isArray(v)) return v.map(gx);
  return v;
}
export function t(key, vars) {
  let v = key.split('.').reduce((o, k) => (o ? o[k] : undefined), TXT);
  if (v === undefined) return key;
  if (vars && typeof v === 'string') v = v.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  return gx(v);
}

const mq = (q) => { try { return matchMedia(q).matches; } catch { return false; } };

// ¿Puedo animar? Primero manda el ajuste del usuario; si no eligió, sigo al teléfono.
export function motionOK() {
  return S.motion === null ? !mq('(prefers-reduced-motion: reduce)') : !!S.motion;
}

// Colores de fondo de la barra del teléfono para cada paleta (claro / oscuro).
const BAR = { mar: ['#e8f3f3', '#0f2129'], bosque: ['#edf3ea', '#122219'], atardecer: ['#fbeee8', '#211a2b'] };

export function applySettings() {
  const r = document.documentElement;
  const dark = S.theme === 'dark' || (S.theme === 'auto' && mq('(prefers-color-scheme: dark)'));
  const pal = BAR[S.palette] ? S.palette : 'mar';
  r.dataset.pal = pal;
  r.dataset.mode = dark ? 'dark' : 'light';
  r.dataset.motion = motionOK() ? 'on' : 'off';
  r.dataset.soft = S.softScreen || 'off'; // pantalla suave
  r.dataset.bg = S.bg || 'ambiente';       // fondo elegido
  r.style.setProperty('--fs', S.font);
  const meta = document.querySelector('meta[name=theme-color]');
  if (meta) meta.content = BAR[pal][dark || r.dataset.dim === '1' ? 1 : 0];
}

export const canVibrate = () => 'vibrate' in navigator;
export function vibrate(ms = 30) {
  if (!S.vibration || !canVibrate()) return;
  try { navigator.vibrate(ms); } catch {}
}

// Mantener la pantalla encendida en crisis y respiración (si el teléfono lo permite).
let lock = null;
export async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); }
    if (!on && lock) { await lock.release(); lock = null; }
  } catch { lock = null; }
}

// Escapar texto del usuario antes de ponerlo en HTML.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// Mensaje corto y tranquilo abajo de la pantalla (sin sonido, sin animación brusca).
let toastTimer;
export function note(msg) {
  const n = document.getElementById('note');
  if (!n) return;
  n.textContent = msg;
  n.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { n.hidden = true; }, 3500);
}
