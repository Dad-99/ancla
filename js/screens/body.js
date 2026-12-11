// Mi cuerpo: muchas personas autistas tienen dificultad para identificar lo que sienten por dentro
// (interocepción). Aquí se toca la parte del cuerpo, se elige cómo se siente, y Ancla sugiere qué puede ayudar.
import { t } from '../state.js';
import { icon } from '../icons.js';

// Sugerencias por sensación: [ruta, ícono, texto]
const TOOLS = {
  burbuja: ['moon', 'bubble.title'], respirar: ['breathe', 'home.breathe'], sonidos: ['drop', 'home.sounds'], tarjetas: ['chat', 'home.cards'],
  lugares: ['anchor', 'home.places'], 'juego-burbujas': ['bubbles', 'games.bubbles'], 'juego-arena': ['sand', 'games.sand'], 'juego-cuentas': ['beads', 'games.beads'],
  primero: ['arrowRight', 'firstThen.title'], ayuda: ['people', 'home.help'], bateria: ['calm', 'battery.title'],
};
const SUG = {
  cabeza: [['burbuja', 'sonidos'], ['tarjetas', 'ayuda'], ['burbuja', 'respirar']],
  garganta: [['respirar', 'burbuja'], ['burbuja', 'juego-arena'], ['tarjetas']],
  pecho: [['respirar', 'burbuja'], ['respirar', 'lugares'], ['respirar', 'ayuda']],
  estomago: [['respirar', 'primero'], ['tarjetas', 'burbuja'], ['tarjetas']],
  manos: [['juego-burbujas', 'juego-arena'], ['respirar', 'burbuja'], ['lugares', 'respirar']],
  piernas: [['lugares', 'respirar'], ['juego-cuentas', 'juego-burbujas'], ['burbuja', 'bateria']],
};
// Zonas tocables sobre la figura (porcentajes del alto/ancho de la figura).
const ZONES = { cabeza: [50, 10], garganta: [50, 24], pecho: [50, 36], estomago: [50, 51], manos: [16, 55], piernas: [50, 80] };

export default function body(main) {
  function figure() {
    main.innerHTML = `
      <p class="small">${t('body.intro')}</p>
      <div class="body-map">
        <svg viewBox="0 0 200 400" aria-hidden="true" class="body-svg">
          <circle cx="100" cy="42" r="30"/>
          <rect x="88" y="70" width="24" height="22" rx="8"/>
          <path d="M60 96 Q100 84 140 96 L146 220 Q100 236 54 220 Z"/>
          <path d="M60 100 L30 200 L40 232 L52 210 L72 120 Z M140 100 L170 200 L160 232 L148 210 L128 120 Z"/>
          <path d="M62 222 L70 380 L94 380 L98 240 L102 240 L106 380 L130 380 L138 222 Z"/>
        </svg>
        ${Object.entries(ZONES).map(([k, [x, y]]) => `<button class="zone" data-z="${k}" style="left:${x}%;top:${y}%">${t('body.parts.' + k)}</button>`).join('')}
      </div>`;
  }
  function feelings(z) {
    main.innerHTML = `
      <p class="lead">${t('body.what', { part: t('body.parts.' + z).toLowerCase() })}</p>
      <div class="stack">${t('body.feel.' + z).map((f, i) => `<button class="choice" data-f="${i}" data-z="${z}"><span class="chipic" style="--tc:var(--a${i + 1})">${icon('user')}</span><span>${f}</span></button>`).join('')}</div>
      <button class="btn soft" data-a="back" style="margin-top:1rem">${t('body.again')}</button>`;
  }
  function suggest(z, f) {
    const list = SUG[z][f] || ['respirar'];
    main.innerHTML = `
      <p class="small">${t('body.parts.' + z)} · ${t('body.feel.' + z)[f]}</p>
      <p class="lead">${t('body.suggest')}</p>
      <div class="stack">${list.map((r, i) => { const [ic, key] = TOOLS[r]; return `<a class="choice" href="#${r}"><span class="chipic" style="--tc:var(--a${(i % 6) + 1})">${icon(ic)}</span><span>${t(key)}</span></a>`; }).join('')}</div>
      <p class="small" style="margin-top:1rem">${t('body.note')}</p>
      <button class="btn soft" data-a="back">${t('body.again')}</button>`;
  }
  main.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.a === 'back') return figure();
    if (b.dataset.f !== undefined) return suggest(b.dataset.z, +b.dataset.f);
    if (b.dataset.z) return feelings(b.dataset.z);
  });
  figure();
}
