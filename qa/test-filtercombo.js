// Filters and sorting in combination (Notion "Filters and sorting: audit every
// combination for odd states and UI glitches", 2026-12-14):
// - Watchlist + Phase 1 with nothing saved from Phase 1, on the desktop
//   Multiverse, Release order and the phone canvas: the empty state, naming
//   the Watchlist ("Nothing on your Watchlist here"), no card left showing,
//   no lane and no time bar; its button clears Phase 1 and keeps the
//   Watchlist, which brings the saved titles back;
// - the counts agree: the count pill's "0 of 72", the desktop Filters
//   footer and the phone's "Show 0 titles";
// - the Watchlist lens on the Multiverse: the era names and the time bar
//   follow the lens's titles (Phase 4 titles sit in their own era, not under
//   "First heroes"), and the bar counts only them;
// - the Titles list says "Nothing on your Watchlist here", not "Your
//   Watchlist is empty", and Unseen + Coming soon says none are out yet;
// - an era picked in Filters survives a reload (phase=2,e1);
// - the phase menu's checkmark has room: the selected row's years end left
//   of the check.
// Andre's answers (2026-12-15, "Accept all five"):
// - Q2: the top edge cues start after the filter chips, never under them,
//   and stay clear of the era names;
// - Q3: at 375px the Filters sheet's switches keep their words ("Coming
//   soon", "Especiais"), and a switch whose words can't all fit (the sort
//   menu's "Mais recentes primeiro") shrinks rather than overflowing;
// - Q4: the corner card names the filter it counts ("Phase 1 · 6/6 seen");
// - Q5: Portuguese counts 0 as plural ("Mostrar 0 títulos").
// Notion "Filter chips: keep the row on one line" (Andre, 2026-12-15, "A then
// B"): several phases make one chip ("Phases 4–6", "Phases 1, 3–4") whose ×
// clears them; and when the chips won't fit on one line before the Up next
// card, they fold into an "N filters" pill listing each filter, so the row
// never wraps onto the era names.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8247;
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
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const URL = `http://127.0.0.1:${QA_PORT}/`;
const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

// Phase 1 all seen; four Phase 4 titles on the Watchlist (none from Phase 1).
const { loadCatalog } = require('./load-catalog');
const TITLES = loadCatalog().TITLES, ALL = TITLES.length;
const P1 = TITLES.filter(t => t.phase === 1).map(t => t.id);
const WATCH = TITLES.filter(t => t.phase === 4).slice(0, 4).map(t => t.id);

