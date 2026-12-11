// Pestañas Calma, Comunicar y Yo: una lista corta de opciones grandes, cada una con su dibujo,
// su color y una frase que explica para qué sirve. Siempre en el mismo orden.
import { t } from '../state.js';
import { icon } from '../icons.js';

const HUBS = {
  calma: [['burbuja', 'moon', 'bubble.title', 2], ['respirar', 'breathe', 'home.breathe', 1], ['cuerpo', 'user', 'body.title', 3], ['sonidos', 'drop', 'home.sounds', 5], ['mirar', 'eye', 'look.title', 2], ['lugares', 'anchor', 'home.places', 6], ['temporizador', 'clock', 'home.timer', 4], ['ruido', 'ear', 'home.noise', 3]],
  comunicar: [['tarjetas', 'card', 'home.cards', 4], ['primero', 'arrowRight', 'firstThen.title', 1], ['plan', 'shield', 'home.plan', 2], ['ayuda', 'people', 'home.help', 6]],
  yo: [['sensorial', 'user', 'sensory.title', 3], ['bateria', 'calm', 'battery.title', 6], ['agenda', 'clock', 'home.agenda', 5], ['aprendi', 'leaf', 'home.learned', 1], ['mis-cosas', 'heart', 'home.mine', 3], ['jardin', 'flower', 'garden.title', 2], ['preparar', 'check', 'setup.title', 6], ['ajustes', 'gear', 'settings.title', 4]],
};

export default function hub(main, { name }) {
  main.innerHTML = `<nav class="hub" aria-label="${t('tabs.' + name)}">
    ${HUBS[name].map(([r, ic, key, c]) => `
      <a class="hub-item" href="#${r}" style="--tc:var(--a${c})">
        <span class="chipic big">${icon(ic)}</span>
        <span class="hub-txt"><b>${t(key)}</b><span class="small">${t('hubs.d.' + r)}</span></span>
        ${icon('arrowRight', 'hub-go')}
      </a>`).join('')}
  </nav>`;
}
