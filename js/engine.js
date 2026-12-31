/* Learning rules with no DOM access, so tools/test_engine.mjs can check them in Node. */
export const START = '2027-01-04', TRAIN_END = '2028-02-25', INTERN = '2028-03-01', TZ = 'Asia/Kuala_Lumpur';
export const VERSION = 1;

/* ---------- dates: always 'YYYY-MM-DD' in Kuala Lumpur ---------- */
const kl = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const klTime = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export const dayOf = ms => kl.format(new Date(ms));
export const timeOf = ms => klTime.format(new Date(ms));
const num = d => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 864e5;
export const addDays = (d, n) => new Date((num(d) + n) * 864e5).toISOString().slice(0, 10);
export const diffDays = (a, b) => num(b) - num(a);
export const weekday = d => (num(d) + 3) % 7; // 0 = Monday

/* ---------- content ---------- */
export const MONTHS = [
  [1, 4, 'Programming and developer workflow', 'Pengaturcaraan dan aliran kerja pembangun'],
  [5, 8, 'Software development', 'Pembangunan perisian'],
  [9, 13, 'Databases and data processing', 'Pangkalan data dan pemprosesan data'],
  [14, 17, 'Analytics and business intelligence', 'Analitik dan business intelligence'],
  [18, 22, 'Mathematics and statistics for AI', 'Matematik dan statistik untuk AI'],
  [23, 26, 'Machine learning', 'Machine learning'],
  [27, 30, 'Artificial neural networks', 'Rangkaian neural tiruan'],
  [31, 35, 'Intelligent systems and optimisation', 'Sistem pintar dan pengoptimuman'],
  [36, 39, 'Web and API development', 'Pembangunan web dan API'],
  [40, 43, 'Software engineering and deployment', 'Kejuruteraan perisian dan deployment'],
  [44, 48, 'Generative and applied AI', 'AI generatif dan gunaan'],
  [49, 52, 'Industry preparation', 'Persediaan industri'],
  [53, 57, 'Technical interview preparation', 'Persediaan temu duga teknikal'],
  [58, 60, 'Final internship readiness', 'Kesediaan akhir latihan industri'],
].map(([from, to, en, ms], i) => ({ i, from, to, title: [en, ms], ym: i < 12 ? `2027-${String(i + 1).padStart(2, '0')}` : `2028-${String(i - 11).padStart(2, '0')}` }));

const S = (id, en, ms, tier, target, group) => ({ id, name: [en, ms], tier, target, group });
export const SKILLS = [
  S('python', 'Python', 'Python', 1, 90, 'prog'), S('problem', 'Problem-solving', 'Penyelesaian masalah', 1, 85, 'prog'),
  S('sql', 'SQL', 'SQL', 1, 85, 'data'), S('git', 'Git and GitHub', 'Git dan GitHub', 1, 80, 'swe'),
  S('ml', 'Machine learning', 'Machine learning', 1, 80, 'ml'), S('data', 'Data analysis', 'Analisis data', 1, 85, 'data'),
  S('debug', 'Debugging', 'Debugging', 1, 85, 'prog'),
  S('pbi', 'Power BI', 'Power BI', 2, 75, 'data'), S('excel', 'Excel', 'Excel', 2, 60, 'data'), S('numpy', 'NumPy', 'NumPy', 2, 75, 'data'),
  S('pandas', 'Pandas', 'Pandas', 2, 80, 'data'), S('stats', 'Statistics', 'Statistik', 2, 75, 'data'), S('ds', 'Data structures', 'Struktur data', 2, 75, 'prog'),
  S('algo', 'Algorithms', 'Algoritma', 2, 75, 'prog'), S('oop', 'Object-oriented programming', 'Pengaturcaraan berorientasi objek', 2, 75, 'prog'),
  S('nn', 'Neural networks', 'Rangkaian neural', 2, 70, 'ml'), S('fuzzy', 'Fuzzy and knowledge systems', 'Fuzzy dan sistem pengetahuan', 2, 70, 'ml'),
  S('api', 'REST APIs', 'REST API', 2, 75, 'swe'), S('linux', 'Linux', 'Linux', 2, 60, 'swe'),
  S('docker', 'Docker', 'Docker', 3, 60, 'swe'), S('cloud', 'Cloud computing', 'Pengkomputeran cloud', 3, 50, 'swe'), S('cicd', 'CI/CD', 'CI/CD', 3, 60, 'swe'),
  S('web', 'Web development', 'Pembangunan web', 3, 60, 'swe'), S('genai', 'Generative AI', 'AI generatif', 3, 65, 'ml'), S('rag', 'RAG', 'RAG', 3, 60, 'ml'),
  S('testing', 'Software testing', 'Pengujian perisian', 3, 70, 'swe'), S('comm', 'Technical communication', 'Komunikasi teknikal', 3, 75, 'comm'),
  S('docs', 'Documentation', 'Dokumentasi', 3, 75, 'comm'), S('team', 'Team collaboration', 'Kerjasama pasukan', 3, 65, 'comm'),
];
export const SKILL = Object.fromEntries(SKILLS.map(s => [s.id, s]));

