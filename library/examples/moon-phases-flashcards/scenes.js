// Phases of the Moon as FLASHCARDS, in the base piece's look (cyanotype sun prints: Prussian blue grounds with white and
// pale-blue shapes, one warm pane only for the Sun). Each card has a FRONT picture on deep blue (the print, exposed) and a BACK
// picture on pale blue paper (the same print, positive) that builds as the card turns. The helpers (orbit diagram, Moon discs,
// the live disc that runs through the phases) are the base piece's, imported unchanged; the card-sized grounds and the card
// pictures are drawn here. All pictures are 760 x 640.
import { mv, drawOn, loop, svg } from '../../kit/scene.js';
import { uid, defs, path, box, dot, txt } from '../../kit/media.js';
import * as B from '../moon-phases/scenes.js';

export { B };
export const { T, K, pos, moonMark, phaseDisc, view, diagram } = B;
const W = 760, H = 640, HEAD = "'Cormorant Garamond',Georgia,serif";
const f1 = (v) => +(+v).toFixed(1);
const ART = 'A cyanotype print. ';
const lab = (x, y, t, k, o = {}) => txt(x, y, t, { size: 28, font: HEAD, fill: k.ink, weight: 600, extra: ' font-style="italic"', ...o });
const circP = (x, y, r) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`;
const star = (x, y, s, k) => path(`M${x - s} ${y}H${x + s}M${x} ${y - s}V${y + s}`, { stroke: k.soft, sw: 2.6 });
const sunDot = (x, y, r, k) => dot(x, y, r, { fill: T.gold }) + dot(x, y, r * 0.62, { fill: T.goldD, extra: ' opacity=".5"' }) + dot(x, y, r, { stroke: k.deep ? '#F8E6B0' : T.blue, sw: 2.4 });
const earthBall = (k, x, y, r) => dot(x, y, r, { fill: k.body }) + path(`M${f1(x)} ${f1(y - r)}A${f1(r)} ${f1(r)} 0 0 0 ${f1(x)} ${f1(y + r)}Z`, { fill: k.lit }) + dot(x, y, r, { stroke: k.line, sw: 3 });

// the card-sized ground: the print's blue, uneven, with a brush-marked frame that draws on
function gnd(k, seed = 3) {
  const m = uid('cm'), r = uid('cr'), [cr, cg, cb] = (k.deep ? '1 1 1' : '0.12 0.31 0.55').split(' ');
  const fl = defs(
    `<filter id="${m}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".010 .015" numOctaves="3" seed="${seed}"/><feColorMatrix values="0 0 0 0 ${cr} 0 0 0 0 ${cg} 0 0 0 0 ${cb} .42 0 0 0 -.135"/></filter>`,
    `<filter id="${r}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03 .05" numOctaves="2" seed="${seed + 5}"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter>`);
  const frame = `<g filter="url(#${r})">${drawOn(path(`M20 20H${W - 20}V${H - 20}H20Z`, { stroke: k.ink, sw: 6, extra: ' opacity=".5"' }) + path(`M34 34H${W - 34}V${H - 34}H34Z`, { stroke: k.ink, sw: 2.2, extra: ' opacity=".6"' }), 0, 0.2)}</g>`;
  return fl + box(0, 0, W, H, { fill: k.bg }) + mv(`<rect width="${W}" height="${H}" fill="#fff" filter="url(#${m})"/>`, 0, 0.2, { o: 0 }, {}) + frame;
}
const card = (k, seed, inner, alt) => svg(W, H, gnd(k, seed) + inner, ART + alt);
const ARROW = (x, y, dir, k, sw = 4.5) => path(`M${x - dir * 18} ${y - 12}L${x} ${y}L${x - dir * 18} ${y + 12}`, { stroke: k.ink, sw });
// an arrow that runs round a circle from the top, clockwise, almost all the way
function lapArc(cx, cy, ra, frac, color, sw) {
  const a1 = -Math.PI / 2, a2 = a1 - Math.PI * 2 * frac, P = (t) => `${f1(cx + ra * Math.cos(t))} ${f1(cy + ra * Math.sin(t))}`, E = [cx + ra * Math.cos(a2), cy + ra * Math.sin(a2)];
  const tx = Math.sin(a2), ty = -Math.cos(a2), nx = -ty, ny = tx;
  return path(`M${P(a1)}A${ra} ${ra} 0 1 0 ${P(a1 - Math.PI)}A${ra} ${ra} 0 ${frac > 0.5 ? 0 : 1} 0 ${P(a2)}`, { stroke: color, sw })
    + path(`M${f1(E[0] - tx * 22 + nx * 13)} ${f1(E[1] - ty * 22 + ny * 13)}L${f1(E[0] + tx * 4)} ${f1(E[1] + ty * 4)}L${f1(E[0] - tx * 22 - nx * 13)} ${f1(E[1] - ty * 22 - ny * 13)}`, { stroke: color, sw });
}
const stars = (k, pts, a = 0.1) => pts.map(([x, y, s], n) => mv(star(x, y, s, k), a + n * 0.04, a + 0.2 + n * 0.04, { s: 0.2, o: 0 }, {}, { origin: [x, y] })).join('');
const STARS = [[92, 104, 11], [660, 96, 8], [118, 540, 9], [650, 552, 12], [70, 330, 7], [704, 300, 8]];

