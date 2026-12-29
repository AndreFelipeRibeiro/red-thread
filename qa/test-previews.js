// Link previews (Notion V4 Tasks, "Share 3/3").
//   - The build wrote dist/og/default.jpg and, for every title, character and
//     guide, a 1200×630 JPEG and a page whose og: tags name it, point at
//     https://redthread.tv and differ from index.html in nothing else.
//   - index.html's own preview is the app-wide card on redthread.tv.
//   - Every page's twitter: tags equal its og: tags, its canonical address is
//     its own og:url, no tag says MCU Connections, and every image is under
//     300 KB (WhatsApp skips bigger ones). (Notion V4 Tasks, "Social media
//     post cover art".)
//   - The old address: vercel.json and the middleware send
//     mcu-connections.vercel.app to redthread.tv with the path and query,
//     never a preview address; the retired og-image.jpg goes to the new card.
//     (Notion V4 Tasks, "Rename the app to Red Thread".)
//   - Every page has its own address (Notion "Findability 3", option B1):
//     /titles/<id>, /characters/<id>, /guides/<id> is its og:url and
//     canonical, it has its own <title>, and its HTML carries its readable
//     text (src/share-card/page-text.ts): the name as the h1, and for a guide
//     every stop, in order, linking to its title's page.
//   - middleware.ts, run here against the built files: each page's address
//     gets its page; an unknown id there gets the home page with a 404; the
//     old /?title=, /?char= and /?guide= links are redirected (308) to the
//     page's address with the rest of the query kept; an unknown or malformed
//     id, a plain / and any other parameter pass through (the app-wide card).
//     Its table agrees with src/share-card/addresses.ts, which the app uses.
//   - robots.txt and sitemap.xml (Notion "Findability 1"): robots allows
//     everyone, names the AI crawlers and points at the sitemap; the sitemap
//     lists the home page and every page's address exactly once (no ?guide=
//     link, no draft). Off redthread.tv every answer says noindex
//     (vercel.json and the middleware).
//   - Findability 17: every sitemap entry's lastmod is its page's date in
//     page-dates.json, which lists exactly the sitemap's addresses with a
//     fingerprint each, and which pages are new, changed or removed;
//     page-dates.ts keeps a date only for an unchanged fingerprint, and the
//     fingerprint ignores the bundle's file names; tools/indexnow.js sends
//     only those lists by default.
//   - llms.txt and llms-full.txt (Notion "Findability 7"): a summary, every
//     page linked at its own address, every guide's stops in order.
//   - The app boots from a page at its address exactly as from index.html,
//     opens what the page names and keeps the address.
//   - The tab title follows what is open (Notion "Findability 2").
//   - Findability 5: every page carries one JSON-LD block of its kind (home:
//     WebSite, Organization, WebApplication; a guide and a character an
//     ordered ItemList of their titles; a title a Movie or TVSeries with its
//     cast; an index an ItemList), every page but home a BreadcrumbList.
//     Findability 16: every Movie or TVSeries in it, list items too, has an
//     image the build wrote.
//   - Findability 14: indexnow-key.txt ships at the root for tools/indexnow.js.
//   - Findability 13: favicon.ico (48px) and favicon-96.png ship at the root
//     and index.html links both, sizes Google's search results can show.
//   - Findability 4: the index pages /guides, /titles and /characters list
//     every guide, title and character with a link (the middleware serves
//     them; /?view=guides and /?view=list redirect there); the home page's
//     HTML links to all three and to every guide; a title's page lists the
//     titles it connects to, a character's page who they share the most
//     titles with; the app boots at /guides on the Guides tab and keeps it.
//   - Outside the MCU, build 4 (src/share-card/outside-pages.ts): every work
//     outside the MCU and every character in them who isn't the MCU's own
//     person has a page at /titles/<id> or /characters/<id> and its
//     Portuguese twin, with its card, its text (tagged Outside the MCU, its
//     cast linked, the MCU titles it meets linked behind a spoiler label) and
//     JSON-LD that never claims the MCU; the indexes, the sitemap, llms.txt,
//     llms-full.txt and the Complete Guide's page list them.
//   - Findability 20: no page, home, index, guide, title or character, in
//     English or Portuguese, on a phone or a desktop, for a first-time visitor,
//     has its address changed, path or query (pushState or replaceState),
//     while the app starts, and one about a single thing keeps its own <title>; a title and a
//     character outside the MCU included (Google filed 903 of those as
//     "Page with redirect": a phone added ?view=list and the home page's title).
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8304;
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { pathToFileURL } = require('url');

const S = __dirname;
const ROOT = path.join(S, '..');
// The explainer pages are the ones EXPLAINERS lists, so only the source
// above it counts: COMPLETE_GUIDE's id below it names a guide page that
// isn't built yet (its banner opens the Guides page until then).
// Every Earth and How magic works are written in files of their own; a page's
// id is its file's first.
const explainerPagesSrc = () => fs.readFileSync(path.join(ROOT, 'src/data/explainers-data.ts'), 'utf8').split(/^export const EXPLAINERS\b/m)[0]
  + ['every-earth-data', 'magic-data'].map(f => '\n' + (/^ {2}id: '[a-z0-9-]+',$/m.exec(fs.readFileSync(path.join(ROOT, 'src/data/' + f + '.ts'), 'utf8')) || [''])[0]).join('');
