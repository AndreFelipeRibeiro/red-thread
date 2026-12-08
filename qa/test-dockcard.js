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
