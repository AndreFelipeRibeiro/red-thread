// Which Explainers a title, a character or a guide links to (Notion
// "Explainers: link them from the title, character and guide pages they
// cover"; Explorations "46 · Explainer links", A, picked by Andre on
// 2026-12-26: "Let's go with A").
//
// Worked out from the Explainers' own data, so a new one appears on the pages
// it covers by itself. At most two per page, the one most about that page
// first. A page an Explainer only mentions in passing gets no link.
//
// First watch: a reason that gives something away says which titles it waits
// for (`needs`), and doesn't count until they're Seen. So Thunderbolts* never
// says that it reaches another Earth.
//
// Plain data in and out, no React and no window: the app (explainer-row.tsx),
// the build's page text and the checks read the same rule.

import type { Explainer } from '../data/explainers-data';

type LinkTitle = { id: string; reality: string; cast: string[]; crossings?: { reality?: string }[]; release: string };
type LinkGuide = { id: string; kind: string; character?: string; stops: { id: string; optional?: boolean }[] };
export type LinkCatalog = { titles: LinkTitle[]; characters: Record<string, { prime?: string }>; guides: LinkGuide[] };
export type LinkPage = { kind: 'title' | 'char' | 'guide'; id: string };

/** Why an Explainer covers a page: how much (3, it's the subject; 2, a part
 *  of its own; under 2, less), and the titles that give it away. */
type Reason = { score: number; needs?: string[] };

export const LINKS_PER_PAGE = 2;

const stopsOf = (ex: Explainer): string[] => ex.chapters.flatMap((c) => c.blocks.flatMap((b) => ('stops' in b ? b.stops.map((s) => s.title) : [])));
/** It's about Earths, not a person: the Multiverse, Marvel's Earths. */
const aboutEarths = (ex: Explainer): boolean => !ex.subject && ex.index.length > 0;
/** It's about kinds of something and the people known for them: magic. */
const aboutKinds = (ex: Explainer): boolean => ex.layout === 'kinds';
/** The characters with a profile on it. */
const profiled = (ex: Explainer): { id: string; needs: string[] }[] => ex.chapters.flatMap((c) => c.blocks.flatMap((b) =>
  ('profiles' in b ? b.profiles.flatMap((p) => (p.char ? [{ id: p.char, needs: p.needs || [] }] : [])) : [])));

/** The characters with a part of their own on a page about Earths: who lives
 *  on an Earth it describes. The Earth waits for its own titles. */
function residents(ex: Explainer, cat: LinkCatalog): { id: string; needs: string[] }[] {
  const firstReality = (id: string): string | undefined => cat.titles.filter((t) => t.cast.includes(id))
    .sort((a, b) => a.release.localeCompare(b.release))[0]?.reality;
  return ex.chapters.flatMap((c) => c.blocks.flatMap((b) => {
    if ('places' in b) {
      return b.places.flatMap((p) => p.facts.flatMap((f) => (f.k === 'lives' || f.k === 'works' ? (f.chars || []) : [])
        .map((x) => ({ id: x.id, needs: [...(b.needs || []), ...(f.spoils || [])] }))));
    }
    // Key characters, when the Earth is where they're from: Tony Stark in
    // another Earth's show is a mention.
    if ('entries' in b) return b.entries.flatMap((e) => (e.chars || []).filter((id) => e.earth !== '616' && firstReality(id) === e.earth).map((id) => ({ id, needs: [] })));
    return [];
  }));
}

