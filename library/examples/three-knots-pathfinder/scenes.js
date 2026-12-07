// Pictures for the PATH FINDER version of "Three knots worth knowing". Same look as the base piece (nautical rope-work plates:
// navy line art, tan rope with lay lines, the working end in red) and the same rope engine; the base's step strips, check
// pictures, four-words and rabbit pictures are used as they are (import * as B). New here: the map of choices drawn as rope (one
// line that splits into three, the newest strand red), the "jobs" picture, and one picture for each limit the document names.
import { mv, appear, pop, loop, svg } from '../../kit/scene.js';
import { path, box, dot, txt, uid } from '../../kit/media.js';
import { ropes, NAVY, TAN, RED } from '../three-knots/rope.js';
import * as B from '../three-knots/scenes.js';

export { B };
const PALE = B.PALE, PALE2 = B.PALE2, WHITE = '#FFFFFF', HEAD = "'Playfair Display', Georgia, serif", BODY = "'Source Sans 3', 'Helvetica Neue', Arial, sans-serif";
const T = (x, y, t, a, o) => txt(x, y, t, { font: BODY, size: 26, weight: 600, fill: NAVY, ...(typeof a === 'string' ? { anchor: a, ...(o || {}) } : a || {}) });
const t_ = (pts, o = {}) => ({ pts, c: 't', ...o });
const r_ = (pts, o = {}) => ({ pts, c: 'r', ...o });
const G = (tx, ty, k, inner) => `<g transform="translate(${tx} ${ty}) scale(${k})">${inner}</g>`;
const R = (items, bg = PALE) => ropes(items, { bg });
const arrow = (x1, y1, x2, y2, c = NAVY, sw = 5) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 15;
  return path(`M${x1} ${y1} L${x2} ${y2}`, { stroke: c, sw }) + path(`M${x2} ${y2} L${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)} M${x2} ${y2} L${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)}`, { stroke: c, sw });
};
const tick = (x, y) => dot(x, y, 17, { fill: NAVY }) + path(`M${x - 8} ${y} l6 7 l11 -14`, { stroke: '#fff', sw: 4 });
const cross = (x, y) => dot(x, y, 17, { fill: RED }) + path(`M${x - 7} ${y - 7} l14 14 M${x + 7} ${y - 7} l-14 14`, { stroke: '#fff', sw: 4 });
const badge = (kind, x, y, a, b, k = 2) => pop(G(x, y, k, kind === 'x' ? cross(0, 0) : tick(0, 0)), a, b, '50% 50%');
const fr = (list, a0 = 0.08, step = 0.07, len = 0.16) => list.map((it, i) => ({ ...it, fresh: 1, a: a0 + i * step, b: a0 + len + i * step }));
// a plate: the drawing's panel (600 x 420)
const plate = (inner, a = 0, b = 0.14) => appear(box(0, 0, 600, 420, { fill: PALE, stroke: NAVY, sw: 3, r: 14 }), a, b, 0) + inner;

// ---- the base's clove hitch geometry (local units, a post 78..152 wide), copied so the limits can draw it ----
const PX0 = 78, PX1 = 152;
const pole = () => `<path d="M${PX0} 28 V258 A37 9 0 0 0 ${PX1} 258 V28 Z" fill="${PALE2}" stroke="${NAVY}" stroke-width="2.5" stroke-linejoin="round"/>`
  + `<ellipse cx="${(PX0 + PX1) / 2}" cy="28" rx="37" ry="9" fill="#F4F7FA" stroke="${NAVY}" stroke-width="2.5"/>`;
const clv = {
  S: (o = {}) => t_([[8, 254], [80, 238], [110, 206], [140, 160], [148, 148]], { clip: [-60, 148], ...o }),
  R1: (o = {}) => r_([[82, 100], [116, 131], [150, 162]], { clip: [82, 148], ...o }),
  R2: (o = {}) => r_([[82, 152], [116, 183], [150, 214]], { clip: [82, 148], ...o }),
  E: (o = {}) => r_([[84, 188], [98, 172], [108, 160], [117, 150]], { z: -1, clip: [82, 148], ...o }),
};
const clove = (list) => list.map((it, i) => ({ ...it, fresh: 1, a: 0.1 + i * 0.07, b: 0.26 + i * 0.07 }));

