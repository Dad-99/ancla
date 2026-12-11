// Solo mirar: escenas animadas y relajantes para momentos de estrés extremo.
// No hay que hacer nada. Flechas grandes para cambiar de escena; la última elegida se recuerda.
// Incluye "Mis fotos": las fotos propias (por ejemplo, de la mascota) con un acercamiento muy lento.
import { t, settings, setSetting, motionOK } from '../state.js';
import { icon } from '../icons.js';
import { getAll } from '../storage.js';
import lava from '../games/lava.js';
import { canvas, loop } from '../games/util.js';

const ORDER = ['acuario', 'gatito', 'luciernagas', 'petalos', 'nubes', 'aurora', 'lava', 'fotos'];

export default async function look(main) {
  let idx = Math.max(0, ORDER.indexOf(settings().lookScene || 'acuario'));
  let cur = null, auto = 0;
  main.innerHTML = `<div class="game full look">
    <div class="stage" role="img"></div>
    <div class="look-bar">
      <button class="iconbtn big" data-d="-1" aria-label="${t('look.prev')}">${icon('arrowLeft')}</button>
      <p class="look-name" aria-live="polite"></p>
      <button class="iconbtn big" data-d="1" aria-label="${t('look.next')}">${icon('arrowRight')}</button>
    </div>
    <p class="hint">${t('look.hint')}</p></div>`;
  const stage = main.querySelector('.stage'), name = main.querySelector('.look-name');
  const { SCENES } = await import('../scenes.js'); // se carga aparte para no demorar la apertura de la app

  function stopCur() { try { cur && cur.stop && cur.stop(); } catch {} cur = null; stage.innerHTML = ''; }

  // Escena dibujada en canvas con su bucle (o un solo cuadro si "Movimiento: No").
  function sceneRunner(sc) {
    const c = canvas(stage);
    sc.init(c.w, c.h);
    let T = 0;
    const L = loop((dt) => { T += dt; sc.draw(c.ctx, c.w, c.h, T, dt); });
    c.onresize = () => { sc.init(c.w, c.h); if (!motionOK()) sc.draw(c.ctx, c.w, c.h, 0, 0); };
    if (motionOK()) L.start(); else sc.draw(c.ctx, c.w, c.h, 0, 0);
    return { pause: L.pause, resume: () => motionOK() && L.start(), stop: () => { L.stop(); c.ro.disconnect(); } };
  }

  // Mis fotos: una tras otra, acercándose muy lento (cada 12 s cambia con un fundido).
  async function photosRunner() {
    const ph = (await getAll('photos')).sort((a, b) => a.date - b.date);
    if (!ph.length) { stage.innerHTML = `<p class="look-empty">${t('look.noPhotos')}</p>`; return { stop() {} }; }
    const imgs = await Promise.all(ph.map((p) => new Promise((res) => { const u = URL.createObjectURL(p.blob), i = new Image(); i.onload = () => res({ i, u }); i.onerror = () => res(null); i.src = u; })));
    const list = imgs.filter(Boolean);
    const c = canvas(stage);
    let T = 0;
    const draw = (dt) => {
      T += dt;
      const { ctx, w, h } = c, per = 12, k = Math.floor(T / per) % list.length, f = (T % per) / per;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
      const one = (im, alpha, zoom) => {
        const sc = Math.max(w / im.width, h / im.height) * zoom;
        ctx.globalAlpha = alpha; ctx.drawImage(im, (w - im.width * sc) / 2, (h - im.height * sc) / 2, im.width * sc, im.height * sc);
      };
      one(list[k].i, 1, 1 + f * 0.08);
      if (f > 0.85 && list.length > 1) one(list[(k + 1) % list.length].i, (f - 0.85) / 0.15, 1);
      ctx.globalAlpha = 1;
    };
    const L = loop(draw);
    c.onresize = () => draw(0);
    if (motionOK()) L.start(); else draw(0);
    return { pause: L.pause, resume: () => motionOK() && L.start(), stop: () => { L.stop(); c.ro.disconnect(); list.forEach((x) => URL.revokeObjectURL(x.u)); } };
  }

  async function show() {
    stopCur();
    const k = ORDER[idx];
    name.textContent = t('look.scenes.' + k);
    stage.setAttribute('aria-label', t('look.scenes.' + k));
    setSetting('lookScene', k);
    cur = k === 'lava' ? lava(stage) : k === 'fotos' ? await photosRunner() : sceneRunner(SCENES[k]);
  }
  main.addEventListener('click', (e) => {
    const b = e.target.closest('[data-d]');
    if (!b) return;
    idx = (idx + +b.dataset.d + ORDER.length) % ORDER.length;
    show();
  });
  await show();
  return {
    pause: () => cur && cur.pause && cur.pause(),
    resume: () => cur && cur.resume && cur.resume(),
    stop: () => { clearInterval(auto); stopCur(); },
  };
}
