/* Icons, scenes and charts as SVG strings. */
const P = {
  today: 'M4 11l8-7 8 7M6 10v10h12V10', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', review: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',
  skills: 'M5 20V10M12 20V4M19 20v-7', portfolio: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', ready: 'M4 20l6-12 4 7 2-3 4 8zM10 8V3l4 1.5L10 6', lab: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8',
  interview: 'M4 5h16v11H9l-5 4z', notes: 'M6 3h10l3 3v15H6zM9 9h7M9 13h7M9 17h4', report: 'M4 20h16M6 16l4-5 3 3 5-7', awards: 'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM9 13l-2 8 5-3 5 3-2-8', journal: 'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9 4v16', prefs: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  menu: 'M4 7h16M4 12h16M4 17h16', play: 'M7 5l11 7-11 7z', check: 'M5 12l5 5 9-10', cross: 'M6 6l12 12M18 6L6 18', mark: 'M7 4h10v16l-5-4-5 4z', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', focus: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v2M12 19v2M3 12h2M19 12h2', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', side: 'M4 5h16v14H4zM10 5v14', flame: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z',
};
export const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.check}"/></svg>`;
export const logo = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 27L13 8l5 8 3-4 9 15z" fill="var(--act)"/><path d="M13 8l5 8-4 11H2z" fill="#000" opacity=".22"/><rect x="11.2" y="3" width="4.4" height="6" rx="1.8" fill="var(--lamp)"/></svg>';

/* 14 camps on the way up; the trail ends at the summit. */
export const CAMPS = [[70, 486], [165, 470], [268, 452], [372, 440], [470, 415], [560, 388], [640, 352], [722, 330], [795, 296], [862, 268], [918, 232], [972, 204], [1022, 168], [1070, 138]];
const TOP = [1112, 104];
function curve(pts) { return pts.map((p, i) => { if (!i) return `M${p}`; const a = pts[i - 1], m = (a[0] + p[0]) / 2; return `C${m},${a[1]} ${m},${p[1]} ${p}`; }).join(''); }
export function avatar([body, lamp, gear], x = 0, y = 0, k = 1) {
  const c = ['#b79bff', '#ff938c', '#72dfb4', '#8fc7ff'][body % 4], l = ['#ffc963', '#fff1c9', '#ff9d5c'][lamp % 3];
  const hat = ['<path d="M-8-25a8 8 0 0 1 16 0z" fill="#2b2040"/><path d="M-11-25h22" stroke="#2b2040" stroke-width="3" stroke-linecap="round"/>', '<path d="M-9-24q9-14 18 0z" fill="#e8dcff"/>', '<path d="M-9-20a9 11 0 0 1 18 0" fill="none" stroke="#2b2040" stroke-width="4"/>'][gear % 3];
  return `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="13" cy="-9" r="17" fill="${l}" opacity=".22"/><path d="M-5 0v-6M4 0v-6" stroke="#2b2040" stroke-width="4" stroke-linecap="round"/><path d="M-8-5q0-13 8-13t8 13z" fill="${c}"/><path d="M-9-15h5v9h-5z" fill="#4a3870"/><circle cy="-22" r="6.5" fill="#f0c9a4"/>${hat}<path d="M6-13l7 1" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/><rect x="10" y="-13" width="6" height="8" rx="2" fill="${l}"/></g>`;
}
export function scene(progress, look, label) {
  // progress: 0..14, whole months climbed plus the part done in the current one
  const pts = [...CAMPS, TOP], at = Math.min(14, progress), i = Math.min(13, Math.floor(at)), f = at - i;
  const a = pts[i], b = pts[i + 1], here = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const stars = Array.from({ length: 46 }, (_, n) => `<circle cx="${(n * 263) % 1200}" cy="${(n * 97) % 230}" r="${n % 5 ? 1.1 : 1.9}"/>`).join('');
  const lit = pts.slice(0, i + 1).concat([here]);
  return `<svg class="scene" viewBox="0 0 1200 540" role="img" aria-label="${label}">
<g fill="var(--ink)" opacity=".5">${stars}</g><circle cx="905" cy="96" r="44" fill="var(--lamp)" opacity=".92"/><circle cx="888" cy="84" r="40" fill="var(--sky)"/>
<path d="M0 330Q120 262 240 312T470 270T700 236T900 190Q1000 150 1200 210V540H0z" fill="var(--r4)" opacity=".55"/>
<path d="M430 540L640 352Q700 330 740 318L880 236 960 196 1040 142 1112 96 1160 126 1200 118V540z" fill="var(--r3)"/><path d="M1112 96L1070 170 1090 230 1040 320 1080 420 1050 540H1200V118L1160 126z" fill="var(--r2)" opacity=".75"/>
<path d="M0 452Q140 430 260 440T480 402Q600 360 700 372T900 330Q1020 300 1200 340V540H0z" fill="var(--r2)"/>
<path d="M0 500Q160 474 320 486T640 470Q820 440 940 468T1200 440V540H0z" fill="var(--r1)"/>
<g fill="var(--sky)" opacity=".85">${[30, 210, 330, 520, 690, 830, 1010, 1150].map((x, n) => `<path d="M${x} 540v-${34 + n % 3 * 12}l-13 0 13-20-9 0 10-18 10 18-9 0 13 20-13 0v${34 + n % 3 * 12}z"/>`).join('')}</g>
<path d="${curve(pts)}" fill="none" stroke="var(--ink)" stroke-opacity=".38" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>
<path d="${curve(lit)}" fill="none" stroke="var(--lamp)" stroke-width="4" stroke-linecap="round"/>
${CAMPS.map(([x, y], n) => { const on = at > n + 0.999; return `<g>${on ? `<circle cx="${x}" cy="${y - 10}" r="15" fill="var(--lamp)" opacity=".25"/>` : ''}<path d="M${x} ${y}v-6" stroke="var(--ink)" stroke-width="2"/><rect x="${x - 5}" y="${y - 17}" width="10" height="12" rx="3.5" fill="${on ? 'var(--lamp)' : 'var(--r1)'}" stroke="var(--ink)" stroke-opacity="${on ? 0 : .6}" stroke-width="1.5"/></g>`; }).join('')}
<path d="M${TOP}v-44" stroke="var(--ink)" stroke-width="3"/><path d="M1112 62q18-8 34 2-12 6-1 16-16-6-33 2z" fill="${at >= 14 ? 'var(--lamp)' : 'var(--act)'}"/>
${avatar(look, here[0], here[1] + 2, 1.5)}</svg>`;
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
