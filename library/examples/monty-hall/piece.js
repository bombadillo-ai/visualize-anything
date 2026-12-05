// Piece: the Monty Hall problem (a short explainer of a famous probability puzzle). Step zero is document.md beside this file.
// Look: a 1960s-70s TV game show set as flat graphic design (marquee bulbs, numbered doors, Bungee type, teal / tangerine / pink / sunflower / purple).
// The method under the text: three doors; the 1/3 vs 2/3 icon array; a probability tree; 100 doors; host-knows against host-at-random.
import * as S from './scenes.js';

const light = { headFont: "'Bungee', Impact, sans-serif", headInk: '#2B1650', numInk: '#F0338C', numFont: "'Bungee', Impact, sans-serif", cardBg: '#FFFFFF', cardInk: '#241038', cardFont: "'DM Sans', system-ui, sans-serif", cardSize: '19px', cardBorder: '4px solid #241038', cardRadius: '16px', strongInk: '#C2186B' };
const night = { dark: true, headFont: "'Bungee', Impact, sans-serif", headInk: '#FFF6E0', numInk: '#FFC93C', numFont: "'Bungee', Impact, sans-serif", cardBg: '#FFF6E0', cardInk: '#241038', cardFont: "'DM Sans', system-ui, sans-serif", cardSize: '19px', cardBorder: '4px solid #FFC93C', cardRadius: '16px', strongInk: '#C2186B' };
const tbl = `<table class="mini"><tr><th>Car is behind</th><th>Host opens</th><th>Stay wins?</th><th>Switch wins?</th></tr><tr><td>Door 1</td><td>door 2 or 3</td><td>yes</td><td>no</td></tr><tr><td>Door 2</td><td>door 3</td><td>no</td><td>yes</td></tr><tr><td>Door 3</td><td>door 2</td><td>no</td><td>yes</td></tr></table>`;

