// Piece: the Negroni as a PAMPHLET (a printable one-sheet leaflet). Same text as ../negroni/document.md, same look
// (Milan aperitivo poster: Campari red, orange, bottle green, black on cream paper), a different page style.
// Board: Art 7, Creativity 7, Motion 6. Reading order of the pictures: masthead, equal parts, build, look, garnish, family.
import * as S from './scenes.js';
import { fx } from '../../kit/sources.js';

const tbl = (rows, head, cls = '') => `<table class="mini ${cls}">${head ? `<tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>` : ''}${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

export default {
  id: 'negroni-pamphlet',
  style: 'pamphlet',
  text: 'negroni',
  lookName: 'Milan aperitivo poster',
  board: { art: 7, creativity: 7, motion: 6 },
  title: 'How to make a Negroni',
  source: 'Made with Visualize Anything from a short cocktail recipe (the International Bartenders Association’s recipe, in our own words).',
  fonts: ['Oswald:wght@400;500;600;700', 'Playfair+Display:ital,wght@0,400;0,600;1,500'],
  theme: { desk: '#2A1810', paper: '#FFF4E8', ink: '#151515', accent: '#D62A1F', accent2: '#F28A1E', muted: '#6B5A50' },
  rows: [
    { cls: 'masthead', cols: [
      { span: 4, blocks: [{ kind: 'title', kicker: 'A cocktail, drawn', title: 'How to make a Negroni', sub: 'Three ingredients in equal parts',
        html: `<p>The Negroni is one of the easiest great cocktails to make: ${fx('three ingredients in equal parts', 'wiki-negroni')}, built over ice, with a piece of orange. It’s bitter, sweet and strong all at once, and its colour, a deep, glowing red, is part of the pleasure.</p>` }] },
      { span: 2, blocks: [{ kind: 'pic', scene: S.masthead, label: 'The masthead: pouring three equal parts', frame: 'none', ms: 2600 }] },
    ] },
    { cls: 'recipe', cols: [
      { span: 2, blocks: [
        { kind: 'text', head: 'What you need (one drink)', html: tbl([['Gin', '30 ml (1 oz)'], ['Campari', '30 ml (1 oz)'], ['Sweet red vermouth', '30 ml (1 oz)'], ['Ice', 'plenty, ideally one large cube'], ['Orange', 'a half slice, or a strip of peel'], ['Glass', 'a short tumbler (an old-fashioned or rocks glass)']]) },
      ] },
      { span: 2, blocks: [
        { kind: 'text', num: 1, head: 'Equal parts', html: `<p class="pull">The whole recipe is one ratio: <strong>${fx('one part gin, one part Campari, one part sweet vermouth.', 'wiki-negroni')}</strong></p><p>Measure them; by eye, the bitter Campari easily takes over. Once you know the ratio you can make one drink or ten.</p>` },
      ] },
      { span: 2, blocks: [{ kind: 'pic', scene: S.ratio, label: 'Equal parts: one drink or ten', frame: '#D9ECF5', ms: 2600 }] },
    ] },
    { cls: 'body', cols: [
      { span: 2, blocks: [
        { kind: 'text', num: 2, head: 'Build it over ice', html: `<ol><li><strong>Fill the glass with ice.</strong> A single large cube melts slowly and keeps the drink from going watery.</li><li><strong>Pour in the gin, the Campari and the vermouth.</strong></li><li><strong>Stir gently</strong> until the outside of the glass feels cold, about 20 to 30 seconds.</li></ol><p class="aside">Some bartenders stir it in a separate mixing glass and strain it over fresh ice. Both work; building it in the glass is simpler.</p>` },
        { kind: 'pic', scene: S.build, label: 'Build it over ice', frame: '#E2F1E3', ms: 3000 },
      ] },
      { span: 2, blocks: [
        { kind: 'text', num: 3, head: 'What it should look like', html: `<p>A finished Negroni is <strong>a clear, deep red</strong>, darker at the bottom of the glass and glowing where the light comes through. It should be clear, not cloudy: a Negroni is <strong>stirred, never shaken.</strong></p>` },
        { kind: 'pic', scene: S.look, label: 'What it should look like', frame: '#2A1810', ms: 2600 },
      ] },
      { span: 2, blocks: [
        { kind: 'text', num: 4, head: 'Garnish with orange', html: `<p>Add a <strong>${fx('half slice of orange', 'iba-negroni')}</strong> to the glass, or take <strong>a strip of orange peel</strong>, twist it over the drink so its oils mist the surface, rub it around the rim, and drop it in. The orange smell is the first thing you notice when you lift the glass.</p>` },
        { kind: 'pic', scene: S.garnish, label: 'Garnish with orange', frame: '#FFE6CF', ms: 3000 },
      ] },
    ] },
    { cls: 'body swap', cols: [
      { span: 2, blocks: [
        { kind: 'text', num: 5, head: 'Swap one part, get a new drink', html: `<p>The Negroni is the head of a small family. Change one of the three parts and you get its relatives.</p>${tbl([['bourbon or rye whiskey', `a <strong>${fx('Boulevardier', 'wiki-negroni-boulevardier')}</strong>`], ['soda water (and serve it taller)', 'an <strong>Americano</strong>'], ['sparkling wine', 'a <strong>Negroni Sbagliato</strong>']], ['Swap the gin for…', 'You get…'], 'dashed')}` },
      ] },
      { span: 2, blocks: [
        { kind: 'pic', scene: S.family, label: 'Swap one part, get a new drink', frame: '#D9ECF5', ms: 2600 },
      ] },
      { span: 2, blocks: [
        { kind: 'callout', tone: 'accent', head: 'The short version', html: '<p><strong>Equal parts gin, Campari and sweet vermouth, stirred over a big ice cube, finished with orange. Deep red, clear, and bitter-sweet.</strong></p>' },
      ] },
    ] },
  ],
};
