// Piece: "How to run a 30-minute meeting that decides something", told as a SLIDE DECK. Same text and same look as
// pieces/short-meeting (the scrolling story); the words are read from that piece's document.md.
// One beat per screen: each Next plays the picture to its next state. Hero and finale pictures are drawn for the deck
// (the dial builds); sections 1-5 reuse the base piece's scenes, whose card-by-card motion maps one-to-one onto Next.
import * as D from './scenes.js';

const F = "'Space Grotesk', 'Helvetica Neue', Arial, sans-serif";
const light = { headFont: F, headInk: '#1A1A1A', numInk: '#E8570F', numFont: F, cardBg: '#FFFFFF', cardInk: '#1A1A1A', cardFont: F, cardSize: '', cardBorder: '3px solid #1A1A1A', cardRadius: '6px', strongInk: '#C2410C' };
const night = { dark: true, headFont: F, headInk: '#F2F2F0', numInk: '#FF7A2E', numFont: F, cardBg: '#F2F2F0', cardInk: '#1A1A1A', cardFont: F, cardBorder: '3px solid #E8570F', cardRadius: '6px', strongInk: '#C2410C' };
const tbl = `<table class="mini"><tr><th>Minutes</th><th>What happens</th></tr><tr><td>0 to 5</td><td>The purpose and the facts everyone needs</td></tr><tr><td>5 to 20</td><td>Discussion: options, concerns, questions</td></tr><tr><td>20 to 25</td><td>The decision</td></tr><tr><td>25 to 30</td><td>Actions: who does what, by when</td></tr></table>`;

export default {
  id: 'short-meeting-deck',
  style: 'deck',
  text: 'short-meeting',
  lookName: 'Industrial timer',
  board: { art: 7, creativity: 6, motion: 7 },
  title: 'How to run a 30-minute meeting that decides something',
  source: 'Made with Visualize Anything from a short practical guide to running a 30-minute meeting. The timings are a suggested split, not a rule.',
  fonts: ['Space+Grotesk:wght@400;500;600;700'],
  typo: { display: F, accent: '#E8570F', kicker: F, kickerSize: '15px', subInk: '#5A5A56' },
  extraCss: `.mini{width:100%;table-layout:fixed;border-collapse:collapse;font-size:.74em;margin-top:6px}.mini th{text-align:left;font-size:.72em;padding:4px 5px;color:#8C8C88}.mini td{padding:5px 5px;border-top:2px solid #D9D9D6;vertical-align:top;overflow-wrap:anywhere}.mini td:first-child{font-weight:700;width:30%}
.motion-on .play .spin{animation:spin 14s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`,
  sections: [
    { stop: 'Start', layout: 'pr', bg: '#F2F2F0', ms: 3600, ranges: [[0, 1]], scene: D.hero,
      hero: { kicker: 'A practical guide · the timings are a suggested split, not a rule', title: 'How to run a 30-minute meeting that decides something', sub: 'One purpose, a clock, a written ending' },
      theme: { cardSize: '23px', headFont: F, headInk: '#1A1A1A', cardBg: '#FFFFFF', cardInk: '#1A1A1A', cardFont: F, cardBorder: '3px solid #1A1A1A', cardRadius: '6px', strongInk: '#C2410C' },
      beats: ['<p>Most meetings run long because nobody said what they were for. A good meeting has one purpose, the right few people, a clock, and a written ending. <strong>Here’s a way to fit one into 30 minutes.</strong></p>'] },

    { stop: 'Purpose', layout: 'pl', num: 1, bg: '#E6EEF0', head: 'Before: one sentence of purpose', scene: D.purpose, theme: light,
      beats: [
        '<p>Write down what the meeting must produce, in one sentence: “Decide which supplier we sign with.” If you can’t write the sentence, you don’t need a meeting yet; an email may do.</p>',
        '<p>Then decide <strong>who needs to be there</strong>: the people who will decide, and the people who know the facts. Everyone else can read the notes.</p>',
      ] },

    { stop: 'Agenda', layout: 'pr', num: 2, bg: '#FBE9DC', head: 'Before: send a short agenda', scene: D.agenda, theme: light,
      ms: 3400, ranges: [[0, 0.5]],
      beats: ['<p>Send the purpose, the agenda and any reading a day ahead, so people come prepared and the meeting isn’t spent reading.</p>'] },

    { stop: 'The clock', layout: 'pl', num: 3, ranges: [[0, 0.3], [0.3, 0.7]], ms: 3200, bg: '#1F2A26', head: 'During: watch the clock', scene: D.clock, theme: night,
      beats: [
        '<p><strong>Start on time</strong>, and split the 30 minutes:</p>' + tbl,
        '<p>When the discussion drifts, park the side topic in a list for later and come back to the purpose.</p>',
      ] },

    { stop: 'Decide', layout: 'band', num: 4, bg: '#E8EEE3', head: 'During: decide out loud', scene: D.decide, theme: light,
      beats: [
        '<p>Say the decision in a sentence and check that the room heard the same thing: “So we’re signing with supplier B, for one year.”</p>',
        '<p>If you can’t decide, decide what’s missing and who will get it.</p>',
      ] },

    { stop: 'Notes', layout: 'pr', num: 5, bg: '#F6F1DF', head: 'After: send the notes within a day', scene: D.notes, theme: light,
      beats: [
        '<p>Three short lists: <strong>decisions</strong>, <strong>actions</strong> (each with one owner and a date), and <strong>open questions</strong>.</p>',
        '<p>That’s what makes the meeting count.</p>',
      ] },

    { stop: 'Short version', layout: 'band', bg: '#F2F2F0', head: 'The short version', scene: D.finale, ms: 3400, ranges: [[0, 1]], theme: light,
      beats: ['<p>One sentence of purpose, the right few people, a clock split <span style="white-space:nowrap">5-15-5-5</span>, a decision said out loud, and notes with owners and dates by tomorrow.</p>'] },
  ],
};
