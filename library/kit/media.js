// Media: drawing helpers for looks beyond the cartoon cast: engraving (hatching), newsprint (halftone), blueprint (grid),
// terminal (scanlines, typing), pixel art, brush and ink. Each piece should pick a different medium (the board rules,
// "Consistency and variety"). All functions return SVG strings; pattern ids are made unique per call, so a scene can be
// drawn twice on one page.
import { catmull, rng } from './hand.js';
import { mv } from './scene.js';

let N = 0;
export const uid = (p = 'm') => `${p}${++N}`;
const f = (v) => +(+v).toFixed(1);

// ---- patterns (put inside <defs>) ----
export const hatchPat = (id, c, ang = 45, gap = 7, w = 1.3) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><line x1="0" y1="0" x2="0" y2="${gap}" stroke="${c}" stroke-width="${w}"/></pattern>`;
export const crossPat = (id, c, gap = 7, w = 1.1) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 L0 ${gap} M0 0 L${gap} 0" stroke="${c}" stroke-width="${w}"/></pattern>`;
export const dotPat = (id, c, r = 2.4, gap = 9, ang = 20) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><circle cx="${gap / 2}" cy="${gap / 2}" r="${r}" fill="${c}"/></pattern>`;
export const gridPat = (id, c, gap = 30) => `<pattern id="${id}" width="${gap * 4}" height="${gap * 4}" patternUnits="userSpaceOnUse">${[0, 1, 2, 3].map((i) => `<path d="M${i * gap} 0 V${gap * 4} M0 ${i * gap} H${gap * 4}" stroke="${c}" stroke-width="${i ? 0.6 : 1.4}" opacity="${i ? 0.35 : 0.6}"/>`).join('')}</pattern>`;
export const scanPat = (id, gap = 5) => `<pattern id="${id}" width="8" height="${gap}" patternUnits="userSpaceOnUse"><rect width="8" height="${gap / 2}" fill="rgba(0,0,0,.28)"/></pattern>`;
export const defs = (...p) => `<defs>${p.join('')}</defs>`;

// ---- shapes ----
export const path = (d, { fill = 'none', stroke = 'none', sw = 2, extra = '' } = {}) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
export const box = (x, y, w, h, { fill = 'none', stroke = 'none', sw = 2, r = 0, extra = '' } = {}) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${extra}/>`;
export const dot = (cx, cy, r, { fill = 'none', stroke = 'none', sw = 2, extra = '' } = {}) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${extra}/>`;
export function txt(x, y, t, { size = 30, font = 'serif', fill = '#222', weight = 400, anchor = 'middle', ls = 0, rot = 0, extra = '' } = {}) {
  const lines = String(t).split('\n');
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<text x="${f(x)}" y="${f(y)}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${ls ? ` letter-spacing="${ls}"` : ''}${rot ? ` transform="rotate(${rot} ${f(x)} ${f(y)})"` : ''}${extra}>${lines.map((l, i) => `<tspan x="${f(x)}" dy="${i ? f(size * 1.12) : 0}">${esc(l)}</tspan>`).join('')}</text>`;
}
// A gear: teeth around a rim, a hub and spokes. Returns the outline path data.
export function gearPath(cx, cy, r, teeth = 14, depth = 0.14) {
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2, s = (Math.PI * 2) / teeth;
    for (const [da, rr] of [[0, r * (1 - depth)], [s * 0.18, r], [s * 0.5, r], [s * 0.68, r * (1 - depth)]]) pts.push([cx + rr * Math.cos(a0 + da), cy + rr * Math.sin(a0 + da)]);
  }
  return 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
}
// A brush stroke: a filled shape along a line that swells in the middle and tapers at both ends, with a little ink jitter.
export function brush(pts, w, c, seed = 1, taper = 0.25) {
  const r = rng(seed), dense = [];
  for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 14)); for (let j = 0; j < n; j++) dense.push([x1 + (x2 - x1) * j / n, y1 + (y2 - y1) * j / n]); }
  dense.push(pts[pts.length - 1]);
  const L = [], R = [];
  dense.forEach(([x, y], i) => {
    const [ax, ay] = dense[Math.max(0, i - 1)], [bx, by] = dense[Math.min(dense.length - 1, i + 1)], len = Math.hypot(bx - ax, by - ay) || 1;
    const t = i / (dense.length - 1), ww = w * (taper + (1 - taper) * Math.sin(Math.PI * Math.min(1, Math.max(0, t)))) * (0.85 + 0.3 * r.next()) / 2;
    const nx = -(by - ay) / len, ny = (bx - ax) / len; L.push([x + nx * ww, y + ny * ww]); R.push([x - nx * ww, y - ny * ww]);
  });
  return `<path d="${catmull([...L, ...R.reverse()], true)}" fill="${c}"/>`;
}
// Pixel art: rows of characters, each mapped to a colour ('.' or ' ' is empty).
export function pixels(x, y, px, rows, map) {
  let o = '';
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (map[ch]) o += `<rect x="${x + i * px}" y="${y + j * px}" width="${px + 0.4}" height="${px + 0.4}" fill="${map[ch]}"/>`; }));
  return o;
}
// Typing: the text is uncovered left to right by a cover in the background colour as p goes from a to b, with a block cursor.
export function typed(x, y, t, a, b, { size = 44, font = "'VT323', monospace", fill = '#7CFFA6', bg = '#0A1A12', adv = 0.5, cursor = true, weight = 400 } = {}) {
  const L = t.length * size * adv + 8;
  const cover = box(x - 2, y - size * 0.95, L + size * 1.2, size * 1.25, { fill: bg }) + (cursor ? box(x, y - size * 0.8, size * 0.45, size * 0.9, { fill }) : '');
  return txt(x, y, t, { size, font, fill, anchor: 'start', weight }) + mv(mv(cover, a, b, {}, { x: L }), b, b + 0.004, {}, { o: 0 });
}
