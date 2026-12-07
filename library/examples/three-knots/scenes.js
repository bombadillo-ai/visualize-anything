// Pictures for "Three knots worth knowing" (pamphlet). Look: nautical rope-work plates. Navy line art, tan rope with lay
// lines, white and pale blue-grey plates. The one device: ONE ROPE WITH ITS WORKING END IN RED. Every drawing keeps the
// standing part tan and the working end red, so the reader always sees which end moves. Rope engine: ./rope.js.
import { mv, appear, pop, enter, drawOn, loop, svg } from '../../kit/scene.js';
import { path, box, dot, txt } from '../../kit/media.js';
import { ropes, NAVY, TAN, TAND, RED, W } from './rope.js';

export const PALE = '#EAF0F6', PALE2 = '#DCE6F0', WHITE = '#FFFFFF';
const HEAD = "'Playfair Display', Georgia, serif", BODY = "'Source Sans 3', 'Helvetica Neue', Arial, sans-serif";
const T = (x, y, t, o = {}) => txt(x, y, t, { font: BODY, size: 26, weight: 600, fill: NAVY, ...o });
const t_ = (pts, o = {}) => ({ pts, c: 't', ...o });
const r_ = (pts, o = {}) => ({ pts, c: 'r', ...o });

// ---- shared bits ----
const roundel = (x, y, n, r = 19, fs = 24) => dot(x, y, r, { fill: NAVY }) + txt(x, y + fs * 0.36, String(n), { font: BODY, size: fs, weight: 700, fill: '#fff' });
export const key = (x, y, o = {}) => {
  const c = o.fill || NAVY, ts = o.ts || 1, fs = o.size || 24 * ts, dx = 310 * ts;
  return `<g>${path(`M${x} ${y} h${46 * ts}`, { stroke: NAVY, sw: W + 4.5 })}${path(`M${x} ${y} h${46 * ts}`, { stroke: TAN, sw: W })}${T(x + 60 * ts, y + fs * 0.36, 'standing part', { size: fs, anchor: 'start', fill: c })}`
    + `${path(`M${x + dx} ${y} h${46 * ts}`, { stroke: NAVY, sw: W + 4.5 })}${path(`M${x + dx} ${y} h${46 * ts}`, { stroke: RED, sw: W })}${T(x + dx + 60 * ts, y + fs * 0.36, 'working end', { size: fs, anchor: 'start', fill: c })}</g>`;
};
export const compass = (cx, cy, r) => {
  let s = dot(cx, cy, r, { stroke: NAVY, sw: 2 }) + dot(cx, cy, r * 0.72, { stroke: NAVY, sw: 1.2 });
  const pt = (a, rr) => [cx + Math.sin(a) * rr, cy - Math.cos(a) * rr];
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2, [x1, y1] = pt(a, r * 1.02), [x2, y2] = pt(a + 0.3, r * 0.2), [x3, y3] = pt(a - 0.3, r * 0.2);
    s += path(`M${x1} ${y1} L${x2} ${y2} L${cx} ${cy} L${x3} ${y3} Z`, { fill: i === 0 ? RED : NAVY });
    const b = a + Math.PI / 4, [p1x, p1y] = pt(b, r * 0.62), [p2x, p2y] = pt(b + 0.22, r * 0.18), [p3x, p3y] = pt(b - 0.22, r * 0.18);
    s += path(`M${p1x} ${p1y} L${p2x} ${p2y} L${cx} ${cy} L${p3x} ${p3y} Z`, { stroke: NAVY, sw: 1.2, fill: PALE2 });
  }
  return s + dot(cx, cy, 4, { fill: '#fff', stroke: NAVY, sw: 1.5 });
};

