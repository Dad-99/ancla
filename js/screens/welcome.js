// Bienvenida: solo la primera vez. 3 pantallas cortas, "Saltar" siempre visible.
// También muestro "Estoy en crisis": nadie debería tener que leer la bienvenida en una crisis.
import { t, setSetting, settings } from '../state.js';
import { icon } from '../icons.js';
import { genderButtons, setGender } from './gender.js';

export default function welcome(main, { go }) {
  let i = settings().gender ? 0 : -1;
  const done = (to = 'inicio') => { setSetting('welcomeDone', true); go(to); };
  function draw() {
    // Paso 0: cómo quiere que le hablen (antes de los textos, para que todo quede de acuerdo).
    if (i === -1) {
      main.innerHTML = `<div class="welcome"><div class="w-art" aria-hidden="true">${icon('chat')}</div>
        <h2 tabindex="-1">${t('gender.title')}</h2><p>${t('gender.intro')}</p>
        <div class="stack">${genderButtons()}
        <button class="btn soft crisis-mini" data-a="crisis">${icon('anchor')}<span>${t('home.crisis')}</span></button></div></div>`;
      main.querySelector('h2').focus({ preventScroll: true });
      return;
    }
    const n = i + 1;
    main.innerHTML = `
      <div class="welcome">
        <div class="w-art" aria-hidden="true">${icon(['anchor', 'shield', 'heart'][i])}</div>
        <h2 tabindex="-1">${t('welcome.s' + n + 't')}</h2>
        <p class="lead">${t('welcome.s' + n)}</p>
        <p class="small" aria-hidden="true">${'●'.repeat(n)}${'○'.repeat(3 - n)}</p>
        <div class="stack">
          <button class="btn big" data-a="next">${t(i < 2 ? 'next' : 'welcome.start')}</button>
          ${i < 2 ? `<button class="btn soft" data-a="skip">${t('skip')}</button>` : ''}
          <button class="btn soft crisis-mini" data-a="crisis">${icon('anchor')}<span>${t('home.crisis')}</span></button>
        </div>
      </div>`;
    main.querySelector('h2').focus({ preventScroll: true });
  }
  main.addEventListener('click', (e) => {
    const g = e.target.closest('[data-g]');
    if (g) { setGender(g.dataset.g); i = 0; draw(); return; }
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'next') { if (i < 2) { i++; draw(); } else done(); }
    if (a === 'skip') done();
    if (a === 'crisis') done('crisis');
  });
  draw();
}
