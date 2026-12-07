// Phases of the Moon, a storybook worked as cyanotype sun prints: Prussian-blue grounds with white and pale-blue shapes,
// as if laid on paper and exposed (uneven blue, soft brush-marked borders). One warm pane only: the Sun, in pale gold.
// The one device on every page: the ORBIT DIAGRAM seen from above (Sunlight from the left, Earth in the middle, the Moon
// at eight stations, each with its Sun-facing half lit) beside "what we see from Earth" (the same Moon as a disc).
// Station i sits at (cx - R cos(45i), cy + R sin(45i)): 0 new (Sun side), 2 first quarter (below Earth), 4 full (far side),
// 6 third quarter (above). That is the Moon's real direction of travel seen from above, and from Earth the lit side of a
// waxing Moon is the right-hand side (Northern Hemisphere), as the document says.
// Loops (all CSS, in piece.js extraCss): `orb`/`unorb` glide the travelling Moon round the orbit while its lit half keeps
// facing the Sun; `lvR/lvL/lvD/lvE` morph the live disc through the phases in step with it (24 s a lap).
import { mv, drawOn, loop, svg } from '../../kit/scene.js';
import { uid, defs, path, box, dot, txt } from '../../kit/media.js';

export const T = { blue: '#1F4E8C', pale: '#CFE3F5', white: '#F4F9FF', deep: '#16365F', gold: '#F3D27A', goldD: '#E2B957' };
const HEAD = "'Cormorant Garamond',Georgia,serif";
const f1 = (v) => +(+v).toFixed(1);
export const LAP = 24;   // seconds for one lap of the live Moon

// colours for a deep-blue page or a pale-blue page
export const K = (deep) => deep
  ? { deep, bg: T.blue, ink: T.pale, lit: T.white, body: '#17407A', line: T.pale, soft: '#8DB3DE', faint: '#5C8AC2' }
  : { deep, bg: T.pale, ink: T.blue, lit: '#FFFFFF', body: T.blue, line: T.blue, soft: '#4F7FBB', faint: '#9DBDE0' };

const circ = (x, y, r) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`;
const lab = (x, y, t, k, o = {}) => txt(x, y, t, { size: 27, font: HEAD, fill: k.ink, weight: 600, extra: ' font-style="italic"', ...o });
export const pos = (cx, cy, R, i) => [cx - R * Math.cos(i * Math.PI / 4), cy + R * Math.sin(i * Math.PI / 4)];

// ---------- the ground the print is made on ----------
export function ground(k, seed = 3, a = 0, b = 0.3) {
  const m = uid('cm'), r = uid('cr'), col = k.deep ? '1 1 1' : '0.12 0.31 0.55';
  const [cr, cg, cb] = col.split(' ');
  const fl = defs(
    `<filter id="${m}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".010 .015" numOctaves="3" seed="${seed}"/><feColorMatrix values="0 0 0 0 ${cr} 0 0 0 0 ${cg} 0 0 0 0 ${cb} .42 0 0 0 -.135"/></filter>`,
    `<filter id="${r}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03 .05" numOctaves="2" seed="${seed + 5}"/><feDisplacementMap in="SourceGraphic" scale="11"/></filter>`);
  const frame = `<g filter="url(#${r})">${drawOn(path('M30 30H1170V770H30Z', { stroke: k.ink, sw: 7, extra: ' opacity=".5"' }) + path('M46 46H1154V754H46Z', { stroke: k.ink, sw: 2.2, extra: ' opacity=".6"' }), a, b + 0.1)}</g>`;
  return fl + box(0, 0, 1200, 800, { fill: k.bg }) + mv(`<rect width="1200" height="800" fill="#fff" filter="url(#${m})"/>`, a, b, { o: 0 }, {}) + frame;
}

