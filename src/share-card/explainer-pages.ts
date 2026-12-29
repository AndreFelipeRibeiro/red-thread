// The build's pages for the explainers and Collections (Notion "A multiverse
// explainer guide", V6 Batch 16): /guides/<explainer id>, /guides/collections
// and /explainers, which lists every explainer, in English and Portuguese
// (/pt/guias/<slug>, /pt/explicativos). Like the guide pages (page-text.ts),
// each carries the readable text of what the app shows there, visually hidden
// until the app starts. Each explainer has a link preview of its own
// (explainerPreviews below; Notion "Explainers: a link preview image for each
// one"); the other two share the app-wide card. Plain data in, strings out:
// scripts/og-previews.js writes the files, the images, the sitemap and
// llms.txt.
import type { Title } from '../types/catalog';
import { makeTr, type Catalog, type LocaleTables } from './previews';
import { thingPath, indexPath, type AddressLang } from './addresses';
import { handPageTitle } from './search-text';
import { handDescription, handSlots } from './search-descriptions';
import { OUTSIDE_WORKS } from '../data/outside-data';
import type { LinkInput, PosterArt } from './link-cards';
import type { PreviewColors } from './tokens';
import { STUDIO_LINE_TEXT } from '../data/studio-line-text';
import { OUTSIDE_MCU, STUDIO_LINES, type Explainer, type Loc, type ExplainerBlock } from '../data/explainers-data';
import { relatedExplainers } from '../lib/explainer-links';
import type { EarthPlace } from '../data/every-earth-data';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** "The Void" at the start of a line, from "the Void". */
const upFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Visually hidden, still read (as page-text.ts). */
const HIDDEN = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';

/** The group a guide sits in on Collections (guides-ui.tsx shelfGroup). */
const groupOf = (g: { group?: string }) => (g.group === 'animation' ? 'corners' : (g.group || 'stories'));
const GROUPS = ['coming', 'stories', 'characters', 'teams', 'corners'];

export interface ExtraPage {
  /** `guide/<id>`, as the sitemap's keys. */
  key: string;
  title: string;
  description: string;
  /** The page's own address. */
  url: string;
  /** The readable text without its wrapper (back link, footer): what
   *  llms-full.txt takes. */
  body: string;
  text: string;
  jsonLd: Record<string, unknown>;
}

