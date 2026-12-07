// "Kinds of picture: a catalogue", as a CATALOGUE (page style shells/catalogue.js). The content is read from document.md
// (the groups become the key, each "##" entry a card), so the words on the page are the document's own. Each card's picture is
// that kind of picture itself, drawn small in two inks (scenes.js). Look: a library card catalogue.
import { readFileSync } from 'node:fs';
import * as S from './scenes.js';

const doc = readFileSync(new URL('./document.md', import.meta.url), 'utf8');
const [head, ...entries] = doc.split(/^## /m);
const title = head.match(/^# (.+)$/m)[1];
const intro = head.split('\n').slice(1).filter((l) => l.trim() && !(l.startsWith('*') && l.endsWith('*'))).map((l) => `<p>${l}</p>`).join('');
const groupsBlock = entries.shift();   // "The groups"
if (!/^The groups/.test(groupsBlock)) throw new Error('document.md: the first ## section must be "The groups"');

// group lines: "- **Label (gloss):** Kind; Kind."  (id, short label, the line)
const KEYS = { 'Getting things done': 'getting', 'Stories and journeys': 'stories', 'How things work': 'work', 'Thinking it through': 'thinking', 'Analogies and films': 'analogies', Numbers: 'numbers', Words: 'words', 'Rules and open questions': 'rules', Pictures: 'pictures' };
const groups = [...groupsBlock.matchAll(/^- \*\*(.+?):\*\* (.+)$/gm)].map(([, label, rest]) => {
  const short = label.replace(/ \(.*\)$/, ''), id = KEYS[short];
  if (!id) throw new Error('unknown group: ' + short);
  return { id, label: short, long: label, text: rest };
});

// scene for each kind, by its heading in document.md
const SCENES = {
  'Checklist / road map': S.checklist, 'Action board': S.actionBoard, Storyboard: S.storyboard, 'Journey map': S.journeyMap, 'Circle journey': S.circleJourney, Timeline: S.timeline,
  Flowchart: S.flowchart, 'A little motion': S.littleMotion, 'Layered stack': S.layeredStack, Sets: S.sets, 'Quadrant chart': S.quadrant, '2×2 matrix': S.matrix, 'Side-by-side': S.sideBySide,
  'Option cards': S.optionCards, 'Idea map': S.ideaMap, Analogy: S.analogy, 'Short film': S.shortFilm, Meme: S.meme, 'Graphs and charts': S.chart, 'Heat map': S.heatMap, Redline: S.redline,
  'Margin notes': S.marginNotes, 'Key words': S.keyWords, 'Boxes and groups': S.boxes, 'Rules and limits': S.rulesLimits, 'Decided and still open': S.decidedOpen,
  Sketchnote: S.sketchnote, 'Redline notebook': S.redlineNotebook, 'Rube Goldberg machine': S.rube, 'Radio dial': S.radioDial, Chalkboard: S.chalkboard, 'Stick cartoon': S.stickCartoon,
  'Comic panels': S.comicPanels, Map: S.mapPic, 'Subway diagram': S.subway, 'Labelled still': S.labelledStill,
};

const cards = entries.map((e) => {
  const [name, ...rest] = e.trim().split('\n'), body = rest.join('\n').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const gl = body.shift().replace(/^\*|\*$/g, ''), g = groups.find((x) => x.label === gl);
  if (!g) throw new Error(`${name}: unknown group "${gl}"`);
  if (!SCENES[name.trim()]) throw new Error(`no picture for "${name.trim()}"`);
  const extra = body.filter((t) => /^(Can carry|Good for): /.test(t)).map((t) => { const i = t.indexOf(': '); return { label: t.slice(0, i), text: t.slice(i + 2) }; });
  const text = body.filter((t) => !/^(Can carry|Good for): /.test(t)).map((t) => `<p>${t}</p>`).join('');
  return { id: name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'kind', name: name.trim(), tags: [g.id], text, extra, scene: SCENES[name.trim()] };
});
// "2×2 matrix" slugs to "2-2-matrix"; make sure every id is unique
if (new Set(cards.map((c) => c.id)).size !== cards.length) throw new Error('duplicate card ids');

export default {
  id: 'picture-types-catalogue',
  style: 'catalogue',
  lookName: 'Library card catalogue',
  board: { art: 7, creativity: 6, motion: 5 },
  title,
  short: 'Kinds of picture',
  source: 'Made with Visualize Anything from the product’s own list of the kinds of picture it can draw.',
  fonts: ['Courier+Prime:wght@400;700', 'Special+Elite', 'Source+Serif+4:ital,wght@0,400;0,600;0,700;1,400'],
  noun: 'kinds',
  hero: { kicker: 'A CARD CATALOGUE', title, sub: 'A card for every kind of picture, each drawn as the kind it describes', lede: intro, cue: 'Tap a card to open it. The heart keeps it on your shortlist; the cross hides it.', scene: S.cabinet },
  key: { head: 'The key: nine drawers', intro: '<p>Each group below has its own drawer. Its line lists the cards inside.</p>', items: groups.map((g) => ({ id: g.id, label: g.label, long: g.long, text: g.text, scene: S.KEY_SCENES[g.id] })) },
  cat: { head: 'All the cards', hint: 'Search, pick a drawer, or keep a shortlist.' },
  cards,
};
