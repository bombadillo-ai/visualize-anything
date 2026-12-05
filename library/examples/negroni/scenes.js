// The pictures of the Negroni piece. Look: a 1950s-60s Milan aperitivo poster: flat bold shapes, strong diagonals, one thick
// black outline on glass, halftone shading, a limited palette (Campari red, deep orange, bottle green, black, pale page colours).
// Method under the text: a flat-lay of what you need, the 1:1:1 ratio as three equal bands (and a jug that scales it),
// the build order as numbered steps in one glass, a colour scale and a stirred-versus-shaken comparison, the garnish as a
// move (twist, mist, rub, drop) and the family as a swap tree.
// Timing: with n cards, card k's motion runs in [k/n, (k+0.45)/n].
import { mv, appear, pop, enter, fadeOut, drawOn, loop, svg } from '../../kit/scene.js';
import { uid, defs, path, box, dot, txt, dotPat } from '../../kit/media.js';

const OSW = "'Oswald', 'Bebas Neue', Impact, sans-serif", PLAY = "'Playfair Display', Georgia, serif";
const INK = '#151515', RED = '#D62A1F', DEEP = '#8E1118', WINE = '#6A1020', GREEN = '#2F8F5B', GINC = '#BCE4CE';
const ORANGE = '#F28A1E', ORANGE2 = '#FFC46B', CREAM = '#FFF4E8', ESP = '#2A1810', SKY = '#BFE0F0', ICE = 'rgba(226,244,252,.5)';
const lab = (x, y, t, o = {}) => txt(x, y, t, { font: OSW, size: 30, fill: INK, weight: 500, ...o });
const ital = (x, y, t, o = {}) => txt(x, y, t, { font: PLAY, size: 30, fill: INK, extra: ' font-style="italic"', ...o });

