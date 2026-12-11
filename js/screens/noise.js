// Medir el ruido: el micrófono mide el nivel, nada se graba ni se guarda.
// Es aproximado (cada teléfono escucha distinto). Si el ruido se mantiene alto, aviso con calma.
import { t } from '../state.js';
import { icon } from '../icons.js';

const COLS = ['var(--a6)', 'var(--a4)', 'var(--a3)', '#c96f6f'];
const levelOf = (db) => (db < 50 ? 0 : db < 65 ? 1 : db < 80 ? 2 : 3);

export default function noise(main) {
  let stream = null, ac = null, raf = 0, hist = [], loudSince = 0, warned = false;
  main.innerHTML = `
    <p class="small">${t('noise.intro')}</p>
    <div class="meter-wrap">
      <div class="meter" aria-hidden="true"><i></i></div>
      <p class="lead meter-label" aria-live="polite">—</p>
      <p class="small meter-db"></p>
    </div>
    <section class="panel"><h2>${t('noise.last')}</h2><svg class="spark" viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true"><path d=""/></svg></section>
    <div class="loud" aria-live="polite"></div>
    <button class="btn big" data-a="toggle">${icon('ear')}<span>${t('noise.start')}</span></button>
    <p class="small">${t('noise.note')}</p>`;
  const bar = main.querySelector('.meter i'), label = main.querySelector('.meter-label'), dbEl = main.querySelector('.meter-db');
  const path = main.querySelector('.spark path'), loud = main.querySelector('.loud'), btn = main.querySelector('[data-a=toggle]');
  let lastLabel = -1, lastT = 0;

  async function start() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch { label.textContent = ''; dbEl.textContent = t('noise.denied'); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const an = ac.createAnalyser(); an.fftSize = 2048;
    ac.createMediaStreamSource(stream).connect(an); // solo se analiza; no se conecta a ningún grabador
    const buf = new Float32Array(an.fftSize);
    let smooth = 40;
    const tick = (now) => {
      an.getFloatTimeDomainData(buf);
      let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
      const rms = Math.sqrt(sum / buf.length);
      const db = Math.max(20, Math.min(110, 20 * Math.log10(rms + 1e-8) + 100)); // escala aproximada
      smooth = smooth * 0.9 + db * 0.1; // suavizado: el número no salta
      if (now - lastT > 500) { // actualizo el texto 2 veces por segundo, no 60 (más calmado)
        lastT = now;
        const lv = levelOf(smooth);
        bar.style.width = `${((smooth - 20) / 90) * 100}%`; bar.style.background = COLS[lv];
        if (lv !== lastLabel) { label.textContent = t('noise.levels')[lv]; lastLabel = lv; }
        dbEl.textContent = t('noise.approx', { n: Math.round(smooth) });
        hist.push(smooth); if (hist.length > 120) hist.shift();
        path.setAttribute('d', hist.map((v, i) => `${i ? 'L' : 'M'}${(i / 119) * 300},${80 - ((v - 20) / 90) * 80}`).join(' '));
        // Ruido fuerte por más de 8 segundos: aviso una vez.
        if (lv >= 2) { loudSince = loudSince || now; if (!warned && now - loudSince > 8000) { warned = true; showLoud(); } } else loudSince = 0;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    btn.innerHTML = `${icon('pause')}<span>${t('noise.stop')}</span>`;
  }
  function showLoud() {
    loud.innerHTML = `<section class="panel"><p>${t('noise.loud')}</p><div class="stack">
      <a class="btn" href="#lugares">${icon('anchor')}<span>${t('noise.goPlaces')}</span></a>
      <a class="btn soft" href="#sonidos">${icon('sand')}<span>${t('noise.goSounds')}</span></a></div></section>`;
  }
  function stopAll() {
    cancelAnimationFrame(raf);
    try { stream && stream.getTracks().forEach((tr) => tr.stop()); } catch {}
    try { ac && ac.close(); } catch {}
    stream = null; ac = null;
    btn.innerHTML = `${icon('ear')}<span>${t('noise.start')}</span>`;
  }
  btn.addEventListener('click', () => (stream ? stopAll() : start()));
  return { stop: stopAll, pause: stopAll };
}
