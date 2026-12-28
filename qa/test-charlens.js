// Character lens on desktop (Notion "Character lens on desktop: the panel
// holds the character, the canvas only their titles", ✅ 22, approved
// 2026-12-07; build ticket "Character lens on desktop (build)"). 1440 × 900:
// - Arriving at a character pins them and opens their Character panel in the
//   drawer, as a guide opens its panel: a search pick, a cast row, a
//   /characters link. The trail no longer opens on desktop.
// - The card has no ⋯ and no Show all titles; the pin always narrows.
// - × on the panel closes it and keeps the pin; the card's name or photo
//   opens it again; × on the card unpins and closes the panel.
// - The panel has Share under About, as on phones.
// - The Watchlist lens follows the view: in the Multiverse the lanes stay,
//   each with only its Watchlist titles, the empty ones folded; in Release
//   order one row with a phase label (no count) where each phase starts.
// English, then the panel's Share and the card in Portuguese.
const QA_PORT = +process.env.PORT || 8477; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
const { settled } = require('./ready');
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}, fails = [];
  const URL0 = 'http://127.0.0.1:' + QA_PORT + '/';
  const DESK = { viewport: { width: 1440, height: 900 } };
  const NOWELCOME = "try { localStorage.setItem('mcu.welcome.v1', 'test'); localStorage.setItem('mcu.welcomeSeen', '1'); } catch (e) {}";
  const still = (page) => settled(page, ['.canvas', '.drawer.open'], { quiet: 300 });
  // The pin, the card and the drawer as they stand.
  const state = (page) => page.evaluate(() => {
    const card = document.querySelector('.char-card');
    const panel = document.querySelector('.drawer.open .c-panel');
    return {
      path: location.pathname,
      card: !!card, more: !!document.querySelector('.char-card .cb-more'), mode: !!document.querySelector('.cb-mode'),
      kicker: card ? (card.querySelector('.cb-who b') || {}).textContent || null : null,
      panel: panel ? (panel.querySelector(':is(h1, h2)') || {}).textContent || null : null,
      share: panel ? !!panel.querySelector('.c-share') : false,
      trail: !!document.querySelector('.drawer.open .ex-trail'),
      dimmed: document.querySelectorAll('.card.dim, .card.is-dim').length,
    };
  });
  const expect = (key, ok, msg) => { if (!ok) fails.push(key + msg); };

  // --- Arrival paths ---
  {
    const { ctx, page, errors } = await ctxPage(browser, DESK, SEED + NOWELCOME);
    // A search pick.
    await page.goto(URL0 + '?sort=chrono'); await require('./ready').appReady(page); await still(page);
    const box = page.locator('.search-wrap input');
    await box.click(); await box.type('thor'); await page.waitForTimeout(400);
    await page.locator('.ss-item', { hasText: 'Hemsworth' }).first().click(); await page.waitForTimeout(900); await still(page);
    let s = out.search = await state(page);
    expect('search: ', s.card && s.kicker === 'Thor', 'no Thor card after the pick ' + JSON.stringify(s));
    expect('search: ', s.panel === 'Thor', 'the Character panel did not open ' + JSON.stringify(s));
    expect('search: ', !s.more && !s.mode, 'the card still has ⋯ or Show all titles');
    expect('search: ', s.share, 'no Share in the desktop panel');
    expect('search: ', !s.trail, 'the trail opened');
    expect('search: ', s.dimmed === 0, s.dimmed + ' cards dimmed under the pin');

    // × on the panel keeps the pin.
    await page.locator('.drawer.open .drawer-close').first().click(); await page.waitForTimeout(500);
    s = out.panelClosed = await state(page);
    expect('panel ×: ', s.card && !s.panel, 'expected the card and no panel ' + JSON.stringify(s));
    // The card's name opens it again; the photo too.
    await page.locator('.char-card .cb-who').click(); await page.waitForTimeout(500);
    s = out.byName = await state(page);
    expect('card name: ', s.panel === 'Thor', 'the name did not open the panel ' + JSON.stringify(s));
    await page.locator('.drawer.open .drawer-close').first().click(); await page.waitForTimeout(400);
    await page.locator('.char-card .cc-badge').click(); await page.waitForTimeout(500);
    s = out.byPhoto = await state(page);
    expect('card photo: ', s.panel === 'Thor' && !s.trail, 'the photo did not open the panel ' + JSON.stringify(s));
    // × on the card unpins and closes the panel.
    await page.locator('.char-card .cb-close').click(); await page.waitForTimeout(600);
    s = out.unpinned = await state(page);
    expect('card ×: ', !s.card && !s.panel, 'expected no card and no panel ' + JSON.stringify(s));

    // A cast row in a title's details.
    await page.goto(URL0 + 'titles/avengers?sort=chrono'); await require('./ready').appReady(page); await still(page);
    await page.locator('.drawer.open [data-char="thor"]').first().click(); await page.waitForTimeout(900); await still(page);
    s = out.cast = await state(page);
    expect('cast row: ', s.card && s.panel === 'Thor' && !s.trail, 'expected the card and the panel ' + JSON.stringify(s));

    // A /characters link.
    await page.goto(URL0 + 'characters/thor'); await require('./ready').appReady(page); await still(page);
    s = out.link = await state(page);
    expect('link: ', s.card && s.panel === 'Thor', 'expected the card and the panel ' + JSON.stringify(s));
    fails.push(...errors.map(e => 'arrival: ' + e));
    await ctx.close();
  }

  // --- The Watchlist lens follows the view ---
  {
    const { ctx, page, errors } = await ctxPage(browser, DESK, SEED + NOWELCOME);
    const watchBtn = () => page.getByRole('button', { name: /^Watchlist: / }).first();
    const shown = () => page.evaluate(() => {
      const scale = +(((document.querySelector('.canvas').style.transform || '').match(/scale\\(([\\d.]+)\\)/) || [])[1] || 1);
      const cards = [...document.querySelectorAll('.card[data-id]')].filter(c => !c.classList.contains('ring-hidden') && getComputedStyle(c).opacity !== '0')
        .map(c => { const r = c.getBoundingClientRect(); const t = window.TITLES.find(x => x.id === c.dataset.id); return { id: c.dataset.id, y: Math.round(r.top / scale), lane: t.reality || '616', phase: t.phase }; });
      return {
        cards, ids: cards.map(c => c.id).sort(),
        lanes: [...document.querySelectorAll('.lane-label')].filter(l => l.getClientRects().length).map(l => l.dataset.lane),
        bands: [...document.querySelectorAll('.band-label')].filter(l => l.getClientRects().length).map(l => l.textContent.trim()),
      };
    });
    const WATCH = ['agatha', 'loki-s1', 'shang-chi', 'thunderbolts'];
    // The Multiverse.
    await page.goto(URL0 + '?sort=chrono'); await require('./ready').appReady(page); await still(page);
    await watchBtn().click(); await page.waitForTimeout(1200); await still(page);
    let m = out.lensLanes = await shown(page);
    const wantLanes = [...new Set(m.cards.map(c => c.lane))].sort();
    expect('lens, lanes: ', m.ids.join() === WATCH.join(), 'shows ' + m.ids.join());
    expect('lens, lanes: ', m.lanes.slice().sort().join() === wantLanes.join(), 'lanes ' + m.lanes.join() + ', expected ' + wantLanes.join());
    const laneYs = {}; m.cards.forEach(c => { (laneYs[c.lane] = laneYs[c.lane] || new Set()).add(c.y); });
    expect('lens, lanes: ', Object.values(laneYs).every(s => s.size === 1) && new Set(Object.values(laneYs).map(s => [...s][0])).size === wantLanes.length,
      'each lane is not its own row ' + JSON.stringify(m.cards));
    await watchBtn().click(); await page.waitForTimeout(800);
    // Release order.
    await page.goto(URL0 + '?sort=release'); await require('./ready').appReady(page); await still(page);
    await watchBtn().click(); await page.waitForTimeout(1200); await still(page);
    m = out.lensRelease = await shown(page);
    const phases = [...new Set(m.cards.map(c => c.phase))].sort();
    expect('lens, release: ', m.ids.join() === WATCH.join(), 'shows ' + m.ids.join());
    expect('lens, release: ', new Set(m.cards.map(c => c.y)).size === 1, 'not one row ' + JSON.stringify(m.cards));
    expect('lens, release: ', m.bands.join() === phases.map(p => 'Phase ' + p).join(), 'phase labels ' + JSON.stringify(m.bands) + ', expected ' + phases.join());
    fails.push(...errors.map(e => 'lens: ' + e));
    await ctx.close();
  }

  // --- Portuguese: the panel's Share and the card ---
  {
    const { ctx, page, errors } = await ctxPage(browser, DESK, SEED + NOWELCOME + "localStorage.setItem('mcu.lang.v1','pt-BR');");
    await page.goto(URL0 + 'characters/thor'); await require('./ready').appReady(page); await still(page);
    const s = out.pt = await state(page);
    expect('pt-BR: ', s.card && s.panel && s.share && !s.more, 'expected the card without ⋯ and the panel with Share ' + JSON.stringify(s));
    fails.push(...errors.map(e => 'pt-BR: ' + e));
    await ctx.close();
  }

  out.errors = fails;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
  if (fails.length) { console.error('FAIL', fails.join('\\n')); process.exit(1); }
})().catch(e => { console.error('FAIL', e.message.split('\\n')[0]); process.exit(1); });
`);
