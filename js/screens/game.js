// Contenedor común de los juegos.
// - Juegos libres: devuelven { pause, resume, stop }.
// - Juegos con etapas: exportan `stages` (cuántas hay) y `start(el, etapa, terminar)`.
//   Muestro un camino de etapas, la etapa, y al terminar una pantalla tranquila con la flor ganada.
//   No se puede perder y no hay tiempo: solo se avanza.
import { t, vibrate, settings, setSetting } from '../state.js';
import { loadProgress, saveProgress } from '../storage.js';
import { tone, setGameMode } from '../audio.js';
import { icon } from '../icons.js';

export const STAGED = {
  memoria: { load: () => import('../games/memory.js'), name: 'games.memory', hint: 'games.memoryHint', ic: 'memory' },
  mandala: { load: () => import('../games/mandala.js'), name: 'games.mandala', hint: 'games.mandalaHint', ic: 'mandala' },
  laberinto: { load: () => import('../games/maze.js'), name: 'games.maze', hint: 'games.mazeHint', ic: 'maze' },
  rompecabezas: { load: () => import('../games/puzzle.js'), name: 'games.puzzle', hint: 'games.puzzleHint', ic: 'puzzle' },
  ordenar: { load: () => import('../games/sort.js'), name: 'games.sort', hint: 'games.sortStageHint', ic: 'sort' },
  estrellas: { load: () => import('../games/stars.js'), name: 'games.stars', hint: 'games.starsHint', ic: 'star' },
  patrones: { load: () => import('../games/patterns.js'), name: 'games.patterns', hint: 'games.patternsHint', ic: 'pattern' },
  formas: { load: () => import('../games/shapes.js'), name: 'games.shapes', hint: 'games.shapesHint', ic: 'shapes' },
};
// Cantidad de etapas de cada juego (lo repito aquí para mostrar el progreso sin cargar el juego).
export const STAGE_COUNT = { memoria: 20, mandala: 16, laberinto: 20, rompecabezas: 16, ordenar: 15, estrellas: 15, patrones: 15, formas: 12 };

// Interruptor de sonido del juego: se elige al empezar (apagado por defecto) y se puede cambiar en el momento.
const soundSwitch = () => `<div class="game-sound" role="group" aria-label="${t('games.sound')}">
  <button type="button" data-gs="1" aria-pressed="${!!settings().gameSound}">${icon('music')}<span>${t('games.soundOn')}</span></button>
  <button type="button" data-gs="0" aria-pressed="${!settings().gameSound}">${icon('mute')}<span>${t('games.soundOff')}</span></button></div>`;
function bindSound(root) {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-gs]');
    if (!b) return;
    setSetting('gameSound', b.dataset.gs === '1');
    root.querySelectorAll('[data-gs]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.gs === b.dataset.gs)));
    if (b.dataset.gs === '1') tone(392, 0.6, 0.5); // muestra suave de cómo suena
  });
}

const FREE = {
  burbujas: [() => import('../games/bubbles.js'), 'games.bubblesHint'],
  cuentas: [() => import('../games/beads.js'), 'games.beadsHint'],
  arena: [() => import('../games/sand.js'), 'games.sandHint'],
  lava: [() => import('../games/lava.js'), 'look.hint'],
  sentidos: [() => import('../games/senses.js'), ''],
  caleido: [() => import('../games/kaleido.js'), 'games.kaleidoHint'],
};

