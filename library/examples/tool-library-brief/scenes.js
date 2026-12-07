// "A tool library for our street", as a PROJECT BRIEF. Look: a workshop SHADOW BOARD. A white pegboard with a dot grid, every tool
// with its painted outline (safety yellow), the tools in tool red and slate, slate-blue ink, one dark slate block. The one
// device carried through is the board itself: the empty outlines are the plan, the full board is "done", a tool leaves its
// outline and comes back along the four steps, the board is divided into four zones for four roles, the starter tools wait
// as outlines, the board fills week by week, and a risk is a tag hung on a tool.
import { mv, drawOn, loop, svg } from '../../kit/scene.js';
import { box, dot, path as P, uid } from '../../kit/media.js';

export const INK = '#2B3A4A', SLATE = '#6F8091', SLATED = '#566574', YEL = '#FFD21F', YELD = '#C79A00', RED = '#D6342B', REDD = '#A32119';
export const DOT = '#C5CCD4', DARK = '#26323F', PALE = '#EEF1F3', SKIN = '#F0C8A0', WHITE = '#FFFFFF';
const FONT = "'Barlow Condensed','Arial Narrow',sans-serif", BODY = "'Barlow',system-ui,sans-serif";
const f = (n) => +(+n).toFixed(2);

const T = (x, y, s, o = {}) => { const { size = 34, fill = INK, anchor = 'middle', weight = 800, font = FONT, ls = 0.6, halo = false } = o; return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${ls}"${halo ? ' stroke="#fff" stroke-width="9" paint-order="stroke" stroke-linejoin="round"' : ''}>${s}</text>`; };
const G = (x, y, inner, s = 1, r = 0) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${r}) scale(${s})">${inner}</g>`;
const fadeIn = (g, a, b) => mv(g, a, b, { o: 0 }, {});
const fadeOut = (g, a, b) => mv(g, a, b, {}, { o: 0 });
const rise = (g, a, b, dy = 34) => mv(g, a, b, { y: dy, o: 0 }, {});
const pop = (g, a, b, c) => mv(g, a, b, { s: 0.4, o: 0 }, {}, { origin: c ? [c[0], c[1]] : '50% 50%' });
const win = (k, n, a0 = 0.04, a1 = 0.96, len = 0.3) => { const step = (a1 - a0 - len) / Math.max(1, n - 1); const a = a0 + k * step; return [f(a), f(a + len)]; };