// ---------- moons ----------
// a small Moon on the orbit: dark ball, left (Sun-facing) half lit
export const moonMark = (k, x, y, m, w = 2.4) =>
  `<g>${dot(x, y, m, { fill: k.body })}${path(`M${f1(x)} ${f1(y - m)}A${f1(m)} ${f1(m)} 0 0 0 ${f1(x)} ${f1(y + m)}Z`, { fill: k.lit })}${dot(x, y, m, { stroke: k.line, sw: w })}</g>`;
// the Moon as we see it from Earth at phase index i (0 new .. 4 full .. 7 waning crescent)
export function phaseDisc(k, x, y, r, i, sw = 3) {
  const al = (((i % 8) + 8) % 8) * 45, waxing = al <= 180, a2 = waxing ? al : 360 - al, c = Math.cos(a2 * Math.PI / 180), rx = Math.abs(c) * r;
  let lit = '';
  if (a2 > 0.1) lit = path(a2 >= 179.9 ? circ(0, 0, r) : `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${f1(rx)} ${r} 0 0 ${c > 0 ? 0 : 1} 0 ${-r}Z`, { fill: k.lit });
  return `<g transform="translate(${f1(x)} ${f1(y)})${waxing ? '' : ' scale(-1 1)'}">${dot(0, 0, r, { fill: k.body })}${lit}${dot(0, 0, r, { stroke: k.line, sw })}</g>`;
}
// the same disc, live: it runs through every phase in LAP seconds, starting at phase s0 (0..8). At rest it shows s0.
export function liveDisc(k, x, y, r, s0, sw = 3) {
  const al = (s0 % 8) * 45, c = Math.cos(al * Math.PI / 180), dk = al < 90 || al > 270 ? Math.abs(c) : 0, lt = al > 90 && al < 270 ? Math.abs(c) : 0;
  const half = (side) => path(`M0 ${-r}A${r} ${r} 0 0 ${side} 0 ${r}Z`, { fill: k.lit });
  const el = (cls, col, v) => `<ellipse class="${cls}" cx="0" cy="0" rx="${r}" ry="${r}" fill="${col}" style="transform:scaleX(${f1(v * 1000) / 1000})"/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)})" style="--dl:${f1(-s0 / 8 * LAP)}s">${dot(0, 0, r, { fill: k.body })}`
    + `<g class="lvR" style="opacity:${al < 180 ? 1 : 0}">${half(1)}</g><g class="lvL" style="opacity:${al < 180 ? 0 : 1}">${half(0)}</g>`
    + el('lvE', k.lit, lt) + el('lvD', k.body, dk) + dot(0, 0, r, { stroke: k.line, sw }) + `</g>`;
}
// a view of the Moon from Earth with its caption, exposed in between a and b
export function view(k, x, y, r, i, a, o = {}) {
  const { live = false, label = '', num = '', ls = 27 } = o;
  const d = live ? liveDisc(k, x, y, r, i) : phaseDisc(k, x, y, r, i);
  const halo = dot(x, y, r + 11, { stroke: k.soft, sw: 2, extra: ' opacity=".55"' });
  let s = mv(halo + d, a, a + 0.22, { s: 0.55, o: 0 }, {}, { origin: [x, y] });
  if (label) s += mv(lab(x, y + r + 12 + ls, label, k, { size: ls }), a + 0.18, a + 0.34, { o: 0, y: 8 }, {});
  if (num) s += mv(txt(x, y + r + 12 + ls, num, { size: ls + 4, font: HEAD, fill: k.ink, weight: 700 }), a + 0.18, a + 0.34, { o: 0, y: 8 }, {});
  return s;
}

