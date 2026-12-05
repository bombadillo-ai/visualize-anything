// The cast: cel-cartoon people and props for pictures woven into a page (cartoon scale stop 6, "golden-age cel":
// a thick dark outline, a flat fill and one shadow tone). Unlike library tiles, these draw on a transparent ground,
// so a picture can sit straight on the page's own colour. Every function returns an SVG string.
// People are drawn front-on, 260 units tall at s = 1, with (x, y) at the point between their feet.
import { catmull, wobble, esc } from './hand.js';
export { catmull };

export const P = {
  out: '#1E2433', paper: '#FBF6EC', cream: '#FFF8EA', white: '#FFFFFF',
  blue: '#2F6FDE', blueD: '#1F4FA8', blueSoft: '#DCE8FF',
  red: '#D9473B', redD: '#A8302A', redSoft: '#FFDCD5',
  gold: '#F2A93B', goldD: '#C9821C', goldSoft: '#FFEBC2',
  teal: '#1FA08F', tealD: '#14786B', tealSoft: '#CFF1EB',
  navy: '#2C3854', navyD: '#1B2238', grey: '#8A93A6', greyD: '#677086', stone: '#E9E2D3', stoneD: '#CFC5B1',
  burlap: '#D8A15E', burlapD: '#B27C3C', wood: '#C7894D', woodD: '#9A6331',
  green: '#3BAA5C', greenD: '#2A7F44', grass: '#C6E6A8', grassD: '#9CCB7A', robe: '#262C3D', robeD: '#151A27',
};
export const SKIN = [['#F6CFAE', '#E2AE86'], ['#D79A6C', '#B97C4F'], ['#94603F', '#774A2E'], ['#FFDDC2', '#EFBE98']];
export const HAIR = { dark: '#2B2622', brown: '#6B4226', red: '#B4532A', grey: '#B9BCC4', blond: '#E2B65A' };
export const FONTS = { hand: "'Caveat', 'Comic Sans MS', cursive", sans: "'IBM Plex Sans', Arial, sans-serif", serif: "'Source Serif 4', Georgia, serif", mono: "'IBM Plex Mono', monospace" };

