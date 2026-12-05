// The prisoner's dilemma as a STORYBOOK: 17 pages turned one at a time, the words set into each page's quiet area
// (a paper slip, a caption strip, a thought bubble, a typed offer sheet, a table laid over the case-file grid, game cards).
// Same text as the scrolling piece (pieces/prisoners-dilemma/document.md), same look (noir procedural, then a game board).
import * as S from './scenes.js';
import { fx } from '../../kit/sources.js';

const sx = (s) => `class="sx" style="--s:${s}"`;
const TYPE = "'Special Elite','Courier New',monospace", BEBAS = "'Bebas Neue',Impact,sans-serif", ROUND = "'Fredoka','Nunito',sans-serif";
const NOIR = '#0E0E10';
const table = `<table class="gt"><thead><tr><th ${sx(0.1)}><h2>The four outcomes</h2></th><th ${sx(0.2)}>Your partner stays silent</th><th ${sx(0.2)}>Your partner confesses</th></tr></thead><tbody>
<tr><th ${sx(0.3)}>You stay silent</th><td ${sx(0.4)}>1 year each</td><td ${sx(0.53)}>You: 10 years. Partner: free</td></tr>
<tr><th ${sx(0.3)}>You confess</th><td ${sx(0.66)}>You: free. Partner: 10 years</td><td ${sx(0.79)}>5 years each</td></tr></tbody></table>`;
const trait = (name, rest, id) => `<li><strong>${name}:</strong> ${id ? fx(rest, id) : rest}</li>`;