// ---------- the orbit diagram ----------
export function diagram(k, o) {
  const { cx, cy, R, a = 0.05, stations = 'all', big = [], nums = [], earthLabel = false, sunLabel = false, mm = R * 0.1, rays = true, sunGap = 0.78 } = o;
  const sr = R * 0.27, sx = cx - R - Math.round(R * sunGap), er = R * 0.2;
  let s = '';
  if (rays) {
    const ys = [-0.78, -0.39, 0, 0.39, 0.78].map((v) => cy + v * R);
    s += drawOn(ys.map((y) => path(`M${f1(sx + sr + 12)} ${f1(y)}H${f1(cx + R + 48)}`, { stroke: k.ink, sw: 2, extra: ' opacity=".26"' })).join('')
      + ys.map((y) => path(`M${f1(cx - R - 40)} ${f1(y - 9)}L${f1(cx - R - 28)} ${f1(y)}L${f1(cx - R - 40)} ${f1(y + 9)}`, { stroke: k.ink, sw: 3, extra: ' opacity=".7"' })).join(''), a + 0.04, a + 0.3);
  }
  // the Sun, the one warm pane
  const sun = dot(sx, cy, sr, { fill: T.gold }) + dot(sx, cy, sr * 0.62, { fill: T.goldD, extra: ' opacity=".5"' }) + dot(sx, cy, sr, { stroke: k.deep ? '#F8E6B0' : T.blue, sw: 2.4 });
  s += mv(sun, a, a + 0.2, { s: 0.3, o: 0 }, {}, { origin: [sx, cy] });
  if (sunLabel) s += mv(lab(70, cy - 0.78 * R - 30, 'Sunlight', k, { anchor: 'start' }), a + 0.3, a + 0.45, { o: 0 }, {});
  s += drawOn(path(circ(cx, cy, R), { stroke: k.soft, sw: 3 }), a + 0.1, a + 0.42);
  // Earth: lit on the Sun side
  const earth = dot(cx, cy, er, { fill: k.body }) + path(`M${f1(cx)} ${f1(cy - er)}A${f1(er)} ${f1(er)} 0 0 0 ${f1(cx)} ${f1(cy + er)}Z`, { fill: k.lit }) + dot(cx, cy, er, { stroke: k.line, sw: 3 });
  s += mv(earth, a + 0.14, a + 0.34, { s: 0.3, o: 0 }, {}, { origin: [cx, cy] });
  if (earthLabel) s += mv(lab(cx, cy + er + 32, 'Earth', k), a + 0.3, a + 0.45, { o: 0 }, {});
  const idx = stations === 'all' ? [0, 1, 2, 3, 4, 5, 6, 7] : stations;
  idx.forEach((i, n) => {
    const [x, y] = pos(cx, cy, R, i), isBig = big.includes(i), m = isBig ? mm * 1.5 : mm * 0.9;
    s += mv(`<g${isBig ? '' : ' opacity=".8"'}>${moonMark(k, x, y, m, isBig ? 3 : 2)}</g>`, a + 0.28 + n * 0.035, a + 0.46 + n * 0.035, { s: 0.2, o: 0 }, {}, { origin: [x, y] });
    if (nums.includes(i)) {
      const ox = (x - cx) / R, oy = (y - cy) / R, nx = i === 0 ? x - 4 : x + ox * (m + 30), ny = i === 0 ? y - m - 16 : y + oy * (m + 30) + 10;
      s += mv(txt(nx, ny, String(i + 1), { size: 30, font: HEAD, fill: k.ink, weight: 700 }), a + 0.4 + n * 0.035, a + 0.55 + n * 0.035, { o: 0 }, {});
    }
  });
  return s;
}
// the travelling Moon: glides round the orbit (CSS lap), its Sun-facing half always toward the Sun; a sight line from Earth
export function traveler(k, o) {
  const { cx, cy, R, s0 = 0, a = 0.05, mm = R * 0.1, sight = true } = o;
  const [mx, my] = pos(cx, cy, R, s0), er = R * 0.2;
  const line = sight ? path(`M${f1(cx + (mx - cx) / R * (er + 8))} ${f1(cy + (my - cy) / R * (er + 8))}L${f1(mx - (mx - cx) / R * (mm * 1.6 + 6))} ${f1(my - (my - cy) / R * (mm * 1.6 + 6))}`, { stroke: k.ink, sw: 2.4, extra: ' stroke-dasharray="3 8"' }) : '';
  return mv(`<g class="orb" style="transform-box:view-box;transform-origin:${f1(cx)}px ${f1(cy)}px">${line}<g class="unorb" style="transform-box:view-box;transform-origin:${f1(mx)}px ${f1(my)}px">${dot(mx, my, mm * 1.9, { stroke: k.soft, sw: 2, extra: ' opacity=".6"' })}${moonMark(k, mx, my, mm * 1.5, 3)}</g></g>`, a + 0.3, a + 0.5, { s: 0.3, o: 0 }, {}, { origin: [mx, my] });
}
// a small bright dot that runs round the orbit (for pages where the Moons stand still)
export function glint(k, d, s0) {
  const [x, y] = pos(d.cx, d.cy, d.R, s0);
  return mv(`<g class="orb" style="transform-box:view-box;transform-origin:${d.cx}px ${d.cy}px">${dot(x, y, 7, { fill: k.lit, stroke: k.line, sw: 2 })}</g>`, 0.6, 0.75, { o: 0 }, {});
}
const page = (k, inner, alt, seed) => svg(1200, 800, ground(k, seed) + inner, alt);
const ART = 'A cyanotype print. ';

