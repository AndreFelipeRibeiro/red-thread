// What search results show for a page (Notion "Findability 23"): its <title>
// and its description, by kind of page. The build writes them into each page
// (previews.ts, outside-pages.ts, explainer-pages.ts) and the app sets the
// same title once it starts, so search engines, which run the app, never read
// two. Pages written by hand (home, indexes, guides, Explainers) have theirs
// in search-titles.ts and search-descriptions.ts.
//
// Each title has a few wordings, longest first, split by "|" in the locale
// (find.*): the first that fits TITLE_MAX is used, as Google cuts a longer
// one. Every number comes from the data, so none goes stale when the list of
// titles changes. Nothing here gives away a plot: these texts show to
// everyone, First watch or not.
//
// Plain data in, plain text out.
import type { Localized } from '../types/catalog';
import { SEARCH_TITLES } from './search-titles';
import { ordinal } from './where-it-fits';

export type FindTr = (key: string, vars?: Record<string, string | number>) => string;

const TITLE_MAX = 60;
const DESC_MAX = 160;

/** The first wording that fits, else the shortest (the last). */
function pick(tr: FindTr, key: string, vars: Record<string, string | number>, max = TITLE_MAX): string {
  const all = tr(key, vars).split('|');
  return all.find((x) => x.length <= max) || all[all.length - 1];
}

/** " · Red Thread" where there is room for it. */
function branded(tr: FindTr, name: string): string {
  const full = tr('og.pageTitle', { name, app: tr('app.name') });
  return full.length <= TITLE_MAX ? full : name;
}

/** Titles whose place in the story, or whose cast, is left unsaid. */
const QUIET_TITLES: ReadonlySet<string> = new Set(['doomsday']);
/** Characters whose list alone would give a surprise away. */
const QUIET_CHARS: ReadonlySet<string> = new Set(['peter-raimi', 'peter-webb', 'white-vision', 'he-who-remains', 'victor-timely']);

/** Whether a release ("2026-12-18", or a month alone) is still to come. */
export function isUpcoming(release: string, today: string): boolean {
  return release + (release.length === 7 ? '-31' : '') > today;
}

// ---- MCU titles -----------------------------------------------------------

export interface FindTitle {
  id: string;
  name: string;
  year: number;
  /** As the story line says it, in this language ("2018", "c. 1943"). */
  story: string;
  upcoming: boolean;
}

export function titlePageTitle(t: FindTitle, tr: FindTr): string {
  const key = QUIET_TITLES.has(t.id) ? 'quiet' : t.upcoming ? 'upcoming' : /\d/.test(t.story) ? 'set' : 'fits';
  return branded(tr, pick(tr, 'find.title.' + key, { title: t.name, year: t.year }));
}

/** `rank` and `rrank` are its places in story order and by release, from 1;
 *  `prev` the title before it in story order; `links` how many titles its
 *  characters connect it to. */
export function titlePageDescription(t: FindTitle & {
  type: string; season: boolean; rank: number; rrank: number; n: number; prev: string | null; links: number; when: string; lang: string;
}, tr: FindTr): string {
  const base = { title: t.name, year: t.year, n: t.n, rank: ordinal(t.rank, t.lang), rrank: ordinal(t.rrank, t.lang) };
  if (QUIET_TITLES.has(t.id)) return tr('find.titleDesc.quiet', base);
  const fit = (...parts: string[][]) => {
    const all = parts.map((p) => p.join(' '));
    return all.find((x) => x.length <= DESC_MAX) || all[all.length - 1];
  };
  if (t.upcoming) {
    const lead = tr('find.titleDesc.upcoming', { ...base, opens: tr(t.type === 'film' ? 'fits.opensFilm' : 'fits.opensSeries'), when: t.when });
    return fit([lead, tr('find.titleDesc.upcomingSee')], [lead]);
  }
  const about = /c\. /.test(t.story);
  const what = /\d/.test(t.story)
    ? tr(about ? 'find.titleDesc.around' : 'find.titleDesc.set', { ...base, story: t.story.replace(/^c\. /, '').replace(/c\. /g, tr('find.around') + ' ') })
    : tr('find.titleDesc.' + (t.season ? 'season' : t.type === 'film' || t.type === 'series' ? t.type : 'other'), base);
  const place = t.prev ? tr('find.titleDesc.after', { ...base, prev: t.prev }) : tr('find.titleDesc.first', base);
  return fit([what, place, t.links > 1 ? tr('find.titleDesc.connects', { k: t.links }) : tr('find.titleDesc.next')],
    [what, place, tr('find.titleDesc.short')], [what, place]);
}

