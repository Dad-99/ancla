// Ayuda de una persona: llamar o escribir a mi persona de confianza, y números de emergencia.
// Muestro el número también como texto, por si el teléfono no abre el enlace.
import { t, settings, esc, isIOS } from '../state.js';
import { icon } from '../icons.js';

const clean = (n) => String(n || '').replace(/[^\d+*#]/g, '');

export default function help(main) {
  const s = settings();
  const name = esc(s.contactName || '');
  const phone = clean(s.contactPhone);
  const msg = encodeURIComponent(s.contactMsg || t('settings.contactMsgDefault'));
  const smsHref = `sms:${phone}${isIOS() ? '&' : '?'}body=${msg}`; // iPhone usa "&", Android usa "?"

  main.innerHTML = `
    <section class="panel">
      <h2>${t('help.contact')}</h2>
      ${phone ? `
        <a class="btn big" href="tel:${phone}">${icon('phone')}<span>${t('help.call', { name })}</span></a>
        <a class="btn big soft" href="${smsHref}">${icon('message')}<span>${t('help.sms', { name })}</span></a>
        <button class="btn big soft" data-share="sms">${icon('anchor')}<span>${t('help.shareLoc')}</span></button>
        <button class="btn big soft" data-share="wa">${icon('anchor')}<span>${t('help.shareWa')}</span></button>
        <p class="small share-msg" aria-live="polite">${t('help.locWhy')}</p>
        <p class="small">${t('help.numberShown', { num: esc(s.contactPhone) })}</p>`
      : `<p>${t('help.noContact')}</p><a class="btn soft" href="#ajustes">${icon('gear')}<span>${t('help.toSettings')}</span></a>`}
    </section>
    <section class="panel">
      <h2>${t('help.emergency')}</h2>
      ${(s.emergency || []).filter((e) => clean(e.number)).map((e) => `
        <a class="btn big soft" href="tel:${clean(e.number)}">${icon('phone')}<span>${esc(e.label)}: ${t('help.callNum', { num: esc(e.number) })}</span></a>`).join('')}
    </section>`;

  // Enviar mi ubicación: la busco solo ahora, armo el mensaje y abro la app de mensajes o WhatsApp.
  main.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-share]');
    if (!b) return;
    const out = main.querySelector('.share-msg');
    out.textContent = t('help.locWait');
    let link = '';
    // geo.js se carga solo al tocar el botón (no demora el inicio de la app)
    try { const { getPos, pointLink } = await import('../geo.js'); link = pointLink(await getPos()); } catch { out.textContent = t('help.locFail'); return; }
    const text = `${s.contactMsg || t('settings.contactMsgDefault')} ${t('help.locMsg')} ${link}`;
    out.textContent = text;
    if (b.dataset.share === 'sms') location.href = `sms:${phone}${isIOS() ? '&' : '?'}body=${encodeURIComponent(text)}`;
    else {
      // WhatsApp necesita el número con código de país, sin "+". En Chile, un celular de 9 dígitos que empieza en 9 lleva 56 delante.
      let d = phone.replace(/\D/g, '');
      if (d.length === 9 && d.startsWith('9')) d = '56' + d;
      window.open(`https://wa.me/${d}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    }
  });
}
