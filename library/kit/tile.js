// What a library tile is, and how one becomes a picture.
//
// A tile is one picture, done well, on real content. Its module's default export:
//   {
//     id:     'talk-04-quadrant-a'       unique, stable
//     idea:   '04-quadrant'               which idea it draws (for a storyboard round)
//     option: 'a'                         one of the options shown for that idea
//     kind:   'quadrant'                  the picture kind, from the picture taxonomy (docs/picture-taxonomy-notes.md)
//     title:  'Whiteboard war room'       the picture's name, a few words
//     claim:  'Where each player sits…'   one sentence: what the picture's form says (the form is the claim)
//     draw:   (k) => '<svg inner…>'        draws inside a 1920×1080 frame; k is the kit (hand.js + doodles.js)
//   }
import * as hand from './hand.js';
import * as doodles from './doodles.js';

export const kit = { ...hand, ...doodles };

// look: a look module's default export (library/styles/<id>.js), or null for the round-one whiteboard.
// opts.seedShift redraws every hand stroke with different jitter (for the 'line boil' shimmer).
export function tileSvg(tile, look = null, opts = {}) {
  hand.setLook(look, opts.seedShift || 0);
  try {
    let svg = hand.frame(tile.draw(kit), { title: tile.title, ...(tile.frame || {}) });
    if (hand.LOOK.remap) for (const [from, to] of Object.entries(hand.LOOK.remap)) svg = svg.split(from).join(to);
    return svg;
  } finally { hand.setLook(null, 0); }
}
