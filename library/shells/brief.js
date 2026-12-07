// Page style: PROJECT BRIEF. A plan on one page in set blocks: what done looks like, why it matters, how it works, who does what,
// what we need, the plan, the risks, the short version. Every block has a drawn picture that BUILDS as the block scrolls into
// view (about 2 s): the finished-state picture, a process diagram that moves step by step, roles on a map, a plan whose bars grow.
// Big numbers count up with the picture (data-count, kit/play.js). It works from a household project to a business plan: the
// register comes from the piece's fonts, palette and words (board Tone). The reader marks nothing; nothing is saved.
//
// Piece format (every block is optional; list the ones the text has, in the order the text has them):
//   { id, style: 'brief', text?, lookName, board: {art, creativity, motion}, title, short, source,
//     fonts: ['Family:wght@400;700'], css: '…extra css',
//     theme: { ink, accent, hi, dark, muted, font, head, mono, paper },          // all optional
//     hero:  { kicker, chips: ['25 households', …], title, note?: html (a line under the title), lede: html, bg?, scene: () => svg },
//     blocks: [ { id, label (the nav chip), head, layout: 'split' | 'flip' | 'wide' (default 'split'), bg, dark?: true,
//                 intro?: html, outro?: html,
//                 stats?: [ { value: 25, label: html, at?: [a, b] } ]                  // big numbers that count up (always under the picture)
//                 steps?: [ { title, html, at?: [a, b] } ]                              // a numbered process; each item's bar fills over its window
//                 cards?: [ { head, html, at? } ]                                       // what we need / the plan (the bar fills for the plan)
//                 roles?: [ { head, html, at? } ]                                       // who does what
//                 pairs?: [ { risk, html (the response), at? } ]                        // risk → response
//                 scene?: () => svg  (the block's picture; --p 0 → 1; without one the block is text only, used for the short version) } ] }
// Lists go under the picture, inside its frame, in the 'wide' layout (so the picture and its list build together) and beside it otherwise.
// Contract (STYLES.md): every sentence readable with scripts off (the markup carries --p:1; lists show finished); the picture
// of each block plays from its start state when it arrives; the Motion switch turns it off; VA.register makes each picture a beat.
import { esc } from '../kit/hand.js';
import { credit } from '../kit/page.js';
import { sceneCss } from '../kit/scene.js';
import { playCss, playJs } from '../kit/play.js';
import { boardChip } from '../kit/page.js';
import { addSources, loadSources } from '../kit/sources.js';

const FONTS = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Barlow:wght@400;500;600;700&display=swap';

