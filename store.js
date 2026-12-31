/* Saves to IndexedDB, keeps daily snapshots, and syncs through whichever private store is available. */
import { fresh, migrate, merge, dayOf } from './engine.js';
import * as cloud from './cloud.js';
export let state = fresh();
export const info = { storage: 'loading', sync: 'off', kind: null, last: 0, error: '', login: 'none', user: null };
const listeners = new Set();
export const onChange = f => listeners.add(f);
const tell = () => listeners.forEach(f => f());

let db;
const open = () => new Promise((yes, no) => {
  const r = indexedDB.open('codequest', 1);
  r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('kv')) r.result.createObjectStore('kv'); };
  r.onsuccess = () => yes(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked'));
});
const tx = (mode, f) => new Promise((yes, no) => { const t = db.transaction('kv', mode), q = f(t.objectStore('kv')); t.oncomplete = () => yes(q?.result); t.onerror = t.onabort = () => no(t.error); });
const get = k => tx('readonly', s => s.get(k)), put = (k, v) => tx('readwrite', s => s.put(v, k));

export async function load() {
  try {
    db = await open();
    const raw = await get('state'); held = await get('owner') ?? null;
    if (raw) try { state = migrate(raw); } catch {
      await put('damaged-' + Date.now(), raw);
      const snaps = await snapshots(); if (snaps[0]) state = migrate(await get(snaps[0]));
    }
    info.storage = 'ok';
    navigator.storage?.persist?.().catch(() => {});
  } catch (e) { info.storage = 'none'; info.error = String(e?.message || e); }
  tell();
}
export async function snapshots() { return db ? (await tx('readonly', s => s.getAllKeys())).filter(k => String(k).startsWith('snap:')).sort().reverse() : []; }

let timer, dirty = false, wiping = false;
export function save(change = true) {
  if (change) state.updated = Date.now();
  dirty = true; clearTimeout(timer); timer = setTimeout(flush, 60);
}
export async function flush() {
  if (!dirty || !db) return;
  dirty = false; clearTimeout(timer);
  try {
    const disk = await get('state');
    if (disk && !wiping && disk.updated > state.updated) state = merge(state, disk); // another tab saved later
    const copy = JSON.parse(JSON.stringify(state));
    await put('state', copy);
    const snap = 'snap:' + dayOf(Date.now());
    if (Object.keys(copy.done).length || Object.keys(copy.diag).length) {
      await put(snap, copy);
      for (const k of (await snapshots()).slice(7)) await tx('readwrite', s => s.delete(k));
    }
    info.storage = 'ok';
  } catch (e) { info.storage = 'none'; info.error = String(e?.message || e); tell(); }
  pushSoon();
}
export async function replace(next, how) {
  next = migrate(next);
  state = how === 'merge' ? merge(state, { ...next, epoch: state.epoch }) : next;
  if (how !== 'merge') state.epoch = Date.now();
  state.updated = Date.now(); wiping = true; dirty = true; await flush(); wiping = false; tell();
}
export const reset = () => replace({ ...fresh(), settings: { ...fresh().settings, lang: state.settings.lang, theme: state.settings.theme, t: Date.now() } });
export const restore = async k => replace(await get(k));

/* ---------- sync ---------- */
let remote = null, pushTimer, busy = false;
const pause = ms => new Promise(r => setTimeout(r, ms));
const timed = (p, ms) => Promise.race([p, pause(ms).then(() => { throw new Error('timeout'); })]);

