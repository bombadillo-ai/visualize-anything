// Whiteboard doodles: small hand-drawn pictures, ported from an earlier presentation deck's drawing code
// (its `d_*` functions).
// Every doodle takes a top-left (x, y) and a scale s unless noted, and returns an SVG string. Deterministic by seed.
import { C, rng, catmull, wobble, pen, tf, wl, we, fillEllipse, fillPoly, poly, headAt } from './hand.js';

const f1 = (n) => n.toFixed(1);
const PI = Math.PI;
const bgg = (inner) => inner;   // the Python marks fills as "background" for its layout checker; nothing to do here

// Pentagram points (used by patton).
function starPts(cx, cy, r, k = 5, inner = 0.45, rot = -90) {
  const pts = [];
  for (let i = 0; i < 2 * k; i++) {
    const rr = i % 2 === 0 ? r : r * inner, a = (rot + i * 180 / k) * PI / 180;
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  return pts;
}

// A hand ellipse at a doodle-local centre, with radii scaled by s.
function E(f, s, cx, cy, rx, ry, seed, c = C.ink, sw = 5, rot = 0, amp = 1.0) {
  const [[X, Y]] = f([[cx, cy]]);
  return we(X, Y, rx * s, ry * s, seed, c, sw, rot, amp);
}

/** A Corinthian helmet with a red horsehair crest. */
export function hoplite(x, y, s = 1.0, seed = 100) {
  const f = tf(x, y, s);
  let out = '';
  for (let k = 1; k < 12; k++) {
    const a = PI * (1 - k / 12);
    out += wl(f([[50 + 26 * Math.cos(a), 30 - 8 * Math.sin(a)], [50 + 38 * Math.cos(a), 32 - 38 * Math.sin(a)]]), seed + k, C.ox, 3, 0.3);
  }
  const crest = [];
  for (let k = 0; k < 13; k++) crest.push([50 + 38 * Math.cos(PI * (1 - k / 12)), 32 - 38 * Math.sin(PI * (1 - k / 12))]);
  out += wl(f(crest), seed, C.ox, 4.5, 0.6);
  const shell = [[42, 100], [42, 70], [58, 70], [58, 100], [78, 98], [84, 72], [82, 50], [74, 32], [50, 22], [26, 32], [18, 50],
    [16, 72], [22, 98], [42, 100]];
  out += wl(f(shell), seed + 20, C.ink, 5, 0.8);
  out += wl(f([[25, 54], [45, 59]]), seed + 21, C.ink, 7, 0.3) + wl(f([[55, 59], [75, 54]]), seed + 22, C.ink, 7, 0.3);
  out += wl(f([[50, 40], [50, 68]]), seed + 23, C.ink, 4, 0.2);
  return out;
}

/** A steel helmet with four stars (General Patton). */
export function patton(x, y, s = 1.0, seed = 120) {
  const f = tf(x, y, s);
  const dome = [[10, 72]];
  for (let k = 1; k < 10; k++) dome.push([50 - 40 * Math.cos(PI * k / 10), 72 - 52 * Math.sin(PI * k / 10)]);
  dome.push([90, 72]);
  let out = wl(f(dome), seed, C.ink, 5, 0.6);
  out += wl(f([[0, 78], [28, 82], [72, 82], [100, 78], [90, 72]]), seed + 1, C.ink, 5, 0.5) + wl(f([[0, 78], [10, 72]]), seed + 2, C.ink, 5, 0.2);
  for (const sx of [26, 42, 58, 74]) {
    const [[X, Y]] = f([[sx, 52]]);
    out += `<polygon points="${poly(starPts(X, Y, 8.5 * s))}" fill="${C.amber}" stroke="${C.amber}" stroke-width="1.5" stroke-linejoin="round"/>`;
  }
  return out;
}

/** A briefcase with a brass clasp. */
export function briefcase(x, y, s = 1.0, seed = 140) {
  const f = tf(x, y, s);
  let out = wl(f([[8, 36], [92, 36], [94, 86], [6, 86], [8, 36]]), seed, C.ink, 5, 0.8);
  out += wl(f([[36, 36], [36, 22], [64, 22], [64, 36]]), seed + 1, C.ink, 5, 0.5);
  out += wl(f([[8, 54], [92, 54]]), seed + 2, C.ink, 3, 0.5);
  out += wl(f([[44, 47], [56, 47], [56, 61], [44, 61], [44, 47]]), seed + 3, C.amber, 4, 0.2);
  return out;
}

/** A ladder, leaning. */
export function ladder(x, y, s = 1.0, seed = 160) {
  const f = tf(x, y, s);
  let out = wl(f([[30, 0], [18, 110]]), seed, C.ink, 5, 0.6) + wl(f([[70, 0], [58, 110]]), seed + 1, C.ink, 5, 0.6);
  for (let k = 0; k < 5; k++) {
    const t = (k + 0.6) / 5.4;
    out += wl(f([[30 - 12 * t, 110 * t], [70 - 12 * t, 110 * t]]), seed + 2 + k, C.ink, 4, 0.4);
  }
  return out;
}

/** A gold ball with a highlight. */
export function goldball(x, y, s = 1.0, seed = 180) {
  const cx = x + 50 * s, cy = y + 50 * s, r = 32 * s;
  let out = bgg(fillEllipse(cx, cy, r, r, '#F2D58A'));
  out += we(cx, cy, r, r, seed, C.amber, 5, 0, 0.8);
  out += pen(`M ${f1(cx - r * 0.96)} ${f1(cy + 2)} Q ${f1(cx)} ${f1(cy + r * 0.42)} ${f1(cx + r * 0.96)} ${f1(cy + 2)}`, C.amber, 3);
  out += pen(`M ${f1(cx - r * 0.58)} ${f1(cy - r * 0.40)} Q ${f1(cx - r * 0.40)} ${f1(cy - r * 0.66)} ${f1(cx - r * 0.08)} ${f1(cy - r * 0.70)}`, '#FFFFFF', 4);
  return out;
}

/** A rolled scroll with lines of writing. */
export function scroll(x, y, s = 1.0, seed = 200) {
  const f = tf(x, y, s);
  let out = wl(f([[22, 16], [22, 86]]), seed, C.ink, 4, 0.5) + wl(f([[78, 16], [78, 86]]), seed + 1, C.ink, 4, 0.5);
  out += E(f, s, 50, 14, 32, 8, seed + 2, C.ink, 4) + E(f, s, 50, 88, 32, 8, seed + 3, C.ink, 4);
  [34, 48, 62, 74].forEach((yy, k) => {
    out += wl(f([[32, yy], [40, yy - 3], [48, yy + 2], [56, yy - 2], [66, yy + 1]]), seed + 5 + k, C.muted, 3, 0.2);
  });
  return out;
}

/** A rocket with a blue porthole and red flame. */
export function rocket(x, y, s = 1.0, seed = 220) {
  const f = tf(x, y, s);
  let out = wl(f([[50, 0], [64, 22], [64, 70], [36, 70], [36, 22], [50, 0]]), seed, C.ink, 5, 0.5);
  out += E(f, s, 50, 34, 7, 7, seed + 1, C.blue, 4);
  out += wl(f([[36, 50], [22, 76], [36, 70]]), seed + 2, C.ink, 4, 0.3) + wl(f([[64, 50], [78, 76], [64, 70]]), seed + 3, C.ink, 4, 0.3);
  out += wl(f([[42, 74], [46, 92], [50, 80], [54, 96], [58, 74]]), seed + 4, C.ox, 4, 0.3);
  return out;
}

/** A missile in its silo, hatch open (nuclear deterrence). */
export function silo(x, y, s = 1.0, seed = 240) {
  const f = tf(x, y, s);
  let out = wl(f([[0, 30], [26, 30]]), seed, C.ink, 5, 0.4) + wl(f([[74, 30], [100, 30]]), seed + 1, C.ink, 5, 0.4);
  out += wl(f([[26, 30], [26, 104], [74, 104], [74, 30]]), seed + 2, C.ink, 5, 0.6);
  out += wl(f([[74, 30], [96, 8]]), seed + 3, C.ink, 5, 0.3);
  out += wl(f([[50, 36], [58, 52], [58, 96], [42, 96], [42, 52], [50, 36]]), seed + 4, C.ink, 4, 0.3);
  out += wl(f([[42, 84], [35, 98]]), seed + 5, C.ink, 4, 0.2) + wl(f([[58, 84], [65, 98]]), seed + 6, C.ink, 4, 0.2);
  out += wl(f([[44, 48], [50, 36], [56, 48]]), seed + 7, C.ox, 5, 0.1);
  return out;
}

/** A closed book, in perspective, with a red ribbon line. */
export function book(x, y, s = 1.0, seed = 260) {
  const f = tf(x, y, s);
  let out = wl(f([[8, 24], [66, 14], [78, 76], [20, 86], [8, 24]]), seed, C.ink, 4.5, 0.4);
  out += wl(f([[66, 14], [74, 20], [86, 80], [78, 76]]), seed + 1, C.ink, 4, 0.3);
  out += wl(f([[20, 86], [26, 92], [86, 80]]), seed + 2, C.ink, 4, 0.3);
  out += wl(f([[22, 40], [60, 33]]), seed + 3, C.ox, 4, 0.2);
  return out;
}

// A crenellated run of wall from x0 to x1 at height y.
function crenel(x0, x1, y, h = 6, n = 4) {
  const pts = [[x0, y]];
  const w = (x1 - x0) / (2 * n - 1);
  for (let k = 0; k < 2 * n - 1; k++) {
    const xa = x0 + k * w, xb = x0 + (k + 1) * w;
    if (k % 2 === 0) pts.push([xa, y - h], [xb, y - h], [xb, y]); else pts.push([xb, y]);
  }
  return pts;
}

/** A castle with a moat (drained: the moat is dashed). */
export function castle(x, y, s = 1.0, seed = 280, moat = true, drained = false) {
  const f = tf(x, y, s);
  let out = wl(f([[4, 74], [4, 30], ...crenel(4, 26, 30, 7, 3).slice(1), [26, 74]]), seed, C.ink, 4.5, 0.4);
  out += wl(f([[26, 48], ...crenel(26, 74, 48, 7, 4).slice(1)]), seed + 1, C.ink, 4.5, 0.4);
  out += wl(f([[74, 74], [74, 30], ...crenel(74, 96, 30, 7, 3).slice(1), [96, 74]]), seed + 2, C.ink, 4.5, 0.4);
  out += wl(f([[42, 74], [42, 62], [45, 56], [50, 54], [55, 56], [58, 62], [58, 74]]), seed + 3, C.ink, 4, 0.2);
  out += wl(f([[-4, 74], [104, 74]]), seed + 4, C.ink, 4.5, 0.4);
  if (moat) {
    const extra = drained ? ' stroke-dasharray="4 10"' : '';
    [84, 94].forEach((yy, k) => {
      const pts = [];
      for (let j = 0; j < 9; j++) pts.push([-8 + j * 14, yy + (j % 2 ? 3 : -3)]);
      out += wl(f(pts), seed + 5 + k, C.blue, 4, 0.2, extra);
    });
  }
  return out;
}

/** A big hand-drawn question mark. */
export function qmark(x, y, s = 1.0, seed = 300, c = C.ink, sw = 7) {
  const f = tf(x, y, s);
  const out = wl(f([[24, 34], [28, 16], [44, 4], [62, 6], [76, 18], [78, 36], [68, 50], [54, 58], [50, 70], [50, 82]]), seed, c, sw, 0.5);
  const [[X, Y]] = f([[50, 100]]);
  return out + `<circle cx="${f1(X)}" cy="${f1(Y)}" r="${f1(5 * s + 1)}" fill="${c}"/>`;
}

/** A boxing glove, side-on, punching left: the padded fist, the thumb along the top, the laced cuff. */
export function glove(x, y, s = 1.0, seed = 320) {
  const f = tf(x, y, s);
  const fist = [[66, 12], [44, 4], [18, 8], [4, 30], [6, 56], [24, 72], [50, 74], [66, 64]];
  const cuff = [[64, 16], [96, 20], [96, 62], [64, 66]];
  let out = bgg(`<path d="${catmull(f(fist), true)}" fill="${C.oxSoft}"/>` + fillPoly(f(cuff), C.oxSoft));
  out += pen(catmull(f(fist), true), C.ox, 5);
  out += wl(f(cuff), seed + 1, C.ox, 5, 0.3);
  out += wl(f([[62, 30], [44, 26], [30, 34], [32, 46], [50, 46]]), seed + 2, C.ox, 3.5, 0.2);
  [32, 48].forEach((yy, k) => {
    out += wl(f([[76, yy - 5], [86, yy + 5]]), seed + 3 + k, C.ox, 3, 0.05) + wl(f([[86, yy - 5], [76, yy + 5]]), seed + 6 + k, C.ox, 3, 0.05);
  });
  return out;
}

/** A judo throw: one figure flips the other over a hip. */
export function judo(x, y, s = 1.0, seed = 340) {
  const f = tf(x, y, s);
  let out = E(f, s, 30, 30, 9, 9, seed, C.ink, 4);
  out += wl(f([[30, 39], [34, 66]]), seed + 1, C.ink, 4, 0.2);
  out += wl(f([[34, 66], [22, 80], [24, 100]]), seed + 2, C.ink, 4, 0.2) + wl(f([[34, 66], [46, 82], [46, 100]]), seed + 3, C.ink, 4, 0.2);
  out += wl(f([[31, 46], [50, 42], [60, 34]]), seed + 4, C.ink, 4, 0.2);
  out += E(f, s, 78, 70, 9, 9, seed + 5, C.ink, 4);
  out += wl(f([[73, 62], [60, 34]]), seed + 6, C.ink, 4, 0.2);
  out += wl(f([[60, 34], [46, 10]]), seed + 7, C.ink, 4, 0.2) + wl(f([[60, 34], [74, 6]]), seed + 8, C.ink, 4, 0.2);
  out += wl(f([[68, 52], [86, 48]]), seed + 9, C.ink, 4, 0.2);
  const [[a, b], [c, d], [e, g]] = f([[30, 2], [96, 0], [100, 46]]);
  out += pen(`M ${f1(a)} ${f1(b)} Q ${f1(c)} ${f1(d)} ${f1(e)} ${f1(g)}`, C.ox, 3.5, ' stroke-dasharray="3 7"');
  out += headAt(e, g, Math.atan2(g - d, e - c), C.ox, 3.5, 12);
  return out;
}

/** A lightning bolt, filled amber. */
export function bolt(x, y, s = 1.0, seed = 360) {
  const pts = tf(x, y, s)([[56, 0], [22, 56], [46, 56], [34, 100], [80, 38], [54, 38], [70, 0], [56, 0]]);
  return bgg(fillPoly(pts, C.amberSoft)) + wl(pts, seed, C.amber, 4, 0.2);
}

/** A sleeping cat, curled, ears up. */
export function cat(x, y, s = 1.0, seed = 380) {
  const f = tf(x, y, s);
  let out = E(f, s, 56, 62, 36, 18, seed, C.ink, 4);
  out += E(f, s, 22, 56, 14, 13, seed + 1, C.ink, 4);
  out += wl(f([[12, 48], [10, 34], [20, 44]]), seed + 2, C.ink, 4, 0.1) + wl(f([[24, 43], [32, 33], [34, 48]]), seed + 3, C.ink, 4, 0.1);
  out += wl(f([[15, 57], [20, 59]]), seed + 4, C.ink, 3, 0.05) + wl(f([[25, 59], [30, 57]]), seed + 5, C.ink, 3, 0.05);
  out += wl(f([[90, 66], [98, 78], [84, 86], [56, 84], [36, 76]]), seed + 6, C.ink, 4, 0.3);
  return out;
}

/** A tall hat with a long blue feather (Tom Bombadil). */
export function hat(x, y, s = 1.0, seed = 400) {
  const f = tf(x, y, s);
  let out = E(f, s, 50, 78, 48, 10, seed, C.ink, 5);
  out += wl(f([[24, 76], [28, 36], [36, 22], [64, 22], [72, 36], [76, 76]]), seed + 1, C.ink, 5, 0.4);
  out += wl(f([[26, 64], [74, 64]]), seed + 2, C.amber, 6, 0.2);
  const spine = [[68, 62], [80, 40], [96, 18], [118, -4]];
  const edgeA = [], edgeB = [];
  for (let k = 0; k < spine.length; k++) {       // the vane: a leaf shape around the spine
    const [x0, y0] = spine[Math.max(0, k - 1)], [x1, y1] = spine[Math.min(spine.length - 1, k + 1)];
    const L = Math.hypot(x1 - x0, y1 - y0);
    const nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    const wdt = [0.15, 9, 8, 0.15][k];
    edgeA.push([spine[k][0] + nx * wdt, spine[k][1] + ny * wdt]);
    edgeB.push([spine[k][0] - nx * wdt * 0.7, spine[k][1] - ny * wdt * 0.7]);
  }
  const vane = [...edgeA, ...edgeB.reverse()];
  out += bgg(`<path d="${catmull(f(vane), true)}" fill="${C.blueSoft}"/>`);
  out += pen(catmull(f(vane), true), C.blue, 3);
  out += wl(f(spine), seed + 3, C.blue, 3, 0.2);
  for (let k = 1; k < 6; k++) {                  // barbs, swept back
    const t = k / 6, px = 68 + 50 * t, py = 62 - 66 * t;
    out += wl(f([[px, py], [px - 7, py + 4]]), seed + 10 + k, C.blue, 2, 0.05);
  }
  return out;
}

/** A bowling ball beside a White Russian (The Dude). */
export function dude(x, y, s = 1.0, seed = 420) {
  const f = tf(x, y, s);
  const [[X, Y]] = f([[36, 56]]);
  let out = bgg(fillEllipse(X, Y, 30 * s, 30 * s, '#2E3640', 0.92));
  out += we(X, Y, 30 * s, 30 * s, seed, C.ink, 5, 0, 0.6);
  for (const [hx, hy] of [[28, 44], [40, 40], [34, 54]]) {
    const [[a, b]] = f([[hx, hy]]);
    out += fillEllipse(a, b, 4.2 * s, 4.2 * s, C.board);
  }
  out += wl(f([[72, 28], [76, 88], [102, 88], [106, 28]]), seed + 1, C.ink, 4, 0.2);
  out += bgg(fillPoly(f([[74, 46], [104, 46], [102, 86], [77, 86]]), '#EADFC9'));
  out += wl(f([[74, 46], [104, 46]]), seed + 2, C.amber, 3, 0.2);
  out += wl(f([[78, 62], [86, 55], [94, 66], [101, 57]]), seed + 3, C.amber, 3, 0.2);
  out += wl(f([[80, 34], [90, 32], [92, 41], [82, 43], [80, 34]]), seed + 4, C.blue, 3, 0.1);
  return out;
}

/** A tennis ball. */
export function tennis(x, y, s = 1.0, seed = 440) {
  const cx = x + 30 * s, cy = y + 30 * s, r = 28 * s;
  let out = bgg(fillEllipse(cx, cy, r, r, '#E2E59A'));
  out += we(cx, cy, r, r, seed, C.ink, 4, 0, 0.5);
  out += pen(`M ${f1(cx - r * 0.62)} ${f1(cy - r * 0.78)} Q ${f1(cx - r * 0.02)} ${f1(cy)} ${f1(cx - r * 0.62)} ${f1(cy + r * 0.78)}`, C.ink, 3);
  out += pen(`M ${f1(cx + r * 0.62)} ${f1(cy - r * 0.78)} Q ${f1(cx + r * 0.02)} ${f1(cy)} ${f1(cx + r * 0.62)} ${f1(cy + r * 0.78)}`, C.ink, 3);
  return out;
}

/** A dump truck, bed up, potatoes tumbling out of the back. */
export function truck(x, y, s = 1.0, seed = 460) {
  const f = tf(x, y, s);
  let out = wl(f([[4, 70], [4, 44], [16, 30], [40, 30], [40, 70]]), seed, C.ink, 4.5, 0.3);
  out += wl(f([[12, 46], [18, 36], [34, 36], [34, 46], [12, 46]]), seed + 1, C.blue, 3, 0.1);
  out += wl(f([[40, 70], [112, 70]]), seed + 2, C.ink, 4.5, 0.3);
  out += wl(f([[46, 66], [52, 34], [118, 20], [112, 66]]), seed + 3, C.ink, 4.5, 0.3);
  out += E(f, s, 22, 76, 10, 10, seed + 4, C.ink, 4.5) + E(f, s, 94, 76, 10, 10, seed + 5, C.ink, 4.5);
  [[126, 34], [132, 50], [124, 58], [138, 66]].forEach(([px, py], k) => {
    out += E(f, s, px, py, 6, 4.5, seed + 10 + k, C.amber, 3, 25 * k);
  });
  return out;
}

/** A mound of potatoes. */
export function mound(x, y, s = 1.0, seed = 480) {
  const f = tf(x, y, s);
  const rnd = rng(seed);
  let out = wl(f([[0, 70], [14, 52], [32, 36], [50, 30], [68, 36], [86, 52], [100, 70]]), seed, C.amber, 4, 0.4);
  out += wl(f([[-8, 72], [108, 72]]), seed + 1, C.ink, 4, 0.3);
  [[20, 62], [36, 61], [52, 63], [68, 61], [83, 64], [28, 49], [45, 47], [61, 49], [40, 37], [57, 37], [74, 51]].forEach(([px, py], k) => {
    const [[X, Y]] = f([[px, py]]);
    const rot = rnd.uniform(-30, 30);
    out += bgg(fillEllipse(X, Y, 8 * s, 5.5 * s, C.amberSoft, 1, rot));
    out += we(X, Y, 8 * s, 5.5 * s, seed + 2 + k, C.amber, 3, rot, 0.3);
  });
  return out;
}

/** An F-16 doodle wearing a ninja mask, swooping (facing left, rotated about its centre). */
export function ninjaJet(cx, cy, s = 1.0, rot = 24, seed = 500) {
  const f = tf(cx - 52 * s, cy - 20 * s, s);
  let out = wl(f([[0, 22], [14, 16], [60, 14], [86, 12], [98, 0], [104, 0], [100, 16], [106, 22], [60, 28], [14, 28], [0, 22]]), seed, C.ink, 4, 0.2);
  out += wl(f([[42, 26], [70, 46], [80, 46], [64, 26]]), seed + 1, C.ink, 4, 0.2);
  out += wl(f([[16, 17], [42, 15]]), seed + 2, C.ink, 10, 0.1);                       // the mask band
  for (const ex of [22, 32]) {
    const [[X, Y]] = f([[ex, 16]]);
    out += fillEllipse(X, Y, 3.2 * s, 1.8 * s, C.board);
  }
  out += wl(f([[42, 15], [52, 4], [62, 8]]), seed + 3, C.ox, 3, 0.2) + wl(f([[42, 16], [54, 12], [64, 16]]), seed + 4, C.ox, 3, 0.2);
  [8, 18, 27].forEach((yy, k) => { out += wl(f([[112, yy], [132, yy - 1]]), seed + 6 + k, C.muted, 3, 0.1); });
  return `<g transform="rotate(${rot} ${f1(cx)} ${f1(cy)})">${out}</g>`;
}

/** A goal frame with netting; (x, y) is the top-left. */
export function goal(x, y, w = 130, h = 86, seed = 520) {
  let out = wl([[x, y + h], [x, y], [x + w, y], [x + w, y + h]], seed, C.ink, 5, 0.4);
  for (let k = 1; k < 6; k++) out += `<line x1="${f1(x + k * w / 6)}" y1="${y + 3}" x2="${f1(x + k * w / 6 + 6)}" y2="${y + h}" stroke="${C.pale}" stroke-width="2"/>`;
  for (let k = 1; k < 4; k++) out += `<line x1="${x + 3}" y1="${f1(y + k * h / 4)}" x2="${x + w - 3}" y2="${f1(y + k * h / 4 + 3)}" stroke="${C.pale}" stroke-width="2"/>`;
  return out;
}

/** A swarm of n small arrows scattered in a box, all heading for the point (gx, gy). */
export function swarm(x0, y0, x1, y1, gx, gy, n, seed, c = C.ink) {
  const rnd = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) {
    const sx = rnd.uniform(x0, x1), sy = rnd.uniform(y0, y1);
    const ang = Math.atan2(gy - sy, gx - sx) + rnd.uniform(-0.28, 0.28);
    const L = rnd.uniform(24, 40);
    const ex = sx + L * Math.cos(ang), ey = sy + L * Math.sin(ang);
    out += pen(`M ${f1(sx)} ${f1(sy)} L ${f1(ex)} ${f1(ey)}`, c, 3) + headAt(ex, ey, ang, c, 3, 9);
  }
  return out;
}