// a strip of step panels: panels = [{ cap, build(a,b) }]; each build returns local drawing (230 x 270 area, scale k).
// cols = panels per row; ts = text scale (the phone version is a 2-column grid with bigger text).
function strip(panels, { k = 1, a0 = 0.04, cols, ts = 1 }) {
  const n = panels.length; cols = cols || n;
  const gap = 12, pw = (1176 - gap * (cols - 1)) / cols, top = 58 * ts, dh = 270 * k, Hp = top + dh + 62 * ts, rows = Math.ceil(n / cols);
  const H = 12 + rows * (Hp + gap) - gap + 52 * ts + 14;
  const span = 0.92 / n;
  let s = '';
  panels.forEach((P, i) => {
    const a = a0 + i * span, bb = a + span * 0.9, x = 12 + (i % cols) * (pw + gap), y = 6 + Math.floor(i / cols) * (Hp + gap);
    let g = box(x, y, pw, Hp, { fill: WHITE, stroke: NAVY, sw: 2.5, r: 10 });
    g += `<g transform="translate(${x + (pw - 230 * k) / 2} ${y + top}) scale(${k})">${P.build(a + span * 0.1, bb)}</g>`;
    g += roundel(x + 30 * ts, y + 30 * ts, i + 1, 19 * ts, 24 * ts) + T(x + pw / 2, y + Hp - 22 * ts, P.cap, { size: 27 * ts, weight: 700 });
    s += i === 0 ? mv(g, 0, 0.04, { o: 0 }) : appear(g, a, a + span * 0.18, 16);
  });
  s += key(pw > 500 ? 250 : 300, H - 30 * ts, { ts });
  return { s, H };
}
// both layouts in one picture: the wide strip (desktop, print) and a two-column grid (phone)
const bothStrips = (mk, kd, kp, label) => {
  const d = strip(mk(), { k: kd }), p = strip(mk(), { k: kp, cols: 2, ts: 1.45 });
  return svg(1200, d.H, d.s, label).replace('<svg ', '<svg class="sd" ') + svg(1200, p.H, p.s, label).replace('<svg ', '<svg class="sp" ');
};
const bgPanel = WHITE;
const R = (items, a, b) => ropes(items, { bg: bgPanel, a, b });
const ping = (x, y, a, b) => pop(dot(x, y, 22, { stroke: RED, sw: 3 }), a, b, '50% 50%');

// ================= 1 BOWLINE: the rabbit comes out of the hole =================
const BOW = { ring: [[150, -44], [150, 4], [150, 35], [150, 65], [145, 90], [132, 103], [112, 93], [100, 75], [108, 56], [128, 52], [146, 58], [156, 67]] };
// the big hanging loop (tan): from the collar down, round, and back up through the little hole
const bowLoop = (o = {}) => t_([[156, 67], [178, 100], [196, 160], [190, 222], [150, 258], [100, 248], [74, 205], [86, 152], [108, 112], [120, 86], [122, 72]], { z: -1, ...o });
const bowHang = (o = {}) => t_([[156, 67], [176, 100], [190, 160], [192, 214]], o);
const bowB = (o = {}) => r_([[122, 72], [122, 52], [121, 30], [121, 8]], { z: 2, ...o });
const bowC = (o = {}) => r_([[121, 8], [134, -6], [150, -8], [168, 6], [178, 30]], { z: -1, ...o });
const bowD = (o = {}) => r_([[178, 30], [172, 52], [150, 62], [134, 74]], { z: 3, ...o });
const bowE = (o = {}) => r_([[134, 74], [132, 104], [137, 132], [140, 162]], { z: -1, ...o });
export const bowParts = () => [t_(BOW.ring), bowLoop(), bowB(), bowC(), bowD(), bowE()];
export function bowlineSteps() {
  const ring = t_(BOW.ring);
  const mk = () => [
    { cap: 'Make the hole', build: (a, b) => R([ring, bowHang(), r_([[192, 214], [192, 262]], { fresh: 1 })], a, b) },
    { cap: 'Rabbit up', build: (a, b) => R([ring, bowLoop(), bowB({ fresh: 1 })], a, b) },
    { cap: 'Round the tree', build: (a, b) => R([ring, bowLoop(), bowB(), bowC({ fresh: 1 })], a, b) },
    { cap: 'Back down', build: (a, b) => R([ring, bowLoop(), bowB(), bowC(), bowD({ fresh: 1, a, b: a + (b - a) * 0.55 }), bowE({ fresh: 1, a: a + (b - a) * 0.5, b })], a, b) },
    { cap: 'Pull snug', build: (a, b) => R(bowParts(), a, b) + appear(arrow(204, 24, 204, -18, NAVY) + arrow(140, 170, 140, 206, RED), a, b, 8) },
  ];
  return bothStrips(mk, 0.98, 2.3, 'Five panels, one for each step of the bowline. A tan rope with a small loop in it and a long hanging end; the red working end comes up through the loop, goes round behind the standing part, comes back down through the loop, and is pulled snug, leaving a big loop hanging below the knot.');
}

