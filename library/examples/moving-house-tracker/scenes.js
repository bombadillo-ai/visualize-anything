// "Moving house", as a TRACKER. Look: moving boxes and a road between two houses. Kraft-card brown boxes with black stencil
// lettering and red FRAGILE tape, the old house on the left, the new house on the right, a van on the road between.
// The device that carries through: BOXES TRAVEL. The summary picture (hero) sends boxes along the road and fills the new house
// as jobs get done; each group's picture is a sheet of kraft-and-paper drawings whose parts arrive one job at a time.
import { mv, drawOn, loop, svg, appear, pop, enter } from '../../kit/scene.js';

export const INK = '#1C1A17', KRAFT = '#C99A62', KRAFTD = '#A8793F', KRAFTL = '#DDB683', TAPE = '#EBDCB0', RED = '#C8302A', PAPER = '#F6F0E3';
export const BLUE = '#2F5E8E', MINT = '#7DB9A3', SKY = '#CFE3F1', ROAD = '#6B6A68', GRASS = '#B9D49A', YEL = '#F2C94C', WHITE = '#FFFDF8';
const F = "'Saira Stencil One','Arial Black',sans-serif", B = "'Work Sans',system-ui,sans-serif";
const R = (x, y, w, h, fill, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 8}" fill="${fill}" stroke="${o.stroke || INK}" stroke-width="${o.sw ?? 4}"${o.x || ''}/>`;
const P = (d, o = {}) => `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.sw ?? 4}" stroke-linecap="round" stroke-linejoin="round"${o.x || ''}/>`;
const C = (cx, cy, r, fill, o = {}) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${o.stroke || INK}" stroke-width="${o.sw ?? 4}"${o.x || ''}/>`;
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-family="${o.font || F}" font-size="${o.size ?? 28}" fill="${o.fill || INK}" text-anchor="${o.a || 'middle'}" letter-spacing="${o.ls ?? 1}"${o.x || ''}>${s}</text>`;
const W = (k, n) => [Math.max(0, (k - 0.5) / n), (k + 0.42) / n];
const sub = (w, f0, f1) => [w[0] + (w[1] - w[0]) * f0, w[0] + (w[1] - w[0]) * f1];

// a cardboard box: kraft front, darker flap band, tape strip, stencil label, optional red FRAGILE tape
export function boxK(x, y, w, h, o = {}) {
  const { label, size = Math.max(14, Math.min(30, w / 6.2)), fragile = false, tape = true } = o;
  let s = R(x, y, w, h, KRAFT, { r: 4 }) + `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h * 0.2}" fill="${KRAFTD}" opacity=".55"/>` + P(`M${x} ${y + h * 0.2} H${x + w}`, { sw: 3 });
  if (tape) s += R(x + w * 0.43, y, w * 0.14, h * 0.36, TAPE, { r: 2, sw: 2.5 });
  if (label) s += T(x + w / 2, y + h * (fragile ? 0.62 : 0.68), label, { size, ls: 1.5 });
  if (fragile) s += `<rect x="${x}" y="${y + h * 0.74}" width="${w}" height="${h * 0.17}" fill="${RED}" stroke="${INK}" stroke-width="3"/>` + (h > 70 ? T(x + w / 2, y + h * 0.74 + h * 0.125, 'FRAGILE', { size: Math.max(11, h * 0.14), fill: '#fff', ls: 1.5 }) : '');
  return s;
}
const house = (x, y, w, h, wall, roof, door) =>
  R(x, y + h * 0.34, w, h * 0.66, wall, { r: 3 }) + P(`M${x - 14} ${y + h * 0.36} L${x + w / 2} ${y} L${x + w + 14} ${y + h * 0.36} Z`, { fill: roof }) +
  R(x + w * 0.4, y + h * 0.62, w * 0.2, h * 0.38, door, { r: 3 }) + R(x + w * 0.1, y + h * 0.5, w * 0.2, h * 0.2, SKY, { r: 2, sw: 3 }) + R(x + w * 0.7, y + h * 0.5, w * 0.2, h * 0.2, SKY, { r: 2, sw: 3 });
