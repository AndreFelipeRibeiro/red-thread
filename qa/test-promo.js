// Guide promotion and resuming a guide (V3 Tasks, "Promote guide: Coming
// soon"), with the date fixed by Playwright's clock:
// - a returning visitor is offered one guide: the one whose film is in
//   theaters, once (Doomsday on 2026-12-20); else the one leading to a release
//   in the next 60 days, at three moments (the first visit, the last week, the
//   day before), at most one release a day and no other guide meanwhile; else
//   the followed guide in focus, at most once a week and three times in all,
//   with no new guide suggested meanwhile; else the evergreen guide
//   (2027-02-01); other guides once per guide per device;
//   never on a first visit, after a link or for a finished guide;
// - Explorations 43, A · v3 (Andre, 2026-12-25): the release's poster (or the
//   guide's first four), the day line, the name, the guide's words, every stop
//   side by side without overlapping, Start or Continue; Not now, ×, Escape
//   and phone Back close it; nothing spills at 320, 390 and desktop widths, in
//   English and Portuguese;
// - Up next, its ring and its red row wait until the pop-up closes, and show at
//   once on a visit without one;
// - a finished guide is never offered: titles seen after ready (a session
//   restoring) count, a guide finished while on screen gives way to the next,
//   the unfinished guide closest to finished comes after the evergreen one,
//   and with every guide finished there is no pop-up;
// - the guide a person opens is reopened on the home page, forgotten when they
//   close it or finish it, and a link in the address wins without forgetting;
// - a link to the Explainers shelf (/guides#explainers) is such a link: no
//   promotion over the shelf, and no guide reopened in its place.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');

const S = __dirname;
const SITE = (process.env.SITE ? path.join(S, process.env.SITE) : path.join(S, '..'));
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
  // A blank page on the same origin, to seed storage before the app loads.
  if (p === '/qa-blank') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end('<!doctype html><title>blank</title>'); }
  if (p === '/') p = '/index.html';
  const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const PORT = +process.env.PORT || 8229;
const URL = `http://127.0.0.1:${PORT}/`;
const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const P320 = { viewport: { width: 320, height: 700 }, hasTouch: true, isMobile: true };
const DOOM_ESS = ['infinity-war', 'endgame', 'loki-s1', 'shang-chi', 'no-way-home', 'multiverse-madness', 'wakanda-forever', 'loki-s2', 'deadpool-3', 'cap-brave', 'thunderbolts', 'fantastic-four'];

// Storage as a returning visitor (or a first one), set before the app loads.
// `extra` is raw localStorage to add: { key: value }.
// A first visit has nothing stored (a saved language or collection already
// counts as history), so `returning: false` stores nothing of the app's.
function storage({ returning = true, lang = 'en', seen = [], extra = {} } = {}) {
  if (!returning) return { 'mcu.signInNudge.v1': '2' };
  const states = {};
  seen.forEach(id => { states[id] = 'seen'; });
  return { 'mcu.signInNudge.v1': '2', 'mcu.welcome.v1': 'test', 'mcu.lang.v1': lang, 'mcu.collection.v1': JSON.stringify({ version: 1, states }), ...extra };
}

