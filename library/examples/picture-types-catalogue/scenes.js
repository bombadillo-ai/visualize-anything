// Pictures for "Kinds of picture: a catalogue": each kind of picture drawn as itself, small and clean, in two inks
// (deep green-black and brick red, with a pale tint of each). Every scene is 240 x 170 and builds with --p 0 -> 1.
// Look: a library card catalogue. The pictures are the methods themselves (a quadrant is a 2x2, a timeline is a timeline).
import { svg, mv, appear, pop, drawOn, loop } from '../../kit/scene.js';

export const I = '#24342E', R = '#B8402F', G = '#D3E3D0', P = '#F2D4CC', W = '#FBF8F0', WOOD = '#3B2819', WOOD2 = '#7A5535', BRASS = '#B58A3C';
const SW = 2.6;

// ---- small drawing helpers (strings of SVG) ----
const rect = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 4}" fill="${o.f || 'none'}"${o.fo != null ? ` fill-opacity="${o.fo}"` : ''} stroke="${o.s === null ? 'none' : (o.s || I)}" stroke-width="${o.w || SW}"${o.d ? ` stroke-dasharray="${o.d}"` : ''}/>`;
const line = (d, c = I, w = SW, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const circ = (x, y, r, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.f || 'none'}"${o.fo != null ? ` fill-opacity="${o.fo}"` : ''} stroke="${o.s === null ? 'none' : (o.s || I)}" stroke-width="${o.w || SW}"${o.d ? ` stroke-dasharray="${o.d}"` : ''}/>`;
const txt = (x, y, s, size = 12, c = I, anchor = 'middle', w = 700) => `<text x="${x}" y="${y}" font-family="'Courier Prime',ui-monospace,monospace" font-size="${size}" font-weight="${w}" fill="${c}" text-anchor="${anchor}">${s}</text>`;
const bar = (x, y, w, c = G, h = 7) => rect(x, y, w, h, { f: c, s: null, rx: 3.5 });   // a line of "text"
const poly = (pts, f, s = I, w = SW) => `<polygon points="${pts}" fill="${f}" stroke="${s === null ? 'none' : s}" stroke-width="${w}" stroke-linejoin="round"/>`;
const arrow = (x1, y1, x2, y2, c = I, w = SW) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 7, p = (t) => [x2 - h * Math.cos(a + t), y2 - h * Math.sin(a + t)];
  const [ax, ay] = p(0.5), [bx, by] = p(-0.5);
  return line(`M${x1} ${y1} L${x2} ${y2}`, c, w) + line(`M${ax.toFixed(1)} ${ay.toFixed(1)} L${x2} ${y2} L${bx.toFixed(1)} ${by.toFixed(1)}`, c, w);
};
// slot i of n across progress 0..1, each w wide
const sl = (i, n, w = 0.4) => { const a = (i * (1 - w)) / Math.max(1, n - 1); return [+a.toFixed(3), +(a + w).toFixed(3)]; };
const mix = (a, b, t) => { const h = (s) => [1, 3, 5].map((k) => parseInt(s.slice(k, k + 2), 16)); const [x, y] = [h(a), h(b)]; return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
// scale all timings so the last one lands on p = 1 (a beat may not end after the picture is "finished")
const S = (inner, label) => {
  const mx = Math.max(1, ...[...inner.matchAll(/--b:([0-9.]+)/g)].map((m) => +m[1]));
  if (mx > 1) inner = inner.replace(/--([ab]):([0-9.]+)/g, (_, k, v) => `--${k}:${+(v / mx).toFixed(3)}`);
  return svg(240, 170, inner, label);
};

// ---------- Getting things done ----------
export const checklist = () => S(
  [0, 1, 2].map((i) => { const y = 36 + i * 42, [a, b] = sl(i, 3, 0.4);
    return appear(rect(20, y - 15, 30, 30, { f: W, w: 3 }) + rect(62, y - 10, 100 - i * 14, 20, { f: i === 1 ? P : G, s: null }), a, b, 16) + drawOn(line(`M26 ${y} l8 9 l14 -19`, R, 5), a + 0.18, b + 0.1); }).join('')
  + appear(line('M206 156 C176 130 232 108 204 82 S222 40 206 22', G, 20), 0.35, 0.8, 0) + drawOn(line('M206 156 C176 130 232 108 204 82 S222 40 206 22', I, 2.4), 0.45, 0.9)
  + pop(line('M206 22 V4', I, 3) + poly('206,4 226,11 206,18', R, I, 2), 0.82, 1), 'A checklist with three ticked steps and a road to a flag');

export const actionBoard = () => S(
  [0, 1, 2].map((c) => { const x = 10 + c * 76, [a, b] = sl(c, 3, 0.3);
    return appear(rect(x, 12, 68, 146, { f: c === 1 ? P : G, fo: 0.55, s: null, rx: 8 }) + rect(x + 8, 20, 52, 14, { f: W, w: 2 }), a, b, 12); }).join('')
  + [[0, 0], [0, 1], [1, 0], [2, 0], [2, 1]].map(([c, r], k) => { const x = 14 + c * 76, y = 44 + r * 56, [a, b] = sl(k, 5, 0.34);
    const inner = rect(x, y, 60, 46, { f: W, w: k === 2 ? 3.6 : 2.4, s: k === 2 ? R : I }) + circ(x + 14, y + 14, 8, { f: c === 1 ? R : I, s: null }) + bar(x + 28, y + 10, 24, G, 6) + bar(x + 10, y + 30, 40, G, 6);
    return k === 2 ? mv(inner, 0.45, 0.9, { x: -76, o: 0.2 }) : appear(inner, a, b, 14); }).join('')
  + '', 'An action board with three columns of cards');

// ---------- Stories and journeys ----------
export const storyboard = () => S(
  [0, 1, 2, 3].map((i) => { const x = 10 + i * 58, cx = x + 24, [a, b] = sl(i, 4, 0.34);
    const art = [circ(cx, 56, 9, { f: P, s: R }) + line(`M${x + 4} 94 H${x + 44}`),
      circ(cx, 58, 7, { f: G }) + line(`M${cx} 65 V88 M${cx - 12} 74 H${cx + 12} M${cx} 88 l-8 14 M${cx} 88 l8 14`),
      rect(x + 9, 74, 30, 28, { f: G }) + poly(`${x + 5},74 ${cx},56 ${x + 43},74`, P),
      line(`M${x + 12} 106 V56`, I, 3) + poly(`${x + 12},56 ${x + 42},66 ${x + 12},78`, R, I, 2)][i];
    return appear(rect(x, 34, 48, 80, { f: W, w: 3 }) + art + rect(x + 4, 122, 40, 7, { f: G, s: null, rx: 3.5 }) + circ(x + 10, 24, 9.5, { f: R, s: null }) + txt(x + 10, 29, String(i + 1), 12, W), a, b, 16); }).join('')
  + [0, 1, 2].map((i) => drawOn(arrow(60 + i * 58, 74, 68 + i * 58, 74), 0.3 + i * 0.2, 0.5 + i * 0.2)).join(''), 'Four storyboard frames in a row');

export const journeyMap = () => S(
  appear(rect(10, 96, 84, 62, { f: G, fo: 0.8, s: null, rx: 14 }) + rect(100, 20, 70, 70, { f: P, fo: 0.8, s: null, rx: 14 }) + rect(150, 110, 80, 48, { f: G, fo: 0.8, s: null, rx: 14 }), 0, 0.3, 0)
  + drawOn(line('M16 146 C60 146 48 96 94 104 S138 152 170 112 S226 90 214 50', I, 3.4), 0.15, 0.85)
  + [[16, 146], [94, 104], [170, 112], [214, 50]].map(([x, y], i) => { const [a, b] = sl(i, 4, 0.22), c = i === 3 ? R : I;
    return pop(poly(`${x},${y} ${x - 9},${y - 20} ${x + 9},${y - 20}`, c, null) + circ(x, y - 24, 10, { f: c, s: null }) + circ(x, y - 24, 4, { f: W, s: null }), 0.35 + a * 0.6, 0.35 + b * 0.6); }).join(''), 'A winding path with pins');

export const circleJourney = () => {
  const pts = [[120, 28], [172, 85], [120, 142], [68, 85]];
  return S(
    mv(circ(120, 85, 70, { f: G, fo: 0.6, s: null }), 0, 0.45, { s: 0.2, o: 0 }, {}, { origin: '50% 50%' })
    + drawOn(line('M120 28 A57 57 0 1 1 68 85', I, 3.4), 0.1, 0.85) + drawOn(arrow(68, 85, 68, 82, I, 3.4), 0.8, 0.95)
    + pts.map(([x, y], i) => { const [a, b] = sl(i, 4, 0.22); return pop(circ(x, y, 14, { f: mix(G, P, i / 3), s: i === 3 ? R : I, w: 3 }) + (i === 0 ? circ(x, y, 5, { f: I, s: null }) : i === 3 ? line(`M${x - 6} ${y} l4 5 l8 -10`, R, 3.4) : circ(x, y, 4, { f: W, s: null })), 0.3 + a * 0.6, 0.3 + b * 0.6, '50% 50%'); }).join('')
    + appear(circ(120, 85, 11, { f: P, s: R }) + line('M115 85 h10 M121 80 l5 5 l-5 5', R, 2.2), 0.5, 0.9, 0), 'A loop that goes out and comes back changed');
};

export const timeline = () => S(
  drawOn(line('M14 88 H226', I, 3.6), 0, 0.5) + drawOn(arrow(214, 88, 228, 88, I, 3.6), 0.45, 0.55)
  + [[38, 1], [84, -1], [130, 1], [176, -1], [210, 1]].map(([x, up], i) => { const [a, b] = sl(i, 5, 0.3), c = i === 2 ? R : I, bx = Math.min(x - 24, 186);
    return drawOn(line(`M${x} 88 V${88 - up * 20}`, c, 2.6), 0.2 + a * 0.7, 0.3 + a * 0.7) + pop(circ(x, 88, 6, { f: i === 2 ? R : W, s: c, w: 3 }), 0.2 + a * 0.7, 0.3 + b * 0.7, '50% 50%')
      + appear(rect(bx, up > 0 ? 28 : 128, 48, 22, { f: i === 2 ? P : G, s: c, w: 2.2 }) + bar(bx + 7, up > 0 ? 36 : 136, 34, c === R ? R : I, 3), 0.25 + a * 0.7, 0.45 + a * 0.7, up * -14); }).join(''), 'A timeline with five events');

// ---------- How things work ----------
export const flowchart = () => S(
  appear(rect(90, 8, 60, 24, { f: G, rx: 12 }) + bar(104, 17, 32, I, 5), 0, 0.2, 10)
  + drawOn(line('M120 32 V50', I), 0.15, 0.3)
  + appear(poly('120,50 152,76 120,102 88,76', P, R), 0.25, 0.45, 8)
  + drawOn(line('M88 76 H50 V114 M152 76 H190 V114', I), 0.4, 0.65)
  + [[22, 'Y'], [162, 'N']].map(([x, t], i) => appear(rect(x, 114, 56, 34, { f: i ? W : G }) + bar(x + 10, 126, 36, I, 5) + bar(x + 10, 136, 24, I, 4), 0.6 + i * 0.12, 0.85 + i * 0.1, 12)).join('')
  + appear(txt(66, 70, 'Y', 12, R) + txt(174, 70, 'N', 12, R), 0.5, 0.7, 0)
  + drawOn(line('M50 148 V158 H190 V148', I), 0.85, 1), 'A flowchart with a decision and two branches');

export const littleMotion = () => S(
  mv(rect(14, 142, 212, 14, { f: G, s: null, rx: 4 }) + line('M24 140 Q120 -12 216 140 Z', G, 1) + `<path d="M24 140 Q120 -12 216 140 Z" fill="${G}" fill-opacity=".55" stroke="none"/>`, 0, 0.5, { s: 0.2, o: 0 }, {}, { origin: '50% 100%' })
  + drawOn(line('M24 140 Q120 -12 216 140', I, 3.2), 0.05, 0.7)
  + [0.25, 0.5, 0.75].map((t) => { const x = 24 + 192 * t, y = 140 * (1 - t) ** 2 - 24 * t * (1 - t) + 140 * t * t; return pop(circ(x.toFixed(1), y.toFixed(1), 3.4, { f: I, s: null }), 0.4 + t * 0.4, 0.5 + t * 0.4, '50% 50%'); }).join('')
  + `<circle r="9" fill="${R}" stroke="${I}" stroke-width="2.4"><animateMotion dur="2.6s" repeatCount="indefinite" path="M24 140 Q120 -12 216 140" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .6 1"/></circle>`
  + appear(arrow(30, 22, 60, 22, R, 3), 0.1, 0.4, 0), 'A ball travelling along an arc');

export const layeredStack = () => S(
  [0, 1, 2, 3].map((i) => { const y = 122 - i * 32, [a, b] = sl(i, 4, 0.34), top = i === 3;
    return appear(rect(36, y, 168, 26, { f: top ? P : G, s: top ? R : I, rx: 5 }) + bar(48, y + 9, 60 - i * 6, top ? R : I, 5) + circ(188, y + 13, 5, { f: W, w: 2 }), a, b, 30); }).join('')
  + drawOn(line('M20 148 V30 M14 38 l6 -8 l6 8', I, 2.4), 0.7, 0.95) + appear(line('M222 148 V30', G, 8), 0.1, 0.5, 0), 'Four layers stacked, each resting on the one below');

// ---------- Thinking it through ----------
export const sets = () => S(
  appear(circ(92, 85, 52, { f: G, fo: 0.8, s: null }) + circ(148, 85, 52, { f: P, fo: 0.8, s: null }), 0, 0.4, 0)
  + mv(`<path d="M120 41.2 A52 52 0 0 0 120 128.8 A52 52 0 0 0 120 41.2Z" fill="#FFF7E6" stroke="none"/>`, 0.35, 0.6, { s: 0.3, o: 0 }, {}, { origin: '50% 50%' })
  + drawOn(line('M92 33 A52 52 0 1 0 92 137 A52 52 0 1 0 92 33', I, 3) + line('M148 33 A52 52 0 1 0 148 137 A52 52 0 1 0 148 33', R, 3), 0.1, 0.6)
  + [[70, 70, I], [64, 106, I], [172, 66, R], [180, 104, R], [120, 85, I]].map(([x, y, c], i) => pop(circ(x, y, 5, { f: c, s: null }), 0.6 + i * 0.07, 0.72 + i * 0.07, '50% 50%')).join(''), 'Two overlapping sets');

export const quadrant = () => S(
  mv(rect(120, 14, 100, 71, { f: G, fo: 0.8, s: null, rx: 6 }), 0, 0.3, { o: 0 }, {}) + mv(rect(20, 85, 100, 71, { f: P, fo: 0.5, s: null, rx: 6 }), 0.05, 0.35, { o: 0 }, {})
  + drawOn(line('M16 85 H224 M120 12 V158', I, 3), 0.1, 0.5) + drawOn(line('M214 79 l10 6 l-10 6 M114 22 l6 -10 l6 10', I, 3), 0.45, 0.6)
  + [[170, 46, 10, R], [66, 54, 6, I], [58, 124, 6, I], [180, 126, 6, I], [196, 38, 6, I], [150, 64, 5, I]].map(([x, y, r, c], i) => pop(circ(x, y, r, { f: c, s: null }), 0.55 + i * 0.07, 0.7 + i * 0.07, '50% 50%')).join(''), 'A quadrant chart with points placed on two axes');

export const matrix = () => S(
  [[0, 0, G], [1, 0, W], [0, 1, W], [1, 1, P]].map(([c, r, f], i) => { const x = 50 + c * 76, y = 14 + r * 66, [a, b] = sl(i, 4, 0.34);
    return appear(rect(x, y, 72, 62, { f, rx: 6, s: i === 3 ? R : I, w: i === 3 ? 4 : 2.6 }) + (i === 3 ? circ(x + 36, y + 31, 9, { f: R, s: null }) : circ(x + 20 + i * 8, y + 22, 5, { f: I, s: null }) + bar(x + 14, y + 44, 40, I, 4)), a, b, 14); }).join('')
  + drawOn(arrow(36, 150, 36, 18, I, 2.4) + arrow(46, 160, 226, 160, I, 2.4), 0.6, 0.95), 'A two by two matrix with one box picked out');

export const sideBySide = () => S(
  [0, 1].map((k) => { const x = 10 + k * 122;
    return appear(rect(x, 16, 100, 138, { f: k ? P : G, fo: 0.55, rx: 8, s: k ? R : I, w: 2.6 }) + bar(x + 16, 28, 72, k ? R : I, 6), 0, 0.3, 12)
      + [0, 1, 2].map((j) => appear(rect(x + 12 + j * 29, 142 - (k ? [70, 88, 60][j] : [40, 60, 90][j]), 22, (k ? [70, 88, 60][j] : [40, 60, 90][j]), { f: k ? R : I, s: null, rx: 3 }), 0.25 + j * 0.12 + k * 0.05, 0.55 + j * 0.12 + k * 0.05, 40)).join(''); }).join('')
  + pop(circ(120, 85, 17, { f: W, s: I, w: 3 }) + txt(120, 91, 'VS', 15, R), 0.7, 0.9, '50% 50%'), 'Two panels set head to head');

export const optionCards = () => S(
  [[-9, 22, 22, G, I, 0], [9, 158, 22, G, I, 1], [0, 88, 10, P, R, 2]].map(([rot, x, y, f, s, i]) => {
    const inner = `<g transform="rotate(${rot} ${x + 32} ${y + 70})">${rect(x, y, 64, 140, { f: W, s, w: i === 2 ? 4 : 2.6, rx: 7 }) + rect(x + 6, y + 6, 52, 34, { f, s: null }) + circ(x + 32, y + 23, 9, { f: s, s: null }) + bar(x + 10, y + 52, 44, s === R ? R : I, 5) + bar(x + 10, y + 66, 36, G) + bar(x + 10, y + 78, 40, G) + bar(x + 10, y + 90, 30, G)}${i === 2 ? line(`M${x + 20} ${y + 116} l8 9 l16 -20`, R, 5) : ''}</g>`;
    const [a, b] = sl(i, 3, 0.4); return appear(inner, a, b, 40); }).join(''), 'Three option cards, one chosen');

export const ideaMap = () => {
  const sat = [[48, 44], [194, 38], [206, 118], [120, 150], [34, 112]];
  return S(
    sat.map(([x, y], i) => drawOn(line(`M120 85 L${x} ${y}`, I, 2.4), 0.1 + i * 0.1, 0.3 + i * 0.1)).join('')
    + drawOn(line('M48 44 L34 112 M194 38 L206 118', I, 1.6), 0.7, 0.9)
    + pop(circ(120, 85, 24, { f: P, s: R, w: 3.4 }) + bar(104, 82, 32, R, 5), 0, 0.3, '50% 50%')
    + sat.map(([x, y], i) => pop(circ(x, y, 15, { f: i % 2 ? W : G, w: 2.6 }) + bar(x - 9, y - 3, 18, I, 5), 0.25 + i * 0.1, 0.45 + i * 0.1, '50% 50%')).join(''), 'An idea map: one idea linked to five others');
};

// ---------- Analogies and films ----------
export const analogy = () => S(
  appear(circ(52, 52, 30, { f: G, w: 3 }) + rect(46, 80, 12, 44, { f: P, s: I }) + line('M52 124 v8', I) + rect(22, 128, 60, 8, { f: G }), 0, 0.3, 12)
  + appear(rect(158, 22, 56, 22, { f: P, s: R, w: 3 }) + line('M186 44 V70 M186 70 H166 V92 M186 70 H206 V92', R, 2.6) + [[142, 60], [182, 60]].map(([x]) => rect(x + 8, 92, 36, 22, { f: W, s: R, w: 2.4 })).join('') + rect(158, 124, 56, 22, { f: W, s: R, w: 2.4 }) + line('M186 114 V124', R, 2.4), 0.4, 0.7, 12)
  + drawOn(line('M96 60 Q120 36 150 60', I, 2.4, ' ') + arrow(140, 56, 150, 60), 0.65, 0.85)
  + pop(rect(104, 80, 32, 7, { f: I, s: null }) + rect(104, 96, 32, 7, { f: I, s: null }), 0.8, 1, '50% 50%'), 'A tree set beside an org chart: this is like that');

export const shortFilm = () => S(
  mv(rect(8, 46, 224, 78, { f: I, rx: 6, s: null }) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => rect(14 + k * 20, 50, 8, 6, { f: W, s: null, rx: 1.5 }) + rect(14 + k * 20, 114, 8, 6, { f: W, s: null, rx: 1.5 })).join('')
    + [0, 1, 2, 3].map((k) => rect(14 + k * 54, 60, 48, 50, { f: k % 2 ? G : W, s: null, rx: 3 }) + circ(32 + k * 54, 96 + (k % 2) * 6, 7 + k * 2, { f: k === 3 ? R : I, s: null, fo: 0.9 })).join(''), 0, 0.45, { x: -40, o: 0 }, {})
  + pop(circ(120, 85, 21, { f: W, s: I, w: 3.4 }) + poly('113,74 113,96 131,85', R, I, 2), 0.5, 0.75, '50% 50%')
  + loop(drawOn(line('M12 150 H228', G, 6), 0.7, 1), 'pulse'), 'A strip of film with a play button');

