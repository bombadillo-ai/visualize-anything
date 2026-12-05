// The pictures of the history-of-AI piece. The idea: the drawing medium itself moves through history with the story.
// 1843 is an engraved book plate, 1950 a green-screen terminal, 1958 a newsprint comic, 1986 a blueprint, 2012 an
// election-night results board, 2013 pixel art, 2016 brush and ink, 2017 a clean modern screen, and the thread is letterpress.
// Timings follow the steps: with n steps, step k's motion runs in [k/n, (k+0.45)/n].
import { mv, appear, pop, enter, fadeOut, drawOn, loop, count, svg } from '../../kit/scene.js';
import { uid, hatchPat, crossPat, dotPat, gridPat, scanPat, defs, path, box, dot, txt, gearPath, brush, pixels, typed } from '../../kit/media.js';
import { rng } from '../../kit/hand.js';

const FELL = "'IM Fell English', Georgia, serif", FELLSC = "'IM Fell English SC', Georgia, serif", VT = "'VT323', monospace";
const BANG = "'Bangers', Impact, sans-serif", COMIC = "'Comic Neue', 'Comic Sans MS', sans-serif", OSW = "'Oswald', 'Arial Narrow', sans-serif";
const PIX = "'Press Start 2P', monospace", MINCHO = "'Shippori Mincho', Georgia, serif", GROT = "'Space Grotesk', Arial, sans-serif";
const MONO = "'IBM Plex Mono', monospace", SLAB = "'Alfa Slab One', Georgia, serif";
const rectD = (x, y, w, h) => `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`;

// ---------- 1843: an engraved book plate ----------
export function ada() {
  const ink = '#3A2817', mid = '#7A5A38', paper = '#F6EBD2', brass = '#C49A52', red = '#9E3524';
  const h1 = uid('h'), h2 = uid('h'), cx = uid('x'), clip = uid('c');
  let s = defs(hatchPat(h1, ink, 45, 6, 1.1), hatchPat(h2, ink, -30, 5, 0.9), crossPat(cx, ink, 6, 0.9), `<clipPath id="${clip}"><rect x="46" y="700" width="640" height="150"/></clipPath>`);
  // the plate: a double rule that engraves itself
  s += drawOn(path(rectD(30, 30, 1140, 840), { stroke: ink, sw: 3 }) + path(rectD(42, 42, 1116, 816), { stroke: ink, sw: 1.2 }), 0, 0.07);
  s += appear(txt(600, 98, 'LONDON · 1843', { size: 40, font: FELLSC, fill: ink, ls: 4 }) + path('M 330 86 Q 380 70 430 86 M 770 86 Q 820 70 870 86', { stroke: ink, sw: 1.5 }), 0.01, 0.06);
  // Ada: a ribbon nameplate (no portrait), a quill and an inkwell
  s += appear(path('M 80 150 L 540 150 L 520 182 L 540 214 L 80 214 L 100 182 Z', { fill: paper, stroke: ink, sw: 2 }) + txt(310, 186, 'ADA LOVELACE', { size: 36, font: FELLSC, fill: ink, ls: 2 })
    + txt(310, 246, 'Lord Byron’s daughter', { size: 26, font: FELL, fill: mid, extra: ' font-style="italic"' }), 0.02, 0.08);
  let quill = path('M 250 640 L 236 560 L 330 560 L 316 640 Z', { fill: paper, stroke: ink, sw: 2.2 }) + path('M 283 560 L 316 640 L 300 640 L 276 560 Z', { fill: `url(#${cx})` }) + path('M 230 556 Q 283 540 336 556', { stroke: ink, sw: 3 }) + path('M 250 552 L 316 552 L 312 532 L 254 532 Z', { fill: '#2A1D10' });
  quill += path('M 290 540 Q 340 420 470 300', { stroke: ink, sw: 2.5 }) + path('M 300 520 Q 380 380 470 300 Q 420 380 330 470 Q 360 420 300 520 Z', { fill: paper, stroke: ink, sw: 1.6 });
  for (let i = 0; i < 16; i++) { const t = i / 16, x = 300 + 160 * t, y = 520 - 220 * t; quill += path(`M ${x + 4} ${y - 2} l ${18 - t * 8} ${-10 + t * 4}`, { stroke: ink, sw: 0.9 }); }
  s += mv(appear(quill, 0.03, 0.09), 0.33, 0.36, {}, { o: 0 });
  // the engine: a frame of posts, two columns of brass gears that turn as you scroll
  s += appear(txt(880, 156, 'THE ANALYTICAL ENGINE', { size: 30, font: FELLSC, fill: ink, ls: 2 }) + txt(880, 188, 'designed by Charles Babbage', { size: 23, font: FELL, fill: mid, extra: ' font-style="italic"' }), 0.02, 0.07);
  let eng = path(rectD(680, 214, 400, 16), { fill: paper, stroke: ink, sw: 2 }) + path(rectD(660, 664, 440, 30), { fill: paper, stroke: ink, sw: 2 }) + path(rectD(660, 664, 440, 30), { fill: `url(#${h1})`, extra: ' opacity=".5"' });
  for (const x of [700, 1040]) eng += path(rectD(x, 230, 22, 434), { fill: paper, stroke: ink, sw: 2 }) + path(rectD(x + 12, 230, 10, 434), { fill: `url(#${h1})` });
  for (const x of [820, 940]) eng += path(`M ${x} 236 L ${x} 660`, { stroke: ink, sw: 4 });
  s += appear(eng, 0.03, 0.08);
  [[820, 280], [940, 330], [820, 380], [940, 430], [820, 480], [940, 530], [820, 580], [940, 625]].forEach(([x, y], i) => {
    const g = path(gearPath(x, y, 46, 16), { fill: brass, stroke: ink, sw: 1.8 }) + path(gearPath(x, y, 46, 16), { fill: `url(#${h2})`, extra: ' opacity=".55"' }) + dot(x, y, 26, { stroke: ink, sw: 1.2 }) + dot(x, y, 8, { fill: ink })
      + path(`M ${x - 24} ${y} L ${x + 24} ${y} M ${x} ${y - 24} L ${x} ${y + 24}`, { stroke: ink, sw: 1.4 });
    s += [[0, 0.15], [0.333, 0.483], [0.667, 0.817]].reduce((acc, [a, b]) => mv(acc, a, b, { r: 0 }, { r: i % 2 ? -100 : 100 }, { origin: '50% 50%' }), appear(g, 0.04 + i * 0.006, 0.09 + i * 0.006));
  });
  // punched cards, laced in a chain, feeding toward the engine
  let cards = '';
  for (let i = 0; i < 14; i++) { const x = -360 + i * 74; cards += path(rectD(x, 760, 66, 44), { fill: paper, stroke: ink, sw: 1.6 }); const r = rng(7 + i); for (let k = 0; k < 6; k++) cards += dot(x + 10 + (k % 3) * 22 + r.uniform(-3, 3), 772 + Math.floor(k / 3) * 18, 3.4, { fill: ink }); cards += path(`M ${x + 66} 782 L ${x + 74} 782`, { stroke: ink, sw: 1.5 }); }
  s += mv(`<g clip-path="url(#${clip})">${mv(mv(cards, 0, 0.15, {}, { x: 150 }), 0.333, 0.483, {}, { x: 150 })}</g>` + path('M 686 730 Q 720 760 686 830', { stroke: ink, sw: 2 }) + txt(370, 842, 'punched cards', { size: 24, font: FELL, fill: mid, extra: ' font-style="italic"' }), 0.66, 0.69, {}, { o: 0 });
  s += pop(`<g transform="rotate(-12 880 455)">${box(745, 420, 270, 70, { stroke: red, sw: 5, fill: 'rgba(246,235,210,.8)' })}${txt(880, 470, 'NEVER BUILT', { size: 40, font: FELLSC, fill: red, ls: 3 })}</g>`, 0.1, 0.15, '50% 50%');
  // step 1: her notes, a step-by-step routine, and music
  let notes = path('M 90 290 L 540 290 L 548 640 L 96 650 Z', { fill: '#FBF4E2', stroke: ink, sw: 2 }) + txt(318, 334, 'HER NOTES · 1843', { size: 26, font: FELLSC, fill: ink, ls: 2 });
  s += pop(notes, 0.34, 0.37, '50% 50%');
  for (let i = 0; i < 8; i++) {
    const y = 380 + i * 30, r = rng(40 + i), len = 220 + r.uniform(0, 160);
    s += appear(txt(130, y + 7, `${i + 1}.`, { size: 22, font: FELL, fill: ink, anchor: 'start' }), 0.36 + i * 0.012, 0.37 + i * 0.012) + drawOn(path(`M 160 ${y} q 30 -8 60 0 t 60 0 t 60 0 L ${160 + len} ${y}`, { stroke: mid, sw: 2 }), 0.36 + i * 0.012, 0.375 + i * 0.012);
  }
  s += appear(txt(318, 628, 'a step-by-step routine: often called the first program', { size: 21, font: FELL, fill: red, extra: ' font-style="italic"' }), 0.45, 0.48);
  let stave = ''; for (let i = 0; i < 5; i++) stave += path(`M 96 ${666 + i * 9} L 560 ${666 + i * 9}`, { stroke: ink, sw: 1 });
  s += drawOn(stave, 0.42, 0.46);
  [[150, 693], [205, 684], [260, 675], [315, 684], [370, 666], [425, 675], [480, 693]].forEach(([x, y], i) => { s += pop(`<ellipse cx="${x}" cy="${y}" rx="8" ry="6" transform="rotate(-20 ${x} ${y})" fill="${ink}"/>` + path(`M ${x + 7} ${y} L ${x + 7} ${y - 34}`, { stroke: ink, sw: 1.6 }), 0.44 + i * 0.006, 0.452 + i * 0.006, '50% 50%'); });
  s += appear(txt(328, 732, 'more than numbers: even music', { size: 24, font: FELL, fill: mid, extra: ' font-style="italic"' }), 0.45, 0.48);
  // step 2: her warning, set as a plate
  s += appear(path(rectD(70, 760, 1060, 92), { fill: '#FBF4E2', stroke: ink, sw: 2 }) + path(rectD(78, 768, 1044, 76), { stroke: ink, sw: 0.8 })
    + txt(600, 796, '“The Analytical Engine has no pretensions whatever to originate anything.', { size: 23, font: FELL, fill: ink, extra: ' font-style="italic"' })
    + txt(600, 832, 'It can do whatever we know how to order it to perform.”   — A. A. L., 1843', { size: 23, font: FELL, fill: ink, extra: ' font-style="italic"' }), 0.67, 0.73);
  s += pop(txt(930, 742, '☞ hold that thought', { size: 32, font: FELL, fill: red, extra: ' font-style="italic"' }), 0.74, 0.79, '50% 50%');
  return svg(1200, 900, s, 'An engraved book plate: London, 1843. A nameplate for Ada Lovelace with a quill and inkwell; Babbage’s Analytical Engine as two columns of brass gears fed by punched cards, stamped “never built”; her notes with a numbered routine and a line of music; and her line that the engine cannot originate anything.');
}

