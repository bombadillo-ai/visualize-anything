// The pictures of the water-cycle piece. Look: a torn-paper collage picture book. Every shape is cut or torn paper with a pale
// fibre edge and a soft drop shadow (an feTurbulence + feDisplacementMap filter roughens the edge); sea blue, leaf green,
// sun yellow, cloud white, earth brown, one night-blue page for the rain and snow.
// Method under the text: a stacked proportion bar (96.5% and the rest), a rising-vapour diagram with the salt left behind and a
// tree that transpires, a cloud made of many dots with a magnified droplet and a nine-day calendar strip, rain, snow, sleet and
// hail falling from two clouds, a cutaway of the ground with three routes, and the whole cycle as five labelled arrows.
// Timing: with n cards, card k's motion runs in [k/n, (k+0.45)/n].
import { mv, appear, pop, enter, drawOn, loop, svg } from '../../kit/scene.js';
import { uid, path, box, dot, txt } from '../../kit/media.js';
import { catmull, rng } from '../../kit/hand.js';

const F = "'Baloo 2', 'Fredoka', 'Trebuchet MS', sans-serif";
const K = { sea: '#2E86BF', sea2: '#1D5E96', sea3: '#7CC0E3', leaf: '#5DAA4C', leaf2: '#3C8A47', sun: '#F6C63A', sun2: '#FFE488', cloud: '#FCFCF6', earth: '#8F5E3B', earth2: '#6C4328', rock: '#8E7A6C', night: '#14234A', coral: '#E4572E', ink: '#17324D', edge: '#FFFBEE', sky: '#BFE3F2', cream: '#FFF8E6', ice: '#DDEEF8', vap: '#6FBDE6', gray: '#C9C2B4' };

