# Page styles (the shell contract)

A **page style** is how a whole piece is laid out and read (`RULES.md`, "Styles"). The **look** is how its pictures are drawn. Any text can be told in any style; the same text in two styles is two pieces.

| Style | Shell | How it reads | Where the motion comes from |
|---|---|---|---|
| Scrolling story | `shells/story.js` | Words scroll past a pinned picture that changes at each step | The scroll drives `--p` |
| Slide deck | `shells/deck.js` | One screen at a time; Next, arrow keys, swipe | Each Next plays the picture to its next state over ~2 s |
| Storybook | `shells/storybook.js` | Pages turned one at a time, words placed differently on each page | Each page inks in on the turn, then loops |
| Infographic / poster | `shells/poster.js` | One tall sheet: big numbers, charts, a spine that ties it together | Panels build as they scroll in; numbers count up; "Play all" |
| Pamphlet | `shells/pamphlet.js` | A printable sheet in columns, lots of words | On screen, pictures build in reading order (Replay); in print, finished frames |
| Checklist | `shells/checklist.js` | Steps you tick off, a picture per step, ticks saved | Ticking a step plays its picture; all ticked plays the finale |
| Mixed | `shells/mixed.js` | Changes mode as it goes (landing page → story → infographic) | Each part's own |

## A style variant of a text that already exists
- It is its own piece: `pieces/<base>-<style>/piece.js` (e.g. `negroni-pamphlet`), with `style: '<style>'` and **`text: '<base>'`**.
- It reads the base piece's `document.md` (don't copy it) and may import the base's art: `import * as S from '../<base>/scenes.js'` (whole scenes, plus their helpers and colours, which are exported at the bottom of each `scenes.js`). Draw new pictures in your own `scenes.js` **in the same look**, with the same kits.
- `va build` writes `meta.json` (`style`, `text`); `va check` uses it to find the document and the style's rules.

## Rules every shell keeps
1. **Every sentence of the document is on the page**, in order, word for word or lightly trimmed, and readable **with scripts off** (all slides, pages or steps stacked). Add no facts. `check-piece` reads the page with scripts off and compares every sentence (table cells one by one).
2. **Complete at rest.** In the markup every scene has `style="--p:1"`. The script sets a scene back to its start just before it builds.
3. **Motion that shows** (a reader saw "no motion" in a click-through whose pictures changed little and fast, and "restricted" motion in a poster whose panels sat finished). Every beat (a slide, a page, a panel, a ticked step, a picture) must **arrive unbuilt and build over about 2 s** (1.6-2.6 s): things draw on, move in, count up. Then ambient loops (`loop()` in `kit/scene.js`) keep it alive. Never a jump, never a change you have to squint to see. `check-piece` screenshots each beat as it starts and when it ends, and fails a change under 5% of the picture or faster than 1 s.
4. **Use the time player**, `kit/play.js`. Put `sceneCss` (from `kit/scene.js`) and `playCss` in the `<style>`, and `playJs` in a `<script>` before your shell's own script. Then in the page script:
   - `VA.play(sceneEl, from, to, ms)` tweens `--p` (and any `count()` numbers); `VA.arrive(sceneEl, {ms})` builds a scene 0 → 1 the first time it is well in view; `VA.loops()` runs ambient loops only on screen.
   - `VA.addSwitch()` adds the Motion on/off switch (required). Motion is on by default and **ignores the reader's Reduce Motion** (the board's Motion setting wins). `VA.onMotion(fn)` to react; with motion off everything rests finished.
   - `VA.register({ count, go(i), stage(i), label(i), index() })` tells the checker and the tour how to step through the page: `go(i)` shows beat i and **starts its build** (from the beat's start state); `stage(i)` returns the element that shows beat i's picture (it must be on screen after `go(i)`, so `go` scrolls to it if needed); `index()` the beat on screen now.
5. **Phone (390 × 844).** No sideways overflow (unless sideways is the style: put `data-sideways` on `<html>`), tap targets ≥ 44 px, labels legible (≥ 7 px on screen; aim higher). Pictures may be shown smaller, cropped or rearranged on a phone; never just shrunk to a third.
6. **Keyboard.** Every control works with Tab and Enter; decks and storybooks step with ← →; Escape closes anything that opens.
7. **Sources: the fact is the link.** Where the text states an outside fact (a name, a date, a study, a recipe standard), mark the phrase with `fx('phrase', 'source-id')` from `kit/sources.js`, and the shell calls `addSources(html, loadSources(piece.text || piece.id))`. Sources live in `pieces/<base>/sources.json`; every quote must be copied word for word from the live page (`va sources <base>` checks each one). Links to outside pages are only allowed to URLs in that file. Texts with no outside facts get no sources. **Numbered notes** (now and then): `fxn('phrase', 'source-id')` puts a small number after the phrase and a numbered Sources register at the end of the page, each entry with "Back to the text". Every shell wires both through `addSources`.
8. **Self-contained.** Nothing loaded but Google Fonts; under 900 KB. The footer carries the board chip (`boardChip` from `kit/page.js`) with the style's name and the source line.
9. **A shell is reusable.** Nothing about one text in `shells/<style>.js`: everything specific lives in the piece. Document the piece format at the top of the shell, as `story.js` does.

## Checking
`va build <id>` then `va check <id> --shots <dir>` (beat shots `-beatNN-a.png` and `-b.png`, and for a pamphlet the PDFs). Tour: `va tour <id> [w h]` (for these styles it steps through `__va` beats). Look at the shots at 1440 × 900 and 390 × 844, three passes.
