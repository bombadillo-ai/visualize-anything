#!/usr/bin/env node
// Build a finished piece: <workspace>/pieces/<id>/piece.js (or examples/<id>) → <workspace>/build/pieces/<id>/index.html
// (one self-contained page). The workspace is this library/ here, ~/Visualize Anything for others (lib/env.mjs).
//   node library/build-piece.mjs water-cycle [more ids…]
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { workspace, pieceDir } from './lib/env.mjs';
const ws = workspace();
let bad = 0;
for (const id of process.argv.slice(2)) {
  const dir = pieceDir(id, ws);
  if (!dir || !existsSync(path.join(dir, 'piece.js'))) { console.error(`no piece.js for "${id}" in ${path.join(ws, 'pieces')} or ${path.join(ws, 'examples')}`); bad++; continue; }
  const piece = (await import(pathToFileURL(path.join(dir, 'piece.js')).href)).default;
  // the shell from the same tree as the piece, so both use the same copy of the kit
  const shell = (await import(pathToFileURL(path.join(dir, '..', '..', 'shells', piece.style + '.js')).href)).default;
  const html = await shell(piece);
  const out = path.join(ws, 'build', 'pieces', id);
  mkdirSync(out, { recursive: true });
  writeFileSync(path.join(out, 'index.html'), html);
  // The artifact copy: the same page without its own html/head/body skeleton (the publisher adds one).
  const head = html.match(/<head>([\s\S]*?)<\/head>/)[1].replace(/<meta charset="utf-8">|<meta name="viewport"[^>]*>/g, '');
  const bodyIn = html.match(/<body>([\s\S]*)<\/body>/)[1];
  writeFileSync(path.join(out, 'artifact.html'), head + '\n' + bodyIn);
  // what the checker and the library need to know: the page style, and which text it tells (a style variant names its base text)
  // saves: the style remembers the reader's marks (library/styles.json), so check-piece tests that a mark survives a reload
  const stylesFile = path.join(dir, '..', '..', 'styles.json');
  const saves = existsSync(stylesFile) && !!(JSON.parse(readFileSync(stylesFile, 'utf8')).styles.find((x) => x.id === piece.style) || {}).saves;
  writeFileSync(path.join(out, 'meta.json'), JSON.stringify({ id, style: piece.style, text: piece.text || id, title: piece.title, saves }, null, 1));
  console.log(`${path.relative(process.cwd(), path.join(out, 'index.html'))}  ${(html.length / 1024).toFixed(0)} KB`);
}
process.exit(bad ? 1 : 0);
