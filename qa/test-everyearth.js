// Every Earth in Marvel's films and series (Notion "Every Earth", V7 Batch 6;
// Explorations "Every Earth · Round 2", approved 2026-12-23):
// - the numbers in its text match the catalog (titles in all, on Earth-616,
//   on the other five) and every Earth it lists has a place on the page;
// - First watch: what an unseen title gives away stays out, and its held rows
//   stand in; Rewatching shows every place;
// - Earth-1438 is folded in both modes until Avengers: Doomsday is Seen;
//   "Show it" opens it without touching the setting; in First watch, a title
//   marked Seen opens its own parts and no others;
// - the contents' pills, the hero's tiles, the guide (desktop marks, phone
//   pill and sheet) land on their place, with the focus on its heading;
// - a person's name shows their card on hover, which stays while the pointer
//   moves into it and closes with Escape, leaving the page open; an Earth's
//   card opens on hover or a press, and only its link leaves, with a way back;
// - Five ways: the clip and its words hold still, the dashes fill, only the way
//   being read plays, and the sound turned on once carries on;
// - the phone panel's Earths tab has a search;
// - search finds the page by an Earth's number; 1438 only in full;
// - phones: facts in chapters 6 and 7 wait behind Details; nothing runs past
//   the page's edge at 320, 390 or 1440, in English or Portuguese.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8263;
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
  let f = path.join(SITE, p);
  if (!f.startsWith(SITE)) { res.writeHead(404); return res.end(); }
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(SITE, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const BASE = `http://127.0.0.1:${QA_PORT}/`;
const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const URL = 'guides/marvels-earths';

async function open(browser, opts, { lang = 'en', url = URL, mode = null, seen = [] }) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript("if (!sessionStorage.getItem('qa-seeded')) { sessionStorage.setItem('qa-seeded', '1');"
    + "localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.signInNudge.v1','2');"
    + "localStorage.setItem('mcu.lang.v1'," + JSON.stringify(lang) + ");"
    + (mode ? "localStorage.setItem('mcu.spoilers.v1'," + JSON.stringify(mode) + ");" : '')
    + "localStorage.setItem('mcu.collection.v1'," + JSON.stringify(JSON.stringify({ version: 1, states: Object.fromEntries(seen.map(id => [id, 'seen'])) })) + ");"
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


const SECRET = { en: 'Stark Solutions', 'pt-BR': 'Stark Solutions' };
const READ = () => {
  const page = document.querySelector('.ex-page');
  const wide = page.getBoundingClientRect().right;
  return {
    text: page.innerText,
    places: [...page.querySelectorAll('.ex-place')].map(p => p.dataset.place),
    rows: page.querySelectorAll('.ex-row').length,
    folds: [...page.querySelectorAll('[data-fold]')].map(p => p.dataset.fold),
    ways: page.querySelectorAll('[data-way]').length,
    chapters: page.querySelectorAll('.ex-chapter').length,
    overflow: page.scrollWidth > page.clientWidth + 1,
    past: [...page.querySelectorAll('h1,h2,h3,h4,p,dd,dt,a,button')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > wide + 1; }).map(e => e.textContent.slice(0, 40)),
    empty: [...page.querySelectorAll('.ex-place img, .ex-variant img, .ex-index img')].filter(i => !i.getAttribute('src')).length,
    raw: (page.innerText.match(/explainer\.[a-z.]+|undefined|\bNaN\b/g) || []),
  };
};
const at = (page, id) => page.evaluate(id => {
  const el = document.getElementById(id), box = document.querySelector('.ex-page').getBoundingClientRect();
  return el ? { top: Math.round(el.getBoundingClientRect().top - box.top), focused: !!document.activeElement && el.contains(document.activeElement) } : null;
}, id);
const landed = async (page, id, errors, label) => {
  await page.waitForFunction(id => { const el = document.getElementById(id), p = document.querySelector('.ex-page'); return el && Math.abs(el.getBoundingClientRect().top - p.getBoundingClientRect().top) < 40; }, id, { timeout: 5000 }).catch(() => {});
  const r = await at(page, id);
  if (!r || Math.abs(r.top) > 40 || !r.focused) errors.push(`${label}: ${id} lands at ${JSON.stringify(r)}`);
};

const checks = {
  // Its tile on the Guides page is one picture of one Earth (Andre,
  // 2026-12-23), the same in both mindsets, and it loads.
  async tile(browser, errors) {
    await Promise.all([[DESK, 'first'], [DESK, 'rewatch'], [PHONE, 'first']].map(async ([opts, mode]) => {
      const label = `tile ${opts === PHONE ? 'phone' : 'desktop'} ${mode}`;
      const { ctx, page, errors: e } = await open(browser, opts, { mode, url: 'guides' });
      const tile = page.locator('.ex-tile', { hasText: 'A comprehensive guide to Marvel’s Earths' });
      await tile.scrollIntoViewIfNeeded();
      await page.waitForTimeout(600);
      const pics = await tile.locator('img').evaluateAll(l => l.map(i => ({ src: i.currentSrc.split('/').pop(), w: i.naturalWidth })));
      if (pics.length !== 1 || !/^earths-cover/.test(pics[0].src) || !pics[0].w) errors.push(`${label}: ${JSON.stringify(pics)}`);
      errors.push(...e.map(x => `${label} console: ${x}`));
      await ctx.close();
    }));
  },
  async counts(browser, errors) {
    const { ctx, page, errors: e } = await open(browser, DESK, { mode: 'rewatch' });
    const c = await page.evaluate(() => {
      const by = {}; window.TITLES.forEach(t => { const r = t.reality || '616'; by[r] = (by[r] || 0) + 1; });
      return { all: window.TITLES.length, main: by['616'] || 0, text: document.querySelector('#ex-ch-2').innerText, facts: document.querySelector('#ex-earth-616').innerText };
    });
    const WORDS = { 79: 'Seventy-nine', 80: 'Eighty', 81: 'Eighty-one', 82: 'Eighty-two', 83: 'Eighty-three', 88: 'Eighty-eight', 89: 'Eighty-nine', 90: 'Ninety', 91: 'Ninety-one' };
    if (!c.text.includes(`The MCU’s ${c.all} titles`)) errors.push(`counts: the catalog has ${c.all} titles, chapter 2 says "${c.text.slice(0, 160)}"`);
    if (!c.text.includes(WORDS[c.main] || '?')) errors.push(`counts: ${c.main} titles are on Earth-616, chapter 2 says "${c.text.slice(0, 200)}"`);
    if (!c.facts.includes(`${c.main} titles`)) errors.push(`counts: Earth-616's "See it in" doesn't say ${c.main}`);
    if (c.all - c.main !== 10 && /remaining ten/.test(c.text)) errors.push(`counts: ${c.all - c.main} titles are on the other five, the text says ten`);
    errors.push(...e.map(x => 'counts console: ' + x));
    await ctx.close();
  },
  async modes(browser, errors) {
    for (const lang of ['en', 'pt-BR']) {
      const read = {};
      for (const mode of ['first', 'rewatch']) {
        const { ctx, page, errors: e } = await open(browser, DESK, { mode, lang, url: lang === 'en' ? URL : 'pt/guias/terras-da-marvel' });
        const r = read[mode] = await page.evaluate(READ);
        const label = `${lang} ${mode}`;
        if (r.chapters !== 9) errors.push(`${label}: ${r.chapters} chapters`);
        if (r.folds.join() !== '1438') errors.push(`${label}: folded ${r.folds.join()}, expected 1438`);
        if (r.text.includes(SECRET[lang])) errors.push(`${label}: Earth-1438's text shows while folded`);
        if (r.raw.length) errors.push(`${label}: raw text ${r.raw.join()}`);
        if (r.overflow || r.past.length) errors.push(`${label}: runs past the edge: ${r.past.slice(0, 4).join(' | ')}`);
        if (r.empty) errors.push(`${label}: ${r.empty} pictures without a file`);
        if (r.rows !== 18) errors.push(`${label}: ${r.rows} stand-alone rows`);
        errors.push(...e.map(x => `${label} console: ${x}`));
        await ctx.close();
      }
      if (read.rewatch.ways !== 5) errors.push(`${lang}: ${read.rewatch.ways} ways across`);
      if (read.first.ways !== 0) errors.push(`${lang}: First watch shows ${read.first.ways} ways with nothing Seen`);
      for (const id of ['xmen', 'void', '96283', '120703', '1127']) {
        if (read.first.places.includes(id)) errors.push(`${lang}: First watch shows ${id}`);
        if (!read.rewatch.places.includes(id)) errors.push(`${lang}: Rewatching has no ${id}`);
      }
    }
  },
  // What a title marked Seen opens, in First watch.
  async seen(browser, errors) {
    for (const [seen, shows, hides] of [[['doomsday'], [], ['void', 'xmen']], [['loki-s1', 'loki-s2'], ['void'], ['xmen', '1438']], [['marvels'], ['xmen'], ['void', '1438']]]) {
      const label = `First watch, ${seen.join(' + ')} Seen`;
      const { ctx, page, errors: e } = await open(browser, DESK, { mode: 'first', seen });
      const r = await page.evaluate(READ);
      const open1438 = seen.includes('doomsday');
      if (r.folds.length !== (open1438 ? 0 : 1)) errors.push(`${label}: Earth-1438 is ${open1438 ? 'still folded' : 'open'}`);
      if (r.text.includes(SECRET.en) !== open1438) errors.push(`${label}: Earth-1438's text ${open1438 ? 'is missing' : 'shows'}`);
      for (const id of shows) if (!r.places.includes(id)) errors.push(`${label}: ${id} is still held`);
      for (const id of hides) if (r.places.includes(id)) errors.push(`${label}: ${id} shows`);
      errors.push(...e.map(x => `${label} console: ${x}`));
      await ctx.close();
    }
  },
  // Phones: a tap on an Earth shows its card and stays on the page.
  async earthtap(browser, errors) {
    const { ctx, page, errors: e } = await open(browser, PHONE, { mode: 'rewatch', lang: 'pt-BR' });
    const word = page.locator('.ex-earth-word').first();
    await word.evaluate(el => el.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(300);
    await word.tap();
    await page.waitForSelector('.ex-earth-card', { timeout: 3000 }).catch(() => errors.push('earth card: a tap shows none'));
    const r = await page.evaluate(() => { const c = document.querySelector('.ex-earth-card'); const b = c && c.getBoundingClientRect(); return { page: !!document.querySelector('.ex-page'), text: c && c.innerText, in: !!b && b.left >= 0 && b.right <= innerWidth }; });
    if (!r.page || !r.in || !/Abrir em Conexões/.test(r.text || '')) errors.push(`earth card, phone: ${JSON.stringify(r)}`);
    errors.push(...e.map(x => 'phone console: ' + x));
    await ctx.close();
  },
  async desktop(browser, errors) {
    const { ctx, page, errors: e } = await open(browser, DESK, { mode: 'rewatch' });
    await page.click('.ex-index-item[data-earth="828"]');
    await landed(page, 'ex-earth-828', errors, 'tile');
    await page.evaluate(() => { document.querySelector('.ex-page').scrollTop = 0; });
    await page.locator('.ex-contents-more').nth(2).click();
    await page.click('.ex-pill[data-go="928"]');
    await landed(page, 'ex-earth-928', errors, 'pill');
    const pills = await page.evaluate(() => document.querySelectorAll('.ex-contents .ex-pill').length);
    if (pills !== 6) errors.push(`pills: ${pills} for the Spider-Verse, expected 6`);
    // A person's card.
    await page.evaluate(() => document.getElementById('ex-earth-tva').scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(300);
    await page.hover('[data-char="mobius"]');
    await page.waitForSelector('.ex-char-card', { timeout: 3000 }).catch(() => errors.push('card: Mobius shows none on hover'));
    const more = await page.locator('.ex-char-card button').boundingBox();
    if (more) {
      await page.mouse.move(more.x + 30, more.y + more.height / 2, { steps: 8 });
      await page.waitForTimeout(500);
      if (!await page.locator('.ex-char-card').count()) errors.push('card: closes while the pointer moves into it');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
      if (await page.locator('.ex-char-card').count()) errors.push('card: Escape leaves it open');
      if (!await page.locator('.ex-page').count()) errors.push('card: Escape closed the page too');
    }
    // An Earth's card (Andre, 2026-12-23): hovering or pressing an Earth
    // shows it and stays on the page; only its link leaves, and the toast
    // comes back to the chapter it was in.
    const word = page.locator('.ex-earth-word[data-earth-link="616"]').first();
    const state = () => page.evaluate(() => ({ card: !!document.querySelector('.ex-earth-card'), page: !!document.querySelector('.ex-page'), path: location.pathname }));
    await word.evaluate(el => el.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(300);
    await word.hover();
    await page.waitForSelector('.ex-earth-card', { timeout: 3000 }).catch(() => errors.push('earth card: none on hover'));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    let ec = await state();
    if (ec.card || !ec.page) errors.push(`earth card: Escape left ${JSON.stringify(ec)}`);
    await page.mouse.move(5, 500);
    await page.waitForTimeout(400);
    await word.click();
    await page.waitForTimeout(400);
    ec = await state();
    if (!ec.card || !ec.page) errors.push(`earth card: a press gave ${JSON.stringify(ec)}`);
    await page.locator('[data-earth-go="616"]').click({ timeout: 3000 }).catch(() => errors.push('earth card: no link'));
    await page.waitForSelector('.mcu-toast button', { timeout: 4000 }).catch(() => errors.push('earth card: no way back after leaving'));
    ec = await state();
    if (ec.page) errors.push(`earth card: its link stayed on ${JSON.stringify(ec)}`);
    // Its first poster is Logan's, from outside the MCU (Andre, 2026-12-25:
    // "We are missing the image preview of the Earth Explainer on search").
    // The run blocks other sites, so this reads the poster's address.
    if (!await page.evaluate(() => [...document.querySelectorAll('.mcu-toast')].some(t => /Back to the explainer/.test(t.textContent) && !!t.querySelector('img[src*="/t/p/"]')))) errors.push('earth card: the way back has no poster');
    await page.locator('.mcu-toast button', { hasText: 'Back to the explainer' }).click({ timeout: 3000 }).catch(() => {});
    await landed(page, 'ex-ch-1', errors, 'earth card, back');
    // The guide.
    await page.hover('.ex-guide button');
    await page.waitForSelector('.ex-guide-row', { timeout: 3000 }).catch(() => errors.push('guide: no list on hover'));
    await page.locator('.ex-guide-row').nth(4).click();
    await landed(page, 'ex-ch-5', errors, 'guide');
    // Show it.
    await page.click('.ex-show');
    await page.waitForTimeout(300);
    const s = await page.evaluate(() => ({ place: !!document.querySelector('[data-place="1438"]'), focus: document.activeElement.textContent, mode: localStorage.getItem('mcu.spoilers.v1') }));
    if (!s.place || !/1438/.test(s.focus) || s.mode !== 'rewatch') errors.push(`show it: ${JSON.stringify(s)}`);
    // Five ways: one clip and its words hold still, the dashes fill, and the
    // sound turned on once holds for the next clip.
    const ways = () => page.evaluate(() => ({
      now: document.querySelector('.ex-ways').dataset.now, players: document.querySelectorAll('.ex-ways video').length,
      top: Math.round(document.querySelector('.ex-ways-stage').getBoundingClientRect().top),
      read: [...document.querySelectorAll('.ex-way')].filter(x => getComputedStyle(x).opacity === '1').map(x => x.dataset.way).join(),
      full: [...document.querySelectorAll('[data-dash]')].filter(x => x.getBoundingClientRect().width > 39).length,
      muted: (document.querySelector('.ex-ways video') || {}).muted,
    }));
    let held = null;
    for (const [way, at, full] of [['power', 0.1, 0], ['device', 0.5, 2], ['dream', 0.9, 4]]) {
      await page.evaluate(f => {
        const pg = document.querySelector('.ex-page'), box = document.querySelector('.ex-ways'), st = document.querySelector('.ex-ways-stage');
        pg.scrollTop += box.getBoundingClientRect().top - pg.getBoundingClientRect().top - parseFloat(st.style.top) + (box.offsetHeight - st.offsetHeight) * f;
      }, at);
      await page.waitForTimeout(1500);
      const w = await ways();
      if (w.now !== way || w.read !== way || w.players > 1 || w.full !== full || (held !== null && Math.abs(held - w.top) > 1)) errors.push(`ways: at ${way}, ${JSON.stringify(w)}`);
      held = w.top;
      if (way === 'power') { if (!w.muted) errors.push('ways: starts with sound'); await page.click('.ex-ways .video-snippet-sound'); }
      else if (w.muted) errors.push(`ways: the sound doesn't carry on to ${way}`);
    }
    if (await page.locator('.ex-callout video').count()) errors.push('incursion: a video, not a still');
    errors.push(...e.map(x => 'desktop console: ' + x));
    await ctx.close();
  },
  async search(browser, errors) {
    const { ctx, page, errors: e } = await open(browser, DESK, { mode: 'first' });
    const input = page.locator('[role=combobox], input[type=search]').first();
    await input.click();
    for (const [q, want] of [['1438', true], ['Earth-1438', true], ['143', false], ['928', true], ['earth 1610', true]]) {
      await input.fill(q);
      await page.waitForTimeout(450);
      const rows = await page.locator('[role=option]').allInnerTexts();
      const found = rows.some(r => r.includes('A comprehensive guide to Marvel’s Earths'));
      if (found !== want) errors.push(`search "${q}": ${want ? 'misses' : 'shows'} the page (${rows.slice(0, 3).join(' / ')})`);
      if (!want && rows.some(r => r.includes('1438'))) errors.push(`search "${q}" names Earth-1438`);
    }
    errors.push(...e.map(x => 'search console: ' + x));
    await ctx.close();
  },
  // With Reduce motion on in Settings, nothing lifts, for the mouse or the
  // keyboard; without it, both lift (Andre, 2026-12-28).
  async lift(browser, errors) {
    const { ctx, page, errors: e } = await open(browser, DESK, { mode: 'rewatch' });
    const PARTS = ['.ex-index-item[data-earth]', '.ex-stop'];
    for (const on of [false, true]) {
      await page.evaluate(on => document.documentElement.classList.toggle('reduce-motion', on), on);
      for (const sel of PARTS) for (const how of ['hover', 'keyboard']) {
        const b = page.locator(sel).first();
        await b.scrollIntoViewIfNeeded();
        await page.mouse.move(2, 2);
        await page.evaluate(() => document.activeElement?.blur());
        if (how === 'hover') await b.hover();
        else { await page.keyboard.press('Shift'); await b.evaluate(x => x.focus({ focusVisible: true })); }
        await page.waitForTimeout(350);
        const up = await b.evaluate(x => [...x.querySelectorAll('*')].some(y => { const t = getComputedStyle(y).translate; return t !== 'none' && parseFloat(t.split(' ')[1] || 0) <= -3; }));
        if (up === on) errors.push(`lift: ${sel} ${on ? 'still lifts' : "doesn't lift"} on ${how} with Reduce motion ${on ? 'on' : 'off'}`);
      }
    }
    errors.push(...e.map(x => 'lift console: ' + x));
    await ctx.close();
  },
  async phone(browser, errors) {
    for (const [width, lang] of [[390, 'en'], [320, 'pt-BR']]) {
      const label = `phone ${width} ${lang}`;
      const { ctx, page, errors: e } = await open(browser, { ...PHONE, viewport: { width, height: 844 } }, { mode: 'rewatch', lang });
      const r = await page.evaluate(READ);
      if (r.overflow || r.past.length) errors.push(`${label}: runs past the edge: ${r.past.slice(0, 4).join(' | ')}`);
      const d = page.locator('.ex-details button').first();
      await d.scrollIntoViewIfNeeded();
      const before = await d.getAttribute('aria-expanded');
      const box = await d.boundingBox();
      await d.click();
      if (before !== 'false' || await d.getAttribute('aria-expanded') !== 'true') errors.push(`${label}: Details doesn't open`);
      if (box.height < 44) errors.push(`${label}: Details is ${box.height}px tall`);
      await page.click('.ex-guide-pill');
      await page.waitForSelector('.ex-guide-sheet .ex-guide-row');
      await page.getByRole('tab').nth(1).click();
      // Its search: a number, a film, a typo, nothing.
      const found = async q => { await page.fill('.ex-earths-find input', q); await page.waitForTimeout(80); return page.locator('.ex-guide-sheet .ex-pill').evaluateAll(l => l.map(x => x.dataset.go)); };
      for (const [q, want] of [['838', '838'], ['deadpool', '10005'], [lang === 'en' ? 'neighborhod' : 'vizinhansa', '86445']]) {
        const got = await found(q);
        if (!got.includes(want) || got.length > 12) errors.push(`${label}: the panel's search for "${q}" gives ${got}`);
      }
      if ((await found('zzzz')).length || !(await page.locator('.ex-earths-tab [role=status]').innerText()).includes('zzzz')) errors.push(`${label}: no word when nothing matches`);
      await found('');
      await page.click('.ex-guide-sheet .ex-pill[data-go="838"]');
      await landed(page, 'ex-earth-838', errors, label);
      if (await page.locator('.ex-guide-sheet').count()) errors.push(`${label}: the sheet stays open`);
      errors.push(...e.map(x => `${label} console: ${x}`));
      await ctx.close();
    }
  },
};

(async () => {
  const errors = [];
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  // Side by side: each has its own context.
  await Promise.all(Object.entries(checks).map(([name, run]) => run(browser, errors).catch(e => errors.push(`crash in ${name}: ${e.message}`))));
  await browser.close();
  server.close();
  console.log(JSON.stringify({ ran: Object.keys(checks), errors }, null, 1));
  process.exit(errors.length ? 1 : 0);
})();
