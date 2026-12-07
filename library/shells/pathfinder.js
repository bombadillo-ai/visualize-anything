// Page style: PATH FINDER. A drawn map of the choices (a decision tree drawn as the piece's own material) beside a question
// card. The reader answers; each answer draws the path on through the map to the next question, or to a card holding that part
// of the document with its own picture. Answers are saved on this device (kit/state.js) so a reload puts the reader back where
// they were; "Start again" clears them; "See the whole map" draws every branch at once.
// Nothing here is specific to one text; the document must hold the conditions, and the piece adds no branch it does not state.
//
// How the motion works (STYLES.md): the map and the shown card each have a progress --p (the time player, kit/play.js).
// Answering plays both from 0 to 1 over ~2.2 s: the newest strand of the map draws on (red, the working end, where the reader
// has got to; earlier strands rest tan), the node it reaches lights up, and the new card's picture builds. The map's own
// branch band tints in when a branch is entered. With scripts off the whole map is lit and every card is stacked, pictures
// finished. Motion off: everything rests on its finished frame. The board's Motion setting wins over Reduce Motion.
//
// PIECE FORMAT (piece.js default export):
//   { id, style: 'pathfinder', text?, lookName, board: {art, creativity, motion}, title, short, source,
//     fonts: ['Family:wght@400;700'], extraCss: '…',
//     theme: { ink, accent (the working end, red), accent2 (navy), paper, desk (the band behind the finder), plate (map panel),
//              heroBg, readBg, closeBg, muted, head, body, kicker, rule },
//     hero: { kicker, title, sub, html (the opening sentences), scene },
//     read: [ { head, html, scene, ms? } ],                 // read-first blocks, before the finder
//     finder: { head, hint, map: () => '<svg…>' },          // the map (hooks below); head and hint are interface words
//     start: 'job',                                         // the first node
//     nodes: { '<id>': {
//         type: 'question' | 'answer' | 'verdict',
//         label: 'Short name for the trail',                // chips, the beat list
//         kicker: 'Question 1' …, head: '…',                // heading (a question's title, an answer's or verdict's head)
//         html: '<p>…</p>',                                 // the document's own sentences for this card
//         scene: () => '<svg…>',                            // the card's picture (a scene: --p 0 → 1)
//         tone: 'ok' | 'limit',                             // verdict colouring
//         answers: [ { label, to, tone?: 'limit' } ],       // a question's buttons (each a data-mark, saved)
//         next: { label, to },                              // an answer card's one button (same as a single answer)
//       }, … },
//     closing: { head, html } }                             // the last block (after the finder)
//   Every node must be reachable from `start`. Order of `nodes` is the reading order (stacked with scripts off) and the beat
//   order (beat i = node i; go(i) shows it by walking the path to it, without saving).
//
// MAP HOOKS (the piece's map svg; the shell drives these; see the example's scenes.js for the helpers):
//   g[data-edge="a>b"][data-tone="t"|"r"]  a lit strand from node a to node b, tan (t) and red (r); each holds drawOn/ropes
//                                           masks (.dw) the shell gives windows to
//   g.k[data-node="id"][data-pin="x,y"]    the lit node (a kit mv group: pops in); data-pin is where the you-are-here pin sits
//   g.k[data-band="nodeId"]                a tint behind a branch, lit once that node has been reached
//   g[data-ring]                           the you-are-here pin (the shell moves it)
//   In the markup everything is lit (windows already 'on') so that, with scripts off, the whole map is finished.
import { esc } from '../kit/hand.js';
import { credit } from '../kit/page.js';
import { sceneCss } from '../kit/scene.js';
import { playCss, playJs } from '../kit/play.js';
import { stateCss, stateJs } from '../kit/state.js';
import { boardChip } from '../kit/page.js';
import { addSources, loadSources } from '../kit/sources.js';