export function catalog(weeks) {
  const list = [], by = {};
  for (const w of weeks) w.s.forEach((s, i) => {
    const m = MONTHS.find(m => w.n >= m.from && w.n <= m.to);
    s.week = w; s.day = i; s.month = m; s.i = list.length;
    s.base = addDays(START, (w.n - 1) * 7 + i);
    s.mile = i === 4 && w.n === m.to;
    list.push(s); by[s.id] = s;
  });
  const avail = {};
  for (const s of list) for (const k of s.skills) for (const d of dimsOf(s)) ((avail[k] ??= {})[d] ??= new Set()).add(s.id);
  return { weeks, list, by, avail };
}
export const isTested = s => s.type === 'code' || s.type === 'sql';
export const kindDim = s => s.type === 'task' ? 'practice' : s.kind === 'modify' ? 'modify' : s.kind === 'debug' ? 'debug' : 'build';
function dimsOf(s) {
  const d = [kindDim(s)];
  if (isTested(s)) d.push('unseen', 'explain');
  if (s.day === 0 || s.recall) d.push('concept');
  if (canReview(s)) d.push('retention');
  return d;
}

/* ---------- state ---------- */
export const fresh = () => ({
  v: VERSION, epoch: 0, updated: 0,
  settings: { t: 0, lang: 'ms', theme: 'dark', sound: false, diff: 'adaptive', name: 'Pelajar', avatar: [0, 0, 0], indep: false, minutes: 40, saturday: false, mode: 'train', daily: '20:30', quietFrom: '23:00', quietTo: '07:00', kinds: { daily: false, streak: false, review: true, weekly: true, monthly: true, portfolio: true, intern: true }, snooze: 0, rebase: null, nav: false },
  done: {}, ev: {}, xp: {}, att: {}, drafts: {}, queue: {}, notes: {}, marks: {}, mistakes: {}, days: {}, pauses: {}, diag: {}, mock: {}, ach: {}, journal: {}, tasks: {}, tech: {}, log: {},
});
const MAPS = ['done', 'ev', 'xp', 'drafts', 'queue', 'notes', 'marks', 'mistakes', 'pauses', 'diag', 'mock', 'ach', 'journal', 'tasks', 'tech', 'log'];
const plain = v => v && typeof v === 'object' && !Array.isArray(v);

/* Accepts older or damaged saves: keeps what is valid, fills the rest. */
export function migrate(raw) {
  if (!plain(raw) || typeof raw.v !== 'number') throw new Error('not-codequest');
  if (raw.v > VERSION) throw new Error('newer');
  const s = fresh();
  s.updated = +raw.updated || 0; s.epoch = +raw.epoch || 0;
  if (plain(raw.settings)) for (const k in s.settings) if (typeof raw.settings[k] === typeof s.settings[k] || s.settings[k] === null) s.settings[k] = plain(s.settings[k]) ? { ...s.settings[k], ...raw.settings[k] } : raw.settings[k] ?? s.settings[k];
  if (!['ms', 'en'].includes(s.settings.lang)) s.settings.lang = 'ms';
  for (const m of MAPS) if (plain(raw[m])) for (const [k, v] of Object.entries(raw[m])) if (plain(v) && Number.isFinite(v.t)) s[m][k] = v;
  if (plain(raw.att)) for (const [k, v] of Object.entries(raw.att)) if (Array.isArray(v)) s.att[k] = v.filter(a => plain(a) && Number.isFinite(a.t));
  if (plain(raw.days)) for (const [k, v] of Object.entries(raw.days)) if (/^\d{4}-\d\d-\d\d$/.test(k) && plain(v)) s.days[k] = { n: +v.n || 0, ms: +v.ms || 0 };
  return s;
}

