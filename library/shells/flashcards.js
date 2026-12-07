// Page style: FLASHCARDS. Read the explanatory parts first (short blocks, each with its picture), then a deck of cards that
// turn over: the front is a drawn picture and a prompt, the back the term, the document's own sentences and a picture that
// BUILDS as the card turns. The reader marks "I knew it" or "Not yet" (saved on the device), sees how many they know,
// can shuffle, can show only the ones they don't know yet, and can reset. Nothing here is specific to one text.
//
// Piece format (piece.js default export):
//   { id, style: 'flashcards', text?: '<base text id>', lookName, board: {art, creativity, motion}, title, short, source,
//     fonts: ['Family:ital,wght@…'],                       // Google Fonts family strings
//     theme: { head, body, deep, deepInk, deepSoft, pale, paleInk, accent, page, strongOnDeep, strongOnPale },   // all optional (cyanotype defaults)
//     css: '…piece-specific CSS (ambient loops)',
//     hero: { kicker, title, note?: html (the italic line under the title), lede: html, scene, bg?, dark? },
//     read: { label?: 'Read first', blocks: [ { head, html, scene, bg, dark?: bool } ] },
//     deck: { label?: 'The cards', head: html, intro?: html },
//     cards: [ { term: 'Name on the back', prompt: 'Question on the front', hint?: 'small line under the prompt',
//                html: '<p>the document\'s sentences</p>', front: () => svg, back: () => svg } ],
//     closing?: { head, html, scene, bg, dark? } }
// Every card's front and back are both in the markup; with scripts off every card shows both sides stacked, every picture
// finished (--p:1). With scripts: one card at a time; tap the card, Space/Enter or "Turn over" turns it (a 3D turn, then the
// back's picture builds over ~2 s); ← → move between cards; swipe on a phone. "I knew it" is a [data-mark] button
// (aria-pressed, saved with VAState), "Not yet" clears it and moves on; Shuffle / In order; "Only the ones I don't know yet";
// Reset ([data-reset]). VA.register makes each card a beat: go(i) shows card i turned over and starts its back's build.
import { esc } from '../kit/hand.js';
import { credit } from '../kit/page.js';
import { sceneCss } from '../kit/scene.js';
import { playCss, playJs } from '../kit/play.js';
import { stateCss, stateJs } from '../kit/state.js';
import { boardChip } from '../kit/page.js';
import { addSources, loadSources } from '../kit/sources.js';

