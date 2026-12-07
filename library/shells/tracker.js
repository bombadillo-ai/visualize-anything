// Page style: TRACKER. A list of jobs in groups (phases) that the reader moves along: to do, in progress, done. Each job card has
// Started and Done buttons and a notes field; summary counts and filters sit at the top; a drawn picture of progress fills as
// jobs get done; every group has its own picture that plays when one of its jobs is marked. An optional date the reader sets
// (the moving day, the launch day) turns each group's relative time into a real date and marks jobs that are late. Readers can
// add jobs of their own, copy their list as text, and reset. Everything is saved on the device (kit/state.js). Nothing here is
// specific to one text.
//
// Piece format:
//   { id, style: 'tracker', text?, lookName, board: {art, creativity, motion}, title, short, source,
//     fonts: ['Family:wght@400;700'], css: '…extra css',
//     theme: { ink, accent, ok, muted, head, font, card, mono },         // all optional
//     dateLabel: 'Your moving day',                                       // the label of the date the reader may set
//     hero: { bg, kicker, title, sub, lede (html), scene: () => svg },    // the scene is the SUMMARY picture: --p = share of jobs done
//     how: { head, html },                                                // the "how to use this" section (optional)
//     sections: [ { head, offset (days from the set date at which the group starts), bg, dark?: true, scene: () => svg,
//                   items: [ { html (the document's own paragraph; its first <strong> is the job's title), focus?: [x,y,w,h] } ] } ],
//     short_: { head, html } }                                            // the closing section (optional)
// A group's picture plays over its jobs: job k of n plays [(k-0.55)/n, (k+0.45)/n] of --p (Started or Done plays it; the picture rests where the furthest marked job ends). Contract (STYLES.md): every sentence readable with scripts off (the controls only exist with scripts);
// [data-mark] buttons report aria-pressed; [data-reset] clears everything; VA.register makes each group a beat.
import { esc } from '../kit/hand.js';
import { credit } from '../kit/page.js';
import { sceneCss } from '../kit/scene.js';
import { playCss, playJs } from '../kit/play.js';
import { stateCss, stateJs } from '../kit/state.js';
import { boardChip } from '../kit/page.js';
import { addSources, loadSources } from '../kit/sources.js';

const FONTS = 'https://fonts.googleapis.com/css2?family=Work+Sans:wght@400;500;600;700&display=swap';

