// The Guides page landing (Notion "Guides page: the Catch up guides lead
// Collections, and a promoted guide says which release it prepares for";
// Andre, 2026-12-19: "The guides for Doomsdays and Secret war should be on the
// landing of the Guides page, on the collections section").
//   - Collections: the Catch up guides (event guides whose film or series is
//     still ahead or in theaters) are the first cards, the soonest release
//     first, unless one is the hero; then the shelves' order. Four cards, none
//     of them the hero's guide.
//   - The promoted guide names its release (✅ 37 · Promoted guide release,
//     B · v1): "Gets you ready for …, streaming Jan 13" under the hero's name
//     and blurb, the date in the kicker, the release ending the strip.
//   - Checked with the clock fixed: before Doomsday (Doomsday's guide is the
//     hero, Secret Wars leads Collections), the day after it opened (still the
//     hero while the film is in theaters, src/lib/in-theaters.ts; Notion
//     "Guides: the Doomsday guide follows the in-theaters rule"), the same day
//     with the Doomsday guide finished (the animated series guide is the
//     hero, both Catch up guides lead), and after it left theaters
//     (Doomsday's guide is a story guide again and doesn't lead). English and
//     Portuguese, desktop and a 375px phone.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8291; // regress/quick give each check its own port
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

  async function landing(lang, time, phone, finished) {
    const opts = phone ? { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true } : { viewport: { width: 1440, height: 900 } };
    const r = await ctxPage(browser, opts, "localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.lang.v1','" + lang + "');");
    await r.page.clock.setFixedTime(new Date(time));
    await r.page.goto(URL0 + '/guides'); await ready(r.page);
    if (finished) {
      // Every stop of that guide marked Seen, then the page again.
      await r.page.evaluate((id) => window.MCU_GUIDE.get(id).stops.forEach(s => window.MCU_COLLECTION.setStatus(s.id, 'seen')), finished);
      await r.page.reload(); await ready(r.page);
    }
    await r.page.waitForSelector('.g-collections .g-gcard', { timeout: 8000 }).catch(() => {});
    return r;
  }
  const READ = () => {
    const G = window.MCU_GUIDE;
    const byName = new Map(G.all().map(g => [G.name(g), g.id]));
    const hero = document.querySelector('.g-hero-title');
    return {
      hero: hero ? byName.get(hero.textContent) || hero.textContent : null,
      cards: [...document.querySelectorAll('.g-collections .g-gcard .g-card-open')].map(b => byName.get(b.textContent) || b.textContent),
      names: [...document.querySelectorAll('.g-collections .g-gcard .g-card-open')].map(b => b.textContent),
      over: document.documentElement.scrollWidth > innerWidth,
      ready: (document.querySelector('.g-hero-ready') || {}).textContent || null,
      kicker: (document.querySelector('.g-hero-kicker') || {}).textContent || null,
      dest: !!document.querySelector('.g-hero .g-strip > .g-hstop.dest:last-child'),
    };
  };
  const CASES = [
    ['before Doomsday', 'en', '2026-12-10T12:00:00', false, s => [
      [s.hero === 'before-doomsday', 'the hero should be the Doomsday guide, got ' + s.hero],
      [s.cards[0] === 'before-secret-wars', 'Secret Wars should lead Collections: ' + s.cards.join(', ')],
    ]],
    ['the day after Doomsday', 'en', '2026-12-19T12:00:00', false, s => [
      [s.hero === 'before-doomsday', 'the Doomsday guide should stay the hero while the film is in theaters, got ' + s.hero],
      [s.cards[0] === 'before-secret-wars', 'Secret Wars should lead Collections: ' + s.cards.join(', ')],
    ]],
    ['the day after Doomsday, Portuguese phone', 'pt-BR', '2026-12-19T12:00:00', true, s => [
      [s.hero === 'before-doomsday', 'the Doomsday guide should stay the hero while the film is in theaters, got ' + s.hero],
      [s.names[0] === 'Prepare-se para Vingadores: Guerras Secretas', 'names ' + s.names.slice(0, 2).join(' | ')],
    ]],
    ['the day after Doomsday, its guide finished', 'en', '2026-12-19T12:00:00', false, s => [
      [s.hero === 'animated', 'the hero should be the animated series guide, got ' + s.hero],
      [s.cards[0] === 'before-doomsday' && s.cards[1] === 'before-secret-wars', 'the two Catch up guides should lead Collections, soonest first: ' + s.cards.join(', ')],
      [s.names[0] === 'Catch up before Avengers: Doomsday', 'name ' + s.names[0]],
      [s.ready === 'Gets you ready for Your Friendly Neighborhood Spider-Man Season 2, streaming Jan 13', 'ready line ' + s.ready],
      [s.kicker === 'Coming up · Jan 13', 'kicker ' + s.kicker],
      [s.dest, 'the strip should end with the release'],
    ]],
    ['the day after Doomsday, its guide finished, Portuguese phone', 'pt-BR', '2026-12-19T12:00:00', true, s => [
      [s.cards[0] === 'before-doomsday' && s.cards[1] === 'before-secret-wars', 'the two Catch up guides should lead Collections: ' + s.cards.join(', ')],
      [s.names[0] === 'Prepare-se para Vingadores: Doutor Destino' && s.names[1] === 'Prepare-se para Vingadores: Guerras Secretas', 'names ' + s.names.slice(0, 2).join(' | ')],
      [/^Prepara você para Seu Amigão da Vizinhança: Homem-Aranha/.test(s.ready || '') && /no streaming em 13 de jan/.test(s.ready || ''), 'ready line ' + s.ready],
    ]],
    ['after it left theaters', 'en', '2027-01-20T12:00:00', false, s => [
      [s.cards[0] === 'before-secret-wars', 'Secret Wars should lead once Doomsday is a story guide: ' + s.cards.join(', ')],
      // From here it's a story guide: it shows by its shelf (Stories comes
      // first) under its new name, not as a Catch up guide.
      [s.cards.indexOf('before-doomsday') === -1 || s.names[s.cards.indexOf('before-doomsday')] === 'The road to Avengers: Doomsday', 'the Doomsday guide should read as the road to Doomsday: ' + s.names.join(' | ')],
    ]],
  ];
  for (const [name, lang, time, phone, checks] of CASES) {
    const { ctx, page, errors: e } = await landing(lang, time, phone, /guide finished/.test(name) ? 'before-doomsday' : null);
    const s = await page.evaluate(READ);
    out[name] = s;
    expect(s.cards.length === 4, name + ': Collections should show four cards, got ' + s.cards.length);
    expect(!s.hero || s.cards.indexOf(s.hero) === -1, name + ': the hero guide should not repeat in Collections: ' + s.hero);
    expect(new Set(s.cards).size === s.cards.length, name + ': a card shows twice: ' + s.cards.join(', '));
    expect(!s.over, name + ': the page overflows sideways');
    for (const [ok, msg] of checks(s)) expect(ok, name + ': ' + msg);
    e.forEach(x => errors.push(name + ': ' + x));
    await ctx.close();
  }

  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})();
`);
