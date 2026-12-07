// Page style: INFOGRAPHIC / POSTER. One tall designed sheet: a title band with a hero picture and headline numbers,
// then a grid of panels (wide, two-up, three-up) tied together by a spine down the left edge. Each panel is a picture
// with its words beside it and BIG numbers as heroes. At a glance the sheet is the whole argument; the motion is what
// makes it a page, not a print:
//   - every panel is a time-played scene (library/kit/play.js): it arrives UNBUILT and builds over ~2.2 s when it scrolls
//     into view (bars grow, lines draw on, slices drop, numbers count up, words rise), then ambient loops keep it alive;
//   - the spine (a double gold rule) fills as you scroll and its nodes light up as each row is reached;
//   - "Play all" clears the sheet and rebuilds it top to bottom, scrolling to each panel in turn (any wheel, key or touch stops it);
//   - the Motion switch turns it all off (the board's Motion setting wins over Reduce Motion): every panel rests finished.
// With scripts off: the finished sheet, every word.
//
// PIECE FORMAT (pieces/<id>/piece.js default export; nothing about any one text lives in this file):
//   { id, style: 'poster', text?, lookName, board: { art, creativity, motion }, title, source, fonts: ['Family+Name:wght@400;700'],
//     palette: { page, sheet, rule, rule2, ink, accent, muted, bandBg, bandInk },        // CSS colours
//     typo: { display, body },                                                           // CSS font-family lists
//     extraCss?, extraJs?,
//     band: { kicker, title, sub, lede (html), scene: () => '<svg…>', mouse?: true,      // mouse: groups with class="mx" style="--d:60" drift with the pointer
//             stats: [{ to, from?, a?, b?, prefix?, suffix?, label }] },                 // headline numbers that count up (the first screen)
//     panels: [ Panel, … ] }                                                              // in reading order; the last may be the finale
//   Panel: { id, label (the beat's name), cols (1-12, grid span), node?: true (starts a row: lights a spine node),
//            num?, head?, kicker?, bg, ink, dark?, accent?, layout?: 'side' | 'flip' | 'stack',   // side: picture left (1.55fr) | flip: picture right | stack: picture on top
//            scene?: () => '<svg…>',
//            big?: [{ to, from?, a?, b?, prefix?, suffix?, label, ink? }],              // hero numbers in the words column
//            blocks?: [html…],                                                           // short text blocks, each rises in as the panel builds
//            body?: html }                                                               // custom html under the words (replaces nothing; e.g. a row of tiles)
//   Scenes are functions returning an <svg> (library/kit/scene.js). A scene's motion windows are in the panel's --p (0 → 1 over time).
//   Counting numbers: SVG or HTML elements with data-num="from,to,a,b" data-prefix data-suffix (formatted with commas here).
//   Scene classes this shell adds: .gy / .gx (mv(..., { cls: 'gy', origin: [x, y] }) grows a group up / sideways from its base using
//   the scene's own --e), the loop kind 'spin' (loop(inner, 'spin', { origin: '50% 50%' })), and .mx for pointer drift.
// REUSE: a "mixed" style can import { renderPanel, posterCss, posterJs } and drop panels into its own page: renderPanel(panel, i, ctx)
//   returns one <section class="panel scene">; posterCss(piece) and posterJs are the style's CSS and script (they expect window.VA from kit/play.js).
import { esc } from '../kit/hand.js';
import { credit } from '../kit/page.js';
import { sceneCss } from '../kit/scene.js';
import { playCss, playJs } from '../kit/play.js';
import { boardChip } from '../kit/page.js';
import { addSources, loadSources } from '../kit/sources.js';

const fmt = (v) => Math.round(+v).toLocaleString('en-US');
const rv = (a, b) => `style="--a:${a};--b:${b}"`;
const num = (n) => `data-num="${n.from ?? 0},${n.to},${n.a ?? 0.1},${n.b ?? 0.6}" data-prefix="${esc(n.prefix || '')}" data-suffix="${esc(n.suffix || '')}"`;
const numText = (n) => `${esc(n.prefix || '')}${fmt(n.to)}${esc(n.suffix || '')}`;

