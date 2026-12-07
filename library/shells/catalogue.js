// Page style: CATALOGUE. Many items of one kind as cards: a key first (what each group means, each with a small drawn picture),
// then search, filter chips with counts and a card grid. Opening a card (a sheet over the page; Escape closes) plays its picture.
// A heart keeps a card on a shortlist, a cross hides it; both are saved on this device. "Copy my shortlist" and Reset.
// Nothing here is specific to one text.
//
// Piece format:
//   { id, style: 'catalogue', text?, lookName, board: {art, creativity, motion}, title, short, source,
//     fonts: ['Family:wght@400;700'], css?: 'extra css', noun?: 'cards' (what the counts call them),
//     theme?: { ink, paper, page, wood, red, accent, font, mono, stamp },
//     hero: { kicker, title, sub, lede (html), cue, scene: () => svg },
//     key:  { head, intro (html), items: [ { id, label, long? (label plus a gloss in brackets), text (html: what the group holds), scene: () => svg (240 x 170 picture) } ] },
//     cat:  { head, hint },
//     cards: [ { id, name, tags: [key item id], text (html paragraphs; the first shows on the card), extra?: [{label, text}] (shown in the sheet),
//                scene: () => svg (240 x 170; builds with --p 0 -> 1; no ids inside) } ] }
// Contract (STYLES.md): with scripts off the key and every card's full text are stacked and every picture rests finished (--p:1);
// marks live in localStorage through kit/state.js (the heart is [data-mark] with aria-pressed; [data-reset] clears everything);
// VA.register makes the key beat 0 and each card a beat (go(i) opens card i-1 and builds its picture from its start state).
import { esc } from '../kit/hand.js';
import { credit } from '../kit/page.js';
import { sceneCss } from '../kit/scene.js';
import { playCss, playJs } from '../kit/play.js';
import { stateCss, stateJs } from '../kit/state.js';
import { boardChip } from '../kit/page.js';
import { addSources, loadSources } from '../kit/sources.js';

const FONTS = 'https://fonts.googleapis.com/css2?family=Courier+Prime:wght@400;700&family=Special+Elite&family=Source+Serif+4:ital,wght@0,400;0,600;0,700;1,400&display=swap';
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5.5 15.5 2.5 11.8 2.5 8.2A5 5 0 0 1 12 6.1a5 5 0 0 1 9.5 2.1C21.5 11.8 18.5 15.5 12 21Z"/></svg>';