// =============================== the limits, one picture each (600 x 420) ===============================
export const vg = {
  // a bowline can't be trusted where a failure could kill someone
  bLife() {
    const rock = `<path d="M600 36 L392 36 L372 84 L398 140 L366 196 L394 250 L368 312 L392 420 L600 420 Z" fill="${PALE2}" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"/>`
      + [[430, 90, 520, 120], [440, 170, 540, 196], [424, 260, 510, 284], [450, 346, 548, 372]].map(([a, b, c, d]) => path(`M${a} ${b} L${c} ${d}`, { stroke: NAVY, sw: 1.6, extra: ' opacity=".35"' })).join('');
    const kn = `<g transform="translate(63 352) rotate(-90) scale(.95)">${R(fr(B.bowParts(), 0.1, 0.06, 0.14))}</g>`;
    const bolt = dot(386, 210, 11, { fill: NAVY }) + dot(386, 210, 4, { fill: '#fff' });
    const carab = `<rect x="296" y="190" width="94" height="40" rx="20" fill="none" stroke="${NAVY}" stroke-width="7"/><path d="M386 198 l-2 -8" stroke="${NAVY}" stroke-width="5"/>`;
    return plate(rock, 0, 0.1) + kn + appear(bolt + carab, 0.5, 0.7, 0) + appear(T(40, 92, 'Mountain', 'start', { size: 35 }) + T(40, 130, 'climbing', 'start', { size: 35 }), 0.68, 0.84, 8) + badge('x', 190, 340, 0.82, 0.97);
  },
  // work loose when slack or when the load comes and goes; slip when pulled from the side
  bLoose() {
    const kn = G(70, 50, 1, R(fr(B.bowParts(), 0.1, 0.06, 0.14)));
    const ghost = `<ellipse cx="236" cy="268" rx="62" ry="80" fill="none" stroke="${NAVY}" stroke-width="3.5" stroke-dasharray="3 9" stroke-linecap="round"/>`;
    const upd = path('M440 76 V188', { stroke: NAVY, sw: 5 }) + path('M440 66 l-14 20 h28 Z M440 198 l-14 -20 h28 Z', { stroke: NAVY, sw: 5, fill: NAVY });
    return plate('', 0, 0.1) + kn + appear(ghost, 0.5, 0.62, 0) + appear(upd, 0.55, 0.7, 0) + appear(T(446, 238, 'Load comes', 'middle', { size: 33 }) + T(446, 274, 'and goes', 'middle', { size: 33 }), 0.62, 0.78, 8)
      + appear(arrow(318, 340, 472, 340, RED, 7) + T(392, 386, 'Pulled from the side', 'middle', { size: 31, fill: RED }), 0.66, 0.84, 10) + badge('x', 540, 60, 0.84, 0.98, 1.6);
  },
  // the clove hitch spills if the standing part is pulled hard in the wrong direction
  cSpill() {
    const k = 1.25, kn = G(40, 20, k, pole() + R(clove([clv.S(), clv.R1(), clv.R2(), clv.E()])));
    const ghost = `<g opacity=".55" stroke-dasharray="3 9" fill="none" stroke="${RED}" stroke-width="6" stroke-linecap="round"><path d="M${40 + 80 * k} ${20 + 100 * k - 60} q50 -24 100 -50"/><path d="M${40 + 80 * k} ${20 + 152 * k - 60} q60 -30 110 -80"/></g>`;
    return plate('', 0, 0.1) + kn + appear(ghost, 0.55, 0.72, 0) + appear(arrow(70, 372, 8, 262, RED, 8), 0.5, 0.7, 10)
      + appear(T(300, 100, 'Pulled hard', 'start', { size: 35, fill: RED }) + T(300, 140, 'the wrong way', 'start', { size: 35, fill: RED }) + T(300, 220, 'The turns spill', 'start', { size: 33 }) + T(300, 258, 'off the post', 'start', { size: 33 }), 0.66, 0.84, 8) + badge('x', 520, 340, 0.84, 0.98);
  },
  // unreliable on a square or rectangular post (seen from above)
  cSquare() {
    const around = (cx, cy, shape) => {
      const pts = [];
      if (shape === 'round') for (let a = 0; a <= 360; a += 30) pts.push([cx + 86 * Math.cos((a * Math.PI) / 180 - 1.2), cy + 86 * Math.sin((a * Math.PI) / 180 - 1.2)]);
      else { const h = 78; [[-h, -h], [0, -h - 8], [h, -h], [h + 8, 0], [h, h], [0, h + 8], [-h, h], [-h - 8, 0], [-h, -h]].forEach(([x, y]) => pts.push([cx + x, cy + y])); }
      return pts;
    };
    const rnd = `${dot(150, 200, 58, { fill: PALE2, stroke: NAVY, sw: 3 })}`, sq = `${box(360, 140, 120, 120, { fill: PALE2, stroke: NAVY, sw: 3, r: 4 })}`;
    const rope1 = R(fr([t_(around(150, 200, 'round'))], 0.1, 0.1, 0.3).concat([{ ...r_([[236, 160], [262, 130], [290, 120]]), fresh: 1, a: 0.4, b: 0.5 }]));
    const rope2 = R(fr([t_(around(420, 200, 'sq'))], 0.2, 0.1, 0.3).concat([{ ...r_([[498, 200], [530, 214], [556, 240]]), fresh: 1, a: 0.5, b: 0.6 }]));
    return plate(rnd + sq, 0, 0.1) + rope1 + rope2 + appear(T(150, 334, 'Round post', 'middle', { size: 35 }) + T(420, 334, 'Square post', 'middle', { size: 35, fill: RED }), 0.6, 0.78, 8)
      + badge('ok', 150, 372, 0.78, 0.92, 1.3) + badge('x', 420, 372, 0.84, 0.98, 1.3) + appear(arrow(500, 120, 540, 90, RED, 6), 0.7, 0.84, 6);
  },
  // two ropes, a load, the knot capsizes; the document says use a sheet bend
  sJoin() {
    const lk = (cx, w) => [{ pts: [[cx - 70, 200], [cx - 52, 168], [cx - 12, 158], [cx + 20, 160]], z: 0 }];
    const A1 = t_([[10, 200], [100, 200], [140, 200], [170, 200], [185, 172], [220, 160], [262, 170], [286, 200]], { fresh: 1, a: 0.1, b: 0.32 });
    const A2 = t_([[286, 200], [262, 236], [220, 242], [185, 232], [170, 200]], { fresh: 1, a: 0.28, b: 0.4 });
    const Bt = t_([[590, 200], [500, 200], [440, 200], [400, 200], [370, 168], [330, 158], [290, 170], [272, 200], [290, 232], [330, 244], [370, 232], [400, 200]], { fresh: 1, a: 0.34, b: 0.6 });
    const thick = ropes([A1, A2], { bg: PALE, w: 22 }), thin = ropes([Bt], { bg: PALE, w: 10 });
    const patch = ropes([{ pts: [[262, 170], [275, 178], [286, 200]], c: 't' }], { bg: PALE, w: 22 });
    return plate('', 0, 0.1) + thick + thin + appear(patch, 0.55, 0.6, 0)
      + appear(arrow(120, 300, 36, 300, NAVY, 7) + arrow(480, 300, 566, 300, NAVY, 7) + T(300, 312, 'Load', 'middle', { size: 33 }), 0.6, 0.76, 8)
      + appear(arrow(330, 128, 396, 80, RED, 7) + T(414, 70, 'Free end pulled', 'start', { size: 31, fill: RED }) + T(414, 106, 'outward', 'start', { size: 31, fill: RED }), 0.7, 0.84, 8)
      + appear(T(280, 398, 'Different thicknesses', 'middle', { size: 31 }), 0.64, 0.8, 6) + badge('x', 548, 340, 0.84, 0.98, 1.6);
  },
  // not suitable for supporting weight
  sWeight() {
    const beam = box(120, 20, 360, 26, { fill: PALE2, stroke: NAVY, sw: 3, r: 4 });
    const ropeTop = t_([[300, 46], [300, 120], [300, 170]], { fresh: 1, a: 0.1, b: 0.3 });
    const ropeBot = t_([[300, 250], [300, 300], [300, 330]], { fresh: 1, a: 0.3, b: 0.5 });
    const link = (cx, cy, z, c = 't') => ({ pts: [[cx, cy - 46], [cx + 30, cy - 32], [cx + 36, cy], [cx + 30, cy + 32], [cx, cy + 46], [cx - 30, cy + 32], [cx - 36, cy], [cx - 30, cy - 32], [cx, cy - 46]], c, z, fresh: 1, a: 0.4, b: 0.6 });
    const knot = R([link(300, 190, 0), { ...link(300, 232, 1), c: 'r' }]);
    const wt = `<path d="M262 340 h76 l16 66 h-108 Z" fill="${NAVY}" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"/>${path('M288 342 v-12 a12 12 0 0 1 24 0 v12', { stroke: NAVY, sw: 5 })}`;
    return plate(beam, 0, 0.1) + R([ropeTop, ropeBot]) + knot + appear(wt, 0.5, 0.7, -20) + appear(T(376, 384, 'A weight', 'start', { size: 35 }), 0.7, 0.84, 8) + appear(arrow(462, 150, 462, 250, NAVY, 7), 0.68, 0.82, -8) + badge('x', 530, 90, 0.84, 0.98);
  },
};
// two separate pictures in one scene: side by side on a wide screen, one above the other on a phone (CSS .pair in the piece)
const wide = (a, b, label) => `<div class="pair">${svg(600, 420, a, label)}${svg(600, 420, b, '')}</div>`;
export const limitPic = (name, label) => () => svg(600, 420, vg[name](), label);
export const checkPic = (a, b, label) => () => wide(vg[a](), vg[b](), label);