/* Two devices: keep the newer entry for each key, and never lose an entry that only one has. */
export function merge(a, b) {
  const s = migrate(a), o = migrate(b);
  if (s.epoch !== o.epoch) return s.epoch > o.epoch ? s : o; // one side was reset or restored on purpose
  if (o.settings.t > s.settings.t) s.settings = o.settings;
  for (const m of MAPS) for (const [k, v] of Object.entries(o[m])) if (!s[m][k] || (m === 'xp' || m === 'ach' ? v.t < s[m][k].t : v.t > s[m][k].t)) s[m][k] = v;
  for (const [k, v] of Object.entries(o.done)) { const p = a.done?.[k]; if (p && p.pass && !s.done[k].pass) s.done[k] = p; }
  for (const [k, v] of Object.entries(o.att)) {
    const seen = new Set((s.att[k] || []).map(x => x.t));
    s.att[k] = [...(s.att[k] || []), ...v.filter(x => !seen.has(x.t))].sort((x, y) => x.t - y.t).slice(-12);
  }
  for (const [k, v] of Object.entries(o.days)) { const d = s.days[k] ??= { n: 0, ms: 0 }; d.n = Math.max(d.n, v.n); d.ms = Math.max(d.ms, v.ms); }
  s.updated = Math.max(s.updated, o.updated);
  return s;
}

/* ---------- XP: a ledger keyed by reason, so nothing can be paid twice ---------- */
export function award(s, key, n, t) { if (s.xp[key]) return 0; s.xp[key] = { n, t }; return n; }
export const totalXP = s => Object.values(s.xp).reduce((a, x) => a + x.n, 0);
export const levelAt = l => 50 * l * (l - 1);
export function level(xp) { let l = 1; while (xp >= levelAt(l + 1)) l++; return { l, from: levelAt(l), to: levelAt(l + 1) }; }
export const TITLES = [[1, 'Trail Scout', 'Peninjau Denai'], [3, 'Lantern Bearer', 'Pembawa Tanglung'], [5, 'Bug Tracker', 'Pemburu Pepijat'], [8, 'Query Ranger', 'Renjer Query'], [11, 'Model Smith', 'Tukang Model'], [14, 'System Builder', 'Pembina Sistem'], [17, 'Ridge Engineer', 'Jurutera Rabung'], [20, 'Summit Engineer', 'Jurutera Puncak']];

/* ---------- activity and streak ---------- */
export function touch(s, now, ms = 0, counts = 1) {
  const d = s.days[dayOf(now)] ??= { n: 0, ms: 0 };
  d.n += counts; d.ms += Math.min(ms, 3 * 36e5);
}
export const paused = (s, d) => Object.values(s.pauses).some(p => !p.del && d >= p.from && d <= p.to);

export function streak(s, today) {
  const act = Object.keys(s.days).filter(d => s.days[d].n > 0).sort();
  const out = { now: 0, best: 0, freezes: [], repaired: [], start: null, atRisk: false };
  if (!act.length) return out;
  const on = new Set(act), frozen = new Set();
  let cur = 0, start = null;
  for (let mon = addDays(act[0], -weekday(act[0])); mon <= today; mon = addDays(mon, 7)) {
    let credits = [5, 6].filter(i => on.has(addDays(mon, i))).length;
    for (let i = 0; i < 5; i++) {
      const d = addDays(mon, i);
      if (d < act[0] || d > today) continue;
      if (on.has(d)) { if (!cur) start = d; cur++; out.best = Math.max(out.best, cur); continue; }
      if (d === today || paused(s, d) || !cur) continue;
      if (credits) { credits--; out.repaired.push(d); continue; }
      if (!frozen.has(d.slice(0, 7))) { frozen.add(d.slice(0, 7)); out.freezes.push(d); continue; }
      cur = 0; start = null;
    }
  }
  out.now = cur; out.start = start;
  out.atRisk = cur > 0 && weekday(today) < 5 && !on.has(today) && !paused(s, today);
  return out;
}
export function streakXP(s, now) {
  const st = streak(s, dayOf(now)); let got = 0;
  if (st.now && st.now % 5 === 0) got += award(s, `streak5:${st.start}:${st.now}`, 50, now);
  if (st.now && st.now % 30 === 0) got += award(s, `streak30:${st.start}:${st.now}`, 300, now);
  return got;
}

