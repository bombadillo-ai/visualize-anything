// The pictures of the Monty Hall problem. Look: a 1960s-70s TV game show set as flat graphic design: big numbered doors with
// marquee bulbs, a stage floor, bold retro type (Bungee for display, DM Sans for labels), saturated teal / tangerine / hot pink /
// sunflower / deep purple, starbursts. Generic figures only: a white glove for the host, no faces, no likenesses.
// The method under the text: the game as a row of three doors; the 1/3 vs 2/3 icon array; the probability tree;
// 100 doors; host-knows against host-at-random; the final switch.
// Timings: with n steps, step k's motion runs in [k/n, (k+0.45)/n].
import { mv, appear, pop, enter, fadeOut, drawOn, loop, count, svg } from '../../kit/scene.js';
import { uid, defs, path, box, dot, txt } from '../../kit/media.js';

const BUNGEE = "'Bungee', 'Righteous', Impact, sans-serif", DM = "'DM Sans', system-ui, sans-serif";
const TEAL = '#12A5A0', TEALD = '#0B6F6F', ORG = '#FF7A1A', PINK = '#F0338C', YEL = '#FFC93C', PUR = '#2B1650', PURL = '#3A1F66', PURM = '#6A47B0';
const CREAM = '#FFF6E0', INK = '#241038', WIN = '#17A35B', LOSE = '#CFC3EA';
const DCOL = [TEAL, ORG, PINK];
const f = (v) => +(+v).toFixed(1);
const lab = (x, y, t, o = {}) => txt(x, y, t, { font: DM, fill: INK, size: 28, weight: 700, ...o });
const big = (x, y, t, o = {}) => txt(x, y, t, { font: BUNGEE, fill: INK, size: 44, ...o });

// ---------- small flat things ----------
export function goat(x, y, s = 1, flip = false) {
  const g = `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">`
    + [-36, -22, 22, 36].map((lx) => box(lx - 5, -46, 10, 46, { fill: CREAM, stroke: INK, sw: 3, r: 3 })).join('')
    + path('M -46 -72 L -64 -90', { stroke: INK, sw: 5 })
    + `<ellipse cx="0" cy="-66" rx="50" ry="27" fill="${CREAM}"/>`
    + path('M 44 -86 Q 36 -122 60 -126', { stroke: INK, sw: 6 }) + path('M 54 -88 Q 54 -118 74 -118', { stroke: INK, sw: 6 })
    + `<ellipse cx="56" cy="-92" rx="22" ry="18" fill="${CREAM}"/><ellipse cx="74" cy="-86" rx="13" ry="10" fill="${CREAM}"/>`
    + path('M 40 -96 L 20 -100 L 38 -86 Z', { fill: CREAM }) + path('M 72 -78 L 68 -56 L 80 -74 Z', { fill: CREAM })
    + `<circle cx="58" cy="-97" r="3.2" fill="${INK}" stroke="none"/></g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})">${g}</g>`;
}
export function car(x, y, s = 1) {
  const g = path('M -95 -30 Q -95 -52 -70 -54 L -45 -54 L -22 -86 L 38 -86 L 62 -54 L 86 -52 Q 98 -50 98 -30 L 98 -20 L -95 -20 Z', { fill: ORG, stroke: INK, sw: 4 })
    + path('M -36 -58 L -18 -78 L 2 -78 L 2 -58 Z', { fill: '#BFEFF0', stroke: INK, sw: 3 }) + path('M 14 -58 L 14 -78 L 34 -78 L 52 -58 Z', { fill: '#BFEFF0', stroke: INK, sw: 3 })
    + dot(-55, -18, 21, { fill: INK }) + dot(-55, -18, 8, { fill: CREAM }) + dot(58, -18, 21, { fill: INK }) + dot(58, -18, 8, { fill: CREAM })
    + path('M 88 -44 L 98 -44', { stroke: YEL, sw: 8 });
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${g}</g>`;
}
// The host's white glove (hand only), fingertips at the origin, pointing left, sleeve running off to the right.
export function glove(x, y, s = 1) {
  const g = path('M 130 -48 L 360 -60 L 360 60 L 130 48 Z', { fill: PUR, stroke: INK, sw: 4 }) + box(116, -50, 26, 100, { fill: CREAM, stroke: INK, sw: 4, r: 5 })
    + box(14, -42, 108, 84, { fill: CREAM, stroke: INK, sw: 4, r: 30 }) + box(-44, -38, 70, 22, { fill: CREAM, stroke: INK, sw: 4, r: 11 }) + box(-52, -11, 82, 22, { fill: CREAM, stroke: INK, sw: 4, r: 11 })
    + box(-44, 16, 70, 22, { fill: CREAM, stroke: INK, sw: 4, r: 11 }) + path('M 70 -42 Q 90 -78 112 -70', { stroke: INK, sw: 4, fill: CREAM });
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${g}</g>`;
}
function star(x, y, ro, ri, n, fill, stroke = INK, rot = 0) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n - Math.PI / 2, r = i % 2 ? ri : ro; pts.push(`${f(x + r * Math.cos(a))} ${f(y + r * Math.sin(a))}`); }
  return path(`M ${pts.join(' L ')} Z`, { fill, stroke, sw: 4 });
}
const sparkle = (x, y, r, c = YEL) => path(`M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z`, { fill: c });
const check = (x, y, r = 36) => dot(x, y, r, { fill: WIN, stroke: INK, sw: 4 }) + path(`M ${x - r * 0.45} ${y} L ${x - r * 0.1} ${y + r * 0.35} L ${x + r * 0.5} ${y - r * 0.35}`, { stroke: '#fff', sw: 8 });
const cross = (x, y, r = 36) => dot(x, y, r, { fill: LOSE, stroke: INK, sw: 4 }) + path(`M ${x - r * 0.35} ${y - r * 0.35} L ${x + r * 0.35} ${y + r * 0.35} M ${x + r * 0.35} ${y - r * 0.35} L ${x - r * 0.35} ${y + r * 0.35}`, { stroke: INK, sw: 8 });
const arrow = (x1, y1, x2, y2, c, w = 7) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 20; return path(`M ${x1} ${y1} L ${x2} ${y2}`, { stroke: c, sw: w }) + path(`M ${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)} L ${x2} ${y2} L ${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)}`, { stroke: c, sw: w }); };
const pill = (x, y, w, h, fill, t, o = {}) => box(x - w / 2, y - h / 2, w, h, { fill, stroke: INK, sw: 4, r: h / 2 }) + lab(x, y + (o.size || 28) * 0.34, t, { fill: CREAM, size: 28, ...o });

