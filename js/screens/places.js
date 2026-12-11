// Lugares seguros: lugares donde la persona se siente bien. Muestro el más cercano y la ruta caminando.
// La ubicación se busca solo al abrir esta pantalla o al tocar "Guardar donde estoy ahora". Nada sale del teléfono.
import { t, esc, note } from '../state.js';
import { getAll, put, del } from '../storage.js';
import { icon } from '../icons.js';
import { getPos, dist, dirIndex, fmtDist, routeLink, parseLink } from '../geo.js';

export default async function places(main) {
  let here = null, locState = 'wait'; // wait | ok | fail

  async function draw(msg = '') {
    const list = await getAll('places');
    const withD = list.map((p) => ({ ...p, d: here ? dist(here, p) : null })).sort((a, b) => (a.d ?? 1e12) - (b.d ?? 1e12) || a.date - b.date);
    const near = here && withD[0];
    const dirs = t('places.dirs');
    const row = (p) => `
      <li class="place">
        <span class="place-main"><b>${esc(p.name)}</b>${p.d !== null ? `<span class="small">${t('places.away', { d: fmtDist(p.d) })}, ${t('places.toward', { d: dirs[dirIndex(here, p)] })}</span>` : ''}</span>
        <a class="btn soft mini" href="${routeLink(p)}" target="_blank" rel="noopener">${icon('arrowRight')}<span>${t('places.route')}</span></a>
        <button class="iconbtn" data-del="${esc(p.id)}" aria-label="${t('delete')}: ${esc(p.name)}">${icon('trash')}</button>
      </li>`;
    main.innerHTML = `
      <p class="small">${t('places.intro')}</p>
      ${near ? `
        <section class="panel near">
          <p class="small">${t('places.nearest')}</p>
          <p class="lead">${esc(near.name)}</p>
          <p>${t('places.away', { d: fmtDist(near.d) })}, ${t('places.toward', { d: dirs[dirIndex(here, near)] })}</p>
          <a class="btn big" href="${routeLink(near)}" target="_blank" rel="noopener">${icon('arrowRight')}<span>${t('places.route')}</span></a>
        </section>` : ''}
      ${locState === 'wait' && list.length ? `<p class="small" aria-live="polite">${t('help.locWait')}</p>` : ''}
      ${locState === 'fail' && list.length ? `<p class="small">${t('places.noLoc')}</p>` : ''}
      ${list.length ? `<ul class="list places" role="list">${withD.map(row).join('')}</ul>` : `<p>${t('places.empty')}</p>`}
      <section class="panel">
        <form class="form" data-f="here">
          <label>${t('places.nameLabel')}<input name="name" maxlength="40" placeholder="${t('places.namePh')}" autocomplete="off"></label>
          <button class="btn">${icon('anchor')}<span>${t('places.addHere')}</span></button>
        </form>
        <form class="form" data-f="link" style="margin-top:1rem">
          <label>${t('places.linkLabel')}<input name="link" placeholder="${t('places.linkPh')}" autocomplete="off" inputmode="url"></label>
          <button class="btn soft">${icon('plus')}<span>${t('places.addLink')}</span></button>
        </form>
        <div aria-live="polite">${msg}</div>
        <p class="small">${t('places.privacy')}</p>
      </section>`;
  }

  main.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target, name = (f.closest('section').querySelector('input[name=name]').value || '').trim() || t('places.title');
    if (f.dataset.f === 'here') {
      try { here = await getPos(); locState = 'ok'; } catch { await draw(`<p>${t('help.locFail')}</p>`); return; }
      await put('places', { name, lat: here.lat, lng: here.lng, date: Date.now() });
    } else {
      const p = parseLink(f.querySelector('input').value);
      if (!p) { await draw(`<p>${t('places.badLink')}</p>`); return; }
      await put('places', { name, ...p, date: Date.now() });
    }
    note(t('places.saved'));
    await draw();
  });
  main.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-del]');
    if (b) { await del('places', b.dataset.del); await draw(); }
  });

  await draw();
  // Busco dónde estoy para ordenar por cercanía (si hay lugares guardados).
  if ((await getAll('places')).length) {
    getPos().then((p) => { here = p; locState = 'ok'; }).catch(() => { locState = 'fail'; }).finally(() => draw());
  }
}
