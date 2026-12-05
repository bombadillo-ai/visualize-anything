// Risograph print: a few flat fluorescent inks printed one over another (multiply), a little off-register, with grain.
// ink(layer, colour, dx, dy): one ink pass. Overlapping passes multiply into new colours (pink over green reads near-black).
// grain(w, h): speckle over the whole print, so the ink looks pressed onto paper.
import { uid } from './media.js';

export const INK = { pink: '#FF48B0', green: '#00A95C', yellow: '#FFE800', blue: '#0078BF', orange: '#FF6C2F', paper: '#FFFDF8' };
export const ink = (inner, dx = 0, dy = 0, extra = '') => `<g style="mix-blend-mode:multiply"${dx || dy ? ` transform="translate(${dx} ${dy})"` : ''}${extra}>${inner}</g>`;
export function grain(w, h, op = 0.32, seed = 3) {
  const id = uid('grain');
  return `<defs><filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${seed}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.2 1.25"/></filter></defs><rect width="${w}" height="${h}" filter="url(#${id})" opacity="${op}" style="pointer-events:none"/>`;
}
// Halftone dots in one ink, for shading.
export function halftone(id, c, r = 2.2, gap = 7, ang = 15) {
  return `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><circle cx="${gap / 2}" cy="${gap / 2}" r="${r}" fill="${c}"/></pattern>`;
}