// Marquee bulbs round a rectangle (left, top, right sides), alternating in two phases that chase when motion is on.
function ring(x0, y0, x1, y1, gap = 28, r = 6) {
  const pts = [];
  for (let x = x0; x <= x1 + 0.1; x += (x1 - x0) / Math.max(1, Math.round((x1 - x0) / gap))) pts.push([x, y0]);
  const nv = Math.max(1, Math.round((y1 - y0) / gap));
  for (let i = 1; i <= nv; i++) { const y = y0 + (y1 - y0) * (i / nv); pts.push([x1, y]); }
  const rev = []; for (let i = 1; i <= nv; i++) rev.push([x0, y0 + (y1 - y0) * (i / nv)]);
  const all = [...rev.reverse(), ...pts];
  let A = '', B = '';
  all.forEach(([x, y], i) => { const d = dot(x, y, r, { fill: YEL, stroke: INK, sw: 2 }); if (i % 2) B += d; else A += d; });
  return loop(A, 'blink', { dur: 1.2 }) + loop(B, 'blink', { dur: 1.2, delay: 0.6 });
}
function door(cx, base, w, h, n, col, o = {}) {
  const x0 = cx - w / 2, top = base - h;
  const frame = box(x0 - 22, top - 22, w + 44, h + 22, { fill: PURL, stroke: INK, sw: 4, r: 12 });
  const bulbs = o.bulbs === false ? '' : ring(x0 - 11, top - 11, x0 + w + 11, base - 6, 28, 6);
  const back = box(x0, top, w, h, { fill: '#150A2B' }) + path(`M ${x0} ${base - 40} L ${x0 + w} ${base - 40}`, { stroke: '#2B1650', sw: 3 });
  const fs = Math.round(w * 0.36);
  const panel = box(x0, top, w, h, { fill: col, stroke: INK, sw: 4 }) + box(x0 + w * 0.12, top + h * 0.1, w * 0.76, h * 0.34, { fill: 'none', stroke: INK, sw: 3, r: 6, extra: ' opacity=".35"' }) + box(x0 + w * 0.12, top + h * 0.5, w * 0.76, h * 0.38, { fill: 'none', stroke: INK, sw: 3, r: 6, extra: ' opacity=".35"' })
    + (n !== null ? txt(cx, top + h * 0.34 + fs * 0.34, n, { font: BUNGEE, size: fs, fill: CREAM, extra: ` stroke="${INK}" stroke-width="3" paint-order="stroke"` }) : '') + dot(x0 + w * 0.85, top + h * 0.62, w * 0.04, { fill: YEL, stroke: INK, sw: 3 });
  return { frame, bulbs, back, panel, x0, top, origin: [x0, top + h / 2] };
}
const stage = () => path('M 80 610 L 1120 610 L 1170 770 L 30 770 Z', { fill: PURL, stroke: INK, sw: 4 }) + path('M 80 610 L 1120 610', { stroke: YEL, sw: 6 });

