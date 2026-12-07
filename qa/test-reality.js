const QA_PORT = +process.env.PORT || 8433; // regress/quick give each check its own port
// The reality tag (Notion "Reality tag: every title names the reality it
// happens in", 2026-11-29).
//   - Data: every title has a reality from the fixed list, the ten that are
//     not the Sacred Timeline are the agreed ones, and every crossing names a
//     known reality and kind.
//   - Names: every reality has its name in English and Portuguese.
//   - Details (with Notion "Details panel: a layout and content pass", A):
//     the desktop drawer and the phone sheet, en and pt-BR, show one story
//     line, "Set in 1964 · Earth-828", with the reality where it isn't the
//     Sacred Timeline, and read it aloud as "… · Reality: Earth-828"; no year
//     in the eyebrow, the runtime under the release, the release 6 px under
//     the title, the hourglass on the line's middle.
//   - Page text: every /titles/<id> page and its Portuguese twin carry the line;
//     the Sacred Timeline's adds its Earth number, "Reality: Sacred Timeline
//     (Earth-616)" / "Realidade: Linha do Tempo Sagrada (Terra-616)", and the
//     Details tooltip on a Sacred Timeline title adds it as a second line
//     (Notion "Earth-616", 2026-12-06).
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { loadCatalog } = require('./load-catalog');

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

// The fixed list (RealityId and VisitedRealityId in src/types/catalog.ts).
const HOME = ['616', 'tva', 'whatif', '828', '10005', '86445'];
const VISITED = [...HOME, '838', '96283', '120703', 'void', 'xmen'];
const KINDS = ['branches', 'visits', 'meets'];
// Every title not listed here is on the Sacred Timeline.
const AGREED = {
  'loki-s1': 'tva', 'loki-s2': 'tva', 'fantastic-four': '828', 'deadpool-3': '10005',
  'what-if': 'whatif', 'what-if-s2': 'whatif', 'what-if-s3': 'whatif', 'marvel-zombies': 'whatif',
  'marvel-zombies-winter-soldier': 'whatif', 'marvel-zombies-fist-of-khonshu': 'whatif', 'marvel-zombies-last-guardian': 'whatif',
  'friendly-spidey': '86445', 'friendly-spidey-s2': '86445',
};
const LINE = { en: /^Reality: (.+)$/, 'pt-BR': /^Realidade: (.+)$/ };

function loadLocales() {
  const win = {};
  for (const f of ['en.js', 'pt-BR.js']) new Function('window', fs.readFileSync(path.join(ROOT, 'locales', f), 'utf8'))(win);
  return win.MCU_LOCALES;
}

