// Findability backstop (Notion "QA: every sitemap page is linked from a
// crawlable page and named in llms-full.txt"). The Multiverse explainer
// reached production with no link from /guides and nothing in llms-full.txt,
// and nothing caught it; the ship-batch "Major feature" step now asks for
// both, and this check fails when a page slips through anyway.
//
// It reads the built site (SITE, relative to qa/, default ../dist, as every
// check), serves it the way production does (middleware.ts, run here against
// the built files, behind a plain HTTP server), and fetches every address in
// sitemap.xml, English and Portuguese, with Googlebot's user agent and no
// JavaScript: what a crawler reads is the server-rendered HTML and nothing
// else. No browser, so it takes a few seconds.
//
//   1. Every sitemap address answers 200 with HTML whose canonical is itself.
//   2. Linked: at least one OTHER sitemap page's HTML carries a plain
//      <a href> to it (relative or absolute, query and #fragment ignored, a
//      trailing slash ignored). Only <a href> counts: hreflang <link>s,
//      JSON-LD, sitemap entries and links a script adds do not. Text inside
//      <script> and HTML comments is skipped. The English home page (/) is
//      reachable by itself; everything else, /pt included, needs a link.
//   3. Reachable: following those links from the English home page reaches
//      every sitemap address, so a group of pages that only link each other
//      fails too. A page allowed on KNOWN_GAPS as unreachable counts as a
//      starting point too, so one known island (the Portuguese site, today)
//      is one entry, not one per page.
//   4. Named in llms-full.txt, English pages only (the file is English). A
//      page is named when either
//        - its full English address (https://redthread.tv/…) appears in the
//          file as a whole address (not as the start of a longer path), or
//        - its <h1> (the page's name, as the page text writes it, "Thor
//          (2011)") opens a numbered line ("3. Thor (2011), film, 1h 55m…"),
//          which is how the file names a guide's titles.
//      A name anywhere else doesn't count: "Thor" in "Thor: Ragnarok" is not
//      the character page, and neither is the "## Thor" guide heading.
//      NOT_IN_LLMS_FULL lists the kinds of page the file leaves out by design
//      today; each of those must instead be linked at its own address from
//      llms.txt, so no page is missing from both files. A new kind of page
//      (a new explainer, a new index) is not on it and must be named.
//   5. KNOWN_GAPS: pages that miss test 2, 3 or 4 today, each with the test it
//      misses, allowed so the check passes while Andre decides the fix (see
//      the ticket's findings table). Anything else that misses fails, and an
//      entry that no longer misses fails too, so the list only shrinks.
//
// Prints JSON; `errors` is what run.js gates on.
const path = require('path');
const fs = require('fs');
const http = require('http');
const os = require('os');
const { pathToFileURL } = require('url');

const S = __dirname;
const ROOT = path.join(S, '..');
const SITE = process.env.SITE ? path.join(S, process.env.SITE) : path.join(ROOT, 'dist');
const PUBLIC = 'https://redthread.tv';
const PORT = +process.env.PORT || 8331;
const GOOGLEBOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';

// Kinds of page llms-full.txt leaves out by design (it is every guide's stops
// plus the explainers' text); llms.txt links each of them instead. Notion
// "QA: every sitemap page is linked from a crawlable page and named in
// llms-full.txt", findings table. A regex on the English path.
const NOT_IN_LLMS_FULL = [
  { re: /^\/characters\/[a-z0-9-]+$/, why: 'character pages: llms-full.txt has no character list; llms.txt has' },
  { re: /^\/(titles|characters)$/, why: 'the Titles and Characters indexes: llms.txt links them under Indexes' },
];