// ---------- hero: three doors, chasing bulbs, a spotlight that follows the pointer ----------
export function hero() {
  const DX = [250, 600, 950];
  let s = stage();
  const sign = box(380, 40, 440, 100, { fill: PINK, stroke: INK, sw: 5, r: 18 }) + big(600, 108, 'PICK A DOOR', { size: 50, fill: CREAM, extra: ` stroke="${INK}" stroke-width="4" paint-order="stroke"` }) + ring(370, 40, 830, 140, 28, 6);
  s += sign;
  DX.forEach((cx, i) => { const d = door(cx, 660, 230, 360, i + 1, DCOL[i]); s += d.frame + d.back + d.panel + d.bulbs; });
  s += `<g class="mx" style="--d:300">${path('M 560 0 L 640 0 L 880 610 L 320 610 Z', { fill: YEL, extra: ' opacity=".14"' })}${path('M 585 0 L 615 0 L 700 610 L 500 610 Z', { fill: '#fff', extra: ' opacity=".10"' })}</g>`;
  s += loop(star(130, 150, 46, 22, 8, YEL), 'pulse') + loop(star(1080, 200, 38, 18, 8, PINK), 'pulse', { delay: 0.7 }) + loop(sparkle(215, 60, 22, '#fff'), 'pulse', { delay: 0.3 }) + loop(sparkle(1000, 80, 18, YEL), 'pulse', { delay: 1.1 });
  s += `<text x="600" y="728" font-family="${BUNGEE}" font-size="34" fill="${CREAM}" text-anchor="middle">ONE CAR · TWO GOATS</text>`;
  return svg(1200, 800, s, 'A game show stage: a pink sign reading “Pick a door” above three closed, numbered doors, teal, orange and pink, ringed with marquee light bulbs. A spotlight beam sweeps across them with the pointer. The caption reads one car, two goats.');
}