// ================= 2 CLOVE HITCH: two turns on a post =================
const PX0 = 78, PX1 = 152;
const pole = () => `<path d="M${PX0} 28 V258 A37 9 0 0 0 ${PX1} 258 V28 Z" fill="${PALE2}" stroke="${NAVY}" stroke-width="2.5" stroke-linejoin="round"/>`
  + `<ellipse cx="${(PX0 + PX1) / 2}" cy="28" rx="37" ry="9" fill="#F4F7FA" stroke="${NAVY}" stroke-width="2.5"/>`
  + [92, 104, 118, 131, 142].map((x, i) => path(`M${x} 36 q${i % 2 ? 4 : -4} 110 ${i % 2 ? -3 : 3} 224`, { stroke: NAVY, sw: 1.2, extra: ' opacity=".22"' })).join('');
const clv = {
  S: () => t_([[8, 254], [40, 262 - 0], [80, 238], [110, 206], [140, 160], [148, 148]].map((q, i) => (i === 1 ? [40, 262] : q)).filter((q, i) => i !== 1), { clip: [-60, 148] }),
  R1: (o = {}) => r_([[82, 100], [116, 131], [150, 162]], { clip: [82, 148], ...o }),
  R1t: (o = {}) => r_([[140, 153], [172, 184], [198, 218]], { ...o }),
  R2: (o = {}) => r_([[82, 152], [116, 183], [150, 214]], { clip: [82, 148], ...o }),
  R2t: (o = {}) => r_([[140, 205], [172, 236], [198, 266]], { ...o }),
  E: (o = {}) => r_([[84, 188], [98, 172], [108, 160], [117, 150]], { z: -1, clip: [82, 148], ...o }),
};
const arrow = (x1, y1, x2, y2, c = NAVY, sw = 5) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 15;
  return path(`M${x1} ${y1} L${x2} ${y2}`, { stroke: c, sw }) + path(`M${x2} ${y2} L${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)} M${x2} ${y2} L${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)}`, { stroke: c, sw });
};
export function cloveSteps() {
  const mk = () => [
    { cap: 'Round, then cross', build: (a, b) => pole() + R([clv.S(), clv.R1({ fresh: 1, a, b: a + (b - a) * 0.6 })], a, b) + R([clv.R1t({ fresh: 1, a: a + (b - a) * 0.55, b })], a, b) },
    { cap: 'Round again', build: (a, b) => pole() + R([clv.S(), clv.R1(), clv.R2({ fresh: 1, a, b: a + (b - a) * 0.6 })], a, b) + R([clv.R2t({ fresh: 1, a: a + (b - a) * 0.55, b })], a, b) },
    { cap: 'Tuck under', build: (a, b) => pole() + R([clv.S(), clv.R1(), clv.R2(), clv.E({ fresh: 1, a, b })], a, b) },
    { cap: 'Pull tight', build: (a, b) => pole() + R([clv.S(), clv.R1(), clv.R2(), clv.E()], a, b) + appear(arrow(76, 264, 38, 280, NAVY) + arrow(70, 198, 40, 220, RED), a, b, 8) },
  ];
  return bothStrips(mk, 1.2, 2.3, 'Four panels, one for each step of the clove hitch. The red working end goes round the post and across the tan standing part to make an X, goes round a second time, is tucked under the second turn, and both ends are pulled tight.');
}

