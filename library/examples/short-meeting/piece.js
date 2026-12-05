// Piece: how to run a 30-minute meeting that decides something. Step zero is document.md beside this file.
// Look: 1960s-70s German industrial design (a kitchen timer and a desk set): off-white and warm grey, black, one signal orange, a little green; Space Grotesk.
// The method under the text: a timer dial drawn to scale (5-15-5-5); an index card and a switch; a seating plan; an envelope a day ahead;
// a legend and a parking-lot tray; a speech slip and ticks; three trays of cards.
import * as S from './scenes.js';

const F = "'Space Grotesk', 'Helvetica Neue', Arial, sans-serif";
const light = { headFont: F, headInk: '#1A1A1A', numInk: '#E8570F', numFont: F, cardBg: '#FFFFFF', cardInk: '#1A1A1A', cardFont: F, cardSize: '19px', cardBorder: '3px solid #1A1A1A', cardRadius: '6px', strongInk: '#C2410C' };
const night = { dark: true, headFont: F, headInk: '#F2F2F0', numInk: '#FF7A2E', numFont: F, cardBg: '#F2F2F0', cardInk: '#1A1A1A', cardFont: F, cardSize: '19px', cardBorder: '3px solid #E8570F', cardRadius: '6px', strongInk: '#C2410C' };
const tbl = `<table class="mini"><tr><th>Minutes</th><th>What happens</th></tr><tr><td>0 to 5</td><td>The purpose and the facts everyone needs</td></tr><tr><td>5 to 20</td><td>Discussion: options, concerns, questions</td></tr><tr><td>20 to 25</td><td>The decision</td></tr><tr><td>25 to 30</td><td>Actions: who does what, by when</td></tr></table>`;

export default {
  id: 'short-meeting',
  style: 'story',
  lookName: 'Industrial timer',
  board: { art: 7, creativity: 6, motion: 6 },
  bleed: 0.1,
  title: 'How to run a 30-minute meeting that decides something',
  source: 'Made with Visualize Anything from a short practical guide to running a 30-minute meeting. The timings are a suggested split, not a rule.',
  fonts: ['Space+Grotesk:wght@400;500;600;700'],
  typo: { display: F, accent: '#E8570F', kicker: F, kickerSize: '16px', subInk: '#5A5A56' },
  extraCss: `h1,.sub{letter-spacing:-.02em}.hero h1{font-weight:700}.steps-sec h2,.cmp-sec h2,.fin-text h2{font-family:${F};font-weight:700;letter-spacing:-.015em}.lit{font-family:${F};font-weight:600}.dptr{transform:rotate(calc((var(--mx,.5) - .5)*300deg));transition:transform .5s cubic-bezier(.2,.8,.3,1)}.mini{width:100%;table-layout:fixed;border-collapse:collapse;font-size:16px;margin-top:6px}.mini th{text-align:left;font-size:13px;padding:4px 5px;color:#8C8C88}.mini td{padding:7px 5px;border-top:2px solid #D9D9D6;vertical-align:top;overflow-wrap:anywhere}.mini td:first-child{font-weight:700;width:30%}`,
  sections: [
    { type: 'hero', bg: '#F2F2F0', kicker: 'A PRACTICAL GUIDE · THE TIMINGS ARE A SUGGESTED SPLIT, NOT A RULE', title: 'How to run a 30-minute meeting that decides something', sub: 'One purpose, a clock, a written ending', p: 1, mouse: true, scene: S.hero,
      lede: 'Most meetings run long because nobody said what they were for. A good meeting has one purpose, the right few people, a clock, and a written ending. <strong>Here’s a way to fit one into 30 minutes.</strong>' },

    { type: 'steps', stop: 'Purpose', num: 1, bg: '#E6EEF0', head: 'Before: one sentence of purpose', scene: S.purpose, theme: light,
      steps: [
        '<p>Write down what the meeting must produce, in one sentence: “Decide which supplier we sign with.” If you can’t write the sentence, you don’t need a meeting yet; an email may do.</p>',
        '<p>Then decide <strong>who needs to be there</strong>: the people who will decide, and the people who know the facts. Everyone else can read the notes.</p>',
      ] },

    { type: 'steps', stop: 'Agenda', num: 2, bg: '#FBE9DC', flip: true, head: 'Before: send a short agenda', scene: S.agenda, theme: light,
      steps: [
        '<p>Send the purpose, the agenda and any reading a day ahead.</p>',
        '<p>That way people come prepared, and the meeting isn’t spent reading.</p>',
      ] },

    { type: 'steps', stop: 'The clock', num: 3, bg: '#1F2A26', head: 'During: watch the clock', scene: S.clock, theme: night,
      steps: [
        '<p><strong>Start on time.</strong></p>',
        '<p>Split the 30 minutes:</p>' + tbl,
        '<p>When the discussion drifts, park the side topic in a list for later and come back to the purpose.</p>',
      ] },

    { type: 'steps', stop: 'Decide', num: 4, bg: '#E8EEE3', flip: true, head: 'During: decide out loud', scene: S.decide, theme: light,
      steps: [
        '<p>Say the decision in a sentence and check that the room heard the same thing: “So we’re signing with supplier B, for one year.”</p>',
        '<p>If you can’t decide, decide what’s missing and who will get it.</p>',
      ] },

    { type: 'steps', stop: 'Notes', num: 5, bg: '#F6F1DF', head: 'After: send the notes within a day', scene: S.notes, theme: light,
      steps: [
        '<p>Three short lists: <strong>decisions</strong>, <strong>actions</strong> (each with one owner and a date), and <strong>open questions</strong>.</p>',
        '<p>That’s what makes the meeting count.</p>',
      ] },

    { type: 'finale', bg: '#F2F2F0', head: 'The short version', scene: S.finale,
      text: 'One sentence of purpose, the right few people, a clock split 5-15-5-5, a decision said out loud, and notes with owners and dates by tomorrow.' },
  ],
};