// ---------- 1950-1956: a green-screen terminal ----------
export function turing() {
  const bg = '#08170F', g = '#7CFFA6', dim = '#3FA56A', sc = uid('s'), vg = uid('v');
  let s = defs(scanPat(sc, 5), `<radialGradient id="${vg}" cx="50%" cy="50%" r="70%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".55"/></radialGradient>`);
  s += box(30, 30, 1140, 840, { fill: bg, stroke: '#1E3A2A', sw: 16, r: 36 });
  const T = (x, y, t, a, b, size = 46, fill = g) => typed(x, y, t, a, b, { size, fill, bg, font: VT, adv: 0.5 });
  const cl = uid('c'); s += defs(`<clipPath id="${cl}"><rect x="38" y="38" width="1124" height="824" rx="30"/></clipPath>`);
  let one = T(100, 140, '1950 · ALAN TURING', 0.0, 0.03, 46, dim) + T(100, 225, '> CAN MACHINES THINK?', 0.03, 0.08, 72);
  one += drawOn(path('M 100 202 L 690 202', { stroke: '#FFB547', sw: 6 }), 0.09, 0.11) + T(100, 300, '> INSTEAD: A GAME. THE IMITATION GAME.', 0.11, 0.15, 44);
  // the game: you, a wall, and someone (or something) behind it
  const mon = (x, y, label) => box(x - 90, y - 70, 180, 120, { stroke: g, sw: 4, r: 10 }) + box(x - 30, y + 50, 60, 16, { fill: g }) + txt(x, y + 6, label, { size: 40, font: VT, fill: g });
  one += appear(mon(230, 520, 'YOU') + path('M 600 360 L 600 760', { stroke: g, sw: 5, extra: ' stroke-dasharray="14 12"' }) + txt(600, 790, 'a wall', { size: 30, font: VT, fill: dim }), 0.12, 0.15);
  one += appear(mon(940, 440, 'PERSON?') + mon(940, 640, 'MACHINE?'), 0.13, 0.16);
  one += pop(box(340, 420, 230, 56, { stroke: g, sw: 3, r: 14 }) + txt(455, 457, 'ARE YOU A PERSON?', { size: 28, font: VT, fill: g }), 0.15, 0.17, '0% 50%');
  one += pop(box(630, 560, 210, 56, { stroke: g, sw: 3, r: 14 }) + txt(735, 597, 'OF COURSE. YOU?', { size: 28, font: VT, fill: g }), 0.165, 0.185, '100% 50%');
  one += appear(loop(txt(1060, 540, '?', { size: 90, font: VT, fill: g }), 'blink', { dur: 1.2 }), 0.14, 0.16);
  one += T(100, 850, 'CAN’T TELL THEM APART? DOES IT MATTER?', 0.18, 0.22, 40);
  s += `<g clip-path="url(#${cl})">` + mv(one, 0.48, 0.5, {}, { o: 0 });
  // 1956: the field gets its name
  let two = T(100, 140, '1956 · DARTMOUTH COLLEGE · A SUMMER WORKSHOP', 0.5, 0.54, 42, dim);
  two += T(100, 320, 'ARTIFICIAL', 0.54, 0.58, 150) + T(100, 460, 'INTELLIGENCE', 0.58, 0.62, 150);
  two += pop(box(100, 500, 470, 64, { fill: g, r: 6 }) + txt(335, 545, 'THE FIELD GETS ITS NAME', { size: 40, font: VT, fill: bg }), 0.62, 0.64, '0% 50%');
  two += T(100, 660, 'PLAN: REAL PROGRESS IN ONE SUMMER', 0.63, 0.66, 46) + pop(pixels(930, 590, 10, ['..y..y..', 'y.yyyy.y', '.yyyyyy.', 'yyyyyyyy', '.yyyyyy.', 'y.yyyy.y', '..y..y..'], { y: '#FFD84D' }), 0.65, 0.67, '50% 50%');
  two += T(100, 780, 'THEN: HYPE ▸ A LONG WINTER ▸ A COMEBACK', 0.66, 0.71, 46, '#FFB547');
  s += mv(two, 0.49, 0.5, { o: 0 }, {}) + '</g>';
  s += box(30, 30, 1140, 840, { fill: `url(#${sc})`, r: 36 }) + box(30, 30, 1140, 840, { fill: `url(#${vg})`, r: 36 });
  return svg(1200, 900, s, 'A green-screen terminal. 1950, Alan Turing: “Can machines think?” is typed, struck out, and replaced by “the imitation game”: you chat through a wall with a person or a machine. Then 1956, Dartmouth: “artificial intelligence” types out in huge letters; plan, one summer; then hype, a long winter, a comeback.');
}