// ---------- the tools: a silhouette (also the painted outline) and a few detail strokes ----------
const TL = {
  drill: { w: 110, h: 90, c: RED, d: 'M22 8H82Q98 8 98 24V38H22Z M48 38L58 82H80L74 38Z M12 15H22V31H12Z M0 21H12V25H0Z', det: 'M64 18H86 M64 26H86 M52 56H70' },
  ladder: { w: 70, h: 110, c: SLATE, d: 'M10 0H22V110H10Z M48 0H60V110H48Z M22 14H48V24H22Z M22 40H48V50H22Z M22 66H48V76H22Z M22 92H48V102H22Z', det: '' },
  hedge: { w: 120, h: 80, c: RED, d: 'M0 30H78V50L72 60L66 50L60 60L54 50L48 60L42 50L36 60L30 50L24 60L18 50L12 60L6 50L0 60Z M78 20H110Q120 20 120 32V46Q120 56 110 56H78Z', det: 'M92 20V56 M8 38H70' },
  washer: { w: 120, h: 100, c: RED, d: 'M14 22H64Q80 22 80 36V46H52L46 70H30L36 46H14Z M80 29H118V37H80Z', det: 'M20 46Q-4 70 20 90Q44 104 42 76 M52 46L58 58', hose: true },
  steamer: { w: 110, h: 100, c: SLATE, d: 'M4 52H84V66H4Z M12 52V28Q12 10 44 10Q76 10 76 28V52Z M32 10Q44 -4 56 10Z', det: 'M76 40Q108 40 108 68Q108 92 80 92 M24 60H64', hose: true },
  clamps: { w: 100, h: 100, c: SLATE, d: 'M8 4H28V96H8Z M8 78H92V96H8Z M8 4H46V22H8Z M60 52H80V78H60Z', det: 'M70 52V30 M58 30H82' },
  tile: { w: 120, h: 70, c: SLATE, d: 'M0 44H120V58H0Z M10 58H24V70H10Z M96 58H110V70H96Z M8 28H112V36H8Z M54 6H66V36H54Z M42 0H78V12H42Z', det: 'M20 36V44 M100 36V44' },
  sewing: { w: 110, h: 100, c: RED, d: 'M6 86H104V98H6Z M66 34H92V86H66Z M8 14H84Q102 14 102 34V44H8Z M14 44H22V70H14Z', det: 'M26 26H70 M80 26H92' },
  hammer: { w: 90, h: 110, c: SLATE, d: 'M0 6H70V30H0Z M70 10L90 2V34L70 26Z M26 30H46V110H26Z', det: 'M30 60H42 M30 76H42' },
  saw: { w: 110, h: 70, c: SLATE, d: 'M0 34H90L110 70H0Z M70 8H100Q108 8 108 18V34H70Z', det: 'M20 46L28 56 M40 46L48 56 M60 46L68 56' },
  spanner: { w: 50, h: 110, c: RED, d: 'M10 0H22V16H28V0H40V24Q40 34 32 38V110H18V38Q10 34 10 24Z', det: 'M25 70V94' },
};
// one tool, centred on (cx, cy). mode 'out' = the painted outline (yellow silhouette); 'full' = the tool itself (its outline peeks out behind it)
function tool(k, cx, cy, s = 1, mode = 'full', o = {}) {
  const t = TL[k], tr = `translate(${f(cx - (t.w * s) / 2)} ${f(cy - (t.h * s) / 2)}) scale(${s})`, w = (n) => f(n / s);
  if (mode === 'out') return `<g transform="${tr}"><path d="${t.d}" fill="${YEL}" stroke="${INK}" stroke-width="${w(3)}" stroke-linejoin="round" opacity=".95"/>${t.det && t.hose ? `<path d="${t.det.split(' M')[0]}" fill="none" stroke="${YELD}" stroke-width="${w(5)}" stroke-linecap="round"/>` : ''}</g>`;
  const halo = o.halo ? `<path d="${t.d}" fill="#fff" stroke="#fff" stroke-width="${w(11)}" stroke-linejoin="round"/>` : '';
  const hose = t.hose ? `<path d="${t.det.split(' M')[0].replace(/^M/, 'M')}" fill="none" stroke="${INK}" stroke-width="${w(5)}" stroke-linecap="round"/>` : '';
  const det = t.det ? t.det.split(' M').slice(t.hose ? 1 : 0).map((d, i) => `<path d="${(i || t.hose ? 'M' : '') + d}" fill="none" stroke="${o.detail || '#fff'}" stroke-width="${w(3.2)}" stroke-linecap="round" opacity=".9"/>`).join('') : '';
  return `<g transform="${tr}">${halo}${o.shadow === false ? '' : `<path d="${t.d}" transform="translate(${w(6)} ${w(6)})" fill="${YEL}" opacity=".95"/>`}${hose}<path d="${t.d}" fill="${o.fill || t.c}" stroke="${INK}" stroke-width="${w(3)}" stroke-linejoin="round"/>${det}</g>`;
}
const hook = (cx, cy, s, k) => dot(cx, cy - (TL[k].h * s) / 2 - 8, 5, { fill: SLATED });

// the board: a white pegboard panel with its dot grid
function board(x, y, w, h) {
  const id = uid('pg');
  return `<defs><pattern id="${id}" width="30" height="30" patternUnits="userSpaceOnUse" x="${x}" y="${y}"><circle cx="15" cy="15" r="3.2" fill="${DOT}"/></pattern></defs>` + box(x, y, w, h, { fill: WHITE, stroke: INK, sw: 5, r: 16 }) + box(x + 7, y + 7, w - 14, h - 14, { fill: `url(#${id})`, r: 11 });
}
// a person in a hi-vis vest, feet at (x, y)
function person(x, y, s = 1, o = {}) {
  const { vest = YEL, hat = null, arms = 'M-26 -92L-46 -60 M26 -92L46 -60' } = o;
  return G(x, y, P('M-12 0V-46 M12 0V-46', { stroke: INK, sw: 8 }) + P(arms, { stroke: INK, sw: 8 }) + box(-27, -112, 54, 70, { fill: vest, stroke: INK, sw: 4, r: 12 }) + box(-27, -86, 54, 9, { fill: '#fff', extra: ' opacity=".85"' }) + dot(0, -136, 22, { fill: SKIN, stroke: INK, sw: 4 }) + (hat ? P('M-26 -142Q0 -178 26 -142Z', { fill: hat, stroke: INK, sw: 4 }) : ''), s);
}
const house = (x, y, w, h, c = WHITE) => box(x, y, w, h, { fill: c, stroke: INK, sw: 4, r: 4 }) + P(`M${x - 10} ${y + 2} L${x + w / 2} ${y - h * 0.5} L${x + w + 10} ${y + 2} Z`, { fill: RED, stroke: INK, sw: 4 }) + box(x + w / 2 - 12, y + h - 38, 24, 38, { fill: YEL, stroke: INK, sw: 3, r: 3 });

