// Arranque y navegación. Rutas simples con #nombre (sin barras) para que funcionen en cualquier lugar.
import { t, settings, applySettings, keepAwake } from './state.js';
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
const GAMES = ['burbujas', 'cuentas', 'arena', 'ordenar', 'lava', 'sentidos', 'memoria', 'mandala', 'laberinto', 'rompecabezas'];
const R = {
  inicio: { title: 'home.title', mod: home },
  crisis: { title: 'crisis.title', parent: 'inicio', mod: crisis, awake: true },
  respirar: { title: 'breathe.title', parent: 'inicio', mod: breathe, awake: true },
  tarjetas: { title: 'cards.title', parent: 'inicio', mod: cards },
  ayuda: { title: 'help.title', parent: 'inicio', mod: help },
  mirar: { title: 'look.title', parent: 'inicio', mod: look, awake: true },
  // El resto se carga solo cuando se abre.
  juegos: { title: 'games.title', parent: 'inicio', load: () => import('./screens/games.js') },
  'mis-cosas': { title: 'mine.title', parent: 'inicio', load: () => import('./screens/mine.js') },
  'lugar-seguro': { title: 'mine.safePlace', parent: 'mis-cosas', load: () => import('./screens/safeplace.js'), awake: true },
  sentir: { title: 'mood.title', parent: 'inicio', load: () => import('./screens/mood.js') },
  jardin: { title: 'garden.title', parent: 'juegos', load: () => import('./screens/garden.js') },
  ajustes: { title: 'settings.title', parent: 'inicio', load: () => import('./screens/prefs.js') },
  bienvenida: { title: 'app', parent: 'inicio', load: () => import('./screens/welcome.js'), bare: true },
};
const GAME_TITLES = { burbujas: 'games.bubbles', cuentas: 'games.beads', arena: 'games.sand', ordenar: 'games.sort', lava: 'games.lava', sentidos: 'games.senses', memoria: 'games.memory', mandala: 'games.mandala', laberinto: 'games.maze', rompecabezas: 'games.puzzle' };
for (const g of GAMES) R['juego-' + g] = { title: GAME_TITLES[g], parent: 'juegos', game: g, load: () => import('./screens/game.js'), awake: g === 'lava' };

const main = document.getElementById('main');
const backBtn = document.getElementById('back');
const titleEl = document.getElementById('title');
const rightEl = document.getElementById('right');
let current = null;   // { stop, pause, resume }
let opts = {};        // opciones de una sola navegación (ej. pantalla más oscura)
let routeName = '';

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
  const route = R[name];
  const o = opts; opts = {};
  stopCurrent();
  routeName = name;

  // Barra superior: "Volver" siempre en la misma esquina.
  document.body.classList.toggle('bare', !!route.bare);
  document.documentElement.dataset.dim = o.dim ? '1' : '0'; // pantalla más oscura en crisis
  applySettings();
  backBtn.hidden = !route.parent;
  backBtn.dataset.to = route.parent || '';
  titleEl.textContent = t(route.title);
  rightEl.innerHTML = name === 'inicio'
    ? `<a class="iconbtn" href="#ajustes" aria-label="${t('home.settings')}">${icon('gear')}<span class="sr">${t('home.settings')}</span></a>` : '';
  keepAwake(!!route.awake);

  main.innerHTML = '';
  main.className = 'main enter';
  main.dataset.route = name;
  try {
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

function showError() {
  stopCurrent();
  main.innerHTML = `<div class="stack center"><p class="lead">${t('openError')}</p><a class="btn big" href="#inicio">${icon('home')}<span>${t('goHome')}</span></a></div>`;
}

backBtn.innerHTML = `${icon('back')}<span>${t('back')}</span>`;
backBtn.addEventListener('click', () => go(backBtn.dataset.to || 'inicio'));

window.addEventListener('hashchange', render);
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

applySettings();
render();
askPersist();

// Service worker: funciona sin internet. Una versión nueva se aplica solo la próxima vez que se abre.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./service-worker.js').catch(() => {}); });
}
