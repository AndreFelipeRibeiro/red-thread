// Undo on desktop Connections (Notion "Connections: Ctrl+Z (⌘Z) undoes the
// last canvas change, like a card dragged out of place", 2026-12-01).
//   - A dragged card goes back with Ctrl+Z (and ⌘Z), gliding rather than
//     jumping, and screen readers hear which title moved back.
//   - Ctrl+Shift+Z and Ctrl+Y put it again; a new drag clears what redo had.
//   - Two drags undo in turn, newest first; the history keeps 20 steps.
//   - In a text field (search) Ctrl+Z is the field's: the canvas stays.
//   - A new layout (a sort) clears the history: Ctrl+Z then moves nothing.
//   - The keyboard shortcuts sheet (?) lists undo and redo.
// The same on the default canvas (the Multiverse).
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8434;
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
  const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const URL_BASE = 'http://127.0.0.1:' + QA_PORT + '/';
const NOWELCOME = "try { localStorage.setItem('mcu.welcome.v1', 'test'); localStorage.setItem('mcu.signInNudge.v1', '2'); } catch (e) {}";

(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(NOWELCOME);
  const page = await ctx.newPage();
  const errors = [];
  const out = {};
  page.on('pageerror', e => errors.push('page error: ' + e.message));
  const go = async (q) => { await page.goto(URL_BASE + q); await appReady(page, 600); };
  // The card's place on the canvas (its transform) and on screen.
  const tf = (id) => page.evaluate((id) => document.querySelector('.card[data-id="' + id + '"]').style.transform, id);
  // Where a card is on screen, and a point to grab it by that no other card
  // covers (a dropped card can land under its neighbor).
  const box = (id) => page.evaluate((id) => {
    const c = document.querySelector('.card[data-id="' + id + '"]');
    const r = c.getBoundingClientRect();
    let px = r.left + r.width / 2, py = r.top + r.height * 0.35;
    for (const [fx, fy] of [[0.5, 0.35], [0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.8], [0.5, 0.9], [0.5, 0.1], [0.1, 0.5], [0.9, 0.5]]) {
      const x = r.left + r.width * fx, y = r.top + r.height * fy;
      const el = document.elementFromPoint(x, y);
      const hit = el && el.closest('.card');
      if (hit === c) { px = x; py = y; break; }
    }
    return { x: r.left, y: r.top, px, py };
  }, id);
  // A card on screen, away from the edges and the chrome.
  const pickCard = () => page.evaluate(() => {
    const cards = [...document.querySelectorAll('.card:not(.ring-hidden)')].filter(c => { const r = c.getBoundingClientRect(); return r.width > 40 && r.left > 150 && r.right < innerWidth - 300 && r.top > 140 && r.bottom < innerHeight - 200; });
    return cards.length ? cards[0].getAttribute('data-id') : null;
  });
  const drag = async (id, dx, dy) => {
    const a = await box(id);
    await page.mouse.move(a.px, a.py); await page.waitForTimeout(150);
    await page.mouse.down();
    for (let i = 1; i <= 12; i++) { await page.mouse.move(a.px + dx * i / 12, a.py + dy * i / 12); await page.waitForTimeout(16); }
    await page.mouse.up(); await page.waitForTimeout(150);
    await page.mouse.move(5, 500); await page.waitForTimeout(250);
  };
  // Until the card's glide (a transform transition) and any camera follow
  // have finished, instead of a fixed 800ms (Notion "Faster regression",
  // 2026-12-06). Where nothing should move, it still waits 300ms of stillness.
  const settle = () => settled(page, ['.canvas'], { quiet: 300, timeout: 5000 });

  const pass = async (label, q) => {
    const res = out[label] = {};
    await go(q);
    const id = await pickCard();
    if (!id) { errors.push(label + ': no card on screen to drag'); return; }
    res.card = id;
    const t0 = await tf(id);
    const b0 = await box(id);
    await drag(id, 160, 110);
    const t1 = await tf(id);
    const b1 = await box(id);
    if (t1 === t0) { errors.push(label + ': the drag did not move the card'); return; }

    // Undo: glides back (mid-way between, then home), and is announced.
    await page.keyboard.press('Control+z');
    await page.waitForTimeout(120);
    const mid = await box(id);
    await settle();
    const tu = await tf(id);
    const said = await page.evaluate(() => (document.querySelector('.theme-announce') || {}).textContent || '');
    res.undo = { back: tu === t0, mid: { x: Math.round(mid.x - b0.x), y: Math.round(mid.y - b0.y) }, said };
    if (tu !== t0) errors.push(label + ': Ctrl+Z did not put the card back: ' + JSON.stringify({ t0, tu }));
    const between = (v, a, b) => v > Math.min(a, b) + 2 && v < Math.max(a, b) - 2;
    if (!between(mid.x, b0.x, b1.x) && !between(mid.y, b0.y, b1.y)) errors.push(label + ': the card jumped back instead of gliding: ' + JSON.stringify(res.undo.mid));
    if (!/moved back/.test(said)) errors.push(label + ': the undo was not announced: "' + said + '"');

    // Redo, both ways; a second undo with ⌘Z.
    await page.keyboard.press('Control+Shift+z'); await settle();
    if (await tf(id) !== t1) errors.push(label + ': Ctrl+Shift+Z did not redo the drag');
    await page.keyboard.press('Meta+z'); await settle();
    if (await tf(id) !== t0) errors.push(label + ': ⌘Z did not undo the drag');
    await page.keyboard.press('Control+y'); await settle();
    if (await tf(id) !== t1) errors.push(label + ': Ctrl+Y did not redo the drag');
    // Nothing left to redo: Ctrl+Y again moves nothing.
    await page.keyboard.press('Control+y'); await settle();
    if (await tf(id) !== t1) errors.push(label + ': a redo with nothing to redo moved the card');

    // Two drags (one more of the same card): undone newest first.
    await drag(id, -90, 60);
    const t2 = await tf(id);
    await page.keyboard.press('Control+z'); await settle();
    const s1 = await tf(id);
    await page.keyboard.press('Control+z'); await settle();
    const s2 = await tf(id);
    res.two = { first: s1 === t1, second: s2 === t0 };
    if (t2 === t1 || s1 !== t1 || s2 !== t0) errors.push(label + ': two drags did not undo in turn: ' + JSON.stringify({ t0, t1, t2, s1, s2 }));
    // A new drag clears the redo: Ctrl+Y after it leaves the card where it was dropped.
    await drag(id, 70, -40);
    const t3 = await tf(id);
    await page.keyboard.press('Control+y'); await settle();
    if (await tf(id) !== t3) errors.push(label + ': a new drag kept the old redo');
    await page.keyboard.press('Control+z'); await settle();
    if (await tf(id) !== t0) errors.push(label + ': undo after the new drag did not go back');

    // In the search field, Ctrl+Z is the field's.
    await drag(id, 120, 80);
    const t4 = await tf(id);
    const focused = await page.evaluate(() => {
      const f = [...document.querySelectorAll('input')].find(el => { const r = el.getBoundingClientRect(); return r.width && r.height && r.top < 120 && (el.type === 'search' || el.type === 'text'); });
      if (!f) return false; f.focus(); return document.activeElement === f;
    });
    if (!focused) errors.push(label + ': no search field to focus');
    await page.keyboard.press('Control+z'); await settle();
    res.inField = (await tf(id)) === t4;
    if (!res.inField) errors.push(label + ': Ctrl+Z in the search field moved the card');
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await page.keyboard.press('Control+z'); await settle();
    if (await tf(id) !== t0) errors.push(label + ': Ctrl+Z after leaving the field did not put the card back');
  };

  await pass('release', '?sort=release');
  // The default canvas: the Multiverse.
  await pass('default', '');

  // The history keeps 20 steps: 22 drags, then 25 undos, leave the card
  // where the 2nd drag put it.
  await go('?sort=release');
  const id = await pickCard();
  const places = [await tf(id)];
  for (let i = 0; i < 22; i++) { await drag(id, i % 2 ? -18 : 22, i % 3 ? 9 : -7); places.push(await tf(id)); }
  for (let i = 0; i < 25; i++) { await page.keyboard.press('Control+z'); await page.waitForTimeout(30); }
  await settle();
  out.cap = { at: await tf(id), expected: places[2] };
  if (out.cap.at !== places[2]) errors.push('the history did not stop at 20 steps: ' + JSON.stringify(out.cap));

  // A new layout clears the history.
  await drag(id, 100, 60);
  await page.keyboard.press('c'); await settle();
  await page.keyboard.press('r'); await settle();
  const afterSort = await tf(id);
  await page.keyboard.press('Control+z'); await settle();
  out.sortClears = (await tf(id)) === afterSort;
  if (!out.sortClears) errors.push('Ctrl+Z after a new sort moved a card');

  // The shortcuts sheet lists both.
  await page.keyboard.press('?'); await page.waitForTimeout(500);
  const sheet = await page.evaluate(() => { const d = document.querySelector('.keys-dialog'); return d ? d.textContent : ''; });
  // The keys of this computer: ⌘ on a Mac (headless Chromium on a Mac
  // reports one), Ctrl elsewhere.
  out.sheet = { undo: /Undo moving a card\s*(⌘Z|Ctrl\+Z)/.test(sheet), redo: /Redo\s*(⇧⌘Z|Ctrl\+Y)/.test(sheet) };
  if (!out.sheet.undo || !out.sheet.redo) errors.push('the shortcuts sheet does not list undo and redo: ' + JSON.stringify(out.sheet));
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);

  console.log(JSON.stringify({ ...out, errors }, null, 1));
  await browser.close();
  server.close();
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