function reasons(ex: Explainer, page: LinkPage, cat: LinkCatalog): Reason[] {
  const prime = (id: string) => cat.characters[id]?.prime || id;
  const subject = ex.subject && prime(ex.subject.char);
  const stops = stopsOf(ex);
  const out: Reason[] = [];
  if (page.kind === 'char') {
    if (subject && prime(page.id) === subject) out.push({ score: 3 });
    if (aboutEarths(ex)) residents(ex, cat).filter((r) => r.id === page.id).forEach((r) => out.push({ score: 2, needs: r.needs }));
    if (aboutKinds(ex)) profiled(ex).filter((r) => r.id === page.id).forEach((r) => out.push({ score: 2, needs: r.needs }));
  } else if (page.kind === 'title') {
    const t = cat.titles.find((x) => x.id === page.id);
    if (!t) return out;
    if (subject) {
      const at = t.cast.findIndex((id) => prime(id) === subject);
      // Among the first three billed, or a title it says to start with.
      if (at !== -1) out.push({ score: at < 3 || stops.includes(t.id) ? 3 : 1 });
    } else if (aboutEarths(ex)) {
      if (stops.includes(t.id)) out.push({ score: 2.5 });
      if (t.reality !== '616') out.push({ score: 2 });
      if ((t.crossings || []).length) out.push({ score: 0.5, needs: [t.id] });
    } else if (aboutKinds(ex) && stops.includes(t.id)) out.push({ score: 2.5 });
  } else {
    const g = cat.guides.find((x) => x.id === page.id);
    if (!g) return out;
    if (subject && g.character && prime(g.character) === subject) out.push({ score: 3 });
    if (aboutEarths(ex) && g.kind !== 'character') {
      // At least half its stops are on other Earths, or start this Explainer.
      const own = g.stops.filter((s) => !s.optional);
      const on = own.filter((s) => stops.includes(s.id) || (cat.titles.find((t) => t.id === s.id)?.reality || '616') !== '616');
      if (own.length && on.length * 2 >= own.length) out.push({ score: 2 });
    }
    if (aboutKinds(ex)) {
      // A guide to someone with a profile on it, or one that at least half
      // follows the titles it says to start with.
      profiled(ex).filter((r) => r.id === g.character).forEach((r) => out.push({ score: 2, needs: r.needs }));
      const own = g.stops.filter((s) => !s.optional);
      if (own.length && own.filter((s) => stops.includes(s.id)).length * 2 >= own.length) out.push({ score: 2 });
    }
  }
  return out;
}

/** The Explainers a page links to, in order. `open`: whether those titles may
 *  be given away (useSpoilers().open). `explainers` is newest first. */
export function explainersFor(page: LinkPage, explainers: Explainer[], cat: LinkCatalog, open: (needs?: string[]) => boolean): Explainer[] {
  return explainers
    .map((ex, i) => ({ ex, i, score: Math.max(0, ...reasons(ex, page, cat).filter((r) => open(r.needs)).map((r) => r.score)) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, LINKS_PER_PAGE)
    .map((x) => x.ex);
}

/** The Explainers another one leads to ("More explainers"): those that share
 *  the most pages with it, then the newest. Not the one its own banner names. */
export function relatedExplainers(ex: Explainer, explainers: Explainer[], cat: LinkCatalog): Explainer[] {
  const banners = ex.chapters.flatMap((c) => c.blocks.flatMap((b) => ('banner' in b ? [b.banner] : [])));
  const pages: LinkPage[] = [
    ...cat.titles.map((t): LinkPage => ({ kind: 'title', id: t.id })),
    ...Object.keys(cat.characters).map((id): LinkPage => ({ kind: 'char', id })),
    ...cat.guides.map((g): LinkPage => ({ kind: 'guide', id: g.id })),
  ];
  const shared = new Map<string, number>();
  pages.forEach((p) => {
    const on = explainersFor(p, explainers, cat, () => true);
    if (on.some((e) => e.id === ex.id)) on.forEach((e) => shared.set(e.id, (shared.get(e.id) || 0) + 1));
  });
  return explainers.filter((e) => e.id !== ex.id && !banners.includes(e.id))
    .map((e, i) => ({ e, i, n: shared.get(e.id) || 0 }))
    .sort((a, b) => b.n - a.n || a.i - b.i)
    .slice(0, LINKS_PER_PAGE)
    .map((x) => x.e);
}
