// The second download (Notion "Speed: the first visit on a mid-range phone",
// V7 Batch 9; src/lib/later.ts):
// - the first download holds none of what the second one does, and stays under
//   its size, so an import in the wrong place can't quietly put it back;
// - a page draws before the second download is asked for, and then gets what
//   it shows from it: the Explainer rows, Outside the MCU, the Explainers
//   shelf, and search's own rows, while the list is open;
// - a page that is about one of those waits for it, asks for it from its own
//   HTML, and never shows the wrong-address message on the way; if it can't be
//   had, the startup screen says so;
// - Portuguese comes with the page only for someone reading in it, and its
//   arriving later changes no address; Settings
//   can still switch to it before it's here, and search finds a Portuguese
//   name afterwards. Its meta in i18n.js matches its file.
const QA_PORT = +process.env.PORT || 8515;
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
const { appReady } = require('./ready');
const zlib = require('zlib');
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const errors = [], out = {};
  const HOME = 'http://127.0.0.1:' + QA_PORT;
  const bad = (ok, say) => { if (!ok) errors.push(say); };

  // The build.
  const DIST = path.join(__dirname, process.env.SITE || '../dist'), A = path.join(DIST, 'assets');
  const main = fs.readdirSync(A).filter(f => /^main-.*\\.js$/.test(f)), later = fs.readdirSync(A).filter(f => /^later-.*\\.js$/.test(f));
  bad(main.length === 1 && later.length === 1, 'one main and one later file: ' + main + ' ' + later);
  const code = { main: fs.readFileSync(path.join(A, main[0]), 'utf8'), later: fs.readFileSync(path.join(A, later[0]), 'utf8') };
  out.kb = Object.fromEntries(Object.entries(code).map(([k, v]) => [k, Math.round(zlib.gzipSync(v).length / 1024)]));
  // A line from each: an Explainer, the Earths page, a film outside the MCU, a typed question.
  const LINES = { explainers: 'How one timeline became many, the Earths the MCU visits, what ', earths: 'Hunts variants for the TVA', outside: 'Rise of the Silver Surfer', questions: 'Is Sylvie a Loki?' };
  Object.entries(LINES).forEach(([k, line]) => {
    bad(!code.main.includes(line), 'the first download holds the ' + k + ' again: "' + line + '"');
    bad(code.later.includes(line), 'the second download lost the ' + k + ': "' + line + '"');
  });
  // About a tenth above today's size: raise it on purpose, with a reason.
  bad(out.kb.main <= 390, 'the first download is ' + out.kb.main + ' KB, over its 390');

  const start = async (where, url, set, hold) => {
    const ctx = await browser.newContext(where), page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    if (!hold) page.on('pageerror', e => errors.push(url + ': ' + e.message));
    await page.addInitScript(s => { if (!localStorage.getItem('qa')) { localStorage.setItem('qa', '1'); Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)); } }, set || {});
    // Held at the door until the check lets it in.
    const held = [], asked = [];
    await ctx.route(/\\/assets\\/later-|\\/locales\\/pt-BR/, r => { asked.push(r.request().url().split('/').pop()); if (hold === 'fail' && /later-/.test(r.request().url())) return r.abort(); if (hold) { held.push(r); return undefined; } return r.continue(); });
    await page.goto(HOME + url, { waitUntil: 'commit' });
    return { ctx, page, asked, letIn: async () => { hold = null; await Promise.all(held.splice(0).map(r => r.continue())); } };
  };
  const seen = lang => ({ 'mcu.welcome.v1': 'x', 'mcu.lang.v1': lang || 'en', 'mcu.spoilers.v1': 'rewatch' });
  const drawn = page => page.waitForFunction(() => { const r = document.getElementById('root'); return !!r && r.children.length > 0 && !document.getElementById('mcu-boot') && !document.getElementById('mcu-boot-leaving'); });
  const jobs = [];

  // Drawn first, filled in after.
  [['/titles/loki-s1', DESKTOP, '.ex-links'], ['/titles/loki-s1', MOBILE, '.ex-links'], ['/titles/deadpool-3', DESKTOP, '.td-slot-outside'], ['/guides', DESKTOP, '#explainers'], ['/guides', MOBILE, '#explainers'], ['/characters/loki', DESKTOP, '.ex-links']].forEach(([url, where, what]) => jobs.push(async () => {
    const { ctx, page, asked, letIn } = await start(where, url, seen(), true);
    await drawn(page);
    const early = await page.evaluate(s => ({ there: !!document.querySelector(s), ready: document.documentElement.dataset.ready }), what);
    bad(!early.there && !early.ready, url + ': ' + what + ' was there before the second download');
    await page.waitForTimeout(400);
    bad(asked.length === 2, url + ': asked for ' + asked);
    await letIn(); await appReady(page);
    await page.waitForSelector(what, { state: 'attached' }).catch(() => errors.push(url + ': ' + what + ' never came'));
    out.filled = (out.filled || 0) + 1;
    await ctx.close();
  }));

  // About one of them: waits, and asks at once.
  [['/guides/every-loki', '.ex-page, .ex-intro'], ['/titles/x2', '[data-outside="x2"]'], ['/titles/deadpool-3?line=fox-x-men', '.o-panel, .o-line, [class*="o-"]'], ['/guides#explainers', '#explainers']].forEach(([url, what]) => jobs.push(async () => {
    const { ctx, page, asked, letIn } = await start(MOBILE, url, seen(), true);
    await page.waitForFunction(() => window.MCU_I18N && window.TITLES); await page.waitForTimeout(600);
    const at = await page.evaluate(() => ({ boot: !!document.getElementById('mcu-boot'), lost: !!document.querySelector('.lost') }));
    bad(at.boot && !at.lost, url + ' started without the second download');
    bad(asked.some(a => /later-/.test(a)), url + ' never asked for it');
    await letIn(); await appReady(page);
    bad(await page.evaluate(s => !!document.querySelector(s) && !document.querySelector('.lost'), what), url + ': ' + what + ' missing');
    if (!url.includes('?') && !url.includes('#')) bad(/<link rel="modulepreload"[^>]*later-/.test(await (await page.request.get(HOME + url)).text()), url + ' has no early request in its HTML');
    out.waited = (out.waited || 0) + 1;
    await ctx.close();
  }));
  jobs.push(async () => {
    const { ctx, page } = await start(MOBILE, '/guides/every-loki', seen(), 'fail');
    await page.waitForFunction(() => { const b = document.getElementById('mcu-boot'); return b && b.dataset.state === 'failed' && !b.querySelector('.boot-reload').hidden; }).catch(() => errors.push('no Reload when the second download fails'));
    await ctx.close();
  });

  // The other language arriving is not a change of language: nothing rewrites
  // the address (/characters became / once).
  ['/characters', '/titles/x2', '/titles/iron-man'].forEach(url => jobs.push(async () => {
    const { ctx, page, letIn } = await start(DESKTOP, url, seen(), true);
    await page.waitForFunction(() => window.MCU_I18N && window.TITLES);
    await page.evaluate(() => { window.__told = 0; window.MCU_I18N.subscribe(() => { window.__told++; }); });
    await page.waitForTimeout(400); await letIn(); await appReady(page); await page.waitForTimeout(600);
    const at = await page.evaluate(() => ({ path: location.pathname + location.search, whole: window.MCU_I18N.complete, told: window.__told }));
    bad(at.path === url && at.whole && !at.told, url + ' after Portuguese arrived: ' + JSON.stringify(at));
    out.kept = (out.kept || 0) + 1;
    await ctx.close();
  }));

  // Search, open while it arrives.
  jobs.push(async () => {
    const { ctx, page, letIn } = await start(DESKTOP, '/', seen(), true);
    await drawn(page);
    const box = page.locator('input[type="search"], input[role="combobox"]').first();
    await box.click(); await box.fill('wolverine'); await page.waitForTimeout(300);
    const rows = () => page.evaluate(() => [...document.querySelectorAll('[role="option"]')].map(x => x.textContent));
    const before = await rows();
    await letIn();
    await page.waitForFunction(n => document.querySelectorAll('[role="option"]').length > n, before.length).catch(() => errors.push('search gained nothing: ' + before.length));
    bad(await page.evaluate(() => document.activeElement && document.activeElement.value === 'wolverine'), 'search lost its focus or its text');
    await box.fill('os vingadores');
    await page.waitForFunction(() => /Avengers/.test([...document.querySelectorAll('[role="option"]')].map(x => x.textContent).join())).catch(() => errors.push('"os vingadores" finds nothing in English'));
    out.search = { before: before.length, after: (await rows()).length };
    await ctx.close();
  });

  // The languages.
  [['pt-BR', '/', {}, true], ['pt-BR', '/', { 'mcu.lang.v1': 'en' }, false], ['en-US', '/pt', {}, true], ['fr-FR', '/', {}, false], ['en-US', '/', { 'mcu.lang.v1': 'pt-BR' }, true]].forEach(([locale, url, set, pt]) => jobs.push(async () => {
    const { ctx, page } = await start({ ...DESKTOP, locale }, url, { 'mcu.welcome.v1': 'x', ...set });
    await appReady(page);
    const is = await page.evaluate(() => ({ lang: window.MCU_I18N.lang, html: !!document.querySelector('head script[src="/locales/pt-BR.js"][defer]'), whole: window.MCU_I18N.complete, list: window.MCU_I18N.languages().map(l => l.code).join() }));
    bad(is.lang === (pt ? 'pt-BR' : 'en') && is.html === pt && is.whole && is.list === 'en,pt-BR', locale + ' ' + url + ' ' + JSON.stringify(set) + ': ' + JSON.stringify(is));
    out.langs = (out.langs || 0) + 1;
    await ctx.close();
  }));
  jobs.push(async () => {
    const { ctx, page, letIn } = await start(DESKTOP, '/', seen(), true);
    await drawn(page);
    const meta = await page.evaluate(() => { const l = window.MCU_LOCALES['pt-BR']; window.MCU_I18N.setLang('pt-BR'); return { later: l.later, meta: l.meta, lang: window.MCU_I18N.lang }; });
    bad(meta.later && meta.lang === 'en', 'Portuguese was already there');
    await letIn();
    await page.waitForFunction(() => window.MCU_I18N.lang === 'pt-BR' && document.documentElement.lang === 'pt-BR').catch(() => errors.push('Settings never switched to Portuguese'));
    bad(JSON.stringify(meta.meta) === await page.evaluate(() => JSON.stringify(window.MCU_LOCALES['pt-BR'].meta)), 'the meta in i18n.js and in locales/pt-BR.js differ');
    await ctx.close();
  });

  const next = async () => { while (jobs.length) await jobs.shift()().catch(e => errors.push(e.message.split('\\n')[0])); };
  await Promise.all([next(), next(), next(), next()]);
  await browser.close(); server.close();
  console.log(JSON.stringify({ ...out, errors }, null, 1));
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
`);
