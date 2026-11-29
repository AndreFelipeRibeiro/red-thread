// IndexNow (Notion "Findability 14"): tells Bing, and the other engines that
// share IndexNow submissions (Yandex, Seznam, Naver…), which addresses on
// redthread.tv to crawl, instead of waiting for them to find out.
//
//   node tools/indexnow.js                 only what this deploy changed
//   node tools/indexnow.js --all           every address in the live sitemap
//   node tools/indexnow.js /guides/x …     only these paths
//   node tools/indexnow.js --dry-run       print what would be sent, send nothing
//
// Run it after a merge to main has deployed (the ship-batch skill's
// production step), never for staging: it only ever names redthread.tv, and
// it first checks that production serves the key, so it can't submit before
// the deploy is live. The key in indexnow-key.txt is public by design: the
// file is served at https://redthread.tv/indexnow-key.txt and proves the
// submission comes from whoever controls the site.
//
// With no addresses named, it sends only the pages this deploy added,
// changed or removed (Notion "Findability 17"). The build compares every
// page with the deploy before it and publishes the result as
// https://redthread.tv/page-dates.json (src/share-card/page-dates.ts);
// this reads its `changed` and `removed` lists. IndexNow asks for exactly
// that: resending unchanged pages wastes the signal and can be deprioritized.
// When the list says production is not yet serving the commit `main` points
// at, it stops: wait for the deploy. --all is for a fresh start only (a new
// key, or a deploy whose run was skipped).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'redthread.tv';
const SITE = 'https://' + HOST;
const KEY_FILE = 'indexnow-key.txt';
const ENDPOINT = 'https://api.indexnow.org/indexnow';

const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const all = args.includes('--all');
const paths = args.filter((a) => !a.startsWith('--'));

const fail = (msg) => { console.error('indexnow: ' + msg); process.exit(1); };

/** The commit `main` points at here, or null outside a checkout. */
const mainCommit = () => {
  try { return execFileSync('git', ['rev-parse', 'main'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch { return null; }
};

(async () => {
  const key = fs.readFileSync(path.join(ROOT, KEY_FILE), 'utf8').trim();
  if (!/^[a-f0-9]{32}$/.test(key)) fail(KEY_FILE + ' does not hold a 32-character key');

  // Production must already serve the same key, or the engines reject it.
  const live = await fetch(`${SITE}/${KEY_FILE}`, { redirect: 'manual' });
  const liveKey = live.ok ? (await live.text()).trim() : '';
  if (liveKey !== key) fail(`${SITE}/${KEY_FILE} answers ${live.status}${liveKey ? ' with another key' : ''}: deploy first`);

  let urls;
  if (paths.length) {
    urls = paths.map((p) => {
      const u = new URL(p, SITE);
      if (u.host !== HOST) fail('not a redthread.tv address: ' + p);
      return u.toString();
    });
  } else if (all) {
    const sm = await fetch(`${SITE}/sitemap.xml`);
    if (!sm.ok) fail('sitemap.xml answers ' + sm.status);
    urls = [...(await sm.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    if (!urls.length) fail('sitemap.xml lists no addresses');
  } else {
    const res = await fetch(`${SITE}/page-dates.json`);
    if (!res.ok) fail(`page-dates.json answers ${res.status}: deploy first (or --all for every address)`);
    const list = await res.json();
    if (!list || !Array.isArray(list.changed) || !Array.isArray(list.removed)) fail('page-dates.json has no changed and removed lists');
    const want = mainCommit();
    if (want && list.commit && list.commit !== want) {
      fail(`production serves ${list.commit.slice(0, 7)}, and main is ${want.slice(0, 7)}: wait for the deploy`);
    }
    urls = [...list.changed, ...list.removed];
    const since = list.base ? `the deploy of ${list.base.commit ? list.base.commit.slice(0, 7) : list.base.built}` : 'nothing (the first list)';
    console.log(`indexnow: ${list.changed.length} new or changed and ${list.removed.length} removed since ${since}`);
    if (!urls.length) { console.log('indexnow: nothing changed, nothing sent'); return; }
  }
  if (urls.some((u) => new URL(u).host !== HOST)) fail('the list names another host');

  const body = { host: HOST, key, keyLocation: `${SITE}/${KEY_FILE}`, urlList: urls };
  if (dry) {
    console.log(JSON.stringify({ ...body, urlList: [...urls.slice(0, 5), `… ${urls.length} in all`] }, null, 1));
    return;
  }
  const r = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
  });
  // 200 and 202 both mean accepted (202: the key is still being checked).
  if (r.status !== 200 && r.status !== 202) fail(`${ENDPOINT} answered ${r.status} ${await r.text()}`);
  console.log(`indexnow: ${urls.length} addresses accepted (${r.status})`);
})().catch((e) => fail(e.message));
