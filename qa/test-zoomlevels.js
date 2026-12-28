// Zoom levels on the desktop canvas (Notion "Connections: zoom levels",
// Round 5, Andre, 2026-11-29).
//   - Below 40%, in Release and By Phase: the phase overview, one line per
//     phase with a plain heading ("Phase 1", "9 titles · 2008–2012") and
//     every title as a Mini card, no lines, the cards not drawn. It is sized
//     to the screen, a little above its middle (Mini cards 54px wide at
//     1440 × 900, 71px at 1920 × 1080, larger on a taller window). The overview is
//     the 15% floor and the cards are 42% and over; in between, each card is
//     drawn on its way between the two, following the zoom (the lines and
//     band labels faded out), and a zoom that stops there settles to the end
//     it was heading for (Andre, 2026-11-29: the timed morph jumped).
//   - Story order keeps its cards below 40% (its overview waits for the
//     Realities work).
//   - The minimum zoom is 15% (typing 5% gives 15%; typing 30% from the
//     cards settles at 15%, typing 41% from the overview at 42%).
//   - A click on a Mini card opens its title's ring and details, as a card's
//     click does (Andre, 2026-12-02; it used to zoom to the row at 42%);
//     wheeling in from the overview lands the title under the pointer there.
//   - Above 100%, with nothing in focus, lines between cards on screen are
//     named at rest, none overlapping; at 90% none are.
//   - A selected title keeps its cards below 40%; phones keep theirs (and
//     their 5% floor).
//   - Portuguese: "6 títulos · 2008–2012".
//   - The phase names are in the foreground color: phases carry no color.
// Every failed expectation lands in `errors`, which is what regress.sh gates on.
const QA_PORT = +process.env.PORT || 8431;
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { appReady } = require('./ready');

