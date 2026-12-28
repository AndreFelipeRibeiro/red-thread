// The names on the canvas's lines (Notion "Connections: fewer labels",
// direction C, "Fit, then +N", 2026-11-28).
//   - Hovering a card names its own lines by the same rules (Andre,
//     2026-11-28: "bring names back on hover with the new rules"): names
//     show, and none overlaps another or sits on a card.
//   - Follow the thread, every title: no two labels overlap and none sits on
//     a card; a bundle shows at most three names and a "+N more"; Guardians
//     of the Galaxy names Peter Quill, Gamora, Rocket and "+4 more".
//   - A selected title's ring: no names on the spokes; the selected title's
//     lead is named once under it ("Tony Stark · in 11 of these"); its first
//     circle's cards say who else they share in their Char mark line; hovering
//     one of its cards fans its spoke out into one line per shared character and
//     names every one (Thor's ring, Ragnarok: Thor, Loki, Odin, Heimdall).
//   - Cast and connections lists the main characters first (Thor: Thor, Loki,
//     Jane Foster, Odin), and while a ring card is hovered lights who it
//     shares (Ragnarok: Thor, Loki, Odin, Heimdall).
//   - A hovered card's long line is named where it fits, for the hovered
//     title's own lead first (Hulk → The Avengers: "Bruce Banner +1", Bruce
//     and Tony; Notion "Connections: one line rule for every order",
//     2026-12-01); no "+K more threads" anywhere. The pair view
//     names its lines. The pointer in the gap between two lines of a bundle
//     finds the bundle (Andre, 2026-11-28).
//   - Hovering a card draws one lit line to each connected title whose
//     card's center is on screen, and none to a title off screen; a fast
//     pass along a line lights nothing until the pointer stops (Andre,
//     2026-11-29).
//   - A selected title's ring draws its 6 closest lines and "+N more"
//     draws the rest (Andre, 2026-11-29).
//   - A guide opened from a title's details names its current stop's lines.
//   - No Char mark line carries a phase dot.
//   - Portuguese: the same counts read "+4 outros".
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8409;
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

// Every label on screen, and how many overlap each other or a visible card.
const read = () => {
  const ls = [...document.querySelectorAll('svg.connection-labels > g')].map(g => ({ r: g.querySelectorAll('rect')[1].getBoundingClientRect(), text: g.textContent, kind: g.getAttribute('data-label') }));
  const cards = [...document.querySelectorAll('.card[data-id]:not(.ring-hidden)')].map(c => c.getBoundingClientRect());
  const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  let overlaps = 0, onCards = 0;
  for (let i = 0; i < ls.length; i++) {
    for (let j = i + 1; j < ls.length; j++) if (hit(ls[i].r, ls[j].r)) overlaps++;
    if (cards.some(c => hit(ls[i].r, c))) onCards++;
  }
  return { n: ls.length, texts: ls.map(l => l.text), overlaps, onCards };
};

