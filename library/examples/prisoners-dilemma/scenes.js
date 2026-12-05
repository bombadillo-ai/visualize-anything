// The pictures of the prisoner's dilemma. Two looks, and the switch between them is the point: the story is a noir police
// procedural (black and lamplight, typewriter, case files, tally marks for years), and the way out is a game board
// (felt, pawns, cards), because the escape is to treat it as a game you play again.
// The method under the text: the 2×2 payoff grid, with best-response arrows (how game theorists actually reason about it),
// three mini grids for "it's everywhere", a round-robin for the tournament, and two rows of moves for Tit for Tat's echo.
// Timings: with n steps, step k's motion runs in [k/n, (k+0.45)/n].
import { mv, appear, pop, enter, fadeOut, drawOn, loop, svg } from '../../kit/scene.js';
import { uid, defs, path, box, dot, txt, typed } from '../../kit/media.js';

const TYPE = "'Special Elite', 'Courier New', monospace", BEBAS = "'Bebas Neue', Impact, sans-serif", ROUND = "'Fredoka', 'Nunito', sans-serif";
const INK = '#141414', PAPER = '#EDE6D6', LAMP = '#F5E6B8', RED = '#C8102E', GOLD = '#E8B33C';
const FELT = '#1E6B4E', WOOD = '#C08A4E', P1 = '#E24B3B', P2 = '#2F7BE0', P3 = '#F2C230', P4 = '#F4F1EA';
const ty = (x, y, t, o = {}) => txt(x, y, t, { font: TYPE, fill: INK, size: 26, ...o });
const be = (x, y, t, o = {}) => txt(x, y, t, { font: BEBAS, fill: INK, size: 40, ls: 2, ...o });
const crop = (svgStr) => svgStr.replace('viewBox="0 0 1200 820"', 'viewBox="236 26 888 768"');
const stamp = (x, y, t, c = RED, rot = -6, size = 44) => { const w = t.length * size * 0.5 + 40; return `<g transform="rotate(${rot} ${x} ${y})">${box(x - w / 2, y - size * 0.8, w, size * 1.3, { stroke: c, sw: 5, r: 6 })}${be(x, y + size * 0.3, t, { size, fill: c })}</g>`; };

// ---------- the interrogation rooms ----------
function figure(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M -70 0 Q -66 -70 -30 -84 L 30 -84 Q 66 -70 70 0 Z" fill="#050505"/><ellipse cx="0" cy="-118" rx="34" ry="40" fill="#050505"/><path d="M -30 -150 Q 0 -166 30 -150" fill="none" stroke="${LAMP}" stroke-width="3" opacity=".55"/></g>`;
}
function room(x0, label, g) {
  const cx = x0 + 300;
  let s = box(x0, 0, 600, 800, { fill: '#1C1C1F' }) + box(x0, 560, 600, 240, { fill: '#121214' });
  // light through the blinds, drifting slowly
  let bl = ''; for (let i = 0; i < 6; i++) bl += path(`M ${x0 + 60 + i * 70} 60 L ${x0 + 110 + i * 70} 60 L ${x0 + 240 + i * 70} 560 L ${x0 + 190 + i * 70} 560 Z`, { fill: LAMP, extra: ' opacity=".05"' });
  s += loop(bl, 'drift', { dur: 16 });
  // the lamp and its cone
  s += loop(path(`M ${cx} 0 L ${cx} 150`, { stroke: '#333', sw: 3 }) + path(`M ${cx - 46} 190 L ${cx - 22} 150 L ${cx + 22} 150 L ${cx + 46} 190 Z`, { fill: '#2A2A2A', stroke: '#444', sw: 2 })
    + path(`M ${cx - 46} 190 L ${cx - 210} 600 L ${cx + 210} 600 L ${cx + 46} 190 Z`, { fill: `url(#${g})` }), 'sway', { origin: [cx, 0], dur: 6 });
  s += figure(cx, 520, 1.15);
  s += path(`M ${cx - 220} 520 L ${cx + 220} 520 L ${cx + 260} 600 L ${cx - 260} 600 Z`, { fill: '#2B2420', stroke: '#000', sw: 2 });
  s += be(x0 + 40, 60, label, { size: 34, fill: '#8C8577', anchor: 'start' });
  return s;
}
export function rooms() {
  const g = uid('g');
  let s = defs(`<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${LAMP}" stop-opacity=".55"/><stop offset="1" stop-color="${LAMP}" stop-opacity=".04"/></linearGradient>`);
  s += room(0, 'ROOM A', g) + room(600, 'ROOM B', g) + box(588, 0, 24, 800, { fill: '#0A0A0A' });
  s += pop(stamp(600, 720, 'NO TALKING', '#E04848', -4, 46), 0.08, 0.14, '50% 50%');
  // step 1: the same offer, slid across in private
  let offer = box(170, 70, 860, 330, { fill: PAPER, stroke: INK, sw: 2 }) + be(600, 128, 'THE OFFER  ·  SAME FOR BOTH', { size: 40 }) + path('M 210 146 L 990 146', { stroke: INK, sw: 2 });
  const T = (y, t, a, b) => typed(210, y, t, a, b, { size: 27, font: TYPE, fill: INK, bg: PAPER, adv: 0.62, cursor: false });
  offer += T(205, 'BOTH STAY SILENT ............ 1 YEAR EACH', 0.53, 0.58) + T(265, 'YOU CONFESS, PARTNER SILENT .. YOU WALK FREE,', 0.58, 0.63) + T(300, '                              PARTNER 10 YEARS', 0.6, 0.64) + T(360, 'BOTH CONFESS ................ 5 YEARS EACH', 0.64, 0.68);
  const oc = uid('c');
  s += defs(`<clipPath id="${oc}"><rect x="170" y="70" width="860" height="330"/></clipPath>`) + mv(`<g clip-path="url(#${oc})">${offer}</g>`, 0.5, 0.54, { y: -420, o: 0 }, {});
  s += pop(stamp(600, 460, 'DECIDE ALONE', RED, 3, 40), 0.68, 0.72, '50% 50%');
  return svg(1200, 800, s, 'Two dark interrogation rooms side by side, a wall between them marked “no talking”. In each, a silhouette sits at a table under a swinging lamp. A typed sheet slides in: the offer, the same for both: both stay silent, 1 year each; you confess and your partner stays silent, you walk free and your partner gets 10 years; both confess, 5 years each. Stamp: decide alone.');
}