// ---------- the paper kit ----------
let SEED = 3;
function torn() {
  const id = uid('tp'); SEED += 2;
  const d = `<defs><filter id="${id}" x="-8%" y="-8%" width="116%" height="122%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".032" numOctaves="3" seed="${SEED}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G" result="d"/><feDropShadow in="d" dx="3" dy="6" stdDeviation="4" flood-color="#0B2A44" flood-opacity=".34"/></filter></defs>`;
  return { id, d, f: (inner) => `<g filter="url(#${id})">${inner}</g>` };
}
const EXT = ' paint-order="stroke"';
const P = (d, fill) => path(d, { fill, stroke: K.edge, sw: 5, extra: EXT });
const R = (x, y, w, h, fill, r = 8) => box(x, y, w, h, { fill, stroke: K.edge, sw: 5, r, extra: EXT });
const C = (x, y, r, fill) => dot(x, y, r, { fill, stroke: K.edge, sw: 4, extra: EXT });
const lab = (x, y, t, o = {}) => txt(x, y, t, { font: F, size: 36, fill: K.ink, weight: 700, ...o });
// a paper label tag centred at (x, y)
function tag(t, x, y, lines, size = 36, o = {}) {
  lines = [].concat(lines);
  const w = Math.max(...lines.map((l) => l.length)) * size * 0.5 + 44, h = lines.length * size * 1.12 + 24;
  return t.f(R(x - w / 2, y - h / 2, w, h, o.fill || K.cream, 10)) + txt(x, y - h / 2 + 12 + size * 0.82, lines.join('\n'), { font: F, size, fill: o.ink || K.ink, weight: 700 });
}
// a wavy-topped slab: top edge at y, bottom at yb, from x0 to x1 (a multiple of step wide)
function wavy(x0, x1, y, yb, amp = 12, step = 40) {
  let d = `M ${x0} ${y} Q ${x0 + step / 2} ${y - amp} ${x0 + step} ${y}`;
  for (let x = x0 + step * 2; x <= x1 + 0.5; x += step) d += ` T ${x} ${y}`;
  return d + ` L ${x1} ${yb} L ${x0} ${yb} Z`;
}
const dropD = (x, y, s) => `M ${x} ${y - 1.25 * s} C ${x + 0.95 * s} ${y - 0.2 * s} ${x + 0.85 * s} ${y + 0.9 * s} ${x} ${y + 0.9 * s} C ${x - 0.85 * s} ${y + 0.9 * s} ${x - 0.95 * s} ${y - 0.2 * s} ${x} ${y - 1.25 * s} Z`;
const drop = (x, y, s, fill = K.sea) => P(dropD(x, y, s), fill);
function sunShapes(x, y, r) {
  let rays = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, p = (ang, rr) => `${(x + Math.cos(ang) * rr).toFixed(1)} ${(y + Math.sin(ang) * rr).toFixed(1)}`;
    rays += P(`M ${p(a - 0.13, r + 4)} L ${p(a, r + 36)} L ${p(a + 0.13, r + 4)} Z`, K.sun);
  }
  return rays + C(x, y, r, K.sun) + C(x, y, r * 0.62, K.sun2);
}
function cloudShapes(cx, cy, w, fill = K.cloud) {
  const yb = cy + w * 0.12;
  return R(cx - w / 2, yb - w * 0.17, w, w * 0.17, fill, w * 0.085) + C(cx - w * 0.27, yb - w * 0.15, w * 0.13, fill) + C(cx - w * 0.05, yb - w * 0.22, w * 0.19, fill) + C(cx + w * 0.22, yb - w * 0.17, w * 0.15, fill) + C(cx + w * 0.38, yb - w * 0.1, w * 0.09, fill);
}
function vap(x, y0, y1, c = K.vap, w = 16) {
  const h = y0 - y1;
  return path(`M ${x} ${y0} C ${x + 28} ${y0 - h * 0.3} ${x - 28} ${y0 - h * 0.65} ${x} ${y1}`, { stroke: c, sw: w, extra: ' stroke-dasharray="26 20"' });
}
// a curved arrow, cubic p0 c1 c2 p3, with a head at p3
function arrow(t, p0, c1, c2, p3, col = K.coral, sw = 16) {
  const a = Math.atan2(p3[1] - c2[1], p3[0] - c2[0]), L = 44, W = 28, dx = Math.cos(a), dy = Math.sin(a);
  const b = [p3[0] - dx * L, p3[1] - dy * L], l = [b[0] - dy * W, b[1] + dx * W], r = [b[0] + dy * W, b[1] - dx * W];
  const d = `M ${p0[0]} ${p0[1]} C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  const head = `M ${l[0].toFixed(1)} ${l[1].toFixed(1)} L ${p3[0]} ${p3[1]} L ${r[0].toFixed(1)} ${r[1].toFixed(1)} Z`;
  return t.f(path(d, { stroke: K.edge, sw: sw + 8 }) + path(d, { stroke: col, sw }) + path(head, { fill: col, stroke: K.edge, sw: 4, extra: EXT }));
}
const rainStrip = (x, y, h = 40, c = K.sea3) => R(x - 6, y, 12, h, c, 6);
const snowflake = (x, y, s, c = '#fff') => [0, 60, 120].map((a) => `<g transform="rotate(${a} ${x} ${y})">${path(`M ${x - s} ${y} L ${x + s} ${y} M ${x - s * 0.62} ${y - s * 0.26} L ${x - s * 0.82} ${y} L ${x - s * 0.62} ${y + s * 0.26} M ${x + s * 0.62} ${y - s * 0.26} L ${x + s * 0.82} ${y} L ${x + s * 0.62} ${y + s * 0.26}`, { stroke: c, sw: 4 })}</g>`).join('');
function tree(t, x, base, trunkTop) {
  return t.f(R(x - 18, trunkTop, 36, base - trunkTop, K.earth2, 6) + C(x - 92, trunkTop + 6, 70, K.leaf2) + C(x + 92, trunkTop + 6, 70, K.leaf2) + C(x, trunkTop - 78, 96, K.leaf2) + C(x - 56, trunkTop - 30, 84, K.leaf) + C(x + 58, trunkTop - 30, 84, K.leaf) + C(x, trunkTop - 20, 78, K.leaf));
}
// the one landscape (hero and finale): sea, land, mountain, cloud, sun, river, ground water, five arrows
function land(o = {}) {
  const t = torn(), A = (a, b, inner, dy = 18) => (o.anim ? appear(inner, a, b, dy) : inner);
  let s = t.d;
  const sky = [[70, 100], [380, 62], [700, 82], [1010, 58], [1134, 110], [1150, 380], [1136, 700], [800, 744], [430, 730], [92, 746], [54, 520], [60, 270]];
  s += t.f(P(catmull(sky, true), K.sky));
  s += `<g class="mx" style="--d:${o.sunDrift ?? 0}">${t.f(sunShapes(195, 180, 64))}</g>`;
  s += loop(t.f(cloudShapes(700, 196, 320)), 'drift', { dur: 11 });
  s += t.f(P('M 690 585 L 818 408 L 905 262 L 990 400 L 1128 585 Z', K.rock) + P('M 905 262 L 858 352 L 884 340 L 906 366 L 934 340 L 960 352 Z', '#fff'));
  s += t.f(P(wavy(70, 590, 540, 735, 12, 40), K.sea) + P(wavy(70, 590, 566, 735, 10, 40), K.sea2) + [[110, 620], [330, 650], [200, 690], [420, 700], [470, 610]].map(([x, y]) => path(`M ${x} ${y} q 14 -12 28 0 t 28 0 t 28 0`, { stroke: K.sea3, sw: 7 })).join(''));
  s += t.f(P('M 540 553 C 650 523 760 560 860 540 C 980 518 1060 556 1140 540 L 1140 735 L 540 735 Z', K.leaf) + P('M 540 625 C 680 610 840 638 1140 620 L 1140 735 L 540 735 Z', K.earth) + P(wavy(620, 1140, 702, 735, 7, 52), K.sea3));
  s += t.f(path('M 850 546 C 790 574 700 544 640 564 C 604 574 584 548 572 530', { stroke: K.sea3, sw: 20 }));
  if (!o.labels) s += `<g>${[640, 700, 760].map((x, i) => loop(rainStrip(x + 20, 268 + i * 6, 40), 'fall', { delay: i * 0.7 })).join('')}</g>`;
  const arr = [
    { a: arrow(t, [262, 500], [255, 450], [262, 390], [262, 320]), tg: [372, 438, 'Evaporation'] },
    { a: arrow(t, [300, 300], [380, 234], [450, 222], [540, 226]), tg: [412, 168, 'Condensation'] },
    { a: arrow(t, [768, 296], [778, 340], [786, 366], [794, 410]), tg: [596, 336, 'Precipitation'] },
    { a: arrow(t, [820, 502], [760, 476], [690, 486], [606, 470]), tg: [640, 430, 'Runoff'] },
    { a: arrow(t, [1088, 566], [1088, 600], [1088, 640], [1088, 690]), tg: [905, 662, 'Soaks in'] },
  ];
  arr.forEach((r, i) => {
    s += A(0.08 + i * 0.17, 0.2 + i * 0.17, r.a + (o.labels ? tag(t, r.tg[0], r.tg[1], r.tg[2], 36) : ''));
  });
  return s;
}

// ---------- hero ----------
export function hero() {
  return svg(1200, 800, land({ sunDrift: 90 }), 'A torn-paper landscape: a yellow sun at upper left, a white cloud, a brown mountain with a snow cap, green land with a river running to a blue sea and a layer of ground water, and five coral arrows going round: up from the sea, across to the cloud, down as rain, along the river and into the ground.');
}

// ---------- 1 most of it is in the sea: a stacked proportion bar ----------
export function sea() {
  const t = torn();
  const X0 = 70, W = 1060, Y = 280, H = 170, seaW = W * 0.965, rx = X0 + seaW;
  let s = t.d;
  const bar = t.f(P(wavy(X0, rx, Y, Y + H, 10, 33), K.sea));
  s += mv(bar, 0, 0.1, { x: -520, o: 0 }, {});
  s += appear(txt(X0 + 44, Y + 74, 'about 96.5%', { font: F, size: 76, weight: 800, fill: K.edge, anchor: 'start' }) + txt(X0 + 46, Y + 148, 'salt water in the oceans', { font: F, size: 38, weight: 600, fill: K.edge, anchor: 'start' }), 0.05, 0.15, 14);
  s += appear(t.f(R(rx, Y, X0 + W - rx, H, K.gray, 4)) + tag(t, 960, 232, 'the rest: 3.5%', 36), 0.1, 0.17, 12);
  s += appear(lab(X0, 505, '100% − 96.5% = 3.5%', { size: 30, anchor: 'start', weight: 600 }), 0.1, 0.17, 8);
  const chip = (x, icon, lines) => t.f(R(x, 562, 330, 150, K.cream, 12)) + icon + txt(x + 126, 625, lines.join('\n'), { font: F, size: 32, weight: 700, fill: K.ink, anchor: 'start' });
  const lead = (cx) => path(`M ${rx + 18} ${Y + H + 6} C ${rx + 18} 530 ${cx} 520 ${cx} 560`, { stroke: K.ink, sw: 4, extra: ' stroke-dasharray="3 10"' });
  const iceIcon = (x) => t.f(P(`M ${x + 22} 680 L ${x + 52} 610 L ${x + 70} 650 L ${x + 90} 600 L ${x + 112} 680 Z`, K.ice) + P(`M ${x + 22} 686 L ${x + 112} 686 L ${x + 112} 700 L ${x + 22} 700 Z`, K.sea3));
  const gndIcon = (x) => t.f(P(`M ${x + 20} 610 L ${x + 112} 610 L ${x + 112} 700 L ${x + 20} 700 Z`, K.earth) + P(wavy(x + 20, x + 112, 664, 700, 5, 23), K.sea3));
  s += appear(lead(235) + chip(70, iceIcon(70), ['ice caps', 'and glaciers']), 0.14, 0.2, 10);
  s += appear(lead(600) + chip(435, gndIcon(435), ['held', 'underground']), 0.17, 0.225, 10);
  // card 2: the tiny fraction that keeps moving
  const flow = [0, 1, 2].map((i) => path(`M ${800 + 24 + i * 30} 600 q 12 -12 24 0 t 24 0`, { stroke: K.sea, sw: 8 })).join('') + C(836, 672, 11, K.sea3) + C(868, 654, 8, K.sea3);
  s += appear(lead(965) + chip(800, t.f(R(820, 602, 84, 98, K.sea3, 10)) + loop(flow, 'bob', { dur: 2.2 }), ['rivers, lakes', 'and the air']), 0.5, 0.6, 10);
  s += appear(lab(1130, 756, 'a tiny fraction, but it keeps moving', { size: 34, anchor: 'end', weight: 700, fill: K.sea2 }), 0.56, 0.7, 10);
  return svg(1200, 800, s, 'One long blue paper bar labelled about 96.5%, salt water in the oceans, with a small grey piece at its right end labelled the rest, 3.5%; the sum 100% minus 96.5% equals 3.5% is written beneath. Three cards hang from the rest: ice caps and glaciers, held underground, and rivers, lakes and the air, a tiny fraction that keeps moving.');
}

// ---------- 2 evaporation: sun, sea, rising invisible vapour, salt left behind; then a tree that transpires ----------
export function evap() {
  const t = torn();
  let s = t.d;
  s += appear(`<g class="mx" style="--d:0">${t.f(sunShapes(190, 160, 66))}</g>`, 0, 0.07, 10);
  s += appear(t.f(P(wavy(60, 700, 500, 740, 12, 40), K.sea) + P(wavy(60, 700, 520, 740, 10, 40), K.sea2)), 0, 0.07, 14);
  const strips = [150, 250, 350, 450, 550, 640].map((x, i) => loop(vap(x, 480, 270 + (i % 2) * 20), 'bob', { delay: i * 0.4, dur: 3 })).join('');
  s += appear(t.f(strips), 0.06, 0.17, 24);
  s += appear(tag(t, 520, 150, ['invisible', 'water vapour'], 36), 0.1, 0.18, 10);
  const salt = [[130, 585], [250, 705], [470, 585], [570, 705], [650, 600], [380, 710], [140, 690]].map(([x, y], i) => t.f(R(x - 20, y - 20, 40, 40, '#fff', 5)) + path(`M ${x - 9} ${y - 8} L ${x + 3} ${y - 8}`, { stroke: K.sea3, sw: 4 })).join('');
  s += appear(salt + tag(t, 360, 648, 'the salt stays behind', 34), 0.13, 0.22, 10);
  // card 2: the tree
  s += appear(t.f(P('M 760 640 C 860 618 1000 650 1140 628 L 1140 740 L 760 740 Z', K.earth) + P('M 760 640 C 860 618 1000 650 1140 628 L 1140 656 C 1000 678 860 646 760 668 Z', K.leaf)), 0.5, 0.57, 14);
  const TX = 900;
  const roots = [[-60, 40], [-20, 52], [24, 50], [64, 38]].map(([dx, dy]) => path(`M ${TX} 664 Q ${TX + dx * 0.4} ${664 + dy * 0.7} ${TX + dx} ${664 + dy}`, { stroke: K.earth2, sw: 6 })).join('');
  s += appear(roots, 0.5, 0.58, 0);
  s += pop(tree(t, TX, 664, 440), 0.53, 0.62, '50% 100%');
  const up = [-46].map((dx) => path(`M ${TX + dx} 640 L ${TX + dx} 560 M ${TX + dx - 12} 576 L ${TX + dx} 558 L ${TX + dx + 12} 576`, { stroke: K.sea, sw: 7 })).join('');
  s += appear(up + tag(t, 1062, 590, ['water drawn', 'up from the soil'], 28), 0.58, 0.66, 8);
  const leafVap = [830, 900, 970].map((x, i) => loop(vap(x, 262, 190 + (i % 2) * 14), 'bob', { delay: i * 0.5, dur: 3 })).join('');
  s += appear(t.f(leafVap), 0.62, 0.7, 14);
  s += appear(tag(t, 900, 120, ['transpiration', 'through the leaves'], 34), 0.66, 0.72, 10);
  return svg(1200, 800, s, 'Left: a yellow sun over a blue paper sea; dashed paper strips rise from the sea and are labelled invisible water vapour, while white salt crystals stay in the water, labelled the salt stays behind. Right: a green tree on brown soil, its roots drawing water up, releasing vapour from its leaves, labelled transpiration.');
}

// ---------- 3 condensation: vapour rises, air cools, a cloud of dots forms; then nine days ----------
export function cloud() {
  const t = torn(), r = rng(11);
  let s = t.d;
  const E = [[270, 190, 130, 58], [390, 150, 140, 68], [500, 195, 130, 56]];
  const dots = [];
  for (let gx = 130; gx <= 650; gx += 36) for (let gy = 84; gy <= 262; gy += 34) {
    const x = gx + (r.next() - 0.5) * 12, y = gy + (r.next() - 0.5) * 12;
    if (E.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1)) dots.push([x, y, 15 + r.next() * 6, r.next() < 0.45]);
  }
  // sea strip and vapour (card 1)
  s += appear(t.f(P(wavy(60, 420, 520, 570, 8, 40), K.sea)), 0, 0.05, 10);
  s += appear(t.f([110, 170, 230, 290, 350].map((x, i) => loop(vap(x, 504, 290 + (i % 2) * 14), 'bob', { delay: i * 0.4, dur: 3 })).join('')), 0.02, 0.1, 16);
  s += appear(tag(t, 505, 430, ['vapour rises', 'and the air cools'], 32), 0.06, 0.13, 10);
  const dl = dots.sort((a, b) => a[0] - b[0]).map(([x, y, rr, alt], i) => mv(C(x, y, rr, alt ? '#DCEBF7' : K.cloud), 0.08 + (i / dots.length) * 0.08, 0.1 + (i / dots.length) * 0.08 + 0.04, { s: 0.2, o: 0 }, {}));
  s += t.f(dl.join(''));
  s += appear(lab(665, 122, 'billions of droplets\nmake a cloud', { size: 36, anchor: 'start' }), 0.12, 0.19, 10);
  // the magnified droplet
  const zx = 800, zy = 430;
  let zoom = t.f(C(zx, zy, 108, '#fff')) + dot(zx, zy, 108, { stroke: K.ink, sw: 4 });
  zoom += P(`M ${zx - 14} ${zy - 4} L ${zx - 4} ${zy - 14} L ${zx + 12} ${zy - 8} L ${zx + 14} ${zy + 8} L ${zx} ${zy + 14} L ${zx - 12} ${zy + 8} Z`, '#8A7F73');
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; zoom += C(zx + Math.cos(a) * 44, zy + Math.sin(a) * 44, 11, K.sea3); }
  for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2 + 0.2; zoom += C(zx + Math.cos(a) * 78, zy + Math.sin(a) * 78, 9, K.sea3); }
  s += appear(path('M 600 236 C 660 300 720 330 760 346', { stroke: K.ink, sw: 4, extra: ' stroke-dasharray="3 10"' }) + zoom, 0.14, 0.21, 10);
  s += appear(lab(925, 400, 'droplets form\non specks of\ndust and salt', { size: 32, anchor: 'start' }), 0.17, 0.225, 10);
  // card 2: nine days
  s += appear(lab(1120, 566, 'a water molecule spends only about\nnine days in the atmosphere, on average', { size: 34, anchor: 'end' }), 0.5, 0.58, 8);
  const xs = Array.from({ length: 9 }, (_, i) => 78 + i * 118);
  s += xs.map((x, i) => appear(t.f(R(x, 632, 100, 90, K.cream, 10)) + lab(x + 50, 702, String(i + 1), { size: 46 }), 0.5 + i * 0.008, 0.56 + i * 0.008, 8)).join('');
  s += mv(drop(xs[8] + 50, 682, 22, K.sea), 0.56, 0.68, { x: -(8 * 118) }, {});
  s += appear(path(`M ${xs[8] + 50} 728 L ${xs[8] + 50} 760 M ${xs[8] + 36} 744 L ${xs[8] + 50} 760 L ${xs[8] + 64} 744`, { stroke: K.coral, sw: 9 }), 0.66, 0.72, 0);
  return svg(1200, 800, s, 'A small blue sea strip with dashed vapour strips rising to a cloud made of dozens of small white paper dots, labelled billions of droplets make a cloud. A magnified circle shows a grey speck of dust ringed by blue droplets: droplets form on specks of dust and salt. Along the bottom, nine numbered day squares with a water drop that travels from day 1 to day 9 and then falls, labelled about nine days in the atmosphere, on average.');
}

// ---------- 4 precipitation: rain from one cloud, snow, sleet and hail from a cold one ----------
export function precip() {
  const t = torn();
  let s = t.d;
  s += appear(t.f(cloudShapes(330, 280, 440)), 0, 0.07, 14);
  s += appear(lab(330, 76, 'droplets join and\ngrow heavy', { size: 36, fill: K.cream }), 0, 0.08, 10);
  s += mv(t.f([[268, 280], [330, 268], [392, 282]].map(([x, y]) => drop(x, y, 10, K.sea3)).join('')), 0, 0.06, { o: 0 }, {});
  s += appear(t.f(drop(330, 338, 22, K.sea)), 0.05, 0.12, -10);
  const cols = [190, 260, 330, 400, 470];
  s += appear(cols.map((x, i) => loop(t.f([0, 1].map((j) => rainStrip(x, 390 + j * 110 + (i % 2) * 36, 54)).join('')), 'fall', { delay: i * 0.55 })).join(''), 0.09, 0.19, 0);
  s += appear(t.f(P(wavy(70, 590, 700, 745, 8, 40), K.sea)), 0.12, 0.2, 10);
  s += appear(lab(330, 672, 'rain', { size: 60, fill: '#9FD5F2' }), 0.15, 0.225, 10);
  // card 2: the cold cloud
  s += appear(t.f(cloudShapes(930, 280, 440, K.ice)), 0.5, 0.57, 14);
  s += appear(lab(930, 76, 'when it’s cold', { size: 36, fill: K.cream }), 0.5, 0.57, 10);
  const colx = [800, 930, 1060];
  const flakes = loop(t.f([[0, 390], [-24, 450], [22, 510], [0, 565]].map(([dx, y], i) => snowflake(colx[0] + dx, y, 22 - (i % 2) * 4)).join('')), 'fall', { delay: 0.2 });
  const sleet = loop(t.f([[0, 395], [-26, 455], [24, 515], [0, 570]].map(([dx, y], i) => (i % 2 ? drop(colx[1] + dx, y, 12, K.sea3) : C(colx[1] + dx, y, 14, '#EAF4FB'))).join('')), 'fall', { delay: 0.9 });
  const hail = loop(t.f([[-10, 392], [24, 452], [-22, 512], [8, 568]].map(([dx, y], i) => C(colx[2] + dx, y, 15 - (i % 2) * 3, '#C9D8E4')).join('')), 'fall', { delay: 1.6 });
  s += appear(flakes + sleet + hail, 0.54, 0.64, 0);
  s += appear(t.f(P(wavy(700, 1130, 716, 745, 14, 43), '#F5FAFE') + P('M 740 716 L 860 676 L 950 716 Z', '#DCE9F3') + P('M 950 716 L 1050 680 L 1130 716 Z', '#DCE9F3')), 0.56, 0.64, 10);
  s += appear(lab(colx[0], 652, 'snow', { size: 40, fill: K.cream }) + lab(colx[1], 652, 'sleet', { size: 40, fill: K.cream }) + lab(colx[2], 652, 'hail', { size: 40, fill: K.cream }), 0.62, 0.72, 8);
  return svg(1200, 800, s, 'On a night-blue page. Left: a white paper cloud in which small droplets join into a bigger one, labelled droplets join and grow heavy; blue rain strips fall onto the sea, labelled rain. Right: an icy cloud labelled when it’s cold, with three columns falling over snowy hills: paper snowflakes, sleet (drops and ice), and hail, labelled snow, sleet and hail.');
}

// ---------- 5 collection: a cutaway of the ground, three routes, and round again ----------
export function collect() {
  const t = torn();
  let s = t.d;
  const S = [[430, 452], [580, 446], [700, 398], [800, 330], [900, 254], [1010, 170], [1090, 236], [1150, 262]];
  const surf = S.map(([x, y]) => `${x} ${y}`).join(' L ');
  const grass = `M ${surf} L ${[...S].reverse().map(([x, y]) => `${x} ${y + 26}`).join(' L ')} Z`;
  // base: land, sea, cloud, rain (card 1)
  s += appear(t.f(P(`M ${surf} L 1150 705 L 430 705 Z`, K.earth) + P(grass, K.leaf) + P(wavy(60, 440, 462, 705, 10, 38), K.sea) + P(wavy(60, 440, 490, 705, 9, 38), K.sea2) + [[100, 540], [240, 580], [160, 640], [330, 620]].map(([x, y]) => path(`M ${x} ${y} q 14 -12 28 0 t 28 0 t 28 0`, { stroke: K.sea3, sw: 7 })).join('')), 0, 0.06, 12);
  s += appear(loop(t.f(cloudShapes(640, 150, 300)), 'drift', { dur: 12 }) + [570, 630, 690].map((x, i) => loop(rainStrip(x, 216 + i * 8, 44), 'fall', { delay: i * 0.6 })).join(''), 0, 0.06, 10);
  const river = `M 800 322 C 740 350 700 380 660 392 C 600 410 560 430 520 438 C 480 446 460 452 446 464`;
  s += drawOn(t.f(path(river, { stroke: K.sea3, sw: 20 })), 0.04, 0.1);
  s += appear(lab(330, 388, 'runs off\nto the sea', { size: 36 }), 0.07, 0.11, 8);
  // card 2: soaks in, groundwater, spring and well
  s += appear(t.f(P(wavy(440, 1150, 590, 655, 7, 71), K.sea)), 0.25, 0.31, 10);
  s += appear(lab(800, 636, 'groundwater', { size: 36, fill: K.cream }), 0.27, 0.33, 6);
  s += [760, 860, 960].map((x, i) => appear(arrow(t, [x, S.reduce((m, [sx, sy], j) => (j && S[j - 1][0] <= x && sx >= x ? S[j - 1][1] + (sy - S[j - 1][1]) * (x - S[j - 1][0]) / (sx - S[j - 1][0]) : m), 400) + 40], [x, 470], [x, 520], [x, 584], K.sea2, 12), 0.27 + i * 0.01, 0.33 + i * 0.01, 0)).join('');
  s += appear(lab(650, 505, 'soaks in', { size: 38, fill: K.cream }), 0.3, 0.34, 6);
  s += appear(t.f(path('M 470 598 L 470 520 L 462 468', { stroke: K.sea3, sw: 14 }) + R(1098, 262, 26, 380, K.earth2, 3) + R(1086, 238, 50, 24, K.leaf2, 4) + P('M 1080 238 L 1111 214 L 1142 238 Z', '#C8553D')), 0.30, 0.36, 8);
  s += appear(lab(484, 560, 'spring', { size: 26, fill: K.cream, anchor: 'start', weight: 600 }) + lab(1076, 440, 'well', { size: 28, fill: K.cream, anchor: 'end', weight: 600 }), 0.31, 0.36, 6);
  s += appear(lab(800, 752, 'groundwater feeds springs and wells', { size: 34 }), 0.32, 0.36, 8);
  // card 3: snow stays as ice
  s += pop(t.f(P('M 1010 164 L 928 232 L 952 238 L 972 258 L 996 238 L 1018 260 L 1040 238 L 1066 246 L 1086 234 Z', '#fff')), 0.5, 0.58, '50% 100%');
  s += appear(loop([[850, 190], [1090, 110], [1120, 170]].map(([x, y]) => snowflake(x, y, 14, '#fff')).join('').replace(/#fff/g, '#7FB0D5'), 'bob', { dur: 3 }) + lab(800, 60, 'snow stays as ice\nfor years', { size: 34, anchor: 'start' }), 0.52, 0.6, 8);
  // card 4: the sun, and round again
  s += appear(`<g class="mx" style="--d:0">${t.f(sunShapes(170, 150, 58))}</g>`, 0.75, 0.81, 12);
  s += appear(arrow(t, [200, 450], [120, 410], [90, 320], [150, 262]), 0.77, 0.84, 0);
  s += appear(lab(205, 290, 'then the sun warms it,\nand it starts again', { size: 34, anchor: 'start' }), 0.8, 0.86, 8);
  return svg(1200, 800, s, 'A cutaway of the land: a blue sea at left, brown soil with a green top and a snow-capped mountain at right, and a layer of ground water underneath. Rain falls from a cloud; a river runs off to the sea; blue arrows soak down into the ground water, which feeds a spring and a well; the snow on the peak stays as ice for years; a coral arrow carries water from the sea back up to a yellow sun, so the loop starts again.');
}

// ---------- finale: the whole cycle, all five arrows labelled ----------
export function finale() {
  return svg(1200, 800, land({ labels: true, anim: true }), 'The whole water cycle in one torn-paper landscape with five labelled coral arrows: Evaporation up from the sea, Condensation into the cloud, Precipitation down onto the mountain, Runoff along the river to the sea, and Soaks in down to the ground water.');
}