// ===== 1. title: the whole device at once =====
export function cover() {
  const k = K(true), d = { cx: 300, cy: 440, R: 170 };
  return page(k, diagram(k, { ...d, sunLabel: true, earthLabel: true }) + traveler(k, { ...d, s0: 2 })
    + view(k, 900, 372, 78, 2, 0.45, { live: true, label: 'From Earth' }),
  ART + 'Seen from above: sunlight comes from the left, the Moon circles Earth in the middle, and one Moon glides round the orbit. Beside it, a disc shows what we see from Earth, changing shape as the Moon goes round.', 3);
}

// ===== 2. no light of its own: sunlight bounces off the Moon toward Earth =====
export function nolight() {
  const k = K(false), d = { cx: 330, cy: 430, R: 205 }, [mx, my] = pos(d.cx, d.cy, d.R, 2), er = d.R * 0.2;
  const bounce = path(`M${f1(mx - 4)} ${f1(my - 34)}L${f1(d.cx)} ${f1(d.cy + er + 44)}`, { stroke: k.ink, sw: 5, extra: ' stroke-dasharray="14 10" class="flow"' })
    + path(`M${f1(d.cx - 12)} ${f1(d.cy + er + 62)}L${f1(d.cx)} ${f1(d.cy + er + 44)}L${f1(d.cx + 12)} ${f1(d.cy + er + 62)}`, { stroke: k.ink, sw: 4.5 });
  return page(k, diagram(k, { ...d, stations: [2], big: [2], sunLabel: true, earthLabel: true }) + mv(bounce, 0.55, 0.75, { o: 0 }, {})
    + mv(lab(mx + 60, my + 20, 'Reflected sunlight', k, { anchor: 'start' }), 0.7, 0.85, { o: 0 }, {})
    + view(k, 900, 170, 96, 2, 0.5, { label: 'From Earth' }),
  ART + 'The Moon sits below Earth; sunlight from the left lights its near half and a dashed line carries that reflected light up to Earth. Beside it, the Moon as seen from Earth is half lit.', 5);
}

// ===== 3. the Sun always lights half: all eight Moons, each half lit =====
export function half() {
  const k = K(true), d = { cx: 330, cy: 410, R: 205 };
  const st = [0, 1, 2, 3, 4, 5, 7];
  const space = dot(900, 210, 100, { fill: k.body }) + path('M900 110A100 100 0 0 0 900 310Z', { fill: k.lit }) + dot(900, 210, 100, { stroke: k.line, sw: 3.5 });
  return page(k, diagram(k, { ...d, stations: st, big: st, mm: 19, earthLabel: true }) + traveler(k, { ...d, s0: 6, mm: 19, sight: false })
    + mv(space, 0.45, 0.7, { s: 0.5, o: 0 }, {}, { origin: [900, 210] })
    + mv(lab(780, 222, 'Day side', k, { anchor: 'end' }), 0.65, 0.8, { o: 0 }, {})
    + mv(lab(1022, 222, 'Night side', k, { anchor: 'start' }), 0.65, 0.8, { o: 0 }, {})
    + view(k, 1090, 585, 52, 6, 0.6, { live: true, label: 'From Earth' }),
  ART + 'Eight Moons around Earth, every one with the half facing the Sun lit and the far half dark. Top right, one Moon enlarged: its Sun side bright (day side), the other dark (night side). A small disc below shows what we see from Earth as one Moon travels the orbit.', 7);
}

