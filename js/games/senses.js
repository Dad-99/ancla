// 5-4-3-2-1: un paso por pantalla. Marcar círculos es opcional. Siempre se puede saltar.
import { t } from '../state.js';
import { icon } from '../icons.js';

export default function senses(stage) {
  const steps = t('senses.steps');
  let i = 0;
  stage.classList.add('senses');
  function draw() {
    if (i >= steps.length) {
      stage.innerHTML = `<div class="stack center"><p class="lead">${t('senses.end')}</p>
        <button class="btn big soft" data-a="again">${t('senses.again')}</button>
        <a class="btn big soft" href="#inicio">${icon('home')}<span>${t('goHome')}</span></a></div>`;
      stage.querySelector('h2, .lead')?.focus?.();
      return;
    }
    const s = steps[i];
    stage.innerHTML = `
      <p class="small">${t('senses.step', { a: i + 1, b: steps.length })}</p>
      <p class="lead big-n" aria-hidden="true">${s.n}</p>
      <p class="lead" tabindex="-1">${s.text}</p>
      <p class="small">${t('senses.mark')}</p>
      <div class="dots">${Array.from({ length: s.n }, (_, k) => `<button class="dot" aria-pressed="false" aria-label="${k + 1}"></button>`).join('')}</div>
      <div class="row-links">
        <button class="btn big" data-a="next">${t('next')}</button>
        <button class="btn soft" data-a="skip">${t('skip')}</button>
      </div>`;
    stage.querySelector('.lead[tabindex]').focus({ preventScroll: true });
  }
  stage.addEventListener('click', (e) => {
    const d = e.target.closest('.dot');
    if (d) { const on = d.getAttribute('aria-pressed') !== 'true'; d.setAttribute('aria-pressed', String(on)); return; }
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'next') { i++; draw(); }
    if (a === 'skip') { i = steps.length; draw(); }
    if (a === 'again') { i = 0; draw(); }
  });
  draw();
  return { stop: () => {} };
}