/** Both pages for one language. */
export function guidesExtraPages(site: string, cat: Catalog, loc: LocaleTables, explainers: Explainer[], lang: AddressLang = 'en'): ExtraPage[] {
  const tr = makeTr(loc);
  const pt = lang === 'pt-BR';
  const L = (l: Loc) => (pt ? l['pt-BR'] : l.en);
  const app = tr('app.name');
  const byId = new Map(cat.titles.map((t) => [t.id, t]));
  const titleName = (t: Title) => (loc.titles && loc.titles[t.id]) || t.title;
  const charName = (id: string) => (loc.characters && loc.characters[id]) || (cat.characters[id] ? cat.characters[id].name : id);
  const slots = handSlots(cat.titles, titleName, OUTSIDE_WORKS.length);
  const titleLink = (id: string) => {
    const t = byId.get(id);
    if (!t) throw new Error('explainer pages: no title ' + id);
    return `<a href="${thingPath('title', t.id, lang)}">${esc(titleName(t))} (${t.year})</a>`;
  };
  const charLink = (id: string) => `<a href="${thingPath('char', id, lang)}">${esc(charName(id))}</a>`;
  const back = `<p><a href="${indexPath('guides', lang)}">${esc(tr('guide.menuTitle'))}</a></p>`;
  const footer = `<p>${esc(tr('site.descriptor'))}</p>`;
  const wrap = (body: string) => `<article id="mcu-page-text" style="${HIDDEN}">${back}${body}${footer}</article>`;
  /** An Earth's entry: its name or number, whose it is, its text and facts. */
  const place = (p: EarthPlace): string => {
    const n = p.number ? tr('explainer.earths.earth') + '-' + p.number : '';
    const head = [n, p.name ? L(p.name) : ''].filter(Boolean).join(': ');
    return `<section><h3>${esc(head)}</h3>${p.whose ? `<p>${esc(L(p.whose))}</p>` : ''}<p>${esc(L(p.text))}</p><ul>${p.facts.map((f) =>
      `<li>${esc(tr('explainer.earths.fact.' + f.k))}: ${esc(L(f.v))}</li>`).join('')}</ul></section>`;
  };
  const L2 = (b: ExplainerBlock): string => {
    if ('p' in b) return `<p>${esc(L(b.p))}</p>`;
    // A clip or a still is its line; a profile, its name, who plays them, its
    // text and facts. A First watch stand-in (`held`) has nothing to add.
    if ('clip' in b || 'still' in b) return `<p>${esc(L(b.caption))}</p>`;
    if ('profiles' in b) {
      return b.profiles.map((p) => `<section><h3>${esc(L(p.name))}</h3><p>${p.earth ? esc(upFirst(tr('reality.' + p.earth))) + ' · ' : ''}${esc(L(p.by))}</p><p>${esc(L(p.text))}</p><ul>${p.facts.map((f) =>
        `<li>${esc(L(f.label))}: ${esc(L(f.value))}</li>`).join('')}${(p.titles || []).map((r) =>
        `<li>${esc(L(r.label))}: ${r.ids.map((id) => { const f = OUTSIDE_MCU.find((x) => x.id === id); return f ? `<a href="${thingPath('title', id, lang)}">${esc(L(f.name))}</a>` : titleLink(id); }).join(', ')}</li>`).join('')}</ul></section>`).join('');
    }
    if ('earthPeople' in b) return `<ul>${b.earthPeople.map((p) => `<li>${esc(p.name)}: ${esc(L(p.from))}</li>`).join('')}</ul>`;
    if ('quote' in b) return `<blockquote><p>${esc(L(b.quote))}</p></blockquote>`;
    if ('aside' in b) return `<aside><h3>${esc(L(b.aside.title))}</h3><p>${esc([b.aside.body, ...(b.aside.parts || []).map((x) => x.text)].map(L).join(' '))}</p></aside>`;
    if ('entries' in b) {
      return b.entries.map((e) => `<section><h3>${esc(e.name ? L(e.name) : tr('reality.' + e.earth))}</h3><p>${esc(L(e.studio))}</p><p>${esc(L(e.blurb))}</p>`
        + (e.chars ? `<p>${esc(tr('explainer.keyChars'))}: ${e.chars.map(charLink).join(', ')}</p>` : '')
        + `<ul>${e.posters.map((id) => `<li>${titleLink(id)}</li>`).join('')}</ul></section>`).join('');
    }
    if ('groups' in b) {
      return b.groups.map((g) => `<section><h3>${esc(L(g.title))}</h3><p>${esc(L(g.sub))}</p>${g.clip ? `<p>${esc(L(g.clip.caption))}</p>` : ''}${g.items.map((it) =>
        `<h4>${esc(it.name ? L(it.name) : it.earth ? tr('reality.' + it.earth) : '')}</h4>${typeof it.how === 'string' ? '' : `<p>${esc(L(it.how))}</p>`}<p>${esc(L(it.blurb))}</p>`
        + (it.chars ? `<p>${it.chars.map(charLink).join(', ')}</p>` : '')
        + (it.seenIn ? `<p>${esc(tr('explainer.seenIn'))}: ${titleLink(it.seenIn)}${it.seenNote ? ' ' + esc(L(it.seenNote)) : ''}</p>` : '')).join('')}</section>`).join('');
    }
    if ('outside' in b && b.title) {
      return `<h3>${esc(L(b.title))}</h3><ul>${b.outside.map((f) => `<li><a href="${thingPath('title', f.id, lang)}">${esc(L(f.name))}</a> (${esc(f.studio)}, ${f.year})</li>`).join('')}</ul>`;
    }
    if ('outside' in b) {
      // Each studio line with its films, as the app's rows list them open,
      // each linking its own page (Notion "Outside the MCU, build 4";
      // outside-pages.ts).
      return STUDIO_LINES.map((l) => ({ l, films: b.outside.filter((f) => f.line === l.id) })).filter((x) => x.films.length)
        .map(({ l, films }) => {
          const list = (fs: typeof films) => `<ul>${fs.map((f) => `<li><a href="${thingPath('title', f.id, lang)}">${esc(L(f.name))}</a> (${esc(f.studio)}, ${f.year})</li>`).join('')}</ul>`;
          // The complete guide says what each line is about (studio-line-text.ts).
          const about = b.grouped ? STUDIO_LINE_TEXT[l.id] : null;
          const paras = (ps?: Loc[]) => (ps || []).map((p) => `<p>${esc(L(p))}</p>`).join('');
          return `<h3>${esc(L(l.name))}</h3>` + (about ? `<p>${esc(L(about.line))}</p>` + paras(about.intro) : '')
            + (about && about.stories ? about.stories.map((s) => `<h4>${esc(L(s.name))}</h4><p>${esc(L(s.text))}</p>${list(films.filter((f) => s.works.includes(f.id)))}`).join('') : list(films))
            + (about ? paras(about.outro) : '');
        }).join('');
    }
    if ('stops' in b) return `<ol>${b.stops.map((s) => `<li>${titleLink(s.title)}: ${esc(L(s.why))}</li>`).join('')}</ol>`;
    // Every Earth's own blocks (every-earth-data.ts), in full, as every
    // explainer's text here. That includes the Earth the app keeps folded, so
    // a search for its number finds this page (Andre, 2026-12-20).
    if ('read' in b) return b.read.map((x) => `<p>${esc(L(x.full))}</p>`).join('');
    if ('numberKey' in b) return `<p>${esc(L(b.numberKey.lead))}</p><ul>${b.numberKey.rows.map((x) => `<li>${esc(tr('explainer.earths.kind.' + x.kind))}: ${esc(L(x.text))}</li>`).join('')}</ul>`;
    if ('places' in b) return b.places.map(place).join('');
    if ('fold' in b) return place(b.fold);
    if ('ways' in b) return b.ways.map((w) => `<section><h3>${esc(L(w.title))}</h3><p>${esc(L(w.text))}</p><p>${titleLink(w.from.title)}</p></section>`).join('');
    if ('callout' in b) return `<section><h3>${esc(L(b.callout.title))}</h3><p>${esc(L(b.callout.text))}</p></section>`;
    if ('variants' in b) return b.variants.map((v) => `<section><h3>${esc(L(v.title))}</h3><p>${esc(L(v.text))}</p></section>`).join('');
    if ('moment' in b) return `<section><h3>${esc(L(b.moment.title))}</h3>${b.moment.text.map((x) => `<p>${esc(L(x))}</p>`).join('')}</section>`;
    if ('rows' in b) return b.rows.map((g) => `<section><h3>${esc(L(g.title))}</h3><ul>${g.items.map((x) => `<li>${esc(L(x.n))}: ${esc(L(x.film))}. ${esc(L(x.text))}</li>`).join('')}</ul></section>`).join('');
    return '';
  };
  const out: ExtraPage[] = explainers.map((ex) => {
    const name = L(ex.title);
    const url = site + thingPath('guide', ex.id, lang);
    const dayOf = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString(pt ? 'pt-BR' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
    const days = tr('explainer.published', { date: dayOf(ex.published) }) + (ex.updated ? ' · ' + tr('page.updated', { date: dayOf(ex.updated) }) : '');
    const body = `<h1>${esc(name)}</h1><p>${esc(tr('explainer.kicker', { n: ex.minutes }))}</p><p>${esc(days)}</p><p>${esc(L(ex.intro))}</p>`
      + ex.chapters.map((c, i) => `<section><h2>${esc(tr('explainer.chapter', { n: i + 1 }))}: ${esc(L(c.title))}</h2>${c.blocks.map(L2).join('')}</section>`).join('')
      + `<section><h2>${esc(tr('explainer.more'))}</h2><ul>${relatedExplainers(ex, explainers, cat).map((e) =>
        `<li><a href="${thingPath('guide', e.id, lang)}">${esc(L(e.title))}</a></li>`).join('')}</ul></section>`;
    return {
      key: 'guide/' + ex.id,
      title: handPageTitle(ex.id, name, lang, cat.titles.length, tr),
      // Link previews and lists use the spoiler-free line; the page text
      // keeps the full chapters, for search.
      description: handDescription(ex.id, lang, slots) || L(ex.dekFirst || ex.dek),
      url, body,
      text: wrap(body),
      jsonLd: {
        '@context': 'https://schema.org', '@type': 'Article', headline: name, description: L(ex.dekFirst || ex.dek),
        inLanguage: pt ? 'pt-BR' : 'en', url, datePublished: ex.published, dateModified: ex.updated || ex.published,
        isPartOf: { '@type': 'WebSite', name: app, url: site + '/' },
      },
    };
  });
  const guideName = (g: Catalog['guides'][number]) => (pt && g.name['pt-BR']) || g.name.en;
  const coll = tr('guide.collections');
  const collBody = `<h1>${esc(coll)}</h1>` + GROUPS.map((k) => {
    const gs = cat.guides.filter((g) => groupOf(g) === k);
    return gs.length ? `<h2>${esc(tr('guide.group.' + k))}</h2><ul>${gs.map((g) => `<li><a href="${thingPath('guide', g.id, lang)}">${esc(guideName(g))}</a></li>`).join('')}</ul>` : '';
  }).join('');
  out.push({
    key: 'guide/collections',
    title: handPageTitle('collections', coll, lang, cat.titles.length, tr),
    description: handDescription('collections', lang, slots) || tr('page.guidesDesc'),
    url: site + thingPath('guide', 'collections', lang), body: collBody,
    text: wrap(collBody),
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: coll,
      inLanguage: pt ? 'pt-BR' : 'en', url: site + thingPath('guide', 'collections', lang),
      isPartOf: { '@type': 'WebSite', name: app, url: site + '/' },
    },
  });
  // The page of all the Explainers, /explainers (Notion "Explainers: a landing
  // page of their own"): the same names and longer lines as on screen, in
  // their First watch wording.
  const all = tr('guide.explainers');
  const allUrl = site + thingPath('guide', 'explainers', lang);
  const allBody = `<h1>${esc(all)}</h1><p>${esc(tr('explainers.intro'))}</p>` + explainers.map((ex) =>
    `<section><h2><a href="${thingPath('guide', ex.id, lang)}">${esc(L(ex.title))}</a></h2><p>${esc(L(ex.promoFirst || ex.promo))} (${esc(tr('explainer.kicker', { n: ex.minutes }))})</p></section>`).join('');
  out.push({
    key: 'guide/explainers',
    title: handPageTitle('explainers', all, lang, cat.titles.length, tr),
    description: handDescription('explainers', lang, slots) || tr('explainers.intro'),
    url: allUrl, body: allBody, text: wrap(allBody),
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: all, description: tr('explainers.intro'),
      inLanguage: pt ? 'pt-BR' : 'en', url: allUrl,
      isPartOf: { '@type': 'WebSite', name: app, url: site + '/' },
      mainEntity: {
        '@type': 'ItemList', numberOfItems: explainers.length,
        itemListElement: explainers.map((ex, i) => ({ '@type': 'ListItem', position: i + 1, name: L(ex.title), url: site + thingPath('guide', ex.id, lang) })),
      },
    },
  });
  return out;
}

