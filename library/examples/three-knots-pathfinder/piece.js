// Piece: Three knots worth knowing, as a PATH FINDER (a style variant of 'three-knots': text: 'three-knots').
// Look: the base piece's nautical rope-work plates (navy line art, tan rope with lay lines, the working end in red). The map of
// choices is drawn as rope: one line from "the job" that splits into three, the newest strand red. The branches come only from
// the document: the job each knot is for, and the limits each section states, asked as a check of the reader's case.
import * as S from './scenes.js';
import { fx } from '../../kit/sources.js';

const B = S.B;
// rounding path coordinates to whole numbers keeps the page well under its size limit; at these scales nothing shows
const lean = (f) => () => f().replace(/ d="([^"]*)"/g, (m, d) => ' d="' + d.replace(/(\d+)\.\d+/g, '$1') + '"');
const rabbit = () => B.rabbit().replace('<svg ', '<svg style="width:56%;margin:10px auto 0" ');
const lim = (txt) => `<p><strong>Its limits.</strong> ${txt}</p>`;

const piece = {
  id: 'three-knots-pathfinder',
  style: 'pathfinder',
  text: 'three-knots',
  lookName: 'Rope-work plates',
  board: { art: 7, creativity: 6, motion: 6 },
  title: 'Three knots worth knowing: find yours',
  short: 'Three knots',
  source: 'Made with Visualize Anything from a short how-to on three knots. Your answers are kept on this device only. In every drawing the standing part is tan and the working end is red; the drawings are schematic.',
  fonts: ['Playfair+Display:wght@500;700;800', 'Source+Sans+3:wght@400;600;700'],
  theme: { ink: '#1C3557', accent: '#B8402F', accent2: '#1C3557', paper: '#FFFFFF', desk: '#10253F', plate: '#FFFFFF', heroBg: '#FFFFFF', readBg: '#EAF0F6', closeBg: '#DCE6F0', muted: '#44556B' },
  extraCss: `
h1{letter-spacing:0!important}
.card .pic{background:#EAF0F6}
.cl p{font-family:'Playfair Display',Georgia,serif}
.read .rt p{max-width:34em}
.pair{display:flex;gap:10px}.pair svg{flex:1 1 0;min-width:0}
.card .pic{background:color-mix(in srgb,#E1EAF4 calc(var(--p) * 100%),#FFFFFF)}
@media(max-width:860px){.pair{flex-direction:column}.pair svg{flex:none;width:100%}}
`,
  hero: {
    kicker: 'A knot-board guide', title: 'Three knots worth knowing', sub: 'Find the one for your job',
    html: `<p><em>A short how-to, written from widely published knot guides (Wikipedia, NetKnots), in our own words.</em></p><p>Three knots do a surprising amount of work. One makes a loop that will not slip. One ties a rope to a post. One binds a bundle with the two ends of a single rope. Each has a job it is good at and a job it is not, so this guide tells you both.</p>`,
    scene: B.hero,
  },
  read: [{
    head: 'First, four words', ms: 3600,
    html: `<p>Knot guides use a few small words.</p><ul>
<li><strong>Working end:</strong> ${fx('the end of the rope you are actively moving to make the knot', 'wiki-knot-working-end')}. It is also called the running end.</li>
<li><strong>Standing part:</strong> ${fx('the long, resting section of rope between the knot and the other end', 'wiki-knot-standing-part')}.</li>
<li><strong>Bight:</strong> ${fx('any curved or slack section of rope between the two ends', 'wiki-knot-bight')}.</li>
<li><strong>Loop:</strong> ${fx('a curve that is narrower than a bight', 'wiki-knot-loop')}, with the rope crossing over itself so that it forms a ring.</li></ul>`,
    scene: B.words,
  }],
  finder: { head: 'Find your knot', hint: 'Answer a question or two. The rope draws your path, and the red end is where you have got to.', map: S.map },
  start: 'job',
  nodes: {
    job: {
      type: 'question', label: 'The job', kicker: 'Question 1', head: 'What job must the knot do?', scene: S.jobs,
      answers: [
        { label: 'A fixed loop at the end of a rope', to: 'bowline' },
        { label: 'Tie a rope to a post, a rail or a pole', to: 'clove' },
        { label: 'Bind a bundle with the two ends of a single rope', to: 'square' },
      ],
    },
    // ---------------- 1 bowline ----------------
    bowline: {
      type: 'answer', label: 'Bowline', kicker: 'The knot for a fixed loop', head: '1. The bowline', scene: () => B.bowlineSteps() + rabbit(),
      html: `<p><strong>What it is for.</strong> The bowline ${fx('makes a fixed loop at the end of a rope', 'wiki-bowline-loop,wiki-bowline-untie')}. The loop will not tighten or slip along the rope. It is easy to tie, and it is easy to untie even after it has carried a heavy load.</p><p><strong>How to tie it.</strong> There is an old rhyme for it. Picture a rabbit, a hole and a tree. ${fx('The rabbit comes out of the hole, goes round the tree and goes back down the hole.', 'netknots-bowline-rabbit,netknots-bowline-tree')}</p>
<ol><li>Lay the rope across your hand with the working end hanging down, and make a small loop in the standing part. This loop is the rabbit’s hole.</li><li>Pass the working end up through the loop from underneath. The rabbit comes out of the hole.</li><li>Take the working end around behind the standing part. That standing part is the tree.</li><li>Bring the working end back down through the small loop, the same way it came up. The rabbit goes back down the hole.</li><li>Hold the standing part in one hand and pull the working end with the other until the knot is snug.</li></ol><p><strong>Its limits.</strong> The bowline can work loose when it is not under load, or when the load comes and goes. It can slip if it is pulled from the side. Because it unties so easily, it should not be trusted where a failure could kill someone, such as mountain climbing. A rope with a bowline keeps only about two-thirds of its strength.</p>`,
      next: { label: 'Check my case against its limits', to: 'bowline-check' },
    },
    'bowline-check': {
      type: 'question', label: 'Your case', kicker: 'Question 2', head: 'Does your case meet a limit of the bowline?', scene: S.checkPic('bLife', 'bLoose', 'Two limits of the bowline: a climber hanging in a loop, and a loop that is slack, loaded and unloaded, or pulled from the side.'),
      answers: [
        { label: 'Someone’s life could depend on the knot', to: 'b-life', tone: 'limit' },
        { label: 'It will sit slack, or the load will come and go, or pull from the side', to: 'b-loose', tone: 'limit' },
        { label: 'None of these', to: 'b-ok' },
      ],
    },
    'b-life': {
      type: 'verdict', tone: 'limit', label: 'Not for a life', kicker: 'A limit of the bowline', head: 'Not where a failure could kill someone', scene: S.limitPic('bLife', 'A climber hanging in a bowline on a cliff, crossed out.'),
      html: lim(`Because it unties so easily, it ${fx('should not be trusted where a failure could kill someone, such as mountain climbing', 'netknots-bowline-life')}. A rope with a bowline keeps only about two-thirds of its strength.`),
    },
    'b-loose': {
      type: 'verdict', tone: 'limit', label: 'Can work loose', kicker: 'A limit of the bowline', head: 'It can work loose, or slip', scene: S.limitPic('bLoose', 'A bowline with arrows showing the load coming and going, and a side pull on the loop, crossed out.'),
      html: lim(`The bowline ${fx('can work loose when it is not under load, or when the load comes and goes', 'wiki-bowline-loosen')}. It can slip if it is pulled from the side.`),
    },
    'b-ok': {
      type: 'verdict', tone: 'ok', label: 'Check the knot', kicker: 'None of these checks apply: keep the limits above in mind', head: 'How to check the bowline', scene: B.bowlineCheck,
      html: `<p><strong>How to check it.</strong> ${fx('Pull the standing part firmly. The knot should tighten into a neat bundle, and the big loop should keep its size.', 'wiki-bowline-tighten')}</p>`,
    },
    // ---------------- 2 clove hitch ----------------
    clove: {
      type: 'answer', label: 'Clove hitch', kicker: 'The knot for a post', head: '2. The clove hitch', scene: B.cloveSteps,
      html: `<p><strong>What it is for.</strong> The clove hitch ${fx('fastens a rope to a post, a rail or a pole', 'wiki-clove-use')}. It is quick to tie, and its great strength is that you can adjust it. Feed rope through it from either side and the knot loosens, so you can slide it to a new spot and tighten it again.</p><p><strong>How to tie it.</strong></p>
<ol><li>${fx('Pass the working end of the rope around the post, and bring it back across the standing part so that the two lengths cross in an X.', 'wiki-clove-tie')}</li><li>Take the working end around the post a second time.</li><li>Tuck the working end under the place where the two turns cross.</li><li>Pull both ends to tighten the knot against the post.</li></ol><p><strong>Its limits.</strong> The clove hitch is not particularly secure on its own. It can spill, or come undone, if the standing part is pulled hard in the wrong direction. It can slip with some kinds of cord, and it is unreliable on a square or rectangular post.</p>`,
      next: { label: 'Check my case against its limits', to: 'clove-check' },
    },
    'clove-check': {
      type: 'question', label: 'Your case', kicker: 'Question 2', head: 'Does your case meet a limit of the clove hitch?', scene: S.checkPic('cSpill', 'cSquare', 'Two limits of the clove hitch: the standing part pulled hard the wrong way so the turns spill, and a square post.'),
      answers: [
        { label: 'The standing part could be pulled hard in the wrong direction', to: 'c-spill', tone: 'limit' },
        { label: 'The post is square or rectangular', to: 'c-square', tone: 'limit' },
        { label: 'None of these', to: 'c-ok' },
      ],
    },
    'c-spill': {
      type: 'verdict', tone: 'limit', label: 'Can spill', kicker: 'A limit of the clove hitch', head: 'It can spill, or come undone', scene: S.limitPic('cSpill', 'A clove hitch on a post with the standing part pulled hard the wrong way, its turns spilling off, crossed out.'),
      html: lim(`The clove hitch ${fx('is not particularly secure on its own', 'wiki-clove-secure')}. It can spill, or come undone, if the standing part is pulled hard in the wrong direction.`),
    },
    'c-square': {
      type: 'verdict', tone: 'limit', label: 'Square post', kicker: 'A limit of the clove hitch', head: 'Unreliable on a square post', scene: S.limitPic('cSquare', 'A rope round a round post (right) and round a square post (wrong), seen from above.'),
      html: lim(`It can slip with some kinds of cord, and it ${fx('is unreliable on a square or rectangular post', 'wiki-clove-square-post')}.`),
    },
    'c-ok': {
      type: 'verdict', tone: 'ok', label: 'Check the knot', kicker: 'None of these checks apply: keep the limits above in mind', head: 'How to check the clove hitch', scene: B.cloveCheck,
      html: `<p><strong>How to check it.</strong> You should see two neat turns side by side on the post. Pull on the standing part. The knot should grip the post and not slide.</p>`,
    },
    // ---------------- 3 square knot ----------------
    square: {
      type: 'answer', label: 'Square knot', kicker: 'The knot for a bundle', head: '3. The square (reef) knot', scene: B.squareSteps,
      html: `<p><strong>What it is for.</strong> The square knot, also called the reef knot, ${fx('joins the two ends of a single rope to bind something', 'wiki-reef-use,wiki-reef-bundle')}. Think of a bundle, a roll or a parcel. It lies flat, which is why it is also used for bandages.</p><p><strong>How to tie it.</strong> ${fx('The rhyme is “right over left; left over right.”', 'wiki-reef-rhyme')}</p>
<ol><li>Hold one end in each hand. Cross the right end over the left and tuck it under.</li><li>Now cross the left end over the right and tuck it under.</li><li>Pull both ends, and both standing parts, until the knot is snug.</li></ol><p><strong>Its limits.</strong> Do not use the square knot to join two ropes that will carry a load. It can capsize, or spill, when one of the free ends is pulled outward, especially when the two ropes are different thicknesses. Use a sheet bend for that job. A square knot is also not suitable for supporting weight.</p>`,
      next: { label: 'Check my case against its limits', to: 'square-check' },
    },
    'square-check': {
      type: 'question', label: 'Your case', kicker: 'Question 2', head: 'Does your case meet a limit of the square knot?', scene: S.checkPic('sJoin', 'sWeight', 'Two limits of the square knot: joining two loaded ropes, and holding up a weight.'),
      answers: [
        { label: 'I want to join two ropes that will carry a load', to: 's-join', tone: 'limit' },
        { label: 'The knot has to support weight', to: 's-weight', tone: 'limit' },
        { label: 'None of these', to: 's-ok' },
      ],
    },
    's-join': {
      type: 'verdict', tone: 'limit', label: 'Not for joining', kicker: 'A limit of the square knot', head: 'Not for joining two loaded ropes', scene: S.limitPic('sJoin', 'Two ropes of different thicknesses joined by a square knot under load, the knot capsizing, crossed out.'),
      html: lim(`Do not use the square knot to join two ropes that will carry a load. ${fx('It can capsize, or spill, when one of the free ends is pulled outward', 'wiki-reef-capsize')}, especially when the two ropes are different thicknesses. ${fx('Use a sheet bend for that job.', 'wiki-reef-sheetbend')}`),
    },
    's-weight': {
      type: 'verdict', tone: 'limit', label: 'Not for weight', kicker: 'A limit of the square knot', head: 'Not for supporting weight', scene: S.limitPic('sWeight', 'A weight hanging from a square knot under a beam, crossed out.'),
      html: lim(`A square knot is also ${fx('not suitable for supporting weight', 'wiki-reef-weight')}.`),
    },
    's-ok': {
      type: 'verdict', tone: 'ok', label: 'Check the knot', kicker: 'None of these checks apply: keep the limits above in mind', head: 'How to check the square knot', scene: B.squareCheck,
      html: `<p><strong>How to check it.</strong> The knot should lie flat and look symmetrical. Both ends should come out on the same side, both at the top or both at the bottom. If they come out on opposite sides, you have tied ${fx('a thief knot', 'wiki-reef-thief')}. If the two halves twist the same way, you have tied a granny knot. Both are weak, so untie and start again.</p>`,
    },
  },
  closing: { head: 'The short version', html: `<p>Use a bowline for a loop that won’t slip, a clove hitch to tie a rope to a round post, and a square knot to bind a bundle. Never trust the bowline or the clove hitch with a life, and never use the square knot to join two ropes under load.</p>` },
};
piece.hero.scene = lean(piece.hero.scene);
piece.read.forEach((r) => { r.scene = lean(r.scene); });
piece.finder.map = lean(piece.finder.map);
Object.values(piece.nodes).forEach((n) => { n.scene = lean(n.scene); });
export default piece;
