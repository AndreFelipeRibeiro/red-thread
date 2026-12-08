const QA_PORT = +process.env.PORT || 8475; // regress/quick give each check its own port
// Phones: the count pill gets a chevron and opens Filters at Where (Notion
// "Phone: the count pill gets a chevron and opens Filters at Where", Andre,
// 2026-12-02). On a phone's Connections
// canvas (375 x 812 and 320 x 640):
//   - the pill shows the desktop pill's chevron with no filter, and with
//     Where alone drops it, as desktop's Filtered (Andre, 2026-12-07: "Let’s
//     follow the desktop closer"); its corners are desktop's 8px step
//     (radius-md), not a full pill;
//   - a tap on it opens the Filters sheet scrolled so Where is in view (its
//     heading in the sheet's top half), the heading flashing once; When and
//     What stay in the sheet;
//   - a reality toggled there writes reality=, and "Show N titles" closes
//     the sheet with the pill naming the realities, as Where does;
//   - the header's Filters button still opens the sheet at its top.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');

const S = __dirname;
const ROOT = path.join(S, '..');
// The built tree, as qa/serve-site.js serves it: SITE (relative to qa/), else dist/.
const SITE = process.env.SITE ? path.join(S, process.env.SITE) : path.join(ROOT, 'dist');
const V = path.join(S, 'vendor');
const VENDOR = {
  'react@18.3.1/umd/react.development.js': 'x-react-18.3.1/package/umd/react.development.js',
  'react-dom@18.3.1/umd/react-dom.development.js': 'x-react-dom-18.3.1/package/umd/react-dom.development.js',
  'react@18.3.1/umd/react.production.min.js': 'x-react-18.3.1/package/umd/react.production.min.js',
  'react-dom@18.3.1/umd/react-dom.production.min.js': 'x-react-dom-18.3.1/package/umd/react-dom.production.min.js',
  '@babel/standalone@7.29.0/babel.min.js': 'x-babel-standalone-7.29.0/package/babel.min.js',
  '@supabase/supabase-js@2.112.2/dist/umd/supabase.js': 'x-supabase-supabase-js-2.112.2/package/dist/umd/supabase.js',
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.jsx': 'text/babel', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const URL = 'http://127.0.0.1:' + QA_PORT + '/';
const MOBILE = { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true };
const SMALL = { viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true };

async function ctxPage(browser, opts, init) {
  const ctx = await browser.newContext(opts);
  if (init) await ctx.addInitScript(init);
  if (!process.env.NUDGE) await ctx.addInitScript("try { if (!localStorage.getItem('mcu.signInNudge.v1')) localStorage.setItem('mcu.signInNudge.v1', '2'); } catch (e) {}");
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
const settle = page => require('./ready').appReady(page);

const INIT = (lang) => `localStorage.setItem('mcu.welcome.v1','test'); localStorage.setItem('mcu.lang.v1','${lang}');`;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await new Promise(r => server.listen(QA_PORT, '127.0.0.1', r));
  const browser = await chromium.launch();
  const errors = [], R = {};
  for (const [name, opts] of [['375', MOBILE], ['320', SMALL]]) {
    const { ctx, page, errors: pageErrors } = await ctxPage(browser, opts, INIT('en'));
    const pill = () => page.evaluate(() => {
      const p = document.querySelector('.ctx-pill');
      return p ? { text: p.innerText.replace(/\s+/g, ' ').trim(), chevron: !!p.querySelector('.ctx-chevron'), opens: !!p.querySelector('.ctx-open'), radius: parseFloat(getComputedStyle(p).borderTopLeftRadius), h: p.getBoundingClientRect().height } : null;
    });
    const sheet = () => page.evaluate(() => {
      const d = document.querySelector('[role="dialog"]'), b = document.querySelector('.m-sheet-body'), w = document.querySelector('.f-where');
      if (!d || !b) return null;
      const br = b.getBoundingClientRect(), wr = w ? w.getBoundingClientRect() : null;
      return { scrollTop: Math.round(b.scrollTop), whereTop: wr ? Math.round(wr.top - br.top) : null, whereBottom: wr ? Math.round(wr.bottom - br.top) : null,
        height: Math.round(b.clientHeight), flash: !!document.querySelector('.f-where .f-flash'), when: !!d.querySelector('.f-when'), what: !!d.querySelector('.f-what') };
    });
    await page.goto(URL + '?view=spatial&sort=chrono'); await settle(page); await wait(600);
    const a = R[name + ' rest'] = await pill();
    if (!a || !a.chevron || !a.opens) errors.push(`${name}: the phone pill shows the chevron and opens Filters: ` + JSON.stringify(a));
    if (a && !(a.radius >= 8 && a.radius <= 10)) errors.push(`${name}: the phone pill has desktop's corners (radius-md), not a full pill: ` + JSON.stringify(a));
    await page.click('.ctx-pill .ctx-open'); await wait(700);
    const s = R[name + ' sheet'] = await sheet();
    if (!s) errors.push(`${name}: a tap on the pill opens the Filters sheet`);
    else {
      if (s.whereTop == null || s.whereTop < 0 || s.whereTop > s.height / 2 || s.whereBottom > s.height) errors.push(`${name}: the sheet opens with Where in view, its heading in the top half: ` + JSON.stringify(s));
      if (!s.scrollTop) errors.push(`${name}: the sheet opens scrolled toward Where: ` + JSON.stringify(s));
      if (!s.flash) errors.push(`${name}: the Where heading flashes once: ` + JSON.stringify(s));
      if (!s.when || !s.what) errors.push(`${name}: When and What stay in the sheet: ` + JSON.stringify(s));
    }
    await page.click('.f-where [data-reality="tva"] button'); await wait(300);
    await page.click('.f-where [data-reality="828"] button'); await wait(300);
    R[name + ' url'] = await page.evaluate(() => new URLSearchParams(location.search).get('reality'));
    if (R[name + ' url'] !== '828,tva') errors.push(`${name}: realities toggled in the sheet write reality=: ` + R[name + ' url']);
    await page.click('.m-apply'); await wait(700);
    const b = R[name + ' after'] = await pill();
    if (await page.$('.m-sheet-body')) errors.push(`${name}: "Show N titles" closes the sheet`);
    if (!b || !/Outside time/.test(b.text) || !/Earth-828/.test(b.text) || b.chevron) errors.push(`${name}: the pill names the realities, with no chevron (desktop's Filtered): ` + JSON.stringify(b));
    if (b && !(b.radius >= 8 && b.radius <= 10)) errors.push(`${name}: the Filtered pill keeps desktop's corners: ` + JSON.stringify(b));
    // From Where alone, the pill opens Filters at Where again.
    await page.click('.ctx-where .ctx-open'); await wait(700);
    const c = R[name + ' again'] = await sheet();
    if (!c || c.whereTop == null || c.whereTop < 0 || c.whereTop > c.height / 2) errors.push(`${name}: from Where alone the pill opens Filters at Where: ` + JSON.stringify(c));
    await page.keyboard.press('Escape'); await wait(500);
    // The header's Filters button opens the sheet at its top.
    await page.click('.m-fpill'); await wait(700);
    const d = R[name + ' header'] = await sheet();
    if (!d || d.scrollTop !== 0 || d.flash) errors.push(`${name}: the header's Filters button opens the sheet at its top, no flash: ` + JSON.stringify(d));
    await page.keyboard.press('Escape'); await wait(400);
    errors.push(...pageErrors.map(e => `${name}: ${e}`));
    await ctx.close();
  }
  await browser.close();
  server.close();
  console.log(JSON.stringify({ errors, ...R }, null, 1));
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
