// Search's empty box and Explainers (Notion "Search: what the empty box
// shows" and "Search: find Explainers", Round 2 on "✅ 31 · Search"):
// - a first visit: no Recent heading, a few picks under each heading; a film
//   in theaters (IN_THEATERS_DAYS) still leads, then the next dated release
//   takes over (Andre, 2026-12-19: "Keep Doomsday a while")
//   (Explainers first, then Guides, two at most: Andre, 2026-12-26,
//   "Explainers should come before Guides on Search"), no full guide list;
// - Explainers: their own group right above Guides, matching their title in either
//   language and their Earths as key words ("838", with "matches Earth-838",
//   the typed part bold), title matches first; the Earth word alone is no key
//   word; picking one opens its page;
// - Recent: what was opened, newest first, two at most, kept on reload,
//   not repeated below; its X (and Delete) forgets it;
// - phones: the X shows without hover; Portuguese; dark and Large text shots.
// Round 3 (Andre, 2026-12-15): the empty box's Earth is Earth-10005; "earth"
// and "terra" list every Earth, and the Explainers that cover Earths; an
// Earth with no lane shows the poster of the title it opens (B), and picking
// it opens that title; "peter" lists the Explainers he's in, below the
// characters.
const QA_PORT = +process.env.PORT || 8187; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
const ART = "Object.defineProperty(window, 'MEDIA', { configurable: true, set(v) { v.posters = {}; this.__m = v; }, get() { return this.__m; } });";
const RECENT = 'mcu.searchRecent.v1';
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {};
  const items = page => page.evaluate(() => [...document.querySelectorAll('.ss-pop > li')].map(li => li.classList.contains('ss-head') ? '# ' + li.textContent : (li.hasAttribute('data-recent') ? 'R ' : '  ') + li.dataset.kind + ': ' + li.querySelector('.ss-main').textContent + ' | ' + li.querySelector('.ss-sub').textContent + (li.querySelector('.ss-count') ? ' | ' + li.querySelector('.ss-count').textContent : '')));
  const heads = list => list.filter(x => x.startsWith('# ')).map(x => x.slice(2));
  const under = (list, h) => { const i = list.indexOf('# ' + h); if (i === -1) return []; const rest = list.slice(i + 1); const j = rest.findIndex(x => x.startsWith('# ')); return j === -1 ? rest : rest.slice(0, j); };
  const tr = (page, k, v) => page.evaluate(([k, v]) => window.MCU_I18N.tr(k, v), [k, v]);

  // Desktop, English, first visit, on a fixed day: 2026-12-30, twelve days
  // after Avengers: Doomsday came out, inside IN_THEATERS_DAYS
  // (src/lib/in-theaters.ts), so it still leads as the next release
  // (Andre, 2026-12-19: "Keep Doomsday a while").
  let { ctx, page, errors } = await ctxPage(browser, { viewport: { width: 1440, height: 900 }, locale: 'en-US' }, ART + SEED);
  await page.clock.setFixedTime(new Date('2026-12-30T12:00:00'));
  await page.goto('http://127.0.0.1:' + QA_PORT + '/'); await require('./ready').appReady(page);
  const box = page.locator('.search-wrap input');
  const ask = async (q) => { await box.click(); await box.fill(''); if (q) await box.type(q); await page.waitForTimeout(200); return items(page); };
  out.first = await ask('');
  const want = ['Explainers', 'Guides', 'Titles', 'Characters', 'Earths', 'Eras and Sagas', 'Turning points and Nexus events'];
  if (heads(out.first).join('|') !== want.join('|')) errors.push('first visit: the empty box headings are ' + JSON.stringify(heads(out.first)));
  const guides = under(out.first, 'Guides');
  if (!guides.length || guides.length > 2) errors.push('first visit: ' + guides.length + ' guides in the empty box, expected one or two');
  if (!/Catch up before Avengers: Doomsday/.test(guides[0] || '')) errors.push('first visit: the first guide is not the one for the next release: ' + guides[0]);
  if (under(out.first, 'Explainers').length !== 1) errors.push('first visit: expected the newest Explainer alone: ' + JSON.stringify(under(out.first, 'Explainers')));
  if (!/· \\d+ min read$/.test(under(out.first, 'Explainers')[0] || '')) errors.push('first visit: the Explainer row does not say its reading time: ' + under(out.first, 'Explainers')[0]);
  const titles = under(out.first, 'Titles');
  if (!/Avengers: Doomsday \\| Film · out /.test(titles[0] || '')) errors.push('first visit: the first title is not the next release, said as out: ' + titles[0]);
  if (titles.length !== 2) errors.push('first visit: expected the film in theaters and the next release: ' + JSON.stringify(titles));
  if (/Avengers: Doomsday/.test(titles[1] || '') || !/ · out /.test(titles[1] || '')) errors.push('first visit: the second title is not the next release after Doomsday: ' + titles[1]);
  if (!/Loki/.test(under(out.first, 'Characters')[0] || '')) errors.push('first visit: the character is not Loki (the next release\\'s, in the most titles): ' + JSON.stringify(under(out.first, 'Characters')));
  if (!/The Multiverse/.test(under(out.first, 'Eras and Sagas')[0] || '')) errors.push('first visit: the era is not the current one: ' + JSON.stringify(under(out.first, 'Eras and Sagas')));
  if (out.first.some(x => x.startsWith('R '))) errors.push('first visit: a Recent row is showing');
  const firstEarth = under(out.first, 'Earths');
  if (firstEarth.length !== 1 || !/^ {2}earth: Earth-10005 \| .* \| 1 title$/.test(firstEarth[0])) errors.push('first visit: the Earth is not Earth-10005 with its count: ' + JSON.stringify(firstEarth));
  await page.screenshot({ path: path.join(S, 'shots', 'searchempty-d1440-first.png'), clip: { x: 0, y: 0, width: 1440, height: 900 } });

  // Past the window (2027-01-20, 33 days on): the next dated release takes
  // over the guide, the first title and the character.
  {
    const late = await ctxPage(browser, { viewport: { width: 1440, height: 900 }, locale: 'en-US' }, ART + SEED);
    await late.page.clock.setFixedTime(new Date('2027-01-20T12:00:00'));
    await late.page.goto('http://127.0.0.1:' + QA_PORT + '/'); await require('./ready').appReady(late.page);
    const lbox = late.page.locator('.search-wrap input');
    await lbox.click(); await late.page.waitForTimeout(250);
    out.late = await items(late.page);
    const lt = under(out.late, 'Titles');
    out.lateNext = await late.page.evaluate(() => {
      const I = window.MCU_I18N, day = t => I.releaseDay(t) || t.release || '';
      const next = window.TITLES.filter(t => /^\d{4}-\d{2}-\d{2}$/.test(day(t)) && day(t) > '2027-01-20').sort((a, b) => day(a).localeCompare(day(b)))[0];
      return next ? I.titleName(next) : null;
    });
    if (/Avengers: Doomsday/.test(lt[0] || '')) errors.push('past the window: Avengers: Doomsday still leads the titles: ' + JSON.stringify(lt));
    if (out.lateNext && !(lt[0] || '').includes(out.lateNext + ' |')) errors.push('past the window: the first title is not the next dated release (' + out.lateNext + '): ' + JSON.stringify(lt));
    if (/Catch up before Avengers: Doomsday/.test(under(out.late, 'Guides')[0] || '')) errors.push('past the window: the Doomsday guide still leads: ' + JSON.stringify(under(out.late, 'Guides')));
    errors.push(...late.errors.map(e => 'past the window: ' + e));
    await late.ctx.close();
  }

  // Explainers: title in either language, key words, ranking.
  out.multi = await ask('multiverse');
  if (!/^ {2}explainer: The Multiverse, explained \\| Explainer · 8 min read$/.test(under(out.multi, 'Explainers')[0] || '')) errors.push('"multiverse": no title match under Explainers: ' + JSON.stringify(out.multi));
  if (heads(out.multi).indexOf('Explainers') !== 0 || heads(out.multi).indexOf('Guides') !== 1) errors.push('"multiverse": Explainers is not first, right above Guides: ' + JSON.stringify(heads(out.multi)));
  // The word itself, and a character with a guide of their own: Explainers
  // found only through the character stay below the characters, and the
  // guides follow them.
  for (const q of ['guide', 'loki', 'thor', 'wanda', 'spider']) {
    const h = heads(out['order_' + q] = await ask(q)), e = h.indexOf('Explainers'), g = h.indexOf('Guides');
    if (g !== -1 && e > g) errors.push('"' + q + '": Guides come before Explainers: ' + JSON.stringify(h));
    if ((q === 'guide' || q === 'loki') && (e !== 0 || g !== 1)) errors.push('"' + q + '": expected Explainers, then Guides: ' + JSON.stringify(h));
  }
  out.multiverso = await ask('multiverso');
  if (!under(out.multiverso, 'Explainers').some(x => x.includes('The Multiverse, explained'))) errors.push('"multiverso": the Portuguese title does not find it');
  out.k838 = await ask('838');
  if (heads(out.k838).join('|') !== 'Explainers|Earths') errors.push('"838": expected Explainers above Earths: ' + JSON.stringify(heads(out.k838)));
  if (!['A comprehensive guide to Marvel’s Earths', 'The Multiverse, explained'].every(n => under(out.k838, 'Explainers').some(x => x.includes(n + ' | Explainer · matches Earth-838')))) errors.push('"838": no key-word row saying why: ' + JSON.stringify(out.k838));
  out.bold = await page.evaluate(() => (document.querySelector('.ss-item[data-kind="explainer"] .ss-sub b') || {}).textContent || '');
  if (out.bold !== '838') errors.push('"838": the typed part is not bold in the hint (' + out.bold + ')');
  out.earth = await ask('earth');
  // The kind's word leads with an Earth, the Sacred Timeline (Andre,
  // 2026-12-15: "Open an Earth"), then the Explainers that cover Earths, most
  // first ("shouldn't the Multiverse Explainer also appear on the
  // results?"), then More Earths: every Earth, those without a number too;
  // an Earth with no lane shows its one title's poster (Round 3 · B).
  if (heads(out.earth).join('|') !== 'Earths|Explainers|More Earths' || !(out.earth[1] || '').startsWith('  earth: Sacred Timeline |')) errors.push('"earth": not the Sacred Timeline, then Explainers, then More Earths: ' + JSON.stringify(out.earth.slice(0, 6)));
  const ex = under(out.earth, 'Explainers');
  // Every Earth has the word in its title, so it leads, with its read time;
  // search lists two Explainers at most.
  if (!/^ {2}explainer: A comprehensive guide to Marvel’s Earths \|/.test(ex[0] || '') || !/^ {2}explainer: The Multiverse, explained \| Explainer · covers \d+ Earths$/.test(ex[1] || '') || ex.length !== 2) errors.push('"earth": the Explainers covering Earths are not listed, most first: ' + JSON.stringify(ex));
  if (under(await ask('ear'), 'Explainers').some(x => !x.includes('A comprehensive guide to Marvel’s Earths'))) errors.push('"ear" matched an Explainer as if it were the word');
  await ask('earth');
  out.posters = await page.evaluate(() => [...document.querySelectorAll('.ss-item[data-kind="earth"]')].filter(li => li.querySelector('.ss-dot') && li.querySelector('.poster')).map(li => li.querySelector('.ss-main').textContent));
  if (out.posters.join('|') !== 'Earth-838|Earth-96283|Earth-120703|The Void|An X-Men Earth|Earth-1127') errors.push('"earth": the posters are not on the no-lane Earths alone: ' + JSON.stringify(out.posters));
  const earths = under(out.earth, 'Earths').concat(under(out.earth, 'More Earths'));
  // The Earths outside the MCU are found by their names and numbers only
  // (Notion "Search: find Earths outside the MCU"): never under the word.
  const OUTSIDE = /(Earth|Terra)-(1610|65|928|688)\\b/;
  if (out.earth.some(x => OUTSIDE.test(x))) errors.push('"earth" lists an Earth outside the MCU: ' + JSON.stringify(out.earth));
  out.earthCount = earths.length;
  ['Sacred Timeline', 'What If…?', 'Earth-10005', 'Earth-838', 'Earth-96283', 'Earth-120703', 'The Void', 'An X-Men Earth', 'Earth-1127'].forEach(n => { if (!earths.some(x => x.startsWith('  earth: ' + n + ' |'))) errors.push('"earth": ' + n + ' is not listed: ' + JSON.stringify(earths)); });
  if (!/\| 1 title$/.test(earths.find(x => x.includes('Earth-838')) || '')) errors.push('"earth": Earth-838 does not say 1 title');
  out.earths = (await ask('earths')).filter(x => x.startsWith('  earth:')).length;
  if (out.earths !== out.earthCount) errors.push('"earths" lists ' + out.earths + ' Earths, "earth" ' + out.earthCount);
  if (under(await ask('earth-8'), 'Earths').length > 4) errors.push('"earth-8" lifted the cap too');
  // A person finds the Explainers they're in, below the characters, by data.
  out.peter = await ask('peter');
  if (!(out.peter[1] || '').startsWith('  character: Peter Parker')) errors.push('"peter": the first row is not Peter Parker: ' + JSON.stringify(out.peter.slice(0, 3)));
  if (heads(out.peter).indexOf('Explainers') !== heads(out.peter).indexOf('Characters') + 1) errors.push('"peter": Explainers are not right below Characters: ' + JSON.stringify(heads(out.peter)));
  if ((under(out.peter, 'Explainers')[0] || '').indexOf('Every Spider-Man in the MCU | Explainer · matches Peter Parker') === -1) errors.push('"peter": Every Spider-Man is not the first Explainer: ' + JSON.stringify(under(out.peter, 'Explainers')));
  out.peterParker = await ask('peter parker');
  if (!(out.peterParker[1] || '').startsWith('  character: Peter Parker') || !under(out.peterParker, 'Explainers').some(x => x.includes('Every Spider-Man'))) errors.push('"peter parker": ' + JSON.stringify(out.peterParker));
  if (under(await ask('quill'), 'Explainers').length) errors.push('"quill" lists an Explainer he is not in');
  await ask('838');
  await page.screenshot({ path: path.join(S, 'shots', 'searchempty-d1440-838.png'), clip: { x: 0, y: 0, width: 1440, height: 400 } });

  // Picking it opens its page, keeps the text, and lands in Recent.
  await page.locator('.ss-item[data-kind="explainer"]', { hasText: 'The Multiverse, explained' }).click(); await page.waitForTimeout(900);
  out.pick = await page.evaluate(() => ({ path: location.pathname, value: document.querySelector('.search-wrap input').value }));
  if (out.pick.path !== '/guides/multiverse-explained') errors.push('picking the Explainer left the address at ' + out.pick.path);
  if (out.pick.value !== '838') errors.push('picking the Explainer changed the box to "' + out.pick.value + '"');
  // A second pick, a title (Thunderbolts*), makes two recents, newest first.
  await ask('thunderbolts'); await page.locator('.ss-item[data-kind="title"]').first().click(); await page.waitForTimeout(900);
  out.stored = await page.evaluate(k => localStorage.getItem(k), RECENT);
  if (out.stored !== JSON.stringify(['t:thunderbolts', 'x:multiverse-explained'])) errors.push('Recent was stored as ' + out.stored);
  await page.reload(); await require('./ready').appReady(page);
  out.returning = await ask('');
  const rec = out.returning.filter(x => x.startsWith('R '));
  if (out.returning[0] !== '# Recent' || rec.length !== 2 || !rec[0].includes('Thunderbolts*') || !rec[1].includes('The Multiverse, explained')) errors.push('returning: Recent is not the two picks, newest first: ' + JSON.stringify(out.returning.slice(0, 4)));
  if (out.returning.filter(x => x.includes('The Multiverse, explained')).length > 1) errors.push('returning: a recent pick is repeated below');
  // The X: hidden until hover on desktop, then forgets that row and keeps
  // the box focused.
  const firstX = page.locator('.ss-item[data-recent] .ss-x').first();
  out.xIdle = await firstX.evaluate(x => getComputedStyle(x).opacity);
  await page.locator('.ss-item[data-recent]').first().hover(); await page.waitForTimeout(250);
  out.xHover = await firstX.evaluate(x => getComputedStyle(x).opacity);
  if (out.xIdle !== '0' || out.xHover !== '1') errors.push('desktop: the X is not shown on hover only (' + out.xIdle + ' / ' + out.xHover + ')');
  await page.screenshot({ path: path.join(S, 'shots', 'searchempty-d1440-recent.png'), clip: { x: 0, y: 0, width: 1440, height: 900 } });
  const pathBefore = await page.evaluate(() => location.pathname);
  await firstX.click(); await page.waitForTimeout(250);
  out.afterX = { list: (await items(page)).slice(0, 3), stored: await page.evaluate(k => localStorage.getItem(k), RECENT), focus: await page.evaluate(() => document.activeElement.tagName), path: await page.evaluate(() => location.pathname) };
  if (out.afterX.stored !== JSON.stringify(['x:multiverse-explained']) || out.afterX.list.filter(x => x.startsWith('R ')).length !== 1) errors.push('the X did not forget Thunderbolts*: ' + JSON.stringify(out.afterX));
  if (out.afterX.focus !== 'INPUT' || out.afterX.path !== pathBefore) errors.push('the X moved focus or navigated: ' + JSON.stringify(out.afterX));
  // Delete on the highlighted recent forgets it too: then it's plain A.
  await page.mouse.move(1300, 850); await page.waitForTimeout(100);
  // The row under the mouse may already be highlighted: step until the recent one is.
  for (let i = 0; i < 12 && !(await page.locator('.ss-item.on[data-recent]').count()); i++) await box.press('ArrowDown');
  await page.waitForTimeout(100);
  out.highlighted = await page.evaluate(() => ({ on: (document.querySelector('.ss-item.on .ss-main') || {}).textContent || null, focus: document.activeElement.tagName, open: document.querySelectorAll('.ss-pop').length }));
  await box.press('Delete'); await page.waitForTimeout(250);
  out.afterDelete = { heads: heads(await items(page)), stored: await page.evaluate(k => localStorage.getItem(k), RECENT) };
  if (out.afterDelete.stored !== null || out.afterDelete.heads[0] !== 'Explainers') errors.push('Delete did not forget the last recent: ' + JSON.stringify(out.afterDelete));
  // An Earth with no lane opens its one title, selected, and the box clears.
  await ask('the void'); await page.locator('.ss-item[data-kind="earth"]').first().click(); await page.waitForTimeout(900);
  out.voidPick = await page.evaluate(() => ({ path: location.pathname, value: document.querySelector('.search-wrap input').value }));
  if (out.voidPick.path !== '/titles/deadpool-3' || out.voidPick.value !== '') errors.push('picking The Void did not open Deadpool & Wolverine: ' + JSON.stringify(out.voidPick));
  out.errors = errors; await ctx.close();

  // Portuguese.
  ({ ctx, page, errors } = await ctxPage(browser, { viewport: { width: 1100, height: 900 }, locale: 'pt-BR' }, ART + SEED));
  await page.goto('http://127.0.0.1:' + QA_PORT + '/'); await require('./ready').appReady(page);
  const pbox = page.locator('.search-wrap input');
  const pask = async (q) => { await pbox.click(); await pbox.fill(''); if (q) await pbox.type(q); await page.waitForTimeout(200); return items(page); };
  out.ptFirst = await pask('');
  if (heads(out.ptFirst).slice(0, 3).join('|') !== 'Explicativos|Guias|Títulos') errors.push('pt: the empty box headings are ' + JSON.stringify(heads(out.ptFirst)));
  // The next release can be a film or a series (with this seed, since
  // 2026-12-17, Seu Amigão da Vizinhança's season 2).
  if (!/(Filme|Série) · estreia /.test(under(out.ptFirst, 'Títulos')[0] || '')) errors.push('pt: the next release does not say when it opens: ' + under(out.ptFirst, 'Títulos')[0]);
  out.ptMulti = await pask('multiverso');
  if (!under(out.ptMulti, 'Explicativos').some(x => x.includes('O Multiverso, explicado | Explicativo · 8 min de leitura'))) errors.push('pt: "multiverso" does not find O Multiverso, explicado: ' + JSON.stringify(out.ptMulti));
  out.ptTerraAll = await pask('terra');
  out.ptTerra = out.ptTerraAll.filter(x => x.startsWith('  earth:'));
  if (out.ptTerra.length < 12 || !out.ptTerra.some(x => /\| 1 título$/.test(x))) errors.push('pt: "terra" does not list every Earth: ' + JSON.stringify(out.ptTerra));
  if (out.ptTerraAll.concat(out.ptFirst).some(x => /Terra-(1610|65|928|688)\\b/.test(x))) errors.push('pt: "terra" or the empty box lists an Earth outside the MCU');
  if (heads(out.ptTerraAll).join('|') !== 'Terras|Explicativos|Mais Terras') errors.push('pt: "terra" headings are ' + JSON.stringify(heads(out.ptTerraAll)));
  if (!/Um guia completo das Terras da Marvel \|/.test(under(out.ptTerraAll, 'Explicativos')[0] || '') || !/O Multiverso, explicado \| Explicativo · fala de \d+ Terras$/.test(under(out.ptTerraAll, 'Explicativos')[1] || '')) errors.push('pt: "terra" does not list Todas as Terras, then O Multiverso, explicado: ' + JSON.stringify(under(out.ptTerraAll, 'Explicativos')));
  out.pt838 = await pask('terra-838');
  if (!under(out.pt838, 'Explicativos').some(x => x.includes('O Multiverso, explicado | Explicativo · fala de Terra-838'))) errors.push('pt: "terra-838" has no key-word row: ' + JSON.stringify(out.pt838));
  await page.locator('.ss-item[data-kind="explainer"]', { hasText: 'O Multiverso, explicado' }).click(); await page.waitForTimeout(900);
  out.ptPick = await page.evaluate(() => location.pathname);
  if (out.ptPick !== '/pt/guias/multiverso-explicado') errors.push('pt: picking the Explainer left the address at ' + out.ptPick);
  out.ptRecent = (await pask('')).slice(0, 2);
  if (out.ptRecent[0] !== '# Recentes') errors.push('pt: no Recentes heading: ' + JSON.stringify(out.ptRecent));
  await page.screenshot({ path: path.join(S, 'shots', 'searchempty-d1100-pt.png'), clip: { x: 0, y: 0, width: 1100, height: 900 } });
  out.ptErrors = errors; await ctx.close();

  // Phone: the X shows without hover, and taps forget; Dark; Large text.
  for (const [label, extra, scheme] of [['m390', '', 'light'], ['m390-dark-large', "localStorage.setItem('mcu.textSize.v1', 'large');", 'dark']]) {
    ({ ctx, page, errors } = await ctxPage(browser, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, colorScheme: scheme }, ART + SEED + "localStorage.setItem('" + RECENT + "', JSON.stringify(['c:yelena','t:thunderbolts']));" + extra));
    await page.goto('http://127.0.0.1:' + QA_PORT + '/'); await require('./ready').appReady(page);
    await page.locator('.m-search-btn').click().catch(() => {}); await page.waitForTimeout(200);
    const mb = page.locator('.m-searchbar input');
    await mb.tap(); await page.waitForTimeout(300);
    const r = out[label] = await page.evaluate(() => {
      const p = document.querySelector('.ss-pop'), pr = p && p.getBoundingClientRect();
      const x = document.querySelector('.ss-item[data-recent] .ss-x'), xr = x && x.getBoundingClientRect();
      const over = [...document.querySelectorAll('.ss-item')].filter(li => li.querySelector('.ss-main').scrollWidth > li.querySelector('.ss-main').clientWidth + 1 && !li.querySelector('.ss-main').classList.contains('truncate')).length;
      return { pop: pr ? [Math.round(pr.left), Math.round(pr.right)] : null, x: x ? getComputedStyle(x).opacity : null, xIn: !!xr && xr.right <= innerWidth, rows: [...document.querySelectorAll('.ss-pop > li')].slice(0, 4).map(li => li.textContent), over };
    });
    if (!r.pop || r.pop[0] < 0 || r.pop[1] > 390) errors.push(label + ': the list is off screen: ' + JSON.stringify(r));
    if (r.x !== '1' || !r.xIn) errors.push(label + ': the X is not showing on the phone: ' + JSON.stringify(r));
    if (!/Recent/.test(r.rows[0] || '') || !/Yelena Belova/.test(r.rows[1] || '')) errors.push(label + ': Recent is not on top: ' + JSON.stringify(r.rows));
    await page.screenshot({ path: path.join(S, 'shots', 'searchempty-' + label + '.png'), clip: { x: 0, y: 0, width: 390, height: 844 } });
    await page.locator('.ss-item[data-recent] .ss-x').first().tap(); await page.waitForTimeout(300);
    const left = await page.evaluate(k => localStorage.getItem(k), RECENT);
    if (left !== JSON.stringify(['t:thunderbolts'])) errors.push(label + ': tapping the X left Recent as ' + left);
    out[label + 'Errors'] = errors; await ctx.close();
  }
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message.split('\\n')[0]); process.exit(1); });
`);