// One panel of the sheet. i: its beat index (the band is beat 0). ctx.total: how many beats.
export function renderPanel(p, i) {
  const layout = p.layout || 'side';
  const vars = [`--cols:${p.cols || 12}`, p.bg && `--bg:${p.bg}`, p.ink && `--ink:${p.ink}`, p.accent && `--acc:${p.accent}`].filter(Boolean).join(';');
  const big = (p.big || []).map((n, k) => `<div class="big rv" style="--a:${0.06 + k * 0.08};--b:${0.34 + k * 0.08}${n.ink ? `;--bi:${n.ink}` : ''}"><b ${num(n)}>${numText(n)}</b><span>${esc(n.label || '')}</span></div>`).join('');
  const blocks = (p.blocks || []).map((h, k) => `<div class="blk rv" ${rv(0.05 + k * 0.08, 0.3 + k * 0.08)}>${h}</div>`).join('');
  return `<section class="panel scene ${layout}${p.dark ? ' dark' : ''}" id="${esc(p.id)}" data-i="${i}" data-label="${esc(p.label || p.head || '')}"${p.node ? ' data-node="1"' : ''} style="${vars};--p:1">
    ${p.head ? `<div class="ph">${p.num ? `<span class="pn">${esc(p.num)}</span>` : ''}${p.kicker ? `<p class="pk">${esc(p.kicker)}</p>` : ''}<h2>${esc(p.head)}</h2></div>` : ''}
    ${p.scene ? `<div class="pic">${p.scene()}</div>` : ''}
    <div class="pt">${big ? `<div class="bigs">${big}</div>` : ''}${p.body || ''}${blocks}</div>
  </section>`;
}