/** What an explainer's link preview shows. A new explainer needs an entry
 *  here, or the build fails. Pictures are poster ids (the catalog's or the
 *  outside works') or files in src/assets/portraits/. A preview never gives a
 *  title away, so it takes only what the page shows in First watch. */
type ExplainerPicture =
  | { layout: 'people'; pictures: [string, string, string]; alt: Loc }
  /** One branch per Earth in the explainer's index: three near, three far. */
  | { layout: 'branches'; earths: string[]; alt: Loc }
  | { layout: 'wall'; columns: string[][]; alt: Loc };
export const EXPLAINER_PICTURES: Record<string, ExplainerPicture> = {
  'how-magic-works': {
    layout: 'people', pictures: ['magic-hero-strange.jpg', 'magic-hero-agatha.jpg', 'magic-hero-loki.jpg'],
    alt: { en: 'Doctor Strange, Agatha Harkness and Loki, joined by a red thread', 'pt-BR': 'Doutor Estranho, Agatha Harkness e Loki, ligados por um fio vermelho' },
  },
  'marvels-earths': {
    layout: 'wall',
    columns: [
      ['into-the-spider-verse', 'iron-man', 'x-men-2000', 'fantastic-four-2005'],
      ['avengers', 'spider-man-2002', 'loki-s1', 'venom-2018'],
      ['what-if', 'no-way-home', 'deadpool-3', 'blade-1998'],
      ['daredevil-2003', 'multiverse-madness', 'friendly-spidey', 'hulk-2003'],
      ['ghost-rider-2007', 'logan', 'marvels', 'across-the-spider-verse'],
    ],
    alt: { en: 'A wall of posters from Marvel films and series set on different Earths', 'pt-BR': 'Uma parede de pôsteres de filmes e séries da Marvel que se passam em Terras diferentes' },
  },
  'multiverse-explained': {
    layout: 'branches', earths: ['tva', '616', 'whatif', '828', '10005', '86445'],
    alt: { en: 'One red thread that branches into six Earths, each ending on a Marvel poster', 'pt-BR': 'Um fio vermelho que se ramifica em seis Terras, cada uma terminando em um pôster da Marvel' },
  },
  'every-spider-man': {
    layout: 'people', pictures: ['card-holland.jpg', 'card-earth-86445.jpg', 'card-zombie-hunter.jpg'],
    alt: { en: 'Three versions of Peter Parker, joined by a red thread', 'pt-BR': 'Três versões de Peter Parker, ligadas por um fio vermelho' },
  },
  'every-marvel-film-and-series': {
    layout: 'wall',
    columns: [
      ['spider-man-2002', 'iron-man', 'daredevil-netflix', 'loki-s1'],
      ['avengers', 'into-the-spider-verse', 'venom-2018', 'logan'],
      ['blade-1998', 'howard-the-duck', 'fantastic-four-2005', 'jessica-jones'],
      ['legion', 'x-men-2000', 'elektra-2005', 'planet-hulk'],
      ['deadpool-2016', 'endgame', 'agent-carter', 'wandavision'],
    ],
    alt: { en: 'A wall of posters from Marvel films and series, from the MCU and other studios', 'pt-BR': 'Uma parede de pôsteres de filmes e séries da Marvel, do MCU e de outros estúdios' },
  },
  'every-loki': {
    layout: 'people', pictures: ['loki-original.jpg', 'loki-tva.jpg', 'what-if'],
    alt: { en: 'The original Loki, the TVA Loki and the What If…? poster, joined by a red thread', 'pt-BR': 'O Loki original, o Loki da AVT e o pôster de What If…?, ligados por um fio vermelho' },
  },
};

