// Story eras (Notion "Story eras: build the approved design", 2026-12-12; the
// Figma board "✅ Story eras · approved"): the story's seven eras in Story
// order's lists, the Sagas over Release date's phases, the eras on the desktop
// Multiverse (spans, names, turning points and their (i) card), both time
// bars' readouts, Up next's era, and Filters' Phase and Era menus.
const QA_PORT = +process.env.PORT || 8187; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
const ERAS_EN = ['First heroes', 'Assembled', 'Divided', 'The Blip', 'After Endgame', 'The Multiverse', 'After Secret Wars'];
const prefs = (sort, view) => "localStorage.setItem('mcu.prefs.v1', JSON.stringify({ version: 1, viewMode: 'list', desktopView: '" + view + "', sort: '" + sort + "', sortDir: 'asc' }));";
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}; globalThis.__o = out;
  const errors = [];
  const expect = (ok, msg) => { if (!ok) errors.push(msg); };

  // ---- Data: every title has an era, in story order, and the boundaries
  // are the approved ones (The Blip is Endgame alone; Loki opens The Multiverse).
  {
    const { ctx, page, errors: pe } = await ctxPage(browser, DESKTOP, prefs('chrono', 'list'));
    await go(page);
    out.data = await page.evaluate(() => {
      const E = window.MCU_storyEras;
      const ts = window.TITLES.slice().sort((a, b) => a.chronOrder - b.chronOrder);
      const eras = ts.map(t => E.eraOfTitle(t));
      const by = (id) => E.eraOfTitle(window.TITLES.find(t => t.id === id));
      return { rising: eras.every((e, i) => i === 0 || e >= eras[i - 1]), blip: ts.filter(t => E.eraOfTitle(t) === 3).map(t => t.id), loki: by('loki-s1'), falcon: by('falcon-winter'), xmen: by('x-men'), secretWars: by('secret-wars'), years: E.eras.map((_, i) => E.years(i)) };
    });
    expect(out.data.rising, 'eras only rise along story order');
    expect(out.data.blip.join() === 'endgame', 'The Blip holds Avengers: Endgame alone: ' + out.data.blip.join());
    expect(out.data.loki === 5 && out.data.falcon === 4, 'Loki season 1 opens The Multiverse, after The Falcon and the Winter Soldier: ' + out.data.loki + ', ' + out.data.falcon);
    expect(out.data.secretWars === 5 && out.data.xmen === 6, 'After Secret Wars starts after Secret Wars: ' + out.data.secretWars + ', ' + out.data.xmen);
    expect(out.data.years.join('|') === 'Before 2012|2012–2015|2016–2018|2018–2023|2023–2024|2024 on|', 'era years: ' + out.data.years.join('|'));
    // The desktop list in Story order: one heading per era, years beneath.
    out.list = await page.evaluate(() => [...document.querySelectorAll('.dl-group')].map(g => ({ name: (g.querySelector('.dl-group-label') || {}).textContent, years: (g.querySelector('.dl-group-years') || {}).textContent || null })));
    expect(out.list.map(g => g.name).join('|') === ERAS_EN.join('|'), 'Story order is grouped by era: ' + out.list.map(g => g.name).join('|'));
    expect(out.list.every((g, i) => !!g.years === (i < out.list.length - 1)), 'every era heading but After Secret Wars has its years');
    expect(!pe.length, 'console errors (list): ' + pe.join(' | '));
    await ctx.close();
  }

  // ---- Release date: a Saga row over its phases.
  {
    const { ctx, page, errors: pe } = await ctxPage(browser, DESKTOP, prefs('release', 'list'));
    await go(page);
    out.sagas = await page.evaluate(() => [...document.querySelectorAll('.dl-saga-name')].map(e => e.textContent));
    expect(out.sagas.join('|') === 'The Infinity Saga|The Multiverse Saga|After Secret Wars', 'Release date has the three Saga rows: ' + out.sagas.join('|'));
    // Filters: the Phase menu, grouped by Saga, and the Era menu.
    await page.click('.filters-pill:not(.g-btn)'); await page.waitForTimeout(300);
    await page.locator('.filters-pop .f-era-menu').click(); await page.waitForTimeout(300);
    out.eraItems = await page.locator('.f-era-list [data-era]').count();
    await page.locator('.f-era-list [data-era="3"]').click(); await page.waitForTimeout(500);
    out.blipFilter = await page.evaluate(() => ({ match: (document.querySelector('.filters-pop .f-match') || {}).textContent, url: location.search, trigger: (document.querySelector('.f-era-menu') || {}).textContent }));
    expect(out.eraItems === 8, 'the Era menu lists Any era and the seven eras: ' + out.eraItems);
    expect(/^1 of /.test(out.blipFilter.match || '') && /phase=e3/.test(out.blipFilter.url) && /The Blip/.test(out.blipFilter.trigger || ''), 'picking The Blip leaves one title, in the address: ' + JSON.stringify(out.blipFilter));
    await page.locator('.filters-pop .f-phase-menu').click(); await page.waitForTimeout(300);
    out.phaseMenu = await page.evaluate(() => ({ groups: [...document.querySelectorAll('.f-phase-list [role="group"]')].map(g => g.textContent.slice(0, 20)), items: document.querySelectorAll('.f-phase-list [data-phase]').length }));
    expect(out.phaseMenu.items === 8, 'the Phase menu lists Any phase and Phases 1–7: ' + out.phaseMenu.items);
    await page.locator('.f-phase-list [data-phase="3"]').click(); await page.waitForTimeout(300);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    out.both = await page.evaluate(() => ({ match: (document.querySelector('.filters-pop .f-match') || {}).textContent, url: location.search }));
    // A phase and an era combine: Phase 3 in The Blip is Endgame alone.
    expect(/^1 of /.test(out.both.match || '') && /phase=3%2Ce3|phase=3,e3/.test(out.both.url), 'Phase 3 and The Blip together match Endgame: ' + JSON.stringify(out.both));
    expect(!pe.length, 'console errors (release): ' + pe.join(' | '));
    await ctx.close();
  }

  // ---- The desktop Multiverse: era names pinned, turning points with their
  // card, the time bar's readout and its era names.
  {
    const { ctx, page, errors: pe } = await ctxPage(browser, DESKTOP, prefs('chrono', 'spatial'));
    await go(page);
    await page.locator('.time-dot[data-title="endgame"]').click(); await page.waitForTimeout(1400);
    out.canvas = await page.evaluate(() => ({
      names: [...document.querySelectorAll('.era-name')].map(e => e.textContent),
      turns: [...document.querySelectorAll('.era-turn')].map(e => e.textContent),
      readout: (document.querySelector('.time-year') || {}).textContent,
      barNames: [...document.querySelectorAll('.time-era-name')].filter(e => getComputedStyle(e).visibility !== 'hidden').map(e => e.textContent),
      ticks: document.querySelectorAll('.time-era-tick').length,
      upNext: (document.querySelector('.pgh-label') || {}).textContent || null,
    }));
    expect(out.canvas.names.some(n => /^The Blip/.test(n)), 'The Blip is named over its span: ' + out.canvas.names.join(' | '));
    expect(out.canvas.turns.includes('The Snap · 2018') && out.canvas.turns.includes('The return · 2023'), 'The Snap and The return mark The Blip: ' + out.canvas.turns.join(' | '));
    expect(/ · The Blip$/.test(out.canvas.readout || ''), 'the readout names the era: ' + out.canvas.readout);
    expect(out.canvas.ticks === 6 && !out.canvas.barNames.includes('The Blip') && out.canvas.barNames.includes('Divided'), 'the bar ticks each boundary and names only the eras that fit: ' + JSON.stringify(out.canvas));
    await page.hover('.era-turn[data-turn="3"] .era-turn-info'); await page.waitForTimeout(700);
    out.card = await page.evaluate(() => ({ text: (document.querySelector('.turn-card') || {}).textContent || null }));
    expect(/The Snap · 2018/.test(out.card.text || '') && /Avengers: Infinity War/.test(out.card.text || ''), 'The Snap\\'s (i) opens its card: ' + out.card.text);
    // Zoomed out to the floor around The Blip (Notion "The Multiverse at
    // bird's-eye: era names, turning points and lane names collide"): an era
    // name too long for its span takes a shorter form or hides, never a
    // clipped stub; turning points never sit side by side or on a card; no
    // lane name shows under a shown era name.
    await page.mouse.move(700, 120);
    for (let i = 0; i < 40; i++) {
      const b = page.locator('.zoom-btn[aria-label="Zoom out"]').first();
      if (await b.isDisabled()) break;
      await b.click(); await page.waitForTimeout(40);
    }
    await page.waitForTimeout(1200);
    out.far = await page.evaluate(() => {
      const R = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
      const hit = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
      const shownNames = [], clipped = [];
      document.querySelectorAll('.era-name-box').forEach((box) => {
        const f = box.querySelector('[data-era-form][data-fit]'); if (!f) return;
        shownNames.push({ text: f.textContent, r: R(f) });
        if (R(f)[2] > R(box)[2] + 1) clipped.push(f.textContent);
      });
      const pills = [...document.querySelectorAll('.era-turn')].filter((e) => !e.dataset.hidden).map((e) => ({ text: e.textContent, r: R(e) }));
      const cards = [...document.querySelectorAll('.canvas .card')].map(R).filter((b) => b[2] > b[0]);
      const lanes = [...document.querySelectorAll('.canvas .lane-label')].filter((e) => !e.dataset.underEra).map((e) => ({ lane: e.dataset.lane, r: R(e) }));
      const side = [];
      pills.forEach((p, i) => pills.slice(i + 1).forEach((q) => { if (Math.min(p.r[2], q.r[2]) > Math.max(p.r[0], q.r[0])) side.push(p.text + ' / ' + q.text); }));
      return {
        scale: document.querySelector('.canvas').style.transform,
        names: shownNames.map((n) => n.text), clipped, side,
        onCards: pills.filter((p) => cards.some((c) => hit(c, p.r))).map((p) => p.text),
        underNames: lanes.filter((l) => shownNames.some((n) => hit(n.r, l.r))).map((l) => l.lane),
        blip: [...document.querySelectorAll('.era-name')].some((e) => /^The Blip/.test(e.textContent)),
      };
    });
    expect(/scale\\(0\\.15\\)/.test(out.far.scale) && out.far.blip, 'zoomed out to the floor, The Blip on screen: ' + JSON.stringify(out.far));
    expect(!out.far.clipped.length && !out.far.names.some((n) => /^The Blip/.test(n)), 'no era name is clipped (The Blip hides at the floor): ' + JSON.stringify(out.far));
    expect(!out.far.side.length && !out.far.onCards.length, 'turning points never sit side by side or on a card: ' + JSON.stringify(out.far));
    expect(!out.far.underNames.length, 'no lane name shows under an era name: ' + JSON.stringify(out.far));
    expect(!pe.length, 'console errors (canvas): ' + pe.join(' | '));
    await ctx.close();
  }

  // ---- Phones, in Portuguese: the time bar's readout names the era.
  {
    const { ctx, page, errors: pe } = await ctxPage(browser, MOBILE, prefs('chrono', 'spatial') + "localStorage.setItem('mcu.lang.v1', 'pt-BR');");
    await go(page);
    await page.goto(URL + '?view=spatial&sort=chrono'); await settle(page); await page.waitForTimeout(800);
    out.phone = await page.evaluate(() => ({ readout: (document.querySelector('.p-tb-year') || {}).textContent || null }));
    expect(/ · (Primeiros heróis|Reunidos|Divididos|O Blip|Depois de Ultimato|O Multiverso|Depois de Guerras Secretas)$/.test(out.phone.readout || ''), 'the phone readout names the era in Portuguese: ' + out.phone.readout);
    expect(!pe.length, 'console errors (phone): ' + pe.join(' | '));
    await ctx.close();
  }

  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message.split('\\n')[0]); console.log(JSON.stringify(globalThis.__o, null, 1)); process.exit(1); });
`);
