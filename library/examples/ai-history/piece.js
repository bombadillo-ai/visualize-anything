// Example piece: a short history of AI, as a scrolling story whose drawing medium moves
// through history with it: an engraving for 1843, a green terminal for 1950, a newsprint comic for 1958, a blueprint for
// 1986, an election-night board for 2012, pixel art for 2013, brush and ink for 2016, a clean modern screen for 2017,
// and letterpress for the thread. The principle ("consistency and variety" in the board rules): vary the art,
// keep the craft. Step zero is document.md beside this file. No likenesses of real people.
// Board: Art 8, Creativity 9 (looks mix, one per era), Motion 7.
import * as S from './scenes.js';

const dark = (bg, cardBg, cardInk, font, size, extra = {}) => ({ dark: true, headInk: '#F4F4F4', numInk: extra.numInk || '#FFB547', cardBg, cardInk, cardFont: font, cardSize: size, strongInk: extra.strongInk || '#FFFFFF', ...extra });

export default {
  id: 'ai-history',
  style: 'story',
  lookName: 'Eight eras, eight looks',
  board: { art: 8, creativity: 9, motion: 7 },
  bleed: 0.1,   // light and dark sections meet: keep the colour change short
  title: 'A short history of AI: from Ada to AlphaGo, and then the words',
  source: 'Made with Visualize Anything from a written short history of AI (facts checked against a sourced fact file). No likenesses of real people.',
  fonts: ['IM+Fell+English:ital@0;1', 'IM+Fell+English+SC', 'VT323', 'Bangers', 'Comic+Neue:wght@400;700', 'Oswald:wght@500;700', 'Press+Start+2P', 'Shippori+Mincho:wght@600;800', 'Space+Grotesk:wght@400;600;700', 'Alfa+Slab+One'],
  sections: [
    { type: 'hero', bg: '#F7F3EA', kicker: 'Two hundred years, eight ways of drawing', title: 'A short history of AI', sub: 'From Ada to AlphaGo, and then the words', p: 1, mouse: true, scene: S.contactSheet,
      lede: 'Today’s AI didn’t start with ChatGPT. It didn’t even start with computers. Its story runs about two hundred years, and it has a twist: the most important chapter isn’t about words at all. It’s about games.' },

    { type: 'steps', stop: '1843', bg: '#EFE2C4', head: '1843: a machine that could only do what it was told', scene: S.ada,
      focus: [[369,216,676,483], [93,357,446,313], [305,202,694,496]], // phone focus
      theme: { headFont: "'IM Fell English', Georgia, serif", numInk: '#9E3524', cardBg: '#FBF4E2', cardInk: '#3A2817', cardFont: "'IM Fell English', Georgia, serif", cardSize: '21px', cardBorder: '2px solid #3A2817', cardRadius: '2px', strongInk: '#3A2817' },
      steps: [
        '<p>The story starts in London in 1843, with <strong>Ada Lovelace</strong>, the daughter of the poet Lord Byron. Her friend <strong>Charles Babbage</strong> had designed the <strong>Analytical Engine</strong>: a giant calculator made of brass gears, fed with punched cards. It was never built.</p>',
        '<p>Ada wrote notes on how it would work, including a step-by-step routine for working out a tricky series of numbers. It’s often called <strong>the first computer program</strong>. She saw further than that, too: a machine like this could work with more than numbers, even music.</p>',
        '<p>But she also wrote: <em>“The Analytical Engine has no pretensions whatever to originate anything. It can do whatever we know how to order it to perform.”</em> In other words, it could only do what we tell it to.</p><span class="say">Hold that thought. It comes back at the end.</span>',
      ] },

    { type: 'steps', stop: '1950', bg: '#0E1F17', flip: true, head: '1950 to 1956: “Can machines think?”', scene: S.turing,
      focus: [[257,202,694,496], null], // phone focus
      theme: dark('#0E1F17', '#08170F', '#9DF5BC', "'VT323', monospace", '25px', { numInk: '#7CFFA6', strongInk: '#E9FFF0', cardBorder: '2px solid #2B5A3E', cardRadius: '6px' }),
      steps: [
        '<p>About a hundred years later, in 1950, <strong>Alan Turing</strong>, the code breaker, wrote a paper that opens with one question: <em>can machines think?</em> Instead of arguing about it, he proposed a game. If you’re chatting with a machine and you can’t tell it from a person, does it matter? He called it <strong>the imitation game</strong>.</p>',
        '<p>In 1956, a group of researchers spent a summer workshop at <strong>Dartmouth College</strong> and gave the field its name: <strong>artificial intelligence</strong>. They hoped to make real progress in one summer. What came next was hype, a long winter, and a comeback.</p>',
      ] },

    { type: 'steps', stop: '1958', bg: '#F6EEDB', head: '1958 to 1969: the perceptron, and the winter', scene: S.perceptron,
      focus: [[123,145,446,313], [650,145,446,313], [275,202,694,496]], // phone focus
      theme: { headFont: "'Bangers', Impact, sans-serif", numInk: '#E4372B', cardBg: '#FFF8E6', cardInk: '#141414', cardFont: "'Comic Neue', 'Comic Sans MS', sans-serif", cardSize: '20px', cardBorder: '4px solid #141414', cardRadius: '0', strongInk: '#E4372B' },
      steps: [
        '<p>In 1958, <strong>Frank Rosenblatt</strong> built the <strong>perceptron</strong>, a machine that learns. It looks at a marked card and makes a guess. When the guess is wrong, it nudges a few dials, called <strong>weights</strong>, so that next time it’s a bit less wrong. That is machine learning, in one sentence.</p>',
        '<p>The New York Times reported that the Navy expected it to walk, talk, see and write. What it could actually do was tell left from right.</p>',
        '<p>In 1969, a famous book, <em>Perceptrons</em>, showed how little a single layer of dials could do. The money dried up and the field froze. This became known as <strong>the AI winter</strong>.</p>',
      ] },

    { type: 'steps', stop: '1986', bg: '#123A6E', flip: true, head: '1986: blame, passed backwards', scene: S.backprop,
      focus: [[394,202,694,496], [244,201,691,494]], // phone focus
      theme: dark('#123A6E', 'rgba(9,33,66,.92)', '#DCEBFF', "'IBM Plex Mono', monospace", '17px', { numInk: '#FF6B6B', cardBorder: '1.5px dashed #9CC2F0', cardRadius: '4px' }),
      steps: [
        '<p>The fix: one layer of dials isn’t enough. You need <strong>lots of layers</strong>, stacked up. But when the stack gets an answer wrong, which dial do you blame?</p>',
        '<p>The answer, made famous in 1986, is called <strong>backpropagation</strong>. You send the error backwards through the stack, and every dial gets a tiny nudge in proportion to how much it was to blame. Do that millions of times and the stack learns. That is <strong>deep learning</strong>. “Deep” just means lots of layers.</p>',
      ] },

    { type: 'steps', stop: '2012', bg: '#0B1029', head: '2012: a contest that changed the sport', scene: S.imagenet,
      focus: [[211,202,694,496], null], // phone focus
      theme: dark('#0B1029', '#151C44', '#E6E8FA', "'IBM Plex Sans', sans-serif", '19px', { headFont: "'Oswald', 'Arial Narrow', sans-serif", numInk: '#FFBE0B', cardBorder: '0', cardRadius: '4px' }),
      steps: [
        '<p>Deep learning still needed two things: lots of examples, and lots of computing. In 2012, both showed up. The examples came from a contest called <strong>ImageNet</strong>: over a million labelled photos in a thousand categories. Is it a cat? A canoe? A cheeseburger?</p>',
        '<p>A team from Toronto entered a deep network called <strong>AlexNet</strong>, trained on two <strong>graphics cards</strong>, the chips made for video games. Its error rate was about 15%; the next best, about 26% (lower is better). That wasn’t a win so much as a different sport. Suddenly everybody wanted graphics chips. They still do.</p>',
      ] },

    { type: 'steps', stop: '2013', bg: '#05050A', flip: true, kicker: 'The twist: games', head: '2013: old Atari games, with no rules', scene: S.atari,
      focus: [[698,212,420,294], [382,215,446,313], [273,265,626,446]], // phone focus
      theme: dark('#05050A', '#101018', '#E8E8F0', "'IBM Plex Mono', monospace", '17px', { headFont: "'Press Start 2P', monospace", numInk: '#39FF88', strongInk: '#39FF88', cardBorder: '3px solid #3BE8FF', cardRadius: '0' }),
      steps: [
        '<p>In 2013, a London lab called <strong>DeepMind</strong> taught a computer to play old Atari games such as Pong and Breakout. Nobody told it the rules. It didn’t know what a paddle or a ball was. It got only the pixels on the screen, the score, and one goal: <strong>make the score go up</strong>.</p>',
        '<p>At first it was hopeless. It twitched and missed everything. But every point taught the dials a little something. After enough games it started returning the ball, then winning.</p>',
        '<p>In Breakout it found a trick nobody had taught it: dig a tunnel through the side of the wall and let the ball do the work up top. This is <strong>reinforcement learning</strong>: a goal, a score, and lots of tries.</p>',
      ] },

    { type: 'steps', stop: '2016', bg: '#EFE7D6', head: '2016: Move 37', scene: S.goGame,
      focus: [[167,289,601,427], [669,260,446,313], [114,289,601,427]], // phone focus
      theme: { headFont: "'Shippori Mincho', Georgia, serif", numInk: '#B8322A', cardBg: '#FBF8F1', cardInk: '#2A2420', cardFont: "'Shippori Mincho', Georgia, serif", cardSize: '19px', cardBorder: '0', cardRadius: '0', strongInk: '#B8322A' },
      steps: [
        '<p>Same idea, much bigger game: <strong>Go</strong>, played with black and white stones, with more possible positions than there are atoms in the universe. You can’t look it all up.</p>',
        '<p>In March 2016, in Seoul, DeepMind’s <strong>AlphaGo</strong> played <strong>Lee Sedol</strong>, one of the best players in the world. In game two it played <strong>move 37</strong>. The commentators thought it might be a mistake; a human would play it about one time in ten thousand. It wasn’t a mistake. AlphaGo won the match <strong>four games to one</strong>.</p>',
        '<p>Then DeepMind built a version, <strong>AlphaGo Zero</strong>, that never saw a single human game. It just played itself, from scratch, and it beat the old AlphaGo <strong>a hundred games to nothing</strong>.</p>',
      ] },

    { type: 'steps', stop: '2017', bg: '#EEF0FF', flip: true, head: '2017 to today: then, the words', scene: S.words,
      focus: [null, [185,188,631,449]], // phone focus
      theme: { headFont: "'Space Grotesk', Arial, sans-serif", numInk: '#4B3FE0', cardBg: '#FFFFFF', cardInk: '#2A2C4A', cardFont: "'Space Grotesk', Arial, sans-serif", cardSize: '19px', cardRadius: '22px', strongInk: '#4B3FE0' },
      steps: [
        '<p>In 2017, a team at Google published a paper called <em>Attention Is All You Need</em>. It described the <strong>transformer</strong>: a design that’s very good at reading a whole passage at once and working out which words matter to which.</p>',
        '<p>OpenAI took the transformer and gave it the simplest goal imaginable: <strong>guess the next word</strong>. Add a huge amount of text and a lot of graphics chips, and you get <strong>GPT</strong> (2018), then GPT-2 (2019) and GPT-3 (2020). In November 2022 came <strong>ChatGPT</strong>; today it’s on GPT-6.2. <strong>Claude</strong>, from Anthropic, grew up on the same idea.</p>',
      ] },

    { type: 'timeline', stop: 'All of it', num: '', bg: '#F7F3EA', head: 'Two hundred years, eleven stops', scene: S.recap,
      intro: '<p>The whole story at a glance, each stop drawn in its own era’s style.</p>',
      track: { x0: 150, x1: 4270, a: 0.02, b: 0.92, w: 4420 } },

    { type: 'finale', bg: '#F4EBDD', head: 'The thread', scene: S.thread,
      text: 'Every one of these machines got good the same way: a goal, a score, and a lot of tries. Win at Pong. Win at Go. Guess the next word. And Ada? She said a machine can only do what we tell it. She was half right. We still set the goal. But how it gets there, it works out more and more for itself. That’s what makes it useful, and it’s why you still check its work.' },
  ],
};