/** A map pin with its tip at (x, y). */
export function pin(x, y, s = 1.0, c = C.ox) {
  const d = `M ${x} ${y} C ${f1(x - 12 * s)} ${f1(y - 20 * s)}, ${f1(x - 22 * s)} ${f1(y - 32 * s)}, ${f1(x - 22 * s)} ${f1(y - 46 * s)} `
    + `A ${f1(22 * s)} ${f1(22 * s)} 0 1 1 ${f1(x + 22 * s)} ${f1(y - 46 * s)} C ${f1(x + 22 * s)} ${f1(y - 32 * s)}, ${f1(x + 12 * s)} ${f1(y - 20 * s)}, ${x} ${y} Z`;
  return `<path d="${d}" fill="${c}" stroke="${C.ink}" stroke-width="2.5"/>`
    + `<circle cx="${x}" cy="${f1(y - 46 * s)}" r="${f1(8 * s)}" fill="${C.board}"/>`;
}

/** A stick figure; (x, y) is the head's centre. pose: "stand", "phone" or "knife". */
export function person(x, y, s = 1.0, seed = 540, pose = 'stand', c = C.ink) {
  const f = tf(x, y, s);
  let out = we(x, y, 13 * s, 13 * s, seed, c, 4.5, 0, 0.5);
  out += wl(f([[0, 13], [0, 62]]), seed + 1, c, 4.5, 0.3);
  out += wl(f([[0, 62], [-15, 100]]), seed + 2, c, 4.5, 0.2) + wl(f([[0, 62], [15, 100]]), seed + 3, c, 4.5, 0.2);
  if (pose === 'phone') {                          // phone to the ear (left), the other arm reaching right
    out += wl(f([[0, 28], [-16, 36], [-12, 6]]), seed + 4, c, 4.5, 0.2);
    out += wl(f([[-8, -4], [-17, -4], [-19, 15], [-10, 15], [-8, -4]]), seed + 5, c, 3.5, 0.1);
    out += wl(f([[0, 28], [26, 40]]), seed + 6, c, 4.5, 0.2);
  } else if (pose === 'knife') {                   // sleeves rolled up, knife hand forward
    out += wl(f([[0, 28], [26, 40], [44, 36]]), seed + 4, c, 4.5, 0.2);
    out += wl(f([[0, 28], [-16, 52]]), seed + 6, c, 4.5, 0.2);
    out += wl(f([[9, 30], [13, 39]]), seed + 7, c, 3, 0.05) + wl(f([[-5, 37], [-11, 41]]), seed + 8, c, 3, 0.05);
  }
  return out;
}

