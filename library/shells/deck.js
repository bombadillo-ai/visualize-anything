// Page style: SLIDE DECK. One beat per screen: a picture and a few words, full screen. The reader steps with Next / Back,
// the arrow keys (also Space, PageUp/PageDown) or a swipe; a progress bar and a row of section tabs show where they are.
//
// How the motion works (STYLES.md): the reader never scrolls. A section owns ONE picture (a scene, library/kit/scene.js)
// that stays on screen while its beats follow one another, so the picture is carried through the section and changes state at
// every Next. Beat k plays the scene's progress --p from a(k) to b(k) over ~2.4 s with the time player (VA.play): things draw on,
// swing in, move and count up, then rest until the next beat. By default beat k of n plays [k/n, (k+.5)/n] (the story timing
// rule: card k's motion lies inside [k/n, (k+.45)/n]), so a scene written for the scrolling story runs unchanged; scenes written
// for the deck can set `ranges`. Going Back plays the picture in reverse (1.3 s). A new section fades and scales in, the page
// colour glides to the section's colour, and its picture builds after a short beat (0.45 s) so you see it arrive.
// With scripts off: every section is stacked, picture finished (--p:1), all its words readable. Motion off: no tweens, each
// beat shows its picture at the end state of that beat. The board's Motion setting wins over Reduce Motion (kit/play.js).
//
// PIECE FORMAT (piece.js default export):
//   { id, style: 'deck', text: '<base text id>', lookName, board: { art, creativity, motion }, title, source,
//     fonts: ['Space+Grotesk:wght@400;700'],               // Google Fonts family strings
//     typo: { display, accent, kicker, kickerSize, subInk }, // display font stack, accent colour, kicker font/size, sub ink
//     extraCss: '…',                                        // piece-specific CSS (ambient loops, tables)
//     sections: [ {
//        stop: 'Purpose',         // the tab name (every section; hero and finale too)
//        layout: 'pl' | 'pr' | 'band',   // picture left, picture right, big picture over a band of words
//        hero: { kicker, title, sub },    // OPTIONAL: a title block (kicker, h1, sub) instead of a numbered heading
//        num: 1, head: 'Heading',         // the numbered heading (omit for a hero)
//        bg: '#E6EEF0', dark: false,      // page colour while this section is on; dark sections get light chrome
//        theme: { headFont, headInk, numInk, numFont, cardBg, cardInk, cardFont, cardSize, cardBorder, cardRadius, strongInk },
//        scene: () => '<svg…>',           // the section's one picture (a function returning the svg)
//        beats: ['<p>html</p>', …],       // one per screen; every sentence of the document is in some beat
//        ranges: [[a, b], …],             // OPTIONAL per-beat --p ranges (default [k/n, (k+.5)/n])
//        ms: 2400,                        // OPTIONAL build time per beat in ms (default 2400)
//     }, … ] }
import { esc } from '../kit/hand.js';
import { credit, houseLine } from '../kit/page.js';
import { sceneCss } from '../kit/scene.js';
import { playCss, playJs } from '../kit/play.js';
import { boardChip } from '../kit/page.js';
import { addSources, loadSources } from '../kit/sources.js';

