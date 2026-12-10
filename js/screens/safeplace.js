// Mi lugar seguro: mis fotos una por una, lento, con cambio suave. Tocar pasa a la siguiente.
import { t, motionOK } from '../state.js';
import { getAll } from '../storage.js';

export default async function safeplace(main, { go }) {
  const photos = (await getAll('photos')).sort((a, b) => a.date - b.date);
  const phrases = (await getAll('items')).filter((x) => x.kind === 'phrase');
  if (!photos.length) { go('mis-cosas'); return; }
  const urls = photos.map((p) => URL.createObjectURL(p.blob));
  main.innerHTML = `<button class="safe" aria-label="${t('mine.tapNext')}">
      <img class="a" alt="${t('mine.photoAlt')}"><img class="b" alt="" aria-hidden="true">
    </button>
    ${phrases.length ? `<p class="lead safe-phrase" aria-live="polite"></p>` : ''}
    <p class="hint">${t('mine.tapNext')}</p>`;
  const [A, B] = main.querySelectorAll('.safe img');
  const phraseEl = main.querySelector('.safe-phrase');
  let i = 0, front = A, timer;
  A.src = urls[0]; A.classList.add('on');
  if (phraseEl) phraseEl.textContent = phrases[0].text;

  function next() {
    i = (i + 1) % urls.length;
    const back = front === A ? B : A;
    back.src = urls[i];
    back.classList.add('on'); front.classList.remove('on'); // la transición CSS hace el cambio suave
    front = back;
    if (phraseEl) phraseEl.textContent = phrases[i % phrases.length].text;
    arm();
  }
  const arm = () => { clearTimeout(timer); if (motionOK() && urls.length > 1) timer = setTimeout(next, 9000); };
  main.querySelector('.safe').addEventListener('click', next);
  arm();
  return {
    pause: () => clearTimeout(timer),
    resume: arm,
    stop: () => { clearTimeout(timer); urls.forEach(URL.revokeObjectURL); },
  };
}