/* ---------- schedule: finished work never moves, unfinished work can flow around busy weeks ---------- */
export function schedule(cat, s) {
  const plan = {}, r = s.settings.rebase, sat = s.settings.saturday;
  const ok = d => (weekday(d) < 5 || (sat && weekday(d) === 5)) && !paused(s, d);
  let d = null;
  for (const x of cat.list) {
    if (s.done[x.id] || (!r && !Object.keys(s.pauses).length && !sat)) { plan[x.id] = x.base; continue; }
    if (r && x.i < r.from) { plan[x.id] = x.base; continue; }
    d ??= r ? r.date : x.base;
    while (!ok(d)) d = addDays(d, 1);
    plan[x.id] = d;
    d = addDays(d, 1);
    if (!r && !sat && d < x.base) d = x.base;
  }
  return plan;
}
export function nextSession(cat, s, today) {
  const plan = schedule(cat, s), open = cat.list.filter(x => !s.done[x.id]);
  const late = open.filter(x => plan[x.id] < today), todays = open.find(x => plan[x.id] === today);
  const next = todays || late[0] || open[0] || null;
  return { next, late: late.filter(x => x !== next), plan, open };
}

/* ---------- mastery ---------- */
export const DIMS = {
  build: [25, 5, 'Builds from scratch', 'Bina dari kosong'], modify: [15, 3, 'Changes existing code', 'Ubah kod sedia ada'], debug: [15, 3, 'Finds and fixes bugs', 'Cari dan baiki pepijat'],
  unseen: [15, 4, 'First try on unseen questions', 'Cubaan pertama soalan baharu'], concept: [10, 4, 'Understands concepts', 'Faham konsep'], explain: [8, 3, 'Explains decisions (self-check)', 'Terangkan keputusan (semak kendiri)'],
  retention: [12, 5, 'Remembers over time', 'Ingat selepas masa berlalu'], practice: [20, 4, 'Guided work with evidence (self-check)', 'Kerja berpandu dengan bukti (semak kendiri)'],
};
export const ASSIST = [1, 0.95, 0.85, 0.7, 0.5, 0.2]; // hints 0-4, then full solution
export function record(s, item, dim, score, t, indep = false) { s.ev[`${dim}:${item.id}`] = { t, k: item.skills, d: dim, s: Math.max(0, Math.min(1, score)), i: indep ? 1 : 0 }; }

export function mastery(cat, s) {
  const by = {};
  for (const [key, e] of Object.entries(s.ev)) for (const k of e.k || []) (by[k] ??= []).push({ ...e, key });
  const out = {};
  for (const sk of SKILLS) {
    const evs = by[sk.id] || [], avail = { ...(cat.avail[sk.id] || {}) }, dims = {};
    let sum = 0, weight = 0;
    for (const d in DIMS) {
      const mine = evs.filter(e => e.d === d), size = Math.max(avail[d]?.size || 0, mine.length);
      if (!size) continue;
      const need = Math.max(mine.length, Math.min(DIMS[d][1], size));
      dims[d] = { n: mine.length, need, score: mine.reduce((a, e) => a + e.s, 0) / need };
      sum += DIMS[d][0] * dims[d].score; weight += DIMS[d][0];
    }
    let pct = weight ? 100 * sum / weight : 0;
    const proof = evs.filter(e => e.i && e.s >= 0.99 && ['build', 'modify', 'debug'].includes(e.d)).length;
    const tested = ['build', 'modify', 'debug', 'unseen'].some(d => dims[d]);
    let cap = null;
    if (pct >= 80 && tested && !proof) { pct = 79; cap = 'proof'; }
    if (pct >= 80 && !tested) { pct = 79; cap = 'self'; }
    pct = Math.round(pct);
    const last = evs.reduce((a, e) => Math.max(a, e.t), 0);
    const level = !evs.length ? 0 : pct < 40 ? 1 : pct < 60 ? 2 : pct < 80 ? 3 : pct < 90 || proof < 3 ? 4 : 5;
    const weak = Object.entries(dims).filter(([d, v]) => v.score < 0.6).sort((a, b) => DIMS[b[0]][0] * (1 - b[1].score) - DIMS[a[0]][0] * (1 - a[1].score)).map(x => x[0]);
    out[sk.id] = { pct, level, dims, proof, cap, last, n: evs.length, weak };
  }
  return out;
}
export const LEVELS = [['Not assessed', 'Belum dinilai'], ['Foundation', 'Asas'], ['Developing', 'Sedang berkembang'], ['Intermediate', 'Pertengahan'], ['Proficient', 'Mahir'], ['Advanced', 'Lanjutan']];
export const band = pct => pct < 60 ? 'revise' : pct < 80 ? 'practise' : pct < 90 ? 'unlock' : 'stretch';

