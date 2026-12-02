// First-use hints (Notion "First-use hints", 2026-11-18): small bubbles
// whose arrow points at what they're about, once per device.
// - Connections' first visit points at a card; opening one marks it done;
// - a title's ring points at Cast and connections; picking a character marks
//   it done;
// - the character view points at the step arrows; Escape dismisses the hint
//   alone (the character stays pinned);
// - a guide on Connections points at its ×;
// - hints stay away from the welcome, and from a shared link's landing;
// - Show the welcome again resets them; Portuguese; a phone shows the canvas
//   hint above the cards, inside the screen;
// - a phone, once a title has been picked, points at the bottom bar's Guides
//   (Notion "First visit", 2026-11-27); opening Guides marks it done.
// Automated browsers get hints only with localStorage `mcu.hints.qa` = '1'.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8251; // regress/quick give each check its own port
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { appReady } = require('./ready');

const S = __dirname;
const SITE = (process.env.SITE ? path.join(S, process.env.SITE) : path.join(S, '..'));
const V = path.join(S, 'vendor');
const VENDOR = {
  '@supabase/supabase-js@2.112.2/dist/umd/supabase.js': 'x-supabase-supabase-js-2.112.2/package/dist/umd/supabase.js',
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const URL = `http://127.0.0.1:${QA_PORT}/`;

async function ctxPage(browser, opts) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript("if (!sessionStorage.getItem('qa-seeded')) { sessionStorage.setItem('qa-seeded', '1');"
    + "localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.signInNudge.v1','2');localStorage.setItem('mcu.lang.v1','en');localStorage.setItem('mcu.hints.qa','1');"
    + "localStorage.setItem('mcu.collection.v1', JSON.stringify({ version: 1, states: {} }));}");
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('ERR_FAILED')) errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.route('**/*', route => {
    const u = route.request().url();
    const m = u.match(/^https:\/\/unpkg\.com\/(.+)$/);
    if (m && VENDOR[m[1]]) return route.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.join(V, VENDOR[m[1]])) });
    if (u.startsWith('http://127.0.0.1')) return route.continue();
    return route.abort();
  });
  return { ctx, page, errors };
}



const H = () => {
  const h = document.querySelector('.first-hint');
  if (!h || getComputedStyle(h).opacity !== '1') return null;
  const r = h.getBoundingClientRect();
  return { id: h.dataset.hint, target: h.dataset.target || null, text: h.textContent, inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight };
};
const wait = (page) => page.waitForTimeout(1300);

