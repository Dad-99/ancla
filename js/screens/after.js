// Después de la crisis: cuidarse primero. Anotar qué pasó es opcional y nunca pregunta "por qué".
// Lo que se anota sirve para ver patrones: qué pasa antes y qué ayuda más.
import { t, esc } from '../state.js';
import { getAll, put, saveSnap } from '../storage.js';
import { icon } from '../icons.js';

export async function lastCrisis() {
  const rows = (await getAll('crises')).sort((a, b) => b.start - a.start);
  return rows[0] || null;
}

export default async function after(main) {
  let rec = await lastCrisis();
  if (!rec || rec.reflected) rec = { start: Date.now(), manual: true };
  const before = new Set(rec.before || []), helped = new Set(rec.helped || []), care = new Set();

  async function draw(done = false) {
    const rows = (await getAll('crises')).filter((r) => r.reflected);
    const count = (key) => { const c = {}; rows.forEach((r) => (r[key] || []).forEach((x) => { c[x] = (c[x] || 0) + 1; })); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 4); };
    const bars = (list, col) => {
      if (!list.length) return `<p class="small">${t('after.none')}</p>`;
      const max = list[0][1];
      return `<div class="hbars">${list.map(([k, n]) => `<div class="hb"><span>${esc(k)}</span><span class="hb-bar"><i style="width:${(n / max) * 100}%;background:${col}"></i></span><span class="small">${n === 1 ? t('battery.once') : t('battery.times', { n })}</span></div>`).join('')}</div>`;
    };
    const chip = (txt, set, key) => `<button class="tag" data-set="${key}" data-v="${esc(txt)}" aria-pressed="${set.has(txt)}">${esc(txt)}</button>`;
    main.innerHTML = `
      <p class="lead">${t('after.intro')}</p>
      <ul class="care" role="list">${t('after.care').map((c, i) => `<li><button class="check" data-c="${i}" aria-pressed="${care.has(i)}">${icon('check')}<span>${c}</span></button></li>`).join('')}</ul>
      ${done ? `<section class="panel"><p class="lead">${t('after.thanks')}</p><a class="btn" href="#inicio">${icon('home')}<span>${t('goHome')}</span></a></section>` : `
      <section class="panel">
        <p>${t('after.reflect')}</p>
        <h2>${t('after.before')}</h2><div class="tags">${t('after.beforeList').map((x) => chip(x, before, 'b')).join('')}</div>
        <h2 style="margin-top:1rem">${t('after.helped')}</h2><div class="tags">${t('after.helpedList').map((x) => chip(x, helped, 'h')).join('')}</div>
        <button class="btn big" data-a="save" style="margin-top:1rem">${t('after.save')}</button>
      </section>`}
      <section class="panel"><h2>${t('after.history')}</h2>${bars(count('helped'), 'var(--a6)')}</section>
      <section class="panel"><h2>${t('after.triggers')}</h2>${bars(count('before'), 'var(--a3)')}</section>`;
  }

  main.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.c !== undefined) { const i = +b.dataset.c; care.has(i) ? care.delete(i) : care.add(i); b.setAttribute('aria-pressed', String(care.has(i))); return; }
    if (b.dataset.set) { const s = b.dataset.set === 'b' ? before : helped, v = b.dataset.v; s.has(v) ? s.delete(v) : s.add(v); b.setAttribute('aria-pressed', String(s.has(v))); return; }
    if (b.dataset.a === 'save') {
      Object.assign(rec, { before: [...before], helped: [...helped], reflected: Date.now() });
      await put('crises', rec);
      saveSnap({ crisis: { start: rec.start, reflected: true } });
      await draw(true);
      main.querySelector('.panel .lead')?.focus?.();
    }
  });
  await draw();
}
