// The pictures of "The Constitution's seven articles". Look: a quill on parchment with red wax seals (iron-gall ink
// #2B2118, parchment only inside the framed plates, wax #9E2B25 as numbered markers I-VII).
// The ONE device, carried through every sheet: a three-part building of government drawn as an architectural elevation:
// Congress, the President and the Courts as three wings, the states as a row of houses beneath, the Constitution as the
// foundation stone. Each article lights the part it creates or governs. Scenes build over ~2.2 s (the time player).
import { mv, pop, enter, loop, count, svg } from '../../kit/scene.js';
import { uid, defs, path, box, dot, txt, hatchPat } from '../../kit/media.js';

const INK = '#2B2118', RED = '#9E2B25', SEPIA = '#E9DAB2', FAINT = 'rgba(43,33,24,.30)', FAINTT = 'rgba(43,33,24,.5)', WAX2 = '#6E1A15';
const FELL = "'IM Fell English', Georgia, serif", CAS = "'Libre Caslon Text', Georgia, serif";
const T = (x, y, t, o = {}) => txt(x, y, t, { font: FELL, fill: INK, size: 34, ...o });
const Q = (d, o = {}) => path(d, { stroke: INK, sw: 3, ...o });
const DASH = ' stroke-dasharray="14 11"';

let HAT = 'h0', WOB = 'w0';
// a scene: the quill wobble filter and the hatching pattern, then whatever build() draws
function sc(w, h, alt, build) {
  HAT = uid('hat'); WOB = uid('wob');
  const body = build();
  const d = defs(hatchPat(HAT, 'rgba(43,33,24,.30)', 50, 9, 1.4),
    `<filter id="${WOB}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.4"/></filter>`);
  return svg(w, h, d + `<g filter="url(#${WOB})">${body}</g>`, alt);
}
const place = (inner, s, tx, ty) => `<g transform="translate(${tx} ${ty}) scale(${s})">${inner}</g>`;

// ---------- the parts of the building (building coordinates, 1200 wide) ----------
const shp = (d, lit) => (lit ? path(d, { fill: SEPIA, stroke: INK, sw: 3.4 }) + path(d, { fill: `url(#${HAT})` }) : path(d, { stroke: FAINT, sw: 2.6 }));
const ln = (d, lit, w = 3) => path(d, { stroke: lit ? INK : FAINT, sw: lit ? w : 2.4 });
const R = (x, y, w, h, lit) => shp(`M${x} ${y}H${x + w}V${y + h}H${x}Z`, lit);
const TR = (a, b, c, lit) => shp(`M${a}L${b}L${c}Z`, lit);
const DM = (cx, cy, r, lit) => shp(`M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}Z`, lit);
const win = (x, y, w, h, lit) => path(`M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z`, { fill: lit ? '#F6EEDA' : 'none', stroke: lit ? INK : FAINT, sw: lit ? 2.4 : 2 });
const knob = (x, y, r, lit) => dot(x, y, r, { fill: lit ? INK : FAINT });

const congress = (lit) => R(100, 340, 190, 110, lit) + DM(195, 340, 95, lit) + R(310, 370, 130, 80, lit) + DM(375, 370, 65, lit)
  + ln('M195 246V218', lit) + knob(195, 213, 5, lit) + ln('M375 305V284', lit) + knob(375, 279, 4, lit)
  + [140, 195, 250].map((x) => win(x - 12, 366, 24, 44, lit)).join('');
const exec = (lit) => R(470, 270, 260, 180, lit) + TR('455 270', '600 185', '745 270', lit) + [510, 570, 630, 690].map((x) => R(x - 9, 285, 18, 165, lit)).join('')
  + R(582, 372, 36, 78, lit) + dot(600, 243, 13, { fill: lit ? '#F6EEDA' : 'none', stroke: lit ? INK : FAINT, sw: 2.4 });
const courts = (lit) => R(750, 310, 360, 140, lit) + TR('740 310', '930 235', '1120 310', lit) + [785, 845, 905, 965, 1025, 1085].map((x) => R(x - 9, 325, 18, 125, lit)).join('')
  + dot(930, 282, 13, { fill: lit ? '#F6EEDA' : 'none', stroke: lit ? INK : FAINT, sw: 2.4 });
const stone = (lit, text = 'THE CONSTITUTION') => R(90, 450, 1020, 90, lit)
  + path('M116 464H1084V526H116Z', { stroke: lit ? INK : FAINT, sw: 1.6 }) + T(600, 509, text, { size: 38, ls: 8, fill: lit ? INK : FAINTT });
// a state: a little house, local coordinates (body 54 × 44, apex 46 above)
const house = (lit, seal = false) => R(0, 0, 54, 44, lit) + TR('-6 0', '27 -46', '60 0', lit) + R(21, 16, 13, 28, lit) + win(6, 10, 10, 16, lit) + win(38, 10, 10, 16, lit);
const HX = (i) => 141 + i * 72, HY = 656;
const states = (lit, n = 13) => Array.from({ length: n }, (_, i) => place(house(lit), 1, HX(i), HY)).join('');
const ground = (lit) => ln('M60 704H1140', lit, 2.6);

// wax seals: the numbered markers
function seal(cx, cy, r, label) {
  const N = 24; let d = '';
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, rr = r * (1 + 0.07 * Math.sin(i * 2.3) + 0.05 * Math.cos(i * 1.1)); d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); }
  const sz = label.length > 2 ? r * 0.7 : label.length > 1 ? r * 0.82 : r * 0.95;
  return path(d + 'Z', { fill: RED, stroke: WAX2, sw: 2.5 }) + dot(cx, cy, r * 0.78, { stroke: '#C9695D', sw: 2.4 })
    + T(cx, cy + sz * 0.32, label, { size: sz, fill: '#F6D9D2', weight: 700 });
}
const sealPop = (cx, cy, r, label, a, b) => mv(seal(cx, cy, r, label), a, b, { s: 2.2, o: 0, r: -20 }, {}, { origin: [cx, cy] });
const arrow = (x1, y1, x2, y2, o = {}) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 20, sp = 0.5;
  return Q(`M${x1} ${y1}L${x2} ${y2}`, { sw: 3.2, extra: o.dash ? DASH : '', ...o.o }) + Q(`M${x2} ${y2}L${x2 - h * Math.cos(a - sp)} ${y2 - h * Math.sin(a - sp)}M${x2} ${y2}L${x2 - h * Math.cos(a + sp)} ${y2 - h * Math.sin(a + sp)}`, { sw: 3.2 });
};
const lit = (inner, a, b) => mv(inner, a, b, { o: 0 }, {});

