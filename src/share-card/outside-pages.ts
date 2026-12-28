// A page for every Marvel film and series made outside the MCU, and for every
// character in them (Notion "Outside the MCU, build 4: a crawlable page for
// every work and character outside the MCU"). The works and characters are
// src/data/outside-data.ts; their addresses are the catalog's own kinds
// (/titles/<id>, /characters/<id>, /pt/titulos/<slug>, /pt/personagens/<slug>),
// since no work id is a catalog id. A character who IS the MCU's own person
// (same: 'same': Charlie Cox's Matt Murdock, Tobey Maguire's Peter Parker…)
// gets no page here: links go to the catalog character's page instead.
//
// Like the catalog's pages (previews.ts, page-text.ts, structured-data.ts),
// each gets a link preview, a readable text and its JSON-LD, and the build
// (scripts/og-previews.js) writes them with the rest, lists them in the
// sitemap and llms files, and adds them to the /titles and /characters index
// pages under their own heading.
//
// First watch (docs/STANDARDS.md, "The two mindsets"): the synopses set a work
// up and stop. Where a work meets the MCU names an MCU title, and the line
// says so first ("Spoilers for …"), as the guides' pages label theirs, since
// who crosses over is the kind of reveal a first-time viewer would rather
// meet on screen.
//
// Plain data in, plain data out.
import type { Title } from '../types/catalog';
import type { CardInfo, PosterArt, Satellite } from './link-cards';
import type { PreviewColors } from './tokens';
import { makeTr, type Catalog, type LocaleTables, type PreviewEntry } from './previews';
import { outsideCharPageDescription, outsideCharPageTitle, workPageDescription, workPageTitle } from './search-text';
import { homePath, indexPath, thingPath, type AddressLang } from './addresses';
import { OUTSIDE_WORKS, OUTSIDE_CHARACTERS, OUTSIDE_EARTHS, MADE_FOR_MCU, type OutsideWork, type OutsideCharacter, type OutsideMeet } from '../data/outside-data';
import { STUDIO_LINES, type Loc } from '../data/explainers-data';

type Json = Record<string, unknown>;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Visually hidden, still read (as page-text.ts). */
const HIDDEN = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** A placeholder a link replaces after the text around it is escaped. */
const SLOT = '\u0000';

/** Every work outside the MCU has a page. */
export const OUTSIDE_PAGE_WORKS: readonly OutsideWork[] = OUTSIDE_WORKS;
/** Every character outside the MCU has one, but the MCU's own people. */
export const OUTSIDE_PAGE_CHARS: readonly OutsideCharacter[] = OUTSIDE_CHARACTERS.filter((c) => c.same !== 'same');
/** Their page keys (`title/<id>`, `char/<id>`). */
export const OUTSIDE_PAGE_KEYS: ReadonlySet<string> = new Set([
  ...OUTSIDE_PAGE_WORKS.map((w) => 'title/' + w.id),
  ...OUTSIDE_PAGE_CHARS.map((c) => 'char/' + c.id),
]);

const workById = new Map(OUTSIDE_WORKS.map((w) => [w.id, w]));
const charById = new Map(OUTSIDE_CHARACTERS.map((c) => [c.id, c]));
const byRelease = [...OUTSIDE_WORKS].sort((a, b) => (a.released < b.released ? -1 : a.released > b.released ? 1 : 0));
const lineOf = (id: string) => {
  const l = STUDIO_LINES.find((x) => x.id === id);
  if (!l) throw new Error('outside pages: no studio line ' + id);
  return l;
};
const work = (id: string) => {
  const w = workById.get(id);
  if (!w) throw new Error('outside pages: no work ' + id);
  return w;
};

/** The pictures the build fetched: a work's poster, a character's portrait
 *  (null for the two with none: their first work's poster stands in). */
export interface OutsideImages {
  poster(workId: string): PosterArt;
  portrait(charId: string): string | null;
}

/** Each language's words and links, shared by the texts, the data and the
 *  previews. */