// ---------- the 2×2 grid, on a case-file sheet ----------
const GX = 360, GY = 190, CW = 360, CH = 250;   // grid origin and cell size
const cell = (c, r) => [GX + c * CW, GY + r * CH];
function tally(x, y, n, c = INK) {
  let o = '';
  for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), k = i % 5, gx = x + g * 62; o += k < 4 ? path(`M ${gx + k * 12} ${y} L ${gx + k * 12 + 2} ${y - 46}`, { stroke: c, sw: 4.5 }) : path(`M ${gx - 8} ${y - 8} L ${gx + 46} ${y - 40}`, { stroke: c, sw: 4.5 }); }
  return o;
}
const freeDoor = (x, y) => box(x, y - 58, 42, 58, { fill: '#F7F2E6', stroke: INK, sw: 3 }) + path(`M ${x + 42} ${y - 58} L ${x + 64} ${y - 50} L ${x + 64} ${y + 6} L ${x + 42} ${y}`, { fill: LAMP, stroke: INK, sw: 3 }) + ty(x + 30, y + 30, 'FREE', { size: 20 });
function cellContent(c, r) {
  const [x, y] = cell(c, r), you = [[1, 10], ['free', 5]][r][c], par = [[1, 'free'], [10, 5]][r][c];
  const side = (vx, v, who) => ty(vx + 70, y + 54, who, { size: 18, fill: '#6B6458' }) + (v === 'free' ? freeDoor(vx + 40, y + 150) : tally(vx + 18, y + 150, v)) + (v === 'free' ? '' : ty(vx + 70, y + 196, `${v} YR${v > 1 ? 'S' : ''}`, { size: 22 }));
  return side(x + 20, you, 'YOU') + side(x + 190, par, 'PARTNER') + path(`M ${x + 180} ${y + 34} L ${x + 180} ${y + 216}`, { stroke: '#B8AE99', sw: 1.5, extra: ' stroke-dasharray="4 5"' });
}
function sheet() {
  let s = box(250, 40, 860, 740, { fill: PAPER, stroke: INK, sw: 2 }) + box(258, 48, 844, 724, { fill: 'none', stroke: '#B8AE99', sw: 1 });
  s += ty(GX + CW / 2, 146, 'PARTNER STAYS SILENT', { size: 22 }) + ty(GX + CW * 1.5, 146, 'PARTNER CONFESSES', { size: 22 });
  s += `<g transform="rotate(-90 ${GX - 30} ${GY + CH / 2})">${ty(GX - 30, GY + CH / 2, 'YOU STAY SILENT', { size: 22 })}</g><g transform="rotate(-90 ${GX - 30} ${GY + CH * 1.5})">${ty(GX - 30, GY + CH * 1.5, 'YOU CONFESS', { size: 22 })}</g>`;
  s += box(GX, GY, CW * 2, CH * 2, { stroke: INK, sw: 4 }) + path(`M ${GX + CW} ${GY} L ${GX + CW} ${GY + 2 * CH} M ${GX} ${GY + CH} L ${GX + 2 * CW} ${GY + CH}`, { stroke: INK, sw: 4 });
  s += be(680, 96, 'CASE FILE: FOUR OUTCOMES', { size: 34, fill: '#6B6458' });
  return s;
}
const READ = [['Both stay silent:', '1 year each'], ['You stay silent, partner confesses:', 'you 10 years, partner free'], ['You confess, partner stays silent:', 'you free, partner 10 years'], ['Both confess:', '5 years each']];
export function outcomes() {
  let s = sheet();
  [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([c, r], i) => {
    const [x, y] = cell(c, r), [t1, t2] = READ[i];
    const tip = `<g class="tip">${box(x + 14, y + CH - 74, CW - 28, 62, { fill: INK, r: 4 })}${ty(x + CW / 2, y + CH - 48, t1, { size: 16, fill: LAMP })}${ty(x + CW / 2, y + CH - 24, t2, { size: 16, fill: '#fff' })}</g>`;
    s += pop(`<g class="hc">${box(x + 3, y + 3, CW - 6, CH - 6, { fill: LAMP, extra: ' class="hl"' })}${cellContent(c, r)}${tip}</g>`, 0.04 + i * 0.09, 0.1 + i * 0.09, '50% 50%');
  });
  s += appear(ty(680, 735, 'hover a cell to read it', { size: 18, fill: '#8C8577' }), 0.4, 0.45);
  return crop(svg(1200, 820, s, 'A case-file sheet with a 2×2 grid: rows, you stay silent or you confess; columns, your partner stays silent or confesses. Years are tally marks. Both silent: 1 year each. You silent, partner confesses: you 10, partner free. You confess, partner silent: you free, partner 10. Both confess: 5 each.'));
}
const arrow = (x1, y1, x2, y2, c, w = 7) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 22; return path(`M ${x1} ${y1} L ${x2} ${y2}`, { stroke: c, sw: w }) + path(`M ${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} L ${x2} ${y2} L ${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)}`, { stroke: c, sw: w }); };
export function bestResponse() {
  let s = sheet();
  // lamplight on the column being considered
  s += mv(mv(box(GX, GY, CW, CH * 2, { fill: LAMP, extra: ' opacity=".55"' }), 0, 0.05, { o: 0 }, {}), 0.33, 0.36, {}, { o: 0 });
  s += mv(mv(box(GX + CW, GY, CW, CH * 2, { fill: LAMP, extra: ' opacity=".55"' }), 0.33, 0.37, { o: 0 }, {}), 0.67, 0.7, {}, { o: 0 });
  [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([c, r]) => { s += cellContent(c, r); });
  // your best responses: down, in both columns
  s += drawOn(arrow(GX + CW / 2, GY + CH - 40, GX + CW / 2, GY + CH + 40, RED), 0.06, 0.12) + appear(ty(GX + CW / 2 - 16, GY + CH + 30, 'FREE BEATS 1 YEAR', { size: 16, fill: RED, anchor: 'end' }), 0.1, 0.14);
  s += drawOn(arrow(GX + CW * 1.5, GY + CH - 40, GX + CW * 1.5, GY + CH + 40, RED), 0.38, 0.44) + appear(ty(GX + CW * 1.5 - 16, GY + CH + 30, '5 BEATS 10', { size: 16, fill: RED, anchor: 'end' }), 0.42, 0.46);
  // the partner reasons the same way: across, in both rows
  s += drawOn(arrow(GX + CW - 40, GY + 24, GX + CW + 40, GY + 24, '#2F5FA0') + arrow(GX + CW - 40, GY + CH + 24, GX + CW + 40, GY + CH + 24, '#2F5FA0'), 0.68, 0.73);
  s += pop(`<ellipse cx="${GX + CW * 1.5}" cy="${GY + CH * 1.5 + 18}" rx="166" ry="98" fill="none" stroke="${RED}" stroke-width="6"/>`, 0.73, 0.77, '50% 50%');
  s += pop(stamp(680, 735, 'DOMINANT STRATEGY: CONFESS', RED, -2, 36), 0.74, 0.8, '50% 50%');
  return crop(svg(1200, 820, s, 'The same grid. Lamplight falls on the first column, “partner stays silent”: an arrow points down from staying silent to confessing, free beats 1 year. Then the second column: down again, 5 beats 10. Your partner reasons the same way, arrows across. Both end in the bottom-right cell, circled: dominant strategy, confess.'));
}
export function dilemma() {
  let s = sheet();
  [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([c, r]) => { s += cellContent(c, r); });
  s += mv(box(GX, GY, CW * 2, CH * 2, { fill: '#1C1C1F', extra: ' opacity=".35"' }), 0.05, 0.12, { o: 0 }, {});
  s += mv(box(GX + 6, GY + 6, CW - 12, CH - 12, { fill: LAMP, extra: ' opacity=".6"' }) + cellContent(0, 0), 0.1, 0.18, { o: 0 }, {});
  s += mv(box(GX + CW + 6, GY + CH + 6, CW - 12, CH - 12, { fill: '#F3D3D3', extra: ' opacity=".9"' }) + cellContent(1, 1), 0.05, 0.12, { o: 0 }, {});
  s += appear(be(GX + CW * 1.5, GY + 2 * CH - 12, 'WHERE THEY END', { size: 24, fill: RED }) + be(GX + CW / 2, GY + CH - 12, 'WHERE THEY COULD BE', { size: 24, fill: '#8A6A12' }), 0.12, 0.2);
  s += drawOn(path(`M ${GX + CW + 60} ${GY + CH + 60} Q ${GX + CW} ${GY + CH} ${GX + CW - 60} ${GY + CH - 60}`, { stroke: INK, sw: 4, extra: ' stroke-dasharray="10 10"' }), 0.2, 0.26);
  s += drawOn(path(`M ${GX - 18} ${GY - 18} L ${GX + 2 * CW + 18} ${GY - 18} L ${GX + 2 * CW + 18} ${GY + 2 * CH + 18} L ${GX - 18} ${GY + 2 * CH + 18} Z`, { stroke: RED, sw: 3 }), 0.28, 0.38);
  s += pop(`<g transform="rotate(-3 485 752)">${box(272, 730, 426, 44, { fill: INK })}${ty(485, 759, 'NOBODY MADE A MISTAKE. THE STRUCTURE DID.', { size: 16, fill: LAMP })}</g>`, 0.36, 0.44, '50% 50%');
  return crop(svg(1200, 820, s, 'The same grid in shadow. The bottom-right cell, both confess, 5 years each, is lit red: where they end. The top-left cell, both silent, 1 year each, glows with lamplight: where they could have been. A red frame draws around the whole grid. Caption: nobody made a mistake, the structure did.'));
}