// the 12 slots of the big board
const COLS = [138, 366, 594, 822], ROWS = [172, 322, 472];
const BIG = ['drill', 'ladder', 'hedge', 'washer', 'steamer', 'clamps', 'tile', 'sewing', 'hammer', 'saw', 'spanner', 'clamps'];
const slot = (i) => [COLS[i % 4], ROWS[Math.floor(i / 4)]];
const BS = [1.0, 1.0, 0.95, 0.95, 1.0, 1.0, 1.0, 1.0, 0.95, 1.0, 1.0, 0.8];
const sign = (a, b) => rise(box(330, 6, 300, 54, { fill: YEL, stroke: INK, sw: 4, r: 8 }) + T(480, 46, 'TOOL LIBRARY', { size: 40, ls: 3 }) + P('M380 6V-2 M580 6V-2', { stroke: INK, sw: 4 }), a, b, -30);

// ---------- hero: the empty board, every outline painted on ----------
export function hero() {
  let s = board(24, 70, 912, 500) + sign(0.0, 0.14);
  BIG.forEach((k, i) => { const [cx, cy] = slot(i), w = win(i, 12, 0.06, 0.98, 0.16); s += mv(tool(k, cx, cy, BS[i], 'out'), w[0], w[1], { s: 0.55, o: 0 }, {}, { origin: [cx, cy] }); });
  return svg(960, 590, s.replace(/translate\(0 0\)/g, ''), 'A pegboard with a painted outline for every tool, still empty');
}

// ---------- 1 what done looks like: the tools hang in their outlines ----------
export function done() {
  let s = board(24, 70, 912, 500) + sign(0, 0.01);
  BIG.forEach((k, i) => {
    const [cx, cy] = slot(i), w = win(i, 12, 0.04, 0.96, 0.2);
    s += tool(k, cx, cy, BS[i], 'out');
    s += mv(loop(hook(cx, cy, BS[i], k) + G(-4, -4, tool(k, cx, cy, BS[i], 'full', { shadow: false })), i % 3 === 0 ? 'sway' : 'bob', { origin: [cx, cy - 50], delay: (i % 4) * 0.4 }), w[0], w[1], { y: -70, o: 0 }, {});
  });
  return svg(960, 590, s, 'The finished board: every tool hanging in its painted outline');
}

// ---------- 2 why it matters: one drill each, or one shared ----------
export function why() {
  let s = '';
  const xs = [50, 150, 250, 350];
  // alone: four houses, each with its own drill, asleep
  let a = '';
  xs.forEach((x, i) => { a += house(x, 160, 84, 70); a += tool('drill', x + 42, 305, 0.62, 'full', { shadow: false }) + loop(T(x + 82, 270, 'z', { size: 38, fill: SLATE }) + T(x + 100, 246, 'z', { size: 30, fill: SLATE }), 'bob', { delay: i * 0.35 }); });
  a += T(240, 392, 'Everyone buys their own', { size: 36 });
  s += rise(a, 0.02, 0.36, 24);
  s += mv(P('M446 220H520', { stroke: INK, sw: 6 }) + P('M504 202L524 220L504 238Z', { fill: INK, stroke: INK, sw: 3 }), 0.42, 0.55, { x: -20, o: 0 }, {});
  // shared: the same four houses, one board between them
  let b = '';
  xs.forEach((x) => { b += house(x + 490, 160, 84, 70); });
  b += board(690, 262, 220, 110) + tool('drill', 800, 320, 0.8, 'full') + T(740, 420, 'Everyone shares one', { size: 36 });
  s += rise(b, 0.5, 0.7, 24);
  let ln = '';
  xs.forEach((x, i) => { ln += P(`M${x + 532} 230 Q${x + 532} 262 ${i < 2 ? 730 : 870} 262`, { stroke: RED, sw: 4, extra: ' stroke-dasharray="8 7"' }); });
  s += drawOn(ln, 0.68, 0.86);
  s += pop(person(600, 372, 0.5, { vest: YEL }) + person(654, 372, 0.5, { vest: '#FF8A5B' }), 0.84, 0.98, [627, 372]);
  return svg(960, 450, s, 'Four houses each owning a drill that sits unused, then the same four sharing one drill');
}

