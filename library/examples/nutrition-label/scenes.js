// Pictures for "How to read a nutrition label" (pamphlet). Look: a supermarket shelf. The one device is the label itself,
// drawn once as a row table (labelRows) and cropped, zoomed and tagged in every picture; shelf-edge price tags
// (yellow, with a barcode strip; red "less" flags; green "more" flags) carry the numbers 1 to 7 in reading order.
// Only numbers from the document are filled in on the label; every other amount is a grey blank bar.
import { mv, appear, pop, enter, drawOn, loop, svg } from '../../kit/scene.js';
import { path, box, dot, txt } from '../../kit/media.js';

export const INK = '#111111', RED = '#E4002B', GREEN = '#00A651', YEL = '#FFD23F', BLUE = '#1A4D8F', GREY = '#D5D8DC', PALE = '#F2F4F6';
const NAR = "'Archivo Narrow','Arial Narrow',Arial,sans-serif", BLK = "'Archivo Black','Arial Black',Impact,sans-serif";

// ---------- the label: rows stacked in label units (400 wide) ----------
const line = (y) => box(10, y, 380, 1.5, { fill: INK });
const thick = (h, th) => ({ h, d: (y) => box(10, y + (h - th) / 2, 380, th, { fill: INK }) });
const std = (id, name, { ind = 0, bold = false } = {}) => ({ h: 32, d: (y, V) => {
  const [amt, pct] = V[id] || [null, null];
  let s = line(y) + `<text x="${10 + ind}" y="${y + 23}" font-family="${NAR}" font-size="21" fill="${INK}"><tspan font-weight="${bold ? 700 : 400}">${name}</tspan>${amt ? `<tspan font-weight="400"> ${amt}</tspan>` : ''}</text>`;
  s += pct ? txt(384, y + 23, pct, { font: NAR, size: 21, weight: 700, fill: INK, anchor: 'end' }) : box(352, y + 15, 32, 5, { fill: GREY, r: 2.5 });
  return s;
} });
const ROWS = {
  title: { h: 66, d: (y) => txt(10, y + 48, 'Nutrition Facts', { font: BLK, size: 40, fill: INK, anchor: 'start' }) },
  serv: { h: 84, d: (y) => txt(10, y + 27, '4 servings per container', { font: NAR, size: 21, fill: INK, anchor: 'start' }) + txt(10, y + 64, 'Serving size', { font: NAR, size: 23, weight: 700, fill: INK, anchor: 'start' }) + txt(384, y + 64, '1 cup', { font: NAR, size: 23, weight: 700, fill: INK, anchor: 'end' }) },
  r1: thick(16, 10),
  amt: { h: 30, d: (y) => txt(10, y + 22, 'Amount per serving', { font: NAR, size: 20, weight: 700, fill: INK, anchor: 'start' }) },
  cal: { h: 74, d: (y) => txt(10, y + 52, 'Calories', { font: NAR, size: 34, weight: 700, fill: INK, anchor: 'start' }) + txt(384, y + 58, '280', { font: BLK, size: 52, fill: INK, anchor: 'end' }) },
  r2: thick(14, 8),
  dvh: { h: 32, d: (y) => txt(384, y + 23, '% Daily Value*', { font: NAR, size: 19, weight: 700, fill: INK, anchor: 'end' }) },
  fat: std('fat', 'Total Fat', { bold: true }),
  sat: std('sat', 'Saturated Fat', { ind: 16 }),
  trans: std('trans', 'Trans Fat', { ind: 16 }),
  chol: std('chol', 'Cholesterol', { bold: true }),
  sod: std('sod', 'Sodium', { bold: true }),
  carb: std('carb', 'Total Carbohydrate', { bold: true }),
  fib: std('fib', 'Dietary Fiber', { ind: 16 }),
  sug: std('sug', 'Total Sugars', { ind: 16 }),
  add: std('add', 'Includes Added Sugars', { ind: 32 }),
  pro: std('pro', 'Protein', { bold: true }),
  r3: thick(16, 10),
  vitd: std('vitd', 'Vitamin D'),
  calc: std('calc', 'Calcium'),
  iron: std('iron', 'Iron'),
  pot: std('pot', 'Potassium'),
  r4: thick(12, 6),
  // the footnote: grey bars stand for its sentence (the exact wording is not in the document); the bold line is the figure it names
  foot: { h: 96, d: (y) => txt(10, y + 24, '*', { font: NAR, size: 22, weight: 700, fill: INK, anchor: 'start' }) + box(28, y + 12, 350, 8, { fill: GREY, r: 4 }) + box(28, y + 28, 330, 8, { fill: GREY, r: 4 }) + box(28, y + 44, 250, 8, { fill: GREY, r: 4 }) + txt(28, y + 82, '2,000 calories a day', { font: NAR, size: 24, weight: 700, fill: INK, anchor: 'start' }) },
  gap: { h: 30, d: (y) => path(`M 10 ${y + 15} l 15 -8 l 15 16 l 15 -16 l 15 16 l 15 -16 l 15 16 l 15 -16 l 15 16 l 15 -16 l 15 16 l 15 -16 l 15 16 l 15 -16 l 15 16 l 15 -16 l 15 16 l 15 -16 l 15 16 l 15 -16 l 15 16 l 15 -16 l 15 16 l 15 -16 l 15 16 l 15 -16 l 15 16`, { stroke: INK, sw: 3 }) },
};
export const VAL = { sat: ['4.5g', '23%'], sod: [null, '37%'], fib: [null, '14%'], calc: [null, '25%'] };

