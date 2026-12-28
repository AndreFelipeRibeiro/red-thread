// How magic works in the MCU (Notion "Explainer: magic in the MCU", V7 Batch
// 10; Explorations "44 · Magic · Round 7", approved 2026-12-27):
// - nothing leaks: every text, person, card and clip a title gives away is
//   read from the page's own data and has to be off the page until that title
//   is Seen, and on it once it is, in both languages. So a later edit to the
//   text is covered without touching this file;
// - what waits for Avengers: Doomsday waits in both modes; in First watch only
//   its own chapter says there is something;
// - a chapter offers every title it waits for, once, with a "Show it" on the
//   first thing that title opens (Andre, 2026-12-27: "I like A");
// - "Show it" opens its own chapter, on this visit, and leaves the setting;
//   the page stays where it is, and the focus goes to what opened, in view;
// - the cards at the top, the contents, the side guide and the phone's sheet
//   land on their chapter, with the focus on its heading;
// - it's a long page (Andre, 2026-12-28): each chapter opens with a line and,
//   on desktop, its large number beside the heading; everything under it keeps
//   to the reading column, and Where to start is six large posters;
// - pictures load, clips load only once reached, the two clips without sound
//   offer no sound button, and nothing runs past the edge at 1440, 390 or 320.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8264;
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
const URL = 'guides/how-magic-works';

