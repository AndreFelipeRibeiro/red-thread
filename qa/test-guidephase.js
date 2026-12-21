// The guide page's facts beside About this guide (Notion "Guide page: the
// facts beside About this guide", V6 Batch 7; Explorations 18, A v1; Andre,
// 2026-12-06) and the Doomsday guide's dated states (Notion "Doomsday guide:
// Now in theaters from release day, then After Doomsday by date").
//   - Facts (desktop, 1440 / 1100 / 900, English and Portuguese, the guides
//     with the longest values): one fact per line, in a column on the right of
//     the About text, at least 64 px from it, inside the page, no overflow.
//     Phones show no facts row.
//   - Dated states, with the clock fixed:
//       before release: an event guide, "Event guide · Dec 18", counting down;
//       December 17 in Portuguese (Brazil's release day) and December 20 in
//       English: "In theaters now" in the kicker and the ticker, the now
//       words, For "…, in theaters since Dec 18", Updated the release day,
//       Where it leads "In theaters now · since …";
//       from the day the film leaves theaters (src/lib/in-theaters.ts, the
//       rule Search follows: January 17, 2027 in English, January 16 in
//       Portuguese): "The road to Avengers: Doomsday", a story guide on the
//       Stories shelf, no countdown, For "Avengers: Doomsday (2026)",
//       Updated January 17, 2027, Where it leads "Released …".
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

  // ---- Doomsday's dated states ----------------------------------------------
  const STATE = () => {
    const g = window.MCU_GUIDE.get('before-doomsday');
    const fact = (k) => { const dt = [...document.querySelectorAll('.g-desk .g-facts dt')].find(e => e.textContent === k); return dt ? dt.nextElementSibling.textContent : null; };
    const t = document.querySelector('.g-actions .g-ticker');
    return {
      phase: window.MCU_guidePhase(g), group: g.group,
      kicker: (document.querySelector('.g-head .g-kind') || {}).textContent || null,
      title: window.MCU_GUIDE.name(g), blurb: (document.querySelector('.g-head .g-blurb') || {}).textContent || null,
      about: (document.querySelector('.g-desk .g-about-text') || {}).textContent || '',
      ticker: t ? (t.querySelector('.g-ticker-now, .g-ticker-today') || {}).textContent || t.dataset.moment : null,
      release: (document.querySelector('.g-desk .g-dest .g-release') || {}).textContent || null,
      facts: [...document.querySelectorAll('.g-desk .g-facts dt')].map(e => e.textContent + ': ' + e.nextElementSibling.textContent),
      forFact: fact(document.documentElement.lang.startsWith('pt') ? 'Para' : 'For'),
      updated: fact(document.documentElement.lang.startsWith('pt') ? 'Atualizado' : 'Updated'),
    };
  };
  const CASES = [
    ['before release', 'en', '2026-12-10T12:00:00', s => [
      [s.phase === null && s.group === 'coming', 'an event guide with no dated state'],
      [s.kicker === 'Event guide · Dec 18', 'kicker ' + s.kicker],
      [s.title === 'Catch up before Avengers: Doomsday', 'title ' + s.title],
      [s.ticker === 'count', 'counting down, got ' + s.ticker],
      [/in theaters Dec 18/.test(s.forFact || ''), 'For ' + s.forFact],
    ]],
    ['English on Brazil\\'s release day', 'en', '2026-12-17T12:00:00', s => [
      [s.phase === null, 'English is still counting on December 17: ' + s.phase],
    ]],
    ['Portuguese on release day', 'pt-BR', '2026-12-17T12:00:00', s => [
      [s.phase === 'now', 'phase ' + s.phase],
      [s.kicker === 'Guia de evento · Nos cinemas', 'kicker ' + s.kicker],
      [s.ticker === 'Hoje nos cinemas', 'ticker ' + s.ticker],
      [/já nos cinemas/.test(s.blurb || ''), 'blurb ' + s.blurb],
      [/nos cinemas desde 17 de dezembro/.test(s.about), 'About ' + s.about.slice(0, 80)],
    ]],
    ['in theaters', 'en', '2026-12-20T12:00:00', s => [
      [s.phase === 'now' && s.group === 'coming', 'phase ' + s.phase + ' group ' + s.group],
      [s.kicker === 'Event guide · In theaters now', 'kicker ' + s.kicker],
      [s.title === 'Catch up before Avengers: Doomsday', 'title ' + s.title],
      [s.ticker === 'In theaters now', 'ticker ' + s.ticker],
      [/now in theaters/.test(s.blurb || ''), 'blurb ' + s.blurb],
      [/in theaters since December 18/.test(s.about), 'About ' + s.about.slice(0, 80)],
      [s.forFact === 'Doomsday, in theaters since Dec 18', 'For ' + s.forFact],
      [s.updated === 'December 18, 2026', 'Updated ' + s.updated],
      [/^In theaters now · since /.test(s.release || ''), 'Where it leads ' + s.release],
    ]],
    ['in theaters, Portuguese', 'pt-BR', '2026-12-20T12:00:00', s => [
      [s.ticker === 'Já nos cinemas', 'ticker ' + s.ticker],
      [/^Nos cinemas · desde /.test(s.release || ''), 'Where it leads ' + s.release],
      [s.updated === '17 de dezembro de 2026', 'Updated ' + s.updated],
    ]],
    ['the last day in theaters', 'en', '2027-01-16T23:00:00', s => [
      [s.phase === 'now', 'phase ' + s.phase],
    ]],
    ['Portuguese, the day it leaves theaters in Brazil', 'pt-BR', '2027-01-16T12:00:00', s => [
      [s.phase === 'after', 'phase ' + s.phase],
      [s.updated === '16 de janeiro de 2027', 'Updated ' + s.updated],
    ]],
    ['after the spoiler window', 'en', '2027-01-20T12:00:00', s => [
      [s.phase === 'after' && s.group === 'stories', 'phase ' + s.phase + ' group ' + s.group],
      [s.kicker === 'Story guide', 'kicker ' + s.kicker],
      [s.title === 'The road to Avengers: Doomsday', 'title ' + s.title],
      [s.ticker === null, 'no countdown, got ' + s.ticker],
      [s.blurb === 'The twelve films and series that led to Avengers: Doomsday, in order.', 'blurb ' + s.blurb],
      [/^For anyone who has seen Avengers: Doomsday/.test(s.about), 'About ' + s.about.slice(0, 80)],
      [s.forFact === 'Avengers: Doomsday (2026)', 'For ' + s.forFact],
      [s.updated === 'January 17, 2027', 'Updated ' + s.updated],
      [/^Released /.test(s.release || ''), 'Where it leads ' + s.release],
    ]],
    ['after the spoiler window, Portuguese', 'pt-BR', '2027-01-20T12:00:00', s => [
      [s.kicker === 'Guia de história', 'kicker ' + s.kicker],
      [s.title === 'O caminho até Vingadores: Doutor Destino', 'title ' + s.title],
      [s.forFact === 'Vingadores: Doutor Destino (2026)', 'For ' + s.forFact],
    ]],
  ];
  for (const [name, lang, time, checks] of CASES) {
    const { ctx, page, errors: e } = await guidePage('before-doomsday', lang, 1440, time);
    const s = await page.evaluate(STATE);
    out[name] = s;
    for (const [ok, msg] of checks(s)) expect(ok, name + ': ' + msg);
    e.forEach(x => errors.push(name + ': ' + x));
    await ctx.close();
  }
  // On the Guides page after the window, it sits on the Stories shelf.
  {
    const { ctx, page } = await ctxPage(browser, { viewport: { width: 1440, height: 900 } }, "localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.lang.v1','en');");
    await page.clock.setFixedTime(new Date('2027-01-20T12:00:00'));
    await page.goto(URL0 + '/guides'); await ready(page);
    out.shelf = await page.evaluate(() => {
      const card = [...document.querySelectorAll('[data-guide-id="before-doomsday"], [data-guide="before-doomsday"]')][0];
      const sec = card && card.closest('section');
      return { found: !!card, shelf: sec ? (sec.querySelector('h2, h3') || {}).textContent : null, text: card ? card.textContent.slice(0, 80) : null };
    });
    expect(!out.shelf.found || /stor/i.test(out.shelf.shelf || ''), 'after the window the guide should sit on the Stories shelf: ' + JSON.stringify(out.shelf));
    await ctx.close();
  }

  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})();
`);