const WL = { cong: [270, 190, 'CONGRESS'], exec: [600, 155, 'THE PRESIDENT'], court: [930, 205, 'THE COURTS'] };
const wlabel = (k, on) => T(WL[k][0], WL[k][1], WL[k][2], { size: 42, ls: 4, fill: on ? INK : FAINTT });
const PARTS = { cong: congress, exec, court: courts };

// the whole elevation, everything dim, then the named parts lit (fade in over a..b)
function building(litParts, o = {}) {
  const a = o.a ?? 0.4, b = o.b ?? 0.7, base = o.base ?? true;
  const grow = (inner, t0, t1, dy = 26) => (base ? mv(inner, t0, t1, { y: dy, o: 0 }, {}) : inner);
  let s = grow(stone(false) + ground(false), 0.0, 0.14, 20)
    + grow(congress(false) + wlabel('cong', false), 0.08, 0.24) + grow(exec(false) + wlabel('exec', false), 0.12, 0.28) + grow(courts(false) + wlabel('court', false), 0.16, 0.32);
  for (let i = 0; i < 13; i++) s += grow(place(house(false), 1, HX(i), HY), 0.1 + i * 0.012, 0.22 + i * 0.012, 18);
  s += grow(T(600, 748, 'THE STATES', { size: 40, ls: 6, fill: FAINTT }), 0.2, 0.34);
  for (const k of litParts) {
    if (PARTS[k]) s += lit(PARTS[k](true) + wlabel(k, true), a, b);
    else if (k === 'stone') s += lit(stone(true, o.stoneText), a, b);
    else if (k === 'states') s += lit(states(true) + ground(true) + T(600, 748, 'THE STATES', { size: 40, ls: 6 }), a, b);
  }
  return s;
}
const SEAL_AT = { I: [78, 112, 44], II: [858, 96, 46], III: [1108, 150, 46], IV: [64, 640, 40], V: [150, 496, 38], VI: [1052, 496, 38], VII: [1138, 650, 40] };

// ============================================================ LANDING: seven plates, 1200 × 1000
const PH = 1000;
const plate = (num, label, alt, fn) => sc(1200, PH, alt, () => fn()
  + sealPop(1060, 140, 64, num, 0.72, 0.95) + lit(T(600, 930, label, { size: 62, ls: 5 }), 0.3, 0.6));
export const lpCongress = () => plate('I', 'CONGRESS', 'Plate I: the legislative wing of the building, two domed chambers side by side, drawn in quill and lit in sepia, marked with a red wax seal numbered I.', () => {
  const P = (l) => place(congress(l), 2.95, -190, -520);
  return P(false) + lit(P(true), 0.05, 0.5) + mv(box(180, 90, 110, 140, { fill: '#F6EEDA', stroke: INK, sw: 6 }) + Q('M205 135H265M205 165H265M205 195H250', { sw: 5 }), 0.4, 0.7, { y: 90, o: 0, r: -8 }, { y: 0 }) + Q('M60 815H1140', { sw: 7 });
});
export const lpPresident = () => plate('II', 'THE PRESIDENT', 'Plate II: the executive wing, a portico with four columns under a pediment, lit in sepia, marked with a red wax seal numbered II.', () => {
  const P = (l) => place(exec(l), 2.7, -1000, -410);
  return P(false) + lit(P(true), 0.05, 0.5) + Q('M60 810H1140', { sw: 7 });
});
export const lpCourts = () => plate('III', 'THE COURTS', 'Plate III: the judicial wing, six columns under a pediment with a balance of justice above, lit in sepia, marked with a red wax seal numbered III.', () => {
  const P = (l) => place(courts(l), 2.7, -1960, -410);
  const beam = Q('M500 120H700M600 120V240M500 120L470 190H530ZM700 120L670 190H730Z', { sw: 5 });
  return P(false) + lit(P(true), 0.05, 0.5) + Q('M40 806H1160', { sw: 7 }) + mv(loop(beam, 'rock', { origin: [600, 120] }), 0.45, 0.7, { y: -60, o: 0 }, {});
});
export const lpStates = () => plate('IV', 'THE STATES', 'Plate IV: a row of state houses, a certificate passing along the row, and a new dashed house waiting at the end, marked with a red wax seal numbered IV.', () => {
  let s = '';
  for (let i = 0; i < 4; i++) { const g = (l) => place(house(l), 3.0, 52 + i * 228, 560); s += g(false) + lit(g(true), 0.05, 0.5); }
  s += place(house(false), 3.0, 52 + 4 * 228 - 4, 560).replace(/stroke="rgba\(43,33,24,.30\)"/g, `stroke="${INK}" stroke-dasharray="14 10"`);
  s += mv(box(60, 300, 150, 110, { fill: '#F6EEDA', stroke: INK, sw: 5 }) + Q('M85 335H185M85 365H185M85 390H150', { sw: 5 }) + seal(180, 405, 26, ''), 0.3, 0.85, { x: 0, o: 0 }, { x: 710 });
  s += Q('M40 790H1160', { sw: 7 });
  return s;
});
export const lpAmend = () => plate('V', 'AMENDING', 'Plate V: a two-rung ladder, the lower rung with two of three cells lit, the upper with three of four lit, reaching a scroll, marked with a red wax seal numbered V.', () => place(ladderInner(2), 0.92, 48, 0));
export const lpSupreme = () => plate('VI', 'SUPREME LAW', 'Plate VI: the foundation stone carrying three tablets, the Constitution, the laws and treaties, with a small state-law brick cracking against it, marked with a red wax seal numbered VI.', () => supremeBody(0.05, 0.55, true));
export const lpNine = () => plate('VII', 'NINE STATES', 'Plate VII: thirteen state houses in two rows, nine of them closed with red wax seals, marked with a red wax seal numbered VII.', () => {
  let s = '';
  const pos = (i) => (i < 7 ? [64 + i * 160, 340] : [144 + (i - 7) * 160, 640]);
  for (let i = 0; i < 13; i++) {
    const [x, y] = pos(i), g = (l) => place(house(l), 2.1, x, y);
    s += g(false);
    if (i < 9) s += lit(g(true), 0.04 + i * 0.05, 0.12 + i * 0.05) + sealPop(x + 56, y + 40, 30, String(i + 1), 0.1 + i * 0.065, 0.2 + i * 0.065);
  }
  return s + Q('M40 460H1160M40 760H1160', { sw: 5 });
});

