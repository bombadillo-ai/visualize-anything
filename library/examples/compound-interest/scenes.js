// The pictures of "Compound interest and the rule of 72". Look: a 1930s Art Deco bank poster: black, gold, deep teal and
// ivory, sunbursts, stepped setbacks, thin gold rules, coins and gold bars as flat geometric shapes (Limelight for titles,
// Josefin Sans for labels). The method under the text: a tower of doublings (hero); two stacks of yearly interest (simple vs
// compound); a to-scale chart (line vs curve); three equal-height bars for the rule of 72; a stepped tower of doublings;
// the same tower sunk into the ground in red for debt; the medallion "72 / rate".
// Every number is from document.md or computed from it: balances = 1000 * 1.06^n to the cent (n = 12: 2,012.20; 36: 8,147.25).
// Timings: with n cards, card k's motion runs in [k/n, (k+0.45)/n].
import { mv, appear, pop, enter, fadeOut, drawOn, loop, svg } from '../../kit/scene.js';
import { path, box, dot, txt } from '../../kit/media.js';

const DECO = "'Limelight', 'Poiret One', serif", LAB = "'Josefin Sans', system-ui, sans-serif";
const GOLD = '#C9A24B', GOLDL = '#E8C766', GOLDD = '#8F6F26', BLACK = '#0E1214', TEAL = '#0F5F63', TEALD = '#0A3F43', TEALM = '#17868A';
const IVORY = '#F6F7F2', PALE = '#DCEBEA', RED = '#B3261E', REDL = '#E4574B', REDD = '#6E1713';
const f = (v) => +(+v).toFixed(1);
const lab = (x, y, t, o = {}) => txt(x, y, t, { font: LAB, fill: BLACK, size: 34, weight: 700, ...o });
const deco = (x, y, t, o = {}) => txt(x, y, t, { font: DECO, fill: BLACK, size: 48, weight: 400, ...o });
const bal = (n) => 1000 * Math.pow(1.06, n);   // compound balance after n years

// rays of a sunburst: n wedges from (cx, cy) out to radius R, each half a step wide
function rays(cx, cy, R, n, off, fill, op, span = 2 * Math.PI) {
  let d = '';
  const st = span / n;
  for (let i = 0; i < n; i++) {
    const a0 = off + i * st, a1 = a0 + st / 2;
    d += `M ${cx} ${cy} L ${f(cx + R * Math.cos(a0))} ${f(cy + R * Math.sin(a0))} L ${f(cx + R * Math.cos(a1))} ${f(cy + R * Math.sin(a1))} Z `;
  }
  return path(d, { fill, extra: ` opacity="${op}"` });
}
// a flat coin: gold disc, inner ring, a bar of shine
function coin(cx, cy, r = 26) {
  return dot(cx, cy, r, { fill: GOLD, stroke: GOLDD, sw: 3 }) + dot(cx, cy, r * 0.68, { stroke: GOLDD, sw: 2 }) + path(`M ${f(cx - r * 0.3)} ${f(cy + r * 0.3)} L ${f(cx + r * 0.3)} ${f(cy - r * 0.3)}`, { stroke: GOLDL, sw: 4 });
}
// a stepped tier: a block with a thin inner rule and a ledge on top
function tier(x, y, w, h, fill, line, rule = true) {
  let s = box(x, y, w, h, { fill, stroke: line, sw: 3 });
  if (rule && w > 80) s += box(x + 8, y + 8, w - 16, h - 16, { stroke: line, sw: 1.5, extra: ' opacity=".55"' });
  return s;
}
const ledge = (x, y, w, c = GOLD) => box(x - 8, y - 7, w + 16, 7, { fill: c });

