/* Talks to the Python worker. A run that takes too long ends the worker and starts a new one. */
let worker, seq = 0, status = 'off', wait = new Map();
const watchers = new Set();
export const onStatus = f => watchers.add(f);
export const getStatus = () => status;
const say = (s, x) => { status = s; watchers.forEach(f => f(s, x)); };

export function start() {
  if (worker) return;
  say('loading');
  worker = new Worker('py/worker.js');
  worker.onmessage = ({ data: d }) => {
    if (d.state) return say(d.state === 'ready' ? 'ready' : d.state === 'failed' ? 'failed' : 'loading', d.name || d.message);
    const w = wait.get(d.id);
    if (!w) return;
    if (d.started) { say('running'); w.timer = setTimeout(() => stop('timeout'), w.limit); return; }
    clearTimeout(w.timer); wait.delete(d.id); say('ready');
    d.failure ? w.no(new Error(d.failure)) : w.yes(d.result);
  };
  worker.onerror = e => { const err = new Error(e.message || 'worker'); kill(err); say('failed', err.message); };
}
function kill(err) { worker?.terminate(); worker = null; for (const w of wait.values()) { clearTimeout(w.timer); w.no(err); } wait.clear(); }
export function stop(why = 'stopped') { kill(new Error(why)); start(); }
export function run(job, limit = 10000) {
  if (status === 'failed') { worker?.terminate(); worker = null; }
  start();
  return new Promise((yes, no) => { const id = ++seq; wait.set(id, { yes, no, limit }); worker.postMessage({ ...job, id }); });
}
