// A contact sheet of every doodle in doodles.js, on a grid, each with its name underneath.
import { C, frame, caps } from './hand.js';
import * as D from './doodles.js';

export default function sheet() {
  const cols = 8, cw = 230, ch = 205, ox = 40, oy = 40;
  const items = [
    ['hoplite', (x, y) => D.hoplite(x + 50, y + 15, 1.1)],
    ['patton', (x, y) => D.patton(x + 50, y + 25, 1.1)],
    ['briefcase', (x, y) => D.briefcase(x + 50, y + 15, 1.1)],
    ['ladder', (x, y) => D.ladder(x + 60, y + 10, 1.1)],
    ['goldball', (x, y) => D.goldball(x + 50, y + 10, 1.1)],
    ['scroll', (x, y) => D.scroll(x + 50, y + 15, 1.1)],
    ['rocket', (x, y) => D.rocket(x + 60, y + 10, 1.1)],
    ['silo', (x, y) => D.silo(x + 50, y + 15, 1.1)],
    ['book', (x, y) => D.book(x + 50, y + 15, 1.1)],
    ['castle', (x, y) => D.castle(x + 50, y + 15, 1.1)],
    ['qmark', (x, y) => D.qmark(x + 60, y + 10, 1.1)],
    ['glove', (x, y) => D.glove(x + 50, y + 25, 1.1)],
    ['judo', (x, y) => D.judo(x + 50, y + 15, 1.1)],
    ['bolt', (x, y) => D.bolt(x + 60, y + 10, 1.1)],
    ['cat', (x, y) => D.cat(x + 50, y + 25, 1.1)],
    ['hat', (x, y) => D.hat(x + 30, y + 40, 1.1)],
    ['dude', (x, y) => D.dude(x + 40, y + 15, 1.1)],
    ['tennis', (x, y) => D.tennis(x + 70, y + 30, 1.1)],
    ['truck', (x, y) => D.truck(x + 20, y + 25, 1.1)],
    ['mound', (x, y) => D.mound(x + 50, y + 25, 1.1)],
    ['ninjaJet', (x, y) => D.ninjaJet(x + 115, y + 60, 1.1, 24)],
    ['goal', (x, y) => D.goal(x + 45, y + 20, 130, 86)],
    ['swarm', (x, y) => D.swarm(x + 10, y + 10, x + 90, y + 100, x + 200, y + 55, 8, 7)],
    ['pin', (x, y) => D.pin(x + 115, y + 110, 1.4)],
    ['person', (x, y) => D.person(x + 80, y + 25, 1.0, 540, 'phone')],
    ['person (knife)', (x, y) => D.person(x + 70, y + 25, 1.0, 541, 'knife') + D.knife(x + 140, y + 80, 1.0)],
    ['knife', (x, y) => D.knife(x + 90, y + 60, 1.4)],
    ['clipboard', (x, y) => D.clipboard(x + 70, y + 25, 90, 120)],
    ['elephant', (x, y) => D.elephant(x + 100, y + 55, 1.4)],
    ['jet', (x, y) => D.jet(x + 115, y + 55, 1.6)],
    ['piece', (x, y) => ['p', 'q', 'r', 'k', 'b'].map((k, i) => D.piece(k, x + 28 + i * 38, y + 60, 70, i % 2 === 0)).join('')],
    ['chessboard', (x, y) => D.chessboard(x + 55, y + 22, 14, [['p', 'e4', true], ['p', 'e5', false], ['k', 'e1', true], ['q', 'd8', false]], undefined, undefined, undefined, undefined, 'e4', 1.1)],
    ['stone', (x, y) => D.stone(x + 70, y + 60, 24, true) + D.stone(x + 130, y + 60, 24, false)],
    ['goboard', (x, y) => D.goboard(x + 45, y + 10, 130, [[3, 3], [9, 9]], [[4, 3], [10, 9]], [[6, 6]])[0]],
  ];
  let inner = '';
  items.forEach(([name, draw], i) => {
    const x = ox + (i % cols) * cw, y = oy + Math.floor(i / cols) * ch;
    inner += draw(x, y);
    inner += caps(x + cw / 2 - 10, y + ch - 28, name, { size: 15, c: C.muted });
  });
  return frame(inner, { title: 'Doodle contact sheet' });
}
