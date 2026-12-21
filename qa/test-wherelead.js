// Where it leads joined to the last stop (Notion "Where it leads: join the
// destination to the last stop (Guide page and canvas)", V6 Batch 4; Andre,
// 2026-12-03: Guide page A · v1 "poster to poster, no arrow", canvas A · v1
// "straight, a flag in the corner").
//   - Guide page (desktop, two widths, English and Portuguese): the last stop
//     has no divider; Where it leads sits 32 px under it with no → route
//     mark; one dashed thread runs from the last stop's poster to the
//     destination's poster, both centered on it.
//   - Guide page on phones (Notion "Guides on phones: Where it leads matches
//     the desktop's look", ✅ 40, A · v2, Andre 2026-12-20; 390 and 320,
//     English and Portuguese): the tinted card with the brand border and the
//     WHERE IT LEADS label, no "Then:" in the title, 32 px under the last
//     stop; one dashed thread only in that gap, on the destination poster's
//     center; marked Seen, the poster carries the seen mark.
//   - Canvas: the dashed leg to the destination is a straight line, and the
//     destination's corner mark is the flag (no → text).
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8264; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}, errors = [];
  const expect = (ok, msg) => { if (!ok) errors.push(msg); };
  const URL0 = 'http://127.0.0.1:' + QA_PORT;
  const ready = require('./ready').appReady;

  const PAGE = () => {
    const rows = [...document.querySelectorAll('.g-desk .g-stop[data-row-id]:not(.dest)')];
    const last = rows[rows.length - 1], dest = document.querySelector('.g-desk .g-stop.dest');
    const th = document.querySelector('.g-desk .g-thread');
    if (!last || !dest || !th) return { missing: { last: !!last, dest: !!dest, thread: !!th } };
    const lp = last.querySelector('.g-thumb').getBoundingClientRect();
    const dp = dest.querySelector('.g-open > span').getBoundingClientRect();
    const t = th.getBoundingClientRect(), lr = last.getBoundingClientRect(), dr = dest.getBoundingClientRect();
    const r1 = (v) => Math.round(v * 10) / 10;
    const capProbe = document.createElement('span'); capProbe.style.fontSize = 'var(--fs-caption)'; document.body.appendChild(capProbe); const cap = getComputedStyle(capProbe).fontSize; capProbe.remove();
    return {
      titleSize: getComputedStyle(dest.querySelector('.g-title')).fontSize, stopTitleSize: getComputedStyle(last.querySelector('.g-title')).fontSize,
      labelSize: getComputedStyle(dest.querySelector('.g-dest-label')).fontSize, captionSize: cap,
      lastBorder: getComputedStyle(last).borderBottomWidth, otherBorder: getComputedStyle(rows[0]).borderBottomWidth,
      route: !!document.querySelector('.g-desk .g-route'), threads: document.querySelectorAll('.g-desk .g-thread').length,
      gap: r1(dr.top - lr.bottom),
      threadX: r1(t.left + t.width / 2), lastPosterX: r1(lp.left + lp.width / 2), destPosterX: r1(dp.left + dp.width / 2),
      threadTop: r1(t.top), lastPosterBottom: r1(lp.bottom), threadBottom: r1(t.bottom), destPosterTop: r1(dp.top),
      dashed: getComputedStyle(th).borderLeftStyle,
    };
  };

  for (const lang of ['en', 'pt-BR']) {
    for (const width of [1440, 1100]) {
      const key = 'guide page ' + width + ' ' + lang;
      const { ctx, page, errors: e } = await ctxPage(browser, { viewport: { width, height: 900 } }, SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
      await page.goto(URL0 + '/guides/before-doomsday?view=list'); await ready(page);
      await page.waitForSelector('.g-desk .g-stop.dest', { timeout: 8000 }).catch(() => {});
      await page.locator('.g-desk .g-stop.dest').scrollIntoViewIfNeeded().catch(() => {});
      await page.waitForTimeout(300);
      const m = await page.evaluate(PAGE);
      out[key] = m;
      if (m.missing) { expect(false, key + ': missing ' + JSON.stringify(m.missing)); }
      else {
        expect(m.lastBorder === '0px' && m.otherBorder !== '0px', key + ': the last stop should have no divider (others keep theirs): ' + JSON.stringify({ last: m.lastBorder, other: m.otherBorder }));
        expect(!m.route, key + ': the → route mark is still on the card');
        expect(m.titleSize === m.stopTitleSize, key + ': the destination title should match the stop titles: ' + JSON.stringify({ dest: m.titleSize, stop: m.stopTitleSize }));
        expect(m.labelSize === m.captionSize, key + ': the eyebrow should be text-caption: ' + JSON.stringify({ label: m.labelSize, caption: m.captionSize }));
        expect(m.threads === 1 && m.dashed === 'dashed', key + ': expected one dashed thread');
        expect(Math.abs(m.gap - 32) <= 1, key + ': Where it leads should sit 32 px under the last stop, not ' + m.gap);
        expect(Math.abs(m.threadX - m.lastPosterX) <= 1 && Math.abs(m.threadX - m.destPosterX) <= 1, key + ': the thread is not centered on both posters: ' + JSON.stringify({ thread: m.threadX, last: m.lastPosterX, dest: m.destPosterX }));
        expect(Math.abs(m.threadTop - m.lastPosterBottom) <= 1 && Math.abs(m.threadBottom - m.destPosterTop) <= 1.5, key + ': the thread should run from the last poster to the destination poster: ' + JSON.stringify({ top: m.threadTop, from: m.lastPosterBottom, bottom: m.threadBottom, to: m.destPosterTop }));
      }
      if (width === 1440) await page.screenshot({ path: path.join(S, 'shots', 'wherelead-page-' + lang + '.png'), clip: await page.evaluate(() => { const r = document.querySelector('.g-desk .g-stop.dest').getBoundingClientRect(); return { x: 0, y: Math.max(0, r.top - 260), width: innerWidth, height: 420 }; }) });
      errors.push(...e.map(x => key + ': ' + x));
      await ctx.close();
    }
  }

  // ---- Guide page on phones --------------------------------------------------
  const PHONE = () => {
    const dest = document.querySelector('.g-stops .g-stop.dest');
    const rows = [...document.querySelectorAll('.g-stops .g-stop[data-row-id]:not(.dest)')];
    const last = rows[rows.length - 1], th = dest && dest.querySelector('.g-thread');
    if (!dest || !last || !th) return { missing: { dest: !!dest, last: !!last, thread: !!th } };
    const r1 = x => Math.round(x * 10) / 10;
    const lr = last.getBoundingClientRect(), dr = dest.getBoundingClientRect(), t = th.getBoundingClientRect();
    const dp = dest.querySelector('.g-open > span').getBoundingClientRect();
    const cs = getComputedStyle(dest), probe = document.createElement('span');
    probe.style.cssText = 'background:var(--brand-tint);border-color:var(--brand-border)'; document.body.appendChild(probe);
    const want = getComputedStyle(probe); const capProbe = document.createElement('span'); capProbe.style.fontSize = 'var(--fs-caption)'; document.body.appendChild(capProbe); const cap = getComputedStyle(capProbe).fontSize; capProbe.remove(); const out = {
      titleSize: getComputedStyle(dest.querySelector('.g-title')).fontSize, stopTitleSize: getComputedStyle(last.querySelector('.g-title')).fontSize,
      labelSize: getComputedStyle(dest.querySelector('.g-dest-label')).fontSize, captionSize: cap,
      label: (dest.querySelector('.g-dest-label') || {}).innerText || null, title: dest.querySelector('.g-title').textContent,
      tinted: cs.backgroundColor === want.backgroundColor, branded: cs.borderTopColor === want.borderTopColor,
      threads: document.querySelectorAll('.g-stops .g-thread').length, dashed: getComputedStyle(th).borderLeftStyle,
      gap: r1(dr.top - lr.bottom), threadTop: r1(t.top - lr.bottom), threadBottom: r1(t.bottom - dr.top),
      threadX: r1(t.left + t.width / 2 - (dp.left + dp.width / 2)), seenMark: !!dest.querySelector('.g-open .g-seen'),
      overflow: document.documentElement.scrollWidth > innerWidth,
    }; probe.remove(); return out;
  };
  for (const lang of ['en', 'pt-BR']) {
    for (const width of [390, 320]) {
      const key = 'phone ' + width + ' ' + lang;
      const { ctx, page, errors: e } = await ctxPage(browser, { viewport: { width, height: 800 }, isMobile: true, hasTouch: true }, SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
      await page.goto(URL0 + '/guides/before-doomsday?view=list'); await ready(page);
      await page.waitForSelector('.g-stops .g-stop.dest', { timeout: 8000 }).catch(() => {});
      await page.locator('.g-stops .g-stop.dest').scrollIntoViewIfNeeded().catch(() => {});
      await page.waitForTimeout(300);
      const m = await page.evaluate(PHONE);
      out[key] = m;
      if (m.missing) { expect(false, key + ': missing ' + JSON.stringify(m.missing)); }
      else {
        const label = lang === 'en' ? 'WHERE IT LEADS' : 'AONDE LEVA';
        expect(m.label === label, key + ': the card should carry the label ' + label + ': ' + JSON.stringify(m.label));
        expect(!/^(Then|Depois):/.test(m.title), key + ': the title still says "Then:": ' + m.title);
        expect(m.tinted && m.branded, key + ': the card should take the brand tint and border: ' + JSON.stringify({ tinted: m.tinted, branded: m.branded }));
        expect(Math.abs(m.gap - 32) <= 1, key + ': Where it leads should sit 32 px under the last stop, not ' + m.gap);
        expect(m.threads === 1 && m.dashed === 'dashed', key + ': expected one dashed thread');
        expect(Math.abs(m.threadTop) <= 1 && Math.abs(m.threadBottom) <= 1, key + ': the thread should run only in the gap: ' + JSON.stringify({ top: m.threadTop, bottom: m.threadBottom }));
        expect(Math.abs(m.threadX) <= 1, key + ': the thread is not centered on the destination poster: ' + m.threadX);
        expect(!m.seenMark, key + ': the poster shows the seen mark before it is Seen');
        expect(m.titleSize === m.stopTitleSize, key + ': the destination title should match the stop titles: ' + JSON.stringify({ dest: m.titleSize, stop: m.stopTitleSize }));
        expect(m.labelSize === m.captionSize, key + ': the eyebrow should be text-caption: ' + JSON.stringify({ label: m.labelSize, caption: m.captionSize }));
        expect(!m.overflow, key + ': the page scrolls sideways');
        if (width === 390 && lang === 'en') {
          await page.evaluate(() => window.MCU_COLLECTION.setStatus('doomsday', 'seen'));
          await page.waitForTimeout(400);
          const s = await page.evaluate(PHONE);
          out[key + ' seen'] = { seenMark: s.seenMark };
          expect(s.seenMark, key + ': marked Seen, the poster should carry the seen mark');
        }
        await page.screenshot({ path: path.join(S, 'shots', 'wherelead-phone-' + width + '-' + lang + '.png'), clip: await page.evaluate(() => { const r = document.querySelector('.g-stops .g-stop.dest').getBoundingClientRect(); return { x: 0, y: Math.max(0, r.top - 160), width: innerWidth, height: Math.min(innerHeight, r.height + 200) }; }) });
      }
      errors.push(...e.map(x => key + ': ' + x));
      await ctx.close();
    }
  }

  // ---- Canvas ---------------------------------------------------------------
  {
    const { ctx, page, errors: e } = await ctxPage(browser, { viewport: { width: 1440, height: 900 } }, SEED);
    await page.goto(URL0 + '/?guide=before-doomsday'); await ready(page); await page.waitForTimeout(1200);
    const c = await page.evaluate(() => {
      const dashed = [...document.querySelectorAll('.guide-route path')].filter(p => p.getAttribute('stroke-dasharray'));
      const badge = document.querySelector('.card[data-id="doomsday"] .card-gnum');
      return {
        dashed: dashed.map(p => p.getAttribute('d')),
        badge: badge ? { text: badge.textContent, flag: !!badge.querySelector('svg.card-gflag'), label: badge.getAttribute('aria-label') } : null,
        arrows: [...document.querySelectorAll('.card-gnum')].filter(b => b.textContent === '→').length,
      };
    });
    out.canvas = c;
    expect(c.dashed.length === 1 && /^M [\\d.-]+ [\\d.-]+ L [\\d.-]+ [\\d.-]+$/.test(c.dashed[0] || ''), 'canvas: the dashed leg to the destination should be one straight line: ' + JSON.stringify(c.dashed));
    expect(c.badge && c.badge.flag && c.badge.text === '' && !!c.badge.label, 'canvas: the destination should carry the flag mark: ' + JSON.stringify(c.badge));
    expect(c.arrows === 0, 'canvas: a → badge is still drawn');
    await page.screenshot({ path: path.join(S, 'shots', 'wherelead-canvas.png') });
    errors.push(...e.map(x => 'canvas: ' + x));
    await ctx.close();
  }
  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})();
`);
