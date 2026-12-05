// Page style: MIXED. One piece that changes mode as it goes, so a long, varied text gets the right form for each part:
//   a landing page (opening) → a scrolling story (the argument) → an infographic sheet (lists and comparisons) → story again.
// It is the scrolling-story shell (shells/story.js) plus two section types it does not have, and the time player
// (kit/play.js) for the parts that are not driven by scroll. Sources (fx, fxn) come through the story shell. Everything the story shell does still works: pinned
// pictures, the subway line, the page colour bleeding between sections, steps / timeline / compare / finale sections.
//
// The Motion switch is the story's own (.msw); a click on it also calls VA.setMotion, so the time player follows it.
// Motion is on by default and ignores Reduce Motion (the board's Motion setting wins). With no script every picture is
// finished and every panel is in place.
//
// PIECE FORMAT (everything story.js takes, plus):
//   style: 'mixed'
//   mixed: { paper, grid, panel, panelInk, edge, accent, labelFont, bodyFont, bodySize }   // the sheet's look (all optional)
//   sections: story sections (hero | steps | timeline | compare | finale) and
//     { type:'landing', bg, kicker, title, sub, lede(html), brand?, cta?, cue?, feats:[{ label, html, scene }] }
//         a landing-page opening: big headline, a short pitch, a button that scrolls to the first stop, then a row of
//         feature cards, each with a small plate that BUILDS as it arrives. (3 is the design; 2 to 4 work.)
//     { type:'sheet', stop?, num?, kicker?, bg, head, cont?, stamp?, lede?(html), outro?(html),
//       panels:[{ span: 3|4|6|12, wide?, big?, chip?, html, scene }], matrix?:{ cols:[…], rows:[…] } }
//         an infographic sheet: a ruled board "pinned up" behind a grid of panels, each a picture plus its words.
//         span is out of 12 (3 = four across, 4 = three across, 6 = two across, 12 = full width); wide puts the picture
//         beside the words. cont: true continues the previous sheet (same board, no new stamp or unrolling).
//         matrix: panels are listed row by row and sit under column heads and beside row heads (a 2 × 2 and the like);
//         chip is the "row · column" label shown on a phone, where the heads are hidden.
//   Scenes are functions returning an <svg> (kit/scene.js); on a landing card or a panel the scene's --p is PLAYED over
//   ~2.2 s the first time it is well in view (staggered along a row), not tied to the scroll.
//
// Beats (the checker and the tour): every landing card and every panel registers with VA.register, in page order;
// go(i) scrolls to it and starts its build, stage(i) is its picture, index() the one nearest the middle of the screen.
// Story steps sections are not beats: the story's own timing rule audits them.
import story from './story.js';
import { playCss, playJs } from '../kit/play.js';

