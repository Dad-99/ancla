// Primero y después: una herramienta visual muy usada en autismo para anticipar.
// "Primero dentista, después parque". Tocar "Primero" al terminar lo marca hecho y destaca lo de después.
import { t, esc } from '../state.js';
import { icon } from '../icons.js';
import { tone } from '../audio.js';
import { voiceOn, speak } from '../voice.js';

const ACTS = [['comer', 'food'], ['bano', 'toilet'], ['dormir', 'bed'], ['colegio', 'school'], ['medico', 'doctor'], ['parque', 'park'], ['jugar', 'play'],
  ['tablet', 'tablet'], ['musica', 'music'], ['casa', 'home'], ['banarse', 'bath'], ['vestirse', 'shirt'], ['micro', 'bus'], ['calma', 'calm']];
const KEY = 'ancla:primero';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || { first: null, then: null, done: false }; } catch { return { first: null, then: null, done: false }; } };
const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };

export default function firstThen(main) {
  let st = load(), picking = null; // 'first' | 'then' | null

  const panel = (slot) => {
    const v = st[slot], isFirst = slot === 'first';
    const cls = `ft-panel ${isFirst && st.done ? 'done' : ''} ${!isFirst && st.done ? 'now' : ''}`;
    return `<button class="${cls}" data-slot="${slot}" aria-label="${t('firstThen.' + slot)}: ${v ? esc(v.text) : t('firstThen.pick', { slot: t('firstThen.' + slot).toLowerCase() })}">
      <span class="ft-label">${t('firstThen.' + slot)}</span>
      <span class="ft-pic">${v ? icon(v.ic) : icon('plus')}</span>
      <span class="ft-text">${v ? esc(v.text) : t('firstThen.pick', { slot: t('firstThen.' + slot).toLowerCase() })}</span>
      ${isFirst && st.done ? `<span class="ft-check">${icon('check')}</span>` : ''}
    </button>`;
  };

  function draw() {
    if (picking) {
      main.innerHTML = `<p class="lead">${t('firstThen.pick', { slot: t('firstThen.' + picking).toLowerCase() })}</p>
        <div class="ft-acts">${ACTS.map(([k, ic], i) => `<button class="tile" data-act="${k}" style="--tc:var(--a${(i % 6) + 1})"><span class="chipic">${icon(ic)}</span><span>${t('firstThen.acts.' + k)}</span></button>`).join('')}</div>
        <form class="addrow" style="margin-top:1rem"><label class="sr" for="ft-own">${t('firstThen.own')}</label><input id="ft-own" maxlength="40" placeholder="${t('firstThen.own')}"><button class="btn soft">${icon('plus')}<span>${t('add')}</span></button></form>`;
      return;
    }
    main.innerHTML = `
      <div class="ft">${panel('first')}<span class="ft-arrow" aria-hidden="true">${icon('arrowDown')}</span>${panel('then')}</div>
      <p class="lead center-t" aria-live="polite">${st.done ? t('firstThen.finished') : st.first && st.then ? t('firstThen.tapDone') : ''}</p>
      ${st.first || st.then ? `<div class="row-links"><button class="btn soft" data-a="reset">${t('firstThen.again')}</button></div>` : ''}`;
  }

  main.addEventListener('click', (e) => {
    const p = e.target.closest('[data-slot]');
    if (p) {
      const slot = p.dataset.slot;
      // Si ya están los dos, tocar "Primero" lo marca como hecho.
      if (slot === 'first' && st.first && st.then && !st.done) {
        st.done = true; save(st); tone(523, 1, 0.5); draw();
        if (voiceOn()) speak(`${t('firstThen.then')}: ${st.then.text}`);
        return;
      }
      if (slot === 'then' && st.done) return;
      picking = slot; draw(); return;
    }
    const a = e.target.closest('[data-act]');
    if (a) { const ic = ACTS.find(([k]) => k === a.dataset.act)[1]; st[picking] = { text: t('firstThen.acts.' + a.dataset.act), ic }; st.done = false; save(st); picking = null; draw(); return; }
    if (e.target.closest('[data-a=reset]')) { st = { first: null, then: null, done: false }; save(st); draw(); }
  });
  main.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = main.querySelector('#ft-own').value.trim();
    if (!v) return;
    st[picking] = { text: v, ic: 'star' }; st.done = false; save(st); picking = null; draw();
  });
  draw();
}