/** A kitchen knife; (x, y) is where the handle meets the blade. */
export function knife(x, y, s = 1.0, rot = -14, seed = 560) {
  const f = tf(x, y, s);
  let out = wl(f([[-26, -5], [0, -5], [0, 6], [-26, 6], [-26, -5]]), seed, C.ink, 3.5, 0.1);
  out += bgg(fillPoly(f([[0, -7], [56, -4], [66, 2], [0, 8]]), '#E4E8EC'));
  out += wl(f([[0, -7], [56, -4], [66, 2], [0, 8]]), seed + 1, C.ink, 3.5, 0.1);
  return `<g transform="rotate(${rot} ${f1(x)} ${f1(y)})">${out}</g>`;
}

/** A clipboard outline with its clip. */
export function clipboard(x, y, w, h, seed = 580) {
  let out = wl([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], seed, C.ink, 4.5, 0.7);
  out += wl([[x + w * 0.36, y - 10], [x + w * 0.64, y - 10], [x + w * 0.64, y + 12], [x + w * 0.36, y + 12], [x + w * 0.36, y - 10]], seed + 1, C.ink, 4, 0.2);
  return out;
}

/** An elephant in grey flat fill (x, y is the body's centre); look_up raises the head. */
export function elephant(x, y, s, lookUp = false, c = '#4C5560') {
  const hd = lookUp ? -10 : 0;
  return `<g transform="translate(${x} ${y}) scale(${s})">`
    + `<ellipse cx="0" cy="0" rx="34" ry="21" fill="${c}"/>`
    + `<rect x="-27" y="8" width="11" height="24" rx="3" fill="${c}"/><rect x="-11" y="10" width="11" height="22" rx="3" fill="${c}"/>`
    + `<rect x="9" y="10" width="11" height="22" rx="3" fill="${c}"/><rect x="22" y="8" width="11" height="24" rx="3" fill="${c}"/>`
    + `<circle cx="36" cy="${-6 + hd}" r="15" fill="${c}"/>`
    + `<path d="M 46 ${2 + hd} C 56 ${12 + hd}, 54 ${24 + hd * 0.5}, 60 ${30 + hd * 0.2}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`
    + `<ellipse cx="28" cy="${-4 + hd}" rx="8" ry="12" fill="#6B7480"/>`
    + `<path d="M 44 ${6 + hd} q 8 4 10 -2" fill="none" stroke="#F5F2EA" stroke-width="2.5" stroke-linecap="round"/>`
    + `<path d="M -34 -4 L -42 10" stroke="${c}" stroke-width="3" stroke-linecap="round"/></g>`;
}

