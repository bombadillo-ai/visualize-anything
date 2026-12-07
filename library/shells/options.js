// Page style: OPTIONS. Two to four whole plans side by side; the reader picks ONE ("This is the one ♥", saved on this device).
// A compare strip stays reachable (sticky at the top on a desktop; a compact row of three on a phone). Each plan is a panel:
// a drawn header picture, fact chips, and its timeline of stops beside a picture of the day that BUILDS stop by stop as the
// panel arrives (and again when the plan is picked). A drawn comparison at the end uses only the document's own words for
// levels (ranks, never invented numbers). Nothing here is specific to one text.
//
// Piece format:
//   { id, style: 'options', text?, lookName, board: {art, creativity, motion}, title, short, source,
//     fonts: ['Family:wght@400;700'], css: '…extra css (keyframes for ambient loops…)',
//     theme: { ink, accent, accent2, muted, card, font, head, dark },        // all optional
//     hero: { kicker, title, lede (html), bg, scene },
//     how: { head, html, bg },                                                // how to use the page
//     options: [ { tag: 'Plan 1', name: 'The blanket fort day', head: 'Plan 1: The blanket fort day', intro (html),
//                  facts: [ { label: 'Cost', value: 'almost nothing' } ],     // key-fact chips (the compare strip shows the first two)
//                  emblem: () => svg (64 × 64), header: () => svg (the header picture), day: () => svg(s) (the picture of the day: its
//                  --p runs 0 → 1; the shell scales it with the stops),
//                  stops: [ { time: '9:00', title: 'Pancake breakfast', html (the stop's sentences), a?: 0.1 (when its bead appears, in p) } ],
//                  good: { label: 'Good to know', html }, bg } ],
//     compare: { head, html?, dark?: true, bg, rows: [ { label: 'Cost', cells: [ { svg, text } × options ] } ], legend?: 'Fuller means more.' },
//     closing: { head, html, bg } }                                           // "The short version"
// Contract (STYLES.md): every sentence readable with scripts off (the strip, panels and comparison stacked, pictures finished,
// --p:1); picks are [data-mark] with aria-pressed (one at a time), [data-reset] clears, saved with kit/state.js; VA.register makes each
// option and the comparison a beat (go(i) shows beat i and starts its build from the beat's start state).
import { esc } from '../kit/hand.js';
import { credit } from '../kit/page.js';
import { sceneCss } from '../kit/scene.js';
import { playCss, playJs } from '../kit/play.js';
import { stateCss, stateJs } from '../kit/state.js';
import { boardChip } from '../kit/page.js';
import { addSources, loadSources } from '../kit/sources.js';

const FONTS = 'https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&family=Fraunces:opsz,wght@9..144,600..800&display=swap';

