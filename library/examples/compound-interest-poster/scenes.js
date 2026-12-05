// The pictures of the POSTER version of "Compound interest and the rule of 72". Same look as the story version
// (1930s Art Deco bank poster: black, gold, deep teal, ivory; Limelight + Josefin Sans), same method under the text,
// but drawn for a sheet: each picture BUILDS over ~2 s when its panel scrolls in (the panel's --p plays 0 → 1 over time,
// library/kit/play.js), so the windows below run through the whole 0-1 range with no dead time.
// Every number is from document.md or computed from it: balances = 1000 * 1.06^n (n = 12: 2,012.20; 36: 8,147.25).
// Counting numbers use data-num (the poster shell formats them with commas); the final text is already in place.
import { mv, appear, pop, enter, drawOn, loop, svg } from '../../kit/scene.js';
import { path, box, dot, txt } from '../../kit/media.js';
import { DECO, GOLD, IVORY, bal, coin, deco, f, lab, ledge, rays, tier } from '../compound-interest/scenes.js';

const GOLDL = '#E8C766', GOLDD = '#8F6F26', BLACK = '#0E1214', TEAL = '#0F5F63', TEALD = '#0A3F43', TEALM = '#17868A', TEALL = '#7FD6D8';
const RED = '#B3261E', REDL = '#E4574B', REDD = '#6E1713';
const LAB = "'Josefin Sans', system-ui, sans-serif";

// a number that counts up as the panel builds (SVG text); the text in the markup is the finished value
const fmt = (v) => Math.round(v).toLocaleString('en-US');
export function num(x, y, from, to, a, b, o = {}) {
  const { size = 44, fill = BLACK, font = LAB, weight = 700, anchor = 'middle', prefix = '', suffix = '' } = o;
  return `<text x="${f(x)}" y="${f(y)}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" data-num="${from},${to},${a},${b}" data-prefix="${prefix}" data-suffix="${suffix}">${prefix}${fmt(to)}${suffix}</text>`;
}
// grow a group up (or sideways) from its base: classes gy / gx are in the poster shell's CSS (scaleY / scaleX with --e)
const crop = (sv, vb) => sv.replace(/viewBox="[^"]*"/, `viewBox="${vb}"`);
const growY = (inner, a, b, ox, oy) => mv(inner, a, b, { o: 0 }, {}, { cls: 'gy', origin: [ox, oy] });
const growX = (inner, a, b, ox, oy) => mv(inner, a, b, { o: 0 }, {}, { cls: 'gx', origin: [ox, oy] });

