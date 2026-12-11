// Mi plan de crisis: se arma en calma. Genera un pasaporte para mostrar a otras personas.
import { t, esc, settings } from '../state.js';
import { getAll, put } from '../storage.js';
import { icon } from '../icons.js';
import { voiceControls, hush } from '../voice.js';

const KEYS = ['signals', 'helps', 'avoid', 'comms'];
const EMPTY = { id: 'plan', signals: [], helps: [], avoid: [], comms: [], info: '', autistic: true };

export async function loadPlan() {
  try { const r = (await getAll('plan')).find((x) => x.id === 'plan'); return { ...EMPTY, ...(r || {}) }; } catch { return { ...EMPTY }; }
}

// Pasaporte a pantalla completa: letra grande, fondo claro, fácil de leer para otra persona.
export async function showPassport() {
  const p = await loadPlan();
  const s = settings();
  const has = KEYS.some((k) => p[k].length) || p.info;
  const list = (k, title) => (p[k].length ? `<h3>${title}</h3><ul>${p[k].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
  const ov = document.createElement('div');
  ov.className = 'fullcard passport';
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', t('plan.show'));
  ov.innerHTML = `
    <div class="pp-in">
      <p class="fc-text">${p.autistic ? t('plan.pTitle') : t('plan.pTitleAlt')}</p>
      ${has ? '__VC__' : ''}
      ${has ? `<p class="fc-extra">${t('plan.pIntro')}</p>
        ${list('helps', t('plan.sections.helps'))}${list('avoid', t('plan.sections.avoid'))}${list('comms', t('plan.sections.comms'))}
        ${p.info ? `<p class="pp-info">${esc(p.info)}</p>` : ''}` : `<p class="fc-extra">${t('plan.empty')}</p>`}
      ${s.contactPhone ? `<h3>${t('plan.pContact')}</h3><p class="pp-contact">${esc(s.contactName)} · ${esc(s.contactPhone)}</p>` : ''}
      <div class="stack">
        <button class="btn fc-close">${t('close')}</button>
      </div>
    </div>`;
  const text = () => ([p.autistic ? t('plan.pTitle') : t('plan.pTitleAlt'), t('plan.pIntro'), ...p.helps, p.avoid.length ? t('plan.sections.avoid') + ': ' + p.avoid.join(', ') : '', ...p.comms].filter(Boolean).join('. '));
  const vc = voiceControls(text);
  ov.innerHTML = ov.innerHTML.replace('__VC__', vc.html);
  const close = () => { hush(); ov.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  ov.addEventListener('click', (e) => { if (e.target.closest('.fc-close') || e.target === ov) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(ov);
  ov.querySelector('.fc-close').focus();
  if (has) vc.bind(ov);
  return close;
}

export default async function plan(main) {
  let p = await loadPlan();
  const save = () => put('plan', p);

  function draw() {
    main.innerHTML = `
      <p class="small">${t('plan.intro')}</p>
      <button class="btn big" data-a="show">${icon('card')}<span>${t('plan.show')}</span></button>
      ${KEYS.map((k, i) => {
        const sugg = t('plan.sugg.' + k).filter((x) => !p[k].includes(x));
        return `<section class="panel" style="--tc:var(--a${i + 1})">
          <h2><span class="dotc" style="background:var(--tc)"></span>${t('plan.sections.' + k)}</h2>
          ${p[k].length ? `<ul class="list" role="list">${p[k].map((x, j) => `<li><span>${esc(x)}</span><button class="iconbtn" data-del="${k}" data-j="${j}" aria-label="${t('delete')}: ${esc(x)}">${icon('trash')}</button></li>`).join('')}</ul>` : ''}
          ${sugg.length ? `<p class="small">${t('plan.tapAdd')}</p><div class="tags">${sugg.map((x) => `<button class="tag" data-add="${k}" data-v="${esc(x)}">+ ${esc(x)}</button>`).join('')}</div>` : ''}
          <form class="addrow" data-k="${k}"><label class="sr" for="pl-${k}">${t('plan.own')}</label><input id="pl-${k}" maxlength="100" placeholder="${t('plan.own')}" autocomplete="off"><button class="btn soft">${icon('plus')}<span>${t('add')}</span></button></form>
        </section>`;
      }).join('')}
      <section class="panel">
        <label class="form"><span><b>${t('plan.info')}</b></span><textarea rows="2" maxlength="200" data-a="info" placeholder="${t('plan.infoPh')}">${esc(p.info)}</textarea></label>
        <fieldset class="seg" style="margin-top:1rem"><legend>${t('plan.autistic')}</legend><div class="seg-row">
          <button type="button" data-aut="1" aria-pressed="${p.autistic}">${t('yes')}</button><button type="button" data-aut="0" aria-pressed="${!p.autistic}">${t('no')}</button>
        </div></fieldset>
      </section>`;
  }
  // Redibujo sin perder lo que la persona está escribiendo en otros campos.
  const refocus = (sel, clearId) => {
    const vals = {}; main.querySelectorAll('input[id]').forEach((i) => { if (i.id !== clearId) vals[i.id] = i.value; });
    const y = window.scrollY; draw(); window.scrollTo(0, y);
    Object.entries(vals).forEach(([id, v]) => { const i = main.querySelector('#' + id); if (i) i.value = v; });
    main.querySelector(sel)?.focus({ preventScroll: true });
  };

  main.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.a === 'show') { cleanup = await showPassport(); return; }
    if (b.dataset.add) { p[b.dataset.add].push(b.dataset.v); await save(); refocus(`#pl-${b.dataset.add}`); }
    if (b.dataset.del) { p[b.dataset.del].splice(+b.dataset.j, 1); await save(); refocus(`#pl-${b.dataset.del}`); }
    if (b.dataset.aut) { p.autistic = b.dataset.aut === '1'; await save(); refocus(`[data-aut="${b.dataset.aut}"]`); }
  });
  main.addEventListener('submit', async (e) => {
    e.preventDefault();
    const k = e.target.dataset.k, v = e.target.querySelector('input').value.trim();
    if (!v) return;
    p[k].push(v); await save(); refocus(`#pl-${k}`, `pl-${k}`);
  });
  main.addEventListener('input', (e) => { if (e.target.dataset.a === 'info') { p.info = e.target.value; save(); } });

  let cleanup = () => {};
  draw();
  return { stop: () => cleanup() };
}
