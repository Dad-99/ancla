// "Ancla aprende de ti": busco patrones simples en los registros. Todo se calcula en el teléfono.
// Decidí usar conteos y promedios (no inteligencia artificial): son fáciles de explicar y no inventan nada.
import { t } from './state.js';
import { getAll, put, loadProgress, saveProgress } from './storage.js';

// Qué herramienta de Ancla corresponde a cada respuesta de "¿Qué te ayudó?".
export const HELP_ROUTE = { 'Mi burbuja': 'burbuja', Respirar: 'respirar', Tarjetas: 'tarjetas', Mirar: 'mirar', Juegos: 'juegos', Sonidos: 'sonidos', 'Lugar tranquilo': 'lugares', 'Una persona': 'ayuda' };
const ROUTE_LABEL = Object.fromEntries(Object.entries(HELP_ROUTE).map(([k, v]) => [v, k]));
const TRACK = new Set(Object.values(HELP_ROUTE));

// ---- Uso durante una crisis: anoto qué herramientas se abren en los 60 minutos después de "Estoy en crisis".
let active = null; // { id, start }
export function markCrisis(rec) { active = rec && rec.id ? { id: rec.id, start: rec.start } : null; }
export async function trackUse(route) {
  if (!active || !TRACK.has(route) || Date.now() - active.start > 60 * 60e3) return;
  try {
    const rec = (await getAll('crises')).find((r) => r.id === active.id);
    if (!rec) return;
    rec.used = [...new Set([...(rec.used || []), route])];
    await put('crises', rec);
  } catch {}
}

// ---- Puntaje de cada herramienta: "me ayudó" vale 2, "la usé en una crisis" vale 1.
export function toolScores(crises) {
  const sc = {};
  crises.forEach((r) => {
    (r.helped || []).forEach((h) => { const k = HELP_ROUTE[h]; if (k) sc[k] = (sc[k] || 0) + 2; });
    (r.used || []).forEach((k) => { sc[k] = (sc[k] || 0) + 1; });
  });
  return Object.entries(sc).sort((a, b) => b[1] - a[1]).map(([route, score]) => ({ route, label: ROUTE_LABEL[route] || route, score }));
}

// Lo que más ayuda, solo si hay datos suficientes (al menos 2 crisis anotadas). Si no, no sugiero nada.
export async function bestTool() {
  try {
    const crises = (await getAll('crises')).filter((r) => r.reflected || (r.used || []).length);
    if (crises.filter((r) => r.reflected).length < 2) return null;
    const top = toolScores(crises)[0];
    return top && top.score >= 3 ? top : null;
  } catch { return null; }
}

const count = (rows, key) => { const c = {}; rows.forEach((r) => (r[key] || []).forEach((x) => { c[x] = (c[x] || 0) + 1; })); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
const partOf = (h) => (h < 6 ? 0 : h < 12 ? 1 : h < 19 ? 2 : 3);

// ---- Análisis completo para la pantalla "Lo que Ancla aprendió".
export async function analyze() {
  const battery = await getAll('battery');
  const crises = await getAll('crises');
  const reflected = crises.filter((r) => r.reflected);

  // Promedio de batería por día de la semana.
  const sum = Array(7).fill(0), n = Array(7).fill(0);
  battery.forEach((r) => { const d = new Date(r.date).getDay(); sum[d] += r.level; n[d]++; });
  const byDay = sum.map((s, i) => (n[i] ? s / n[i] : null));

  // Crisis por parte del día.
  const byPart = [0, 0, 0, 0];
  crises.forEach((r) => { byPart[partOf(new Date(r.start).getHours())]++; });

  const enough = battery.length >= 5 || reflected.length >= 2;
  const facts = [];
  if (battery.length >= 5) {
    const all = battery.reduce((a, r) => a + r.level, 0) / battery.length;
    const days = byDay.map((v, i) => ({ v, i, n: n[i] })).filter((x) => x.v !== null && x.n >= 2);
    if (days.length >= 2) {
      const lo = days.reduce((a, b) => (b.v < a.v ? b : a)), hi = days.reduce((a, b) => (b.v > a.v ? b : a));
      if (all - lo.v >= 0.7) facts.push(t('learn.lowDay', { day: t('learn.days')[lo.i] }));
      if (hi.v - all >= 0.7) facts.push(t('learn.highDay', { day: t('learn.days')[hi.i] }));
    }
    const low = battery.filter((r) => r.level <= 2);
    const dl = count(low, 'drains');
    if (low.length >= 2 && dl.length && dl[0][1] >= 2) facts.push(t('learn.drainLow', { x: dl.slice(0, 2).map((d) => d[0].toLowerCase()).join(' y ') }));
    const ch = count(battery, 'charges');
    if (ch.length && ch[0][1] >= 2) facts.push(t('learn.chargeTop', { x: ch.slice(0, 2).map((d) => d[0].toLowerCase()).join(' y ') }));
  }
  if (crises.length >= 3) {
    const mx = Math.max(...byPart);
    if (mx >= 2 && mx / crises.length >= 0.5) facts.push(t('learn.timeOf', { part: t('learn.parts')[byPart.indexOf(mx)] }));
  }
  if (reflected.length >= 2) {
    const tr = count(reflected, 'before').filter(([k]) => k !== 'No sé');
    if (tr.length && tr[0][1] >= 2) facts.push(t('learn.triggerTop', { x: tr[0][0].toLowerCase() }));
    const best = await bestTool();
    if (best) facts.push(t('learn.helpTop', { x: best.label.toLowerCase() }));
  }
  return { battery, crises, reflected, byDay, byPart, enough, facts, scores: toolScores(crises.filter((r) => r.reflected || (r.used || []).length)) };
}

// ---- Práctica en calma: cuento días distintos en que la persona practicó (para el jardín).
// Lo guardo junto al progreso de los juegos, así se incluye en la copia de datos.
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export function practiceDays() { return loadProgress().practice || []; }
export function addPracticeDay() {
  const p = loadProgress();
  p.practice = [...new Set([...(p.practice || []), today()])];
  saveProgress(p);
}
export const practicedToday = () => practiceDays().includes(today());
// "Hoy no": no vuelvo a mostrar la invitación hasta mañana.
export function skipPracticeToday() { const p = loadProgress(); p.practiceSkip = today(); saveProgress(p); }
export const practiceSkipped = () => loadProgress().practiceSkip === today();