// ===== 4. what changes is how much of the lit half we see: live, with a sight line =====
export function sliver() {
  const k = K(false), d = { cx: 310, cy: 430, R: 200 };
  return page(k, diagram(k, { ...d, earthLabel: true, mm: 17 }) + traveler(k, { ...d, s0: 1, mm: 17 })
    + view(k, 880, 200, 110, 1, 0.45, { live: true, label: 'From Earth' }),
  ART + 'The orbit seen from above with one Moon gliding round; a dotted sight line runs from Earth to it, turning as it goes. Beside it, a big disc changes from a sliver to a half to the whole lit face and back, showing the same lit half from shifting angles.', 11);
}

// ===== 5 and 6. the eight phases, four to a page: numbered stations, numbered views =====
function phases(first, deep, seed) {
  const k = K(deep), d = { cx: 285, cy: 470, R: 182 }, set = [first, first + 1, first + 2, first + 3];
  let s = diagram(k, { ...d, stations: 'all', big: set, nums: set, mm: 17 });
  set.forEach((i, n) => { s += view(k, 640 + n * 150, 150, 54, i, 0.5 + n * 0.06, { num: String(i + 1), ls: 27 }); });
  s += glint(k, d, first);
  return page(k, s, ART + `The orbit with the Moon at eight stations. Stations ${first + 1} to ${first + 4} are numbered and drawn larger; above them, four discs show the Moon as we see it from Earth at each: ${['new, a thin crescent, half lit, mostly lit', 'full, mostly lit, half lit, a thin crescent'][first / 4]}.`, seed);
}
export const phases1 = () => phases(0, true, 13);
export const phases2 = () => phases(4, false, 17);