// ---------- 3 how it works: a tool leaves its outline and comes back, four steps ----------
export function how() {
  let s = board(20, 40, 210, 560);
  s += tool('drill', 125, 150, 0.8, 'out') + tool('hammer', 125, 310, 0.8, 'full', { shadow: true }) + tool('saw', 125, 450, 0.8, 'full', { shadow: true });
  // the booking tag on the drill's outline
  s += mv(fadeOut(box(78, 188, 94, 38, { fill: YEL, stroke: INK, sw: 3, r: 6 }) + P('M92 202H156M92 214H138', { stroke: INK, sw: 3 }), 0.9, 0.95), 0.14, 0.24, { y: -16, o: 0 }, {});
  // the track
  const legs = [['M240 150H610', 0.26, 0.5], ['M700 232V350', 0.52, 0.74], ['M640 430H500', 0.76, 0.86], ['M350 410L215 220', 0.86, 0.98]];
  legs.forEach((l) => { s += drawOn(P(l[0], { stroke: SLATED, sw: 5, extra: ' stroke-linecap="round"' }), l[1] - 0.02, l[2] - 0.04); });
  // 1 Book: the sheet with a name and dates
  s += rise(box(360, 80, 122, 152, { fill: WHITE, stroke: INK, sw: 4, r: 8 }) + box(396, 68, 50, 24, { fill: YEL, stroke: INK, sw: 3, r: 6 }) + P('M376 118H466M376 142H466M376 166H430', { stroke: SLATE, sw: 3 }) + box(376, 186, 40, 26, { fill: PALE, stroke: INK, sw: 2, r: 4 }) + box(424, 186, 40, 26, { fill: PALE, stroke: INK, sw: 2, r: 4 }), 0.02, 0.12, 20);
  s += drawOn(P('M378 130q10-14 20 0t20 0t22 -4', { stroke: RED, sw: 4 }), 0.1, 0.22);
  s += pop(T(420, 272, 'Book', { size: 42, halo: true }), 0.04, 0.12) + pop(badge(334, 90, 1), 0.02, 0.1);
  // 2 Collect: the shed with its code lock
  s += rise(box(636, 112, 130, 104, { fill: WHITE, stroke: INK, sw: 4 }) + P('M622 114L701 66L780 114Z', { fill: RED, stroke: INK, sw: 4 }) + box(668, 140, 66, 76, { fill: '#E4E9ED', stroke: INK, sw: 3 }), 0.26, 0.34, 20);
  s += mv(box(668, 140, 66, 76, { fill: YEL, stroke: INK, sw: 3 }) + dot(724, 180, 4, { fill: INK }), 0.38, 0.5, {}, { sx: 0.18 }, { origin: [668, 178] });
  s += fadeIn(box(780, 140, 36, 56, { fill: INK, r: 5 }) + [0, 1, 2].map((r) => [0, 1].map((c) => dot(789 + c * 18, 152 + r * 16, 4, { fill: YEL })).join('')).join(''), 0.3, 0.38);
  s += pop(T(700, 272, 'Collect', { size: 42, halo: true }), 0.28, 0.36) + pop(badge(630, 90, 2), 0.26, 0.34);
  // 3 Use: a house and seven days
  s += rise(house(636, 356, 130, 90), 0.52, 0.6, 20);
  for (let i = 0; i < 7; i++) { const w = [0.56 + i * 0.025, 0.6 + i * 0.025]; s += pop(box(610 + i * 26, 484, 22, 24, { fill: YEL, stroke: INK, sw: 2.5, r: 3 }), w[0], w[1]); }
  s += pop(T(700, 548, 'Use', { size: 42 }) + T(700, 580, 'up to 7 days', { size: 28, weight: 700, font: BODY, ls: 0 }), 0.54, 0.62) + pop(badge(626, 346, 3), 0.52, 0.6);
  // 4 Return: the bench, a brush and a tick on the sheet
  s += rise(box(340, 410, 170, 18, { fill: SLATE, stroke: INK, sw: 4, r: 4 }) + P('M356 428V482M494 428V482', { stroke: INK, sw: 6 }) + loop(P('M380 396l36 -26M416 370l-6 -8', { stroke: INK, sw: 6 }) + box(372, 394, 30, 12, { fill: YEL, stroke: INK, sw: 3, r: 3 }), 'sway', { origin: [416, 370] }), 0.76, 0.84, 20);
  s += drawOn(P('M450 372l12 14l26 -32', { stroke: RED, sw: 7 }), 0.88, 0.98) + fadeIn(box(436, 338, 66, 56, { fill: WHITE, stroke: INK, sw: 3, r: 6 }), 0.86, 0.9);
  s += pop(T(420, 548, 'Return', { size: 42, halo: true }), 0.78, 0.86) + pop(badge(334, 400, 4), 0.76, 0.84);
  // the drill itself: leaves its outline, goes to the shed, the house, the bench, and back on its hook
  const D = (cx, cy) => tool('drill', cx, cy, 0.66, 'full', { halo: true });
  const at = (p) => p;
  const L1 = mv(D(125, 150), 0.26, 0.5, {}, { x: 575, y: 0 });
  const L2 = mv(D(700, 150), 0.52, 0.74, {}, { x: 0, y: 280 });
  const L3 = mv(D(700, 430), 0.76, 0.86, {}, { x: -280, y: 0 });
  const L4 = mv(D(420, 430), 0.86, 0.98, {}, { x: -295, y: -280 });
  s += fadeOut(L1, 0.5, 0.51) + fadeIn(fadeOut(L2, 0.74, 0.75), 0.51, 0.52) + fadeIn(fadeOut(L3, 0.86, 0.87), 0.75, 0.76) + fadeIn(L4, 0.86, 0.87);
  return svg(960, 620, s + at(''), 'A drill leaves its painted outline on the board, goes to the shed, to a house for up to seven days, to the cleaning bench, and back to its hook');
}
const badge = (x, y, n) => dot(x, y, 22, { fill: YEL, stroke: INK, sw: 4 }) + T(x, y + 10, String(n), { size: 30 });

