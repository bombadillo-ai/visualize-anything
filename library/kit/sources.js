// Sources, "the fact is the link": the phrase that states a fact gets a dotted underline;
// hover, tap or Enter opens a small card with the quote, the title, the publisher and an "Open the source" button.
// Works in any page style.
//
// In a piece:   import { fx } from '../../kit/sources.js';
//   '<p>Axelrod ran ' + fx('a computer tournament', 'axelrod-1980') + ' in 1980.</p>'   (several ids: 'a,b')
// The sources live in pieces/<base text id>/sources.json (or examples/<id>/) in this format:
//   { sources: [{ id, claim, url, title, publisher, year, quote, kind: 'web'|'book', author }] }).
// Every quote is checked word for word against the live page by the main session before a piece is shown.
// In a shell:   html = addSources(html, loadSources(piece.text || piece.id), theme?);   (does nothing if there are no marks)
// Theme with CSS variables on :root: --src-bg, --src-ink, --src-accent, --src-font, --src-hl (the hover highlight); a shell can
// pass theme = { ink, accent, font, bg, hl } and they are set on :root only when the page has marks.
//
// Numbered notes (now and then, instead of the pop-up): fxn('phrase', 'id') puts a small superscript number after the
// phrase (the number is drawn by CSS, so the words stay clean for the checks); the sources are numbered in reading order
// and listed in a "Sources" register at the end of the page, each with "Back to the text". Both kinds can share a page.
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LIB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const fx = (text, ids) => `<a class="fx" data-src="${ids}">${text}</a>`;
export const fxn = (text, ids) => `<span class="fxn" data-src="${ids}">${text}</span>`;

export function loadSources(baseId) {
  const f = ['pieces', 'examples'].map((d) => path.join(LIB, d, baseId, 'sources.json')).find(existsSync);
  if (!f) return {};
  return Object.fromEntries((JSON.parse(readFileSync(f, 'utf8')).sources || []).map((s) => [s.id, s]));
}
const pubLine = (s) => (s.kind === 'book' ? `${s.author ? s.author + ', ' : ''}${s.publisher || ''}${s.year ? ', ' + s.year : ''}` : `${s.publisher || ''}${s.year ? ', ' + s.year : ''}`);
function block(s) {
  const q = s.quote ? `<p class="q">“${esc(s.quote)}”</p>` : '';
  const ti = `<p class="ti">${s.kind === 'book' ? '<em>' + esc(s.title) + '</em>' : esc(s.title)}</p>`;
  const a = s.url ? `<a class="op" href="${esc(s.url)}" target="_blank" rel="noopener">Open the source<span aria-hidden="true" style="margin-left:7px">↗</span></a>` : '';
  return `<div class="sc">${q}${ti}<p class="pu">${esc(pubLine(s))}</p>${a}</div>`;
}