// ---------- 1 The game: three doors; you pick door 1; the host opens door 3 (a goat); stay or switch? ----------
export function game() {
  const DX = [260, 600, 940], BASE = 660, W = 250, H = 380;
  let s = stage();
  // legend (card 1)
  s += appear(car(380, 104, 0.6) + lab(450, 88, '1 CAR', { anchor: 'start', size: 30 }) + goat(640, 104, 0.62) + goat(715, 104, 0.62) + lab(760, 88, '2 GOATS', { anchor: 'start', size: 30 }), 0, 0.12, 18);
  DX.forEach((cx, i) => {
    const d = door(cx, BASE, W, H, i + 1, DCOL[i]);
    let g = d.frame + d.back;
    if (i === 2) {
      g += mv(goat(925, BASE, 1.25), 0.4, 0.48, { s: 0.7, o: 0 }, {}, { origin: '50% 100%' });
      g += mv(d.panel, 0.4, 0.483, {}, { sx: 0.12 }, { origin: d.origin });
    } else g += d.panel;
    g += d.bulbs;
    s += appear(g, 0, 0.1 + i * 0.015, 26);
  });
  // card 1: your pick, door 1 stays closed
  s += pop(box(DX[0] - W / 2 - 34, 244, W + 68, 446, { stroke: YEL, sw: 10, r: 22 }), 0.06, 0.13, '50% 50%');
  s += appear(lab(DX[0], 725, 'YOUR PICK', { fill: CREAM, size: 32 }), 0.07, 0.15, 10);
  // card 2: the host's glove opens door 3: a goat
  s += mv(mv(glove(1030, 430, 1), 0.333, 0.4, { x: 380, o: 0 }, {}), 0.4, 0.483, {}, { x: -190 });
  s += pop(star(940, 168, 64, 40, 10, PINK) + txt(940, 180, 'GOAT', { font: BUNGEE, size: 34, fill: CREAM, extra: ` stroke="${INK}" stroke-width="3" paint-order="stroke"` }), 0.42, 0.483, '50% 50%');
  s += appear(lab(DX[2], 725, 'HOST OPENS IT', { fill: CREAM, size: 30 }), 0.42, 0.483, 10);
  // card 3: stay or switch
  s += appear(arrow(DX[0], 188, DX[0], 232, PINK, 9) + lab(DX[0], 160, 'STAY?', { size: 40, fill: PINK, weight: 800 }), 0.667, 0.74, 22);
  s += appear(arrow(DX[1], 188, DX[1], 232, TEAL, 9) + lab(DX[1], 160, 'SWITCH?', { size: 40, fill: TEALD, weight: 800 }), 0.72, 0.817, 22);
  s += appear(lab(DX[1], 725, 'THE OTHER CLOSED DOOR', { fill: CREAM, size: 28 }), 0.72, 0.817, 10);
  return svg(1200, 800, s, 'A game show stage with three numbered doors. A legend: one car, two goats. Door 1 is ringed in gold: your pick, still closed. A white-gloved hand has opened door 3 to show a goat. Over door 1 an arrow asks stay, over door 2, the other closed door, an arrow asks switch.');
}

// ---------- 2 The intuition: a coin toss (the wrong model), then the letters ----------
export function intuition() {
  const cx0 = 600;
  let model = '';
  [-150, 150].forEach((dx, i) => {
    const d = door(cx0 + dx, 540, 170, 250, null, i ? ORG : TEAL, { bulbs: false });
    model += d.frame + d.back + d.panel + txt(cx0 + dx, 460, '½', { font: BUNGEE, size: 96, fill: CREAM, extra: ` stroke="${INK}" stroke-width="4" paint-order="stroke"` });
  });
  model += loop(dot(cx0, 400, 52, { fill: YEL, stroke: INK, sw: 5 }) + dot(cx0, 400, 38, { fill: 'none', stroke: INK, sw: 3 }) + txt(cx0, 420, '½', { font: BUNGEE, size: 50, fill: INK }), 'bob');
  model += lab(cx0, 616, 'LOOKS LIKE A COIN TOSS', { size: 34, fill: INK });
  model += lab(cx0, 668, '“it doesn’t matter”', { size: 32, weight: 500, fill: '#6B4A9A' });
  let s = appear(mv(model, 0.5, 0.725, {}, { x: -300 }), 0, 0.15, 28);
  // letters
  const env = (x, y, rot, i) => `<g transform="rotate(${rot} ${x} ${y})">${box(x - 75, y - 50, 150, 100, { fill: i % 3 ? CREAM : '#FFE3EE', stroke: INK, sw: 4, r: 5 })}${path(`M ${x - 75} ${y - 50} L ${x} ${y + 6} L ${x + 75} ${y - 50}`, { stroke: INK, sw: 4 })}${box(x + 40, y - 40, 24, 28, { fill: i % 2 ? PINK : YEL, stroke: INK, sw: 2 })}</g>`;
  const E = [[800, 520, -6], [960, 500, 7], [880, 440, 3], [780, 400, -9], [1000, 392, -4], [880, 340, 8], [790, 300, 2], [980, 288, -7], [885, 245, -3]];
  E.forEach(([x, y, r], i) => { s += appear(env(x, y, r, i), 0.5 + i * 0.012, 0.58 + i * 0.012, 36); });
  const cap = (cx, cy) => `<g transform="translate(${cx} ${cy})">${path('M -34 0 L 0 -16 L 34 0 L 0 16 Z', { fill: INK })}${path('M -20 6 L -20 22 Q 0 34 20 22 L 20 6', { fill: INK })}${path('M 34 0 L 34 24', { stroke: YEL, sw: 4 })}</g>`;
  s += appear(cap(780, 250) + cap(980, 236), 0.6, 0.66, 20);
  s += appear(lab(885, 128, 'THOUSANDS WROTE IN\nTO SAY SHE WAS WRONG', { size: 30 }), 0.52, 0.62, 18);
  s += appear(lab(885, 618, 'MANY WITH PHDS', { size: 30, fill: '#6B4A9A' }), 0.62, 0.68, 14);
  s += pop(`<g transform="rotate(-9 885 400)">${box(690, 345, 390, 108, { fill: PINK, stroke: INK, sw: 6, r: 12 })}${txt(885, 410, 'SHE WAS RIGHT', { font: BUNGEE, size: 44, fill: CREAM })}</g>`, 0.64, 0.725, '50% 50%');
  return svg(1200, 800, s, 'Left: two doors, each marked one half, with a coin between them: it looks like a coin toss, and most people say it doesn’t matter. Right, as the story turns: a heap of envelopes, thousands of readers writing in to say she was wrong, many with PhDs, stamped in pink: she was right.');
}