function words(cat: Catalog, loc: LocaleTables, lang: AddressLang) {
  const tr = makeTr(loc);
  const pt = lang === 'pt-BR';
  const L = (l: Loc) => (pt ? l['pt-BR'] : l.en);
  const byId = new Map(cat.titles.map((t) => [t.id, t]));
  const prime = (id: string) => (cat.characters[id] && cat.characters[id].prime) || id;
  const mcuName = (id: string) => (loc.characters && loc.characters[id]) || (cat.characters[id] ? cat.characters[id].name : id);
  const titleName = (t: Title) => (loc.titles && loc.titles[t.id]) || t.title;
  /** An MCU character has a page when they appear in a title (page-text.ts). */
  const mcuHasPage = (id: string) => !!cat.characters[id] && cat.titles.some((t) => t.cast.some((x) => prime(x) === prime(id)));
  const mcuTitle = (id: string) => {
    const t = byId.get(id);
    if (!t) throw new Error('outside pages: no MCU title ' + id);
    return t;
  };
  const longDate = (iso: string) => {
    const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(iso);
    if (!m) return iso;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, m[3] ? +m[3] : 1));
    return d.toLocaleDateString(pt ? 'pt-BR' : 'en-US', m[3] ? { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' } : { year: 'numeric', month: 'long', timeZone: 'UTC' });
  };
  const hm = (min: number) => {
    const h = Math.floor(min / 60), m = min % 60;
    return h ? (m ? tr('runtime.hm', { h, m }) : tr('runtime.h', { h })) : tr('runtime.m', { m });
  };
  const workName = (w: OutsideWork) => L(w.name);
  const kindWord = (w: OutsideWork) => tr('type.' + w.kind + '.one');
  /** "Charles Xavier (Patrick Stewart)": the name alone is shared by several. */
  const charLabel = (c: OutsideCharacter) => `${c.name} (${c.actor})`;
  /** A cast member's page: their own, or the MCU character's for the MCU's
   *  own people; null when there is none. */
  const castHref = (c: OutsideCharacter) => (c.same === 'same' ? (mcuHasPage(c.id) ? thingPath('char', c.id, lang) : null) : thingPath('char', c.id, lang));
  const castName = (c: OutsideCharacter) => (c.same === 'same' && cat.characters[c.id] ? mcuName(c.id) : c.name);
  const workLink = (w: OutsideWork) => `<a href="${thingPath('title', w.id, lang)}">${esc(workName(w))} (${w.year})</a>`;
  const mcuTitleLink = (t: Title) => `<a href="${thingPath('title', t.id, lang)}">${esc(titleName(t))} (${t.year})</a>`;
  /** A sentence with one link in it: the words escaped, the link not. */
  const withLink = (key: string, vars: Record<string, string | number>, slot: string, link: string) =>
    esc(tr(key, { ...vars, [slot]: SLOT })).split(SLOT).join(link);
  const spoilers = (t: Title) => tr('spoilers.label', { titles: titleName(t) });
  /** The MCU titles a work meets, each with how, in the data's order. */
  const meetsOf = (w: OutsideWork) => {
    const by = new Map<string, OutsideMeet[]>();
    w.meets.forEach((m) => { if (!by.has(m.title)) by.set(m.title, []); by.get(m.title)!.push(m); });
    return [...by].map(([id, ms]) => ({ t: mcuTitle(id), hows: [...new Set(ms.map((m) => m.how))] }));
  };
  /** The MCU titles a character crosses into, from their works' meetings. */
  const charMeets = (c: OutsideCharacter) => {
    const ids: string[] = [];
    c.works.forEach((id) => work(id).meets.forEach((m) => { if (m.how !== 'variant' && (m.chars || []).includes(c.id) && !ids.includes(m.title)) ids.push(m.title); }));
    return ids.map(mcuTitle);
  };
  const earthName = (id: string) => {
    const e = OUTSIDE_EARTHS.find((x) => x.id === id);
    if (!e) throw new Error('outside pages: no Earth ' + id);
    // "na Terra de Heroes United", not "na A Terra…": the sentence has its own article.
    const name = e.name ? L(e.name).replace(/^A (?=Terra )/, '') : tr('reality.' + e.id);
    return { name: e.nickname ? `${name} (${L(e.nickname)})` : name, spoils: (e.spoils || []).map(mcuTitle) };
  };
  return { tr, pt, L, byId, mcuName, titleName, mcuHasPage, longDate, hm, workName, kindWord, charLabel, castHref, castName,
    workLink, mcuTitleLink, withLink, spoilers, meetsOf, charMeets, earthName };
}

