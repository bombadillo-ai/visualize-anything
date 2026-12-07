# Visualize Anything

Turn any text into a page of words and moving pictures.

Give Claude Code a document, some notes, a recipe or a transcript and say "visualize this". You get one self-contained web page. The text is kept, section by section, and beside each section is a picture drawn in code. The picture shows the idea under the words, a scale, a 2×2, a timeline, a cycle or a map, and it changes as you scroll.

Every piece gets its own look, chosen because it fits the text. Some examples: the prisoner's dilemma as a noir police procedural, compound interest as a 1930s Art Deco bank poster, the water cycle as a torn-paper picture book.

**Examples:** https://visualize-anything.bombadillo-ai.com

## Install

In Claude Code:

```
/plugin marketplace add bombadillo-ai/visualize-anything
/plugin install visualize-anything@bombadillo-ai
```

Then say "visualize this" and paste a text, or ask "what can Visualize Anything do?".

You need **Node.js 20 or newer** and a **Chrome-type browser** (Google Chrome, Chromium, Microsoft Edge or Brave). The browser is used to check pieces and take screenshots. On the first run, Claude runs `va doctor`, which says what's missing and how to fix it. It then runs `va setup`, which makes your workspace and installs what the scripts need.

## How it works

1. **The document.** Claude asks whether your text is final. If it's notes or a ramble, Claude first writes a clean document from it, and you approve it.
2. **The board.** Claude proposes a style, three possible looks and the picture for each section. The board also has four sliders: Art, Creativity, Motion and Tone (playful to professional), plus a switch for memes. In the Claude desktop app and on claude.ai this appears as a card with real controls. In a terminal it appears as text.
3. **The build.** Claude writes the piece by the recipe in `skills/visualize-anything/RECIPE.md`. It then builds the piece and runs the automatic checks (labels clipped or overlapping, motion that isn't finished in time, every sentence present, nothing loaded from outside). Finally it looks at screenshots on a wide screen and a phone, three passes.
4. **The page.** You get `build/pieces/<id>/index.html`, which works offline apart from fonts.

Page styles, chosen by what the reader will do with the page: to read it through, **scrolling story** (the default), **storybook**, **slide deck**, **pamphlet** (prints to a sheet), **infographic poster** and **mixed**; to get it done, **checklist** (ticks are saved) and **project brief**; to choose, **options** and **path finder**; to look it up, **catalogue**; to explore, **explorer**; to keep track, **tracker**; to learn it, **flashcards**.

## Your workspace

Pieces are made in `~/Visualize Anything/` (or the folder you choose with `--home`):

```
pieces/<id>/     your pieces: document.md, brief.md, piece.js, scenes.js, sources.json
examples/<id>/   thirteen examples, one per style and then some
kit/, shells/    the drawing kits and page styles
                 (kit/, shells/ and examples/ are replaced by `va setup` on each update: copy an example into pieces/ to change it)
build/           built pages, screenshots
```

Your pieces stay on your computer. Nothing is uploaded unless you ask Claude to publish one.

## The `va` tool

```
va doctor            what's here and what's missing
va setup [--browser] make the workspace; --browser downloads Chrome for Testing (~150 MB) if you have no browser
va new <id>          start a piece
va build <id>        build it
va check <id>        the automatic checks
va sources <id>      check every quoted source against the live page
va tour <id> [w h]   screenshots of every step
va open <id>         open the built page
va routing           which model each helper runs on
va config routing <owner|no-fable|session> [role=model]
```

On Windows, use `node bin/va.mjs` in place of `va`.

## Models

Claude, the lead in your session, talks to you and makes the judgement calls. Four helpers come with the plugin:

| Helper | Does | Model |
|---|---|---|
| planner | writes the brief: the look, and the picture for each section | Fable |
| builder | builds the piece and runs the checks | Sonnet |
| reviewer | reviews the built piece before you see it | Fable |
| scout | finds sources and copies quotes word for word | Haiku |

Fable costs about twice as much as Opus and isn't available on every account. Change the setup with:
- `va config routing no-fable`: Opus plans and reviews instead.
- `va config routing session`: every helper uses your session's model.
- One role at a time, e.g. `va config routing reviewer=opus`.

If a helper runs on a different model than the one asked for, Claude tells you rather than carrying on quietly. The lead works best on Opus at high effort; switch with `/model`.

## Cost and time

A careful piece is a long session: often an hour of the model's work, sometimes more. On a pay-as-you-go plan, that costs money. Nothing paid happens beyond the model itself. Painted or photo pictures are never generated unless you ask, and you see the price first.

## Licence

MIT. Copyright (c) 2026 Michael Collins Allers.