/** A swept-wing fighter, side-on, facing left. */
export function jet(x, y, s, rot = 0, c = '#2E3640') {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">`
    + `<path d="M -48 0 C -40 -6, -10 -7, 30 -6 L 44 -18 L 50 -18 L 46 -4 L 52 0 L 30 4 L -30 4 C -40 4, -46 3, -48 0 Z" fill="${c}"/>`
    + `<path d="M -6 2 L 24 22 L 32 22 L 14 2 Z" fill="${c}"/>`
    + `<path d="M -34 -5 C -30 -11, -20 -11, -16 -6" fill="#9FC3E0"/></g>`;
}

// Chess piece silhouettes in unit coordinates (centre 0,0; y down; about 0.75 tall).
// "p" = polygon, "e" = ellipse (x, y, rx, ry), "c" = circle (x, y, r).
const PIECES = {
  p: [['c', [0, -0.21, 0.12]], ['p', [[-0.14, -0.08], [0.14, -0.08], [0.14, -0.03], [-0.14, -0.03]]],
    ['p', [[-0.085, -0.03], [0.085, -0.03], [0.17, 0.22], [-0.17, 0.22]]],
    ['p', [[-0.26, 0.22], [0.26, 0.22], [0.26, 0.33], [-0.26, 0.33]]]],
  q: [['p', [[-0.28, 0.24], [0.28, 0.24], [0.28, 0.35], [-0.28, 0.35]]],
    ['p', [[-0.2, 0.24], [-0.13, -0.06], [0.13, -0.06], [0.2, 0.24]]],
    ['p', [[-0.2, -0.06], [-0.29, -0.3], [-0.12, -0.15], [0, -0.37], [0.12, -0.15], [0.29, -0.3], [0.2, -0.06]]],
    ['c', [-0.29, -0.33, 0.045]], ['c', [0, -0.41, 0.05]], ['c', [0.29, -0.33, 0.045]]],
  r: [['p', [[-0.27, 0.24], [0.27, 0.24], [0.27, 0.35], [-0.27, 0.35]]],
    ['p', [[-0.17, 0.24], [-0.15, -0.13], [0.15, -0.13], [0.17, 0.24]]],
    ['p', [[-0.24, -0.13], [-0.24, -0.34], [-0.14, -0.34], [-0.14, -0.26], [-0.05, -0.26], [-0.05, -0.34],
      [0.05, -0.34], [0.05, -0.26], [0.14, -0.26], [0.14, -0.34], [0.24, -0.34], [0.24, -0.13]]]],
  k: [['p', [[-0.28, 0.24], [0.28, 0.24], [0.28, 0.35], [-0.28, 0.35]]],
    ['p', [[-0.2, 0.24], [-0.13, -0.06], [0.13, -0.06], [0.2, 0.24]]],
    ['p', [[-0.21, -0.06], [-0.24, -0.2], [-0.1, -0.24], [0, -0.17], [0.1, -0.24], [0.24, -0.2], [0.21, -0.06]]],
    ['p', [[-0.03, -0.19], [0.03, -0.19], [0.03, -0.27], [0.08, -0.27], [0.08, -0.32], [0.03, -0.32], [0.03, -0.4],
      [-0.03, -0.4], [-0.03, -0.32], [-0.08, -0.32], [-0.08, -0.27], [-0.03, -0.27]]]],
  b: [['p', [[-0.26, 0.24], [0.26, 0.24], [0.26, 0.35], [-0.26, 0.35]]],
    ['p', [[-0.16, 0.24], [-0.08, -0.02], [0.08, -0.02], [0.16, 0.24]]],
    ['e', [0, -0.15, 0.12, 0.16]], ['c', [0, -0.35, 0.045]]],
};