export default async function brief(piece) {
  const th = { ink: '#2B3A4A', accent: '#D6342B', hi: '#FFD21F', dark: '#26323F', muted: '#566574', paper: '#FFFFFF', font: "'Barlow', system-ui, sans-serif", head: "'Barlow Condensed', 'Arial Narrow', sans-serif", mono: "'Barlow', system-ui, sans-serif", ...(piece.theme || {}) };
  const fontsUrl = piece.fonts ? 'https://fonts.googleapis.com/css2?' + piece.fonts.map((f) => 'family=' + f).join('&') + '&display=swap' : FONTS;
  const hero = piece.hero, blocks = piece.blocks;
  const win = (it, k, n) => (it.at || [0.06 + (k / n) * 0.84, 0.06 + ((k + 0.85) / n) * 0.84]).map((v) => +v.toFixed(3));
  const wstyle = (it, k, n) => { const w = win(it, k, n); return `--a:${w[0]};--b:${w[1]}`; };

  // ---------- the lists ----------
  const lists = (b) => {
    let s = '';
    if (b.stats) s += `<ul class="stats" style="--n:${b.stats.length}">${b.stats.map((x, k) => { const w = win(x, k, b.stats.length); return `<li class="stat it" style="--a:${w[0]};--b:${w[1]}"><b class="num" data-count="0,${x.value},${w[0]},${w[1]}">${x.value}</b><span>${x.label}</span></li>`; }).join('')}</ul>`;
    if (b.steps) s += `<ol class="steps" style="--n:${b.steps.length}">${b.steps.map((x, k) => `<li class="it" style="${wstyle(x, k, b.steps.length)}"><span class="sn" aria-hidden="true">${k + 1}</span><div><h3>${esc(x.title)}</h3><div class="d">${x.html}</div></div><i class="bar" aria-hidden="true"></i></li>`).join('')}</ol>`;
    if (b.cards) s += `<ul class="cards" style="--n:${b.cards.length}">${b.cards.map((x, k) => `<li class="it card" style="${wstyle(x, k, b.cards.length)}"><h3>${x.head}</h3><div class="d">${x.html}</div><i class="bar" aria-hidden="true"></i></li>`).join('')}</ul>`;
    if (b.roles) s += `<ul class="roles">${b.roles.map((x, k) => `<li class="it role" style="${wstyle(x, k, b.roles.length)}"><h3>${x.head}</h3><div class="d">${x.html}</div></li>`).join('')}</ul>`;
    if (b.pairs) s += `<ul class="pairs" style="--n:${b.pairs.length}">${b.pairs.map((x, k) => `<li class="it pair" style="${wstyle(x, k, b.pairs.length)}"><h3 class="risk">${x.risk}</h3><span class="arr" aria-hidden="true"></span><div class="d resp">${x.html}</div></li>`).join('')}</ul>`;
    return s;
  };
  const split = (b) => {   // [lists beside the text, lists inside the picture's frame]
    if (!b.scene) return [lists(b), ''];
    const st = b.stats ? lists({ stats: b.stats }) : '', rest = lists({ ...b, stats: null });
    return (b.layout || 'split') === 'wide' ? ['', st + rest] : [rest, st];
  };

  let body = '', prevBg = hero.bg || '#FFFBEA', n = 0;
  const beats = [];
  blocks.forEach((b) => {
    const lay = b.scene ? b.layout || 'split' : 'plain';
    const [side, under] = split(b);
    const num = b.scene ? String(++n).padStart(2, '0') : '';
    if (b.scene) beats.push(b.id);
    body += `<section class="blk ${lay}${b.dark ? ' dark' : ''}" id="b-${b.id}" data-id="${b.id}" style="--bg:${b.bg};--prev:${prevBg}"><div class="wrap"><div class="bgrid">
      <div class="btext">${num ? `<p class="bn"><span>${num}</span>${esc(b.label)}</p>` : `<p class="bn plainbn">${esc(b.label)}</p>`}<h2>${esc(b.head)}</h2>${b.intro || ''}${side}</div>
      ${b.scene ? `<div class="scene stage" data-beat="${b.id}" data-label="${esc(b.label)}" style="--p:1">${b.scene()}${under}</div>` : ''}
      ${b.outro ? `<div class="bout">${b.outro}</div>` : ''}</div></div></section>`;
    prevBg = b.bg;
  });

  const nav = `<nav class="nav" aria-label="Sections"><div class="nav-in"><a class="top" href="#top">${esc(piece.short || piece.title)}</a><div class="chips">${blocks.map((b) => `<a href="#b-${b.id}" data-nav="${b.id}">${esc(b.label)}</a>`).join('')}</div></div><i class="nprog" aria-hidden="true"></i></nav>`;

  const css = `
:root{--ink:${th.ink};--acc:${th.accent};--hi:${th.hi};--dark:${th.dark};--muted:${th.muted};--font:${th.font};--head:${th.head};--mono:${th.mono};--paper:${th.paper}}
*{box-sizing:border-box}html{scroll-padding-top:64px}
body{margin:0;background:${hero.bg || '#FFFBEA'};color:var(--ink);font:18px/1.62 var(--font);-webkit-text-size-adjust:100%}
.wrap{max-width:1240px;margin:0 auto;padding:0 clamp(16px,4vw,40px)}
h1,h2,h3{font-family:var(--head);margin:0;line-height:1.05;letter-spacing:.005em}
p{margin:0 0 .85em}
.dots{background-image:radial-gradient(circle,rgba(43,58,74,.22) 2.2px,transparent 2.6px);background-size:26px 26px}
/* nav */
.nav{position:sticky;top:0;z-index:30;background:rgba(255,255,255,.95);backdrop-filter:blur(10px);border-bottom:3px solid var(--ink)}
.nav-in{max-width:1240px;margin:0 auto;padding:0 clamp(16px,4vw,40px);display:flex;align-items:center;gap:14px;min-height:52px}
.nav .top{font:800 clamp(18px,2.2vw,24px) var(--head);text-transform:uppercase;letter-spacing:.03em;color:var(--ink);text-decoration:none;white-space:nowrap;min-height:44px;display:flex;align-items:center;flex:0 0 auto}
.chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;flex:1 1 auto;justify-content:flex-end}
.chips::-webkit-scrollbar{display:none}
.chips a{flex:0 0 auto;min-height:44px;padding:0 14px;display:flex;align-items:center;font:700 15px var(--font);color:var(--ink);text-decoration:none;border-bottom:4px solid transparent}
.chips a:hover{background:#FFF3B8}.chips a[aria-current=true]{border-bottom-color:var(--acc)}
.nav a:focus-visible,.msw:focus-visible{outline:4px solid #2F6FDE;outline-offset:-4px}
.nprog{position:absolute;left:0;bottom:-3px;height:4px;width:0;background:var(--acc)}
/* hero */
.hero{background-color:${hero.bg || '#FFFBEA'}}
.hero-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:clamp(22px,4vw,56px);align-items:center;padding-top:clamp(36px,6vw,84px);padding-bottom:clamp(30px,5vw,70px)}
.kick{display:inline-block;font:800 15px var(--font);letter-spacing:.14em;text-transform:uppercase;background:var(--ink);color:#fff;padding:7px 14px;border-radius:6px;margin:0 0 18px}
.hero h1{font-size:clamp(44px,7vw,92px);font-weight:800;text-transform:uppercase;letter-spacing:.01em}
.hero h1 mark{background:linear-gradient(180deg,transparent 58%,var(--hi) 58%);color:inherit}
.hchips{list-style:none;display:flex;flex-wrap:wrap;gap:10px;margin:22px 0 22px;padding:0}
.hchips li{font:800 clamp(18px,2.2vw,24px) var(--head);text-transform:uppercase;letter-spacing:.04em;background:var(--hi);border:3px solid var(--ink);border-radius:8px;padding:5px 14px 4px}
.lede{font-size:clamp(18px,1.6vw,21px);max-width:34em}
.note{font-size:15px;color:var(--muted);max-width:36em;border-left:5px solid var(--hi);padding-left:14px;margin-top:20px}
/* blocks */
.blk{background:linear-gradient(180deg,var(--prev) 0,var(--bg) 120px);padding:clamp(48px,7vw,104px) 0}
.bgrid{display:grid;gap:clamp(22px,3.4vw,48px) clamp(24px,4vw,64px);grid-template-columns:minmax(0,.86fr) minmax(0,1.24fr);grid-template-areas:"t s" "o s";align-items:start}
.flip .bgrid{grid-template-columns:minmax(0,1.24fr) minmax(0,.86fr);grid-template-areas:"s t" "s o"}
.wide .bgrid{grid-template-columns:minmax(0,1fr);grid-template-areas:"t" "s" "o"}
.plain .bgrid{grid-template-columns:minmax(0,1fr);grid-template-areas:"t" "o"}
.btext{grid-area:t}.stage{grid-area:s}.bout{grid-area:o;max-width:44em}
.split .stage,.flip .stage{position:sticky;top:76px;align-self:start}
.wide .btext{max-width:48em}
.bn{display:flex;align-items:center;gap:12px;font:800 16px var(--font);letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin:0 0 14px}
.bn span{display:inline-grid;place-items:center;min-width:46px;height:46px;background:var(--hi);border:3px solid var(--ink);border-radius:10px;font:800 24px var(--head);letter-spacing:0;color:var(--ink)}
.blk h2{font-size:clamp(38px,5.4vw,68px);font-weight:800;text-transform:uppercase;margin-bottom:.45em;background:linear-gradient(180deg,transparent 62%,rgba(255,210,31,.75) 62%);display:inline;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.btext h2+*{margin-top:.9em}.btext>p,.btext>ol,.btext>ul{max-width:34em}
.btext>p:first-of-type+h2{margin-top:0}
.btext{font-size:clamp(18px,1.5vw,20px)}
.stage{background:#fff radial-gradient(circle,rgba(43,58,74,.2) 2.2px,transparent 2.6px) 0 0/26px 26px;border:3px solid var(--ink);border-radius:20px;overflow:hidden;box-shadow:8px 8px 0 rgba(43,58,74,.16)}
.stage>svg{display:block;width:100%;height:auto}
.hero-stage{grid-area:auto;position:static;background:#fff radial-gradient(circle,rgba(43,58,74,.2) 2.2px,transparent 2.6px) 0 0/26px 26px}
/* lists */
.it{--t:clamp(0,(var(--p) - var(--a))/(var(--b) - var(--a)),1)}
ul.stats,ul.cards,ul.roles,ul.pairs,ol.steps{list-style:none;margin:0;padding:0}
.stats{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:0;border-top:3px solid var(--ink);background:#fff}
.stat{padding:16px 14px 16px;border-left:3px solid var(--ink);display:flex;flex-direction:column;gap:2px;opacity:calc(.35 + .65*var(--t))}
.stat:first-child{border-left:0}
.num{font:800 clamp(46px,6.2vw,84px)/.95 var(--head);color:var(--acc);display:block;transform:translateY(calc((1 - var(--t))*10px))}
.stat span{font:700 clamp(15px,1.5vw,18px)/1.25 var(--font)}
.steps,.cards,.pairs{display:grid;gap:14px}
.wide .steps{grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:0;border-top:3px solid var(--ink);background:#fff}
.wide .cards{grid-template-columns:repeat(var(--n,5),minmax(0,1fr));gap:0;border-top:3px solid var(--ink);background:#fff}
.wide .pairs{grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:0;border-top:3px solid var(--ink);background:#fff}
.stage .steps>li,.stage .cards>li,.stage .pairs>li{border-left:3px solid var(--ink);padding:16px 16px 20px;position:relative;opacity:calc(.4 + .6*var(--t))}
.stage .steps>li:first-child,.stage .cards>li:first-child,.stage .pairs>li:first-child{border-left:0}
.steps>li{display:grid;grid-template-columns:44px minmax(0,1fr);gap:4px 12px;align-items:start}
.sn{display:grid;place-items:center;width:44px;height:44px;background:var(--hi);border:3px solid var(--ink);border-radius:50%;font:800 24px var(--head);transform:scale(calc(.6 + .4*var(--t)))}
.stage li h3,.btext li h3{font-size:clamp(22px,2.2vw,28px);font-weight:800;text-transform:uppercase;letter-spacing:.02em}
.d{font-size:16px;line-height:1.5;margin-top:4px}
.d p{margin:0 0 .5em}.d p:last-child{margin:0}
.steps .d{grid-column:1/-1}
.bar{position:absolute;left:0;right:0;bottom:0;height:7px;background:var(--hi);transform-origin:left;transform:scaleX(var(--t))}
.card h3{margin-bottom:2px}
.btext .cards>li,.btext .roles>li{background:#fff;border:3px solid var(--ink);border-radius:14px;padding:16px 18px 20px;position:relative;overflow:hidden;opacity:1}
.btext .cards>li h3{border-bottom:0}
.btext .roles>li{border-left-width:12px;border-left-color:var(--hi)}
.btext .roles,.btext .cards{display:grid;gap:14px;margin-top:22px}
.btext .roles>li:nth-child(2){border-left-color:#FF8A5B}.btext .roles>li:nth-child(3){border-left-color:#8FB8D6}.btext .roles>li:nth-child(4){border-left-color:var(--acc)}
.pair{display:grid;grid-template-rows:auto auto 1fr;gap:8px;align-content:start}
.risk{background:var(--ink);color:#fff;padding:10px 14px 8px;border-radius:4px 14px 14px 4px;display:inline-block;justify-self:start;font-size:clamp(20px,2vw,26px);line-height:1.1}
.arr{display:block;width:4px;height:22px;background:var(--acc);margin-left:20px;position:relative}
.arr::after{content:'';position:absolute;left:-8px;bottom:-4px;border:10px solid transparent;border-top:12px solid var(--acc);border-bottom:0}
.resp{font-size:16.5px}
.bn.plainbn{color:rgba(255,255,255,.7)}
/* the dark block */
.dark{background:var(--dark)!important;color:#fff;padding:clamp(56px,8vw,112px) 0}
.dark h2{background:none;color:var(--hi)}
.dark .btext{font-size:clamp(22px,2.8vw,34px);line-height:1.35;max-width:30em}
.dark .bn{color:rgba(255,255,255,.7)}
.dark .btext p{max-width:none}
footer{background:var(--dark);color:#B8C4CF;padding:0 0 70px;font-size:14px}footer p{margin:10px 0 0}
.board-chip{display:inline-block;font:600 12px var(--font);background:#fff;color:var(--ink);border:1.5px solid var(--ink);border-radius:99px;padding:5px 12px}
@media(max-width:860px){
  body{font-size:17px}
  .hero-grid,.bgrid,.flip .bgrid{grid-template-columns:minmax(0,1fr);grid-template-areas:"t" "s" "o"}
  .split .stage,.flip .stage{position:static}
  .nav .top{max-width:42vw;overflow:hidden;text-overflow:ellipsis}
  .stats{grid-template-columns:repeat(2,minmax(0,1fr))}.stat:nth-child(3){border-left:0}.stat:nth-child(n+3){border-top:3px solid var(--ink)}
  .wide .steps,.wide .cards,.wide .pairs{grid-template-columns:minmax(0,1fr)}
  .stage .steps>li,.stage .cards>li,.stage .pairs>li{border-left:0;border-top:3px solid var(--ink)}
  .stage .steps>li:first-child,.stage .cards>li:first-child,.stage .pairs>li:first-child{border-top:0}
  .stage{box-shadow:5px 5px 0 rgba(43,58,74,.16);border-radius:16px}
}
@media(max-width:520px){.nav .top{display:none}.chips{justify-content:flex-start}}
@media print{.nav,.msw{display:none!important}.stage{box-shadow:none}}
${piece.css || ''}`;

  const js = `(function(){
var VA=window.VA,nav=document.querySelector('.nav'),navH=function(){return nav.offsetHeight};
var stages=[].slice.call(document.querySelectorAll('.scene[data-beat]')),cur=-1;
var secs=[].slice.call(document.querySelectorAll('.blk')),links=[].slice.call(document.querySelectorAll('[data-nav]')),prog=document.querySelector('.nprog');
function thr(s){var h=s.getBoundingClientRect().height||1;return Math.max(.08,Math.min(.45,innerHeight*.55/h))}
stages.forEach(function(s){VA.arrive(s,{ms:2200,threshold:thr(s)})});
function go(i,instant){var s=stages[i];cur=i;
  var r=s.getBoundingClientRect(),y=scrollY+r.top-navH()-14;
  if(i===0)y=0;window.scrollTo({top:Math.max(0,y),behavior:'instant'});
  if(s._io&&!s._arrived){s._io.disconnect();s._arrived=true}
  VA.play(s,0,1,2200)}
var tick=0;function onScroll(){if(tick)return;tick=requestAnimationFrame(function(){tick=0;
  var h=document.documentElement,max=h.scrollHeight-innerHeight;prog.style.width=(max>0?scrollY/max*100:0)+'%';
  var at=-1,y=navH()+Math.min(160,innerHeight*.25);secs.forEach(function(s,k){if(s.getBoundingClientRect().top<=y)at=k});
  links.forEach(function(a){a.setAttribute('aria-current',String(secs[at]&&a.dataset.nav===secs[at].dataset.id))});
  var best=0,bd=1e9;stages.forEach(function(s,k){var r=s.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-innerHeight/2);if(d<bd){bd=d;best=k}});cur=best})}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
VA.addSwitch();VA.loops('.scene');
VA.register({count:stages.length,go:function(i){go(i)},stage:function(i){return stages[i]},label:function(i){return stages[i].dataset.label||String(i+1)},index:function(){return cur}});
})();`;

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(piece.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="${fontsUrl}" rel="stylesheet">
<style>${sceneCss}${playCss}${css}</style></head><body>
${nav}
<header class="hero dots" id="top"><div class="wrap hero-grid"><div><p class="kick">${esc(hero.kicker)}</p><h1>${esc(hero.title)}</h1>${hero.chips && hero.chips.length ? `<ul class="hchips">${hero.chips.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}<div class="lede">${hero.lede}</div>${hero.note ? `<p class="note">${hero.note}</p>` : ''}</div>
<div class="scene stage hero-stage" data-beat="hero" data-label="${esc(hero.kicker)}" style="--p:1">${hero.scene()}</div></div></header>
<main>${body}</main>
<footer><div class="wrap">${boardChip(piece.board, 'Project brief', piece.lookName)}${credit(piece.source)}</div></footer>
<script>${playJs}</script><script>${js}</script></body></html>`;
  return addSources(html, loadSources(piece.text || piece.id), { ink: 'var(--ink)', accent: 'var(--acc)', font: 'var(--font)' });
}