// ---------- hero: a tower of doublings under a sunburst; the rays slide with the pointer ----------
export function hero() {
  const CX = 600, BASE = 700, H = 108;
  const T = [['$8,000', 560], ['$4,000', 280], ['$2,000', 140], ['$1,000', 70]];
  let s = `<g class="mx" style="--d:90">${rays(CX, BASE, 560, 20, Math.PI, GOLD, 0.34, Math.PI)}</g>`;
  s += `<g class="mx" style="--d:-60">${rays(CX, BASE, 560, 20, Math.PI + Math.PI / 40, TEALM, 0.4, Math.PI)}</g>`;
  s += path(`M 40 ${BASE} L 1160 ${BASE}`, { stroke: GOLD, sw: 4 }) + path(`M 40 ${BASE + 14} L 1160 ${BASE + 14}`, { stroke: GOLD, sw: 1.5 });
  T.forEach(([t, w], i) => {
    const y = BASE - (i + 1) * H, x = CX - w / 2;
    s += tier(x, y, w, H, TEALD, GOLD) + ledge(x, y, w);
    s += lab(CX + w / 2 + 24, y + H / 2 + 12, t, { anchor: 'start', fill: GOLDL, size: 38 });
  });
  const top = BASE - 4 * H;
  s += path(`M ${CX - 14} ${top - 7} L ${CX} ${top - 100} L ${CX + 14} ${top - 7} Z`, { fill: GOLD, stroke: GOLDD, sw: 2 });
  s += lab(CX, BASE + 70, 'DOUBLES ABOUT EVERY 12 YEARS AT 6%', { fill: IVORY, size: 34, weight: 600 });
  return svg(1200, 800, s, 'A black Art Deco poster: a stepped skyscraper of four tiers under a gold and teal sunburst, each tier twice as wide as the one above it and labelled with a doubling, $1,000 at the top, then $2,000, $4,000 and $8,000. The caption reads doubles about every 12 years at 6%. The rays slide with the pointer.');
}

// ---------- 1 Simple against compound: two stacks of yearly interest on the same $1,000 ----------
export function stacks() {
  const BASE = 700, K = 0.26, B0 = 1000 * K;                 // $1 = 0.22 units, drawn to scale
  const SX = 180, CXC = 780, W = 240;
  let s = path(`M 60 ${BASE} L 1140 ${BASE}`, { stroke: GOLD, sw: 3 });
  const baseBlock = (x) => tier(x, BASE - B0, W, B0, TEAL, GOLDD, false) + lab(x + W / 2, BASE - B0 / 2 + 13, '$1,000', { fill: IVORY, size: 38 });
  s += appear(baseBlock(SX) + baseBlock(CXC), 0, 0.06, 18);
  s += appear(lab(SX + W / 2, BASE + 52, 'SIMPLE', { size: 38 }) + lab(CXC + W / 2, BASE + 52, 'COMPOUND', { size: 38 }), 0, 0.06, 10);
  // simple: twelve equal slices of $60
  let y = BASE - B0;
  for (let n = 1; n <= 12; n++) {
    const h = 60 * K;
    y -= h;
    const a = 0.01 + (n - 1) * 0.0105, b = Math.min(0.15, a + 0.025);
    s += appear(box(SX, y, W, h - 1.5, { fill: GOLD }), a, b, 12);
  }
  const ySimple = y;                                          // top of the simple stack
  s += appear(lab(SX + W / 2, ySimple - 22, '$1,720', { size: 42, fill: GOLDD }), 0.11, 0.15, 10);
  s += appear(lab(SX + W + 30, BASE - B0 - 8, '$60 a year', { anchor: 'start', size: 34 }) + path(`M ${SX + W + 6} ${BASE - B0 - 14} L ${SX + W + 26} ${BASE - B0 - 14}`, { stroke: BLACK, sw: 3 }), 0.02, 0.07, 8);
  // compound: slices grow, 6% of the balance each year
  let y2 = BASE - B0;
  for (let n = 1; n <= 12; n++) {
    const h = bal(n - 1) * 0.06 * K;
    y2 -= h;
    const a = 0.34 + (n - 1) * 0.0095, b = Math.min(0.48, a + 0.025);
    s += appear(box(CXC, y2, W, h - 1.5, { fill: GOLDL, stroke: GOLD, sw: 1 }), a, b, 12);
  }
  const yComp = y2;
  s += appear(lab(CXC + W / 2, yComp - 22, 'about $2,012', { size: 42, fill: GOLDD }), 0.44, 0.483, 10);
  // card 3: the gap, to scale ($2,012.20 − $1,720 = about $292)
  s += appear(path(`M ${SX + W + 10} ${ySimple} L ${CXC - 10} ${ySimple}`, { stroke: BLACK, sw: 3, extra: ' stroke-dasharray="10 9"' }) + path(`M ${CXC - 140} ${ySimple} L ${CXC - 140} ${yComp}`, { stroke: RED, sw: 5 }) + path(`M ${CXC - 152} ${yComp + 14} L ${CXC - 140} ${yComp} L ${CXC - 128} ${yComp + 14}`, { stroke: RED, sw: 5 }) + path(`M ${CXC - 10} ${yComp} L ${CXC - 160} ${yComp}`, { stroke: BLACK, sw: 3, extra: ' stroke-dasharray="10 9"' }), 0.667, 0.75, 8);
  s += appear(lab((SX + W + CXC) / 2, ySimple + 62, 'about $292', { size: 38, fill: RED }) + lab((SX + W + CXC) / 2, ySimple + 100, 'more', { size: 34, fill: RED }), 0.72, 0.817, 10);
  return svg(1200, 800, s, 'Two stacks of gold slices on the same teal $1,000 block, drawn to scale. Left, simple interest: twelve equal slices of $60 a year, reaching $1,720. Right, compound interest: twelve slices that grow each year, reaching about $2,012. A dashed line and a red arrow mark the gap between the tops: about $292 more.');
}