// ===== phase cards =====
// front: the Moon as we see it from Earth, big, in a halo
export function fPhase(i, seed) {
  const k = K(true), cx = 380, cy = 300, r = 185;
  const halo = loop(dot(cx, cy, r + 26, { stroke: k.soft, sw: 2.4, extra: ' opacity=".6"' }), 'pulse', { origin: [cx, cy], dur: 3.4 });
  return card(k, seed, stars(k, STARS)
    + drawOn(path(circP(cx, cy, r + 54), { stroke: k.soft, sw: 2, extra: ' opacity=".4"' }), 0.1, 0.5)
    + mv(halo, 0.2, 0.45, { s: 0.7, o: 0 }, {}, { origin: [cx, cy] })
    + mv(phaseDisc(k, cx, cy, r, i, 5), 0.3, 0.7, { s: 0.55, o: 0 }, {}, { origin: [cx, cy] })
    + mv(lab(cx, 570, 'From Earth', k, { size: 38 }), 0.6, 0.8, { o: 0, y: 10 }, {}),
  'The Moon as we see it from Earth, a large disc in a halo of pale rings, showing one phase.');
}
// back: the orbit seen from above with this Moon marked, and the same Moon as a disc
export function bPhase(i, seed) {
  const k = K(false), d = { cx: 395, cy: 345, R: 168 }, [mx, my] = pos(d.cx, d.cy, d.R, i), mm = 16;
  const sight = path(`M${f1(d.cx + (mx - d.cx) / d.R * (d.R * 0.2 + 8))} ${f1(d.cy + (my - d.cy) / d.R * (d.R * 0.2 + 8))}L${f1(mx - (mx - d.cx) / d.R * (mm * 1.7 + 6))} ${f1(my - (my - d.cy) / d.R * (mm * 1.7 + 6))}`, { stroke: k.ink, sw: 2.6, extra: ' stroke-dasharray="3 8"' });
  const ring = loop(dot(mx, my, mm * 2.1, { stroke: k.ink, sw: 3 }), 'pulse', { origin: [mx, my], dur: 2.4 });
  return card(k, seed, diagram(k, { ...d, stations: 'all', big: [i], nums: [i], mm, earthLabel: false })
    + mv(ring, 0.42, 0.58, { s: 0.3, o: 0 }, {}, { origin: [mx, my] }) + mv(sight, 0.5, 0.66, { o: 0 }, {})
    + view(k, 640, 128, 66, i, 0.5),
  `The orbit seen from above, with the Moon at station ${i + 1} of eight marked and a dotted sight line to it from Earth; top right, the same Moon as a disc, the way we see it.`);
}

