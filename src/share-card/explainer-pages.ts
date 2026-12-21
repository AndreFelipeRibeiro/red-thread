// The build's pages for the explainers and Collections (Notion "A multiverse
// explainer guide", V6 Batch 16): /guides/<explainer id> and
// /guides/collections, in English and Portuguese (/pt/guias/<slug>). Like the
// guide pages (page-text.ts), each carries the readable text of what the app
// shows there, visually hidden until the app starts; its link preview is the
// app-wide card for now. Plain data in, strings out: scripts/og-previews.js
// writes the files, the sitemap and llms.txt.
import type { Title } from '../types/catalog';
import { makeTr, type Catalog, type LocaleTables } from './previews';
import { thingPath, indexPath, type AddressLang } from './addresses';
import { STUDIO_LINES, type Explainer, type Loc, type ExplainerBlock } from '../data/explainers-data';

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
  const titleLink = (id: string) => {
    const t = byId.get(id);
    if (!t) throw new Error('explainer pages: no title ' + id);
    return `<a href="${thingPath('title', t.id, lang)}">${esc(titleName(t))} (${t.year})</a>`;
  };
  const charLink = (id: string) => `<a href="${thingPath('char', id, lang)}">${esc(charName(id))}</a>`;
  const back = `<p><a href="${indexPath('guides', lang)}">${esc(tr('guide.menuTitle'))}</a></p>`;
  const footer = `<p>${esc(tr('site.descriptor'))}</p>`;
  const wrap = (body: string) => `<article id="mcu-page-text" style="${HIDDEN}">${back}${body}${footer}</article>`;
  const L2 = (b: ExplainerBlock): string => {
    if ('p' in b) return `<p>${esc(L(b.p))}</p>`;
    // A clip or a still is its line; a profile, its name, who plays them, its
    // text and facts. A First watch stand-in (`held`) has nothing to add.
    if ('clip' in b || 'still' in b) return `<p>${esc(L(b.caption))}</p>`;
    if ('profiles' in b) {
      return b.profiles.map((p) => `<section><h3>${esc(L(p.name))}</h3><p>${esc(upFirst(tr('reality.' + p.earth)))} · ${esc(L(p.by))}</p><p>${esc(L(p.text))}</p><ul>${p.facts.map((f) =>
        `<li>${esc(L(f.label))}: ${esc(L(f.value))}</li>`).join('')}</ul></section>`).join('');
    }
    if ('quote' in b) return `<blockquote><p>${esc(L(b.quote))}</p></blockquote>`;
    if ('aside' in b) return `<aside><h3>${esc(L(b.aside.title))}</h3><p>${esc(L(b.aside.body))}</p></aside>`;
    if ('entries' in b) {
      return b.entries.map((e) => `<section><h3>${esc(e.name ? L(e.name) : tr('reality.' + e.earth))}</h3><p>${esc(L(e.studio))}</p><p>${esc(L(e.blurb))}</p>`
        + (e.chars ? `<p>${esc(tr('explainer.keyChars'))}: ${e.chars.map(charLink).join(', ')}</p>` : '')
        + `<ul>${e.posters.map((id) => `<li>${titleLink(id)}</li>`).join('')}</ul></section>`).join('');
    }
    if ('groups' in b) {
      return b.groups.map((g) => `<section><h3>${esc(L(g.title))}</h3><p>${esc(L(g.sub))}</p>${g.items.map((it) =>
        `<h4>${esc(it.name ? L(it.name) : it.earth ? tr('reality.' + it.earth) : '')}</h4><p>${esc(L(it.blurb))}</p>`
        + (it.chars ? `<p>${it.chars.map(charLink).join(', ')}</p>` : '')
        + (it.seenIn ? `<p>${esc(tr('explainer.seenIn'))}: ${titleLink(it.seenIn)}${it.seenNote ? ' ' + esc(L(it.seenNote)) : ''}</p>` : '')).join('')}</section>`).join('');
    }
    if ('outside' in b) {
      // Each studio line with its films, as the app's rows list them open,
      // each linking its own page (Notion "Outside the MCU, build 4";
      // outside-pages.ts).
      return STUDIO_LINES.map((l) => ({ l, films: b.outside.filter((f) => f.line === l.id) })).filter((x) => x.films.length)
        .map(({ l, films }) => `<h3>${esc(L(l.name))}</h3><ul>${films.map((f) =>
          `<li><a href="${thingPath('title', f.id, lang)}">${esc(L(f.name))}</a> (${esc(f.studio)}, ${f.year})</li>`).join('')}</ul>`).join('');
    }
    if ('stops' in b) return `<ol>${b.stops.map((s) => `<li>${titleLink(s.title)}: ${esc(L(s.why))}</li>`).join('')}</ol>`;
    return '';
  };
  const out: ExtraPage[] = explainers.map((ex) => {
    const name = L(ex.title);
    const url = site + thingPath('guide', ex.id, lang);
    const dayOf = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString(pt ? 'pt-BR' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
    const days = tr('explainer.published', { date: dayOf(ex.published) }) + (ex.updated ? ' · ' + tr('page.updated', { date: dayOf(ex.updated) }) : '');
    const body = `<h1>${esc(name)}</h1><p>${esc(tr('explainer.kicker', { n: ex.minutes }))}</p><p>${esc(days)}</p><p>${esc(L(ex.intro))}</p>`
      + ex.chapters.map((c, i) => `<section><h2>${esc(tr('explainer.chapter', { n: i + 1 }))}: ${esc(L(c.title))}</h2>${c.blocks.map(L2).join('')}</section>`).join('');
    return {
      key: 'guide/' + ex.id,
      title: tr('og.pageTitle', { name, app }),
      // Link previews and lists use the spoiler-free line; the page text
      // keeps the full chapters, for search.
      description: L(ex.dekFirst || ex.dek),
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
    title: tr('og.pageTitle', { name: coll, app }),
    description: tr('page.guidesDesc'),
    url: site + thingPath('guide', 'collections', lang), body: collBody,
    text: wrap(collBody),
    jsonLd: {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: coll,
      inLanguage: pt ? 'pt-BR' : 'en', url: site + thingPath('guide', 'collections', lang),
      isPartOf: { '@type': 'WebSite', name: app, url: site + '/' },
    },
  });
  return out;
}

/** llms.txt's Explainers section: each explainer, linked, with its line. */
export function explainersLlms(site: string, explainers: Explainer[]): string[] {
  return explainers.map((ex) => `- [${ex.title.en}](${site}${thingPath('guide', ex.id)}): ${(ex.dekFirst || ex.dek).en}`);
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
    ? `<h2>${esc(tr('guide.explainers'))}</h2><ul>${explainers.map((ex) =>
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
