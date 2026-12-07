// The phone dock card (Notion "Multiverse (Mobile) build 3/5"; library "Dock
// card"): Up next, a pinned character and an open guide share one 122 card
// above the bottom bar (122 × the phone's root size / 16), with a grabber,
// a × and no ⋯ menu, nothing past its edge, 12 above the bar. English and
// Portuguese at 390 × 844.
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
    ['upnext', '', '.spatial-overall.docked'],
    ['character', '?char=thor&view=spatial', '.char-card.docked'],
    ['guide', '?guide=infinity-saga&view=spatial', '.g-dock .g-dock-card'],
  ];
  for (const lang of ['en', 'pt-BR']) {
    const { ctx, page, errors } = await ctxPage(browser, PHONE, SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
    for (const [kind, q, sel] of KINDS) {
      await page.goto(URL0 + q); await require('./ready').appReady(page); await page.waitForTimeout(900);
      const m = await page.evaluate((sel) => {
        const card = document.querySelector(sel);
        if (!card) return null;
        const fs = parseFloat(getComputedStyle(document.documentElement).fontSize);
        const b = card.getBoundingClientRect();
        const nav = document.querySelector('.m-nav, nav');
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
      if (m.gap !== null && Math.abs(m.gap - m.wantGap) > 2) fails.push(key + m.gap + ' above the bottom bar, expected ' + m.wantGap);
      if (m.more) fails.push(key + 'still has a ⋯ menu');
      if (!m.grabber) fails.push(key + 'no grabber');
      if (!m.close) fails.push(key + 'no ×');
      if (m.over.length) fails.push(key + 'past the edge: ' + m.over.join(' | '));
    }
    const hs = KINDS.map(([kind]) => out[lang + ' ' + kind] && out[lang + ' ' + kind].h).filter(Boolean);
    if (hs.length === 3 && Math.max(...hs) - Math.min(...hs) > 1) fails.push(lang + ': the three cards differ in height: ' + hs.join(', '));
    fails.push(...errors.map(e => lang + ': ' + e));
    await ctx.close();
  }
  out.errors = fails;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
  if (fails.length) { console.error('FAIL', fails.join('\\n')); process.exit(1); }
})().catch(e => { console.error('FAIL', e.message.split('\\n')[0]); process.exit(1); });
`);
