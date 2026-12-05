// Storybook pictures for the prisoner's dilemma. SAME LOOK as the scrolling piece (noir procedural, then a game board):
// the base scenes are reused whole, placed as nested <svg>s on a 1200 x 800 page and REMAPPED so that a page's 0 -> 1
// is a slice [r0, r1] of the base scene's own timeline (their mv/drawOn --a/--b are rescaled). That keeps one source of
// pictures for both styles, and leaves room on each page for the words. New here: the cover's sliding rooms, the offer
// sheet (the words are typed ON it), the payoff grid with the words' table laid over it, the thought-bubble figure.
import * as B from '../prisoners-dilemma/scenes.js';
import { mv, appear, pop, drawOn, loop, svg } from '../../kit/scene.js';
import { uid, defs, path, box, dot, txt } from '../../kit/media.js';

const { INK, TYPE, be, ty, stamp, figure, tally, freeDoor } = B;
const PAPER = '#EDE6D6', LAMP = '#F5E6B8', RED = '#C8102E';
const n3 = (v) => +(+v).toFixed(3);
const remap = (s, r0, r1) => s.replace(/--a:(-?[\d.]+);--b:(-?[\d.]+)/g, (_, a, b) => `--a:${n3((a - r0) / (r1 - r0))};--b:${n3((b - r0) / (r1 - r0))}`);
// place a base scene (an <svg> string) at x,y,w,h on the page; vb = a different window onto it; r = [r0, r1] slice of its timeline
function place(str, x, y, w, h, o = {}) {
  const m = str.match(/^<svg viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>$/);
  const body = o.r ? remap(m[2], o.r[0], o.r[1]) : m[2];
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${o.vb || m[1]}" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
}
const page = (inner, alt) => svg(1200, 800, inner, alt);

// ---------- 0 cover: the two rooms slide together ----------
export function cover() {
  const L = place(B.rooms(), 570, 140, 300, 400, { vb: '0 0 600 800', r: [0, 0.2] });
  const R = place(B.rooms(), 870, 140, 300, 400, { vb: '600 0 600 800', r: [0, 0.2] });
  const s = mv(L, 0, 0.4, { x: -300, o: 0 }, {}) + mv(R, 0, 0.4, { x: 300, o: 0 }, {})
    + pop(stamp(870, 610, 'CASE FILE', RED, -5, 54), 0.5, 0.62, '50% 50%');
  return page(s, 'Two dark interrogation rooms slide together side by side, a wall between them, a lamp swinging over a silhouette in each, and a red stamp: case file.');
}

// ---------- 1 the story: both rooms, the lights come on ----------
export function rooms() {
  const s = place(B.rooms(), 150, 10, 900, 600, { r: [0, 0.2] }) + mv(box(150, 10, 900, 600, { fill: '#0E0E10' }), 0, 0.3, { o: 1 }, { o: 0 });
  return page(s, 'Two interrogation rooms side by side, a wall between them marked no talking. In each, a silhouette sits at a table under a swinging lamp.');
}

// ---------- 2 the offer: a sheet drops in, a copy goes to each room; the words are typed on it ----------
export function offer() {
  const g = uid('g');
  let s = defs(`<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${LAMP}" stop-opacity=".4"/><stop offset="1" stop-color="${LAMP}" stop-opacity=".03"/></linearGradient>`);
  const side = (cx) => loop(path(`M ${cx - 40} 0 L ${cx + 40} 0 L ${cx + 200} 640 L ${cx - 200} 640 Z`, { fill: `url(#${g})` }), 'sway', { origin: [cx, 0], dur: 7 })
    + figure(cx, 700, 1.0) + path(`M ${cx - 120} 700 L ${cx + 120} 700 L ${cx + 150} 774 L ${cx - 150} 774 Z`, { fill: '#2B2420', stroke: '#000', sw: 2 });
  s += mv(side(150) + side(1050), 0, 0.14, { o: 0, y: -30 }, {});
  s += mv(`<g transform="rotate(-1 600 310)">${box(262, 72, 700, 500, { fill: '#00000055', r: 2 })}${box(250, 60, 700, 500, { fill: PAPER, stroke: INK, sw: 2 })}${be(600, 122, 'THE OFFER  ·  THE SAME FOR BOTH', { size: 34, fill: '#6B6458' })}${path('M 280 140 L 920 140', { stroke: INK, sw: 2 })}</g>`, 0.1, 0.5, { y: -640, o: 0 }, {});
  const mini = (x, rot) => `<g transform="rotate(${rot} ${x + 35} 675)">${box(x, 650, 70, 50, { fill: PAPER, stroke: INK, sw: 2 })}${path(`M ${x + 10} 664 L ${x + 60} 664 M ${x + 10} 676 L ${x + 60} 676 M ${x + 10} 688 L ${x + 44} 688`, { stroke: '#8C8577', sw: 2 })}</g>`;
  s += mv(mini(115, -8), 0.45, 0.8, { x: 200, y: -170, o: 0, r: 20 }, {}) + mv(mini(1015, 8), 0.45, 0.8, { x: -200, y: -170, o: 0, r: -20 }, {});
  s += pop(stamp(600, 650, 'DECIDE ALONE', RED, 3, 44), 0.8, 0.9, '50% 50%');
  return page(s, 'Two silhouettes in separate rooms under lamps. A typed offer sheet drops in between them, the same for both; a copy slides to each room. Stamp: decide alone.');
}