// ===== cycle cards =====
const ticks = (cx, cy, RR) => { let tk = ''; for (let j = 0; j < 59; j++) { const t = j / 59 * Math.PI * 2 - Math.PI / 2, whole = j % 2 === 0, r0 = RR - (whole ? 24 : 12); tk += `M${f1(cx + r0 * Math.cos(t))} ${f1(cy + r0 * Math.sin(t))}L${f1(cx + RR * Math.cos(t))} ${f1(cy + RR * Math.sin(t))}`; } return tk; };
export function fCycle1(seed) {
  const k = K(true), cx = 380, cy = 330, RR = 190;
  const glint = `<g class="orb" style="transform-box:view-box;transform-origin:${cx}px ${cy}px">${dot(cx, cy - RR + 12, 12, { fill: k.lit, stroke: k.line, sw: 2 })}</g>`;
  return card(k, seed, stars(k, STARS.slice(0, 4)) + drawOn(path(ticks(cx, cy, RR), { stroke: k.ink, sw: 3 }), 0.1, 0.6)
    + mv(glint, 0.5, 0.65, { o: 0 }, {}) + view(k, cx, cy, 88, 0, 0.3, { live: true }),
  'A ring of day marks with a bright dot running round it, and a Moon disc in the middle going through its phases.');
}
export function bCycle1(seed) {
  const k = K(false), cx = 380, cy = 340, RR = 186, ra = RR - 40;
  const arc = lapArc(cx, cy, ra, 0.985, k.body, 8);
  const glint = `<g class="orb" style="transform-box:view-box;transform-origin:${cx}px ${cy}px">${dot(cx, cy - RR + 12, 12, { fill: k.lit, stroke: k.line, sw: 2.5 })}</g>`;
  const newM = (x) => dot(x, 96, 16, { fill: k.body }) + dot(x, 96, 16, { stroke: k.line, sw: 3 });
  return card(k, seed, drawOn(path(ticks(cx, cy, RR), { stroke: k.ink, sw: 3 }), 0.08, 0.5) + drawOn(arc, 0.3, 0.7)
    + mv(glint, 0.55, 0.7, { o: 0 }, {}) + view(k, cx, cy - 8, 78, 0, 0.3, { live: true })
    + mv(txt(cx, cy + 112, '29.5 days', { size: 44, font: HEAD, fill: k.ink, weight: 700, extra: ' font-style="italic"' }), 0.55, 0.72, { o: 0, y: 8 }, {})
    + mv(newM(cx), 0.45, 0.6, { s: 0.3, o: 0 }, {}, { origin: [cx, 96] })
    + mv(lab(cx + 34, 106, 'from one new Moon to the next', k, { anchor: 'start', size: 28 }), 0.66, 0.82, { o: 0, x: -10 }, {}),
  'A ring of 29 whole-day marks and a half-day mark, 29.5 in all, with an arrow running once round it from a new Moon at the top; a disc in the middle goes through the phases, labelled 29.5 days.');
}
export function fCycle2(seed) {
  const k = K(true), cx = 380, cy = 330, R = 185, [mx, my] = pos(cx, cy, R, 6);
  const lap = lapArc(cx, cy, R, 0.93, k.lit, 7);
  const sx = 96, sy = cy;
  return card(k, seed, stars(k, STARS.slice(0, 3))
    + mv(sunDot(sx, sy, 38, k), 0.05, 0.25, { s: 0.3, o: 0 }, {}, { origin: [sx, sy] })
    + drawOn(path(circP(cx, cy, R), { stroke: k.soft, sw: 3 }), 0.1, 0.45) + mv(earthBall(k, cx, cy, 38), 0.2, 0.4, { s: 0.3, o: 0 }, {}, { origin: [cx, cy] })
    + mv(moonMark(k, mx, my, 22, 3), 0.35, 0.5, { s: 0.2, o: 0 }, {}, { origin: [mx, my] }) + drawOn(lap, 0.45, 0.8)
    + mv(txt(cx, cy + 86, '27.3 days', { size: 44, font: HEAD, fill: k.ink, weight: 700, extra: ' font-style="italic"' }), 0.7, 0.88, { o: 0, y: 8 }, {}),
  'The Moon’s orbit round Earth, a bright arrow circling it once, labelled 27.3 days, with the Sun to the left.');
}
export function bCycle2(seed) {
  const k = K(false), sx = 108, sy = 340, e1 = [430, 472], e2 = [430, 170], D = 132;
  const toSun = (p) => { const L = Math.hypot(sx - p[0], sy - p[1]); return [(sx - p[0]) / L, (sy - p[1]) / L]; };
  const u1 = toSun(e1), u2 = toSun(e2), m1 = [e1[0] + u1[0] * D, e1[1] + u1[1] * D], m2 = [e2[0] + u1[0] * D, e2[1] + u1[1] * D], m3 = [e2[0] + u2[0] * D, e2[1] + u2[1] * D];
  const eb = (p, g) => `<g opacity="${g ? 0.55 : 1}">${dot(p[0], p[1], 20, { fill: k.body })}${dot(p[0], p[1], 20, { stroke: k.line, sw: 3 })}</g>`;
  const lines = path(`M${sx + 46} ${sy + 8}L${e1[0] - 26} ${e1[1] - 6}M${sx + 46} ${sy - 8}L${e2[0] - 26} ${e2[1] + 6}`, { stroke: k.ink, sw: 2.2, extra: ' opacity=".45"' });
  const travel = path(`M${e1[0]} ${e1[1] - 34}L${e2[0]} ${e2[1] + 46}M${e2[0] - 11} ${e2[1] + 62}L${e2[0]} ${e2[1] + 46}L${e2[0] + 11} ${e2[1] + 62}`, { stroke: k.ink, sw: 3.6 });
  const catchup = path(`M${f1(m2[0] - 6)} ${f1(m2[1] + 30)}L${f1(m3[0] - 6)} ${f1(m3[1] - 30)}M${f1(m3[0] - 17)} ${f1(m3[1] - 44)}L${f1(m3[0] - 6)} ${f1(m3[1] - 30)}L${f1(m3[0] + 8)} ${f1(m3[1] - 44)}`, { stroke: k.body, sw: 4 });
  const dash = path(`M${e2[0] - 26} ${e2[1] + 2}L${f1(m2[0] + 20)} ${f1(m2[1])}`, { stroke: k.soft, sw: 2.6, extra: ' stroke-dasharray="3 8"' });
  return card(k, seed, mv(sunDot(sx, sy, 46, k) + lines, 0.05, 0.25, { o: 0 }, {})
    + mv(eb(e1) + eb(e2, true) + travel, 0.2, 0.42, { o: 0 }, {})
    + mv(moonMark(k, m1[0], m1[1], 15, 2.4) + `<g opacity=".5">${moonMark(k, m2[0], m2[1], 15, 2.4)}</g>` + moonMark(k, m3[0], m3[1], 15, 2.4) + dash, 0.38, 0.6, { o: 0, s: 0.4 }, {})
    + mv(catchup, 0.55, 0.75, { o: 0 }, {})
    + mv(lab(e1[0] + 46, 330, 'Earth moves on', k, { anchor: 'start', size: 32 }), 0.45, 0.62, { o: 0 }, {})
    + mv(lab(m2[0] - 6, 84, 'About 2 days more', k, { size: 32 }), 0.75, 0.92, { o: 0, y: 8 }, {}),
  'Left, the Sun. Earth shown at two places along its own path, with the Moon back where it started but not yet at the same angle to the Sun, and an arrow for the extra two days or so it needs to catch up.');
}

