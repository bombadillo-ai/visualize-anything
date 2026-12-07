// Page style: EXPLORER. One big drawn picture of a thing, numbered tags (hotspots) on its parts. Choosing a part plays the
// picture to that part over ~2 s (the rest dims, the part lifts, a leader draws to its tag) and opens the part's card beside
// the picture (desktop) or below it (phone). The card has its own picture (what the text says about the part) and the text.
// Intro and closing sections sit above and below the stage. Nothing is saved.
//
// Piece format (piece.js default export):
//   { id, style: 'explorer', text?, lookName, board: {art, creativity, motion}, title, source,
//     fonts: ['Family:wght@400;700'], extraCss?: '…',
//     theme: { bg, paper, ink, accent, accent2, ok, muted, headFont, bodyFont, hotFont },   // all optional
//     hero: { kicker, title, sub, html, scene? (a small picture beside the words) },
//     stage: { scene: () => svg, w, h,              // the ONE big picture, viewBox w x h. Each part may have an overlay inside it:
//              // <g class="ov" data-part="i" style="--p:1">…</g> (hidden unless that part is open; the shell tweens its own --p 0 -> 1)
//              hint?: 'Choose a numbered tag…' },     // shown with scripts on until a part is open
//     parts: [ { num?, head, html, scene: () => svg (the card's picture, built when the part opens),
//                hot: [x, y]       (the tag's centre in the stage's viewBox units),
//                tone?: 'yel'|'red'|'green',
//                focus: [x, y, w, h] (the part of the stage a phone crops to),
//                range?: [from, to]  (OPTIONAL: also play the stage's own --p over this range when the part opens) } ],
//     closing?: { head, html, scene }   (OPTIONAL: a last section below the stage, with its own picture that builds when it arrives)
//     outro: { head, html, tone? } }
// Contract (STYLES.md): every sentence readable with scripts off (finished picture, every part's text stacked in order, all --p:1);
// each part opening builds its pictures over ~2.2 s; Motion switch; VA.register makes each part a beat (go(i) opens part i);
// keys: left/right step parts, Escape closes; tags are buttons >= 44 px; phone crops the stage to the part.
import { esc } from '../kit/hand.js';
import { credit } from '../kit/page.js';
import { sceneCss } from '../kit/scene.js';
import { playCss, playJs } from '../kit/play.js';
import { boardChip } from '../kit/page.js';
import { addSources, loadSources } from '../kit/sources.js';

