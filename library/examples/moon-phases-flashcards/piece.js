// Phases of the Moon as FLASHCARDS (a style variant of ../moon-phases: same text, same cyanotype look, a different way to read it).
// Read first: the explanatory sections (no light of its own, the Sun lights half, how much of the lit half we see), each with the
// base piece's picture. Then thirteen cards: the eight phases (front: the Moon's lit shape; back: its name, the document's sentences
// and the orbit with that Moon marked), the cycle (two cards), waxing or waning (two) and the common mix-up (one). The short version closes.
// Board: Art 8, Creativity 6, Motion 6.
import * as S from './scenes.js';
import { fx } from '../../kit/sources.js';

const B = S.B;
const PH = [
  ['New Moon', 'The lit half faces away from us, so the Moon seems to disappear.'],
  ['Waxing crescent', 'A thin silver sliver of the lit half comes into view.'],
  ['First quarter', 'We see half of the Moon’s face lit, which is a quarter of the whole Moon.'],
  ['Waxing gibbous', 'Most of the lit half is now in view, and the Moon looks bright and plump.'],
  ['Full Moon', 'We see the whole lit half, a complete bright disc.'],
  ['Waning gibbous', 'The lit part starts to shrink, but most of it is still showing.'],
  ['Last quarter', `Half of the face is lit again, and it is ${fx('also called the third quarter', 'nasa-quarter')}.`],
  ['Waning crescent', 'Only a thin sliver is left, and then the cycle starts over with a new Moon.'],
];
const phaseCards = PH.map(([term, sentence], i) => ({
  term, prompt: 'Which phase is this?', hint: 'Say its name, then turn the card over.',
  html: `<p>${sentence}</p>`, front: () => S.fPhase(i, 40 + i), back: () => S.bPhase(i, 60 + i),
}));

