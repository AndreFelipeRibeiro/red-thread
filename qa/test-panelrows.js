// The Guide panel and sheet's stops, and the Character panel's appearances
// (Notion "Guide panel and sheet: bring the poster closer to the stop number",
// V6 Batch 4; A · v1, Andre 2026-12-03: "Let's go with: A · v1 · fit the
// column, gap 8", and on the Character panel "Yes, match it"; library: Panel
// row). In every row:
//   - the number column is as wide as the list's longest number (1ch a digit),
//     so a 12-stop guide or an 11-appearance character takes two digits, a
//     5-appearance one takes one, and no number spills out of it;
//   - the poster sits 8 px after it (gap-2; 9 px on phones, root 18 px);
//   - the numbers line up with the list's heading.
// Desktop drawer and phone sheet, English and Portuguese.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8263; // regress/quick give each check its own port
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
  const PHONE = { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true };
  const DESK = { viewport: { width: 1440, height: 900 } };

  // Each row's number box against its poster and the heading; 1ch is read
  // from the number's own font.
  const ROWS = ([scope, row, num, heading]) => {
    const rows = [...document.querySelectorAll(scope + ' ' + row)];
    const h = document.querySelector(scope + ' ' + heading);
    if (!rows.length) return null;
    const first = rows[0].querySelector(num);
    const probe = document.createElement('span');
    probe.textContent = '0'; probe.style.cssText = 'position:absolute;visibility:hidden;font:inherit;font-variant-numeric:tabular-nums';
    first.appendChild(probe);
    const ch = probe.getBoundingClientRect().width; probe.remove();
    return {
      ch: Math.round(ch * 10) / 10,
      headingLeft: h ? Math.round(h.getBoundingClientRect().left) : null,
      rows: rows.map(r => {
        const n = r.querySelector(num), p = n.nextElementSibling;
        const nr = n.getBoundingClientRect(), pr = p.getBoundingClientRect();
        return { text: n.textContent, w: Math.round(nr.width * 10) / 10, left: Math.round(nr.left), gap: Math.round((pr.left - nr.right) * 10) / 10, spill: n.scrollWidth > Math.ceil(nr.width) + 1 };
      }),
    };
  };
  const check = (m, where, digits, gap) => {
    expect(!!m, where + ': no rows');
    if (!m) return;
    const bad = m.rows.filter(r => Math.abs(r.w - digits * m.ch) > 1 || Math.abs(r.gap - gap) > 0.6 || r.spill);
    expect(!bad.length, where + ': the number column is not ' + digits + 'ch wide with ' + gap + ' px to the poster: ' + JSON.stringify(bad.slice(0, 3)) + ' (1ch = ' + m.ch + ')');
    if (m.headingLeft != null) expect(m.rows.every(r => Math.abs(r.left - m.headingLeft) <= 1), where + ': the numbers do not line up with the heading: ' + JSON.stringify({ heading: m.headingLeft, lefts: [...new Set(m.rows.map(r => r.left))] }));
  };
  const GUIDE = ['.drawer.open', '.g-panel-stop', '.g-panel-num', '#g-panel-stops'];
  const CHAR = (scope) => [scope, '.c-panel-title', '.c-panel-num', '#c-panel-titles'];

  for (const lang of ['en', 'pt-BR']) {
    // ---- Desktop: the Guide panel (12 stops: two digits) --------------------
    {
      const { ctx, page, errors: e } = await ctxPage(browser, DESK, SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
      await page.goto(URL0 + '/?guide=before-doomsday'); await ready(page);
      await page.waitForSelector('.drawer.open .g-panel-stop', { timeout: 8000 }).catch(() => {});
      const m = await page.evaluate(ROWS, GUIDE);
      out['desktop guide ' + lang] = m && { ch: m.ch, rows: m.rows.length, first: m.rows[0], last: m.rows[m.rows.length - 1] };
      check(m, 'desktop guide panel ' + lang, 2, 8);
      expect(m && m.rows.length === 12, 'desktop guide panel ' + lang + ': expected 12 stops');
      // ---- the Character panel: T'Challa (5 appearances: one digit) and
      // Peter Parker (11: two digits)
      for (const [id, digits] of [['tchalla', 1], ['peter', 2]]) {
        await page.goto(URL0 + '/characters/' + id); await ready(page);
        await page.waitForSelector('.drawer .c-panel-title', { timeout: 8000 }).catch(() => {});
        const c = await page.evaluate(ROWS, CHAR('.drawer'));
        out['desktop ' + id + ' ' + lang] = c && { ch: c.ch, rows: c.rows.length, first: c.rows[0], last: c.rows[c.rows.length - 1] };
        check(c, 'desktop character panel ' + id + ' ' + lang, digits, 8);
      }
      errors.push(...e.map(x => 'desktop ' + lang + ': ' + x));
      await ctx.close();
    }
    // ---- Phones: the Character sheet (lands open on a character link) and the
    // guide sheet (the dock's grabber unfolds it)
    {
      const { ctx, page, errors: e } = await ctxPage(browser, PHONE, SEED + "localStorage.setItem('mcu.lang.v1','" + lang + "');");
      await page.goto(URL0 + '/characters/peter'); await ready(page); await page.waitForTimeout(600);
      const c = await page.evaluate(ROWS, CHAR('.m-unfold'));
      out['phone peter ' + lang] = c && { ch: c.ch, rows: c.rows.length, first: c.rows[0], last: c.rows[c.rows.length - 1] };
      check(c, 'phone character sheet ' + lang, 2, 9);
      await page.goto(URL0 + '/?view=spatial&guide=before-doomsday'); await ready(page); await page.waitForTimeout(900);
      const grab = page.locator('.g-dock .m-grabber').first();
      if (await grab.count()) { await grab.tap(); await page.waitForTimeout(900); }
      const g = await page.evaluate(ROWS, ['.m-unfold', '.g-panel-stop', '.g-panel-num', '#g-panel-stops']);
      out['phone guide ' + lang] = g && { ch: g.ch, rows: g.rows.length, first: g.rows[0], last: g.rows[g.rows.length - 1] };
      check(g, 'phone guide sheet ' + lang, 2, 9);
      await page.screenshot({ path: path.join(S, 'shots', 'panelrows-phone-' + lang + '.png') });
      errors.push(...e.map(x => 'phone ' + lang + ': ' + x));
      await ctx.close();
    }
  }
  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})();
`);
