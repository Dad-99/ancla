// Mirar: formas suaves que se mueven muy lento. No hay que tocar nada.
import { t } from '../state.js';
import lava from '../games/lava.js';

export default function look(main) {
  main.innerHTML = `<div class="game full"><div class="stage" aria-label="${t('look.hint')}" role="img"></div><p class="hint">${t('look.hint')}</p></div>`;
  return lava(main.querySelector('.stage'));
}
