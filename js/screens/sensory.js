// Mi perfil sensorial: 4 preguntas simples. Según las respuestas, ajusto sonido, luz, movimiento y vibración.
// Muestro exactamente qué cambié, y todo se puede cambiar después en Ajustes.
import { t, settings, replaceSettings } from '../state.js';
import { icon } from '../icons.js';

const Q = ['sound', 'light', 'motion', 'vibe'];

export default function sensory(main) {
  let ans = { ...(settings().sensory || {}) };
  let changes = null;

  function draw() {
    main.innerHTML = `
      <p class="small">${t('sensory.intro')}</p>
      ${Q.map((q, qi) => `
        <fieldset class="seg panel" style="padding:1rem"><legend><b>${t('sensory.q.' + q)}</b></legend><div class="seg-row col">
          ${t('sensory.a').map((a, i) => `<button type="button" data-q="${q}" data-v="${i}" aria-pressed="${ans[q] === i}">${a}</button>`).join('')}
        </div></fieldset>`).join('')}
      <p class="small" aria-live="polite">${Q.every((q) => ans[q] !== undefined) ? '' : t('sensory.missing')}</p>
      <button class="btn big" data-a="apply" ${Q.every((q) => ans[q] !== undefined) ? '' : 'disabled'}>${icon('check')}<span>${t('sensory.apply')}</span></button>
      ${changes ? `<section class="panel insight"><h2 tabindex="-1">${t('sensory.done')}</h2><ul class="facts">${changes.map((c) => `<li>${icon('check')}<span>${t('sensory.c.' + c)}</span></li>`).join('')}</ul></section>` : ''}`;
  }
  main.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.q) { ans[b.dataset.q] = +b.dataset.v; changes = null; const y = window.scrollY; draw(); window.scrollTo(0, y); main.querySelector(`[data-q="${b.dataset.q}"][data-v="${b.dataset.v}"]`)?.focus({ preventScroll: true }); return; }
    if (b.dataset.a === 'apply') {
      // 0 = me molesta mucho · 1 = un poco · 2 = no me molesta
      const s = { ...settings(), sensory: ans };
      changes = [];
      if (ans.sound === 0) { s.sound = false; s.gameSound = false; s.volume = 0.2; changes.push('soundOff'); }
      else if (ans.sound === 1) { s.sound = false; s.volume = 0.3; changes.push('soundLow'); }
      if (ans.light === 0) { s.theme = 'dark'; s.softScreen = 'strong'; changes.push('lightStrong'); }
      else if (ans.light === 1) { s.softScreen = 'soft'; changes.push('lightSoft'); }
      else { s.softScreen = 'off'; changes.push('lightOff'); }
      if (ans.motion <= 1) { s.motion = false; changes.push('motionOff'); } else { s.motion = null; changes.push('motionOn'); }
      if (ans.vibe <= 1) { s.vibration = false; s.bubbleVibe = false; changes.push('vibeOff'); } else changes.push('vibeOk');
      replaceSettings(s);
      draw();
      main.querySelector('.insight h2')?.focus();
    }
  });
  draw();
}
