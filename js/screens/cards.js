// Tarjetas para comunicar: para mostrar a otra persona cuando no puedo hablar.
// Se pueden crear, editar, ordenar y borrar. Si el almacenamiento falla, igual muestro las tarjetas base.
import { t, settings, setSetting, esc } from '../state.js';
import { getAll, put, del, uid } from '../storage.js';
import { icon } from '../icons.js';
import { voiceControls, hush } from '../voice.js';

// Cada tarjeta tiene un dibujo grande: así sirve también para personas que no leen.
const FEEL_IC = ['mouth', 'mute', 'hand', 'home', 'clock', 'people'];
const NEED_IC = ['toilet', 'drop', 'food', 'pain', 'bed', 'home', 'pause', 'check', 'no'];
export const PICK = ['card', 'mouth', 'mute', 'hand', 'home', 'clock', 'people', 'toilet', 'drop', 'food', 'pain', 'bed', 'pause', 'check', 'no', 'heart', 'music', 'tablet', 'park', 'bus', 'school', 'doctor', 'bath', 'shirt', 'star', 'sun', 'moon'];
const IC_NAME = { card: 'tarjeta', mouth: 'boca', mute: 'silencio', hand: 'mano', home: 'casa', clock: 'reloj', people: 'personas', toilet: 'baño', drop: 'agua', food: 'comida', pain: 'dolor', bed: 'cama', pause: 'pausa', check: 'sí', no: 'no', heart: 'corazón', music: 'música', tablet: 'tablet', park: 'parque', bus: 'micro', school: 'colegio', doctor: 'médico', bath: 'bañarse', shirt: 'ropa', star: 'estrella', sun: 'sol', moon: 'luna' };
const defaults = () => t('cards.defaults').map((text, i) => ({ id: 'd' + i, text, order: i, icon: FEEL_IC[i], group: 'f', extra: i === 5 ? t('cards.autismExtra') : '' }));
const needs = () => t('cards.needs').map((text, i) => ({ id: 'n' + i, text, order: 100 + i, icon: NEED_IC[i], group: 'n' }));
// Tarjetas guardadas antes de tener dibujos: les pongo el dibujo que corresponde.
const byText = Object.fromEntries([...defaults(), ...needs()].map((c) => [c.text, c.icon]));
const iconOf = (c) => c.icon || byText[c.text] || 'card';

