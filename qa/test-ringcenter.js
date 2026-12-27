// A selected title lands in the middle of the canvas (Notion "Connections: a
// selected title lands off center", 2026-11-28): the room left of the
// details panel, whatever the shape of its first circle. Every title, opened
// by its address, and a few clicked on the canvas, end with the selected
// card's center within 4px of that room's center. Ironheart and Fantastic
// Four (one connected title each) used to land 204px to the left.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8407;
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { appReady, settled } = require('./ready');

const S = __dirname;
const SITE = process.env.SITE ? path.join(S, process.env.SITE) : path.join(S, '..', 'dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
// qa/serve-site.js wraps this and serves the built tree; the fallback below is
// for running the check by hand without it.
const server = http.createServer((req, res) => {
  let p = decodeURIComponent((req.url || '/').split('?')[0]);
  if (p === '/') p = '/index.html';
  let f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(SITE, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const URL_BASE = 'http://127.0.0.1:' + QA_PORT + '/';
const NOWELCOME = "try { localStorage.setItem('mcu.welcome.v1', 'test'); localStorage.setItem('mcu.signInNudge.v1', '2'); } catch (e) {}";
const TOL = 4;

(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const errors = [];
  const out = { sizes: {} };
  // Split in the full run, to stay clear of the runner's 300 s cap (PART,
  // qa/checks.json); without PART, all of it.
  const part = (name) => !process.env.PART || process.env.PART === name;
  // Where the selected card's center sits against the middle of the room left
  // of the details panel, once the ring's cards have landed.
  const offCenter = (page, id) => page.evaluate((id) => {
    const vp = document.querySelector('.canvas').parentElement.getBoundingClientRect();
    const dr = document.querySelector('.drawer.open');
    const right = dr ? dr.getBoundingClientRect().left : vp.right;
    const c = document.querySelector('.card[data-id="' + id + '"]').getBoundingClientRect();
    return { dx: Math.round(c.left + c.width / 2 - (vp.left + right) / 2), dy: Math.round(c.top + c.height / 2 - (vp.top + vp.bottom) / 2) };
  }, id);
  for (const [w, h] of [[1440, 900], [1180, 720]].filter(([w]) => part(w === 1440 ? 'every' : 'rest'))) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    await ctx.addInitScript(NOWELCOME);
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push('page error: ' + e.message));
    // Until the camera and the drawer stop moving, instead of a fixed 900ms
    // (Notion "Faster regression", 2026-12-06).
    const still = () => settled(page, ['.canvas', '.drawer.open'], { quiet: 300 });
    const go = async (q) => { await page.goto(URL_BASE + q); await appReady(page, 0); await still(); };
    await go('');
    const ids = await page.evaluate(() => [...document.querySelectorAll('.card[data-id]')].map(c => c.dataset.id));
    // Only the full set at the main size; the second size spot-checks.
    const set = w === 1440 ? ids : ids.filter(id => ['ironheart', 'fantastic-four', 'iron-man-2', 'what-if', 'avengers'].includes(id));
    const off = [];
    for (const id of set) {
      await go('titles/' + id);
      const m = await offCenter(page, id);
      if (Math.abs(m.dx) > TOL || Math.abs(m.dy) > TOL) off.push(id + ' ' + m.dx + ',' + m.dy);
    }
    // Clicked on the canvas, from the opening view.
    const clicked = [];
    for (const id of ['iron-man-2', 'avengers']) {
      await go('');
      const pt = await page.evaluate((id) => { const r = document.querySelector('.card[data-id="' + id + '"]').getBoundingClientRect(); return r.left > 10 && r.right < innerWidth - 10 && r.bottom < innerHeight - 10 ? { x: r.left + r.width / 2, y: r.top + r.height * 0.85 } : null; }, id);
      if (!pt) continue;
      await page.mouse.click(pt.x, pt.y); await page.waitForTimeout(100); await still();
      const m = await offCenter(page, id);
      clicked.push(id);
      if (Math.abs(m.dx) > TOL || Math.abs(m.dy) > TOL) off.push('clicked ' + id + ' ' + m.dx + ',' + m.dy);
    }
    out.sizes[w + 'x' + h] = { checked: set.length, clicked, off };
    if (off.length) errors.push(w + 'x' + h + ': selected titles off center: ' + off.join('; '));
    await ctx.close();
  }
  // A title's address opened cold, with the page's landing on as a visitor
  // gets it (automated browsers skip it unless MCU_FORCE_INTRO), at the
  // three widths of the report (Notion "A direct title link draws the ring
  // tiny in the corner", 2026-12-14). The Multiverse's bird's-eye landing
  // played before the address's title was selected: the camera framed the
  // ring, then glided out to the whole timeline (10-12%, the ring a speck
  // in the corner) and in to the reading zoom away from the ring. Now the
  // camera never drops under the ring's own fit (45% at the least) on the
  // way, and The Avengers ends in the middle of the room left of the panel.
  out.cold = {};
  if (part('rest')) for (const [w, h] of [[1856, 1060], [1440, 900], [1024, 768]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    await ctx.addInitScript(NOWELCOME + ' window.MCU_FORCE_INTRO = true;');
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push('page error: ' + e.message));
    await page.goto(URL_BASE + 'titles/avengers');
    await appReady(page, 0);
    // Every frame for 7s: the landing's bird's-eye came about 1.5s in and
    // held to about 5s.
    const scales = await page.evaluate(() => new Promise((done) => {
      const seen = [], t0 = performance.now();
      const tick = () => {
        const c = document.querySelector('.canvas');
        const m = c && /scale\(([\d.]+)\)/.exec(c.style.transform);
        if (m) seen.push(+m[1]);
        if (performance.now() - t0 < 7000) requestAnimationFrame(tick); else done(seen);
      };
      tick();
    }));
    await settled(page, ['.canvas', '.drawer.open'], { quiet: 300 });
    const m = await offCenter(page, 'avengers');
    const low = scales.length ? Math.min(...scales) : null;
    const end = scales.length ? scales[scales.length - 1] : null;
    out.cold[w + 'x' + h] = { low, end, dx: m.dx, dy: m.dy };
    if (low === null || low < 0.45) errors.push(w + 'x' + h + ': cold /titles/avengers dropped the camera to ' + low + ' (the ring fits at 45% or more)');
    if (Math.abs(m.dx) > TOL || Math.abs(m.dy) > TOL) errors.push(w + 'x' + h + ': cold /titles/avengers ended off center ' + m.dx + ',' + m.dy);
    await ctx.close();
  }
  console.log(JSON.stringify({ ...out, errors }, null, 1));
  await browser.close();
  server.close();
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