// ---------- 2 The shape: a straight line against a curve over 12 years, to scale ----------
export function chart() {
  const X0 = 190, X1 = 1000, YB = 680, YT = 120;
  const vmin = 1000, vmax = 2100;
  const px = (t) => X0 + (t * (X1 - X0)) / 12;
  const py = (v) => YB - ((v - vmin) * (YB - YT)) / (vmax - vmin);
  let s = '';
  // frame
  [1000, 1500, 2000].forEach((v) => { s += path(`M ${X0} ${f(py(v))} L ${X1} ${f(py(v))}`, { stroke: GOLD, sw: v === 1000 ? 3 : 1.5, extra: v === 1000 ? '' : ' opacity=".6"' }) + lab(X0 - 18, py(v) + 11, ({ 1000: '$1,000', 1500: '$1,500', 2000: '$2,000' })[v], { anchor: 'end', size: 30 }); });
  [0, 6, 12].forEach((t) => { s += path(`M ${f(px(t))} ${YB} L ${f(px(t))} ${YB + 12}`, { stroke: BLACK, sw: 3 }) + lab(px(t), YB + 52, t === 12 ? '12 years' : String(t), { size: 30 }); });
  s += path(`M ${X0} ${YT - 10} L ${X0} ${YB}`, { stroke: BLACK, sw: 3 });
  s += lab(600, 776, 'DRAWN TO SCALE: $1,000 AT 6% A YEAR', { size: 26, weight: 600, fill: TEALD });
  // card 1: the straight line
  const simple = `M ${f(px(0))} ${f(py(1000))} L ${f(px(12))} ${f(py(1720))}`;
  s += drawOn(path(simple, { stroke: TEAL, sw: 9 }), 0, 0.2);
  s += appear(lab(px(7.2), py(1000 + 60 * 7.2) + 82, 'SIMPLE', { size: 40, fill: TEAL }), 0.1, 0.2, 10);
  s += appear(lab(X1 + 24, py(1720) + 12, '$1,720', { anchor: 'start', size: 38, fill: TEAL }), 0.12, 0.22, 10);
  // card 2: the curve, and the gap shaded gold
  const pts = [];
  for (let i = 0; i <= 48; i++) pts.push(`${f(px(i / 4))} ${f(py(bal(i / 4)))}`);
  const curve = `M ${pts.join(' L ')}`;
  const gap = `M ${f(px(0))} ${f(py(1000))} L ${pts.join(' L ')} L ${f(px(12))} ${f(py(1720))} Z`;
  s += mv(path(gap, { fill: GOLD, extra: ' opacity=".4"' }), 0.5, 0.72, { o: 0 }, {});
  s += drawOn(path(curve, { stroke: GOLDD, sw: 9 }), 0.5, 0.7);
  s += appear(lab(px(3.6), py(bal(3.6)) - 170, 'COMPOUND', { size: 40, fill: GOLDD }) + path(`M ${f(px(3.6))} ${f(py(bal(3.6)) - 150)} L ${f(px(4.6))} ${f(py(bal(4.6)) - 14)}`, { stroke: GOLDD, sw: 3 }), 0.6, 0.72, 10);
  s += appear(lab(X1 + 24, py(bal(12)) - 4, 'about', { anchor: 'start', size: 34, fill: GOLDD }) + lab(X1 + 24, py(bal(12)) + 34, '$2,012', { anchor: 'start', size: 38, fill: GOLDD }), 0.62, 0.725, 10);
  return svg(1200, 800, s, 'A chart drawn to scale over 12 years for $1,000 at 6% a year. A straight teal line for simple interest climbs to $1,720. A gold curve for compound interest bends upward, getting steeper every year, to about $2,012. The widening gap between them is shaded gold.');
}

