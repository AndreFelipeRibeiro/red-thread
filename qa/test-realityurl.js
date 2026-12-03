const QA_PORT = +process.env.PORT || 8473; // regress/quick give each check its own port
// The count pill's reality menu and Filters' Where are one state (Notion "The
// count pill's reality menu doesn't update the address (?reality=)", Andre,
// 2026-12-02: "if that action is initiated directly on the title counter …
// the url stays the same"). With the V6 switch on (REALITIES=1), on desktop
// Connections:
//   - unchecking a reality in the pill's menu writes reality= (the realities
//     still shown), in the lanes and in Release order, and a reload keeps it:
//     the same rows checked, the same pill;
//   - checking every reality again drops reality= from the address;
//   - unchecking every one writes reality=none, the pill says "Every reality
//     hidden", and a reload keeps it;
//   - a reality= link opens with the menu agreeing (only those rows checked);
//   - Back and Forward leave the address and the menu agreeing.
// With the switch off (plain run) there is no menu and reality= is ignored.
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
const MOBILE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const DESKTOP = { viewport: { width: 1440, height: 900 } };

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

const V6 = process.env.REALITIES === '1';
const INIT = (lang) => `localStorage.setItem('mcu.welcome.v1','test'); localStorage.setItem('mcu.lang.v1','${lang}');`;

const ALL = ['10005', '616', '828', '86445', 'tva', 'whatif'];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await new Promise(r => server.listen(QA_PORT, '127.0.0.1', r));
  const browser = await chromium.launch();
  const errors = [], R = {};
  const { ctx, page, errors: pageErrors } = await ctxPage(browser, DESKTOP, INIT('en'));
  const reality = () => page.evaluate(() => new URLSearchParams(location.search).get('reality'));
  const state = () => page.evaluate(async () => {
    const pill = document.querySelector('.ctx-pill');
    if (!pill) return null;
    if (!document.querySelector('.ctx-menu')) { pill.click(); await new Promise((r) => setTimeout(r, 300)); }
    const rows = [...document.querySelectorAll('.ctx-menu label')];
    const checked = rows.filter((l) => l.querySelector('[data-checked]')).map((l) => l.dataset.reality).sort();
    return { pill: pill.textContent, checked, reality: new URLSearchParams(location.search).get('reality') };
  });
  const toggle = async (ids) => {
    await state();
    for (const id of ids) { await page.click(`.ctx-menu [data-reality="${id}"] [data-slot="checkbox"]`); await wait(250); }
    await page.keyboard.press('Escape'); await wait(300);
  };
  const reload = async () => { await page.reload(); await settle(page); await wait(800); };
  // A shown set agrees when the address names exactly the rows checked.
  const agrees = (s) => s && (s.reality == null ? s.checked.join() === ALL.join() : s.reality === 'none' ? s.checked.length === 0 : s.reality.split(',').sort().join() === s.checked.join());

  if (!V6) {
    await page.goto(URL + '?reality=tva'); await settle(page); await wait(600);
    R.off = { menu: !!(await page.$('.ctx-pill')), reality: await reality() };
    if (R.off.menu) errors.push('with the switch off there is no realities menu');
  } else {
    // The lanes (Story order, desktop's default with the switch on).
    await page.goto(URL); await settle(page); await wait(800);
    await toggle(['616']);
    const a = R.lanesOff616 = await state();
    if (!a || a.reality !== '10005,828,86445,tva,whatif') errors.push('unchecking the Sacred Timeline in the pill writes reality= with the other five: ' + JSON.stringify(a));
    if (!agrees(a)) errors.push('the menu and the address agree after a toggle: ' + JSON.stringify(a));
    await page.keyboard.press('Escape'); await wait(200);
    await reload();
    const b = R.lanesReload = await state();
    if (!b || b.reality !== a.reality || b.checked.join() !== a.checked.join() || b.pill !== a.pill) errors.push('a reload keeps the pill\'s realities: ' + JSON.stringify({ before: a, after: b }));
    await page.keyboard.press('Escape'); await wait(200);
    await toggle(['616']);
    const c = R.allBack = await state();
    if (!c || c.reality !== null || c.checked.join() !== ALL.join()) errors.push('checking every reality again drops reality= from the address: ' + JSON.stringify(c));
    await page.keyboard.press('Escape'); await wait(200);

    // Every reality off: reality=none, said in the pill, kept on reload.
    await toggle(ALL);
    const d = R.none = await state();
    if (!d || d.reality !== 'none' || d.checked.length || !/Every reality hidden/.test(d.pill)) errors.push('every reality off writes reality=none and the pill says "Every reality hidden": ' + JSON.stringify(d));
    await page.keyboard.press('Escape'); await wait(200);
    await reload();
    const e = R.noneReload = await state();
    if (!e || e.reality !== 'none' || e.checked.length || !/Every reality hidden/.test(e.pill)) errors.push('a reload keeps reality=none: ' + JSON.stringify(e));
    await page.keyboard.press('Escape'); await wait(200);
    // The pill's × shows every reality again.
    await page.click('.ctx-where-clear'); await wait(400);
    const f = R.cleared = await state();
    if (!f || f.reality !== null || f.checked.join() !== ALL.join()) errors.push('the pill\'s × shows every reality and drops reality=: ' + JSON.stringify(f));
    await page.keyboard.press('Escape'); await wait(200);

    // Release order: the same, the cards dim and the count leaves them out.
    await page.goto(URL + '?sort=release'); await settle(page); await wait(800);
    await toggle(['tva']);
    const g = R.release = await state();
    if (!g || g.reality !== '10005,616,828,86445,whatif' || !agrees(g)) errors.push('in Release order, unchecking Outside time writes reality=: ' + JSON.stringify(g));
    if (g && /^64 titles/.test(g.pill)) errors.push('the count leaves the hidden reality out: ' + JSON.stringify(g));
    await page.keyboard.press('Escape'); await wait(200);
    await reload();
    const h = R.releaseReload = await state();
    if (!h || h.reality !== g.reality || h.checked.join() !== g.checked.join()) errors.push('a reload keeps it in Release order: ' + JSON.stringify({ before: g, after: h }));
    await page.keyboard.press('Escape'); await wait(200);

    // A Where link opens with the menu agreeing.
    await page.goto(URL + '?reality=828,tva'); await settle(page); await wait(800);
    const i = R.link = await state();
    if (!i || i.checked.join() !== '828,tva' || i.reality !== '828,tva') errors.push('a reality= link opens with only its realities checked in the menu: ' + JSON.stringify(i));
    await page.keyboard.press('Escape'); await wait(200);

    // Back and Forward: the address and the menu still agree.
    await toggle(['whatif']);
    await page.goBack(); await wait(800);
    const j = R.back = await state();
    if (!agrees(j)) errors.push('after Back, the address and the menu agree: ' + JSON.stringify(j));
    await page.keyboard.press('Escape'); await wait(200);
    await page.goForward(); await wait(800);
    const k = R.forward = await state();
    if (!agrees(k)) errors.push('after Forward, the address and the menu agree: ' + JSON.stringify(k));
  }
  errors.push(...pageErrors);
  await ctx.close();
  await browser.close();
  server.close();
  console.log(JSON.stringify({ errors, ...R }, null, 1));
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