// ---------- 3 the four outcomes: a case-file grid; the words' table is laid over it ----------
export const G = { x: 420, y: 185, cw: 330, ch: 260 };
function gcell(c, r) {
  const x = G.x + c * G.cw, y = G.y + r * G.ch, you = [[1, 10], ['free', 5]][r][c], par = [[1, 'free'], [10, 5]][r][c];
  const w = (v) => (v <= 1 ? 4 : v <= 5 ? 46 : 108);
  const side = (hx, v, who) => ty(hx + 82, y + 44, who, { size: 20, fill: '#6B6458' }) + (v === 'free' ? freeDoor(hx + 50, y + 125) : tally(hx + 82 - w(v) / 2, y + 125, v));
  return side(x, you, 'YOU') + side(x + G.cw / 2, par, 'PARTNER') + path(`M ${x + G.cw / 2} ${y + 24} L ${x + G.cw / 2} ${y + 170}`, { stroke: '#B8AE99', sw: 1.5, extra: ' stroke-dasharray="4 5"' });
}
export function grid() {
  let s = mv(box(90, 40, 1020, 720, { fill: PAPER, stroke: INK, sw: 2 }) + box(100, 50, 1000, 700, { stroke: '#B8AE99', sw: 1 }), 0, 0.18, { y: 60, o: 0 }, {});
  const gx2 = G.x + 2 * G.cw, gy2 = G.y + 2 * G.ch;
  s += drawOn(box(G.x, G.y, 2 * G.cw, 2 * G.ch, { stroke: INK, sw: 4 }) + path(`M ${G.x + G.cw} ${G.y} L ${G.x + G.cw} ${gy2} M ${G.x} ${G.y + G.ch} L ${gx2} ${G.y + G.ch}`, { stroke: INK, sw: 4 }) + path(`M ${G.x} ${G.y - 90} L ${gx2} ${G.y - 90} M ${G.x - 320} ${G.y} L ${G.x - 320} ${gy2}`, { stroke: '#B8AE99', sw: 2 }), 0.1, 0.34);
  [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([c, r], i) => {
    const a = 0.3 + i * 0.13;
    s += pop(box(G.x + c * G.cw + 4, G.y + r * G.ch + 4, G.cw - 8, G.ch - 8, { fill: i === 3 ? '#F3D3D3' : i === 0 ? LAMP : '#EADFC8', extra: ' opacity=".7"' }) + gcell(c, r), a, a + 0.1, '50% 50%');
  });
  return page(s, 'A case-file sheet with a 2 by 2 grid. Rows: you stay silent, you confess. Columns: your partner stays silent, your partner confesses. Years are drawn as tally marks, a door for free.');
}

