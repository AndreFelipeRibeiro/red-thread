// What each link preview says and shows (Notion V4 Tasks, "Share 3/3";
// redesigned in V5, Notion "Link preview images: redesign the Open Graph
// cards to match the current app and brand"): one entry per title, character
// and guide, plus the app-wide card, with the tag text (og:title,
// og:description, alt) and the picture's content. The build fetches the
// posters and portraits and passes them in through `images`, renders each
// entry with link-cards.ts and writes the /og/… images and pages
// (vite.config.js). This file only reads what it is given, so it stays plain
// data in, plain data out.
import type { Character, Guide, Title } from '../types/catalog';
import type { CardInfo, LinkInput, PosterArt, Satellite } from './link-cards';
import type { PreviewColors } from './tokens';
import { appearancesOf } from './char-intro';
import { charPageDescription, charPageTitle, handPageTitle, isUpcoming, titlePageDescription, titlePageTitle } from './search-text';
import { handDescription } from './search-descriptions';

/** Plural forms, and exact forms (`=7`) that win over them. */
type Plural = { one?: string; other: string; [exact: `=${number}`]: string };
export interface LocaleTables {
  strings: Record<string, string | Plural>;
  titles?: Record<string, string>;
  characters?: Record<string, string>;
  synopses?: Record<string, string>;
  /** Release days that differ in this language's market (pt-BR: Doomsday). */
  releases?: Record<string, string>;
  /** Words inside story labels (pt-BR: "Outside time" → "Fora do tempo"). */
  storyWords?: Record<string, string>;
}

/** The app's tr() (i18n.js), for a build that has no page: plain strings
 *  with {placeholders}, or { one, other } chosen by n. English only. */
export function makeTr(loc: LocaleTables) {
  return (key: string, vars: Record<string, string | number> = {}): string => {
    let v = loc.strings[key];
    if (v === undefined) throw new Error('share-card: missing locale key ' + key);
    if (typeof v === 'object') v = (vars.n != null && v[`=${Number(vars.n)}` as const]) || (vars.n === 1 && v.one) || v.other;
    return String(v).replace(/\{(\w+)\}/g, (m, k: string) => (vars[k] != null ? String(vars[k]) : m));
  };
}

/** The pictures, fetched by the build: a title's poster over its color, and
 *  a character's portrait. Either throws when it has none (the design's
 *  rule: no placeholder art, a missing image fails the build). */
export interface Images {
  poster(titleId: string): PosterArt;
  portrait(charId: string): string;
}

export interface PreviewEntry {
  kind: 'default' | 'title' | 'char' | 'guide';
  id: string;
  /** og:title */
  title: string;
  /** og:description */
  description: string;
  /** og:image:alt */
  alt: string;
  input: LinkInput;
}

export interface Catalog {
  titles: Title[];
  characters: Record<string, Character>;
  guides: Guide[];
}


const shorten = (s: string, max: number) => (s.length <= max ? s : s.slice(0, max - 1).replace(/\s+\S*$/, '') + '…');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "Dec 18" for a dated release, "Dec 2027" for a month, the year alone else. */
function chipDate(release: string): string {
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(release || '');
  if (!m) return release;
  if (!m[2]) return m[1];
  return m[3] ? `${MONTHS[+m[2] - 1]} ${+m[3]}` : `${MONTHS[+m[2] - 1]} ${m[1]}`;
}
/** The most stops a guide preview draws (the design's longer layout, Notion
 *  "Guide link preview: a layout for more than ten stops", 2026-11-23). More
 *  needs a new layout: ask Andre before the build squeezes further. */
const MAX_STOPS = 14;

/** `lang` 'pt-BR' gives the Portuguese pages' titles and descriptions (their
 *  guide names and blurbs; loc carries the rest). Notion "Findability 6". */
