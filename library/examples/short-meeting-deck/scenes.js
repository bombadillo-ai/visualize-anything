// Pictures made for the slide deck of "How to run a 30-minute meeting that decides something". Same look as the base piece
// (industrial timer: off-white, black, one signal orange, a little green, Space Grotesk); the base's scenes are reused for the
// middle sections. These two are drawn for the deck: the hero dial and the closing dial BUILD on screen (housing swings in,
// ticks draw round, the four segments swing in one by one, the pointer sweeps once round), because a deck's first and last
// screens have no scroll to carry them. Motion windows are in --p (0 -> 1); the deck plays them over ~3 s.
import * as S from '../short-meeting/scenes.js';
import { mv, appear, drawOn, loop, svg } from '../../kit/scene.js';
import { path, box, dot, txt } from '../../kit/media.js';

const { FILL, SEG, T, dial, f, person, slip, tick, INK } = S;
const OR = FILL[1], GRN = FILL[2], G3 = FILL[3], G2 = '#8C8C88', FACE = '#FAFAF8';

// the dial, built piece by piece inside p in [t0, t1]
function buildDial(cx, cy, R, t0, t1, ptrFn) {
  const d = dial(cx, cy, R), sp = t1 - t0, at = (x) => +(t0 + sp * x).toFixed(3);
  let s = mv(d.housing + d.face, at(0), at(0.22), { s: 0.45, o: 0, r: -40 }, {}, { origin: [cx, cy] });
  s += drawOn(d.ticks, at(0.14), at(0.42));
  s += appear(d.nums, at(0.3), at(0.44), 0);
  d.segs.forEach((g, i) => { const a = at(0.18 + i * 0.13); s += mv(g + d.labs[i], a, at(0.18 + i * 0.13 + 0.2), { r: -70, s: 0.55, o: 0 }, {}, { origin: [cx, cy] }); });
  s += mv(d.hub, at(0.66), at(0.8), { s: 0.4, o: 0 }, {}, { origin: [cx, cy] });
  s += ptrFn ? ptrFn(d) : mv(mv(d.ptr, at(0.5), at(0.98), {}, { r: 360 }, { origin: [cx, cy] }), at(0.5), at(0.54), { o: 0 }, {});
  return s;
}
// a thin orange second hand that keeps going round once the dial has finished (ambient: only a loop, so it never fights the build)
const spinner = (cx, cy, R, a) => `<g class="k" style="--a:${a};--b:${+(a + 0.03).toFixed(3)};--x0:0;--x1:0;--y0:0;--y1:0;--r0:0;--r1:0;--s0:1;--s1:1;--sx0:1;--sx1:1;--o0:0;--o1:1"><g class="spin" style="transform-box:view-box;transform-origin:${cx}px ${cy}px">${path(`M ${cx} ${f(cy - 0.8 * R)} L ${cx} ${f(cy - 0.9 * R)}`, { stroke: OR, sw: 9 })}${dot(cx, f(cy - 0.9 * R), 8, { fill: OR })}</g></g>`;

export function hero() {
  const cx = 600, cy = 400, R = 330;
  const s = buildDial(cx, cy, R, 0, 1) + spinner(cx, cy, R, 0.97);
  return svg(1200, 800, s, 'A big round timer dial for 30 minutes, drawn to scale. Four coloured segments run clockwise from the top: a black one for the first 5 minutes, a long orange one for the next 15, a green one for 5 and a grey one for the last 5. A slim pointer sweeps once round the dial, and a thin orange second hand keeps going round.');
}