// ============================================================ THE PREAMBLE
export function preamble() {
  return sc(1200, 760, 'The foundation stone engraved “We the People” with rows of small figures beneath it, arrows rising from them into the stone, and a crown with a line struck through it at the side.', () => {
    let s = '';
    // the three wings, faint, above the stone
    s += congress(false) + exec(false) + courts(false) + stone(false, '');
    s += lit(stone(true, 'WE THE PEOPLE'), 0.04, 0.4);
    // the people: rows of simple figures
    const fig = (x, y) => dot(x, y - 26, 9, { fill: INK }) + path(`M${x - 11} ${y + 12}Q${x - 11} ${y - 12} ${x} ${y - 14}Q${x + 11} ${y - 12} ${x + 11} ${y + 12}Z`, { fill: INK });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 20; i++) { const x = 130 + i * 49 + (r % 2) * 24, y = 604 + r * 44; s += mv(fig(x, y), 0.2 + (i % 5) * 0.04 + r * 0.05, 0.4 + (i % 5) * 0.04 + r * 0.05, { y: 18, o: 0 }, {}); }
    for (let i = 0; i < 5; i++) { const x = 220 + i * 190; s += mv(arrow(x, 590, x, 548), 0.45 + i * 0.05, 0.6 + i * 0.05, { y: 24, o: 0 }, {}); }
    s += lit(T(600, 745, 'THE POWER COMES FROM THE PEOPLE', { size: 34, ls: 4 }), 0.3, 0.6);
    s += sealPop(80, 160, 46, 'P', 0.7, 0.95);
    return s;
  }).replace('viewBox="0 0 1200 760"', 'viewBox="0 120 1200 640"');
}
// the crown (what it is NOT from a king) is drawn small beside the stone
export function preambleCrown() { return ''; }