const van = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` + R(0, 0, 170, 90, WHITE, { r: 10 }) + P('M170 22 H206 L232 52 V90 H170 Z', { fill: WHITE }) + R(180, 30, 36, 24, SKY, { r: 3, sw: 3 }) +
  T(85, 56, 'MOVERS', { size: 30, fill: RED }) + C(52, 94, 18, INK, { sw: 3 }) + C(52, 94, 7, '#999', { sw: 0 }) + C(188, 94, 18, INK, { sw: 3 }) + C(188, 94, 7, '#999', { sw: 0 }) + '</g>';
const panel = () => R(14, 14, 1172, 692, PAPER, { r: 22, sw: 5 });
const tick = (x, y, s = 1, c = '#2E8B57') => P(`M${x} ${y} l${14 * s} ${14 * s} l${30 * s} ${-32 * s}`, { stroke: c, sw: 7 * s });

// ---------- the summary picture (hero): boxes ride the road, the new house fills ----------
export function hero() {
  const N = 6, DX = 560;
  let s = R(10, 10, 1380, 600, SKY, { r: 24, sw: 5 }) + `<rect x="14" y="360" width="1372" height="246" fill="${GRASS}"/>` + `<rect x="14" y="396" width="1372" height="150" fill="${ROAD}"/>` +
    P('M14 396 H1386 M14 546 H1386', { stroke: INK, sw: 4 }) + P('M40 472 H1360', { stroke: '#F2E8C8', sw: 7, x: ' stroke-dasharray="46 34"' });
  s += loop(`<g><path d="M180 90 q-26 0 -26 -22 q0 -22 30 -22 q8 -26 40 -22 q26 -16 46 6 q30 2 30 26 q0 14 -22 14 Z" fill="#fff" stroke="${INK}" stroke-width="3.5"/></g>`, 'drift', { dur: 18 });
  s += loop(`<g><path d="M760 110 q-22 0 -22 -18 q0 -18 26 -18 q6 -22 34 -18 q22 -12 38 6 q26 2 26 22 q0 12 -18 12 Z" fill="#fff" stroke="${INK}" stroke-width="3.5"/></g>`, 'drift', { dur: 22, delay: 3 });
  // old house (left)
  s += house(70, 150, 300, 260, WHITE, '#B5654A', BLUE);
  s += T(220, 138, 'OLD HOUSE', { size: 36 });
  // new house (right): outline always, the colour fills from the ground up as jobs get done
  const nx = 1010, ny = 130, nw = 330, nh = 290;
  const shape = `M${nx - 14} ${ny + nh * 0.36} L${nx + nw / 2} ${ny} L${nx + nw + 14} ${ny + nh * 0.36} L${nx + nw} ${ny + nh * 0.36} V${ny + nh} H${nx} V${ny + nh * 0.36} Z`;
  s += `<defs><clipPath id="nhc"><path d="${shape}"/></clipPath></defs>`;
  s += P(shape, { fill: '#EFEAE0', x: ' stroke-dasharray="14 10"' });
  s += `<g clip-path="url(#nhc)">${mv(`<rect x="${nx - 20}" y="${ny - 6}" width="${nw + 40}" height="${nh + 20}" fill="${MINT}"/><rect x="${nx - 20}" y="${ny - 6}" width="${nw + 40}" height="${nh * 0.38}" fill="#D9774F"/>`, 0.02, 0.98, { y: nh + 30 }, {})}</g>`;
  s += P(shape, { x: ' stroke-dasharray="none"' });
  s += mv(R(nx + nw * 0.4, ny + nh * 0.62, nw * 0.2, nh * 0.38, BLUE, { r: 3 }) + C(nx + nw * 0.55, ny + nh * 0.82, 5, YEL, { sw: 2 }), 0.62, 0.78, { o: 0 }, {}) +
    mv(R(nx + nw * 0.1, ny + nh * 0.5, nw * 0.2, nh * 0.2, YEL, { r: 2, sw: 3 }) + R(nx + nw * 0.7, ny + nh * 0.5, nw * 0.2, nh * 0.2, YEL, { r: 2, sw: 3 }), 0.8, 0.95, { s: 0.3, o: 0 }, {}) +
    mv(R(nx + nw * 0.72, ny - 20, 36, 60, KRAFTD, { r: 3 }), 0.5, 0.62, { o: 0 }, {});
  s += T(nx + 100, ny - 14, 'NEW HOUSE', { size: 36 });
  s += loop(`<g><circle cx="${nx + nw * 0.77}" cy="${ny + 6}" r="12" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${nx + nw * 0.77 + 18}" cy="${ny - 26}" r="16" fill="#fff" stroke="${INK}" stroke-width="3"/></g>`, 'drift', { dur: 7 });
  // the boxes that travel (upper lane of the road), staggered across the progress
  const pos = (i) => [400 + (i % 3) * 84, 440 - Math.floor(i / 3) * 76];
  const labels = ['KITCHEN', 'BOOKS', 'LAMPS', 'BEDROOM', 'COATS', 'KEYS'];
  for (let i = 0; i < N; i++) {
    const [bx, by] = pos(i), a = i / N + 0.01, b = (i + 1) / N - 0.01;
    s += mv(loop(boxK(bx, by - 66, 76, 64, { label: '', fragile: i === 0 || i === 3, tape: true }), 'bob', { delay: i * 0.3, dur: 1.4 }), a, b, {}, { x: DX }, {});
  }
  // the van drives the length of the road as the move goes on
  s += mv(loop(van(380, 456, 0.95), 'rock', { dur: 2.6 }), 0, 1, {}, { x: 440 }, {});
  s += T(700, 592, 'THE ROAD BETWEEN', { size: 30, fill: '#F2E8C8', ls: 4 });
  return svg(1400, 620, s, 'A road between the old house and the new house: boxes travel along it and the new house fills in as jobs are done');
}

