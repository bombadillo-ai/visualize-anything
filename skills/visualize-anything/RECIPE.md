# Building a Visualize Anything piece (the recipe)

*Written for the scrolling story, the default style. For the other page styles (slide deck, storybook, poster, pamphlet, checklist, mixed) read `STYLES.md` as well: everything here still holds except where that file says otherwise. Paths below are inside the workspace (`va where`); `va` is the command SKILL.md gives (`node "<plugin folder>/bin/va.mjs"`).*

**Building another style from a bare document** (not a variant of an existing piece): set `style: '<style>'` in `piece.js` and leave out `text` (the piece's own `document.md` is the text). Read the header of the shell first (`shells/<style>.js`): it documents that style's piece format. Then read that style's example piece (`examples/`: storybook `prisoners-dilemma-storybook`, pamphlet `negroni-pamphlet`, deck `short-meeting-deck`, checklist `backup-321`, poster `compound-interest-poster`, mixed `constitution`) for the structure, not the look. The STYLES.md rules (every sentence present with scripts off, complete at rest, motion that shows, the time player, phone, keyboard) are checked by `check-piece`.

This is the brief for anyone, a person, a helper agent or the skill, building one piece: a text turned into a rich scrolling page where pictures and words are woven together and the pictures move with the scroll. It distils pieces graded between A and B-plus. The rulebook behind it is `RULES.md`; read its sections "Step zero", "Consistency and variety" and the principles under it before you start.

## Read first
1. `RULES.md` (step zero; consistency and variety; fit; method under the text; let the tool do the work; page colours; physical how-tos).
2. Two exemplars: `examples/prisoners-dilemma/` (A, "no notes": noir procedural, payoff grid, timeline, compare) and `examples/monty-hall/` (A: a game-show set, one device carried through). Look at `piece.js` for the structure and `scenes.js` for how scenes are drawn and timed. `examples/ai-history/` shows varying the medium per section.
3. The kits you will draw with: `kit/scene.js` (motion), `kit/media.js` (shapes, text, patterns). Optional looks: `cast.js` (cel cartoon people), `iso.js` (isometric), `riso.js` (risograph inks), `plate.js` (watercolour field guide). Don't reuse a look another piece used; make your own palette and drawing language in your `scenes.js`.

## Your files, and no others
**The look is assigned.** When you are given a `brief.md`, its look (the medium, palette, fonts and the one device) is decided: build that look, don't swap it. If it truly can't carry the text, stop and say why in `notes.md`.
**Never touch git, shells or kit.** If a shell or kit is missing something you need, draw it locally in your `scenes.js`, or write a **shell request** in `notes.md` (what, why, which section) and carry on without it; the main session decides.

Everything you write lives in `pieces/<id>/`: `document.md` (given to you, or step zero), `board.md` (the board card, when the skill writes one), `brief.md` (given to you, or written by you from the template below), `piece.js`, `scenes.js`, and a `notes.md` report. Don't edit kits, shells, other pieces, git, or anything published. Don't spend money (no image generation). If you need a kit feature, write it locally in your `scenes.js`.

## The steps
1. **Step zero: the document.** `document.md` is the source of truth: a text that makes sense on its own. Every sentence on a card comes from it, word for word or lightly trimmed; every number in a picture comes from it or is computed from it (and the sum shown). Never add facts, dates, names, scores or qualifiers it doesn't have; never drop its qualifiers ("about", "reported", "by one count", "rule of thumb", "my view"). Keep a **derivation ledger** in `notes.md`: every number, count or mark in a picture that isn't verbatim in the document (a head count, a tick or cross, an icon ratio, a computed sum), with where it comes from. Example marks count as facts: if the document doesn't judge something, don't draw a verdict on it. Never split a sentence across two cards to make the card count; a section may have one card.
2. **Choose the look by fit.** Ask: what world does this text live in? Draw it in that world's own medium (the prisoner's dilemma became a noir police procedural; a price sheet became Isotype picture statistics; a talk full of biology became a naturalist's field guide; AI history drew each era in that era's medium). Write down: palette (4-6 colours), fonts (Google Fonts, 1-2 families), the drawing language (line weight, fills, texture), page colours per section (vary them; no beige by habit; one dark section is welcome). It must differ from every example and every earlier piece (their `brief.md` files list their looks). Prefer a look that *changes with the argument* (an era's medium per era; a procedural that turns into a game board; a print that comes into register) over a period-poster skin that stays the same throughout.
3. **Draw the method under each section, not the words again.** Each section of the document implies a structure: a taxonomy (list each thing and where it goes), a 2×2, a scale, a timeline, a flow, a cycle, a comparison, a ratio, a tree, a map. Draw that structure, in the look. One clear idea per picture, with room around it ("let the tool do the work"); don't overload.
   - **One device, carried through.** The best pieces find the document's single structure (the payoff grid, the 1,000 dots, the one supply-and-demand chart) and keep it on stage across sections, changing its state, rather than drawing a new vignette per section. Find yours and say it in `brief.md`.
   - **Add what the card lacks; never re-type it.** If a card is a table, a list or a quote, the picture must turn it into shape, position or scale, not set the same words again. Labels name things (four words at most); a card sentence never appears in a picture.
   - **Fill the stage:** the subject spans at least 70% of the picture's width; no boxed frame that leaves half the stage empty.
   - In `notes.md`, say for each section what the picture shows that the card doesn't.
4. **Write `piece.js`** (the page) and **`scenes.js`** (one exported function per picture). See "The page" below.
   - **Sources: the fact is the link.** Where a card states an outside fact (a name, a date, a study, a number from the world, a recipe standard), wrap the phrase: `fx('a computer tournament', 'axelrod-1980')` (import `fx` from `../../kit/sources.js`). Now and then, when the brief asks for it, use numbered notes instead: `fxn('phrase', 'id')`. The sources are in `pieces/<id>/sources.json` (`{ sources: [{ id, claim, url, title, publisher, year, quote, kind: 'web'|'book', author }] }`); every `quote` is copied word for word from the live page, and `va sources <id>` must pass. The only outside links allowed on the page are those URLs. Texts with no outside facts get no sources.
5. **Build and check:** `va build <id>` then `va check <id>`. It must pass.
6. **Tour and look:** `va tour <id>` (1440 × 900) and `va tour <id> 390 844`; the shots go to `build/tours/<id>-<width>/`. Shots are named `hero`, `sN-k` (steps section N, card k), `tl-…` (timeline), `cmp` (compare), `fin-a` and `fin` (finale). Open them one at a time. Three passes: each time write down the three weakest things in `notes.md`, fix them, rebuild, re-check.
7. **Report** in `pieces/<id>/notes.md`, under 150 words: the look and why it fits, the method per section, what you're least sure of, minutes spent.

## The page (`piece.js`)
```js
import * as S from './scenes.js';
const theme = { headFont, headInk, numInk, numFont, cardBg, cardInk, cardFont, cardSize: '19px', cardBorder, cardRadius, strongInk }; // optional dark: true
export default {
  id: '<id>', style: 'story', lookName: '<short look name>', board: { art: 7, creativity: 7, motion: 7 },
  bleed: 0.14,                         // how far page colours blend between sections (0.1 when light and dark sections meet)
  title, source: 'Made with Visualize Anything from …',   // the page style turns this into the credit line: “Visualize Anything” links to the website
  fonts: ['Family+Name:wght@400;700'], typo: { display, accent, kicker, kickerSize, subInk }, extraCss: `…`,
  sections: [
    { type: 'hero', bg, kicker, title, sub, lede, scene: S.hero, p: 1, mouse: true },   // mouse: groups with class="mx" style="--d:20" drift with the pointer
    { type: 'steps', stop: 'Nav name', num: 1, bg, head, scene: S.x, theme, flip: false, steps: ['<p>card 1 html</p>', '<p>card 2</p>'] },
    { type: 'timeline', stop, num, bg, head, intro, scene, counter: { from, to, a, b, label }, track: { x0, x1, a, b, w } },
    { type: 'compare', stop, num, bg, head, intro, aria, left: { scene, p: 1, label }, right: { scene, p: 1, label }, table: { cols: [l, r], rows: [[name, l, r]] } },
    { type: 'finale', bg, head, scene, text, after },
  ],
};
```
- `fonts` takes Google Fonts family strings as in their URL: `'Space+Grotesk:wght@400;600;700'`, or just `'Dela+Gothic+One'` for one weight.
- Give `stop` (the subway-line name) to steps, timeline and compare sections only; never to the hero or the finale.
- A steps section takes `flip: true` (picture on the left), `theme` (card colours and fonts) and, for a dark section, `theme: { …theme, dark: true, headInk, cardBg, cardInk }`. A compare takes `hint` (the small pill, e.g. 'Drag across the picture').
- **Steps** is the workhorse: the picture is pinned while the cards scroll past, and it changes with each card. 2-3 cards per section, each a few sentences. Alternate `flip` so pictures sit left and right.
- **Compare** is for "this against that": two pictures, the reader drags a divider between them. Each side is a full 1200-wide scene, but only part of it shows at a time: draw the left subject inside x < 560 and the right subject inside x > 640, so both show when the divider is in the middle. Each side's label chip sits over the top corner by the divider; keep the top 70 units near the middle clear.
- **Timeline** is a sideways ride through a sequence of dated events.
- The subway line at the top takes each section's `stop` name; keep them short (1-2 words) and in the headings' words.
- Section `bg` colours: pale and varied, plus at most one or two dark sections (give those a `theme` with `dark: true` and light card colours).

## Pictures (`scenes.js`)
- Each scene returns `svg(1200, 800, inner, 'alt text that says what the picture shows')` from `kit/scene.js`. The alt text describes the finished picture in a sentence or three.
- **Motion is tied to the scroll** through `--p` (0 → 1 across the section): `mv(inner, a, b, from, to)` moves, turns, scales or fades a group as p goes from a to b; `appear`, `pop`, `enter`, `fadeOut` are shorthands; `drawOn(inner, a, b)` draws outlines; `count(...)` counts a number up; `loop(inner, 'bob'|'sway'|'pulse'|'drift'…)` is an ambient loop while in view.
- **The timing rule.** With n cards, card k (0-based) is centred on screen at p = (k + 0.5) / n. Every motion that belongs to card k must lie inside **[k / n, (k + 0.45) / n]**, so the picture is complete when its card is read. For 1 card: [0, 0.45]. For 2 cards: [0, 0.225] and [0.5, 0.725]. For 3: [0, 0.15], [0.333, 0.483], [0.667, 0.817]. For 4: [0, 0.1125], [0.25, 0.3625], [0.5, 0.6125], [0.75, 0.8625]. `check-piece` fails a motion still running when its card is centred, and warns when it ends in the last 0.05 before.
- **Complete at rest.** With no script, every scene shows p = 1: the finished frame, everything visible, nothing overlapping. Things that fade out must not leave a hole; states that replace each other should cross-fade.
- **Labels:** 34 units or more for any label a reader needs (in a 1200-wide picture; 24 only for small print nobody has to read, like a scale's tick numbers); never on top of another label or a line, even on purpose (a stamp over a header counts as an overlap; put it beside); inside the picture's edges. Keep a margin of 40 units. The checker ignores text whose group is faded below 20% opacity at p = 1, so a state that fades away completely doesn't count. On a phone, `va check <id>` warns about any step where fewer than 80% of the labels in view read at 9 px or more: make them bigger, group what the step is about closer together, or add focus boxes (next).
- **Illustrate, don't add data.** Pictures may show what the document says in a new form (a ratio as bands, a list as cards, a process as a flow). They must not add values the document doesn't give: no invented bars, scores, times or quantities. If a shape is only schematic, say "illustrative" or "not to scale" on it.
- **Fit the words beside it.** At each card, the picture shows what that card says, no more (nothing shown before its card), no less, and nothing that contradicts it. If the card says "four", draw four.
- **No boxed tiles**: pictures float on the page colour; don't draw a full-size background rectangle.
- **No likenesses of real people**, no logos, no brand art. Generic figures only.
- Physical how-tos (recipes, cocktails): code-drawn pictures can carry the method (ratios, order, timings) but not what the real thing looks like; mark the piece `needsRealPictures` in `notes.md` and list the pictures a photo or painting should show.

## The bar
The grades: A is when each part's art fits what that part says, the method under the text is visible at a glance, the motion is integrated and calm, and nothing is overloaded. B-plus is good graphics that don't quite carry the meaning. Before you finish, ask of each picture: would someone who only looked at the pictures understand the document's structure?

### Lessons from a graded round of 30 pieces
- **What earned an A.** A layout surprise that serves the content (a page that scrolls down, then turns sideways for a journey). Figures labelled like a manual ("Fig. 4A"). The heading staying put while its picture is pinned (the story shell does this on wide screens). Marks that seem to happen live, as if someone were working beside you (arrows drawn and phrases circled in real time). Variety itself counts.
- **Teaching motion gets a replay where the picture is.** If watching the motion is the point (a knot being tied, a mechanism), the reader must be able to replay that picture without going back to the top. The pamphlet shell puts a small replay button on every moving picture; in other styles, add one in the scene's corner.
- **Words in boxes are as big as the page's other words.** A card beside a slide's heading must not read noticeably smaller than the slide (about 22-25 px on a wide screen). Long cards shrink to fit; short ones shouldn't start small.
- **Focus boxes (story and mixed pieces, phones).** On a phone the pinned picture fills the width and a camera frames, for each step, the part of the picture that moves in that step (the `.k`/`.dw` parts whose motion falls in the step), at most 2.2× closer than the whole picture; when that part spans nearly the whole width it shows the whole picture. Where the automatic frame is wrong, give the steps section `focus: [[x, y, w, h] | 'all' | null, …]`, one per step in the picture's own units (`null` = automatic, `'all'` = the whole picture). `camera: false` on a section, or `phoneCamera: false` on the piece, turns it off (rarely right). Tour at 390 × 844 to see it.
- **No bubble fonts.** Avoid bubble and rounded display faces (Baloo, Fredoka, Bagel Fat One, Lilita One, M PLUS Rounded and the like): they look childlike and cartoony. Once in a while is fine for a playful piece below Tone 4; never from Tone 5 up.
- **Keep pictures and labels clear of the word boxes:** at least 24 px between a label and a card, and never put a picture on the same side as the card that would cover it (check every page where the card switches sides).
- **The last section behaves like the others** (its heading locks at the top while its picture is pinned), and the summary at the end clears the last section's heading.
- **A button that can't work in a viewer says so.** Printing, downloading and full screen can be blocked inside another site's frame: try, then tell the reader what to do instead; never fail silently.
- **No display font twice** among the pieces you make; the same goes for a look family (old paper with a serif is the usual trap).
- **Word-heavy texts are fine:** don't cut the document's words to make room for pictures.

## The brief (template for `brief.md`)
```
# Brief: <title>
- **Look:** <the world it's drawn in, and why it fits> — palette (4-6 colours, hex), fonts (1-2 Google Fonts), drawing language (line, fill, texture), page colours per section (no beige by habit; at most one or two dark sections).
- **Method per section:**
  - Hero: <the one picture that sums it up; what the mouse does>
  - 1 <heading>: <the structure drawn, and what changes at each card>
  - …
  - Finale: <a small closing picture>
```

## Before you start
`va doctor` checks Node.js 20+, the workspace, browser control and a Chrome-type browser, and prints the fix for anything missing (`va setup` sets up most of it).
