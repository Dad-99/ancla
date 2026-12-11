// Mi batería: cómo está mi energía hoy, qué me descarga y qué me recarga.
// Ayuda a prevenir: ver la sobrecarga antes de que llegue la crisis.
import { t, esc, note } from '../state.js';
import { getAll, put, saveSnap } from '../storage.js';
import { icon } from '../icons.js';

const dayKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; // fecha local
export { BAT_COL, batterySVG } from '../batt.js';
import { BAT_COL, batterySVG } from '../batt.js';

export async function todayBattery() {
  const rows = await getAll('battery');
  const k = dayKey(new Date());
  return rows.filter((r) => dayKey(new Date(r.date)) === k).sort((a, b) => b.date - a.date)[0] || null;
}

export default async function battery(main, { go }) {
  const levels = t('battery.levels');
  let level = null, drains = new Set(), charges = new Set();
  const today = await todayBattery();
  if (today) { level = today.level; (today.drains || []).forEach((x) => drains.add(x)); (today.charges || []).forEach((x) => charges.add(x)); }

  async function draw(msg = '') {
    const rows = (await getAll('battery')).sort((a, b) => a.date - b.date);
    // Último registro de cada uno de los últimos 7 días.
    const last = {};
    rows.forEach((r) => { last[dayKey(new Date(r.date))] = r; });
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d; });
    const wd = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
    // Conteo de qué descarga y qué recarga (todos los registros).
    const count = (key) => { const c = {}; rows.forEach((r) => (r[key] || []).forEach((x) => { c[x] = (c[x] || 0) + 1; })); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 4); };
    const bars = (list, col) => {
      if (!list.length) return `<p class="small">${t('mood.noData')}</p>`;
      const max = list[0][1];
      return `<div class="hbars">${list.map(([k, n]) => `<div class="hb"><span>${esc(k)}</span><span class="hb-bar"><i style="width:${(n / max) * 100}%;background:${col}"></i></span><span class="small">${n === 1 ? t('battery.once') : t('battery.times', { n })}</span></div>`).join('')}</div>`;
    };
    const chip = (txt, set, key) => `<button class="tag" data-set="${key}" data-v="${esc(txt)}" aria-pressed="${set.has(txt)}">${esc(txt)}</button>`;

    main.innerHTML = `
      <p class="lead">${t('battery.ask')}</p>
      <div class="batt-pick" role="group" aria-label="${t('battery.ask')}">
        ${levels.map((l, i) => `<button class="bp" data-l="${i}" aria-pressed="${level === i}" style="--c:${BAT_COL[i]}">${batterySVG(i, 0.42)}<span>${l}</span></button>`).join('')}
      </div>
      <p class="small">${t('battery.drains')}</p>
      <div class="tags">${t('battery.drainList').map((x) => chip(x, drains, 'd')).join('')}</div>
      <p class="small">${t('battery.charges')}</p>
      <div class="tags">${t('battery.chargeList').map((x) => chip(x, charges, 'c')).join('')}</div>
      <button class="btn big" data-a="save" ${level === null ? 'disabled' : ''}>${t('battery.save')}</button>
      <div aria-live="polite" class="mood-msg">${msg}</div>
      <section class="panel">
        <h2>${t('battery.week')}</h2>
        <div class="week" role="img" aria-label="${days.map((d) => `${d.getDate()}/${d.getMonth() + 1}: ${last[dayKey(d)] ? levels[last[dayKey(d)].level] : t('battery.noData')}`).join(', ')}">
          ${days.map((d) => { const r = last[dayKey(d)]; const lv = r ? r.level : null; return `<div class="wk"><span class="wk-bar"><i style="height:${lv === null ? 0 : 8 + (lv / 5) * 92}%;background:${lv === null ? 'transparent' : BAT_COL[lv]}"></i></span><span class="small">${wd[d.getDay()]}</span></div>`; }).join('')}
        </div>
      </section>
      <section class="panel"><h2>${t('battery.patterns')}</h2>${bars(count('drains'), 'var(--a3)')}</section>
      <section class="panel"><h2>${t('battery.patternsUp')}</h2>${bars(count('charges'), 'var(--a6)')}</section>`;
  }

  main.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.l !== undefined) { level = +b.dataset.l; await draw(); main.querySelector(`[data-l="${level}"]`)?.focus({ preventScroll: true }); return; }
    if (b.dataset.set) {
      const set = b.dataset.set === 'd' ? drains : charges, v = b.dataset.v;
      set.has(v) ? set.delete(v) : set.add(v);
      b.setAttribute('aria-pressed', String(set.has(v)));
      return;
    }
    if (b.dataset.a === 'save' && level !== null) {
      const rec = today && !today._new ? today : { date: Date.now() };
      Object.assign(rec, { level, drains: [...drains], charges: [...charges], date: rec.date || Date.now() });
      await put('battery', rec);
      saveSnap({ battery: { date: rec.date, level } });
      const msg = level <= 1
        ? `<p>${t('battery.saved')} ${t('battery.low')}</p><a class="btn" href="#lugares">${icon('anchor')}<span>${t('battery.goPlaces')}</span></a>`
        : `<p>${t('battery.saved')}</p>`;
      note(t('battery.saved'));
      await draw(msg);
    }
    if (b.dataset.a === 'go') go('lugares');
  });

  await draw();
}
