// Ajustes. Uso botones grandes con la opción escrita ("Sí" / "No") en vez de interruptores: es más literal.
// Todo se guarda solo, al tocar.
import { t, settings, setSetting, replaceSettings, motionOK, canVibrate, isIOS, esc, note } from '../state.js';
import { exportAll, importAll, wipeAll, DEFAULT_SETTINGS } from '../storage.js';
import { tone } from '../audio.js';
import { icon } from '../icons.js';
import { canSpeak, spanishVoices, kindOf, speak } from '../voice.js';

const BREATH = { slow: [5, 7], normal: [4, 6], fast: [3, 5] };

export default function prefs(main, { go }) {
  let wipeAsk = false;

  const seg = (key, opts, cur, label) => `
    <fieldset class="seg"><legend>${label}</legend><div class="seg-row">
      ${opts.map(([v, l]) => `<button type="button" data-k="${key}" data-v="${esc(JSON.stringify(v))}" aria-pressed="${JSON.stringify(cur) === JSON.stringify(v)}">${l}</button>`).join('')}
    </div></fieldset>`;
  const yn = (key, cur, label) => seg(key, [[true, t('yes')], [false, t('no')]], cur, label);

  function draw() {
    const s = settings();
    const breath = Object.keys(BREATH).find((k) => BREATH[k][0] === s.breathIn) || 'normal';
    main.innerHTML = `
      <p class="small">${t('settings.savedNote')}</p>
      <section class="panel">
        ${seg('mode', [['full', t('settings.modeFull')], ['simple', t('settings.modeSimple')]], s.mode || 'full', t('settings.mode'))}
        <p class="small" style="margin:-.6rem 0 1.1rem">${t('settings.modeWhy')}</p>
        ${yn('cover', s.cover !== false, t('settings.cover'))}
        ${yn('sayButtons', !!s.sayButtons, t('settings.sayButtons'))}
        <p class="small" style="margin:-.6rem 0 1.1rem">${t('settings.sayWhy')}</p>
        ${yn('noRepeat', !!s.noRepeat, t('settings.noRepeat'))}
        <p class="small" style="margin:-.6rem 0 1.1rem">${t('settings.noRepeatWhy')}</p>
        ${yn('sound', s.sound, t('settings.sound'))}
        ${s.sound ? seg('volume', [[0.2, '1'], [0.4, '2'], [0.7, '3']], s.volume, t('settings.volume')) : ''}
        ${yn('vibration', s.vibration, t('settings.vibration'))}
        ${canVibrate() ? '' : `<p class="small">${t('settings.vibrationNo')}</p>`}
        ${yn('motion', motionOK(), t('settings.motion'))}
        ${seg('palette', [['mar', t('settings.palMar')], ['bosque', t('settings.palBosque')], ['atardecer', t('settings.palAtardecer')]], s.palette, t('settings.palette'))}
        ${seg('bg', ['ambiente', 'liso', 'aurora', 'olas', 'estrellas', 'burbujas'].map((k) => [k, t('bg.' + k)]), s.bg || 'ambiente', t('bg.title'))}
        <p class="small" style="margin:-.6rem 0 1.1rem">${t('bg.why')}</p>
        ${seg('softScreen', [['off', t('settings.softOff')], ['soft', t('settings.softSoft')], ['strong', t('settings.softStrong')]], s.softScreen || 'off', t('settings.soft'))}
        <a class="btn soft" href="#sensorial" style="margin:-.4rem 0 1.1rem">${icon('user')}<span>${t('settings.sensoryGo')}</span></a>
        ${seg('theme', [['auto', t('settings.themeAuto')], ['light', t('settings.themeLight')], ['dark', t('settings.themeDark')]], s.theme, t('settings.theme'))}
        ${seg('font', [[1, t('settings.fontS')], [1.15, t('settings.fontM')], [1.3, t('settings.fontL')]], s.font, t('settings.font'))}
        ${seg('breath', [['slow', t('settings.breathSlow')], ['normal', t('settings.breathNormal')], ['fast', t('settings.breathFast')]], breath, t('settings.breath'))}
        ${seg('anchor', [['ask', t('settings.anchorAsk')], ['burbuja', t('bubble.title')], ['respirar', t('home.breathe')], ['tarjetas', t('home.cards')], ['mirar', t('look.title')], ['juego-burbujas', t('games.bubbles')]], s.anchor, t('settings.anchor'))}
      </section>

      <section class="panel">
        <h2>${t('settings.voiceSec')}</h2>
        ${seg('gender', [['f', t('gender.f')], ['m', t('gender.m')], ['n', t('gender.n')]], s.gender || 'n', t('gender.setting'))}
        ${seg('voiceKind', [['female', t('settings.vFemale')], ['male', t('settings.vMale')], ['device', t('settings.vDevice')], ['own', t('settings.vOwn')]], s.voiceKind || 'female', t('settings.voiceKind'))}
        ${(() => {
          const vs = spanishVoices();
          if (s.voiceKind === 'own') return `<p class="small">${t('settings.vOwnWhy')}</p>`;
          if (!vs.length) return `<p class="small">${t('settings.vNone')}</p>`;
          if (s.voiceKind === 'device') return `<fieldset class="seg"><legend>${t('settings.vPick')}</legend><div class="seg-row">${vs.map((v) => `<button type="button" data-k="voiceName" data-v="${esc(JSON.stringify(v.name))}" aria-pressed="${s.voiceName === v.name}">${esc(v.name.replace(/ ?\(.*\)/, ''))} · ${esc(v.lang)}</button>`).join('')}</div></fieldset>`;
          const want = s.voiceKind === 'male' ? 'male' : 'female';
          return vs.some((v) => kindOf(v) === want) ? '' : `<p class="small">${t('settings.vNoExact')}</p>`;
        })()}
        ${seg('voiceRate', [[0.75, t('settings.vSlow')], [0.9, t('settings.vNormal')]], s.voiceRate || 0.9, t('settings.vRate'))}
        ${canSpeak() ? `<button class="btn soft" data-a="vtest">${icon('message')}<span>${t('settings.vTest')}</span></button>` : ''}
      </section>

      <section class="panel">
        <h2>${t('settings.contact')}</h2>
        <form class="form" data-f="contact">
          <label>${t('settings.contactName')}<input name="contactName" value="${esc(s.contactName)}" autocomplete="off" maxlength="40"></label>
          <label>${t('settings.contactPhone')}<input name="contactPhone" value="${esc(s.contactPhone)}" type="tel" inputmode="tel" autocomplete="off" maxlength="20"></label>
          <label>${t('settings.contactMsg')}<textarea name="contactMsg" rows="2" maxlength="200" placeholder="${esc(t('settings.contactMsgDefault'))}">${esc(s.contactMsg)}</textarea></label>
        </form>
      </section>

      <section class="panel">
        <h2>${t('settings.emergency')}</h2>
        <form class="form" data-f="emergency">
          ${(s.emergency || []).map((e, i) => `
            <div class="em-row" data-i="${i}">
              <label>${t('settings.emergencyLabel')}<input data-e="label" value="${esc(e.label)}" maxlength="40"></label>
              <label>${t('settings.emergencyNum')}<input data-e="number" value="${esc(e.number)}" type="tel" inputmode="tel" maxlength="20"></label>
              <button type="button" class="iconbtn" data-a="em-del" aria-label="${t('delete')}">${icon('trash')}</button>
            </div>`).join('')}
          <button type="button" class="btn soft" data-a="em-add">${icon('plus')}<span>${t('add')}</span></button>
        </form>
      </section>

      <section class="panel">
        <h2>${t('settings.install')}</h2>
        <p>${t('settings.installWhy')}</p>
        ${window.__installPrompt ? `<button class="btn" data-a="install">${icon('download')}<span>${t('settings.installBtn')}</span></button>` : ''}
        <p class="small">${isIOS() ? t('settings.installIos') : t('settings.installAndroid')}</p>
        ${isIOS() ? `<p class="small">${t('settings.iosWarn')}</p>` : ''}
      </section>

      <section class="panel">
        <h2>${t('settings.data')}</h2>
        <p>${t('settings.dataInfo')}</p>
        <div class="stack">
          <button class="btn soft" data-a="export">${icon('download')}<span>${t('settings.export')}</span></button>
          <button class="btn soft" data-a="copy">${icon('copy')}<span>${t('settings.copy')}</span></button>
          <label class="btn soft filebtn">${icon('upload')}<span>${t('settings.import')}</span><input type="file" accept="application/json,.json" class="sr" data-a="import"></label>
          ${wipeAsk
            ? `<p>${t('settings.wipeSure')}</p><div class="row-links"><button class="btn danger" data-a="wipe-yes">${t('settings.wipeYes')}</button><button class="btn soft" data-a="wipe-no">${t('cancel')}</button></div>`
            : `<button class="btn soft" data-a="wipe">${icon('trash')}<span>${t('settings.wipe')}</span></button>`}
        </div>
      </section>

      <section class="panel">
        <button class="btn soft" data-a="welcome">${t('settings.welcome')}</button>
        <h2>${t('settings.credits')}</h2>
        <p class="small">${t('settings.creditsText')}</p>
        <p class="small">${t('settings.disclaimer')}</p>
      </section>`;
  }

  // Guardar en cada cambio de texto.
  main.addEventListener('input', (e) => {
    const f = e.target.closest('form');
    if (!f) return;
    if (f.dataset.f === 'contact') setSetting(e.target.name, e.target.value);
    if (f.dataset.f === 'emergency') {
      const em = [...settings().emergency];
      const i = +e.target.closest('.em-row').dataset.i;
      em[i] = { ...em[i], [e.target.dataset.e]: e.target.value };
      setSetting('emergency', em);
    }
  });
  main.addEventListener('submit', (e) => e.preventDefault());

  main.addEventListener('change', async (e) => {
    if (e.target.dataset.a !== 'import' || !e.target.files[0]) return;
    try { replaceSettings(await importAll(await e.target.files[0].text())); note(t('settings.imported')); draw(); }
    catch { note(t('settings.importBad')); }
  });

  main.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.k) {
      const k = b.dataset.k, v = JSON.parse(b.dataset.v);
      if (k === 'breath') { setSetting('breathIn', BREATH[v][0]); setSetting('breathOut', BREATH[v][1]); }
      else if (k === 'gender') { (await import('./gender.js')).setGender(v); }
      else if (k === 'voiceKind') { setSetting('voiceKindSet', true); setSetting('voiceKind', v); }
      else setSetting(k, v);
      if (k === 'sound' && v) tone(220, 0.8, 0.6); // muestra suave de cómo suena
      if (k === 'volume') tone(220, 0.8, 0.6);
      const y = window.scrollY;
      draw();
      window.scrollTo(0, y);
      main.querySelector(`[data-k="${k}"][aria-pressed=true]`)?.focus({ preventScroll: true });
      return;
    }
    const a = b.dataset.a;
    if (a === 'vtest') speak(t('settings.vSample'));
    if (a === 'em-add') { setSetting('emergency', [...settings().emergency, { label: '', number: '' }]); draw(); }
    if (a === 'em-del') { const em = [...settings().emergency]; em.splice(+b.closest('.em-row').dataset.i, 1); setSetting('emergency', em); draw(); }
    if (a === 'install' && window.__installPrompt) { window.__installPrompt.prompt(); window.__installPrompt = null; }
    if (a === 'export') {
      const blob = new Blob([await exportAll(settings())], { type: 'application/json' });
      const u = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const d = new Date();
      link.href = u; link.download = `ancla-copia-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}.json`;
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(u), 5000);
    }
    if (a === 'copy') { try { await navigator.clipboard.writeText(await exportAll(settings())); note(t('settings.copied')); } catch {} }
    if (a === 'wipe') { wipeAsk = true; draw(); main.querySelector('[data-a=wipe-no]')?.focus(); }
    if (a === 'wipe-no') { wipeAsk = false; draw(); }
    if (a === 'wipe-yes') { await wipeAll(); replaceSettings({ ...DEFAULT_SETTINGS, welcomeDone: true }); wipeAsk = false; note(t('settings.wiped')); draw(); }
    if (a === 'welcome') { setSetting('welcomeDone', false); go('inicio'); }
  });

  try { canSpeak() && speechSynthesis.addEventListener('voiceschanged', () => { const y = window.scrollY; draw(); window.scrollTo(0, y); }, { once: true }); } catch {}
  draw();
}