export const posterCss = (piece) => {
  const c = piece.palette || {};
  const t = piece.typo || {};
  return `
:root{--page:${c.page || '#0E1214'};--sheet:${c.sheet || '#F6F7F2'};--rule:${c.rule || '#C9A24B'};--rule2:${c.rule2 || '#E8C766'};--ink:${c.ink || '#0E1214'};--acc:${c.accent || '#0F5F63'};--muted:${c.muted || '#4A5757'};--band-bg:${c.bandBg || '#0E1214'};--band-ink:${c.bandInk || '#F6F7F2'};
  --display:${t.display || "'Source Serif 4',Georgia,serif"};--body:${t.body || "system-ui,sans-serif"};--sx:34px;--gut:96px}
*{box-sizing:border-box}
body{margin:0;background:var(--page);color:var(--ink);font:18px/1.5 var(--body)}
.sheet{max-width:1340px;margin:26px auto;background:var(--sheet);border:4px solid var(--rule);box-shadow:0 0 0 8px var(--page),0 0 0 10px var(--rule),0 30px 70px -20px rgba(0,0,0,.6)}
/* the title band */
.band{position:relative;display:grid;grid-template-columns:1fr 1.02fr;gap:6px 34px;align-items:center;background:var(--band-bg);color:var(--band-ink);padding:40px 44px 30px var(--gut);overflow:hidden}
.band:after{content:'';position:absolute;left:0;right:0;bottom:0;height:6px;background:repeating-linear-gradient(90deg,var(--rule) 0 22px,transparent 22px 30px)}
.band .kick{font:700 15px/1 var(--body);letter-spacing:.22em;text-transform:uppercase;color:var(--rule2);margin:0 0 14px}
.band h1{font:400 clamp(44px,5.3vw,80px)/1 var(--display);margin:0 0 14px;letter-spacing:.005em}
.band .sub{font:600 clamp(19px,1.8vw,24px)/1.25 var(--body);color:var(--rule2);margin:0 0 16px}
.band .lede{font-size:19px;max-width:34em;color:rgba(246,247,242,.88)}.band .lede strong{color:#fff}
.band .lede a.fx{color:inherit}
.band-pic{align-self:center}.band-pic svg{display:block;width:100%;height:auto}
.stats{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,1fr) auto;gap:14px 26px;align-items:end;margin-top:8px;padding-top:18px;border-top:2px solid var(--rule)}
.stat b{display:block;font:400 clamp(44px,5vw,74px)/.95 var(--display);color:var(--rule2)}
.stat span{display:block;font:600 14px/1.25 var(--body);letter-spacing:.08em;text-transform:uppercase;color:rgba(246,247,242,.82);margin-top:6px}
.pa{font:700 15px/1 var(--body);letter-spacing:.06em;text-transform:uppercase;min-height:48px;padding:0 22px;border-radius:0;border:3px solid var(--rule);background:var(--rule);color:#0E1214;cursor:pointer}
.pa:hover{background:var(--rule2)}.pa:focus-visible{outline:3px solid #fff;outline-offset:3px}
.no-js .pa,.still .pa{display:none}
.pa-fixed{position:fixed;left:max(14px,env(safe-area-inset-left,0px));bottom:max(14px,env(safe-area-inset-bottom,0px));z-index:40;border-radius:99px;border-width:0;background:rgba(30,36,51,.9);color:#fff;font-size:13px;letter-spacing:.02em;text-transform:none;padding:0 16px}
.pa-fixed:hover{background:rgba(30,36,51,1)}
/* the grid and its spine */
.sheet-body{position:relative}
.grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:18px;padding:22px 24px 24px var(--gut)}
.spine{position:absolute;left:calc(var(--sx) - 7px);top:0;bottom:0;width:14px;border:3px solid var(--rule);border-top:0;border-bottom:0}
.spine:after{content:'';position:absolute;left:2px;top:0;width:4px;height:var(--sp,100%);background:var(--acc)}
.panel{grid-column:span var(--cols,12);position:relative;display:grid;gap:12px 28px;align-content:start;min-width:0;background:var(--bg,#fff);color:var(--ink);padding:24px 28px 28px;border:3px solid var(--rule);box-shadow:inset 0 0 0 6px var(--bg,#fff),inset 0 0 0 7.5px var(--rule)}
.panel.side{grid-template-columns:1.55fr 1fr}.panel.flip{grid-template-columns:1fr 1.55fr}.panel.flip .pic{order:2}.panel.stack{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr) auto}
.panel .ph{grid-column:1/-1;display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:16px}
.panel h2{font:400 clamp(28px,2.7vw,40px)/1.08 var(--display);margin:0;color:var(--hi,var(--ink))}
.pn{flex:none;display:inline-grid;place-items:center;width:52px;height:52px;background:#0E1214;color:var(--rule2);font:400 32px/1 var(--display);border:3px solid var(--rule)}
.pk{margin:0;font:700 14px/1 var(--body);letter-spacing:.14em;text-transform:uppercase;color:var(--acc)}
.pic{min-width:0;align-self:center}.pic svg{display:block;width:100%;height:auto}
.pt{min-width:0;align-self:center}
.pt p{margin:0 0 12px}.pt p:last-child{margin-bottom:0}
.pt strong{color:var(--acc)}.dark .pt strong{color:var(--rule2)}
.bigs{display:flex;flex-wrap:wrap;gap:14px 30px;margin:6px 0 18px}
.big b{display:block;font:400 clamp(46px,5.2vw,82px)/.95 var(--display);color:var(--bi,var(--acc));white-space:nowrap}
.big span{display:block;font:700 13px/1.2 var(--body);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-top:4px}
.dark .big span{color:rgba(246,247,242,.78)}
.panel[data-node]:before{content:'';position:absolute;left:calc(var(--sx) - 12px - var(--gut));top:30px;width:24px;height:24px;transform:rotate(45deg);background:var(--rule);border:3px solid var(--page);box-shadow:0 0 0 3px var(--rule);transition:background .4s,box-shadow .4s}
.panel[data-node]:after{content:'';position:absolute;left:calc(var(--sx) + 12px - var(--gut));width:calc(var(--gut) - var(--sx) - 12px);top:40px;height:4px;background:var(--rule)}
.js .panel[data-node]:not(.lit):before{background:var(--sheet);box-shadow:0 0 0 3px var(--rule)}
/* build-in: text blocks and numbers rise as the panel builds (--p plays 0 → 1 over time) */
.rv{--t:clamp(0,calc((var(--p) - var(--a,0))/(var(--b,.3) - var(--a,0))),1);opacity:var(--t);transform:translateY(calc((1 - var(--t))*18px))}
.k.gy{transform:scaleY(var(--e))}.k.gx{transform:scaleX(var(--e))}
.mx{transform:translateX(calc((var(--mx,.5) - .5)*var(--d,40)*1px));transition:transform .5s cubic-bezier(.2,.8,.3,1)}
.motion-on .play .lp.spin{animation:spin 80s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
footer{padding:26px 28px 40px var(--gut);color:var(--muted);font-size:14px;border-top:3px solid var(--rule)}footer p{margin:10px 0 0}
.board-chip{display:inline-block;font:600 12px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.04em;padding:6px 10px;border-radius:99px;background:rgba(0,0,0,.07);color:inherit}
${sceneCss}
${playCss}
${piece.extraCss || ''}
@media (max-width:860px){
  :root{--sx:17px;--gut:42px}
  .sheet{margin:0;border-width:0;box-shadow:none}
  .band{grid-template-columns:1fr;padding:26px 16px 22px var(--gut)}
  .band h1{font-size:clamp(38px,11vw,54px)}.band .lede{font-size:17px}
  .stats{grid-template-columns:1fr 1fr;gap:16px}.stats .pa{grid-column:1/-1}
  .grid{gap:14px;padding:14px 10px 16px var(--gut)}.panel .pic{margin:0 -8px}
  .pa-fixed{display:none!important}.msw{position:static!important;display:block;margin:0 auto 24px;font-size:14px!important}
  .panel,.panel.side,.panel.flip{grid-template-columns:1fr;grid-column:1/-1;padding:18px 16px 20px}
  .panel.flip .pic{order:0}
  .pn{width:44px;height:44px;font-size:26px}
  .big b{font-size:clamp(44px,15vw,64px)}
  .panel[data-node]:before{left:calc(var(--sx) - 9px - var(--gut));width:18px;height:18px;top:22px}.panel[data-node]:after{left:calc(var(--sx) + 9px - var(--gut));width:calc(var(--gut) - var(--sx) - 9px);top:29px}
  .spine{width:10px;left:calc(var(--sx) - 5px)}.spine:after{width:2px}
  footer{padding-left:var(--gut)}
}
@media print{.pa,.pa-fixed{display:none!important}.panel{break-inside:avoid}}`;
};