export function finale() {
  const cx = 600, cy = 292, R = 255, Y = 655;
  let s = buildDial(cx, cy, R, 0, 0.5);
  const X = [150, 375, 600, 825, 1050];
  const labs = [['One sentence', 'of purpose'], ['The right', 'few people'], ['A clock split', '5-15-5-5'], ['A decision', 'said out loud'], ['Notes with', 'owners and dates']];
  const ic = [];
  ic.push(slip(X[0] - 50, Y - 38, 100, 76, { r: 4 }) + box(X[0] - 50, Y - 38, 100, 20, { fill: OR }) + path(`M ${X[0] - 30} ${Y + 6} L ${X[0] + 30} ${Y + 6} M ${X[0] - 30} ${Y + 24} L ${X[0] + 10} ${Y + 24}`, { stroke: INK, sw: 3 }));
  ic.push(person(X[1] - 36, Y + 14, 0.9, INK) + person(X[1], Y + 14, 0.9, OR) + person(X[1] + 36, Y + 14, 0.9, GRN));
  let bx = X[2] - 60, seg = ''; SEG.forEach(([m0, m1], i) => { seg += box(bx, Y - 22, (m1 - m0) * 4, 44, { fill: FILL[i], stroke: FACE, sw: 2 }); bx += (m1 - m0) * 4; });
  ic.push(seg);
  ic.push(path(`M ${X[3] - 52} ${Y - 34} L ${X[3] + 52} ${Y - 34} L ${X[3] + 52} ${Y + 20} L ${X[3] - 4} ${Y + 20} L ${X[3] - 26} ${Y + 40} L ${X[3] - 26} ${Y + 20} L ${X[3] - 52} ${Y + 20} Z`, { fill: '#FFFFFF', stroke: INK, sw: 3 }) + tick(X[3], Y - 8, 18));
  ic.push(slip(X[4] - 50, Y - 38, 100, 76, { r: 4 }) + path(`M ${X[4] - 32} ${Y - 14} L ${X[4] + 32} ${Y - 14} M ${X[4] - 32} ${Y + 10} L ${X[4] + 32} ${Y + 10}`, { stroke: G2, sw: 4 }) + dot(X[4] + 28, Y + 24, 7, { fill: OR }));
  ic.forEach((g, i) => {
    const a = 0.4 + i * 0.1, lab = T(X[i], 722, labs[i][0], { size: 26, weight: 700, anchor: 'middle' }) + T(X[i], 754, labs[i][1], { size: 26, weight: 500, anchor: 'middle', fill: '#3A3A38' });
    // each icon drops out of the dial to its place, its caption follows
    s += mv(g, a, a + 0.14, { x: (cx - X[i]) * 0.6, y: -380, s: 0.3, o: 0, r: i % 2 ? 40 : -40 }, {}, { origin: [X[i], Y] });
    s += appear(lab, a + 0.08, a + 0.18, 16);
  });
  s += spinner(cx, cy, R, 0.96);
  return svg(1200, 800, s, 'The timer dial set to 30 minutes with its 5, 15, 5 and 5 minute segments, the pointer back at the top. Under it five small pictures for the short version: an index card for one sentence of purpose, three people, the clock split 5-15-5-5, a speech bubble with a tick for the decision said out loud, and a card with an owner and a date for the notes.');
}

// ---------- the base piece's scenes, made stronger for a deck ----------
// The story scenes fade things in with a 14-30 unit rise, which is fine when the scroll carries it. On a deck each Next must
// be obvious, so `amp` multiplies the entry offsets of every group that fades in (capped at 150 units, never more than the
// original if that was already bigger) and lets it grow from 80%. `remap` squeezes a scene's timeline (used to fit a
// two-part scene into one beat). Both rewrite the --a/--b/--x0/--y0/--s0 values mv() wrote; nothing is drawn anew.
function amp(str, k = 5) {
  return str.replace(/<g class="k([^"]*)" style="([^"]*)">/g, (m, cls, st) => {
    const g = (n) => { const r = st.match(new RegExp('--' + n + ':([-\\d.]+)')); return r ? parseFloat(r[1]) : null; };
    if (g('o0') !== 0 || g('o1') !== 1) return m;
    const x0 = g('x0'), y0 = g('y0'), s0 = g('s0');
    const big = (v) => (Math.abs(v) >= 150 ? v : Math.sign(v) * Math.min(Math.abs(v) * k, 150));
    st = st.replace(/--x0:[-\d.]+/, '--x0:' + big(x0)).replace(/--y0:[-\d.]+/, '--y0:' + big(y0));
    if (s0 === 1 && (x0 || y0)) st = st.replace(/--s0:1(?![\d.])/, '--s0:0.8');
    return `<g class="k${cls}" style="${st}">`;
  });
}
function remap(str, fn) {
  return str.replace(/--([ab]):([\d.]+)/g, (m, ab, v) => `--${ab}:${+fn(parseFloat(v)).toFixed(3)}`);
}
// an orange ring that draws round a dial's rim in step with its hand (same window as the hand's mv, so they travel together)
const rimRing = (cx, cy, r, a, b, sw = 10) => drawOn(path(`M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r}`, { stroke: OR, sw }), a, b);
const plus = (str, extra) => str.replace(/<\/svg>$/, extra + '</svg>');