// ---------- hero: the tower of doublings builds tier by tier under a sunburst; the rays slide with the pointer ----------
export function hero() {
  const CX = 500, BASE = 676, H = 104;
  const T = [['$1,000', 1000, 70], ['$2,000', 2000, 140], ['$4,000', 4000, 280], ['$8,000', 8000, 560]];
  let s = `<g class="mx" style="--d:90">${mv(rays(CX, BASE, 500, 22, Math.PI, GOLD, 0.34, Math.PI), 0, 0.4, { o: 0, s: 0.8 }, {}, { origin: [CX, BASE] })}</g>`;
  s += `<g class="mx" style="--d:-60">${mv(rays(CX, BASE, 500, 22, Math.PI + Math.PI / 44, TEALM, 0.4, Math.PI), 0.06, 0.46, { o: 0, s: 0.8 }, {}, { origin: [CX, BASE] })}</g>`;
  s += drawOn(path(`M 30 ${BASE} L 970 ${BASE}`, { stroke: GOLD, sw: 4 }) + path(`M 30 ${BASE + 14} L 970 ${BASE + 14}`, { stroke: GOLD, sw: 1.5 }), 0, 0.14);
  T.forEach(([t, v, w], i) => {
    const y = BASE - (4 - i) * H, x = CX - w / 2;
    const a = 0.1 + i * 0.17, b = a + 0.17;
    let g = tier(x, y, w, H, TEALD, GOLD) + ledge(x, y, w);
    g += num(CX + w / 2 + 24, y + H / 2 + 14, 0, v, a, b + 0.05, { anchor: 'start', fill: GOLDL, size: 42, prefix: '$' });
    if (i) g += lab(CX - w / 2 - 22, y + H / 2 + 14, '×2', { anchor: 'end', size: 40, fill: GOLD });
    s += mv(g, a, b, { y: -34, sx: 0.55, o: 0 }, {}, { origin: [CX, y] });
  });
  const top = BASE - 4 * H;
  s += pop(loop(path(`M ${CX - 14} ${top - 7} L ${CX} ${top - 100} L ${CX + 14} ${top - 7} Z`, { fill: GOLD, stroke: GOLDD, sw: 2 }), 'pulse', { origin: [CX, top - 7] }), 0.76, 0.9, [CX, top - 7]);
  s += appear(lab(CX, BASE + 66, 'DOUBLES ABOUT EVERY 12 YEARS AT 6%', { fill: IVORY, size: 36, weight: 600 }), 0.84, 1, 10);
  return svg(1000, 760, s, 'A black Art Deco poster: a stepped skyscraper of four tiers under a gold and teal sunburst, each tier twice as wide as the one above it and labelled with a doubling, $1,000 at the top, then $2,000, $4,000 and $8,000. The caption reads doubles about every 12 years at 6%. The rays slide with the pointer.');
}

// ---------- 1 Simple against compound: two stacks of yearly interest drop onto the same $1,000 block, to scale ----------
export function stacks() {
  const BASE = 650, K = 0.24, B0 = 1000 * K, W = 250, SX = 230, CXC = 600;
  let s = drawOn(path(`M 60 ${BASE} L 1140 ${BASE}`, { stroke: GOLD, sw: 3 }), 0, 0.08);
  const baseBlock = (x) => box(x, BASE - B0, W, B0, { fill: BLACK, stroke: GOLD, sw: 3 }) + lab(x + W / 2, BASE - B0 / 2 + 14, '$1,000', { fill: IVORY, size: 40 });
  s += appear(baseBlock(SX) + baseBlock(CXC), 0, 0.09, 18);
  s += appear(lab(SX + W / 2, BASE + 56, 'SIMPLE', { size: 42, fill: TEAL }) + lab(CXC + W / 2, BASE + 56, 'COMPOUND', { size: 42, fill: GOLDD }), 0.02, 0.12, 10);
  let y = BASE - B0;                       // simple: twelve equal slices of $60
  for (let n = 1; n <= 12; n++) {
    const h = 60 * K; y -= h;
    const a = 0.06 + (n - 1) * 0.03;
    s += enter(box(SX, y, W, h - 1.5, { fill: n % 2 ? TEALM : TEAL }), a, a + 0.08, 0, -40);
  }
  const ySimple = y;
  s += appear(lab(SX - 16, BASE - B0 - 4, '$60 a year', { anchor: 'end', size: 38 }) + path(`M ${SX - 10} ${BASE - B0 - 12} L ${SX + 24} ${BASE - B0 - 12}`, { stroke: BLACK, sw: 3 }), 0.1, 0.22, 8);
  let y2 = BASE - B0;                      // compound: slices grow, 6% of the balance each year
  for (let n = 1; n <= 12; n++) {
    const h = bal(n - 1) * 0.06 * K; y2 -= h;
    const a = 0.22 + (n - 1) * 0.04;
    s += enter(box(CXC, y2, W, h - 1.5, { fill: n % 2 ? GOLD : GOLDL, stroke: GOLDD, sw: 1 }), a, a + 0.1, 0, -40);
  }
  const yComp = y2;
  // the gap, to scale ($2,012.20 − $1,720 = about $292)
  const GX = CXC + W + 40;
  s += appear(path(`M ${SX + W + 8} ${ySimple} L ${GX + 20} ${ySimple}`, { stroke: RED, sw: 3, extra: ' stroke-dasharray="10 9"' }) + path(`M ${CXC + W + 8} ${yComp} L ${GX + 20} ${yComp}`, { stroke: RED, sw: 3, extra: ' stroke-dasharray="10 9"' }), 0.8, 0.9, 6);
  s += growY(path(`M ${GX} ${ySimple} L ${GX} ${yComp}`, { stroke: RED, sw: 7 }) + path(`M ${GX - 14} ${yComp + 16} L ${GX} ${yComp} L ${GX + 14} ${yComp + 16}`, { stroke: RED, sw: 7 }), 0.82, 0.94, GX, ySimple);
  s += appear(lab(GX + 34, (ySimple + yComp) / 2 + 2, 'about $292', { anchor: 'start', size: 44, fill: RED }) + lab(GX + 34, (ySimple + yComp) / 2 + 46, 'more', { anchor: 'start', size: 38, fill: RED }), 0.88, 1, 10);
  return crop(svg(1200, 740, s, 'Two stacks of slices dropped onto the same black $1,000 block, drawn to scale. Left, simple interest in teal: twelve equal slices of $60 a year. Right, compound interest in gold: twelve slices that grow each year. A dashed line and a red arrow mark the gap between the tops: about $292 more for compound.'), '20 110 1140 630');
}

