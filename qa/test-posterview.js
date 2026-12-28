// The Details panel's poster, larger (Notion "Details panel: press the poster
// to see it larger", 2026-12-28; src/app/poster-view.tsx):
// - Desktop, an MCU title and a work outside the MCU: the expand icon shows on
//   hover and on keyboard focus only; pressing the poster shows it at 2:3 in
//   the middle, whole on the screen, from a wider file, named after the title.
// - Escape, × and the scrim each close it and leave the panel open, with the
//   focus back on the poster; the next Escape closes the panel.
// - Phone: no icon, a tap opens it, and Back closes it but not the sheet.
//   Escape closes one layer, and closing it another way leaves no step behind.
// - A title with no poster file has nothing to press. Portuguese names.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8457;
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { appReady } = require('./ready');

const S = __dirname;
const SITE = (process.env.SITE ? path.join(S, process.env.SITE) : path.join(S, '..'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  let f = path.join(SITE, p);
  if (!f.startsWith(SITE)) { res.writeHead(404); return res.end(); }
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(SITE, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const BASE = `http://127.0.0.1:${QA_PORT}/`;
const DESK = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="780" height="1170"><rect width="780" height="1170" fill="#345"/></svg>';

const VIEW = '.poster-view:not(.m-leaving)';
const read = (page) => page.evaluate((VIEW) => {
  const v = document.querySelector(VIEW);
  const icon = document.querySelector('.td-poster-icon');
  const img = v && v.querySelector('.poster-view-img');
  const r = v && v.getBoundingClientRect();
  const x = v && v.querySelector('.about-x').getBoundingClientRect();
  return {
    view: !!v, panel: !!document.querySelector('.drawer.open .td-title, .m-sheet:not(.m-leaving) .td-title'),
    icon: icon ? Number(getComputedStyle(icon).opacity) : null,
    button: (document.querySelector('.td-poster-open') || { getAttribute: () => null }).getAttribute('aria-label'),
    focusBack: !!document.activeElement && document.activeElement.classList.contains('td-poster-open'),
    name: v && (document.getElementById(v.getAttribute('aria-labelledby')) || {}).textContent,
    ratio: r && r.width / r.height, middle: r && Math.abs(r.x + r.width / 2 - innerWidth / 2) < 2 && Math.abs(r.y + r.height / 2 - innerHeight / 2) < 2,
    whole: r && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && x.top >= 0 && x.right <= innerWidth && x.bottom <= r.top,
    width: r && r.width, file: img && (img.currentSrc.match(/\/w(\d+)\//) || [])[1],
  };
}, VIEW);

async function open(browser, opts, url, { lang = 'en', init = '' } = {}) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript("localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.signInNudge.v1','2');"
    + "localStorage.setItem('mcu.lang.v1'," + JSON.stringify(lang) + ");"
    + "localStorage.setItem('mcu.promoted.v1', JSON.stringify((window.GUIDES || []).map(g => g.id)));" + init);
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('ERR_FAILED')) errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.route('**/*', route => {
    const u = route.request().url();
    if (u.startsWith('http://127.0.0.1')) return route.continue();
    if (u.includes('image.tmdb.org')) return route.fulfill({ contentType: 'image/svg+xml', body: SVG });
    return route.abort();
  });
  await page.goto(BASE + url);
  await appReady(page);
  await page.waitForSelector('.td-thumb', { timeout: 15000 });
  await page.waitForTimeout(700);
  return { ctx, page, errors };
}
const shown = (page) => page.waitForSelector(`${VIEW} .poster-view-img[data-state="loaded"]`, { timeout: 8000 }).then(() => page.waitForTimeout(350));
const gone = (page) => page.waitForFunction((v) => !document.querySelector(v), VIEW, { timeout: 5000 }).then(() => page.waitForTimeout(150));

(async () => {
  await new Promise(r => server.listen(QA_PORT, '127.0.0.1', r));
  const browser = await chromium.launch();
  const errors = [];
  const out = {};
  const large = (where, r, name) => {
    if (!r.view) { errors.push(`${where}: the larger poster didn't open`); return; }
    if (Math.abs(r.ratio - 2 / 3) > 0.01) errors.push(`${where}: ratio ${r.ratio}`);
    if (!r.middle) errors.push(`${where}: not in the middle`);
    if (!r.whole) errors.push(`${where}: the poster or × runs off the screen, or they overlap`);
    if (r.width < 300) errors.push(`${where}: only ${r.width}px wide`);
    if (Number(r.file) < r.width) errors.push(`${where}: a ${r.file}px file for ${Math.round(r.width)}px`);
    if (r.name !== name) errors.push(`${where}: named "${r.name}"`);
  };
  const back = (where, r) => {
    if (r.view) errors.push(`${where}: still open`);
    if (!r.panel) errors.push(`${where}: the panel closed too`);
    if (!r.focusBack) errors.push(`${where}: the focus didn't return to the poster`);
  };
  const desktop = async (url, name) => {
    const { ctx, page, errors: e } = await open(browser, DESK, url);
    const rest = await read(page);
    if (rest.icon !== 0) errors.push(`${url}: the icon shows before hover (${rest.icon})`);
    if (rest.button !== 'See the poster larger') errors.push(`${url}: button "${rest.button}"`);
    await page.locator('.td-thumb').first().hover(); await page.waitForTimeout(350);
    if ((await read(page)).icon !== 1) errors.push(`${url}: no icon on hover`);
    await page.locator('.td-poster-open').click(); await shown(page);
    const r = await read(page); out[url] = r; large(url, r, name);
    await page.locator(`${VIEW} .about-x`).click(); await gone(page); back(`${url} ×`, await read(page));
    await page.mouse.move(400, 500); await page.waitForTimeout(300);
    // By keyboard: focus shows the icon, Enter opens, Escape takes one layer.
    await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab'); await page.waitForTimeout(300);
    const k = await read(page);
    if (!k.focusBack || k.icon !== 1) errors.push(`${url}: keyboard focus ${k.focusBack}, icon ${k.icon}`);
    await page.keyboard.press('Enter'); await shown(page);
    await page.keyboard.press('Escape'); await gone(page); back(`${url} Escape`, await read(page));
    await page.keyboard.press('Enter'); await shown(page);
    await page.mouse.click(20, 450); await gone(page); back(`${url} scrim`, await read(page));
    await page.keyboard.press('Escape'); await page.waitForTimeout(600);
    if ((await read(page)).panel) errors.push(`${url}: the next Escape didn't close the panel`);
    errors.push(...e.map(x => `${url} console: ${x}`));
    await ctx.close();
  };
  const phone = async () => {
    const { ctx, page, errors: e } = await open(browser, PHONE, 'titles/iron-man');
    if ((await read(page)).icon !== 0) errors.push('phone: the icon shows');
    await page.locator('.td-poster-open').tap(); await shown(page);
    const r = await read(page); out.phone = r; large('phone', r, 'Iron Man poster');
    if (r.icon !== 0) errors.push('phone: the icon shows after a tap');
    await page.goBack(); await gone(page); back('phone Back', await read(page));
    await page.locator('.td-poster-open').tap(); await shown(page);
    await page.keyboard.press('Escape'); await gone(page); back('phone Escape', await read(page));
    // No step left behind: one Back now closes the sheet.
    await page.waitForTimeout(300); await page.goBack(); await page.waitForTimeout(700);
    if ((await read(page)).panel) errors.push('phone: Back after closing it another way did not close the sheet');
    errors.push(...e.map(x => 'phone console: ' + x));
    await ctx.close();
  };
  const rest = async () => {
    const a = await open(browser, DESK, 'pt/titulos/homem-de-ferro', { lang: 'pt-BR' });
    await a.page.locator('.td-poster-open').click(); await shown(a.page);
    const r = await read(a.page);
    if (r.button !== 'Ver o pôster ampliado' || r.name !== 'Pôster de Homem de Ferro') errors.push(`pt: "${r.button}", "${r.name}"`);
    await a.ctx.close();
    const b = await open(browser, DESK, 'titles/iron-man', { init: "document.addEventListener('readystatechange',()=>{});Object.defineProperty(window,'MEDIA',{configurable:true,set(v){delete v.posters['iron-man'];Object.defineProperty(window,'MEDIA',{value:v,writable:true,configurable:true});}});" });
    const n = await b.page.evaluate(() => ({ mono: !!document.querySelector('.td-thumb .poster-mono'), button: !!document.querySelector('.td-poster-open') }));
    if (!n.mono || n.button) errors.push(`no poster file: ${JSON.stringify(n)}`);
    await b.ctx.close();
  };
  const run = (label, f) => f().catch(e => errors.push(`${label}: ${String(e.message || e).split('\n')[0]}`));
  await Promise.all([run('iron-man', () => desktop('titles/iron-man', 'Iron Man poster')), run('x2', () => desktop('titles/x2', 'X2 poster')), run('phone', phone), run('rest', rest)]);
  console.log(JSON.stringify({ out, errors }, null, 1));
  await browser.close(); server.close();
  if (errors.length) process.exitCode = 1;
})();
