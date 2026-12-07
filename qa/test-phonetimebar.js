// The phone's time bar under Connections in the lanes (Notion "Multiverse
// (Mobile) build 5/5"; library "Time bar · Phone" and "· Stretch"; App
// Screens "Connections · Lanes, Up next" and "Time bar held"). At rest: 96
// tall above the tab bar, one dot per title, the window with its year,
// Doomsday, the eras, and the docked card sitting on it. A tap moves the
// canvas there without opening anything; a dot lands its title. A drag moves
// the window on the small bar; a pause grows it to 236 with the lane names
// around the window, the canvas staying put, and no tip. Held, sideways and
// up and down move the canvas freely; let go between lanes, it settles on
// one, then the bar closes. 390 × 844 and 375 × 667, English and Portuguese.
// Short phones (under 740 tall) drop the eras row: the bar is its lanes and
// the year, and a pinned character's card folds to one row, with no dashes
// (Andre, 2026-12-07). A drag keeps the window under the finger, 1:1, with
// no glide trailing it.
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
      bar: box(bar), held: bar.classList.contains('held'), tabs: box(tabs), dock: box(dock), vp: box(vp), fs: parseFloat(getComputedStyle(document.documentElement).fontSize),
      dots: bar.querySelectorAll('.p-tb-dot').length, win: box(bar.querySelector('.p-tb-window')), year: bar.querySelector('.p-tb-year') && bar.querySelector('.p-tb-year').textContent,
      yearBox: box(bar.querySelector('.p-tb-year')), doom: !!bar.querySelector('.p-tb-doom'),
      eras: [...bar.querySelectorAll('.p-tb-era')].filter(e => getComputedStyle(e).visibility !== 'hidden').map(e => e.textContent),
      laneCount: bar.querySelectorAll('.p-tb-name').length,
      names: [...bar.querySelectorAll('.p-tb-name')].filter(e => parseFloat(getComputedStyle(e.parentElement).opacity) > 0.5).map(e => e.textContent),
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
      const vd1 = await viewOf(page);
      out[key + 'drag'] = { vd0, vd1, held: sDrag.held };
      if (sDrag.held) fails.push(key + 'a drag on the small bar should not open it');
      if (vd1.x >= vd0.x - 10) fails.push(key + 'dragging the window right should move the canvas on through the story: ' + JSON.stringify({ vd0, vd1 }));
      // A pause grows the bar around the window; the canvas stays put, no tip.
      const winBefore = sDrag.win;
      await page.waitForTimeout(1600);
      const sHeld = await state(page);
      const vh0 = await viewOf(page);
      out[key + 'held'] = { held: sHeld.held, h: sHeld.bar.h, names: sHeld.names, winBefore, winHeld: sHeld.win, vd1, vh0 };
      if (!sHeld.held || Math.abs(sHeld.bar.h - 236 * k) > 2) fails.push(key + 'a pause should grow the bar to 236: ' + JSON.stringify({ held: sHeld.held, h: sHeld.bar.h }));
      if (sHeld.names.length < 3) fails.push(key + 'the lane names should show while held: ' + JSON.stringify(sHeld.names));
      if (sHeld.tip) fails.push(key + 'phones have no tip over the window: ' + sHeld.tip);
      if (Math.abs(vh0.x - vd1.x) > 2 || Math.abs(vh0.y - vd1.y) > 2) fails.push(key + 'the canvas should stay put as the bar grows: ' + JSON.stringify({ vd1, vh0 }));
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
      // Half a lane up: the canvas glides partway toward the lane above, freely.
      const ux = hx + 40;
      const ups = []; for (let i = 1; i <= 4; i++) ups.push({ wait: 30 }, { t: 'pointermove', x: ux, y: gy - i * 4 * k });
      await finger(page, ups);
      await page.waitForTimeout(80);
      const vMid = await viewOf(page);
      out[key + 'between'] = { vh1, vMid };
      if (Math.abs(vMid.y - vh1.y) < 20) fails.push(key + 'held, moving up should glide the canvas toward the lane above: ' + JSON.stringify({ vh1, vMid }));
      // Let go between two lanes: it settles on one (a card's top at the
      // landing place), and the bar closes.
      await finger(page, [{ t: 'pointerup', x: ux, y: gy - 16 * k }]);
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
          const dir = rel() > (44 + 26 * (lanesN - 1) / 2) * k ? -1 : 1;
          const during = [], raw = [];
          let prev = null;
          for (let i = 0; i < 6; i++) {
            Y += dir * 5 * k; fire('pointermove', X, Y); await frame();
            const now = rel(); raw.push(Math.round(now * 10) / 10); if (prev !== null) during.push(Math.round((now - prev) * 10) / 10);
            prev = now;
          }
          const growing = bar.getBoundingClientRect().height < 236 * k - 1;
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
          const vdir = rel() > (44 + 26 * (lanesN - 1) / 2) * k ? -1 : 1;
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
