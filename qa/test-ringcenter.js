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
  // Where the selected card's center sits against the middle of the room left
  // of the details panel, once the ring's cards have landed.
  const offCenter = (page, id) => page.evaluate((id) => {
    const vp = document.querySelector('.canvas').parentElement.getBoundingClientRect();
    const dr = document.querySelector('.drawer.open');
    const right = dr ? dr.getBoundingClientRect().left : vp.right;
    const c = document.querySelector('.card[data-id="' + id + '"]').getBoundingClientRect();
    return { dx: Math.round(c.left + c.width / 2 - (vp.left + right) / 2), dy: Math.round(c.top + c.height / 2 - (vp.top + vp.bottom) / 2) };
  }, id);
  for (const [w, h] of [[1440, 900], [1180, 720]]) {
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
  console.log(JSON.stringify({ ...out, errors }, null, 1));
  await browser.close();
  server.close();
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