export default async function deck(piece) {
  const fontsUrl = piece.fonts ? 'https://fonts.googleapis.com/css2?' + piece.fonts.map((f) => 'family=' + f).join('&') + '&display=swap' : '';
  const T = piece.typo || {};
  let secs = '', tabs = '';
  const cfg = [];
  piece.sections.forEach((s, i) => {
    const n = s.beats.length, th = s.theme || {};
    const vars = Object.entries({ bg: s.bg || '#F2F2F0', 'card-bg': th.cardBg, 'card-ink': th.cardInk, 'card-font': th.cardFont, 'card-size': th.cardSize, 'card-border': th.cardBorder, 'card-radius': th.cardRadius, 'head-font': th.headFont, 'head-ink': th.headInk, 'num-ink': th.numInk, 'num-font': th.numFont, 'strong-ink': th.strongInk }).filter(([, v]) => v).map(([k, v]) => `--${k}:${v}`).join(';');
    const ranges = s.ranges || s.beats.map((_, k) => [k / n, (k + 0.5) / n]);
    cfg.push({ n, ranges, ms: s.ms || 2400, bg: s.bg || '#F2F2F0', dark: !!(s.dark || th.dark), name: s.stop || String(i + 1) });
    const head = s.hero
      ? `<p class="kicker">${esc(s.hero.kicker)}</p><h1>${esc(s.hero.title)}</h1><p class="sub">${esc(s.hero.sub)}</p>`
      : `<div class="hd">${s.num ? `<span class="num">${s.num}</span>` : ''}<h2>${esc(s.head)}</h2></div>`;
    secs += `<section class="dsec ${s.layout || 'pr'}${s.dark || th.dark ? ' dark' : ''}${s.hero ? ' herosec' : ''}" data-i="${i}" style="${vars.replace(/"/g, '&quot;')}" aria-label="${esc(s.stop || s.head || 'Slide')}">
<div class="pic"><div class="scene" style="--p:1">${s.scene()}</div><button class="zoom" type="button" aria-label="Enlarge the picture">⤢ Enlarge</button></div>
<div class="words">${head}<div class="beats">${s.beats.map((b, k) => `<div class="beat${k === 0 ? ' on' : ''}"><div class="card">${b}</div></div>`).join('')}</div>${i === piece.sections.length - 1 ? `<div class="chip2">${boardChip(piece.board, 'Slide deck', piece.lookName)}${houseLine()}</div>` : ''}</div></section>`;
    tabs += `<button type="button" class="tab" data-i="${i}" aria-label="Go to: ${esc(s.stop || s.head)}"><i></i><span>${esc(s.stop || String(i + 1))}</span></button>`;
  });
  const total = cfg.reduce((a, c) => a + c.n, 0);
  const body = `<header class="dbar"><div class="prog" aria-hidden="true"><b></b></div><nav class="tabs" aria-label="Sections">${tabs}</nav></header>
<main class="area">${secs}</main>
<footer class="dctl"><div class="chip">${boardChip(piece.board, 'Slide deck', piece.lookName)}</div><div class="nav"><button type="button" class="nb back" aria-label="Back"><span aria-hidden="true">←</span> Back</button><span class="count" aria-live="polite">1 / ${total}</span><button type="button" class="nb next" aria-label="Next">Next <span aria-hidden="true">→</span></button></div>${credit(piece.source, 'src')}</footer>`;

  const css = `
:root{--ink:#1E2433;--accent:${T.accent || '#D9473B'};--display:${T.display || "system-ui,sans-serif"};--bar:52px;--ctl:70px;--chrome:var(--ink)}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;color:var(--ink);font:18px/1.5 ${T.display || "system-ui,sans-serif"};background:#F2F2F0;transition:background-color .9s ease}
strong{color:var(--strong-ink,var(--ink))}
.dbar,.dctl .nav,.dctl .chip{display:none}
/* no script: every section stacked, picture finished, all words */
.dsec{background:var(--bg);padding:40px max(22px,env(safe-area-inset-left,0px)) 44px;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:36px;align-items:center}
.dsec.pr .pic{order:2}
.dsec.band{grid-template-columns:1fr}.dsec.band .words{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.6fr);gap:30px;align-items:center}
.pic .scene>svg{width:100%;height:auto;display:block;overflow:visible}
.dctl{padding:20px 22px 40px;font-size:14px;color:#555}.dctl .chip{display:block}.dctl .src{margin:10px 0 0}
.board-chip{display:inline-block;font:600 12px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.04em;padding:6px 10px;border-radius:99px;background:rgba(0,0,0,.06);color:inherit}
/* typography */
.kicker{font:700 ${T.kickerSize || '15px'}/1.3 ${T.kicker || 'inherit'};letter-spacing:.06em;text-transform:uppercase;color:var(--accent);margin:0 0 14px}
h1{font:700 clamp(34px,4.1vw,62px)/1 var(--head-font,var(--display));letter-spacing:-.02em;margin:0 0 12px;color:var(--head-ink,var(--ink))}
.sub{font:600 clamp(19px,1.8vw,26px)/1.25 var(--display);color:${T.subInk || '#5A5A56'};margin:0 0 22px}
.hd{display:flex;align-items:baseline;gap:14px;margin:0 0 18px}
.num{font:700 clamp(46px,min(6vw,9vh),92px)/.8 var(--num-font,var(--display));color:var(--num-ink,var(--accent))}
h2{font:700 clamp(24px,min(3.2vw,5.2vh),48px)/1.06 var(--head-font,var(--display));letter-spacing:-.015em;margin:0;color:var(--head-ink,var(--ink))}
.card{background:var(--card-bg,#fff);border:var(--card-border,0);border-radius:var(--card-radius,10px);padding:24px 28px;font-family:var(--card-font,inherit);font-size:var(--card-size,clamp(17px,min(1.95vw,3.1vh),29px));line-height:1.34;color:var(--card-ink,var(--ink));box-shadow:0 18px 40px -26px rgba(20,24,33,.55)}
.card p{margin:0 0 .6em}.card p:last-child{margin:0}
.beat+.beat{margin-top:16px}
${sceneCss}
${playCss}
/* with script: one screen at a time */
.js body{overflow:hidden}
.js .dbar{display:block;position:fixed;top:0;left:0;right:0;height:var(--bar);z-index:20;color:var(--chrome)}
.prog{position:absolute;left:0;right:0;top:0;height:5px;background:rgba(127,127,127,.22)}.prog b{display:block;height:100%;width:0;background:var(--accent);transition:width .7s cubic-bezier(.3,.8,.3,1)}
.tabs{display:flex;gap:2px;height:100%;padding:5px max(14px,env(safe-area-inset-left,0px)) 0;max-width:1500px;margin:0 auto}
.tab{flex:1 1 0;min-width:44px;height:44px;border:0;background:none;color:inherit;font:600 13px/1.1 ${T.display || 'system-ui'};cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;position:relative;opacity:.62;transition:opacity .3s}
.tab span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 4px}
.tab i{display:block;width:100%;max-width:130px;height:5px;border-radius:3px;background:linear-gradient(90deg,var(--accent) calc(var(--f,0)*100%),rgba(127,127,127,.3) 0)}
.tab:hover,.tab.here{opacity:1}.tab.here{font-weight:700}
.tab:focus-visible,.nb:focus-visible{outline:3px solid #2F6FDE;outline-offset:2px}
.js .area{position:fixed;top:var(--bar);bottom:var(--ctl);left:0;right:0;overflow:hidden}
.js .dsec{position:absolute;inset:0;background:none;padding:12px max(40px,3vw) 12px;gap:max(24px,2vw);opacity:0;visibility:hidden;transform:scale(.97);transition:opacity .6s ease,transform .7s cubic-bezier(.2,.8,.3,1),visibility 0s .7s}
.js .dsec.on{opacity:1;visibility:visible;transform:none;transition:opacity .6s ease .1s,transform .7s cubic-bezier(.2,.8,.3,1) .1s,visibility 0s}
.js .dsec.before{transform:scale(1.03)}
.still .dsec,.still .beat,.still .prog b,.still body{transition:none!important}
.js .dsec.pl{grid-template-columns:minmax(0,2.5fr) minmax(320px,1fr)}.js .dsec.pr{grid-template-columns:minmax(320px,1fr) minmax(0,2.5fr)}
.js .dsec.pr .pic{order:2}
.js .pic{min-width:0;min-height:0;display:flex;align-items:center;justify-content:center;height:100%}
.js .pic .scene{width:100%}.js .pic .scene>svg{max-height:calc(100vh - var(--bar) - var(--ctl) - 30px);max-height:calc(100dvh - var(--bar) - var(--ctl) - 30px)}
.js .words{overflow-y:auto;display:flex;flex-direction:column;justify-content:center;min-width:0;max-height:100%}
.measuring .beat{transform:none!important;transition:none!important}.js .beats{display:grid}.js .beat{grid-area:1/1;align-self:start;opacity:0;visibility:hidden;transform:translateY(30px);transition:opacity .5s ease,transform .6s cubic-bezier(.2,.9,.3,1),visibility 0s .6s;margin:0}
.js .beat.on{opacity:1;visibility:visible;transform:none;transition:opacity .5s ease .3s,transform .6s cubic-bezier(.2,.9,.3,1) .3s,visibility 0s}
.js .beat.before{transform:translateY(-30px)}
.js .dsec.band{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto;gap:12px;padding-bottom:6px}
.js .dsec.band .pic .scene>svg{max-height:calc(100vh - var(--bar) - var(--ctl) - 170px);max-height:calc(100dvh - var(--bar) - var(--ctl) - 170px)}
.js .dsec.band .words{display:grid;grid-template-columns:minmax(0,.72fr) minmax(0,1.6fr);gap:30px;align-items:center;padding:0 0 6px}
.js .dsec.band .hd{margin:0}.js .dsec.band .card{padding:16px 24px}
.js .dctl{position:fixed;left:0;right:0;bottom:0;height:var(--ctl);z-index:20;display:flex;align-items:center;justify-content:center;padding:0 16px;color:var(--chrome)}
.js .dctl .nav{display:flex;align-items:center;gap:16px}.js .dctl .chip{display:none;position:absolute;left:max(18px,env(safe-area-inset-left,0px));top:50%;transform:translateY(-50%);font-size:12px}.js .dctl .src,.js .dctl .va-house{display:none}
.count{font:600 15px ${T.display || 'system-ui'};min-width:64px;text-align:center;font-variant-numeric:tabular-nums}
.nb{min-width:130px;height:50px;border:0;border-radius:99px;font:700 17px ${T.display || 'system-ui'};cursor:pointer;background:var(--accent);color:#fff;letter-spacing:.01em;box-shadow:0 8px 20px -10px rgba(0,0,0,.5);transition:transform .15s,opacity .3s}
.nb:active{transform:scale(.96)}.nb.back{background:transparent;color:inherit;box-shadow:inset 0 0 0 2.5px currentColor;opacity:.8}.nb[disabled]{opacity:.25;cursor:default}
.zoom{display:none}
.zoomer{position:fixed;inset:0;z-index:60;background:rgba(12,14,20,.94);display:flex;flex-direction:column}
.zoomer .zbar{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;color:#fff;font:600 14px system-ui,sans-serif}
.zoomer .zbar button{min-height:44px;font:600 14px system-ui,sans-serif;background:#fff;color:#111;border:0;border-radius:99px;padding:0 18px}
.zoomer .zpan{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;display:flex;align-items:center}
.zoomer .zpan .scene{width:230vw;flex:none;padding:0 12px;background:var(--zbg,#fff)}.zoomer .zpan svg{width:100%;height:auto;display:block}
.dark{--chrome:#F2F2F0}
body.dk{--chrome:#F2F2F0}
${piece.extraCss || ''}
@media (max-width:860px){
  :root{--bar:48px;--ctl:66px}
  .dsec,.dsec.pr,.dsec.band{grid-template-columns:1fr;gap:16px;padding-top:24px}.dsec.pr .pic{order:0}.dsec.band .words{grid-template-columns:1fr;gap:12px}
  .tab span{display:none}.tab{min-width:44px}.tab i{max-width:34px}
  .js .dsec,.js .dsec.pl,.js .dsec.pr,.js .dsec.band{grid-template-columns:1fr;grid-template-rows:auto auto;align-items:start;gap:4px;padding:10px 16px 6px;overflow-y:auto}
  .js .dsec.pr .pic{order:0}.js .pic{height:auto;margin-left:-16px;margin-right:-16px}.js .pic .scene>svg{max-height:46vh}.js .dsec.band .pic .scene>svg{max-height:46vh}.js .pic .zoom{margin-right:12px}
  .js .dsec.band .words{grid-template-columns:1fr;gap:6px;align-items:start}.js .words{justify-content:flex-start;max-height:none}
  .hd{margin:0 0 8px}.num{font-size:44px}h2{font-size:26px}h1{font-size:34px}.kicker{font-size:11px;margin-bottom:8px}.sub{font-size:18px;margin-bottom:10px}
  .card,.js .dsec.band .card{padding:14px 16px;font-size:19px}
  .js .dctl .chip{display:none}.nb{min-width:104px;height:48px;font-size:16px}
  .js .dsec,.js .dsec.pl,.js .dsec.pr,.js .dsec.band{align-content:safe center}
  .js .pic{flex-direction:column;align-items:stretch;justify-content:flex-start}.js .zoom{display:block;align-self:flex-end;margin-top:2px;min-height:44px;font:600 13px/1 system-ui,sans-serif;background:rgba(20,24,33,.82);color:#fff;border:0;border-radius:99px;padding:0 14px}
  .js .dctl{justify-content:flex-start;padding-left:max(12px,env(safe-area-inset-left,0px))}.js .dctl .nav{gap:10px}.js .count{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
  .msw{bottom:max(11px,env(safe-area-inset-bottom,0px));right:max(12px,env(safe-area-inset-right,0px));min-height:44px}
}
@media (min-width:1700px){.js .dctl .chip{display:block}.js .chip2 .board-chip{display:none}}
.chip2{display:none}.js .chip2{display:block;position:absolute;left:max(40px,3vw);bottom:6px;font-size:12px}.js .dsec:last-child{padding-bottom:58px}
@media (max-height:780px) and (min-width:861px){.card{font-size:var(--card-size,clamp(16px,2.7vh,22px));padding:14px 18px}.mini td{padding:3px 5px}}
@media (max-height:640px) and (min-width:861px){.card{font-size:17px;padding:12px 16px}.num{font-size:44px}h2{font-size:26px}}
@media print{.dbar,.dctl .nav{display:none}}`;

  const js = `(function(){
var cfg=${JSON.stringify(cfg)},TOTAL=${total};
var root=document.documentElement,body=document.body;
var secEls=[].slice.call(document.querySelectorAll('.dsec')),tabEls=[].slice.call(document.querySelectorAll('.tab'));
var beats=[];cfg.forEach(function(c,i){for(var k=0;k<c.n;k++)beats.push({sec:i,k:k,n:c.n,a:c.ranges[k][0],b:c.ranges[k][1]})});
var secs=secEls.map(function(el,i){return{el:el,scene:el.querySelector('.scene'),beats:[].slice.call(el.querySelectorAll('.beat'))}});
var back=document.querySelector('.back'),next=document.querySelector('.next'),count=document.querySelector('.count'),prog=document.querySelector('.prog b');
var cur=-1;
secs.forEach(function(s){s.scene.classList.add('play');VA.setP(s.scene,0);s.el.inert=true;s.el.setAttribute('aria-hidden','true')});
function show(i){var b=beats[i];
  secs.forEach(function(s,j){var on=j===b.sec;s.el.classList.toggle('on',on);s.el.classList.toggle('before',j<b.sec);s.el.inert=!on;s.el.setAttribute('aria-hidden',String(!on));
    s.beats.forEach(function(e,k){e.classList.toggle('on',on&&k===b.k);e.classList.toggle('before',!on||k<b.k)})});
  var c=cfg[b.sec];body.style.backgroundColor=c.bg;body.classList.toggle('dk',c.dark);
  tabEls.forEach(function(t,j){t.classList.toggle('here',j===b.sec);t.style.setProperty('--f',j<b.sec?1:j>b.sec?0:(b.k+1)/b.n);t.setAttribute('aria-current',j===b.sec?'step':'false')});
  count.textContent=(i+1)+' / '+TOTAL;prog.style.width=((i+1)/TOTAL*100)+'%';
  back.disabled=i===0;next.innerHTML=i===TOTAL-1?'Again <span aria-hidden="true">↺</span>':'Next <span aria-hidden="true">→</span>';next.setAttribute('aria-label',i===TOTAL-1?'Start again':'Next')}
function go(i){i=Math.max(0,Math.min(TOTAL-1,i|0));var prev=cur,b=beats[i],c=cfg[b.sec],sc=secs[b.sec].scene;
  var same=prev>=0&&beats[prev].sec===b.sec,fwd=prev<i;cur=i;show(i);
  var from=b.a,ms=c.ms,delay=same?0:450;
  if(same&&!fwd){from=VA.getP(sc);ms=1300;delay=0}
  else VA.setP(sc,b.a);
  VA.play(sc,from,b.b,ms,{delay:delay,done:function(){if(b.k===b.n-1)VA.setP(sc,1)}})}
function step(d){if(d>0&&cur===TOTAL-1)go(0);else go(cur+d)}
back.addEventListener('click',function(){step(-1)});next.addEventListener('click',function(){step(1)});
tabEls.forEach(function(t){t.addEventListener('click',function(){var j=+t.getAttribute('data-i');var f=0;for(var q=0;q<beats.length;q++)if(beats[q].sec===j){f=q;break}go(f)})});
document.addEventListener('keydown',function(e){if(e.altKey||e.ctrlKey||e.metaKey)return;var t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;
  if(e.key==='ArrowRight'||e.key==='PageDown'||(e.key===' '&&t!=='BUTTON')){e.preventDefault();step(1)}
  else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();step(-1)}
  else if(e.key==='Home'){e.preventDefault();go(0)}else if(e.key==='End'){e.preventDefault();go(TOTAL-1)}});
var sx=0,sy=0,st=0;document.addEventListener('touchstart',function(e){var t=e.changedTouches[0];sx=t.clientX;sy=t.clientY;st=Date.now()},{passive:true});
document.addEventListener('touchend',function(e){var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5&&Date.now()-st<900)step(dx<0?1:-1)},{passive:true});
[].forEach.call(document.querySelectorAll('.zoom'),function(b,i){b.addEventListener('click',function(){var sc=secs[i].scene,z=document.createElement('div');z.className='zoomer';z.style.setProperty('--zbg',cfg[i].bg);z.setAttribute('role','dialog');z.setAttribute('aria-label','The picture, enlarged');
  z.innerHTML='<div class="zbar"><span>Drag to look around</span><button type="button">Close</button></div><div class="zpan"></div>';var c=sc.cloneNode(true);c.classList.add('play');z.querySelector('.zpan').appendChild(c);document.body.appendChild(z);
  var pan=z.querySelector('.zpan');pan.scrollLeft=(pan.scrollWidth-pan.clientWidth)/2;var x=z.querySelector('button');x.focus();function close(){z.remove();b.focus()}x.addEventListener('click',close);z.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();close()}})})});
// fit: a slide whose words run past the window shrinks its words column (or, on a phone, the whole slide) until it fits
// measuring: hidden beats wait 30px lower (their slide-up); that offset is not overflow, so measure with it off
function fit(){var narrow=window.matchMedia('(max-width:860px)').matches;document.documentElement.classList.add('measuring');secEls.forEach(function(s){var w=narrow?s:s.querySelector('.words');if(!w)return;
  w.style.zoom='';var z=1,min=narrow?.8:.6;while(w.scrollHeight>w.clientHeight+1&&z>min){z=+(z-.04).toFixed(2);w.style.zoom=z}});document.documentElement.classList.remove('measuring')}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);var ft=0;addEventListener('resize',function(){clearTimeout(ft);ft=setTimeout(fit,120)});
VA.addSwitch();VA.loops('.scene');
VA.onMotion(function(on){if(cur<0)return;var b=beats[cur],sc=secs[b.sec].scene;if(!on)VA.setP(sc,b.k===b.n-1?1:b.b)});
VA.register({count:TOTAL,go:go,index:function(){return cur},label:function(i){return cfg[beats[i].sec].name+' '+(beats[i].k+1)},stage:function(i){return secs[beats[i].sec].scene}});
go(0);
})();`;

  let html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(piece.title)}</title>${fontsUrl ? `<link rel="stylesheet" href="${fontsUrl}">` : ''}<style>${css}</style></head>
<body>${body}<script>${playJs}</script><script>${js}</script></body></html>`;
  html = addSources(html, loadSources(piece.text || piece.id));
  return html;
}