export const sourcesCss = `
.fx{color:inherit;text-decoration:underline dotted 2px;text-underline-offset:3px;cursor:pointer;border-radius:3px;transition:background .15s;position:relative}
.fx:after{content:'';position:absolute;left:-2px;right:-2px;top:-10px;bottom:-10px}
.fx:hover,.fx[aria-expanded=true]{background:var(--src-hl,#FFE680);color:#16181B}
.fx:focus-visible{outline:3px solid #2F6FDE;outline-offset:1px}
.sc-pop{position:fixed;z-index:70;width:min(340px,calc(100vw - 24px));background:var(--src-bg,#FCFCF8);color:var(--src-ink,#16181B);border:3px solid var(--src-ink,#16181B);border-radius:10px;padding:14px 16px 12px;box-shadow:0 18px 40px -14px rgba(0,0,0,.55);font:400 15px/1.45 var(--src-font,system-ui,sans-serif);max-height:calc(100vh - 24px);overflow:auto;text-align:left}
.sc-pop[hidden]{display:none}
.sc-pop:before{content:'SOURCE';display:block;font:700 11px/1 var(--src-font,system-ui,sans-serif);letter-spacing:.1em;color:var(--src-accent,#C2410C);margin-bottom:9px}
.sc-pop .sc+.sc{border-top:2px dashed currentColor;margin-top:12px;padding-top:12px}
.sc-pop p{margin:0}.sc-pop .q{font-style:italic;font-weight:500;margin-bottom:8px}
.sc-pop .ti{font-weight:700}.sc-pop .pu{opacity:.75;font-size:14px;margin-bottom:8px}
.sc-pop .op{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;background:var(--src-accent,#C2410C);color:#fff;border-radius:8px;font:700 15px var(--src-font,system-ui,sans-serif);text-decoration:none}
.sc-pop .op:focus-visible{outline:3px solid #2F6FDE;outline-offset:2px}
.src-list{font-size:14px;line-height:1.45}.src-list ol{padding-left:20px;margin:6px 0}.src-list li{margin:0 0 6px}
.js .src-list{display:none}
.fn{font-size:.62em;line-height:1;position:relative;top:-.7em;vertical-align:baseline;white-space:nowrap}.nw{white-space:nowrap}
.fn a{display:inline-block;height:44px;line-height:44px;padding:0 16px;margin:-14px -16px;color:var(--src-accent,#C2410C);font-weight:700;text-decoration:none;border-radius:22px}
.fn a:before{content:attr(data-n)}.fn a:hover,.fn a:target{background:var(--src-hl,#FFE680);color:#16181B}.fn a:focus-visible,.src-notes a:focus-visible{outline:3px solid #2F6FDE;outline-offset:-3px}
.src-notes{max-width:900px;margin:0 auto;padding:56px 20px 64px;font:400 16px/1.5 var(--src-font,system-ui,sans-serif);color:var(--src-ink,#16181B)}
.src-notes h2{font-size:28px;margin:0 0 18px}.src-notes ol{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.src-notes li{display:grid;grid-template-columns:44px 1fr;gap:14px;background:var(--src-bg,#FCFCF8);border:3px solid var(--src-ink,#16181B);border-radius:10px;padding:14px 16px;scroll-margin-top:90px}
.src-notes li:target{box-shadow:0 0 0 4px var(--src-hl,#FFE680)}.src-notes .nb{font-weight:800;font-size:20px;color:#fff;background:var(--src-ink,#16181B);border-radius:8px;height:40px;display:flex;align-items:center;justify-content:center}
.src-notes p{margin:0}.src-notes .q{font-style:italic;margin-bottom:6px}.src-notes .ti{font-weight:700}.src-notes .pu{opacity:.75;font-size:14px;margin-bottom:6px}
.src-notes .acts{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}.src-notes .op{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;background:var(--src-accent,#C2410C);color:#fff;border-radius:8px;font-weight:700;text-decoration:none}
.src-notes .bk{display:inline-flex;align-items:center;min-height:44px;color:inherit;font-weight:700}
@media print{.fn a:before{content:attr(data-n)}.src-notes .op,.src-notes .bk{display:none}}
@media print{.fx{text-decoration:none}.fx:after{display:none}.sc-pop{display:none!important}.js .src-list{display:block}}
`;

const js = `(function(){
var pop=document.createElement('div');pop.className='sc-pop';pop.setAttribute('role','dialog');pop.hidden=true;document.body.appendChild(pop);
var cur=null,timer=0,raf=0,skip=false;
function open(el,focusIn){clearTimeout(timer);if(cur&&cur!==el)cur.setAttribute('aria-expanded','false');cur=el;el.setAttribute('aria-expanded','true');
  pop.innerHTML=document.querySelector('#va-cards [data-k="'+el.getAttribute('data-k')+'"]').innerHTML;pop.setAttribute('aria-label','Source for: '+el.textContent);pop.hidden=false;place();
  if(focusIn){var a=pop.querySelector('a');if(a)a.focus()}}
function close(back){clearTimeout(timer);if(!cur)return;var el=cur;el.setAttribute('aria-expanded','false');cur=null;pop.hidden=true;if(back){skip=true;el.focus();skip=false}}
function place(){if(!cur)return;var rs=cur.getClientRects();if(!rs.length){close();return}var first=rs[0],last=rs[rs.length-1],vw=innerWidth,vh=innerHeight,w=pop.offsetWidth,h=pop.offsetHeight;
  if(last.bottom<0||first.top>vh){close();return}
  var left=Math.max(12,Math.min(first.left,vw-w-12)),top=last.bottom+10;
  if(top+h>vh-12){var up=first.top-10-h;top=up>=12?up:Math.max(12,vh-h-12)}
  pop.style.left=left+'px';pop.style.top=top+'px'}
function later(){clearTimeout(timer);timer=setTimeout(function(){close()},260)}
[].forEach.call(document.querySelectorAll('.fx'),function(el){
  el.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){clearTimeout(timer);timer=setTimeout(function(){open(el,false)},120)}});
  el.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')later()});
  el.addEventListener('focus',function(){if(!skip&&cur!==el)open(el,false)});
  el.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(cur===el&&e.detail>0&&el.getAttribute('data-pin')==='1'){close();el.removeAttribute('data-pin')}else{el.setAttribute('data-pin','1');open(el,e.detail===0)}});
});
pop.addEventListener('pointerenter',function(){clearTimeout(timer)});
pop.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&!(cur&&cur.getAttribute('data-pin')==='1'))later()});
document.addEventListener('pointerdown',function(e){if(cur&&!pop.contains(e.target)&&!(e.target.closest&&e.target.closest('.fx')))close()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&cur)close(true)});
function tick(){if(!raf)raf=requestAnimationFrame(function(){raf=0;place()})}
addEventListener('scroll',tick,{passive:true,capture:true});addEventListener('resize',tick);
})();`;

