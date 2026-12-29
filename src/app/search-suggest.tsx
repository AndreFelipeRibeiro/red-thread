// @ts-nocheck — not yet converted. See docs/V4-PLAN.md §3.1 and the Notion
// ticket "Convert the app to TypeScript": this file is renamed and inside the
// type-checked project, but still has 47 errors under `strict`, almost all of
// them component props and callback parameters that need real types rather
// than `any`. Delete this line and type the file; the shared surface it reads
// is already typed in src/types/globals.d.ts, so the errors it reports are the
// real ones.
import React from 'react';
import ReactDOM from 'react-dom';
import { EARTHS, earthSpellings } from '../data/earths-data';
import { TURN_YEARS, sagaOfPhase, turnKindWith } from '../data/eras-data';
import { NEXUS } from '../data/nexus-data';
import { heroNames } from '../data/hero-names';
import { inTheaters } from '@/lib/in-theaters';
import { NEAR_MIN, compact, matchText, sameName } from '@/lib/search-match';
import { loadLater, onLater, useLater } from '@/lib/later';
import { appearancesOf } from '../share-card/char-intro';
import { useSpoilers } from './spoilers';
import { ChevronDownIcon, XIcon } from 'lucide-react';

// The Explainers, everything outside the MCU and the typed questions come with
// the second download (src/lib/later.ts). Until then search finds the MCU's
// own titles, people, guides and places; the list draws again when they land.
const none = () => null;
let EXPLAINERS = [], STUDIO_LINES = [], OUTSIDE_WORKS = [], OUTSIDE_CHARACTERS = [], OUTSIDE_EARTHS = [], chapterPlaces = () => [];
let DATA_QUESTIONS = {}, GUIDE_NEXT = null, QUESTIONS_TO_TRY = [], QUESTION_NEXT = {}, QUESTION_ORDER = [], QUESTION_TOPICS = {}, SEARCH_QUESTIONS = [];
let askAnyStart = none, askBegins = none, askGuide = none, askHolds = none, askName = none, askNameIn = none, askNames = none, askPlays = none, askStart = none, askTemplate = none, askTopic = none, askUnfinished = none;
onLater(m => {
  ({ EXPLAINERS, STUDIO_LINES, OUTSIDE_WORKS, OUTSIDE_CHARACTERS, OUTSIDE_EARTHS, chapterPlaces } = m);
  ({ DATA_QUESTIONS, GUIDE_NEXT, QUESTIONS_TO_TRY, QUESTION_NEXT, QUESTION_ORDER, QUESTION_TOPICS, SEARCH_QUESTIONS } = m);
  ({ askAnyStart, askBegins, askGuide, askHolds, askName, askNameIn, askNames, askPlays, askStart, askTemplate, askTopic, askUnfinished } = m);
  ssOutsideWork = new Map(OUTSIDE_WORKS.map(w => [w.id, w]));
  ssNameList = null;
});

// The suggestion list is on the design system since Notion "shadcn pass 5/5"
// (listed with `@source` in src/index.css): the menu's look (popover surface,
// ring, accent on the active row). It stays a listbox driven from the input
// (combobox keys, focus kept in the box). Hook classes kept: `ss-*`, `on`.

// Search input with suggestions (desktop toolbar and mobile app bar). From two
// characters it previews matching Explainers, guides, actors, characters and
// titles under the box (an empty box offers your recent picks and a few of the
// newest things: ssEmpty below), matching names in every language. Picking an actor or character searches for
// that name; picking a title also opens its details. Typing without picking
// keeps today's free-text search. Combobox pattern: arrows move, Enter picks,
// Escape closes.

// Five characters: "peter" is four Peter Parkers and Peter Quill.
const SS_LIMIT = { guide: 2, explainer: 2, actor: 4, character: 5, title: 4, earth: 4, era: 3, moment: 3 };
// Search's newer groups (Notion "Search: find Earths, eras, turning points,
// Nexus events and Sagas"): Earths, eras and Sagas, turning points and Nexus
// events. They match their names in every language, and Earths every way their
// number is written (1127, E1127, Earth 1127, Earth-1127, Terra-1127). They
// list after the titles, each under its own heading, and show a poster of the
// title that anchors them (an Earth: its reality's color).
const SS_PLACES = ['earth', 'era', 'moment'];
// The kind's own word ("earth", "earths", "terra", "terras") lists every
// Earth, past the cap, those without a number included (Andre, 2026-12-15:
// "why aren't the other earths showing when you search for just Earth?").
// Nothing else answers that word, and the list scrolls, so no "Show all" row.
const ssEarthWord = q => q != null && /^(earths?|terras?)[\s-]*$/.test(q);

// "explainers", "explicativos": their page (/explainers), then all of them,
// newest first.
const ssExplainerWord = q => q != null && /^(explainers?|explicativos?)\s*$/.test(q);

// "guides", "collections", "guias", "coleções": every guide, as the
// Collections page has them (site audit, 2026-12-26: "collections" found
// nothing). `q` has no accents by now.
const ssGuideWord = q => q != null && /^(guides?|guias?|collections?|colecao|colecoes)\s*$/.test(q);

// Plain text straight inside a flex row is cut with no "…"; in a span it gets one.
const ssClip = (x: React.ReactNode) => (typeof x === 'string' ? <span className="truncate">{x}</span> : x);

// Lower-case and strip accents, keeping the length so match offsets map back
// onto the displayed (NFC) name.
const ssFold = s => window.MCU_I18N.fold(s);

// Near matches ("avengrs", "thnos"): on only while ssBuild retries a query
// that matched nothing exactly, so they never outrank an exact match and
// Enter never picks one over it (Notion "Search: find near matches").
let ssNear = false;

// 0: the name or one of its words starts with the query ("vinga" matches
// "Os Vingadores"), 1: it appears inside a word, 2: a near match. Spaces and
// punctuation don't count, so "xmen" and "x men" find X-Men
// (src/lib/search-match.ts).
function ssScore(name, q) {
  // No query: every name matches (the empty box's index of everything).
  if (q === null) return 0;
  const m = matchText(name, q, ssNear);
  return m ? m.score : null;
}

function ssBest(names, q) {
  let best = null;
  names.forEach(n => { const s = ssScore(n, q); if (s !== null && (best === null || s < best)) best = s; });
  return best;
}

// A string in every language, for matching (I18N.tr gives only the current one).
function ssAll(key) {
  const v = [];
  Object.values(window.MCU_LOCALES || {}).forEach(l => { const s = l && l.strings && l.strings[key]; if (typeof s === 'string') v.push(s); });
  return v;
}
const ssCap = s => s.charAt(0).toUpperCase() + s.slice(1);

function ssPlaces(q) {
  const I = window.MCU_I18N, tr = I.tr, out = [];
  const byStory = window.TITLES.slice().sort((a, b) => a.chronOrder - b.chronOrder);
  const byRelease = window.TITLES.slice().sort((a, b) => a.release.localeCompare(b.release));
  const byId = id => window.TITLES.find(t => t.id === id);
  // A year names a turning point or a Nexus event only when typed in full.
  const year = y => (/^\d{4}$/.test(q) ? [String(y)] : []);
  // Earths: lane Earths list their own titles, visited Earths the titles that
  // visit them or bring people from them, Earth-1127 the cut it's seen in.
  EARTHS.forEach((e, ord) => {
    const names = ssAll('reality.' + e.id).concat(e.number ? earthSpellings(e.number) : []);
    if (e.id === '616' || e.id === 'tva') names.push(...ssAll('lanes.sub.' + e.id));
    const s = ssEarthWord(q) ? 0 : ssBest(names, q);
    if (s === null) return;
    let own = [], sub = '';
    if (e.screen) {
      const t = byId(e.screen.title), ed = t && (t.editions || []).find(x => x.id === e.screen.edition);
      if (t) own = [t];
      if (t && ed) sub = tr('earth.onScreen') + ' · ' + tr('suggest.cut', { title: I.titleName(t), name: ed.name[I.lang] || ed.name.en });
    } else if (e.lane) {
      own = byStory.filter(t => (t.reality || '616') === e.id);
      sub = ssCap(tr('lanes.sub.' + e.id));
    } else {
      own = byStory.filter(t => (t.crossings || []).some(c => c.reality === e.id));
      const meets = own.length && own[0].crossings.find(c => c.reality === e.id).kind === 'meets';
      sub = tr(meets ? 'suggest.peopleIn' : 'suggest.visitedIn', { titles: own.map(t => I.titleName(t)).join(', ') });
    }
    if (!own.length) return;
    out.push({ kind: 'earth', key: 'e:' + e.id, id: e.id, earth: e, label: ssCap(tr('reality.' + e.id)), sub, title: own[0], own, score: s, n: own.length, ord });
  });
  const SE = window.MCU_storyEras;
  if (!SE) return out;
  // Eras (Story order) and Marvel's Sagas (Release date).
  SE.eras.forEach((_, i) => {
    const s = ssBest(ssAll('era.' + i).concat(ssAll('era.short.' + i), ssAll('era.label')), q);
    if (s === null) return;
    const own = byStory.filter(t => SE.eraOfTitle(t) === i);
    if (own.length) out.push({ kind: 'era', key: 'r:' + i, era: i, label: SE.name(i), sub: SE.years(i), title: own[0], score: s, n: own.length, ord: i });
  });
  [1, 2, 3].forEach(sg => {
    const s = ssBest(ssAll('saga.' + sg), q);
    if (s === null) return;
    const own = byRelease.filter(t => sagaOfPhase(t.phase) === sg);
    if (!own.length) return;
    const ps = own.map(t => t.phase), from = Math.min(...ps), to = Math.max(...ps);
    out.push({ kind: 'era', key: 's:' + sg, saga: sg, phases: [...new Set(ps)].sort((a, b) => a - b).join(','), label: tr('saga.' + sg), sub: tr('saga.phases', { from, to, n: from === to ? 1 : 2 }), title: own[0], score: s, n: own.length, ord: 10 + sg });
  });
  // Turning points, with the title just after each; the multiverse opens is
  // a Nexus event too (Loki season 1, same year), so it is one row.
  const merged = {};
  SE.turns.forEach((ids, n) => {
    if (!ids) return;
    const y = TURN_YEARS[n];
    const ev = ids.map(id => NEXUS[id]).find(x => x && x.year === y);
    if (ev) merged[ev.id] = true;
    const names = ssAll('era.turn.' + n).concat(y ? year(y) : [], ssAll('suggest.turn').map(x => x.replace(/ · \{year\}/, '')), ev ? ssAll('nexus.label') : []);
    const s = ssBest(names, q);
    if (s === null) return;
    const after = byStory.find(t => SE.eraOfTitle(t) >= n);
    if (after) out.push({ kind: 'moment', key: 'm:t' + n, turn: n, nexus: ev ? ev.id : null, label: tr('era.turn.' + n), sub: turnKindWith(tr, n, !!ev), title: after, score: s, n: 0, ord: (y || 9999) * 10 + 1 });
  });
  Object.values(NEXUS).forEach(ev => {
    if (merged[ev.id]) return;
    const s = ssBest(ssAll(ev.label).concat(ssAll('nexus.label'), year(ev.year)), q);
    const t = byId(ev.id);
    if (s !== null && t) out.push({ kind: 'moment', key: 'm:n' + ev.id, nexus: ev.id, label: ssCap(tr(ev.label)), sub: tr('nexus.row', { year: ev.year }), title: t, score: s, n: 0, ord: ev.year * 10 });
  });
  return out;
}

