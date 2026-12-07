// check-piece: the automatic checks every piece must pass before a person sees it.
//   node library/check-piece.mjs <id> [--json] [--shots <dir>]
// Renders library/build/pieces/<id>/index.html in Chrome at 1440×900 and 390×844, with every scene at its finished
// frame (p = 1), and fails on:
//   - console errors or page errors
//   - requests to anything but the page itself and Google Fonts (pieces must work offline apart from fonts)
//   - SVG text clipped by its picture's edge
//   - SVG labels that overlap each other (a covered label)
//   - the timing rule broken: in a steps section with n cards, card k is centred at p = (k + 0.5) / n, so a motion that
//     starts in step k must finish by (k + 0.45) / n (fails if still moving when the card is centred; warns in between)
//   - the built artifact over the size budget (900 KB)
// And warns on labels rendered smaller than 7 px on the phone, and (story and mixed) on any step whose pinned picture has
// under 80% of its labels in view at 9 px or more on a 390 × 844 phone (lib/phone-labels.mjs). Exit code 1 if anything fails.
// Page styles other than the scrolling story (library/STYLES.md) also get:
//   - every sentence of the text's document.md present with scripts OFF (a style variant reads its base text's document)
//   - no sideways overflow on the phone (unless <html data-sideways>), the Motion switch present, outside links only
//     to pages listed in the text's sources.json
//   - the motion audit: for every beat the page registers (window.__va), the picture must visibly change while it
//     builds (fails under 5% of its pixels changed, warns under 9%) and take at least a second to do it (no jumps)
//   - per style: deck and storybook step with the arrow keys; the pamphlet prints to at most 2 pages at Letter and A4
//     (warns at 2); the checklist keeps a tick after a reload and its reset clears it
import { createRequire } from 'module';
import { readFileSync, statSync, existsSync, mkdirSync, writeFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { launch, workspace, pieceDir } from './lib/env.mjs';
import { phoneLabels } from './lib/phone-labels.mjs';
import { HOUSE } from './kit/page.js';

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
const asJson = args.includes('--json');
const shotsDir = args.includes('--shots') ? args[args.indexOf('--shots') + 1] : null;
if (!id) { console.error('usage: node library/check-piece.mjs <id> [--json] [--shots dir]'); process.exit(2); }
const ws = workspace();
const dir = join(ws, 'build/pieces', id);
const page = join(dir, 'index.html');
if (!existsSync(page)) { console.error(`not built: ${page} (run node library/build-piece.mjs ${id})`); process.exit(2); }
const meta = existsSync(join(dir, 'meta.json')) ? JSON.parse(readFileSync(join(dir, 'meta.json'), 'utf8')) : { style: 'story', text: id };
const textId = meta.text || id, style = meta.style || 'story';
const textDir = pieceDir(textId, ws) || join(ws, 'pieces', textId);
const docFile = join(textDir, 'document.md');

const fails = [], warns = [];
const fail = (m) => fails.push(m), warn = (m) => warns.push(m);

const art = join(dir, 'artifact.html');
if (existsSync(art)) { const kb = statSync(art).size / 1024; if (kb > 900) fail(`size: artifact.html is ${Math.round(kb)} KB (budget 900 KB)`); }

const browser = await launch();
for (const [w, h, name] of [[1440, 900, 'desktop'], [390, 844, 'phone']]) {
  const p = await browser.newPage();
  const errs = [], outside = new Set();
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push(e.message));
  await p.setRequestInterception(true);
  p.on('request', (r) => {
    const u = r.url();
    if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:') || /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u)) return r.continue();
    outside.add(u.slice(0, 120)); r.abort();
  });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await p.goto(pathToFileURL(page).href, { waitUntil: 'networkidle0', timeout: 60000 });
  await p.evaluate(() => document.fonts && document.fonts.ready);
  // every scene to its finished frame, motion off (so loops rest)
  const res = await p.evaluate(() => {
    document.documentElement.classList.remove('motion-on'); document.body.classList.remove('motion-on');
    document.querySelectorAll('.scene').forEach((s) => s.style.setProperty('--p', '1'));
    const out = { clipped: [], overlaps: [], tiny: 0, tinyEx: [], timing: [], late: [] };
    const svgs = [...document.querySelectorAll('.scene svg')].filter((s) => !s.parentElement.closest('svg'));
    svgs.forEach((svg, si) => {
      const vb = svg.viewBox.baseVal, box = svg.getBoundingClientRect();
      if (!vb || !box.width) return;
      const sc = box.width / vb.width;
      const sec = svg.closest('section,header'); const where = (sec && (sec.querySelector('h2,h1')?.textContent || '').trim().slice(0, 40)) || `svg ${si}`;
      const texts = [...svg.querySelectorAll('text')].filter((t) => {
        const cs = getComputedStyle(t); if (cs.display === 'none' || cs.visibility === 'hidden') return false;
        let e = t; while (e && e !== svg) { if (+getComputedStyle(e).opacity < 0.2) return false; e = e.parentElement; } return t.textContent.trim().length > 0;
      });
      const rects = texts.map((t) => ({ t: t.textContent.trim().slice(0, 40), r: t.getBoundingClientRect(), fs: parseFloat(t.getAttribute('font-size') || getComputedStyle(t).fontSize) }));
      for (const { t, r, fs } of rects) {
        if (r.width === 0) continue;
        if (r.left < box.left - 2 || r.right > box.right + 2 || r.top < box.top - 2 || r.bottom > box.bottom + 2) out.clipped.push(`${where}: “${t}”`);
        if (fs * sc < 7) { out.tiny++; if (out.tinyEx.length < 4) out.tinyEx.push(`${where}: “${t}” ${(fs * sc).toFixed(1)}px`); }
      }
      // overlaps between labels in the same picture (ignore tiny overlaps and identical boxes)
      for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i].r, b = rects[j].r;
        const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left), iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ix > 3 && iy > 3 && rects[i].t !== rects[j].t) { const area = ix * iy, small = Math.min(a.width * a.height, b.width * b.height); if (area > 0.3 * small) out.overlaps.push(`${where}: “${rects[i].t}” × “${rects[j].t}”`); }
      }
    });
    // motions that do nothing (from = to): usually a mistake that leaves something visible too early
    out.noop = [];
    document.querySelectorAll('.k').forEach((el) => { const st = el.getAttribute('style') || ''; const g = (k) => (st.match(new RegExp('--' + k + ':\\s*([-\\d.]+)')) || [])[1];
      if (['x', 'y', 'r', 's', 'sx', 'o'].every((k) => g(k + '0') === g(k + '1'))) { const sec = el.closest('section,header'); out.noop.push(((sec && sec.querySelector('h2,h1')?.textContent) || '').trim().slice(0, 40)); } });
    // cards: start with a capital (or a quote/number) and don't end mid-sentence
    out.cards = [];
    document.querySelectorAll('.card').forEach((c) => { const t = c.textContent.trim(); if (!t) return; if (/^[a-z](?![A-Z])/.test(t) || /[,;:]$/.test(t)) out.cards.push(t.slice(0, 50) + (t.length > 50 ? '…' : '')); });
    // numbers in pictures, for a person to check against the document
    out.nums = [...new Set([...document.querySelectorAll('.scene svg text')].map((t) => t.textContent).join(' ').match(/\$?\d[\d,.]*%?/g) || [])];
    // the timing rule, for steps sections
    document.querySelectorAll('.steps-sec').forEach((sec) => {
      const n = sec.querySelectorAll('.step').length; const where = (sec.querySelector('h2')?.textContent || '').trim().slice(0, 40);
      if (!n) return;
      sec.querySelectorAll('.stage .k, .stage .dw').forEach((el) => {
        const st = el.getAttribute('style') || ''; const a = parseFloat((st.match(/--a:\s*([\d.]+)/) || [])[1]), b = parseFloat((st.match(/--b:\s*([\d.]+)/) || [])[1]);
        if (!(b > a)) return;
        // a motion that starts just before a card's window belongs to that card
        const k = Math.min(n - 1, Math.max(0, Math.floor((a + 0.04) * n))), soft = (k + 0.45) / n + 0.006, hard = (k + 0.5) / n + 0.004;
        const msg = `${where}: motion ${a.toFixed(2)}–${b.toFixed(2)}, card ${k + 1} of ${n} is centred at ${((k + 0.5) / n).toFixed(3)}`;
        if (b > hard) out.timing.push(msg); else if (b > soft) out.late.push(msg);
      });
    });
    return out;
  });
  const uniq = (a) => [...new Set(a)];
  if (errs.length) fail(`${name}: console errors: ${uniq(errs).slice(0, 5).join(' | ')}`);
  if (outside.size) fail(`${name}: outside requests: ${[...outside].slice(0, 5).join(' , ')}`);
  if (name === 'desktop') {
    uniq(res.clipped).forEach((c) => fail(`clipped label: ${c}`));
    uniq(res.overlaps).forEach((c) => fail(`overlapping labels: ${c}`));
    uniq(res.timing).forEach((c) => fail(`timing: ${c}`));
    uniq(res.late).forEach((c) => warn(`timing (ends within 0.05 of centre): ${c}`));
    uniq(res.noop).forEach((c) => fail(`motion that does nothing (from = to) in: ${c || 'hero'}`));
    res.cards.forEach((c) => fail(`card starts lowercase or ends mid-sentence: “${c}”`));
    { const doc = existsSync(docFile) ? readFileSync(docFile, 'utf8').replace(/,/g, '') : '';
      const missing = res.nums.filter((n) => { const bare = n.replace(/[$,%]/g, '').replace(/\.$/, ''); return doc && bare.length > 1 && !doc.includes(bare); });
      if (missing.length) warn(`numbers in pictures not found in document.md (check they're derived): ${missing.slice(0, 15).join(' ')}`); }
  } else if (res.tiny) warn(`phone: ${res.tiny} labels under 7 px, e.g. ${res.tinyEx.join('; ')}`);
  if (shotsDir) { mkdirSync(shotsDir, { recursive: true }); await p.screenshot({ path: join(shotsDir, `${id}-${name}-top.png`) }); }
  await p.close();
}

