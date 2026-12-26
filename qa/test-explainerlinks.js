// Links to the Explainers from the pages they cover (Notion "Explainers: link
// them from the title, character and guide pages they cover", V7 Batch 8;
// Explorations "46 · Explainer links", A):
// - the rule (src/lib/explainer-links.ts) over the whole catalog: an Explainer
//   about someone is the first link on their page and on each of their guides;
//   one about Earths is linked from a title, a character and a guide; two at
//   most anywhere. A new Explainer that no page links to fails here;
// - First watch: a page never gets a link that gives its title away (The
//   Marvels and Thunderbolts* have none until they're Seen), and every link
//   First watch shows, Rewatching shows too, or something ahead of it;
// - "More explainers" is two others, never the one its own banner names;
// - the rows as drawn: what the rule says, in both languages, on a title, a
//   character and a guide, desktop and phone; under the plot or the About;
// - a row opens its Explainer with nothing left over it, its heading focused,
//   and Back returns to the section it was on, what the link was in open again;
// - search finds the Earths guide by someone who lives on one of its Earths
//   (Miles Morales), below their own row.
const QA_PORT = +process.env.PORT || 8512; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
const load = async (file) => {
  const { rolldown } = require(path.join(SITE, 'node_modules/rolldown'));
  const b = await rolldown({ input: path.join(SITE, file), logLevel: 'silent' });
  const { output } = await b.generate({ format: 'cjs' });
  const m = { exports: {} };
  new Function('module', 'exports', output[0].code)(m, m.exports);
  return m.exports;
};
const pref = (lang, mode) => "localStorage.setItem('mcu.lang.v1', '" + lang + "'); localStorage.setItem('mcu.spoilers.v1', '" + mode + "'); localStorage.setItem('mcu.welcome.v1', 'x');";
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const errors = [], out = {};
  const HOME = 'http://127.0.0.1:' + QA_PORT;
  const { EXPLAINERS } = await load('src/data/explainers-data.ts');
  const { explainersFor, relatedExplainers, LINKS_PER_PAGE } = await load('src/lib/explainer-links.ts');
  const DESKTOP = { viewport: { width: 1440, height: 900 } }, PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
  const start = async (where, lang, mode, url) => {
    const ctx = await browser.newContext(where), page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror', e => errors.push(url + ': ' + e.message));
    await page.addInitScript(pref(lang, mode));
    await page.goto(HOME + url);
    await page.waitForFunction(() => window.TITLES && window.GUIDES && window.CHARACTERS && window.MCU_openExplainer);
    return { ctx, page };
  };

  // The rule, over the catalog the app itself reads.
  const first = await start(DESKTOP, 'en', 'first', '/guides');
  const cat = await first.page.evaluate(() => JSON.parse(JSON.stringify({ titles: window.TITLES, characters: window.CHARACTERS, guides: window.GUIDES })));
  await first.ctx.close();
  const FIRST = needs => !needs || !needs.length, ALL = () => true;
  const ids = (page, open) => explainersFor(page, EXPLAINERS, cat, open).map(e => e.id);
  const pages = [...cat.titles.map(t => ({ kind: 'title', id: t.id })), ...Object.keys(cat.characters).map(id => ({ kind: 'char', id })), ...cat.guides.map(g => ({ kind: 'guide', id: g.id }))];
  const on = {};
  pages.forEach(p => {
    const a = ids(p, FIRST), b = ids(p, ALL);
    if (a.length > LINKS_PER_PAGE || b.length > LINKS_PER_PAGE) errors.push(p.kind + ' ' + p.id + ' has more than ' + LINKS_PER_PAGE + ' links');
    a.forEach(id => { ((on[id] ||= {})[p.kind] ||= []).push(p.id); if (!b.includes(id) && b.length < LINKS_PER_PAGE) errors.push(p.kind + ' ' + p.id + ': Rewatching loses ' + id); });
  });
  EXPLAINERS.forEach(ex => {
    if (ex.subject) {
      const who = ex.subject.char;
      if (ids({ kind: 'char', id: who }, FIRST)[0] !== ex.id) errors.push(ex.id + ' is not the first link on the page of its subject, ' + who);
      cat.guides.filter(g => g.character === who).forEach(g => { if (ids({ kind: 'guide', id: g.id }, FIRST)[0] !== ex.id) errors.push(ex.id + ' is not the first link on the guide ' + g.id); });
    } else if (!ex.skyline) {
      // The complete guide (skyline) covers every title alike, so none links to it.
      ['title', 'char', 'guide'].forEach(k => { if (!on[ex.id] || !on[ex.id][k]) errors.push('no ' + k + ' page links to ' + ex.id + ' in First watch'); });
    }
    const more = relatedExplainers(ex, EXPLAINERS, cat), banners = ex.chapters.flatMap(c => c.blocks.flatMap(b => b.banner || []));
    if (more.length !== 2 || more.some(e => e.id === ex.id || banners.includes(e.id))) errors.push('More explainers on ' + ex.id + ': ' + more.map(e => e.id));
  });
  ['marvels', 'thunderbolts'].forEach(id => {
    if (ids({ kind: 'title', id }, FIRST).length) errors.push(id + ' gives away in First watch that it reaches another Earth');
    if (!ids({ kind: 'title', id }, ALL).length) errors.push(id + ' has no link once it may be told');
  });
  out.linked = Object.fromEntries(Object.entries(on).map(([id, k]) => [id, Object.fromEntries(Object.entries(k).map(([a, b]) => [a, b.length]))]));

  // The rows, as drawn.
  const ROW = '[data-explainer-link]';
  const drawn = async (where, lang, mode, url, page, opens) => {
    const tag = [url, lang, mode, where === PHONE ? 'phone' : 'desktop'].join(' ');
    const o = await start(where, lang, mode, url), p = o.page;
    try {
      const want = ids(page, mode === 'rewatch' ? ALL : FIRST).map(id => EXPLAINERS.find(e => e.id === id));
      if (want.length) await p.locator(ROW).filter({ visible: true }).first().waitFor();
      else await p.waitForTimeout(2500);
      // The panel has slid in.
      if (want.length) await p.waitForFunction(sel => { const r = [...document.querySelectorAll(sel)].find(x => x.getClientRects().length).getBoundingClientRect(), k = Math.round(r.left) + '/' + Math.round(r.top), same = window.__at === k; window.__at = k; return same && r.right <= innerWidth + 1; }, ROW, { polling: 200 }).catch(() => {});
      const got = await p.evaluate(sel => [...document.querySelectorAll(sel)].filter(x => x.getClientRects().length).map(x => {
        const r = x.getBoundingClientRect(), before = document.querySelector('.drawer.open .td-synopsis, .m-sheet .td-synopsis, #c-panel-about, .g-about, #g-panel-about');
        return { id: x.dataset.explainerLink, text: x.innerText.split('\\n').map(s => s.trim()).filter(Boolean), tall: r.height, under: !!before && !!(before.compareDocumentPosition(x) & 4), wide: r.right <= innerWidth + 1 };
      }), ROW);
      const kind = lang === 'pt-BR' ? 'Explicativo' : 'Explainer';
      if (JSON.stringify(got.map(g => [g.id, ...g.text])) !== JSON.stringify(want.map(e => [e.id, e.title[lang], kind]))) errors.push(tag + ' shows ' + JSON.stringify(got.map(g => g.text)) + ', not ' + want.map(e => e.title[lang]));
      if (got.some(g => g.tall < 44 || !g.wide || !g.under)) errors.push(tag + ': a row is small, cut off or not under the text: ' + JSON.stringify(got));
      if (opens && want.length) {
        const row = p.locator(ROW).filter({ visible: true }).first();
        await row.scrollIntoViewIfNeeded();
        const where2 = () => ({ guides: !!document.querySelector('.g-page, .g-desk, .g-scroll'), row: [...document.querySelectorAll('[data-explainer-link]')].some(x => x.getClientRects().length) });
        const from = await p.evaluate(where2);
        await row.click();
        await p.locator('[data-explainer="' + want[0].id + '"]').waitFor();
        await p.waitForFunction(() => document.activeElement && document.activeElement.tagName === 'H1');
        await p.waitForTimeout(500);
        const over = await p.evaluate(() => [...document.querySelectorAll('.drawer.open, .m-sheet')].filter(x => x.getClientRects().length).length);
        if (over) errors.push(tag + ': something stays open over the Explainer');
        await p.goBack();
        // The section it was on, with the panel, sheet or guide open again.
        await p.waitForFunction(() => !document.querySelector('[data-explainer]'));
        await p.locator(ROW).filter({ visible: true }).first().waitFor().catch(() => errors.push(tag + ': Back does not open what the link was in'));
        const back = await p.evaluate(where2);
        if (JSON.stringify(back) !== JSON.stringify(from)) errors.push(tag + ': Back lands somewhere else: ' + JSON.stringify([from, back]));
        const view = await p.evaluate(() => new URLSearchParams(location.search).get('view'));
        if (view === 'guides') errors.push(tag + ': Back stays in Guides');
      }
    } catch (e) { errors.push(tag + ': ' + e.message.split('\\n')[0]); }
    await o.ctx.close();
  };
  const T = id => ({ kind: 'title', id }), C = id => ({ kind: 'char', id }), G = id => ({ kind: 'guide', id });
  const jobs = [
    () => drawn(DESKTOP, 'en', 'first', '/titles/thor-dark-world', T('thor-dark-world'), true),
    () => drawn(PHONE, 'en', 'first', '/titles/loki-s1', T('loki-s1'), true),
    () => drawn(DESKTOP, 'pt-BR', 'rewatch', '/titles/no-way-home', T('no-way-home')),
    () => drawn(DESKTOP, 'en', 'first', '/titles/marvels', T('marvels')),
    () => drawn(DESKTOP, 'en', 'rewatch', '/titles/marvels', T('marvels')),
    () => drawn(DESKTOP, 'en', 'first', '/titles/iron-man', T('iron-man')),
    () => drawn(DESKTOP, 'en', 'first', '/characters/loki', C('loki'), true),
    () => drawn(PHONE, 'pt-BR', 'first', '/characters/peter', C('peter'), true),
    () => drawn(DESKTOP, 'en', 'first', '/guides/multiverse-saga', G('multiverse-saga'), true),
    () => drawn(PHONE, 'en', 'first', '/guides/before-doomsday', G('before-doomsday'), true),
    async () => {
      const o = await start(DESKTOP, 'en', 'first', '/titles'), p = o.page;
      const box = p.locator('input[role=combobox]').first();
      for (const [q, at] of [['miles morales', 'ex-earth-1610'], ['gwen stacy', 'ex-earth-65']]) {
        await box.click(); await box.fill(q);
        await p.locator('.ss-item[data-kind="explainer"]').first().waitFor();
        const kinds = await p.locator('.ss-item').evaluateAll(els => els.map(e => e.dataset.kind));
        if (kinds[0] !== 'outside-char') errors.push(q + ': Enter opens a ' + kinds[0]);
        await p.locator('.ss-item[data-kind="explainer"]').first().click();
        await p.waitForFunction(id => { const h = document.activeElement; return h && h.closest && h.closest('#' + id); }, at).catch(() => errors.push(q + ' does not land on ' + at));
      }
      await o.ctx.close();
    },
  ];
  const next = async () => { while (jobs.length) await jobs.shift()().catch(e => errors.push(e.message.split('\\n')[0])); };
  await Promise.all([next(), next(), next()]);
  await browser.close(); server.close();
  console.log(JSON.stringify({ ...out, errors }, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
`);
