// Plate: a naturalist's field-guide look: hand-coloured watercolour washes under fine ink outlines, specimen labels, plate
// numbers, a little paper grain. All functions return SVG strings.
//   wcDefs(id, seed)      a watercolour filter (put once per svg); wash(d, colour, op, id) uses it
//   inkl(pts, seed)       a fine, slightly wobbly ink line through points; inkd(d) an ink line from path data
//   tag(x, y, lines)      a specimen label card; plateNo(x, y, n) a plate number; sc(x, y, t) small capitals
import { wobble, rng } from './hand.js';
import { uid } from './media.js';

export const WC = { ink: '#23302A', sepia: '#5A4630', sap: '#6E8B3D', olive: '#9AA866', moss: '#4F6B3A', slate: '#5B7A99', indigo: '#2F3E5C', ochre: '#C99A3B', vermilion: '#C2452D', umber: '#7A5232', rose: '#B85C6E', sky: '#9DB8CC', cream: '#F4EFE2', bone: '#E9E2CF', gold: '#C7A24A' };
export const SERIF = "'Cormorant Garamond', 'EB Garamond', Georgia, serif";
export const SC = "'Cormorant SC', 'Cormorant Garamond', Georgia, serif";
const f = (v) => +(+v).toFixed(1);

export function wcDefs(id, seed = 4, scale = 9) {
  return `<defs><filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="0.7"/></filter></defs>`;
}
// a watercolour wash: a soft fill with a darker pooled edge, pushed about by the filter
export const wash = (d, c, op = 0.55, id = null) => `<g${id ? ` filter="url(#${id})"` : ''}><path d="${d}" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-opacity="${Math.min(1, op + 0.25)}" stroke-width="2.2" stroke-linejoin="round"/></g>`;
export const inkd = (d, c = WC.ink, sw = 2.2, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
export const inkl = (pts, seed = 1, c = WC.ink, sw = 2.2, amp = 0.9) => inkd(wobble(pts, seed, amp, 30), c, sw);
// a closed shape as points → path data (straight segments)
export const poly = (pts) => 'M ' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ') + ' Z';
export const rectD = (x, y, w, h) => `M ${f(x)} ${f(y)} h ${f(w)} v ${f(h)} h ${f(-w)} Z`;
export const ellD = (cx, cy, rx, ry) => `M ${f(cx - rx)} ${f(cy)} a ${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0 a ${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0 Z`;

export function txt(x, y, t, { size = 26, font = SERIF, fill = WC.ink, weight = 500, anchor = 'middle', italic = false, ls = 0, rot = 0 } = {}) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<text x="${f(x)}" y="${f(y)}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${italic ? ' font-style="italic"' : ''}${ls ? ` letter-spacing="${ls}"` : ''}${rot ? ` transform="rotate(${rot} ${f(x)} ${f(y)})"` : ''}>${String(t).split('\n').map((l, i) => `<tspan x="${f(x)}" dy="${i ? f(size * 1.15) : 0}">${esc(l)}</tspan>`).join('')}</text>`;
}
export const sc = (x, y, t, o = {}) => txt(x, y, String(t).toLowerCase(), { font: SC, size: 22, weight: 600, ls: 1.2, ...o });
export const it = (x, y, t, o = {}) => txt(x, y, t, { italic: true, ...o });
export const plateNo = (x, y, n, o = {}) => sc(x, y, `plate ${n}`, { size: 20, fill: WC.sepia, ...o });

// a specimen label: a card with a thin double rule; first line in small caps, the rest in italic
export function tag(x, y, lines, { w = 300, size = 22, fill = '#FFFDF6', ink = WC.ink, anchor = 'start', rot = 0 } = {}) {
  const lh = size * 1.3, h = lines.length * lh + 26, x0 = anchor === 'middle' ? x - w / 2 : x;
  let s = `<rect x="${f(x0)}" y="${f(y)}" width="${w}" height="${f(h)}" fill="${fill}" stroke="${ink}" stroke-width="1.6"/><rect x="${f(x0 + 5)}" y="${f(y + 5)}" width="${w - 10}" height="${f(h - 10)}" fill="none" stroke="${ink}" stroke-width=".8"/>`;
  lines.forEach((l, i) => { s += i === 0 ? sc(x0 + w / 2, y + 20 + lh * 0.72, l, { size: size * 0.95, fill: ink }) : it(x0 + w / 2, y + 20 + lh * (i + 0.72), l, { size, fill: ink }); });
  return rot ? `<g transform="rotate(${rot} ${f(x0 + w / 2)} ${f(y + h / 2)})">${s}</g>` : s;
}
// a pin through a specimen
export const pin = (x, y, c = WC.vermilion) => `<path d="M ${x} ${y - 40} L ${x} ${y + 18}" stroke="#6B6B6B" stroke-width="2"/><circle cx="${x}" cy="${y - 42}" r="7" fill="${c}" stroke="${WC.ink}" stroke-width="1.2"/>`;
// paper grain over the whole plate
// (kept for later looks; piece 8 found it reads as a grey tile behind the picture, so it returns nothing by default)
export function grain(w, h, op = 0, seed = 5) {
  if (!op) return '';
  const id = uid('pg');
  return `<defs><filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${seed}"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .3  0 0 0 0 .22  0 0 0 -1.6 1"/></filter></defs><rect width="${w}" height="${h}" filter="url(#${id})" opacity="${op}" style="pointer-events:none"/>`;
}
// hatching inside a shape (for the unused zone, shadows): a pattern
export const hatch = (id, c = WC.sepia, gap = 8, ang = 40, sw = 1.3) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><line x1="0" y1="0" x2="0" y2="${gap}" stroke="${c}" stroke-width="${sw}"/></pattern>`;
// scattered points inside an ellipse (for flocks, stipple), deterministic
export function scatter(n, cx, cy, rx, ry, seed = 3) {
  const r = rng(seed), out = [];
  while (out.length < n) { const x = r.next() * 2 - 1, y = r.next() * 2 - 1; if (x * x + y * y <= 1) out.push([cx + x * rx, cy + y * ry]); }
  return out;
}
export { rng };
