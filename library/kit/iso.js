// Isometric drawing: flat technical illustration (the look of a good instruction manual).
// iso(ox, oy, u) returns helpers in a world where x runs down-right, y runs down-left and z runs up.
// Boxes draw their three visible faces (top, front-left, front-right) in three tones of one colour.
// flow(): a small token that travels along a path forever (SVG animateMotion; the page pauses it when motion is off).

const f = (v) => +(+v).toFixed(1);
export function tones(hex, k1 = 0.9, k2 = 0.76) {
  const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
  const t = (k) => '#' + c.map((v) => Math.round(v * k).toString(16).padStart(2, '0')).join('');
  return [hex, t(k1), t(k2)];
}
export function iso(ox, oy, u = 1, ink = '#1F2A44') {
  const C = 0.866, S = 0.5;
  const P = (x, y, z = 0) => [ox + (x - y) * C * u, oy + (x + y) * S * u - z * u];
  const pts = (list) => list.map((p) => P(...p).map(f).join(',')).join(' ');
  const poly = (list, fill, stroke = ink, sw = 2, extra = '') => `<polygon points="${pts(list)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"${extra}/>`;
  const box = (x, y, z, w, d, h, color, { stroke = ink, sw = 2 } = {}) => {
    const [top, left, right] = Array.isArray(color) ? color : tones(color);
    return poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left, stroke, sw)
      + poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right, stroke, sw)
      + poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top, stroke, sw);
  };
  // a vertical panel facing front-left (a screen), standing on the line y = y0
  const panelY = (x, y0, z, w, h, fill, stroke = ink, sw = 2) => poly([[x, y0, z], [x + w, y0, z], [x + w, y0, z + h], [x, y0, z + h]], fill, stroke, sw);
  // text laid on the top face (skewed to sit flat on the floor)
  const floorText = (x, y, z, t, { size = 22, fill = ink, font = 'sans-serif', weight = 700 } = {}) => {
    const [sx, sy] = P(x, y, z);
    return `<text transform="translate(${f(sx)} ${f(sy)}) matrix(${C * u} ${S * u} ${-C * u} ${S * u} 0 0)" font-size="${size / u}" font-family="${font}" font-weight="${weight}" fill="${fill}" text-anchor="middle">${t}</text>`;
  };
  return { P, poly, box, panelY, floorText };
}
// A token moving along path d forever. reverse: travel the other way. Put inside the scene's <svg>.
export const flow = (d, token, { dur = 3, delay = 0, reverse = false } = {}) =>
  `<g>${token}<animateMotion dur="${dur}s" begin="${-delay}s" repeatCount="indefinite" path="${d}" rotate="0"${reverse ? ' keyPoints="1;0" keyTimes="0;1" calcMode="linear"' : ''}/></g>`;
