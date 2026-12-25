// Search matching shared by the search box's suggestions (search-suggest.tsx),
// the Titles list's filter (app.tsx) and the highlight that marks what matched
// (mobile.tsx Highlight). Notion "Search: find near matches ("xmen" finds
// X-Men, small typos, missing spaces and hyphens)", V7 Batch 3.
//
// 1. Case, accents, spaces and punctuation don't matter: "xmen", "x men" and
//    "x-men" all find X-Men, "spiderman" every Spider-Man, "homem aranha"
//    "Homem-Aranha". Names and the typed text are compared with these removed,
//    and every compared letter remembers where it sits in the shown name, so
//    the highlight still marks the right letters.
// 2. Near matches: a typed word of 5+ letters still finds a name with one
//    wrong, missing, extra or swapped letter ("avengrs", "thnos"), at the start
//    of one of its words. Callers try these only when nothing matches exactly,
//    so they never outrank an exact match.
// 3. Short forms (Andre, 2026-12-20: "Build its picks"): "dr strange",
//    "gotg", "nwh", "spidey", "sem volta pra casa". A short form typed on its
//    own stands for the whole name, in both languages; "dr", "spidey" and
//    "pra" stand for a word anywhere in what's typed. "cap" needs none (it
//    starts "Captain"), and "mcu" / "ucm" are left out: they can't narrow
//    anything.

const fold = (s: string): string => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// What doesn't count: spaces, hyphens and dashes, periods, colons, commas,
// apostrophes, ! ? ( ) / & and the middle dot.
const SEP = /[\s\-\u2010-\u2015:.,'’ʼ!?()/&·]/;

// Near matches start at this many compared letters.
export const NEAR_MIN = 5;

interface Folded {
  s: string;          // the compared letters
  from: number[];     // where each one sits in the original text
  start: boolean[];   // whether it starts a word
}

const cache = new Map<string, Folded>();

function folded(text: string): Folded {
  const hit = cache.get(text);
  if (hit) return hit;
  let s = '';
  const from: number[] = [], start: boolean[] = [];
  let gap = true;
  for (let i = 0; i < text.length; i++) {
    for (const ch of fold(text[i])) {
      if (SEP.test(ch)) { gap = true; continue; }
      s += ch; from.push(i); start.push(gap);
      gap = false;
    }
  }
  const f = { s, from, start };
  if (cache.size > 5000) cache.clear();
  cache.set(text, f);
  return f;
}

/** The typed text as it is compared: folded, with spaces and punctuation gone. */
export const compact = (q: string): string => folded(q).s;

// A short form typed on its own: the names it stands for, in English and
// Portuguese (initials work in both).
const WHOLE: Record<string, string[]> = {
  gotg: ['guardians of the galaxy', 'guardioes da galaxia'],
  gdg: ['guardioes da galaxia', 'guardians of the galaxy'],
  aou: ['age of ultron', 'era de ultron'],
  iw: ['infinity war', 'guerra infinita'],
  nwh: ['no way home', 'sem volta para casa'],
  mom: ['multiverse of madness', 'multiverso da loucura'],
  ff: ['fantastic four', 'quarteto fantastico'],
  f4: ['fantastic four', 'quarteto fantastico'],
  qf: ['quarteto fantastico', 'fantastic four'],
  dd: ['daredevil', 'demolidor'],
  tfatws: ['falcon and the winter soldier', 'falcao e o soldado invernal'],
};
// A short form for one word, anywhere in what's typed.
const WORD: Array<[RegExp, string[]]> = [
  [/(^|[^a-z0-9])dr\.?(?=$|[^a-z0-9])/g, ['doctor', 'doutor']],
  [/(^|[^a-z0-9])spidey(?=$|[^a-z0-9])/g, ['spider-man']],
  [/(^|[^a-z0-9])pra(?=$|[^a-z0-9])/g, ['para']],
];

const forms = new Map<string, string[]>();
/** What the typed text is compared as: itself, and what its short forms stand for. */
export function variants(query: string): string[] {
  const hit = forms.get(query);
  if (hit) return hit;
  // A short form for a whole name comes first; its own letters ("dd") then
  // count only where they start a word, never inside one ("Middle").
  const whole = WHOLE[compact(query)];
  const out = whole ? [...whole, query] : [query];
  const f = fold(query.trim());
  WORD.forEach(([re, words]) => {
    re.lastIndex = 0;
    if (!re.test(f)) return;
    words.forEach(w => { re.lastIndex = 0; out.push(f.replace(re, '$1' + w)); });
  });
  if (forms.size > 500) forms.clear();
  forms.set(query, out);
  return out;
}

/** One wrong, missing, extra or swapped letter at most (optimal string alignment ≤ 1). */
export function withinOne(a: string, b: string): boolean {
  if (a === b) return true;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0;
  while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) {
    // One substitution, or two neighbors swapped.
    if (a.slice(i + 1) === b.slice(i + 1)) return true;
    return i + 1 < la && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
  }
  // One letter missing from the shorter.
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

export interface Match {
  /** 0: starts the name or one of its words, 1: inside a word, 2: a near match. */
  score: 0 | 1 | 2;
  /** The matched part of the original text: [start, end). */
  start: number;
  end: number;
}

/**
 * Where `query` matches `text`, or null. `near` allows a near match when there
 * is no exact one (the caller decides when: only once nothing matched exactly).
 */
const isShortForm = (query: string): boolean => !!WHOLE[compact(query)];

function exactIn(f: Folded, q: string, wordStart = false): Match | null {
  let first: Match | null = null;
  for (let at = f.s.indexOf(q); at >= 0; at = f.s.indexOf(q, at + 1)) {
    const m: Match = { score: f.start[at] ? 0 : 1, start: f.from[at], end: f.from[at + q.length - 1] + 1 };
    if (m.score === 0) return m;
    if (!first && !wordStart) first = m;
  }
  return first;
}

export function matchText(text: string, query: string, near = false): Match | null {
  const q = compact(query);
  if (!q) return null;
  const f = folded(text);
  let first: Match | null = null;
  const strict = isShortForm(query);
  for (const v of variants(query)) {
    const m = exactIn(f, compact(v), strict && v === query);
    if (m && m.score === 0) return m;
    if (m && !first) first = m;
  }
  if (first || !near || q.length < NEAR_MIN) return first;
  const n = q.length;
  for (let p = 0; p < f.s.length; p++) {
    if (!f.start[p]) continue;
    for (const len of [n, n + 1, n - 1]) {
      if (p + len > f.s.length) continue;
      if (withinOne(q, f.s.slice(p, p + len))) return { score: 2, start: f.from[p], end: f.from[p + len - 1] + 1 };
    }
  }
  return null;
}

/** Every exact match of `query` in `text`, as [start, end) ranges; else a near one. */
export function matchRanges(text: string, query: string, near = false): Array<[number, number]> {
  const q = compact(query);
  if (!q) return [];
  const f = folded(text);
  const out: Array<[number, number]> = [];
  for (const v of variants(query)) {
    const c = compact(v);
    if (!c) continue;
    const strict = isShortForm(query) && v === query;
    for (let at = f.s.indexOf(c); at >= 0; at = f.s.indexOf(c, at + c.length)) if (!strict || f.start[at]) out.push([f.from[at], f.from[at + c.length - 1] + 1]);
    if (out.length) break;
  }
  if (out.length || !near) return out;
  const m = matchText(text, query, true);
  return m ? [[m.start, m.end]] : [];
}

/** Whether two names are the same once case, accents, spaces and punctuation go. */
export const sameName = (a: string, b: string): boolean => variants(b).some(v => compact(a) === compact(v));
