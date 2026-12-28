const QA_PORT = +process.env.PORT || 8463; // regress/quick give each check its own port
// Phones: a tap on a line opens the pair view, and a tap on the empty canvas
// closes it with nothing left behind (Andre, 2026-12-01: "if you press the
// connections line, and then press outside, the cards are not going back to
// its original position"). The tap's emulated mouse events had set the line
// "hovered", which a touch never lets go: every card stayed dimmed but its
// two, and the line stayed lit. 375 × 667.
// The Multiverse too: a tap on a gray line opens the pair view, and it stays
// open after its zoom-out (Andre, 2026-12-14: "Open the pair view").
// A phone's pair view is large enough to read: its cards about 100px wide at
// 375, its names at their full size (Andre, 2026-12-14: "the pair views looks
// quite small and hard to read on mobile"), and closing it takes the camera
// back to where it was.
// Desktop too: no character name sits on the canvas's own labels, which fade
// under it: the Phase 2 pill in Release, "Earth-828 begins" in the Multiverse
// (Andre, 2026-12-14: "The character names should take precedent").
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');

const S = __dirname;
const ROOT = path.join(S, '..');
// The built tree, as qa/serve-site.js serves it: SITE (relative to qa/), else dist/.
const SITE = process.env.SITE ? path.join(S, process.env.SITE) : path.join(ROOT, 'dist');
const V = path.join(S, 'vendor');
const VENDOR = {
  'react@18.3.1/umd/react.development.js': 'x-react-18.3.1/package/umd/react.development.js',
  'react-dom@18.3.1/umd/react-dom.development.js': 'x-react-dom-18.3.1/package/umd/react-dom.development.js',
  'react@18.3.1/umd/react.production.min.js': 'x-react-18.3.1/package/umd/react.production.min.js',
  'react-dom@18.3.1/umd/react-dom.production.min.js': 'x-react-dom-18.3.1/package/umd/react-dom.production.min.js',
  '@babel/standalone@7.29.0/babel.min.js': 'x-babel-standalone-7.29.0/package/babel.min.js',
  '@supabase/supabase-js@2.112.2/dist/umd/supabase.js': 'x-supabase-supabase-js-2.112.2/package/dist/umd/supabase.js',
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.jsx': 'text/babel', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  let f = path.join(SITE, p);
  // An app address (/titles/…) is the app's page, as on Vercel.
  if (!path.extname(p) && !fs.existsSync(f)) f = path.join(SITE, 'index.html');
  if (!f.startsWith(SITE) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const URL = 'http://127.0.0.1:' + QA_PORT + '/';
const MOBILE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const DESKTOP = { viewport: { width: 1440, height: 900 } };

async function ctxPage(browser, opts, init) {
  const ctx = await browser.newContext(opts);
  if (init) await ctx.addInitScript(init);
  if (!process.env.NUDGE) await ctx.addInitScript("try { if (!localStorage.getItem('mcu.signInNudge.v1')) localStorage.setItem('mcu.signInNudge.v1', '2'); } catch (e) {}");
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('ERR_FAILED')) errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.route('**/*', route => {
    const u = route.request().url();
    const m = u.match(/^https:\/\/unpkg\.com\/(.+)$/);
    if (m && VENDOR[m[1]]) return route.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.join(V, VENDOR[m[1]])) });
    if (u.startsWith('http://127.0.0.1')) return route.continue();
    return route.abort();
  });
  return { ctx, page, errors };
}
const settle = page => require('./ready').appReady(page);
const SMALL = { viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true };
(async () => {
  await new Promise(r => server.listen(QA_PORT, '127.0.0.1', r));
  const browser = await chromium.launch();
  const errors = [], R = {};
  const { ctx, page, errors: pageErrors } = await ctxPage(browser, SMALL, "localStorage.setItem('mcu.welcome.v1','test');");
  // Release order: phones open in Story order (the Multiverse) since
  // 2026-12-07, whose lanes have no line to tap on screen at first; this
  // check is about tapping a line, as in Release date's layout.
  await page.goto(URL + '?view=spatial&sort=release'); await settle(page); await page.waitForTimeout(900);
  const pos = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.card[data-id]')].map(c => [c.dataset.id, c.style.transform])));
  const before = await pos();
  const cardW = () => page.evaluate(() => Math.round([...document.querySelectorAll('.card[data-id]')].map(c => c.getBoundingClientRect().width).find(w => w > 0) || 0));
  const wBefore = await cardW();
  // A point on a line that a tap reaches (no card or chrome over it).
  const pt = R.line = await page.evaluate(() => {
    // The middle of a line first, then every 5% of it: at rest most lines run
    // under cards, and the one bare stretch moves with the header's height.
    const ts = [0.5, 0.35, 0.65, 0.25, 0.75, ...Array.from({ length: 19 }, (_, i) => (i + 1) / 20)];
    for (const h of document.querySelectorAll('path[data-hit]')) for (const t of ts) {
      const q = h.getPointAtLength(h.getTotalLength() * t), m = h.getScreenCTM();
      const x = m.a * q.x + m.c * q.y + m.e, y = m.b * q.x + m.d * q.y + m.f, el = document.elementFromPoint(x, y);
      if (x > 20 && x < innerWidth - 20 && y > 120 && y < innerHeight - 40 && el && el.getAttribute && el.getAttribute('data-hit')) return [x, y, h.dataset.a, h.dataset.b];
    }
    return null;
  });
  if (!pt) errors.push('no line on screen a tap can reach');
  else {
    await page.touchscreen.tap(pt[0], pt[1]); await page.waitForTimeout(1200);
    const during = await pos();
    R.pairMoved = Object.keys(before).filter(k => before[k] !== during[k]);
    if (!R.pairMoved.length) errors.push('a tap on a line opens the pair view: ' + JSON.stringify(pt));
    await page.waitForTimeout(1200);
    const size = R.pairSize = await page.evaluate(([a, b]) => ({
      cards: [a, b].map(id => { const c = document.querySelector(`.card[data-id="${id}"]`); return c ? Math.round(c.getBoundingClientRect().width) : 0; }),
      names: [...document.querySelectorAll('g[data-label]')].map(g => Math.round(g.getBoundingClientRect().height)),
    }), [pt[2], pt[3]]);
    if (size.cards.some(w => w < 95) || !size.names.length || size.names.some(h => h < 21)) errors.push('a phone\'s pair view reads: its cards at least 95px wide at 375, its names at full size (a pill 22px tall): ' + JSON.stringify(size));
    // Not the count pill's chevron, an svg too (2026-12-02).
    const spot = R.spot = await page.evaluate(() => { for (let y = 160; y < innerHeight - 160; y += 10) for (let x = 20; x < innerWidth - 20; x += 10) { const el = document.elementFromPoint(x, y); if (el && (el.classList.contains('canvas') || el.classList.contains('viewport') || (el.tagName === 'svg' && !el.closest('.card, .ctx')))) return [x, y]; } return null; });
    if (!spot) errors.push('no empty canvas to tap');
    else {
      await page.touchscreen.tap(spot[0], spot[1]); await page.waitForTimeout(1400);
      const after = await pos();
      const left = R.after = await page.evaluate(() => ({ dimmed: document.querySelectorAll('.card.dimmed').length, lit: document.querySelectorAll('path[data-ch][data-em="1"]').length }));
      R.stillMoved = Object.keys(before).filter(k => before[k] !== after[k]);
      // The camera goes back to where it was when the pair opened (Andre,
      // 2026-12-14: "The cards are still showing the enlarged fonts once you
      // exit the paired view"): the cards are their size from before.
      R.cardWidth = { before: wBefore, after: await cardW() };
      if (Math.abs(R.cardWidth.after - R.cardWidth.before) > 1) errors.push('closing the pair view takes the camera back to its zoom from before: ' + JSON.stringify(R.cardWidth));
      if (R.stillMoved.length || left.dimmed || left.lit) errors.push('a tap on the canvas closes the pair view: every card back, none dimmed, no line lit: ' + JSON.stringify({ stillMoved: R.stillMoved, ...left }));
    }
  }
  errors.push(...pageErrors);
  await ctx.close();

  // ---- The Multiverse: a tap on a gray line opens the pair view, and it stays
  // open (Andre, 2026-12-14: "Open the pair view"; his recording showed the
  // camera glide out to Captain America and Captain Marvel and nothing open).
  // The pair's glide zooms out, the phone lanes re-spaced for the new zoom,
  // and that new layout closed the pair view as the glide ended; a second tap,
  // already at that zoom, worked. Zoomed out first, as he was.
  const mv = await ctxPage(browser, SMALL, "localStorage.setItem('mcu.welcome.v1','test');");
  await mv.page.goto(URL + 'titles/cap-first-avenger?view=spatial&sort=chrono'); await settle(mv.page); await mv.page.waitForTimeout(900);
  await mv.page.keyboard.press('Escape'); await mv.page.waitForTimeout(900);
  // A double tap on the empty canvas: the phone's overview zoom.
  const empty = await mv.page.evaluate(() => { for (let y = 180; y < innerHeight - 220; y += 12) for (let x = 20; x < innerWidth - 20; x += 12) { const el = document.elementFromPoint(x, y); if (el && (el.classList.contains('canvas') || el.classList.contains('viewport'))) return [x, y]; } return null; });
  if (empty) { await mv.page.touchscreen.tap(empty[0], empty[1]); await mv.page.waitForTimeout(120); await mv.page.touchscreen.tap(empty[0], empty[1]); await mv.page.waitForTimeout(1800); }
  const mvPt = R.multiverseLine = await mv.page.evaluate(() => {
    const ts = [0.5, 0.35, 0.65, 0.25, 0.75, ...Array.from({ length: 19 }, (_, i) => (i + 1) / 20)];
    for (const h of document.querySelectorAll('path[data-hit]')) for (const t of ts) {
      const q = h.getPointAtLength(h.getTotalLength() * t), m = h.getScreenCTM();
      const x = m.a * q.x + m.c * q.y + m.e, y = m.b * q.x + m.d * q.y + m.f, el = document.elementFromPoint(x, y);
      if (x > 20 && x < innerWidth - 20 && y > 120 && y < innerHeight - 160 && el && el.getAttribute && el.getAttribute('data-hit')) return [x, y, h.dataset.a, h.dataset.b];
    }
    return null;
  });
  if (!mvPt) errors.push('the Multiverse: no gray line on screen a tap can reach');
  else {
    await mv.page.touchscreen.tap(mvPt[0], mvPt[1]);
    // Past the pair's glide (700ms) and the lanes' settle and glide (220 + 600ms).
    await mv.page.waitForTimeout(2600);
    const open = R.multiversePair = await mv.page.evaluate(([a, b]) => ({
      lit: [...document.querySelectorAll('path[data-ch][data-em="1"]')].filter(p => p.dataset.a === a && p.dataset.b === b).length,
      names: document.querySelectorAll('g[data-label]').length,
      dimmed: document.querySelectorAll('.card.dimmed').length,
    }), [mvPt[2], mvPt[3]]);
    if (!open.lit || !open.names || !open.dimmed) errors.push('the Multiverse: a tap on a gray line opens the pair view, and it stays open once the zoom ends: ' + JSON.stringify({ line: mvPt, ...open }));
    // Closing it glides back to the zoomed-out view; the cards keep their
    // text until the camera lands, and only then take the overview's larger
    // title (Andre, 2026-12-14: "the large font still flashes for a second
    // when transitioning from paired view back into the Multiverse").
    const out = await mv.page.evaluate(() => { for (let y = 160; y < innerHeight - 220; y += 10) for (let x = 20; x < innerWidth - 20; x += 10) { const el = document.elementFromPoint(x, y); if (el && (el.classList.contains('canvas') || el.classList.contains('viewport'))) return [x, y]; } return null; });
    if (out) {
      await mv.page.evaluate(() => { window.__frames = []; const t0 = performance.now(); const f = () => { const c = document.querySelector('.card[data-id="cap-first-avenger"]'); window.__frames.push([c ? Math.round(c.getBoundingClientRect().width) : 0, document.querySelectorAll('.card-title[class*="title-ov"]').length]); if (performance.now() - t0 < 1600) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      await mv.page.touchscreen.tap(out[0], out[1]); await mv.page.waitForTimeout(1900);
      const frames = await mv.page.evaluate(() => window.__frames);
      const end = frames[frames.length - 1] || [0, 0];
      R.multiverseClose = { first: frames[0], end, bigOverview: frames.filter(([w, ov]) => ov && w > end[0] + 4).length };
      if (R.multiverseClose.bigOverview) errors.push('the Multiverse: closing the pair view shows no overview title on cards still pair-sized: ' + JSON.stringify(R.multiverseClose));
    }
  }
  errors.push(...mv.errors);
  await mv.ctx.close();

  // ---- Desktop: the names come first; the canvas's labels under them fade.
  const UNDER = '.canvas :is(.band-label, .lane-label, .lane-note, .visit-mark, .phase-heading, .era-turn, .era-name-box, .edge-chip)';
  const dk = await ctxPage(browser, DESKTOP, "localStorage.setItem('mcu.welcome.v1','test');");
  for (const [k, q, a, b] of [['release', '?view=spatial&sort=release', 'avengers', 'agents-of-shield'], ['multiverse', 'titles/agent-carter-s2?view=spatial&sort=chrono', 'cap-first-avenger', 'captain-marvel']]) {
    await dk.page.goto(URL + q); await settle(dk.page); await dk.page.waitForTimeout(900);
    await dk.page.keyboard.press('Escape'); await dk.page.waitForTimeout(900);
    const hit = await dk.page.evaluate(([a, b]) => {
      const h = [...document.querySelectorAll('path[data-hit]')].find(p => [p.dataset.a, p.dataset.b].sort().join() === [a, b].sort().join());
      if (h) h.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      return !!h;
    }, [a, b]);
    if (!hit) { errors.push(`desktop ${k}: no line between ${a} and ${b}`); continue; }
    await dk.page.waitForTimeout(2600);
    const r = R['namesFirst_' + k] = await dk.page.evaluate((UNDER) => {
      const boxes = [...document.querySelectorAll('g[data-label]')].map(g => g.getBoundingClientRect()).filter(b => b.width);
      const shown = (el) => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (+s.opacity < 0.05 || s.visibility === 'hidden' || s.display === 'none') return false; } return true; };
      return {
        names: boxes.length,
        faded: [...document.querySelectorAll('[data-under-names]')].map(e => e.getAttribute('data-path') || (e.textContent || '').trim().slice(0, 30)),
        under: [...document.querySelectorAll(UNDER)].filter(el => { const r = el.getBoundingClientRect(); return r.width && shown(el) && boxes.some(b => r.left < b.right && b.left < r.right && r.top < b.bottom && b.top < r.bottom); }).map(e => (e.textContent || '').trim().slice(0, 30)),
      };
    }, UNDER);
    // In the Multiverse no pair in view crosses a label since Agent Carter's
    // seasons joined, so only release order can show one fade.
    if (!r.names || r.under.length || (k === 'release' && !r.faded.length)) errors.push(`desktop ${k}: the pair's names sit on no canvas label, which fades under them: ` + JSON.stringify(r));
  }
  errors.push(...dk.errors);
  await dk.ctx.close();
  await browser.close(); server.close();
  console.log(JSON.stringify({ errors, ...R }, null, 1));
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