// ---------- group 1: eight weeks before (4 jobs) ----------
export function eight() {
  const n = 4;
  let s = panel();
  // k0: a calendar with a weekday circled
  const w0 = W(0, n);
  const cal = R(60, 60, 440, 330, WHITE) + `<path d="M64 64 H496 V116 H64 Z" fill="${RED}" stroke="${INK}" stroke-width="4"/>` + T(280, 102, 'MOVING DAY', { size: 32, fill: '#fff' }) + C(130, 60, 9, INK, { sw: 0 }) + C(430, 60, 9, INK, { sw: 0 });
  const colW = 440 / 7;
  let grid = `<rect x="64" y="124" width="${colW * 5 - 4}" height="260" fill="#FBE9A6" opacity=".8"/>`;
  for (let i = 0; i < 7; i++) grid += T(60 + (i + 0.5) * colW, 156, 'MTWTFSS'[i], { size: 26, fill: i > 4 ? RED : INK });
  for (let r = 0; r < 4; r++) grid += P(`M64 ${172 + r * 54} H496`, { sw: 2.5, stroke: '#9A9186' });
  for (let c = 1; c < 7; c++) grid += P(`M${60 + c * colW} 124 V388`, { sw: 2.5, stroke: '#9A9186' });
  s += appear(cal + grid, w0[0], sub(w0, 0, .6)[1], 40);
  s += drawOn(P(`M${60 + 2.5 * colW - 34} 280 a34 28 0 1 0 68 0 a34 28 0 1 0 -68 0`, { stroke: RED, sw: 8 }), sub(w0, .5, 1)[0], w0[1]);
  s += appear(T(280, 430, 'A WEEKDAY, IF YOU CAN', { size: 24 }), sub(w0, .6, 1)[0], w0[1], 10);
  // k1: three quotes from three movers, with what is included
  const w1 = W(1, n);
  for (let i = 0; i < 3; i++) {
    const x = 540 + i * 200, ww = sub(w1, i * .18, .55 + i * .18);
    s += enter(R(x, 60, 180, 250, WHITE, { r: 6 }) + `<rect x="${x + 2}" y="62" width="176" height="46" fill="${KRAFT}"/>` + T(x + 90, 96, 'QUOTE', { size: 26 }) +
      P(`M${x + 24} 140 H${x + 156} M${x + 24} 172 H${x + 156} M${x + 24} 204 H${x + 120}`, { sw: 3, stroke: '#8A8176' }) + van(x + 14, 232, 0.38), ww[0], ww[1], 0, -340);
  }
  ['PACKING', 'BOXES', 'INSURANCE'].forEach((t, i) => { const ww = sub(w1, .55 + i * .12, .78 + i * .12); s += pop(R(540 + i * 200, 336, 180, 56, TAPE, { r: 28 }) + T(630 + i * 200, 373, t, { size: 21 }), ww[0], ww[1]); });
  // k2: clear out: sell, give away, recycle
  const w2 = W(2, n);
  s += appear(R(540, 560, 150, 100, KRAFTL, { r: 6, sw: 3 }) + T(615, 618, 'ONE ROOM', { size: 20 }) + T(615, 644, 'A WEEK', { size: 20 }), w2[0], sub(w2, 0, .3)[1], 20);
  [['SELL', 770, 'books'], ['GIVE', 910, 'lamp'], ['RECYCLE', 1050, 'bottle']].forEach(([t, x, it], i) => {
    s += appear(R(x, 570, 124, 90, KRAFT, { r: 4 }) + `<rect x="${x + 2}" y="572" width="120" height="22" fill="${KRAFTD}" opacity=".5"/>` + T(x + 62, 636, t, { size: 21 }), w2[0], sub(w2, 0, .35)[1], 20);
    const ic = it === 'books' ? R(x + 12, 520, 70, 24, BLUE, { r: 2, sw: 3 }) + R(x + 20, 496, 60, 24, RED, { r: 2, sw: 3 }) + R(x + 8, 472, 64, 24, YEL, { r: 2, sw: 3 }) :
      it === 'lamp' ? P(`M${x + 62} 566 V500`, { sw: 6 }) + P(`M${x + 30} 500 L${x + 52} 456 H${x + 72} L${x + 94} 500 Z`, { fill: YEL }) :
      R(x + 40, 470, 44, 84, MINT, { r: 12, sw: 4 }) + R(x + 52, 448, 20, 28, MINT, { r: 4, sw: 4 });
    const ww = sub(w2, .15 + i * .22, .55 + i * .22);
    s += mv(ic, ww[0], ww[1], { x: -250 + i * 70, y: 40 + (i === 1 ? 0 : 6), r: -14 }, {});
  });
  // k3: notice period or completion date
  const w3 = W(3, n);
  s += appear(R(70, 450, 300, 210, WHITE, { r: 6 }) + `<rect x="72" y="452" width="296" height="44" fill="${BLUE}"/>` + T(220, 484, 'LANDLORD OR SALE', { size: 22, fill: '#fff' }) +
    T(96, 540, 'NOTICE PERIOD', { size: 21, a: 'start' }) + P('M96 556 H340', { sw: 3, stroke: '#8A8176' }) + T(96, 604, 'COMPLETION DATE', { size: 21, a: 'start' }) + P('M96 620 H340', { sw: 3, stroke: '#8A8176' }), w3[0], sub(w3, 0, .5)[1], 30);
  s += enter(C(380, 560, 46, 'rgba(207,227,241,.55)', { sw: 7 }) + P('M414 594 L452 640', { sw: 14 }), sub(w3, .35, .85)[0], sub(w3, .35, .85)[1], 160, 0);
  s += drawOn(tick(300, 548, .9), sub(w3, .8, 1)[0], w3[1]);
  return svg(1200, 720, s, 'Eight weeks before: a calendar with a weekday circled, three quotes from movers, a clear-out into sell, give and recycle crates, and the notice paperwork');
}

