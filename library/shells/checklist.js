// Page style: CHECKLIST. A how-to as steps you tick off as you do them, a picture for each step, ticks saved on the device.
// Ticking a step plays its picture over about 2 s (things draw on, move, flow), hops a token along a route line at the top,
// and fills the group's progress bar; ticking every step plays a finale. Nothing here is specific to one text.
//
// Piece format (piece.sections are "groups", each with its own picture; a step plays a slice of that picture):
//   { id, style: 'checklist', text?, lookName, board: {art, creativity, motion}, title, short, source,
//     fonts: ['Family:wght@400;700'], css: '…extra css (tables, code…)',
//     theme: { ink, accent, ok, muted, cardBg, cardBorder, font, mono, head },   // all optional
//     token: '</>',   // optional: one or two characters on the progress token (default ✓)
//     hero: { kicker, title, sub, lede (html), cue, bg, scene },
//     sections: [ { phase?: 'Every day' (a label shown when a new phase starts), head, intro?: html, pre?: 'text of a code box',
//                   preCopy?: 'label', bg, scene: () => svg (the group's picture, drawn like a story scene: --p 0 → 1),
//                   steps: [ { title (short imperative), html (the text's own sentences), copy?: [{label, text}],
//                              noTick?: true (a step with nothing to do; by default every step gets a tick box),
//                              focus?: [x, y, w, h] (the part of the picture this step is about, in its viewBox units; a phone crops to it),
//                              range?: [from, to] (the slice of --p this step plays; default: step k of n plays
//                              [(k-0.55)/n, (k+0.45)/n] and the last one plays to 1) } ] } ],
//     finale: { head, text (html), scene, bg } }
// Contract (STYLES.md): every sentence readable with scripts off (all steps stacked, pictures finished, --p:1);
// ticks in localStorage (try/catch; a line says when they can't be kept); VA.register makes each step a beat
// (go(i) shows step i and plays its picture from its start state WITHOUT ticking it).
import { esc } from '../kit/hand.js';
import { credit } from '../kit/page.js';
import { sceneCss } from '../kit/scene.js';
import { playCss, playJs } from '../kit/play.js';
import { boardChip } from '../kit/page.js';
import { addSources, loadSources } from '../kit/sources.js';

const FONTS = 'https://fonts.googleapis.com/css2?family=Manrope:wght@500;700;800&family=JetBrains+Mono:wght@500;700&display=swap';