// ================= 3 SQUARE KNOT: two hooks, linked =================
// two linked hooks above a bundle, one rope: each standing part rises from the bundle and its end comes out beside it.
const nm = (pts, f) => pts.map(([x, y]) => (y >= 175 ? [x, y] : [115 + (x - 115) * f, 92 + (y - 92) * f]));
export const bundle = () => [[99, 214], [131, 214], [115, 238], [97, 240], [133, 240]].map(([x, y]) => dot(x, y, 15, { fill: PALE2, stroke: NAVY, sw: 2.5 })).join('');
export const reefParts = (f = 1, o = {}) => ({
  Loop: t_([[66, 186], [60, 222], [76, 256], [115, 268], [154, 256], [170, 222], [166, 186]], { ...o.Loop }),
  Lt: t_(nm([[66, 186], [68, 150], [84, 132], [115, 128], [138, 124], [146, 104], [145, 84]], f), { ...o.Lt }),
  Lr: t_(nm([[145, 84], [128, 78], [100, 78], [76, 70], [60, 62]], f), { z: 4, ...o.Lr }),
  Rt: t_(nm([[166, 186], [167, 150], [168, 118]], f), { z: 1, ...o.Rt }),
  Rin: r_(nm([[168, 118], [150, 106], [120, 104], [94, 100], [84, 86]], f), { z: 5, ...o.Rin }),
  Rout: r_(nm([[84, 86], [84, 66], [92, 44], [120, 34], [148, 36], [166, 50]], f), { z: 2, ...o.Rout }),
});
// an arrow pointing away from the last point of a path, along its final direction
export const endArrow = (pts, c = NAVY, len = 50, gap = 12) => {
  const [x1, y1] = pts[pts.length - 2], [x2, y2] = pts[pts.length - 1], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
  return arrow(x2 + ux * gap, y2 + uy * gap, x2 + ux * (gap + len), y2 + uy * (gap + len), c);
};
export function squareSteps() {
  const mk = () => {
    const P = reefParts, all = (p) => [p.Loop, p.Lt, p.Lr, p.Rt, p.Rin, p.Rout];
    return [
      { cap: 'Right over left', build: (a, b) => { const p = P(1, { Rin: { fresh: 1, a, b } }); const stub = { ...p.Lr, pts: p.Lr.pts.slice(0, 2) }; return bundle() + R([p.Loop, p.Lt, stub, p.Rt, p.Rin], a, b); } },
      { cap: 'Left over right', build: (a, b) => { const m = (a + b) / 2, p = P(1, { Lr: { fresh: 1, a, b: m }, Rout: { fresh: 1, a: m, b } }); return bundle() + R(all(p), a, b); } },
      { cap: 'Pull snug', build: (a, b) => { const p = P(0.9); return bundle() + R(all(p), a, b) + appear(endArrow(p.Lr.pts, NAVY, 36, 10) + endArrow(p.Rout.pts, RED, 36, 10) + arrow(30, 190, 30, 232, NAVY) + arrow(200, 190, 200, 232, NAVY), a, b, 8); } },
    ];
  };
  return bothStrips(mk, 1.62, 2.3, 'Three panels, one for each step of the square knot, tied round a bundle with the two ends of a single rope. The right end goes over the left and tucks under, the left end goes over the right and tucks under, giving two linked loops that lie flat, and both ends and both standing parts are pulled snug.');
}

// ================= shared: labels, ticks, finished and check pictures =================
const PL = PALE;
const lead = (x1, y1, x2, y2) => path(`M${x1} ${y1} L${x2} ${y2}`, { stroke: NAVY, sw: 2.5 }) + dot(x2, y2, 5.5, { fill: NAVY });
const lab = (x, y, t, anchor = 'start', o = {}) => T(x, y, t, { size: 28, weight: 700, anchor, ...o });
const tick = (x, y) => dot(x, y, 17, { fill: NAVY }) + path(`M${x - 8} ${y} l6 7 l11 -14`, { stroke: '#fff', sw: 4 });
const cross = (x, y) => dot(x, y, 17, { fill: RED }) + path(`M${x - 7} ${y - 7} l14 14 M${x + 7} ${y - 7} l-14 14`, { stroke: '#fff', sw: 4 });
const G = (tx, ty, k, inner) => `<g transform="translate(${tx} ${ty}) scale(${k})">${inner}</g>`;
const RB = (items, a = 0, b = 0.3) => ropes(items, { bg: PL, a, b });
// the finished knot "tightens": the whole knot eases from slightly loose to snug
const snug = (inner, a, b, origin = '50% 50%') => mv(inner, a, b, { s: 1.07 }, { s: 1 }, { origin });

