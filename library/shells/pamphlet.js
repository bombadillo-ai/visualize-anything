// Page style: PAMPHLET. A printable one-sheet leaflet in columns: masthead, a hero "recipe" card, columns of words with
// pictures set into them at different sizes, callouts, fold lines. Lots of words, a good amount of pictures.
//
// On screen the sheet (Letter proportion, centred, paper texture) UNFOLDS on load; then each picture BUILDS (about 2.4 s)
// the first time it is well in view, in reading order (never two at once), and ambient loops keep it alive. A Replay
// button folds it shut and does it again. In print everything is the finished frame (--p:1), buttons are gone, backgrounds
// print, and the sheet is scaled to ONE Letter / A4 page (zoom in @media print), with the printed list of sources inside it.
// On a phone it is one column and still a sheet.
//
// Piece format (pieces/<id>/piece.js):
//   { id, style: 'pamphlet', text?: '<base text id>', lookName, board: { art, creativity, motion }, title, source,
//     fonts: ['Oswald:wght@400;700', …],             // Google Fonts family strings
//     theme: { desk, paper, ink, accent, accent2, muted, rule, headFont, bodyFont, bodySize: '14.5px', phoneSize: '16px', headCase: 'uppercase' },
//     extraCss: '…',                                  // optional, piece-specific CSS
//     rows: [ { cls?, cols: [ { span: 1..6, blocks: [ block, … ] }, … ] }, … ],   // each row is a 6-column grid; span 2 = a third
//     footer?: html }
//   block (one of):
//     { kind: 'title', kicker, title, sub, html }               the masthead words (h1 + lede)
//     { kind: 'text', num?, head?, html, cls? }                 a headed passage ('<p>…</p>', lists, tables allowed)
//     { kind: 'pic', scene, label, ms?, frame?, fit?, cls? }     a picture: scene() returns an <svg> (kit/scene.js); frame = a
//                                                               background colour for the plate, or 'none' (sits on the paper)
//     { kind: 'callout', head?, html, tone?: 'accent'|'ink'|'paper', cls? }
//     { kind: 'html', html }
//   Every sentence of the text's document.md must be in the blocks (check-piece reads the page with scripts off).
//   Pictures register as the page's beats, in reading order (VA.register).
// Nothing here is specific to one text.
import { esc } from '../kit/hand.js';
import { credit } from '../kit/page.js';
import { sceneCss } from '../kit/scene.js';
import { playCss, playJs } from '../kit/play.js';
import { boardChip } from '../kit/page.js';
import { addSources, loadSources } from '../kit/sources.js';

const GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .42 0 0 0 0 .27 0 0 0 0 .12 0 0 0 .1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const css = (T) => `
:root{--desk:${T.desk};--paper:${T.paper};--ink:${T.ink};--accent:${T.accent};--accent2:${T.accent2};--muted:${T.muted};--rule:${T.rule};--head:${T.headFont};--body:${T.bodyFont};--fs:${T.bodySize}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--desk);color:var(--ink);font:400 var(--fs)/1.45 var(--body)}
.desk{min-height:100vh;padding:18px 16px 96px;background:var(--desk) repeating-linear-gradient(135deg,rgba(255,255,255,.035) 0 2px,transparent 2px 22px)}
.bar{width:min(1160px,100%);margin:0 auto 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.btn{min-height:44px;padding:0 18px;border:2px solid var(--paper);border-radius:99px;background:transparent;color:var(--paper);font:600 14px/1 var(--head);letter-spacing:.06em;text-transform:uppercase;cursor:pointer}
.btn:hover{background:var(--paper);color:var(--ink)}
.btn:focus-visible{outline:3px solid #8FC1FF;outline-offset:2px}
.bar .hint{color:var(--paper);opacity:.7;font:500 13px var(--body);margin-left:auto}
.sheet{position:relative;width:min(1160px,100%);margin:0 auto;padding:30px 32px 24px;background:var(--paper) ${GRAIN};box-shadow:0 34px 60px -22px rgba(0,0,0,.65),0 0 0 1px rgba(0,0,0,.25);hyphens:auto}
.sheet:after{content:'';position:absolute;inset:0;pointer-events:none;z-index:0;background:
 linear-gradient(90deg,transparent calc(33.333% + 7px - 10px),rgba(90,50,20,.05) calc(33.333% + 6px),rgba(90,50,20,.14) calc(33.333% + 7px),rgba(255,255,255,.4) calc(33.333% + 8px),transparent calc(33.333% + 17px)),
 linear-gradient(90deg,transparent calc(66.666% - 17px),rgba(90,50,20,.05) calc(66.666% - 8px),rgba(90,50,20,.14) calc(66.666% - 7px),rgba(255,255,255,.4) calc(66.666% - 6px),transparent calc(66.666% + 3px))}
.row{position:relative;z-index:1;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:0 20px;margin-bottom:22px}
.col{display:flex;flex-direction:column;gap:12px;min-width:0}
.blk{min-width:0}
.blk p{margin:0 0 .55em}.blk p:last-child{margin-bottom:0}
.kicker{margin:0 0 6px;font:italic 500 19px var(--body);color:var(--accent)}
h1{margin:0;font:700 clamp(40px,5.6vw,54px)/.96 var(--head);text-transform:${T.headCase};letter-spacing:.02em}
.sub{margin:8px 0 10px;font:600 17px var(--head);text-transform:uppercase;letter-spacing:.14em;color:var(--accent)}
.lede{font-size:calc(var(--fs) + 1.5px);line-height:1.45}
.blk h2{display:block;margin:0 0 8px;padding-bottom:4px;font:700 21px/1.05 var(--head);text-transform:${T.headCase};letter-spacing:.04em;background:linear-gradient(var(--accent),var(--accent)) 0 100%/38% 3px no-repeat;transition:background-size .9s ease}
.blk.seen h2,html:not(.js) .blk h2{background-size:100% 3px}
.num{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;margin-right:8px;border-radius:50%;background:var(--accent);color:var(--paper);font:700 17px/1 var(--head);vertical-align:2px;letter-spacing:0}
.blk ol{margin:0 0 .55em;padding-left:1.35em}.blk li{margin:0 0 .35em}.blk li::marker{font-family:var(--head);font-weight:700;color:var(--accent)}
.blk strong{font-weight:700}
table.mini{width:100%;table-layout:fixed;border-collapse:collapse;font-size:calc(var(--fs) - .5px)}
table.mini th{text-align:left;padding:3px 6px;font:600 12px var(--head);letter-spacing:.07em;text-transform:uppercase;color:var(--accent)}
table.mini td{padding:3px 6px;border-top:1.5px solid var(--ink);vertical-align:top;overflow-wrap:anywhere}
table.mini td:first-child{font:600 14.5px/1.15 var(--head);letter-spacing:.02em;width:40%}
table.mini.dashed td{border-top:1.5px dashed var(--ink)}
.pull{margin:2px 0 .7em!important;padding:7px 10px;border-left:6px solid var(--accent);background:rgba(214,42,31,.08);font:italic 500 calc(var(--fs) + 3px)/1.3 var(--body)}
.aside{margin-top:.5em!important;padding:6px 9px;border:1.5px dashed var(--ink);font-size:calc(var(--fs) - .5px)}
.callout{padding:10px 14px 12px;border:3px solid var(--ink)}
.callout h2{background-image:none;color:inherit;border:0;padding-bottom:0}
.callout p{font:italic 500 calc(var(--fs) + 2.5px)/1.3 var(--body)}
.callout.accent{background:var(--accent);color:var(--paper)}.callout.ink{background:var(--ink);color:var(--paper)}.callout.paper{background:var(--paper)}
.callout strong{font-weight:600}
.fig{margin:0}
.row.masthead .fig{margin:-24px -8px -6px -16px}
.fig.tilt{width:97%;align-self:center;transform:rotate(-1.4deg)}
.pic{position:relative;border:2.5px solid var(--ink);border-radius:3px;padding:4px;background:var(--fb,transparent)}
.pic svg{display:block;width:100%;height:auto}
.pic.bare{border:0;padding:0;background:none}
.sheet .row.recipe{padding:14px 16px 8px;border:3.5px solid var(--ink);background:var(--recipe-bg,rgba(255,255,255,.35));box-shadow:6px 6px 0 var(--accent)}
.row.recipe>.col>.blk:last-child{margin-bottom:6px}
.row.recipe .txt p{font-size:calc(var(--fs) + 1.5px)}.row.recipe .txt .pull{font-size:calc(var(--fs) + 4px)}
@media (max-width:720px){.row.recipe .txt p,.row.recipe .txt .pull{font-size:inherit}}
.foot{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;margin-top:10px;padding-top:10px;border-top:2px solid var(--ink);font-size:12.5px;color:var(--muted)}
.foot .board-chip{background:rgba(0,0,0,.07)}
@media print{.foot .board-chip{display:none!important}}
@media (max-width:720px){.js .sheet .scene:has(>.sc-rp){padding-bottom:40px}.js .sc-rp{top:auto;bottom:4px;right:4px}}
.sc-rp{position:absolute;right:6px;top:6px;z-index:2;width:30px;height:30px;border-radius:50%;border:1px solid rgba(0,0,0,.18);background:rgba(255,255,255,.86);color:#222;font:600 15px/28px system-ui,sans-serif;text-align:center;cursor:pointer;padding:0;opacity:.75}.sc-rp:hover,.sc-rp:focus-visible{opacity:1}@media (max-width:700px){.sc-rp{width:46px;height:46px;font-size:19px;line-height:44px}}@media print{.sc-rp{display:none!important}}.foot p{margin:0;flex:1 1 320px}
.sheet .src-list{flex:1 1 100%;font-size:11.5px;line-height:1.3;color:var(--ink)}.sheet .src-list ol{margin:2px 0 0;padding-left:18px}.sheet .src-list li{margin:0 0 1px}
${sceneCss}
${playCss}
/* motion: the sheet unfolds, headings underline themselves; pictures build under the time player (kit/play.js) */
.js.unfold.motion-on .sheet .col{transform-origin:left center;animation:unfold 1s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--r,0)*.2s + var(--c,0)*.14s)}
@keyframes unfold{from{transform:perspective(1500px) rotateY(-86deg);opacity:0}60%{opacity:1}to{transform:none;opacity:1}}
.js.unfold.motion-on .sheet:after{animation:crease 1.8s ease both}
@keyframes crease{from{opacity:0}to{opacity:1}}
.js.motion-on .blk:not(.seen) h2{background-size:0 3px}
@media (max-width:720px){
 :root{--fs:${T.phoneSize}}
 .desk{padding:10px 8px 96px}.sheet{padding:18px 16px 18px;box-shadow:0 18px 40px -16px rgba(0,0,0,.6)}
 .row{grid-template-columns:1fr;gap:12px}.col{grid-column:1/-1!important}
 .sheet:after{display:none}
 .bar .hint{display:none}
 h1{font-size:44px}
 .sheet .row.recipe{padding:12px}
 .row.masthead .fig{margin:0}
}
@media print{
 @page{margin:0}
 html,body{background:var(--paper)!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
 .desk{padding:0;background:none!important;min-height:0}
 .bar,.msw{display:none!important}
 .sheet{width:1160px;margin:0 auto;zoom:${T.printZoom};box-shadow:none;break-inside:avoid;padding-top:28px;padding-bottom:18px}
 .scene{--p:1!important}
 .sheet *{animation:none!important;transition:none!important}
 .sheet .col{transform:none!important;opacity:1!important}
 .blk h2{background-size:100% 3px!important}
 .sheet:after{opacity:.6}
 .row.masthead .fig{margin-top:-4px}
 .sheet .src-list{display:block!important}
 .row,.blk{break-inside:avoid}
}
${T.extraCss || ''}
`;

