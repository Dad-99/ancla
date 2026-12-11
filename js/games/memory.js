// Memoria: buscar pares de cartas iguales. Sin tiempo y sin contar intentos.
// Si las dos cartas no son iguales, se dan vuelta solas, lento.
import { t } from '../state.js';
import { icon } from '../icons.js';
import { tone } from '../audio.js';

export const stages = 20;
const PAIRS = [2, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12];
const SYM = ['star', 'heart', 'leaf', 'moon', 'sun', 'drop', 'flower', 'fish', 'cloud', 'bubbles', 'bell', 'cat'];
const NAME = { star: 'Estrella', heart: 'Corazón', leaf: 'Hoja', moon: 'Luna', sun: 'Sol', drop: 'Gota', flower: 'Flor', fish: 'Pez', cloud: 'Nube', bubbles: 'Burbujas', bell: 'Campana', cat: 'Gato' };

export function start(el, n, done) {
  const pairs = PAIRS[n - 1];
  // Cada etapa usa símbolos distintos para que no sea siempre igual.
  const syms = Array.from({ length: pairs }, (_, i) => SYM[(i + n * 3) % SYM.length]);
  const deck = [...syms, ...syms].map((s, i) => ({ s, c: (SYM.indexOf(s) % 6) + 1, k: i })).sort(() => Math.random() - 0.5);
  const cols = deck.length <= 6 ? 3 : 4;
  el.innerHTML = `
    <p class="small center-t" aria-live="polite"></p>
    <div class="mem" style="--cols:${cols}">
      ${deck.map((d, i) => `<button class="mcard" data-i="${i}" aria-label="Carta ${i + 1}">
        <span class="back" aria-hidden="true"></span>
        <span class="face" style="--tc:var(--a${d.c})" aria-hidden="true">${icon(d.s)}</span></button>`).join('')}
    </div>`;
  const status = el.querySelector('.small');
  const cards = [...el.querySelectorAll('.mcard')];
  let open = [], found = 0, busy = false, timer;
  const say = () => { status.textContent = t('games.pairs', { a: found, b: pairs }); };
  say();

  el.querySelector('.mem').addEventListener('click', (e) => {
    const b = e.target.closest('.mcard');
    if (!b || busy || b.classList.contains('open') || b.classList.contains('match')) return;
    const d = deck[+b.dataset.i];
    b.classList.add('open');
    b.setAttribute('aria-label', NAME[d.s]);
    tone(330 + open.length * 60, 0.4, 0.4);
    open.push(b);
    if (open.length < 2) return;
    const [x, y] = open;
    if (deck[+x.dataset.i].s === deck[+y.dataset.i].s) {
      x.classList.add('match'); y.classList.add('match');
      open = []; found++; say();
      tone(523, 0.9, 0.6);
      if (found === pairs) timer = setTimeout(done, 700);
    } else {
      busy = true;
      timer = setTimeout(() => {
        x.classList.remove('open'); y.classList.remove('open');
        x.setAttribute('aria-label', 'Carta ' + (+x.dataset.i + 1)); y.setAttribute('aria-label', 'Carta ' + (+y.dataset.i + 1));
        open = []; busy = false;
      }, 1200);
    }
  });
  return { stop: () => clearTimeout(timer) };
}
