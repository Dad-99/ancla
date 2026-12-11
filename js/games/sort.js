// Ordenar colores (con etapas): llevar cada ficha a su caja. No hay error: si se suelta en otro lugar, vuelve suave.
// También funciona tocando: toca una ficha y después su caja (útil con teclado o manos temblorosas).
import { vibrate } from '../state.js';
import { tone } from '../audio.js';

export const stages = 15;
const COLORS = [3, 3, 3, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 6];
const PER = [2, 3, 3, 3, 3, 4, 3, 4, 4, 5, 3, 4, 4, 5, 5];
const NAMES = ['turquesa', 'lavanda', 'durazno', 'amarillo', 'celeste', 'verde'];

export function start(stage, n, finish) {
  const nc = COLORS[n - 1], per = PER[n - 1];
  stage.classList.add('sort');
  stage.innerHTML = `
    <div class="pile"></div>
    <div class="bins" style="--n:${nc}">${Array.from({ length: nc }, (_, i) => `<button class="bin" data-c="${i}" style="--c:var(--a${i + 1})" aria-label="Caja ${NAMES[i]}"><span class="bin-in"></span></button>`).join('')}</div>`;
  const pile = stage.querySelector('.pile');
  let selected = null, drag = null, timer;

  const tiles = [];
  for (let c = 0; c < nc; c++) for (let k = 0; k < per; k++) tiles.push(c);
  tiles.sort(() => Math.random() - 0.5);
  pile.innerHTML = tiles.map((c, i) => `<button class="chip" data-c="${c}" style="--c:var(--a${c + 1})" aria-label="Ficha ${NAMES[c]} ${i + 1}"></button>`).join('');

  function place(chip, bin) {
    if (+chip.dataset.c !== +bin.dataset.c) { back(chip); return; }
    chip.classList.remove('sel'); chip.style.transform = '';
    chip.disabled = true;
    bin.querySelector('.bin-in').appendChild(chip);
    tone(330 + +bin.dataset.c * 50, 0.6, 0.6); vibrate(20);
    if (!pile.querySelector('.chip')) timer = setTimeout(finish, 600);
  }
  function back(chip) { chip.classList.remove('sel'); chip.style.transform = ''; } // la transición CSS la devuelve suave

  stage.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip:not(:disabled)');
    const bin = e.target.closest('.bin');
    if (chip && !drag?.moved) {
      if (selected) selected.classList.remove('sel');
      selected = selected === chip ? null : chip;
      if (selected) selected.classList.add('sel');
    } else if (bin && selected) { place(selected, bin); selected = null; }
  });

  // Arrastrar con el dedo.
  stage.addEventListener('pointerdown', (e) => {
    const chip = e.target.closest('.chip:not(:disabled)');
    if (!chip) return;
    drag = { chip, x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
    chip.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    if (drag.moved) { drag.chip.classList.add('dragging'); drag.chip.style.transform = `translate(${dx}px,${dy}px)`; }
  });
  stage.addEventListener('pointerup', (e) => {
    if (!drag) return;
    const d = drag;
    d.chip.classList.remove('dragging');
    if (d.moved) {
      d.chip.style.visibility = 'hidden';
      const under = document.elementFromPoint(e.clientX, e.clientY);
      d.chip.style.visibility = '';
      const bin = under && under.closest && under.closest('.bin');
      if (bin) place(d.chip, bin); else back(d.chip);
      if (selected) { selected.classList.remove('sel'); selected = null; }
    }
    setTimeout(() => { drag = null; }, 0); // dejar que el click vea "moved"
  });
  stage.addEventListener('pointercancel', () => { if (drag) back(drag.chip); drag = null; });

  return { stop: () => clearTimeout(timer) };
}
