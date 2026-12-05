// The picture library's hand: a whiteboard look, ported from an earlier presentation deck's own drawing code:
// a pen line that wobbles a little, ellipses that overshoot their start like a real pen, arrows drawn by hand.
// Every function returns an SVG string. Coordinates are in a 1920×1080 frame. Deterministic: same seed, same stroke.

export const C = {
  board: '#FBFAF6', paper: '#F5F2EA', paper2: '#EDE7DA', card: '#FBF9F4', rule: '#DDD6C8',
  ink: '#17202B', body: '#3F4A57', muted: '#5B6573', dim: '#7A7466', pale: '#B3AB9C', neutral: '#C9BFAE',
  ox: '#8E2C48', blue: '#1F5A85', amber: '#8A5310',
  oxSoft: '#F3DFE5', blueSoft: '#DDE7F0', amberSoft: '#F1E3CC',
  thermal: '#FBF8F1', polaroid: '#FFFEFA',
};
export const FONT = {
  hand: "'Caveat', 'Comic Sans MS', cursive",
  serif: "'Source Serif 4', Georgia, serif",
  sans: "'IBM Plex Sans', Arial, sans-serif",
  mono: "'IBM Plex Mono', 'Courier New', monospace",
};
export const W = 1920, H = 1080;

// Looks: how the pictures are drawn (see the board rules). A look swaps the palette, fonts, line weight and wobble,
// and can add SVG defs, a filter over the drawing and a colour remap for hex literals in tiles.
// The default look is the round-one whiteboard; with it every tile draws byte-identically to round one.
const BASE_C = { ...C }, BASE_FONT = { ...FONT };
export const LOOK = { id: 'whiteboard', line: 1, wobble: 1, defs: '', filter: null, remap: null, vignette: true, texture: '', seedShift: 0 };
const BASE_LOOK = { ...LOOK };
export function setLook(look = null, seedShift = 0) {
  Object.assign(C, BASE_C, look?.palette || {});
  Object.assign(FONT, BASE_FONT, look?.font || {});
  Object.assign(LOOK, BASE_LOOK, look ? { id: look.id, line: look.line ?? 1, wobble: look.wobble ?? 1, defs: look.defs ?? '', filter: look.filter ?? null, remap: look.remap ?? null, vignette: look.vignette ?? true, texture: look.texture ?? '' } : {});
  LOOK.seedShift = seedShift;
}

// Seeded random numbers (mulberry32). rng(seed).uniform(a, b) mirrors Python's random.Random(seed).uniform.
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  const next = () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { next, uniform: (a, b) => a + (b - a) * next() };
}