// ===== waxing and waning =====
export function fWax1(seed) {
  const k = K(true), cx = 380, cy = 280;
  const two = path(`M150 530H610`, { stroke: k.ink, sw: 4 }) + path(`M176 514L150 530L176 546M584 514L610 530L584 546`, { stroke: k.ink, sw: 4 });
  return card(k, seed, stars(k, STARS.slice(0, 4)) + mv(dot(cx, cy, 190, { stroke: k.soft, sw: 2.4, extra: ' opacity=".5"' }), 0.1, 0.4, { s: 0.6, o: 0 }, {}, { origin: [cx, cy] })
    + mv(phaseDisc(k, cx, cy, 150, 2, 5), 0.25, 0.65, { s: 0.55, o: 0 }, {}, { origin: [cx, cy] }) + drawOn(two, 0.55, 0.9),
  'A Moon disc, half lit, with a long arrow beneath it pointing both ways.');
}
export function bWax1(seed) {
  const k = K(false), xs = [140, 300, 460, 620];
  let s = '';
  [[1, 2, 3, 4, 200, 'Waxing: growing', 98], [4, 5, 6, 7, 450, 'Waning: shrinking', 348]].forEach(([a, b, c, d, y, nm, ly], r) => {
    [a, b, c, d].forEach((i, n) => { s += view(k, xs[n], y, 54, i, 0.12 + r * 0.32 + n * 0.07); });
    s += mv(lab(380, ly, nm, k, { size: 34, weight: 700 }), 0.1 + r * 0.32, 0.28 + r * 0.32, { o: 0, y: -8 }, {});
    const ay = y + 100;
    s += drawOn(path(`M130 ${ay}H620`, { stroke: k.ink, sw: 4 }) + path(`M600 ${ay - 12}L624 ${ay}L600 ${ay + 12}`, { stroke: k.ink, sw: 4 }), 0.3 + r * 0.32, 0.5 + r * 0.32);
  });
  return card(k, seed, s, 'Two rows of four Moon discs. The top row goes from a thin crescent to the full disc, lit on the right and growing, labelled Waxing. The bottom row goes from the full disc to a thin crescent, shrinking, labelled Waning. An arrow runs under each row.');
}
export function fWax2(seed) {
  const k = K(true), cx = 330, cy = 300, r = 165;
  const pt = path(`M640 300H${cx + r + 26}M${cx + r + 52} 286L${cx + r + 26} 300L${cx + r + 52} 314`, { stroke: k.lit, sw: 5 });
  return card(k, seed, stars(k, STARS.slice(0, 4)) + mv(dot(cx, cy, r + 26, { stroke: k.soft, sw: 2.4, extra: ' opacity=".5"' }), 0.1, 0.4, { s: 0.6, o: 0 }, {}, { origin: [cx, cy] })
    + mv(phaseDisc(k, cx, cy, r, 3, 5), 0.25, 0.65, { s: 0.55, o: 0 }, {}, { origin: [cx, cy] })
    + drawOn(pt, 0.6, 0.85) + mv(lab(600, 360, 'Right side', k, { size: 30 }), 0.78, 0.95, { o: 0, y: 8 }, {}),
  'A Moon disc, lit mostly on its right side, with an arrow pointing at the right side, labelled Right side.');
}
export function bWax2(seed) {
  const k = K(false), y = 250, r = 104;
  const south = path('M110 568H192M130 552L110 568L130 584M650 568H568M630 552L650 568L630 584', { stroke: k.ink, sw: 3.6 });
  return card(k, seed, view(k, 210, y, r, 3, 0.1) + view(k, 550, y, r, 5, 0.3)
    + mv(lab(210, 420, 'Right side lit', k, { size: 31, weight: 700 }) + lab(210, 458, 'Waxing: getting brighter', k, { size: 26 }), 0.25, 0.42, { o: 0, y: 8 }, {})
    + mv(lab(550, 420, 'Right side dark', k, { size: 31, weight: 700 }) + lab(550, 458, 'Waning', k, { size: 26 }), 0.45, 0.62, { o: 0, y: 8 }, {})
    + drawOn(south, 0.68, 0.84) + mv(lab(380, 576, 'Southern Hemisphere: swapped', k, { size: 28 }), 0.78, 0.94, { o: 0, y: 8 }, {}),
  'Two Moon discs. The left one is lit on its right side, labelled Right side lit, waxing, getting brighter. The right one is lit on its left, so its right side is dark, labelled waning. Along the bottom, arrows pointing outwards, labelled Southern Hemisphere: swapped.');
}