export const purpose = () => cam(amp(S.purpose()));
export const decide = () => cam(amp(S.decide()));
// two parts (the envelope, then the prepared meeting) in one beat: close the gap in the middle of the timeline
export const agenda = () => remap(amp(S.agenda()), (x) => (x <= 0.22 ? x : x < 0.5 ? 0.22 : x - 0.28));
// the clock, drawn for the deck: a big dial; (1) it builds and the hand sweeps once with the rim lighting up; (2) the discussion
// drifts: the hand swings out through the discussion segment, the side topic flies out of it into the "Parked for later" tray, and
// the hand swings back to the start ("back to the purpose"). Windows: beat 1 in [0, .3], beat 2 in [.3, .7].
export const clock = () => {
  const cx = 390, cy = 405, R = 345;
  const ptr = (d) => {
    const m = (inner, a, b, r) => mv(inner, a, b, {}, { r }, { origin: [cx, cy] });
    return mv(m(m(m(d.ptr, 0.1, 0.28, 360), 0.33, 0.46, 150), 0.56, 0.69, -150), 0.1, 0.13, { o: 0 }, {}) + rimRing(cx, cy, R + 9, 0.1, 0.28, 12);
  };
  let s = buildDial(cx, cy, R, 0, 0.2, ptr);
  const TX = 960;
  s += appear(box(790, 600, 340, 110, { fill: '#FBE3D0', stroke: INK, sw: 3, r: 10 }) + T(TX, 668, 'Parked for later', { size: 38, weight: 700, anchor: 'middle' }), 0.33, 0.42, 30);
  s += mv(slip(810, 500, 300, 84, { fill: '#FFFFFF' }) + T(TX, 553, 'Side topic', { size: 36, weight: 600, anchor: 'middle' }), 0.44, 0.58, { x: -440, y: 60, s: 0.7, o: 0 }, {});
  s += appear(T(TX, 440, 'Back to the purpose', { size: 38, weight: 700, fill: OR, anchor: 'middle' }), 0.6, 0.69, 24);
  return svg(1200, 800, s, 'A big timer dial drawn to scale: 30 minutes round the face in four segments of 5, 15, 5 and 5 minutes, black, orange, green and grey. The hand sweeps once round and the rim lights up. Then the hand swings out into the long orange discussion segment, a Side topic slip flies out into a tray called Parked for later, and the hand swings back to the start with the note: back to the purpose.');
};

// a camera pull-back for two-beat scenes: beat 1 is framed close (scaled 1.16 about the top), beat 2 pulls out to reveal the rest,
// so a second beat changes the whole picture, not just the new part. Rests at scale 1 (complete at rest).
const cam = (str, a = 0.5, b = 0.72, k = 1.16) => str.replace(/^(<svg[^>]*>)([\s\S]*)<\/svg>$/, (m, h, inner) => h + mv(inner, a, b, { s: k }, {}, { origin: [600, 70] }) + '</svg>');

// notes: after the trays fill, the day-clock's rim draws round and each tray's outline is traced in green (sent)
const trays = [60, 430, 800].map((x) => drawOn(path(`M ${x} 100 L ${x + 330} 100 L ${x + 330} 480 L ${x} 480 Z`, { stroke: GRN, sw: 9 }), 0.58, 0.7)).join('');
// (the base shows the day-clock's hand and hub before the clock arrives; here they arrive with it)
export const notes = () => {
  let t = amp(S.notes()).replace(/(<g class="k" style="--a:0\.52;--b:0\.7;[^"]*?)--o0:1/, '$1--o0:0');
  t = t.replace(/(<circle cx="200" cy="650" r="9"[^>]*\/>)/, (m) => mv(m, 0.5, 0.6, { o: 0 }, {}));
  return cam(plus(t, rimRing(200, 650, 101, 0.52, 0.7, 9) + trays), 0.5, 0.72, 1.12);
};