// ---------- 4 who does what: the board in four zones ----------
export function who() {
  let s = board(20, 20, 920, 600);
  const Z = [[40, 40, 'Coordinator', YEL], [490, 40, 'Shed keeper', '#FF8A5B'], [40, 330, 'Treasurer', '#8FB8D6'], [490, 330, 'Every member', RED]];
  Z.forEach(([x, y, name, col], k) => {
    const w = win(k, 4, 0.03, 0.97, 0.3);
    let z = box(x, y, 430, 270, { fill: 'rgba(255,255,255,.88)', stroke: INK, sw: 4, r: 12 }) + box(x, y, 430, 54, { fill: col, stroke: INK, sw: 4, r: 12 }) + box(x, y + 40, 430, 14, { fill: col, stroke: INK, sw: 0 }) + T(x + 215, y + 40, name.toUpperCase(), { size: 38, ls: 2, fill: col === RED ? '#fff' : INK });
    s += mv(z, w[0], w[1] - 0.12, { y: 26, o: 0 }, {});
    const fig = k === 0 ? person(x + 100, y + 250, 1.0, { vest: YEL, arms: 'M-26 -92L-50 -70L-30 -50 M26 -92L56 -78' }) : k === 1 ? person(x + 100, y + 250, 1.0, { vest: '#FF8A5B', hat: YEL }) : k === 2 ? person(x + 100, y + 250, 1.0, { vest: '#8FB8D6' }) : person(x + 100, y + 250, 1.0, { vest: RED, arms: 'M-26 -92L-52 -64 M26 -92L60 -130' });
    s += mv(loop(fig, 'bob', { delay: k * 0.3 }), w[0] + 0.06, w[1] - 0.02, { x: -30, o: 0 }, {});
    let props = '';
    if (k === 0) props = box(x + 220, y + 84, 150, 150, { fill: WHITE, stroke: INK, sw: 4, r: 6 }) + P(`M${x + 236} ${y + 120}H${x + 354}M${x + 236} ${y + 152}H${x + 354}M${x + 236} ${y + 184}H${x + 320}`, { stroke: SLATE, sw: 3 }) + P(`M${x + 238} ${y + 214}l10 10l22-24`, { stroke: RED, sw: 5 }) + box(x + 262, y + 72, 46, 22, { fill: YEL, stroke: INK, sw: 3, r: 6 }) + box(x + 380, y + 150, 36, 56, { fill: INK, r: 5 }) + dot(x + 389, y + 164, 4, { fill: YEL }) + dot(x + 407, y + 164, 4, { fill: YEL }) + dot(x + 389, y + 182, 4, { fill: YEL }) + dot(x + 407, y + 182, 4, { fill: YEL });
    if (k === 1) props = box(x + 210, y + 210, 190, 14, { fill: SLATE, stroke: INK, sw: 4, r: 3 }) + tool('spanner', x + 250, y + 150, 0.9, 'full') + tool('hammer', x + 330, y + 156, 0.85, 'full') + P(`M${x + 372} ${y + 92}V${y + 190}`, { stroke: INK, sw: 6 }) + P(`M${x + 356} ${y + 190}l16 26l16 -26Z`, { fill: YEL, stroke: INK, sw: 3 });
    if (k === 2) props = box(x + 226, y + 100, 100, 120, { fill: 'rgba(143,184,214,.35)', stroke: INK, sw: 4, r: 14 }) + box(x + 236, y + 84, 80, 22, { fill: SLATE, stroke: INK, sw: 3, r: 5 }) + [0, 1, 2].map((i) => dot(x + 258 + i * 18, y + 196 - i * 6, 11, { fill: YEL, stroke: INK, sw: 3 })).join('') + [0, 1, 2, 3].map((i) => box(x + 350, y + 218 - i * 14, 52, 12, { fill: YEL, stroke: INK, sw: 3, r: 6 })).join('');
    if (k === 3) props = tool('drill', x + 300, y + 190, 1.0, 'full') + P(`M${x + 340} ${y + 100}l12 14l26 -30`, { stroke: RED, sw: 7 }) + box(x + 310, y + 70, 100, 58, { fill: 'none', stroke: INK, sw: 3, r: 8, extra: ' stroke-dasharray="7 6"' });
    s += pop(props, w[0] + 0.12, w[1], [x + 300, y + 190]);
  });
  return svg(960, 640, s, 'The board divided into four zones, one for each role: coordinator, shed keeper, treasurer and every member');
}