// Explainers (Notion "Search: find Explainers", Round 2 · A · v2): their
// own group, right under Guides. They match their title in every language
// ("multiverse", "multiverso") and, below those, their key words: the Earths
// they cover ("838" finds The Multiverse, explained, its second line saying
// why). The Earth word alone ("earth", "terra") lists those that cover
// Earths at all, as it lists every Earth. People are left out of the key
// words: they have their own rows, and an explainer above them would take
// Enter from the character ("peter parker"); the Explainers they're in list
// below those rows instead (ssBuild).
const ssLang = () => (window.MCU_I18N.lang === 'pt-BR' ? 'pt-BR' : 'en');
const ssToday = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
// The people an explainer is about or shows, as their whole identity (the
// Raimi and Webb Peter Parkers are Peter): its subject first, then its
// entries' and glimpses' casts. A person's search lists these explainers
// below the characters (Andre, 2026-12-15: "Searching for Peter should also
// include the Explainers he's in"), linked by this data, never by text.
function ssExplainerPeople(ex, open = (_needs) => true) {
  const ids = [];
  const prime = id => (window.CHARACTERS[id] && window.CHARACTERS[id].prime) || id;
  const add = id => { const p = id && prime(id); if (p && ids.indexOf(p) === -1) ids.push(p); };
  if (ex.subject) add(ex.subject.char);
  ex.chapters.forEach(c => c.blocks.forEach(b => {
    (b.entries || []).forEach(e => (e.chars || []).forEach(add));
    (b.groups || []).forEach(g => g.items.forEach(e => (e.chars || []).forEach(add)));
    // Who lives on the Earths of a page about Earths, once First watch may say.
    (b.places || []).forEach(p => p.facts.forEach(f => { if (open(b.needs) && open(f.spoils)) (f.chars || []).forEach(c => add(c.id)); }));
  }));
  return ids;
}
// The Earths an explainer covers, in its own order: its hero index, its era
// spine, its Earth entries and glimpses.
function ssExplainerEarths(ex) {
  const ids = [];
  const add = id => { if (id && ids.indexOf(id) === -1) ids.push(id); };
  ex.index.forEach(x => add(x.earth));
  (ex.spineNotes || []).forEach(x => add(x.earth));
  ex.chapters.forEach(c => c.blocks.forEach(b => {
    (b.entries || []).forEach(e => add(e.earth));
    (b.groups || []).forEach(g => g.items.forEach(e => add(e.earth)));
  }));
  return ids;
}
function ssEarthNames(id) {
  const e = EARTHS.find(x => x.id === id);
  const names = ssAll('reality.' + id).concat(e && e.number ? earthSpellings(e.number) : []);
  if (id === '616' || id === 'tva') names.push(...ssAll('lanes.sub.' + id));
  return names;
}
// The numbers of the Earths on a page about Earths (Every Earth), as the page
// lists them. A number whose entry waits for a film, Earth-1438 above all, is
// found only when it's typed in full, and the row says no more than was typed
// (Andre, 2026-12-20: "would it be discoverable through search though?").
function ssExplainerNumbers(ex) {
  if (ex.layout !== 'earths') return [];
  return ssExplainerPlaces(ex).filter(p => /^(Earth-)?\d/.test(p.n.en))
    .map(p => ({ n: p.n.en.replace(/^Earth-/, ''), held: p.at === '1438' ? ['doomsday'] : p.needs || [], at: ssPlaceAt(p) }));
}
const ssExplainerPlaces = ex => ex.chapters.flatMap((c, i) => chapterPlaces(c.blocks).map(p => ({ ...p, chapter: i + 1 })));
// Where an Explainer found by an Earth opens (Andre, 2026-12-25: "Searching for
// a given earth within the article should anchor link to its section"): the
// first of these on the page. An entry First watch holds back isn't there, so
// its chapter is, where the line about what's waiting stands in for it.
const ssPlaceAt = p => ['#ex-earth-' + p.at, '#ex-ch-' + p.chapter];
function ssEarthAt(ex, id) {
  if (ex.layout !== 'earths') return ['#ex-earth-' + id, '#ex-glimpse-' + id, `[data-group-earths~="${id}"]`];
  const p = ssExplainerPlaces(ex).find(x => x.earth === id || x.at === id);
  return p ? ssPlaceAt(p) : undefined;
}
// The Explainer with an entry for the Earth someone outside the MCU is from
// (Miles Morales: Earth-1610), and where on its page: below their own row, so
// Enter still opens them (Notion "Explainers: link them from the title,
// character and guide pages they cover").
function ssOutsideExplainer(rows, open) {
  for (const who of rows.filter(o => o.kind === 'outside-char')) for (let i = 0; i < EXPLAINERS.length; i++) {
    const ex = EXPLAINERS[i];
    if (ex.layout !== 'earths') continue;
    const works = OUTSIDE_WORKS.filter(w => who.char.works.includes(w.id));
    const at = ssExplainerPlaces(ex).filter(x => open(x.needs) && works.some(w => w.earths.includes(x.at) || (x.films || []).some(f => f === w.id)));
    // The Earth named after them, of the several their films visit (Gwen
    // Stacy: Earth-65), else the first.
    const p = at.find(x => [x.name, ...(x.also || [])].some(n => n && n.en.includes(who.label))) || at[0];
    if (p) return [{ kind: 'explainer', key: 'x:' + ex.id, id: ex.id, ex, label: ex.title[ssLang()], n: 0, ord: i, score: 3, match: who.label, at: ssPlaceAt(p) }];
  }
  return [];
}
const ssGeneric = q => ['earth', 'terra'].some(w => w.indexOf(q.replace(/[\s-]+$/, '')) === 0);
function ssExplainers(q) {
  const tr = window.MCU_I18N.tr, lang = ssLang(), out = [];
  // Of two that fit a word as well ("tva"), the one with the question about it
  // comes first; else the newest.
  const topic = q && !ssEarthWord(q) ? askTopic(q) : null;
  const lead = topic && SEARCH_QUESTIONS.find(x => x.id === QUESTION_TOPICS[topic][0]);
  // Their page leads: its posters are the newest one's (Andre approved the
  // page, 2026-12-29).
  if (EXPLAINERS.length && ssExplainerWord(q)) out.push({ kind: 'explainer', key: 'x:explainers', id: 'explainers', all: true, ex: EXPLAINERS[0], label: tr('guide.explainers'), n: 0, ord: -2, score: 0 });
  EXPLAINERS.forEach((ex, i) => {
    const ord = lead && lead.explainer === ex.id ? -1 : i;
    const base = { kind: 'explainer', key: 'x:' + ex.id, id: ex.id, ex, label: ex.title[lang], n: 0, ord };
    const s = ssExplainerWord(q) ? 0 : ssBest([...Object.values(ex.title), ...(ex.findAs || [])], q);
    if (s !== null) { out.push({ ...base, score: s }); return; }
    // The kind's own word ("earth", "terra") finds every explainer that
    // covers Earths, the one covering most first, its second line saying how
    // many (Andre, 2026-12-15: "shouldn't the Multiverse Explainer also appear
    // on the results?"). A start of it ("ear") still finds none.
    if (ssEarthWord(q)) {
      const numbers = ssExplainerNumbers(ex).filter(x => x.n !== '1438');
      const covers = Math.max(ssExplainerEarths(ex).length, numbers.length);
      if (covers) out.push({ ...base, score: 2 + 1 / (1 + covers), covers });
      return;
    }
    if (q === null || ssGeneric(q)) return;
    let best = null;
    ssExplainerEarths(ex).forEach(id => { const k = ssBest(ssEarthNames(id), q); if (k !== null && (!best || k < best.s)) best = { s: k, id }; });
    let number = null;
    ssExplainerNumbers(ex).forEach(x => {
      const names = earthSpellings(x.n), k = x.held.length ? (names.some(n => ssFold(n) === q) ? 0 : null) : ssBest(names, q);
      if (k !== null && (!number || k < number.s)) number = { s: k, n: x.n, at: x.at };
    });
    if (number && (!best || number.s < best.s)) { out.push({ ...base, score: 2 + number.s, match: `${tr('explainer.earths.earth')}-${number.n}`, at: number.at }); return; }
    // Title matches first, then key-word matches (Round 2 · A · v2).
    if (best) out.push({ ...base, score: 2 + best.s, match: ssCap(tr('reality.' + best.id)), at: ssEarthAt(ex, best.id) });
  });
  return out;
}