export const posterJs = `(function(){
var VA=window.VA,root=document.documentElement;
function clamp(v){return v<0?0:v>1?1:v}
var panels=[].slice.call(document.querySelectorAll('.scene[data-i]')).sort(function(a,b){return a.getAttribute('data-i')-b.getAttribute('data-i')});
// numbers that count up with a panel (formatted with commas)
function paint(n,p){var d=n.getAttribute('data-num').split(',').map(Number),t=clamp((p-d[2])/((d[3]-d[2])||1));
  n.textContent=(n.getAttribute('data-prefix')||'')+Math.round(d[0]+(d[1]-d[0])*t).toLocaleString('en-US')+(n.getAttribute('data-suffix')||'')}
panels.forEach(function(pn){var ns=[].slice.call(pn.querySelectorAll('[data-num]'));if(!ns.length||!window.MutationObserver)return;
  new MutationObserver(function(){var p=parseFloat(pn.style.getPropertyValue('--p'));if(isNaN(p))p=1;ns.forEach(function(n){paint(n,p)})}).observe(pn,{attributes:true,attributeFilter:['style']})});
VA.addSwitch();VA.loops('.scene');
// every panel arrives unbuilt and builds when it is well in view
panels.forEach(function(pn){VA.arrive(pn,{ms:2200,threshold:.28})});
function claim(pn){if(pn._io){pn._io.disconnect()}pn._arrived=true}
function scrollTo(y,smooth){window.scrollTo({top:Math.max(0,y),behavior:smooth?'smooth':'instant'})}
function topOf(pn,pad){return pn.getBoundingClientRect().top+window.scrollY-(pad==null?12:pad)}
function go(i){var pn=panels[i];claim(pn);scrollTo(i===0?0:topOf(pn),false);VA.play(pn,0,1,2200)}
function index(){var mid=innerHeight*.5,best=0,bd=1e9;panels.forEach(function(pn,i){var r=pn.getBoundingClientRect(),d=r.top<=mid&&r.bottom>=mid?0:Math.min(Math.abs(r.top-mid),Math.abs(r.bottom-mid));if(d<bd){bd=d;best=i}});return best}
VA.register({count:panels.length,go:go,stage:function(i){return panels[i]},label:function(i){return panels[i].getAttribute('data-label')||String(i+1)},index:index});
// Play all: clear each panel as its turn comes, scroll to it, build it, then the next
var btns=[].slice.call(document.querySelectorAll('.pa')),running=false,token=0;
function setBtns(txt){btns.forEach(function(b){b.innerHTML=txt})}
function stop(){if(!running)return;running=false;token++;setBtns('&#9654; Play all')}
function playAll(){if(!VA.motion())return;if(running){stop();return}
  running=true;var my=++token;setBtns('&#9632; Stop');var i=0;scrollTo(0,true);
  function step(){if(my!==token)return;if(i>=panels.length){running=false;setBtns('&#9654; Play all');return}
    var pn=panels[i++];claim(pn);VA.setP(pn,0);
    var r=pn.getBoundingClientRect(),room=Math.max(20,(innerHeight-Math.min(r.height,innerHeight))/2);
    scrollTo(r.top+window.scrollY-room,true);
    setTimeout(function(){if(my!==token)return;VA.play(pn,0,1,2200,{done:function(){setTimeout(step,450)}})},i===1?500:750)}
  setTimeout(step,i===0?350:0)}
btns.forEach(function(b){b.addEventListener('click',playAll)});
['wheel','touchstart','keydown'].forEach(function(e){addEventListener(e,function(ev){if(running&&!(ev.target&&ev.target.closest&&ev.target.closest('.pa')))stop()},{passive:true})});
btns.forEach(function(b){b.hidden=!VA.motion()});VA.onMotion(function(on){btns.forEach(function(b){b.hidden=!on});if(!on)stop()});
// the spine fills as you scroll; each row's node lights when it is reached
var sheetBody=document.querySelector('.sheet-body'),raf=0,nodes=[].slice.call(document.querySelectorAll('.panel[data-node]'));
function tick(){raf=0;if(!sheetBody)return;var r=sheetBody.getBoundingClientRect(),vh=innerHeight;
  sheetBody.style.setProperty('--sp',Math.max(0,Math.min(r.height,vh*.6-r.top)).toFixed(0)+'px');
  nodes.forEach(function(n){n.classList.toggle('lit',n.getBoundingClientRect().top<vh*.7)})}
function want(){if(!raf)raf=requestAnimationFrame(tick)}
addEventListener('scroll',want,{passive:true});addEventListener('resize',want);tick();
// the pointer: groups with class "mx" drift sideways inside [data-mouse]
[].forEach.call(document.querySelectorAll('[data-mouse]'),function(el){function mx(x){var r=el.getBoundingClientRect();el.style.setProperty('--mx',clamp((x-r.left)/r.width).toFixed(3))}
  el.addEventListener('pointermove',function(e){if(VA.motion()&&(e.pointerType==='mouse'||e.buttons))mx(e.clientX)});el.addEventListener('pointerleave',function(){el.style.setProperty('--mx','.5')})});
})();`;

