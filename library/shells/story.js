// Page style: scrolling story (the rich scrolling website). Built after piece 1's feedback:
// - the page colour bleeds from one section into the next as you scroll (one fixed colour field, mixed by position);
// - pictures sit straight on the page (no boxes), drawn in the cast's cel-cartoon look;
// - pinned scenes: the picture stays put while the words scroll past it, and it changes with every step;
// - a horizontal stretch inside the vertical scroll (a timeline you ride sideways);
// - a mouse-driven compare (move across it; drag on a phone);
// - the subway line along the top, its stops named after the headings.
// The board's Motion setting wins over a device's reduced-motion setting (the board rules); a "Motion" switch stays on the page.
//
// Section types (piece.sections): hero, steps, timeline, compare, finale. Scenes are functions returning an <svg> (library/kit/scene.js).
import { esc } from '../kit/hand.js';
import { credit } from '../kit/page.js';
import { sceneCss } from '../kit/scene.js';
import { boardChip } from '../kit/page.js';
import { addSources, loadSources } from '../kit/sources.js';

const FONTS = 'https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=IBM+Plex+Mono:wght@500;700&family=IBM+Plex+Sans:wght@400;500;600&family=Source+Serif+4:opsz,wght@8..60,600;8..60,700&display=swap';
const words = (t) => esc(t).split(/(\s+)/).map((w, i) => (/^\s+$/.test(w) ? w : `<span class="w" style="--i:${i}">${w}</span>`)).join('');

