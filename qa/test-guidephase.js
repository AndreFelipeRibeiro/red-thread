// The guide page's facts beside About this guide (Notion "Guide page: the
// facts beside About this guide", V6 Batch 7; Explorations 18, A v1; Andre,
// 2026-12-06): on desktop (1440 / 1100 / 900, English and Portuguese, the
// guides with the longest values), one fact per line, in a column on the
// right of the About text, at least 64 px from it, inside the page, no
// overflow. Phones show no facts row.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8266; // regress/quick give each check its own port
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

  async function guidePage(id, lang, width, time, phone = false) {
    const opts = phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width, height: 900 } };
    const r = await ctxPage(browser, opts, "localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.lang.v1','" + lang + "');");
    if (time) await r.page.clock.setFixedTime(new Date(time));
    await r.page.goto(URL0 + '/guides/' + id + (phone ? '' : '?view=list')); await ready(r.page);
    await r.page.waitForSelector(phone ? '.g-head' : '.g-desk .g-about', { timeout: 8000 }).catch(() => {});
    return r;
  }

  // ---- The facts column ----------------------------------------------------
  const FACTS = () => {
    const dl = document.querySelector('.g-desk .g-facts'), text = document.querySelector('.g-desk .g-about-text');
    if (!dl || !text) return { missing: true };
    const d = dl.getBoundingClientRect(), t = text.getBoundingClientRect(), box = document.querySelector('.g-desk .step-sizes').getBoundingClientRect();
    const dts = [...dl.querySelectorAll('dt')], dds = [...dl.querySelectorAll('dd')];
    const tops = new Set(dts.map(e => Math.round(e.getBoundingClientRect().top)));
    return {
      n: dts.length, rows: tops.size, gap: Math.round(d.left - t.right), top: Math.round(d.top - t.top),
      inside: d.right <= box.right + 0.5, textW: Math.round(t.width),
      over: dds.some(e => e.scrollWidth > e.clientWidth + 1), docOver: document.documentElement.scrollWidth > innerWidth,
    };
  };
  for (const lang of ['en', 'pt-BR']) {
    for (const width of [1440, 1100, 900]) {
      for (const id of ['before-doomsday', 'loki', 'before-secret-wars']) {
        const key = 'facts ' + id + ' ' + width + ' ' + lang;
        const { ctx, page, errors: e } = await guidePage(id, lang, width, '2026-12-06T12:00:00');
        const m = await page.evaluate(FACTS);
        out[key] = m;
        if (m.missing) expect(false, key + ': no facts or About text');
        else {
          expect(m.n >= 3 && m.rows === m.n, key + ': each fact should sit on its own line: ' + JSON.stringify(m));
          expect(m.gap >= 64, key + ': the facts should sit at least 64 px right of the About text, not ' + m.gap);
          expect(Math.abs(m.top) <= 4, key + ': the facts should start level with the About text: ' + m.top);
          expect(m.inside && !m.over && !m.docOver, key + ': the facts overflow: ' + JSON.stringify(m));
          expect(m.textW >= 430, key + ': the About text is too narrow: ' + m.textW);
        }
        e.forEach(x => errors.push(key + ': ' + x));
        await ctx.close();
      }
    }
  }
  {
    const { ctx, page } = await guidePage('before-doomsday', 'en', 390, '2026-12-06T12:00:00', true);
    out.phone = await page.evaluate(() => ({ facts: !!document.querySelector('.g-facts'), about: !!document.querySelector('.g-about'), more: !!document.querySelector('.g-about-more') }));
    expect(out.phone.about && out.phone.more && !out.phone.facts, 'phone: About folded with Read more and no facts: ' + JSON.stringify(out.phone));
    await ctx.close();
  }

  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})();
`);
