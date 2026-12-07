// The page kit: what every page style (library/shells/*.js) shares.
// - pic(): a library tile drawn into a page, with its SVG ids made unique, optionally as a 'line boil' (three redraws cycled).
// - motionCss / motionJs: the motion kinds from the board rules, switched by the board's Motion setting.
//   Autoplay only when in view; mouse-driven motion waits for the mouse; reduced motion gets stills and a play button.
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import { tileSvg } from './tile.js';
import { esc } from './hand.js';

const LIB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let uid = 0;

export async function loadTile(ref) {
  // ref: '<round>/<file>' (rounds/<round>/<file>, in the source repository only) or an absolute path
  const file = path.isAbsolute(ref) ? ref : path.join(LIB, 'rounds', ref + '.js');
  return (await import(pathToFileURL(file).href)).default;
}
export async function loadLook(id) {
  if (!id || id === 'whiteboard') return null;
  return (await import(pathToFileURL(path.join(LIB, 'styles', id + '.js')).href)).default;
}

const uniq = (svg, pre) => svg.replace(/\bid="([^"]+)"/g, `id="${pre}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${pre}$1)`).replace(/href="#([^"]+)"/g, `href="#${pre}$1"`);

// A picture. opts.motion: 'boil' | 'float' | null. opts.alt: accessible text (defaults to the tile's claim).
export async function pic(ref, look, opts = {}) {
  const tile = typeof ref === 'string' ? await loadTile(ref) : ref;
  const alt = esc(opts.alt || tile.claim || tile.title || '');
  const lk = typeof look === 'string' ? await loadLook(look) : look;
  if (opts.motion === 'boil') {
    const layers = [0, 17, 41].map((shift) => uniq(tileSvg(tile, lk, { seedShift: shift }), `p${++uid}-`));
    return `<div class="pic boil" data-motion="boil" role="img" aria-label="${alt}">${layers.map((s, i) => `<div class="l l${i}" aria-hidden="true">${s}</div>`).join('')}</div>`;
  }
  const svg = uniq(tileSvg(tile, lk), `p${++uid}-`);
  return `<div class="pic${opts.motion ? ' ' + opts.motion : ''}"${opts.motion ? ` data-motion="${opts.motion}"` : ''} role="img" aria-label="${alt}">${svg.replace('role="img"', 'aria-hidden="true"')}</div>`;
}

// Horizontal scrub: several frames of one picture; the pointer's x across it picks the frame (drag on a phone).
export function scrub(frames, alt, hint = 'Move across the picture') {
  return `<div class="pic scrub" data-motion="scrub" role="img" aria-label="${esc(alt)}" tabindex="0">${frames.map((s, i) => `<div class="f${i ? '' : ' on'}" aria-hidden="true">${uniq(s, `s${++uid}-`)}</div>`).join('')}<div class="scrub-hint">${esc(hint)} <span aria-hidden="true">⟷</span></div><div class="scrub-bar"><i></i></div></div>`;
}

export const boardChip = (b, style, look) =>
  `<div class="board-chip" title="The Visualizer Board settings this piece was made with">Art ${b.art} · Creativity ${b.creativity} · Motion ${b.motion} · ${esc(style)}${look ? ' · ' + esc(look) : ''}</div>`;

// The credit under every piece (7 Dec 2026): "Visualize Anything" links to the public website,
// and our own pieces add the company line. The public export sets HOUSE.owner to null: pieces people
// make with the plugin are theirs, so they get the linked credit but no Bombadillo copyright.
export const HOUSE = { site: 'https://visualize-anything.bombadillo-ai.com', siteLabel: 'visualize-anything.bombadillo-ai.com', owner: null, ownerSite: 'https://bombadillo-ai.com', year: 2026 };
const creditA = (href, text) => `<a href="${href}" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;text-underline-offset:2px">${text}</a>`;
export function credit(source, cls = '') {
  const s = esc(source || '');
  const linked = s.includes('Visualize Anything') ? s.replace('Visualize Anything', creditA(HOUSE.site, 'Visualize Anything')) : `Made with ${creditA(HOUSE.site, 'Visualize Anything')}.${s ? ' ' + s : ''}`;
  return `<p${cls ? ` class="${cls}"` : ''}>${linked}</p>${houseLine()}`;
}
// The short line alone (the site, and the company where HOUSE.owner is set): for tight spots such as a deck's last slide.
export function houseLine() {
  const house = HOUSE.owner ? `${creditA(HOUSE.site, HOUSE.siteLabel)} · © ${HOUSE.year} ${creditA(HOUSE.ownerSite, esc(HOUSE.owner))}` : `Made with ${creditA(HOUSE.site, 'Visualize Anything')} · ${creditA(HOUSE.site, HOUSE.siteLabel)}`;
  return `<p class="va-house" style="font-size:.86em;opacity:.85;margin:4px 0 0">${house}</p>`;
}

// Motion level → what's allowed (the board rules).
export const motionRules = (m) => ({
  autoplay: m >= 3,          // 1-2: nothing plays by itself
  reveal: m >= 3,            // gentle scroll reveals
  words: m >= 7,             // moving words in titles
  playButtons: m <= 2,       // anything that can move gets a play button
});

