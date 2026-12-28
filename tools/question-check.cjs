#!/usr/bin/env node
// Question check: keeps search's questions current as content and features
// change (Notion "Search: keep the questions current as content and features
// change"; docs/STANDARDS.md, "Search questions", says who does what with it).
//
//   node tools/question-check.cjs                  against production (origin/main)
//   node tools/question-check.cjs --since <commit> against any other commit
//   node tools/question-check.cjs --links          only part 1 (qa/test-searchask.js runs it)
//   node tools/question-check.cjs --all            also list better matches that aren't new
//
// It only reads: no network, no browser, no AI. An agent reads the report and
// proposes the changes; Andre approves them. Exits 1 when something needs
// doing, 0 when nothing does.
//
// 1. Missing or broken: an Explainer or watch guide with no question (or none
//    First watch may show), a question that opens something that's gone, a
//    language missing, a written question that doesn't lead to itself.
// 2. Better matches: a question whose words now fit another page better than
//    the one it opens, by the pages' own text: guides for what to watch,
//    Explainers for the rest. It counts words, so it can be wrong: decide,
//    then change the question or add it to SETTLED.
// 3. Changed answers: what each written and saved question (the saved ones are
//    qa/search-questions.json) led to at that commit and leads to now, in
//    Rewatching and First watch. For Andre to see; they don't fail the check.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');
const ts = require('typescript');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const LINKS = args.includes('--links'), ALL = args.includes('--all');
const at = args.indexOf('--since');
const SINCE = at < 0 ? 'origin/main' : args[at + 1];
const LANGS = ['en', 'pt-BR'];

/** Better matches somebody decided against: the text or question id, the page
 *  it was compared with, and why it stays. */
const SETTLED = [
  // The words "MCU" and "o que" only: magic isn't about what counts as the MCU.
  { of: 'what-counts', over: 'explainer how-magic-works' },
];
/** How much better another page has to fit before it's worth a look. */
const CLEARLY = 1.25;

// ---- The site's data and its reading of questions, now or at a commit ------
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64e6, stdio: ['ignore', 'pipe', 'ignore'] });
function site(ref) {
  const prefix = ref ? git('rev-parse', '--show-prefix').trim() : '';
  const read = (rel) => (ref ? git('show', `${ref}:${prefix}${rel}`) : fs.readFileSync(path.join(ROOT, rel), 'utf8'));
  const window = { MCU_LOCALES: {} };
  const context = vm.createContext({ window, console, Date, Intl, URL });
  const cache = new Map();
  const load = (rel) => {
    if (cache.has(rel)) return cache.get(rel).exports;
    const module = { exports: {} };
    cache.set(rel, module);
    let code = read(rel);
    if (rel.endsWith('.ts')) code = ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
    const req = (id) => load(path.posix.join(path.posix.dirname(rel), id.replace(/\.ts$/, '') + '.ts'));
    vm.runInContext('(function(module, exports, require){' + code + '\n})', context, { filename: rel })(module, module.exports, req);
    return module.exports;
  };
  ['locales/en.js', 'locales/pt-BR.js', 'watch-data.js', 'src/lib/in-theaters.ts', 'src/data/data.ts', 'src/data/guides.ts'].forEach(load);
  const { EXPLAINERS } = load('src/data/explainers-data.ts');
  // A commit from before search answered questions has pages and no list.
  let Q = null, A = null;
  try { Q = load('src/data/search-questions.ts'); A = load('src/lib/search-ask.ts'); } catch (e) { if (!ref) throw e; Q = A = null; }
  let HERO = {};
  try { HERO = load('src/data/hero-names.ts').HERO_NAMES; } catch (e) { if (!ref) throw e; }
  return { EXPLAINERS, HERO, GUIDES: window.GUIDES, TITLES: window.TITLES, CHARACTERS: window.CHARACTERS, PT: window.MCU_LOCALES['pt-BR'], Q, A };
}

