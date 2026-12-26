// The first visit (Notion "First visit: a graphic welcome on Connections",
// design B · v5, 2026-11-27; "Welcome: two ways in (Connections, Guides and
// Explainers) and no tour", 2026-12-26):
// - the welcome shows once per browser with its two buttons, never over a
//   shared link, and not again after a reload;
// - Explore connections closes it over the map; Browse Guides and Explainers
//   closes it and opens the Guides page; Escape and × only close it;
// - nothing starts the tour, in the welcome or About, and the tour's pictures
//   are never downloaded;
// - asked for again on another page (Settings), Explore connections goes to
//   Connections;
// - a guide the browser remembers doesn't reopen under it;
// - the welcome's picture runs under the logo to the top edge and plays as a
//   silent loop; with Reduce motion on, or if the loop can't load, the still
//   stays; a phone's × turns dark once the picture has scrolled away.
// The clock is fixed before Avengers: Doomsday's release (2026-12-10).
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8403; // regress/quick give each check its own port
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
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const URL = `http://127.0.0.1:${QA_PORT}/`;
const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

// A first visit: nothing stored but the language.
const BEFORE_DOOMSDAY = '2026-12-10T12:00:00';
async function ctxPage(browser, opts, lang = 'en', time = BEFORE_DOOMSDAY) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript(`if (!sessionStorage.getItem('qa-seeded')) { sessionStorage.setItem('qa-seeded', '1');`
    + `sessionStorage.setItem('qa-lang', '${lang}'); }`
    // The language is chosen in the browser for a first visit (no stored
    // key, which would make it a returning visit).
    + `Object.defineProperty(navigator, 'languages', { get: () => ['${lang}'] }); Object.defineProperty(navigator, 'language', { get: () => '${lang}' });`);
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(time));
  const errors = [];
  const art = []; // the first visit's pictures the page asked for
  page.on('request', r => { const m = r.url().match(/\/assets\/(look-around|pick|follow|sort|track|guide|mark-seen|explore|take-the-tour|welcome|about|whats-new|share)-[^/]*\.webp/); if (m) art.push(m[1]); });
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('ERR_FAILED')) errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.route('**/*', route => {
    const u = route.request().url();
    const m = u.match(/^https:\/\/unpkg\.com\/(.+)$/);
    if (m && VENDOR[m[1]]) return route.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.join(V, VENDOR[m[1]])) });
    if (u.startsWith('http://127.0.0.1')) return route.continue();
    return route.abort();
  });
  return { ctx, page, errors, art };
}