export default async function game(main, { game: g, go }) {
  setGameMode(true);
  bindSound(main);
  if (FREE[g]) {
    const [load, hint] = FREE[g];
    main.innerHTML = `<div class="game">${soundSwitch()}<div class="stage"></div>${hint ? `<p class="hint">${t(hint)}</p>` : ''}</div>`;
    const r = (await load()).default(main.querySelector('.stage'), main) || {};
    return { ...r, stop: () => { setGameMode(false); r.stop && r.stop(); } };
  }

  const info = STAGED[g];
  const mod = await info.load();
  const N = mod.stages;
  let current = null;
  const doneCount = () => Math.min(N, loadProgress()[g] || 0);
  const stop = () => { try { current && current.stop && current.stop(); } catch {} current = null; };

  // 1) Camino de etapas
  function path() {
    stop();
    const d = doneCount();
    const next = Math.min(N, d + 1);
    main.innerHTML = `
      <div class="stage-head">
        <span class="chipic big" style="--tc:var(--a${(Object.keys(STAGED).indexOf(g) % 6) + 1})">${icon(info.ic)}</span>
        <div><p class="lead">${t(info.name)}</p><p class="small">${t('games.progress', { a: d, b: N })}</p></div>
      </div>
      <div class="bar-prog" role="img" aria-label="${t('games.progress', { a: d, b: N })}"><span style="width:${(d / N) * 100}%"></span></div>
      <p class="small">${t('games.stagesIntro')}</p>
      <p class="small"><b>${t('games.sound')}</b></p>
      ${soundSwitch()}
      <button class="btn big" data-play="${next}">${icon('resume')}<span>${t('games.play', { n: next })}</span></button>
      <ol class="path" aria-label="${t('games.stages')}">
        ${Array.from({ length: N }, (_, i) => {
          const n = i + 1, isDone = n <= d, open = n <= d + 1;
          return `<li><button class="node ${isDone ? 'done' : ''} ${n === next ? 'next' : ''}" ${open ? `data-play="${n}"` : 'disabled'}
            aria-label="${open ? t('games.stageOf', { a: n, b: N }) : t('games.locked', { n })}">${isDone ? icon('flower') : open ? n : icon('lock')}</button></li>`;
        }).join('')}
      </ol>`;
  }

  // 2) Jugar una etapa
  function play(n) {
    stop();
    main.innerHTML = `
      <div class="game staged">
        <p class="stage-label"><span>${t('games.stageOf', { a: n, b: N })}</span><button class="btn soft mini" data-a="path">${t('games.stages')}</button></p>
        ${soundSwitch()}
        <div class="stage free-scroll"></div>
        <p class="hint">${t(info.hint)}</p>
      </div>`;
    window.scrollTo(0, 0);
    current = mod.start(main.querySelector('.stage'), n, () => finished(n));
  }

  // 3) Etapa completa: mensaje corto, sin exagerar.
  function finished(n) {
    const before = doneCount();
    const p = loadProgress();
    p[g] = Math.max(p[g] || 0, n);
    saveProgress(p);
    const newFlower = n > before;
    tone(392, 1.2, 0.7); setTimeout(() => tone(523, 1.4, 0.6), 350); vibrate(40);
    setTimeout(() => {
      stop();
      main.innerHTML = `
        <div class="stage-done">
          <div class="bloom" aria-hidden="true">${icon('flower')}</div>
          <h2 tabindex="-1">${t('games.stageDone', { n })}</h2>
          ${newFlower ? `<p>${t('games.flower')}</p>` : ''}
          ${n >= N ? `<p>${t('games.allDone')}</p>` : ''}
          <div class="stack">
            ${n < N ? `<button class="btn big" data-play="${n + 1}">${icon('resume')}<span>${t('games.nextStage')}</span></button>` : ''}
            <button class="btn soft" data-play="${n}">${t('games.repeat')}</button>
            <button class="btn soft" data-a="path">${t('games.stages')}</button>
            <a class="btn soft" href="#jardin">${icon('flower')}<span>${t('games.seeGarden')}</span></a>
          </div>
        </div>`;
      main.querySelector('h2').focus({ preventScroll: true });
    }, 900);
  }

  main.addEventListener('click', (e) => {
    const b = e.target.closest('[data-play],[data-a=path]');
    if (!b || b.disabled) return;
    if (b.dataset.play) play(+b.dataset.play); else path();
  });

  path();
  return {
    stop: () => { setGameMode(false); stop(); },
    pause: () => current && current.pause && current.pause(),
    resume: () => current && current.resume && current.resume(),
  };
}