/** What a work is: outside the MCU, or outside it and since taken in. */
const aboutKey = (w: OutsideWork) => MADE_FOR_MCU.has(w.id) ? 'outsidePage.aboutTv' : (w.status === 'brought-in' ? 'outsidePage.aboutIn.' : 'outsidePage.about.') + w.kind;

/** A character's works, in release order. */
function charWorks(c: OutsideCharacter): OutsideWork[] {
  return byRelease.filter((w) => c.works.includes(w.id));
}

// ---------------------------------------------------------------------------
// Link previews
// ---------------------------------------------------------------------------

/** A work: its card in the middle and, around it, the works outside the MCU
 *  it shares the most characters with, a thread for each; where it shares
 *  fewer than three, the nearest works of its own studio line fill the
 *  places, with no thread. A character: their portrait and their works'
 *  posters on one thread, as an MCU character's card. */
export function outsidePreviewEntries(cat: Catalog, loc: LocaleTables, colors: PreviewColors, site: string, images: OutsideImages, lang: AddressLang = 'en'): PreviewEntry[] {
  const w8 = words(cat, loc, lang);
  const { tr } = w8;
  const tag = tr('outsidePage.tag');
  // A character's thread: the MCU's color for who they are, else the brand's.
  const colorOf = (c: OutsideCharacter) => {
    const id = c.mcu || c.identity;
    return (id && cat.characters[id] && cat.characters[id].color) || colors.brand;
  };
  // Works that share a character, and through whom.
  const shared = new Map(OUTSIDE_WORKS.map((w) => [w.id, new Map(OUTSIDE_WORKS
    .filter((o) => o.id !== w.id)
    .map((o) => [o.id, w.cast.filter((ch) => o.cast.includes(ch))] as const)
    .filter(([, via]) => via.length))]));
  const card = (w: OutsideWork): CardInfo => ({ poster: images.poster(w.id), name: w8.workName(w), year: w.year, realityColor: null, connections: shared.get(w.id)!.size });
  const out: PreviewEntry[] = [];
  for (const w of OUTSIDE_WORKS) {
    const m = shared.get(w.id)!;
    const near = (o: OutsideWork) => Math.abs(Date.parse(o.released) - Date.parse(w.released));
    const ranked = [...m.keys()].sort((a, b) => m.get(b)!.length - m.get(a)!.length || near(work(a)) - near(work(b)));
    const fill = OUTSIDE_WORKS.filter((o) => o.id !== w.id && !m.has(o.id))
      .sort((a, b) => Number(b.line === w.line) - Number(a.line === w.line) || near(a) - near(b)).map((o) => o.id);
    const satellites: Satellite[] = [...ranked, ...fill].slice(0, 3).map((id) => {
      const o = work(id);
      const via = m.get(id) || [];
      const others = o.cast.filter((ch) => !via.includes(ch));
      const color = (ch: string) => colorOf(charById.get(ch)!);
      return { card: card(o), threads: via.map(color), onward: via.length ? [...others, ...via].map(color) : [] };
    });
    const name = w8.workName(w);
    out.push({
      kind: 'title', id: w.id,
      title: workPageTitle({ name, year: w.year, kind: w.kind }, tr),
      description: workPageDescription({ name, year: w.year, kind: w.kind }, MADE_FOR_MCU.has(w.id), tr),
      alt: tr('outsidePage.workAlt', { title: name }),
      input: {
        site, art: { layout: 'hub', center: card(w), satellites },
        copy: { kicker: `${tag} · ${w8.kindWord(w)} · ${w.year}`, heading: name, headingKind: 'name',
          sub: `${w8.L(lineOf(w.line).name)} · ${w.studio}`, subWidth: 520 },
      },
    });
  }
  for (const c of OUTSIDE_PAGE_CHARS) {
    const ws = charWorks(c);
    const n = ws.length;
    const found = ws.map((w) => ({ name: w8.workName(w), year: w.year, kind: w.kind }));
    const first = `${w8.workName(ws[0])} (${ws[0].year})`;
    out.push({
      kind: 'char', id: c.id,
      title: outsideCharPageTitle(c.name, c.actor, found, tr),
      description: outsideCharPageDescription(c.name, c.actor, found, c.line === 'before-mcu' ? null : w8.L(lineOf(c.line).name), tr),
      alt: tr('og.charAlt', { name: c.name }),
      input: {
        site,
        copy: { kicker: tr('og.charEyebrow', { actor: c.actor }), heading: c.name, headingKind: 'name', sub: tr('outsidePage.charSub', { n, first }), subWidth: 520 },
        art: { layout: 'char', portrait: images.portrait(c.id) || images.poster(ws[0].id).src, color: colorOf(c), posters: ws.map((w) => images.poster(w.id)) },
      },
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Page text
// ---------------------------------------------------------------------------

/** Each page's readable text, keyed `title/<id>` and `char/<id>`. */
export function outsidePageTexts(cat: Catalog, loc: LocaleTables, lang: AddressLang = 'en'): Map<string, string> {
  const w8 = words(cat, loc, lang);
  const { tr, L } = w8;
  const app = tr('app.name');
  const tag = tr('outsidePage.tag');
  const descriptor = tr('site.descriptor');
  // The way on: every film and series, and the home page, as page-text.ts ends.
  const footer = `<p><a href="${indexPath('titles', lang)}">${esc(tr('page.titlesName'))}</a></p>`
    + `<p><a href="${homePath(lang)}">${esc(app)}</a>: ${esc(descriptor.charAt(0).toLowerCase() + descriptor.slice(1))}</p>`;
  const wrap = (body: string) => `<article id="mcu-page-text" style="${HIDDEN}">${body}${footer}</article>`;
  const out = new Map<string, string>();

  for (const w of OUTSIDE_WORKS) {
    const name = w8.workName(w);
    const line = lineOf(w.line);
    const facts = [tag, tr('outsidePage.line', { line: L(line.name) }), tr('outsidePage.studio', { studio: w.studio }), w8.kindWord(w),
      tr(w.kind === 'series' ? 'outsidePage.aired' : 'outsidePage.released', { date: w8.longDate(w.released) })];
    if (w.runtime) facts.push(w8.hm(w.runtime));
    if (w.seasons) facts.push(tr('outsidePage.seasons', { n: w.seasons }));
    if (w.episodes) facts.push(tr('runtime.episodes', { n: w.episodes }));
    // Its Earth, where one is named; one that gives an MCU title away says so.
    const earths = w.earths.map(w8.earthName);
    const earthText = earths.length
      ? `<p>${earths.map((e) => {
        const line = tr('outsidePage.earth', { earth: e.name });
        return esc(e.spoils.length ? `${tr('spoilers.label', { titles: e.spoils.map(w8.titleName).join(', ') })}: ${lower(line)}` : line);
      }).join(' · ')}</p>`
      : '';
    const cast = w.cast.map((id) => charById.get(id)!).map((c) => {
      const href = w8.castHref(c);
      const label = esc(w8.castName(c)) + (c.aka ? `, ${esc(L(c.aka))}` : '');
      return `<li>${href ? `<a href="${href}">${label}</a>` : label} (${esc(c.actor)})</li>`;
    }).join('');
    const meets = w8.meetsOf(w).map(({ t, hows }) =>
      `<li>${esc(w8.spoilers(t))}: ${hows.map((how) => w8.withLink('outsidePage.how.' + how, {}, 'title', w8.mcuTitleLink(t))).join('; ')}</li>`).join('');
    out.set('title/' + w.id, wrap(
      `<h1>${esc(name)} (${w.year})</h1><p>${esc(facts.join(' · '))}</p>`
      + `<p>${esc(tr(aboutKey(w), { title: name }))}</p>`
      + (w8.pt && name !== w.name.en ? `<p>${esc(tr('page.originalTitle', { name: w.name.en }))}</p>` : '')
      + earthText
      + `<p>${esc(L(w.synopsis))}</p>`
      + (cast ? `<h2>${esc(tr('page.characters'))}</h2><ul>${cast}</ul>` : '')
      + (meets ? `<h2>${esc(tr('outsidePage.meets'))}</h2><ul>${meets}</ul>` : ''),
    ));
  }

  for (const c of OUTSIDE_PAGE_CHARS) {
    const ws = charWorks(c);
    const line = lineOf(c.line);
    // Who they are in the MCU, where it has the character: another version
    // of Jackman's own Logan, or the MCU's version of the same person.
    const mcu = c.mcu || c.identity;
    const self = mcu && w8.mcuHasPage(mcu)
      ? `<p>${w8.withLink(c.same === 'variant' ? 'outsidePage.variant' : 'outsidePage.mcuVersion', {}, 'name',
        `<a href="${thingPath('char', mcu, lang)}">${esc(w8.mcuName(mcu))}</a>`)}</p>`
      : '';
    const crossings = w8.charMeets(c).map((t) => `<li>${esc(w8.spoilers(t))}: ${w8.withLink('outsidePage.charIn', {}, 'title', w8.mcuTitleLink(t))}</li>`).join('');
    out.set('char/' + c.id, wrap(
      `<h1>${esc(w8.charLabel(c))}</h1><p>${esc(tag)} · ${esc(tr('outsidePage.line', { line: L(line.name) }))}</p>`
      + `<p>${esc(tr('char.playedBy', { actor: c.actor }))}${c.actorNote ? ` (${esc(L(c.actorNote))})` : ''}</p>`
      + (c.aka ? `<p>${esc(tr('outsidePage.aka', { aka: L(c.aka) }))}</p>` : '')
      + `<p>${esc(tr('outsidePage.charAbout', { name: c.name }))}</p>`
      + self
      + `<h2>${esc(tr('outsidePage.charWorks', { name: c.name }))}</h2><ol>${ws.map((w) =>
        `<li>${w8.workLink(w)}, ${esc(w8.kindWord(w).toLowerCase())}, ${esc(L(lineOf(w.line).name))}</li>`).join('')}</ol>`
      + (crossings ? `<h2>${esc(tr('outsidePage.meets'))}</h2><ul>${crossings}</ul>` : ''),
    ));
  }
  return out;
}

// ---------------------------------------------------------------------------
// Structured data
// ---------------------------------------------------------------------------

/** A film or series outside the MCU, as a list item or a page of its own. Not
 *  "isPartOf Marvel Cinematic Universe", as the catalog's titles are: its
 *  studio line is the series it belongs to. */
function workJson(site: string, w: OutsideWork, lang: AddressLang): Json {
  const pt = lang === 'pt-BR';
  const name = pt ? w.name['pt-BR'] : w.name.en;
  return {
    '@type': w.kind === 'series' ? 'TVSeries' : 'Movie',
    name,
    ...(pt && name !== w.name.en ? { alternateName: w.name.en } : {}),
    url: site + thingPath('title', w.id, lang),
    image: `${site}/og/title/${w.id}.jpg`,
    datePublished: w.released,
  };
}

export function outsideStructuredData(site: string, cat: Catalog, loc: LocaleTables, lang: AddressLang = 'en'): Map<string, Json> {
  const w8 = words(cat, loc, lang);
  const { tr, L } = w8;
  const app = tr('app.name');
  const inLanguage = w8.pt ? { inLanguage: 'pt-BR' } : {};
  const crumbs = (trail: [string, string][]): Json => ({
    '@type': 'BreadcrumbList',
    itemListElement: [[app, homePath(lang)] as [string, string], ...trail].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site + p })),
  });
  const page = (...graph: Json[]): Json => ({ '@context': 'https://schema.org', '@graph': graph });
  const out = new Map<string, Json>();
  for (const w of OUTSIDE_WORKS) {
    const name = w8.workName(w);
    out.set('title/' + w.id, page(
      {
        ...workJson(site, w, lang),
        description: L(w.synopsis),
        ...(w.runtime ? { duration: `PT${Math.floor(w.runtime / 60) ? Math.floor(w.runtime / 60) + 'H' : ''}${w.runtime % 60 ? (w.runtime % 60) + 'M' : ''}` } : {}),
        ...(w.seasons ? { numberOfSeasons: w.seasons } : {}),
        ...(w.episodes ? { numberOfEpisodes: w.episodes } : {}),
        genre: w.genres,
        productionCompany: { '@type': 'Organization', name: w.studio },
        isPartOf: { '@type': 'CreativeWorkSeries', name: L(lineOf(w.line).name) },
        sameAs: `https://www.themoviedb.org/${w.kind === 'series' ? 'tv' : 'movie'}/${w.tmdb}`,
        ...inLanguage,
        actor: w.cast.map((id) => charById.get(id)!).map((c) => ({
          '@type': 'PerformanceRole',
          actor: { '@type': 'Person', name: c.actor },
          characterName: w8.castName(c),
        })),
      },
      crumbs([[tr('page.titlesName'), indexPath('titles', lang)], [`${name} (${w.year})`, thingPath('title', w.id, lang)]]),
    ));
  }
  for (const c of OUTSIDE_PAGE_CHARS) {
    const ws = charWorks(c);
    out.set('char/' + c.id, page(
      {
        '@type': 'ItemList', name: tr('outsidePage.charWorks', { name: c.name }), numberOfItems: ws.length,
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        itemListElement: ws.map((w, i) => ({ '@type': 'ListItem', position: i + 1, item: workJson(site, w, lang) })),
        url: site + thingPath('char', c.id, lang), ...inLanguage,
      },
      crumbs([[tr('page.charactersName'), indexPath('characters', lang)], [w8.charLabel(c), thingPath('char', c.id, lang)]]),
    ));
  }
  return out;
}

// ---------------------------------------------------------------------------
// The index pages, llms.txt and llms-full.txt
// ---------------------------------------------------------------------------

/** Adds the works to the /titles index and the characters to /characters,
 *  under their own heading after the MCU's, in the text (before its <nav>)
 *  and in the JSON-LD list, which lists what the text lists. */
export function addOutsideToIndexes(texts: Map<string, string>, data: Map<string, Json>, site: string, cat: Catalog, loc: LocaleTables, lang: AddressLang = 'en'): void {
  const w8 = words(cat, loc, lang);
  const { tr, L } = w8;
  const tag = tr('outsidePage.tag');
  const lines = STUDIO_LINES.map((l) => ({ l, ws: byRelease.filter((w) => w.line === l.id) })).filter((x) => x.ws.length);
  const chars = [...OUTSIDE_PAGE_CHARS].sort((a, b) => w8.charLabel(a).localeCompare(w8.charLabel(b), w8.pt ? 'pt-BR' : 'en'));
  const sections: Record<'titles' | 'characters', { html: string; items: Json[] }> = {
    titles: {
      html: `<h2>${esc(tag)}</h2><p>${esc(tr('outsidePage.indexTitles', { n: OUTSIDE_WORKS.length, lines: lines.length }))}</p>`
        + lines.map(({ l, ws }) => `<h3>${esc(L(l.name))}</h3><ol>${ws.map((w) => `<li>${w8.workLink(w)}, ${esc(w8.kindWord(w).toLowerCase())}</li>`).join('')}</ol>`).join(''),
      items: lines.flatMap(({ ws }) => ws).map((w) => ({ item: workJson(site, w, lang) })),
    },
    characters: {
      html: `<h2>${esc(tag)}</h2><p>${esc(tr('outsidePage.indexChars', { n: chars.length }))}</p><ul>${chars.map((c) =>
        `<li><a href="${thingPath('char', c.id, lang)}">${esc(c.name)}</a> (${esc(c.actor)}), ${esc(tr('outsidePage.inWorks', { n: c.works.length }))}</li>`).join('')}</ul>`,
      items: chars.map((c) => ({ name: w8.charLabel(c), url: site + thingPath('char', c.id, lang) })),
    },
  };
  for (const seg of ['titles', 'characters'] as const) {
    const key = 'index/' + seg;
    const t = texts.get(key);
    if (!t || t.split('<nav>').length !== 2) throw new Error(`outside pages: the ${lang} ${seg} index text has no single <nav> to put the works before`);
    texts.set(key, t.replace('<nav>', () => sections[seg].html + '<nav>'));
    const d = data.get(key) as { '@graph': Json[] } | undefined;
    const list = d && d['@graph'][0];
    if (!list || !Array.isArray(list.itemListElement)) throw new Error(`outside pages: the ${lang} ${seg} index has no ItemList`);
    const items = [...(list.itemListElement as Json[]), ...sections[seg].items.map((x) => ({ '@type': 'ListItem', ...x }))];
    list.itemListElement = items.map((x, i) => ({ ...x, position: i + 1 }));
    list.numberOfItems = items.length;
  }
}

/** llms.txt's section: every work by studio line and every character, each
 *  at its own address. English, like the file. */
export function outsideLlms(site: string, cat: Catalog, loc: LocaleTables): string[] {
  const w8 = words(cat, loc, 'en');
  const { tr } = w8;
  const lines = STUDIO_LINES.map((l) => ({ l, ws: byRelease.filter((w) => w.line === l.id) })).filter((x) => x.ws.length);
  return [
    '## ' + tr('outsidePage.tag'),
    '',
    tr('outsidePage.llmsAbout', { n: OUTSIDE_WORKS.length, lines: lines.length }),
    '',
    ...lines.flatMap(({ l, ws }) => [`### ${l.name.en}`, '',
      ...ws.map((w) => `- [${w.name.en} (${w.year})](${site}${thingPath('title', w.id)}): ${w8.kindWord(w).toLowerCase()}, ${w.studio}`), '']),
    `### ${tr('outsidePage.charsHeading')}`,
    '',
    ...[...OUTSIDE_PAGE_CHARS].sort((a, b) => w8.charLabel(a).localeCompare(w8.charLabel(b), 'en'))
      .map((c) => `- [${w8.charLabel(c)}](${site}${thingPath('char', c.id)})`),
    '',
  ];
}

/** llms-full.txt's section: every work with its facts, synopsis, cast (at
 *  their addresses) and, labeled as spoilers, where it meets the MCU. */
export function outsideLlmsFull(site: string, cat: Catalog, loc: LocaleTables): string {
  const w8 = words(cat, loc, 'en');
  const { tr } = w8;
  const out = [`## ${tr('outsidePage.llmsFullHeading')}`, '', tr('outsidePage.llmsAbout', { n: OUTSIDE_WORKS.length, lines: new Set(OUTSIDE_WORKS.map((w) => w.line)).size }), ''];
  for (const l of STUDIO_LINES) {
    const ws = byRelease.filter((w) => w.line === l.id);
    if (!ws.length) continue;
    out.push(`### ${l.name.en}`, '');
    for (const w of ws) {
      const facts = [w8.kindWord(w), w.studio, lower(tr(w.kind === 'series' ? 'outsidePage.aired' : 'outsidePage.released', { date: w8.longDate(w.released) }))];
      if (w.runtime) facts.push(w8.hm(w.runtime));
      if (w.seasons) facts.push(tr('outsidePage.seasons', { n: w.seasons }));
      out.push(`#### ${w.name.en} (${w.year})`, '', `${site}${thingPath('title', w.id)}`, '', facts.join(', ') + '. ' + tr(aboutKey(w), { title: w.name.en }), '', w.synopsis.en, '');
      const cast = w.cast.map((id) => charById.get(id)!).map((c) => {
        const href = w8.castHref(c);
        const label = `${w8.castName(c)}${c.aka ? ', ' + c.aka.en : ''} (${c.actor})`;
        return href ? `[${label}](${site}${href})` : label;
      });
      if (cast.length) out.push(`${tr('page.characters')}: ${cast.join('; ')}`, '');
      const meets = w8.meetsOf(w);
      if (meets.length) {
        out.push(`${tr('outsidePage.meets')}:`, '', ...meets.map(({ t, hows }) => `- ${w8.spoilers(t)}: ${hows.map((how) =>
          tr('outsidePage.how.' + how, { title: `[${w8.titleName(t)} (${t.year})](${site}${thingPath('title', t.id)})` })).join('; ')}`), '');
      }
    }
  }
  return out.join('\n');
}