// ---------- 2 The shape: a straight line and a curve over 12 years, drawn on, to scale ----------
export function chart() {
  const X0 = 190, X1 = 840, YB = 590, YT = 90, vmin = 1000, vmax = 2100;
  const px = (t) => X0 + (t * (X1 - X0)) / 12;
  const py = (v) => YB - ((v - vmin) * (YB - YT)) / (vmax - vmin);
  let s = '';
  [1000, 1500, 2000].forEach((v) => { s += appear(path(`M ${X0} ${f(py(v))} L ${X1 + 60} ${f(py(v))}`, { stroke: GOLD, sw: v === 1000 ? 3 : 1.5, extra: v === 1000 ? '' : ' opacity=".6"' }) + lab(X0 - 18, py(v) + 12, ({ 1000: '$1,000', 1500: '$1,500', 2000: '$2,000' })[v], { anchor: 'end', size: 34 }), 0, 0.1, 6); });
  [0, 6, 12].forEach((t) => { s += appear(path(`M ${f(px(t))} ${YB} L ${f(px(t))} ${YB + 12}`, { stroke: BLACK, sw: 3 }) + lab(px(t), YB + 56, t === 12 ? '12 years' : String(t), { size: 34 }), 0, 0.1, 6); });
  s += path(`M ${X0} ${YT - 10} L ${X0} ${YB}`, { stroke: BLACK, sw: 3 });
  s += appear(lab(515, 690, 'DRAWN TO SCALE: $1,000 AT 6% A YEAR', { size: 36, weight: 600, fill: TEALD }), 0.05, 0.15, 6);
  s += drawOn(path(`M ${f(px(0))} ${f(py(1000))} L ${f(px(12))} ${f(py(1720))}`, { stroke: TEAL, sw: 10 }), 0.08, 0.42);
  s += pop(dot(px(12), py(1720), 14, { fill: TEAL }), 0.4, 0.46, [px(12), py(1720)]);
  s += appear(lab(px(7.4), py(1000 + 60 * 7.4) + 92, 'SIMPLE', { size: 44, fill: TEAL }), 0.3, 0.42, 10);
  const pts = [];
  for (let i = 0; i <= 48; i++) pts.push(`${f(px(i / 4))} ${f(py(bal(i / 4)))}`);
  const gap = `M ${f(px(0))} ${f(py(1000))} L ${pts.join(' L ')} L ${f(px(12))} ${f(py(1720))} Z`;
  s += mv(path(gap, { fill: GOLD, extra: ' opacity=".42"' }), 0.72, 0.96, { o: 0 }, {});
  s += drawOn(path(`M ${pts.join(' L ')}`, { stroke: GOLDD, sw: 10 }), 0.42, 0.8);
  s += pop(dot(px(12), py(bal(12)), 14, { fill: GOLDD }), 0.78, 0.84, [px(12), py(bal(12))]);
  s += appear(lab(px(3.4), py(bal(3.4)) - 150, 'COMPOUND', { size: 44, fill: GOLDD }) + path(`M ${f(px(3.4))} ${f(py(bal(3.4)) - 130)} L ${f(px(4.4))} ${f(py(bal(4.4)) - 16)}`, { stroke: GOLDD, sw: 3 }), 0.62, 0.76, 10);
  return crop(svg(1000, 720, s, 'A chart drawn to scale over 12 years for $1,000 at 6% a year. A straight teal line for simple interest climbs steadily. A gold curve for compound interest bends upward, getting steeper every year. The widening gap between them is shaded gold.'), '30 50 960 660');
}