export interface ExplainerPreview { id: string; alt: Loc; input: LinkInput }

/** Each explainer's link preview. The images are English, as every page's
 *  are; the Portuguese pages point at the same ones with their own alt. */
export function explainerPreviews(site: string, loc: LocaleTables, explainers: Explainer[], colors: PreviewColors, art: (picture: string) => PosterArt): ExplainerPreview[] {
  const tr = makeTr(loc);
  return explainers.map((ex) => {
    const pic = EXPLAINER_PICTURES[ex.id];
    if (!pic) throw new Error('explainer pages: ' + ex.id + ' has no link preview picture (EXPLAINER_PICTURES)');
    const spoils = new Set([...(ex.who ? ex.who.cards.filter((w) => ('chapter' in w ? w.first?.card : w.spoils && w.spoils.length)).map((w) => w.card) : [])]);
    const get = (id: string) => {
      if (spoils.has(id)) throw new Error('explainer pages: ' + ex.id + '’s link preview shows ' + id + ', which First watch hides');
      return art(id);
    };
    const drawn: LinkInput['art'] = pic.layout === 'people' ? { layout: 'people', pictures: pic.pictures.map(get) }
      : pic.layout === 'wall' ? { layout: 'wall', columns: pic.columns.map((col) => col.map(get)) }
        : { layout: 'branches', branches: pic.earths.map((earth) => {
          const at = ex.index.find((i) => i.earth === earth);
          if (!at || !colors.realities[earth]) throw new Error('explainer pages: ' + ex.id + ' has no Earth ' + earth + ' to branch to');
          return { poster: get(at.poster), color: colors.realities[earth] };
        }) };
    return { id: ex.id, alt: pic.alt, input: { site, copy: { kicker: tr('explainer.kicker', { n: ex.minutes }), heading: ex.title.en, headingKind: 'explainer' }, art: drawn } };
  });
}

