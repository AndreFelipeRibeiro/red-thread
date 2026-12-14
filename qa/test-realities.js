// Realities on Connections and in Filters (Notion "Realities", Round 6, Andre
// approved 2026-11-29; "Filters: When, Where, What").
//   - Story order on desktop: one lane per reality (six), each title on its
//     reality's lane in story order; the lanes' names, tracks and bridges;
//     a visit mark under No Way Home and Multiverse of Madness.
//   - The minimap time bar: a dot per title, a window while zoomed in, a
//     click on a dot moves the camera to it; zoom at its right end; a lane
//     hovered on it bolds that lane's track on the canvas.
//   - The count pill opens "On the canvas", which is Where: unchecking What
//     If…? takes its lane and cards out, writes reality=, zooms the camera
//     out and the pill reads "N of all" (the titles outside What If…?) with the realities shown; its ×
//     brings it back; in Release order the same choice takes the cards out.
//   - Filters: Where narrows to a reality; When's "Coming soon" keeps only
//     unreleased titles; an (i) opens a reality's card.
//   - Phones keep Story order's era rows; Portuguese names the lanes.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8432;
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { appReady } = require('./ready');

const S = __dirname;
const SITE = process.env.SITE ? path.join(S, process.env.SITE) : path.join(S, '..', 'dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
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
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await new Promise((r) => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(NOWELCOME);
  const page = await ctx.newPage();
  const errors = [];
  const out = {};
  page.on('pageerror', (e) => errors.push('page error: ' + e.message));
  const go = async (q) => { await page.goto(URL_BASE + q); await appReady(page, 900); await page.mouse.move(700, 30); await wait(500); };
  const zoom = async (z) => {
    await page.locator('.zoom-val').dblclick();
    await page.locator('.zoom-ctl input').fill(String(z));
    await page.keyboard.press('Enter');
    await page.mouse.move(700, 30);
    await wait(1100);
  };

  // ---- The lanes ----------------------------------------------------------
  await go('?sort=chrono');
  const lanes = out.lanes = await page.evaluate(() => {
    const y = (id) => { const c = document.querySelector(`.card[data-id="${id}"]`); return c ? Math.round(c.getBoundingClientRect().top) : null; };
    return {
      labels: [...document.querySelectorAll('.lane-label')].map((l) => l.dataset.lane),
      tracks: document.querySelectorAll('.lane-tracks path').length,
      notes: [...document.querySelectorAll('.lane-note')].map((n) => n.textContent),
      marks: [...document.querySelectorAll('.visit-mark')].map((m) => m.textContent),
      y: { loki: y('loki-s1'), whatIf: y('what-if'), ironMan: y('iron-man'), endgame: y('endgame'), ff: y('fantastic-four'), deadpool: y('deadpool-3'), spidey: y('friendly-spidey') },
      dots: document.querySelectorAll('.time-bar .time-dot').length,
      plainZoom: !!document.querySelector('.zoom-ctl.plain'),
      total: window.TITLES.length,
    };
  });
  if (lanes.labels.join() !== 'tva,whatif,616,828,10005,86445') errors.push('Story order should show six lanes, top to bottom: ' + JSON.stringify(lanes.labels));
  const Y = lanes.y;
  if (!(Y.loki < Y.whatIf && Y.whatIf < Y.ironMan && Y.ironMan === Y.endgame && Y.ironMan < Y.ff && Y.ff < Y.deadpool && Y.deadpool < Y.spidey)) errors.push('each title should sit on its reality\'s lane: ' + JSON.stringify(Y));
  // The two bridges that start a branch read "Nexus event · …" (Nexus events, 2026-12-12).
  for (const n of ['Nexus event · the 2012 Loki escapes', 'Nexus event · the multiverse opens', 'the TVA steps in', 'into Doomsday', 'the realities meet']) if (!lanes.notes.includes(n)) errors.push(`the lanes should say "${n}": ` + JSON.stringify(lanes.notes));
  if (!lanes.marks.some((m) => /visits Earth-838/.test(m)) || !lanes.marks.some((m) => /visitors from 2 other Earths/.test(m))) errors.push('Multiverse of Madness and No Way Home should carry their visit marks: ' + JSON.stringify(lanes.marks));
  if (lanes.dots !== lanes.total || !lanes.plainZoom) errors.push(`the minimap should have ${lanes.total} dots (one per title) and the zoom at its right end: ` + JSON.stringify({ dots: lanes.dots, plainZoom: lanes.plainZoom }));

  // ---- Wayfinding across lanes (Andre, 2026-11-30: W1 + W3, W2 at lane ------
  // starts, and room where the story jumps far) ---------------------------------
  const way = out.wayfinding = await page.evaluate(async () => {
    const box = (id) => { const c = document.querySelector(`.card[data-id="${id}"]`); return c ? c.getBoundingClientRect() : null; };
    const step = box('incredible-hulk').left - box('iron-man').left;
    const jump = box('cap-first-avenger').left - box('eyes-of-wakanda').left;
    const notes = [...document.querySelectorAll('.lane-note')].map((n) => n.textContent);
    [...document.querySelectorAll('.time-dot')].find((b) => b.getAttribute('aria-label') === 'Shang-Chi and the Legend of the Ten Rings').click();
    await new Promise((r) => setTimeout(r, 1500));
    const chips = [...document.querySelectorAll('.edge-chip')].map((c) => c.dataset.lane + ':' + c.textContent);
    const above = document.querySelector('.edge-chip[data-lane="whatif"]');
    if (above) above.click();
    await new Promise((r) => setTimeout(r, 1300));
    const vp = document.querySelector('.viewport').getBoundingClientRect();
    const wi = box('what-if');
    const wentUp = !!wi && wi.top > vp.top && wi.bottom < vp.bottom;
    const bridge = document.querySelector('path[data-bridge="multiverse"]');
    let bridged = null;
    if (bridge) {
      [...document.querySelectorAll('.time-dot')].find((b) => b.getAttribute('aria-label') === 'Loki').click();
      await new Promise((r) => setTimeout(r, 1500));
      document.querySelector('path[data-bridge="multiverse"]').dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 1300));
      const w = box('what-if');
      bridged = !!w && Math.abs(w.left + w.width / 2 - (vp.left + vp.width / 2)) < 40;
    }
    return { step: Math.round(step), jump: Math.round(jump), notes: notes.filter((n) => /years|begins/.test(n)), chips, wentUp, bridged };
  });
  if (!(way.jump > way.step * 2) || !way.notes.some((n) => /3,200 years/.test(n))) errors.push('Eyes of Wakanda and Captain America sit apart, the gap named "≈ 3,200 years": ' + JSON.stringify(way));
  if (!way.notes.some((n) => /Earth-828 begins/.test(n))) errors.push('the Sacred Timeline marks where Earth-828 begins: ' + JSON.stringify(way.notes));
  if (!way.chips.some((c) => /^whatif:.*What If…\?.*above/.test(c)) || !way.wentUp) errors.push('in 2024 a chip says What If…? runs above, and takes you there: ' + JSON.stringify(way));
  if (way.bridged !== true) errors.push('clicking the multiverse bridge from Loki goes to What If…?: ' + JSON.stringify(way));

  // ---- A two-finger swipe pans, a pinch zooms (Andre, 2026-11-30) ------------
  const wheel = out.wheel = await page.evaluate(async () => {
    const vp = document.querySelector('.viewport'), cv = document.querySelector('.canvas');
    const r = vp.getBoundingClientRect();
    const at = { clientX: r.left + 600, clientY: r.top + 300, bubbles: true, cancelable: true };
    const m = () => { const t = cv.style.transform.match(/translate3d\(([-\d.]+)px, ([-\d.]+)px.*scale\(([\d.]+)\)/); return t ? t.slice(1).map(Number) : null; };
    const a = m();
    for (let i = 0; i < 10; i++) { vp.dispatchEvent(new WheelEvent('wheel', { ...at, deltaX: 40 })); await new Promise((res) => setTimeout(res, 16)); }
    await new Promise((res) => setTimeout(res, 300));
    const b = m();
    for (let i = 0; i < 5; i++) { vp.dispatchEvent(new WheelEvent('wheel', { ...at, deltaY: -20, ctrlKey: true })); await new Promise((res) => setTimeout(res, 16)); }
    await new Promise((res) => setTimeout(res, 600));
    // A fast sideways swipe stays the canvas's: its default (the browser's
    // back or forward) is cancelled, and the page doesn't overscroll.
    const fast = new WheelEvent('wheel', { ...at, deltaX: -240 });
    vp.dispatchEvent(fast);
    return { a, b, c: m(), prevented: fast.defaultPrevented, overscroll: getComputedStyle(document.documentElement).overscrollBehaviorX };
  });
  if (!wheel.a || !wheel.b || !wheel.c || !(wheel.a[0] - wheel.b[0] > 300) || wheel.a[2] !== wheel.b[2] || !(wheel.c[2] > wheel.b[2]) || !wheel.prevented || wheel.overscroll !== 'none') errors.push('in the Multiverse a sideways swipe pans without zooming, and a pinch zooms: ' + JSON.stringify(wheel));

  // One bird's-eye hold for every flight, 2 seconds for a visitor (Andre,
  // 2026-12-02; automated browsers keep a short one).
  const hold = out.birdsEyeHold = await page.evaluate(() => window.MCU_BIRDS_EYE_HOLD);
  if (hold !== 2000) errors.push('the bird\'s-eye hold should be 2000ms for every flight: ' + hold);

  // ---- Notes give way at bird's-eye (Andre, 2026-11-30) ----------------------
  // A note that would touch a card, a lane's name or another note hides; at
  // the reading zoom they all show.
  const notes = () => page.evaluate(() => [...document.querySelectorAll('.lane-note')].filter((n) => n.dataset.hidden === '1').map((n) => n.textContent));
  await zoom(100);
  const near = out.notesNear = await notes();
  await zoom(15);
  const far = out.notesFar = await notes();
  if (near.length || !far.some((t) => /3,200 years/.test(t)) || !far.some((t) => /Earth-828 begins/.test(t))) errors.push('canvas notes hide where they would touch a card at bird\'s-eye, and all show up close: ' + JSON.stringify({ near, far }));
  // A hovered card draws a line to every title it connects to on screen, not
  // only each person's neighbors, and its dot's card says how many it has
  // (Andre, 2026-11-30).
  // The title hovered is the first of these well-connected ones wholly on
  // screen: how much of the story fits at bird's-eye depends on the catalog's
  // size (Thor: The Dark World went off the edge with "Every official
  // release", 2026-12-06).
  const hubId = out.hoverHubId = await page.evaluate(() => {
    const vp = document.querySelector('.viewport').getBoundingClientRect();
    return ['thor-dark-world', 'avengers', 'aou', 'civil-war', 'infinity-war', 'endgame'].find((id) => {
      const c = document.querySelector('.card[data-id="' + id + '"]'); if (!c) return false;
      const r = c.getBoundingClientRect(); return r.left >= vp.left && r.right <= vp.right && r.top >= vp.top && r.bottom <= vp.bottom;
    }) || null;
  });
  if (hubId) { await page.hover('.card[data-id="' + hubId + '"]'); await wait(900); }
  const hub = out.hoverHub = !hubId ? { id: null } : await page.evaluate((id) => ({
    id,
    lines: new Set([...document.querySelectorAll('path[data-em="1"]')].filter((p) => p.dataset.a === id || p.dataset.b === id).map((p) => p.dataset.a + '>' + p.dataset.b)).size,
    tip: (document.querySelector('.time-tip-conn') || {}).textContent || '',
    // Its connected titles whose cards are wholly on screen.
    inView: (() => {
      const me = window.TITLES.find((t) => t.id === id);
      const pr = (c) => (window.CHARACTERS[c] && window.CHARACTERS[c].prime) || c;
      const mine = new Set(me.cast.map(pr));
      const vp = document.querySelector('.viewport').getBoundingClientRect();
      return window.TITLES.filter((t) => t.id !== me.id && t.cast.some((c) => mine.has(pr(c)))).filter((t) => {
        const c = document.querySelector('.card[data-id="' + t.id + '"]'); if (!c) return false;
        const r = c.getBoundingClientRect(); return r.left >= vp.left && r.right <= vp.right && r.top >= vp.top && r.bottom <= vp.bottom;
      }).length;
    })(),
  }), hubId);
  await page.mouse.move(700, 30);
  if (!hubId || !(hub.inView >= 3) || !(hub.lines >= hub.inView) || !/\d+ connections/.test(hub.tip)) errors.push('hovering a well-connected title at bird\'s-eye draws its lines to every connected title on screen, and its dot\'s card counts them: ' + JSON.stringify(hub));

  // ---- The minimap moves the camera ----------------------------------------
  await zoom(60);
  const seek = out.seek = await page.evaluate(async () => {
    const vp = document.querySelector('.viewport').getBoundingClientRect();
    const onScreen = (id) => { const r = document.querySelector(`.card[data-id="${id}"]`).getBoundingClientRect(); return r.left >= vp.left && r.right <= vp.right && r.top >= vp.top && r.bottom <= vp.bottom; };
    const before = onScreen('deadpool-3');
    const win = !!document.querySelector('.time-window');
    [...document.querySelectorAll('.time-dot')].find((b) => b.getAttribute('aria-label') === 'Deadpool & Wolverine').click();
    await new Promise((r) => setTimeout(r, 1200));
    return { before, win, after: onScreen('deadpool-3') };
  });
  if (!seek.win || seek.before || !seek.after) errors.push('at 60% the minimap shows a window, and a click on a dot brings that title on screen: ' + JSON.stringify(seek));
  // The window is as tall as the lanes on screen, and dragging it down moves
  // the canvas down through the lanes (Andre, 2026-11-30).
  const rows = out.windowRows = await page.evaluate(async () => {
    const el = document.querySelector('.time-window');
    const cy = () => Number((document.querySelector('.canvas').style.transform.match(/translate3d\([-\d.]+px, ([-\d.]+)px/) || [])[1]);
    const r = el.getBoundingClientRect(), track = document.querySelector('.time-track').getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const ev = (t, yy) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: x, clientY: yy, pointerId: 1, pointerType: 'mouse', buttons: 1 }));
    const y0 = cy();
    ev('pointerdown', y);
    for (let i = 1; i <= 8; i++) { ev('pointermove', y + i); await new Promise((res) => setTimeout(res, 20)); }
    await new Promise((res) => setTimeout(res, 150));
    ev('pointerup', y + 8);
    await new Promise((res) => setTimeout(res, 300));
    return { h: Math.round(r.height), barH: Math.round(track.height + 12), moved: Math.round(y0 - cy()) };
  });
  if (!(rows.h < rows.barH) || !(rows.moved > 100)) errors.push('the minimap window is as tall as the lanes on screen, and dragging it down moves the canvas down: ' + JSON.stringify(rows));
  // Hovering a lane on the minimap bolds that lane's track on the canvas
  // (Andre, 2026-11-30), and only while hovered.
  await page.hover('.time-lane[aria-label="Earth-828"]');
  await new Promise((r) => setTimeout(r, 300));
  const hot = out.laneHover = await page.evaluate(() => ({
    hot: [...document.querySelectorAll('.lane-label.hot')].map((l) => l.dataset.lane),
    widths: [...new Set([...document.querySelectorAll('.lane-tracks path')].map((p) => p.style.strokeWidth))].length,
  }));
  await page.mouse.move(700, 200);
  await new Promise((r) => setTimeout(r, 300));
  hot.after = await page.evaluate(() => document.querySelectorAll('.lane-label.hot').length);
  if (hot.hot.join() !== '828' || hot.widths < 2 || hot.after) errors.push('hovering Earth-828 on the minimap bolds its track and name on the canvas, then lets go: ' + JSON.stringify(hot));
  // A card hovered on the canvas answers on the minimap: its dot grows and
  // its name shows over it (Andre, 2026-11-30).
  await page.evaluate(async () => { [...document.querySelectorAll('.time-dot')].find((b) => b.getAttribute('aria-label') === 'Iron Man').click(); await new Promise((r) => setTimeout(r, 1300)); });
  await page.hover('.card[data-id="iron-man"] .card-title');
  await new Promise((r) => setTimeout(r, 500));
  const canvasHot = out.canvasHot = await page.evaluate(() => {
    const tip = document.querySelector('.minimap-tip');
    const r = tip ? tip.getBoundingClientRect() : null;
    return { dot: (document.querySelector('.time-dot.canvas-hot') || {}).ariaLabel || null, tip: tip ? tip.innerText.split('\n')[0] : null, poster: !!(tip && tip.querySelector('img, .poster-art, [class*="poster"]')), inside: !!r && r.left >= 0 && r.right <= innerWidth };
  });
  await page.mouse.move(700, 30); await new Promise((r) => setTimeout(r, 400));
  canvasHot.after = await page.evaluate(() => !!document.querySelector('.time-dot.canvas-hot'));
  if (canvasHot.dot !== 'Iron Man' || canvasHot.tip !== 'Iron Man' || !canvasHot.inside || canvasHot.after) errors.push('hovering Iron Man on the canvas grows its dot and shows its card over the minimap, on screen, then lets go: ' + JSON.stringify(canvasHot));
  // The other way round: a dot hovered on the minimap outlines its card, and
  // a lane's name hovered on the canvas thickens its line on the minimap.
  await page.hover('.time-dot[aria-label="Iron Man"]');
  await new Promise((r) => setTimeout(r, 400));
  const echo = out.echo = await page.evaluate(() => [...document.querySelectorAll('.card.bar-echo')].map((c) => c.dataset.id));
  await page.mouse.move(700, 30); await new Promise((r) => setTimeout(r, 300));
  await page.hover('.lane-label[data-lane="616"] span:nth-child(2)');
  await new Promise((r) => setTimeout(r, 300));
  const nameLane = out.nameLane = await page.evaluate(() => { const l = document.querySelector('.time-lane[aria-label="Sacred Timeline"] > span'); return l ? l.style.height : null; });
  await page.mouse.move(700, 30); await new Promise((r) => setTimeout(r, 300));
  if (echo.join() !== 'iron-man') errors.push('hovering Iron Man\'s dot outlines its card: ' + JSON.stringify(echo));
  if (nameLane !== '2px') errors.push('hovering the Sacred Timeline\'s name thickens its minimap line: ' + JSON.stringify(nameLane));

  // ---- The count pill's menu -----------------------------------------------
  // The menu is Where (Notion "The count pill's reality menu doesn't update
  // the address (?reality=)", Andre, 2026-12-02: "work exactly how the
  // Filters (where) work"): unchecking a reality takes its lane and cards
  // out, writes reality=, and the camera zooms out to frame what is left.
  const fold = out.fold = await page.evaluate(async () => {
    const scale = () => new DOMMatrix(getComputedStyle(document.querySelector('.canvas')).transform).a;
    document.querySelector('.ctx-pill').click();
    await new Promise((r) => setTimeout(r, 400));
    const rows = [...document.querySelectorAll('.ctx-menu label')].map((l) => l.dataset.reality);
    const before = scale();
    document.querySelector('.ctx-menu [data-reality="whatif"] [data-slot="checkbox"]').click();
    await new Promise((r) => setTimeout(r, 1600));
    const r = {
      rows, before, after: scale(),
      pill: document.querySelector('.ctx-pill').textContent,
      chip: (document.querySelector('.ctx-hidden') || {}).textContent || null,
      lane: !!document.querySelector('.lane-label[data-lane="whatif"]'),
      whatIfCard: !!document.querySelector('.card[data-id="what-if"]'),
      url: location.search,
      total: window.TITLES.length,
      shown: window.TITLES.filter((t) => t.reality !== 'whatif').length,
    };
    const chip = document.querySelector('.ctx-unhide');
    if (chip) chip.click();
    await new Promise((r) => setTimeout(r, 1200));
    r.back = !!document.querySelector('.card[data-id="what-if"]');
    return r;
  });
  if (fold.rows.join() !== '616,tva,whatif,828,10005,86445') errors.push('the count pill lists the six realities, the Sacred Timeline first: ' + JSON.stringify(fold.rows));
  if (!fold.pill.startsWith(fold.shown + ' of ' + fold.total) || !fold.chip || fold.lane || fold.whatIfCard || !/reality=10005,616,828,86445,tva(&|$)/.test(fold.url) || !(fold.after < fold.before * 0.9) || !fold.back) errors.push('unchecking What If…? takes its lane and cards out, writes reality=, zooms the camera out, and the pill names the rest; its × brings it back: ' + JSON.stringify(fold));
  // Hovering a row shows that reality's light card, as the (i) in Filters does.
  if (!(await page.$('.ctx-menu'))) { await page.click('.ctx-pill'); await wait(400); }
  await page.hover('.ctx-menu [data-reality="10005"]');
  await wait(600);
  const rowCard = out.rowCard = await page.evaluate(() => { const c = document.querySelector('.reality-pop'); return c ? c.textContent : null; });
  if (!rowCard || !/Earth-10005/.test(rowCard) || !/Deadpool & Wolverine/.test(rowCard)) errors.push('hovering a count menu row shows that reality\'s card: ' + JSON.stringify(rowCard));
  await page.keyboard.press('Escape');
  // In the orders without lanes the same choice takes the cards out, and the
  // count leaves them out (Andre, 2026-12-02: "Yes, count them"); the pill
  // names the realities still shown (Andre, the same day).
  await go('?sort=imdb');
  const dimCount = out.dimCount = await page.evaluate(async () => {
    document.querySelector('.ctx-pill').click();
    await new Promise((r) => setTimeout(r, 400));
    for (const id of ['616', 'tva', 'whatif', '828', '10005']) { document.querySelector(`.ctx-menu [data-reality="${id}"] [data-slot="checkbox"]`).click(); await new Promise((r) => setTimeout(r, 200)); }
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await new Promise((r) => setTimeout(r, 600));
    const r = { pill: document.querySelector('.ctx-pill').textContent, note: (document.querySelector('.ctx-hidden') || {}).textContent || null };
    const chip = document.querySelector('.ctx-unhide'); if (chip) chip.click();
    await new Promise((r) => setTimeout(r, 600));
    r.back = document.querySelector('.ctx-pill').textContent;
    r.total = window.TITLES.length;
    return r;
  });
  if (!dimCount.pill.startsWith('2 of ' + dimCount.total) || dimCount.note !== 'Earth-86445' || !dimCount.back.startsWith(dimCount.total + ' titles')) errors.push('IMDb with one reality shown: the pill counts 2 of all titles and names Earth-86445; × brings them all back: ' + JSON.stringify(dimCount));
  // Where shows in the count pill, as on the phone: the dots, the count, the
  // names and one × that clears it; its menu removes one reality at a time;
  // no reality chips, while other filters keep theirs (Andre, 2026-12-02,
  // "Like phone").
  await go('?sort=imdb&reality=616,828&type=film');
  const wherePill = out.wherePill = await page.evaluate(async () => {
    const chipTexts = () => [...document.querySelectorAll('.ctx-chip')].map((c) => c.textContent);
    const r = { pill: document.querySelector('.ctx-pill').textContent, dots: document.querySelectorAll('.ctx-pill .rounded-full').length, chips: chipTexts() };
    document.querySelector('.ctx-pill').click();
    await new Promise((res) => setTimeout(res, 400));
    r.checked = [...document.querySelectorAll('.ctx-menu label')].filter((l) => l.querySelector('[data-checked]')).map((l) => l.dataset.reality).join();
    document.querySelector('.ctx-menu [data-reality="828"] [data-slot="checkbox"]').click();
    await new Promise((res) => setTimeout(res, 600));
    r.one = document.querySelector('.ctx-pill').textContent;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await new Promise((res) => setTimeout(res, 300));
    document.querySelector('.ctx-where-clear').click();
    await new Promise((res) => setTimeout(res, 600));
    r.cleared = { pill: document.querySelector('.ctx-pill').textContent, url: location.search };
    return r;
  });
  if (!/Sacred Timeline and Earth-828/.test(wherePill.pill) || wherePill.dots !== 2 || wherePill.chips.some((t) => /Sacred|Earth/.test(t)) || !wherePill.chips.some((t) => /Films/.test(t)) || wherePill.checked !== '616,828' || /Earth-828/.test(wherePill.one) || /reality=/.test(wherePill.cleared.url)) errors.push('Where shows in the desktop count pill, one × clears it, its menu removes one reality, no reality chips, Films keeps its chip: ' + JSON.stringify(wherePill));
  await go('');
  await wait(300);

  // In Release order the same choice takes the cards out and the grid closes
  // up, as Where does (desktop opens on the Multiverse since Round 8, so ask
  // for Release date).
  await go('?sort=release');
  const dim = out.dim = await page.evaluate(async () => {
    document.querySelector('.ctx-pill').click();
    await new Promise((r) => setTimeout(r, 400));
    document.querySelector('.ctx-menu [data-reality="tva"] [data-slot="checkbox"]').click();
    await new Promise((r) => setTimeout(r, 900));
    return { loki: !!document.querySelector('.card[data-id="loki-s1"]'), url: location.search };
  });
  if (dim.loki || !/reality=10005,616,828,86445,whatif(&|$)/.test(dim.url)) errors.push('in Release order an unchecked reality\'s cards leave the canvas, as with Where: ' + JSON.stringify(dim));
  // Phases have no color (Notion "Neutral phases", Andre, 2026-11-30): a
  // card's year line has a dot only outside the Sacred Timeline, in its
  // reality's color.
  const dots = out.cardDots = await page.evaluate(() => {
    const d = (id) => { const s = document.querySelector(`.card[data-id="${id}"] .card-reality`); return s ? getComputedStyle(s).backgroundColor : null; };
    const probe = document.createElement('div'); probe.style.color = 'var(--reality-whatif)'; document.body.appendChild(probe);
    const whatif = getComputedStyle(probe).color; probe.remove();
    return { ironMan: d('iron-man'), whatIf: d('what-if'), whatif, phaseDots: document.querySelectorAll('.card-phase').length };
  });
  if (dots.ironMan || !dots.whatIf || dots.whatIf !== dots.whatif || dots.phaseDots) errors.push('a card\'s dot is its reality\'s, and only outside the Sacred Timeline: ' + JSON.stringify(dots));

  // ---- A pair names everyone the two titles share -----------------------------
  // (Andre, 2026-11-30): the pair view of Iron Man ↔ Iron Man 2 left out Tony
  // Stark, whose next title is The Incredible Hulk, while the line's tooltip
  // named him; and a Multiverse pair that isn't next in release order (Captain
  // Marvel ↔ Iron Man 2, Nick Fury) opened on no line at all.
  const pairLabels = (a, b) => page.evaluate(async ([a, b]) => {
    const p = document.querySelector(`path[data-a="${a}"][data-b="${b}"]`);
    if (!p) return null;
    p.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 1200));
    return [...document.querySelectorAll('.connection-labels text')].map((t) => t.textContent);
  }, [a, b]);
  await go('?sort=release');
  const pr = out.pairs = { release: await pairLabels('iron-man', 'iron-man-2') };
  await go('');
  // Iron Man 2 in the middle of the screen, so Captain Marvel is on it too.
  await page.evaluate(async () => { [...document.querySelectorAll('.time-dot')].find((b) => b.getAttribute('aria-label') === 'Iron Man 2').click(); await new Promise((r) => setTimeout(r, 1500)); });
  // The Multiverse's gray lines are thinner than a thread, at rest and
  // hovered (Andre, 2026-12-01: "Both thinner"): 1.5, and 1.25x that hovered.
  const widthOf = (a, b) => page.evaluate(([a, b]) => { const p = [...document.querySelectorAll(`path[data-a="${a}"][data-b="${b}"]`)].find((x) => x.getAttribute('stroke') !== 'transparent'); return p ? Number(p.getAttribute('stroke-width')) : null; }, [a, b]);
  const thin = out.mergedWidth = { rest: await widthOf('captain-marvel', 'iron-man-2') };
  const mid = await page.evaluate(() => { const p = [...document.querySelectorAll('path[data-a="captain-marvel"][data-b="iron-man-2"]')].find((x) => x.getAttribute('stroke') !== 'transparent'); if (!p) return null; const q = p.getPointAtLength(p.getTotalLength() / 2), m = p.getScreenCTM(); return { x: m.a * q.x + m.c * q.y + m.e, y: m.b * q.x + m.d * q.y + m.f }; });
  if (mid) { await page.mouse.move(mid.x, mid.y); await wait(500); thin.hovered = await widthOf('captain-marvel', 'iron-man-2'); await page.mouse.move(700, 30); await wait(400); }
  if (thin.rest !== 1.5 || thin.hovered !== 1.875) errors.push('the Multiverse\'s gray lines are 1.5 wide at rest and 1.875 hovered: ' + JSON.stringify(thin));
  pr.multiverse = await pairLabels('captain-marvel', 'iron-man-2');
  if (!pr.release || ['Tony Stark', 'James Rhodes', 'Pepper Potts', 'Happy Hogan'].some((n) => !pr.release.includes(n))) errors.push('the pair view of Iron Man ↔ Iron Man 2 names all four people they share: ' + JSON.stringify(pr.release));
  if (!pr.multiverse || !pr.multiverse.includes('Nick Fury')) errors.push('the Multiverse pair Captain Marvel ↔ Iron Man 2 opens on Nick Fury\'s line: ' + JSON.stringify(pr.multiverse));

  // Where with several realities fits every chosen lane on screen, above the
  // time bar (Andre, 2026-11-30).
  await go('?reality=828,86445,whatif');
  await wait(900);
  const fit = out.fitRealities = await page.evaluate(() => {
    const vp = document.querySelector('.viewport').getBoundingClientRect();
    const tb = document.querySelector('.time-bar');
    const floor = tb ? tb.getBoundingClientRect().top : vp.bottom;
    const cards = [...document.querySelectorAll('.card[data-id]')].map((c) => { const r = c.getBoundingClientRect(); return { id: c.dataset.id, on: r.top >= vp.top && r.bottom <= floor && r.left >= vp.left && r.right <= vp.right }; });
    return { n: cards.length, want: window.TITLES.filter((t) => ['828', '86445', 'whatif'].includes(t.reality || '616')).length, off: cards.filter((c) => !c.on).map((c) => c.id) };
  });
  if (fit.n !== fit.want || fit.off.length) errors.push('Where with three realities fits all their titles above the time bar: ' + JSON.stringify(fit));

  // ---- A pinned person: their dots red, every lane line faded to 15%, as the
  // library's Pinned variant (Andre, 2026-11-30) ------------------------------
  await go('?char=loki');
  await wait(800);
  const pinned = out.pinned = await page.evaluate(() => ({
    lanes: [...new Set([...document.querySelectorAll('.time-lane > span')].map((l) => l.style.opacity))],
    lit: document.querySelectorAll('.time-dot.lit, .time-dot.current').length,
  }));
  if (pinned.lanes.join() !== '0.15' || !(pinned.lit >= 5)) errors.push('Loki pinned: his dots lit and every minimap lane at 15%: ' + JSON.stringify(pinned));

  // ---- A selected title's ring is not the Multiverse (Andre, 2026-11-30) -----
  // No time bar, and the wheel zooms rather than pans, as in every other
  // view; the selected card is outlined in its lead's color (Thor's yellow).
  await go('titles/thor');
  await wait(800);
  const ring = out.ring = await page.evaluate(async () => {
    const vp = document.querySelector('.viewport'), r = vp.getBoundingClientRect();
    const m = () => { const t = document.querySelector('.canvas').style.transform.match(/scale\(([\d.]+)\)/); return t ? Number(t[1]) : null; };
    const a = m();
    vp.dispatchEvent(new WheelEvent('wheel', { clientX: r.left + 500, clientY: r.top + 300, deltaY: -60, bubbles: true, cancelable: true }));
    await new Promise((res) => setTimeout(res, 300));
    const card = document.querySelector('.card[data-id="thor"]');
    return { timeBar: !!document.querySelector('.time-bar'), zoomed: m() > a, sel: card ? card.style.getPropertyValue('--sel-color') : null, lead: window.CHARACTERS.thor.color };
  });
  if (ring.timeBar || !ring.zoomed || ring.sel !== ring.lead) errors.push('a selected title\'s ring has no time bar, the wheel zooms, and the card takes its lead\'s color: ' + JSON.stringify(ring));
  // A selected title stays when its reality is filtered out, with what's left
  // of its ring (Andre, 2026-11-30: hiding the Sacred Timeline emptied it).
  await go('titles/thor-dark-world?reality=tva,whatif');
  await wait(800);
  const kept = out.keptSelected = await page.evaluate(() => {
    const vp = document.querySelector('.viewport').getBoundingClientRect();
    const c = document.querySelector('.card[data-id="thor-dark-world"]'), r = c && c.getBoundingClientRect();
    return { card: !!c, onScreen: !!r && r.left < vp.right && r.right > vp.left && r.top < vp.bottom && r.bottom > vp.top, others: document.querySelectorAll('.card[data-id="loki-s1"], .card[data-id="what-if"]').length };
  });
  if (!kept.card || !kept.onScreen || kept.others < 2) errors.push('Thor: The Dark World stays selected and on screen with the Sacred Timeline filtered out: ' + JSON.stringify(kept));

  // ---- Filters: Where and When ---------------------------------------------
  await go('?view=list');
  const filt = out.filters = await page.evaluate(async () => {
    [...document.querySelectorAll('.toolbar button')].find((b) => /Filters/.test(b.textContent)).click();
    await new Promise((r) => setTimeout(r, 500));
    const pop = document.querySelector('.filters-pop');
    const sections = [...pop.querySelectorAll('.f-section')].map((s) => s.getAttribute('aria-label'));
    pop.querySelector('[data-reality="828"] button[aria-pressed]').click();
    await new Promise((r) => setTimeout(r, 900));
    const match828 = pop.querySelector('.f-match').textContent;
    pop.querySelector('[data-reality="828"] button[aria-pressed]').click();
    pop.querySelector('[data-release="coming"]').click();
    await new Promise((r) => setTimeout(r, 900));
    const matchComing = pop.querySelector('.f-match').textContent;
    const unreleased = window.TITLES.filter((t) => !window.MCU_isReleased(t)).length;
    pop.querySelector('[data-release="all"]').click();
    return { sections, match828, matchComing, unreleased, total: window.TITLES.length, phases: pop.querySelectorAll('.f-phase-menu, .f-era-menu').length, url: location.search };
  });
  if (filt.sections.join() !== 'When,Where,What') errors.push('Filters has When, Where and What: ' + JSON.stringify(filt.sections));
  if (!filt.match828.startsWith('1 of ' + filt.total)) errors.push('Where: Earth-828 should match one title: ' + filt.match828);
  if (!filt.matchComing.startsWith(filt.unreleased + ' of ' + filt.total)) errors.push(`When: Coming soon should match the ${filt.unreleased} unreleased titles: ` + filt.matchComing);
  // Story eras (2026-12-12): When's phases and eras are two menus.
  if (filt.phases !== 2) errors.push('When has the Phase menu and the Era menu: ' + filt.phases);
  await page.hover('.filters-pop [data-reality="828"] .f-info');
  await wait(600);
  const card = out.realityCard = await page.evaluate(() => { const c = document.querySelector('.reality-pop'); return c ? c.textContent : null; });
  if (!card || !/Earth-828/.test(card) || !/Fantastic Four: First Steps/.test(card) || !/Reed Richards/.test(card)) errors.push('the (i) opens Earth-828\'s card, with its title and its faces: ' + JSON.stringify(card));

  // ---- Portuguese ------------------------------------------------------------
  await go('pt/?sort=chrono');
  const pt = out.pt = await page.evaluate(() => [...document.querySelectorAll('.lane-label')].map((l) => l.textContent.split(/\d/)[0].trim()));
  if (!pt.includes('Linha do Tempo Sagrada') || !pt.includes('Fora do tempo')) errors.push('Portuguese names the lanes: ' + JSON.stringify(pt));

  // ---- End to start: the lines into Doomsday mirror Start to end ------------
  // (Notion "The Multiverse: lines into Doomsday bend the wrong way in End to
  // start, and lanes and lines pop in instead of animating", 2026-12-08.)
  // Each line leaves its lane's first title in story order, runs toward
  // Doomsday and turns up into it from that side, with "into Doomsday" on the
  // outside of the turn; Earth-828 turns first and Earth-10005 runs past it;
  // "Earth-86445 begins" sits at its lane's first title. In canvas pixels.
  const intoGeom = () => page.evaluate(() => {
    const W = 170;
    const at = (id) => { const c = document.querySelector(`.card[data-id="${id}"]`); const m = c && /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(c.style.transform); return m ? { x: +m[1], y: +m[2] } : null; };
    const laneXs = (k) => window.TITLES.filter((t) => (t.reality || '616') === k).map((t) => at(t.id)).filter(Boolean).map((p) => p.x + W / 2);
    const nums = (d) => (d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    const solid = [...document.querySelectorAll('.lane-tracks path:not([class*="hit"])')].filter((p) => !p.getAttribute('stroke-dasharray'));
    const into = (k) => { const p = solid.find((q) => q.getAttribute('stroke') === `var(--reality-${k})` && /Q/.test(q.getAttribute('d'))); if (!p) return null; const n = nums(p.getAttribute('d')); return { start: n[0], runEnd: n[2], turn: n[6] }; };
    const doom = at('doomsday');
    const notes = [...document.querySelectorAll('.lane-note')];
    // The turn's vertical on screen: the canvas is placed at its parent's
    // top left, scaled from there.
    const cv = document.querySelector('.canvas'), m = new DOMMatrix(getComputedStyle(cv).transform), pr = cv.parentElement.getBoundingClientRect();
    const vline = (k) => { const l = into(k); return l ? pr.left + m.e + l.turn * m.a : null; };
    const label = (k) => { const n = notes.find((e) => e.style.color === `var(--reality-${k})` && /Doom|Destino/.test(e.textContent)); if (!n) return null; const r = n.getBoundingClientRect(); return { mid: Math.round((r.left + r.right) / 2), text: n.textContent }; };
    const stub = [...document.querySelectorAll('.lane-tracks path:not([class*="hit"])')].find((p) => p.getAttribute('stroke') === 'var(--reality-86445)' && p.getAttribute('stroke-dasharray'));
    return {
      doomX: doom ? doom.x + W / 2 : null,
      x828: laneXs('828'), x10005: laneXs('10005'), x86445: laneXs('86445'),
      l828: into('828'), l10005: into('10005'),
      v828: vline('828'), v10005: vline('10005'), n828: label('828'), n10005: label('10005'),
      stub86445: stub ? nums(stub.getAttribute('d'))[0] : null,
    };
  });
  for (const [lang, base] of [['en', ''], ['pt', 'pt/']]) {
    for (const order of ['asc', 'desc']) {
      await go(base + '?sort=chrono&order=' + order);
      const g = out['into_' + lang + '_' + order] = await intoGeom();
      const rev = order === 'desc', sgn = rev ? -1 : 1;
      const tag = `${lang} ${order === 'desc' ? 'End to start' : 'Start to end'}: `;
      if (!g.doomX || !g.l828 || !g.l10005) { errors.push(tag + 'Earth-828 and Earth-10005 run into Doomsday: ' + JSON.stringify(g)); continue; }
      for (const k of ['828', '10005']) {
        const l = g['l' + k], xs = g['x' + k], first = rev ? Math.max(...xs) : Math.min(...xs);
        if (Math.abs(l.start - first) > 1) errors.push(tag + `Earth-${k}'s line leaves its lane's first title in story order: ` + JSON.stringify({ start: l.start, first }));
        if (sgn * (l.turn - l.runEnd) <= 0 || sgn * (l.turn - l.start) <= 0) errors.push(tag + `Earth-${k}'s line runs toward Doomsday and turns up into it from its own side, never past it: ` + JSON.stringify(l));
        if (Math.abs(l.turn - g.doomX) > 12) errors.push(tag + `Earth-${k}'s line joins Doomsday: ` + JSON.stringify({ turn: l.turn, doom: g.doomX }));
        const n = g['n' + k], v = g['v' + k];
        if (!n || sgn * (n.mid - v) <= 0) errors.push(tag + `"into Doomsday" sits on the outside of Earth-${k}'s turn: ` + JSON.stringify({ n, v }));
      }
      if (sgn * (g.l10005.turn - g.l828.turn) <= 0) errors.push(tag + 'Earth-828 turns up first and Earth-10005 runs on past it, so the two never cross: ' + JSON.stringify({ t828: g.l828.turn, t10005: g.l10005.turn }));
      const first86445 = rev ? Math.max(...g.x86445) : Math.min(...g.x86445);
      if (g.stub86445 == null || Math.abs(g.stub86445 - first86445) > 1) errors.push(tag + '"Earth-86445 begins" sits at its lane\'s first title: ' + JSON.stringify({ stub: g.stub86445, first: first86445 }));
    }
  }

  // The cue for a lane below: centered on Doomsday, Earth-828's and
  // Earth-10005's tracks run off to the bottom of the screen toward their own
  // titles, so their edge lines run from Doomsday's card to the screen's edge
  // on that side (End to start had none: the run was measured left to right).
  for (const order of ['asc', 'desc']) {
    await go('?sort=chrono&order=' + order);
    const cue = out['doomCue_' + order] = await page.evaluate(async () => {
      [...document.querySelectorAll('.time-dot')].find((b) => b.getAttribute('aria-label') === 'Avengers: Doomsday').click();
      await new Promise((r) => setTimeout(r, 1500));
      const d = document.querySelector('.card[data-id="doomsday"]').getBoundingClientRect(), vw = document.querySelector('.viewport').getBoundingClientRect().width;
      const line = (k) => { const e = document.querySelector(`.edge-line[data-lane="${k}"]`); return e ? { x0: Math.round(parseFloat(e.style.left)), x1: Math.round(parseFloat(e.style.left) + parseFloat(e.style.width)) } : null; };
      return { doomL: Math.round(d.left), doomR: Math.round(d.right), vw: Math.round(vw), c828: line('828'), c10005: line('10005') };
    });
    for (const k of ['828', '10005']) {
      const c = cue['c' + k];
      const ok = c && (order === 'asc' ? c.x0 <= 1 && Math.abs(c.x1 - cue.doomR) <= 4 : Math.abs(c.x0 - cue.doomL) <= 4 && c.x1 >= cue.vw - 1);
      if (!ok) errors.push(`${order === 'desc' ? 'End to start' : 'Start to end'}: centered on Doomsday, Earth-${k}'s edge line runs from Doomsday toward its titles: ` + JSON.stringify(cue));
    }
  }

  // ---- Centered notes sit centered at any zoom (Notion "The Multiverse:
  // centered notes drift left when zoomed out", 2026-12-08) ---------------------
  // A note that keeps its screen size (scale(k)) was centered about its own
  // middle, so zoomed out it drifted left by half its scaled width: "the
  // realities meet" sat over the Sacred Timeline's name in End to start.
  // Bird's-eye, it is centered over Doomsday in both orders.
  for (const order of ['asc', 'desc']) {
    await go('?sort=chrono&order=' + order);
    await zoom(25);
    const meet = out['meet_' + order] = await page.evaluate(() => {
      const d = document.querySelector('.card[data-id="doomsday"]'), n = [...document.querySelectorAll('.lane-note')].find((e) => /realities meet/.test(e.textContent));
      const name = document.querySelector('.lane-label[data-lane="616"]');
      if (!d || !n || !name) return null;
      const a = d.getBoundingClientRect(), b = n.getBoundingClientRect(), c = name.getBoundingClientRect();
      return { doom: Math.round((a.left + a.right) / 2), note: Math.round((b.left + b.right) / 2), hidden: n.dataset.hidden === '1', onName: !(b.right <= c.left || b.left >= c.right || b.bottom <= c.top || b.top >= c.bottom) };
    });
    if (!meet || Math.abs(meet.doom - meet.note) > 3) errors.push(`"the realities meet" is centered over Doomsday zoomed out (${order}): ` + JSON.stringify(meet));
    if (meet && meet.onName && !meet.hidden) errors.push(`"the realities meet" never sits over the Sacred Timeline's name (${order}): ` + JSON.stringify(meet));
  }

  // ---- The time bar's year never covers Doomsday's name (Notion "The time
  // bar's year covers Doomsday's name", 2026-12-08) ------------------------------
  // End to start opens with the window over Doomsday: its name gives way to
  // the year while the two would touch, as on phones, in both languages.
  for (const base of ['', 'pt/']) {
    await go(base + '?sort=chrono&order=desc');
    const tb = out['timeBarDoom_' + (base ? 'pt' : 'en')] = await page.evaluate(() => {
      const y = document.querySelector('.time-year'), d = document.querySelector('.time-doom');
      if (!y || !d) return null;
      const a = y.getBoundingClientRect(), b = d.getBoundingClientRect();
      return { year: y.textContent, overlap: !(a.right <= b.left || a.left >= b.right), doomShown: getComputedStyle(d).visibility !== 'hidden' };
    });
    if (!tb || (tb.overlap && tb.doomShown)) errors.push(`End to start: the time bar's year and Doomsday's name are never drawn over each other (${base || 'en'}): ` + JSON.stringify(tb));
    if (!tb || !tb.year) errors.push(`End to start: the time bar's year is never blank where it opens (${base || 'en'}): ` + JSON.stringify(tb));
  }

  // ---- The lanes come in with the canvas (same ticket) -----------------------
  // From Release order to the Multiverse, the lanes wait for the cards (the
  // canvas's lines-settling), then the layer fades in, each solid track draws
  // itself in and the lanes' names rise into place. Reduce motion: the fade
  // only.
  const lanesIn = async (pg) => {
    await pg.goto(URL_BASE + '?sort=release'); await appReady(pg, 900); await pg.mouse.move(700, 30); await wait(500);
    await pg.locator('.sort-menu-trigger').first().click(); await wait(250);
    await pg.evaluate(() => {
      window.__lanesEv = [];
      const t0 = performance.now();
      const rec = (e) => {
        const el = e.target, c = el.classList || { contains: () => false };
        const who = c.contains('lane-layer') ? 'layer' : c.contains('lane-draw') ? 'track' : c.contains('lane-label') ? 'name' : null;
        if (who) window.__lanesEv.push({ t: Math.round(performance.now() - t0), type: e.type, who, what: e.animationName || e.propertyName || '' });
      };
      ['animationstart', 'transitionstart', 'transitionend'].forEach((t) => document.addEventListener(t, rec, true));
      new MutationObserver(() => { const s = document.querySelector('.canvas').classList.contains('lines-settling'); window.__lanesEv.push({ t: Math.round(performance.now() - t0), type: 'settling', who: 'canvas', what: s ? 'on' : 'off' }); })
        .observe(document.querySelector('.canvas'), { attributes: true, attributeFilter: ['class'] });
    });
    await pg.locator('.sort-menu-pop [data-sort="chrono"]').first().click();
    await wait(2500);
    return pg.evaluate(() => {
      const ev = window.__lanesEv, off = ev.find((e) => e.type === 'settling' && e.what === 'off');
      const after = (who, type, what) => ev.some((e) => off && e.t >= off.t && e.who === who && e.type === type && e.what === what);
      const ll = document.querySelector('.lane-layer');
      return {
        settled: !!off, layerFades: after('layer', 'transitionstart', 'opacity'), tracksDraw: after('track', 'animationstart', 'thread-draw'),
        namesRise: after('name', 'transitionstart', 'translate'),
        end: ll ? { opacity: getComputedStyle(ll).opacity, offset: [...document.querySelectorAll('.lane-draw')].map((p) => getComputedStyle(p).strokeDashoffset).filter((v) => parseFloat(v) > 0.01).length } : null,
      };
    });
  };
  const li = out.lanesIn = await lanesIn(page);
  if (!li.settled || !li.layerFades || !li.tracksDraw || !li.namesRise) errors.push('the Multiverse\'s lanes come in once the cards land: the layer fades in, the tracks draw and the names rise: ' + JSON.stringify(li));
  if (!li.end || li.end.opacity !== '1' || li.end.offset) errors.push('the lanes end fully drawn and shown: ' + JSON.stringify(li.end));
  const rm = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await rm.addInitScript(NOWELCOME);
  const rp = await rm.newPage();
  rp.on('pageerror', (e) => errors.push('reduce motion page error: ' + e.message));
  const lr = out.lanesInReduced = await lanesIn(rp);
  if (!lr.settled || !lr.layerFades || lr.tracksDraw || lr.namesRise) errors.push('Reduce motion: the lanes only fade in, with no drawing and no rise: ' + JSON.stringify(lr));
  if (!lr.end || lr.end.opacity !== '1' || lr.end.offset) errors.push('Reduce motion: the lanes end fully drawn and shown: ' + JSON.stringify(lr.end));
  await rm.close();

  // ---- Phones: the Multiverse's lanes --------------------------------------
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await phone.addInitScript(NOWELCOME + " try { localStorage.setItem('mcu.prefs.v1', JSON.stringify({ version: 1, viewMode: 'spatial', desktopView: 'spatial', sort: 'chrono', sortDir: 'asc' })); } catch (e) {}");
  const pp = await phone.newPage();
  pp.on('pageerror', (e) => errors.push('phone page error: ' + e.message));
  await pp.goto(URL_BASE + '?sort=chrono'); await appReady(pp, 900);
  // The link opens on Connections, phones' default view now (Andre,
  // 2026-12-07): the Multiverse's lanes, one per reality, with the phone's own
  // time bar rather than desktop's.
  const ph = out.phone = await pp.evaluate(() => ({ lanes: document.querySelectorAll('.lane-label').length, bar: !!document.querySelector('.time-bar'), phoneBar: !!document.querySelector('.p-timebar') }));
  if (ph.lanes !== 6 || ph.bar || !ph.phoneBar) errors.push('phones show the Multiverse as its six lanes with the phone time bar, not desktop\'s: ' + JSON.stringify(ph));

  // ---- The phone's time bar in End to start (Notion "The phone's time bar
  // in End to start", 2026-12-08) -------------------------------------------------
  // Doomsday's name sits on its dot's side (the left, in End to start), every
  // era's name stays inside the 16 margin ("Before 2008" ran off the right),
  // and the year over the window is never blank (End to start opens on titles
  // with no story year of their own). 390 × 844 and 375 × 667, English and
  // Portuguese; Start to end keeps Doomsday at the right.
  for (const [w, h] of [[390, 844], [375, 667]]) {
    for (const base of ['', 'pt/']) {
      for (const order of ['desc', 'asc']) {
        const c2 = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
        await c2.addInitScript(NOWELCOME);
        const p2 = await c2.newPage();
        p2.on('pageerror', (e) => errors.push('phone End to start page error: ' + e.message));
        await p2.goto(URL_BASE + base + '?sort=chrono&order=' + order); await appReady(p2, 900); await wait(900);
        const tag = `${w} × ${h} ${base || 'en'} ${order === 'desc' ? 'End to start' : 'Start to end'}: `;
        const pb = out['phoneBar_' + w + '_' + (base ? 'pt' : 'en') + '_' + order] = await p2.evaluate(() => {
          const bar = document.querySelector('.p-timebar');
          if (!bar) return null;
          const r = bar.getBoundingClientRect(), d = bar.querySelector('.p-tb-doom'), y = bar.querySelector('.p-tb-year');
          const eras = [...bar.querySelectorAll('.p-tb-era')].filter((e) => getComputedStyle(e).visibility !== 'hidden').map((e) => { const b = e.getBoundingClientRect(); return { t: e.textContent, l: Math.round(b.left - r.left), r: Math.round(b.right - r.left) }; });
          const db = d && d.getBoundingClientRect();
          return { w: Math.round(r.width), doom: db ? { l: Math.round(db.left - r.left), r: Math.round(db.right - r.left), shown: getComputedStyle(d).visibility !== 'hidden' } : null, year: y ? y.textContent.trim() : null, eras };
        });
        await c2.close();
        if (!pb) { errors.push(tag + 'the phone time bar shows'); continue; }
        if (!pb.year) errors.push(tag + 'the year over the window is never blank: ' + JSON.stringify(pb.year));
        const out16 = pb.eras.filter((e) => e.l < 15 || e.r > pb.w - 15);
        if (out16.length) errors.push(tag + 'every era\'s name stays inside the 16 margin: ' + JSON.stringify(out16));
        const ends = pb.eras.length ? (order === 'desc' ? pb.eras[pb.eras.length - 1] : pb.eras[0]).t : null;
        if (pb.eras.length && !/^(Before|Antes de) 2012$/.test(ends)) errors.push(tag + '"Before 2012" stays at its end of the bar and the eras crowding it give way: ' + JSON.stringify(pb.eras));
        if (pb.doom && pb.doom.shown && (order === 'desc' ? pb.doom.l > pb.w / 2 : pb.doom.r < pb.w / 2)) errors.push(tag + 'Doomsday\'s name sits on its dot\'s side of the bar: ' + JSON.stringify(pb.doom));
      }
    }
  }

  // ---- The window glides with the camera (Andre, 2026-12-01) -----------------
  // The bird's-eye intro (forced: automated browsers skip it) glides in from
  // the whole story; partway, the time bar's window is between its bird's-eye
  // width and its landed width, not jumped to the end. Then a lane clicked on
  // the bar: partway, the window's top is between its two places too.
  const intro = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await intro.addInitScript(NOWELCOME + ' window.MCU_FORCE_INTRO = true;');
  const ip = await intro.newPage();
  ip.on('pageerror', (e) => errors.push('intro page error: ' + e.message));
  await ip.goto(URL_BASE);
  const glide = out.windowGlide = await ip.evaluate(async () => {
    const box = () => { const w = document.querySelector('.time-window'); return w ? w.getBoundingClientRect() : null; };
    const scale = () => new DOMMatrix(getComputedStyle(document.querySelector('.canvas')).transform).a;
    const t0 = performance.now(), widths = [];
    while (performance.now() - t0 < 8000) { // (the intro lands about 7 s in: the build, the 1.75 s hold, the glide)
      const b = box(), s = document.querySelector('.canvas') ? scale() : 0;
      if (b) widths.push({ w: Math.round(b.width), s: Math.round(s * 100) / 100 });
      await new Promise((r) => setTimeout(r, 30));
    }
    const start = widths[0], end = widths[widths.length - 1];
    const mid = widths.filter((x) => x.s > start.s + 0.05 && x.s < end.s - 0.05);
    // A lane clicked on the bar: Earth-828, below.
    const before = box().top;
    document.querySelector('.time-lane[aria-label="Earth-828"]').click();
    const lane = [];
    const t1 = performance.now();
    while (performance.now() - t1 < 800) { lane.push(Math.round(box().top * 10) / 10); await new Promise((r) => setTimeout(r, 30)); }
    const after = lane[lane.length - 1];
    return { start, end, mid: mid.map((x) => x.w), laneMid: lane.filter((y) => (y - before) * (after - y) > 0).length, before, after };
  });
  if (!glide.mid.length || !glide.mid.every((x) => x < glide.start.w && x > glide.end.w) || !(glide.end.w < glide.start.w)) errors.push('partway through the bird\'s-eye glide the window is between its start and end widths: ' + JSON.stringify(glide));
  if (glide.before === glide.after || !glide.laneMid) errors.push('a lane clicked on the bar moves the window through the glide, not in a jump: ' + JSON.stringify(glide));
  await intro.close();

  console.log(JSON.stringify({ ...out, errors }, null, 1));
  await browser.close();
  server.close();
  process.exit(errors.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