// Pages that miss a test today, allowed until Andre decides (same ticket,
// findings table). path → the tests it misses: 'linked', 'reachable', 'llms'.
const KNOWN_GAPS = {
  // No English page links to /pt with an <a href>; the Portuguese site is
  // found through the sitemap and the hreflang <link>s only.
  '/pt': ['reachable'],
  // llms-full.txt never gives the home page's or the Guides index's address.
  '/': ['llms'],
  '/guides': ['llms'],
  // scripts/og-previews.js leaves Collections out of llms-full.txt on purpose
  // (llms.txt links it under Indexes): a by-design entry, if Andre agrees.
  '/guides/collections': ['llms'],
  // Titles in no guide: llms-full.txt names a title only as a guide's stop
  // (or, since Outside the MCU build 4, as an MCU title an outside work
  // meets). She-Hulk passed that way until Netflix's Daredevil joined the MCU.
  '/titles/secret-invasion': ['llms'],
  '/titles/she-hulk': ['llms'],
  '/titles/wonder-man': ['llms'],
  '/titles/visionquest': ['llms'],
  '/titles/daredevil-born-again-s3': ['llms'],
  '/titles/secret-wars': ['llms'],
  '/titles/x-men': ['llms'],
  '/titles/ghost-rider': ['llms'],
  '/titles/black-panther-3': ['llms'],
  '/titles/jessica-jones': ['llms'],
  '/titles/jessica-jones-s2': ['llms'],
  '/titles/jessica-jones-s3': ['llms'],
  '/titles/luke-cage': ['llms'],
  '/titles/luke-cage-s2': ['llms'],
  '/titles/iron-fist': ['llms'],
  '/titles/iron-fist-s2': ['llms'],
  '/titles/one-shot-consultant': ['llms'],
  '/titles/one-shot-funny-thing': ['llms'],
  '/titles/one-shot-item-47': ['llms'],
  '/titles/one-shot-agent-carter': ['llms'],
  '/titles/one-shot-all-hail-the-king': ['llms'],
  '/titles/agents-of-shield': ['llms'],
  '/titles/agents-of-shield-s2': ['llms'],
  '/titles/agents-of-shield-s3': ['llms'],
  '/titles/agents-of-shield-s4': ['llms'],
  '/titles/agents-of-shield-s5': ['llms'],
  '/titles/agents-of-shield-s6': ['llms'],
  '/titles/agents-of-shield-s7': ['llms'],
  '/titles/agent-carter': ['llms'],
  '/titles/agent-carter-s2': ['llms'],
};

const errors = [];
const expect = (ok, msg) => { if (!ok) errors.push(msg); };
const out = {};

// ---- What a crawler reads ---------------------------------------------------
// Drop what a crawler without JavaScript never follows as a link.
const crawlable = (html) => html
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<script\b[\s\S]*?<\/script>/gi, '')
  .replace(/<template\b[\s\S]*?<\/template>/gi, '');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