const scr = (k, tx, ty) => (x, y) => [tx + x * k, ty + y * k];
const L2 = (a, b) => lead(a[0], a[1], b[0], b[1]);
const bowAt = scr(1.7, 250, 92);
export function bowlineFinished() {
  const items = bowParts().map((it, i) => ({ ...it, fresh: 1, a: 0.02 + i * 0.1, b: 0.12 + i * 0.1 }));
  let s = snug(G(250, 92, 1.7, RB(items)), 0.7, 0.95, '380px 330px');
  s += appear(L2([200, 470], bowAt(74, 205)) + lab(18, 478, 'Fixed loop', 'start', { size: 32 }), 0.6, 0.76, 8);
  s += appear(L2([596, 322], bowAt(140, 162)) + lab(602, 298, 'Working', 'start', { fill: RED, size: 32 }) + lab(602, 332, 'end', 'start', { fill: RED, size: 32 }), 0.64, 0.8, 8);
  s += appear(L2([556, 40], bowAt(150, -10)) + lab(562, 52, 'Standing part', 'start', { size: 30 }), 0.68, 0.84, 8);
  return svg(800, 570, s, 'The finished bowline: a fixed loop at the end of a rope. The long standing part, in tan, comes down from the top; the working end, in red, is tucked down through the knot inside the loop.');
}
const cloAt = scr(1.65, 170, 52);
export function cloveFinished() {
  const fr = (it, i) => ({ ...it, fresh: 1, a: 0.02 + i * 0.1, b: 0.12 + i * 0.1 });
  const P = [clv.S(), clv.R1(), clv.R2(), clv.E({ z: -1 })].map(fr);
  let s = snug(G(170, 52, 1.65, pole() + RB(P)), 0.7, 0.95, '320px 330px');
  s += appear(L2([200, 536], cloAt(8, 254)) + lab(18, 580, 'Standing part'), 0.6, 0.76, 8);
  s += appear(L2([180, 330], cloAt(84, 188)) + lab(18, 322, 'Working end', 'start', { fill: RED }), 0.64, 0.8, 8);
  s += appear(L2([456, 330], cloAt(150, 158)) + lab(466, 350, 'Two turns'), 0.68, 0.84, 8);
  return svg(640, 620, s, 'The finished clove hitch on a post: two neat turns side by side on the post, the tan standing part leaving at the lower left and the red working end tucked under and coming out at the upper right.');
}
const sqAt = scr(2, 130, 10);
export function squareFinished() {
  const p = reefParts(0.9);
  const items = [p.Loop, p.Lt, p.Lr, p.Rt, p.Rin, p.Rout].map((it, i) => ({ ...it, fresh: 1, a: 0.02 + i * 0.1, b: 0.14 + i * 0.1 }));
  let s = snug(G(130, 10, 2, bundle() + RB(items)), 0.72, 0.95, '320px 300px');
  const eR = p.Rout.pts[p.Rout.pts.length - 1];
  s += appear(L2([210, 420], sqAt(62, 222)) + lab(18, 440, 'Standing part', 'start'), 0.6, 0.76, 8);
  s += appear(L2([470, 70], sqAt(...eR)) + lab(440, 54, 'Working end', 'start', { fill: RED }), 0.64, 0.8, 8);
  return svg(640, 620, s, 'The finished square knot, tied round a bundle with the two ends of one rope: two linked loops lying flat, each end coming out beside its own standing part. The working end is red; the standing parts are tan.');
}

