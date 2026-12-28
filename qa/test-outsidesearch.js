// Search's Outside the MCU group ("Outside the MCU, build 3"; Explorations,
// page 36, Round 3): Marvel's films and series made outside the MCU, the
// Earths they're set on and the people in them, as one last group.
// - It comes last, after every MCU match, and only for typed queries (never
//   the empty box).
// - A studio line's name ("x-men") lists every work in that line, and the
//   line itself as a row of its own ("Studio line · 13 films", a poster
//   stack), which opens its thread (Andre, 2026-12-20: "Studio lines and
//   it's thread panel should be searchable").
// - Three rows (four show in full), then "N more", which opens the rest in place, by keyboard
//   too, the highlight moving onto the first row it showed.
// - Enter never picks it over an MCU match ("demolidor" in Portuguese, with
//   Daredevil: Born Again); with no MCU match ("miles", "venom") it is all
//   there is, and Enter opens its first row.
// - A row calls window.MCU_openOutside(kind, id) (stubbed here: the panel
//   is app.tsx's own check), keeps the typed text and isn't kept in Recent.
// - Rows read like the MCU's: a work "<studio line> · <year>", a person
//   "<performer> · <first work>", an Earth its nickname. A character the MCU
//   has as its own (same: 'same', Charlie Cox's Matt) is not listed.
// Desktop 1440 in English and Portuguese, and a 390 phone.
const QA_PORT = +process.env.PORT || 8491; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
const ART = "Object.defineProperty(window, 'MEDIA', { configurable: true, set(v) { v.posters = {}; this.__m = v; }, get() { return this.__m; } });";
const STUB = "window.__opened = []; Object.defineProperty(window, 'MCU_openOutside', { configurable: true, get() { return (k, id) => { window.__opened.push(k + ':' + id); return true; }; }, set() {} });";
const PT = "localStorage.setItem('mcu.lang.v1', 'pt-BR');";
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {};
  const items = page => page.evaluate(() => [...document.querySelectorAll('.ss-pop > li')].map(li => li.classList.contains('ss-head') ? '# ' + li.textContent : (li.classList.contains('on') ? '> ' : '  ') + li.dataset.kind + ': ' + li.querySelector('.ss-main').textContent + ' | ' + li.querySelector('.ss-sub').textContent));
  const heads = list => list.filter(x => x.startsWith('# ')).map(x => x.slice(2));
  const under = (list, h) => { const i = list.indexOf('# ' + h); if (i === -1) return []; const rest = list.slice(i + 1); const j = rest.findIndex(x => x.startsWith('# ')); return j === -1 ? rest : rest.slice(0, j); };
  const opened = page => page.evaluate(() => window.__opened.slice());

  // Desktop, English.
  let { ctx, page, errors } = await ctxPage(browser, { viewport: { width: 1440, height: 900 }, locale: 'en-US' }, ART + SEED + STUB);
  await page.goto('http://127.0.0.1:' + QA_PORT + '/'); await require('./ready').appReady(page);
  let box = page.locator('.search-wrap input');
  const ask = async (q) => { await box.click(); await box.fill(''); if (q) await box.type(q); await page.waitForTimeout(200); return items(page); };
  const H = 'Outside the MCU';

  out.empty = await ask('');
  if (heads(out.empty).indexOf(H) !== -1) errors.push('the empty box shows Outside the MCU: ' + JSON.stringify(heads(out.empty)));

  // "x-men": the MCU's matches first, then the group: three rows and "N more".
  out.xmen = await ask('x-men');
  const xh = heads(out.xmen);
  if (xh[xh.length - 1] !== H || xh.length < 2) errors.push('"x-men": Outside the MCU is not the last group after the MCU matches: ' + JSON.stringify(xh));
  const xo = under(out.xmen, H);
  // The film named in full first, then the two lines the name matches.
  if (xo.length !== 4 || !/^ {2}outside-work: X-Men \\| Fox’s X-Men · 2000$/.test(xo[0]) || !/^ {2}outside-line: Fox’s X-Men \\| Studio line · 13 films$/.test(xo[1]) || !/^ {2}outside-line: Fox’s X-Men on TV \\| Studio line · 2 series$/.test(xo[2]) || !/^ {2}outside-more: (\\d+) more \\| $/.test(xo[3])) errors.push('"x-men": not the film, its two lines and a more row: ' + JSON.stringify(xo));
  out.xmenStack = await page.evaluate(() => [...document.querySelectorAll('.ss-item[data-kind="outside-line"] .o-stack')].map(s => [s.dataset.cards, Math.round(s.getBoundingClientRect().width)]));
  if (out.xmenStack.length !== 2 || out.xmenStack[0][0] !== '3' || out.xmenStack[1][0] !== '2' || out.xmenStack.some(x => x[1] !== 32)) errors.push('"x-men": the line rows have no 32px poster stack of their first works: ' + JSON.stringify(out.xmenStack));
  const more = +((xo[3] || '').match(/(\\d+) more/) || [0, 0])[1];
  // Keyboard: down to "N more", Enter opens the rest in place.
  const before = out.xmen.filter(x => !x.startsWith('# ')).length;
  for (let k = 0; k < before; k++) await box.press('ArrowDown');
  out.xmenOnMore = (await items(page)).find(x => x.startsWith('>'));
  if (!/outside-more/.test(out.xmenOnMore || '')) errors.push('"x-men": the more row is not reachable by keyboard: ' + out.xmenOnMore);
  out.moreAria = await page.evaluate(() => (document.querySelector('.ss-item[data-kind="outside-more"]') || { getAttribute: () => null }).getAttribute('aria-label'));
  if (!/^Show \\d+ more from outside the MCU$/.test(out.moreAria || '')) errors.push('"x-men": the more row has no spoken label: ' + out.moreAria);
  await box.press('Enter'); await page.waitForTimeout(200);
  out.xmenAll = await items(page);
  const xa = under(out.xmenAll, H);
  if (xa.length !== 3 + more || xa.some(x => /outside-more/.test(x))) errors.push('"x-men": "' + more + ' more" did not open the rest: ' + JSON.stringify(xa));
  if (!/^> outside-work: X2 \\|/.test(xa[3] || '')) errors.push('"x-men": the highlight is not on the first row the more row showed: ' + JSON.stringify(xa));
  // A studio line's name lists the whole line (Andre, 2026-12-19: "Match
  // line names"): all 13 of Fox's X-Men films, in release order.
  const foxXmen = xa.filter(x => /outside-work: .* \\| Fox’s X-Men · \\d{4}$/.test(x));
  out.xmenLine = foxXmen.length;
  if (foxXmen.length !== 13) errors.push('"x-men": ' + foxXmen.length + ' of Fox’s X-Men films listed, expected all 13: ' + JSON.stringify(xa));
  const years = foxXmen.map(x => +x.slice(-4));
  if (years.some((y, i) => i && y < years[i - 1])) errors.push('"x-men": the line is not in release order: ' + JSON.stringify(foxXmen));
  if ((await box.inputValue()) !== 'x-men' || !(await page.locator('.ss-pop').count())) errors.push('"x-men": opening the rest closed the list or changed the text');
  if ((await opened(page)).length) errors.push('"x-men": the more row opened a panel: ' + JSON.stringify(await opened(page)));
  // Enter with an MCU match (the X-Men title filters the canvas) never picks
  // an outside row.
  await ask('x-men'); await box.press('Enter'); await page.waitForTimeout(300);
  if ((await opened(page)).length) errors.push('"x-men": Enter opened an outside row over the MCU matches: ' + JSON.stringify(await opened(page)));
  // A new text starts closed again.
  out.xmenAgain = under(await ask('x-me'), H);
  if (!/outside-more/.test(out.xmenAgain[3] || '')) errors.push('"x-me": the group stayed open for a new text: ' + JSON.stringify(out.xmenAgain));
  await page.screenshot({ path: path.join(S, 'shots', 'outsidesearch-d1440-xmen.png'), clip: { x: 0, y: 0, width: 1440, height: 700 } });

  // "miles": no MCU match, so the group comes first, then the Explainer that
  // covers him (Notion "Explainers: link them from the title, character and
  // guide pages they cover", 2026-12-26), and Enter opens the group's
  // first row: Earth-1610, which opens Into the Spider-Verse.
  out.miles = await ask('miles');
  if (heads(out.miles).join('|') !== H + '|Explainers') errors.push('"miles": expected Outside the MCU, then the Explainer about him: ' + JSON.stringify(out.miles));
  if (!/^ {2}outside-earth: Earth-1610 \\| Miles Morales’s Earth$/.test(under(out.miles, H)[0] || '')) errors.push('"miles": Earth-1610 is not the first row: ' + JSON.stringify(out.miles));
  if (!under(out.miles, H).some(x => /^ {2}outside-char: Miles Morales \\| Shameik Moore · Spider-Man: Into the Spider-Verse$/.test(x))) errors.push('"miles": no Miles Morales row: ' + JSON.stringify(out.miles));
  await page.screenshot({ path: path.join(S, 'shots', 'outsidesearch-d1440-miles.png'), clip: { x: 0, y: 0, width: 1440, height: 500 } });
  await box.press('Enter'); await page.waitForTimeout(300);
  out.milesEnter = { opened: await opened(page), value: await box.inputValue(), open: await page.locator('.ss-pop').count(), recent: await page.evaluate(() => localStorage.getItem('mcu.searchRecent.v1')) };
  if (out.milesEnter.opened.join() !== 'work:into-the-spider-verse') errors.push('"miles": Enter did not open the first row: ' + JSON.stringify(out.milesEnter));
  if (out.milesEnter.value !== 'miles' || out.milesEnter.open) errors.push('"miles": the box did not keep its text and close: ' + JSON.stringify(out.milesEnter));
  if (out.milesEnter.recent) errors.push('"miles": an outside row went into Recent: ' + out.milesEnter.recent);

  // "sony's": both of Sony's lines lead, the shorter name first, and a line's
  // row opens its thread.
  out.sonys = under(await ask('sony’s'), H);
  if (!/^ {2}outside-line: Sony’s Spider-Man \\| Studio line · 5 films$/.test(out.sonys[0] || '') || !/^ {2}outside-line: Sony’s Spider-Man Universe \\| Studio line · 6 films and 1 series$/.test(out.sonys[1] || '')) errors.push('"sony’s": Sony’s two lines do not lead: ' + JSON.stringify(out.sonys));
  await page.locator('.ss-item[data-kind="outside-line"]').nth(1).click(); await page.waitForTimeout(300);
  out.sonysOpened = { opened: (await opened(page)).slice(-1)[0], value: await box.inputValue(), recent: await page.evaluate(() => localStorage.getItem('mcu.searchRecent.v1')) };
  if (out.sonysOpened.opened !== 'line:sony-spider-man-universe' || out.sonysOpened.value !== 'sony’s' || out.sonysOpened.recent) errors.push('"sony’s": clicking the line did not open its thread (or went into Recent): ' + JSON.stringify(out.sonysOpened));

  // "venom": no MCU match; the film named in full first, then Eddie Brock,
  // then the Explainer that covers him.
  out.venom = await ask('venom');
  const vo = under(out.venom, H);
  if (heads(out.venom).join('|') !== H + '|Explainers' || !/^ {2}outside-work: Venom \\| Sony’s Spider-Man Universe · 2018$/.test(vo[0]) || !/^ {2}outside-char: Eddie Brock \\| Tom Hardy · Venom$/.test(vo[1] || '')) errors.push('"venom": ' + JSON.stringify(out.venom));
  // A click on a person's row opens their panel.
  await page.locator('.ss-item[data-kind="outside-char"]').first().click(); await page.waitForTimeout(300);
  if ((await opened(page)).slice(-1)[0] !== 'char:eddie-brock-hardy') errors.push('"venom": clicking Eddie Brock did not open his panel: ' + JSON.stringify(await opened(page)));

  // "wolverine": the MCU's title first; Hugh Jackman's Logan leads the group.
  out.wolverine = await ask('wolverine');
  const wh = heads(out.wolverine), wo = under(out.wolverine, H);
  if (wh[wh.length - 1] !== H || wh.length < 2) errors.push('"wolverine": the MCU matches are not first: ' + JSON.stringify(wh));
  if (!/^ {2}outside-char: Logan \\| Hugh Jackman · X-Men$/.test(wo[0] || '')) errors.push('"wolverine": Hugh Jackman\\'s Logan does not lead: ' + JSON.stringify(wo));
  const n0 = (await opened(page)).length;
  await box.press('Enter'); await page.waitForTimeout(300);
  if ((await opened(page)).length !== n0) errors.push('"wolverine": Enter opened an outside row over the MCU title');
  out.enErrors = errors; await ctx.close();

  // Desktop, Portuguese: "demolidor" finds the works by their Portuguese
  // names and Ben Affleck's Matt, but not Charlie Cox's (the MCU's own).
  ({ ctx, page, errors } = await ctxPage(browser, { viewport: { width: 1440, height: 900 }, locale: 'pt-BR' }, ART + SEED + STUB + PT));
  await page.goto('http://127.0.0.1:' + QA_PORT + '/'); await require('./ready').appReady(page);
  box = page.locator('.search-wrap input');
  out.demolidor = await ask('demolidor');
  const dh = heads(out.demolidor), dout = under(out.demolidor, 'Fora do MCU');
  if (dh[dh.length - 1] !== 'Fora do MCU' || dh[0] !== 'Títulos') errors.push('"demolidor": the MCU titles are not first, Fora do MCU last: ' + JSON.stringify(dh));
  if (!dout.some(x => /Matt Murdock \\| Ben Affleck · Demolidor: O Homem Sem Medo/.test(x))) errors.push('"demolidor": no Ben Affleck row: ' + JSON.stringify(dout));
  if (dout.some(x => /Charlie Cox/.test(x))) errors.push('"demolidor": the MCU\\'s own Matt is listed outside it: ' + JSON.stringify(dout));
  // Netflix's Daredevil is an MCU title (2026-12-27), so it isn't listed here.
  if (dout.some(x => /Netflix/.test(x))) errors.push('"demolidor": a Netflix series is listed outside the MCU: ' + JSON.stringify(dout));
  // "demolidor" also names a studio line ("Demolidor e Elektra da Fox"), so
  // its works come along (Andre, 2026-12-19: "Match line names"), and the
  // line itself: six rows, three shown, then "Mais 3". A fourth row alone
  // would show in full (ssOutsideGroup), never behind "Mais 1".
  if (dout.length !== 4 || !/^ {2}outside-line: Demolidor e Elektra da Fox \\| Linha de estúdio · 2 filmes$/.test(dout[2] || '') || !/outside-more: Mais 3/.test(dout[3] || '')) errors.push('"demolidor": expected Ben Affleck, Rex Smith, the line, then "Mais 3": ' + JSON.stringify(dout));
  await box.press('Enter'); await page.waitForTimeout(300);
  if ((await opened(page)).length) errors.push('"demolidor": Enter opened an outside row over the MCU titles: ' + JSON.stringify(await opened(page)));
  // "aranhaverso": a line named in Portuguese leads with its row.
  out.aranhaverso = under(await ask('aranhaverso'), 'Fora do MCU');
  if (!/^ {2}outside-line: .*\\| Linha de estúdio · /.test(out.aranhaverso[0] || '')) errors.push('"aranhaverso": the line does not lead: ' + JSON.stringify(out.aranhaverso));
  // The Earth word lists the MCU's Earths, not the outside ones.
  out.terra = heads(await ask('terra'));
  if (out.terra.indexOf('Fora do MCU') !== -1) errors.push('"terra": the outside Earths are listed: ' + JSON.stringify(out.terra));
  await ask('demolidor');
  await page.screenshot({ path: path.join(S, 'shots', 'outsidesearch-d1440-pt.png'), clip: { x: 0, y: 0, width: 1440, height: 700 } });
  out.ptErrors = errors; await ctx.close();

  // Phone: the same group in the phone's list, and a tap opens a row.
  ({ ctx, page, errors } = await ctxPage(browser, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, ART + SEED + STUB));
  await page.goto('http://127.0.0.1:' + QA_PORT + '/'); await require('./ready').appReady(page);
  await page.locator('.m-search-btn').click().catch(() => {}); await page.waitForTimeout(200);
  const mb = page.locator('.m-searchbar input');
  await mb.tap(); await mb.type('venom'); await page.waitForTimeout(300);
  out.phone = await page.evaluate(() => { const p = document.querySelector('.ss-pop'), r = p && p.getBoundingClientRect(); return { pop: r ? [Math.round(r.left), Math.round(r.right)] : null, heads: [...document.querySelectorAll('.ss-pop .ss-head')].map(h => h.textContent) }; });
  if (!out.phone.pop || out.phone.pop[0] < 0 || out.phone.pop[1] > 390 || out.phone.heads.join() !== 'Outside the MCU,Explainers') errors.push('phone: ' + JSON.stringify(out.phone));
  await page.screenshot({ path: path.join(S, 'shots', 'outsidesearch-m390-venom.png'), clip: { x: 0, y: 0, width: 390, height: 844 } });
  await page.locator('.ss-item[data-kind="outside-more"]').tap(); await page.waitForTimeout(200);
  out.phoneAll = await page.locator('.ss-item[data-kind^="outside-"]').count();
  if (out.phoneAll !== 5) errors.push('phone: tapping "2 more" left ' + out.phoneAll + ' rows');
  await page.locator('.ss-item[data-kind="outside-work"]').first().tap(); await page.waitForTimeout(300);
  if ((await opened(page)).join() !== 'work:venom-2018') errors.push('phone: tapping Venom did not open it: ' + JSON.stringify(await opened(page)));
  out.phoneErrors = errors; await ctx.close();

  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
})().catch(e => { console.error('FAIL', e.message.split('\\n')[0]); process.exit(1); });
`);