// labelRows(ids, {x, y, k, V}) -> { bg, fg, H, at(id) }; bg is the white sheet, fg the ink (highlights go between).
export function labelRows(ids, { x = 0, y = 0, k = 1, V = VAL, border = true } = {}) {
  let yy = 0, out = ''; const pos = {};
  ids.forEach((id) => { const r = ROWS[id]; pos[id] = { y: yy, h: r.h }; out += r.d(yy, V); yy += r.h; });
  const H = yy;
  return {
    H, W: 400 * k, h: H * k,
    bg: box(x, y, 400 * k, H * k, { fill: '#fff' }),
    fg: `<g transform="translate(${x} ${y}) scale(${k})">${out}</g>` + (border ? box(x, y, 400 * k, H * k, { stroke: INK, sw: 5 }) : ''),
    at: (id) => ({ x, y: y + pos[id].y * k, w: 400 * k, h: pos[id].h * k, cy: y + (pos[id].y + pos[id].h / 2) * k }),
  };
}
// a highlight that sweeps across a row from the left
const sweep = (r, a, b, fill = YEL, pad = 0) => mv(box(r.x + 3, r.y - pad, r.w - 6, r.h + 2 * pad, { fill }), a, b, { sx: 0, o: 0 }, {}, { origin: '0% 50%' });