// ===== 7. the cycle: a ring of 29.5 day-marks, and why 27.3 is not enough =====
export function cycle() {
  const k = K(true), cx = 290, cy = 420, RR = 205;
  // 59 half-day marks: 29 whole days (long marks) and one half-day (a short mark at the end); 29.5 in all
  let tk = '';
  for (let j = 0; j < 59; j++) {
    const t = j / 59 * Math.PI * 2 - Math.PI / 2, whole = j % 2 === 0, r0 = RR - (whole ? 24 : 12), r1 = RR;
    tk += `M${f1(cx + r0 * Math.cos(t))} ${f1(cy + r0 * Math.sin(t))}L${f1(cx + r1 * Math.cos(t))} ${f1(cy + r1 * Math.sin(t))}`;
  }
  const ticks = drawOn(path(tk, { stroke: k.ink, sw: 3 }), 0.08, 0.5);
  // the 27.3-day lap as a bright arc, the "extra two days" as a dotted gap
  const f = 27.3 / 29.5, a1 = -Math.PI / 2, a2 = a1 + f * Math.PI * 2, ra = RR - 40;
  const P = (t) => `${f1(cx + ra * Math.cos(t))} ${f1(cy + ra * Math.sin(t))}`;
  const arc = path(`M${P(a1)}A${ra} ${ra} 0 1 1 ${P(a2)}`, { stroke: k.lit, sw: 9 });
  const gap = path(`M${P(a2)}A${ra} ${ra} 0 0 1 ${P(a1 + Math.PI * 2)}`, { stroke: k.soft, sw: 9, extra: ' stroke-dasharray="3 12"' });
  const glint = `<g class="orb" style="transform-box:view-box;transform-origin:${cx}px ${cy}px">${dot(cx, cy - RR + 12, 12, { fill: k.lit, stroke: k.line, sw: 2 })}</g>`;
  const centre = view(k, cx, cy, 82, 0, 0.35, { live: true });
  const centreLab = mv(txt(cx, cy + 82 + 52, '29.5 days', { size: 34, font: HEAD, fill: k.ink, weight: 700, extra: ' font-style="italic"' }), 0.5, 0.65, { o: 0 }, {});
  // Earth moving along: Sun on the left, Earth at two places on its own path, the Moon back where it was but not yet at the Sun angle
  const sx = 640, sy = 205, e1 = [960, 110], e2 = [960, 300], D = 112;
  const toSun = (p) => { const L = Math.hypot(sx - p[0], sy - p[1]); return [(sx - p[0]) / L, (sy - p[1]) / L]; };
  const u1 = toSun(e1), u2 = toSun(e2);
  const m1 = [e1[0] + u1[0] * D, e1[1] + u1[1] * D], m2 = [e2[0] + u1[0] * D, e2[1] + u1[1] * D], m3 = [e2[0] + u2[0] * D, e2[1] + u2[1] * D];
  const earthDot = (p, ghost) => `<g opacity="${ghost ? 0.6 : 1}">${dot(p[0], p[1], 16, { fill: k.body })}${dot(p[0], p[1], 16, { stroke: k.line, sw: 2.5 })}</g>`;
  const sunB = dot(sx, sy, 32, { fill: T.gold }) + dot(sx, sy, 32, { stroke: '#F8E6B0', sw: 2 });
  const lines = path(`M${f1(sx + 36)} ${f1(sy - 4)}L${f1(e1[0] - 20)} ${f1(e1[1] + 6)}M${f1(sx + 36)} ${f1(sy + 4)}L${f1(e2[0] - 20)} ${f1(e2[1] - 6)}`, { stroke: k.ink, sw: 2, extra: ' opacity=".45"' })
    + path(`M${f1(e2[0] - 20)} ${f1(e2[1] + 2)}L${f1(m2[0] + 16)} ${f1(m2[1])}`, { stroke: k.soft, sw: 2.4, extra: ' stroke-dasharray="3 8"' });
  const path1 = path(`M${e1[0]} ${f1(e1[1] + 30)}L${e2[0]} ${f1(e2[1] - 40)}M${e2[0] - 10} ${f1(e2[1] - 54)}L${e2[0]} ${f1(e2[1] - 40)}L${e2[0] + 10} ${f1(e2[1] - 54)}`, { stroke: k.ink, sw: 3.4 });
  const catchup = path(`M${f1(m2[0] - 4)} ${f1(m2[1] - 26)}L${f1(m3[0] - 4)} ${f1(m3[1] + 26)}M${f1(m3[0] - 14)} ${f1(m3[1] + 40)}L${f1(m3[0] - 4)} ${f1(m3[1] + 26)}L${f1(m3[0] + 8)} ${f1(m3[1] + 40)}`, { stroke: k.lit, sw: 3.4 });
  const ex = mv(sunB + lines, 0.45, 0.65, { o: 0 }, {}) + mv(earthDot(e1) + earthDot(e2, true) + path1, 0.5, 0.7, { o: 0 }, {})
    + mv(moonMark(k, m1[0], m1[1], 13, 2) + `<g opacity=".5">${moonMark(k, m2[0], m2[1], 13, 2)}</g>` + moonMark(k, m3[0], m3[1], 13, 2), 0.62, 0.8, { o: 0, s: 0.4 }, {})
    + mv(catchup, 0.75, 0.9, { o: 0 }, {})
    + mv(lab(m2[0] - 30, m2[1] + 66, 'About 2 days more', k, { anchor: 'middle', size: 26 }), 0.82, 0.95, { o: 0 }, {})
    + mv(lab(e1[0] + 36, (e1[1] + e2[1]) / 2 + 8, 'Earth moves on', k, { anchor: 'start', size: 26 }), 0.62, 0.76, { o: 0 }, {});
  return page(k, ticks + mv(arc + gap, 0.2, 0.55, { o: 0 }, {}) + glint + centre + centreLab + ex,
    ART + 'Left: a ring of 29 whole-day marks and one half-day mark, 29.5 in all, with a bright arc for the 27.3 days of one lap and a dotted gap for the rest; a glint runs round it and the disc inside it goes through all the phases. Right: a Sun, Earth at two places along its own path, and the Moon needing a little longer to catch up to the same angle with the Sun.', 19);
}

