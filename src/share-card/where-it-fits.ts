// Where it fits (Notion "Findability 18"; the library's Where it fits): a
// title's place in Story order and by release date, its neighbors, and the
// titles its characters connect it to, as one paragraph. The title details
// show it as their third accordion, and the page text crawlers read
// (page-text.ts) uses the same words, so the text is one source.
//
// Plain data in, parts out: a part is plain text or a link to another title,
// which the app draws as a link that opens the title and the page text as an
// <a href>.

export interface FitsTitle {
  id: string;
  release: string;
  chronOrder: number;
  story: string;
  cast: string[];
}

export type FitsPart = string | { id: string; text: string };

export interface FitsWords {
  lang: string;
  /** The app's tr(): {placeholders} it isn't given stay as they are. */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** A title's name in this language. */
  name: (t: FitsTitle) => string;
  /** A title's release day, written out ("May 2, 2025"). */
  date: (t: FitsTitle) => string;
  /** A character's identity (variants share one). */
  prime: (id: string) => string;
}

/** 57 → "57th" in English, "57º" in Portuguese. */
export function ordinal(n: number, lang: string): string {
  if (lang === 'pt-BR') return n + 'º';
  const t = n % 100;
  const s = t >= 11 && t <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th';
  return n + s;
}

/** Fills a sentence's {placeholders} with text or title links. */
function fill(template: string, links: Record<string, FitsPart>): FitsPart[] {
  const out: FitsPart[] = [];
  template.split(/(\{\w+\})/).forEach((bit) => {
    const m = /^\{(\w+)\}$/.exec(bit);
    const v = m ? links[m[1]] : bit;
    if (v === undefined) out.push(bit);
    else if (v !== '') out.push(v);
  });
  return out;
}

export interface WhereItFits {
  /** Its place in Story order, as an ordinal ("57th"). */
  rank: string;
  /** The accordion's label: "Where it fits · 57th in Story order". */
  label: string;
  parts: FitsPart[];
}