async function ctxPage(browser, opts, lang = 'en') {
  const ctx = await browser.newContext(opts);
  const states = {};
  P1.forEach(id => { states[id] = 'seen'; });
  WATCH.forEach(id => { states[id] = 'watchlist'; });
  await ctx.addInitScript("if (!sessionStorage.getItem('qa-seeded')) { sessionStorage.setItem('qa-seeded', '1');"
    + "localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.signInNudge.v1','2');localStorage.setItem('mcu.lang.v1','" + lang + "');"
    + "localStorage.setItem('mcu.collection.v1', " + JSON.stringify(JSON.stringify({ version: 1, states })) + ");}");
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

// What the canvas shows: cards not hidden, lanes, the time bar, the empty
// state and the count pill.
const STATE = () => {
  const vis = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const t = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const cards = [...document.querySelectorAll('.canvas .card')].filter(c => vis(c) && !c.classList.contains('ring-hidden'));
  return {
    cards: cards.map(c => c.dataset.id),
    dimmed: cards.filter(c => c.classList.contains('coll-dim')).length,
    lanes: [...document.querySelectorAll('.canvas .lane-label')].filter(vis).length,
    timeBar: [...document.querySelectorAll('.time-bar, .p-timebar')].filter(vis).length,
    count: t([...document.querySelectorAll('.ctx [role=status]')].find(vis)),
    empty: t([...document.querySelectorAll('.spatial-empty-t')].find(vis)),
    emptyBtn: t([...document.querySelectorAll('.spatial-empty-btn')].find(vis)),
  };
};

(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}, errors = [];
  const expect = (ok, msg) => { if (!ok) errors.push(msg); };
  const watchBtn = (page) => page.getByRole('button', { name: /^Watchlist: / }).first();

  // ---- Desktop: Watchlist + Phase 1, the Multiverse and Release order -------
  for (const sort of ['chrono', 'release']) {
    const { ctx, page, errors: e } = await ctxPage(browser, DESK);
    await page.goto(URL + '?phase=1' + (sort === 'chrono' ? '' : '&sort=' + sort)); await appReady(page);
    // Q4: the corner card counts Phase 1, and says so.
    const card = await page.evaluate(() => { const l = document.querySelector('.pgh-label'); return l ? l.parentElement.textContent.replace(/\s+/g, ' ').trim() : ''; });
    out['card-' + sort] = card;
    expect(/^Phase 1 · 6\/6 seen/.test(card), `${sort}: the corner card doesn't name Phase 1: ${JSON.stringify(card)}`);
    await watchBtn(page).click(); await page.waitForTimeout(1200);
    const s = await page.evaluate(STATE);
    out['desk-' + sort] = s;
    expect(s.count === '0 of ' + ALL, `${sort}: the count pill: ${s.count}`);
    expect(s.cards.length === 0, `${sort}: Watchlist + Phase 1 left ${s.cards.length} cards on the canvas (${s.dimmed} dimmed)`);
    expect(s.empty === 'Nothing on your Watchlist here', `${sort}: no Watchlist empty state: ${JSON.stringify(s.empty)}`);
    expect(s.lanes === 0 && s.timeBar === 0, `${sort}: lanes or the time bar stayed over an empty canvas: ${JSON.stringify(s)}`);
    expect(s.emptyBtn === 'Clear filters', `${sort}: the empty state's button: ${JSON.stringify(s.emptyBtn)}`);
    if (sort === 'chrono') {
      // The Filters footer counts what the canvas shows.
      await page.keyboard.press('f'); await page.waitForTimeout(500);
      const foot = await page.evaluate(() => (document.querySelector('.f-match') || {}).textContent || '');
      out.footer = foot;
      expect(new RegExp('^0 of ' + ALL + ' ').test(foot), `the Filters footer disagrees with the count pill: ${JSON.stringify(foot)}`);
      // The phase menu: the selected row's years end left of its checkmark.
      await page.locator('.f-phase-menu').click(); await page.waitForTimeout(500);
      const gap = await page.evaluate(() => {
        const row = document.querySelector('.f-phase-list [data-phase="1"]');
        if (!row) return null;
        const years = row.querySelector('.text-caption'), check = row.querySelector('svg');
        if (!years || !check) return null;
        return Math.round(check.getBoundingClientRect().left - years.getBoundingClientRect().right);
      });
      out.checkGap = gap;
      expect(gap !== null && gap >= 4, `the phase menu's checkmark overlaps the years: gap ${gap}px`);
      await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await page.waitForTimeout(400);
      // The empty state's button clears Phase 1 and keeps the Watchlist.
      await page.locator('.spatial-empty-btn').click(); await page.waitForTimeout(1500);
      const back = await page.evaluate(STATE);
      out.cleared = back;
      expect(back.count === WATCH.length + ' of ' + ALL && back.cards.length === WATCH.length && !back.empty,
        `Clear filters did not bring the Watchlist back: ${JSON.stringify(back)}`);
      // The lens on the Multiverse: its eras and time bar follow its titles.
      const eras = await page.evaluate(() => {
        const vis = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && +getComputedStyle(el).opacity > 0;
        const vp = document.querySelector('.viewport').getBoundingClientRect();
        const names = [...document.querySelectorAll('.era-name-box')].filter(vis)
          .filter(e => { const r = e.getBoundingClientRect(); return r.right > vp.left && r.left < vp.right; }).map(e => e.textContent.trim());
        const dots = document.querySelectorAll('.time-bar .time-dot').length;
        return { names, dots };
      });
      out.lensEras = eras;
      expect(!eras.names.some(n => /First heroes/.test(n)), `the Watchlist's Phase 4 titles sit under "First heroes": ${JSON.stringify(eras.names)}`);
      expect(eras.dots === 0 || eras.dots === WATCH.length, `the time bar counts ${eras.dots} titles, not the lens's ${WATCH.length}`);
    }
    errors.push(...e);
    await ctx.close();
  }

  // ---- Desktop Titles: the list's copy ------------------------------------
  {
    const { ctx, page, errors: e } = await ctxPage(browser, DESK);
    await page.goto(URL + '?view=list&phase=1'); await appReady(page);
    await watchBtn(page).click(); await page.waitForTimeout(800);
    const w = await page.evaluate(() => (document.querySelector('.dl-empty-t') || {}).textContent || '');
    await page.goto(URL + '?view=list&release=coming'); await appReady(page);
    await page.keyboard.press('u'); await page.waitForTimeout(800);
    const u = await page.evaluate(() => (document.querySelector('.dl-empty-t') || {}).textContent || '');
    out.list = { w, u };
    expect(w === 'Nothing on your Watchlist here', `Titles, Watchlist + Phase 1: ${JSON.stringify(w)}`);
    expect(u === 'None of these are out yet', `Titles, Unseen + Coming soon: ${JSON.stringify(u)}`);
    errors.push(...e);
    await ctx.close();
  }

  // ---- An era in the address survives a reload ----------------------------
  {
    const { ctx, page, errors: e } = await ctxPage(browser, DESK);
    await page.goto(URL + '?phase=2,e1'); await appReady(page);
    const s = await page.evaluate(() => ({ url: location.search, chips: [...document.querySelectorAll('.ctx button')].map(b => b.textContent.trim()) }));
    out.eraURL = s;
    expect(/phase=2,e1/.test(s.url), `the era left the address on load: ${s.url}`);
    expect(s.chips.some(c => /Assembled/.test(c)), `no era chip after loading phase=2,e1: ${JSON.stringify(s.chips)}`);
    errors.push(...e);
    await ctx.close();
  }

  // ---- Phone: the canvas and the sheet's button ---------------------------
  {
    const { ctx, page, errors: e } = await ctxPage(browser, PHONE);
    await page.goto(URL + '?phase=1'); await appReady(page);
    await watchBtn(page).tap(); await page.waitForTimeout(1200);
    const s = await page.evaluate(STATE);
    await page.getByRole('button', { name: /^Filters, / }).first().tap(); await page.waitForTimeout(700);
    const show = await page.evaluate(() => (document.querySelector('.m-apply') || {}).textContent || '');
    out.phone = { ...s, show };
    expect(s.cards.length === 0 && s.empty === 'Nothing on your Watchlist here', `phone: Watchlist + Phase 1: ${JSON.stringify(s)}`);
    expect(show === 'Show 0 titles', `phone: the sheet's button disagrees with the count pill: ${JSON.stringify(show)}`);
    errors.push(...e);
    await ctx.close();
  }

  // ---- Q2: the top edge cues start after the chips, never under them -----
  // Each "above" cue chip against the chip row, the era names and the Up
  // next card: no overlap, and on screen.
  const CUES = () => {
    const vp = document.querySelector('.viewport').getBoundingClientRect();
    const rel = (e) => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left - vp.left), t: Math.round(r.top - vp.top), r: Math.round(r.right - vp.left), b: Math.round(r.bottom - vp.top), name: (e.textContent || '').trim().slice(0, 24) }; };
    const vis = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    const chips = [...document.querySelectorAll('.edge-chips[data-side="above"] .edge-chip')].filter(vis).map(rel);
    const others = [...document.querySelectorAll('.ctx-float > *'), ...document.querySelectorAll('.era-name-box'), ...document.querySelectorAll('.spatial-overall')].filter(vis).map(rel);
    const hits = [];
    chips.forEach(c => others.forEach(o => { if (c.l < o.r - 1 && o.l < c.r - 1 && c.t < o.b - 1 && o.t < c.b - 1) hits.push(c.name + ' × ' + o.name); }));
    const ctx = [...document.querySelectorAll('.ctx-float > *')].filter(vis).map(rel);
    return { vw: Math.round(vp.width), chips, hits, rowEnd: ctx.length ? ctx[ctx.length - 1].r : 0 };
  };
  const dot = (page, label) => page.evaluate((l) => { const d = [...document.querySelectorAll('.time-dot')].find(b => b.getAttribute('aria-label') === l); if (d) d.click(); return !!d; }, label);
  {
    // A short row (the count and Phase 4): the cue sits on the row, after it.
    const { ctx, page, errors: e } = await ctxPage(browser, DESK);
    await page.goto(URL + '?phase=4'); await appReady(page);
    await dot(page, 'Shang-Chi and the Legend of the Ten Rings'); await page.waitForTimeout(1800);
    const c = await page.evaluate(CUES);
    out.cueShort = c;
    expect(c.chips.length > 0, `Q2: no cue above with Phase 4 on Shang-Chi: ${JSON.stringify(c)}`);
    expect(c.chips.every(x => x.t < 52 && x.l >= c.rowEnd + 8 && x.r <= c.vw), `Q2: the cue isn't on the chip row after the chips: ${JSON.stringify(c)}`);
    expect(c.hits.length === 0, `Q2: a cue overlaps: ${c.hits.join(', ')}`);
    errors.push(...e);
    await ctx.close();
  }
  for (const lang of ['en', 'pt']) {
    // A long row at 1280: Watchlist, three phases, Out now and Series. No
    // room after the chips, so the cues take their own row, clear of all.
    const { ctx, page, errors: e } = await ctxPage(browser, { viewport: { width: 1280, height: 800 } }, lang === 'pt' ? 'pt-BR' : 'en');
    await page.goto(URL + '?phase=4,5,6&release=released&type=series'); await appReady(page);
    await page.keyboard.press('w'); await page.waitForTimeout(1200);
    let c = null;
    for (const t of ['WandaVision', 'Loki', 'The Falcon and the Winter Soldier']) {
      const label = await page.evaluate((n) => { const d = [...document.querySelectorAll('.time-dot')].find(b => (b.getAttribute('aria-label') || '').startsWith(n)); return d ? d.getAttribute('aria-label') : null; }, lang === 'pt' && t === 'The Falcon and the Winter Soldier' ? 'Falcão' : t);
      if (!label) continue;
      await dot(page, label); await page.waitForTimeout(1800);
      c = await page.evaluate(CUES);
      if (c.chips.length) break;
    }
    out['cueLong-' + lang] = c;
    expect(c && c.chips.length > 0, `Q2 ${lang}: no cue above in the long-row case: ${JSON.stringify(c)}`);
    if (c && c.chips.length) {
      expect(c.hits.length === 0, `Q2 ${lang}: a cue overlaps with a long chip row: ${c.hits.join(', ')}`);
      expect(c.chips.every(x => x.l >= 0 && x.r <= c.vw && x.t >= 0), `Q2 ${lang}: a cue is off screen: ${JSON.stringify(c.chips)}`);
    }
    errors.push(...e);
    await ctx.close();
  }

  // ---- The chip row: one chip per kind, folded when it won't fit ----------
  const ROW = () => {
    const vis = (e) => e.getClientRects().length > 0;
    const kids = [...document.querySelectorAll('.ctx-float > *')].filter(vis);
    const card = document.querySelector('.spatial-overall');
    const cr = card && card.getClientRects().length ? card.getBoundingClientRect() : null;
    const rs = kids.map(k => k.getBoundingClientRect());
    return {
      words: kids.map(k => k.textContent.replace(/\s+/g, ' ').trim()),
      oneLine: rs.every(r => Math.abs(r.top - rs[0].top) < 4 || r.height < 30 && Math.abs(r.top - rs[0].top) < 6),
      clearOfCard: !cr || !rs.length || rs[rs.length - 1].right <= cr.left - 4 || rs[rs.length - 1].top >= cr.bottom,
      folded: document.querySelector('.ctx-float').hasAttribute('data-folded'),
    };
  };
  {
    const { ctx, page, errors: e } = await ctxPage(browser, DESK);
    await page.goto(URL + '?phase=4,5,6'); await appReady(page);
    let row = await page.evaluate(ROW);
    out.rowPhases = row;
    expect(row.words.some(w => /^Phases 4–6/.test(w)) && !row.words.some(w => /^Phase 5/.test(w)), `A: phases 4, 5 and 6 aren't one "Phases 4–6" chip: ${JSON.stringify(row.words)}`);
    await page.getByRole('button', { name: 'Remove filter: Phases 4–6' }).click(); await page.waitForTimeout(600);
    const url = await page.evaluate(() => location.search);
    expect(!/phase=/.test(url), `A: the Phases chip's × left the phases on: ${url}`);
    await page.goto(URL + '?phase=1,3,4,e2'); await appReady(page);
    row = await page.evaluate(ROW);
    out.rowRuns = row;
    expect(row.words.some(w => /^Phases 1, 3–4/.test(w)) && row.words.some(w => /^Divided/.test(w)), `A: phases 1, 3, 4 and an era: ${JSON.stringify(row.words)}`);
    await page.getByRole('button', { name: 'Remove filter: Phases 1, 3–4' }).click(); await page.waitForTimeout(600);
    const url2 = await page.evaluate(() => location.search);
    expect(/phase=e2(&|$)/.test(url2), `A: clearing the phases dropped the era too: ${url2}`);
    // The corner card names the phases the same way.
    await page.goto(URL + '?phase=4,5,6&type=film&sort=release'); await appReady(page);
    const card = await page.evaluate(() => { const l = document.querySelector('.pgh-label'); return l ? l.textContent.trim() : ''; });
    out.cardPhases = card;
    expect(card === 'Phases 4–6, Films', `A: the corner card: ${JSON.stringify(card)}`);
    errors.push(...e);
    await ctx.close();
  }
  for (const [w, lang] of [[1024, 'pt'], [1024, 'en'], [1280, 'pt'], [1440, 'pt']]) {
    // Watchlist and four catalog filters, in both languages and three widths:
    // one line, clear of the Up next card; folded where it doesn't fit.
    const { ctx, page, errors: e } = await ctxPage(browser, { viewport: { width: w, height: 800 } }, lang === 'pt' ? 'pt-BR' : 'en');
    await page.goto(URL + '?phase=4,5,6&release=released&type=film&budget=high'); await appReady(page);
    await page.keyboard.press('w'); await page.waitForTimeout(900);
    const row = await page.evaluate(ROW);
    out['row' + w + lang] = row;
    expect(row.oneLine && row.clearOfCard, `B ${w} ${lang}: the chip row wraps or runs under the Up next card: ${JSON.stringify(row)}`);
    if (w === 1024) {
      expect(row.folded && row.words.some(x => /^5 (filters|filtros)/.test(x)), `B ${w} ${lang}: no "5 filters" pill: ${JSON.stringify(row)}`);
      await page.locator('.ctx-fold').click(); await page.waitForTimeout(400);
      const items = await page.evaluate(() => [...document.querySelectorAll('.ctx-fold-item')].map(b => b.textContent.replace('×', '').trim()));
      out['fold' + lang] = items;
      expect(items.length === 5, `B ${lang}: the pill lists ${items.length} filters, not 5: ${JSON.stringify(items)}`);
      // Removing filters from the list until they fit brings the chips back.
      await page.locator('.ctx-fold-item').first().click(); await page.waitForTimeout(600);
      for (let i = 0; i < 3 && (await page.evaluate(ROW)).folded; i++) {
        if (!(await page.locator('.ctx-fold-item').count())) { await page.locator('.ctx-fold').click(); await page.waitForTimeout(400); }
        await page.locator('.ctx-fold-item').first().click(); await page.waitForTimeout(600);
      }
      await page.keyboard.press('Escape'); await page.waitForTimeout(300);
      const after = await page.evaluate(ROW);
      out['unfold' + lang] = after;
      expect(!after.folded && after.oneLine && after.clearOfCard, `B ${lang}: with fewer filters the chips didn't come back on one line: ${JSON.stringify(after)}`);
    }
    errors.push(...e);
    await ctx.close();
  }

  // ---- Q3: the switches at 375px keep their words ------------------------
  const SWITCHES = () => [...document.querySelectorAll('.menu-switch')].map(sw => ({
    over: sw.scrollWidth - sw.clientWidth,
    cut: [...sw.querySelectorAll('[role=radio] > span:last-child')].filter(s => !s.classList.contains('story-sr') && s.scrollWidth > s.clientWidth + 0.5).map(s => s.textContent),
    words: [...sw.querySelectorAll('[role=radio]')].map(x => x.textContent),
  }));
  for (const lang of ['en', 'pt']) {
    const { ctx, page, errors: e } = await ctxPage(browser, { viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true }, lang === 'pt' ? 'pt-BR' : 'en');
    await page.goto(URL + '?phase=1'); await appReady(page);
    await page.getByRole('button', { name: lang === 'pt' ? /^Filtros, / : /^Filters, / }).first().tap(); await page.waitForTimeout(700);
    const sw = await page.evaluate(SWITCHES);
    out['sheet375-' + lang] = sw;
    const word = lang === 'pt' ? 'Especiais' : 'Coming soon';
    expect(sw.some(x => x.words.includes(word)), `375px ${lang}: no "${word}" switch: ${JSON.stringify(sw)}`);
    for (const x of sw) expect(x.cut.length === 0 && x.over <= 1, `375px ${lang}: a Filters switch cuts its words or overflows: ${JSON.stringify(x)}`);
    // Q5: Portuguese counts 0 as plural. Watchlist + Phase 1 has none.
    if (lang === 'pt') {
      await page.locator('.menu-switch [role=radio]').nth(2).tap(); await page.waitForTimeout(700);
      const show = await page.evaluate(() => (document.querySelector('.m-apply') || {}).textContent || '');
      out.ptShow = show;
      expect(show === 'Mostrar 0 títulos', `pt: the sheet's button with none: ${JSON.stringify(show)}`);
    }
    errors.push(...e);
    await ctx.close();
  }
  // The desktop sort menu in Portuguese: two long words shrink, no overflow.
  {
    const { ctx, page, errors: e } = await ctxPage(browser, DESK, 'pt-BR');
    await page.goto(URL + '?sort=release&phase=1'); await appReady(page);
    await page.getByRole('button', { name: /^Ordenar: / }).first().click(); await page.waitForTimeout(600);
    const sw = await page.evaluate(SWITCHES);
    out.sortPt = sw;
    expect(sw.length > 0 && sw.every(x => x.over <= 1), `pt: the sort menu's switch overflows: ${JSON.stringify(sw)}`);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    await page.keyboard.press('w'); await page.waitForTimeout(600);
    await page.keyboard.press('f'); await page.waitForTimeout(600);
    const foot = await page.evaluate(() => (document.querySelector('.f-match') || {}).textContent || '');
    out.ptFooter = foot;
    expect(foot === '0 de ' + ALL + ' títulos correspondem', `pt: the Filters footer with none: ${JSON.stringify(foot)}`);
    errors.push(...e);
    await ctx.close();
  }

  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})();
