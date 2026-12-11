// Archivos de calendario (.ics): el calendario del teléfono hace los recordatorios.
// Decidí esto porque una página web no puede avisar a una hora exacta con la app cerrada sin un servidor.
const pad = (n) => String(n).padStart(2, '0');
const stamp = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`; // hora local
const escI = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');

export function eventICS({ title, date, steps = [], minutes = 60, rrule = '' , alarm = 60 }) {
  const start = new Date(date), end = new Date(start.getTime() + minutes * 60000);
  const uid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}@ancla`;
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ancla//ES', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${uid}`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${escI(title)}`, steps.length ? `DESCRIPTION:${escI(steps.map((s, i) => `${i + 1}. ${s}`).join('\n'))}` : '',
    rrule ? `RRULE:${rrule}` : '',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escI(title)}`, `TRIGGER:-PT${alarm}M`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].filter(Boolean).join('\r\n');
}

export function downloadICS(text, name) {
  const blob = new Blob([text], { type: 'text/calendar' });
  const u = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = u; a.download = name.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '.ics';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 5000);
}