// ---------- it's everywhere: three case folders, each the same shape ----------
export function everywhere() {
  const cases = [
    ['CASE 1: TWO SHOPS', 'cut prices', 'keep prices', 'shop'],
    ['CASE 2: TWO COUNTRIES', 'build weapons', 'hold back', 'arms'],
    ['CASE 3: ATHLETES', 'dope', 'stay clean', 'dope'],
  ];
  let s = '';
  const icon = (k, x, y) => k === 'shop' ? path(`M ${x - 50} ${y} L ${x + 20} ${y} L ${x + 50} ${y + 28} L ${x + 20} ${y + 56} L ${x - 50} ${y + 56} Z`, { fill: GOLD, stroke: INK, sw: 3 }) + ty(x - 12, y + 38, '%', { size: 30 })
    : k === 'arms' ? path(`M ${x - 12} ${y + 60} L ${x - 12} ${y} Q ${x} ${y - 30} ${x + 12} ${y} L ${x + 12} ${y + 60} Z`, { fill: '#9A9A9A', stroke: INK, sw: 3 }) + path(`M ${x - 12} ${y + 44} L ${x - 30} ${y + 64} L ${x - 12} ${y + 58} M ${x + 12} ${y + 44} L ${x + 30} ${y + 64} L ${x + 12} ${y + 58}`, { fill: RED, stroke: INK, sw: 3 })
      : box(x - 16, y - 4, 32, 64, { fill: '#DDE7EE', stroke: INK, sw: 3, r: 6 }) + box(x - 16, y + 30, 32, 30, { fill: '#7FB2D9', r: 4 }) + box(x - 20, y - 14, 40, 14, { fill: INK, r: 3 });
  cases.forEach(([title, grab, hold, k], i) => {
    const x = 60 + i * 380, a = i / 3 + 0.02;
    let f = path(`M ${x} 150 L ${x + 120} 150 L ${x + 140} 172 L ${x + 340} 172 L ${x + 340} 700 L ${x} 700 Z`, { fill: '#D9C79F', stroke: INK, sw: 3 });
    f += be(x + 170, 220, title, { size: 30 }) + icon(k, x + 170, 250);
    const gx = x + 60, gy = 370, w = 120, h = 110;
    f += box(gx, gy, w * 2, h * 2, { fill: PAPER, stroke: INK, sw: 3 }) + path(`M ${gx + w} ${gy} L ${gx + w} ${gy + 2 * h} M ${gx} ${gy + h} L ${gx + 2 * w} ${gy + h}`, { stroke: INK, sw: 3 });
    f += box(gx + 4, gy + 4, w - 8, h - 8, { fill: LAMP }) + ty(gx + w / 2, gy + h / 2 + 8, 'both do well', { size: 17 });
    f += box(gx + w + 4, gy + h + 4, w - 8, h - 8, { fill: '#F3D3D3' }) + ty(gx + w * 1.5, gy + h * 1.5 + 8, 'both worse', { size: 17, fill: RED });
    f += ty(gx + w / 2, gy - 12, hold, { size: 17, fill: '#6B6458' }) + ty(gx + w * 1.5, gy - 12, grab, { size: 17, fill: '#6B6458' });
    f += `<g transform="rotate(-90 ${gx - 14} ${gy + h / 2})">${ty(gx - 14, gy + h / 2, hold, { size: 13, fill: '#6B6458' })}</g><g transform="rotate(-90 ${gx - 14} ${gy + h * 1.5})">${ty(gx - 14, gy + h * 1.5, grab, { size: 13, fill: '#6B6458' })}</g>`;
    f += `<ellipse cx="${gx + w * 1.5}" cy="${gy + h * 1.5}" rx="70" ry="62" fill="none" stroke="${RED}" stroke-width="4"/>`;
    f += ty(x + 170, 650, 'each grabs; both lose', { size: 18, fill: RED });
    s += mv(f, a, a + 0.08, { y: 60, o: 0, r: i - 1 }, {}, { origin: '50% 100%' });
  });
  s += appear(be(600, 90, 'SAME SHAPE, DIFFERENT CASE', { size: 44, fill: LAMP }), 0, 0.04);
  return svg(1200, 760, s, 'Three case folders, each with the same 2×2 shape. Two shops: cut prices or keep prices. Two countries: build weapons or hold back. Athletes: dope or stay clean. In each, the top-left cell, both hold back, is “both do well”; the bottom-right, both grab, is circled “both worse”: each grabs, both lose.');
}

