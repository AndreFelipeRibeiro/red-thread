// The phone's time bar under Connections in the lanes (Notion "Multiverse
// (Mobile) build 5/5"; library "Time bar · Phone" and "· Stretch"; App
// Screens "Connections · Lanes, Up next" and "Time bar held"). At rest: 96
// tall above the tab bar, one dot per title, the window with its year,
// Doomsday, the eras, and the docked card sitting on it. A tap moves the
// canvas there without opening anything; a dot lands its title. A drag moves
// the window on the small bar; a pause grows it to its lanes (36 to the
// first, 18 apart, 14 under the last: 140 with six) with the lane names
// around the window, the canvas staying put, and no tip. Held, sideways and
// up and down move the canvas freely; let go between lanes, it settles on
// one, then the bar closes. 390 × 844 and 375 × 667, English and Portuguese.
// Short phones (under 740 tall) drop the eras row: the bar is its lanes and
// the year, and a pinned character's card folds to one row, with no dashes
// (Andre, 2026-12-07). A drag keeps the window under the finger, 1:1, with
// no glide trailing it. Held, the bar leaves the canvas at least one full
// lane row and the edge of the next at 430 × 932 and 390 × 844 (Andre,
// 2026-12-07: "we barely have enough space to see a single rail").
const QA_PORT = +process.env.PORT || 8205; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}, fails = [];
  const URL0 = 'http://127.0.0.1:' + QA_PORT + '/';
  const SIZES = [[390, 844], [375, 667]];
  // A finger on the bar: down, held or moved, up. Coordinates in the bar's box.
  const finger = (page, steps) => page.evaluate(async (steps) => {
    const bar = document.querySelector('.p-timebar');
    const r = bar.getBoundingClientRect();
    const fire = (type, x, y) => bar.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 11, pointerType: 'touch', isPrimary: true, clientX: r.left + x, clientY: r.top + y, button: 0 }));
    const wait = (ms) => new Promise(q => setTimeout(q, ms));
    for (const s of steps) { if (s.wait) await wait(s.wait); else fire(s.t, s.x, s.y); }
  }, steps);
  const viewOf = (page) => page.evaluate(() => {
    const m = getComputedStyle(document.querySelector('.canvas')).transform.match(/matrix\\(([^)]+)\\)/);
    const v = m ? m[1].split(',').map(Number) : [1, 0, 0, 1, 0, 0];
    return { x: v[4], y: v[5], scale: v[0] };
  });
  const state = (page) => page.evaluate(() => {
    const bar = document.querySelector('.p-timebar');
    if (!bar) return null;
    const box = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, left: b.left, right: b.right, w: b.width, h: b.height }; };
    const tabs = document.querySelector('.m-tabs'), dock = document.querySelector('.spatial-overall.docked'), vp = document.querySelector('.viewport');
    const tip = document.querySelector('.minimap-tip');
    return {
      bar: box(bar), held: bar.classList.contains('held'), ih: innerHeight, tabs: box(tabs), dock: box(dock), vp: box(vp), fs: parseFloat(getComputedStyle(document.documentElement).fontSize),
      dots: bar.querySelectorAll('.p-tb-dot').length, win: box(bar.querySelector('.p-tb-window')), year: bar.querySelector('.p-tb-year') && bar.querySelector('.p-tb-year').textContent,
      yearBox: box(bar.querySelector('.p-tb-year')), doom: !!bar.querySelector('.p-tb-doom'),
      eras: [...bar.querySelectorAll('.p-tb-era')].filter(e => getComputedStyle(e).visibility !== 'hidden').map(e => e.textContent),
      laneCount: bar.querySelectorAll('.p-tb-name').length,
      // Shown: on the bar (the names column slides in from the left edge held).
      names: [...bar.querySelectorAll('.p-tb-name')].filter(e => { const r = e.getBoundingClientRect(), br = bar.getBoundingClientRect(); return r.left >= br.left - 1 && r.right > br.left + 8; }).map(e => e.textContent),
      cur: [...bar.querySelectorAll('.p-tb-name.font-semibold')].map(e => e.dataset.lane),
      tip: tip ? tip.textContent : null, tipBox: box(tip),
      sliders: [...bar.querySelectorAll('[role=slider]')].map(e => e.getAttribute('aria-label')),
    };
  });
  const cardAt = (page) => page.evaluate(() => {
    const vp = document.querySelector('.viewport').getBoundingClientRect();
    return [...document.querySelectorAll('.canvas [data-id]')].map(e => { const b = e.getBoundingClientRect(); return { id: e.dataset.id, x: b.left - vp.left, y: b.top - vp.top }; })
      .filter(c => c.x > -40 && c.x < 60 && c.y > 0 && c.y < vp.height);
  });
  for (const lang of ['en', 'pt-BR']) {
    for (const [w, h] of SIZES) {
      const key = lang + ' ' + w + 'x' + h + ': ';
      // A card at a lane's landing place: its top just under the count pill
      // (82 for most lanes), or, for a lane of one or two titles, centered
      // across and down in the room left to the canvas (lower now that phone
      // Connections has no Up next card, Andre, 2026-12-07).
      const atLanding = (c) => c.left > -4 && c.right < w + 4 && c.top > 78
        && (c.top < 82 + 60 || (Math.abs((c.left + c.right) / 2 - w / 2) < 3 && c.top < c.vh / 2));
      const { ctx, page, errors } = await ctxPage(browser, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
        SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
      await page.goto(URL0 + '?view=spatial&sort=chrono'); await require('./ready').appReady(page); await page.waitForTimeout(1200);
      // At rest.
      const s0 = await state(page);
      out[key + 'rest'] = s0;
      if (!s0) { fails.push(key + 'no time bar on phone Connections in the lanes'); await ctx.close(); continue; }
      const k = s0.fs / 16;
      const short = h < 740, restPt = short ? Math.max(56, 30 + 7 * (s0.laneCount - 1) + 16) : 96;
      if (Math.abs(s0.bar.h - restPt * k) > 1.5) fails.push(key + 'the bar should be ' + restPt + ' tall at rest: ' + s0.bar.h);
      if (s0.tabs && Math.abs(s0.bar.bottom - s0.tabs.top) > 1.5) fails.push(key + 'the bar should sit on the tab bar: ' + JSON.stringify([s0.bar.bottom, s0.tabs.top]));
      if (Math.abs(s0.vp.bottom - s0.bar.top) > 1.5) fails.push(key + 'the canvas should end at the bar: ' + JSON.stringify([s0.vp.bottom, s0.bar.top]));
      if (s0.dock && Math.abs(s0.bar.top - s0.dock.bottom - 12 * k) > 2) fails.push(key + 'the docked card should sit 12 above the bar: ' + JSON.stringify([s0.dock.bottom, s0.bar.top]));
      if (s0.dots < 60) fails.push(key + 'one dot per title expected: ' + s0.dots);
      if (!s0.win || !s0.year) fails.push(key + 'no in-view window or year');
      if (s0.yearBox && (s0.yearBox.left < 16 * k - 1 || s0.yearBox.right > w - 16 * k + 1)) fails.push(key + 'the year runs past the 16 margin: ' + JSON.stringify(s0.yearBox));
      if (!s0.doom) fails.push(key + 'no Doomsday');
      if (short ? s0.eras.length : (s0.eras.length < 3 || !/\\d{4}/.test(s0.eras[0]))) fails.push(key + (short ? 'a short phone has no eras row: ' : 'the eras along the bottom: ') + JSON.stringify(s0.eras));
      if (s0.names.length) fails.push(key + 'lane names show at rest: ' + JSON.stringify(s0.names));
      if (s0.sliders.length !== 2) fails.push(key + 'two sliders for screen readers expected: ' + JSON.stringify(s0.sliders));
      // Drag the window onto a dot and let go there: that title lands in the
      // middle, the window on its dot (Andre, 2026-12-07).
      {
        await page.waitForTimeout(300);
        const sv = await state(page);
        const t = await page.evaluate((winMid) => {
          const bar = document.querySelector('.p-timebar'), r = bar.getBoundingClientRect();
          // The canvas opens on the Sacred Timeline: a drag lands a dot of the
          // lane the window is on.
          const j = [...bar.querySelectorAll('.p-tb-name')].findIndex(e => e.dataset.lane === '616');
          const k = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
          const sac = [...bar.querySelectorAll('.p-tb-dot')].map(d => { const b = d.getBoundingClientRect(); return { id: d.dataset.id, x: b.left + b.width / 2 - r.left, y: b.top + b.height / 2 - r.top }; })
            .filter(d => Math.abs(d.y - (30 + 7 * j) * k) < 2);
          return sac.filter(d => d.x > winMid + 25 && d.x < winMid + 80).sort((a, b) => a.x - b.x)[0] || null;
        }, sv.win.left + sv.win.w / 2 - sv.bar.left);
        if (t) {
          const gx0 = sv.win.left + sv.win.w / 2 - sv.bar.left;
          const st = []; for (let i = 1; i <= 6; i++) st.push({ wait: 30 }, { t: 'pointermove', x: gx0 + (t.x - gx0) * i / 6, y: 40 });
          await finger(page, [{ t: 'pointerdown', x: gx0, y: 40 }, ...st, { wait: 60 }, { t: 'pointerup', x: t.x, y: 40 }]);
          await page.waitForTimeout(800);
          const got = await page.evaluate(() => { const vp = document.querySelector('.viewport').getBoundingClientRect(); return [...document.querySelectorAll('.canvas [data-id]')].map(e => { const b = e.getBoundingClientRect(); return { id: e.dataset.id, mid: (b.left + b.right) / 2 - vp.left }; }).filter(c => Math.abs(c.mid - vp.width / 2) < 4); });
          if (!t) fails.push(key + 'no Sacred Timeline dot just right of the window to drag onto');
          out[key + 'dragToDot'] = { t, got, held: (await state(page)).held };
          if (!got.some(g => g.id === t.id)) fails.push(key + 'a drag let go on a dot should land a title in the middle: ' + JSON.stringify({ t, got }));
        }
      }
      // A tap: the canvas moves there, nothing opens, no tip.
      const v0 = await viewOf(page);
      await finger(page, [{ t: 'pointerdown', x: w * 0.6, y: 40 }, { wait: 40 }, { t: 'pointerup', x: w * 0.6, y: 40 }, { wait: 50 }]);
      const sTap = await state(page);
      await page.waitForTimeout(500);
      const v1 = await viewOf(page);
      out[key + 'tap'] = { v0, v1, held: sTap.held, tip: sTap.tip };
      if (sTap.held || sTap.tip) fails.push(key + 'a tap should not open the bar or show the tip');
      if (Math.abs(v1.x - v0.x) < 50) fails.push(key + 'a tap should move the canvas along the story: ' + JSON.stringify({ v0, v1 }));
      // A tap on a dot in another lane (a What If…? title): the canvas goes to
      // that lane and lands that title's card 16 from the left.
      const dot = await page.evaluate(() => {
        const bar = document.querySelector('.p-timebar'), r = bar.getBoundingClientRect();
        const lanes = [...bar.querySelectorAll('.p-tb-name')].map(e => e.dataset.lane);
        const ys = [...new Set([...bar.querySelectorAll('.p-tb-dot')].map(d => d.style.top))];
        const d = [...bar.querySelectorAll('.p-tb-dot')].find(e => e.dataset.id === 'what-if-s2');
        return d ? { id: d.dataset.id, x: d.getBoundingClientRect().left + d.getBoundingClientRect().width / 2 - r.left, y: d.getBoundingClientRect().top + d.getBoundingClientRect().height / 2 - r.top } : null;
      });
      if (!dot) fails.push(key + 'no What If…? Season 2 dot on the bar');
      else {
        await finger(page, [{ t: 'pointerdown', x: dot.x, y: dot.y }, { wait: 40 }, { t: 'pointerup', x: dot.x, y: dot.y }]);
        await page.waitForTimeout(700);
        const landed = await cardAt(page);
        out[key + 'tapLane'] = { dot, landed };
        if (!landed.some(c => c.id === dot.id && Math.abs(c.x - 16 * k) < 3)) fails.push(key + 'a tap on a What If…? dot should land that title 16 from the left: ' + JSON.stringify({ dot, landed }));
      }
      // A lane of one or two titles lands its title in the middle, its name
      // centered over it (Promo Videos S13–S19; Andre, 2026-12-06).
      const dp = await page.evaluate(() => {
        const bar = document.querySelector('.p-timebar'), r = bar.getBoundingClientRect();
        const d = [...bar.querySelectorAll('.p-tb-dot')].find(e => e.dataset.id === 'deadpool-3');
        if (!d) return null;
        const b = d.getBoundingClientRect();
        return { x: b.left + b.width / 2 - r.left, y: b.top + b.height / 2 - r.top };
      });
      if (!dp) fails.push(key + 'no Deadpool & Wolverine dot on the bar');
      else {
        await finger(page, [{ t: 'pointerdown', x: dp.x, y: dp.y }, { wait: 40 }, { t: 'pointerup', x: dp.x, y: dp.y }]);
        await page.waitForTimeout(700);
        const mid = await page.evaluate(() => {
          const vp = document.querySelector('.viewport').getBoundingClientRect();
          const c = document.querySelector('.canvas [data-id="deadpool-3"]'), n = document.querySelector('.lane-label[data-lane="10005"]');
          const cb = c && c.getBoundingClientRect(), nb = n && n.getBoundingClientRect();
          return { w: vp.width, card: cb && (cb.left + cb.right) / 2 - vp.left, name: nb && (nb.left + nb.right) / 2 - vp.left, nameTop: nb && nb.top - vp.top };
        });
        out[key + 'tapSmallLane'] = mid;
        if (!mid.card || Math.abs(mid.card - mid.w / 2) > 3) fails.push(key + 'a tap on Deadpool & Wolverine should center its card: ' + JSON.stringify(mid));
        if (!mid.name || Math.abs(mid.name - mid.w / 2) > 3) fails.push(key + 'Earth-10005’s name should center over its card: ' + JSON.stringify(mid));
        if (mid.nameTop < 44) fails.push(key + 'Earth-10005’s name should stay under the count pill: ' + JSON.stringify(mid));
      }
      // Up and down on the small bar (Andre, 2026-12-07): the canvas glides
      // toward the lane above, nothing opens, and letting go settles it.
      {
        await page.waitForTimeout(300);
        const sv = await state(page);
        const vx = sv.win.left + sv.win.w / 2 - sv.bar.left;
        const vu0 = await viewOf(page);
        const upSteps = []; for (let i = 1; i <= 6; i++) upSteps.push({ wait: 30 }, { t: 'pointermove', x: vx, y: 40 - i * 6 * k });
        await finger(page, [{ t: 'pointerdown', x: vx, y: 40 }, ...upSteps]);
        const vu1 = await viewOf(page);
        const su = await state(page);
        await finger(page, [{ t: 'pointerup', x: vx, y: 40 - 36 * k }]);
        await page.waitForTimeout(800);
        const su2 = await state(page);
        const vtops = await page.evaluate(() => { const vp = document.querySelector('.viewport').getBoundingClientRect(); return [...document.querySelectorAll('.canvas [data-id]')].map(e => { const b = e.getBoundingClientRect(); return { top: b.top - vp.top, left: b.left - vp.left, right: b.right - vp.left, vh: vp.height }; }).filter(c => c.right > 0 && c.left < vp.width); });
        out[key + 'restUp'] = { vu0, vu1, held: su.held, after: su2.held };
        if (su.held) fails.push(key + 'moving up on the small bar should not open it');
        if (Math.abs(vu1.y - vu0.y) < 20) fails.push(key + 'moving up on the small bar should glide the canvas toward the lane above: ' + JSON.stringify({ vu0, vu1 }));
        if (!vtops.some(atLanding)) fails.push(key + 'let go on the small bar, the canvas should settle on a lane: ' + JSON.stringify(vtops.slice(0, 6)));
      }
      // Drag the window on the small bar: the canvas follows sideways and
      // nothing opens while the finger keeps moving.
      await page.waitForTimeout(300);
      const wb = (await state(page)).win;
      const bar0 = (await state(page)).bar;
      const gx = wb.left + wb.w / 2 - bar0.left, gy = 40;
      const vd0 = await viewOf(page);
      const drag = []; for (let i = 1; i <= 8; i++) drag.push({ wait: 30 }, { t: 'pointermove', x: gx + i * 6, y: gy });
      await finger(page, [{ t: 'pointerdown', x: gx, y: gy }, ...drag]);
      const sDrag = await state(page);
      const vd1 = await viewOf(page), vt1 = sDrag.vp.top;
      out[key + 'drag'] = { vd0, vd1, held: sDrag.held };
      if (sDrag.held) fails.push(key + 'a drag on the small bar should not open it');
      if (vd1.x >= vd0.x - 10) fails.push(key + 'dragging the window right should move the canvas on through the story: ' + JSON.stringify({ vd0, vd1 }));
      // A pause grows the bar around the window; the canvas stays put, no tip.
      const winBefore = sDrag.win;
      await page.waitForTimeout(1600);
      const sHeld = await state(page);
      const vh0 = await viewOf(page);
      out[key + 'held'] = { held: sHeld.held, h: sHeld.bar.h, names: sHeld.names, winBefore, winHeld: sHeld.win, vd1, vh0 };
      const heldPt = 36 + 18 * Math.max(0, sHeld.laneCount - 1) + 14;
      // Its lanes take heldPt from its top; below them it reaches on to the
      // screen's bottom, covering the tab bar whole (Andre, 2026-12-07: "This
      // view should fully cover the bottom bar").
      if (!sHeld.held || sHeld.bar.h < heldPt * k - 2 || Math.abs(sHeld.bar.bottom - sHeld.ih) > 1) fails.push(key + 'a pause should grow the bar to ' + heldPt + ' of lanes, down to the screen bottom: ' + JSON.stringify({ held: sHeld.held, bar: sHeld.bar, ih: sHeld.ih, lanes: sHeld.laneCount }));
      if (sHeld.names.length < 3) fails.push(key + 'the lane names should show while held: ' + JSON.stringify(sHeld.names));
      if (sHeld.tip) fails.push(key + 'phones have no tip over the window: ' + sHeld.tip);
      // The canvas zooms out to 85% as the press settles (Andre, 2026-12-07),
      // around the lane's landing line (the middle across, 82 down), so the
      // canvas point there stays put on screen, while the app bar's second
      // row folds away and the canvas moves up by its room (vt: the canvas's
      // top on screen).
      const still = (v0, t0, v1, t1, ax, ay) => Math.max(Math.abs((ax - v0.x) / v0.scale * v1.scale + v1.x - ax), Math.abs((ay - v0.y) / v0.scale * v1.scale + v1.y + t1 - (ay + t0)));
      if (Math.abs(vh0.scale / vd1.scale - 0.85) > 0.01 || still(vd1, vt1, vh0, sHeld.vp.top, w / 2, 82) > 2) fails.push(key + 'held, the canvas should zoom out to 85% around the landing line of the lane, on screen: ' + JSON.stringify({ vd1, vt1, vh0, vt: sHeld.vp.top }));
      // (Only kept clear of the names column: 28 past it.)
      const colR = await page.evaluate(() => Math.max(...[...document.querySelectorAll('.p-tb-name')].map(e => e.getBoundingClientRect().right)));
      const wantMid = winBefore ? Math.max((winBefore.left + winBefore.right) / 2, colR + 16 * k + 28 * k) : 0;
      if (winBefore && sHeld.win && Math.abs(wantMid - (sHeld.win.left + sHeld.win.right) / 2) > 8 * k) fails.push(key + 'the window should stay where it was as the bar grows: ' + JSON.stringify({ winBefore, win: sHeld.win, colR }));
      // Held, sideways: the canvas follows.
      const hx = gx + 48;
      const moves = []; for (let i = 1; i <= 8; i++) moves.push({ wait: 30 }, { t: 'pointermove', x: hx + i * 5, y: gy });
      await finger(page, moves);
      await page.waitForTimeout(100);
      const vh1 = await viewOf(page);
      out[key + 'sideways'] = { vh0, vh1 };
      if (vh1.x >= vh0.x - 10) fails.push(key + 'held, moving right should move the canvas on through the story: ' + JSON.stringify({ vh0, vh1 }));
      // Half a lane up (or down, from the top lane): the canvas glides
      // partway toward that lane, freely.
      const ux = hx + 40;
      const jNow = await page.evaluate(() => [...document.querySelectorAll('.p-tb-name')].findIndex(e => e.classList.contains('font-semibold')));
      const ud = jNow <= 0 ? 1 : -1;
      const ups = []; for (let i = 1; i <= 4; i++) ups.push({ wait: 30 }, { t: 'pointermove', x: ux, y: gy + ud * i * 4 * k });
      await finger(page, ups);
      await page.waitForTimeout(80);
      const vMid = await viewOf(page);
      out[key + 'between'] = { vh1, vMid, jNow, ud };
      if (Math.abs(vMid.y - vh1.y) < 20) fails.push(key + 'held, moving up or down should glide the canvas toward the next lane: ' + JSON.stringify({ vh1, vMid, jNow }));
      // Let go between two lanes: it settles on one (a card's top at the
      // landing place), and the bar closes.
      await finger(page, [{ t: 'pointerup', x: ux, y: gy + ud * 16 * k }]);
      await page.waitForTimeout(800);
      const sEnd = await state(page);
      const vEnd = await viewOf(page);
      const tops = await page.evaluate(() => { const vp = document.querySelector('.viewport').getBoundingClientRect(); return [...document.querySelectorAll('.canvas [data-id]')].map(e => { const b = e.getBoundingClientRect(); return { top: b.top - vp.top, left: b.left - vp.left, right: b.right - vp.left, vh: vp.height }; }).filter(c => c.right > 0 && c.left < vp.width); });
      out[key + 'release'] = { end: { held: sEnd.held, h: sEnd.bar.h }, vMid, vEnd, tops: tops.slice(0, 6) };
      if (sEnd.held || Math.abs(sEnd.bar.h - restPt * k) > 1.5) fails.push(key + 'the bar should close after letting go: ' + JSON.stringify({ held: sEnd.held, h: sEnd.bar.h }));
      if (Math.abs(vEnd.y - vMid.y) < 5) fails.push(key + 'let go between lanes, the canvas should settle on one: ' + JSON.stringify({ vMid, vEnd }));
      // (82 for most lanes; a lane of one or two titles centers lower.)
      if (!tops.some(atLanding)) fails.push(key + 'a lane should land at its place after letting go: ' + JSON.stringify(tops.slice(0, 6)));
      // The edge zones: held at the right edge, the track scrolls on and the
      // canvas with it; back out of the zone, it stops. (From early in the
      // story, so there is track left to scroll.)
      await page.waitForTimeout(300);
      await finger(page, [{ t: 'pointerdown', x: w * 0.2, y: 40 }, { wait: 40 }, { t: 'pointerup', x: w * 0.2, y: 40 }]);
      await page.waitForTimeout(700);
      const slide = []; for (let i = 1; i <= 6; i++) slide.push({ wait: 30 }, { t: 'pointermove', x: w * 0.4 + i * (w * 0.6 - 10) / 6, y: 40 });
      await finger(page, [{ t: 'pointerdown', x: w * 0.4, y: 40 }, { wait: 1600 }, ...slide]);
      const e0 = await viewOf(page);
      await page.waitForTimeout(600);
      const e1 = await viewOf(page);
      await finger(page, [{ t: 'pointermove', x: w * 0.5, y: 40 }, { wait: 250 }]);
      const e2 = await viewOf(page);
      await page.waitForTimeout(400);
      const e3 = await viewOf(page);
      await finger(page, [{ t: 'pointerup', x: w * 0.5, y: 40 }]);
      await page.waitForTimeout(700);
      out[key + 'edge'] = { e0, e1, e2, e3 };
      if (e1.x > e0.x - 30) fails.push(key + 'held in the right edge zone, the track should scroll on: ' + JSON.stringify({ e0, e1 }));
      if (Math.abs(e3.x - e2.x) > 2) fails.push(key + 'out of the edge zone, the scrolling should stop: ' + JSON.stringify({ e2, e3 }));
      // A drag on the small bar moves the window 1:1 under the finger, with
      // no glide trailing it, even right after a press off the window
      // started one (Andre, 2026-12-07: "as if there's some sort of elastic
      // resistance pushing him backwards"). Measured a frame after each move.
      {
        await page.waitForTimeout(400);
        const sv = await state(page);
        const mid0 = sv.win.left + sv.win.w / 2 - sv.bar.left;
        const toRight = mid0 < sv.bar.w / 2;
        const px = mid0 + (toRight ? 60 : -60) * k, py = 40;
        const track = await page.evaluate(async ({ px, py, dir, k }) => {
          const bar = document.querySelector('.p-timebar'), r = bar.getBoundingClientRect();
          const fire = (type, x, y) => bar.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 12, pointerType: 'touch', isPrimary: true, clientX: r.left + x, clientY: r.top + y, button: 0 }));
          const frame = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));
          const read = (x) => {
            const w = bar.querySelector('.p-tb-window').getBoundingClientRect(), cv = getComputedStyle(document.querySelector('.canvas'));
            const m = cv.transform.match(/matrix[(]([^)]+)[)]/);
            return { off: w.left + w.width / 2 - r.left - x, dur: cv.transitionDuration, tx: m ? +m[1].split(',')[4] : 0 };
          };
          fire('pointerdown', px, py);
          await new Promise(q => setTimeout(q, 30));
          const s = [];
          for (let i = 1; i <= 10; i++) { const x = px + dir * i * 6 * k; fire('pointermove', x, py); await frame(); s.push(read(x)); }
          fire('pointerup', px + dir * 60 * k, py);
          return s;
        }, { px, py, dir: toRight ? 1 : -1, k });
        const offs = track.map(t => t.off), spread = Math.max(...offs) - Math.min(...offs);
        out[key + 'oneToOne'] = { offs: offs.map(o => Math.round(o * 10) / 10), durs: [...new Set(track.map(t => t.dur))], tx: [track[0].tx, track[track.length - 1].tx] };
        if (spread > 2 || Math.abs(offs[0]) > 2) fails.push(key + 'the window should stay under the finger on a drag (offset within 2 px): ' + JSON.stringify(out[key + 'oneToOne']));
        if (track.some(t => parseFloat(t.dur) > 0)) fails.push(key + 'the canvas should not glide during a drag: ' + JSON.stringify(out[key + 'oneToOne']));
        if (Math.abs(track[track.length - 1].tx - track[0].tx) < 20) fails.push(key + 'the canvas should follow the drag live: ' + JSON.stringify(out[key + 'oneToOne']));
        await page.waitForTimeout(800);
      }
      // Up and down too: on the small bar a lane is the bar's own 7, so the
      // window's box moves with the finger (Andre, 2026-12-07: "specially
      // noticeable while trying to move up and down across reality lanes").
      {
        const sv = await state(page);
        const wx = sv.win.left + sv.win.w / 2 - sv.bar.left, wy = sv.win.top + sv.win.h / 2 - sv.bar.top;
        const nLanes = await page.evaluate(() => document.querySelectorAll('.p-timebar .p-tb-name').length);
        const row = (sv.win.top - sv.bar.top + 4 * k - 30 * k) / (7 * k);
        const dir = row < (nLanes - 1) / 2 ? 1 : -1;
        const vt = await page.evaluate(async ({ wx, wy, dir, k }) => {
          const bar = document.querySelector('.p-timebar'), r = bar.getBoundingClientRect();
          const fire = (type, x, y) => bar.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 13, pointerType: 'touch', isPrimary: true, clientX: r.left + x, clientY: r.top + y, button: 0 }));
          const frame = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));
          const read = (y) => { const w = bar.querySelector('.p-tb-window').getBoundingClientRect(); return { off: w.top + w.height / 2 - r.top - y, cv: getComputedStyle(document.querySelector('.canvas')).transitionDuration }; };
          fire('pointerdown', wx, wy);
          await new Promise(q => setTimeout(q, 30));
          let y = wy + dir * 7 * k; fire('pointermove', wx, y); await frame();
          const s = [];
          for (let i = 1; i <= 8; i++) { y += dir * 2 * k; fire('pointermove', wx, y); await frame(); s.push(read(y)); }
          fire('pointerup', wx, y);
          return s;
        }, { wx, wy, dir, k });
        const offs = vt.map(t => t.off), spread = Math.max(...offs) - Math.min(...offs);
        out[key + 'oneToOneUpDown'] = { dir, offs: offs.map(o => Math.round(o * 10) / 10), durs: [...new Set(vt.map(t => t.cv))] };
        if (spread > 3.5 * k) fails.push(key + 'up and down on the small bar, the window should move with the finger: ' + JSON.stringify(out[key + 'oneToOneUpDown']));
        if (vt.some(t => parseFloat(t.cv) > 0)) fails.push(key + 'the canvas should not glide during an up and down drag: ' + JSON.stringify(out[key + 'oneToOneUpDown']));
        await page.waitForTimeout(800);
      }
      // Stretched, too (Andre, 2026-12-07: "the expanded one still feels
      // stuck or if its been held back"): up and down right as the bar grows
      // moves the window by the finger's own amount, its way, with no glide;
      // once open, sideways and up and down keep it under the finger.
      {
        const sv = await state(page);
        const wx = sv.win.left + sv.win.w / 2 - sv.bar.left, wy = sv.win.top + sv.win.h / 2 - sv.bar.top;
        const st = await page.evaluate(async ({ wx, wy, k }) => {
          const bar = document.querySelector('.p-timebar');
          const r0 = bar.getBoundingClientRect();
          const X = r0.left + wx; let Y = r0.top + wy;
          const fire = (type, x, y) => bar.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 14, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, button: 0 }));
          const frame = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));
          const win = () => bar.querySelector('.p-tb-window');
          const cvDur = () => getComputedStyle(document.querySelector('.canvas')).transitionDuration;
          fire('pointerdown', X, Y);
          const t0 = performance.now();
          while (!bar.classList.contains('held') && performance.now() - t0 < 3000) await new Promise(q => setTimeout(q, 20));
          if (!bar.classList.contains('held')) { fire('pointerup', X, Y); return { error: 'the bar did not grow' }; }
          // Right as it grows: the window's place on the bar (from its top),
          // a step at a time, against the finger's.
          const lanesN = bar.querySelectorAll('.p-tb-name').length;
          const rel = () => { const w = win().getBoundingClientRect(), b = bar.getBoundingClientRect(); return w.top + w.height / 2 - b.top; };
          // Which way has room: from the window's lane (its name is the bold
          // one), not from where it is drawn mid-growth.
          const curJ = () => [...bar.querySelectorAll('.p-tb-name')].findIndex(e => e.classList.contains('font-semibold'));
          const dir = curJ() > (lanesN - 1) / 2 ? -1 : 1;
          const during = [], raw = [];
          let prev = null;
          for (let i = 0; i < 6; i++) {
            Y += dir * 5 * k; fire('pointermove', X, Y); await frame();
            const now = rel(); raw.push(Math.round(now * 10) / 10); if (prev !== null) during.push(Math.round((now - prev) * 10) / 10);
            prev = now;
          }
          const growing = bar.getBoundingClientRect().height < (36 + 18 * (lanesN - 1) + 14) * k - 1;
          const winDur = getComputedStyle(win()).transitionDuration;
          await new Promise(q => setTimeout(q, 520));
          // Open: sideways toward the middle, then up and down, the window
          // read on screen against the finger.
          const read = (x, y) => { const w = win().getBoundingClientRect(); return { dx: w.left + w.width / 2 - x, dy: w.top + w.height / 2 - y, cv: cvDur(), wd: getComputedStyle(win()).transitionDuration }; };
          const b = bar.getBoundingClientRect();
          const sdir = X < b.left + b.width / 2 ? 1 : -1;
          let x = X;
          x += sdir * 6 * k; fire('pointermove', x, Y); await frame();
          const side = [];
          for (let i = 0; i < 8; i++) { x += sdir * 6 * k; fire('pointermove', x, Y); await frame(); side.push(read(x, Y)); }
          const vdir = curJ() > (lanesN - 1) / 2 ? -1 : 1;
          Y += vdir * 5 * k; fire('pointermove', x, Y); await frame();
          const vert = [];
          for (let i = 0; i < 8; i++) { Y += vdir * 4 * k; fire('pointermove', x, Y); await frame(); vert.push(read(x, Y)); }
          fire('pointerup', x, Y);
          return { dir, during, raw, growing, winDur, side, vert };
        }, { wx, wy, k });
        if (st.error) fails.push(key + st.error);
        else {
          const spread = (a) => Math.max(...a) - Math.min(...a);
          const sdx = st.side.map(t => t.dx), vdy = st.vert.map(t => t.dy);
          out[key + 'stretched'] = { dir: st.dir, during: st.during, raw: st.raw, growing: st.growing, winDur: st.winDur,
            side: sdx.map(o => Math.round(o * 10) / 10), vert: vdy.map(o => Math.round(o * 10) / 10),
            durs: [...new Set([...st.side, ...st.vert].map(t => t.cv + '/' + t.wd))] };
          const want = st.dir * 5 * k;
          // (The first step may still carry the window's own move into the
          // grown bar; from then on, the finger's amount.)
          if (st.during.slice(1).some(d => Math.abs(d - want) > 1.5)) fails.push(key + 'as the bar grows, up and down should move the window by the finger’s amount, its way: ' + JSON.stringify(out[key + 'stretched']));
          if (parseFloat(st.winDur) > 0) fails.push(key + 'as the bar grows, the window should not glide once the finger moves: ' + JSON.stringify(out[key + 'stretched']));
          if (spread(sdx) > 2) fails.push(key + 'stretched, sideways, the window should stay under the finger: ' + JSON.stringify(out[key + 'stretched']));
          if (spread(vdy) > 2) fails.push(key + 'stretched, up and down, the window should stay under the finger: ' + JSON.stringify(out[key + 'stretched']));
          if ([...st.side, ...st.vert].some(t => parseFloat(t.cv) > 0 || parseFloat(t.wd) > 0)) fails.push(key + 'stretched, nothing should glide behind the finger: ' + JSON.stringify(out[key + 'stretched']));
        }
        await page.waitForTimeout(800);
      }
      fails.push(...errors.map(e => key + e));
      await ctx.close();
    }
  }
  // Opening, held on the middle of the bar (clear of the edge scroll), the
  // finger trembles a point. That is not a move: the window and its year
  // glide on to their held places, the canvas stays put, and the bar grows by
  // its height and top, never a transform (Andre, 2026-12-07, filmed on a
  // phone: "the year jumps around", "a grey line above moving across the
  // white area").
  for (const [w, h] of SIZES) {
    const key = 'tremble ' + w + 'x' + h + ': ';
    const { ctx, page } = await ctxPage(browser, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, SEED);
    await page.goto(URL0 + '?view=spatial&sort=chrono'); await require('./ready').appReady(page); await page.waitForTimeout(1200);
    const r = await page.evaluate(async () => {
      const bar = document.querySelector('.p-timebar'); if (!bar) return null;
      const b = bar.getBoundingClientRect();
      const fire = (t, x, y) => bar.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 22, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, button: 0 }));
      const camX = () => { const m = getComputedStyle(document.querySelector('.canvas')).transform.match(/matrix[(]([^)]+)[)]/); return m ? +m[1].split(',')[4] : 0; };
      // A tap in the middle brings the window there.
      fire('pointerdown', b.left + b.width / 2, b.top + b.height / 2); fire('pointerup', b.left + b.width / 2, b.top + b.height / 2);
      await new Promise(q => setTimeout(q, 900));
      const wr = bar.querySelector('.p-tb-window').getBoundingClientRect();
      const X = wr.left + wr.width / 2, Y = wr.top + wr.height / 2;
      fire('pointerdown', X, Y); const t0 = performance.now();
      while (!bar.classList.contains('held') && performance.now() - t0 < 2500) await new Promise(q => requestAnimationFrame(q));
      const x0 = camX();
      fire('pointermove', X + 1, Y + 1);
      await new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));
      const out = { held: bar.classList.contains('held'), win: getComputedStyle(bar.querySelector('.p-tb-window')).transitionDuration, year: getComputedStyle(bar.querySelector('.p-tb-year')).transitionDuration, transform: getComputedStyle(bar).transform };
      await new Promise(q => setTimeout(q, 600));
      out.camMoved = Math.round(Math.abs(camX() - x0) * 10) / 10;
      fire('pointerup', X + 1, Y + 1);
      await new Promise(q => setTimeout(q, 900));
      return out;
    });
    out[key] = r;
    if (!r || !r.held) fails.push(key + 'the bar did not open: ' + JSON.stringify(r));
    else {
      if (!(parseFloat(r.win) > 0) || !(parseFloat(r.year) > 0)) fails.push(key + 'opening, a finger trembling a point should not stop the window and the year gliding: ' + JSON.stringify(r));
      if (r.transform !== 'none') fails.push(key + 'opening, the bar should grow by its height and top, with no transform: ' + JSON.stringify(r));
      if (r.camMoved > 0.5) fails.push(key + 'held, a finger trembling a point should not move the canvas: ' + JSON.stringify(r));
    }
    await ctx.close();
  }

  // Held, the bar leaves the canvas room: from under the context pill to the
  // held bar's top, at least one full lane row (one lane label to the next)
  // and the edge of the next, 24 of it (Andre, 2026-12-07, on a Pro Max), on
  // every phone, 375 × 667 too: held, the chrome steps aside and the canvas
  // zooms out (Andre, 2026-12-07). The bar grows down over the tab bar around
  // the window's lane, which stays put, and on to the screen's bottom, so the
  // tab bar is covered whole; the count pill fades; the app bar's second row
  // folds away; the canvas is at 85% of its zoom while held, its landing line
  // still on screen, and back to it all after letting go.
  for (const lang of ['en', 'pt-BR']) for (const [w, h] of [[430, 932], ...SIZES]) {
    const key = 'room ' + lang + ' ' + w + 'x' + h + ': ';
    const { ctx, page, errors } = await ctxPage(browser, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
    await page.goto(URL0 + '?view=spatial&sort=chrono'); await require('./ready').appReady(page); await page.waitForTimeout(1200);
    const r = await page.evaluate(async () => {
      const bar = document.querySelector('.p-timebar');
      if (!bar) return null;
      const b0 = bar.getBoundingClientRect(), win = bar.querySelector('.p-tb-window').getBoundingClientRect();
      const X = win.left + win.width / 2, Y = win.top + win.height / 2;
      const fire = (t) => bar.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 21, pointerType: 'touch', isPrimary: true, clientX: X, clientY: Y, button: 0 }));
      const scale = () => { const m = (document.querySelector('.canvas').style.transform || '').match(/scale\\(([\\d.]+)\\)/); return m ? +m[1] : null; };
      const winY = () => { const w = bar.querySelector('.p-tb-window').getBoundingClientRect(); return (w.top + w.bottom) / 2; };
      const pillOp = () => { const c = document.querySelector('.ctx'); return c ? +getComputedStyle(c).opacity : null; };
      const tool = () => { const t = document.querySelector('.m-appbar > .m-toolrow'); return t ? Math.round(t.getBoundingClientRect().height) : null; };
      // Where the landing line's canvas point is on screen (82 under the canvas's top, the middle across).
      const cam = () => { const m = getComputedStyle(document.querySelector('.canvas')).transform.match(/matrix\\(([^)]+)\\)/); const v = m ? m[1].split(',').map(Number) : [1, 0, 0, 1, 0, 0]; return { x: v[4], y: v[5], s: v[0], t: document.querySelector('.viewport').getBoundingClientRect().top }; };
      const c0 = cam(), ax = innerWidth / 2, ay = 82;
      const s0 = scale(), y0 = winY(), op0 = pillOp(), tool0 = tool();
      fire('pointerdown'); await new Promise(q => setTimeout(q, 2300));
      const tabsOp = () => Math.max(...[...document.querySelectorAll('.m-tabs > *')].map(e => +getComputedStyle(e).opacity));
      const tabs = document.querySelector('.m-tabs').getBoundingClientRect();
      const b1 = bar.getBoundingClientRect(), vp = document.querySelector('.viewport').getBoundingClientRect();
      const pill = document.querySelector('.ctx-pill');
      const top = pill ? pill.getBoundingClientRect().bottom : vp.top;
      const labels = [...document.querySelectorAll('.lane-label')].map(e => e.getBoundingClientRect().top).sort((a, c) => a - c);
      const gaps = labels.slice(1).map((t, i) => t - labels[i]).filter(g => g > 40);
      const row = gaps.length ? Math.min(...gaps) : null;
      const out = { held: bar.classList.contains('held'), lanes: bar.querySelectorAll('.p-tb-name').length, fs: parseFloat(getComputedStyle(document.documentElement).fontSize),
        restH: Math.round(b0.height), heldH: Math.round(b1.height), heldTop: Math.round(b1.top), top: Math.round(top), canvasAbove: Math.round(b1.top - top), row: row && Math.round(row),
        zoom: s0 && Math.round(scale() / s0 * 1000) / 1000, jump: Math.round(winY() - y0), restTop: Math.round(b0.top * 10) / 10, gaps: (() => { const t = [...bar.querySelectorAll('.p-tb-name')].map(e => e.getBoundingClientRect().top).sort((a, c) => a - c); return t.slice(1).map((v, i) => Math.round((v - t[i]) * 10) / 10); })(), pill: [op0, pillOp()], tool: [tool0, tool()],
        landJump: (() => { const c1 = cam(); return Math.round(Math.max(Math.abs((ax - c0.x) / c0.s * c1.s + c1.x - ax), Math.abs((ay - c0.y) / c0.s * c1.s + c1.y + c1.t - (ay + c0.t))) * 10) / 10; })(),
        ih: innerHeight, heldBottom: Math.round(b1.bottom * 10) / 10, tabsCovered: b1.top <= tabs.top && b1.bottom >= tabs.bottom - 0.5,
        tabsOp: tabsOp(),
        overTabs: b1.bottom > tabs.top + 2 && !!(document.elementFromPoint(tabs.left + tabs.width / 2, Math.min(b1.bottom - 2, tabs.top + 4)) || { closest: () => null }).closest('.p-timebar') };
      fire('pointerup'); await new Promise(q => setTimeout(q, 900));
      out.after = s0 && Math.round(scale() / s0 * 1000) / 1000; out.pillAfter = pillOp(); out.toolAfter = tool(); out.tabsOpAfter = tabsOp();
      out.backInSlot = Math.round(bar.getBoundingClientRect().bottom - b0.bottom);
      return out;
    });
    out[key] = r;
    if (!r) { fails.push(key + 'no time bar'); await ctx.close(); continue; }
    const k = r.fs / 16, heldPt = 36 + 18 * Math.max(0, r.lanes - 1) + 14;
    if (!r.held || r.heldH < heldPt * k - 2) fails.push(key + 'held, the bar has ' + heldPt + ' of lanes: ' + JSON.stringify(r));
    if (!r.row) fails.push(key + 'no lane row to measure against: ' + JSON.stringify(r));
    else if (r.canvasAbove < r.row + 24 * k) fails.push(key + 'held, the canvas should keep a full lane row and the edge of the next: ' + JSON.stringify(r));
    if (Math.abs(r.zoom - 0.85) > 0.01) fails.push(key + 'held, the canvas should zoom out to 85%: ' + JSON.stringify(r));
    if (Math.abs(r.after - 1) > 0.005) fails.push(key + 'let go, the canvas should zoom back: ' + JSON.stringify(r));
    // With nothing docked on it, the bar rises just enough to keep the
    // window's row under the finger (Andre, 2026-12-07: "Rise only with no
    // card"), and its lanes spread evenly, 18 to 32 apart, to fill it.
    if (Math.abs(r.jump) > 2) fails.push(key + 'the row of the window should stay put as the bar grows: ' + JSON.stringify(r));
    if (r.gaps.some(g => Math.abs(g - r.gaps[0]) > 1 || g < 18 * k - 1 || g > 32 * k + 1)) fails.push(key + 'held, the lanes should spread evenly, 18 to 32 apart: ' + JSON.stringify(r));
    if (!r.overTabs) fails.push(key + 'held, the bar should grow down over the tab bar: ' + JSON.stringify(r));
    if (!(r.tabsOp < 0.05) || !(r.tabsOpAfter > 0.95)) fails.push(key + 'held, the tab bar’s buttons should step aside under the bar, and come back after: ' + JSON.stringify(r));
    if (!r.tabsCovered || Math.abs(r.heldBottom - r.ih) > 1) fails.push(key + 'held, the bar should cover the tab bar whole, down to the screen bottom: ' + JSON.stringify(r));
    if (!(r.tool[0] > 20 && r.tool[1] === 0 && r.toolAfter === r.tool[0])) fails.push(key + 'the app bar second row should fold away while held and come back: ' + JSON.stringify(r));
    if (r.landJump > 2) fails.push(key + 'held, the landing line of the canvas should stay put on screen through the zoom and the fold: ' + JSON.stringify(r));
    if (!(r.pill[0] > 0.95 && r.pill[1] < 0.05 && r.pillAfter > 0.95)) fails.push(key + 'the count pill should fade while held and come back: ' + JSON.stringify(r));
    if (Math.abs(r.backInSlot) > 1) fails.push(key + 'let go, the bar should end back in its place: ' + JSON.stringify(r));
    fails.push(...errors.map(e => key + e));
    await ctx.close();
  }
  // A character in a few realities (Peter Parker, three lanes): held, the bar
  // keeps its top where it was, clear of the docked card (Andre, 2026-12-07:
  // "the expanded time bar is now touching the character stepper"), covers
  // the tab bar whole, and its lanes spread to fill it, up to 32 apart, with
  // no empty band under them ("Let's spread the lanes, but not go above its
  // previous max height so it doesn't touch the toaster").
  for (const [w, h] of SIZES) {
    const key = 'character ' + w + 'x' + h + ': ';
    const { ctx, page, errors } = await ctxPage(browser, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, SEED);
    await page.goto(URL0 + 'titles/far-from-home?view=spatial&char=peter'); await require('./ready').appReady(page); await page.waitForTimeout(1500);
    const r = await page.evaluate(async () => {
      const bar = document.querySelector('.p-timebar'), card = document.querySelector('.char-card.pinned');
      if (!bar || !card) return null;
      const win = bar.querySelector('.p-tb-window').getBoundingClientRect();
      const fire = (t) => bar.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 23, pointerType: 'touch', isPrimary: true, clientX: win.left + win.width / 2, clientY: win.top + win.height / 2, button: 0 }));
      const b0 = bar.getBoundingClientRect(), c0 = card.getBoundingClientRect();
      fire('pointerdown'); await new Promise(q => setTimeout(q, 2000));
      const b1 = bar.getBoundingClientRect(), c1 = card.getBoundingClientRect(), tabs = document.querySelector('.m-tabs').getBoundingClientRect();
      const names = [...bar.querySelectorAll('.p-tb-name')].map(e => e.getBoundingClientRect()).sort((a, c) => a.top - c.top);
      const out = { fs: parseFloat(getComputedStyle(document.documentElement).fontSize), lanes: names.length, gap0: Math.round((b0.top - c0.bottom) * 10) / 10, gap1: Math.round((b1.top - c1.bottom) * 10) / 10,
        restTop: Math.round(b0.top), heldTop: Math.round(b1.top), heldH: Math.round(b1.height), bottom: Math.round(b1.bottom), ih: innerHeight, tabsCovered: b1.top <= tabs.top && b1.bottom >= tabs.bottom - 0.5,
        gaps: names.slice(1).map((n, i) => Math.round((n.top - names[i].top) * 10) / 10), under: names.length ? Math.round(b1.bottom - names[names.length - 1].bottom) : null };
      fire('pointerup'); await new Promise(q => setTimeout(q, 900));
      return out;
    });
    out[key] = r;
    if (!r) { fails.push(key + 'no time bar or character card'); await ctx.close(); continue; }
    const k = r.fs / 16;
    if (r.gap1 < r.gap0 - 1) fails.push(key + 'held, the bar should keep clear of the character card: ' + JSON.stringify(r));
    if (!r.tabsCovered || Math.abs(r.bottom - r.ih) > 1) fails.push(key + 'held, the bar should cover the tab bar whole: ' + JSON.stringify(r));
    const wantGap = Math.min(32, (r.heldH / k - 50) / Math.max(1, r.lanes - 1)) * k;
    if (r.lanes < 2 || r.gaps.some(g => g < 18 * k + 1 || Math.abs(g - wantGap) > 1)) fails.push(key + 'held, the lanes should spread wider than 18 to fill the bar, ' + wantGap.toFixed(1) + ' apart: ' + JSON.stringify(r));
    fails.push(...errors.map(e => key + e));
    await ctx.close();
  }
  // Let go over an empty stretch of a lane: nothing moves while dragging;
  // after a beat (300 ms) the canvas glides (400 ms) along the same lane to
  // its nearest titles, so a whole card of that lane is on screen. A new
  // press during the wait or the glide stops it there (Andre, 2026-12-07:
  // "only trigger after release, maybe with a slight delay"). A card cut at
  // the edge is the other case Andre named; on a phone the window is
  // narrower than the snap's reach, so a dot near it snaps (centered) before
  // the settle would: recorded as cutReach.
  for (const lang of ['en', 'pt-BR']) for (const [w, h] of SIZES) {
    const key = 'settle ' + lang + ' ' + w + 'x' + h + ': ';
    const { ctx, page, errors } = await ctxPage(browser, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
    await page.goto(URL0 + '?view=spatial&sort=chrono'); await require('./ready').appReady(page); await page.waitForTimeout(1200);
    // The empty stretch: on the window's lane, a place at least a window
    // and a card from that lane's dots, and clear of every dot's snap.
    const plan = await page.evaluate(() => {
      const bar = document.querySelector('.p-timebar'), r = bar.getBoundingClientRect();
      const k = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
      const win = bar.querySelector('.p-tb-window').getBoundingClientRect();
      const dots = [...bar.querySelectorAll('.p-tb-dot')].map(d => { const b = d.getBoundingClientRect(); return { id: d.dataset.id, x: (b.left + b.right) / 2 - r.left, y: (b.top + b.bottom) / 2 - r.top }; });
      const rows = [...new Set(dots.map(d => Math.round(d.y)))].sort((a, c) => a - c);
      const wy = (win.top + win.bottom) / 2 - r.top, wx = (win.left + win.right) / 2 - r.left;
      const L = 16 * k, R = r.width - 16 * k, winW = win.width;
      const vp = document.querySelector('.viewport').getBoundingClientRect();
      const card = document.querySelector('.canvas [data-id]').getBoundingClientRect();
      const cardW = card.width / vp.width * winW;
      const tries = [];
      for (const row of rows.slice().sort((a, c) => Math.abs(a - wy) - Math.abs(c - wy))) {
        const mine = dots.filter(d => Math.round(d.y) === row);
        for (let x = L + 30 * k; x <= R - 30 * k; x += 2) {
          const free = mine.every(d => Math.abs(d.x - x) > winW / 2 + cardW / 2 + 6 * k) && dots.every(d => Math.hypot(d.x - x, d.y - row) > 16 * k);
          if (free) tries.push({ x, row, d: Math.abs(x - wx) });
        }
        if (tries.length) break;
      }
      tries.sort((a, c) => a.d - c.d);
      const t = tries[0];
      if (!t) return null;
      return { wx, wy, x: t.x, row: t.row, lane: [...new Set(dots.filter(d => Math.round(d.y) === t.row).map(d => d.id))], k, winW, cardW, cutReach: { half: winW / 2 + cardW / 2, snap: 12 * k } };
    });
    if (!plan) { fails.push(key + 'no empty stretch found'); await ctx.close(); continue; }
    // Drag the window there and let go at once (no pause, so no hold), then
    // watch the canvas and the window every 25 ms.
    const run = (cancelAt) => page.evaluate(async ({ plan, cancelAt }) => {
      const bar = document.querySelector('.p-timebar'), r = bar.getBoundingClientRect();
      const fire = (t, x, y) => bar.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 31, pointerType: 'touch', isPrimary: true, clientX: r.left + x, clientY: r.top + y, button: 0 }));
      const frame = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));
      const tx = () => { const m = getComputedStyle(document.querySelector('.canvas')).transform.match(/matrix[(]([^)]+)[)]/); return m ? +m[1].split(',')[4] : 0; };
      const win = () => { const b = bar.querySelector('.p-tb-window').getBoundingClientRect(); return (b.left + b.right) / 2 - r.left; };
      let x = plan.wx, y = plan.wy;
      fire('pointerdown', x, y);
      // Up and down starts after 6 pt, so the finger goes that much further.
      const ty = plan.row === Math.round(plan.wy) ? plan.wy : plan.row + Math.sign(plan.row - plan.wy) * 6 * plan.k;
      const n = Math.max(4, Math.ceil(Math.abs(plan.x - x) / 6));
      const dx = (plan.x - x) / n, dy = (ty - y) / n;
      const during = [];
      for (let i = 0; i < n; i++) { x += dx; y += dy; fire('pointermove', x, y); await frame(); during.push(tx()); }
      fire('pointerup', x, y);
      const t0 = performance.now(), samples = [];
      let pressed = null;
      while (performance.now() - t0 < 1400) {
        const t = performance.now() - t0;
        if (cancelAt != null && pressed == null && t >= cancelAt) { const wx = win(); fire('pointerdown', wx, plan.row); pressed = { t: Math.round(t), tx: tx() }; }
        samples.push({ t: Math.round(t), tx: tx(), win: win() });
        await new Promise(q => setTimeout(q, 25));
      }
      if (pressed) fire('pointerup', win(), plan.row);
      const vp = document.querySelector('.viewport').getBoundingClientRect();
      const whole = plan.lane.filter(id => { const el = document.querySelector('.canvas [data-id="' + id + '"]'); if (!el) return false; const b = el.getBoundingClientRect(); return b.left >= vp.left - 1 && b.right <= vp.right + 1; });
      const wb = bar.querySelector('.p-tb-window').getBoundingClientRect();
      return { during, samples, pressed, whole, held: bar.classList.contains('held'), winRow: Math.round((wb.top + wb.bottom) / 2 - r.top) };
    }, { plan, cancelAt });
    const a = await run(null);
    // The lane change on letting go glides the canvas's y (240 ms, its x by
    // a few px); the settle is the x move after it.
    const early = a.samples.filter(q => q.t < 250), base = early.length ? early[early.length - 1].tx : a.samples[0].tx;
    const earlyMove = Math.max(...early.map(q => Math.abs(q.tx - a.samples[0].tx)));
    const later = a.samples.filter(q => q.t >= 250);
    const moved = later.filter(q => Math.abs(q.tx - base) > 2);
    const first = moved.length ? moved[0].t : null;
    const end = a.samples[a.samples.length - 1].tx;
    const last = moved.length ? later.filter(q => Math.abs(q.tx - end) > 1).map(q => q.t).pop() : null;
    const steps = new Set(later.map(q => Math.round(q.tx))).size;
    out[key + 'settle'] = { plan: { x: Math.round(plan.x), row: plan.row, winRow: a.winRow, lane: plan.lane.length, winW: Math.round(plan.winW * 10) / 10, cutReach: plan.cutReach }, earlyMove: Math.round(earlyMove), wait: first, glideEnd: last, steps, whole: a.whole, held: a.held };
    if (Math.abs(a.winRow - plan.row) > 3) fails.push(key + 'the drag should end on the planned lane: ' + JSON.stringify(out[key + 'settle']));
    if (earlyMove > 12) fails.push(key + 'nothing should move along the story during the wait: ' + JSON.stringify(out[key + 'settle']));
    if (a.held) fails.push(key + 'a quick drag should not hold the bar: ' + JSON.stringify(out[key + 'settle']));
    if (first == null) fails.push(key + 'let go over an empty stretch, the canvas should move to the lane’s titles: ' + JSON.stringify(out[key + 'settle']));
    else {
      if (first > 450) fails.push(key + 'the settle should wait about 300 ms: ' + JSON.stringify(out[key + 'settle']));
      if (last == null || last - first < 250 || last - first > 600) fails.push(key + 'the settle should glide about 400 ms: ' + JSON.stringify(out[key + 'settle']));
      if (steps < 4) fails.push(key + 'the settle should glide, not jump: ' + JSON.stringify(out[key + 'settle']));
    }
    if (!a.whole.length) fails.push(key + 'after the settle a card of that lane should be whole on screen: ' + JSON.stringify(out[key + 'settle']));
    // A new press stops it: during the wait, and during the glide.
    for (const at of [150, 450]) {
      await page.goto(URL0 + '?view=spatial&sort=chrono'); await require('./ready').appReady(page); await page.waitForTimeout(1200);
      const c = await run(at);
      // Until the new press settles into a hold: from 350 ms into it the canvas
      // zooms out (the bar's 'press'), which is the hold, not the settle.
      const after = c.samples.filter(q => q.t >= at + 60 && q.t < at + 340);
      const drift = after.length ? Math.max(...after.map(q => Math.abs(q.tx - after[0].tx))) : 0;
      out[key + 'cancel' + at] = { pressed: c.pressed, drift: Math.round(drift * 10) / 10 };
      // (The lane's own y glide may still nudge x a few px early on.)
      if (drift > 6) fails.push(key + 'a press ' + at + ' ms after letting go should stop the settle: ' + JSON.stringify(out[key + 'cancel' + at]));
    }
    fails.push(...errors.map(e => key + e));
    await ctx.close();
  }
  // A pinned character: on a short phone the card is one row (poster, kicker
  // over the title, ‹ ›, ×) with no dashes and the bar keeps its short
  // height; a tall phone keeps the full card.
  for (const [w, h] of SIZES) {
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
