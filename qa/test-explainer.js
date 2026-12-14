// The Multiverse explainer and the Guides page with explainers (Notion "A
// multiverse explainer guide", V6 Batch 16; App Screens "Explainer",
// "Guides · with Explainers" and "Collections"):
// - the Guides page shows the Explainers shelf with its tile, and no
//   Explainer promo while it is switched off; switched on, the promo takes
//   the hero's place and opens the explainer;
// - the tile opens the explainer at /guides/multiverse-explained, its own tab
//   title, and Back (the page's link and the browser's) returns to Guides;
// - the Earth index: six Earths whose counts are the catalog's (each Earth's
//   titles), a click scrolling to that Earth's entry;
// - five chapters, the era spine with its branches, the saga names not
//   running into each other at 1024px, twelve outside-the-MCU posters, every
//   character link with its portrait and the catalog's count;
// - a character link pins that character; a poster opens its title;
// - phones from 320px, in Portuguese at Large too: nothing past an edge, the
//   spine drawn down the page, the map button full width.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8247; // regress/quick give each check its own port
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { appReady } = require('./ready');

const S = __dirname;
const SITE = (process.env.SITE ? path.join(S, process.env.SITE) : path.join(S, '..'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const BASE = `http://127.0.0.1:${QA_PORT}/`;
const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const ID = 'multiverse-explained';

async function open(browser, opts, { lang = 'en', size = null, url }) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript("if (!sessionStorage.getItem('qa-seeded')) { sessionStorage.setItem('qa-seeded', '1');"
    + "localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.signInNudge.v1','2');"
    + "localStorage.setItem('mcu.lang.v1'," + JSON.stringify(lang) + ");"
    + (size ? "localStorage.setItem('mcu.textSize.v1'," + JSON.stringify(size) + ");" : '')
    + "localStorage.setItem('mcu.promoted.v1', JSON.stringify((window.GUIDES || []).map(g => g.id)));}");
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('ERR_FAILED')) errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.route('**/*', route => (route.request().url().startsWith('http://127.0.0.1') ? route.continue() : route.abort()));
  await page.goto(BASE + url);
  await appReady(page);
  await page.waitForTimeout(400);
  return { ctx, page, errors };
}

// What the explainer page shows, against the catalog.
const READ = () => {
  const ex = (window.MCU_EXPLAINERS || []).find(e => e.id === 'multiverse-explained');
  const page = document.querySelector('.ex-page');
  if (!ex || !page) return { page: !!page, data: !!ex };
  const earthOf = (t) => t.reality || '616';
  // Arrays, in the index's order (an object would sort the numbered Earths first).
  const earths = ex.index.map(it => it.earth);
  const counts = earths.map(e => window.TITLES.filter(t => earthOf(t) === e).length);
  const lastNum = (el) => { const n = [...el.querySelectorAll('.tabular-nums')].pop(); return n ? parseInt(n.textContent, 10) : NaN; };
  const chars = [...page.querySelectorAll('.ex-char')].map(b => {
    const id = b.dataset.char;
    // The portrait itself loads from TMDB, which the checks don't reach: it
    // falls back to initials here, so only its frame and ring are checked.
    return { id, face: !!b.querySelector('[style*="background"]'),
      count: lastNum(b), titles: window.TITLES.filter(t => t.cast.includes(id)).length };
  });
  const sagas = [...page.querySelectorAll('.ex-saga')].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect());
  const overlap = sagas.some((a, i) => sagas.some((b, j) => j > i && a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5));
  return {
    page: true, data: true,
    h1: page.querySelector('#ex-title').textContent,
    title: document.title,
    path: location.pathname,
    index: [...page.querySelectorAll('.ex-index-item')].length,
    indexTitle: page.querySelector('#ex-index-title').textContent,
    earths, counts, total: counts.reduce((a, b) => a + b, 0),
    indexCounts: [...page.querySelectorAll('.ex-index-item')].map(lastNum),
    entries: [...page.querySelectorAll('[id^="ex-earth-"]')].map(e => e.id.slice('ex-earth-'.length)),
    chapters: page.querySelectorAll('.ex-chapter').length,
    spine: !!page.querySelector('figure'),
    outside: [...page.querySelectorAll('#ex-outside ~ ul img')].map(i => i.getAttribute('src') || ''),
    chars, sagaOverlap: overlap,
    more: !!page.querySelector('.ex-more'),
    mapWidth: Math.round(page.querySelector('.ex-map').getBoundingClientRect().width),
    pageWidth: Math.round(page.querySelector('.ex-hero').getBoundingClientRect().width),
    // The page clips sideways (overflow-x hidden), so what counts is the
    // document scrolling, and any visible element crossing the edge.
    hScroll: document.documentElement.scrollWidth > innerWidth || getComputedStyle(page).overflowX !== 'hidden',
    past: [...page.querySelectorAll('.ex-article *, .ex-hero *, .ex-index *')].filter(e => e.getClientRects().length && !e.closest('figure'))
      .filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.right > innerWidth + 0.5 || b.left < -0.5); }).length,
  };
};