// ============================================================ ARTICLE I
export function bldgI() {
  return sc(1200, 770, 'The building elevation with the Congress wing lit: a House of Representatives with a large dome and a Senate with a smaller one, labelled, and a red wax seal numbered I.', () => {
    let s = building(['cong']);
    s += lit(T(195, 442, 'HOUSE', { size: 34, ls: 3 }) + T(375, 442, 'SENATE', { size: 32, ls: 1 }), 0.62, 0.8);
    return s + sealPop(...SEAL_AT.I, 'I', 0.8, 0.97);
  });
}
const dotGrid = (x, y, w, h, n, c = 3) => { let o = ''; const rows = Math.ceil(n / c); for (let i = 0; i < n; i++) { const cx = x + w / (Math.min(c, n) * 2) * (2 * (i % c) + 1), cy = y + h / (rows * 2) * (2 * Math.floor(i / c) + 1); o += dot(cx, cy, Math.min(15, w / 9), { fill: INK }); } return o; };
export function chambers() {
  return sc(1200, 900, 'Two columns of three state squares, a big, a middling and a small one. On the House side the big state has many seats, the middling some, the small one a single seat; on the Senate side every state has two. Below, a years scale: the House bar is cut into three two-year terms, the Senate bar is one six-year term.', () => {
    let s = T(320, 236, 'HOUSE', { size: 46, ls: 6 }) + T(910, 236, 'SENATE', { size: 46, ls: 6 }) + Q('M620 190V590', { sw: 2.5, extra: DASH });
    const sizes = [220, 150, 90], seats = [6, 3, 1];
    [0, 1].forEach((side) => {
      let x = 70 + side * 580;
      sizes.forEach((w, k) => {
        const y = 500 - w, d0 = 0.02 + k * 0.05 + side * 0.04;
        s += mv(box(x, y, w, w, { fill: SEPIA, stroke: INK, sw: 3.4, r: 6 }) + box(x, y, w, w, { fill: `url(#${HAT})`, r: 6 }), d0, d0 + 0.2, { s: 0.6, o: 0 }, {}, { origin: [x + w / 2, 500] });
        const n = side ? 2 : seats[k];
        s += mv(dotGrid(x + 8, y + 8, w - 16, w - 16, n, side ? 2 : (k === 0 ? 3 : k === 1 ? 2 : 1)), d0 + 0.2, d0 + 0.45, { s: 0.2, o: 0 }, {}, { origin: [x + w / 2, y + w / 2] });
        x += w + 30;
      });
    });
    s += lit(T(320, 560, 'more people, more seats', { size: 36 }) + T(910, 560, 'two from every state', { size: 36 }), 0.45, 0.7);
    const X0 = 300, U = 140;
    s += Q(`M${X0} 800H${X0 + 6 * U}`, { sw: 3 }) + [0, 1, 2, 3, 4, 5, 6].map((i) => Q(`M${X0 + i * U} 790V812`, { sw: 3 })).join('') + [0, 2, 4, 6].map((i) => T(X0 + i * U, 850, String(i), { size: 36 })).join('') + T(150, 850, 'YEARS', { size: 34, ls: 3 });
    s += T(40, 696, 'HOUSE', { size: 34, ls: 3, anchor: 'start' }) + T(40, 764, 'SENATE', { size: 34, ls: 3, anchor: 'start' });
    [0, 1, 2].forEach((i) => { s += mv(box(X0 + i * 2 * U + 3, 660, 2 * U - 6, 50, { fill: SEPIA, stroke: INK, sw: 3, r: 4 }) + T(X0 + i * 2 * U + U, 696, '2', { size: 36 }), 0.55 + i * 0.1, 0.7 + i * 0.1, { sx: 0.05, o: 0 }, {}, { origin: [X0, 685] }); });
    s += mv(box(X0 + 3, 728, 6 * U - 6, 50, { fill: SEPIA, stroke: INK, sw: 3, r: 4 }) + T(X0 + 3 * U, 764, '6 years', { size: 36 }), 0.75, 0.95, { sx: 0.05, o: 0 }, {}, { origin: [X0, 755] });
    return s;
  }).replace('viewBox="0 0 1200 900"', 'viewBox="0 150 1200 750"');
}
const domeIcon = (cx, by, w, l = true) => R(cx - w / 2, by - 50, w, 50, l) + DM(cx, by - 50, w / 2 - 8, l) + ln(`M${cx} ${by - 50 - (w / 2 - 8)}v-18`, l);
const porticoIcon = (cx, by, w, l = true) => R(cx - w / 2, by - 60, w, 60, l) + TR(`${cx - w / 2 - 8} ${by - 60}`, `${cx} ${by - 108}`, `${cx + w / 2 + 8} ${by - 60}`, l) + [-0.3, -0.1, 0.1, 0.3].map((k) => R(cx + k * w - 5, by - 56, 10, 56, l)).join('');
const cells = (x, y, n, on, w = 60, h = 52, gap = 12) => Array.from({ length: n }, (_, i) => box(x + i * (w + gap), y, w, h, { fill: i < on ? SEPIA : 'none', stroke: INK, sw: 3, r: 4 }) + (i < on ? box(x + i * (w + gap), y, w, h, { fill: `url(#${HAT})`, r: 4 }) : '')).join('');
export function billFlow() {
  return sc(1200, 900, 'A bill is a sheet of paper travelling from the House to the Senate to the President. If signed it becomes law; if the President refuses, it goes back and becomes law only if two of every three in each house agree. Beside it, two things Congress may do: coin money and declare war.', () => {
    let s = '';
    const st = [[200, 'HOUSE', domeIcon], [600, 'SENATE', domeIcon], [1000, 'PRESIDENT', porticoIcon]];
    st.forEach(([cx, name, f], i) => { s += mv(f(cx, 330, 170), i * 0.1, 0.16 + i * 0.1, { y: 30, o: 0 }, {}) + T(cx, 392, name, { size: 36, ls: 3 }); });
    s += mv(arrow(310, 300, 480, 300) + arrow(710, 300, 880, 300), 0.1, 0.25, { o: 0 }, {});
    const paper = box(0, 0, 64, 82, { fill: '#F6EEDA', stroke: INK, sw: 4, r: 3 }) + Q('M14 24H50M14 42H50M14 60H38', { sw: 3 });
    s += mv(mv(mv(`<g transform="translate(168 150)">${paper}</g>`, 0.02, 0.1, { o: 0 }, {}), 0.2, 0.42, {}, { x: 400 }), 0.45, 0.67, {}, { x: 400 });
    s += mv(arrow(1000, 410, 1000, 560) + T(1030, 500, 'SIGNS', { size: 36, anchor: 'start' }), 0.62, 0.74, { o: 0 }, {});
    s += mv(Q('M900 410Q870 500 810 590', { sw: 3.2, extra: DASH }) + arrow(816, 580, 804, 600) + T(760, 490, 'REFUSES', { size: 36 }), 0.66, 0.78, { o: 0 }, {});
    s += mv(box(930, 590, 200, 130, { fill: '#F6EEDA', stroke: RED, sw: 5, r: 6 }) + T(1030, 678, 'LAW', { size: 64, ls: 8, fill: RED }), 0.8, 0.96, { s: 1.6, o: 0, r: -8 }, {}, { origin: [1030, 655] });
    s += mv(T(560, 676, 'HOUSE', { size: 32, anchor: 'end' }) + T(560, 750, 'SENATE', { size: 32, anchor: 'end' }) + cells(580, 640, 3, 2, 70, 50, 14) + cells(580, 714, 3, 2, 70, 50, 14) + T(700, 810, 'TWO THIRDS OF EACH', { size: 32, ls: 1 }), 0.72, 0.9, { o: 0 }, {});
    s += mv(arrow(830, 720, 920, 690), 0.84, 0.94, { o: 0 }, {});
    s += T(40, 596, 'CONGRESS MAY', { size: 34, ls: 2, anchor: 'start' });
    s += mv(dot(90, 668, 38, { fill: SEPIA, stroke: INK, sw: 4 }) + dot(90, 668, 26, { stroke: INK, sw: 2.4 }) + T(150, 680, 'COIN MONEY', { size: 36, anchor: 'start' }), 0.15, 0.4, { x: -40, o: 0 }, {});
    s += mv(box(58, 760, 64, 78, { fill: '#F6EEDA', stroke: INK, sw: 4, r: 4 }) + Q('M72 786H108M72 806H108', { sw: 3 }) + T(150, 808, 'DECLARE WAR', { size: 36, anchor: 'start' }), 0.3, 0.55, { x: -40, o: 0 }, {});
    return s;
  });
}

