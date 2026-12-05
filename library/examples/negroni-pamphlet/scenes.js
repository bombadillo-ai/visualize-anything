// New pictures for the Negroni pamphlet, in the SAME look as the Negroni story (Milan aperitivo poster): the masthead.
// Everything else is imported from ../negroni/scenes.js (whole scenes and their helpers).
import { mv, appear, pop, enter, loop, svg } from '../../kit/scene.js';
import { defs, path, box, dot, txt } from '../../kit/media.js';
import { INK, ORANGE, OSW, bandsIn, cube, ellipseShadow, glass, halfSlice, ital, lab, badge } from '../negroni/scenes.js';

export * from '../negroni/scenes.js';   // hero, needs, ratio, build, look, garnish, family, finale and the helpers

const RED = '#D62A1F', WINE = '#6A1020', GINC = '#BCE4CE', GREEN = '#2F8F5B', CREAM = '#FFF4E8';

// ---------- masthead: stripes sweep in, the glass is poured in three equal bands, the ice drops, the orange lands, the badge pops ----------
export function masthead() {
  const g = glass(640, 150, 400, 316, 600, { wall: 12, base: 26 });
  let s = defs(g.defs);
  s += enter(path('M -40 790 L 1240 260 L 1240 370 L -40 900 Z', { fill: ORANGE }) + path('M -40 690 L 1240 160 L 1240 192 L -40 722 Z', { fill: INK }), 0, 0.3, -900, 380);
  s += pop(loop(dot(1000, 230, 130, { fill: '#F9C2B8' }), 'pulse', { dur: 4.5, origin: [1000, 230] }), 0.05, 0.3, '50% 50%');
  s += ellipseShadow(640, 770, 250);
  s += g.clip(bandsIn(g, [GINC, RED, WINE], 0.14, 0.34));
  s += g.clip(mv(cube(540, 330, 200), 0.46, 0.62, { y: -420, o: 0 }, {}));
  s += g.walls;
  // the three names, level with their bands (gin at the bottom)
  const left = (y) => 640 - g.half(y) - 34;
  [['sweet vermouth', 306, 0.3], ['Campari', 470, 0.24], ['gin', 634, 0.18]].forEach(([t, y, a]) => { s += appear(lab(left(y), y + 14, t, { size: 46, weight: 600, anchor: 'end' }), a, a + 0.07, 12); });
  s += mv(halfSlice(840, 150, 104, -24), 0.62, 0.74, { s: 0.2, o: 0, y: -60 }, {}, { origin: '50% 100%' });
  const badgeArt = dot(0, 0, 112, { fill: RED, stroke: INK, sw: 5 }) + txt(0, 14, '1 : 1 : 1', { font: OSW, size: 52, weight: 700, fill: CREAM }) + txt(0, 56, 'equal parts', { font: OSW, size: 30, fill: CREAM, weight: 400 });
  s += pop(`<g transform="translate(150 735)">${loop(badgeArt, 'sway', { origin: [150, 735], dur: 5 })}</g>`, 0.72, 0.86, '50% 50%');
  return svg(1200, 900, s, 'A poster-style Negroni being made: orange and black diagonals sweep across, a short glass fills with three equal bands (gin, Campari, sweet vermouth), a large ice cube drops in, a half slice of orange lands on the rim, and a red badge reads 1 : 1 : 1, equal parts.');
}