// ---------- 3 The rule of 72: three equal-height timelines; a coin becomes two at the end ----------
export function rule72() {
  const X0 = 250, PX = 32, ROWS = [[270, 3, 24], [440, 6, 12], [610, 8, 9]];
  let s = '';
  // the shortcut
  s += appear(box(190, 44, 820, 92, { fill: BLACK, stroke: GOLD, sw: 4 }) + box(200, 54, 800, 72, { stroke: GOLD, sw: 1.5 }) + txt(600, 108, '72 ÷ RATE = YEARS TO DOUBLE', { font: DECO, size: 40, fill: GOLDL }), 0, 0.08, 14);
  ROWS.forEach(([y, r, yrs], i) => {
    const x1 = X0 + yrs * PX;
    s += appear(lab(100, y + 18, r + '%', { size: 54, fill: TEAL }) + coin(205, y), 0, 0.12, 12);
    const a = 0.333 + i * 0.025, b = a + 0.075;
    s += mv(box(X0, y - 20, yrs * PX, 40, { fill: TEAL, stroke: TEALD, sw: 3 }), a, b, { sx: 0.01 }, {}, { origin: '0% 50%' });
    s += appear(lab(X0, y - 38, `72 ÷ ${r} = ${yrs} years`, { anchor: 'start', size: 34, fill: BLACK }), b - 0.04, b + 0.0, 8);
    s += pop(coin(x1 + 40, y) + coin(x1 + 98, y), b - 0.03, b + 0.0, '50% 50%');
  });
  // card 3: closest for about 6% to 10%
  s += appear(box(40, 344, 1120, 344, { stroke: RED, sw: 5, r: 18, extra: ' stroke-dasharray="14 10"' }), 0.667, 0.75, 8);
  s += appear(lab(740, 596, 'CLOSEST FOR RATES', { anchor: 'start', size: 36, fill: RED }) + lab(740, 640, 'ABOUT 6% TO 10%', { anchor: 'start', size: 36, fill: RED }), 0.72, 0.817, 10);
  return svg(1200, 800, s, 'Three bars of equal height, drawn to scale in years. At 3% the bar is 24 years long, at 6% 12 years, at 8% 9 years, each worked out as 72 divided by the rate. A single coin sits at the start of every bar and two coins at its end: the money has doubled. The 6% and 8% rows are ringed in red: the rule is closest for rates between about 6% and 10%.');
}