// ---------- 3 The rule of 72: the shortcut as three plaques under a turning sunburst ----------
export function formula() {
  let s = loop(mv(rays(400, 450, 520, 30, 0, GOLD, 0.34) + rays(400, 450, 520, 30, Math.PI / 30, TEALM, 0.3), 0, 0.3, { o: 0, s: 0.7 }, {}, { origin: [400, 450] }), 'spin', { origin: '50% 50%' });
  const plaque = (y, h, inner) => box(90, y, 620, h, { fill: BLACK, stroke: GOLD, sw: 5 }) + box(100, y + 10, 600, h - 20, { stroke: GOLD, sw: 1.5 }) + inner;
  s += pop(plaque(40, 190, num(400, 175, 0, 72, 0.08, 0.5, { size: 150, fill: GOLDL, font: DECO, weight: 400 })), 0.06, 0.3, [400, 135]);
  s += appear(txt(400, 300, '÷', { font: DECO, size: 90, fill: GOLD }), 0.3, 0.42, 8);
  s += pop(plaque(330, 150, txt(400, 430, 'RATE', { font: DECO, size: 78, fill: IVORY })), 0.4, 0.6, [400, 405]);
  s += appear(txt(400, 570, '=', { font: DECO, size: 90, fill: GOLD }), 0.58, 0.7, 8);
  s += pop(plaque(600, 190, txt(400, 685, 'YEARS\nTO DOUBLE', { font: DECO, size: 64, fill: IVORY })), 0.66, 0.9, [400, 695]);
  s += appear(lab(400, 860, 'THE YEARLY INTEREST RATE', { size: 36, weight: 600, fill: GOLDL }), 0.86, 1, 8);
  return svg(800, 900, s, 'Three black plaques stacked in front of a slowly turning gold and teal sunburst: 72, divided by, rate, equals, years to double.');
}