// What search answers, as ssBegun and ssAsk do in src/app/search-suggest.tsx
// (which adds what ordinary search finds by name). Part 1 compares it with the
// saved questions, so the two can't drift apart.
function reader(S) {
  if (!S.Q) return () => [];
  const { SEARCH_QUESTIONS: list, QUESTION_TOPICS, QUESTION_ORDER } = S.Q, A = S.A;
  const find = (id) => list.find((x) => x.id === id);
  const names = [...S.TITLES.flatMap((t) => [t.title, S.PT.titles[t.id]]), ...Object.entries(S.CHARACTERS).flatMap(([id, c]) => [c.name, (S.PT.characters || {})[id], c.actor, ...(S.HERO[id] || []).flatMap((h) => [h.en, h['pt-BR']])])].filter(Boolean).map(A.askName);
  return (text, first) => {
    const show = (ids) => [...new Set(ids)].filter((id) => find(id) && !(first && (find(id).needs || []).length));
    const begun = (start) => (start ? QUESTION_ORDER.filter((id) => find(id) && A.askBegins(start, find(id))) : []);
    const topic = A.askTopic(text), typed = begun(A.askStart(text));
    if (typed.length && (!topic || typed.some((id) => find(id).guide))) return show(typed);
    const guide = A.askGuide ? A.askGuide(text, list) : null;
    const run = A.askNameIn(text, names, topic || (guide && 'order'));
    if (guide && !(run && run.length > guide.words.length)) return show([guide.id, ...(topic ? QUESTION_TOPICS[topic] : []), S.Q.GUIDE_NEXT]);
    if (run) return ['the name “' + run.join(' ') + '”'];
    return show(topic ? QUESTION_TOPICS[topic] : begun(A.askAnyStart(text)));
  };
}

