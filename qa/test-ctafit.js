// A long title never overflows the welcome-back pop-up (first Notion "Guide
// promo: a long title must never overflow the Continue button", 2026-11-23:
// "Continue: Shang-Chi and the Legend of the Ten Rings" ran past both edges of
// the button on a phone). Since Explorations 43, A · v3 (2026-12-25) the button
// reads just "Continue"; the names are the heading and the "Next: …" line. At
// 320 and 390px phones and on desktop, in English and Portuguese:
// - the pop-up as offered (Before Doomsday, Shang-Chi next: its first three
//   stops seen) fits, its buttons whole;
// - then the heading and the Next line are given every title in the catalog,
//   and one unbreakable 60-letter word: nothing runs past the pop-up's padding
//   or under the ×, nothing is cut, and the actions stay below the text.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8248; // regress/quick give each check its own port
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
  const f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const URL = `http://127.0.0.1:${QA_PORT}/`;
const SIZES = {
  p320: { viewport: { width: 320, height: 700 }, hasTouch: true, isMobile: true },
  p390: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  desk: { viewport: { width: 1440, height: 900 } },
};

async function open(browser, opts, lang) {
  const ctx = await browser.newContext(opts);
  // The app offers no promotion to automated browsers; look like a person.
  await ctx.addInitScript("Object.defineProperty(navigator, 'webdriver', { get: () => false });"
    + "if (!sessionStorage.getItem('qa-seeded')) { sessionStorage.setItem('qa-seeded', '1');"
    + "localStorage.setItem('mcu.welcome.v1','test');localStorage.setItem('mcu.signInNudge.v1','2');"
    + "localStorage.setItem('mcu.lang.v1'," + JSON.stringify(lang) + ");"
    + "localStorage.setItem('mcu.collection.v1', JSON.stringify({ version: 1, states: { 'infinity-war': 'seen', endgame: 'seen', 'loki-s1': 'seen' } }));}");
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('ERR_FAILED')) errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.route('**/*', route => (route.request().url().startsWith('http://127.0.0.1') ? route.continue() : route.abort()));
  await page.clock.setFixedTime(new Date('2026-11-22T12:00:00'));
  await page.goto(URL);
  await appReady(page);
  await page.waitForSelector('.gp .gp-go', { timeout: 8000 });
  await page.waitForTimeout(400);
  return { ctx, page, errors };
}

// Gives the heading and the Next line each title in turn and measures them.
const measure = () => {
  const I = window.MCU_I18N;
  const gp = document.querySelector('.gp'), dialog = gp.closest('[role="dialog"]');
  const h = gp.querySelector('.gp-h'), meta = gp.querySelector('.gp-meta'), foot = gp.querySelector('.gp-foot');
  const x = dialog.querySelector('.about-x, .m-sheet-x');
  const before = { next: meta.innerText, go: gp.querySelector('.gp-go').textContent };
  // The text's own box, so a line that runs past its paragraph counts.
  const textBox = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); };
  const fit = (el) => {
    const f = dialog.getBoundingClientRect(), t = textBox(el), c = x.getBoundingClientRect(), out = [];
    if (t.left < f.left + 15 || t.right > f.right - 15) out.push(`${Math.round(t.left)}–${Math.round(t.right)} outside ${Math.round(f.left)}–${Math.round(f.right)}`);
    if (t.right > c.left && t.top < c.bottom && t.bottom > c.top) out.push('under the ×');
    if (t.bottom > foot.getBoundingClientRect().top + 0.5) out.push('over the buttons');
    if (getComputedStyle(el).overflow !== 'visible') out.push('cut off');
    return out;
  };
  const bad = [...fit(h), ...fit(meta)].map(m => 'as offered: ' + m);
  const names = (Array.isArray(window.TITLES) ? window.TITLES : Object.values(window.TITLES)).map(t => I.titleName(t));
  const keepH = h.innerHTML, keepM = meta.innerHTML;
  let tallest = 0;
  for (const n of [...names, 'W'.repeat(60)]) {
    h.textContent = n; meta.textContent = I.tr('guide.dockNext', { title: n });
    fit(h).forEach(m => bad.push(`heading "${n}": ${m}`));
    fit(meta).forEach(m => bad.push(`next "${n}": ${m}`));
    if (n[0] !== 'W' || n.length < 60) tallest = Math.max(tallest, Math.round(textBox(h).height / parseFloat(getComputedStyle(h).lineHeight)));
  }
  h.innerHTML = keepH; meta.innerHTML = keepM;
  const others = [...dialog.querySelectorAll('button')].filter(b => b.offsetParent && b.scrollWidth > b.clientWidth + 1 && !b.matches('.m-grab')).map(b => (b.textContent || b.getAttribute('aria-label')).trim());
  return { before, titles: names.length, tallest, bad, others };
};

(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const errors = [];
  const out = {};
  try {
    for (const [size, opts] of Object.entries(SIZES)) {
      for (const lang of ['en', 'pt-BR']) {
        const label = size + '-' + lang;
        const { ctx, page, errors: e } = await open(browser, opts, lang);
        const r = await page.evaluate(measure);
        out[label] = { offered: r.before, titles: r.titles, tallest: r.tallest };
        if (!/Shang-Chi/.test(r.before.next)) errors.push(`${label}: the pop-up offered "${r.before.next}", not Shang-Chi next`);
        if (!/^Continu(e|ar)$/.test(r.before.go)) errors.push(`${label}: the button reads "${r.before.go}"`);
        if (r.titles < 50) errors.push(`${label}: only ${r.titles} titles in the catalog`);
        r.bad.forEach(b => errors.push(`${label}: ${b}`));
        r.others.forEach(b => errors.push(`${label}: button "${b}" overflows`));
        errors.push(...e.map(x => label + ' console: ' + x));
        await ctx.close();
      }
    }
  } catch (e) {
    errors.push('crash: ' + e.message);
  }
  await browser.close();
  server.close();
  console.log(JSON.stringify({ ...out, errors }, null, 1));
  process.exit(errors.length ? 1 : 0);
})();