// ---------- drawing kit ----------
function glass(cx, y0, wt, wb, h, o = {}) {
  const wall = o.wall ?? 12, base = o.base ?? 26, id = uid('gl'), LN = o.line ?? INK;
  const half = (y) => wt / 2 + (wb / 2 - wt / 2) * ((y - y0) / h);
  const yi = y0 + h - base;
  const interior = `M ${cx - (half(y0) - wall)} ${y0 - 4} L ${cx + (half(y0) - wall)} ${y0 - 4} L ${cx + (half(yi) - wall)} ${yi} L ${cx - (half(yi) - wall)} ${yi} Z`;
  const defsStr = `<clipPath id="${id}"><path d="${interior}"/></clipPath>`;
  const outer = `M ${cx - wt / 2} ${y0} L ${cx + wt / 2} ${y0} L ${cx + wb / 2} ${y0 + h} L ${cx - wb / 2} ${y0 + h} Z`;
  const walls =
    path(outer, { fill: o.tint ?? 'rgba(255,255,255,.07)', stroke: LN, sw: 6 }) +
    path(`M ${cx - (half(yi) - wall)} ${yi} L ${cx + (half(yi) - wall)} ${yi} L ${cx + wb / 2 - 3} ${y0 + h - 3} L ${cx - wb / 2 + 3} ${y0 + h - 3} Z`, { fill: 'rgba(255,255,255,.5)' }) +
    path(`M ${cx - (half(yi) - wall)} ${yi} L ${cx + (half(yi) - wall)} ${yi}`, { stroke: LN, sw: 4 }) +
    path(`M ${cx - wt / 2 + 26} ${y0 + 30} L ${cx - wb / 2 + 32} ${y0 + h - 50}`, { stroke: '#fff', sw: 9, extra: ' opacity=".55"' });
  return { id, cx, y0, h, wt, wb, yi, defs: defsStr, walls, half: (y) => half(y) - wall, clip: (inner) => `<g clip-path="url(#${id})">${inner}</g>` };
}
const cube = (x, y, s) => box(x, y, s, s, { fill: ICE, stroke: '#7FB6D2', sw: 4, r: 12 }) + path(`M ${x + s * 0.18} ${y + s * 0.3} L ${x + s * 0.18} ${y + s * 0.18} L ${x + s * 0.42} ${y + s * 0.18}`, { stroke: '#fff', sw: 7 }) + path(`M ${x + s * 0.62} ${y + s * 0.82} L ${x + s * 0.82} ${y + s * 0.82} L ${x + s * 0.82} ${y + s * 0.62}`, { stroke: '#fff', sw: 4, extra: ' opacity=".7"' });
function halfSlice(cx, cy, r, rot = 0) {
  let s = path(`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z`, { fill: ORANGE, stroke: INK, sw: 4 });
  s += path(`M ${cx - r + 11} ${cy - 2} A ${r - 11} ${r - 11} 0 0 1 ${cx + r - 11} ${cy - 2} Z`, { fill: ORANGE2 });
  for (const a of [30, 60, 90, 120, 150]) { const q = (a * Math.PI) / 180; s += path(`M ${cx} ${cy - 3} L ${cx + (r - 14) * Math.cos(q)} ${cy - 3 - (r - 14) * Math.sin(q)}`, { stroke: CREAM, sw: 5 }); }
  return `<g transform="rotate(${rot} ${cx} ${cy})">${s}</g>`;
}
const peelShape = (x, y, len = 200) => {
  const d = `M ${x} ${y} C ${x + len * 0.2} ${y - 36} ${x + len * 0.35} ${y + 36} ${x + len * 0.5} ${y} S ${x + len * 0.82} ${y - 36} ${x + len} ${y}`;
  return path(d, { stroke: ORANGE, sw: 24 }) + path(d, { stroke: INK, sw: 2, extra: ' opacity=".0"' }) + path(d, { stroke: ORANGE2, sw: 7 });
};
function bottle(cx, base, w, h, color, nw, capH = 22) {
  const yT = base - h, yS = base - h * 0.52;
  const body = `M ${cx - w / 2} ${base} L ${cx - w / 2} ${yS} Q ${cx - w / 2} ${yS - 34} ${cx - nw / 2} ${yS - 64} L ${cx - nw / 2} ${yT + capH} L ${cx + nw / 2} ${yT + capH} L ${cx + nw / 2} ${yS - 64} Q ${cx + w / 2} ${yS - 34} ${cx + w / 2} ${yS} L ${cx + w / 2} ${base} Z`;
  return path(body, { fill: color, stroke: INK, sw: 5 }) + box(cx - nw / 2 - 4, yT, nw + 8, capH, { fill: INK, r: 4 }) +
    box(cx - w / 2 + 9, yS + 26, w - 18, h * 0.26, { fill: CREAM, stroke: INK, sw: 3 }) +
    path(`M ${cx - w / 2 + 16} ${yS - 10} L ${cx - w / 2 + 16} ${base - 14}`, { stroke: '#fff', sw: 8, extra: ' opacity=".4"' });
}
const badge = (x, y, n, c = RED) => dot(x, y, 38, { fill: c, stroke: INK, sw: 4 }) + txt(x, y + 16, n, { font: OSW, size: 46, weight: 700, fill: CREAM });
const arrowD = (x1, y1, x2, y2, c = INK, w = 6) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 20; return path(`M ${x1} ${y1} L ${x2} ${y2}`, { stroke: c, sw: w }) + path(`M ${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)} L ${x2} ${y2} L ${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)}`, { stroke: c, sw: w }); };
const ellipseShadow = (cx, y, rx) => `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="14" fill="${INK}" opacity=".13"/>`;
// the drink: deep red at the bottom, glowing red at the top, with halftone dots
function drink(g, topY, id1) {
  const lg = uid('lg'), hp = uid('hp'), hm = uid('hm'), hmask = uid('hk');
  const d = defs(`<linearGradient id="${lg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F04A2C"/><stop offset=".5" stop-color="${RED}"/><stop offset="1" stop-color="#7A0D17"/></linearGradient>`, dotPat(hp, '#4A0710', 3.2, 12, 25),
    `<linearGradient id="${hm}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${hmask}"><rect x="${g.cx - 400}" y="${topY}" width="800" height="${g.yi - topY}" fill="url(#${hm})"/></mask>`);
  return d + g.clip(box(g.cx - 400, topY, 800, g.yi - topY + 10, { fill: `url(#${lg})` }) + `<g mask="url(#${hmask})">${box(g.cx - 400, topY, 800, g.yi - topY + 10, { fill: `url(#${hp})` })}</g>`);
}

// ---------- hero: a big poster glass; the light and the diagonals drift with the mouse ----------
export function hero() {
  const g = glass(600, 130, 400, 316, 530);
  const top = 250;
  let s = defs(g.defs);
  s += `<g class="mx" style="--d:-60">${path('M 60 640 L 1140 170 L 1140 262 L 60 732 Z', { fill: ORANGE })}${path('M 60 560 L 1140 90 L 1140 120 L 60 590 Z', { fill: INK })}${dot(980, 190, 130, { fill: '#F9C2B8' })}</g>`;
  s += ellipseShadow(600, 678, 250);
  s += drink(g, top);
  s += g.clip(cube(500, 360, 200) + `<g class="mx" style="--d:70">${path('M 380 120 L 450 120 L 400 700 L 330 700 Z', { fill: '#fff', extra: ' opacity=".22"' })}</g>`);
  s += g.walls;
  s += halfSlice(792, 142, 100, -24);
  s += `<g transform="translate(150 610)">${loop(dot(0, 0, 116, { fill: RED, stroke: INK, sw: 5 }) + txt(0, 14, '1 : 1 : 1', { font: OSW, size: 54, weight: 700, fill: CREAM }) + txt(0, 56, 'equal parts', { font: PLAY, size: 26, fill: CREAM, extra: ' font-style="italic"' }), 'sway', { origin: [150, 610], dur: 5 })}</g>`;
  return svg(1200, 800, s, 'A big poster-style Negroni in a short glass: deep red drink with halftone shading, one large ice cube, and a half slice of orange on the rim, against bold orange and black diagonals. A red badge reads 1 : 1 : 1, equal parts.');
}

// ---------- what you need: a flat-lay of six items with their amounts ----------
export function needs() {
  const cols = [220, 600, 980];
  let s = '';
  const items = [
    { cx: cols[0], icon: bottle(cols[0], 300, 96, 270, GREEN, 34), name: 'Gin', amt: '30 ml (1 oz)' },
    { cx: cols[1], icon: bottle(cols[1], 300, 128, 240, RED, 46), name: 'Campari', amt: '30 ml (1 oz)' },
    { cx: cols[2], icon: bottle(cols[2], 300, 112, 250, WINE, 40), name: 'Sweet red vermouth', amt: '30 ml (1 oz)' },
  ];
  items.forEach((it, i) => { s += pop(ellipseShadow(it.cx, 306, 90) + it.icon + lab(it.cx, 352, it.name, { size: 38, weight: 600 }) + lab(it.cx, 388, it.amt, { size: 28, weight: 400, fill: DEEP }), i * 0.06, i * 0.06 + 0.1, '50% 100%'); });
  const g = glass(cols[2], 450, 150, 122, 150, { wall: 9, base: 20 });
  const row2 = [
    { cx: cols[0], icon: cube(cols[0] - 75, 470, 130) + `<g transform="translate(40 -20)">${cube(cols[0] - 105, 560, 80)}</g>`, name: 'Ice', amt: 'plenty, ideally one large cube' },
    { cx: cols[1], icon: halfSlice(cols[1] - 60, 580, 80, -10) + peelShape(cols[1] + 20, 590, 110).replace(/stroke-width="24"/, 'stroke-width="18"'), name: 'Orange', amt: 'a half slice, or a strip of peel' },
    { cx: cols[2], icon: defs(g.defs) + g.walls, name: 'Glass', amt: 'a short tumbler\n(an old-fashioned or rocks glass)' },
  ];
  row2.forEach((it, i) => { s += pop(it.icon + lab(it.cx, 662, it.name, { size: 36, weight: 600 }) + lab(it.cx, 698, it.amt, { size: 26, weight: 400, fill: DEEP }), 0.18 + i * 0.06, 0.28 + i * 0.06, '50% 100%'); });
  return svg(1200, 800, s, 'A flat-lay of everything for one drink, with amounts: gin, Campari and sweet red vermouth, each 30 ml (1 oz); plenty of ice, ideally one large cube; an orange, a half slice or a strip of peel; and a short tumbler, an old-fashioned or rocks glass.');
}

// ---------- 1 equal parts: three equal bands, 1 : 1 : 1, and a jug that scales it ----------
function bandsIn(g, colors, a, b) {
  const top = g.y0 + 62, n = colors.length, hb = (g.yi - top) / n;
  return colors.map((c, i) => mv(box(g.cx - 400, g.yi - hb * (i + 1), 800, hb + 2, { fill: c }), a + i * 0.035, b + i * 0.035, { y: hb * 1.4, o: 0 }, {})).join('');
}
export function ratio() {
  const BAND = [GINC, RED, WINE];
  let s = '';
  const nums = [[330, GREEN, 'gin'], [600, RED, 'Campari'], [870, WINE, 'sweet vermouth']];
  nums.forEach(([x, c, name], i) => { s += pop(txt(x, 196, '1', { font: OSW, size: 150, weight: 700, fill: c }) + lab(x, 284, name, { size: 36, weight: 500 }), 0.0 + i * 0.045, 0.07 + i * 0.045, '50% 100%'); });
  s += appear(txt(465, 160, ':', { font: OSW, size: 100, weight: 700, fill: INK }) + txt(735, 160, ':', { font: OSW, size: 100, weight: 700, fill: INK }), 0.1, 0.15, 10);
  // the glass, three equal bands; in card 2 it slides left to make room for the jug
  const g = glass(600, 420, 220, 178, 280, { wall: 10, base: 22 });
  const gl = defs(g.defs) + ellipseShadow(600, 706, 130) + g.clip(bandsIn(g, BAND, 0.05, 0.14)) + g.walls;
  s += mv(gl, 0.5, 0.7, {}, { x: -300 });
  s += appear(lab(300, 752, 'one drink', { size: 36, weight: 600 }), 0.55, 0.7, 10);
  // the jug, the same three bands
  const j = glass(880, 350, 320, 270, 360, { wall: 12, base: 26 });
  const handle = path('M 1040 420 C 1140 400 1150 570 1030 610', { stroke: INK, sw: 22 }) + path('M 1040 420 C 1140 400 1150 570 1030 610', { stroke: CREAM, sw: 9 });
  let jug = defs(j.defs) + handle + ellipseShadow(880, 716, 190) + j.clip(bandsIn(j, BAND, 0.5, 0.6)) + j.walls;
  s += mv(jug, 0.5, 0.7, { o: 0, y: 20 }, {});
  s += appear(lab(880, 752, 'ten drinks', { size: 36, weight: 600 }), 0.58, 0.72, 10);
  s += appear(lab(580, 560, 'same ratio', { size: 36, fill: DEEP }) + arrowD(480, 600, 680, 600, INK, 5) + arrowD(680, 600, 480, 600, INK, 5), 0.6, 0.72, 10);
  return svg(1200, 800, s, 'Three big ones, 1 : 1 : 1, in green, red and wine for gin, Campari and sweet vermouth. Below, a glass holds three equal bands of the same colours. A jug beside it holds the same three equal bands: the same ratio makes one drink or ten.');
}

// ---------- 2 build it over ice: numbered steps in one glass ----------
export function build() {
  const g = glass(420, 250, 320, 262, 440, { wall: 12, base: 28 });
  let s = defs(g.defs) + ellipseShadow(420, 698, 190);
  const hb = (g.yi - 330) / 3;
  const bands = [[GINC, 0.25, 0.3], [RED, 0.285, 0.335], [WINE, 0.32, 0.3625]].map(([c, a, b], i) => mv(box(g.cx - 400, g.yi - hb * (i + 1), 800, hb + 2, { fill: c }), a, b, { y: hb * 1.3, o: 0 }, {})).join('');
  const stirred = mv(box(g.cx - 400, g.yi - hb * 3, 800, hb * 3 + 2, { fill: '#8E1B1B' }), 0.52, 0.6, { o: 0 }, {});
  s += g.clip(bands + stirred);
  s += mv(cube(g.cx - 85, g.yi - 172, 170), 0, 0.1125, { y: -330, o: 0 }, {});
  s += g.walls;
  // the pours are named at the bands
  [['gin', 0.27], ['Campari', 0.295], ['vermouth', 0.32]].forEach(([t, a], i) => { s += appear(lab(228, g.yi - hb * (i + 0.5) + 12, t, { size: 36, weight: 500, anchor: 'end' }), a, a + 0.04, 10); });
  // frost on the outside of the glass (step 3)
  let fr = ''; const rr = (i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
  for (let i = 0; i < 34; i++) { const y = 400 + rr(i) * 250, hw = g.half(y) + 6; const sx = (rr(i + 50) < 0.5 ? -1 : 1) * (hw - rr(i + 99) * 10); fr += dot(420 + sx, y, 3 + rr(i + 7) * 3, { fill: '#fff', stroke: '#7FB6D2', sw: 1.5 }); }
  s += appear(fr, 0.54, 0.6125, 0) + appear(lab(420, 752, 'the outside feels cold', { size: 34, fill: '#2F6F93' }), 0.56, 0.6125, 8);
  // the bar spoon (step 3)
  const spoon = path('M 560 110 L 432 560', { stroke: '#8B8B8B', sw: 9 }) + path('M 542 170 C 530 190 550 200 538 222 C 526 244 546 254 534 276', { stroke: INK, sw: 4 }) + `<ellipse cx="428" cy="572" rx="22" ry="12" fill="#8B8B8B" stroke="${INK}" stroke-width="4"/>`;
  s += appear(loop(spoon, 'sway', { origin: [560, 110], dur: 3 }), 0.5, 0.55, 0);
  // the numbered steps
  s += appear(badge(730, 105, '1') + lab(792, 124, 'ice', { size: 52, weight: 600, anchor: 'start' }), 0, 0.07, 18);
  s += appear(badge(730, 215, '2') + lab(792, 234, 'pour', { size: 52, weight: 600, anchor: 'start' }), 0.25, 0.3, 18);
  s += appear(badge(730, 325, '3') + lab(792, 344, 'stir', { size: 52, weight: 600, anchor: 'start' }), 0.5, 0.55, 18);
  // stopwatch with the 20 to 30 second slice
  const wx = 1040, wy = 330, wr = 70, P = (deg, r = wr) => [wx + r * Math.sin((deg * Math.PI) / 180), wy - r * Math.cos((deg * Math.PI) / 180)];
  const [x1, y1] = P(120), [x2, y2] = P(180);
  let sw = dot(wx, wy, wr, { fill: CREAM, stroke: INK, sw: 6 }) + path(`M ${wx} ${wy} L ${x1} ${y1} A ${wr} ${wr} 0 0 1 ${x2} ${y2} Z`, { fill: ORANGE }) + box(wx - 12, wy - wr - 22, 24, 15, { fill: INK, r: 3 });
  for (let d = 0; d < 360; d += 30) { const [a, b] = P(d, wr - 4), [c, e] = P(d, wr - 15); sw += path(`M ${a} ${b} L ${c} ${e}`, { stroke: INK, sw: 3 }); }
  sw += path(`M ${wx} ${wy} L ${P(150, 52)[0]} ${P(150, 52)[1]}`, { stroke: INK, sw: 4 }) + dot(wx, wy, 6, { fill: INK });
  s += pop(sw, 0.52, 0.6125, '50% 50%') + appear(lab(700, 450, 'about 20 to 30 seconds', { size: 36, anchor: 'start' }), 0.56, 0.6125, 8);
  // the other way: a mixing glass, then strain over fresh ice
  const m = glass(820, 530, 130, 108, 140, { wall: 9, base: 16 }), sg = glass(1070, 570, 140, 114, 100, { wall: 9, base: 14 });
  let alt = defs(m.defs, sg.defs) + m.clip(box(700, 590, 240, 100, { fill: RED })) + m.walls + sg.clip(box(960, 622, 220, 80, { fill: RED })) + cube(1038, 614, 56).replace('rx="12"', 'rx="7"') + sg.walls + arrowD(905, 620, 985, 626, INK, 6) + ital(700, 545, 'or', { size: 44, anchor: 'end' }) + lab(820, 725, 'mixing glass', { size: 34 }) + lab(1070, 725, 'strain over\nfresh ice', { size: 34 });
  s += appear(alt, 0.75, 0.8625, 14);
  return svg(1200, 800, s, 'One short glass, built in numbered steps. 1: a large ice cube drops in. 2: three pours, gin, Campari and vermouth, rise as equal bands. 3: a bar spoon stirs, the glass frosts on the outside, and a stopwatch marks about 20 to 30 seconds. The alternative: stir in a mixing glass and strain over fresh ice.');
}

// ---------- 3 what it should look like: a colour scale, then stirred against shaken ----------
function redGlass(cx, cloudy) {
  const g = glass(cx, 130, 380, 310, 560, { wall: 13, base: 30, line: CREAM });
  let s = defs(g.defs) + ellipseShadow(cx, 696, 220);
  if (!cloudy) s += drink(g, 250);
  else {
    const cl = uid('cl');
    s += defs(`<linearGradient id="${cl}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9908A"/><stop offset="1" stop-color="#A5524D"/></linearGradient>`) + g.clip(box(cx - 400, 250, 800, g.yi - 240, { fill: `url(#${cl})` }) + [[-80, 300, 40], [30, 380, 52], [-20, 460, 44], [70, 330, 30], [-100, 520, 50], [60, 530, 38], [0, 290, 30], [-60, 400, 28]].map(([x, y, r]) => dot(cx + x, y, r, { fill: '#F1D6D0', extra: ' opacity=".55"' })).join(''));
  }
  s += g.clip(cube(cx - 100, 380, 200) + `<path d="M ${cx - 140} 150 L ${cx - 80} 150 L ${cx - 120} 690 L ${cx - 180} 690 Z" fill="#fff" opacity=".18"/>`) + g.walls;
  return s;
}
export function look() {
  const sg = uid('sg');
  let s = loop(dot(320, 400, 260, { fill: '#FF6A3D', extra: ' opacity=".15"' }), 'pulse', { dur: 4, origin: [320, 400] }) + redGlass(320, false);
  let scale = defs(`<linearGradient id="${sg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF5A33"/><stop offset=".45" stop-color="${RED}"/><stop offset="1" stop-color="#6A0B14"/></linearGradient>`) + box(640, 160, 90, 520, { fill: `url(#${sg})`, stroke: CREAM, sw: 5, r: 14 });
  scale += lab(760, 215, 'glowing where', { size: 30, fill: CREAM, anchor: 'start' }) + lab(760, 252, 'the light comes through', { size: 30, fill: CREAM, anchor: 'start' });
  scale += lab(760, 620, 'darker at the', { size: 30, fill: CREAM, anchor: 'start' }) + lab(760, 657, 'bottom of the glass', { size: 30, fill: CREAM, anchor: 'start' });
  s += mv(mv(scale, 0, 0.1, { x: 20, o: 0 }, {}), 0.5, 0.6, {}, { o: 0 });
  // card 2: stirred (the glass on the left) against shaken
  const shaken = redGlass(880, true) + path('M 700 200 L 1060 660 M 1060 200 L 700 660', { stroke: '#FF4A3D', sw: 16 });
  s += mv(shaken, 0.5, 0.6125, { o: 0 }, {});
  s += appear(lab(320, 748, 'stirred: clear', { size: 36, fill: CREAM, weight: 600 }), 0.5, 0.6125, 8);
  s += appear(lab(880, 748, 'shaken: cloudy', { size: 36, fill: CREAM, weight: 600 }), 0.5, 0.6125, 8);
  return svg(1200, 800, s, 'A Negroni glass glowing deep red on a dark ground, beside a colour scale from glowing red at the top, where the light comes through, to dark red at the bottom. Then the clear stirred drink stands beside a shaken one, which is cloudy and crossed out.');
}

// ---------- 4 garnish with orange: the move, in four beats ----------
export function garnish() {
  const g = glass(660, 330, 300, 244, 360, { wall: 12, base: 26 });
  let s = defs(g.defs) + ellipseShadow(660, 698, 190) + drink(g, 390) + g.clip(cube(560, 520, 160)) + g.walls;
  // surface mist (beat 2)
  s += appear(`<ellipse cx="660" cy="392" rx="120" ry="9" fill="${ORANGE}" opacity=".7"/>`, 0.3, 0.3625, 0);
  // the two garnishes, side by side at the left (beat 1)
  s += pop(halfSlice(230, 330, 86, 0) + lab(230, 378, 'half slice', { size: 36 }), 0, 0.1, '50% 100%');
  s += appear(ital(230, 470, 'or', { size: 40 }), 0.02, 0.1, 6);
  // the peel, moving: over the drink (beat 2), to the rim (3), dropped in (3)
  const peel = peelShape(130, 560, 200);
  const moved = mv(mv(mv(peel, 0.25, 0.3625, {}, { x: 430, y: -340 }), 0.5, 0.5562, {}, { x: 140, y: 60 }), 0.5562, 0.6125, {}, { x: -140, y: 120 });
  s += pop(peelShape(130, 560, 200) + lab(230, 650, 'strip of peel', { size: 36 }), 0, 0.1, '50% 100%');
  s += appear(moved, 0, 0.1, 0);
  // mist droplets (beat 2)
  let mist = ''; const pts = [[610, 250], [650, 270], [690, 255], [630, 300], [675, 310], [720, 285], [600, 330], [705, 345], [655, 345], [740, 330]];
  pts.forEach(([x, y]) => { mist += dot(x, y, 6, { fill: ORANGE }); });
  mist += path('M 640 240 L 625 262 M 680 240 L 690 266 M 715 250 L 735 272', { stroke: ORANGE, sw: 5 });
  s += mv(mv(mist, 0.28, 0.3625, { o: 0, y: -20 }, {}), 0.5, 0.55, {}, { o: 0 });
  s += appear(badge(830, 224, '1', RED).replace('r="38"', 'r="26"').replace('font-size="46"', 'font-size="32"') + lab(878, 218, 'twist: the oils', { size: 34, anchor: 'start' }) + lab(878, 258, 'mist the surface', { size: 34, anchor: 'start' }), 0.3, 0.3625, 8);
  // rub the rim, drop it in (beat 3)
  s += drawOn(path('M 520 304 Q 660 262 800 304', { stroke: ORANGE, sw: 8 }), 0.5, 0.56) + appear(path('M 776 280 L 804 306 L 770 322', { stroke: ORANGE, sw: 8 }), 0.54, 0.56, 0);
  s += appear(badge(830, 322, '2', RED).replace('r="38"', 'r="26"').replace('font-size="46"', 'font-size="32"') + lab(878, 334, 'rub it round the rim', { size: 34, anchor: 'start' }) + badge(830, 406, '3', RED).replace('r="38"', 'r="26"').replace('font-size="46"', 'font-size="32"') + lab(878, 418, 'drop it in', { size: 34, anchor: 'start' }), 0.54, 0.6125, 8);
  // beat 4: the smell
  const aroma = [0, 1, 2].map((i) => path(`M ${620 + i * 40} 280 C ${600 + i * 40} 240 ${650 + i * 40} 220 ${630 + i * 40} 180 C ${612 + i * 40} 150 ${650 + i * 40} 130 ${634 + i * 40} 100`, { stroke: ORANGE, sw: 7 })).join('');
  s += appear(loop(aroma, 'drift', { dur: 7 }), 0.75, 0.8625, 20) + appear(lab(790, 120, 'the orange smell', { size: 40, anchor: 'start', weight: 600 }), 0.78, 0.8625, 8);
  return svg(1200, 800, s, 'The finished red drink in a short glass. Two garnishes sit at the left: a half slice of orange, or a strip of peel. The peel moves over the drink where orange oil droplets mist the surface, circles the rim, and drops in. Curls of orange smell then rise from the glass.');
}

// ---------- 5 swap one part: a family tree ----------
function miniGlass(cx, y0, wt, wb, h, colors, bubbles) {
  const g = glass(cx, y0, wt, wb, h, { wall: 9, base: 20 }), hb = (g.yi - (y0 + 20)) / 3;
  let s = defs(g.defs) + g.clip(colors.map((c, i) => box(cx - 200, g.yi - hb * (i + 1), 400, hb + 2, { fill: c })).join('') + (bubbles ? [[-30, 0.6], [14, 0.8], [-8, 0.35], [30, 0.5], [-34, 0.2]].map(([x, f]) => dot(cx + x, g.yi - hb * f, 5, { stroke: '#fff', sw: 2.5 })).join('') : '')) + g.walls;
  return { s, g };
}
export function family() {
  const AMBER = '#C77A1C', SODA = '#CDE9F4', BUB = '#F5E0A0';
  let s = '';
  const par = miniGlass(600, 30, 200, 164, 230, [GINC, RED, WINE]);
  s += par.s;
  s += lab(740, 100, 'sweet vermouth', { size: 32, anchor: 'start' }) + lab(740, 160, 'Campari', { size: 32, anchor: 'start' }) + lab(740, 220, 'gin', { size: 32, anchor: 'start', weight: 700, fill: GREEN });
  s += lab(600, 312, 'NEGRONI', { size: 48, weight: 700, ls: 3 });
  s += appear(`<ellipse cx="600" cy="224" rx="122" ry="32" fill="none" stroke="${RED}" stroke-width="5" stroke-dasharray="10 8"/>` + lab(450, 232, 'swap one part', { size: 36, anchor: 'end', fill: RED }), 0.02, 0.1, 8);
  const xs = [200, 600, 1000];
  xs.forEach((x, i) => { s += drawOn(path(`M 600 332 C 600 358 ${x} 350 ${x} 378`, { stroke: INK, sw: 5 }), 0.06 + i * 0.03, 0.14 + i * 0.03); });
  const swaps = [['bourbon or rye', 'whiskey'], ['soda water (and', 'serve it taller)'], ['sparkling wine', '']];
  xs.forEach((x, i) => { s += appear(lab(x, 412, swaps[i][0], { size: 34, weight: 500 }) + (swaps[i][1] ? lab(x, 450, swaps[i][1], { size: 34, weight: 500 }) : ''), 0.08 + i * 0.025, 0.15 + i * 0.025, 8); });
  const kids = [
    { x: xs[0], m: miniGlass(xs[0], 520, 190, 154, 190, [AMBER, RED, WINE]), name: 'BOULEVARDIER' },
    { x: xs[1], m: miniGlass(xs[1], 480, 190, 154, 230, [SODA, RED, WINE], true), name: 'AMERICANO' },
    { x: xs[2], m: miniGlass(xs[2], 520, 190, 154, 190, [BUB, RED, WINE], true), name: 'NEGRONI SBAGLIATO' },
  ];
  kids.forEach((k, i) => { s += pop(k.m.s + lab(k.x, 752, k.name, { size: 38, weight: 700, ls: 1 }), 0.5 + i * 0.05, 0.575 + i * 0.05, '50% 100%'); });
  return svg(1200, 800, s, 'A family tree. At the top, the Negroni as three bands: gin, Campari, sweet vermouth, with the gin band marked as the one to swap. Three branches lead down: bourbon or rye whiskey instead of gin gives a Boulevardier; soda water, served taller, gives an Americano; sparkling wine gives a Negroni Sbagliato.');
}

// ---------- finale ----------
export function finale() {
  const g = glass(600, 120, 300, 244, 360, { wall: 12, base: 26 });
  let s = defs(g.defs) + ellipseShadow(600, 488, 190) + drink(g, 190) + g.clip(cube(520, 310, 160)) + g.walls + halfSlice(738, 134, 82, -22);
  const chips = [
    { x: 240, icon: dot(0, 0, 54, { fill: RED, stroke: INK, sw: 4 }) + txt(0, 12, '1:1:1', { font: OSW, size: 38, weight: 700, fill: CREAM }), t: 'equal parts' },
    { x: 600, icon: cube(-40, -40, 80), t: 'one big ice cube' },
    { x: 960, icon: halfSlice(0, 24, 58, 0), t: 'finished with orange' },
  ];
  chips.forEach((c, i) => { s += pop(`<g transform="translate(${c.x} 610)">${c.icon}</g>` + lab(c.x, 718, c.t, { size: 32, weight: 600 }), 0.05 + i * 0.07, 0.15 + i * 0.07, '50% 50%'); });
  return svg(1200, 800, s, 'The finished Negroni, deep red with a big ice cube and a half slice of orange on the rim. Under it, three marks: equal parts, one big ice cube, finished with orange.');
}

// Helpers and colours, exported so other page styles of this text can reuse them (STYLES.md).
export { INK, ORANGE, OSW, arrowD, badge, bandsIn, bottle, cube, drink, ellipseShadow, glass, halfSlice, ital, lab, miniGlass, peelShape, redGlass };