// ---------- 3 Your first pick: the 1/3 vs 2/3 icon array ----------
export function firstPick() {
  const X = [300, 600, 900], Y0 = 70;
  let s = '';
  const contents = [(x, b) => car(x - 4, b - 24, 0.9), (x, b) => goat(x - 12, b - 16, 1.15), (x, b) => goat(x - 12, b - 16, 1.15)];
  X.forEach((cx, i) => {
    const d = door(cx, 380, 190, 250, null, DCOL[i], { bulbs: false });
    s += appear(d.frame + d.back + contents[i](cx, 380) + box(cx - 95, 130, 190, 250, { fill: 'none', stroke: INK, sw: 4 }), 0.0 + i * 0.03, 0.09 + i * 0.03, 24);
  });
  // the array: three equal cells, one car cell, two goat cells
  const cells = X.map((cx, i) => appear(box(cx - 140, 430, 280, 90, { fill: i ? TEAL : ORG, stroke: INK, sw: 5, r: 10 }) + (i ? '' : ''), 0.05 + i * 0.02, 0.12 + i * 0.02, 14));
  s += cells.join('');
  s += appear(`${path('M 164 548 Q 164 572 188 572 L 412 572 Q 436 572 436 548', { stroke: INK, sw: 5 })}` + big(300, 632, '1 IN 3', { size: 58, fill: ORG, extra: ` stroke="${INK}" stroke-width="3" paint-order="stroke"` }) + lab(300, 676, 'a car', { size: 34 }), 0.1, 0.19, 16);
  s += appear(`${path('M 464 548 Q 464 572 488 572 L 1012 572 Q 1036 572 1036 548', { stroke: INK, sw: 5 })}` + big(750, 632, '2 IN 3', { size: 58, fill: TEAL, extra: ` stroke="${INK}" stroke-width="3" paint-order="stroke"` }) + lab(750, 676, 'a goat', { size: 34 }), 0.12, 0.225, 16);
  // card 2: nothing the host does changes your door: a padlock on the 1/3 cell
  const lock = `<g transform="translate(300 475)">${path('M -22 -8 L -22 -26 Q -22 -48 0 -48 Q 22 -48 22 -26 L 22 -8', { stroke: INK, sw: 9 })}${box(-34, -10, 68, 52, { fill: YEL, stroke: INK, sw: 5, r: 8 })}${dot(0, 14, 7, { fill: INK })}</g>`;
  s += pop(lock, 0.5, 0.58, '50% 100%');
  s += appear(lab(300, 745, 'STAY WINS HERE', { size: 32, fill: ORG, weight: 800 }) + lab(820, 745, 'nothing the host does changes your door', { size: 30, weight: 500 }), 0.58, 0.7, 16);
  return svg(1200, 800, s, 'Three equal doors opened to show what could be behind your first pick: a car, a goat, a goat. Beneath them three equal cells: the first, one in three, a car; the other two together, two in three, a goat. A padlock on the first cell shows that staying wins only there, and nothing the host does changes your door.');
}