// ---------- the way out: a game board ----------
const pawn = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="30" ry="10" fill="rgba(0,0,0,.25)"/><path d="M -24 0 Q -24 -14 -12 -20 Q -18 -40 -10 -54 Q 0 -62 10 -54 Q 18 -40 12 -20 Q 24 -14 24 0 Z" fill="${c}" stroke="${INK}" stroke-width="3"/><circle cx="0" cy="-66" r="16" fill="${c}" stroke="${INK}" stroke-width="3"/></g>`;
const token = (x, y, m, r = 22) => dot(x, y, r, { fill: m === 'C' ? '#3FA66B' : P1, stroke: INK, sw: 3 }) + txt(x, y + 8, m, { font: ROUND, size: 22, weight: 700, fill: '#fff' });
export function playAgain() {
  let s = '';
  // step 0: the game repeats: two pawns hop round after round
  let one = '';
  const tiles = 8, tx = (i) => 110 + i * 130;
  for (let i = 0; i < tiles; i++) one += box(tx(i) - 56, 330, 112, 112, { fill: i % 2 ? '#F4E9D2' : '#EADBBE', stroke: INK, sw: 3, r: 10 }) + txt(tx(i), 400, `R${i + 1}`, { font: ROUND, size: 30, weight: 700, fill: '#7A6A4C' });
  let pw = pawn(tx(tiles - 1) - 20, 420, P1, 0.8) + pawn(tx(tiles - 1) + 20, 420, P2, 0.8);
  for (let i = tiles - 1; i > 0; i--) pw = mv(pw, 0.02 + (i - 1) * 0.018, 0.02 + i * 0.018, { x: -130, y: -30 * Math.sin(Math.PI) }, {});
  one += pw;
  one += appear(txt(600, 250, 'THE SAME PLAYERS MEET AGAIN', { font: ROUND, size: 40, weight: 700, fill: '#FFF7E6' }) + txt(600, 560, 'today’s move changes how they treat you tomorrow', { font: ROUND, size: 28, weight: 500, fill: '#D8F0E3' }), 0.06, 0.12);
  s += mv(one, 0.31, 0.34, {}, { o: 0 });
  // step 1: Axelrod's tournament: every strategy plays every other
  let two = '';
  const cx = 420, cy = 420, R = 230, cols = [P1, P2, P3, P4, '#9B6BD9', '#F28C38', '#4CC2C4', '#E36FA8'];
  const at = (i) => [cx + R * Math.cos(-Math.PI / 2 + i * Math.PI / 4), cy + R * Math.sin(-Math.PI / 2 + i * Math.PI / 4)];
  two += dot(cx, cy, R + 50, { fill: '#2A8A63', stroke: '#14452F', sw: 6 });
  let lines = ''; for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const [x1, y1] = at(i), [x2, y2] = at(j); lines += path(`M ${x1} ${y1} L ${x2} ${y2}`, { stroke: '#FFF7E6', sw: 2, extra: ' opacity=".45"' }); }
  two += drawOn(lines, 0.36, 0.42);
  cols.forEach((c, i) => { const [x, y] = at(i); two += pawn(x, y + 30, c, i === 0 ? 0.95 : 0.8); });
  two += appear(txt(cx, 70, '1980 · AXELROD’S TOURNAMENT', { font: ROUND, size: 34, weight: 700, fill: '#FFF7E6' }) + txt(cx, 106, 'strategies play each other, over and over', { font: ROUND, size: 22, fill: '#D8F0E3' }), 0.34, 0.38);
  // the winner: a trophy for Tit for Tat (no invented scores)
  two += pop(path('M 880 300 L 1040 300 L 1030 380 Q 1020 430 960 440 Q 900 430 890 380 Z', { fill: P3, stroke: INK, sw: 4 }) + path('M 880 320 Q 830 330 846 370 Q 860 400 892 392 M 1040 320 Q 1090 330 1074 370 Q 1060 400 1028 392', { stroke: INK, sw: 6 }) + box(930, 440, 60, 50, { fill: P3, stroke: INK, sw: 4 }) + box(890, 490, 140, 34, { fill: WOOD, stroke: INK, sw: 4, r: 6 })
    + txt(960, 580, 'WINNER: TIT FOR TAT', { font: ROUND, size: 30, weight: 700, fill: '#FFF7E6' }) + txt(960, 616, 'entered by Anatol Rapoport', { font: ROUND, size: 22, fill: '#D8F0E3' }), 0.42, 0.46, '50% 100%');
  s += mv(mv(two, 0.33, 0.36, { o: 0 }, {}), 0.64, 0.67, {}, { o: 0 });
  // step 2: Tit for Tat's two rules, and its echo
  let three = '';
  const card = (x, n, t1, t2) => `<g transform="rotate(${n === 1 ? -3 : 3} ${x + 190} 200)">${box(x, 110, 380, 180, { fill: '#FFF7E6', stroke: INK, sw: 4, r: 16 })}${dot(x + 50, 160, 28, { fill: P1, stroke: INK, sw: 3 })}${txt(x + 50, 170, String(n), { font: ROUND, size: 30, weight: 700, fill: '#fff' })}${txt(x + 210, 180, t1, { font: ROUND, size: 30, weight: 700 })}${txt(x + 210, 222, t2, { font: ROUND, size: 30, weight: 700 })}</g>`;
  three += pop(card(160, 1, 'Cooperate on', 'the first move'), 0.67, 0.7, '50% 50%') + pop(card(660, 2, 'Then copy their', 'last move'), 0.7, 0.73, '50% 50%');
  const them = ['C', 'C', 'D', 'C', 'D', 'D', 'C', 'C'], tft = ['C', ...them.slice(0, 7)];
  three += txt(140, 470, 'THEM', { font: ROUND, size: 26, weight: 700, fill: '#FFF7E6', anchor: 'end' }) + txt(140, 600, 'TIT FOR TAT', { font: ROUND, size: 22, weight: 700, fill: '#FFF7E6', anchor: 'end' });
  them.forEach((m, i) => { const x = 200 + i * 125, a = 0.73 + i * 0.01; three += pop(token(x, 462, m), a, a + 0.008, '50% 50%') + pop(token(x, 592, tft[i]), a + 0.004, a + 0.012, '50% 50%'); if (i < 7) three += drawOn(path(`M ${x + 14} ${484} L ${x + 110} ${568}`, { stroke: '#FFF7E6', sw: 3, extra: ' opacity=".7"' }), a + 0.004, a + 0.01); });
  three += appear(txt(640, 700, 'an echo, one move behind', { font: ROUND, size: 28, weight: 600, fill: '#D8F0E3' }), 0.78, 0.81);
  three += appear(txt(640, 740, 'It won Axelrod’s first tournament and a second, larger one.', { font: ROUND, size: 22, weight: 600, fill: '#FFF7E6' }), 0.78, 0.81);
  s += mv(three, 0.66, 0.69, { o: 0 }, {});
  return svg(1200, 760, s, 'A game board. First, two pawns hop along eight round tiles: the same players meet again. Then Axelrod’s 1980 tournament: eight coloured pawns around a green table, every one playing every other, and a scoreboard with Tit for Tat at the top, entered by Anatol Rapoport, winner of the first and a second, larger tournament. Then two rule cards: cooperate on the first move; then copy their last move; and two rows of moves, theirs and Tit for Tat’s, the second an echo of the first, one move behind.');
}

// ---------- nice, retaliatory, forgiving, clear; and the shadow of the future ----------
export function traits() {
  const g = uid('g');
  let s = defs(`<linearGradient id="${g}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></linearGradient>`);
  const traits4 = [['NICE', 'never defects first', '#3FA66B'], ['RETALIATORY', 'answers a defection', P1], ['FORGIVING', 'goes back to cooperating', P2], ['CLEAR', 'easy to read', '#9B6BD9']];
  let cards = '';
  traits4.forEach(([t, d, c], i) => {
    const x = 70 + i * 275, a = 0.02 + i * 0.03;
    const face = box(x, 90, 240, 320, { fill: '#FFF7E6', stroke: INK, sw: 4, r: 18 }) + box(x + 14, 104, 212, 120, { fill: c, r: 12 }) + txt(x + 120, 300, t, { font: ROUND, size: t.length > 9 ? 28 : 36, weight: 700 }) + txt(x + 120, 340, d, { font: ROUND, size: 19, fill: '#5C5246' });
    const icon = i === 0 ? dot(x + 120, 164, 34, { fill: '#fff' }) + path(`M ${x + 104} ${172} Q ${x + 120} ${188} ${x + 136} ${172}`, { stroke: c, sw: 5 }) + dot(x + 108, 154, 4, { fill: c }) + dot(x + 132, 154, 4, { fill: c })
      : i === 1 ? path(`M ${x + 80} 190 L ${x + 160} 140 M ${x + 160} 140 L ${x + 136} 140 M ${x + 160} 140 L ${x + 152} 162 M ${x + 160} 190 L ${x + 80} 140 M ${x + 80} 140 L ${x + 104} 140 M ${x + 80} 140 L ${x + 88} 162`, { stroke: '#fff', sw: 7 })
      : i === 2 ? path(`M ${x + 120} 196 Q ${x + 74} 166 ${x + 86} 142 Q ${x + 100} 124 ${x + 120} 146 Q ${x + 140} 124 ${x + 154} 142 Q ${x + 166} 166 ${x + 120} 196 Z`, { fill: '#fff' })
        : `<ellipse cx="${x + 120}" cy="164" rx="50" ry="28" fill="#fff"/><circle cx="${x + 120}" cy="164" r="16" fill="${c}"/>`;
    cards += mv(face + icon, a, a + 0.05, { sx: 0.02, o: 0 }, {}, { origin: '50% 50%' });
  });
  s += mv(cards, 0.5, 0.56, {}, { s: 0.6, y: -50 }, { origin: [600, 90] });
  // the shadow of the future: the lamp from the interrogation room, behind a stack of future rounds
  let sh = '';
  sh += box(0, 560, 1200, 200, { fill: '#2A8A63' });
  sh += path('M 470 640 L 1080 560 L 1080 640 L 470 700 Z', { fill: `url(#${g})` });
  const future = ['NEXT WEEK', 'NEXT MONTH', 'NEXT YEAR'];
  future.forEach((f, i) => { const x = 680 + i * 140, h = 150 + i * 60; sh += box(x, 560 - h, 110, h, { fill: '#F4E9D2', stroke: INK, sw: 3, r: 8 }) + txt(x + 55, 590 - h + 20, f, { font: ROUND, size: 16, weight: 700, fill: '#7A6A4C' }); });
  sh += path('M 1150 120 L 1150 250', { stroke: '#333', sw: 3 }) + path('M 1110 290 L 1132 250 L 1168 250 L 1190 290 Z', { fill: '#2A2A2A', stroke: '#444', sw: 2 }) + dot(1150, 292, 10, { fill: LAMP });
  sh += box(380, 600, 180, 90, { fill: '#EADBBE', stroke: INK, sw: 3, r: 10 }) + txt(470, 674, 'TODAY', { font: ROUND, size: 24, weight: 700, fill: '#7A6A4C' }) + pawn(470, 640, P1, 0.9);
  sh += txt(300, 480, 'THE SHADOW', { font: BEBAS, size: 70, fill: '#FFF7E6', ls: 3 }) + txt(300, 540, 'OF THE FUTURE', { font: BEBAS, size: 70, fill: '#FFF7E6', ls: 3 });
  s += mv(sh, 0.52, 0.6, { o: 0 }, {});
  return svg(1200, 760, s, 'Four game cards flip over: nice, never defects first; retaliatory, answers a defection; forgiving, goes back to cooperating; clear, easy to read. Then they shrink to the top, and the lamp from the interrogation room shines from behind a stack of future rounds (next week, next month, next year), casting a long shadow over a pawn standing on today: the shadow of the future.');
}

