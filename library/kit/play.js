// The time player: motion for page styles that are not driven by scroll (slide deck, storybook, poster, pamphlet,
// checklist, mixed). The story shell ties a scene's --p to the scroll; here --p is played over time instead:
// a picture BUILDS when it arrives (a page turns, a slide comes up, a panel scrolls in, a step is ticked).
//
// Rules every page style keeps (STYLES.md):
//   - with no script, every scene rests on its finished frame (--p:1 in the markup);
//   - with motion on, a picture arrives unbuilt and builds over about 2 s (VA.play / VA.arrive), never a jump;
//   - the Motion switch (VA.switch) turns all of it off; the board's Motion setting wins over Reduce Motion;
//   - the page tells the checker how to step through it: VA.register({ count, go(i), stage(i), label(i) }).
//
// In a shell:   import { playCss, playJs } from '../kit/play.js';
//   put playCss in <style> (after sceneCss) and playJs in a <script> BEFORE the shell's own script, then use window.VA.
export const playCss = `
.msw{position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:max(14px,env(safe-area-inset-bottom,0px));z-index:40;border:0;border-radius:99px;min-height:44px;padding:0 16px;background:rgba(30,36,51,.88);color:#fff;font:600 13px system-ui,sans-serif;cursor:pointer}
.msw b{color:#8FE3A8}.still .msw b{color:#FFB4A8}
.msw:focus-visible{outline:3px solid #2F6FDE;outline-offset:2px}
@media print{.msw{display:none!important}}
`;

// One script, no dependencies. Defines window.VA.
export const playJs = `(function(){
var root=document.documentElement;root.classList.add('js');
var on=true,tweens=[],raf=0,listeners=[],beatApi=null;
function clamp(v){return v<0?0:v>1?1:v}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function counts(el){return [].slice.call(el.querySelectorAll('[data-count]'))}
// set a scene's progress (and any numbers that count up with it)
function setP(el,p){el.style.setProperty('--p',(+p).toFixed(4));el._p=+p;
  counts(el).forEach(function(c){var d=c.getAttribute('data-count').split(',').map(Number),t=clamp((p-d[2])/((d[3]-d[2])||1));
    c.textContent=(c.getAttribute('data-prefix')||'')+Math.floor(d[0]+(d[1]-d[0])*t+1e-6)+(c.getAttribute('data-suffix')||'')})}
function getP(el){return el._p!=null?el._p:parseFloat(getComputedStyle(el).getPropertyValue('--p'))||1}
function frame(now){raf=0;var live=[],ended=[];
  tweens.forEach(function(w){if(w.t0==null)w.t0=now;var t=clamp((now-w.t0-w.delay)/w.ms);if(now-w.t0<w.delay){live.push(w);return}
    setP(w.el,w.from+(w.to-w.from)*ease(t));if(t<1)live.push(w);else ended.push(w)});
  tweens=live;
  // callbacks run after the list is updated, so a callback may start a new tween
  ended.forEach(function(w){if(w.done)w.done()});
  if(tweens.length&&!raf)raf=requestAnimationFrame(frame)}
// play a scene from one progress value to another over ms (default 2000). With motion off it jumps to the end.
function play(el,from,to,ms,opts){opts=opts||{};tweens=tweens.filter(function(w){return w.el!==el});
  if(from==null)from=getP(el);
  el.classList.add('play');
  if(!on||ms===0){setP(el,to);if(opts.done)opts.done();return}
  setP(el,from);tweens.push({el:el,from:from,to:to,ms:ms||2000,delay:opts.delay||0,done:opts.done,t0:null});if(!raf)raf=requestAnimationFrame(frame)}
function busy(){return tweens.length>0}
// a scene that builds once (0 -> 1) the first time it is well in view; opts.ms, opts.from, opts.to, opts.threshold
function arrive(el,opts){opts=opts||{};if(!('IntersectionObserver' in window)){setP(el,opts.to==null?1:opts.to);return}
  if(on)setP(el,opts.from==null?0:opts.from);
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.disconnect();el._arrived=true;play(el,opts.from==null?0:opts.from,opts.to==null?1:opts.to,opts.ms||2200)})},{threshold:opts.threshold||.45});
  io.observe(el);el._io=io}
// ambient loops (.lp) play only while their scene is on screen
function loops(sel){if(!('IntersectionObserver' in window)){[].forEach.call(document.querySelectorAll(sel||'.scene'),function(s){s.classList.add('play')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('inview',e.isIntersecting);e.target.classList.toggle('play',e.isIntersecting&&on)})},{threshold:.15});
  [].forEach.call(document.querySelectorAll(sel||'.scene'),function(s){io.observe(s)})}
function setMotion(v){on=v;root.classList.toggle('motion-on',v);root.classList.toggle('still',!v);
  var b=document.querySelector('.msw');if(b){b.setAttribute('aria-pressed',String(v));b.innerHTML='Motion <b>'+(v?'on':'off')+'</b>'}
  if(!v){var all=tweens;tweens=[];all.forEach(function(w){setP(w.el,w.to);if(w.done)w.done()});
    [].forEach.call(document.querySelectorAll('.scene'),function(s){if(s._io&&!s._arrived){s._io.disconnect();s._arrived=true;setP(s,1)}s.classList.remove('play')})}
  else [].forEach.call(document.querySelectorAll('.scene.inview'),function(s){s.classList.add('play')});
  [].forEach.call(document.querySelectorAll('svg'),function(sv){if(sv.pauseAnimations&&!sv.ownerSVGElement){if(v)sv.unpauseAnimations();else sv.pauseAnimations()}});
  listeners.forEach(function(f){f(v)})}
// the Motion switch: one fixed button, bottom right (or inside a container you pass)
function addSwitch(where){var b=document.createElement('button');b.type='button';b.className='msw';b.title="Turn the page's motion on or off";
  (where||document.body).appendChild(b);b.addEventListener('click',function(){setMotion(!on)});setMotion(on);return b}
// for the checker and the tour: how many beats, how to go to one, which element shows it
function register(api){beatApi=api;window.__va={get count(){return api.count},go:function(i){return api.go(i)},
  stage:function(i){var el=api.stage?api.stage(i):null;if(!el)return null;var r=el.getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height}},
  label:function(i){return api.label?api.label(i):String(i+1)},get index(){return api.index?api.index():-1},get done(){return !busy()&&!(api.busy&&api.busy())},still:function(){setMotion(false)}}}
window.VA={setP:setP,getP:getP,play:play,arrive:arrive,loops:loops,busy:busy,motion:function(){return on},setMotion:setMotion,onMotion:function(f){listeners.push(f)},addSwitch:addSwitch,register:register,ease:ease,clamp:clamp};
root.classList.add('motion-on');
})();`;