export default async function explorer(piece) {
  const th = { bg: '#EEF2F6', paper: '#FFFFFF', ink: '#111111', accent: '#1A4D8F', accent2: '#E4002B', ok: '#00A651', muted: '#4A5560', headFont: "'Archivo Narrow', Arial, sans-serif", bodyFont: "'Inter', Arial, sans-serif", hotFont: "'Archivo Black', Arial, sans-serif", ...(piece.theme || {}) };
  const fontsUrl = 'https://fonts.googleapis.com/css2?' + (piece.fonts || []).map((f) => 'family=' + f).join('&') + '&display=swap';
  const { stage, parts, hero, outro, closing } = piece, W = stage.w, H = stage.h, n = parts.length;
  const cfg = { n, vb: [0, 0, W, H], focus: parts.map((p) => p.focus || null), hot: parts.map((p) => p.hot), range: parts.map((p) => p.range || null) };
  const pct = (v, t) => (v / t * 100).toFixed(3) + '%';

  const hots = parts.map((p, i) => `<button class="hot ${p.tone || 'yel'}" type="button" data-hot="${i}" data-x="${p.hot[0]}" data-y="${p.hot[1]}" style="left:${pct(p.hot[0], W)};top:${pct(p.hot[1], H)}" aria-label="Part ${i + 1}: ${esc(p.head)}"><span>${p.num || i + 1}</span></button>`).join('');
  const cards = parts.map((p, i) => `<li class="part" id="p${i + 1}" data-i="${i}"><div class="phead"><span class="pnum ${p.tone || 'yel'}">${p.num || i + 1}</span><h2>${esc(p.head)}</h2></div>
    <div class="pic scene" style="--p:1">${p.scene()}</div><div class="ptxt">${p.html}</div>
    <div class="acts"><button class="nextp" type="button" data-next>${i < n - 1 ? 'Next part →' : 'Close this part'}</button></div></li>`).join('');
  const chips = parts.map((p, i) => `<button class="chip ${p.tone || 'yel'}" type="button" data-chip="${i}" aria-label="Part ${i + 1}: ${esc(p.head)}">${p.num || i + 1}</button>`).join('');

  const css = `
:root{--bg:${th.bg};--paper:${th.paper};--ink:${th.ink};--acc:${th.accent};--acc2:${th.accent2};--ok:${th.ok};--muted:${th.muted};--head:${th.headFont};--body:${th.bodyFont};--hotf:${th.hotFont};--yel:#FFD23F}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 var(--body);-webkit-text-size-adjust:100%}
.wrap{max-width:1560px;margin:0 auto;padding:0 clamp(16px,3vw,40px)}
h1,h2{font-family:var(--head);margin:0;line-height:1.08;text-transform:uppercase}
p{margin:0 0 .75em}
.intro{background:var(--paper);border-bottom:6px solid var(--ink);padding:clamp(26px,5vw,64px) 0 clamp(20px,3vw,36px)}
.intro-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:clamp(18px,3vw,48px);align-items:center}
.kicker{font:700 clamp(15px,1.7vw,19px) var(--head);letter-spacing:.14em;text-transform:uppercase;color:var(--acc2);margin:0 0 12px}
.intro h1{font:400 clamp(38px,6vw,82px)/1.02 var(--hotf);text-transform:none;letter-spacing:0}
.sub{font:700 clamp(19px,2.3vw,28px) var(--head);text-transform:uppercase;color:var(--acc);margin:12px 0 18px}
.lede{font-size:clamp(17px,1.5vw,20px);max-width:38em}.lede em{color:var(--muted)}
.intro .pic svg{display:block;width:100%;height:auto}
.xs{padding:clamp(18px,3vw,40px) 0 clamp(26px,4vw,56px)}
.xgrid{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:clamp(18px,3vw,48px);align-items:start}
.xpic{width:100%}
.stage{position:relative}.stage svg{display:block;width:100%;height:auto}
.ov{display:none}.js .ov.on{display:inline}
.hots{display:none}.js .hots{display:block}
.hot{position:absolute;transform:translate(-50%,-50%);width:max(46px,7.6%);aspect-ratio:1;min-width:46px;min-height:46px;border-radius:50%;border:4px solid var(--ink);background:var(--yel);color:var(--ink);font:400 22px/1 var(--hotf);cursor:pointer;padding:0;display:grid;place-items:center;box-shadow:0 3px 0 rgba(0,0,0,.28);transition:transform .2s,background .2s,color .2s}
.hot.red{background:var(--acc2);color:#fff}.hot.green{background:var(--ok);color:#fff}
.hot:hover{transform:translate(-50%,-50%) scale(1.1)}
.hot.sel{background:var(--ink);color:#fff;transform:translate(-50%,-50%) scale(1.14)}
.hot:focus-visible,.chip:focus-visible,.nextp:focus-visible{outline:4px solid #2F6FDE;outline-offset:3px}
.motion-on .hot:not(.sel)::after{content:'';position:absolute;inset:-9px;border-radius:50%;border:3px solid var(--ink);opacity:0;animation:ring 2.4s ease-out infinite}
.hot:nth-child(2)::after{animation-delay:.3s!important}.hot:nth-child(3)::after{animation-delay:.6s!important}.hot:nth-child(4)::after{animation-delay:.9s!important}.hot:nth-child(5)::after{animation-delay:1.2s!important}.hot:nth-child(6)::after{animation-delay:1.5s!important}.hot:nth-child(7)::after{animation-delay:1.8s!important}
@keyframes ring{0%{transform:scale(.82);opacity:.7}100%{transform:scale(1.35);opacity:0}}
.panel{min-width:0;position:sticky;top:10px;align-self:start}
.clos{background:var(--paper);border-top:6px solid var(--ink);padding:clamp(24px,4vw,52px) 0}
.clos-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:clamp(18px,3vw,48px);align-items:center}
.clos h2{font-size:clamp(28px,3.6vw,46px);margin-bottom:14px}
.clos .pic svg{display:block;width:100%;height:auto}
.hint{display:none;background:var(--yel);border:4px solid var(--ink);border-radius:14px;padding:22px 26px;font:700 clamp(20px,2.2vw,28px)/1.2 var(--head);text-transform:uppercase;margin-bottom:16px}
.js .hint{display:block}.js .hint.gone{display:none}
.parts{list-style:none;margin:0;padding:0}
.js .part{display:none}.js .part.on{display:block;animation:cardin .5s both}
@keyframes cardin{from{opacity:0;transform:translateY(14px)}}
.still .part.on{animation:none}
.part{background:var(--paper);border:4px solid var(--ink);border-radius:16px;padding:clamp(14px,2vw,26px);margin:0 0 22px}
.phead{display:flex;gap:14px;align-items:center;margin-bottom:12px}
.phead h2{font-size:clamp(26px,3vw,40px);font-weight:700}
.pnum{flex:0 0 auto;width:52px;height:52px;border-radius:50%;border:4px solid var(--ink);display:grid;place-items:center;font:400 24px/1 var(--hotf);background:var(--yel)}
.pnum.red{background:var(--acc2);color:#fff}.pnum.green{background:var(--ok);color:#fff}
.part .pic{background:#F6F8FA;border:3px solid var(--ink);border-radius:10px;padding:8px;margin-bottom:16px}
.part .pic svg{display:block;width:100%;height:auto}
.ptxt{font-size:17px;max-width:46em}.ptxt strong{background:linear-gradient(transparent 55%,#FFE88A 55%)}
.acts{margin-top:14px}
.nextp{display:none;font:700 17px var(--head);text-transform:uppercase;letter-spacing:.05em;min-height:48px;padding:0 22px;border:3px solid var(--ink);border-radius:12px;background:var(--ink);color:#fff;cursor:pointer}
.js .nextp{display:inline-block}.nextp:hover{background:var(--acc)}
.chips{display:none}
.outro{background:var(--acc);color:#fff;padding:clamp(26px,4vw,56px) 0;border-top:6px solid var(--ink)}
.outro h2{font-size:clamp(28px,4vw,50px);margin-bottom:12px;color:var(--yel)}
.outro .ot{max-width:42em;font-size:clamp(18px,2vw,24px);font-weight:600}.outro strong{color:#fff}
footer{padding:22px 0 70px;color:var(--muted);font-size:14px}footer p{margin:10px 0 0}
.board-chip{display:inline-block;font:600 12px var(--body);background:#fff;border:1.5px solid var(--ink);border-radius:99px;padding:5px 12px}
@media(max-width:860px){
  body{font-size:16.5px}
  .intro-grid,.xgrid{grid-template-columns:minmax(0,1fr)}
  .xpic{max-width:100%}.panel{position:static}.clos-grid{grid-template-columns:minmax(0,1fr)}
  .js .chips{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:0 0 14px}
  .chip{width:46px;height:46px;border-radius:50%;border:3px solid var(--ink);background:var(--yel);font:400 20px/1 var(--hotf);cursor:pointer;padding:0;color:var(--ink)}
  .chip.red{background:var(--acc2);color:#fff}.chip.green{background:var(--ok);color:#fff}.chip.sel{background:var(--ink);color:#fff}
  .hint{font-size:19px;padding:16px 18px}
}
@media print{.msw,.hots,.chips,.nextp{display:none!important}}
${piece.extraCss || ''}`;

  const js = `(function(){
var CFG=${JSON.stringify(cfg)},VA=window.VA,n=CFG.n;
var parts=[].slice.call(document.querySelectorAll('.part')),hots=[].slice.call(document.querySelectorAll('.hot')),chips=[].slice.call(document.querySelectorAll('.chip'));
var ovs=[].slice.call(document.querySelectorAll('.ov')),stage=document.querySelector('.stage'),grid=document.querySelector('.xgrid'),sv=stage.querySelector('svg'),hint=document.querySelector('.hint');
var panel=document.querySelector('.panel'),phone=window.matchMedia('(max-width:860px)'),cur=-1,vb=CFG.vb.slice();
function motionOn(){return VA.motion()}
function placeHots(){hots.forEach(function(h){var x=+h.dataset.x,y=+h.dataset.y;
  h.style.left=((x-vb[0])/vb[2]*100)+'%';h.style.top=((y-vb[1])/vb[3]*100)+'%';
  var out=x<vb[0]||x>vb[0]+vb[2]||y<vb[1]||y>vb[1]+vb[3];h.style.visibility=out?'hidden':'visible'})}
// phone: crop the stage to the part (its viewBox), so the label's lines stay readable
function crop(i){var f=i>=0?CFG.focus[i]:null;
  if(phone.matches&&f){var pad=28,x=f[0]-pad,y=f[1]-pad,w=f[2]+2*pad,h=f[3]+2*pad,b=CFG.vb;
    var ar=0.78;if(w/h>1/ar*1.4){}  /* keep the crop at least as tall as it is wide / 1.6 */
    if(h<w/1.6){var nh=w/1.6;y-=(nh-h)/2;h=nh}
    w=Math.min(w,b[2]);h=Math.min(h,b[3]);x=Math.max(b[0],Math.min(x,b[0]+b[2]-w));y=Math.max(b[1],Math.min(y,b[1]+b[3]-h));vb=[x,y,w,h]}
  else vb=CFG.vb.slice();
  sv.setAttribute('viewBox',vb.map(function(v){return +v.toFixed(1)}).join(' '));placeHots()}
function arrived(){if(stage._io&&!stage._arrived){stage._io.disconnect();stage._arrived=true;VA.setP(stage,1)}}
function reveal(i){var r=stage.getBoundingClientRect(),y=r.top+scrollY+(phone.matches?0:(CFG.hot[i][1]/CFG.vb[3])*r.height-innerHeight/2);
  window.scrollTo({top:Math.max(0,y),behavior:motionOn()&&!phone.matches?'smooth':'instant'})}
function mark(i){parts.forEach(function(p,j){p.classList.toggle('on',j===i)});hots.forEach(function(h,j){h.classList.toggle('sel',j===i)});chips.forEach(function(h,j){h.classList.toggle('sel',j===i)});
  hint.classList.toggle('gone',i>=0)}
function open(i,o){o=o||{};if(i<0||i>=n)return;cur=i;arrived();mark(i);
  ovs.forEach(function(v,j){v.classList.toggle('on',j===i);if(j!==i)VA.setP(v,0)});
  crop(i);
  var pic=parts[i].querySelector('.pic'),r=CFG.range[i];
  VA.play(ovs[i],0,1,2200);VA.play(pic,0,1,2200);
  if(r)VA.play(stage,r[0],r[1],2200);
  if(o.reveal)reveal(i)}
function close(){cur=-1;mark(-1);ovs.forEach(function(v){v.classList.remove('on');VA.setP(v,0)});crop(-1)}
document.addEventListener('click',function(e){var t=e.target.closest('[data-hot],[data-chip],[data-next]');if(!t)return;
  if(t.hasAttribute('data-next')){if(cur<n-1)open(cur+1,{reveal:true});else close();return}
  open(+(t.getAttribute('data-hot')||t.getAttribute('data-chip')),{reveal:phone.matches&&t.hasAttribute('data-chip')})});
document.addEventListener('keydown',function(e){if(e.altKey||e.ctrlKey||e.metaKey)return;var tg=e.target&&e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT')return;
  if(e.key==='ArrowRight'){e.preventDefault();open(Math.min(n-1,cur+1),{reveal:true})}
  else if(e.key==='ArrowLeft'){e.preventDefault();open(Math.max(0,cur-1),{reveal:true})}
  else if(e.key==='Escape'&&cur>=0){close()}});
phone.addEventListener('change',function(){crop(cur)});
VA.arrive(stage,{ms:2200});
VA.addSwitch();VA.loops('.scene');
var cl=document.querySelector('.clpic');if(cl)VA.arrive(cl,{ms:2200});
var hs=document.querySelector('.intro .scene');if(hs)VA.arrive(hs,{ms:2200});
crop(-1);
VA.register({count:n,go:function(i){open(i,{reveal:true})},stage:function(i){return phone.matches?parts[i].querySelector('.pic'):panel},label:function(i){return parts[i].querySelector('h2').textContent},index:function(){return cur}});
})();`;

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(piece.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="${fontsUrl}" rel="stylesheet">
<style>${sceneCss}${playCss}${css}</style></head><body>
<header class="intro"><div class="wrap intro-grid"><div><p class="kicker">${esc(hero.kicker)}</p><h1>${esc(hero.title)}</h1><p class="sub">${esc(hero.sub)}</p><div class="lede">${hero.html}</div></div>
${hero.scene ? `<div class="scene pic" style="--p:1">${hero.scene()}</div>` : ''}</div></header>
<main><section class="xs" aria-label="The picture, part by part"><div class="wrap xgrid">
<div class="xpic"><div class="stage scene" style="--p:1">${stage.scene()}<div class="hots">${hots}</div></div></div>
<div class="panel"><p class="hint">${esc(stage.hint || 'Choose a numbered tag on the picture to open that part.')}</p><nav class="chips" aria-label="Parts">${chips}</nav><ol class="parts">${cards}</ol></div>
</div></section>
${closing ? `<section class="clos" aria-label="${esc(closing.head)}"><div class="wrap clos-grid"><div><h2>${esc(closing.head)}</h2><div class="ct">${closing.html}</div></div><div class="pic scene clpic" style="--p:1">${closing.scene()}</div></div></section>` : ''}
<section class="outro"><div class="wrap"><h2>${esc(outro.head)}</h2><div class="ot">${outro.html}</div></div></section></main>
<footer><div class="wrap">${boardChip(piece.board, 'Explorer', piece.lookName)}${credit(piece.source)}</div></footer>
<script>${playJs}</script><script>${js}</script></body></html>`;
  return addSources(html, loadSources(piece.text || piece.id), { ink: 'var(--ink)', accent: 'var(--acc)', font: 'var(--body)' });
}