/** llms.txt's Explainers section: each explainer, linked, with its line. */
export function explainersLlms(site: string, explainers: Explainer[]): string[] {
  return explainers.map((ex) => `- [${ex.title.en}](${site}${thingPath('guide', ex.id)}): ${(ex.dekFirst || ex.dek).en}`);
}

/** llms.txt's Indexes line for the page of all the Explainers. */
export function allExplainersLlms(site: string): string {
  return `- [Every explainer, newest first](${site}${thingPath('guide', 'explainers')})`;
}

/** llms.txt's Indexes line for Collections, every guide by kind. */
export function collectionsLlms(site: string): string {
  return `- [Every watch guide, by kind (Collections)](${site}${thingPath('guide', 'collections')})`;
}

/** The Guides index pages' links to the explainers and Collections (Notion
 *  "Findability: link the explainer and Collections from the Guides index
 *  pages"): the index's text lists the guides; these go after them, so both
 *  new pages are one link from /guides in plain HTML. */
export function guidesIndexExtra(loc: LocaleTables, explainers: Explainer[], lang: AddressLang = 'en'): string {
  const tr = makeTr(loc);
  const L = (l: Loc) => (lang === 'pt-BR' ? l['pt-BR'] : l.en);
  const coll = tr('guide.collections');
  return (explainers.length
    ? `<h2><a href="${thingPath('guide', 'explainers', lang)}">${esc(tr('guide.explainers'))}</a></h2><ul>${explainers.map((ex) =>
      `<li><a href="${thingPath('guide', ex.id, lang)}">${esc(L(ex.title))}</a>: ${esc(L(ex.dekFirst || ex.dek))} (${esc(tr('explainer.kicker', { n: ex.minutes }))})</li>`).join('')}</ul>`
    : '')
    + `<h2>${esc(coll)}</h2><p><a href="${thingPath('guide', 'collections', lang)}">${esc(coll)}</a>: ${esc(tr('page.guidesDesc'))}</p>`;
}

