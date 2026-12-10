// Inicio: el botón de crisis arriba y grande. Pocas opciones, siempre en el mismo orden.
// Cada opción tiene su color, para reconocerla sin leer.
import { t } from '../state.js';
import { icon } from '../icons.js';

export default function home(main) {
  const tile = (href, ic, key, c) => `<a class="tile" href="#${href}" style="--tc:var(--a${c})"><span class="chipic">${icon(ic)}</span><span>${t(key)}</span></a>`;
  const link = (href, ic, key, c) => `<a class="btn soft" href="#${href}"><span class="chipic" style="--tc:var(--a${c})">${icon(ic)}</span><span>${t(key)}</span></a>`;
  main.innerHTML = `
    <a class="crisis-btn" href="#crisis">${icon('anchor')}<span>${t('home.crisis')}</span></a>
    <nav class="tiles" aria-label="${t('app')}">
      ${tile('respirar', 'breathe', 'home.breathe', 1)}
      ${tile('juegos', 'play', 'home.games', 2)}
      ${tile('mis-cosas', 'heart', 'home.mine', 3)}
      ${tile('tarjetas', 'card', 'home.cards', 5)}
    </nav>
    <nav class="home-links" aria-label="${t('app')}">
      ${link('sentir', 'mood', 'home.mood', 4)}
      ${link('ayuda', 'people', 'home.help', 6)}
    </nav>`;
}
