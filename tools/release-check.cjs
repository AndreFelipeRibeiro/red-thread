#!/usr/bin/env node
// Release-day check (Notion "Release-day check: keep title counts, guides,
// social images and page metadata current when a title comes out"; the
// release-day skill says when to run it and what to do with the report).
//
//   node tools/release-check.cjs                     everything, as of today
//   node tools/release-check.cjs friendly-spidey-s2  one title, and what it touches
//   node tools/release-check.cjs <id> --today 2027-01-13   as if it were that day
//   node tools/release-check.cjs --copy              only what a computer can decide
//                                                    about the copy (2 to 4 below):
//                                                    qa/test-copycurrent.js runs it
//   node tools/release-check.cjs --numbers           also list every other number
//                                                    written by hand in the copy
//
// It only reads. It lists what needs a person or a command, each with its
// file, then what follows the data without anyone. Exits 1 when something
// needs doing, 0 when nothing does. No network, no browser: a few seconds.
//
// What it looks at:
//   1. the data a title gains when it comes out (runtime, ratings, story year,
//      where to watch, poster, synopsis);
//   2. counts typed into copy, against the data (COUNTS below);
//   3. guides: the stops and hours their text states, against their stops;
//   4. sentences that still speak of a released title as coming, and release
//      days in the copy that aren't the title's (Brazil's day in Portuguese),
//      and guides called by a name a dated state has changed;
//   5. guides and explainers a title may belong in;
//   6. the Figma places that carry a count, which it can't read: listed;
//   7. Marvel's official timeline, as last read (docs/official-timeline.json),
//      against the catalog: a title on one and not the other, and a reading
//      that has gone old.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ts = require('typescript');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const TODAY = flag('--today') || new Date().toLocaleDateString('en-CA');
if (!/^\d{4}-\d{2}-\d{2}$/.test(TODAY)) { console.error('--today takes a day, YYYY-MM-DD'); process.exit(2); }
const ONLY = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--today') || null;
const NUMBERS = args.includes('--numbers');
const COPY_ONLY = args.includes('--copy');

// ---- The data, run as the app runs it, with the clock on TODAY ------------
let NOW = new Date(TODAY + 'T12:00:00').getTime();
class FixedDate extends Date {
  constructor(...a) { if (a.length) super(...a); else super(NOW); }
  static now() { return NOW; }
}
const window = { MCU_LOCALES: {} };
const context = vm.createContext({ window, console, Date: FixedDate, Intl, URL });
const cache = new Map();
function load(rel) {
  const file = path.join(ROOT, rel);
  if (cache.has(file)) return cache.get(file).exports;
  const module = { exports: {} };
  cache.set(file, module);
  let code = fs.readFileSync(file, 'utf8');
  if (/\.ts$/.test(file)) {
    code = ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
  }
  const req = (id) => load(path.relative(ROOT, path.join(path.dirname(file), id.replace(/\.ts$/, '') + '.ts')));
  vm.runInContext('(function(module, exports, require){' + code + '\n})', context, { filename: rel })(module, module.exports, req);
  return module.exports;
}
load('locales/en.js'); load('locales/pt-BR.js'); load('watch-data.js');
load('src/lib/in-theaters.ts'); load('src/data/data.ts');
load('src/data/guides.ts'); load('src/data/media-data.ts');
const X = load('src/data/explainers-data.ts');
const O = load('src/data/outside-data.ts');
const { TITLES, CHARACTERS, GUIDES, MEDIA, WATCH } = window;
const EN = window.MCU_LOCALES.en, PT = window.MCU_LOCALES['pt-BR'];
const SOURCES = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/CATALOG-SOURCES.json'), 'utf8')).titles;
const byId = Object.fromEntries(TITLES.map((t) => [t.id, t]));
if (ONLY && !byId[ONLY]) { console.error(`No title "${ONLY}" in src/data/data.ts`); process.exit(2); }