export default async function pathfinder(piece) {
  const th = { ink: '#1C3557', accent: '#B8402F', accent2: '#1C3557', paper: '#FFFFFF', desk: '#10253F', plate: '#FFFFFF', heroBg: '#FFFFFF', readBg: '#EAF0F6', closeBg: '#EAF0F6',
    muted: '#44556B', head: "'Playfair Display', Georgia, serif", body: "'Source Sans 3', 'Helvetica Neue', Arial, sans-serif", kicker: "'Source Sans 3', sans-serif", rule: '#1C3557', ...(piece.theme || {}) };
  const fontsUrl = 'https://fonts.googleapis.com/css2?' + (piece.fonts || []).map((f) => 'family=' + f).join('&') + '&display=swap';
  const ids = Object.keys(piece.nodes), nodes = piece.nodes, start = piece.start || ids[0];
  const ans = (n) => n.answers || (n.next ? [n.next] : []);
  // who leads to whom: the first way found from the start (breadth first)
  const parent = {}; const q = [start]; const seen = { [start]: 1 };
  while (q.length) { const id = q.shift(); ans(nodes[id]).forEach((a, i) => { if (!nodes[a.to]) throw new Error(`pathfinder: ${id} leads to unknown node ${a.to}`); if (!seen[a.to]) { seen[a.to] = 1; parent[a.to] = [id, i]; q.push(a.to); } }); }
  ids.forEach((id) => { if (!seen[id]) throw new Error('pathfinder: node ' + id + ' cannot be reached from ' + start); });
  const cfg = { key: 'va-pathfinder:' + piece.id, start, ids, parent, nodes: Object.fromEntries(ids.map((id) => [id, { to: ans(nodes[id]).map((a) => a.to), label: nodes[id].label || nodes[id].head, head: nodes[id].head, type: nodes[id].type || 'question' }])) };

  const cards = ids.map((id) => {
    const n = nodes[id], type = n.type || 'question', as = ans(n);
    const kick = n.kicker || (type === 'question' ? 'A question' : type === 'answer' ? 'Your answer' : 'The verdict');
    const btns = as.map((a, i) => `<button class="ans${a.tone === 'limit' ? ' lim' : ''}${type === 'answer' ? ' go' : ''}" type="button" data-mark data-node="${id}" data-i="${i}" data-to="${a.to}" aria-pressed="false"><span class="ab">${type === 'answer' ? '→' : i + 1}</span><span class="al">${esc(a.label)}</span></button>`).join('');
    const nj = as.length ? `<p class="nj">${as.map((a) => `<a href="#card-${a.to}">${esc(a.label)}</a>`).join(' · ')}</p>` : '';
    return `<article class="card t-${type}${n.tone ? ' tone-' + n.tone : ''}" id="card-${id}" data-node="${id}" tabindex="-1">
      <p class="kick">${esc(kick)}</p><h3 class="ch">${esc(n.head)}</h3>
      <div class="pic scene" style="--p:1">${n.scene()}</div>
      ${n.html ? `<div class="ctext">${n.html}</div>` : ''}
      ${btns ? `<div class="opts">${btns}</div>` : ''}${nj}</article>`;
  }).join('');

  const hero = piece.hero;
  const read = (piece.read || []).map((r, i) => `<section class="read" style="--bg:${r.bg || th.readBg}"><div class="wrap two">
    <div class="rt"><h2>${esc(r.head)}</h2>${r.html}</div><div class="pic scene rp" data-ms="${r.ms || 2600}" style="--p:1">${r.scene()}</div></div></section>`).join('');
  const fin = piece.finder, close = piece.closing;
  const body = `
<header class="hero"><div class="wrap two">
  <div><p class="kicker">${esc(hero.kicker)}</p><h1>${esc(hero.title)}</h1><p class="sub">${esc(hero.sub)}</p><div class="lede">${hero.html}</div></div>
  <div class="pic scene hero-scene" style="--p:1">${hero.scene()}</div></div></header>
${read}
<section class="finder-band" id="finder"><div class="wrap">
  <div class="fh"><h2>${esc(fin.head)}</h2><p class="hint">${esc(fin.hint || '')}</p></div>
  <div class="finder">
    <div class="mapcol"><div class="mapwrap"><div class="pic scene map" style="--p:1">${fin.map()}</div></div></div>
    <div class="cardcol">
      <div class="ctl" role="group" aria-label="Controls">
        <button type="button" class="cb" data-back>← Back</button><button type="button" class="cb" data-reset>Start again</button><button type="button" class="cb" data-whole aria-pressed="false">See the whole map</button>
      </div>
      <p class="trail" id="trail" aria-label="Your path so far"></p>
      <p class="vs-note" id="nosave" hidden></p>
      <div class="cards">${cards}</div>
      <p class="sr" id="live" aria-live="polite"></p>
    </div>
  </div></div></section>
<section class="closing"><div class="wrap"><div class="cl"><h2>${esc(close.head)}</h2>${close.html}</div></div></section>
<footer><div class="wrap">${boardChip(piece.board, 'Path finder', piece.lookName)}${credit(piece.source)}</div></footer>`;

  const css = `
:root{--ink:${th.ink};--acc:${th.accent};--navy:${th.accent2};--paper:${th.paper};--desk:${th.desk};--plate:${th.plate};--muted:${th.muted};--head:${th.head};--body:${th.body};--rule:${th.rule}}
*{box-sizing:border-box}html{scroll-behavior:auto}
body{margin:0;background:${th.heroBg};color:var(--ink);font:17px/1.55 var(--body);-webkit-text-size-adjust:100%}
.wrap{max-width:1420px;margin:0 auto;padding:0 clamp(16px,3vw,40px)}
h1,h2,h3{font-family:var(--head);margin:0;line-height:1.12}
p{margin:0 0 .7em}strong{color:var(--ink)}
.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:clamp(18px,3vw,48px);align-items:center}
.hero{background:${th.heroBg};padding:clamp(30px,5vw,70px) 0 clamp(20px,3vw,40px)}
.kicker{font:700 clamp(14px,1.5vw,18px) ${th.kicker};text-transform:uppercase;letter-spacing:.16em;color:var(--acc);margin:0 0 14px}
.hero h1{font-size:clamp(40px,6vw,82px);font-weight:800;line-height:1}
.sub{font-size:clamp(18px,2.1vw,26px);font-weight:600;color:var(--navy);letter-spacing:.06em;margin:12px 0 20px;text-transform:uppercase}
.lede{font-size:clamp(17px,1.5vw,20px);max-width:36em}.lede em{color:var(--muted)}
.pic{position:relative}.pic svg{display:block;width:100%;height:auto}
.pic svg.sp{display:none}
.read{background:var(--bg);padding:clamp(26px,4vw,56px) 0}
.read h2{font-size:clamp(28px,3.4vw,44px);font-weight:800;margin-bottom:14px}
.read ul{margin:0 0 .6em;padding-left:1.2em}.read li{margin:0 0 .5em}.read li::marker{color:var(--acc)}
.finder-band{background:var(--desk);color:#fff;padding:clamp(28px,4vw,56px) 0 clamp(32px,5vw,64px)}
.fh{margin-bottom:20px}.fh h2{font-size:clamp(30px,4vw,52px);font-weight:800;color:#fff}
.hint{font:600 clamp(15px,1.5vw,18px) var(--body);color:#B9CBE2;margin:8px 0 0;letter-spacing:.02em}
.finder{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:clamp(16px,2.4vw,34px);align-items:start}
.mapcol{position:sticky;top:14px;align-self:start}
.mapwrap{background:var(--plate);border:4px solid #fff;border-radius:20px;padding:8px;box-shadow:0 0 0 3px var(--desk),0 18px 40px -18px rgba(0,0,0,.6)}
.map svg{max-height:calc(100vh - 56px)}
.cardcol{min-width:0}
.ctl{display:none;gap:10px;flex-wrap:wrap;margin-bottom:12px}
.js .ctl{display:flex}
.cb{font:700 15px var(--body);min-height:46px;padding:0 18px;border-radius:12px;border:2.5px solid #fff;background:transparent;color:#fff;cursor:pointer}
.cb:hover:not(:disabled){background:#fff;color:var(--ink)}.cb:disabled{opacity:.4;cursor:default}
.cb[aria-pressed=true]{background:#fff;color:var(--ink)}
.cb:focus-visible,.ans:focus-visible,.card:focus-visible,.fx:focus-visible{outline:4px solid #7FB2FF;outline-offset:3px}
.trail{display:none;flex-wrap:wrap;gap:6px 8px;margin:0 0 12px;font:600 14px var(--body);color:#B9CBE2;align-items:center}
.js .trail{display:flex}
.trail span{background:rgba(255,255,255,.12);border-radius:99px;padding:4px 11px}.trail span:last-child{background:var(--acc);color:#fff}.trail i{font-style:normal;opacity:.6}
.cards{display:grid;gap:16px}
.card{background:var(--paper);color:var(--ink);border:3px solid var(--ink);border-radius:18px;padding:clamp(16px,2vw,26px);position:relative;scroll-margin-top:16px}
.card .kick{font:700 13px var(--body);letter-spacing:.14em;text-transform:uppercase;color:var(--navy);margin:0 0 6px}
.card.tone-limit{border-color:var(--acc);box-shadow:0 0 0 3px #FBF1EE}.card.tone-limit .kick{color:var(--acc)}
.ch{font-size:clamp(22px,2.4vw,32px);font-weight:800;margin-bottom:12px}
.card .pic{border:2px solid var(--ink);border-radius:12px;background:#EAF0F6;padding:4px;margin:0 0 14px;overflow:hidden}
.card.tone-limit .pic{border-color:var(--acc)}
.card .pic svg{max-height:340px}
.ctext{font-size:16.5px}.ctext p:last-child{margin-bottom:0}.ctext ul,.ctext ol{margin:0 0 .6em;padding-left:1.25em}.ctext li{margin:0 0 .45em}.ctext li::marker{color:var(--acc);font-weight:700}
.ctext strong{color:var(--ink)}
.opts{display:grid;gap:10px;margin-top:6px}
.ans{display:flex;align-items:center;gap:14px;text-align:left;min-height:64px;padding:10px 16px;border-radius:14px;border:3px solid var(--ink);background:#fff;color:var(--ink);cursor:pointer;font:600 clamp(16px,1.5vw,18px)/1.3 var(--body);width:100%}
.ans .ab{flex:0 0 auto;width:38px;height:38px;border-radius:50%;background:var(--ink);color:#fff;display:grid;place-items:center;font:800 18px var(--body)}
.ans.lim{border-color:var(--acc)}.ans.lim .ab{background:var(--acc)}
.ans:hover{background:#EAF0F6}.ans[aria-pressed=true]{background:var(--ink);color:#fff}.ans[aria-pressed=true] .ab{background:#fff;color:var(--ink)}
.ans.go{justify-content:flex-start;font-weight:700;background:#FFF8EC}.ans.go[aria-pressed=true]{background:var(--ink)}
.nj{margin:10px 0 0;font-size:15px;color:var(--muted)}.js .nj{display:none}
html:not(.js) .opts{display:none}
.js .card{display:none}.js .card.cur{display:block;animation:cin .35s ease-out}
@keyframes cin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.closing{background:${th.closeBg};padding:clamp(28px,4vw,56px) 0}
.cl{max-width:900px;margin:0 auto;background:var(--ink);color:#fff;border-radius:18px;padding:clamp(20px,3vw,36px)}
.cl h2{font-size:clamp(24px,3vw,36px);margin-bottom:10px;color:#fff}.cl p{font:600 clamp(18px,2vw,22px)/1.4 var(--head);margin:0}.cl strong{color:#fff}
footer{padding:26px 0 70px;color:var(--muted);font-size:14px;background:${th.closeBg}}footer p{margin:10px 0 0}
.board-chip{display:inline-block;font:600 12px var(--body);background:#fff;border:1.5px solid var(--ink);border-radius:99px;padding:5px 12px}
.sr{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.vs-note{color:#FFB4A8}
.map .pin{filter:drop-shadow(0 2px 0 rgba(0,0,0,.25))}
html:not(.js) [data-ring]{display:none}
@media(max-width:860px){
  body{font-size:16.5px}
  .two,.finder{grid-template-columns:minmax(0,1fr)}
  .mapcol{position:static}.map svg{max-height:none}
  .read .rt{order:1}.read .rp{order:2}
  .card .pic svg{max-height:none}
  .pic svg.sd{display:none}.pic svg.sp{display:block}
  .mapwrap{padding:4px;border-width:3px}
}
@media(prefers-reduced-motion:reduce){.js .card.cur{animation:none}}
@media print{.msw,.ctl,.trail{display:none!important}.js .card{display:block}.finder{display:block}.mapcol{position:static}}
${piece.extraCss || ''}`;

  const js = `(function(){
var CFG=${JSON.stringify(cfg)},VA=window.VA,S=VAState(CFG.key);
var IDS=CFG.ids,NODES=CFG.nodes,START=CFG.start;
var cards={},pics={};[].forEach.call(document.querySelectorAll('.card'),function(c){var id=c.getAttribute('data-node');cards[id]=c;pics[id]=c.querySelector('.pic')});
var map=document.querySelector('.map'),svgm=map.querySelector('svg');
var E={},NN={},BD={},RING=svgm.querySelector('[data-ring]');
[].forEach.call(svgm.querySelectorAll('[data-edge]'),function(g){var id=g.getAttribute('data-edge');(E[id]=E[id]||{})[g.getAttribute('data-tone')]=g});
[].forEach.call(svgm.querySelectorAll('[data-node]'),function(g){NN[g.getAttribute('data-node')]=g});
[].forEach.call(svgm.querySelectorAll('[data-band]'),function(g){BD[g.getAttribute('data-band')]=g});
var ON=[-2,-1],OFF=[3,4],view=[START],choices=[],whole=false,preview=false,cur=START;
var phone=window.matchMedia('(max-width:860px)');
// ---- the path: ["node>i", …] is what is saved; the nodes visited follow from it
function walk(list){var p=[START],at=START;for(var k=0;k<list.length;k++){var m=list[k].split('>');if(m[0]!==at)break;var to=NODES[at].to[+m[1]];if(!to)break;p.push(to);at=to}return p}
function load(){var v=S.get('p');choices=Array.isArray(v)?v.filter(function(x){return typeof x==='string'}):[];var p=walk(choices);choices=choices.slice(0,p.length-1);return p}
function save(){S.set('p',choices.length?choices:null)}
function pathTo(id){var p=[id],c=id;while(c!==START&&CFG.parent[c]){c=CFG.parent[c][0];p.unshift(c)}return p}
function choicesFor(p){var l=[];for(var k=0;k<p.length-1;k++){var i=NODES[p[k]].to.indexOf(p[k+1]);l.push(p[k]+'>'+i)}return l}
// ---- the map: windows on the lit layers (the kit's --a / --b), then a play of the map's own --p
// written into the style attribute in its compact form, so the markup keeps its shape
function win(el,w){var s=el.getAttribute('style')||'',re=/--a:\\s*[-\\d.]+;\\s*--b:\\s*[-\\d.]+/,v='--a:'+w[0]+';--b:'+w[1];el.setAttribute('style',re.test(s)?s.replace(re,v):v+';'+s)}
function winEdge(g,w){if(!g)return;[].forEach.call(g.querySelectorAll('.dw'),function(d){win(d,w)})}
function paintMap(p,animate,sameBranch){
  var last=p.length>1?p[p.length-2]+'>'+p[p.length-1]:null,onE={},seenN={};
  for(var i=0;i<p.length-1;i++)onE[p[i]+'>'+p[i+1]]=1;p.forEach(function(n){seenN[n]=1});
  Object.keys(E).forEach(function(id){var t=E[id].t,r=E[id].r;
    if(whole){winEdge(t,animate?[.04,.72]:ON);winEdge(r,OFF);return}
    if(onE[id]){if(id===last){winEdge(t,OFF);winEdge(r,animate?[.04,.62]:ON)}else{winEdge(t,ON);winEdge(r,OFF)}}
    else{winEdge(t,OFF);winEdge(r,OFF)}});
  Object.keys(NN).forEach(function(id){var g=NN[id];
    if(whole)win(g,animate?[.45,.95]:ON);else if(seenN[id])win(g,id===p[p.length-1]&&animate?[.55,.95]:ON);else win(g,OFF)});
  Object.keys(BD).forEach(function(id){var g=BD[id];
    if(whole)win(g,animate?[0,.4]:ON);else if(seenN[id])win(g,id===p[p.length-1]&&animate?[0,.4]:ON);else win(g,OFF)});
  if(RING){var g=NN[p[p.length-1]],pin=g&&g.getAttribute('data-pin');RING.style.display=whole||!pin?'none':'';
    if(pin){var xy=pin.split(',');RING.setAttribute('transform','translate('+xy[0]+' '+xy[1]+')')}}
  if(animate&&VA.motion())VA.play(map,0,1,2200);else VA.setP(map,1)}
// ---- the cards
function chipText(n){return NODES[n].label}
function drawCard(p,animate){var id=p[p.length-1];cur=id;
  IDS.forEach(function(n){cards[n].classList.toggle('cur',n===id)});
  var want={};choicesFor(p).forEach(function(c){want[c]=1});
  [].forEach.call(document.querySelectorAll('[data-mark]'),function(b){var k=b.getAttribute('data-node')+'>'+b.getAttribute('data-i');b.setAttribute('aria-pressed',want[k]?'true':'false')});
  var pic=pics[id];if(pic._io&&!pic._arrived){pic._io.disconnect();pic._arrived=true}
  if(animate)VA.play(pic,0,1,2200);else VA.setP(pic,1);
  var tr=document.getElementById('trail');tr.innerHTML=p.map(function(n,i){return (i?'<i>›</i>':'')+'<span>'+chipText(n).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>'}).join('');
  document.querySelector('[data-back]').disabled=p.length<2;
  document.getElementById('live').textContent=NODES[id].head}
function show(p,o){o=o||{};view=p;drawCard(p,!!o.animate);paintMap(p,!!o.animate&&o.forward!==false);
  if(o.focus&&!o.quiet){var h=cards[cur];h.focus({preventScroll:true})}}
// bring the card's picture into view (the map stays beside it on a wide screen)
function scrollToCard(){var f=document.querySelector('.finder'),c=pics[cur].getBoundingClientRect(),m=map.getBoundingClientRect();
  var top=phone.matches?c.top-12:Math.min(c.top,m.top)-12;
  if(top<0||c.bottom>innerHeight||top>innerHeight*.4)window.scrollTo({top:Math.max(0,scrollY+top),behavior:'instant'})}
// ---- choosing
function choose(id,i){var to=NODES[id].to[i];if(!to)return;if(id!==view[view.length-1])return;
  choices=choicesFor(view);choices.push(id+'>'+i);save();show(view.concat([to]),{animate:true,focus:true});noteSave();
  if(phone.matches)window.scrollTo({top:Math.max(0,scrollY+cards[cur].getBoundingClientRect().top-8),behavior:VA.motion()?'smooth':'instant'})}
function back(){if(view.length<2)return;choices=choicesFor(view).slice(0,-1);save();show(view.slice(0,-1),{animate:true,forward:false,focus:true})}
function reset(){S.reset();choices=[];whole=false;syncWhole();show([START],{animate:true,focus:false})}
function syncWhole(){var b=document.querySelector('[data-whole]');b.setAttribute('aria-pressed',whole?'true':'false');b.textContent=whole?'Hide the whole map':'See the whole map'}
function toggleWhole(){whole=!whole;syncWhole();paintMap(view,true)}
function noteSave(){var n=document.getElementById('nosave');if(!S.ok){n.textContent=S.note();n.hidden=false}else n.hidden=true}
document.addEventListener('click',function(e){var t=e.target.closest('[data-mark],[data-back],[data-reset],[data-whole]');if(!t)return;
  if(t.hasAttribute('data-mark')){if(preview)preview=false;choose(t.getAttribute('data-node'),+t.getAttribute('data-i'))}
  else if(t.hasAttribute('data-back'))back();else if(t.hasAttribute('data-reset'))reset();else toggleWhole()});
document.addEventListener('keydown',function(e){if(e.target.closest&&e.target.closest('input,textarea,select'))return;
  if(e.key==='Escape'&&whole){toggleWhole();return}
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowLeft'){back();e.preventDefault();return}
  if(/^[1-9]$/.test(e.key)){var n=NODES[view[view.length-1]];if(NODES[cur].type==='question'&&n.to[+e.key-1]!=null){choose(cur,+e.key-1);e.preventDefault()}}});
// ---- go
var first=load();syncWhole();show(first,{animate:false});noteSave();
VA.addSwitch();VA.loops('.scene');
var hs=document.querySelector('.hero-scene');if(hs){VA.arrive(hs,{ms:3600});hs.classList.add('play')}
[].forEach.call(document.querySelectorAll('.rp'),function(r){VA.arrive(r,{ms:+r.getAttribute('data-ms')||2600})});
if(first.length===1&&VA.motion())VA.arrive(pics[START],{ms:2200});
// a beat is a node: go(i) walks the path to it and plays the drawing, without saving anything
VA.register({count:IDS.length,
  go:function(i){preview=true;show(pathTo(IDS[i]),{animate:true,quiet:true});scrollToCard()},
  stage:function(i){return pics[IDS[i]]},
  label:function(i){return NODES[IDS[i]].label||NODES[IDS[i]].head},
  index:function(){return IDS.indexOf(cur)}});
})();`;

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(piece.title)}</title>
<script>document.documentElement.classList.add('js')</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="${fontsUrl}" rel="stylesheet">
<style>${sceneCss}${playCss}${stateCss}${css}</style></head><body>
${body}
<script>${playJs}</script><script>${stateJs}</script><script>${js}</script></body></html>`;
  return addSources(html, loadSources(piece.text || piece.id), { ink: 'var(--ink)', accent: 'var(--acc)', font: 'var(--body)' });
}
