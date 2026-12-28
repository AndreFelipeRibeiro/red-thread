// The Multiverse explainer and the Guides page with explainers (Notion "A
// multiverse explainer guide", V6 Batch 16; App Screens "Explainer",
// "Guides · with Explainers" and "Collections"):
// - the Guides page shows the Explainers shelf with its tile, and no
//   Explainer promo while it is switched off; switched on, the promo takes
//   the hero's place and opens the explainer;
// - the tile opens the explainer at /guides/multiverse-explained, its own tab
//   title, and Back (the page's link and the browser's) returns to Guides;
//   after a second explainer, Back returns to the first and "‹ Guides" still
//   lands on Guides;
// - the Earth index: six Earths whose counts are the catalog's (each Earth's
//   titles), a click scrolling to that Earth's entry;
// - five chapters, the era spine with its branches, the saga names not
//   running into each other at 1024px and the spine never scrolling up and
//   down (nor sideways at 1024px, Portuguese too), the outside-the-MCU rows (🚧 33,
//   Round 5) for the three studio lines it names (Fox's X-Men 13, Sony's
//   Spider-Man 5, Spider-Verse 2; not the "other" films, which would point
//   at Deadpool & Wolverine's cameos), closed with their strips, one opening
//   at a time, and the complete guide banner after them, whose button opens
//   the complete guide; the Earth-10005 entry's line naming the
//   Fox films, every character link with its portrait and the catalog's count;
// - a character link pins that character; a poster opens its title;
// - phones from 320px, in Portuguese at Large too: nothing past an edge, the
//   spine drawn down the page, the map button full width.
// Every Spider-Man in the MCU (Notion "In depth: Every Spider-Man in the
// MCU", V6 Batch 18; board "✅ Every Spider-Man · approved"):
// - the hero index is Peter's titles grouped by Earth, the catalog's, in one
//   row on desktop: 88px posters at 1440, smaller at 900 and still one row;
//   on phones a strip that scrolls sideways, nothing else past an edge;
// - the Earth entries count only Peter's titles; no spine, Sony's three
//   studio lines as rows (5, 6 and 2 films);
// - "Follow Peter's steps" pins him in Connections; phones inset the running
//   text 24px on the right; Portuguese at /pt/guias/todos-os-homens-aranha;
// - each explainer shows the others under "More explainers", as Explainer
//   cards.
// Every Loki in the MCU (Notion "In depth: Every Loki in the MCU", V7 Batch 4;
// board Round 4, approved 2026-12-20):
// - eleven Lokis in the who's who and eleven profiles in Rewatching, two of
//   each in First watch, with held rows naming the count; with Loki season 1
//   Seen only the three from What If…? stay out;
// - a card in the who's who goes to its profile; three clips, loading only
//   once they're on screen, none of them in First watch; the still picture;
// - the index's twelve titles in three groups, plain labels where the page has
//   no entry for the Earth; nothing past an edge from 320px, in Portuguese at
//   Large too.
// Every explainer: the day it came out under the kicker and on its tile and
// cards, and the hero's buttons after its films and shows.
// The complete guide to every Marvel film and series (Notion "The Complete
// Guide: build", V6 Batch 21; board "✅ The Complete Guide", 1130:37112):
// - the hero's skyline holds every catalog title above the line and every
//   outside work below it, the Skip button goes to Beyond the MCU;
// - seven era rows counting the catalog; the lanes, one per studio line with
//   the MCU on top, the crossings in Rewatching only; a line's name opens its
//   row in "All 78, line by line" (live action, then animated: 12 lines, 78
//   works); no complete guide banner on its own page, The Multiverse,
//   explained's banner at its end; More explainers: Every Spider-Man and
//   Every Earth, coming soon;
// - in First watch, chapter 3 is its summary with "Show this chapter", which
//   opens it; phones: the skyline scrolls sideways, opening on the newest
//   years, and nothing else is past an edge.
// Links down the page, in every explainer (Notion "Explainers: clicking a
// chapter in the contents list pushes the toolbar off the screen"): the
// contents list, the Earth index, the spine's Earths, the who's who, Skip and
// the skyline's lanes scroll the page alone. The app's frame, and the toolbar
// with it, stays where it was, and a chapter lands at the top of the page.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8247; // regress/quick give each check its own port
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
  const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const BASE = `http://127.0.0.1:${QA_PORT}/`;
const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const ID = 'multiverse-explained';
const SPIDER = 'every-spider-man';
const GUIDE = 'every-marvel-film-and-series';
const LOKI = 'every-loki';

async function open(browser, opts, { lang = 'en', size = null, mode = null, seen = null, url }) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript("if (!sessionStorage.getItem('qa-seeded')) { sessionStorage.setItem('qa-seeded', '1');"
    + "localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.signInNudge.v1','2');"
    + "localStorage.setItem('mcu.lang.v1'," + JSON.stringify(lang) + ");"
    + (size ? "localStorage.setItem('mcu.textSize.v1'," + JSON.stringify(size) + ");" : '')
    + (mode ? "localStorage.setItem('mcu.spoilers.v1'," + JSON.stringify(mode) + ");" : '')
    + (seen ? "localStorage.setItem('mcu.collection.v1'," + JSON.stringify(JSON.stringify({ version: 1, states: Object.fromEntries(seen.map(id => [id, 'seen'])) })) + ");" : '')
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

// What the explainer page shows, against the catalog.
const READ = () => {
  const ex = (window.MCU_EXPLAINERS || []).find(e => e.id === 'multiverse-explained');
  const page = document.querySelector('.ex-page');
  if (!ex || !page) return { page: !!page, data: !!ex };
  const earthOf = (t) => t.reality || '616';
  // Arrays, in the index's order (an object would sort the numbered Earths first).
  const earths = ex.index.map(it => it.earth);
  const counts = earths.map(e => window.TITLES.filter(t => earthOf(t) === e).length);
  const lastNum = (el) => { const n = [...el.querySelectorAll('.tabular-nums')].pop(); return n ? parseInt(n.textContent, 10) : NaN; };
  const chars = [...page.querySelectorAll('.ex-char')].map(b => {
    const id = b.dataset.char;
    // The portrait itself loads from TMDB, which the checks don't reach: it
    // falls back to initials here, so only its frame and ring are checked.
    return { id, face: !!b.querySelector('[style*="background"]'),
      count: lastNum(b), titles: window.TITLES.filter(t => t.cast.includes(id)).length };
  });
  const sagas = [...page.querySelectorAll('.ex-saga')].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect());
  const overlap = sagas.some((a, i) => sagas.some((b, j) => j > i && a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5));
  return {
    page: true, data: true,
    h1: page.querySelector('#ex-title').textContent,
    title: document.title,
    path: location.pathname,
    index: [...page.querySelectorAll('.ex-index-item')].length,
    indexTitle: page.querySelector('#ex-index-title').textContent,
    earths, counts, total: counts.reduce((a, b) => a + b, 0),
    indexCounts: [...page.querySelectorAll('.ex-index-item')].map(lastNum),
    entries: [...page.querySelectorAll('[id^="ex-earth-"]')].map(e => e.id.slice('ex-earth-'.length)),
    chapters: page.querySelectorAll('.ex-chapter').length,
    spine: !!page.querySelector('figure'),
    // Chapter 4's rows, all closed: each line's strip of up to six posters.
    outside: [...page.querySelectorAll('.ex-outside-line img')].map(i => i.getAttribute('src') || ''),
    lines: [...page.querySelectorAll('.ex-outside-line')].map(l => l.dataset.line + ':' + l.dataset.count).join(),
    banner: !!page.querySelector('.ex-guide-banner'),
    films10005: !!page.querySelector('#ex-earth-10005 .ex-entry-films'),
    oldTitle: [...page.querySelectorAll('.ex-chapter h2')].some(h => /What counts|O que conta/.test(h.textContent)),
    chars, sagaOverlap: overlap,
    more: !!page.querySelector('.ex-more'),
    mapWidth: Math.round(page.querySelector('.ex-map').getBoundingClientRect().width),
    pageWidth: Math.round(page.querySelector('.ex-hero').getBoundingClientRect().width),
    // The page clips sideways (overflow-x hidden), so what counts is the
    // document scrolling, and any visible element crossing the edge.
    hScroll: document.documentElement.scrollWidth > innerWidth || getComputedStyle(page).overflowX !== 'hidden',
    past: [...page.querySelectorAll('.ex-article *, .ex-hero *, .ex-index *')].filter(e => e.getClientRects().length && !e.closest('figure'))
      .filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.right > innerWidth + 0.5 || b.left < -0.5); }).length,
  };
};

