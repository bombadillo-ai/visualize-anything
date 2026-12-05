// Piece: compound interest and the rule of 72, as an INFOGRAPHIC / POSTER (page style variant of "compound-interest").
// Reads ../compound-interest/document.md (step zero, not copied). Look: the same 1930s Art Deco bank poster as the story version
// (black, gold, deep teal, ivory; Limelight + Josefin Sans), drawn for a sheet.
// The sheet: a black title band with the tower of doublings and three headline numbers; then wide / two-up / three-up / wide panels
// tied by a gold spine: stacks of yearly interest (to scale), a line against a curve, the rule as three plaques, three equal timelines,
// four doubling columns, a race to double for debt, and the sunburst medallion. Each panel builds as it scrolls in.
import { fx } from '../../kit/sources.js';
import * as S from './scenes.js';

const GOLDL = '#E8C766', TEAL = '#0F5F63', GOLDD = '#8F6F26', REDL = '#E4574B';
const rate = (r, yrs, a) => `<div class="rt rv" style="--a:${a};--b:${a + 0.3}">
  <div class="rc"><small>Rate</small><b>${r}%</b></div>
  <div class="rc"><small>72 ÷ rate</small><i>72 ÷ ${r}</i></div>
  <div class="rc"><small>Doubles in about</small><strong data-num="0,${yrs},${a + 0.1},${a + 0.62}" data-prefix="" data-suffix=" years">${yrs} years</strong></div>
  <div class="bar" style="--w:${yrs / 24};--a:${a + 0.1};--b:${a + 0.62}"><i></i><em class="coin c1"></em><em class="coin c2"></em></div></div>`;
const rates = `<div class="rates">${rate(3, 24, 0.04)}${rate(6, 12, 0.14)}${rate(8, 9, 0.24)}<div class="range rv" style="--a:.7;--b:.95"><span>Closest for rates about 6% to 10%</span></div></div>`;