// ---------- shelf-edge tags ----------
const BARS = [3, 1, 2, 1, 4, 1, 2, 3, 1, 2];
function barcode(x, y, h, c) { let s = '', cx = x; BARS.forEach((w, i) => { if (i % 2 === 0) s += box(cx, y, w * 1.7, h, { fill: c }); cx += w * 1.7 + 1.4; }); return s; }
export const tagW = (t) => Math.round(70 + 14.5 * t.length + 56);
// a price tag pointing left at the label: pointed left end with a punched hole, a numbered disc, the words, a barcode strip
export function tag(x, y, num, text, { tone = 'yel', w } = {}) {
  const W = w || tagW(text), h = 58;
  const bg = tone === 'red' ? RED : tone === 'green' ? GREEN : YEL, fg = tone === 'yel' ? INK : '#fff';
  const d = `M ${x + 20} ${y} L ${x + W} ${y} L ${x + W} ${y + h} L ${x + 20} ${y + h} L ${x} ${y + h / 2} Z`;
  return path(d, { fill: bg, stroke: INK, sw: 3 }) + dot(x + 22, y + h / 2, 6, { fill: '#fff', stroke: INK, sw: 2 })
    + dot(x + 56, y + h / 2, 20, { fill: INK }) + txt(x + 56, y + h / 2 + 9, String(num), { font: BLK, size: 26, fill: '#fff' })
    + txt(x + 84, y + h / 2 + 10, text, { font: NAR, size: 30, weight: 700, fill: fg, anchor: 'start' })
    + barcode(x + W - 50, y + 10, h - 20, fg);
}
// small flag for a single line on the label: "LESS" in red, "MORE" in green
export function flag(x, cy, text, tone) {
  const c = tone === 'red' ? RED : GREEN, W = 120, h = 34;
  return path(`M ${x} ${cy} L ${x + 16} ${cy - h / 2} L ${x + W} ${cy - h / 2} L ${x + W} ${cy + h / 2} L ${x + 16} ${cy + h / 2} Z`, { fill: c, stroke: INK, sw: 2.5 })
    + txt(x + 68, cy + 10, text, { font: BLK, size: 26, fill: '#fff' });
}
// the leader from a tag to a row on the label: a thin line ending in a dot on the label's edge
const leader = (x1, y1, x2, y2, c = INK) => path(`M ${x1} ${y1} L ${x2} ${y2}`, { stroke: c, sw: 3 }) + dot(x2, y2, 7, { fill: c });

// ---------- a measuring cup, for servings ----------
function cup(cx, top, c1 = '#C8402A', c2 = '#F6E3B4', c3 = '#E8A04A') {
  const wAt = (t) => 98 - 24 * t;            // width at depth t (0 top, 1 bottom)
  const band = (a, b, fill) => path(`M ${cx - wAt(a) / 2} ${top + 100 * a} L ${cx + wAt(a) / 2} ${top + 100 * a} L ${cx + wAt(b) / 2} ${top + 100 * b} L ${cx - wAt(b) / 2} ${top + 100 * b} Z`, { fill });
  return band(0.22, 0.5, c2) + band(0.5, 0.74, c1) + band(0.74, 0.96, c3)
    + path(`M ${cx + 49} ${top + 22} C ${cx + 92} ${top + 20} ${cx + 92} ${top + 72} ${cx + 40} ${top + 74}`, { stroke: INK, sw: 6 })
    + path(`M ${cx - 49} ${top} L ${cx + 49} ${top} L ${cx + 37} ${top + 100} L ${cx - 37} ${top + 100} Z`, { stroke: INK, sw: 6 });
}

const ALT_CROP = 'a crop of the sample Nutrition Facts label';

