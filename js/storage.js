// Única puerta de entrada a los datos. Todo queda en el teléfono.
// Si localStorage o IndexedDB fallan (modo privado, Safari), sigo en memoria: la app nunca se rompe.

const SETTINGS_KEY = 'ancla:settings';
const DB_NAME = 'ancla-db';
const DB_VERSION = 4; // v2: batería, lugares, crisis y plan · v3: agenda · v4: sonidos propios
export const STORES = ['photos', 'cards', 'moods', 'items', 'battery', 'places', 'crises', 'plan', 'events', 'sounds'];
export const SCHEMA = 1;

export const DEFAULT_SETTINGS = {
  schema: SCHEMA,
  sound: false,          // sonido apagado por defecto
  volume: 0.4,
  vibration: false,      // vibración apagada por defecto
  motion: null,          // null = seguir al teléfono (prefers-reduced-motion)
  theme: 'auto',
  palette: 'mar',       // mar | bosque | atardecer
  font: 1,               // 1 | 1.15 | 1.3
  breathIn: 4,
  breathOut: 6,
  anchor: 'ask',         // ask | respirar | tarjetas | mirar | juego-burbujas ...
  contactName: '',
  contactPhone: '',
  contactMsg: '',
  // VERIFICAR números oficiales vigentes antes de publicar.
  emergency: [{ label: 'Emergencias (ambulancia)', number: '131' }],
  mode: 'full',          // full | simple (modo simple: 4 botones grandes, ajustes protegidos)
  cover: true,           // portada al abrir
  gameSound: false,
  sayButtons: false,     // decir el nombre de cada botón al tocarlo (para quien no lee)
  noRepeat: false,       // ignorar toques repetidos muy seguidos
  bubbleSound: 'none',   // Mi burbuja: none | marron | lluvia | olas | ... | mio:<id>
  bubbleVibe: false,     // Mi burbuja: vibración lenta que acompaña la respiración      // sonido de los juegos: se elige al empezar cada juego (apagado por defecto)
  gender: null,          // f | m | n  (cómo quiere que Ancla le hable)
  voice: 'off',
  voiceKind: 'female',   // female | male | device (una voz exacta del teléfono) | own (mi propia voz grabada)
  voiceName: '',
  voiceRate: 0.9,        // 0.75 lenta · 0.9 normal
  bg: 'ambiente',        // fondo: ambiente | liso | aurora | olas | estrellas | burbujas
  softScreen: 'off',     // off | soft | strong  (pantalla suave: menos brillo y tono cálido)
  sensory: null,         // respuestas del perfil sensorial          // off | on  (voz en las tarjetas; se activa bajo el texto de cada tarjeta)
  welcomeDone: false,
  cardsSeeded: false,
};

let memSettings = null;

export function loadSettings() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') || {}; } catch { s = memSettings || {}; }
  return migrate({ ...DEFAULT_SETTINGS, ...s });
}

export function saveSettings(s) {
  memSettings = s;
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch { /* sigo en memoria */ }
}

function migrate(s) {
  // Lugar para futuras migraciones de esquema.
  s.schema = SCHEMA;
  return s;
}

// ---------- Progreso de los juegos con etapas ----------
// { memoria: 3, laberinto: 5, ... } = cuántas etapas completó en cada juego.
const PROGRESS_KEY = 'ancla:progress';
let memProgress = {};
export function loadProgress() {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}') || {}; } catch { return { ...memProgress }; }
}
export function saveProgress(p) {
  memProgress = p;
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch {}
}

// ---------- Resumen de "hoy" (lectura instantánea para el Inicio) ----------
// Guardo una copia mínima de la batería de hoy, la última crisis y lo que viene en la agenda.
// Así el Inicio se dibuja de una sola vez, sin esperar y sin que nada salte después.
const SNAP_KEY = 'ancla:hoy';
let memSnap = {};
export function loadSnap() {
  try { return JSON.parse(localStorage.getItem(SNAP_KEY) || '{}') || {}; } catch { return { ...memSnap }; }
}
export function saveSnap(patch) {
  const s = { ...loadSnap(), ...patch };
  memSnap = s;
  try { localStorage.setItem(SNAP_KEY, JSON.stringify(s)); } catch {}
}
// Rehace el resumen desde los datos completos (al abrir la app y después de recuperar una copia).
export async function rebuildSnap() {
  try {
    const bat = (await getAll('battery')).sort((a, b) => b.date - a.date)[0];
    const cr = (await getAll('crises')).sort((a, b) => b.start - a.start)[0];
    saveSnap({
      battery: bat ? { date: bat.date, level: bat.level } : null,
      crisis: cr ? { start: cr.start, reflected: !!cr.reflected } : null,
      events: upcoming(await getAll('events')),
    });
  } catch {}
}
export const upcoming = (evs) => evs.filter((e) => new Date(e.date) - Date.now() > -3600e3 && new Date(e.date) - Date.now() < 8 * 864e5)
  .sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 5).map(({ id, title, date, tpl }) => ({ id, title, date, tpl }));

