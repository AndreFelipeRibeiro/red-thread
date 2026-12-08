const QA_PORT = +process.env.PORT || 8463; // regress/quick give each check its own port
// Phones: a tap on a line opens the pair view, and a tap on the empty canvas
// closes it with nothing left behind (Andre, 2026-12-01: "if you press the
// connections line, and then press outside, the cards are not going back to
// its original position"). The tap's emulated mouse events had set the line
// "hovered", which a touch never lets go: every card stayed dimmed but its
// two, and the line stayed lit. 375 × 667.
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
  const f = path.join(SITE, p);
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
    // Not the count pill's chevron, an svg too (2026-12-02).
    const spot = R.spot = await page.evaluate(() => { for (let y = 160; y < innerHeight - 160; y += 10) for (let x = 20; x < innerWidth - 20; x += 10) { const el = document.elementFromPoint(x, y); if (el && (el.classList.contains('canvas') || el.classList.contains('viewport') || (el.tagName === 'svg' && !el.closest('.card, .ctx')))) return [x, y]; } return null; });
    if (!spot) errors.push('no empty canvas to tap');
    else {
      await page.touchscreen.tap(spot[0], spot[1]); await page.waitForTimeout(1400);
      const after = await pos();
      const left = R.after = await page.evaluate(() => ({ dimmed: document.querySelectorAll('.card.dimmed').length, lit: document.querySelectorAll('path[data-ch][data-em="1"]').length }));
      R.stillMoved = Object.keys(before).filter(k => before[k] !== after[k]);
      if (R.stillMoved.length || left.dimmed || left.lit) errors.push('a tap on the canvas closes the pair view: every card back, none dimmed, no line lit: ' + JSON.stringify({ stillMoved: R.stillMoved, ...left }));
    }
  }
  errors.push(...pageErrors);
  await ctx.close(); await browser.close(); server.close();
  console.log(JSON.stringify({ errors, ...R }, null, 1));
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