// ---------- 4 Doublings stack: a stepped tower, three tiers of 12 years, each twice as wide ----------
export function tower() {
  const CX = 600, W1 = 110, Y0 = 130;               // one $1,000 = 110 units wide
  const TIERS = [['$1,000', 1, 70, null], ['$2,000', 2, 120, 12], ['$4,000', 4, 120, 24], ['$8,000', 8, 140, 36]];
  let s = path(`M 40 ${Y0 + 450 + 6} L 1160 ${Y0 + 450 + 6}`, { stroke: GOLD, sw: 3 });
  let y = Y0;
  const tops = [];
  TIERS.forEach(([t, k, h, yrs], i) => {
    const w = k * W1, x = CX - w / 2;
    tops.push(y);
    const a = i * 0.03, b = a + 0.045;
    let g = '';
    if (i === 0) g += tier(x, y, w, h, TEAL, GOLDD, false) + ledge(x, y, w);
    else {
      const fl = w / 4;
      g += tier(x, y, w, h, GOLD, GOLDD, false);
      g += tier(x + fl, y, w / 2, h, TEAL, GOLDD, false);
      g += box(x + 8, y + 8, w - 16, h - 16, { stroke: GOLDD, sw: 1.5, extra: ' opacity=".55"' }) + ledge(x, y, w);
    }
    if (i === 0) g += lab(CX + w / 2 + 26, y + 30, t, { anchor: 'start', size: 36, fill: TEAL }) + lab(CX + w / 2 + 26, y + 60, 'the start', { anchor: 'start', size: 28, weight: 600, fill: TEALD });
    else { const hl = ` stroke="${TEALD}" stroke-width="6" paint-order="stroke"`; g += lab(CX, y + h / 2 - 2, t, { size: 42, fill: IVORY, extra: hl }) + lab(CX, y + h / 2 + 34, 'after ' + yrs + ' years', { size: 28, weight: 600, fill: IVORY, extra: hl }); }
    s += appear(g, a, b, 20);
    y += h;
  });
  const base = y;
  // card 2: the exact figure, to scale ($8,147.25 / $8,000 = 1.018 wider)
  const wx = 880 * (8147.25 / 8000);
  s += appear(box(CX - wx / 2, tops[3] - 1, wx, 142, { stroke: RED, sw: 3, extra: ' stroke-dasharray="9 7"' }) + lab(CX, base + 60, 'exact: about $8,147', { size: 38, fill: RED }), 0.333, 0.483, 10);
  // card 3: the last 12 years add more than the first 24 put together ($8,000 − $4,000 vs $4,000 − $1,000)
  s += appear(box(CX + 220, tops[3] + 4, 220 - 4, 132, { fill: GOLDL, extra: ' opacity=".55"' }) + lab(CX + 330, tops[3] + 58, 'last 12 years', { size: 28, weight: 700 }) + lab(CX + 330, tops[3] + 98, 'add $4,000', { size: 32 }), 0.667, 0.75, 8);
  const bx = CX - 240, bt = tops[1], bb = tops[3];
  s += appear(path(`M ${bx + 18} ${bt + 4} Q ${bx} ${bt + 4} ${bx} ${bt + 24} L ${bx} ${bb - 24} Q ${bx} ${bb - 4} ${bx + 18} ${bb - 4}`, { stroke: GOLDD, sw: 6 }), 0.667, 0.74, 8);
  s += appear(lab(bx - 22, (bt + bb) / 2 - 6, 'first 24', { anchor: 'end', size: 34, fill: GOLDD }) + lab(bx - 22, (bt + bb) / 2 + 32, 'years add', { anchor: 'end', size: 34, fill: GOLDD }) + lab(bx - 22, (bt + bb) / 2 + 70, '$3,000', { anchor: 'end', size: 34, fill: GOLDD }), 0.72, 0.817, 10);
  return svg(1200, 800, s, 'A stepped Art Deco tower of doublings, each tier twice as wide as the one above, drawn to scale. A small teal cap is the $1,000 start. Below it come tiers for $2,000 after 12 years, $4,000 after 24 years and $8,000 after 36 years, each with gold flanks for what that tier added. A dashed red outline marks the exact figure, about $8,147. Brackets show the last 12 years adding $4,000 against $3,000 for the first 24 years.');
}