const f1 = (n) => n.toFixed(1);
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// A smooth path through points (Catmull-Rom → cubic Bézier).
export function catmull(pts, closed = false) {
  const n = pts.length;
  const P = closed ? [pts[n - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[n - 1]];
  let d = `M ${f1(P[1][0])} ${f1(P[1][1])}`;
  for (let i = 1; i < (closed ? n + 1 : n); i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d + (closed ? ' Z' : '');
}

// A hand-drawn stroke through pts: subdivide, jitter sideways a little, smooth.
export function wobble(pts, seed, amp = 2.2, seg = 34) {
  if (LOOK.wobble !== 1) amp *= LOOK.wobble;
  const r = rng(seed + LOOK.seedShift);
  const out = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const L = Math.hypot(x2 - x1, y2 - y1);
    const k = Math.max(1, Math.floor(L / seg));
    const [nx, ny] = L ? [-(y2 - y1) / L, (x2 - x1) / L] : [0, 0];
    for (let j = 1; j <= k; j++) {
      const t = j / k, ja = j < k ? amp : amp * 0.3, o = r.uniform(-ja, ja);
      out.push([x1 + (x2 - x1) * t + nx * o, y1 + (y2 - y1) * t + ny * o]);
    }
  }
  return catmull(out);
}

// A hand-drawn ellipse: one loop that overshoots its start a little, like a pen would.
export function wobbleEllipse(cx, cy, rx, ry, rotDeg, seed, amp = 2.0, n = 16, overshoot = 0.4) {
  if (LOOK.wobble !== 1) amp *= LOOK.wobble;
  const r = rng(seed + LOOK.seedShift);
  const a0 = r.uniform(0, Math.PI * 2);
  const ca = Math.cos(rotDeg * Math.PI / 180), sa = Math.sin(rotDeg * Math.PI / 180);
  const pt = (t, jit = true) => {
    const ex = (rx + (jit ? r.uniform(-amp, amp) : 0)) * Math.cos(t), ey = (ry + (jit ? r.uniform(-amp, amp) : 0)) * Math.sin(t);
    return [cx + ex * ca - ey * sa, cy + ex * sa + ey * ca];
  };
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push(pt(a0 + Math.PI * 2 * i / n));
  pts.push(pt(a0 + Math.PI * 2 + overshoot, false));
  return catmull(pts);
}

export const pen = (d, c = C.ink, sw = 5, extra = '') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${LOOK.line === 1 ? sw : +(sw * LOOK.line).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
// Local doodle coordinates → frame coordinates.
export const tf = (x, y, s = 1) => (pts) => pts.map(([a, b]) => [x + a * s, y + b * s]);
export const wl = (pts, seed, c = C.ink, sw = 5, amp = 1.4, extra = '') => pen(wobble(pts, seed, amp), c, sw, extra);
export const we = (cx, cy, rx, ry, seed, c = C.ink, sw = 5, rot = 0, amp = 1.4, n = 16, overshoot = 0.35, extra = '') =>
  pen(wobbleEllipse(cx, cy, rx, ry, rot, seed, amp, n, overshoot), c, sw, extra);
export const fillEllipse = (cx, cy, rx, ry, c, op = 1, rot = 0) =>
  `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}" fill-opacity="${op}"${rot ? ` transform="rotate(${rot} ${f1(cx)} ${f1(cy)})"` : ''}/>`;
export const poly = (pts) => pts.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' ');
export const fillPoly = (pts, c, op = 1) => `<polygon points="${poly(pts)}" fill="${c}" fill-opacity="${op}"/>`;
// A filled blob with a hand outline (for washes behind things).
export const blob = (pts, seed, fill, op = 1, stroke = null, sw = 4) =>
  `<path d="${catmull(pts, true)}" fill="${fill}" fill-opacity="${op}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"` : ''}/>`;

export function headAt(x2, y2, ang, c = C.ink, sw = 4, head = 16) {
  const b1 = [x2 - head * Math.cos(ang - 0.5), y2 - head * Math.sin(ang - 0.5)];
  const b2 = [x2 - head * Math.cos(ang + 0.5), y2 - head * Math.sin(ang + 0.5)];
  return pen(`M ${f1(b1[0])} ${f1(b1[1])} L ${f1(x2)} ${f1(y2)} L ${f1(b2[0])} ${f1(b2[1])}`, c, sw);
}
export function handArrow(x1, y1, x2, y2, seed, c = C.ink, sw = 4, head = 16, dash = null, amp = 1.5) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  return pen(wobble([[x1, y1], [x2, y2]], seed, amp), c, sw, dash ? ` stroke-dasharray="${dash}"` : '') + headAt(x2, y2, a, c, sw, head);
}
// A curved hand arrow through a list of points, head on the last segment.
export function curveArrow(pts, seed, c = C.ink, sw = 4, head = 16, dash = null, amp = 1.2) {
  const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]];
  return pen(wobble(pts, seed, amp, 40), c, sw, dash ? ` stroke-dasharray="${dash}"` : '') + headAt(b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), c, sw, head);
}

// The 2×2's axes: two pen strokes with arrowheads.
export function axes(cx, cy, x0, x1, y0, y1, seed, c = C.ink, sw = 5) {
  return pen(wobble([[x0, cy], [x1, cy]], seed, 1.4, 60), c, sw) + pen(wobble([[cx, y0], [cx, y1]], seed + 1, 1.4, 60), c, sw)
    + headAt(x0, cy, Math.PI, c, sw, 20) + headAt(x1, cy, 0, c, sw, 20) + headAt(cx, y0, -Math.PI / 2, c, sw, 20) + headAt(cx, y1, Math.PI / 2, c, sw, 20);
}

// Text. Hand labels are Caveat; small caps labels are Plex Mono; titles are Source Serif.
export function text(x, y, t, { size = 40, c = C.ink, font = FONT.hand, weight = 600, anchor = 'middle', rot = 0, extra = '' } = {}) {
  const lines = String(t).split('\n');
  const tsp = lines.map((l, i) => `<tspan x="${f1(x)}" dy="${i ? (size * 1.05).toFixed(1) : 0}">${esc(l)}</tspan>`).join('');
  return `<text x="${f1(x)}" y="${f1(y)}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${c}" text-anchor="${anchor}"${rot ? ` transform="rotate(${rot} ${f1(x)} ${f1(y)})"` : ''}${extra}>${tsp}</text>`;
}
export const hand = (x, y, t, o = {}) => text(x, y, t, { font: FONT.hand, ...o });
export const caps = (x, y, t, o = {}) => text(x, y, String(t).toUpperCase(), { font: FONT.mono, size: 22, weight: 600, c: C.muted, extra: ' letter-spacing="3"', ...o });
export const serif = (x, y, t, o = {}) => text(x, y, t, { font: FONT.serif, size: 56, weight: 600, ...o });

// A paper slip with a torn zigzag top (a note pinned to the board), with text inside in mono.
export function slip(x, y, w, h, lines, { seed = 1, paper = C.thermal, size = 22, c = C.ink, rot = 0 } = {}) {
  const tooth = 16, depth = 7;
  const top = [];
  for (let i = 0; i <= Math.ceil(w / tooth); i++) top.push([x + Math.min(w, i * tooth), y + (i % 2 ? depth : 0)]);
  const pts = [...top, [x + w, y + h], [x, y + h]];
  const body = lines.map((l, i) => text(x + 22, y + 46 + i * size * 1.4, l, { font: FONT.mono, size, weight: 400, c, anchor: 'start' })).join('');
  return `<g${rot ? ` transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"` : ''}><polygon points="${poly(pts.map(([a, b]) => [a + 6, b + 8]))}" fill="${C.ink}" fill-opacity="0.12"/><polygon points="${poly(pts)}" fill="${paper}"/>${body}</g>`;
}

// A rubber stamp: a box of text, rotated, in a strong colour.
export function stamp(cx, cy, t, { rot = -12, c = C.ox, size = 30, seed = 7 } = {}) {
  const w = t.length * size * 0.66 + 40, h = size + 28;
  return `<g transform="rotate(${rot} ${cx} ${cy})" opacity="0.92">${wl([[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2], [cx - w / 2, cy - h / 2]], seed, c, 4, 1.2)}${text(cx, cy + size * 0.36, t, { font: FONT.mono, size, weight: 600, c, extra: ' letter-spacing="2"' })}</g>`;
}

// The whole frame: board, a soft vignette, then the drawing.
export function frame(inner, { bg = C.board, vignette = LOOK.vignette, title = null } = {}) {
  if (LOOK.id !== 'whiteboard') {
    const body = LOOK.filter ? `<g filter="url(#look-f)">${inner}</g>` : inner;
    const v2 = vignette ? `<defs><radialGradient id="vg" cx="52%" cy="46%" r="78%"><stop offset="58%" stop-color="${C.ink}" stop-opacity="0"/><stop offset="100%" stop-color="${C.ink}" stop-opacity="0.07"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vg)"/>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img"${title ? ` aria-label="${esc(title)}"` : ''}>${LOOK.defs ? `<defs>${LOOK.defs}</defs>` : ''}<rect width="${W}" height="${H}" fill="${bg}"/>${LOOK.texture}${v2}${body}</svg>`;
  }
  const v = vignette ? `<defs><radialGradient id="vg" cx="52%" cy="46%" r="78%"><stop offset="58%" stop-color="${C.ink}" stop-opacity="0"/><stop offset="100%" stop-color="${C.ink}" stop-opacity="0.07"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vg)"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img"${title ? ` aria-label="${esc(title)}"` : ''}><rect width="${W}" height="${H}" fill="${bg}"/>${v}${inner}</svg>`;
}
