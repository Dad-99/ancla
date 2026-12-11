// Menú de juegos: arriba Mi jardín (el progreso), luego juegos con etapas y juegos libres.
import { t } from '../state.js';
import { loadProgress } from '../storage.js';
import { icon } from '../icons.js';
import { STAGED, STAGE_COUNT } from './game.js';
import { practiceDays } from '../learn.js';

const FREE = [['caleido', 'kaleido'], ['burbujas', 'bubbles'], ['cuentas', 'beads'], ['arena', 'sand'], ['lava', 'lava'], ['sentidos', 'senses']];

export default function games(main) {
  const p = loadProgress();
  const flowers = Object.keys(STAGED).reduce((s, k) => s + Math.min(STAGE_COUNT[k], p[k] || 0), 0) + practiceDays().length;
  main.innerHTML = `
    <a class="garden-tile" href="#jardin">
      <span class="chipic big" style="--tc:var(--a6)">${icon('flower')}</span>
      <span><b>${t('games.garden')}</b><br><span class="small">${t('games.gardenFlowers', { n: flowers })}</span></span>
    </a>
    <h2 class="sec">${t('games.withStages')}</h2>
    <nav class="tiles" aria-label="${t('games.withStages')}">
      ${Object.entries(STAGED).map(([k, v], i) => {
        const d = Math.min(STAGE_COUNT[k], p[k] || 0), n = STAGE_COUNT[k];
        return `<a class="tile" href="#juego-${k}" style="--tc:var(--a${(i % 6) + 1})">
          <span class="chipic">${icon(v.ic)}</span><span>${t(v.name)}</span>
          <span class="small">${t('games.progress', { a: d, b: n })}</span>
          <span class="bar-prog thin" aria-hidden="true"><span style="width:${(d / n) * 100}%"></span></span></a>`;
      }).join('')}
    </nav>
    <h2 class="sec">${t('games.free')}</h2>
    <nav class="tiles" aria-label="${t('games.free')}">
      ${FREE.map(([r, k], i) => `<a class="tile" href="#juego-${r}" style="--tc:var(--a${((i + 2) % 6) + 1})"><span class="chipic">${icon(k)}</span><span>${t('games.' + k)}</span></a>`).join('')}
    </nav>`;
}