// ---- check pictures ----
const ghostRing = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${NAVY}" stroke-width="3.5" stroke-dasharray="3 9" stroke-linecap="round"/>`;
export function bowlineCheck() {
  const items = bowParts().map((it, i) => ({ ...it, fresh: 1, a: 0.02 + i * 0.05, b: 0.1 + i * 0.05 }));
  const A = scr(1.7, 250, 92);
  let s = G(250, 92, 1.7, RB(items)) + appear(ghostRing(...A(134, 164), 108, 160), 0.45, 0.6, 0);
  s += appear(arrow(...A(196, 30), ...A(196, -30), NAVY, 7) + lab(...A(196, -38).map((v, i) => v + (i ? 4 : 18)), 'Pull', 'start', { size: 32 }), 0.62, 0.78, 14);
  s += appear(tick(40, 250) + lab(70, 242, 'Loop keeps', 'start', { size: 31 }) + lab(70, 276, 'its size', 'start', { size: 31 }), 0.78, 0.92, 10);
  s += appear(tick(40, 400) + lab(70, 409, 'Neat bundle', 'start', { size: 31 }), 0.82, 0.96, 10);
  return svg(800, 600, s, 'Checking the bowline: pull the standing part. The knot tightens into a neat bundle and the big loop, outlined with a dotted ring, keeps its size.');
}
export function cloveCheck() {
  const fr = (it, i) => ({ ...it, fresh: 1, a: 0.02 + i * 0.05, b: 0.1 + i * 0.05 });
  const P = [clv.S(), clv.R1(), clv.R2(), clv.E({ z: -1 })].map(fr);
  let s = G(170, 52, 1.65, pole() + RB(P));
  s += appear(arrow(170, 506, 96, 546, NAVY, 7) + lab(30, 582, 'Pull', 'start'), 0.4, 0.58, 14);
  s += appear(lab(450, 330, 'Two neat', 'start') + lab(450, 362, 'turns', 'start') + L2([446, 346], [420, 336]), 0.3, 0.46, 10);
  s += appear(tick(466, 470) + lab(496, 462, 'It grips,', 'start') + lab(496, 494, 'no slide', 'start'), 0.62, 0.82, 10);
  return svg(640, 600, s, 'Checking the clove hitch: two neat turns sit side by side on the post. Pull on the tan standing part and the knot grips the post; it does not slide along it.');
}
// curved arrow: a three-quarter turn; dir 1 clockwise, -1 anticlockwise
const twist = (cx, cy, dir, c = NAVY) => {
  const r = 24, rad = (d) => (d * Math.PI) / 180, th0 = -130, th1 = th0 + dir * 250;
  const P0 = [cx + r * Math.cos(rad(th0)), cy + r * Math.sin(rad(th0))], P1 = [cx + r * Math.cos(rad(th1)), cy + r * Math.sin(rad(th1))];
  const tx = dir > 0 ? -Math.sin(rad(th1)) : Math.sin(rad(th1)), ty = dir > 0 ? Math.cos(rad(th1)) : -Math.cos(rad(th1));
  const h = (ang) => `M${P1[0]} ${P1[1]} l${-13 * (tx * Math.cos(ang) - ty * Math.sin(ang))} ${-13 * (tx * Math.sin(ang) + ty * Math.cos(ang))}`;
  return path(`M${P0[0]} ${P0[1]} A${r} ${r} 0 1 ${dir > 0 ? 1 : 0} ${P1[0]} ${P1[1]}`, { stroke: c, sw: 5 }) + path(h(0.6) + h(-0.6), { stroke: c, sw: 5 });
};
const mirror = (it) => ({ ...it, pts: it.pts.map(([x, y]) => [x, 190 - y]) });
export function squareCheck() {
  const p = reefParts(0.8);
  const big = G(20, 0, 1.12, bundle() + RB([p.Loop, p.Lt, p.Lr, p.Rt, p.Rin, p.Rout].map((it, i) => ({ ...it, fresh: 1, a: 0.02 + i * 0.04, b: 0.1 + i * 0.04 }))));
  let s = big;
  s += appear(tick(380, 90) + lab(410, 82, 'Both ends', 'start') + lab(410, 114, 'on top', 'start'), 0.3, 0.46, 8);
  s += appear(twist(430, 190, 1) + twist(500, 190, -1) + lab(400, 252, 'Opposite twists', 'start', { size: 24 }), 0.4, 0.55, 0);
  const stub = (pts, c, i) => ({ pts, c, fresh: 1, a: 0.5 + i * 0.03, b: 0.62 + i * 0.03 });
  const c0 = [90, 70], th = [stub([c0, [44, 36]], 'r', 0), stub([c0, [44, 104]], 't', 1), stub([c0, [136, 36]], 't', 2), stub([c0, [136, 104]], 'r', 3)];
  s += appear(G(40, 330, 1.35, ropes(th, { bg: PL, noX: true, w: 12 }) + dot(c0[0], c0[1], 16, { fill: PALE2, stroke: NAVY, sw: 3 })) + cross(34, 540) + lab(62, 548, 'Thief: ends', 'start', { size: 25 }) + lab(62, 576, 'opposite sides', 'start', { size: 25 }), 0.55, 0.74, 10);
  s += appear(twist(430, 420, 1) + twist(510, 420, 1) + cross(380, 540) + lab(408, 548, 'Granny: twists', 'start', { size: 25 }) + lab(408, 576, 'agree', 'start', { size: 25 }), 0.72, 0.9, 10);
  return svg(640, 596, s, 'Checking the square knot. A good square knot lies flat with both ends on the same side and its two halves twisting in opposite directions. If the ends come out on opposite sides it is a thief knot; if the two halves twist the same way it is a granny knot. Both are weak.');
}

