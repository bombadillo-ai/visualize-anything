---
name: visualize-anything
description: Turn any text (a document, notes, a recipe, an explainer, a transcript, a how-to) into a Visualize Anything piece, a self-contained web page where code-drawn pictures and the words are woven together and the pictures move as the reader goes. Use when someone says "visualize this", "make this visual", "turn this into a piece", "Visualize Anything this", or hands over a text and asks for an illustrated, animated page instead of a summary. Also use when someone asks what Visualize Anything can do, how it works, or for its help, options or menu.
---

# Visualize Anything: any text in, a piece out

The piece is one self-contained web page: a written text, section by section, each section beside a picture drawn in code that shows the idea underneath the words and changes as the reader goes. Follow the method and its rules exactly; they come from pieces that were graded and revised many times.

## Where things are
- **The tool:** `node "${CLAUDE_PLUGIN_ROOT}/bin/va.mjs"` (below, `va`). Always call it this way, with the quotes: it works on macOS, Windows and Linux.
- **The workspace**, where pieces are made: `~/Visualize Anything/` unless the person chose another folder (then add `--home "<folder>"` to every `va` call). `va where` prints it. Inside: `pieces/<id>/` (the person's pieces), `examples/<id>/` (the examples), `kit/` (drawing kits), `shells/` (page styles), `build/` (built pages).
- **The method:** `${CLAUDE_SKILL_DIR}/RECIPE.md` (how to build a piece), `${CLAUDE_SKILL_DIR}/STYLES.md` (the page styles), `${CLAUDE_SKILL_DIR}/RULES.md` (the board: sliders, tone, the bar). Read RECIPE.md and RULES.md before the first piece of a session.

**If `va` won't start** ("node: No such file or directory", "node: command not found" or "va: command not found"), Node.js isn't installed or isn't on the PATH: say so in plain words and give the fix, install Node.js 20 or newer from https://nodejs.org (on a Mac with Homebrew: `brew install node`), then open a new terminal and try again. Don't try to build without it. **Before the first build in a session, run `va doctor`.** It checks Node.js 20+, the workspace, the browser-control package and a Chrome-type browser (Chrome, Chromium, Edge or Brave), and prints the fix for anything missing. If the workspace or browser control is missing, offer `va setup` (it makes the workspace, copies the kit, page styles and examples, and installs browser control; the person's own pieces are never touched). If no browser is found, offer `va setup --browser`, which downloads Chrome for Testing (about 150 MB): ask first. Say what's missing in plain words.

A full piece takes a long session (often an hour of careful work). Say so once, before the first build.

## Models and helpers
Four helpers come with the plugin. Each is called with the Agent tool, `subagent_type` as below, and **always with the `model` that `va routing --json` gives for its role** (leave `model` out when it says `inherit`). Run `va routing --json` once per session, before the first helper.
| Helper | `subagent_type` | Does | Default model |
|---|---|---|---|
| planner | `visualize-anything:va-planner` | writes the brief from the document and the board | Fable |
| builder | `visualize-anything:va-builder` | builds the piece by the recipe until the checks pass | Sonnet |
| reviewer | `visualize-anything:va-reviewer` | reviews the built piece, returns ranked fixes | Fable |
| scout | `visualize-anything:va-scout` | finds sources and copies quotes word for word | Haiku |

- **Say the routing once, at the start of a run**, in one line: the model you (the lead) are on, and the helpers' models, e.g. "I'm on Opus; plans and reviews on Fable, building on Sonnet, look-ups on Haiku." The lead does best on Opus at high effort; if you're on a smaller model, say so in that line and that `/model` changes it. Fable costs about twice Opus: say that in the same line when the routing uses it.
- Helpers don't see this skill's paths. **Give each one, in its prompt:** the workspace folder (`va where`), the piece id, the full `va` command (`node "${CLAUDE_PLUGIN_ROOT}/bin/va.mjs"`, plus `--home "<folder>"` if one is in use), and the full paths of `${CLAUDE_SKILL_DIR}/RECIPE.md`, `STYLES.md` and `RULES.md`.
- **No silent fallback.** Every helper's reply starts with `Model: …`. If it differs from the model you asked for (an account may block Fable and quietly run another model), tell the person which model actually planned or reviewed, and offer `va config routing no-fable` (Opus plans and reviews) or `va config routing session` (every helper on the session's model). Don't change the routing without their yes.
- If the Agent tool isn't available, do the helpers' work yourself and say so.

## 0. The menu: how it works, what's possible
The skill's screens are in `${CLAUDE_SKILL_DIR}/menu/`. Draw them with the inline visual tool where you have one (a `show_widget` tool: load its guide once with `read_me`, module `mockup`); paste the file's contents as the widget unchanged. Their buttons send you messages that start with "Visualize Anything:"; answer each as below.
- **At the start of a run**, draw `menu/start.html` first: a strip with "Visualize a document", "How it works" and "Examples online". If the person already handed over a text, draw the strip and go straight on to step 1 in the same reply.
- **"How it works", "what's possible", `help`, `options`, `menu`**, or "back to the menu": draw the menu (`home.html`: the four steps, the page styles, the picture types, the settings board) with the loader below.
- **"Show me all the picture types"**: draw `pictures.html` with the loader below.
- **The loader.** The two big screens aren't pasted: the widget fetches them from this plugin's own release on GitHub (jsDelivr), which saves tens of thousands of characters each time. Draw this as the widget, exactly, with `FILE` replaced by `home.html` or `pictures.html`:
  ```html
  <h2 class="sr-only">The Visualize Anything menu</h2><div id="va-menu" style="font-size:14px;color:var(--text-secondary);padding:1rem 0">Loading the menu…</div><script>(async()=>{const el=document.getElementById('va-menu');try{const r=await fetch('https://cdn.jsdelivr.net/gh/bombadillo-ai/visualize-anything@v0.3.0/skills/visualize-anything/menu/FILE');if(!r.ok)throw 0;el.style.cssText='';el.innerHTML=await r.text();el.querySelectorAll('script').forEach(o=>{const n=document.createElement('script');n.textContent=o.textContent;o.replaceWith(n)})}catch(e){el.innerHTML='The menu could not load here. <button onclick="sendPrompt(\'Visualize Anything: show FILE without loading\')">Show it anyway ↗</button>'}})();</script>
  ```
  If that button comes back ("show … without loading"), paste `${CLAUDE_SKILL_DIR}/menu/<file>` as the widget unchanged instead.
- **"Open an example of the <style> style"**: `va build <id>` if `build/pieces/<id>/` isn't there yet, then `va open <id>`: scrolling story `water-cycle`, storybook `prisoners-dilemma-storybook`, pamphlet `negroni-pamphlet`, slide deck `short-meeting-deck`, checklist `backup-321`, infographic poster `compound-interest-poster`, mixed `constitution`, project brief `tool-library-brief`, options `rainy-saturday-options`, path finder `three-knots-pathfinder`, catalogue `picture-types-catalogue`, explorer `nutrition-label-explorer`, tracker `moving-house-tracker`, flashcards `moon-phases-flashcards`. Say in one line what to look for.
- **"I want to visualize a document"**: ask for it (paste, a file, a path or a link).
- **Without an inline visual tool** (a plain terminal), print the menu as text: the four steps, the styles with one line each, the picture-type groups, the board, and the examples site, then the same choices as numbered options.

## 1. Step zero: a document that stands on its own
**First, always ask whether the text is final**, even when the person just says "visualize this": "Is this text final, or would you like to revise it first? I can also tighten it, fix unclear terms, or turn notes into a clean document." Final means build from it word for word; revise means work on the document with them until they say it's right. Point out any acronym, code or term a newcomer wouldn't know, and ask what it means rather than guess.

Make the piece's folder with `va new <id>` (`<id>` is a short name in lower case with dashes). If the text already reads well on its own (a document, an article, a recipe), it is the document: save it as `pieces/<id>/document.md` unchanged apart from headings (give it a `#` title, and turn run-in headings such as "The board. The simplest board…" into `##` headings, keeping every word). If it's an idea, a ramble, notes or a transcript, first write the document: a clear text a person could hand to a colleague, in sections with headings, keeping every fact and qualifier and adding none. Show it to the person and ask if it's right before building, unless they've said to go ahead without asking.

**Private material** (anything marked confidential or personal, or that the person says is private) stays on this computer: never commit it to a git repository, and publish it only to a private link, and only if the person asks.

## 2. The board card: show your picks, with reasons
Before you build, show a short card with:
- **Style: propose one; don't wait to be told.** Pick by *what the reader will do with the page* (STYLES.md, "Families"): read it through (**scrolling story**, the default; **storybook** for a story or fable; **slide deck** for a talk, meeting or process in stages; **pamphlet** for a printable sheet with lots of words, recipes and guides; now and then an **infographic poster** for numbers and **mixed** for long many-part texts), get it done (**checklist**; **project brief** for a plan on one page), choose (**options** to compare whole plans; **path finder** for "which one do I need?" or "what if my case is…"), look it up (**catalogue**), explore (**explorer**, one thing made of parts), keep track (**tracker**, jobs that move along over days), learn it (**flashcards**). Rules that win over a good fit: no storybook at Tone 7 or more, or for work documents; at Tone 9-10 use story, deck or pamphlet. Give your top three with your own rough estimate of how well each fits (whole numbers adding to about 100; they are your judgement, not a measurement) and one reason each.
- **Look:** the drawing world you'll use, and *why it fits this text* (the prisoner's dilemma became a noir police procedural; compound interest became a 1930s Art Deco bank poster; the water cycle became a torn-paper collage picture book). Pick a look none of the examples used, and no rounded "bubble" display fonts (Baloo, Fredoka, Lilita and the like) except once in a while below Tone 4. Their looks: torn-paper collage (water cycle), 1970s game-show set (Monty Hall), the medium moving with history (AI history), quill on parchment with wax seals (constitution), library card catalogue (backup), noir procedural turning into a game board (prisoner's dilemma), Milan aperitivo poster (Negroni), German industrial design (meeting), Art Deco bank poster (compound interest), a tool-library project sheet (project brief), a rainy-day plan board (options), nautical rope-work plates (three knots and its path finder), a food-label explorer (nutrition label), a moving-day tracker, a picture-type catalogue, and the Moon in phases (flashcards). Also avoid any look the person's own earlier pieces used (their `brief.md` files in `pieces/*/`).
- **Pictures:** for each section, the structure you'll draw (a scale, a 2×2, a timeline, a cycle, a tree, a ratio, a taxonomy, a before-and-after, a map) and in one phrase what it shows.
- **Art / Creativity / Motion:** 1 to 10 each (default 7 / 7 / 7). Art: how much the pictures carry. Creativity: how inventive the central idea is. Motion: how much moves.
- **Tone:** 1 (playful) to 10 (business professional). Propose it from the text and say why: a work document 7-8, a children's story or a recipe 3-4, a general explainer 5. From 7 up, follow the "Tone" rules in RULES.md.
- **Memes:** off by default; a switch, not a slider. When on, use a few meme *formats* redrawn in the piece's own look (never the original photo or a real person's face).

