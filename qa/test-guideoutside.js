// Also worth watching · outside the MCU (Notion "Guides: 'Outside the MCU'
// picks"; Figma ✅ 38 · Outside the MCU in guides, Andre 2026-12-20):
//   - a guide with picks (`outside` in guides.ts) ends with the section, after
//     Where it leads (desktop and phone); a guide without picks has none;
//   - the rows are not stops: no number, no Seen, the stop count unchanged;
//   - each row names the work, "year · type · studio" and its reason, and
//     opens the work's Details panel;
//   - First watch holds the picks that give away an unseen stop in one gray
//     row (Spider-Man: the five older Sony films, until No Way Home is Seen);
//     Rewatching, or No Way Home Seen, shows all seven;
//   - Portuguese names the section and the works in Portuguese.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8297; // regress/quick give each check its own port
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

  async function guide(id, { lang = 'en', phone = false, mode = 'rewatch', seen = [] } = {}) {
    const r = await ctxPage(browser, phone ? PHONE : DESK, "localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.lang.v1','" + lang + "');"
      + "localStorage.setItem('mcu.spoilers.v1','" + mode + "');"
      + "localStorage.setItem('mcu.promoted.v1', JSON.stringify((window.GUIDES || []).map(g => g.id)));");
    await r.page.clock.setFixedTime(new Date('2026-12-20T12:00:00'));
    await r.page.goto(URL0 + '/guides/' + id + '?view=list'); await ready(r.page);
    if (seen.length) await r.page.evaluate((ids) => ids.forEach(t => window.MCU_COLLECTION.setStatus(t, 'seen')), seen);
    await r.page.waitForSelector('.g-stop', { timeout: 8000 }).catch(() => {});
    await r.page.waitForTimeout(300);
    return r;
  }
  const READ = () => {
    const s = document.querySelector('.g-outside');
    const dest = document.querySelector('.g-dest-apart, .g-stops > :last-child');
    const all = [...document.querySelectorAll('.g-stop, .g-outside')];
    return {
      has: !!s,
      title: s ? s.querySelector('h2').textContent : null,
      note: s ? s.querySelector('.g-outside-note').textContent : null,
      picks: s ? [...s.querySelectorAll('.g-pick')].map(li => li.getAttribute('data-outside-id')) : [],
      names: s ? [...s.querySelectorAll('.g-pick .g-title')].map(e => e.textContent) : [],
      metas: s ? [...s.querySelectorAll('.g-pick .g-meta')].map(e => e.textContent) : [],
      held: s && s.querySelector('[data-held]') ? s.querySelector('[data-held]').innerText : null,
      numbered: s ? s.querySelectorAll('.g-num, .g-seen, [aria-pressed]').length : 0,
      afterStops: !!s && all.indexOf(s) === all.length - 1,
      afterDest: !!s && !!dest && !!(dest.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING),
      over: document.documentElement.scrollWidth > innerWidth,
    };
  };

  const CASES = [
    ['Doomsday, desktop', 'before-doomsday', {}, s => [
      [s.picks.join() === 'x-men-2000,x2,x-men-last-stand,x-men-days-of-future-past', 'picks ' + s.picks.join()],
      [s.title === 'Also worth watching · outside the MCU', 'title ' + s.title],
      [/^Fox's X-Men films/.test(s.note) && /not part of the 12 stops/.test(s.note), 'note ' + s.note],
      [s.metas[0] === '2000 · Film · 20th Century Fox · 1 h 44 min', 'meta ' + s.metas[0]],
      [s.afterDest, 'the section should come after Where it leads'],
    ]],
    ['Doomsday, phone', 'before-doomsday', { phone: true }, s => [
      [s.picks.length === 4, 'four picks, got ' + s.picks.length],
      [s.metas[0] === '2000 · Film · 20th Century Fox', 'phone meta ' + s.metas[0]],
      [s.afterDest, 'the section should come after Where it leads'],
    ]],
    ['Spider-Man, First watch', 'spider-man', { mode: 'first' }, s => [
      [s.picks.join() === 'into-the-spider-verse,across-the-spider-verse', 'shown ' + s.picks.join()],
      [!!s.held && /5 more films/.test(s.held) && /No Way Home/.test(s.held), 'held row ' + s.held],
    ]],
    ['Spider-Man, First watch, No Way Home Seen', 'spider-man', { mode: 'first', seen: ['no-way-home'] }, s => [
      [s.picks.length === 7 && !s.held, 'all seven should show: ' + s.picks.join() + ' held ' + s.held],
    ]],
    ['Spider-Man, Rewatching', 'spider-man', {}, s => [
      [s.picks.length === 7 && !s.held, 'all seven should show: ' + s.picks.join()],
    ]],
    // Its picks were Netflix's Daredevil and The Punisher, which are stops
    // since 2026-12-27.
    ['Street level, none left', 'street-level', {}, s => [[!s.has, 'no section expected']]],
    // Agent Carter was its pick; it's an MCU title since 2026-12-28.
    ['Captain America, none left', 'captain-america', {}, s => [[!s.has, 'no section expected']]],
    ['Spider-Man, Portuguese phone', 'spider-man', { lang: 'pt-BR', phone: true }, s => [
      [s.title === 'Também vale assistir · fora do MCU', 'title ' + s.title],
      [s.picks.length === 7, 'all seven should show: ' + s.picks.join()],
      [/Opcional: não faz parte das \\d+ paradas/.test(s.note) || /não fazem parte das \\d+ paradas/.test(s.note), 'note ' + s.note],
    ]],
    ['a guide without picks', 'iron-man', {}, s => [[!s.has, 'no section expected']]],
  ];
  for (const [name, id, opt, checks] of CASES) {
    const { ctx, page, errors: e } = await guide(id, opt);
    const s = await page.evaluate(READ);
    out[name] = s;
    if (s.has) expect(s.numbered === 0, name + ': a pick has a number or a Seen button');
    expect(!s.over, name + ': the page overflows sideways');
    for (const [ok, msg] of checks(s)) expect(ok, name + ': ' + msg);
    // A row opens the work's Details panel.
    if (name === 'Doomsday, desktop') {
      await page.click('.g-pick[data-outside-id="x2"] .g-pick-open');
      await page.waitForTimeout(600);
      out.opened = await page.evaluate(() => location.pathname);
      expect(out.opened === '/titles/x2', 'X2 should open its Details panel, got ' + out.opened);
    }
    e.forEach(x => errors.push(name + ': ' + x));
    await ctx.close();
  }

  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})();
`);