export function difficulty(s, m, item) {
  if (s.settings.diff !== 'adaptive') return s.settings.diff;
  const xs = item.skills.map(k => m[k]).filter(x => x && x.n >= 3);
  if (!xs.length) return 'intermediate';
  const avg = xs.reduce((a, x) => a + x.pct, 0) / xs.length;
  const recent = Object.values(s.ev).filter(e => e.d === 'unseen' && e.k.some(k => item.skills.includes(k))).sort((a, b) => b.t - a.t).slice(0, 5);
  const form = recent.length ? recent.reduce((a, e) => a + e.s, 0) / recent.length : 0.7;
  return form < 0.5 ? 'foundation' : avg >= 60 && form >= 0.85 ? 'advanced' : 'intermediate';
}

/* ---------- spaced review ---------- */
export const GAPS = [1, 3, 7, 14, 30];
const clean = v => v.length <= 60 && !/lambda|\bT\b/.test(v);
export function canReview(s) { return s.type === 'sql' || !!s.recall || s.day === 0 || (s.tests || []).some(t => clean(t[1]) && !/lambda|\(\w*[A-Z]\w*[,)]|demo|play|run\(|raises/.test(t[0])); }
export function enqueue(s, id, now, level = 0) { const d = dayOf(now); s.queue[id] = { t: now, l: level, due: addDays(d, GAPS[level]) }; }
export function reviewed(s, id, ok, now) {
  const q = s.queue[id] || { l: 0 }, l = ok ? Math.min(q.l + 1, 4) : Math.max(q.l - 2, 0);
  s.queue[id] = { t: now, l, due: addDays(dayOf(now), GAPS[l]), n: (q.n || 0) + 1, ok: (q.ok || 0) + (ok ? 1 : 0) };
}
export const due = (s, today) => Object.entries(s.queue).filter(([, q]) => q.due <= today).sort((a, b) => a[1].due < b[1].due ? -1 : a[1].due > b[1].due ? 1 : a[0] < b[0] ? -1 : 1).map(x => x[0]);

/* A quick, checkable question made from the session's own material. */
export function reviewCard(s, seed) {
  const opts = [];
  if (s.day === 0) opts.push({ kind: 'quiz', quiz: s.week.quiz, why: s.week.why });
  for (const r of s.recall || []) opts.push({ kind: 'type', q: r.q, a: r.a, rx: r.rx });
  if (s.type === 'code' && canReview(s)) for (const t of s.tests) if (clean(t[1]) && !/lambda|\(\w*[A-Z]\w*[,)]|demo|play|run\(|raises/.test(t[0])) opts.push({ kind: 'predict', story: s.story, expr: t[0], a: t[1] });
  if (s.type === 'sql') {
    const words = [...new Set(s.sol.match(/\b(GROUP BY|HAVING|LEFT JOIN|WHERE|ORDER BY|PARTITION BY|COALESCE|LAG|ROW_NUMBER|DENSE_RANK|DISTINCT|CASE|SUM|COUNT|AVG|MAX|MIN|LIMIT|BETWEEN|EXISTS)\b/g) || [])];
    for (const w of words) opts.push({ kind: 'cloze', story: s.story, code: s.sol.replaceAll(new RegExp('\\b' + w + '\\b', 'g'), '_____'), a: w });
  }
  return opts.length ? opts[Math.abs(seed) % opts.length] : null;
}
const squash = x => String(x).trim().replace(/\s+/g, ' ');
export function checkCard(c, answer) {
  if (c.kind === 'type') return c.rx ? new RegExp('^(?:' + c.rx + ')$', 'i').test(squash(answer)) : squash(answer).toLowerCase() === squash(c.a).toLowerCase();
  if (c.kind === 'cloze') return squash(answer).toUpperCase() === c.a;
  const n = v => String(v).replace(/'/g, '"').replace(/\s+/g, '').replace(/(\d)\.0+(?!\d)/g, '$1').replace(/(\.\d*?[1-9])0+(?!\d)/g, '$1');
  const strip = v => n(v).replace(/^"(.*)"$/, '$1');
  return n(answer) === n(c.a) || strip(answer) === strip(c.a);
}

/* ---------- portfolio and readiness ---------- */
export const PROJECTS = { 1: ['Data analytics', 'Analitik data', '2027-04-30'], 2: ['Machine learning', 'Machine learning', '2027-08-31'], 3: ['Intelligent application', 'Aplikasi pintar', '2027-11-30'] };
export function portfolio(cat, s) {
  const out = {};
  for (const p in PROJECTS) {
    const all = cat.list.filter(x => x.proj && x.proj[0] === +p), done = all.filter(x => s.done[x.id]);
    out[p] = { all, done, pct: Math.round(100 * done.length / all.length) };
  }
  out.pct = Math.round((out[1].pct + out[2].pct + out[3].pct) / 3);
  return out;
}
export const GROUPS = { prog: [25, 'Programming and problem-solving', 'Pengaturcaraan dan penyelesaian masalah'], data: [15, 'Data analysis and SQL', 'Analisis data dan SQL'], ml: [20, 'Machine learning and AI', 'Machine learning dan AI'], swe: [15, 'GitHub and software engineering', 'GitHub dan kejuruteraan perisian'], port: [15, 'Portfolio projects', 'Projek portfolio'], comm: [10, 'Communication and interviews', 'Komunikasi dan temu duga'] };
export function readiness(cat, s, m = mastery(cat, s)) {
  const g = {}, avg = k => { const xs = SKILLS.filter(x => x.group === k); return xs.reduce((a, x) => a + Math.min(1, m[x.id].pct / x.target), 0) / xs.length * 100; };
  for (const k of ['prog', 'data', 'ml', 'swe']) g[k] = avg(k);
  g.port = portfolio(cat, s).pct;
  const mocks = Object.values(s.mock).filter(x => x.kind === 'interview').sort((a, b) => b.t - a.t).slice(0, 3);
  const mock = mocks.length ? mocks.reduce((a, x) => a + x.pct, 0) / 3 : 0; // three interviews needed for full marks
  g.comm = avg('comm') * 0.5 + mock * 0.5;
  for (const k in g) g[k] = Math.round(g[k]);
  return { groups: g, mock: Math.round(mock), total: Math.round(Object.keys(GROUPS).reduce((a, k) => a + GROUPS[k][0] * g[k] / 100, 0)) };
}

/* ---------- finishing a session ---------- */
export function complete(cat, s, item, r, now) {
  // r: {pass, hints 0-5, attempts, ms, indep}
  let xp = award(s, 'lesson:' + item.id, 10, now);
  const clean = r.pass && r.hints < 5;
  if (isTested(item) && clean) {
    xp += award(s, 'code:' + item.id, 20, now);
    if (r.hints === 0) xp += award(s, 'indep:' + item.id, 10, now);
  }
  if (item.day === 4 && (clean || item.type === 'task')) xp += item.mile ? award(s, 'month:' + item.month.ym, 150, now) : award(s, 'boss:' + item.week.n, 50, now);
  const old = s.done[item.id];
  if (!old || (r.pass && !old.pass)) s.done[item.id] = { t: old?.t || now, pass: !!r.pass, h: r.hints, a: r.attempts, ms: r.ms, i: !!r.indep };
  if (!s.queue[item.id] && canReview(item)) enqueue(s, item.id, now);
  touch(s, now, r.ms || 0);
  return xp + streakXP(s, now);
}
/* After a revealed solution, or for extra practice: another mission on the same skill that is still unsolved. */
export function sibling(cat, s, item, today) {
  const pool = cat.list.filter(x => x.id !== item.id && x.type === item.type && !s.done[x.id]?.pass && x.week.n <= item.week.n + 2);
  const score = x => x.skills.filter(k => item.skills.includes(k)).length * 10 + (x.skills[0] === item.skills[0] ? 6 : 0) - Math.abs(x.i - item.i) / 10;
  return pool.sort((a, b) => score(b) - score(a))[0] || cat.list.filter(x => x.id !== item.id && x.type === item.type && x.skills[0] === item.skills[0] && x.i < item.i).pop() || null;
}
export function stats(cat, s) {
  const d = Object.entries(s.done), tested = d.filter(([k]) => cat.by[k] && isTested(cat.by[k])), pass = tested.filter(([, v]) => v.pass);
  const bugs = Object.keys(s.att).filter(k => cat.by[k]?.kind === 'debug');
  const rev = Object.values(s.queue).filter(q => q.n), hints = pass.reduce((a, [, v]) => a + Math.min(v.h, 5), 0);
  const pc = (a, b) => b ? Math.round(100 * a / b) : null;
  return { sessions: d.length, tested: tested.length, pass: pass.length, indep: pc(pass.filter(([, v]) => v.h === 0).length, tested.length), attempts: pass.length ? +(pass.reduce((a, [, v]) => a + v.a, 0) / pass.length).toFixed(1) : null, hints: pass.length ? +(hints / pass.length).toFixed(1) : null, debug: pc(bugs.filter(k => s.done[k]?.pass).length, bugs.length), retention: pc(rev.reduce((a, q) => a + (q.ok || 0), 0), rev.reduce((a, q) => a + q.n, 0)), ms: Object.values(s.days).reduce((a, x) => a + x.ms, 0) };
}

/* Which reminders are due at this minute. Used by the page and by the push server. */
export function reminders(cat, s, now) {
  const c = s.settings, today = dayOf(now), at = timeOf(now), out = [];
  const quiet = c.quietFrom <= c.quietTo ? at >= c.quietFrom && at < c.quietTo : at >= c.quietFrom || at < c.quietTo;
  if (quiet || now < c.snooze) return out;
  const shift = (h, m) => { const x = (+h.slice(0, 2) * 60 + +h.slice(3) + m + 1440) % 1440; return String(x / 60 | 0).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
  const active = (s.days[today]?.n || 0) > 0, wd = weekday(today), st = streak(s, today);
  const p = portfolio(cat, s), train = c.mode === 'train' && !paused(s, today);
  const { next, plan } = nextSession(cat, s, today);
  const add = (kind, time, id, en, ms) => { if (c.kinds[kind] && at === time) out.push({ id: `${id}:${today}`, text: [en, ms] }); };
  if (train && wd < 5 && !active && next && plan[next.id] <= today) add('daily', c.daily, 'daily', `Today's mission: ${next.title[0]}`, `Misi hari ini: ${next.title[1]}`);
  if (train && st.atRisk) add('streak', shift(c.daily, 60), 'streak', `Your ${st.now}-day streak is waiting. One short session keeps it.`, `Streak ${st.now} hari anda menunggu. Satu sesi pendek mengekalkannya.`);
  if (due(s, today).length >= 5) add('review', shift(c.daily, -30), 'review', `${due(s, today).length} quick reviews are ready.`, `${due(s, today).length} semakan pantas sudah sedia.`);
  if (wd === 6) add('weekly', c.daily, 'weekly', 'Your weekly report is ready.', 'Laporan mingguan anda sudah sedia.');
  if (weekday(addDays(today, 1)) !== wd && addDays(today, 1).slice(8) === '01') add('monthly', shift(c.daily, -60), 'monthly', 'Month end: take the 30-minute skill check.', 'Hujung bulan: buat semakan kemahiran 30 minit.');
  for (const n in PROJECTS) { const left = diffDays(today, PROJECTS[n][2]); if ([14, 7, 3, 1].includes(left) && p[n].pct < 100) add('portfolio', shift(c.daily, -90), 'proj' + n, `Project ${n} is due in ${left} days (${p[n].pct}% done).`, `Projek ${n} perlu siap dalam ${left} hari (${p[n].pct}% siap).`); }
  const left = diffDays(today, INTERN); if ([180, 90, 60, 30, 14, 7].includes(left)) add('intern', shift(c.daily, -120), 'intern', `${left} days to your internship.`, `${left} hari lagi ke latihan industri.`);
  return out;
}