/** A chess piece silhouette (kind p/q/r/k/b) centred at (cx, cy), size s. */
export function piece(kind, cx, cy, s, white = true, sw = 2.2) {
  let d = '';
  for (const [k, v] of PIECES[kind]) {
    if (k === 'p') {
      d += 'M ' + v.map(([x, y]) => `${f1(cx + x * s)} ${f1(cy + y * s)}`).join(' L ') + ' Z ';
    } else {
      const [x, y] = v, rx = v[2] * s, ry = (k === 'e' ? v[3] : v[2]) * s;
      d += `M ${f1(cx + x * s - rx)} ${f1(cy + y * s)} a ${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0 a ${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0 Z `;
    }
  }
  return `<path d="${d}" fill="${white ? '#FBF8F1' : '#232B35'}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
}

const sqxy = (bx, by, sq, name) => [bx + 'abcdefgh'.indexOf(name[0]) * sq, by + (7 - (Number(name[1]) - 1)) * sq];

/** A chessboard with its pieces; pieces is a list of [kind, square like "e4", white]; hi highlights one square. */
export function chessboard(bx, by, sq, pieces = [], light = '#EFE4CF', dark = '#B39069', border = '#5E4632', bw = 12, hi = null, scale = 0.92) {
  let out = `<rect x="${bx - bw}" y="${by - bw}" width="${8 * sq + 2 * bw}" height="${8 * sq + 2 * bw}" rx="8" fill="${border}"/>`;
  for (let fl = 0; fl < 8; fl++) for (let r = 0; r < 8; r++) {
    out += `<rect x="${bx + fl * sq}" y="${by + (7 - r) * sq}" width="${sq}" height="${sq}" fill="${(fl + r) % 2 === 0 ? dark : light}"/>`;
  }
  if (hi) {
    const [x, y] = sqxy(bx, by, sq, hi);
    out += `<rect x="${x + 2}" y="${y + 2}" width="${sq - 4}" height="${sq - 4}" fill="none" stroke="${C.ox}" stroke-width="4"/>`;
  }
  for (const [kind, sqn, white] of pieces) {
    const [x, y] = sqxy(bx, by, sq, sqn);
    out += piece(kind, x + sq / 2, y + sq / 2 + 0.02 * sq, sq * scale, white);
  }
  return out;
}

/** A Go stone, black (with a highlight) or white. */
export function stone(cx, cy, r, black = true) {
  if (black) {
    return `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="#1B2027"/>`
      + `<circle cx="${f1(cx - r * 0.32)}" cy="${f1(cy - r * 0.34)}" r="${f1(r * 0.32)}" fill="#FFFFFF" fill-opacity="0.22"/>`;
  }
  return `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r - 0.8)}" fill="#F7F4EC" stroke="#9A907E" stroke-width="1.6"/>`;
}