const f = (n) => +(+n).toFixed(1);
const LW = 5;
// A filled shape with the cel outline; a flat fill with no outline; an outlined line.
export const shp = (d, fill, sw = LW, extra = '') => `<path d="${d}" fill="${fill}" stroke="${P.out}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
export const fl = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`;
export const ln = (d, c = P.out, sw = LW, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
export const circ = (cx, cy, r, fill, sw = LW, extra = '') => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}"${sw ? ` stroke="${P.out}" stroke-width="${sw}"` : ''}${extra}/>`;
export const rect = (x, y, w, h, fill, r = 0, sw = LW, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${fill}"${sw ? ` stroke="${P.out}" stroke-width="${sw}" stroke-linejoin="round"` : ''}${extra}/>`;
export const M = (pts, close = false) => 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + (close ? ' Z' : '');
// A smooth closed shape through points, outlined.
export const bean = (pts, fill, sw = LW) => shp(catmull(pts, true), fill, sw);
// A thick outlined limb (an arm or a leg): the outline stroke under a colour stroke.
export const limb = (pts, c, w = 17) => { const d = catmull(pts); return ln(d, P.out, w + LW * 2) + ln(d, c, w); };
// Text in the cast's fonts.
export function label(x, y, t, { size = 34, c = P.out, font = 'hand', weight = 700, anchor = 'middle', rot = 0, extra = '' } = {}) {
  const lines = String(t).split('\n');
  const tsp = lines.map((l, i) => `<tspan x="${f(x)}" dy="${i ? f(size * 1.05) : 0}">${esc(l)}</tspan>`).join('');
  return `<text x="${f(x)}" y="${f(y)}" font-family="${FONTS[font] || font}" font-size="${size}" font-weight="${weight}" fill="${c}" text-anchor="${anchor}"${rot ? ` transform="rotate(${rot} ${f(x)} ${f(y)})"` : ''}${extra}>${tsp}</text>`;
}
// A hand-wobbled line for scenery (hills, roads, ground), so the world keeps a little of the whiteboard hand.
export const hline = (pts, seed, c = P.out, sw = LW, amp = 1.6, extra = '') => ln(wobble(pts, seed, amp, 40), c, sw, extra);
// The crescent of shadow on the right side of a circle.
const crescent = (cx, cy, r, c) => {
  const a = 62 * Math.PI / 180, x1 = cx + r * Math.cos(-a), y1 = cy + r * Math.sin(-a), x2 = cx + r * Math.cos(a), y2 = cy + r * Math.sin(a);
  return fl(`M ${f(x1)} ${f(y1)} A ${r} ${r} 0 0 1 ${f(x2)} ${f(y2)} A ${f(r * 1.35)} ${f(r * 1.35)} 0 0 0 ${f(x1)} ${f(y1)} Z`, c);
};

// ---- people ----
const ARMS = {
  stand: [[[-38, -126], [-40, -92]], [[38, -126], [40, -92]]],
  carry: [[[-56, -196], [-40, -250]], [[56, -196], [40, -250]]],
  defer: [[[-60, -140], [-70, -180]], [[60, -140], [70, -180]]],
  point: [[[-38, -126], [-40, -92]], [[70, -160], [110, -170]]],
  cheer: [[[-58, -196], [-70, -244]], [[58, -196], [70, -244]]],
  hold: [[[-38, -126], [-40, -92]], [[50, -130], [70, -118]]],
  hold2: [[[-48, -130], [-62, -118]], [[48, -130], [62, -118]]],
  reach: [[[-38, -126], [-40, -92]], [[66, -140], [104, -132]]],
  fold: [[[-40, -126], [16, -122]], [[40, -126], [-16, -128]]],
  wave: [[[-38, -126], [-40, -92]], [[62, -180], [66, -232]]],
  shrug: [[[-56, -140], [-74, -160]], [[56, -140], [74, -160]]],
};
const FACES = {
  smile: (s) => ln('M -11 -196 Q 0 -185 11 -196', P.out, 4) + s.eyes,
  happy: (s) => shp('M -13 -198 Q 0 -178 13 -198 Z', '#7A2430', 3.5) + s.eyes,
  calm: (s) => ln('M -8 -193 L 8 -193', P.out, 4) + s.eyes,
  worry: (s) => ln('M -10 -189 Q 0 -198 10 -189', P.out, 4) + s.eyes + ln('M -19 -229 L -7 -224', P.out, 3.5) + ln('M 19 -229 L 7 -224', P.out, 3.5),
  strain: () => rect(-12, -199, 24, 11, P.white, 3, 3.5) + ln('M -12 -193.5 L 12 -193.5', P.out, 2.5)
    + ln('M -18 -218 L -7 -212 L -18 -207', P.out, 4) + ln('M 18 -218 L 7 -212 L 18 -207', P.out, 4) + ln('M -20 -228 L -6 -222', P.out, 3.5) + ln('M 20 -228 L 6 -222', P.out, 3.5),
  stern: (s) => ln('M -9 -193 L 9 -193', P.out, 4) + s.eyes + ln('M -19 -224 L -6 -221', P.out, 4) + ln('M 19 -224 L 6 -221', P.out, 4),
  wow: (s) => circ(0, -192, 6, '#7A2430', 3) + s.eyes,
};
function hair(style, c) {
  switch (style) {
    case 'bald': return shp('M -36 -214 Q -40 -230 -30 -236 Q -30 -224 -33 -210 Z', c, 3.5) + shp('M 36 -214 Q 40 -230 30 -236 Q 30 -224 33 -210 Z', c, 3.5);
    case 'long': return shp('M -36 -212 Q -44 -172 -40 -150 L -22 -150 Q -30 -190 -26 -220 Z', c, 4) + shp('M 36 -212 Q 44 -172 40 -150 L 22 -150 Q 30 -190 26 -220 Z', c, 4)
      + shp('M -37 -212 Q -38 -256 0 -254 Q 38 -256 37 -212 Q 26 -238 0 -236 Q -12 -232 -37 -212 Z', c, 4);
    case 'curly': return [[-28, -232], [-14, -246], [2, -250], [18, -245], [30, -231], [-34, -216], [35, -215]].map(([x, y]) => circ(x, y, 13, c, 4)).join('');
    case 'bun': return circ(0, -262, 15, c, 4) + shp('M -36 -212 Q -38 -254 0 -252 Q 38 -254 36 -212 Q 22 -236 0 -234 Q -22 -236 -36 -212 Z', c, 4);
    case 'side': return shp('M -36 -210 Q -40 -254 2 -254 Q 40 -252 36 -214 Q 30 -232 8 -236 Q 6 -224 -12 -222 Q -26 -226 -36 -210 Z', c, 4);
    default: return shp('M -36 -212 Q -38 -254 0 -252 Q 38 -254 36 -212 Q 22 -236 -2 -232 Q -24 -236 -36 -212 Z', c, 4);
  }
}
// role: 'suit' | 'sweater' | 'robe' | 'shirt'. top: the clothing colour; tie: the tie colour (suits).
export function person({ x = 0, y = 0, s = 1, flip = false, skin = 0, hair: hs = 'short', hairC = HAIR.dark, role = 'suit', top = P.navy, topD = null, tie = P.red,
  legs = P.navyD, pose = 'stand', face = 'smile', glasses = false, extra = '' } = {}) {
  const [sk, skD] = SKIN[skin % SKIN.length], dark = topD || shade(top);
  let o = '';
  // legs and shoes (a robe hides them)
  if (role !== 'robe') o += limb([[-14, -74], [-15, -40], [-15, -14]], legs, 20) + limb([[14, -74], [15, -40], [15, -14]], legs, 20);
  o += shp('M -32 -8 Q -32 -20 -14 -20 Q 2 -20 0 -6 Z', P.out, 3) + shp('M 32 -8 Q 32 -20 14 -20 Q -2 -20 0 -6 Z', P.out, 3);
  // torso
  const torso = role === 'robe' ? 'M -32 -168 Q -46 -92 -52 -14 L 52 -14 Q 46 -92 32 -168 Q 0 -180 -32 -168 Z' : 'M -32 -168 Q -37 -120 -31 -70 L 31 -70 Q 37 -120 32 -168 Q 0 -180 -32 -168 Z';
  const torsoShade = role === 'robe' ? 'M 10 -172 Q 30 -170 32 -168 Q 46 -92 52 -14 L 22 -14 Q 22 -100 10 -172 Z' : 'M 10 -172 Q 30 -170 32 -168 Q 37 -120 31 -70 L 14 -70 Q 18 -120 10 -172 Z';
  o += fl(torso, top) + fl(torsoShade, dark) + shp(torso, 'none');
  if (role === 'suit') o += fl('M -13 -173 L 13 -173 L 0 -128 Z', P.white) + shp('M -4 -164 L 4 -164 L 7 -124 L 0 -114 L -7 -124 Z', tie, 3) + ln('M -13 -173 L 0 -128 L 13 -173', P.out, 3.5) + ln('M 0 -128 L 0 -72', P.out, 3);
  if (role === 'sweater') o += shp('M -16 -174 Q 0 -156 16 -174', 'none', 4) + ln('M -24 -80 L 24 -80', P.out, 3);
  if (role === 'shirt') o += ln('M -12 -173 L 0 -160 L 12 -173', P.out, 3.5) + ln('M 0 -160 L 0 -74', P.out, 3) + circ(0, -140, 2.5, P.out, 0) + circ(0, -112, 2.5, P.out, 0);
  if (role === 'robe') o += shp('M -14 -176 L 14 -176 L 8 -156 L 0 -150 L -8 -156 Z', P.white, 3) + ln('M 0 -150 L 0 -20', P.robeD, 4);
  // arms and hands
  const [L, R] = ARMS[pose] || ARMS.stand, sleeve = role === 'robe' ? P.robe : top;
  for (const [sx, [el, hd]] of [[-30, L], [30, R]]) o += limb([[sx, -160], el, hd], sleeve, 18);
  for (const [, hd] of [L, R]) o += circ(hd[0], hd[1], 10.5, sk, 4);
  // head
  o += circ(-35, -210, 7, sk, 3.5) + circ(35, -210, 7, sk, 3.5);
  o += circ(0, -210, 34, sk, LW) + crescent(0, -210, 31, skD) + circ(-19, -198, 6, '#F29C8B', 0, ' opacity=".45"') + circ(19, -198, 6, '#F29C8B', 0, ' opacity=".45"');
  o += hair(hs, hairC);
  const eyes = circ(-12, -214, 4.6, P.out, 0) + circ(12, -214, 4.6, P.out, 0) + circ(-10.6, -215.6, 1.4, P.white, 0) + circ(13.4, -215.6, 1.4, P.white, 0);
  o += (FACES[face] || FACES.smile)({ eyes });
  if (glasses) o += circ(-12, -214, 11, 'none', 3.5) + circ(12, -214, 11, 'none', 3.5) + ln('M -1 -215 L 1 -215', P.out, 3);
  o += extra;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})">${o}</g>`;
}
// A hand position for a pose, in scene coordinates (to put props in hands).
export const handAt = (pose, side, { x = 0, y = 0, s = 1, flip = false } = {}) => { const [hx, hy] = (ARMS[pose] || ARMS.stand)[side === 'L' ? 0 : 1][1]; return [x + (flip ? -hx : hx) * s, y + hy * s]; };
// A darker tone of a hex colour.
export function shade(hex, k = 0.78) { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k)); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); }