// What Every Spider-Man shows, against the catalog: Peter's titles by Earth.
const READ_SPIDER = () => {
  const ex = (window.MCU_EXPLAINERS || []).find(e => e.id === 'every-spider-man');
  const page = document.querySelector('.ex-page');
  if (!ex || !page) return { page: !!page, data: !!ex };
  const char = ex.subject && ex.subject.char;
  const earthOf = (t) => t.reality || '616';
  const want = ex.index.map(it => window.TITLES.filter(t => earthOf(t) === it.earth && t.cast.includes(char)).map(t => t.id));
  const groups = [...page.querySelectorAll('.ex-index-group')];
  const shown = groups.map(g => [...g.querySelectorAll('.ex-poster')].map(b => b.getAttribute('title')));
  const names = want.map(ids => ids.map(id => window.MCU_I18N.titleName(window.TITLES.find(t => t.id === id))));
  const num = (el) => { const n = el && [...el.querySelectorAll('.tabular-nums')].pop(); return n ? parseInt(n.textContent, 10) : NaN; };
  const ul = page.querySelector('.ex-index ul');
  const poster = page.querySelector('.ex-index-group .ex-poster');
  const p = page.querySelector('.ex-chapter p.text-read');
  return {
    page: true, data: true,
    h1: page.querySelector('#ex-title').textContent, path: location.pathname,
    indexTitle: page.querySelector('#ex-index-title').textContent,
    want: names, shown, total: want.flat().length,
    groupCounts: groups.map(g => num(g.querySelector('.ex-index-item'))), wantCounts: want.map(w => w.length),
    entryCounts: [...page.querySelectorAll('.ex-entry')].map(e => num(e.querySelector('span:not([aria-hidden="true"])'))), // past the portrait
    posterW: poster ? Math.round(poster.getBoundingClientRect().width * 10) / 10 : 0,
    rowFits: ul.scrollWidth <= ul.clientWidth + 0.5, stripRight: Math.round(ul.getBoundingClientRect().right),
    spine: !!page.querySelector('figure'), chapters: page.querySelectorAll('.ex-chapter').length,
    outside: page.querySelectorAll('.ex-outside-line img').length,
    lines: [...page.querySelectorAll('.ex-outside-line')].map(l => l.dataset.line + ':' + l.dataset.count).join(),
    follow: (page.querySelector('.ex-follow') || {}).textContent || '', map: !!page.querySelector('.ex-map'),
    more: [...page.querySelectorAll('.ex-more .ex-card-open')].map(b => b.textContent),
    textInset: p ? parseFloat(getComputedStyle(p).paddingRight) : 0,
    // The who's who and the portraits (✅ 35 · Spider-Man actor photos).
    who: [...page.querySelectorAll('.ex-who-card')].map(c => c.dataset.earth).join(), held: !!page.querySelector('.ex-who-held'),
    whoLoaded: [...page.querySelectorAll('.ex-who-card img')].every(i => /\/portraits\/|\/assets\/card-/.test(i.src)),
    entryFaces: [...page.querySelectorAll('.ex-entry-who img')].map(i => i.src.split('/').pop()),
    glimpseFaces: page.querySelectorAll('.ex-glimpse-who img').length,
    peterPill: ((page.querySelector('.ex-char[data-char="peter"] img') || {}).src || '').includes('circle-peter'),
    hScroll: document.documentElement.scrollWidth > innerWidth,
    // The strips run past the right edge on purpose, clipped by their own scroll.
    past: [...page.querySelectorAll('.ex-article *, .ex-hero *')].filter(e => e.getClientRects().length && !e.closest('.ex-index ul') && !e.closest('.ex-who ul'))
      .filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.right > innerWidth + 0.5 || b.left < -0.5); }).length,
  };
};

// What Every Loki shows: who's on the page, what's held back, its index.
const READ_LOKI = () => {
  const page = document.querySelector('.ex-page');
  if (!page) return { page: false };
  const all = (sel) => [...page.querySelectorAll(sel)];
  const ul = page.querySelector('.ex-index ul');
  const after = (a, b) => !!(a && b && a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  return {
    page: true, h1: page.querySelector('#ex-title').textContent, path: location.pathname,
    published: (page.querySelector('.ex-published') || {}).textContent, day: (page.querySelector('.ex-published time') || {}).dateTime,
    who: all('.ex-who-card').map(c => c.dataset.person), whoHeld: (page.querySelector('.ex-who-held') || {}).textContent || '',
    people: all('.ex-profile').map(c => c.dataset.person),
    noText: all('.ex-profile').filter(c => !c.querySelector('p.text-read').textContent || !c.querySelectorAll('.ex-fact').length).length,
    heldRows: all('.ex-held').map(h => h.textContent),
    clips: all('.ex-clip').map(c => c.dataset.clip), stills: all('.ex-still').length,
    chapters: all('.ex-chapter').length, index: all('.ex-index-group').map(g => g.querySelectorAll('.ex-poster').length).join(),
    counts: all('.ex-index-group .tabular-nums').map(n => n.textContent), links: all('button.ex-index-item').length,
    actionsAfterIndex: after(page.querySelector('.ex-index'), page.querySelector('.ex-actions')),
    broken: all('.ex-profile img, .ex-who-card img, .ex-still img').filter(i => !/\/assets\/loki-|\/portraits\/loki-/.test(i.src)).length,
    hScroll: document.documentElement.scrollWidth > innerWidth, stripRight: Math.round(ul.getBoundingClientRect().right),
    past: all('.ex-article *, .ex-hero *').filter(e => e.getClientRects().length && !e.closest('.ex-index ul') && !e.closest('.ex-who ul'))
      .filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.right > innerWidth + 0.5 || b.left < -0.5); }).length,
  };
};