// ============================================================ ARTICLE II
export function bldgII() {
  return sc(1200, 770, 'The building elevation with the executive wing lit: a portico with four columns for the President, a four-year term scale and a red wax seal numbered II.', () => {
    let s = building(['exec']);
    s += lit(box(470, 72, 260, 30, { fill: SEPIA, stroke: INK, sw: 3, r: 4 }) + [1, 2, 3].map((i) => Q(`M${470 + i * 65} 72V102`, { sw: 2.6 })).join('') + T(600, 55, '4 YEARS', { size: 34, ls: 3 }), 0.62, 0.8);
    return s + sealPop(...SEAL_AT.II, 'II', 0.8, 0.97);
  });
}
export function checksII() {
  return sc(1200, 1000, 'The President at the top, with his role as Commander in Chief of the Army and Navy. A treaty and a list of nominees both pass down through the Senate, which needs two of every three present for a treaty, before they take effect.', () => {
    let s = mv(porticoIcon(600, 250, 230), 0, 0.15, { y: -30, o: 0 }, {}) + T(600, 310, 'THE PRESIDENT', { size: 36, ls: 4 });
    s += mv(T(50, 110, 'COMMANDER IN CHIEF', { size: 34, ls: 2, anchor: 'start' }) + T(50, 166, 'OF ARMY AND NAVY', { size: 34, ls: 2, anchor: 'start' }), 0.12, 0.32, { x: -30, o: 0 }, {});
    s += mv(arrow(480, 340, 300, 420) + arrow(720, 340, 900, 420), 0.25, 0.4, { o: 0 }, {});
    const doc = (x, y, w, name) => box(x, y, w, 120, { fill: '#F6EEDA', stroke: INK, sw: 4, r: 4 }) + Q(`M${x + 20} ${y + 40}H${x + w - 20}M${x + 20} ${y + 70}H${x + w - 20}`, { sw: 3 }) + T(x + w / 2, y + 164, name, { size: 36, ls: 3 });
    s += mv(doc(140, 420, 240, 'TREATIES') + doc(820, 420, 240, 'NOMINEES'), 0.3, 0.5, { y: 30, o: 0 }, {});
    s += mv(T(940, 646, 'AMBASSADORS AND', { size: 32, ls: 1 }) + T(940, 690, 'SUPREME COURT JUDGES', { size: 32, ls: 1 }), 0.4, 0.55, { o: 0 }, {});
    s += mv(arrow(280, 620, 480, 740) + arrow(940, 710, 720, 780), 0.5, 0.65, { o: 0 }, {});
    s += mv(domeIcon(600, 890, 300) + T(600, 950, 'THE SENATE', { size: 36, ls: 4 }), 0.55, 0.7, { y: 30, o: 0 }, {});
    s += mv(cells(60, 740, 3, 2, 56, 46, 10) + T(190, 826, 'TWO THIRDS', { size: 32, ls: 1 }) + T(190, 862, 'PRESENT', { size: 32, ls: 1 }), 0.68, 0.84, { o: 0 }, {});
    s += sealPop(1080, 860, 56, '✓', 0.82, 0.98);
    return s;
  });
}

// ============================================================ ARTICLE III
export function courtsIII() {
  return sc(1200, 770, 'The courts wing, enlarged, with its one named Supreme Court, and three dashed lower courthouses on the same ground that Congress may ordain and establish, reached by a dashed arrow from a small Congress dome. A red wax seal numbered III.', () => {
    const P = (l) => place(courts(l), 1.4, -990, -165);
    let s = Q('M44 468H1160', { sw: 3 }) + P(false) + lit(P(true), 0.04, 0.45);
    s += lit(T(290, 80, 'ONE SUPREME COURT', { size: 40, ls: 5 }), 0.3, 0.5);
    const low = (x) => `<g transform="translate(${x} 0)">` + path('M0 468V380H170V468Z', { stroke: INK, sw: 3.4, extra: DASH }) + path('M-12 380L85 322L182 380Z', { stroke: INK, sw: 3.4, extra: DASH }) + [28, 85, 142].map((c) => Q(`M${c} 392V464`, { sw: 3, extra: DASH })).join('') + '</g>';
    s += mv(low(620) + low(810) + low(1000), 0.45, 0.75, { y: -50, o: 0 }, {});
    s += mv(T(930, 530, 'LOWER COURTS', { size: 34, ls: 3 }), 0.6, 0.8, { o: 0 }, {});
    s += mv(domeIcon(130, 700, 150) + T(130, 748, 'CONGRESS', { size: 34, ls: 2 }), 0.55, 0.75, { x: -30, o: 0 }, {});
    s += mv(arrow(230, 640, 760, 560, { dash: true }) + T(560, 700, 'MAY ORDAIN AND ESTABLISH', { size: 34, ls: 1 }), 0.7, 0.92, { o: 0 }, {});
    return s + sealPop(1112, 110, 46, 'III', 0.8, 0.97);
  });
}
export function tenureIII() {
  return sc(1200, 1000, 'Two bars on a timeline. The President’s term is a bar of four years that ends. A judge’s bar begins at appointment and runs off the edge of the picture with no end, “during good Behaviour”. Below, two kinds of case reach the courts: those arising under the Constitution and the laws, and those between states.', () => {
    const X0 = 60, U = 200;
    let s = T(X0, 96, 'A PRESIDENT’S TERM: FOUR YEARS', { size: 36, ls: 2, anchor: 'start' });
    s += mv(box(X0, 124, 4 * U, 64, { fill: SEPIA, stroke: INK, sw: 3.4, r: 4 }) + [1, 2, 3].map((i) => Q(`M${X0 + i * U} 124V188`, { sw: 2.6 })).join('') + [1, 2, 3, 4].map((i) => T(X0 + (i - 0.5) * U, 168, String(i), { size: 34 })).join(''), 0.0, 0.3, { sx: 0.05, o: 0 }, {}, { origin: [X0, 160] });
    s += T(X0, 300, 'A JUDGE’S TERM', { size: 36, ls: 2, anchor: 'start' });
    s += mv(box(X0, 328, 1040, 64, { fill: SEPIA, stroke: INK, sw: 3.4, r: 4 }) + box(X0, 328, 1040, 64, { fill: `url(#${HAT})` }) + T(580, 372, 'DURING GOOD BEHAVIOUR', { size: 34, ls: 4 }) + arrow(1104, 360, 1150, 360), 0.25, 0.55, { sx: 0.05, o: 0 }, {}, { origin: [X0, 360] });
    s += mv(T(X0, 446, 'NO FIXED END', { size: 34, ls: 3, anchor: 'start' }), 0.5, 0.65, { o: 0 }, {});
    s += Q('M60 510H1140', { sw: 2.5, extra: DASH });
    s += T(X0, 582, 'THE COURTS HEAR CASES', { size: 36, ls: 2, anchor: 'start' });
    const book = box(70, 650, 130, 100, { fill: '#F6EEDA', stroke: INK, sw: 4, r: 4 }) + Q('M135 650V750M88 680H122M88 706H122M148 680H182M148 706H182', { sw: 3 });
    const scroll = box(230, 660, 100, 90, { fill: '#F6EEDA', stroke: INK, sw: 4, r: 4 }) + Q('M246 690H314M246 714H314M246 736H296', { sw: 3 });
    s += mv(book + scroll + T(200, 810, 'CONSTITUTION', { size: 32, ls: 1 }) + T(200, 862, 'AND LAWS', { size: 32, ls: 1 }), 0.55, 0.75, { x: -40, o: 0 }, {});
    s += mv(arrow(360, 705, 470, 705), 0.7, 0.8, { o: 0 }, {});
    s += mv(place(courts(true), 0.72, -50, 470) + T(626, 846, 'THE COURT', { size: 34, ls: 2 }), 0.7, 0.88, { o: 0, s: 0.9 }, {}, { origin: [620, 700] });
    s += mv(arrow(900, 705, 790, 705), 0.82, 0.92, { o: 0 }, {});
    s += mv(place(house(true), 1.6, 920, 660) + place(house(true), 1.6, 1030, 660) + T(1050, 846, 'STATE V STATE', { size: 32, ls: 1 }), 0.78, 0.96, { x: 60, o: 0 }, {});
    return s;
  });
}