// Outside the MCU (Explorations, page 36, Round 3; "Outside the MCU, build
// 3"): Marvel's films and series made outside the MCU, and the people in
// them, as one last group under the MCU's own matches, for typed queries
// only (never the empty box or Recent). Works match their names in every
// language ("demolidor"); the Earths they're set on their names, nicknames
// and every way their number is written ("miles" finds Earth-1610, Miles
// Morales's Earth), each opening its first work by release; people their
// names, hero names and performers. A character the MCU has as its own
// (same: 'same', Charlie Cox's Matt) is left out: its MCU row already
// matches. Three rows, then "N more", which
// opens the rest in place. A row opens the outside Details panel
// (window.MCU_openOutside, app.tsx).
const SS_OUTSIDE_ROWS = 3;
let ssOutsideWork = new Map();
function ssOutside(q) {
  const lang = ssLang(), out = [];
  // A name typed in full ("venom", "wolverine", "demolidor") goes first.
  const exact = names => names.some(n => sameName(n, q));
  // A studio line's name ("x-men", "spider-verse", "aranhaverso")
  // lists every work in it (Andre, 2026-12-19: "Match line names"). Its works
  // share one score, the line's or its best-named work's, so they read in
  // release order behind a name typed in full.
  const lineScore = {};
  STUDIO_LINES.forEach(l => {
    const ls = ssBest(Object.values(l.name), q);
    if (ls === null) return;
    const named = OUTSIDE_WORKS.filter(w => w.line === l.id).map(w => ssBest(Object.values(w.name), q)).filter(x => x !== null);
    lineScore[l.id] = Math.min(ls, ...named);
  });
  // The line itself is a row too, ahead of its works, and opens its thread
  // (Andre, 2026-12-20: "Studio lines and it's thread panel should be
  // searchable").
  STUDIO_LINES.forEach(l => {
    if (lineScore[l.id] === undefined) return;
    const works = OUTSIDE_WORKS.filter(w => w.line === l.id);
    if (!works.length) return;
    out.push({ kind: 'outside-line', outside: 'line', key: 'o:l:' + l.id, id: l.id, line: l, works, label: l.name[lang], score: exact(Object.values(l.name)) ? -1 : lineScore[l.id], rankBy: [-1, 0] });
  });
  OUTSIDE_WORKS.forEach(w => {
    const names = Object.values(w.name);
    const own = ssBest(names, q);
    const byLine = lineScore[w.line] !== undefined ? lineScore[w.line] : null;
    const s = byLine !== null ? byLine : own;
    if (s === null) return;
    out.push({ kind: 'outside-work', outside: 'work', key: 'o:w:' + w.id, id: w.id, work: w, label: w.name[lang], score: exact(names) ? -1 : s, rankBy: [0, w.year] });
  });
  // Only the Earths outside the MCU (the others are the MCU's own Earth
  // rows), and not for the Earth word itself ("earth", "terra"), which lists
  // the MCU's.
  if (!ssGeneric(q)) OUTSIDE_EARTHS.forEach(e => {
    if (e.tier !== 'outside' || !e.name) return;
    const names = Object.values(e.name).concat(e.nickname ? Object.values(e.nickname) : [], e.number ? earthSpellings(e.number) : []);
    const s = ssBest(names, q);
    if (s === null) return;
    const work = OUTSIDE_WORKS.filter(w => w.earths.indexOf(e.id) !== -1).sort((a, b) => a.released.localeCompare(b.released))[0];
    if (!work) return;
    out.push({ kind: 'outside-earth', outside: 'work', key: 'o:e:' + e.id, id: work.id, earth: e, work, label: e.name[lang], score: exact(names) ? -1 : s, rankBy: [1, +work.year] });
  });
  OUTSIDE_CHARACTERS.forEach(c => {
    if (c.same === 'same') return;
    const names = [c.name].concat(c.aka ? Object.values(c.aka) : []);
    const s = ssBest(names.concat(c.actor), q);
    if (s === null) return;
    const first = ssOutsideWork.get(c.works[0]);
    out.push({ kind: 'outside-char', outside: 'char', key: 'o:c:' + c.id, id: c.id, char: c, first, label: c.name, score: exact(names) ? -1 : s, rankBy: [2, -c.works.length] });
  });
  // Best match; then films and series, Earths, people; then works and Earths
  // by year, people by how many works they're in.
  return out.sort((a, b) => a.score - b.score || a.rankBy[0] - b.rankBy[0] || a.rankBy[1] - b.rankBy[1] || window.MCU_I18N.compare(a.label, b.label));
}
function ssOutsideGroup(q, expanded) {
  const all = ssOutside(q);
  // A fourth row shows itself rather than hide behind "1 more".
  if (expanded || all.length <= SS_OUTSIDE_ROWS + 1) return all;
  return all.slice(0, SS_OUTSIDE_ROWS).concat({ kind: 'outside-more', outside: 'more', key: 'o:more', label: '', n: all.length - SS_OUTSIDE_ROWS });
}

// A character by a hero name ("feiticeira escarlate" finds Wanda Maximoff,
// src/data/hero-names.ts), less the ones First watch holds back. `opens`: the
// name begins with the text, its article aside ("wasp", "the wasp").
function ssHero(id, q, spoilersOpen) {
  if (q === null) return null;
  let best = null;
  heroNames(id, spoilersOpen).forEach(n => {
    const m = matchText(n, q, ssNear);
    if (!m) return;
    const opens = m.start === 0 || n.slice(0, m.start) === 'The ';
    if (!best || (opens && !best.opens) || (opens === best.opens && m.score < best.score)) best = { score: m.score, opens };
  });
  return best;
}

// Every suggestion that matches the folded query q, unsorted. q === null
// lists everything: the empty box picks from it, and finds recent picks in it
// by their key.
function ssIndex(q, spoilersOpen = ssHeld) {
  const I = window.MCU_I18N;
  const titlesOf = {};
  window.TITLES.forEach(t => t.cast.forEach(c => { (titlesOf[c] = titlesOf[c] || new Set()).add(t.id); }));
  // What picking a character lights: its whole identity (Captain Carter takes
  // in Peggy Carter's titles), so the row's count matches the cards.
  const primeOf = (id) => (window.CHARACTERS[id] && window.CHARACTERS[id].prime) || id;
  const identityTitles = {};
  window.TITLES.forEach(t => t.cast.forEach(c => { const p = primeOf(c); (identityTitles[p] = identityTitles[p] || new Set()).add(t.id); }));
  // Built per title, not per character, because a part can change hands: Rhodes
  // is Terrence Howard in Iron Man and Don Cheadle after it, so searching
  // either name has to return that performer's own titles and no others.
  const actors = {};
  window.TITLES.forEach(t => t.cast.forEach(id => {
    if (!window.CHARACTERS[id]) return;
    const name = window.MCU_credit(t, id);
    const a = actors[name] || (actors[name] = { name, chars: [], titles: new Set() });
    if (a.chars.indexOf(id) === -1) a.chars.push(id);
    a.titles.add(t.id);
  }));
  const out = [];
  // Guides match their full and short names in every language ("doomsday",
  // "aranha"); picking one opens it.
  (window.GUIDES || []).forEach(g => {
    const names = [].concat(Object.values(g.name || {}), Object.values(g.short || {}));
    const s = ssGuideWord(q) ? 0 : ssBest(names, q);
    if (s !== null) out.push({ kind: 'guide', key: 'g:' + g.id, id: g.id, guide: g, label: window.MCU_GUIDE.name(g), score: s, n: 0 });
  });
  Object.values(actors).forEach(a => {
    const s = ssScore(a.name, q);
    if (s !== null) out.push({ kind: 'actor', key: 'a:' + a.name, label: a.name, score: s, n: a.titles.size, chars: a.chars });
  });
  // A part that changed hands gets one row per performer, so searching the
  // character's own name finds Edward Norton's Banner as well as Mark
  // Ruffalo's — not just the default. They stay character rows (same heading,
  // same shape); the performer is what the row names underneath. Picking one
  // pins the whole character and starts on that performer's first title, so
  // the run stays grouped in the stepper. The count on the row is still the
  // performer's own, which is the part worth telling apart.
  // A variant from another reality (the Raimi and Webb Peter Parkers) is its
  // own result, named as the character, with its performer, its reality and
  // its own titles; the character it is a variant of names the Sacred
  // Timeline, so the three read apart (Notion "Reality marks across the
  // app"). Picking a variant still pins the whole identity.
  const hasVariants = (id) => Object.values(window.CHARACTERS).some(c => c.prime === id && c.reality);
  Object.keys(window.CHARACTERS).forEach(id => {
    if (!titlesOf[id]) return;
    let s = ssBest(I.charNames(id), q), hero;
    if (s === null) {
      hero = ssHero(id, q, spoilersOpen);
      if (!hero) return;
      s = hero.score;
    }
    const c = window.CHARACTERS[id];
    if (c.reality) {
      out.push({ kind: 'character', key: 'c:' + id, id, label: I.charName(c.prime), actor: c.actor, reality: c.reality, score: s, hero, n: titlesOf[id].size });
      return;
    }
    const reality = hasVariants(id) ? '616' : null;
    const roster = window.MCU_creditRoster()[id] || [];
    if (roster.length < 2) {
      out.push({ kind: 'character', key: 'c:' + id, id, label: I.charName(id), reality, score: s, hero, n: identityTitles[primeOf(id)].size });
      return;
    }
    roster.forEach(r => out.push({
      kind: 'character', key: 'c:' + id + '|' + r.name, id, label: I.charName(id),
      actor: r.name, reality, score: s, hero, n: r.n,
    }));
  });
  window.TITLES.forEach(t => {
    const s = ssBest(I.titleNames(t), q);
    if (s !== null) out.push({ kind: 'title', key: 't:' + t.id, id: t.id, title: t, label: I.titleName(t), score: s, n: 0, year: t.year });
  });
  out.push(...ssPlaces(q));
  out.push(...ssExplainers(q));
  // A word from the middle of a hero name ("escarlate") finds its character
  // only when it names no title and no one else, so "thor" isn't also Jane.
  const named = out.some(o => (o.kind === 'title' || o.kind === 'character') && !(o.hero && !o.hero.opens));
  return named ? out.filter(o => !(o.hero && !o.hero.opens)) : out;
}

// Recent searches (Notion "Search: what the empty box shows", Round 2 · D):
// the last two things opened from search, newest first, by suggestion key
// (what was opened, not the words typed, so a row goes straight back to it).
// Kept on this device, like the app's other saved settings.
const SS_RECENT_KEY = 'mcu.searchRecent.v1';
const SS_RECENT_MAX = 2;
function ssRecent() {
  try { const v = JSON.parse(localStorage.getItem(SS_RECENT_KEY) || '[]'); return Array.isArray(v) ? v.filter(k => typeof k === 'string') : []; } catch (e) { return []; }
}
function ssRemember(key) {
  const next = [key].concat(ssRecent().filter(k => k !== key)).slice(0, SS_RECENT_MAX);
  try { localStorage.setItem(SS_RECENT_KEY, JSON.stringify(next)); } catch (e) { /* not kept */ }
}
function ssForget(key) {
  const next = ssRecent().filter(k => k !== key);
  try { if (next.length) localStorage.setItem(SS_RECENT_KEY, JSON.stringify(next)); else localStorage.removeItem(SS_RECENT_KEY); } catch (e) { /* nothing kept */ }
}

