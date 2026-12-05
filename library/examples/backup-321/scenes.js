// "Back up your computer (3-2-1)", as a CHECKLIST. Look: a library card catalogue. Oak drawer fronts with brass label holders and
// pulls, typed index cards (Courier Prime) with a red header line and blue ruling, rubber stamps in red and blue, a hole punched
// in each card. The one device: THREE INDEX CARDS = THREE COPIES. Each group types its card on the left (the form fills in as
// you tick), stamps it, and files a copy of it in a drawer of the cabinet on the right: THIS COMPUTER, SECOND DEVICE, FAR AWAY.
// The 3-2-1 rule is 3 cards, 2 kinds of storage, 1 drawer in another place; the restore test pulls a card back out.
import { mv, drawOn, loop, svg } from '../../kit/scene.js';
import { box, dot, uid } from '../../kit/media.js';

export const INK = '#222222', OAK = '#B07A47', OAKD = '#8A5C31', OAKL = '#C28B55', BRASS = '#C9A13B', BRASSD = '#8F6F1B', CARD = '#F6EBCB';
export const RED = '#C0392B', BLUE = '#2C5DA0', GREY = '#C9CED6', PALE = '#DDE6F3', SLOT = '#4A301A', FOLD = '#E3C46A';
const MONO = "'Courier Prime','Courier New',monospace", HEAD = "'Libre Franklin',system-ui,sans-serif";