// Named people, so the same person looks the same everywhere in a piece.
export const CAST = {
  stockholder: { role: 'sweater', top: P.teal, legs: '#3A4660', skin: 3, hair: 'curly', hairC: HAIR.brown },
  director1: { role: 'suit', top: P.navy, tie: P.red, skin: 0, hair: 'short', hairC: HAIR.dark },
  director2: { role: 'suit', top: '#4B3F6B', tie: P.gold, skin: 2, hair: 'bun', hairC: HAIR.dark, legs: '#2D2643' },
  director3: { role: 'suit', top: '#3E5A4E', tie: P.blue, skin: 1, hair: 'side', hairC: HAIR.red, legs: '#26372F', glasses: true },
  controller: { role: 'suit', top: '#5B4636', tie: P.gold, skin: 0, hair: 'side', hairC: HAIR.grey, legs: '#3A2D22' },
  judge: { role: 'robe', top: P.robe, skin: 1, hair: 'bald', hairC: HAIR.grey, glasses: true },
};
export const who = (name, o = {}) => person({ ...CAST[name], ...o });

// ---- props (each one's (x, y) is its bottom centre unless noted) ----
export function sack(x, y, s = 1, text = 'BURDEN\nOF PROOF') {
  const g = `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">`
    + fl('M -78 -10 Q -96 -70 -54 -112 Q -30 -126 -20 -128 L 20 -128 Q 30 -126 54 -112 Q 96 -70 78 -10 Q 0 6 -78 -10 Z', P.burlap)
    + fl('M 30 -122 Q 92 -80 78 -10 Q 50 -4 34 -4 Q 66 -64 30 -122 Z', P.burlapD)
    + shp('M -78 -10 Q -96 -70 -54 -112 Q -30 -126 -20 -128 L 20 -128 Q 30 -126 54 -112 Q 96 -70 78 -10 Q 0 6 -78 -10 Z', 'none')
    + shp('M -22 -128 Q -30 -150 -40 -160 Q -10 -150 0 -146 Q 10 -150 40 -160 Q 30 -150 22 -128 Z', P.burlap, 4)
    + ln('M -26 -130 Q 0 -122 26 -130', P.woodD, 6) + ln('M -48 -40 L -40 -34 M 50 -84 L 58 -76', P.burlapD, 3)
    + label(0, -72, text, { size: 25, font: 'mono', weight: 700, c: P.out, extra: ' letter-spacing="1"' })
    + '</g>';
  return g;
}
export function gavel(x, y, s = 1, rot = -30) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})">${rect(-6, -10, 12, 90, P.wood, 6, 4)}${rect(-38, -34, 76, 30, P.woodD, 8, 4)}${rect(-44, -36, 10, 34, P.gold, 3, 3.5)}${rect(34, -36, 10, 34, P.gold, 3, 3.5)}</g>`;
}
export function key(x, y, s = 1, c = P.gold, rot = 0) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})">${circ(-46, 0, 26, c, 4.5)}${circ(-46, 0, 9, P.paper, 4)}${shp('M -22 -8 L 54 -8 L 54 8 L 44 8 L 44 22 L 34 22 L 34 8 L 22 8 L 22 18 L 12 18 L 12 8 L -22 8 Z', c, 4.5)}</g>`;
}
export function padlock(x, y, s = 1, c = P.red, open = false) {
  const shackle = `<g${open ? ' transform="translate(34 -26) rotate(28)"' : ''}>${ln('M -38 -70 L -38 -110 Q -38 -150 0 -150 Q 38 -150 38 -110 L 38 -70', P.out, 26)}${ln('M -38 -70 L -38 -110 Q -38 -150 0 -150 Q 38 -150 38 -110 L 38 -70', P.grey, 14)}</g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${shackle}${rect(-64, -84, 128, 96, c, 16)}${fl('M 30 -80 L 60 -80 Q 62 -80 62 -70 L 62 2 Q 62 8 56 8 L 30 8 Z', shade(c, 0.82))}${rect(-64, -84, 128, 96, 'none', 16)}${circ(0, -42, 12, P.out, 0)}${shp('M -6 -38 L 6 -38 L 4 -12 L -4 -12 Z', P.out, 0)}</g>`;
}
export function magnifier(x, y, s = 1, rot = -35) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})">${rect(-11, 58, 22, 92, P.woodD, 9, 4.5)}${rect(-8, 44, 16, 20, P.grey, 3, 4)}${circ(0, 0, 54, 'rgba(220,236,255,.55)', 9)}${circ(0, 0, 54, 'none', 3, ' stroke="#fff" stroke-opacity=".6" transform="scale(.82)"')}${ln('M -26 -22 Q -14 -36 4 -38', P.white, 6, ' opacity=".9"')}</g>`;
}
export function coin(x, y, s = 1) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${fl('M -30 -6 L -30 6 Q 0 20 30 6 L 30 -6 Z', P.goldD)}${shp('M -30 -6 L -30 6 Q 0 20 30 6 L 30 -6', 'none', 4)}<ellipse cx="0" cy="-6" rx="30" ry="11" fill="${P.gold}" stroke="${P.out}" stroke-width="4"/></g>`;
}
export const coins = (x, y, n, s = 1) => Array.from({ length: n }, (_, i) => coin(x + ((i * 7) % 5 - 2) * s, y - i * 13 * s, s)).join('');
export function paper(x, y, s = 1, rot = 0, lines = 4, c = P.white) {
  let o = shp('M -40 -100 L 26 -100 L 40 -86 L 40 0 L -40 0 Z', c, 4) + shp('M 26 -100 L 26 -86 L 40 -86', P.stone, 3.5);
  for (let i = 0; i < lines; i++) o += ln(`M -28 ${-76 + i * 16} L ${i === lines - 1 ? 2 : 26} ${-76 + i * 16}`, P.grey, 4);
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})">${o}</g>`;
}
export function paperStack(x, y, n, s = 1) {
  let o = '';
  for (let i = 0; i < n; i++) o += `<g transform="translate(${f(x + ((i * 5) % 9 - 4) * s)} ${f(y - i * 9 * s)}) scale(${s})">${shp('M -50 -9 L 50 -9 L 50 0 L -50 0 Z', i % 3 === 2 ? P.goldSoft : P.white, 3.5)}</g>`;
  return o;
}
export function calendar(x, y, s = 1, top = 'MONTH', big = '1', c = P.red) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${rect(-60, -130, 120, 130, P.white, 12)}${fl('M -57 -127 L 57 -127 L 57 -94 L -57 -94 Z', c)}${rect(-60, -130, 120, 130, 'none', 12)}${ln('M -60 -94 L 60 -94', P.out, 4)}${ln('M -30 -142 L -30 -118 M 30 -142 L 30 -118', P.out, 8)}${label(0, -103, top, { size: 18, font: 'mono', c: P.white })}${label(0, -22, big, { size: 64, font: 'serif', extra: ' data-count-host="1"' })}</g>`;
}
export function door(x, y, s = 1, sign = '', c = P.blue) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${rect(-56, -190, 112, 190, P.out, 6, 0)}${fl('M -50 -184 L 50 -184 L 50 0 L -50 0 Z', '#FFF3C4')}${rect(-62, -196, 124, 196, 'none', 6)}${sign ? rect(-74, -250, 148, 44, c, 8, 4) + label(0, -219, sign, { size: 22, font: 'mono', c: P.white, weight: 700 }) : ''}</g>`;
}
// A door panel on its own (to swing open with a scaleX animation around its hinge at x - 50).
export const doorPanel = (x, y, s = 1, c = P.blue) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${rect(-50, -184, 100, 184, c, 3, 4.5)}${rect(-38, -168, 76, 70, shade(c, 0.86), 4, 3)}${rect(-38, -86, 76, 70, shade(c, 0.86), 4, 3)}${circ(36, -92, 6, P.gold, 3)}</g>`;
export function flag(x, y, s = 1, text = '', c = P.red, h = 230) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${ln(`M 0 0 L 0 ${-h}`, P.out, 9)}${shp(`M 4 ${-h} L 150 ${-h + 14} Q 128 ${-h + 40} 150 ${-h + 70} L 4 ${-h + 70} Z`, c, 4.5)}${label(70, -h + 46, text, { size: 24, font: 'mono', c: P.white, weight: 700 })}${circ(0, -h - 6, 9, P.gold, 4)}</g>`;
}
export function bubble(x, y, text, { w = 220, h = 90, tail = 'down', c = P.white, size = 38, tx = null } = {}) {
  const t = tail === 'down' ? `M ${f(x - 20)} ${f(y + h / 2 - 3)} L ${f(x - 34)} ${f(y + h / 2 + 34)} L ${f(x + 12)} ${f(y + h / 2 - 3)}` : tail === 'left' ? `M ${f(x - w / 2 + 3)} ${f(y - 14)} L ${f(x - w / 2 - 34)} ${f(y + 10)} L ${f(x - w / 2 + 3)} ${f(y + 14)}` : `M ${f(x + w / 2 - 3)} ${f(y - 14)} L ${f(x + w / 2 + 34)} ${f(y + 10)} L ${f(x + w / 2 - 3)} ${f(y + 14)}`;
  return rect(x - w / 2, y - h / 2, w, h, c, h / 2.4) + shp(t, c) + fl(tail === 'down' ? `M ${f(x - 24)} ${f(y + h / 2 - 8)} L ${f(x + 16)} ${f(y + h / 2 - 8)} L ${f(x + 16)} ${f(y + h / 2 + 2)} L ${f(x - 24)} ${f(y + h / 2 + 2)} Z` : `M ${f(x - w / 2 + 1)} ${f(y - 10)} L ${f(x - w / 2 + 10)} ${f(y - 10)} L ${f(x - w / 2 + 10)} ${f(y + 10)} L ${f(x - w / 2 + 1)} ${f(y + 10)} Z`, c, tail === 'right' ? ` transform="translate(${f(w - 11)} 0)"` : '')
    + label(tx ?? x, y + size * 0.34, text, { size });
}
export function table(x, y, w, s = 1, c = P.wood) {
  return rect(x - w / 2, y, w, 26 * s, c, 8) + fl(M([[x - w / 2 + 8, y + 26 * s], [x + w / 2 - 8, y + 26 * s], [x + w / 2 - 20, y + 90 * s], [x - w / 2 + 20, y + 90 * s]], true), shade(c, 0.85)) + ln(M([[x - w / 2 + 8, y + 26 * s], [x - w / 2 + 20, y + 90 * s], [x + w / 2 - 20, y + 90 * s], [x + w / 2 - 8, y + 26 * s]]), P.out, LW);
}
// A classical building (a court): pediment, columns, steps. (x, y) bottom centre, w its width.
export function court(x, y, w = 260, c = P.stone, text = '') {
  const h = w * 0.62, cols = 5, top = y - h;
  let o = rect(x - w / 2, y - 22, w, 22, shade(c, 0.9), 3) + rect(x - w / 2 + 14, y - 40, w - 28, 18, c, 3);
  for (let i = 0; i < cols; i++) { const cx = x - w / 2 + 34 + i * ((w - 68) / (cols - 1)); o += rect(cx - 11, top + 52, 22, h - 92, c, 2, 4) + ln(`M ${f(cx)} ${f(top + 60)} L ${f(cx)} ${f(y - 46)}`, shade(c, 0.85), 3); }
  o += rect(x - w / 2 + 6, top + 38, w - 12, 18, c, 3) + shp(M([[x - w / 2 - 6, top + 40], [x, top - 26], [x + w / 2 + 6, top + 40]], true), c);
  if (text) o += label(x, top + 26, text, { size: Math.min(26, w / 10), font: 'mono', weight: 700 });
  return o;
}
export function moneyBag(x, y, s = 1, text = '$') {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${shp('M -64 -6 Q -86 -70 -30 -104 L 30 -104 Q 86 -70 64 -6 Q 0 8 -64 -6 Z', P.green)}${fl('M 26 -100 Q 84 -66 64 -6 Q 46 -2 34 -2 Q 62 -56 26 -100 Z', P.greenD)}${shp('M -64 -6 Q -86 -70 -30 -104 L 30 -104 Q 86 -70 64 -6 Q 0 8 -64 -6 Z', 'none')}${shp('M -30 -104 L -42 -132 L 0 -118 L 42 -132 L 30 -104 Z', P.green, 4)}${ln('M -30 -106 L 30 -106', P.gold, 7)}${label(0, -38, text, { size: 40, font: 'serif', c: P.white })}</g>`;
}
export function umbrella(x, y, s = 1, c = P.blue, text = '') {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${ln('M 0 -150 L 0 -10 Q 0 6 -16 6 Q -28 6 -28 -6', P.out, 7)}${shp('M -120 -140 Q -120 -230 0 -232 Q 120 -230 120 -140 Q 100 -156 80 -140 Q 60 -156 40 -140 Q 20 -156 0 -140 Q -20 -156 -40 -140 Q -60 -156 -80 -140 Q -100 -156 -120 -140 Z', c)}${ln('M 0 -232 Q -40 -190 -40 -140 M 0 -232 Q 40 -190 40 -140', P.out, 3.5)}${text ? label(0, -170, text, { size: 24, font: 'mono', c: P.white, weight: 700 }) : ''}</g>`;
}
export function stampMark(x, y, text, c = P.red, rot = -8, size = 34) {
  const w = text.length * size * 0.64 + 44, h = size + 30;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">${rect(-w / 2, -h / 2, w, h, 'rgba(255,255,255,.75)', 8, 0)}${rect(-w / 2, -h / 2, w, h, 'none', 8, 0, ` stroke="${c}" stroke-width="6"`)}${rect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 'none', 5, 0, ` stroke="${c}" stroke-width="2.5"`)}${label(0, size * 0.36, text, { size, font: 'mono', c, weight: 700, extra: ' letter-spacing="2"' })}</g>`;
}
export function tag(x, y, s = 1, text = '$', c = P.gold) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${shp('M -60 -30 L 30 -30 L 64 0 L 30 30 L -60 30 Z', c)}${circ(34, 0, 7, P.paper, 3.5)}${label(-14, 11, text, { size: 30, font: 'serif', c: P.out })}</g>`;
}
export function handshake(x, y, s = 1) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${limb([[-110, 10], [-60, 0], [-22, -4]], P.navy, 26)}${limb([[110, 10], [60, 0], [22, -4]], P.teal, 26)}${bean([[-30, -18], [2, -26], [30, -16], [28, 8], [-4, 16], [-30, 8]], SKIN[0][0])}${ln('M -10 -18 Q 0 -4 -6 10 M 4 -20 Q 14 -6 8 10', P.out, 3.5)}</g>`;
}
export function star(x, y, r = 16, c = P.gold) {
  const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
  return shp(M(pts, true), c, 3.5);
}
export const sparkle = (x, y, r = 18, c = P.gold) => shp(`M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z`, c, 3);
export function drop(x, y, s = 1) { return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${shp('M 0 -16 Q 10 -2 8 6 Q 4 14 0 14 Q -4 14 -8 6 Q -10 -2 0 -16 Z', '#8FD3FF', 3)}</g>`; }
export function cloudShape(x, y, s = 1, c = P.white) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${bean([[-90, 10], [-80, -24], [-44, -36], [-18, -60], [24, -56], [48, -34], [86, -28], [96, 6], [60, 20], [-40, 22]], c, 4)}</g>`;
}
export function heart(x, y, s = 1, c = P.red) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${shp('M 0 26 Q -44 -4 -36 -26 Q -26 -46 0 -28 Q 26 -46 36 -26 Q 44 -4 0 26 Z', c)}${ln('M -22 -24 Q -28 -16 -24 -8', P.white, 4, ' opacity=".7"')}</g>`;
}
export function book(x, y, s = 1, c = P.blue) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${shp('M -60 -6 L -60 -76 Q -30 -90 0 -76 Q 30 -90 60 -76 L 60 -6 Q 30 -20 0 -6 Q -30 -20 -60 -6 Z', P.white)}${ln('M 0 -76 L 0 -6', P.out, 4)}${ln('M -46 -64 Q -26 -72 -10 -64 M -46 -48 Q -26 -56 -10 -48 M 10 -64 Q 26 -72 46 -64 M 10 -48 Q 26 -56 46 -48', P.grey, 3.5)}${shp('M -60 -6 Q -30 -20 0 -6 Q 30 -20 60 -6 L 60 4 Q 30 -10 0 4 Q -30 -10 -60 4 Z', c, 4)}</g>`;
}
export function building(x, y, s = 1, c = P.blue, text = '') {
  let o = rect(-60, -150, 120, 150, c, 4) + shp('M -70 -150 L 0 -196 L 70 -150 Z', shade(c, 0.85));
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) o += rect(-44 + q * 32, -132 + r * 34, 20, 22, P.goldSoft, 3, 3);
  o += rect(-14, -40, 28, 40, P.out, 3, 0);
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${o}${text ? label(0, 34, text, { size: 30 }) : ''}</g>`;
}
export function seatSign(x, y, text, c = P.gold) {
  const w = text.length * 15 + 40;
  return rect(x - w / 2, y - 22, w, 44, c, 8, 4) + label(x, y + 8, text, { size: 22, font: 'mono', weight: 700, c: P.out });
}