// ---- Characters -----------------------------------------------------------

export interface FindChar {
  id: string;
  name: string;
  actor: string;
  /** Their own titles, in release order. */
  titles: { id: string; name: string; year: number; type: string; upcoming: boolean; season: boolean }[];
}

/** "Peter Parker (Raimi)" is "Peter Parker" beside the actor's name. */
const plainName = (name: string) => name.replace(/ \((Raimi|Webb)\)$/, '');
const quietChar = (c: FindChar) => QUIET_CHARS.has(c.id) || c.titles.every((t) => t.upcoming || QUIET_TITLES.has(t.id));
const charKey = (c: FindChar) => (quietChar(c) ? 'quiet' : c.titles.length === 1 ? 'one' : 'many');

export function charPageTitle(c: FindChar, tr: FindTr): string {
  const t = c.titles[0];
  return branded(tr, pick(tr, 'find.char.' + charKey(c), { name: plainName(c.name), actor: c.actor, title: t.name, year: t.year }));
}

/** "films", "series" or both; "titles" once a later season is among them, so
 *  a season never counts as another series. */
function worksWord(list: { type: string; season?: boolean }[], tr: FindTr): string {
  const all = (type: string) => list.every((t) => t.type === type);
  return tr('find.works.' + (list.some((t) => t.season) ? 'titles' : all('film') ? 'films' : all('series') ? 'series' : 'both'));
}

export function charPageDescription(c: FindChar, tr: FindTr): string {
  const t = c.titles[0];
  return tr('find.charDesc.' + charKey(c), { name: plainName(c.name), actor: c.actor, n: c.titles.length,
    works: worksWord(c.titles, tr), first: `${t.name} (${t.year})` });
}

// ---- Outside the MCU ------------------------------------------------------

export interface FindWork { name: string; year: number; kind: string }

export function workPageTitle(w: FindWork, tr: FindTr): string {
  return branded(tr, pick(tr, 'find.outside.title', { title: w.name, year: w.year }, 66));
}

/** `madeForMcu`: Marvel Television's own, whose place Marvel hasn't settled. */
export function workPageDescription(w: FindWork, madeForMcu: boolean, tr: FindTr): string {
  return tr('find.outsideDesc.' + (madeForMcu ? 'tv' : w.kind), { title: w.name, year: w.year });
}

export function outsideCharPageTitle(name: string, actor: string, works: FindWork[], tr: FindTr): string {
  const w = works[0];
  return branded(tr, pick(tr, works.length === 1 ? 'find.outsideChar.one' : 'find.outsideChar.many', {
    name, actor, n: works.length, works: worksWord(works.map((x) => ({ type: x.kind })), tr), title: w.name, year: w.year }));
}

/** `line`: their studio line, or null when it says nothing ("Other studios"). */
export function outsideCharPageDescription(name: string, actor: string, works: FindWork[], line: string | null, tr: FindTr): string {
  const w = works[0];
  const lead = tr(works.length === 1 ? 'find.outsideCharDesc.one.' + w.kind : 'find.outsideCharDesc.many', {
    name, actor, n: works.length, works: worksWord(works.map((x) => ({ type: x.kind })), tr), first: `${w.name} (${w.year})` });
  const full = line ? lead + ' ' + tr('find.outsideCharDesc.line', { line }) : lead;
  return full.length <= DESC_MAX ? full : lead;
}

// ---- Written by hand ------------------------------------------------------

/** A guide's, an Explainer's or an index's title: written by hand
 *  (search-titles.ts), else its own name. `total`: how many titles the MCU
 *  has, for the ones that say so. */
export function handPageTitle(id: string, name: string, lang: string, total: number, tr: FindTr): string {
  const t: Localized | undefined = SEARCH_TITLES[id];
  return branded(tr, t ? ((lang === 'pt-BR' && t['pt-BR']) || t.en).replace('{mcu_total}', String(total)) : name);
}