async function ctxPage(browser, opts, date) {
  const ctx = await browser.newContext(opts);
  // The app offers no promotion to automated browsers; look like a person.
  await ctx.addInitScript("Object.defineProperty(navigator, 'webdriver', { get: () => false });");
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('ERR_FAILED')) errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.clock.setFixedTime(new Date(date + 'T12:00:00'));
  await page.route('**/*', route => {
    const u = route.request().url();
    const m = u.match(/^https:\/\/unpkg\.com\/(.+)$/);
    if (m && VENDOR[m[1]]) return route.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.join(V, VENDOR[m[1]])) });
    if (u.startsWith('http://127.0.0.1')) return route.continue();
    return route.abort();
  });
  return { ctx, page, errors };
}
// Seeds storage once, on a blank page of the same origin, so later reloads
// keep whatever the app writes (unlike an init script, which would reseed).
async function seed(page, set) {
  await page.goto(URL + 'qa-blank');
  await page.evaluate((s) => { localStorage.clear(); Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)); }, set);
}
// After a load: the app's ready signal, then up to the same 2s for the
// promotion, which opens 1.2s after the collection settles. When it shows,
// wait for its entrance to finish instead of the rest of the 2s; when it
// doesn't, the full 2s still pass, so "nothing was offered" means the same
// as before (Notion "Faster regression", 2026-12-06).
const settle = async (page) => {
  const { appReady, settled } = require('./ready');
  await appReady(page, 0);
  const shown = await page.waitForSelector('.gp', { state: 'visible', timeout: 2000 }).then(() => true, () => false);
  if (shown) await settled(page, ['.gp'], { quiet: 200, timeout: 4000 });
};
// "Later" closes it: wait until it is gone rather than a fixed 400ms.
const later = async (page) => {
  await page.locator('.gp-later').click();
  await page.waitForSelector('.gp', { state: 'detached', timeout: 4000 });
};
const promoState = (page) => page.evaluate(() => {
  const d = document.querySelector('.gp');
  const box = d && d.closest('[role="dialog"]');
  const lab = box && document.getElementById(box.getAttribute('aria-labelledby'));
  // The day line, read through the dialog's description, which also names the
  // guide's words; a missing id reads as null and fails.
  const desc = box ? (box.getAttribute('aria-describedby') || '').split(' ').map(id => document.getElementById(id)) : [];
  return d ? {
    title: lab ? lab.textContent : null,
    guide: d.querySelector('.gp-b').textContent,
    meta: d.querySelector('.gp-meta').innerText,
    countdown: desc.length === 2 && desc.every(Boolean) ? desc[0].textContent : null,
    covers: d.querySelectorAll('.gp-st').length,
    pictures: d.querySelectorAll('.gp-pic > *').length,
    go: d.querySelector('.gp-go').textContent,
    done: d.querySelectorAll('.gp-n.done').length,
    stripName: d.querySelector('.gp-strip').getAttribute('aria-label'),
  } : null;
});
const guideOpen = (page) => page.evaluate(() => {
  const b = document.querySelector('.guide-banner b, .g-pill .gp-name, .g-pill b');
  return { banner: !!document.querySelector('.guide-banner, .g-pill, .g-scroll'), url: new URLSearchParams((location.search + ((p) => ({ titles: 'title', guides: 'guide', characters: 'char' })[p[1]] && p[2] ? (location.search ? '&' : '?') + ({ titles: 'title', guides: 'guide', characters: 'char' })[p[1]] + '=' + p[2] : ({ titles: 'list', guides: 'guides' })[p[1]] && !p[2] ? (location.search ? '&' : '?') + 'view=' + ({ titles: 'list', guides: 'guides' })[p[1]] : '')(location.pathname.split('/')))).get('guide'), kept: localStorage.getItem('mcu.guide.v1'), name: b ? b.textContent : null };
});
// The stops' boxes, and anything of the pop-up's that spills sideways.
const layout = (page) => page.evaluate(() => {
  const box = document.querySelector('.gp').closest('[role="dialog"]').getBoundingClientRect();
  const st = [...document.querySelectorAll('.gp .gp-st')].map(e => e.getBoundingClientRect());
  const bad = [];
  st.forEach((x, i) => st.slice(i + 1).forEach((y, j) => {
    if (x.right > y.left + 0.5 && x.left < y.right - 0.5 && x.bottom > y.top + 0.5 && x.top < y.bottom - 0.5) bad.push(`stops ${i + 1} and ${i + j + 2} overlap`);
  }));
  for (const e of document.querySelectorAll('.gp .gp-st, .gp .gp-h, .gp .gp-h *, .gp .gp-b, .gp .gp-meta, .gp .gp-meta *, .gp .gp-foot button')) {
    const r = e.getBoundingClientRect();
    if (r.width && (r.left < box.left + 15 || r.right > box.right - 15)) bad.push(`${e.className || e.tagName} spills`);
    if (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 1) bad.push(`button "${e.textContent}" overflows`);
  }
  // The approved shadow, the library's lighter one: the dialog's own shadow-lg
  // outranked it once, and nothing else showed the difference.
  const probe = document.body.appendChild(document.createElement('i'));
  probe.style.boxShadow = 'var(--elevation-float)';
  const want = getComputedStyle(probe).boxShadow;
  probe.remove();
  const got = getComputedStyle(document.querySelector('.gp').closest('[role="dialog"]')).boxShadow;
  if (want === 'none' || !got.endsWith(want)) bad.push(`shadow is ${got.slice(-90)}, expected ${want}`);
  return { bad, rows: new Set(st.map(r => Math.round(r.top))).size, wide: document.documentElement.scrollWidth > innerWidth };
});

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const browser = await chromium.launch();
  const out = {};
  const errors = [];
  const expect = (ok, msg) => { if (!ok) errors.push(msg); };
  // Three parts in the full run, to stay clear of the runner's 300 s cap (PART=
  // when, turns or who, qa/checks.json); without PART, all of it.
  const part = (name) => !process.env.PART || process.env.PART === name;

  if (part('when')) {

  // ---- Which guide, by date ------------------------------------------------
  await Promise.all([
    ['2026-11-01', 'Avengers: Doomsday', 'Catch up before Avengers: Doomsday', 'December 18 · in 47 days', 1],
    ['2026-12-20', 'Avengers: Doomsday', 'Catch up before Avengers: Doomsday', 'In theaters now', 1],
    ['2027-02-01', 'The Infinity Saga essentials', 'The twelve films that carry the story from Iron Man to Endgame.', 'Guide · the classic path', 4]].map(async ([date, title, guide, line, pictures]) => {
    const { ctx, page, errors: e } = await ctxPage(browser, DESK, date);
    await seed(page, storage());
    await page.goto(URL); await settle(page);
    const p = await promoState(page);
    out['date_' + date] = p;
    expect(p && p.title === title && p.guide === guide, `${date}: promoted ${p && p.title} / ${p && p.guide}, expected ${title}`);
    expect(p && p.countdown === line, `${date}: the day line reads "${p && p.countdown}"`);
    expect(p && p.pictures === pictures, `${date}: ${p && p.pictures} posters in the picture, expected ${pictures}`);
    expect(p && p.stripName === 'Stops' && p.covers === 12, `${date}: ${p && p.covers} stops in a list named ${p && p.stripName}`);
    expect(p && p.go === 'Start the guide' && /^12 stops · about /.test(p.meta), `${date}: "${p && p.go}", "${p && p.meta}"`);
    errors.push(...e);
    await ctx.close();
  }));

  }
  if (part('turns')) {
  // ---- Three moments in the lead-up, once per guide after it; Start opens and
  // remembers it; resume; close forgets ; three visitors side by side ----------
  const moments = async () => {
    const { ctx, page, errors: e } = await ctxPage(browser, DESK, '2026-11-01');
    const day = (d) => page.clock.setFixedTime(new Date(d + 'T12:00:00'));
    await seed(page, storage());
    await page.goto(URL); await settle(page);
    let p = await promoState(page);
    // Escape closes it (one layer). The same day nothing else is offered.
    await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    expect(!(await promoState(page)), 'Escape did not close the promotion');
    // The first visit, the last week and the day before; quiet in between.
    for (const [d, want] of [['2026-11-01', false], ['2026-11-02', false], ['2026-12-10', false], ['2026-12-11', true], ['2026-12-11', false], ['2026-12-15', false], ['2026-12-17', true], ['2026-12-17', false],
      // In theaters: once. The series due January 13 waits a day for its turn.
      ['2026-12-18', true], ['2026-12-18', false]]) {
      await day(d);
      await page.reload(); await settle(page);
      p = await promoState(page);
      expect(want ? p && p.title === 'Avengers: Doomsday' : !p, `${d}: promoted ${p && p.title}, expected ${want ? 'Doomsday' : 'nothing'}`);
      if (p) await later(page);
    }
    const keys = await page.evaluate(() => localStorage.getItem('mcu.promoted.v1'));
    expect(keys === '["before-doomsday@theaters","day@2026-12-18"]', `promoted memory: ${keys}`);
    await day('2026-12-19');
    await page.reload(); await settle(page);
    p = await promoState(page);
    expect(p && p.title === 'Your Friendly Neighborhood Spider-Man Season 2' && p.guide === 'The animated series gets you ready' && p.countdown === 'January 13 · in 25 days', `the day after: ${JSON.stringify(p)}`);
    if (p) await later(page);
    errors.push(...e);
    await ctx.close();
  };
  const inTurn = async () => {
    const { ctx, page, errors: e } = await ctxPage(browser, DESK, '2027-02-01');
    await seed(page, storage());
    await page.goto(URL);
    let p;
    // After the lead-up: the evergreen guide, then the other unfinished
    // guides, closest to finished first, each once, then nothing.
    const offered = [];
    const total = await page.evaluate(() => window.GUIDES.length);
    for (let visit = 1; visit <= total + 1; visit++) {
      if (visit > 1) await page.reload();
      await settle(page);
      p = await promoState(page);
      if (!p) break;
      if (visit === 1) expect(p.title === 'The Infinity Saga essentials', `after the lead-up: promoted ${p.title}, expected the evergreen guide`);
      expect(offered.indexOf(p.title) === -1, `visit ${visit}: offered ${p.title} again`);
      offered.push(p.title);
      await later(page);
    }
    out.offeredInTurn = offered;
    expect(offered.length === total, `offered ${offered.length} of ${total} guides before stopping: ${offered.join(' | ')}`);
    await page.reload(); await settle(page);
    expect(!(await promoState(page)), 'promoted again although every guide was offered');
    errors.push(...e);
    await ctx.close();
  };
  const startAndResume = async () => {
    const { ctx, page, errors: e } = await ctxPage(browser, DESK, '2026-11-01');
    // Start from a fresh device: opens the guide, remembers it, reopens it.
    await seed(page, storage());
    await page.goto(URL); await settle(page);
    await page.locator('.gp-go').click(); await page.waitForTimeout(800);
    let g = await guideOpen(page);
    out.started = g;
    expect(g.banner && g.url === 'before-doomsday' && g.kept === 'before-doomsday', `Start: ${JSON.stringify(g)}`);
    await page.goto(URL); await settle(page);
    g = await guideOpen(page);
    out.resumed = g;
    expect(g.banner && g.url === 'before-doomsday', `home page did not reopen the guide: ${JSON.stringify(g)}`);
    expect(!(await promoState(page)), 'a promotion showed over a resumed guide');
    // A link wins, without forgetting.
    await page.goto(URL + '?title=iron-man'); await settle(page);
    g = await guideOpen(page);
    expect(!g.url && g.kept === 'before-doomsday', `?title= link: ${JSON.stringify(g)}`);
    await page.goto(URL + '?guide=spider-man'); await settle(page);
    g = await guideOpen(page);
    expect(g.url === 'spider-man' && g.kept === 'before-doomsday', `?guide= link: ${JSON.stringify(g)}`);
    // Closing the followed guide forgets it.
    await page.goto(URL); await settle(page);
    await page.locator('.guide-banner .cb-close').click(); await page.waitForTimeout(400);
    g = await guideOpen(page);
    expect(!g.kept, `closing did not forget the guide: ${JSON.stringify(g)}`);
    await page.goto(URL); await settle(page);
    g = await guideOpen(page);
    expect(!g.url, `the closed guide came back: ${JSON.stringify(g)}`);
    errors.push(...e);
    await ctx.close();
  };
  await Promise.all([moments(), inTurn(), startAndResume()]);

  }
  if (part('who')) {
  // ---- Never on a first visit, after a link, or for a completed guide ------
  {
    const { ctx, page, errors: e } = await ctxPage(browser, DESK, '2026-11-01');
    await seed(page, storage({ returning: false }));
    await page.goto(URL); await settle(page);
    const first = await page.evaluate(() => ({ welcome: !!document.querySelector('.welcome-start'), promo: !!document.querySelector('.gp') }));
    expect(first.welcome && !first.promo, `first visit: ${JSON.stringify(first)}`);
    await seed(page, storage());
    await page.goto(URL + '?title=iron-man'); await settle(page);
    expect(!(await promoState(page)), 'promoted on a visit that started from a ?title= link');
    // Doomsday's guide finished, the others not: straight to the evergreen one.
    await seed(page, storage({ seen: DOOM_ESS }));
    await page.goto(URL); await settle(page);
    const p = await promoState(page);
    expect(p && p.title === 'The Infinity Saga essentials', `with Doomsday's guide complete: promoted ${p && p.title}`);
    // A completed remembered guide is forgotten rather than reopened.
    await seed(page, storage({ seen: DOOM_ESS, extra: { 'mcu.guide.v1': 'before-doomsday', 'mcu.promoted.v1': '["infinity-saga"]' } }));
    await page.goto(URL); await settle(page);
    const g = await guideOpen(page);
    expect(!g.url && !g.kept, `a completed guide was reopened or kept: ${JSON.stringify(g)}`);
    errors.push(...e);
    await ctx.close();
  }

  // ---- Started guide: the seen stops, the next one, Continue -----------------
  {
    const { ctx, page, errors: e } = await ctxPage(browser, PHONE, '2026-11-01');
    await seed(page, storage({ seen: ['infinity-war', 'endgame'] }));
    await page.goto(URL); await settle(page);
    const p = await promoState(page);
    out.startedPromo = p;
    expect(p && p.done === 2 && p.meta === '2/12 seen\nNext: Loki', `started: ${JSON.stringify(p)}`);
    expect(p && p.go === 'Continue', `started button reads "${p && p.go}"`);
    // Phone Back closes it.
    await page.goBack(); await page.waitForTimeout(600);
    expect(!(await promoState(page)), 'phone Back did not close the promotion');
    errors.push(...e);
    await ctx.close();
  }

  // ---- A guide already followed comes before any new one, after release news --
  // (Andre, 2026-12-26: "Yes, fix it"). Both languages, side by side.
  const follows = (...ids) => ({ 'mcu.guidesFollowed.v1': JSON.stringify(ids.map((id, i) => ({ id, at: 1000 + i }))) });
  const promoted = (page) => page.evaluate(() => localStorage.getItem('mcu.promoted.v1'));
  await Promise.all([['en', DESK, 'Pick up where you left off', 'Continue', 'Next: '], ['pt-BR', PHONE, 'Continue de onde parou', 'Continuar', 'Próximo: ']]
    .flatMap(c => ['reminders', 'which', 'release'].map(part => [...c, part])).map(async ([lang, opts, line, go, nextWord, part]) => {
    const { ctx, page, errors: e } = await ctxPage(browser, opts, '2027-02-01');
    const name = (id) => page.evaluate((g) => window.MCU_GUIDE.name(window.MCU_GUIDE.get(g)), id);
    const visit = async (date, set) => {
      await page.clock.setFixedTime(new Date(date + 'T12:00:00'));
      if (set) await seed(page, storage({ lang, ...set }));
      await page.goto(URL); await settle(page);
      return promoState(page);
    };
    const say = (what, p) => `${lang}, ${what}: ${JSON.stringify(p && { title: p.title, line: p.countdown, meta: p.meta, go: p.go })}`;
    let p;
    if (part === 'reminders') {
    // No release due: the followed guide, its progress and its next title.
    p = await visit('2027-02-01', { seen: ['homecoming'], extra: follows('spider-man') });
    out['followed_' + lang] = p;
    const want = await page.evaluate(() => {
      const G = window.MCU_GUIDE, g = G.get('spider-man'), st = (id) => (id === 'homecoming' ? 'seen' : 'none');
      return { seen: G.progress(g, st).ess.seen, n: G.stops(g, false).length, next: window.MCU_I18N.titleName(G.next(g, false, st).title) };
    });
    expect(want.seen === 1, `${lang}: the seeded title is not a stop of the followed guide`);
    expect(p && p.title === await name('spider-man') && p.countdown === line && p.go === go && p.done === 1 && p.pictures === 4
      && p.meta.includes(`${want.seen}/${want.n}`) && p.meta.includes(nextWord + want.next), say('followed, no release due', p));
    if (p) { const o = await layout(page); expect(!o.bad.length && !o.wide, `${lang}, followed: ${o.bad.join(', ')}`); await later(page); }
    // Once a week, three times in all, and no new guide in between or after.
    for (const [d, shows] of [['2027-02-01', false], ['2027-02-07', false], ['2027-02-08', true], ['2027-02-15', true], ['2027-02-22', false], ['2027-03-22', false]]) {
      p = await visit(d);
      expect(shows ? p && p.countdown === line : !p, say(d + (shows ? ', expected the followed guide' : ', expected nothing'), p));
      if (p) await later(page);
    }
    expect(await promoted(page) === '["again:spider-man:3:2027-02-15"]', `${lang}: reminders remembered as ${await promoted(page)}`);
    }
    if (part === 'which') {
    // Started with nothing seen yet: still its next title, and Continue opens it.
    p = await visit('2027-02-01', { extra: follows('spider-man') });
    expect(p && p.countdown === line && p.go === go && p.done === 0 && /^0\/\d+ /.test(p.meta) && p.meta.includes(nextWord), say('followed, nothing seen', p));
    // The first visit's finish keeps its own pick, whatever is followed.
    const tour = await page.evaluate(() => { const r = window.MCU_GUIDE.promotion(() => 'none', '2027-02-01', { tour: true }); return r && r.guide.id + ' ' + !!r.started; });
    expect(tour === 'infinity-saga false', `${lang}: the first visit's finish offers ${tour}`);
    if (p) { await page.locator('.gp-go').click(); await page.waitForTimeout(800); const g = await guideOpen(page); expect(g.kept === 'spider-man' && !(await promoState(page)), `${lang}: Continue did not open the followed guide: ${JSON.stringify(g)}`); }
    // Two followed: the most recent one; finished, the other.
    p = await visit('2027-02-01', { extra: follows('infinity-saga', 'spider-man') });
    expect(p && p.title === await name('spider-man') && p.countdown === line, say('two followed', p));
    const all = await page.evaluate(() => window.MCU_GUIDE.stops(window.MCU_GUIDE.get('spider-man'), false).map(s => s.id));
    p = await visit('2027-02-01', { seen: all, extra: follows('infinity-saga', 'spider-man') });
    expect(p && p.title === await name('infinity-saga') && p.countdown === line, say('two followed, the recent one finished', p));
    // The only followed guide finished: a new guide, as before.
    p = await visit('2027-02-01', { seen: all, extra: follows('spider-man') });
    expect(p && p.title === await name('infinity-saga') && p.countdown !== line, say('followed guide finished', p));
    }
    // A release due: its news first, and nothing else on its quiet days,
    // whether another guide or the release's own is the one followed.
    if (part === 'release') for (const id of ['spider-man', 'before-doomsday']) {
      p = await visit('2026-11-01', { extra: follows(id) });
      expect(p && p.title === (lang === 'en' ? 'Avengers: Doomsday' : 'Vingadores: Doutor Destino') && p.countdown !== line, say('release due, following ' + id, p));
      if (p) await later(page);
      p = await visit('2026-11-02');
      expect(!p, say('the day after the release news, following ' + id, p));
    }
    errors.push(...e.map(x => lang + ', followed: ' + x));
    await ctx.close();
  }));

  // ---- The last day reads Tomorrow; release day ends it ----------------------
  await Promise.all([['2026-12-17', 'Tomorrow · December 18'], ['2026-12-18', 'In theaters now'], ['2027-01-17', 'Guide · picked for you']].map(async ([date, want]) => {
    const { ctx, page, errors: e } = await ctxPage(browser, PHONE, date);
    await seed(page, storage({ extra: { 'mcu.promoted.v1': '["infinity-saga"]' } }));
    await page.goto(URL); await settle(page);
    const p = await promoState(page);
    expect(p && p.countdown === want, `${date}: the day line reads "${p && p.countdown}", expected "${want}"`);
    errors.push(...e);
    await ctx.close();
  }));

  // ---- Up next waits until the pop-up closes, and shows at once without one --
  await Promise.all([['desktop', DESK], ['phone', PHONE]].map(async ([kind, opts]) => {
    const { ctx, page, errors: e } = await ctxPage(browser, opts, '2026-11-01');
    await seed(page, storage({ seen: ['iron-man'], extra: { 'mcu.celebrations.v1': 'off' } }));
    // Counted on every frame from the start, so a flash before it opens fails.
    await page.addInitScript(() => { window.__early = 0; const look = () => { if (document.querySelector('.up-next') && !window.__closed) window.__early++; requestAnimationFrame(look); }; look(); });
    await page.goto(URL); await settle(page);
    expect(!!(await promoState(page)), kind + ': no promotion to hold Up next');
    expect(await page.evaluate(() => window.__early) === 0, kind + ': Up next showed before the pop-up closed');
    await page.evaluate(() => { window.__closed = true; });
    await later(page);
    expect(await page.waitForSelector('.up-next', { timeout: 3000 }).then(() => true, () => false), kind + ': Up next did not appear once the pop-up closed');
    // The same day: no pop-up, so nothing to wait for.
    await page.reload(); await require('./ready').appReady(page, 0);
    expect(await page.waitForSelector('.up-next', { state: 'attached', timeout: 3000 }).then(() => true, () => false), kind + ': no Up next on a visit without a pop-up');
    errors.push(...e.map(x => kind + ': ' + x));
    await ctx.close();
  }));

  // ---- Nothing overlaps or spills: 320, 390 and desktop, both languages ------
  await Promise.all([
    ['320-en', P320, 'en', '2026-11-01', 2], ['390-pt', PHONE, 'pt-BR', '2026-11-01', 2], ['desk-en', DESK, 'en', '2026-11-01', 1],
    ['desk-pt-anim', DESK, 'pt-BR', '2027-01-10', 1], ['320-pt-anim', P320, 'pt-BR', '2027-01-10', 1], ['390-picked', PHONE, 'en', '2027-02-01', 2],
  ].map(async ([label, opts, lang, date, rows]) => {
    const { ctx, page, errors: e } = await ctxPage(browser, opts, date);
    await seed(page, storage({ lang, seen: ['what-if'], extra: { 'mcu.promoted.v1': '["before-doomsday@theaters"]' } }));
    await page.goto(URL); await settle(page);
    const p = await promoState(page);
    expect(!!p, `${label}: no promotion`);
    if (p) {
      const o = await layout(page);
      out['layout_' + label] = o;
      expect(!o.bad.length, `${label}: ${o.bad.join(', ')}`);
      expect(o.rows === rows, `${label}: the stops take ${o.rows} rows, expected ${rows}`);
      expect(!o.wide, `${label}: the page scrolls sideways`);
      if (lang === 'pt-BR') expect(/^(Começar o guia|Continuar)$/.test(p.go), `${label}: button reads "${p.go}"`);
    }
    errors.push(...e.map(x => label + ': ' + x));
    await ctx.close();
  }));

  // ---- A finished guide is never offered (Notion V4 Tasks, "Don't promote a
  // guide that the user has already finished") ---------------------------------
  const guideName = (page, id) => page.evaluate((g) => window.MCU_GUIDE.name(window.MCU_GUIDE.get(g)), id);
  const markSeen = (page, ids) => page.evaluate((list) => list.forEach(id => window.MCU_COLLECTION.setStatus(id, 'seen')), ids);
  const QUIET = { 'mcu.celebrations.v1': 'off' };
  // Seen titles arriving after ready but before the pick (a session restoring,
  // a sync landing): the pick reads them when it fires, not when it started.
  {
    const { ctx, page, errors: e } = await ctxPage(browser, DESK, '2026-11-01');
    await seed(page, storage({ extra: QUIET }));
    await page.goto(URL); await require('./ready').appReady(page, 0);
    await markSeen(page, DOOM_ESS);
    await page.waitForTimeout(2200);
    const p = await promoState(page);
    out.lateArrival = p && p.title;
    expect(p && p.title === 'The Infinity Saga essentials', `titles seen after ready: showed ${p && p.title}, expected the evergreen guide`);
    errors.push(...e);
    await ctx.close();
  }
  // Finished while it is on screen (signing in, a sync): swapped for the next.
  {
    const { ctx, page, errors: e } = await ctxPage(browser, DESK, '2026-11-01');
    await seed(page, storage({ extra: QUIET }));
    await page.goto(URL); await settle(page);
    let p = await promoState(page);
    expect(p && p.guide === 'Catch up before Avengers: Doomsday', `swap: first promoted ${p && p.guide}`);
    await markSeen(page, DOOM_ESS); await page.waitForTimeout(500);
    p = await promoState(page);
    out.swapped = p && p.title;
    expect(p && p.title === 'The Infinity Saga essentials', `finished while shown: now ${p && p.title}, expected the evergreen guide`);
    errors.push(...e);
    await ctx.close();
  }
  // Nothing coming up and the evergreen guide finished: the unfinished guide
  // closest to finished. With the Infinity Saga's essentials seen, several
  // guides have one stop left (The Avengers, Hulk since Guides 4/4): the
  // promoted one has the fewest left of any unfinished guide.
  {
    const INFINITY_ESS = ['iron-man', 'cap-first-avenger', 'avengers', 'cap-winter-soldier', 'gotg', 'aou', 'civil-war', 'doctor-strange', 'thor-ragnarok', 'black-panther', 'infinity-war', 'endgame'];
    const { ctx, page, errors: e } = await ctxPage(browser, DESK, '2027-02-01');
    await seed(page, storage({ seen: INFINITY_ESS }));
    await page.goto(URL); await settle(page);
    const p = await promoState(page);
    const left = await page.evaluate((name) => {
      const G = window.MCU_GUIDE;
      const st = JSON.parse(localStorage.getItem('mcu.collection.v1') || '{"states":{}}').states;
      const statusOf = (id) => st[id] || 'none';
      const open = G.all().filter(g => !g.evergreen && !G.finished(g, statusOf));
      const got = open.find(g => G.name(g) === name);
      return { min: Math.min(...open.map(g => G.remaining(g, statusOf))), got: got ? G.remaining(got, statusOf) : null };
    }, p && p.title);
    out.closest = { guide: p && p.title, ...left };
    expect(p && left.got != null && left.got === left.min, `closest to finished: promoted ${p && p.title} (${left.got} left), the fewest is ${left.min}`);
    expect(p && p.countdown === 'Guide · picked for you', `closest to finished: band reads "${p && p.countdown}"`);
    errors.push(...e);
    await ctx.close();
  }
  // Every guide finished: no pop-up, and nothing to celebrate over the page.
  await Promise.all(['2026-11-01', '2026-12-20', '2029-01-15'].map(async (date) => {
    const { ctx, page, errors: e } = await ctxPage(browser, DESK, date);
    await seed(page, storage());
    await page.goto(URL); await require('./ready').appReady(page, 0);
    const all = await page.evaluate(() => [...new Set(window.GUIDES.flatMap(g => g.stops.filter(s => s.weight === 'essential').map(s => s.id)))]);
    await seed(page, storage({ seen: all }));
    await page.goto(URL); await settle(page);
    const p = await promoState(page);
    expect(!p, `every guide finished on ${date}: promoted ${p && p.title}`);
    expect(!(await page.$('.mcu-confetti')), `every guide finished on ${date}: confetti`);
    errors.push(...e);
    await ctx.close();
  }));

  // ---- A link to the Explainers shelf is a shared link -----------------------
  // /guides#explainers keeps a returning visitor on the shelf: no promotion
  // over it, and a guide being followed doesn't reopen in its place (Notion
  // "Guides page: a #explainers link isn't covered by the guide promotion for
  // returning visitors"). The same visits to a plain /guides still get both.
  // Each case has its own context, so the cases of one size run side by side.
  for (const [kind, opts, lang, at] of [['desktop', DESK, 'en', 'guides'], ['phone', PHONE, 'pt-BR', 'pt/guias']]) {
    const cases = [];
    for (const [who, extra] of [['returning', {}], ['following a guide', { 'mcu.guide.v1': 'before-doomsday' }]]) {
      for (const hash of ['#explainers', '']) cases.push((async () => {
        const name = kind + ', ' + who + ', /' + at + hash;
        const { ctx, page, errors: e } = await ctxPage(browser, opts, '2026-11-01');
        await seed(page, storage({ lang, extra }));
        await page.goto(URL + at + '?ref=x' + hash); await settle(page);
        const promo = !!(await promoState(page));
        const opened = await page.evaluate(() => !!document.querySelector('.g-head'));
        if (hash) {
          expect(!promo, name + ': a promotion covers the shelf');
          expect(!opened, name + ': the followed guide opened instead of the shelf');
          const top = await page.evaluate(() => {
            const p = document.querySelector('.g-page'), s = document.querySelector('#explainers');
            return p && s ? Math.round(s.getBoundingClientRect().top - p.getBoundingClientRect().top) / p.clientHeight : null;
          });
          expect(top !== null && top >= 0 && top <= 0.5, name + ': the shelf is not at the top (' + top + ')');
        } else if (extra['mcu.guide.v1']) expect(opened, name + ': the followed guide did not reopen');
        else expect(promo, name + ': no promotion on a plain visit');
        errors.push(...e.map(x => name + ': ' + x));
        await ctx.close();
      })());
    }
    await Promise.all(cases);
  }

  // ---- An automated browser is not offered a promotion ----------------------
  {
    const ctx = await browser.newContext(DESK);
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date('2026-11-01T12:00:00'));
    await page.route('**/*', route => {
      const u = route.request().url();
      const m = u.match(/^https:\/\/unpkg\.com\/(.+)$/);
      if (m && VENDOR[m[1]]) return route.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.join(V, VENDOR[m[1]])) });
      if (u.startsWith('http://127.0.0.1')) return route.continue();
      return route.abort();
    });
    await seed(page, storage());
    await page.goto(URL); await settle(page);
    expect(!(await promoState(page)), 'an automated browser (navigator.webdriver) was offered a promotion');
    await ctx.close();
  }

  }

  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})();