// ---------- 4 The host's knowledge: the probability tree ----------
export function tree() {
  const CX = [200, 600, 1000], YC = 190, YH = 335, YR = 515;
  const wins = [[true, false], [false, true], [false, true]];
  let s = '';
  // card 1: you pick door 1; the car could be behind any door, 1/3 each
  CX.forEach((cx, i) => { s += appear(path(`M 600 105 L ${cx} ${YC}`, { stroke: INK, sw: 5 }), 0.0, 0.07, 10); });
  s += appear(box(400, 30, 400, 76, { fill: PUR, stroke: INK, sw: 4, r: 38 }) + lab(600, 82, 'YOU PICK DOOR 1', { fill: CREAM, size: 34 }), 0, 0.08, 14);
  CX.forEach((cx, i) => {
    s += appear(box(cx - 160, YC, 320, 80, { fill: i ? TEAL : ORG, stroke: INK, sw: 4, r: 16 }) + lab(cx, YC + 54, `CAR: DOOR ${i + 1}`, { fill: CREAM, size: 40 }), 0.0 + i * 0.015, 0.07 + i * 0.015, 16);
    s += pop(box((600 + cx) / 2 - 46, 124, 92, 46, { fill: YEL, stroke: INK, sw: 3, r: 23 }) + lab((600 + cx) / 2, 158, '1/3', { size: 34 }), 0.05 + i * 0.015, 0.11 + i * 0.015, '50% 50%');
  });
  // card 2: what the host opens, and who wins
  s += appear(check(66, 48, 20) + lab(98, 59, 'WINS', { anchor: 'start', size: 32 }) + cross(66, 98, 20) + lab(98, 109, 'LOSES', { anchor: 'start', size: 32 }), 0.333, 0.4, 12);
  const HT = ['HOST OPENS\nDOOR 2 OR 3', 'HOST OPENS\nDOOR 3', 'HOST OPENS\nDOOR 2'];
  CX.forEach((cx, i) => {
    const a = 0.34 + i * 0.015;
    s += appear(arrow(cx, YC + 80, cx, YH - 4, INK, 5) + box(cx - 140, YH, 280, 86, { fill: CREAM, stroke: INK, sw: 4, r: 14 }) + lab(cx, YH + 36, HT[i], { size: 32 }), a, a + 0.06, 14);
    [-100, 100].forEach((dx, j) => {
      const b = 0.385 + i * 0.012 + j * 0.006;
      s += appear(path(`M ${cx + dx / 3.5} ${YH + 86} L ${cx + dx} ${YR - 40}`, { stroke: INK, sw: 4 }) + (wins[i][j] ? check(cx + dx, YR, 36) : cross(cx + dx, YR, 36)) + lab(cx + dx, YR + 78, j ? 'SWITCH' : 'STAY', { size: 32 }), b, b + 0.05, 12);
    });
  });
  // card 3: the tally
  s += appear(pill(200, 695, 340, 70, ORG, 'STAY WINS 1 OF 3', { size: 32 }), 0.667, 0.74, 16);
  s += appear(pill(800, 690, 720, 76, TEALD, 'SWITCH WINS 2 OF 3', { size: 40, weight: 800 }), 0.7, 0.8, 16);
  [[200, -100], [200, 100], [600, -100], [600, 100], [1000, -100], [1000, 100]].forEach(([cx, dx], k) => {
    const i = CX.indexOf(cx), j = dx > 0 ? 1 : 0;
    if (wins[i][j]) s += pop(dot(cx + dx, YR, 48, { stroke: j ? TEALD : ORG, sw: 8 }), 0.69 + k * 0.012, 0.75 + k * 0.012, '50% 50%');
  });
  return svg(1200, 800, s, 'A probability tree. You pick door 1. The car is behind door 1, 2 or 3, one third each. The host opens door 2 or 3 if the car is behind door 1, door 3 if it is behind door 2, door 2 if behind door 3. Staying wins in the first case only; switching wins in the other two. Tally: stay wins 1 of 3, switch wins 2 of 3.');
}

