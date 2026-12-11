// Mi burbuja: un "escudo sensorial". Pantalla casi negra, una luz que respira lento,
// y —solo si la persona lo eligió— su sonido y una vibración suave al inhalar.
// Desde el modo crisis entra directo; desde Calma muestra primero cómo prepararla.
import { t, settings, setSetting, canVibrate, motionOK } from '../state.js';
import { icon } from '../icons.js';
import { getAll } from '../storage.js';
import { play, playCustom, stop as stopSound, playing } from '../soundscape.js';

const GEN = ['marron', 'lluvia', 'olas', 'latido', 'viento', 'arroyo', 'fuego', 'campanas', 'cuenco', 'ronroneo'];

export default async function bubble(main, { opts }) {
  const mine = await getAll('sounds').catch(() => []);
  let ov = null, timer = 0, startedSound = false;

  function settingsView() {
    const s = settings();
    const opt = (v, label) => `<button type="button" data-bs="${v}" aria-pressed="${s.bubbleSound === v}">${label}</button>`;
    main.innerHTML = `
      <div class="bubble-hero" aria-hidden="true"><span></span></div>
      <p class="lead center-t">${t('bubble.intro')}</p>
      <button class="btn big" data-a="enter">${icon('moon')}<span>${t('bubble.enter')}</span></button>
      <section class="panel">
        <h2>${t('bubble.settings')}</h2>
        <fieldset class="seg"><legend>${t('bubble.sound')}</legend><div class="seg-row">
          ${opt('none', t('bubble.none'))}
          ${GEN.map((k) => opt(k, t('sounds.list.' + k))).join('')}
          ${mine.map((m) => opt('mio:' + m.id, m.name.replace(/[<>&"]/g, ''))).join('')}
        </div></fieldset>
        <fieldset class="seg"><legend>${t('bubble.vibe')}</legend><div class="seg-row">
          <button type="button" data-bv="1" aria-pressed="${!!s.bubbleVibe}">${t('yes')}</button>
          <button type="button" data-bv="0" aria-pressed="${!s.bubbleVibe}">${t('no')}</button>
        </div></fieldset>
        ${canVibrate() ? '' : `<p class="small">${t('bubble.vibeNo')}</p>`}
        <p class="small">${t('bubble.tip')}</p>
      </section>`;
  }

  // La burbuja: capa a pantalla completa por encima de todo.
  function enter() {
    const s = settings();
    ov = document.createElement('div');
    ov.className = 'bubble-ov';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', t('bubble.title'));
    ov.innerHTML = `<button class="btn soft bubble-exit">${icon('back')}<span>${t('bubble.exit')}</span></button>
      <div class="bubble-light ${motionOK() ? '' : 'still'}" aria-hidden="true"></div>
      <p class="bubble-txt">${t('bubble.breathe')}</p>`;
    document.body.appendChild(ov);
    ov.querySelector('.bubble-exit').addEventListener('click', exit);
    ov.querySelector('.bubble-exit').focus();
    // Respiración: la luz crece al inhalar y baja al exhalar (mismo ritmo que "Respirar").
    const light = ov.querySelector('.bubble-light');
    let inhale = false;
    const step = () => {
      inhale = !inhale;
      const d = inhale ? s.breathIn : s.breathOut;
      if (motionOK()) { light.style.transitionDuration = d + 's'; light.classList.toggle('big', inhale); }
      // Vibración suave al inhalar (solo si la persona la activó y el teléfono puede).
      if (inhale && s.bubbleVibe && canVibrate()) { try { navigator.vibrate(Array.from({ length: d * 2 }, (_, i) => (i % 2 ? 380 : 120))); } catch {} }
      timer = setTimeout(step, d * 1000);
    };
    step();
    // Sonido elegido (sube despacio); si ya sonaba algo, lo dejo como está.
    if (s.bubbleSound && s.bubbleSound !== 'none' && !playing()) {
      startedSound = true;
      if (s.bubbleSound.startsWith('mio:')) { const r = mine.find((m) => 'mio:' + m.id === s.bubbleSound); if (r) playCustom(r, 0.45); }
      else play(s.bubbleSound, 0.45);
    }
  }
  function exit() {
    clearTimeout(timer);
    try { navigator.vibrate && navigator.vibrate(0); } catch {}
    if (startedSound) { stopSound(); startedSound = false; }
    if (ov) { ov.remove(); ov = null; }
    // Desde una crisis, al salir voy al Inicio (ahí aparece "Recuperarme").
    if (opts && opts.dim) location.hash = 'inicio'; else settingsView();
  }

  main.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.a === 'enter') enter();
    if (b.dataset.bs) { setSetting('bubbleSound', b.dataset.bs); settingsView(); }
    if (b.dataset.bv) { setSetting('bubbleVibe', b.dataset.bv === '1'); settingsView(); }
  });

  settingsView();
  if (opts && opts.dim) enter(); // desde el modo crisis: directo a la burbuja
  return {
    stop: () => { clearTimeout(timer); try { navigator.vibrate && navigator.vibrate(0); } catch {} if (startedSound) stopSound(); if (ov) ov.remove(); },
  };
}