// ---------- group 2: four weeks before (5 jobs) ----------
export function four() {
  const n = 5;
  let s = panel();
  // k0: confirm in writing
  const w0 = W(0, n);
  s += appear(R(60, 60, 330, 270, WHITE, { r: 6 }) + `<rect x="62" y="62" width="326" height="50" fill="${BLUE}"/>` + T(225, 98, 'IN WRITING', { size: 28, fill: '#fff' }) +
    ['DATE', 'TIME', 'PRICE'].map((t, i) => T(88, 160 + i * 52, t, { size: 24, a: 'start' }) + P(`M190 ${162 + i * 52} H362`, { sw: 3, stroke: '#8A8176' })).join(''), w0[0], sub(w0, 0, .6)[1], 40);
  s += drawOn(P('M210 156 q10 -22 20 0 t22 0 M214 208 q10 -22 22 0 t24 0 M212 260 q16 -26 28 0 t30 0 t24 0', { stroke: BLUE, sw: 4 }), sub(w0, .5, 1)[0], w0[1]);
  s += pop(tick(262, 322, .9), sub(w0, .8, 1)[0], w0[1]);
  // k1: boxes and tape
  const w1 = W(1, n);
  [0, 1, 2, 3].forEach((i) => { const ww = sub(w1, i * .14, .5 + i * .14); s += enter(R(460 + (i % 2) * 14, 280 - i * 52, 250, 44, i % 2 ? KRAFTL : KRAFT, { r: 4 }) + P(`M${470 + (i % 2) * 14} ${296 - i * 52} H${700 + (i % 2) * 14}`, { sw: 2, stroke: KRAFTD }), ww[0], ww[1], 0, -260); });
  const rw = sub(w1, .5, 1);
  s += mv(C(690, 130, 52, TAPE, { sw: 5 }) + C(690, 130, 22, PAPER, { sw: 5 }) + P('M640 150 q-26 30 -60 34', { sw: 5, stroke: TAPE }), rw[0], rw[1], { x: 220, y: 60, r: 220 }, {}, { origin: [690, 130] });
  s += appear(T(585, 372, 'BOXES AND TAPE', { size: 22 }), rw[0], rw[1], 8);
  // k2: redirect post, from the old house to the new
  const w2 = W(2, n);
  s += appear(house(820, 90, 120, 120, WHITE, '#B5654A', BLUE) + house(1030, 90, 120, 120, MINT, '#D9774F', BLUE) + T(880, 240, 'OLD', { size: 22 }) + T(1090, 240, 'NEW', { size: 22 }), w2[0], sub(w2, 0, .3)[1], 20);
  s += drawOn(P('M900 160 q110 -120 190 0', { stroke: INK, sw: 4, x: ' stroke-dasharray="3 12"' }), sub(w2, .1, .6)[0], sub(w2, .1, .6)[1]);
  s += mv(R(0, 0, 70, 48, WHITE, { r: 4 }) + P('M0 0 L35 26 L70 0', { sw: 3 }) + R(44, 4, 18, 14, RED, { r: 2, sw: 2 }), sub(w2, .2, .95)[0], w2[1], { x: 876, y: 150 }, { x: 1056, y: 150 });
  s += appear(R(870, 262, 220, 56, TAPE, { r: 28 }) + T(980, 300, 'ON MOVING DAY', { size: 20 }), sub(w2, .6, 1)[0], w2[1], 10);
  // k3: tell the people who need your new address
  const w3 = W(3, n);
  s += appear(R(60, 380, 640, 290, WHITE, { r: 10 }) + `<rect x="62" y="382" width="636" height="50" fill="${RED}"/>` + T(380, 418, 'MY NEW ADDRESS', { size: 28, fill: '#fff' }), w3[0], sub(w3, 0, .25)[1], 30);
  ['BANK', 'EMPLOYER', 'DOCTOR', 'DENTIST', 'INSURERS', 'SUBSCRIPTIONS'].forEach((t, i) => {
    const x = 84 + (i % 3) * 204, y = 452 + Math.floor(i / 3) * 104, ww = sub(w3, .12 + i * .1, .42 + i * .1);
    s += enter(R(x, y, 190, 86, TAPE, { r: 6, sw: 3.5 }) + C(x + 95, y + 12, 7, RED, { sw: 2 }) + T(x + 95, y + 56, t, { size: t.length > 8 ? 17 : 24, ls: 0.5 }), ww[0], ww[1], 0, -300);
  });
  // k4: gas, electricity, water, internet: internet first
  const w4 = W(4, n);
  const tiles = [['INTERNET', 780, 400, 'wifi'], ['GAS', 970, 400, 'flame'], ['ELECTRICITY', 780, 540, 'bolt'], ['WATER', 970, 540, 'drop']];
  tiles.forEach(([t, x, y, ic], i) => {
    const ww = sub(w4, .02 + i * .2, .4 + i * .2);
    const g = ic === 'wifi' ? P(`M${x + 40} ${y + 50} a40 40 0 0 1 80 0 M${x + 56} ${y + 62} a22 22 0 0 1 48 0`, { sw: 6 }) + C(x + 80, y + 72, 6, INK, { sw: 0 }) :
      ic === 'flame' ? P(`M${x + 80} ${y + 26} q34 36 20 58 q-20 14 -40 0 q-14 -22 20 -58 Z`, { fill: '#F08A3C' }) :
      ic === 'bolt' ? P(`M${x + 90} ${y + 24} L${x + 64} ${y + 62} H${x + 84} L${x + 70} ${y + 90} L${x + 106} ${y + 52} H${x + 86} Z`, { fill: YEL }) :
      P(`M${x + 80} ${y + 24} q34 40 24 60 q-22 14 -48 0 q-10 -20 24 -60 Z`, { fill: '#7FB2E5' });
    s += pop(R(x, y, 170, 124, WHITE, { r: 8 }) + g + T(x + 85, y + 112, t, { size: t.length > 8 ? 18 : 22, ls: 0.5 }), ww[0], ww[1]);
  });
  const fw = sub(w4, .1, .6);
  s += drawOn(P('M765 462 a100 100 0 1 0 200 0 a100 100 0 1 0 -200 0', { stroke: RED, sw: 7 }), fw[0], fw[1]);
  s += appear(R(770, 350, 96, 44, RED, { r: 22 }) + T(818, 381, 'FIRST', { size: 22, fill: '#fff' }), sub(w4, .55, 1)[0], w4[1], 10);
  return svg(1200, 720, s, 'Four weeks before: the movers confirmed in writing, boxes and tape, post redirected to the new house, the new address told to everyone, and gas, electricity, water and internet arranged');
}