// ---------- 5 One hundred doors ----------
export function hundred() {
  const x0 = 246, dx = 72, y0 = 80, dy = 72, W = 54, H = 60;
  const PICK = [0, 3], AVOID = [9, 6];
  let grid = '', open = '';
  for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
    const cx = x0 + c * dx, cy = y0 + r * dy, isP = c === PICK[0] && r === PICK[1], isA = c === AVOID[0] && r === AVOID[1];
    const lx = cx - W / 2, top = cy - H / 2;
    const back = box(lx, top, W, H, { fill: '#150A2B', stroke: INK, sw: 2 }) + `<g stroke="${INK}" stroke-width="2">${dot(cx, cy + 10, 11, { fill: CREAM })}</g>` + path(`M ${cx - 8} ${cy - 2} Q ${cx - 12} ${cy - 14} ${cx - 4} ${cy - 14}`, { stroke: CREAM, sw: 3 }) + path(`M ${cx + 8} ${cy - 2} Q ${cx + 12} ${cy - 14} ${cx + 4} ${cy - 14}`, { stroke: CREAM, sw: 3 });
    const panel = box(lx, top, W, H, { fill: isP ? PINK : TEAL, stroke: INK, sw: 2.5 }) + dot(lx + W * 0.8, cy, 3.5, { fill: YEL }) + box(lx + 7, top + 7, W - 14, H * 0.38, { stroke: INK, sw: 1.5, r: 2, extra: ' opacity=".35"' }) + box(lx + 7, top + H * 0.5, W - 14, H * 0.4, { stroke: INK, sw: 1.5, r: 2, extra: ' opacity=".35"' });
    if (isP || isA) grid += box(lx, top, W, H, { fill: '#150A2B' }) + panel;
    else { const a = 0.333 + ((r * 10 + c) / 100) * 0.06; grid += back + mv(panel, a, a + 0.09, {}, { sx: 0.12 }, { origin: [lx, cy] }); }
  }
  // the panels are open at p=1 for all but two: show the closed look at the start by keeping the back hidden until the swing
  let s = appear(grid, 0, 0.1, 18);
  const pc = [x0 + PICK[0] * dx, y0 + PICK[1] * dy], ac = [x0 + AVOID[0] * dx, y0 + AVOID[1] * dy];
  s += appear(box(pc[0] - 36, pc[1] - 40, 72, 80, { stroke: YEL, sw: 6, r: 8 }) + arrow(166, pc[1], 208, pc[1], YEL, 7) + lab(100, pc[1] - 12, 'YOUR\nPICK', { fill: CREAM, size: 36 }), 0.05, 0.15, 14);
  s += appear(count(100, 590, 0, 98, 0.34, 0.48, { size: 84, c: YEL, font: BUNGEE }) + lab(100, 632, 'OPENED:\nALL GOATS', { fill: CREAM, size: 32 }), 0.333, 0.4, 14);
  s += appear(box(ac[0] - W / 2, ac[1] - H / 2, W, H, { fill: ORG, stroke: INK, sw: 2.5 }), 0.4, 0.46, 0);
  s += appear(loop(box(ac[0] - 36, ac[1] - 40, 72, 80, { stroke: YEL, sw: 6, r: 8 }), 'pulse') + arrow(972, ac[1], 934, ac[1], YEL, 7) + lab(1070, ac[1] - 22, 'THE DOOR\nHE AVOIDED', { fill: CREAM, size: 30 }), 0.4, 0.483, 14);
  s += appear(lab(100, 420, 'STICK:\n1 IN 100', { fill: CREAM, size: 34 }), 0.667, 0.74, 14);
  s += appear(lab(1070, 650, 'OR\nSWITCH?', { fill: CREAM, size: 36 }), 0.72, 0.817, 14);
  return svg(1200, 800, s, 'A ten by ten grid of one hundred small doors. Your pick, one pink door at the left edge. The host, who knows, opens 98 of the others, every one showing a goat, and leaves one door closed, glowing orange at the right edge: the door he avoided. Stick with a 1 in 100 shot, or switch?');
}