// The empty box's picks follow the newest things in the catalog, so they
// change when the catalog does, not on a daily shuffle (Andre, Round 1:
// "latest and greatest"). One or two under each heading:
// - Explainers: the newest one published;
// - Guides: the guide for the next release, then the guide about the newest
//   Explainer's subject (else the picked character's);
// - Titles: the next release, then the latest one out; a film in theaters
//   (IN_THEATERS_DAYS, src/lib/in-theaters.ts) still counts as the next
//   release, with the one after it second;
// - Characters: the next release's character in the most titles;
// - Earths: Earth-10005, a fixed pick (Andre, 2026-12-15: "Switch to
//   Earth-10005");
// - Eras and Sagas: the era of the latest release;
// - Turning points: the one that opens that era.
// No full guide list (Andre: "No"): the rest come up as you type.
function ssPicks(all) {
  const I = window.MCU_I18N, today = ssToday();
  const day = t => I.releaseDay(t) || t.release || '';
  const isOut = t => (window.MCU_isReleased ? window.MCU_isReleased(t) : /^\d{4}-\d{2}-\d{2}$/.test(day(t)) && day(t) <= today);
  const byDay = window.TITLES.slice().sort((a, b) => day(a).localeCompare(day(b)));
  const released = byDay.filter(isOut), coming = byDay.filter(t => !isOut(t));
  // A film in theaters (IN_THEATERS_DAYS after its release) still leads as
  // the next release, and the one after it comes second in its place
  // (Andre, 2026-12-19: "Keep Doomsday a while").
  const showing = released.filter(t => t.type === 'film' && inTheaters(day(t), today)).pop() || null;
  const next = showing || coming[0] || null;
  const latest = showing ? (coming[0] || null) : (released[released.length - 1] || null);
  const get = key => all.find(x => x.key === key) || null;
  const picks = [];
  const add = x => { if (x && !picks.some(p => p.key === x.key)) picks.push(x); };
  const ex = EXPLAINERS.filter(e => e.published <= today).sort((a, b) => b.published.localeCompare(a.published))[0] || null;
  const n = {};
  window.TITLES.forEach(t => t.cast.forEach(c => { n[c] = (n[c] || 0) + 1; }));
  const char = next ? next.cast.filter(c => window.CHARACTERS[c]).sort((a, b) => n[b] - n[a])[0] : null;
  const guides = window.GUIDES || [];
  const guideFor = test => { const g = guides.find(test); return g ? get('g:' + g.id) : null; };
  add(ex && get('x:' + ex.id));
  add(next && guideFor(g => g.target === next.id || g.preparesFor === next.id));
  add(guideFor(g => g.character && g.character === (ex && ex.subject ? ex.subject.char : char)) || guideFor(g => g.character && g.character === char));
  if (!picks.some(p => p.kind === 'guide') && guides.length) add(get('g:' + guides[0].id));
  const nextRow = next && get('t:' + next.id);
  add(nextRow && { ...nextRow, soon: true });
  const latestRow = latest && get('t:' + latest.id);
  add(latestRow && (showing ? { ...latestRow, soon: true } : latestRow));
  add(char && all.find(x => x.kind === 'character' && x.id === char));
  add(get('e:10005'));
  const SE = window.MCU_storyEras;
  const newest = released[released.length - 1] || null;
  const era = SE && newest ? SE.eraOfTitle(newest) : null;
  if (era != null) { add(get('r:' + era)); add(get('m:t' + era)); }
  return picks;
}

// An empty, focused box: your recent picks on top, then the picks. A first
// visit, or a cleared Recent, has no Recent heading at all. A recent pick
// isn't repeated below.
function ssEmpty() {
  const all = ssIndex(null);
  const recent = ssRecent().map(k => all.find(x => x.key === k)).filter(Boolean).slice(0, SS_RECENT_MAX).map(x => ({ ...x, recent: true }));
  return recent.concat(ssPicks(all).filter(x => !recent.some(r => r.key === x.key)));
}

// Typed questions (Notion "Search: read a typed question and show the
// questions we answer", Explorations Round 1 · C). Asked only when search,
// near matches included, finds nothing, so no search that works changes
// (src/lib/search-ask.ts reads the question). A name inside it ("who plays
// yelena") lists the rows search has for that name; otherwise the question's
// topic lists the closest question Red Thread answers and a related one
// (src/data/search-questions.ts), each opening its Explainer at the chapter
// that answers it.
const SS_QUESTIONS = 2;
// A name inside a question lists its best few rows, not a whole search.
const SS_ASKED = 5;
// `spoilersOpen(ids)`: whether what these titles give away may show
// (useSpoilers). Without it, held back, as First watch does.
const ssHeld = ids => !ids || !ids.length;
function ssQuestion(id, spoilersOpen, extra) {
  const x = SEARCH_QUESTIONS.find(y => y.id === id);
  const ex = x && EXPLAINERS.find(e => e.id === x.explainer);
  // Or a watch guide; a draft one isn't in GUIDES, so its question waits too.
  const guide = x && x.guide && (window.GUIDES || []).find(g => g.id === x.guide);
  if (!(ex || guide) || !spoilersOpen(x.needs)) return null;
  return { kind: 'question', key: 'q:' + id, id, question: x, ex, guide, label: x.q[ssLang()], n: 0, ...extra };
}
// Every name a question can hold: titles, characters, performers, and the
// works and people outside the MCU, in every language. Built once,
// and again when the other language or the second download arrives.
let ssNameList = null, ssNamesWhole = false;
function ssNames() {
  const I = window.MCU_I18N, all = new Set();
  if (ssNameList && ssNamesWhole === I.complete) return ssNameList;
  ssNamesWhole = I.complete;
  window.TITLES.forEach(t => {
    I.titleNames(t).forEach(n => all.add(n));
    t.cast.forEach(c => { if (window.CHARACTERS[c]) { I.charNames(c).concat(heroNames(c, ssEverything)).forEach(n => all.add(n)); all.add(window.MCU_credit(t, c)); } });
  });
  OUTSIDE_WORKS.forEach(w => Object.values(w.name).forEach(n => all.add(n)));
  OUTSIDE_CHARACTERS.forEach(c => [c.name, c.actor].concat(c.aka ? Object.values(c.aka) : []).forEach(n => all.add(n)));
  return (ssNameList = [...all].filter(Boolean).map(askName));
}
function ssAsk(query, spoilersOpen) {
  const topic = askTopic(query), guide = askGuide(query, SEARCH_QUESTIONS);
  const run = askNameIn(query, ssNames(), topic || (guide && 'order'));
  // What to watch for a guide's subject; a longer name is a title of its own
  // ("captain america civil war").
  if (guide && !(run && run.length > guide.words.length)) {
    const rows = [guide.id, ...(topic ? QUESTION_TOPICS[topic] : []), GUIDE_NEXT].filter((x, i, a) => a.indexOf(x) === i).map(id => ssQuestion(id, spoilersOpen)).filter(Boolean);
    if (rows.length && rows[0].guide) return rows.slice(0, SS_QUESTIONS);
  }
  if (run) {
    // The rows whose own name has those words, never one that only holds
    // their letters ("thor" isn't "author"). The question's word is folded
    // ("spiderman"), which search reads as it reads "Spider-Man".
    const I = window.MCU_I18N;
    const names = o => (o.kind === 'title' ? I.titleNames(o.title)
      : o.kind === 'character' ? I.charNames(o.id).concat(heroNames(o.id, spoilersOpen), o.reality ? I.charNames(window.CHARACTERS[o.id].prime || o.id) : [])
      : o.kind === 'actor' ? [o.label]
      : o.kind === 'outside-work' ? Object.values(o.work.name)
      : o.kind === 'outside-char' ? [o.char.name, o.char.actor].concat(o.char.aka ? Object.values(o.char.aka) : []) : []);
    const rows = ssBuild(run.join(' '), true, spoilersOpen, false).filter(o => names(o).some(n => askHolds(n, run)));
    const own = rows.filter(o => !o.outside), shown = own.length ? own : rows;
    // "Who plays Iron Man?" is about the person, ahead of the films.
    if (askPlays(query)) shown.sort((a, b) => (a.kind === 'title') - (b.kind === 'title'));
    if (shown.length) return shown.slice(0, SS_ASKED).map(o => ({ ...o, asked: true }));
  }
  if (!topic) return [];
  return QUESTION_TOPICS[topic].map(id => ssQuestion(id, spoilersOpen)).filter(Boolean).slice(0, SS_QUESTIONS);
}