// ---------- the takeaway: the grid becomes a board, and both pawns move to the better square ----------
export function boardEnd() {
  let s = '';
  const x0 = 170, y0 = 60, w = 220;
  const sq = [[0, 0, '#F2D98A', 'both silent', '1 year each'], [1, 0, '#EADBBE', '', ''], [0, 1, '#EADBBE', '', ''], [1, 1, '#E9B8B0', 'both confess', '5 years each']];
  s += box(x0 - 20, y0 - 20, w * 2 + 40, w * 2 + 40, { fill: WOOD, stroke: INK, sw: 4, r: 18 });
  for (const [c, r, col, t1, t2] of sq) s += box(x0 + c * w, y0 + r * w, w, w, { fill: col, stroke: INK, sw: 3 }) + (t1 ? txt(x0 + c * w + w / 2, y0 + r * w + 50, t1, { font: ROUND, size: 24, weight: 700, fill: '#5C5246' }) + txt(x0 + c * w + w / 2, y0 + r * w + 82, t2, { font: ROUND, size: 22, fill: '#5C5246' }) : '');
  s += mv(pawn(x0 + 70, y0 + 196, P1, 1) + pawn(x0 + 150, y0 + 196, P2, 1), 0.55, 0.85, { x: w, y: w }, {});
  s += pop(path(`M ${x0 + 20} ${y0 + 212} L ${x0 + 200} ${y0 + 212}`, { stroke: '#3FA66B', sw: 8 }), 0.85, 0.9, '50% 50%');
  const chips = ['meet again', 'keep score', 'be nice, retaliatory, forgiving, clear'];
  chips.forEach((t, i) => { const wd = t.length * 12 + 44; s += pop(box(690, 120 + i * 90, wd, 56, { fill: '#FFF7E6', stroke: INK, sw: 3, r: 28 }) + txt(690 + wd / 2, 157 + i * 90, t, { font: ROUND, size: 22, weight: 700 }), 0.2 + i * 0.1, 0.28 + i * 0.1, '0% 50%'); });
  return svg(1200, 560, s, 'The 2×2 grid becomes a wooden game board. Two pawns start on “both confess, 5 years each” and move together to “both silent, 1 year each”. Chips: meet again; keep score; be nice, retaliatory, forgiving, clear.');
}

// Helpers and colours, exported so other page styles of this text can reuse them (STYLES.md).
export { FELT, GX, INK, READ, TYPE, arrow, be, cell, cellContent, crop, figure, freeDoor, pawn, room, sheet, stamp, tally, token, ty };