// ---- Pages, as words ---------------------------------------------------------
const NOW = site(null);
const GROUPS = new Map(Object.entries(NOW.Q.QUESTION_WORDS).flatMap(([g, ws]) => ws.split(' ').map((w) => [w, g])));
// Every page is about the MCU, so the word says nothing of which one.
const SKIP = new Set([...NOW.Q.FILLER_WORDS.split(/\s+/), ...NOW.Q.QUESTION_WORDS.mcu.split(' ')]);
/** A text's words that say something; those that mean the same are one. */
const words = (s) => NOW.A.askWords(s.replace(/['’]s\b/g, '')).filter((w) => !SKIP.has(w)).map((w) => (/^\d+$/.test(w) ? w : GROUPS.get(w) || w.replace(/s$/, '')));
/** Every text in a piece of data, in one language. */
function texts(o, lang, out = []) {
  if (!o || typeof o !== 'object') return out;
  if (typeof o.en === 'string' && typeof o['pt-BR'] === 'string') out.push(o[lang]);
  else Object.entries(o).forEach(([k, v]) => k !== 'phases' && texts(v, lang, out));
  return out;
}
function pages(S, lang) {
  const list = S.EXPLAINERS.map((e) => ({ key: 'explainer ' + e.id, title: e.title[lang], heads: [e.title, e.dek, e.promo, ...e.chapters.map((c) => c.title)].map((x) => x[lang]), body: texts(e, lang), chapters: e.chapters }))
    .concat(S.GUIDES.map((g) => ({ key: 'guide ' + g.id, title: g.name[lang], heads: [g.name, g.short, g.blurb].map((x) => x[lang]), body: texts(g, lang) })));
  for (const p of list) {
    p.count = new Map();
    const add = (t, n) => words(t).forEach((w) => p.count.set(w, (p.count.get(w) || 0) + n));
    p.body.forEach((t) => add(t, 1));
    p.heads.forEach((t) => add(t, 4));
    p.named = new Set(words(p.title));
    p.length = [...p.count.values()].reduce((a, b) => a + b, 0);
  }
  const mean = list.reduce((a, p) => a + p.length, 0) / list.length;
  // BM25: a word counts more when few pages have it, and in a page that is
  // mostly about it. One in the page's title counts again, or a word every
  // page uses ("Earth") would never tell the page about it from the rest.
  const score = (p, ws) => [...new Set(ws)].reduce((a, w) => {
    const n = p.count.get(w) || 0, has = list.filter((x) => x.count.get(w)).length;
    return n ? a + (p.named.has(w) ? 1 : 0) + Math.log(1 + (list.length - has + 0.5) / (has + 0.5)) * (n * 2.2) / (n + 1.2 * (0.25 + 0.75 * p.length / mean)) : a;
  }, 0);
  return { list, score };
}
/** Words every question about watching shares: they say nothing of which guide. */
const ASKING = new Set(['watch', 'order', 'first', 'film', 'story', 'historia', 'conhecer', 'meet', 'follow', 'acompanhar', 'like', 'gosto', 'side', 'lado']);
/** What to watch is a guide's to answer; anything else an Explainer's. */
const aboutWatching = (x) => !!x.guide || x.id === NOW.Q.GUIDE_NEXT;
const where = (x) => (x.guide ? 'guide ' + x.guide : 'explainer ' + x.explainer);

const todo = [], need = (area, what) => todo.push({ area, what });
const { SEARCH_QUESTIONS: LIST } = NOW.Q;
const byId = new Map(LIST.map((x) => [x.id, x]));
const SAVED = JSON.parse(fs.readFileSync(path.join(ROOT, 'qa/search-questions.json'), 'utf8')).typed;
const read = reader(NOW);

// ---- 1. Missing or broken ------------------------------------------------------
for (const [kind, all, file] of [['Explainer', NOW.EXPLAINERS, 'explainer'], ['guide', NOW.GUIDES, 'guide']]) for (const page of all) {
  const own = LIST.filter((x) => x[file] === page.id), name = (page.title || page.name).en;
  if (!own.length) need('No question', `${kind} “${name}” (${page.id}) has no question in src/data/search-questions.ts`);
  else if (own.every((x) => (x.needs || []).length)) need('No question', `${kind} “${name}” (${page.id}) has no question First watch may show`);
}
const titles = new Set(NOW.TITLES.map((t) => t.id));
if (byId.size !== LIST.length) need('Broken', 'two questions share an id');
for (const x of LIST) {
  const ex = NOW.EXPLAINERS.find((e) => e.id === x.explainer), guide = NOW.GUIDES.find((g) => g.id === x.guide);
  for (const lang of LANGS) if (!x.q[lang]) need('Broken', `${x.id} has no ${lang} text`);
  if (!!x.explainer === !!x.guide) need('Broken', `${x.id} has to open one Explainer or one guide`);
  else if (x.explainer && !ex) need('Broken', `${x.id} opens an Explainer that isn’t there: ${x.explainer}`);
  else if (x.guide && !guide) need('Broken', `${x.id} opens a guide that isn’t there: ${x.guide}`);
  else if (x.chapter && !(ex && ex.chapters[x.chapter - 1])) need('Broken', `${x.id} opens chapter ${x.chapter}, which ${where(x)} doesn’t have`);
  for (const id of x.needs || []) if (!titles.has(id)) need('Broken', `${x.id} waits for a title that isn’t there: ${id}`);
  for (const lang of LANGS) if (x.q[lang]) {
    const got = read(x.q[lang], false)[0];
    if (got !== x.id) need('Broken', `${x.id}: typing “${x.q[lang]}” leads to ${got || 'nothing'}`);
  }
}
for (const [from, ids] of [...Object.entries(NOW.Q.QUESTION_TOPICS).map(([t, ids]) => ['topic ' + t, ids]), ['QUESTION_ORDER', NOW.Q.QUESTION_ORDER], ['QUESTIONS_TO_TRY', NOW.Q.QUESTIONS_TO_TRY], ['QUESTION_NEXT', Object.entries(NOW.Q.QUESTION_NEXT).flat()], ['GUIDE_NEXT', [NOW.Q.GUIDE_NEXT]]]) {
  for (const id of ids) if (!byId.has(id)) need('Broken', `${from} names a question that isn’t there: ${id}`);
}
for (const lang of LANGS) for (const [text, lead] of SAVED[lang]) {
  const got = read(text, false)[0];
  if (got !== lead) need('Broken', `saved question “${text}” leads to ${got || 'nothing'}, not ${lead} (qa/search-questions.json)`);
}

// Every numbered Earth on the Earths page answers "What is Earth-N?".
for (const n of NOW.Q.EARTH_NUMBERS) for (const text of [`What is Earth-${n}?`, `O que é a Terra-${n}?`]) {
  const got = read(text, false)[0];
  if (!byId.has(got)) need('Broken', `“${text}” leads to ${got || 'nothing'}`);
}

// ---- 2 and 3. Better matches, and changed answers ------------------------------
const fits = [], older = [], changed = [];
let ref = null;
if (!LINKS) {
  try { ref = git('rev-parse', '--short', SINCE + '^{commit}').trim(); } catch (e) { console.error(`No commit "${SINCE}" here: git fetch, or pass --since <commit>`); process.exit(2); }
  const THEN = site(ref), before = reader(THEN);
  const wasById = new Map((THEN.Q ? THEN.Q.SEARCH_QUESTIONS : []).map((x) => [x.id, x]));
  for (const lang of LANGS) {
    const now = pages(NOW, lang), then = pages(THEN, lang);
    const asked = LIST.map((x) => ({ text: x.q[lang], id: x.id })).concat(SAVED[lang].map(([text]) => ({ text, id: null })));
    for (const { text, id } of asked) {
      const lead = byId.get(id || read(text, false)[0]);
      const ws = lead ? words(text).filter((w) => !aboutWatching(lead) || !ASKING.has(w)) : [];
      if (ws.length) {
        const better = (P) => {
          const own = P.list.find((p) => p.key === where(lead)), mine = own ? P.score(own, ws) : 0;
          const best = P.list.filter((p) => p === own || p.key.startsWith(aboutWatching(lead) ? 'guide' : 'explainer')).map((p) => ({ p, s: P.score(p, ws) })).sort((a, b) => b.s - a.s)[0];
          return best && best.p !== own && best.s > mine * CLEARLY ? best.p : null;
        };
        const best = better(now);
        if (best && !SETTLED.some((s) => (s.of === lead.id || s.of === text) && s.over === best.key)) {
          const was = better(then);
          (was && was.key === best.key ? older : fits).push(`“${text}” opens ${where(lead)}; its words fit ${best.key} better (“${best.title}”)`);
        }
      }
      const say = (S, list) => list.slice(0, 2).map((q) => { const x = S.get(q); return x ? `${x.q[lang]} [${where(x)}${x.chapter ? ', chapter ' + x.chapter : ''}]` : q; }).join(' · ') || 'nothing';
      for (const first of [false, true]) {
        const a = THEN.Q ? say(wasById, before(text, first)) : 'nothing', b = say(byId, read(text, first));
        if (a !== b && !(first && changed.some((c) => c.text === text && c.a === a && c.b === b))) changed.push({ text, first, a, b, fresh: !!id && !wasById.has(id) });
      }
    }
  }
}

// ---- The report ----------------------------------------------------------------
const out = [], say = (s = '') => out.push(s);
say(`# Question check · ${LIST.length} questions, ${NOW.EXPLAINERS.length} Explainers, ${NOW.GUIDES.length} guides${ref ? ` · since ${SINCE} (${ref})` : ''}`);
say();
say(`## Missing or broken (${todo.length})`);
say();
if (!todo.length) say('Nothing.');
for (const area of [...new Set(todo.map((x) => x.area))]) { say(`**${area}**`); todo.filter((x) => x.area === area).forEach((x) => say('- ' + x.what)); say(); }
if (!LINKS) {
  say();
  say(`## Better matches to decide on (${fits.length})`);
  say();
  if (!fits.length) say('Nothing new.');
  fits.forEach((x) => say('- ' + x));
  if (older.length) { say(); say(`${older.length} more were already so at ${ref}${ALL ? ':' : ' (--all lists them).'}`); if (ALL) older.forEach((x) => say('- ' + x)); }
  const fresh = changed.filter((c) => c.fresh && !c.first), rest = changed.filter((c) => !c.fresh);
  say();
  say(`## Changed answers (${rest.length}), for Andre to see`);
  say();
  if (!rest.length) say('Nothing.');
  rest.forEach((c) => { say(`- “${c.text}”${c.first ? ' (First watch)' : ''}`); say(`  was: ${c.a}`); say(`  now: ${c.b}`); });
  say();
  say(`## New questions (${fresh.length}), to approve in both languages`);
  say();
  if (!fresh.length) say('None.');
  fresh.forEach((c) => say(`- ${c.b.split(' · ')[0]}`));
}
console.log(out.join('\n'));
process.exitCode = todo.length || fits.length ? 1 : 0;
