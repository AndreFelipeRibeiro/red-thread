// First watch and Rewatching (Notion "Spoilers: a first-watch mode for Guides,
// Explainers and Settings", V6 Batch 19; Explorations "🚧 32 · Spoilers",
// Round 3 v3):
// - unset reads as First watch: a guide stop whose titles aren't Seen shows
//   its spoiler-free reason, and the Spoilers card asks with two buttons;
//   choosing Rewatching saves the setting (mcu.spoilers.v1), shows every
//   full reason and turns the card into the switch, the chosen option a
//   radio with aria-checked; marking every title the guide gives away Seen
//   shows the full reasons in First watch too, and the card stops asking;
// - the desktop card sits right of the title, its top on the title's; it
//   names the unseen titles as buttons;
// - phones: one quiet row, Change opens a sheet with the switch;
// - Explainers: the card level with the Back link; in First watch a spoiling
//   chapter reads its summary (no paragraphs of its own), its First watch
//   heading in the contents too, and a group whose subject is the spoiler
//   shows no items; Rewatching shows every chapter in full; Portuguese copy;
// - Settings has a Spoilers section first, with both options.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8251;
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
const SPIDER = 'every-spider-man';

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
  await page.waitForTimeout(400);
  return { ctx, page, errors };
}

// The guide with the most spoiler-free reasons: the one the check reads.
const PICK = () => {
  const gs = (window.GUIDES || []).map(g => ({ id: g.id, n: g.stops.filter(s => s.whyFirst).length })).sort((a, b) => b.n - a.n);
  return gs[0] && gs[0].n ? gs[0].id : null;
};

// What the guide page shows, against the data.
const READ_GUIDE = (id) => {
  const g = window.GUIDES.find(x => x.id === id);
  const lang = window.MCU_I18N.lang === 'pt-BR' ? 'pt-BR' : 'en';
  const stops = g.stops.filter(s => s.whyFirst).map(s => {
    const row = document.querySelector(`.g-stop[data-row-id="${s.id}"] .g-why`);
    const text = row ? row.textContent.trim() : null;
    return { id: s.id, shows: text === s.whyFirst[lang] ? 'first' : text === s.why[lang] ? 'full' : text === null ? 'none' : 'other' };
  });
  const card = document.querySelector('.g-head .sp-card');
  const title = document.querySelector('.g-head .g-title-h');
  const cr = card && card.getBoundingClientRect(), tr = title && title.getBoundingClientRect();
  return {
    stops,
    state: card ? card.dataset.state : null,
    row: document.querySelector('.sp-row') ? document.querySelector('.sp-row').dataset.state : null,
    ask: document.querySelectorAll('.g-head .sp-ask .sp-opt').length,
    checked: [...document.querySelectorAll('.g-head .sp-switch [role="radio"][aria-checked="true"]')].map(b => b.dataset.mode),
    titles: [...document.querySelectorAll('.g-head .sp-card .sp-copy .sp-title')].map(b => ({ id: b.dataset.title, button: b.tagName === 'BUTTON' })),
    cardTop: cr ? Math.round(cr.top) : null, titleTop: tr ? Math.round(tr.top) : null,
    cardRight: cr ? cr.left > tr.right - 1 : null,
    saved: localStorage.getItem('mcu.spoilers.v1'),
    spoils: [...new Set([...(g.blurbSpoils || []), ...g.stops.flatMap(s => s.spoils || [])])],
  };
};