**Show the card the same way every time.**
- **If you have an inline visual tool:** draw `${CLAUDE_SKILL_DIR}/board-card.html` as the widget, filling every `{{…}}` slot: `READ_LINE` (e.g. "I read your document · 6 sections, 1,400 words"), `STYLE_n_NAME`, `STYLE_n_PCT` and `STYLE_n_WHY` for your three styles (your pick as style 1; the odds as whole numbers; one sentence each), three candidate looks (`LOOK_n_NAME`, a one-sentence `LOOK_n_WHY`, and `LOOK_n_SVG`, a small thumbnail drawn in that look: `<svg viewBox="0 0 100 56" width="100%" height="56" role="img" aria-label="…">`, flat shapes in the look's colours, no text), with your pick as look 1; `SECTION_ROWS` (one `<tr><td style="color:var(--text-secondary);padding:3px 8px 3px 0;vertical-align:top">Heading</td><td style="padding:3px 0">the picture, one phrase</td></tr>` per section); `ART`, `CREATIVITY`, `MOTION`, `TONE`; `PRIVACY_LINE` ("Stays on this computer" or "Private: kept out of git"). Escape `&`, `<`, `>` and `"` in filled text. Change nothing else in the template. The person moves the sliders, picks a look, flips Memes, then presses **Build it**, which sends you "Build it with these settings: …": take those as the board and build. "Change something" sends their current settings with their note.
- **Otherwise** (a plain terminal), print the same card as text in a code block, sliders as bars:
  ```
  Here's what I'd make · Scrolling story 64%   (also: Pamphlet 22% · Slide deck 9%)
  Look: a railway signal box. Your text is about timing and handoffs…
  Also possible: blueprint · cut paper
  Opening      a signal box at dusk; the levers move with the scroll
  Goals        …
  Art          ▰▰▰▰▰▰▰▱▱▱ 7
  Creativity   ▰▰▰▰▰▰▰▱▱▱ 7
  Motion       ▰▰▰▰▰▰▰▱▱▱ 7
  Tone         ▰▰▰▰▰▱▱▱▱▱ 5
  Memes        off
  ```
  and ask: say "go", or change any line.

If you've been told not to stop and ask, write the card to `pieces/<id>/board.md` instead and carry on.

## 3. The brief: the planner writes it
Call the **planner** with the board as the person settled it. Save what it returns as `pieces/<id>/brief.md` (it follows the template at the end of RECIPE.md: the look, palette, fonts, the one device, the picture for each section, page colours). Read it: if it changes the board or adds anything the document doesn't say, fix that before building. If the planner says the document needs answers first, ask the person.

**Sources:** where the document states outside facts, call the **scout** with the list of facts. Write what it finds to `pieces/<id>/sources.json` (`{ "sources": [ … ] }`) and run `va sources <id>`: every quote must pass. A fact with no source found stays unmarked; tell the person.

## 4. Build it by the recipe: the builder, then the reviewer
Call the **builder**. It follows RECIPE.md from "Read first" to the end (and STYLES.md for other styles), writes `piece.js` and `scenes.js` in `pieces/<id>/`, and loops build, check, tour until the checks pass. When it reports, run `va check <id>` yourself and look at a few tour screenshots. Then call the **reviewer**, and fix what it ranks highest (yourself, or by sending the builder the fixes). Re-check after every round; stop when the reviewer says it's ready or after two review rounds, and tell the person what's left.

If you build it yourself (no Agent tool), the steps are: write `piece.js` and `scenes.js` in `pieces/<id>/`, then
```
va build <id>
va check <id>        # must pass
va tour <id>          # screenshots at 1440 × 900, into build/tours/<id>-1440
va tour <id> 390 844  # and on a phone
```
Look at the screenshots, one at a time. Do three passes of: write down the three weakest things in `notes.md`, fix them, rebuild, re-check, re-tour. Hold the bar in RECIPE.md: every picture fits what its card says at that moment, is finished when its card is centred, and never contradicts or adds to the document. Don't edit `kit/` or `shells/` (`va setup` replaces them); if you need something they lack, draw it in your own `scenes.js`.

## 5. Hand it over
- The page is `build/pieces/<id>/index.html` in the workspace (`va open <id>` opens it), and `artifact.html` beside it is the same page made for publishing.
- If the session can publish artifacts and the person wants a link, publish `artifact.html` privately and give the link. Otherwise give the file path.
- Every page ends with a small credit line, drawn by the page style: "Made with Visualize Anything" and a link to https://visualize-anything.bombadillo-ai.com. No copyright notice is added: the piece belongs to whoever made it. Leave the line in unless the person asks to remove it.
- Say in two or three lines what the look is and why, and what you're least sure of.

## Rules that never bend
- Words stay real text; the document is the source of truth; no invented facts, numbers, quotes or names.
- Sources: where the text states an outside fact, the phrase is the link (`fx()` from `kit/sources.js`, sources in `pieces/<id>/sources.json`). Every quote is copied word for word from the live page and checked with `va sources <id>`.
- No likenesses of real people, no logos or brand artwork.
- No paid picture generation without quoting the price first and getting a yes.
- Physical how-tos (recipes, cocktails): code-drawn pictures carry the method, but say that real-looking pictures of the key steps and the finished result are still needed, and list them.