export default async function poster(piece) {
  const fonts = piece.fonts?.length ? `https://fonts.googleapis.com/css2?${piece.fonts.map((f) => 'family=' + f).join('&')}&display=swap` : '';
  const b = piece.band;
  const stats = (b.stats || []).map((n, k) => `<div class="stat rv" ${rv(0.1 + k * 0.1, 0.4 + k * 0.1)}><b ${num(n)}>${numText(n)}</b><span>${esc(n.label)}</span></div>`).join('');
  const band = `<header class="band scene dark" id="top" data-i="0" data-label="${esc(b.label || 'Title')}" style="--p:1">
    <div class="band-text"><p class="kick">${esc(b.kicker)}</p><h1>${esc(b.title)}</h1><p class="sub">${esc(b.sub)}</p><div class="lede">${b.lede}</div></div>
    <div class="band-pic"${b.mouse ? ' data-mouse="1"' : ''}>${b.scene()}</div>
    <div class="stats">${stats}<button class="pa" type="button" hidden>&#9654; Play all</button></div></header>`;
  const body = piece.panels.map((p, k) => renderPanel(p, k + 1)).join('\n');
  const html = `<!doctype html><html lang="en" class="no-js"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(piece.title)}</title><meta name="claude:viewport-fit-sides" content="cover">${fonts ? `<link rel="stylesheet" href="${fonts}">` : ''}<style>${posterCss(piece)}</style></head>
<body><div class="sheet">${band}<div class="sheet-body"><div class="spine" aria-hidden="true"></div><main class="grid">${body}</main></div>
<footer>${boardChip(piece.board, 'Infographic / poster', piece.lookName)}${credit(piece.source)}</footer></div>
<button class="pa pa-fixed" type="button" hidden>&#9654; Play all</button>
<script>document.documentElement.classList.remove('no-js')</script><script>${playJs}</script><script>${posterJs}</script>${piece.extraJs ? `<script>${piece.extraJs}</script>` : ''}</body></html>`;
  return addSources(html, loadSources(piece.text || piece.id));
}