export const meme = () => S(
  appear(rect(44, 10, 152, 150, { f: G, rx: 6, w: 3 }), 0, 0.25, 0)
  + mv(rect(50, 16, 140, 34, { f: W, s: null }) + bar(58, 24, 124, I, 7) + bar(76, 36, 88, I, 7), 0.15, 0.45, { y: -20, o: 0 }, {})
  + pop(circ(120, 94, 30, { f: P, s: I, w: 3 }) + circ(109, 88, 3.6, { f: I, s: null }) + circ(131, 88, 3.6, { f: I, s: null }) + line('M106 104 Q120 118 134 104', R, 3.4) , 0.35, 0.65)
  + mv(rect(50, 126, 140, 28, { f: W, s: null }) + bar(66, 133, 108, R, 7) + bar(84, 144, 72, R, 6), 0.55, 0.85, { y: 22, o: 0 }, {}), 'A meme: a face with a caption above and below');

// ---------- Numbers ----------
export const chart = () => S(
  drawOn(line('M26 14 V148 H226', I, 3), 0, 0.3)
  + [[54, 60], [96, 86], [138, 48], [180, 100]].map(([x, h], i) => appear(rect(x - 16, 148 - h, 32, h, { f: i === 2 ? P : G, s: i === 2 ? R : I }), 0.15 + i * 0.1, 0.45 + i * 0.1, 70)).join('')
  + drawOn(line('M54 78 L96 54 L138 92 L180 36', R, 3.4), 0.55, 0.95)
  + [[54, 78], [96, 54], [138, 92], [180, 36]].map(([x, y], i) => pop(circ(x, y, 5, { f: W, s: R, w: 3 }), 0.6 + i * 0.1, 0.72 + i * 0.1, '50% 50%')).join(''), 'A bar chart with a trend line');

