// Rope engine for "Three knots worth knowing". A rope is a list of items; each item is a spline through control points
// (pts), tan (standing part, c:'t') or red (working end, c:'r'). Crossings are found automatically on the sampled
// polylines: where two items (or an item and itself) cross, the one with the higher z (default: later in the list;
// within one item, the later part) is redrawn on top with a pale halo, so it reads as OVER. An item with fresh:true
// draws itself on along its path (a mask grows along it) when the scene's progress runs from a to b.
// Local units: rope width W = 16.
import { uid } from '../../kit/media.js';

export const NAVY = '#1C3557', TAN = '#C9A46B', TAND = '#8E6E3C', RED = '#B8402F', REDD = '#6E1F14';
export const W = 16;
const n1 = (v) => +(+v).toFixed(1);

// Catmull-Rom through points, then resampled at an even step
function spline(pts, step = 3) {
  const P = [pts[0], ...pts, pts[pts.length - 1]], dense = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let t = 0; t < 1; t += 0.05) {
      const t2 = t * t, t3 = t2 * t;
      dense.push([0, 1].map((k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  dense.push(pts[pts.length - 1]);
  const out = [dense[0]]; let acc = 0;
  for (let i = 1; i < dense.length; i++) {
    let [x0, y0] = dense[i - 1]; const [x1, y1] = dense[i]; let d = Math.hypot(x1 - x0, y1 - y0);
    while (acc + d >= step) { const r = (step - acc) / d; x0 += (x1 - x0) * r; y0 += (y1 - y0) * r; out.push([x0, y0]); d = Math.hypot(x1 - x0, y1 - y0); acc = 0; }
    acc += d;
  }
  const L = out[out.length - 1], E = pts[pts.length - 1];
  if (Math.hypot(L[0] - E[0], L[1] - E[1]) > 0.5) out.push(E);
  return out;
}
const dOf = (P) => 'M' + P.map(([x, y]) => `${n1(x)} ${n1(y)}`).join(' L');
// the lay lines: short slanted strokes across the rope
function lay(P, w, tilt = 0.5, every = 2) {
  let d = '';
  for (let i = 2; i < P.length - 2; i += every) {
    const dx = P[i + 1][0] - P[i - 1][0], dy = P[i + 1][1] - P[i - 1][1], L = Math.hypot(dx, dy) || 1;
    const tx = dx / L, ty = dy / L, nx = -ty, ny = tx, [x, y] = P[i], h = w * 0.42;
    d += `M${n1(x - nx * h - tx * h * tilt)} ${n1(y - ny * h - ty * h * tilt)}L${n1(x + nx * h + tx * h * tilt)} ${n1(y + ny * h + ty * h * tilt)}`;
  }
  return d;
}
const seg = (a, b, c, d) => {
  const r = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if (!r) return null;
  const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / r, u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / r;
  return t >= 0 && t < 1 && u >= 0 && u < 1;
};

// items: [{ pts, c:'t'|'r', z?, fresh?, selfRev? }]; opts: { bg, a, b (animation window), w }
export function ropes(items, { bg = '#FFFFFF', a = 0, b = 0.3, w = W, noX = false } = {}) {
  const P = items.map((it) => spline(it.pts, 3));
  const z = items.map((it, i) => (it.z != null ? it.z : i));
  // crossings -> overlays [item index, from, to] on the OVER item
  const ov = [];
  const K = Math.round((w * 0.9) / 3) + 2;
  for (let i = 0; i < items.length; i++) for (let j = i; j < items.length; j++) {
    if (noX) break;
    const A = P[i], B = P[j];
    for (let s = 0; s < A.length - 1; s++) for (let t = (i === j ? s + 8 : 0); t < B.length - 1; t++) {
      if (!seg(A[s], A[s + 1], B[t], B[t + 1])) continue;
      let over, idx;
      if (i === j) { over = items[i].selfRev ? i : i; idx = items[i].selfRev ? s : t; }
      else if (z[i] === z[j]) { over = j; idx = t; } else if (z[i] < z[j]) { over = j; idx = t; } else { over = i; idx = s; }
      ov.push([over, idx]);
    }
  }
  const merged = [];
  ov.sort((x, y) => x[0] - y[0] || x[1] - y[1]).forEach(([it, idx]) => {
    const lo = Math.max(0, idx - K), hi = Math.min(P[it].length - 1, idx + K), last = merged[merged.length - 1];
    if (last && last[0] === it && lo <= last[2] + 1) last[2] = Math.max(last[2], hi); else merged.push([it, lo, hi]);
  });
  const col = (it) => (it.c === 'r' ? [RED, REDD] : [TAN, TAND]);
  // masks for fresh items
  let defs = '';
  const mk = items.map((it) => {
    if (!it.fresh) return null;
    const id = uid('rm'), la = it.a != null ? it.a : a, lb = it.b != null ? it.b : b;
    return { id, la, lb };
  });
  const cl = items.map((it) => { if (!it.clip) return null; const id = uid('rc'); defs += `<clipPath id="${id}"><rect x="${it.clip[0]}" y="-400" width="${it.clip[1] - it.clip[0]}" height="1200"/></clipPath>`; return id; });
  const wrap = (i, s) => { let o = mk[i] ? `<g mask="url(#${mk[i].id})">${s}</g>` : s; return cl[i] ? `<g clip-path="url(#${cl[i]})">${o}</g>` : o; };
  let L1 = '', L2 = '', L3 = '', L4 = '';
  items.forEach((it, i) => {
    const d = dOf(P[i]), [c, cd] = col(it);
    L1 += wrap(i, `<path d="${d}" fill="none" stroke="${NAVY}" stroke-width="${w + 4.5}" stroke-linecap="round" stroke-linejoin="round"/>`);
    L2 += wrap(i, `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
    L3 += wrap(i, `<path d="${lay(P[i], w)}" fill="none" stroke="${cd}" stroke-width="1.5" stroke-linecap="butt" opacity=".75"/>`);
  });
  merged.forEach(([it, lo, hi]) => {
    const sub = P[it].slice(lo, hi + 1); if (sub.length < 2) return; const d = dOf(sub), [c, cd] = col(items[it]);
    L4 += wrap(it, `<path d="${d}" fill="none" stroke="${bg}" stroke-width="${w + 12}" stroke-linecap="butt"/><path d="${d}" fill="none" stroke="${NAVY}" stroke-width="${w + 4.5}" stroke-linecap="butt"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="butt"/><path d="${lay(sub, w)}" fill="none" stroke="${cd}" stroke-width="1.5" opacity=".75"/>`);
  });
  mk.forEach((m, i) => {
    if (!m) return;
    defs += `<g class="dw" style="--a:${m.la};--b:${m.lb}"><mask id="${m.id}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="2400" height="2400"><path d="${dOf(P[i])}" fill="none" stroke="#fff" stroke-width="${w + 26}" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></mask></g>`;
  });
  return defs + L1 + L2 + L3 + L4;
}
export const ropeEnd = (items) => { const p = spline(items[items.length - 1].pts, 3); return p[p.length - 1]; };
