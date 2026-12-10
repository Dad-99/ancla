// Mis cosas: fotos, frases y "cosas que me ayudan". Todo queda solo en este teléfono.
import { t, esc, note } from '../state.js';
import { getAll, put, del } from '../storage.js';
import { icon } from '../icons.js';

// Achico la foto (máx. 1280 px) para que pese poco y la app siga rápida.
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, 1280 / Math.max(img.width, img.height));
    const cv = document.createElement('canvas');
    cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    return await new Promise((res) => cv.toBlob((b) => res(b || file), 'image/jpeg', 0.82));
  } finally { URL.revokeObjectURL(url); }
}

export default async function mine(main, { go }) {
  let urls = [];
  async function draw() {
    urls.forEach(URL.revokeObjectURL); urls = [];
    const photos = (await getAll('photos')).sort((a, b) => a.date - b.date);
    const items = (await getAll('items')).sort((a, b) => a.date - b.date);
    const list = (kind) => {
      const rows = items.filter((x) => x.kind === kind);
      return rows.length ? `<ul class="list" role="list">${rows.map((x) => `<li><span>${esc(x.text)}</span><button class="iconbtn" data-del-item="${esc(x.id)}" aria-label="${t('delete')}: ${esc(x.text)}">${icon('trash')}</button></li>`).join('')}</ul>` : `<p class="small">${t('mine.empty')}</p>`;
    };
    const form = (kind, ph) => `<form class="addrow" data-kind="${kind}"><label class="sr" for="f-${kind}">${ph}</label><input id="f-${kind}" maxlength="140" placeholder="${ph}" autocomplete="off"><button class="btn soft">${icon('plus')}<span>${t('add')}</span></button></form>`;

    main.innerHTML = `
      <section class="panel">
        <h2>${t('mine.photos')}</h2>
        <div class="thumbs">${photos.map((p) => { const u = URL.createObjectURL(p.blob); urls.push(u); return `<figure><img src="${u}" alt="${t('mine.photoAlt')}"><button class="iconbtn" data-del-photo="${esc(p.id)}" aria-label="${t('delete')}">${icon('trash')}</button></figure>`; }).join('') || `<p class="small">${t('mine.noPhotos')}</p>`}</div>
        <div class="row-links">
          <label class="btn soft filebtn">${icon('image')}<span>${t('mine.addPhoto')}</span><input type="file" accept="image/*" multiple class="sr"></label>
          ${photos.length ? `<button class="btn" data-a="safe">${icon('heart')}<span>${t('mine.safePlace')}</span></button>` : ''}
        </div>
      </section>
      <section class="panel"><h2>${t('mine.phrases')}</h2>${list('phrase')}${form('phrase', t('mine.phrasePh'))}</section>
      <section class="panel"><h2>${t('mine.helps')}</h2>${list('help')}${form('help', t('mine.helpPh'))}</section>`;
  }

  main.addEventListener('change', async (e) => {
    if (e.target.type !== 'file') return;
    for (const f of e.target.files) {
      try { await put('photos', { blob: await shrink(f), date: Date.now() }); } catch {}
    }
    await draw();
  });
  main.addEventListener('submit', async (e) => {
    e.preventDefault();
    const inp = e.target.querySelector('input'), text = inp.value.trim();
    if (!text) return;
    await put('items', { kind: e.target.dataset.kind, text, date: Date.now() });
    await draw();
    main.querySelector(`#f-${e.target.dataset.kind}`)?.focus();
  });
  main.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.a === 'safe') return go('lugar-seguro');
    if (b.dataset.delPhoto) { await del('photos', b.dataset.delPhoto); await draw(); note(t('delete') + '.'); }
    if (b.dataset.delItem) { await del('items', b.dataset.delItem); await draw(); }
  });

  await draw();
  return { stop: () => urls.forEach(URL.revokeObjectURL) };
}
