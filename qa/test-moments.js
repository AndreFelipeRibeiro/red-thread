// Turning points in Details (Notion "Turning points in Details · Build: the
// moments list and the hover preview"; the Figma board "✅ Turning points in
// Details · approved", A with the hover preview, 2026-12-14): right after
// the synopsis, each title's turning points and its Nexus event, one list in
// story-year order, one button per row; the clip's still in a 64 × 36 tile
// (a muted tile with the dot or the glyph where there's no clip); on desktop
// a hover or keyboard focus underlines the name and plays the muted 128 × 72
// loop, asked for on the first hover only, and leaving shows the still; no
// loop on phones or under Reduce motion; a click takes search's trip to the
// moment and closes Details (the sheet on phones); the phone's 112.5%;
// English and Portuguese.
//
// The loop's playback isn't asserted (a Chromium build may have no H.264):
// the check fires the video's own "playing" event.
const QA_PORT = +process.env.PORT || 8484; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
const prefs = "localStorage.setItem('mcu.prefs.v1', JSON.stringify({ version: 1, viewMode: 'spatial', desktopView: 'spatial', sort: 'chrono', sortDir: 'asc' }));";
const PT = "localStorage.setItem('mcu.lang.v1', 'pt-BR');";
async function loopPage(browser, opts, init) {
  const r = await ctxPage(browser, opts, init);
  r.loops = [];
  r.page.on('request', q => { if (/-loop[-.][^/]*\\.mp4(\\?|$)|-loop\\.mp4/.test(q.url())) r.loops.push(q.url().replace(/^.*\\//, '')); });
  return r;
}
const rows = (page, scope) => page.evaluate((scope) => [...document.querySelectorAll(scope + ' .td-moment')].map(b => b.dataset.moment + ':' + b.textContent).join(' / '), scope);
const row = (page, scope, key) => page.evaluate(({ scope, key }) => {
  const b = document.querySelector(scope + ' .td-moment[data-moment="' + key + '"]');
  if (!b) return null;
  const r = b.getBoundingClientRect(), tile = b.querySelector('.td-moment-tile'), t = tile.getBoundingClientRect(), img = tile.querySelector('img'), v = tile.querySelector('video');
  return { tag: b.tagName, w: Math.round(r.width), h: Math.round(r.height), tile: Math.round(t.width) + 'x' + Math.round(t.height), radius: getComputedStyle(tile).borderTopLeftRadius,
    still: !!img && /\\.jpg$/.test(img.getAttribute('src')), dot: !!tile.querySelector('.rounded-full'), glyph: !!tile.querySelector('.nexus-glyph'),
    deco: getComputedStyle(b.querySelector('.td-moment-name')).textDecorationLine, name: getComputedStyle(b.querySelector('.td-moment-name')).fontSize,
    video: v && { loop: /-loop[-.]/.test(v.getAttribute('src')), muted: v.muted, looping: v.loop, inline: v.playsInline, preload: v.getAttribute('preload'), paused: v.paused, shown: getComputedStyle(v).opacity } };
}, { scope, key });

(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}; globalThis.__o = out;
  const errors = [];
  const expect = (ok, msg) => { if (!ok) errors.push(msg); };
  const D = '.drawer.open';

  // ---- Desktop, English: every title with a row, the row, the hover loop, the trip.
  {
    const { ctx, page, errors: pe, loops } = await loopPage(browser, DESKTOP, prefs);
    const want = {
      avengers: 't1:The Battle of New YorkTurning point · 2012',
      'civil-war': 't2:The Sokovia AccordsTurning point · 2016',
      'infinity-war': 't3:The SnapTurning point · 2018',
      endgame: 'nendgame:The 2012 Loki escapesNexus event · 2012 · leads to Loki / t3:The SnapTurning point · 2018 / t4:The returnTurning point · 2023',
      'loki-s1': 't5:The multiverse opensTurning point · Nexus event · 2024',
      'secret-wars': 't6:Secret WarsTurning point · 2027',
      'loki-s2': '', 'iron-man': '', 'what-if-s2': '',
    };
    out.rows = {};
    for (const id of Object.keys(want)) {
      await page.goto(URL + '?title=' + id); await settle(page); await page.waitForTimeout(500);
      out.rows[id] = await rows(page, D);
      expect(out.rows[id] === want[id], id + '\\'s moments: ' + out.rows[id]);
    }
    out.note = await page.evaluate(() => !!document.querySelector('.drawer.open .td-nexus[data-nexus="whatif"]'));
    expect(out.note, 'What If…? season 2 keeps its lane note');
    out.tiles = {};
    for (const [id, key] of [['loki-s1', 't5'], ['secret-wars', 't6']]) {
      await page.goto(URL + '?title=' + id); await settle(page); await page.waitForTimeout(500);
      out.tiles[key] = await row(page, D, key);
    }
    expect(out.tiles.t5 && !out.tiles.t5.still && out.tiles.t5.glyph, 'no clip: The multiverse opens shows the Nexus glyph: ' + JSON.stringify(out.tiles.t5));
    expect(out.tiles.t6 && !out.tiles.t6.still && out.tiles.t6.dot && !out.tiles.t6.glyph, 'no clip: Secret Wars shows the dot: ' + JSON.stringify(out.tiles.t6));

    await page.goto(URL + '?title=endgame'); await settle(page); await page.waitForTimeout(600);
    out.place = await page.evaluate(() => { const s = document.querySelector('.drawer.open .td-synopsis'), m = document.querySelector('.drawer.open .td-moments'), w = document.querySelector('.drawer.open .td-moments ~ *'); return !!(s && m && (s.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING)) && !!w; });
    expect(out.place, 'the list comes right after the synopsis, before the slots');
    out.rest = await row(page, D, 't3');
    expect(out.rest && out.rest.tag === 'BUTTON' && out.rest.h === 48 && out.rest.tile === '64x36' && out.rest.radius === '4px' && out.rest.still && !out.rest.video && out.rest.deco === 'none',
      'a row at rest: one button, 48 tall, the still in a 64 × 36 tile with radius 4, no video: ' + JSON.stringify(out.rest));
    expect(loops.length === 0, 'no loop loads with Details: ' + loops.join());
    // Hover: the loop, muted, asked for now; the name underlined.
    await page.locator(D + ' .td-moment[data-moment="t3"]').scrollIntoViewIfNeeded();
    await page.hover(D + ' .td-moment[data-moment="t3"]'); await page.waitForTimeout(500);
    await page.evaluate(() => document.querySelector('.drawer.open .td-moment[data-moment="t3"] video').dispatchEvent(new Event('playing')));
    await page.waitForTimeout(200);
    out.hover = await row(page, D, 't3');
    out.loopsHover = loops.slice();
    expect(out.hover && out.hover.video && out.hover.video.loop && out.hover.video.muted && out.hover.video.looping && out.hover.video.inline && out.hover.video.preload === 'none' && out.hover.video.shown === '1' && out.hover.deco === 'underline',
      'hover plays the muted loop and underlines the name: ' + JSON.stringify(out.hover));
    expect(out.loopsHover.length === 1 && /^the-snap-loop/.test(out.loopsHover[0]), 'the hover asks for its loop only: ' + out.loopsHover.join());
    // Leaving: the still again.
    await page.mouse.move(5, 450); await page.waitForTimeout(400);
    out.left = await row(page, D, 't3');
    expect(out.left && out.left.video && out.left.video.paused && out.left.video.shown === '0' && out.left.deco === 'none', 'leaving shows the still: ' + JSON.stringify(out.left));
    // Keyboard focus does the same.
    await page.focus(D + ' .td-moment[data-moment="t3"]'); await page.keyboard.press('Tab'); await page.waitForTimeout(400);
    out.focus = await row(page, D, 't4');
    expect(out.focus && out.focus.video && out.focus.deco === 'underline', 'keyboard focus plays the loop and underlines: ' + JSON.stringify(out.focus));
    // The click: search's trip, Details closed, the card at its marker.
    await page.keyboard.press('Enter'); await page.waitForTimeout(2400);
    out.trip = await page.evaluate(() => ({ drawer: !!document.querySelector('.drawer.open'), pop: (document.querySelector('.turn-pop') || {}).textContent || '' }));
    expect(!out.trip.drawer && /The return · 2023/.test(out.trip.pop), 'the row takes the trip: Details closes, The return\\'s card opens: ' + JSON.stringify(out.trip).slice(0, 200));
    expect(!pe.length, 'console errors (desktop): ' + pe.join(' | '));
    await ctx.close();
  }

  // ---- Reduce motion: the still stays.
  {
    const { ctx, page, errors: pe, loops } = await loopPage(browser, { ...DESKTOP, reducedMotion: 'reduce' }, prefs);
    await page.goto(URL + '?title=endgame'); await settle(page); await page.waitForTimeout(600);
    await page.locator(D + ' .td-moment[data-moment="t3"]').scrollIntoViewIfNeeded();
    await page.hover(D + ' .td-moment[data-moment="t3"]'); await page.waitForTimeout(500);
    out.reduced = await row(page, D, 't3');
    expect(out.reduced && out.reduced.still && !out.reduced.video && !loops.length, 'Reduce motion keeps the still: ' + JSON.stringify(out.reduced));
    expect(!pe.length, 'console errors (reduce motion): ' + pe.join(' | '));
    await ctx.close();
  }

  // ---- Desktop, Portuguese.
  {
    const { ctx, page, errors: pe } = await loopPage(browser, DESKTOP, prefs + PT);
    await page.goto(URL + 'pt/titulos/vingadores-ultimato'); await settle(page); await page.waitForTimeout(600);
    out.pt = await rows(page, D);
    expect(out.pt === 'nendgame:O Loki de 2012 escapaEvento Nexus · 2012 · leva a Loki / t3:O EstaloPonto de virada · 2018 / t4:O retornoPonto de virada · 2023', 'Portuguese: ' + out.pt);
    expect(!pe.length, 'console errors (pt): ' + pe.join(' | '));
    await ctx.close();
  }

  // ---- Phone, 375: the sheet, 112.5%, no loop, the tap's trip.
  {
    const { ctx, page, errors: pe, loops } = await loopPage(browser, { ...MOBILE, viewport: { width: 375, height: 812 } }, prefs);
    await page.goto(URL + 'titles?sort=chrono'); await settle(page); await page.waitForTimeout(700);
    await page.locator('.m-lrow:has(.poster-nexus[data-nexus="endgame"]) .m-lrow-open').click(); await page.waitForTimeout(900);
    out.phoneRows = await rows(page, '.m-sheet');
    expect(/^nendgame:The 2012 Loki escapes.* \\/ t3:The Snap.* \\/ t4:The return/.test(out.phoneRows), 'the sheet lists Endgame\\'s moments: ' + out.phoneRows);
    out.phone = await row(page, '.m-sheet', 't3');
    expect(out.phone && out.phone.tile === '72x41' && out.phone.name === '14.625px' && out.phone.h >= 44, 'the phone row at 112.5%, at least 44 tall: ' + JSON.stringify(out.phone));
    out.phoneWrap = await page.evaluate(() => { const b = document.querySelector('.m-sheet .td-moment[data-moment="nendgame"] .td-moment-meta'); const m = b.firstElementChild.getBoundingClientRect(), t = b.lastElementChild.getBoundingClientRect(); return Math.round(Math.abs((m.top + m.bottom) / 2 - (t.top + parseFloat(getComputedStyle(b).lineHeight) / 2))); });
    expect(out.phoneWrap <= 2, 'a wrapped meta keeps its mark on the first line: ' + out.phoneWrap);
    await page.locator('.m-sheet .td-moment[data-moment="t3"]').scrollIntoViewIfNeeded();
    await page.locator('.m-sheet .td-moment[data-moment="t3"]').tap(); await page.waitForTimeout(2600);
    out.phoneTrip = await page.evaluate(() => ({ sheet: !!document.querySelector('.m-sheet .td-moments'), card: (document.querySelector('.turn-tap-card') || {}).textContent || '' }));
    expect(!out.phoneTrip.sheet && /The Snap · 2018/.test(out.phoneTrip.card), 'the tap closes the sheet and opens The Snap\\'s card: ' + JSON.stringify(out.phoneTrip).slice(0, 200));
    expect(!loops.length, 'no loop on phones: ' + loops.join());
    expect(!pe.length, 'console errors (phone): ' + pe.join(' | '));
    await ctx.close();
  }

  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
  if (errors.length) { console.error('FAIL ' + errors.length + ' check(s)'); process.exit(1); }
})().catch(e => { console.error('FAIL', e.message.split('\\n')[0]); console.log(JSON.stringify(globalThis.__o, null, 1)); process.exit(1); });
`);