// ===== 8. waxing or waning: the orbit split in two halves, lit-on-the-right row and dark-on-the-right row =====
export function waxwane() {
  const k = K(false), d = { cx: 290, cy: 430, R: 175 };
  let s = diagram(k, { ...d, stations: [0, 1, 2, 3, 4, 5, 6, 7], big: [], mm: 14 });
  // arrows along the orbit: waxing goes new -> full below Earth; waning goes full -> new above it
  const ra = d.R + 38, pt = (t) => [d.cx - ra * Math.cos(t), d.cy + ra * Math.sin(t)];
  const arc = (a0, a1, dash) => {
    const P0 = pt(a0), P1 = pt(a1), e = (a1 > a0 ? 1 : 1);
    const tan = [Math.sin(a1), Math.cos(a1)], dir = a1 > a0 ? 1 : -1, tx = tan[0] * dir, ty = tan[1] * dir, nx = -ty, ny = tx;
    const head = path(`M${f1(P1[0] - tx * 22 + nx * 12)} ${f1(P1[1] - ty * 22 + ny * 12)}L${f1(P1[0])} ${f1(P1[1])}L${f1(P1[0] - tx * 22 - nx * 12)} ${f1(P1[1] - ty * 22 - ny * 12)}`, { stroke: k.ink, sw: 4.5 });
    return path(`M${f1(P0[0])} ${f1(P0[1])}A${ra} ${ra} 0 0 ${a1 > a0 ? 0 : 1} ${f1(P1[0])} ${f1(P1[1])}`, { stroke: k.ink, sw: 5, extra: dash ? ' stroke-dasharray="16 11"' : '' }) + head;
  };
  s += drawOn(arc(0.35, Math.PI - 0.5, false), 0.5, 0.75) + drawOn(arc(Math.PI + 0.5, Math.PI * 2 - 0.35, true), 0.55, 0.78);
  s += mv(lab(d.cx + 12, d.cy + d.R + 84, 'Waxing', k, { size: 31 }), 0.7, 0.85, { o: 0 }, {}) + mv(lab(d.cx + 12, d.cy - d.R - 70, 'Waning', k, { size: 31 }), 0.72, 0.87, { o: 0 }, {});
  // two rows of views
  [[1, 2, 3, 190, 'Waxing: right lit'], [5, 6, 7, 385, 'Waning: right dark']].forEach(([a, b, c, y, nm], r) => {
    [a, b, c].forEach((i, n) => { s += view(k, 740 + n * 150, y, 48, i, 0.5 + r * 0.1 + n * 0.05); });
    s += mv(lab(890, y - 78, nm, k, { size: 29 }), 0.62 + r * 0.1, 0.78 + r * 0.1, { o: 0 }, {});
  });
  return page(k, s, ART + 'The orbit with an arrow along the lower half marked Waxing and a dashed arrow along the upper half marked Waning. Right: a row of three discs lit on the right side, growing, for waxing, and under it a row of three lit on the left side, shrinking, for waning.', 23);
}

