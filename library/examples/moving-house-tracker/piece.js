// "Moving house", told as a TRACKER (page style shells/tracker.js). Every sentence comes from document.md, read here so
// nothing is retyped. Look: moving boxes and a road between two houses (scenes.js).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scenes.js';

const doc = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'document.md'), 'utf8');
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
const parts = doc.split(/^## /m);                  // [front matter, how to use, group x5, short version]
const paras = (block) => block.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
const [titleLine, noteLine] = paras(parts[0]);
const [mainTitle, subTitle] = titleLine.replace(/^# /, '').split(': ');
const body = (i) => { const ps = paras(parts[i]); return { head: ps[0].split('\n')[0].trim(), ps: [ps[0].split('\n').slice(1).join('\n').trim(), ...ps.slice(1)].filter(Boolean) }; };
const how = body(1), shortV = body(7);
const g = (i) => body(i);

// days from the moving day at which each group starts (the document's own "Eight weeks before", "Four weeks before",
// "One week before", "Moving day", and the week after the move)
const groups = [
  { i: 2, offset: -56, bg: '#DCEBF5', scene: S.eight, focus: [[60, 60, 440, 390], [540, 60, 600, 340], [520, 440, 660, 240], [60, 440, 440, 240]] },
  { i: 3, offset: -28, bg: '#DDF0E8', scene: S.four, focus: [[60, 60, 330, 280], [440, 70, 290, 290], [820, 80, 330, 260], [60, 380, 640, 290], [740, 380, 420, 290]] },
  { i: 4, offset: -7, bg: '#FBF6EC', scene: S.week, focus: [[50, 130, 480, 540], [560, 70, 540, 330], [60, 400, 480, 280], [540, 420, 620, 260]] },
  { i: 5, offset: 0, bg: '#18233B', dark: true, scene: S.day, focus: [[60, 60, 520, 270], [650, 90, 480, 360], [60, 440, 540, 200], [680, 420, 440, 250]] },
  { i: 6, offset: 1, bg: '#F8EFD2', scene: S.first, focus: [[50, 50, 560, 340], [690, 50, 340, 300], [50, 390, 600, 280], [690, 370, 460, 250]] },
].map((o) => { const b = g(o.i); return { head: b.head, offset: o.offset, bg: o.bg, dark: o.dark, scene: o.scene, items: b.ps.map((html, k) => ({ html: inline(html), focus: o.focus[k] })) }; });

export default {
  id: 'moving-house-tracker',
  style: 'tracker',
  lookName: 'Moving boxes',
  board: { art: 7, creativity: 5, motion: 5 },
  title: titleLine.replace(/^# /, ''),
  short: mainTitle,
  source: 'Made with Visualize Anything from a written moving-house checklist.',
  fonts: ['Saira+Stencil+One', 'Work+Sans:wght@400;500;600;700'],
  theme: { ink: '#1C1A17', accent: '#C8302A', ok: '#2E8B57', muted: '#5A5348', head: "'Saira Stencil One','Arial Black',sans-serif", font: "'Work Sans',system-ui,sans-serif" },
  dateLabel: 'Your moving day',
  hero: { bg: '#E9D9BC', kicker: 'A MOVE, ONE JOB AT A TIME', title: mainTitle, sub: subTitle, lede: `<p>${inline(noteLine.replace(/^\*|\*$/g, ''))}</p>`, scene: S.hero },
  how: { head: how.head, html: how.ps.map((p) => `<p>${inline(p)}</p>`).join('') },
  sections: groups,
  short_: { head: shortV.head, html: shortV.ps.map((p) => `<p>${inline(p)}</p>`).join('') },
};