// Questions from the first word (Notion "Search: suggest questions from the
// first word, including ones made from our data"; Explorations, page 42, F and
// H). Once the text opens with a question's first word ("what", "who",
// "quando"), the list is the one title or character whose name begins with it,
// then the questions that start that way, narrowed by each word: the ones we
// answer, then ones made from the catalog, one per title or character, the
// answer on the second line. A finished question reads as it did (ssAsk).
const SS_BEGUN = 5;
// Questions about a title or a person wrap on a phone, so fewer lead before a
// name is typed: the list fits above the keyboard.
const SS_BEGUN_DATA = 4;
const ssFlatWords = s => ' ' + ssFold(s).replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
const ssPrime = id => (window.CHARACTERS[id] && window.CHARACTERS[id].prime) || id;
const ssOut = t => !window.MCU_isReleased || window.MCU_isReleased(t);
// Where a title can be watched, in the country chosen in Where to watch: its
// first subscription (or free service), else that it's for rent or to buy.
// Null with nothing to offer, or for a title not out yet, whose details have
// no Where to watch.
function ssWhere(t) {
  const W = window.WATCH || {}, region = window.MCU_region ? window.MCU_region.get() : 'US';
  const o = ssOut(t) && W.titles && W.titles[t.id] && W.titles[t.id][region];
  if (!o) return null;
  const first = (o.stream || [])[0] || (o.free || [])[0];
  if (!first && !(o.rent || []).length && !(o.buy || []).length) return null;
  return (first ? first.name : window.MCU_I18N.tr('suggest.rentOrBuy')) + ' · ' + window.MCU_countryName(region);
}
// Who leads "who" and "which" before a name is typed: characters a title is
// named after ("Thor", "Loki"), those it opens with first, by release; then
// the characters of titles that may be given away (Rewatching, or Seen in
// First watch), most titles first. So First watch never meets someone here it
// hasn't seen or read on a poster.
function ssKnownChars(spoilersOpen) {
  const I = window.MCU_I18N, n = {}, opens = [], holds = [], seen = [];
  const out = window.TITLES.filter(ssOut).sort((a, b) => a.release.localeCompare(b.release));
  out.forEach(t => t.cast.forEach(id => {
    if (!window.CHARACTERS[id] || window.CHARACTERS[id].reality) return;
    n[id] = (n[id] || 0) + 1;
    const names = I.titleNames(t).map(ssFlatWords), own = I.charNames(id).map(ssFlatWords);
    if (names.some(x => own.some(c => x.startsWith(c)))) opens.push(id);
    else if (names.some(x => own.some(c => x.includes(c)))) holds.push(id);
    if (spoilersOpen([t.id])) seen.push(id);
  }));
  return [...new Set([...opens, ...holds, ...seen.sort((a, b) => n[b] - n[a])])];
}
function ssDataQuestion(kind, id) {
  const I = window.MCU_I18N, about = kind === 'when' || kind === 'where' ? 'title' : 'char';
  const base = { kind: 'question', key: 'q:' + kind + ':' + id, id, data: kind, about, n: 0 };
  // "Where can I watch What If…?" keeps one question mark.
  const label = name => DATA_QUESTIONS[kind].q[ssLang()].replace(/\{\w+\}/, () => name).replace(/\?\?$/, '?');
  if (about === 'title') {
    const t = window.TITLES.find(x => x.id === id);
    const sub = kind === 'where' ? ssWhere(t) : !t.story ? null : /\d/.test(t.story) ? I.tr('story.setIn', { story: I.storyLabel(t.story) }) : I.storyLabel(t.story);
    return sub && { ...base, title: t, label: label(I.titleName(t)), sub };
  }
  // The name, the performer and the count as the character's panel says them
  // (char-card.tsx), so a question gives away nothing the panel doesn't.
  const c = window.CHARACTERS[id];
  const sub = kind === 'who' ? c.actor : I.tr('header.count', { n: appearancesOf(window.TITLES, id, ssPrime).length });
  return { ...base, label: label(I.charName(id)), sub };
}
// The questions of one kind: `parts`, what is typed after the words before the
// name, one for each way of asking that fits.
function ssDataRows(kind, parts, spoilersOpen) {
  const I = window.MCU_I18N, make = id => ssDataQuestion(kind, id), title = kind === 'when' || kind === 'where';
  const letters = Math.max(...parts.map(p => ssFlatWords(p.name).replace(/ /g, '').length));
  if (!letters) {
    const ids = title ? window.TITLES.filter(ssOut).sort((a, b) => b.release.localeCompare(a.release)).map(t => t.id) : ssKnownChars(spoilersOpen);
    const rows = [];
    for (const id of ids) { if (rows.length === SS_BEGUN_DATA) break; const r = make(id); if (r) rows.push(r); }
    return { named: false, whole: false, rows };
  }
  // One letter doesn't name anyone yet, as in search itself.
  const known = title ? null : letters < 2 ? ssKnownChars(spoilersOpen) : null;
  const cast = {};
  if (!title) window.TITLES.forEach(t => t.cast.forEach(id => { if (window.CHARACTERS[id] && !window.CHARACTERS[id].reality) cast[id] = (cast[id] || 0) + 1; }));
  const all = title ? window.TITLES.slice().sort((a, b) => a.release.localeCompare(b.release)).map(t => ({ id: t.id, names: I.titleNames(t) }))
    : Object.keys(cast).filter(id => !known || known.includes(id)).sort((a, b) => cast[b] - cast[a]).map(id => ({ id, names: I.charNames(id).concat(heroNames(id, spoilersOpen)) }));
  const hits = all.map(x => ({ ...x, hit: parts.reduce((best, p) => (best === 'whole' ? best : (p.name && askNames(p, x.names)) || best), null) })).filter(x => x.hit);
  // The one whose whole name is typed leads; the rest keep their order.
  const rows = hits.filter(x => x.hit === 'whole').concat(hits.filter(x => x.hit !== 'whole')).map(x => ({ hit: x.hit, row: make(x.id) })).filter(x => x.row);
  return { named: true, whole: !!rows.length && rows[0].hit === 'whole', rows: rows.slice(0, SS_BEGUN).map(x => x.row) };
}
// `rows`: the questions the text is the start of, none when it starts none or
// First watch holds them; `half`: one of them can still be completed (a held
// one counts, so the page doesn't jump on the way to it). Null: read the text
// as any other.
function ssBegun(query, spoilersOpen, start = askStart(query)) {
  if (!start) return null;
  const parts = Object.keys(DATA_QUESTIONS).map(kind => {
    const d = DATA_QUESTIONS[kind];
    const fits = Object.values(d.q).concat(start.only ? [] : d.also || []).map(x => askTemplate(start, x)).filter(Boolean);
    return { kind, fits };
  }).filter(x => x.fits.length);
  const topic = askTopic(query);
  const named = parts.find(x => x.fits.some(p => p.name));
  if (named) {
    // "who plays yelena" is finished with the name: it finds the person.
    if (named.kind === 'who' && (topic || askNameIn(query, ssNames(), topic))) return null;
    const d = ssDataRows(named.kind, named.fits, spoilersOpen);
    return d.rows.length ? { rows: d.rows, half: !d.whole } : null;
  }
  const begun = QUESTION_ORDER.map(id => ({ id, hit: askBegins(start, SEARCH_QUESTIONS.find(x => x.id === id)) })).filter(x => x.hit);
  // Words that already say what the question is about ("which earths"), unless
  // they start a guide's ("what should i watch before").
  if (topic && !begun.some(x => SEARCH_QUESTIONS.find(y => y.id === x.id).guide)) return null;
  if (!begun.length && !parts.length) return null;
  const fixed = begun.map(x => ssQuestion(x.id, spoilersOpen)).filter(Boolean);
  const data = parts.flatMap(x => ssDataRows(x.kind, x.fits, spoilersOpen).rows);
  const rows = fixed.concat(data).slice(0, data.length ? SS_BEGUN_DATA : SS_BEGUN);
  // One question left: a related one follows.
  if (rows.length === 1 && fixed.length) {
    const id = fixed[0].id, near = fixed[0].guide ? [GUIDE_NEXT] : Object.values(QUESTION_TOPICS).find(ids => ids[0] === id) || [];
    const next = [QUESTION_NEXT[id], ...near].filter(x => x && x !== id).map(x => ssQuestion(x, spoilersOpen)).find(Boolean);
    if (next) rows.push(next);
  }
  return { rows, half: !begun.some(x => x.hit === 'whole') };
}
const ssEverything = () => true;
// Whether the text is the start of a question that can still be completed:
// the page behind the box stays as it was, "Nothing found" waits, and Enter
// opens nothing (Andre's board, F and H; app.tsx reads it too).
function ssHalf(query) {
  if (ssFold(query.trim()).length < 2) return false;
  const b = ssBegun(query, ssEverything);
  if (b) return b.half;
  if (!askStart(query) && !askAnyStart(query)) return false;
  if (ssBuild(query).some(x => !x.begun)) return false;
  const any = ssBegun(query, ssEverything, askAnyStart(query));
  if (any) return any.half;
  // A question we'd read once it's finished ("how many earths"), a word short.
  return !!askStart(query) && !ssBuild(query).length && (/\s$/.test(query) || askUnfinished(query, ssNames(), 1));
}
// `outsideAll`: the Outside the MCU group's "N more" was opened. `ask`: read
// the text as a question when nothing matches it.
function ssBuild(query, outsideAll = false, spoilersOpen = ssHeld, ask = true) {
  const I = window.MCU_I18N;
  const q = ssFold(query.trim());
  if (!q) return ssEmpty();
  if (q.length < 2) return [];
  let out = ssIndex(q, spoilersOpen);
  const begun = ask ? ssBegun(query, spoilersOpen) : null;
  if (begun && begun.rows.length) {
    // One name that begins with the text; names that only hold it wait.
    const first = out.filter(o => (o.kind === 'title' || o.kind === 'character') && ssOpens(o, q))
      .sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'title' ? -1 : 1) || (a.kind === 'title' ? a.year - b.year : b.n - a.n))[0];
    return (first ? [first] : []).concat(begun.rows);
  }
  // Last, after every MCU match, so Enter (the top row) never picks it over
  // one; with no MCU match it is all there is, and Enter opens its first row.
  let outside = ssOutsideGroup(q, outsideAll);
  // Nothing matched exactly: try near matches, one letter off in a word of
  // five or more ("avengrs", "thnos"). Their rows read as an exact match's
  // would; only the bold follows the near match.
  if (!out.length && !outside.length && compact(q).length >= NEAR_MIN) {
    ssNear = true;
    try {
      out = ssIndex(q, spoilersOpen).map(o => ({ ...o, near: true }));
      outside = ssOutsideGroup(q, outsideAll).map(o => ({ ...o, near: true }));
    } finally { ssNear = false; }
  }
  if (outside.length && !out.some(o => o.kind === 'explainer' || o.kind === 'character')) outside = outside.concat(ssOutsideExplainer(outside, spoilersOpen));
  if (ask && !out.length && !outside.length) {
    const asked = ssAsk(query, spoilersOpen);
    if (asked.length) return asked;
    const any = ssBegun(query, spoilersOpen, askAnyStart(query));
    return any ? any.rows.map(o => ({ ...o, begun: true })) : [];
  }
  // People: best match, then most titles. Titles: best match, then release
  // order. Explainers, Earths, eras and moments: best match, then their own
  // order.
  // A character with the whole word comes before one it only starts: "peter"
  // lists every Peter before Mike Peterson, whatever they count.
  const part = (o) => o.kind === 'character' && !o.hero && !ssFold(o.label).split(/[^\p{L}\p{N}]+/u).includes(ssFold(query.trim()));
  const rank = (a, b) => !!a.hero - !!b.hero || a.score - b.score || part(a) - part(b) || (a.kind === 'title' ? a.year - b.year : a.ord != null ? a.ord - b.ord : b.n - a.n) || I.compare(a.label, b.label);
  // Characters found by a hero name come after anyone found by their own, and
  // after the titles that hold it: "iron man" still opens the film.
  const named = out.some(o => o.kind === 'character' && !o.hero);
  const late = !named && out.some(o => o.kind === 'title') ? out.filter(o => o.hero).sort(rank).slice(0, SS_LIMIT.character) : [];
  // Explainers come before guides (Andre, 2026-12-26: "Explainers should come
  // before Guides on Search").
  const people = ['explainer', 'guide', 'actor', 'character'].flatMap(kind => out.filter(o => o.kind === kind && !(o.hero && late.length)).sort(rank).slice(0, (kind === 'explainer' && ssExplainerWord(q)) || (kind === 'guide' && ssGuideWord(q)) ? Infinity : SS_LIMIT[kind]));
  // The Explainers the characters found are in: below them, so Enter still
  // picks the character, or with the Explainers already found by name.
  const chars = people.filter(o => o.kind === 'character' && !(named && o.hero));
  const found = people.filter(o => o.kind === 'explainer');
  if (chars.length && found.length < SS_LIMIT.explainer) {
    const prime = id => (window.CHARACTERS[id] && window.CHARACTERS[id].prime) || id;
    const want = chars.map(c => prime(c.id)).filter((p, i, a) => a.indexOf(p) === i);
    const lang = ssLang();
    const linked = [];
    EXPLAINERS.forEach((ex, ord) => {
      if (found.some(f => f.id === ex.id)) return;
      const who = ssExplainerPeople(ex, spoilersOpen), w = want.findIndex(p => who.indexOf(p) !== -1);
      if (w === -1) return;
      const about = ex.subject && prime(ex.subject.char) === want[w] ? 0 : 1;
      linked.push({ kind: 'explainer', key: 'x:' + ex.id, id: ex.id, ex, label: ex.title[lang], n: 0, ord, score: 3, match: I.charName(want[w]), rankBy: [w, about, ord] });
    });
    linked.sort((a, b) => a.rankBy[0] - b.rankBy[0] || a.rankBy[1] - b.rankBy[1] || a.rankBy[2] - b.rankBy[2]);
    const extra = linked.slice(0, SS_LIMIT.explainer - found.length);
    if (found.length) people.splice(people.indexOf(found[found.length - 1]) + 1, 0, ...extra);
    else if (extra.length) {
      // Found only through a character: below the characters, and the guides
      // follow, so Explainers still come before them.
      const guides = people.filter(o => o.kind === 'guide');
      people.splice(0, people.length, ...people.filter(o => o.kind !== 'guide'), ...extra, ...guides);
    }
  }
  const places = SS_PLACES.flatMap(kind => out.filter(o => o.kind === kind).sort(rank).slice(0, kind === 'earth' && ssEarthWord(q) ? Infinity : SS_LIMIT[kind]));
  // Titles get the room the others don't use, up to eight rows in all.
  const titles = out.filter(o => o.kind === 'title').sort(rank).slice(0, Math.max(SS_LIMIT.title, 8 - people.length - places.length)).concat(late);
  // The kind's own word goes to an Earth (Andre, 2026-12-15: "Open an
  // Earth"): the first Earth (the Sacred Timeline) leads, so it's the top
  // suggestion and what Enter opens; the Explainers that cover Earths come
  // right after it, in view, and the other Earths follow under "More Earths"
  // rather than pushing the Explainers past twelve rows.
  if (ssEarthWord(q)) {
    const earths = places.filter(o => o.kind === 'earth');
    const ex = people.filter(o => o.kind === 'explainer');
    if (earths.length && ex.length) return earths.slice(0, 1).concat(ex, earths.slice(1).map(o => ({ ...o, more: true })), people.filter(o => o.kind !== 'explainer'), titles, places.filter(o => o.kind !== 'earth'), outside);
  }
  // Text that opens like a question and is a title's name ("what if"): the
  // titles lead (page 42, F: "Titles move above Explainers when the title's
  // name begins with what's typed").
  if (titles.length && askStart(query) && ssOpens(titles[0], q)) return titles.concat(people, places, outside);
  return people.concat(titles, places, outside);
}
// Whether a title's or a character's name begins with the text.
function ssOpens(o, q) {
  const names = o.kind === 'title' ? window.MCU_I18N.titleNames(o.title) : window.MCU_I18N.charNames(o.id);
  return names.some(n => { const m = matchText(n, q); return !!m && m.start === 0; });
}

