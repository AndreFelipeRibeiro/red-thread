// The Character panel and the phone Character sheet (Notion, V6 Batch 4):
// - "Character panel: the portrait is squished": the header's photo fills its
//   circle and crops (object-fit: cover), in the desktop drawer and in the
//   phone sheet;
// - "Phones: a character link opens the Character sheet unfolded": a fresh
//   load of /characters/<id> or /pt/personagens/<slug> on a phone lands with
//   the sheet open (no unfold played), the card folded under it; Back folds
//   it and keeps the address. Desktop still opens the panel in the drawer.
//   Picking a character in the app, and the older ?char= query, still show
//   the folded card.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8262; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}, errors = [];
  const expect = (ok, msg) => { if (!ok) errors.push(msg); };
  const URL0 = 'http://127.0.0.1:' + QA_PORT;
  const ready = require('./ready').appReady;
  const PHONE = { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, locale: 'en-US' };
  const DESK = { viewport: { width: 1440, height: 900 }, locale: 'en-US' };

  // The header's photo: a square circle, the picture filling and cropping it.
  const PORTRAIT = (scope) => {
    const s = document.querySelector(scope + ' .c-panel-photo');
    if (!s) return { missing: true };
    const r = s.getBoundingClientRect(), cs = getComputedStyle(s);
    const img = s.querySelector('img');
    const ir = img && img.getBoundingClientRect();
    return {
      w: Math.round(r.width), h: Math.round(r.height), round: cs.borderRadius, clip: cs.overflow,
      img: img ? { w: Math.round(ir.width), h: Math.round(ir.height), dx: Math.round(ir.left - r.left), dy: Math.round(ir.top - r.top), fit: getComputedStyle(img).objectFit } : null,
    };
  };
  const portraitOK = (p, where) => {
    expect(!p.missing, where + ': no portrait in the panel header');
    if (p.missing) return;
    expect(p.w === p.h && p.w >= 56, where + ': the portrait is not a square circle: ' + JSON.stringify(p));
    expect(p.clip === 'hidden' && parseFloat(p.round) >= p.w / 2, where + ': the portrait is not clipped round: ' + JSON.stringify(p));
    expect(!!p.img, where + ': the portrait has no photo');
    if (!p.img) return;
    expect(p.img.fit === 'cover', where + ': the photo is stretched (object-fit ' + p.img.fit + '), not cropped');
    expect(p.img.w === p.w && p.img.h === p.h && p.img.dx === 0 && p.img.dy === 0, where + ': the photo does not fill its circle: ' + JSON.stringify(p));
  };
  const SHEET = () => {
    const u = document.querySelector('.m-unfold');
    const surf = u && u.querySelector('.m-unfold-surface');
    const body = u && u.querySelector('.m-unfold-body');
    const card = document.querySelector('.char-card.docked');
    return {
      open: !!u, path: location.pathname + location.search,
      heading: (u && u.querySelector('#c-sheet-title') || {}).textContent || null,
      kicker: (u && u.querySelector('.c-panel header span span') || {}).textContent || null,
      transform: surf ? surf.style.transform : null, bodyOpacity: body ? body.style.opacity : null,
      card: !!card, cardHidden: card ? getComputedStyle(card).visibility === 'hidden' : null,
      drawerPanel: !!document.querySelector('.drawer .c-panel'),
    };
  };

  // ---- Desktop: the panel in the drawer, its portrait cropped ---------------
  {
    const { ctx, page, errors: e } = await ctxPage(browser, DESK);
    await page.goto(URL0 + '/characters/tchalla'); await ready(page); await page.waitForTimeout(600);
    const st = await page.evaluate(SHEET);
    out.desktop = st;
    expect(st.drawerPanel, 'desktop: /characters/tchalla did not open the Character panel in the drawer');
    expect(!st.open, 'desktop: the phone sheet opened on desktop');
    const p = await page.evaluate(PORTRAIT, '.drawer');
    out.desktopPortrait = p;
    portraitOK(p, 'desktop panel');
    errors.push(...e);
    await ctx.close();
  }

  // ---- Phones: a character link lands unfolded, in English and Portuguese ---
  for (const [name, url, expectHeading, expectKicker] of [
    ['phone en', '/characters/tchalla', "T'Challa", 'Character'],
    ['phone pt', '/pt/personagens/t-challa', "T'Challa", 'Personagem'],
    ['phone en, Peter', '/characters/peter', null, 'Character'],
  ]) {
    const { ctx, page, errors: e } = await ctxPage(browser, PHONE);
    await page.goto(URL0 + url); await ready(page);
    // Read at once: the sheet mounts open, so nothing has to play first.
    const now = await page.evaluate(SHEET);
    await page.waitForTimeout(600);
    const st = await page.evaluate(SHEET);
    out[name] = { now, st };
    expect(st.open, name + ': ' + url + ' did not open the Character sheet');
    expect(now.open && /translateY\\(0px\\)/.test(now.transform || '') && now.bodyOpacity === '1', name + ': the sheet was not simply open on load (it played an unfold): ' + JSON.stringify(now));
    if (expectHeading) expect(st.heading === expectHeading, name + ': the sheet names ' + st.heading + ', not ' + expectHeading);
    expect(st.kicker === expectKicker, name + ': the kicker reads ' + st.kicker + ', not ' + expectKicker);
    expect(st.card && st.cardHidden, name + ': the folded card should sit hidden under the open sheet: ' + JSON.stringify(st));
    expect(st.path === url, name + ': the address moved to ' + st.path);
    const p = await page.evaluate(PORTRAIT, '.m-unfold');
    out[name].portrait = p;
    portraitOK(p, name + ' sheet');
    // Back folds it into the card and keeps the address.
    await page.goBack(); await page.waitForTimeout(700);
    const back = await page.evaluate(SHEET);
    out[name].back = back;
    expect(!back.open && back.card && !back.cardHidden, name + ': Back did not fold the sheet into the card: ' + JSON.stringify(back));
    expect(back.path === url, name + ': Back moved the address to ' + back.path);
    errors.push(...e);
    await ctx.close();
  }

  // ---- Reduce motion: open on load as well, nothing to cross-fade -----------
  {
    const { ctx, page, errors: e } = await ctxPage(browser, { ...PHONE, reducedMotion: 'reduce' });
    await page.goto(URL0 + '/characters/yelena'); await ready(page);
    const now = await page.evaluate(() => {
      const surf = document.querySelector('.m-unfold-surface');
      return { open: !!surf, opacity: surf ? getComputedStyle(surf).opacity : null, transition: surf ? surf.style.transition : null };
    });
    out.reduced = now;
    expect(now.open && now.opacity === '1' && !now.transition, 'reduce motion: the sheet was not simply open on load: ' + JSON.stringify(now));
    errors.push(...e);
    await ctx.close();
  }

  // ---- Phones: picking a character in the app still folds ------------------
  {
    const { ctx, page, errors: e } = await ctxPage(browser, PHONE);
    await page.goto(URL0 + '/titles/black-panther'); await ready(page); await page.waitForTimeout(600);
    await page.locator('.m-crow[data-char="tchalla"]').first().click(); await page.waitForTimeout(600);
    await page.locator('button:visible', { hasText: 'Highlight in Titles' }).first().click(); await page.waitForTimeout(900);
    const st = await page.evaluate(SHEET);
    out.inApp = st;
    expect(st.card && !st.cardHidden && !st.open, 'in the app: picking T\\'Challa should show the folded card, not the sheet: ' + JSON.stringify(st));
    errors.push(...e);
    await ctx.close();
  }

  // ---- The older ?char= query keeps the folded card ------------------------
  {
    const { ctx, page, errors: e } = await ctxPage(browser, PHONE);
    await page.goto(URL0 + '/?view=spatial&char=happy'); await ready(page); await page.waitForTimeout(800);
    const st = await page.evaluate(SHEET);
    out.query = st;
    expect(st.card && !st.open, '?char=happy: the card should stay folded: ' + JSON.stringify(st));
    errors.push(...e);
    await ctx.close();
  }

  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})();
`);