// ---------- 5 what we need: the shed, the starter tools as outlines waiting, the bought items ----------
export function need() {
  let s = '';
  // the shed
  let sh = box(40, 270, 260, 220, { fill: WHITE, stroke: INK, sw: 5 }) + P('M16 274L170 170L324 274Z', { fill: RED, stroke: INK, sw: 5 }) + box(84, 328, 110, 162, { fill: YEL, stroke: INK, sw: 4 }) + dot(176, 412, 6, { fill: INK }) + box(222, 330, 52, 66, { fill: '#E4E9ED', stroke: INK, sw: 4 }) + P('M248 330V396M222 363H274', { stroke: INK, sw: 3 }) + box(216, 412, 66, 40, { fill: INK, r: 6 }) + T(249, 442, '14', { size: 34, fill: YEL });
  s += rise(sh, 0.0, 0.3, 28) + pop(T(170, 534, 'The shed', { size: 42 }), 0.22, 0.3);
  // the starter tools, waiting as outlines
  s += fadeIn(board(330, 12, 610, 340) + box(346, 22, 190, 42, { fill: YEL, stroke: INK, sw: 4, r: 8 }) + T(441, 53, 'DONATED TOOLS', { size: 28, ls: 1.5 }), 0.26, 0.36);
  const KS = ['drill', 'ladder', 'hedge', 'washer', 'steamer', 'clamps', 'tile', 'sewing'];
  KS.forEach((k, i) => {
    const cx = [406, 559, 711, 864][i % 4], cy = [150, 285][Math.floor(i / 4)] + 0, w = win(i, 8, 0.3, 0.72, 0.14);
    s += mv(loop(tool(k, cx, cy, 0.7, 'out'), 'pulse', { delay: i * 0.25 }), w[0], w[1], { s: 0.6, o: 0 }, {}, { origin: [cx, cy] });
  });
  // the bought items
  s += fadeIn(box(330, 372, 610, 176, { fill: WHITE, stroke: INK, sw: 5, r: 16 }) + box(346, 382, 150, 38, { fill: RED, stroke: INK, sw: 4, r: 8 }) + T(421, 410, 'TO BUY', { size: 28, ls: 1.5, fill: '#fff' }), 0.62, 0.72);
  const items = [
    ['Code lock', (cx, cy) => box(cx - 28, cy - 4, 56, 44, { fill: SLATE, stroke: INK, sw: 4, r: 6 }) + P(`M${cx - 16} ${cy - 4}V${cy - 22}Q${cx} ${cy - 40} ${cx + 16} ${cy - 22}V${cy - 4}`, { stroke: INK, sw: 6 }) + dot(cx, cy + 18, 6, { fill: YEL })],
    ['Hooks and shelves', (cx, cy) => box(cx - 44, cy + 20, 88, 12, { fill: SLATE, stroke: INK, sw: 4, r: 3 }) + [-28, 0, 28].map((o) => P(`M${cx + o} ${cy - 24}V${cy - 6}q0 10 10 10`, { stroke: INK, sw: 6 })).join('')],
    ['Labels', (cx, cy) => box(cx - 40, cy - 12, 70, 36, { fill: YEL, stroke: INK, sw: 4, r: 5 }) + box(cx - 24, cy + 4, 70, 36, { fill: WHITE, stroke: INK, sw: 4, r: 5 }) + P(`M${cx - 12} ${cy + 22}H${cx + 32}`, { stroke: SLATE, sw: 4 })],
    ['First-aid kit', (cx, cy) => box(cx - 40, cy - 14, 80, 56, { fill: WHITE, stroke: INK, sw: 4, r: 8 }) + P(`M${cx - 10} ${cy}h20M${cx} ${cy - 10}v20`.replace('h20', 'h20'), { stroke: RED, sw: 9 }) + P(`M${cx} ${cy - 10}v20M${cx - 10} ${cy}h20`, { stroke: RED, sw: 9 }) + box(cx - 14, cy - 28, 28, 14, { fill: SLATE, stroke: INK, sw: 3, r: 4 })],
  ];
  items.forEach(([name, draw], i) => { const cx = [406, 559, 711, 864][i], w = win(i, 4, 0.66, 0.98, 0.16); s += pop(draw(cx, 458) + T(cx, 535, name.replace('Hooks and shelves', 'Hooks, shelves'), { size: 27, weight: 700 }), w[0], w[1], [cx, 470]); });
  return svg(960, 570, s, 'A garden shed, the eight starter tools drawn as outlines waiting on a board, and the items to buy: a code lock, hooks and shelves, labels and a first-aid kit');
}

