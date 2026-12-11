// Voz para comunicar (tarjetas, pasaporte, nombres de botones).
// La persona elige en Ajustes: voz femenina, masculina, una voz exacta del teléfono, o SU PROPIA VOZ
// grabada en cada tarjeta. Si una tarjeta no tiene grabación, se usa la voz del teléfono.
// El interruptor para hablar está debajo del texto de cada tarjeta (apagado por defecto).
import { settings, setSetting, t } from './state.js';
import { icon } from './icons.js';

export const canSpeak = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
export const voiceOn = () => settings().voice === 'on';

// Los navegadores no dicen si una voz es femenina o masculina, así que lo deduzco por su nombre.
// Si no encuentro una voz del tipo pedido, uso una voz en español y cambio el tono (más agudo o más grave).
const FEMALE = /paulina|m[oó]nica|helena|laura|sabina|elvira|lupe|camila|francisca|isabel|soledad|esperanza|dalia|elena|luc[ií]a|marisol|paloma|conchita|pen[eé]lope|ximena|catalina|ang[eé]lica|google espa|female|mujer|femen/i;
const MALE = /jorge|diego|juan|carlos|pablo|[aá]lvaro|enrique|miguel|andr[eé]s|tom[aá]s|ra[uú]l|jos[eé]|lorenzo|alonso|gerardo|rodrigo|manuel|\bmale\b|hombre|mascul/i;
const PREF = ['es-cl', 'es-419', 'es-us', 'es-mx', 'es-ar', 'es-co', 'es-es'];
const norm = (l) => String(l || '').replace('_', '-').toLowerCase();

export function spanishVoices() {
  if (!canSpeak()) return [];
  const vs = (speechSynthesis.getVoices() || []).filter((v) => norm(v.lang).startsWith('es'));
  const rank = (v) => { const i = PREF.indexOf(norm(v.lang)); return i < 0 ? 99 : i; }; // primero Chile y Latinoamérica
  return vs.sort((a, b) => rank(a) - rank(b));
}
export const kindOf = (v) => (FEMALE.test(v.name) ? 'female' : MALE.test(v.name) ? 'male' : '');

function choose(useVoice = true) {
  const s = settings(), vs = spanishVoices();
  if (!useVoice) return { v: null, pitch: 1 };
  // Prefiero voces que funcionan sin internet (localService): las otras a veces no suenan.
  const local = (list) => list.find((v) => v.localService) || list[0];
  if (s.voiceKind === 'device' && s.voiceName) { const v = vs.find((x) => x.name === s.voiceName); if (v) return { v, pitch: 1 }; }
  const want = s.voiceKind === 'male' ? 'male' : 'female';
  const exact = vs.filter((v) => kindOf(v) === want);
  if (exact.length) return { v: local(exact), pitch: 1 };
  return { v: local(vs) || null, pitch: want === 'male' ? 0.75 : 1.15 }; // sin voz exacta: ajusto el tono
}

let audioEl = null;
function stopAudio() { if (audioEl) { try { audioEl.pause(); URL.revokeObjectURL(audioEl.src); } catch {} audioEl = null; } }

// Guardo la frase actual: Chrome a veces "olvida" una frase que nadie guarda y no la dice (error conocido).
let current = null;
function utter(text, useVoice) {
  const u = new SpeechSynthesisUtterance(text);
  const { v, pitch } = choose(useVoice);
  if (v) { try { u.voice = v; } catch {} u.voiceLabel = v.name; } // voiceLabel: para revisar qué voz se eligió
  u.lang = v ? v.lang : 'es-CL';
  u.rate = settings().voiceRate || 0.9; // un poco más lento: más claro y más calmado
  u.pitch = pitch;
  u.volume = 1;
  return u;
}

// Habla un texto. Si la persona eligió "Mi propia voz" y hay grabación, se reproduce la grabación.
export function speak(text, audio) {
  stopAudio();
  if (settings().voiceKind === 'own' && audio instanceof Blob) {
    try { audioEl = new Audio(URL.createObjectURL(audio)); audioEl.play().catch(() => {}); } catch {}
    return;
  }
  if (!canSpeak() || !text) return;
  const synth = speechSynthesis;
  const go = () => {
    try {
      try { synth.resume(); } catch {} // algunos teléfonos dejan la voz "en pausa"
      const u = utter(text, true);
      let started = false;
      u.onstart = () => { started = true; };
      current = u;
      synth.speak(u);
      // Si en 1,5 s no empezó a hablar (por ejemplo, una voz que necesita internet), pruebo con la voz por defecto.
      setTimeout(() => {
        if (started || synth.speaking || current !== u) return;
        try { synth.cancel(); } catch {}
        const u2 = utter(text, false);
        current = u2;
        synth.speak(u2);
      }, 1500);
    } catch {}
  };
  // Error de Chrome: hablar justo después de cancelar a veces no suena. Solo cancelo si algo estaba sonando,
  // y en ese caso espero un momento. Si nada sonaba, hablo de inmediato (el iPhone lo exige así, dentro del toque).
  if (synth.speaking || synth.pending) { try { synth.cancel(); } catch {} setTimeout(go, 120); }
  else go();
}

export function hush() { stopAudio(); current = null; try { canSpeak() && (speechSynthesis.speaking || speechSynthesis.pending) && speechSynthesis.cancel(); } catch {} }
// Algunos teléfonos cargan las voces tarde.
try { canSpeak() && speechSynthesis.getVoices(); } catch {}

// Interruptor de voz que va justo debajo del texto de la tarjeta o del pasaporte.
// Apagado por defecto. Al activarlo, lee el texto en ese momento; después, cada tarjeta se lee al abrirla.
export function voiceControls(getText, getAudio = () => null) {
  const hasOwn = () => settings().voiceKind === 'own' && getAudio() instanceof Blob;
  if (!canSpeak() && !hasOwn()) return { html: '', bind: () => {} };
  const say = () => speak(getText(), getAudio());
  const html = `<div class="voice-row">
      <button class="btn soft vt" type="button" aria-pressed="${voiceOn()}"></button>
      <button class="btn soft vr" type="button" ${voiceOn() ? '' : 'hidden'}>${icon('resume')}<span>${t('cards.again')}</span></button>
    </div>`;
  const bind = (root) => {
    const vt = root.querySelector('.vt'), vr = root.querySelector('.vr');
    const paint = () => {
      const on = voiceOn();
      vt.setAttribute('aria-pressed', String(on));
      vt.innerHTML = `${icon(on ? 'message' : 'mute')}<span>${t(on ? 'cards.voiceOn' : 'cards.voiceOff')}</span>`;
      vr.hidden = !on;
    };
    vt.addEventListener('click', (e) => {
      e.stopPropagation();
      const on = !voiceOn();
      setSetting('voice', on ? 'on' : 'off'); // se recuerda para las próximas tarjetas
      paint();
      on ? say() : hush();
    });
    vr.addEventListener('click', (e) => { e.stopPropagation(); say(); });
    paint();
    if (voiceOn()) say(); // si la voz ya estaba activa, lee al abrir
  };
  return { html, bind };
}
