// Phases of the Moon as a STORYBOOK of cyanotype sun prints: ten pages, deep Prussian blue and pale blue paper alternating,
// each page exposing itself on the turn (the blue develops, shapes appear), then looping (a Moon gliding round its orbit
// while a disc beside it runs through the phases). The one device on every page: the orbit seen from above, paired with
// what we see from Earth. Words are set into each page a different way (a paper slip, a printed plate, a strip, a tag...).
import * as S from './scenes.js';
import { fx } from '../../kit/sources.js';

const HEAD = "'Cormorant Garamond',Georgia,serif", BODY = "'Lora',Georgia,serif";
const B = '#1F4E8C', P = '#CFE3F5', W = '#F4F9FF', DEEP = '#16365F';

export default {
  id: 'moon-phases',
  style: 'storybook',
  title: 'Phases of the Moon: a cyanotype storybook',
  lookName: 'Cyanotype sun prints',
  board: { art: 8, creativity: 7, motion: 6 },
  source: 'Made with Visualize Anything from a short explainer written from NASA’s Moon pages and Wikipedia. The orbit diagrams are schematic, not to scale.',
  fonts: ['Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700', 'Lora:ital,wght@0,400;0,600;1,400'],
  ui: { bar: '#0F2F5C', ink: P, accent: '#F3D27A', page: '#0B2547' },
  wordStyles: {
    slip: { bg: W, ink: DEEP, font: BODY, strong: B, hfont: HEAD, hink: B, border: `2px solid ${B}`, radius: '3px', shadow: `0 0 0 6px ${W}, 0 0 0 8px ${B}`, pad: 22, lh: 1.42 },
    plate: { bg: DEEP, ink: W, font: BODY, strong: '#F3D27A', hfont: HEAD, hink: W, border: `2px solid ${P}`, radius: '3px', shadow: `0 0 0 6px ${DEEP}, 0 0 0 8px ${P}`, pad: 22, lh: 1.42 },
    strip: { bg: W, ink: DEEP, font: BODY, strong: B, hfont: HEAD, hink: B, border: `0`, radius: '0', shadow: `0 0 0 5px ${W}`, pad: 18, lh: 1.4 },
    bare: { ink: W, font: BODY, strong: '#F3D27A', hfont: HEAD, hink: W, pad: 0, lh: 1.45 },
    bareD: { ink: DEEP, font: BODY, strong: B, hfont: HEAD, hink: B, pad: 0, lh: 1.45 },
    tag: { bg: W, ink: DEEP, font: BODY, strong: B, hfont: HEAD, hink: B, border: `2px dashed ${B}`, radius: 'calc(34*var(--u))', pad: 26, lh: 1.42 },
  },
  extraCss: `
.wd p{margin:0 0 .5em}.wd em{font-style:italic}
.wd h1{font-weight:600;line-height:.95;margin:0 0 10px}.wd h2{font-weight:700;font-style:italic;line-height:1.05}
.wd .fx{border-bottom-color:currentColor}
.wd.num ul{list-style:none;padding:0;margin:.3em 0 0;counter-reset:ph}
.wd.num li{counter-increment:ph;position:relative;padding-left:1.7em;margin:0 0 .5em}
.wd.num li::before{content:counter(ph);position:absolute;left:0;top:-.08em;font:700 1.35em/1 ${HEAD};color:${B}}
.wd.num.b2 ul{counter-reset:ph 4}
.wd.plate.num li::before{color:#F3D27A}
.wd.sm li{margin-bottom:.35em}
.wd.t1{--h1:70}
.book .pg:last-child .colo{color:#16365F;opacity:1}
.pg:last-child .colo .board-chip{background:rgba(22,54,95,.14)}
.motion-on .play .orb{animation:orb ${S.LAP}s linear infinite}
.motion-on .play .unorb{animation:unorb ${S.LAP}s linear infinite}
.motion-on .play .lvR{animation:lvR ${S.LAP}s linear infinite;animation-delay:var(--dl)}
.motion-on .play .lvL{animation:lvL ${S.LAP}s linear infinite;animation-delay:var(--dl)}
.motion-on .play .lvD{animation:lvD ${S.LAP}s linear infinite;animation-delay:var(--dl)}
.motion-on .play .lvE{animation:lvE ${S.LAP}s linear infinite;animation-delay:var(--dl)}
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
  pages: [
    { label: 'Phases of the Moon', bg: B, scene: S.cover, art: [40, 90, 1120, 700],
      boxes: [
        { zone: [500, 60, 660, 150], cls: 'bare t1', fs: 23, w0: 0.15, wmv: { a: 0.1, b: 0.35, from: { y: -20, o: 0 } },
          words: ['<h1>Phases of the Moon</h1>', '<p><em>A short explainer, written from NASA\'s Moon pages and Wikipedia, in our own words.</em></p>'] },
        { zone: [520, 520, 640, 230], cls: 'slip', fs: 24, w0: 0.45, wmv: { a: 0.4, b: 0.65, from: { y: 30, o: 0 } },
          words: ['<p>Every month the Moon seems to grow, fill out, shrink and vanish, then start again. It is not changing shape, and it is not being hidden by something. It is the same ball of rock the whole time. What changes is the view we get of it.</p>'] },
      ] },

    { label: 'No light of its own', bg: P, scene: S.nolight, art: [40, 60, 1120, 700], cls: 'plate', zone: [610, 340, 540, 330], fs: 24, w0: 0.45, wmv: { a: 0.4, b: 0.65, from: { x: 40, o: 0 } },
      words: ['<h2>1. The Moon makes no light of its own</h2>', `<p>The Moon does not shine. The only thing in our solar system that makes its own light is the Sun. ${fx('Moonlight is sunlight, bounced off the Moon\'s surface and out toward us.', 'nasa-own-light')}</p>`] },

    { label: 'The Sun lights half', bg: B, scene: S.half, art: [40, 60, 1120, 700], cls: 'strip', zone: [610, 440, 400, 300], fs: 22, w0: 0.5, rot: -1, wmv: { a: 0.45, b: 0.7, from: { y: 40, o: 0 } },
      words: ['<h2>2. The Sun always lights half of the Moon</h2>', `<p>Just like Earth, the Moon always has a day side and a night side. ${fx('The Sun lights one half of the Moon, and the other half stays dark.', 'nasa-half')} That is true on every night of the month.</p>`] },

    { label: 'How much of the lit half we see', bg: P, scene: S.sliver, art: [40, 60, 1120, 700], cls: 'bareD', zone: [570, 380, 590, 340], fs: 25, w0: 0.45, wmv: { a: 0.4, b: 0.65, from: { y: 30, o: 0 } },
      words: ['<h2>3. What changes is how much of the lit half we see</h2>', '<p>The Moon travels around Earth, so our angle on it keeps shifting. Sometimes we look at the lit half head on. Sometimes we see only a sliver of it, or none at all. Those shifting views are called the <strong>phases</strong> of the Moon.</p>'] },

    { label: 'The eight phases: 1 to 4', bg: B, scene: S.phases1, art: [40, 60, 1120, 700], cls: 'slip num', zone: [550, 285, 610, 450], fs: 21, w0: 0.5, wmv: { a: 0.45, b: 0.7, from: { y: 40, o: 0 } },
      words: [`<h2>4. The ${fx('eight phases', 'nasa-eight')}, in order</h2>`,
        '<li><strong>New Moon:</strong> the lit half faces away from us, so the Moon seems to disappear.</li>',
        '<li><strong>Waxing crescent:</strong> a thin silver sliver of the lit half comes into view.</li>',
        '<li><strong>First quarter:</strong> we see half of the Moon\'s face lit, which is a quarter of the whole Moon.</li>',
        '<li><strong>Waxing gibbous:</strong> most of the lit half is now in view, and the Moon looks bright and plump.</li>'] },

    { label: 'The eight phases: 5 to 8', bg: P, scene: S.phases2, art: [40, 60, 1120, 700], cls: 'plate num b2', zone: [550, 285, 610, 450], fs: 21, w0: 0.5, wmv: { a: 0.45, b: 0.7, from: { y: 40, o: 0 } },
      words: ['<li><strong>Full Moon:</strong> we see the whole lit half, a complete bright disc.</li>',
        '<li><strong>Waning gibbous:</strong> the lit part starts to shrink, but most of it is still showing.</li>',
        `<li><strong>Last quarter:</strong> half of the face is lit again, and it is ${fx('also called the third quarter', 'nasa-quarter')}.</li>`,
        '<li><strong>Waning crescent:</strong> only a thin sliver is left, and then the cycle starts over with a new Moon.</li>'] },

    { label: 'How long the cycle takes', bg: B, scene: S.cycle, art: [40, 60, 1120, 700], cls: 'strip', zone: [560, 420, 590, 330], fs: 21, w0: 0.5, wmv: { a: 0.45, b: 0.7, from: { y: 40, o: 0 } },
      words: ['<h2>5. How long the cycle takes</h2>', `<p>The phases repeat about once a month, ${fx('roughly every 29.5 days', 'nasa-cycle,nasa-orbit')}. That span, from one new Moon to the next, is called a <strong>synodic month</strong>. The Moon goes once around Earth in a little under 27.3 days, which is shorter. The extra two days or so exist because Earth is also travelling around the Sun, so the Moon has to catch up to the same Sun angle.</p>`] },

    { label: 'Waxing or waning?', bg: P, scene: S.waxwane, art: [40, 60, 1120, 700], cls: 'tag', zone: [570, 470, 590, 280], fs: 22, w0: 0.5, wmv: { a: 0.45, b: 0.7, from: { y: 40, o: 0 } },
      words: ['<h2>6. Waxing or waning?</h2>', `<p>Waxing means growing, and waning means shrinking. If you live in the Northern Hemisphere, there is an easy test. ${fx('When the right side of the Moon is lit, it is waxing, so it is getting brighter.', 'wiki-waxing')} When the right side is dark, it is waning. In the Southern Hemisphere, the sides are swapped.</p>`] },

    { label: 'Not Earth\'s shadow', bg: B, scene: S.shadow, art: [40, 60, 1120, 700], cls: 'slip', zone: [60, 560, 1080, 190], fs: 22, w0: 0.5, wmv: { a: 0.45, b: 0.7, from: { y: 40, o: 0 } },
      words: ['<h2>7. A common mix-up: it is not Earth\'s shadow</h2>', `<p>Many people think the phases are Earth's shadow falling on the Moon. They are not. ${fx('Earth\'s shadow reaches the Moon only during a lunar eclipse, which is rare.', 'wiki-shadow,wiki-eclipse')} A phase is simply the Moon's own night side turned toward us.</p>`] },

    { label: 'The short version', bg: P, scene: S.finale, art: [40, 40, 1120, 720], cls: 'plate', zone: [730, 190, 420, 420], fs: 25, w0: 0.5, wmv: { a: 0.45, b: 0.7, from: { y: 40, o: 0 } },
      words: ['<h2>The short version</h2>', '<p><strong>The Moon makes no light of its own, and the Sun always lights half of it. As the Moon circles Earth, we see more or less of that lit half, in a cycle of eight phases that repeats about every 29.5 days.</strong></p>'] },
  ],
};
