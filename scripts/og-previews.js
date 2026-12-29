// Link previews, rendered by the build (Notion V4 Tasks, "Share 3/3").
//
// For the app-wide card and every title, character and guide this writes
//   dist/og/<kind>/<id>.jpg    the 1200×630 preview image
//   dist/og/<kind>/<id>.html   the built index.html with that preview's tags,
//                              its own <title> and its readable text
//   dist/og/index/<segment>.html  (Findability 4) /guides, /titles and
//                              /characters, each listing every item with a link
//   dist/index.html            the home page gets its readable text too
// and every one of those pages its structured data (JSON-LD; Findability 5)
//   dist/robots.txt, dist/sitemap.xml   (Findability 1) every page listed
//   dist/llms.txt, dist/llms-full.txt   (Findability 7) the same, for assistants
//   dist/page-dates.json   (Findability 17) when each page last changed, for
//                          the sitemap's lastmod and tools/indexnow.js
// and middleware.ts serves the .html at /titles/<id>, /characters/<id> and
// /guides/<id> (Notion "Findability 3"), redirecting the old ?title= links.
// Each explainer gets a preview image too (dist/og/guide/<id>.jpg), drawn from
// src/share-card/explainer-pages.ts.
// Images are static files: the CDN caches them and they cost nothing per
// visit. The app-wide card is dist/og/default.jpg, and index.html points at it.
// JPEG, because the posters make PNGs of 250–450 KB and WhatsApp skips a
// preview over 300 KB; jpeg-js encodes the pixels resvg draws.
//
// It runs in Vercel's build, so no browser: Satori lays the card out and turns
// its text into outlines (src/share-card/link-cards.ts), and resvg rasterises
// the SVG. Fonts are the design system's Inter, as static .woff files (Satori
// can't read woff2). The pictures are the real posters and portraits, from
// TMDB's image CDN (no key), fetched once per build; a title or character
// whose image can't be fetched fails the build rather than getting
// placeholder art (Notion "Link preview images", Andre's review).
//
// Called from vite.config.js after the bundle is written. Not in tools/,
// because .vercelignore keeps tools/ out of Vercel's build.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { transformWithOxc } from 'vite';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import jpeg from 'jpeg-js';
import { readLightTokens, previewColors } from '../src/share-card/tokens.ts';
import { linkCard, paintSVG, LINK } from '../src/share-card/link-cards.ts';
import { previewEntries, makeTr } from '../src/share-card/previews.ts';
import { handPageTitle } from '../src/share-card/search-text.ts';
import { handDescription, handSlots } from '../src/share-card/search-descriptions.ts';
import { applyPreviewTags, insertPageText, insertInHead, setHtmlLang, setOgLocale, hreflangLinks } from '../src/share-card/meta.ts';
import { structuredData, jsonLdScript } from '../src/share-card/structured-data.ts';
import { pageTexts, INDEXES } from '../src/share-card/page-text.ts';
import { thingPath, indexPath, homePath, ptSlug } from '../src/share-card/addresses.ts';
import { robotsTxt, sitemapXml, sitemapPairs, llmsTxt, llmsFullTxt } from '../src/share-card/site-files.ts';
import { datePages, readPageDates, pageFingerprint } from '../src/share-card/page-dates.ts';
import { guidesExtraPages, explainersLlms, collectionsLlms, allExplainersLlms, guidesIndexExtra, explainerLlmsFull, explainerPreviews } from '../src/share-card/explainer-pages.ts';
import { EXPLAINERS } from '../src/data/explainers-data.ts';
import { OUTSIDE_PAGE_WORKS, OUTSIDE_PAGE_CHARS, OUTSIDE_PAGE_KEYS, outsidePreviewEntries, outsidePageTexts, outsideStructuredData, addOutsideToIndexes, outsideLlms, outsideLlmsFull } from '../src/share-card/outside-pages.ts';
import { CHAR_PORTRAITS } from '../src/data/portraits.ts';

