// "A rainy Saturday with kids: three plans", told as OPTIONS (page style shells/options.js). Look: rain on the window.
// Every sentence is the document's own (document.md); the pictures show structure: a day as an arc of stops, rain gauges for levels.
import * as S from './scenes.js';

const { stop } = S;
const mk = (uid, stops) => () => S.day(uid, stops, ['9 in the morning', '6 in the evening']);

const piece = {
  id: 'rainy-saturday-options',
  style: 'options',
  lookName: 'Rain on the window',
  board: { art: 7, creativity: 6, motion: 6 },
  title: 'A rainy Saturday with kids: three plans',
  short: 'A rainy Saturday: three plans',
  source: 'Made with Visualize Anything from a short written note of three rainy-day plans.',
  fonts: ['Nunito+Sans:wght@400;600;700', 'Fraunces:opsz,wght@9..144,600..800'],
  theme: { ink: '#1B2A45', accent: '#C9433B', accent2: '#F2B93B', muted: '#4A6075', card: '#FFFBEF' },
  hero: {
    bg: '#E2EAF0', kicker: 'THREE WAYS TO FILL A WET DAY', title: 'A rainy Saturday with kids: three plans',
    lede: '<p>Three ways to fill a wet Saturday with two children, aged about six and nine. Each plan is a whole day, from breakfast to bedtime. Pick the one that suits the mood, mark it, and go.</p>',
    scene: S.headerHero,
  },
  how: {
    bg: '#F6F0E0', head: 'How to use this page',
    html: '<p>Each plan runs from about 9 in the morning to about 6 in the evening. They differ in how far you go, how much you spend and how much energy they take. Plan 1 stays home, Plan 2 goes out to free places nearby, and Plan 3 is one big outing. There is no wrong answer: Plans 1 and 2 are easy to change halfway through, and Plan 3 is the one to book ahead.</p>',
  },
  options: [
    {
      tag: 'Plan 1', name: 'The blanket fort day', head: 'Plan 1: The blanket fort day', bg: '#FBEBC2',
      intro: '<p>Stay home, build something big, and turn the living room into a camp.</p>',
      facts: [
        { label: 'Cost', value: 'almost nothing' },
        { label: 'Energy', value: 'low for the grown-ups, high for the kids' },
        { label: 'Bring out', value: 'every blanket, sofa cushions, clothes pegs, two torches' },
      ],
      emblem: S.emblemFort, header: S.headerFort,
      day: mk('p1', [stop('pancakes', '9:00'), stop('fort', '10:00'), stop('picnic', '12:00'), stop('quiet', '13:30'), stop('hunt', '15:00'), stop('film', '17:00')]),
      stops: [
        { time: '9:00', title: 'Pancake breakfast', html: '<p>Let the kids measure and stir. Mess is part of the plan.</p>' },
        { time: '10:00', title: 'Build the fort', html: '<p>Chairs for walls, blankets for the roof, cushions for the floor. Clothes pegs hold the corners. Give it a name and a door sign.</p>' },
        { time: '12:00', title: 'Picnic lunch inside the fort', html: '<p>Sandwiches, fruit and a flask of soup, eaten by torchlight.</p>' },
        { time: '13:30', title: 'Quiet hour', html: '<p>Books or an audiobook in the fort. Grown-ups get a cup of tea.</p>' },
        { time: '15:00', title: 'Indoor treasure hunt', html: '<p>Ten clues on paper, each one leading to the next, with a small prize at the end.</p>' },
        { time: '17:00', title: 'Film in the fort', html: '<p>Popcorn, one film, lights off.</p>' },
      ],
      good: { label: 'Good to know', html: 'this is the plan for a tired week. It can stretch or shrink to fit the day.' },
    },
    {
      tag: 'Plan 2', name: 'Free places nearby', head: 'Plan 2: Free places nearby', bg: '#DCEBE2',
      intro: '<p>Go out between the showers to places that cost nothing and are a short walk or bus ride away.</p>',
      facts: [
        { label: 'Cost', value: 'bus fares and a hot chocolate' },
        { label: 'Energy', value: 'medium' },
        { label: 'Bring', value: 'raincoats, wellies, a spare pair of socks each, a library card' },
      ],
      emblem: S.emblemBoot, header: S.headerWalk,
      day: mk('p2', [stop('puddle', '9:30'), stop('library', '10:00'), stop('cafe', '12:00'), stop('museum', '13:30'), stop('bus', '15:30'), stop('draw', '16:00')]),
      stops: [
        { time: '9:30', title: 'Puddle walk to the library', html: '<p>The long way round, through the park. Count the puddles and jump in the big ones.</p>' },
        { time: '10:00', title: 'The library', html: '<p>Pick three books each. Many libraries run a free Saturday story time or craft table; check yours.</p>' },
        { time: '12:00', title: 'Lunch at a café', html: '<p>Soup and a sandwich, then a hot chocolate to share.</p>' },
        { time: '13:30', title: 'A free museum or gallery', html: '<p>Choose one room and stay there. Find the oldest thing, the strangest thing and the thing you would take home.</p>' },
        { time: '15:30', title: 'Home on the bus', html: '<p>Back for dry socks.</p>' },
        { time: '16:00', title: 'Draw what you saw', html: '<p>Each child draws one thing from the museum and one from the library books.</p>' },
      ],
      good: { label: 'Good to know', html: 'keep each stop short. Two good hours out beat four tired ones.' },
    },
    {
      tag: 'Plan 3', name: 'One big outing', head: 'Plan 3: One big outing', bg: '#D8E7F1',
      intro: '<p>Book one indoor activity that takes energy, and build the day around it.</p>',
      facts: [
        { label: 'Cost', value: 'the most of the three: tickets, lunch out and travel' },
        { label: 'Energy', value: 'high for everyone' },
        { label: 'Bring', value: 'swimming things or grippy socks, a snack bag, the booking on your phone' },
      ],
      emblem: S.emblemSlide, header: S.headerOuting,
      day: mk('p3', [stop('slow', '9:00'), stop('travel', '10:00'), stop('slide', '10:30'), stop('lunch', '12:30'), stop('wind', '14:00'), stop('home', '15:30'), stop('dinner', '17:00')]),
      stops: [
        { time: '9:00', title: 'A slow breakfast', html: '<p>Fuel up; the big part comes later.</p>' },
        { time: '10:00', title: 'Travel', html: '<p>Leave early enough to park or catch the bus without a rush.</p>' },
        { time: '10:30', title: 'The big activity', html: '<p>An indoor pool with slides, a climbing wall, or a trampoline park. Most of them need booking in advance at weekends.</p>' },
        { time: '12:30', title: 'Lunch out', html: '<p>Somewhere near the activity, so there is no second journey.</p>' },
        { time: '14:00', title: 'Wind down', html: '<p>A bookshop, a long café stop, or a walk if the rain stops.</p>' },
        { time: '15:30', title: 'Home', html: '<p>Expect sleepy children in the car.</p>' },
        { time: '17:00', title: 'Early dinner and bath', html: '<p>Everyone will be ready for an early night.</p>' },
      ],
      good: { label: 'Good to know', html: 'book the activity before you tell the kids, in case it is full.' },
    },
  ],
  compare: {
    bg: '#1B2A45', dark: true, head: 'Side by side',
    legend: 'Fuller means more.',
    rows: [
      { label: 'Cost', cells: [
        { svg: S.gauge('g11', 1, 'Cost: almost nothing', 0.05, 0.4), text: 'almost nothing' },
        { svg: S.gauge('g12', 2, 'Cost: bus fares and a hot chocolate', 0.12, 0.47), text: 'bus fares and a hot chocolate' },
        { svg: S.gauge('g13', 3, 'Cost: the most of the three', 0.19, 0.54), text: 'the most of the three' },
      ] },
      { label: 'Energy', cells: [
        { svg: `<div class="gw">${S.gauge('g21', 1, 'Energy for the grown-ups: low', 0.45, 0.8)}<span>grown-ups</span></div><div class="gw">${S.gauge('g22', 3, 'Energy for the kids: high', 0.5, 0.85)}<span>kids</span></div>`, text: 'low for the grown-ups, high for the kids' },
        { svg: S.gauge('g23', 2, 'Energy: medium', 0.55, 0.9), text: 'medium' },
        { svg: S.gauge('g24', 3, 'Energy: high for everyone', 0.6, 0.95), text: 'high for everyone' },
      ] },
    ],
  },
  closing: {
    bg: '#E2EAF0', head: 'The short version',
    html: '<p>Plan 1 costs almost nothing and never leaves the house. Plan 2 goes out to free places and comes home when the energy runs out. Plan 3 is one big booked outing that wears everyone out. Choose by the mood, the weather and the budget.</p>',
  },
  css: '',
};
export default piece;