// ---------- group 3: one week before (4 jobs) ----------
export function week() {
  const n = 4;
  let s = panel();
  // k0: pack and label each box
  const w0 = W(0, n);
  const stack = [[60, 250, 100, 80], [170, 250, 100, 80], [280, 250, 100, 80], [115, 166, 100, 80], [225, 166, 100, 80], [170, 82, 100, 80]];
  stack.forEach(([x, y, bw, bh], i) => { const ww = sub(w0, i * .1, .35 + i * .1); s += enter(boxK(x, y, bw, bh, { tape: true }), ww[0], ww[1], 0, -260); });
  const lw = sub(w0, .6, 1);
  s += pop(R(400, 120, 190, 220, WHITE, { r: 6, sw: 4 }) + T(495, 160, 'LABEL', { size: 24 }) + T(495, 188, 'EACH BOX', { size: 24 }) + T(420, 238, 'ROOM:', { size: 20, a: 'start' }) + P('M420 252 H570', { sw: 3, stroke: '#8A8176' }) + T(420, 292, 'ONE LINE:', { size: 20, a: 'start' }) + P('M420 308 H570', { sw: 3, stroke: '#8A8176' }), lw[0], lw[1]);
  s += drawOn(P('M470 246 q12 -16 24 0 t26 0 t24 0 M450 300 q12 -16 24 0 t26 0 t24 0 t20 0', { stroke: BLUE, sw: 4 }), sub(w0, .75, 1)[0], w0[1]);
  // k1: the first-night box
  const w1 = W(1, n);
  s += appear(boxK(640, 220, 440, 170, { label: 'FIRST NIGHT', size: 38, tape: true }), w1[0], sub(w1, 0, .3)[1], 30);
  const items = [
    ['kettle', 680, P('M0 20 h46 v34 h-46 Z M46 28 q22 0 22 14 q0 10 -22 10', { fill: '#B8C0C8' })], ['mug', 760, R(0, 20, 38, 40, WHITE, { r: 5 }) + P('M38 28 q18 0 16 14 q-2 10 -16 10', { sw: 4 })],
    ['tea', 830, R(0, 28, 36, 44, '#E8B26A', { r: 3 }) + P('M18 28 V4', { sw: 3 })], ['charger', 900, R(0, 30, 34, 30, WHITE, { r: 3 }) + P('M10 30 V12 M24 30 V12', { sw: 5 })],
    ['roll', 970, R(0, 16, 40, 48, WHITE, { r: 16 }) + P('M20 16 V64', { sw: 3 })], ['towel', 1030, R(0, 22, 48, 42, '#E27D6E', { r: 4 })],
  ];
  items.forEach(([, x, g], i) => { const ww = sub(w1, .2 + i * .1, .5 + i * .1); s += mv(`<g transform="translate(${640 + i * 66} 112) scale(1.2)">${g}</g>`, ww[0], ww[1], { y: 260, o: 0 }, {}); });
  const bw = sub(w1, .75, 1);
  s += pop(`<g transform="translate(1010 80)">${R(0, 0, 90, 30, '#8FA8C8', { r: 8 })}${R(0, 30, 90, 30, '#B7C9E0', { r: 8 })}</g>`, bw[0], bw[1]);
  // k2: defrost the freezer
  const w2 = W(2, n);
  s += appear(R(80, 420, 240, 250, '#DDE8F0', { r: 10 }) + `<rect x="84" y="560" width="232" height="6" fill="${INK}"/>` + R(120, 440, 160, 100, '#EAF4FB', { r: 6, sw: 3 }) + T(200, 500, 'FROZEN', { size: 28, fill: BLUE }), w2[0], sub(w2, 0, .3)[1], 20);
  s += mv(R(80, 420, 240, 250, WHITE, { r: 10 }) + R(280, 520, 20, 46, INK, { r: 3, sw: 0 }), sub(w2, .15, .6)[0], sub(w2, .15, .6)[1], {}, { sx: 0.18 }, { origin: [80, 540] });
  s += mv(`<ellipse cx="200" cy="676" rx="170" ry="22" fill="#8EC1E8" stroke="${INK}" stroke-width="4"/>`, sub(w2, .3, 1)[0], w2[1], { s: 0.1, o: 0 }, {});
  s += loop(`<path d="M150 560 q-14 26 0 40 q14 -14 0 -40 Z" fill="#7FB2E5" stroke="${INK}" stroke-width="3"/>`, 'fall', { dur: 2.6 }) + loop(`<path d="M230 560 q-14 26 0 40 q14 -14 0 -40 Z" fill="#7FB2E5" stroke="${INK}" stroke-width="3"/>`, 'fall', { dur: 3.1, delay: 1 });
  // k3: confirm the movers: time, address, parking
  const w3 = W(3, n);
  s += appear(R(560, 430, 330, 240, WHITE, { r: 8 }) + `<rect x="562" y="432" width="326" height="44" fill="${KRAFT}"/>` + T(725, 464, 'MOVERS', { size: 26 }) +
    ['TIME', 'ADDRESS', 'PARKING'].map((t, i) => T(590, 524 + i * 52, t, { size: 22, a: 'start' }) + P(`M730 ${526 + i * 52} H860`, { sw: 3, stroke: '#8A8176' })).join(''), w3[0], sub(w3, 0, .45)[1], 30);
  ['TIME', 'ADDRESS', 'PARKING'].forEach((t, i) => { const ww = sub(w3, .3 + i * .15, .55 + i * .15); s += drawOn(tick(742, 516 + i * 52, .62), ww[0], ww[1]); });
  s += mv(R(1080, 560, 18, 110, INK, { r: 3, sw: 0 }) + R(1040, 480, 100, 90, BLUE, { r: 12 }) + T(1090, 548, 'P', { size: 64, fill: '#fff' }), sub(w3, .3, .7)[0], sub(w3, .3, .7)[1], { x: 0, y: 120, o: 0 }, {});
  s += mv(van(915, 590, 0.62), sub(w3, .5, 1)[0], w3[1], { x: 260 }, {});
  return svg(1200, 720, s, 'One week before: packed and labelled boxes, a first-night box, a defrosting freezer, and the movers confirmed for time, address and parking');
}

