// The motion pass (Notion "Motion pass: a landing intro and one motion
// language across the app", approved by Andre 2026-12-13; build ticket "Motion
// pass build: the landing intro, motion tokens and four transitions").
//
// - The motion tokens: the CSS custom properties and window.MCU_MOTION agree.
// - Reduce motion: the system setting under Auto puts `reduce-motion` on
//   <html> too, so the drawer's slide (which had no motion-reduce variant) is
//   cut, and no landing plays.
// - The landing (Round 2 · A · v2), forced (automated browsers skip it): on
//   desktop, once the posters on screen have loaded, the startup screen fades
//   out over the app, the header and the time bar slide in, the bird's-eye
//   builds (titles left to right) with the camera 6% further out, settles,
//   holds and glides in to the reading zoom; a key ends it at once. A reload
//   plays it again (Andre, 2026-12-13), and no pin flies to the logo. On a
//   phone list the header and tab bar slide in and the rows are simply there.
//   Unforced, nothing plays.
// - M1 to M4 (with window.MCU_FORCE_MOTION): a section switch dissolves the
//   old view (an opaque copy over the new one) into the new, the Up next
//   panel and its contents staying put; a phone sheet closed with Escape
//   slides down; a toast's × and a filter leave copies that fade out, and a
//   toast's Undo fades it without a blink; a sort glides the camera instead
//   of cutting.
// - Andre's review (2026-12-13): the Seen mark pops in and shrinks away, and
//   the Titles list narrows smoothly as the details panel slides in.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8291; // regress/quick give each check its own port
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
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
// QA_URL points a local run at a dev server instead (not used by the runner).
const URL = process.env.QA_URL || `http://127.0.0.1:${QA_PORT}/`;
const DESKTOP = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const SEED = "localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.signInNudge.v1','2');localStorage.setItem('mcu.lang.v1','en');"
  + "localStorage.setItem('mcu.collection.v1', JSON.stringify({ version: 1, states: {} }));";

async function ctxPage(browser, opts, init = '') {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript("if (!sessionStorage.getItem('qa-seeded')) { sessionStorage.setItem('qa-seeded', '1');" + SEED + "}" + init);
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('ERR_FAILED')) errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.route('**/*', route => {
    const u = route.request().url();
    const m = u.match(/^https:\/\/unpkg\.com\/(.+)$/);
    if (m && VENDOR[m[1]]) return route.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.join(V, VENDOR[m[1]])) });
    if (u.startsWith('http://127.0.0.1') || u.startsWith('http://localhost')) return route.continue();
    return route.abort();
  });
  return { ctx, page, errors };
}
const scaleOf = (page) => page.evaluate(() => { const c = document.querySelector('.canvas'); return c ? new DOMMatrix(getComputedStyle(c).transform).a : null; });

