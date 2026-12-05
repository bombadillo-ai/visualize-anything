// The pictures of "How to run a 30-minute meeting that decides something". Look: 1960s-70s German industrial design, the
// product-drawing look of a kitchen timer and a desk set: off-white and warm grey, black, one signal orange, a touch of green,
// precise geometry (Space Grotesk), no ornament. The timer dial is drawn exactly to scale: 30 minutes = 360 degrees, 12 degrees a minute,
// so the 5-15-5-5 segments are 60, 180, 60 and 60 degrees.
// The method under the text: a dial split into four segments (hero, clock, finale); an index card and a two-way switch; a seating plan
// (who gets a chair); an envelope going out a day ahead; a legend of the four segments; a parking-lot tray; a speech line, a slip and a
// room of ticks; three trays of cards. Timing: with n cards, card k's motion runs in [k/n, (k+0.45)/n].
import { mv, appear, pop, loop, svg } from '../../kit/scene.js';
import { path, box, dot, txt } from '../../kit/media.js';

const FONT = "'Space Grotesk', 'Helvetica Neue', Arial, sans-serif";
const INK = '#1A1A1A', OR = '#E8570F', GRN = '#1F7A4D', FACE = '#FAFAF8', G1 = '#D9D9D6', G2 = '#8C8C88', G3 = '#C9C9C5', POR = '#FBE3D0', PGR = '#E4EFE8';
const f = (v) => +(+v).toFixed(1);
const T = (x, y, t, o = {}) => txt(x, y, t, { font: FONT, fill: INK, size: 34, weight: 500, anchor: 'start', ...o });
const rad = (a) => (a * Math.PI) / 180;
const pt = (cx, cy, r, a) => [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a))];

