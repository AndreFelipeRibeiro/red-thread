const QA_PORT = +process.env.PORT || 8471; // regress/quick give each check its own port
// Phones: the Sort button keeps its label for every sort on a 375px phone
// (iPhone SE) at the default text size, with realistic counts in the Seen
// and Watchlist pills (Andre's, 47 and 4). Story order and Tomatometer used
// to come out as the icon and the arrow only: the toolbar row's fit steps
// (useFitSteps in mobile.tsx, steps in phone-header.tsx) hid the label
// although the row was only ~12px short, which left a wide gap between
// Filters and the pills (Andre, 2026-12-01). Now step 4 swaps in a shorter
// word first ("Story", "RT"; Portuguese "Estreia", "RT"; Andre, 2026-12-02).
// English and Portuguese; the row must still fit (nothing past its edge) and
// the label must not be cut short.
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
const SE = { viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true };
const SORTS = ['release', 'chrono', 'phase', 'title', 'imdb', 'rt'];
const SEEN = 47, WATCH = 4;

// The toolbar row as it settled: its fit step, the Sort label, and whether
// anything runs past the row (count badges overhang on purpose: skipped).
const READ = () => {
  const row = document.querySelector('.m-toolrow');
  if (!row) return null;
  // The short name, or the shorter word that replaces it at step 4.
  const lab = [...row.querySelectorAll('.sort-menu-label')].find(e => e.getClientRects().length) || null;
  const box = row.getBoundingClientRect();
  const placed = (e) => { const p = getComputedStyle(e).position; return p === 'absolute' || p === 'fixed'; };
  const past = [...row.querySelectorAll('*')].filter(e => e.getClientRects().length && !placed(e) && !e.closest('.m-fcount'))
    .map(e => e.getBoundingClientRect().right - box.right).filter(d => d > 1);
  const pills = [...row.querySelectorAll('.status-counts [data-coll]')].map(b => b.innerText.trim());
  return {
    fit: row.dataset.fit,
    label: lab ? lab.textContent : null,
    shown: !!(lab && lab.getClientRects().length && lab.getBoundingClientRect().width > 0),
    cut: !!(lab && lab.scrollWidth > lab.clientWidth + 0.5),
    overflow: past.length ? Math.round(Math.max(...past)) : 0,
    pills,
  };
};

(async () => {
  await new Promise(r => server.listen(QA_PORT, '127.0.0.1', r));
  const browser = await chromium.launch();
  const errors = [], R = {};
  for (const lang of ['en', 'pt-BR']) {
    const { ctx, page, errors: pageErrors } = await ctxPage(browser, SE, "localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.lang.v1','" + lang + "');");
    // Realistic counts: the first 47 titles seen, the next 4 on the watchlist.
    await page.goto(URL); await settle(page);
    await page.evaluate(([seen, watch]) => {
      const ids = window.TITLES.map(t => t.id), states = {};
      ids.slice(0, seen).forEach(id => { states[id] = 'seen'; });
      ids.slice(seen, seen + watch).forEach(id => { states[id] = 'watchlist'; });
      localStorage.setItem('mcu.collection.v1', JSON.stringify({ version: 1, states }));
    }, [SEEN, WATCH]);
    for (const sort of SORTS) {
      await page.goto(URL + '?sort=' + sort); await settle(page); await page.waitForTimeout(400);
      const r = R[lang + ':' + sort] = await page.evaluate(READ);
      if (!r) { errors.push(lang + ' ' + sort + ': no toolbar row'); continue; }
      if (!r.shown) errors.push(lang + ' ' + sort + ': the Sort button shows its label (' + JSON.stringify(r) + ')');
      if (r.cut) errors.push(lang + ' ' + sort + ': the Sort label is not cut short (' + JSON.stringify(r) + ')');
      if (r.overflow) errors.push(lang + ' ' + sort + ': the toolbar row fits (' + JSON.stringify(r) + ')');
    }
    errors.push(...pageErrors);
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(JSON.stringify({ errors, ...R }, null, 1));
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