// First watch and Rewatching (Notion "Spoilers: a first-watch mode…";
// explainers-data.ts): every chapter, the hero's intro, dek and promo, and
// every stop say which titles they spoil, each a catalog title. Where the list
// isn't empty there is a First watch text in both languages that differs from
// the full one: a chapter's summaryFirst (and titleFirst, if present), the
// hero field's …First, a stop's whyFirst. Where it's empty there is none.
// Every chapter is tagged now, the outside-the-MCU ones included: a chapter
// with no spoils list fails (it used to be listed in `untagged`).
const SPOILERS = () => {
  const errs = [], untagged = [], notice = {};
  const ids = new Set(window.TITLES.map(t => t.id));
  const langs = ['en', 'pt-BR'];
  const two = (where, full, first, spoils, what) => {
    if (!Array.isArray(spoils)) return errs.push(`${where}: no spoils list for its ${what} ([] if it gives nothing away)`);
    spoils.forEach(id => { if (!ids.has(id)) errs.push(`${where}: spoils "${id}", which is not a title`); });
    if (new Set(spoils).size !== spoils.length) errs.push(`${where}: a title is listed twice in spoils`);
    if (!spoils.length) { if (first) errs.push(`${where}: a First watch ${what} but spoils is empty`); return; }
    langs.forEach(l => {
      if (!first || !first[l] || first[l].length < 8) errs.push(`${where}: spoils ${spoils.join(', ')} but has no First watch ${what} in ${l}`);
      else if (full && first[l] === full[l]) errs.push(`${where}: the First watch ${what} in ${l} is the same as the full one`);
    });
  };
  (window.MCU_EXPLAINERS || []).forEach(ex => {
    ['intro', 'dek', 'promo'].forEach(f => two(`${ex.id} ${f}`, ex[f], ex[f + 'First'], ex[f + 'Spoils'], f));
    const all = [...(ex.introSpoils || []), ...(ex.dekSpoils || []), ...(ex.promoSpoils || [])];
    ex.chapters.forEach((c, i) => {
      const where = `${ex.id} chapter ${i + 1} "${c.title.en}"`;
      if (c.spoils === undefined) { untagged.push(where); errs.push(`${where}: no spoils list ([] if it gives nothing away)`); }
      else {
        two(where, null, c.summaryFirst, c.spoils, 'summary');
        if (c.titleFirst) {
          if (!c.spoils || !c.spoils.length) errs.push(`${where}: a First watch heading but spoils is empty`);
          langs.forEach(l => { if (!c.titleFirst[l] || c.titleFirst[l] === c.title[l]) errs.push(`${where}: First watch heading in ${l}`); });
        }
        all.push(...(c.spoils || []));
        // Nothing is folded ("Swap to safe wording", "Write them"): in a
        // chapter that spoils, every block other than its paragraphs (which
        // the summary stands in for) and stops says what it gives away, and
        // has its own First watch version where it gives something away.
        if (c.spoils && c.spoils.length) {
          const inChapter = (w, sp) => (sp || []).forEach(id => { if (!c.spoils.includes(id)) errs.push(`${w}: spoils "${id}", which the chapter's list doesn't name`); });
          const item = (w, it) => {
            // An item can give itself away in its blurb, heading or character
            // chips (Earth-TVA: only He Who Remains), so any First watch field
            // counts; a blurbFirst still has to differ from the blurb.
            const some = Array.isArray(it.spoils) && it.spoils.length;
            if (some && !it.blurbFirst && (it.nameFirst || it.charsFirst)) {
              it.spoils.forEach(id => { if (!ids.has(id)) errs.push(`${w}: spoils "${id}", which is not a title`); });
              if (new Set(it.spoils).size !== it.spoils.length) errs.push(`${w}: a title is listed twice in spoils`);
            } else two(w, it.blurb, it.blurbFirst, it.spoils, 'blurb');
            inChapter(w, it.spoils);
            if (it.nameFirst && !some) errs.push(`${w}: a First watch name but spoils is empty`);
            if (it.charsFirst) {
              if (!some) errs.push(`${w}: First watch characters but spoils is empty`);
              if (it.charsFirst.some(ch => !(it.chars || []).includes(ch))) errs.push(`${w}: a First watch character that isn't in its full list`);
            }
          };
          c.blocks.forEach((b, j) => {
            const w = `${where} block ${j + 1}`;
            if ('quote' in b) { two(`${w} quote`, b.quote, b.quoteFirst, b.spoils, 'quote'); inChapter(w, b.spoils); }
            // Left out of First watch altogether: it only has to say for which
            // titles, in the chapter's list.
            if ('needs' in b) {
              if (!b.needs || !b.needs.length) errs.push(`${w}: needs nothing`);
              inChapter(w, b.needs);
              if (b.held && (!b.held.name['pt-BR'] || !b.held.note['pt-BR'])) errs.push(`${w}: a held row without its Portuguese`);
            }
            (b.profiles || []).forEach(p => {
              const pw = `${where} profile ${p.id}`;
              // Shown once `needs` are Seen, so its own list may name a later
              // season the chapter doesn't (Frost Giant Loki); it swaps its
              // text and facts itself, and the card names what's left.
              if (p.needs && p.needs.length) {
                p.needs.concat(p.spoils || []).forEach(id => { if (!ids.has(id)) errs.push(`${pw}: "${id}" is not a title`); });
                const late = (p.spoils || []).filter(id => !p.needs.includes(id));
                if (late.length && !p.textFirst) errs.push(`${pw}: spoils ${late.join(', ')} but has no First watch text`);
              } else { inChapter(pw, p.spoils); two(pw, p.text, p.textFirst, p.spoils, 'text'); }
            });
            if ('aside' in b && !b.needs) { two(`${w} aside`, b.aside.body, b.aside.bodyFirst, b.spoils, 'aside'); inChapter(w, b.spoils); }
            (b.entries || []).forEach(it => item(`${where} entry ${it.earth}`, it));
            (b.groups || []).forEach(g => {
              const gw = `${where} group "${g.title.en}"`;
              if (g.spoils && g.spoils.length) { two(gw, g.sub, g.subFirst, g.spoils, 'line'); inChapter(gw, g.spoils); }
              else g.items.forEach(it => item(`${gw} ${it.earth || it.name.en}`, it));
            });
            if ('spine' in b) (ex.spineNotes || []).forEach(n => { two(`${ex.id} spine note ${n.earth}`, n.note, n.noteFirst, n.spoils, 'note'); inChapter(`${ex.id} spine note ${n.earth}`, n.spoils); });
          });
        }
      }
      c.blocks.forEach(b => (b.stops || []).forEach(st => { two(`${where} stop ${st.title}`, st.why, st.whyFirst, st.spoils, 'reason'); all.push(...(st.spoils || [])); }));
    });
    // Every Earth names its own (ex.notice); test-everyearth reads its blocks.
    notice[ex.id] = [...new Set([...(ex.notice || []), ...all])];
    if (!notice[ex.id].length) errs.push(`${ex.id}: spoils nothing at all, so its notice would be empty`);
  });
  return { errs, untagged, notice };
};