export function whereItFits(titles: FitsTitle[], id: string, w: FitsWords): WhereItFits | null {
  const me = titles.find((t) => t.id === id);
  if (!me) return null;
  const n = titles.length;
  const byStory = [...titles].sort((a, b) => a.chronOrder - b.chronOrder);
  const byRelease = [...titles].sort((a, b) => (a.release < b.release ? -1 : a.release > b.release ? 1 : a.chronOrder - b.chronOrder));
  const link = (t: FitsTitle): FitsPart => ({ id: t.id, text: w.name(t) });
  const and = (list: FitsPart[]): FitsPart[] => list.flatMap((p, i) => (i === 0 ? [p] : [i === list.length - 1 ? w.tr('fits.and') : ', ', p]));

  const si = byStory.indexOf(me), ri = byRelease.indexOf(me);
  const rank = ordinal(si + 1, w.lang);
  // "set in 2027"; only for a year, not "Outside time" or "Multiverse".
  const set = /\d/.test(me.story) ? w.tr('fits.set', { story: me.story }) : '';
  const prev = byStory[si - 1], next = byStory[si + 1];
  const story = !prev
    ? fill(w.tr('fits.storyFirst', { set }), { title: w.name(me), next: next ? link(next) : '' })
    : !next
      ? fill(w.tr('fits.storyLast', { rank, n, set }), { title: w.name(me), prev: link(prev) })
      : fill(w.tr('fits.story', { rank, n, set }), { title: w.name(me), prev: link(prev), next: link(next) });
  const rprev = byRelease[ri - 1], rnext = byRelease[ri + 1];
  const rvars = { rank: ordinal(ri + 1, w.lang), n, date: w.date(me) };
  const release = !rprev
    ? fill(w.tr('fits.releaseFirst', rvars), { next: rnext ? link(rnext) : '' })
    : !rnext
      ? fill(w.tr('fits.releaseLast', rvars), { prev: link(rprev) })
      : fill(w.tr('fits.release', rvars), { prev: link(rprev), next: link(rnext) });

  // The titles its characters connect it to, most shared characters first,
  // then by who: a title sharing this one's lead comes before one sharing
  // someone billed lower (the billing places, compared in order), then by
  // release.
  const billing = me.cast.map(w.prime);
  const mine = new Set(billing);
  const shared = byRelease.filter((o) => o !== me).map((o) => {
    const both = [...new Set(o.cast.map(w.prime).filter((p) => mine.has(p)))];
    return { o, k: both.length, places: both.map((p) => billing.indexOf(p)).sort((x, y) => x - y) };
  }).filter((x) => x.k > 0);
  const byPlaces = (x: number[], y: number[]) => { for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
  const top = [...shared].sort((a, b) => b.k - a.k || byPlaces(a.places, b.places)).slice(0, 3).map((x) => link(x.o));
  // "six characters": counts under ten are written as words.
  const word = (k: number) => (k < 10 && w.tr('fits.numbers').split(',')[k]) || String(k);
  // {top} is a list of links, put in where the sentence has it.
  const withTop: FitsPart[] = shared.length
    ? fill(w.tr(mine.size === 1 ? 'fits.connectsOne' : 'fits.connectsMany', { n: word(mine.size), count: w.tr('fits.otherTitles', { n: shared.length }) }), {})
      .flatMap((p) => (p === '{top}' ? and(top) : [p]))
    : [];

  const parts: FitsPart[] = [...story, ' ', ...release, ...(withTop.length ? [' ', ...withTop] : [])];
  return { rank, label: w.tr('fits.label', { rank }), parts };
}

/** The page's description (Notion "Findability 19"), what search results and
 *  link previews show for a title's address: its place in story order and by
 *  release, the title before it and how many titles it connects to. A title
 *  not out yet says when it opens instead, and how many titles its guide asks
 *  for first. Plain text; `upcoming` is decided by the caller (the build
 *  compares the release day with its own date). */
export function fitsDescription(titles: FitsTitle[], id: string, w: FitsWords,
  o: { upcoming: boolean; series: boolean; guideStops?: number }): string | null {
  const me = titles.find((t) => t.id === id);
  if (!me) return null;
  const n = titles.length;
  const byStory = [...titles].sort((a, b) => a.chronOrder - b.chronOrder);
  const byRelease = [...titles].sort((a, b) => (a.release < b.release ? -1 : a.release > b.release ? 1 : a.chronOrder - b.chronOrder));
  const si = byStory.indexOf(me);
  const rank = ordinal(si + 1, w.lang), rrank = ordinal(byRelease.indexOf(me) + 1, w.lang);
  const prev = byStory[si - 1];
  const mine = new Set(me.cast.map(w.prime));
  const count = titles.filter((t) => t !== me && t.cast.some((c) => mine.has(w.prime(c)))).length;
  if (o.upcoming) {
    const when = w.tr(/^\d{4}-\d{2}-\d{2}$/.test(me.release) ? 'fits.whenDay' : 'fits.whenMonth', { date: w.date(me) });
    const after = prev ? w.tr('fits.descAfterBit', { prev: w.name(prev) }) : '';
    const lead = w.tr('fits.descUpcoming', { title: w.name(me), opens: w.tr(o.series ? 'fits.opensSeries' : 'fits.opensFilm'), when, rank, n, after, rrank });
    return o.guideStops ? lead + ' ' + w.tr('fits.descGuide', { n: o.guideStops }) : lead;
  }
  const set = /\d/.test(me.story) ? w.tr('fits.descSet', { story: me.story }) : '';
  const lead = w.tr('fits.descRank', { title: w.name(me), rank, n, set, rrank });
  const counted = w.tr('fits.descCount', { n: count });
  const then = prev
    ? (count ? w.tr('fits.descAfter', { prev: w.name(prev), count: counted }) : w.tr('fits.descAfterOnly', { prev: w.name(prev) }))
    : (count ? w.tr('fits.descConnects', { count: counted }) : '');
  return then ? lead + ' ' + then : lead;
}