// ---------- group 4: moving day (4 jobs) ----------
export function day() {
  const n = 4;
  let s = panel();
  // k0: read the meters at both homes, photograph each reading
  const w0 = W(0, n);
  [['OLD HOME', 70], ['NEW HOME', 330]].forEach(([t, x], i) => {
    const ww = sub(w0, i * .2, .5 + i * .2);
    s += appear(R(x, 100, 220, 200, '#D8D2C4', { r: 10 }) + C(x + 110, 190, 66, WHITE, { sw: 5 }) + P(`M${x + 110} 190 L${x + 150} 150`, { sw: 6, stroke: RED }) + C(x + 110, 190, 8, INK, { sw: 0 }) + T(x + 110, 280, 'METER', { size: 20 }) + T(x + 110, 76, t, { size: 26 }), ww[0], ww[1], 30);
  });
  const cw = sub(w0, .55, .95);
  s += drawOn(P('M316 130 V90 H356 M564 130 V90 H524 M316 280 V320 H356 M564 280 V320 H524', { sw: 7, stroke: BLUE }), cw[0], cw[1]);
  s += loop(C(440, 190, 70, 'rgba(255,255,255,.0)', { stroke: YEL, sw: 6 }), 'ripple', { origin: '440px 190px' });
  // k1: last walk-through: open every cupboard and drawer
  const w1 = W(1, n);
  s += appear(R(660, 100, 460, 300, KRAFTL, { r: 8 }) + P('M890 100 V400', { sw: 4 }) + R(690, 316, 170, 64, WHITE, { r: 4, sw: 3 }) + R(920, 316, 170, 64, WHITE, { r: 4, sw: 3 }), w1[0], sub(w1, 0, .3)[1], 20);
  [[660, 0], [890, 1]].forEach(([x, i]) => { const ww = sub(w1, .15 + i * .2, .5 + i * .2); s += mv(R(x, 100, 230, 200, KRAFT, { r: 6 }) + R(i ? x + 14 : x + 188, 180, 14, 40, INK, { r: 4, sw: 0 }), ww[0], ww[1], {}, { sx: 0.2 }, { origin: [i ? x + 230 : x, 200] }); });
  [0, 1].forEach((i) => { const ww = sub(w1, .5 + i * .2, .9 + i * .1); s += mv(R(690 + i * 230, 316, 170, 64, KRAFT, { r: 4, sw: 3 }), ww[0], ww[1], {}, { y: 34 }); });
  s += appear(T(890, 448, 'EVERY CUPBOARD AND DRAWER', { size: 22 }), sub(w1, .7, 1)[0], w1[1], 8);
  // k2: hand over or collect the keys
  const w2 = W(2, n);
  s += appear(house(70, 470, 150, 150, WHITE, '#B5654A', BLUE) + house(430, 470, 150, 150, MINT, '#D9774F', BLUE), w2[0], sub(w2, 0, .3)[1], 20);
  s += drawOn(P('M215 520 q110 -110 220 0', { sw: 4, x: ' stroke-dasharray="3 12"' }), sub(w2, .1, .6)[0], sub(w2, .1, .6)[1]);
  s += mv(`<g>${C(0, 0, 24, 'none', { stroke: KRAFTD, sw: 8 })}${P('M24 0 H80 M62 0 V22 M74 0 V16', { sw: 8, stroke: KRAFTD })}${R(-14, -64, 56, 34, YEL, { r: 5, sw: 3.5 })}${T(14, -40, 'KEYS', { size: 15 })}${P('M14 -30 V-22', { sw: 3 })}</g>`, sub(w2, .25, .95)[0], w2[1], { x: 240, y: 520 }, { x: 440, y: 520 });
  // k3: make the beds first
  const w3 = W(3, n);
  s += appear(R(700, 572, 400, 40, KRAFTD, { r: 6 }) + R(700, 612, 24, 70, INK, { r: 3, sw: 0 }) + R(1076, 612, 24, 70, INK, { r: 3, sw: 0 }) + R(700, 492, 40, 120, KRAFTD, { r: 6 }), w3[0], sub(w3, 0, .25)[1], 30);
  s += enter(R(740, 532, 350, 46, '#8FB7D9', { r: 8 }), sub(w3, .2, .55)[0], sub(w3, .2, .55)[1], 0, -200);
  s += enter(R(840, 532, 250, 46, RED, { r: 8 }), sub(w3, .4, .75)[0], sub(w3, .4, .75)[1], 200, 0);
  s += pop(R(752, 502, 90, 40, WHITE, { r: 14 }), sub(w3, .65, .9)[0], sub(w3, .65, .9)[1]);
  s += appear(loop(T(1010, 524, 'Z', { size: 36, font: F }) + T(1056, 498, 'Z', { size: 28, font: F }), 'bob'), sub(w3, .8, 1)[0], w3[1], 10);
  return svg(1200, 720, s, 'Moving day: the meters read and photographed at both homes, every cupboard and drawer opened, the keys handed over, and the beds made first');
}