export const heatMap = () => {
  const cells = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
    const v = Math.min(1, Math.exp(-(((c - 4.4) ** 2) / 5 + ((r - 1.8) ** 2) / 3)) * 1.1 + ((c * 7 + r * 13) % 5) * 0.045);
    cells.push([c, r, v]); }
  return S(cells.map(([c, r, v], i) => { const a = (c + r * 0.6) * 0.075, x = 12 + c * 31, y = 14 + r * 30;
    return mv(rect(x, y, 29, 27, { f: mix('#E8F0E2', R, v), s: null, rx: 3 }), a, a + 0.28, { s: 0.3, o: 0 }, {}, { origin: '50% 50%' }); }).join(''), 'A heat map: darker cells hold more');
};

// ---------- Words ----------
export const redline = () => S(
  appear(rect(24, 8, 192, 154, { f: W, w: 2.4, rx: 6 }), 0, 0.2, 0)
  + [0, 1, 2, 3, 4, 5].map((i) => appear(bar(38, 26 + i * 24, [150, 164, 120, 158, 140, 90][i], i === 2 ? P : G, 9), 0.05 + i * 0.05, 0.25 + i * 0.05, 8)).join('')
  + drawOn(line('M34 76 H168', R, 3), 0.45, 0.65) + appear(bar(60, 38, 70, P, 9) + bar(60, 46, 70, R, 2), 0.6, 0.8, -6)
  + drawOn(line('M118 108 l6 -8 l6 8', R, 2.6) + line('M138 134 q16 -12 30 0 q-6 14 -30 0', R, 2.6), 0.7, 0.95)
  + appear(rect(172, 62, 36, 16, { f: P, s: R, w: 2 }) + bar(178, 68, 24, R, 4), 0.8, 1, 0), 'A draft with a line struck out and a change written in');