export default {
  id: 'compound-interest-poster',
  style: 'poster',
  text: 'compound-interest',
  lookName: 'Art Deco bank poster',
  board: { art: 7, creativity: 7, motion: 7 },
  title: 'Compound interest and the rule of 72',
  source: 'Made with Visualize Anything from a short explainer of compound interest and the rule of 72. The figures are arithmetic, not advice.',
  fonts: ['Limelight', 'Josefin+Sans:wght@400;600;700'],
  palette: { page: '#0E1214', sheet: '#F6F7F2', rule: '#C9A24B', rule2: GOLDL, ink: '#0E1214', accent: TEAL, muted: '#4A5757', bandBg: '#0E1214', bandInk: '#F6F7F2' },
  typo: { display: "'Limelight', serif", body: "'Josefin Sans', system-ui, sans-serif" },
  extraCss: `
.pt p{font-size:19px}.sheet a.fx{padding:0 1px;margin:0 -1px}
.rates{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 20px;margin:2px 0 14px}
.rt{background:#fff;border:3px solid #C9A24B;padding:16px 20px 18px;display:grid;gap:10px}
.rc small{display:block;font:700 12px/1.1 'Josefin Sans',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8F6F26}
.rc b{display:block;font:400 clamp(40px,4.2vw,62px)/1 'Limelight',serif;color:#0F5F63}
.rc i{display:block;font:600 26px/1.2 'Josefin Sans',sans-serif;font-style:normal;color:#0E1214}
.rc strong{display:block;font:400 clamp(40px,4.4vw,64px)/1 'Limelight',serif;color:#B3261E;white-space:nowrap}
.bar{position:relative;height:30px;margin-top:2px;--t:clamp(0,calc((var(--p) - var(--a))/(var(--b) - var(--a))),1)}
.bar i{position:absolute;left:0;top:3px;height:24px;width:calc(var(--w)*84%);background:#0F5F63;border:3px solid #0A3F43;transform-origin:0 50%;transform:scaleX(var(--t))}
.coin{position:absolute;top:1px;width:26px;height:26px;border-radius:50%;background:#C9A24B;border:3px solid #8F6F26;left:calc(var(--w)*84% + 8px);--c:clamp(0,calc((var(--p) - var(--b) + .04)/.1),1);transform:scale(var(--c))}
.coin.c2{left:calc(var(--w)*84% + 40px)}
.range{grid-column:2/4;border:3px dashed #B3261E;border-top:0;padding:8px 14px 10px;text-align:center;margin-top:-6px}
.range span{font:700 16px/1.2 'Josefin Sans',sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#B3261E}
.panel.fhero{grid-template-columns:1.1fr 1fr}.panel.fhero .pic{order:2}.fin{font:400 clamp(30px,3.7vw,56px)/1.25 'Limelight',serif;color:#F6F7F2}.pt .fin{font-size:clamp(30px,3.7vw,56px)}
.pt .fin strong{color:#E8C766}
@media (max-width:860px){.panel.fhero{grid-template-columns:1fr}.panel.fhero .pic{order:0}.fin{font-size:30px}.rates{grid-template-columns:1fr}.range{grid-column:1}.rc b{font-size:48px}.rc strong{font-size:52px}}`,
  band: {
    label: 'Title', kicker: 'A SHORT EXPLAINER', title: 'Compound interest and the rule of 72', sub: 'How money grows when interest earns interest', scene: S.hero, mouse: true,
    lede: `<p>Put money somewhere that pays interest and leave the interest in. Next year you earn interest on the interest too. That small loop, repeated, is <strong>${fx('compound interest', 'wiki-compound')}</strong>, and it’s why time matters more than almost anything else when money grows.</p>`,
    stats: [
      { to: 12, a: 0.15, b: 0.7, label: 'years to double at 6%, about' },
      { to: 72, a: 0.2, b: 0.75, label: 'divided by the rate gives the years to double' },
      { to: 8000, a: 0.25, b: 0.8, prefix: '$', label: 'from $1,000 after 36 years at 6%' },
    ],
  },
  panels: [
    { id: 'simple', label: 'Simple or compound', cols: 12, node: true, num: '1', head: 'Simple against compound', bg: '#FFFFFF', accent: TEAL, layout: 'side', scene: S.stacks,
      big: [{ to: 1720, prefix: '$', a: 0.1, b: 0.55, ink: TEAL, label: 'Simple, after 12 years' }, { to: 2012, prefix: '$', a: 0.25, b: 0.8, ink: GOLDD, label: 'Compound, about, after 12 years' }],
      blocks: [
        '<p>Take <strong>$1,000 at 6% a year</strong> for 12 years.</p>',
        '<p><strong>Simple interest</strong> pays 6% of the original $1,000 every year: $60 a year, <strong>$1,720</strong> after 12 years.</p>',
        '<p><strong>Compound interest</strong> pays 6% of whatever the balance is now, so each year’s interest is a little bigger: <strong>about $2,012</strong> after 12 years.</p>',
        '<p>The difference starts tiny and keeps widening.</p>',
      ] },

    { id: 'shape', label: 'The shape', cols: 7, node: true, num: '2', head: 'The shape: a curve that bends upward', bg: '#DCEBEA', accent: TEAL, layout: 'stack', scene: S.chart,
      blocks: [
        '<p>Simple interest grows in a straight line. Compound interest grows in a curve that gets steeper every year, because each year adds 6% of a larger number.</p>',
      ] },

    { id: 'rule', label: 'Rule of 72', cols: 5, num: '3', head: 'The rule of 72', bg: '#0E1214', ink: '#F6F7F2', dark: true, layout: 'stack', scene: S.formula,
      blocks: [
        `<p>A shortcut for how long it takes money to <strong>double</strong>: ${fx('divide 72 by the yearly interest rate', 'wiki-rule72')}.</p>`,
      ] },

    { id: 'rates', label: 'Three rates', cols: 12, node: true, bg: '#F7EBC8', accent: TEAL, layout: 'stack', body: rates,
      blocks: [`<p>It’s an approximation, ${fx('closest for rates between about 6% and 10%', 'wiki-rule72-range')}, but it’s good enough to do in your head.</p>`] },

    { id: 'doublings', label: 'Doublings stack', cols: 12, node: true, num: '4', head: 'Doublings stack', bg: '#E1EDE9', accent: TEAL, layout: 'side', scene: S.doublings,
      big: [{ to: 3, a: 0.1, b: 0.7, ink: '#B3261E', label: 'doublings in 36 years' }],
      blocks: [
        '<p>At 6%, money doubles about every 12 years. So over 36 years it doubles <strong>three times</strong>: $1,000 → $2,000 → $4,000 → $8,000.</p>',
        '<p>(The exact figure is about $8,147.)</p>',
        '<p>The last 12 years add more than the first 24 put together.</p>',
      ] },

    { id: 'debt', label: 'It works against you', cols: 12, node: true, num: '5', head: 'It works against you too', bg: '#1B1114', ink: '#F6F7F2', dark: true, accent: REDL, layout: 'flip', scene: S.pit,
      big: [{ to: 24, suffix: '%', a: 0.08, b: 0.5, ink: REDL, label: 'a year' }, { to: 3, suffix: ' years', a: 0.15, b: 0.6, ink: '#FFB4A8', label: 'to double: 72 ÷ 24' }],
      blocks: [
        '<p>The same arithmetic runs on debt.</p>',
        '<p>A balance growing at a high interest rate doubles fast: at 24% a year, the rule of 72 says about <strong>3 years</strong>.</p>',
      ] },

    { id: 'short', label: 'The short version', cols: 12, node: true, head: 'The short version', bg: '#0A3F43', ink: '#F6F7F2', dark: true, layout: 'fhero', scene: S.finale,
      blocks: [
        `<p class="fin">${fx('Interest on interest', 'wiki-compound')} makes growth curve upward. ${fx('Divide 72 by the rate', 'wiki-rule72')} to find the years to double, and give it time: <strong>the doublings stack.</strong></p>`,
      ] },
  ],
};

