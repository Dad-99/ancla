// Sonidos: 10 sonidos generados aquí (sin internet) + "Mis sonidos": archivos o grabaciones propias.
// Los sonidos propios se guardan solo en este teléfono.
import { t, esc, note } from '../state.js';
import { icon } from '../icons.js';
import { getAll, put, del } from '../storage.js';
import { play, playCustom, stop, playing, setVolume, onChange } from '../soundscape.js';

const KINDS = [['marron', 'sand', 3], ['lluvia', 'drop', 5], ['olas', 'fish', 1], ['latido', 'heart', 2], ['viento', 'wind', 5],
  ['arroyo', 'drop', 1], ['fuego', 'fire', 3], ['campanas', 'bell', 4], ['cuenco', 'bowl', 2], ['ronroneo', 'cat', 6]];
let vol = 0.5, mins = 0; // se recuerdan mientras la app está abierta

export default async function sounds(main) {
  let mine = [], rec = null, recTimer = 0, msg = '';

  async function load() { mine = (await getAll('sounds')).sort((a, b) => a.date - b.date); }
  function draw() {
    const cur = playing();
    const item = (key, name, desc, ic, c, extra = '') => `
      <div class="snd-row">
        <button class="snd ${cur === key ? 'on' : ''}" data-k="${esc(key)}" aria-pressed="${cur === key}" style="--tc:var(--a${c})">
          <span class="chipic">${icon(ic)}</span>
          <span><b>${name}</b>${desc ? `<br><span class="small">${desc}</span>` : ''}</span>
          <span class="snd-act">${cur === key ? t('sounds.stop') : t('sounds.play')}</span>
        </button>${extra}
      </div>`;
    main.innerHTML = `
      <p class="small">${t('sounds.intro')}</p>
      <section class="panel">
        <label class="range"><span>${t('sounds.volume')}</span><input type="range" min="0.05" max="1" step="0.05" value="${vol}" data-a="vol"></label>
        <fieldset class="seg"><legend>${t('sounds.timer')}</legend><div class="seg-row">
          ${[0, 15, 30, 60].map((m) => `<button type="button" data-m="${m}" aria-pressed="${mins === m}">${m ? t('sounds.min', { n: m }) : t('sounds.timerOff')}</button>`).join('')}
        </div></fieldset>
        <p class="small">${t('sounds.hint')}</p>
      </section>

      <h2 class="sec">${t('sounds.mine')}</h2>
      <div class="sounds">
        ${mine.length ? mine.map((m, i) => item('mio:' + m.id, esc(m.name), '', 'music', (i % 6) + 1,
          `<button class="iconbtn" data-del="${esc(m.id)}" aria-label="${t('delete')}: ${esc(m.name)}">${icon('trash')}</button>`)).join('') : `<p class="small">${t('sounds.none')}</p>`}
      </div>
      <section class="panel">
        <p class="small">${t('sounds.mineIntro')}</p>
        <label class="form"><span><b>${t('sounds.nameLabel')}</b></span><input id="snd-name" maxlength="40" placeholder="${t('sounds.namePh')}" autocomplete="off"></label>
        <div class="stack" style="margin-top:.8rem">
          <label class="btn soft filebtn">${icon('upload')}<span>${t('sounds.upload')}</span><input type="file" accept="audio/*" class="sr" data-a="file"></label>
          ${'MediaRecorder' in window ? `<button class="btn soft ${rec ? 'rec-on' : ''}" data-a="rec">${icon('mic')}<span>${rec ? t('sounds.recording') : t('sounds.record')}</span></button><p class="small">${t('sounds.recMax')}</p>` : ''}
        </div>
        <div aria-live="polite">${msg}</div>
      </section>

      <h2 class="sec">${t('sounds.generated')}</h2>
      <div class="sounds">${KINDS.map(([k, ic, c]) => item(k, t('sounds.list.' + k), t('sounds.desc.' + k), ic, c)).join('')}</div>`;
  }
  const redraw = () => { const y = window.scrollY, name = main.querySelector('#snd-name')?.value || ''; draw(); window.scrollTo(0, y); const n = main.querySelector('#snd-name'); if (n) n.value = name; };

  async function saveSound(blob) {
    const name = (main.querySelector('#snd-name')?.value || '').trim() || `${t('sounds.mine')} ${mine.length + 1}`;
    await put('sounds', { name, blob, date: Date.now() });
    await load(); msg = ''; note(t('sounds.saved'));
    const n = main.querySelector('#snd-name'); if (n) n.value = '';
    redraw();
  }

  main.addEventListener('click', async (e) => {
    const s = e.target.closest('[data-k]');
    if (s) {
      const k = s.dataset.k;
      if (playing() === k) stop();
      else if (k.startsWith('mio:')) { const r = mine.find((m) => 'mio:' + m.id === k); if (r) playCustom(r, vol, mins); }
      else play(k, vol, mins);
      return;
    }
    const m = e.target.closest('[data-m]');
    if (m) { mins = +m.dataset.m; redraw(); return; }
    const d = e.target.closest('[data-del]');
    if (d) { if (playing() === 'mio:' + d.dataset.del) stop(true); await del('sounds', d.dataset.del); await load(); redraw(); return; }
    if (e.target.closest('[data-a=rec]')) {
      if (rec) { rec.stop(); return; }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        rec = new MediaRecorder(stream);
        rec.ondataavailable = (ev) => chunks.push(ev.data);
        rec.onstop = async () => { clearTimeout(recTimer); stream.getTracks().forEach((tr) => tr.stop()); const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); rec = null; await saveSound(blob); };
        rec.start();
        recTimer = setTimeout(() => rec && rec.stop(), 120000); // máximo 2 minutos
        redraw();
      } catch { msg = `<p>${t('sounds.noMic')}</p>`; redraw(); }
    }
  });
  main.addEventListener('change', async (e) => {
    if (e.target.dataset.a !== 'file' || !e.target.files[0]) return;
    const f = e.target.files[0];
    if (f.size > 20 * 1024 * 1024) { msg = `<p>${t('sounds.tooBig')}</p>`; redraw(); return; }
    const n = main.querySelector('#snd-name');
    if (n && !n.value.trim()) n.value = f.name.replace(/\.[^.]+$/, '').slice(0, 40);
    await saveSound(f);
  });
  main.addEventListener('input', (e) => { if (e.target.dataset.a === 'vol') { vol = +e.target.value; setVolume(vol); } });

  await load();
  const off = onChange(redraw);
  draw();
  return { stop: () => { off(); clearTimeout(recTimer); try { rec && rec.state !== 'inactive' && rec.stop(); } catch {} } };
}
