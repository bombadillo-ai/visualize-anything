// Example piece: the prisoner's dilemma, a synthetic simple input.
// Two looks, and the switch is the point: a noir police procedural for the story, a game board for the way out.
// The method under the text: the 2×2 payoff grid and best-response arrows; three mini grids; a round-robin; Tit for Tat's echo.
// Step zero is document.md beside this file. Board: Art 7, Creativity 8, Motion 7.
import * as S from './scenes.js';

const noir = { dark: true, headFont: "'Bebas Neue', Impact, sans-serif", headInk: '#F5E6B8', numInk: '#C8102E', numFont: "'Bebas Neue', Impact, sans-serif", cardBg: '#EDE6D6', cardInk: '#1A1A1A', cardFont: "'Special Elite', 'Courier New', monospace", cardSize: '18.5px', cardBorder: '0', cardRadius: '2px', strongInk: '#C8102E' };
const game = { dark: true, headFont: "'Fredoka', 'Nunito', sans-serif", headInk: '#FFF7E6', numInk: '#F2C230', numFont: "'Fredoka', 'Nunito', sans-serif", cardBg: '#FFF7E6', cardInk: '#2B2620', cardFont: "'Fredoka', 'Nunito', sans-serif", cardSize: '19px', cardBorder: '4px solid #141414', cardRadius: '18px', strongInk: '#1E6B4E' };
const tbl = `<table class="mini"><tr><th></th><th>Your partner stays silent</th><th>Your partner confesses</th></tr><tr><td>You stay silent</td><td>1 year each</td><td>You: 10 years. Partner: free</td></tr><tr><td>You confess</td><td>You: free. Partner: 10 years</td><td>5 years each</td></tr></table>`;

