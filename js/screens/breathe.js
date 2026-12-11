// Respirar: un círculo crece (inhalar) y se achica (exhalar). Sin contador de rondas.
// Con "Movimiento: no", el círculo no cambia de tamaño: solo cambia el texto y un conteo lento.
import { t, settings, motionOK, vibrate } from '../state.js';
import { tone } from '../audio.js';
import { icon } from '../icons.js';
import { addPracticeDay } from '../learn.js';

let showText = true; // se recuerda mientras la app está abierta

export default function breathe(main) {
  const s = settings();
  const inS = s.breathIn, outS = s.breathOut;
  main.innerHTML = `
    <div class="breathe">
      <div class="orb-wrap"><div class="orb" aria-hidden="true"></div><p class="phase" aria-live="polite"></p><p class="count" aria-hidden="true"></p></div>
      <div class="row-links">
        <button class="btn soft" data-a="pause">${icon('pause')}<span>${t('pause')}</span></button>
        <button class="btn soft" data-a="text"><span>${t(showText ? 'breathe.hideText' : 'breathe.showText')}</span></button>
      </div>
    </div>`;
  const orb = main.querySelector('.orb'), phase = main.querySelector('.phase'), count = main.querySelector('.count');
  const pauseBtn = main.querySelector('[data-a=pause]'), textBtn = main.querySelector('[data-a=text]');
  let timer, tick, running = true, inhale = false, left = 0;

  function step() {
    inhale = !inhale;
    const dur = inhale ? inS : outS;
    left = dur;
    phase.textContent = showText ? t(inhale ? 'breathe.in' : 'breathe.out') : '';
    if (motionOK()) {
      orb.style.transitionDuration = dur + 's';
      orb.classList.toggle('big', inhale);
      count.textContent = '';
    } else {
      orb.style.transitionDuration = '0s';
      orb.classList.toggle('big', inhale);
      count.textContent = showText ? left : '';
    }
    vibrate(inhale ? 40 : 20);
    tone(inhale ? 196 : 147, Math.min(dur, 3), 0.8);
    timer = setTimeout(step, dur * 1000);
  }
  function countDown() {
    tick = setInterval(() => { left = Math.max(1, left - 1); if (!motionOK() && showText) count.textContent = left; }, 1000);
  }
  function start() { running = true; inhale = false; step(); countDown(); pauseBtn.innerHTML = `${icon('pause')}<span>${t('pause')}</span>`; }
  function pause() {
    running = false; clearTimeout(timer); clearInterval(tick);
    orb.style.transitionDuration = '1.2s'; orb.classList.remove('big'); // vuelve suave al centro
    phase.textContent = ''; count.textContent = '';
    pauseBtn.innerHTML = `${icon('resume')}<span>${t('resume')}</span>`;
  }
  pauseBtn.addEventListener('click', () => (running ? pause() : start()));
  textBtn.addEventListener('click', () => {
    showText = !showText;
    textBtn.innerHTML = `<span>${t(showText ? 'breathe.hideText' : 'breathe.showText')}</span>`;
    phase.textContent = showText && running ? t(inhale ? 'breathe.in' : 'breathe.out') : '';
    if (!showText) count.textContent = '';
  });
  // Si respira al menos 1 minuto en calma (no desde el modo crisis), cuenta como práctica del día.
  const t0 = Date.now(), calm = document.documentElement.dataset.dim !== '1';
  const practice = setTimeout(() => { if (calm) addPracticeDay(); }, 60000);
  // Empiezo después de un momento corto, para que nada aparezca de golpe.
  const first = setTimeout(start, 500);
  return {
    stop: () => { clearTimeout(first); clearTimeout(timer); clearInterval(tick); clearTimeout(practice); },
    pause: () => running && pause(),
  };
}