const mixedCss = (m) => `
:root{--m-paper:${m.paper};--m-grid:${m.grid};--m-panel:${m.panel};--m-ink:${m.panelInk};--m-edge:${m.edge};--m-accent:${m.accent};--m-label:${m.labelFont};--m-body:${m.bodyFont};--m-size:${m.bodySize}}
body{counter-reset:fig}
.lp-btn{display:inline-flex;align-items:center;min-height:48px;padding:0 28px;border-radius:99px;background:var(--m-accent);color:#fff;font:600 17px/1 system-ui,sans-serif;text-decoration:none;box-shadow:0 10px 24px -12px rgba(0,0,0,.5);transition:transform .25s,box-shadow .25s}
.lp-btn:hover{transform:translateY(-2px);box-shadow:0 16px 28px -12px rgba(0,0,0,.55)}.lp-btn:focus-visible{outline:3px solid #2F6FDE;outline-offset:3px}
/* landing */
.landing{padding:clamp(18px,2.6vw,34px) 0 40px}
.lp-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:clamp(12px,2.4vh,26px)}
.lp-brand{font:700 20px var(--m-label);letter-spacing:.1em;text-transform:uppercase;color:var(--m-edge)}
.lp-hero{max-width:1000px}
.landing h1{font-size:clamp(50px,6.4vw,96px);line-height:.95;margin:0 0 6px}
.lp-lede{font-size:clamp(19px,1.7vw,23px);line-height:1.45;max-width:38em;color:var(--body);margin:4px 0 16px}
.lp-lede strong{color:var(--ink)}
.lp-feats{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:clamp(20px,3.4vh,36px)}
.feat{background:var(--m-panel);border:1.5px solid var(--m-edge);border-radius:14px;overflow:hidden;box-shadow:0 22px 40px -26px rgba(30,36,51,.55);display:flex;flex-direction:column;transition:transform .35s,box-shadow .35s}
.feat:hover{transform:translateY(-6px);box-shadow:0 30px 44px -26px rgba(30,36,51,.6)}
.feat .scene{border-bottom:1.5px solid var(--m-edge);background:var(--m-paper)}.feat .scene>svg{display:block;width:100%;height:auto}
.feat-body{padding:14px 20px 20px;font:var(--m-size)/1.5 var(--m-body);color:var(--m-ink)}.feat-body p{margin:0}
.feat-k{font:700 15px var(--m-label)!important;letter-spacing:.1em;text-transform:uppercase;color:var(--m-accent);margin:0 0 6px!important}
.lp-cue{margin:30px 0 0;text-align:center}
.motion-on .lp-cue{animation:cuebob 1.8s ease-in-out infinite}@keyframes cuebob{50%{transform:translateY(8px)}}
/* sheet: the page pins up into a ruled specimen sheet */
.sheet{padding:76px 0 84px;overflow-x:clip}.sheet.cont{padding-top:30px}
.sheet-board{position:absolute;inset:0 0 -1px;z-index:0;background-color:var(--m-paper);
  background-image:linear-gradient(var(--m-grid) 1px,transparent 1px),linear-gradient(90deg,var(--m-grid) 1px,transparent 1px),linear-gradient(var(--m-grid) 1px,transparent 1px),linear-gradient(90deg,var(--m-grid) 1px,transparent 1px);
  background-size:160px 160px,160px 160px,32px 32px,32px 32px;transition:clip-path 1.4s cubic-bezier(.2,.8,.2,1)}
.sheet:not(.cont) .sheet-board{border-top:2px solid var(--m-edge);box-shadow:0 -14px 26px -22px rgba(0,0,0,.45)}
.sheet .wrap{position:relative;z-index:1}
.sheet .steps-head{margin-bottom:6px}
.stamp{position:absolute;right:max(22px,env(safe-area-inset-right,0px));top:-36px;margin:0;font:700 17px var(--m-label);letter-spacing:.16em;text-transform:uppercase;color:var(--m-accent);border:2.5px solid var(--m-accent);padding:7px 14px;border-radius:4px;transform:rotate(-4deg);background:rgba(255,253,246,.7);transition:transform .55s cubic-bezier(.2,1.6,.4,1) 1s,opacity .4s 1s}
.sheet-lede{max-width:48em;margin:8px 0 22px;font:var(--m-size)/1.55 var(--m-body);color:var(--body)}.sheet-lede p{margin:0 0 .5em}
.sheet-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:26px 22px;align-items:start;margin-top:14px}
.sp3{grid-column:span 3}.sp4{grid-column:span 4}.sp6{grid-column:span 6}.sp12{grid-column:span 12}
.panel{position:relative;background:var(--m-panel);border:1.5px solid var(--m-edge);border-radius:3px;box-shadow:2px 3px 0 rgba(0,0,0,.1),0 22px 34px -24px rgba(0,0,0,.55);transform:rotate(var(--rot,0deg));transition:opacity .5s ease,transform .8s cubic-bezier(.2,1.3,.4,1);transition-delay:calc(var(--n,0)*70ms + .45s)}
.panel:hover{transform:translateY(-4px) rotate(0deg);transition-delay:0s;transition-duration:.3s}
.pin{position:absolute;top:-9px;left:50%;width:19px;height:19px;margin-left:-9px;border-radius:50%;z-index:2;background:radial-gradient(circle at 35% 30%,#F4A08C,var(--m-accent) 58%,#5E2016);box-shadow:0 3px 5px rgba(0,0,0,.4);transition:transform .35s cubic-bezier(.2,1.6,.4,1),opacity .3s;transition-delay:calc(var(--n,0)*70ms + .75s)}
.pscene{border-bottom:1.5px solid var(--m-edge)}.pscene>svg{display:block;width:100%;height:auto}
.pwords{padding:12px 16px 16px;font:var(--m-size)/1.5 var(--m-body);color:var(--m-ink)}
.pwords:before{counter-increment:fig;content:'Fig. ' counter(fig);display:block;font:700 13px var(--m-label);letter-spacing:.14em;text-transform:uppercase;color:var(--m-accent);margin-bottom:4px}
.pwords p{margin:0 0 .55em}.pwords p:last-child{margin:0}.pwords ul{margin:6px 0 0;padding-left:20px}.pwords li{margin:0 0 6px}
.pwords strong{color:var(--ink)}
.chip{display:none;font:700 12px var(--m-label);letter-spacing:.08em;text-transform:uppercase;color:var(--m-edge);margin-bottom:5px}
.panel.wide{display:grid;grid-template-columns:5fr 7fr}.panel.big{grid-template-columns:1fr 1fr}.panel.big .pwords{font-size:calc(var(--m-size) * 1.5)!important;line-height:1.4}.pwords .pull{font-size:1.25em;font-style:italic;color:var(--m-accent);margin-top:.5em}.pwords .pull strong{color:inherit}.panel.wide .pscene{border-bottom:0;border-right:1.5px solid var(--m-edge);align-self:stretch;display:flex;align-items:center}.panel.wide .pwords{align-self:center;padding:18px 26px;font-size:calc(var(--m-size) * 1.12)}
.replay{position:absolute;top:6px;right:6px;z-index:3;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,253,246,.85);color:var(--m-edge);font:700 22px/1 system-ui,sans-serif;cursor:pointer;opacity:0;transition:opacity .25s}
.panel:hover .replay,.replay:focus-visible{opacity:1}.replay:focus-visible{outline:3px solid #2F6FDE}
.sheet-outro{margin:26px 0 0;font:var(--m-size)/1.55 var(--m-body);max-width:48em;color:var(--body)}.sheet-outro p{margin:0 0 .5em}
.matrix{display:grid;grid-template-columns:minmax(120px,.34fr) minmax(0,1fr) minmax(0,1fr);gap:22px 22px;align-items:start;margin-top:14px}
.mx-h{font:700 17px var(--m-label);letter-spacing:.12em;text-transform:uppercase;color:var(--m-edge);padding:6px 4px;border-bottom:2px solid var(--m-edge)}
.mx-r{border-bottom:0;border-right:2px solid var(--m-edge);align-self:stretch;display:flex;align-items:center;justify-content:flex-end;text-align:right;padding-right:14px}
.matrix .panel{transform:rotate(var(--rot,0deg))}
.motion-on .sheet:not(.pinned) .sheet-board{clip-path:inset(0 0 100% 0)}
.motion-on .sheet:not(.pinned) .panel{opacity:0;transform:translateY(-52px) rotate(calc(var(--rot,0deg)*5)) scale(1.06)}
.motion-on .sheet:not(.pinned) .pin{opacity:0;transform:translateY(-16px) scale(1.8)}
.motion-on .sheet:not(.pinned) .stamp{opacity:0;transform:rotate(-14deg) scale(2.4)}
@media (max-width:1060px){.sp3{grid-column:span 6}.sp4{grid-column:span 6}.sp4:last-child:nth-child(odd){grid-column:span 12}}
@media (max-width:860px){
  .lp-feats{grid-template-columns:1fr}.lp-bar{margin-bottom:14px}.landing h1{font-size:clamp(46px,15vw,70px)}
  .sheet{padding:56px 0 60px}.stamp{top:-30px;font-size:14px}
  .sp3,.sp4,.sp6,.sp12{grid-column:span 12}.panel.wide{display:block}.panel.wide .pscene{border-right:0;border-bottom:1.5px solid var(--m-edge)}.panel.wide .pwords{padding:12px 16px 16px}
  .matrix{grid-template-columns:minmax(0,1fr);gap:22px}.mx-h{display:none}.chip{display:block}
  .replay{position:static;display:block;opacity:1;margin:0 6px 6px auto;background:rgba(0,0,0,.05)}.zoom{min-height:44px!important;min-width:44px!important}
}
@media print{.sheet-board{display:none}}
`;