/** A Go board (n×n) with stones at [i, j] grid points; ghosts are dashed outlines. Returns [svg, gridStep]. */
export function goboard(x, y, size, black = [], white = [], ghosts = [], n = 19, wood = '#DDB97A', lineC = '#4A3B28') {
  const m = size * 0.05, step = (size - 2 * m) / (n - 1);
  const gx = (i) => x + m + i * step;
  const gy = (j) => y + m + j * step;
  let out = `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="8" fill="${wood}"/>`;
  for (let i = 0; i < n; i++) {
    out += `<line x1="${f1(gx(i))}" y1="${f1(gy(0))}" x2="${f1(gx(i))}" y2="${f1(gy(n - 1))}" stroke="${lineC}" stroke-width="1.4"/>`
      + `<line x1="${f1(gx(0))}" y1="${f1(gy(i))}" x2="${f1(gx(n - 1))}" y2="${f1(gy(i))}" stroke="${lineC}" stroke-width="1.4"/>`;
  }
  for (const i of [3, 9, 15]) for (const j of [3, 9, 15]) out += `<circle cx="${f1(gx(i))}" cy="${f1(gy(j))}" r="3.2" fill="${lineC}"/>`;
  const r = step * 0.47;
  for (const [i, j] of ghosts) {
    out += `<circle cx="${f1(gx(i))}" cy="${f1(gy(j))}" r="${f1(r - 1)}" fill="${wood}" stroke="#1B2027" stroke-width="2" stroke-dasharray="3 4" stroke-opacity="0.75"/>`;
  }
  for (const [i, j] of black) out += stone(gx(i), gy(j), r, true);
  for (const [i, j] of white) out += stone(gx(i), gy(j), r, false);
  return [out, step];
}
