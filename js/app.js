// Arranque y navegación. Rutas simples con #nombre (sin barras) para que funcionen en cualquier lugar.
import { t, settings, applySettings, keepAwake, esc, addTexts } from './state.js';
// El resto de los textos se carga en paralelo apenas abre la app (no demora el Inicio ni la crisis).
const moreTexts = import('./i18n/es-CL-extra.js').then((m) => addTexts(m.default)).catch(() => {});
import { askPersist } from './storage.js';
import { suspendAudio } from './audio.js';
import { icon } from './icons.js';
// Ruta de crisis: se carga al inicio, siempre disponible.
import home from './screens/home.js';
import crisis from './screens/crisis.js';
import breathe from './screens/breathe.js';
import cards from './screens/cards.js';
import help from './screens/help.js';
import look from './screens/look.js';

// parent = adónde lleva "Volver". Siempre el mismo destino: predecible.
const GAMES = ['burbujas', 'cuentas', 'arena', 'ordenar', 'lava', 'sentidos', 'memoria', 'mandala', 'laberinto', 'rompecabezas', 'estrellas', 'patrones', 'formas', 'caleido'];
// tab = pestaña de la barra inferior a la que pertenece la pantalla. imm = pantalla inmersiva (sin barra inferior).
const R = {
  inicio: { title: 'home.title', mod: home, tab: 'inicio', root: true },
  crisis: { title: 'crisis.title', parent: 'inicio', mod: crisis, awake: true, imm: true },
  respirar: { title: 'breathe.title', parent: 'calma', mod: breathe, awake: true, tab: 'calma', imm: true },
  tarjetas: { title: 'cards.title', parent: 'comunicar', mod: cards, tab: 'comunicar' },
  ayuda: { title: 'help.title', parent: 'comunicar', mod: help, tab: 'comunicar' },
  mirar: { title: 'look.title', parent: 'calma', mod: look, awake: true, tab: 'calma', imm: true },
  // Pestañas
  calma: { title: 'tabs.calma', load: () => import('./screens/hub.js'), tab: 'calma', root: true },
  comunicar: { title: 'tabs.comunicar', load: () => import('./screens/hub.js'), tab: 'comunicar', root: true },
  yo: { title: 'tabs.yo', load: () => import('./screens/hub.js'), tab: 'yo', root: true },
  juegos: { title: 'games.title', load: () => import('./screens/games.js'), tab: 'juegos', root: true },
  // El resto se carga solo cuando se abre.
  'mis-cosas': { title: 'mine.title', parent: 'yo', load: () => import('./screens/mine.js'), tab: 'yo' },
  'lugar-seguro': { title: 'mine.safePlace', parent: 'mis-cosas', load: () => import('./screens/safeplace.js'), awake: true, tab: 'yo', imm: true },
  sentir: { title: 'mood.title', parent: 'yo', load: () => import('./screens/mood.js'), tab: 'yo' },
  bateria: { title: 'battery.title', parent: 'yo', load: () => import('./screens/battery.js'), tab: 'yo' },
  sonidos: { title: 'sounds.title', parent: 'calma', load: () => import('./screens/sounds.js'), tab: 'calma' },
  lugares: { title: 'places.title', parent: 'calma', load: () => import('./screens/places.js'), tab: 'calma' },
  ruido: { title: 'noise.title', parent: 'calma', load: () => import('./screens/noise.js'), tab: 'calma' },
  burbuja: { title: 'bubble.title', parent: 'calma', load: () => import('./screens/bubble.js'), awake: true, tab: 'calma' },
  cuerpo: { title: 'body.title', parent: 'calma', load: () => import('./screens/body.js'), tab: 'calma' },
  sensorial: { title: 'sensory.title', parent: 'yo', load: () => import('./screens/sensory.js'), tab: 'yo' },
  preparar: { title: 'setup.title', parent: 'yo', load: () => import('./screens/setup.js'), tab: 'yo' },
  temporizador: { title: 'timer.title', parent: 'calma', load: () => import('./screens/timer.js'), awake: true, tab: 'calma' },
  plan: { title: 'plan.title', parent: 'comunicar', load: () => import('./screens/plan.js'), tab: 'comunicar' },
  primero: { title: 'firstThen.title', parent: 'comunicar', load: () => import('./screens/firstthen.js'), tab: 'comunicar' },
  aprendi: { title: 'learn.title', parent: 'yo', load: () => import('./screens/learned.js'), tab: 'yo' },
  agenda: { title: 'agenda.title', parent: 'yo', load: () => import('./screens/agenda.js'), tab: 'yo' },
  despues: { title: 'after.title', parent: 'inicio', load: () => import('./screens/after.js'), tab: 'inicio' },
  jardin: { title: 'garden.title', parent: 'juegos', load: () => import('./screens/garden.js'), tab: 'juegos' },
  ajustes: { title: 'settings.title', parent: 'yo', load: () => import('./screens/prefs.js'), tab: 'yo' },
  genero: { title: 'app', parent: 'inicio', load: () => import('./screens/gender.js'), bare: true, imm: true },
  bienvenida: { title: 'app', parent: 'inicio', load: () => import('./screens/welcome.js'), bare: true, imm: true },
};
const GAME_TITLES = { burbujas: 'games.bubbles', cuentas: 'games.beads', arena: 'games.sand', ordenar: 'games.sort', lava: 'games.lava', sentidos: 'games.senses', memoria: 'games.memory', mandala: 'games.mandala', laberinto: 'games.maze', rompecabezas: 'games.puzzle', estrellas: 'games.stars', patrones: 'games.patterns', formas: 'games.shapes', caleido: 'games.kaleido' };
for (const g of GAMES) R['juego-' + g] = { title: GAME_TITLES[g], parent: 'juegos', game: g, load: () => import('./screens/game.js'), awake: g === 'lava', tab: 'juegos', imm: true };