// ================= first, four words: one rope, four names =================
export function words() {
  const std = t_([[40, 470], [200, 470], [360, 470], [420, 466]]);
  const bight = t_([[420, 466], [470, 390], [560, 336], [650, 350], [700, 420], [706, 480]]);
  const loop = t_([[706, 480], [740, 528], [810, 548], [880, 524], [920, 460], [900, 400], [840, 392], [800, 430], [790, 480]]);
  const end = r_([[790, 480], [786, 540], [800, 590], [880, 610], [990, 600], [1110, 580]], { fresh: 1, a: 0.5, b: 0.9 });
  let s = '<g transform="translate(0 -64)">' + ropes([{ ...std, fresh: 1, a: 0.02, b: 0.2 }, { ...bight, fresh: 1, a: 0.18, b: 0.34 }, { ...loop, fresh: 1, a: 0.32, b: 0.5 }, end], { bg: PL, a: 0, b: 1 });
  s += appear(lab(90, 548, 'Standing part', 'start', { size: 32 }) + L2([220, 506], [220, 481]), 0.1, 0.24, 8);
  s += appear(lab(560, 286, 'Bight', 'middle', { size: 32 }) + L2([560, 300], [560, 322]), 0.3, 0.42, 8);
  s += appear(lab(940, 380, 'Loop', 'start', { size: 32 }) + L2([926, 392], [912, 426]), 0.5, 0.62, 8);
  s += appear(lab(820, 664, 'Working end', 'start', { fill: RED, size: 32 }) + L2([900, 640], [930, 612]), 0.88, 0.98, 8);
  s += '</g>' + key(60, 46, { size: 30, ts: 1.2 });
  return svg(1200, 640, s, 'One rope laid out with four parts named: a long tan standing part on the left, a curved bight arching up, a loop where the rope crosses over itself to make a ring, and the red working end running out at the bottom right.');
}

// ================= the rabbit, the hole and the tree =================
export function rabbit() {
  const t1 = r_([[188, 246], [226, 190], [316, 150], [412, 196], [436, 214]], { fresh: 1, a: 0.1, b: 0.45 });
  const t2 = r_([[444, 214], [490, 226], [506, 262], [450, 290], [340, 292], [240, 282], [192, 262]], { fresh: 1, a: 0.45, b: 0.8 });
  let s = `<ellipse cx="170" cy="262" rx="56" ry="18" fill="${NAVY}"/>`;
  s += ropes([t1], { bg: PL, a: 0.1, b: 0.45, w: 10 });
  s += box(420, 150, 44, 140, { fill: PALE2, stroke: NAVY, sw: 3, r: 6 }) + [[442, 96, 50], [406, 122, 38], [478, 124, 38]].map(([x, y, r]) => dot(x, y, r, { fill: '#fff', stroke: NAVY, sw: 3 })).join('');
  s += ropes([t2], { bg: PL, a: 0.45, b: 0.8, w: 10 });
  const rb = dot(226, 206, 22, { fill: '#fff', stroke: NAVY, sw: 3 }) + dot(246, 188, 13, { fill: '#fff', stroke: NAVY, sw: 3 }) + `<ellipse cx="242" cy="164" rx="5.5" ry="16" fill="#fff" stroke="${NAVY}" stroke-width="3"/><ellipse cx="255" cy="166" rx="5.5" ry="16" fill="#fff" stroke="${NAVY}" stroke-width="3" transform="rotate(14 255 166)"/>` + dot(204, 210, 7, { fill: '#fff', stroke: NAVY, sw: 3 }) + dot(251, 186, 2.5, { fill: NAVY });
  s += pop(rb, 0.02, 0.14, '226px 230px');
  s += appear(lab(30, 316, 'hole = loop', 'start', { size: 29 }), 0.6, 0.72, 6) + appear(lab(530, 200, 'tree =', 'start', { size: 29 }) + lab(530, 230, 'standing part', 'start', { size: 29 }), 0.7, 0.82, 6) + appear(lab(24, 70, 'rabbit =', 'start', { size: 29 }) + lab(24, 100, 'working end', 'start', { size: 29, fill: RED }) + L2([130, 112], [210, 160]), 0.76, 0.9, 6);
  return svg(740, 340, s, 'The rabbit, the hole and the tree: the rabbit (the working end) comes out of the hole (the small loop), goes round the tree (the standing part) and goes back down the hole.');
}

