// Piece: how to make a Negroni (a physical how-to; step zero is document.md beside this file).
// Look: a 1950s-60s Milan aperitivo poster: flat bold shapes, strong diagonals, Campari red, deep orange, bottle green, black,
// pale page colours and one espresso-dark section for the glowing red. Board: Art 7, Creativity 7, Motion 6.
import * as S from './scenes.js';

const light = { headFont: "'Oswald', Impact, sans-serif", headInk: '#151515', numInk: '#D62A1F', numFont: "'Oswald', Impact, sans-serif", cardBg: '#FFF4E8', cardInk: '#2A1810', cardFont: "'Oswald', 'Arial Narrow', sans-serif", cardSize: '20px', cardBorder: '3px solid #151515', cardRadius: '0', strongInk: '#D62A1F' };
const dark = { ...light, dark: true, headInk: '#FFF4E8', numInk: '#FF6A3D', strongInk: '#B3200F' };
const tbl = (rows, head) => `<table class="mini">${head ? `<tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>` : ''}${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

export default {
  id: 'negroni',
  style: 'story',
  lookName: 'Milan aperitivo poster',
  board: { art: 7, creativity: 7, motion: 6 },
  bleed: 0.1,
  title: 'How to make a Negroni',
  source: 'Made with Visualize Anything from a short cocktail recipe (the International Bartenders Association’s recipe, in our own words).',
  fonts: ['Oswald:wght@300;400;500;600;700', 'Playfair+Display:ital,wght@1,500'],
  typo: { display: "'Oswald', Impact, sans-serif", accent: '#D62A1F', kicker: "'Playfair Display', Georgia, serif", kickerSize: '24px', subInk: '#8E1118' },
  extraCss: `h1,h2{text-transform:uppercase;letter-spacing:.03em;font-weight:700}.kicker,.sec-kicker{font-style:italic;font-weight:500}.lede,.tl-intro{font-family:'Oswald',sans-serif;font-weight:300;font-size:21px}.mini{width:100%;table-layout:fixed;border-collapse:collapse;font-size:18px;margin-top:2px}.mini th{text-align:left;font-size:15px;padding:4px 6px;color:#8E1118;text-transform:uppercase;letter-spacing:.05em}.mini td{padding:7px 6px;border-top:2px solid #151515;vertical-align:top;overflow-wrap:anywhere}.mini td:first-child{font-weight:700}.fin-text h2{text-transform:uppercase;font-family:'Oswald',sans-serif}`,
  sections: [
    { type: 'hero', bg: '#FBDDD8', kicker: 'A COCKTAIL, DRAWN', title: 'How to make a Negroni', sub: 'Three ingredients in equal parts', p: 1, scene: S.hero, mouse: true,
      lede: 'The Negroni is one of the easiest great cocktails to make: three ingredients in equal parts, built over ice, with a piece of orange. It’s bitter, sweet and strong all at once, and its colour, a deep, glowing red, is part of the pleasure.' },

    { type: 'steps', stop: 'What you need', bg: '#FFE6CF', head: 'What you need (one drink)', scene: S.needs, theme: light,
      steps: [tbl([['Gin', '30 ml (1 oz)'], ['Campari', '30 ml (1 oz)'], ['Sweet red vermouth', '30 ml (1 oz)'], ['Ice', 'plenty, ideally one large cube'], ['Orange', 'a half slice, or a strip of peel'], ['Glass', 'a short tumbler (an old-fashioned or rocks glass)']])] },

    { type: 'steps', stop: 'Equal parts', num: 1, bg: '#D9ECF5', flip: true, head: 'Equal parts', scene: S.ratio, theme: light,
      steps: [
        '<p>The whole recipe is one ratio: <strong>one part gin, one part Campari, one part sweet vermouth.</strong> Measure them; by eye, the bitter Campari easily takes over.</p>',
        '<p>Once you know the ratio you can make one drink or ten.</p>',
      ] },

    { type: 'steps', stop: 'Build it', num: 2, bg: '#E2F1E3', head: 'Build it over ice', scene: S.build, theme: light,
      steps: [
        '<p><strong>Fill the glass with ice.</strong> A single large cube melts slowly and keeps the drink from going watery.</p>',
        '<p><strong>Pour in the gin, the Campari and the vermouth.</strong></p>',
        '<p><strong>Stir gently</strong> until the outside of the glass feels cold, about 20 to 30 seconds.</p>',
        '<p>Some bartenders stir it in a separate mixing glass and strain it over fresh ice. Both work; building it in the glass is simpler.</p>',
      ] },

    { type: 'steps', stop: 'The look', num: 3, bg: '#2A1810', flip: true, head: 'What it should look like', scene: S.look, theme: dark,
      steps: [
        '<p>A finished Negroni is <strong>a clear, deep red</strong>, darker at the bottom of the glass and glowing where the light comes through.</p>',
        '<p>It should be clear, not cloudy: a Negroni is <strong>stirred, never shaken.</strong></p>',
      ] },

    { type: 'steps', stop: 'Garnish', num: 4, bg: '#FFF4E8', head: 'Garnish with orange', scene: S.garnish, theme: light,
      steps: [
        '<p>Add a <strong>half slice of orange</strong> to the glass, or take <strong>a strip of orange peel</strong>.</p>',
        '<p>Twist the peel over the drink so its oils mist the surface.</p>',
        '<p>Rub it around the rim, then drop it in.</p>',
        '<p>The orange smell is the first thing you notice when you lift the glass.</p>',
      ] },

    { type: 'steps', stop: 'The family', num: 5, bg: '#D9ECF5', flip: true, head: 'Swap one part, get a new drink', scene: S.family, theme: light,
      steps: [
        '<p>The Negroni is the head of a small family. <strong>Change one of the three parts</strong> and you get its relatives.</p>',
        tbl([['bourbon or rye whiskey', 'a <strong>Boulevardier</strong>'], ['soda water (and serve it taller)', 'an <strong>Americano</strong>'], ['sparkling wine', 'a <strong>Negroni Sbagliato</strong>']], ['Swap the gin for…', 'You get…']),
      ] },

    { type: 'finale', bg: '#FBDDD8', head: 'The short version', scene: S.finale,
      text: 'Equal parts gin, Campari and sweet vermouth, stirred over a big ice cube, finished with orange. Deep red, clear, and bitter-sweet.' },
  ],
};