export const marginNotes = () => S(
  appear(rect(12, 10, 134, 150, { f: W, w: 2.4, rx: 6 }), 0, 0.2, 0)
  + [0, 1, 2, 3, 4, 5, 6].map((i) => appear(bar(24, 24 + i * 19, [104, 110, 90, 108, 96, 106, 70][i], [1, 4].includes(i) ? P : G, 8), 0.05 + i * 0.04, 0.22 + i * 0.04, 6)).join('')
  + [[1, 36], [4, 100]].map(([r, y], i) => drawOn(line(`M134 ${y} C150 ${y} 156 ${i ? 100 : 44} 166 ${i ? 100 : 44}`, R, 2.4), 0.4 + i * 0.25, 0.6 + i * 0.25)
    + appear(rect(166, i ? 84 : 28, 62, 34, { f: P, s: R, w: 2.4, rx: 5 }) + bar(174, (i ? 84 : 28) + 9, 46, R, 4) + bar(174, (i ? 84 : 28) + 20, 34, R, 4), 0.5 + i * 0.25, 0.75 + i * 0.25, 8)).join(''), 'A page with notes in the margin pointing at lines');

export const keyWords = () => S(
  pop(`<text x="14" y="64" font-family="'Special Elite',Georgia,serif" font-size="64" fill="${R}">“</text>`, 0, 0.25, '50% 50%')
  + [0, 1, 2].map((i) => appear(bar(40, 42 + i * 30, [168, 176, 120][i], G, 12), 0.1 + i * 0.07, 0.3 + i * 0.07, 8)).join('')
  + mv(rect(78, 68, 66, 16, { f: P, s: null, rx: 3, fo: 1 }), 0.45, 0.7, { sx: 0.05 }, {}, { origin: '0% 50%' }) + appear(bar(82, 72, 58, I, 8), 0.45, 0.6, 0)
  + drawOn(line('M78 90 H146', R, 3.4), 0.65, 0.9) + pop(`<text x="210" y="138" font-family="'Special Elite',Georgia,serif" font-size="64" fill="${R}">”</text>`, 0.7, 0.95, '50% 50%'), 'A quotation with the key words picked out');