// =============================== the jobs picture (first question) ===============================
// wide: three plates in a row; phone: three rows, so each knot stays big enough to read
export function jobs() {
  const fresh = (list, a) => fr(list, a, 0.04, 0.12);
  const bow = (a) => R(fresh(B.bowParts(), a), WHITE);
  const clo = (a) => pole() + R(clove([clv.S(), clv.R1(), clv.R2(), clv.E()]).map((it, i) => ({ ...it, a: a + i * 0.04, b: a + 0.12 + i * 0.04 })), WHITE);
  const rp = B.reefParts(0.9), reef = (a) => B.bundle() + R(fr([rp.Loop, rp.Lt, rp.Lr, rp.Rt, rp.Rin, rp.Rout], a, 0.04, 0.12), WHITE);
  const jobsList = [
    { cap: 'A loop', sub: 'at the end of a rope', k: 0.72, gx: 126, gy: 34, art: bow(0.06), pp: [50, 34] },
    { cap: 'A post', sub: 'a rail or a pole', k: 0.72, gx: 118, gy: 30, art: clo(0.3), pp: [56, 4] },
    { cap: 'A bundle', sub: 'two ends of one rope', k: 0.8, gx: 100, gy: 24, art: reef(0.52), pp: [66, 2] },
  ];
  let wideS = '';
  jobsList.forEach((j, i) => {
    const x = 18 + i * 392, a = 0.04 + i * 0.22;
    wideS += appear(box(x, 14, 372, 352, { fill: WHITE, stroke: NAVY, sw: 3, r: 12 }), a, a + 0.1, 12) + G(x + j.gx, 14 + j.gy, j.k, j.art)
      + appear(T(x + 186, 306, j.cap, 'middle', { size: 38, weight: 700, font: HEAD }) + T(x + 186, 340, j.sub, 'middle', { size: 25, weight: 600, fill: '#44556B' }), a + 0.1, a + 0.2, 8);
  });
  let phoneS = '';
  jobsList.forEach((j, i) => {
    const y = 8 + i * 226, a = 0.04 + i * 0.22;
    phoneS += appear(box(8, y, 584, 210, { fill: WHITE, stroke: NAVY, sw: 3, r: 12 }), a, a + 0.1, 12) + G(j.pp[0], y + j.pp[1], 0.62, j.art)
      + appear(T(300, y + 96, j.cap, 'start', { size: 50, weight: 700, font: HEAD }) + T(300, y + 140, j.sub, 'start', { size: 29, weight: 600, fill: '#44556B' }), a + 0.1, a + 0.2, 8);
  });
  const lbl = 'Three jobs, three knots: a fixed loop at the end of a rope, a rope tied to a post, and a bundle bound with the two ends of a single rope.';
  return svg(1200, 380, wideS, lbl).replace('<svg ', '<svg class="sd" ') + svg(600, 700, phoneS, lbl).replace('<svg ', '<svg class="sp" ');
}

