const QA_PORT = +process.env.PORT || 8449; // regress/quick give each check its own port
// One line rule for every order (Notion "Connections: one line rule for every
// order", Andre, 2026-12-01), desktop:
//   - At rest, the timelines (Release date) draw at most 6 of their
//     characters' lines between two titles; the rest fold into one gray line
//     (data-ch "__more"). Every line is 1.5 wide.
//   - At rest, Title, IMDb and Rotten Tomatoes draw one gray line between
//     neighboring titles, both cards on screen.
//   - On a phone, Release date and By Phase draw one gray line between
//     neighboring titles at rest too, both cards on screen (Notion
//     "Connections: quiet lines in every order", Andre, 2026-12-14: "I want
//     that just on mobile").
//   - A hovered card, in every order, draws one line to each connected title
//     whose card's center is on screen, in a character's color (no gray, no
//     bundle), and to no title off screen.
//   - The overview below 40% draws no lines at rest, and a hovered Mini card
//     draws its lines to the Mini cards of its titles, unnamed.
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

const WIDTH = '1.5';

(async () => {
  await new Promise(r => server.listen(QA_PORT, '127.0.0.1', r));
  const browser = await chromium.launch();
  const errors = [], R = {};
  const { ctx, page, errors: pageErrors } = await ctxPage(browser, DESKTOP, "localStorage.setItem('mcu.welcome.v1','test');");
  const rest = () => page.evaluate(() => {
    const ps = [...document.querySelectorAll('path[data-ch]')];
    const by = {};
    ps.forEach(p => { const k = p.dataset.a + '__' + p.dataset.b; (by[k] = by[k] || []).push(p.dataset.ch); });
    const vw = innerWidth, vh = innerHeight;
    const center = (id) => { const c = document.querySelector(`.card[data-id="${id}"]`); if (!c) return null; const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const off = Object.keys(by).filter(k => k.split('__').some(id => { const c = center(id); return !c || c[0] < 0 || c[0] > vw || c[1] < 0 || c[1] > vh; }));
    return { lines: ps.length, pairs: Object.keys(by).length, max: Math.max(0, ...Object.values(by).map(v => v.length)),
      more: ps.filter(p => p.dataset.ch === '__more').length, moreOk: Object.values(by).every(v => v.length <= 6 || (v.length === 7 && v[6] === '__more')),
      strokes: [...new Set(ps.map(p => p.getAttribute('stroke')))], widths: [...new Set(ps.map(p => p.getAttribute('stroke-width')))], off };
  });
  const hover = async () => {
    // The on-screen card with the most connections.
    const id = await page.evaluate(() => {
      const vw = innerWidth, vh = innerHeight;
      const cs = [...document.querySelectorAll('.card[data-id]')].filter(c => { const r = c.getBoundingClientRect(); return r.left > 0 && r.right < vw && r.top > 60 && r.bottom < vh - 60; });
      const n = (c) => +(((c.querySelector('.card-conn') || {}).textContent || '').replace(/\D/g, '')) || 0;
      cs.sort((a, b) => n(b) - n(a));
      return cs[0] && cs[0].dataset.id;
    });
    await page.hover(`.card[data-id="${id}"]`); await page.waitForTimeout(700);
    const h = await page.evaluate((id) => {
      const lit = [...document.querySelectorAll('path[data-ch][data-em="1"]')].filter(p => p.dataset.a === id || p.dataset.b === id);
      const ends = lit.map(p => p.dataset.a === id ? p.dataset.b : p.dataset.a);
      const vw = innerWidth, vh = innerHeight;
      const offEnds = ends.filter(o => { const c = document.querySelector(`.card[data-id="${o}"]`); if (!c) return true; const r = c.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; return x < 0 || x > vw || y < 0 || y > vh; });
      return { id, lit: lit.length, titles: new Set(ends).size, offEnds, gray: lit.filter(p => /thread-merged/.test(p.getAttribute('stroke'))).length, names: document.querySelectorAll('g[data-label="name"]').length };
    }, id);
    await page.mouse.move(700, 30); await page.waitForTimeout(400);
    return h;
  };

  // ---- Release date: capped bundles at rest, one line per title on hover ----
  await page.goto(URL + '?sort=release'); await settle(page); await page.waitForTimeout(900);
  const rel = await rest(); R.release = { ...rel, strokes: rel.strokes.length, off: rel.off.length };
  if (!rel.lines || rel.max > 7 || !rel.moreOk || !rel.more) errors.push('Release at rest: at most 6 lines per pair, then one gray "+N more" line: ' + JSON.stringify({ ...rel, off: rel.off.length }));
  if (rel.widths.join() !== WIDTH) errors.push('Release: every line is ' + WIDTH + ' wide: ' + JSON.stringify(rel.widths));
  const rh = R.releaseHover = await hover();
  if (!rh.lit || rh.lit !== rh.titles || rh.offEnds.length || rh.gray) errors.push('Release, hovered: one line to each connected title on screen, in a character\'s color: ' + JSON.stringify(rh));

  // ---- Title, IMDb, Rotten Tomatoes: one gray line per neighboring pair ------
  for (const sort of ['title', 'imdb', 'rt']) {
    await page.goto(URL + '?sort=' + sort); await settle(page); await page.waitForTimeout(900);
    const r = R[sort] = await rest();
    if (!r.lines || r.max !== 1 || r.strokes.join() !== 'var(--thread-merged)' || r.off.length) errors.push(`${sort} at rest: one gray line per pair, both cards on screen: ` + JSON.stringify(r));
    if (r.widths.join() !== WIDTH) errors.push(`${sort}: every line is ${WIDTH} wide: ` + JSON.stringify(r.widths));
    const h = R[sort + 'Hover'] = await hover();
    if (!h.lit || h.lit !== h.titles || h.offEnds.length || h.gray) errors.push(`${sort}, hovered: one line to each connected title on screen, in a character's color: ` + JSON.stringify(h));
    // Their cards show only a year, so a hovered card's lines are named
    // (Andre, 2026-12-02).
    if (!h.names) errors.push(`${sort}, hovered: its lines are named: ` + JSON.stringify(h));
  }

  // ---- The overview below 40%: no lines at rest, a hovered Mini card's on hover
  // (Andre, 2026-12-01: "Yes, draw lines on hover in the overview") ----------
  await page.goto(URL + '?sort=release'); await settle(page); await page.waitForTimeout(900);
  const pct = () => page.evaluate(() => { const z = [...document.querySelectorAll('button, span, div')].find(e => /^\d+%$/.test((e.textContent || '').trim()) && e.children.length === 0); return z ? parseInt(z.textContent) : null; });
  for (let i = 0; i < 8 && (await pct()) >= 40; i++) { await page.click('button[aria-label*="oom out" i]'); await page.waitForTimeout(700); }
  await page.mouse.move(700, 30); await page.waitForTimeout(1200);
  const ovRest = R.overviewRest = await page.evaluate(() => document.querySelectorAll('path[data-ch]').length);
  if (ovRest) errors.push('the overview draws no lines at rest: ' + ovRest);
  const ovId = await page.evaluate(() => { const n = (c) => { const k = document.querySelector(`.card[data-id="${c.dataset.id}"] .card-conn`); return +((k || {}).textContent || '').replace(/\D/g, '') || 0; }; const cs = [...document.querySelectorAll('.mini-card[data-id]')].filter(c => { const r = c.getBoundingClientRect(); return r.width > 4 && r.left > 0 && r.right < innerWidth && r.top > 60 && r.bottom < innerHeight - 60; }); cs.sort((a, b) => n(b) - n(a)); return cs[0] && cs[0].dataset.id; });
  const box = await page.evaluate((id) => { const r = document.querySelector(`.mini-card[data-id="${id}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.3 }; }, ovId);
  await page.mouse.move(box.x, box.y); await page.waitForTimeout(900);
  const ov = R.overviewHover = await page.evaluate(({ id, zoom }) => {
    const lit = [...document.querySelectorAll('path[data-ch][data-em="1"]')].filter(p => p.dataset.a === id || p.dataset.b === id);
    // Each line's far end sits on that title's Mini card.
    const far = lit.map(p => { const o = p.dataset.a === id ? p.dataset.b : p.dataset.a; const c = document.querySelector(`.mini-card[data-id="${o}"]`).getBoundingClientRect(); const L = p.getTotalLength(), q = p.getPointAtLength(p.dataset.a === id ? L : 0), m = p.getScreenCTM(); const x = m.a * q.x + m.c * q.y + m.e, y = m.b * q.x + m.d * q.y + m.f; return x >= c.left - 2 && x <= c.right + 2 && y >= c.top - 2 && y <= c.bottom + 2; });
    // Its lines take no pointer (a line hovered there outlived the hover and
    // left its tooltip floating, Andre, 2026-12-02) and draw 1px on screen.
    const screenW = lit.length ? +(+lit[0].getAttribute('stroke-width') * zoom / 100).toFixed(2) : null;
    const grabbable = lit.filter(p => getComputedStyle(p).pointerEvents !== 'none').length + document.querySelectorAll('path[data-hit]').length;
    return { id, zoom, lit: lit.length, onMinis: far.filter(Boolean).length, names: document.querySelectorAll('g[data-label]').length, faded: document.querySelectorAll('.mini-card.opacity-35').length, screenW, grabbable };
  }, { id: ovId, zoom: await pct() });
  if (!ov.lit || ov.onMinis !== ov.lit || ov.names || !ov.faded || ov.grabbable || !(Math.abs(ov.screenW - 1) < 0.12)) errors.push('the overview, a Mini card hovered: lines to its titles\' Mini cards, no names, the rest faded, 1px on screen and no hover on them: ' + JSON.stringify(ov));
  // A click on the hovered Mini card opens its title's ring and details, as a
  // card's click does (Andre, 2026-12-02), with no overview hover left over.
  await page.mouse.click(box.x, box.y); await page.waitForTimeout(1800);
  const back = R.overviewClick = await page.evaluate((id) => ({ clicked: id, selected: !!document.querySelector(`.card[data-id="${id}"].selected`), ring: document.querySelectorAll('.card.ring-hidden').length, minis: document.querySelectorAll('.phase-line:not(.blending)').length }), ovId);
  if (!back.selected || !back.ring || back.minis) errors.push('a click on a Mini card opens its title\'s ring: ' + JSON.stringify(back));
  await page.mouse.move(700, 30); await page.waitForTimeout(600);

  errors.push(...pageErrors);
  await ctx.close();

  // ---- A phone, Release date and By Phase: one quiet gray line per pair at
  // rest, as in the other orders (Andre, 2026-12-14: "It just gets unusable
  // on phone"; desktop keeps its bundles, above) ----
  const ph = await ctxPage(browser, MOBILE, "localStorage.setItem('mcu.welcome.v1','test');");
  for (const sort of ['release', 'phase']) {
    await ph.page.goto(URL + '?sort=' + sort); await settle(ph.page); await ph.page.waitForTimeout(900);
    const r = R['phone_' + sort] = await ph.page.evaluate(() => {
      const ps = [...document.querySelectorAll('path[data-ch]')];
      const by = {};
      ps.forEach(p => { const k = p.dataset.a + '__' + p.dataset.b; (by[k] = by[k] || []).push(p.dataset.ch); });
      const vw = innerWidth, vh = innerHeight;
      const center = (id) => { const c = document.querySelector(`.card[data-id="${id}"]`); if (!c) return null; const b = c.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
      const off = Object.keys(by).filter(k => k.split('__').some(id => { const c = center(id); return !c || c[0] < 0 || c[0] > vw || c[1] < 0 || c[1] > vh; }));
      return { lines: ps.length, max: Math.max(0, ...Object.values(by).map(v => v.length)), strokes: [...new Set(ps.map(p => p.getAttribute('stroke')))], off: off.length };
    });
    if (!r.lines || r.max !== 1 || r.strokes.join() !== 'var(--thread-merged)' || r.off) errors.push(`phone, ${sort} at rest: one gray line per pair, both cards on screen: ` + JSON.stringify(r));
  }
  errors.push(...ph.errors);
  await ph.ctx.close();
  await browser.close();
  server.close();
  console.log(JSON.stringify({ errors, ...R }, null, 1));
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
