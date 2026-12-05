// Piece: the water cycle (a science explainer; step zero is document.md beside this file).
// Look: a torn-paper collage picture book: cut and torn paper with fibre edges and soft shadows, sea blue, leaf green, sun yellow,
// cloud white, earth brown; pale sky, sea-green and yellow pages and one night-blue page. Board: Art 7, Creativity 7, Motion 6.
import * as S from './scenes.js';

const light = { headFont: "'Baloo 2', 'Fredoka', sans-serif", headInk: '#17324D', numInk: '#E4572E', numFont: "'Baloo 2', sans-serif", cardBg: '#FFFDF4', cardInk: '#1F3347', cardFont: "'Nunito', 'Helvetica Neue', sans-serif", cardSize: '19px', cardBorder: '2px solid #FFFBEE', cardRadius: '14px', strongInk: '#1D5E96' };
const dark = { ...light, dark: true, headInk: '#FFF8E6', numInk: '#FF8A5C', cardBg: '#1F3466', cardInk: '#F2EEDF', cardBorder: '2px solid #3A538F', strongInk: '#9FD5F2' };

export default {
  id: 'water-cycle',
  style: 'story',
  lookName: 'Torn-paper collage',
  board: { art: 7, creativity: 7, motion: 6 },
  bleed: 0.12,
  title: 'The water cycle: where the rain comes from',
  source: 'Made with Visualize Anything from a short science explainer, with figures from the US Geological Survey’s water science pages.',
  fonts: ['Baloo+2:wght@500;600;700;800', 'Nunito:wght@400;600;700'],
  typo: { display: "'Baloo 2', 'Fredoka', sans-serif", accent: '#E4572E', kicker: "'Baloo 2', sans-serif", kickerSize: '22px', subInk: '#1D5E96' },
  extraCss: `.motion-on .play .lp.fall{animation:fall 3.2s linear infinite}@keyframes fall{0%{transform:translateY(-26px);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateY(56px);opacity:0}}.sec-kicker,.kicker{letter-spacing:.06em}.lede{font-family:'Nunito',sans-serif}`,
  sections: [
    { type: 'hero', bg: '#DDEFF8', kicker: 'A SCIENCE EXPLAINER, IN PAPER', title: 'The water cycle: where the rain comes from', sub: 'Round and around, moved by the sun and gravity', p: 1, scene: S.hero, mouse: true,
      lede: 'The water in your glass has been rain, river, sea and cloud many times over. Earth keeps reusing the same water, moved around by the sun’s heat and by gravity. That endless loop is the <strong>water cycle</strong>.' },

    { type: 'steps', stop: 'In the sea', num: 1, bg: '#DDF1E6', head: 'Most of it is in the sea', scene: S.sea, theme: light,
      steps: [
        '<p>About <strong>96.5%</strong> of Earth’s water is salt water in the oceans. Most of the rest is frozen in ice caps and glaciers or held underground.</p>',
        '<p>The water in rivers, lakes and the air is a tiny fraction of the total, but it’s the part that keeps moving.</p>',
      ] },

    { type: 'steps', stop: 'Evaporation', num: 2, bg: '#FFF3C8', flip: true, head: 'Evaporation: the sun lifts water up', scene: S.evap, theme: light,
      steps: [
        '<p>The sun warms the surface of oceans, lakes and soil, and some of the water turns into invisible <strong>water vapour</strong> and rises into the air. The salt stays behind, which is why rain is fresh water.</p>',
        '<p>Plants add to it: they draw water up from the soil and release vapour through their leaves (<strong>transpiration</strong>).</p>',
      ] },

    { type: 'steps', stop: 'Condensation', num: 3, bg: '#E3EEF9', head: 'Condensation: clouds form', scene: S.cloud, theme: light,
      steps: [
        '<p>As the vapour rises, the air cools. Cool air can’t hold as much vapour, so it condenses onto tiny particles of dust and salt into droplets, and billions of droplets make a <strong>cloud</strong>.</p>',
        '<p>A water molecule spends only about <strong>nine days</strong> in the atmosphere, on average, before it falls again.</p>',
      ] },

    { type: 'steps', stop: 'Precipitation', num: 4, bg: '#14234A', flip: true, head: 'Precipitation: it falls', scene: S.precip, theme: dark,
      steps: [
        '<p>When droplets join and grow heavy enough, they fall as <strong>rain</strong>.</p>',
        '<p>When it’s cold, they fall as <strong>snow, sleet or hail</strong>.</p>',
      ] },

    { type: 'steps', stop: 'Collection', num: 5, bg: '#D9EEE9', head: 'Collection: back to the sea', scene: S.collect, theme: light,
      steps: [
        '<p>On land, the water goes several ways: some <strong>runs off</strong> over the ground into streams and rivers, and back to the sea.</p>',
        '<p>Some <strong>soaks into the ground</strong> (infiltration) and becomes <strong>groundwater</strong>, which can stay there for a long time and feeds springs and wells.</p>',
        '<p>Some falls as snow and stays as ice for years before it melts.</p>',
        '<p>Then the sun warms it, and the loop starts again.</p>',
      ] },

    { type: 'finale', bg: '#FFF1C4', head: 'The short version', scene: S.finale,
      text: 'The sun lifts water as vapour, cooling turns it into clouds, it falls as rain or snow, and it runs or soaks back toward the sea. The same water, around and around.' },
  ],
};