// ---------- 6 the plan: eight weeks, the board filling week by week, bars that grow ----------
export function plan() {
  const X0 = 60, WK = 105, wx = (w) => X0 + (w - 1) * WK;   // week w starts here
  let s = board(20, 20, 920, 360);
  // week columns
  for (let w = 1; w <= 8; w++) { s += T(wx(w) + WK / 2, 58, `WK ${w}`, { size: 31, fill: SLATED, ls: 1 }); if (w > 1) s += P(`M${wx(w)} 74V366`, { stroke: DOT, sw: 3, extra: ' stroke-dasharray="6 7"' }); }
  // weeks 1-2: notes through the doors, one meeting
  s += rise([0, 1, 2].map((i) => house(wx(1) + 6 + i * 66, 150, 50, 44) + box(wx(1) + 26 + i * 66, 168, 22, 16, { fill: WHITE, stroke: INK, sw: 2 })).join('') + person(wx(1) + 40, 340, 0.5) + person(wx(1) + 100, 340, 0.5, { vest: '#FF8A5B' }) + person(wx(1) + 160, 340, 0.5, { vest: RED }), 0.1, 0.24, 30);
  // weeks 3-4: tools come in, each checked
  s += rise(box(wx(3) + 14, 290, 182, 16, { fill: SLATE, stroke: INK, sw: 4, r: 3 }) + tool('drill', wx(3) + 50, 252, 0.5, 'full') + tool('ladder', wx(3) + 104, 244, 0.46, 'full') + tool('hammer', wx(3) + 150, 250, 0.48, 'full') + P(`M${wx(3) + 160} 180l12 14l26-30`, { stroke: RED, sw: 7 }), 0.28, 0.44, 30);
  // weeks 5-6: the lock, hooks and shelves; every place labelled
  s += rise(box(wx(5) + 18, 110, 174, 220, { fill: WHITE, stroke: INK, sw: 4, r: 8 }) + tool('drill', wx(5) + 64, 160, 0.5, 'out') + tool('hedge', wx(5) + 142, 160, 0.46, 'out') + tool('clamps', wx(5) + 64, 262, 0.5, 'out') + tool('sewing', wx(5) + 142, 262, 0.46, 'out') + box(wx(5) + 150, 306, 44, 30, { fill: INK, r: 5 }) + dot(wx(5) + 164, 320, 4, { fill: YEL }) + dot(wx(5) + 180, 320, 4, { fill: YEL }), 0.46, 0.62, 30);
  // week 7: one row per tool, a photo and its rules
  s += rise(box(wx(7) + 6, 120, 92, 200, { fill: WHITE, stroke: INK, sw: 4, r: 6 }) + [0, 1, 2, 3].map((i) => box(wx(7) + 14, 134 + i * 46, 28, 32, { fill: i % 2 ? '#8FB8D6' : YEL, stroke: INK, sw: 2.5 }) + P(`M${wx(7) + 50} ${146 + i * 46}H${wx(7) + 90}M${wx(7) + 50} ${158 + i * 46}H${wx(7) + 78}`, { stroke: SLATE, sw: 3 })).join(''), 0.64, 0.78, 30);
  // week 8: a table outside the shed, tea, the first loans
  s += rise(box(wx(8) + 4, 270, 98, 14, { fill: SLATE, stroke: INK, sw: 4, r: 3 }) + P(`M${wx(8) + 14} 284V330M${wx(8) + 92} 284V330`, { stroke: INK, sw: 6 }) + box(wx(8) + 20, 238, 26, 32, { fill: WHITE, stroke: INK, sw: 3, r: 4 }) + box(wx(8) + 58, 238, 26, 32, { fill: WHITE, stroke: INK, sw: 3, r: 4 }) + P(`M${wx(8) + 6} 150L${wx(8) + 52} 180L${wx(8) + 98} 150`, { stroke: INK, sw: 3 }) + [0, 1, 2, 3, 4].map((i) => P(`M${wx(8) + 6 + i * 23} ${150 + (i % 2 ? 10 : 22)}l8 0l-4 18Z`, { fill: [YEL, RED, WHITE, YEL, RED][i], stroke: INK, sw: 2 })).join(''), 0.82, 0.96, 30);
  // the Gantt: five bars that grow from the left
  const bars = [[1, 3, 'Sign up'], [3, 5, 'Collect'], [5, 7, 'Set up'], [7, 8, 'Sheet'], [8, 9, 'Open']];
  bars.forEach(([w0, w1, name], i) => {
    const x = wx(w0), w = (w1 - w0) * WK - 6, y = 396 + i * 54, a = [0.08 + i * 0.18, 0.22 + i * 0.18];
    s += mv(box(x, y, w, 44, { fill: i === 4 ? RED : YEL, stroke: INK, sw: 4, r: 8 }), a[0], Math.min(0.99, a[1]), { sx: 0.02 }, {}, { origin: [x, y + 22] });
    s += fadeIn(T(x + 12, y + 33, name.toUpperCase(), { size: 31, anchor: 'start', ls: 1.2, fill: i === 4 ? '#fff' : INK }), a[0] + 0.1, a[1] + 0.02);
  });
  // a red line sweeps the eight weeks
  s += mv(P('M60 66V670', { stroke: RED, sw: 5 }) + dot(60, 66, 9, { fill: RED }), 0.08, 0.98, {}, { x: 7 * WK + 100 }) + '';
  return svg(960, 676, s, 'An eight-week board: notes through doors, tools collected, the shed set up, the sheet built, opening day, with a bar for each phase growing along the weeks');
}

