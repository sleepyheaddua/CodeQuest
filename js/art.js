/* Icons, scenes and charts as SVG strings. */
const P = {
  today: 'M4 11l8-7 8 7M6 10v10h12V10', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', review: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',
  skills: 'M5 20V10M12 20V4M19 20v-7', portfolio: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', ready: 'M4 20l6-12 4 7 2-3 4 8zM10 8V3l4 1.5L10 6', lab: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8',
  interview: 'M4 5h16v11H9l-5 4z', notes: 'M6 3h10l3 3v15H6zM9 9h7M9 13h7M9 17h4', report: 'M4 20h16M6 16l4-5 3 3 5-7', awards: 'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM9 13l-2 8 5-3 5 3-2-8', journal: 'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9 4v16', prefs: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  menu: 'M4 7h16M4 12h16M4 17h16', play: 'M7 5l11 7-11 7z', check: 'M5 12l5 5 9-10', cross: 'M6 6l12 12M18 6L6 18', mark: 'M7 4h10v16l-5-4-5 4z', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', focus: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v2M12 19v2M3 12h2M19 12h2', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', side: 'M4 5h16v14H4zM10 5v14', flame: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z',
};
export const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.check}"/></svg>`;
export const logo = '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path d="M6 5h2v2h2v2h2v2h2v3H1v-3h2V9h1V7h2z" fill="var(--act)"/><path d="M8 7h2v2h2v2h2v3H9v-3H8z" fill="#000" opacity=".28"/><path d="M6 1h2v3H6z" fill="var(--lamp)"/></svg>';

