const QA_PORT = +process.env.PORT || 8187; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
const ART = "Object.defineProperty(window, 'MEDIA', { configurable: true, set(v) { v.posters = {}; this.__m = v; }, get() { return this.__m; } });";
const ALL_COUNT = new RegExp('^' + require('./load-catalog').loadCatalog().TITLES.length + ' ');
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {};
  const items = page => page.evaluate(() => [...document.querySelectorAll('.ss-pop > li')].map(li => li.classList.contains('ss-head') ? '# ' + li.textContent : (li.classList.contains('on') ? '> ' : '  ') + li.querySelector('.ss-main').textContent + ' | ' + li.querySelector('.ss-sub').textContent));
  // Split in the full run, to stay clear of the runner's 300 s cap (PART,
  // qa/checks.json); without PART, all of it.
  const part = (name) => !process.env.PART || process.env.PART === name;
  out.errors = [];
  let ctx, page, errors;
  if (part('desktop')) {
  ({ ctx, page, errors } = await ctxPage(browser, { viewport: { width: 1440, height: 900 } }, ART + SEED));
  await page.goto('http://127.0.0.1:' + QA_PORT + '/'); await require('./ready').appReady(page);
  const box = page.locator('.search-wrap input');
  await box.click(); await box.type('t'); out.oneChar = await items(page);
  await box.type('om'); out.tom = await items(page);
  await page.screenshot({ path: path.join(S, 'shots', 'suggest-d1440-tom.png'), clip: { x: 0, y: 0, width: 1440, height: 560 } });
  await box.press('ArrowDown'); await box.press('ArrowDown'); out.active = (await items(page)).find(x => x.startsWith('>'));
  await box.press('Enter'); await page.waitForTimeout(500);
  out.afterEnter = { value: await box.inputValue(), open: await page.locator('.ss-pop').count(), ctx: await page.locator('.ctx-count').textContent() };
  await box.fill(''); await box.type('tommy'); await page.locator('.ss-item').first().click(); await page.waitForTimeout(400);
  out.afterClick = { value: await box.inputValue(), focused: await page.evaluate(() => document.activeElement.tagName) };
  await box.fill(''); await box.type('endg'); out.endg = await items(page);
  await page.locator('.ss-item', { hasText: 'Endgame' }).first().click(); await page.waitForTimeout(1200);
  out.titlePick = await page.evaluate(() => ({ value: document.querySelector('.search-wrap input').value, drawer: (document.querySelector('.drawer.open .drawer-title') || {}).textContent, selected: (document.querySelector('.card.selected .card-title') || {}).textContent, focus: document.activeElement.tagName, cards: document.querySelectorAll('.card').length }));
  // Picking a title navigates to it and keeps the search (Andre, 2026-12-07:
  // "I don't think the search bar should clear"): the box keeps what was
  // typed, never the title's name, and the title opens selected.
  if (out.titlePick.value !== 'endg') errors.push('picking a title changed the search to "' + out.titlePick.value + '"');
  if (out.titlePick.cards < 1) errors.push('no cards left on the canvas after picking a title');
  if (!out.titlePick.selected) errors.push('the picked title is not selected, so its connections are not shown');
  await box.click(); await box.fill('lok'); out.escBefore = await page.locator('.ss-pop').count(); await box.press('Escape'); out.escAfter = await page.locator('.ss-pop').count();
  await box.type('i'); out.reopen = await page.locator('.ss-pop').count();
  await page.mouse.click(700, 600); await page.waitForTimeout(200); out.blurClosed = await page.locator('.ss-pop').count();
  out.aria = await page.evaluate(() => { const i = document.querySelector('.search-wrap input'); return [i.getAttribute('role'), i.getAttribute('aria-expanded')]; });
  // Earths, eras and Sagas, turning points and Nexus events (Notion "Search:
  // find Earths, eras, turning points, Nexus events and Sagas"): one query per
  // group, and Earth-1127 in every spelling, each under its heading.
  const rowIn = (list, head, row) => { const h = list.indexOf('# ' + head); return h !== -1 && list.slice(h + 1).some(x => x.slice(2).startsWith(row)); };
  const ask = async (q) => { await box.click(); await box.fill(''); await box.type(q); await page.waitForTimeout(150); return items(page); };
  out.places = {};
  for (const [q, head, row] of [
    ['1127', 'Earths', 'Earth-1127 | On a TVA screen · Avengers: Endgame (Encore cut)'],
    ['E1127', 'Earths', 'Earth-1127 | '], ['Earth 1127', 'Earths', 'Earth-1127 | '], ['Earth-1127', 'Earths', 'Earth-1127 | '],
    ['earth-616', 'Earths', 'Sacred Timeline | Earth-616'],
    ['838', 'Earths', 'Earth-838 | Visited in Doctor Strange in the Multiverse of Madness'],
    ['blip', 'Eras and Sagas', 'The Blip | 2018–2023'],
    ['infinity saga', 'Eras and Sagas', 'The Infinity Saga | Phases 1–3'],
    ['snap', 'Turning points and Nexus events', 'The Snap | Turning point · 2018'],
    ['nexus', 'Turning points and Nexus events', 'The 2012 Loki escapes | Nexus event · 2012'],
    ['multiverse opens', 'Turning points and Nexus events', 'The multiverse opens | Turning point · Nexus event · 2024'],
    // Earths outside the MCU (Notion "Search: find Earths outside the MCU"):
    // the Explainer that covers them says which one matched, and the Earth
    // itself is in the last group, never under Earths.
    ['1610', 'Explainers', 'A comprehensive guide to Marvel’s Earths | Explainer · matches Earth-1610'],
    ['1610 ', 'Outside the MCU', 'Earth-1610 | Miles Morales’s Earth'],
    ['Earth-65', 'Explainers', 'A comprehensive guide to Marvel’s Earths | Explainer · matches Earth-65'],
    ['earth 65', 'Outside the MCU', 'Earth-65 | Gwen Stacy’s Earth'],
    ['Terra-65', 'Explainers', 'A comprehensive guide to Marvel’s Earths | Explainer · matches Earth-65'],
    ['explainers', 'Explainers', 'Explainers | See all'], ['explicativos', 'Explainers', 'Explainers | See all'],
    ['explainers', 'Explainers', 'The Multiverse, explained | Explainer'],
    ['explicativos', 'Explainers', 'Every Loki in the MCU | Explainer'],
    // The kind's own word lists every guide (site audit, 2026-12-26).
    ['guides', 'Guides', 'Catch up before Avengers: Doomsday'], ['collections', 'Guides', 'Catch up before Avengers: Doomsday'], ['coleções', 'Guides', 'Catch up before Avengers: Doomsday'],
    ['928', 'Explainers', 'A comprehensive guide to Marvel’s Earths | Explainer · matches Earth-928'],
  ]) {
    const list = await ask(q);
    out.places[q] = list.filter(x => x.startsWith('# ') || !x.includes('| Film') && !x.includes('| Series'));
    if (!rowIn(list, head, row)) errors.push('search "' + q + '": no "' + row + '" under ' + head);
  }
  // Picking one goes to the Multiverse (Andre, 2026-12-13 and 2026-12-14),
  // in Story order, with nothing selected (no ring, no Details), no filter
  // and the box cleared (its text would filter the place away), and the
  // camera on it: an Earth's lane, an era's or a Saga's first title, a
  // turning point's boundary with its card open, a Nexus event's title. Each
  // starts from a selected title, as Andre did (Eyes of Wakanda selected,
  // then Earth-10005 opened Deadpool & Wolverine in its ring).
  const landing = () => page.evaluate(() => ({ value: document.querySelector('.search-wrap input').value, open: document.querySelectorAll('.ss-pop').length, count: (document.querySelector('.ctx-count') || {}).textContent || '', url: location.pathname + location.search, selected: (document.querySelector('.card.selected .card-title') || {}).textContent || '', drawer: (document.querySelector('.drawer.open .drawer-title') || {}).textContent || '', turn: (document.querySelector('.turn-pop') || {}).textContent || '' }));
  const onScreen = (re, w, h) => page.evaluate(([src, w, h]) => { const c = [...document.querySelectorAll('.card')].find(x => new RegExp(src).test((x.querySelector('.card-title') || x).textContent)); if (!c) return false; const r = c.getBoundingClientRect(); return r.right > 0 && r.left < w && r.bottom > 0 && r.top < h; }, [re, w, h]);
  const selectOne = async (q, name) => { await ask(q); await page.locator('.ss-item[data-kind="title"]', { hasText: name }).first().click(); await page.waitForTimeout(900); };
  const go = async (q, kind) => { await ask(q); await page.locator('.ss-item[data-kind="' + kind + '"]').first().click(); await page.waitForTimeout(1400); return landing(); };
  const neutral = (l, what) => {
    if (l.value || l.open) errors.push(what + ': the box or the list stayed: ' + JSON.stringify(l));
    if (l.selected || l.drawer || l.url.indexOf('/titles/') !== -1) errors.push(what + ': a title was selected or opened: ' + JSON.stringify(l));
    if (l.url.indexOf('phase=') !== -1 || !ALL_COUNT.test(l.count)) errors.push(what + ': the canvas is filtered: ' + JSON.stringify(l));
  };
  out.landings = {};
  for (const [q, kind, card, what] of [
    ['10005', 'earth', 'Deadpool & Wolverine', 'Earth-10005 (one title)'],
    ['sacred timeline', 'earth', 'Eyes of Wakanda', 'the Sacred Timeline (89 titles)'],
    ['blip', 'era', 'Avengers: Endgame', 'The Blip'],
    ['infinity saga', 'era', '', 'The Infinity Saga'],
    ['loki escapes', 'moment', 'Avengers: Endgame', 'The 2012 Loki escapes'],
    ['snap', 'moment', 'Avengers: Endgame', 'The Snap'],
  ]) {
    await selectOne('eyes', 'Eyes of Wakanda');
    const l = out.landings[what] = await go(q, kind);
    neutral(l, 'picking ' + what);
    if (card && !(await onScreen(card, 1440, 900))) errors.push('picking ' + what + ': ' + card + ' is not on screen');
    if (what === 'The Snap') {
      if (l.turn.indexOf('The Snap') === -1) errors.push('picking The Snap did not open its turning point card: ' + JSON.stringify(l));
      await page.screenshot({ path: path.join(S, 'shots', 'suggest-d1440-snap.png'), clip: { x: 0, y: 0, width: 1440, height: 900 } });
    }
    if (what === 'Earth-10005 (one title)') await page.screenshot({ path: path.join(S, 'shots', 'suggest-d1440-earth10005.png'), clip: { x: 0, y: 0, width: 1440, height: 900 } });
  }
  // An Earth with no lane (838) opens its one title, selected with its
  // details, and the box clears (Andre, 2026-12-15: "when you click one of
  // these others nothing happen"; Round 3 · Earth rows, A).
  await selectOne('eyes', 'Eyes of Wakanda');
  out.landings['Earth-838 (no lane)'] = await go('838', 'earth');
  { const l = out.landings['Earth-838 (no lane)'];
    if (l.value || l.open || l.url !== '/titles/multiverse-madness' || l.drawer !== 'Doctor Strange in the Multiverse of Madness') errors.push('picking Earth-838 (no lane) did not open its title: ' + JSON.stringify(l));
    if (!(await onScreen('Multiverse of Madness', 1440, 900))) errors.push('picking Earth-838 (no lane): its title is not on screen'); }
  // From the Multiverse with nothing selected, where no other change moves
  // the camera (Andre, 2026-12-14: The Battle of New York opened its card off
  // screen): Earth-10005's lane at 2024, then back to 2012.
  await go('10005', 'earth');
  out.landings.neutralBattle = await go('battle of new york', 'moment');
  neutral(out.landings.neutralBattle, 'picking The Battle of New York from the Multiverse');
  if (out.landings.neutralBattle.turn.indexOf('The Battle of New York') === -1) errors.push('picking The Battle of New York did not open its card: ' + JSON.stringify(out.landings.neutralBattle));
  if (!(await onScreen('^The Avengers$', 1440, 900))) errors.push('picking The Battle of New York from the Multiverse did not move the camera to The Avengers');
  // A Nexus event opens its card by its seal once the camera arrives
  // (Andre, 2026-12-14), and a click on it follows the bridge.
  out.landings.nexusCard = (await go('loki escapes', 'moment'), await page.waitForTimeout(800), await page.evaluate(() => (document.querySelector('.nexus-tap-card') || {}).textContent || ''));
  if (out.landings.nexusCard.indexOf('2012') === -1) errors.push('picking The 2012 Loki escapes did not open its Nexus card: ' + JSON.stringify(out.landings.nexusCard));
  await page.screenshot({ path: path.join(S, 'shots', 'suggest-d1440-nexus.png'), clip: { x: 0, y: 0, width: 1440, height: 900 } });
  await page.mouse.click(700, 140); await page.waitForTimeout(300);
  // Typing and not picking (Andre, 2026-12-13: "Yes, do that"): titles that
  // match filter the canvas ("iron"); text no title matches but a suggestion
  // does ("earth", "blip", "10005") leaves the canvas as it is (no count, no
  // chip, no empty state, also once the list closes), and Enter picks the top
  // suggestion; text nothing matches ("xyzzy") says so.
  const typed = () => page.evaluate(() => ({ count: (document.querySelector('.ctx-count') || {}).textContent || '', chips: [...document.querySelectorAll('.ctx-chip')].map(c => c.textContent).join(' / '), empty: (document.querySelector('.spatial-empty-t') || {}).textContent || '', open: document.querySelectorAll('.ss-pop').length, cards: document.querySelectorAll('.card').length }));
  out.typing = {};
  out.typing.iron = (await ask('iron'), await page.waitForTimeout(600), await typed());
  if (ALL_COUNT.test(out.typing.iron.count) || out.typing.iron.empty) errors.push('typing "iron" did not filter the canvas to its titles: ' + JSON.stringify(out.typing.iron));
  for (const q of ['earth', 'blip', '10005']) {
    await ask(q); await page.waitForTimeout(600);
    const open = out.typing[q] = await typed();
    await box.press('Escape'); await page.waitForTimeout(300);
    const closed = out.typing[q + ' closed'] = await typed();
    for (const [st, when] of [[open, 'with the list open'], [closed, 'after the list closed']]) {
      if (!ALL_COUNT.test(st.count) || st.chips.indexOf(q) !== -1 || st.empty) errors.push('typing "' + q + '" changed the canvas ' + when + ': ' + JSON.stringify(st));
    }
  }
  out.typing.xyzzy = (await ask('xyzzy'), await page.waitForTimeout(600), await typed());
  if (out.typing.xyzzy.empty !== 'Nothing matches \u201cxyzzy\u201d') errors.push('typing "xyzzy" did not say nothing matches: ' + JSON.stringify(out.typing.xyzzy));
  // Enter picks the top suggestion: for "earth", the Sacred Timeline, which
  // leads even though the Explainers that cover Earths are listed too
  // (Andre, 2026-12-15: "Open an Earth").
  await ask('earth'); await box.press('Enter'); await page.waitForTimeout(1400);
  out.enterEarth = await landing();
  neutral(out.enterEarth, 'Enter on "earth"');
  if (!(await onScreen('Eyes of Wakanda', 1440, 900))) errors.push('Enter on "earth" did not open the Sacred Timeline, its top suggestion');
  await box.fill('');
  out.errors = errors; await ctx.close();
  }
  if (part('rest')) {
  // pt-BR: names in either language
  ({ ctx, page, errors } = await ctxPage(browser, { viewport: { width: 1100, height: 900 }, locale: 'pt-BR' }, ART + SEED));
  await page.goto('http://127.0.0.1:' + QA_PORT + '/'); await require('./ready').appReady(page);
  await page.locator('.search-wrap input').click(); await page.locator('.search-wrap input').type('iron');
  out.ptIron = await items(page);
  await page.locator('.search-wrap input').fill(''); await page.locator('.search-wrap input').type('vinga'); out.ptVinga = await items(page);
  out.ptPlaces = {};
  for (const [q, head, row] of [
    ['terra-1127', 'Terras', 'Terra-1127 | Numa tela da AVT · Vingadores: Ultimato (versão Encore)'],
    ['linha do tempo', 'Terras', 'Linha do Tempo Sagrada | Terra-616'],
    ['o blip', 'Eras e Sagas', 'O Blip | 2018–2023'],
    ['saga do infinito', 'Eras e Sagas', 'A Saga do Infinito | Fases 1–3'],
    ['estalo', 'Pontos de virada e eventos Nexus', 'O Estalo | Ponto de virada · 2018'],
    ['evento nexus', 'Pontos de virada e eventos Nexus', 'O Loki de 2012 escapa | Evento Nexus · 2012'],
    ['1610', 'Explicativos', 'Um guia completo das Terras da Marvel | Explicativo · fala de Terra-1610'],
    ['Terra-65', 'Explicativos', 'Um guia completo das Terras da Marvel | Explicativo · fala de Terra-65'],
    ['terra 65', 'Fora do MCU', 'Terra-65 | A Terra de Gwen Stacy'],
    ['Earth-65', 'Explicativos', 'Um guia completo das Terras da Marvel | Explicativo · fala de Terra-65'],
    ['928', 'Explicativos', 'Um guia completo das Terras da Marvel | Explicativo · fala de Terra-928'],
  ]) {
    await page.locator('.search-wrap input').fill(''); await page.locator('.search-wrap input').type(q); await page.waitForTimeout(150);
    const list = await items(page);
    out.ptPlaces[q] = list.filter(x => x.startsWith('# ') || !x.includes('| Filme') && !x.includes('| Série'));
    const h = list.indexOf('# ' + head);
    if (h === -1 || !list.slice(h + 1).some(x => x.slice(2).startsWith(row))) errors.push('pt search "' + q + '": no "' + row + '" under ' + head);
  }
  await page.screenshot({ path: path.join(S, 'shots', 'suggest-d1100-pt.png'), clip: { x: 0, y: 0, width: 1100, height: 600 } });
  // Typing in Portuguese: a title match filters, an Earth leaves the canvas
  // alone, nothing at all says so.
  const ptTyped = async (q) => { await page.locator('.search-wrap input').fill(''); await page.locator('.search-wrap input').type(q); await page.waitForTimeout(600); return page.evaluate(() => ({ count: (document.querySelector('.ctx-count') || {}).textContent || '', empty: (document.querySelector('.spatial-empty-t') || {}).textContent || '' })); };
  out.ptTyping = { ferro: await ptTyped('ferro'), terra: await ptTyped('terra'), xyzzy: await ptTyped('xyzzy') };
  if (ALL_COUNT.test(out.ptTyping.ferro.count)) errors.push('pt: typing "ferro" did not filter the canvas: ' + JSON.stringify(out.ptTyping.ferro));
  if (!ALL_COUNT.test(out.ptTyping.terra.count) || out.ptTyping.terra.empty) errors.push('pt: typing "terra" changed the canvas: ' + JSON.stringify(out.ptTyping.terra));
  if (out.ptTyping.xyzzy.empty !== 'Nada encontrado para \u201cxyzzy\u201d') errors.push('pt: typing "xyzzy" did not say nothing matches: ' + JSON.stringify(out.ptTyping.xyzzy));
  await page.locator('.search-wrap input').fill('');
  // The landings in Portuguese, from a selected title.
  const ptBox = page.locator('.search-wrap input');
  const ptAsk = async (q) => { await ptBox.click(); await ptBox.fill(''); await ptBox.type(q); await page.waitForTimeout(150); };
  out.ptLandings = {};
  for (const [q, kind, card] of [['terra-10005', 'earth', 'Deadpool & Wolverine'], ['linha do tempo sagrada', 'earth', 'Olhos de Wakanda']]) {
    await ptAsk('olhos'); await page.locator('.ss-item[data-kind="title"]', { hasText: 'Olhos de Wakanda' }).first().click(); await page.waitForTimeout(900);
    await ptAsk(q); await page.locator('.ss-item[data-kind="' + kind + '"]').first().click(); await page.waitForTimeout(1400);
    const l = out.ptLandings[q] = await page.evaluate((card) => {
      const c = [...document.querySelectorAll('.card')].find(x => (x.querySelector('.card-title') || x).textContent.indexOf(card) !== -1), r = c && c.getBoundingClientRect();
      return { value: document.querySelector('.search-wrap input').value, url: location.pathname + location.search, selected: (document.querySelector('.card.selected .card-title') || {}).textContent || '', drawer: (document.querySelector('.drawer.open .drawer-title') || {}).textContent || '', seen: !!r && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight };
    }, card);
    if (l.value || l.selected || l.drawer || l.url.indexOf('/titulos/') !== -1 || l.url.indexOf('/titles/') !== -1) errors.push('pt: picking "' + q + '" selected or opened a title, or kept the text: ' + JSON.stringify(l));
    if (!l.seen) errors.push('pt: picking "' + q + '" did not bring ' + card + ' on screen');
  }
  out.ptErrors = errors; await ctx.close();
  // mobile
  ({ ctx, page, errors } = await ctxPage(browser, { viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true }, ART + SEED));
  await page.goto('http://127.0.0.1:' + QA_PORT + '/'); await require('./ready').appReady(page);
  await page.locator('.m-search-btn').click().catch(() => {}); await page.waitForTimeout(150);
  const mb = page.locator('.m-searchbar input');
  await mb.tap(); await mb.type('tom'); await page.waitForTimeout(300);
  out.mPop = await page.evaluate(() => { const p = document.querySelector('.ss-pop'); if (!p) return null; const r = p.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), vw: innerWidth, n: p.querySelectorAll('.ss-item').length }; });
  await page.screenshot({ path: path.join(S, 'shots', 'suggest-m390-tom.png'), clip: { x: 0, y: 0, width: 390, height: 600 } });
  await page.locator('.ss-item').first().tap(); await page.waitForTimeout(500);
  out.mPick = { value: await mb.inputValue(), rows: await page.locator('.m-lrow-open').count(), open: await page.locator('.ss-pop').count() };
  await mb.fill(''); await mb.type('wakanda'); await page.waitForTimeout(300);
  await page.locator('.ss-item', { hasText: 'Forever' }).first().tap(); await page.waitForTimeout(800);
  out.mTitle = { sheet: await page.evaluate(() => (document.querySelector('.m-sh-title, .m-sheet h2, [class*="sheet"] h2') || {}).textContent || null), focus: await page.evaluate(() => document.activeElement.tagName) };
  // An Earth on the phone: the phone Multiverse on its lane, nothing
  // selected and no sheet, from the title just opened.
  await page.keyboard.press('Escape').catch(() => {}); await page.waitForTimeout(300);
  if (!(await mb.isVisible())) { await page.locator('.m-search-btn').tap(); await page.waitForTimeout(300); }
  await mb.tap(); await mb.fill(''); await mb.type('10005'); await page.waitForTimeout(300);
  await page.locator('.ss-item[data-kind="earth"]').first().tap(); await page.waitForTimeout(1500);
  out.mEarth = await page.evaluate(() => {
    const c = [...document.querySelectorAll('.card')].find(x => x.textContent.indexOf('Deadpool') !== -1), r = c && c.getBoundingClientRect();
    return { url: location.pathname + location.search, value: document.querySelector('.m-searchbar input') ? document.querySelector('.m-searchbar input').value : null, card: r ? [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] : null };
  });
  if (out.mEarth.url.indexOf('/titles/') !== -1) errors.push('phone: picking Earth-10005 opened a title: ' + JSON.stringify(out.mEarth));
  if (!out.mEarth.card || out.mEarth.card[2] < 0 || out.mEarth.card[0] > 390 || out.mEarth.card[3] < 0 || out.mEarth.card[1] > 760) errors.push('phone: picking Earth-10005 did not bring Deadpool & Wolverine on screen: ' + JSON.stringify(out.mEarth));
  // Then a turning point from there, where only the pick moves the camera.
  await mb.tap(); await mb.fill(''); await mb.type('battle of new york'); await page.waitForTimeout(300);
  await page.locator('.ss-item[data-kind="moment"]').first().tap(); await page.waitForTimeout(1500);
  out.mBattle = await page.evaluate(() => {
    const c = [...document.querySelectorAll('.card')].find(x => /^The Avengers$/.test(((x.querySelector('.card-title') || x).textContent || '').trim())), r = c && c.getBoundingClientRect();
    return { url: location.pathname + location.search, card: r ? [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] : null };
  });
  if (out.mBattle.url.indexOf('/titles/') !== -1 || !out.mBattle.card || out.mBattle.card[2] < 0 || out.mBattle.card[0] > 390 || out.mBattle.card[3] < 0 || out.mBattle.card[1] > 760) errors.push('phone: picking The Battle of New York did not bring The Avengers on screen: ' + JSON.stringify(out.mBattle));
  // Its card opens below The Avengers (phones have no era layer), and a
  // Nexus event's card as a tap on its seal opens it (Andre, 2026-12-14).
  await page.waitForTimeout(800);
  out.mBattleCard = await page.evaluate(() => (document.querySelector('.turn-tap-card') || {}).textContent || '');
  if (out.mBattleCard.indexOf('The Battle of New York') === -1) errors.push('phone: picking The Battle of New York did not open its card: ' + JSON.stringify(out.mBattleCard));
  await page.screenshot({ path: path.join(S, 'shots', 'suggest-m390-battle.png'), clip: { x: 0, y: 0, width: 390, height: 760 } });
  await mb.tap(); await mb.fill(''); await mb.type('loki escapes'); await page.waitForTimeout(300);
  await page.locator('.ss-item[data-kind="moment"]').first().tap(); await page.waitForTimeout(2300);
  out.mNexusCard = await page.evaluate(() => (document.querySelector('.nexus-tap-card') || {}).textContent || '');
  if (out.mNexusCard.indexOf('Tap to follow') === -1) errors.push('phone: picking The 2012 Loki escapes did not open its Nexus card: ' + JSON.stringify(out.mNexusCard));
  await page.screenshot({ path: path.join(S, 'shots', 'suggest-m390-nexus.png'), clip: { x: 0, y: 0, width: 390, height: 760 } });
  // Its X, top right, closes it (Andre, 2026-12-14).
  await page.locator('.nexus-tap-x').tap(); await page.waitForTimeout(300);
  out.mCardClosed = await page.locator('.nexus-tap-card').count();
  if (out.mCardClosed) errors.push('phone: the X did not close the card');
  await page.screenshot({ path: path.join(S, 'shots', 'suggest-m390-earth10005.png'), clip: { x: 0, y: 0, width: 390, height: 760 } });
  out.mErrors = errors; await ctx.close();
  // Enter with typed text and no suggestion highlighted, on Guides (Notion
  // "Search: Enter on the Guides page does nothing"): Guides has nothing to
  // filter, so it opens Titles with that search, the text kept as the filter.
  // Then the same search with a person picked, below.
  for (const [label, opts, sel] of [['desktop', { viewport: { width: 1440, height: 900 } }, '.search-wrap input'], ['phone', { viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true }, '.m-searchbar input']]) {
    ({ ctx, page, errors } = await ctxPage(browser, opts, ART + SEED));
    await page.goto('http://127.0.0.1:' + QA_PORT + '/guides'); await require('./ready').appReady(page);
    if (label === 'phone') { await page.locator('.m-search-btn').click().catch(() => {}); await page.waitForTimeout(150); }
    const b = page.locator(sel);
    await b.click(); await b.type('peter parker'); await page.waitForTimeout(200);
    const before = await page.evaluate(() => location.pathname);
    await b.press('Enter'); await page.waitForTimeout(700);
    const r = await page.evaluate(() => ({ path: location.pathname, rows: document.querySelectorAll('[data-row-id]').length, guidesPage: document.querySelectorAll('.g-page').length, pop: document.querySelectorAll('.ss-pop').length, focus: document.activeElement.tagName }));
    r.before = before; r.value = await b.inputValue().catch(() => null);
    out[label + 'GuidesEnter'] = r;
    if (r.before !== '/guides') errors.push(label + ': the check did not start on Guides (' + r.before + ')');
    // Titles is /titles on every screen: Connections is the default view on
    // phones too since 2026-12-07 (Batch 9), so the list is always asked for.
    const want = '/titles';
    if (r.path !== want) errors.push(label + ': Enter on Guides left the address at ' + r.path + ', not ' + want);
    if (r.guidesPage) errors.push(label + ': the Guides page is still showing after Enter');
    if (r.value !== 'peter parker') errors.push(label + ': Enter on Guides did not keep the search as the filter (' + r.value + ')');
    if (!r.rows || r.rows > 30) errors.push(label + ': Titles shows ' + r.rows + ' rows for "peter parker"');
    if (r.pop) errors.push(label + ': the suggestions stayed open after Enter');
    // Picking Peter Parker from the suggestions on Guides pins him and opens
    // Titles on his titles (Andre, 2026-11-24): Guides shows nothing of a
    // pinned character. Keyboard on desktop, a tap on the phone.
    await page.goto('http://127.0.0.1:' + QA_PORT + '/guides'); await require('./ready').appReady(page);
    if (label === 'phone') { await page.locator('.m-search-btn').click().catch(() => {}); await page.waitForTimeout(150); }
    await b.click(); await b.type('peter parker'); await page.waitForTimeout(300);
    const first = await page.evaluate(() => (document.querySelector('.ss-item .ss-main') || {}).textContent);
    if (label === 'phone') await page.locator('.ss-item').first().tap();
    else { await b.press('ArrowDown'); await b.press('Enter'); }
    await page.waitForTimeout(800);
    const p = await page.evaluate(() => ({ address: location.pathname + location.search, guidesPage: document.querySelectorAll('.g-page').length, rows: document.querySelectorAll('[data-row-id]').length, card: (document.querySelector('.char-card') || {}).textContent || null }));
    p.first = first; p.value = await b.inputValue().catch(() => null);
    out[label + 'GuidesPick'] = p;
    const wantPick = label === 'phone' ? '/characters/peter' : '/characters/peter?view=list';
    if (p.first !== 'Peter Parker') errors.push(label + ': the first suggestion for "peter parker" is ' + p.first);
    if (p.address !== wantPick) errors.push(label + ': picking Peter Parker on Guides left the address at ' + p.address + ', not ' + wantPick);
    if (p.guidesPage) errors.push(label + ': the Guides page is still showing after picking Peter Parker');
    if (!p.rows) errors.push(label + ': Titles shows no rows after picking Peter Parker');
    // The typed text stays after a person pick, as after a title (Andre,
    // 2026-12-07: "The search field is still clearing out here when I select
    // a result from its dropdown").
    if (p.value !== 'peter parker') errors.push(label + ': picking a person did not keep "peter parker" in the box (' + p.value + ')');
    // A guide picked from the suggestions opens it and keeps the text too.
    await page.goto('http://127.0.0.1:' + QA_PORT + '/'); await require('./ready').appReady(page);
    if (label === 'phone') { await page.locator('.m-search-btn').click().catch(() => {}); await page.waitForTimeout(150); }
    await b.click(); await b.type('hulk'); await page.waitForTimeout(300);
    const gItem = page.locator('.ss-item[data-kind="guide"]', { hasText: 'Hulk' }).first();
    if (label === 'phone') await gItem.tap(); else await gItem.click();
    await page.waitForTimeout(900);
    const gp = { address: await page.evaluate(() => location.pathname), value: await b.inputValue().catch(() => null) };
    out[label + 'GuidePick'] = gp;
    if (!gp.address.endsWith('/guides/hulk')) errors.push(label + ': picking the Hulk guide left the address at ' + gp.address);
    if (gp.value !== 'hulk') errors.push(label + ': picking a guide did not keep "hulk" in the box (' + gp.value + ')');
    out[label + 'GuidesEnterErrors'] = errors; await ctx.close();
  }
  }
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message.split('\\n')[0]); process.exit(1); });
`);