// ---------- the dial (30 minutes = 360 degrees) ----------
const SEG = [[0, 5], [5, 20], [20, 25], [25, 30]];            // minutes: 5-15-5-5
const FILL = [INK, OR, GRN, G3], LAB = ['#FFFFFF', INK, '#FFFFFF', INK];
const ring = (cx, cy, r0, r1, a0, a1) => {
  const [x1, y1] = pt(cx, cy, r1, a0), [x2, y2] = pt(cx, cy, r1, a1), [x3, y3] = pt(cx, cy, r0, a1), [x4, y4] = pt(cx, cy, r0, a0), L = a1 - a0 > 180 ? 1 : 0;
  return `M ${f(x1)} ${f(y1)} A ${r1} ${r1} 0 ${L} 1 ${f(x2)} ${f(y2)} L ${f(x3)} ${f(y3)} A ${r0} ${r0} 0 ${L} 0 ${f(x4)} ${f(y4)} Z`;
};
function dial(cx, cy, R) {
  const sz = Math.max(34, 0.13 * R), nz = Math.max(24, 0.085 * R);
  const housing = dot(cx, cy, R + 18, { fill: INK }) + dot(cx, cy, R + 18, { stroke: '#77776F', sw: 3 });
  const face = dot(cx, cy, R, { fill: FACE });
  const segs = SEG.map(([m0, m1], i) => path(ring(cx, cy, 0.5 * R, 0.78 * R, m0 * 12, m1 * 12), { fill: FILL[i], stroke: FACE, sw: 3 }));
  const labs = SEG.map(([m0, m1], i) => { const [x, y] = pt(cx, cy, 0.64 * R, ((m0 + m1) / 2) * 12); const ms = Math.max(24, 0.62 * sz); return txt(x, y + sz * 0.12, String(m1 - m0), { font: FONT, size: sz, weight: 700, fill: LAB[i], anchor: 'middle' }) + txt(x, y + sz * 0.12 + ms * 1.1, 'min', { font: FONT, size: ms, weight: 500, fill: LAB[i], anchor: 'middle' }); });
  let d = '';
  for (let m = 0; m < 30; m++) { const major = m % 5 === 0, [x1, y1] = pt(cx, cy, 0.8 * R, m * 12), [x2, y2] = pt(cx, cy, (major ? 0.86 : 0.83) * R, m * 12); d += `M ${f(x1)} ${f(y1)} L ${f(x2)} ${f(y2)} `; }
  const ticks = path(d, { stroke: INK, sw: 2.5 });
  let nums = '';
  for (let m = 0; m < 30; m += 5) { const [x, y] = pt(cx, cy, 0.925 * R, m * 12); nums += txt(x, y + nz * 0.35, String(m), { font: FONT, size: nz, weight: 500, fill: '#3A3A38', anchor: 'middle' }); }
  const hub = txt(cx, cy + 0.06 * R, '30', { font: FONT, size: 0.34 * R, weight: 700, fill: INK, anchor: 'middle' }) + txt(cx, cy + 0.06 * R + Math.max(26, 0.1 * R) * 2.1, 'minutes', { font: FONT, size: Math.max(26, 0.1 * R), weight: 500, fill: '#3A3A38', anchor: 'middle' });
  // the pointer: a slim wedge from the hub edge to the ticks, pointing at 0 (12 o'clock); a white halo keeps it clear on the black segment
  const [px0, py0] = pt(cx, cy, 0.5 * R, 0), [px1, py1] = pt(cx, cy, 0.84 * R, 0), w = Math.max(5, 0.02 * R);
  const wedge = `M ${f(px0 - w)} ${f(py0)} L ${f(px1)} ${f(py1)} L ${f(px0 + w)} ${f(py0)} Z`;
  const ptr = path(wedge, { fill: '#FFFFFF', stroke: '#FFFFFF', sw: 7 }) + path(wedge, { fill: INK, stroke: INK, sw: 1 }) + dot(px1, py1 + 6, 4, { fill: OR });
  return { housing, face, segs, labs, ticks, nums, hub, ptr, all: housing + face + segs.join('') + ticks + nums + labs.join('') + hub };
}
const person = (x, y, s, fill, dash) => {
  const a = dash ? `fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="7 6"` : `fill="${fill}"`;
  return `<g ${a}><circle cx="${f(x)}" cy="${f(y - 26 * s)}" r="${f(13 * s)}"/><path d="M ${f(x - 22 * s)} ${f(y + 14 * s)} Q ${f(x - 22 * s)} ${f(y - 8 * s)} ${f(x)} ${f(y - 8 * s)} Q ${f(x + 22 * s)} ${f(y - 8 * s)} ${f(x + 22 * s)} ${f(y + 14 * s)} Z"/></g>`;
};
const tick = (x, y, r = 17) => dot(x, y, r, { fill: GRN }) + path(`M ${f(x - r * 0.45)} ${f(y)} L ${f(x - r * 0.1)} ${f(y + r * 0.38)} L ${f(x + r * 0.5)} ${f(y - r * 0.38)}`, { stroke: '#FFFFFF', sw: 4 });
const slip = (x, y, w, h, o = {}) => box(x, y, w, h, { fill: o.fill || '#FFFFFF', stroke: INK, sw: o.sw || 3, r: o.r ?? 6 });

// ---------- hero: the dial, set to 30 minutes; the pointer follows the mouse ----------
export function hero() {
  const d = dial(600, 400, 330);
  const s = d.all + `<g class="dptr" style="transform-box:view-box;transform-origin:600px 400px">${d.ptr}</g>`;
  return svg(1200, 800, s, 'A big round timer dial for 30 minutes, drawn to scale. Four coloured segments run clockwise from the top: a black one for the first 5 minutes, a long orange one for the next 15, a green one for 5 and a grey one for the last 5. A slim pointer follows the mouse around the dial.');
}