/** Production, under the public name (src/app/share.tsx's PUBLIC_URL). */
export const SITE = 'https://redthread.tv';

const require = createRequire(import.meta.url);

// The catalog files publish on `window`; run them in a sandbox that has one,
// rather than giving the build process a fake window.
async function loadCatalog(root) {
  const window = {};
  // src/lib/in-theaters.ts first: the guides' dated states read its rule on
  // `window` (window.MCU_IN_THEATERS).
  for (const file of ['src/lib/in-theaters.ts', 'src/data/data.ts', 'src/data/guides.ts', 'src/data/media-data.ts']) {
    // Type-stripping only: the data files import nothing but types.
    const { code } = await transformWithOxc(readFileSync(join(root, file), 'utf8'), file, { lang: 'ts' });
    // Oxc keeps the file a module with an empty `export {};`, and
    // in-theaters.ts exports its rule; the sandbox runs each as a plain script.
    vm.runInNewContext(code.replace(/^export \{\};?\s*$/m, '').replace(/^export (const|function) /gm, '$1 '), { window, console });
  }
  return { titles: window.TITLES, characters: window.CHARACTERS, guides: window.GUIDES, media: window.MEDIA };
}

function loadLocale(root, code) {
  const window = { MCU_LOCALES: {} };
  vm.runInNewContext(readFileSync(join(root, 'locales', code + '.js'), 'utf8'), { window });
  return window.MCU_LOCALES[code];
}

export function loadFonts() {
  const file = (w) => readFileSync(require.resolve(`@fontsource/inter/files/inter-latin-${w}-normal.woff`));
  return [400, 500, 600, 700].map((weight) => ({ name: 'Inter', data: file(weight), weight, style: 'normal' }));
}
/** Instrument Serif for the explainers' titles, as on their pages. Only their
 *  images get it: Satori also draws a letter Inter lacks ("ć") from any other
 *  font it has, which would change the other previews. */
const loadSerif = () => ({ name: 'Instrument Serif', weight: 400, style: 'normal',
  data: readFileSync(require.resolve('@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff')) });

/** About 100–200 KB a card, with the posters still clean at feed size. */
const JPEG_QUALITY = 85;

// TMDB's image CDN: posters at w342 (the app's own size), portraits at w185.
const PROFILE_BASE = 'https://image.tmdb.org/t/p/w185';

/** Every image the previews draw, as data URIs, fetched a few at a time with
 *  retries. Kept in node_modules/.cache between local builds: a TMDB path
 *  names one image for good, so a cached file never goes stale. */