const S = __dirname;
const SITE = process.env.SITE ? path.join(S, process.env.SITE) : path.join(S, '..', 'dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
// qa/serve-site.js wraps this and serves the built tree; the fallback below is
// for running the check by hand without it.
const server = http.createServer((req, res) => {
  let p = decodeURIComponent((req.url || '/').split('?')[0]);
  if (p === '/') p = '/index.html';
  let f = path.join(SITE, p);
  if (!f.startsWith(SITE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(SITE, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const URL_BASE = 'http://127.0.0.1:' + QA_PORT + '/';
const NOWELCOME = "try { localStorage.setItem('mcu.welcome.v1', 'test'); localStorage.setItem('mcu.signInNudge.v1', '2'); } catch (e) {}";

const read = () => {
  const vis = (el) => el && getComputedStyle(el).visibility !== 'hidden';
  const labels = [...document.querySelectorAll('svg.connection-labels > g')].map(g => g.querySelectorAll('rect')[1].getBoundingClientRect());
  let overlaps = 0;
  for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) {
    const a = labels[i], b = labels[j];
    if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) overlaps++;
  }
  const vp = document.querySelector('.viewport').getBoundingClientRect();
  const lines = [...document.querySelectorAll('.phase-line')];
  const first = lines[0] && lines[0].getBoundingClientRect(), last = lines[lines.length - 1] && lines[lines.length - 1].getBoundingClientRect();
  const mini = document.querySelector('.phase-line .mini-card');
  return {
    zoom: (document.querySelector('.zoom-val') || {}).textContent,
    phases: lines.map(l => +l.dataset.phase),
    minis: lines.map(l => l.querySelectorAll('.mini-card').length),
    miniW: mini ? Math.round(mini.getBoundingClientRect().width) : 0,
    miniRadius: mini ? getComputedStyle(mini).borderTopLeftRadius : '',
    headings: lines.map(l => l.querySelector('.phase-heading').textContent),
    // Phases carry no color (Andre, 2026-11-29): the name is in --foreground.
    neutral: (() => {
      if (!lines.length) return null;
      const probe = document.createElement('span'); probe.style.color = 'var(--foreground)'; document.body.appendChild(probe);
      const fg = getComputedStyle(probe).color; probe.remove();
      return lines.every(l => getComputedStyle(l.querySelector('.phase-heading > :first-child')).color === fg);
    })(),
    lefts: lines.map(l => Math.round(l.getBoundingClientRect().left)),
    tops: lines.map(l => Math.round(l.getBoundingClientRect().top)),
    // Space above the block less space below it, plus 32: the block sits
    // 32px above it and 64px below it when it fills the height, so 0.
    offCenter: first ? Math.round((first.top - vp.top) - (vp.bottom - last.bottom)) + 32 : null,
    onScreen: lines.every(c => { const r = c.getBoundingClientRect(); return r.left >= vp.left && r.right <= vp.right && r.top >= vp.top && r.bottom <= vp.bottom; }),
    lines: document.querySelectorAll('.connection-layer path[data-ch]').length,
    cardsDrawn: [...document.querySelectorAll('.card[data-id]')].filter(vis).length,
    restNames: document.querySelectorAll('svg.connection-labels g.rest-name').length,
    overlaps,
  };
};

(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(NOWELCOME);
  const page = await ctx.newPage();
  const errors = [];
  const out = {};
  page.on('pageerror', e => errors.push('page error: ' + e.message));
  const go = async (q) => { await page.goto(URL_BASE + q); await appReady(page, 900); await page.mouse.move(700, 30); await page.waitForTimeout(300); };
  // Type a zoom into the zoom control, then wait for the morph to finish.
  const zoom = async (z, wait = 1100) => {
    await page.locator('.zoom-val').dblclick();
    await page.locator('.zoom-ctl input').fill(String(z));
    await page.keyboard.press('Enter');
    await page.mouse.move(700, 30);
    await page.waitForTimeout(wait);
    return page.evaluate(read);
  };

  // The Mini card's size and corners the overview's layout gives this screen
  // for these lines (overviewLayout in spatial-chrome.tsx): 54px with 5px
  // corners at 1440 × 900 with six phase lines, 44px and 4px with seven since
  // "Every official release" (2026-12-06), so the check follows the catalog.
  const expectMini = (pg, counts) => pg.evaluate((counts) => {
    const vp = document.querySelector('.viewport');
    const fs = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
    const o = window.overviewLayout(counts, vp.clientWidth, vp.clientHeight, fs);
    return { w: o.w, radius: o.radius + 'px' };
  }, counts);
  // The phase overview is Release date's (and By Phase's); desktop opens in
  // the Multiverse since 2026-11-30, so this check asks for Release date.
  await go('?sort=release');
  const c30 = out.c30 = await zoom(30);
  const total = c30.minis.reduce((a, n) => a + n, 0);
  // Seven phase lines since "Every official release" (2026-12-06): 1–6 and
  // After Secret Wars (phase 7 in the data).
  if (c30.phases.join() !== '1,2,3,4,5,6,7' || c30.minis[0] !== 9 || c30.lines || c30.cardsDrawn) errors.push('at 30%: seven phase lines, Phase 1 with nine Mini cards, no lines and no cards drawn: ' + JSON.stringify(c30));
  if (total !== await page.evaluate(() => document.querySelectorAll('.card[data-id]').length)) errors.push('every title is a Mini card: ' + total);
  if (!c30.neutral) errors.push('the phase names are in the foreground color, not the phase colors');
  if (c30.headings[0] !== 'Phase 19 titles · 2008–2012') errors.push('Phase 1\'s heading should read "Phase 1" then "9 titles · 2008–2012": ' + JSON.stringify(c30.headings));
  const want30 = out.want30 = await expectMini(page, c30.minis);
  if (Math.abs(c30.miniW - want30.w) > 1 || c30.miniRadius !== want30.radius || !c30.onScreen || new Set(c30.lefts).size !== 1 || Math.abs(c30.offCenter) > 2) errors.push(`at 1440 × 900: ${want30.w}px Mini cards with ${want30.radius} corners, left-aligned, 32px from the top and 64px from the bottom, all on screen: ` + JSON.stringify(c30));
  const c15 = out.c15 = await zoom(5);
  if (c15.zoom !== '15%' || JSON.stringify([c15.lefts, c15.tops, c15.miniW]) !== JSON.stringify([c30.lefts, c30.tops, c30.miniW])) errors.push('typing 5% should give 15%, the overview drawn as at 30%: ' + JSON.stringify(c15));
  if (c30.zoom !== '15%') errors.push('typing 30% from the cards settles at the 15% overview: ' + JSON.stringify(c30.zoom));
  const c41 = out.c41 = await zoom(41, 1500);
  if (c41.zoom !== '42%' || c41.phases.length || !c41.cardsDrawn) errors.push('typing 41% from the overview settles at 42%, the cards drawn: ' + JSON.stringify(c41));
  const c43 = out.c43 = await zoom(43, 1800);
  if (c43.phases.length || !c43.lines || c43.cardsDrawn < 10) errors.push('at 43%: the cards and their lines, no overview: ' + JSON.stringify(c43));

  // Halfway: one wheel step out from 43%, read at once. The cards are drawn,
  // on their way (Thor: Ragnarok smaller than at 43%), the lines and band
  // labels fading, the overview's headings coming but its Mini cards not
  // yet; then it settles into the overview.
  const r43 = await page.evaluate(() => { const r = document.querySelector('.card[data-id="thor-ragnarok"]').getBoundingClientRect(); return [r.left, r.top, r.width]; });
  await page.mouse.move(720, 500);
  await page.mouse.wheel(0, 250);
  await page.waitForTimeout(40);
  const half = out.half = await page.evaluate(() => {
    const c = document.querySelector('.canvas'), r = document.querySelector('.card[data-id="thor-ragnarok"]').getBoundingClientRect();
    return { zoom: document.querySelector('.zoom-val').textContent, scrub: c.classList.contains('zl-scrub'), clustered: c.classList.contains('clustered'),
      ragnarok: [r.left, r.top, r.width].map(Math.round), blending: document.querySelectorAll('.phase-line.blending').length,
      phases: new Set(window.TITLES.map(t => t.phase)).size,
      miniVisible: [...document.querySelectorAll('.phase-line .mini-card')].some(m => getComputedStyle(m).visibility !== 'hidden') };
  });
  if (!half.scrub || half.clustered || half.blending !== half.phases || half.miniVisible || half.ragnarok[2] >= r43[2]) errors.push('one wheel step out from 43%: the cards on their way to the overview, its Mini cards not shown yet: ' + JSON.stringify({ half, r43 }));
  await page.mouse.move(700, 30);
  await page.waitForTimeout(1200);
  const settled = out.settled = await page.evaluate(read);
  if (settled.zoom !== '15%' || settled.phases.length !== 7 || settled.cardsDrawn) errors.push('stopping halfway on the way out settles into the overview at 15%: ' + JSON.stringify(settled));

  // A click on a Mini card: its title's ring and details (Andre, 2026-12-02:
  // "Yes" to the ring, not the row at 42%), that title on screen.
  const onScreen = (id) => page.evaluate((id) => {
    const vp = document.querySelector('.viewport').getBoundingClientRect();
    const r = document.querySelector(`.card[data-id="${id}"]`).getBoundingClientRect();
    return { zoom: document.querySelector('.zoom-val').textContent, on: r.left >= vp.left && r.right <= vp.right && r.top >= vp.top && r.bottom <= vp.bottom, rect: [r.left, r.top, r.right, r.bottom].map(Math.round), lines: document.querySelectorAll('.phase-line').length };
  }, id);
  await zoom(15);
  await page.locator('.phase-line[data-phase="3"] .mini-card[data-id="black-panther"]').click();
  await page.mouse.move(700, 30); await page.waitForTimeout(1800);
  const open = out.open = { ...(await onScreen('black-panther')), selected: await page.evaluate(() => !!document.querySelector('.card[data-id="black-panther"].selected')), ring: await page.evaluate(() => document.querySelectorAll('.card.ring-hidden').length) };
  if (!open.selected || !open.ring || !open.on || open.lines) errors.push('a click on Black Panther\'s Mini card should open its ring, Black Panther on screen: ' + JSON.stringify(open));
  // Back out of the ring and its details, so the overview can come back.
  await page.keyboard.press('Escape'); await page.waitForTimeout(400); await page.keyboard.press('Escape'); await page.waitForTimeout(900);

  // Wheeling in from the overview: the title under the pointer stays under it.
  await zoom(5);
  const box = await page.locator('.mini-card[data-id="thor-ragnarok"]').boundingBox();
  const px = box.x + box.width / 2, py = box.y + box.height / 3;
  await page.mouse.move(px, py);
  for (let i = 0; i < 3; i++) { await page.mouse.wheel(0, -100); await page.waitForTimeout(60); }
  await page.waitForTimeout(1500);
  const wheel = out.wheel = await onScreen('thor-ragnarok');
  if (wheel.lines || wheel.rect[0] > px || wheel.rect[2] < px || wheel.rect[1] > py || wheel.rect[3] < py) errors.push('wheeling in over Thor: Ragnarok\'s Mini card should land its card under the pointer: ' + JSON.stringify({ wheel, px, py }));
  await page.mouse.move(700, 30);

  // Names at rest above 100%.
  const n90 = out.n90 = await zoom(90, 600);
  if (n90.restNames) errors.push('at 90% no line is named at rest: ' + JSON.stringify(n90));
  const n130 = out.n130 = await zoom(130, 600);
  if (!n130.restNames || n130.overlaps) errors.push('at 130% the lines on screen are named at rest, none overlapping: ' + JSON.stringify(n130));

  // By Phase takes the overview; Story order keeps its cards.
  await go('?sort=phase');
  const bp = out.byPhase = await zoom(30);
  if (bp.phases.join() !== '1,2,3,4,5,6,7' || bp.minis.join() !== c30.minis.join() || bp.cardsDrawn) errors.push('By Phase at 30%: the same seven phase lines: ' + JSON.stringify(bp));
  await go('?sort=chrono');
  const so = out.story = await zoom(30);
  if (so.phases.length || !so.cardsDrawn) errors.push('Story order at 30% keeps its cards: ' + JSON.stringify(so));

  // A selected title keeps its cards below 40%.
  await go('titles/thor?sort=release');
  const sel = out.selected = await zoom(30);
  if (sel.phases.length || !sel.cardsDrawn) errors.push('a selected title below 40% keeps its cards: ' + JSON.stringify(sel));

  // Portuguese.
  await go('pt/?sort=release');
  const pt = out.pt = await zoom(30);
  if (pt.headings[0] !== 'Fase 19 títulos · 2008–2012') errors.push('Portuguese heading: ' + JSON.stringify(pt.headings));

  // A large screen: Mini cards of about 72px with 6px corners, centered.
  const big = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  await big.addInitScript(NOWELCOME);
  const bigPage = await big.newPage();
  bigPage.on('pageerror', e => errors.push('large screen page error: ' + e.message));
  await bigPage.goto(URL_BASE + '?sort=release'); await appReady(bigPage, 900);
  await bigPage.locator('.zoom-val').dblclick();
  await bigPage.locator('.zoom-ctl input').fill('30');
  await bigPage.keyboard.press('Enter'); await bigPage.mouse.move(900, 30); await bigPage.waitForTimeout(1100);
  const lg = out.large = await bigPage.evaluate(read);
  const wantLg = out.wantLarge = await expectMini(bigPage, lg.minis);
  if (Math.abs(lg.miniW - wantLg.w) > 1 || lg.miniRadius !== wantLg.radius || !(lg.miniW > c30.miniW) || !lg.onScreen || Math.abs(lg.offCenter) > 2) errors.push(`at 1920 × 1080: Mini cards of about ${wantLg.w}px with ${wantLg.radius} corners, larger than at 1440, centered, all on screen: ` + JSON.stringify(lg));

  // A taller window: the cards grow to fill it, still centered.
  await bigPage.setViewportSize({ width: 1920, height: 1300 });
  await bigPage.waitForTimeout(500);
  const tall = out.tall = await bigPage.evaluate(read);
  if (tall.miniW <= lg.miniW || !tall.onScreen || Math.abs(tall.offCenter) > 2) errors.push('at 1920 × 1300: larger Mini cards than at 1080, centered, all on screen: ' + JSON.stringify(tall));

  // Phones keep their canvas and their 5% floor.
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await phone.addInitScript(NOWELCOME + " try { localStorage.setItem('mcu.prefs.v1', JSON.stringify({ version: 1, viewMode: 'spatial', desktopView: 'spatial', sort: 'release', sortDir: 'asc' })); } catch (e) {}");
  const pp = await phone.newPage();
  pp.on('pageerror', e => errors.push('phone page error: ' + e.message));
  await pp.goto(URL_BASE); await appReady(pp, 900);
  await pp.locator('.zoom-val').dispatchEvent('click');
  await pp.locator('.zoom-ctl input').fill('10');
  await pp.keyboard.press('Enter'); await pp.waitForTimeout(900);
  const ph = out.phone = await pp.evaluate(() => ({ zoom: document.querySelector('.zoom-val').textContent, lines: document.querySelectorAll('.phase-line').length }));
  if (ph.zoom !== '10%' || ph.lines) errors.push('phones: 10% stays 10%, with no overview: ' + JSON.stringify(ph));

  console.log(JSON.stringify({ ...out, errors }, null, 1));
  await browser.close();
  server.close();
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