// ---------- 1 Purpose: an index card with one sentence; a two-way switch; who gets a chair ----------
export function purpose() {
  let s = '';
  // card 1 [0, .225]
  let c = slip(80, 40, 1040, 210, { r: 8 }) + box(80, 40, 1040, 54, { fill: OR, r: 0 }) + path('M 80 94 L 1120 94', { stroke: INK, sw: 3 });
  c += T(116, 78, 'Purpose', { size: 34, weight: 700 }) + path('M 116 200 L 1084 200', { stroke: G1, sw: 2 }) + path('M 116 232 L 1084 232', { stroke: G1, sw: 2 });
  c += T(116, 176, 'Decide which supplier we sign with.', { size: 50, weight: 600 });
  s += appear(c, 0, 0.12, 24);
  let sw = T(440, 358, 'No sentence:', { size: 34, weight: 700, fill: G2, anchor: 'end' }) + T(440, 396, 'an email may do', { size: 34, weight: 500, fill: G2, anchor: 'end' });
  sw += T(760, 358, 'Sentence:', { size: 34, weight: 700, fill: OR }) + T(760, 396, 'a meeting', { size: 34, weight: 500, fill: INK });
  sw += box(470, 342, 260, 56, { fill: G1, stroke: INK, sw: 3, r: 28 });
  s += appear(sw, 0, 0.1, 20);
  s += mv(box(470, 342, 260, 56, { fill: OR, r: 28 }), 0.05, 0.2, { sx: 0.2, o: 0.4 }, {}, { origin: [470, 370] });
  s += mv(dot(498, 370, 24, { fill: FACE, stroke: INK, sw: 3 }), 0.05, 0.2, {}, { x: 204 });
  // card 2 [.5, .725]: the seating plan
  let t = box(340, 565, 290, 105, { fill: '#FFFFFF', stroke: INK, sw: 3, r: 10 });
  t += person(420, 548, 1.1, OR) + person(550, 548, 1.1, OR) + person(420, 740, 1.1, GRN) + person(550, 740, 1.1, GRN);
  t += T(300, 546, 'Will decide', { size: 34, weight: 700, fill: OR, anchor: 'end' }) + T(300, 742, 'Know the facts', { size: 34, weight: 700, fill: GRN, anchor: 'end' });
  s += appear(t, 0.5, 0.62, 20);
  let r = '';
  [800, 900, 1000, 1100].forEach((x) => { r += person(x, 640, 1.1, '', true); });
  r += T(950, 715, 'Read the notes', { size: 34, weight: 700, fill: G2, anchor: 'middle' });
  s += appear(r, 0.55, 0.7, 20);
  return svg(1200, 800, s, 'An index card headed Purpose with one sentence typed on it: Decide which supplier we sign with. Under it a two-way switch: with no sentence, an email may do; with a sentence, a meeting. Below, a seating plan around a table: orange figures who will decide on one side, green figures who know the facts on the other; outside the table, dashed grey figures who read the notes.');
}

// ---------- 2 Agenda: an envelope with three sheets; the meeting where everyone is prepared ----------
export function agenda() {
  let s = '';
  ['Purpose', 'Agenda', 'Reading'].forEach((l, i) => {
    const y = 130 + i * 62, a = i * 0.05;
    s += mv(slip(110, y, 320, 220) + T(270, y + 48, l, { size: 36, weight: 700, anchor: 'middle' }), a, a + 0.12, { y: 70, o: 0 }, {});
  });
  let e = box(70, 340, 400, 300, { fill: G1, stroke: INK, sw: 3, r: 6 }) + path('M 70 340 L 270 500 L 470 340', { stroke: INK, sw: 3 }) + path('M 70 640 L 230 500 M 470 640 L 310 500', { stroke: G2, sw: 2 });
  s += appear(e, 0, 0.1, 16);
  s += appear(box(120, 676, 300, 64, { fill: OR, r: 6 }) + T(270, 722, 'A day ahead', { size: 40, weight: 700, anchor: 'middle' }), 0.1, 0.22, 14);
  // card 2: the meeting
  let a = path('M 500 490 L 610 490', { stroke: INK, sw: 4 }) + path('M 590 470 L 612 490 L 590 510', { stroke: INK, sw: 4 });
  s += appear(a, 0.5, 0.56, 0);
  let m = slip(650, 130, 490, 550) + box(650, 130, 490, 64, { fill: GRN, r: 6 }) + T(895, 176, 'Meeting', { size: 40, weight: 700, fill: '#FFFFFF', anchor: 'middle' });
  [740, 895, 1050].forEach((x) => { m += person(x, 330, 1.7, GRN) + tick(x + 34, 262); });
  m += T(895, 440, 'Come prepared', { size: 40, weight: 700, fill: GRN, anchor: 'middle' });
  m += path('M 690 500 L 1100 500', { stroke: G1, sw: 3 });
  m += box(700, 530, 56, 72, { fill: '#FFFFFF', stroke: INK, sw: 3, r: 4 }) + path('M 712 552 L 744 552 M 712 570 L 744 570 M 712 588 L 736 588', { stroke: G2, sw: 3 }) + path('M 690 524 L 770 608', { stroke: OR, sw: 7 });
  m += T(790, 580, 'Not spent reading', { size: 36, weight: 700, fill: OR });
  s += appear(m, 0.5, 0.67, 20);
  return svg(1200, 800, s, 'An envelope with three sheets rising out of it, labelled Purpose, Agenda and Reading, tagged A day ahead. An arrow leads to a Meeting sheet where three people each carry a green tick: they come prepared, and the meeting is not spent reading.');
}

