// Tarjetas para comunicar: para mostrar a otra persona cuando no puedo hablar.
// Se pueden crear, editar, ordenar y borrar. Si el almacenamiento falla, igual muestro las tarjetas base.
import { t, settings, setSetting, esc } from '../state.js';
import { getAll, put, del, uid } from '../storage.js';
import { icon } from '../icons.js';

const defaults = () => t('cards.defaults').map((text, i) => ({ id: 'd' + i, text, order: i, extra: i === 5 ? t('cards.autismExtra') : '' }));

export default async function cards(main) {
  let list = [];
  let editing = false;

  async function load() {
    try {
      if (!settings().cardsSeeded) {
        for (const c of defaults()) await put('cards', c);
        setSetting('cardsSeeded', true);
      }
      list = (await getAll('cards')).sort((a, b) => a.order - b.order);
    } catch { list = []; }
    if (!list.length && !editing) list = defaults(); // nunca dejar la pantalla vacía en una crisis
  }

  function draw() {
    main.innerHTML = `
      <p class="lead">${t('cards.intro')}</p>
      <ul class="cards" role="list">
        ${list.map((c, i) => editing ? `
          <li class="card-edit" data-id="${esc(c.id)}">
            <label class="sr" for="c-${i}">${t('cards.textLabel')}</label>
            <textarea id="c-${i}" rows="2" maxlength="140">${esc(c.text)}</textarea>
            <div class="row-links tight">
              <button class="btn soft" data-a="up" ${i === 0 ? 'disabled' : ''}>${icon('up')}<span>${t('up')}</span></button>
              <button class="btn soft" data-a="down" ${i === list.length - 1 ? 'disabled' : ''}>${icon('down')}<span>${t('down')}</span></button>
              <button class="btn soft" data-a="del">${icon('trash')}<span>${t('delete')}</span></button>
            </div>
          </li>` : `
          <li><button class="cardbtn" data-i="${i}">${icon('card')}<span>${esc(c.text)}</span></button></li>`).join('')}
      </ul>
      <div class="row-links">
        ${editing ? `<button class="btn soft" data-a="add">${icon('plus')}<span>${t('cards.newCard')}</span></button>` : ''}
        <button class="btn soft" data-a="mode">${icon(editing ? 'resume' : 'edit')}<span>${t(editing ? 'cards.doneEdit' : 'cards.editMode')}</span></button>
      </div>`;
  }

  // Al salir de editar, borro las tarjetas vacías y guardo el orden.
  async function tidy() {
    for (const c of list.filter((x) => !x.text.trim())) await del('cards', c.id);
    list = list.filter((x) => x.text.trim());
    await persist();
  }

  async function persist() {
    for (const [i, c] of list.entries()) { c.order = i; await put('cards', c); }
  }

  function show(c) {
    const ov = document.createElement('div');
    ov.className = 'fullcard';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', c.text);
    ov.tabIndex = -1;
    ov.innerHTML = `<p class="fc-text">${esc(c.text)}</p>${c.extra ? `<p class="fc-extra">${esc(c.extra)}</p>` : ''}<button class="btn fc-close">${t('close')}</button><p class="fc-hint">${t('cards.tapClose')}</p>`;
    const close = () => { ov.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    ov.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    document.body.appendChild(ov);
    ov.querySelector('.fc-close').focus();
    // Pantalla completa si el teléfono lo permite (se ignora si no).
    try { ov.requestFullscreen && ov.requestFullscreen().catch(() => {}); } catch {}
    const exitFs = () => { try { document.fullscreenElement && document.exitFullscreen(); } catch {} };
    ov.addEventListener('click', exitFs);
    cleanup = () => { exitFs(); close(); };
  }
  let cleanup = () => {};

  main.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.i !== undefined) return show(list[+b.dataset.i]);
    const a = b.dataset.a;
    const li = b.closest('[data-id]');
    const idx = li ? list.findIndex((c) => c.id === li.dataset.id) : -1;
    if (a === 'mode') {
      if (editing) await tidy();
      editing = !editing;
      await load(); draw();
    } else if (a === 'add') {
      list.push({ id: uid(), text: '', order: list.length }); draw();
      main.querySelector(`#c-${list.length - 1}`)?.focus();
    } else if (a === 'del' && idx >= 0) {
      await del('cards', list[idx].id); list.splice(idx, 1); await persist(); draw();
    } else if ((a === 'up' || a === 'down') && idx >= 0) {
      const j = a === 'up' ? idx - 1 : idx + 1;
      [list[idx], list[j]] = [list[j], list[idx]];
      await persist(); draw();
      main.querySelector(`[data-id="${CSS.escape(list[j].id)}"] [data-a=${a}]`)?.focus();
    }
  });
  // Guardo el texto mientras se escribe (sin botón "Guardar" que olvidar).
  main.addEventListener('input', (e) => {
    const li = e.target.closest('[data-id]');
    if (!li) return;
    const c = list.find((x) => x.id === li.dataset.id);
    if (c) { c.text = e.target.value; put('cards', c); }
  });

  await load();
  draw();
  return { stop: () => { cleanup(); if (editing) tidy(); } };
}