const blockHtml = (b, ctx) => {
  if (b.kind === 'title') return `<div class="blk ttl">${b.kicker ? `<p class="kicker">${esc(b.kicker)}</p>` : ''}<h1>${esc(b.title)}</h1>${b.sub ? `<p class="sub">${esc(b.sub)}</p>` : ''}<div class="lede">${b.html || ''}</div></div>`;
  if (b.kind === 'text') return `<div class="blk txt${b.cls ? ' ' + b.cls : ''}">${b.head || b.num ? `<h2>${b.num ? `<span class="num">${b.num}</span>` : ''}${esc(b.head || '')}</h2>` : ''}${b.html}</div>`;
  if (b.kind === 'callout') return `<aside class="blk callout ${b.tone || 'paper'}${b.cls ? ' ' + b.cls : ''}">${b.head ? `<h2>${esc(b.head)}</h2>` : ''}${b.html}</aside>`;
  if (b.kind === 'pic') {
    const i = ctx.n++;
    const fb = b.frame && b.frame !== 'none' ? `;--fb:${b.frame}` : '';
    return `<figure class="blk fig${b.cls ? ' ' + b.cls : ''}"><div class="scene pic${b.frame === 'none' ? ' bare' : ''}" data-beat="${i}" data-ms="${b.ms || 2400}" data-label="${esc(b.label || 'Picture ' + (i + 1))}" style="--p:1${fb}">${b.scene()}</div></figure>`;
  }
  if (b.kind === 'html') return b.html;
  throw new Error('pamphlet: unknown block kind ' + b.kind);
};