// =============================== the map of choices, drawn as rope ===============================
const COL = { q: 92, k: 326, c: 536, l: 700 }, LW = 236, LH = 54;
const BANDS = [
  { id: 'bowline', y: 150, name: 'Bowline', chk: 'bowline-check', leaves: [['b-life', 'Not for a life', 1], ['b-loose', 'Can work loose', 1], ['b-ok', 'Check the knot', 0]] },
  { id: 'clove', y: 400, name: 'Clove hitch', chk: 'clove-check', leaves: [['c-spill', 'Can spill', 1], ['c-square', 'Square post', 1], ['c-ok', 'Check the knot', 0]] },
  { id: 'square', y: 650, name: 'Square knot', chk: 'square-check', leaves: [['s-join', 'Not for joining', 1], ['s-weight', 'Not for weight', 1], ['s-ok', 'Check the knot', 0]] },
];
const ROW = 78;
const smooth = (pts) => { // a Catmull-Rom path for the dotted ghost strands
  const P = [pts[0], ...pts, pts[pts.length - 1]]; let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < P.length - 2; i++) { const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]]; d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`; }
  return d;
};
const knotIcon = {
  bowline: (cx, cy) => G(cx - 137 * 0.36, cy - 109 * 0.36, 0.36, ropes(B.bowParts(), { bg: WHITE })),
  clove: (cx, cy) => G(cx - 103 * 0.34, cy - 147 * 0.34, 0.34, pole() + ropes([clv.S(), clv.R1(), clv.R2(), clv.E()], { bg: WHITE })),
  square: (cx, cy) => { const p = B.reefParts(0.9); return G(cx - 110 * 0.32, cy - 160 * 0.32, 0.32, B.bundle() + ropes([p.Loop, p.Lt, p.Lr, p.Rt, p.Rin, p.Rout], { bg: WHITE })); },
};
const lrope = (d, tone) => {
  const m = uid('em'), c = tone === 'r' ? RED : TAN, cd = tone === 'r' ? '#6E1F14' : '#8E6E3C', on = tone === 'r' ? 'style="--a:3;--b:4"' : 'style="--a:0.04;--b:0.62"';
  return `<g class="dw" ${on}><mask id="${m}" maskUnits="userSpaceOnUse" x="0" y="0" width="960" height="800"><path d="${d}" fill="none" stroke="#fff" stroke-width="34" stroke-linecap="round" pathLength="1"/></mask></g>`
    + `<g mask="url(#${m})"><path d="${d}" fill="none" stroke="${NAVY}" stroke-width="15.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${cd}" stroke-width="9" stroke-dasharray="1.4 5.6" opacity=".5"/></g>`;
};
const lit = (id, cx, cy, pin, inner) => mv(inner, 0, 0.5, { s: 0.5, o: 0 }, {}, { origin: [cx, cy] }).replace('<g class="k"', `<g data-node="${id}" data-pin="${pin}" class="k"`);
export function map() {
  const edges = []; // [from, to, pts]
  const q1 = [COL.q + 46, 400];
  BANDS.forEach((b) => {
    edges.push(['job', b.id, [q1, [COL.q + 112, 400], [COL.k - 150, b.y], [COL.k - 58, b.y]]]);
    edges.push([b.id, b.chk, [[COL.k + 58, b.y], [COL.k + 110, b.y], [COL.c - 90, b.y], [COL.c - 34, b.y]]]);
    b.leaves.forEach(([id], i) => { const y = b.y + (i - 1) * ROW; edges.push([b.chk, id, [[COL.c + 34, b.y], [COL.c + 62, b.y + (y - b.y) * 0.25], [COL.l - 46, y], [COL.l, y]]]); });
  });
  let s = box(8, 8, 944, 784, { fill: WHITE, stroke: NAVY, sw: 3, r: 18 });
  // bands (tint behind each knot's branch, lit once the knot is reached)
  BANDS.forEach((b) => { s += mv(box(236, b.y - 122, 706, 244, { fill: PALE, r: 16 }), 0, 0.4, { o: 0 }, {}, {}).replace('<g class="k"', `<g data-band="${b.id}" class="k"`); });
  // ghost strands
  edges.forEach(([, , pts]) => { s += path(smooth(pts), { stroke: '#9DB0C8', sw: 5, extra: ' stroke-dasharray="2 12"' }); });
  // ghost nodes
  s += dot(COL.q, 400, 46, { fill: WHITE, stroke: NAVY, sw: 3 });
  BANDS.forEach((b) => {
    s += dot(COL.k, b.y, 56, { fill: WHITE, stroke: NAVY, sw: 3 }) + dot(COL.c, b.y, 34, { fill: WHITE, stroke: NAVY, sw: 3 });
    b.leaves.forEach(([, label, limit], i) => { const y = b.y + (i - 1) * ROW; s += box(COL.l, y - LH / 2, LW, LH, { fill: limit ? '#FBF1EE' : PALE, stroke: limit ? RED : NAVY, sw: 3, r: 14 }) + T(COL.l + LW / 2, y + 9, label, 'middle', { size: 25, weight: 700, fill: limit ? RED : NAVY }); });
  });
  // lit strands: tan, and red (where the reader has got to); a light rope (a masked stroke with lay marks) keeps the page small
  edges.forEach(([a, b2, pts]) => {
    ['t', 'r'].forEach((tone) => { s += `<g data-edge="${a}>${b2}" data-tone="${tone}">${lrope(smooth(pts), tone)}</g>`; });
  });
  // lit nodes
  s += lit('job', COL.q, 400, `${COL.q},${400 - 68}`, dot(COL.q, 400, 46, { fill: NAVY, stroke: NAVY, sw: 3 }));
  BANDS.forEach((b) => {
    s += lit(b.id, COL.k, b.y, `${COL.k},${b.y - 80}`, dot(COL.k, b.y, 56, { fill: '#F4E7CA', stroke: NAVY, sw: 4 }));
    s += lit(b.chk, COL.c, b.y, `${COL.c},${b.y - 56}`, dot(COL.c, b.y, 34, { fill: NAVY, stroke: NAVY, sw: 3 }) + T(COL.c, b.y + 12, '?', 'middle', { size: 36, weight: 800, fill: '#fff', font: HEAD }));
    b.leaves.forEach(([id, label, limit], i) => { const y = b.y + (i - 1) * ROW;
      s += lit(id, COL.l + LW / 2, y, `${COL.l + LW - 8},${y - LH / 2 - 4}`, box(COL.l, y - LH / 2, LW, LH, { fill: limit ? RED : NAVY, stroke: limit ? RED : NAVY, sw: 3, r: 14 }) + T(COL.l + LW / 2, y + 9, label, 'middle', { size: 25, weight: 700, fill: '#fff' })); });
  });
  // icons and labels on top
  s += T(COL.q, 392, 'The', 'middle', { size: 25, weight: 700, fill: '#fff' }) + T(COL.q, 420, 'job', 'middle', { size: 25, weight: 700, fill: '#fff' });
  BANDS.forEach((b) => {
    s += knotIcon[b.id](COL.k, b.y) + T(COL.k, b.y + 84, b.name, 'middle', { size: 27, weight: 700, font: HEAD });
    s += T(COL.c, b.y + 62, 'your case', 'middle', { size: 22, weight: 600, fill: '#44556B' });
  });
  // you-are-here pin (red, the working end)
  s += `<g data-ring class="pin" transform="translate(${COL.q} 332)">${loop(`<path d="M0 0 C-17 -22 -18 -34 0 -34 C18 -34 17 -22 0 0 Z" transform="translate(0 38)" fill="${RED}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>${dot(0, 12, 6, { fill: '#fff' })}`, 'bob', { origin: '50% 100%' })}</g>`;
  return svg(960, 800, s, 'A map of the choices drawn as rope: one line from the job splits into three, one for each knot. Each knot leads to a check of your case, and each check leads to a verdict, either a limit of the knot or the way to check the knot is right. The strand you have just taken is red.');
}