const mixedJs = `;(function(){
var VA=window.VA,root=document.documentElement,IO='IntersectionObserver' in window;
var beats=[].slice.call(document.querySelectorAll('[data-beat]'));
// the story's Motion switch is THE switch: its handler ran first; follow whatever state it left
document.querySelector('.msw').addEventListener('click',function(){VA.setMotion(!root.classList.contains('still'))});
if(root.classList.contains('still'))VA.setMotion(false);
function build(el,delay){if(el._io){el._io.disconnect();el._io=null}el._arrived=true;
  if(VA.motion())VA.play(el,0,1,2200,{delay:delay||0});else VA.setP(el,1)}
beats.forEach(function(el){var d=(parseFloat(el.getAttribute('data-d'))||0)*1000;
  var rp=el.parentNode.querySelector('.replay');if(rp)rp.addEventListener('click',function(){build(el,0)});
  if(!VA.motion()||!IO){VA.setP(el,1);return}
  VA.setP(el,0);
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)build(el,d)})},{threshold:.4});io.observe(el);el._io=io});
// the sheet pins up the first time it is on screen
[].forEach.call(document.querySelectorAll('.sheet'),function(sh){
  if(!VA.motion()||!IO){sh.classList.add('pinned');return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){sh.classList.add('pinned');io.disconnect()}})},{threshold:.06});io.observe(sh)});
function align(){[].forEach.call(document.querySelectorAll('.sheet-board'),function(b){var y=0,e=b.parentNode;while(e){y+=e.offsetTop;e=e.offsetParent}b.style.backgroundPosition='0 '+(-(y%160))+'px'})}
align();addEventListener('load',align);addEventListener('resize',align);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(align);setTimeout(align,1200);
function mid(el){var r=el.getBoundingClientRect();return Math.abs(r.top+r.height/2-innerHeight/2)}
VA.register({count:beats.length,
  go:function(i){var el=beats[i],sh=el.closest('.sheet');if(sh)sh.classList.add('pinned');
    var r=el.getBoundingClientRect(),y=scrollY+r.top-(innerHeight-r.height)/2;scrollTo({top:Math.max(0,y),behavior:'instant'});build(el,0)},
  stage:function(i){return beats[i]},
  label:function(i){var h=beats[i].closest('.sheet,.landing'),t=h&&h.querySelector('h2,h1');return(t?t.textContent.trim().slice(0,28):'beat')+' #'+(i+1)},
  index:function(){var b=0,bd=1e9;beats.forEach(function(el,i){var d=mid(el);if(d<bd){bd=d;b=i}});return b}});
})();`;