export default async function pamphlet(piece) {
  const T = { desk: '#2A1810', paper: '#FFF4E8', ink: '#151515', accent: '#D62A1F', accent2: '#F28A1E', muted: '#6B5A50', rule: '#151515', headFont: "'Oswald', Impact, sans-serif", bodyFont: "'Playfair Display', Georgia, serif", bodySize: '14.5px', phoneSize: '16px', headCase: 'uppercase', printZoom: 0.66, extraCss: piece.extraCss, ...(piece.theme || {}) };
  const fontsUrl = 'https://fonts.googleapis.com/css2?' + (piece.fonts || []).map((f) => 'family=' + f).join('&') + '&display=swap';
  const ctx = { n: 0 };
  const rows = piece.rows.map((r, ri) => `<section class="row${r.cls ? ' ' + r.cls : ''}" style="--r:${ri}">${r.cols.map((c, ci) => `<div class="col" style="grid-column:span ${c.span};--c:${ci}">${c.blocks.map((b) => blockHtml(b, ctx)).join('')}</div>`).join('')}</section>`).join('');
  let html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(piece.title)}</title>
<script>document.documentElement.classList.add('unfold')</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="${fontsUrl}" rel="stylesheet">
<style>${css(T)}</style></head><body>
<div class="desk"><div class="bar"><button class="btn" type="button" data-replay>↺ Replay</button><button class="btn" type="button" data-print>Print this sheet</button><span class="hint">Letter or A4, one sheet. Hover a dotted phrase for its source.</span></div>
<main class="sheet" id="sheet">${rows}<footer class="foot">${boardChip(piece.board, 'Pamphlet', piece.lookName)}${credit(piece.source)}<!--SRC--></footer></main></div>
<script>${playJs}</script>
<script>${shellJs}</script>
</body></html>`;
  html = addSources(html, loadSources(piece.text || piece.id));
  // the printed list of sources lives inside the sheet (so it stays on the one page)
  const m = html.match(/<aside class="src-list">[\s\S]*?<\/aside>/);
  if (m) { const seen = new Set(); m[0] = m[0].replace(/<li>[\s\S]*?<\/li>/g, (li) => { const u = (li.match(/https?:\/\/[^\s<]+/) || [li])[0]; if (seen.has(u)) return ''; seen.add(u); return li; }); }
  if (m) html = html.replace(/<aside class="src-list">[\s\S]*?<\/aside>/, '').replace('<!--SRC-->', m[0]); else html = html.replace('<!--SRC-->', '');
  return html;
}

const shellJs = `(function(){
var VA=window.VA,root=document.documentElement,scenes=[].slice.call(document.querySelectorAll('.sheet .scene[data-beat]'));
var pending=[],nextAt=0,timer=0,io=null;
function ms(el){return +el.getAttribute('data-ms')||2400}
function start(el){el._arrived=true;pending=pending.filter(function(x){return x!==el});if(io)io.unobserve(el);el._io=null;VA.play(el,0,1,ms(el))}
function pump(){clearTimeout(timer);if(!pending.length)return;var now=Date.now();
  if(now<nextAt){timer=setTimeout(pump,nextAt-now+5);return}
  pending.sort(function(a,b){return scenes.indexOf(a)-scenes.indexOf(b)});var el=pending.shift();start(el);nextAt=Date.now()+650;if(pending.length)timer=setTimeout(pump,660)}
function watch(){
  if(io)io.disconnect();
  io=new IntersectionObserver(function(es){es.forEach(function(e){var el=e.target;if(!e.isIntersecting||el._arrived||pending.indexOf(el)>=0)return;pending.push(el);pump()})},{threshold:.4});
  scenes.forEach(function(el){if(el._arrived)return;el._io={disconnect:function(){io.unobserve(el)}};io.observe(el)})}
function init(){
  if(!('IntersectionObserver' in window)||!VA.motion()){scenes.forEach(function(el){el._arrived=true;VA.setP(el,1)});return}
  scenes.forEach(function(el){el._arrived=false;VA.play(el,0,0,0)});
  nextAt=Date.now()+900;watch()}
// the sheet unfolds, headings underline themselves when their block is first well in view
var blocks=[].slice.call(document.querySelectorAll('.sheet .blk'));
if('IntersectionObserver' in window){var bio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('seen');bio.unobserve(e.target)}})},{threshold:.2});blocks.forEach(function(b){bio.observe(b)})}else blocks.forEach(function(b){b.classList.add('seen')});
VA.loops('.sheet .scene');
VA.addSwitch();
VA.onMotion(function(v){if(!v){pending=[];clearTimeout(timer);scenes.forEach(function(el){el._arrived=true;VA.setP(el,1)});root.classList.remove('unfold')}});
function replay(){pending=[];clearTimeout(timer);window.scrollTo(0,0);
  root.classList.remove('unfold');void root.offsetWidth;
  if(VA.motion()){root.classList.add('unfold');blocks.forEach(function(b){b.classList.remove('seen');bio&&bio.observe(b)})}
  init()}