// ===================== hero: the whole label with numbered tags 1 to 7 in reading order =====================
export function hero() {
  const k = 0.88, ox = 14, oy = 12;
  const L = labelRows(['title', 'serv', 'r1', 'amt', 'cal', 'r2', 'dvh', 'fat', 'sat', 'trans', 'chol', 'sod', 'carb', 'fib', 'sug', 'add', 'pro', 'r3', 'vitd', 'calc', 'iron', 'pot', 'r4', 'foot'], { x: ox, y: oy, k });
  const X = 440, ex = ox + 400 * k;   // tags' left edge; the label's right edge
  const T = [
    [1, 'Servings', 'yel', 62, ['serv']], [2, 'Calories', 'yel', 140, ['cal']], [3, '% Daily Value', 'yel', 218, ['dvh']],
    [4, 'Get less of', 'red', 318, ['sat', 'sod', 'add']], [5, 'Get more of', 'green', 500, ['fib', 'vitd', 'calc', 'iron', 'pot']],
    [6, 'Footnote', 'yel', 640, ['foot']], [7, 'Put it together', 'yel', 722, []],
  ];
  let s = L.bg + mv(L.fg, 0, 0.16, { x: -30, o: 0 }, {});
  let tags = '', leaders = '';
  T.forEach(([n, t, tone, ty, rows], i) => {
    const a = 0.18 + 0.1 * i, c = tone === 'red' ? RED : tone === 'green' ? GREEN : INK;
    tags += enter(tag(X, ty, n, t, { tone }), a, a + 0.1, 160, 0);
    let ls = '';
    rows.forEach((id) => { const r = L.at(id); ls += leader(X + 2, ty + 29, ex - 2, r.cy, c); });
    if (!rows.length) ls += path(`M ${ex + 12} ${oy} L ${ex + 12} ${oy + L.h}`, { stroke: INK, sw: 3, extra: ' stroke-dasharray="3 9"' }) + path(`M ${X + 2} ${ty + 29} L ${ex + 12} ${ty + 29}`, { stroke: INK, sw: 3 });
    leaders += mv(ls, a + 0.06, a + 0.14, { o: 0 }, {});
  });
  s += leaders + tags;
  return svg(800, 800, s, `The whole sample Nutrition Facts label for frozen lasagna, with seven shelf price tags pointing at it in reading order: 1 servings, 2 calories, 3 percent daily value, 4 get less of (red, pointing at saturated fat, sodium and added sugars), 5 get more of (green, pointing at fiber, vitamin D, calcium, iron and potassium), 6 footnote, 7 put it together. Amounts the guide does not use are grey blank bars.`);
}

// ===================== 1 servings: the top block, then one cup against two cups =====================
export function servings() {
  const L = labelRows(['title', 'serv', 'r1'], { x: 20, y: 96, k: 1.4 });
  const sv = L.at('serv');
  let s = enter(tag(20, 14, 1, 'Servings'), 0, 0.12, -120, 0);
  s += L.bg + sweep(sv, 0.16, 0.4) + mv(L.fg, 0, 0.14, { y: 30, o: 0 }, {});
  s += pop(cup(130, 420), 0.45, 0.58) + appear(txt(130, 582, '1 serving', { font: NAR, size: 34, weight: 700, fill: INK }), 0.5, 0.6, 12);
  s += pop(txt(350, 492, '× 2', { font: BLK, size: 84, fill: RED }), 0.68, 0.8, '50% 50%');
  s += appear(txt(350, 548, 'double everything', { font: NAR, size: 30, weight: 700, fill: INK }), 0.72, 0.82, 12);
  s += pop(cup(530, 420), 0.76, 0.86) + pop(cup(680, 420), 0.84, 0.94);
  s += appear(txt(605, 582, '2 servings', { font: NAR, size: 34, weight: 700, fill: INK }), 0.86, 0.96, 12);
  return svg(800, 620, s, `The top block of the label, with the servings lines highlighted: four servings per container, serving size one cup. Below, one measuring cup of lasagna is one serving; two cups are two servings, so double everything.`);
}

// ===================== 2 calories: 280 a serving, four servings stacked make 1,120 =====================
export function calories() {
  const L = labelRows(['amt', 'cal', 'r2'], { x: 20, y: 90, k: 1.4 });
  const c = L.at('cal');
  let s = enter(tag(20, 12, 2, 'Calories'), 0, 0.1, -120, 0);
  s += L.bg + sweep(c, 0.14, 0.34) + mv(L.fg, 0, 0.12, { y: 30, o: 0 }, {});
  const ys = [296, 396, 496, 596];
  ys.forEach((y, i) => {
    const a = 0.4 + 0.1 * i;
    s += mv(box(20, y, 330, 88, { fill: BLUE, stroke: INK, sw: 4 }) + txt(185, y + 62, '280', { font: BLK, size: 54, fill: '#fff' }) + txt(332, y + 28, String(i + 1), { font: NAR, size: 26, weight: 700, fill: '#fff', anchor: 'end' }), a, a + 0.08, { y: -160, o: 0 }, {});
  });
  s += appear(path('M 370 296 L 392 296 L 392 684 L 370 684', { stroke: INK, sw: 5 }), 0.78, 0.84, 0);
  s += appear(txt(420, 410, '4 servings', { font: NAR, size: 44, weight: 700, fill: INK, anchor: 'start' }), 0.78, 0.86, 10);
  s += pop(txt(420, 540, '1,120', { font: BLK, size: 118, fill: RED, anchor: 'start' }), 0.84, 0.95, '0% 50%');
  s += appear(txt(420, 600, 'whole package', { font: NAR, size: 34, weight: 700, fill: INK, anchor: 'start' }), 0.9, 0.98, 10);
  return svg(800, 720, s, `The calories line of the label, 280 for one serving, highlighted. Below, four boxes marked 280 drop in one on top of the other, one for each serving in the package, and add up to 1,120 calories for the whole package.`);
}