// ===== not Earth's shadow =====
const cone = (x, y, r, L, tip, k, fill) => path(`M${x} ${y - r}L${x + L} ${y - tip}L${x + L} ${y + tip}L${x} ${y + r}Z`, { fill });
export function fShadow(seed) {
  const k = K(true), ex = 150, ey = 320;
  return card(k, seed, stars(k, STARS.slice(0, 3))
    + mv(sunDot(70, ey - 120, 30, k), 0.05, 0.2, { s: 0.3, o: 0 }, {}, { origin: [70, ey - 120] })
    + mv(cone(ex, ey, 58, 330, 14, k, '#0F2F5C') + path(`M${ex} ${ey - 58}L${ex + 330} ${ey - 14}M${ex} ${ey + 58}L${ex + 330} ${ey + 14}`, { stroke: k.ink, sw: 2.4, extra: ' stroke-dasharray="3 9"' }), 0.2, 0.5, { o: 0, x: -20 }, {})
    + mv(earthBall(k, ex, ey, 58), 0.15, 0.4, { s: 0.3, o: 0 }, {}, { origin: [ex, ey] })
    + mv(phaseDisc(k, 590, ey, 92, 2, 4), 0.45, 0.75, { s: 0.5, o: 0 }, {}, { origin: [590, ey] })
    + drawOn(path(`M${ex + 346} ${ey}H${590 - 112}`, { stroke: k.ink, sw: 3, extra: ' opacity=".7"' }), 0.7, 0.9),
  'Earth on the left with a long dark shadow trailing away from the Sun, and on the right a Moon disc, half lit, with a line from the shadow towards it.');
}
export function bShadow(seed) {
  const k = K(false), sy = 170, ex = 330;
  const eclipse = path(`M${70 + 40} ${sy}H${ex - 40}`, { stroke: k.ink, sw: 2.4, extra: ' stroke-dasharray="3 8" opacity=".7"' })
    + cone(ex, sy, 34, 380, 11, k, k.faint) + sunDot(70, sy, 32, k) + earthBall(k, ex, sy, 34)
    + dot(610, sy, 20, { fill: T.deep }) + dot(610, sy, 20, { stroke: k.line, sw: 3 });
  const cross = path(`M520 395L640 495M640 395L520 495`, { stroke: k.ink, sw: 13 });
  return card(k, seed, mv(eclipse, 0.05, 0.35, { o: 0, x: 20 }, {}) + mv(lab(480, 252, 'Lunar eclipse', k, { size: 36, weight: 700 }), 0.3, 0.45, { o: 0 }, {})
    + view(k, 190, 450, 100, 2, 0.35) + mv(lab(190, 590, 'A phase', k, { size: 36, weight: 700 }), 0.55, 0.7, { o: 0 }, {})
    + mv(earthBall(k, 445, 445, 30) + cone(445, 445, 30, 260, 9, k, k.faint), 0.5, 0.65, { o: 0, x: 20 }, {}) + mv(cross, 0.65, 0.8, { s: 0.4, o: 0 }, {})
    + mv(lab(570, 566, 'Not Earth’s shadow', k, { size: 32 }), 0.78, 0.92, { o: 0 }, {}),
  'Top: the rare real thing, a lunar eclipse, with Sun, Earth and Moon in a line and the Moon inside Earth’s long shadow. Bottom left: an ordinary phase, a Moon half lit. Bottom right: Earth’s shadow crossed out with a big X, labelled Not Earth’s shadow.');
}