export const boxes = () => S(
  appear(rect(10, 14, 108, 142, { f: G, fo: 0.8, rx: 10, s: I }) + [0, 1, 2, 3].map((i) => circ(24, 40 + i * 28, 4, { f: I, s: null }) + bar(34, 36 + i * 28, 70 - i * 8, I, 6)).join(''), 0, 0.3, 14)
  + appear(rect(126, 14, 104, 64, { f: P, fo: 0.9, rx: 10, s: R }) + [0, 1].map((i) => circ(140, 38 + i * 22, 4, { f: R, s: null }) + bar(150, 34 + i * 22, 62 - i * 12, R, 6)).join(''), 0.2, 0.5, 14)
  + appear(rect(126, 86, 104, 70, { f: W, rx: 10 }) + [0, 1, 2].map((i) => circ(140, 108 + i * 18, 4, { f: I, s: null }) + bar(150, 104 + i * 18, 60 - i * 10, G, 6)).join(''), 0.4, 0.7, 14), 'Related points in three boxes');

// ---------- Rules and open questions ----------
export const rulesLimits = () => S(
  mv(rect(34, 28, 164, 114, { f: G, fo: 0.85, rx: 10, s: null }), 0, 0.35, { s: 0.2, o: 0 }, {}, { origin: '50% 50%' })
  + appear(rect(34, 28, 164, 114, { rx: 10, s: I, w: 3.4, d: '9 6' }), 0.1, 0.4, 0)
  + [[66, 62], [108, 56], [150, 70], [80, 104], [136, 110], [172, 96]].map(([x, y], i) => pop(circ(x, y, 7, { f: I, s: null }), 0.3 + i * 0.07, 0.42 + i * 0.07, '50% 50%')).join('')
  + pop(circ(218, 46, 12, { f: P, s: R }) + line('M212 40 l12 12 M224 40 l-12 12', R, 3.4), 0.75, 0.95, '50% 50%')
  + drawOn(arrow(216, 74, 200, 74, R, 3), 0.8, 0.95), 'A fenced area: what is inside, and what is not');

