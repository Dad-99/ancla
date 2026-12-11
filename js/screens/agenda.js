// Mi agenda: anticipar lo que viene. Cada actividad tiene un "paso a paso" (como una historia social),
// qué llevar y qué hacer si me sobrecargo. El calendario del teléfono puede avisar antes.
import { t, esc, note } from '../state.js';
import { getAll, put, del, saveSnap, upcoming } from '../storage.js';
import { icon } from '../icons.js';
import { eventICS, downloadICS } from '../ics.js';

import { TPL_ICON, whenText, untilText, localInput } from '../when.js';
export { TPL_ICON, whenText, untilText };

export async function nextEvents(hours = 24) {
  const now = Date.now();
  return (await getAll('events')).filter((e) => new Date(e.date) - now > -60 * 60e3 && new Date(e.date) - now < hours * 3600e3).sort((a, b) => new Date(a.date) - new Date(b.date));
}

export default async function agenda(main, { opts }) {
  let view = 'list', cur = null, step = 0;
  const tpls = Object.keys(t('agenda.templates'));

  async function draw() {
    window.scrollTo(0, 0);
    if (view === 'list') return drawList();
    if (view === 'pick') return drawPick();
    if (view === 'form') return drawForm();
    if (view === 'story') return drawStory();
  }

  async function drawList() {
    const all = (await getAll('events')).sort((a, b) => new Date(a.date) - new Date(b.date));
    const cut = Date.now() - 3 * 3600e3;
    const up = all.filter((e) => new Date(e.date) >= cut), past = all.filter((e) => new Date(e.date) < cut).reverse().slice(0, 5);
    const row = (e) => `<li class="ev"><span class="chipic" style="--tc:var(--a${(tpls.indexOf(e.tpl) % 6) + 1})">${icon(TPL_ICON[e.tpl] || 'star')}</span>
      <span class="ev-main"><b>${esc(e.title)}</b><span class="small">${whenText(new Date(e.date))} · ${untilText(new Date(e.date))}</span></span>
      <button class="btn soft mini" data-open="${esc(e.id)}">${t('agenda.story')}</button></li>`;
    main.innerHTML = `
      <p class="small">${t('agenda.intro')}</p>
      <button class="btn big" data-a="new">${icon('plus')}<span>${t('agenda.add')}</span></button>
      <h2 class="sec">${t('agenda.upcoming')}</h2>
      ${up.length ? `<ul class="list evs" role="list">${up.map(row).join('')}</ul>` : `<p>${t('agenda.empty')}</p>`}
      ${past.length ? `<h2 class="sec">${t('agenda.past')}</h2><ul class="list evs" role="list">${past.map(row).join('')}</ul>` : ''}
      <section class="panel">
        <h2>${t('agenda.daily')}</h2>
        <p class="small">${t('agenda.dailyWhy')}</p>
        <div class="stack"><label for="daily-t"><b>${t('agenda.dailyTime')}</b></label><select id="daily-t">${Array.from({ length: 36 }, (_, i) => { const h = 6 + Math.floor(i / 2), m = i % 2 ? '30' : '00'; const v = `${String(h).padStart(2, '0')}:${m}`; return `<option ${v === '20:00' ? 'selected' : ''}>${v}</option>`; }).join('')}</select><button class="btn soft" data-a="daily">${icon('plus')}<span>${t('agenda.dailyBtn')}</span></button></div>
      </section>
      <a class="btn soft" href="#temporizador">${icon('breathe')}<span>${t('timer.title')}</span></a>`;
  }

  function drawPick() {
    main.innerHTML = `<p class="lead">${t('agenda.template')}</p>
      <div class="tiles">${tpls.map((k, i) => `<button class="tile" data-tpl="${k}" style="--tc:var(--a${(i % 6) + 1})"><span class="chipic">${icon(TPL_ICON[k])}</span><span>${t('agenda.templates.' + k)}</span></button>`).join('')}</div>`;
  }

  function drawForm() {
    const e = cur;
    main.innerHTML = `
      <form class="form ev-form">
        <label>${t('agenda.titleLabel')}<input name="title" maxlength="60" value="${esc(e.title)}" required></label>
        <label>${t('agenda.when')}<input name="date" type="datetime-local" value="${esc(e.date)}" required></label>
        <fieldset class="seg"><legend>${t('agenda.stepsLabel')}</legend>
          <ol class="steps-edit">${e.steps.map((s, i) => `<li><span>${esc(s)}</span><button type="button" class="iconbtn" data-sdel="${i}" aria-label="${t('delete')}: ${esc(s)}">${icon('trash')}</button></li>`).join('')}</ol>
          <div class="addrow"><label class="sr" for="new-step">${t('agenda.stepPh')}</label><input id="new-step" maxlength="100" placeholder="${t('agenda.stepPh')}"><button type="button" class="btn soft" data-a="step">${icon('plus')}<span>${t('add')}</span></button></div>
        </fieldset>
        <fieldset class="seg"><legend>${t('agenda.bring')}</legend>
          <div class="tags">${t('agenda.bringList').map((b) => `<button type="button" class="tag" data-bring="${esc(b)}" aria-pressed="${e.bring.includes(b)}">${esc(b)}</button>`).join('')}</div>
        </fieldset>
        <label>${t('agenda.ifOver')}<input name="ifOver" maxlength="120" value="${esc(e.ifOver)}" placeholder="${t('agenda.ifOverPh')}"></label>
        <button class="btn big">${t('agenda.save')}</button>
        ${e.id ? `<button type="button" class="btn soft" data-a="del">${icon('trash')}<span>${t('agenda.del')}</span></button>` : ''}
      </form>`;
  }

  function drawStory() {
    const e = cur, n = e.steps.length;
    const d = new Date(e.date);
    if (step >= n) {
      main.innerHTML = `<div class="story">
        <p class="small">${esc(e.title)} · ${whenText(d)}</p>
        <p class="lead">${t('agenda.storyEnd')}</p>
        ${e.bring.length ? `<section class="panel"><h2>${t('agenda.bring')}</h2><div class="tags">${e.bring.map((b) => `<span class="tag static">${esc(b)}</span>`).join('')}</div></section>` : ''}
        ${e.ifOver ? `<section class="panel"><h2>${t('agenda.ifOver')}</h2><p>${esc(e.ifOver)}</p></section>` : ''}
        <div class="stack">
          <button class="btn soft" data-a="restart">${t('senses.again')}</button>
          <button class="btn soft" data-a="cal">${icon('download')}<span>${t('agenda.calendar')}</span></button>
          <p class="small">${t('agenda.calendarWhy')}</p>
          <button class="btn soft" data-a="edit">${icon('edit')}<span>${t('agenda.edit')}</span></button>
          <button class="btn soft" data-a="list">${t('agenda.title')}</button>
        </div></div>`;
      return;
    }
    main.innerHTML = `<div class="story">
      <p class="small">${esc(e.title)} · ${whenText(d)} · ${untilText(d)}</p>
      <p class="small">${t('agenda.stepN', { a: step + 1, b: n })}</p>
      <div class="story-dots" aria-hidden="true">${e.steps.map((_, i) => `<i class="${i < step ? 'done' : i === step ? 'now' : ''}"></i>`).join('')}</div>
      <div class="story-card"><span class="big-n">${step + 1}</span><p class="lead" tabindex="-1">${esc(e.steps[step])}</p></div>
      <div class="row-links">
        <button class="btn big" data-a="next">${t('next')}</button>
        ${step > 0 ? `<button class="btn soft" data-a="prev">${icon('back')}<span>${t('back')}</span></button>` : ''}
      </div></div>`;
    main.querySelector('.story-card .lead').focus({ preventScroll: true });
  }

  main.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    const a = b.dataset.a;
    if (a === 'new') { view = 'pick'; return draw(); }
    if (b.dataset.tpl) {
      const k = b.dataset.tpl, d = new Date(Date.now() + 2 * 3600e3); d.setMinutes(0, 0, 0);
      cur = { tpl: k, title: k === 'otro' ? '' : t('agenda.templates.' + k), date: localInput(d), steps: [...t('agenda.steps.' + k)], bring: k === 'otro' || k === 'cambio' ? [] : ['Audífonos'], ifOver: '' };
      view = 'form'; return draw();
    }
    if (b.dataset.open) { cur = (await getAll('events')).find((e) => e.id === b.dataset.open); step = 0; view = cur && cur.steps.length ? 'story' : 'form'; if (cur && !cur.steps.length) step = 0; return draw(); }
    if (a === 'step') { const i = main.querySelector('#new-step'); const v = i.value.trim(); if (v) { syncForm(); cur.steps.push(v); drawForm(); main.querySelector('#new-step').focus(); } return; }
    if (b.dataset.sdel !== undefined) { syncForm(); cur.steps.splice(+b.dataset.sdel, 1); drawForm(); return; }
    if (b.dataset.bring) { const v = b.dataset.bring; cur.bring = cur.bring.includes(v) ? cur.bring.filter((x) => x !== v) : [...cur.bring, v]; b.setAttribute('aria-pressed', String(cur.bring.includes(v))); return; }
    if (a === 'del') { await del('events', cur.id); await snap(); view = 'list'; return draw(); }
    if (a === 'next') { step++; return draw(); }
    if (a === 'prev') { step = Math.max(0, step - 1); return draw(); }
    if (a === 'restart') { step = 0; return draw(); }
    if (a === 'edit') { view = 'form'; return draw(); }
    if (a === 'list') { view = 'list'; return draw(); }
    if (a === 'cal') { downloadICS(eventICS({ title: cur.title, date: cur.date, steps: cur.steps }), cur.title || 'ancla'); return; }
    if (a === 'daily') {
      const [h, m] = (main.querySelector('#daily-t').value || '20:00').split(':').map(Number);
      const d = new Date(); d.setHours(h, m, 0, 0);
      downloadICS(eventICS({ title: t('home.battery') + ' · Ancla', date: d, minutes: 5, rrule: 'FREQ=DAILY', alarm: 0 }), 'ancla-bateria');
    }
  });
  const snap = async () => saveSnap({ events: upcoming(await getAll('events')) });
  // Guardo lo escrito en el formulario antes de redibujar (para no perder texto).
  function syncForm() {
    const f = main.querySelector('.ev-form');
    if (!f) return;
    const el = (n) => f.elements.namedItem(n); // (f.title sería el título del formulario, no el campo)
    cur.title = el('title').value; cur.date = el('date').value; cur.ifOver = el('ifOver').value;
  }
  main.addEventListener('keydown', (e) => { if (e.target.id === 'new-step' && e.key === 'Enter') { e.preventDefault(); main.querySelector('[data-a=step]').click(); } });
  main.addEventListener('submit', async (e) => {
    e.preventDefault();
    syncForm();
    if (!cur.title.trim() || !cur.date) return;
    cur = await put('events', { ...cur, title: cur.title.trim() });
    await snap();
    note(t('agenda.saved'));
    step = 0; view = cur.steps.length ? 'story' : 'list';
    draw();
  });

  // Abrir directo el paso a paso de un evento (desde el Inicio).
  if (opts && opts.event) { cur = (await getAll('events')).find((e) => e.id === opts.event); if (cur) { view = cur.steps.length ? 'story' : 'form'; } }
  await draw();
}