export default async function story(piece) {
  const m = piece.board.motion;
  const fontsUrl = piece.fonts ? FONTS.replace('&display=swap', '&' + piece.fonts.map((f) => 'family=' + f).join('&') + '&display=swap') : FONTS;
  const ink = piece.palette?.ink || '#1E2433';
  const stops = piece.sections.filter((s) => s.stop);
  let body = '', stopN = 0;
  const headTag = (t) => (m >= 7 ? `<h2 class="words">${words(t)}</h2>` : `<h2>${esc(t)}</h2>`);

  for (const s of piece.sections) {
    const id = s.stop ? ` id="c${++stopN}" data-stop="${stopN - 1}"` : '';
    const th = s.theme || {};
    const vars = Object.entries({ bg: s.bg || '#FBF6EC', 'card-bg': th.cardBg, 'card-ink': th.cardInk, 'card-font': th.cardFont, 'card-size': th.cardSize, 'card-border': th.cardBorder, 'card-radius': th.cardRadius, 'head-font': th.headFont, 'head-ink': th.headInk, 'num-ink': th.numInk, 'num-font': th.numFont, 'strong-ink': th.strongInk }).filter(([, v]) => v).map(([k, v]) => `--${k}:${v}`).join(';');
    const bg = ` data-bg="${s.bg || '#FBF6EC'}" style="${vars.replace(/"/g, '&quot;')}"`;
    if (s.type === 'hero') {
      body += `<header class="hero sec${th.dark || s.dark ? ' dark' : ''}"${bg}><div class="wrap hero-grid"><div class="hero-text">
        <p class="kicker">${esc(s.kicker)}</p><h1 class="${m >= 7 ? 'words' : ''}">${m >= 7 ? words(s.title) : esc(s.title)}</h1>
        <p class="sub">${esc(s.sub)}</p><p class="lede">${s.lede}</p><p class="cue" aria-hidden="true">Scroll ↓</p></div>
        <div class="scene hero-scene" data-mode="fixed"${s.mouse ? ' data-mouse="1"' : ''} style="--p:${s.p ?? 0}">${s.scene()}</div></div></header>`;
    } else if (s.type === 'steps') {
      body += `<section class="steps-sec sec${s.flip ? ' flip' : ''}${th.dark ? ' dark' : ''}"${id}${bg}><div class="wrap">
        ${s.kicker ? `<p class="sec-kicker">${esc(s.kicker)}</p>` : ''}<div class="steps-head">${s.num ? `<span class="num">${s.num}</span>` : ''}${headTag(s.head)}</div>
        <div class="steps-grid"><div class="steps">${s.steps.map((t, i) => `<div class="step"><div class="card">${t}</div></div>`).join('')}</div>
        <div class="stage"${s.camera === false ? ' data-cam="0"' : ''}${s.focus ? ` data-focus="${esc(JSON.stringify(s.focus))}"` : ''}><div class="scene" data-mode="steps">${s.scene()}</div><button class="zoom" type="button" aria-label="Enlarge the picture">⤢ Enlarge</button></div></div></div></section>`;
    } else if (s.type === 'timeline') {
      body += `<section class="tl-sec sec${th.dark ? ' dark' : ''}"${id}${bg}><div class="tl-stage"><div class="wrap tl-top">
        <div class="steps-head">${s.num ? `<span class="num">${s.num}</span>` : ''}${headTag(s.head)}</div><div class="tl-intro">${s.intro}</div>
        ${s.counter ? `<div class="tl-count"><b data-count="${s.counter.from},${s.counter.to},${s.counter.a},${s.counter.b}" data-prefix="" data-suffix="">${s.counter.to}</b><span>${esc(s.counter.label)}</span></div>` : ''}</div>
        <div class="tl-view"><div class="tl-track scene" data-mode="track"${s.track ? ` data-head="${[s.track.x0, s.track.x1, s.track.a, s.track.b, s.track.w].join(',')}"` : ''}>${s.scene()}</div></div>
        ${s.outro ? `<div class="wrap tl-out">${s.outro}</div>` : ''}</div></section>`;
    } else if (s.type === 'compare') {
      const t = s.table;
      body += `<section class="cmp-sec sec"${id}${bg}><div class="wrap">
        <div class="steps-head">${s.num ? `<span class="num">${s.num}</span>` : ''}${headTag(s.head)}</div>${s.intro ? `<p class="cmp-intro">${s.intro}</p>` : ''}
        <div class="cmp" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-valuetext="Half and half" aria-label="${esc(s.aria || 'Compare the two, side by side')}" style="--cut:50%">
          <div class="cmp-l scene play" data-mode="fixed" style="--p:${s.left.p}">${s.left.scene()}</div>
          <div class="cmp-r scene play" data-mode="fixed" style="--p:${s.right.p}">${s.right.scene()}</div>
          <span class="cmp-tag l">${esc(s.left.label)}</span><span class="cmp-tag r">${esc(s.right.label)}</span>
          <div class="cmp-bar" aria-hidden="true"><i>⟷</i></div><div class="cmp-hint">${esc(s.hint || 'Move across the picture')}</div></div>
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th></th>${t.cols.map((c, i) => `<th class="c${i}">${esc(c)}</th>`).join('')}</tr></thead>
        <tbody>${t.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((c, i) => `<td class="c${i}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></section>`;
    } else if (piece.extraTypes && piece.extraTypes[s.type]) {
      // a section type another shell adds (the mixed style): it returns the section's html; give it class "sec" and data-bg
      body += piece.extraTypes[s.type](s, { id, bg, esc, headTag });
    } else if (s.type === 'finale') {
      const lit = s.text.split(/(\s+)/).filter((w) => !/^\s+$/.test(w));
      body += `<section class="fin-sec sec"${bg}><div class="wrap">
        <div class="scene fin-scene" data-mode="pass">${s.scene()}</div>
        <div class="fin-text"><h2>${esc(s.head)}</h2>${s.pre ? `<pre class="fin-pre">${esc(s.pre)}</pre>` : ''}<p class="lit scene" data-mode="pass" data-pass="lit">${lit.map((w, i) => `<span style="--i:${n2(i / lit.length)}">${esc(w)}</span>`).join(' ')}</p>${s.after ? `<p class="fin-after">${s.after}</p>` : ''}</div></div></section>`;
    }
  }
  body += `<footer class="sec" data-bg="${piece.sections.at(-1)?.bg || '#FBF6EC'}"><div class="wrap">${boardChip(piece.board, 'Scrolling story', piece.lookName)}${credit(piece.source)}</div></footer>`;

  const nav = `<nav class="line" aria-label="Sections"><div class="wrap"><div class="track"><b class="fill"></b>${stops.map((s, i) => `<a class="stop" href="#c${i + 1}"><i></i><span>${esc(s.stop)}</span></a>`).join('')}</div></div></nav>`;
  const sw = `<button class="msw" type="button" aria-pressed="true" title="Turn the page's motion on or off">Motion <b>on</b></button>`;

  const css = `
:root{--ink:${ink};--body:#3A4357;--muted:#5D6678;--nav:58px;--display:${piece.typo?.display || "'Source Serif 4',Georgia,serif"};--accent:${piece.typo?.accent || '#D9473B'};--kicker-font:${piece.typo?.kicker || 'Caveat,cursive'};--kicker-size:${piece.typo?.kickerSize || '26px'};--sub-ink:${piece.typo?.subInk || '#1F4FA8'}}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;color:var(--ink);font:18px/1.6 'IBM Plex Sans',system-ui,sans-serif;background:#FBF6EC}
.bgfx{position:fixed;inset:0;z-index:-1;background:#FBF6EC}
.wrap{max-width:1240px;margin:0 auto;padding-left:max(22px,env(safe-area-inset-left,0px));padding-right:max(22px,env(safe-area-inset-right,0px))}
strong{color:var(--ink)}em{font-style:italic}
/* nav */
.line{position:sticky;top:env(safe-area-inset-top,0px);z-index:20;height:var(--nav);background:rgba(255,255,255,.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border-bottom:1px solid rgba(0,0,0,.06)}
.track{position:relative;display:flex;justify-content:space-between;padding:9px 0 0}
.track:before,.fill{content:'';position:absolute;left:30px;right:30px;top:17px;height:5px;border-radius:3px;background:rgba(0,0,0,.1)}
.fill{right:auto;width:0;background:var(--accent);transition:width .2s linear}
.stop{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:3px;text-decoration:none;color:var(--muted);font:600 11.5px/1.15 'IBM Plex Sans',sans-serif;width:120px;text-align:center}
.stop i{width:18px;height:18px;border-radius:50%;background:#fff;border:4px solid rgba(0,0,0,.25);transition:all .3s}
.stop.on i{border-color:var(--accent);background:var(--accent)}.stop.here i{transform:scale(1.3);box-shadow:0 0 0 5px rgba(0,0,0,.08)}.stop.here{color:var(--ink)}
/* hero */
.hero{min-height:calc(100vh - var(--nav));display:flex;align-items:center;padding:40px 0}
.hero-grid{display:grid;grid-template-columns:.9fr 1.1fr;gap:34px;align-items:center;width:100%}
.kicker{font:700 var(--kicker-size)/1 var(--kicker-font);color:var(--accent);margin:0 0 12px}
h1{font:700 clamp(46px,6.4vw,92px)/.98 var(--display);margin:0 0 10px;letter-spacing:-.015em}
.sub{font:600 clamp(20px,2vw,26px)/1.25 var(--display);color:var(--sub-ink);margin:0 0 18px}
.lede{font-size:20px;color:var(--body);margin:0 0 20px;max-width:34em}
.cue{font:700 24px Caveat,cursive;color:var(--muted)}
.mx{transform:translateX(calc((var(--mx,.5) - .5)*var(--d,40)*1px));transition:transform .5s cubic-bezier(.2,.8,.3,1)}
.hero.dark h1{color:#F4EFE4}.hero.dark .lede{color:rgba(244,239,228,.82)}.hero.dark .lede strong{color:#fff}.hero.dark .cue{color:rgba(244,239,228,.6)}
.hero-scene>svg{width:100%;height:auto;display:block}
/* steps (pinned scene) */
.sec{position:relative;background:var(--bg)}.js .sec{background:none}
.steps-sec{padding:70px 0 0}
.steps-head{display:flex;align-items:baseline;gap:16px;max-width:880px}
.num{font:700 76px/0.8 var(--num-font,Caveat,cursive);color:var(--num-ink,var(--accent))}
h2{font:700 clamp(30px,3.6vw,50px)/1.08 var(--head-font,'Source Serif 4',Georgia,serif);margin:0;color:var(--head-ink,var(--ink))}
.sec-kicker{font:700 var(--kicker-size)/1 var(--kicker-font);color:var(--num-ink,#D9473B);margin:0 0 8px}
.dark .tl-intro,.dark .tl-out{color:rgba(255,255,255,.86)}
.steps-grid{display:grid;grid-template-columns:.78fr 1.22fr;gap:40px;margin-top:8px}
.flip .steps-grid{grid-template-columns:1.22fr .78fr}.flip .steps{order:2}
.steps{padding:24vh 0 30vh}
.step{min-height:88vh;display:flex;align-items:center}
.card{background:var(--card-bg,rgba(255,255,255,.78));border:var(--card-border,0);border-radius:var(--card-radius,18px);padding:22px 26px;box-shadow:0 14px 34px -22px rgba(30,36,51,.45);font-family:var(--card-font,inherit);font-size:var(--card-size,19px);color:var(--card-ink,var(--body));transition:opacity .4s,transform .4s}
.card strong{color:var(--strong-ink,var(--ink))}
.card p{margin:0 0 12px}.card p:last-child{margin:0}
.card ul,.card ol{margin:8px 0 0;padding-left:22px}.card li{margin:0 0 8px}
.card .say{font:700 28px/1.12 Caveat,cursive;color:var(--ink);display:block;margin-top:6px}
.motion-on .step:not(.cur) .card{opacity:.35;transform:scale(.97)}
.stage{position:sticky;top:calc(var(--nav) + env(safe-area-inset-top,0px));height:calc(100vh - var(--nav));display:flex;align-items:center}
.stage .scene{width:100%}.stage .scene>svg{width:100%;height:auto;max-height:calc(100vh - var(--nav) - 30px);display:block}
.zoom{display:none}
/* wide screens: the section's heading stays pinned above its pinned picture (the picture stopped where the title had scrolled away). --sh is the heading's height, measured by the script */
@media (min-width:861px){.js .steps-sec .steps-head{position:sticky;top:calc(var(--nav) + env(safe-area-inset-top,0px));z-index:3;max-width:none;padding:14px 0 10px;background:var(--page,var(--bg))}
.js .steps-sec .steps-head:after{content:'';position:absolute;left:0;right:0;top:100%;height:28px;background:linear-gradient(var(--page,var(--bg)),transparent);pointer-events:none}
.js .steps-sec .stage{top:calc(var(--nav) + var(--sh,110px) + env(safe-area-inset-top,0px));height:calc(100vh - var(--nav) - var(--sh,110px))}
.js .steps-sec .stage .scene>svg{max-height:calc(100vh - var(--nav) - var(--sh,110px) - 24px)}}
/* phones: the camera (script) frames the part of the picture each step is about, in a full-width stage */
@media (max-width:860px){.js .steps-sec.cam .stage{margin-left:calc(50% - 50vw);margin-right:calc(50% - 50vw);padding:4px 0 40px}
.js .steps-sec.cam .stage .zoom{bottom:4px;padding:7px 12px}
.js .steps-sec.cam .stage .scene>svg{width:100vw;height:46vh;height:46svh;max-height:none}}
@media (max-width:860px){.js .stage .zoom{display:block;position:absolute;right:10px;bottom:4px;z-index:3;font:600 13px/1 system-ui,sans-serif;background:rgba(20,24,33,.82);color:#fff;border:0;border-radius:99px;padding:9px 13px}}
.zoomer{position:fixed;inset:0;z-index:60;background:rgba(12,14,20,.92);display:flex;flex-direction:column}
.zoomer .zbar{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;color:#fff;font:600 14px system-ui,sans-serif}
.zoomer .zbar button{font:600 14px system-ui,sans-serif;background:#fff;color:#111;border:0;border-radius:99px;padding:8px 14px}
.zoomer .zpan{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;display:flex;align-items:center}
.zoomer .zpan .scene{width:230vw;flex:none;padding:0 12px;background:var(--page,#fff)}.zoomer .zpan svg{width:100%;height:auto;display:block}
/* timeline (horizontal inside vertical) */
.tl-stage{position:relative;display:flex;flex-direction:column;padding:26px 0 30px}
.motion-on .tl-sec{height:340vh}
.motion-on .tl-stage{position:sticky;top:calc(var(--nav) + env(safe-area-inset-top,0px));height:calc(100vh - var(--nav));overflow:hidden;padding-bottom:0}
.tl-top{display:grid;grid-template-columns:1fr auto;gap:8px 30px;align-items:end;width:100%}
.tl-top .steps-head{grid-column:1/-1}
.tl-intro{color:var(--body);max-width:40em}.tl-intro p{margin:6px 0 0}
.tl-count{text-align:center;background:#fff;border-radius:16px;padding:8px 18px;box-shadow:0 12px 30px -20px rgba(30,36,51,.5)}
.tl-count b{display:block;font:700 56px/1 'Source Serif 4',serif;color:#D9473B}.tl-count span{font:600 12px 'IBM Plex Mono',monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.tl-view{position:relative;height:62vh;overflow-x:auto}
.motion-on .tl-view{flex:1;min-height:0;height:auto;overflow:visible}
.tl-track{position:absolute;left:0;top:0;height:100%;will-change:transform}
.tl-track>svg{height:100%;width:auto;display:block}
.tl-out{padding-bottom:18px;color:var(--body)}.tl-out p{margin:0}
/* compare */
.cmp-sec{padding:90px 0 60px}
.cmp-intro{color:var(--body);max-width:40em}
.cmp{position:relative;margin:26px 0 30px;border-radius:22px;overflow:hidden;cursor:ew-resize;touch-action:pan-y;user-select:none;-webkit-user-select:none;background:#fff;box-shadow:0 24px 50px -28px rgba(30,36,51,.5);outline:none}
.cmp:focus-visible{box-shadow:0 0 0 4px #2F6FDE}
.cmp .scene>svg{display:block;width:100%;height:auto}
.cmp-l{background:#EAF1FF}.cmp-r{position:absolute;inset:0;background:#FFE7E1;clip-path:inset(0 0 0 var(--cut))}
.cmp-bar{position:absolute;top:0;bottom:0;left:var(--cut);width:4px;margin-left:-2px;background:#1E2433}
.cmp-bar i{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:46px;height:46px;border-radius:50%;background:#1E2433;color:#fff;font:700 20px/46px system-ui;text-align:center;font-style:normal}
.cmp-tag{position:absolute;top:14px;font:700 13px 'IBM Plex Mono',monospace;letter-spacing:.06em;text-transform:uppercase;padding:7px 12px;border-radius:99px;color:#fff}
.cmp-tag{white-space:nowrap}.cmp-tag.l{right:calc(100% - var(--cut) + 12px);background:#1F4FA8}.cmp-tag.r{left:calc(var(--cut) + 12px);background:#A8302A}
.cmp-hint{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);background:rgba(30,36,51,.82);color:#fff;font:600 13px/1 system-ui,sans-serif;padding:8px 13px;border-radius:99px;pointer-events:none;transition:opacity .4s}
.cmp.used .cmp-hint{opacity:0}
.tbl-wrap{overflow-x:auto}
.tbl{width:100%;border-collapse:separate;border-spacing:0 8px;font-size:17px}
.tbl th,.tbl td{text-align:left;padding:12px 16px;vertical-align:top}
.tbl thead th{font:700 13px 'IBM Plex Mono',monospace;letter-spacing:.05em;text-transform:uppercase;color:#fff}
.tbl thead th.c0{background:#1F4FA8;border-radius:12px 12px 0 0}.tbl thead th.c1{background:#A8302A;border-radius:12px 12px 0 0}
.tbl tbody th{font-weight:600;color:var(--muted);width:22%}
.tbl td.c0{background:#EAF1FF}.tbl td.c1{background:#FFE7E1}
/* finale */
.fin-sec{padding:60px 0 22vh;min-height:calc(100vh - var(--nav));box-sizing:border-box}
.fin-scene>svg{width:100%;height:auto;display:block;max-height:70vh}
.fin-text{max-width:820px;margin:10px auto 0;text-align:center}
.lit{font:600 clamp(24px,2.6vw,34px)/1.35 var(--display);color:var(--ink)}
.motion-on .lit span{opacity:clamp(.16,calc((var(--p)*1.15 - var(--i))*7 + .16),1);transition:opacity .2s}
.fin-after{color:var(--muted)}
.fin-pre{text-align:left;background:#24292F;color:#E6EDF3;font:500 15px/1.7 'JetBrains Mono','IBM Plex Mono',monospace;padding:16px 20px;border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere;margin:6px 0 18px}
footer{padding:30px 0 60px;color:var(--muted);font-size:14px}footer p{margin:10px 0 0}
/* moving words */
.words .w{display:inline-block;transition:opacity .55s ease,transform .6s cubic-bezier(.2,1.5,.4,1);transition-delay:calc(var(--i)*35ms)}
.motion-on .words:not(.seen) .w{opacity:0;transform:translateY(.45em) rotate(-3deg)}
/* motion switch */
.msw{position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:max(14px,env(safe-area-inset-bottom,0px));z-index:30;border:0;border-radius:99px;padding:9px 14px;background:rgba(30,36,51,.86);color:#fff;font:600 13px system-ui,sans-serif;cursor:pointer}
.msw b{color:#8FE3A8}.still .msw b{color:#FFB4A8}
.board-chip{display:inline-block;font:600 12px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.04em;padding:6px 10px;border-radius:99px;background:rgba(0,0,0,.06);color:inherit}
${sceneCss}
${piece.extraCss || ''}
@media (max-width:860px){
  :root{--nav:46px}
  .stop span{display:none}.stop{width:auto}.track{padding-top:12px}.track:before,.fill{top:19px;left:10px;right:10px}
  .hero{min-height:0;padding-top:24px}.hero-grid{grid-template-columns:1fr}
  .steps-grid,.flip .steps-grid{grid-template-columns:1fr;gap:0}.stage .scene>svg{max-height:48vh}.stage{order:-1;height:auto;top:var(--nav);z-index:2;padding:6px 0;background:inherit}
  .steps-sec .stage{background:var(--page,var(--bg));padding-bottom:40px}.steps-sec .stage:after{content:'';position:absolute;left:0;right:0;top:100%;height:44px;background:linear-gradient(var(--page,var(--bg)),transparent);pointer-events:none}.stage .scene>svg{max-height:42vh}
  .tl-top{grid-template-columns:1fr;gap:6px}.tl-intro{font-size:15px;line-height:1.5}.tl-count{display:flex;align-items:baseline;gap:8px;padding:4px 12px;justify-self:start}.tl-count b{font-size:28px}
  .tl-stage{padding-top:14px}.num{font-size:56px}
  .steps{padding:6vh 0 20vh}.step{min-height:70vh;align-items:center}.card{font-size:min(var(--card-size,17px),18px);background:var(--card-bg,rgba(255,255,255,.93))}
  .cmp-tag{font-size:10px;padding:5px 8px;top:8px}.cmp-hint{font-size:11px;white-space:nowrap;bottom:8px}
  .tbl{font-size:15px}.tbl tbody th{width:28%}
}`;

  const js = `(function(){
var root=document.documentElement,M=${m},still=M<=2,BL=${piece.bleed ?? 0.28};
root.classList.add('js');
var bgfx=document.createElement('div');bgfx.className='bgfx';document.body.prepend(bgfx);
var secs=[].slice.call(document.querySelectorAll('.sec'));
function hex(h){var n=parseInt(h.slice(1),16);return[n>>16,(n>>8)&255,n&255]}
var cols=secs.map(function(s){return hex(s.getAttribute('data-bg')||'#FBF6EC')});
var scenes=[].slice.call(document.querySelectorAll('.scene')).map(function(el){return{el:el,mode:el.getAttribute('data-mode'),cur:el.getAttribute('data-mode')==='fixed'?null:0,tgt:0,
  counts:[].slice.call(el.querySelectorAll('[data-count]')).concat(el.closest('.tl-sec')?[].slice.call(el.closest('.tl-sec').querySelectorAll('.tl-count [data-count]')):[])}});
var stops=[].slice.call(document.querySelectorAll('.stop')),fill=document.querySelector('.fill'),track=document.querySelector('.track');
var chapters=[].slice.call(document.querySelectorAll('[data-stop]'));
function clamp(v){return v<0?0:v>1?1:v}
function setStill(on){still=on;root.classList.toggle('still',on);root.classList.toggle('motion-on',!on);
  var b=document.querySelector('.msw');b.setAttribute('aria-pressed',String(!on));b.innerHTML='Motion <b>'+(on?'off':'on')+'</b>';
  scenes.forEach(function(s){if(s.mode!=='fixed'){s.cur=on?1:s.cur;apply(s,on?1:s.cur)}});
  document.querySelectorAll('.tl-track').forEach(function(t){t.style.transform=''});
  document.querySelectorAll('.words').forEach(function(w){if(on)w.classList.add('seen')});
  document.querySelectorAll('svg').forEach(function(v){if(v.pauseAnimations&&!v.ownerSVGElement){if(on)v.pauseAnimations();else v.unpauseAnimations()}});tick()}
var phoneQ=window.matchMedia('(max-width:860px)'),CAM=${piece.phoneCamera === false ? 'false' : 'true'};
// where a step card counts as "centred": mid-screen on wide screens; on phones, the middle of the space under the pinned picture
function refY(stg){if(!phoneQ.matches||!stg)return innerHeight*.5;var t=parseFloat(getComputedStyle(stg).top)||0;return Math.max(innerHeight*.5,(t+stg.offsetHeight+innerHeight)/2)}
function target(s){var vh=innerHeight,r;
  if(s.mode==='steps'){var sq=s.el.closest('.steps-sec'),st=sq.querySelectorAll('.step'),a=st[0].getBoundingClientRect(),z=st[st.length-1].getBoundingClientRect();return clamp((refY(sq.querySelector('.stage'))-a.top)/(z.bottom-a.top))}
  if(s.mode==='track'){r=s.el.closest('.tl-sec').getBoundingClientRect();return clamp(-r.top/(r.height-vh))}
  if(s.mode==='pass'){r=s.el.getBoundingClientRect();if(s.el.getAttribute('data-pass')==='lit')return innerHeight+scrollY>=document.documentElement.scrollHeight-4?1:clamp((vh*.92-r.top)/(vh*.42));return clamp((vh*.95-r.top)/(vh*.62))}
  return null}
function apply(s,p){s.el.style.setProperty('--p',p.toFixed(4));
  s.counts.forEach(function(c){var d=c.getAttribute('data-count').split(',').map(Number),t=clamp((p-d[2])/(d[3]-d[2]));c.textContent=(c.getAttribute('data-prefix')||'')+Math.floor(d[0]+(d[1]-d[0])*t+1e-6)+(c.getAttribute('data-suffix')||'')});
  if(s.mode==='track'&&!still){var v=s.el.parentNode,room=Math.max(0,s.el.scrollWidth-v.clientWidth),hd=s.el.getAttribute('data-head'),x;
    // keep the head of the line a little past the middle of the screen; without a head, slide evenly
    if(hd){hd=hd.split(',').map(Number);var k=s.el.scrollWidth/hd[4],head=hd[0]+(hd[1]-hd[0])*clamp((p-hd[2])/(hd[3]-hd[2]));x=Math.min(room,Math.max(0,head*k-v.clientWidth*.58))}else x=p*room;
    s.el.style.transform='translateX('+(-x).toFixed(1)+'px)'}}
// phones: a camera on each pinned picture. For step k it frames what moves in that step (the .k/.dw parts whose
// motion falls in the step, measured at the step's own moment), or the piece's focus[k] box ([x,y,w,h] in the
// picture's units, or 'all'); padded, at most 2.2× closer than the whole picture, and the whole picture when the part
// is nearly as wide anyway. A section with no step worth framing keeps the plain layout. Off: piece.phoneCamera
// = false, or camera: false on a section.
var cams=[],camW=0;
function camFrame(b,v,asp){var pad=Math.max(b[2],b[3])*.1+v[2]*.03,x=b[0]-pad,y=b[1]-pad,w=b[2]+2*pad,h=b[3]+2*pad;
  x=Math.max(v[0],x);y=Math.max(v[1],y);w=Math.min(w,v[0]+v[2]-x);h=Math.min(h,v[1]+v[3]-y);
  var mw=v[2]/2.2;if(w<mw){x-=(mw-w)/2;w=mw}
  if(w/h<asp){var nw=h*asp;x-=(nw-w)/2;w=nw}else{var nh=w/asp;y-=(nh-h)/2;h=nh}
  if(w>=v[2]*.8)return null;
  x=Math.max(v[0],Math.min(x,v[0]+v[2]-w));y=h>=v[3]?v[1]+(v[3]-h)/2:Math.max(v[1],Math.min(y,v[1]+v[3]-h));return[x,y,w,h]}
function camInit(){cams.forEach(function(c){cancelAnimationFrame(c.af)});cams=[];camW=innerWidth;
  document.querySelectorAll('.steps-sec').forEach(function(sec){var stg=sec.querySelector('.stage'),sc=stg&&stg.querySelector('.scene'),sv=sc&&sc.querySelector('svg');
    if(!sv||!sv.getAttribute('viewBox'))return;if(!sv.dataset.vb0)sv.dataset.vb0=sv.getAttribute('viewBox');
    sv.setAttribute('viewBox',sv.dataset.vb0);sec.classList.remove('cam');
    if(!CAM||stg.dataset.cam==='0'||!phoneQ.matches)return;
    var v=sv.dataset.vb0.split(/[\\s,]+/).map(Number),n=sec.querySelectorAll('.step').length,fx=null;try{fx=JSON.parse(stg.dataset.focus||'null')}catch(e){}
    sec.classList.add('cam');var R=sv.getBoundingClientRect(),W=R.width,H=R.height;if(!W||!H){sec.classList.remove('cam');return}
    var s=Math.min(W/v[2],H/v[3]),ox=(W-v[2]*s)/2,oy=(H-v[3]*s)/2,p0=sc.style.getPropertyValue('--p'),els=[].slice.call(sv.querySelectorAll('.k,.dw')),boxes=[],any=false;
    for(var k=0;k<n;k++){var b=null;
      if(fx&&fx[k]!=null){b=fx[k]==='all'?null:fx[k]}
      else{sc.style.setProperty('--p',((k+.5)/n).toFixed(4));var lo=k/n,hi=(k+1)/n,u=null;
        els.forEach(function(e){var a=e.getAttribute('style')||'',ta=parseFloat((a.match(/--a:\\s*([\\d.]+)/)||[])[1]),tb=parseFloat((a.match(/--b:\\s*([\\d.]+)/)||[])[1]);if(!(ta<hi&&tb>lo))return;
          var q=e.getBoundingClientRect();if(!q.width&&!q.height)return;
          var x0=Math.max(v[0],v[0]+(q.left-R.left-ox)/s),y0=Math.max(v[1],v[1]+(q.top-R.top-oy)/s),x1=Math.min(v[0]+v[2],v[0]+(q.right-R.left-ox)/s),y1=Math.min(v[1]+v[3],v[1]+(q.bottom-R.top-oy)/s);
          if(x1<=x0||y1<=y0||(x1-x0)*(y1-y0)>.6*v[2]*v[3])return;
          u=u?[Math.min(u[0],x0),Math.min(u[1],y0),Math.max(u[2],x1),Math.max(u[3],y1)]:[x0,y0,x1,y1]});
        if(u)b=[u[0],u[1],u[2]-u[0],u[3]-u[1]]}
      var f=b?camFrame(b,v,W/H):null;boxes.push(f);if(f)any=true}
    if(p0)sc.style.setProperty('--p',p0);else sc.style.removeProperty('--p');
    if(!any){sec.classList.remove('cam');return}
    cams.push({sec:sec,sv:sv,v:v,boxes:boxes,cur:-1,vb:v.slice(),af:0})});tick()}
function camSet(c,b){c.vb=b;c.sv.setAttribute('viewBox',b.map(function(x){return +x.toFixed(1)}).join(' '))}
function camGo(c,k){if(k===c.cur)return;var first=c.cur<0;c.cur=k;var to=c.boxes[k]||c.v,from=c.vb.slice();cancelAnimationFrame(c.af);
  if(first||still){camSet(c,to);return}var t0=performance.now();
  (function st(now){var t=Math.min(1,(now-t0)/520),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;camSet(c,from.map(function(a,i){return a+(to[i]-a)*e}));if(t<1)c.af=requestAnimationFrame(st)})(t0)}
var raf=0;
function frame(){raf=0;var moving=false;
  scenes.forEach(function(s){if(s.mode==='fixed')return;var t=still?1:target(s);if(t===null)return;
    if(s.cur===null)s.cur=t;var d=t-s.cur;if(Math.abs(d)>.0008){s.cur+=d*.16;moving=true}else s.cur=t;apply(s,s.cur)});
  // page colour: mix the colours of the section at the middle of the screen and the next one
  var mid=innerHeight*.5,i=0;for(var k=0;k<secs.length;k++){if(secs[k].getBoundingClientRect().top<=mid)i=k}
  var r=secs[i].getBoundingClientRect(),f=clamp((mid-r.top)/Math.max(1,r.height)),w=clamp((f-(1-BL))/BL),c=cols[i],n=cols[Math.min(i+1,cols.length-1)];
  var pc='rgb('+[0,1,2].map(function(j){return Math.round(c[j]+(n[j]-c[j])*w)}).join(',')+')';bgfx.style.background=pc;root.style.setProperty('--page',pc);
  // narrow layout: cards fade out before they slide under the pinned picture
  document.querySelectorAll('.steps-sec').forEach(function(sec){var st=sec.querySelector('.stage'),sr=st.getBoundingClientRect(),narrow=window.matchMedia('(max-width:860px)').matches;
    sec.querySelectorAll('.card').forEach(function(cd){if(!narrow||still){cd.style.opacity='';return}var b=cd.getBoundingClientRect().bottom;cd.style.opacity=Math.max(0,Math.min(1,(b-sr.bottom-40)/160)).toFixed(2)})});
  // the line
  var h=-1;chapters.forEach(function(c,j){if(c.getBoundingClientRect().top<innerHeight*.55)h=j});
  stops.forEach(function(s,j){s.classList.toggle('on',j<=h);s.classList.toggle('here',j===h)});
  if(h<0)fill.style.width='0';else{var a=stops[h].getBoundingClientRect(),tr=track.getBoundingClientRect();fill.style.width=(a.left+a.width/2-tr.left-30)+'px'}
  // which step card is current
  document.querySelectorAll('.steps').forEach(function(ss){var sq=ss.closest('.steps-sec'),ry=refY(sq&&sq.querySelector('.stage')),cs=ss.querySelectorAll('.step'),best=-1,bd=1e9;cs.forEach(function(c,j){var q=c.getBoundingClientRect(),dd=Math.abs(q.top+q.height/2-ry);if(dd<bd){bd=dd;best=j}});cs.forEach(function(c,j){c.classList.toggle('cur',j===best)});
    cams.forEach(function(c){if(c.sec===sq)camGo(c,best)})});
  if(moving)tick()}
function tick(){if(!raf)raf=requestAnimationFrame(frame)}
addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);
// ambient loops and moving words play only in view
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.target.classList.contains('words')){if(e.isIntersecting)e.target.classList.add('seen');return}e.target.classList.toggle('play',e.isIntersecting&&M>=5)})},{threshold:.15});
  scenes.forEach(function(s){io.observe(s.el)});document.querySelectorAll('.words').forEach(function(w){io.observe(w)})}
else{scenes.forEach(function(s){s.el.classList.add('play')});document.querySelectorAll('.words').forEach(function(w){w.classList.add('seen')})}
// compare: the pointer's x sets the cut; drag on a phone; arrow keys too; one sweep when it first comes into view
document.querySelectorAll('.cmp').forEach(function(el){var used=false;
  function cut(v){el.style.setProperty('--cut',v.toFixed(1)+'%');el.setAttribute('aria-valuenow',Math.round(v));el.setAttribute('aria-valuetext',v<35?'Mostly the left':v>65?'Mostly the right':'Half and half')}
  function set(x){var r=el.getBoundingClientRect();cut(clamp((x-r.left)/r.width)*100)}
  el.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'||e.buttons){used=true;el.classList.add('used');set(e.clientX)}});
  el.addEventListener('pointerdown',function(e){used=true;el.classList.add('used');set(e.clientX)});
  el.addEventListener('keydown',function(e){var v=parseFloat(el.style.getPropertyValue('--cut'))||50;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();used=true;el.classList.add('used');cut(Math.max(0,Math.min(100,v+(e.key==='ArrowRight'?5:-5))))}});
  if('IntersectionObserver' in window){var o2=new IntersectionObserver(function(es){if(!es[0].isIntersecting||used||still)return;o2.disconnect();var t0=performance.now();
    (function sweep(now){if(used)return;var t=(now-t0)/2600;if(t>1){el.style.setProperty('--cut','50%');return}el.style.setProperty('--cut',(50+32*Math.sin(t*Math.PI*2)).toFixed(1)+'%');requestAnimationFrame(sweep)})(t0)},{threshold:.6});o2.observe(el)}});
document.querySelectorAll('[data-mouse]').forEach(function(el){function mx(x){var r=el.getBoundingClientRect();el.style.setProperty('--mx',clamp((x-r.left)/r.width).toFixed(3))}
  el.addEventListener('pointermove',function(e){if(!still&&(e.pointerType==='mouse'||e.buttons))mx(e.clientX)});el.addEventListener('pointerleave',function(){el.style.setProperty('--mx','.5')})});
document.querySelector('.msw').addEventListener('click',function(){setStill(!still)});
// phones: enlarge a pinned picture to pan around it (a copy at its current frame)
function shH(){document.querySelectorAll('.steps-sec').forEach(function(sec){var h=sec.querySelector('.steps-head');if(h)sec.style.setProperty('--sh',h.offsetHeight+'px')})}shH();addEventListener('resize',shH);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(shH);
document.querySelectorAll('.stage .zoom').forEach(function(b){b.addEventListener('click',function(){var sc=b.parentNode.querySelector('.scene'),z=document.createElement('div');z.className='zoomer';z.setAttribute('role','dialog');z.setAttribute('aria-label','The picture, enlarged');
  z.innerHTML='<div class="zbar"><span>Drag to look around</span><button type="button">Close</button></div><div class="zpan"></div>';var c=sc.cloneNode(true),cv=c.querySelector('svg');if(cv&&cv.dataset.vb0)cv.setAttribute('viewBox',cv.dataset.vb0);c.style.setProperty('--p',getComputedStyle(sc).getPropertyValue('--p')||'1');c.classList.add('play');z.querySelector('.zpan').appendChild(c);document.body.appendChild(z);
  var pan=z.querySelector('.zpan');pan.scrollLeft=(pan.scrollWidth-pan.clientWidth)/2;var x=z.querySelector('button');x.focus();x.addEventListener('click',function(){z.remove();b.focus()});z.addEventListener('keydown',function(e){if(e.key==='Escape'){z.remove();b.focus()}})})});
setStill(still);camInit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(camInit);
addEventListener('resize',function(){if(innerWidth!==camW)camInit()});tick();
})();${piece.extraJs || ''}`;

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(piece.title)}</title><meta name="claude:viewport-fit-sides" content="cover"><link rel="stylesheet" href="${fontsUrl}"><style>${css}</style></head>
<body>${nav}${body}${sw}<script>${js}</script></body></html>`;
  // sources: fx('phrase', 'id') / fxn(...) from kit/sources.js; a no-op when the piece marks no facts
  return addSources(html, loadSources(piece.text || piece.id), { ink: 'var(--ink)', accent: 'var(--accent)' });
}
const n2 = (v) => +v.toFixed(3);