(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const errors = [];
  const out = {};
  const check = (r, label, { phone = false } = {}) => {
    if (!r.page) { errors.push(`${label}: the explainer page did not open (${JSON.stringify(r)})`); return; }
    if (r.index !== 6) errors.push(`${label}: the Earth index has ${r.index} Earths, expected 6`);
    if (r.indexCounts.join() !== r.counts.join()) errors.push(`${label}: Earth counts ${r.indexCounts.join()} ≠ the catalog's ${r.counts.join()}`);
    if (!r.indexTitle.includes(String(r.total))) errors.push(`${label}: the index heading "${r.indexTitle}" does not say ${r.total}`);
    if (r.entries.join() !== r.earths.join()) errors.push(`${label}: Earth entries ${r.entries.join()} ≠ the index ${r.earths.join()}`);
    if (r.chapters !== 5) errors.push(`${label}: ${r.chapters} chapters, expected 5`);
    if (!r.spine) errors.push(`${label}: no era spine`);
    if (r.outside.length !== 12 || r.outside.some(s => !/^https:\/\/image\.tmdb\.org\/t\/p\/w\d+\/\w+\.jpg$/.test(s))) errors.push(`${label}: outside-the-MCU posters ${JSON.stringify(r.outside)}`);
    const badChars = r.chars.filter(c => c.count !== c.titles || !c.face);
    if (!r.chars.length || badChars.length) errors.push(`${label}: character links ${JSON.stringify(badChars.length ? badChars : r.chars)}`);
    if (r.more) errors.push(`${label}: "More explainers" shows with only one explainer`);
    if (phone && (r.hScroll || r.past)) errors.push(`${label}: past an edge (scroll ${r.hScroll}, ${r.past} elements)`);
    if (phone && Math.abs(r.mapWidth - r.pageWidth) > 1) errors.push(`${label}: the map button is ${r.mapWidth}px of ${r.pageWidth}px`);
  };
  try {
    // 1. Desktop: the Guides page, its tile, the explainer, Back.
    {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: '?view=guides' });
      const idx = await page.evaluate(() => ({ tile: document.querySelectorAll('.g-explainers .ex-tile').length, promo: !!document.querySelector('.ex-promo'), hero: !!document.querySelector('.g-hero'),
        switched: window.MCU_EXPLAINER_PROMO && window.MCU_EXPLAINER_PROMO.on }));
      out.index = idx;
      if (idx.tile !== 1 || idx.promo || !idx.hero || idx.switched !== false) errors.push(`Guides page: ${JSON.stringify(idx)}`);
      await page.locator('.ex-tile-open').click(); await page.waitForTimeout(700);
      let r = await page.evaluate(READ);
      out.desktop = { ...r, chars: r.chars && r.chars.length, outside: r.outside && r.outside.length };
      check(r, 'desktop');
      if (r.h1 !== 'The Multiverse, explained' || r.title !== 'The Multiverse, explained · Red Thread' || r.path !== '/guides/' + ID) errors.push(`desktop: ${r.h1} / ${r.title} / ${r.path}`);
      // An Earth in the index scrolls to its entry.
      await page.locator('.ex-index-item').nth(3).click(); await page.waitForTimeout(900);
      const into = await page.evaluate(() => { const b = document.getElementById('ex-earth-828').getBoundingClientRect(); return { top: Math.round(b.top), h: innerHeight }; });
      if (into.top < -2 || into.top > into.h / 2) errors.push(`desktop: Earth-828's entry is at ${into.top}px after its index click`);
      // The page's "‹ Guides" returns to the Guides page; the browser's
      // Forward goes back to the explainer, and Back again leaves it.
      await page.locator('.ex-hero button', { hasText: 'Guides' }).click(); await page.waitForTimeout(600);
      let at = await page.evaluate(() => ({ path: location.pathname, hero: !!document.querySelector('.g-hero') }));
      if (at.path !== '/guides' || !at.hero) errors.push(`desktop "‹ Guides": ${JSON.stringify(at)}`);
      await page.goForward(); await page.waitForTimeout(600);
      at = await page.evaluate(() => ({ path: location.pathname, ex: !!document.querySelector('.ex-page') }));
      if (at.path !== '/guides/' + ID || !at.ex) errors.push(`desktop Forward: ${JSON.stringify(at)}`);
      await page.goBack(); await page.waitForTimeout(600);
      at = await page.evaluate(() => ({ path: location.pathname, ex: !!document.querySelector('.ex-page') }));
      if (at.path !== '/guides' || at.ex) errors.push(`desktop Back: ${JSON.stringify(at)}`);
      // The promo, switched on, takes the hero's place and opens the explainer.
      await page.evaluate(() => { window.MCU_EXPLAINER_PROMO.on = true; });
      await page.locator('.g-collections-all').click(); await page.waitForTimeout(400);
      await page.goBack(); await page.waitForTimeout(600);
      const promo = await page.evaluate(() => ({ promo: !!document.querySelector('.ex-promo'), hero: !!document.querySelector('.g-hero') }));
      out.promoOn = promo;
      if (!promo.promo || promo.hero) errors.push(`promo switched on: ${JSON.stringify(promo)}`);
      if (promo.promo) {
        await page.locator('.ex-promo button', { hasText: 'Read the explainer' }).click(); await page.waitForTimeout(600);
        if (!(await page.locator('.ex-page').count())) errors.push('the promo did not open the explainer');
      }
      // A poster opens its title; a character link pins its character.
      await page.locator('#ex-earth-tva button[aria-label^="Open"]').first().click(); await page.waitForTimeout(800);
      const drawer = await page.evaluate(() => location.pathname);
      if (!/^\/titles\/loki/.test(drawer)) errors.push(`a TVA poster opened ${drawer}`);
      errors.push(...e.map(x => 'desktop console: ' + x));
      await ctx.close();
    }
    // 2. 1024px: the saga names keep apart.
    {
      const { ctx, page, errors: e } = await open(browser, { viewport: { width: 1024, height: 768 } }, { url: '?guide=' + ID });
      const r = await page.evaluate(READ);
      out.narrow = { sagaOverlap: r.sagaOverlap };
      if (r.sagaOverlap) errors.push('1024px: saga names overlap on the era spine');
      await page.locator('#ex-earth-tva .ex-char').first().click(); await page.waitForTimeout(800);
      const pinned = await page.evaluate(() => location.pathname + location.search);
      if (!/characters\/loki|char=loki/.test(pinned)) errors.push(`a character link went to ${pinned}`);
      errors.push(...e.map(x => '1024 console: ' + x));
      await ctx.close();
    }
    // 3. Phones, English and Portuguese.
    for (const [w, lang, size] of [[320, 'en', null], [390, 'en', null], [430, 'pt-BR', null], [320, 'pt-BR', 'large']]) {
      const label = `phone ${w} ${lang}${size ? ' ' + size : ''}`;
      const { ctx, page, errors: e } = await open(browser, { ...PHONE, viewport: { width: w, height: 844 } }, { lang, size, url: '?guide=' + ID });
      const r = await page.evaluate(READ);
      out[label] = { h1: r.h1, path: r.path, hScroll: r.hScroll, past: r.past, sagaOverlap: r.sagaOverlap };
      check(r, label, { phone: true });
      const h1 = lang === 'pt-BR' ? 'O Multiverso, explicado' : 'The Multiverse, explained';
      if (r.h1 !== h1) errors.push(`${label}: title "${r.h1}"`);
      if (lang === 'pt-BR' && r.path !== '/pt/guias/multiverso-explicado') errors.push(`${label}: address ${r.path}`);
      // The spine runs down the page on a phone: taller than wide.
      const spine = await page.evaluate(() => { const f = document.querySelector('.ex-page figure').getBoundingClientRect(); return { w: Math.round(f.width), h: Math.round(f.height) }; });
      if (spine.h <= spine.w) errors.push(`${label}: the spine is ${spine.w}×${spine.h}, not drawn down the page`);
      errors.push(...e.map(x => label + ' console: ' + x));
      await ctx.close();
    }
  } catch (e) {
    errors.push('crash: ' + e.message);
  }
  await browser.close();
  server.close();
  console.log(JSON.stringify({ ...out, errors }, null, 1));
  process.exit(errors.length ? 1 : 0);
})();