async function claudeStore() {
  const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
  const id = d && u && await u.id();
  if (!id) return null;
  const base = `data/users/${id}/`, SIZE = 90000;
  return {
    kind: 'claude',
    async read() {
      const m = await timed(d.doc(base + 'meta').get(), 15000);
      if (!m.exists) return null;
      const { slot, n } = m.data(), parts = [];
      for (let i = 0; i < n; i++) parts.push((await d.doc(`${base}${slot}${i}`).get()).data().text);
      return { data: JSON.parse(parts.join('')), slot };
    },
    async write(s, last) { // two slots: the old copy stays readable until the new one is complete
      const text = JSON.stringify(s), slot = last?.slot === 'a' ? 'b' : 'a', n = Math.ceil(text.length / SIZE);
      for (let i = 0; i < n; i++) await d.doc(`${base}${slot}${i}`).set({ text: text.slice(i * SIZE, (i + 1) * SIZE) });
      await d.doc(base + 'meta').set({ slot, n, updated: s.updated });
    },
  };
}
export const key = { get: () => { try { return localStorage.getItem('cq-key') || ''; } catch { return ''; } }, set: v => { try { localStorage.setItem('cq-key', v); } catch {} } };
export const api = (path, body, method) => fetch('api/' + path, { method: method || (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key.get() }, body: body && JSON.stringify(body) });
async function ownServer() {
  const h = await fetch('api/health').then(r => r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : null).catch(() => null);
  if (h?.app !== 'codequest') return null;
  info.server = h;
  return {
    kind: 'server',
    async read() { const r = await api('state'); if (r.status === 401) throw new Error('key'); if (r.status === 204) return null; return { data: await r.json() }; },
    async write(s) { const r = await api('state', s, 'PUT'); if (!r.ok) throw new Error(r.status === 401 ? 'key' : 'server ' + r.status); },
  };
}
/* Which account this device's progress belongs to. First login: everything done here joins the account.
   Another account gets its own progress, and the earlier one is kept. Nothing is changed unless the cloud copy was read first. */
let held = null;
const copyOf = x => JSON.parse(JSON.stringify(x));
const adopt = (id, at) => navigator.locks ? navigator.locks.request('cq-owner', () => adoptNow(id, at)) : adoptNow(id, at);
async function adoptNow(id, at) {
  if (!db) { if (held && held !== id) state = fresh(); held = id; return; }
  if (held === id) return;
  await flush();
  const owner = await get('owner') ?? null;
  if (owner === id) { const disk = await get('state'); if (disk) state = held ? migrate(disk) : merge(state, disk); held = id; return; } // another tab did it
  const cloudCopy = (await at.read())?.data, parked = owner && await get('state:' + id), f = fresh();
  let next = !owner ? copyOf(state) : parked ? migrate(parked) : { ...f, settings: { ...f.settings, lang: state.settings.lang, theme: state.settings.theme } };
  if (cloudCopy) { const o = migrate(cloudCopy); if (!owner) o.epoch = next.epoch = Math.max(o.epoch, next.epoch); else if (!parked) next.epoch = o.epoch; next = merge(next, o); }
  if (at !== remote) throw new Error('changed');
  await put('before-login', copyOf(state)); if (owner) await put('state:' + owner, copyOf(state));
  state = next; dirty = false; await put('state', copyOf(state)); await put('owner', id); held = id;
}
const onUser = async u => {
  info.user = u; info.login = 'ready'; remote = u ? cloud.remote() : null; info.kind = remote?.kind || null; info.sync = 'off'; info.error = '';
  if (u) { while (busy) await pause(50); await sync(); } else tell();
};
export const login = () => cloud.login(), logout = async () => { await flush(); clearTimeout(pushTimer); await sync(); await cloud.logout(); };
export async function connect() {
  if (!window.claude?.use) {
    const c = await cloud.config();
    if (c) { info.login = 'loading'; tell(); try { await cloud.start(c, onUser); } catch (e) { info.login = 'failed'; info.error = String(e.code || e.message || e); tell(); } return; }
  }
  try { remote = window.claude?.use ? await claudeStore() : await ownServer(); } catch (e) { info.error = String(e.message || e); }
  info.kind = remote?.kind || null;
  if (remote) await sync(); else { info.sync = 'off'; tell(); }
}
export async function sync() {
  if (!remote || busy) return;
  const at = remote;
  busy = true; info.sync = 'busy'; tell();
  try {
    if (at.kind === 'google') await adopt(info.user.id, at);
    const last = await at.read(); if (at !== remote) throw new Error('changed');
    if (last?.data) { const before = state.updated; state = merge(state, last.data); if (state.updated !== before) dirty = true; }
    const same = last?.data && JSON.stringify(migrate(last.data)) === JSON.stringify(state);
    if (!same && (state.updated || last)) await at.write(state, last);
    info.sync = 'ok'; info.last = Date.now(); info.error = '';
    if (dirty && db) { dirty = false; await put('state', JSON.parse(JSON.stringify(state))); }
  } catch (e) { info.sync = 'error'; info.error = String(e.code || e.message || e); }
  busy = false; tell();
}
function pushSoon() { if (!remote) return; clearTimeout(pushTimer); pushTimer = setTimeout(sync, 4000); }
addEventListener('pagehide', flush); addEventListener('online', () => sync());
document.addEventListener('visibilitychange', () => { document.hidden ? flush() : remote && Date.now() - info.last > 60000 && sync(); });
