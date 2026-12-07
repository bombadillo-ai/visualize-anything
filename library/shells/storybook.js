// Page style: storybook. A book of full-bleed pages turned one at a time (Next / Back, ← →, swipe, a page-turn), the words
// set differently on each page, in the picture's quiet areas: a paper slip, a caption strip, a thought bubble, a game card.
// Motion (STYLES.md): each page INKS IN when it turns, over about 2.3 s, driven by the time player (kit/play.js):
// the page element is the scene, so the picture's own motions (mv/drawOn/count from kit/scene.js) and the words (.sx, .hk)
// all follow one progress value --p, 0 -> 1. Then the picture's ambient loops (loop()) keep it alive. With scripts off the
// pages are stacked and finished (--p:1), every word readable. On a phone each page is a column: picture on top (cropped
// to the picture's own area), the words below, the page scrolls inside the book.
//
// Piece format (the piece default export):
//   { id, style: 'storybook', text: '<base text id>', title, lookName, board: {art,creativity,motion}, source,
//     fonts: ['Family+Name:wght@400;700'],            // Google Fonts families
//     ui: { bar: '#0A0A0C', ink: '#EEE', accent: '#F5E6B8', page: '#0A0A0C' },   // book chrome (optional)
//     wordStyles: { paper: { bg, ink, font, strong, hfont, hink, border, radius, shadow, pad }, strip: {...}, ... },
//     extraCss: '…',                                   // the piece's own css (units: use calc(N * var(--u)))
//     pages: [ {
//        label,                                         // shown in the counter and read by the tour
//        bg,                                            // the page colour
//        scene: () => '<svg viewBox="0 0 1200 800">…',  // the picture, 1200 x 800 units (kit/scene.js svg()), built with mv/drawOn on 0..1
//        art: [x, y, w, h],                             // where the picture really is (units); the phone shows just that
//        boxes: [ {words, cls, zone, fs, rot, w0, wmv, raw}, … ]  // or put those fields on the page itself for a single box
//        words: 'html' | ['block html', '<li>…', …],    // blocks appear one after another; consecutive <li> blocks form one list
//        raw: true,                                     // words is one finished html block (a table); no wrapping, no stagger
//        cls: 'paper' | 'strip' | 'bubble' | 'card' | 'plain' | any key of wordStyles (+ extra classes after a space),
//        zone: [x, y, w, h],                            // the words' box on the page (units; desktop), fs: font size in units, rot: degrees
//        w0: 0.2,                                       // when the first word block appears (0..1); each next one 0.07 later
//        wmv: { a, b, from: { x, y, o, s } },           // how the whole words box arrives (default: rises and fades in over 0.04-0.3)
//        extra: 'html',                                 // anything else laid over the page (a tail, a stamp), same units as the zone
//     } ] }
// Words may carry sources: fx('phrase', 'id') from kit/sources.js; the shell calls addSources.
import { esc } from '../kit/hand.js';
import { credit } from '../kit/page.js';
import { sceneCss } from '../kit/scene.js';
import { playCss, playJs } from '../kit/play.js';
import { boardChip } from '../kit/page.js';
import { addSources, loadSources } from '../kit/sources.js';

const f3 = (v) => +(+v).toFixed(3);
function blocks(words, w0, raw) {
  if (raw) return words;
  const arr = Array.isArray(words) ? words : [words];
  let out = '', ul = [], i = 0;
  const flush = () => { if (ul.length) { out += `<ul>${ul.join('')}</ul>`; ul = []; } };
  for (const b of arr) {
    const s = f3(w0 + i++ * 0.07);
    if (/^<li/.test(b)) ul.push(b.replace('<li', `<li class="sx" style="--s:${s}"`));
    else { flush(); out += `<div class="sx" style="--s:${s}">${b}</div>`; }
  }
  flush();
  return out;
}