document.querySelector('[data-replay]').addEventListener('click',replay);
// Print. Some viewers (a page shown inside another site's frame, like claude.ai) block window.print() silently: then try
// a copy of the sheet in its own tab, and if that's blocked too, say so (5 Dec 2026: a print button that silently did nothing).
var printed=false;
document.querySelector('[data-print]').addEventListener('click',function(){
  scenes.forEach(function(el){VA.setP(el,1)});printed=false;try{window.print()}catch(e){}
  setTimeout(function(){if(printed)return;var w=null;
    try{w=window.open('','_blank');if(w){w.document.open();var c=root.cloneNode(true);[].slice.call(c.querySelectorAll('script,.sc-rp')).forEach(function(x){x.remove()});w.document.write('<!doctype html>'+c.outerHTML);w.document.close();w.focus();setTimeout(function(){try{w.print()}catch(e){}},900);return}}catch(e){}
    var h=document.querySelector('.hint');if(h)h.textContent='This viewer blocks printing. Open the sheet on its own page (or download it), then print: it fits one Letter or A4 sheet.'},700)});
window.addEventListener('beforeprint',function(){printed=true;scenes.forEach(function(el){VA.play(el,1,1,0)})});
// A small replay button on every moving picture, so a picture can be watched again where it is (5 Dec 2026: for a
// knot, watching it being tied is the point).
scenes.forEach(function(el){if(getComputedStyle(el).position==='static')el.style.position='relative';
  var b=document.createElement('button');b.type='button';b.className='sc-rp';b.textContent='\u21ba';b.title='Replay this picture';b.setAttribute('aria-label','Replay this picture');
  b.addEventListener('click',function(e){e.stopPropagation();el._arrived=true;pending=pending.filter(function(x){return x!==el});VA.play(el,0,1,ms(el))});el.appendChild(b)});
function current(){var best=0,bd=1e9,c=innerHeight/2;scenes.forEach(function(el,i){var r=el.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-c);if(d<bd){bd=d;best=i}});return best}
VA.register({count:scenes.length,
  go:function(i){var el=scenes[i];el.scrollIntoView({block:'center',behavior:'instant'});el._arrived=true;pending=pending.filter(function(x){return x!==el});VA.play(el,0,1,ms(el))},
  stage:function(i){return scenes[i]},label:function(i){return scenes[i].getAttribute('data-label')},index:current,
  busy:function(){return pending.length>0}});
init();
})();`;
