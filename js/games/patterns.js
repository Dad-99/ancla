// Patrones: ¿qué sigue? Se elige entre 3 opciones. Si no es, esa opción se apaga suave y se prueba otra.
// Nunca se pierde. Cada etapa tiene 4 patrones y las etapas suben de a poco la dificultad.
import { t } from '../state.js';
import { tone } from '../audio.js';
import { svg, SHAPES, SHAPE_NAME } from './shapesvg.js';

export const stages = 15;
const UNITS = ['AB', 'AB', 'AB', 'AAB', 'ABB', 'AAB', 'ABC', 'ABC', 'AABB', 'ABCC', 'ABAC', 'AABC', 'ABCD', 'AABBC', 'ABCDE'];
const COLN = ['turquesa', 'lavanda', 'durazno', 'amarillo', 'celeste', 'verde'];
const ROUNDS = 4;
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

export function start(el, n, done) {
  const unit = UNITS[n - 1];
  const useShapes = n >= 4; // primeras etapas: solo colores; después, figuras y colores
  let round = 0, timer;
  el.classList.add('patterns');

  function make() {
    const letters = [...new Set(unit)];
    const shapes = shuffle(Object.keys(SHAPES)), cols = shuffle([1, 2, 3, 4, 5, 6]);
    const tok = {};
    letters.forEach((L, i) => { tok[L] = { s: useShapes ? shapes[i] : 'circle', c: cols[i] }; });
    const vis = Math.max(5, unit.length * 2);
    const seq = Array.from({ length: vis + 1 }, (_, i) => unit[i % unit.length]);
    const answer = seq[vis];
    // Opciones: la correcta + 2 distintas (de las del patrón o nuevas).
    const extra = { s: useShapes ? shapes[letters.length] : 'circle', c: cols[letters.length % 6] };
    const pool = [...letters.filter((L) => L !== answer).map((L) => tok[L]), extra];
    const opts = shuffle([tok[answer], ...shuffle(pool).slice(0, 2)]);
    return { seq: seq.slice(0, vis).map((L) => tok[L]), ans: tok[answer], opts };
  }

  function draw() {
    const p = make();
    const lab = (o) => `${SHAPE_NAME[o.s]} ${COLN[o.c - 1]}`;
    el.innerHTML = `
      <p class="small center-t">${t('games.round', { a: round + 1, b: ROUNDS })}</p>
      <div class="pat-row" role="img" aria-label="${p.seq.map(lab).join(', ')}, ?">
        ${p.seq.map((o) => svg(o.s, `var(--a${o.c})`)).join('')}<span class="pat-q">?</span>
      </div>
      <div class="pat-opts" role="group">
        ${p.opts.map((o, i) => `<button class="pat-opt" data-i="${i}" aria-label="${lab(o)}">${svg(o.s, `var(--a${o.c})`)}</button>`).join('')}
      </div>
      <p class="small center-t pat-msg" aria-live="polite"></p>`;
    el.querySelector('.pat-opts').addEventListener('click', (e) => {
      const b = e.target.closest('.pat-opt');
      if (!b || b.disabled) return;
      const o = p.opts[+b.dataset.i];
      if (o === p.ans) {
        el.querySelector('.pat-q').outerHTML = svg(o.s, `var(--a${o.c})`, 'pat-new');
        el.querySelectorAll('.pat-opt').forEach((x) => (x.disabled = true));
        tone(392 + round * 40, 0.7, 0.5);
        round++;
        timer = setTimeout(() => (round >= ROUNDS ? done() : draw()), 1000);
      } else {
        b.disabled = true; b.classList.add('dim');
        el.querySelector('.pat-msg').textContent = t('games.tryOther');
      }
    });
  }
  draw();
  return { stop: () => clearTimeout(timer) };
}