// ---------- 4 Doublings stack: four columns, each twice the last, with the doubling that built it ----------
export function doublings() {
  const YB = 620, U = 56, BW = 140, XS = [40, 210, 380, 550];
  const VALS = [1000, 2000, 4000, 8000], YRS = ['start', '12 years', '24 years', '36 years'];
  const seg = (x, from, to, fill, stroke) => box(x, YB - to * U, BW, (to - from) * U - 2, { fill, stroke, sw: 2 });
  const SEGS = [[0, 1, TEAL, TEALD], [1, 2, GOLDL, GOLD], [2, 4, GOLD, GOLDD], [4, 8, REDL, REDD]];     // base, then each doubling's addition
  let s = drawOn(path(`M 20 ${YB} L 1180 ${YB}`, { stroke: GOLD, sw: 3 }), 0, 0.06);
  XS.forEach((x, k) => {
    const a = 0.04 + k * 0.2, b = a + 0.18;
    let g = '';
    for (let j = 0; j <= k; j++) g += seg(x, SEGS[j][0], SEGS[j][1], SEGS[j][2], SEGS[j][3]);
    s += growY(g, a, b, x + BW / 2, YB);
    s += appear(num(x + BW / 2, YB - VALS[k] / 1000 * U - 24, 0, VALS[k], a + 0.04, b + 0.02, { size: 42, fill: k === 3 ? REDD : BLACK, prefix: '$' }), a + 0.06, b, 10);
    s += appear(lab(x + BW / 2, YB + 52, YRS[k], { size: 34, weight: 600, fill: TEALD }), a, a + 0.1, 8);
    if (k) s += appear(lab(x + BW / 2, YB - (VALS[k] / 1000 * U) / 2, '×2', { size: 64, fill: IVORY, extra: ` stroke="${[0, TEALD, GOLDD, REDD][k]}" stroke-width="10" paint-order="stroke"` }), b - 0.04, b + 0.04, 8);
  });
  // card 2: the exact figure, to scale
  const xe = XS[3], he = 8.14725 * U;
  s += appear(box(xe - 4, YB - he, BW + 8, he, { stroke: RED, sw: 3, extra: ' stroke-dasharray="9 7"' }) + lab(xe + BW / 2, 84, '(exact: about $8,147)', { size: 36, fill: RED }), 0.86, 0.98, 8);
  // card 3: the last 12 years add more than the first 24 put together
  const C1 = 800, C2 = 1000, CW = 110;
  s += growY(seg(C1, 0, 1, GOLDL, GOLD) + box(C1, YB - 3 * U, CW, 2 * U - 2, { fill: GOLD, stroke: GOLDD, sw: 2 }), 0.62, 0.82, C1 + CW / 2, YB);
  s += growY(box(C2, YB - 4 * U, CW, 4 * U - 2, { fill: REDL, stroke: REDD, sw: 2 }), 0.7, 0.9, C2 + CW / 2, YB);
  s += appear(num(C1 + CW / 2, YB - 3 * U - 22, 0, 3000, 0.7, 0.86, { size: 40, prefix: '$' }) + num(C2 + CW / 2, YB - 4 * U - 22, 0, 4000, 0.78, 0.94, { size: 40, fill: REDD, prefix: '$' }), 0.72, 0.9, 8);
  s += appear(lab(C1 + CW / 2, YB + 52, 'first 24', { size: 36, weight: 600, fill: TEALD }) + lab(C1 + CW / 2, YB + 90, 'years add', { size: 36, weight: 600, fill: TEALD }) + lab(C2 + CW / 2, YB + 52, 'last 12', { size: 36, weight: 600, fill: REDD }) + lab(C2 + CW / 2, YB + 90, 'years add', { size: 36, weight: 600, fill: REDD }), 0.72, 0.88, 8);
  return crop(svg(1200, 730, s, 'Four columns drawn to scale, each twice as tall as the one before: $1,000 at the start, $2,000 after 12 years, $4,000 after 24 years and $8,000 after 36 years. Each column is stacked from the doubling that built it. A dashed outline marks the exact figure, about $8,147. Two columns at the right compare what the first 24 years add, $3,000, with what the last 12 years add, $4,000.'), '10 50 1180 680');
}

