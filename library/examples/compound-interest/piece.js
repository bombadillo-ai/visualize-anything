// Piece: compound interest and the rule of 72 (a short explainer). Step zero is document.md beside this file.
// Look: a 1930s Art Deco bank poster (black, gold, deep teal, ivory; sunbursts, stepped setbacks, thin gold rules; Limelight + Josefin Sans).
// The method under the text: stacks of yearly interest, a to-scale chart, three equal timelines, a tower of doublings, the tower sunk as a pit.
import * as S from './scenes.js';

const light = { headFont: "'Limelight', serif", headInk: '#0E1214', numInk: '#0F5F63', numFont: "'Limelight', serif", cardBg: '#FFFFFF', cardInk: '#0E1214', cardFont: "'Josefin Sans', system-ui, sans-serif", cardSize: '19px', cardBorder: '3px solid #C9A24B', cardRadius: '0px', strongInk: '#0F5F63' };
const night = { dark: true, headFont: "'Limelight', serif", headInk: '#F6F7F2', numInk: '#E4574B', numFont: "'Limelight', serif", cardBg: '#F6F7F2', cardInk: '#0E1214', cardFont: "'Josefin Sans', system-ui, sans-serif", cardSize: '19px', cardBorder: '3px solid #E4574B', cardRadius: '0px', strongInk: '#B3261E' };
const tbl = `<table class="mini"><tr><th>Rate</th><th>72 ÷ rate</th><th>Doubles in about</th></tr><tr><td>3%</td><td>72 ÷ 3</td><td>24 years</td></tr><tr><td>6%</td><td>72 ÷ 6</td><td>12 years</td></tr><tr><td>8%</td><td>72 ÷ 8</td><td>9 years</td></tr></table>`;

export default {
  id: 'compound-interest',
  style: 'story',
  lookName: 'Art Deco bank poster',
  board: { art: 7, creativity: 7, motion: 7 },
  bleed: 0.1,
  title: 'Compound interest and the rule of 72',
  source: 'Made with Visualize Anything from a short explainer of compound interest and the rule of 72. The figures are arithmetic, not advice.',
  fonts: ['Limelight', 'Josefin+Sans:wght@400;600;700'],
  typo: { display: "'Limelight', serif", accent: '#C9A24B', kicker: "'Josefin Sans', system-ui, sans-serif", kickerSize: '16px', subInk: '#E8C766' },
  extraCss: `.hero h1{letter-spacing:.01em;font-weight:400}.steps-sec h2,.cmp-sec h2,.fin-text h2{font-family:'Limelight',serif;color:#0E1214;letter-spacing:.01em;font-weight:400}.lit{font-family:'Limelight',serif;font-weight:400;font-size:clamp(20px,2.1vw,28px);line-height:1.4}.mini{width:100%;table-layout:fixed;border-collapse:collapse;font-size:15px;margin-top:4px}.mini th{text-align:left;font-size:13px;padding:4px 5px;color:#8F6F26}.mini td{padding:6px 5px;border-top:1px solid #C9A24B;vertical-align:top}.mini td:first-child{font-weight:700}`,
  sections: [
    { type: 'hero', dark: true, bg: '#0E1214', kicker: 'A SHORT EXPLAINER', title: 'Compound interest and the rule of 72', sub: 'How money grows when interest earns interest', p: 1, mouse: true, scene: S.hero,
      lede: 'Put money somewhere that pays interest and leave the interest in. Next year you earn interest on the interest too. That small loop, repeated, is <strong>compound interest</strong>, and it’s why time matters more than almost anything else when money grows. The figures are arithmetic, not advice.' },

    { type: 'steps', stop: 'Simple or compound', num: 1, bg: '#F6F7F2', head: 'Simple against compound', scene: S.stacks, theme: light,
      steps: [
        '<p>Take <strong>$1,000 at 6% a year</strong> for 12 years.</p><p><strong>Simple interest</strong> pays 6% of the original $1,000 every year: $60 a year, <strong>$1,720</strong> after 12 years.</p>',
        '<p><strong>Compound interest</strong> pays 6% of whatever the balance is now, so each year’s interest is a little bigger: <strong>about $2,012</strong> after 12 years.</p>',
        '<p>The difference starts tiny and keeps widening.</p>',
      ] },

    { type: 'steps', stop: 'The shape', num: 2, bg: '#DCEBEA', flip: true, head: 'The shape: a curve that bends upward', scene: S.chart, theme: light,
      steps: [
        '<p>Simple interest grows in a straight line.</p>',
        '<p>Compound interest grows in a curve that gets steeper every year, because each year adds 6% of a larger number.</p>',
      ] },

    { type: 'steps', stop: 'Rule of 72', num: 3, bg: '#F1F4EF', head: 'The rule of 72', scene: S.rule72, theme: light,
      steps: [
        '<p>A shortcut for how long it takes money to <strong>double</strong>: divide 72 by the yearly interest rate.</p>',
        tbl,
        '<p>It’s an approximation, closest for rates between about 6% and 10%, but it’s good enough to do in your head.</p>',
      ] },

    { type: 'steps', stop: 'Doublings', num: 4, bg: '#E1EDE9', flip: true, head: 'Doublings stack', scene: S.tower, theme: light,
      steps: [
        '<p>At 6%, money doubles about every 12 years. So over 36 years it doubles <strong>three times</strong>: $1,000 → $2,000 → $4,000 → $8,000.</p>',
        '<p>(The exact figure is about $8,147.)</p>',
        '<p>The last 12 years add more than the first 24 put together.</p>',
      ] },

    { type: 'steps', stop: 'Debt', num: 5, bg: '#1B1114', head: 'It works against you too', scene: S.pit, theme: night,
      steps: [
        '<p>The same arithmetic runs on debt.</p>',
        '<p>A balance growing at a high interest rate doubles fast: at 24% a year, the rule of 72 says about <strong>3 years</strong>.</p>',
      ] },

    { type: 'finale', bg: '#F6F7F2', head: 'The short version', scene: S.finale,
      text: 'Interest on interest makes growth curve upward. Divide 72 by the rate to find the years to double, and give it time: the doublings stack.' },
  ],
};
