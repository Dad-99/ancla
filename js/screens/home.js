// Inicio: poca información, siempre en el mismo orden.
// 1) El botón de crisis.  2) UNA sola tarjeta "Para hoy" (la más importante).  3) 4 accesos rápidos.
// Lo demás vive en las pestañas de abajo (Calma, Jugar, Comunicar, Yo).
// En modo simple: solo el botón de crisis y 4 botones grandes con dibujos.
import { t, esc, settings } from '../state.js';
import { icon } from '../icons.js';
import { loadSnap } from '../storage.js';
import { batterySVG } from '../batt.js';
import { TPL_ICON, whenText } from '../when.js';
import { practicedToday, practiceSkipped, skipPracticeToday } from '../learn.js';

export default function home(main, { go }) {
  const tile = (href, ic, key, c, cls = '') => `<a class="tile ${cls}" href="#${href}" style="--tc:var(--a${c})"><span class="chipic">${icon(ic)}</span><span>${t(key)}</span></a>`;
  const crisisBtn = `<a class="crisis-btn" href="#crisis">${icon('anchor')}<span>${t('home.crisis')}</span></a>`;

  if (settings().mode === 'simple') {
    main.innerHTML = `${crisisBtn}
      <nav class="tiles big-tiles" aria-label="${t('app')}">
        ${tile('respirar', 'breathe', 'home.breathe', 1)}
        ${tile('tarjetas', 'chat', 'cards.title', 4)}
        ${tile('sonidos', 'drop', 'home.sounds', 5)}
        ${tile('mirar', 'eye', 'look.title', 2)}
      </nav>
      <button class="hold" type="button" aria-label="${t('settings.hold')}"><span class="hold-fill"></span>${icon('gear')}<span>${t('settings.hold')}</span></button>`;
    // Ajustes protegidos: hay que mantener presionado 2 segundos (evita cambios sin querer).
    const h = main.querySelector('.hold');
    let timer;
    const start = (e) => { e.preventDefault(); h.classList.add('pressing'); timer = setTimeout(() => go('ajustes'), 2000); };
    const cancel = () => { h.classList.remove('pressing'); clearTimeout(timer); };
    h.addEventListener('pointerdown', start);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => h.addEventListener(ev, cancel));
    h.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { if (!timer || !h.classList.contains('pressing')) start(e); } });
    h.addEventListener('keyup', cancel);
    return { stop: cancel };
  }

  // Resumen de hoy (lectura instantánea): elijo UNA sola cosa para mostrar.
  const s = loadSnap();
  const isToday = (ms) => ms && new Date(ms).toDateString() === new Date().toDateString();
  const b = s.battery && isToday(s.battery.date) ? s.battery : null;
  const c = s.crisis;
  const ev = (s.events || []).find((e) => new Date(e.date) - Date.now() > -3600e3 && new Date(e.date) - Date.now() < 24 * 3600e3);
  const recent = c && !c.reflected && Date.now() - c.start < 3 * 3600e3;

  let today = '';
  if (recent) {
    today = `<a class="btn soft after-link" href="#despues"><span class="chipic" style="--tc:var(--a6)">${icon('leaf')}</span><span>${t('home.after')}</span></a>`;
  } else if (ev) {
    const low = b && b.level <= 2 && isToday(new Date(ev.date).getTime());
    today = `<section class="panel next-ev"><p class="small">${whenText(new Date(ev.date))}</p>
      <p class="lead"><span class="chipic" style="--tc:var(--a5)">${icon(TPL_ICON[ev.tpl] || 'star')}</span> ${esc(ev.title)}</p>
      ${low ? `<p>${t('home.lowAndEvent', { title: esc(ev.title) })}</p>` : ''}
      <button class="btn soft" data-ev="${esc(ev.id)}">${t('home.seeSteps')}</button></section>`;
  } else if (!b) {
    today = `<a class="batt-strip" href="#bateria"><span class="batt-ic">${batterySVG(0, 0.5)}</span><span><b>${t('today.checkIn')}</b><br><span class="small batt-txt">${t('home.batteryTap')}</span></span></a>`;
  } else if (!practicedToday() && !practiceSkipped()) {
    today = `<section class="panel practice"><p class="lead">${t('home.practice')}</p><p class="small">${t('home.practiceWhy')}</p>
      <div class="row-links tight"><a class="btn" href="#respirar">${icon('breathe')}<span>${t('home.practiceGo')}</span></a><button class="btn soft" data-a="skip">${t('home.practiceNo')}</button></div></section>`;
  } else {
    today = `<a class="batt-strip" href="#bateria"><span class="batt-ic">${batterySVG(b.level, 0.5)}</span><span><b>${t('home.battery')}</b><br><span class="small batt-txt">${t('battery.levels')[b.level]}${b.level <= 1 ? '. ' + t('home.batteryLow') : ''}</span></span></a>`;
  }

  main.innerHTML = `
    ${crisisBtn}
    <h2 class="sec">${t('today.title')}</h2>
    <div class="home-extra">${today}</div>
    <h2 class="sec">${t('today.quick')}</h2>
    <nav class="tiles" aria-label="${t('today.quick')}">
      ${tile('respirar', 'breathe', 'home.breathe', 1)}
      ${tile('sonidos', 'drop', 'home.sounds', 5)}
      ${tile('tarjetas', 'chat', 'home.cards', 4)}
      ${tile('lugares', 'anchor', 'home.places', 6)}
    </nav>`;
  main.querySelector('.home-extra').addEventListener('click', (e) => {
    const evb = e.target.closest('[data-ev]');
    if (evb) go('agenda', { event: evb.dataset.ev });
    if (e.target.closest('[data-a=skip]')) { skipPracticeToday(); go('inicio'); }
  });
}
