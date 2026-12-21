// Search finds near matches (Notion "Search: find near matches ("xmen"
// finds X-Men, small typos, missing spaces and hyphens)", V7 Batch 3):
// - Spaces and punctuation don't count: "xmen" and "x men" list what "x-men"
//   lists (the MCU's X-Men and the Outside the MCU group, studio lines
//   included), "spiderman" what "spider-man" lists, and the bold marks the
//   letters matched in the shown name ("X-Men").
// - A typo still finds something: "avengrs" lists The Avengers, every row a
//   near match (data-near), the bold on "Avengers". A query that matches
//   exactly ("avengers") shows no near rows.
// - The Titles list's search follows the same rules: "spiderman" keeps the
//   rows "spider-man" keeps, the title's <mark> on "Spider-Man"; "avengrs"
//   keeps The Avengers.
// - Portuguese: "homemaranha" lists what "homem-aranha" lists; "vingadres"
//   finds Os Vingadores.
// - Short forms (Andre, 2026-12-20: "Build its picks"): "nwh" finds No Way
//   Home with "No Way Home" in bold, "dr strange" Doctor Strange, "gotg"
//   keeps Guardians of the Galaxy in the Titles list; in Portuguese "gdg"
//   finds Guardiões da Galáxia and "sem volta pra casa" Sem Volta para Casa.
//   "dd" bolds no letters inside a word.
// Desktop 1440, English and Portuguese.
const QA_PORT = +process.env.PORT || 8497; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
const ART = "Object.defineProperty(window, 'MEDIA', { configurable: true, set(v) { v.posters = {}; this.__m = v; }, get() { return this.__m; } });";
const PT = "localStorage.setItem('mcu.lang.v1', 'pt-BR');";
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {};
  const URL0 = 'http://127.0.0.1:' + QA_PORT;
  const items = page => page.evaluate(() => [...document.querySelectorAll('.ss-pop > li.ss-item')].map(li => ({
    row: li.dataset.kind + ': ' + li.querySelector('.ss-main').textContent + ' | ' + li.querySelector('.ss-sub').textContent,
    bold: [...li.querySelectorAll('.ss-main b')].map(b => b.textContent).join('|'),
    near: li.hasAttribute('data-near'),
  })));
  const rowsOf = list => list.map(x => x.row);
  const listRows = page => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-row-id]')].map(r => [r.getAttribute('data-row-id'), [...r.querySelectorAll('mark.hl')].map(m => m.textContent).join('|')])));

  // Desktop, English: the suggestions.
  let { ctx, page, errors } = await ctxPage(browser, { viewport: { width: 1440, height: 900 }, locale: 'en-US' }, ART + SEED);
  await page.goto(URL0 + '/'); await require('./ready').appReady(page);
  let box = page.locator('.search-wrap input');
  const ask = async (q) => { await box.click(); await box.fill(''); await box.type(q); await page.waitForTimeout(250); return items(page); };

  const hy = await ask('x-men');
  for (const q of ['xmen', 'x men']) {
    const got = await ask(q);
    out[q] = rowsOf(got);
    if (!got.length || JSON.stringify(rowsOf(got)) !== JSON.stringify(rowsOf(hy))) errors.push('"' + q + '" lists ' + JSON.stringify(rowsOf(got)) + ', not what "x-men" lists: ' + JSON.stringify(rowsOf(hy)));
    if (got.some(x => x.near)) errors.push('"' + q + '": exact matches marked near');
    const line = got.find(x => /^outside-line: Fox’s X-Men \\|/.test(x.row));
    if (!line) errors.push('"' + q + '": no Fox’s X-Men studio line row');
    const film = got.find(x => /^title: X-Men \\|/.test(x.row));
    if (!film || film.bold !== 'X-Men') errors.push('"' + q + '": the X-Men row does not bold "X-Men": ' + JSON.stringify(film));
  }
  const sm = await ask('spider-man'), sm2 = await ask('spiderman');
  out.spiderman = rowsOf(sm2);
  if (!sm2.length || JSON.stringify(rowsOf(sm2)) !== JSON.stringify(rowsOf(sm))) errors.push('"spiderman" lists ' + JSON.stringify(rowsOf(sm2)) + ', not what "spider-man" lists: ' + JSON.stringify(rowsOf(sm)));
  const hc = sm2.find(x => /^title: Spider-Man: Homecoming \\|/.test(x.row));
  if (!hc || hc.bold !== 'Spider-Man') errors.push('"spiderman": Homecoming does not bold "Spider-Man": ' + JSON.stringify(hc));

  const typo = await ask('avengrs');
  out.avengrs = typo;
  const av = typo.find(x => /^title: The Avengers \\|/.test(x.row));
  if (!av) errors.push('"avengrs" does not find The Avengers: ' + JSON.stringify(rowsOf(typo)));
  else if (av.bold !== 'Avengers') errors.push('"avengrs": The Avengers bolds "' + av.bold + '", not "Avengers"');
  if (!typo.length || typo.some(x => !x.near)) errors.push('"avengrs": not every row is a near match: ' + JSON.stringify(typo));
  const exact = await ask('avengers');
  if (!exact.length || exact.some(x => x.near)) errors.push('"avengers": near rows shown beside exact ones: ' + JSON.stringify(exact.filter(x => x.near)));
  // Short forms.
  const nwh = (await ask('nwh')).find(x => /^title: Spider-Man: No Way Home \\|/.test(x.row));
  if (!nwh || nwh.bold !== 'No Way Home') errors.push('"nwh": No Way Home not found with "No Way Home" in bold: ' + JSON.stringify(nwh));
  const drs = (await ask('dr strange')).find(x => /^title: Doctor Strange \\|/.test(x.row));
  if (!drs || drs.bold !== 'Doctor Strange') errors.push('"dr strange": Doctor Strange not found with its name in bold: ' + JSON.stringify(drs));
  const dd = await ask('dd');
  out.dd = dd;
  if (!dd.some(x => /Daredevil/.test(x.row)) || dd.some(x => x.bold && !/^(Daredevil|Demolidor|dd)/i.test(x.bold))) errors.push('"dd": not Daredevil, or letters bolded inside a word: ' + JSON.stringify(dd));
  // A short word gets no near matches ("thr" is not Thor).
  const short = await ask('thr');
  if (short.some(x => x.near)) errors.push('"thr": near matches for a word under five letters: ' + JSON.stringify(short));
  await box.fill(''); await box.press('Escape');

  // The Titles list's search, same rules.
  await page.goto(URL0 + '/titles'); await require('./ready').appReady(page);
  box = page.locator('.search-wrap input');
  const filter = async (q) => { await box.fill(q); await box.press('Escape'); await page.waitForTimeout(500); return listRows(page); };
  const l1 = await filter('spider-man'), l2 = await filter('spiderman');
  out.listSpiderman = Object.keys(l2);
  if (!Object.keys(l2).length || JSON.stringify(Object.keys(l2).sort()) !== JSON.stringify(Object.keys(l1).sort())) errors.push('list: "spiderman" keeps ' + JSON.stringify(Object.keys(l2)) + ', not the rows "spider-man" keeps: ' + JSON.stringify(Object.keys(l1)));
  if (l2['homecoming'] === undefined || l2['homecoming'].split('|').indexOf('Spider-Man') === -1) errors.push('list: Homecoming does not mark "Spider-Man" for "spiderman": ' + JSON.stringify(l2['homecoming']));
  const l3 = await filter('avengrs');
  out.listAvengrs = Object.keys(l3);
  if (l3['avengers'] === undefined) errors.push('list: "avengrs" does not keep The Avengers: ' + JSON.stringify(Object.keys(l3)));
  const l4 = await filter('x men');
  if (l4['x-men'] === undefined) errors.push('list: "x men" does not keep X-Men: ' + JSON.stringify(Object.keys(l4)));
  const l5 = await filter('gotg');
  out.listGotg = Object.keys(l5);
  if (l5['gotg'] === undefined || (l5['gotg'] || '').indexOf('Guardians of the Galaxy') === -1) errors.push('list: "gotg" does not keep Guardians of the Galaxy, marked: ' + JSON.stringify(l5));
  await ctx.close();

  // Portuguese.
  ({ ctx, page, errors: out.ptErrors } = await ctxPage(browser, { viewport: { width: 1440, height: 900 }, locale: 'pt-BR' }, ART + SEED + PT));
  await page.goto(URL0 + '/pt'); await require('./ready').appReady(page);
  box = page.locator('.search-wrap input');
  const ha = await ask('homem-aranha'), ha2 = await ask('homemaranha');
  out.homemaranha = rowsOf(ha2);
  if (!ha2.length || JSON.stringify(rowsOf(ha2)) !== JSON.stringify(rowsOf(ha))) out.ptErrors.push('"homemaranha" lists ' + JSON.stringify(rowsOf(ha2)) + ', not what "homem-aranha" lists: ' + JSON.stringify(rowsOf(ha)));
  const vg = await ask('vingadres');
  out.vingadres = vg;
  const ov = vg.find(x => /^title: Os Vingadores \\|/.test(x.row));
  const gdg = (await ask('gdg')).find(x => /^title: Guardiões da Galáxia \\|/.test(x.row));
  if (!gdg || gdg.bold !== 'Guardiões da Galáxia') out.ptErrors.push('"gdg": Guardiões da Galáxia not found with its name in bold: ' + JSON.stringify(gdg));
  const pra = (await ask('sem volta pra casa')).find(x => /^title: Homem-Aranha: Sem Volta para Casa \\|/.test(x.row));
  if (!pra || pra.bold !== 'Sem Volta para Casa') out.ptErrors.push('"sem volta pra casa": Sem Volta para Casa not found, "Sem Volta para Casa" in bold: ' + JSON.stringify(pra));
  if (!ov || !ov.near || ov.bold !== 'Vingadores') out.ptErrors.push('"vingadres" does not find Os Vingadores as a near match, "Vingadores" in bold: ' + JSON.stringify(rowsOf(vg)));
  await ctx.close();

  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
  const fail = errors.length || out.ptErrors.length;
  console.log(fail ? 'FAIL' : 'PASS');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
`);
