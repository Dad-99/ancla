// Cómo quiere la persona que Ancla le hable: como mujer, como hombre o con palabras neutras.
// Con eso las frases ("Estoy cansada" / "Estoy cansado" / "Me siento sin energía") y la voz quedan de acuerdo.
import { t, settings, replaceSettings } from '../state.js';
import { icon } from '../icons.js';

export function setGender(g) {
  const s = { ...settings(), gender: g };
  // La voz sigue el género, salvo que la persona ya haya elegido una voz a mano en Ajustes.
  if (!s.voiceKindSet && g !== 'n') s.voiceKind = g === 'm' ? 'male' : 'female';
  replaceSettings(s);
}

export function genderButtons() {
  const cur = settings().gender;
  return ['f', 'm', 'n'].map((g, i) => `
    <button class="choice gpick" data-g="${g}" aria-pressed="${cur === g}">
      <span class="chipic" style="--tc:var(--a${[3, 5, 6][i]})">${icon(g === 'n' ? 'chat' : 'user')}</span>
      <span><b>${t('gender.' + g)}</b><br><span class="small">${t('gender.' + g + 'Ex')}</span></span>
    </button>`).join('');
}

export default function gender(main, { go }) {
  main.innerHTML = `<div class="welcome">
    <div class="w-art" aria-hidden="true">${icon('chat')}</div>
    <h2 tabindex="-1">${t('gender.title')}</h2>
    <p>${t('gender.intro')}</p>
    <div class="stack">${genderButtons()}</div></div>`;
  main.querySelector('h2').focus({ preventScroll: true });
  main.addEventListener('click', (e) => {
    const b = e.target.closest('[data-g]');
    if (!b) return;
    setGender(b.dataset.g);
    go('inicio');
  });
}