// ---------- 7 risks: a tag hung on a tool, and what we'll do ----------
export function risks() {
  let s = '';
  const cols = [190, 500, 800];
  const tagAt = (cx, label, extra) => G(cx + 30, 70, box(-6, 0, 118, 64, { fill: YEL, stroke: INK, sw: 4, r: 10 }) + dot(8, 14, 5, { fill: WHITE, stroke: INK, sw: 2.5 }) + P('M8 9L-20 -40', { stroke: INK, sw: 3 }) + T(53, 46, label, { size: 32, ls: 0.5 }) + (extra || ''));
  // 1 late
  s += board(20, 10, 920, 190);
  s += mv(tool('drill', cols[0] - 40, 112, 0.9, 'full'), 0.02, 0.1, { o: 0 }, {});
  s += mv(loop(tagAt(cols[0], 'Late'), 'sway', { origin: [cols[0] + 34, 60] }), 0.06, 0.2, { r: -40, o: 0 }, {}, { origin: [cols[0] + 34, 60] });
  s += pop(dot(cols[0] - 110, 152, 26, { fill: WHITE, stroke: INK, sw: 4 }) + P(`M${cols[0] - 110} 152V134M${cols[0] - 110} 152l14 8`, { stroke: RED, sw: 4 }), 0.14, 0.24);
  // 2 broken
  s += mv(tool('hammer', cols[1] - 40, 112, 0.9, 'full') + P(`M${cols[1] - 66} 74l14 14l-12 12l16 14`, { stroke: INK, sw: 5 }), 0.32, 0.4, { o: 0 }, {});
  s += mv(loop(tagAt(cols[1], 'Broken'), 'sway', { origin: [cols[1] + 34, 60], delay: 0.4 }), 0.36, 0.5, { r: -40, o: 0 }, {}, { origin: [cols[1] + 34, 60] });
  // 3 fades
  s += mv(tool('saw', cols[2] - 40, 120, 0.8, 'out') + loop(T(cols[2] - 90, 70, 'z', { size: 36, fill: SLATE }) + T(cols[2] - 70, 48, 'z', { size: 28, fill: SLATE }), 'bob'), 0.62, 0.7, { o: 0 }, {});
  s += mv(loop(tagAt(cols[2], 'Fades'), 'sway', { origin: [cols[2] + 34, 60], delay: 0.8 }), 0.66, 0.8, { r: -40, o: 0 }, {}, { origin: [cols[2] + 34, 60] });
  // arrows and responses
  const resp = [
    ['One reminder', (cx, cy) => P(`M${cx - 36} ${cy + 24}Q${cx - 36} ${cy - 34} ${cx} ${cy - 34}Q${cx + 36} ${cy - 34} ${cx + 36} ${cy + 24}Z`, { fill: YEL, stroke: INK, sw: 4 }) + dot(cx, cy + 36, 9, { fill: INK }) + P(`M${cx - 44} ${cy + 24}H${cx + 44}`, { stroke: INK, sw: 5 }) + P(`M${cx} ${cy - 46}V${cy - 34}`, { stroke: INK, sw: 5 })],
    ['Repair fund', (cx, cy) => box(cx - 38, cy - 24, 76, 70, { fill: 'rgba(143,184,214,.4)', stroke: INK, sw: 4, r: 12 }) + box(cx - 30, cy - 40, 60, 18, { fill: SLATE, stroke: INK, sw: 3, r: 5 }) + [0, 1, 2].map((i) => dot(cx - 18 + i * 18, cy + 32 - i * 3, 10, { fill: YEL, stroke: INK, sw: 3 })).join('') + P(`M${cx + 30} ${cy - 10}l22 -26l8 8l-22 26Z`, { fill: SLATE, stroke: INK, sw: 3 })],
    ['Monthly message', (cx, cy) => box(cx - 46, cy - 26, 92, 62, { fill: WHITE, stroke: INK, sw: 4, r: 6 }) + P(`M${cx - 46} ${cy - 22}L${cx} ${cy + 10}L${cx + 46} ${cy - 22}`, { stroke: INK, sw: 4 }) + dot(cx + 40, cy - 30, 12, { fill: RED, stroke: INK, sw: 3 })],
  ];
  resp.forEach(([name, draw], i) => {
    const cx = cols[i], a = 0.1 + i * 0.3;
    s += drawOn(P(`M${cx} 214V270`, { stroke: RED, sw: 6 }), a + 0.08, a + 0.18) + fadeIn(P(`M${cx - 14} 262L${cx} 282L${cx + 14} 262Z`, { fill: RED, stroke: RED, sw: 3 }), a + 0.17, a + 0.21);
    s += pop(box(cx - 130, 292, 260, 190, { fill: WHITE, stroke: INK, sw: 4, r: 14 }) + draw(cx, 372) + T(cx, 462, name, { size: 34 }), a + 0.14, a + 0.3, [cx, 380]);
  });
  return svg(960, 500, s, 'Three tools wearing tags, late, broken and fading, each with an arrow to what the library will do: one reminder, the repair fund, a monthly message');
}