// ---------- 4-6 why each confesses: the grid with best-response arrows, a prisoner thinking it through ----------
export function why(r0, r1) {
  const rm = (a) => n3((a - r0) / (r1 - r0));
  const strip = (x) => x.replace(/<text[^>]*><tspan[^>]*>(FREE BEATS 1 YEAR|5 BEATS 10)<\/tspan><\/text>/g, '');
  let sheetSvg = place(B.bestResponse(), 30, 20, 764, 660, { r: [r0, r1] });
  sheetSvg = strip(sheetSvg);
  const lab = (y, t, a, b) => appear(path(`M 52 ${y - 22} L 76 ${y - 22} L 64 ${y - 2} Z`, { fill: RED }) + txt(92, y, t, { font: TYPE, size: 28, fill: RED, anchor: 'start' }), +rm(a), +rm(b), 14);
  let s = mv(sheetSvg, 0, 0.16, { y: 40, o: 0 }, {});
  s += lab(726, 'FREE BEATS 1 YEAR', 0.1, 0.14) + lab(772, '5 BEATS 10', 0.42, 0.46);
  s += mv(`<ellipse cx="1030" cy="700" rx="130" ry="70" fill="${LAMP}" opacity=".1"/>` + figure(1030, 790, 0.85), 0.04, 0.26, { y: 90, o: 0 }, {});
  s += pop(dot(1040, 574, 12, { fill: '#F4F1EA', stroke: INK, sw: 3 }), 0.32, 0.38) + pop(dot(1032, 606, 8, { fill: '#F4F1EA', stroke: INK, sw: 3 }), 0.36, 0.42) + pop(dot(1026, 632, 5, { fill: '#F4F1EA', stroke: INK, sw: 3 }), 0.4, 0.46);
  return page(s, 'The case-file grid with arrows: lamplight on one column of your partner’s choice, an arrow down from staying silent to confessing. A prisoner sits thinking, a thought bubble above his head.');
}

// ---------- 7 the dilemma ----------
export function dilemma() {
  const s = mv(place(B.dilemma(), 30, 20, 764, 660, { r: [0, 0.44] }), 0, 0.14, { y: 40, o: 0 }, {});
  return page(s, 'The same grid in shadow: the bottom-right cell, both confess, 5 years each, lit red; the top-left, both silent, 1 year each, glowing. A red frame draws around the whole grid.');
}

// ---------- 8-10 it's everywhere: three case folders, one arrives per page ----------
export function everywhere(r0, r1, first) {
  let s = [0, 1, 2].map((i) => box(150 + (60 + 380 * i) * 0.75, 122, 255, 412, { stroke: '#8C8577', sw: 3, r: 10, extra: ' stroke-dasharray="12 10" opacity=".7"' })).join('')
    + place(B.everywhere(), 150, 10, 900, 570, { r: [r0, r1] });
  if (first) s = mv(s, 0, 0.1, { o: 0 }, {});
  return page(s, 'Case folders, each holding the same 2 by 2 shape: two shops cutting prices, two countries building weapons, athletes doping. In each, both grabbing is circled: each grabs, both lose.');
}

// ---------- 11-13 the way out: a game board ----------
export function again(r0, r1, x, y, w, h, vb) {
  return page(mv(place(B.playAgain(), x, y, w, h, { r: [r0, r1], vb }).replace('>R8</tspan>', '></tspan>'), 0, 0.08, { o: 0 }, {}), 'A game board: pawns hop along round tiles, the same players meeting again; then Axelrod’s tournament, every strategy playing every other, with Tit for Tat as the winner.');
}
export function echo() {
  const s = mv(place(B.playAgain(), 0, 470, 1200, 220, { vb: '0 430 1200 220', r: [0.69, 0.93] }), 0, 0.1, { o: 0 }, {})
    + appear(txt(640, 735, 'an echo, one move behind', { font: "'Fredoka', 'Nunito', sans-serif", size: 30, weight: 600, fill: '#D8F0E3' }), 0.86, 0.96);
  return page(s, 'Two rows of moves, theirs and Tit for Tat’s: the second row is the first, one move behind, an echo.');
}

// ---------- 14-15 what made it work ----------
export function traitCards() {
  return page(mv(place(B.traits(), 30, 290, 1140, 182, { vb: '40 80 1140 182', r: [0, 0.2] }), 0, 0.06, { o: 0 }, {}), 'Four game cards flip over: a smile (nice), crossed swords (retaliatory), a heart (forgiving), an eye (clear).');
}
export function shadow() {
  return page(mv(place(B.traits(), 0, 290, 1200, 510, { vb: '0 250 1200 510', r: [0.5, 0.62] }), 0, 0.1, { o: 0 }, {}), 'A lamp shines from behind a stack of future rounds, next week, next month, next year, casting a long shadow over a pawn on today: the shadow of the future.');
}

// ---------- 16 the takeaway ----------
export function end() {
  return page(mv(place(B.boardEnd(), 150, 20, 900, 420, { r: [0, 0.9] }), 0, 0.08, { o: 0 }, {}), 'The 2 by 2 grid becomes a wooden game board. Two pawns move together from both confess to both silent. Chips: meet again, keep score, be nice, retaliatory, forgiving, clear.');
}