// ---------- 5 It works against you: a race to double. 6% takes 12 years; at 24% the debt doubles in about 3 ----------
export function pit() {
  const X0 = 300, U = 60, Y1 = 190, Y2 = 380, BH = 40, XM = X0 + 3 * U;
  let s = '';
  s += appear(lab(40, Y1 + 28, '6%', { anchor: 'start', size: 72, fill: TEALL }) + lab(40, Y2 + 28, '24%', { anchor: 'start', size: 72, fill: REDL }), 0, 0.08, 8);
  s += growX(box(X0, Y1, 12 * U, BH, { fill: TEALM, stroke: TEALL, sw: 3 }), 0.06, 0.66, X0, Y1);
  s += growX(box(X0, Y2, 3 * U, BH, { fill: REDL, stroke: '#FFB4A8', sw: 3 }), 0.06, 0.21, X0, Y2);
  s += appear(path(`M ${XM} 100 L ${XM} 500`, { stroke: IVORY, sw: 3, extra: ' stroke-dasharray="10 10" opacity=".55"' }), 0.2, 0.3, 0);
  s += appear(num(X0 + 12 * U, Y1 - 24, 0, 12, 0.06, 0.66, { anchor: 'end', size: 46, fill: TEALL, suffix: ' years' }), 0, 0.1, 6);
  s += appear(num(XM - 16, Y2 - 24, 0, 3, 0.06, 0.21, { anchor: 'end', size: 46, fill: REDL, suffix: ' years' }), 0, 0.1, 6);
  s += appear(lab(XM + 24, Y2 + BH / 2 + 12, 'doubled', { anchor: 'start', size: 38, fill: REDL }), 0.21, 0.3, 8);
  s += appear(lab(X0 + 12 * U + 20, Y1 + BH / 2 + 12, 'doubled', { anchor: 'start', size: 38, fill: TEALL }), 0.66, 0.76, 8);
  s += appear(lab(XM + 24, Y1 + 100, '72 ÷ 6 = 12', { anchor: 'start', size: 40, fill: TEALL }), 0.7, 0.84, 8);
  s += appear(lab(XM + 24, Y2 + 100, '72 ÷ 24 = 3', { anchor: 'start', size: 40, fill: REDL }), 0.3, 0.45, 8);
  return crop(svg(1200, 560, s, 'A race to double, two bars drawn to the same scale in years. At 6% a year the bar runs 12 years before the money has doubled. At 24% a year the red bar is a quarter as long: the debt doubles in about 3 years, marked with a dashed line, while the 6% bar is still growing.'), '20 70 1180 450');
}

// ---------- finale: the sunburst turns behind the medallion, and the three worked rates ----------
export function finale() {
  const CX = 500, CY = 290;
  let s = loop(mv(rays(CX, CY, 250, 32, -Math.PI / 2, GOLD, 0.45) + rays(CX, CY, 250, 32, -Math.PI / 2 + Math.PI / 32, TEALM, 0.3), 0, 0.3, { o: 0, s: 0.7 }, {}, { origin: [CX, CY] }), 'spin', { origin: '50% 50%' });
  s += pop(dot(CX, CY, 200, { fill: BLACK, stroke: GOLD, sw: 6 }) + dot(CX, CY, 182, { stroke: GOLD, sw: 2 }), 0.06, 0.3, [CX, CY]);
  s += appear(txt(CX, CY - 4, '72 ÷ RATE', { font: DECO, size: 62, fill: GOLDL }) + lab(CX, CY + 52, '= YEARS TO DOUBLE', { size: 30, fill: IVORY, weight: 600 }), 0.22, 0.4, 10);
  [[170, '3%', 24, 0.4], [500, '6%', 12, 0.55], [830, '8%', 9, 0.7]].forEach(([x, r, yrs, a]) => {
    let g = box(x - 150, 590, 300, 124, { fill: BLACK, stroke: GOLD, sw: 4 }) + box(x - 142, 598, 284, 108, { stroke: GOLD, sw: 1.5 });
    g += lab(x - 66, 664, r, { size: 52, fill: GOLDL }) + num(x + 52, 650, 0, yrs, a, a + 0.22, { size: 52, fill: IVORY }) + lab(x + 52, 686, 'years', { size: 36, fill: IVORY, weight: 600 });
    s += mv(g, a, a + 0.15, { y: 40, o: 0 }, {});
  });
  return svg(1000, 740, s, 'A gold and teal sunburst, slowly turning, around a black medallion that reads 72 divided by rate equals years to double. Beneath it three plaques show the worked rates: 3% doubles in 24 years, 6% in 12 years, 8% in 9 years.');
}