export default {
  id: 'prisoners-dilemma',
  style: 'story',
  lookName: 'Noir procedural, then a game board',
  board: { art: 7, creativity: 8, motion: 7 },
  bleed: 0.12,
  title: 'The prisoner’s dilemma: why two sensible people end up worse off, and how they escape',
  source: 'Made with Visualize Anything from a short written explainer on the prisoner’s dilemma. The prison sentences are an example: the dilemma works with any numbers in the same order.',
  fonts: ['Special+Elite', 'Bebas+Neue', 'Fredoka:wght@400;500;600;700'],
  typo: { display: "'Bebas Neue', Impact, sans-serif", accent: '#C8102E', kicker: "'Special Elite', 'Courier New', monospace", kickerSize: '20px', subInk: '#F5E6B8' },
  extraCss: `.hc{cursor:pointer}.hc .hl{opacity:0;transition:opacity .25s}.hc:hover .hl{opacity:.6}.hc .tip{opacity:0;transition:opacity .25s}.hc:hover .tip{opacity:1}.fin-sec h2{color:#FFF7E6}.fin-sec .lit{color:#FFF7E6}.lit{font:500 clamp(22px,2.4vw,30px)/1.45 'Fredoka',sans-serif}.fin-text h2{font-family:'Fredoka',sans-serif}.hero h1{letter-spacing:.02em;font-weight:400}.steps-sec h2{letter-spacing:.02em}.mini{width:100%;table-layout:fixed;border-collapse:collapse;font-size:15px;margin-top:4px}.mini th{text-align:left;font-size:13px;padding:4px 6px;color:#6B6458}.mini td{padding:7px 6px;border-top:1px dashed #A89F8C;vertical-align:top;overflow-wrap:anywhere}.mini td:first-child{font-weight:700}`,
  sections: [
    { type: 'hero', dark: true, bg: '#141416', kicker: 'A CASE FILE, THEN A GAME', title: 'The prisoner’s dilemma', sub: 'Why two sensible people end up worse off, and how they escape', p: 0.2, scene: S.rooms,
      lede: 'Two people each make one choice. Each choice is sensible on its own. Together, they leave both people worse off than they had to be. That’s the prisoner’s dilemma, and once you can see it, you see it everywhere.' },

    { type: 'steps', stop: 'The story', num: 1, bg: '#19191C', head: 'The story', scene: S.rooms, theme: noir,
      focus: [null, [255,193,551,390]], // phone focus
      steps: [
        '<p>Two partners in crime are arrested and held in separate rooms. They can’t talk to each other. The police have enough evidence to convict both on a small charge, but they need a confession for the big one.</p>',
        '<p>So they make each prisoner the same offer, in private:</p><ul><li><strong>If you both stay silent,</strong> you each get <strong>1 year</strong>.</li><li><strong>If you confess and your partner stays silent,</strong> you <strong>walk free</strong> and your partner gets <strong>10 years</strong>.</li><li><strong>If you both confess,</strong> you each get <strong>5 years</strong>.</li></ul><p>Each prisoner has to decide without knowing what the other will do.</p>',
      ] },

    { type: 'steps', stop: 'Four outcomes', num: 2, bg: '#2A2622', flip: true, head: 'The four outcomes', scene: S.outcomes, theme: noir, focus: [[391,195,547,392]], steps: [tbl] },

    { type: 'steps', stop: 'Why both confess', num: 3, bg: '#22201D', head: 'Why each prisoner confesses', scene: S.bestResponse, theme: noir,
      focus: [[391,189,547,392], [391,189,547,392], [391,218,547,392]], // phone focus
      steps: [
        '<p>Think it through from one prisoner’s side.</p><p><strong>If my partner stays silent,</strong> I can serve 1 year by staying silent, or walk free by confessing. Confessing is better.</p>',
        '<p><strong>If my partner confesses,</strong> I can serve 10 years by staying silent, or 5 by confessing. Confessing is better again.</p>',
        '<p>Whatever the partner does, confessing is better for me. Game theorists call that a <strong>dominant strategy</strong>. The partner reasons the same way, so both confess, and both serve <strong>5 years</strong>.</p>',
      ] },

    { type: 'steps', stop: 'The dilemma', num: 4, bg: '#141416', flip: true, head: 'The dilemma', scene: S.dilemma, theme: noir,
      focus: [[454,212,503,359]], // phone focus
      steps: ['<p>Both prisoners did the sensible thing, and both ended up with 5 years. If they had both stayed silent, they would each have served 1. <strong>Each person’s best move leads to a result that’s worse for everyone.</strong> Nobody made a mistake; the structure of the choice did it.</p>'] },

    { type: 'steps', stop: 'It’s everywhere', num: 5, bg: '#2E2B24', head: 'It’s everywhere', scene: S.everywhere, theme: noir,
      focus: [[195,268,446,313], [425,281,406,284], [592,258,486,343]], // phone focus
      steps: [
        '<p>The prisons are just the story. The same shape shows up whenever two sides each do better by grabbing an advantage, but both do worse when both grab:</p><p><strong>Two shops cutting prices.</strong> Each wins customers by cutting, so both cut, and both earn less.</p>',
        '<p><strong>Two countries in an arms race.</strong> Each feels safer building more weapons, so both build, and neither is safer.</p>',
        '<p><strong>Athletes and doping.</strong> Each gains an edge by doping, so if everyone does, nobody has an edge and everyone takes the risk.</p>',
      ] },

    { type: 'steps', stop: 'Play again', num: 6, bg: '#1E6B4E', flip: true, head: 'The way out: play again', scene: S.playAgain, theme: game,
      focus: [null, null, null], // phone focus (step 2 automatic: the trophy for Tit for Tat is the point)
      steps: [
        '<p>In the story, the prisoners choose once. Real life is rarely like that: the same shops, countries and colleagues meet again and again. When the game repeats, today’s choice changes how the other side treats you tomorrow.</p>',
        '<p>In 1980, the political scientist <strong>Robert Axelrod</strong> ran a tournament: computer programs, each a strategy, played the prisoner’s dilemma against each other over and over. The winner was one of the simplest entries, <strong>Tit for Tat</strong>, sent in by Anatol Rapoport.</p>',
        '<ol><li><strong>Cooperate on the first move.</strong></li><li><strong>Then do whatever the other side did last time.</strong></li></ol><p>It won Axelrod’s first tournament and a second, larger one.</p>',
      ] },

    { type: 'steps', stop: 'Why it worked', num: 7, bg: '#17573F', head: 'Axelrod picked out what made it work', scene: S.traits, theme: game,
      steps: [
        '<p>It was:</p><ul><li><strong>nice:</strong> never the first to defect;</li><li><strong>retaliatory:</strong> it answered a defection straight away;</li><li><strong>forgiving:</strong> it went back to cooperating as soon as the other side did;</li><li><strong>clear:</strong> easy for the other side to read.</li></ul>',
        '<p>Axelrod’s phrase for why repetition changes everything is <strong>“the shadow of the future”</strong>. When you know you’ll meet again, the future casts a shadow over today’s choice, and cooperation starts to pay.</p>',
      ] },

    { type: 'finale', bg: '#17573F', head: 'The takeaway', scene: S.boardEnd,
      text: 'When each side’s best move makes everyone worse off, don’t blame the people; look at the structure. And the most reliable way out is to make the future matter: meet again, keep score, and be nice, retaliatory, forgiving and clear.' },
  ],
};