export default {
  id: 'prisoners-dilemma-storybook',
  style: 'storybook',
  text: 'prisoners-dilemma',
  lookName: 'Noir procedural, then a game board',
  board: { art: 7, creativity: 8, motion: 7 },
  title: 'The prisoner’s dilemma: why two sensible people end up worse off, and how they escape (a storybook)',
  source: 'Made with Visualize Anything from a short written explainer on the prisoner’s dilemma. The prison sentences are an example: the dilemma works with any numbers in the same order.',
  fonts: ['Special+Elite', 'Bebas+Neue', 'Fredoka:wght@400;500;600;700'],
  ui: { bar: '#0A0A0C', ink: '#EEEAE0', accent: '#F5E6B8', page: '#050506' },
  wordStyles: {
    cover: { ink: '#EDE6D6', font: TYPE, strong: '#fff', hfont: BEBAS, hink: '#F5E6B8', pad: 0 },
    paper: { bg: '#EDE6D6', ink: '#1A1A1A', font: TYPE, strong: '#C8102E', hfont: BEBAS, hink: '#1A1A1A', radius: '2px', shadow: '0 14px 30px -10px rgba(0,0,0,.7)', pad: 20 },
    sheet: { bg: '#EDE6D6', ink: '#1A1A1A', font: TYPE, strong: '#C8102E', hfont: BEBAS, hink: '#1A1A1A', pad: 8 },
    strip: { bg: 'rgba(12,12,14,.94)', ink: '#F5E6B8', font: TYPE, strong: '#fff', hfont: BEBAS, hink: '#E86060', pad: 20 },
    bubble: { bg: '#F4F1EA', ink: '#141414', font: TYPE, strong: '#C8102E', hfont: BEBAS, hink: '#141414', border: '4px solid #141414', radius: 'calc(46*var(--u))', pad: 26, lh: 1.42 },
    gcard: { bg: '#FFF7E6', ink: '#2B2620', font: ROUND, strong: '#1E6B4E', hfont: ROUND, hink: '#1E6B4E', border: '4px solid #141414', radius: 'calc(22*var(--u))', pad: 22 },
    plain: { ink: '#FFF7E6', font: ROUND, strong: '#F2C230', hfont: ROUND, hink: '#FFF7E6', pad: 0 },
    cols: { ink: '#2B2620', font: ROUND, strong: '#1E6B4E', pad: 0 },
  },
  extraCss: `
.wd.cover p{margin:0 0 .7em}.wd.cover .kick{font-size:.85em;letter-spacing:.14em;color:#E86060;margin-bottom:.9em}
.wd.cover .sub{font:600 1.3em/1.2 ${BEBAS};letter-spacing:.04em;color:#F5E6B8;margin-bottom:1em}
.wd.cover h1{font-weight:400;letter-spacing:.02em;margin-bottom:.15em}.wd h2{font-weight:400;letter-spacing:.03em}
.wd.strip{border-top:3px solid #F5E6B8}.wd.strip h2{margin-bottom:2px;font-size:max(24px,calc(36*var(--u)))}
.wd.gcard h2{font-weight:700;letter-spacing:0}.wd.num ul{list-style:decimal}.wd.gcard.big{text-align:center}
.wd.sheet .sx strong,.wd.paper strong{font-weight:400}
.gt{width:100%;border-collapse:collapse;table-layout:fixed;font-size:inherit}
.gt th,.gt td{padding:8px 6px;text-align:center;vertical-align:middle}.gt thead th{font:400 1.25em/1.05 ${BEBAS};letter-spacing:.04em;vertical-align:bottom}.gt tbody th{font:400 1.3em/1.05 ${BEBAS};letter-spacing:.04em}
.gt td{border-top:1px dashed #A89F8C}
.book .wd.sheet{background:none;box-shadow:none}
.book .gt{height:calc(610*var(--u))}.book .gt thead tr{height:calc(90*var(--u))}.book .gt tbody tr{height:calc(260*var(--u))}
.book .gt td{vertical-align:bottom;padding:0 calc(10*var(--u)) calc(14*var(--u));border:0;font-size:max(14px,calc(19*var(--u)))}
.book .gt th{padding:0 calc(8*var(--u)) calc(10*var(--u));border:0}.book .gt tbody th{padding:0}
.book .gt col{}
.wd.cols ul{list-style:none;padding:0;margin:0}
.wd.cols li{background:#FFF7E6;border:4px solid #141414;border-top:0;border-radius:0 0 18px 18px;padding:12px 14px 16px;margin:0 0 10px}
.book .wd.cols ul{display:grid;grid-template-columns:repeat(4,calc(240*var(--u)));gap:calc(35*var(--u));margin-left:calc(-0*var(--u))}
.book .wd.cols li{margin:0;padding:calc(12*var(--u)) calc(14*var(--u)) calc(16*var(--u));border-radius:0 0 calc(18*var(--u)) calc(18*var(--u));font-size:max(14px,calc(19*var(--u)))}
.wd.cols{padding:0}

`,
  pages: [
    { label: 'Cover', bg: NOIR, scene: S.cover, art: [550, 130, 640, 440], zone: [50, 150, 450, 520], cls: 'cover', fs: 19, w0: 0.1,
      words: ['<p class="kick">A CASE FILE, THEN A GAME</p>', '<h1>The prisoner’s dilemma</h1>', '<p class="sub">Why two sensible people end up worse off, and how they escape</p>', '<p>Two people each make one choice. Each choice is sensible on its own. Together, they leave both people worse off than they had to be. That’s the prisoner’s dilemma, and once you can see it, you see it everywhere.</p>'] },

    { label: 'The story', bg: NOIR, scene: S.rooms, art: [150, 10, 900, 600], zone: [60, 630, 1080, 160], cls: 'strip', fs: 20, w0: 0.3,
      words: ['<h2>The story</h2>', '<p>Two partners in crime are arrested and held in separate rooms. They can’t talk to each other. The police have enough evidence to convict both on a small charge, but they need a confession for the big one.</p>'] },

    { label: 'The offer', bg: '#17171A', scene: S.offer, zone: [275, 150, 640, 400], cls: 'sheet', fs: 25, rot: -1, w0: 0.5, wmv: { a: 0.1, b: 0.5, from: { y: -640, o: 0 } },
      words: ['<p>So they make each prisoner the same offer, in private:</p>', '<li><strong>If you both stay silent,</strong> you each get <strong>1 year</strong>.</li>', '<li><strong>If you confess and your partner stays silent,</strong> you <strong>walk free</strong> and your partner gets <strong>10 years</strong>.</li>', '<li><strong>If you both confess,</strong> you each get <strong>5 years</strong>.</li>', '<p>Each prisoner has to decide without knowing what the other will do.</p>'] },

    { label: 'The four outcomes', bg: '#2A2622', scene: S.grid, art: [420, 185, 660, 520], zone: [100, 95, 980, 610], cls: 'sheet', fs: 19, raw: true, wmv: { a: 0, b: 0.01, from: { o: 1, y: 0 } }, words: table },

    { label: 'Why each confesses: if silent', bg: '#2E2A25', scene: () => S.why(0, 0.37), art: [30, 20, 764, 790], zone: [800, 40, 370, 500], cls: 'bubble', fs: 19, rot: 0, w0: 0.2, wmv: { a: 0.08, b: 0.36, from: { s: 0.5, o: 0, y: 30 } },
      words: ['<h2>Why each prisoner confesses</h2>', '<p>Think it through from one prisoner’s side.</p>', '<p><strong>If my partner stays silent,</strong> I can serve 1 year by staying silent, or walk free by confessing. Confessing is better.</p>'] },
    { label: 'Why each confesses: if he confesses', bg: '#2E2A25', scene: () => S.why(0.33, 0.5), art: [30, 20, 764, 790], zone: [800, 70, 370, 440], cls: 'bubble', fs: 21, w0: 0.2, wmv: { a: 0.08, b: 0.36, from: { s: 0.5, o: 0, y: 30 } },
      words: ['<p><strong>If my partner confesses,</strong> I can serve 10 years by staying silent, or 5 by confessing. Confessing is better again.</p>'] },
    { label: 'Why each confesses: dominant', bg: '#2E2A25', scene: () => S.why(0.65, 0.82), art: [30, 20, 764, 790], zone: [800, 40, 370, 500], cls: 'bubble', fs: 20, w0: 0.2, wmv: { a: 0.08, b: 0.36, from: { s: 0.5, o: 0, y: 30 } },
      words: ['<p>Whatever the partner does, confessing is better for me. Game theorists call that a <strong>dominant strategy</strong>. The partner reasons the same way, so both confess, and both serve <strong>5 years</strong>.</p>'] },

    { label: 'The dilemma', bg: '#141416', scene: S.dilemma, art: [30, 20, 764, 790], zone: [810, 70, 350, 600], cls: 'paper', fs: 20, rot: 1.5, w0: 0.25, wmv: { a: 0.1, b: 0.4, from: { x: 200, y: 0, o: 0 } },
      words: ['<h2>The dilemma</h2>', '<p>Both prisoners did the sensible thing, and both ended up with 5 years. If they had both stayed silent, they would each have served 1.</p>', '<p><strong>Each person’s best move leads to a result that’s worse for everyone.</strong> Nobody made a mistake; the structure of the choice did it.</p>'] },

    { label: 'It’s everywhere: shops', bg: '#2E2B24', scene: () => S.everywhere(0, 0.34, true), art: [150, 10, 900, 570], zone: [60, 600, 1080, 190], cls: 'strip', fs: 20, w0: 0.35,
      words: ['<h2>It’s everywhere</h2>', '<p>The prisons are just the story. The same shape shows up whenever two sides each do better by grabbing an advantage, but both do worse when both grab:</p>', '<p><strong>Two shops cutting prices.</strong> Each wins customers by cutting, so both cut, and both earn less.</p>'] },
    { label: 'It’s everywhere: countries', bg: '#2E2B24', scene: () => S.everywhere(0.34, 0.67), art: [150, 10, 900, 570], zone: [60, 620, 1080, 120], cls: 'strip', fs: 22, w0: 0.3,
      words: ['<p><strong>Two countries in an arms race.</strong> Each feels safer building more weapons, so both build, and neither is safer.</p>'] },
    { label: 'It’s everywhere: athletes', bg: '#2E2B24', scene: () => S.everywhere(0.67, 1), art: [150, 10, 900, 570], zone: [60, 620, 1080, 120], cls: 'strip', fs: 22, w0: 0.3,
      words: ['<p><strong>Athletes and doping.</strong> Each gains an edge by doping, so if everyone does, nobody has an edge and everyone takes the risk.</p>'] },

    { label: 'The way out: play again', bg: '#1E6B4E', scene: () => S.again(0, 0.31, 0, 90, 1200, 450, '0 200 1200 450'), art: [0, 90, 1200, 450], zone: [90, 600, 1020, 190], cls: 'gcard', fs: 20, w0: 0.35,
      words: ['<h2>The way out: play again</h2>', '<p>In the story, the prisoners choose once. Real life is rarely like that: the same shops, countries and colleagues meet again and again. When the game repeats, today’s choice changes how the other side treats you tomorrow.</p>'] },
    { label: 'Axelrod’s tournament', bg: '#1E6B4E', scene: () => S.again(0.34, 0.635, 330, 130, 864, 547), art: [330, 130, 864, 547], zone: [30, 70, 310, 640], cls: 'gcard', fs: 19, w0: 0.25,
      words: [`<p>${fx('In 1980,', 'tft-wiki')} the political scientist <strong>Robert Axelrod</strong> ran a tournament: computer programs, each a strategy, played the prisoner’s dilemma against each other over and over. The winner was one of the simplest entries, <strong>Tit for Tat</strong>, sent in by ${fx('Anatol Rapoport', 'tft-wiki')}:</p>`] },
    { label: 'Tit for Tat', bg: '#1E6B4E', scene: S.echo, art: [0, 470, 1200, 300], zone: [150, 90, 900, 330], cls: 'gcard num', fs: 26, w0: 0.2,
      words: ['<li><strong>Cooperate on the first move.</strong></li>', '<li><strong>Then do whatever the other side did last time.</strong></li>', `<p>It won Axelrod’s first tournament and ${fx('a second, larger one', 'evol-again')}.</p>`] },

    { label: 'What made it work', bg: '#17573F', scene: S.traitCards, art: [30, 270, 1140, 222], w0: 0.3,
      boxes: [
        { zone: [60, 150, 1080, 110], cls: 'plain', fs: 38, w0: 0.1, words: ['<p>Axelrod picked out what made it work. It was:</p>'] },
        { zone: [60, 472, 1080, 260], cls: 'cols', fs: 19, w0: 0.3, words: [trait('nice', 'never the first to defect;', 'evol-nice'), trait('retaliatory', 'it answered a defection straight away;'), trait('forgiving', 'it went back to cooperating as soon as the other side did;'), trait('clear', 'easy for the other side to read.')] },
      ] },
    { label: 'The shadow of the future', bg: '#1E6B4E', scene: S.shadow, art: [0, 290, 1200, 510], zone: [100, 40, 1000, 220], cls: 'gcard', fs: 25, w0: 0.2,
      words: [`<p>Axelrod’s phrase for why repetition changes everything is <strong>${fx('“the shadow of the future”', 'evol-shadow')}</strong>. When you know you’ll meet again, the future casts a shadow over today’s choice, and cooperation starts to pay.</p>`] },

    { label: 'The takeaway', bg: '#17573F', scene: S.end, art: [150, 20, 900, 420], zone: [150, 440, 900, 250], cls: 'gcard big', fs: 23, w0: 0.3,
      words: ['<h2>The takeaway</h2>', '<p>When each side’s best move makes everyone worse off, don’t blame the people; look at the structure. And the most reliable way out is to make the future matter: meet again, keep score, and be nice, retaliatory, forgiving and clear.</p>'] },
  ],
};