export default async function catalogue(piece) {
  const th = { ink: '#24342E', paper: '#FBF8F0', page: '#E4EDDF', wood: '#3B2819', red: '#B8402F', tint: '#D3E3D0', muted: '#52625A', font: "'Source Serif 4', Georgia, serif", mono: "'Courier Prime', ui-monospace, monospace", stamp: "'Special Elite', 'Courier Prime', monospace", ...(piece.theme || {}) };
  const fontsUrl = piece.fonts ? 'https://fonts.googleapis.com/css2?' + piece.fonts.map((f) => 'family=' + f).join('&') + '&display=swap' : FONTS;
  const noun = piece.noun || 'cards', hero = piece.hero, key = piece.key, cat = piece.cat || { head: 'All the cards', hint: '' };
  const tagLabel = Object.fromEntries(key.items.map((k) => [k.id, k.label]));
  const counts = Object.fromEntries(key.items.map((k) => [k.id, piece.cards.filter((c) => c.tags.includes(k.id)).length]));
  const n = piece.cards.length, rot = (i) => (((i * 37) % 7) - 3) * 0.9;

  const keyCards = key.items.map((k, i) => { const w = 0.4, a = +((i * (1 - w)) / Math.max(1, key.items.length - 1)).toFixed(3);
    return `<article class="kcard" style="--a:${a};--b:${+(a + w).toFixed(3)}" data-key="${esc(k.id)}">
      <div class="drawerfront" aria-hidden="true"><span class="holder"><i></i></span><span class="pull"></span></div>
      <div class="kpic">${k.scene()}</div>
      <h3>${esc(k.label)}</h3>${k.long && k.long !== k.label ? `<p class="kgloss">${esc(k.long.slice(k.label.length).trim())}</p>` : ''}<p class="ktext">${k.text}</p>
      <button class="kfilter" type="button" data-filter="${esc(k.id)}">Show these ${counts[k.id]} ${esc(noun)}</button></article>`; }).join('');

  const cardHtml = piece.cards.map((c, i) => {
    const first = c.tags[0];
    return `<li class="cardwrap" data-id="${esc(c.id)}" data-i="${i}" data-name="${esc(c.name)}" data-tags="${esc(c.tags.join(' '))}" data-q="${esc((c.name + ' ' + c.tags.map((t) => tagLabel[t]).join(' ') + ' ' + c.text.replace(/<[^>]+>/g, ' ') + ' ' + (c.extra || []).map((x) => x.label + ' ' + x.text).join(' ')).toLowerCase())}">
      <article class="card">
        <div class="chead"><span class="cno">No. ${String(i + 1).padStart(2, '0')}</span><span class="stamp" style="--rot:${rot(i).toFixed(1)}deg">${esc(tagLabel[first] || '')}</span></div>
        <div class="cpic scene" style="--p:1">${c.scene()}</div>
        <h3 class="cname"><button class="open" type="button" data-open="${i}">${esc(c.name)}</button></h3>
        <div class="cdesc">${c.text}</div>
        <div class="more">${(c.extra || []).map((x) => `<p class="kv"><b>${esc(x.label)}:</b> ${esc(x.text)}</p>`).join('')}</div>
        <div class="cacts"><button class="heart" type="button" data-mark="${esc(c.id)}" aria-pressed="false" aria-label="Shortlist: ${esc(c.name)}" title="Shortlist">${HEART}</button><button class="hide" type="button" data-hide="${esc(c.id)}" aria-label="Hide: ${esc(c.name)}" title="Hide this card"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 18 18M18 6 6 18"/></svg></button></div>
      </article></li>`; }).join('');

  const chips = `<button class="chip" type="button" data-f="all" aria-pressed="true">All <span class="n">${n}</span></button>`
    + key.items.map((k) => `<button class="chip" type="button" data-f="${esc(k.id)}" aria-pressed="false">${esc(k.label)} <span class="n">${counts[k.id]}</span></button>`).join('')
    + `<button class="chip fav" type="button" data-f="fav" aria-pressed="false">${HEART} Shortlist <span class="n" id="nfav">0</span></button><button class="chip" type="button" data-f="hidden" aria-pressed="false" id="chiph" hidden>Hidden <span class="n" id="nhid">0</span></button>`;

  const body = `
<header class="hero"><div class="wrap hero-grid"><div class="htext"><p class="kicker">${esc(hero.kicker)}</p><h1>${esc(hero.title)}</h1><p class="sub">${esc(hero.sub)}</p><div class="lede">${hero.lede}</div>${hero.cue ? `<p class="cue">${esc(hero.cue)}</p>` : ''}</div>
<div class="scene pic hero-scene" style="--p:1">${hero.scene()}</div></div></header>
<main>
<section class="keysec" id="key"><div class="wrap"><h2>${esc(key.head)}</h2><div class="kintro">${key.intro || ''}</div>
<div class="keygrid scene" style="--p:1">${keyCards}</div></div></section>
<section class="catsec" id="cat"><div class="wrap"><h2>${esc(cat.head)}</h2>${cat.hint ? `<p class="chint">${esc(cat.hint)}</p>` : ''}
<div class="tools" role="search"><div class="qrow"><label class="qlab" for="q">Search the ${esc(noun)}</label><input id="q" class="q" type="search" placeholder="Search the ${esc(noun)}" autocomplete="off" spellcheck="false">
<button type="button" class="act" id="copyfav">Copy my shortlist</button><button type="button" class="act" data-reset>Reset</button></div>
<div class="chips" role="group" aria-label="Show only one group">${chips}</div>
<p class="status" id="status" aria-live="polite">Showing ${n} of ${n}</p><p class="nosave" id="nosave" hidden>Your shortlist can’t be kept in this browser; it lasts until you close the page.</p></div>
<ul class="grid" id="grid">${cardHtml}</ul>
<p class="none" id="none" hidden>No cards match. Clear the search, or choose All.</p></div></section>
</main>
<footer class="foot"><div class="wrap">${boardChip(piece.board, 'Catalogue', piece.lookName)}${credit(piece.source)}</div></footer>
<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-title" aria-hidden="true"><div class="sheet-card" id="sheetcard">
<button class="sclose" type="button" id="sclose" aria-label="Close this card">×</button>
<div class="spic scene" id="spic" style="--p:1"></div>
<div class="sbody"><div class="shead"><span class="sno" id="sno"></span><span class="stamp" id="sstamp"></span></div><h2 id="sh-title"></h2><div class="stext" id="stext"></div>
<div class="sibs" id="sibs"></div><div class="sacts"><button class="heart wide" type="button" data-mark="" id="sheart" aria-pressed="false">${HEART}<span>Shortlist</span></button></div>
<div class="snav"><button type="button" id="sprev" class="act">← Previous</button><span class="spos" id="spos"></span><button type="button" id="snext" class="act">Next →</button></div></div></div></div>`;

  const css = `
:root{--ink:${th.ink};--paper:${th.paper};--page:${th.page};--wood:${th.wood};--red:${th.red};--tint:${th.tint};--muted:${th.muted};--font:${th.font};--mono:${th.mono};--stamp:${th.stamp}}
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;background:var(--page);color:var(--ink);font:17px/1.55 var(--font);-webkit-text-size-adjust:100%}
body.lock{overflow:hidden}
.wrap{max-width:1360px;margin:0 auto;padding:0 clamp(16px,3vw,36px)}
h1,h2,h3{margin:0;line-height:1.12}p{margin:0 0 .7em}
button{font-family:inherit}
.sr,.qlab{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.scene svg,.pic svg{display:block;width:100%;height:auto}
/* hero: the one dark walnut block */
.hero{background:var(--wood) repeating-linear-gradient(92deg,rgba(255,255,255,.025) 0 2px,rgba(0,0,0,.05) 2px 7px);color:#F4EAD3;padding:clamp(34px,6vw,80px) 0}
.hero-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:clamp(20px,4vw,60px);align-items:center}
.kicker{font:700 clamp(13px,1.5vw,16px) var(--mono);letter-spacing:.2em;color:#E7B98A;margin:0 0 14px}
.hero h1{font:400 clamp(34px,5.4vw,72px)/1.05 var(--stamp);letter-spacing:.01em}
.sub{font:600 clamp(18px,2vw,24px) var(--font);color:#E7B98A;margin:14px 0 18px}
.lede{font-size:clamp(16px,1.4vw,19px);max-width:38em;color:#EADFC6}.lede p{margin:0 0 .8em}
.cue{font:700 14px var(--mono);margin-top:18px;padding:11px 15px;border:2px dashed #9C7A55;border-radius:10px;display:inline-block;color:#E7B98A}
.hero-scene{max-width:520px;justify-self:end;width:100%}
/* the key: warm white, drawer fronts */
.keysec{background:var(--paper);padding:clamp(30px,5vw,64px) 0}
.keysec h2,.catsec h2{font:600 clamp(26px,3.4vw,40px) var(--font)}
.kintro{color:var(--muted);margin:8px 0 22px;max-width:40em}
.keygrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:18px}
.kcard{--q:clamp(0,(var(--p) - var(--a))/(var(--b) - var(--a)),1);opacity:var(--q);transform:translateY(calc((1 - var(--q))*30px));position:relative;background:#fff;border:2px solid var(--ink);border-radius:10px;padding:46px 16px 16px;overflow:hidden}
.kcard::before{content:"";position:absolute;left:0;right:0;top:0;height:34px;background:var(--wood)}
.drawerfront{position:absolute;left:0;right:0;top:0;height:34px;display:flex;align-items:center;justify-content:center;gap:10px}
.holder{display:block;width:96px;height:20px;background:#F1E5C4;border:2px solid #B58A3C;border-radius:3px;position:relative}.holder i{position:absolute;left:10px;right:10px;top:6px;height:4px;border-radius:2px;background:#3B2819;opacity:.8}
.pull{display:none}
.kpic{--p:var(--q);width:100%;max-width:240px;margin:0 auto 6px}
.kgloss{font:italic 14.5px var(--font);color:var(--muted);margin:0 0 6px}
.kcard h3{font:700 19px var(--mono);margin:6px 0 4px;color:var(--red)}.ktext{font-size:15.5px;color:var(--ink);margin:0 0 10px}
.kfilter{display:none;min-height:44px;padding:0 14px;border:2px solid var(--ink);background:var(--tint);color:var(--ink);border-radius:8px;font:700 13px var(--mono);cursor:pointer}
.js .kfilter{display:inline-flex;align-items:center}.kfilter:hover{background:#fff}
/* the catalogue */
.catsec{padding:clamp(30px,5vw,64px) 0 clamp(36px,5vw,70px)}
.chint{color:var(--muted);margin:6px 0 18px}
.tools{display:none;margin:14px 0 22px}.js .tools{display:block}
.qrow{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.q{flex:1 1 260px;min-height:48px;padding:0 16px;border:2px solid var(--ink);border-radius:10px;background:#fff;color:var(--ink);font:500 17px var(--font)}
.q:focus-visible,.act:focus-visible,.chip:focus-visible,.open:focus-visible,.heart:focus-visible,.hide:focus-visible,.kfilter:focus-visible,.sclose:focus-visible{outline:3px solid #2F6FDE;outline-offset:2px}
.act{min-height:48px;padding:0 16px;border:2px solid var(--ink);background:#fff;color:var(--ink);border-radius:10px;font:700 14px var(--mono);cursor:pointer}
.act:hover{background:var(--tint)}.act[disabled]{opacity:.45;cursor:default}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 8px}
.chip{min-height:44px;padding:0 14px;border:2px solid var(--ink);background:var(--paper);color:var(--ink);border-radius:99px;font:700 13.5px var(--mono);cursor:pointer;display:inline-flex;align-items:center;gap:7px}
.chip .n{background:var(--tint);border-radius:99px;padding:1px 8px;font-size:12px}
.chip[aria-pressed=true]{background:var(--wood);color:#F4EAD3;border-color:var(--wood)}.chip[aria-pressed=true] .n{background:#F4EAD3;color:var(--wood)}
.chip svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.4}.chip.fav[aria-pressed=true] svg{fill:var(--red);stroke:var(--red)}
.status{font:600 14px var(--mono);color:var(--muted);margin:6px 0 0}.nosave{font:600 13px var(--mono);color:#8A3B12}
.grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,236px),1fr));gap:18px}
.cardwrap{display:block;min-width:0}
.card{position:relative;height:100%;background:var(--paper);border:2px solid var(--ink);border-radius:10px;padding:0 0 12px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 3px 0 rgba(36,52,46,.18);transition:transform .15s,box-shadow .15s}
.card:hover{transform:translateY(-2px);box-shadow:0 7px 0 rgba(36,52,46,.18)}
.chead{display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:var(--tint);border-bottom:2px solid var(--ink)}
.cno{font:700 12.5px var(--mono);color:var(--muted);letter-spacing:.06em}
.stamp{font:400 12px var(--stamp);text-transform:uppercase;letter-spacing:.06em;color:var(--red);border:2px solid var(--red);border-radius:4px;padding:1px 7px;transform:rotate(var(--rot,-2deg));mix-blend-mode:multiply;opacity:.92;max-width:62%;text-align:center;line-height:1.25}
.cpic{padding:8px 10px 2px;background:linear-gradient(var(--paper),var(--paper))}
.cname{padding:0 12px;margin:4px 0 2px;font:700 18px var(--mono)}
.open{all:unset;cursor:pointer;display:flex;align-items:center;width:100%;min-height:44px;box-sizing:border-box;font:inherit;color:var(--ink);padding:2px 0}
.js .open::after{content:"";position:absolute;inset:0}
.cdesc{padding:0 12px;font-size:15px;color:var(--ink)}.cdesc p{margin:0 0 .35em}
.more{padding:0 12px;font-size:14px;color:var(--muted)}.kv b{font-family:var(--mono);color:var(--ink)}
.cacts{display:none;position:absolute;right:8px;bottom:8px;gap:2px;z-index:2}.js .cacts{display:flex}
.js .cdesc p+p,.js .more{display:none}.js .card{padding-bottom:52px}
.heart,.hide{width:44px;height:44px;border:0;background:transparent;border-radius:50%;cursor:pointer;display:grid;place-items:center;color:var(--ink)}
.heart svg,.hide svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.heart:hover,.hide:hover{background:var(--tint)}
.heart[aria-pressed=true]{color:var(--red)}.heart[aria-pressed=true] svg{fill:var(--red)}
.cardwrap.isfav .card{border-color:var(--red)}
.none{font:600 16px var(--mono);padding:30px 0;text-align:center}
.foot{padding:24px 0 36px;background:var(--page);color:var(--muted);font-size:14px}
.board-chip{display:inline-block;font:700 12.5px var(--mono);border:2px solid var(--ink);border-radius:99px;padding:4px 12px;margin-bottom:10px;color:var(--ink)}
/* the sheet */
.sheet{position:fixed;inset:0;z-index:60;background:rgba(36,24,14,.66);display:grid;place-items:center;padding:20px;visibility:hidden;opacity:0;transition:opacity .12s,visibility 0s .12s}
.sheet.open{visibility:visible;opacity:1;transition:opacity .12s}
.sheet-card{position:relative;background:var(--paper);border:3px solid var(--ink);border-radius:14px;width:100%;max-width:1040px;max-height:calc(100vh - 40px);max-height:calc(100dvh - 40px);overflow:auto;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}
.spic{background:var(--tint);padding:clamp(14px,2.4vw,30px);display:grid;align-content:center;border-right:3px solid var(--ink)}
.spic svg{background:var(--paper);border:2px solid var(--ink);border-radius:8px;padding:8px}
.sbody{padding:clamp(18px,2.6vw,34px);background:repeating-linear-gradient(transparent 0 31px,rgba(80,120,140,.18) 31px 32px);display:flex;flex-direction:column;gap:12px}
.shead{display:flex;justify-content:space-between;align-items:center;gap:10px;padding-right:44px}
.sno{font:700 14px var(--mono);color:var(--muted)}.sbody .stamp{font-size:14px}
.sbody h2{font:400 clamp(26px,3vw,38px)/1.1 var(--stamp)}
.stext{font-size:clamp(17px,1.5vw,20px)}.stext p{margin:0 0 .6em}
.sibh{font:700 12.5px var(--mono);color:var(--muted);margin:0 0 6px;letter-spacing:.06em;text-transform:uppercase}.sibrow{display:flex;flex-wrap:wrap;gap:8px}
.sib{min-height:44px;padding:0 12px;border:2px solid var(--ink);background:#fff;border-radius:99px;font:700 13px var(--mono);color:var(--ink);cursor:pointer}.sib:hover{background:var(--tint)}.sib:focus-visible{outline:3px solid #2F6FDE;outline-offset:2px}
.sacts{display:flex;gap:10px}
.heart.wide{width:auto;border:2px solid var(--ink);border-radius:10px;padding:0 16px;display:inline-flex;gap:9px;font:700 14px var(--mono);background:#fff}
.snav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;padding-top:10px}.spos{font:600 13px var(--mono);color:var(--muted)}
.sclose{position:absolute;right:8px;top:8px;z-index:3;width:44px;height:44px;border-radius:50%;border:2px solid var(--ink);background:#fff;font:700 26px/1 var(--mono);cursor:pointer;color:var(--ink)}
@media (max-width:700px){
  .hero-grid{grid-template-columns:1fr}.hero-scene{justify-self:center;max-width:380px}
  .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.cname{font-size:15.5px}.cdesc{font-size:14px}.cpic{padding:6px 6px 0}.cno{font-size:11.5px}.stamp{font-size:10.5px;padding:1px 5px}
  .sheet{padding:0;place-items:stretch}.sheet-card{max-height:none;height:100%;border-radius:0;border-width:0;grid-template-columns:1fr;align-content:start}
  .spic{border-right:0;border-bottom:3px solid var(--ink);padding:14px}.shead{padding-right:50px}
}
@media (max-width:420px){.chip{padding:0 11px;font-size:13px}}
@media print{.msw,.sheet,.tools,.cacts,.kfilter{display:none!important}.kcard{opacity:1!important;transform:none!important}}
${stateCss}${piece.css || ''}`;

  const cfg = { id: piece.id, noun, cards: piece.cards.map((c) => ({ id: c.id, name: c.name })), title: piece.title };
  const js = `(function(){
var CFG=${JSON.stringify(cfg).replace(/</g, '\\u003c')};
var S=VAState('va-catalogue:'+CFG.id);
function $(s,r){return (r||document).querySelector(s)}function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
var cards=$$('.cardwrap'),keygrid=$('.keygrid'),sheet=$('#sheet'),spic=$('#spic'),main=$('main'),hero=$('.hero'),foot=$('.foot'),q=$('#q');
var filter='all',query='',cur=-1,opener=null,heroPic=$('.hero-scene');
function fav(id){return !!S.get('f'+id)}function hid(id){return !!S.get('h'+id)}
function visible(li){var id=li.dataset.id,h=hid(id);
  if(filter==='hidden'){if(!h)return false}else{if(h)return false;if(filter==='fav'&&!fav(id))return false;if(filter!=='all'&&filter!=='fav'&&li.dataset.tags.split(' ').indexOf(filter)<0)return false}
  if(query){var w=query.split(/\\s+/);for(var k=0;k<w.length;k++)if(li.dataset.q.indexOf(w[k])<0)return false}
  return true}
function paint(){var shown=0,nf=0,nh=0,tot=0,per={};
  cards.forEach(function(li){var id=li.dataset.id,f=fav(id),h=hid(id),v=visible(li);li.hidden=!v;if(v)shown++;
    if(h)nh++;else{tot++;if(f)nf++;li.dataset.tags.split(' ').forEach(function(t){per[t]=(per[t]||0)+1})}
    var m=$('[data-mark]',li);m.setAttribute('aria-pressed',f?'true':'false');li.classList.toggle('isfav',f)});
  $$('.chip').forEach(function(c){var f=c.dataset.f,n=c.querySelector('.n');c.setAttribute('aria-pressed',String(f===filter));
    if(f==='all')n.textContent=tot;else if(f==='fav')n.textContent=nf;else if(f==='hidden')n.textContent=nh;else n.textContent=per[f]||0});
  $('#chiph').hidden=!(nh>0||filter==='hidden');if(nh===0&&filter==='hidden'){filter='all';paint();return}
  $('#status').textContent='Showing '+shown+' of '+tot+' '+CFG.noun+(nh?' ('+nh+' hidden)':'');
  $('#none').hidden=shown>0;$('#copyfav').disabled=nf===0;
  if(sheet.classList.contains('open')&&cur>=0)syncHeart();
  $('#nosave').hidden=S.ok}
function setFilter(f){filter=f;paint()}
function syncHeart(){var id=CFG.cards[cur].id,b=$('#sheart');b.setAttribute('data-mark',id);b.setAttribute('aria-pressed',fav(id)?'true':'false');b.querySelector('span').textContent=fav(id)?'On my shortlist':'Shortlist'}
S.on(paint);
// ---- the sheet ----
function openCard(i,quiet){var li=cards[i];if(!li)return;cur=i;
  var d=li.querySelector('.cdesc').innerHTML+li.querySelector('.more').innerHTML;
  $('#sno').textContent=li.querySelector('.cno').textContent;$('#sstamp').textContent=li.querySelector('.stamp').textContent;$('#sh-title').textContent=CFG.cards[i].name;$('#stext').innerHTML=d;
  $('#spos').textContent=(i+1)+' of '+CFG.cards.length;syncHeart();
  var tg=li.dataset.tags.split(' ')[0],sb=[];cards.forEach(function(o,j){if(j!==i&&o.dataset.tags.split(' ')[0]===tg)sb.push('<button type="button" class="sib" data-open="'+j+'">'+o.dataset.name.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</button>')});
  $('#sibs').innerHTML=sb.length?'<p class="sibh">More in this drawer</p><div class="sibrow">'+sb.join('')+'</div>':'';
  spic.innerHTML=li.querySelector('.cpic').innerHTML;
  var was=sheet.classList.contains('open');
  sheet.classList.add('open');sheet.setAttribute('aria-hidden','false');document.body.classList.add('lock');
  [main,hero,foot].forEach(function(e){e.inert=true});
  $('#sheetcard').scrollTop=0;sheet.scrollTop=0;
  var sv=spic.querySelector('svg');if(sv&&!VA.motion()&&sv.pauseAnimations)sv.pauseAnimations();
  VA.play(spic,0,1,2200);
  if(!was&&!quiet)opener=document.activeElement;
  if(!quiet)$('#sclose').focus({preventScroll:true})}
function closeCard(quiet){if(!sheet.classList.contains('open'))return;sheet.classList.remove('open');sheet.setAttribute('aria-hidden','true');document.body.classList.remove('lock');
  [main,hero,foot].forEach(function(e){e.inert=false});cur=-1;
  if(!quiet&&opener&&document.contains(opener)&&!opener.closest('[hidden]'))opener.focus({preventScroll:true});opener=null}
function step(d){var vis=[];cards.forEach(function(li,i){if(!li.hidden)vis.push(i)});if(!vis.length)cards.forEach(function(li,i){vis.push(i)});
  var k=vis.indexOf(cur);if(k<0){k=0;for(var j=0;j<vis.length;j++)if(vis[j]>cur){k=d>0?j:Math.max(0,j-1);break}}else k=(k+d+vis.length)%vis.length;openCard(vis[k],true);$('#sclose').focus({preventScroll:true})}
// ---- events ----
document.addEventListener('click',function(e){var t=e.target,b;
  if((b=t.closest('[data-open]'))){openCard(+b.dataset.open);return}
  if((b=t.closest('[data-mark]'))){var id=b.getAttribute('data-mark');if(id)S.set('f'+id,fav(id)?null:1);return}
  if((b=t.closest('[data-hide]'))){S.set('h'+b.dataset.hide,1);return}
  if((b=t.closest('.chip'))){setFilter(b.dataset.f);return}
  if((b=t.closest('.kfilter'))){query='';q.value='';setFilter(b.dataset.filter);var c=$('#cat');c.scrollIntoView({behavior:VA.motion()?'smooth':'auto',block:'start'});return}
  if(t.closest('[data-reset]')){S.reset();filter='all';query='';q.value='';paint();return}
  if(t.closest('#copyfav')){var names=CFG.cards.filter(function(c){return fav(c.id)}).map(function(c,i){return (i+1)+'. '+c.name});VAState.copy(CFG.title+' - my shortlist\\n'+names.join('\\n'),t.closest('#copyfav'));return}
  if(t.closest('#sclose')||t===sheet){closeCard();return}
  if(t.closest('#sprev')){step(-1);return}if(t.closest('#snext')){step(1);return}});
q.addEventListener('input',function(){query=q.value.trim().toLowerCase();paint()});
document.addEventListener('keydown',function(e){if(!sheet.classList.contains('open'))return;
  if(e.key==='Escape'){e.preventDefault();closeCard()}
  else if(e.key==='ArrowRight'){e.preventDefault();step(1)}else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}
  else if(e.key==='Tab'){var f=$$('button,[href],input',$('#sheetcard')).filter(function(x){return !x.disabled&&x.offsetParent!==null});if(!f.length)return;
    var a=document.activeElement,i=f.indexOf(a);if(e.shiftKey&&(i<=0)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(i===f.length-1||i<0)){e.preventDefault();f[0].focus()}}});
// ---- start ----
paint();
VA.addSwitch();VA.loops('.scene');
cards.forEach(function(li){VA.arrive(li.querySelector('.cpic'),{ms:1500})});
if(heroPic){VA.arrive(heroPic,{ms:2600})}
VA.arrive(keygrid,{ms:2400,threshold:.2});
VA.register({count:cards.length+1,
  go:function(i){if(i===0){closeCard(true);keygrid.scrollIntoView({block:'start'});VA.play(keygrid,0,1,2400)}else openCard(i-1,true)},
  stage:function(i){return i===0?keygrid:spic},
  label:function(i){return i===0?'The key':CFG.cards[i-1].name},
  index:function(){return cur>=0?cur+1:0}});
})();`;

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(piece.title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="${fontsUrl}" rel="stylesheet">
<style>${sceneCss}${playCss}${css}</style></head><body>${body}
<script>${playJs}</script><script>${stateJs}</script><script>${js}</script></body></html>`;
  return addSources(html, loadSources(piece.text || piece.id), { ink: 'var(--ink)', accent: 'var(--red)', font: 'var(--font)' });
}