(async () => {
  if (!process.env.QA_URL) await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const errors = [];
  const out = {};
  const expect = (ok, msg, data) => { if (!ok) errors.push(msg + (data === undefined ? '' : ': ' + JSON.stringify(data))); };

  // ---- Tokens, and nothing plays unforced --------------------------------
  {
    const { ctx, page, errors: pe } = await ctxPage(browser, DESKTOP);
    await page.goto(URL, { waitUntil: 'commit' });
    await page.waitForFunction(() => !!document.querySelector('.toolbar'), null, { timeout: 30000, polling: 'raf' });
    const early = await page.evaluate(() => ({ cls: document.documentElement.className, boot: !!document.getElementById('mcu-boot-leaving') || !!document.getElementById('mcu-boot') }));
    expect(!/landing-|intro-build/.test(early.cls) && !early.boot, 'an automated browser gets no landing, and the startup screen is gone with the first render', early);
    await appReady(page);
    const tok = out.tokens = await page.evaluate(() => {
      const cs = getComputedStyle(document.documentElement), M = window.MCU_MOTION;
      // The build may write 100ms as .1s.
      const ms = (v) => { v = v.trim(); return Math.round(v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000); };
      const css = {}; ['instant', 'fast', 'base', 'slow', 'draw', 'move', 'zoom'].forEach(k => { css[k] = ms(cs.getPropertyValue('--motion-' + k)); });
      const ease = {}; ['standard', 'exit', 'zoom', 'pop'].forEach(k => { ease[k] = cs.getPropertyValue('--ease-' + k).replace(/\s/g, ''); });
      return { css, js: M.ms, ease, jsEase: Object.fromEntries(Object.entries(M.ease).map(([k, v]) => [k, v.replace(/\s/g, '')])), stagger: ms(cs.getPropertyValue('--stagger-step')), hold: ms(cs.getPropertyValue('--hold-intro')), jsStagger: M.stagger, jsHold: M.introHold };
    });
    const want = { instant: 100, fast: 160, base: 240, slow: 360, draw: 520, move: 600, zoom: 700 };
    for (const k in want) expect(tok.css[k] === want[k] && tok.js[k] === want[k], `--motion-${k} is ${want[k]}ms in CSS and MCU_MOTION`, tok);
    expect(tok.ease.standard === 'cubic-bezier(.2,.8,.2,1)' && tok.ease.exit === 'cubic-bezier(.4,0,1,1)' && tok.ease.zoom === 'cubic-bezier(.45,0,.25,1)' && tok.ease.pop === 'cubic-bezier(.2,1.5,.4,1)', 'the four curves', tok.ease);
    for (const k in tok.ease) expect(tok.ease[k] === tok.jsEase[k], `--ease-${k} matches MCU_MOTION.ease.${k}`, tok);
    expect(tok.stagger === 40 && tok.jsStagger === 40 && tok.hold === 1750 && tok.jsHold === 1750, 'stagger 40ms and the intro hold 1750ms', tok);
    expect(await page.evaluate(() => window.MCU_BIRDS_EYE_HOLD) === 2000, 'the 2.0 s hold stays for every other flight (back to the Multiverse, a pin)');
    errors.push(...pe.map(e => 'tokens page: ' + e));
    await ctx.close();
  }

  // ---- Reduce motion from the system, under Auto ------------------------
  {
    const { ctx, page, errors: pe } = await ctxPage(browser, { ...DESKTOP, reducedMotion: 'reduce' }, 'window.MCU_FORCE_INTRO = true;');
    await page.goto(URL);
    await appReady(page);
    const r = out.reduced = await page.evaluate(() => {
      const d = document.querySelector('.drawer');
      return { cls: document.documentElement.classList.contains('reduce-motion'), landing: /landing-|intro-build/.test(document.documentElement.className), drawer: d ? getComputedStyle(d).transitionDuration : null, reduced: window.MCU_MOTION.reduced(), plays: window.MCU_MOTION.plays() };
    });
    expect(r.cls && r.reduced && !r.plays, 'the system setting under Auto puts reduce-motion on <html>', r);
    expect(!r.landing, 'no landing under Reduce motion', r);
    expect(r.drawer === null || parseFloat(r.drawer) < 0.001, 'the drawer slide is cut by the system setting too', r);
    errors.push(...pe.map(e => 'reduced page: ' + e));
    await ctx.close();
  }

  // ---- The landing, desktop: the bird's-eye builds ----------------------
  {
    const { ctx, page, errors: pe } = await ctxPage(browser, DESKTOP, 'window.MCU_FORCE_INTRO = true;');
    await page.goto(URL, { waitUntil: 'commit' });
    await page.waitForFunction(() => document.documentElement.classList.contains('intro-build'), null, { timeout: 30000, polling: 'raf' });
    const t0 = Date.now();
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const start = out.introStart = await page.evaluate(() => {
      const root = document.documentElement, tb = document.querySelector('.toolbar'), bar = document.querySelector('.time-bar');
      const cs = [...document.querySelectorAll('.canvas .card')].filter(c => c.style.getPropertyValue('--intro-d'));
      const xs = cs.map(c => [parseFloat(c.style.getPropertyValue('--intro-d')), c.getBoundingClientRect().left]).sort((a, b) => a[0] - b[0]);
      const ds = xs.map(v => v[0]);
      const imgs = cs.flatMap(c => [...c.querySelectorAll('img')]);
      return {
        leftToRight: xs.every((v, i) => !i || v[1] >= xs[i - 1][1] - 8),
        upNextOp: (() => { const u = document.querySelector('.spatial-overall'); return u ? getComputedStyle(u).opacity : '0'; })(),
        eraOp: (() => { const u = document.querySelector('.era-name-box'); return u ? getComputedStyle(u).opacity : '0'; })(), posters: imgs.filter(i => i.complete).length + '/' + imgs.length, postersDone: imgs.every(i => i.complete),
        cls: root.className, boot: !!document.getElementById('mcu-boot-leaving'), bootLive: !!document.getElementById('mcu-boot'),
        header: getComputedStyle(tb).animationName, bar: bar ? getComputedStyle(bar).animationName : null,
        cards: ds.length, first: ds[0], last: ds[ds.length - 1], ordered: ds.every((d, i) => !i || d >= ds[i - 1]),
        scale: new DOMMatrix(getComputedStyle(document.querySelector('.canvas')).transform).a,
      };
    });
    // (The startup screen may already be gone: it fades in 160ms.)
    expect(start.cls.includes('landing-nav') && !start.bootLive, 'the startup screen leaves over the app as the landing starts', start);
    expect(start.header === 'm-slide-down-in' && start.bar === 'm-slide-up-in', 'the header and the time bar slide in', start);
    expect(start.cards > 20 && start.ordered && start.leftToRight && start.first === 380 && start.last === 900, 'the titles come in left to right, 380 to 900ms', start);
    expect(start.postersDone, 'the build starts once the posters on screen have loaded', start.posters);
    expect(start.cls.includes('intro-quiet') && start.upNextOp === '0' && start.eraOp === '0', 'the bird\'s-eye holds back the era names and Up next', start);
    // (The build ends after the Nexus badges, the last of its one-after-another fades: 1900 + 240 + 60ms.)
    await page.waitForTimeout(Math.max(0, 2500 - (Date.now() - t0)));
    const built = out.introBuilt = await page.evaluate(() => ({ cls: document.documentElement.className, boot: !!document.getElementById('mcu-boot-leaving'), scale: new DOMMatrix(getComputedStyle(document.querySelector('.canvas')).transform).a }));
    expect(!/landing-nav|intro-build/.test(built.cls) && !built.boot, 'the landing classes and the startup screen are gone after the build', built);
    expect(Math.abs(start.scale / built.scale - 0.94) < 0.02, 'the camera starts 6% further out and settles onto the bird\'s-eye', { start: start.scale, built: built.scale });
    // (Built at 2140ms, held 1.75 s, glided in by 4590ms.)
    await page.waitForTimeout(Math.max(0, 5500 - (Date.now() - t0)));
    const landed = out.introLanded = await scaleOf(page);
    expect(landed > 0.8, 'after the 1.75 s hold on the built bird\'s-eye the camera glides in to the reading zoom', landed);
    const early = built.cls.includes('intro-quiet'); // still held back once the bird's-eye is built
    await page.waitForTimeout(Math.max(0, 6900 - (Date.now() - t0)));
    const shown = out.introRevealed = await page.evaluate(() => ({ quiet: document.documentElement.classList.contains('intro-quiet'), upNext: (() => { const u = document.querySelector('.spatial-overall'); return u ? +getComputedStyle(u).opacity : null; })() }));
    expect(early && !shown.quiet && (shown.upNext === null || shown.upNext > 0.5), 'Up next and the era names come in only after the camera has landed', { early, ...shown });
    errors.push(...pe.map(e => 'intro page: ' + e));

    // The startup screen covers the page while it waits: nothing the app
    // draws shows through it (its z-index was missing from the CSS).
    await page.route(/\.(jpe?g|png|webp)(\?|$)/, async (r) => { await new Promise(x => setTimeout(x, 2500)); r.continue().catch(() => {}); });
    await page.goto(URL, { waitUntil: 'commit' });
    await page.waitForFunction(() => !!document.querySelector('.toolbar') && !!document.getElementById('mcu-boot-leaving'), null, { timeout: 30000, polling: 'raf' });
    const cover = out.bootCover = await page.evaluate(() => {
      const boot = document.getElementById('mcu-boot-leaving');
      const hit = document.elementFromPoint(innerWidth / 2, 40);
      return { z: getComputedStyle(boot).zIndex, covered: !!hit && !!hit.closest('#mcu-boot-leaving'), toolbarOpacity: getComputedStyle(document.querySelector('.toolbar')).opacity };
    });
    expect(cover.z === '200' && cover.covered, 'the startup screen covers the header while the posters load', cover);
    await page.unroute(/\.(jpe?g|png|webp)(\?|$)/);

    // A reload plays the intro again (Andre, 2026-12-13: "Returning visits,
    // let's please still play the intro animation"); no pin flies to the logo.
    await page.goto(URL, { waitUntil: 'commit' });
    await page.waitForFunction(() => document.documentElement.classList.contains('intro-build'), null, { timeout: 30000, polling: 'raf' }).catch(() => {});
    const again = out.reload = await page.evaluate(() => ({ cls: document.documentElement.className, logo: getComputedStyle(document.querySelector('.brand-mark')).opacity }));
    expect(again.cls.includes('intro-build') && !again.cls.includes('landing-quiet') && again.logo === '1', 'a reload plays the intro again, and the logo stays put', again);
    await ctx.close();
  }

  // ---- The first visit: the bird's-eye waits behind the welcome ---------
  // (Andre, 2026-12-26: "The page should stay on the birdeye view until you
  // dismiss this window, for about a second or so".) A key in the welcome
  // doesn't end it. Explore connections rests the view a second and then
  // zooms in; Browse Guides and Explainers opens Guides, where nothing is left
  // waiting to move the camera, and Connections then opens framed as usual.
  await Promise.all(['explore', 'guides'].map(async (way) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript('window.MCU_FORCE_INTRO = true;');
    const page = await ctx.newPage(); const pe = []; page.on('pageerror', e => pe.push(e.message));
    await page.goto(URL, { waitUntil: 'commit' });
    await page.waitForSelector('.welcome-start', { timeout: 30000 });
    await page.waitForFunction(() => document.documentElement.classList.contains('intro-quiet') && !document.documentElement.classList.contains('intro-build'), null, { timeout: 30000 });
    await page.keyboard.press('Shift');
    await page.waitForTimeout(6000); // past the hold and the fallback a returning visit has
    const behind = { scale: await scaleOf(page), quiet: await page.evaluate(() => document.documentElement.classList.contains('intro-quiet')) };
    expect(behind.scale < 0.5 && behind.quiet, `first visit (${way}): the bird's-eye stays while the welcome is up`, behind);
    // Timed in the page, so a busy computer doesn't change the answer.
    await page.evaluate(() => {
      const at = window.__at = {};
      const k = () => { const c = document.querySelector('.canvas'); return c ? new DOMMatrix(getComputedStyle(c).transform).a : 0; }, from = k();
      const f = () => {
        const now = performance.now();
        if (!at.closed && !document.querySelector('.welcome-start')) at.closed = now;
        if (at.closed && !at.moved && k() > from * 1.05) at.moved = now;
        requestAnimationFrame(f);
      };
      f();
    });
    if (way === 'guides') {
      await page.click('.welcome-guides');
      await page.waitForSelector('.g-page', { timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(3500); // past the second's rest and the zoom
      const there = await page.evaluate(() => ({ guides: !!document.querySelector('.g-page'), canvas: !!document.querySelector('.canvas'), moved: !!window.__at.moved, cls: document.documentElement.className }));
      await page.keyboard.press('1'); await page.waitForSelector('.canvas .card', { timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(500);
      const back = await scaleOf(page); await page.waitForTimeout(2500);
      const still = await scaleOf(page);
      (out.welcomeHold = out.welcomeHold || {})[way] = { ...there, back, still };
      expect(there.guides && !there.canvas && !there.moved && !/intro-quiet|eras-quiet/.test(there.cls), 'first visit (guides): lands on Guides, with no zoom and nothing held back', there);
      expect(back > 0.8 && Math.abs(still - back) < 0.01, 'first visit (guides): Connections then opens at the reading zoom, and stays', { back, still });
      errors.push(...pe.map(e => `welcome ${way} page: ` + e));
      await ctx.close();
      return;
    }
    await page.click('.welcome-start');
    await page.waitForFunction(() => window.__at.moved, null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(2600);
    const at = await page.evaluate(() => window.__at), scale = await scaleOf(page);
    const rest = Math.round(at.moved - at.closed);
    (out.welcomeHold = out.welcomeHold || {})[way] = { rest, scale };
    expect(rest >= 900 && scale > 0.8, `first visit (${way}): the view rests about a second after the welcome closes, then zooms in`, { rest, scale });
    errors.push(...pe.map(e => `welcome ${way} page: ` + e));
    await ctx.close();
  }));

  // ---- A key ends the landing at once ------------------------------------
  {
    const { ctx, page, errors: pe } = await ctxPage(browser, DESKTOP, 'window.MCU_FORCE_INTRO = true;');
    await page.goto(URL, { waitUntil: 'commit' });
    await page.waitForFunction(() => document.documentElement.classList.contains('intro-build'), null, { timeout: 30000, polling: 'raf' });
    await page.keyboard.press('Shift');
    const k = out.keyEnds = await page.evaluate(() => document.documentElement.className);
    expect(!/landing-nav|intro-build/.test(k), 'a key ends the landing at once', k);
    const s1 = await scaleOf(page); await page.waitForTimeout(3200); const s2 = await scaleOf(page);
    expect(s2 < 0.5 && Math.abs(s1 - s2) < 0.02, 'and the camera stays where it was (no glide in after it)', { s1, s2 });
    errors.push(...pe.map(e => 'key page: ' + e));
    await ctx.close();
  }

  // ---- The landing, phone list: the bars slide, the rows are just there --
  {
    const { ctx, page, errors: pe } = await ctxPage(browser, PHONE, 'window.MCU_FORCE_INTRO = true;');
    await page.goto(URL, { waitUntil: 'commit' });
    await page.waitForFunction(() => document.documentElement.classList.contains('landing-nav'), null, { timeout: 30000, polling: 'raf' });
    const ph = out.phoneList = await page.evaluate(() => {
      // The rows themselves (the meters lighting up and Up next's own
      // entrance were there before, and stay).
      const rows = [...document.querySelectorAll('.m-lrow, .m-group')].filter(e => e.getAnimations().some(a => a.playState === 'running'));
      return { cls: document.documentElement.className, bar: getComputedStyle(document.querySelector('.m-appbar')).animationName, tabs: getComputedStyle(document.querySelector('.m-navbar')).animationName, canvas: !!document.querySelector('.canvas'), moving: rows.length };
    });
    expect(!ph.canvas && ph.bar === 'm-slide-down-in' && ph.tabs === 'm-slide-up-in' && !ph.cls.includes('intro-build'), 'on a phone list the header and tab bar slide in', ph);
    expect(ph.moving === 0, 'and the list loads at once, no fade or stagger (Andre, 2026-12-13)', ph);
    errors.push(...pe.map(e => 'phone landing page: ' + e));
    await ctx.close();
  }

  // ---- M1, M3, M4 on desktop ---------------------------------------------
  {
    const { ctx, page, errors: pe } = await ctxPage(browser, DESKTOP, 'window.MCU_FORCE_MOTION = true;');
    await page.goto(URL);
    await appReady(page);
    // M3: a sort glides the camera with the cards (Release date).
    await page.getByRole('button', { name: /Start to end/ }).first().click();
    await page.waitForTimeout(400);
    const xs = await page.evaluate(async () => {
      const pick = [...document.querySelectorAll('[role="option"], [role="menuitemradio"], [role="menuitem"], button')].find(b => b.textContent.trim().startsWith('Release date'));
      if (!pick) return null;
      const c = document.querySelector('.canvas'); const seen = [];
      pick.click();
      const t0 = performance.now();
      while (performance.now() - t0 < 900) { seen.push(Math.round(new DOMMatrix(getComputedStyle(c).transform).f)); await new Promise(r => requestAnimationFrame(r)); }
      return seen;
    });
    out.sortGlide = xs && [xs[0], xs[xs.length - 1], new Set(xs).size];
    expect(xs && new Set(xs).size > 4, 'a sort glides the camera (several frames between), not a cut (M3)', out.sortGlide);
    await page.waitForTimeout(800);
    // M4: search narrows the canvas: the cards it takes away fade out as copies.
    const before = await page.evaluate(() => document.querySelectorAll('.canvas .card:not(.m-leaving)').length);
    await page.locator('.toolbar input').first().fill('Thor');
    const gone = out.filterOut = await page.evaluate(async (before) => {
      const t0 = performance.now();
      let leaving = 0;
      while (performance.now() - t0 < 1500 && !leaving) { leaving = document.querySelectorAll('.canvas .card.m-leaving').length; await new Promise(r => requestAnimationFrame(r)); }
      return { before, leaving, after: document.querySelectorAll('.canvas .card:not(.m-leaving)').length };
    }, before);
    expect(gone.leaving > 0 && gone.after < gone.before, 'the cards a search or filter takes away fade out (M4)', gone);
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => document.querySelectorAll('.m-leaving').length) === 0, 'and their copies are gone after the exit');
    await page.locator('.toolbar input').first().fill('');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(900);
    // M1: Titles, then back to Connections.
    // Sampled in the page from before the click (the copy lives only until
    // 240ms after the new view mounts, so a slow machine can miss it).
    await page.evaluate(() => {
      window.__sw = { leaving: false };
      const t0 = performance.now();
      const tick = () => {
        const c = document.querySelector('.app > .viewport.m-leaving');
        if (c && !window.__sw.leaving) window.__sw = { leaving: true, fixed: c.style.position, z: c.style.zIndex };
        if (performance.now() - t0 < 1500) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await page.click('.toolbar >> text=Titles');
    await page.waitForTimeout(700);
    const sw = out.section = await page.evaluate(() => window.__sw);
    expect(sw.leaving && sw.fixed === 'fixed' && sw.z === '60', 'a section switch dissolves the old view, a copy over the new one where it was (M1)', sw);
    expect(await page.evaluate(() => document.querySelectorAll('.m-leaving').length) === 0, 'the old view\'s copy is gone after its exit');
    // The Seen mark pops in; Undo fades the toast out without a blink (its
    // copy never drops to nothing first) and the mark shrinks away.
    const seen = out.seenAndUndo = await page.evaluate(async () => {
      const btn = [...document.querySelectorAll('.dlist button')].find(b => /seen/i.test(b.getAttribute('aria-label') || '') && !/unseen/i.test(b.getAttribute('aria-label') || ''));
      if (!btn) return null;
      btn.click();
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const mark = document.querySelector('.dl-seen:not(.m-leaving)');
      const pop = mark ? mark.getAnimations().length : 0;
      await new Promise(r => setTimeout(r, 600));
      const undo = document.querySelector('.mcu-toast:not(.m-leaving) .mt-undo');
      if (!undo) return { pop, undo: false };
      undo.click();
      const ops = []; let markCopy = 0;
      const t0 = performance.now();
      while (performance.now() - t0 < 120) {
        // A blink is in the first frames. By 120ms an ordinary fade is already
        // near 0.4, so only the first 80ms are judged.
        if (performance.now() - t0 < 80) document.querySelectorAll('.mcu-toast').forEach(e => ops.push(+getComputedStyle(e).opacity));
        markCopy = Math.max(markCopy, document.querySelectorAll('.dl-seen.m-leaving').length);
        await new Promise(r => requestAnimationFrame(r));
      }
      return { pop, undo: true, minOpacity: Math.min(...ops), markCopy };
    });
    expect(seen && seen.pop > 0, 'the Seen mark pops in', seen);
    expect(seen && seen.undo && seen.minOpacity > 0.5 && seen.markCopy > 0, 'Undo fades the toast without a blink, and the mark shrinks away', seen);
    await page.waitForTimeout(500);
    // The list narrows as the details panel slides in: the rows take their
    // width at once and the cells on screen glide from where they were.
    const padBefore = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.dlist')).paddingRight));
    await page.locator('.dl-open').first().click();
    const pads = out.drawerPadding = await page.evaluate(async () => {
      await new Promise(r => requestAnimationFrame(r));
      const d = document.querySelector('.dlist');
      const gliding = [...d.querySelectorAll('.dl-row > *')].filter(c => c.getAnimations().some(a => a.effect && a.effect.getKeyframes().some(k => k.translate))).length;
      return { pad: Math.round(parseFloat(getComputedStyle(d).paddingRight)), gliding, transition: getComputedStyle(d).transitionProperty };
    });
    expect(pads.pad > padBefore && pads.gliding > 10 && !/padding/.test(pads.transition), 'the Titles list narrows as the details panel opens, its cells gliding (no width animated)', { padBefore, ...pads });
    errors.push(...pe.map(e => 'desktop moments page: ' + e));
    await ctx.close();
  }

  // ---- M1 on a narrower window: Up next stays, the titles come back ------
  {
    const { ctx, page, errors: pe } = await ctxPage(browser, { viewport: { width: 1024, height: 768 } }, 'window.MCU_FORCE_MOTION = true;');
    await page.goto(URL);
    await appReady(page);
    await page.waitForTimeout(600);
    const panel = () => page.evaluate(async () => {
      const seen = new Set();
      const t0 = performance.now();
      while (performance.now() - t0 < 360) {
        document.querySelectorAll('.spatial-overall:not(.m-leaving *)').forEach(e => { if (e.querySelector('.un-fade') && e.querySelector('.un-fade').getAnimations().some(a => a.playState === 'running')) seen.add('content-anim'); let o = 1, n = e; while (n && n !== document.body) { o *= +getComputedStyle(n).opacity; n = n.parentElement; } seen.add(o.toFixed(2) + '@' + Math.round(e.getBoundingClientRect().top)); });
        await new Promise(r => requestAnimationFrame(r));
      }
      return [...seen];
    });
    await page.click('.toolbar >> text=Titles');
    const toTitles = out.upNextToTitles = await panel();
    expect(toTitles.length === 1 && toTitles[0].startsWith('1.00'), 'the Up next panel stays put from Connections to Titles', toTitles);
    await page.waitForTimeout(500);
    await page.click('.toolbar >> text=Connections');
    const toConn = out.upNextToConnections = await panel();
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => document.querySelectorAll('.m-leaving').length) === 0, 'back on Connections, the old view\'s copy has dissolved');
    expect(toConn.length === 1 && toConn[0].startsWith('1.00'), 'and the Up next panel stays put', toConn);
    errors.push(...pe.map(e => 'narrow moments page: ' + e));
    await ctx.close();
  }

  // ---- M2 and the toast's exit on a phone --------------------------------
  {
    const { ctx, page, errors: pe } = await ctxPage(browser, PHONE, 'window.MCU_FORCE_MOTION = true;');
    await page.goto(URL);
    await appReady(page);
    await page.locator('.m-lrow').first().click();
    await page.waitForSelector('.m-sheet', { timeout: 5000 });
    await page.waitForTimeout(400);
    await page.keyboard.press('Escape');
    const m2 = out.sheetClose = await page.evaluate(() => {
      const copy = document.querySelector('.m-sheet.m-leaving'), live = document.querySelector('.m-sheet:not(.m-leaving)');
      return { copy: !!copy, live: !!live, anim: copy ? copy.getAnimations().length : 0, scrim: !!document.querySelector('.m-scrim.m-leaving'), inert: copy ? copy.inert : null };
    });
    expect(m2.copy && !m2.live && m2.anim > 0 && m2.scrim && m2.inert, 'a phone sheet closed with Escape slides down and its scrim fades (M2)', m2);
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => document.querySelectorAll('.m-leaving').length) === 0, 'the closed sheet\'s copy is gone after its exit');
    // A toast: mark a title seen, then its ×.
    const btn = page.locator('.m-lrow button[aria-label*="seen" i]').first();
    if (await btn.count()) {
      await btn.click();
      await page.waitForSelector('.mcu-toast', { timeout: 4000 });
      await page.waitForTimeout(350);
      await page.locator('.mcu-toast:not(.m-leaving) .mt-x').first().click();
      const t = out.toast = await page.evaluate(() => ({ copy: !!document.querySelector('.mcu-toast.m-leaving'), live: !!document.querySelector('.mcu-toast:not(.m-leaving)') }));
      expect(t.copy && !t.live, 'a toast closed with × fades and drops (M4)', t);
    } else expect(false, 'a phone row has a Seen button');
    errors.push(...pe.map(e => 'phone moments page: ' + e));
    await ctx.close();
  }

  console.log(JSON.stringify({ ...out, errors }, null, 1));
  await browser.close();
  if (!process.env.QA_URL) server.close();
  process.exit(errors.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