// ===================== 3 %DV: a 0 to 100 scale, low zone, high zone, sodium at 37 then 74 =====================
export function dv() {
  const L = labelRows(['dvh', 'sod'], { x: 20, y: 90, k: 1.4 });
  const s0 = 40, sw = 720, X = (p) => s0 + sw * p / 100, by = 300, bh = 60;
  let s = enter(tag(20, 12, 3, '% Daily Value'), 0, 0.1, -120, 0);
  s += L.bg + sweep(L.at('sod'), 0.12, 0.26, YEL) + mv(L.fg, 0, 0.12, { y: 30, o: 0 }, {});
  // the scale: 0 to 100, the 5% low zone, the 20% and over high zone
  s += mv(box(X(0), by, sw, bh, { fill: PALE, stroke: INK, sw: 4 }), 0.24, 0.34, { o: 0 }, {});
  s += mv(box(X(0) + 2, by + 2, X(5) - X(0), bh - 4, { fill: GREEN }), 0.3, 0.42, { sx: 0, o: 0 }, {}, { origin: '0% 50%' });
  s += mv(box(X(20), by + 2, X(100) - X(20) - 2, bh - 4, { fill: RED }), 0.34, 0.5, { sx: 0, o: 0 }, {}, { origin: '0% 50%' });
  s += appear(txt(s0, by - 46, '5% or less: low', { font: NAR, size: 32, weight: 700, fill: GREEN, anchor: 'start' }), 0.4, 0.5, 8);
  s += appear(txt(s0 + sw, by - 46, '20% or more: high', { font: NAR, size: 32, weight: 700, fill: RED, anchor: 'end' }), 0.46, 0.56, 8);
  s += txt(X(0), by + bh + 34, '0%', { font: NAR, size: 28, weight: 700, fill: INK, anchor: 'start' }) + txt(X(100), by + bh + 34, '100%', { font: NAR, size: 28, weight: 700, fill: INK, anchor: 'end' });
  // sodium's pin at 37, then a second pin slides out to 74 (two servings)
  const pin = (x, lbl, c) => path(`M ${x} ${by - 6} L ${x} ${by + bh + 78}`, { stroke: c, sw: 5 }) + path(`M ${x - 14} ${by - 22} L ${x + 14} ${by - 22} L ${x} ${by - 4} Z`, { fill: c }) + txt(x, by + bh + 124, lbl, { font: NAR, size: 34, weight: 700, fill: INK });
  s += mv(pin(X(37), 'sodium 37%', INK), 0.56, 0.7, { y: -90, o: 0 }, {});
  s += mv(pin(X(74), '2 servings: 74%', BLUE), 0.74, 0.92, { x: X(37) - X(74), o: 0 }, {});
  return svg(800, 520, s, `The percent daily value column with sodium at 37 percent highlighted. Below, a scale from 0 to 100 percent with a short green low zone (5 percent or less) and a long red high zone (20 percent or more). Sodium's pin lands at 37, well inside the high zone; a second pin slides out to 74 for two servings.`);
}

