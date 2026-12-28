// The Details panel for films and series made outside the MCU (Notion "Films
// outside the MCU", build 2; Explorations 🚧 36, Rounds 3 and 4):
// - /titles/x2 opens X2's own panel in the desktop drawer: the studio line
//   in the eyebrow, "Not on the MCU timeline", its Earth, the badge, and
//   "Where it meets the MCU" with one row for Deadpool & Wolverine. First
//   watch keeps "Becomes an Earth" and drops "Crosses in"; Rewatching shows
//   both. Its line button opens the line's thread, 13 works on one line.
// - Deadpool & Wolverine's own panel has "Outside the MCU", closed to
//   start: First watch shows Fox's X-Men and a held row (eye-off tile) for 3 more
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

// The studio line thread's header: its stack, its fit level and how its name
// sits (a word wider than its column, the number of lines).
const READ_HEADER = () => {
  const v = document.querySelector('.o-line'); if (!v) return null;
  const hero = v.querySelector('.ex-hero'); const t = v.querySelector('.ex-title'); const st = hero && hero.querySelector('.o-stack');
  const lh = t ? parseFloat(getComputedStyle(t).lineHeight) : 1;
  return { name: t && t.textContent.replace(/\u00a0/g, ' '), fit: hero && hero.getAttribute('data-fit'), cards: st ? Number(st.getAttribute('data-cards')) : 0,
    ring: !!(hero && [...hero.querySelectorAll('*')].some(el => /var\(--brand\)|0px 0px 0px 2px/.test(getComputedStyle(el).boxShadow) && getComputedStyle(el).boxShadow !== 'none' && /2px/.test(getComputedStyle(el).boxShadow))),
    wide: t ? t.scrollWidth > t.clientWidth + 1 : null, lines: t ? Math.round(t.offsetHeight / lh) : null, size: t && getComputedStyle(t).fontSize };
};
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
        if (w.line !== 'Fox’s X-Men') errors.push(`x2: line button "${w.line}"`);
      }
      const addr = await page.evaluate(() => location.pathname);
      if (addr !== '/titles/x2') errors.push(`x2: address became ${addr}`);
      // The line's thread.
      await page.locator('.o-line-btn').click(); await page.waitForTimeout(500);
      const l = await page.evaluate(() => { const v = document.querySelector('.o-line'); return v ? { id: v.getAttribute('data-line'), rows: v.querySelectorAll('.ex-row').length, here: (v.querySelector('.ex-row[aria-current]') || {}).getAttribute ? v.querySelector('.ex-row[aria-current]').getAttribute('data-outside') : null } : null; });
      out.line = l;
      if (!l || l.id !== 'fox-x-men' || l.rows !== 13 || l.here !== 'x2') errors.push(`line: ${JSON.stringify(l)}`);
      // The thread has an address of its own, on the path it was opened from
      // (Notion "a studio line's thread has an address of its own").
      const lineAddr = await page.evaluate(() => location.pathname + location.search);
      if (lineAddr !== '/titles/x2?line=fox-x-men') errors.push(`line: address ${lineAddr}`);
      // The header (Explorations 36, Rounds 5 and 6): a poster stack beside
      // the name, never one poster with a ring, and the name fits at level 1.
      const hd = await page.evaluate(READ_HEADER);
      out.lineHeader = hd;
      if (!hd || hd.cards !== 4 || hd.fit !== '1' || hd.ring || hd.wide || hd.lines > 3) errors.push(`line header: ${JSON.stringify(hd)}`);
      // A row opens that work; back returns.
      await page.locator('.o-line .ex-row[data-outside="logan"]').click(); await page.waitForTimeout(400);
      const logan = await page.evaluate(READ_WORK);
      if (!logan || logan.id !== 'logan') errors.push('line: Logan row did not open Logan');
      const loganAddr = await page.evaluate(() => location.pathname + location.search);
      if (loganAddr !== '/titles/logan') errors.push(`line: Logan's address ${loganAddr}`);
      errors.push(...e.map(x => 'x2 console: ' + x));
      await ctx.close();
    }
    // Desktop, Escape: a studio line's thread steps back to the work it was
    // opened from, and the next press closes the panel (Escape did nothing
    // outside the MCU until 2026-12-28).
    {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: 'titles/x2' });
      const now = () => page.evaluate(() => ({ line: !!document.querySelector('.drawer.open .o-line'), work: !!document.querySelector('.drawer.open .o-work'), open: !!document.querySelector('.drawer.open'), path: location.pathname + location.search }));
      const press = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(600); return now(); };
      await page.locator('.o-line-btn').click(); await page.waitForTimeout(500);
      const steps = [await now(), await press(), await press()];
      out.escape = steps;
      if (!steps[0].line || !steps[1].work || steps[1].line || steps[2].open || /x2/.test(steps[2].path)) errors.push(`escape: ${JSON.stringify(steps)}`);
      errors.push(...e.map(x => 'escape console: ' + x));
      await ctx.close();
    }
    // Desktop, Rewatching.
    {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: 'titles/x2', mode: 'rewatch' });
      const w = await page.evaluate(READ_WORK);
      const dp = w && w.meets.find(m => m.title === 'deadpool-3'), mom = w && w.meets.find(m => m.title === 'multiverse-madness');
      if (!dp || !/Becomes an Earth · Crosses in/.test(dp.text) || !/Pyro/.test(dp.text) || !mom || !/Another version of Professor X/.test(mom.text) || w.meets.map(m => m.title).sort().join() !== 'deadpool-3,doomsday,multiverse-madness') errors.push(`x2 rewatching: ${JSON.stringify(w && w.meets)}`);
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
        // The held row's look (Design System "Held row"): an eye-off icon on
        // a muted tile, no dashed border, and the title in full color.
        look: (() => {
          const h = document.querySelector('.td-outside .o-held'); if (!h) return null;
          const tile = h.querySelector('.o-held-tile'); const title = h.querySelector('.o-held-tile + span > span');
          const cs = (el) => el ? getComputedStyle(el) : null;
          return { icon: !!(tile && tile.querySelector('svg.lucide-eye-off')), dashed: cs(tile) ? cs(tile).borderStyle.includes('dashed') : null,
            tileW: tile ? tile.getBoundingClientRect().width : 0, tileH: tile ? tile.getBoundingClientRect().height : 0,
            titleColor: cs(title) && cs(title).color, fg: getComputedStyle(document.body).color, titleWeight: cs(title) && cs(title).fontWeight };
        })(),
      }));
      out['dp3' + mode] = r;
      if (!/Outside the MCU · 4 studio lines · 20 films/.test(r.label || '')) errors.push(`dp3 ${mode}: label "${r.label}"`);
      if (mode === 'first' && (r.lines.join() !== 'fox-x-men' || !/3 more studio lines/.test(r.held || ''))) errors.push(`dp3 first: ${JSON.stringify(r)}`);
      if (mode === 'first') {
        const k = r.look;
        if (!k || !k.icon || k.dashed || k.tileW !== 32 || k.tileH !== 48 || k.titleColor !== k.fg || k.titleWeight !== '500') errors.push(`dp3 first: held row look ${JSON.stringify(k)}`);
      }
      if (mode === 'rewatch' && (r.lines.length !== 4 || r.held)) errors.push(`dp3 rewatch: ${JSON.stringify(r)}`);
      // One target per row, and a studio line drawn as a stack of its first
      // works (up to four): no link to a single film inside the row.
      const rows = await page.evaluate(() => [...document.querySelectorAll('.td-outside .o-line-meet')].map(li => ({
        line: li.getAttribute('data-line'), links: li.querySelectorAll('a').length, buttons: li.querySelectorAll('button').length,
        cards: Number((li.querySelector('.o-stack') || { getAttribute: () => 0 }).getAttribute('data-cards')) })));
      out['dp3rows' + mode] = rows;
      const want = mode === 'rewatch' ? { 'fox-x-men': 4, 'fox-fantastic-four': 3, 'fox-daredevil-elektra': 2, 'new-line-blade': 4 } : { 'fox-x-men': 4 };
      rows.forEach(x => { if (x.links || x.buttons !== 1 || x.cards !== want[x.line]) errors.push(`dp3 ${mode}: row ${JSON.stringify(x)}`); });
      // Every line's name starts at the same x, whatever its stack's width.
      const lefts = await page.evaluate(() => [...document.querySelectorAll('.td-outside .o-line-meet button > span:last-child')].map(s => Math.round(s.getBoundingClientRect().left)));
      if (new Set(lefts).size > 1) errors.push(`dp3 ${mode}: names don't line up ${lefts}`);
      if (mode === 'rewatch') {
        await page.locator('.td-outside .o-line-meet[data-line="fox-fantastic-four"] button').click(); await page.waitForTimeout(400);
        const l = await page.evaluate(() => (document.querySelector('.o-line') || {}).getAttribute && document.querySelector('.o-line').getAttribute('data-line'));
        if (l !== 'fox-fantastic-four') errors.push(`dp3: the Fantastic Four row opened ${l}`);
        const a = await page.evaluate(() => location.pathname + location.search);
        out.mcuRowAddr = a;
        if (a !== '/titles/deadpool-3?line=fox-fantastic-four') errors.push(`dp3: the thread's address ${a}`);
      }
      errors.push(...e.map(x => `dp3 ${mode} console: ` + x));
      await ctx.close();
    }
    // On phones, every line's button keeps its name inside it (it ran past
    // both edges when it also carried the count), and no row of a line or of a
    // cast cuts its text: both languages, the default and the largest text.
    await Promise.all([['en', 390, ''], ['en', 320, 'large'], ['pt-BR', 390, ''], ['pt-BR', 320, 'large']].map(async ([lang, width, size]) => {
      const tag = `long ${lang} ${width}${size && ' ' + size}`;
      const ctx = await browser.newContext({ viewport: { width, height: 844 }, hasTouch: true, isMobile: true });
      await ctx.addInitScript("localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.signInNudge.v1','2');localStorage.setItem('mcu.spoilers.v1','rewatch');"
        + `localStorage.setItem('mcu.lang.v1','${lang}');` + (size ? `localStorage.setItem('mcu.textSize.v1','${size}');` : ''));
      const page = await ctx.newPage();
      await page.route('**/*', route => (route.request().url().startsWith('http://127.0.0.1') ? route.continue() : route.abort()));
      await page.goto(BASE + 'titles/x2');
      await appReady(page);
      const cut = () => [...document.querySelectorAll('.o-line .ex-row span, .o-work .o-cast-row span')].filter(s => s.textContent.trim() && getComputedStyle(s).textOverflow === 'ellipsis' && s.scrollWidth > s.clientWidth + 1).map(s => s.textContent.trim());
      let lines = 0;
      // One work per line, and Deadpool 2 for the longest cast name.
      for (const id of ['x2', 'legion', 'fantastic-four-2005', 'daredevil-2003', 'spider-man-2002', 'morbius', 'blade-1998', 'hulk-2003', 'runaways', 'incredible-hulk-1977', 'across-the-spider-verse', 'planet-hulk', 'deadpool-2']) {
        await page.evaluate(i => window.MCU_openOutside('work', i), id);
        await page.waitForSelector(`.o-work[data-outside="${id}"] .o-line-btn`);
        const b = await page.evaluate(() => {
          const el = document.querySelector('.o-line-btn'); const r = el.getBoundingClientRect();
          const g = document.createRange(); g.selectNodeContents(el.querySelector('span')); const t = g.getBoundingClientRect(); const v = el.querySelector('svg').getBoundingClientRect();
          return { text: el.textContent.trim(), left: Math.round(t.left - r.left), right: Math.round(r.right - v.right), top: Math.round(t.top - r.top), bottom: Math.round(r.bottom - t.bottom), h: Math.round(r.height) };
        });
        if (b.left < 8 || b.right < 8 || b.top < 4 || b.bottom < 4 || b.h < 48) errors.push(`${tag}: ${id}'s line button doesn't hold its text: ${JSON.stringify(b)}`);
        const castCut = await page.evaluate(cut);
        if (castCut.length) errors.push(`${tag}: ${id}'s cast is cut: ${castCut.join(' / ')}`);
        if (id === 'deadpool-2') continue;
        await page.locator('.o-line-btn').click();
        await page.waitForSelector('.o-line .ex-row');
        lines++;
        const rowsCut = await page.evaluate(cut);
        if (rowsCut.length) errors.push(`${tag}: ${id}'s line rows are cut: ${rowsCut.join(' / ')}`);
      }
      out[tag] = lines;
      await ctx.close();
    }));
    // The header's fit on the longest name, in Portuguese: it steps down
    // until no word is wider than its column and the name takes at most
    // three lines; "Homem-Aranha" never breaks.
    for (const [tag, opts] of [['desk', DESK], ['p320', { viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true }]]) {
      const { ctx, page, errors: e } = await open(browser, opts, { lang: 'pt-BR', url: 'titles/venom-2018' });
      await page.locator('.o-line-btn').click(); await page.waitForTimeout(500);
      const hd = await page.evaluate(READ_HEADER);
      out['sonyFit' + tag] = hd;
      if (!hd || hd.name !== 'O Universo Homem-Aranha da Sony' || Number(hd.fit) < 2 || hd.wide || hd.lines > 3 || hd.ring) errors.push(`sony fit ${tag}: ${JSON.stringify(hd)}`);
      const ptAddr = await page.evaluate(() => location.pathname + location.search);
      out['sonyAddr' + tag] = ptAddr;
      if (!/^\/pt\/titulos\/venom\?(.+&)?line=sony-spider-man-universe$/.test(ptAddr)) errors.push(`sony fit ${tag}: address ${ptAddr}`);
      errors.push(...e.map(x => `sony fit ${tag} console: ` + x));
      await ctx.close();
    }
    // Loading a thread's address opens it: from an MCU title on desktop, and
    // with nothing behind it on a phone; an MCU row writes the address too.
    {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: 'titles/deadpool-3?line=fox-x-men', mode: 'rewatch' });
      const l = await page.evaluate(() => { const v = document.querySelector('.o-line'); return v ? { id: v.getAttribute('data-line'), inDrawer: !!v.closest('.drawer-scroll') } : null; });
      out.lineLoad = l;
      if (!l || l.id !== 'fox-x-men' || !l.inDrawer) errors.push(`line load: ${JSON.stringify(l)}`);
      // Back returns to the title the address names.
      await page.locator('.drawer-scroll button', { hasText: 'Back to details' }).first().click(); await page.waitForTimeout(500);
      const after = await page.evaluate(() => ({ addr: location.pathname + location.search, title: (document.querySelector('.drawer-scroll .td-title') || {}).textContent || null, line: !!document.querySelector('.o-line') }));
      out.lineBack = after;
      if (after.addr !== '/titles/deadpool-3' || after.line || !/Deadpool/.test(after.title || '')) errors.push(`line load: back ${JSON.stringify(after)}`);
      errors.push(...e.map(x => 'line load console: ' + x));
      await ctx.close();
    }
    {
      const { ctx, page, errors: e } = await open(browser, PHONE, { url: '?line=new-line-blade' });
      const l = await page.evaluate(() => { const v = document.querySelector('.o-line'); return v ? v.getAttribute('data-line') : null; });
      out.linePhone = l;
      if (l !== 'new-line-blade') errors.push(`line phone: opened ${l}`);
      errors.push(...e.map(x => 'line phone console: ' + x));
      await ctx.close();
    }
    // A character, Rewatching.
    {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: 'characters/laura-keen', mode: 'rewatch' });
      const c = await page.evaluate(() => { const p = document.querySelector('.o-char'); return p ? { name: (p.querySelector(':is(h1, h2)') || {}).textContent, rows: [...p.querySelectorAll('.c-panel-title')].map(a => a.textContent) } : null; });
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