export const motionCss = `
.pic{position:relative}
.pic svg{display:block;width:100%;height:auto}
.boil .l{position:absolute;inset:0}.boil .l0{position:relative}
.boil .l1,.boil .l2{opacity:0}
.motion-on .boil.play .l0{animation:boil0 .75s steps(1) infinite}
.motion-on .boil.play .l1{animation:boil1 .75s steps(1) infinite}
.motion-on .boil.play .l2{animation:boil2 .75s steps(1) infinite}
@keyframes boil0{0%{opacity:1}33.3%{opacity:0}100%{opacity:0}}
@keyframes boil1{0%{opacity:0}33.3%{opacity:1}66.6%{opacity:0}}
@keyframes boil2{0%{opacity:0}66.6%{opacity:1}100%{opacity:1}}
.motion-on .float.play{animation:floaty 6s ease-in-out infinite}
@keyframes floaty{50%{transform:translateY(-10px) rotate(-.4deg)}}
.reveal{transition:opacity .9s ease,transform .9s ease}
.reveal.pending{opacity:0;transform:translateY(26px)}
.no-reveal .reveal.pending{opacity:1;transform:none}
.words .w{display:inline-block;opacity:0;transform:translateY(.5em) rotate(-2deg);transition:opacity .5s ease,transform .5s cubic-bezier(.2,1.4,.4,1)}
.words.seen .w{opacity:1;transform:none}
.no-words .words .w{opacity:1;transform:none}
.scrub{cursor:ew-resize;touch-action:pan-y;user-select:none}
.scrub .f{position:absolute;inset:0;opacity:0;transition:opacity .12s linear}.scrub .f:first-child{position:relative}
.scrub .f.on{opacity:1}
.scrub-hint{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);background:rgba(20,24,40,.78);color:#fff;font:600 13px/1 system-ui,sans-serif;padding:7px 12px;border-radius:99px;pointer-events:none;transition:opacity .4s}
.scrub.used .scrub-hint{opacity:0}
.scrub-bar{position:absolute;left:8%;right:8%;bottom:4px;height:3px;background:rgba(0,0,0,.08);border-radius:2px}.scrub-bar i{position:absolute;top:-4px;width:11px;height:11px;border-radius:50%;background:currentColor;left:0;transform:translateX(-50%)}
.playbtn{position:absolute;right:10px;bottom:10px;z-index:2;border:0;border-radius:99px;padding:8px 14px;font:600 13px system-ui,sans-serif;background:rgba(20,24,40,.82);color:#fff;cursor:pointer}
.board-chip{display:inline-block;font:600 12px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.04em;padding:6px 10px;border-radius:99px;background:rgba(0,0,0,.06);color:inherit}
@media (prefers-reduced-motion:reduce){.reveal.pending{opacity:1;transform:none}.words .w{opacity:1;transform:none}}
`;

// m: the board's Motion setting. Runs in the page.
export const motionJs = (m) => `
(function(){
  var R=${JSON.stringify(motionRules(m))};
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root=document.documentElement;
  if(!R.reveal||reduce)root.classList.add('no-reveal');
  if(!R.words||reduce)root.classList.add('no-words');
  root.classList.add('motion-on');
  var movers=[].slice.call(document.querySelectorAll('[data-motion="boil"],[data-motion="float"]'));
  var manual=!R.autoplay||reduce;
  if(manual){movers.forEach(function(el){var b=document.createElement('button');b.className='playbtn';b.type='button';b.textContent='\\u25B6 Play';
    b.onclick=function(){var on=el.classList.toggle('play');b.textContent=on?'\\u275A\\u275A Pause':'\\u25B6 Play'};el.appendChild(b)})}
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){var el=e.target;
      if(el.classList.contains('reveal')||el.classList.contains('words')){if(e.isIntersecting){el.classList.add('seen');el.classList.remove('pending')}return}
      if(!manual)el.classList.toggle('play',e.isIntersecting)})},{threshold:.25});
    document.querySelectorAll('.reveal,.words').forEach(function(el){if(el.classList.contains('reveal')&&R.reveal&&!reduce&&el.getBoundingClientRect().top>innerHeight)el.classList.add('pending');io.observe(el)});
    if(!manual)movers.forEach(function(el){io.observe(el)});
  }else{document.querySelectorAll('.reveal,.words').forEach(function(el){el.classList.add('seen')});if(!manual)movers.forEach(function(el){el.classList.add('play')})}
  document.querySelectorAll('.words').forEach(function(el){[].slice.call(el.querySelectorAll('.w')).forEach(function(w,i){w.style.transitionDelay=(i*70)+'ms'})});
  document.querySelectorAll('.scrub').forEach(function(el){var fs=el.querySelectorAll('.f'),bar=el.querySelector('.scrub-bar i');
    function set(x){var r=el.getBoundingClientRect(),t=Math.max(0,Math.min(.999,(x-r.left)/r.width)),k=Math.floor(t*fs.length);
      for(var i=0;i<fs.length;i++)fs[i].classList.toggle('on',i===k);if(bar)bar.style.left=(t*100)+'%';el.classList.add('used')}
    el.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'||e.buttons)set(e.clientX)});
    el.addEventListener('pointerdown',function(e){set(e.clientX)});
    el.addEventListener('keydown',function(e){var cur=[].findIndex.call(fs,function(f){return f.classList.contains('on')});var r=el.getBoundingClientRect();
      if(e.key==='ArrowRight'&&cur<fs.length-1)set(r.left+(cur+1.5)/fs.length*r.width);if(e.key==='ArrowLeft'&&cur>0)set(r.left+(cur-.5)/fs.length*r.width)});
  });
})();`;

// Split a line into moving words.
export const words = (t) => esc(t).split(/(\s+)/).map((w) => (/^\s+$/.test(w) ? w : `<span class="w">${w}</span>`)).join('');
