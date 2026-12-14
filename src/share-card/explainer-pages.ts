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
import type { Explainer, Loc, ExplainerBlock } from '../data/explainers-data';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
      return `<h3>${esc(tr('explainer.outsideTitle'))}</h3><ul>${b.outside.map((f) => `<li>${esc(L(f.name))} (${esc(f.studio)}, ${f.year})</li>`).join('')}</ul>`;
    }
    if ('stops' in b) return `<ol>${b.stops.map((s) => `<li>${titleLink(s.title)}: ${esc(L(s.why))}</li>`).join('')}</ol>`;
    return '';
  };
  const out: ExtraPage[] = explainers.map((ex) => {
    const name = L(ex.title);
    const url = site + thingPath('guide', ex.id, lang);
    return {
      key: 'guide/' + ex.id,
      title: tr('og.pageTitle', { name, app }),
      description: L(ex.dek),
      text: wrap(`<h1>${esc(name)}</h1><p>${esc(tr('explainer.kicker', { n: ex.minutes }))}</p><p>${esc(L(ex.intro))}</p>`
        + ex.chapters.map((c, i) => `<section><h2>${esc(tr('explainer.chapter', { n: i + 1 }))}: ${esc(L(c.title))}</h2>${c.blocks.map(L2).join('')}</section>`).join('')),
      jsonLd: {
        '@context': 'https://schema.org', '@type': 'Article', headline: name, description: L(ex.dek),
        inLanguage: pt ? 'pt-BR' : 'en', url, datePublished: ex.published,
        isPartOf: { '@type': 'WebSite', name: app, url: site + '/' },
      },
    };
  });
  const guideName = (g: Catalog['guides'][number]) => (pt && g.name['pt-BR']) || g.name.en;
  const coll = tr('guide.collections');
  out.push({
    key: 'guide/collections',
    title: tr('og.pageTitle', { name: coll, app }),
    description: tr('page.guidesDesc'),
    text: wrap(`<h1>${esc(coll)}</h1>` + GROUPS.map((k) => {
      const gs = cat.guides.filter((g) => groupOf(g) === k);
      return gs.length ? `<h2>${esc(tr('guide.group.' + k))}</h2><ul>${gs.map((g) => `<li><a href="${thingPath('guide', g.id, lang)}">${esc(guideName(g))}</a></li>`).join('')}</ul>` : '';
    }).join('')),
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
  return explainers.map((ex) => `- [${ex.title.en}](${site}${thingPath('guide', ex.id)}): ${ex.dek.en}`);
}

/** llms.txt's Indexes line for Collections, every guide by kind. */
export function collectionsLlms(site: string): string {
  return `- [Every watch guide, by kind (Collections)](${site}${thingPath('guide', 'collections')})`;
}
