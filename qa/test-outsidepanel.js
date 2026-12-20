// The Details panel for films and series made outside the MCU (Notion "Films
// outside the MCU", build 2; Explorations 🚧 36, Rounds 3 and 4):
// - /titles/x2 opens X2's own panel in the desktop drawer: the studio line
//   in the eyebrow, "Not on the MCU timeline", its Earth, the badge, and
//   "Where it meets the MCU" with one row for Deadpool & Wolverine. First
//   watch keeps "Becomes an Earth" and drops "Crosses in"; Rewatching shows
//   both. Its line button opens the line's thread, 13 works on one line.
// - Deadpool & Wolverine's own panel has "Outside the MCU", closed to
//   start: First watch shows Fox's X-Men and a gray held row for 3 more
//   lines; Rewatching shows the 4 lines.
// - /characters/laura-keen opens Laura's panel, 2 appearances.
// - Phones: /titles/x2 opens the sheet. Portuguese copy.
// - An explainer's outside poster opens that work's panel.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8311;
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

async function open(browser, opts, { lang = 'en', url, mode = null }) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript("if (!sessionStorage.getItem('qa-seeded')) { sessionStorage.setItem('qa-seeded', '1');"
    + "localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.signInNudge.v1','2');"
    + "localStorage.setItem('mcu.lang.v1'," + JSON.stringify(lang) + ");"
    + (mode ? "localStorage.setItem('mcu.spoilers.v1'," + JSON.stringify(mode) + ");" : '')
    + "localStorage.setItem('mcu.promoted.v1', JSON.stringify((window.GUIDES || []).map(g => g.id)));}");
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('ERR_FAILED')) errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.route('**/*', route => (route.request().url().startsWith('http://127.0.0.1') ? route.continue() : route.abort()));
  await page.goto(BASE + url);
  await appReady(page);
  await page.waitForTimeout(700);
  return { ctx, page, errors };
}

const READ_WORK = () => {
  const p = document.querySelector('.o-work');
  if (!p) return null;
  const q = (s) => { const n = p.querySelector(s); return n ? n.textContent.trim() : null; };
  return {
    id: p.getAttribute('data-outside'),
    inDrawer: !!p.closest('.drawer-scroll'), inSheet: !!p.closest('.m-sheet, [role="dialog"]'),
    eyebrow: q('.td-eyebrow'), title: q('.td-title'), earth: q('.o-earth'), badge: q('.o-badge'),
    story: q('.story-year'),
    meets: [...p.querySelectorAll('.o-meet')].map(a => ({ title: a.getAttribute('data-title'), text: a.textContent })),
    line: q('.o-line-btn'),
  };
};