async function open(browser, opts, { lang = 'en', url = URL, mode = null, seen = [] }) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript("if (!sessionStorage.getItem('qa-seeded')) { sessionStorage.setItem('qa-seeded', '1');"
    + "localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.signInNudge.v1','2');"
    + "localStorage.setItem('mcu.lang.v1'," + JSON.stringify(lang) + ");"
    + (mode ? "localStorage.setItem('mcu.spoilers.v1'," + JSON.stringify(mode) + ");" : '')
    + "localStorage.setItem('mcu.collection.v1'," + JSON.stringify(JSON.stringify({ version: 1, states: Object.fromEntries(seen.map(id => [id, 'seen'])) })) + ");"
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

const at = (page, id) => page.evaluate(id => {
  const el = document.getElementById(id), box = document.querySelector('.ex-page').getBoundingClientRect();
  return el ? { top: Math.round(el.getBoundingClientRect().top - box.top), focused: !!document.activeElement && el.contains(document.activeElement) } : null;
}, id);
const landed = async (page, id, errors, label) => {
  await page.waitForFunction(id => { const el = document.getElementById(id), p = document.querySelector('.ex-page'); return el && Math.abs(el.getBoundingClientRect().top - p.getBoundingClientRect().top) < 40; }, id, { timeout: 5000 }).catch(() => {});
  const r = await at(page, id);
  if (!r || Math.abs(r.top) > 40 || !r.focused) errors.push(`${label}: ${id} lands at ${JSON.stringify(r)}`);
};

const ID = 'how-magic-works', CHAPTERS = 11;
const PT = 'pt/guias/como-funciona-a-magia';
const ALL = ['doctor-strange', 'endgame', 'no-way-home', 'what-if', 'multiverse-madness', 'ironheart', 'wandavision', 'agatha', 'loki-s1', 'thor-ragnarok', 'infinity-war', 'moon-knight', 'shang-chi', 'thor-love', 'thor', 'captain-marvel'];

/** Every piece of the page something gives away, against the page: `leaks`
 *  shows too early, `missing` should show by now. */
const AUDIT = ({ id, lang, mode, seen }) => {
  const ex = window.MCU_EXPLAINERS.find(e => e.id === id), page = document.querySelector('.ex-page');
  const flat = s => s.replace(/[\u00a0\u202f]/g, ' ').replace(/\u2011/g, '-').replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
  const on = flat(page.textContent), leaks = [], missing = [];
  const open = (needs, until) => (!until || until.every(t => seen.includes(t))) && (mode === 'rewatch' || (needs || []).every(t => seen.includes(t)));
  let gated = 0;
  const offers = [];
  const piece = (where, shows, needs, until) => {
    if ((needs || []).length || until) gated++;
    if (shows && !open(needs, until)) leaks.push(where);
    if (!shows && open(needs, until)) missing.push(where);
  };
  const said = (where, text, needs, until) => piece(`${where}: ${text[lang].slice(0, 50)}`, on.includes(flat(text[lang])), needs, until);
  const both = (...l) => l.flatMap(x => x || []);
  ex.chapters.forEach((c, i) => {
    const told = new Set();
    page.querySelectorAll(`#ex-ch-${i + 1} .ex-show`).forEach(b => {
      const ids = b.dataset.needs.split(' ').filter(id => id !== 'doomsday');
      if (ids.length && ids.every(id => told.has(id))) offers.push(`chapter ${i + 1} offers ${ids} twice`);
      ids.forEach(id => told.add(id));
    });
    const waits = mode === 'rewatch' ? [] : (c.spoils || []).filter(id => !seen.includes(id));
    if (waits.slice().sort().join() !== [...told].sort().join()) offers.push(`chapter ${i + 1} waits for ${waits} and offers ${[...told]}`);
  });
  ex.chapters.forEach((c, i) => c.blocks.forEach((b, j) => {
    const w = `chapter ${i + 1} block ${j + 1}`;
    if (b.p) said(w, b.p, both(b.needs, b.pFirst && b.spoils), b.until);
    if (b.aside) said(w, b.aside.body, both(b.needs, b.aside.bodyFirst && b.spoils), b.until);
    ((b.aside && b.aside.parts) || []).forEach(x => said(`${w} part`, x.text, both(b.needs, x.needs), b.until));
    if (b.clip) piece(`${w} clip ${b.clip}`, !!page.querySelector(`.ex-clip[data-clip="${b.clip}"]`), b.needs, b.until);
    (b.profiles || []).forEach(p => {
      const el = page.querySelector(`.ex-profile[data-person="${p.id}"]`);
      piece(`${w} ${p.id}`, !!el, p.needs, b.until);
      said(`${w} ${p.id}`, p.text, both(p.needs, p.textFirst && p.spoils), b.until);
      // A fact is short, so it's read inside its own profile.
      p.facts.filter(f => f.first || f.hold).forEach(f => piece(`${w} ${p.id} fact "${f.value[lang]}"`, !!el && flat(el.textContent).includes(flat(f.label[lang] + f.value[lang])) && !(f.first && flat(f.first[lang]).startsWith(flat(f.value[lang])) && flat(el.textContent).includes(flat(f.label[lang] + f.first[lang]))), both(p.needs, p.spoils), b.until));
    });
    (b.groups || []).forEach(g => g.items.forEach(it => said(`${w} card`, it.blurb, both(it.needs, it.blurbFirst && it.spoils))));
    (b.stops || []).forEach(s => s.whyFirst && said(`${w} stop ${s.title}`, s.why, s.spoils));
  }));
  return { gated, leaks, missing, offers };
};
const READ = () => {
  const page = document.querySelector('.ex-page'), wide = page.getBoundingClientRect().right;
  const chapterOf = e => +e.closest('.ex-chapter').id.replace('ex-ch-', '');
  return {
    chapters: page.querySelectorAll('.ex-chapter').length, contents: page.querySelectorAll('.ex-contents-row').length,
    kinds: [...page.querySelectorAll('.ex-who-card[data-kind]')].map(k => k.dataset.kind).join(),
    // Where something waits, and what it says there.
    rows: [...new Set([...page.querySelectorAll('.ex-show')].map(chapterOf))].join(), shows: page.querySelectorAll('.ex-show').length,
    notes: [...page.querySelectorAll('.ex-show')].map(e => (e.closest('.ex-held-show, .ex-more-after') || e).innerText),
    doomsday: [...page.querySelectorAll('.ex-chapter')].filter(c => /Doomsday|Doutor Destino/.test(c.textContent)).map(c => +c.id.replace('ex-ch-', '')).join(),
    index: page.querySelectorAll('.ex-index').length, map: page.querySelectorAll('.ex-map').length,
    overflow: page.scrollWidth > page.clientWidth + 1,
    past: [...page.querySelectorAll('h1,h2,h3,h4,p,dd,dt,a,button')].filter(e => !e.closest('.ex-who ul')).filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > wide + 1; }).map(e => e.textContent.slice(0, 40)),
    raw: page.innerText.match(/explainer\.[a-z.]+|undefined|\bNaN\b/g) || [],
    off: [...page.querySelectorAll('.ex-profile img, .ex-who-card img, .ex-glimpse-who img')].filter(i => !/\/magic-|\/portraits\//.test(i.src)).length,
  };
};
const WAIT = { first: '1,2,3,4,5,6,7,8,9,10', rewatch: '2,3,4,6,9' };