// Bold the matched part, the letters it matched in the shown name ("xmen"
// bolds "X-Men"); when the shown name matched only in another language, show
// it plain. `near`: the row is a near match, so bold its near match.
function SsLabel({ text, query, near = false }) {
  const m = query.trim() ? matchText(text, query.trim(), near) : null;
  if (!m) return text;
  return <>{text.slice(0, m.start)}<b>{text.slice(m.start, m.end)}</b>{text.slice(m.end)}</>;
}

function SsThumb({ item }) {
  const media = window.MEDIA;
  const [failed, setFailed] = React.useState(false);
  // Outside the MCU: a work's TMDB poster, shaped like a title's; a person's
  // TMDB portrait, shaped like a character's (their initials where there is
  // none); "N more" a chevron in the face's place, so the names line up.
  if (item.kind === 'outside-work' || item.kind === 'outside-earth') return (
    <span className="ss-thumb inline-flex h-9 w-6 flex-none overflow-hidden rounded-xs bg-muted [&_img]:block [&_img]:size-full [&_img]:object-cover">
      {media && !failed && <img src={media.poster_base + item.work.poster} alt="" loading="lazy" onError={() => setFailed(true)}/>}
    </span>
  );
  // A studio line: its first works as a stack, as everywhere a line is named
  // (docs/STANDARDS.md, "A group of titles is drawn as a poster stack"), in a
  // character's 32px column so the names line up.
  if (item.kind === 'outside-line') return (
    <span className="ss-thumb o-stack relative inline-block h-9 w-8 flex-none" aria-hidden="true" data-cards={Math.min(3, item.works.length)}>
      {item.works.slice(0, 3).map((w, i) => (
        <span key={w.id} className="absolute top-0 h-9 w-6 overflow-hidden rounded-xs bg-muted ring-[0.75px] ring-background [&_img]:block [&_img]:size-full [&_img]:object-cover" style={{ left: i * 4 }}>
          {media && <img src={media.poster_base + w.poster} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}/>}
        </span>
      ))}
    </span>
  );
  if (item.kind === 'outside-char') {
    const initials = item.char.name.split(/\s+/).filter(w => /^\p{L}/u.test(w)).slice(0, 2).map(w => w[0]).join('');
    return (
      <span className="ss-thumb inline-flex size-8 flex-none items-center justify-center overflow-hidden rounded-full bg-muted text-caption font-bold text-muted-foreground [&_img]:block [&_img]:size-full [&_img]:object-cover">
        {media && item.char.portrait && !failed ? <img src={media.profile_base + item.char.portrait} alt="" loading="lazy" onError={() => setFailed(true)}/> : <span aria-hidden="true">{initials}</span>}
      </span>
    );
  }
  if (item.kind === 'outside-more') return <span className="ss-thumb flex size-8 flex-none items-center justify-center text-muted-foreground [&_svg]:size-4" aria-hidden="true"><ChevronDownIcon/></span>;
  // An Earth with no lane on the Multiverse shows the poster of the one title
  // it opens, its reality's dot on the corner, so it reads like the title row
  // it leads to (Round 3 · Earth rows, B: Andre, 2026-12-15, "Switch it to
  // B"); an Earth with a lane keeps its disc. Both take the disc's width, so
  // the names line up.
  if (item.kind === 'earth' && !item.earth.lane) return (
    <span className="ss-thumb flex h-9 w-8 flex-none justify-center">
      <span className="relative h-9 w-6">
        <span className="poster absolute inset-0 overflow-hidden rounded-xs bg-muted [&_img]:block [&_img]:size-full [&_img]:object-cover"><window.PosterArt title={item.title}/></span>
        <span className="ss-dot absolute -right-1 -bottom-1 size-2.5 rounded-full ring-2 ring-popover group-[.on]:ring-accent" style={{ background: window.realityColor(item.id) }}/>
      </span>
    </span>
  );
  if (item.kind === 'earth') return <span className="ss-thumb flex size-8 flex-none items-center justify-center rounded-full bg-muted"><span className="size-3 rounded-full" style={{ background: window.realityColor(item.id) }}/></span>;
  // A question about a title: its poster, in an Explainer's width so the text
  // lines up. One about a character shows their photo (below).
  if (item.kind === 'question' && item.about === 'title') return (
    <span className="ss-thumb flex h-9 w-8 flex-none justify-center">
      <span className="poster h-9 w-6 overflow-hidden rounded-xs bg-muted [&_img]:block [&_img]:size-full [&_img]:object-cover"><window.PosterArt title={item.title}/></span>
    </span>
  );
  // An Explainer, or a question it answers: two of its posters, one behind
  // the other (Round 2's Explainer row), from the catalog or outside the MCU
  // (Every Earth's Logan).
  if (item.kind === 'explainer' || (item.kind === 'question' && item.ex)) {
    const [a, b] = item.ex.art.map(id => {
      const t = window.TITLES.find(x => x.id === id), w = !t && ssOutsideWork.get(id);
      return t ? <window.PosterArt title={t}/> : w && media ? <img src={media.poster_base + w.poster} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}/> : null;
    });
    const art = 'absolute overflow-hidden rounded-xs bg-muted [&_img]:block [&_img]:size-full [&_img]:object-cover';
    return (
      <span className="ss-thumb relative h-9 w-8 flex-none">
        {b && <span className={art + ' top-0.5 right-0 h-8 w-[22px]'}>{b}</span>}
        {a && <span className={art + ' top-0 left-0 h-9 w-6 ring-1 ring-popover'}>{a}</span>}
      </span>
    );
  }
  if (item.kind === 'title' || item.kind === 'era' || item.kind === 'moment') return <span className="ss-thumb inline-flex flex-none items-center justify-center overflow-hidden text-caption font-bold text-(--on-color) [&_img]:block [&_img]:size-full [&_img]:object-cover poster h-9 w-6 rounded-xs bg-muted"><window.PosterArt title={item.title}/></span>;
  // A guide, or the question it answers: its round badge.
  if (item.kind === 'guide' || item.guide) return <span className="ss-thumb inline-flex flex-none items-center justify-center overflow-hidden text-caption font-bold text-(--on-color) [&_img]:block [&_img]:size-full [&_img]:object-cover guide size-8 rounded-full"><window.GuideArt guide={item.guide} size={32} round/></span>;
  const id = item.kind === 'actor' ? item.chars[0] : item.id;
  const c = window.CHARACTERS[id] || {};
  // A row naming a specific performer shows that performer's face, so the
  // recast rows are told apart by more than their text.
  const url = item.actor ? window.performerPortrait(item.actor, id) : (() => {
    const path = media && media.actors && media.actors[id];
    return path && (window.mediaURL ? window.mediaURL('a', id, media.profile_base + path) : media.profile_base + path);
  })();
  return (
    <span className="ss-thumb inline-flex flex-none items-center justify-center overflow-hidden text-caption font-bold text-(--on-color) [&_img]:block [&_img]:size-full [&_img]:object-cover face size-8 rounded-full" style={{ background: c.color || '#555' }}>
      {url && !failed ? <img src={url} alt="" loading="lazy" onError={() => setFailed(true)}/> : <span aria-hidden="true">{c.initials}</span>}
    </span>
  );
}

