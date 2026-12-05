// verify-sources: check every quote in a text's sources.json word for word against the live page.
//   node library/verify-sources.mjs <text id>
// Fetches each source's url, strips the HTML, normalises spaces, quotes and dashes, and looks for the quote.
// Exit 1 if any quote isn't found (or a page can't be fetched). Books (no url) are listed, not checked.
import { readFileSync } from 'fs';
import { join } from 'path';
import { workspace, pieceDir } from './lib/env.mjs';
const id = process.argv[2];
if (!id) { console.error('usage: node library/verify-sources.mjs <text id>'); process.exit(2); }
const dir = pieceDir(id, workspace());
if (!dir) { console.error(`no piece "${id}" in the workspace (${workspace()})`); process.exit(2); }
const { sources } = JSON.parse(readFileSync(join(dir, 'sources.json'), 'utf8'));
const norm = (t) => t.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<sup[\s\S]*?<\/sup>/gi, '').replace(/<\/?(a|b|i|em|strong|span|abbr|code|small)\b[^>]*>/gi, '').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;|&#34;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[—–‑]/g, '-').replace(/\s+/g, ' ').replace(/ ([,.;:)!?])/g, '$1').replace(/\( /g, '(').toLowerCase();
const pages = {};
let bad = 0;
for (const s of sources) {
  if (!s.url) { console.log(`book  ${s.id}: ${s.title} (not checked online)`); continue; }
  if (!s.quote) { console.log(`no quote  ${s.id}`); continue; }
  try {
    pages[s.url] ??= norm(await (await fetch(s.url, { headers: { 'user-agent': 'Mozilla/5.0 (source check)' } })).text());
    const ok = pages[s.url].includes(norm(s.quote).trim());
    console.log(`${ok ? 'ok   ' : 'FAIL '} ${s.id}: “${s.quote.slice(0, 70)}”`);
    if (!ok) bad++;
  } catch (e) { console.log(`FAIL  ${s.id}: can't fetch ${s.url} (${e.message})`); bad++; }
}
process.exit(bad ? 1 : 0);