// ---------- 3 The clock: the dial to scale; the four segments; the parking lot ----------
export function clock() {
  const cx = 360, cy = 400, R = 300, d = dial(cx, cy, R);
  let s = '';
  s += mv(d.housing + d.face + d.ticks + d.nums, 0, 0.07, { s: 0.85, o: 0 }, {}, { origin: [cx, cy] });
  d.segs.forEach((g, i) => { const a = 0.01 + i * 0.02; s += mv(g + d.labs[i], a, a + 0.07, { s: 0.9, o: 0 }, {}, { origin: [cx, cy] }); });
  s += appear(d.hub, 0.05, 0.14, 0);
  s += mv(d.ptr, 0.333, 0.465, {}, { r: 360 }, { origin: [cx, cy] });
  const rows = [['0 to 5', 'The purpose and the facts\neveryone needs'], ['5 to 20', 'Discussion: options,\nconcerns, questions'], ['20 to 25', 'The decision'], ['25 to 30', 'Actions: who does what,\nby when']];
  rows.forEach(([k, v], i) => {
    const y = 92 + i * 104, a = 0.333 + i * 0.02;
    let g = box(716, y, 14, 92, { fill: FILL[i], stroke: '#F2F2F0', sw: 2 }) + T(750, y + 30, k, { size: 36, weight: 700, fill: '#F2F2F0' }) + T(750, y + 62, v, { size: 28, weight: 500, fill: '#D6D6D2' });
    s += appear(g, a, a + 0.05, 16);
  });
  s += appear(T(716, 62, 'The 30 minutes', { size: 34, weight: 700, fill: '#A9A9A4' }), 0.333, 0.38, 10);
  // parking lot
  let p = T(930, 556, 'Back to the purpose', { size: 34, weight: 700, fill: OR, anchor: 'middle' });
  s += appear(p, 0.72, 0.8, 10);
  s += mv(slip(776, 590, 300, 90, { fill: '#FFFFFF' }) + T(926, 632, 'Side topic', { size: 34, weight: 600, anchor: 'middle' }), 0.667, 0.795, { x: -330, y: -190, o: 0 }, {});
  s += appear(box(740, 656, 380, 94, { fill: POR, stroke: INK, sw: 3, r: 10 }) + T(930, 716, 'Parked for later', { size: 38, weight: 700, anchor: 'middle' }), 0.667, 0.75, 14);
  return svg(1200, 800, s, 'A timer dial drawn exactly to scale: 30 minutes round the face, with four segments of 5, 15, 5 and 5 minutes in black, orange, green and grey. The pointer sweeps once round. To its right, the four segments listed: the purpose and the facts, discussion, the decision, and actions. Below, a tray called Parked for later holds a side topic, with the note: back to the purpose.');
}