// ===================== 4 less: saturated fat, sodium and added sugars; added sugars nested inside total sugars =====================
export function less() {
  const ids = ['sat', 'trans', 'chol', 'sod', 'carb', 'fib', 'sug', 'add'];
  const L = labelRows(ids, { x: 20, y: 82, k: 1.25 });
  let s = enter(tag(20, 8, 4, 'Get less of', { tone: 'red' }), 0, 0.1, -120, 0);
  s += L.bg;
  ['sat', 'sod', 'add'].forEach((id, i) => { s += sweep(L.at(id), 0.1 + 0.1 * i, 0.22 + 0.1 * i, '#FFC2C8'); });
  s += mv(L.fg, 0, 0.1, { y: 30, o: 0 }, {});
  ['sat', 'sod', 'add'].forEach((id, i) => { const a = 0.34 + 0.08 * i; s += enter(flag(540, L.at(id).cy, 'LESS', 'red'), a, a + 0.08, 60, 0); });
  // nested boxes: added sugars sit inside total sugars (not to scale)
  s += appear(txt(20, 504, 'inside total sugars', { font: NAR, size: 32, weight: 700, fill: INK, anchor: 'start' }) + txt(780, 504, 'not to scale', { font: NAR, size: 26, fill: '#555', anchor: 'end' }), 0.6, 0.7, 8);
  s += mv(box(20, 520, 760, 170, { fill: '#FFF4C2', stroke: INK, sw: 4, r: 6 }) + txt(40, 566, 'total sugars', { font: NAR, size: 30, weight: 700, fill: INK, anchor: 'start' }) + txt(762, 566, 'natural: milk, fruit', { font: NAR, size: 30, fill: INK, anchor: 'end' }), 0.62, 0.76, { sx: 0.4, o: 0 }, {}, { origin: '0% 50%' });
  s += pop(box(40, 590, 330, 86, { fill: RED, stroke: INK, sw: 4, r: 6 }) + txt(205, 646, 'added sugars', { font: NAR, size: 34, weight: 700, fill: '#fff' }), 0.74, 0.88, '50% 50%');
  return svg(800, 700, s, `Part of the label, with the three lines to get less of marked by red LESS flags: saturated fat, sodium and added sugars. Below, a box for total sugars holds a smaller red box for added sugars and the natural sugar from milk and fruit, to show that added sugars sit inside the total sugars line.`);
}

// ===================== 5 more: fibre, vitamin D, calcium, iron, potassium =====================
export function more() {
  const ids = ['fib', 'gap', 'r3', 'vitd', 'calc', 'iron', 'pot'];
  const L = labelRows(ids, { x: 20, y: 84, k: 1.45 });
  const five = ['fib', 'vitd', 'calc', 'iron', 'pot'];
  let s = enter(tag(20, 8, 5, 'Get more of', { tone: 'green' }), 0, 0.1, -120, 0);
  s += L.bg;
  five.forEach((id, i) => { s += sweep(L.at(id), 0.08 + 0.07 * i, 0.2 + 0.07 * i, '#BDEBCF'); });
  s += mv(L.fg, 0, 0.1, { y: 30, o: 0 }, {});
  five.forEach((id, i) => { const a = 0.34 + 0.06 * i; s += enter(flag(634, L.at(id).cy, 'MORE', 'green'), a, a + 0.07, 60, 0); });
  // a long arrow pointing up the scale: for these five a higher %DV is the better direction
  const ay = 470;
  s += mv(path(`M 40 ${ay} L 700 ${ay}`, { stroke: GREEN, sw: 16 }) + path(`M 690 ${ay - 34} L 764 ${ay} L 690 ${ay + 34} Z`, { fill: GREEN, stroke: GREEN, sw: 6 }), 0.7, 0.86, { sx: 0, o: 0 }, {}, { origin: '0% 50%' });
  s += appear(txt(40, ay + 66, 'lower', { font: NAR, size: 32, weight: 700, fill: INK, anchor: 'start' }) + txt(764, ay + 66, 'higher', { font: NAR, size: 32, weight: 700, fill: GREEN, anchor: 'end' }), 0.78, 0.9, 8);
  s += appear(txt(400, ay + 66, '%DV: higher is better', { font: NAR, size: 34, weight: 700, fill: GREEN }), 0.84, 0.95, 8);
  return svg(800, 570, s, `The lines of the label to get more of, marked with green MORE flags: dietary fiber, vitamin D, calcium, iron and potassium. Fiber shows 14 percent and calcium 25 percent; the other amounts are blank. Below, a long green arrow points from lower to higher: for these five, a higher percent daily value is better.`);
}