export default {
  id: 'moon-phases-flashcards',
  style: 'flashcards',
  text: 'moon-phases',
  title: 'Phases of the Moon: flashcards',
  short: 'Phases of the Moon',
  lookName: 'Cyanotype sun prints',
  board: { art: 8, creativity: 6, motion: 6 },
  source: 'Made with Visualize Anything from a short explainer written from NASA’s Moon pages and Wikipedia. The orbit diagrams are schematic, not to scale.',
  fonts: ['Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700', 'Lora:ital,wght@0,400;0,600;1,400'],
  css: `
.motion-on .play .orb{animation:orb ${B.LAP}s linear infinite}
.motion-on .play .unorb{animation:unorb ${B.LAP}s linear infinite}
.motion-on .play .lvR{animation:lvR ${B.LAP}s linear infinite;animation-delay:var(--dl)}
.motion-on .play .lvL{animation:lvL ${B.LAP}s linear infinite;animation-delay:var(--dl)}
.motion-on .play .lvD{animation:lvD ${B.LAP}s linear infinite;animation-delay:var(--dl)}
.motion-on .play .lvE{animation:lvE ${B.LAP}s linear infinite;animation-delay:var(--dl)}
.motion-on .play .flow{animation:flow 1.4s linear infinite}
.lvD,.lvE{transform-box:fill-box;transform-origin:center}
@keyframes orb{to{transform:rotate(-360deg)}}
@keyframes unorb{to{transform:rotate(360deg)}}
@keyframes flow{to{stroke-dashoffset:-24}}
@keyframes lvR{0%,49.99%{opacity:1}50%,100%{opacity:0}}
@keyframes lvL{0%,49.99%{opacity:0}50%,100%{opacity:1}}
@keyframes lvD{0%{transform:scaleX(1)}5%{transform:scaleX(.951)}10%{transform:scaleX(.809)}15%{transform:scaleX(.588)}20%{transform:scaleX(.309)}25%,75%{transform:scaleX(0)}80%{transform:scaleX(.309)}85%{transform:scaleX(.588)}90%{transform:scaleX(.809)}95%{transform:scaleX(.951)}100%{transform:scaleX(1)}}
@keyframes lvE{0%,25%{transform:scaleX(0)}30%{transform:scaleX(.309)}35%{transform:scaleX(.588)}40%{transform:scaleX(.809)}45%{transform:scaleX(.951)}50%{transform:scaleX(1)}55%{transform:scaleX(.951)}60%{transform:scaleX(.809)}65%{transform:scaleX(.588)}70%{transform:scaleX(.309)}75%,100%{transform:scaleX(0)}}
`,
  hero: {
    kicker: 'Flashcards',
    title: 'Phases of the Moon',
    note: 'A short explainer, written from NASA’s Moon pages and Wikipedia, in our own words.',
    lede: '<p>Every month the Moon seems to grow, fill out, shrink and vanish, then start again. It is not changing shape, and it is not being hidden by something. It is the same ball of rock the whole time. What changes is the view we get of it.</p>',
    scene: B.cover,
  },
  read: {
    label: 'Read first',
    blocks: [
      { head: 'The Moon makes no light of its own', bg: '#CFE3F5', scene: B.nolight,
        html: `<p>The Moon does not shine. The only thing in our solar system that makes its own light is the Sun. ${fx('Moonlight is sunlight, bounced off the Moon’s surface and out toward us.', 'nasa-own-light')}</p>` },
      { head: 'The Sun always lights half of the Moon', bg: '#1F4E8C', scene: B.half,
        html: `<p>Just like Earth, the Moon always has a day side and a night side. ${fx('The Sun lights one half of the Moon, and the other half stays dark.', 'nasa-half')} That is true on every night of the month.</p>` },
      { head: 'What changes is how much of the lit half we see', bg: '#CFE3F5', scene: B.sliver,
        html: '<p>The Moon travels around Earth, so our angle on it keeps shifting. Sometimes we look at the lit half head on. Sometimes we see only a sliver of it, or none at all. Those shifting views are called the <strong>phases</strong> of the Moon.</p>' },
    ],
  },
  deck: {
    label: 'The cards',
    head: 'Now test yourself',
    intro: `<p>First the ${fx('eight phases', 'nasa-eight')}, in order, then the cycle, waxing and waning, and the common mix-up. Say the answer, turn the card over, and mark whether you knew it.</p>`,
  },
  cards: [
    ...phaseCards,
    { term: 'The synodic month', prompt: 'How long do the phases take to repeat?',
      html: `<p>The phases repeat about once a month, ${fx('roughly every 29.5 days', 'nasa-cycle,nasa-orbit')}. That span, from one new Moon to the next, is called a <strong>synodic month</strong>.</p>`,
      front: () => S.fCycle1(81), back: () => S.bCycle1(82) },
    { term: 'The extra two days or so', prompt: 'Why is a trip once around Earth shorter than the cycle of phases?',
      html: '<p>The Moon goes once around Earth in a little under 27.3 days, which is shorter. The extra two days or so exist because Earth is also travelling around the Sun, so the Moon has to catch up to the same Sun angle.</p>',
      front: () => S.fCycle2(83), back: () => S.bCycle2(84) },
    { term: 'Waxing and waning', prompt: 'Waxing or waning?',
      html: '<p>Waxing means growing, and waning means shrinking.</p>',
      front: () => S.fWax1(85), back: () => S.bWax1(86) },
    { term: 'Look at the right side', prompt: 'What is the easy test for the Northern Hemisphere?',
      html: `<p>If you live in the Northern Hemisphere, there is an easy test. ${fx('When the right side of the Moon is lit, it is waxing, so it is getting brighter.', 'wiki-waxing')} When the right side is dark, it is waning. In the Southern Hemisphere, the sides are swapped.</p>`,
      front: () => S.fWax2(87), back: () => S.bWax2(88) },
    { term: 'Not Earth’s shadow', prompt: 'Are the phases Earth’s shadow falling on the Moon?',
      html: `<p>Many people think the phases are Earth’s shadow falling on the Moon. They are not. ${fx('Earth’s shadow reaches the Moon only during a lunar eclipse, which is rare.', 'wiki-shadow,wiki-eclipse')} A phase is simply the Moon’s own night side turned toward us.</p>`,
      front: () => S.fShadow(89), back: () => S.bShadow(90) },
  ],
  closing: {
    head: 'The short version', bg: '#CFE3F5', scene: B.finale,
    html: '<p><strong>The Moon makes no light of its own, and the Sun always lights half of it. As the Moon circles Earth, we see more or less of that lit half, in a cycle of eight phases that repeats about every 29.5 days.</strong></p>',
  },
};
