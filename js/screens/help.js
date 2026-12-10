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
        <p class="small">${t('help.numberShown', { num: esc(s.contactPhone) })}</p>`
      : `<p>${t('help.noContact')}</p><a class="btn soft" href="#ajustes">${icon('gear')}<span>${t('help.toSettings')}</span></a>`}
    </section>
    <section class="panel">
      <h2>${t('help.emergency')}</h2>
      ${(s.emergency || []).filter((e) => clean(e.number)).map((e) => `
        <a class="btn big soft" href="tel:${clean(e.number)}">${icon('phone')}<span>${esc(e.label)}: ${t('help.callNum', { num: esc(e.number) })}</span></a>`).join('')}
    </section>`;
}