export const decidedOpen = () => S(
  appear(rect(10, 10, 104, 150, { f: G, fo: 0.8, rx: 10, s: null }) + rect(126, 10, 104, 150, { f: P, fo: 0.8, rx: 10, s: null }), 0, 0.25, 0)
  + [0, 1, 2].map((i) => { const y = 38 + i * 42, [a, b] = sl(i, 3, 0.38);
    return appear(circ(30, y, 12, { f: W, s: I, w: 3 }) + bar(50, y - 4, 52 - i * 8, I, 8), 0.2 + a * 0.6, 0.4 + b * 0.6, 12) + drawOn(line(`M24 ${y} l5 6 l9 -12`, I, 3.6), 0.3 + a * 0.6, 0.5 + b * 0.6)
      + appear(circ(146, y, 12, { f: W, s: R, w: 3, d: '4 3' }) + txt(146, y + 6, '?', 17, R) + bar(166, y - 4, 50 - i * 8, R, 8), 0.3 + a * 0.6, 0.5 + b * 0.6, 12); }).join(''), 'A list of decided things beside a list of open questions');

// ---------- Pictures: ways to draw a kind ----------
export const sketchnote = () => S(
  appear(rect(14, 8, 212, 154, { f: W, rx: 8 }) + [0, 1, 2, 3, 4, 5].map((i) => circ(14, 20 + i * 26, 3.6, { f: G, w: 2 })).join(''), 0, 0.2, 0)
  + mv(rect(34, 22, 168, 34, { f: G, fo: 0.8, s: null, rx: 8 }), 0.05, 0.4, { sx: 0.05 }, {}, { origin: '0% 50%' }) + mv(rect(30, 64, 120, 92, { f: P, fo: 0.4, s: null, rx: 10 }), 0.3, 0.7, { s: 0.4, o: 0 }, {}, { origin: '50% 50%' })
  + drawOn(line('M40 34 q16 -14 32 0 t32 0 t32 0 t32 0', I, 3.6), 0.1, 0.4) + drawOn(line('M42 46 H196', R, 2.4), 0.3, 0.45)
  + [0, 1, 2].map((i) => { const y = 74 + i * 30; return drawOn(line(`M42 ${y} m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0`, I, 2.6) + line(`M60 ${y} q10 -8 20 0 t20 0 t20 0`, I, 2.6), 0.4 + i * 0.15, 0.6 + i * 0.15); }).join('')
  + pop(poly('200,64 205,76 218,76 208,84 212,97 200,89 188,97 192,84 182,76 195,76', P, R, 2.4), 0.7, 0.9, '50% 50%') + drawOn(arrow(176, 120, 196, 100, R, 2.6), 0.85, 1), 'A notebook page of hand-drawn notes with doodles');

export const redlineNotebook = () => S(
  appear(rect(14, 8, 212, 154, { f: W, rx: 8 }) + line('M40 8 V162', R, 1.6), 0, 0.2, 0)
  + [0, 1, 2, 3, 4, 5, 6].map((i) => line(`M20 ${30 + i * 19} H220`, G, 1.6)).join('')
  + [0, 1, 2, 3, 4].map((i) => appear(bar(50, 24 + i * 19, [150, 130, 156, 120, 90][i], '#B7C7B3', 8), 0.05 + i * 0.05, 0.25 + i * 0.05, 6)).join('')
  + drawOn(line('M48 62 H170', R, 3) + line('M104 40 l6 -9 l6 9', R, 2.6), 0.4, 0.65) + appear(bar(70, 30, 60, R, 6), 0.55, 0.75, -6)
  + drawOn(line('M22 100 q8 -10 14 0 t14 -4', R, 2.4) + line('M22 124 q6 -8 14 -2', R, 2.4), 0.7, 0.9)
  + mv(line('M214 150 l-22 -42', I, 6) + line('M192 108 l-4 -10 l10 4 z', R, 3), 0.6, 1, { x: 18, y: 24, o: 0 }, {}), 'A notebook page with edits and notes in red');