export function previewEntries(cat: Catalog, loc: LocaleTables, colors: PreviewColors, site: string, images: Images, lang: 'en' | 'pt-BR' = 'en'): PreviewEntry[] {
  const tr = makeTr(loc);
  const app = tr('app.name');
  const titleName = (t: Title) => (loc.titles && loc.titles[t.id]) || t.title;
  const charName = (id: string) => (loc.characters && loc.characters[id]) || (cat.characters[id] ? cat.characters[id].name : id);
  // A reality's dot off the Sacred Timeline, else none (Notion "Neutral phases").
  const realityDot = (t: Title) => (t.reality && t.reality !== '616' && colors.realities[t.reality]) || null;
  const byRelease = [...cat.titles].sort((a, b) => (a.release < b.release ? -1 : a.release > b.release ? 1 : 0));
  const prime = (id: string) => (cat.characters[id] && cat.characters[id].prime) || id;
  const charColor = (id: string) => (cat.characters[id] ? cat.characters[id].color : colors.brand);
  const byId = (id: string) => {
    const t = cat.titles.find((x) => x.id === id);
    if (!t) throw new Error('share-card: no title ' + id);
    return t;
  };

  // Which titles each title's characters connect it to, and through whom: the
  // Spatial view's links, so the cards' counts match the app.
  const links = new Map<string, Map<string, string[]>>();
  for (const t of cat.titles) {
    const m = new Map<string, string[]>();
    for (const o of cat.titles) {
      if (o.id === t.id) continue;
      const shared = t.cast.filter((ch) => o.cast.some((x) => prime(x) === prime(ch)));
      if (shared.length) m.set(o.id, shared);
    }
    links.set(t.id, m);
  }
  const card = (t: Title): CardInfo => ({
    poster: images.poster(t.id), name: titleName(t), year: t.year, realityColor: realityDot(t), connections: links.get(t.id)!.size,
  });
  /** The hub around `center`: the three titles it shares the most characters
   *  with (earliest first on a tie), or `prefer` first where a character
   *  really joins them (a picture of connections draws only real ones). */
  const hub = (center: Title, prefer: string[] = []) => {
    const m = links.get(center.id)!;
    const ranked = [...m.keys()].sort((a, b) => m.get(b)!.length - m.get(a)!.length || (byId(a).release < byId(b).release ? -1 : 1));
    const ids = [...new Set([...prefer.filter((id) => m.has(id)), ...ranked])].slice(0, 3);
    const satellites: Satellite[] = ids.map((id) => {
      const t = byId(id);
      const shared = m.get(id) || [];
      // Its other characters carry the threads that run out of the frame.
      const others = t.cast.filter((ch) => !shared.some((s) => prime(s) === prime(ch)) && cat.characters[ch]);
      return { card: card(t), threads: shared.map(charColor), onward: [...others, ...shared].map(charColor) };
    });
    return { layout: 'hub' as const, center: card(center), satellites };
  };
  const out: PreviewEntry[] = [];

  // The app-wide card: Iron Man and the titles around it. The design drew
  // Endgame, The Avengers and Thor; Iron Man and Thor share no character in
  // the catalog, so Thor gives way to Iron Man's next real connection.
  out.push({
    kind: 'default', id: 'default',
    title: tr('og.defaultTitle', { app }),
    description: tr('og.defaultSub'),
    alt: tr('og.defaultAlt'),
    input: {
      site, copy: { kicker: tr('og.defaultKicker'), heading: tr('share.appText'), headingKind: 'line' },
      art: hub(byId('iron-man'), ['endgame', 'avengers', 'thor']),
    },
  });

  // A title's page title and description (Notion "Findability 23"): when it's
  // set, or where it fits, from the same facts as the details' Where it fits. A title counts as
  // out once its release day (in this language's market) is before the build's.
  const releaseOf = (t: Title) => (loc.releases && loc.releases[t.id]) || t.release;
  const storyLabel = (s: string) => Object.entries(loc.storyWords || {}).reduce((x, [k, v]) => x.split(k).join(v), s);
  const longDate = (iso: string) => {
    const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(iso);
    if (!m) return iso;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, m[3] ? +m[3] : 1));
    return d.toLocaleDateString(lang, m[3] ? { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' } : { year: 'numeric', month: 'long', timeZone: 'UTC' });
  };
  const today = new Date().toISOString().slice(0, 10);
  const byStory = [...cat.titles].sort((a, b) => a.chronOrder - b.chronOrder);
  const inRelease = [...cat.titles].sort((a, b) => (releaseOf(a) < releaseOf(b) ? -1 : releaseOf(a) > releaseOf(b) ? 1 : a.chronOrder - b.chronOrder));
  const isSeason = (t: Title) => /\bSeason \d/.test(t.title);
  /** What search-text.ts reads of a title. */
  const found = (t: Title) => ({ id: t.id, name: titleName(t), year: t.year, story: storyLabel(t.story || ''), type: t.type, season: isSeason(t), upcoming: isUpcoming(releaseOf(t), today) });

  // A title: its card in the middle, the titles its characters connect it to around.
  for (const t of cat.titles) {
    const name = titleName(t);
    const n = links.get(t.id)!.size;
    const at = byStory.indexOf(t);
    const kindWord = tr('type.' + t.type + '.one');
    out.push({
      kind: 'title', id: t.id,
      title: titlePageTitle(found(t), tr),
      description: titlePageDescription({
        ...found(t), lang, n: cat.titles.length, links: n, rank: at + 1, rrank: inRelease.indexOf(t) + 1,
        prev: at ? titleName(byStory[at - 1]) : null,
        when: tr(releaseOf(t).length === 10 ? 'fits.whenDay' : 'fits.whenMonth', { date: longDate(releaseOf(t)) }),
      }, tr),
      alt: tr('og.titleAlt', { title: name }),
      input: {
        site, art: hub(t),
        copy: { kicker: `${tr('phase.label', { n: t.phase })} · ${kindWord} · ${t.year}`, heading: name, headingKind: 'name',
          sub: n ? tr('og.titleSub', { n }) : undefined, subWidth: 430,
          // Outside the Sacred Timeline, in words a stranger understands; the
          // TVA's "Outside time" already says it.
          reality: t.reality && t.reality !== '616'
            ? { id: t.reality, text: t.reality === 'tva' ? tr('reality.tva') : tr('reality.outside', { reality: tr('reality.' + t.reality) }) }
            : undefined },
      },
    });
  }

  // A character: the portrait, then their own titles in release order on one thread.
  for (const id of Object.keys(cat.characters)) {
    const c = cat.characters[id];
    const titles = appearancesOf(byRelease, id, prime);
    if (!titles.length) continue;
    const name = charName(id);
    const n = titles.length;
    const first = `${titleName(titles[0])} (${titles[0].year})`;
    const who = { id, name, actor: c.actor, titles: titles.map(found) };
    out.push({
      kind: 'char', id,
      title: charPageTitle(who, tr),
      description: charPageDescription(who, tr),
      alt: tr('og.charAlt', { name }),
      input: {
        site,
        copy: { kicker: tr('og.charEyebrow', { actor: c.actor }), heading: name, headingKind: 'name', sub: tr('og.charSub', { n, first }), subWidth: 520 },
        art: { layout: 'char', portrait: images.portrait(id), color: c.color, posters: titles.map((t) => images.poster(t.id)) },
      },
    });
  }

  // A guide: its essential stops climbing the red thread. An event guide ends
  // on its release, with the date; any other on its last stop.
  for (const g of cat.guides) {
    const ess = g.stops.filter((s) => s.weight === 'essential').map((s) => byId(s.id));
    if (ess.length > MAX_STOPS) throw new Error(`share-card: guide ${g.id} has ${ess.length} essential stops; the preview fits ${MAX_STOPS}`);
    const target = g.group === 'coming' && g.target ? byId(g.target) : null;
    const stops = target ? ess : ess.slice(0, -1);
    const last = target || ess[ess.length - 1];
    const name = (lang === 'pt-BR' && g.name['pt-BR']) || g.name.en;
    out.push({
      kind: 'guide', id: g.id,
      title: handPageTitle(g.id, name, lang, cat.titles.length, tr),
      // First watch: a link preview never gives a title away.
      description: handDescription(g.id, lang, {}) || shorten((lang === 'pt-BR' && (g.blurbFirst || g.blurb)['pt-BR']) || (g.blurbFirst || g.blurb).en, 200),
      alt: tr('og.guideAlt', { name }),
      input: {
        site,
        copy: { kicker: `${tr('guide.kind.' + (g.group || 'stories'))} · ${tr('guide.stops', { n: ess.length })}`, heading: name, headingKind: 'line' },
        art: { layout: 'guide', stops: stops.map((t) => images.poster(t.id)), last: images.poster(last.id),
          chip: target ? chipDate(target.release) : undefined, long: ess.length > 5 },
      },
    });
  }
  return out;
}
