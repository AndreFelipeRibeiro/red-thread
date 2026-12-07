// Phone Connections in Story order lays the titles out in the lanes (Notion
// "Multiverse (Mobile) build 4/5"; App Screens "Connections · Lanes"): one
// lane per reality, named with its count; a lane's track runs from its first
// title to its last (Earth-828, one title, has none), the Sacred Timeline at
// 30% and the others at 55%; connection lines 1.25 on screen (the quiet gray
// ones, build 5/5); a direct pan
// moves both ways and never snaps; the count pill and visit marks stay.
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
        return { labels, tracks, shown, pill: !!pill, marks: document.querySelectorAll('.visit-mark').length, bands: document.querySelectorAll('.band-label').length };
      });
      out[key] = m;
      const name = NAME[lang];
      if (m.labels.length < 3) fails.push(key + 'expected the lanes, found ' + m.labels.length + ' lane names');
      const main = m.labels.find(l => l.lane === '616');
      if (!main || !/^\\d+\\s/.test(main.count)) fails.push(key + 'the Sacred Timeline should be named with its count: ' + JSON.stringify(main));
      if (m.bands) fails.push(key + 'the era rows are still drawn (' + m.bands + ' band labels)');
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
  out.errors = fails;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
  if (fails.length) { console.error('FAIL', fails.join('\\n')); process.exit(1); }
})().catch(e => { console.error('FAIL', e.message.split('\\n')[0]); process.exit(1); });
`);
