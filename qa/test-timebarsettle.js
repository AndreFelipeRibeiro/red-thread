// Desktop time bar: let go of the window over an empty stretch (or with only
// a card cut at an edge), and after a beat the canvas glides along the time
// to the lane's nearest titles (Notion "Time bar: let go over an empty
// stretch, and the window settles on the nearest titles", Batch 9; Andre,
// 2026-12-07: "only trigger after release, maybe with a slight delay";
// "Even some off states like this should probably reposition/"re-center"
// around titles on the rail/lane"). It waits about 300 ms, glides about
// 400 ms, lands with a whole card on screen; a card cut at the edge ends up
// whole; a new press during the wait or the glide stops it; with a whole card
// already on screen nothing moves. English and Portuguese. The phone bar's
// own settle is in test-phonetimebar; the phone bar's left edge zone, held,
// the pinned card on the phone bar and the desktop's lack of a phone bar are
// at the end of this file.
const QA_PORT = +process.env.PORT || 8243;
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}, fails = [];
  const URL0 = 'http://127.0.0.1:' + QA_PORT + '/';
  // Where things are on the bar: the window, every dot, a card's width in
  // bar px.
  const map = (page) => page.evaluate(() => {
    const track = document.querySelector('.time-track'), r = track.getBoundingClientRect();
    const w = document.querySelector('.time-window').getBoundingClientRect();
    const vp = document.querySelector('.viewport').getBoundingClientRect();
    const card = document.querySelector('.canvas [data-id]').getBoundingClientRect();
    const dots = [...track.querySelectorAll('.time-dot')].map(d => { const b = d.getBoundingClientRect(); return { id: d.dataset.title || null, x: (b.left + b.right) / 2 - r.left, y: (b.top + b.bottom) / 2 - r.top }; });
    // Only the lanes on screen count: the window is as tall as they are.
    const onScreen = dots.filter(d => d.y >= w.top - r.top && d.y <= w.bottom - r.top);
    return { width: r.width, wx: (w.left + w.right) / 2 - r.left, wy: (w.top + w.bottom) / 2 - r.top, winW: w.width - 12, cardW: card.width / vp.width * (w.width - 12), dots: onScreen, every: dots, all: dots.length };
  });
  // Drag the window to x (bar px), pause (a drop, not a throw), let go, then
  // watch the canvas every 25 ms; optionally press the window again at cancelAt.
  const run = (page, toX, cancelAt) => page.evaluate(async ({ toX, cancelAt }) => {
    const track = document.querySelector('.time-track'), r = track.getBoundingClientRect();
    const win = () => document.querySelector('.time-window');
    const fire = (el, t, x, y) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, clientX: x, clientY: y, button: 0, buttons: t === 'pointerup' ? 0 : 1 }));
    const frame = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));
    const tx = () => { const m = getComputedStyle(document.querySelector('.canvas')).transform.match(/matrix[(]([^)]+)[)]/); return m ? +m[1].split(',')[4] : 0; };
    const wb = win().getBoundingClientRect();
    let x = (wb.left + wb.right) / 2; const y = (wb.top + wb.bottom) / 2;
    const el = win();
    fire(el, 'pointerdown', x, y);
    const n = Math.max(4, Math.ceil(Math.abs(r.left + toX - x) / 8)), dx = (r.left + toX - x) / n;
    for (let i = 0; i < n; i++) { x += dx; fire(el, 'pointermove', x, y); await frame(); }
    await new Promise(q => setTimeout(q, 140));
    fire(el, 'pointerup', x, y);
    const t0 = performance.now(), samples = [];
    let pressed = null;
    while (performance.now() - t0 < 1400) {
      const t = performance.now() - t0;
      if (cancelAt != null && !pressed && t >= cancelAt) { const b = win().getBoundingClientRect(); fire(win(), 'pointerdown', (b.left + b.right) / 2, (b.top + b.bottom) / 2); pressed = { t: Math.round(t) }; }
      samples.push({ t: Math.round(t), tx: tx() });
      await new Promise(q => setTimeout(q, 25));
    }
    if (pressed) { const b = win().getBoundingClientRect(); fire(win(), 'pointerup', (b.left + b.right) / 2, (b.top + b.bottom) / 2); }
    const vp = document.querySelector('.viewport').getBoundingClientRect();
    const cards = [...document.querySelectorAll('.canvas [data-id]')].map(c => { const b = c.getBoundingClientRect(); return { id: c.dataset.id, left: b.left - vp.left, right: b.right - vp.left, vis: Math.min(b.bottom, vp.bottom) - Math.max(b.top, vp.top), h: b.height }; });
    const whole = cards.filter(c => c.left >= -1 && c.right <= vp.width + 1 && c.vis > c.h / 2).map(c => c.id);
    return { samples, pressed, whole, cards: cards.filter(c => c.right > 0 && c.left < vp.width && c.vis > 0), vpw: vp.width };
  }, { toX, cancelAt });
  // The settle's timing from the samples: still, then a glide.
  const timing = (a) => {
    const t0 = a.samples[0].tx, end = a.samples[a.samples.length - 1].tx;
    const moved = a.samples.filter(q => Math.abs(q.tx - t0) > 2);
    const first = moved.length ? moved[0].t : null;
    const last = moved.length ? a.samples.filter(q => Math.abs(q.tx - end) > 1).map(q => q.t).pop() : null;
    return { first, last, steps: new Set(a.samples.map(q => Math.round(q.tx))).size, shift: Math.round(end - t0) };
  };
  // Zoomed all the way in (200%), where the window is a thin slice of the
  // story and the empty stretches are wider than it.
  const fresh = async (page) => {
    await page.goto(URL0 + '?view=spatial&sort=chrono'); await require('./ready').appReady(page); await page.waitForTimeout(800);
    await page.locator('.zoom-val').dblclick(); await page.locator('.zoom-ctl input').fill('200'); await page.keyboard.press('Enter');
    await page.mouse.move(700, 30); await page.waitForTimeout(1100);
    // Then onto the lane with the fewest titles (Earth-86445's one title, in
    // Andre's second screenshot), so the window holds only its lane.
    const lane = await page.evaluate(() => {
      const track = document.querySelector('.time-track'), r = track.getBoundingClientRect();
      const ys = [...track.querySelectorAll('.time-dot')].map(d => { const b = d.getBoundingClientRect(); return Math.round((b.top + b.bottom) / 2 - r.top); });
      let best = null;
      [...track.querySelectorAll('.time-lane')].forEach((l, i) => { const b = l.getBoundingClientRect(), y = Math.round((b.top + b.bottom) / 2 - r.top); const n = ys.filter(q => Math.abs(q - y) < 2).length; if (n && (!best || n < best.n)) best = { i, n, label: l.getAttribute('aria-label') }; });
      return best;
    });
    if (lane) { await page.locator('.time-lane').nth(lane.i).click(); await page.mouse.move(700, 30); await page.waitForTimeout(1200); }
    return lane;
  };
  for (const lang of ['en', 'pt-BR']) {
    const key = lang + ': ';
    const { ctx, page, errors } = await ctxPage(browser, { viewport: { width: 1440, height: 900 } }, SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
    const lane = await fresh(page);
    out[key + 'lane'] = lane;
    const m = await map(page);
    // An empty stretch: no dot on any lane within half a window and a card.
    const clear = (x, gap) => m.dots.every(d => Math.abs(d.x - x) > gap);
    let empty = null;
    for (let x = m.winW; x < m.width - m.winW; x += 2) if (clear(x, m.winW / 2 + m.cardW + 8) && (!empty || Math.abs(x - m.wx) < Math.abs(empty - m.wx))) empty = x;
    if (empty == null) { fails.push(key + 'no empty stretch on the bar: ' + JSON.stringify({ width: Math.round(m.width), winW: Math.round(m.winW), cardW: Math.round(m.cardW), dots: m.dots.length, all: m.all })); await ctx.close(); continue; }
    const a = await run(page, empty, null), ta = timing(a);
    out[key + 'empty'] = { at: Math.round(empty), winW: Math.round(m.winW), ...ta, whole: a.whole.length };
    if (ta.first == null) fails.push(key + 'let go over an empty stretch, the canvas should move to titles: ' + JSON.stringify(out[key + 'empty']));
    else {
      if (ta.first < 250 || ta.first > 450) fails.push(key + 'the settle should wait about 300 ms: ' + JSON.stringify(out[key + 'empty']));
      if (ta.last == null || ta.last - ta.first < 250 || ta.last - ta.first > 600) fails.push(key + 'the settle should glide about 400 ms: ' + JSON.stringify(out[key + 'empty']));
      if (ta.steps < 5) fails.push(key + 'the settle should glide, not jump: ' + JSON.stringify(out[key + 'empty']));
    }
    if (!a.whole.length) fails.push(key + 'after the settle a whole card should be on screen: ' + JSON.stringify({ ...out[key + 'empty'], cards: a.cards.slice(0, 4) }));
    // A card cut at the edge: the window's left edge on a dot with nothing
    // else in the window, so only that card shows, half of it (the sparse
    // lane's one title sits near the bar's start, so the left edge it is).
    await fresh(page);
    const m2 = await map(page);
    const lone = m2.dots.filter(d => d.x > m2.cardW && d.x + m2.winW * 1.5 < m2.width && m2.dots.every(o => o === d || o.x < d.x - m2.cardW - 4 || o.x > d.x + m2.winW + m2.cardW + 4));
    if (!lone.length) out[key + 'cut'] = 'no lone title to cut at the edge';
    else {
      const d = lone.sort((p, q) => Math.abs(p.x - m2.wx) - Math.abs(q.x - m2.wx))[0];
      const c = await run(page, d.x + m2.winW / 2, null), tc = timing(c);
      out[key + 'cut'] = { dot: d.id, ...tc, whole: c.whole };
      if (tc.first == null || tc.first < 250) fails.push(key + 'a card cut at the edge should be re-centered after a beat: ' + JSON.stringify(out[key + 'cut']));
      if (!c.whole.length) fails.push(key + 'the cut card should end up whole: ' + JSON.stringify({ ...out[key + 'cut'], cards: c.cards }));
      else {
        const card = c.cards.find(q => c.whole.includes(q.id));
        const off = card ? Math.abs((card.left + card.right) / 2 - c.vpw / 2) : 0;
        out[key + 'cut'].offCenter = Math.round(off);
        if (c.whole.length === 1 && off > 24) fails.push(key + 'a lone card should end up centered: ' + JSON.stringify(out[key + 'cut']));
      }
    }
    // A whole card already on screen: nothing moves after letting go.
    await fresh(page);
    const m3 = await map(page);
    const near = m3.dots.slice().sort((p, q) => Math.abs(p.x - m3.wx) - Math.abs(q.x - m3.wx))[0];
    const s = await run(page, near.x + 1, null), ts = timing(s);
    out[key + 'whole'] = { ...ts, whole: s.whole.length };
    if (s.whole.length && ts.first != null) fails.push(key + 'with a whole card on screen, nothing should move after letting go: ' + JSON.stringify(out[key + 'whole']));
    // A new press stops it, during the wait and during the glide.
    for (const at of [150, 450]) {
      await fresh(page);
      const c = await run(page, empty, at);
      const after = c.samples.filter(q => q.t >= at + 60);
      const drift = after.length ? Math.max(...after.map(q => Math.abs(q.tx - after[0].tx))) : 0;
      out[key + 'cancel' + at] = { pressed: c.pressed, drift: Math.round(drift * 10) / 10 };
      if (drift > 2) fails.push(key + 'a press ' + at + ' ms after letting go should stop the settle: ' + JSON.stringify(out[key + 'cancel' + at]));
    }
    // Dropped across two lanes, only one with a title in the window: the
    // canvas settles on that one, a card of it whole and clear of the bar,
    // never on the lane with nothing there (Andre, 2026-12-07: "if you drop
    // the in view grey area over 2 timelines, the snapping and re-aligning
    // tries to zero out with both of those timelines in view, even when one
    // of them doesn't have any title showing"; Deadpool & Wolverine ended up
    // cut at the edge). "Clear of the bar" is three quarters of the card:
    // zoomed to 200% a card is taller than the lane's landing room, and the
    // lane lands as its chip does. The dots carry their title in data-title.
    await fresh(page);
    const m5 = await map(page);
    const rowsY = [...new Set(m5.every.map(d => Math.round(d.y)))].sort((a, c) => a - c);
    let pick = null;
    for (let k = 0; k + 1 < rowsY.length && !pick; k++) for (const [ya, yb] of [[rowsY[k], rowsY[k + 1]], [rowsY[k + 1], rowsY[k]]]) {
      if (pick || Math.abs(ya - yb) > 16) continue;
      const onA = m5.every.filter(d => Math.abs(d.y - ya) < 1.5 && d.id), onB = m5.every.filter(d => Math.abs(d.y - yb) < 1.5);
      const d = onA.find(q => q.x > m5.winW && q.x + m5.winW < m5.width && onB.every(o => Math.abs(o.x - q.x) > m5.winW * 1.5 + m5.cardW));
      if (d) pick = { d, ya, yb, laneA: onA.map(q => q.id) };
    }
    if (!pick) out[key + 'straddle'] = { none: 'no pair of lanes to straddle', rowsY, winW: Math.round(m5.winW), cardW: Math.round(m5.cardW), width: Math.round(m5.width), perRow: rowsY.map(y => m5.every.filter(d => Math.abs(d.y - y) < 1.5).map(d => Math.round(d.x))) };
    else {
      const st = await page.evaluate(async ({ x1, y1 }) => {
        const track = document.querySelector('.time-track'), r = track.getBoundingClientRect();
        const el = document.querySelector('.time-window'), wb = el.getBoundingClientRect();
        const fire = (t, x, y) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, clientX: x, clientY: y, button: 0, buttons: t === 'pointerup' ? 0 : 1 }));
        const frame = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));
        let x = (wb.left + wb.right) / 2, y = (wb.top + wb.bottom) / 2;
        fire('pointerdown', x, y);
        const n = Math.max(6, Math.ceil(Math.abs(r.left + x1 - x) / 8)), dx = (r.left + x1 - x) / n, dy = (r.top + y1 - y) / n;
        for (let i = 0; i < n; i++) { x += dx; y += dy; fire('pointermove', x, y); await frame(); }
        await new Promise(q => setTimeout(q, 140));
        fire('pointerup', x, y);
        await new Promise(q => setTimeout(q, 2200));
        const vp = document.querySelector('.viewport').getBoundingClientRect();
        const bottom = Math.min(vp.bottom, document.querySelector('.time-bar').getBoundingClientRect().top);
        return [...document.querySelectorAll('.canvas [data-id]')].map(c => { const b = c.getBoundingClientRect(); return { id: c.dataset.id, whole: b.left >= vp.left - 1 && b.right <= vp.right + 1 && Math.min(b.bottom, bottom) - Math.max(b.top, vp.top) >= b.height * 0.75 }; }).filter(c => c.whole).map(c => c.id);
      }, { x1: pick.d.x + m5.winW / 2 - 2, y1: (pick.ya + pick.yb) / 2 });
      out[key + 'straddle'] = { title: pick.d.id, whole: st };
      if (!st.some(id => pick.laneA.includes(id))) fails.push(key + 'dropped across two lanes, a whole card of the one with a title in the window should end up on screen, clear of the bar: ' + JSON.stringify({ ...out[key + 'straddle'], laneA: pick.laneA }));
    }
    fails.push(...errors.map(e => key + e));
    await ctx.close();
  }
  // Held, the left edge's scroll-back starts at the lane names' edge, not
  // the screen's: a finger just touching the names scrolls the track back,
  // one clearly on the track doesn't (Andre, 2026-12-07: "we need to overlap
  // the labels on the left quite a bit in order for the timeline to move to
  // the left… some finger overlapping over the lane labels is still fine").
  // Portuguese names are wider, so both languages. (Here rather than in
  // test-phonetimebar, which had grown to the runner's 300 s cap.)
  for (const lang of ['en', 'pt-BR']) for (const [w, h] of [[390, 844], [375, 667]]) {
    const key = 'left edge ' + lang + ' ' + w + 'x' + h + ': ';
    const { ctx, page, errors } = await ctxPage(browser, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
    await page.goto(URL0 + '?view=spatial&sort=chrono'); await require('./ready').appReady(page); await page.waitForTimeout(1200);
    const r = await page.evaluate(async () => {
      const bar = document.querySelector('.p-timebar'); if (!bar) return null;
      const b = bar.getBoundingClientRect();
      const fire = (t, x, y) => bar.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 24, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, button: 0 }));
      const camX = () => { const m = getComputedStyle(document.querySelector('.canvas')).transform.match(/matrix[(]([^)]+)[)]/); return m ? +m[1].split(',')[4] : 0; };
      const fs = parseFloat(getComputedStyle(document.documentElement).fontSize), k = fs / 16;
      const frame = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));
      // Into the story (a tap at 70% across), so there is track to scroll back.
      fire('pointerdown', b.left + b.width * 0.7, b.top + b.height / 2); fire('pointerup', b.left + b.width * 0.7, b.top + b.height / 2);
      await new Promise(q => setTimeout(q, 900));
      const wr = bar.querySelector('.p-tb-window').getBoundingClientRect();
      let X = wr.left + wr.width / 2; const Y = wr.top + wr.height / 2;
      fire('pointerdown', X, Y); const t0 = performance.now();
      while (!bar.classList.contains('held') && performance.now() - t0 < 2500) await new Promise(q => requestAnimationFrame(q));
      if (!bar.classList.contains('held')) { fire('pointerup', X, Y); return { held: false }; }
      await new Promise(q => setTimeout(q, 500));
      // The names' edge, as drawn held.
      const edge = Math.max(...[...bar.querySelectorAll('.p-tb-name')].map(e => e.getBoundingClientRect().right));
      const glideTo = async (x) => { const n = 8, dx = (x - X) / n; for (let i = 0; i < n; i++) { X += dx; fire('pointermove', X, Y); await frame(); } };
      // Clearly on the track (36 pt past the names): no scroll.
      await glideTo(edge + 36 * k); await new Promise(q => setTimeout(q, 150));
      const c0 = camX(); await new Promise(q => setTimeout(q, 600)); const c1 = camX();
      // Just touching the names' edge (2 pt over them): it scrolls back.
      await glideTo(edge - 2 * k); await new Promise(q => setTimeout(q, 150));
      const c2 = camX(); await new Promise(q => setTimeout(q, 600)); const c3 = camX();
      fire('pointerup', X, Y); await new Promise(q => setTimeout(q, 900));
      return { held: true, edge: Math.round(edge), w: innerWidth, onTrack: Math.round(c1 - c0), atEdge: Math.round(c3 - c2) };
    });
    out[key] = r;
    if (!r || !r.held) fails.push(key + 'the bar did not open: ' + JSON.stringify(r));
    else {
      if (Math.abs(r.onTrack) > 2) fails.push(key + 'held clearly on the track, the left edge should not scroll: ' + JSON.stringify(r));
      if (!(r.atEdge > 20)) fails.push(key + 'held just touching the lane names, the track should scroll back: ' + JSON.stringify(r));
    }
    fails.push(...errors.map(e => key + e));
    await ctx.close();
  }

  // Moved here from test-phonetimebar, which had grown to the runner's
  // 300 s cap: the pinned card on the bar, and no phone bar on desktop.
  // A pinned character: on a short phone the card is one row (poster, kicker
  // over the title, ‹ ›, ×) with no dashes and the bar keeps its short
  // height; a tall phone keeps the full card.
  for (const [w, h] of [[390, 844], [375, 667]]) {
    const key = 'pinned ' + w + 'x' + h + ': ';
    const { ctx, page, errors } = await ctxPage(browser, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, SEED);
    await page.goto(URL0 + 'characters/peter?view=spatial&sort=chrono'); await require('./ready').appReady(page); await page.waitForTimeout(1500);
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    const x = await page.$('[role=dialog] button[aria-label]'); if (x) { await x.click().catch(() => {}); await page.waitForTimeout(800); }
    const c = await page.evaluate(() => {
      const card = document.querySelector('.char-card'), bar = document.querySelector('.p-timebar');
      if (!card || !bar) return null;
      const b = card.getBoundingClientRect(), t = bar.getBoundingClientRect();
      return { compact: !!card.querySelector('.dock-compact'), segs: !!card.querySelector('.cc-segs'), step: card.querySelectorAll('.cb-step button').length, close: !!card.querySelector('.cb-close'),
        title: !!card.querySelector('.cc-title'), h: b.height, gap: t.top - b.bottom, barH: t.height, fs: parseFloat(getComputedStyle(document.documentElement).fontSize) };
    });
    out[key] = c;
    if (!c) { fails.push(key + 'no character card or time bar'); await ctx.close(); continue; }
    const k = c.fs / 16, short = h < 740;
    if (short && (!c.compact || c.segs || c.step !== 2 || !c.close || !c.title || c.h > 80 * k)) fails.push(key + 'a short phone folds the card to one row with ‹ › and ×, no dashes: ' + JSON.stringify(c));
    if (!short && (c.compact || !c.segs)) fails.push(key + 'a tall phone keeps the full card: ' + JSON.stringify(c));
    if (Math.abs(c.gap - 12 * k) > 2) fails.push(key + 'the card sits 12 above the bar: ' + JSON.stringify(c));
    if (short && c.barH > 80 * k) fails.push(key + 'the bar keeps its short height when pinned: ' + JSON.stringify(c));
    fails.push(...errors.map(e => key + e));
    await ctx.close();
  }

  // The bar is the phone's: Titles has none, nor does desktop.
  {
    const { ctx, page } = await ctxPage(browser, { viewport: { width: 1440, height: 900 } }, SEED);
    await page.goto(URL0 + '?view=spatial&sort=chrono'); await require('./ready').appReady(page); await page.waitForTimeout(800);
    const d = await page.evaluate(() => ({ phone: !!document.querySelector('.p-timebar'), desk: !!document.querySelector('.time-bar, [aria-label="Time in the story"]') }));
    out.desktop = d;
    if (d.phone) fails.push('desktop: the phone time bar is drawn');
    await ctx.close();
  }
  out.errors = fails;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
  if (fails.length) { console.error('FAIL', fails.join('\\n')); process.exit(1); }
})().catch(e => { console.error('FAIL', e.message.split('\\n')[0]); process.exit(1); });
`);