// the document's sentences (headings, the note under the title and rules skipped; table cells one by one) and the outside
// links the piece may use (its text's sources.json)
function docSentences(report = fail) {
  const norm = (t) => t.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[—–]/g, '-').replace(/\*\*|__|`/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').toLowerCase().replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
  // the sentences of the document: headings, the italic note under the title and rules are skipped; table cells are checked one by one
  const sentences = [];
  if (existsSync(docFile)) {
    let prose = [];
    const flush = () => { prose.join(' ').split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter((x) => norm(x).length > 2).forEach((x) => sentences.push(x)); prose = []; };
    for (const raw of readFileSync(docFile, 'utf8').split('\n')) {
      const l = raw.trim();
      if (/^#+\s*(proposed look|notes? for|for [a-z]+\s*$)/i.test(l)) break;   // the maker's notes at the end are not page text
      if (!l || l.startsWith('#') || /^-{3,}$/.test(l) || (l.startsWith('*') && l.endsWith('*') && !l.startsWith('* '))) { flush(); continue; }
      if (l.startsWith('|')) { flush(); if (/^\|[\s:|-]+\|$/.test(l)) continue; l.split('|').map((c) => c.trim()).filter((c) => norm(c).length > 1).forEach((c) => sentences.push(c)); continue; }
      const item = l.replace(/^(\d+\.|[-*•])\s+/, '');
      if (item !== l) { flush(); prose.push(item); flush(); } else prose.push(l);
    }
    flush();
  } else report(`no document: ${docFile}`);
  let allowed = [];
  const srcFile = join(textDir, 'sources.json');
  if (existsSync(srcFile)) allowed = (JSON.parse(readFileSync(srcFile, 'utf8')).sources || []).map((x) => x.url).filter(Boolean);
  // the credit line's own links (kit/page.js HOUSE) are not source links
  allowed.push(HOUSE.site, ...(HOUSE.owner ? [HOUSE.ownerSite] : []));
  return { norm, sentences, allowed };
}

// words with scripts off: every sentence of the document must be on the page (report = fail or warn)
async function wordsCheck(norm, sentences, report) {
  { const p = await browser.newPage(); await p.setJavaScriptEnabled(false); await p.setViewport({ width: 1440, height: 900 });
    await p.goto(pathToFileURL(page).href, { waitUntil: 'load', timeout: 60000 });
    const text = norm(await p.evaluate(() => document.body.innerText));
    const missing = sentences.filter((x) => !text.includes(norm(x)));
    missing.slice(0, 12).forEach((x) => report(`no script: sentence missing or changed: “${x.slice(0, 90)}”`));
    if (missing.length > 12) report(`no script: ${missing.length - 12} more sentences missing`);
    await p.close(); }
}

// ---------- the scrolling story: the same words and links checks, as warnings for now (round two, 4 Dec 2026) ----------
if (style === 'story') {
  const sw = (m) => warn('story (warning for now): ' + m);
  const { norm, sentences, allowed } = docSentences(sw);
  if (sentences.length) await wordsCheck(norm, sentences, sw);
  const p = await browser.newPage(); await p.setViewport({ width: 1440, height: 900 });
  await p.goto(pathToFileURL(page).href, { waitUntil: 'load', timeout: 60000 });
  const links = await p.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.href).filter((u) => /^https?:/.test(u)));
  for (const u of new Set(links)) if (!allowed.some((a) => u.startsWith(a))) sw(`link to a page not in ${textId}/sources.json: ${u.slice(0, 100)}`);
  await p.close();
}

// ---------- page styles other than the scrolling story ----------
if (style !== 'story') {
  const { norm, sentences, allowed } = docSentences();
  await wordsCheck(norm, sentences, fail);

  for (const [w, h, name] of [[1440, 900, 'desktop'], [390, 844, 'phone']]) {
    const p = await browser.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await p.goto(pathToFileURL(page).href, { waitUntil: 'networkidle0', timeout: 60000 }); await p.evaluate(() => document.fonts && document.fonts.ready);
    await new Promise((r) => setTimeout(r, 400));
    const info = await p.evaluate(() => ({
      sideways: document.documentElement.hasAttribute('data-sideways'), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      links: [...document.querySelectorAll('a[href]')].map((a) => a.href).filter((u) => /^https?:/.test(u)),
      sw2: !!document.querySelector('.msw'), va: !!window.__va,
      small: [...document.querySelectorAll('button, a, [role=button], input')].filter((b) => { const r = b.getBoundingClientRect(); const cs = getComputedStyle(b); return r.width && r.height && (r.width < 44 || r.height < 44) && cs.visibility !== 'hidden' && cs.display !== 'none'; }).length }));
    if (name === 'phone' && !info.sideways && info.sw > info.cw + 2) fail(`phone: page is ${info.sw}px wide on a ${info.cw}px screen (sideways overflow)`);
    if (name === 'desktop') {
      for (const u of new Set(info.links)) if (!allowed.some((a) => u.startsWith(a))) fail(`link to a page not in ${textId}/sources.json: ${u.slice(0, 100)}`);
      if (!info.sw2) fail('no Motion switch (.msw): add VA.addSwitch()');
      if (!info.va) fail('the page registers no beats for the motion audit (VA.register)');
    }
    if (name === 'phone' && info.small) warn(`phone: ${info.small} buttons, links or boxes smaller than 44 px`);

    // the motion audit: each beat's picture, just after it starts and once it has finished
    if (info.va) {
      const count = await p.evaluate(() => window.__va.count);
      const weak = [];
      for (let i = 0; i < count; i++) {
        await p.evaluate((i) => window.__va.go(i), i);
        await new Promise((r) => setTimeout(r, 90));
        const box = await p.evaluate((i) => window.__va.stage(i), i);
        const label = await p.evaluate((i) => window.__va.label(i), i);
        if (!box || box.w < 20 || box.h < 20) { fail(`${name}: beat ${i + 1} (${label}): no picture on screen to show it`); continue; }
        const clip0 = { x: Math.max(0, box.x), y: Math.max(0, box.y), width: Math.min(box.w, w - Math.max(0, box.x)), height: Math.min(box.h, h - Math.max(0, box.y)) };
        const off = await p.evaluate(() => [scrollX, scrollY]);   // screenshot clips are in page coordinates
        const clip = { ...clip0, x: clip0.x + off[0], y: clip0.y + off[1] };
        if (clip0.width < 20 || clip0.height < 20) { fail(`${name}: beat ${i + 1} (${label}): its picture is off screen`); continue; }
        const a = await p.screenshot({ clip, encoding: 'base64' });
        const t0 = Date.now();
        while (!(await p.evaluate(() => window.__va.done)) && Date.now() - t0 < 7000) await new Promise((r) => setTimeout(r, 100));
        const took = Date.now() - t0 + 90;
        await new Promise((r) => setTimeout(r, 120));
        const b = await p.screenshot({ clip, encoding: 'base64' });
        const changed = await diff(a, b);
        if (name === 'desktop') {
          if (changed < 0.05) fail(`motion: beat ${i + 1} (${label}): the picture barely changes as it builds (${(changed * 100).toFixed(1)}% of it)`);
          else if (changed < 0.09) weak.push(`${i + 1} (${(changed * 100).toFixed(1)}%)`);
          if (changed >= 0.05 && took < 1000) fail(`motion: beat ${i + 1} (${label}): builds in ${took} ms (a jump; aim for about 2 s)`);
        }
        if (shotsDir && name === 'desktop') { mkdirSync(shotsDir, { recursive: true }); writeFileSync(join(shotsDir, `${id}-beat${String(i + 1).padStart(2, '0')}-a.png`), Buffer.from(a, 'base64')); writeFileSync(join(shotsDir, `${id}-beat${String(i + 1).padStart(2, '0')}-b.png`), Buffer.from(b, 'base64')); }
      }
      if (weak.length) warn(`motion: small change in beats ${weak.join(', ')}`);
      // stepping with the keyboard
      if (name === 'desktop' && (style === 'deck' || style === 'storybook') && count > 1) {
        await p.evaluate(() => window.__va.go(0)); await new Promise((r) => setTimeout(r, 300));
        await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
        await p.keyboard.press('ArrowRight'); await new Promise((r) => setTimeout(r, 400));
        const idx = await p.evaluate(() => window.__va.index);
        if (idx !== 1) fail(`keyboard: the right arrow key doesn't move to the next ${style === 'deck' ? 'slide' : 'page'} (index ${idx})`);
      }
    }
    // the checklist keeps its ticks
    if (style === 'checklist' && name === 'desktop') {
      const box = await p.$('[data-tick]');
      if (!box) fail('checklist: no tick boxes ([data-tick])');
      else {
        await p.evaluate(() => { const r = document.querySelector('[data-reset]'); if (r) r.click(); });
        await box.click(); await new Promise((r) => setTimeout(r, 400));
        await p.reload({ waitUntil: 'networkidle0' }); await new Promise((r) => setTimeout(r, 600));
        const kept = await p.evaluate(() => { const b = document.querySelector('[data-tick]'); return b.getAttribute('aria-checked') === 'true' || b.checked === true; });
        if (!kept) fail('checklist: a tick is lost after a reload');
        const reset = await p.evaluate(() => { const r = document.querySelector('[data-reset]'); if (!r) return 'none'; r.click(); const b = document.querySelector('[data-tick]'); return b.getAttribute('aria-checked') === 'true' || b.checked === true ? 'kept' : 'ok'; });
        if (reset === 'none') fail('checklist: no reset button ([data-reset])'); else if (reset === 'kept') fail('checklist: reset leaves the tick');
      }
    }
    // styles that remember the reader (styles.json saves: true; the checklist has its own test above): a mark survives a reload
    if (meta.saves && style !== 'checklist' && name === 'desktop') {
      const marked = () => p.evaluate(() => { const b = document.querySelector('[data-mark]'); return !!b && (b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-checked') === 'true'); });
      if (!(await p.$('[data-mark]'))) fail(`${style}: no markable controls ([data-mark]) though the style saves the reader's marks`);
      else {
        await p.evaluate(() => { const r = document.querySelector('[data-reset]'); if (r) r.click(); });
        await new Promise((r) => setTimeout(r, 200));
        await p.evaluate(() => { const b = document.querySelector('[data-mark]'); b.scrollIntoView({ block: 'center' }); b.click(); });
        await new Promise((r) => setTimeout(r, 400));
        if (!(await marked())) fail(`${style}: clicking the first [data-mark] doesn't set aria-pressed/aria-checked to "true"`);
        await p.reload({ waitUntil: 'networkidle0' }); await new Promise((r) => setTimeout(r, 600));
        if (!(await marked())) fail(`${style}: a mark is lost after a reload`);
        const r = await p.evaluate(() => { const r = document.querySelector('[data-reset]'); if (!r) return 'none'; r.click(); return 'ok'; });
        await new Promise((r) => setTimeout(r, 300));
        if (r === 'none') fail(`${style}: no reset button ([data-reset])`); else if (await marked()) fail(`${style}: reset leaves the mark`);
      }
    }
    await p.close();
  }
  // the pamphlet prints
  if (style === 'pamphlet') {
    const p = await browser.newPage(); await p.goto(pathToFileURL(page).href, { waitUntil: 'networkidle0', timeout: 60000 }); await p.evaluate(() => document.fonts && document.fonts.ready);
    for (const format of ['Letter', 'A4']) {
      const pdf = await p.pdf({ format, printBackground: true, preferCSSPageSize: false });
      const pages = (Buffer.from(pdf).toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
      if (pages > 2) fail(`print: ${pages} pages at ${format} (a pamphlet is at most 2)`); else if (pages === 2) warn(`print: 2 pages at ${format} (aim for one sheet)`);
      if (shotsDir) { mkdirSync(shotsDir, { recursive: true }); writeFileSync(join(shotsDir, `${id}-${format}.pdf`), pdf); }
    }
    await p.close();
  }
}
async function diff(a, b) {
  const p = await browser.newPage();
  const r = await p.evaluate(async (a, b) => {
    const load = (s) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.src = 'data:image/png;base64,' + s; });
    const [x, y] = await Promise.all([load(a), load(b)]);
    const c = document.createElement('canvas'); c.width = x.width; c.height = x.height; const g = c.getContext('2d');
    g.drawImage(x, 0, 0); const d1 = g.getImageData(0, 0, c.width, c.height).data; g.clearRect(0, 0, c.width, c.height); g.drawImage(y, 0, 0); const d2 = g.getImageData(0, 0, c.width, c.height).data;
    let n = 0; for (let i = 0; i < d1.length; i += 4) if (Math.abs(d1[i] - d2[i]) + Math.abs(d1[i + 1] - d2[i + 1]) + Math.abs(d1[i + 2] - d2[i + 2]) > 48) n++;
    return n / (d1.length / 4);
  }, a, b);
  await p.close(); return r;
}