/** An explainer's page text as Markdown for llms-full.txt (same ticket):
 *  headings one level down (the file's guides are `## `), lists and quotes
 *  kept, links as absolute Markdown links. The input is the page's own
 *  escaped HTML (guidesExtraPages), so a few patterns cover it. */
export function explainerLlmsFull(site: string, page: ExtraPage): string {
  const unesc = (s: string) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  let md = page.body
    .replace(/<a href="([^"]+)">([\s\S]*?)<\/a>/g, (_m, href: string, txt: string) => `[${txt}](${href.startsWith('/') ? site + href : href})`)
    .replace(/<ol>([\s\S]*?)<\/ol>/g, (_m, inner: string) => '\n' + inner.split('<li>').slice(1).map((li, i) => `${i + 1}. ${li.replace(/<\/li>/, '')}`).join('\n') + '\n\n')
    .replace(/<li>/g, '\n- ').replace(/<\/(li|ul)>/g, (_m, t: string) => (t === 'ul' ? '\n\n' : ''))
    .replace(/<h1>/g, '## ').replace(/<\/h1>/g, `\n\n${page.url}\n\n`)
    .replace(/<h2>/g, '### ').replace(/<h3>/g, '#### ').replace(/<h4>/g, '##### ')
    .replace(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>/g, (_m, q: string) => `> ${q}\n\n`)
    .replace(/<\/(h2|h3|h4|p)>/g, '\n\n')
    .replace(/<[^>]+>/g, '');
  md = unesc(md).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return md + '\n';
}
