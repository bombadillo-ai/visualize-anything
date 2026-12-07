// Pictures for "How to read a nutrition label" as an EXPLORER. Look: a supermarket shelf (the base piece's look).
// The one big picture is the label itself, drawn large (stage()); choosing a part dims the rest of the label, lifts that band,
// draws a leader to the numbered tag and opens the part's card, whose own picture shows what the document says about it.
// Only numbers from the document are used (280 calories, four servings, 1 cup, 4.5 g and 23% and 9 g and 46%, sodium 37% and 74%,
// fiber 14%, calcium 25%, the 5% and 20% marks, 2,000 calories a day); 1,120 = 4 x 280 as in the document. Everything else is a grey blank.
import { mv, appear, pop, enter, drawOn, loop, svg } from '../../kit/scene.js';
import { path, box, dot, txt } from '../../kit/media.js';
import * as B from '../nutrition-label/scenes.js';

const { INK, RED, GREEN, YEL, BLUE, GREY, PALE, labelRows } = B;
const NAR = "'Archivo Narrow','Arial Narrow',Arial,sans-serif", BLK = "'Archivo Black','Arial Black',Impact,sans-serif";
const T = (x, y, t, o = {}) => txt(x, y, t, { font: NAR, size: 30, weight: 700, fill: INK, ...o });
const sweep = (r, a, b, fill = YEL) => mv(box(r.x, r.y, r.w, r.h, { fill, extra: ' opacity=".55"' }), a, b, { sx: 0, o: 0 }, {}, { origin: [r.x, r.y] });

// ---------- the stage: the whole label, big, with one overlay per part ----------
const K = 1.1, OX = 24, OY = 18;
const IDS = ['title', 'serv', 'r1', 'amt', 'cal', 'r2', 'dvh', 'fat', 'sat', 'trans', 'chol', 'sod', 'carb', 'fib', 'sug', 'add', 'pro', 'r3', 'vitd', 'calc', 'iron', 'pot', 'r4', 'foot'];
const L = labelRows(IDS, { x: OX, y: OY, k: K });
const R = OX + 400 * K, HX = R + 96;
export const STAGE_W = 620, STAGE_H = Math.round(OY + L.h + 24);
const rows = (...ids) => ids.map((id) => L.at(id));
const strip = () => { const a = L.at('dvh'), b = L.at('pot'); return { x: R - 104, y: a.y, w: 104, h: b.y + b.h - a.y, cy: (a.y + b.y + b.h) / 2 }; };
// per part: the rows it lifts, where its numbered tag sits, the colour of its highlight, and the box a phone crops to
const GEO = [
  { rects: rows('serv'), tone: 'yel', hl: YEL },
  { rects: rows('cal'), tone: 'yel', hl: YEL },
  { rects: rows('dvh', 'sod'), tone: 'yel', hl: YEL },
  { rects: rows('sat', 'sod', 'add'), tone: 'red', hl: '#FFB3BC' },
  { rects: rows('fib', 'vitd', 'calc', 'iron', 'pot'), tone: 'green', hl: '#A9E3C0' },
  { rects: rows('foot'), tone: 'yel', hl: YEL },
];
GEO.forEach((g) => {
  const ys = g.rects.map((r) => r.cy), x0 = Math.min(...g.rects.map((r) => r.x)), y0 = Math.min(...g.rects.map((r) => r.y)), y1 = Math.max(...g.rects.map((r) => r.y + r.h));
  g.box = [OX, y0, STAGE_W - OX, y1 - y0];
  g.cx = (OX + R) / 2; g.cy = (y0 + y1) / 2;
  if (g.down) g.hot = [R - 52, OY + L.h + 38]; else g.hot = [HX, ys.reduce((a, b) => a + b, 0) / ys.length];
});
// what the piece needs: hot [x,y], focus [x,y,w,h], tone
export const GEOMETRY = GEO.map((g) => ({ hot: g.hot.map(Math.round), focus: g.box.map(Math.round), tone: g.tone }));