export default async function checklist(piece) {
  const th = { ink: '#1F2A44', accent: '#FF6B2C', ok: '#14B8A6', muted: '#5B6781', cardBg: '#FFFFFF', cardBorder: '#1F2A44', font: "'Manrope', system-ui, sans-serif", mono: "'JetBrains Mono', ui-monospace, monospace", head: "'Manrope', system-ui, sans-serif", ...(piece.theme || {}) };
  const fontsUrl = piece.fonts ? 'https://fonts.googleapis.com/css2?' + piece.fonts.map((f) => 'family=' + f).join('&') + '&display=swap' : FONTS;
  const secs = piece.sections.map((g) => ({ ...g, steps: g.steps.map((st) => ({ ...st, read: !!st.noTick })) })), total = secs.reduce((n, s) => n + s.steps.filter((x) => !x.read).length, 0);
  const hero = piece.hero;
  let idx = 0, body = '', prevBg = hero.bg || '#F4F1EA', gnum = 0, lastPhase = '';
  const cfg = { key: 'va-checklist:' + piece.id, total, secs: [], read: [] };
  const tickSvg = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect class="ring" x="4" y="4" width="40" height="40" rx="8"/><path class="chk" pathLength="1" d="M13 25 L21 33 L36 15"/></svg>';

  secs.forEach((s, si) => {
    const n = s.steps.length, first = idx;
    const steps = s.steps.map((st, k) => {
      const i = idx++;
      cfg.read[i] = !!st.read;
      const range = st.range || [k === 0 ? 0 : (k - 0.55) / n, k === n - 1 ? 1 : (k + 0.45) / n];
      cfg.secs[si] = cfg.secs[si] || { first, n, ranges: [] };
      cfg.secs[si].ranges.push(range);
      const copy = (st.copy || []).map((c) => `<button class="copy" type="button" data-copy="${esc(c.text)}">${esc(c.label)}</button>`).join('');
      return `<li class="step${st.read ? ' read' : ''}" data-i="${i}" data-sec="${si}" data-k="${k}"${st.focus ? ` data-focus="${st.focus.join(',')}"` : ''}><div class="row">
        ${st.read ? '<span class="rd" aria-hidden="true">i</span>' : `<button class="tick" type="button" role="checkbox" aria-checked="false" aria-label="Tick off: ${esc(st.title)}" data-tick="${i}">${tickSvg}</button>`}
        <div class="body"><h3><span class="sn">${String(i + 1).padStart(2, '0')}</span><span class="tt">${esc(st.title)}</span></h3>
          <div class="pslot"></div>
          <div class="detail">${st.html}</div>
          <div class="acts">${copy}<button class="showpic" type="button" data-play="${i}">▶ Show the picture</button></div></div></div></li>`;
    }).join('');
    const phase = s.phase && s.phase !== lastPhase ? `<p class="phase">${esc(s.phase)}</p>` : '';
    if (s.phase) lastPhase = s.phase;
    body += `<section class="grp" id="g${si + 1}" data-sec="${si}" style="--bg:${s.bg};--prev:${prevBg}"><div class="wrap">
      ${phase}<div class="gh"><span class="gnum">${++gnum}</span><h2>${esc(s.head)}</h2>${s.steps.some((x) => !x.read) ? `<div class="gprog" aria-label="Progress in this group"><i></i><b>0 / ${s.steps.filter((x) => !x.read).length}</b></div>` : ''}</div>
      ${s.intro ? `<div class="gintro">${s.intro}</div>` : ''}
      ${s.pre ? `<div class="codebox"><pre>${esc(s.pre)}</pre>${s.preCopy ? `<button class="copy" type="button" data-copy="${esc(s.pre)}">${esc(s.preCopy)}</button>` : ''}</div>` : ''}
      <div class="grid"><ol class="steps">${steps}</ol>
        <div class="stage"><div class="pic scene" data-sec="${si}" style="--p:1">${s.scene()}</div></div></div></div></section>`;
    prevBg = s.bg;
  });
  const fin = piece.finale;
  body += `<section class="fin grp" id="finale" style="--bg:${fin.bg};--prev:${prevBg}"><div class="wrap">
    <h2>${esc(fin.head)}</h2><div class="fintext">${fin.text}</div>
    <div class="pic scene finpic" style="--p:1">${fin.scene()}</div><p class="finhint" id="finhint">Tick every step above (${total}) and this plays.</p></div></section>`;
  body += `<footer class="grp" style="--bg:${fin.bg};--prev:${fin.bg}"><div class="wrap">${boardChip(piece.board, 'Checklist', piece.lookName)}${credit(piece.source)}</div></footer>`;

  const dots = Array.from({ length: total }, (_, j) => `<u style="left:${(((j + 1) / total) * 100).toFixed(3)}%"></u>`).join('');
  const bar = `<div class="bar" role="region" aria-label="Your progress"><div class="bar-in"><div class="bar-top"><span class="bt">${esc(piece.short || piece.title)}</span>
    <span class="bc"><b id="bn">0</b> of ${total} ticked</span><button type="button" class="reset" data-reset>Reset</button></div>
    <div class="route" aria-hidden="true"><div class="rline"><i class="rfill"></i>${dots}<span class="token"><svg viewBox="0 0 34 30"><rect x="1.5" y="1.5" width="31" height="27" rx="7" fill="${th.accent}" stroke="${th.ink}" stroke-width="3"/><text x="17" y="20" font-family="monospace" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">${esc(piece.token || '✓')}</text></svg></span></div></div>
    <p class="nosave" id="nosave" hidden>Ticks aren’t saved here (this browser won’t keep them).</p></div></div>`;

  const css = `
:root{--ink:${th.ink};--acc:${th.accent};--ok:${th.ok};--muted:${th.muted};--card:${th.cardBg};--cb:${th.cardBorder};--font:${th.font};--mono:${th.mono};--head:${th.head}}
*{box-sizing:border-box}html{scroll-behavior:auto}
body{margin:0;background:${hero.bg || '#F4F1EA'};color:var(--ink);font:17px/1.55 var(--font);-webkit-text-size-adjust:100%}
.wrap{max-width:1560px;margin:0 auto;padding:0 clamp(16px,3vw,36px)}
h1,h2,h3{font-family:var(--head);margin:0;line-height:1.12}
p{margin:0 0 .7em}strong{color:var(--ink)}
.hero{background:${hero.bg || '#F4F1EA'};padding:clamp(34px,6vw,76px) 0 clamp(20px,3vw,40px)}
.hero-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:clamp(18px,3vw,44px);align-items:center}
.kicker{font:700 clamp(13px,1.6vw,18px) var(--mono);letter-spacing:.1em;color:var(--acc);margin:0 0 14px}
.hero h1{font-size:clamp(38px,6.2vw,84px);font-weight:800;letter-spacing:-.02em}
.sub{font-size:clamp(18px,2.2vw,26px);font-weight:700;color:#3B82F6;margin:12px 0 18px}
.lede{font-size:clamp(17px,1.5vw,20px);max-width:36em}
.cue{font:700 14px var(--mono);color:var(--muted);margin-top:22px;padding:12px 16px;border:2px dashed var(--muted);border-radius:12px;display:inline-block}
.pic svg{display:block;width:100%;height:auto;max-height:calc(100vh - 140px)}
.js .pic:not(.hot) .co{opacity:0}.co{transition:opacity .3s}
.rd{flex:0 0 auto;width:44px;height:44px;margin:6px 6px 0;display:grid;place-items:center;border:3px solid #8FA3C8;border-radius:50%;font:800 22px/1 var(--mono);font-style:italic;color:#3B82F6}
.step.read .row{background:#F8FAFF;border-style:dashed;border-color:#8FA3C8}
.pic{position:relative;transition:opacity .5s,filter .5s}
.pic.ghost{opacity:.38;filter:grayscale(.55)}
.grp{background:linear-gradient(180deg,var(--prev) 0,var(--bg) 150px);padding:clamp(28px,4vw,56px) 0 clamp(34px,5vw,64px)}
.phase{font:800 clamp(13px,1.4vw,16px) var(--mono);letter-spacing:.14em;text-transform:uppercase;color:#fff;background:var(--ink);display:inline-block;padding:7px 14px;border-radius:99px;margin:0 0 18px}
.gh{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px}
.gnum{font:800 20px var(--mono);color:#fff;background:var(--acc);border:3px solid var(--ink);border-radius:12px;min-width:46px;height:46px;display:grid;place-items:center}
.gh h2{font-size:clamp(26px,3.4vw,42px);font-weight:800;flex:1 1 280px;letter-spacing:-.01em}
.gprog{flex:0 0 190px;height:34px;border:3px solid var(--ink);border-radius:99px;background:#fff;position:relative;overflow:hidden}
.gprog i{position:absolute;inset:0;width:0;background:var(--acc);transition:width .7s cubic-bezier(.3,.8,.3,1),background .4s}
.gprog b{position:relative;display:block;text-align:center;font:800 14px/28px var(--mono);mix-blend-mode:normal;color:var(--ink)}
.grp.complete .gprog i{background:var(--ok)}.grp.complete .gprog b::after{content:' ✓'}
.gintro{max-width:44em;margin:0 0 14px}
.codebox{margin:0 0 22px;position:relative;background:#24292F;border:3px solid var(--ink);border-radius:14px;padding:18px 20px;max-width:980px}
.codebox pre{margin:0 0 14px;white-space:pre-wrap;overflow-wrap:anywhere;font:500 clamp(13px,1.5vw,17px)/1.7 var(--mono);color:#E6EDF3}
.grid{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.3fr);gap:clamp(18px,3vw,44px);align-items:start}
.steps{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.stage{position:sticky;top:104px;align-self:start}
.row{display:flex;gap:14px;align-items:flex-start;background:var(--card);border:2px solid var(--cb);border-radius:16px;padding:16px 18px;transition:background .4s,border-color .3s,box-shadow .3s;position:relative}
.step.cur .row{box-shadow:0 0 0 4px rgba(255,107,44,.35)}
.step.done .row{background:#EAF9F4;border-color:var(--ok)}
.step.done h3{color:#0F766E}.step.done h3 .tt{text-decoration:line-through;text-decoration-thickness:3px;text-decoration-color:var(--ok)}.step.done .detail{opacity:.6}
.body{flex:1 1 0;min-width:0}
h3{font-size:clamp(19px,2vw,23px);font-weight:800;display:flex;gap:10px;align-items:baseline;margin-bottom:8px}
.sn{font:700 13px var(--mono);color:var(--acc);flex:0 0 auto}
.detail p:last-child{margin-bottom:0}
.detail{font-size:16.5px;color:#334155}
.tick{position:relative;flex:0 0 auto;width:56px;height:56px;border-radius:10px;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.tick svg{width:100%;height:100%;overflow:visible}
.tick .ring{fill:#fff;stroke:var(--ink);stroke-width:3.5;transition:fill .25s,stroke .25s}
.tick .chk{fill:none;stroke:#fff;stroke-width:6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1 1;stroke-dashoffset:1;transition:stroke-dashoffset .45s .12s}
.tick:hover .ring{fill:#FFE8DC}
.tick:focus-visible,.copy:focus-visible,.showpic:focus-visible,.reset:focus-visible{outline:4px solid #2F6FDE;outline-offset:3px}
.step.done .tick .ring{fill:var(--ok);stroke:var(--ink)}.step.done .tick .chk{stroke-dashoffset:0}
.motion-on .step.next .tick .ring{animation:nudge 1.7s ease-in-out infinite;stroke:var(--acc)}
@keyframes nudge{50%{stroke-width:7}}
.acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.copy,.showpic,.reset{font:700 14px var(--mono);min-height:44px;padding:0 16px;border-radius:12px;border:2px solid var(--ink);background:#fff;color:var(--ink);cursor:pointer}
.copy{background:#FFF1E8}.copy.ok{background:var(--ok);color:#fff}
.codebox .copy{background:#FFF1E8}
.showpic{border-style:dashed;color:var(--muted);border-color:var(--muted);font-weight:600}
.showpic:hover,.copy:hover,.reset:hover{background:#E8EEFB}
.pslot{display:none}
.fin h2{font-size:clamp(28px,3.6vw,46px);font-weight:800;margin-bottom:10px}
.fintext{max-width:44em;margin-bottom:10px}
.finpic{max-width:900px;margin:0 auto}
.finhint{text-align:center;font:700 14px var(--mono);color:var(--muted)}
.fin.won .finhint{color:#0F766E}
footer{padding-bottom:60px;color:var(--muted);font-size:14px}footer p{margin:10px 0 0}
.board-chip{display:inline-block;font:600 12px var(--mono);background:#fff;border:1.5px solid var(--ink);border-radius:99px;padding:5px 12px}
/* the bar: only with scripts */
.bar{display:none}
.js .bar{display:block;position:sticky;top:0;z-index:30;background:rgba(255,255,255,.94);backdrop-filter:blur(10px);border-bottom:3px solid var(--ink)}
.bar-in{max-width:1560px;margin:0 auto;padding:6px clamp(16px,3vw,36px) 4px}
.bar-top{display:flex;align-items:center;gap:12px;min-height:44px}
.bt{font:800 15px var(--font);flex:1 1 auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bc{font:600 14px var(--mono);color:var(--muted);white-space:nowrap}.bc b{color:var(--acc);font-size:17px}
.reset{min-height:44px;padding:0 14px}
.route{padding:2px 16px 10px}
.rline{position:relative;height:8px;background:#D5DCEA;border-radius:9px;border:2px solid var(--ink)}
.rfill{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--acc);border-radius:9px;transition:width .9s cubic-bezier(.3,.8,.3,1)}
.rline u{position:absolute;top:50%;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;background:#fff;border:2px solid var(--ink);transition:background .3s}
.rline u.on{background:var(--acc)}
.token{position:absolute;top:-15px;left:0;width:34px;height:30px;margin-left:-17px;transition:left .9s cubic-bezier(.3,.8,.3,1);filter:drop-shadow(0 2px 0 rgba(31,42,68,.25))}
.token svg{display:block;width:100%;height:100%}
.token.hop{animation:hop .9s}
@keyframes hop{30%{transform:translateY(-12px) rotate(-8deg)}60%{transform:translateY(0) rotate(4deg)}}
.nosave{margin:0;padding:2px 0 6px;font:600 13px var(--mono);color:#B4232A}
.part{position:fixed;width:9px;height:9px;border-radius:2px;pointer-events:none;z-index:60}
.pop-badge{animation:badge .6s}
@keyframes badge{0%{transform:scale(.7)}60%{transform:scale(1.12)}100%{transform:scale(1)}}
@media(max-width:860px){
  body{font-size:16.5px}
  .hero-grid,.grid{grid-template-columns:minmax(0,1fr)}
  .stage{position:static;margin-bottom:12px}.js .stage:empty{display:none}
  .js .pslot:not(:empty){display:block;margin:2px 0 12px}
  .row{padding:14px 12px;display:grid;grid-template-columns:52px minmax(0,1fr);column-gap:10px;row-gap:0}.body{display:contents}
  .tick,.rd{grid-column:1;grid-row:1}.tick{width:52px;height:52px}h3{grid-column:2;grid-row:1;align-self:center;margin-bottom:8px}.pslot,.detail,.acts{grid-column:1/-1}
  .gprog{flex:1 1 100%}
  .bt{display:none}.bar-top{justify-content:space-between}
  .codebox{padding:14px}
}
@media(prefers-reduced-motion:reduce){.pic{transition:none}}
@media print{.bar,.msw,.reset,.copy,.showpic{display:none!important}}
${piece.css || ''}`;

  const js = `(function(){
var CFG=${JSON.stringify(cfg)},VA=window.VA;
var steps=[].slice.call(document.querySelectorAll('.step')),grps=[].slice.call(document.querySelectorAll('.grp[data-sec]'));
var pics=grps.map(function(g){return g.querySelector('.pic')}),fin=document.getElementById('finale'),finPic=fin.querySelector('.pic');
var lock=0,phone=window.matchMedia('(max-width:860px)'),ticked={},cur=-1,store=true;
var bn=document.getElementById('bn'),rfill=document.querySelector('.rfill'),token=document.querySelector('.token'),dots=[].slice.call(document.querySelectorAll('.rline u'));
function read(){try{var v=JSON.parse(localStorage.getItem(CFG.key)||'[]');v.forEach(function(i){ticked[i]=1})}catch(e){store=false}}
function save(){try{localStorage.setItem(CFG.key,JSON.stringify(Object.keys(ticked).map(Number)));if(localStorage.getItem(CFG.key)===null)store=false}catch(e){store=false}
  document.getElementById('nosave').hidden=store}
function count(){return Object.keys(ticked).length}
function acts(si){var c=0;for(var k=0;k<CFG.secs[si].n;k++)if(!CFG.read[CFG.secs[si].first+k])c++;return c}
function top(si){var best=-1;for(var k=0;k<CFG.secs[si].n;k++)if(ticked[CFG.secs[si].first+k])best=k;return best}
function range(i){var si=+steps[i].dataset.sec,k=+steps[i].dataset.k;return CFG.secs[si].ranges[k]}
function motionOn(){return VA.motion()}
// where a group's picture rests: the end of the highest ticked step, or a ghost of the finished picture when none is ticked
function rest(si){var t=top(si),pic=pics[si];
  if(t<0){VA.setP(pic,1);pic.classList.remove('hot')}else{pic.classList.add('hot');VA.setP(pic,CFG.secs[si].ranges[t][1])}}
function paint(){var n=count();bn.textContent=n;
  token.style.left=(n/CFG.total*100)+'%';rfill.style.width=(n/CFG.total*100)+'%';
  dots.forEach(function(d,j){d.classList.toggle('on',j<n)});
  var nextI=-1;steps.forEach(function(s,i){var tk=s.querySelector('.tick');if(!tk)return;var on=!!ticked[i];s.classList.toggle('done',on);tk.setAttribute('aria-checked',on?'true':'false');
    if(!on&&nextI<0)nextI=i});
  steps.forEach(function(s,i){s.classList.toggle('next',i===nextI)});
  grps.forEach(function(g,si){var c=0,m=acts(si);if(!g.querySelector('.gprog'))return;for(var k=0;k<CFG.secs[si].n;k++)if(ticked[CFG.secs[si].first+k])c++;
    g.querySelector('.gprog i').style.width=(c/m*100)+'%';g.querySelector('.gprog b').textContent=c+' / '+m;g.classList.toggle('complete',c===m)});
  var all=n===CFG.total;fin.classList.toggle('won',all);
  document.getElementById('finhint').textContent=all?'All '+CFG.total+' steps ticked.':'Tick every step above ('+CFG.total+') and this plays.'}
// phone: the group's picture lives inside the step that is open
function place(i){var si=+steps[i].dataset.sec,pic=pics[si];
  if(phone.matches){steps[i].querySelector('.pslot').appendChild(pic)}
  else{var st=pic.parentNode;if(!st.classList.contains('stage'))grps[si].querySelector('.stage').appendChild(pic)}}
// phone: crop the picture to the part this step is about (the viewBox), so its labels stay readable
function crop(i){var si=+steps[i].dataset.sec,sv=pics[si].querySelector('svg');if(!sv)return;if(!sv.dataset.vb0)sv.dataset.vb0=sv.getAttribute('viewBox');
  var f=steps[i].dataset.focus;if(phone.matches&&f){var a=f.split(',').map(Number),pad=36,x=a[0]-pad,y=a[1]-pad,w=a[2]+2*pad,h=a[3]+2*pad,v=sv.dataset.vb0.split(' ').map(Number);
    if(w/h>3){var nh=w/3;y-=(nh-h)/2;h=nh}
    x=Math.max(v[0],Math.min(x,v[0]+v[2]-w));y=Math.max(v[1],Math.min(y,v[1]+v[3]-h));w=Math.min(w,v[2]);h=Math.min(h,v[3]);sv.setAttribute('viewBox',[x,y,w,h].map(function(n){return +n.toFixed(1)}).join(' '))}
  else sv.setAttribute('viewBox',sv.dataset.vb0)}
function setCur(i){cur=i;steps.forEach(function(s,j){s.classList.toggle('cur',j===i)})}
function reveal(i,instant){var el=steps[i],r=el.getBoundingClientRect(),vh=innerHeight,barH=document.querySelector('.bar').offsetHeight;
  if(r.top<barH+16||r.bottom>vh-16){var y=scrollY+r.top-barH-(phone.matches?12:Math.max(16,(vh-barH-r.height)/2));
    window.scrollTo({top:Math.max(0,y),behavior:instant||!motionOn()?'instant':'smooth'})}}
// show step i and play its picture from its start state; does not tick it
function show(i,instant,done,quiet){var si=+steps[i].dataset.sec,pic=pics[si],r=range(i);setCur(i);place(i);crop(i);if(!quiet){lock=Date.now()+1800;reveal(i,instant)}
  if(pic._io&&!pic._arrived){pic._io.disconnect();pic._arrived=true}   // a step shown or ticked cancels the group's first-view build
  pic.classList.add('hot');VA.play(pic,r[0],r[1],2200,{done:done})}
function burst(btn){if(!motionOn()||!btn.animate)return;var b=btn.getBoundingClientRect(),cs=['#FF6B2C','#14B8A6','#3B82F6','#FACC15'];
  for(var j=0;j<10;j++){var p=document.createElement('i');p.className='part';p.style.background=cs[j%4];p.style.left=(b.left+b.width/2-4)+'px';p.style.top=(b.top+b.height/2-4)+'px';p.style.position='fixed';document.body.appendChild(p);
    var a=j/10*6.283,d=34+Math.random()*26;var an=p.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+Math.cos(a)*d+'px,'+Math.sin(a)*d+'px) scale(.3)',opacity:0}],{duration:650,easing:'ease-out'});an.onfinish=(function(q){return function(){q.remove()}})(p)}}
function toggle(i){var on=!ticked[i];
  if(on){ticked[i]=1;save();paint();burst(steps[i].querySelector('.tick'));
    token.classList.remove('hop');void token.offsetWidth;if(motionOn())token.classList.add('hop');
    var all=count()===CFG.total;
    lock=Date.now()+1800;show(i,false,all?playFinale:null);
    var nx=steps.map(function(s,j){return j}).filter(function(j){return !ticked[j]})[0];
    if(nx!=null&&!phone.matches){/* the next step is marked; leave the page where it is */}
  }else{delete ticked[i];save();paint();var si=+steps[i].dataset.sec;rest(si);if(count()<CFG.total){VA.setP(finPic,0)}}
}
function playFinale(){var r=fin.getBoundingClientRect();
  window.scrollTo({top:Math.max(0,scrollY+r.top-document.querySelector('.bar').offsetHeight+10),behavior:motionOn()?'smooth':'instant'});
  VA.play(finPic,0,1,2600)}
function reset(){ticked={};grps.forEach(function(g,si){var sv=pics[si].querySelector('svg');if(sv&&sv.dataset.vb0)sv.setAttribute('viewBox',sv.dataset.vb0)});save();paint();grps.forEach(function(g,si){rest(si)});VA.setP(finPic,0);setCur(-1);
  steps.forEach(function(s,i){/* pictures go home on phone */});grps.forEach(function(g,si){var st=g.querySelector('.stage');if(pics[si].parentNode!==st)st.appendChild(pics[si])})}
function copy(btn){var t=btn.getAttribute('data-copy');
  function ok(){var o=btn.textContent;btn.classList.add('ok');btn.textContent='Copied ✓';setTimeout(function(){btn.classList.remove('ok');btn.textContent=o},1400)}
  function old(){try{var a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();ok()}catch(e){}}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,old);else old()}
document.addEventListener('click',function(e){var t=e.target.closest('[data-tick],[data-play],[data-copy],[data-reset]');if(!t)return;
  if(t.hasAttribute('data-tick'))toggle(+t.getAttribute('data-tick'));
  else if(t.hasAttribute('data-play'))show(+t.getAttribute('data-play'),false);
  else if(t.hasAttribute('data-copy'))copy(t);
  else reset()});
read();paint();grps.forEach(function(g,si){rest(si)});
VA.setP(finPic,count()===CFG.total?1:0);
grps.forEach(function(g,si){if(top(si)<0)VA.arrive(pics[si],{ms:2000})});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting||phone.matches||Date.now()<lock)return;var i=+e.target.dataset.i;if(cur!==i)show(i,false,null,true)})},{rootMargin:'-42% 0px -42% 0px'});steps.forEach(function(s){io.observe(s)})}
document.getElementById('nosave').hidden=store;
VA.addSwitch();VA.loops('.scene');
var hs=document.querySelector('.hero .scene');if(hs)hs.classList.add('play');
VA.register({count:steps.length,go:function(i){show(i,true)},stage:function(i){return pics[+steps[i].dataset.sec]},label:function(i){return steps[i].querySelector('h3').textContent},index:function(){return cur}});
phone.addEventListener('change',function(){grps.forEach(function(g,si){var st=g.querySelector('.stage');if(!phone.matches&&pics[si].parentNode!==st)st.appendChild(pics[si])});if(phone.matches&&cur>=0){place(cur);}if(cur>=0)crop(cur);else grps.forEach(function(g,si){var sv=pics[si].querySelector('svg');if(sv&&sv.dataset.vb0)sv.setAttribute('viewBox',sv.dataset.vb0)})});
})();`;

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(piece.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="${fontsUrl}" rel="stylesheet">
<style>${sceneCss}${playCss}${css}</style></head><body>
<header class="hero"><div class="wrap hero-grid"><div><p class="kicker">${esc(hero.kicker)}</p><h1>${esc(hero.title)}</h1><p class="sub">${esc(hero.sub)}</p><div class="lede">${hero.lede}</div>${hero.cue ? `<p class="cue">${esc(hero.cue)}</p>` : ''}</div>
<div class="scene pic hero-scene" style="--p:1">${hero.scene()}</div></div></header>
${bar}
<main>${body}</main>
<script>${playJs}</script><script>${js}</script></body></html>`;
  // sources: fx / fxn from kit/sources.js; a no-op when the piece marks no facts
  return addSources(html, loadSources(piece.text || piece.id), { ink: 'var(--ink)', accent: 'var(--acc)', font: 'var(--font)' });
}
