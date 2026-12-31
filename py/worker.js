/* Runs learner code in Pyodide, away from the page. The page terminates this worker on timeout. */
importScripts('pyodide.js');
let py, handle;
const loaded = {};

async function get(file, as) {
  const r = await fetch(file);
  if (!r.ok) throw new Error('Could not load ' + file + ' (' + r.status + ')');
  return as === 'json' ? r.json() : new Uint8Array(await r.arrayBuffer());
}

const TABLE = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; });
function crc(b) { let c = ~0; for (let i = 0; i < b.length; i++) c = TABLE[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; }

/* Python needs its standard library as a zip at start-up, so build an uncompressed one in memory. */
function makeZip(rows) {
  const enc = new TextEncoder(), parts = [], dir = [];
  let at = 0;
  for (const [name, text] of rows) {
    const n = enc.encode(name), d = enc.encode(text), sum = crc(d);
    const fields = v => { v.setUint16(4, 0x800, true); v.setUint16(8, 0, true); v.setUint16(10, 0x5521, true); v.setUint32(12, sum, true); v.setUint32(16, d.length, true); v.setUint32(20, d.length, true); v.setUint16(24, n.length, true); };
    const h = new Uint8Array(30), hv = new DataView(h.buffer);
    hv.setUint32(0, 0x04034b50, true); hv.setUint16(4, 20, true);
    fields(new DataView(h.buffer, 2));
    const c = new Uint8Array(46), cv = new DataView(c.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
    fields(new DataView(c.buffer, 4));
    cv.setUint32(42, at, true);
    parts.push(h, n, d); dir.push(c, n);
    at += 30 + n.length + d.length;
  }
  const size = dir.reduce((s, x) => s + x.length, 0), e = new Uint8Array(22), ev = new DataView(e.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, rows.length, true); ev.setUint16(10, rows.length, true);
  ev.setUint32(12, size, true); ev.setUint32(16, at, true);
  return new Blob([...parts, ...dir, e]);
}

const SITE = '/lib/python3.13/site-packages/';
function put(path, data) {
  const full = SITE + path;
  py.FS.mkdirTree(full.slice(0, full.lastIndexOf('/')));
  py.FS.writeFile(full, data);
}
let index;
const add = group => loaded[group] ??= fetchGroup(group);
async function fetchGroup(group) {
  postMessage({ state: 'package', name: group });
  index ??= await get('modules.json', 'json');
  const [rows, mods] = await Promise.all([get('pkg_' + group + '.json', 'json'), Promise.all(index[group].map(([p, f]) => get(f).then(b => [p, b])))]);
  for (const [p, t] of rows) put(p, t);
  for (const [p, b] of mods) put(p, b);
  py.runPython('import importlib; importlib.invalidate_caches()');
}

const ready = (async () => {
  postMessage({ state: 'runtime' });
  const url = URL.createObjectURL(makeZip(await get('stdlib.json', 'json')));
  py = await loadPyodide({ indexURL: './', stdLibURL: url, lockFileURL: 'pyodide-lock.json' });
  URL.revokeObjectURL(url);
  await add('core');
  put('harness.py', await (await fetch('harness.py.txt')).text());
  py.runPython('import os, warnings; warnings.filterwarnings("ignore"); os.makedirs("/work", exist_ok=True); os.chdir("/work")');
  handle = py.pyimport('harness').handle;
  postMessage({ state: 'ready' });
})();
ready.catch(e => postMessage({ state: 'failed', message: String(e) }));

onmessage = async ({ data }) => {
  try {
    await ready;
    const text = data.code + (data.pre || '') + (data.sol || '');
    if (/\bpandas\b/.test(text)) { await add('numpy'); await add('pandas'); }
    else if (/\bnumpy\b/.test(text)) await add('numpy');
    postMessage({ id: data.id, started: true });
    postMessage({ id: data.id, result: JSON.parse(handle(JSON.stringify(data))) });
  } catch (e) {
    postMessage({ id: data.id, failure: String(e.message || e).slice(-600) });
  }
};