export default async function tracker(piece) {
  const th = { ink: '#1F2A44', accent: '#C8302A', ok: '#2E8B57', muted: '#5B6781', card: '#FFFDF8', head: "'Work Sans',system-ui,sans-serif", font: "'Work Sans',system-ui,sans-serif", mono: "ui-monospace,Menlo,monospace", ...(piece.theme || {}) };
  const fontsUrl = piece.fonts ? 'https://fonts.googleapis.com/css2?' + piece.fonts.map((f) => 'family=' + f).join('&') + '&display=swap' : FONTS;
  const hero = piece.hero, secs = piece.sections;
  const cfg = { id: piece.id, secs: [], dateLabel: piece.dateLabel || 'Your date' };
  let idx = 0, body = '';
  const tickPath = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 L10 17.5 L19 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const itemHtml = (i, si, k, html, focus, key, extra = '') => `<li class="item todo" data-key="${key}" data-sec="${si}"${k != null ? ` data-k="${k}"` : ''}${focus ? ` data-focus="${focus.join(',')}"` : ''}>
    <div class="flags ctl"><span class="chip late" hidden>Late</span><span class="chip prog" hidden>In progress</span><span class="chip dn" hidden>Done</span></div>
    <div class="it">${html}</div>
    <div class="acts ctl"><button type="button" class="mk bs" data-mark="${key}-s" aria-pressed="false" data-act="s">${tickPath}<span>Started</span></button><button type="button" class="mk bd" data-mark="${key}-d" aria-pressed="false" data-act="d">${tickPath}<span>Done</span></button>${extra}</div>
    <label class="nl ctl"><span>Notes</span><textarea rows="2" placeholder="A reference number, a quote, a date" data-note="${key}"></textarea></label></li>`;
  secs.forEach((s, si) => {
    const n = s.items.length, first = idx;
    cfg.secs[si] = { first, n, offset: s.offset, ranges: s.items.map((it, k) => it.range || [k === 0 ? 0 : (k - 0.55) / n, k === n - 1 ? 1 : (k + 0.45) / n]) };
    const lis = s.items.map((it, k) => itemHtml(idx++, si, k, it.html, it.focus, 'i' + (first + k))).join('');
    body += `<section class="grp${s.dark ? ' dark' : ''}" id="g${si + 1}" data-sec="${si}" style="--bg:${s.bg}"><div class="wrap">
      <div class="gh"><span class="gnum">${si + 1}</span><h2>${esc(s.head)}</h2><span class="gdate ctl" hidden></span><div class="gprog ctl" aria-label="Done in this group"><i></i><b>0 / ${n}</b></div></div>
      <div class="grid"><div class="stage"><div class="pic scene" data-sec="${si}" style="--p:1">${s.scene()}</div></div><ul class="items">${lis}</ul></div></div></section>`;
  });
  const total = idx;
  const tools = `<section class="tools ctl" aria-label="Your list"><div class="wrap tl">
    <label class="dl"><span>${esc(cfg.dateLabel)}</span><input type="date" id="mday" aria-label="${esc(cfg.dateLabel)}"></label>
    <p class="dn-note" id="dnote">Pick the date and each group shows when to start. A job still to do after its start date is marked late.</p>
    <div class="filters" role="group" aria-label="Show"><button type="button" class="fl on" data-filter="all" aria-pressed="true">All <b>0</b></button><button type="button" class="fl" data-filter="todo" aria-pressed="false">To do <b>0</b></button><button type="button" class="fl" data-filter="started" aria-pressed="false">In progress <b>0</b></button><button type="button" class="fl" data-filter="done" aria-pressed="false">Done <b>0</b></button><button type="button" class="fl" data-filter="late" aria-pressed="false" hidden>Late <b>0</b></button></div>
    <button type="button" class="act" id="copylist">Copy my list</button></div></section>`;
  const addForm = `<section class="addj ctl"><div class="wrap"><h2>Add a job of your own</h2><form id="addform" class="af"><label>Job<input type="text" id="addtitle" required maxlength="120" placeholder="What needs doing?"></label>
    <label>Group<select id="addsec">${secs.map((s, i) => `<option value="${i}">${esc(s.head)}</option>`).join('')}</select></label><button type="submit" class="act">Add the job</button></form></div></section>`;
  const sum = `<div class="sum ctl" aria-label="Where things stand"><div class="tile t-todo"><b id="c-todo">0</b><span>To do</span></div><div class="tile t-prog"><b id="c-started">0</b><span>In progress</span></div><div class="tile t-done"><b id="c-done">0</b><span>Done</span></div><div class="tile t-late" id="tile-late" hidden><b id="c-late">0</b><span>Late</span></div></div>`;
  const bar = `<div class="bar ctl" role="region" aria-label="Your progress"><div class="bar-in"><span class="bt">${esc(piece.short || piece.title)}</span><div class="pbar"><i id="pfill"></i></div><span class="bc"><b id="bn">0</b> of <span id="bt">${total}</span> done</span><button type="button" class="reset" data-reset>Reset</button></div><p class="nosave" id="nosave" hidden></p></div>`;
  const how = piece.how ? `<section class="how"><div class="wrap"><h2>${esc(piece.how.head)}</h2><div class="howt">${piece.how.html}</div></div></section>` : '';
  const shortV = piece.short_ ? `<section class="shortv"><div class="wrap"><h2>${esc(piece.short_.head)}</h2><div class="shortt">${piece.short_.html}</div></div></section>` : '';
  const foot = `<footer><div class="wrap">${boardChip(piece.board, 'Tracker', piece.lookName)}${credit(piece.source)}</div></footer>`;

  const css = `
:root{--ink:${th.ink};--acc:${th.accent};--ok:${th.ok};--muted:${th.muted};--card:${th.card};--head:${th.head};--font:${th.font};--mono:${th.mono}}
*{box-sizing:border-box}html{scroll-behavior:auto}
body{margin:0;background:${hero.bg};color:var(--ink);font:17px/1.55 var(--font);-webkit-text-size-adjust:100%}
.wrap{max-width:1500px;margin:0 auto;padding:0 clamp(16px,3vw,36px)}
h1,h2{font-family:var(--head);margin:0;line-height:1.08;font-weight:400;letter-spacing:.01em}
p{margin:0 0 .7em}
.hero{background:${hero.bg};padding:clamp(30px,5vw,64px) 0 clamp(18px,3vw,34px)}
.hero-grid{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.25fr);gap:clamp(18px,3vw,44px);align-items:center}
.kicker{font:700 clamp(12px,1.4vw,15px) var(--font);letter-spacing:.16em;color:var(--acc);margin:0 0 14px}
.hero h1{font-size:clamp(44px,6.6vw,92px)}
.sub{font-size:clamp(18px,2vw,24px);font-weight:600;margin:12px 0 16px}
.lede{font-size:clamp(16px,1.4vw,19px);max-width:34em}
.pic svg{display:block;width:100%;height:auto}
.sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:10px;margin-top:22px;max-width:520px}
.tile{background:var(--card);border:3px solid var(--ink);border-radius:12px;padding:10px 12px;text-align:center}
.tile b{display:block;font:400 clamp(30px,3.4vw,44px)/1 var(--head)}.tile span{font:700 12px var(--font);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.t-prog{background:#FFF1BD}.t-done{background:#DDF1E3}.t-late{background:#FBDAD6}
.ctl{display:none}.js .ctl{display:revert}[hidden]{display:none!important}.js .flags,.js .acts{display:flex}.js .sum{display:grid}
.how,.shortv{padding:clamp(26px,4vw,50px) 0;background:#F7EFDD}
.how h2,.shortv h2{font-size:clamp(28px,3.4vw,42px);margin-bottom:12px}
.howt,.shortt{max-width:46em;font-size:clamp(17px,1.5vw,19px)}.howt strong{background:#FFE69A;padding:0 4px;border-radius:3px}
.tools .tl{display:flex;flex-wrap:wrap;gap:12px 22px;align-items:center;padding-top:16px;padding-bottom:16px}
.tools{background:#EFE3C8;border-top:4px solid var(--ink);border-bottom:4px solid var(--ink)}
.dl{display:flex;align-items:center;gap:10px;font:700 14px var(--font);letter-spacing:.06em;text-transform:uppercase}
.dl input{font:600 17px var(--font);min-height:46px;padding:0 12px;border:3px solid var(--ink);border-radius:10px;background:#fff;color:var(--ink)}
.dn-note{flex:1 1 260px;margin:0;font-size:14px;color:var(--muted)}
.filters{display:flex;flex-wrap:wrap;gap:8px}
.fl,.act,.reset{font:700 14px var(--font);min-height:46px;padding:0 16px;border-radius:99px;border:3px solid var(--ink);background:#fff;color:var(--ink);cursor:pointer}
.fl b{margin-left:6px;color:var(--acc)}.fl.on{background:var(--ink);color:#fff}.fl.on b{color:#FFD76A}
.act{background:var(--acc);color:#fff;border-radius:12px}.fl:hover,.reset:hover{background:#FFE9A8}.fl.on:hover{background:var(--ink)}
.fl:focus-visible,.act:focus-visible,.reset:focus-visible,.mk:focus-visible,.dl input:focus-visible,textarea:focus-visible,select:focus-visible,input:focus-visible{outline:4px solid #2F6FDE;outline-offset:2px}
.bar{display:none}
.js .bar{display:block;position:sticky;top:0;z-index:30;background:rgba(255,253,248,.95);backdrop-filter:blur(10px);border-bottom:3px solid var(--ink)}
.bar-in{max-width:1500px;margin:0 auto;padding:4px clamp(16px,3vw,36px);display:flex;align-items:center;gap:14px;min-height:54px}
.bt{font:400 18px var(--head);white-space:nowrap}.pbar{flex:1 1 80px;height:16px;border:3px solid var(--ink);border-radius:99px;background:#fff;overflow:hidden}
.pbar i{display:block;height:100%;width:0;background:var(--ok);transition:width .8s cubic-bezier(.3,.8,.3,1)}
.bc{font:600 14px var(--font);white-space:nowrap;color:var(--muted)}.bc b{color:var(--acc);font-size:18px}
.nosave{margin:0;padding:0 0 6px;font:600 13px var(--font);color:#B4232A}
.grp{background:var(--bg);padding:clamp(26px,4vw,54px) 0 clamp(30px,4.5vw,60px);color:var(--ink)}
.gh{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:16px}
.gnum{font:400 24px var(--head);color:#fff;background:var(--acc);border:3px solid var(--ink);border-radius:10px;min-width:48px;height:48px;display:grid;place-items:center}
.gh h2{font-size:clamp(26px,3.4vw,44px);flex:1 1 260px}
.grp.dark{color:#F5EFE2}.grp.dark .gh h2{color:#fff}.grp.dark .gnum{border-color:#F5EFE2}
.gdate{font:700 14px var(--font);background:var(--ink);color:#fff;border-radius:99px;padding:8px 14px;letter-spacing:.04em}.grp.dark .gdate{background:#F5EFE2;color:var(--ink)}
.gprog{flex:0 0 170px;height:34px;border:3px solid var(--ink);border-radius:99px;background:#fff;position:relative;overflow:hidden}
.gprog i{position:absolute;inset:0;width:0;background:var(--ok);transition:width .7s}.gprog b{position:relative;display:block;text-align:center;font:700 14px/28px var(--font);color:var(--ink)}
.grp.dark .gprog{border-color:#F5EFE2}
.grid{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.3fr);gap:clamp(18px,3vw,44px);align-items:start}
.stage{position:sticky;top:76px;order:2}.items{order:1}
.items{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.item{position:relative;background:var(--card);color:var(--ink);border:3px solid var(--ink);border-radius:14px;padding:16px 18px 14px 26px;transition:background .4s,border-color .3s,box-shadow .3s}
.item::before{content:'';position:absolute;left:0;top:14px;bottom:14px;width:9px;background:${'#C99A62'};border-radius:0 5px 5px 0;transition:background .4s}
.item.started{background:#FFF8DC}.item.started::before{background:#F2C94C}
.item.done{background:#E7F4EA}.item.done::before{background:var(--ok)}
.item.late{border-color:var(--acc)}.item.late::before{background:var(--acc)}
.item.cur{box-shadow:0 0 0 4px rgba(242,201,76,.8)}
.it{font-size:16.5px}.it strong{font-weight:700;font-size:17.5px}.item.done .it{color:#46604C}.item.done .it strong{text-decoration:line-through;text-decoration-thickness:2px}
.flags{gap:6px;margin-bottom:6px;flex-wrap:wrap}.flags:empty{display:none}
.chip{font:700 11px var(--font);letter-spacing:.1em;text-transform:uppercase;padding:4px 9px;border-radius:99px;border:2px solid var(--ink)}
.chip.late{background:var(--acc);color:#fff;border-color:var(--acc)}.chip.prog{background:#F2C94C}.chip.dn{background:var(--ok);color:#fff;border-color:var(--ok)}
.acts{gap:8px;flex-wrap:wrap;margin-top:12px}
.mk{font:700 15px var(--font);display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:0 16px 0 10px;border-radius:12px;border:3px solid var(--ink);background:#fff;color:var(--ink);cursor:pointer;transition:background .25s}
.mk svg{width:22px;height:22px;opacity:.25;transition:opacity .25s}.mk:hover{background:#FFF0C2}
.mk[aria-pressed="true"]{background:#F2C94C}.mk[aria-pressed="true"] svg{opacity:1}
.mk.bd[aria-pressed="true"]{background:var(--ok);color:#fff}
.nl{display:block;margin-top:10px}.nl span{display:block;font:700 12px var(--font);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:4px}
textarea{width:100%;font:500 15px/1.4 var(--font);padding:8px 10px;border:2px solid #8A8176;border-radius:8px;background:#fff;color:var(--ink);resize:vertical;min-height:48px}
.addj{background:#EFE3C8;padding:clamp(24px,3.5vw,44px) 0;border-top:4px solid var(--ink)}.addj h2{font-size:clamp(24px,2.6vw,34px);margin-bottom:14px}
.af{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-end}.af label{display:grid;gap:4px;font:700 12px var(--font);letter-spacing:.1em;text-transform:uppercase;flex:1 1 220px}
.af input,.af select{font:500 16px var(--font);min-height:48px;padding:0 12px;border:3px solid var(--ink);border-radius:10px;background:#fff;color:var(--ink);width:100%}
.rm{font:700 13px var(--font);min-height:46px;padding:0 14px;border:2px dashed var(--muted);border-radius:12px;background:none;color:var(--muted);cursor:pointer}
footer{padding:26px 0 70px;color:var(--muted);font-size:14px;background:${hero.bg}}footer p{margin:10px 0 0}
.board-chip{display:inline-block;font:600 12px var(--font);background:#fff;border:1.5px solid var(--ink);border-radius:99px;padding:5px 12px}
.pic{transition:opacity .5s}
@media(max-width:860px){
  body{font-size:16.5px}.hero-grid,.grid{grid-template-columns:minmax(0,1fr)}
  .stage{position:sticky;top:54px;z-index:5;order:0;background:var(--bg);padding:6px 0;margin-bottom:10px}.items{order:0}.pic svg{max-height:34vh;margin:0 auto}
  .bt{display:none}.bar-in{gap:10px}.gprog{flex:1 1 100%}.tl{gap:10px}
  .tools .dl{flex:1 1 100%}
}
@media print{.bar,.msw,.tools,.addj{display:none!important}}
${piece.css || ''}`;

  const js = `(function(){
var CFG=${JSON.stringify(cfg)},VA=window.VA,S=VAState('va-tracker:'+CFG.id);
var grps=[].slice.call(document.querySelectorAll('.grp[data-sec]')),pics=grps.map(function(g){return g.querySelector('.pic')}),heroPic=document.querySelector('.hero-scene');
var phone=window.matchMedia('(max-width:860px)'),filter='all',cur=-1,heroP=0,lock=0;
var $=function(id){return document.getElementById(id)};
function items(){return [].slice.call(document.querySelectorAll('.item'))}
function st(key){return S.get('s:'+key)||'todo'}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function titleOf(li){var s=li.querySelector('.it strong');return s?s.textContent.trim():li.querySelector('.it').textContent.trim()}
// ----- dates -----
function mday(){var v=S.get('date');if(!v)return null;var p=v.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])}
function addDays(d,n){var r=new Date(d.getTime());r.setDate(r.getDate()+n);return r}
function fmt(d){return d.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})}
function today(){var t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate())}
// ----- added jobs -----
var added=S.get('add')||[];
function mkAdded(a){var li=document.createElement('li');li.innerHTML=${JSON.stringify(itemHtml(0, 0, null, '@@T@@', null, '@@K@@', '<button type="button" class="rm" data-rm="@@I@@">Remove job</button>'))}.replace('@@T@@',function(){return '<strong>'+esc(a.title)+'</strong>'}).replace(/@@K@@/g,'a'+a.id).replace('@@I@@',a.id);
  var inner=li.firstElementChild;inner.className='item todo';inner.setAttribute('data-sec',a.sec);inner.setAttribute('data-key','a'+a.id);return inner}
function drawAdded(){[].forEach.call(document.querySelectorAll('.item[data-key^="a"]'),function(e){e.remove()});
  added.forEach(function(a){if(!grps[a.sec])return;grps[a.sec].querySelector('.items').appendChild(mkAdded(a))});bindNotes()}
function bindNotes(){items().forEach(function(li){var ta=li.querySelector('textarea');if(!ta||ta._b)return;ta._b=1;ta.value=S.get('n:'+li.dataset.key)||'';
  ta.addEventListener('input',function(){S.set('n:'+li.dataset.key,ta.value.trim()?ta.value:null)})})}
// ----- pictures -----
function docItems(si){return items().filter(function(li){return +li.dataset.sec===si&&li.dataset.k!=null})}
function restP(si){var g=CFG.secs[si],top=-1;docItems(si).forEach(function(li){if(st(li.dataset.key)!=='todo')top=Math.max(top,+li.dataset.k)});return top>=0?g.ranges[top][1]:null}
function settle(si,ms){var t=restP(si);if(t==null)t=1;VA.play(pics[si],VA.getP(pics[si]),t,ms||900)}
function heroTarget(){var n=0,tot=0;items().forEach(function(li){tot++;var s=st(li.dataset.key);n+=s==='done'?1:s==='started'?.5:0});return tot?n/tot:0}
function crop(si,li){var sv=pics[si].querySelector('svg');if(!sv)return;if(!sv.dataset.vb0)sv.dataset.vb0=sv.getAttribute('viewBox');
  var f=li&&li.dataset.focus;if(phone.matches&&f){var a=f.split(',').map(Number),pad=24,x=a[0]-pad,y=a[1]-pad,w=a[2]+2*pad,h=a[3]+2*pad,v=sv.dataset.vb0.split(' ').map(Number);
    var r=v[2]/v[3];if(w/h<r){var nw=h*r;x-=(nw-w)/2;w=nw}else{var nh=w/r;y-=(nh-h)/2;h=nh}
    x=Math.max(v[0],Math.min(x,v[0]+v[2]-w));y=Math.max(v[1],Math.min(y,v[1]+v[3]-h));w=Math.min(w,v[2]);h=Math.min(h,v[3]);sv.setAttribute('viewBox',[x,y,w,h].map(function(q){return +q.toFixed(1)}).join(' '))}
  else sv.setAttribute('viewBox',sv.dataset.vb0)}
// ----- paint -----
function paint(){
  var its=items(),c={todo:0,started:0,done:0,late:0},md=mday(),td=today();
  its.forEach(function(li){var s=st(li.dataset.key),si=+li.dataset.sec,late=false;
    c[s]++;if(md&&s==='todo'&&td>addDays(md,CFG.secs[si].offset)){late=true;c.late++}
    li.classList.toggle('todo',s==='todo');li.classList.toggle('started',s==='started');li.classList.toggle('done',s==='done');li.classList.toggle('late',late);
    li.querySelector('.late').hidden=!late;li.querySelector('.prog').hidden=s!=='started';li.querySelector('.dn').hidden=s!=='done';
    var b=li.querySelector('.bs'),d=li.querySelector('.bd');b.setAttribute('aria-pressed',s!=='todo'?'true':'false');d.setAttribute('aria-pressed',s==='done'?'true':'false');
    var show=filter==='all'||(filter==='late'?late:s===filter);li.hidden=!show});
  $('c-todo').textContent=c.todo;$('c-started').textContent=c.started;$('c-done').textContent=c.done;$('c-late').textContent=c.late;$('tile-late').hidden=!md;
  $('bn').textContent=c.done;$('bt').textContent=its.length;$('pfill').style.width=(its.length?c.done/its.length*100:0)+'%';
  [].forEach.call(document.querySelectorAll('.fl'),function(f){var k=f.dataset.filter;f.querySelector('b').textContent=k==='all'?its.length:c[k];f.classList.toggle('on',k===filter);f.setAttribute('aria-pressed',k===filter?'true':'false')});
  document.querySelector('.fl[data-filter="late"]').hidden=!md;
  grps.forEach(function(g,si){var m=0,d=0;its.forEach(function(li){if(+li.dataset.sec===si){m++;if(st(li.dataset.key)==='done')d++}});
    g.querySelector('.gprog i').style.width=(m?d/m*100:0)+'%';g.querySelector('.gprog b').textContent=d+' / '+m;
    var gd=g.querySelector('.gdate');if(md){gd.hidden=false;var a=addDays(md,CFG.secs[si].offset);gd.textContent=(CFG.secs[si].offset===0?'The day: ':CFG.secs[si].offset>0?'From ':'Start by ')+fmt(a)}else gd.hidden=true});
  $('dnote').textContent=md?'Start dates are counted from '+fmt(md)+'. Jobs still to do after their start date are marked late.':'Pick the date and each group shows when to start. A job still to do after its start date is marked late.';
  $('nosave').hidden=S.ok;$('nosave').textContent=S.note()}
// ----- marking -----
function mark(li,act){var key=li.dataset.key,si=+li.dataset.sec,k=li.dataset.k!=null?+li.dataset.k:null,old=st(key),next;
  if(act==='s')next=old==='started'?'todo':'started';else next=old==='done'?'todo':'done';
  var wasUnmarked=k!=null&&restP(si)==null;
  S.set('s:'+key,next==='todo'?null:next);paint();setCur(li);
  if(k!=null){var r=CFG.secs[si].ranges[k],pic=pics[si],t=restP(si);
    if(pic._io&&!pic._arrived){pic._io.disconnect();pic._arrived=true}
    crop(si,li);lock=Date.now()+1500;
    var cp=wasUnmarked?r[0]:VA.getP(pic);
    if(t==null)VA.play(pic,cp,1,900);else if(cp<t)VA.play(pic,cp,t,2200);else VA.play(pic,cp,t,1000)}
  VA.play(heroPic,VA.getP(heroPic),heroTarget(),2200)}
function setCur(li){items().forEach(function(x){x.classList.toggle('cur',x===li)});cur=grps.indexOf(grps[+li.dataset.sec])}
// ----- copy, add, reset -----
function listText(){var t=document.querySelector('h1').textContent+'\\n',md=mday();if(md)t+=CFG.dateLabel+': '+fmt(md)+'\\n';
  grps.forEach(function(g,si){t+='\\n'+g.querySelector('h2').textContent+(md?' ('+g.querySelector('.gdate').textContent+')':'')+'\\n';
    items().filter(function(li){return +li.dataset.sec===si}).forEach(function(li){var s=st(li.dataset.key),n=S.get('n:'+li.dataset.key);t+=(s==='done'?'[x] ':s==='started'?'[~] ':'[ ] ')+titleOf(li)+(n?' - '+n.replace(/\\s+/g,' '):'')+'\\n'})});return t}
document.addEventListener('click',function(e){var t=e.target.closest('[data-act],[data-filter],[data-reset],[data-rm],#copylist');if(!t)return;
  if(t.hasAttribute('data-act'))mark(t.closest('.item'),t.dataset.act);
  else if(t.hasAttribute('data-filter')){filter=t.dataset.filter;paint()}
  else if(t.hasAttribute('data-rm')){var id=+t.dataset.rm;added=added.filter(function(a){return a.id!==id});S.set('add',added.length?added:null);S.set('s:a'+id,null);S.set('n:a'+id,null);drawAdded();paint();var th=heroTarget();VA.play(heroPic,VA.getP(heroPic),th,1200)}
  else if(t.hasAttribute('data-reset')){S.reset();added=[];filter='all';$('mday').value='';drawAdded();items().forEach(function(li){li.querySelector('textarea').value=''});paint();cropFirst();grps.forEach(function(g,si){VA.play(pics[si],VA.getP(pics[si]),1,900)});VA.play(heroPic,VA.getP(heroPic),0,1200)}
  else VAState.copy(listText(),t)});
$('mday').addEventListener('change',function(){S.set('date',this.value||null);paint()});
$('addform').addEventListener('submit',function(e){e.preventDefault();var ti=$('addtitle').value.trim();if(!ti)return;var id=added.reduce(function(m,a){return Math.max(m,a.id)},0)+1;
  added.push({id:id,sec:+$('addsec').value,title:ti});S.set('add',added);$('addtitle').value='';drawAdded();paint();var th=heroTarget();VA.play(heroPic,VA.getP(heroPic),th,1200)});
// ----- start -----
$('mday').value=S.get('date')||'';drawAdded();paint();
heroP=heroTarget();VA.setP(heroPic,0);VA.play(heroPic,0,heroP,2200);
grps.forEach(function(g,si){var t=restP(si);if(t==null)VA.arrive(pics[si],{ms:2000});else VA.setP(pics[si],t)});
function cropFirst(){grps.forEach(function(g,si){crop(si,docItems(si)[0]||null)})}
phone.addEventListener('change',cropFirst);cropFirst();
if('IntersectionObserver' in window){var iio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&phone.matches&&e.target.dataset.k!=null)crop(+e.target.dataset.sec,e.target)})},{rootMargin:'-40% 0px -40% 0px'});items().forEach(function(li){iio.observe(li)})}
VA.addSwitch();VA.loops('.scene');
function go(i){var g=grps[i],r=g.getBoundingClientRect();window.scrollTo({top:Math.max(0,scrollY+r.top-(document.querySelector('.bar')||{offsetHeight:0}).offsetHeight+2),behavior:'instant'});cur=i;crop(i,docItems(i)[0]||null);var p=pics[i];if(p._io&&!p._arrived){p._io.disconnect();p._arrived=true}VA.play(p,0,1,2200)}
VA.register({count:grps.length,go:go,stage:function(i){return pics[i]},label:function(i){return grps[i].querySelector('h2').textContent},index:function(){return cur}});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)cur=grps.indexOf(e.target)})},{rootMargin:'-45% 0px -45% 0px'});grps.forEach(function(g){io.observe(g)})}
})();`;

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(piece.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="${fontsUrl}" rel="stylesheet">
<style>${sceneCss}${playCss}${stateCss}${css}</style></head><body>
<header class="hero"><div class="wrap hero-grid"><div><p class="kicker">${esc(hero.kicker)}</p><h1>${esc(hero.title)}</h1><p class="sub">${esc(hero.sub)}</p><div class="lede">${hero.lede}</div>${sum}</div>
<div class="scene pic hero-scene" style="--p:1">${hero.scene()}</div></div></header>
${bar}${how}${tools}
<main>${body}</main>${addForm}${shortV}${foot}
<script>${playJs}</script><script>${stateJs}</script><script>${js}</script></body></html>`;
  return addSources(html, loadSources(piece.text || piece.id), { ink: 'var(--ink)', accent: 'var(--acc)', font: 'var(--font)' });
}