// ============================================================ ARTICLE IV
export function bldgIV() {
  return sc(1200, 770, 'The row of state houses lit beneath the building, with a certificate that is stamped in the first state and then a red wax seal appearing on each house, so that every state respects it, and a red wax seal numbered IV.', () => {
    let s = building(['states'], { a: 0.36, b: 0.5 });
    s += lit(T(600, 592, 'FULL FAITH AND CREDIT', { size: 40, ls: 4 }), 0.5, 0.62);
    s += mv(`<g transform="translate(${HX(0) - 10} 620)">` + box(0, 0, 70, 56, { fill: '#F6EEDA', stroke: INK, sw: 3.4, r: 2 }) + Q('M12 18H58M12 32H58', { sw: 2.5 }) + '</g>', 0.5, 0.6, { y: -30, o: 0 }, {});
    for (let i = 1; i < 13; i++) s += sealPop(HX(i) + 27, HY + 28, 14, '', 0.58 + i * 0.03, 0.66 + i * 0.03);
    return s + sealPop(...SEAL_AT.IV, 'IV', 0.9, 0.99);
  });
}
export function newStatesIV() {
  return sc(1200, 1000, 'Top: a Congress dome with an arrow to a dashed new state house joining a row of state houses. Bottom: an existing state outline with a dashed line cutting it in two, and a padlock showing that its own legislature must agree before that can happen.', () => {
    let s = T(60, 70, 'NEW STATES MAY BE ADMITTED', { size: 36, ls: 2, anchor: 'start' });
    s += domeIcon(130, 270, 170) + T(130, 322, 'CONGRESS', { size: 34, ls: 3 });
    for (let i = 0; i < 4; i++) s += mv(place(house(true), 1.8, 340 + i * 150, 180), 0.04 + i * 0.05, 0.2 + i * 0.05, { y: 30, o: 0 }, {});
    s += mv(place(house(false), 1.8, 340 + 4 * 150, 180).replace(/stroke="rgba\(43,33,24,.30\)"/g, `stroke="${INK}" stroke-dasharray="12 9"`), 0.3, 0.55, { x: 160, o: 0 }, {});
    s += mv(arrow(240, 240, 330, 240), 0.2, 0.3, { o: 0 }, {});
    s += Q('M60 380H1140', { sw: 2.5, extra: DASH });
    s += T(60, 450, 'BUT NOT CARVED OUT OF AN EXISTING STATE', { size: 36, ls: 2, anchor: 'start' });
    s += path('M280 540Q420 500 560 530Q720 510 820 570Q860 700 780 800Q640 880 470 860Q300 880 250 760Q230 640 280 540Z', { fill: SEPIA, stroke: INK, sw: 4 }) + path('M280 540Q420 500 560 530Q720 510 820 570Q860 700 780 800Q640 880 470 860Q300 880 250 760Q230 640 280 540Z', { fill: `url(#${HAT})` });
    s += mv(Q('M610 520Q560 640 640 700Q600 790 600 880', { sw: 5, extra: DASH }), 0.5, 0.7, { o: 0 }, {}) + mv(T(460, 720, 'ONE STATE', { size: 34, ls: 4 }), 0.5, 0.6, { o: 0 }, {});
    // padlock and the legislature's consent
    s += mv(box(900, 640, 120, 100, { fill: '#F6EEDA', stroke: INK, sw: 5, r: 8 }) + path('M925 640V608Q925 570 960 570Q995 570 995 608V640', { stroke: INK, sw: 6 }) + dot(960, 690, 12, { fill: INK }), 0.65, 0.85, { y: -20, o: 0 }, {});
    s += mv(T(960, 800, 'ITS LEGISLATURE', { size: 32, ls: 1 }) + T(960, 850, 'MUST CONSENT', { size: 32, ls: 1 }) + arrow(895, 690, 835, 690), 0.8, 0.96, { o: 0 }, {});
    return s;
  });
}