let main = document.getElementById('main');
const backBtn = document.getElementById('back');
const titleEl = document.getElementById('title');
const rightEl = document.getElementById('right');
let current = null;   // { stop, pause, resume }
let opts = {};        // opciones de una sola navegación (ej. pantalla más oscura)
let routeName = '';
let firstRender = true;

export function go(name, o = {}) {
  opts = o;
  if (location.hash.slice(1) === name) render(); else location.hash = name;
}
// Reemplaza la ruta sin dejar historial (para el atajo del modo crisis).
export function swap(name, o = {}) {
  opts = o;
  history.replaceState(null, '', '#' + name);
  render();
}

function stopCurrent() {
  try { current && current.stop && current.stop(); } catch {}
  current = null;
}

async function render() {
  let name = location.hash.slice(1) || 'inicio';
  if (!R[name]) name = 'inicio';
  if (name === 'inicio' && !settings().welcomeDone) name = 'bienvenida';
  else if (name === 'inicio' && !settings().gender) name = 'genero'; // una sola vez: cómo quiere que le hablen
  const route = R[name];
  const o = opts; opts = {};
  stopCurrent();
  routeName = name;

  // Barra superior: "Volver" siempre en la misma esquina.
  document.body.classList.toggle('bare', !!route.bare);
  // Barra inferior (como una app): visible en las pantallas normales; oculta en crisis, juegos y modo simple.
  const simple = settings().mode === 'simple';
  document.body.classList.toggle('simple', simple);
  const showTabs = !route.imm && !simple && !o.dim;
  document.body.classList.toggle('has-tabs', showTabs);
  drawTabs(route.tab, showTabs);
  document.documentElement.dataset.dim = o.dim ? '1' : '0'; // pantalla más oscura en crisis
  applySettings();
  backBtn.hidden = !route.parent || (route.root && !simple);
  // En modo simple, "Volver" siempre lleva al Inicio (menos pantallas que recordar).
  backBtn.dataset.to = simple && ['calma', 'comunicar', 'yo', 'juegos'].includes(route.parent) ? 'inicio' : route.parent || '';
  titleEl.textContent = t(route.title);
  rightEl.innerHTML = '';
  keepAwake(!!route.awake);
  // Si hay una crisis en curso, anoto qué herramienta se abrió (para aprender qué ayuda). Solo en el teléfono.
  import('./learn.js').then((m) => m.trackUse(name)).catch(() => {});

  // Cambio el contenedor por uno nuevo: así se borran los eventos de la pantalla anterior
  // (si no, al volver a una pantalla sus botones responderían dos veces).
  const fresh = main.cloneNode(false);
  main.replaceWith(fresh);
  main = fresh;
  // La primera pantalla aparece sin transición (en una crisis cada milisegundo cuenta); las demás con un fundido suave.
  main.className = firstRender ? 'main' : 'main enter';
  firstRender = false;
  main.dataset.route = name;
  try {
    if (!route.mod) { await moreTexts; titleEl.textContent = t(route.title); } // pantallas que se cargan después: espero sus textos
    const mod = route.mod || (await route.load()).default;
    if (routeName !== name) return; // el usuario ya se fue a otra pantalla
    const res = await mod(main, { go, swap, opts: o, game: route.game, name });
    if (routeName !== name) { try { res && res.stop && res.stop(); } catch {} return; }
    current = res || null;
  } catch (e) {
    console.error(e);
    showError();
  }
  requestAnimationFrame(() => main.classList.remove('enter'));
  // Llevo el foco al título para lectores de pantalla, sin mover la vista.
  titleEl.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

// Pestañas de la barra inferior: siempre las mismas 5, en el mismo orden.
const TABS = [['inicio', 'home'], ['calma', 'calm'], ['juegos', 'play'], ['comunicar', 'chat'], ['yo', 'user']];
const tabbar = document.getElementById('tabbar');
function drawTabs(active, show) {
  if (!tabbar) return;
  tabbar.hidden = !show;
  if (!show) return;
  tabbar.innerHTML = TABS.map(([k, ic]) => `<a href="#${k}" class="tab ${k === active ? 'on' : ''}" ${k === active ? 'aria-current="page"' : ''}>${icon(ic)}<span>${t('tabs.' + k)}</span></a>`).join('');
}

function showError() {
  stopCurrent();
  main.innerHTML = `<div class="stack center"><p class="lead">${t('openError')}</p><a class="btn big" href="#inicio">${icon('home')}<span>${t('goHome')}</span></a></div>`;
}

backBtn.innerHTML = `${icon('back')}<span>${t('back')}</span>`;
backBtn.addEventListener('click', () => go(backBtn.dataset.to || 'inicio'));

window.addEventListener('hashchange', render);

// Accesibilidad global (fuera de los juegos):
// - "Decir el nombre de los botones": al tocar un botón, el teléfono lo dice en voz alta (para quien no lee).
// - "Ignorar toques repetidos": si se toca de nuevo antes de 0,7 s, ese toque no hace nada.
let lastTap = 0;
document.addEventListener('click', (e) => {
  const el = e.target.closest && e.target.closest('a, button');
  if (!el || routeName.startsWith('juego-')) return;
  const s = settings();
  if (s.noRepeat) {
    const now = Date.now();
    if (now - lastTap < 700) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    lastTap = now;
  }
  if (s.sayButtons) {
    const txt = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim();
    if (txt) import('./voice.js').then((m) => m.speak(txt));
  }
}, true);
// Si la app pasa a segundo plano, pauso animaciones y sonido (ahorra batería).
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { suspendAudio(); try { current && current.pause && current.pause(); } catch {} }
  else { try { current && current.resume && current.resume(); } catch {} if (R[routeName]?.awake) keepAwake(true); }
});
// Si cambia el tema del teléfono, actualizo los colores.
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applySettings); } catch {}
try { matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', applySettings); } catch {}

// Guardo el aviso de instalación de Android para ofrecerlo en Ajustes.
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__installPrompt = e; });

// Aviso pequeño abajo cuando suena un paisaje de sonido, con botón para detenerlo (visible en todas las pantallas).
export function soundPill(kind, stopFn, label = '') {
  const el = document.getElementById('sound-pill');
  if (!el) return;
  el.hidden = !kind;
  document.body.classList.toggle('has-pill', !!kind); // deja espacio abajo para que el aviso no tape nada
  el.innerHTML = kind ? `${icon('drop')}<span>${t('sounds.playing', { name: esc(label || t('sounds.list.' + kind)) })}</span><button class="btn soft mini" type="button">${t('sounds.stop')}</button>` : '';
  if (kind) el.querySelector('button').onclick = stopFn;
}

applySettings();
render();
askPersist();
setTimeout(() => import('./storage.js').then((m) => m.rebuildSnap()), 1500); // después de dibujar

// Service worker: funciona sin internet. Una versión nueva se aplica solo la próxima vez que se abre.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./service-worker.js').catch(() => {}); });
}
