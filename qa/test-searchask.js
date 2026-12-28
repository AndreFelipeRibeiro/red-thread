// Search reads typed questions, and says when nothing is found (Notion
// "Search: read a typed question and show the questions we answer" and
// "Search: say when nothing is found, with questions to try", V7 Batch 6;
// Explorations, Round 1, option C):
// - the list (src/data/search-questions.ts): every question has both
//   languages, an Explainer and a real chapter; a question is held back
//   exactly when First watch hides its chapter's heading and the heading
//   names it (Loki's Sylvie and Void), or the piece it opens at (Incursion);
//   every topic keeps two questions First watch may show, and so do the two
//   to try;
// - tools/question-check.cjs --links: every Explainer and watch guide has a
//   question, and every question opens something that's there;
// - a guide's question ("what should i watch before doomsday") shows the
//   guide's badge and name, and opens the guide;
// - typed questions, English and Portuguese: a sample of the 120 the reading
//   was tested on, the question that leads and a related one; a name inside a
//   question finds that person or title; what isn't ours finds nothing;
// - searches that find something today never become questions;
// - First watch never shows a held question, until Loki season 1 is Seen;
// - Enter opens the Explainer at the chapter, the toolbar still in place, and
//   Recent keeps the Explainer;
// - nothing found: the line, the heading and two questions, after a pause and
//   never on the way to a match; a status says it; a long search wraps; the
//   arrows and Enter reach the questions; phones and Portuguese.
// - a question still being typed (Notion "Search: suggest questions from the
//   first word, including ones made from our data"; Explorations, page 42, F
//   and H): each opening word's list, one best match above it, each word
//   narrowing it; the questions made from the catalog compared with the
//   catalog itself (story year, country, performer, titles); First watch's
//   held ones; Enter opens nothing while it's half typed; the page behind
//   neither narrows nor empties; each kind opens at its answer, desktop and
//   phone.
// - an Explainer found by an Earth opens at that Earth (Andre, 2026-12-25):
//   every number on Every Earth, its heading focused and near the top, still
//   there a second later; the other Explainers' Earths; one First watch holds
//   back opens its chapter; found by its title, it opens at the top. Every
//   Explainer's row has its two posters, outside the MCU's too.
const QA_PORT = +process.env.PORT || 8511; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
// The data files as the app reads them, bundled by Vite's own bundler.
const load = async (file) => {
  const { rolldown } = require(path.join(SITE, 'node_modules/rolldown'));
  const b = await rolldown({ input: path.join(SITE, file), logLevel: 'silent' });
  const { output } = await b.generate({ format: 'cjs' });
  const m = { exports: {} };
  new Function('module', 'exports', output[0].code)(m, m.exports);
  return m.exports;
};
const pref = (lang, mode, seen = []) => "localStorage.setItem('mcu.lang.v1', '" + lang + "'); localStorage.setItem('mcu.spoilers.v1', '" + mode + "'); localStorage.setItem('mcu.welcome.v1', 'x');"
  + "localStorage.setItem('mcu.collection.v1', JSON.stringify({ version: 1, states: " + JSON.stringify(Object.fromEntries(seen.map(id => [id, 'seen']))) + " }));";
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const errors = [], out = {};
  const { SEARCH_QUESTIONS, QUESTION_TOPICS, QUESTIONS_TO_TRY } = await load('src/data/search-questions.ts');
  const { EXPLAINERS } = await load('src/data/explainers-data.ts');
  const HOME = 'http://127.0.0.1:' + QA_PORT + '/';
  const qText = (id, lang) => SEARCH_QUESTIONS.find(x => x.id === id).q[lang];

  // The list.
  const byId = new Map(SEARCH_QUESTIONS.map(x => [x.id, x]));
  if (byId.size !== SEARCH_QUESTIONS.length) errors.push('list: two questions share an id');
  SEARCH_QUESTIONS.forEach(x => {
    const ex = EXPLAINERS.find(e => e.id === x.explainer);
    if (!x.q.en || !x.q['pt-BR']) errors.push('list: ' + x.id + ' is missing a language');
    if (x.guide) return; // question-check, below
    if (!ex) { errors.push('list: ' + x.id + ' opens an Explainer that does not exist: ' + x.explainer); return; }
    if (x.chapter && !ex.chapters[x.chapter - 1]) errors.push('list: ' + x.id + ' opens chapter ' + x.chapter + ', which ' + ex.id + ' does not have');
  });
  const links = require('child_process').spawnSync(process.execPath, [path.join(SITE, 'tools/question-check.cjs'), '--links'], { encoding: 'utf8' });
  if (links.status) errors.push('question-check: ' + (links.stdout + links.stderr).trim());
  // The chapters by name, so a chapter added or moved is caught.
  const CHAPTER = { universes: 'One timeline, then many', 'which-earths': 'The six Earths the MCU follows', 'earth-616': 'What makes an Earth different', incursion: 'How people get from one Earth to another', variants: 'Does everyone have a variant?', 'peter-parkers': 'One name, five Peter Parkers', sylvie: 'Sylvie, the Loki on the run', void: 'The Void, and the Lokis who live there', 'what-counts': 'The MCU, in seven eras', 'watch-order': 'The MCU, in seven eras' };
  Object.keys(CHAPTER).forEach(id => {
    const x = byId.get(id), c = x && EXPLAINERS.find(e => e.id === x.explainer).chapters[x.chapter - 1];
    if (!c || c.title.en !== CHAPTER[id]) errors.push('list: ' + id + ' opens "' + (c && c.title.en) + '", not "' + CHAPTER[id] + '"');
  });
  const held = SEARCH_QUESTIONS.filter(x => x.needs && x.needs.length).map(x => x.id).sort();
  if (held.join() !== 'incursion,sylvie,void') errors.push('list: held back in First watch: ' + held.join());
  held.forEach(id => {
    const x = byId.get(id), c = EXPLAINERS.find(e => e.id === x.explainer).chapters[x.chapter - 1];
    // Opened at a piece of its chapter: that piece waits for the same titles.
    if (x.at) { const b = c.blocks.find(b => x.at === ':has(> .ex-callout)' && b.callout); if (!b || JSON.stringify(b.needs) !== JSON.stringify(x.needs)) errors.push('list: ' + id + ' waits for ' + x.needs + ', the piece it opens at for ' + (b && b.needs)); return; }
    if (!c.titleFirst || JSON.stringify(c.spoils) !== JSON.stringify(x.needs)) errors.push('list: ' + id + ' waits for ' + x.needs + ', its chapter for ' + c.spoils);
  });
  Object.entries(QUESTION_TOPICS).forEach(([t, ids]) => {
    if (ids.some(id => !byId.has(id))) errors.push('topic ' + t + ' names a question that does not exist');
    if (ids.filter(id => byId.has(id) && !byId.get(id).needs).length < 2) errors.push('topic ' + t + ' has fewer than two questions First watch may show');
  });
  if (QUESTIONS_TO_TRY.length !== 2 || QUESTIONS_TO_TRY.some(id => !byId.has(id) || byId.get(id).needs)) errors.push('the two questions to try: ' + QUESTIONS_TO_TRY);

  const open = async (init, opts = DESKTOP) => {
    const o = await ctxPage(browser, opts, init);
    await o.page.goto(HOME); await require('./ready').appReady(o.page);
    if (opts.isMobile && !(await o.page.locator('input[role=combobox]').count())) await o.page.locator('button[aria-label*="earch"], button[aria-label*="uscar"], button[aria-label*="esquisa"]').first().click();
    o.box = o.page.locator('input[role=combobox]').first();
    await o.box.click();
    o.rows = () => o.page.evaluate(() => [...document.querySelectorAll('.ss-pop > li')].map(li => (li.classList.contains('ss-item') ? li.dataset.kind + ': ' + li.querySelector('.ss-main').textContent : '# ' + li.textContent)));
    o.ask = async (q, wait = 120) => { await o.box.fill(''); await o.box.fill(q); await o.page.waitForTimeout(wait); return o.rows(); };
    return o;
  };

  // Split in the full run, to stay clear of the runner's 300 s cap (PART,
  // qa/checks.json); without PART, all of it.
  const part = (name) => !process.env.PART || process.env.PART === name;
  // Typed questions: what leads and what follows, by id; a name, by its row.
  // (qa/search-questions.json, which tools/question-check.cjs reads too.)
  const ASK = require('./search-questions.json').typed;
  const NAMES = {
    en: [['who plays yelena', 'character: Yelena Belova'], ['who plays loki', 'character: Loki'], ['florence pugh movies', 'actor: Florence Pugh'], ['wandavision how many episodes', 'title: WandaVision'], ['when does avengers doomsday come out', 'title: Avengers: Doomsday'], ['when did thanos first appear', 'character: Thanos'], ['what to watch before captain america civil war', 'title: Captain America: Civil War']],
    'pt-BR': [['filmes com o pedro pascal', 'actor: Pedro Pascal'], ['quando estreia vingadores guerras secretas', 'title: Vingadores: Guerras Secretas']],
  };
  const NOTHING = { en: ['best pizza near me', 'how do i track my order', 'phases of the moon tonight', 'is batman in marvel', 'is john wick in marvel'], 'pt-BR': ['receita de bolo de cenoura', 'ordem alfabetica no excel'] };
  if (part('typed')) {
  // Searches that find something: rows as before, never a question.
  const WORKS = { en: ['loki', 'multiverse', 'earth', '838', 'spider-man', 'spiderman', 'avengrs', 'nwh', 'peter', 'x-men', 'saga', 'blip', 'void'], 'pt-BR': ['terra', 'multiverso', 'homem aranha', 'vingadres', 'vazio'] };
  await Promise.all(['en', 'pt-BR'].map(async lang => {
    const o = await open(pref(lang, 'rewatch'));
    const headWord = await o.page.evaluate(() => window.MCU_I18N.tr('suggest.questions'));
    if (headWord !== (lang === 'en' ? 'Questions' : 'Perguntas')) errors.push(lang + ': the group is called ' + headWord);
    for (const [q, lead, next] of ASK[lang]) {
      const got = await o.ask(q);
      if (got.length !== 3 || got[0] !== '# ' + headWord || got[1] !== 'question: ' + qText(lead, lang) || !got[2].startsWith('question: ') || (next && got[2] !== 'question: ' + qText(next, lang)))
        errors.push(lang + ' "' + q + '": expected ' + lead + (next ? ' then ' + next : '') + ': ' + JSON.stringify(got));
    }
    for (const [q, row] of NAMES[lang]) {
      const got = await o.ask(q);
      if (got[1] !== row || got.some(x => x.startsWith('question'))) errors.push(lang + ' "' + q + '": expected ' + row + ': ' + JSON.stringify(got));
      if (!await o.page.evaluate(() => window.MCU_searchElsewhere)) errors.push(lang + ' "' + q + '": the page behind is filtered to nothing');
    }
    for (const q of NOTHING[lang]) { const got = await o.ask(q); if (got.length) errors.push(lang + ' "' + q + '": rows before the pause: ' + JSON.stringify(got)); }
    for (const q of WORKS[lang]) {
      const got = await o.ask(q);
      const asked = await o.page.evaluate(() => document.querySelectorAll('.ss-pop [data-asked], .ss-pop [data-kind=question]').length);
      if (!got.length || asked) errors.push(lang + ' "' + q + '": a search that works was read as a question: ' + JSON.stringify(got));
    }
    errors.push(...o.errors.map(e => lang + ': ' + e));
    await o.ctx.close();
  }));

  // First watch: Loki's two wait for season 1.
  await Promise.all([[], ['loki-s1']].map(async seen => {
    const o = await open(pref('en', 'first', seen)), tag = seen.length ? 'First watch, Loki seen' : 'First watch';
    for (const [q, id] of [['is sylvie a loki', 'sylvie'], ['what is the void', 'void'], ['all the loki variants', 'sylvie']]) {
      const got = await o.ask(q), has = got.includes('question: ' + qText(id, 'en'));
      if (!seen.length && (has || held.some(h => got.includes('question: ' + qText(h, 'en'))) || got[1] !== 'question: ' + qText('lokis', 'en'))) errors.push(tag + ' "' + q + '": ' + JSON.stringify(got));
      if (seen.length && !has) errors.push(tag + ' "' + q + '" still holds ' + id + ': ' + JSON.stringify(got));
    }
    // An incursion waits for Multiverse of Madness; the rest of the Earths' are open.
    for (const [q, ids] of [['what is an incursion', ['universes', 'which-earths']], ['incursion', ['universes', 'which-earths']], ['how many earths are there', ['how-many-earths', 'which-earths']], ['what is earth 616', ['earth-616', 'which-earths']], ['does everyone have a variant', ['variants', 'lokis']]]) {
      const got = await o.ask(q);
      if (got.slice(1).join('|') !== ids.map(x => 'question: ' + qText(x, 'en')).join('|')) errors.push(tag + ' "' + q + '": ' + JSON.stringify(got));
    }
    const an = await o.ask('what is an i');
    if (an.some(x => /incursion/i.test(x))) errors.push(tag + ' "what is an i" names incursions: ' + JSON.stringify(an));
    errors.push(...o.errors.map(e => tag + ': ' + e));
    await o.ctx.close();
  }));

  for (const lang of ['en', 'pt-BR']) {
    const o = await open(pref(lang, 'first', ['multiverse-madness'])), q = lang === 'en' ? 'what is an incursion' : 'o que é uma incursão';
    const got = await o.ask(q);
    if (got[1] !== 'question: ' + qText('incursion', lang)) errors.push('First watch, Multiverse of Madness seen, "' + q + '": ' + JSON.stringify(got));
    errors.push(...o.errors); await o.ctx.close();
  }

  // Opening one: the chapter near the top, the app's toolbar still there.
  const opens = async (opts, tag, [q, ex, ch, head, lang = 'en', mode = 'rewatch']) => {
    const o = await open(pref(lang, mode), opts);
    await o.ask(q); await o.box.press('Enter');
    await o.page.waitForFunction(id => { const p = document.querySelector('[data-explainer="' + id + '"]'); return p && p.contains(document.activeElement); }, ex, { timeout: 5000 }).catch(() => errors.push(tag + ' "' + q + '": did not open ' + ex));
    const at = await o.page.evaluate(() => { const p = document.querySelector('[data-explainer]'), a = document.activeElement, s = a.closest('section[id]'); return { ex: p && p.dataset.explainer, sec: s && s.id, head: a.textContent, from: Math.round(a.getBoundingClientRect().top - p.getBoundingClientRect().top), page: Math.round(p.getBoundingClientRect().top), recent: localStorage.getItem('mcu.searchRecent.v1') }; });
    out[tag + ' ' + q] = at;
    if (at.ex !== ex || (ch ? at.sec !== 'ex-ch-' + ch : at.sec)) errors.push(tag + ' "' + q + '": landed on ' + JSON.stringify(at));
    if (head && at.head !== head) errors.push(tag + ' "' + q + '": the focus is on "' + at.head + '", not "' + head + '"');
    if (at.from < 0 || at.from > (head === 'Incursion' || head === 'Incursão' ? 420 : 260)) errors.push(tag + ' "' + q + '": the heading is ' + at.from + 'px down the page');
    if (at.page < 40) errors.push(tag + ' "' + q + '": the toolbar scrolled away (page at ' + at.page + ')');
    if (at.recent !== JSON.stringify(['x:' + ex])) errors.push(tag + ' "' + q + '": Recent keeps ' + at.recent);
    errors.push(...o.errors.map(e => tag + ': ' + e));
    await o.ctx.close();
  };
  const G = 'marvels-earths';
  const OPENS = [['how many earths are there', G, 0], ['what is earth 616', G, 1, 'What makes an Earth different'], ['which earths does the mcu follow', G, 2, 'The six Earths the MCU follows'], ['what is an incursion', G, 3, 'Incursion'], ['does everyone have a variant', G, 4, 'Does everyone have a variant?'],
    ['what is the void', 'every-loki', 3], ['how many spidermans are there', 'every-spider-man', 0], ['o que é uma incursão', G, 3, 'Incursão', 'pt-BR'], ['todo mundo tem uma variante', G, 4, 'Todo mundo tem uma variante?', 'pt-BR', 'first'], ['o que significa terra 616', G, 1, 'O que torna uma Terra diferente', 'pt-BR', 'first']];
  await Promise.all([[DESKTOP, 'desktop'], [MOBILE, 'phone']].flatMap(([opts, tag]) => [0, 1].map(async half => { for (const c of OPENS.filter((_, i) => i % 2 === half)) await opens(opts, tag, c); })));

  // One a guide answers: the guide's round badge, and the guide opened.
  await Promise.all([[DESKTOP, 'desktop', 'en', 'what should i watch before doomsday', 'before-doomsday'], [MOBILE, 'phone', 'pt-BR', 'qual a ordem dos filmes do thor', 'thor']].map(async ([opts, tag, lang, q, guide]) => {
    const o = await open(pref(lang, 'first'), opts);
    const got = await o.ask(q);
    if (got[1] !== 'question: ' + qText('watch-' + guide, lang)) errors.push(tag + ' "' + q + '": ' + JSON.stringify(got));
    const row = await o.page.evaluate(id => { const li = document.querySelector('.ss-pop .ss-item'), g = window.GUIDES.find(x => x.id === id); return { badge: !!li.querySelector('.ss-thumb.guide'), name: li.querySelector('.ss-sub').textContent === window.MCU_GUIDE.name(g) }; }, guide);
    if (!row.badge || !row.name) errors.push(tag + ' "' + q + '": the row is ' + JSON.stringify(row));
    await o.box.press('Enter');
    await o.page.waitForFunction(id => new URL(location.href).searchParams.get('guide') === id || location.pathname.includes(id), guide, { timeout: 5000 }).catch(async () => errors.push(tag + ' "' + q + '": did not open the guide, but ' + o.page.url()));
    const recent = await o.page.evaluate(() => localStorage.getItem('mcu.searchRecent.v1'));
    if (recent !== JSON.stringify(['g:' + guide])) errors.push(tag + ' "' + q + '": Recent keeps ' + recent);
    errors.push(...o.errors.map(e => tag + ': ' + e)); await o.ctx.close();
  }));

  // Nothing found.
  {
    const o = await open(pref('en', 'first'));
    // Watch every state the list goes through while typing toward a match.
    await o.page.evaluate(() => { window.__no = 0; new MutationObserver(() => { if (document.querySelector('.ss-nothing')) window.__no++; }).observe(document.body, { childList: true, subtree: true }); });
    await o.box.pressSequentially('who plays yelena', { delay: 150 });
    if ((await o.rows())[1] !== 'character: Yelena Belova') errors.push('typing "who plays yelena": ' + JSON.stringify(await o.rows()));
    await o.ask('who plays yel', 1000);
    await o.box.pressSequentially('ena'); await o.page.waitForTimeout(100);
    if (await o.page.evaluate(() => window.__no)) errors.push('nothing found flashed on the way to a match');
    const lines = q => ['# Nothing found for “' + q + '”.', '# Questions you can ask', 'question: ' + qText('universes', 'en'), 'question: ' + qText('spider-men', 'en')];
    const early = await o.ask('best pizza near me', 250);
    if (early.length) errors.push('nothing found shows before the pause: ' + JSON.stringify(early));
    await o.page.waitForTimeout(700);
    const got = await o.rows();
    if (JSON.stringify(got) !== JSON.stringify(lines('best pizza near me'))) errors.push('nothing found: ' + JSON.stringify(got));
    const say = await o.page.evaluate(() => { const s = [...document.querySelectorAll('.ss-status')].filter(x => x.textContent); return s.map(x => x.getAttribute('role') + ': ' + x.textContent); });
    if (say.join() !== 'status: Nothing found for “best pizza near me”.') errors.push('the status says ' + JSON.stringify(say));
    await o.page.screenshot({ path: path.join(S, 'shots', 'searchask-d1440-nothing.png'), clip: { x: 0, y: 0, width: 1440, height: 420 } });
    // The arrows reach the questions; Enter opens the highlighted one.
    await o.box.press('ArrowDown'); await o.box.press('ArrowDown');
    const on = await o.page.evaluate(() => { const a = document.querySelector('input[role=combobox]').getAttribute('aria-activedescendant'), el = a && document.getElementById(a); return el && el.getAttribute('aria-selected') + ' ' + el.querySelector('.ss-main').textContent; });
    if (on !== 'true ' + qText('spider-men', 'en')) errors.push('two arrows down highlight ' + on);
    await o.box.press('Enter');
    await o.page.waitForSelector('[data-explainer="every-spider-man"]', { timeout: 5000 }).catch(() => errors.push('Enter on a question to try opened nothing'));
    errors.push(...o.errors); await o.ctx.close();
  }
  for (const lang of ['en', 'pt-BR']) {
    const o = await open(pref(lang, 'first'), { ...MOBILE, viewport: { width: 320, height: 640 } });
    const long = 'onde comprar ingresso barato para o shopping ' + 'a'.repeat(60);
    const got = await o.ask(long, 1000);
    const fit = await o.page.evaluate(() => { const p = document.querySelector('.ss-pop'), n = document.querySelector('.ss-nothing'); return p && n && { side: p.scrollWidth - p.clientWidth, line: n.scrollWidth - n.clientWidth, cut: [...p.querySelectorAll('.ss-main')].filter(x => x.scrollWidth > x.clientWidth + 1).length, right: Math.round(p.getBoundingClientRect().right) }; });
    if (!fit || fit.side > 0 || fit.line > 0 || fit.cut || fit.right > 320) errors.push('phone ' + lang + ': a long search does not wrap: ' + JSON.stringify(fit));
    const want = lang === 'en' ? ['# Nothing found for “', '# Questions you can ask'] : ['# Nada encontrado para “', '# Perguntas que você pode fazer'];
    if (!got[0] || !got[0].startsWith(want[0]) || got[1] !== want[1] || got.length !== 4) errors.push('phone ' + lang + ': ' + JSON.stringify(got));
    await o.page.screenshot({ path: path.join(S, 'shots', 'searchask-320-' + lang + '.png') });
    errors.push(...o.errors.map(e => 'phone ' + lang + ': ' + e)); await o.ctx.close();
  }

  }
  if (part('first-word')) {
  // Questions from the first word. Every list in it runs side by side.
  const { QUESTION_ORDER, QUESTION_NEXT, OPENING_WORDS } = await load('src/data/search-questions.ts');
  if (QUESTION_ORDER.slice().sort().join() !== [...byId.keys()].sort().join()) errors.push('QUESTION_ORDER leaves a question out, or names one that is not there');
  if (Object.entries(QUESTION_NEXT).flat().some(id => !byId.has(id))) errors.push('QUESTION_NEXT names a question that is not there');
  const region = r => "localStorage.setItem('mcu.region.v1', '" + r + "');";
  // What the page shows: the list's rows, or the canvas's cards, and any
  // empty line or count that names the search.
  const pageNow = o => o.page.evaluate(() => ({ cards: document.querySelectorAll('.card').length, empty: /Nothing matches|Nada corresponde/.test(document.querySelector('.app').innerText) }));
  const texts = o => o.page.evaluate(() => [...document.querySelectorAll('.ss-pop .ss-item')].map(li => li.querySelector('.ss-main').textContent + ' | ' + li.querySelector('.ss-sub').textContent));
  // The answers, worked out here from the catalog and the watch data.
  const answers = o => o.page.evaluate(() => {
    const I = window.MCU_I18N, pt = I.lang === 'pt-BR', region = window.MCU_region.get();
    const out = window.TITLES.filter(t => window.MCU_isReleased(t)).sort((a, b) => b.release.localeCompare(a.release));
    const story = t => (/\\d/.test(t.story) ? (pt ? 'Se passa em ' : 'Set in ') : '') + I.storyLabel(t.story);
    const when = t => (pt ? 'Quando se passa ' + I.titleName(t) + '?' : 'When does ' + I.titleName(t) + ' take place?') + ' | ' + story(t);
    const offer = t => { const w = (window.WATCH.titles[t.id] || {})[region]; if (!w) return null; const s = [...w.stream, ...(w.free || [])][0]; return s ? s.name : w.rent.length || w.buy.length ? (pt ? 'Alugar ou comprar' : 'Rent or buy') : null; };
    const where = t => (pt ? 'Onde assistir ' : 'Where can I watch ') + I.titleName(t) + '? | ' + offer(t) + ' · ' + window.MCU_countryName(region);
    const thor = window.TITLES.filter(t => /\\bThor\\b/.test(t.title)).sort((a, b) => a.release.localeCompare(b.release));
    const prime = id => window.CHARACTERS[id].prime || id;
    const n = id => window.TITLES.filter(t => t.cast.some(c => window.CHARACTERS[c] && prime(c) === id)).length;
    const lead = ['thor', 'jessica-jones-ritter', 'luke-cage-colter']; // whose name opens a title, by release
    return { when: out.filter(t => t.story).slice(0, 4).map(when), whenThor: thor.map(when), where: out.filter(offer).slice(0, 4).map(where), whereThor: thor.filter(offer).map(where),
      nothing: out.filter(t => !offer(t)).map(t => I.titleName(t)),
      who: lead.map(id => (pt ? 'Quem interpreta ' : 'Who plays ') + I.charName(id) + '? | ' + window.CHARACTERS[id].actor),
      which: lead.map(id => (pt ? 'Quais títulos têm ' + I.charName(id) + '?' : 'Which titles is ' + I.charName(id) + ' in?') + ' | ' + I.tr('header.count', { n: n(id) })) };
  });
  const same = (tag, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) errors.push(tag + ': ' + JSON.stringify(got) + ', not ' + JSON.stringify(want)); };
  const exTitle = (id, lang) => EXPLAINERS.find(e => e.id === byId.get(id).explainer).title[lang];
  let guideNames = {}; // by language, from the page: they change by date
  const asRow = (id, lang) => qText(id, lang) + ' | ' + (byId.get(id).guide ? guideNames[lang][byId.get(id).guide] : exTitle(id, lang));
  const WHAT = ['watch-order', 'tva', 'what-counts', 'sacred-timeline', 'multiverse-cause'];
  const WATCH = ['watch-order', 'watch-before-doomsday', 'watch-before-secret-wars', 'watch-infinity-saga', 'watch-multiverse-saga'];
  const typing = async (lang, mode) => {
    const o = await open(pref(lang, mode) + region(lang === 'en' ? 'US' : 'BR')), tag = 'typing, ' + lang + ' ' + mode, pt = lang !== 'en';
    const list = async q => { await o.ask(q); return texts(o); };
    const A = await answers(o), start = await pageNow(o);
    guideNames[lang] = await o.page.evaluate(() => Object.fromEntries(window.GUIDES.map(g => [g.id, window.MCU_GUIDE.name(g)])));
    if (!start.cards) errors.push(tag + ': no cards to compare the page with');
    // By the first word, then narrowed. [text, the questions, by id]
    const fixed = pt ? [['o que', ['tva', 'what-counts', 'sacred-timeline', 'multiverse-cause', 'earth-616']], ['oq', ['tva', 'what-counts', 'sacred-timeline', 'multiverse-cause', 'earth-616']], ['O que é a L', ['sacred-timeline', 'tva']], ['por que', ['universes', 'multiverse-cause']], ['quantos', ['how-many-earths', 'peter-parkers', 'lokis']], ['quantas', ['how-many-earths', 'peter-parkers', 'lokis']], ['quantas t', ['how-many-earths', 'which-earths']], ['todo mundo t', ['variants', 'lokis']], ['em que ordem d', ['watch-order', 'what-counts']], ['o que devo assistir', WATCH], ['o que assistir antes', ['watch-before-doomsday', 'watch-before-secret-wars', 'watch-thunderbolts']], ['o que assistir antes de dou', ['watch-before-doomsday', 'watch-order']], ['o que assistir antes de vingadores: g', ['watch-before-secret-wars', 'watch-order']]]
      : [['what is the', mode === 'first' ? ['tva', 'sacred-timeline'] : ['tva', 'sacred-timeline', 'void']], ['what is the t', ['tva', 'sacred-timeline']], ['why', ['universes', 'multiverse-cause']], ['how', ['how-many-earths', 'peter-parkers', 'lokis', 'magic']], ['how many e', ['how-many-earths', 'which-earths']], ['what d', ['earth-616', 'which-earths']], ['does everyone', ['variants', 'lokis']], ['who are', ['spider-men', 'peter-parkers']], ['what should i watch', WATCH], ['what should i watch before', ['watch-before-doomsday', 'watch-before-secret-wars', 'watch-thunderbolts']], ['what should i watch for th', ['watch-avengers', 'watch-thor', 'watch-hulk', 'watch-guardians', 'watch-thanos']], ['what should i watch for thor', ['watch-thor', 'watch-order']], ['what to watch before avengers: d', ['watch-before-doomsday', 'watch-order']], ['whats', ['tva', 'sacred-timeline'].concat(mode === 'first' ? ['chaos-magic', 'dark-magic', 'witchcraft'] : ['void', 'incursion', 'chaos-magic'])]];
    // "how" also starts Howard Stark, in the MCU since 2026-12-28: a character
    // found by name comes first.
    for (const [q, ids] of fixed) same(tag + ' "' + q + '"', await list(q), (q === 'how' ? ['Howard Stark | Dominic Cooper'] : []).concat(ids.map(id => asRow(id, lang))));
    if (!pt) {
      const got = await o.ask('what');
      same(tag + ' "what"', got, ['# Titles', 'title: What If…?', '# Questions', ...WHAT.map(id => 'question: ' + qText(id, lang))]);
      same(tag + ' "what if": titles lead', (await o.ask('what if')).filter(x => x[0] === '#'), ['# Titles', '# Explainers', '# Earths']);
      if (!(await o.ask('howard')).includes('actor: Terrence Howard')) errors.push(tag + ' "howard" does not bring back Terrence Howard');
      if ((await o.ask('when does thor take place')).join() !== '# Questions,question: When does Thor take place?') errors.push(tag + ': the finished question lists ' + await o.rows());
      if ((await o.ask('when does ragnarok'))[1] !== 'question: When does Thor: Ragnarok take place?') errors.push(tag + ': "when does ragnarok" lists ' + await o.rows());
    }
    // From the catalog.
    const W = pt ? { when: 'quando', whenThor: 'quando se passa thor', where: 'onde', whereThor: 'onde assistir thor', who: 'quem', which: 'quais' } : { when: 'when', whenThor: 'when does thor', where: 'where', whereThor: 'where can i watch thor', who: 'who', which: 'which' };
    for (const k of ['when', 'whenThor', 'where', 'whereThor']) same(tag + ' "' + W[k] + '"', await list(W[k]), A[k]);
    same(tag + ' "' + W.who + '"', await list(W.who), [asRow('spider-men', lang), ...A.who]);
    same(tag + ' "' + W.which + '"', await list(W.which), pt ? [asRow('which-earths', lang), asRow('magic-kinds', lang), ...A.which.slice(0, 2)] : [asRow('which-earths', lang), ...A.which]);
    for (const name of A.nothing.slice(0, 2)) if ((await list((pt ? 'onde assistir ' : 'where can i watch ') + name)).some(x => x.startsWith(pt ? 'Onde assistir ' + name : 'Where can I watch ' + name))) errors.push(tag + ': asks where to watch ' + name + ', with nothing to offer');
    // The page behind stays whole while a question is half typed, and a name
    // still narrows it.
    for (const q of pt ? ['o que', 'quando', 'quando se', 'onde', 'quem', 'quais', 'por que'] : ['what', 'what is the v', 'when', 'when does ', 'when does thor', 'where', 'who', 'which titles is', 'how', 'how many e']) {
      await o.ask(q, 300); const p = await pageNow(o);
      if (p.cards !== start.cards || p.empty) errors.push(tag + ' "' + q + '": the page behind went from ' + start.cards + ' cards to ' + p.cards + (p.empty ? ', emptied' : ''));
    }
    await o.ask(pt ? 'thor' : 'what if', 500);
    const narrowed = await pageNow(o);
    if (narrowed.cards >= start.cards) errors.push(tag + ': a name no longer narrows the page (' + narrowed.cards + ')');
    // Enter while half typed opens nothing and leaves the text and the list.
    for (const q of pt ? ['o que', 'quando se passa thor: r'] : ['what', 'when', 'when does thor', 'who plays', 'what is the']) {
      await o.ask(q); const before = await o.rows(), at = o.page.url();
      await o.box.press('Enter'); await o.page.waitForTimeout(150);
      if (o.page.url() !== at || JSON.stringify(await o.rows()) !== JSON.stringify(before) || await o.box.inputValue() !== q || await o.page.locator('[data-explainer]').count()) errors.push(tag + ' "' + q + '": Enter did something while the question is half typed');
    }
    // Nothing found waits while a question can still be completed.
    await o.ask(pt ? 'o que é a' : 'what is the', 1700);
    if (await o.page.locator('.ss-nothing').count()) errors.push(tag + ': nothing found shows under a half-typed question');
    errors.push(...o.errors.map(e => tag + ': ' + e)); await o.ctx.close();
  };
  // First watch meets no one new before a name is typed; a title marked Seen
  // brings its people in.
  const known = async (mode, seen) => {
    const o = await open(pref('en', mode, seen)), tag = 'who, ' + mode + ' ' + seen.join();
    const list = async q => { await o.ask(q); return (await texts(o)).join('\\n'); };
    for (const q of ['who', 'who plays', 'who plays h', 'who plays s', 'which', 'which titles is s', 'which titles is h']) {
      const got = await list(q);
      if (!seen.length && /He Who Remains|Sylvie/.test(got)) errors.push(tag + ' "' + q + '" gives away ' + got);
    }
    if (seen.length !== +/Sylvie/.test(await list('which titles is s'))) errors.push(tag + ': "which titles is s": ' + await list('which titles is s'));
    if (seen.length !== +/Is Sylvie a Loki/.test(await list('is syl'))) errors.push(tag + ': "is syl": ' + await list('is syl'));
    if (seen.length !== +/What is the Void/.test(await list('what is the v'))) errors.push(tag + ': "what is the v": ' + await list('what is the v'));
    errors.push(...o.errors.map(e => tag + ': ' + e)); await o.ctx.close();
  };
  // Where each kind lands, by the arrows and Enter.
  const lands = async (opts, tag, fromGuides) => {
    for (const [q, look, recent] of [['when does thor', () => { const e = document.activeElement; return e.matches('.story-year.detail') && /2010/.test(e.textContent); }, 't:thor'],
      ['where can i watch thor', () => { const e = document.activeElement; return e.matches('.td-acc-watch .td-acc-btn') && e.getAttribute('aria-expanded') === 'true'; }, 't:thor'],
      ['which titles is thor', () => document.activeElement.id === 'c-panel-titles', 'c:thor'],
      ['who plays tho', () => [...document.querySelectorAll('.c-panel :is(h1, h2)')].some(e => e.textContent === 'Thor' && e.getClientRects().length), 'c:thor']]) {
      const o = await open(pref('en', 'rewatch') + region('US'), opts);
      if (fromGuides) { await o.page.locator('[role=tab]:visible, button:visible, a:visible').filter({ hasText: /^Guides$/ }).first().click(); await o.page.waitForURL(/guides/); await o.page.waitForTimeout(400); await o.box.click(); }
      await o.ask(q); await o.box.press('ArrowDown'); await o.box.press('Enter');
      const ok = await o.page.waitForFunction(look, null, { timeout: 6000 }).then(() => true, () => false);
      await o.page.waitForTimeout(500);
      if (!ok || !await o.page.evaluate(look)) errors.push(tag + ' "' + q + '": did not land on the answer, but on ' + await o.page.evaluate(() => document.activeElement.outerHTML.slice(0, 160)));
      const box = await o.page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: innerHeight }; });
      if (box.top < 0 || box.bottom > box.h) errors.push(tag + ' "' + q + '": the answer is off the screen: ' + JSON.stringify(box));
      const kept = await o.page.evaluate(() => (JSON.parse(localStorage.getItem('mcu.searchRecent.v1') || '[]')[0] || ''));
      if (kept.split('|')[0] !== recent) errors.push(tag + ' "' + q + '": Recent keeps ' + kept);
      errors.push(...o.errors.map(e => tag + ' "' + q + '": ' + e)); await o.ctx.close();
    }
  };
  // Phones: the list ends above the keyboard, simulated by a shorter visual
  // viewport, and scrolls inside.
  const keyboard = async () => {
    const o = await open("Object.defineProperty(window.visualViewport, 'height', { get: () => window.__kb || window.innerHeight });" + pref('pt-BR', 'first') + region('BR'), MOBILE);
    await o.page.evaluate(() => { window.__kb = 320; window.visualViewport.dispatchEvent(new Event('resize')); });
    await o.ask('quando');
    const fit = await o.page.evaluate(() => { const p = document.querySelector('.ss-pop'), r = p.getBoundingClientRect(); return { bottom: Math.round(r.bottom), scrolls: p.scrollHeight > p.clientHeight, side: p.scrollWidth - p.clientWidth, cut: [...p.querySelectorAll('.ss-main')].filter(x => x.scrollWidth > x.clientWidth + 1).length }; });
    if (fit.bottom > 320 || !fit.scrolls || fit.side > 0 || fit.cut) errors.push('phone keyboard: ' + JSON.stringify(fit));
    errors.push(...o.errors); await o.ctx.close();
  };
  // An Explainer found by an Earth: where it opens. want: the anchor's id.
  const { EVERY_EARTH, chapterPlaces } = await load('src/data/every-earth-data.ts');
  const numbered = EVERY_EARTH.chapters.flatMap(c => chapterPlaces(c.blocks)).filter(p => /^(Earth-)?[0-9]/.test(p.n.en));
  const earthAt = async (opts, lang, mode, cases, tag) => {
    const o = await open(pref(lang, mode), opts);
    for (const [q, id, want] of cases) {
      const label = tag + ' "' + q + '" in ' + id;
      if (!(await o.box.isVisible().catch(() => false))) await o.page.locator('button[aria-label*="earch"]:visible, button[aria-label*="uscar"]:visible, button[aria-label*="esquisa"]:visible').first().click();
      await o.box.click(); await o.ask(q, 250);
      const title = EXPLAINERS.find(e => e.id === id).title[lang];
      const row = o.page.locator('.ss-item[data-kind="explainer"]', { hasText: title });
      if (!(await row.count())) { errors.push(label + ': no row'); continue; }
      await row.first().click();
      await o.page.waitForFunction(id => { const p = document.querySelector('[data-explainer="' + id + '"]'); return p && p.contains(document.activeElement); }, id, { timeout: 6000 }).catch(() => {});
      await o.page.waitForTimeout(1000);
      const got = await o.page.evaluate(([id, want]) => {
        const p = document.querySelector('[data-explainer="' + id + '"]'), a = document.activeElement;
        if (!p) return { page: location.pathname };
        const el = want ? document.getElementById(want) : null, r = el && el.getBoundingClientRect(), t = p.getBoundingClientRect().top;
        return { found: !!el, focused: !!el && el.contains(a), near: want ? !!r && r.top - t > -4 && (r.top - t < 60 || p.scrollTop + p.clientHeight > p.scrollHeight - 4) : p.scrollTop < 4, off: r ? Math.round(r.top - t) : p.scrollTop, focus: a.textContent.slice(0, 40) };
      }, [id, want]);
      if (!got.near || (want && !got.focused)) errors.push(label + ': not at ' + (want || 'the top') + ': ' + JSON.stringify(got));
    }
    errors.push(...o.errors.map(e => tag + ': ' + e)); await o.ctx.close();
  };
  const E = 'marvels-earths', M = 'multiverse-explained';
  const posters = async () => {
    const o = await open(pref('en', 'rewatch'));
    for (const ex of EXPLAINERS) {
      await o.ask(ex.title.en, 250);
      const n = await o.page.locator('.ss-item[data-kind="explainer"]', { hasText: ex.title.en }).first().locator('.ss-thumb > span > *').count();
      if (n !== 2) errors.push('the row for ' + ex.id + ' shows ' + n + ' posters, not 2');
    }
    errors.push(...o.errors); await o.ctx.close();
  };
  const all = numbered.map(p => [p.n.en.replace('Earth-', 'Earth '), E, 'ex-earth-' + p.at]);
  out.earths = all.length;
  const earths = async () => {
    const third = Math.ceil(all.length / 3);
    await Promise.all([
      posters(),
      ...[0, 1, 2].map(i => earthAt(DESKTOP, 'en', 'rewatch', all.slice(i * third, (i + 1) * third), 'earths')),
      earthAt(DESKTOP, 'en', 'rewatch', [['838', M, 'ex-glimpse-838'], ['828', M, 'ex-earth-828'], ['every earth', E, null], ['todas as terras', E, null], ['guide to marvel', E, null]], 'earths, others'),
      earthAt(DESKTOP, 'en', 'first', [['Earth 1127', E, 'ex-ch-5'], ['Earth 1438', E, 'ex-earth-1438'], ['Earth 62533', E, 'ex-earth-62533']], 'earths, First watch'),
      earthAt(MOBILE, 'pt-BR', 'rewatch', [['Terra 62533', E, 'ex-earth-62533'], ['Terra 828', E, 'ex-earth-828']].filter(c => numbered.some(p => 'ex-earth-' + p.at === c[2])), 'earths, phone'),
    ]);
  };
  if (OPENING_WORDS.length !== 14) errors.push('an opening word was added or removed: cover it here');
  await earths();
  await Promise.all([typing('en', 'first'), typing('en', 'rewatch'), typing('pt-BR', 'first'), known('first', []), known('first', ['loki-s1']), lands(DESKTOP, 'desktop'), lands(DESKTOP, 'desktop, from Guides', true), lands(MOBILE, 'phone'), keyboard()]);
  }

  await browser.close(); server.close();
  console.log(JSON.stringify({ ...out, errors }, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
`);