const checks = {
  async leaks(browser, errors) {
    const jobs = [
      [DESK, 'en', 'first', []], [DESK, 'pt-BR', 'first', []], [DESK, 'en', 'rewatch', []], [DESK, 'pt-BR', 'rewatch', []],
      [DESK, 'en', 'first', ['doomsday']], [DESK, 'en', 'first', ['wandavision', 'agatha']], [DESK, 'en', 'first', ['doctor-strange', 'multiverse-madness']],
      [DESK, 'en', 'first', ALL], [DESK, 'en', 'rewatch', ['doomsday']], [DESK, 'pt-BR', 'first', [...ALL, 'doomsday']],
      [PHONE, 'en', 'first', []], [PHONE, 'pt-BR', 'rewatch', []], [{ ...PHONE, viewport: { width: 320, height: 844 } }, 'pt-BR', 'first', []], [{ ...PHONE, viewport: { width: 320, height: 844 } }, 'en', 'rewatch', ['doomsday']],
    ];
    const run = async ([opts, lang, mode, seen]) => {
      const label = `${opts.viewport.width} ${lang} ${mode}${seen.length ? ', Seen: ' + (seen.length > 3 ? seen.length : seen.join(' + ')) : ''}`;
      const { ctx, page, errors: e } = await open(browser, opts, { lang, mode, seen, url: lang === 'en' ? URL : PT });
      const a = await page.evaluate(AUDIT, { id: ID, lang, mode, seen }), r = await page.evaluate(READ);
      if (a.gated < 60) errors.push(`${label}: only ${a.gated} pieces wait for a title: the audit isn't reading the data`);
      if (a.leaks.length) errors.push(`${label}: gives away ${a.leaks.join(' | ')}`);
      if (a.missing.length) errors.push(`${label}: still holds ${a.missing.join(' | ')}`);
      if (a.offers.length) errors.push(`${label}: ${a.offers.join(' | ')}`);
      if (r.chapters !== CHAPTERS || r.contents !== CHAPTERS) errors.push(`${label}: ${r.chapters} chapters, ${r.contents} in the contents`);
      if (r.kinds !== '1,2,3,4,5,6,7') errors.push(`${label}: cards at the top go to ${r.kinds}`);
      if (r.index || r.map) errors.push(`${label}: a poster index or a map button`);
      if (!seen.length && r.rows !== WAIT[mode]) errors.push(`${label}: rows in chapters ${r.rows}, expected ${WAIT[mode]}`);
      if (seen.includes('doomsday') && (mode === 'rewatch' || seen.length > ALL.length) && (r.rows || r.shows)) errors.push(`${label}: still holds something back in ${r.rows}`);
      // In First watch a mention anywhere else would hint at who comes back.
      if (mode === 'first' && !seen.includes('doomsday') && r.doomsday !== '9') errors.push(`${label}: chapters ${r.doomsday} name Doomsday`);
      if (r.notes.some(n => n.split('\n').filter(Boolean).length < 3)) errors.push(`${label}: a "Show it" doesn't say what it waits for: ${JSON.stringify(r.notes)}`);
      if (r.overflow || r.past.length) errors.push(`${label}: runs past the edge: ${r.past.slice(0, 4).join(' | ')}`);
      if (r.raw.length || r.off) errors.push(`${label}: raw text ${r.raw.join()}, ${r.off} pictures from elsewhere`);
      errors.push(...e.map(x => `${label} console: ${x}`));
      await ctx.close();
    };
    for (let i = 0; i < jobs.length; i += 5) await Promise.all(jobs.slice(i, i + 5).map(run));
  },
  async layout(browser, errors) {
    for (const [name, opts] of [['desktop', DESK], ['phone', PHONE]]) {
      const { ctx, page, errors: e } = await open(browser, opts, { mode: 'rewatch', seen: ['doomsday'] });
      const r = await page.evaluate(() => {
        const box = el => el.getBoundingClientRect(), main = document.querySelector('.ex-article'), chapters = [...document.querySelectorAll('.ex-chapter')];
        return chapters.map(c => {
          const h = c.querySelector('h2'), num = c.querySelector('p .font-display'), left = Math.round(box(h).left), right = left + 680;
          return {
            line: parseFloat(getComputedStyle(c).borderTopWidth), full: Math.abs(box(c).width - box(main).width) < 1,
            num: num ? num.textContent : '', beside: num ? box(num).right <= box(h).left + 1 && Math.abs(box(num.parentElement).top - box(h).top) < 12 : false,
            out: [...c.querySelectorAll('.ex-profile, .ex-clip, .ex-glimpse, .ex-aside, .ex-held-show')].filter(x => box(x).left < left - 1 || box(x).right > right + 1).length,
            posters: c.querySelectorAll('.ex-stop').length, small: [...c.querySelectorAll('.ex-stop')].filter(x => box(x).width < 150).length,
          };
        });
      });
      r.forEach((c, i) => {
        const at = `layout ${name} chapter ${i + 1}`;
        if (!c.line || !c.full) errors.push(`${at}: no line across the page above it`);
        if (name === 'desktop' ? c.num !== String(i + 1) || !c.beside : c.num) errors.push(`${at}: its large number is ${JSON.stringify(c.num)}, beside the heading: ${c.beside}`);
        if (c.out) errors.push(`${at}: ${c.out} pieces outside the reading column`);
        if (c.posters !== (i + 1 === CHAPTERS ? 6 : 0) || c.small) errors.push(`${at}: ${c.posters} posters, ${c.small} of them small`);
      });
      errors.push(...e.map(x => `layout ${name} console: ${x}`));
      await ctx.close();
    }
  },
  async show(browser, errors) {
    for (const [mode, chapter] of [['rewatch', 2], ['first', 3]]) {
      const { ctx, page, errors: e } = await open(browser, DESK, { mode });
      const before = (await page.evaluate(READ)).rows.split(',');
      const left = page.locator(`#ex-ch-${chapter} .ex-show`);
      for (let n = await left.count(); n; n = await left.count()) {
        await left.first().click();
        await page.waitForTimeout(700);
        if (await left.count() >= n) { errors.push(`show it, ${mode}: chapter ${chapter} still offers ${n}`); break; }
      }
      const r = await page.evaluate(READ), f = await page.evaluate(() => ({ in: document.activeElement.closest('.ex-chapter')?.id, mode: localStorage.getItem('mcu.spoilers.v1') }));
      if (r.rows !== before.filter(c => +c !== chapter).join()) errors.push(`show it, ${mode}: chapter ${chapter}'s left rows in ${r.rows}`);
      if (f.in !== 'ex-ch-' + chapter || f.mode !== mode) errors.push(`show it, ${mode}: ${JSON.stringify(f)}`);
      if (mode === 'first' && r.doomsday !== '9') errors.push(`show it, first: chapters ${r.doomsday} name Doomsday`);
      errors.push(...e.map(x => `show it console: ${x}`));
      await ctx.close();
    }
  },
  // Andre, 2026-12-27: "it shoots you up to the beginning of the chapter … and
  // when I pressed it, nothing really came up".
  async stays(browser, errors) {
    const ALL_BUT = ALL.filter(id => id !== 'ironheart');
    const jobs = [
      ['one card reworded', DESK, 'first', ALL_BUT, 2, true], ['Doomsday', DESK, 'rewatch', [], 2, true], ['a clip above', DESK, 'first', [], 4, true],
      ['phone', PHONE, 'first', [], 4, true], ['Reduce motion', { ...DESK, reducedMotion: 'reduce' }, 'first', [], 3, false],
    ];
    await Promise.all(jobs.map(async ([label, opts, mode, seen, ch, moves]) => {
      const { ctx, page, errors: e } = await open(browser, opts, { mode, seen });
      if (moves) await page.evaluate(() => { window.MCU_FORCE_MOTION = true; });
      const btn = page.locator(`#ex-ch-${ch} .ex-show`).last();
      await btn.evaluate(b => b.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(500);
      const r = await btn.evaluate(async (b, ch) => {
        const view = document.querySelector('.ex-page').getBoundingClientRect(), sec = document.getElementById('ex-ch-' + ch);
        const box = b.closest('.ex-held-show, .ex-more-after'), row = box.innerText.replace(/\s+/g, ' ');
        // The card or profile it's on, or else what's first in view. A closed
        // note is itself what goes away.
        const own = box.closest('section article, section [role="note"]')?.querySelector('h3, h4');
        const held = (own && !box.contains(own) ? own : null) || [...sec.querySelectorAll('p, h3, h4, dl, figure, article')].filter(x => !box.contains(x) && !x.contains(box)).find(x => x.getBoundingClientRect().top >= view.top);
        const from = held.getBoundingClientRect().top;
        let most = 0, played = 0;
        b.focus(); b.click();
        for (let t = performance.now(); performance.now() - t < 700;) {
          await new Promise(requestAnimationFrame);
          most = Math.max(most, Math.abs(held.getBoundingClientRect().top - from));
          played = Math.max(played, sec.getAnimations({ subtree: true }).filter(a => a.effect.getTiming().duration > 1).length);
        }
        const f = document.activeElement, at = f.getBoundingClientRect();
        return { row, most: Math.round(most), played, focus: f.textContent, seen: at.bottom > view.top && at.top < view.bottom, heading: f.id.startsWith('ex-ch-title'), copies: document.querySelectorAll('.m-leaving').length };
      }, ch);
      const say = m => errors.push(`stays, ${label}: ${m}`);
      if (r.most > 2) say(`the page moves ${r.most} px`);
      if (!r.seen || r.heading) say(`the focus isn't on what opened: ${r.focus.slice(0, 40)}`);
      if (moves !== r.played > 0) say(`${r.played} animations`);
      if (r.copies) say('the row stays behind');
      if (seen.length && (!/More after Ironheart/.test(r.row) || !/^Mephisto gives/.test(r.focus))) say(`${r.row} / ${r.focus.slice(0, 40)}`);
      errors.push(...e.map(x => `stays console: ${x}`));
      await ctx.close();
    }));
  },
  async links(browser, errors) {
    const { ctx, page, errors: e } = await open(browser, DESK, { mode: 'rewatch' });
    const top = () => page.evaluate(() => { document.querySelector('.ex-page').scrollTop = 0; });
    await page.locator('.ex-who-card[data-kind="4"] button').click();
    await landed(page, 'ex-ch-4', errors, 'card');
    await top();
    await page.locator('.ex-contents-row').nth(7).click();
    await landed(page, 'ex-ch-8', errors, 'contents');
    await page.hover('.ex-guide button');
    await page.waitForSelector('.ex-guide-row', { timeout: 3000 }).catch(() => errors.push('guide: no list on hover'));
    await page.locator('.ex-guide-row').nth(5).click();
    await landed(page, 'ex-ch-6', errors, 'guide');
    errors.push(...e.map(x => 'links console: ' + x));
    await ctx.close();
    const ph = await open(browser, PHONE, { mode: 'first', lang: 'pt-BR', url: PT });
    await ph.page.evaluate(() => document.getElementById('ex-ch-2').scrollIntoView());
    await ph.page.waitForTimeout(400);
    await ph.page.click('.ex-guide-pill');
    await ph.page.waitForSelector('.ex-guide-sheet .ex-guide-row');
    if (await ph.page.getByRole('tab').count()) errors.push('phone sheet: tabs, with nothing for a second one');
    await ph.page.locator('.ex-guide-sheet .ex-guide-row').nth(6).click();
    await landed(ph.page, 'ex-ch-7', errors, 'phone sheet');
    if (await ph.page.locator('.ex-guide-sheet').count()) errors.push('phone sheet: stays open');
    errors.push(...ph.errors.map(x => 'phone console: ' + x));
    await ph.ctx.close();
  },
  async media(browser, errors) {
    const { ctx, page, errors: e } = await open(browser, DESK, { mode: 'rewatch', seen: ['doomsday'] });
    const vids = () => page.evaluate(() => document.querySelectorAll('.ex-clip video').length);
    if (await vids()) errors.push('clips: one loads at the top of the page');
    const clips = await page.locator('.ex-clip').evaluateAll(l => l.map(c => c.dataset.clip));
    if (clips.length !== 9) errors.push(`clips: ${clips.length}, expected 9`);
    for (const id of clips) {
      const c = page.locator(`.ex-clip[data-clip="${id}"]`);
      await c.scrollIntoViewIfNeeded();
      await c.locator('video').waitFor({ timeout: 4000 }).catch(() => errors.push(`clips: ${id} doesn't load`));
      const silent = /agatha-wanda|scarlet-witch/.test(id);
      // The button waits for the clip to play.
      await c.locator('.video-snippet-cover.opacity-0').waitFor({ state: 'attached', timeout: 6000 }).catch(() => errors.push(`clips: ${id} doesn't play`));
      await page.waitForTimeout(100);
      const sound = await c.locator('.video-snippet-sound').count();
      if (!!sound === silent) errors.push(`clips: ${id} ${sound ? 'offers sound it lacks' : 'has no sound button'}`);
    }
    // Reading down the page loads the rest.
    const h = await page.evaluate(() => document.querySelector('.ex-page').scrollHeight);
    for (let y = 0; y < h; y += 700) { await page.evaluate(y => { document.querySelector('.ex-page').scrollTop = y; }, y); await page.waitForTimeout(60); }
    await page.waitForTimeout(600);
    const bad = await page.evaluate(() => [...document.querySelectorAll('.ex-profile img, .ex-who-card img, .ex-glimpse-who img')].filter(i => !i.complete || !i.naturalWidth).map(i => i.src.split('/').pop()));
    if (bad.length) errors.push('pictures that don’t load: ' + bad.join());
    errors.push(...e.map(x => 'media console: ' + x));
    await ctx.close();
    await Promise.all(['first', 'rewatch'].map(async mode => {
      const o = await open(browser, DESK, { mode, url: 'guides' });
      const tile = o.page.locator('.ex-tile', { hasText: 'How magic works' });
      await tile.scrollIntoViewIfNeeded(); await o.page.waitForTimeout(600);
      const pics = await tile.locator('img').evaluateAll(l => l.map(i => ({ src: i.currentSrc.split('/').pop(), w: i.naturalWidth })));
      if (pics.length !== 1 || !/^magic-cover/.test(pics[0].src) || !pics[0].w) errors.push(`tile ${mode}: ${JSON.stringify(pics)}`);
      await o.ctx.close();
    }));
  },

  // A name with a Character panel shows the person's card on hover and opens
  // the panel (Andre, 2026-12-28: "Add them"), here and on every Explainer.
  async names(browser, errors) {
    const card = '.ex-char-card';
    const hover = async (page, id) => {
      const a = page.locator(`#ex-person-${id} .ex-char-name`);
      await page.evaluate(i => document.getElementById('ex-person-' + i).scrollIntoView({ block: 'center' }), id);
      await page.waitForTimeout(400);
      await a.hover();
      await page.waitForSelector(card, { timeout: 4000 }).catch(() => errors.push(`names: ${id} shows no card on hover`));
      return (await page.locator(card).allInnerTexts()).join(' ');
    };
    await Promise.all([
      (async () => {
        const { ctx, page } = await open(browser, DESK, { mode: 'rewatch', url: 'guides/how-magic-works' });
        const linked = await page.locator('.ex-profile .ex-char-name').evaluateAll(l => l.map(a => a.dataset.char).sort().join());
        if (linked !== 'agatha,billy,loki,marc,strange,sylvie,wanda,wong') errors.push('names: linked ' + linked);
        const text = await hover(page, 'strange');
        if (!/Stephen Strange/.test(text) || !/\d films and shows/.test(text)) errors.push('names: Strange’s card says ' + text);
        await page.locator(card + ' button').click();
        await page.waitForSelector('.drawer.open', { timeout: 4000 }).catch(() => errors.push('names: the card doesn’t open the Character panel'));
        await ctx.close();
      })(),
      (async () => {
        // First watch: that Agatha is in WandaVision gives WandaVision away.
        const { ctx, page } = await open(browser, DESK, { mode: 'first', url: 'guides/how-magic-works' });
        const text = await hover(page, 'agatha');
        if (/WandaVision/.test(text)) errors.push('names: Agatha’s card gives WandaVision away in First watch');
        await ctx.close();
      })(),
      (async () => {
        const { ctx, page } = await open(browser, PHONE, { mode: 'rewatch', url: 'guides/how-magic-works' });
        const a = page.locator('#ex-person-wong .ex-char-name');
        await a.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
        await a.tap();
        await page.waitForURL('**/characters/wong', { timeout: 4000 }).catch(() => errors.push('names: a tap doesn’t open Wong’s character view on phones'));
        // The toast is the way back, to the chapter the name is in.
        const back = page.getByText('Back to the explainer', { exact: true });
        await back.waitFor({ timeout: 4000 }).catch(() => errors.push('names: no way back to the page on phones'));
        if (await back.count()) {
          await back.click();
          await page.waitForSelector('#ex-person-wong', { timeout: 5000 }).catch(() => errors.push('names: the way back doesn’t open the page'));
        }
        await ctx.close();
      })(),
      (async () => {
        const { ctx, page } = await open(browser, DESK, { mode: 'rewatch', url: 'guides/every-loki' });
        const text = await hover(page, 'original');
        if (!/More about Loki/.test(text)) errors.push('names: the original Loki’s card says ' + text);
        // The count is the one the panel gives.
        const said = (/(\d+) films and shows/.exec(text) || [])[1];
        await page.locator(card + ' button').click();
        await page.waitForSelector('.drawer.open .c-panel', { timeout: 4000 }).catch(() => {});
        const listed = await page.locator('.drawer.open .c-panel').innerText().catch(() => '');
        if (!said || !new RegExp('\\b' + said + ' titles').test(listed)) errors.push(`names: Loki’s card counts ${said}, his panel says ${(/\d+ titles/.exec(listed) || ['nothing'])[0]}`);
        await ctx.close();
      })(),
    ]);
  },
};

(async () => {
  const errors = [];
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  // Side by side: each has its own context.
  await Promise.all(Object.entries(checks).map(([name, run]) => run(browser, errors).catch(e => errors.push(`crash in ${name}: ${e.message}`))));
  await browser.close();
  server.close();
  console.log(JSON.stringify({ ran: Object.keys(checks), errors }, null, 1));
  process.exit(errors.length ? 1 : 0);
})();