// What is on screen, read in the page.
const T = () => ({
  welcome: !!document.querySelector('.welcome-dialog, .welcome-sheet'),
  title: (document.querySelector('.welcome-title') || {}).textContent || null,
  buttons: [...document.querySelectorAll('.welcome-actions button')].map(b => b.textContent),
  extra: [...document.querySelectorAll('.welcome-actions > :not(button)')].length,
  tour: !!document.querySelector('.tour-card, .tour-finish, .about-tour'),
  guides: !!document.querySelector('.g-page'), map: !!document.querySelector('.canvas .card'),
  path: location.pathname, flag: localStorage.getItem('mcu.welcome.v1'),
});
// The welcome's picture and its loop, read in the page.
const PICTURE = () => {
  const box = document.querySelector('.welcome-dialog, .welcome-sheet').getBoundingClientRect();
  const h = document.querySelector('.welcome-hero'), r = h.getBoundingClientRect();
  const l = document.querySelector('.welcome-head .logo-word').getBoundingClientRect();
  const i = h.querySelector('img'), v = h.querySelector('video');
  return { fromTop: Math.round(r.top - box.top), full: Math.abs(r.width - box.width) <= 1, h: Math.round(r.height),
    logoIn: l.top >= r.top && l.bottom <= r.bottom, still: !!i && i.complete && i.naturalWidth > 0,
    loop: v && { src: v.currentSrc.replace(/^.*\//, ''), playing: !v.paused && v.currentTime > 0, muted: v.muted, loop: v.loop, shown: v.classList.contains('opacity-100') } };
};
const TOUR_ART = ['look-around', 'pick', 'follow', 'sort', 'track', 'guide', 'mark-seen', 'explore', 'take-the-tour'];

(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}, errors = [];
  const expect = (ok, msg) => { if (!ok) errors.push(msg); };
  const st = (page) => page.evaluate(T);
  const noTourArt = (art, where) => { const bad = art.filter(a => TOUR_ART.includes(a)); expect(!bad.length, `${where}: the tour's pictures were downloaded: ${bad.join()}`); };

  // ---- Desktop, English: Explore connections ------------------------------
  {
    const { ctx, page, errors: e, art } = await ctxPage(browser, DESK);
    await page.goto(URL); await appReady(page); await page.waitForTimeout(1600);
    let s = out.welcome = await st(page);
    expect(s.welcome && s.title === 'An interactive map of how every Marvel film and series connects.' && s.flag === 'shown', `first visit: the welcome with the descriptor: ${JSON.stringify(s)}`);
    expect(s.buttons.join('|') === 'Explore connections|Browse Guides and Explainers' && !s.extra, `first visit: two buttons and nothing under them: ${JSON.stringify(s)}`);
    await page.waitForSelector('.welcome-loop.opacity-100', { timeout: 8000 }).catch(() => {});
    const pic = out.picture = await page.evaluate(PICTURE);
    expect(pic.fromTop <= 1 && pic.logoIn && pic.loop && pic.loop.playing && pic.loop.muted && pic.loop.loop && pic.loop.shown,
      `the welcome's picture runs to the top, under the logo, and its loop plays, silent: ${JSON.stringify(pic)}`);
    await page.locator('.welcome-start').click(); await page.waitForTimeout(600);
    s = out.explore = await st(page);
    expect(!s.welcome && !s.tour && s.map && !s.guides, `Explore connections closes the welcome over the map: ${JSON.stringify(s)}`);
    // About has no row for the tour.
    await page.locator('.acct-pill').click(); await page.locator('.acct-foot-link').click(); await page.waitForTimeout(600);
    const rows = out.aboutRows = await page.evaluate(() => [...document.querySelectorAll('.about-row')].map(r => r.dataset.row).join());
    expect(rows === 'news,share', `About: What's new and Share, no tour: ${rows}`);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    await page.reload(); await appReady(page); await page.waitForTimeout(700);
    s = out.reload = await st(page);
    expect(!s.welcome && !s.tour, `a reload doesn't show the welcome again: ${JSON.stringify(s)}`);
    noTourArt(art, 'desktop'); out.art = [...new Set(art)];
    errors.push(...e.map(x => 'desktop: ' + x));
    await ctx.close();
  }

  // ---- Desktop: Browse Guides and Explainers, and the welcome asked for
  // again there -------------------------------------------------------------
  {
    const { ctx, page, errors: e, art } = await ctxPage(browser, DESK);
    // A guide this browser remembers doesn't reopen under the welcome.
    await page.addInitScript(() => { if (!sessionStorage.getItem('qa-kept')) { sessionStorage.setItem('qa-kept', '1'); localStorage.setItem('mcu.guide.v1', 'animated'); } });
    await page.goto(URL + '?welcome'); await appReady(page); await page.waitForTimeout(1600);
    let s = out.kept = await st(page);
    expect(s.welcome && !s.guides && !/guides/.test(s.path), `the remembered guide doesn't reopen under the welcome: ${JSON.stringify(s)}`);
    await page.locator('.welcome-guides').click(); await page.waitForTimeout(800);
    s = out.guides = await st(page);
    expect(!s.welcome && s.guides && !s.tour && s.path === '/guides', `Browse Guides and Explainers opens the Guides page: ${JSON.stringify(s)}`);
    await page.locator('.settings-btn').click(); await page.waitForTimeout(500);
    await page.locator('.settings-panel button', { hasText: 'Show the welcome again' }).click(); await page.waitForTimeout(700);
    s = await st(page); expect(s.welcome && s.buttons.length === 2, `Settings shows the welcome again, over Guides: ${JSON.stringify(s)}`);
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    s = out.escape = await st(page);
    expect(!s.welcome && s.guides && !s.tour, `Escape only closes the welcome: ${JSON.stringify(s)}`);
    if (!(await page.locator('.settings-panel').count())) { await page.locator('.settings-btn').click(); await page.waitForTimeout(500); }
    await page.locator('.settings-panel button', { hasText: 'Show the welcome again' }).click(); await page.waitForTimeout(700);
    await page.locator('.welcome-start').click(); await page.waitForTimeout(900);
    s = out.exploreFromGuides = await st(page);
    expect(!s.welcome && s.map && !s.guides, `Explore connections, asked for on Guides, goes to Connections: ${JSON.stringify(s)}`);
    noTourArt(art, 'desktop guides');
    errors.push(...e.map(x => 'guides: ' + x));
    await ctx.close();
  }

  // ---- A shared link on a first visit: no welcome, no tour ---------------
  {
    const { ctx, page, errors: e } = await ctxPage(browser, DESK);
    await page.goto(URL + '?title=iron-man'); await appReady(page); await page.waitForTimeout(700);
    const s = out.shared = await st(page);
    expect(!s.welcome && !s.tour, `a shared link lands on what it points to: ${JSON.stringify(s)}`);
    errors.push(...e.map(x => 'shared: ' + x));
    await ctx.close();
  }

  // ---- A short phone, and a loop that can't load ---------------------------
  {
    const { ctx, page, errors: e } = await ctxPage(browser, { ...PHONE, viewport: { width: 375, height: 360 } });
    await page.route(/welcome-scene[^/]*\.mp4/, r => r.abort());
    await page.goto(URL); await appReady(page); await page.waitForTimeout(1600);
    const x = () => page.evaluate(() => getComputedStyle(document.querySelector('.welcome-sheet .m-sheet-x')).color);
    const pic = await page.evaluate(PICTURE), on = await x();
    await page.locator('.welcome-sheet .m-sheet-body').evaluate(el => { el.scrollTop = 9999; }); await page.waitForTimeout(400);
    const past = await x();
    // Scrolled a little, the picture is still behind the ×: it stays white.
    await page.locator('.welcome-sheet .m-sheet-body').evaluate(el => { el.scrollTop = 90; }); await page.waitForTimeout(400);
    const part = await x();
    out.short = { pic, on, past, part };
    expect(pic.still && !(pic.loop && pic.loop.shown), `the loop can't load: the still stays: ${JSON.stringify(pic)}`);
    expect(on === 'rgb(255, 255, 255)' && past !== on && part === on, `short phone: the × is white on the picture and dark past it: ${JSON.stringify(out.short)}`);
    errors.push(...e.map(x => 'short phone: ' + x));
    await ctx.close();
  }

  // ---- Dark and Reduce motion --------------------------------------------
  {
    const { ctx, page, errors: e } = await ctxPage(browser, { ...DESK, colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto(URL); await appReady(page); await page.waitForTimeout(900);
    const welcomeBg = await page.evaluate(() => getComputedStyle(document.querySelector('.welcome-dialog')).backgroundColor);
    const stillPic = out.stillPicture = await page.evaluate(PICTURE);
    expect(stillPic.still && !stillPic.loop, `Reduce motion: the welcome's still picture, no loop: ${JSON.stringify(stillPic)}`);
    out.dark = { welcomeBg };
    expect(/0\.239/.test(welcomeBg), `Dark: the welcome on surface-raised (#1f1f1f): ${welcomeBg}`);
    await page.locator('.welcome-guides').click(); await page.waitForTimeout(400);
    const s = await st(page);
    expect(!s.welcome && s.guides, `Reduce motion: Browse Guides and Explainers opens the Guides page: ${JSON.stringify(s)}`);
    errors.push(...e.map(x => 'dark: ' + x));
    await ctx.close();
  }

  // ---- Phone, Portuguese ---------------------------------------------------
  {
    const { ctx, page, errors: e, art } = await ctxPage(browser, PHONE, 'pt-BR');
    await page.goto(URL); await appReady(page); await page.waitForTimeout(1600);
    let s = out.mWelcome = await st(page);
    expect(s.welcome && s.buttons.join('|') === 'Explorar conexões|Ver guias e explicativos', `phone: the welcome sheet, in Portuguese: ${JSON.stringify(s)}`);
    const mp = out.mPicture = await page.evaluate(PICTURE);
    expect(mp.fromTop <= 1 && mp.full && mp.logoIn, `phone: the picture runs edge to edge under the logo: ${JSON.stringify(mp)}`);
    await page.locator('.welcome-guides').tap(); await page.waitForTimeout(900);
    s = out.mGuides = await st(page);
    expect(!s.welcome && s.guides && !s.tour && s.path === '/pt/guias', `phone: Ver guias e explicativos opens the Guides page: ${JSON.stringify(s)}`);
    await page.goto(URL + '?welcome'); await appReady(page); await page.waitForTimeout(1200);
    await page.locator('.welcome-start').tap(); await page.waitForTimeout(700);
    s = out.mExplore = await st(page);
    expect(!s.welcome && s.map && !s.guides && !s.tour, `phone: Explorar conexões closes the welcome over the map: ${JSON.stringify(s)}`);
    noTourArt(art, 'phone');
    errors.push(...e.map(x => 'phone: ' + x));
    await ctx.close();
  }

  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message.split('\n')[0]); process.exit(1); });
