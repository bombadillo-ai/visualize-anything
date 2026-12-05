// Scenes: pictures that move with the reader's scroll. A scene is an inline SVG whose parts are tied to a progress
// value --p (0 → 1) that the page sets as the reader scrolls (library/shells/story.js). With no script, --p is 1,
// so every scene rests on its finished frame ("complete at rest").
//
//   mv(inner, a, b, from, to, opts)  move/turn/scale/fade a group as p goes from a to b (eased)
//   drawOn(inner, a, b)              the outlines in inner draw themselves as p goes from a to b
//   loop(inner, kind, opts)          an ambient loop that plays while the scene is in view (bob, sway, rock, pulse, drift)
//   count(x, y, from, to, a, b, o)   a number that counts up with p (SVG text)
//   svg(w, h, inner, label)          the scene's own <svg>, transparent, so it sits on the page colour

const ID = { x: 0, y: 0, r: 0, s: 1, sx: 1, o: 1 };   // sx: an extra horizontal scale (a door swinging open)
const n = (v) => +(+v).toFixed(3);

export function mv(inner, a, b, from = {}, to = {}, o = {}) {
  const F = { ...ID, ...from }, T = { ...ID, ...to };
  let st = `--a:${n(a)};--b:${n(b)}`;
  for (const k of ['x', 'y', 'r', 's', 'sx', 'o']) st += `;--${k}0:${n(F[k])};--${k}1:${n(T[k])}`;
  if (Array.isArray(o.origin)) st += `;transform-box:view-box;transform-origin:${n(o.origin[0])}px ${n(o.origin[1])}px`;
  else st += `;transform-origin:${o.origin || '50% 50%'}`;
  return `<g class="k${o.cls ? ' ' + o.cls : ''}" style="${st}">${inner}</g>`;
}
// Shorthands: appear (fade + rise), pop (scale from nothing), enter from an offset.
export const appear = (inner, a, b, dy = 30) => mv(inner, a, b, { y: dy, o: 0 });
export const pop = (inner, a, b, origin = '50% 100%') => mv(inner, a, b, { s: 0.2, o: 0 }, {}, { origin });
export const enter = (inner, a, b, dx, dy = 0) => mv(inner, a, b, { x: dx, y: dy, o: 0 });
export const fadeOut = (inner, a, b) => mv(inner, a, b, {}, { o: 0 });

export function drawOn(inner, a, b) {
  // dashed or dotted lines keep their pattern (they appear rather than draw on)
  const lines = inner.replace(/<path (?=[^>]*fill="none")(?![^>]*stroke-dasharray)/g, '<path pathLength="1" ');
  return `<g class="dw" style="--a:${n(a)};--b:${n(b)}">${lines}</g>`;
}
// kind: 'bob' | 'sway' | 'rock' | 'pulse' | 'drift' | 'shake'. opts.origin like mv; opts.delay in seconds; opts.dur.
export function loop(inner, kind, o = {}) {
  let st = '';
  if (Array.isArray(o.origin)) st += `transform-box:view-box;transform-origin:${n(o.origin[0])}px ${n(o.origin[1])}px;`;
  else if (o.origin) st += `transform-origin:${o.origin};`;
  if (o.delay) st += `animation-delay:${o.delay}s;`;
  if (o.dur) st += `animation-duration:${o.dur}s;`;
  return `<g class="lp ${kind}"${st ? ` style="${st}"` : ''}>${inner}</g>`;
}
export function count(x, y, from, to, a, b, o = {}) {
  const { size = 60, c = '#1E2433', font = "'Source Serif 4', Georgia, serif", weight = 700, anchor = 'middle', suffix = '', prefix = '' } = o;
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${c}" text-anchor="${anchor}" data-count="${from},${to},${a},${b}" data-prefix="${prefix}" data-suffix="${suffix}">${prefix}${to}${suffix}</text>`;
}
export const svg = (w, h, inner, label = '') =>
  `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img"${label ? ` aria-label="${label.replace(/"/g, '&quot;')}"` : ''} preserveAspectRatio="xMidYMid meet">${inner}</svg>`;

// The CSS every story page carries for scenes.
export const sceneCss = `
.scene{--p:1}
.k,.dw{--t:clamp(0,(var(--p) - var(--a))/(var(--b) - var(--a)),1);--e:calc(var(--t)*var(--t)*(3 - 2*var(--t)))}
.k{transform:translate(calc((var(--x0) + (var(--x1) - var(--x0))*var(--e))*1px),calc((var(--y0) + (var(--y1) - var(--y0))*var(--e))*1px)) rotate(calc((var(--r0) + (var(--r1) - var(--r0))*var(--e))*1deg)) scale(calc((var(--s0) + (var(--s1) - var(--s0))*var(--e))*(var(--sx0) + (var(--sx1) - var(--sx0))*var(--e))),calc(var(--s0) + (var(--s1) - var(--s0))*var(--e)));
  opacity:calc(var(--o0) + (var(--o1) - var(--o0))*var(--e));transform-box:fill-box}
.k[style*="view-box"]{transform-box:view-box}
.dw path[pathLength]{stroke-dasharray:1 1;stroke-dashoffset:calc(1 - var(--e))}
.dw{opacity:min(1,calc(var(--t)*40))}
.lp{transform-box:fill-box;transform-origin:50% 100%}
.lp[style*="view-box"]{transform-box:view-box}
.motion-on .play .lp.bob{animation:bob 2.6s ease-in-out infinite}
.motion-on .play .lp.sway{animation:sway 3.4s ease-in-out infinite}
.motion-on .play .lp.rock{animation:rock 4.8s ease-in-out infinite}
.motion-on .play .lp.pulse{animation:pulse 2.2s ease-in-out infinite}
.motion-on .play .lp.drift{animation:drift 9s ease-in-out infinite}
.motion-on .play .lp.shake{animation:shake 1.6s ease-in-out infinite}
.motion-on .play .lp.fall{animation:fall 4s linear infinite}
.motion-on .play .lp.blink{animation:blink 1.1s steps(1) infinite}
.motion-on .play .lp.ripple{animation:ripple 2.4s ease-out infinite}
@keyframes bob{50%{transform:translateY(-9px)}}
@keyframes sway{25%{transform:rotate(-3deg)}75%{transform:rotate(3deg)}}
@keyframes rock{25%{transform:rotate(-1.6deg)}75%{transform:rotate(1.6deg)}}
@keyframes pulse{50%{transform:scale(1.06)}}
@keyframes drift{50%{transform:translateX(40px)}}
@keyframes fall{0%{transform:translateY(-60px);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateY(140px);opacity:0}}
@keyframes blink{50%{opacity:0}}
@keyframes ripple{0%{transform:scale(.4);opacity:.9}100%{transform:scale(2.6);opacity:0}}
@keyframes shake{0%,60%,100%{transform:rotate(0)}70%{transform:rotate(-5deg)}80%{transform:rotate(5deg)}90%{transform:rotate(-3deg)}}
`;
