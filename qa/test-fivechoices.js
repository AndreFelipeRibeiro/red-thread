// Four small choices from the site critique (Notion "Five small choices from
// the site critique: wrong addresses, hidden sections, the welcome", V7 Batch
// 9; Andre, 2026-12-26: "Yes to all five"):
// - an address nothing answers says so over the page, in both languages, and
//   its buttons and × leave a real address behind; every kind of real address
//   (a title, a film outside the MCU, a character, a guide, Collections, the
//   lists, home) says nothing;
// - the welcome is for Connections: a first visit to Guides or Titles has
//   none, and it comes the first time Red Thread opens on Connections with
//   still no history, once;
// - First watch: everything an Explainer holds back has its own "Show it" or
//   "Show this chapter", on every Explainer. A press shows that part only,
//   moves focus to it, changes no setting, and a reload holds it back again;
//   Avengers: Doomsday's Earth still needs its own. Rewatching has none;
// - phones: the message for the mark that calls the sign-in sheet sits above
//   the sheet, never over its buttons, and goes back down when it closes.
const QA_PORT = +process.env.PORT || 8514; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
const { appReady } = require('./ready');
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const errors = [], out = { lost: 0, real: 0, explainers: {} };
  const HOME = 'http://127.0.0.1:' + QA_PORT;
  const start = async (where, url, set) => {
    const ctx = await browser.newContext(where), page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    page.on('pageerror', e => errors.push(url + ': ' + e.message));
    // Once, so a reload keeps what the page saved.
    await page.addInitScript(s => { if (!localStorage.getItem('qa')) { localStorage.setItem('qa', '1'); Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)); } }, set || {});
    await page.goto(HOME + url); await appReady(page);
    return { ctx, page };
  };
  const seen = lang => ({ 'mcu.welcome.v1': 'x', 'mcu.lang.v1': lang || 'en' });
  const welcomeUp = page => page.evaluate(() => !!document.querySelector('.welcome-start'));
  const jobs = [];

  // Wrong addresses.
  [['/titles/avengers-endgame', DESKTOP, 'en', '.lost-guides', '/guides'], ['/titles/avengers-endgame', MOBILE, 'en', '.lost-titles', '/titles'],
    ['/pt/titulos/nada', MOBILE, 'pt-BR', '.lost-guides', '/pt/guias'], ['/pt/titulos/nada', DESKTOP, 'pt-BR', '.lost-titles', '/pt/titulos'],
    ['/nope', DESKTOP, 'en', 'Escape', '/'], ['/guides/nope', MOBILE, 'en', '.m-sheet-x', '/'], ['/characters/nobody', DESKTOP, 'en', '.about-x', '/']].forEach(([url, where, lang, press, then]) => jobs.push(async () => {
    const { ctx, page } = await start(where, url, seen(lang));
    const say = await page.evaluate(() => { const l = document.querySelector('.lost'); return l && { title: l.querySelector('h2').textContent, want: window.MCU_I18N.tr('lost.title'), dialog: !!l.closest('[role="dialog"]') }; });
    if (!say || say.title !== say.want || !say.dialog) errors.push(url + ' (' + lang + '): no message, ' + JSON.stringify(say));
    else {
      out.lost++;
      if (press === 'Escape') await page.keyboard.press('Escape'); else await page.locator(press).first().click();
      await page.waitForFunction(p => location.pathname === p && !document.querySelector('.lost'), then, { timeout: 5000 }).catch(async () => errors.push(url + ': ' + press + ' left ' + await page.evaluate(() => location.pathname) + ', not ' + then));
    }
    await ctx.close();
  }));
  jobs.push(async () => {
    const { ctx, page } = await start(DESKTOP, '/', seen());
    const paths = await page.evaluate(() => ['/', '/guides', '/titles', '/pt', '/pt/guias', '/guides/collections', '/explainers', '/pt/explicativos', '/titles/iron-man', '/titles/venom-2018', '/characters/tony', '/guides/every-loki', '/guides/' + window.GUIDES[0].id, '/?title=iron-man']);
    for (const p of paths) {
      await page.goto(HOME + p); await appReady(page);
      if (await page.evaluate(() => !!document.querySelector('.lost'))) errors.push(p + ' is a real address, and says it isn’t'); else out.real++;
    }
    await ctx.close();
  });

  // The welcome.
  [['/guides', DESKTOP], ['/titles', MOBILE]].forEach(([url, where]) => jobs.push(async () => {
    const { ctx, page } = await start(where, url);
    if (await welcomeUp(page)) errors.push('the welcome shows on ' + url);
    await page.goto(HOME + '/'); await appReady(page);
    if (!await welcomeUp(page)) errors.push('no welcome on Connections after a first visit to ' + url);
    await page.reload(); await appReady(page);
    if (await welcomeUp(page)) errors.push('the welcome shows twice after ' + url);
    await ctx.close();
  }));

  // What First watch holds back.
  const held = page => page.evaluate(() => {
    const chapterOf = e => (e.closest('[id^="ex-ch-"]:not([id^="ex-ch-title"])') || {}).id;
    const rows = [...document.querySelectorAll('.ex-held')], firsts = [...document.querySelectorAll('.ex-chapter[data-first]')];
    return {
      buttons: document.querySelectorAll('.ex-show, .ex-reveal').length, chapters: firsts.map(c => c.id),
      bare: [...rows.filter(r => !(r.closest('.ex-held-show') || r.parentElement).querySelector('.ex-show')).map(r => chapterOf(r) + ' row: ' + r.textContent), ...firsts.filter(c => !c.querySelector('.ex-show, .ex-reveal')).map(c => c.id)],
      focus: chapterOf(document.activeElement), top: Math.round(document.activeElement.getBoundingClientRect().top),
      mode: localStorage.getItem('mcu.spoilers.v1'), doomsday: !!document.querySelector('[data-place="1438"]'),
    };
  });
  const EXPLAINERS = [['every-loki', DESKTOP], ['every-loki', MOBILE], ['multiverse-explained', DESKTOP], ['every-spider-man', MOBILE], ['marvels-earths', DESKTOP], ['marvels-earths', MOBILE], ['how-magic-works', DESKTOP], ['how-magic-works', MOBILE], ['every-marvel-film-and-series', DESKTOP]];
  EXPLAINERS.forEach(([slug, where]) => jobs.push(async () => {
    const at = slug + (where === MOBILE ? ' (phone)' : '');
    const { ctx, page } = await start(where, '/guides/' + slug, { ...seen(), 'mcu.spoilers.v1': 'first' });
    await page.waitForSelector('.ex-chapter, #ex-ch-1');
    const before = await held(page);
    if (!before.buttons) errors.push(at + ': First watch offers nothing to show');
    if (before.bare.length) errors.push(at + ': held back with no button: ' + before.bare.join(' | '));
    if (before.doomsday) errors.push(at + ': Doomsday’s Earth shows in First watch');
    const chapter = await page.evaluate(() => document.querySelector('.ex-show, .ex-reveal').closest('[id^="ex-ch-"]:not([id^="ex-ch-title"])').id);
    await page.locator('.ex-show, .ex-reveal').first().click(); await page.waitForTimeout(700);
    const one = await held(page);
    const others = before.chapters.filter(c => c !== chapter);
    // The Multiverse's first press is "Show this chapter", which opens the
    // chapter's Loki note too: the same season (its Round 3 board).
    if (one.buttons !== before.buttons - (slug === 'multiverse-explained' ? 2 : 1)) errors.push(at + ': one press left ' + one.buttons + ' of ' + before.buttons + ' buttons');
    if (others.some(c => !one.chapters.includes(c))) errors.push(at + ': a press in ' + chapter + ' opened another chapter');
    if (one.focus !== chapter || one.top < 0 || one.top > where.viewport.height) errors.push(at + ': focus went to ' + one.focus + ' at ' + one.top);
    if (one.mode !== 'first') errors.push(at + ': a press changed the setting to ' + one.mode);
    let n = 1;
    while (n < 40 && await page.locator('.ex-show, .ex-reveal').count()) {
      const name = await page.locator('.ex-show, .ex-reveal').first().evaluate(b => b.getAttribute('aria-label') || b.textContent);
      const was = (await held(page)).doomsday;
      // What a row opens comes in where it belongs, in view: what's in view
      // before it stays.
      const moved = await page.locator('.ex-show, .ex-reveal').first().evaluate(async b => {
        const row = b.closest('.ex-held-show'), sec = b.closest('section[id^="ex-ch-"]');
        b.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 200)); // the pinned ways catch up
        const were = row && sec ? [...sec.querySelectorAll('p, h3, h4, figure, dl')].filter(e => !e.closest('.ex-held-show')).map(e => [e, e.getBoundingClientRect().top]) : [];
        b.focus(); b.click(); await new Promise(requestAnimationFrame);
        const on = document.activeElement, top = document.querySelector('.ex-page').getBoundingClientRect().top;
        const pinned = e => !!e && e !== sec && (getComputedStyle(e).position === 'sticky' || pinned(e.parentElement));
        const list = were.filter(([e]) => e.isConnected && !e.contains(on) && !pinned(e) && on.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING);
        const prior = list.find(([, t]) => t >= top) || list[list.length - 1];
        return prior && on !== document.body ? Math.round(prior[0].getBoundingClientRect().top - prior[1]) : 0;
      });
      await page.waitForTimeout(80); n++;
      if (Math.abs(moved) > 3) errors.push(at + ': “' + name + '” moved the page ' + moved + ' px');
      if (!was && !/1438/.test(name) && (await held(page)).doomsday) errors.push(at + ': “' + name + '” showed Doomsday’s Earth');
    }
    const all = await held(page);
    if (all.buttons || all.chapters.length) errors.push(at + ': still held back after every press: ' + JSON.stringify(all));
    // Every press together says what Rewatching says, but for the reasons in
    // Where to start and what waits for Avengers: Doomsday there too (its notes,
    // and the chapter whose own row still waits).
    const words = () => page.evaluate(() => [...document.querySelectorAll('.ex-article section :is(p, h3, h4, dd, figcaption)')].filter(e => !e.closest('.ex-stops, ol, .ex-held, .ex-fold, .ex-more-after') && !e.closest('section[id^="ex-ch-"]')?.querySelector('.ex-held-show')).map(e => e.textContent.trim()));
    const opened = new Set(await words());
    out.explainers[at] = n;
    await page.reload(); await appReady(page); await page.waitForSelector('#ex-ch-1');
    if ((await held(page)).buttons !== before.buttons) errors.push(at + ': a reload kept what was shown');
    await page.evaluate(() => localStorage.setItem('mcu.spoilers.v1', 'rewatch')); await page.reload(); await appReady(page); await page.waitForSelector('#ex-ch-1');
    const re = await held(page), never = (await words()).filter(w => w && !opened.has(w));
    if (never.length) errors.push(at + ': no button shows: ' + never.slice(0, 3).join(' | '));
    if (re.chapters.length || re.buttons > ({ 'marvels-earths': 1, 'how-magic-works': 5, 'multiverse-explained': 2 }[slug] || 0)) errors.push(at + ': Rewatching holds something back: ' + JSON.stringify(re));
    await ctx.close();
  }));

  // The message over the sign-in sheet.
  jobs.push(async () => {
    const { ctx, page } = await start(MOBILE, '/titles/iron-man', seen());
    const box = () => page.evaluate(() => { const r = q => { const e = document.querySelector(q); return e && e.getBoundingClientRect(); }; const t = r('.mcu-toast'), s = r('.m-sheet'); return { toast: t && [t.top, t.bottom].map(Math.round), sheet: s && Math.round(s.top) }; });
    for (const id of ['iron-man', 'black-panther', 'civil-war']) {
      await page.goto(HOME + '/titles/' + id); await appReady(page);
      await page.locator('.m-sheet .tsa-btn.seen').first().tap(); await page.waitForTimeout(250);
    }
    await page.locator('.m-sheet .m-sheet-x').first().tap();
    const up = await page.waitForSelector('.nudge', { timeout: 9000 }).catch(() => null);
    if (!up) { errors.push('no sign-in sheet after three marks'); await ctx.close(); return; }
    await page.waitForTimeout(600);
    const open = await box();
    if (!open.toast) errors.push('the mark’s message had gone before the sign-in sheet opened');
    else if (open.toast[1] > open.sheet || open.toast[0] < 0) errors.push('the message is over the sign-in sheet: ' + JSON.stringify(open));
    await page.locator('.nudge .nudge-later').tap(); await page.waitForTimeout(500);
    const shut = await box();
    if (open.toast && shut.toast && shut.toast[0] <= open.toast[0]) errors.push('the message stayed up after the sheet closed: ' + JSON.stringify(shut));
    out.message = { open, shut };
    await ctx.close();
  });

  const next = async () => { while (jobs.length) await jobs.shift()().catch(e => errors.push(e.message.split('\\n')[0])); };
  await Promise.all([next(), next(), next(), next()]);
  if (out.real !== 14) errors.push('checked ' + out.real + ' of 14 real addresses');
  await browser.close(); server.close();
  console.log(JSON.stringify({ ...out, errors }, null, 1));
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
`);
