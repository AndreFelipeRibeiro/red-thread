// Search finds the MCU's characters by their hero names, in both languages
// (Notion "Search: "feiticeira escarlate" doesn't find Wanda";
// src/data/hero-names.ts):
// - every hero name on the list, English and Portuguese, finds its character;
// - "quem faz a feiticeira escarlate" finds Wanda, and "who plays iron man"
//   puts Tony Stark ahead of the films;
// - a film with that name still leads ("iron man"), the character after it,
//   and the page behind keeps to the films; with no such film the page shows
//   the character's titles, named in the box or one letter off;
// - part of a hero name adds no one to another name ("thor" isn't also Jane);
// - First watch holds a hero name a title gives away ("winter soldier"
//   doesn't say Bucky) until that title is Seen.
const QA_PORT = +process.env.PORT || 8187; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
const HERO = require('fs').readFileSync(__dirname + '/../src/data/hero-names.ts', 'utf8').split('\n').flatMap(line => {
  const id = (/^  '?([a-z0-9-]+)'?: \[\{/.exec(line) || [])[1];
  if (!id) return [];
  return [...line.matchAll(/en: '([^']+)', 'pt-BR': '([^']+)'/g)].flatMap(m => [...new Set([m[1], m[2]])].map(name => ({ id, name })));
});
eval(head + `
const ART = "Object.defineProperty(window, 'MEDIA', { configurable: true, set(v) { v.posters = {}; this.__m = v; }, get() { return this.__m; } });";
const MODE = m => "localStorage.setItem('mcu.spoilers.v1', '" + m + "');";
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}, errors = [];
  const rows = page => page.evaluate(() => [...document.querySelectorAll('.ss-item')].map(li => li.dataset.kind + ':' + li.querySelector('.ss-main').textContent));
  const ask = async (page, q) => { await page.locator('.search-wrap input').fill(q); await page.waitForTimeout(40); return rows(page); };
  const count = async (page) => { await page.waitForTimeout(600); return page.evaluate(() => (document.querySelector('.ctx-count') || {}).textContent || ''); };
  const open = async (seed, locale) => {
    const x = await ctxPage(browser, { viewport: { width: 1280, height: 900 }, ...(locale ? { locale } : {}) }, ART + seed);
    await x.page.goto('http://127.0.0.1:' + QA_PORT + '/'); await require('./ready').appReady(x.page);
    await x.page.locator('.search-wrap input').click();
    return x;
  };
  const same = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) errors.push(what + ': ' + JSON.stringify(got) + ', not ' + JSON.stringify(want)); };

  // Every hero name, in the language it isn't shown in too.
  const all = async (locale) => {
    const { ctx, page, errors: e } = await open(SEED + MODE('rewatch'), locale);
    const label = await page.evaluate(ids => Object.fromEntries(ids.map(id => [id, window.MCU_I18N.charName((window.CHARACTERS[id] || {}).prime || id)])), HERO.map(h => h.id));
    const missed = [];
    for (const h of HERO) if (!(await ask(page, h.name)).includes('character:' + label[h.id])) missed.push(h.name + ' (' + h.id + ')');
    if (missed.length) errors.push((locale || 'en') + ': these hero names do not find their character: ' + missed.join(', '));
    const x = { names: HERO.length, missed };
    if (locale) {
      x.wanda = await ask(page, 'feiticeira escarlate'); x.wandaCount = await count(page);
      x.quem = await ask(page, 'quem faz a feiticeira escarlate');
      x.near = await ask(page, 'feiticera escarlate'); x.nearCount = await count(page);
      same('pt "feiticeira escarlate"', x.wanda, ['character:Wanda Maximoff']);
      same('pt "quem faz a feiticeira escarlate"', x.quem, ['character:Wanda Maximoff']);
      same('pt "feiticera escarlate"', x.near, ['character:Wanda Maximoff']);
      const n = await page.evaluate(() => window.TITLES.filter(t => t.cast.includes('wanda')).length + ' de ' + window.TITLES.length);
      same('pt "feiticeira escarlate" on the page', x.wandaCount, n);
      same('pt "feiticera escarlate" on the page', x.nearCount, n);
    } else {
      x.soldier = await ask(page, 'winter soldier');
      if (!x.soldier.includes('character:Bucky Barnes')) errors.push('Rewatching "winter soldier": no Bucky Barnes: ' + x.soldier.join(', '));
    }
    errors.push(...e.map(m => (locale || 'en') + ': ' + m)); await ctx.close();
    return x;
  };
  // First watch, nothing Seen.
  const first = async () => {
    const { ctx, page, errors: e } = await open(MODE('first') + "localStorage.setItem('mcu.welcome.v1', 'test');");
    const x = {};
    x.soldier = await ask(page, 'winter soldier');
    if (x.soldier.some(r => r.includes('Bucky'))) errors.push('First watch "winter soldier" gives Bucky away: ' + x.soldier.join(', '));
    x.wiccan = await ask(page, 'wiccan');
    if (x.wiccan.some(r => r.includes('Billy'))) errors.push('First watch "wiccan" gives Billy away: ' + x.wiccan.join(', '));
    x.witch = await ask(page, 'scarlet witch'); same('"scarlet witch"', x.witch, ['character:Wanda Maximoff']);
    x.iron = await ask(page, 'iron man'); x.ironCount = await count(page);
    const film = x.iron.indexOf('title:Iron Man'), tony = x.iron.indexOf('character:Tony Stark');
    if (film === -1 || tony < film) errors.push('"iron man": Tony Stark is not after the film: ' + x.iron.join(', '));
    if (!/^3 of /.test(x.ironCount)) errors.push('"iron man": the page shows ' + x.ironCount + ', not its three films');
    x.thor = (await ask(page, 'thor')).filter(r => r.startsWith('character:')); same('"thor" characters', [...new Set(x.thor)], ['character:Thor']); // one row per performer
    x.plays = await ask(page, 'who plays iron man'); same('"who plays iron man" first', x.plays[0], 'character:Tony Stark');
    errors.push(...e.map(m => 'first watch: ' + m)); await ctx.close();
    return x;
  };
  [out.en, out.pt, out.first] = await Promise.all([all(null), all('pt-BR'), first()]);
  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message.split('\\n')[0]); process.exit(1); });
`);