(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(NOWELCOME);
  const page = await ctx.newPage();
  const errors = [];
  const out = {};
  page.on('pageerror', e => errors.push('page error: ' + e.message));
  // Every address asks for Release date: the names on lines are its own, and
  // desktop opens in the Multiverse since 2026-11-30, whose lines are unnamed.
  const release = (q) => q + (q.includes('?') ? '&' : '?') + 'sort=release';
  // Until the canvas, its labels and the drawer stop moving, instead of a
  // fixed 900ms + 300ms (Notion "Faster regression", 2026-12-06).
  const go = async (q) => { await page.goto(URL_BASE + release(q)); await appReady(page, 0); await page.mouse.move(700, 30); await settled(page, ['.canvas', '.drawer.open', 'svg.connection-labels'], { quiet: 300 }); };

  // Hover names a card's own lines, tidily.
  const hoverCard = async (id) => {
    const r = await page.evaluate((id) => { const c = document.querySelector('.card[data-id="' + id + '"]').getBoundingClientRect(); return { x: c.left + c.width / 2, y: c.top + c.height * 0.4 }; }, id);
    await page.mouse.move(r.x, r.y); await page.waitForTimeout(450);
    return page.evaluate(read);
  };
  // Wide enough for The Avengers: the first two One-Shots come before it in
  // release order (2026-12-27).
  const vp = page.viewportSize(); await page.setViewportSize({ width: 1800, height: vp.height });
  await go('');
  const hovered = [];
  for (const id of ['avengers', 'iron-man-2', 'thor']) {
    const m = await hoverCard(id);
    hovered.push(id + ':' + m.n);
    if (!m.n) errors.push('hovering ' + id + ' names none of its lines');
    if (m.overlaps || m.onCards) errors.push('hovering ' + id + ': ' + m.overlaps + ' overlapping labels, ' + m.onCards + ' on a card');
  }
  out.hover = hovered;
  // A long line with one character is named where it fits, and nothing says
  // "+K more threads" (Andre, 2026-11-28).
  const hulk = out.hulk = await hoverCard('incredible-hulk');
  if (!hulk.texts.some(t => /^Bruce Banner( \+\d+)?$/.test(t)) || hulk.texts.some(t => /thread/.test(t)) || hulk.overlaps) errors.push('hovering The Incredible Hulk: its long line to The Avengers should read "Bruce Banner" (+ who else they share), with no "more threads" and no overlap: ' + JSON.stringify(hulk.texts));
  await page.setViewportSize(vp);
  // Hover lights only the lines that can be followed on screen: every lit line
  // ends at a card on screen (or within 40px of it), and a line to a card far
  // off screen stays out (Notion "Connections: hover lights only the lines you
  // can follow on screen", Andre, 2026-11-29). The First Avenger, at the
  // default view, has lines to titles in later rows below the fold.
  await hoverCard('cap-first-avenger');
  const far = out.farLines = await page.evaluate(() => {
    const id = 'cap-first-avenger';
    // On screen: the card's center is (the line rule, 2026-12-01).
    const near = (o) => { const r = document.querySelector('.card[data-id="' + o + '"]').getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; return x > 0 && x < innerWidth && y > 0 && y < innerHeight; };
    const ls = [...document.querySelectorAll('.connection-layer path[data-ch]')].filter(p => p.dataset.a === id || p.dataset.b === id).map(p => ({ o: p.dataset.a === id ? p.dataset.b : p.dataset.a, lit: p.dataset.em === '1' }));
    const count = +((document.querySelector('.card[data-id="' + id + '"] .card-conn') || {}).textContent || '').replace(/\D/g, '') || 0;
    return { lines: ls.length, lit: ls.filter(l => l.lit).length, titles: new Set(ls.map(l => l.o)).size, count, far: ls.filter(l => !near(l.o)).map(l => l.o) };
  });
  if (!far.lit || far.far.length || far.lit !== far.lines || far.lit !== far.titles || !(far.titles < far.count)) errors.push('hovering The First Avenger: one lit line to each connected title on screen, none to a title off screen (fewer than its count): ' + JSON.stringify(far));
  // A pointer moving fast along a line doesn't light it; stopping on it does
  // (Notion "Connections: line hover waits while the pointer is moving fast",
  // Andre, 2026-11-29). Playwright's own moves are too slow to be fast, so the
  // sweep sends the pointer events itself, 8ms apart, along the Hulk →
  // Avengers line where it shows between the cards.
  await page.mouse.move(700, 30); await page.waitForTimeout(500);
  const sweep = out.fastSweep = await page.evaluate(async () => {
    const q = [...document.querySelectorAll('.connection-layer path[data-ch]')].find(p => [p.dataset.a, p.dataset.b].includes('incredible-hulk') && [p.dataset.a, p.dataset.b].includes('avengers'));
    if (!q) return null;
    const L = q.getTotalLength(), m = q.getScreenCTM(), pts = [];
    for (let k = 0; k <= 200; k += 2) { const r = q.getPointAtLength(L * k / 200), p = { x: r.x * m.a + r.y * m.c + m.e, y: r.x * m.b + r.y * m.d + m.f }, top = document.elementFromPoint(p.x, p.y); if (top && top.getAttribute('data-hit')) pts.push(p); }
    const tip = () => !!document.querySelector('.line-tooltip .tt-titles');
    let prev = document.body, litWhileFast = 0; const t0 = performance.now();
    for (const p of pts) {
      const t = document.elementFromPoint(p.x, p.y) || document.body, o = { clientX: p.x, clientY: p.y, bubbles: true };
      t.dispatchEvent(new PointerEvent('pointermove', o));
      if (t !== prev) { prev.dispatchEvent(new MouseEvent('mouseout', { ...o, relatedTarget: t })); t.dispatchEvent(new MouseEvent('mouseover', { ...o, relatedTarget: prev })); prev = t; }
      t.dispatchEvent(new MouseEvent('mousemove', o));
      await new Promise(r => setTimeout(r, 8));
      if (tip()) litWhileFast++;
    }
    const ms = Math.round(performance.now() - t0);
    await new Promise(r => setTimeout(r, 450));
    const litAfterRest = tip();
    prev.dispatchEvent(new MouseEvent('mouseout', { clientX: 700, clientY: 30, bubbles: true, relatedTarget: document.body }));
    return { samples: pts.length, ms, litWhileFast, litAfterRest };
  });
  if (!sweep || sweep.samples < 20 || sweep.litWhileFast || !sweep.litAfterRest) errors.push('a fast pass along the Hulk → Avengers line should light nothing, and stopping on it should light it: ' + JSON.stringify(sweep));
  // The pointer in the gap between two lines of a bundle finds the bundle.
  await page.mouse.move(700, 30); await page.waitForTimeout(300);
  const gap = await page.evaluate(() => { const ps = [...document.querySelectorAll('.connection-layer path[data-a="iron-man"][data-b="iron-man-2"][data-ch]')]; if (ps.length < 2) return null;
    const at = (q) => { const L = q.getTotalLength(), r = q.getPointAtLength(L / 2), m = q.getScreenCTM(); return { x: r.x * m.a + r.y * m.c + m.e, y: r.x * m.b + r.y * m.d + m.f }; };
    const a = at(ps[0]), b = at(ps[1]); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.round(Math.hypot(a.x - b.x, a.y - b.y)) }; });
  if (gap) {
    await page.mouse.move(gap.x, gap.y, { steps: 2 }); await page.waitForTimeout(400);
    out.gapTip = await page.evaluate(() => { const t = document.querySelector('.line-tooltip .tt-titles'); return t ? t.textContent.replace(/\s+/g, ' ').trim() : null; });
    if (out.gapTip !== 'Iron Man ↔ Iron Man 2') errors.push('the pointer between two lines of the Iron Man → Iron Man 2 bundle (' + gap.d + 'px apart) found nothing: ' + JSON.stringify(out.gapTip));
  } else errors.push('no Iron Man → Iron Man 2 bundle to point into');
  // The pair view names its lines (Andre, 2026-11-28: it named none).
  await go('');
  await page.evaluate(() => document.querySelector('path[data-a="iron-man"][data-b="iron-man-2"][data-ch]').dispatchEvent(new MouseEvent('click', { bubbles: true })));
  await page.waitForTimeout(1500); await page.mouse.move(700, 30); await page.waitForTimeout(300);
  const pair = out.pair = await page.evaluate(read);
  if (['James Rhodes', 'Pepper Potts', 'Happy Hogan'].some(t => !pair.texts.includes(t)) || pair.overlaps) errors.push('the Iron Man ↔ Iron Man 2 pair view should name James Rhodes, Pepper Potts and Happy Hogan, with no overlap: ' + JSON.stringify(pair));

  // Follow the thread, every title.
  const ids = await page.evaluate(() => window.TITLES.map(t => t.id));
  let named = 0;
  for (const id of ids) {
    await go('titles/' + id + '?explore=thread');
    const m = await page.evaluate(read);
    named += m.n;
    if (m.texts.some(t => /thread/.test(t))) errors.push('Follow the thread, ' + id + ': a "more threads" count is back: ' + JSON.stringify(m.texts));
    if (m.overlaps || m.onCards) errors.push('Follow the thread, ' + id + ': ' + m.overlaps + ' overlapping labels, ' + m.onCards + ' on a card');
    if (id === 'gotg') {
      out.gotg = m.texts;
      ['Peter Quill', 'Gamora', 'Rocket', '+4 more'].forEach(t => { if (!m.texts.includes(t)) errors.push('Guardians of the Galaxy thread lacks "' + t + '": ' + JSON.stringify(m.texts)); });
    }
  }
  out.threadLabels = named;

  // The selected ring.
  await go('titles/iron-man-2');
  const ring = out.ring = await page.evaluate(() => ({ ...(() => { const ls = [...document.querySelectorAll('svg.connection-labels > g')]; return { labels: ls.map(g => g.textContent) }; })(),
    marks: [...document.querySelectorAll('.card[data-id]:not(.ring-hidden) .char-mark-faces')].map(f => f.closest('.card').getAttribute('data-id')) }));
  if (ring.labels.length !== 1 || !/^Tony Stark · in \d+ of these$/.test(ring.labels[0])) errors.push('Iron Man 2 ring: expected one lead line, got ' + JSON.stringify(ring.labels));
  // A Char mark line carries no dot (Andre, 2026-11-28: beside a portrait it
  // read as the character's color).
  const markDots = await page.evaluate(() => document.querySelectorAll('.card-mark-line .card-phase, .card-mark-line .card-reality').length);
  if (markDots) errors.push('Iron Man 2 ring: ' + markDots + ' Char mark lines still carry a phase dot');
  if (!ring.marks.includes('iron-man-3')) errors.push('Iron Man 2 ring: its first circle has no names on the cards: ' + JSON.stringify(ring.marks));
  // A capped ring (Notion "Connections: a capped ring", Andre, 2026-11-29):
  // What If…? draws its 6 closest lines and "+59 more"; the button draws all
  // 65 and reads "Show fewer", which caps it again; the selection stays.
  // (55 since "Every official release", 2026-12-06; 58 with the One-Shots,
  // 2026-12-27; 65 with Howard Stark and Agents of S.H.I.E.L.D., 2026-12-28.)
  await go('titles/what-if');
  const capRead = () => page.evaluate(() => ({ lines: document.querySelectorAll('.connection-layer path[data-ch]').length, btn: (document.querySelector('.ring-more button') || {}).textContent || null, path: location.pathname }));
  const cap = out.cappedRing = { capped: await capRead() };
  if (cap.capped.btn) { await page.click('.ring-more button'); await page.waitForTimeout(500); cap.all = await capRead(); await page.click('.ring-more button'); await page.waitForTimeout(500); cap.back = await capRead(); }
  if (cap.capped.lines !== 6 || cap.capped.btn !== '+59 more' || !cap.all || cap.all.lines !== 65 || cap.all.btn !== 'Show fewer' || cap.all.path !== '/titles/what-if' || !cap.back || cap.back.lines !== 6) errors.push('What If…? ring: expected 6 lines and "+59 more", 65 and "Show fewer" after a click, then 6 again: ' + JSON.stringify(cap));
  await go('titles/thor');
  const rh = out.ringHover = await hoverCard('thor-ragnarok');
  rh.lines = await page.evaluate(() => [...document.querySelectorAll('path[data-em="1"][data-ch]')].map(p => p.getAttribute('data-ch')));
  if (rh.texts[0] === undefined || !rh.texts.includes('Thor') || rh.overlaps || rh.texts.some(t => /thread/.test(t))) errors.push("Thor's ring, hovering Ragnarok: expected its line's characters named, Thor first, with no overlap and no \"more threads\": " + JSON.stringify(rh.texts));
  if (rh.texts.some(t => /more/.test(t))) errors.push("Thor's ring, hovering Ragnarok: its line should list every shared character: " + JSON.stringify(rh.texts));
  if (rh.lines.length < 3) errors.push("Thor's ring, hovering Ragnarok: its line should fan out into one per shared character: " + JSON.stringify(rh.lines));
  // ...and the details panel lights who Thor shares with Ragnarok, and fades the rest.
  const panel = out.ringPanel = await page.evaluate(() => [...document.querySelectorAll('.drawer.open .cast-person')].map(e => e.querySelector('[data-char]').getAttribute('data-char') + ':' + (e.dataset.shared || '-')));
  if (panel.join() !== 'thor:1,loki:1,jane:0,odin:1,sif:0,heimdall:1,clint:0,phil-coulson-gregg:0,jasper-sitwell-hernandez:0') errors.push("Thor's ring, hovering Ragnarok: the details panel should light Thor, Loki, Odin and Heimdall: " + JSON.stringify(panel));
  // A character hovered in the cast is named on the ring's cards and under
  // the selected one.
  await page.mouse.move(700, 30); await page.waitForTimeout(300);
  await page.locator('.drawer.open .cast-row[data-char="clint"]').hover(); await page.waitForTimeout(450);
  const ch = out.ringCast = await page.evaluate(() => ({ labels: [...document.querySelectorAll('svg.connection-labels > g')].map(g => g.textContent),
    marks: [...document.querySelectorAll('.card[data-id]:not(.ring-hidden) .char-mark-faces')].map(f => (f.parentElement.textContent || '').trim()) }));
  if (!ch.labels.some(t => /^Clint Barton · in \d+ of these$/.test(t))) errors.push("Thor's ring, Clint Barton hovered in the cast: no line under Thor naming him: " + JSON.stringify(ch.labels));
  if (!ch.marks.length || ch.marks.some(m => m !== 'Clint Barton')) errors.push("Thor's ring, Clint Barton hovered in the cast: the cards should name him: " + JSON.stringify(ch.marks));
  // Cast and connections lists the main characters first, in their order
  // (Notion "Details: cast list in main-character order").
  const order = out.castOrder = await page.evaluate(() => [...document.querySelectorAll('.drawer.open .cast-row[data-char]')].map(b => b.getAttribute('data-char')));
  if (order.slice(0, 4).join() !== 'thor,loki,jane,odin') errors.push("Thor's cast should start Thor, Loki, Jane Foster, Odin: " + JSON.stringify(order));

  // A guide opened from a title's details names its current stop's lines, as
  // the same address loaded fresh does (opening a guide clears the selection;
  // Andre, 2026-11-28: no names on the guide).
  await go('titles/infinity-war');
  await page.getByText(/^Part of/).first().click(); await page.waitForTimeout(400);
  await page.getByText('Catch up before Avengers: Doomsday').first().click(); await page.waitForTimeout(2200);
  await page.mouse.move(700, 30); await page.waitForTimeout(300);
  const guide = out.guide = await page.evaluate(read);
  if (!guide.texts.includes('Tony Stark') || guide.overlaps) errors.push('the Doomsday guide, opened from Infinity War\'s details: its first stop\'s lines should be named (Tony Stark…), with no overlap: ' + JSON.stringify(guide));

  // Portuguese.
  await go('pt/titulos/guardioes-da-galaxia?explore=thread');
  const pt = out.pt = await page.evaluate(read);
  if (!pt.texts.includes('+4 outros') || pt.overlaps) errors.push('Portuguese Guardians thread: ' + JSON.stringify(pt));

  console.log(JSON.stringify({ ...out, errors }, null, 1));
  await browser.close();
  server.close();
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
