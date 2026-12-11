// Lo que Ancla aprendió: frases simples + gráficos. Siempre aclara que son patrones, no reglas.
import { t, esc } from '../state.js';
import { icon } from '../icons.js';
import { analyze } from '../learn.js';
import { BAT_COL } from '../batt.js';

export default async function learned(main) {
  const a = await analyze();
  const total = a.battery.length + a.reflected.length;

  // Barras verticales: batería promedio por día de la semana.
  const dayChart = `<div class="week" role="img" aria-label="${t('learn.chartDays')}: ${a.byDay.map((v, i) => `${t('learn.days')[i]} ${v === null ? t('learn.noData') : v.toFixed(1)}`).join(', ')}">
    ${[1, 2, 3, 4, 5, 6, 0].map((i) => { const v = a.byDay[i]; return `<div class="wk"><span class="wk-bar"><i style="height:${v === null ? 0 : 8 + (v / 5) * 92}%;background:${v === null ? 'transparent' : BAT_COL[Math.round(v)]}"></i></span><span class="small">${t('learn.daysShort')[i]}</span></div>`; }).join('')}
  </div>`;
  // Barras horizontales reutilizables.
  const hbars = (rows, col) => {
    const max = Math.max(1, ...rows.map((r) => r[1]));
    return rows.some((r) => r[1]) ? `<div class="hbars">${rows.map(([k, n]) => `<div class="hb"><span>${esc(k)}</span><span class="hb-bar"><i style="width:${(n / max) * 100}%;background:${col}"></i></span><span class="small">${n}</span></div>`).join('')}</div>` : `<p class="small">${t('learn.noData')}</p>`;
  };

  main.innerHTML = `
    <p class="small">${t('learn.intro')}</p>
    ${a.enough ? `
      <section class="panel insight">
        <h2>${t('learn.found')}</h2>
        ${a.facts.length ? `<ul class="facts">${a.facts.map((f) => `<li>${icon('leaf')}<span>${esc(f)}</span></li>`).join('')}</ul>` : `<p>${t('learn.needHow')}</p>`}
        <p class="small">${t('learn.careful')}</p>
      </section>` : `
      <section class="panel">
        <p class="lead">${t('learn.need', { a: Math.min(total, 5), b: 5 })}</p>
        <div class="bar-prog"><span style="width:${Math.min(100, (total / 5) * 100)}%"></span></div>
        <p>${t('learn.needHow')}</p>
        <div class="stack"><a class="btn" href="#bateria">${t('home.battery')}</a></div>
      </section>`}
    <section class="panel"><h2>${t('learn.chartDays')}</h2>${dayChart}</section>
    <section class="panel"><h2>${t('learn.chartTime')}</h2>${hbars(t('learn.partsShort').map((p, i) => [p, a.byPart[i]]), 'var(--a2)')}</section>
    <section class="panel"><h2>${t('learn.chartHelp')}</h2>${hbars(a.scores.slice(0, 5).map((s) => [s.label, s.score]), 'var(--a6)')}</section>`;
}