export const rube = () => S(
  mv(rect(8, 112, 224, 50, { f: G, fo: 0.7, s: null, rx: 6 }), 0, 0.35, { y: 30, o: 0 }, {}) + mv(rect(8, 10, 70, 100, { f: P, fo: 0.35, s: null, rx: 8 }), 0.05, 0.4, { s: 0.3, o: 0 }, {}, { origin: '30% 50%' })
  + drawOn(line('M10 44 L70 108 H168', I, 4), 0, 0.2)
  + mv(circ(18, 41, 8, { f: R, s: I }), 0.1, 0.4, {}, { x: 42, y: 50 }, {})
  + [0, 1, 2].map((i) => mv(rect(96 + i * 26, 80, 8, 28, { f: i % 2 ? W : G, rx: 2 }), 0.4 + i * 0.1, 0.55 + i * 0.1, {}, { r: 68 }, { origin: '50% 100%' })).join('')
  + appear(poly('176,136 190,116 204,136', G, I, 2.4), 0.45, 0.6, 10)
  + mv(rect(158, 110, 66, 7, { f: P, s: I, rx: 3 }), 0.55, 0.9, { r: -14 }, { r: 10 }, { origin: '50% 50%' })
  + appear(rect(200, 134, 36, 26, { f: G, rx: 3 }), 0.5, 0.8, 8) + mv(circ(0, 0, 6.5, { f: I, s: null }), 0.7, 1, { x: 214, y: 90 }, { x: 218, y: 148 }), 'A chain machine: a ball, dominoes, a lever and a bucket');

export const radioDial = () => S(
  appear(rect(14, 22, 212, 130, { f: G, rx: 16, w: 3.2 }) + rect(26, 32, 188, 78, { f: W, rx: 8 }), 0, 0.3, 14)
  + drawOn(line('M44 100 A76 76 0 0 1 196 100', I, 3), 0.15, 0.5)
  + [...Array(11)].map((_, k) => { const a = Math.PI * (1 - k / 10), x1 = 120 + 76 * Math.cos(a), y1 = 100 - 76 * Math.sin(a), l = k % 5 ? 8 : 14; return drawOn(line(`M${x1.toFixed(1)} ${y1.toFixed(1)} L${(120 + (76 - l) * Math.cos(a)).toFixed(1)} ${(100 - (76 - l) * Math.sin(a)).toFixed(1)}`, k % 5 ? I : R, 2.4), 0.3 + k * 0.03, 0.4 + k * 0.03); }).join('')
  + mv(line('M120 100 L120 36', R, 3.6) + circ(120, 100, 6, { f: R, s: null }), 0.4, 0.95, { r: -64 }, { r: 18 }, { origin: [120, 100] })
  + pop(circ(50, 132, 11, { f: W, w: 3 }) + line('M50 124 V132', I, 3) + circ(190, 132, 11, { f: W, w: 3 }) + line('M190 124 V132', I, 3), 0.6, 0.85, '50% 50%') + appear(bar(84, 128, 72, I, 5) + bar(94, 138, 52, I, 4), 0.7, 0.9, 0), 'A radio dial with a needle tuning along a scale');

export const chalkboard = () => S(
  appear(rect(8, 8, 224, 142, { f: '#2F4A3E', s: WOOD2, w: 7, rx: 6 }), 0, 0.25, 0)
  + drawOn(line('M26 46 H54 V30 H26 Z M54 38 H82', '#F4EFE4', 3), 0.15, 0.35) + drawOn(line('M82 38 L98 62 L82 86 L66 62 Z M98 62 H132', '#F4EFE4', 3), 0.35, 0.6)
  + drawOn(line('M132 62 H152 V44 H190 V80 H152 V62', '#F4EFE4', 3) + line('M170 80 V110 M158 118 H182 V134 H158 Z', '#F4EFE4', 3), 0.55, 0.95)
  + drawOn(line('M30 112 q10 -10 20 0 t20 0', '#E9A89A', 3.2), 0.7, 0.95) + pop(rect(150, 150, 48, 8, { f: '#F4EFE4', rx: 3, s: null }) + rect(26, 150, 80, 8, { f: WOOD2, rx: 3, s: null }), 0.8, 1, '50% 50%'), 'A chalkboard with a flow drawn in chalk');

const stick = (x, c) => circ(x, 72, 12, { f: c === R ? P : G, s: c, w: 3 }) + line(`M${x} 84 V122 M${x - 20} 100 H${x + 20} M${x} 122 l-14 26 M${x} 122 l14 26`, c, 3.4);
export const stickCartoon = () => S(
  appear(stick(56, I), 0, 0.25, 14) + appear(stick(184, R), 0.1, 0.35, 14)
  + pop(rect(14, 8, 100, 40, { f: W, rx: 14, w: 2.8 }) + poly('46,48 60,48 54,62', W, I, 2.4) + bar(26, 20, 76, I, 5) + bar(26, 31, 50, I, 5), 0.4, 0.62, '30% 100%')
  + pop(rect(130, 8, 96, 40, { f: P, rx: 14, s: R, w: 2.8 }) + poly('178,48 192,48 186,62', P, R, 2.4) + txt(178, 36, '?!', 22, R), 0.65, 0.88, '75% 100%'), 'Two stick figures talking in speech bubbles');

export const comicPanels = () => S(
  appear(rect(10, 10, 220, 70, { f: G, fo: 0.7, rx: 4, w: 3.4 }) + circ(46, 34, 11, { f: P, s: R }) + line('M10 66 Q60 54 120 64 T230 62', I, 2.4) + circ(160, 40, 8, { f: W, w: 2.6 }) + line('M160 48 V66', I, 3), 0, 0.3, 12)
  + appear(rect(10, 88, 106, 72, { f: W, rx: 4, w: 3.4 }) + circ(36, 118, 12, { f: G }) + line('M36 130 V148', I, 3) + bar(56, 104, 46, I, 5) + bar(56, 116, 34, I, 5), 0.25, 0.55, 12)
  + appear(rect(124, 88, 106, 72, { f: P, fo: 0.8, rx: 4, w: 3.4 }), 0.45, 0.7, 12)
  + pop(poly('177,96 184,112 200,106 192,120 208,128 190,132 192,150 177,138 162,150 164,132 146,128 162,120 154,106 170,112', R, I, 2.4) + txt(177, 126, 'POW', 11, W), 0.7, 0.95, '50% 50%'), 'Comic panels telling a story in boxes');

