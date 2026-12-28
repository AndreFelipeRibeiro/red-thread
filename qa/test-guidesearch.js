// Search inside a guide or the ring (Notion "Search inside a guide or the
// ring: picking a result leaves for the full view, with a way back to the
// guide", Batch 9; Andre, 2026-12-07: "if someone searches inside a guide the
// guide closes and you search back on the 'all' view. That maybe should also
// apply to the circular view"). The rule: search always looks across all 72
// titles; picking a result replaces what you were looking at.
// - Typing in a guide or over a ring shows the suggestions and leaves the
//   canvas alone: the same cards, none dimmed. Clearing without a pick
//   leaves you where you were.
// - Picking a result, or Enter, inside a guide closes the guide and lands on
//   the pick in the full view: a title selected (a stop of the same guide
//   too), a character pinned. The status toast says "Left <guide>" with
//   "Back to the guide", which reopens the guide at the stop you were on.
// - With a title's ring open, a pick selects the new title; no toast.
// - Safety net: no line is drawn to a card that isn't shown.
// - The typed search stays after a pick (Notion "Picking a title from search
//   suggestions keeps the typed search"), now over the full view, and never
//   narrows a guide.
// Desktop 1440 and a 390 phone in English; the toast's words in Portuguese.
const QA_PORT = +process.env.PORT || 8481; // regress/quick give each check its own port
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
  const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
  const NOWELCOME = "try { localStorage.setItem('mcu.welcome.v1', 'test'); localStorage.setItem('mcu.welcomeSeen', '1'); } catch (e) {}";
  const PT = "localStorage.setItem('mcu.lang.v1','pt-BR');";
  const still = (page) => settled(page, ['.canvas', '.drawer.open', '.m-sheet'], { quiet: 300 });
  const expect = (key, ok, msg) => { if (!ok) fails.push(key + msg); };
  const GUIDE = 'before-doomsday';

  // The canvas, the guide, the toast and the address as they stand.
  const state = (page) => page.evaluate((GUIDE) => {
    const I = window.MCU_I18N, tr = I.tr;
    const vp = document.querySelector('.viewport');
    const box = vp ? vp.getBoundingClientRect() : { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    const shownEl = (el) => {
      if (!el || el.classList.contains('ring-hidden')) return false;
      // On a phone the selected card steps back under its details sheet
      // (spatial-card.tsx); it is still the card the sheet is for.
      if (el.classList.contains('selected')) return true;
      const r = el.getBoundingClientRect();
      return r.width > 0 && +getComputedStyle(el).opacity > 0.05;
    };
    const cards = [...document.querySelectorAll('.canvas [data-id]')];
    const shown = cards.filter(shownEl);
    const shownSet = new Set(shown.map(c => c.dataset.id));
    const dimmed = shown.filter(c => c.classList.contains('dimmed')).map(c => c.dataset.id);
    // Every visible line ends at two shown cards.
    const orphanLines = [...document.querySelectorAll('.viewport path[data-a]')]
      .filter(p => !p.dataset.hit && +getComputedStyle(p).opacity > 0.05 && p.getAttribute('d'))
      .filter(p => !shownSet.has(p.dataset.a) || !shownSet.has(p.dataset.b))
      .map(p => p.dataset.a + '–' + p.dataset.b);
    const names = [...document.querySelectorAll('.viewport [data-label]')].filter(g => +getComputedStyle(g).opacity > 0.05).length;
    const sel = document.querySelector('.canvas .card.selected');
    const sr = sel && sel.getBoundingClientRect();
    const drawer = document.querySelector('.drawer.open');
    const right = drawer ? Math.min(box.right, drawer.getBoundingClientRect().left) : box.right;
    const toast = document.querySelector('.mcu-toast');
    const g = window.MCU_GUIDE && window.MCU_GUIDE.get(GUIDE);
    const where = document.querySelector('.g-module .gm-where, .g-dock .gm-where');
    const input = document.querySelector('.search-wrap input, .m-searchrow input');
    return {
      path: location.pathname + location.search,
      guideOpen: !!document.querySelector('.g-module, .g-dock'),
      where: where ? where.textContent.trim() : null,
      shown: [...shownSet].sort(), dimmed, orphanLines, names,
      selected: sel ? sel.dataset.id : null,
      selectedInView: !!sr && sr.left >= box.left - 1 && sr.right <= right + 1 && sr.top >= box.top - 1 && sr.bottom <= box.bottom + 1,
      pinned: !!document.querySelector('.char-card'),
      details: drawer ? ((drawer.querySelector(':is(h1, h2)') || {}).textContent || null) : ((document.querySelector('.m-sheet') || { getAttribute: () => null }).getAttribute('aria-label')),
      toast: toast ? { head: (toast.querySelector('b') || {}).textContent || '', action: [...toast.querySelectorAll('button')].map(b => b.textContent.trim()).filter(t => t && t !== '×') } : null,
      search: input ? input.value : null,
      want: {
        left: g ? tr('toast.leftGuide', { name: window.MCU_GUIDE.short(g) }) : null,
        back: tr('toast.backToGuide'),
        stop3: tr('guide.stepOf', { i: 3, n: 12 }),
      },
    };
  }, GUIDE);
  // The words are real strings, not their keys.
  const wordsOk = (s) => s.want.left && !/toast\\./.test(s.want.left) && !/toast\\./.test(s.want.back);
  // A click that may find nothing yet: record the miss and carry on, so one gap doesn't hide the rest.
  const act = async (label, loc, how = 'click') => {
    try { await loc[how]({ timeout: 4000 }); return true; }
    catch (e) { fails.push(label + ': nothing to ' + how + ' (' + e.message.split('\\n')[0].slice(0, 80) + ')'); return false; }
  };
  // The stepper's label comes from the strings, so it works in either language.
  const nextStop = async (page, scope) => {
    const label = await page.evaluate(() => window.MCU_I18N.tr('guide.next'));
    return page.locator(scope.split(',').map(x => x.trim() + ' button[aria-label="' + label + '"]').join(', ')).first();
  };
  const openGuideAt3 = async (page) => {
    await page.goto(URL0 + 'guides/' + GUIDE); await require('./ready').appReady(page); await still(page);
    const next = await nextStop(page, '.g-module, .g-dock');
    await act('open guide', next); await page.waitForTimeout(800); await act('open guide', next); await page.waitForTimeout(800); await still(page);
  };
  const type = async (page, box, text) => { await box.click(); await box.fill(''); await box.type(text); await page.waitForTimeout(500); };

  // --- Desktop: a guide ---
  {
    const { ctx, page, errors } = await ctxPage(browser, DESK, SEED + NOWELCOME);
    const box = page.locator('.search-wrap input');
    await openGuideAt3(page);
    const before = out.guide = await state(page);
    expect('guide: ', before.guideOpen && before.where === before.want.stop3, 'not on stop 3 ' + JSON.stringify(before.where));
    expect('guide: ', before.orphanLines.length === 0, 'lines to hidden cards ' + before.orphanLines.slice(0, 4).join());
    expect('guide: ', wordsOk(before), 'the toast strings are missing ' + JSON.stringify(before.want));

    // Typing leaves the guide's canvas alone.
    await type(page, box, 'i am groot');
    let s = out.typing = await state(page);
    expect('typing: ', s.guideOpen && s.where === before.where, 'the guide moved ' + JSON.stringify(s.where));
    expect('typing: ', s.shown.join() === before.shown.join(), 'the canvas changed: ' + s.shown.length + ' cards, was ' + before.shown.length);
    expect('typing: ', s.dimmed.length === 0, 'cards dimmed: ' + s.dimmed.join());
    expect('typing: ', s.orphanLines.length === 0, 'lines to hidden cards ' + s.orphanLines.slice(0, 4).join());
    // Clearing without a pick: where you were.
    await box.fill(''); await page.keyboard.press('Escape'); await page.waitForTimeout(600); await still(page);
    s = out.cleared = await state(page);
    expect('cleared: ', s.guideOpen && s.where === before.where && s.shown.join() === before.shown.join(), 'not back where it was ' + JSON.stringify({ where: s.where, n: s.shown.length }));
    expect('cleared: ', !s.toast, 'a toast without leaving');

    // Picking a title outside the guide: the full view, the toast.
    await type(page, box, 'i am groot');
    await act('pick outside', page.locator('.ss-item', { hasText: 'I Am Groot' }).filter({ hasNotText: 'Season' }).first());
    await page.waitForTimeout(900); await still(page);
    s = out.pickOutside = await state(page);
    expect('pick outside: ', !s.guideOpen && !/guide=/.test(s.path) && /i-am-groot/.test(s.path), 'still in the guide ' + JSON.stringify({ open: s.guideOpen, path: s.path }));
    expect('pick outside: ', s.selected === 'i-am-groot' && s.selectedInView, 'I Am Groot not selected in view ' + JSON.stringify({ sel: s.selected, inView: s.selectedInView }));
    expect('pick outside: ', s.details === 'I Am Groot', 'details ' + s.details);
    expect('pick outside: ', s.search === 'i am groot', 'the typed search went: ' + JSON.stringify(s.search));
    expect('pick outside: ', s.toast && s.toast.head === s.want.left && s.toast.action.includes(s.want.back), 'no "' + s.want.left + '" toast with "' + s.want.back + '": ' + JSON.stringify(s.toast));
    expect('pick outside: ', s.orphanLines.length === 0, 'lines to hidden cards ' + s.orphanLines.slice(0, 4).join());

    // Back to the guide: the same stop, the guide's canvas whole.
    await act('back', page.locator('.mcu-toast button', { hasText: s.want.back })); await page.waitForTimeout(900); await still(page);
    s = out.back = await state(page);
    expect('back: ', s.guideOpen && s.where === before.where, 'not back at ' + before.where + ': ' + JSON.stringify({ open: s.guideOpen, where: s.where }));
    expect('back: ', s.shown.join() === before.shown.join(), 'the guide came back narrowed: ' + s.shown.length + ' cards, was ' + before.shown.length);
    expect('back: ', !s.toast, 'the toast stayed');
    expect('back: ', s.orphanLines.length === 0, 'lines to hidden cards ' + s.orphanLines.slice(0, 4).join());

    // A stop of the same guide leaves too.
    await type(page, box, 'no way');
    await act('pick a stop', page.locator('.ss-item', { hasText: 'No Way Home' }).first()); await page.waitForTimeout(900); await still(page);
    s = out.pickStop = await state(page);
    expect('pick a stop: ', !s.guideOpen && s.selected === 'no-way-home' && s.selectedInView, 'expected the full view with No Way Home selected ' + JSON.stringify({ open: s.guideOpen, sel: s.selected, inView: s.selectedInView }));
    expect('pick a stop: ', s.toast && s.toast.head === s.want.left, 'no toast ' + JSON.stringify(s.toast));
    expect('pick a stop: ', s.orphanLines.length === 0, 'lines to hidden cards ' + s.orphanLines.slice(0, 4).join());

    // A character leaves too, with the same way back.
    await openGuideAt3(page);
    await type(page, box, 'groot');
    await act('pick a character', page.locator('.ss-item', { hasText: 'Vin Diesel' }).first()); await page.waitForTimeout(1000); await still(page);
    s = out.pickChar = await state(page);
    expect('pick a character: ', !s.guideOpen && s.pinned, 'expected Groot pinned outside the guide ' + JSON.stringify({ open: s.guideOpen, pinned: s.pinned }));
    expect('pick a character: ', s.toast && s.toast.head === s.want.left && s.toast.action.includes(s.want.back), 'no toast ' + JSON.stringify(s.toast));
    await act('character, back', page.locator('.mcu-toast button', { hasText: s.want.back })); await page.waitForTimeout(900); await still(page);
    s = out.charBack = await state(page);
    expect('character, back: ', s.guideOpen && s.where === before.where, 'not back at ' + before.where + ': ' + JSON.stringify(s.where));

    // Enter in a guide leaves for the full view as well.
    await openGuideAt3(page);
    await type(page, box, 'groot'); await page.keyboard.press('Enter'); await page.waitForTimeout(1000); await still(page);
    s = out.enter = await state(page);
    expect('enter: ', !s.guideOpen && s.toast && s.toast.head === s.want.left, 'Enter did not leave the guide with the toast ' + JSON.stringify({ open: s.guideOpen, toast: s.toast }));
    expect('enter: ', s.orphanLines.length === 0, 'lines to hidden cards ' + s.orphanLines.slice(0, 4).join());
    fails.push(...errors.map(e => 'desktop guide: ' + e));
    await ctx.close();
  }

  // --- Desktop: a title's ring ---
  {
    const { ctx, page, errors } = await ctxPage(browser, DESK, SEED + NOWELCOME);
    const box = page.locator('.search-wrap input');
    await page.goto(URL0 + 'titles/avengers'); await require('./ready').appReady(page); await still(page);
    const before = out.ring = await state(page);
    expect('ring: ', before.selected === 'avengers' && before.shown.length > 2, 'no ring around The Avengers ' + JSON.stringify({ sel: before.selected, n: before.shown.length }));
    await type(page, box, 'i am groot');
    let s = out.ringTyping = await state(page);
    expect('ring, typing: ', s.shown.join() === before.shown.join() && s.dimmed.length === before.dimmed.length, 'the ring changed while typing: ' + s.shown.length + ' cards (' + s.dimmed.length + ' dimmed), was ' + before.shown.length);
    expect('ring, typing: ', s.orphanLines.length === 0, 'lines to hidden cards ' + s.orphanLines.slice(0, 4).join());
    await act('ring, pick', page.locator('.ss-item', { hasText: 'I Am Groot' }).filter({ hasNotText: 'Season' }).first()); await page.waitForTimeout(900); await still(page);
    s = out.ringPick = await state(page);
    expect('ring, pick: ', s.selected === 'i-am-groot' && s.selectedInView && /i-am-groot/.test(s.path), 'I Am Groot not selected in view ' + JSON.stringify({ sel: s.selected, inView: s.selectedInView, path: s.path }));
    expect('ring, pick: ', !s.toast, 'a toast without a guide ' + JSON.stringify(s.toast));
    expect('ring, pick: ', s.orphanLines.length === 0, 'lines to hidden cards ' + s.orphanLines.slice(0, 4).join());
    fails.push(...errors.map(e => 'desktop ring: ' + e));
    await ctx.close();
  }

  // --- Desktop: Andre's follow-ups (2026-12-07) ---
  // The details panel slides out and back in when what it shows changes, but
  // a step swaps at once (Notion "Details panel slides out and back in when
  // its subject changes"); a character already pinned, picked again with a
  // title open, takes the panel; and a guide's or a character's row starts at
  // the left margin (Notion "Guide and character rows fill the canvas from the
  // left on desktop").
  {
    const { ctx, page, errors } = await ctxPage(browser, DESK, SEED + NOWELCOME);
    const box = page.locator('.search-wrap input');
    // Count the drawer's own animations (the slide and fade) from now on.
    const watch = () => page.evaluate(() => {
      const a = document.querySelector('aside.drawer');
      window.__swaps = 0;
      if (a && !a.__watched) {
        a.__watched = true;
        const orig = a.animate.bind(a);
        a.animate = (kf, o) => { window.__swaps++; return orig(kf, o); };
      }
    });
    const swaps = () => page.evaluate(() => window.__swaps || 0);
    const heading = () => page.evaluate(() => ((document.querySelector('.drawer.open :is(h1, h2)') || {}).textContent || '').trim());
    await page.goto(URL0 + 'titles/avengers'); await require('./ready').appReady(page); await still(page);
    await watch();
    await type(page, box, 'i am groot');
    await act('swap, pick', page.locator('.ss-item', { hasText: 'I Am Groot' }).filter({ hasNotText: 'Season' }).first());
    await page.waitForTimeout(900); await still(page);
    out.swapPick = { swaps: await swaps(), heading: await heading() };
    expect('panel swap, pick: ', out.swapPick.swaps >= 2 && out.swapPick.heading === 'I Am Groot', 'the panel did not slide out and in to I Am Groot ' + JSON.stringify(out.swapPick));

    // Thor pinned, a title of his open, then a step: no slide.
    await page.goto(URL0 + 'characters/thor'); await require('./ready').appReady(page); await still(page);
    const thorName = await heading();
    await act('pinned, open a title', page.locator('.canvas .card[data-id="aou"]')); await page.waitForTimeout(900); await still(page);
    const before = await heading();
    await watch();
    await act('pinned, step', page.locator('.char-card .cb-step button').last()); await page.waitForTimeout(900); await still(page);
    out.swapStep = { swaps: await swaps(), from: before, to: await heading() };
    expect('panel swap, step: ', out.swapStep.swaps === 0 && out.swapStep.to && out.swapStep.to !== before, 'a step should swap the title at once ' + JSON.stringify(out.swapStep));

    // Picking Thor again from search, with a title open: his panel.
    await type(page, box, 'thor');
    await act('pinned, pick again', page.locator('.ss-item', { hasText: 'Chris Hemsworth' }).first()); await page.waitForTimeout(1000); await still(page);
    out.pickAgain = { heading: await heading(), want: thorName, pinned: await page.evaluate(() => !!document.querySelector('.char-card')) };
    expect('pinned, pick again: ', out.pickAgain.pinned && out.pickAgain.heading === thorName, 'the character panel should replace the title ' + JSON.stringify(out.pickAgain));

    // Leaving the pinned character from search: a title picked unpins Thor
    // with a "Left Thor's titles" toast, and its action pins him again
    // (Andre, 2026-12-07: "both on guides and character, or not at all").
    const toast = () => page.evaluate(() => { const t = document.querySelector('.mcu-toast'); return t ? (t.classList.contains('left-char') ? 'left-char' : t.classList.contains('left-guide') ? 'left-guide' : 'other') : null; });
    await type(page, box, 'loki');
    await act('pinned, pick a title', page.locator('.ss-item[data-kind="title"]', { hasText: 'Loki' }).first()); await page.waitForTimeout(700);
    out.leftChar = { toast: await toast(), pinned: await page.evaluate(() => !!document.querySelector('.char-card')) };
    expect('left char: ', out.leftChar.toast === 'left-char' && !out.leftChar.pinned, 'picking a title should unpin Thor with the Left toast ' + JSON.stringify(out.leftChar));
    await page.evaluate(() => { const t = document.querySelector('.mcu-toast'); const b = t && [...t.querySelectorAll('button')].find(x => x.textContent === window.MCU_I18N.tr('toast.backToChar')); if (b) b.click(); });
    await page.waitForTimeout(1200); await still(page);
    out.backChar = { pinned: await page.evaluate(() => !!document.querySelector('.char-card')), url: page.url() };
    expect('back to char: ', out.backChar.pinned && (out.backChar.url.includes('characters/thor') || out.backChar.url.includes('char=thor')), 'Back to their titles should pin Thor again ' + JSON.stringify(out.backChar));
    // With Thor pinned the kept "loki" doesn't narrow the canvas, so the count
    // pill shows no chip for it (Andre, 2026-12-07: "11 of 72 · loki").
    await type(page, box, 'loki');
    out.pinChip = await page.evaluate(() => ({ box: document.querySelector('.search-wrap input').value, pinned: !!document.querySelector('.char-card'),
      chips: [...document.querySelectorAll('.ctx .ctx-chip')].map(c => c.textContent.trim()) }));
    expect('pinned, kept search: ', out.pinChip.pinned && out.pinChip.box === 'loki' && !out.pinChip.chips.some(c => c.toLowerCase().includes('loki')), 'the pill should show no search chip while the search leaves the pin alone ' + JSON.stringify(out.pinChip));

    // Leaving a selected title's ring from search: no toast.
    await page.goto(URL0 + 'titles/avengers'); await require('./ready').appReady(page); await still(page);
    await type(page, box, 'loki');
    await act('ring, pick a title', page.locator('.ss-item[data-kind="title"]', { hasText: 'Loki' }).first()); await page.waitForTimeout(700);
    out.ringToast = await toast();
    expect('ring, no toast: ', out.ringToast === null, 'leaving the ring should show no toast ' + JSON.stringify(out.ringToast));

    fails.push(...errors.map(e => 'desktop follow-ups: ' + e));
    await ctx.close();
  }
  // Nothing seen yet, so the Thor guide lands on stop 1: the row starts at
  // the left margin rather than stop 1 centered with half the room empty.
  {
    const { ctx, page, errors } = await ctxPage(browser, DESK, NOWELCOME);
    await page.goto(URL0 + 'guides/thor'); await require('./ready').appReady(page);
    await page.waitForTimeout(2500); await still(page);
    out.guideRow = await page.evaluate(() => {
      const vp = document.querySelector('.viewport').getBoundingClientRect();
      const g = window.MCU_GUIDE.get('thor');
      const id = g && window.MCU_GUIDE.stops(g)[0].id;
      const first = id && document.querySelector('.canvas .card[data-id="' + id + '"]');
      const r = first && first.getBoundingClientRect();
      return { first: id, left: r ? Math.round(r.left - vp.left) : null };
    });
    expect('guide row: ', out.guideRow.left !== null && out.guideRow.left >= 32 && out.guideRow.left <= 72, 'stop 1 should sit at the left margin (48) ' + JSON.stringify(out.guideRow));
    // A click on another stop's card makes it the guide's current stop: the
    // stepper says so (Andre, 2026-12-07: the stepper stayed on stop 1).
    const third = await page.evaluate(() => window.MCU_GUIDE.stops(window.MCU_GUIDE.get('thor'))[2].id);
    await page.locator('.canvas .card[data-id="' + third + '"]').first().click();
    await page.waitForTimeout(900);
    out.guideClick = await page.evaluate(() => { const w = document.querySelector('.g-module .gm-where'); return w ? w.textContent : null; });
    expect('guide click: ', (out.guideClick || '').split(' ').includes('3'), 'clicking stop 3 should move the stepper to stop 3 ' + JSON.stringify(out.guideClick));
    fails.push(...errors.map(e => 'desktop guide row: ' + e));
    await ctx.close();
  }

  // --- Phone: a guide ---
  {
    const { ctx, page, errors } = await ctxPage(browser, PHONE, SEED + NOWELCOME);
    await page.goto(URL0 + 'guides/' + GUIDE + '?view=spatial'); await require('./ready').appReady(page); await still(page);
    const next = await nextStop(page, '.g-dock');
    await act('phone, open guide', next, 'tap'); await page.waitForTimeout(800); await act('phone, open guide', next, 'tap'); await page.waitForTimeout(700); await still(page);
    const before = out.phone = await state(page);
    expect('phone: ', before.guideOpen && before.where === before.want.stop3, 'not on stop 3 ' + JSON.stringify(before.where));
    await act('phone, search', page.locator('.m-search-btn'), 'tap'); await page.waitForTimeout(400);
    const box = page.locator('.m-searchrow input');
    await box.type('i am groot'); await page.waitForTimeout(500);
    let s = out.phoneTyping = await state(page);
    expect('phone, typing: ', s.shown.join() === before.shown.join() && s.orphanLines.length === 0, 'the canvas changed while typing: ' + s.shown.length + ' cards, ' + s.orphanLines.length + ' lines to hidden cards');
    await act('phone, pick', page.locator('.ss-item', { hasText: 'I Am Groot' }).filter({ hasNotText: 'Season' }).first(), 'tap'); await page.waitForTimeout(1000); await still(page);
    s = out.phonePick = await state(page);
    expect('phone, pick: ', !s.guideOpen && s.details === 'I Am Groot details', 'expected the sheet over the full view ' + JSON.stringify({ open: s.guideOpen, details: s.details }));
    expect('phone, pick: ', s.toast && s.toast.head === s.want.left && s.toast.action.includes(s.want.back), 'no toast ' + JSON.stringify(s.toast));
    expect('phone, pick: ', s.orphanLines.length === 0, 'lines to hidden cards ' + s.orphanLines.slice(0, 4).join());
    // The toast sits over the sheet, above the bottom bar, inside the screen.
    const tb = await page.evaluate(() => { const t = document.querySelector('.mcu-toast'); const nav = document.querySelector('.m-navbar'); if (!t) return null; const r = t.getBoundingClientRect(); return { left: r.left, right: r.right, bottom: r.bottom, nav: nav ? nav.getBoundingClientRect().top : innerHeight }; });
    expect('phone, toast: ', tb && tb.left >= 0 && tb.right <= 390 && tb.bottom <= tb.nav, 'the toast is off screen or under the bar ' + JSON.stringify(tb));
    await act('phone, back', page.locator('.mcu-toast button', { hasText: s.want.back }), 'tap'); await page.waitForTimeout(1000); await still(page);
    s = out.phoneBack = await state(page);
    expect('phone, back: ', s.guideOpen && s.where === before.where, 'not back at ' + before.where + ': ' + JSON.stringify({ open: s.guideOpen, where: s.where }));
    expect('phone, back: ', s.shown.join() === before.shown.join() && s.orphanLines.length === 0, 'the guide came back changed: ' + s.shown.length + ' cards, ' + s.orphanLines.length + ' lines to hidden cards');
    fails.push(...errors.map(e => 'phone: ' + e));
    await ctx.close();
  }

  // --- Portuguese: the toast's words ---
  {
    const { ctx, page, errors } = await ctxPage(browser, DESK, SEED + NOWELCOME + PT);
    const box = page.locator('.search-wrap input');
    await openGuideAt3(page);
    // The guide in a Portuguese address's query takes its Portuguese slug,
    // and reads back as its id (2026-12-07: it read ?guide=before-doomsday).
    out.ptAddress = await page.evaluate(() => ({ url: location.pathname + location.search, guide: window.MCU_stateParams(location.pathname, location.search).get('guide') }));
    expect('pt-BR address: ', out.ptAddress.url.startsWith('/pt/') && !out.ptAddress.url.includes('before-doomsday') && out.ptAddress.guide === 'before-doomsday', 'the Portuguese address should name the guide by its slug ' + JSON.stringify(out.ptAddress));
    await type(page, box, 'eu sou groot');
    await act('pt-BR, pick', page.locator('.ss-item', { hasText: 'Eu Sou Groot' }).filter({ hasNotText: 'Temporada' }).first()); await page.waitForTimeout(900); await still(page);
    const s = out.pt = await state(page);
    expect('pt-BR: ', s.toast && s.toast.head === s.want.left && s.toast.action.includes(s.want.back), 'no Portuguese toast ' + JSON.stringify({ toast: s.toast, want: s.want }));
    expect('pt-BR: ', !/Before Doomsday|Back to the guide/.test(JSON.stringify(s.toast)), 'English in the Portuguese toast ' + JSON.stringify(s.toast));
    fails.push(...errors.map(e => 'pt-BR: ' + e));
    await ctx.close();
  }

  // --- A link with a title and a guide, on a fresh load ---
  // It opens the guide on that title's stop with its details, as a step of
  // the guide does, and the address keeps both. Opening the title had left the guide as a search pick does,
  // dropping it from the address (Notion "A link with both a title and a
  // guide opens neither on a fresh load", 2026-12-07). The Portuguese link
  // names both by their slugs.
  for (const [key, lang, path] of [
    ['title+guide link: ', '', 'titles/loki-s1?guide=' + GUIDE],
    ['pt-BR title+guide link: ', PT, 'pt/titulos/loki?guide=antes-de-doutor-destino'],
  ]) {
    const { ctx, page, errors } = await ctxPage(browser, DESK, SEED + NOWELCOME + lang);
    await page.goto(URL0 + path); await require('./ready').appReady(page); await still(page); await page.waitForTimeout(600);
    const s = await state(page);
    const q = await page.evaluate(() => Object.fromEntries(window.MCU_stateParams(location.pathname, location.search)));
    // It lands as a step of the guide does: no title selected, so no ring
    // greys out the other stops (Andre, 2026-12-07: "I thought we weren't
    // going to show greyed out cards anymore").
    const greyed = await page.evaluate((GUIDE) => {
      const g = window.MCU_GUIDE.get(GUIDE);
      return window.MCU_GUIDE.stops(g, false).map(st => st.title.id).filter(id => {
        const el = document.querySelector('.canvas [data-id="' + id + '"]');
        return el && (el.classList.contains('dimmed') || +getComputedStyle(el).opacity < 0.9);
      });
    }, GUIDE);
    out[key.trim().replace(/: $|:$/, '')] = { path: s.path, where: s.where, details: s.details, toast: s.toast, selected: s.selected, greyed, q };
    expect(key, !s.selected && !greyed.length, 'it lands with a title selected and stops greyed out ' + JSON.stringify({ selected: s.selected, greyed }));
    expect(key, s.guideOpen && s.where === s.want.stop3, 'the guide is not open on Loki, stop 3 ' + JSON.stringify({ open: s.guideOpen, where: s.where }));
    expect(key, /Loki/.test(s.details || ''), "Loki's details are not open: " + s.details);
    expect(key, !s.toast, 'a toast says the guide was left ' + JSON.stringify(s.toast));
    expect(key, q.title === 'loki-s1' && q.guide === GUIDE, 'the address lost the title or the guide ' + s.path);
    if (lang) expect(key, s.path.startsWith('/pt/titulos/loki') && !s.path.includes(GUIDE), 'the Portuguese address should keep both slugs ' + s.path);
    fails.push(...errors.map(e => key + e));
    await ctx.close();
  }

  out.errors = fails;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
  if (fails.length) { console.error('FAIL', fails.join('\\n')); process.exit(1); }
})().catch(e => { console.error('FAIL', e.message.split('\\n')[0]); process.exit(1); });
`);
