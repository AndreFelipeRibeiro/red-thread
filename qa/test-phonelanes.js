// Phone Connections in Story order lays the titles out in the lanes (Notion
// "Multiverse (Mobile) build 4/5"; App Screens "Connections · Lanes"): one
// lane per reality, named with its count; a lane's track runs from its first
// title to its last (Earth-828, one title, has none), the Sacred Timeline at
// 30% and the others at 55%; connection lines 1.25 on screen (the quiet gray
// ones, build 5/5); a direct pan
// moves both ways and never snaps; the count pill and visit marks stay, and
// a visit mark fades while a lane's name sits over it, zoomed out; zoomed
// out, a tap on a card zooms in part way toward it, and the lanes spread apart
// so no lane's name touches a card.
// The sort is named for the view: "The Multiverse" (pt-BR "Multiverso") on
// Connections, listed first in the Sort sheet with Start to end · End to
// start, and "Story order" in Titles. 390 × 844 and 375 × 667, English and
// Portuguese.
const QA_PORT = +process.env.PORT || 8204; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}, fails = [];
  const URL0 = 'http://127.0.0.1:' + QA_PORT + '/';
  const SIZES = [[390, 844], [375, 667]];
  const NAME = { en: ['The Multiverse', 'Story order', 'Start to end · End to start'], 'pt-BR': ['Multiverso', 'História', 'Do início ao fim · Do fim ao início'] };
  // A one-finger drag on the canvas, as a phone sends it.
  const pan = (page, dx, dy) => page.evaluate(async ([dx, dy]) => {
    const vp = document.querySelector('.canvas').parentElement;
    const r = vp.getBoundingClientRect();
    const x0 = r.left + r.width * 0.75, y0 = r.top + r.height * 0.45;
    const el = document.elementFromPoint(x0, y0) || vp;
    const mk = (x, y) => new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
    const fire = (type, x, y) => el.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [mk(x, y)], changedTouches: [mk(x, y)] }));
    fire('touchstart', x0, y0);
    for (let i = 1; i <= 12; i++) { await new Promise(q => setTimeout(q, 30)); fire('touchmove', x0 + dx * i / 12, y0 + dy * i / 12); }
    // Held still before lifting (a few moves on the spot: no speed left), so
    // it lands as a placement, not a throw: where it stops is where the finger left it.
    for (let i = 0; i < 4; i++) { await new Promise(q => setTimeout(q, 30)); fire('touchmove', x0 + dx, y0 + dy); }
    fire('touchend', x0 + dx, y0 + dy);
  }, [dx, dy]);
  const viewOf = (page) => page.evaluate(() => {
    const m = getComputedStyle(document.querySelector('.canvas')).transform.match(/matrix\\(([^)]+)\\)/);
    const v = m ? m[1].split(',').map(Number) : [1, 0, 0, 1, 0, 0];
    return { x: v[4], y: v[5], scale: v[0] };
  });
  for (const lang of ['en', 'pt-BR']) {
    for (const [w, h] of SIZES) {
      const key = lang + ' ' + w + 'x' + h + ': ';
      const { ctx, page, errors } = await ctxPage(browser, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
        SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
      await page.goto(URL0 + '?view=spatial&sort=chrono'); await require('./ready').appReady(page); await page.waitForTimeout(1200);
      const m = await page.evaluate(() => {
        const sc = parseFloat((getComputedStyle(document.querySelector('.canvas')).transform.match(/matrix\\(([^,]+)/) || [0, 1])[1]);
        const labels = [...document.querySelectorAll('.lane-label')].map(e => ({ lane: e.dataset.lane, text: e.textContent, count: e.lastElementChild.textContent }));
        const tracks = [...document.querySelectorAll('.lane-tracks path')].filter(p => p.getAttribute('stroke') !== 'transparent').map(p => ({ d: p.getAttribute('d'), op: p.style.strokeOpacity }));
        const sortBtn = document.querySelector('.m-toolrow .sort-menu-trigger');
        const shown = sortBtn ? [...sortBtn.querySelectorAll('.sort-menu-label')].filter(e => e.getClientRects().length).map(e => ({ t: e.textContent, cut: e.scrollWidth > e.clientWidth + 1 })) : [];
        const pill = [...document.querySelectorAll('.ctx-open')].find(b => /\\d+ (titles|títulos)/.test(b.textContent));
        // The pill's padding, its edge to the count and the chevron's ink to
        // its other edge, evens out (Andre, 2026-12-07: "too much space on the
        // right side after the arrow").
        let pad = null;
        if (pill) { const box = pill.closest('.ctx').getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(pill.querySelector('.ctx-seg b'));
          const ink = pill.querySelector('.ctx-chevron path'); if (ink) pad = { left: Math.round(rg.getBoundingClientRect().left - box.left), right: Math.round(box.right - ink.getBoundingClientRect().right) }; }
        return { labels, tracks, shown, pill: !!pill, pad, marks: document.querySelectorAll('.visit-mark').length, bands: document.querySelectorAll('.band-label').length };
      });
      out[key] = m;
      const name = NAME[lang];
      if (m.labels.length < 3) fails.push(key + 'expected the lanes, found ' + m.labels.length + ' lane names');
      const main = m.labels.find(l => l.lane === '616');
      if (!main || !/^\\d+\\s/.test(main.count)) fails.push(key + 'the Sacred Timeline should be named with its count: ' + JSON.stringify(main));
      if (m.bands) fails.push(key + 'the era rows are still drawn (' + m.bands + ' band labels)');
      if (!m.pad || Math.abs(m.pad.right - m.pad.left) > 3) fails.push(key + 'the count pill should be as roomy after its chevron as before its count: ' + JSON.stringify(m.pad));
      const t616 = m.tracks.find(t => t.op === '0.3'), t828 = m.labels.find(l => l.lane === '828');
      if (!t616) fails.push(key + 'no Sacred Timeline track at 30%: ' + JSON.stringify(m.tracks.map(t => t.op)));
      if (m.tracks.some(t => t.op !== '0.3' && t.op !== '0.55')) fails.push(key + 'a track at another opacity: ' + JSON.stringify(m.tracks.map(t => t.op)));
      if (m.tracks.length !== m.labels.length - m.labels.filter(l => /^1 (title|título) /.test(l.count)).length) fails.push(key + 'a lane of one title should have no track, every other lane one: ' + m.tracks.length + ' tracks, ' + JSON.stringify(m.labels.map(l => l.text)));
      if (!t828) fails.push(key + 'no Earth-828 lane');
      if (m.tracks.some(t => /[QC]/.test(t.d))) fails.push(key + 'a track bends or curves (desktop\\'s into-Doomsday): ' + JSON.stringify(m.tracks));
      if (!m.shown.length || m.shown[0].t !== name[0] || m.shown[0].cut) fails.push(key + 'the Sort button should read ' + name[0] + ' whole: ' + JSON.stringify(m.shown));
      if (!m.marks) fails.push(key + 'no visit marks');
      if (!m.pill) fails.push(key + 'no count pill');
      // The lines: the Multiverse's quiet gray ones, 1.25 on screen. The
      // landing pair (Eyes of Wakanda, Captain America) shares no one, so a
      // tap on the time bar first moves to the Avengers' years.
      await page.evaluate(async () => {
        const bar = document.querySelector('.p-timebar'); if (!bar) return;
        const r = bar.getBoundingClientRect();
        const fire = (type) => bar.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'touch', isPrimary: true, clientX: r.left + r.width * 0.18, clientY: r.top + 40, button: 0 }));
        fire('pointerdown'); await new Promise(q => setTimeout(q, 30)); fire('pointerup');
      });
      await page.waitForTimeout(900);
      const lines = await page.evaluate(() => {
        const sc = parseFloat((getComputedStyle(document.querySelector('.canvas')).transform.match(/matrix\\(([^,]+)/) || [0, 1])[1]);
        return [...new Set([...document.querySelectorAll('.canvas svg path[stroke-width]')].map(p => parseFloat(p.getAttribute('stroke-width'))).filter(x => x < 4 / sc).map(x => Math.round(x * sc * 100) / 100))];
      });
      out[key + 'lines'] = lines;
      if (!lines.length || lines.some(x => Math.abs(x - 1.25) > 0.02)) fails.push(key + 'connection lines should be 1.25 on screen: ' + JSON.stringify(lines));
      // A direct pan, both ways, and nothing moves after the finger stops.
      const v0 = await viewOf(page);
      await pan(page, -160, -120); await page.waitForTimeout(100);
      const v1 = await viewOf(page);
      await page.waitForTimeout(900);
      const v2 = await viewOf(page);
      out[key + 'pan'] = { v0, v1, v2 };
      if (Math.abs(v1.x - v0.x + 160) > 12 || Math.abs(v1.y - v0.y + 120) > 12) fails.push(key + 'the canvas should follow the finger both ways: ' + JSON.stringify({ v0, v1 }));
      if (Math.abs(v2.x - v1.x) > 2 || Math.abs(v2.y - v1.y) > 2) fails.push(key + 'the canvas moved after the pan (a snap): ' + JSON.stringify({ v1, v2 }));
      // The Sort sheet: the Multiverse first, with Start to end · End to start.
      await page.locator('.m-toolrow .sort-menu-trigger').click(); await page.waitForTimeout(500);
      const sheet = await page.evaluate(() => {
        const p = document.querySelector('.sort-menu-pop');
        if (!p) return null;
        const rows = [...p.querySelectorAll('.sort-row')];
        return { first: rows[0] && rows[0].dataset.sort, firstName: rows[0] && rows[0].querySelector('.truncate').textContent, order: [...p.querySelectorAll('[data-order]')].map(b => b.textContent).join(' · ') };
      });
      out[key + 'sheet'] = sheet;
      if (!sheet || sheet.first !== 'chrono' || sheet.order !== name[2]) fails.push(key + 'the Sort sheet should list the Multiverse first with ' + name[2] + ': ' + JSON.stringify(sheet));
      await page.keyboard.press('Escape'); await page.waitForTimeout(400);
      // Titles keeps "Story order".
      await page.locator('.m-tab[data-section="mylist"]').click(); await page.waitForTimeout(700);
      const list = await page.evaluate(() => [...document.querySelectorAll('.m-toolrow .sort-menu-label')].filter(e => e.getClientRects().length).map(e => e.textContent));
      out[key + 'titles'] = list;
      if (list[0] !== name[1] && !(name[1] === 'Story order' && list[0] === 'Story')) fails.push(key + 'Titles should keep ' + name[1] + ': ' + JSON.stringify(list));
      fails.push(...errors.map(e => key + e));
      await ctx.close();
    }
  }
  // A card's visit mark and the next lane's name never show on top of each
  // other: a lane's name keeps its screen size and sticks to the left edge,
  // so zoomed out it can sit over the mark under a card of the lane above;
  // the mark fades while the name covers it (Andre, 2026-12-07: "Depending
  // on the zoom level some elements are overlapping, check the pill under
  // Deadpool"; he picked the fade). Zoomed out step by step (pinch), with
  // Deadpool & Wolverine panned under the Earth-86445 name, 390 and 375
  // wide, English and Portuguese.
  for (const lang of ['en', 'pt-BR']) for (const [w, h] of SIZES) {
    const key = 'visit mark ' + lang + ' ' + w + 'x' + h + ': ';
    const { ctx, page, errors } = await ctxPage(browser, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
    await page.goto(URL0 + '?view=spatial&sort=chrono'); await require('./ready').appReady(page); await page.waitForTimeout(1200);
    const cdp = await page.context().newCDPSession(page);
    const steps = [], bad = [];
    for (let step = 0; step < 8; step++) {
      // Deadpool & Wolverine's card to the middle across, under the names.
      const dx = await page.evaluate(() => { const c = document.querySelector('.canvas [data-id="deadpool-3"]'); if (!c) return null; const b = c.getBoundingClientRect(); return innerWidth / 2 - (b.left + b.right) / 2; });
      if (dx == null) break;
      if (Math.abs(dx) > 2) { await cdp.send('Input.synthesizeScrollGesture', { x: w / 2, y: h * 0.4, xDistance: Math.round(dx), yDistance: 0, speed: 1600, gestureSourceType: 'touch', preventFling: true }); await page.waitForTimeout(450); }
      const r = await page.evaluate(() => {
        const m = getComputedStyle(document.querySelector('.canvas')).transform.match(/matrix[(]([^)]+)[)]/);
        const names = [...document.querySelectorAll('.canvas .lane-label')].map(e => e.getBoundingClientRect());
        const marks = [...document.querySelectorAll('.canvas .visit-mark')].map(e => { const b = e.getBoundingClientRect();
          const under = names.some(n => Math.min(b.right, n.right) - Math.max(b.left, n.left) > 1 && Math.min(b.bottom, n.bottom) - Math.max(b.top, n.top) > 1);
          return { t: e.textContent, under, op: +getComputedStyle(e).opacity, onScreen: b.right > 0 && b.left < innerWidth && b.bottom > 0 && b.top < innerHeight }; });
        return { scale: m ? Math.round(+m[1].split(',')[0] * 1000) / 1000 : 1, settling: document.querySelector('.canvas').classList.contains('lines-settling'), marks };
      });
      steps.push(r.scale + ':' + r.marks.filter(q => q.under).map(q => q.t + '@' + q.op).join('|'));
      if (!r.settling) r.marks.forEach(q => { if (q.under && q.op > 0.05) bad.push({ scale: r.scale, t: q.t, op: q.op, under: true }); if (!q.under && q.onScreen && q.op < 0.95) bad.push({ scale: r.scale, t: q.t, op: q.op, under: false }); });
      await cdp.send('Input.synthesizePinchGesture', { x: w / 2, y: h * 0.4, scaleFactor: 0.82, relativeSpeed: 600, gestureSourceType: 'touch' });
      await page.waitForTimeout(450);
    }
    await cdp.detach();
    out[key] = { steps, bad };
    // Since the lanes spread apart zoomed out (keeping the reading zoom's
    // spacing), no settled zoom puts a name over a mark any more: the fade is
    // left for the moment before the gap settles. Settled, every mark on
    // screen that no name covers shows, and any a name does cover is faded
    // (the check above); the steps with a covered mark are logged.
    const covered = steps.filter(s => /@/.test(s));
    out[key + 'covered'] = covered;
    if (bad.length) fails.push(key + 'a visit mark under a lane name should fade, and show again once clear: ' + JSON.stringify(bad));
    fails.push(...errors.map(e => key + e));
    await ctx.close();
  }
  // Zoomed out, a tap on a card eases the canvas in toward it as the details
  // sheet opens: twice the zoom, at most halfway from the cards' overview
  // style (60%) to the reading zoom, the card in the middle of the canvas;
  // closing keeps that view; at 60% and over nothing moves; Reduce Motion
  // jumps; with a character pinned too (Andre, 2026-12-07: "when you tap a
  // card on a zoomed out view on the canvas, maybe we could zoom in a bit,
  // while the bottom panel opens up? Not all the way"). 390 and 375 wide,
  // English and Portuguese.
  const camOf = (page) => page.evaluate(() => { const m = getComputedStyle(document.querySelector('.canvas')).transform.match(/matrix[(]([^)]+)[)]/); const v = m ? m[1].split(',').map(Number) : [1, 0, 0, 1, 0, 0]; return { scale: Math.round(v[0] * 1000) / 1000, x: Math.round(v[4]), y: Math.round(v[5]) }; });
  // The on-screen card nearest the middle of the canvas.
  const midCard = (page) => page.evaluate(() => {
    const vp = document.querySelector('.viewport').getBoundingClientRect();
    let best = null, bd = Infinity;
    document.querySelectorAll('.canvas .card[data-id]').forEach(c => { const r = c.getBoundingClientRect();
      if (r.width < 12 || r.left < 8 || r.right > innerWidth - 8 || r.top < vp.top + 8 || r.bottom > vp.bottom - 8) return;
      const d = Math.hypot((r.left + r.right) / 2 - innerWidth / 2, (r.top + r.bottom) / 2 - (vp.top + vp.bottom) / 2);
      if (d < bd) { bd = d; best = { id: c.dataset.id, x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 }; } });
    return best;
  });
  const offMiddle = (page, id) => page.evaluate((id) => { const vp = document.querySelector('.viewport').getBoundingClientRect(), r = document.querySelector('.canvas .card[data-id="' + id + '"]').getBoundingClientRect();
    return Math.round(Math.hypot((r.left + r.right) / 2 - (vp.left + vp.right) / 2, (r.top + r.bottom) / 2 - (vp.top + vp.bottom) / 2)); }, id);
  const pinchOut = async (page, w, h, n) => { const cdp = await page.context().newCDPSession(page);
    for (let i = 0; i < n; i++) { await cdp.send('Input.synthesizePinchGesture', { x: w / 2, y: h * 0.4, scaleFactor: 0.8, relativeSpeed: 600, gestureSourceType: 'touch' }); await page.waitForTimeout(400); }
    await cdp.detach(); await page.waitForTimeout(300); };
  const closeSheet = async (page) => { await page.locator('.m-sheet .m-sheet-x').first().click(); await page.waitForTimeout(700); };
  for (const lang of ['en', 'pt-BR']) for (const [w, h] of SIZES) {
    const key = 'tap zoom ' + lang + ' ' + w + 'x' + h + ': ';
    for (const run of ['out', 'in', 'reduce', 'pin']) {
      const k2 = key + run + ': ';
      const opts = { viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
      if (run === 'reduce') opts.reducedMotion = 'reduce';
      // Pinned: Portuguese at 390 only, to keep the check short.
      if (run === 'pin' && !(lang === 'pt-BR' && w === 390)) continue;
      const { ctx, page, errors } = await ctxPage(browser, opts, SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
      await page.goto(URL0 + (run === 'pin' ? 'titles/far-from-home?view=spatial&char=peter' : '?view=spatial&sort=chrono')); await require('./ready').appReady(page); await page.waitForTimeout(1500);
      if (run !== 'in') await pinchOut(page, w, h, 4);
      const v0 = await camOf(page), c = await midCard(page);
      if (!c) { fails.push(k2 + 'no card on screen to tap: ' + JSON.stringify(v0)); await ctx.close(); continue; }
      const cap = (0.6 + Math.min(1, w / (170 * 1.15 * 2.5))) / 2, want = v0.scale >= 0.6 ? v0.scale : Math.min(cap, v0.scale * 2);
      await page.touchscreen.tap(c.x, c.y);
      await page.waitForTimeout(run === 'reduce' ? 60 : 900);
      const v1 = await camOf(page), sheet = await page.evaluate(() => !!document.querySelector('.m-sheet'));
      const off = await offMiddle(page, c.id);
      await page.waitForTimeout(run === 'reduce' ? 900 : 0);
      if (!sheet) { await page.waitForTimeout(600); }
      const open = sheet || await page.evaluate(() => !!document.querySelector('.m-sheet'));
      // The lanes' gap settles after the zoom (a tap from far out closes it
      // up), moving the camera with the lanes, so the view to keep is the one
      // just before closing, and the card should still be in the middle.
      let v2 = null, vS = null, offS = null;
      if (open) { vS = await camOf(page); offS = await offMiddle(page, c.id); await closeSheet(page); v2 = await camOf(page); }
      const r = { id: c.id, v0, want: Math.round(want * 1000) / 1000, v1, off, open, vS, offS, v2 };
      out[k2.slice(0, -2)] = r;
      if (!open) fails.push(k2 + 'the tap should open the details sheet: ' + JSON.stringify(r));
      if (run === 'in') {
        if (v1.scale !== v0.scale || Math.abs(v1.x - v0.x) > 1 || Math.abs(v1.y - v0.y) > 1) fails.push(k2 + 'at the reading zoom a tap should leave the canvas where it is: ' + JSON.stringify(r));
      } else {
        if (!(v0.scale < 0.6)) fails.push(k2 + 'the pinch should have zoomed out under 60%: ' + JSON.stringify(r));
        if (Math.abs(v1.scale - want) > 0.01) fails.push(k2 + 'zoomed out, a tap should zoom in to twice, at most halfway to the reading zoom' + (run === 'reduce' ? ', at once with Reduce Motion' : '') + ': ' + JSON.stringify(r));
        if (off > 4) fails.push(k2 + 'the tapped card should land in the middle of the canvas: ' + JSON.stringify(r));
        if (offS != null && offS > 4) fails.push(k2 + 'once the lanes settle, the tapped card should still be in the middle: ' + JSON.stringify(r));
      }
      if (v2 && (Math.abs(v2.scale - vS.scale) > 0.002 || Math.abs(v2.x - vS.x) > 1 || Math.abs(v2.y - vS.y) > 1)) fails.push(k2 + 'closing the sheet should keep the view: ' + JSON.stringify(r));
      fails.push(...errors.map(e => k2 + e));
      await ctx.close();
    }
  }

  // Zoomed out, the lanes spread apart: a lane's name keeps its screen size,
  // so the gap between lanes grows as the zoom falls, and no lane's name
  // touches a card or another name at any zoom (Andre, 2026-12-07: "What
  // about when the lanes are colliding like this?"; he picked "Spread lanes
  // apart"). The time bar's lane slider still lands on the spread lanes, and
  // held from a zoomed-out view the bar's 85% zoom leaves the gap as it was.
  // 390 and 375 wide, English and Portuguese.
  const laneShot = (page) => page.evaluate(() => {
    const m = getComputedStyle(document.querySelector('.canvas')).transform.match(/matrix[(]([^)]+)[)]/);
    const v = m ? m[1].split(',').map(Number) : [1, 0, 0, 1, 0, 0];
    const vp = document.querySelector('.viewport').getBoundingClientRect();
    const seen = (r) => r.width > 1 && r.right > 0 && r.left < innerWidth && r.bottom > vp.top && r.top < vp.bottom;
    const names = [...document.querySelectorAll('.canvas .lane-label')].map(e => [e.dataset.lane, e.getBoundingClientRect()]);
    const cards = [...document.querySelectorAll('.canvas .card[data-id]')].map(e => [e.dataset.id, e.getBoundingClientRect()]).filter(([, r]) => seen(r));
    const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
    const hits = [];
    names.forEach(([l, n], i) => { if (!seen(n)) return;
      cards.forEach(([id, c]) => { if (hit(n, c)) hits.push(l + '/' + id); });
      names.slice(i + 1).forEach(([l2, n2]) => { if (seen(n2) && hit(n, n2)) hits.push(l + '/' + l2); }); });
    const tops = Object.fromEntries(names.map(([l, n]) => [l, Math.round((n.top - v[5]) / v[0])]));
    // Each name's gap to the cards above it and to its own cards below, on
    // screen, so a name reads as its own lane's, not the one above's.
    const near = [];
    names.forEach(([l, n]) => { if (!seen(n)) return;
      const up = cards.filter(([, c]) => c.bottom <= n.top + 2).reduce((m, [, c]) => Math.min(m, n.top - c.bottom), 1e9);
      const down = cards.filter(([, c]) => c.top >= n.bottom - 2).reduce((m, [, c]) => Math.min(m, c.top - n.bottom), 1e9);
      if (up < 1e8) near.push({ l, up: Math.round(up), down: down < 1e8 ? Math.round(down) : null }); });
    const crowded = near.filter(q => q.up < 18 || (q.down != null && q.down < 40 && q.up <= q.down));
    return { scale: Math.round(v[0] * 1000) / 1000, y: Math.round(v[5]), settling: document.querySelector('.canvas').classList.contains('lines-settling'), hits: hits.slice(0, 6), near, crowded, tops, vpTop: Math.round(vp.top), vpBottom: Math.round(vp.bottom), names: Object.fromEntries(names.map(([l, n]) => [l, [Math.round(n.top), Math.round(n.bottom)]])) };
  });
  // Two of the four (390 English, 375 Portuguese), to stay under the
  // runner's 300 s cap.
  for (const [lang, w, h] of [['en', 390, 844], ['pt-BR', 375, 667]]) {
    const key = 'lanes apart ' + lang + ' ' + w + 'x' + h + ': ';
    const { ctx, page, errors } = await ctxPage(browser, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
    await page.goto(URL0 + '?view=spatial&sort=chrono'); await require('./ready').appReady(page); await page.waitForTimeout(1200);
    const cdp = await page.context().newCDPSession(page);
    const steps = [];
    let mid = null;
    for (let step = 0; step < 9; step++) {
      // Each zoom, once it has settled and the lanes have parted.
      await page.waitForTimeout(1500);
      const r = await laneShot(page);
      steps.push(r.scale + ':' + (r.hits.join('|') || '-'));
      if (!r.settling && r.hits.length) fails.push(key + 'at ' + r.scale + ' a lane name touches a card or a name: ' + JSON.stringify(r.hits));
      if (!r.settling && r.crowded.length) fails.push(key + 'at ' + r.scale + ' a lane name should sit closer to its own cards than to the cards above (Andre, 2026-12-07: "Earth-828 label is closer to the sacred timeline than Fantastic Four"): ' + JSON.stringify(r.crowded));
      if (!mid && r.scale < 0.4) mid = r;
      await cdp.send('Input.synthesizePinchGesture', { x: w / 2, y: h * 0.4, scaleFactor: 0.7, relativeSpeed: 600, gestureSourceType: 'touch' });
    }
    await page.waitForTimeout(1500);
    const floor = await laneShot(page);
    await cdp.detach();
    out[key + 'zoom'] = steps;
    if (!(floor.scale <= 0.06)) fails.push(key + 'the pinch should reach the zoom floor: ' + floor.scale);
    // Spread: at the floor the lanes sit further apart, in canvas px, than at the default zoom.
    const pitch = (t) => { const ys = Object.values(t).sort((a, b) => a - b); return ys.length > 1 ? Math.round((ys[ys.length - 1] - ys[0]) / (ys.length - 1)) : 0; };
    out[key + 'pitch'] = { mid: mid && pitch(mid.tops), floor: pitch(floor.tops) };
    if (!(pitch(floor.tops) > 415 + 300)) fails.push(key + 'zoomed out to the floor, the lanes should have spread apart: ' + JSON.stringify(out[key + 'pitch']));
    // Back in to about 30%, then the bar's reality slider: one lane down lands on it.
    const cdp2 = await page.context().newCDPSession(page);
    for (let i = 0; i < 9; i++) { const s = (await laneShot(page)).scale; if (s >= 0.25) break; await cdp2.send('Input.synthesizePinchGesture', { x: w / 2, y: h * 0.4, scaleFactor: 1.4, relativeSpeed: 600, gestureSourceType: 'touch' }); await page.waitForTimeout(400); }
    await cdp2.detach(); await page.waitForTimeout(1500);
    const sliders = page.locator('.p-timebar [role="slider"]');
    if (await sliders.count() > 1) {
      const sl = sliders.nth(1);
      const from = await sl.getAttribute('aria-valuenow');
      await sl.focus(); await page.keyboard.press(+from > 2 ? 'ArrowUp' : 'ArrowDown'); await page.waitForTimeout(1200);
      const to = await page.evaluate(() => { const s = document.querySelectorAll('.p-timebar [role="slider"]')[1]; return { now: s.getAttribute('aria-valuenow'), text: s.getAttribute('aria-valuetext') }; });
      const r = await laneShot(page);
      const landed = await page.evaluate((text) => { const vp = document.querySelector('.viewport').getBoundingClientRect();
        const n = [...document.querySelectorAll('.canvas .lane-label')].find(e => e.textContent.indexOf(text) >= 0); if (!n) return null;
        const b = n.getBoundingClientRect(); return { top: Math.round(b.top), vpTop: Math.round(vp.top), vpBottom: Math.round(vp.bottom) }; }, to.text);
      out[key + 'bar lane'] = { from, to, landed, scale: r.scale };
      if (!landed || landed.top < landed.vpTop || landed.top > landed.vpBottom - 40) fails.push(key + "the bar's lane slider should land on the spread lane: " + JSON.stringify(out[key + 'bar lane']));
    } else fails.push(key + 'no lane slider on the time bar');
    // Held from here, the bar's own zoom leaves the lanes' gap as it was.
    const before = await laneShot(page);
    const held = await page.evaluate(async () => {
      const bar = document.querySelector('.p-timebar'); if (!bar) return null;
      const win = bar.querySelector('.p-tb-window').getBoundingClientRect(), x = win.left + win.width / 2, y = win.top + win.height / 2;
      const fire = (t) => bar.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 31, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, button: 0 }));
      fire('pointerdown'); await new Promise(q => setTimeout(q, 2200));
      const was = bar.classList.contains('held');
      return { was, x, y };
    });
    const during = await laneShot(page);
    await page.evaluate((p) => { const bar = document.querySelector('.p-timebar'); bar.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 31, pointerType: 'touch', isPrimary: true, clientX: p.x, clientY: p.y, button: 0 })); }, held);
    await page.waitForTimeout(1200);
    out[key + 'held'] = { held: held && held.was, before: pitch(before.tops), during: pitch(during.tops), scale: [before.scale, during.scale] };
    if (held && held.was && Math.abs(pitch(during.tops) - pitch(before.tops)) > 2) fails.push(key + "held, the bar's zoom should leave the gap between lanes as it was: " + JSON.stringify(out[key + 'held']));
    out[key + 'held near'] = during.near;
    if (held && held.was && during.crowded.length) fails.push(key + 'held, a lane name should still sit closer to its own cards than to the cards above: ' + JSON.stringify(during.crowded));
    fails.push(...errors.map(e => key + e));
    await ctx.close();
  }

  out.errors = fails;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
  if (fails.length) { console.error('FAIL', fails.join('\\n')); process.exit(1); }
})().catch(e => { console.error('FAIL', e.message.split('\\n')[0]); process.exit(1); });
`);