// ---------- 6 The rules matter: host who knows against host who opens at random (compare halves) ----------
function half(cx, banner, caption, segs, host) {
  const D = [cx - 170, cx, cx + 170];
  let s = big(cx, 150, banner, { size: 38, fill: PUR });
  D.forEach((x, i) => {
    const d = door(x, 470, 130, 210, i + 1, DCOL[i], { bulbs: false });
    s += d.frame + d.back;
    if (i === 2) s += goat(x - 6, 470, 0.7) + box(x - 65, 260, 130, 210, { fill: 'none', stroke: INK, sw: 4 }) + mv(d.panel, 0, 0.001, {}, { sx: 0.12 }, { origin: d.origin });
    else s += d.panel;
  });
  s += pop(box(D[0] - 90, 232, 180, 256, { stroke: YEL, sw: 8, r: 16 }), 0, 0.001, '50% 50%');
  s += host;
  s += lab(cx, 560, caption, { size: 28, weight: 500 });
  const W = 480, x0 = cx - W / 2;
  let acc = 0;
  segs.forEach(([frac, t, n, col]) => { const w = W * frac; s += box(x0 + acc, 600, w, 130, { fill: col, stroke: INK, sw: 5, r: 10 }) + lab(x0 + acc + w / 2, 650, t, { fill: CREAM, size: 28 }) + lab(x0 + acc + w / 2, 703, n, { fill: CREAM, size: 40, weight: 800 }); acc += w; });
  return s;
}
export function hostKnows() {
  const bulb = `<g transform="translate(300 215)">${path('M -16 14 Q -34 -10 -18 -26 Q 0 -40 18 -26 Q 34 -10 16 14 Z', { fill: YEL, stroke: INK, sw: 3 })}${box(-10, 14, 20, 12, { fill: INK, r: 3 })}</g>`;
  const s = half(300, 'HOST WHO KNOWS', 'always shows a goat', [[1 / 3, 'STAY', '1 in 3', ORG], [2 / 3, 'SWITCH', '2 in 3', TEALD]], bulb);
  return svg(1200, 800, s, 'Left half: the host who knows. Three doors, door 1 your pick, door 3 open on a goat, always a goat. Below, a bar: stay wins 1 in 3, switch wins 2 in 3.');
}
export function hostRandom() {
  const q = `<g transform="translate(900 205)">${txt(0, 20, '?', { font: BUNGEE, size: 74, fill: PINK, extra: ` stroke="${INK}" stroke-width="3" paint-order="stroke"` })}</g>`;
  const s = half(900, 'HOST AT RANDOM', 'just happened to show a goat', [[0.5, 'STAY', '½', ORG], [0.5, 'SWITCH', '½', PURM]], q);
  return svg(1200, 800, s, 'Right half: the host who opens a door at random. Three doors, door 1 your pick, door 3 open on a goat that he just happened to show, a question mark over the choice. Below, a bar split in half: stay wins half the time, switch wins half the time.');
}

// ---------- finale: the switched-to door glows ----------
export function finale() {
  const DX = [260, 600, 940], BASE = 660, W = 250, H = 380;
  let s = stage();
  const d1 = door(DX[0], BASE, W, H, 1, DCOL[0], { bulbs: false }), d2 = door(DX[1], BASE, W, H, 2, DCOL[1]), d3 = door(DX[2], BASE, W, H, 3, DCOL[2], { bulbs: false });
  s += loop(dot(600, 450, 290, { fill: YEL, extra: ' opacity=".35"' }), 'pulse');
  s += d1.frame + d1.back + d1.panel;
  s += d2.frame + d2.back + d2.panel + d2.bulbs;
  s += d3.frame + d3.back + goat(925, BASE, 1.25) + mv(d3.panel, 0, 0.001, {}, { sx: 0.12 }, { origin: d3.origin }) + d3.bulbs;
  s += loop(star(430, 380, 34, 15, 8, YEL), 'pulse') + loop(star(790, 330, 30, 13, 8, '#fff'), 'pulse', { delay: 0.6 });
  s += path(`M 270 240 Q 430 130 590 226`, { stroke: TEALD, sw: 10 }) + path('M 560 222 L 592 230 L 580 198', { stroke: TEALD, sw: 10 });
  s += lab(260, 725, 'STAY: 1 IN 3', { fill: CREAM, size: 30 }) + lab(600, 725, 'SWITCH', { fill: YEL, size: 32, weight: 800 }) + lab(940, 725, 'GOAT', { fill: CREAM, size: 30 });
  s += big(600, 110, '2 IN 3', { size: 92, fill: PINK, extra: ` stroke="${INK}" stroke-width="5" paint-order="stroke"` });
  return svg(1200, 800, s, 'Three doors on the stage. Door 3, opened by the host, shows a goat. Door 1, your first pick, is marked stay, 1 in 3. Door 2, the other closed door, glows gold and is marked switch, with a curved arrow from door 1 and the words 2 in 3 above.');
}