const READ_EX = (id) => {
  const ex = window.MCU_EXPLAINERS.find(e => e.id === id);
  const lang = window.MCU_I18N.lang === 'pt-BR' ? 'pt-BR' : 'en';
  const card = document.querySelector('.ex-spoilers');
  // The card is level with the headline's capitals when it fits; a taller one
  // ends with the intro, and never starts above the Back link (Andre,
  // 2026-12-25, option C; it was always level with the Back link).
  const back = document.querySelector('.ex-hero button');
  const cr = card && card.getBoundingClientRect(), hr = back && back.getBoundingClientRect();
  const tr = document.getElementById('ex-title').getBoundingClientRect(), ir = document.querySelector('.ex-intro').getBoundingClientRect();
  const chapters = ex.chapters.map((c, i) => {
    const sec = document.getElementById('ex-ch-' + (i + 1));
    const ps = sec ? [...sec.querySelectorAll('p')].filter(p => !p.closest('.ex-profile, .ex-aside, li')).map(p => p.textContent.trim()) : [];
    const toc = document.querySelectorAll('.ex-contents-row')[i];
    return {
      first: !!(sec && sec.dataset.first),
      // The chapter's summary, or paragraphs with First watch words of their own.
      summary: c.summaryFirst ? ps.includes(c.summaryFirst[lang]) : c.blocks.some(b => b.pFirst && ps.includes(b.pFirst[lang])),
      fullP: c.blocks.filter(b => 'p' in b).some(b => ps.includes(b.p[lang])),
      heading: sec ? sec.querySelector('h2').textContent.trim() : null,
      toc: toc ? toc.textContent.replace(/^\d+/, '').trim() : null,
      titleFirst: c.titleFirst ? c.titleFirst[lang] : null,
      title: c.title[lang],
      spoilGroups: sec ? [...sec.querySelectorAll('section[data-first]')].map(s => s.querySelectorAll('.ex-glimpse').length) : [],
    };
  });
  return {
    state: card ? card.dataset.state : null,
    copy: card ? card.querySelector('.sp-copy').textContent : null,
    cardTop: cr ? Math.round(cr.top) : null, backTop: hr ? Math.round(hr.top) : null,
    cardBottom: cr ? Math.round(cr.bottom) : null, titleTop: Math.round(tr.top), introBottom: Math.round(ir.bottom),
    nextTop: Math.round(document.querySelector('.ex-hero').children[1].getBoundingClientRect().top),
    phoneUnderLede: cr ? cr.top > document.querySelector('.ex-intro').getBoundingClientRect().bottom - 1 : null,
    chapters,
  };
};