// `portalTo` (optional element) renders the list there instead of beside the
// input: the mobile box is too small to anchor it, so it spans the search row.
// `onSubmit` (optional) is Enter with no suggestion highlighted: it gets the
// typed text and returns true when it acted on it (on Guides, where there is
// nothing to filter, it opens Titles with that search: Notion "Search: Enter
// on the Guides page does nothing"). Anywhere else the text keeps filtering
// as you type and Enter does nothing more.
const SS_PAUSE = 600, SS_PAUSE_WORD = 1500;
function SearchInput({ value, onChange, onPickTitle, onPickPerson, onSubmit, placeholder, ariaLabel, portalTo }) {
  const I = window.MCU_I18N;
  const { tr, lang } = window.useI18n();
  const [focused, setFocused] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const inputRef = React.useRef(null);
  const listId = React.useId();
  // Bumped when Recent changes; focus rebuilds too, so a pick made in the
  // other search box (desktop or phone) shows.
  const [recentN, setRecentN] = React.useState(0);
  // The text whose Outside the MCU group was opened past its first rows; a
  // new text starts closed again.
  const [outsideFor, setOutsideFor] = React.useState(null);
  const outsideAll = outsideFor === value;
  // First watch holds back the questions whose chapter's heading it hides.
  const spoilersOpen = useSpoilers().open;
  // "Where can I watch…?" answers for the country chosen in Where to watch.
  const region = React.useSyncExternalStore(window.MCU_region.subscribe, window.MCU_region.get);
  // The rest of the names (loadAll in i18n.js), and all that comes with the
  // second download: asked for now if they aren't here, since search needs them.
  const more = useLater();
  const names = React.useSyncExternalStore(window.MCU_I18N.onArrival, () => window.MCU_I18N.complete);
  React.useEffect(() => { if (focused) { loadLater().catch(() => {}); window.MCU_I18N.loadAll().catch(() => {}); } }, [focused]);
  const found = React.useMemo(() => ssBuild(value, outsideAll, spoilersOpen), [value, lang, recentN, focused, outsideAll, spoilersOpen, region, more, names]);
  const half = React.useMemo(() => ssHalf(value), [value, lang, region, more, names]);
  // Nothing found (Notion "Search: say when nothing is found, with questions
  // to try"): a line that says so, then two questions to try. It waits for a
  // pause in the typing, longer when the last word is the start of one that
  // would find something ("who plays yel"), so it never flashes on the way to
  // a match; once up, it stays while the text goes on finding nothing.
  // `settled` is the text it last said it for, which a screen reader hears.
  const nothing = !found.length && ssFold(value.trim()).length >= 2;
  const unfinished = React.useMemo(() => nothing && (half || askUnfinished(value, ssNames())), [nothing, value, half, more, names]);
  const [settled, setSettled] = React.useState(null);
  React.useEffect(() => {
    if (!nothing) { setSettled(null); return undefined; }
    const t = setTimeout(() => setSettled(value), unfinished ? SS_PAUSE_WORD : SS_PAUSE);
    return () => clearTimeout(t);
  }, [value, nothing, unfinished]);
  const saysNothing = nothing && settled !== null && (settled === value || !unfinished);
  const items = React.useMemo(() => (saysNothing ? QUESTIONS_TO_TRY.map(id => ssQuestion(id, spoilersOpen, { toTry: true })).filter(Boolean) : found), [saysNothing, found, spoilersOpen, lang]);
  const open = focused && !dismissed && (items.length > 0 || saysNothing);
  React.useEffect(() => { setActive(-1); }, [value]);
  // Phones: the list ends above the keyboard, which covers the page without
  // resizing it (iOS), and scrolls inside when it's longer.
  const popRef = React.useRef(null);
  const [room, setRoom] = React.useState(null);
  React.useLayoutEffect(() => {
    const vv = window.visualViewport;
    if (!open || !portalTo || !vv) return undefined;
    const fit = () => { if (popRef.current) setRoom(Math.max(160, Math.floor(vv.offsetTop + vv.height - popRef.current.getBoundingClientRect().top - 8))); };
    fit();
    vv.addEventListener('resize', fit);
    vv.addEventListener('scroll', fit);
    return () => { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); };
  }, [open, portalTo]);

  const pick = (item, viaKeyboard = false) => {
    // "N more" opens the rest of Outside the MCU in place; the highlight
    // stays where it was, now on the first row it showed.
    if (item.outside === 'more') { setOutsideFor(value); return; }
    // Outside the MCU opens its Details panel (app.tsx) and keeps the typed
    // text, like a title. Not kept in Recent: the empty box is the MCU's.
    if (item.outside) {
      if (inputRef.current) inputRef.current.blur();
      setDismissed(true);
      setActive(-1);
      window.MCU_openOutside?.(item.outside, item.id);
      return;
    }
    // Recent keeps what was opened: for a question, its Explainer, title or
    // character.
    const opened = item.kind !== 'question' ? item.key : item.about === 'title' ? 't:' + item.id
      : item.about ? (ssIndex(null).find(x => x.kind === 'character' && x.id === item.id) || item).key : item.guide ? 'g:' + item.guide.id : 'x:' + item.ex.id;
    ssRemember(opened);
    setRecentN(n => n + 1);
    // A question about a title or a character opens its details at the answer.
    if (item.about && window.MCU_openAnswer) {
      if (inputRef.current) inputRef.current.blur();
      setDismissed(true);
      setActive(-1);
      window.MCU_openAnswer(item.data, item.id);
      return;
    }
    // One a guide answers opens the guide, as its own row does.
    if (item.kind === 'question' && item.guide && window.MCU_openGuide) {
      if (inputRef.current) inputRef.current.blur();
      setDismissed(true);
      setActive(-1);
      window.MCU_openGuide(item.guide.id, null, { fromSearch: true });
      return;
    }
    // A question opens its Explainer at the chapter that answers it.
    if (item.kind === 'question' && window.MCU_openExplainer) {
      if (inputRef.current) inputRef.current.blur();
      setDismissed(true);
      setActive(-1);
      const { chapter = 0, at } = item.question;
      window.MCU_openExplainer(item.ex.id, chapter, at && [at, '#ex-ch-' + chapter]);
      return;
    }
    // An Explainer opens its page on Guides (app.tsx), at the Earth it was
    // found by; the box keeps the text, as for a guide.
    if (item.kind === 'explainer' && window.MCU_openExplainer) {
      if (inputRef.current) inputRef.current.blur();
      setDismissed(true);
      setActive(-1);
      window.MCU_openExplainer(item.id, undefined, item.at);
      return;
    }
    // Guides and characters keep the typed text too, like titles (Andre,
    // 2026-12-07: "The search field is still clearing out here when I select
    // a result from its dropdown").
    if (item.kind === 'guide' && window.MCU_openGuide) {
      if (inputRef.current) inputRef.current.blur();
      setDismissed(true);
      setActive(-1);
      // From search: an open guide is left with the toast's way back (app.tsx).
      window.MCU_openGuide(item.id, null, { fromSearch: true });
      return;
    }
    // A character (or an actor who plays one) opens the character view, with
    // its stepper, instead of becoming a text search; the box keeps the text.
    if ((item.kind === 'actor' || item.kind === 'character') && onPickPerson && onPickPerson(item, { viaKeyboard })) {
      if (inputRef.current) inputRef.current.blur();
      setDismissed(true);
      setActive(-1);
      return;
    }
    // An Earth with no lane on the Multiverse (838, 96283, 120703, the Void,
    // the X-Men's, 1127) opens its one title, selected with its details: on
    // the Multiverse it had nowhere to go, and the pick seemed to do nothing
    // (Andre, 2026-12-15). The row says so before the pick: it shows that
    // title's poster (SsThumb, Round 3 · B).
    if (item.kind === 'earth' && !item.earth.lane && onPickTitle) {
      onChange('');
      onPickTitle(item.title.id);
      if (inputRef.current) inputRef.current.blur();
      setDismissed(true);
      setActive(-1);
      return;
    }
    // An Earth, era, Saga, turning point or Nexus event goes where
    // MCU_searchGo takes it (app.tsx). The box clears: unlike a title's name,
    // the typed text ("blip", "838") would filter the destination away.
    if (SS_PLACES.indexOf(item.kind) !== -1) {
      if (window.MCU_searchGo && window.MCU_searchGo(item)) {
        onChange('');
        if (inputRef.current) inputRef.current.blur();
      }
      setDismissed(true);
      setActive(-1);
      return;
    }
    // Picking a title NAVIGATES to it rather than filtering by its name: the
    // box keeps what was typed, never the title's name, which would narrow
    // the canvas to that one title. The search stays (Andre, 2026-12-07: "I
    // don't think the search bar should clear"), and the title opens
    // selected.
    // Typing text and not picking still filters, exactly as before, and the
    // phase, type and collection filters are left alone either way.
    if (item.kind === 'title' && onPickTitle) {
      onPickTitle(item.id);
      // Details open now: let go of the box (and the phone keyboard).
      if (inputRef.current) inputRef.current.blur();
    } else {
      onChange(item.label);
    }
    setDismissed(true);
    setActive(-1);
  };
  // The X on a recent pick (or Delete on the highlighted one) forgets it.
  const forget = (item) => {
    ssForget(item.key);
    setRecentN(n => n + 1);
    setActive(-1);
  };
  const onKeyDown = (e) => {
    if ((e.key === 'Delete' || (e.key === 'Backspace' && e.shiftKey)) && open && active >= 0 && items[active].recent) { e.preventDefault(); forget(items[active]); return; }
    if (e.key === 'Escape') { if (open) { e.preventDefault(); setDismissed(true); } return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!items.length) return;
      e.preventDefault();
      setDismissed(false);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      // Cycle through the options and back to the box itself (-1).
      setActive(i => {
        const next = i + step;
        if (next >= items.length) return -1;
        if (next < -1) return items.length - 1;
        return next;
      });
      return;
    }
    if (e.key === 'Enter' && open && active >= 0) { e.preventDefault(); pick(items[active], true); return; }
    // A question still half typed: Enter opens nothing by surprise.
    if (e.key === 'Enter' && half) { e.preventDefault(); return; }
    // No title matches the text but a suggestion does ("earth", "blip"): the
    // canvas is left alone (app.tsx, searchElsewhere), so Enter picks the top
    // suggestion (Andre, 2026-12-13: "Yes, do that").
    if (e.key === 'Enter' && value.trim() && window.MCU_searchElsewhere && items.length) { e.preventDefault(); pick(items[0], true); return; }
    if (e.key === 'Enter' && onSubmit && value.trim() && onSubmit(value)) {
      e.preventDefault();
      // The results take over: let go of the box (and the phone keyboard).
      if (inputRef.current) inputRef.current.blur();
      setDismissed(true);
      setActive(-1);
    }
  };
  const secondary = (item) => {
    // Outside the MCU: a work's studio line and year ("Fox’s X-Men · 2003"),
    // a person's performer and first work, as a character row names its
    // performer.
    if (item.kind === 'outside-line') {
      const films = item.works.filter(w => w.kind === 'film').length, series = item.works.length - films;
      const count = !series ? tr('explainer.films', { n: films }) : !films ? tr('explainer.seriesCount', { n: series }) : tr('explainer.filmsAndSeries', { films: tr('explainer.films', { n: films }), series: tr('explainer.seriesCount', { n: series }) });
      return tr('suggest.outsideLine', { count });
    }
    if (item.kind === 'outside-work') { const l = STUDIO_LINES.find(x => x.id === item.work.line); return `${l ? l.name[ssLang()] : item.work.studio} · ${item.work.year}`; }
    // An Earth: its nickname, else the work it opens.
    if (item.kind === 'outside-earth') return item.earth.nickname ? item.earth.nickname[ssLang()] : item.work.name[ssLang()];
    if (item.kind === 'outside-char') return item.first ? `${item.char.actor} · ${item.first.name[ssLang()]}` : item.char.actor;
    if (item.kind === 'outside-more') return null;
    if (item.kind === 'guide') return `${window.MCU_GUIDE.kind(item.guide)} · ${window.MCU_GUIDE.size(item.guide)}`;
    // A question names the Explainer or guide it opens, or gives the answer.
    if (item.kind === 'question') return <span className="truncate">{item.about ? item.sub : item.guide ? window.MCU_GUIDE.name(item.guide) : item.ex.title[ssLang()]}</span>;
    // An Explainer found by a key word says why, the typed part in bold.
    if (item.kind === 'explainer') {
      if (item.all) return tr('guide.shelf.seeAll');
      if (item.covers) return tr('suggest.covers', { n: item.covers });
      if (!item.match) return tr('explainer.kicker', { n: item.ex.minutes });
      const [pre, post] = tr('suggest.matches', { name: '\u0001' }).split('\u0001');
      return <span className="truncate">{pre}<SsLabel text={item.match} query={value} near={item.near}/>{post}</span>;
    }
    if (SS_PLACES.indexOf(item.kind) !== -1) return item.sub;
    if (item.kind === 'actor') return tr('suggest.as', { names: item.chars.map(id => I.charName(id)).join(', ') });
    // A character with variants names its reality on every row, the Sacred
    // Timeline included; the dot alone carries the color.
    if (item.kind === 'character') {
      const who = item.actor || window.MCU_creditRoster()[item.id][0].name;
      return item.reality ? <><span className="truncate">{who}</span><window.RealityTag reality={item.reality} always muted className="flex-none"/></> : who;
    }
    // A title from another reality names it (and nothing on the Sacred Timeline).
    // The empty box's next release says when it's out.
    const when = item.soon && I.release(item.title).date ? tr('suggest.out', { date: I.release(item.title).date }) : item.year;
    return <><span className="truncate">{`${tr('type.' + item.title.type + '.one')} · ${when}`}</span><window.RealityTag title={item.title} className="flex-none"/></>;
  };

  let lastKind = null;
  const pop = open ? (
    <ul className="ss-pop absolute top-[calc(100%+6px)] left-0 z-80 m-0 max-h-[min(60vh,520px)] w-full max-w-[520px] min-w-80 list-none overflow-y-auto rounded-md bg-popover p-1.5 text-popover-foreground shadow-md ring-1 ring-foreground/10 in-[.m-searchrow]:max-w-none in-[.m-searchrow]:min-w-0" style={portalTo && room ? { maxHeight: `min(60vh, 520px, ${room}px)` } : undefined} ref={popRef} id={listId} role="listbox" aria-label={tr('suggest.label')}>
      {saysNothing && <li className="ss-nothing px-2 pt-2 pb-2.5 text-body wrap-anywhere text-muted-foreground" role="presentation">{tr('suggest.nothing', { q: value.trim() })}</li>}
      {items.map((item, i) => {
        const group = item.recent ? 'recent' : item.more ? 'moreEarth' : item.outside ? 'outside' : item.toTry ? 'tryQuestion' : item.kind;
        const head = group !== lastKind ? tr('suggest.' + group + 's') : null;
        lastKind = group;
        return (
          <React.Fragment key={item.key}>
            {head && <li className="ss-head px-2 py-1.5 text-label font-medium text-muted-foreground" role="presentation">{head}</li>}
            <li id={`${listId}-${i}`} role="option" aria-selected={i === active} data-kind={item.kind} data-recent={item.recent ? '' : undefined} data-near={item.near ? '' : undefined} data-asked={item.asked ? '' : undefined}
              aria-label={item.outside === 'more' ? tr('suggest.outsideMoreAria', { n: item.n }) : undefined}
              className={`ss-item group flex min-h-[max(44px,2.75rem)] cursor-pointer items-center gap-2.5 rounded-sm px-2 py-[5px]${i === active ? ' on bg-accent text-accent-foreground' : ''}`}
              onMouseDown={e => e.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => pick(item)}>
              <SsThumb item={item}/>
              {/* A question reads whole: it wraps instead of being cut. */}
              <span className="ss-text flex min-w-0 flex-1 flex-col">
                <span className={`ss-main ${item.kind === 'question' ? 'text-pretty' : 'truncate'} text-body text-(--dim) [&_b]:font-bold [&_b]:text-foreground`}>{item.outside === 'more' ? tr('suggest.outsideMore', { n: item.n }) : <SsLabel text={item.label} query={value} near={item.near}/>}</span>
                <span className="ss-sub flex min-w-0 items-center gap-1.5 truncate text-caption text-muted-foreground [&_b]:font-bold [&_b]:text-foreground">{ssClip(secondary(item))}</span>
              </span>
              {/* A recent pick's X: on hover or highlight on desktop, always on
                  touch screens. Not a separate control for assistive tech (an
                  option holds no buttons): Delete forgets the highlighted one. */}
              {item.recent && <span aria-hidden="true" title={tr('suggest.forget', { name: item.label })}
                className="ss-x flex size-8 flex-none items-center justify-center rounded-sm text-muted-foreground opacity-0 group-hover:opacity-100 group-[.on]:opacity-100 hover:bg-muted hover:text-foreground [@media(hover:none)]:opacity-100 [&_svg]:size-4"
                onMouseDown={e => e.preventDefault()} onClick={e => { e.stopPropagation(); forget(item); }}><XIcon/></span>}
              {!item.recent && !item.outside && item.kind !== 'title' && item.kind !== 'guide' && item.kind !== 'moment' && item.kind !== 'explainer' && item.kind !== 'question' && <span className="ss-count flex-none text-caption tabular-nums text-muted-foreground">{tr('header.count', { n: item.n })}</span>}
            </li>
          </React.Fragment>
        );
      })}
    </ul>
  ) : null;
  return (
    <>
      <input ref={inputRef} value={value} placeholder={placeholder} aria-label={ariaLabel}
        role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        onChange={e => { onChange(e.target.value); setDismissed(false); }}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onKeyDown={onKeyDown}/>
      {/* Said by a screen reader once the typing pauses: the list itself is
          only heard when it's stepped through. */}
      <span className="ss-status sr-only" role="status">{open && saysNothing ? tr('suggest.nothing', { q: settled.trim() }) : ''}</span>
      {portalTo ? ReactDOM.createPortal(pop, portalTo) : pop}
    </>
  );
}
window.SearchInput = SearchInput;
// Whether the text finds anything but titles (an Earth, an era, a guide, a
// person, a question we answer): app.tsx leaves the canvas alone when no title
// matches but this does. A title found by its name inside a question
// ("wandavision how many episodes") counts: the text itself matches no title.
window.MCU_searchSuggests = (q) => ssBuild(q).some(x => x.kind !== 'title' || x.asked);
// Whether the text is a question still half typed (app.tsx: the page behind
// stays as it was, neither narrowed nor emptied).
window.MCU_searchHalf = ssHalf;
// Whether anything in search matches the typed text exactly (titles, people,
// Earths, eras, guides, Explainers, Outside the MCU). The Titles list tries
// near matches only when nothing does, so "terra", which names the Earths,
// leaves the canvas alone (Notion "Search: find near matches").
window.MCU_searchExact = (query, spoilersOpen = ssHeld) => {
  const q = ssFold(String(query).trim());
  if (q.length < 2) return false;
  return ssIndex(q, spoilersOpen).length > 0 || ssOutside(q).length > 0;
};

// Exported so the shared `window` surface can be typed from the real
// implementations rather than a second, drifting copy of their signatures
// (src/types/globals.d.ts). The window publication above stays: it is what
// every reader and 15 of the QA checks still use. docs/V4-PLAN.md §5.3.
export { SearchInput };