(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const errors = [];
  const out = {};
  {
    const { ctx, page, errors: e } = await open(browser, DESK, { url: '?view=guides' });
    const sp = await page.evaluate(SPOILERS);
    errors.push(...sp.errs.map(x => 'first watch: ' + x));
    out.firstWatch = { untagged: sp.untagged, notice: sp.notice };
    errors.push(...e.map(x => 'first watch console: ' + x));
    await ctx.close();
  }
  const check = (r, label, { phone = false } = {}) => {
    if (!r.page) { errors.push(`${label}: the explainer page did not open (${JSON.stringify(r)})`); return; }
    if (r.index !== 6) errors.push(`${label}: the Earth index has ${r.index} Earths, expected 6`);
    if (r.indexCounts.join() !== r.counts.join()) errors.push(`${label}: Earth counts ${r.indexCounts.join()} ≠ the catalog's ${r.counts.join()}`);
    if (!r.indexTitle.includes(String(r.total))) errors.push(`${label}: the index heading "${r.indexTitle}" does not say ${r.total}`);
    if (r.entries.join() !== r.earths.join()) errors.push(`${label}: Earth entries ${r.entries.join()} ≠ the index ${r.earths.join()}`);
    if (r.chapters !== 5) errors.push(`${label}: ${r.chapters} chapters, expected 5`);
    if (!r.spine) errors.push(`${label}: no era spine`);
    if (r.outside.length !== 13 || r.outside.some(s => !/^https:\/\/image\.tmdb\.org\/t\/p\/w\d+\/\w+\.jpg$/.test(s))) errors.push(`${label}: outside-the-MCU strip posters ${JSON.stringify(r.outside)}`);
    if (r.lines !== 'fox-x-men:13,sony-spider-man:5,sony-animation:2') errors.push(`${label}: outside-the-MCU studio lines ${r.lines}`);
    if (!r.banner) errors.push(`${label}: no complete guide banner after the studio lines`);
    if (!r.films10005) errors.push(`${label}: the Earth-10005 entry doesn't name the Fox films`);
    if (r.oldTitle) errors.push(`${label}: a chapter is still called "What counts as the MCU"`);
    const badChars = r.chars.filter(c => c.count !== c.titles || !c.face);
    if (!r.chars.length || badChars.length) errors.push(`${label}: character links ${JSON.stringify(badChars.length ? badChars : r.chars)}`);
    if (!r.more) errors.push(`${label}: no "More explainers" with two explainers`);
    if (phone && (r.hScroll || r.past)) errors.push(`${label}: past an edge (scroll ${r.hScroll}, ${r.past} elements)`);
    if (phone && Math.abs(r.mapWidth - r.pageWidth) > 1) errors.push(`${label}: the map button is ${r.mapWidth}px of ${r.pageWidth}px`);
  };
  try {
    // 1. Desktop: the Guides page, its tile, the explainer, Back.
    {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: '?view=guides' });
      const idx = await page.evaluate(() => ({ tile: document.querySelectorAll('.g-explainers .ex-tile').length, promo: !!document.querySelector('.ex-promo'), hero: !!document.querySelector('.g-hero'),
        switched: window.MCU_EXPLAINER_PROMO && window.MCU_EXPLAINER_PROMO.on }));
      out.index = idx;
      idx.explainers = await page.evaluate(() => (window.MCU_EXPLAINERS || []).length);
      if (idx.tile !== idx.explainers || idx.tile < 2 || idx.promo || !idx.hero || idx.switched !== false) errors.push(`Guides page: ${JSON.stringify(idx)}`);
      await page.locator('.ex-tile-open', { hasText: 'The Multiverse, explained' }).click(); await page.waitForTimeout(700);
      let r = await page.evaluate(READ);
      out.desktop = { ...r, chars: r.chars && r.chars.length, outside: r.outside && r.outside.length };
      check(r, 'desktop');
      // Outside the MCU's rows open one at a time, to their poster grids.
      const rows = () => page.evaluate(() => [...document.querySelectorAll('.ex-outside-line')].map(l => l.dataset.line + ':' + (l.dataset.open ? 'open' : '') + ':' + l.querySelectorAll('.ex-outside').length).join());
      await page.locator('.ex-outside-line[data-line="fox-x-men"] .ex-outside-row').click(); await page.waitForTimeout(250);
      const rowsA = await rows();
      await page.locator('.ex-outside-line[data-line="sony-spider-man"] .ex-outside-row').click(); await page.waitForTimeout(250);
      const rowsB = await rows();
      await page.locator('.ex-outside-line[data-line="sony-spider-man"] .ex-outside-row').click(); await page.waitForTimeout(250);
      const rowsC = await rows();
      if (rowsA !== 'fox-x-men:open:13,sony-spider-man::0,sony-animation::0' || rowsB !== 'fox-x-men::0,sony-spider-man:open:5,sony-animation::0' || rowsC !== 'fox-x-men::0,sony-spider-man::0,sony-animation::0') errors.push(`desktop: outside-the-MCU rows ${rowsA} / ${rowsB} / ${rowsC}`);
      if (r.h1 !== 'The Multiverse, explained' || r.title !== 'The MCU multiverse explained: timelines and Earths' || r.path !== '/guides/' + ID) errors.push(`desktop: ${r.h1} / ${r.title} / ${r.path}`);
      // An Earth in the index scrolls to its entry.
      await page.locator('.ex-index-item').nth(3).click(); await page.waitForTimeout(900);
      const into = await page.evaluate(() => { const b = document.getElementById('ex-earth-828').getBoundingClientRect(); return { top: Math.round(b.top), h: innerHeight }; });
      if (into.top < -2 || into.top > into.h / 2) errors.push(`desktop: Earth-828's entry is at ${into.top}px after its index click`);
      // The page's "‹ Guides" returns to the Guides page; the browser's
      // Forward goes back to the explainer, and Back again leaves it.
      await page.locator('.ex-hero button', { hasText: 'Guides' }).click(); await page.waitForTimeout(600);
      let at = await page.evaluate(() => ({ path: location.pathname, hero: !!document.querySelector('.g-hero') }));
      if (at.path !== '/guides' || !at.hero) errors.push(`desktop "‹ Guides": ${JSON.stringify(at)}`);
      await page.goForward(); await page.waitForTimeout(600);
      at = await page.evaluate(() => ({ path: location.pathname, ex: !!document.querySelector('.ex-page') }));
      if (at.path !== '/guides/' + ID || !at.ex) errors.push(`desktop Forward: ${JSON.stringify(at)}`);
      await page.goBack(); await page.waitForTimeout(600);
      at = await page.evaluate(() => ({ path: location.pathname, ex: !!document.querySelector('.ex-page') }));
      if (at.path !== '/guides' || at.ex) errors.push(`desktop Back: ${JSON.stringify(at)}`);
      // From one explainer to the next (More explainers), the browser's Back
      // steps back one page, and "‹ Guides" always lands on Guides (Notion
      // "Explainers: ‹ Guides goes back to the previous Explainer", Batch 22).
      await page.locator('.ex-tile-open', { hasText: 'The Multiverse, explained' }).click(); await page.waitForTimeout(600);
      await page.locator('.ex-more .ex-card-open', { hasText: 'Every Loki' }).click(); await page.waitForTimeout(600);
      await page.locator('.ex-more .ex-card-open', { hasText: 'Every Spider-Man' }).click(); await page.waitForTimeout(600);
      await page.goBack(); await page.waitForTimeout(600);
      at = await page.evaluate(() => ({ path: location.pathname }));
      if (at.path !== '/guides/' + LOKI) errors.push(`desktop Back after two explainers: ${JSON.stringify(at)}`);
      await page.locator('.ex-hero button', { hasText: 'Guides' }).click(); await page.waitForTimeout(700);
      at = await page.evaluate(() => ({ path: location.pathname, ex: !!document.querySelector('.ex-page'), hero: !!document.querySelector('.g-hero') }));
      out.guidesFromSecond = at;
      if (at.path !== '/guides' || at.ex || !at.hero) errors.push(`desktop "‹ Guides" from a second explainer: ${JSON.stringify(at)}`);
      // The promo, switched on, takes the hero's place and opens the explainer.
      await page.evaluate(() => { window.MCU_EXPLAINER_PROMO.on = true; });
      await page.locator('.g-collections-all').click(); await page.waitForTimeout(400);
      await page.goBack(); await page.waitForTimeout(600);
      const promo = await page.evaluate(() => ({ promo: !!document.querySelector('.ex-promo'), hero: !!document.querySelector('.g-hero') }));
      out.promoOn = promo;
      if (!promo.promo || promo.hero) errors.push(`promo switched on: ${JSON.stringify(promo)}`);
      if (promo.promo) {
        await page.locator('.ex-promo button', { hasText: 'Read the explainer' }).click(); await page.waitForTimeout(600);
        if (!(await page.locator('.ex-page').count())) errors.push('the promo did not open the explainer');
      }
      // The Earths are links (Batch 20): every Earth on the spine, and the
      // first mention of a numbered MCU Earth in reading text.
      const links = await page.evaluate(() => ({
        spine: [...document.querySelectorAll('.ex-spine [data-earth-link]')].map(b => b.dataset.earthLink).join(),
        words: document.querySelectorAll('.ex-earth-word').length,
      }));
      out.earthLinks = links;
      if (links.spine !== '616,tva,whatif,828,10005,86445,838,96283,120703') errors.push(`spine Earth links: ${links.spine}`);
      if (!links.words) errors.push('no Earth links in the reading text');
      // A spine Earth goes down the page to its entry or glimpse, not to the
      // Multiverse (Andre, 2026-12-17).
      const before = await page.evaluate(() => location.pathname);
      await page.locator('.ex-spine [data-earth-link="838"]').click(); await page.waitForTimeout(900);
      const down = await page.evaluate(() => ({ path: location.pathname, hash: location.hash, focus: document.activeElement && document.activeElement.textContent }));
      out.spineDown = down;
      if (down.path !== before || down.hash !== '#ex-glimpse-838' || down.focus !== 'Earth-838') errors.push(`spine Earth-838 went to ${JSON.stringify(down)}`);
      // A poster opens its title; a character link pins its character.
      await page.locator('#ex-earth-tva .ex-poster').first().click(); await page.waitForTimeout(800);
      const drawer = await page.evaluate(() => location.pathname);
      if (!/^\/titles\/loki/.test(drawer)) errors.push(`a TVA poster opened ${drawer}`);
      errors.push(...e.map(x => 'desktop console: ' + x));
      await ctx.close();
    }
    // 2. 1024px: the saga names keep apart.
    {
      const { ctx, page, errors: e } = await open(browser, { viewport: { width: 1024, height: 768 } }, { url: '?guide=' + ID });
      const r = await page.evaluate(READ);
      out.narrow = { sagaOverlap: r.sagaOverlap };
      if (r.sagaOverlap) errors.push('1024px: saga names overlap on the era spine');
      // The spine's frame is no scroll box of its own (Notion "the simplified
      // timeline gets its own small vertical scroll", Batch 22): nothing
      // inside it is taller than it, and at 1024px nothing is wider, in
      // English and Portuguese.
      const box = () => page.evaluate(() => { const w = document.querySelector('.ex-figure'); return w && { oy: getComputedStyle(w).overflowY, sh: w.scrollHeight, ch: w.clientHeight, sw: w.scrollWidth, cw: w.clientWidth }; });
      const boxEn = await box();
      await page.evaluate(() => window.MCU_I18N.setLang('pt-BR')); await page.waitForTimeout(700);
      const boxPt = await box();
      await page.evaluate(() => window.MCU_I18N.setLang('en')); await page.waitForTimeout(400);
      out.spineBox = { en: boxEn, pt: boxPt };
      for (const [l, b] of [['en', boxEn], ['pt', boxPt]]) {
        if (!b || b.oy !== 'hidden' || b.sh > b.ch || b.sw > b.cw) errors.push(`1024px ${l}: the era spine scrolls (${JSON.stringify(b)})`);
      }
      await page.locator('#ex-earth-tva .ex-char').first().click(); await page.waitForTimeout(800);
      const pinned = await page.evaluate(() => location.pathname + location.search);
      if (!/characters\/loki|char=loki/.test(pinned)) errors.push(`a character link went to ${pinned}`);
      errors.push(...e.map(x => '1024 console: ' + x));
      await ctx.close();
    }
    // 3. Phones, English and Portuguese.
    for (const [w, lang, size] of [[320, 'en', null], [390, 'en', null], [430, 'pt-BR', null], [320, 'pt-BR', 'large']]) {
      const label = `phone ${w} ${lang}${size ? ' ' + size : ''}`;
      const { ctx, page, errors: e } = await open(browser, { ...PHONE, viewport: { width: w, height: 844 } }, { lang, size, url: '?guide=' + ID });
      const r = await page.evaluate(READ);
      out[label] = { h1: r.h1, path: r.path, hScroll: r.hScroll, past: r.past, sagaOverlap: r.sagaOverlap };
      check(r, label, { phone: true });
      const h1 = lang === 'pt-BR' ? 'O Multiverso, explicado' : 'The Multiverse, explained';
      if (r.h1 !== h1) errors.push(`${label}: title "${r.h1}"`);
      if (lang === 'pt-BR' && r.path !== '/pt/guias/multiverso-explicado') errors.push(`${label}: address ${r.path}`);
      // The spine runs down the page on a phone: taller than wide.
      const spine = await page.evaluate(() => { const f = document.querySelector('.ex-page figure').getBoundingClientRect(); return { w: Math.round(f.width), h: Math.round(f.height) }; });
      if (spine.h <= spine.w) errors.push(`${label}: the spine is ${spine.w}×${spine.h}, not drawn down the page`);
      errors.push(...e.map(x => label + ' console: ' + x));
      await ctx.close();
    }
    // 4. Every Spider-Man: desktop at 1440 and 900, phones in both languages.
    const checkSpider = (r, label, { phone = false } = {}) => {
      if (!r.page) { errors.push(`${label}: Every Spider-Man did not open (${JSON.stringify(r)})`); return; }
      if (JSON.stringify(r.shown) !== JSON.stringify(r.want)) errors.push(`${label}: index posters ${JSON.stringify(r.shown)} ≠ Peter's titles ${JSON.stringify(r.want)}`);
      if (r.total !== 11) errors.push(`${label}: Peter has ${r.total} titles in the index's Earths, expected 11`);
      if (!r.indexTitle.includes(String(r.total))) errors.push(`${label}: the index heading "${r.indexTitle}" does not say ${r.total}`);
      if (r.groupCounts.join() !== r.wantCounts.join() || r.entryCounts.join() !== r.wantCounts.join()) errors.push(`${label}: counts index ${r.groupCounts.join()}, entries ${r.entryCounts.join()} ≠ Peter's ${r.wantCounts.join()}`);
      if (r.spine || r.chapters !== 5 || r.outside !== 13 || r.lines !== 'sony-spider-man:5,sony-spider-man-universe:7,sony-animation:2') errors.push(`${label}: spine ${r.spine}, ${r.chapters} chapters, ${r.outside} outside posters in ${r.lines}`);
      if (r.map || !/Peter/.test(r.follow)) errors.push(`${label}: hero button "${r.follow}", map ${r.map}`);
      const more = phone && /pt/.test(label) ? 'Um guia completo das Terras da Marvel,Todos os Lokis do MCU' : 'A comprehensive guide to Marvel’s Earths,Every Loki in the MCU';
      if (r.more.join() !== more) errors.push(`${label}: More explainers ${JSON.stringify(r.more)}`);
      if (phone) {
        if (r.rowFits) errors.push(`${label}: the index strip doesn't scroll sideways`);
        if (r.hScroll || r.past) errors.push(`${label}: past an edge (scroll ${r.hScroll}, ${r.past} elements)`);
        if (r.textInset < 24) errors.push(`${label}: chapter text inset ${r.textInset}px on the right, expected 24 or more`);
      } else {
        if (!r.rowFits) errors.push(`${label}: the index row doesn't fit`);
        if (r.textInset) errors.push(`${label}: chapter text inset ${r.textInset}px on desktop`);
      }
    };
    {
      const { ctx, page, errors: e } = await open(browser, DESK, { url: '?view=guides' });
      await page.locator('.ex-tile-open', { hasText: 'Every Spider-Man in the MCU' }).click(); await page.waitForTimeout(700);
      const r = await page.evaluate(READ_SPIDER);
      out.spiderDesktop = { path: r.path, posterW: r.posterW, total: r.total, entryCounts: r.entryCounts };
      checkSpider(r, 'spider desktop');
      if (r.path !== '/guides/' + SPIDER || r.posterW !== 88) errors.push(`spider desktop: ${r.path}, posters ${r.posterW}px (expected 88)`);
      // Sony's Spider-Man Universe mixes films and a series (Spider-Noir), and
      // its "+1" comes before the six thumbnails (🚧 33, Round 5).
      const ssu = await page.evaluate(() => {
        const row = document.querySelector('.ex-outside-line[data-line="sony-spider-man-universe"] .ex-outside-row');
        const strip = row && row.querySelector('[aria-hidden="true"]');
        return { meta: row ? row.innerText.split('\n')[1] : null, first: strip && strip.firstElementChild ? strip.firstElementChild.textContent : null,
          count: (document.getElementById('ex-outside') || {}).textContent };
      });
      out.spiderSony = ssu;
      if (ssu.meta !== '6 films and 1 series · Sony Pictures' || ssu.first !== '+1' || ssu.count !== '3 Sony lines · 14 films and series') errors.push(`spider desktop: Sony's Spider-Man Universe row ${JSON.stringify(ssu)}`);
      // The who's who: with nothing Seen, No Way Home's two Peters stay out and
      // a card says so; Rewatching shows all five. Each Earth entry has its
      // ringed portrait, and Peter's pill the face the app hosts itself.
      const whoFirst = { who: r.who, held: r.held, loaded: r.whoLoaded, faces: r.entryFaces, pill: r.peterPill };
      if (r.who !== '616,whatif,86445' || !r.held || !r.whoLoaded) errors.push(`spider desktop First watch: who's who ${JSON.stringify(whoFirst)}`);
      const faces = ['circle-peter', 'circle-zombie-hunter', 'circle-earth-86445'];
      if (r.entryFaces.length !== 3 || !faces.every((f, i) => r.entryFaces[i].startsWith(f)) || !r.peterPill) errors.push(`spider desktop: portraits ${JSON.stringify(whoFirst)}`);
      // Unanswered, the switch is two buttons; answered, a radio track.
      await page.getByRole('button', { name: 'Rewatching' }).or(page.getByRole('radio', { name: 'Rewatching' })).first().click(); await page.waitForTimeout(600);
      const rw = await page.evaluate(READ_SPIDER);
      out.spiderWho = { first: whoFirst, rewatching: { who: rw.who, held: rw.held, glimpses: rw.glimpseFaces } };
      if (rw.who !== '616,whatif,86445,96283,120703' || rw.held || rw.glimpseFaces !== 2) errors.push(`spider desktop Rewatching: who's who ${JSON.stringify(out.spiderWho.rewatching)}`);
      // A group's name goes to its Earth's entry; a poster opens its title.
      await page.locator('.ex-index-group .ex-index-item').nth(2).click(); await page.waitForTimeout(900);
      const into = await page.evaluate(() => Math.round(document.getElementById('ex-earth-86445').getBoundingClientRect().top));
      if (into < -2 || into > 450) errors.push(`spider desktop: Earth-86445's entry is at ${into}px after its index click`);
      await page.locator('.ex-follow').scrollIntoViewIfNeeded();
      // "Follow Peter's steps": Connections, Peter pinned.
      await page.locator('.ex-follow').click(); await page.waitForTimeout(900);
      const fol = await page.evaluate(() => ({ path: location.pathname, ex: !!document.querySelector('.ex-page') }));
      out.spiderFollow = fol;
      if (!/^\/characters\/peter/.test(fol.path) || fol.ex) errors.push(`spider "Follow Peter's steps": ${JSON.stringify(fol)}`);
      errors.push(...e.map(x => 'spider desktop console: ' + x));
      await ctx.close();
    }
    {
      const { ctx, page, errors: e } = await open(browser, { viewport: { width: 900, height: 800 } }, { url: '?guide=' + SPIDER });
      const r = await page.evaluate(READ_SPIDER);
      out.spider900 = { posterW: r.posterW, rowFits: r.rowFits };
      checkSpider(r, 'spider 900');
      if (r.posterW > 68 || r.posterW < 60) errors.push(`spider 900: posters ${r.posterW}px, expected about 65`);
      await page.locator('.ex-index-group .ex-poster').first().click(); await page.waitForTimeout(800);
      const t = await page.evaluate(() => location.pathname);
      if (!/^\/titles\/civil-war/.test(t)) errors.push(`spider 900: the first poster opened ${t}`);
      // "Open the guide" opens the complete guide.
      await page.goto(page.url().replace(/\/titles\/.*$/, '/guides/' + SPIDER)); await page.waitForTimeout(900);
      await page.locator('.ex-guide-banner button').click(); await page.waitForTimeout(800);
      const gb = await page.evaluate(() => ({ path: location.pathname, ex: (document.querySelector('.ex-page') || { dataset: {} }).dataset.explainer }));
      out.spiderGuideBanner = gb;
      if (gb.ex !== GUIDE || gb.path !== '/guides/' + GUIDE) errors.push(`spider 900: "Open the guide" went to ${JSON.stringify(gb)}`);
      errors.push(...e.map(x => 'spider 900 console: ' + x));
      await ctx.close();
    }
    for (const [w, lang, size] of [[320, 'en', null], [390, 'en', null], [390, 'pt-BR', 'large']]) {
      const label = `spider phone ${w} ${lang}${size ? ' ' + size : ''}`;
      const { ctx, page, errors: e } = await open(browser, { ...PHONE, viewport: { width: w, height: 844 } }, { lang, size, url: '?guide=' + SPIDER });
      const r = await page.evaluate(READ_SPIDER);
      out[label] = { h1: r.h1, path: r.path, past: r.past, stripRight: r.stripRight, textInset: r.textInset };
      checkSpider(r, label, { phone: true });
      const h1 = lang === 'pt-BR' ? 'Todos os Homens-Aranha do MCU' : 'Every Spider-Man in the MCU';
      if (r.h1 !== h1) errors.push(`${label}: title "${r.h1}"`);
      if (lang === 'pt-BR' && r.path !== '/pt/guias/todos-os-homens-aranha') errors.push(`${label}: address ${r.path}`);
      if (Math.abs(r.stripRight - w) > 1) errors.push(`${label}: the strip ends at ${r.stripRight}px, not the screen's edge ${w}`);
      errors.push(...e.map(x => label + ' console: ' + x));
      await ctx.close();
    }
    // 5. Every Loki: First watch, Rewatching, and Loki season 1 Seen.
    const EVERY = ['original', 'tva', 'sylvie', 'classic', 'kid', 'boastful', 'alligator', 'president', 'ruler', 'frost', 'prince'].join();
    const checkLoki = (r, label, mode, { phone = false, w = 1440, pt = false } = {}) => {
      if (!r.page) { errors.push(`${label}: Every Loki did not open`); return; }
      const want = mode === 'first' ? 'original,tva' : mode === 'season 1' ? EVERY.split(',').slice(0, 8).join() : EVERY;
      if (r.who.join() !== want || r.people.join() !== want) errors.push(`${label}: who's who ${r.who.join()}, profiles ${r.people.join()}, expected ${want}`);
      const rows = mode === 'first' ? 3 : mode === 'season 1' ? 1 : 0;
      if (r.heldRows.length !== rows || !!r.whoHeld !== !!rows) errors.push(`${label}: held rows ${JSON.stringify(r.heldRows)}, card "${r.whoHeld}"`);
      if (r.clips.join() !== (mode === 'first' ? '' : 'loki-escapes,loki-and-sylvie,lokis-of-the-void') || r.stills !== (mode === 'first' ? 0 : 1)) errors.push(`${label}: clips ${r.clips.join()}, stills ${r.stills}`);
      if (r.noText || r.broken) errors.push(`${label}: ${r.noText} profiles without text or facts, ${r.broken} pictures not hosted here`);
      if (r.chapters !== 5 || r.index !== '7,2,3' || r.links) errors.push(`${label}: ${r.chapters} chapters, index ${r.index}, ${r.links} index links`);
      if (r.day !== '2026-12-21' || r.published !== (pt ? 'Publicado em 21 de dezembro de 2026' : 'Published December 21, 2026')) errors.push(`${label}: "${r.published}" (${r.day})`);
      if (!r.actionsAfterIndex) errors.push(`${label}: the hero's buttons come before the films and shows`);
      if (r.hScroll || r.past) errors.push(`${label}: past an edge (scroll ${r.hScroll}, ${r.past} elements)`);
      if (phone && Math.abs(r.stripRight - w) > 1) errors.push(`${label}: the strip ends at ${r.stripRight}px, not the screen's edge ${w}`);
    };
    for (const [label, opts, o] of [
      ['loki desktop first', DESK, { mode: 'first' }], ['loki desktop', DESK, { mode: 'rewatch' }],
      ['loki desktop season 1', DESK, { mode: 'first', seen: ['infinity-war', 'endgame', 'loki-s1'] }],
      ['loki phone 320', { ...PHONE, viewport: { width: 320, height: 844 } }, { mode: 'rewatch' }],
      ['loki phone 390 first', PHONE, { mode: 'first' }],
      ['loki phone 390 pt', PHONE, { mode: 'rewatch', lang: 'pt-BR', size: 'large' }],
    ]) {
      const { ctx, page, errors: e } = await open(browser, opts, { ...o, url: '?guide=' + LOKI });
      const r = await page.evaluate(READ_LOKI);
      out[label] = `${r.who.length} Lokis, ${r.heldRows.length} held rows, card "${r.whoHeld}", ${r.counts.join('/')}`;
      checkLoki(r, label, o.seen ? 'season 1' : o.mode, { phone: !!opts.isMobile, w: opts.viewport.width, pt: o.lang === 'pt-BR' });
      if (o.lang === 'pt-BR' && (r.h1 !== 'Todos os Lokis do MCU' || r.path !== '/pt/guias/todos-os-lokis')) errors.push(`${label}: "${r.h1}" at ${r.path}`);
      if (label === 'loki desktop') {
        // Only what's on screen loads: no clip at the top of the page, the
        // first once it's reached.
        const vids = () => page.evaluate(() => [...document.querySelectorAll('.ex-clip')].map(c => (c.querySelector('video') ? c.dataset.clip : '')).filter(Boolean).join());
        const top = await vids();
        await page.locator('.ex-clip').first().scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
        const one = await vids();
        out.lokiClips = { top, one };
        if (top || one !== 'loki-escapes') errors.push(`${label}: clips loaded at the top "${top}", at the first "${one}"`);
        await page.evaluate(() => { document.querySelector('.ex-page').scrollTop = 0; });
        await page.locator('.ex-who-card[data-person="kid"] button').click(); await page.waitForTimeout(1200);
        const at = await page.evaluate(() => Math.round(document.getElementById('ex-person-kid').getBoundingClientRect().top));
        if (at < -2 || at > 450) errors.push(`${label}: Kid Loki's profile is at ${at}px after his card's click`);
        const cards = await page.evaluate(() => [...document.querySelectorAll('.ex-more .ex-card-kicker')].map(k => k.textContent).join(' | '));
        if (cards !== '19 min read · Dec 25, 2026 | 6 min read · Dec 15, 2026') errors.push(`${label}: More explainers' lines "${cards}"`);
      }
      errors.push(...e.map(x => label + ' console: ' + x));
      await ctx.close();
    }
    // 3. The complete guide.
    const READ_GUIDE = () => {
      const page = document.querySelector('.ex-page');
      const edge = innerWidth;
      return {
        h1: page.querySelector('#ex-title').textContent, path: location.pathname,
        sky: page.querySelectorAll('.ex-skyline [data-sky]').length, titles: window.TITLES.length,
        skyMcu: page.querySelectorAll('.ex-skyline button[data-sky]:not([data-sky-out])').length,
        skip: (page.querySelector('.ex-skip') || {}).textContent || '', spoilerCard: !!page.querySelector('.ex-spoilers'),
        eras: page.querySelectorAll('.ex-era-row').length,
        eraTotal: [...page.querySelectorAll('.ex-era-row')].reduce((a, r) => a + Number(r.dataset.count), 0),
        lanes: page.querySelectorAll('.ex-lane-link').length, joins: page.querySelectorAll('[data-join]').length,
        legend: page.querySelectorAll('[data-legend]').length,
        lines: [...page.querySelectorAll('.ex-outside-all .ex-outside-line')].map(l => l.dataset.line + ':' + l.dataset.count),
        groups: [...page.querySelectorAll('.ex-outside-group > p')].map(p => p.textContent),
        guideBanner: !!page.querySelector('.ex-guide-banner'), next: !!page.querySelector('.ex-next-banner'),
        cards: [...page.querySelectorAll('.ex-more .ex-card')].map(c => c.dataset.card + (c.dataset.soon != null ? ':soon' : '')),
        reveal: !!page.querySelector('.ex-reveal'), ch3First: page.querySelector('#ex-ch-3').dataset.first === 'true',
        hScroll: document.documentElement.scrollWidth > innerWidth,
        // The phone skyline scrolls sideways on purpose, clipped by its own
        // scroll, opening on the newest years.
        past: [...page.querySelectorAll('.ex-article *, .ex-hero *')].filter(el => { if (el.closest('.ex-sky-scroll')) return false; const r = el.getBoundingClientRect(); return r.width && (r.right > edge + 1 || r.left < -1); }).length,
        skyScroll: (s => s ? { fits: s.getBoundingClientRect().right <= edge + 1, atEnd: s.scrollWidth - s.clientWidth - s.scrollLeft < 2, scrolls: s.scrollWidth > s.clientWidth } : null)(page.querySelector('.ex-sky-scroll')),
      };
    };
    for (const [label, opts, mode] of [['guide desktop', DESK, 'rewatch'], ['guide desktop first', DESK, 'first'], ['guide phone 390', PHONE, 'rewatch']]) {
      const { ctx, page, errors: e } = await open(browser, opts, { url: '?guide=' + GUIDE });
      await page.evaluate(m => window.MCU_PREFS.setSpoilers(m), mode); await page.waitForTimeout(400);
      const r = await page.evaluate(READ_GUIDE);
      out[label] = { ...r, lines: r.lines.length };
      if (r.h1 !== 'The complete guide to every Marvel film and series' || r.path !== '/guides/' + GUIDE) errors.push(`${label}: "${r.h1}" at ${r.path}`);
      if (r.sky !== r.titles + 78 || r.skyMcu !== r.titles) errors.push(`${label}: skyline ${r.sky} posters (${r.skyMcu} MCU), expected ${r.titles} + 78`);
      if (r.skip !== 'Skip to Beyond the MCU' || r.spoilerCard) errors.push(`${label}: hero button "${r.skip}", Spoilers card ${r.spoilerCard}`);
      if (r.eras !== 7 || r.eraTotal !== r.titles) errors.push(`${label}: ${r.eras} era rows holding ${r.eraTotal} titles`);
      if (r.lanes !== 13) errors.push(`${label}: ${r.lanes} lane names, expected the MCU and 12 lines`);
      // Six lines meet the MCU, told in three legend lines (2026-12-27).
      const [joins, legend] = mode === 'rewatch' ? [6, 3] : [0, 0];
      if (r.joins !== joins || r.legend !== legend) errors.push(`${label}: ${r.joins} joins and ${r.legend} legend lines in ${mode}, expected ${joins} and ${legend}`);
      const total = r.lines.reduce((a, l) => a + Number(l.split(':')[1]), 0);
      if (r.lines.length !== 12 || total !== 78 || r.lines[0] !== 'fox-x-men:13' || r.lines[11] !== 'marvel-animated:15') errors.push(`${label}: line rows ${r.lines.join()}`);
      if (r.groups.join(' / ') !== 'Live action · 10 lines, 61 films and series / Animated films · 2 lines, 17 films') errors.push(`${label}: groups ${r.groups.join(' / ')}`);
      if (r.guideBanner || !r.next) errors.push(`${label}: complete guide banner ${r.guideBanner}, Multiverse banner ${r.next}`);
      if (r.cards.join() !== 'marvels-earths,every-loki') errors.push(`${label}: More explainers ${r.cards.join()}`);
      if (mode === 'first' ? !(r.reveal && r.ch3First) : (r.reveal || r.ch3First)) errors.push(`${label}: chapter 3 first ${r.ch3First}, Show this chapter ${r.reveal}`);
      if (r.hScroll || r.past) errors.push(`${label}: past an edge (scroll ${r.hScroll}, ${r.past} elements)`);
      const phoneSky = label.includes('phone');
      if (phoneSky ? !(r.skyScroll && r.skyScroll.fits && r.skyScroll.atEnd && r.skyScroll.scrolls) : r.skyScroll) errors.push(`${label}: skyline strip ${JSON.stringify(r.skyScroll)}`);
      if (label === 'guide desktop') {
        // A lane's name opens its row below; Skip lands on chapter 2.
        await page.locator('.ex-lane-link[data-lane="marvel-tv"]').click(); await page.waitForTimeout(900);
        const row = await page.evaluate(() => { const l = document.querySelector('.ex-outside-all [data-line="marvel-tv"]'); return { open: !!l.dataset.open, films: l.querySelectorAll('[data-film]').length, top: Math.round(l.getBoundingClientRect().top) }; });
        out.laneLink = row;
        if (!row.open || row.films !== 4 || row.top < -2 || row.top > 200) errors.push(`${label}: Marvel Television's lane opened ${JSON.stringify(row)}`);
        await page.locator('.ex-skyline button[data-sky="endgame"]').click(); await page.waitForTimeout(800);
        const t = await page.evaluate(() => location.pathname);
        if (!/^\/titles\/endgame/.test(t)) errors.push(`${label}: Endgame's skyline poster opened ${t}`);
      }
      if (label === 'guide desktop first') {
        await page.locator('.ex-reveal').click(); await page.waitForTimeout(300);
        const shown = await page.evaluate(() => ({ first: document.querySelector('#ex-ch-3').dataset.first, btn: !!document.querySelector('.ex-reveal') }));
        if (shown.first || shown.btn) errors.push(`${label}: "Show this chapter" left ${JSON.stringify(shown)}`);
      }
      errors.push(...e.map(x => label + ' console: ' + x));
      await ctx.close();
    }
    // 4. Links down the page never move the app's frame. Reduced motion, so a
    // scroll is over at once; the pages run side by side.
    const LINKS = ['.ex-contents-row', 'button.ex-index-item', '.ex-spine [data-earth-link]', '.ex-who-card button', '.ex-skip', '.ex-lane-link'];
    const FRAME = () => {
      const pg = document.querySelector('.ex-page');
      let moved = 0;
      for (let n = pg.parentElement; n; n = n.parentElement) moved += n.scrollTop;
      return { top: Math.round(pg.getBoundingClientRect().top), moved: Math.round(moved), scroll: Math.round(pg.scrollTop) };
    };
    const pressed = {};
    await Promise.all(['multiverse-explained', SPIDER, GUIDE, LOKI, 'marvels-earths'].flatMap(id => [['desktop', DESK], ['phone', PHONE]].map(async ([size, opts]) => {
      const label = `links ${id} ${size}`;
      const { ctx, page, errors: e } = await open(browser, { ...opts, reducedMotion: 'reduce' }, { mode: 'rewatch', url: '?guide=' + id });
      const top = (await page.evaluate(FRAME)).top;
      let n = 0;
      for (const sel of LINKS) {
        const count = await page.locator(sel).count();
        if (sel === '.ex-contents-row' && !count) errors.push(`${label}: no contents list`);
        for (const i of [...new Set([0, count - 1])].filter(k => k >= 0 && k < count)) {
          await page.evaluate(() => { document.querySelector('.ex-page').scrollTop = 0; });
          await page.locator(sel).nth(i).evaluate(b => b.click());
          await page.waitForFunction(() => document.querySelector('.ex-page').scrollTop > 0, null, { timeout: 3000 }).catch(() => {});
          await page.waitForTimeout(150);
          const f = await page.evaluate(FRAME);
          n++;
          if (f.top !== top || f.moved) errors.push(`${label}: ${sel} ${i + 1} moved the app's frame ${f.moved}px (the page's top ${top} to ${f.top})`);
          if (!f.scroll) errors.push(`${label}: ${sel} ${i + 1} went nowhere`);
          if (sel === '.ex-contents-row') {
            const at = await page.evaluate(k => {
              const pg = document.querySelector('.ex-page'), ch = document.getElementById('ex-ch-' + k);
              return { off: Math.round(ch.getBoundingClientRect().top - pg.getBoundingClientRect().top - (parseFloat(getComputedStyle(ch).scrollMarginTop) || 0)), end: pg.scrollTop + pg.clientHeight > pg.scrollHeight - 4 };
            }, i + 1);
            if (Math.abs(at.off) > 4 && !at.end) errors.push(`${label}: chapter ${i + 1} landed ${at.off}px from the top of the page`);
          }
        }
      }
      pressed[`${id} ${size}`] = n;
      errors.push(...e.map(x => label + ' console: ' + x));
      await ctx.close();
    })));
    out.links = pressed;
  } catch (e) {
    errors.push('crash: ' + e.message);
  }
  await browser.close();
  server.close();
  // Written out before the exit: past the pipe's buffer, exiting at once cut
  // the end off, `errors` included.
  process.stdout.write(JSON.stringify({ ...out, errors }, null, 1) + '\n', () => process.exit(errors.length ? 1 : 0));
})();
