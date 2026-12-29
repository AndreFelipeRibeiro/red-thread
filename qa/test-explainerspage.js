// The Explainers page, /explainers and /pt/explicativos (Notion "Explainers:
// a landing page of their own"; Explorations "✅ 50 · Explainers page", Round
// 3, approved by Andre, 2026-12-29).
//   - Every Explainer once, newest first. Desktop: one large, then two side by
//     side, repeating, with none left alone in a row for any number of them;
//     phones: the newest with a taller picture, the others one under the
//     other, all with the same margins and rounded corners. Each with its picture loaded, its day, name and longer line.
//   - First watch, and no choice yet, say what stays closed, and Change opens
//     Settings at the choice; Rewatching drops the note. First watch reads the
//     lines written for it, and Avengers: Doomsday is never named.
//   - Ways in: "See all" on the Guides page's Explainers shelf, "See all"
//     beside More explainers, and searching for "explainers". Back returns to
//     the same place on the page, and the Guides link to the Guides page.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8293; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}, errors = [];
  const HOME = 'http://127.0.0.1:' + QA_PORT;
  const ready = require('./ready').appReady;
  const open = async (where, url, mode, extra) => {
    const r = await ctxPage(browser, { ...where, ...(extra || {}) }, "localStorage.setItem('mcu.welcome.v1','test');" + (mode ? "localStorage.setItem('mcu.spoilers.v1','" + mode + "');" : ''));
    await r.page.goto(HOME + url); await ready(r.page);
    return r;
  };
  const READ = async () => {
    const page = document.querySelector('.ex-all');
    if (!page) return null;
    const list = [...page.querySelectorAll('.ex-feature')];
    list.forEach(f => { f.querySelector('img').loading = 'eager'; });
    await Promise.all(list.map(f => f.querySelector('img').decode().catch(() => {})));
    // The top of an element's first capitals.
    const cap = (el) => {
      const cs = getComputedStyle(el), m = document.createElement('span'), c = document.createElement('canvas').getContext('2d');
      m.style.cssText = 'display:inline-block;width:0;height:0'; el.insertBefore(m, el.firstChild);
      const y = m.getBoundingClientRect().bottom; m.remove();
      c.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      return y - c.measureText('H').actualBoundingBoxAscent;
    };
    return {
      title: page.querySelector('h1').textContent, tab: document.title, path: location.pathname, lang: document.documentElement.lang,
      note: (page.querySelector('.ex-all-note') || {}).textContent || null,
      text: page.textContent,
      over: document.documentElement.scrollWidth > innerWidth || page.scrollWidth > page.clientWidth,
      want: window.MCU_EXPLAINERS.map(e => e.id),
      days: window.MCU_EXPLAINERS.map(e => e.published),
      items: list.map(f => {
        const r = f.getBoundingClientRect(), i = f.querySelector('img'), p = i.parentElement.getBoundingClientRect(), h = f.querySelector('h2');
        return { id: f.dataset.feature, size: f.dataset.size, top: Math.round(r.top), left: Math.round(p.left), width: Math.round(p.width), ratio: +(p.width / p.height).toFixed(2), pic: i.naturalWidth > 0, corner: getComputedStyle(i.parentElement).borderRadius,
          name: h.textContent, font: parseFloat(getComputedStyle(h).fontSize), root: parseFloat(getComputedStyle(document.documentElement).fontSize), lines: [...f.querySelectorAll('p')].map(x => x.textContent), caps: +(cap(f.querySelectorAll('p')[1]) - cap(h.querySelector('button'))).toFixed(1) };
      }),
    };
  };
  const read = async (page) => { await page.waitForSelector('.ex-all .ex-feature', { timeout: 10000 }).catch(() => {}); return page.evaluate(READ); };
  const jobs = [];

  // The rows for any number of Explainers.
  jobs.push(async () => {
    const { transformWithOxc } = await import('vite');
    const src = fs.readFileSync(path.join(S, '../src/app/explainers-page.tsx'), 'utf8');
    const fn = src.slice(src.indexOf('export function explainerRows'), src.indexOf('/** Library "Explainer feature"'));
    const { code } = await transformWithOxc(fn, 'rows.ts', { lang: 'ts' });
    const rows = new Function(code.replace('export function', 'return function').split('//# source')[0])();
    out.rows = {};
    for (let n = 1; n <= 14; n++) {
      const list = Array.from({ length: n }, (_, i) => i), r = rows(list), sizes = r.map(x => x.length).join('');
      out.rows[n] = sizes;
      if (r.flat().join() !== list.join()) errors.push(n + ' Explainers: the rows lose the order, ' + JSON.stringify(r));
      if (n > 1 && r[r.length - 1].length !== 2) errors.push(n + ' Explainers: the last one is alone in its row, ' + sizes);
      if (/11/.test(sizes)) errors.push(n + ' Explainers: two large ones in a row, ' + sizes);
    }
  });

  // What the page shows, by size, language and mode.
  const CASES = [
    ['desktop, First watch', DESKTOP, '/explainers', 'first'], ['desktop, no choice yet', DESKTOP, '/explainers', null],
    ['desktop, Rewatching', DESKTOP, '/explainers', 'rewatch', { colorScheme: 'dark' }], ['phone, First watch', MOBILE, '/explainers', 'first'],
    ['phone, Portuguese', MOBILE, '/pt/explicativos', 'first'], ['desktop, Portuguese, Rewatching', DESKTOP, '/pt/explicativos', 'rewatch'],
    ['a 320px phone', { ...MOBILE, viewport: { width: 320, height: 640 } }, '/pt/explicativos', 'first'], ['a small window', { viewport: { width: 1000, height: 700 } }, '/explainers', 'first'],
  ];
  CASES.forEach(([name, where, url, mode, extra]) => jobs.push(async () => {
    const { ctx, page, errors: e } = await open(where, url, mode, extra);
    const s = await read(page), bad = (m) => errors.push(name + ': ' + m);
    await ctx.close();
    e.forEach(bad);
    if (!s) return bad('no Explainers page');
    out[name] = s.items.map(x => x.id + ' ' + x.size + ' ' + x.width).join(', ');
    const pt = url.startsWith('/pt'), phone = !!where.isMobile;
    if (s.path !== url) bad('the address became ' + s.path);
    if (s.title !== (pt ? 'Explicativos' : 'Explainers')) bad('titled ' + s.title);
    if (!s.tab.startsWith(pt ? 'Explicativos da Marvel' : 'Marvel explainers')) bad('the browser tab says ' + s.tab);
    if (s.items.map(x => x.id).join() !== s.want.join()) bad('lists ' + s.items.map(x => x.id));
    if (s.days.join() !== [...s.days].sort().reverse().join()) bad('not newest first: ' + s.days);
    if (s.over) bad('overflows sideways');
    if (!!s.note === (mode === 'rewatch')) bad('the First watch note: ' + s.note);
    if (/doomsday|doutor destino/i.test(s.text)) bad('names Avengers: Doomsday');
    const loki = s.items.find(x => x.id === 'every-loki');
    if (loki && /Eleven|Onze|alligator|jacar/i.test(loki.lines[1]) !== (mode === 'rewatch')) bad('Every Loki reads "' + loki.lines[1] + '"');
    s.items.forEach((x, i) => {
      const large = x.size === 'large' || x.size === 'lead';
      if (!x.pic) bad(x.id + ': its picture is missing');
      if (x.lines.length !== 2 || x.lines[1].length < 60) bad(x.id + ': lines ' + JSON.stringify(x.lines));
      const px = (phone ? (large ? 2.75 : 2.125) : (large ? 3.5 : 2.75)) * x.root;
      if (Math.abs(x.font - px) > 0.6) bad(x.id + ': its name is ' + x.font + 'px, not ' + px);
      if (Math.abs(x.ratio - (x.size === 'large' ? 2.35 : x.size === 'lead' ? 1.33 : 1.78)) > 0.03) bad(x.id + ': its picture is ' + x.ratio + ' wide to tall');
      if (phone && (x.size === 'lead') !== (i === 0)) bad(x.id + ' is ' + x.size);
      if (x.corner !== '14px') bad(x.id + ': its picture has ' + x.corner + ' corners');
      if (phone && (x.left !== s.items[0].left || x.width !== s.items[0].width)) bad(x.id + ' is not as wide as the first: ' + x.left + ', ' + x.width);
      if (phone && i && x.top <= s.items[i - 1].top) bad(x.id + ' is not under the one before');
      if (x.size === 'large' && Math.abs(x.caps) > 1) bad(x.id + ': its line starts ' + x.caps + 'px off the top of its name');
      if (!phone && x.size === 'half') { const mate = s.items.filter(y => y.top === x.top); if (mate.length !== 2 || mate[0].left === mate[1].left) bad(x.id + ' has no one beside it'); }
    });
  }));

  // Ways in and out, on desktop.
  jobs.push(async () => {
    const { ctx, page, errors: e } = await open(DESKTOP, '/guides', 'first');
    const at = () => page.evaluate(() => location.pathname);
    await page.locator('.g-explainers-all').click(); await page.waitForSelector('.ex-all');
    if (await at() !== '/explainers') errors.push('See all on the Guides page went to ' + await at());
    if (await page.locator('.ex-all').evaluate(x => x.scrollTop) !== 0) errors.push('the page opens scrolled down');
    await page.locator('.ex-feature-open').last().click(); await page.waitForSelector('.ex-page');
    const last = await page.evaluate(() => window.MCU_EXPLAINERS[window.MCU_EXPLAINERS.length - 1].id);
    if (await at() !== '/guides/' + last) errors.push('the last one opened ' + await at());
    await page.goBack(); await page.waitForSelector('.ex-all'); await page.waitForTimeout(300);
    if (await page.locator('.ex-all').evaluate(x => x.scrollTop) < 300) errors.push('Back from an Explainer lost the place on the page');
    await page.locator('.ex-all-change').scrollIntoViewIfNeeded(); await page.locator('.ex-all-change').click();
    await page.waitForSelector('#settings-spoilers', { timeout: 4000 }).catch(() => errors.push('Change did not open Settings'));
    await page.locator('section[aria-labelledby="settings-spoilers"] [role="radio"]', { hasText: 'Rewatching' }).click({ timeout: 4000 }).catch(() => errors.push('no Rewatching in Settings'));
    await page.waitForFunction(() => !document.querySelector('.ex-all-note'), null, { timeout: 4000 }).catch(() => errors.push('the note stays after choosing Rewatching'));
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    await page.locator('.ex-back').click(); await page.waitForSelector('.g-explainers');
    if (await at() !== '/guides') errors.push('the Guides link went to ' + await at());
    await page.goto(HOME + '/guides/every-loki'); await ready(page);
    await page.locator('.ex-more-all').click(); await page.waitForSelector('.ex-all');
    if (await at() !== '/explainers') errors.push('See all beside More explainers went to ' + await at());
    e.forEach(x => errors.push('ways in: ' + x));
    await ctx.close();
  });
  // Search, and the Guides page's button on a phone.
  jobs.push(async () => {
    const { ctx, page, errors: e } = await open(DESKTOP, '/titles', 'first');
    await page.locator('.search-wrap input').first().click(); await page.keyboard.type('explainers');
    const row = page.locator('.ss-item[data-kind="explainer"]').first();
    await row.waitFor({ timeout: 6000 }).catch(() => {});
    out.search = await row.textContent().catch(() => null);
    if (!/Explainers\\s*See all$/.test((out.search || '').trim())) errors.push('searching "explainers" leads with ' + out.search);
    await row.click(); await page.waitForSelector('.ex-all', { timeout: 6000 }).catch(() => errors.push('the search row did not open the page'));
    if (await page.evaluate(() => location.pathname) !== '/explainers') errors.push('the search row went to ' + await page.evaluate(() => location.pathname));
    e.forEach(x => errors.push('search: ' + x));
    await ctx.close();
  });
  jobs.push(async () => {
    const { ctx, page, errors: e } = await open(MOBILE, '/pt/guias', 'first');
    await page.locator('.g-explainers-all').tap(); await page.waitForSelector('.ex-all');
    if (await page.evaluate(() => location.pathname) !== '/pt/explicativos') errors.push('phone: See all went to ' + await page.evaluate(() => location.pathname));
    await page.locator('.ex-all-change').tap();
    await page.waitForSelector('#settings-spoilers', { timeout: 4000 }).catch(() => errors.push('phone: Change did not open Settings'));
    e.forEach(x => errors.push('phone ways in: ' + x));
    await ctx.close();
  });

  const queue = jobs.slice();
  await Promise.all([0, 1, 2].map(async () => { while (queue.length) { const j = queue.shift(); await j().catch(err => errors.push('stopped: ' + String(err.message).split('\\n')[0])); } }));
  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})();
`);