async function fetchImages(urls, cacheDir) {
  mkdirSync(cacheDir, { recursive: true });
  const out = new Map();
  const queue = [...new Set(urls)];
  const failed = [];
  // Satori reads PNG and JPEG only, and TMDB serves the odd size as WebP
  // whatever the name says (Eternals at w342): try the next size up.
  const readable = (b) => b && b.length > 4 && ((b[0] === 0xff && b[1] === 0xd8) || b[0] === 0x89);
  const SIZES = ['w342', 'w500', 'w185', 'w780'];
  async function get(url) {
    const file = join(cacheDir, url.replace(/^https:\/\/image\.tmdb\.org\/t\/p\//, '').replace(/[^a-z0-9.]+/gi, '_'));
    if (existsSync(file)) return readFileSync(file);
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const buf = Buffer.from(await res.arrayBuffer());
        if (readable(buf)) writeFileSync(file, buf);
        return buf;
      } catch (e) {
        if (attempt === 2) throw e;
        await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
      }
    }
  }
  async function one(url) {
    const size = (url.match(/\/t\/p\/(\w+)\//) || [])[1];
    const tries = [url, ...SIZES.filter((s) => s !== size).map((s) => url.replace('/t/p/' + size + '/', '/t/p/' + s + '/'))];
    let last = 'not a PNG or JPEG at any size';
    for (const u of tries) {
      try {
        const buf = await get(u);
        if (readable(buf)) {
          out.set(url, `data:${buf[0] === 0x89 ? 'image/png' : 'image/jpeg'};base64,${buf.toString('base64')}`);
          return;
        }
      } catch (e) { last = e.message; }
    }
    failed.push(`${url} (${last})`);
  }
  const workers = Array.from({ length: 8 }, async () => { while (queue.length) await one(queue.shift()); });
  await Promise.all(workers);
  if (failed.length) throw new Error('link previews: these images could not be fetched, and a preview never falls back to placeholder art:\n  ' + failed.join('\n  '));
  return out;
}

/** Production's /page-dates.json (Findability 17; src/share-card/page-dates.ts),
 *  the list this build dates its pages against. PAGE_DATES_LIVE names another
 *  address or a local file, or "none" to compare with nothing. Never fails the
 *  build: with no list, every page counts as new. */
async function readLivePageDates() {
  const from = process.env.PAGE_DATES_LIVE || `${SITE}/page-dates.json`;
  if (from === 'none') return { live: null, note: 'compared with nothing (PAGE_DATES_LIVE=none)' };
  try {
    let json = null;
    if (/^https?:\/\//.test(from)) {
      const res = await fetch(from, { signal: AbortSignal.timeout(8000) });
      if (res.ok) json = await res.json();
      else if (res.status !== 404) throw new Error('HTTP ' + res.status);
    } else {
      json = JSON.parse(readFileSync(from, 'utf8'));
    }
    const live = json && readPageDates(json);
    return { live, note: live ? 'compared with ' + from : from + ' has no list yet, so every page is new' };
  } catch (e) {
    return { live: null, note: `${from} could not be read (${e.message}), so every page is new` };
  }
}

export async function buildPreviews({ root, outDir }) {
  const started = Date.now();
  const livePageDates = readLivePageDates();
  const colors = previewColors(readLightTokens(readFileSync(join(root, 'src/index.css'), 'utf8')));
  const brand = {
    mark: paintSVG(readFileSync(join(root, 'src/assets/logo-mark.svg'), 'utf8'), colors.logo),
    word: paintSVG(readFileSync(join(root, 'src/assets/logo-wordmark.svg'), 'utf8'), colors.foreground),
  };
  const fonts = loadFonts();
  const catalog = await loadCatalog(root);
  const { media } = catalog;
  // An announced title that has no poster anywhere yet (none today; the
  // Marvel Zombies specials were, until Andre held them back on 2026-12-07)
  // gets no picture of its
  // own: its page shares the app-wide card until a poster exists. Every
  // other missing poster still fails the build, and so does a posterless
  // title turning up in another picture (no placeholder art).
  const awaiting = new Set(catalog.titles.filter((t) => !media.posters[t.id] && !/^\d{4}-\d{2}-\d{2}$/.test(t.release)).map((t) => t.id));
  const posterURL = (id) => {
    if (!media.posters[id]) throw new Error('link previews: no poster for title ' + id + ' in src/data/media-data.ts');
    return media.poster_base + media.posters[id];
  };
  // The faces the app hosts itself (src/data/portraits.ts) win over TMDB's,
  // as they do in the app.
  const ownPortrait = (id) => CHAR_PORTRAITS[id]
    && 'data:image/jpeg;base64,' + readFileSync(join(root, 'src/assets/portraits', CHAR_PORTRAITS[id])).toString('base64');
  const portraitURL = (id) => {
    if (!media.actors[id]) throw new Error('link previews: no portrait for character ' + id + ' in src/data/media-data.ts');
    return PROFILE_BASE + media.actors[id];
  };
  // The works and characters outside the MCU (Notion "Outside the MCU, build
  // 4"; src/share-card/outside-pages.ts): their own TMDB posters and
  // portraits, at the same sizes.
  const outsidePosterURL = (w) => media.poster_base + w.poster;
  const outsidePortraitURL = (c) => PROFILE_BASE + c.portrait;
  const fetched = await fetchImages([
    ...catalog.titles.filter((t) => !awaiting.has(t.id)).map((t) => posterURL(t.id)),
    ...Object.keys(catalog.characters).filter((id) => media.actors[id] && !CHAR_PORTRAITS[id]).map(portraitURL),
    ...OUTSIDE_PAGE_WORKS.map(outsidePosterURL),
    ...OUTSIDE_PAGE_CHARS.filter((c) => c.portrait).map(outsidePortraitURL),
  ], join(root, 'node_modules', '.cache', 'og-images'));
  // Settled before the drawing below, which holds the event loop for half a
  // minute and would otherwise time the request out.
  const { live, note } = await livePageDates;
  const images = {
    poster: (id) => (awaiting.has(id) ? { src: '', color: colors.card } : { src: fetched.get(posterURL(id)), color: media.poster_color[id] || colors.card }),
    portrait: (id) => ownPortrait(id) || fetched.get(portraitURL(id)),
  };
  const outsideWork = new Map(OUTSIDE_PAGE_WORKS.map((w) => [w.id, w]));
  const outsideChar = new Map(OUTSIDE_PAGE_CHARS.map((c) => [c.id, c]));
  const outsideImages = {
    poster: (id) => ({ src: fetched.get(outsidePosterURL(outsideWork.get(id))), color: colors.card }),
    portrait: (id) => (outsideChar.get(id).portrait ? fetched.get(outsidePortraitURL(outsideChar.get(id))) : null),
  };
  /** The catalog's pages, then the outside ones, in one map per language. */
  const merged = (a, b) => { for (const [k, v] of b) { if (a.has(k)) throw new Error('outside pages: ' + k + ' is also a catalog page'); a.set(k, v); } return a; };
  const en = loadLocale(root, 'en');
  const entries = [...previewEntries(catalog, en, colors, SITE.replace(/^https:\/\//, ''), images, 'en'),
    ...outsidePreviewEntries(catalog, en, colors, SITE.replace(/^https:\/\//, ''), outsideImages, 'en')];
  const texts = merged(pageTexts(catalog, en, 'en'), outsidePageTexts(catalog, en, 'en'));
  const data = merged(structuredData(SITE, catalog, en, 'en', awaiting, EXPLAINERS), outsideStructuredData(SITE, catalog, en, 'en'));
  addOutsideToIndexes(texts, data, SITE, catalog, en, 'en');
  // The Portuguese pages (Notion "Findability 6"): Portuguese tables over the
  // English ones, as the app falls back key by key.
  const ptRaw = loadLocale(root, 'pt-BR');
  const pt = {
    strings: { ...en.strings, ...ptRaw.strings },
    titles: { ...(ptRaw.titles || {}) },
    characters: { ...(ptRaw.characters || {}) },
    synopses: { ...(en.synopses || {}), ...(ptRaw.synopses || {}) },
    releases: { ...(ptRaw.releases || {}) },
    storyWords: { ...(ptRaw.storyWords || {}) },
  };
  // Their Portuguese copies point at the English images, as the catalog's
  // do, so the outside entries draw nothing here.
  const ptEntries = [...previewEntries(catalog, pt, colors, SITE.replace(/^https:\/\//, ''), images, 'pt-BR'),
    ...outsidePreviewEntries(catalog, pt, colors, SITE.replace(/^https:\/\//, ''), outsideImages, 'pt-BR')];
  const ptTexts = merged(pageTexts(catalog, pt, 'pt-BR'), outsidePageTexts(catalog, pt, 'pt-BR'));
  const ptData = merged(structuredData(SITE, catalog, pt, 'pt-BR', awaiting, EXPLAINERS), outsideStructuredData(SITE, catalog, pt, 'pt-BR'));
  addOutsideToIndexes(ptTexts, ptData, SITE, catalog, pt, 'pt-BR');
  /** Each page's fingerprint, by its address (Findability 17). */
  const hashes = new Map();
  /** A page's readable text, its JSON-LD and its hreflang pair (both
   *  languages' absolute addresses), keyed like the texts. */
  const finish = (html, key, pair, lang = 'en') => {
    const t = (lang === 'pt-BR' ? ptTexts : texts).get(key), d = (lang === 'pt-BR' ? ptData : data).get(key);
    if (!t || !d) throw new Error('link previews: no page text or structured data for ' + lang + ' ' + key);
    const ld = jsonLdScript(d);
    hashes.set(lang === 'pt-BR' ? pair[1] : pair[0],
      createHash('sha256').update(pageFingerprint(html, t, ld, pair)).digest('hex').slice(0, 16));
    return insertInHead(insertPageText(html, t), ld + hreflangLinks(pair[0], pair[1]));
  };
  /** Both addresses of a page, English first. */
  const pairFor = (kind, id) => [SITE + thingPath(kind, id), SITE + thingPath(kind, id, 'pt-BR')];
  const index = readFileSync(join(outDir, 'index.html'), 'utf8');
  let bytes = 0;
  /** A title with no poster yet: its own entry draws nothing; any other
   *  picture that needs its poster is an error. */
  const noArt = (e) => e.kind === 'title' && awaiting.has(e.id);
  const defaultAlt = (list) => list.find((x) => x.kind === 'default').alt;
  for (const e of [...entries, ...ptEntries]) {
    if (!noArt(e) && JSON.stringify(e.input).includes('"src":""')) throw new Error('link previews: ' + e.kind + ' ' + e.id + ' needs the poster of a title that has none yet');
  }
  // Rendered cards, kept in node_modules/.cache between local builds (Outside
  // the MCU, build 4, tripled the cards: 216 to 694). A card's file is named
  // by the hash of its SVG, which already holds every word, color, font
  // outline and picture, so a cached JPEG can never be a stale one: any change
  // makes a new SVG and a new name. Only drawing the SVG and encoding the
  // JPEG are skipped; files no card used this build are removed after it.
  const cardCache = join(root, 'node_modules', '.cache', 'og-cards');
  mkdirSync(cardCache, { recursive: true });
  const usedCards = new Set();
  let cardHits = 0;
  /** A card's JPEG, from the cache when its SVG hasn't changed. */
  async function draw(input, withFonts = fonts) {
    const svg = await satori(linkCard(input, colors, brand), { ...LINK, fonts: withFonts });
    // The text is already outlines, so resvg needs no fonts: without this it
    // scans the machine's system fonts for every image (about a second each).
    const cardName = createHash('sha256').update(svg).update(String(JPEG_QUALITY)).digest('hex').slice(0, 32) + '.jpg';
    usedCards.add(cardName);
    const cached = join(cardCache, cardName);
    if (existsSync(cached)) { cardHits++; return readFileSync(cached); }
    const pic = new Resvg(svg, { fitTo: { mode: 'width', value: LINK.width }, font: { loadSystemFonts: false } }).render();
    const jpg = jpeg.encode({ data: pic.pixels, width: pic.width, height: pic.height }, JPEG_QUALITY).data;
    writeFileSync(cached, jpg);
    return jpg;
  }
  for (const e of entries) {
    if (noArt(e)) {
      writeFileSync(join(outDir, 'og', e.kind, e.id + '.html'), finish(applyPreviewTags(index, {
        title: e.title, description: e.description, alt: defaultAlt(entries),
        url: SITE + thingPath(e.kind, e.id),
        image: `${SITE}/og/default.jpg`,
      }), e.kind + '/' + e.id, pairFor(e.kind, e.id)));
      continue;
    }
    const jpg = await draw(e.input);
    const dir = e.kind === 'default' ? join(outDir, 'og') : join(outDir, 'og', e.kind);
    mkdirSync(dir, { recursive: true });
    const name = e.kind === 'default' ? 'default' : e.id;
    writeFileSync(join(dir, name + '.jpg'), jpg);
    bytes += jpg.length;
    if (e.kind === 'default') continue;
    // Each page's own address (src/share-card/addresses.ts) is its canonical,
    // and its readable text goes in for crawlers (page-text.ts).
    writeFileSync(join(dir, name + '.html'), finish(applyPreviewTags(index, {
      title: e.title, description: e.description, alt: e.alt,
      url: SITE + thingPath(e.kind, e.id),
      image: `${SITE}/og/${e.kind}/${name}.jpg`,
    }), e.kind + '/' + e.id, pairFor(e.kind, e.id)));
  }
  // The explainers' images; their pages are written below.
  const explainerCards = new Map(explainerPreviews(SITE.replace(/^https:\/\//, ''), en, EXPLAINERS, colors, (id) => {
    if (id.endsWith('.jpg')) return { src: 'data:image/jpeg;base64,' + readFileSync(join(root, 'src/assets/portraits', id)).toString('base64'), color: colors.card };
    return media.posters[id] ? images.poster(id) : outsideImages.poster(id);
  }).map((p) => [p.id, p]));
  for (const p of explainerCards.values()) {
    if (JSON.stringify(p.input).includes('"src":""')) throw new Error('link previews: explainer ' + p.id + ' needs the poster of a title that has none yet');
    const jpg = await draw(p.input, [...fonts, loadSerif()]);
    writeFileSync(join(outDir, 'og', 'guide', p.id + '.jpg'), jpg);
    bytes += jpg.length;
  }
  for (const f of readdirSync(cardCache)) if (!usedCards.has(f)) unlinkSync(join(cardCache, f));
  console.log(`link previews: ${cardHits} of ${usedCards.size} cards from the cache (node_modules/.cache/og-cards)`);
  // The Portuguese copies, named by their slug (src/share-card/pt-slugs.ts)
  // so middleware.ts serves /pt/titulos/<slug> straight from the file. They
  // show the English preview image for now: its words are English.
  const ptIndex = setOgLocale(setHtmlLang(index, 'pt-BR'), 'pt_BR', 'en_US');
  for (const e of ptEntries) {
    if (e.kind === 'default') continue;
    const dir = join(outDir, 'og', 'pt', e.kind);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, ptSlug(e.kind, e.id) + '.html'), finish(applyPreviewTags(ptIndex, {
      title: e.title, description: e.description, alt: noArt(e) ? defaultAlt(ptEntries) : e.alt,
      url: SITE + thingPath(e.kind, e.id, 'pt-BR'),
      image: noArt(e) ? `${SITE}/og/default.jpg` : `${SITE}/og/${e.kind}/${e.id}.jpg`,
    }), e.kind + '/' + e.id, pairFor(e.kind, e.id), 'pt-BR'));
  }
  // The index pages (Findability 4), with the app-wide card as their preview,
  // and the home page's own text, written last: every copy above is made
  // from the built index.html as it was.
  const tr = makeTr(en);
  const ptTr = makeTr(pt);
  mkdirSync(join(outDir, 'og', 'index'), { recursive: true });
  mkdirSync(join(outDir, 'og', 'pt', 'index'), { recursive: true });
  // The Guides index pages also link the explainers and Collections, after
  // the guides (Notion "Findability: link the explainer and Collections from
  // the Guides index pages").
  for (const [map, loc, lang] of [[texts, en, 'en'], [ptTexts, pt, 'pt-BR']]) {
    const t = map.get('index/guides');
    if (!t || t.split('<nav>').length !== 2) throw new Error('link previews: the ' + lang + ' Guides index text has no single <nav> to put the explainers before');
    map.set('index/guides', t.replace('<nav>', () => guidesIndexExtra(loc, EXPLAINERS, lang) + '<nav>'));
  }
  const slots = handSlots(catalog.titles, (t) => t.title, OUTSIDE_PAGE_WORKS.length);
  const ptSlots = handSlots(catalog.titles, (t) => pt.titles[t.id] || t.title, OUTSIDE_PAGE_WORKS.length);
  for (const i of INDEXES) {
    const pair = [SITE + indexPath(i.segment), SITE + indexPath(i.segment, 'pt-BR')];
    writeFileSync(join(outDir, 'og', 'index', i.segment + '.html'), finish(applyPreviewTags(index, {
      title: handPageTitle(i.segment, tr(i.name), 'en', catalog.titles.length, tr),
      description: handDescription(i.segment, 'en', slots) || tr(i.description), alt: tr('og.defaultAlt'),
      url: `${SITE}/${i.segment}`, image: `${SITE}/og/default.jpg`,
    }), 'index/' + i.segment, pair));
    writeFileSync(join(outDir, 'og', 'pt', 'index', i.segment + '.html'), finish(applyPreviewTags(ptIndex, {
      title: handPageTitle(i.segment, ptTr(i.name), 'pt-BR', catalog.titles.length, ptTr),
      description: handDescription(i.segment, 'pt-BR', ptSlots) || ptTr(i.description), alt: ptTr('og.defaultAlt'),
      url: pair[1], image: `${SITE}/og/default.jpg`,
    }), 'index/' + i.segment, pair, 'pt-BR'));
  }
  // Collections and the explainers (Notion "A multiverse explainer guide"):
  // pages of their own at /guides/<id> and /pt/guias/<slug>, and the page of
  // all the Explainers at /explainers, with their text and their preview: each
  // explainer's own image, the app-wide card for the other two (src/share-card/explainer-pages.ts).
  const extraKeys = [];
  for (const [list, lang] of [[guidesExtraPages(SITE, catalog, en, EXPLAINERS, 'en'), 'en'], [guidesExtraPages(SITE, catalog, pt, EXPLAINERS, 'pt-BR'), 'pt-BR']]) {
    for (const p of list) {
      const id = p.key.slice('guide/'.length);
      if (catalog.guides.some((g) => g.id === id)) throw new Error('explainer pages: ' + id + ' is also a guide\'s id');
      const pair = pairFor('guide', id);
      const url = lang === 'pt-BR' ? pair[1] : pair[0];
      const html = applyPreviewTags(lang === 'pt-BR' ? ptIndex : index, {
        title: p.title, description: p.description, url,
        alt: explainerCards.has(id) ? explainerCards.get(id).alt[lang] : (lang === 'pt-BR' ? ptTr : tr)('og.defaultAlt'),
        image: explainerCards.has(id) ? `${SITE}/og/guide/${id}.jpg` : `${SITE}/og/default.jpg`,
      });
      const ld = jsonLdScript(p.jsonLd);
      hashes.set(url, createHash('sha256').update(pageFingerprint(html, p.text, ld, pair)).digest('hex').slice(0, 16));
      const dir = lang === 'pt-BR' ? join(outDir, 'og', 'pt', 'guide') : join(outDir, 'og', 'guide');
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, (lang === 'pt-BR' ? ptSlug('guide', id) : id) + '.html'), insertInHead(insertPageText(html, p.text), ld + hreflangLinks(pair[0], pair[1])));
      if (lang === 'en') extraKeys.push(p.key);
    }
  }
  const homePair = [SITE + homePath(), SITE + homePath('pt-BR')];
  writeFileSync(join(outDir, 'og', 'pt', 'home.html'), finish(applyPreviewTags(ptIndex, {
    title: ptTr('page.homeTitle'), description: ptTr('og.defaultSub'), alt: ptTr('og.defaultAlt'),
    url: homePair[1], image: `${SITE}/og/default.jpg`,
  }), 'home', homePair, 'pt-BR'));
  writeFileSync(join(outDir, 'index.html'), finish(index, 'home', homePair));
  // A page the second download holds (src/lib/later.ts) can't start without it,
  // so it asks for it along with the first; an Explainer asks for its title's
  // font too, whose late arrival moved the text under it. Added after the
  // fingerprints, so a new file name never reads as a new page.
  const assets = readdirSync(join(outDir, 'assets'));
  const asset = (re) => {
    const found = assets.filter((f) => re.test(f));
    if (found.length !== 1) throw new Error('link previews: expected one file for ' + re + ', found ' + found.length);
    return '/assets/' + found[0];
  };
  const early = `<link rel="modulepreload" crossorigin href="${asset(/^later-[\w-]+\.js$/)}">`;
  const serif = `<link rel="preload" as="font" type="font/woff2" crossorigin href="${asset(/^instrument-serif-latin-400-normal-[\w-]+\.woff2$/)}">`;
  const addEarly = (kind, id, block) => {
    for (const file of [join('og', kind, id + '.html'), join('og', 'pt', kind, ptSlug(kind, id) + '.html')]) {
      writeFileSync(join(outDir, file), insertInHead(readFileSync(join(outDir, file), 'utf8'), block));
    }
  };
  for (const key of OUTSIDE_PAGE_KEYS) addEarly(...key.split('/'), early);
  for (const id of ['explainers', ...EXPLAINERS.map((e) => e.id)]) addEarly('guide', id, early + serif);
  // robots.txt and the sitemap of the pages just written (Notion
  // "Findability 1"; src/share-card/site-files.ts), each entry dated by when
  // its page last changed (Findability 17): unchanged pages keep production's
  // date, new and changed ones get today's, and page-dates.json says which.
  const pages = entries.filter((e) => e.kind !== 'default').map((e) => e.kind + '/' + e.id).concat(extraKeys);
  const ordered = new Map(sitemapPairs(SITE, pages).flat().map((url) => {
    if (!hashes.has(url)) throw new Error('page dates: the sitemap lists ' + url + ', which the build did not write');
    return [url, hashes.get(url)];
  }));
  const built = new Date().toISOString();
  const dated = datePages(ordered, live, built.slice(0, 10), { built, commit: process.env.VERCEL_GIT_COMMIT_SHA || null });
  writeFileSync(join(outDir, 'page-dates.json'), JSON.stringify(dated, null, 1) + '\n');
  console.log(`page dates: ${note}; ${dated.changed.length} new or changed, ${dated.removed.length} removed, of ${ordered.size}`);
  writeFileSync(join(outDir, 'robots.txt'), robotsTxt(SITE));
  writeFileSync(join(outDir, 'sitemap.xml'), sitemapXml(SITE, pages, (url) => dated.pages[url].date));
  // And the summary for AI assistants (Findability 7).
  // The explainers get a section of their own, before the titles.
  // Collections joins the indexes.
  // The pages outside the MCU have a section of their own, before Optional.
  const mcuPages = pages.filter((k) => !OUTSIDE_PAGE_KEYS.has(k));
  writeFileSync(join(outDir, 'llms.txt'), llmsTxt(SITE, catalog, en, mcuPages)
    .replace(`- [Every watch guide](${SITE}/guides)`, (m) => m + '\n' + collectionsLlms(SITE) + '\n' + allExplainersLlms(SITE))
    .replace('## Titles, in release order', () => ['## Explainers', '', ...explainersLlms(SITE, EXPLAINERS), '', '## Titles, in release order'].join('\n'))
    .replace('## Optional', () => [...outsideLlms(SITE, catalog, en), '## Optional'].join('\n')));
  // llms-full.txt also carries each explainer's text, after the guides (same
  // ticket).
  const explainerMd = guidesExtraPages(SITE, catalog, en, EXPLAINERS, 'en')
    .filter((p) => p.key !== 'guide/collections').map((p) => explainerLlmsFull(SITE, p));
  // Then every work outside the MCU, with its facts, cast and crossings.
  writeFileSync(join(outDir, 'llms-full.txt'), [llmsFullTxt(SITE, catalog, en, mcuPages), ...explainerMd, outsideLlmsFull(SITE, catalog, en)].join('\n'));
  return { count: entries.length + explainerCards.size, bytes, ms: Date.now() - started };
}
