// Phone label report: are a pinned picture's labels readable on a phone at the moment each step card is read?
// For every step card of every pinned picture (scrolling story and the mixed style's story parts), the page is
// scrolled so the card sits where the page counts it as current, then every label in view in the stage is measured
// in screen pixels. A step passes when at least 80% of its labels are 9 px or more (or it has no labels).
//   import { phoneLabels } from './lib/phone-labels.mjs'; const r = await phoneLabels(browser, fileUrl);
//   r = { sizes: [{ w, h, steps: [{ sec, step, n, small, ok }], ok, total }] }
export const MIN_PX = 9, SHARE = 0.8;

export async function phoneLabels(browser, url, sizes = [[390, 844], [390, 664]]) {
  const out = [];
  for (const [w, h] of sizes) {
    const p = await browser.newPage();
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await p.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
    await p.evaluate(() => document.fonts && document.fonts.ready);
    await new Promise((r) => setTimeout(r, 300));
    const plan = await p.evaluate(() => [...document.querySelectorAll('.steps-sec')].map((sec) => sec.querySelectorAll('.step').length));
    const steps = [];
    for (let si = 0; si < plan.length; si++) {
      for (let k = 0; k < plan[si]; k++) {
        await p.evaluate((si, k) => {
          const sec = document.querySelectorAll('.steps-sec')[si], st = sec.querySelector('.stage'), card = sec.querySelectorAll('.step')[k];
          const vh = innerHeight, t = parseFloat(getComputedStyle(st).top) || 0;
          const ry = innerWidth <= 860 ? Math.max(vh * 0.5, (t + st.offsetHeight + vh) / 2) : vh * 0.5;
          const r = card.getBoundingClientRect();
          window.scrollTo({ top: scrollY + r.top + r.height / 2 - ry, behavior: 'instant' });
        }, si, k);
        await new Promise((r) => setTimeout(r, 1100));
        const m = await p.evaluate((si, MIN) => {
          const sec = document.querySelectorAll('.steps-sec')[si], st = sec.querySelector('.stage'), svg = st.querySelector('.scene svg');
          if (!svg) return { n: 0, small: 0, ex: [] };
          const box = svg.getBoundingClientRect(), vis = { l: Math.max(0, box.left), r: Math.min(innerWidth, box.right), t: Math.max(0, box.top), b: Math.min(innerHeight, box.bottom) };
          let n = 0, small = 0; const ex = [];
          for (const t of svg.querySelectorAll('text')) {
            if (!t.textContent.trim()) continue;
            const cs = getComputedStyle(t); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
            let e = t, hid = false; while (e && e !== svg) { if (+getComputedStyle(e).opacity < 0.2) { hid = true; break; } e = e.parentElement; } if (hid) continue;
            const r = t.getBoundingClientRect(); if (!r.width) continue;
            const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2; if (cx < vis.l || cx > vis.r || cy < vis.t || cy > vis.b) continue;
            const ctm = t.getScreenCTM(); const fs = parseFloat(cs.fontSize) * (ctm ? Math.hypot(ctm.a, ctm.b) : 1);
            n++; if (fs < MIN) { small++; if (ex.length < 3) ex.push(`${t.textContent.trim().slice(0, 24)} ${fs.toFixed(1)}px`); }
          }
          return { n, small, ex };
        }, si, MIN_PX);
        const head = await p.evaluate((si) => (document.querySelectorAll('.steps-sec')[si].querySelector('h2')?.textContent || '').trim().slice(0, 40), si);
        steps.push({ sec: si, head, step: k, ...m, ok: m.n === 0 || (m.n - m.small) / m.n >= SHARE });
      }
    }
    await p.close();
    out.push({ w, h, steps, ok: steps.filter((s) => s.ok).length, total: steps.length });
  }
  return { sizes: out };
}