// ---------- 5 It works against you: the tower sunk upside down as a red pit, debt at 24% ----------
export function pit() {
  const CX = 600, GY = 190;
  const T = [['×2', 220, 112, true], ['×1', 110, 64, false]];
  let s = '';
  s += path(`M 40 ${GY} L 1160 ${GY}`, { stroke: IVORY, sw: 4 }) + path(`M 40 ${GY - 14} L 1160 ${GY - 14}`, { stroke: IVORY, sw: 1.5, extra: ' opacity=".6"' });
  s += appear(deco(CX, 118, 'DEBT AT 24% A YEAR', { size: 46, fill: REDL }), 0.0, 0.1, 10);
  let y = GY;
  const ys = [];
  T.forEach(([t, w, h, yrs], i) => {
    const x = CX - w / 2;
    ys.push(y);
    const a = i * 0.045, b = a + 0.07;
    let g = tier(x, y, w, h, REDD, REDL, w > 100) + ledge(x, y + h + 7, w, REDL);
    g += deco(CX, y + (yrs ? 52 : 46), t, { size: 46, fill: IVORY });
    s += appear(g, a, b, -20);
    if (yrs) s += appear(lab(CX, y + 88, 'about 3 years', { size: 30, weight: 600, fill: IVORY }), 0.5 + i * 0.045, 0.5 + i * 0.045 + 0.1, 8);
    y += h;
  });
  s += appear(path(`M ${CX - 42} ${y + 6} L ${CX} ${y + 100} L ${CX + 42} ${y + 6} Z`, { fill: REDL, stroke: REDD, sw: 2 }), 0.15, 0.225, -10);
  s += appear(lab(CX, y + 160, '72 ÷ 24 = about 3 years to double', { size: 40, fill: REDL }), 0.55, 0.725, 10);
  return svg(1200, 800, s, 'The tower of doublings upside down as a red pit under a ground line. The pit steps down from wide to narrow: times two, marked about 3 years, then times one. The heading reads debt at 24% a year, and the caption reads 72 divided by 24 is about 3 years to double.');
}

// ---------- finale: the sunburst, 72 ÷ rate, and the three worked rates ----------
export function finale() {
  const CX = 600, CY = 330;
  let s = rays(CX, CY, 318, 32, -Math.PI / 2, GOLD, 0.45) + rays(CX, CY, 318, 32, -Math.PI / 2 + Math.PI / 32, TEALM, 0.3);
  s += dot(CX, CY, 226, { fill: BLACK, stroke: GOLD, sw: 6 }) + dot(CX, CY, 206, { stroke: GOLD, sw: 2 });
  s += txt(CX, CY - 8, '72 ÷ RATE', { font: DECO, size: 66, fill: GOLDL });
  s += lab(CX, CY + 50, '= YEARS TO DOUBLE', { size: 34, fill: IVORY, weight: 600 });
  [[220, '3%', '24'], [600, '6%', '12'], [980, '8%', '9']].forEach(([x, r, yrs]) => {
    s += box(x - 150, 672, 300, 112, { fill: BLACK, stroke: GOLD, sw: 4 }) + box(x - 142, 680, 284, 96, { stroke: GOLD, sw: 1.5 });
    s += lab(x - 62, 746, r, { size: 52, fill: GOLDL }) + lab(x + 54, 734, yrs, { size: 52, fill: IVORY }) + lab(x + 54, 766, 'years', { size: 28, fill: IVORY, weight: 600 });
  });
  return svg(1200, 800, s, 'A gold and teal sunburst around a black medallion that reads 72 divided by rate equals years to double. Beneath it three plaques show the worked rates: 3% doubles in 24 years, 6% in 12 years, 8% in 9 years.');
}

// Helpers and colours, exported so other page styles of this text can reuse them (STYLES.md).
export { DECO, GOLD, IVORY, bal, coin, deco, f, lab, ledge, rays, tier };
