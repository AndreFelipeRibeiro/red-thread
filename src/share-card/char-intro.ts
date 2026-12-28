// A character's intro (Notion "Findability 18"; the library's Character
// panel): who plays them, how many titles they're in and from which to which,
// where those titles happen, and who they share the most titles with. The
// character drawer shows it under About, and the page text crawlers read
// (page-text.ts) uses the same words.
//
// The approved card used "her" and "She"; the catalog has no pronouns, so
// the sentence names the character instead of guessing one, and Portuguese
// puts the performer in parentheses rather than a gendered "interpretada".
//
// Plain data in, plain text out.

export interface IntroTitle {
  id: string;
  release: string;
  year: number;
  reality?: string;
  cast: string[];
}

export interface IntroWords {
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** A title's name in this language. */
  name: (t: IntroTitle) => string;
  /** A character's name in this language. */
  charName: (id: string) => string;
  /** A character's identity (variants share one). */
  prime: (id: string) => string;
}

/** A count as a word under ten ("Five"), with its first letter up if asked. */
function counted(k: number, tr: IntroWords['tr'], upper = false): string {
  const w = (k < 10 && tr('fits.numbers').split(',')[k]) || String(k);
  return upper ? w.charAt(0).toUpperCase() + w.slice(1) : w;
}

/** The titles a character is in, in release order: this portrayal's own, so
 *  Sylvie's page never says she is in Thor (Notion "Findability 23"). The
 *  canvas still lights the whole identity's thread (docs/decisions.md,
 *  2026-11-01). One in no title under its own id falls back to its identity's. */
export function appearancesOf<T extends { release: string; cast: string[] }>(titles: T[], id: string, prime: (id: string) => string): T[] {
  const own = titles.filter((t) => t.cast.includes(id));
  const p = prime(id);
  return (own.length ? own : titles.filter((t) => t.cast.some((c) => prime(c) === p)))
    .sort((a, b) => (a.release < b.release ? -1 : a.release > b.release ? 1 : 0));
}

/** Who shares the most titles with a character, most first (ties by name).
 *  By identity, but for a variant by who is there under their own name: Sylvie
 *  shares hers with Loki, and with He Who Remains rather than Kang. */
export function sharesMost(titles: IntroTitle[], id: string, w: IntroWords): { id: string; n: number }[] {
  const own = w.prime(id) !== id;
  const who = own ? (c: string) => c : w.prime;
  const counts = new Map<string, number>();
  appearancesOf(titles, id, w.prime).forEach((t) => {
    new Set(t.cast.map(who)).forEach((o) => { if (o !== who(id)) counts.set(o, (counts.get(o) || 0) + 1); });
  });
  return [...counts].map(([o, n]) => ({ id: o, n }))
    .sort((a, b) => b.n - a.n || w.charName(a.id).localeCompare(w.charName(b.id)));
}

export function charIntro(titles: IntroTitle[], id: string, actor: string, w: IntroWords): string {
  const list = appearancesOf(titles, id, w.prime);
  if (!list.length) return '';
  const name = w.charName(id);
  const label = (t: IntroTitle) => `${w.name(t)} (${t.year})`;
  const first = list[0], last = list[list.length - 1];
  const out = [list.length === 1
    ? w.tr('char.intro.one', { name, actor, first: label(first) })
    : w.tr('char.intro.many', { name, actor, n: list.length, first: label(first), last: label(last) })];
  // Where they happen: only said when some are off the Sacred Timeline.
  const away = list.filter((t) => t.reality && t.reality !== '616');
  if (away.length) {
    const items = away.map((t) => w.tr('char.intro.awayItem', { title: w.name(t), reality: w.tr('reality.' + t.reality) })).join(', ');
    const main = list.length - away.length;
    out.push(main
      ? w.tr('char.intro.realities', {
        main: w.tr('char.intro.main', { n: main, k: counted(main, w.tr, true) }),
        away: w.tr('char.intro.away', { n: away.length, k: counted(away.length, w.tr), list: items }),
      })
      : w.tr('char.intro.noneMain', { list: items }));
  }
  const top = sharesMost(titles, id, w)[0];
  if (top) out.push(w.tr('char.intro.shares', { name, other: w.charName(top.id) }));
  return out.join(' ');
}
