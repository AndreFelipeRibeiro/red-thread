// What is saved survives (Notion "Saved progress: two open tabs can erase a
// guest's Seen marks", site audit, 2026-12-26):
//   1. a guest's marks and skipped stops made in two tabs all stay, and show in both;
//   2. signed in, a setting changed just before leaving, while another upload
//      is on its way, or while the account can't be reached, still arrives;
//   3. leaving a page of posters downloads no poster nobody sees
//      (poster.tsx, useSettledSizes).
// The account is a fake one kept in this file: nothing reaches the real one.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8263; // regress/quick give each check its own port
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { appReady } = require('./ready');

const SITE = (process.env.SITE ? path.join(__dirname, process.env.SITE) : path.join(__dirname, '..'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const URL = `http://127.0.0.1:${QA_PORT}/`;
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

const errors = [];
const out = {};
const expect = (ok, msg) => { if (!ok) errors.push(msg); };

async function context(browser, { account } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const posters = [];
  await ctx.route('**/*', (route) => {
    const u = route.request().url();
    if (u.startsWith('http://127.0.0.1')) return route.continue();
    if (u.includes('image.tmdb.org')) { posters.push(u); return route.fulfill({ status: 200, contentType: 'image/png', body: PNG }); }
    // supabase-js: the fake client below is already there and can't be replaced.
    if (u.includes('unpkg.com') && account) return route.continue();
    return route.abort();
  });
  if (account) {
    // The database, in this process: { prefs, uploads, delay, down }.
    await ctx.exposeFunction('qaDb', async (what, row) => {
      const down = account.down;
      if (what === 'upsert') {
        account.asked += 1;
        await new Promise((r) => setTimeout(r, account.delay || 0));
        if (down) return { data: null, error: { message: 'failed to fetch' } };
        account.prefs = row.prefs; account.uploads.push(row.prefs);
        return { data: null, error: null };
      }
      if (down) return { data: null, error: { message: 'failed to fetch' } };
      return { data: account.prefs ? { prefs: account.prefs } : null, error: null };
    });
  }
  await ctx.addInitScript((signedIn) => {
    if (!localStorage.getItem('qa-seeded')) {
      localStorage.setItem('qa-seeded', '1');
      localStorage.setItem('mcu.welcome.v1', 'test'); localStorage.setItem('mcu.signInNudge.v1', '2');
      localStorage.setItem('mcu.lang.v1', 'en');
      if (signedIn) localStorage.setItem('mcu.auth.v1', '{}');
    }
    if (!signedIn) return;
    const session = { user: { id: 'qa-user', user_metadata: { name: 'QA' } } };
    const query = (table) => {
      let act = 'select', row = null;
      const run = () => (table === 'user_preferences' ? window.qaDb(act, row) : Promise.resolve({ data: [], error: null, status: 200 }));
      const q = { select: () => q, eq: () => q, abortSignal: () => q, delete: () => q, maybeSingle: () => q,
        upsert: (r) => { act = 'upsert'; row = r; return q; }, then: (a, b) => run().then(a, b) };
      return q;
    };
    const client = { from: query, auth: { getSession: () => Promise.resolve({ data: { session }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), signOut: () => Promise.resolve({}) } };
    Object.defineProperty(window, 'supabase', { value: { createClient: () => client }, writable: false, configurable: false });
  }, !!account);
  return { ctx, posters };
}
async function open(ctx, where) {
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.goto(URL + where); await appReady(page);
  return page;
}
const stored = (page) => page.evaluate(() => (JSON.parse(localStorage.getItem('mcu.collection.v1') || '{}').states || {}));
const markFirst = async (page) => { await page.locator('.dl-tsa .tsa-btn.seen:not(.on)').first().click(); await page.waitForTimeout(250); };
const marksShown = (page) => page.locator('.dl-tsa .tsa-btn.seen.on').count();
const setTheme = (page, theme) => page.evaluate((t) => window.MCU_PREFS.apply({ theme: t }), theme);
const theme = (page) => page.evaluate(() => window.MCU_PREFS.snapshot().theme);

(async () => {
  await new Promise((r) => server.listen(QA_PORT, r));
  const browser = await chromium.launch();

  // 1. Two tabs, a guest.
  {
    const { ctx } = await context(browser);
    const a = await open(ctx, '?view=list'), b = await open(ctx, '?view=list');
    await markFirst(a); await markFirst(a); await markFirst(b);
    const s = out.marks = { saved: Object.keys(await stored(a)).length, a: await marksShown(a), b: await marksShown(b) };
    expect(s.saved === 3, `two tabs: three titles were marked and ${s.saved} stayed saved`);
    expect(s.a === 3 && s.b === 3, `two tabs: each should show the three marks: ${JSON.stringify(s)}`);
    // Unmarking in one tab stays unmarked.
    await a.locator('.dl-tsa .tsa-btn.seen.on').first().click(); await a.waitForTimeout(250);
    await markFirst(b);
    const after = out.unmark = Object.keys(await stored(b)).length;
    expect(after === 3, `two tabs: one unmarked and one marked should leave 3 saved, not ${after}`);
    const skips = out.skips = await (async () => {
      const skip = (page, id) => page.evaluate((x) => { const g = window.MCU_GUIDE.all()[0]; const ids = window.MCU_GUIDE.stops(g, true).map((q) => q.id); window.MCU_GUIDE.setSkipped(g, ids[x], true); }, id);
      await skip(a, 0); await skip(b, 1); await a.waitForTimeout(150);
      return a.evaluate(() => { const g = window.MCU_GUIDE.all()[0]; return window.MCU_GUIDE.stops(g, true).slice(0, 2).map((q) => window.MCU_GUIDE.isSkipped(g, q.id)); });
    })();
    expect(skips.every(Boolean), `two tabs: a stop skipped in each should both be skipped: ${JSON.stringify(skips)}`);
    await ctx.close();
  }

  // 2. Signed in: a waiting setting is never undone.
  const fresh = (over) => ({ prefs: { theme: 'dark' }, uploads: [], asked: 0, delay: 0, down: false, ...over });
  {
    const account = fresh();
    const { ctx } = await context(browser, { account });
    let page = await open(ctx, ''); await page.waitForTimeout(400);
    expect(await theme(page) === 'dark', 'account: its theme should apply at sign-in');
    // Leave at once.
    await setTheme(page, 'light'); await page.close();
    page = await open(ctx, ''); await page.waitForTimeout(900);
    out.left = { shown: await theme(page), saved: account.prefs.theme };
    expect(out.left.shown === 'light' && out.left.saved === 'light', `account, changed then left at once: ${JSON.stringify(out.left)}, expected light`);
    // Change again while the first upload is on its way.
    account.delay = 1200; const n = account.asked;
    await setTheme(page, 'dark');
    for (let i = 0; i < 60 && account.asked === n; i++) await page.waitForTimeout(50);
    await setTheme(page, 'system'); await page.waitForTimeout(3400);
    out.busy = account.prefs.theme;
    expect(out.busy === 'system', `account, changed during an upload: ${out.busy} was saved, expected system`);
    const quiet = account.asked; await page.waitForTimeout(1500);
    expect(account.asked === quiet, 'account: nothing changed, and it kept uploading');
    await ctx.close();
  }
  {
    // The account can't be reached at first, then can.
    const account = fresh({ down: true });
    const { ctx } = await context(browser, { account });
    const page = await open(ctx, ''); await page.waitForTimeout(400);
    await setTheme(page, 'light'); await page.waitForTimeout(800);
    account.down = false;
    await page.evaluate(() => window.dispatchEvent(new Event('online'))); await page.waitForTimeout(900);
    out.back = { shown: await theme(page), saved: account.prefs.theme };
    expect(out.back.shown === 'light' && out.back.saved === 'light', `account, unreachable then back: ${JSON.stringify(out.back)}, expected light`);
    await ctx.close();
  }

  // 3. Posters.
  {
    const { ctx, posters } = await context(browser);
    const page = await open(ctx, '?view=list'); await page.waitForTimeout(600);
    const file = (u) => u.split('/').pop();
    const before = new Set(posters.filter((u) => !u.includes('/w342/')).map(file));
    const from = posters.length;
    await page.locator('.nav-tabs button').nth(2).click(); await page.waitForTimeout(1500);
    const used = new Set(await page.evaluate(() => [...document.images].map((i) => i.currentSrc)));
    const wasted = posters.slice(from).filter((u) => u.includes('/w342/') && before.has(file(u)) && !used.has(u));
    out.posters = { small: before.size, wasted: wasted.length };
    expect(before.size > 5, `posters: the list should load small posters (${before.size})`);
    expect(!wasted.length, `posters: leaving Titles downloaded ${wasted.length} posters nobody sees`);
    await ctx.close();
  }

  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})();