export default {
  id: 'monty-hall',
  style: 'story',
  lookName: 'Game show set',
  board: { art: 7, creativity: 7, motion: 7 },
  bleed: 0.12,
  title: 'The Monty Hall problem: why you should switch',
  source: 'Made with Visualize Anything from a short explainer of the Monty Hall problem, written from widely published sources.',
  fonts: ['Bungee', 'DM+Sans:wght@400;500;700;800'],
  typo: { display: "'Bungee', Impact, sans-serif", accent: '#F0338C', kicker: "'DM Sans', system-ui, sans-serif", kickerSize: '16px', subInk: '#FFC93C' },
  extraCss: `.hero h1{letter-spacing:.01em;font-weight:400}.steps-sec h2,.cmp-sec h2,.fin-text h2{font-family:'Bungee',Impact,sans-serif;color:#2B1650;letter-spacing:.01em;font-weight:400}.lit{font-family:'Bungee',Impact,sans-serif;font-weight:400;font-size:clamp(20px,2.1vw,28px);line-height:1.4}.mini{width:100%;table-layout:fixed;border-collapse:collapse;font-size:15px;margin-top:4px}.mini th{text-align:left;font-size:13px;padding:4px 5px;color:#6A47B0}.mini td{padding:7px 5px;border-top:2px dashed #BBA8E0;vertical-align:top;overflow-wrap:anywhere}.mini td:first-child{font-weight:700}.cmp-l{background:#D9F2F0}.cmp-r{background:#FFE2EE}.cmp-tag.l{background:#0B6F6F}.cmp-tag.r{background:#C2186B}.tbl thead th.c0{background:#0B6F6F}.tbl thead th.c1{background:#C2186B}.tbl td.c0{background:#D9F2F0}.tbl td.c1{background:#FFE2EE}.cmp-bar{background:#2B1650}.cmp-bar i{background:#2B1650}`,
  sections: [
    { type: 'hero', dark: true, bg: '#2B1650', kicker: 'A PUZZLE, ON A GAME SHOW SET', title: 'The Monty Hall problem', sub: 'Why you should switch', p: 1, mouse: true, scene: S.hero,
      lede: 'It’s the most argued-over puzzle in everyday probability. The answer sounds wrong to almost everyone the first time: <strong>switching doubles your chance of winning.</strong> Here’s why.' },

    { type: 'steps', stop: 'The game', num: 1, bg: '#DDF3F0', head: 'The game', scene: S.game, theme: light,
      steps: [
        '<p>You’re on a game show, facing three closed doors. Behind one is a car; behind the other two are goats.</p><ol><li>You pick a door, say door 1. It stays closed.</li></ol>',
        '<ol start="2"><li>The host, <strong>who knows where the car is</strong>, opens one of the other two doors, always one with a goat behind it.</li></ol>',
        '<ol start="3"><li>He offers you a choice: stay with door 1, or switch to the other closed door.</li></ol><p><strong>Should you switch?</strong></p>',
      ] },

    { type: 'steps', stop: 'The intuition', num: 2, bg: '#FFF3C4', flip: true, head: 'The intuition that fails', scene: S.intuition, theme: light,
      steps: [
        '<p>Two doors are left, so it feels like a coin toss: one half each. Most people say it doesn’t matter, and many feel strongly that staying is safer.</p>',
        '<p>When the columnist Marilyn vos Savant answered “switch” in <em>Parade</em> magazine in 1990, thousands of readers wrote in to say she was wrong, many of them with PhDs. <strong>She was right.</strong></p>',
      ] },

    { type: 'steps', stop: 'First pick', num: 3, bg: '#FFE3EE', head: 'Your first pick is usually wrong', scene: S.firstPick, theme: light,
      steps: [
        '<p>When you first pick, you have a <strong>1 in 3</strong> chance of picking the car, and a <strong>2 in 3</strong> chance of picking a goat.</p>',
        '<p>Nothing the host does changes what’s behind your door. So staying wins only if your first pick was right: <strong>1 in 3</strong>.</p>',
      ] },

    { type: 'steps', stop: 'Host knows', num: 4, bg: '#FFE9D4', flip: true, head: 'The host’s knowledge moves the odds', scene: S.tree, theme: light,
      steps: [
        '<p>The host never opens your door and never reveals the car. If your first pick was a goat (2 times in 3), the host is forced to open the other goat, and the remaining closed door must hide the car. So <strong>switching wins whenever your first pick was wrong: 2 in 3.</strong></p>',
        '<p>All three cases, if the car is behind door 1, 2 or 3 and you always pick door 1:</p>' + tbl,
        '<p>Stay wins 1 of 3; switch wins 2 of 3.</p>',
      ] },

    { type: 'steps', stop: '100 doors', num: 5, bg: '#1C0F3A', head: 'Make it 100 doors', scene: S.hundred, theme: night,
      steps: [
        '<p>If it still feels wrong, imagine 100 doors. You pick one.</p>',
        '<p>The host, who knows, opens 98 of the others, every one a goat, and leaves one closed.</p>',
        '<p>Would you stick with your first pick, a <strong>1 in 100</strong> shot, or switch to the one door he carefully avoided?</p>',
      ] },

    { type: 'compare', stop: 'The rules', num: 6, bg: '#E8E4FA', head: 'The rules matter',
      intro: 'The 2 in 3 depends on the host’s rules: he <strong>always</strong> opens a door, <strong>always</strong> shows a goat, and <strong>always</strong> offers the switch. If the host opened a door at random and just happened to show a goat, staying and switching would each win half the time. The host’s knowledge is what turns a coin toss into a 2-to-1 bet.',
      hint: 'Move across the picture to switch hosts',
      aria: 'The same three doors under two hosts: on the left the host who knows, where switching wins 2 in 3; on the right the host who opens a door at random, where staying and switching each win half the time.',
      left: { scene: S.hostKnows, p: 1, label: 'Host who knows' }, right: { scene: S.hostRandom, p: 1, label: 'Host at random' },
      table: { cols: ['Host who knows', 'Host opens at random'], rows: [
        ['The host', 'Knows where the car is, and always shows a goat', 'Opens a door at random and just happens to show a goat'],
        ['Stay wins', '1 in 3', 'Half the time'],
        ['Switch wins', '2 in 3', 'Half the time'],
        ['The bet', 'A 2-to-1 bet', 'A coin toss'],
      ] } },

    { type: 'finale', bg: '#FFF3C4', head: 'The short version', scene: S.finale,
      text: 'You start with a 1 in 3 chance. The host, who knows, opens a goat door. Switching wins 2 times in 3.' },
  ],
};