// ============================================================ ARTICLE V: the ladder
function ladderInner(step) {
  const rails = Q('M230 880V230M970 880V230', { sw: 9 }) + Q('M230 230L205 185M970 230L995 185', { sw: 5 });
  let s = mv(rails, 0, 0.2, { y: 60, o: 0 }, {});
  const board = (y, l) => box(190, y, 820, 210, { fill: l ? SEPIA : 'none', stroke: l ? INK : FAINT, sw: l ? 4 : 3, r: 8 }) + (l ? box(190, y, 820, 210, { fill: `url(#${HAT})`, r: 8 }) : '');
  const cl = (x, y, n, on, w, h, g, l) => Array.from({ length: n }, (_, i) => box(x + i * (w + g), y, w, h, { fill: l && i < on ? '#F6EEDA' : 'none', stroke: l ? INK : FAINT, sw: 3.4, r: 4 }) + (l && i < on ? Q(`M${x + i * (w + g) + w * 0.25} ${y + h * 0.5}L${x + i * (w + g) + w * 0.45} ${y + h * 0.72}L${x + i * (w + g) + w * 0.78} ${y + h * 0.28}`, { sw: 6, stroke: RED }) : '')).join('');
  const tx = (on, x, y, t, o) => T(x, y, t, { fill: on ? INK : FAINTT, ...o });
  const rung1 = (l) => board(640, l) + cl(240, 685, 3, 2, 100, 90, 14, l) + tx(l, 790, 710, 'TWO THIRDS', { size: 40, ls: 3 }) + tx(l, 790, 758, 'TO PROPOSE', { size: 34, ls: 3 }) + tx(l, 600, 828, 'CONGRESS  OR  A CONVENTION', { size: 32, ls: 2 });
  const rung2 = (l) => board(330, l) + cl(240, 375, 4, 3, 80, 90, 10, l) + tx(l, 790, 400, 'THREE FOURTHS', { size: 40, ls: 3 }) + tx(l, 790, 448, 'TO RATIFY', { size: 34, ls: 3 }) + tx(l, 600, 518, 'LEGISLATURES  OR  CONVENTIONS', { size: 32, ls: 2 });
  const top = (on) => T(600, 130, 'THE AMENDMENT', { size: 34, ls: 5, fill: on ? INK : FAINTT });
  if (step === 1) {
    s += mv(rung2(false) + rung1(false) + top(false), 0.1, 0.3, { o: 0 }, {}) + lit(rung1(true), 0.35, 0.7);
    s += sealPop(1090, 700, 52, 'V', 0.78, 0.97);
  } else {
    s += mv(rung1(true) + rung2(false) + top(false), 0.05, 0.25, { o: 0 }, {}) + lit(rung2(true), 0.3, 0.6);
    s += lit(top(true), 0.6, 0.72) + mv(box(480, 168, 240, 70, { fill: '#F6EEDA', stroke: INK, sw: 4, r: 30 }) + seal(600, 203, 34, 'V'), 0.68, 0.92, { y: 60, o: 0, s: 0.4 }, {}, { origin: [600, 203] });
  }
  return s;
}
export function ladderStep(step) {
  return sc(1200, 900, step === 1 ? 'A ladder with two rungs. The lower rung, to propose an amendment, is lit: two of three cells ticked, labelled two thirds, reached by Congress or by a convention. The upper rung is faint.' : 'The same ladder. The lower rung is done. The upper rung, to ratify, is lit: three of four cells ticked, labelled three fourths, by state legislatures or conventions, and an amendment scroll with a seal waits at the top.', () => ladderInner(step));
}

// ============================================================ ARTICLE VI: supreme law
function supremeBody(a, b) {
  const tablet = (x, name, w) => box(x, 330, w, 150, { fill: SEPIA, stroke: INK, sw: 4, r: 6 }) + box(x, 330, w, 150, { fill: `url(#${HAT})`, r: 6 }) + T(x + w / 2, 422, name, { size: 36, ls: 2 });
  let s = mv(R(90, 520, 1020, 120, false), 0, 0.2, { y: 40, o: 0 }, {}) + lit(R(90, 520, 1020, 120, true) + path('M116 536H1084V624H116Z', { stroke: INK, sw: 1.6 }) + T(600, 596, 'SUPREME LAW OF THE LAND', { size: 42, ls: 7 }), a, b);
  s += lit(tablet(110, 'CONSTITUTION', 370) + tablet(510, 'LAWS', 220) + tablet(760, 'TREATIES', 330), a + 0.1, b + 0.2);
  const brick = (x) => box(x, 350, 190, 110, { fill: '#F6EEDA', stroke: INK, sw: 4, r: 4 }) + T(x + 95, 418, 'STATE LAW', { size: 32, ls: 1 });
  s += mv(mv(`<g>${brick(1150)}</g>`, 0.5, 0.7, { x: 60, o: 0 }, { x: -110 }), 0.78, 0.86, {}, { o: 0 });
  s += lit(Q('M1040 330L1020 372L1052 404L1030 480', { sw: 5, stroke: RED }), 0.76, 0.86);
  const half = (x, y, w, t, rot) => `<g transform="rotate(${rot} ${x + w / 2} ${y + 45})">` + box(x, y, w, 90, { fill: '#F6EEDA', stroke: INK, sw: 4, r: 4 }) + T(x + w / 2, y + 58, t, { size: 32, ls: 1 }) + '</g>';
  s += mv(half(790, 690, 170, 'STATE', -9) + half(990, 700, 150, 'LAW', 11), 0.8, 0.96, { y: -330, o: 0, r: 12 }, {});
  s += lit(T(600, 120, 'IF A STATE LAW CLASHES,', { size: 40, ls: 3 }) + T(600, 200, 'THE CONSTITUTION WINS', { size: 40, ls: 3, fill: RED }), 0.7, 0.88);
  return s;
}
export function supremeVI() {
  return sc(1200, 840, 'The foundation stone inscribed “supreme Law of the Land” carrying three tablets: the Constitution, laws made under it, and treaties. A state-law brick slides in from the side, cracks against them and falls away. A red wax seal numbered VI.', () => supremeBody(0.04, 0.4) + sealPop(1100, 120, 46, 'VI', 0.88, 0.99));
}
export function noTestVI() {
  return sc(1200, 1000, 'A doorway marked office or public trust, standing open. A form lies beside it with a box labelled religious test, struck through with a red cross. A red wax seal numbered VI.', () => {
    let s = '';
    s += mv(R(560, 230, 520, 560, true) + R(640, 330, 360, 460, true).replace(/fill="#E9DAB2"/, 'fill="#3A2C20"') + T(820, 290, 'OFFICE OR PUBLIC TRUST', { size: 32, ls: 1 }), 0.02, 0.35, { x: 40, o: 0 }, {});
    s += mv(path('M660 790L760 730V380L660 330Z', { fill: '#F6EEDA', stroke: INK, sw: 4 }), 0.4, 0.7, { sx: 0.1, o: 0 }, {}, { origin: '660px 560px' });
    const form = box(70, 300, 380, 500, { fill: '#F6EEDA', stroke: INK, sw: 4, r: 4 }) + Q('M110 380H410M110 450H410M110 520H410', { sw: 3 }) + box(110, 580, 60, 60, { stroke: INK, sw: 4, r: 4 }) + T(200, 625, 'RELIGIOUS TEST', { size: 36, anchor: 'start', ls: 1 }) + T(260, 730, 'FORM', { size: 34, ls: 5, fill: FAINTT });
    s += mv(form, 0.05, 0.35, { x: -50, o: 0 }, {});
    s += mv(Q('M104 574L176 646M176 574L104 646', { sw: 11, stroke: RED }), 0.45, 0.7, { s: 1.8, o: 0 }, {}, { origin: [140, 610] });
    s += mv(arrow(460, 520, 560, 520), 0.55, 0.7, { o: 0 }, {});
    s += lit(T(600, 130, 'NEVER A QUALIFICATION', { size: 46, ls: 5, fill: RED }), 0.62, 0.85);
    return s + sealPop(1110, 110, 46, 'VI', 0.88, 0.99);
  });
}

