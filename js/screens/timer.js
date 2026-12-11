// Temporizador visual para transiciones: un círculo que se va vaciando.
// El texto cambia cada 10 segundos (no cada segundo) para que no distraiga.
import { t, vibrate } from '../state.js';
import { tone } from '../audio.js';
import { icon } from '../icons.js';

export default function timer(main) {
  let end = 0, total = 0, tick = 0;
  const R = 88, C = 2 * Math.PI * R;
  function pick() {
    clearInterval(tick);
    main.innerHTML = `<p class="small">${t('timer.intro')}</p><p class="lead">${t('timer.pick')}</p>
      <div class="tiles">${[1, 2, 5, 10, 15, 30].map((m, i) => `<button class="tile" data-m="${m}" style="--tc:var(--a${(i % 6) + 1})"><span class="big-n">${m}</span><span>${m === 1 ? t('timer.oneMin') : t('timer.minutes', { n: m })}</span></button>`).join('')}</div>`;
  }
  function leftText(ms) {
    const m = Math.ceil(ms / 60000);
    return ms <= 0 ? '' : ms < 60000 ? t('timer.lessMin') : m === 1 ? t('timer.oneMin') : t('timer.minutes', { n: m });
  }
  function run(min) {
    total = min * 60000; end = Date.now() + total;
    main.innerHTML = `<div class="timer">
      <svg viewBox="0 0 200 200" class="ring" aria-hidden="true"><circle cx="100" cy="100" r="${R}" class="ring-bg"/><circle cx="100" cy="100" r="${R}" class="ring-fg" stroke-dasharray="${C}" stroke-dashoffset="0" transform="rotate(-90 100 100)"/></svg>
      <p class="lead timer-txt" aria-live="polite"></p>
      <div class="stack"><button class="btn soft" data-a="stop">${icon('pause')}<span>${t('timer.stop')}</span></button></div></div>`;
    const fg = main.querySelector('.ring-fg'), txt = main.querySelector('.timer-txt');
    let lastTxt = '';
    const upd = () => {
      const ms = end - Date.now();
      fg.setAttribute('stroke-dashoffset', String(C * (1 - Math.max(0, ms) / total)));
      const s = ms > 0 ? t('timer.left', { t: leftText(ms) }) : t('timer.done');
      // Cambio el texto solo cuando cambia de verdad, o cada 10 s como máximo en el último minuto.
      if (s !== lastTxt) { txt.textContent = s; lastTxt = s; }
      if (ms <= 0) {
        clearInterval(tick);
        tone(330, 1.5, 0.6); setTimeout(() => tone(262, 1.8, 0.5), 600); vibrate(60);
        main.querySelector('.stack').innerHTML = `<button class="btn" data-m="${min}">${t('timer.again')}</button><button class="btn soft" data-a="pick">${t('timer.pick')}</button>`;
      }
    };
    upd();
    tick = setInterval(upd, 1000);
  }
  main.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.m) run(+b.dataset.m);
    if (b.dataset.a === 'stop' || b.dataset.a === 'pick') pick();
  });
  pick();
  return { stop: () => clearInterval(tick) };
}