(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}, errors = [];
  const expect = (ok, msg) => { if (!ok) errors.push(msg); };
  {
    const { ctx, page, errors: e } = await ctxPage(browser, { viewport: { width: 1440, height: 900 } });
    await page.goto(URL + '?view=spatial'); await appReady(page); await wait(page);
    const a = out.canvas = await page.evaluate(H);
    expect(a && a.id === 'canvas' && a.inside, `Connections' first visit should show the canvas hint: ${JSON.stringify(a)}`);
    await page.locator('.card[data-id="iron-man"]').click(); await page.waitForTimeout(1800);
    const b = out.ring = await page.evaluate(H);
    expect(b && b.id === 'ring', `a title's ring should show the cast hint: ${JSON.stringify(b)}`);
    await page.locator('.drawer button', { hasText: 'Tony Stark' }).first().click(); await page.waitForTimeout(1800);
    const c = out.char = await page.evaluate(H);
    expect(c && c.id === 'char', `the character view should show the step hint: ${JSON.stringify(c)}`);
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    const d = out.esc = await page.evaluate(() => ({ hint: !!document.querySelector('.first-hint'), url: (location.search + ((p) => ({ titles: 'title', guides: 'guide', characters: 'char' })[p[1]] && p[2] ? (location.search ? '&' : '?') + ({ titles: 'title', guides: 'guide', characters: 'char' })[p[1]] + '=' + p[2] : ({ titles: 'list', guides: 'guides' })[p[1]] && !p[2] ? (location.search ? '&' : '?') + 'view=' + ({ titles: 'list', guides: 'guides' })[p[1]] : '')(location.pathname.split('/'))), done: JSON.parse(localStorage.getItem('mcu.hints.v1') || '{}') }));
    expect(!d.hint && /char=tony/.test(d.url) && d.done.canvas && d.done.ring && d.done.char, `Escape should dismiss the hint alone, and the three be done: ${JSON.stringify(d)}`);
    await page.reload(); await appReady(page); await wait(page);
    out.afterReload = await page.evaluate(H);
    expect(!out.afterReload, `done hints should not come back: ${JSON.stringify(out.afterReload)}`);
    await page.goto(URL + '?view=spatial&guide=before-doomsday'); await appReady(page); await wait(page);
    const g = out.guide = await page.evaluate(H);
    expect(g && g.id === 'guide', `a guide on Connections should show its hint: ${JSON.stringify(g)}`);
    errors.push(...e);
    await ctx.close();
  }
  {
    // The welcome and a shared link's landing keep the canvas hint away.
    const { ctx, page, errors: e } = await ctxPage(browser, { viewport: { width: 1440, height: 900 } });
    await page.goto(URL + '?view=spatial&welcome'); await appReady(page); await wait(page);
    out.underWelcome = await page.evaluate(H);
    expect(!out.underWelcome, `no hint over the welcome: ${JSON.stringify(out.underWelcome)}`);
    errors.push(...e);
    await ctx.close();
    const s = await ctxPage(browser, { viewport: { width: 1440, height: 900 } });
    await s.page.goto(URL + '?view=spatial&char=tony'); await appReady(s.page); await wait(s.page);
    const sh = out.sharedChar = await s.page.evaluate(H);
    expect(!sh || sh.id === 'char', `a shared link should not get the canvas hint: ${JSON.stringify(sh)}`);
    errors.push(...s.errors);
    await s.ctx.close();
  }
  {
    // The canvas hint points at a title that has connections (Andre,
    // 2026-12-01: in Story order Up next is Eyes of Wakanda, which connects
    // to nothing): Up next when it has some, else the first title on screen
    // in the order that does. Release date opens on Iron Man (Up next);
    // Story order skips Eyes of Wakanda for Captain America. V5 here, and the
    // Multiverse with the V6 switch on.
    for (const [name, q, v6] of [['release', '?view=spatial&sort=release', false], ['story', '?view=spatial&sort=chrono', false], ['multiverse', '?view=spatial&sort=chrono', true]]) {
      const { ctx, page, errors: e } = await ctxPage(browser, { viewport: { width: 1440, height: 900 } });
      if (v6) await page.addInitScript(() => sessionStorage.setItem('mcu.realities', '1'));
      await page.goto(URL + q); await appReady(page); await wait(page);
      const t = out['target ' + name] = await page.evaluate(H);
      const want = name === 'release' ? 'iron-man' : 'cap-first-avenger';
      expect(t && t.id === 'canvas' && t.target === want, `${name}: the canvas hint should point at ${want}, a title with connections: ${JSON.stringify(t)}`);
      errors.push(...e);
      await ctx.close();
    }
  }
  {
    // Portuguese, on a phone.
    const { ctx, page, errors: e } = await ctxPage(browser, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await page.addInitScript(() => localStorage.setItem('mcu.lang.v1', 'pt-BR'));
    await page.goto(URL + '?view=spatial'); await appReady(page); await wait(page);
    const m = out.phone = await page.evaluate(H);
    expect(m && m.id === 'canvas' && /Escolha um título/.test(m.text) && m.inside, `the phone should show the canvas hint in Portuguese, inside the screen: ${JSON.stringify(m)}`);
    errors.push(...e);
    await ctx.close();
  }
  {
    // A phone in Story order: past Eyes of Wakanda too.
    const { ctx, page, errors: e } = await ctxPage(browser, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await page.goto(URL + '?view=spatial&sort=chrono'); await appReady(page); await wait(page);
    const m = out['phone story'] = await page.evaluate(H);
    expect(m && m.id === 'canvas' && m.target && m.target !== 'eyes-of-wakanda', `the phone in Story order should point the hint at a title with connections: ${JSON.stringify(m)}`);
    errors.push(...e);
    await ctx.close();
  }
  {
    // A phone, once a title has been picked (Notion "First visit",
    // 2026-11-27): the bottom bar's Guides gets its hint, above the tab;
    // opening Guides marks it done.
    const { ctx, page, errors: e } = await ctxPage(browser, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await page.addInitScript(() => { if (!sessionStorage.getItem('qa-tabs')) { sessionStorage.setItem('qa-tabs', '1'); localStorage.setItem('mcu.hints.v1', JSON.stringify({ canvas: 1 })); } });
    await page.goto(URL + '?view=spatial'); await appReady(page); await wait(page);
    const t = out.tabs = await page.evaluate(() => {
      const h = document.querySelector('.first-hint'), tab = document.querySelector('.m-tab[data-section="guides"]');
      if (!h || getComputedStyle(h).opacity !== '1' || !tab) return null;
      const r = h.getBoundingClientRect(), tr = tab.getBoundingClientRect();
      return { id: h.dataset.hint, text: h.textContent, above: r.bottom <= tr.top, inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 };
    });
    expect(t && t.id === 'tabs' && /Guides are short watch lists/.test(t.text) && t.above && t.inside, `a phone should point at Guides once a title has been picked: ${JSON.stringify(t)}`);
    await page.locator('.m-tab[data-section="guides"]').tap(); await page.waitForTimeout(600);
    const done = out.tabsDone = await page.evaluate(() => JSON.parse(localStorage.getItem('mcu.hints.v1') || '{}').tabs === 1);
    expect(done, 'opening Guides should mark the tabs hint done');
    errors.push(...e);
    await ctx.close();
  }
  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})();
