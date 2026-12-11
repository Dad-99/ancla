// Mi jardín: cada etapa completa es una flor. Es la forma de ver el avance sin puntajes.
import { t } from '../state.js';
import { loadProgress } from '../storage.js';
import { icon } from '../icons.js';
import { STAGED, STAGE_COUNT } from './game.js';
import { practiceDays } from '../learn.js';

// Una flor simple en SVG, con el color de su juego.
function flower(x, y, col, s) {
  const petals = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2;
    return `<ellipse cx="${(x + Math.cos(a) * 7 * s).toFixed(1)}" cy="${(y + Math.sin(a) * 7 * s).toFixed(1)}" rx="${5.5 * s}" ry="${3.6 * s}" transform="rotate(${(a * 180) / Math.PI} ${(x + Math.cos(a) * 7 * s).toFixed(1)} ${(y + Math.sin(a) * 7 * s).toFixed(1)})" style="fill:${col}"/>`;
  }).join('');
  return `<g><path d="M${x} ${y + 6 * s} Q ${x - 4 * s} ${y + 22 * s} ${x} ${y + 34 * s}" stroke="var(--leaf)" stroke-width="${2.2 * s}" fill="none"/>
    <ellipse cx="${x - 5 * s}" cy="${y + 22 * s}" rx="${5 * s}" ry="${2.4 * s}" transform="rotate(-30 ${x - 5 * s} ${y + 22 * s})" style="fill:var(--leaf)"/>
    ${petals}<circle cx="${x}" cy="${y}" r="${4 * s}" style="fill:var(--a4)"/></g>`;
}

export default function garden(main) {
  const p = loadProgress();
  const games = Object.keys(STAGED);
  const list = [];
  games.forEach((g, gi) => { for (let k = 0; k < Math.min(STAGE_COUNT[g], p[g] || 0); k++) list.push(`var(--a${(gi % 6) + 1})`); });
  const pd = practiceDays().length;
  for (let k = 0; k < pd; k++) list.push('var(--a5)'); // cada día de práctica también es una flor
  const total = list.length;

  // Coloco las flores en filas, con un poco de variación para que se vea natural (siempre igual, sin azar).
  const W = 340, cols = 8, rowH = 46;
  const rows = Math.max(2, Math.ceil(total / cols));
  const H = 70 + rows * rowH + 30;
  const fl = list.map((col, i) => {
    const r = Math.floor(i / cols), c = i % cols;
    const x = 26 + c * ((W - 52) / (cols - 1)) + (r % 2 ? 10 : 0) * (c < cols - 1 ? 1 : -1);
    const y = 70 + r * rowH + ((i * 7) % 5);
    return flower(x, y, col, 0.9);
  }).join('');

  main.innerHTML = `
    <div class="garden">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${total === 1 ? t('garden.one') : t('garden.total', { n: total })}">
        <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--g1)"/><stop offset="1" style="stop-color:var(--g3)"/></linearGradient></defs>
        <rect width="${W}" height="${H}" rx="22" fill="url(#sky)"/>
        <circle cx="${W - 46}" cy="40" r="20" style="fill:var(--a4)" opacity=".85"/>
        <path d="M0 ${60} Q ${W / 3} 40 ${W / 1.6} 58 T ${W} 52 V ${H} H 0 Z" style="fill:var(--ground)" />
        ${fl}
      </svg>
      <p class="lead">${total === 0 ? t('garden.empty') : total === 1 ? t('garden.one') : t('garden.total', { n: total })}</p>
      <p class="small">${t('garden.intro')}</p>
      <ul class="list" role="list">
        <li><span><span class="dotc" style="background:var(--a5)"></span>${t('garden.practice')}</span><span class="small">${t('garden.practiceN', { n: pd })}</span></li>
        ${games.map((g, gi) => `<li><span><span class="dotc" style="background:var(--a${(gi % 6) + 1})"></span>${t(STAGED[g].name)}</span><span class="small">${t('games.progress', { a: Math.min(STAGE_COUNT[g], p[g] || 0), b: STAGE_COUNT[g] })}</span></li>`).join('')}
      </ul>
      <a class="btn big" href="#juegos">${icon('play')}<span>${t('garden.toGames')}</span></a>
    </div>`;
}