// ================= hero: three knots on a knot-board =================
const rrect = (x0, y0, x1, y1, r = 40, n = 6) => {
  const pts = [];
  const side = (ax, ay, bx, by) => { for (let i = 0; i <= n; i++) pts.push([ax + (bx - ax) * (i / n), ay + (by - ay) * (i / n)]); };
  const c = (cx, cy, a0) => { for (let i = 1; i < 6; i++) { const a = ((a0 + 15 * i) * Math.PI) / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  side(x0 + r, y0, x1 - r, y0); c(x1 - r, y0 + r, -90); side(x1, y0 + r, x1, y1 - r); c(x1 - r, y1 - r, 0); side(x1 - r, y1, x0 + r, y1); c(x0 + r, y1 - r, 90); side(x0, y1 - r, x0, y0 + r); c(x0 + r, y0 + r, 180); pts.push(pts[0]);
  return pts;
};
export function hero() {
  const border = ropes([{ ...t_(rrect(38, 38, 762, 612)), fresh: 1, a: 0, b: 0.2 }], { bg: '#fff', noX: true, w: 12, a: 0, b: 0.2 });
  let s = path('M12 12 H788 V638 H12 Z', { stroke: NAVY, sw: 5, fill: '#fff' }) + border;
  s += loop(compass(676, 116, 52), 'sway', { origin: [676, 116] });
  const row = (y) => path(`M80 ${y} H720`, { stroke: NAVY, sw: 1.5, extra: ' stroke-dasharray="3 8"' });
  const fr = (it, i, a) => ({ ...it, fresh: 1, a: a + i * 0.03, b: a + 0.12 + i * 0.03 });
  s += key(84, 78);
  s += G(96, 136, 0.6, ropes(bowParts().map((it, i) => fr(it, i, 0.06)), { bg: '#fff', a: 0, b: 1 }));
  s += appear(lab(330, 212, 'Bowline', 'start', { size: 42, font: HEAD, weight: 700 }) + lab(330, 252, 'a loop', 'start', { size: 30, weight: 600 }), 0.26, 0.38, 8);
  s += row(300);
  s += G(96, 298, 0.58, pole() + ropes([clv.S(), clv.R1(), clv.R2(), clv.E({ z: -1 })].map((it, i) => fr(it, i, 0.36)), { bg: '#fff' }));
  s += appear(lab(330, 382, 'Clove hitch', 'start', { size: 42, font: HEAD, weight: 700 }) + lab(330, 422, 'a post', 'start', { size: 30, weight: 600 }), 0.58, 0.7, 8);
  s += row(466);
  const p = reefParts(0.8);
  s += G(120, 468, 0.42, ropes([p.Loop, p.Lt, p.Lr, p.Rt, p.Rin, p.Rout].map((it, i) => fr(it, i, 0.66)), { bg: '#fff' }));
  s += appear(lab(330, 548, 'Square knot', 'start', { size: 42, font: HEAD, weight: 700 }) + lab(330, 588, 'a bundle', 'start', { size: 30, weight: 600 }), 0.86, 0.97, 8);
  return svg(800, 650, s, 'A knot board with a rope border and a compass rose, showing the three knots: the bowline, a loop; the clove hitch, for a post; and the square knot, for a bundle. In every drawing the standing part is tan and the working end is red.');
}