// ---------- helpers ----------
const T = (x, y, s, o = {}) => { const { size = 28, fill = INK, anchor = 'start', weight = 400, font = MONO, ls = 0 } = o; return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${ls}">${s}</text>`; };
const L = (x, y, s, o = {}) => T(x, y, s, { font: HEAD, weight: 700, anchor: 'middle', size: 28, ...o });   // a label in the heading face
const P = (d, c = INK, sw = 4, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const G = (x, y, inner, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${inner}</g>`;
const seg = (n, k, f0 = 0.04, f1 = 0.96) => [(k + f0) / n, (k + f1) / n];
const sub = (a, b, f0, f1) => [a + (b - a) * f0, a + (b - a) * f1];
const fadeIn = (g, a, b) => mv(g, a, b, { o: 0 }, {});
const fadeOut = (g, a, b) => mv(g, a, b, {}, { o: 0 });
// a step's content: it builds in its own window and (unless it is the last step) gives way to the next step's
const layer = (g, n, k) => { const i = k > 0 ? fadeIn(g, (k + 0.005) / n, (k + 0.08) / n) : g; return k < n - 1 ? fadeOut(i, (k + 1 + 0.01) / n, (k + 1 + 0.12) / n) : i; };

// ---------- the stage ----------
const CX = 40, CY0 = 50, CW = 640, CH = 350;            // the big card
const DRX = 748, DRW = 392;                             // the cabinet's slots
const y0Of = (k) => 60 + 228 * k;                       // top of drawer k's slot; its front starts 36 lower
const DRAWERS = ['THIS COMPUTER', 'SECOND DEVICE', 'FAR AWAY'];

function cabinetBack() {
  let s = box(734, 42, 420, 716, { fill: OAKD, stroke: INK, sw: 4, r: 16 });
  for (let k = 0; k < 3; k++) s += box(DRX, y0Of(k), DRW, 204, { fill: SLOT, r: 8 });
  return s;
}
function front(k, o = {}) {
  const y = y0Of(k) + 36, x = 758, w = 372, h = 168, cxm = x + w / 2;
  let s = box(x, y, w, h, { fill: OAK, stroke: INK, sw: 3.5, r: 10 }) + box(x + 12, y + 12, w - 24, h - 24, { fill: OAKL, stroke: OAKD, sw: 2.5, r: 6 });
  s += P(`M ${x + 24} ${y + 100} C ${x + 120} ${y + 90} ${x + 200} ${y + 112} ${x + w - 24} ${y + 98}`, OAKD, 1.8, ' opacity=".5"') + P(`M ${x + 24} ${y + 150} C ${x + 110} ${y + 142} ${x + 220} ${y + 156} ${x + w - 24} ${y + 146}`, OAKD, 1.8, ' opacity=".4"');
  s += box(cxm - 150, y + 20, 300, 62, { fill: BRASS, stroke: BRASSD, sw: 3, r: 5 }) + box(cxm - 140, y + 29, 280, 44, { fill: CARD, stroke: BRASSD, sw: 1.5, r: 3 });
  s += T(cxm, y + 61, DRAWERS[k], { size: 28, weight: 700, anchor: 'middle' });
  s += box(cxm - 62, y + 112, 124, 26, { fill: BRASS, stroke: BRASSD, sw: 3, r: 13 }) + P(`M ${cxm - 44} ${y + 120} H ${cxm + 44}`, '#F2DE9A', 3) + dot(cxm - 62, y + 125, 5, { fill: BRASSD }) + dot(cxm + 62, y + 125, 5, { fill: BRASSD });
  return s;
}
const cabinetFronts = () => [0, 1, 2].map((k) => front(k)).join('');
const tab = (k, label) => { const y = y0Of(k); return box(778, y + 6, 332, 84, { fill: CARD, stroke: INK, sw: 2.5, r: 6 }) + P(`M 778 ${y + 40} H 1110`, RED, 2) + T(796, y + 31, label, { size: 24, weight: 700 }); };
const ghostTab = (k) => { const y = y0Of(k); return box(778, y + 6, 332, 84, { fill: CARD, stroke: INK, sw: 2.5, r: 6, extra: ' stroke-dasharray="9 8" fill-opacity=".35"' }); };
const hlg = (n, k, idxs, col, S) => layer(idxs.map((i) => hilite(i, col, ...S(k, 0.1, 0.5))).join(''), n, k);
const risingTab = (k, label, a, b) => mv(tab(k, label), a, b, { y: 90 }, {});
const hilite = (k, col, a, b) => fadeIn(box(752, y0Of(k) + 30, 384, 180, { stroke: col, sw: 7, r: 14 }), a, b);

// the big card: shell, header (typed), ruled lines, hole
let CLIP = '';
function cardBase(title, a, b) {
  let s = box(CX, CY0, CW, CH, { fill: CARD, stroke: INK, sw: 3.5, r: 10 }) + P(`M ${CX} ${CY0 + 62} H ${CX + CW}`, RED, 3);
  for (let k = 0; k < 5; k++) s += P(`M ${CX + 14} ${CY0 + 104 + 44 * k} H ${CX + CW - 14}`, BLUE, 1.8, ' opacity=".55"');
  s += dot(CX + CW / 2, CY0 + CH - 36, 13, { fill: '#EEF0F2', stroke: INK, sw: 3 });
  s += cover(T(CX + 28, CY0 + 46, title, { size: 32, weight: 700 }), CX + 28, CY0 + 46, 32, 540, a, b);
  return s;
}
// typewriter: the text is there; a card-coloured cover slides off it to the right
function cover(textSvg, x, y, size, w, a, b) { return textSvg + mv(box(x - 8, y - size + 2, w + 16, size + 2, { fill: CARD }), a, b, {}, { x: w + 90 }); }
function rowsLayer(rows, a, b, n, k) {
  let s = '';
  rows.forEach((t, i) => { const [ra, rb] = sub(a, b, i / rows.length, (i + 1) / rows.length * 0.96), y = CY0 + 98 + 44 * i; s += cover(T(CX + 28, y, t, { size: 28 }), CX + 28, y, 28, 560, ra, rb); });
  return layer(s, n, k);
}
const cardClip = () => { const id = uid('cc'); return [`<clipPath id="${id}"><rect x="${CX}" y="${CY0}" width="${CW}" height="${CH}" rx="10"/></clipPath>`, id]; };
const dots = (a, b, w) => a + ' ' + '.'.repeat(Math.max(2, 21 - a.length - b.length - 2)) + ' ' + b;

// a rubber stamp (rotated outline, ink-coloured text) that thumps down
function stamp(cx, cy, txt, col, size, rot, a, b) {
  const w = txt.length * size * 0.62 + 30, h = size + 24;
  const g = `<g transform="translate(${cx} ${cy}) rotate(${rot})">${box(-w / 2, -h / 2, w, h, { stroke: col, sw: 4.5, r: 6 })}${box(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, { stroke: col, sw: 1.6, r: 3 })}${T(0, size * 0.36, txt, { size, fill: col, weight: 700, anchor: 'middle' })}</g>`;
  return mv(g, a, b, { s: 2, o: 0 }, {}, { origin: [cx, cy] });
}
// a small card (for flights between the card and a drawer)
const mini = (x, y, w = 240, h = 144) => box(x, y, w, h, { fill: CARD, stroke: INK, sw: 3, r: 8 }) + P(`M ${x} ${y + 32} H ${x + w}`, RED, 2.5) + [0, 1, 2].map((i) => P(`M ${x + 12} ${y + 62 + 28 * i} H ${x + w - 12}`, BLUE, 1.8)).join('') + dot(x + w / 2, y + h - 14, 6, { fill: '#EEF0F2', stroke: INK, sw: 2 });
function flight(k, a, b, rev = false) {
  const cx = 944, cy = y0Of(k) + 10, tx = CX + CW / 2 - cx, ty = CY0 + CH / 2 - cy, m = a + (b - a) * 0.62, m2 = a + (b - a) * 0.12;
  const card = mini(cx - 120, cy - 72);
  return rev ? mv(mv(card, a, m2, { o: 0 }, {}), m2, b, {}, { x: tx, y: ty, s: 2.6, o: 0 }) : mv(mv(card, a, m, { x: tx, y: ty, s: 2.6, o: 0 }, {}), m, b, {}, { o: 0 });
}

// ---------- icons (drawn at 0,0; wrap with G) ----------
const laptop = (w = 220) => { const h = w * 0.62; return box(0, 0, w, h, { fill: '#fff', stroke: INK, sw: 4, r: 10 }) + box(12, 12, w - 24, h - 24, { fill: PALE, r: 4 }) + box(-16, h, w + 32, 18, { fill: GREY, stroke: INK, sw: 4, r: 8 }); };
const monitor = (w = 220) => { const h = w * 0.62; return box(0, 0, w, h, { fill: '#fff', stroke: INK, sw: 4, r: 8 }) + box(12, 12, w - 24, h - 24, { fill: PALE, r: 3 }) + box(w / 2 - 12, h, 24, 30, { fill: GREY, stroke: INK, sw: 4 }) + box(w / 2 - 50, h + 28, 100, 14, { fill: GREY, stroke: INK, sw: 4, r: 6 }); };
const folder = (w = 90) => `<path d="M 0 14 V 8 Q 0 0 8 0 H ${w * 0.38} L ${w * 0.46} 14 Z" fill="${FOLD}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` + box(0, 14, w, w * 0.68, { fill: FOLD, stroke: INK, sw: 3.5, r: 7 });
const drive = (w = 240, h = 130) => box(0, 0, w, h, { fill: GREY, stroke: INK, sw: 4, r: 16 }) + box(18, 18, w - 36, 22, { fill: '#fff', stroke: INK, sw: 2.5, r: 5 }) + dot(w - 34, h - 30, 8, { fill: BLUE, stroke: INK, sw: 2 }) + P(`M 24 ${h - 30} H ${w - 80}`, INK, 3, ' opacity=".4"');
const cloud = (w = 230) => G(0, 0, `<path d="M 50 118 C 10 118 4 70 44 62 C 40 20 100 4 124 36 C 150 10 206 30 196 76 C 230 84 222 118 186 118 Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`, w / 230);
const house = (w = 190) => `<path d="M ${-10} 52 L ${w / 2} 4 L ${w + 10} 52" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + box(0, 52, w, w * 0.62, { fill: '#fff', stroke: INK, sw: 4 }) + box(w / 2 - 18, 52 + w * 0.62 - 54, 36, 54, { fill: OAK, stroke: INK, sw: 3 });
const fileIcon = (c = '#fff') => `<path d="M 0 0 H 50 L 76 26 V 100 H 0 Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + P('M 50 0 V 26 H 76', INK, 3.5) + P('M 14 50 H 60 M 14 66 H 60 M 14 82 H 44', INK, 3, ' opacity=".5"');
const check = (x, y, c = BLUE, sc = 1, sw = 7) => P(`M ${x - 16 * sc} ${y} L ${x - 4 * sc} ${y + 13 * sc} L ${x + 18 * sc} ${y - 14 * sc}`, c, sw);
const cross = (x, y, c = RED, sc = 1, sw = 7) => P(`M ${x - 16 * sc} ${y - 16 * sc} L ${x + 16 * sc} ${y + 16 * sc} M ${x + 16 * sc} ${y - 16 * sc} L ${x - 16 * sc} ${y + 16 * sc}`, c, sw);
const cable = (d, a, b) => drawOn(P(d, INK, 7) + '', a, b);
const arrowH = (x1, x2, y, c = INK, sw = 6) => P(`M ${x1} ${y} H ${x2}`, c, sw) + P(`M ${x2 - 16} ${y - 14} L ${x2} ${y} L ${x2 - 16} ${y + 14}`, c, sw);

// =====================================================================================================================
// HERO and FINALE: the catalogue with three cards in three drawers
// =====================================================================================================================
const HX = [60, 435, 810], HW = 330;                    // drawer columns
const HCARD = ['WORKING FILES', 'EXTERNAL DRIVE', 'CLOUD'];
function row3(state) {
  // state: { drop: (k) => [a,b] | null, stampA, restored }
  let s = box(40, 224, 1120, 520, { fill: OAKD, stroke: INK, sw: 4, r: 18 });
  for (let k = 0; k < 3; k++) s += box(HX[k] - 14, 244, HW + 28, 470, { fill: SLOT, r: 10 });
  for (let k = 0; k < 3; k++) {
    const x = HX[k];
    let card = box(x, 262, HW, 330, { fill: CARD, stroke: INK, sw: 3, r: 8 }) + P(`M ${x} ${322} H ${x + HW}`, RED, 2.5) + T(x + 22, 306, `COPY ${k + 1}`, { size: 30, weight: 700 }) + [0, 1, 2].map((i) => P(`M ${x + 12} ${366 + 40 * i} H ${x + HW - 12}`, BLUE, 1.8, ' opacity=".55"')).join('') + T(x + 22, 360, HCARD[k], { size: 26 });
    card = loop(card, 'bob', { delay: k * 0.6 });
    s += state.drop ? mv(card, ...state.drop(k), { y: -260 }, {}) : card;
  }
  for (let k = 0; k < 3; k++) {
    const x = HX[k], y = 458;
    let f = box(x - 4, y, HW + 8, 256, { fill: OAK, stroke: INK, sw: 3.5, r: 12 }) + box(x + 10, y + 14, HW - 12, 228, { fill: OAKL, stroke: OAKD, sw: 2.5, r: 8 });
    f += P(`M ${x + 24} ${y + 156} C ${x + 120} ${y + 146} ${x + 200} ${y + 168} ${x + HW - 20} ${y + 154}`, OAKD, 1.8, ' opacity=".5"');
    f += box(x + HW / 2 - 140, y + 34, 280, 64, { fill: BRASS, stroke: BRASSD, sw: 3, r: 5 }) + box(x + HW / 2 - 130, y + 43, 260, 46, { fill: CARD, stroke: BRASSD, sw: 1.5, r: 3 });
    f += T(x + HW / 2, y + 76, DRAWERS[k], { size: 28, weight: 700, anchor: 'middle' });
    f += box(x + HW / 2 - 56, y + 156, 112, 28, { fill: BRASS, stroke: BRASSD, sw: 3, r: 14 }) + P(`M ${x + HW / 2 - 38} ${y + 164} H ${x + HW / 2 + 38}`, '#F2DE9A', 3);
    s += f;
    if (state.stampA != null) s += stamp(x + HW / 2 + 70, y + 215, 'FILED', RED, 26, -7, state.stampA + k * 0.05, state.stampA + 0.12 + k * 0.05);
  }
  return s;
}
function numerals(a, b, y = 128) {
  // 3 · 2 · 1, as rubber stamps, over the cabinet
  const cols = [[220, '3'], [600, '2'], [980, '1']], lab = ['COPIES', 'KINDS OF STORAGE', 'ELSEWHERE'];
  return cols.map(([x, n], i) => { const [pa, pb] = sub(a, b, i * 0.25, 0.5 + i * 0.25); return mv(`<g>${box(x - 150, 28, 300, 178, { stroke: RED, sw: 4.5, r: 10 })}${T(x - 100, y + 28, n, { size: 130, fill: RED, weight: 700, anchor: 'middle' })}${L(x + 42, 98, lab[i].split(' ')[0], { size: 26, fill: RED, anchor: 'middle' })}${lab[i].split(' ').length > 1 ? L(x + 42, 130, lab[i].split(' ').slice(1).join(' '), { size: 26, fill: RED }) : ''}</g>`, pa, pb, { s: 1.5, o: 0 }, {}, { origin: [x, 117] }); }).join('');
}
export function hero() {
  const s = row3({}) + numerals(0, 0.001);
  return svg(1200, 800, s, 'A library card catalogue. Three rubber stamps across the top read 3 copies, 2 kinds of storage, 1 elsewhere. Below, three oak drawers with brass label holders: this computer, second device and far away. In each drawer stands an index card, copy 1, 2 and 3, with working files, external drive and cloud typed on them.');
}
export function finale() {
  let s = row3({ drop: (k) => [0.04 + k * 0.17, 0.3 + k * 0.17], stampA: 0.62 });
  s += stamp(600, 110, 'RESTORED', BLUE, 56, -4, 0.88, 0.98);
  return svg(1200, 800, s, 'The catalogue with all three index cards filed, one in each drawer: this computer, second device and far away. Each drawer carries a red FILED stamp, and a blue RESTORED stamp across the top shows the last restore test passed.');
}

// =====================================================================================================================
// GROUP 1: Understand 3-2-1 (4 steps: the rule; count the first copy; why each number; pick folders)
// =====================================================================================================================
export function understand() {
  const n = 4, S = (k, f0, f1) => seg(n, k, f0, f1);
  const [defs, id] = cardClip();
  let s = defs + cabinetBack();
  // drawers 2 and 3 are only empty slots so far; step 2 adds ghosts of the cards still to come
  const [g0, g1] = S(1, 0.05, 0.5);
  s += mv(ghostTab(1) + ghostTab(2), g0, g1, { y: 40, o: 0 }, {}) + cabinetFronts();
  s += hlg(n, 0, [0, 1, 2], BLUE, S) + hlg(n, 1, [0], BLUE, S) + hlg(n, 2, [1, 2], BLUE, S) + hlg(n, 3, [0], BLUE, S);
  s += `<g clip-path="url(#${id})">${cardBase('THE 3-2-1 RULE', ...S(0, 0.04, 0.3))}`;
  // typed rows of each step
  s += rowsLayer([dots('COPIES', '3'), dots('KINDS', '2'), dots('ELSEWHERE', '1')], ...S(0, 0.28, 0.9), n, 0);
  s += rowsLayer(['COPY 1: WORKING FILES', dots('STILL NEEDED', '2')], ...S(1, 0.05, 0.6), n, 1);
  const tiny = (a, b, inner) => mv(inner, a, b, { s: 0.3, o: 0 }, {}, { origin: 'center' });
  const t1 = G(112, 150, fileIcon('#fff'), 1.3) + cross(160, 190, RED, 1.8, 9);
  const t2 = G(286, 168, drive(150, 96)) + drawOn(P('M 330 168 L 350 200 L 326 222 L 356 264', RED, 7), ...S(2, 0.3, 0.8));
  const flame = `<path d="M 492 196 C 478 168 512 158 504 132 C 534 150 544 176 530 196 Z" fill="${RED}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  s += layer(tiny(...S(2, 0.05, 0.4), t1) + tiny(...S(2, 0.2, 0.55), t2) + tiny(...S(2, 0.35, 0.7), G(500, 178, house(110), 1) + flame), n, 2);
  s += rowsLayer(['CHECKLIST:', '[X] DOCUMENTS', '[X] PHOTOS', "[X] ONE-OFFS"], ...S(3, 0.05, 0.75), n, 3) + '</g>';
  // band 1: the numerals as stamps with a glyph each
  const nums = [[55, '3'], [265, '2'], [475, '1']];
  const glyph = [
    [0, 1, 2].map((i) => box(-62 + i * 30, 4 - i * 14, 52, 38, { fill: CARD, stroke: INK, sw: 2.5, r: 4 })).join(''),
    box(-62, -16, 62, 44, { fill: GREY, stroke: INK, sw: 3, r: 8 }) + box(14, -20, 36, 48, { fill: BLUE, stroke: INK, sw: 3, r: 4 }),
    G(-42, -48, house(84)),
  ];
  const l0 = nums.map(([x, nn], i) => { const [pa, pb] = S(0, 0.1 + i * 0.22, 0.45 + i * 0.22); return mv(`<g>${box(x, 468, 190, 270, { stroke: RED, sw: 4.5, r: 10 })}${T(x + 95, 600, nn, { size: 150, fill: RED, weight: 700, anchor: 'middle' })}${G(x + 95, 668, glyph[i], 1.15)}</g>`, pa, pb, { s: 1.4, o: 0 }, {}, { origin: [x + 95, 603] }); }).join('');
  // glyph x positions are drawn per column above; the first one is centred on its column
  s += layer(l0, n, 0);
  // band 2: card 1 counted, two ghosts still to come
  const cardsRow = [[70, true], [270, false], [470, false]].map(([x, solid], i) => {
    const c = solid ? box(x, 520, 170, 104, { fill: CARD, stroke: INK, sw: 3, r: 7 }) + P(`M ${x} 546 H ${x + 170}`, RED, 2) + [0, 1].map((j) => P(`M ${x + 10} ${576 + 24 * j} H ${x + 160}`, BLUE, 1.6, ' opacity=".6"')).join('') + drawOn(check(x + 85, 590, BLUE, 1.6, 10), ...S(1, 0.35, 0.65)) : box(x, 520, 170, 104, { stroke: INK, sw: 3, r: 7, extra: ' stroke-dasharray="9 8"' }) + T(x + 85, 590, '?', { size: 56, anchor: 'middle', fill: '#8A8F98', weight: 700 });
    const [pa, pb] = S(1, 0.05 + i * 0.12, 0.4 + i * 0.12);
    return mv(c, pa, pb, { y: 40, o: 0 }, {});
  }).join('');
  const brace = P('M 270 656 Q 270 676 290 676 H 620 Q 640 676 640 656', RED, 4);
  s += layer(cardsRow + drawOn(brace, ...S(1, 0.45, 0.8)) + mv(L(455, 726, '2 MORE', { size: 34, fill: RED }), ...S(1, 0.55, 0.9), { o: 0 }, {}), n, 1);
  // band 3: why each number matters
  const pic = (cx, inner, label, i) => mv(G(cx, 590, inner, 0.95) + L(cx, 752, label, { size: 30 }), ...S(2, 0.05 + i * 0.12, 0.5 + i * 0.12), { y: 30, o: 0 }, {});
  const p1 = [-96, -27, 42].map((x) => box(x, -52, 54, 80, { fill: CARD, stroke: INK, sw: 2.5, r: 4 })).join('') + cross(0, -12, RED, 1.3, 7) + check(-69, 58, BLUE, 1.1, 7) + check(69, 58, BLUE, 1.1, 7);
  const p2 = G(-104, -50, drive(124, 80)) + cross(-42, -10, RED, 1.2, 7) + box(52, -58, 48, 68, { fill: BLUE, stroke: INK, sw: 3, r: 4 }) + check(76, 58, BLUE, 1.1, 7);
  const p3 = G(-98, -44, house(116)) + `<path d="M -92 -14 C -108 -42 -78 -52 -84 -76 C -58 -56 -52 -34 -66 -14 Z" fill="${RED}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` + box(58, -26, 44, 60, { fill: BRASS, stroke: BRASSD, sw: 3, r: 4 }) + check(80, 58, BLUE, 1.1, 7);
  s += layer(pic(142, p1, 'COPIES', 0) + pic(368, p2, 'KINDS', 1) + pic(590, p3, 'PLACES', 2), n, 2);
  // band 4: the folders that matter
  const fol = (x, i) => { const [pa, pb] = S(3, 0.05 + i * 0.14, 0.45 + i * 0.14); const inside = [P(`M ${x + 30} 620 H ${x + 96} M ${x + 30} 640 H ${x + 96} M ${x + 30} 660 H ${x + 70}`, INK, 3.5), P(`M ${x + 24} 664 L ${x + 52} 624 L ${x + 72} 648 L ${x + 86} 632 L ${x + 110} 664 Z`, INK, 3.5, ` fill="${BLUE}" fill-opacity=".35"`) + dot(x + 100, 616, 9, { fill: BRASS, stroke: INK, sw: 2.5 }), P(`M ${x + 68} 610 L ${x + 79} 636 L ${x + 106} 638 L ${x + 85} 656 L ${x + 92} 682 L ${x + 68} 668 L ${x + 44} 682 L ${x + 51} 656 L ${x + 30} 638 L ${x + 57} 636 Z`, RED, 3.5, ` fill="${RED}" fill-opacity=".25"`)][i]; return mv(G(x, 550, '') + `<g transform="translate(${x} 550) scale(2)">${folder(70)}</g>` + inside, pa, pb, { y: 40, o: 0 }, {}); };
  const ring = P('M 56 540 C 120 480 560 470 640 520 C 690 580 650 740 560 746 C 380 756 120 752 62 730 C 30 680 34 580 56 540 Z', BLUE, 4, ' stroke-dasharray="14 10"');
  s += layer(fol(70, 0) + fol(270, 1) + fol(470, 2) + drawOn(ring, ...S(3, 0.5, 0.95)), n, 3);
  return svg(1200, 800, s, 'The 3-2-1 rule on a card catalogue. A typed index card lists copies, kinds and elsewhere, with 3, 2 and 1 stamped beneath it; the first drawer, this computer, is highlighted as copy one with two empty cards still to file; three small pictures show why each number matters: a spare card survives a lost one, a different kind of storage survives a failed drive, and a drawer in another place survives a house fire; the last picture is three folders (documents, photos, a star for one-offs) ringed as the ones to keep.');
}

// =====================================================================================================================
// GROUP 2: Copy one: on your computer (2 steps: it is copy one; not a backup by itself)
// =====================================================================================================================
export function copyOne() {
  const n = 2, S = (k, f0, f1) => seg(n, k, f0, f1);
  const [defs, id] = cardClip();
  let s = defs + cabinetBack();
  s += risingTab(0, 'COPY 1', ...S(0, 0.6, 0.98)) + mv(ghostTab(1) + ghostTab(2), ...S(1, 0.05, 0.5), { y: 40, o: 0 }, {}) + cabinetFronts() + hlg(n, 0, [0], BLUE, S) + hlg(n, 1, [0], RED, S);
  s += `<g clip-path="url(#${id})">${cardBase('COPY 1 OF 3', ...S(0, 0.04, 0.3))}`;
  s += rowsLayer(['WHERE: THIS COMPUTER', 'FOLDERS: TIDY'], ...S(0, 0.28, 0.7), n, 0) + rowsLayer(['ALONE: NOT A BACKUP'], ...S(1, 0.05, 0.5), n, 1) + '</g>';
  s += stamp(566, 238, 'FILED', RED, 36, -9, ...S(0, 0.72, 0.92)) + stamp(570, 335, 'ONLY ONE', RED, 28, -6, ...S(1, 0.45, 0.7));
  s += flight(0, ...S(0, 0.45, 0.97));
  // the band: a laptop with its three chosen folders; then it dies and takes them with it
  const lap = G(130, 450, laptop(430));
  const folders = [0, 1, 2].map((i) => G(168 + i * 128, 520, folder(104))).join('');
  const dark = fadeIn(box(142, 462, 406, 242, { fill: INK, r: 4, extra: ' fill-opacity=".78"' }), ...S(1, 0.1, 0.5));
  const crack = drawOn(P('M 330 462 L 362 540 L 318 590 L 384 654 L 352 704', RED, 7), ...S(1, 0.2, 0.6));
  s += mv(lap + mv(folders, ...S(1, 0.1, 0.5), {}, { o: 0.3 }) + dark + crack, ...S(0, 0.1, 0.5), { y: 50, o: 0 }, {});
  s += fadeIn(L(345, 775, 'IT DIES TOO', { size: 36, fill: RED }), ...S(1, 0.4, 0.8));
  return svg(1200, 800, s, 'Copy one. A typed index card reads copy 1 of 3, working files on this computer, folders tidy, with a red FILED stamp; a copy of the card slides into the first drawer. Below, a laptop shows its three chosen folders; then the screen goes dark and cracked and the folders fade, labelled it dies too, while a red ONLY ONE stamp lands on the card and two empty ghost cards show what is still missing from the other drawers.');
}

// =====================================================================================================================
// GROUP 3: Copy two: a second device (4 steps: plug in a drive; Time Machine; File History; automatic)
// =====================================================================================================================
export function copyTwo() {
  const n = 4, S = (k, f0, f1) => seg(n, k, f0, f1);
  const [defs, id] = cardClip();
  let s = defs + cabinetBack();
  s += tab(0, 'COPY 1') + risingTab(1, 'COPY 2', ...S(3, 0.6, 0.98)) + mv(ghostTab(2), ...S(0, 0.2, 0.6), { y: 40, o: 0 }, {}) + cabinetFronts() + [0, 1, 2, 3].map((k) => hlg(n, k, [1], BLUE, S)).join('');
  s += `<g clip-path="url(#${id})">${cardBase('COPY 2 OF 3', ...S(0, 0.04, 0.3))}`;
  s += rowsLayer(['WHERE: SECOND DEVICE', 'DRIVE: EXTERNAL', 'ROOM: TO SPARE'], ...S(0, 0.28, 0.85), n, 0);
  s += rowsLayer(['MAC: TIME MACHINE', 'DRIVE: CHOSEN'], ...S(1, 0.05, 0.6), n, 1);
  s += rowsLayer(['WINDOWS: FILE HISTORY', 'DRIVE: CHOSEN'], ...S(2, 0.05, 0.6), n, 2);
  s += rowsLayer(['SETTING: AUTOMATIC'], ...S(3, 0.05, 0.5), n, 3) + '</g>';
  s += stamp(566, 238, 'FILED', RED, 36, -9, ...S(3, 0.5, 0.75)) + flight(1, ...S(3, 0.45, 0.97));
  // band 1: plug the drive in; more room than the files; the set-up prompt
  const lap = G(50, 500, laptop(260));
  const dr = G(380, 590, drive(290, 150));
  const bar = box(404, 690, 242, 26, { fill: '#fff', stroke: INK, sw: 3, r: 7 }) + mv(box(406, 692, 76, 22, { fill: BLUE, r: 5 }), ...S(0, 0.5, 0.9), { sx: 0.1, o: 1 }, {}, { origin: [406, 703] });
  const prompt = box(330, 452, 330, 76, { fill: '#fff', stroke: INK, sw: 3.5, r: 12 }) + T(495, 484, 'SET UP FOR', { size: 26, anchor: 'middle' }) + T(495, 515, 'BACKUPS?', { size: 26, anchor: 'middle', weight: 700 }) + P('M 500 528 L 515 568 L 535 528', INK, 3.5, ' fill="#fff"');
  const l1 = mv(lap, ...S(0, 0.05, 0.4), { x: -80, o: 0 }, {}) + mv(dr + bar, ...S(0, 0.1, 0.5), { x: 90, o: 0 }, {}) + cable('M 326 640 C 350 640 350 665 380 665', ...S(0, 0.4, 0.7)) + mv(prompt, ...S(0, 0.6, 0.9), { y: 20, o: 0 }, {}) + fadeIn(L(525, 775, 'ROOM TO SPARE', { size: 30 }), ...S(0, 0.55, 0.95));
  s += layer(l1, n, 0);
  // band 2: Mac: the drive, then Time Machine's three kinds of copy
  const lap2 = G(40, 520, laptop(210)), dr2 = G(300, 566, drive(170, 100));
  const chips = ['HOURLY', 'DAILY', 'WEEKLY'].map((t, i) => { const [pa, pb] = S(1, 0.25 + i * 0.2, 0.6 + i * 0.2); return mv(box(510, 470 + i * 96, 192, 76, { fill: '#fff', stroke: BLUE, sw: 4, r: 10 }) + dot(550, 508 + i * 96, 20, { stroke: BLUE, sw: 4 }) + P(`M 550 ${494 + i * 96} V ${508 + i * 96} L 562 ${516 + i * 96}`, BLUE, 4) + T(584, 518 + i * 96, t, { size: 26, fill: BLUE, weight: 700, font: HEAD }), pa, pb, { x: -50, o: 0 }, {}); }).join('');
  s += layer(mv(lap2 + dr2, ...S(1, 0.04, 0.35), { y: 30, o: 0 }, {}) + drawOn(arrowH(262, 296, 620, INK, 6), ...S(1, 0.3, 0.5)) + drawOn(arrowH(474, 504, 600, BLUE, 6), ...S(1, 0.4, 0.55)) + chips, n, 1);
  // band 3: Windows: a desktop, the drive and a regular schedule
  const mon = G(40, 500, monitor(210)), dr3 = G(300, 566, drive(170, 100));
  const cal = (x, y) => box(x, y, 196, 220, { fill: '#fff', stroke: BLUE, sw: 4, r: 10 }) + box(x, y, 196, 50, { fill: BLUE, r: 10 }) + [0, 1, 2, 3, 4, 5].map((i) => box(x + 22 + (i % 3) * 54, y + 80 + Math.floor(i / 3) * 62, 38, 40, { fill: i === 1 || i === 4 ? BLUE : 'none', stroke: BLUE, sw: 2.5, r: 5 })).join('') + P(`M ${x + 40} ${y - 12} V ${y + 16} M ${x + 156} ${y - 12} V ${y + 16}`, INK, 6);
  const rep = dot(676, 500, 38, { fill: '#fff', stroke: BLUE, sw: 5 }) + P('M 692 512 A 20 20 0 1 1 696 490', BLUE, 6) + P('M 702 474 L 696 492 L 678 488', BLUE, 6);
  s += layer(mv(mon + dr3, ...S(2, 0.04, 0.35), { y: 30, o: 0 }, {}) + drawOn(arrowH(256, 296, 620, INK, 6), ...S(2, 0.3, 0.5)) + drawOn(arrowH(470, 478, 600, BLUE, 6), ...S(2, 0.4, 0.55)) + mv(cal(480, 490), ...S(2, 0.35, 0.75), { y: 40, o: 0 }, {}) + drawOn(rep, ...S(2, 0.6, 0.95)) + fadeIn(L(480, 775, 'REGULAR SCHEDULE', { size: 30, fill: BLUE }), ...S(2, 0.6, 0.95)), n, 2);
  // band 4: automatic: a switch flips on, the "remember" note is crossed out
  const sw = box(50, 520, 380, 180, { fill: GREY, stroke: INK, sw: 5, r: 90 }) + mv(box(50, 520, 380, 180, { fill: BLUE, r: 90 }), ...S(3, 0.1, 0.5), { o: 0 }, {}) + mv(dot(140, 610, 66, { fill: '#fff', stroke: INK, sw: 5 }), ...S(3, 0.1, 0.5), {}, { x: 200 });
  const note = box(480, 500, 200, 160, { fill: '#F3E9A8', stroke: INK, sw: 3, r: 4 }) + T(580, 566, 'REMEMBER', { size: 26, anchor: 'middle' }) + T(580, 606, 'TO BACK UP', { size: 26, anchor: 'middle' });
  s += layer(sw + fadeIn(L(240, 775, 'AUTOMATIC', { size: 40 }), ...S(3, 0.4, 0.8)) + mv(note, ...S(3, 0.05, 0.3), { y: -20, o: 0 }, {}) + fadeIn(dot(684, 506, 34, { fill: '#fff', stroke: RED, sw: 5 }) + cross(684, 506, RED, 0.9, 7), ...S(3, 0.4, 0.7)), n, 3);
  return svg(1200, 800, s, 'Copy two, a second device. A typed card reads copy 2 of 3, second device; its lines type in one by one. Below: a laptop plugged by a cable into an external drive with room to spare and a set-up prompt; then a Mac sending files to a drive that makes hourly, daily and weekly copies; then a desktop and drive with a regular calendar schedule; finally a switch flipped to automatic with a remember-to-back-up note crossed out. A copy of the card is filed in the second drawer with a red FILED stamp.');
}

// =====================================================================================================================
// GROUP 4: Copy three: somewhere else (3 steps: a cloud service; the first upload; automatic uploads)
// =====================================================================================================================
export function copyThree() {
  const n = 3, S = (k, f0, f1) => seg(n, k, f0, f1);
  const [defs, id] = cardClip();
  let s = defs + cabinetBack();
  s += tab(0, 'COPY 1') + tab(1, 'COPY 2') + risingTab(2, 'COPY 3', ...S(2, 0.6, 0.98)) + cabinetFronts();
  s += `<g clip-path="url(#${id})">${cardBase('COPY 3 OF 3', ...S(0, 0.04, 0.3))}`;
  s += rowsLayer(['WHERE: FAR AWAY', 'SERVICE: CLOUD'], ...S(0, 0.28, 0.7), n, 0) + rowsLayer(['FOLDERS: CHOSEN', 'UPLOAD: FIRST RUN', 'LEAVE: ON, CONNECTED'], ...S(1, 0.05, 0.75), n, 1) + rowsLayer(['UPLOADS: AUTOMATIC'], ...S(2, 0.05, 0.5), n, 2) + '</g>';
  s += stamp(566, 238, 'FILED', RED, 36, -9, ...S(2, 0.5, 0.75)) + flight(2, ...S(2, 0.45, 0.97));
  // the band: HOME on the left (a house with the laptop), the cloud far away on the right, a dashed wall between
  const home = G(40, 470, house(270)) + G(86, 572, laptop(178));
  const wall = P('M 360 440 V 760', INK, 4, ' stroke-dasharray="12 10"');
  const cl = G(410, 470, cloud(270));
  const link = P('M 300 560 C 350 500 400 500 470 540', BLUE, 5, ' stroke-dasharray="11 9"');
  const base = home + wall + cl;
  s += [0, 1, 2].map((k) => hlg(n, k, [2], RED, S)).join('');
  s += layer(mv(home, ...S(0, 0.02, 0.5), { x: -260, o: 0 }, {}) + mv(cl, ...S(0, 0.05, 0.55), { x: 260, s: 0.3, o: 0 }, {}) + mv(wall, ...S(0, 0.3, 0.7), { o: 0 }, {}) + mv(box(40, 722, 650, 22, { fill: OAK, stroke: INK, sw: 3, r: 6 }), ...S(0, 0.05, 0.6), { sx: 0.05, o: 0 }, {}, { origin: [40, 733] }) + drawOn(link, ...S(0, 0.45, 0.8)) + fadeIn(L(175, 775, 'HOME', { size: 30 }) + L(545, 775, 'ELSEWHERE', { size: 30 }), ...S(0, 0.5, 0.95)), n, 0);
  const arc = (i, a, b) => mv(G(488 + i * 54, 540 - (i % 2) * 24, folder(54)), a, b, { x: -210 - i * 54, y: 30 + (i % 2) * 24, s: 1.4, o: 0 }, {});
  const fs = [0, 1, 2].map((i) => arc(i, ...S(1, 0.1 + i * 0.22, 0.6 + i * 0.22))).join('');
  const prog = box(420, 706, 250, 28, { fill: '#fff', stroke: INK, sw: 3.5, r: 9 }) + mv(box(422, 708, 246, 24, { fill: BLUE, r: 6 }), ...S(1, 0.2, 0.9), { sx: 0.06, o: 1 }, {}, { origin: [422, 720] });
  const plug = P('M 118 740 V 716 M 150 740 V 716', INK, 7) + box(104, 740, 62, 28, { fill: GREY, stroke: INK, sw: 3.5, r: 6 });
  const cid = uid('cl');
  const rise = `<clipPath id="${cid}"><path transform="translate(410 470) scale(${270 / 230})" d="M 50 118 C 10 118 4 70 44 62 C 40 20 100 4 124 36 C 150 10 206 30 196 76 C 230 84 222 118 186 118 Z"/></clipPath><g clip-path="url(#${cid})">${mv(box(400, 460, 290, 160, { fill: PALE }), ...S(1, 0.2, 0.9), { y: 150 }, {})}</g>`;
  s += layer(base + rise + fs + prog + fadeIn(L(545, 764, 'TAKES DAYS', { size: 30, fill: BLUE }), ...S(1, 0.3, 0.8)) + fadeIn(plug, ...S(1, 0.1, 0.5)) + fadeIn(L(180, 770, 'LEAVE IT ON', { size: 30, anchor: 'start' }), ...S(1, 0.1, 0.5)), n, 1);
  const nf = mv(G(268, 520, fileIcon(FOLD), 0.8), ...S(2, 0.04, 0.3), { s: 0.2, o: 0 }, {});
  const fly = mv(G(268, 520, fileIcon(FOLD), 0.8), ...S(2, 0.3, 0.95), {}, { x: 230, y: -20, s: 0.6, o: 0 });
  const arrived = mv(G(526, 512, fileIcon(FOLD), 0.42), ...S(2, 0.85, 1), { s: 0.2, o: 0 }, {});
  s += layer(base + drawOn(link, 0, 0.001) + nf + fly + arrived + fadeIn(L(545, 775, 'NEW FILES FOLLOW', { size: 30, fill: BLUE }), ...S(2, 0.5, 0.95)), n, 2);
  return svg(1200, 800, s, 'Copy three, somewhere else. A typed card reads copy 3 of 3, far away, cloud. Below, a house with a laptop at home on the left, a dashed wall, and a cloud on the right labelled elsewhere; then three folders travel to the cloud while a bar fills and a plug marks leave it on; then a new file appears and follows by itself into the cloud. A copy of the card is filed in the third drawer, far away, with a red FILED stamp.');
}

// =====================================================================================================================
// GROUP 5: Check it works (2 steps: delete a file and restore it from each copy; a repeat reminder)
// =====================================================================================================================
export function checkIt() {
  const n = 2, S = (k, f0, f1) => seg(n, k, f0, f1);
  const [defs, id] = cardClip();
  let s = defs + cabinetBack() + tab(0, 'COPY 1') + tab(1, 'COPY 2') + tab(2, 'COPY 3') + cabinetFronts() + hlg(n, 0, [1, 2], BLUE, S) + hlg(n, 1, [0, 1, 2], BLUE, S);
  s += `<g clip-path="url(#${id})">${cardBase('THE RESTORE TEST', ...S(0, 0.04, 0.3))}`;
  s += rowsLayer(['TEST FILE: DELETED', 'BACK FROM THE DRIVE', 'BACK FROM THE CLOUD'], ...S(0, 0.28, 0.9), n, 0) + rowsLayer(['CALENDAR: REPEATING', 'NEXT LOOK: LATER'], ...S(1, 0.05, 0.55), n, 1) + '</g>';
  s += stamp(566, 252, 'RESTORED', BLUE, 28, -7, ...S(0, 0.8, 0.98));
  s += flight(1, ...S(0, 0.45, 0.8), true) + flight(2, ...S(0, 0.55, 0.95), true);
  // band 1: a file is deleted, then comes back from the drive and from the cloud
  const fileAt = (x, y, sc, c = '#fff') => G(x, y, fileIcon(c), sc);
  const drv = G(40, 540, drive(190, 108)) + L(135, 700, 'DRIVE', { size: 30 }), cld = G(470, 510, cloud(210)) + L(575, 700, 'CLOUD', { size: 30 });
  const lost = mv(fileAt(298, 500, 1.9), ...S(0, 0.05, 0.3), {}, { o: 0 }) + fadeIn(G(298, 500, `<path d="M 0 0 H 50 L 76 26 V 100 H 0 Z" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="9 8"/>`, 1.9), ...S(0, 0.05, 0.3)) + drawOn(cross(370, 580, RED, 2.4, 10), ...S(0, 0.15, 0.4));
  const back = mv(fileAt(298, 500, 1.9, FOLD) + check(452, 660, BLUE, 1.8, 11), ...S(0, 0.6, 0.95), { s: 0.4, o: 0 }, {});
  const inDrv = G(100, 556, fileIcon(FOLD), 0.5), inCld = G(548, 540, fileIcon(FOLD), 0.42);
  const aL = mv(G(118, 580, fileIcon(FOLD), 0.7), ...S(0, 0.4, 0.8), {}, { x: 190, y: -40, s: 1.6, o: 0 }) + drawOn(arrowH(236, 286, 640, BLUE, 7), ...S(0, 0.4, 0.65));
  const aR = mv(G(520, 560, fileIcon(FOLD), 0.7), ...S(0, 0.5, 0.9), {}, { x: -200, y: -50, s: 1.6, o: 0 }) + drawOn(P('M 462 640 H 446', BLUE, 7) + P('M 460 624 L 444 640 L 460 656', BLUE, 7), ...S(0, 0.5, 0.7));
  const out = mv(G(300, 520, fileIcon(FOLD), 1.0), ...S(0, 0.0, 0.3), {}, { x: 0, y: 0, o: 0 });
  const panel = mv(box(40, 470, 650, 280, { fill: PALE }), ...S(0, 0.02, 0.5), { sx: 0.1, o: 0 }, {}, { origin: [365, 610] });
  s += layer(panel + mv(drv, ...S(0, 0.02, 0.4), { x: -240, o: 0 }, {}) + mv(cld, ...S(0, 0.02, 0.4), { x: 240, o: 0 }, {}) + inDrv + inCld + lost + aL + aR + back, n, 0);
  // band 2: a repeating calendar reminder, and two things to check
  const cal = box(50, 500, 250, 250, { fill: '#fff', stroke: BLUE, sw: 4, r: 12 }) + box(50, 500, 250, 58, { fill: BLUE, r: 12 }) + P('M 100 480 V 520 M 250 480 V 520', INK, 7) + [0, 1, 2, 3, 4, 5].map((i) => box(76 + (i % 3) * 70, 588 + Math.floor(i / 3) * 74, 50, 52, { fill: i === 4 ? BLUE : 'none', stroke: BLUE, sw: 2.5, r: 6 })).join('');
  const rep = dot(290, 740, 46, { fill: '#fff', stroke: BLUE, sw: 5 }) + P('M 310 750 A 26 26 0 1 1 316 724', BLUE, 6) + P('M 322 704 L 316 726 L 296 722', BLUE, 6);
  const line = (y, t, i) => { const [pa, pb] = S(1, 0.4 + i * 0.25, 0.7 + i * 0.25); return fadeIn(box(370, y, 40, 40, { stroke: INK, sw: 3, r: 7 }) + L(428, y + 31, t, { size: 28, anchor: 'start' }), pa, pb) + drawOn(check(390, y + 22, BLUE, 1.1, 9), pa + 0.05, pb); };
  s += mv(cal + drawOn(rep, ...S(1, 0.2, 0.55)), ...S(1, 0.05, 0.35), { y: 40, o: 0 }, {}) + line(560, 'DRIVE CONNECTED', 0) + line(650, 'CLOUD UP TO DATE', 1);
  return svg(1200, 800, s, 'The restore test. A typed card reads the restore test: delete one file, restore from the drive, restore from the cloud, with a blue RESTORED stamp; copies of the cards come back out of the second and third drawers. Below, a file is crossed out and comes back from the drive and from the cloud; then a calendar with a repeat arrow and two ticks, drive connected and cloud up to date.');
}

export const focus = () => null;
export { T, P, L };
