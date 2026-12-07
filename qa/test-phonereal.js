const QA_PORT = +process.env.PORT || 8447; // regress/quick give each check its own port
// The Multiverse on phones, direction A, the small first ticket (Notion "The
// Multiverse on phones: visit marks and the reality in the count pill",
// Andre, 2026-12-01). On a phone:
//   - Story order's era rows draw the visit marks under their cards, in the
//     phone's short wording ("visitors from 2 Earths", "visits Earth-838"),
//     no wider than a card and never over the next one, English and
//     Portuguese; the desktop lanes keep the long wording.
//   - With Where the only filter, the count pill names the reality: its dot,
//     "2 of 64", "Outside time" and ×. The × target is at least 44px and
//     clears Where; a tap on the rest opens Filters. With another filter too,
//     the pill keeps "· 2 filters".
//   - The pill and the phone's zoom control share the top row: the pill ends
//     short of the zoom's targets at 375 and 320 wide, with 1 to 3 realities,
//     every target there 44 × 44 or more.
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

const INIT = (lang) => `localStorage.setItem('mcu.welcome.v1','test'); localStorage.setItem('mcu.lang.v1','${lang}');`;

(async () => {
  await new Promise(r => server.listen(QA_PORT, '127.0.0.1', r));
  const browser = await chromium.launch();
  const errors = [], R = {};
  const marksOf = (page) => page.evaluate(() => {
    const ms = [...document.querySelectorAll('.visit-mark')];
    const card = document.querySelector('.card');
    const cw = card ? card.getBoundingClientRect().width : 0;
    const rects = ms.map(m => m.getBoundingClientRect());
    const overlaps = [];
    rects.forEach((a, i) => rects.forEach((b, j) => { if (j > i && a.right > b.left + 0.5 && b.right > a.left + 0.5 && a.bottom > b.top && b.bottom > a.top) overlaps.push(ms[i].textContent + ' / ' + ms[j].textContent); }));
    const cut = ms.filter(m => { const s = m.querySelector('.truncate'); return s && s.scrollWidth > s.clientWidth + 1; }).map(m => m.textContent);
    return { texts: ms.map(m => m.textContent), wider: rects.filter(r => r.width > cw + 1).length, overlaps, cut };
  });

  // ---- Visit marks on the phone's era rows -----------------------------------
  for (const lang of ['en', 'pt-BR']) {
    const { ctx, page, errors: pageErrors } = await ctxPage(browser, MOBILE, INIT(lang));
    await page.goto(URL + (lang === 'en' ? '' : 'pt/') + '?view=spatial&sort=chrono'); await settle(page); await page.waitForTimeout(600);
    const m = R['marks ' + lang] = await marksOf(page);
    const want = lang === 'en' ? ['visitors from 2 Earths', 'visits Earth-838'] : ['visitantes de 2 Terras', 'visita Terra-838'];
    want.forEach(w => { if (!m.texts.includes(w)) errors.push(`${lang}: the phone's era rows should draw the visit mark "${w}": ` + JSON.stringify(m.texts)); });
    if (m.wider || m.overlaps.length || m.cut.length) errors.push(`${lang}: a phone visit mark is wider than a card, runs into another or is cut off: ` + JSON.stringify(m));
    errors.push(...pageErrors.map(e => `phone ${lang} marks: ${e}`));
    await ctx.close();
  }

  // ---- The count pill names the reality (Where alone) ------------------------
  {
    const { ctx, page, errors: pageErrors } = await ctxPage(browser, MOBILE, INIT('en'));
    const pillOf = () => page.evaluate(() => {
      const w = document.querySelector('.ctx-where'), x = document.querySelector('.ctx-where-clear');
      const a = x ? getComputedStyle(x, '::after') : null;
      return { where: !!w, text: ((w || document.querySelector('.ctx-pill')) || {}).innerText || '', hit: a ? [parseFloat(a.width), parseFloat(a.height)] : null,
        dot: w ? getComputedStyle(w.querySelector('.rounded-full')).backgroundColor : null };
    });
    await page.goto(URL + '?view=spatial&sort=chrono&reality=tva'); await settle(page);
    const p = R.pill = await pillOf();
    if (!p.where || !/2 of \d+/.test(p.text) || !/Outside time/.test(p.text) || !/×/.test(p.text)) errors.push('with Where alone the phone pill shows the count, the reality and ×: ' + JSON.stringify(p));
    if (!p.hit || p.hit[0] < 44 || p.hit[1] < 44) errors.push('the pill\'s × target should be at least 44 × 44: ' + JSON.stringify(p.hit));
    await page.click('.ctx-open'); await page.waitForTimeout(700);
    R.opens = await page.evaluate(() => { const d = document.querySelector('[role="dialog"]'); return d ? d.innerText.slice(0, 30) : null; });
    if (!R.opens || !/Filters/.test(R.opens)) errors.push('a tap on the pill opens Filters: ' + JSON.stringify(R.opens));
    await page.goto(URL + '?view=spatial&sort=chrono&reality=tva'); await settle(page);
    await page.click('.ctx-where-clear'); await page.waitForTimeout(600);
    const after = R.cleared = { ...(await pillOf()), url: await page.evaluate(() => location.search) };
    if (after.where || /reality=/.test(after.url) || !/^\d+ titles$/.test(after.text.trim())) errors.push('× clears Where: ' + JSON.stringify(after));
    await page.goto(URL + '?view=spatial&sort=chrono&reality=tva&type=series'); await settle(page);
    const both = R.withOther = await pillOf();
    if (both.where || !/2 filters/.test(both.text)) errors.push('with another filter too, the pill keeps "N filters": ' + JSON.stringify(both));
    errors.push(...pageErrors.map(e => `phone pill: ${e}`));
    await ctx.close();
  }

  // ---- The pill and the zoom share the top row (Andre, 2026-12-02: "Share the
  // top, and maybe make the zoom a bit smaller") -------------------------------
  // At 375 and 320 wide, English and Portuguese, one, two and three realities
  // in Where (and none): the pill ends short of the zoom control's targets,
  // and every target there (the pill's ×, −, the level, +) is 44 × 44 or more.
  for (const width of [375, 320]) for (const lang of ['en', 'pt-BR']) for (const where of ['', '10005', '10005,tva', '10005,828,86445']) {
    const { ctx, page, errors: pageErrors } = await ctxPage(browser, { viewport: { width, height: 667 }, hasTouch: true, isMobile: true }, INIT(lang));
    await page.goto(URL + (lang === 'en' ? '' : 'pt/') + '?view=spatial' + (where ? '&reality=' + where : '')); await settle(page); await page.waitForTimeout(500);
    // At rest the zoom is hidden and the pill may take the whole row (Andre,
    // 2026-12-02: "the counter takes over the whole top area if needed").
    const atRest = await page.evaluate(() => { const p = document.querySelector('.ctx-pill'), z = document.querySelector('.zoom-ctl'); return { w: Math.round(p.getBoundingClientRect().width), right: Math.round(p.getBoundingClientRect().right), zoomHidden: !!z && getComputedStyle(z).pointerEvents === 'none' && getComputedStyle(z).opacity === '0' }; });
    // A double-tap on the canvas brings the zoom up, and the pill makes room.
    // Bare canvas with 20px of it all round: a touch snaps to a card edge
    // close by (Chrome's touch adjustment), which opens that title instead.
    // Between the top row and the dock card, as near its middle as possible,
    // clear of the pill's and the zoom's targets (Multiverse (Mobile) 3/5:
    // the 122 dock card).
    const spot = await page.evaluate(() => { const bare = (x, y) => { const el = document.elementFromPoint(x, y); return !!el && (el.classList.contains('canvas') || el.classList.contains('viewport')); }; const m = document.querySelector('.m-main'), d = document.querySelector('.docked, .g-dock'); const y0 = (m ? m.getBoundingClientRect().top : 150) + 70, y1 = (d ? d.getBoundingClientRect().top : innerHeight - 150) - 25; let best = null, bestD = Infinity; const cx = innerWidth / 2, cy = (y0 + y1) / 2; for (let y = y0; y < y1; y += 10) for (let x = 30; x < innerWidth - 30; x += 10) { if ([[0, 0], [-20, 0], [20, 0], [0, -20], [0, 20], [-14, -14], [14, -14], [-14, 14], [14, 14]].every(([dx, dy]) => bare(x + dx, y + dy))) { const dd = (x - cx) ** 2 + (y - cy) ** 2; if (dd < bestD) { bestD = dd; best = [x, y]; } } } return best; });
    if (spot) { await page.touchscreen.tap(spot[0], spot[1]); await page.waitForTimeout(90); await page.touchscreen.tap(spot[0], spot[1]); await page.waitForTimeout(450); }
    const g = await page.evaluate(() => {
      const box = (el, pseudo) => { if (!el) return null; const r = el.getBoundingClientRect(); if (!pseudo) return r; const a = getComputedStyle(el, '::after'); if (a.content === 'none' || a.position !== 'absolute') return r; const L = parseFloat(a.left), R = parseFloat(a.right), T = parseFloat(a.top), B = parseFloat(a.bottom); return { left: r.left + (isNaN(L) ? 0 : L), right: r.right - (isNaN(R) ? 0 : R), top: r.top + (isNaN(T) ? 0 : T), bottom: r.bottom - (isNaN(B) ? 0 : B) }; };
      const pill = document.querySelector('.ctx-pill'), zoom = document.querySelector('.zoom-ctl');
      const [minus, val, plus] = zoom ? [...zoom.querySelectorAll('.zoom-btn, .zoom-val')] : [];
      const t = (el) => { const b = box(el, true); return b && { w: Math.round(b.right - b.left), h: Math.round(b.bottom - b.top), left: b.left }; };
      const p = pill && pill.getBoundingClientRect();
      return { pillW: p && Math.round(p.width), zoomUp: zoom && getComputedStyle(zoom).opacity !== '0', pillRight: p && Math.round(p.right), zoomLeft: zoom && Math.round(zoom.getBoundingClientRect().left), minus: t(minus), val: t(val), plus: t(plus), x: t(document.querySelector('.ctx-where-clear')), zoomH: zoom && Math.round(zoom.getBoundingClientRect().height), pillH: p && Math.round(p.height), where: !!document.querySelector('.ctx-where') };
    });
    const key = `${width} ${lang} ${where || 'none'}`;
    R['top ' + key] = { ...g, atRest };
    if (!atRest.zoomHidden) errors.push(`${key}: at rest the zoom control is hidden: ` + JSON.stringify(atRest));
    if (where === '10005,828,86445' && !(atRest.w > g.pillW + 20)) errors.push(`${key}: at rest the pill takes more of the row than with the zoom up: ` + JSON.stringify({ rest: atRest.w, zoom: g.pillW }));
    if (where && !g.where) errors.push(`${key}: the pill names the realities`);
    if (!g.zoomUp) errors.push(`${key}: a double-tap brings the zoom control up: ` + JSON.stringify(g));
    if (!(g.pillRight <= g.minus.left - 4)) errors.push(`${key}: with the zoom up, the pill runs into its targets: ` + JSON.stringify(g));
    for (const k of ['minus', 'val', 'plus', 'x']) if (g[k] && (g[k].w < 44 || g[k].h < 44)) errors.push(`${key}: the ${k} target is under 44 × 44: ` + JSON.stringify(g[k]));
    if (Math.abs(g.zoomH - g.pillH) > 6) errors.push(`${key}: the zoom control should be about as tall as the pill: ` + JSON.stringify({ zoom: g.zoomH, pill: g.pillH }));
    errors.push(...pageErrors.map(e => `${key}: ${e}`));
    await ctx.close();
  }

  // ---- The desktop lanes keep the long wording -------------------------------
  const { ctx, page, errors: pageErrors } = await ctxPage(browser, DESKTOP, INIT('en'));
  await page.goto(URL + '?sort=chrono'); await settle(page); await page.waitForTimeout(800);
  const d = R.desktop = await page.evaluate(() => [...document.querySelectorAll('.visit-mark')].map(m => m.textContent));
  if (!d.includes('visitors from 2 other Earths')) errors.push('the desktop lanes keep "visitors from 2 other Earths": ' + JSON.stringify(d));
  errors.push(...pageErrors.map(e => `desktop: ${e}`));
  await ctx.close();

  await browser.close();
  server.close();
  console.log(JSON.stringify({ errors, ...R }, null, 1));
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