export default async function mixed(piece) {
  const m = { paper: '#F5F6EF', grid: 'rgba(60,80,70,.14)', panel: '#FFFDF6', panelInk: '#2B352F', edge: '#5A4630', accent: '#C2452D', labelFont: "Georgia,serif", bodyFont: 'Georgia,serif', bodySize: '19px', ...(piece.mixed || {}) };
  const motion = piece.board.motion >= 7;
  const words = (esc, t) => esc(t).split(/(\s+)/).map((w, i) => (/^\s+$/.test(w) ? w : `<span class="w" style="--i:${i}">${w}</span>`)).join('');

  const landing = (s, { bg, esc }) => `<header class="landing sec"${bg}><div class="wrap">
    ${s.brand ? `<div class="lp-bar"><span class="lp-brand">${esc(s.brand)}</span></div>` : ''}
    <div class="lp-hero"><p class="kicker">${esc(s.kicker || '')}</p><h1 class="${motion ? 'words' : ''}">${motion ? words(esc, s.title) : esc(s.title)}</h1>
      <p class="sub">${esc(s.sub || '')}</p><div class="lp-lede">${s.lede}</div>
      <a class="lp-btn" href="#c1">${esc(s.cta || 'Read on')} ↓</a></div>
    <div class="lp-feats">${s.feats.map((f) => `<article class="feat"><div class="scene fscene" data-beat data-mode="fixed" style="--p:1">${f.scene()}</div><div class="feat-body"><p class="feat-k">${esc(f.label)}</p>${f.html}</div></article>`).join('')}</div>
    <p class="cue lp-cue" aria-hidden="true">${esc(s.cue || 'Scroll to read')} ↓</p></div></header>`;

  const sheet = (s, { id, bg, esc, headTag }) => {
    let acc = 0, rn = 0;
    const panel = (p, i) => {
      const sp = p.span === 0 ? 0 : (p.span || 4); if (acc + sp > 12) { acc = 0; rn = 0; } const d = (rn * 0.22).toFixed(2); acc += sp; rn++;
      return `<article class="panel${sp ? ' sp' + sp : ''}${p.wide ? ' wide' : ''}${p.big ? ' big' : ''}" style="--rot:${[-0.7, 0.5, -0.3, 0.8][i % 4]}deg;--n:${i}"><i class="pin" aria-hidden="true"></i>
        <div class="scene pscene" data-beat data-d="${d}" data-mode="fixed" style="--p:1">${p.scene()}</div>
        <div class="pwords">${p.chip ? `<span class="chip" aria-hidden="true">${esc(p.chip)}</span>` : ''}${p.html}</div>
        <button class="replay" type="button" aria-label="Play this picture again">↻</button></article>`;
    };
    let grid;
    if (s.matrix) {
      const mt = s.matrix, c = mt.cols.length; let out = '<span></span>' + mt.cols.map((x) => `<div class="mx-h">${esc(x)}</div>`).join('');
      mt.rows.forEach((r, ri) => { out += `<div class="mx-h mx-r">${esc(r)}</div>` + s.panels.slice(ri * c, ri * c + c).map((p, ci) => panel({ ...p, span: 0 }, ri * c + ci)).join(''); });
      grid = `<div class="matrix">${out}</div>`;
    } else grid = `<div class="sheet-grid">${s.panels.map(panel).join('')}</div>`;
    return `<section class="sheet sec${s.cont ? ' cont' : ''}"${id}${bg}><div class="sheet-board" aria-hidden="true"></div><div class="wrap">
      ${s.cont ? '' : `<p class="stamp" aria-hidden="true">${esc(s.stamp || 'Specimen sheet')}</p>`}
      ${s.kicker ? `<p class="sec-kicker">${esc(s.kicker)}</p>` : ''}${s.head ? `<div class="steps-head">${s.num ? `<span class="num">${s.num}</span>` : ''}${headTag(s.head)}</div>` : ''}
      ${s.lede ? `<div class="sheet-lede">${s.lede}</div>` : ''}${grid}${s.outro ? `<div class="sheet-outro">${s.outro}</div>` : ''}</div></section>`;
  };

  return story({
    ...piece,
    extraTypes: { ...(piece.extraTypes || {}), landing, sheet },
    extraCss: (piece.extraCss || '') + playCss + mixedCss(m),
    extraJs: ';' + playJs + (piece.extraJs || '') + mixedJs,
  });
}