const SITE = process.env.SITE ? path.join(S, process.env.SITE) : path.join(ROOT, 'dist');
const PUBLIC = 'https://redthread.tv';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent((req.url || '/').split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const URL_BASE = 'http://127.0.0.1:' + QA_PORT + '/';
const NOWELCOME = "try { if (!localStorage.getItem('mcu.welcome.v1')) localStorage.setItem('mcu.welcome.v1', 'test'); localStorage.setItem('mcu.signInNudge.v1', '2'); } catch (e) {}";

// A JPEG's size, from its first frame header (SOF0–SOF3); null if it isn't one.
// JPEG since V5 (Notion "Link preview images"): the posters made PNGs too big.
const jpgSize = (file) => {
  const b = fs.readFileSync(file);
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    if (marker >= 0xc0 && marker <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
};
const meta = (html, prop) => { const m = html.match(new RegExp(`<meta (?:property|name)="${prop}" content="([^"]*)"`)); return m ? m[1] : null; };
const unescapeHtml = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const canonical = (html) => { const m = html.match(/<link rel="canonical" href="([^"]*)"/); return m ? m[1] : null; };
const stripMeta = (html) => html
  .replace(/<meta (?:property="og:[a-z:]+"|name="(?:description|twitter:[a-z:]+)") content="[^"]*"\/>/g, '')
  .replace(/<link rel="canonical" href="[^"]*"\/>/g, '')
  .replace(/<title>[^<]*<\/title>/, '')
  .replace(/<article id="mcu-page-text"[\s\S]*?<\/article>/, '')
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
  // Each page names its own two languages (Findability 6).
  .replace(/<link rel="alternate" hreflang="[^"]*" href="[^"]*"\/>/g, '');
// A page's structured data (Findability 5): its one JSON-LD block, parsed;
// null when it has none, or more than one, or it isn't JSON.
const jsonLd = (html) => {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (blocks.length !== 1) return null;
  try { const d = JSON.parse(blocks[0][1]); return d['@context'] === 'https://schema.org' && Array.isArray(d['@graph']) ? d['@graph'] : null; } catch (e) { return null; }
};
const ldTypes = (g) => (g || []).map(x => x['@type']).join(',');
// Every Movie or TVSeries anywhere in a graph, a list's items included, must
// carry an image the build wrote, or Google's Rich Results Test marks it
// invalid (Notion "Findability 16"). Returns the names of those that don't.
const filmsWithoutImage = (g) => {
  const bad = [];
  const walk = (x) => {
    if (Array.isArray(x)) return x.forEach(walk);
    if (!x || typeof x !== 'object') return;
    if (x['@type'] === 'Movie' || x['@type'] === 'TVSeries') {
      // Its own card, or the app-wide one for an announced title with no
      // poster yet (Notion "Every official release").
      const m = typeof x.image === 'string' && x.image.match(/\/og\/(title\/[a-z0-9-]+|default)\.jpg$/);
      if (!m || !fs.existsSync(path.join(SITE, 'og', m[1] + '.jpg'))) bad.push(x.name);
    }
    Object.values(x).forEach(walk);
  };
  walk(g);
  return bad;
};
const SEGMENT = { title: 'titles', guide: 'guides', char: 'characters' };
const pageText = (html) => { const m = html.match(/<article id="mcu-page-text"[^>]*>([\s\S]*?)<\/article>/); return m ? m[1] : null; };
const MAX_BYTES = 300 * 1024;
// The tags a preview is built from, which must agree with each other and
// carry the public name only.
const tagErrors = (html, label, url) => {
  const e = [];
  for (const [tw, og] of [['twitter:title', 'og:title'], ['twitter:description', 'og:description'], ['twitter:image:alt', 'og:image:alt']]) {
    if (meta(html, tw) !== meta(html, og)) e.push(`${label}: ${tw} "${meta(html, tw)}" is not its ${og} "${meta(html, og)}"`);
  }
  if (canonical(html) !== url) e.push(`${label}: canonical is ${canonical(html)}, not ${url}`);
  const tags = (html.match(/<meta (?:property="og:|name="twitter:)[^>]*>/g) || []).join('\n');
  if (/mcu[ -]connections/i.test(tags)) e.push(`${label}: a preview tag still says MCU Connections`);
  return e;
};

(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const errors = [];
  const out = {};
  const expect = (ok, msg) => { if (!ok) errors.push(msg); };

  // ---- The build's files --------------------------------------------------
  const index = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  expect(meta(index, 'og:image') === PUBLIC + '/og/default.jpg', 'index.html: og:image is ' + meta(index, 'og:image'));
  expect(meta(index, 'og:url') === PUBLIC + '/', 'index.html: og:url is ' + meta(index, 'og:url'));
  const def = path.join(SITE, 'og', 'default.jpg');
  expect(fs.existsSync(def) && String(jpgSize(def)) === '1200,630', 'og/default.jpg missing or not a 1200×630 JPEG');
  expect(fs.existsSync(def) && fs.statSync(def).size < MAX_BYTES, 'og/default.jpg is 300 KB or more');
  expect(meta(index, 'og:image:type') === 'image/jpeg', 'index.html: og:image:type is ' + meta(index, 'og:image:type'));
  errors.push(...tagErrors(index, 'index.html', PUBLIC + '/'));
  expect(meta(index, 'og:site_name') === 'Red Thread' && meta(index, 'og:title') === 'Red Thread', 'index.html: og:site_name / og:title are not Red Thread');
  expect(!fs.existsSync(path.join(SITE, 'og-image.jpg')), 'the build still ships the old og-image.jpg');
  let biggest = fs.existsSync(def) ? fs.statSync(def).size : 0;
  // Favicons search results can show (Findability 13): Google wants a
  // multiple of 48px and asks for /favicon.ico whatever the page links.
  {
    const png = (f) => { const b = fs.readFileSync(f); return b.slice(1, 4).toString() === 'PNG' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };
    const icoFile = path.join(SITE, 'favicon.ico');
    const ico = fs.existsSync(icoFile) ? fs.readFileSync(icoFile) : null;
    const icoSizes = ico && ico.readUInt16LE(2) === 1 ? Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico[6 + 16 * i] || 256) : [];
    expect(icoSizes.includes(48), 'favicon.ico: missing or has no 48px image: ' + icoSizes);
    const p96 = path.join(SITE, 'favicon-96.png');
    expect(fs.existsSync(p96) && String(png(p96)) === '96,96', 'favicon-96.png: missing or not 96×96');
    const links = (index.match(/<link rel="icon"[^>]*>/g) || []).join('\n');
    expect(/sizes="48x48"/.test(links) && /\.ico"/.test(links), 'index.html: no 48px .ico icon link');
    expect(/sizes="96x96"/.test(links), 'index.html: no 96px icon link');
    out.favicon = { ico: icoSizes, links: (links.match(/sizes="[^"]+"/g) || []).join(' ') };
  }
  // IndexNow's key ships at the root, the same key tools/indexnow.js sends
  // (Findability 14).
  {
    const shipped = path.join(SITE, 'indexnow-key.txt');
    const key = fs.readFileSync(path.join(ROOT, 'indexnow-key.txt'), 'utf8').trim();
    expect(/^[a-f0-9]{32}$/.test(key), 'indexnow-key.txt: not a 32-character key');
    expect(fs.existsSync(shipped) && fs.readFileSync(shipped, 'utf8').trim() === key, 'the build does not ship indexnow-key.txt at the root');
    expect(/KEY_FILE = 'indexnow-key.txt'/.test(fs.readFileSync(path.join(ROOT, 'tools', 'indexnow.js'), 'utf8')), 'tools/indexnow.js does not send indexnow-key.txt');
  }

  // The catalog, read the way the app's own files publish it.
  const vm = require('vm');
  const { transformWithOxc } = await import(pathToFileURL(path.join(ROOT, 'node_modules', 'vite', 'dist', 'node', 'index.js')).href);
  const win = {};
  for (const f of ['src/data/data.ts', 'src/data/guides.ts', 'src/data/media-data.ts']) {
    const { code } = await transformWithOxc(fs.readFileSync(path.join(ROOT, f), 'utf8'), f, { lang: 'ts' });
    vm.runInNewContext(code.replace(/^export \{\};?\s*$/m, ''), { window: win, console });
  }
  // The frozen Portuguese slugs (Findability 6), read as the data they are.
  const PT_SLUGS = JSON.parse(/= (\{[\s\S]*\});/.exec(fs.readFileSync(path.join(ROOT, 'src/share-card/pt-slugs.ts'), 'utf8'))[1]);
  // An announced title with no poster and no exact day has a page but no
  // card of its own: the page shares the app-wide card (scripts/og-previews.js).
  const AWAITING = new Set(win.TITLES.filter(t => !win.MEDIA.posters[t.id] && !/^\d{4}-\d{2}-\d{2}$/.test(t.release)).map(t => t.id));
  out.awaiting = [...AWAITING];
  const sets = {
    title: win.TITLES.map(t => [t.id, t.title]),
    char: Object.keys(win.CHARACTERS).map(id => [id, win.CHARACTERS[id].name]),
    guide: win.GUIDES.map(g => [g.id, g.name.en]),
  };
  // The works and characters outside the MCU (Notion "Outside the MCU, build
  // 4"): plain exports, imported as the build imports them.
  const OUT = await (async () => {
    const { code } = await transformWithOxc(fs.readFileSync(path.join(ROOT, 'src/data/outside-data.ts'), 'utf8'), 'outside-data.ts', { lang: 'ts' });
    const tmp = path.join(require('os').tmpdir(), 'rt-outside-data-' + process.pid + '.mjs');
    fs.writeFileSync(tmp, code);
    try { return await import(pathToFileURL(tmp).href); } finally { fs.unlinkSync(tmp); }
  })();
  const outsideSets = {
    title: OUT.OUTSIDE_WORKS.map(w => [w.id, w.name.en]),
    char: OUT.OUTSIDE_CHARACTERS.filter(c => c.same !== 'same').map(c => [c.id, c.name]),
    guide: [],
  };
  /** Every page of a kind: the catalog's, then the outside ones. */
  const allOf = (kind) => sets[kind].concat(outsideSets[kind]);
  const base = stripMeta(index);
  let checked = 0;
  for (const kind of Object.keys(sets)) {
    for (const [id, name] of sets[kind]) {
      const png = path.join(SITE, 'og', kind, id + '.jpg');
      const page = path.join(SITE, 'og', kind, id + '.html');
      const cardless = kind === 'title' && AWAITING.has(id);
      if (cardless ? fs.existsSync(png) || !fs.existsSync(page) : !fs.existsSync(png) || !fs.existsSync(page)) { errors.push(`${kind} ${id}: ${cardless ? 'a posterless title should have a page and no card of its own' : 'no preview image or page'}`); continue; }
      if (!cardless && String(jpgSize(png)) !== '1200,630') errors.push(`${kind} ${id}: image is ${jpgSize(png)}, not a 1200×630 JPEG`);
      const bytes = cardless ? 0 : fs.statSync(png).size;
      biggest = Math.max(biggest, bytes);
      if (bytes >= MAX_BYTES) errors.push(`${kind} ${id}: image is ${Math.round(bytes / 1024)} KB, over 300 KB`);
      const html = fs.readFileSync(page, 'utf8');
      const q = `${PUBLIC}/${SEGMENT[kind]}/${id}`;
      if (meta(html, 'og:url') !== q) errors.push(`${kind} ${id}: og:url ${meta(html, 'og:url')}`);
      if (meta(html, 'og:image') !== (cardless ? `${PUBLIC}/og/default.jpg` : `${PUBLIC}/og/${kind}/${id}.jpg`)) errors.push(`${kind} ${id}: og:image ${meta(html, 'og:image')}`);
      if (meta(html, 'og:image:type') !== 'image/jpeg') errors.push(`${kind} ${id}: og:image:type ${meta(html, 'og:image:type')}`);
      // A guide's is written by hand (src/share-card/search-titles.ts), and the
      // Raimi and Webb Peters are told apart by who plays them.
      if (kind !== 'guide' && !(meta(html, 'og:title') || '').includes(name.replace(/ \((Raimi|Webb)\)$/, '').replace(/&/g, '&amp;'))) errors.push(`${kind} ${id}: og:title "${meta(html, 'og:title')}" does not name ${name}`);
      if (!meta(html, 'og:description') || !meta(html, 'og:image:alt')) errors.push(`${kind} ${id}: empty description or alt`);
      errors.push(...tagErrors(html, `${kind} ${id}`, q));
      const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
      if (title !== meta(html, 'og:title')) errors.push(`${kind} ${id}: <title> "${title}" is not its og:title`);
      const text = pageText(html);
      const h1 = text && (text.match(/<h1>([^<]*)<\/h1>/) || [])[1];
      if (!h1 || !h1.includes(name.replace(/&/g, '&amp;').replace(/'/g, "'"))) errors.push(`${kind} ${id}: the page text's h1 "${h1}" does not name ${name}`);
      if (kind === 'guide') {
        const g = win.GUIDES.find(x => x.id === id);
        const links = [...(text || '').matchAll(/<li><a href="\/titles\/([a-z0-9-]+)">/g)].map(m => m[1]);
        if (links.join() !== g.stops.map(st => st.id).join()) errors.push(`guide ${id}: the page text lists ${links.join()}, not its stops in order`);
        const why = g.stops[0].why.en.replace(/&/g, '&amp;');
        if (!text.includes(why.slice(0, 30))) errors.push(`guide ${id}: the page text leaves out the stops' reasons`);
      }
      if (kind === 'title') {
        // Follow the thread: every title sharing a character, by identity.
        const t = win.TITLES.find(x => x.id === id);
        const prime = (c) => (win.CHARACTERS[c] && win.CHARACTERS[c].prime) || c;
        const mine = new Set(t.cast.map(prime));
        const want = win.TITLES.filter(o => o.id !== id && o.cast.some(c => mine.has(prime(c)))).length;
        const got = ((((text || '').split('<h2>Titles connected to ')[1] || '').split('<h2>')[0]).match(/<li>/g) || []).length;
        if (got !== want) errors.push(`title ${id}: the page text lists ${got} connected titles, not ${want}`);
        // Story eras (Notion "Story eras in the page text"): the Saga leads
        // the facts line, and the era and its years follow it.
        if (!/<\/h1><p>(The Infinity Saga|The Multiverse Saga|After Secret Wars) · Phase \d · /.test(text || '')) errors.push(`title ${id}: the facts line does not start with its Saga and Phase`);
        if (!/<p>Era: (After Secret Wars|[^<]+ · [^<]+)<\/p>/.test(text || '')) errors.push(`title ${id}: the page text has no "Era: <name> · <years>" line`);
      }
      {
        const g = jsonLd(html);
        const t = kind === 'title' && win.TITLES.find(x => x.id === id);
        const want = kind === 'title' ? (t.type === 'series' ? 'TVSeries' : 'Movie') + ',BreadcrumbList' : 'ItemList,BreadcrumbList';
        if (ldTypes(g) !== want) errors.push(`${kind} ${id}: structured data is [${ldTypes(g)}], not [${want}]`);
        else if (g[0].url !== q) errors.push(`${kind} ${id}: structured data url ${g[0].url}`);
        else if (kind === 'guide') {
          const ids = g[0].itemListElement.map(li => li.item.url.split('/').pop()).join();
          if (ids !== win.GUIDES.find(x => x.id === id).stops.map(st => st.id).join()) errors.push(`guide ${id}: structured data lists ${ids}, not its stops`);
        } else if (kind === 'title' && !g[0].actor.length && t.cast.length) errors.push(`title ${id}: structured data has no cast`);
        const noImage = filmsWithoutImage(g);
        if (noImage.length) errors.push(`${kind} ${id}: structured data lists ${noImage.length} title(s) with no image: ${noImage.slice(0, 3).join(', ')}`);
      }
      if (stripMeta(html) !== base) errors.push(`${kind} ${id}: the page differs from index.html beyond its preview tags, title and text`);
      checked++;
    }
  }
  out.pagesChecked = checked;

  // ---- Outside the MCU (build 4) --------------------------------------------
  {
    const PT_SEG = { title: 'titulos', char: 'personagens' };
    const outChars = new Map(OUT.OUTSIDE_CHARACTERS.map(c => [c.id, c]));
    let pages = 0;
    for (const kind of ['title', 'char']) {
      for (const [id, name] of outsideSets[kind]) {
        const jpg = path.join(SITE, 'og', kind, id + '.jpg');
        const file = path.join(SITE, 'og', kind, id + '.html');
        const ptFile = path.join(SITE, 'og', 'pt', kind, PT_SLUGS[kind][id] + '.html');
        if (!PT_SLUGS[kind][id]) { errors.push(`outside ${kind} ${id}: no Portuguese slug`); continue; }
        if (!fs.existsSync(jpg) || !fs.existsSync(file) || !fs.existsSync(ptFile)) { errors.push(`outside ${kind} ${id}: no card, page or Portuguese page`); continue; }
        if (String(jpgSize(jpg)) !== '1200,630') errors.push(`outside ${kind} ${id}: image is ${jpgSize(jpg)}, not a 1200×630 JPEG`);
        const bytes = fs.statSync(jpg).size;
        biggest = Math.max(biggest, bytes);
        if (bytes >= MAX_BYTES) errors.push(`outside ${kind} ${id}: image is ${Math.round(bytes / 1024)} KB, over 300 KB`);
        for (const [lang, f] of [['en', file], ['pt-BR', ptFile]]) {
          const html = fs.readFileSync(f, 'utf8');
          const pt = lang === 'pt-BR';
          const url = pt ? `${PUBLIC}/pt/${PT_SEG[kind]}/${PT_SLUGS[kind][id]}` : `${PUBLIC}/${SEGMENT[kind]}/${id}`;
          const label = `outside ${kind} ${id} (${lang})`;
          errors.push(...tagErrors(html, label, url));
          if (meta(html, 'og:image') !== `${PUBLIC}/og/${kind}/${id}.jpg`) errors.push(`${label}: og:image ${meta(html, 'og:image')}`);
          if (pt && !/<html lang="pt-BR">/.test(html)) errors.push(`${label}: not marked Portuguese`);
          const text = pageText(html) || '';
          const h1 = (text.match(/<h1>([^<]*)<\/h1>/) || [])[1] || '';
          const want = kind === 'title' ? (pt ? OUT.OUTSIDE_WORKS.find(w => w.id === id).name['pt-BR'] : name) : name;
          // The page escapes &, < and " in names (James "Rhodey" Rhodes).
          const escd = want.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
          if (!h1.includes(escd)) errors.push(`${label}: the h1 "${h1}" does not name ${want}`);
          if (!(meta(html, 'og:title') || '').includes(escd)) errors.push(`${label}: og:title "${meta(html, 'og:title')}" does not name ${want}`);
          if (!text.includes(pt ? 'Fora do MCU' : 'Outside the MCU')) errors.push(`${label}: the page text never says it is outside the MCU`);
          const g = jsonLd(html);
          const w = kind === 'title' && OUT.OUTSIDE_WORKS.find(x => x.id === id);
          const types = kind === 'title' ? (w.kind === 'series' ? 'TVSeries' : 'Movie') + ',BreadcrumbList' : 'ItemList,BreadcrumbList';
          if (ldTypes(g) !== types) errors.push(`${label}: structured data is [${ldTypes(g)}], not [${types}]`);
          else if (g[0].url !== url) errors.push(`${label}: structured data url ${g[0].url}`);
          if (/Marvel Cinematic Universe"/.test(JSON.stringify(g))) errors.push(`${label}: its structured data claims the Marvel Cinematic Universe`);
          const noImage = filmsWithoutImage(g);
          if (noImage.length) errors.push(`${label}: structured data lists ${noImage.length} title(s) with no image`);
          // A page the second download holds asks for it early (test-later).
          const early = html.match(/<link rel="modulepreload" crossorigin href="\/assets\/later-[\w-]+\.js">/g) || [];
          if (early.length !== 1) errors.push(`${label}: asks early for the second download ${early.length} times, not once`);
          if (!pt && stripMeta(html).replace(early[0], '') !== base) errors.push(`${label}: the page differs from index.html beyond its preview tags, title and text`);
          if (pt) continue;
          // Links in: a work links its cast (the MCU's own people at their
          // catalog page) and the MCU titles it meets, each behind a label.
          if (kind === 'title') {
            for (const c of w.cast.map(x => outChars.get(x))) {
              const href = `/characters/${c.id}`;
              if (c.same === 'same' ? !fs.existsSync(path.join(SITE, 'og', 'char', c.id + '.html')) : false) continue;
              if (!text.includes(`<a href="${href}">`)) errors.push(`${label}: does not link its cast member ${c.id}`);
            }
            for (const m of w.meets) {
              if (!text.includes(`<a href="/titles/${m.title}">`)) errors.push(`${label}: does not link the MCU title it meets, ${m.title}`);
            }
            const meetsAt = text.indexOf('<h2>Where it meets the MCU</h2>');
            if (w.meets.length && (meetsAt < 0 || !/^<h2>Where it meets the MCU<\/h2><ul><li>Spoilers for /.test(text.slice(meetsAt)))) errors.push(`${label}: where it meets the MCU is missing or not labeled as spoilers`);
            if (!w.meets.length && meetsAt >= 0) errors.push(`${label}: says where it meets the MCU, but meets nothing`);
          } else {
            const c = outChars.get(id);
            for (const wid of c.works) if (!text.includes(`<a href="/titles/${wid}">`)) errors.push(`${label}: does not link its work ${wid}`);
          }
        }
        pages++;
      }
    }
    // The Complete Guide's page (the explainer that lists every work) links
    // every work; the other explainers link the ones they list.
    const unlinkedBy = [...explainerPagesSrc().matchAll(/^\s*id: '([a-z0-9-]+)',/gm)].map(m => m[1])
      .filter(id => fs.existsSync(path.join(SITE, 'og', 'guide', id + '.html')))
      .map(id => pageText(fs.readFileSync(path.join(SITE, 'og', 'guide', id + '.html'), 'utf8')) || '')
      .map(t => OUT.OUTSIDE_WORKS.filter(w => !t.includes(`<a href="/titles/${w.id}">`)));
    const unlinked = unlinkedBy.sort((a, b) => a.length - b.length)[0] || OUT.OUTSIDE_WORKS;
    expect(!unlinked.length, `no explainer page (the Complete Guide's) links every work outside the MCU; the closest misses ${unlinked.length}: ${unlinked.slice(0, 3).map(w => w.id).join(', ')}`);
    out.outsidePages = { pages, perLanguage: pages, works: outsideSets.title.length, characters: outsideSets.char.length };
  }
  // A character's page names them in its appearances heading and lists who
  // they share the most titles with (Loki: Thor first).
  {
    const loki = pageText(fs.readFileSync(path.join(SITE, 'og', 'char', 'loki.html'), 'utf8')) || '';
    expect(loki.includes('<h2>Loki in the MCU: every appearance, in release order</h2>'), 'char loki: no "Loki in the MCU" heading');
    const co = (loki.split('<h2>Shares the most titles with</h2>')[1] || '').match(/<li><a href="\/characters\/([a-z0-9-]+)">/);
    expect(co && co[1] === 'thor', 'char loki: Thor is not first among who Loki shares the most titles with: ' + (co && co[1]));
  }

  // Story eras (Notion "Story eras in the page text"): the turning points on
  // the pages of the titles they sit on, with the titles on each side, in
  // English and Portuguese; the Titles index by Saga and by era.
  {
    const read = (rel) => pageText(fs.readFileSync(path.join(SITE, 'og', rel), 'utf8')) || '';
    const end = read('title/endgame.html');
    expect(end.includes('<p>Era: The Blip · 2018–2023</p>'), 'title endgame: no "Era: The Blip · 2018–2023" line');
    expect(end.includes('</h1><p>The Infinity Saga · Phase 3 · '), 'title endgame: the facts line does not start "The Infinity Saga · Phase 3"');
    expect(end.includes('<h2>The Snap · 2018</h2><p>Thanos uses the six Infinity Stones'), 'title endgame: no The Snap heading with its sentence');
    expect(end.includes('<p>The last title in Divided: <a href="/titles/infinity-war">'), 'title endgame: The Snap does not link Infinity War as the last title in Divided');
    expect(end.includes('<h2>The return · 2023</h2>') && end.includes('<p>The first title in After Endgame: <a href="/titles/wandavision">'), 'title endgame: The return does not link WandaVision as the first title in After Endgame');
    const iw = read('title/infinity-war.html');
    expect(iw.includes('<p>Era: Divided · 2016–2018</p>') && iw.includes('<h2>The Snap · 2018</h2>') && iw.includes('<p>The first title in The Blip: <a href="/titles/endgame">'), 'title infinity-war: no era line, The Snap or its link to Endgame');
    const loki = read('title/loki-s1.html');
    const sentence = 'the Sacred Timeline branches without limit.';
    expect(loki.includes('<h2>The multiverse opens · 2024</h2>') && loki.split(sentence).length === 2, 'title loki-s1: The multiverse opens is missing, or its sentence is said more than once (the Nexus event says it)');
    const ironMan = read('title/iron-man.html');
    expect(ironMan.includes('<p>Era: First heroes · Before 2012</p>') && !/<h2>The (Snap|return)/.test(ironMan), 'title iron-man: not in First heroes, or carries a turning point it does not sit on');
    const ptEnd = read('pt/title/' + PT_SLUGS.title.endgame + '.html');
    expect(ptEnd.includes('<p>Era: O Blip · 2018–2023</p>') && ptEnd.includes('</h1><p>A Saga do Infinito · Fase 3 · ') && ptEnd.includes('<h2>O Estalo · 2018</h2>')
      && ptEnd.includes(`<p>O último título da era Divididos: <a href="/pt/titulos/${PT_SLUGS.title['infinity-war']}">`), 'pt title endgame: the era, Saga or O Estalo is missing or not in Portuguese');
    const idx = read('index/titles.html');
    const sagas = [...idx.matchAll(/<h2>([^<]+)<\/h2><p>(Phases? [^<]+)<\/p>/g)].map(m => m[1]);
    expect(sagas.join() === 'The Infinity Saga,The Multiverse Saga,After Secret Wars', 'index titles: the Saga headings are [' + sagas.join() + ']');
    // (The works outside the MCU follow under their own heading, by line.)
    const eras = [...idx.split('<h2>Outside the MCU</h2>')[0].matchAll(/<h3>([^<]+)<\/h3>/g)].map(m => m[1]);
    expect(eras.join() === 'First heroes,Assembled,Divided,The Blip,After Endgame,The Multiverse,After Secret Wars', 'index titles: the era headings are [' + eras.join() + ']');
    expect(idx.includes('<p>The Snap · 2018: Thanos uses') && idx.includes('<h3>The Blip</h3><p>2018–2023 · 1 title</p><ol><li><a href="/titles/endgame">'), 'index titles: The Snap or The Blip with Endgame is missing');
    const ptIdx = read('pt/index/titles.html');
    expect(ptIdx.includes('<h2>A Saga do Infinito</h2>') && ptIdx.includes('<h3>Depois de Ultimato</h3>') && ptIdx.includes('<p>O multiverso se abre · 2024: '), 'pt index titles: the Sagas, eras or turning points are not in Portuguese');
    out.eras = { endgame: (end.match(/<p>Era: [^<]+<\/p>/) || [])[0], eraHeadings: eras.length, sagaHeadings: sagas.length };
  }

  // ---- Titles, descriptions and characters' lists (Findability 23) ----------
  // Every page's own, in both languages: none repeated, none far too long for a
  // search result (a long name can pass 60 characters), no slot left unfilled; and a character's page lists the
  // titles that portrayal is in, not its main character's (Sylvie isn't in Thor).
  {
    const read = (rel) => fs.readFileSync(path.join(SITE, rel), 'utf8');
    const titleOf = (html) => unescapeHtml((/<title>([^<]*)<\/title>/.exec(html) || [])[1] || '');
    const htmlIn = (dir) => fs.readdirSync(path.join(SITE, dir)).filter(f => f.endsWith('.html')).map(f => dir + '/' + f);
    out.searchText = {};
    for (const [lang, home, root] of [['en', 'index.html', 'og'], ['pt-BR', 'og/pt/home.html', 'og/pt']]) {
      const files = [home, ...['title', 'char', 'guide', 'index'].flatMap(k => htmlIn(root + '/' + k))];
      const seen = { title: new Map(), description: new Map() };
      let long = 0;
      for (const f of files) {
        const html = read(f), title = titleOf(html), description = unescapeHtml(meta(html, 'description') || '');
        for (const [what, text, max] of [['title', title, 95], ['description', description, 175]]) {
          if (!text || text.length > max) errors.push(`${f}: its ${what} is ${text.length} characters: "${text}"`);
          if (/[{}|]|undefined|null/.test(text)) errors.push(`${f}: its ${what} has an unfilled slot: "${text}"`);
          if (seen[what].has(text)) errors.push(`${f}: same ${what} as ${seen[what].get(text)}: "${text}"`);
          seen[what].set(text, f);
        }
        if (title.length > 60) long++;
      }
      out.searchText[lang] = { pages: files.length, titlesOver60: long };
    }
    const SAY = {
      'og/title/infinity-war.html': 'Avengers: Infinity War (2018): when it’s set in the MCU',
      'og/title/what-if.html': 'What If…? (2021): where it fits in the MCU timeline',
      'og/title/secret-wars.html': 'Avengers: Secret Wars (2027) release date and MCU timeline',
      'og/title/doomsday.html': 'Avengers: Doomsday (2026): where it fits in the MCU',
      // In the MCU since 2026-12-28; Runaways is still outside it.
      'og/title/agent-carter.html': 'Agent Carter (2015): when it’s set in the MCU timeline',
      'og/title/runaways.html': 'Runaways (2017): is it part of the MCU? · Red Thread',
      'og/char/hill.html': 'Maria Hill (Cobie Smulders): every MCU appearance in order',
      'og/char/peter-raimi.html': 'Peter Parker (Tobey Maguire) in the MCU · Red Thread',
      'og/char/laura-keen.html': 'Laura (Dafne Keen) in Logan (2017) · Red Thread',
      'og/guide/every-loki.html': 'Every Loki in the MCU: all 11, explained · Red Thread',
      'og/pt/home.html': 'Red Thread: o mapa interativo dos filmes e séries da Marvel',
      'og/pt/index/characters.html': 'Personagens do MCU: quem interpreta e onde aparecem',
    };
    for (const [f, want] of Object.entries(SAY)) expect(titleOf(read(f)) === want, `${f}: its title is "${titleOf(read(f))}", not "${want}"`);
    // First watch: neither says what Doomsday is about, nor where these five turn up.
    expect(/with nothing about the story\.$/.test(meta(read('og/title/doomsday.html'), 'description')), 'doomsday: its description is not the quiet one');
    for (const id of ['peter-raimi', 'peter-webb', 'white-vision', 'he-who-remains', 'victor-timely']) {
      const d = meta(read(`og/char/${id}.html`), 'description');
      expect(/in the MCU: see where they appear/.test(d), `char ${id}: its description names a title: "${d}"`);
    }
    const byDay = [...win.TITLES].sort((a, b) => (a.release < b.release ? -1 : a.release > b.release ? 1 : 0));
    for (const [id] of allOf('char')) {
      const f = `og/char/${id}.html`;
      if (!fs.existsSync(path.join(SITE, f))) continue;
      const own = byDay.filter(t => t.cast.includes(id)).map(t => t.id).join();
      if (!own) continue;
      const html = read(f);
      const list = ((pageText(html) || '').split('every appearance, in release order</h2>')[1] || '').split('</ol>')[0];
      const got = [...list.matchAll(/<a href="\/titles\/([a-z0-9-]+)">/g)].map(m => m[1]).join();
      if (got !== own) errors.push(`char ${id}: its page lists ${got}, not its own ${own}`);
      const ld = jsonLd(html)[0].itemListElement.map(li => li.item.url.split('/').pop()).join();
      if (ld !== own) errors.push(`char ${id}: its structured data lists ${ld}, not its own ${own}`);
    }
    // A number written by hand in a guide's title is the guide's own count.
    for (const g of win.GUIDES) {
      const n = (/(?:^|\D)(\d{1,2})(?!\d)/.exec(titleOf(read(`og/guide/${g.id}.html`))) || [])[1];
      const counts = [g.stops.length, g.stops.filter(s => s.weight === 'essential').length];
      if (n && !counts.includes(+n)) errors.push(`guide ${g.id}: its title says ${n}, the guide has ${counts.join(' stops, essential ')}: update src/share-card/search-titles.ts and search-descriptions.ts`);
    }
  }

  // ---- The index pages and the home page's text (Findability 4) -------------
  const INDEX_PAGES = { guides: ['guide', 'Marvel watch guides'], titles: ['title', 'Every Marvel film and series'], characters: ['char', 'Marvel characters'] };
  for (const [seg, [kind, name]] of Object.entries(INDEX_PAGES)) {
    const f = path.join(SITE, 'og', 'index', seg + '.html');
    if (!fs.existsSync(f)) { errors.push(`index ${seg}: no page`); continue; }
    const html = fs.readFileSync(f, 'utf8');
    const text = pageText(html) || '';
    errors.push(...tagErrors(html, `index ${seg}`, `${PUBLIC}/${seg}`));
    const wantTitle = { guides: 'Marvel watch guides: what to watch, and in what order', titles: `All ${win.TITLES.length} MCU films and series in release order · Red Thread`, characters: 'MCU characters: who plays them and where they appear' }[seg];
    expect((html.match(/<title>([^<]*)<\/title>/) || [])[1] === wantTitle && meta(html, 'og:title') === wantTitle, `index ${seg}: <title> or og:title is not "${wantTitle}"`);
    expect(meta(html, 'og:image') === PUBLIC + '/og/default.jpg', `index ${seg}: og:image is not the app-wide card`);
    expect(text.includes(`<h1>${name}</h1>`), `index ${seg}: h1 is not ${name}`);
    const linked = new Set([...text.matchAll(new RegExp(`<a href="/${seg}/([a-z0-9-]+)">`, 'g'))].map(m => m[1]));
    const pages = allOf(kind).map(([id]) => id).filter(id => fs.existsSync(path.join(SITE, 'og', kind, id + '.html')));
    // The Guides index also links Collections and the explainers, which have
    // pages under /guides too but aren't guides, and lists the explainers in its
    // structured data.
    const alsoLinked = seg === 'guides' ? ['collections', ...[...explainerPagesSrc().matchAll(/^\s*id: '([a-z0-9-]+)',/gm)].map(m => m[1])] : [];
    const want = pages.concat(alsoLinked);
    expect(pages.length && want.every(id => linked.has(id)) && linked.size === want.length, `index ${seg}: links ${linked.size} of ${want.length} pages`);
    expect(stripMeta(html) === base, `index ${seg}: the page differs from index.html beyond its preview tags, title and text`);
    const ld = jsonLd(html);
    expect(ldTypes(ld) === 'ItemList,BreadcrumbList' && ld[0].numberOfItems === pages.length + Math.max(0, alsoLinked.length - 1), `index ${seg}: structured data [${ldTypes(ld)}] with ${ld && ld[0].numberOfItems} items`);
    const noImage = filmsWithoutImage(ld);
    expect(!noImage.length, `index ${seg}: structured data lists ${noImage.length} title(s) with no image`);
    for (const other of Object.keys(INDEX_PAGES)) expect(text.includes(`<a href="/${other}">`), `index ${seg}: no link to /${other}`);
  }
  {
    const home = pageText(index) || '';
    for (const seg of Object.keys(INDEX_PAGES)) expect(home.includes(`<a href="/${seg}">`), `index.html: the home page's text has no link to /${seg}`);
    const ld = jsonLd(index);
    expect(ldTypes(ld) === 'WebSite,Organization,WebApplication', `index.html: structured data is [${ldTypes(ld)}]`);
    out.homeStructuredData = ldTypes(ld);
    const guideLinks = new Set([...home.matchAll(/<a href="\/guides\/([a-z0-9-]+)">/g)].map(m => m[1]));
    expect(win.GUIDES.every(g => guideLinks.has(g.id)), `index.html: the home page's text links ${guideLinks.size} of ${win.GUIDES.length} guides`);
  }
  out.biggestImageKB = Math.round(biggest / 1024);

  // Another cut, and an Earth seen only in it (Notion "Search: find Earths,
  // eras, turning points, Nexus events and Sagas"): Endgame's page says its
  // Encore cut, and Earth-1127 with the line Andre approved, in English and
  // Portuguese.
  {
    const read = (rel) => pageText(fs.readFileSync(path.join(SITE, 'og', rel), 'utf8')) || '';
    const end = read('title/endgame.html'), ptEnd = read('pt/title/' + PT_SLUGS.title.endgame + '.html');
    expect(/<p>Also available: Encore \(20\d\d\) · about \d+ minutes? of new scenes<\/p>/.test(end), 'title endgame: no "Also available: Encore" line');
    expect(end.includes('<h2>Earth-1127</h2><p>A new TVA scene in the Encore cut of Avengers: Endgame shows it on a screen beside Earth-10005'), 'title endgame: no Earth-1127 heading with its line');
    expect(ptEnd.includes('<h2>Terra-1127</h2><p>Uma nova cena da AVT na versão Encore'), 'pt title endgame: Earth-1127 is missing or not in Portuguese');
    expect(!read('title/infinity-war.html').includes('1127'), 'title infinity-war: Earth-1127 is on a page that does not show it');
    out.earth1127 = (end.match(/<p>Also available: [^<]+<\/p>/) || [])[0];
  }

  // ---- The guide layouts, 3 to 14 stops -------------------------------------
  // (Notion "Guide link preview: a layout for more than ten stops", 2026-11-23.)
  // link-cards.ts lays a guide out as short (up to 5), long (6 to 10) or longer
  // (11 to 14, the long climb in smaller steps). Every poster stays right of the
  // copy column (it ends at 592), inside the 1200×630 image, and climbs: each
  // stop up and to the right of the one before. A guide with more than ten stops
  // exists, so the build drew the longer layout for real above.
  {
    const { code } = await transformWithOxc(fs.readFileSync(path.join(ROOT, 'src/share-card/link-cards.ts'), 'utf8'), 'link-cards.ts', { lang: 'ts' });
    const tmpLC = path.join(require('os').tmpdir(), 'rt-link-cards-' + process.pid + '.mjs');
    fs.writeFileSync(tmpLC, code);
    const LC = await import(pathToFileURL(tmpLC).href);
    fs.unlinkSync(tmpLC);
    const colors = new Proxy({}, { get: (t, k) => (k === 'phases' ? ['#111111', '#222222', '#333333', '#444444', '#555555', '#666666'] : '#000000') });
    const art = { src: 'data:image/png;base64,', color: '#808080' };
    const layouts = {};
    for (let n = 3; n <= 14; n++) {
      for (const event of [false, true]) {
        const stops = n - 1; // the last stop (or the release) is the big poster
        const tree = LC.linkCard({ site: 'redthread.tv', copy: { kicker: 'k', heading: 'h', headingKind: 'line' },
          art: { layout: 'guide', stops: Array(stops).fill(art), last: art, chip: event ? 'Dec 18' : undefined, long: n > 5 } }, colors, { mark: '', word: '' });
        const boxes = [];
        (function walk(node) {
          if (!node || typeof node !== 'object') return;
          const s = node.props && node.props.style;
          if (s && s.position === 'absolute' && s.boxShadow && s.width) boxes.push({ x: s.left, y: s.top, w: s.width, h: s.height });
          [].concat((node.props && node.props.children) || []).forEach(walk);
        })(tree);
        const label = `${n} stops${event ? ', event' : ''}`;
        if (boxes.length !== n) { errors.push(`guide layout, ${label}: ${boxes.length} posters`); continue; }
        boxes.forEach((b, i) => {
          if (b.x < 600 || b.y < 0 || b.x + b.w > 1200 || b.y + b.h > 630) errors.push(`guide layout, ${label}: poster ${i + 1} at ${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.w)}×${Math.round(b.h)} leaves its area`);
          if (i > 0 && i < n - 1 && !(b.x > boxes[i - 1].x && b.y < boxes[i - 1].y)) errors.push(`guide layout, ${label}: poster ${i + 1} doesn't climb from ${i}`);
        });
        if (!event) layouts[n] = `${Math.round(boxes[0].w)}×${Math.round(boxes[0].h)} from ${Math.round(boxes[0].x)}`;
      }
    }
    out.guideLayouts = layouts;
    const most = Math.max(...win.GUIDES.map(g => g.stops.filter(s => s.weight === 'essential').length));
    out.mostGuideStops = most;
    expect(most > 10, `no guide has more than ten stops (most: ${most}), so the build never drew the longer layout`);
  }

  // ---- The old addresses (vercel.json) --------------------------------------
  // Vercel matches a `has` host value as a whole-string pattern; so does this.
  const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  const rules = vercel.redirects || [];
  const hostRule = rules.find(r => (r.has || []).some(h => h.type === 'host'));
  const hostRe = hostRule && new RegExp('^(?:' + hostRule.has.find(h => h.type === 'host').value + ')$');
  expect(hostRule && hostRule.source === '/:path*' && hostRule.destination === PUBLIC + '/:path*' && hostRule.permanent === true,
    'vercel.json: no permanent /:path* redirect from the old host to ' + PUBLIC);
  expect(hostRe && hostRe.test('mcu-connections.vercel.app'), 'vercel.json: mcu-connections.vercel.app is not redirected');
  for (const host of ['redthread.tv', 'www.redthread.tv', 'mcu-connections-git-version-40-afr-bfcd.vercel.app', 'red-thread-git-version-40-afr-bfcd.vercel.app', 'localhost']) {
    expect(hostRe && !hostRe.test(host), `vercel.json: ${host} would be redirected`);
  }
  const oldImage = rules.find(r => r.source === '/og-image.jpg');
  expect(oldImage && oldImage.destination === '/og/default.jpg' && !oldImage.has, 'vercel.json: /og-image.jpg does not go to the new card');
  // The PNG previews before V5's redesign: their addresses go to the JPEGs.
  const oldDefault = rules.find(r => r.source === '/og/default.png');
  expect(oldDefault && oldDefault.destination === '/og/default.jpg' && oldDefault.permanent === true, 'vercel.json: /og/default.png does not go to default.jpg');
  const oldPng = rules.find(r => r.source === '/og/:kind/:id.png');
  expect(oldPng && oldPng.destination === '/og/:kind/:id.jpg' && oldPng.permanent === true, 'vercel.json: /og/<kind>/<id>.png does not go to its .jpg');

  // ---- robots.txt and sitemap.xml (Findability 1) ---------------------------
  {
    const robots = fs.existsSync(path.join(SITE, 'robots.txt')) ? fs.readFileSync(path.join(SITE, 'robots.txt'), 'utf8') : '';
    expect(/^User-agent: \*\nAllow: \/$/m.test(robots), 'robots.txt: no "User-agent: *" group allowing /');
    expect(!/^Disallow:/m.test(robots), 'robots.txt disallows something');
    for (const ua of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Bingbot']) {
      expect(new RegExp('^User-agent: ' + ua + '$', 'm').test(robots), 'robots.txt does not name ' + ua);
    }
    expect(robots.includes(`Sitemap: ${PUBLIC}/sitemap.xml`), 'robots.txt has no Sitemap line');
    const sm = fs.existsSync(path.join(SITE, 'sitemap.xml')) ? fs.readFileSync(path.join(SITE, 'sitemap.xml'), 'utf8') : '';
    // Each entry names its twin in the other language (Findability 6).
    const locs = [...sm.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?((?:<xhtml:link [^>]*\/>)*)<\/url>/g)].map(m => ({ loc: m[1], lastmod: m[2] || null, alt: m[3] }));
    const want = [PUBLIC + '/', PUBLIC + '/guides', PUBLIC + '/titles', PUBLIC + '/characters', ...Object.keys(sets).flatMap(kind => allOf(kind)
      .filter(([id]) => fs.existsSync(path.join(SITE, 'og', kind, id + '.html')))
      .map(([id]) => `${PUBLIC}/${SEGMENT[kind]}/${id}`))];
    const PT_SEG = { title: 'titulos', guide: 'guias', char: 'personagens' };
    const wantPt = [PUBLIC + '/pt', PUBLIC + '/pt/guias', PUBLIC + '/pt/titulos', PUBLIC + '/pt/personagens', ...Object.keys(sets).flatMap(kind => allOf(kind)
      .filter(([id]) => fs.existsSync(path.join(SITE, 'og', kind, id + '.html')))
      .map(([id]) => `${PUBLIC}/pt/${PT_SEG[kind]}/${PT_SLUGS[kind][id]}`))];
    expect(sm.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'), 'sitemap.xml: not a sitemap with xhtml alternates');
    expect(wantPt.every(u => locs.some(l => l.loc === u)), `sitemap.xml leaves out ${wantPt.filter(u => !locs.some(l => l.loc === u)).length} Portuguese addresses`);
    expect(locs.every(l => (l.alt.match(/hreflang="(en|pt-BR|x-default)"/g) || []).length === 3), 'sitemap.xml: an entry without its three hreflang alternates');
    // The pages within Guides that aren't guides (Notion "A multiverse
    // explainer guide"): Collections and each explainer.
    // And the page that lists every explainer, at /explainers.
    const inGuides = ['collections', 'explainers', ...[...explainerPagesSrc().matchAll(/^\s*id: '([a-z0-9-]+)',/gm)].map(m => m[1])];
    want.push(...inGuides.map(id => id === 'explainers' ? `${PUBLIC}/explainers` : `${PUBLIC}/guides/${id}`));
    wantPt.push(...inGuides.map(id => id === 'explainers' ? `${PUBLIC}/pt/explicativos` : `${PUBLIC}/pt/guias/${PT_SLUGS.guide[id]}`));
    expect(inGuides.every(id => fs.existsSync(path.join(SITE, 'og', 'guide', id + '.html')) && fs.existsSync(path.join(SITE, 'og', 'pt', 'guide', PT_SLUGS.guide[id] + '.html'))), 'Collections or an explainer has no page of its own in the build');
    // Each explainer has a preview image of its own, in both languages
    // (Notion "Explainers: a link preview image for each one"); Collections
    // shares the app-wide card.
    for (const id of inGuides) {
      const own = id !== 'collections' && id !== 'explainers';
      const file = path.join(SITE, 'og', 'guide', id + '.jpg');
      const image = own ? `${PUBLIC}/og/guide/${id}.jpg` : PUBLIC + '/og/default.jpg';
      if (own) {
        expect(fs.existsSync(file) && String(jpgSize(file)) === '1200,630', `explainer ${id}: og/guide/${id}.jpg missing or not a 1200×630 JPEG`);
        expect(fs.existsSync(file) && fs.statSync(file).size < MAX_BYTES, `explainer ${id}: its preview image is 300 KB or more`);
      }
      const alts = [['og', 'guide', id + '.html'], ['og', 'pt', 'guide', PT_SLUGS.guide[id] + '.html']].map(parts => {
        const at = path.join(SITE, ...parts);
        const html = fs.existsSync(at) ? fs.readFileSync(at, 'utf8') : '';
        expect(meta(html, 'og:image') === image, `${parts.join('/')}: og:image is ${meta(html, 'og:image')}, expected ${image}`);
        return meta(html, 'og:image:alt');
      });
      if (own) expect(alts.every(Boolean) && alts[0] !== alts[1] && alts[0] !== meta(index, 'og:image:alt'), `explainer ${id}: its preview's alt text is missing, untranslated or the app-wide card's`);
    }
    // ...and the Guides index pages link each of them in plain HTML (Notion
    // "Findability: link the explainer and Collections from the Guides index
    // pages").
    for (const [file, href] of [['og/index/guides.html', id => id === 'explainers' ? '/explainers' : `/guides/${id}`], ['og/pt/index/guides.html', id => id === 'explainers' ? '/pt/explicativos' : `/pt/guias/${PT_SLUGS.guide[id]}`]]) {
      const html = fs.existsSync(path.join(SITE, file)) ? fs.readFileSync(path.join(SITE, file), 'utf8') : '';
      const text = (/<article id="mcu-page-text"[\s\S]*?<\/article>/.exec(html) || [''])[0];
      const missing = inGuides.filter(id => !text.includes(`href="${href(id)}"`));
      expect(!missing.length, `${file} does not link ${missing.join(', ')} in its page text`);
    }
    const smWant = [...want, ...wantPt];
    expect(locs.length === new Set(locs.map(l => l.loc)).size, 'sitemap.xml lists an address twice');
    expect(locs.length === smWant.length && smWant.every(u => locs.some(l => l.loc === u)), `sitemap.xml lists ${locs.length} addresses, expected ${smWant.length}`);
    expect(!locs.some(l => l.loc.includes('?')), 'sitemap.xml lists a query address');
    // Findability 17: every entry is dated by page-dates.json, which lists
    // exactly the sitemap's addresses, each with its fingerprint, and says
    // which of them are new or changed since production's list.
    const pdFile = path.join(SITE, 'page-dates.json');
    const pd = fs.existsSync(pdFile) ? JSON.parse(fs.readFileSync(pdFile, 'utf8')) : null;
    expect(pd && pd.pages && Array.isArray(pd.changed) && Array.isArray(pd.removed), 'the build wrote no page-dates.json with pages, changed and removed');
    if (pd && pd.pages) {
      const listed = Object.keys(pd.pages);
      expect(listed.length === locs.length && locs.every(l => pd.pages[l.loc]), `page-dates.json lists ${listed.length} addresses, the sitemap ${locs.length}`);
      expect(locs.every(l => /^\d{4}-\d{2}-\d{2}$/.test(l.lastmod || '') && pd.pages[l.loc] && pd.pages[l.loc].date === l.lastmod), 'sitemap.xml: an entry whose lastmod is missing or is not its page-dates.json date');
      expect(listed.every(u => /^[0-9a-f]{16}$/.test(pd.pages[u].hash)), 'page-dates.json: a page without a 16-digit fingerprint');
      expect(new Set(listed.map(u => pd.pages[u].hash)).size === listed.length, 'page-dates.json: two pages share a fingerprint');
      expect((pd.changed || []).every(u => pd.pages[u]), 'page-dates.json: changed names an address the sitemap does not list');
      expect((pd.removed || []).every(u => !pd.pages[u] && u.startsWith(PUBLIC + '/')), 'page-dates.json: removed names a listed or foreign address');
    }
    out.sitemap = { addresses: locs.length, withLastmod: locs.filter(l => l.lastmod).length, changed: pd && pd.changed.length, removed: pd && pd.removed.length, base: pd && pd.base };
    // page-dates.ts itself: dates carry over only for an unchanged
    // fingerprint, and the fingerprint ignores the bundle's file names.
    {
      const { code } = await transformWithOxc(fs.readFileSync(path.join(ROOT, 'src/share-card/page-dates.ts'), 'utf8'), 'page-dates.ts', { lang: 'ts' });
      const tmpPD = path.join(require('os').tmpdir(), 'rt-page-dates-' + process.pid + '.mjs');
      fs.writeFileSync(tmpPD, code);
      const PD = await import(pathToFileURL(tmpPD).href);
      fs.unlinkSync(tmpPD);
      const meta = { built: '2026-12-02T10:00:00.000Z', commit: 'b'.repeat(40) };
      const A = PUBLIC + '/guides/a', B = PUBLIC + '/guides/b', C = PUBLIC + '/guides/c', GONE = PUBLIC + '/guides/gone';
      const first = PD.datePages(new Map([[A, '1'], [B, '2']]), null, '2026-12-01', meta);
      expect(first.changed.join() === [A, B].join() && first.removed.length === 0 && first.base === null && first.pages[A].date === '2026-12-01', 'page-dates: with no live list, every page is new and dated today');
      const live = PD.readPageDates({ ...first, commit: 'a'.repeat(40), pages: { ...first.pages, [GONE]: { hash: '9', date: '2026-11-20' } } });
      const next = PD.datePages(new Map([[A, '1'], [B, '2b'], [C, '3']]), live, '2026-12-02', meta);
      expect(next.pages[A].date === '2026-12-01' && !next.changed.includes(A), 'page-dates: an unchanged page lost its date or counted as changed');
      expect(next.pages[B].date === '2026-12-02' && next.pages[C].date === '2026-12-02' && next.changed.join() === [B, C].join(), 'page-dates: a changed or new page is not dated today and listed as changed');
      expect(next.removed.join() === GONE && next.base && next.base.commit === 'a'.repeat(40), 'page-dates: a page the build no longer writes is not listed as removed');
      expect(PD.readPageDates({ pages: { [A]: { hash: 1 } } }) === null && PD.readPageDates('<html>') === null && PD.readPageDates(null) === null, 'page-dates: a malformed live list is taken as one');
      const head = (title, js) => `<html lang="en"><head><title>${title}</title><meta name="description" content="d"><link rel="canonical" href="${A}"><script type="module" src="/assets/${js}.js"></script></head>`;
      const fp = (h) => PD.pageFingerprint(h, '<article>t</article>', '<script type="application/ld+json">{}</script>', [A, A]);
      expect(fp(head('X', 'index-aaa')) === fp(head('X', 'index-bbb')), 'page-dates: a new bundle file name changes every fingerprint');
      expect(fp(head('X', 'index-aaa')) !== fp(head('Y', 'index-aaa')), 'page-dates: a new <title> does not change the fingerprint');
    }
    // tools/indexnow.js sends only what changed, by default (Findability 17).
    {
      const tool = fs.readFileSync(path.join(ROOT, 'tools', 'indexnow.js'), 'utf8');
      expect(/page-dates\.json/.test(tool) && /list\.changed/.test(tool) && /list\.removed/.test(tool) && /--all/.test(tool), 'tools/indexnow.js does not read page-dates.json changed and removed by default');
    }
    // llms.txt and llms-full.txt (Findability 7): the llmstxt.org shape, every
    // page at its own address, every guide's stops in order.
    const llms = fs.existsSync(path.join(SITE, 'llms.txt')) ? fs.readFileSync(path.join(SITE, 'llms.txt'), 'utf8') : '';
    const full = fs.existsSync(path.join(SITE, 'llms-full.txt')) ? fs.readFileSync(path.join(SITE, 'llms-full.txt'), 'utf8') : '';
    expect(/^# Red Thread\n\n> \S/.test(llms), 'llms.txt does not open with "# Red Thread" and a > summary');
    // One description of the site names each kind of page it has.
    for (const kind of ['guides', 'Explainers', 'character', 'outside the MCU']) expect(llms.split('## ')[0].includes(kind), `llms.txt’s introduction never mentions ${kind}`);
    const llmsLinks = [...llms.matchAll(/\]\((https:[^)]+)\)/g)].map(m => m[1]);
    const pageLinks = want.filter(u => u !== PUBLIC + '/');
    expect(pageLinks.every(u => llmsLinks.includes(u)), `llms.txt leaves out ${pageLinks.filter(u => !llmsLinks.includes(u)).length} page addresses`);
    expect(!llms.includes('?') || !/\]\([^)]*\?/.test(llms), 'llms.txt links a query address');
    expect(llmsLinks.includes(PUBLIC + '/llms-full.txt') && robots.includes(PUBLIC + '/llms.txt'), 'llms.txt does not link llms-full.txt, or robots.txt does not mention llms.txt');
    for (const g of win.GUIDES) {
      const at = full.indexOf(`## ${g.name.en}\n`);
      if (at < 0) { errors.push(`llms-full.txt has no section for guide ${g.id}`); continue; }
      const section = full.slice(at, (full.indexOf('\n## ', at + 3) + 1 || full.length + 1) - 1);
      const n = (section.match(/^\d+\. /gm) || []).length;
      if (n !== g.stops.length) errors.push(`llms-full.txt: guide ${g.id} lists ${n} stops, not ${g.stops.length}`);
    }
    // Each explainer's text is in llms-full.txt too (same ticket): its title,
    // its address and every chapter, as read from explainers-data.ts.
    const exSrc = explainerPagesSrc();
    for (const [, id, title, rest] of exSrc.matchAll(/^\s*id: '([a-z0-9-]+)',[\s\S]*?\btitle: \{ en: '([^']+)'([\s\S]*?)(?=^\s*id: '|$(?![\s\S]))/gm)) {
      const at = full.indexOf(`## ${title}\n\n${PUBLIC}/guides/${id}\n`);
      if (at < 0) { errors.push(`llms-full.txt has no section for explainer ${id}`); continue; }
      const section = full.slice(at, (full.indexOf('\n## ', at + 3) + 1 || full.length + 1) - 1);
      const chapters = [...rest.matchAll(/^ {6}title: \{ en: '([^']+)'/gm)].map(m => m[1]);
      const lost = chapters.filter(c => !section.includes(`: ${c}\n`));
      if (!chapters.length || lost.length) errors.push(`llms-full.txt: explainer ${id} lacks chapters ${lost.join(', ') || '(none found in the data)'}`);
      if (section.split(/\s+/).length < 500) errors.push(`llms-full.txt: explainer ${id} has only ${section.split(/\s+/).length} words`);
    }
    // Every work outside the MCU is in llms-full.txt at its address (build 4).
    const notInFull = OUT.OUTSIDE_WORKS.filter(w => !full.includes(`\n${PUBLIC}/titles/${w.id}\n`));
    expect(!notInFull.length, `llms-full.txt leaves out ${notInFull.length} works outside the MCU: ${notInFull.slice(0, 3).map(w => w.id).join(', ')}`);
    out.llms = { lines: llms.split('\n').length, links: llmsLinks.length, fullLines: full.split('\n').length };
    // Off production, noindex on everything (vercel.json; Vercel matches a
    // host value as a whole-string pattern, so does this).
    const noindex = (vercel.headers || []).find(h => (h.headers || []).some(x => x.key === 'X-Robots-Tag' && x.value === 'noindex'));
    const miss = noindex && (noindex.missing || []).find(m => m.type === 'host');
    const missRe = miss && new RegExp('^(?:' + miss.value + ')$');
    expect(noindex && noindex.source === '/:path*' && missRe, 'vercel.json: no X-Robots-Tag noindex rule for every path off production');
    expect(missRe && missRe.test('redthread.tv'), 'vercel.json: redthread.tv itself would be noindex');
    for (const host of ['red-thread-git-version-50-afr-bfcd.vercel.app', 'www.redthread.tv', 'localhost']) {
      expect(missRe && !missRe.test(host), `vercel.json: ${host} would be indexable`);
    }
  }

  // ---- The middleware, against the built files ------------------------------
  const { code: mw } = await transformWithOxc(fs.readFileSync(path.join(ROOT, 'middleware.ts'), 'utf8'), 'middleware.ts', { lang: 'ts' });
  const tmp = path.join(require('os').tmpdir(), 'mcu-middleware-' + process.pid + '.mjs');
  fs.writeFileSync(tmp, mw);
  const fetched = [];
  global.fetch = async (u) => {
    const p = new URL(u).pathname;
    fetched.push(p);
    const f = path.join(SITE, p);
    return f.startsWith(SITE) && fs.existsSync(f) ? new Response(fs.readFileSync(f), { status: 200 }) : new Response('', { status: 404 });
  };
  const middleware = (await import(pathToFileURL(tmp).href)).default;
  const config = (await import(pathToFileURL(tmp).href)).config;
  expect(config && JSON.stringify(config.matcher) === JSON.stringify(['/', '/explainers', '/titles', '/guides', '/characters', '/titles/:id', '/guides/:id', '/characters/:id', '/pt', '/pt/:segment', '/pt/:segment/:slug']),
    'middleware: matcher is not the home page, the Explainers page, the three indexes, the three page addresses and their Portuguese twins: ' + JSON.stringify(config && config.matcher));
  const run = async (p) => { const r = await middleware(new Request(PUBLIC + p)); return r ? { status: r.status, type: r.headers.get('content-type'), location: r.headers.get('location'), html: r.status === 308 ? '' : await r.text() } : null; };
  // A page's address gets its page.
  for (const [p, kind, id] of [['/titles/x-men-2000', 'title', 'x-men-2000'], ['/characters/charles-xavier-stewart', 'char', 'charles-xavier-stewart'], ['/titles/iron-man', 'title', 'iron-man'], ['/characters/peggy', 'char', 'peggy'], ['/guides/before-doomsday', 'guide', 'before-doomsday'], ['/guides/before-doomsday?view=list', 'guide', 'before-doomsday'], ['/titles/endgame/', 'title', 'endgame']]) {
    const r = await run(p);
    expect(r && r.status === 200 && /text\/html/.test(r.type) && meta(r.html, 'og:image') === `${PUBLIC}/og/${kind}/${id}.jpg` && pageText(r.html),
      `middleware ${p}: did not serve the ${kind} ${id} page`);
  }
  // The index addresses get their pages (Findability 4).
  for (const seg of ['guides', 'titles', 'characters', 'guides/']) {
    const r = await run('/' + seg);
    const name = seg.replace('/', '');
    expect(r && r.status === 200 && canonical(r.html) === `${PUBLIC}/${name}` && pageText(r.html), `middleware /${seg}: did not serve the ${name} index`);
  }
  // The page of all the Explainers.
  for (const p of ['/explainers', '/explainers/', '/explainers?utm_source=x']) {
    const r = await run(p);
    expect(r && r.status === 200 && canonical(r.html) === `${PUBLIC}/explainers` && pageText(r.html), `middleware ${p}: did not serve the Explainers page`);
  }
  // The Portuguese addresses (Findability 6): their own pages, in Portuguese,
  // each naming its English twin; an unknown slug gets the Portuguese home
  // with a 404.
  for (const [p, canon, twin] of [['/pt', '/pt', '/'], ['/pt/explicativos', '/pt/explicativos', '/explainers'], ['/pt/guias', '/pt/guias', '/guides'], ['/pt/titulos/homem-de-ferro', '/pt/titulos/homem-de-ferro', '/titles/iron-man'], ['/pt/titulos/vingadores-doutor-destino/', '/pt/titulos/vingadores-doutor-destino', '/titles/doomsday'], ['/pt/personagens/peter-parker', '/pt/personagens/peter-parker', '/characters/peter'], ['/pt/titulos/x-men-o-filme', '/pt/titulos/x-men-o-filme', '/titles/x-men-2000']]) {
    const r = await run(p);
    expect(r && r.status === 200 && /<html lang="pt-BR">/.test(r.html) && canonical(r.html) === PUBLIC + canon && pageText(r.html)
      && r.html.includes(`hreflang="en" href="${PUBLIC}${twin}"`) && r.html.includes(`hreflang="pt-BR" href="${PUBLIC}${canon}"`),
      `middleware ${p}: did not serve the Portuguese page (lang, canonical ${canon}, hreflang to ${twin})`);
  }
  {
    const r = await run('/pt/titulos/no-such-title');
    expect(r && r.status === 404 && /<html lang="pt-BR">/.test(r.html), 'middleware: an unknown Portuguese slug does not get the Portuguese home with a 404');
    const en = await run('/titles/iron-man');
    expect(en && en.html.includes(`hreflang="pt-BR" href="${PUBLIC}/pt/titulos/homem-de-ferro"`), 'middleware: an English page does not name its Portuguese twin');
  }
  // Production pages are indexable; the same page on a preview deployment is not.
  {
    const prod = await middleware(new Request(PUBLIC + '/guides/before-doomsday'));
    const stage = await middleware(new Request('https://red-thread-git-version-50-afr-bfcd.vercel.app/guides/before-doomsday'));
    expect(prod && !prod.headers.get('x-robots-tag'), 'middleware: a production page says ' + (prod && prod.headers.get('x-robots-tag')));
    expect(stage && stage.headers.get('x-robots-tag') === 'noindex', 'middleware: a staging page is not noindex');
  }
  // An unknown or malformed id at a page's address: the home page, 404.
  for (const p of ['/titles/not-a-title', '/characters/Peggy', '/guides/before%20doomsday']) {
    const r = await run(p);
    expect(r && r.status === 404 && meta(r.html, 'og:url') === PUBLIC + '/', `middleware ${p}: answered ${r && r.status}, not the home page with a 404`);
  }
  // Every link shared before: a permanent redirect, the rest of the query kept.
  for (const [q, to] of [
    ['/?title=iron-man', '/titles/iron-man'],
    ['/?char=peggy', '/characters/peggy'],
    ['/?guide=before-doomsday', '/guides/before-doomsday'],
    ['/?guide=before-doomsday&view=list', '/guides/before-doomsday?view=list'],
    ['/?title=endgame&guide=before-doomsday', '/titles/endgame?guide=before-doomsday'],
    ['/?title=iron-man&char=tony', '/titles/iron-man?char=tony'],
    ['/?sort=phase&title=endgame&phase=2,3', '/titles/endgame?sort=phase&phase=2,3'],
    ['/?view=guides', '/guides'],
    ['/?view=list', '/titles'],
    ['/?view=list&phase=2,3&sort=phase', '/titles?phase=2,3&sort=phase'],
  ]) {
    const r = await run(q);
    expect(r && r.status === 308 && r.location === PUBLIC + to, `middleware ${q}: answered ${r && r.status} ${r && r.location}, not 308 to ${to}`);
  }
  // Renamed pages: the old address goes to the new one, which has a page.
  for (const [q, to] of [
    ['/guides/complete-guide', '/guides/every-marvel-film-and-series'],
    ['/guides/complete-guide/', '/guides/every-marvel-film-and-series'],
    ['/guides/complete-guide?utm_source=x', '/guides/every-marvel-film-and-series?utm_source=x'],
    ['/pt/guias/guia-completo', '/pt/guias/todos-os-filmes-e-series-da-marvel'],
    ['/guides/explainers', '/explainers'],
    ['/pt/guias/explicativos', '/pt/explicativos'],
  ]) {
    const r = await run(q);
    expect(r && r.status === 308 && r.location === PUBLIC + to, `middleware ${q}: answered ${r && r.status} ${r && r.location}, not 308 to ${to}`);
    const there = await run(to);
    expect(there && there.status === 200, `middleware ${q}: redirects to ${to}, which answers ${there && there.status}`);
  }
  for (const q of ['/', '/?sort=phase', '/?view=spatial', '/?title=not-a-title', '/?title=../index', '/?char=%3Cscript%3E', '/?guide=', '/about', '/og/title/iron-man.html']) {
    expect(await run(q) === null, `middleware ${q}: should pass through, but answered`);
  }
  for (const [from, to] of [['https://mcu-connections.vercel.app/', PUBLIC + '/'], ['https://mcu-connections.vercel.app/?title=iron-man&char=tony', PUBLIC + '/?title=iron-man&char=tony'], ['https://mcu-connections.vercel.app/guides/before-doomsday', PUBLIC + '/guides/before-doomsday']]) {
    const r = await middleware(new Request(from));
    expect(r && r.status === 308 && r.headers.get('location') === to, `middleware ${from}: answered ${r && r.status} ${r && r.headers.get('location')}, not 308 to ${to}`);
  }
  {
    // A preview deployment keeps its own address: redirected within itself, never to production.
    const r = await middleware(new Request('https://red-thread-git-version-50-afr-bfcd.vercel.app/?title=iron-man'));
    expect(r && r.status === 308 && r.headers.get('location') === 'https://red-thread-git-version-50-afr-bfcd.vercel.app/titles/iron-man', 'middleware: a preview address is not redirected within itself');
  }
  // The middleware's table and the app's (src/share-card/addresses.ts) agree.
  {
    // addresses.ts imports the frozen Portuguese slugs (Findability 6): both
    // compiled side by side.
    const dirA = fs.mkdtempSync(path.join(require('os').tmpdir(), 'rt-addresses-'));
    const { code: slugs } = await transformWithOxc(fs.readFileSync(path.join(ROOT, 'src/share-card/pt-slugs.ts'), 'utf8'), 'pt-slugs.ts', { lang: 'ts' });
    fs.writeFileSync(path.join(dirA, 'pt-slugs.mjs'), slugs);
    const { code } = await transformWithOxc(fs.readFileSync(path.join(ROOT, 'src/share-card/addresses.ts'), 'utf8'), 'addresses.ts', { lang: 'ts' });
    fs.writeFileSync(path.join(dirA, 'addresses.mjs'), code.replace(/from ['"]\.\/pt-slugs['"]/, "from './pt-slugs.mjs'"));
    const A = await import(pathToFileURL(path.join(dirA, 'addresses.mjs')).href);
    fs.rmSync(dirA, { recursive: true, force: true });
    // Portuguese: every address it writes is a page the build wrote, and reads back.
    for (const q of ['?title=endgame&guide=before-doomsday&view=list', '?char=peggy&sort=phase', '?guide=before-doomsday', '?guide=explainers', '?view=guides', '']) {
      const a = A.addressFor(new URLSearchParams(q), 'pt-BR');
      const r = await run(a.pathname);
      expect(r && r.status === 200 && /<html lang="pt-BR">/.test(r.html), `addresses.ts writes ${a.pathname} for ${q || 'home'} in Portuguese, which the middleware doesn't serve`);
      const back = A.stateParams(a.pathname, a.search.toString());
      expect([...new URLSearchParams(q)].every(([k, v]) => back.get(k) === v), `addresses.ts: Portuguese ${q} does not read back from ${a.pathname}`);
    }
    for (const q of ['?title=endgame&guide=before-doomsday&view=list', '?char=peggy&sort=phase', '?guide=before-doomsday', '?title=iron-man&char=tony', '?view=guides', '?view=list&sort=phase']) {
      const r = await run('/' + q);
      const a = A.addressFor(new URLSearchParams(q));
      const want = PUBLIC + a.pathname + (a.search.toString() ? '?' + a.search.toString() : '');
      expect(r && r.location === want, `addresses.ts and middleware.ts disagree on ${q}: ${r && r.location} vs ${want}`);
      const back = A.stateParams(a.pathname, a.search.toString());
      expect([...new URLSearchParams(q)].every(([k, v]) => back.get(k) === v), `addresses.ts: ${q} does not read back from ${want}`);
    }
  }
  out.middlewareFetches = fetched.length;
  fs.unlinkSync(tmp);

  // ---- The app boots from a preview page ---------------------------------
  const browser = await chromium.launch();
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(NOWELCOME);
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    const preview = fs.readFileSync(path.join(SITE, 'og', 'title', 'iron-man.html'));
    await page.route('**/*', (r) => {
      const u = r.request().url();
      if (!u.startsWith('http://127.0.0.1')) return r.abort();
      if (new URL(u).pathname === '/titles/iron-man') return r.fulfill({ status: 200, contentType: 'text/html', body: preview });
      return r.continue();
    });
    await page.goto(URL_BASE + 'titles/iron-man');
    await require('./ready').appReady(page, 300);
    expect((await page.locator('#drawer-title').textContent()).trim() === 'Iron Man', 'page address: the app did not open Iron Man');
    const after = await page.evaluate(() => ({ path: location.pathname, text: !!document.getElementById('mcu-page-text'), title: document.title }));
    out.bootedAt = after;
    expect(after.path === '/titles/iron-man', 'page address: the app moved off /titles/iron-man to ' + after.path);
    expect(!after.text, 'page address: the readable text is still in the page after the app started');
    // The tab title follows what is open (Findability 2): the page's own
    // title on arrival (Findability 23: when it's set), the home page's once
    // the details close.
    expect(after.title === 'Iron Man (2008): when it’s set in the MCU timeline', 'tab title on /titles/iron-man: ' + after.title);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(700);
    const closed = await page.evaluate(() => ({ path: location.pathname, title: document.title }));
    out.afterClose = closed;
    expect(closed.path === '/' && closed.title === 'Red Thread: an interactive map of Marvel films and series', 'after closing the details: ' + JSON.stringify(closed));
    await ctx.close();
  }
  {
    // /guides boots on the Guides tab and keeps its address (Findability 4).
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(NOWELCOME);
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    const guides = fs.readFileSync(path.join(SITE, 'og', 'index', 'guides.html'));
    await page.route('**/*', (r) => {
      const u = r.request().url();
      if (!u.startsWith('http://127.0.0.1')) return r.abort();
      if (new URL(u).pathname === '/guides') return r.fulfill({ status: 200, contentType: 'text/html', body: guides });
      return r.continue();
    });
    await page.goto(URL_BASE + 'guides');
    await require('./ready').appReady(page, 300);
    await page.waitForTimeout(500);
    const g = await page.evaluate(() => ({ path: location.pathname + location.search, text: !!document.getElementById('mcu-page-text'), title: document.title,
      tab: (document.querySelector('.nav-tabs button.on') || {}).textContent || '' }));
    out.bootedAtGuides = g;
    expect(g.path === '/guides' && !g.text && g.title === 'Marvel watch guides: what to watch, and in what order' && /Guides/.test(g.tab), '/guides: ' + JSON.stringify(g));
    await ctx.close();
  }
  {
    // Findability 20: no page changes its address while the app starts, on
    // a phone (search engines crawl as one) or a desktop, in either language,
    // for a first-time visitor (nothing saved, as a crawler). Every
    // history.pushState and replaceState is recorded from the first script on;
    // one that names another path is what Google reported as "Page with
    // redirect" for the Portuguese pages, and one that only adds a query is
    // what it reported for the pages outside the MCU. A page about one thing
    // has to end with its own <title>, which search engines read after the scripts,
    // and its own name as its one main heading, as its page text has it
    // (Findability 23: Google's copy had "Red Thread" on every page).
    const PAGES = [
      ['/', 'index.html'], ['/pt', 'og/pt/home.html'],
      ['/guides', 'og/index/guides.html'], ['/pt/guias', 'og/pt/index/guides.html'],
      ['/titles', 'og/index/titles.html'], ['/pt/titulos', 'og/pt/index/titles.html'],
      ['/characters', 'og/index/characters.html'], ['/pt/personagens', 'og/pt/index/characters.html'],
      ['/titles/iron-man', 'og/title/iron-man.html'], ['/pt/titulos/' + PT_SLUGS.title['iron-man'], 'og/pt/title/' + PT_SLUGS.title['iron-man'] + '.html'],
      ['/characters/namor', 'og/char/namor.html'], ['/pt/personagens/' + PT_SLUGS.char.namor, 'og/pt/char/' + PT_SLUGS.char.namor + '.html'],
      ['/characters/sylvie', 'og/char/sylvie.html'], ['/pt/personagens/' + PT_SLUGS.char.sylvie, 'og/pt/char/' + PT_SLUGS.char.sylvie + '.html'],
      ['/guides/every-loki', 'og/guide/every-loki.html'], ['/guides/collections', 'og/guide/collections.html'],
      ['/titles/x2', 'og/title/x2.html'], ['/pt/titulos/' + PT_SLUGS.title.x2, 'og/pt/title/' + PT_SLUGS.title.x2 + '.html'],
      ['/characters/laura-keen', 'og/char/laura-keen.html'], ['/pt/personagens/' + PT_SLUGS.char['laura-keen'], 'og/pt/char/' + PT_SLUGS.char['laura-keen'] + '.html'],
      ['/guides/before-doomsday', 'og/guide/before-doomsday.html'], ['/pt/guias/' + PT_SLUGS.guide['before-doomsday'], 'og/pt/guide/' + PT_SLUGS.guide['before-doomsday'] + '.html'],
    ];
    const DEVICES = {
      phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
      desktop: { viewport: { width: 1440, height: 900 } },
    };
    const RECORD = `(() => {
      const log = window.__mcuAddressLog = [];
      for (const k of ['pushState', 'replaceState']) {
        const f = history[k].bind(history);
        history[k] = (st, t, u) => { if (u != null) { const to = new URL(u, location.href); log.push(k + ' ' + to.pathname + to.search); } return f(st, t, u); };
      }
    })();`;
    out.bootAddress = {};
    for (const [device, opts] of Object.entries(DEVICES)) {
      for (const [where, file] of PAGES) {
        expect(fs.existsSync(path.join(SITE, file)), `boot address: the build wrote no ${file} for ${where}`);
        const ctx = await browser.newContext({ ...opts, locale: where.startsWith('/pt') ? 'pt-BR' : 'en-US' });
        await ctx.addInitScript(RECORD);
        const page = await ctx.newPage();
        page.on('pageerror', e => errors.push(`pageerror (${device} ${where}): ${e.message}`));
        const body = fs.readFileSync(path.join(SITE, file));
        await page.route('**/*', (r) => {
          const u = r.request().url();
          if (!u.startsWith('http://127.0.0.1')) return r.abort();
          if (new URL(u).pathname === where) return r.fulfill({ status: 200, contentType: 'text/html', body });
          return r.continue();
        });
        await page.goto(URL_BASE + where.slice(1));
        await require('./ready').appReady(page, 300);
        await page.waitForTimeout(1200);
        const r = await page.evaluate(() => ({ at: location.pathname + location.search, title: document.title, writes: window.__mcuAddressLog || [],
          h1: [...document.querySelectorAll('h1')].filter(h => h.getClientRects().length).map(h => h.textContent.trim()),
          rows: [...document.querySelectorAll('.c-panel [data-title]')].map(b => b.dataset.title) }));
        const moved = r.writes.filter(w => w.split(' ')[1] !== where);
        out.bootAddress[device + ' ' + where] = moved.length ? moved : 'kept';
        expect(r.at === where && !moved.length, `boot address (${device}): ${where} ended on ${r.at} after ${JSON.stringify(r.writes)}`);
        const own = unescapeHtml((/<title>([^<]*)<\/title>/.exec(body.toString('utf8')) || [])[1] || '');
        expect(r.title === own, `boot title (${device}): ${where} ended as "${r.title}", its page says "${own}"`);
        // The app leaves a title's year and an actor's name out of the heading,
        // and calls the Guides index "Guides".
        const named = unescapeHtml((/<h1>([^<]*)<\/h1>/.exec(body.toString('utf8')) || [])[1] || '');
        const guidesIndex = where === '/guides' || where === '/pt/guias';
        expect(r.h1.length === 1 && (guidesIndex ? r.h1[0] !== 'Red Thread' : named.startsWith(r.h1[0])), `boot heading (${device}): ${where} has the main heading(s) ${JSON.stringify(r.h1)}, its page says "${named}"`);
        if (/sylvie/.test(where)) expect(r.rows.join() === 'loki-s1,loki-s2', `Character panel (${device}): ${where} lists ${r.rows.join()}, not Sylvie's own two titles`);
        await ctx.close();
      }
    }
  }
  await browser.close();

  console.log(JSON.stringify({ ...out, errors: errors.slice(0, 60), errorCount: errors.length }, null, 1));
  server.close();
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
