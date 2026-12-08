// Sort and its order are set aside while a guide is open (Notion "Guides: Sort
// and the order arrow are disabled while a guide is open, and keep their
// setting for when you leave", Andre, 2026-12-08: "Those settings don't affect
// the guide").
//   - Sort is laid out the same for every order: an open guide's stops sit in
//     guide order in the same places whatever Sort says, so the control
//     changes nothing there.
//   - With a guide open on the canvas, Sort (on phones, with its order arrow)
//     is dimmed like Filters (GuideOff): aria-disabled, described by the
//     hint, the hint as its tooltip; a click, Enter or Space opens nothing,
//     and the sort keys (R, M, P…) announce the hint instead of changing it.
//   - Closing the guide brings back the Sort and order you had, in the
//     address too, and Sort works again.
// Desktop (1440) and phones (390 × 844, 375 × 667), English and Portuguese.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8437;
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { appReady } = require('./ready');

const S = __dirname;
const SITE = process.env.SITE ? path.join(S, process.env.SITE) : path.join(S, '..', 'dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent((req.url || '/').split('?')[0]);
  if (p === '/') p = '/index.html';
  let f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(SITE, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const URL_BASE = 'http://127.0.0.1:' + QA_PORT + '/';
const SEED = (lang) => "try { localStorage.setItem('mcu.welcome.v1', 'test'); localStorage.setItem('mcu.signInNudge.v1', '2'); localStorage.setItem('mcu.lang.v1', " + JSON.stringify(lang) + "); } catch (e) {}";
const HINT = { en: 'Not used in a guide. Close the guide to use it.', pt: 'Não se aplica a um guia. Feche o guia para usar.' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const DESK = { name: 'desktop', opts: { viewport: { width: 1440, height: 900 } }, sort: '.tb-sort-control .sort-menu-trigger' };
const PHONES = [
  { name: '390 × 844', opts: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, sort: '.m-toolrow .sort-menu-trigger' },
  { name: '375 × 667', opts: { viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true }, sort: '.m-toolrow .sort-menu-trigger' },
];

(async () => {
  await new Promise((r) => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const errors = [];
  const out = {};

  for (const dev of [DESK, ...PHONES]) {
    for (const [lang, loc, base] of [['en', 'en', ''], ['pt', 'pt-BR', 'pt/']]) {
      const tag = `${dev.name} ${lang}: `;
      const ctx = await browser.newContext(dev.opts);
      await ctx.addInitScript(SEED(loc));
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(tag + 'page error: ' + e.message));
      const state = () => page.evaluate((sel) => {
        const t = document.querySelector(sel);
        const stops = [...document.querySelectorAll('.card')].filter((c) => c.querySelector('.card-gnum'))
          .map((c) => ({ id: c.dataset.id, x: Math.round(c.getBoundingClientRect().left) })).sort((a, b) => a.x - b.x);
        return {
          url: location.search, path: location.pathname,
          disabled: t ? t.getAttribute('aria-disabled') : 'missing', describedBy: t && t.getAttribute('aria-describedby'),
          title: t && t.getAttribute('title'), hint: (document.getElementById('guide-off-hint') || {}).textContent || null,
          opacity: t ? +getComputedStyle(t.closest('.sort-menu')).opacity : null,
          label: t && t.getAttribute('aria-label'), menu: !!document.querySelector('.sort-menu-pop'), stops,
        };
      }, dev.sort);

      // The same guide under two sorts: its stops sit in the same places.
      await page.goto(URL_BASE + base + '?view=spatial&guide=spider-man&sort=chrono&order=asc'); await appReady(page, 900); await wait(900);
      const a = await state();
      await page.goto(URL_BASE + base + '?view=spatial&guide=spider-man&sort=release&order=desc'); await appReady(page, 900); await wait(900);
      const g = out[dev.name + ' ' + lang] = await state();
      const ids = (s) => s.stops.map((c) => c.id + '@' + c.x).join(' ');
      if (!g.stops.length || ids(a) !== ids(g)) errors.push(tag + 'an open guide sits the same whatever Sort says: ' + JSON.stringify({ chrono: ids(a), release: ids(g) }));

      // Dimmed like Filters, for screen readers too.
      if (g.disabled !== 'true' || g.describedBy !== 'guide-off-hint' || g.title !== HINT[lang] || g.hint !== HINT[lang] || !(g.opacity < 0.5))
        errors.push(tag + 'with a guide open, Sort is dimmed like Filters, with its hint: ' + JSON.stringify(g));
      if (!/sort=release/.test(g.url) || !/order=desc/.test(g.url)) errors.push(tag + 'the address keeps the Sort and order during the guide: ' + g.url);

      // A click, Enter, Space and the sort keys change nothing.
      await page.locator(dev.sort).click({ force: true }); await wait(400);
      let s = await state();
      // (A menu that opened anyway is closed again, so the rest still runs.)
      const shut = async () => { if (await page.locator('.sort-menu-pop').count()) { await page.keyboard.press('Escape'); await wait(400); } };
      if (s.menu) { errors.push(tag + 'a click on the dimmed Sort opened its menu'); await shut(); }
      await page.locator(dev.sort).focus(); await page.keyboard.press('Enter'); await wait(300); await page.keyboard.press('Space'); await wait(300);
      s = await state();
      if (s.menu) { errors.push(tag + 'Enter or Space on the dimmed Sort opened its menu'); await shut(); }
      if (dev === DESK) {
        await page.evaluate(() => document.activeElement && document.activeElement.blur());
        for (const k of ['r', 'm', 'a']) { await page.keyboard.press(k); await wait(250); }
        s = await state();
        const said = await page.evaluate(() => [...document.querySelectorAll('[aria-live]')].map((e) => e.textContent).join(' | '));
        if (s.url !== g.url || s.label !== g.label) errors.push(tag + 'the sort keys leave the Sort and order alone during a guide: ' + JSON.stringify({ before: g.url, after: s.url, label: s.label }));
        if (!said.includes(HINT[lang])) errors.push(tag + 'a sort key during a guide says why it does nothing: ' + said);
      }
      if (s.url !== g.url) errors.push(tag + 'nothing changed the Sort or order during the guide: ' + JSON.stringify({ before: g.url, after: s.url }));

      // Closing the guide: Sort is on, with the Sort and order you had.
      await shut();
      await page.locator('.cb-close').first().click({ timeout: 8000 }).catch(() => errors.push(tag + 'the guide could not be closed from its close button'));
      await wait(1300);
      s = out[dev.name + ' ' + lang + ' closed'] = await state();
      if (/guides?\/|guias?\//.test(s.path)) errors.push(tag + 'the guide closed: ' + s.path);
      if (s.disabled === 'true' || s.describedBy || !(s.opacity > 0.9)) errors.push(tag + 'after the guide, Sort is on again: ' + JSON.stringify(s));
      if (!/sort=release/.test(s.url) || !/order=desc/.test(s.url) || s.label !== g.label) errors.push(tag + 'after the guide, the Sort and order you had are back, in the address too: ' + JSON.stringify({ during: [g.url, g.label], after: [s.url, s.label] }));
      await page.locator(dev.sort).click(); await wait(500);
      if (!(await page.locator('.sort-menu-pop').count())) errors.push(tag + 'after the guide, Sort opens its menu again');
      await ctx.close();
    }
  }

  await browser.close();
  server.close();
  console.log(JSON.stringify({ out, errors }, null, 1));
  process.exit(errors.length ? 1 : 0);
})();
