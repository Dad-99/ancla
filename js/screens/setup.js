// Preparar Ancla: lista para dejar todo listo en un momento tranquilo (la persona o quien la acompaña).
// Algunos pasos se marcan solos al detectar que ya están hechos; otros se marcan a mano.
import { t, settings } from '../state.js';
import { icon } from '../icons.js';
import { getAll } from '../storage.js';

const KEY = 'ancla:setup';
const manual = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { return new Set(); } };
const saveManual = (s) => { try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch {} };
const ROUTE_FIX = { 'burbuja-ajustes': 'burbuja' };

export default async function setup(main) {
  const s = settings();
  const [plan, places, events] = await Promise.all([getAll('plan'), getAll('places'), getAll('events')].map((p) => p.catch(() => [])));
  const p = plan.find((x) => x.id === 'plan');
  const auto = {
    sensory: !!s.sensory,
    contact: !!s.contactPhone,
    plan: !!(p && ['signals', 'helps', 'avoid', 'comms'].some((k) => (p[k] || []).length)),
    places: places.length > 0,
    bubble: (s.bubbleSound && s.bubbleSound !== 'none') || !!s.bubbleVibe,
    agenda: events.length > 0,
    install: (() => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch { return false; } })(),
  };
  let man = manual();
  const steps = Object.entries(t('setup.steps'));

  function draw() {
    const isDone = (k) => auto[k] || man.has(k);
    const n = steps.filter(([k]) => isDone(k)).length;
    main.innerHTML = `
      <p class="small">${t('setup.intro')}</p>
      <div class="bar-prog" role="img" aria-label="${t('setup.done', { a: n, b: steps.length })}"><span style="width:${(n / steps.length) * 100}%"></span></div>
      <p class="small">${t('setup.done', { a: n, b: steps.length })}</p>
      <ol class="setup">
        ${steps.map(([k, [title, desc, route]]) => `
          <li class="${isDone(k) ? 'ok' : ''}">
            <span class="st-mark" aria-hidden="true">${isDone(k) ? icon('check') : ''}</span>
            <span class="st-txt"><b>${title}</b><span class="small">${desc}</span></span>
            <span class="st-act">
              <a class="btn soft mini" href="#${ROUTE_FIX[route] || route}">${t('setup.open')}</a>
              ${auto[k] === undefined || !auto[k] ? `<button class="btn soft mini" data-m="${k}" aria-pressed="${man.has(k)}">${man.has(k) ? icon('check') : ''}<span>${t('setup.mark')}</span></button>` : ''}
            </span>
          </li>`).join('')}
      </ol>`;
  }
  main.addEventListener('click', (e) => {
    const b = e.target.closest('[data-m]');
    if (!b) return;
    const k = b.dataset.m;
    man.has(k) ? man.delete(k) : man.add(k);
    saveManual(man); draw();
  });
  draw();
}