(async () => {
  await new Promise(r => server.listen(QA_PORT, '127.0.0.1', r));
  const browser = await chromium.launch();
  const errors = [];
  const out = {};
  try {
    // Desktop, First watch (unset): X2 by its address.
    {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: 'titles/x2' });
      const w = await page.evaluate(READ_WORK);
      out.x2first = w;
      if (!w) errors.push('x2: no outside panel at /titles/x2');
      else {
        if (!w.inDrawer) errors.push('x2: not in the desktop drawer');
        if (w.eyebrow !== 'Fox’s X-Men · Film') errors.push(`x2: eyebrow "${w.eyebrow}"`);
        if (w.title !== 'X2') errors.push(`x2: title "${w.title}"`);
        if (!/Not on the MCU timeline/.test(w.story || '')) errors.push(`x2: story line "${w.story}"`);
        if (!/Earth-10005/.test(w.earth || '')) errors.push(`x2: Earth line "${w.earth}"`);
        if (w.badge !== 'Outside the MCU') errors.push(`x2: badge "${w.badge}"`);
        if (w.meets.length !== 1 || w.meets[0].title !== 'deadpool-3') errors.push(`x2: meets ${JSON.stringify(w.meets)}`);
        else {
          if (!/Becomes an Earth/.test(w.meets[0].text)) errors.push('x2 first watch: "Becomes an Earth" missing');
          if (/Crosses in|Pyro/.test(w.meets[0].text)) errors.push('x2 first watch: gives away who crosses in');
        }
        if (!/Fox’s X-Men · 13 films/.test(w.line || '')) errors.push(`x2: line button "${w.line}"`);
      }
      const addr = await page.evaluate(() => location.pathname);
      if (addr !== '/titles/x2') errors.push(`x2: address became ${addr}`);
      // The line's thread.
      await page.locator('.o-line-btn').click(); await page.waitForTimeout(500);
      const l = await page.evaluate(() => { const v = document.querySelector('.o-line'); return v ? { id: v.getAttribute('data-line'), rows: v.querySelectorAll('.ex-row').length, here: (v.querySelector('.ex-row[aria-current]') || {}).getAttribute ? v.querySelector('.ex-row[aria-current]').getAttribute('data-outside') : null } : null; });
      out.line = l;
      if (!l || l.id !== 'fox-x-men' || l.rows !== 13 || l.here !== 'x2') errors.push(`line: ${JSON.stringify(l)}`);
      // A row opens that work; back returns.
      await page.locator('.o-line .ex-row[data-outside="logan"]').click(); await page.waitForTimeout(400);
      const logan = await page.evaluate(READ_WORK);
      if (!logan || logan.id !== 'logan') errors.push('line: Logan row did not open Logan');
      errors.push(...e.map(x => 'x2 console: ' + x));
      await ctx.close();
    }
    // Desktop, Rewatching.
    {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: 'titles/x2', mode: 'rewatch' });
      const w = await page.evaluate(READ_WORK);
      if (!w || !w.meets[0] || !/Becomes an Earth · Crosses in/.test(w.meets[0].text) || !/Pyro/.test(w.meets[0].text)) errors.push(`x2 rewatching: ${JSON.stringify(w && w.meets)}`);
      errors.push(...e.map(x => 'x2 rewatch console: ' + x));
      await ctx.close();
    }
    // The way back: Deadpool & Wolverine's own panel.
    for (const mode of ['first', 'rewatch']) {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: 'titles/deadpool-3', mode });
      const sec = page.locator('.td-outside');
      const closed = await sec.locator('button[aria-expanded]').first().getAttribute('aria-expanded').catch(() => null);
      if (closed !== 'false') errors.push(`dp3 ${mode}: section not closed to start (${closed})`);
      await sec.locator('button[aria-expanded]').first().click(); await page.waitForTimeout(300);
      const r = await page.evaluate(() => ({
        label: (document.querySelector('.td-outside button[aria-expanded]') || {}).textContent,
        lines: [...document.querySelectorAll('.td-outside .o-line-meet')].map(x => x.getAttribute('data-line')),
        held: (document.querySelector('.td-outside .o-held') || {}).textContent || null,
      }));
      out['dp3' + mode] = r;
      if (!/Outside the MCU · 18 films/.test(r.label || '')) errors.push(`dp3 ${mode}: label "${r.label}"`);
      if (mode === 'first' && (r.lines.join() !== 'fox-x-men' || !/3 more studio lines/.test(r.held || ''))) errors.push(`dp3 first: ${JSON.stringify(r)}`);
      if (mode === 'rewatch' && (r.lines.length !== 4 || r.held)) errors.push(`dp3 rewatch: ${JSON.stringify(r)}`);
      if (mode === 'rewatch') {
        await page.locator('.td-outside .o-line-meet[data-line="fox-fantastic-four"] button').click(); await page.waitForTimeout(400);
        const l = await page.evaluate(() => (document.querySelector('.o-line') || {}).getAttribute && document.querySelector('.o-line').getAttribute('data-line'));
        if (l !== 'fox-fantastic-four') errors.push(`dp3: the Fantastic Four row opened ${l}`);
      }
      errors.push(...e.map(x => `dp3 ${mode} console: ` + x));
      await ctx.close();
    }
    // A character, Rewatching.
    {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: 'characters/laura-keen', mode: 'rewatch' });
      const c = await page.evaluate(() => { const p = document.querySelector('.o-char'); return p ? { name: (p.querySelector('h2') || {}).textContent, rows: [...p.querySelectorAll('.c-panel-title')].map(a => a.textContent) } : null; });
      out.laura = c;
      if (!c || c.name !== 'Laura' || c.rows.length !== 2 || !/Logan/.test(c.rows[0]) || !/Deadpool & Wolverine/.test(c.rows[1])) errors.push(`laura: ${JSON.stringify(c)}`);
      errors.push(...e.map(x => 'laura console: ' + x));
      await ctx.close();
    }
    // Phones, Portuguese.
    {
      const { ctx, page, errors: e } = await open(browser, PHONE, { lang: 'pt-BR', url: 'titles/x2' });
      const w = await page.evaluate(READ_WORK);
      out.phone = w;
      if (!w) errors.push('phone: no outside sheet at /titles/x2');
      else {
        if (w.eyebrow !== 'Os X-Men da Fox · Filme') errors.push(`phone pt: eyebrow "${w.eyebrow}"`);
        if (w.badge !== 'Fora do MCU') errors.push(`phone pt: badge "${w.badge}"`);
        if (!/Terra-10005/.test(w.earth || '')) errors.push(`phone pt: Earth line "${w.earth}"`);
      }
      errors.push(...e.map(x => 'phone console: ' + x));
      await ctx.close();
    }
    // An explainer's outside poster opens its panel.
    {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: '?guide=every-spider-man' });
      const row = page.locator('.ex-outside-line[data-line="sony-spider-man"] .ex-outside-row');
      if (await row.count()) {
        await row.first().click(); await page.waitForTimeout(300);
        const first = page.locator('.ex-outside-line[data-line="sony-spider-man"] .ex-outside button').first();
        const id = await page.locator('.ex-outside-line[data-line="sony-spider-man"] .ex-outside').first().getAttribute('data-film');
        await first.click(); await page.waitForTimeout(600);
        const w = await page.evaluate(READ_WORK);
        out.explainer = { id, opened: w && w.id };
        if (!w || w.id !== id) errors.push(`explainer: the ${id} poster opened ${w && w.id}`);
      } else errors.push('explainer: no Sony Spider-Man row');
      errors.push(...e.map(x => 'explainer console: ' + x));
      await ctx.close();
    }
  } catch (e) {
    errors.push('crash: ' + e.message);
  }
  await browser.close();
  server.close();
  console.log(JSON.stringify({ ...out, errors }, null, 1));
  process.exit(errors.length ? 1 : 0);
})();