// ---------- group 5: the first week (4 jobs) ----------
export function first() {
  const n = 4;
  let s = panel();
  // k0: kitchen and bathroom first
  const w0 = W(0, n);
  s += appear(R(60, 230, 300, 60, KRAFTL, { r: 4 }) + R(60, 290, 300, 90, KRAFT, { r: 4 }) + P('M210 290 V380', { sw: 3 }) + R(90, 130, 100, 70, WHITE, { r: 4 }) + P('M240 190 V150 q0 -20 24 -20', { sw: 7 }) + T(210, 70, 'KITCHEN', { size: 28 }), w0[0], sub(w0, 0, .3)[1], 20);
  s += enter(boxK(100, 160, 110, 70, { label: '', tape: true }) + P('M100 168 l-30 -20 M210 168 l30 -20', { sw: 5 }), sub(w0, .1, .5)[0], sub(w0, .1, .5)[1], 0, -140);
  [0, 1, 2].forEach((i) => { const ww = sub(w0, .4 + i * .15, .7 + i * .15); s += pop(R(230 + i * 28, 200 - i * 14, 70, 14, WHITE, { r: 4, sw: 3 }), ww[0], ww[1]); });
  s += appear(R(400, 230, 190, 130, WHITE, { r: 10 }) + P('M420 230 V190 q0 -50 40 -50', { sw: 6 }) + R(430, 290, 130, 24, '#8FB7D9', { r: 8, sw: 3 }) + T(495, 130, 'BATHROOM', { size: 26 }), sub(w0, .55, 1)[0], w0[1], 20);
  // k1: register with a local doctor
  const w1 = W(1, n);
  s += appear(R(700, 60, 320, 280, WHITE, { r: 8 }) + `<rect x="702" y="62" width="316" height="50" fill="${BLUE}"/>` + T(860, 98, 'LOCAL DOCTOR', { size: 26, fill: '#fff' }) + P('M740 170 H980 M740 206 H980 M740 242 H920', { sw: 3, stroke: '#8A8176' }), w1[0], sub(w1, 0, .5)[1], 30);
  s += pop(`<path d="M1066 120 h28 v28 h28 v28 h-28 v28 h-28 v-28 h-28 v-28 h28 Z" fill="${RED}" stroke="${INK}" stroke-width="4"/>`, sub(w1, .3, .75)[0], sub(w1, .3, .75)[1]);
  s += drawOn(tick(900, 300, .95), sub(w1, .7, 1)[0], w1[1]);
  // k2: check every box arrived
  const w2 = W(2, n);
  s += appear(R(60, 400, 220, 250, WHITE, { r: 6 }) + `<rect x="62" y="402" width="216" height="44" fill="${KRAFT}"/>` + T(170, 434, 'MOVERS’ LIST', { size: 20 }), w2[0], sub(w2, 0, .3)[1], 30);
  [0, 1, 2].forEach((i) => { const ww = sub(w2, .2 + i * .18, .55 + i * .18); s += appear(P(`M84 ${494 + i * 52} H256`, { sw: 3, stroke: '#8A8176' }), ww[0], ww[1], 4) + drawOn(tick(98, 486 + i * 52, .6), ww[0], ww[1]); });
  [0, 1, 2].forEach((i) => { const ww = sub(w2, .15 + i * .18, .5 + i * .18); s += enter(boxK(320 + i * 90, 560, 80, 90, { label: '', tape: true, fragile: i === 1 }), ww[0], ww[1], 0, -200); });
  const mw = sub(w2, .7, 1);
  s += appear(P('M590 560 h60 v90 h-60 Z', { sw: 4, x: ' stroke-dasharray="10 8"' }) + T(620, 618, '?', { size: 40 }), mw[0], mw[1], 10);
  // k3: meet the neighbours
  const w3 = W(3, n);
  s += appear(R(700, 600, 440, 14, KRAFTD, { r: 4 }) + house(1000, 430, 140, 170, MINT, '#D9774F', BLUE), w3[0], sub(w3, 0, .3)[1], 20);
  s += enter(C(790, 480, 26, '#F0C8A0') + P('M790 506 V580 M790 530 L748 560 M790 530 L840 506 M790 580 L770 606 M790 580 L812 606', { sw: 7 }), sub(w3, .1, .5)[0], sub(w3, .1, .5)[1], -200, 0);
  s += enter(C(920, 484, 26, '#E0B48C') + P('M920 510 V584 M920 534 L890 566 M920 534 L962 556 M920 584 L902 606 M920 584 L942 606', { sw: 7 }), sub(w3, .2, .6)[0], sub(w3, .2, .6)[1], 200, 0);
  const sw = sub(w3, .6, 1);
  s += pop(`<path d="M780 380 h160 q18 0 18 18 v44 q0 18 -18 18 h-100 l-36 28 l6 -28 h-30 q-18 0 -18 -18 v-44 q0 -18 18 -18 Z" fill="#fff" stroke="${INK}" stroke-width="4"/>` + T(850, 434, 'HELLO', { size: 30 }), sw[0], sw[1]);
  s += loop(P('M840 520 q18 -22 36 0', { sw: 5, stroke: RED }), 'sway', { origin: '858px 520px' });
  return svg(1200, 720, s, 'The first week: kitchen and bathroom unpacked first, registering with a local doctor, every box checked against the movers’ list, and a hello to the neighbours');
}
export const scenes = { hero, eight, four, week, day, first };
