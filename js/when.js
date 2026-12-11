// Textos de fecha para la agenda y el Inicio ("Hoy 16:00", "Falta 2 h").
import { t } from './state.js';

export const TPL_ICON = { medico: 'people', super: 'sort', transporte: 'arrowRight', reunion: 'flower', estudio: 'card', cambio: 'leaf', otro: 'star' };
const pad = (n) => String(n).padStart(2, '0');
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
export const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const localInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export function whenText(d) {
  const now = new Date(), tom = new Date(); tom.setDate(now.getDate() + 1);
  if (sameDay(d, now)) return t('home.today', { time: hm(d) });
  if (sameDay(d, tom)) return t('home.tomorrow', { time: hm(d) });
  return `${d.toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'numeric' })} · ${hm(d)}`;
}
export function untilText(d) {
  const m = Math.round((d - Date.now()) / 60000);
  if (m <= 0) return t('agenda.now');
  if (m < 60) return t('agenda.in', { t: t('timer.minutes', { n: m }) });
  const h = Math.floor(m / 60), r = m % 60;
  return t('agenda.in', { t: `${h} h${r ? ' ' + r + ' min' : ''}` });
}