// Every <a href> on a page, as a site path (no query, no fragment, no
// trailing slash), when it points at redthread.tv.
const linksOf = (html, base) => {
  const found = new Set();
  for (const m of crawlable(html).matchAll(/<a\b[^>]*?\shref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
    const raw = decode(m[1] ?? m[2] ?? m[3] ?? '').trim();
    if (!raw || /^(mailto:|tel:|javascript:|#)/i.test(raw)) continue;
    let u;
    try { u = new URL(raw, base); } catch (e) { continue; }
    if (u.origin !== PUBLIC) continue;
    found.add(norm(u.pathname));
  }
  return found;
};
const norm = (p) => { let d = p; try { d = decodeURI(p); } catch (e) { /* keep */ } return d.length > 1 ? d.replace(/\/+$/, '') : d; };
const canonicalOf = (html) => { const m = html.match(/<link rel="canonical" href="([^"]*)"/); return m ? m[1] : null; };
const h1Of = (html) => {
  const m = crawlable(html).match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  return m ? decode(m[1].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim() : null;
};
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

(async () => {
  const started = Date.now();
  const sitemap = fs.readFileSync(path.join(SITE, 'sitemap.xml'), 'utf8');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
  const paths = locs.map((l) => norm(new URL(l).pathname));
  expect(locs.length > 0 && locs.every((l) => l.startsWith(PUBLIC + '/')), 'sitemap.xml: no addresses, or one off ' + PUBLIC);
  expect(new Set(paths).size === paths.length, 'sitemap.xml: an address is listed twice');
  const isPt = (p) => p === '/pt' || p.startsWith('/pt/');
  out.sitemap = { addresses: locs.length, english: paths.filter((p) => !isPt(p)).length, portuguese: paths.filter(isPt).length };
  expect(out.sitemap.english > 0 && out.sitemap.portuguese > 0, 'sitemap.xml: lists no English or no Portuguese pages');

  // ---- Serve the site as production does: middleware.ts, then the files ----
  const { transformWithOxc } = await import(pathToFileURL(path.join(ROOT, 'node_modules', 'vite', 'dist', 'node', 'index.js')).href);
  const { code } = await transformWithOxc(fs.readFileSync(path.join(ROOT, 'middleware.ts'), 'utf8'), 'middleware.ts', { lang: 'ts' });
  const tmp = path.join(os.tmpdir(), 'rt-sitemaplinks-mw-' + process.pid + '.mjs');
  fs.writeFileSync(tmp, code);
  const fileAt = (p) => { const f = path.join(SITE, p); return f.startsWith(SITE) && fs.existsSync(f) && fs.statSync(f).isFile() ? f : null; };
  const realFetch = global.fetch;
  // The middleware reads the built files with fetch(); answer from SITE.
  global.fetch = async (u) => { const f = fileAt(new URL(u).pathname); return f ? new Response(fs.readFileSync(f), { status: 200 }) : new Response('', { status: 404 }); };
  const middleware = (await import(pathToFileURL(tmp).href)).default;
  fs.unlinkSync(tmp);
  // Not createServer(handler): qa/serve-site.js (loaded by run.js) rewrites
  // that handler to serve files by its own table, and this check wants the
  // middleware's answer.
  const server = http.createServer();
  server.on('request', async (req, res) => {
    try {
      const url = PUBLIC + req.url;
      const r = await middleware(new Request(url, { headers: { 'user-agent': req.headers['user-agent'] || '' } }));
      if (r) {
        const headers = Object.fromEntries(r.headers.entries());
        res.writeHead(r.status, headers);
        return res.end(r.status >= 300 && r.status < 400 ? '' : Buffer.from(await r.arrayBuffer()));
      }
      // Passed through: Vercel serves the file (/ is index.html).
      let p = new URL(url).pathname;
      if (p === '/') p = '/index.html';
      const f = fileAt(p);
      if (!f) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' });
      res.end(fs.readFileSync(f));
    } catch (e) {
      res.writeHead(500); res.end(String(e && e.message));
    }
  });
  await new Promise((ok) => server.listen(PORT, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${PORT}`;

  // ---- Fetch every sitemap address as Googlebot ---------------------------
  const pages = new Map(); // path → { html, links }
  const queue = [...paths];
  const worker = async () => {
    for (let p; (p = queue.shift()) !== undefined;) {
      const r = await realFetch(base + p, { headers: { 'user-agent': GOOGLEBOT }, redirect: 'manual' });
      const html = await r.text();
      const type = r.headers.get('content-type') || '';
      const canon = canonicalOf(html);
      const ok = r.status === 200 && type.startsWith('text/html');
      expect(ok, `${p}: the sitemap lists it, but Googlebot gets ${r.status} ${type}`);
      expect(!ok || (canon && norm(new URL(canon).pathname) === p), `${p}: its canonical is ${canon}, not itself`);
      pages.set(p, ok ? { html, links: linksOf(html, PUBLIC + p) } : { html: '', links: new Set() });
    }
  };
  await Promise.all(Array.from({ length: 16 }, worker));
  server.close();
  out.fetchMs = Date.now() - started;

  const misses = new Map(); // path → Set of tests missed
  const miss = (p, test, msg) => { if (!misses.has(p)) misses.set(p, new Map()); misses.get(p).set(test, msg); };

  // ---- 2. Linked from another sitemap page ----------------------------------
  const inbound = new Map(paths.map((p) => [p, []]));
  for (const [from, { links }] of pages) for (const to of links) if (to !== from && inbound.has(to)) inbound.get(to).push(from);
  for (const p of paths) {
    if (p === '/') continue;
    if (!inbound.get(p).length) miss(p, 'linked', `${p}: no other page links to it with a plain <a href> a crawler sees`);
  }
  out.linkedFrom = { fewest: Math.min(...paths.filter((p) => p !== '/').map((p) => inbound.get(p).length)) };

  // ---- 3. Reachable from the home page --------------------------------------
  const reach = (roots) => {
    const seen = new Set(roots);
    for (const todo = [...roots]; todo.length;) {
      const p = todo.shift();
      for (const to of (pages.get(p) || { links: [] }).links) if (pages.has(to) && !seen.has(to)) { seen.add(to); todo.push(to); }
    }
    return seen;
  };
  const fromHome = reach(['/']);
  // A page allowed as unreachable is a starting point of its own, so the
  // pages behind it (the Portuguese site behind /pt) aren't each reported.
  const allowedIslands = paths.filter((p) => !fromHome.has(p) && (KNOWN_GAPS[p] || []).includes('reachable'));
  const seen = reach(['/', ...allowedIslands]);
  for (const p of paths) {
    if (fromHome.has(p) || !inbound.get(p).length) continue;
    if (allowedIslands.includes(p) || !seen.has(p)) miss(p, 'reachable', `${p}: linked only from pages the home page's links never reach (${inbound.get(p).slice(0, 3).join(', ')})`);
  }
  out.reachableFromHome = fromHome.size;
  out.reachableWithKnownIslands = seen.size;

  // ---- 4. Named in llms-full.txt --------------------------------------------
  const full = fs.readFileSync(path.join(SITE, 'llms-full.txt'), 'utf8');
  const llms = fs.readFileSync(path.join(SITE, 'llms.txt'), 'utf8');
  const fullLines = full.split('\n');
  const hasAddress = (text, p) => new RegExp(esc(PUBLIC + (p === '/' ? '/' : p)) + (p === '/' ? '(?![a-z0-9-])' : '(?![a-z0-9/-])'), 'i').test(text);
  const named = (p) => {
    if (hasAddress(full, p)) return 'address';
    const h1 = h1Of(pages.get(p).html);
    if (!h1) return null;
    // A numbered line that opens with the name and goes on with a space,
    // comma or colon ("3. Thor (2011), film…" for the h1 "Thor (2011)").
    const lead = new RegExp('^\\d+\\. ' + esc(h1) + '(?:[ ,:]|$)');
    return fullLines.some((l) => lead.test(l)) ? 'name' : null;
  };
  const how = { address: 0, name: 0, byDesign: 0 };
  for (const p of paths) {
    if (isPt(p) || !pages.get(p).html) continue;
    const n = named(p);
    if (n) { how[n]++; continue; }
    const rule = NOT_IN_LLMS_FULL.find((r) => r.re.test(p));
    if (rule) {
      how.byDesign++;
      expect(hasAddress(llms, p), `${p}: not in llms-full.txt (${rule.why}), and llms.txt doesn't link it either`);
      continue;
    }
    miss(p, 'llms', `${p}: llms-full.txt names it neither by address nor by its name (${JSON.stringify(h1Of(pages.get(p).html))})`);
  }
  out.llmsFull = how;

  // ---- 5. The known gaps, and everything else -------------------------------
  for (const [p, tests] of misses) for (const [test, msg] of tests) {
    if ((KNOWN_GAPS[p] || []).includes(test)) continue;
    errors.push(msg);
  }
  for (const [p, tests] of Object.entries(KNOWN_GAPS)) {
    expect(paths.includes(p), `KNOWN_GAPS: ${p} is no longer in the sitemap; take it off the list`);
    for (const test of tests) expect(!paths.includes(p) || (misses.get(p) && misses.get(p).has(test)), `KNOWN_GAPS: ${p} now passes "${test}"; take it off the list`);
  }
  out.knownGaps = Object.keys(KNOWN_GAPS).length;
  out.ms = Date.now() - started;
  console.log(JSON.stringify({ ...out, errors: process.env.QA_ALL_ERRORS ? errors : errors.slice(0, 40), errorCount: errors.length }, null, 1));
  process.exit(errors.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