// ===================== 6 footnote: the top changes from food to food; the bottom does not =====================
function mini(x, y, w, h, seed) {
  // a small label with a different top each time (grey bars, no numbers) and the same footnote at the bottom
  const rows = seed.map((len, i) => box(x + 14, y + 66 + i * 26, len * (w - 28), 10, { fill: GREY, r: 5 }) + box(x + w - 56, y + 66 + i * 26, 42, 10, { fill: GREY, r: 5 })).join('');
  const topbar = box(x + 14, y + 16, seed[0] * (w - 28) * 0.9, 18, { fill: INK, r: 3 });
  return { bg: box(x, y, w, h, { fill: '#fff', stroke: INK, sw: 4 }), top: topbar + rows,
    foot: box(x + 8, y + h - 78, w - 16, 66, { fill: YEL }) + box(x + 8, y + h - 82, w - 16, 5, { fill: INK }), footTxt: txt(x + w / 2, y + h - 36, '2,000 calories a day', { font: NAR, size: 25, weight: 700, fill: INK }) };
}
export function footnote() {
  let s = enter(tag(20, 10, 6, 'Footnote'), 0, 0.1, -120, 0);
  const defs = [[20, [0.9, 0.5, 0.75, 0.4, 0.8, 0.6]], [285, [0.55, 0.85, 0.35, 0.7, 0.45, 0.9]], [550, [0.75, 0.4, 0.9, 0.55, 0.3, 0.7]]];
  defs.forEach(([x, seed], i) => {
    const m = mini(x, 96, 230, 290, seed), a = 0.08 + 0.08 * i;
    s += m.bg + mv(m.top, a, a + 0.1, { y: -24, o: 0 }, {}) + sweep({ x: x + 8, y: 96 + 290 - 82, w: 214, h: 70 }, 0.5 + 0.06 * i, 0.64 + 0.06 * i) + m.footTxt;
  });
  s += appear(txt(20, 430, 'the top changes', { font: NAR, size: 34, weight: 700, fill: INK, anchor: 'start' }) + txt(20, 468, 'from food to food', { font: NAR, size: 34, weight: 700, fill: INK, anchor: 'start' }), 0.3, 0.4, 8);
  s += appear(txt(780, 430, 'the bottom', { font: NAR, size: 34, weight: 700, fill: RED, anchor: 'end' }) + txt(780, 468, 'does not', { font: NAR, size: 34, weight: 700, fill: RED, anchor: 'end' }), 0.68, 0.78, 8);
  // the real footnote, zoomed
  const L = labelRows(['r4', 'foot'], { x: 20, y: 510, k: 1.9 });
  s += L.bg + sweep(L.at('foot'), 0.84, 0.98) + mv(L.fg, 0.76, 0.86, { y: 20, o: 0 }, {});
  return svg(800, 730, s, `Three small labels with different tops (grey bars) and the same footnote at the bottom, highlighted: the top of the label changes from food to food, the bottom does not. Below, the footnote of the sample label zoomed in: it names 2,000 calories a day.`);
}