// ============================================================ ARTICLE VII: nine seals
export function nineVII() {
  return sc(1200, 900, 'Thirteen state houses in two rows. Nine of them are closed in turn with numbered red wax seals, the ninth marked New Hampshire, 1788; four stay open. A counter reads nine of thirteen, and a red seal numbered VII.', () => {
    let s = '';
    const pos = (i) => (i < 7 ? [60 + i * 160, 310] : [140 + (i - 7) * 160, 610]);
    for (let i = 0; i < 13; i++) {
      const [x, y] = pos(i), g = (l) => place(house(l), 2.1, x, y);
      s += mv(g(false), 0.0 + i * 0.012, 0.12 + i * 0.012, { y: 30, o: 0 }, {});
      if (i < 9) s += lit(g(true), 0.1 + i * 0.07, 0.2 + i * 0.07) + sealPop(x + 56, y + 40, 32, String(i + 1), 0.16 + i * 0.07, 0.26 + i * 0.07);
    }
    s += Q('M40 440H1160M40 740H1160', { sw: 4 });
    s += mv(T(356, 826, 'NEW HAMPSHIRE, 1788', { size: 36, ls: 1 }) + arrow(356, 796, 356, 752), 0.8, 0.95, { o: 0 }, {});
    s += count(590, 170, 0, 9, 0.1, 0.78, { size: 120, c: RED, font: FELL, anchor: 'middle' });
    s += T(680, 170, 'OF 13', { size: 44, ls: 4, anchor: 'start' });
    s += sealPop(90, 110, 50, 'VII', 0.88, 0.99);
    return s;
  });
}

// ============================================================ THE AMENDMENTS
const notches = (n, per, x0, y0, dx, dy, h = 90, c = INK) => { let o = ''; for (let i = 0; i < n; i++) { const r = Math.floor(i / per), k = i % per; o += Q(`M${x0 + k * dx} ${y0 + r * dy}v${-h}`, { sw: 8, stroke: c }); } return o; };
export function ledgerAm() {
  return sc(1200, 900, 'A stone ledger with twenty-seven tally cuts in three rows of nine, the first ten drawn in red, with a counter reading twenty-seven.', () => {
    let s = mv(box(80, 80, 1040, 640, { fill: SEPIA, stroke: INK, sw: 5, r: 10 }) + box(80, 80, 1040, 640, { fill: `url(#${HAT})`, r: 10 }) + path('M110 110H1090V690H110Z', { stroke: INK, sw: 2 }), 0, 0.2, { y: 50, o: 0 }, {});
    for (let i = 0; i < 27; i++) {
      const r = Math.floor(i / 9), k = i % 9, x = 200 + k * 100, y = 290 + r * 170, t = 0.16 + i * 0.03;
      s += mv(Q(`M${x} ${y}v-100`, { sw: 12, stroke: i < 10 ? RED : INK }), t, t + 0.1, { y: -30, o: 0 }, {});
    }
    s += count(600, 850, 0, 27, 0.16, 0.95, { size: 120, c: INK, font: FELL, anchor: 'middle' });
    return s;
  });
}
export function billRights() {
  return sc(1200, 900, 'Two state houses facing each other, supporters on the left and critics on the right. A scroll carrying a list of protected rights, marked with a wax seal, is handed across, and ten red cuts above it are marked 1791.', () => {
    let s = '';
    s += mv(notches(10, 10, 200, 190, 88, 0, 100, RED), 0, 0.2, { y: -30, o: 0 }, {}) + lit(T(600, 280, '1791', { size: 70, ls: 6, fill: RED }), 0.15, 0.35);
    s += mv(place(house(true), 4, 70, 440) + T(180, 700, 'SUPPORTERS', { size: 34, ls: 3 }), 0.1, 0.3, { x: -40, o: 0 }, {});
    s += mv(place(house(true), 4, 914, 440) + T(1024, 700, 'CRITICS', { size: 34, ls: 3 }), 0.1, 0.3, { x: 40, o: 0 }, {});
    s += mv(box(480, 440, 240, 150, { fill: '#F6EEDA', stroke: INK, sw: 4, r: 8 }) + Q('M520 480H680M520 515H680M520 550H640', { sw: 3 }) + seal(600, 600, 30, ''), 0.35, 0.75, { x: -180, o: 0 }, { x: 0 });
    s += mv(arrow(430, 690, 770, 690) + T(600, 750, 'A PROMISE', { size: 34, ls: 3 }), 0.7, 0.9, { o: 0 }, {});
    s += lit(T(600, 840, 'THE BILL OF RIGHTS', { size: 40, ls: 5 }), 0.75, 0.95);
    return s;
  });
}

// ============================================================ FINALE (driven by the scroll)
export function finale() {
  return sc(1200, 770, 'The whole building lit: Congress, the President and the Courts on the foundation stone, the states beneath, seven numbered red wax seals, and twenty-seven cuts along the base of the stone.', () => {
    let s = building(['cong', 'exec', 'court', 'stone', 'states'], { a: 0.0, b: 0.4 });
    s += Object.entries(SEAL_AT).map(([k, [x, y, r]], i) => sealPop(x, y, r, k, 0.2 + i * 0.07, 0.3 + i * 0.07)).join('');
    for (let i = 0; i < 27; i++) s += mv(Q(`M${126 + i * 36} 536v-14`, { sw: 5, stroke: i < 10 ? RED : INK }), 0.7 + i * 0.01, 0.8 + i * 0.01, { o: 0 }, {});
    return s;
  });
}
