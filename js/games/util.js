// Herramientas comunes para los juegos de canvas: tamaño, bucle de animación y modo liviano.
import { motionOK } from '../state.js';

// Canvas nítido pero sin pasar de 2x (los teléfonos con 3x se ponen lentos).
export function canvas(stage) {
  const cv = document.createElement('canvas');
  stage.appendChild(cv);
  const ctx = cv.getContext('2d');
  const c = { cv, ctx, w: 0, h: 0, dpr: 1 };
  c.resize = () => {
    const r = stage.getBoundingClientRect();
    c.dpr = Math.min(2, window.devicePixelRatio || 1);
    c.w = Math.max(1, r.width); c.h = Math.max(1, r.height);
    cv.width = Math.round(c.w * c.dpr); cv.height = Math.round(c.h * c.dpr);
    ctx.setTransform(c.dpr, 0, 0, c.dpr, 0, 0);
  };
  c.resize();
  c.ro = new ResizeObserver(() => { c.resize(); c.onresize && c.onresize(); });
  c.ro.observe(stage);
  return c;
}

// Bucle con pausa/reanudar. Si los fps bajan de 45, activa el modo liviano (menos partículas).
export function loop(draw) {
  let raf = 0, last = 0, running = false;
  const state = { light: false };
  let frames = 0, t0 = 0;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    frames++;
    if (!t0) t0 = now;
    if (now - t0 > 2000) {
      const fps = (frames * 1000) / (now - t0);
      if (fps < 45) state.light = true;
      frames = 0; t0 = now;
    }
    draw(dt, state);
    raf = requestAnimationFrame(frame);
  }
  state.start = () => { if (running) return; running = true; last = 0; t0 = 0; frames = 0; raf = requestAnimationFrame(frame); };
  state.pause = () => { running = false; cancelAnimationFrame(raf); };
  state.stop = state.pause;
  return state;
}

export const moving = motionOK;

// Colores de la paleta elegida (Mar, Bosque o Atardecer).
export const soft = () => [1, 2, 3, 4, 5, 6].map((i) => cssVar('--a' + i));

// Punto del puntero relativo al elemento.
export function pt(e, el) {
  const r = el.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

// Lee un color de la paleta actual (para dibujar en canvas).
export const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888';