// ---------- 4 Decide out loud: speech becomes one stamped sentence; the room hears the same thing ----------
export function decide() {
  let s = '';
  let sp = person(150, 250, 2.6, INK);
  [[46, 0.9], [74, 0.6], [102, 0.35]].forEach(([r, o]) => { const p0 = pt(250, 210, r, 56), p1 = pt(250, 210, r, 90 + 34); sp += path(`M ${f(p0[0])} ${f(p0[1])} A ${r} ${r} 0 0 1 ${f(p1[0])} ${f(p1[1])}`, { stroke: OR, sw: 5 }); });
  s += appear(sp, 0, 0.1, 14);
  let sl = slip(380, 80, 740, 220) + box(380, 80, 740, 46, { fill: OR, r: 0 }) + path('M 380 126 L 1120 126', { stroke: INK, sw: 3 }) + T(410, 114, 'Decision', { size: 30, weight: 700 });
  sl += T(410, 195, '“So we’re signing with supplier B,', { size: 42, weight: 600 }) + T(410, 250, 'for one year.”', { size: 42, weight: 600 });
  s += mv(sl, 0.04, 0.17, { y: 30, s: 1.06, o: 0 }, {});
  let ls = '';
  [420, 580, 740, 900].forEach((x) => { ls += person(x, 450, 1.3, G2) + tick(x + 32, 390, 18); });
  ls += T(660, 548, 'Everyone heard the same thing', { size: 38, weight: 700, fill: GRN, anchor: 'middle' });
  s += appear(ls, 0.1, 0.22, 16);
  // card 2 [.5, .725]: can't decide
  let q = T(60, 712, 'Can’t decide?', { size: 38, weight: 700 }) + path('M 330 698 L 400 698', { stroke: INK, sw: 4 }) + path('M 384 682 L 402 698 L 384 714', { stroke: INK, sw: 4 });
  q += slip(430, 648, 340, 100, { fill: POR }) + T(600, 710, 'What’s missing', { size: 36, weight: 700, anchor: 'middle' });
  q += T(795, 710, '+', { size: 48, weight: 700, anchor: 'middle' }) + slip(820, 648, 320, 100, { fill: POR }) + T(980, 710, 'Who will get it', { size: 36, weight: 700, anchor: 'middle' });
  s += appear(q, 0.5, 0.65, 16);
  return svg(1200, 800, s, 'A speaker whose words become one stamped slip: So we’re signing with supplier B, for one year. Four listeners each carry a green tick, captioned: everyone heard the same thing. Below: if you can’t decide, two slips, what’s missing and who will get it.');
}

// ---------- 5 Notes: three trays of cards; within a day ----------
export function notes() {
  let s = '';
  const TX = [60, 430, 800], W = 330, names = ['Decisions', 'Actions', 'Open questions'], col = [GRN, OR, INK], tc = ['#FFFFFF', INK, '#FFFFFF'];
  TX.forEach((x, k) => {
    s += appear(box(x, 100, W, 380, { fill: '#FFFFFF', stroke: INK, sw: 3, r: 8 }) + box(x, 100, W, 62, { fill: col[k], r: 0 }) + path(`M ${x} 162 L ${x + W} 162`, { stroke: INK, sw: 3 }) + T(x + W / 2, 146, names[k], { size: 34, weight: 700, fill: tc[k], anchor: 'middle' }), k * 0.025, k * 0.025 + 0.06, 14);
    [0, 1].forEach((j) => {
      const y = 186 + j * 144, a = 0.04 + k * 0.045 + j * 0.02;
      let g = slip(x + 20, y, W - 40, 126, { fill: PGR === 0 ? '' : '#F7F7F5', sw: 2.5 });
      if (k === 0) g += path(`M ${x + 40} ${y + 40} L ${x + W - 100} ${y + 40} M ${x + 40} ${y + 78} L ${x + W - 130} ${y + 78}`, { stroke: G2, sw: 4 }) + tick(x + W - 62, y + 63, 20);
      if (k === 1) g += T(x + 40, y + 50, 'Owner', { size: 26, weight: 600, fill: '#3A3A38' }) + path(`M ${x + 150} ${y + 50} L ${x + W - 40} ${y + 50}`, { stroke: INK, sw: 2.5 }) + T(x + 40, y + 100, 'Date', { size: 26, weight: 600, fill: '#3A3A38' }) + path(`M ${x + 150} ${y + 100} L ${x + W - 40} ${y + 100}`, { stroke: INK, sw: 2.5 });
      if (k === 2) g += T(x + 70, y + 88, '?', { size: 80, weight: 700, fill: OR, anchor: 'middle' }) + path(`M ${x + 120} ${y + 50} L ${x + W - 40} ${y + 50} M ${x + 120} ${y + 86} L ${x + W - 70} ${y + 86}`, { stroke: G2, sw: 4 });
      s += mv(g, a, a + 0.08, { y: -70, o: 0 }, {});
    });
  });
  // card 2: within a day
  const cx = 200, cy = 650, r = 90;
  let c = dot(cx, cy, r + 10, { fill: INK }) + dot(cx, cy, r, { fill: FACE });
  for (let h = 0; h < 12; h++) { const a = pt(cx, cy, r * 0.8, h * 30), b = pt(cx, cy, r * 0.92, h * 30); c += path(`M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])}`, { stroke: INK, sw: 3 }); }
  s += appear(c, 0.5, 0.6, 12);
  s += mv(path(`M ${cx} ${cy + 12} L ${cx} ${cy - r * 0.74}`, { stroke: OR, sw: 7 }), 0.52, 0.7, {}, { r: 360 }, { origin: [cx, cy] }) + dot(cx, cy, 9, { fill: INK });
  s += appear(T(340, 672, 'Within a day', { size: 64, weight: 700 }), 0.52, 0.65, 14);
  TX.forEach((x, k) => { s += mv(tick(x + W / 2, 66, 22), 0.6 + k * 0.03, 0.66 + k * 0.03, { s: 0.2, o: 0 }, {}, { origin: [x + W / 2, 66] }); });
  return svg(1200, 800, s, 'Three trays of cards: Decisions, each card ticked; Actions, each card with an owner and a date; and Open questions, each card marked with a question mark. Below them a clock whose hand sweeps once round, labelled Within a day, and a green tick on each tray.');
}