// ---------- IndexedDB con respaldo en memoria ----------
const mem = Object.fromEntries(STORES.map((n) => [n, new Map()]));
let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        for (const n of STORES) if (!req.result.objectStoreNames.contains(n)) req.result.createObjectStore(n, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
      setTimeout(() => resolve(null), 3000); // nunca esperar para siempre
    } catch { resolve(null); }
  });
  return dbPromise;
}

function tx(db, store, mode, fn) {
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const r = fn(t.objectStore(store));
    t.oncomplete = () => resolve(r && 'result' in r ? r.result : undefined);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

export async function getAll(store) {
  const db = await openDB();
  if (db) { try { return await tx(db, store, 'readonly', (s) => s.getAll()); } catch {} }
  return [...mem[store].values()];
}

export async function put(store, obj) {
  if (!obj.id) obj.id = uid();
  mem[store].set(obj.id, obj);
  const db = await openDB();
  if (db) { try { await tx(db, store, 'readwrite', (s) => s.put(obj)); } catch {} }
  return obj;
}

export async function del(store, id) {
  mem[store].delete(id);
  const db = await openDB();
  if (db) { try { await tx(db, store, 'readwrite', (s) => s.delete(id)); } catch {} }
}

export async function clear(store) {
  mem[store].clear();
  const db = await openDB();
  if (db) { try { await tx(db, store, 'readwrite', (s) => s.clear()); } catch {} }
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// Pido almacenamiento persistente para que el navegador no borre los datos.
export async function askPersist() {
  try { if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist(); } catch {}
  return false;
}

// ---------- Exportar / importar / borrar todo ----------
const blobToDataURL = (b) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(null); r.readAsDataURL(b); });
const dataURLToBlob = async (u) => (await fetch(u)).blob();

export async function exportAll(settings) {
  const data = { app: 'ancla', schema: SCHEMA, date: new Date().toISOString(), settings, progress: loadProgress(), stores: {} };
  for (const n of STORES) {
    const rows = await getAll(n);
    if (n === 'photos' || n === 'sounds') {
      data.stores[n] = [];
      for (const p of rows) data.stores[n].push({ ...p, blob: undefined, dataURL: await blobToDataURL(p.blob) });
    } else {
      // Otras tiendas: si una fila tiene una foto (Blob), la paso a texto para la copia.
      data.stores[n] = [];
      for (const r of rows) {
        const o = { ...r };
        for (const [k, v] of Object.entries(r)) if (v instanceof Blob) { o[k] = undefined; o[k + '__url'] = await blobToDataURL(v); } // fotos y grabaciones
        data.stores[n].push(o);
      }
    }
  }
  return JSON.stringify(data);
}

export async function importAll(text) {
  const data = JSON.parse(text);
  if (!data || data.app !== 'ancla' || !data.stores) throw new Error('bad');
  for (const n of STORES) {
    await clear(n);
    for (const row of data.stores[n] || []) {
      if (n === 'photos' || n === 'sounds') {
        if (!row.dataURL) continue;
        const { dataURL, ...rest } = row;
        await put(n, { ...rest, blob: await dataURLToBlob(dataURL) });
      } else {
        const o = { ...row };
        if (o.photoURL) { o.photo = await dataURLToBlob(o.photoURL); delete o.photoURL; } // copias antiguas
        for (const k of Object.keys(o)) if (k.endsWith('__url')) { o[k.slice(0, -5)] = await dataURLToBlob(o[k]); delete o[k]; }
        await put(n, o);
      }
    }
  }
  saveProgress(data.progress || {});
  await rebuildSnap();
  const s = migrate({ ...DEFAULT_SETTINGS, ...(data.settings || {}) });
  saveSettings(s);
  return s;
}

export async function wipeAll() {
  for (const n of STORES) await clear(n);
  try { localStorage.removeItem(SETTINGS_KEY); localStorage.removeItem(PROGRESS_KEY); localStorage.removeItem(SNAP_KEY); } catch {}
  memSnap = {};
  memProgress = {};
  memSettings = null;
}