export default async function storybook(piece) {
  const ui = { bar: '#0A0A0C', ink: '#EEEAE0', accent: '#F5E6B8', page: '#0A0A0C', ...(piece.ui || {}) };
  const fontsUrl = 'https://fonts.googleapis.com/css2?' + (piece.fonts || []).map((x) => 'family=' + x).join('&') + '&display=swap';
  const n = piece.pages.length;
  let pagesHtml = '';
  piece.pages.forEach((pg, i) => {
    const art = pg.art ? ` data-art="${pg.art.join(',')}"` : '';
    const one = (b) => {
      const z = b.zone || [60, 600, 1080, 160];
      const wm = { a: 0.04, b: 0.3, ...(b.wmv || {}) }, fr = { x: 0, y: 24, o: 0, s: 1, ...((b.wmv || {}).from || {}) };
      const hk = `--a:${wm.a};--b:${wm.b};--x0:${fr.x};--y0:${fr.y};--o0:${fr.o};--s0:${fr.s};--x1:0;--y1:0;--o1:1;--s1:1`;
      return `<div class="wd hk ${b.cls || 'paper'}" style="--zx:${z[0]};--zy:${z[1]};--zw:${z[2]};--zh:${z[3]};--fs:${b.fs || 20};--rot:${b.rot || 0}deg;${hk}">${blocks(b.words, b.w0 ?? 0.2, b.raw)}</div>`;
    };
    pagesHtml += `<section class="pg scene" data-i="${i}" aria-label="Page ${i + 1} of ${n}: ${esc(pg.label)}" style="--p:1;--bg:${pg.bg}"${art}>
<div class="pic">${pg.scene()}</div>
${(pg.boxes || [pg]).map(one).join('\n')}
${pg.extra ? `<div class="xtra">${pg.extra}</div>` : ''}
${i === n - 1 ? `<div class="colo">${boardChip(piece.board, 'Storybook', piece.lookName)}${credit(piece.source)}</div>` : ''}
</section>`;
  });

  const wsCss = Object.entries(piece.wordStyles || {}).map(([k, v]) => `.wd.${k}{${Object.entries({ wbg: v.bg, wink: v.ink, wfont: v.font, wstrong: v.strong, hfont: v.hfont, hink: v.hink, wborder: v.border, wradius: v.radius, wshadow: v.shadow, pad: v.pad, wlh: v.lh }).filter(([, x]) => x != null).map(([a, x]) => `--${a}:${x}`).join(';')}}`).join('\n');

  const css = `
:root{--u:calc(min(100vw,900px)/1200);--accent:${ui.accent}}
*{box-sizing:border-box}
html,body{margin:0}body{background:${ui.page};color:${ui.ink};font:17px/1.5 system-ui,sans-serif}
/* stacked and finished (no script) */
.pg{position:relative;max-width:900px;margin:0 auto 26px;overflow:hidden;background:var(--bg)}
.pic svg{display:block;width:100%;height:auto}
.wd{position:relative;margin:12px 16px 22px;padding:calc(var(--pad,16)*1px);font-family:var(--wfont,inherit);font-size:17px;line-height:var(--wlh,1.45);color:var(--wink,inherit);background:var(--wbg,none);border:var(--wborder,0);border-radius:var(--wradius,0);box-shadow:var(--wshadow,none)}
.wd h1,.wd h2{font-family:var(--hfont,inherit);font-weight:400;color:var(--hink,inherit);margin:0 0 8px;font-size:30px;line-height:1.05}
.wd h1{font-size:46px}
.wd p{margin:0 0 .6em}.wd p:last-child{margin-bottom:0}.wd ul,.wd ol{margin:.2em 0 .2em;padding-left:1.3em}.wd li{margin:0 0 .45em}
.wd strong{color:var(--wstrong,inherit)}
.sx{--t2:clamp(0,calc((var(--p) - var(--s,.3))/.14),1);opacity:var(--t2);transform:translateY(calc((1 - var(--t2))*10px))}
td.sx,th.sx{transform:none}
.hk{--t:clamp(0,(var(--p) - var(--a))/(var(--b) - var(--a)),1);--e:calc(var(--t)*var(--t)*(3 - 2*var(--t)));
  transform:translate(calc((var(--x0) + (var(--x1) - var(--x0))*var(--e))*var(--u)),calc((var(--y0) + (var(--y1) - var(--y0))*var(--e))*var(--u))) rotate(var(--rot,0deg)) scale(calc(var(--s0) + (var(--s1) - var(--s0))*var(--e)));
  opacity:calc(var(--o0) + (var(--o1) - var(--o0))*var(--e))}
.xtra{display:none}
.colo{padding:6px 16px 18px;font-size:12px;opacity:.75}.colo p{margin:8px 0 0}
.board-chip{display:inline-block;font:600 12px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.04em;padding:6px 10px;border-radius:99px;background:rgba(255,255,255,.12);color:inherit}
.bar{display:none}
${wsCss}
/* with script: a book that fills the screen; every page is a column on a phone */
.js,.js body{height:100%;overflow:hidden}
.js .pgbox{position:fixed;left:0;right:0;top:0;bottom:64px;background:${ui.page}}
.js .pg{position:absolute;inset:0;display:none;margin:0;max-width:none;overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch}
.js .pg.cur{display:block;z-index:2}
/* phones: the picture and its words sit together in the middle of the screen, not at the top over empty page */
html.js:not(.book) .pg.cur{display:flex;flex-direction:column;justify-content:safe center}.js .pg.leave{z-index:3}.js .pg.enter{z-index:4}.js .pg.under{z-index:1}
.js .pic svg{max-height:56dvh;margin:0 auto}
.js .wd{margin:14px 14px 22px;transform:none!important;opacity:1!important}
.js .wd.hk{transform:none;opacity:1}
.js .colo{padding-bottom:84px}
.js .bar{display:flex;position:fixed;left:0;right:0;bottom:0;height:64px;z-index:30;align-items:center;gap:8px;padding:0 max(10px,env(safe-area-inset-left,0px));background:${ui.bar};border-top:1px solid rgba(255,255,255,.12)}
.bar button{min-height:44px;min-width:76px;padding:0 16px;border:0;border-radius:99px;background:${ui.accent};color:#111;font:700 15px system-ui,sans-serif;cursor:pointer}
.bar button:disabled{opacity:.3;cursor:default}
.bar button:focus-visible,.msw:focus-visible{outline:3px solid #2F6FDE;outline-offset:2px}
.bar .cnt{flex:1;text-align:center;font:600 13px system-ui,sans-serif;color:${ui.ink};min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bar .cnt i{font-style:normal;opacity:.65;margin-left:8px}
.bar .prog{position:absolute;left:0;right:0;top:-3px;height:3px;background:rgba(255,255,255,.1)}.bar .prog b{display:block;height:100%;width:0;background:${ui.accent};transition:width .5s}
.bar .msw{position:static;min-height:44px}
@keyframes tout{0%{transform:perspective(2400px) rotateY(0);filter:none}100%{transform:perspective(2400px) rotateY(-104deg);filter:brightness(.55)}}
@keyframes tin{0%{transform:perspective(2400px) rotateY(-104deg);filter:brightness(.55)}100%{transform:perspective(2400px) rotateY(0);filter:none}}
@keyframes sout{to{transform:translateX(-18%);opacity:0}}@keyframes sin{from{transform:translateX(-18%);opacity:0}}
.js .pg.leave{transform-origin:0 50%;animation:sout .4s ease-in forwards}.js .pg.enter{animation:sin .4s ease-out both}
.book .pgbox{--w:min(100vw,calc((100dvh - 64px)*1.5));--u:calc(var(--w)/1200);left:50%;right:auto;bottom:auto;top:calc((100dvh - 64px - var(--w)/1.5)/2);width:var(--w);height:calc(var(--w)/1.5);margin-left:calc(var(--w)/-2);box-shadow:0 30px 90px rgba(0,0,0,.65)}
.book .pg{overflow:hidden}
.book .pg.leave{animation:tout .7s cubic-bezier(.55,.05,.35,1) forwards}.book .pg.enter{animation:tin .7s cubic-bezier(.3,.05,.45,1) both}
.book .pic{position:absolute;inset:0}.book .pic svg{width:100%;height:100%;max-height:none;margin:0}
.book .wd{position:absolute;left:calc(var(--zx)*var(--u));top:calc(var(--zy)*var(--u));width:calc(var(--zw)*var(--u));margin:0;padding:calc(var(--pad,16)*var(--u));font-size:max(14px,calc(var(--fs)*var(--u)));transform:translate(calc((var(--x0) + (var(--x1) - var(--x0))*var(--e))*var(--u)),calc((var(--y0) + (var(--y1) - var(--y0))*var(--e))*var(--u))) rotate(var(--rot,0deg)) scale(calc(var(--s0) + (var(--s1) - var(--s0))*var(--e)))!important;opacity:calc(var(--o0) + (var(--o1) - var(--o0))*var(--e))!important}
.book .wd h1{font-size:max(40px,calc(var(--h1,84)*var(--u)))}.book .wd h2{font-size:max(26px,calc(var(--h2,40)*var(--u)))}
.book .xtra{display:block;position:absolute;inset:0;pointer-events:none}
.book .colo{position:absolute;left:calc(40*var(--u));bottom:calc(10*var(--u));padding:0;max-width:calc(700*var(--u));font-size:12px;z-index:5}
@media (max-width:860px){.msw{font-size:12px;padding:0 12px}.bar button{min-width:64px;padding:0 12px}}
@media print{.bar{display:none!important}}
${sceneCss}${playCss}
${piece.extraCss || ''}`;

  const labels = JSON.stringify(piece.pages.map((p) => p.label));
  const js = `(function(){
var pgs=[].slice.call(document.querySelectorAll('.pg')),n=pgs.length,cur=0,turning=false,tm=0,L=${labels};
var root=document.documentElement,mq=window.matchMedia('(min-width:861px)');
var cnt=document.querySelector('.cnt'),prog=document.querySelector('.prog b'),bk=document.querySelector('.bk'),nx=document.querySelector('.nx');
function pad(a){var x=Math.max(0,a[0]-26),y=Math.max(0,a[1]-26),r=Math.min(1200,a[0]+a[2]+26),b=Math.min(800,a[1]+a[3]+26);return [x,y,r-x,b-y].join(' ')}
function layout(){root.classList.toggle('book',mq.matches);pgs.forEach(function(p){var s=p.querySelector('.pic svg'),a=p.getAttribute('data-art');if(s)s.setAttribute('viewBox',(!mq.matches&&a)?pad(a.split(',').map(Number)):'0 0 1200 800')})}
function ui(){cnt.innerHTML='<b>'+(cur+1)+' / '+n+'</b><i>'+L[cur]+'</i>';prog.style.width=((cur+1)/n*100)+'%';bk.disabled=cur===0;nx.disabled=cur===n-1;
  pgs.forEach(function(p,i){p.setAttribute('aria-hidden',i===cur?'false':'true')})}
function finish(){clearTimeout(tm);pgs.forEach(function(p,i){p.classList.remove('leave','enter','under');if(i!==cur)p.classList.remove('cur')});turning=false}
function show(i,instant){if(i<0||i>=n)return;finish();var old=cur,po=pgs[old],pn=pgs[i];pn.classList.add('cur');
  if(!instant&&VA.motion()&&i!==old){turning=true;if(i>old)po.classList.add('leave');else{pn.classList.add('enter');po.classList.add('under')}tm=setTimeout(finish,720)}
  else if(po!==pn)po.classList.remove('cur');
  cur=i;ui();pn.scrollTop=0;VA.play(pn,instant?0:0.06,1,instant?2300:2100)}
bk.addEventListener('click',function(){show(cur-1)});nx.addEventListener('click',function(){show(cur+1)});
document.addEventListener('keydown',function(e){if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();show(cur+1)}else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();show(cur-1)}else if(e.key==='Home'){show(0)}else if(e.key==='End'){show(n-1)}});
var box=document.querySelector('.pgbox'),sx=0,sy=0,st=0;
box.addEventListener('touchstart',function(e){var t=e.touches[0];sx=t.clientX;sy=t.clientY;st=Date.now()},{passive:true});
box.addEventListener('touchend',function(e){var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>60&&Math.abs(dx)>1.6*Math.abs(dy)&&Date.now()-st<900)show(cur+(dx<0?1:-1))},{passive:true});
mq.addEventListener?mq.addEventListener('change',layout):mq.addListener(layout);
VA.addSwitch(document.querySelector('.bar'));VA.loops('.pg');
VA.register({count:n,go:function(i){show(i,true)},stage:function(i){return pgs[i].querySelector('.pic')},label:function(i){return L[i]},index:function(){return cur},busy:function(){return turning}});
layout();pgs[0].classList.add('cur');ui();VA.play(pgs[0],0,1,2300);
})();`;

  let html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(piece.title)}</title><link rel="stylesheet" href="${fontsUrl}"><style>${css}</style></head>
<body><main class="pgbox">${pagesHtml}</main>
<nav class="bar" aria-label="Turn the page"><span class="prog"><b></b></span><button class="bk" type="button" aria-label="Previous page">‹ Back</button><div class="cnt" aria-live="polite"></div><button class="nx" type="button" aria-label="Next page">Next ›</button></nav>
<script>${playJs}</script><script>${js}</script></body></html>`;
  html = addSources(html, loadSources(piece.text || piece.id));
  return html;
}