(async () => {
  const errors = [];
  const R = {};

  // --- Data ---------------------------------------------------------------
  const cat = loadCatalog();
  R.titles = cat.TITLES.length;
  R.byReality = {};
  for (const t of cat.TITLES) {
    if (!HOME.includes(t.reality)) errors.push(`${t.id}: reality "${t.reality}" is not in the list`);
    R.byReality[t.reality] = (R.byReality[t.reality] || 0) + 1;
    const want = AGREED[t.id] || '616';
    if (t.reality !== want) errors.push(`${t.id}: reality ${t.reality}, agreed ${want}`);
    for (const c of t.crossings || []) {
      if (!VISITED.includes(c.reality)) errors.push(`${t.id}: crosses into an unknown reality "${c.reality}"`);
      if (!KINDS.includes(c.kind)) errors.push(`${t.id}: crossing kind "${c.kind}"`);
      if (c.reality === t.reality && c.kind !== 'branches' && c.kind !== 'visits') errors.push(`${t.id}: "meets" its own reality`);
    }
  }
  R.crossings = cat.TITLES.filter(t => t.crossings).map(t => t.id + ':' + t.crossings.map(c => c.kind + '>' + c.reality).join(','));
  for (const id of ['multiverse-madness', 'no-way-home', 'deadpool-3', 'loki-s1']) {
    if (!(cat.TITLES.find(t => t.id === id) || {}).crossings) errors.push(`${id} lists no crossings`);
  }

  // --- Names --------------------------------------------------------------
  const loc = loadLocales();
  for (const lang of ['en', 'pt-BR']) {
    const s = loc[lang].strings;
    if (!s['reality.line'] || !/\{reality\}/.test(s['reality.line'])) errors.push(`${lang}: reality.line is missing or has no {reality}`);
    for (const id of HOME) if (!s['reality.' + id]) errors.push(`${lang}: no name for reality ${id}`);
  }

  // --- Page text ----------------------------------------------------------
  // The build writes one page per title in each language (og/title/<id>.html,
  // og/pt/title/<slug>.html); a source tree that was never built has none.
  const OG = path.join(SITE, 'og');
  if (!fs.existsSync(path.join(OG, 'title'))) {
    errors.push('no built title pages under ' + OG + ' (run `npm run build` first, or set SITE)');
  } else {
    const PT_SLUGS = JSON.parse(/= (\{[\s\S]*\});/.exec(fs.readFileSync(path.join(ROOT, 'src/share-card/pt-slugs.ts'), 'utf8'))[1]);
    const pageText = (file) => {
      if (!fs.existsSync(file)) return null;
      const m = fs.readFileSync(file, 'utf8').match(/<article id="mcu-page-text"[^>]*>([\s\S]*?)<\/article>/);
      return m ? m[1] : null;
    };
    const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
    R.pages = 0;
    for (const t of cat.TITLES) {
      for (const lang of ['en', 'pt-BR']) {
        const file = lang === 'en' ? path.join(OG, 'title', t.id + '.html') : path.join(OG, 'pt', 'title', PT_SLUGS.title[t.id] + '.html');
        const text = pageText(file);
        if (text == null) { errors.push(`${lang} page for ${t.id}: no page text`); continue; }
        const st = loc[lang].strings;
        const name = st['reality.' + t.reality] + (t.reality === '616' ? ` (${st['lanes.sub.616']})` : '');
        const want = st['reality.line'].replace('{reality}', name);
        const lines = [...text.matchAll(/<p>([^<]*)<\/p>/g)].map(m => unesc(m[1]));
        // Every page carries its reality line, the Sacred Timeline's with its
        // Earth number.
        if (!lines.includes(want)) errors.push(`${lang} page for ${t.id}: no "${want}"`);
        else R.pages += 1;
        if (t.reality === '616') {
          R.pages616 = R.pages616 || {};
          if (!R.pages616[lang]) R.pages616[lang] = want;
          if (!/\((Earth|Terra)-616\)$/.test(want)) errors.push(`${lang} page for ${t.id}: "${want}" has no Earth-616`);
        }
      }
    }
  }

  // --- Details ------------------------------------------------------------
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  // The details hero after the details pass (Notion "Details panel: a layout
  // and content pass", direction A, 2026-11-29): one story line, "Set in 2023
  // · What If…?", the reality shown where it isn't the Sacred Timeline and
  // always read aloud; no year in the eyebrow; the runtime under the release.
  R.details = [];
  const S = (lang, k) => loc[lang].strings[k];
  const setIn = (lang, story) => S(lang, 'story.setIn').replace('{story}', story);
  const realityLine = (lang, id) => S(lang, 'reality.line').replace('{reality}', S(lang, 'reality.' + id));
  const EXPECT = {
    'iron-man': (l) => ({ shown: setIn(l, '2008'), spoken: setIn(l, '2008') + ' · ' + realityLine(l, '616') }),
    'fantastic-four': (l) => ({ shown: setIn(l, '1964') + ' · ' + S(l, 'reality.828'), spoken: setIn(l, '1964') + ' · ' + realityLine(l, '828') }),
    'loki-s1': (l) => ({ shown: S(l, 'reality.tva'), spoken: realityLine(l, 'tva') }),
    'friendly-spidey': (l) => ({ shown: setIn(l, 'c. 2016') + ' · ' + S(l, 'reality.86445'), spoken: setIn(l, 'c. 2016') + ' · ' + realityLine(l, '86445') }),
    'endgame': (l) => ({ shown: setIn(l, '2018–2023') + ' · ' + (l === 'en' ? 'Opens in 2018, then jumps five years' : loc[l].storyNotes.endgame), spoken: null }),
  };
  for (const [device, opts] of [['desktop', DESKTOP], ['phone', MOBILE]]) {
    for (const lang of ['en', 'pt-BR']) {
      const { ctx, page, errors: pageErrors } = await ctxPage(browser, opts,
        `localStorage.setItem('mcu.welcome.v1','test'); localStorage.setItem('mcu.lang.v1','${lang}');`);
      for (const id of Object.keys(EXPECT)) {
        await page.goto(URL + '?title=' + id);
        await settle(page);
        const got = await page.evaluate(() => {
          const root = document.querySelector('.drawer.open') || document.querySelector('.m-sheet');
          if (!root) return { error: 'no details open' };
          const ht = root.querySelector('.td-hero-text');
          const el = ht.querySelector('.story-year');
          if (!el) return { error: 'no story line' };
          const shownEl = el.querySelector('span[aria-hidden="true"]');
          const svg = el.querySelector('svg');
          const mid = (r) => r.top + r.height / 2;
          const kids = [...ht.children].map(e => e.classList[0]);
          const title = ht.querySelector('.td-title').getBoundingClientRect();
          const rel = ht.querySelector('.release-line').getBoundingClientRect();
          return {
            spoken: (el.querySelector('.sr-only') || {}).textContent, tooltip: el.title, shown: shownEl && shownEl.textContent,
            realityShown: [...el.querySelectorAll('.td-reality')].map(e => e.textContent.replace(/^ · /, '')).join('|'),
            eyebrow: ht.querySelector('.td-eyebrow').textContent, order: kids.join(','),
            gap: Math.round(rel.top - title.bottom),
            // The shown text is a flex item (one box over every line), so measure
            // the first line of its first inline span.
            iconOff: svg && shownEl && shownEl.firstElementChild ? Math.abs(mid(svg.getBoundingClientRect()) - mid(shownEl.firstElementChild.getClientRects()[0])) : null,
            inside: el.getBoundingClientRect().right <= ht.getBoundingClientRect().right + 1,
            oldLine: !!root.querySelector('.td-reality-name'),
            // The reality in its own color with its dot, as the Reality tag
            // draws it elsewhere (Notion "Details: the story line names the
            // reality in its color", 2026-12-02), not in the line's gray.
            dot: !!el.querySelector('.reality-dot'),
            colored: (() => { const r = el.querySelector('.td-reality'); return r ? getComputedStyle(r).color !== getComputedStyle(el).color : null; })(),
          };
        });
        const where = `${device} ${lang} ${id}`;
        R.details.push(where + ': ' + (got.error || `${got.shown} (${got.spoken})`));
        if (got.error) { errors.push(where + ': ' + got.error); continue; }
        const want = EXPECT[id](lang);
        if (got.shown !== want.shown) errors.push(`${where}: shows "${got.shown}", expected "${want.shown}"`);
        if (want.spoken && got.spoken !== want.spoken) errors.push(`${where}: read aloud as "${got.spoken}", expected "${want.spoken}"`);
        // The tooltip says what is read aloud; on the Sacred Timeline it adds
        // the Earth number as a second line (Notion "Earth-616").
        const home616 = (AGREED[id] || '616') === '616';
        const wantTip = home616 ? got.spoken + '\n' + S(lang, 'lanes.sub.616') : got.spoken;
        if (got.tooltip !== wantTip) errors.push(`${where}: the tooltip is ${JSON.stringify(got.tooltip)}, expected ${JSON.stringify(wantTip)}`);
        if (home616 && !/\n(Earth|Terra)-616$/.test(got.tooltip || '')) errors.push(`${where}: the tooltip has no Earth-616 line`);
        if (!home616 && /616/.test(got.tooltip || '')) errors.push(`${where}: the tooltip names Earth-616 outside the Sacred Timeline`);
        if (!LINE[lang].test((got.spoken || '').split(' · ').pop())) errors.push(`${where}: the reality is not read aloud in ${lang}`);
        const home = AGREED[id] || '616';
        if (home === '616' && got.realityShown) errors.push(`${where}: shows the Sacred Timeline ("${got.realityShown}")`);
        if (home !== '616' && got.realityShown !== S(lang, 'reality.' + home)) errors.push(`${where}: the reality shown is "${got.realityShown}"`);
        if (home !== '616' && (!got.dot || !got.colored)) errors.push(`${where}: the reality shows with its dot, in its color: ` + JSON.stringify({ dot: got.dot, colored: got.colored }));
        if (home === '616' && got.dot) errors.push(`${where}: a Sacred Timeline title shows a reality dot`);
        if (/\b(19|20)\d\d\b/.test(got.eyebrow)) errors.push(`${where}: the eyebrow still has the year ("${got.eyebrow}")`);
        if (!/^td-eyebrow,td-title,release-line,td-runtime(,td-edition)*,story-year(,td-crossing)?$/.test(got.order)) errors.push(`${where}: hero order ${got.order}`);
        if (got.gap < 4 || got.gap > 8) errors.push(`${where}: ${got.gap} px from the title to the release line (about 6 expected)`);
        if (got.iconOff == null || got.iconOff > 1.5) errors.push(`${where}: the hourglass is ${got.iconOff} px off the line's middle`);
        if (!got.inside) errors.push(where + ': the story line runs past the details');
        if (got.oldLine) errors.push(where + ': the separate reality line is back');
      }
      errors.push(...pageErrors.map(e => `${device} ${lang}: ${e}`));
      await ctx.close();
    }
  }

  // --- Reality marks across the app (Notion "Reality marks across the app",
  // Realities Round 6): the mark is the dot and the name, only outside the
  // Sacred Timeline, and it takes the place of a story that is the reality.
  R.marks = {};
  for (const lang of ['en', 'pt-BR']) {
    const name = (id) => S(lang, 'reality.' + id);
    // The Titles list, desktop.
    {
      const { ctx, page, errors: pageErrors } = await ctxPage(browser, DESKTOP,
        `localStorage.setItem('mcu.welcome.v1','test'); localStorage.setItem('mcu.lang.v1','${lang}');`);
      await page.goto(URL + '?view=list'); await settle(page);
      const rows = await page.evaluate(() => Object.fromEntries(['iron-man', 'loki-s1', 'what-if', 'deadpool-3', 'fantastic-four'].map(id => {
        const r = document.querySelector(`.dl-row[data-row-id="${id}"] .dl-meta`);
        const tag = r && r.querySelector('.reality-tag');
        return [id, r ? { text: r.querySelector('.truncate').textContent, tag: tag && tag.querySelector('.reality-name').textContent, spoken: tag && tag.querySelector('.sr-only').textContent, color: tag && getComputedStyle(tag).color, meta: getComputedStyle(r).color } : null];
      })));
      R.marks[lang + ' list'] = rows;
      for (const [id, r] of Object.entries(rows)) {
        const where = `${lang} Titles list ${id}`;
        if (!r) { errors.push(where + ': no row'); continue; }
        const home = AGREED[id] || '616';
        if (home === '616') { if (r.tag) errors.push(`${where}: names the Sacred Timeline ("${r.tag}")`); continue; }
        if (r.tag !== name(home)) errors.push(`${where}: the mark reads "${r.tag}", expected "${name(home)}"`);
        if (r.spoken !== realityLine(lang, home)) errors.push(`${where}: read aloud as "${r.spoken}"`);
        if (r.text.includes(name(home)) || /·\s*$/.test(r.text)) errors.push(`${where}: "${r.text}" repeats the reality or ends in "·"`);
        if (r.color === r.meta) errors.push(`${where}: the mark is not in the reality's color`);
      }
      // Search: the three Peter Parkers, each with its performer and reality.
      const box = page.locator('input[role="combobox"]').first();
      await box.click(); await box.fill('peter'); await page.waitForTimeout(400);
      const opts = await page.evaluate(() => [...document.querySelectorAll('.ss-item[data-kind="character"]')].map(o => ({
        label: o.querySelector('.ss-main').textContent, sub: o.querySelector('.ss-sub').innerText.replace(/\s+/g, ' '),
        reality: (o.querySelector('.reality-tag') || { dataset: {} }).dataset.reality || null, n: (o.querySelector('.ss-count') || {}).textContent,
      })));
      R.marks[lang + ' search'] = opts;
      const peters = opts.filter(o => o.label === 'Peter Parker');
      const want = { 'Tom Holland': '616', 'Tobey Maguire': '96283', 'Andrew Garfield': '120703' };
      for (const [actor, id] of Object.entries(want)) {
        const o = peters.find(p => p.sub.startsWith(actor));
        if (!o) errors.push(`${lang} search "peter": no Peter Parker row for ${actor}`);
        else if (o.reality !== id) errors.push(`${lang} search "peter": ${actor}'s row names "${o.reality}", expected ${id}`);
      }
      const holland = peters.find(p => p.sub.startsWith('Tom Holland'));
      const raimi = peters.find(p => p.sub.startsWith('Tobey Maguire'));
      if (holland && raimi && !(parseInt(holland.n, 10) > parseInt(raimi.n, 10))) errors.push(`${lang} search: Holland's row (${holland.n}) should count more titles than Maguire's (${raimi.n})`);
      if (opts.some(o => /\((Raimi|Webb)\)/.test(o.label))) errors.push(`${lang} search: a variant still reads "(Raimi)/(Webb)" in its name`);
      await box.fill('');
      // Guides: a guide card says "crosses N realities" only when it does.
      const cards = await page.evaluate(() => {
        const ids = { multiverse: null, ironman: null };
        const G = window.GUIDES || [];
        const by = (re) => G.find(g => re.test(g.id));
        const info = (g) => { if (!g) return null; const r = [...new Set(window.MCU_GUIDE.stops(g, true).map(s => s.title.reality))]; return { id: g.id, n: r.length }; };
        ids.multiverse = info(by(/multiverse/)); ids.ironman = info(by(/^iron-man$/));
        return ids;
      });
      await page.evaluate((id) => window.MCU_openGuide && window.MCU_openGuide(id), cards.multiverse && cards.multiverse.id);
      await page.waitForTimeout(1500);
      const stops = await page.evaluate(() => [...document.querySelectorAll('.g-stop')].map(s => ({ id: s.dataset.rowId, tag: (s.querySelector('.g-meta .reality-tag') || { dataset: {} }).dataset.reality || null, why: !!s.querySelector('.g-why') })));
      R.marks[lang + ' guide stops'] = stops;
      for (const s of stops) {
        const home = AGREED[s.id] || '616';
        if ((home === '616' ? null : home) !== s.tag) errors.push(`${lang} guide stop ${s.id}: mark "${s.tag}", expected "${home === '616' ? 'none' : home}"`);
      }
      if (!stops.length) errors.push(`${lang}: the Multiverse Saga guide showed no stops`);
      errors.push(...pageErrors.map(e => `desktop ${lang} marks: ${e}`));
      await ctx.close();
      // The guide cards, on the Guides page.
      const g = await ctxPage(browser, DESKTOP, `localStorage.setItem('mcu.welcome.v1','test'); localStorage.setItem('mcu.lang.v1','${lang}');`);
      await g.page.goto(URL + '?view=guides'); await settle(g.page);
      const gcards = await g.page.evaluate(() => [...document.querySelectorAll('.g-gcard')].map(c => ({ name: c.querySelector('.g-card-open').textContent, realities: (c.querySelector('.g-card-realities .truncate') || {}).textContent || null, dots: c.querySelectorAll('.g-card-realities [aria-hidden] > span').length })));
      R.marks[lang + ' guide cards'] = gcards.filter(c => c.realities);
      if (!gcards.length) errors.push(`${lang}: no guide cards on the Guides page`);
      const crossing = gcards.filter(c => c.realities);
      if (!crossing.length) errors.push(`${lang}: no guide card says it crosses realities`);
      for (const c of crossing) {
        const n = parseInt(c.realities.replace(/\D+/g, ' ').trim(), 10);
        if (!(n > 1) || c.dots !== n) errors.push(`${lang} guide card "${c.name}": "${c.realities}" with ${c.dots} dots`);
      }
      errors.push(...g.errors.map(e => `guides ${lang}: ${e}`));
      await g.ctx.close();
    }
    // Phone rows.
    {
      const { ctx, page, errors: pageErrors } = await ctxPage(browser, MOBILE,
        `localStorage.setItem('mcu.welcome.v1','test'); localStorage.setItem('mcu.lang.v1','${lang}');`);
      await page.goto(URL + '?view=list'); await settle(page);
      const rows = await page.evaluate(() => Object.fromEntries(['iron-man', 'loki-s1', 'deadpool-3'].map(id => {
        const r = document.querySelector(`.m-lrow[data-row-id="${id}"] .m-lmeta`);
        return [id, r ? (r.querySelector('.reality-tag') || { dataset: {} }).dataset.reality || null : 'no row'];
      })));
      R.marks[lang + ' phone rows'] = rows;
      for (const [id, tag] of Object.entries(rows)) {
        const home = AGREED[id] || '616';
        if (tag === 'no row') errors.push(`${lang} phone row ${id}: not found`);
        else if ((home === '616' ? null : home) !== tag) errors.push(`${lang} phone row ${id}: mark "${tag}"`);
      }
      errors.push(...pageErrors.map(e => `phone ${lang} marks: ${e}`));
      await ctx.close();
    }
  }
  await browser.close();
  server.close();

  // The runner reads "errors": an empty list passes.
  console.log(JSON.stringify({ errors, ...R }, null, 1));
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