// ===================== 7 putting it together: one serving against two, same food, one scale =====================
export function compare() {
  const BW = 760, BX = 20;
  const block = (y0, n, lbl, g, pct, a0) => {
    const V = { sat: [g, pct + '%'] };
    const L = labelRows(['sat'], { x: BX, y: y0 + 50, k: 1.15, V });
    const by = y0 + 124;
    let s = appear(txt(BX, y0 + 36, lbl, { font: NAR, size: 42, weight: 700, fill: INK, anchor: 'start' }), a0, a0 + 0.08, 10);
    s += L.bg + sweep(L.at('sat'), a0 + 0.06, a0 + 0.2) + mv(L.fg, a0, a0 + 0.1, { y: 16, o: 0 }, {});
    s += mv(box(BX, by, BW, 44, { fill: PALE, stroke: INK, sw: 4 }), a0 + 0.12, a0 + 0.2, { o: 0 }, {});
    s += mv(box(BX + 2, by + 2, (BW - 4) * pct / 100, 40, { fill: RED }), a0 + 0.2, a0 + 0.4, { sx: 0, o: 0 }, {}, { origin: '0% 50%' });
    s += pop(txt(BX + (BW - 4) * pct / 100, by + 96, pct + '%', { font: BLK, size: 50, fill: RED, anchor: 'middle' }), a0 + 0.32, a0 + 0.44, '50% 50%');
    return s;
  };
  let s = block(10, 1, '1 serving', '4.5g', 23, 0);
  s += pop(cup(690, 14), 0.06, 0.16);
  s += block(262, 2, '2 servings', '9g', 46, 0.46);
  s += pop(cup(585, 266), 0.52, 0.62) + pop(cup(700, 266), 0.58, 0.68);
  s += txt(BX, 240, '0%', { font: NAR, size: 28, weight: 700, fill: INK, anchor: 'start' }) + txt(BX + BW, 240, '100%', { font: NAR, size: 28, weight: 700, fill: INK, anchor: 'end' });
  s += txt(BX, 482, '0%', { font: NAR, size: 28, weight: 700, fill: INK, anchor: 'start' }) + txt(BX + BW, 482, '100%', { font: NAR, size: 28, weight: 700, fill: INK, anchor: 'end' });
  s += appear(txt(400, 560, 'same food, different amount', { font: NAR, size: 38, weight: 700, fill: BLUE }), 0.86, 0.97, 10);
  return svg(800, 590, s, `One serving of the sample lasagna against two servings, stacked on the same 0 to 100 percent scale: saturated fat 4.5 grams, 23 percent daily value, with one cup; and 9 grams, 46 percent, with a bar twice as long and two cups. Same food, different amount.`);
}

// ===================== key: how the tags and flags read (masthead) =====================
export function key() {
  let s = '';
  // 1: a yellow tag, read in order
  s += enter(tag(20, 14, '1', '', { w: 150 }) + txt(200, 56, 'steps, in reading order', { font: NAR, size: 36, weight: 700, fill: INK, anchor: 'start' }), 0, 0.2, -120, 0);
  s += enter(flag(20, 112, 'LESS', 'red') + txt(160, 124, 'get less of', { font: NAR, size: 36, weight: 700, fill: RED, anchor: 'start' }), 0.2, 0.4, -120, 0);
  s += enter(flag(20, 168, 'MORE', 'green') + txt(160, 180, 'get more of', { font: NAR, size: 36, weight: 700, fill: GREEN, anchor: 'start' }), 0.4, 0.6, -120, 0);
  s += enter(box(20, 208, 120, 10, { fill: GREY, r: 5 }) + txt(160, 222, 'blank: not used here', { font: NAR, size: 36, weight: 700, fill: '#555', anchor: 'start' }), 0.6, 0.8, -120, 0);
  return svg(800, 250, s, 'A key to the shelf tags: a yellow numbered tag means the steps in reading order, a red LESS flag marks a nutrient to get less of, a green MORE flag marks one to get more of, and a grey bar is an amount this guide does not use.');
}