export const mapPic = () => S(
  appear(poly('10,26 86,14 86,150 10,162', G, I) + poly('86,14 156,26 156,162 86,150', W, I) + poly('156,26 230,14 230,150 156,162', G, I), 0, 0.3, 12)
  + drawOn(line('M28 130 C54 100 40 70 72 62 S120 120 150 90 S206 60 214 40', R, 3.4), 0.25, 0.8) + [[28, 130], [72, 62], [150, 90]].map(([x, y], i) => pop(circ(x, y, 5, { f: W, s: I, w: 2.6 }), 0.4 + i * 0.15, 0.52 + i * 0.15, '50% 50%')).join('')
  + pop(poly('214,40 205,18 223,18', R, null) + circ(214, 14, 10, { f: R, s: null }) + circ(214, 14, 4, { f: W, s: null }), 0.8, 1) + appear(circ(40, 40, 12, { f: W, w: 2.2 }) + line('M40 30 V50 M30 40 H50', I, 2), 0.5, 0.7, 0), 'A folded map with a route and pins');

export const subway = () => S(
  mv(rect(120, 14, 104, 56, { f: G, fo: 0.75, s: null, rx: 12 }), 0, 0.35, { s: 0.3, o: 0 }, {}, { origin: '50% 50%' }) + mv(rect(14, 52, 40, 54, { f: P, fo: 0.45, s: null, rx: 12 }), 0.05, 0.4, { s: 0.3, o: 0 }, {}, { origin: '50% 50%' })
  + drawOn(line('M16 128 H96 L136 88 H224', I, 7), 0, 0.4) + drawOn(line('M16 40 H70 L110 80 L110 140 L224 140', R, 7), 0.15, 0.55) + drawOn(line('M60 20 V156', G, 7), 0.3, 0.6)
  + [[34, 128], [160, 88], [204, 88], [34, 40], [70, 40], [150, 140], [196, 140]].map(([x, y], i) => pop(circ(x, y, 6, { f: W, s: i < 3 ? I : R, w: 3 }), 0.4 + i * 0.07, 0.5 + i * 0.07, '50% 50%')).join('')
  + pop(circ(60, 128, 11, { f: W, s: I, w: 4 }) + circ(110, 114, 11, { f: W, s: R, w: 4 }), 0.75, 0.95, '50% 50%'), 'A subway diagram with two lines and interchanges');

export const labelledStill = () => S(
  appear(rect(30, 14, 180, 128, { f: W, rx: 4, w: 3.4 }) + poly('30,112 84,62 132,100 168,74 210,108 210,142 30,142', G, null) + circ(166, 42, 14, { f: P, s: R }) + rect(96, 96, 28, 22, { f: W, w: 2.6 }) + poly('92,96 110,80 128,96', P, I, 2.4), 0, 0.35, 10)
  + [[66, 78, 4, 6], [166, 42, 206, 30], [110, 106, 70, 132]].map(([x, y, lx, ly], i) => drawOn(line(`M${x} ${y} L${lx} ${ly}`, R, 2.4), 0.4 + i * 0.15, 0.55 + i * 0.15)).join('')
  + [[4, 4, 28], [180, 20, 54], [44, 130, 46]].map(([x, y, w], i) => appear(rect(x, y, w, 14, { f: W, s: R, w: 2.2, rx: 3 }) + bar(x + 6, y + 5, w - 12, R, 4), 0.55 + i * 0.15, 0.75 + i * 0.15, 6)).join(''), 'A framed picture with hand-written labels');

// ---------- the hero: a cabinet of nine drawers, one open with cards rising out of it ----------
export const cabinet = () => {
  const drawers = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = 20 + c * 88, y = 20 + r * 62, i = r * 3 + c, [a, b] = sl(i, 9, 0.28), open = i === 1;
    drawers.push(appear(rect(x, y, 82, 56, { f: WOOD2, s: '#2A1A0E', w: 3, rx: 4 }) + rect(x + 22, y + 9, 38, 15, { f: '#F1E5C4', s: BRASS, w: 2.4, rx: 2 }) + bar(x + 28, y + 15, 26, WOOD, 3.5) + rect(x + 28, y + 34, 26, 7, { f: BRASS, s: '#6B4E18', w: 1.8, rx: 3.5 }), a, b, 16)); }
  const cards = [[-14, 118, 0], [-4, 132, 1], [7, 146, 2], [16, 160, 3]].map(([rot, x, k]) => appear(`<g transform="rotate(${rot} ${x} 52)">${rect(x - 24, 4, 48, 60, { f: k === 3 ? '#F6F1E4' : '#FBF8F0', s: '#CDBF98', w: 2, rx: 3 })}${rect(x - 24, 4, 48, 10, { f: G, s: null, rx: 3 }) + bar(x - 17, 22, 34, '#B9C9B5', 4) + bar(x - 17, 32, 26, '#B9C9B5', 4)}${k === 3 ? rect(x - 14, 42, 28, 13, { f: 'none', s: R, w: 2, rx: 2 }) : ''}</g>`, 0.5 + k * 0.08, 0.75 + k * 0.08, 40));
  return svg(300, 226, `<g transform="translate(0 0)">${rect(8, 8, 284, 200, { f: '#4A3321', s: '#241508', w: 4, rx: 8 })}${drawers.join('')}</g>${cards.join('')}`, 'A card catalogue cabinet of nine drawers with index cards rising out of one');
};

// the mini picture for each group's key card: the first kind of the group
export const KEY_SCENES = { getting: checklist, stories: timeline, work: flowchart, thinking: matrix, analogies: analogy, numbers: chart, words: redline, rules: rulesLimits, pictures: sketchnote };