(async () => {
  const errors = [];
  // Where the card sits on a desktop explainer: which of the three it is.
  const place = (name, r) => {
    const level = Math.abs(r.cardTop - (r.titleTop + 8)) <= 3, ends = Math.abs(r.cardBottom - r.introBottom) <= 1, top = Math.abs(r.cardTop - r.backTop) <= 1;
    const where = level && r.cardBottom <= r.introBottom + 1 ? 'title' : ends && r.cardTop < r.titleTop + 8 && r.cardTop >= r.backTop - 1 ? 'intro' : top && r.cardBottom > r.introBottom ? 'back' : null;
    if (!where) errors.push(`${name}: the Spoilers card is at ${r.cardTop}-${r.cardBottom}; headline ${r.titleTop}, intro ends ${r.introBottom}, Back link ${r.backTop}`);
    if (where && where !== 'back' && r.nextTop - r.introBottom > 40) errors.push(`${name}: the card moves what's below it (${r.nextTop - r.introBottom}px after the intro)`);
    return where;
  };
  const out = {};
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  try {
    // Guide, desktop: unset, then Rewatching, then First watch with every title Seen.
    {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: '?view=guides' });
      const id = await page.evaluate(PICK);
      if (!id) throw new Error('no guide has a spoiler-free reason');
      await page.goto(BASE + '?view=guides&guide=' + id); await appReady(page); await page.waitForTimeout(500);
      let r = await page.evaluate(READ_GUIDE, id);
      out.guide = { id, state: r.state, ask: r.ask, tops: [r.cardTop, r.titleTop], titles: r.titles.length };
      if (r.state !== 'ask') errors.push(`guide ${id}: the card is "${r.state}", expected ask`);
      if (r.ask !== 2) errors.push(`guide: ${r.ask} buttons ask, expected 2`);
      if (r.stops.some(s => s.shows !== 'first')) errors.push(`guide unset: not every spoiling stop shows its First watch reason ${JSON.stringify(r.stops)}`);
      if (Math.abs(r.cardTop - r.titleTop) > 2) errors.push(`guide: the card's top ${r.cardTop} isn't the title's ${r.titleTop}`);
      if (!r.cardRight) errors.push('guide: the card is not right of the title');
      if (!r.titles.length || r.titles.some(t => !t.button)) errors.push(`guide: the copy's titles ${JSON.stringify(r.titles)}`);
      await page.locator('.g-head .sp-ask [data-mode="rewatch"]').click(); await page.waitForTimeout(300);
      r = await page.evaluate(READ_GUIDE, id);
      out.guideRewatch = { state: r.state, checked: r.checked, saved: r.saved };
      if (r.saved !== 'rewatch') errors.push(`guide: Rewatching saved ${r.saved}`);
      if (r.state !== 'rewatch' || r.checked.join() !== 'rewatch') errors.push(`guide Rewatching: card ${r.state}, checked ${r.checked}`);
      if (r.stops.some(s => s.shows !== 'full')) errors.push(`guide Rewatching: not every stop shows its full reason ${JSON.stringify(r.stops)}`);
      await page.locator('.g-head .sp-switch [data-mode="first"]').click(); await page.waitForTimeout(300);
      r = await page.evaluate(READ_GUIDE, id);
      if (r.state !== 'first' || r.stops.some(s => s.shows !== 'first')) errors.push(`guide First watch: card ${r.state}, stops ${JSON.stringify(r.stops)}`);
      // Keyboard: an arrow moves the choice.
      await page.locator('.g-head .sp-switch [aria-checked="true"]').focus(); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(300);
      r = await page.evaluate(READ_GUIDE, id);
      if (r.checked.join() !== 'rewatch') errors.push(`guide: ArrowRight left ${r.checked} chosen`);
      await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(300);
      await page.evaluate((ids) => ids.forEach(t => window.MCU_COLLECTION.setStatus(t, 'seen')), r.spoils);
      await page.waitForTimeout(500);
      r = await page.evaluate(READ_GUIDE, id);
      out.guideSeen = { state: r.state, checked: r.checked };
      if (r.state !== 'seen' || r.checked.length) errors.push(`guide all Seen: card ${r.state}, switch ${r.checked}`);
      if (r.stops.some(s => s.shows !== 'full')) errors.push(`guide all Seen: not every stop shows its full reason ${JSON.stringify(r.stops)}`);
      errors.push(...e.map(x => 'guide desktop console: ' + x));
      await ctx.close();
    }
    // Guide, phone: the quiet row and its sheet.
    {
      const { ctx, page, errors: e } = await open(browser, PHONE, { url: '?view=guides' });
      const id = await page.evaluate(PICK);
      await page.goto(BASE + '?view=guides&guide=' + id); await appReady(page); await page.waitForTimeout(500);
      let r = await page.evaluate(READ_GUIDE, id);
      out.guidePhone = { row: r.row, card: r.state };
      if (!r.row) errors.push('guide phone: no Spoilers row');
      if (r.state) errors.push('guide phone: the desktop card shows');
      await page.locator('.sp-row .sp-change').click(); await page.waitForTimeout(500);
      const sheet = await page.evaluate(() => ({ opts: document.querySelectorAll('[role="dialog"] .sp-opt').length, copy: !!document.querySelector('[role="dialog"] .sp-copy') }));
      if (sheet.opts !== 2 || !sheet.copy) errors.push(`guide phone sheet: ${JSON.stringify(sheet)}`);
      await page.locator('[role="dialog"] [data-mode="rewatch"]').click(); await page.waitForTimeout(300);
      r = await page.evaluate(READ_GUIDE, id);
      if (r.saved !== 'rewatch' || r.stops.some(s => s.shows !== 'full')) errors.push(`guide phone Rewatching: saved ${r.saved}, stops ${JSON.stringify(r.stops)}`);
      const w = await page.evaluate(() => document.documentElement.scrollWidth);
      if (w > 390) errors.push(`guide phone: the page is ${w}px wide`);
      errors.push(...e.map(x => 'guide phone console: ' + x));
      await ctx.close();
    }
    // Explainer, desktop: First watch (unset), then Rewatching.
    {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: '?guide=' + SPIDER });
      let r = await page.evaluate(READ_EX, SPIDER);
      out.explainer = { state: r.state, tops: [r.cardTop, r.backTop], chapters: r.chapters.map(c => c.first) };
      if (r.state !== 'ask') errors.push(`explainer: card ${r.state}`);
      place('explainer', r);
      const ex = await page.evaluate((id) => window.MCU_EXPLAINERS.find(x => x.id === id).chapters.map(c => !!(c.spoils && c.spoils.length)), SPIDER);
      r.chapters.forEach((c, i) => {
        if (!ex[i]) return;
        if (!c.first || !c.summary || c.fullP) errors.push(`explainer First watch, chapter ${i + 1}: ${JSON.stringify(c)}`);
        if (c.titleFirst && (c.heading !== c.titleFirst || c.toc !== c.titleFirst)) errors.push(`explainer chapter ${i + 1}: heading "${c.heading}", contents "${c.toc}"`);
        if (c.spoilGroups.some(n => n)) errors.push(`explainer chapter ${i + 1}: a spoiling group shows items`);
      });
      if (!ex.some(Boolean)) errors.push('explainer: no chapter gives a title away');
      await page.locator('.ex-spoilers [data-mode="rewatch"]').click(); await page.waitForTimeout(400);
      r = await page.evaluate(READ_EX, SPIDER);
      if (r.state !== 'rewatch') errors.push(`explainer Rewatching: card ${r.state}`);
      // "What If…?" ends the list: no period after its question mark.
      if (/\?\./.test(r.copy || '')) errors.push(`explainer Rewatching: "?." in the copy "${r.copy}"`);
      r.chapters.forEach((c, i) => {
        if (c.first || c.heading !== c.title) errors.push(`explainer Rewatching, chapter ${i + 1}: ${JSON.stringify(c)}`);
        if (ex[i] && !c.fullP) errors.push(`explainer Rewatching, chapter ${i + 1}: no full paragraphs`);
      });
      errors.push(...e.map(x => 'explainer desktop console: ' + x));
      await ctx.close();
    }
    // Where the card sits: every explainer that has one, with nothing Seen,
    // and with everything Seen (its small card is always level with the title).
    for (const all of [false, true]) {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: '?guide=' + SPIDER, mode: 'first' });
      if (all) {
        await page.evaluate(() => localStorage.setItem('mcu.collection.v1', JSON.stringify({ version: 1, states: Object.fromEntries((window.TITLES || window.MCU_TITLES).map(t => [t.id, 'seen'])) })));
      }
      const ids = await page.evaluate(() => window.MCU_EXPLAINERS.map(x => x.id));
      const key = all ? 'cardPlaceSeen' : 'cardPlace';
      out[key] = {};
      for (const id of ids) {
        await page.goto(BASE + '?guide=' + id);
        await page.waitForSelector('#ex-title'); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(400);
        const r = await page.evaluate(READ_EX, id);
        if (r.cardTop === null) { out[key][id] = 'none'; continue; }
        out[key][id] = place(id + (all ? ', all Seen' : ', none Seen'), r);
        if (all && (r.state !== 'seen' || out[key][id] !== 'title')) errors.push(`${id}, all Seen: card ${r.state}, at the ${out[key][id]}`);
      }
      if (Object.values(out[key]).filter(x => x !== 'none').length < 4) errors.push(`${key}: fewer than four explainers have the card ${JSON.stringify(out[key])}`);
      errors.push(...e.map(x => 'explainer card place console: ' + x));
      await ctx.close();
    }
    // Explainer, phone in Portuguese: the card under the lede, nothing past an edge.
    {
      const { ctx, page, errors: e } = await open(browser, PHONE, { lang: 'pt-BR', url: '?guide=' + SPIDER, mode: 'first' });
      const r = await page.evaluate(READ_EX, SPIDER);
      out.explainerPhonePt = { state: r.state, under: r.phoneUnderLede };
      if (r.state !== 'first') errors.push(`explainer phone pt: card ${r.state}`);
      if (!r.phoneUnderLede) errors.push('explainer phone: the card is not under the lede');
      if (!/não (está|estão) marcad/.test(r.copy || '')) errors.push(`explainer phone pt: copy "${r.copy}"`);
      const w = await page.evaluate(() => document.documentElement.scrollWidth);
      if (w > 390) errors.push(`explainer phone: the page is ${w}px wide`);
      errors.push(...e.map(x => 'explainer phone console: ' + x));
      await ctx.close();
    }
    // Settings: the Spoilers section first.
    {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: '' });
      await page.locator('.settings-btn').first().click(); await page.waitForTimeout(500);
      const s = await page.evaluate(() => {
        const secs = [...document.querySelectorAll('.settings-panel section[aria-labelledby^="settings-"]')].map(x => x.getAttribute('aria-labelledby'));
        return { first: secs[0], radios: document.querySelectorAll('section[aria-labelledby="settings-spoilers"] [role="radio"]').length,
          checked: (document.querySelector('section[aria-labelledby="settings-spoilers"] [role="radio"][aria-checked="true"]') || {}).textContent || null };
      });
      out.settings = s;
      if (s.first !== 'settings-spoilers' || s.radios !== 2) errors.push(`settings: ${JSON.stringify(s)}`);
      if (!/First watch/.test(s.checked || '')) errors.push(`settings: unset shows "${s.checked}" chosen, expected First watch`);
      await page.locator('section[aria-labelledby="settings-spoilers"] [role="radio"]').nth(1).click(); await page.waitForTimeout(300);
      const saved = await page.evaluate(() => localStorage.getItem('mcu.spoilers.v1'));
      if (saved !== 'rewatch') errors.push(`settings: Rewatching saved ${saved}`);
      errors.push(...e.map(x => 'settings console: ' + x));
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
