// The phone dock card (Notion "Multiverse (Mobile) build 3/5"; library "Dock
// card"): a pinned character and an open guide share one 122 card (122 × the
// phone's root size / 16), with a grabber, a × and no ⋯ menu, nothing past
// its edge, 12 above what it sits on: the time bar on Connections, the
// bottom bar elsewhere. Phones have no Up next dock card, on Connections or
// in Titles, nor its grabber (Andre, 2026-12-07: "I think we can remove the
// up next here too (Titles view on mobile). Also why did we add a swipe up
// element at the top of that box? I don't think that card expands").
// English and Portuguese at 390 × 844.
const QA_PORT = +process.env.PORT || 8203; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}, fails = [];
  const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
  const URL0 = 'http://127.0.0.1:' + QA_PORT + '/';
  const KINDS = [
    ['character', '?char=thor&view=spatial', '.char-card.docked'],
    ['guide', '?guide=infinity-saga&view=spatial', '.g-dock .g-dock-card'],
  ];
  for (const lang of ['en', 'pt-BR']) {
    const { ctx, page, errors } = await ctxPage(browser, PHONE, SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
    // No Up next dock card, nor its grabber, at 430, 390 and 375 wide, on
    // Titles and on Connections, and the list keeps no room for one.
    for (const [w, h] of [[430, 932], [390, 844], [375, 667]]) {
      const sized = w === 390 ? { page } : await ctxPage(browser, { ...PHONE, viewport: { width: w, height: h } }, SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
      for (const q of ['?view=list', '?view=spatial']) {
        await sized.page.goto(URL0 + q); await require('./ready').appReady(sized.page); await sized.page.waitForTimeout(900);
        const n = await sized.page.evaluate(() => ({ card: !!document.querySelector('.spatial-overall'), grabber: !!document.querySelector('.m-main .m-grabber'), hasPill: !!document.querySelector('.m-main.has-pill') }));
        out[lang + ' ' + w + ' no up next ' + q] = n;
        if (n.card || n.grabber || n.hasPill) fails.push(lang + ' ' + w + ' ' + q + ': phones should have no Up next dock card, grabber or room for one: ' + JSON.stringify(n));
      }
      if (sized.ctx) { fails.push(...sized.errors.map(e => lang + ' ' + w + ': ' + e)); await sized.ctx.close(); }
    }
    for (const [kind, q, sel] of KINDS) {
      await page.goto(URL0 + q); await require('./ready').appReady(page); await page.waitForTimeout(900);
      const m = await page.evaluate((sel) => {
        const card = document.querySelector(sel);
        if (!card) return null;
        const fs = parseFloat(getComputedStyle(document.documentElement).fontSize);
        const b = card.getBoundingClientRect();
        // What it sits on: the time bar where it shows, else the bottom bar.
        const nav = document.querySelector('.p-timebar') || document.querySelector('.m-nav, nav');
        const over = [...card.querySelectorAll('*')].filter(e => e.getClientRects().length && e.getBoundingClientRect().right > b.right + 0.5).map(e => e.className);
        return {
          h: Math.round(b.height * 10) / 10, want: Math.round(122 * fs / 16 * 10) / 10,
          gap: nav ? Math.round((nav.getBoundingClientRect().top - b.bottom) * 10) / 10 : null, wantGap: Math.round(12 * fs / 16 * 10) / 10,
          more: !!card.querySelector('.cb-more'), grabber: !!(card.querySelector('.m-grabber') || (card.closest('.g-dock') || card).querySelector('.m-grabber')),
          close: !!card.querySelector('.cb-close'), over: over.slice(0, 4),
        };
      }, sel);
      out[lang + ' ' + kind] = m;
      const key = lang + ' ' + kind + ': ';
      if (!m) { fails.push(key + 'no dock card'); continue; }
      if (Math.abs(m.h - m.want) > 3) fails.push(key + 'height ' + m.h + ', expected about ' + m.want);
      if (m.gap !== null && Math.abs(m.gap - m.wantGap) > 2) fails.push(key + m.gap + ' above what it sits on, expected ' + m.wantGap);
      if (m.more) fails.push(key + 'still has a ⋯ menu');
      if (!m.grabber) fails.push(key + 'no grabber');
      if (!m.close) fails.push(key + 'no ×');
      if (m.over.length) fails.push(key + 'past the edge: ' + m.over.join(' | '));
    }
    // Dock titles (Notion "Condensed guide stepper: the title is cut off",
    // Andre, 2026-12-07; Figma Explorations 24, B v2): a stepper's long
    // title takes two lines with no "…", in the full card (which grows a
    // line) and in a short phone's condensed card (the kicker over it, ‹ ›
    // under × in the corner, no number between them, and still shorter
    // than the full card).
    const LONG = [
      ['full guide', '?guide=before-doomsday&title=' + (lang === 'en' ? 'shang-chi' : 'multiverse-madness') + '&view=spatial', '.g-dock .g-dock-card', '.gm-ntitle', null],
      ['full character', '?char=strange&title=friendly-spidey&view=spatial', '.char-card.docked', '.cc-title span', null],
      ['condensed character', '?char=strange&title=' + (lang === 'en' ? 'friendly-spidey' : 'multiverse-madness') + '&view=spatial', '.char-card.docked', '.cc-title span', [375, 667]],
    ];
    for (const [what, q, sel, tsel, size] of LONG) {
      const at = size ? await ctxPage(browser, { ...PHONE, viewport: { width: size[0], height: size[1] } }, SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');") : { page };
      await at.page.goto(URL0 + q); await require('./ready').appReady(at.page); await at.page.waitForTimeout(1200);
      // The title's sheet opens over the dock: close it with its own ×
      // (Escape would unpin the character).
      const want = await at.page.evaluate(() => (document.querySelector('[role=dialog] :is(h1, h2)') || {}).textContent || null);
      const x = await at.page.$('[role=dialog] button[aria-label]'); if (x) { await x.click().catch(() => {}); await at.page.waitForTimeout(800); }
      // Closing it drops ?title=, and a guide's dock goes back to its next
      // stop: step › to the long title again.
      for (let i = 0; i < 12 && want && await at.page.evaluate(([sel, tsel, want]) => { const s = document.querySelector(sel + ' ' + tsel); return !!s && s.textContent !== want; }, [sel, tsel, want]); i++) {
        await at.page.click(sel + ' .cb-step button:last-of-type').catch(() => {}); await at.page.waitForTimeout(400);
      }
      const t = await at.page.evaluate(([sel, tsel]) => {
        const card = document.querySelector(sel), s = card && card.querySelector(tsel);
        if (!s) return null;
        const fs = parseFloat(getComputedStyle(document.documentElement).fontSize);
        const b = card.getBoundingClientRect();
        const kick = card.querySelector('.dock-compact .cb-pos');
        const step = card.querySelector('.cb-step');
        return { text: s.textContent, lines: Math.round(s.getBoundingClientRect().height / parseFloat(getComputedStyle(s).lineHeight)), cut: s.scrollHeight > s.clientHeight + 1,
          h: Math.round(b.height), k: fs / 16, compact: !!card.querySelector('.dock-compact'),
          kickerShown: kick ? kick.getClientRects().length > 0 && kick.getBoundingClientRect().width > 2 : null,
          stepText: step ? step.innerText.replace(/[‹›\\s]/g, '') : null,
          over: [...card.querySelectorAll('*')].filter(e => e.getClientRects().length && e.getBoundingClientRect().right > b.right + 0.5).length };
      }, [sel, tsel]);
      const key = lang + ' ' + what + ': ';
      out[lang + ' long ' + what] = t;
      if (!t) fails.push(key + 'no title in the card');
      else {
        if (t.lines !== 2 || t.cut) fails.push(key + 'the long title should take two lines with no "…": ' + JSON.stringify(t));
        if (t.over) fails.push(key + 'something runs past the card\\'s edge: ' + JSON.stringify(t));
        if (size && (!t.compact || t.h > 100 * t.k || !t.kickerShown || t.stepText)) fails.push(key + 'the condensed card stays short, with its kicker and no number between ‹ ›: ' + JSON.stringify(t));
        if (!size && t.h < 130 * t.k) fails.push(key + 'the full card should grow a line for a two-line title: ' + JSON.stringify(t));
      }
      if (at.ctx) { fails.push(...at.errors.map(e => key + e)); await at.ctx.close(); }
    }
    const hs = KINDS.map(([kind]) => out[lang + ' ' + kind] && out[lang + ' ' + kind].h).filter(Boolean);
    if (hs.length === KINDS.length && Math.max(...hs) - Math.min(...hs) > 1) fails.push(lang + ': the cards differ in height: ' + hs.join(', '));
    fails.push(...errors.map(e => lang + ': ' + e));
    await ctx.close();
  }
  out.errors = fails;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
  if (fails.length) { console.error('FAIL', fails.join('\\n')); process.exit(1); }
})().catch(e => { console.error('FAIL', e.message.split('\\n')[0]); process.exit(1); });
`);