// ---------- finale: the dial at 30, and the five things in the short version ----------
export function finale() {
  const cx = 600, cy = 290, R = 220, d = dial(cx, cy, R);
  let s = d.all + mv(d.ptr, 0, 0.5, {}, { r: 360 }, { origin: [cx, cy] });
  const X = [150, 375, 600, 825, 1050], Y = 640;
  const labs = [['One sentence', 'of purpose'], ['The right', 'few people'], ['A clock split', '5-15-5-5'], ['A decision', 'said out loud'], ['Notes with', 'owners and dates']];
  let ic = '';
  ic += slip(X[0] - 50, Y - 38, 100, 76, { r: 4 }) + box(X[0] - 50, Y - 38, 100, 20, { fill: OR }) + path(`M ${X[0] - 30} ${Y + 6} L ${X[0] + 30} ${Y + 6} M ${X[0] - 30} ${Y + 24} L ${X[0] + 10} ${Y + 24}`, { stroke: INK, sw: 3 });
  ic += person(X[1] - 36, Y + 14, 0.9, INK) + person(X[1], Y + 14, 0.9, OR) + person(X[1] + 36, Y + 14, 0.9, GRN);
  const u = 1.2; let bx = X[2] - 60; SEG.forEach(([m0, m1], i) => { const w = (m1 - m0) * 4 * u * 0.5 * 2.5 / 2.5; ic += box(bx, Y - 22, (m1 - m0) * 4, 44, { fill: FILL[i], stroke: FACE, sw: 2 }); bx += (m1 - m0) * 4; });
  ic += path(`M ${X[3] - 52} ${Y - 34} L ${X[3] + 52} ${Y - 34} L ${X[3] + 52} ${Y + 20} L ${X[3] - 4} ${Y + 20} L ${X[3] - 26} ${Y + 40} L ${X[3] - 26} ${Y + 20} L ${X[3] - 52} ${Y + 20} Z`, { fill: '#FFFFFF', stroke: INK, sw: 3 }) + tick(X[3], Y - 8, 18);
  ic += slip(X[4] - 50, Y - 38, 100, 76, { r: 4 }) + path(`M ${X[4] - 32} ${Y - 14} L ${X[4] + 32} ${Y - 14} M ${X[4] - 32} ${Y + 10} L ${X[4] + 32} ${Y + 10}`, { stroke: G2, sw: 4 }) + dot(X[4] + 28, Y + 24, 7, { fill: OR });
  labs.forEach(([a, b], i) => { ic += T(X[i], 712, a, { size: 26, weight: 700, anchor: 'middle' }) + T(X[i], 744, b, { size: 26, weight: 500, anchor: 'middle', fill: '#3A3A38' }); });
  s += appear(ic, 0.1, 0.4, 14);
  return svg(1200, 800, s, 'The timer dial set to 30 minutes with its 5, 15, 5 and 5 minute segments, the pointer back at the top. Under it five small pictures for the short version: an index card for one sentence of purpose, three people, the clock split 5-15-5-5, a speech bubble with a tick for the decision said out loud, and a card with an owner and a date for the notes.');
}

// Helpers and colours, exported so other page styles of this text can reuse them (STYLES.md).
export { FILL, FONT, INK, SEG, T, dial, f, person, pt, rad, ring, slip, tick };