// motions timed past the picture's end (--b > 1) never finish where the scene plays 0 → 1; some styles play further on purpose, so a warning
{ const late = (readFileSync(page, 'utf8').match(/--b:\s*([\d.]+)/g) || []).map((m) => +m.split(':')[1]).filter((b) => b > 1.001);
  if (late.length) warn(`motion: ${late.length} motion(s) end after p = 1 (--b up to ${Math.max(...late).toFixed(2)}); check they finish where this style plays its pictures`); }
// pinned pictures on a phone (recipe v4.1): each step's labels in view must mostly read at 9 px or more
if (style === 'story' || style === 'mixed') {
  const r = await phoneLabels(browser, pathToFileURL(page).href, [[390, 844]]);
  for (const sz of r.sizes) for (const st of sz.steps) if (!st.ok) warn(`phone: “${st.head}” step ${st.step + 1}: ${st.small} of ${st.n} labels under 9 px (${st.ex.join(', ')})`);
}
await browser.close();

if (asJson) console.log(JSON.stringify({ id, pass: !fails.length, fails, warns }, null, 1));
else {
  console.log(`${id}: ${fails.length ? 'FAIL' : 'pass'} (${fails.length} problems, ${warns.length} warnings)`);
  fails.forEach((f) => console.log('  ✗ ' + f)); warns.forEach((f) => console.log('  · ' + f));
}
process.exit(fails.length ? 1 : 0);