export default async function cards(main) {
  let list = [];
  let urls = []; // direcciones temporales de las fotos (se liberan al salir)
  let rec = null, recId = null, recT = 0; // grabación de voz en curso
  const pic = (c, cls = 'card-pic') => { if (c.photo instanceof Blob) { const u = URL.createObjectURL(c.photo); urls.push(u); return `<span class="${cls} has-photo"><img src="${u}" alt=""></span>`; } return `<span class="${cls}">${icon(iconOf(c))}</span>`; };
  let editing = false;

  async function load() {
    try {
      if (!settings().cardsSeeded) {
        for (const c of defaults()) await put('cards', c);
        setSetting('cardsSeeded', true);
      }
      // Tarjetas de necesidades básicas (baño, agua, comida, dolor…): se agregan una sola vez.
      if (!settings().cardsNeeds) {
        for (const c of needs()) await put('cards', c);
        setSetting('cardsNeeds', true);
      }
      list = (await getAll('cards')).sort((a, b) => a.order - b.order);
      // Tarjetas de Ancla cuyo texto cambia con el género: si la persona no las editó, las pongo de acuerdo.
      const raw = { n4: ['Estoy cansado o cansada.', 'Estoy cansado.', 'Estoy cansada.', 'Me siento sin energía.'] };
      for (const c of list) if (raw[c.id] && raw[c.id].includes(c.text) && c.text !== needs()[4].text) { c.text = needs()[4].text; await put('cards', c); }
    } catch { list = []; }
    if (!list.length && !editing) list = [...defaults(), ...needs()]; // nunca dejar la pantalla vacía en una crisis
  }

  function draw() {
    urls.forEach(URL.revokeObjectURL); urls = [];
    const btn = (c) => { const i = list.indexOf(c); return `<li><button class="cardbtn" data-i="${i}">${pic(c)}<span>${esc(c.text)}</span></button></li>`; };
    const feel = list.filter((c) => c.group !== 'n'), need = list.filter((c) => c.group === 'n');
    main.innerHTML = `
      <p class="lead">${t('cards.intro')}</p>
      ${editing ? `
        <ul class="cards" role="list">
          ${list.map((c, i) => `
          <li class="card-edit" data-id="${esc(c.id)}">
            <label class="sr" for="c-${i}">${t('cards.textLabel')}</label>
            <textarea id="c-${i}" rows="2" maxlength="140">${esc(c.text)}</textarea>
            <p class="small">${t('cards.pickIcon')}</p>
            <div class="row-links tight">
              <label class="btn soft filebtn">${icon('image')}<span>${t('cards.usePhoto')}</span><input type="file" accept="image/*" class="sr" data-photo></label>
              ${c.photo ? `<button class="btn soft" data-a="nophoto">${icon('trash')}<span>${t('cards.removePhoto')}</span></button>` : ''}
            </div>
            <div class="row-links tight">
              ${'MediaRecorder' in window ? `<button class="btn soft ${recId === c.id ? 'rec-on' : ''}" data-a="rec">${icon('mic')}<span>${recId === c.id ? t('cards.recStop') : t('cards.rec')}</span></button>` : ''}
              ${c.audio ? `<button class="btn soft" data-a="recplay">${icon('resume')}<span>${t('cards.recPlay')}</span></button><button class="btn soft" data-a="recdel">${icon('trash')}<span>${t('cards.recDel')}</span></button>` : ''}
            </div>
            <div class="icon-pick" role="group" aria-label="${t('cards.pickIcon')}">${PICK.map((ic) => `<button class="ip" data-ic="${ic}" aria-pressed="${iconOf(c) === ic}" aria-label="${IC_NAME[ic] || ic}">${icon(ic)}</button>`).join('')}</div>
            <div class="row-links tight">
              <button class="btn soft" data-a="up" ${i === 0 ? 'disabled' : ''}>${icon('up')}<span>${t('up')}</span></button>
              <button class="btn soft" data-a="down" ${i === list.length - 1 ? 'disabled' : ''}>${icon('down')}<span>${t('down')}</span></button>
              <button class="btn soft" data-a="del">${icon('trash')}<span>${t('delete')}</span></button>
            </div>
          </li>`).join('')}
        </ul>` : `
        ${feel.length ? `<h2 class="sec">${t('cards.groupFeel')}</h2><ul class="cards grid" role="list">${feel.map(btn).join('')}</ul>` : ''}
        ${need.length ? `<h2 class="sec">${t('cards.groupNeed')}</h2><ul class="cards grid" role="list">${need.map(btn).join('')}</ul>` : ''}
        <button class="btn soft passport-btn" data-a="passport">${icon('shield')}<span>${t('cards.passport')}</span></button>`}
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
    const vc = voiceControls(() => c.text + (c.extra ? '. ' + c.extra : ''), () => c.audio); // con "Mi propia voz" usa la grabación
    ov.innerHTML = `${pic(c, 'fc-pic')}<p class="fc-text">${esc(c.text)}</p>${c.extra ? `<p class="fc-extra">${esc(c.extra)}</p>` : ''}${vc.html}<button class="btn fc-close">${t('close')}</button><p class="fc-hint">${t('cards.tapClose')}</p>`;
    const close = () => { hush(); ov.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    // Los botones de voz no cierran la tarjeta; tocar cualquier otra parte sí.
    ov.addEventListener('click', (e) => { if (e.target.closest('.voice-row')) return; close(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(ov);
    ov.querySelector('.fc-close').focus();
    vc.bind(ov);
    // Pantalla completa si el teléfono lo permite (se ignora si no).
    try { ov.requestFullscreen && ov.requestFullscreen().catch(() => {}); } catch {}
    const exitFs = () => { try { document.fullscreenElement && document.exitFullscreen(); } catch {} };
    ov.addEventListener('click', (e) => { if (!e.target.closest('.voice-row')) exitFs(); });
    cleanup = () => { exitFs(); close(); };
  }
  let cleanup = () => {};

  main.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.i !== undefined) return show(list[+b.dataset.i]);
    if (b.dataset.ic) {
      const c = list.find((x) => x.id === b.closest('[data-id]').dataset.id);
      if (c) { c.icon = b.dataset.ic; put('cards', c); b.parentElement.querySelectorAll('.ip').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }
      return;
    }
    if (b.dataset.a === 'passport') { const { showPassport } = await import('./plan.js'); const c = await showPassport(); cleanup = c; return; }
    const a = b.dataset.a;
    const li = b.closest('[data-id]');
    const idx = li ? list.findIndex((c) => c.id === li.dataset.id) : -1;
    if (a === 'mode') {
      if (editing) await tidy();
      editing = !editing;
      await load(); draw();
    } else if (a === 'add') {
      list.push({ id: uid(), text: '', order: list.length, icon: 'card', group: 'f' }); draw();
      main.querySelector(`#c-${list.length - 1}`)?.focus();
    } else if (a === 'rec' && idx >= 0) {
      if (rec) { rec.stop(); return; }
      // Grabar la voz de la persona (o de alguien de confianza) para esta tarjeta. Máximo 15 segundos.
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [], card = list[idx];
        rec = new MediaRecorder(stream); recId = card.id;
        rec.ondataavailable = (ev) => chunks.push(ev.data);
        rec.onstop = async () => { clearTimeout(recT); stream.getTracks().forEach((tr) => tr.stop()); card.audio = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); rec = null; recId = null; await put('cards', card); draw(); };
        rec.start(); recT = setTimeout(() => rec && rec.stop(), 15000);
        draw();
      } catch { rec = null; recId = null; }
    } else if (a === 'recplay' && idx >= 0) {
      const u = URL.createObjectURL(list[idx].audio); const au = new Audio(u); au.onended = () => URL.revokeObjectURL(u); au.play().catch(() => {});
    } else if (a === 'recdel' && idx >= 0) {
      delete list[idx].audio; await put('cards', list[idx]); draw();
    } else if (a === 'nophoto' && idx >= 0) {
      delete list[idx].photo; await put('cards', list[idx]); draw();
    } else if (a === 'del' && idx >= 0) {
      await del('cards', list[idx].id); list.splice(idx, 1); await persist(); draw();
    } else if ((a === 'up' || a === 'down') && idx >= 0) {
      const j = a === 'up' ? idx - 1 : idx + 1;
      [list[idx], list[j]] = [list[j], list[idx]];
      await persist(); draw();
      main.querySelector(`[data-id="${CSS.escape(list[j].id)}"] [data-a=${a}]`)?.focus();
    }
  });
  // Foto propia para una tarjeta (por ejemplo, el baño de la casa): más clara que un dibujo para muchas personas.
  main.addEventListener('change', async (e) => {
    if (!('photo' in e.target.dataset) || !e.target.files[0]) return;
    const c = list.find((x) => x.id === e.target.closest('[data-id]').dataset.id);
    if (!c) return;
    try { const { shrink } = await import('../photo.js'); c.photo = await shrink(e.target.files[0], 900); await put('cards', c); } catch {} // photo.js se carga solo al usarlo
    draw();
  });
  // Guardo el texto mientras se escribe (sin botón "Guardar" que olvidar).
  main.addEventListener('input', (e) => {
    if (e.target.tagName !== 'TEXTAREA') return;
    const li = e.target.closest('[data-id]');
    if (!li) return;
    const c = list.find((x) => x.id === li.dataset.id);
    if (c) { c.text = e.target.value; put('cards', c); }
  });

  await load();
  draw();
  return { stop: () => { cleanup(); if (editing) tidy(); urls.forEach(URL.revokeObjectURL); try { rec && rec.stop(); } catch {} } };
}