// ===== 9. not Earth's shadow: a crossed-out shadow cone, and the real eclipse =====
export function shadow() {
  const k = K(true), d = { cx: 330, cy: 300, R: 165 }, er = d.R * 0.2, L = 150;
  // Earth's shadow: a long dark wedge pointing away from the Sun, crossed out
  const cone = path(`M${d.cx} ${d.cy - er}L${d.cx + L} ${d.cy - er * 0.3}L${d.cx + L} ${d.cy + er * 0.3}L${d.cx} ${d.cy + er}Z`, { fill: '#0F2F5C', extra: ' opacity=".9"' })
    + path(`M${d.cx} ${d.cy - er}L${d.cx + L} ${d.cy - er * 0.3}M${d.cx} ${d.cy + er}L${d.cx + L} ${d.cy + er * 0.3}`, { stroke: k.ink, sw: 2.4, extra: ' stroke-dasharray="3 9"' });
  const xx = d.cx + 62, cross = path(`M${xx} ${d.cy - 52}L${xx + 100} ${d.cy + 52}M${xx + 100} ${d.cy - 52}L${xx} ${d.cy + 52}`, { stroke: k.lit, sw: 12 });
  // the eclipse: Sun, Earth, Moon in one line, the Moon inside the shadow
  const ex = 700, ey = 190, eS = dot(ex + 6, ey, 26, { fill: T.gold }) + dot(ex + 6, ey, 26, { stroke: '#F8E6B0', sw: 2 });
  const eE = dot(ex + 150, ey, 28, { fill: k.body }) + path(`M${ex + 150} ${ey - 28}A28 28 0 0 0 ${ex + 150} ${ey + 28}Z`, { fill: k.lit }) + dot(ex + 150, ey, 28, { stroke: k.line, sw: 3 });
  const eC = path(`M${ex + 150} ${ey - 28}L${ex + 450} ${ey - 9}L${ex + 450} ${ey + 9}L${ex + 150} ${ey + 28}Z`, { fill: '#0F2F5C' });
  const eM = dot(ex + 330, ey, 18, { fill: '#0F2F5C' }) + dot(ex + 330, ey, 18, { stroke: k.line, sw: 3 });
  const eL = path(`M${ex + 40} ${ey}H${ex + 118}`, { stroke: k.ink, sw: 2.4, extra: ' stroke-dasharray="3 8" opacity=".7"' });
  const ec = mv(eL + eC + eS + eE + eM, 0.45, 0.7, { o: 0, x: 24 }, {}) + mv(lab(ex + 240, ey + 82, 'Lunar eclipse', k, { size: 30 }), 0.68, 0.84, { o: 0 }, {});
  const st = [0, 1, 2, 3, 4, 5, 7];
  return page(k, diagram(k, { ...d, stations: st, mm: 15, earthLabel: false }) + traveler(k, { ...d, s0: 6, mm: 15, sight: false })
    + mv(cone, 0.35, 0.6, { o: 0 }, {}) + mv(cross, 0.62, 0.78, { s: 0.4, o: 0 }, {}) + ec
    + view(k, 960, 420, 66, 6, 0.55, { live: true, label: 'A phase' }),
  ART + 'Left: the orbit diagram with Earth’s long dark shadow trailing away from the Sun, crossed out with a big X. Top right: the rare real thing, a lunar eclipse, with Sun, Earth and Moon in a line and the Moon inside the shadow. Bottom right: an ordinary phase, a Moon half lit by the Sun.', 29);
}

// ===== 10. the short version: the eight views round the orbit =====
export function finale() {
  const k = K(false), d = { cx: 430, cy: 385, R: 150 };
  let s = diagram(k, { ...d, mm: 13, big: [0, 1, 2, 3, 4, 5, 6, 7], earthLabel: false, rays: true, sunGap: 1.5 });
  for (let i = 0; i < 8; i++) {
    const [x, y] = pos(d.cx, d.cy, d.R, i), u = [(x - d.cx) / d.R, (y - d.cy) / d.R], vx = x + u[0] * 90, vy = y + u[1] * 90;
    s += view(k, vx, vy, 36, i, 0.45 + i * 0.045);
  }
  s += glint(k, d, 0);
  return page(k, s, ART + 'The whole story in one picture: Earth at the centre, sunlight from the left, the Moon at eight stations round the orbit, and outside each station the shape we see from Earth: new, crescent, half, plump, full, plump, half, crescent.', 31);
}