// ---------- 1958-1969: a newsprint comic ----------
export function perceptron() {
  const K = '#141414', Y = '#FFD93B', R = '#E4372B', C = '#2BA3D9', paper = '#FFF8E6', dc = uid('d'), dy = uid('d'), dr = uid('d'), dk = uid('d');
  let s = defs(dotPat(dc, C, 3, 10), dotPat(dy, '#E8B500', 2.6, 9), dotPat(dr, R, 3, 10), dotPat(dk, K, 1.6, 8));
  const panel = (x, y, w, h, inner, cap) => box(x, y, w, h, { fill: paper }) + inner + box(x, y, w, h, { stroke: K, sw: 7 })
    + box(x + 8, y + 8, cap.length * 17 + 30, 50, { fill: Y, stroke: K, sw: 4 }) + txt(x + 23, y + 45, cap, { size: 34, font: BANG, fill: K, anchor: 'start', ls: 1 });
  const dial = (x, y, a, b, turn) => dot(x, y, 26, { fill: '#fff', stroke: K, sw: 4 }) + mv(path(`M ${x} ${y} L ${x} ${y - 20}`, { stroke: R, sw: 5 }), a, b, { r: -30 }, { r: -30 + turn }, { origin: [x, y] }) + dot(x, y, 5, { fill: K });
  // panel A: the machine that learns
  let A = box(220, 200, 250, 190, { fill: `url(#${dc})`, stroke: K, sw: 6 }) + box(220, 200, 250, 30, { fill: C, stroke: K, sw: 5 });
  A += dial(270, 320, 0.11, 0.15, 50) + dial(345, 320, 0.11, 0.15, -40) + dial(420, 320, 0.11, 0.15, 70);
  A += txt(345, 378, 'WEIGHTS = DIALS', { size: 22, font: BANG, fill: K, ls: 1 });
  A += mv(box(70, 240, 74, 50, { fill: '#fff', stroke: K, sw: 4 }) + box(92, 252, 22, 22, { fill: K }), 0.03, 0.07, { x: -40, o: 0 }, { x: 70 });
  A += path('M 470 290 L 520 290', { stroke: K, sw: 5 }) + box(480, 130, 100, 46, { fill: '#fff', stroke: K, sw: 4 }) + mv(txt(530, 162, 'LEFT?', { size: 26, font: BANG, fill: K }), 0.07, 0.09, {}, { o: 0 });
  A += mv(box(480, 130, 100, 46, { fill: Y, stroke: K, sw: 4 }) + txt(530, 162, 'RIGHT?', { size: 26, font: BANG, fill: K }), 0.07, 0.09, { o: 0 }, {});
  A += pop(path('M 520 210 L 540 245 L 580 232 L 560 268 L 590 292 L 548 296 L 548 336 L 520 306 L 490 334 L 494 294 L 454 290 L 486 266 L 466 230 L 504 244 Z', { fill: R, stroke: K, sw: 4 }) + txt(522, 280, 'WRONG!', { size: 24, font: BANG, fill: '#fff' }), 0.09, 0.11, '50% 50%');
  A += appear(box(60, 404, 520, 50, { fill: '#fff', stroke: K, sw: 4 }) + txt(320, 438, '…SO NEXT TIME IT’S A BIT LESS WRONG!', { size: 26, font: BANG, fill: K, ls: 1 }), 0.12, 0.16);
  s += pop(panel(40, 40, 560, 430, A, '1958 · THE PERCEPTRON') + txt(320, 125, 'Frank Rosenblatt', { size: 26, font: COMIC, fill: K, weight: 700 }), 0, 0.04, '50% 50%');
  // panel B: what the paper expected, and what it could do
  let B = `<g transform="rotate(-3 890 260)">${box(660, 110, 460, 330, { fill: '#F4EFE1', stroke: K, sw: 3 })}${box(660, 110, 460, 330, { fill: `url(#${dk})`, extra: ' opacity=".25"' })}`
    + txt(890, 150, 'JULY 1958', { size: 20, font: COMIC, fill: K, weight: 700, ls: 3 }) + path('M 680 162 L 1100 162 M 680 166 L 1100 166', { stroke: K, sw: 1.5 })
    + txt(890, 212, 'NEW NAVY DEVICE', { size: 40, font: "'Source Serif 4', Georgia, serif", fill: K, weight: 700 }) + txt(890, 266, 'LEARNS BY DOING', { size: 40, font: "'Source Serif 4', Georgia, serif", fill: K, weight: 700 }) + '</g>';
  const exp = ['WALK?', 'TALK?', 'SEE?', 'WRITE?'];
  exp.forEach((w, i) => { const x = 715 + i * 105; B += appear(txt(x, 312, w, { size: 28, font: BANG, fill: K }), 0.37 + i * 0.012, 0.38 + i * 0.012) + mv(path(`M ${x - 40} 303 L ${x + 40} 299`, { stroke: R, sw: 4 }), 0.385 + i * 0.012, 0.395 + i * 0.012, { sx: 0.01 }, {}, { origin: '0% 50%' }); });
  B += pop(box(690, 350, 400, 70, { fill: Y, stroke: K, sw: 4 }) + txt(890, 397, 'ACTUALLY: LEFT FROM RIGHT ✓', { size: 30, font: BANG, fill: K, ls: 1 }), 0.44, 0.48, '50% 50%');
  s += pop(panel(620, 40, 540, 430, B, 'WHAT THE PAPER SAID'), 0.33, 0.36, '50% 50%');
  // panel C: 1969, the book, and the winter
  let Cn = mv(box(40, 490, 1120, 370, { fill: '#BFE6FF' }), 0.75, 0.8, { o: 0 }, { o: 0.45 });
  let snow = ''; const r = rng(11); for (let i = 0; i < 26; i++) { const x = r.uniform(60, 1140), y = r.uniform(520, 760); const z = r.uniform(18, 34) / 2.4, fl = `M ${x - z} ${y} L ${x + z} ${y} M ${x - z / 2} ${y - z * 0.87} L ${x + z / 2} ${y + z * 0.87} M ${x - z / 2} ${y + z * 0.87} L ${x + z / 2} ${y - z * 0.87}`; snow += loop(path(fl, { stroke: '#1F6FB2', sw: 4.5 }) + path(fl, { stroke: '#fff', sw: 2.2 }), 'fall', { dur: r.uniform(3, 6), delay: -r.uniform(0, 5) }); }
  Cn += appear(snow, 0.76, 0.8);
  Cn += box(150, 700, 230, 130, { fill: `url(#${dc})`, stroke: K, sw: 6 }) + dot(215, 780, 20, { fill: '#fff', stroke: K, sw: 4 }) + dot(315, 780, 20, { fill: '#fff', stroke: K, sw: 4 });
  Cn += mv(`<g transform="rotate(-6 265 640)">${box(160, 600, 210, 90, { fill: R, stroke: K, sw: 5 })}${txt(265, 658, 'PERCEPTRONS', { size: 32, font: BANG, fill: '#fff', ls: 2 })}</g>`, 0.69, 0.72, { y: -260, o: 0 }, {});
  Cn += pop(path('M 120 640 L 90 620 M 410 640 L 440 620 M 130 690 L 95 696 M 400 690 L 436 696', { stroke: K, sw: 5 }), 0.715, 0.73, '50% 50%');
  Cn += appear(box(470, 560, 330, 92, { fill: '#fff', stroke: K, sw: 4, r: 40 }) + txt(635, 598, 'ONE LAYER OF DIALS', { size: 26, font: BANG, fill: K }) + txt(635, 630, 'CAN’T DO MUCH!', { size: 26, font: BANG, fill: K }), 0.71, 0.74);
  [[520, 760], [600, 790], [680, 750]].forEach(([x, y], i) => { Cn += mv(appear(dot(x, y, 34, { fill: '#4DAE5A', stroke: K, sw: 4 }) + txt(x, y + 12, '$', { size: 36, font: BANG, fill: '#fff' }), 0.71, 0.73), 0.73 + i * 0.015, 0.79, {}, { x: 120 + i * 40, y: -150, o: 0 }); });
  Cn += pop(txt(960, 760, 'THE AI', { size: 84, font: BANG, fill: '#1F6FB2', ls: 3 }) + txt(960, 840, 'WINTER', { size: 84, font: BANG, fill: '#1F6FB2', ls: 3 }), 0.76, 0.8, '50% 50%');
  s += pop(panel(40, 490, 1120, 370, Cn, '1969'), 0.66, 0.69, '50% 50%');
  return svg(1200, 900, s, 'A three-panel newsprint comic. 1958: the perceptron, a box with three dials, guesses “right?”, is told WRONG!, and turns its dials so it is less wrong next time. A newspaper: “New Navy device learns by doing”; walk, talk, see and write are crossed out; actually, left from right. 1969: a book, Perceptrons, crashes onto the machine, the money flies away, and snow falls: the AI winter.');
}

// ---------- 1986: a blueprint ----------
export function backprop() {
  const W = '#EAF3FF', faint = 'rgba(234,243,255,.35)', red = '#FF6B6B', green = '#5CFFB0', gp = uid('g');
  let s = defs(gridPat(gp, W, 30)) + box(0, 0, 1200, 900, { fill: `url(#${gp})` });
  const X = [200, 440, 680, 920], NS = [4, 5, 5, 2], cy = 480, gap = 104;
  const node = (l, i) => [X[l], cy + (i - (NS[l] - 1) / 2) * gap];
  const r = rng(5);
  let lines = '', dials = '', turned = '';
  for (let l = 0; l < 3; l++) for (let i = 0; i < NS[l]; i++) for (let j = 0; j < NS[l + 1]; j++) {
    const [x1, y1] = node(l, i), [x2, y2] = node(l + 1, j), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    lines += path(`M ${x1} ${y1} L ${x2} ${y2}`, { stroke: faint, sw: 1.6 });
    dials += dot(mx, my, 7, { fill: '#123A6E', stroke: W, sw: 1.5 });
    turned += mv(path(`M ${mx} ${my} L ${mx} ${my - 6}`, { stroke: W, sw: 2 }), 0.55, 0.66, {}, { r: r.uniform(-80, 80) }, { origin: [mx, my] });
  }
  s += drawOn(lines, 0.02, 0.1);
  for (let l = 0; l < 4; l++) {
    for (let i = 0; i < NS[l]; i++) { const [x, y] = node(l, i); s += pop(dot(x, y, 22, { fill: '#123A6E', stroke: W, sw: 3 }), 0.02 + l * 0.02, 0.04 + l * 0.02, '50% 50%'); }
    s += appear(txt(X[l], 800, `LAYER ${l + 1}`, { size: 22, font: MONO, fill: W, weight: 700, ls: 3 }), 0.04 + l * 0.02, 0.06 + l * 0.02);
  }
  s += drawOn(path('M 200 210 L 920 210 M 200 198 L 200 222 M 920 198 L 920 222', { stroke: W, sw: 2 }), 0.08, 0.11) + appear(txt(560, 196, 'MANY LAYERS, STACKED', { size: 26, font: MONO, fill: W, weight: 700, ls: 3 }), 0.09, 0.12);
  // a guess travels forward and comes out wrong
  const fwd = [node(0, 1), node(1, 2), node(2, 2), node(3, 0)];
  let pulse = dot(fwd[3][0], fwd[3][1], 11, { fill: W });
  for (let i = 3; i > 0; i--) pulse = mv(pulse, 0.11 + (i - 1) * 0.015, 0.125 + (i - 1) * 0.015, { x: fwd[i - 1][0] - fwd[i][0], y: fwd[i - 1][1] - fwd[i][1] }, {});
  s += mv(mv(pulse, 0.105, 0.11, { o: 0 }, {}), 0.155, 0.16, {}, { o: 0 });
  const [ox, oy] = node(3, 0);
  s += mv(mv(dot(ox, oy, 22, { fill: red, stroke: W, sw: 3 }) + txt(ox + 40, oy + 9, 'WRONG ANSWER', { size: 26, font: MONO, fill: red, weight: 700, anchor: 'start' }), 0.155, 0.17, { o: 0 }, {}), 0.62, 0.65, {}, { o: 0 });
  s += mv(dot(ox, oy, 22, { fill: green, stroke: W, sw: 3 }) + txt(ox + 40, oy + 9, 'RIGHT', { size: 26, font: MONO, fill: green, weight: 700, anchor: 'start' }), 0.62, 0.65, { o: 0 }, {});
  // which dial do you blame? (dials on every wire)
  s += pop(dials, 0.17, 0.2, '50% 50%') + mv(turned, 0.17, 0.2, { o: 0 }, {});
  s += mv(appear(txt(560, 110, 'WHICH DIAL DO YOU BLAME?', { size: 40, font: MONO, fill: W, weight: 700 }), 0.17, 0.21), 0.49, 0.51, {}, { o: 0 });
  // backpropagation: the error flows back
  s += appear(txt(560, 98, 'BACKPROPAGATION · 1986', { size: 44, font: MONO, fill: red, weight: 700 }), 0.5, 0.53);
  [[[3, 0], [2, 1], [1, 0], [0, 0]], [[3, 0], [2, 3], [1, 3], [0, 2]], [[3, 0], [2, 2], [1, 4], [0, 3]]].forEach((route, k) => {
    const pts = route.map(([l, i]) => node(l, i)); let p2 = dot(pts[3][0], pts[3][1], 10, { fill: red });
    for (let i = 3; i > 0; i--) p2 = mv(p2, 0.52 + (3 - i) * 0.03 + k * 0.01, 0.55 + (3 - i) * 0.03 + k * 0.01, { x: pts[i - 1][0] - pts[i][0], y: pts[i - 1][1] - pts[i][1] }, {});
    s += mv(mv(p2, 0.51, 0.52, { o: 0 }, {}), 0.63 + k * 0.01, 0.65 + k * 0.01, {}, { o: 0 });
  });
  s += appear(txt(560, 150, 'every dial nudged, in proportion to its blame', { size: 26, font: MONO, fill: W }), 0.55, 0.58);
  s += pop(`<g transform="rotate(-4 960 860)">${box(720, 818, 480, 64, { fill: '#123A6E', stroke: green, sw: 3 })}${txt(960, 860, 'DEEP LEARNING = LOTS OF LAYERS', { size: 24, font: MONO, fill: green, weight: 700 })}</g>`, 0.66, 0.71, '50% 50%');
  s += appear(txt(40, 872, 'REPEAT × MILLIONS', { size: 24, font: MONO, fill: W, weight: 700, anchor: 'start', ls: 2 }), 0.64, 0.68);
  return svg(1200, 900, s, 'A blueprint of a network: four layers of nodes, wired every one to every next one. A guess runs forward and comes out wrong; a dial sits on every wire: which one do you blame? Backpropagation, 1986: red pulses run backwards, every dial turns a little, and the answer turns right. Deep learning means lots of layers.');
}

// ---------- 2012: an election-night results board ----------
export function imagenet() {
  const navy = '#0B1029', red = '#E63946', blue = '#3A86FF', gold = '#FFBE0B', W = '#F7F7FF';
  let s = mv(box(0, 40, 1200, 76, { fill: red }) + txt(40, 96, 'IMAGENET · 2012', { size: 52, font: OSW, fill: W, weight: 700, anchor: 'start', ls: 2 }) + box(1020, 58, 140, 40, { fill: W, r: 20 }) + txt(1090, 87, 'RESULTS', { size: 24, font: OSW, fill: red, weight: 700 }), 0, 0.04, { x: -1200 }, {});
  // the photos: a wall of thumbnails
  const r = rng(3), hues = ['#6C7A89', '#8E6C8A', '#5E8C61', '#A47148', '#4F6D7A', '#9C8F5F', '#7B5E57', '#5A6E9C'];
  let wall = '';
  for (let c = 0; c < 16; c++) for (let q = 0; q < 6; q++) wall += pop(box(64 + c * 67, 140 + q * 52, 59, 44, { fill: hues[Math.floor(r.uniform(0, 8))], r: 3 }) + box(70 + c * 67, 146 + q * 52, r.uniform(16, 40), r.uniform(10, 26), { fill: 'rgba(255,255,255,.22)', r: 8 }), 0.02 + c * 0.004, 0.035 + c * 0.004, '50% 50%');
  s += mv(wall, 0.5, 0.53, {}, { o: 0.35 });
  const big = (x, label, art) => pop(box(x - 95, 175, 190, 170, { fill: W, stroke: gold, sw: 6, r: 6 }) + art + box(x - 95, 345, 190, 40, { fill: gold }) + txt(x, 373, label, { size: 22, font: OSW, fill: navy, weight: 700 }), 0.1, 0.14, '50% 50%');
  const cat = `<path d="M 230 320 Q 230 230 280 230 Q 330 230 330 320 Z" fill="#E39B4A" stroke="#222" stroke-width="3"/><path d="M 245 245 L 250 205 L 272 232 Z M 315 245 L 310 205 L 288 232 Z" fill="#E39B4A" stroke="#222" stroke-width="3"/><circle cx="265" cy="262" r="5"/><circle cx="295" cy="262" r="5"/><path d="M 272 282 Q 280 290 288 282" stroke="#222" stroke-width="3" fill="none"/>`;
  const canoe = `<path d="M 510 280 Q 600 320 690 280 Q 650 310 600 312 Q 550 310 510 280 Z" fill="#B5652B" stroke="#222" stroke-width="3"/><path d="M 470 300 Q 600 330 730 300" stroke="#3A86FF" stroke-width="6" fill="none"/><path d="M 640 210 L 600 300" stroke="#6B4226" stroke-width="6"/>`;
  const burger = `<path d="M 860 260 Q 860 210 920 210 Q 980 210 980 260 Z" fill="#E0A23B" stroke="#222" stroke-width="3"/><rect x="852" y="262" width="136" height="14" rx="6" fill="#4CAF50"/><rect x="856" y="276" width="128" height="20" rx="6" fill="#6B3A1E"/><rect x="852" y="296" width="136" height="12" rx="5" fill="#FFC93C"/><path d="M 858 308 L 982 308 Q 980 330 920 330 Q 860 330 858 308 Z" fill="#E0A23B" stroke="#222" stroke-width="3"/>`;
  s += big(280, 'CAT?', cat) + big(600, 'CANOE?', canoe) + big(920, 'CHEESEBURGER?', burger);
  s += (appear(box(64, 420, 520, 54, { fill: blue, r: 4 }) + txt(324, 458, 'OVER A MILLION LABELLED PHOTOS', { size: 28, font: OSW, fill: W, weight: 700 }) + box(604, 420, 300, 54, { fill: gold, r: 4 }) + txt(754, 458, '1,000 CATEGORIES', { size: 28, font: OSW, fill: navy, weight: 700 }), 0.14, 0.19));
  // the results
  const row = (y, name, sub, pct, c, a) => appear(txt(60, y + 10, name, { size: 34, font: OSW, fill: W, weight: 700, anchor: 'start' }) + txt(60, y + 40, sub, { size: 20, font: OSW, fill: 'rgba(247,247,255,.7)', anchor: 'start', ls: 1 }), a, a + 0.03)
    + mv(mv(box(360, y - 22, pct * 14, 56, { fill: c, r: 3 }), a, a + 0.08, { sx: 0.01 }, {}, { origin: '0% 50%' }) + count(360 + pct * 14 + 16, y + 20, 0, pct, a, a + 0.08, { size: 42, c: W, font: OSW, anchor: 'start', prefix: 'ABOUT ', suffix: '%' }), a, a + 0.005, { o: 0 }, {});
  s += appear(box(40, 520, 1120, 360, { fill: 'rgba(255,255,255,.06)', r: 10 }) + txt(60, 566, 'ERROR RATE · LOWER IS BETTER', { size: 26, font: OSW, fill: gold, weight: 700, anchor: 'start', ls: 2 }), 0.5, 0.53);
  s += row(640, 'ALEXNET', 'TORONTO · A DEEP NETWORK', 15, blue, 0.52) + row(740, 'NEXT BEST', '', 26, '#8B90A8', 0.54);
  s += pop(dot(320, 640, 26, { fill: gold }) + path('M 308 641 L 318 652 L 334 630', { stroke: navy, sw: 6 }), 0.61, 0.63, '50% 50%');
  const card = (x, y) => box(x, y, 170, 70, { fill: '#2E7D4F', stroke: '#9BE3B5', sw: 3, r: 6 }) + dot(x + 48, y + 35, 24, { fill: '#1B4D30', stroke: '#9BE3B5', sw: 3 }) + dot(x + 118, y + 35, 24, { fill: '#1B4D30', stroke: '#9BE3B5', sw: 3 }) + box(x + 10, y + 70, 150, 8, { fill: gold });
  s += pop(card(1000, 590) + card(1012, 670) + txt(1092, 790, '2 GRAPHICS CARDS', { size: 22, font: OSW, fill: W, weight: 700 }) + txt(1092, 816, 'MADE FOR VIDEO GAMES', { size: 18, font: OSW, fill: 'rgba(247,247,255,.75)' }), 0.6, 0.64, '50% 50%');
  s += mv(box(0, 836, 1200, 64, { fill: gold }) + txt(600, 880, 'NOT A WIN · A DIFFERENT SPORT · EVERYBODY WANTS GRAPHICS CHIPS', { size: 30, font: OSW, fill: navy, weight: 700, ls: 1 }), 0.65, 0.7, { x: 1200 }, {});
  return svg(1200, 900, s, 'An election-night results board: ImageNet, 2012. A wall of photo thumbnails, three big ones asking cat, canoe, cheeseburger; over a million labelled photos, 1,000 categories. Error rate, lower is better: AlexNet from Toronto about 15%, the next best about 26%; AlexNet ran on two graphics cards made for video games. A different sport.');
}

// ---------- 2013: pixel art ----------
export function atari() {
  const bk = '#05050A', W = '#F2F2F2', G = '#39FF88', M = '#FF3EA5', Y = '#FFE14D', Cy = '#3BE8FF', sc = uid('s');
  let s = defs(scanPat(sc, 4));
  s += appear(txt(600, 70, '2013 · DEEPMIND · OLD ATARI GAMES', { size: 26, font: PIX, fill: Y }), 0, 0.03);
  const scr = [250, 110, 700, 520];
  s += box(scr[0] - 14, scr[1] - 14, scr[2] + 28, scr[3] + 28, { fill: '#15151F', stroke: Cy, sw: 3, r: 26 }) + box(...scr, { fill: bk, r: 14 });
  // side cards
  const card = (x, y, w, h, lines, c, a) => pop(box(x, y, w, h, { fill: bk, stroke: c, sw: 4 }) + lines.map((l, i) => txt(x + w / 2, y + 38 + i * 30, l, { size: 15, font: PIX, fill: c })).join(''), a, a + 0.03, '50% 50%');
  s += card(20, 150, 206, 150, ['RULES:', '', '(NONE)'], M, 0.03) + box(46, 214, 154, 40, { stroke: M, sw: 2, extra: ' stroke-dasharray="6 6"' });
  s += card(974, 150, 206, 150, ['INPUT:', 'THE PIXELS', '+ THE SCORE'], Cy, 0.05);
  s += card(974, 330, 206, 150, ['GOAL:', 'MAKE THE', 'SCORE GO UP'], G, 0.07);
  // Pong, inside the screen
  let pong = '';
  for (let y = 130; y < 610; y += 34) pong += box(596, y, 8, 18, { fill: 'rgba(242,242,242,.5)' });
  // the AI paddle (left): twitchy, then tracking the ball
  const ballPts = [[860, 180], [300, 420], [860, 560], [312, 250], [860, 420], [312, 520], [860, 240]];
  let ball = box(ballPts[6][0] - 9, ballPts[6][1] - 9, 18, 18, { fill: W });
  for (let i = 6; i > 0; i--) { const t0 = 0.33 + (i - 1) * 0.024; ball = mv(ball, t0, t0 + 0.024, { x: ballPts[i - 1][0] - ballPts[i][0], y: ballPts[i - 1][1] - ballPts[i][1] }, {}); }
  pong += ball;
  pong += mv(mv(mv(loop(box(276, 330, 16, 90, { fill: G }), 'shake', { dur: 0.5 }), 0.33, 0.37, { y: 100 }, { y: -150 }), 0.38, 0.4, {}, { y: 25 }), 0.43, 0.45, {}, { y: 270 });
  pong += box(908, 300, 16, 90, { fill: W });
  pong += appear(txt(420, 170, 'AI', { size: 20, font: PIX, fill: G }) + txt(780, 170, 'CPU', { size: 20, font: PIX, fill: W }), 0.03, 0.06);
  // phases
  const phase = (t, a, b) => mv(appear(txt(600, 600, t, { size: 22, font: PIX, fill: Y }), a, a + 0.01), b, b + 0.01, {}, { o: 0 });
  pong += phase('HOPELESS: MISSES EVERYTHING', 0.33, 0.37) + phase('RETURNS THE BALL', 0.38, 0.42) + appear(txt(600, 600, 'WINNING', { size: 22, font: PIX, fill: G }), 0.43, 0.44);
  s += mv(appear(pong, 0.02, 0.05), 0.66, 0.68, {}, { o: 0 });
  // the score meter, left of the screen
  s += appear(box(60, 340, 120, 280, { stroke: G, sw: 4 }) + txt(120, 650, 'SCORE', { size: 16, font: PIX, fill: G }), 0.33, 0.35);
  s += mv(box(68, 348, 104, 264, { fill: G }), 0.38, 0.47, { s: 0.02 }, {}, { origin: '50% 100%' });
  // Breakout: the tunnel
  const rows = [M, '#FF7A3D', Y, G, Cy, '#8E7CFF'];
  let wall = '';
  rows.forEach((c, j) => { for (let i = 0; i < 10; i++) { const x = 280 + i * 64, y = 170 + j * 26; const brick = box(x, y, 58, 20, { fill: c }); wall += i === 0 ? mv(brick, 0.7 + (5 - j) * 0.008, 0.705 + (5 - j) * 0.008, {}, { o: 0, s: 0.2 }, { origin: '50% 50%' }) : brick; } });
  wall += box(560, 560, 110, 14, { fill: W });
  wall += drawOn(path('M 615 556 L 300 400 L 306 150 L 600 128 L 900 150 L 660 132 L 920 160', { stroke: W, sw: 3, extra: ' stroke-dasharray="2 10"' }), 0.74, 0.79);
  wall += appear(txt(730, 440, 'A TRICK NOBODY', { size: 20, font: PIX, fill: Y }) + txt(730, 474, 'TAUGHT IT: A TUNNEL', { size: 20, font: PIX, fill: Y }), 0.76, 0.79);
  s += mv(wall, 0.67, 0.7, { o: 0 }, {});
  s += box(...scr, { fill: `url(#${sc})`, r: 14 });
  s += appear(txt(600, 720, 'REINFORCEMENT LEARNING', { size: 34, font: PIX, fill: G }) + txt(600, 780, 'A GOAL · A SCORE · LOTS OF TRIES', { size: 20, font: PIX, fill: W }), 0.78, 0.82);
  return svg(1200, 900, s, 'Pixel art on a black arcade screen: 2013, DeepMind, old Atari games. Rules: none; input: the pixels and the score; goal: make the score go up. In Pong the green AI paddle twitches and misses, then returns the ball, then wins as a score meter fills. In Breakout it digs a tunnel up the side of the wall and the ball bounces behind it. Reinforcement learning: a goal, a score, lots of tries.');
}

// ---------- 2016: brush and ink ----------
export function goGame() {
  const ink = '#1E1A17', paper = '#F4EEE0', seal = '#B8322A', N = 19, bx = 330, by = 140, size = 560, c = size / (N - 1);
  const at = (i, j) => [bx + i * c, by + j * c];
  let s = '';
  const r0 = rng(21); for (let i = 0; i < 40; i++) { const x = r0.uniform(0, 1200), y = r0.uniform(0, 900); s += path(`M ${x} ${y} q ${r0.uniform(10, 40)} ${r0.uniform(-6, 6)} ${r0.uniform(30, 80)} ${r0.uniform(-4, 4)}`, { stroke: 'rgba(120,100,70,.12)', sw: 1 }); }
  // the board, brushed in
  let lines = '';
  for (let i = 0; i < N; i++) { const [x0, y0] = at(i, 0), [x1, y1] = at(0, i); lines += path(`M ${x0} ${y0} L ${x0} ${by + size}`, { stroke: ink, sw: i % 18 ? 1.4 : 3 }) + path(`M ${x1} ${y1} L ${bx + size} ${y1}`, { stroke: ink, sw: i % 18 ? 1.4 : 3 }); }
  s += drawOn(lines, 0, 0.08);
  for (const i of [3, 9, 15]) for (const j of [3, 9, 15]) { const [x, y] = at(i, j); s += dot(x, y, 4.5, { fill: ink }); }
  const black = (i, j, a, b) => { const [x, y] = at(i, j); return pop(dot(x, y, c * 0.47, { fill: ink }) + path(`M ${x - 8} ${y - 6} Q ${x - 2} ${y - 12} ${x + 6} ${y - 10}`, { stroke: 'rgba(255,255,255,.35)', sw: 2.5 }), a, b, '50% 50%'); };
  const white = (i, j, a, b) => { const [x, y] = at(i, j); return pop(dot(x, y, c * 0.45, { fill: '#FBF8F1', stroke: ink, sw: 2 }), a, b, '50% 50%'); };
  const opening = [[3, 3, 1], [15, 15, 0], [15, 3, 1], [3, 15, 0], [9, 3, 1], [13, 15, 0], [2, 9, 1], [16, 9, 0], [5, 13, 1], [10, 15, 0], [13, 4, 1], [16, 5, 0]];
  let game = opening.map(([i, j, b], k) => (b ? black : white)(i, j, 0.06 + k * 0.006, 0.07 + k * 0.006)).join('');
  // brushed title and the seal
  s += appear(brush(Array.from({ length: 15 }, (_, i) => { const t = (-70 + i * 22) * Math.PI / 180; return [196 + 82 * Math.cos(t), 190 + 82 * Math.sin(t)]; }), 20, ink, 3, 0.12) + txt(196, 205, 'GO', { size: 44, font: MINCHO, fill: ink, weight: 800 }), 0.02, 0.07);
  s += appear(txt(196, 320, 'black and', { size: 26, font: MINCHO, fill: ink }) + txt(196, 354, 'white stones', { size: 26, font: MINCHO, fill: ink }), 0.04, 0.08);
  s += appear(box(1010, 150, 110, 110, { fill: seal, r: 8 }) + txt(1065, 224, 'GO', { size: 52, font: MINCHO, fill: paper, weight: 800 }), 0.05, 0.09);
  s += appear(txt(600, 760, 'more possible positions', { size: 34, font: MINCHO, fill: ink, weight: 600 }) + txt(600, 800, 'than atoms in the universe', { size: 34, font: MINCHO, fill: ink, weight: 600 }) + brush([[420, 816], [600, 822], [780, 812]], 7, seal, 5), 0.09, 0.14);
  // 2016, Seoul: move 37
  s += mv(appear(txt(600, 98, 'SEOUL · MARCH 2016 · ALPHAGO v LEE SEDOL', { size: 30, font: MINCHO, fill: ink, weight: 800, ls: 2 }), 0.33, 0.36), 0.66, 0.68, {}, { o: 0 });
  game += black(14, 10, 0.38, 0.4);
  const [mx, my] = at(14, 10);
  game += appear(loop(dot(mx, my, 30, { stroke: seal, sw: 4 }), 'ripple', { origin: '50% 50%', dur: 2.4 }) + loop(dot(mx, my, 30, { stroke: seal, sw: 3 }), 'ripple', { origin: '50% 50%', dur: 2.4, delay: -1.2 }), 0.39, 0.41);
  s += mv(appear(brush([[mx + 30, my - 10], [mx + 110, my - 80], [mx + 150, my - 100]], 6, seal, 8) + txt(1000, my - 160, 'move 37', { size: 40, font: MINCHO, fill: seal, weight: 800 }) + txt(1000, my - 122, 'game two', { size: 24, font: MINCHO, fill: ink }), 0.39, 0.42)
    + appear(txt(1040, my + 60, 'a human would', { size: 24, font: MINCHO, fill: ink }) + txt(1040, my + 92, 'play it about', { size: 24, font: MINCHO, fill: ink }) + txt(1040, my + 136, '1 in 10,000', { size: 36, font: MINCHO, fill: seal, weight: 800 }), 0.41, 0.44)
    + appear(txt(170, 560, '4–1', { size: 96, font: MINCHO, fill: ink, weight: 800 }) + txt(170, 600, 'AlphaGo won', { size: 26, font: MINCHO, fill: ink }) + txt(170, 632, 'the match', { size: 26, font: MINCHO, fill: ink }), 0.44, 0.48), 0.66, 0.68, {}, { o: 0 });
  s += mv(game, 0.66, 0.69, {}, { o: 0 });
  // AlphaGo Zero: plays itself, from scratch
  const r = rng(77); let self = '', used = new Set(['3,3']);
  for (let k = 0; k < 44; k++) { let i, j; do { i = Math.floor(r.uniform(0, N)); j = Math.floor(r.uniform(0, N)); } while (used.has(i + ',' + j)); used.add(i + ',' + j); self += (k % 2 ? white : black)(i, j, 0.69 + k * 0.002, 0.695 + k * 0.002); }
  s += self;
  s += appear(txt(600, 98, 'ALPHAGO ZERO · NO HUMAN GAMES · IT PLAYS ITSELF', { size: 30, font: MINCHO, fill: ink, weight: 800, ls: 1 }), 0.68, 0.71);
  const arc = (cx, cy, a0, dir) => Array.from({ length: 12 }, (_, i) => { const t = (a0 + dir * i * 24) * Math.PI / 180; return [cx + 58 * Math.cos(t), cy + 58 * Math.sin(t)]; });
  s += appear(brush(arc(195, 470, -60, 1), 13, ink, 9, 0.15) + brush(arc(1005, 470, 240, -1), 13, ink, 10, 0.15) + txt(195, 478, 'self', { size: 26, font: MINCHO, fill: ink, weight: 800 }) + txt(1005, 478, 'self', { size: 26, font: MINCHO, fill: ink, weight: 800 }), 0.7, 0.74);
  s += appear(txt(180, 650, '100–0', { size: 72, font: MINCHO, fill: seal, weight: 800 }) + txt(180, 690, 'against the', { size: 24, font: MINCHO, fill: ink }) + txt(180, 720, 'old AlphaGo', { size: 24, font: MINCHO, fill: ink }), 0.76, 0.81);
  return svg(1200, 900, s, 'Brush and ink on rice paper: a Go board of 19 by 19 lines, black and white stones, more possible positions than atoms in the universe. Seoul, March 2016: AlphaGo against Lee Sedol; move 37 lands on the fifth line with ink ripples; a human would play it about 1 in 10,000; AlphaGo won 4–1. Then AlphaGo Zero fills the board playing itself and beats the old AlphaGo 100–0.');
}

// ---------- 2017 to today: the words ----------
export function words() {
  const ink = '#14142B', ind = '#4B3FE0', vio = '#9B5DE5', pink = '#F15BB5', teal = '#00A6D6', soft = '#E2E4FF';
  let s = '';
  // the transformer: every word looks at every other word
  const sentence = ['The', 'cat', 'sat', 'down', 'because', 'it', 'was', 'tired'];
  const widths = sentence.map((w) => w.length * 19 + 40), total = widths.reduce((a, b) => a + b, 0) + 14 * (sentence.length - 1);
  let x = 600 - total / 2; const cx = [];
  let one = '';
  sentence.forEach((w, i) => { cx.push(x + widths[i] / 2); one += pop(box(x, 470, widths[i], 64, { fill: i === 5 ? ind : '#fff', stroke: i === 5 ? ind : '#C9CCF5', sw: 3, r: 32 }) + txt(x + widths[i] / 2, 513, w, { size: 32, font: GROT, fill: i === 5 ? '#fff' : ink, weight: 600 }), 0.03 + i * 0.006, 0.045 + i * 0.006, '50% 50%'); x += widths[i] + 14; });
  const weight = { 1: 14, 7: 8, 2: 4, 0: 2.5, 3: 3, 4: 3, 6: 3 };
  for (const [j, w] of Object.entries(weight)) { const x1 = cx[5], x2 = cx[+j], h = 50 + Math.abs(x2 - x1) * 0.3; one += drawOn(path(`M ${x1} 462 C ${x1} ${462 - h} ${x2} ${462 - h} ${x2} 462`, { stroke: +j === 1 ? pink : vio, sw: w, extra: +j === 1 ? '' : ' opacity=".6"' }), 0.08, 0.14); }
  one += appear(txt(cx[1], 580, '↑ “it” = the cat', { size: 30, font: GROT, fill: pink, weight: 700 }), 0.12, 0.15);
  one += appear(txt(600, 660, 'which words matter to which', { size: 34, font: GROT, fill: ind, weight: 700 }) + txt(600, 702, 'reading the whole passage at once', { size: 26, font: GROT, fill: '#55577A' }), 0.13, 0.18);
  one += appear(box(240, 70, 720, 120, { fill: '#fff', r: 18, extra: ` stroke="${soft}" stroke-width="3"` }) + txt(600, 118, '2017 · GOOGLE', { size: 24, font: GROT, fill: '#55577A', weight: 600, ls: 3 }) + txt(600, 164, '“Attention Is All You Need”', { size: 40, font: GROT, fill: ink, weight: 700 }), 0, 0.04);
  one += appear(txt(600, 250, 'THE TRANSFORMER', { size: 30, font: GROT, fill: vio, weight: 700, ls: 6 }), 0.02, 0.06);
  s += mv(one, 0.48, 0.5, {}, { o: 0 });
  // guess the next word
  let two = appear(txt(600, 110, 'GOAL: GUESS THE NEXT WORD', { size: 40, font: GROT, fill: ind, weight: 700, ls: 2 }), 0.5, 0.53);
  two += appear(txt(150, 220, 'A goal, a score, and a lot of', { size: 46, font: GROT, fill: ink, weight: 600, anchor: 'start' }) + box(840, 176, 210, 60, { stroke: ind, sw: 3, r: 12, extra: ' stroke-dasharray="10 8"' }), 0.51, 0.54);
  [['tries', 1, ind], ['practice', 0.55, vio], ['luck', 0.22, teal], ['coffee', 0.08, pink]].forEach(([w, v, c], i) => {
    const y = 300 + i * 62;
    two += appear(txt(300, y + 28, w, { size: 32, font: GROT, fill: ink, weight: 600, anchor: 'end' }), 0.53 + i * 0.008, 0.54 + i * 0.008) + mv(mv(box(320, y, 520 * v, 40, { fill: c, r: 8 }), 0.54 + i * 0.008, 0.58 + i * 0.008, { sx: 0.01 }, {}, { origin: '0% 50%' }), 0.54 + i * 0.008, 0.545 + i * 0.008, { o: 0 }, {});
  });
  two += mv(box(840, 176, 210, 60, { fill: ind, r: 12 }) + txt(945, 219, 'tries', { size: 40, font: GROT, fill: '#fff', weight: 700 }), 0.59, 0.62, { x: -520, y: 124, o: 0 }, {});
  // the line of models
  const stops = [['GPT', '2018'], ['GPT-2', '2019'], ['GPT-3', '2020'], ['ChatGPT', 'NOV 2022'], ['GPT-6.2', 'TODAY']];
  two += drawOn(path('M 110 700 L 1090 700', { stroke: ind, sw: 8 }), 0.61, 0.69);
  stops.forEach(([n, y], i) => { const x = 140 + i * 230; two += pop(dot(x, 700, 18, { fill: i === 3 ? pink : '#fff', stroke: ind, sw: 6 }) + txt(x, 662, n, { size: 32, font: GROT, fill: ink, weight: 700 }) + txt(x, 748, y, { size: 22, font: GROT, fill: '#55577A', weight: 600, ls: 2 }), 0.62 + i * 0.015, 0.64 + i * 0.015, '50% 100%'); });
  two += drawOn(path('M 600 800 L 1090 800', { stroke: teal, sw: 8 }), 0.68, 0.72) + pop(dot(1030, 800, 18, { fill: '#fff', stroke: teal, sw: 6 }) + txt(1010, 850, 'Claude, from Anthropic: the same idea', { size: 26, font: GROT, fill: ink, weight: 700, anchor: 'end' }), 0.7, 0.72, '50% 50%');
  s += two;
  return svg(1200, 900, s, 'A clean modern screen. 2017, Google, “Attention Is All You Need”: the transformer. In the sentence “The cat sat down because it was tired”, lines arc from “it” to the other words, thickest to “cat”: which words matter to which. Then the goal, guess the next word: “a goal, a score, and a lot of …” with bars for tries, practice, luck and coffee, and “tries” wins. A line of models: GPT 2018, GPT-2 2019, GPT-3 2020, ChatGPT November 2022, GPT-6.2 today; and a parallel line for Claude, from Anthropic.');
}

// ---------- the recap: eleven stops, each drawn in its own era's style ----------
export function recap() {
  const rows = [
    ['1843', 'Ada Lovelace’s notes on\nthe Analytical Engine', 'gear'], ['1950', 'Turing asks\n“Can machines think?”', 'term'], ['1956', 'Dartmouth names\nthe field', 'ai'],
    ['1958', 'The perceptron', 'dial'], ['1969', 'Perceptrons;\nthe AI winter', 'snow'], ['1986', 'Backpropagation', 'net'], ['2012', 'AlexNet wins\nImageNet', 'photos'],
    ['2013', 'DeepMind learns\nAtari games', 'pong'], ['2016', 'AlphaGo beats\nLee Sedol, 4–1', 'stone'], ['2017', 'The transformer', 'attn'], ['2022', 'ChatGPT', 'chat'],
  ];
  const W = 250 + (rows.length - 1) * 390 + 270, Y = 470;
  let s = path(`M 150 ${Y} L ${W - 150} ${Y}`, { stroke: 'rgba(20,20,43,.12)', sw: 18 });
  s += `<g class="dw" style="--a:0.02;--b:0.92">${path(`M 150 ${Y} L ${W - 150} ${Y}`, { stroke: '#14142B', sw: 18 }).replace('<path ', '<path pathLength="1" ')}</g>`;
  const icon = (k, x, y) => {
    switch (k) {
      case 'gear': return path(gearPath(x, y, 70, 16), { fill: '#C49A52', stroke: '#3A2817', sw: 3 }) + dot(x, y, 22, { fill: '#F6EBD2', stroke: '#3A2817', sw: 3 });
      case 'term': return box(x - 90, y - 70, 180, 130, { fill: '#08170F', stroke: '#1E3A2A', sw: 8, r: 14 }) + txt(x, y + 14, '?_', { size: 64, font: VT, fill: '#7CFFA6' });
      case 'ai': return box(x - 90, y - 70, 180, 130, { fill: '#08170F', stroke: '#1E3A2A', sw: 8, r: 14 }) + txt(x, y + 22, 'AI', { size: 84, font: VT, fill: '#7CFFA6' });
      case 'dial': return box(x - 80, y - 60, 160, 110, { fill: '#2BA3D9', stroke: '#141414', sw: 6 }) + dot(x, y - 5, 30, { fill: '#fff', stroke: '#141414', sw: 5 }) + path(`M ${x} ${y - 5} L ${x + 18} ${y - 25}`, { stroke: '#E4372B', sw: 6 });
      case 'snow': return txt(x, y + 30, '❄', { size: 120, fill: '#BFE6FF', extra: ' stroke="#1F6FB2" stroke-width="3"' });
      case 'net': return box(x - 90, y - 70, 180, 130, { fill: '#123A6E', r: 6 }) + [[-50, -30], [-50, 30], [0, -40], [0, 0], [0, 40], [50, 0]].map(([a, b]) => dot(x + a, y + b, 10, { fill: '#123A6E', stroke: '#EAF3FF', sw: 3 })).join('') + path(`M ${x - 50} ${y - 30} L ${x} ${y} L ${x + 50} ${y} M ${x - 50} ${y + 30} L ${x} ${y - 40} L ${x + 50} ${y} M ${x} ${y + 40} L ${x + 50} ${y}`, { stroke: 'rgba(234,243,255,.6)', sw: 2 });
      case 'photos': return box(x - 90, y - 70, 180, 130, { fill: '#0B1029', r: 6 }) + Array.from({ length: 12 }, (_, i) => box(x - 78 + (i % 4) * 40, y - 58 + Math.floor(i / 4) * 38, 34, 30, { fill: ['#6C7A89', '#A47148', '#5E8C61', '#8E6C8A'][i % 4], r: 2 })).join('');
      case 'pong': return box(x - 90, y - 70, 180, 130, { fill: '#05050A', stroke: '#3BE8FF', sw: 3, r: 10 }) + box(x - 70, y - 30, 10, 50, { fill: '#39FF88' }) + box(x + 60, y - 10, 10, 50, { fill: '#F2F2F2' }) + box(x - 6, y - 6, 12, 12, { fill: '#F2F2F2' });
      case 'stone': return dot(x, y, 60, { fill: '#1E1A17' }) + dot(x + 70, y + 20, 50, { fill: '#FBF8F1', stroke: '#1E1A17', sw: 3 });
      case 'attn': return path(`M ${x - 80} ${y + 30} C ${x - 80} ${y - 60} ${x + 80} ${y - 60} ${x + 80} ${y + 30}`, { stroke: '#F15BB5', sw: 10 }) + path(`M ${x - 80} ${y + 30} C ${x - 80} ${y - 20} ${x} ${y - 20} ${x} ${y + 30}`, { stroke: '#9B5DE5', sw: 5 }) + [-80, 0, 80].map((a) => dot(x + a, y + 36, 14, { fill: '#4B3FE0' })).join('');
      default: return box(x - 90, y - 60, 180, 100, { fill: '#fff', stroke: '#4B3FE0', sw: 5, r: 24 }) + path(`M ${x - 40} ${y + 40} L ${x - 60} ${y + 74} L ${x - 4} ${y + 40}`, { fill: '#fff', stroke: '#4B3FE0', sw: 5 }) + txt(x, y + 6, 'Hi!', { size: 44, font: GROT, fill: '#4B3FE0', weight: 700 });
    }
  };
  rows.forEach(([yr, what, k], i) => {
    const x = 250 + i * 390, a = 0.02 + 0.9 * (x - 150) / (W - 300);
    s += pop(icon(k, x, Y - 160), a - 0.03, a + 0.01, '50% 100%');
    s += dot(x, Y, 24, { fill: '#fff', stroke: '#14142B', sw: 7 }) + mv(dot(x, Y, 11, { fill: '#F15BB5' }), a - 0.01, a + 0.01, { s: 0, o: 0 }, {}, { origin: '50% 50%' });
    s += appear(txt(x, Y + 110, yr, { size: 58, font: SLAB, fill: '#14142B' }) + txt(x, Y + 156, what, { size: 30, font: GROT, fill: '#3A3C5A', weight: 500 }), a - 0.02, a + 0.02);
  });
  return svg(W, 760, s, 'A line of eleven stops from 1843 to 2022, each drawn in its own era’s style: a brass gear (Ada, 1843), a green terminal (Turing, 1950; Dartmouth, 1956), a comic dial (the perceptron, 1958), a snowflake (the AI winter, 1969), a blueprint network (backpropagation, 1986), a wall of photos (AlexNet, 2012), a Pong screen (Atari, 2013), Go stones (AlphaGo, 2016), attention arcs (the transformer, 2017) and a chat bubble (ChatGPT, 2022).');
}

// ---------- the thread: letterpress ----------
export function thread() {
  const red = '#C8322B', ink = '#1A1A1A', paper = '#F4EBDD', dp = uid('d');
  let s = defs(dotPat(dp, paper, 1.2, 5, 30));
  const stamp = (t, y, a) => mv(txt(700, y, t, { size: 104, font: SLAB, fill: red, ls: 4 }) + txt(700, y, t, { size: 104, font: SLAB, fill: `url(#${dp})`, ls: 4 }), a, a + 0.08, { s: 1.25, o: 0, r: -2 }, {}, { origin: '50% 50%' });
  s += stamp('A GOAL', 130, 0.04) + stamp('A SCORE', 250, 0.14) + stamp('A LOT OF TRIES', 370, 0.24);
  s += appear(txt(700, 440, 'WIN AT PONG  ·  WIN AT GO  ·  GUESS THE NEXT WORD', { size: 30, font: MONO, fill: ink, weight: 700, ls: 3 }), 0.34, 0.42);
  s += appear(txt(700, 520, '“…no pretensions whatever to originate anything.”  — Ada, 1843', { size: 30, font: FELL, fill: '#5A4A3A', extra: ' font-style="italic"' }), 0.42, 0.5);
  s += mv(`<g transform="rotate(-2 700 590)">${box(260, 556, 880, 56, { fill: '#FFF7C2', stroke: ink, sw: 2 })}${txt(700, 595, 'HALF RIGHT: WE SET THE GOAL · IT FINDS THE HOW', { size: 30, font: MONO, fill: ink, weight: 700, ls: 1 })}</g>`, 0.52, 0.6, { y: -40, o: 0 }, {});
  s += pop(path('M 1180 620 L 1200 650 L 1250 580', { stroke: red, sw: 8 }) + txt(1215, 690, 'still check its work', { size: 30, font: FELL, fill: red, extra: ' font-style="italic"' }), 0.6, 0.68, '50% 50%');
  return svg(1400, 720, s, 'Letterpress: A GOAL, A SCORE, A LOT OF TRIES struck in red wood type. Win at Pong, win at Go, guess the next word. Ada’s 1843 line, “no pretensions whatever to originate anything”, is answered by a correction strip: half right, we set the goal, it finds the how. A proofreader’s tick: still check its work.');
}

// ---------- the hero: a contact sheet of the eight looks ----------
export function contactSheet() {
  const frames = [ada, turing, perceptron, backprop, imagenet, atari, goGame, words];
  const bgs = ['#F2E4C6', '#0E1F17', '#F6EEDB', '#123A6E', '#0B1029', '#05050A', '#EFE7D6', '#EEF0FF'];
  let s = '';
  frames.forEach((fn, i) => {
    const col = i % 4, row = Math.floor(i / 4), w = 320, h = 240, x = 30 + col * 340, y = 40 + row * 300 + (col % 2) * 40, rot = [-3, 2, -1.5, 3, 2.5, -2, 1.5, -3][i];
    const inner = fn().replace('<svg ', `<svg x="${x + 12}" y="${y + 12}" width="${w - 24}" height="${h - 24}" `);
    s += `<g class="mx" style="--d:${[-60, 40, -30, 70, 50, -40, 30, -70][i]}">` + loop(`<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">${box(x + 6, y + 8, w, h, { fill: 'rgba(0,0,0,.18)', r: 4 })}${box(x, y, w, h, { fill: '#fff', r: 4 })}${box(x + 12, y + 12, w - 24, h - 24, { fill: bgs[i] })}${inner}</g>`, 'bob', { dur: 3 + (i % 3) * 0.6, delay: -i * 0.4 }) + '</g>';
  });
  return svg(1390, 700, s, 'A scattered contact sheet of eight pictures, one per era, each in a different style: an engraving, a green terminal, a comic strip, a blueprint, a results board, pixel art, brush and ink, and a clean modern screen.');
}
