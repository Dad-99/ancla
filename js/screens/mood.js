// Cómo me siento: escala de 5 colores. Opcional, sin juicios. Historial privado de 28 días.
import { t, note } from '../state.js';
import { getAll, put, clear } from '../storage.js';
import { icon } from '../icons.js';

const COLORS = ['#8fb3a0', '#b7c79a', '#e3c97e', '#d9a07f', '#c48a8a'];
const FACES = [
  '<path d="M8 14.5c1.1 1.3 2.4 2 4 2s2.9-.7 4-2"/>',
  '<path d="M8.5 15c1 .8 2.2 1.2 3.5 1.2s2.5-.4 3.5-1.2"/>',
  '<path d="M8.5 15.5h7"/>',
  '<path d="M8.5 16.5c1-.8 2.2-1.2 3.5-1.2s2.5.4 3.5 1.2"/>',
  '<path d="M8 17c1.1-1.3 2.4-2 4-2s2.9.7 4 2"/><path d="M7 8l2.5 1.5M17 8l-2.5 1.5"/>',
];
const face = (i) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10.5" r=".8"/><circle cx="15" cy="10.5" r=".8"/>${FACES[i]}</svg>`;
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; // fecha local, no UTC

export default async function mood(main, { go }) {
  const levels = t('mood.levels');
  let confirmClear = false;

  async function draw(msg = '') {
    const rows = (await getAll('moods')).sort((a, b) => a.date - b.date);
    const last = {};
    for (const r of rows) last[dayKey(new Date(r.date))] = r.level;
    const days = [];
    for (let k = 27; k >= 0; k--) { const d = new Date(); d.setDate(d.getDate() - k); days.push(d); }
    main.innerHTML = `
      <p class="lead">${t('mood.ask')}</p>
      <div class="levels">${levels.map((l, i) => `<button class="level" data-l="${i}" style="--c:${COLORS[i]}">${face(i)}<span>${l}</span></button>`).join('')}</div>
      <div aria-live="polite" class="mood-msg">${msg}</div>
      <section class="panel">
        <h2>${t('mood.history')}</h2>
        <div class="cal">${days.map((d) => { const l = last[dayKey(d)]; const lab = `${d.getDate()}/${d.getMonth() + 1}: ${l === undefined ? t('mood.noData') : levels[l]}`; return `<span class="day" style="--c:${l === undefined ? 'transparent' : COLORS[l]}" title="${lab}" aria-label="${lab}" role="img">${d.getDate()}</span>`; }).join('')}</div>
        ${rows.length ? (confirmClear
          ? `<p>${t('mood.clearSure')}</p><div class="row-links"><button class="btn danger" data-a="clear-yes">${t('mood.clearYes')}</button><button class="btn soft" data-a="clear-no">${t('cancel')}</button></div>`
          : `<button class="btn soft" data-a="clear">${icon('trash')}<span>${t('mood.clear')}</span></button>`) : ''}
      </section>`;
  }

  main.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.l !== undefined) {
      const level = +b.dataset.l;
      await put('moods', { date: Date.now(), level });
      const msg = level >= 3
        ? `<p>${t('mood.saved')} ${t('mood.suggest')}</p><button class="btn" data-a="crisis">${icon('anchor')}<span>${t('mood.goCrisis')}</span></button>`
        : `<p>${t('mood.saved')}</p>`;
      await draw(msg);
    }
    if (b.dataset.a === 'crisis') go('crisis');
    if (b.dataset.a === 'clear') { confirmClear = true; await draw(); main.querySelector('[data-a=clear-no]')?.focus(); }
    if (b.dataset.a === 'clear-no') { confirmClear = false; await draw(); }
    if (b.dataset.a === 'clear-yes') { await clear('moods'); confirmClear = false; await draw(); note(t('mood.cleared')); }
  });

  await draw();
}