export default async function flashcards(piece) {
  const th = { head: "'Cormorant Garamond',Georgia,serif", body: "'Lora',Georgia,serif", deep: '#1F4E8C', deepInk: '#F4F9FF', deepSoft: '#CFE3F5', pale: '#CFE3F5', paleInk: '#16365F', accent: '#F3D27A', page: '#0B2547', strongOnDeep: '#F3D27A', strongOnPale: '#1F4E8C', ...(piece.theme || {}) };
  const fontsUrl = 'https://fonts.googleapis.com/css2?' + (piece.fonts || []).map((f) => 'family=' + f).join('&') + '&display=swap';
  const hero = piece.hero, N = piece.cards.length;
  const cfg = { key: 'va-flashcards:' + piece.id, n: N };
  const dark = (bg) => bg === th.deep || bg === th.page;

  const stamp = '<svg class="stamp" viewBox="0 0 64 64" aria-hidden="true"><circle class="sr" cx="32" cy="32" r="27" pathLength="1"/><path class="sc" pathLength="1" d="M18 33 L28 43 L46 21"/></svg>';
  const cardsHtml = piece.cards.map((c, i) => `<article class="fcard" data-i="${i}" aria-label="Card ${i + 1} of ${N}"><div class="flip">
    <div class="face front"><div class="fpic scene pic" style="--p:1">${c.front()}</div><div class="ftxt"><p class="tag">Card ${i + 1} of ${N}</p><p class="q">${c.prompt}</p>${c.hint ? `<p class="hint">${c.hint}</p>` : ''}</div></div>
    <div class="face back"><div class="fpic scene pic" style="--p:1">${c.back()}</div><div class="ftxt"><p class="tag">The answer</p><h3 class="term">${c.term}</h3><div class="ans">${c.html}</div></div></div>${stamp}</div></article>`).join('');

  const readHtml = piece.read.blocks.map((b, k) => {
    const d = b.dark !== undefined ? b.dark : dark(b.bg);
    return `<section class="rb${d ? ' dk' : ''}" style="--bg:${b.bg}"><div class="wrap rb-in${k % 2 ? ' flipped' : ''}"><div class="rb-txt"><h2>${b.head}</h2><div class="rb-body">${b.html}</div></div><div class="scene pic rb-pic" style="--p:1">${b.scene()}</div></div></section>`;
  }).join('');
  const readLabel = `<div class="rlabel" style="--bg:${piece.read.blocks[0].bg}"><div class="wrap"><p class="phase">${esc(piece.read.label || 'Read first')}</p></div></div>`;

  const dk = piece.deck, pips = Array.from({ length: N }, () => '<i class="pip"></i>').join('');
  const controls = `<div class="tools js-only"><p class="pos" id="pos" aria-live="polite">Card 1 of ${N}</p>
      <div class="tl"><button type="button" class="tbtn" data-shuffle>Shuffle</button><button type="button" class="tbtn" data-order hidden>In order</button>
      <button type="button" class="tbtn sw" role="switch" aria-checked="false" data-only><i class="knob" aria-hidden="true"></i>Only the ones I don’t know yet</button></div></div>`;
  const actions = `<div class="acts js-only"><button type="button" class="abtn nav" data-prev aria-label="Previous card">←<span class="lb"> Back</span></button>
      <button type="button" class="abtn turn" data-turn>Turn over</button>
      <button type="button" class="abtn not" data-notyet>Not yet</button>
      <button type="button" class="abtn knew" data-mark aria-pressed="false">I knew it</button>
      <button type="button" class="abtn nav" data-next aria-label="Next card"><span class="lb">Next </span>→</button></div>
    <p class="keys js-only">Tap the card, or press Space, to turn it over. ← → move between cards.</p>`;
  const deckHtml = `<section class="deck" id="deck"><div class="wrap"><p class="phase">${esc(dk.label || 'The cards')}</p><h2>${dk.head}</h2>${dk.intro ? `<div class="dintro">${dk.intro}</div>` : ''}
    ${controls}<div class="done" id="done" hidden><h3>You know them all.</h3><p>Every card is marked as known.</p><div class="acts"><button type="button" class="abtn" data-showall>Show every card</button><button type="button" class="abtn" data-reset>Start again</button></div></div>
    <div class="fcards">${cardsHtml}</div>${actions}<p class="nosave" id="nosave" hidden>Your marks aren’t saved here (this browser won’t keep them).</p></div></section>`;

  const cl = piece.closing;
  const closeHtml = cl ? `<section class="rb close${cl.dark ?? dark(cl.bg) ? ' dk' : ''}" style="--bg:${cl.bg}"><div class="wrap rb-in"><div class="rb-txt"><h2>${cl.head}</h2><div class="rb-body">${cl.html}</div></div><div class="scene pic rb-pic" style="--p:1">${cl.scene()}</div></div></section>` : '';
  const footer = `<footer style="--bg:${th.deep}"><div class="wrap">${boardChip(piece.board, 'Flashcards', piece.lookName)}${credit(piece.source)}</div></footer>`;
  const bar = `<div class="bar" role="region" aria-label="What you know"><div class="bar-in"><span class="bt">${esc(piece.short || piece.title)}</span><span class="bc">Known <b id="kn">0</b> of ${N}</span><span class="pips" aria-hidden="true">${pips}</span><button type="button" class="reset" data-reset>Reset</button></div></div>`;
  const hbg = hero.bg || th.deep;

  const css = `
:root{--head:${th.head};--body:${th.body};--deep:${th.deep};--deepInk:${th.deepInk};--soft:${th.deepSoft};--pale:${th.pale};--paleInk:${th.paleInk};--acc:${th.accent};--page:${th.page}}
*{box-sizing:border-box}html{scroll-behavior:auto}
body{margin:0;background:${th.page};color:var(--paleInk);font:19px/1.6 var(--body);-webkit-text-size-adjust:100%}
.wrap{max-width:1280px;margin:0 auto;padding:0 clamp(16px,3vw,40px)}
h1,h2,h3{font-family:var(--head);margin:0;line-height:1.05}
p{margin:0 0 .75em}
.hero{background:${hbg};color:${dark(hbg) ? 'var(--deepInk)' : 'var(--paleInk)'};padding:clamp(30px,5vw,70px) 0 clamp(26px,4vw,56px)}
.hero-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:clamp(18px,3vw,48px);align-items:center}
.kicker{font:italic 600 clamp(18px,2vw,24px) var(--head);letter-spacing:.04em;margin:0 0 10px;color:var(--soft)}
.hero h1{font-size:clamp(44px,7vw,100px);font-weight:600;letter-spacing:-.01em}
.hero .note{font-style:italic;font-size:clamp(16px,1.5vw,19px);opacity:.85;margin:14px 0 18px;max-width:30em}
.lede{font-size:clamp(18px,1.6vw,21px);max-width:34em}
.cue{display:inline-flex;align-items:center;min-height:48px;margin-top:10px;padding:0 20px;border:2px solid currentColor;border-radius:4px;font:600 17px var(--body);color:inherit;text-decoration:none}
.cue:hover,.cue:focus-visible{background:rgba(244,249,255,.16)}
.pic svg{display:block;width:100%;height:auto}
.rlabel,.deck .phase{background:var(--bg)}
.rlabel{padding:34px 0 0}
.phase{font:700 clamp(13px,1.3vw,15px) var(--body);letter-spacing:.16em;text-transform:uppercase;display:inline-block;margin:0 0 16px;padding:7px 15px;border-radius:99px;border:2px solid currentColor}
.rlabel .phase{color:var(--deep)}
.rb{background:var(--bg);color:var(--paleInk);padding:clamp(22px,3.4vw,50px) 0 clamp(26px,4vw,60px)}
.rb.dk{color:var(--deepInk)}
.rb-in{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(18px,3.4vw,54px);align-items:center}
.rb-in.flipped .rb-txt{order:2}
.rb h2{font-size:clamp(32px,4.2vw,56px);font-weight:700;font-style:italic;margin-bottom:.4em;color:var(--deep)}
.rb.dk h2{color:var(--deepInk)}
.rb-body{font-size:clamp(18px,1.55vw,21px);max-width:34em}
.rb-body strong{color:${th.strongOnPale}}.rb.dk .rb-body strong{color:${th.strongOnDeep}}
.rb .fx{border-bottom-color:currentColor}
.deck{background:var(--page);color:var(--deepInk);padding:clamp(34px,5vw,70px) 0 clamp(34px,5vw,64px)}
.deck .phase{color:var(--soft);background:none}
.deck h2{font-size:clamp(32px,4.2vw,56px);font-weight:700;font-style:italic;margin-bottom:.35em}
.dintro{font-size:clamp(17px,1.5vw,20px);max-width:36em;margin-bottom:18px}
.fcard{display:block;margin:0 auto 34px;max-width:1120px}
.face{position:relative;background:var(--fbg);color:var(--fink);display:grid;grid-template-columns:minmax(0,1.14fr) minmax(0,.86fr);align-items:center;gap:clamp(8px,2vw,26px);padding:clamp(10px,1.6vw,20px) clamp(10px,1.6vw,24px) clamp(10px,1.6vw,20px) clamp(10px,1.6vw,20px);border-radius:6px;box-shadow:0 0 0 6px var(--fbg),0 0 0 8px var(--fline)}
.front{--fbg:var(--deep);--fink:var(--deepInk);--fline:var(--soft)}
.back{--fbg:var(--pale);--fink:var(--paleInk);--fline:var(--deep);margin-top:22px}
.fcard{margin-bottom:46px}
.fpic{min-width:0}
.ftxt{padding:clamp(6px,1.4vw,18px) clamp(6px,1.4vw,22px) clamp(6px,1.4vw,18px) 0;min-width:0}
.tag{font:700 12px var(--body);letter-spacing:.18em;text-transform:uppercase;opacity:.75;margin:0 0 14px}
.q{font:italic 600 clamp(30px,3.7vw,50px)/1.08 var(--head);margin:0 0 16px}
.hint{font-size:16px;opacity:.82;margin:0}
.term{font:italic 700 clamp(34px,4.3vw,58px)/1 var(--head);color:var(--deep);margin:0 0 .35em;padding-right:64px}
.ans{font-size:clamp(17px,1.6vw,21px);line-height:1.5}
.ans p{margin:0 0 .6em}.ans p:last-child{margin-bottom:0}
.ans strong{color:${th.strongOnPale}}
.ans .fx,.q .fx{border-bottom-color:currentColor}
.stamp{display:none}
.deck .done{background:var(--deep);border:2px solid var(--soft);border-radius:6px;padding:26px;margin:0 auto 22px;max-width:760px;text-align:center}
.deck .done h3{font-size:42px;font-style:italic;margin-bottom:8px}
.nosave{margin:12px 0 0;text-align:center;font:600 14px var(--body);color:#FFD1B8}
/* with scripts only */
.js-only,.bar{display:none}
.js .js-only{display:flex}.js p.js-only{display:block}
.js .bar{display:block;position:sticky;top:0;z-index:30;background:rgba(11,37,71,.96);backdrop-filter:blur(8px);border-bottom:2px solid var(--soft);color:var(--deepInk)}
.bar-in{max-width:1280px;margin:0 auto;padding:4px clamp(16px,3vw,40px);display:flex;align-items:center;gap:14px;min-height:54px}
.bt{font:italic 700 20px var(--head);flex:0 1 auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bc{font:600 15px var(--body);white-space:nowrap;margin-left:auto}.bc b{color:var(--acc);font-size:19px}
.pips{display:flex;gap:6px;align-items:center}
.pip{display:block;width:13px;height:13px;border-radius:50%;border:2px solid var(--soft);background:transparent;transition:background .35s,transform .35s}
.pip.on{background:var(--acc);border-color:var(--acc)}.pip.now{transform:scale(1.35);box-shadow:0 0 0 3px rgba(207,227,245,.35)}
.reset,.tbtn,.abtn{font:600 16px var(--body);min-height:48px;padding:0 18px;border-radius:4px;border:2px solid var(--soft);background:transparent;color:var(--deepInk);cursor:pointer}
.reset{min-height:44px;padding:0 14px;font-size:15px}
.reset:hover,.tbtn:hover,.abtn:hover{background:rgba(207,227,245,.18)}
button:focus-visible,.cue:focus-visible{outline:4px solid #7FB2FF;outline-offset:3px}
.tools{align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;max-width:1120px;margin:0 auto 18px}
.pos{margin:0;font:700 15px var(--body);letter-spacing:.12em;text-transform:uppercase;color:var(--soft)}
.tl{display:flex;gap:10px;flex-wrap:wrap}
.tbtn{min-height:44px}
.sw{display:inline-flex;align-items:center;gap:10px}
.knob{display:inline-block;width:38px;height:22px;border-radius:99px;border:2px solid var(--soft);position:relative;flex:0 0 auto}
.knob:after{content:'';position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:var(--soft);transition:transform .25s,background .25s}
.sw[aria-checked=true] .knob{background:rgba(243,210,122,.25);border-color:var(--acc)}.sw[aria-checked=true] .knob:after{transform:translateX(16px);background:var(--acc)}
.acts{flex-wrap:wrap;gap:12px;justify-content:center;max-width:1120px;margin:0 auto}
.abtn{flex:0 1 auto;min-width:48px}
.abtn.turn{background:var(--soft);color:var(--paleInk);border-color:var(--soft);min-width:150px;font-weight:700}
.abtn.knew[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#16365F;font-weight:700}
.keys{text-align:center;font-size:15px;opacity:.75;margin:14px 0 0}
.js .fcards{perspective:1900px}
.js .fcard{display:none;margin-bottom:22px}.js .fcard.cur{display:block}
.js .flip{display:grid;position:relative;cursor:pointer}
.js .face{grid-area:1/1;margin-top:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;transition:transform .75s cubic-bezier(.4,.1,.2,1),visibility 0s linear .375s}
.js .back{transform:rotateY(180deg);visibility:hidden}
.js .turned .front{transform:rotateY(-180deg);visibility:hidden}
.js .turned .back{transform:rotateY(0);visibility:visible}
.js .turned .back,.js .fcard:not(.turned) .front{transition-delay:0s,0s}
.js .instant .face,.still .face{transition:none}
.js .stamp{display:block;position:absolute;right:clamp(14px,2.4vw,30px);top:clamp(12px,2vw,24px);width:clamp(48px,5vw,66px);height:auto;pointer-events:none;opacity:0;transform:scale(.4) rotate(-14deg);transition:opacity .3s,transform .5s cubic-bezier(.3,1.5,.5,1);z-index:3}
.stamp .sr,.stamp .sc{fill:none;stroke:#16365F;stroke-width:5;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1 1;stroke-dashoffset:1;transition:stroke-dashoffset .6s .1s}
.stamp .sr{stroke:#C99A2A;stroke-width:4}
.js .known .stamp{opacity:1;transform:none}.known .stamp .sr,.known .stamp .sc{stroke-dashoffset:0}
.js .fcard.known .back .term{padding-right:76px}
footer{background:var(--deep);color:var(--deepInk);padding:34px 0 60px;font-size:15px}footer p{margin:10px 0 0;max-width:60em}
.board-chip{display:inline-block;font:600 12px var(--body);border:1.5px solid var(--soft);border-radius:99px;padding:5px 12px}
@media(max-width:860px){
  body{font-size:17.5px}
  .hero-grid,.rb-in{grid-template-columns:minmax(0,1fr)}
  .rb-in.flipped .rb-txt{order:0}
  .face{grid-template-columns:minmax(0,1fr);gap:6px;padding:12px 14px 16px}
  .fpic{max-width:340px;margin:0 auto;width:100%}
  .ftxt{padding:4px 6px 4px}
  .term{padding-right:56px}
  .bt,.pips{display:none}.bar-in{justify-content:space-between}.bc{margin-left:0}
  .js .acts{display:grid;grid-template-columns:1fr 1fr;gap:10px}.abtn{min-width:0}.abtn.nav .lb{display:none}
  .abtn.turn{grid-column:1/-1;order:-1}.abtn.not{order:1}.abtn.knew{order:2}.abtn.nav{order:3}
  .deck{padding-bottom:96px}
  .tools{justify-content:center}.tl{justify-content:center}
  .keys{display:none!important}
}
@media print{.bar,.msw,.js-only{display:none!important}}
${stateCss}
${piece.css || ''}`;

  const js = `(function(){
var CFG=${JSON.stringify(cfg)},VA=window.VA,S=VAState(CFG.key);
var cards=[].slice.call(document.querySelectorAll('.fcard')),N=cards.length;
var posEl=document.getElementById('pos'),knEl=document.getElementById('kn'),pips=[].slice.call(document.querySelectorAll('.pip')),
 markBtn=document.querySelector('[data-mark]'),turnBtn=document.querySelector('[data-turn]'),orderBtn=document.querySelector('[data-order]'),onlyBtn=document.querySelector('[data-only]'),
 doneEl=document.getElementById('done'),cardsEl=document.querySelector('.fcards'),deckEl=document.getElementById('deck');
function nat(){return cards.map(function(c,i){return i})}
var perm=nat(),only=false,ord=perm.slice(),cur=0,shuffled=false,advT=0;
function known(i){return !!S.get('k'+i)}
function nKnown(){var c=0;for(var i=0;i<N;i++)if(known(i))c++;return c}
function rebuild(){ord=perm.filter(function(i){return !only||!known(i)})}
function shuf(){var a=nat();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function fp(i){return cards[i].querySelector('.front .scene')}
function bp(i){return cards[i].querySelector('.back .scene')}
function turned(i){return cards[i].classList.contains('turned')}
function cancel(el){if(el._io&&!el._arrived){el._io.disconnect();el._arrived=true}}
function paint(){knEl.textContent=nKnown();
  pips.forEach(function(p,i){p.classList.toggle('on',known(i));p.classList.toggle('now',i===cur)});
  cards.forEach(function(c,i){c.classList.toggle('known',known(i))});
  var at=ord.indexOf(cur);posEl.textContent=ord.length?'Card '+(at<0?'–':at+1)+' of '+ord.length:'No cards left';
  markBtn.setAttribute('aria-pressed',known(cur)?'true':'false');
  turnBtn.textContent=turned(cur)?'Turn back':'Turn over';
  orderBtn.hidden=!shuffled;onlyBtn.setAttribute('aria-checked',only?'true':'false');
  document.getElementById('nosave').hidden=S.ok}
// show card i (turned: showing its back); a turned card's back builds from nothing
function show(i,t,instant){clearTimeout(advT);cur=i;doneEl.hidden=true;cardsEl.hidden=false;
  cards.forEach(function(c,j){c.classList.toggle('cur',j===i)});
  var c=cards[i];c.classList.toggle('instant',!!instant||!VA.motion());c.classList.toggle('turned',!!t);
  cancel(fp(i));cancel(bp(i));
  if(t){VA.setP(fp(i),1);VA.play(bp(i),0,1,2200,{delay:instant?0:380})}
  else{VA.setP(bp(i),1);VA.play(fp(i),0,1,1700)}
  paint()}
function flip(){var c=cards[cur],t=!c.classList.contains('turned');clearTimeout(advT);cancel(fp(cur));cancel(bp(cur));
  c.classList.toggle('instant',!VA.motion());c.classList.toggle('turned',t);
  if(t){VA.play(bp(cur),0,1,2200,{delay:380})}else VA.setP(fp(cur),1);
  paint()}
function step(d){if(!ord.length)return;var k=ord.indexOf(cur);if(k<0)k=d>0?-1:0;k=(k+d+ord.length)%ord.length;show(ord[k],false)}
function finished(){cardsEl.hidden=true;doneEl.hidden=false;posEl.textContent='No cards left';markBtn.setAttribute('aria-pressed','false')}
// after a mark: on to the next card in the deck's order that is still in play
function advance(){var start=perm.indexOf(cur),nxt=-1;for(var s=1;s<=N;s++){var j=perm[(start+s)%N];if(!only||!known(j)){nxt=j;break}}
  rebuild();if(nxt<0){finished();paint();return}show(nxt,false)}
function knew(){var on=!known(cur);S.set('k'+cur,on?1:null);paint();clearTimeout(advT);if(on){var id=cur;advT=setTimeout(function(){if(cur===id)advance()},900)}}
function notYet(){S.set('k'+cur,null);paint();advance()}
function reset(){clearTimeout(advT);S.reset();only=false;shuffled=false;perm=nat();rebuild();show(0,false)}
function setOnly(v){only=v;rebuild();if(!ord.length){finished();paint();return}if(ord.indexOf(cur)<0)show(ord[0],false);else{cardsEl.hidden=false;doneEl.hidden=true;paint()}}
function deckVisible(){var r=deckEl.getBoundingClientRect();return r.top<innerHeight*.6&&r.bottom>innerHeight*.35}
function reveal(){var bar=document.querySelector('.bar'),bh=bar?bar.offsetHeight:0,r=cards[cur].getBoundingClientRect();
  if(r.top<bh+8||r.bottom>innerHeight-8)window.scrollTo({top:Math.max(0,scrollY+r.top-bh-14),behavior:'instant'})}
document.addEventListener('click',function(e){var t=e.target,b=t.closest('[data-turn],[data-mark],[data-notyet],[data-next],[data-prev],[data-shuffle],[data-order],[data-only],[data-reset],[data-showall]');
  if(b){if(b.hasAttribute('data-turn'))flip();else if(b.hasAttribute('data-mark'))knew();else if(b.hasAttribute('data-notyet'))notYet();
    else if(b.hasAttribute('data-next'))step(1);else if(b.hasAttribute('data-prev'))step(-1);
    else if(b.hasAttribute('data-shuffle')){shuffled=true;perm=shuf();rebuild();if(ord.length)show(ord[0],false)}
    else if(b.hasAttribute('data-order')){shuffled=false;perm=nat();rebuild();if(ord.length)show(ord.indexOf(cur)<0?ord[0]:cur,false)}
    else if(b.hasAttribute('data-only'))setOnly(!only);
    else if(b.hasAttribute('data-showall'))setOnly(false);
    else reset();return}
  if(t.closest('a,button'))return;
  if(t.closest('.fcard.cur'))flip()});
document.addEventListener('keydown',function(e){if(e.metaKey||e.ctrlKey||e.altKey)return;var tg=(e.target.tagName||'').toLowerCase();
  if(tg==='input'||tg==='textarea'||tg==='select'||!deckVisible()||cardsEl.hidden)return;
  if(e.key==='ArrowRight'){step(1);e.preventDefault()}else if(e.key==='ArrowLeft'){step(-1);e.preventDefault()}
  else if((e.key===' '||e.key==='Enter')&&tg!=='button'&&tg!=='a'){flip();e.preventDefault()}});
var sx=null;cardsEl.addEventListener('touchstart',function(e){sx=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
cardsEl.addEventListener('touchend',function(e){if(!sx)return;var t=e.changedTouches[0],dx=t.clientX-sx[0],dy=t.clientY-sx[1];sx=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)step(dx<0?1:-1)},{passive:true});
// the first card builds when the deck comes into view; the other pictures as they arrive
rebuild();cards.forEach(function(c,j){c.classList.toggle('cur',j===0)});paint();
VA.setP(bp(0),1);VA.arrive(fp(0),{ms:1700,threshold:.3});
[].forEach.call(document.querySelectorAll('.hero .scene,.rb .scene'),function(s){VA.arrive(s,{ms:2200})});
VA.addSwitch();VA.loops('.scene');
var hs=document.querySelector('.hero .scene');if(hs)hs.classList.add('play');
VA.register({count:N,go:function(i){clearTimeout(advT);if(only||shuffled){only=false;shuffled=false;perm=nat();rebuild()}show(i,true,true);reveal()},
  stage:function(i){return bp(i)},label:function(i){return cards[i].querySelector('.term').textContent},index:function(){return cur}});
})();`;

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(piece.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="${fontsUrl}" rel="stylesheet">
<style>${sceneCss}${playCss}${css}</style></head><body>
<header class="hero"><div class="wrap hero-grid"><div><p class="kicker">${esc(hero.kicker)}</p><h1>${esc(hero.title)}</h1>${hero.note ? `<p class="note">${hero.note}</p>` : ''}<div class="lede">${hero.lede}</div><a class="cue" href="#deck">Jump to the cards ↓</a></div>
<div class="scene pic hero-scene" style="--p:1">${hero.scene()}</div></div></header>
${bar}
<main>${readLabel}${readHtml}${deckHtml}${closeHtml}</main>
${footer}
<script>${playJs}</script><script>${stateJs}</script><script>${js}</script></body></html>`;
  return addSources(html, loadSources(piece.text || piece.id), { ink: th.paleInk, accent: th.strongOnPale, font: th.body });
}