function overlay(g, i) {
  const clip = `<clipPath id="nxc${i}">${g.rects.map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}"/>`).join('')}</clipPath>`;
  let s = mv(box(OX, OY, 400 * K, L.h, { fill: '#fff' }), 0, 0.22, { o: 0 }, { o: 0.7 });
  const lifted = g.rects.map((r) => box(r.x + 5, r.y + 6, r.w, r.h, { fill: INK, extra: ' opacity=".28"' })).join('')
    + `<g clip-path="url(#nxc${i})">${L.bg}${L.fg}</g>`
    + g.rects.map((r, k) => sweep(r, 0.22 + 0.06 * k, 0.46 + 0.06 * k, g.hl)).join('');
  s += mv(lifted, 0.06, 0.3, { s: 1 }, { s: 1.03 }, { origin: [g.cx, g.cy] });
  // the leader: a tick from each lifted row to a spine, then to the numbered tag
  let lead = '';
  const c = g.tone === 'red' ? RED : g.tone === 'green' ? GREEN : INK;
  if (g.down) {
    const r = g.rects[0];
    lead = path(`M ${R - 52} ${r.y + r.h} L ${R - 52} ${g.hot[1] - 26}`, { stroke: c, sw: 4 }) + dot(R - 52, r.y + r.h, 7, { fill: c });
  } else {
    const sx = R + 38, ys = g.rects.map((r) => r.cy), lo = Math.min(...ys, g.hot[1]), hi = Math.max(...ys, g.hot[1]);
    lead = g.rects.map((r) => path(`M ${R - 4} ${r.cy} L ${sx} ${r.cy}`, { stroke: c, sw: 4 }) + dot(R - 4, r.cy, 7, { fill: c })).join('')
      + path(`M ${sx} ${lo} L ${sx} ${hi}`, { stroke: c, sw: 4 }) + path(`M ${sx} ${g.hot[1]} L ${g.hot[0] - 28} ${g.hot[1]}`, { stroke: c, sw: 4 });
  }
  s += drawOn(lead, 0.4, 0.72);
  return { clip, g: `<g class="ov" data-part="${i}" style="--p:1">${s}</g>` };
}

export function stage() {
  const ov = GEO.map(overlay);
  const s = `<defs>${ov.map((o) => o.clip).join('')}</defs>` + L.bg + mv(L.fg, 0, 0.5, { y: 26, o: 0 }, {}) + ov.map((o) => o.g).join('')
   ;
  return svg(STAGE_W, STAGE_H, s, 'The whole sample Nutrition Facts label for frozen lasagna, drawn large, with six numbered tags in reading order: 1 servings, 2 calories, 3 percent daily value, 4 get less of, 5 get more of, 6 the footnote. Choosing a tag lifts that part of the label and dims the rest.');
}

// ---------- the intro picture: how the tags read ----------
export const heroPic = B.hero;

// ---------- cups ----------
function cup(cx, top, s = 1) {
  const wAt = (t) => (98 - 24 * t) * s;
  const band = (a, b, fill) => path(`M ${cx - wAt(a) / 2} ${top + 100 * s * a} L ${cx + wAt(a) / 2} ${top + 100 * s * a} L ${cx + wAt(b) / 2} ${top + 100 * s * b} L ${cx - wAt(b) / 2} ${top + 100 * s * b} Z`, { fill });
  return band(0.22, 0.5, '#F6E3B4') + band(0.5, 0.74, '#C8402A') + band(0.74, 0.96, '#E8A04A')
    + path(`M ${cx + 49 * s} ${top + 22 * s} C ${cx + 92 * s} ${top + 20 * s} ${cx + 92 * s} ${top + 72 * s} ${cx + 40 * s} ${top + 74 * s}`, { stroke: INK, sw: 5 })
    + path(`M ${cx - 49 * s} ${top} L ${cx + 49 * s} ${top} L ${cx + 37 * s} ${top + 100 * s} L ${cx - 37 * s} ${top + 100 * s} Z`, { stroke: INK, sw: 5 });
}

// ===== 1 servings: the package divided into four servings; one cup is one; two cups double everything =====
export function servings() {
  let s = '';
  s += mv(box(20, 30, 360, 230, { fill: '#E9B65A', stroke: INK, sw: 5, r: 10 }), 0, 0.12, { o: 0, y: 20 }, {});
  s += drawOn(path('M 200 30 L 200 260', { stroke: INK, sw: 5 }) + path('M 20 145 L 380 145', { stroke: INK, sw: 5 }), 0.1, 0.3);
  [[20, 30], [200, 30], [20, 145], [200, 145]].forEach(([x, y], i) => { s += pop(box(x + 8, y + 8, 164, 99, { fill: '#C8402A', stroke: INK, sw: 3, r: 6 }) + T(x + 90, y + 72, '1 cup', { size: 34, fill: '#fff' }), 0.18 + 0.07 * i, 0.3 + 0.07 * i, '50% 50%'); });
  s += appear(T(200, 308, '4 servings per container', { size: 36 }), 0.4, 0.5, 10);
  s += pop(cup(530, 34, 1), 0.46, 0.58) + appear(T(640, 74, '1 serving', { size: 38, anchor: 'start' }) + T(640, 116, '= 1 cup', { size: 38, anchor: 'start', fill: RED }), 0.5, 0.62, 10);
  s += appear(path('M 20 338 L 780 338', { stroke: INK, sw: 3, extra: ' stroke-dasharray="3 9"' }), 0.56, 0.64, 0);
  s += pop(cup(90, 352, 0.8), 0.62, 0.72) + pop(cup(190, 352, 0.8), 0.68, 0.78);
  s += appear(T(140, 472, '2 cups = 2 servings', { size: 30 }), 0.7, 0.8, 8);
  s += pop(txt(310, 420, '× 2', { font: BLK, size: 64, fill: RED }), 0.76, 0.86, '50% 50%');
  s += appear(T(420, 392, 'double everything:', { size: 30, anchor: 'start' }) + T(420, 428, '4.5 g → 9 g', { size: 34, anchor: 'start', fill: RED }) + T(420, 464, '23% → 46%', { size: 34, anchor: 'start', fill: RED }), 0.84, 0.97, 10);
  return svg(800, 480, s, 'A lasagna package divided into four servings, each one cup. Below, two cups are two servings, so everything doubles: 4.5 grams of saturated fat becomes 9 grams, and 23 percent daily value becomes 46 percent.');
}

// ===== 2 calories: 280 a serving, four servings in the package = 1,120; 2,000 a day is the general guide =====
export function calories() {
  let s = '';
  [0, 1, 2, 3].forEach((i) => {
    const x = 20 + i * 190, a = 0.04 + 0.12 * i;
    s += mv(box(x, 40, 170, 110, { fill: BLUE, stroke: INK, sw: 4, r: 6 }) + T(x + 85, 108, '280', { font: BLK, size: 56, fill: '#fff' }) + T(x + 12, 30, 'serving ' + (i + 1), { size: 24, anchor: 'start', fill: '#555' }), a, a + 0.12, { y: -40, o: 0 }, {});
    s += appear(T(x + 85, 196, ['280', '560', '840', '1,120'][i], { size: 34, fill: i === 3 ? RED : INK }), a + 0.08, a + 0.18, 8);
  });
  s += appear(T(400, 250, '4 servings in the whole package: 4 × 280 = 1,120', { size: 34 }), 0.56, 0.68, 8);
  // against the day: 2,000 calories a day
  s += appear(T(20, 316, 'The FDA’s general guide for a day', { size: 30, anchor: 'start' }), 0.62, 0.72, 8);
  s += mv(box(20, 340, 760, 62, { fill: PALE, stroke: INK, sw: 4, r: 8 }), 0.64, 0.74, { o: 0 }, {});
  s += mv(box(24, 344, 752 * 0.56, 54, { fill: BLUE, r: 5 }), 0.7, 0.92, { sx: 0, o: 0 }, {}, { origin: [24, 371] });
  s += appear(T(24, 440, '0', { size: 28, anchor: 'start' }) + T(776, 440, '2,000 calories a day', { size: 30, anchor: 'end', fill: RED }), 0.8, 0.92, 8);
  s += pop(T(24 + 752 * 0.56, 332, '1,120', { size: 30, fill: BLUE }), 0.86, 0.97, '50% 100%');
  return svg(800, 470, s, 'Four boxes marked 280 calories, one for each serving in the package, with running totals 280, 560, 840 and 1,120. Below, a bar for the 2,000 calories a day used as a general guide, with 1,120 marked on it.');
}

// ===== 3 %DV: one 0 to 100 scale for every nutrient: 5% or less low, 20% or more high; sodium 37, two servings 74 =====
export function dv() {
  const s0 = 40, sw = 720, X = (p) => s0 + sw * p / 100, by = 210, bh = 62;
  let s = appear(T(400, 70, 'every nutrient on the same scale for the day', { size: 34 }), 0, 0.1, 8);
  s += mv(box(X(0), by, sw, bh, { fill: PALE, stroke: INK, sw: 4 }), 0.08, 0.18, { o: 0 }, {});
  s += mv(box(X(0) + 2, by + 2, X(5) - X(0), bh - 4, { fill: GREEN }), 0.16, 0.3, { sx: 0, o: 0 }, {}, { origin: [X(0), by] });
  s += mv(box(X(20), by + 2, X(100) - X(20) - 2, bh - 4, { fill: RED }), 0.22, 0.4, { sx: 0, o: 0 }, {}, { origin: [X(20), by] });
  s += appear(T(s0, by - 48, '5% or less: low', { size: 32, anchor: 'start', fill: GREEN }), 0.3, 0.4, 8);
  s += appear(T(s0 + sw, by - 48, '20% or more: high', { size: 32, anchor: 'end', fill: RED }), 0.36, 0.46, 8);
  s += T(X(0), by + bh + 36, '0%', { size: 28, anchor: 'start' }) + T(X(100), by + bh + 36, '100%', { size: 28, anchor: 'end' });
  const pin = (x, lbl, c, dy = 0) => path(`M ${x} ${by - 6} L ${x} ${by + bh + 90 + dy}`, { stroke: c, sw: 5 }) + path(`M ${x - 14} ${by - 22} L ${x + 14} ${by - 22} L ${x} ${by - 4} Z`, { fill: c }) + T(x, by + bh + 126 + dy, lbl, { size: 32, fill: c });
  s += mv(pin(X(37), 'sodium 37%', INK), 0.46, 0.64, { y: -90, o: 0 }, {});
  s += mv(pin(X(74), '2 servings: 74%', BLUE, 0), 0.7, 0.92, { x: X(37) - X(74), o: 0 }, {});
  s += appear(T(400, 440, 'the label does the maths', { size: 32, fill: '#555' }), 0.86, 0.97, 8);
  return svg(800, 450, s, 'A scale from 0 to 100 percent for the day, with a short green low zone (5 percent or less) and a long red high zone (20 percent or more). Sodium is pinned at 37 percent, in the high zone, and two servings slide the pin to 74 percent.');
}

// ===== 4 get less of: three red tags, lower is better; added sugars sit inside total sugars =====
export function less() {
  let s = '';
  ['saturated fat', 'sodium', 'added sugars'].forEach((n, i) => { const y = 28 + i * 92, a = 0.04 + 0.09 * i; s += enter(B.flag(20, y + 32, 'LESS', 'red') + T(160, y + 44, n, { size: 38, anchor: 'start', fill: RED }), a, a + 0.12, -80, 0); });
  s += mv(path('M 400 340 L 40 340', { stroke: RED, sw: 16 }) + path('M 52 306 L 8 340 L 52 374 Z', { fill: RED, stroke: RED, sw: 5 }), 0.34, 0.5, { sx: 0, o: 0 }, {}, { origin: [400, 340] });
  s += appear(T(20, 420, 'lower %DV is the better direction', { size: 32, anchor: 'start', fill: RED }), 0.46, 0.58, 8);
  // nested boxes: added sugars inside total sugars
  s += mv(box(440, 30, 340, 330, { fill: '#FFF4C2', stroke: INK, sw: 4, r: 8 }) + T(458, 76, 'total sugars', { size: 34, anchor: 'start' }) + T(458, 126, 'natural sugar', { size: 26, anchor: 'start', fill: '#555' }) + T(458, 156, 'in milk and fruit', { size: 26, anchor: 'start', fill: '#555' }), 0.4, 0.58, { o: 0, y: 20 }, {});
  s += pop(box(462, 196, 296, 140, { fill: RED, stroke: INK, sw: 4, r: 8 }) + T(610, 252, 'added sugars', { size: 36, fill: '#fff' }) + T(610, 296, 'put in during processing', { size: 24, fill: '#fff' }), 0.62, 0.8, '50% 50%');
  return svg(800, 450, s, 'Three red LESS tags: saturated fat, sodium and added sugars, with a red arrow pointing toward lower percent daily value. On the right, a box for total sugars, which also counts natural sugar in milk and fruit, holds a smaller red box for added sugars.');
}

// ===== 5 get more of: five green rows, higher is better; fibre 14%, calcium 25%, the rest blank =====
export function more() {
  const X0 = 345, W = 405;
  let s = '';
  [['dietary fiber', 14], ['vitamin D', null], ['calcium', 25], ['iron', null], ['potassium', null]].forEach(([n, v], i) => {
    const y = 24 + i * 64, a = 0.04 + 0.08 * i;
    s += enter(B.flag(20, y + 26, 'MORE', 'green') + T(146, y + 38, n, { size: 28, anchor: 'start', fill: GREEN }), a, a + 0.1, -70, 0);
    s += mv(box(X0, y + 6, W, 40, { fill: PALE, stroke: INK, sw: 3, r: 6 }), a + 0.04, a + 0.14, { o: 0 }, {});
    if (v) s += mv(box(X0 + 2, y + 8, (W - 4) * v / 100, 36, { fill: GREEN, r: 4 }), 0.46, 0.7, { sx: 0, o: 0 }, {}, { origin: [X0, y + 26] }) + pop(T(X0 + (W - 4) * v / 100 + 12, y + 40, v + '%', { size: 32, anchor: 'start', fill: GREEN }), 0.64, 0.76, '0% 50%');
    else s += appear(box(X0 + 12, y + 22, 90, 8, { fill: GREY, r: 4 }), a + 0.08, a + 0.16, 0);
  });
  s += mv(path('M 40 392 L 740 392', { stroke: GREEN, sw: 16 }) + path('M 730 358 L 786 392 L 730 426 Z', { fill: GREEN, stroke: GREEN, sw: 5 }), 0.74, 0.88, { sx: 0, o: 0 }, {}, { origin: [40, 392] });
  s += appear(T(40, 448, 'lower', { size: 30, anchor: 'start' }) + T(400, 448, '%DV: higher is better', { size: 34, fill: GREEN }) + T(786, 448, 'higher', { size: 30, anchor: 'end', fill: GREEN }), 0.82, 0.96, 8);
  return svg(800, 470, s, 'Five green MORE rows: dietary fiber, vitamin D, calcium, iron and potassium, each on a 0 to 100 percent track. Fiber fills to 14 percent and calcium to 25 percent; the others are blank. A green arrow underneath points toward higher percent daily value.');
}

// ===== 6 footnote: the top changes from food to food, the bottom does not =====
function mini(x, y, w, h, seed) {
  const r = seed.map((len, i) => box(x + 14, y + 62 + i * 28, len * (w - 28), 11, { fill: GREY, r: 5 }) + box(x + w - 56, y + 62 + i * 28, 42, 11, { fill: GREY, r: 5 })).join('');
  return { bg: box(x, y, w, h, { fill: '#fff', stroke: INK, sw: 4 }), top: box(x + 14, y + 16, seed[0] * (w - 28) * 0.9, 20, { fill: INK, r: 3 }) + r,
    foot: { x: x + 8, y: y + h - 70, w: w - 16, h: 58 }, txt: txt(x + w / 2, y + h - 30, '2,000 calories a day', { font: NAR, size: 22, weight: 700, fill: INK }) };
}
export function footnote() {
  let s = '';
  [[20, [0.9, 0.5, 0.75, 0.4, 0.8]], [285, [0.55, 0.85, 0.35, 0.7, 0.45]], [550, [0.75, 0.4, 0.9, 0.55, 0.3]]].forEach(([x, seed], i) => {
    const m = mini(x, 24, 230, 250, seed), a = 0.04 + 0.1 * i;
    s += m.bg + mv(m.top, a, a + 0.14, { y: -24, o: 0 }, {}) + sweep(m.foot, 0.46 + 0.06 * i, 0.62 + 0.06 * i) + m.txt;
  });
  s += appear(T(20, 318, 'the top changes from food to food', { size: 32, anchor: 'start' }), 0.3, 0.42, 8);
  s += appear(T(780, 318, 'the bottom does not', { size: 32, anchor: 'end', fill: RED }), 0.64, 0.76, 8);
  s += mv(box(20, 352, 760, 84, { fill: YEL, stroke: INK, sw: 4, r: 6 }) + pop(T(400, 408, '2,000 calories a day', { font: BLK, size: 44 }), 0.8, 0.92, '50% 50%'), 0.76, 0.86, { sx: 0, o: 0 }, {}, { origin: [20, 394] });
  s += appear(T(400, 466, 'one reference diet behind every percentage', { size: 28, fill: '#555' }), 0.9, 0.99, 8);
  return svg(800, 480, s, 'Three small labels with different tops, drawn as grey bars, and the same footnote highlighted at the bottom of each. Below, the footnote’s figure in a yellow band: 2,000 calories a day, the one reference diet behind every percentage.');
}

// ===== 7 putting it together: one serving against two on one 0 to 100 scale =====
export function together() {
  const BW = 740, BX = 30;
  const block = (y0, lbl, g, pct, a0) => {
    let s = appear(T(BX, y0 + 36, lbl, { size: 38, anchor: 'start' }) + T(BX + BW, y0 + 36, 'saturated fat ' + g, { size: 32, anchor: 'end', fill: '#555' }), a0, a0 + 0.08, 10);
    s += mv(box(BX, y0 + 56, BW, 52, { fill: PALE, stroke: INK, sw: 4 }), a0 + 0.06, a0 + 0.14, { o: 0 }, {});
    s += mv(box(BX + 2, y0 + 58, (BW - 4) * pct / 100, 48, { fill: RED }), a0 + 0.12, a0 + 0.32, { sx: 0, o: 0 }, {}, { origin: [BX, y0 + 82] });
    s += pop(T(BX + (BW - 4) * pct / 100 - 8, y0 + 96, pct + '%', { font: BLK, size: 36, fill: '#fff', anchor: 'end' }), a0 + 0.26, a0 + 0.38, '100% 50%');
    return s;
  };
  let s = block(10, '1 serving', '4.5 g', 23, 0);
  s += pop(cup(250, 8, 0.5), 0.04, 0.14);
  s += block(190, '2 servings', '9 g', 46, 0.42);
  s += pop(cup(262, 188, 0.5), 0.46, 0.56) + pop(cup(326, 188, 0.5), 0.5, 0.6);
  s += T(BX, 168, '0%', { size: 26, anchor: 'start' }) + T(BX + BW, 168, '100%', { size: 26, anchor: 'end' }) + T(BX, 348, '0%', { size: 26, anchor: 'start' }) + T(BX + BW, 348, '100%', { size: 26, anchor: 'end' });
  s += appear(T(400, 420, 'same food, different amount', { size: 40, fill: BLUE }), 0.82, 0.95, 10);
  s += appear(T(400, 462, 'compare the %DV on the two labels', { size: 28, fill: '#555' }), 0.9, 0.99, 8);
  return svg(800, 480, s, 'One serving of the lasagna against two on the same 0 to 100 percent scale: saturated fat 4.5 grams, 23 percent daily value, and 9 grams, 46 percent, with a bar twice as long. Same food, different amount.');
}