const dayIn = (t, lang) => (lang === 'pt-BR' && PT.releases && PT.releases[t.id]) || t.release;
const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '');
const isOut = (t, lang = 'en') => isDay(dayIn(t, lang)) && dayIn(t, lang) <= TODAY;
const nameIn = (t, lang) => (lang === 'pt-BR' ? (PT.titles[t.id] || t.title) : t.title).replace(/^\*/, '');

const todo = [];
const need = (area, file, what) => todo.push({ area, file, what });
const files = new Map();
const text = (rel) => { if (!files.has(rel)) files.set(rel, fs.readFileSync(path.join(ROOT, rel), 'utf8')); return files.get(rel); };
/** "file:line" of a string's first words, for a link that opens on it. */
function at(rel, s) {
  const src = text(rel);
  for (const n of [s.length, 70, 40, 20]) {
    const bit = s.slice(0, n);
    for (const form of [bit, bit.replace(/'/g, "\\'"), bit.replace(/\n/g, '\\n')]) {
      const i = src.indexOf(form);
      if (i >= 0) return rel + ':' + src.slice(0, i).split('\n').length;
    }
  }
  // Every Earth's text is read as one of the explainers and lives in its own file.
  return rel === 'src/data/explainers-data.ts' && text('src/data/every-earth-data.ts').includes(s.slice(0, 40).replace(/'/g, "\\'")) ? at('src/data/every-earth-data.ts', s) : rel;
}

// ---- Every piece of copy, with where it lives ------------------------------
const COPY = [];   // { file, lang, s }
function walk(rel, o, seen = new Set()) {
  if (!o || typeof o !== 'object' || seen.has(o)) return;
  seen.add(o);
  if (typeof o.en === 'string' && typeof o['pt-BR'] === 'string') {
    for (const lang of ['en', 'pt-BR']) COPY.push({ file: rel, lang, s: o[lang] });
    return;
  }
  for (const [k, v] of Object.entries(o)) {
    if (k === 'phases') continue;   // a guide's dated states: read through its getters, as of TODAY
    walk(rel, v, seen);
  }
}
X.EXPLAINERS.forEach((e) => walk('src/data/explainers-data.ts', e));
walk('src/data/explainers-data.ts', X.COMING_SOON);
GUIDES.forEach((g) => walk('src/data/guides.ts', g));
// Search's questions, which can name a guide or a title.
walk('src/data/search-questions.ts', load('src/data/search-questions.ts').SEARCH_QUESTIONS.map((x) => x.q));
walk('src/data/outside-data.ts', [O.OUTSIDE_WORKS, O.OUTSIDE_CHARACTERS, O.OUTSIDE_EARTHS]);
for (const [lang, L] of [['en', EN], ['pt-BR', PT]]) {
  const rel = `locales/${lang}.js`;
  const strings = (o) => Object.values(o || {}).forEach((v) => {
    if (typeof v === 'string') COPY.push({ file: rel, lang, s: v });
    else if (v && typeof v === 'object') strings(v);
  });
  strings(L.strings || L.ui); strings(L.synopses); strings(L.storyNotes);
}
// Quoted text in the files that write page text for search and assistants.
for (const rel of ['src/share-card/site-files.ts', 'src/share-card/explainer-pages.ts', 'src/share-card/page-text.ts', 'index.html']) {
  const src = text(rel).replace(/^\s*(\/\/|\*|\/\*).*$/gm, '');
  for (const m of src.matchAll(/(['"`])((?:(?!\1)[^\\\n]|\\.){25,})\1/g)) COPY.push({ file: rel, lang: 'en', s: m[2] });
}

// ---- 1. What a title gains when it comes out -------------------------------
const has = (o, k) => o && o[k] !== undefined && o[k] !== null;
for (const t of COPY_ONLY ? [] : TITLES) {
  if (ONLY && t.id !== ONLY) continue;
  const name = nameIn(t, 'en');
  if (!isDay(t.release) && t.release < TODAY.slice(0, 7)) need('Title data', at('src/data/data.ts', `id: '${t.id}'`), `${name}: its release is still only the month ${t.release}, which has passed`);
  if (!isOut(t)) continue;
  const gone = [];
  if (!has(t, 'runtime')) gone.push('runtime (`node tools/refresh-runtimes.cjs`)');
  if (!has(t, 'imdb')) gone.push('IMDb rating (`IMDB_RATINGS`)');
  // Rotten Tomatoes doesn't score the Marvel One-Shots.
  if (!has(t, 'rt') && t.type !== 'short') gone.push('Rotten Tomatoes score (`RT_SCORES`)');
  if (!t.story) gone.push('`story`, the year it happens');
  if (gone.length) need('Title data', at('src/data/data.ts', `id: '${t.id}'`), `${name} is out and has no ${gone.join(', no ')}`);
  if (!MEDIA.posters[t.id]) need('Title data', 'src/data/media-data.ts', `${name}: no poster`);
  if (!WATCH.ids[t.id]) need('Title data', 'watch-data.js', `${name}: no where to watch (\`node tools/refresh-watch.cjs\`)`);
  for (const [lang, L] of [['en', EN], ['pt-BR', PT]]) if (!(L.synopses || {})[t.id]) need('Title data', `locales/${lang}.js`, `${name}: no synopsis`);
  const src = SOURCES[t.id];
  if (!src) need('Title data', 'docs/CATALOG-SOURCES.json', `${name}: no sources`);
  else if (/unreleased/i.test(src.ratingStatus || '')) need('Title data', at('docs/CATALOG-SOURCES.json', `"${t.id}": {`), `${name}: its sources still say "${src.ratingStatus}"`);
}

// ---- 2. Counts typed into copy ----------------------------------------------
const WORDS = {
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'],
  'pt-BR': ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove', 'vinte'],
};
const TENS = {
  en: ['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'],
  'pt-BR': ['vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'],
};
const num = (w, lang) => {
  if (/^\d+$/.test(w)) return +w;
  const s = w.toLowerCase();
  if (s === 'uma') return 1;
  if (s === 'duas') return 2;
  // "sixty-two", "sessenta e dois"
  const [ten, one] = s.split(/-| e /), t = TENS[lang].indexOf(ten);
  if (t >= 0) return (t + 2) * 10 + (one ? num(one, lang) : 0);
  return WORDS[lang].indexOf(s);
};
const kinds = (list) => ({ all: list.length, film: list.filter((t) => t.type === 'film').length, series: list.filter((t) => t.type === 'series').length, special: list.filter((t) => t.type === 'special').length, short: list.filter((t) => t.type === 'short').length });
const ALL = kinds(TITLES);
const people = Object.keys(CHARACTERS).length;
const works = O.OUTSIDE_WORKS.length, lines = X.STUDIO_LINES.length;
const lastYear = Math.max(...TITLES.map((t) => t.year));
const withPeter = TITLES.filter((t) => X.SPIDER_MAN.index.some((i) => i.earth === t.reality) && t.cast.includes(X.SPIDER_MAN.subject.char)).length;
const EX = 'src/data/explainers-data.ts';
const sacred = TITLES.filter((t) => t.reality === '616').length, earths = X.MULTIVERSE.index.length;
const fox = O.OUTSIDE_WORKS.filter((w) => w.line === 'fox-x-men').length;
const N = '(\\d+|[A-Za-zêÊ]+)', TENFOLD = '(\\d+|[A-Z][a-z]+(?:-[a-z]+| e [a-zê]+)?)';
/** Each typed count: where, the words around it, and what the data says. A
 *  pattern that matches nothing is reported, so a rewrite can't hide one. */
const COUNTS = [
  { what: 'MCU titles', file: EX, want: [ALL.all], en: `MCU’s ${N} (?:films and shows|titles)`, 'pt-BR': `[Oo]s ${N} (?:filmes e séries|títulos) do MCU` },
  { what: 'MCU titles', file: EX, want: [ALL.all], en: `the ${N} titles this explainer counts`, 'pt-BR': `São os ${N} títulos que este explicativo conta` },
  { what: 'MCU titles, last year announced', file: EX, want: [ALL.all, lastYear], en: `Red Thread counts ${N} titles so far: films, series, specials and shorts, including the ones dated through (\\d+)`, 'pt-BR': `O Red Thread conta ${N} títulos até agora: filmes, séries, especiais e curtas, incluindo os que já têm data até (\\d+)` },
  { what: 'works outside the MCU, studio lines', file: EX, want: [works, lines], en: `then ${N} more from ${N} other studio lines`, 'pt-BR': `depois mais ${N} de ${N} outras linhas` },
  { what: 'studio lines, works outside the MCU', file: EX, want: [lines, works], en: `${N} other studio lines have made ${N} films and series`, 'pt-BR': `${N} outras linhas de estúdio fizeram ${N} filmes e séries` },
  { what: 'Earths the MCU is set on', file: EX, want: [X.MULTIVERSE.index.length], en: `are set on ${N} Earths`, 'pt-BR': `se passam em ${N} Terras` },
  { what: 'titles with a Peter Parker of their own', file: EX, want: [withPeter], en: `stories of their own in the MCU, ${N} films and shows`, 'pt-BR': null },
  { what: 'MCU titles, Earths', file: EX, want: [ALL.all, earths], en: `MCU’s ${N} titles, released and coming, are set on ${N} Earths`, 'pt-BR': `Os ${N} títulos do MCU, lançados e por vir, se passam em ${N} Terras` },
  { what: 'titles on the Sacred Timeline', file: EX, want: [sacred], en: `${TENFOLD} of them happen on one, the Sacred Timeline`, 'pt-BR': `${TENFOLD} acontecem em uma só, a Linha do Tempo Sagrada` },
  { what: 'the other Earths, their titles', file: EX, want: [earths - 1, ALL.all - sacred], en: `The other ${N} share the remaining ${N}`, 'pt-BR': `As outras ${N} dividem os ${N} restantes` },
  { what: 'titles on the Sacred Timeline', file: EX, want: [sacred], en: `^${N} titles, starting with Iron Man`, 'pt-BR': `^${N} títulos, a começar por Homem de Ferro` },
  { what: 'Fox’s X-Men films', file: EX, want: [fox], en: `Before that, ${N} Fox films`, 'pt-BR': `Antes dele, ${N} filmes da Fox` },
  { what: 'titles', file: 'README.md', want: [ALL.all], raw: '\\*\\*(\\d+) titles\\*\\*' },
  { what: 'films, series, specials, shorts', file: 'README.md', want: [ALL.film, ALL.series, ALL.special, ALL.short], raw: '\\((\\d+) films, (\\d+) series, (\\d+) specials, (\\d+) shorts\\)' },
  { what: 'characters', file: 'README.md', want: [people], raw: '\\*\\*(\\d+) characters\\*\\*' },
  { what: 'Poster variants', file: 'docs/figma-library.md', want: [ALL.all], raw: 'one variant per catalog title id, (\\d+)' },
  { what: 'Outside poster variants, studio lines', file: 'docs/figma-library.md', want: [works, lines], raw: 'one variant per work id in Notion\'s "Marvel on screen: Works", (\\d+) in (\\d+) studio lines' },
];
let countsRight = 0;
const claimed = new Set();
for (const c of COUNTS) {
  const tries = c.raw ? [['en', c.raw, [{ s: text(c.file), file: c.file }]]]
    : ['en', 'pt-BR'].filter((l) => c[l]).map((l) => [l, c[l], COPY.filter((p) => p.file === c.file && p.lang === l)]);
  for (const [lang, re, places] of tries) {
    let hits = 0;
    const seen = new Set();
    for (const p of places) for (const m of p.s.matchAll(new RegExp(re, 'g'))) {
      hits++;
      claimed.add(p.s);
      const got = m.slice(1).map((w) => num(w, lang));
      const where = at(p.file, c.raw ? m[0] : p.s);
      if (seen.has(where + m[0])) continue;
      seen.add(where + m[0]);
      if (got.join() === c.want.join()) countsRight++;
      else need('Counts', where, `"${m[0]}" (${c.what}): the data says ${c.want.join(', ')}`);
    }
    if (!hits) need('Counts', 'tools/release-check.cjs', `no ${lang} copy matches the "${c.what}" pattern for ${c.file} any more: update COUNTS`);
  }
}

// ---- 3. What each guide says about itself -----------------------------------
let guidesRight = 0;
const HOUR = { en: new RegExp(`about ${N}(?: and a (half))? hours`, 'g'), 'pt-BR': new RegExp(`(?:cerca de|umas|quase|por volta de) ${N}(?: horas)?(?: e (meia))?(?: horas)?`, 'g') };
for (const g of GUIDES) {
  const stops = g.stops.map((s) => byId[s.id]).filter(Boolean);
  if (ONLY && !stops.some((t) => t.id === ONLY) && g.preparesFor !== ONLY && g.target !== ONLY) continue;
  const missing = g.stops.filter((s) => !byId[s.id]);
  if (missing.length) need('Guides', at('src/data/guides.ts', `id: '${g.id}'`), `${g.name.en}: stops not in the catalog (${missing.map((s) => s.id).join(', ')})`);
  if (!g.about) continue;
  const hours = stops.filter((t) => isOut(t)).reduce((a, t) => a + (t.runtime || 0), 0) / 60;
  const k = kinds(stops);
  for (const lang of ['en', 'pt-BR']) {
    const s = g.about[lang];
    const said = [...s.matchAll(HOUR[lang])].map((m) => num(m[1], lang) + (m[2] ? 0.5 : 0)).filter((n) => n > 0);
    const top = Math.max(0, ...said);
    const bad = [];
    if (top && Math.abs(top - hours) > 1) bad.push(`says about ${top} hours, its released stops take ${hours.toFixed(1)}`);
    const words = [...s.matchAll(/\d+|[A-Za-zêÊ]+/g)].map((m) => num(m[0], lang));
    if (!words.includes(k.all) && !words.includes(k.film)) bad.push(`never says its ${k.all} stops or ${k.film} films`);
    if (bad.length) need('Guides', at('src/data/guides.ts', s), `${g.name.en} (${lang}) ${bad.join('; ')}`);
    else guidesRight++;
  }
}

// ---- 4. Copy that still speaks of a released title as coming ----------------
const COMING = {
  en: /\b(comes? out|coming (?:out|soon|up)|upcoming|on the way|arrives?|(?:starts?|premieres?) (?=(?:in |on )?(?:January|February|March|April|May|June|July|August|September|October|November|December)\b)|opens? (?:on|in)\b|will (?:open|arrive|come|be)|out (?=(?:January|February|March|April|May|June|July|August|September|October|November|December)\b)|next (?:release|film)|before (?=Avengers|Your|Spider|Daredevil|X-Men|Ghost|Black))/i,
  'pt-BR': /(\bestreia (?=em)|\bchega em|vem mais por aí|próxim[oa] (?:estreia|filme|série|lançamento)|\bvai estrear|est(?:á|ão) a caminho|\bantes de (?=Vingadores|Seu Amigão|Homem|Demolidor|X-Men|Motoqueiro|Pantera))/i,
};
const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  'pt-BR': ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
};
const spoken = (iso, lang) => {
  const [y, m, d] = iso.split('-').map(Number);
  return lang === 'en' ? { day: `${MONTHS.en[m - 1]} ${d}`, year: String(y) } : { day: `${d === 1 ? '1º' : d} de ${MONTHS['pt-BR'][m - 1]}`, year: String(y) };
};
// Only titles recent or ahead: nobody writes that Iron Man is on the way.
const recent = TITLES.filter((t) => t.release >= `${+TODAY.slice(0, 4) - 1}${TODAY.slice(4)}` && (!ONLY || t.id === ONLY));
// A guide's own name ("Catch up before Avengers: Doomsday") isn't a claim. Only
// its name as of TODAY: once a dated state renames it, copy that still uses the
// old name shows up here.
const guideNames = { en: GUIDES.map((g) => g.name.en), 'pt-BR': GUIDES.map((g) => g.name['pt-BR']) };
const clock = NOW;
NOW = new Date('2020-01-01T12:00:00').getTime();   // the names before any dated state
const firstNames = { en: GUIDES.map((g) => g.name.en), 'pt-BR': GUIDES.map((g) => g.name['pt-BR']) };
NOW = clock;
for (const p of COPY) firstNames[p.lang].forEach((n, i) => {
  if (n !== guideNames[p.lang][i] && p.s.includes(n)) need('Renamed guide', at(p.file, p.s), `(${p.lang}) says "${n}": the guide is now "${guideNames[p.lang][i]}"`);
});
const plain = (s, lang) => guideNames[lang].reduce((a, n) => a.split(n).join('…'), s);
const sentences = (s) => s.split(/(?<=[.!?])\s+|\n+/);
const said4 = new Set();
for (const p of COPY) for (const whole of sentences(p.s)) {
  const s = plain(whole, p.lang);
  for (const t of recent) {
    const name = nameIn(t, p.lang);
    const d = isDay(dayIn(t, p.lang)) ? spoken(dayIn(t, p.lang), p.lang) : null;
    const named = s.includes(name);
    const dated = d && s.includes(d.day) && s.includes(d.year);
    const key = p.file + t.id + p.s + s;
    if (said4.has(key)) continue;
    // A date right after the title's name that isn't its day in that language.
    if (named && isDay(t.release)) {
      const after = s.slice(s.indexOf(name) + name.length);
      const other = recent.filter((o) => o !== t).map((o) => after.indexOf(nameIn(o, p.lang))).filter((i) => i >= 0);
      const near = after.slice(0, Math.min(80, ...other));
      const m = near.match(p.lang === 'en' ? new RegExp(`(${MONTHS.en.join('|')}) (\\d{1,2})(?!\\d)(?:, (\\d{4}))?`) : new RegExp(`(\\d{1,2})º? de (${MONTHS['pt-BR'].join('|')})(?: de (\\d{4}))?`));
      if (m && !m[0].startsWith(d.day)) {
        said4.add(key);
        need('Wrong day', at(p.file, p.s), `(${p.lang}) "${whole.trim()}": ${name} comes out ${d.day}${p.lang === 'en' ? ', ' : ' de '}${d.year}`);
        continue;
      }
    }
    // The words about this title: up to the titles named before and after it,
    // so "Doomsday opened, and Secret Wars comes out" is right.
    let about = s;
    if (named) {
      const i = s.indexOf(name), end = i + name.length;
      const spots = TITLES.filter((o) => o !== t && o.release >= t.release).map((o) => [s.indexOf(nameIn(o, p.lang)), nameIn(o, p.lang).length]).filter(([k]) => k >= 0 && (k >= end || k < i));
      const from = Math.max(0, ...spots.filter(([k]) => k < i).map(([k, n]) => k + n));
      const to = Math.min(s.length, ...spots.filter(([k]) => k >= end).map(([k]) => k));
      about = s.slice(from, to);
    }
    if (isOut(t, p.lang) && (named || dated) && COMING[p.lang].test(about)) {
      said4.add(key);
      need('Still says it’s coming', at(p.file, p.s), `(${p.lang}) "${whole.trim()}": ${name} has been out since ${dayIn(t, p.lang)}`);
    }
  }
}

// ---- 7. Marvel's official timeline ------------------------------------------
const OFFICIAL = JSON.parse(text('docs/official-timeline.json'));
{
  const file = 'docs/official-timeline.json', on = new Set(OFFICIAL.titles.map((x) => x.id));
  for (const x of OFFICIAL.titles) if (!x.id || !byId[x.id]) need('Marvel’s official timeline', at(file, `"name": ${JSON.stringify(x.name)}`), `${x.name} is on Marvel’s official timeline and not in the catalog: add it (catalog-change), or tell Andre why not`);
  for (const t of TITLES) if (isOut(t) && !on.has(t.id) && !OFFICIAL.notListed[t.id]) {
    // A title newer than the reading can't be on it: that's a reason to read
    // the page again, not a fault in the copy.
    if (t.release > OFFICIAL.pageDate) { if (!COPY_ONLY) need('Marvel’s official timeline', file, `${nameIn(t, 'en')} came out after Marvel’s page was last read (${OFFICIAL.pageDate}): read it again`); }
    else need('Marvel’s official timeline', at('src/data/data.ts', `id: '${t.id}'`), `${nameIn(t, 'en')} is out and isn’t on Marvel’s official timeline: say why in notListed (${file}), or take it out`);
  }
  for (const id of Object.keys(OFFICIAL.notListed)) if (on.has(id) || !byId[id]) need('Marvel’s official timeline', at(file, `"${id}":`), `${id} is in notListed and ${on.has(id) ? 'on the list too' : 'not in the catalog'}: remove it`);
  const days = Math.round((NOW - Date.parse(OFFICIAL.readOn)) / 864e5);
  if (!COPY_ONLY && days > OFFICIAL.rereadAfterDays) need('Marvel’s official timeline', file, `last read ${OFFICIAL.readOn}, ${days} days ago: read ${OFFICIAL.page} again and compare`);
}

// ---- 5. Where a title may belong --------------------------------------------
const LOOK = [];
const targets = COPY_ONLY ? [] : ONLY ? [byId[ONLY]] : TITLES.filter((t) => isOut(t) && (NOW - Date.parse(t.release)) / 864e5 <= 45);
const base = (id) => id.replace(/-s\d+$/, '');
for (const t of targets) {
  const inGuides = GUIDES.filter((g) => g.stops.some((s) => s.id === t.id));
  const rows = [];
  rows.push(`A stop in: ${inGuides.map((g) => g.name.en).join(', ') || 'no guide yet'}`);
  for (const g of GUIDES) {
    if (inGuides.includes(g)) continue;
    const ids = g.stops.map((s) => s.id);
    const why = [];
    if (ids.some((id) => base(id) === base(t.id))) why.push('an earlier season is a stop');
    if (g.target === t.id) why.push('it gets people ready for this title: reread it now that it’s out');
    if (g.preparesFor === t.id) why.push('it prepares for this title (`preparesFor`): a stop now?');
    const every = t.cast.filter((c) => ids.length > 2 && ids.every((id) => byId[id] && byId[id].cast.includes(c)));
    if (every.length && g.target !== t.id) why.push(`every stop has ${every.map((c) => CHARACTERS[c].name).join(', ')}, and so does it`);
    if (why.length) rows.push(`Guide to decide on: ${g.name.en} (${at('src/data/guides.ts', `id: '${g.id}'`)}): ${why.join('; ')}`);
  }
  for (const e of X.EXPLAINERS) {
    const why = [];
    const row = e.index.find((i) => i.earth === t.reality);
    if (e.subject && t.cast.includes(e.subject.char)) why.push(`about ${CHARACTERS[e.subject.char].name}, who is in it`);
    if (row && row.titles) why.push(row.titles.includes(t.id) ? 'its hero counts it' : t.cast.some((c) => row.titles.every((id) => byId[id].cast.includes(c))) ? `its hero lists titles by hand and leaves this one out` : '');
    const raw = JSON.stringify(e);
    if (raw.includes(`"${t.id}"`)) why.push('shows its poster or names it');
    const w = why.filter(Boolean);
    if (w.length) rows.push(`Explainer to reread: ${e.title.en} (${at(EX, e.title.en)}): ${w.join('; ')}`);
  }
  LOOK.push({ t, rows });
}

// ---- The report -------------------------------------------------------------
const out = [];
const say = (s = '') => out.push(s);
say(`# Release check · ${ONLY ? nameIn(byId[ONLY], 'en') : 'every title'} · ${TODAY}`);
say();
say(`Catalog: ${ALL.all} titles (${ALL.film} films, ${ALL.series} series, ${ALL.special} specials, ${ALL.short} shorts), ${people} characters, ${works} works outside the MCU in ${lines} studio lines.`);
const next = TITLES.filter((t) => !isOut(t)).sort((a, b) => a.release.localeCompare(b.release))[0];
if (next) say(`Next out: ${nameIn(next, 'en')}, ${next.release}.`);
say();
say(`## Needs doing (${todo.length})`);
say();
if (!todo.length) say('Nothing.');
for (const area of [...new Set(todo.map((x) => x.area))]) {
  say(`**${area}**`);
  for (const x of todo.filter((y) => y.area === area)) say(`- ${x.file} · ${x.what}`);
  say();
}
if (LOOK.length) {
  say('## Needs a decision: guides and explainers');
  say();
  for (const { t, rows } of LOOK) {
    say(`**${nameIn(t, 'en')}** (${t.release}, reality ${t.reality})`);
    rows.forEach((r) => say(`- ${r}`));
    say();
  }
}
if (COPY_ONLY) { console.log(out.join('\n')); process.exit(todo.length ? 1 : 0); }
say('## Look at in Figma (this check can’t read it)');
say();
say(`- Design System, Poster (100:696): ${ALL.all} title variants. Outside poster: ${works}.`);
say(`- Design System, Marvel on screen banner (949:1283): its kicker says ${ALL.all + works} titles.`);
say(`- App Screens: the explainers' pages (the complete guide and The Multiverse, explained say ${ALL.all}), and any frame showing a title as unreleased.`);
say();
say('## Right already, or follows the data');
say();
if (!todo.some((x) => x.area === 'Marvel’s official timeline')) say(`- Marvel’s official timeline (${OFFICIAL.pageDate}, read ${OFFICIAL.readOn}): its ${OFFICIAL.titles.length} entries are all in the catalog.`);
say(`- ${countsRight} typed counts match the data, and ${guidesRight} guide texts (both languages) match their stops.`);
say('- Counts in the app (filters, details, explainers’ banners and heroes), title and character pages, link previews, sitemap, llms.txt and structured data are built from the data: they change on the next build. Send IndexNow after the merge (`node tools/indexnow.js`, part of ship-batch).');
if (NUMBERS) {
  say();
  say('## Every other number written by hand');
  say();
  const re = { en: new RegExp(`\\b(\\d{1,3}|${WORDS.en.slice(2).join('|')}) (?:[\\w’'-]+ ){0,2}(films?|shows?|series|titles|Earths|Lokis|lines|seasons|Peters|Peter Parkers)\\b`, 'i') };
  for (const p of COPY) if (p.lang === 'en' && p.file === EX && !claimed.has(p.s)) for (const s of sentences(p.s)) if (re.en.test(s)) say(`- ${at(p.file, p.s)} · "${s.trim()}"`);
}
console.log(out.join('\n'));
process.exitCode = todo.length ? 1 : 0;