export default async function options(piece) {
  const th = { ink: '#1B2A45', accent: '#C9433B', accent2: '#F2B93B', muted: '#4F6479', card: '#FFFBEF', font: "'Nunito Sans', system-ui, sans-serif", head: "'Fraunces', Georgia, serif", dark: '#1B2A45', ...(piece.theme || {}) };
  const fontsUrl = piece.fonts ? 'https://fonts.googleapis.com/css2?' + piece.fonts.map((f) => 'family=' + f).join('&') + '&display=swap' : FONTS;
  const opts = piece.options, n = opts.length, hero = piece.hero, cmp = piece.compare;
  const cfg = { key: 'va-options:' + piece.id, n, names: opts.map((o) => o.head || o.name) };
  cfg.copy = opts.map((o) => `My pick: ${o.head || o.name}\n` + (o.facts || []).map((f) => `${f.label}: ${f.value}.`).join('\n') + '\n' + o.stops.map((s) => `${s.time} ${s.title}`).join('\n'));

  const strip = `<nav class="strip" aria-label="Compare the plans"><div class="strip-in">
    <ul class="chips">${opts.map((o, i) => {
      const fs = (o.facts || []).slice(0, 2).map((f) => `<span class="cw"><b>${esc(f.label)}:</b> ${esc(f.value)}</span>`).join(' ');
      return `<li><a class="chip" href="#opt${i + 1}" data-chip="${i}"><span class="em">${o.emblem()}</span><span class="ct"><b class="pn">${esc(o.tag)}</b> <span class="nm">${esc(o.name)}</span><span class="cws">${fs}</span></span><span class="hrt" aria-hidden="true">♥</span><span class="sr pk"> (your pick)</span></a></li>`;
    }).join('')}</ul>
    <div class="sacts"><button type="button" class="act copy" data-copy-pick>Copy my pick</button><button type="button" class="act" data-reset>Reset</button></div></div>
    <p class="vs-note" id="nosave" hidden></p></nav>`;

  let body = '', prevBg = (piece.how && piece.how.bg) || '#F3EFE4';
  const how = piece.how;
  body += `<section class="how band" id="how" style="--bg:${how.bg};--prev:${hero.bg}"><div class="wrap narrow"><h2>${esc(how.head)}</h2><div class="prose">${how.html}</div></div></section>`;
  opts.forEach((o, i) => {
    const sl = o.stops.length, A = 0.1, S = 0.8 / sl;
    const stops = o.stops.map((s, k) => `<li class="stop" style="--a:${(s.a ?? A + k * S).toFixed(3)}"><span class="bd" aria-hidden="true"><i></i></span><div class="sb"><h3><span class="tm">${esc(s.time)}</span> <span class="tt">${esc(s.title)}</span></h3>${s.html}</div></li>`).join('');
    const facts = (o.facts || []).map((f) => `<li class="fact"><b>${esc(f.label)}:</b> ${esc(f.value)}</li>`).join('');
    body += `<section class="opt band" id="opt${i + 1}" data-i="${i}" style="--bg:${o.bg};--prev:${prevBg}"><div class="wrap">
      <div class="ohead"><h2>${esc(o.head || o.name)}</h2><div class="intro">${o.intro}</div><ul class="facts">${facts}</ul></div>
      <div class="hdr scene pic" style="--p:1">${o.header()}</div>
      <div class="dayw scene" style="--p:1"><div class="dgrid"><ol class="stops">${stops}</ol><div class="stage"><div class="pic dpic">${o.day()}</div></div></div></div>
      <div class="good"><p><b>${esc(o.good.label)}:</b> ${o.good.html}</p></div>
      <div class="pickrow"><button type="button" class="pick" data-mark="${i}" aria-pressed="false"><span class="h" aria-hidden="true">♥</span><span class="pl">This is the one</span></button><span class="ps" aria-live="polite"></span></div>
    </div></section>`;
    prevBg = o.bg;
  });
  const rows = cmp.rows.map((r) => `<div class="crow"><div class="rl">${esc(r.label)}</div>${r.cells.map((c, i) => `<div class="cell" data-col="${i}"><div class="gs">${c.svg}</div><p>${esc(c.text)}</p></div>`).join('')}</div>`).join('');
  const heads = opts.map((o, i) => `<div class="ch" data-col="${i}"><span class="em">${o.emblem()}</span><b>${esc(o.tag)}</b><span class="hrt" aria-hidden="true">♥</span></div>`).join('');
  body += `<section class="cmp band${cmp.dark ? ' dark' : ''}" id="compare" style="--bg:${cmp.bg};--prev:${prevBg}"><div class="wrap">
    <h2>${esc(cmp.head)}</h2>${cmp.html ? `<div class="prose">${cmp.html}</div>` : ''}
    <div class="cmpgrid scene" style="--p:1"><div class="crow chs"><div class="rl"></div>${heads}</div>${rows}</div>
    ${cmp.legend ? `<p class="legend">${esc(cmp.legend)}</p>` : ''}</div></section>`;
  const cl = piece.closing;
  body += `<section class="clo band" id="closing" style="--bg:${cl.bg};--prev:${cmp.bg}"><div class="wrap narrow"><h2>${esc(cl.head)}</h2><div class="prose">${cl.html}</div>
    <div class="mine"><p class="mine-h">Your pick</p><p class="mine-t" id="minet">Nothing picked yet.</p><div class="macts"><button type="button" class="act copy" data-copy-pick>Copy my pick</button><button type="button" class="act" data-reset>Reset</button></div></div></div></section>`;
  body += `<footer class="band" style="--bg:${cl.bg};--prev:${cl.bg}"><div class="wrap">${boardChip(piece.board, 'Options', piece.lookName)}${credit(piece.source)}</div></footer>`;

  const css = `
:root{--ink:${th.ink};--acc:${th.accent};--acc2:${th.accent2};--muted:${th.muted};--card:${th.card};--font:${th.font};--head:${th.head};--dark:${th.dark}}
*{box-sizing:border-box}html{scroll-behavior:auto}
body{margin:0;background:${hero.bg};color:var(--ink);font:18px/1.6 var(--font);-webkit-text-size-adjust:100%}
.wrap{max-width:1500px;margin:0 auto;padding:0 clamp(16px,3.4vw,40px)}.narrow{max-width:860px}
h1,h2,h3{font-family:var(--head);margin:0;line-height:1.1}
p{margin:0 0 .8em}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.pic svg{display:block;width:100%;height:auto}
.hero{background:${hero.bg};padding:clamp(34px,6vw,80px) 0 clamp(22px,3vw,44px)}
.hero-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(20px,4vw,60px);align-items:center}
.kicker{font:700 clamp(13px,1.5vw,17px) var(--font);letter-spacing:.14em;text-transform:uppercase;color:var(--acc);margin:0 0 14px}
.hero h1{font-size:clamp(38px,6vw,80px);font-weight:800;letter-spacing:-.01em}
.lede{font-size:clamp(18px,1.9vw,24px);max-width:30em;margin-top:18px;color:var(--muted)}.lede p{margin:0}
.hero .pic{max-width:640px;margin:0 auto;width:100%}
.band{background:linear-gradient(180deg,var(--prev) 0,var(--bg) 140px);padding:clamp(34px,5vw,70px) 0 clamp(36px,5vw,70px)}
.how h2,.clo h2,.cmp h2{font-size:clamp(28px,3.6vw,46px);font-weight:800;margin-bottom:14px}
.prose{font-size:clamp(18px,1.6vw,21px);max-width:44em}.prose p:last-child{margin:0}
/* the compare strip */
.strip{position:sticky;top:0;z-index:30;background:rgba(255,251,239,.95);backdrop-filter:blur(10px);border-bottom:3px solid var(--ink)}
.strip-in{max-width:1500px;margin:0 auto;padding:6px clamp(16px,3.4vw,40px);display:flex;gap:14px;align-items:center}
.chips{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(${n},minmax(0,1fr));gap:10px;flex:1 1 auto}
.chip{display:flex;align-items:center;gap:10px;min-height:56px;padding:6px 12px 6px 8px;border:2.5px solid var(--ink);border-radius:16px;background:#fff;color:var(--ink);text-decoration:none;position:relative;transition:background .3s,box-shadow .3s,transform .3s}
.chip:hover{background:#FFF1C9}.chip:focus-visible,.act:focus-visible,.pick:focus-visible{outline:4px solid #2F6FDE;outline-offset:3px}
.chip .em{flex:0 0 auto;width:46px}.chip .em svg{width:46px;height:46px}
.ct{display:flex;flex-direction:column;min-width:0;line-height:1.2;font-size:15px}.pn{font:800 17px var(--head);white-space:nowrap}.nm{font-weight:700}.cws{display:block;font-size:13px;color:var(--muted)}.cw+.cw:before{content:' · '}
.hrt{margin-left:auto;font-size:22px;color:#D6CFC0;transition:color .3s,transform .3s}
.chip.picked{background:#FFE9B0;box-shadow:0 0 0 4px var(--acc2)}.chip.picked .hrt,.ch.picked .hrt{color:var(--acc);transform:scale(1.2)}
.sacts{display:flex;gap:8px;flex:0 0 auto}
.act{font:700 15px var(--font);min-height:46px;padding:0 16px;border:2.5px solid var(--ink);border-radius:14px;background:#fff;color:var(--ink);cursor:pointer}.act:hover{background:#E8EEFB}.act.vs-copied{background:#DFF3E2}
.js .strip .sacts{display:flex}html:not(.js) .sacts,html:not(.js) .pickrow,html:not(.js) .mine{display:none}
.vs-note{margin:0;padding:2px clamp(16px,3.4vw,40px) 6px;max-width:1500px;margin-inline:auto}
/* a plan */
.ohead{max-width:52em;margin-bottom:18px}
.opt h2{font-size:clamp(30px,4vw,54px);font-weight:800;margin-bottom:10px}
.intro{font-size:clamp(18px,1.7vw,22px);margin-bottom:14px}.intro p{margin:0}
.facts{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:10px}
.fact{background:#fff;border:2.5px solid var(--ink);border-radius:99px;padding:8px 18px;font-size:16px;line-height:1.35}.fact b{font-family:var(--head);font-size:17px}
.hdr{margin:22px 0 26px;border-radius:26px;overflow:hidden}
.hdr svg{width:100%;height:clamp(190px,24vw,340px)}
.dgrid{display:grid;grid-template-columns:minmax(0,.82fr) minmax(0,1.4fr);gap:clamp(20px,3.4vw,52px);align-items:start}
.stops{list-style:none;margin:0;padding:0;display:grid;gap:6px;position:relative}
.stop{display:grid;grid-template-columns:34px minmax(0,1fr);gap:14px;padding:10px 6px 12px 0;position:relative;--t:clamp(0,calc((var(--p) - var(--a))/.06),1)}
.stop:before{content:'';position:absolute;left:16px;top:42px;bottom:-14px;width:3px;background:var(--ink);opacity:.18}.stop:last-child:before{display:none}
.bd{width:34px;height:34px;border-radius:50%;border:3.5px solid var(--ink);background:#fff;display:grid;place-items:center;transform:scale(calc(.78 + .22*var(--t)));margin-top:3px}
.bd i{width:18px;height:18px;border-radius:50%;background:var(--acc2);opacity:var(--t);transform:scale(var(--t))}
.stop h3{font-size:clamp(20px,2vw,25px);font-weight:800;margin-bottom:4px}.tm{display:inline-block;background:var(--ink);color:#fff;border-radius:10px;padding:2px 10px;font-size:.85em;margin-right:4px}
.sb p{margin:0 0 .4em;font-size:17px}.sb p:last-child{margin:0}
.stage{position:sticky;top:112px;align-self:start}
.dpic svg.t{display:none}.dpic svg.w{max-height:calc(100vh - 150px)}
.good{margin-top:22px;max-width:50em;background:#fff;border:2.5px dashed var(--ink);border-radius:18px;padding:14px 20px}.good p{margin:0}
.pickrow{margin-top:22px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.pick{display:inline-flex;align-items:center;gap:12px;min-height:58px;padding:0 26px 0 20px;border:3px solid var(--ink);border-radius:99px;background:#fff;color:var(--ink);font:800 21px var(--head);cursor:pointer;transition:background .3s,transform .2s,box-shadow .3s}
.pick:hover{background:#FFF1C9}.pick .h{font-size:26px;color:#D6CFC0;transition:color .3s,transform .4s}
.pick[aria-pressed=true]{background:var(--acc);color:#fff;box-shadow:0 5px 0 var(--ink)}.pick[aria-pressed=true] .h{color:#fff;transform:scale(1.25)}
.pick[aria-pressed=true] .pl:after{content:' ✓'}
.ps{font-weight:700;color:var(--muted)}
.heart{position:fixed;pointer-events:none;z-index:70;color:var(--acc);font-size:22px}
/* the comparison */
.cmp.dark{color:#EAF1F6}.cmp.dark .prose{color:#EAF1F6}
.cmpgrid{display:grid;gap:18px;margin-top:20px}
.crow{display:grid;grid-template-columns:150px repeat(${n},minmax(0,1fr));gap:18px;align-items:start}
.crow.chs{align-items:center}.ch{display:flex;align-items:center;justify-content:center;gap:10px;font:800 22px var(--head);border-bottom:4px solid transparent;padding-bottom:6px}.ch .em svg{width:54px;height:54px}.ch .hrt{margin-left:4px}.ch.picked{border-color:var(--acc2)}
.rl{font:800 26px var(--head);align-self:center}
.cell{text-align:center;padding:8px;border-radius:18px}.cell.picked{background:rgba(242,185,59,.16);box-shadow:0 0 0 3px var(--acc2)}
.gs{display:flex;justify-content:center;gap:10px}.gau{width:clamp(70px,10.5vw,150px);height:auto}.gw{text-align:center}.gw span{display:block;font:700 14px var(--font);margin-top:2px}
.cell p{margin:6px 0 0;font-size:17px;line-height:1.35}
.legend{margin:16px 0 0;font:700 15px var(--font);opacity:.8}
.mine{margin-top:26px;background:#fff;border:3px solid var(--ink);border-radius:20px;padding:18px 22px}.mine-h{font:800 15px var(--font);letter-spacing:.12em;text-transform:uppercase;color:var(--acc);margin:0 0 4px}.mine-t{font:800 clamp(22px,2.6vw,30px) var(--head);margin:0 0 12px}.macts{display:flex;gap:8px;flex-wrap:wrap}
footer{color:var(--muted);font-size:14px}footer p{margin:10px 0 0}.board-chip{display:inline-block;font:600 12px var(--font);background:#fff;border:1.5px solid var(--ink);border-radius:99px;padding:5px 12px}
@keyframes run{0%{transform:translateY(0);opacity:0}8%{opacity:1}92%{opacity:1}100%{transform:translateY(var(--run,260px));opacity:0}}
.motion-on .play .lp.run{animation-name:run;animation-timing-function:linear;animation-iteration-count:infinite}
@media(max-width:860px){
  body{font-size:17px}
  .hero-grid,.dgrid{grid-template-columns:minmax(0,1fr)}
  .strip-in{padding:6px 10px;gap:0}.chips{gap:6px}.chip{padding:4px 8px 4px 6px;gap:6px;min-height:50px;border-radius:14px}.chip .em,.chip .em svg{width:34px;height:34px}.ct{font-size:14px}.nm,.cws{display:none}.pn{font-size:16px}.hrt{font-size:18px}
  .sacts{display:none!important}
  .stage{position:static;order:-1}.dpic svg.w{display:none}.dpic svg.t{display:block;max-width:420px;margin:0 auto}
  .crow{grid-template-columns:minmax(0,1fr) repeat(${n},minmax(0,1fr));gap:8px}.rl{font-size:18px}.cell{padding:4px}.cell p{font-size:14px}.ch{flex-direction:column;font-size:16px;gap:2px}.ch .em svg{width:36px;height:36px}.gs{gap:2px}.gau{width:clamp(48px,14vw,72px)}.gw span{font-size:12px}
  .pick{width:100%;justify-content:center}
}
@media print{.strip,.msw,.sacts,.pickrow,.mine{display:none!important}}
${piece.css || ''}`;

  const js = `(function(){
var CFG=${JSON.stringify(cfg)},VA=window.VA,S=VAState(CFG.key);
var panels=[].slice.call(document.querySelectorAll('.opt')),days=panels.map(function(p){return p.querySelector('.dayw')}),stages=panels.map(function(p){return p.querySelector('.stage .pic')}),
  hdrs=panels.map(function(p){return p.querySelector('.hdr')}),cmpEl=document.querySelector('.cmpgrid'),cmpSec=document.getElementById('compare'),strip=document.querySelector('.strip'),heroPic=document.querySelector('.hero .scene');
var N=CFG.n,cur=-1;
function picked(){var v=S.get('pick');return v==null?-1:+v}
function paint(){var p=picked();
  [].forEach.call(document.querySelectorAll('.pick'),function(b){var i=+b.getAttribute('data-mark'),on=i===p;b.setAttribute('aria-pressed',on?'true':'false');b.parentNode.querySelector('.ps').textContent=on?'Picked. It shows in the strip above.':''});
  [].forEach.call(document.querySelectorAll('.chip'),function(c){c.classList.toggle('picked',+c.getAttribute('data-chip')===p)});
  [].forEach.call(document.querySelectorAll('.ch,.cell'),function(c){c.classList.toggle('picked',+c.getAttribute('data-col')===p)});
  document.getElementById('minet').textContent=p<0?'Nothing picked yet.':CFG.names[p];
  [].forEach.call(document.querySelectorAll('[data-copy-pick]'),function(b){b.disabled=p<0;b.style.opacity=p<0?.5:1});
  var ns=document.getElementById('nosave');if(ns){ns.textContent=S.note();ns.hidden=S.ok}}
function hearts(btn){if(!VA.motion()||!btn.animate)return;var b=btn.getBoundingClientRect();
  for(var j=0;j<8;j++){var h=document.createElement('i');h.className='heart';h.textContent='♥';h.style.left=(b.left+20+Math.random()*(b.width-40))+'px';h.style.top=(b.top+b.height/2)+'px';document.body.appendChild(h);
    var a=h.animate([{transform:'translate(0,0) scale(.6)',opacity:1},{transform:'translate('+((Math.random()-.5)*60)+'px,'+(-50-Math.random()*50)+'px) scale(1.2)',opacity:0}],{duration:900+Math.random()*400,easing:'ease-out'});a.onfinish=(function(q){return function(){q.remove()}})(h)}}
// a plan's day builds: from nothing to the whole day over about 2 s
function build(i,ms){var el=days[i];el._arrived=true;if(el._io){el._io.disconnect();el._io=null}VA.play(el,0,1,ms||2300)}
function buildCmp(){cmpEl._arrived=true;if(cmpEl._io){cmpEl._io.disconnect();cmpEl._io=null}VA.play(cmpEl,0,1,2300)}
function arriveWhen(el,target,fn,th){if(!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.disconnect();target._io=null;target._arrived=true;fn()}})},{threshold:th});io.observe(el);target._io=io}
function pick(i){var on=picked()!==i;S.set('pick',on?i:null);paint();if(on){hearts(document.querySelector('.pick[data-mark="'+i+'"]'));build(i,2300)}}
function copyPick(btn){var p=picked();if(p<0)return;VAState.copy(CFG.copy[p],btn)}
document.addEventListener('click',function(e){var t=e.target.closest('.pick,[data-reset],[data-copy-pick]');if(!t)return;
  if(t.classList.contains('pick'))pick(+t.getAttribute('data-mark'));
  else if(t.hasAttribute('data-reset')){S.reset();paint()}
  else copyPick(t)});
paint();S.on(paint);
if(VA.motion()){days.forEach(function(el,i){VA.setP(el,0);arriveWhen(stages[i],el,function(){VA.play(el,0,1,2300)},.4)});VA.setP(cmpEl,0);arriveWhen(cmpEl,cmpEl,function(){VA.play(cmpEl,0,1,2300)},.3);
  hdrs.forEach(function(h){VA.arrive(h,{ms:2200,threshold:.3})});if(heroPic)VA.arrive(heroPic,{ms:2400,threshold:.3})}
VA.onMotion(function(v){if(!v){days.concat([cmpEl]).forEach(function(el){if(el._io){el._io.disconnect();el._io=null}VA.setP(el,1)})}});
VA.addSwitch();VA.loops('.scene');
function sh(){return strip.offsetHeight}
function toEl(el,instant){var r=el.getBoundingClientRect(),y=scrollY+r.top-sh()-16;window.scrollTo({top:Math.max(0,y),behavior:instant||!VA.motion()?'instant':'smooth'})}
VA.register({count:N+1,
  go:function(i){cur=i;if(i<N){var el=stages[i];toEl(el,true);build(i,2300)}else{toEl(cmpEl,true);buildCmp()}},
  stage:function(i){return i<N?stages[i]:cmpEl},
  label:function(i){return i<N?CFG.names[i]:'The comparison'},
  index:function(){var mid=innerHeight/2,best=-1,bd=1e9;panels.concat([cmpSec]).forEach(function(s,i){var r=s.getBoundingClientRect(),d=r.top<=mid&&r.bottom>=mid?0:Math.min(Math.abs(r.top-mid),Math.abs(r.bottom-mid));if(d<bd){bd=d;best=i}});return best}});
})();`;

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(piece.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="${fontsUrl}" rel="stylesheet">
<style>${sceneCss}${playCss}${stateCss}${css}</style></head><body>
<header class="hero"><div class="wrap hero-grid"><div><p class="kicker">${esc(hero.kicker)}</p><h1>${esc(hero.title)}</h1><div class="lede">${hero.lede}</div></div>
<div class="scene pic hero-scene" style="--p:1">${hero.scene()}</div></div></header>
${strip}
<main>${body}</main>
<script>${playJs}</script><script>${stateJs}</script><script>${js}</script></body></html>`;
  return addSources(html, loadSources(piece.text || piece.id), { ink: 'var(--ink)', accent: 'var(--acc)', font: 'var(--font)' });
}
