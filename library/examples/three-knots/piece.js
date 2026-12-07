// Piece: Three knots worth knowing, as a PAMPHLET. Look: nautical rope-work plates (navy line art, tan rope with lay lines,
// white and pale blue-grey plates, a compass rose and a rope border). The one device: ONE ROPE WITH ITS WORKING END IN RED,
// followed through every step diagram. Pictures: ./scenes.js (rope engine ./rope.js).
import * as S from './scenes.js';
import { fx } from '../../kit/sources.js';

const PLATE = '#EAF0F6';
export default {
  id: 'three-knots',
  style: 'pamphlet',
  lookName: 'Rope-work plates',
  board: { art: 7, creativity: 6, motion: 7 },
  title: 'Three knots worth knowing',
  source: 'Made with Visualize Anything from a short how-to on three knots. In every drawing the standing part is tan and the working end is red; the drawings are schematic.',
  fonts: ['Playfair+Display:wght@500;700;800', 'Source+Sans+3:wght@400;600;700'],
  theme: { desk: '#10253F', paper: '#FFFFFF', ink: '#1C3557', accent: '#1C3557', accent2: '#B8402F', muted: '#44556B', rule: '#1C3557',
    headFont: "'Playfair Display', Georgia, serif", bodyFont: "'Source Sans 3', 'Helvetica Neue', Arial, sans-serif", bodySize: '14.5px', phoneSize: '16.5px', headCase: 'none', printZoom: 0.52 },
  extraCss: `
.sheet{background:var(--paper)!important;hyphens:none!important}.sheet *{hyphens:none!important}.sheet:after{opacity:.35}
h1{font-weight:800!important;letter-spacing:0!important;line-height:1!important;text-transform:none!important}
.kicker{font:600 17px 'Source Sans 3',sans-serif!important;text-transform:uppercase;letter-spacing:.16em;color:var(--accent2)!important}
.sub{color:var(--accent)!important;letter-spacing:.1em!important}
.blk h2{font-size:25px!important;letter-spacing:0!important;text-transform:none!important}
.num{background:var(--ink)!important;color:#fff!important;font-family:'Source Sans 3',sans-serif!important}
.pic{border:2px solid var(--ink)!important;border-radius:8px!important;background:${PLATE}}
.pic.bare{border:0!important;background:none}
.lede em{color:var(--muted)}
.blk strong{color:var(--ink)}
.blk ul{margin:0 0 .55em;padding-left:1.2em}.blk li{margin:0 0 .45em}.blk li::marker{color:var(--accent2)}
.row.words .blk ul{padding-left:1.1em}
.row.knot{padding-top:12px;border-top:4px double var(--ink)}
.row.knot .txt h2{font-size:30px!important}
.callout.limits{border:3px solid var(--accent2);background:#FBF1EE;color:var(--ink)}
.callout.limits p{font:400 var(--fs)/1.42 'Source Sans 3',sans-serif;font-style:normal}
.callout.limits strong{color:var(--accent2)}
.callout.ink p{font:600 calc(var(--fs) + 2px)/1.35 'Playfair Display',Georgia,serif}
.pic svg.sp{display:none}
.rabbitfig{width:50%;align-self:center}
@media print{.row{margin-bottom:10px!important}.row.knot{padding-top:8px}.sheet{padding-bottom:8px!important}}
@media (max-width:720px){.row.knot{border-top-width:3px}.pic svg.sd{display:none}.pic svg.sp{display:block}.rabbitfig{width:100%}}
`,
  rows: [
    { cls: 'masthead', cols: [
      { span: 3, blocks: [{ kind: 'title', kicker: 'A knot-board guide', title: 'Three knots worth knowing', sub: 'A loop, a post, a bundle',
        html: `<p><em>A short how-to, written from widely published knot guides (Wikipedia, NetKnots), in our own words.</em></p><p>Three knots do a surprising amount of work. One makes a loop that will not slip. One ties a rope to a post. One binds a bundle with the two ends of a single rope. Each has a job it is good at and a job it is not, so this guide tells you both.</p>` }] },
      { span: 3, blocks: [{ kind: 'pic', scene: S.hero, label: 'The three knots on a knot-board', frame: 'none', ms: 3600 }] },
    ] },
    { cls: 'words plates', cols: [
      { span: 2, blocks: [{ kind: 'text', head: 'First, four words', html: `<p>Knot guides use a few small words.</p><ul>
<li><strong>Working end:</strong> ${fx('the end of the rope you are actively moving to make the knot', 'wiki-knot-working-end')}. It is also called the running end.</li>
<li><strong>Standing part:</strong> ${fx('the long, resting section of rope between the knot and the other end', 'wiki-knot-standing-part')}.</li>
<li><strong>Bight:</strong> ${fx('any curved or slack section of rope between the two ends', 'wiki-knot-bight')}.</li>
<li><strong>Loop:</strong> ${fx('a curve that is narrower than a bight', 'wiki-knot-loop')}, with the rope crossing over itself so that it forms a ring.</li></ul>` }] },
      { span: 4, blocks: [{ kind: 'pic', scene: S.words, label: 'One rope with four parts named', frame: PLATE, ms: 3800 }] },
    ] },
    // ---- 1 bowline ----
    { cls: 'knot', cols: [
      { span: 2, blocks: [
        { kind: 'text', num: 1, head: 'The bowline', html: `<p><strong>What it is for.</strong> The bowline ${fx('makes a fixed loop at the end of a rope', 'wiki-bowline-loop,wiki-bowline-untie')}. The loop will not tighten or slip along the rope. It is easy to tie, and it is easy to untie even after it has carried a heavy load.</p><p><strong>How to tie it.</strong> There is an old rhyme for it. Picture a rabbit, a hole and a tree. ${fx('The rabbit comes out of the hole, goes round the tree and goes back down the hole.', 'netknots-bowline-rabbit,netknots-bowline-tree')}</p>
<ol><li>Lay the rope across your hand with the working end hanging down, and make a small loop in the standing part. This loop is the rabbit’s hole.</li><li>Pass the working end up through the loop from underneath. The rabbit comes out of the hole.</li><li>Take the working end around behind the standing part. That standing part is the tree.</li><li>Bring the working end back down through the small loop, the same way it came up. The rabbit goes back down the hole.</li><li>Hold the standing part in one hand and pull the working end with the other until the knot is snug.</li></ol>` },
      ] },
      { span: 4, blocks: [{ kind: 'pic', scene: S.bowlineSteps, label: 'Bowline: five steps, one drawing each', frame: PLATE, ms: 5600 },
        { kind: 'pic', scene: S.rabbit, label: 'The rabbit, the hole and the tree', frame: PLATE, ms: 3000, cls: 'rabbitfig' }] },
    ] },
    { cls: 'knot2 plates', cols: [
      { span: 2, blocks: [{ kind: 'pic', scene: S.bowlineFinished, label: 'The finished bowline', frame: PLATE, ms: 3600 }] },
      { span: 2, blocks: [
        { kind: 'text', html: `<p><strong>How to check it.</strong> ${fx('Pull the standing part firmly. The knot should tighten into a neat bundle, and the big loop should keep its size.', 'wiki-bowline-tighten')}</p>` },
        { kind: 'pic', scene: S.bowlineCheck, label: 'Checking the bowline', frame: PLATE, ms: 3400 },
      ] },
      { span: 2, blocks: [{ kind: 'callout', cls: 'limits', tone: 'paper', html: `<p><strong>Its limits.</strong> The bowline ${fx('can work loose when it is not under load, or when the load comes and goes', 'wiki-bowline-loosen')}. It can slip if it is pulled from the side.</p><p>Because it unties so easily, it ${fx('should not be trusted where a failure could kill someone, such as mountain climbing', 'netknots-bowline-life')}. A rope with a bowline keeps only ${fx('about two-thirds of its strength', 'wiki-bowline-strength')}.</p>` }] },
    ] },
    // ---- 2 clove hitch ----
    { cls: 'knot', cols: [
      { span: 2, blocks: [{ kind: 'text', num: 2, head: 'The clove hitch', html: `<p><strong>What it is for.</strong> The clove hitch ${fx('fastens a rope to a post, a rail or a pole', 'wiki-clove-use')}. It is quick to tie, and its great strength is that you can adjust it. ${fx('Feed rope through it from either side and the knot loosens', 'wiki-clove-adjust')}, so you can slide it to a new spot and tighten it again.</p><p><strong>How to tie it.</strong></p>
<ol><li>${fx('Pass the working end of the rope around the post, and bring it back across the standing part so that the two lengths cross in an X.', 'wiki-clove-tie')}</li><li>Take the working end around the post a second time.</li><li>Tuck the working end under the place where the two turns cross.</li><li>Pull both ends to tighten the knot against the post.</li></ol>` }] },
      { span: 4, blocks: [{ kind: 'pic', scene: S.cloveSteps, label: 'Clove hitch: four steps, one drawing each', frame: PLATE, ms: 5000 }] },
    ] },
    { cls: 'knot2 plates', cols: [
      { span: 2, blocks: [{ kind: 'pic', scene: S.cloveFinished, label: 'The finished clove hitch', frame: PLATE, ms: 3600 }] },
      { span: 2, blocks: [
        { kind: 'text', html: `<p><strong>How to check it.</strong> You should see two neat turns side by side on the post. Pull on the standing part. The knot should grip the post and not slide.</p>` },
        { kind: 'pic', scene: S.cloveCheck, label: 'Checking the clove hitch', frame: PLATE, ms: 3400 },
      ] },
      { span: 2, blocks: [{ kind: 'callout', cls: 'limits', tone: 'paper', html: `<p><strong>Its limits.</strong> The clove hitch ${fx('is not particularly secure on its own', 'wiki-clove-secure')}. It can spill, or come undone, if the standing part is pulled hard in the wrong direction.</p><p>It can slip with some kinds of cord, and it is unreliable on a square or rectangular post.</p>` }] },
    ] },
    // ---- 3 square knot ----
    { cls: 'knot', cols: [
      { span: 2, blocks: [{ kind: 'text', num: 3, head: 'The square (reef) knot', html: `<p><strong>What it is for.</strong> The square knot, also called the reef knot, ${fx('joins the two ends of a single rope to bind something', 'wiki-reef-use,wiki-reef-bundle')}. Think of a bundle, a roll or a parcel. It lies flat, which is why it is also used for bandages.</p><p><strong>How to tie it.</strong> ${fx('The rhyme is “right over left; left over right.”', 'wiki-reef-rhyme')}</p>
<ol><li>Hold one end in each hand. Cross the right end over the left and tuck it under.</li><li>Now cross the left end over the right and tuck it under.</li><li>Pull both ends, and both standing parts, until the knot is snug.</li></ol>` }] },
      { span: 4, blocks: [{ kind: 'pic', scene: S.squareSteps, label: 'Square knot: three steps, one drawing each', frame: PLATE, ms: 4600 }] },
    ] },
    { cls: 'knot2 plates', cols: [
      { span: 2, blocks: [{ kind: 'pic', scene: S.squareFinished, label: 'The finished square knot', frame: PLATE, ms: 3600 }] },
      { span: 2, blocks: [
        { kind: 'text', html: `<p><strong>How to check it.</strong> The knot should lie flat and look symmetrical. Both ends should come out on the same side, both at the top or both at the bottom. If they come out on opposite sides, you have tied ${fx('a thief knot', 'wiki-reef-thief')}. If the two halves twist the same way, you have tied ${fx('a granny knot', 'wiki-reef-granny')}. Both are weak, so untie and start again.</p>` },
        { kind: 'pic', scene: S.squareCheck, label: 'Checking the square knot', frame: PLATE, ms: 4000 },
      ] },
      { span: 2, blocks: [{ kind: 'callout', cls: 'limits', tone: 'paper', html: `<p><strong>Its limits.</strong> Do not use the square knot to join two ropes that will carry a load. ${fx('It can capsize, or spill, when one of the free ends is pulled outward', 'wiki-reef-capsize')}, especially when the two ropes are different thicknesses.</p><p>${fx('Use a sheet bend for that job.', 'wiki-reef-sheetbend')} A square knot is also ${fx('not suitable for supporting weight', 'wiki-reef-weight')}.</p>` }] },
    ] },
    { cls: 'short', cols: [{ span: 6, blocks: [{ kind: 'callout', tone: 'ink', head: 'The short version', html: `<p>Use a bowline for a loop that won’t slip, a clove hitch to tie a rope to a round post, and a square knot to bind a bundle. Never trust the bowline or the clove hitch with a life, and never use the square knot to join two ropes under load.</p>` }] }] },
  ],
};