// Wire every <a class="fx" data-src="..."> in html: link it to its first source's page, add the hidden cards, the
// printed list of sources (shown only in print and with no script), the CSS and the script. Wire every
// <span class="fxn" data-src="..."> as a numbered note with a register at the end. Throws on an unknown id.
export function addSources(html, SRC, theme = {}) {
  const marks = [];
  html = html.replace(/<a class="fx" data-src="([^"]+)">/g, (_, ids) => {
    const list = ids.split(',').map((s) => s.trim());
    list.forEach((i) => { if (!SRC[i]) throw new Error('sources: unknown source id ' + i); });
    const k = 'm' + marks.length; marks.push({ k, list });
    const url = list.map((i) => SRC[i].url).find(Boolean);
    return `<a class="fx" href="${url ? esc(url) : '#'}" role="button" aria-haspopup="dialog" aria-expanded="false" data-k="${k}">`;
  });
  // numbered notes: number each source the first time it is cited, in reading order
  const NUM = {}, back = {}; let nn = 0;
  html = html.replace(/<span class="fxn" data-src="([^"]+)">([\s\S]*?)<\/span>/g, (_, ids, text) => {
    const list = ids.split(',').map((s) => s.trim());
    list.forEach((i) => { if (!SRC[i]) throw new Error('sources: unknown source id ' + i); if (!NUM[i]) { NUM[i] = ++nn; back[i] = NUM[i]; } });
    const ks = list.map((i) => NUM[i]), lab = ks.length > 1 ? `${Math.min(...ks)}–${Math.max(...ks)}` : `${ks[0]}`, r = ks[0];
    const j = text.lastIndexOf(' ');
    return `${text.slice(0, j + 1)}<span class="nw">${text.slice(j + 1)}<sup class="fn"><a id="r${r}" href="#n${r}" aria-label="${ks.length > 1 ? 'Sources ' + lab : 'Source ' + r}" data-n="${lab}"></a></sup></span>`;
  });
  if (!marks.length && !nn) return html;
  let tail = '';
  if (marks.length) {
    const used = [...new Set(marks.flatMap((m) => m.list))];
    const cards = marks.map((m) => `<div data-k="${m.k}">${m.list.map((i) => block(SRC[i])).join('')}</div>`).join('');
    const list = `<aside class="src-list"><b>Sources</b><ol>${used.map((i) => { const s = SRC[i]; return `<li>${esc(s.title)}, ${esc(pubLine(s))}${s.url ? ` — ${esc(s.url)}` : ''}</li>`; }).join('')}</ol></aside>`;
    tail += `${list}<div id="va-cards" hidden>${cards}</div><script>${js}</script>`;
  }
  if (nn) {
    const items = Object.entries(NUM).sort((a, b) => a[1] - b[1]).map(([i, k]) => {
      const s = SRC[i], q = s.quote ? `<p class="q">“${esc(s.quote)}”</p>` : '';
      const op = s.url ? `<a class="op" href="${esc(s.url)}" target="_blank" rel="noopener">Open the source<span aria-hidden="true" style="margin-left:7px">↗</span></a>` : '';
      return `<li id="n${k}"><div class="nb" aria-hidden="true">${k}</div><div><p class="ti">${s.kind === 'book' ? '<em>' + esc(s.title) + '</em>' : esc(s.title)}</p><p class="pu">${esc(pubLine(s))}</p>${q}<div class="acts">${op}<a class="bk" href="#r${back[i]}">↩ Back to the text</a></div></div></li>`;
    }).join('');
    tail = `<section class="src-notes" id="sources" aria-label="Sources"><h2>Sources</h2><ol>${items}</ol></section>` + tail;
  }
  const vars = Object.entries({ ink: theme.ink, accent: theme.accent, font: theme.font, bg: theme.bg, hl: theme.hl }).filter(([, v]) => v).map(([k, v]) => `--src-${k}:${v}`).join(';');
  html = html.replace(/<style>/, '<style>' + sourcesCss + (vars ? `:root{${vars}}` : ''));   // first, so the page's own CSS can override it
  const at = html.lastIndexOf('</body>');
  return html.slice(0, at) + tail + html.slice(at);
}