/* Pixel scene: dusk, one ridge, fourteen lanterns, a flag. Painted small and scaled up. */
const W = 400, H = 132, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const SKY = ['#1a1140', '#2a1a5c', '#432a7c', '#6b3f97', '#a4579f', '#e08394', '#f8b58c'];
const rnd = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const noise = (x, step, seed) => { const a = Math.floor(x / step), f = x / step - a; return rnd(a + seed) * (1 - f) + rnd(a + 1 + seed) * f; };
const ridge = X => peak(X - 80);
const peak = x => Math.round((x < 292 ? 112 - 86 * Math.pow(Math.max(0, x - 96) / 196, 1.25) : 26 + (x - 292) * 1.5) + (noise(x, 9, 7) - .5) * 7 * (Math.abs(x - 292) > 6));
const STOPS = Array.from({ length: 15 }, (_, n) => Math.round(202 + n * 170 / 14));
const MAN = ['....hhhh....', '...hhhhhh...', '...hhffff...', '...hfkfkf...', '....ffff....', '..ppbbbb....', '.pppbbbbb.o.', '.pppbbbbbbo.', '.pppbbbb.lll', '..ppbbbb.lll', '....dddd....', '....d..d....', '...kk.kk....'];
const HATS = [['#3b2a63', '#2b1d4d'], ['#f3e6ff', '#d9c2f5'], ['#ff8f6b', '#d9694a']];
function man(g, look, ox, oy) {
  const [body, lamp, gear] = look, c = { b: ['#b79bff', '#ff938c', '#72dfb4', '#8fc7ff'][body % 4], l: ['#ffd166', '#fff1c9', '#ff9d5c'][lamp % 3], h: HATS[gear % 3][0], f: '#f3c9a5', k: '#1a1029', p: '#7a4b3a', o: '#e8dcff', d: '#2f3f73' };
  MAN.forEach((r, y) => [...r].forEach((q, x) => { if (c[q]) { g.fillStyle = c[q]; g.fillRect(ox + x, oy + y, 1, 1); } }));
}
export const scene = label => `<canvas class="scene" data-scene width="${W}" height="${H}" role="img" aria-label="${label}"></canvas>`;
export const avatar = (px = 60) => `<canvas class="av" data-av width="12" height="13" style="width:${px}px" aria-hidden="true"></canvas>`;
/* progress: 0..14, whole months climbed plus the part done in the current one */
export function paint(root, progress, look) {
  for (const c of root.querySelectorAll('[data-av]')) { const g = c.getContext('2d'); g.clearRect(0, 0, 12, 13); man(g, look, 0, 0); }
  for (const c of root.querySelectorAll('[data-scene]')) {
    const g = c.getContext('2d'), dot = (x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = Math.min(5.99, y / 100 * 6), k = Math.floor(v); dot(x, y, SKY[v - k > (BAYER[(y % 4) * 4 + x % 4] + .5) / 16 ? k + 1 : k]); }
    for (let n = 0; n < 60; n++) dot(Math.floor(rnd(n) * W), Math.floor(rnd(n + 90) * 48), n % 6 ? '#b9a5ec' : '#fff6dc', 1, 1);
    for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) if (x * x + y * y < 84 && (x - 4) ** 2 + (y + 3) ** 2 > 62) dot(270 + x, 26 + y, '#ffe9b0');
    for (const [cx, cy, w] of [[222, 44, 34], [250, 60, 46], [30, 58, 52], [372, 74, 30]]) { dot(cx, cy, '#c878a8', w, 2); dot(cx + 6, cy - 2, '#e59ab0', w - 16, 2); dot(cx - 5, cy + 2, '#8b4d9c', w + 4, 1); }
    const range = (base, amp, step, seed, col, edge) => { for (let x = 0; x < W; x++) { const y = Math.round(base - noise(x, step, seed) * amp - noise(x, step / 4, seed + 40) * amp * .25); dot(x, y, col, 1, H - y); dot(x, y, edge, 1, 1); } };
    range(92, 34, 38, 3, '#7a4591', '#b565a0'); range(104, 26, 26, 21, '#54327a', '#8a4d98');
    for (let x = 170; x < W; x++) { const y = ridge(x), up = ridge(x - 2) >= y; dot(x, y, '#38235f', 1, H - y); for (let d = 0; d < H - y; d++) if (noise(x + d * .7, 7, 60) > .62 && d > 2 && (x + d) % 2) dot(x, y + d, '#2c1a4e'); dot(x, y, up ? '#c79be0' : '#7e58a8', 1, 1); if (y < 48) dot(x, y, '#f7ecff', 1, Math.max(1, Math.round((48 - y) / 3 + noise(x, 3, 9) * 4 - 2))); }
    const at = Math.min(14, progress), i = Math.min(13, Math.floor(at)), here = Math.round(STOPS[i] + (STOPS[i + 1] - STOPS[i]) * (at - i));
    for (let x = STOPS[0]; x < STOPS[14]; x++) if (x <= here || x % 3 === 0) dot(x, ridge(x) + 1, x <= here ? '#ffc963' : '#8d6cc0');
    for (let n = 1; n < 14; n++) { const x = STOPS[n], y = ridge(x), on = at >= n; if (on) { g.globalAlpha = .3; dot(x - 3, y - 7, '#ffc963', 7, 7); g.globalAlpha = 1; } dot(x, y - 3, '#1a1029', 1, 3); dot(x - 1, y - 6, on ? '#ffd166' : '#5b3d8f', 3, 3); }
    { const x = STOPS[14], y = ridge(x); dot(x, y - 14, '#f3eefb', 1, 14); dot(x + 1, y - 14, at >= 14 ? '#ffc963' : '#ff938c', 8, 3); dot(x + 1, y - 11, at >= 14 ? '#ffc963' : '#ff938c', 5, 2); }
    range(122, 12, 30, 77, '#24163f', '#3f2768');
    const tree = (x, b, h, a, e) => { for (let r = 0; r < h; r++) { const w = Math.floor((r % 5 + r / 2.4) / 1.5); dot(x - w, b - h + r, a, w * 2 + 1, 1); if (w) dot(x - w, b - h + r, e, 1, 1); } dot(x, b, '#1a1029', 1, 3); };
    for (let n = 0; n < 19; n++) { const x = Math.floor(6 + n * 22 + rnd(n + 5) * 10); if (x < 168 || x > 240) tree(x, 126 + n % 3 * 2, 15 + Math.floor(rnd(n) * 14), n % 2 ? '#1d3a4a' : '#1a2f45', '#35707a'); }
    for (let r = 0; r < 11; r++) { dot(184 - r, 112 + r, '#ff938c', r * 2 + 1, 1); dot(184, 112 + r, '#d9665f', r + 1, 1); if (r > 4) dot(184 - (r - 4) / 2, 112 + r, '#3a1f3f', r - 4, 1); }
    for (let n = 0; n < 90; n++) { const x = Math.floor(rnd(n + 200) * W); dot(x, 128 + Math.floor(rnd(n + 300) * 4), n % 9 ? '#35707a' : '#ffb0a8'); }
    man(g, look, here - 6, ridge(here) - 12);
  }
}
export function radar(rows) {
  const n = rows.length, R = 104, p = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [190 + Math.cos(a) * r, 142 + Math.sin(a) * r]; };
  const ring = r => `<polygon points="${rows.map((_, i) => p(i, r)).join(' ')}" fill="none" stroke="var(--line)"/>`;
  return `<svg viewBox="0 0 380 290" width="100%" style="max-height:330px" role="img" aria-label="${rows.map(r => `${r[0]} ${r[1]}%`).join(', ')}">${[.25, .5, .75, 1].map(k => ring(R * k)).join('')}
<polygon points="${rows.map((r, i) => p(i, R * r[2] / 100)).join(' ')}" fill="none" stroke="var(--dim)" stroke-dasharray="3 5"/>
<polygon points="${rows.map((r, i) => p(i, Math.max(2, R * r[1] / 100))).join(' ')}" fill="var(--act)" fill-opacity=".35" stroke="var(--act)" stroke-width="2"/>
${rows.map((r, i) => { const [x, y] = p(i, R + 17), c = Math.abs(x - 190) < 12 ? 'middle' : x > 190 ? 'start' : 'end'; return `<text x="${x}" y="${y + 4}" text-anchor="${c}" fill="var(--ink)" font-size="13" font-family="Figtree,sans-serif">${r[0]} <tspan fill="var(--dim)">${r[1]}</tspan></text>`; }).join('')}</svg>`;
}
export function medal(on, n) {
  const s = ['M39 14l22 12v26L39 66 17 52V26z', 'M39 12l25 16-9 32H23l-9-32z', 'M39 13a26 26 0 1 0 .1 0z'][n % 3];
  return `<svg viewBox="0 0 78 78" aria-hidden="true"><path d="${s}" fill="${on ? 'var(--r3)' : 'none'}" stroke="${on ? 'var(--lamp)' : 'var(--dim)'}" stroke-width="3" ${on ? '' : 'stroke-dasharray="4 5"'}/><path d="${['M27 48l12-22 12 22z', 'M39 25v26M28 38h22', 'M29 40l7 8 14-18'][n % 3]}" fill="none" stroke="${on ? 'var(--lamp)' : 'var(--dim)'}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
