// Nexus events (Notion "Nexus events: build the approved design", 2026-12-12;
// the Figma board "Round 2 · v3", direction B): the two events and What If…?'s
// lane note, the node on each bridge where it leaves its card (22px, never
// under 16 on screen), its label and combined card, the split on a shared
// edge (mirrored in End to start), the turning point's (i), the phone stub
// and its card, the Details row (since "Turning points in Details", a row of
// its list of moments; test-moments has the rest), the seal on list posters, and
// the title pages' text, in English and Portuguese.
const QA_PORT = +process.env.PORT || 8188; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
const prefs = (sort, view, dir) => "localStorage.setItem('mcu.prefs.v1', JSON.stringify({ version: 1, viewMode: '" + (view === 'spatial' ? 'spatial' : 'list') + "', desktopView: '" + view + "', sort: '" + sort + "', sortDir: '" + (dir || 'asc') + "' }));";
const PT = "localStorage.setItem('mcu.lang.v1', 'pt-BR');";
// Where a node sits along its card's edge: 0 left, 1 right.
const along = (page, id) => page.evaluate((id) => {
  const n = document.querySelector('.nexus-node[data-nexus-node="' + id + '"]'), c = document.querySelector('.canvas .card[data-id="' + id + '"]');
  if (!n || !c) return null;
  const a = n.getBoundingClientRect(), b = c.getBoundingClientRect();
  return { f: Math.round(((a.left + a.right) / 2 - b.left) / b.width * 100) / 100, w: Math.round(a.width), dy: Math.round(Math.min(Math.abs((a.top + a.bottom) / 2 - b.top), Math.abs((a.top + a.bottom) / 2 - b.bottom))) };
}, id);
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}; globalThis.__o = out;
  const errors = [];
  const expect = (ok, msg) => { if (!ok) errors.push(msg); };

  // ---- The desktop Multiverse.
  {
    const { ctx, page, errors: pe } = await ctxPage(browser, DESKTOP, prefs('chrono', 'spatial'));
    await go(page);
    out.data = await page.evaluate(() => ({ ids: Object.keys(window.MCU_nexus.events).join(), loki2: window.MCU_nexus.of('loki-s2'), note: window.MCU_nexus.laneNote.join() }));
    expect(out.data.ids === 'endgame,loki-s1' && out.data.loki2 === null && out.data.note === 'what-if,what-if-s2,what-if-s3', 'two events and What If…?\\'s note, Loki season 2 out: ' + JSON.stringify(out.data));
    await page.locator('.time-dot[data-title="endgame"]').click(); await page.waitForTimeout(1400);
    out.endgame = await along(page, 'endgame');
    out.label = await page.evaluate(() => [...document.querySelectorAll('.nexus-note')].map(e => ({ t: e.textContent, glyph: !!e.querySelector('.nexus-glyph') })));
    out.nodeLabel = await page.getAttribute('.nexus-node[data-nexus-node="endgame"]', 'aria-label');
    expect(out.endgame && Math.abs(out.endgame.f - 0.5) < 0.04 && out.endgame.dy <= 2 && out.endgame.w >= 16, 'Endgame\\'s node sits on its edge, centered: ' + JSON.stringify(out.endgame));
    expect(out.nodeLabel === 'Nexus event', 'the node is named "Nexus event": ' + out.nodeLabel);
    expect(out.label.some(l => l.t === 'Nexus event · the 2012 Loki escapes' && l.glyph), 'the bridge label carries the glyph and "Nexus event · …": ' + JSON.stringify(out.label));
    // The node over the card (it straddles the edge), and its combined card.
    out.onTop = await page.evaluate(() => { const r = document.querySelector('.nexus-node[data-nexus-node="endgame"]').getBoundingClientRect(); const e = document.elementFromPoint((r.left + r.right) / 2, r.bottom - 3); return !!(e && e.closest('.nexus-node')); });
    expect(out.onTop, 'the node sits over the card, not under it');
    await page.hover('.nexus-node[data-nexus-node="endgame"]'); await page.waitForTimeout(300);
    out.card = await page.evaluate(() => (document.querySelector('.nexus-bridge-card') || {}).textContent || null);
    for (const s of ['Nexus event · The 2012 Loki escapes', 'A Loki from 2012 escapes with the Tesseract', 'Avengers: Endgame → Loki', 'The TVA gives it its name in Loki (2021).', 'Click to follow']) expect((out.card || '').includes(s), 'the node\\'s card says "' + s + '": ' + out.card);
    // While it's hovered, the other lines step back (Andre, 2026-12-12: "some
    // moments are getting a bit busy"): the connection lines and the other
    // bridges fade, its own bridge stays lit; they come back after.
    const fade = () => page.evaluate(() => ({ lines: [...document.querySelectorAll('.connection-layer')].map(e => getComputedStyle(e).opacity), bridges: Object.fromEntries([...document.querySelectorAll('.lane-tracks svg[data-path]')].filter(s => /^(loki-escapes|multiverse|tva-steps-in)$/.test(s.dataset.path)).map(s => [s.dataset.path, s.querySelector('path').style.strokeOpacity])) }));
    await page.waitForTimeout(400);
    out.fade = await fade();
    expect(out.fade.lines.length && out.fade.lines.every(o => +o < 0.2) && out.fade.bridges['loki-escapes'] === '1' && out.fade.bridges['multiverse'] === '0.2' && out.fade.bridges['tva-steps-in'] === '0.2', 'hovering the node fades the other lines: ' + JSON.stringify(out.fade));
    await page.mouse.move(5, 450); await page.waitForTimeout(600);
    out.unfade = await fade();
    expect(out.unfade.lines.every(o => o === '1') && out.unfade.bridges['multiverse'] === '0.9', 'the lines come back after: ' + JSON.stringify(out.unfade));
    // Focus opens it too.
    await page.focus('.nexus-node[data-nexus-node="endgame"]'); await page.waitForTimeout(200);
    out.focusCard = await page.evaluate(() => !!document.querySelector('.nexus-bridge-card'));
    expect(out.focusCard, 'focusing the node opens its card');
    // A click follows the bridge to Loki.
    await page.click('.nexus-node[data-nexus-node="endgame"]'); await page.waitForTimeout(1500);
    out.follow = await page.evaluate(() => { const r = document.querySelector('.canvas .card[data-id="loki-s1"]').getBoundingClientRect(); return { cx: Math.round((r.left + r.right) / 2), w: innerWidth }; });
    expect(Math.abs(out.follow.cx - out.follow.w / 2) < 80, 'a click follows the bridge to Loki: ' + JSON.stringify(out.follow));
    // Loki season 1: one bridge lands and one leaves through its bottom edge,
    // split into thirds; only the leaving one carries the node.
    out.loki = await along(page, 'loki-s1');
    expect(out.loki && Math.abs(out.loki.f - 0.67) < 0.05, 'the leaving bridge starts at the right third: ' + JSON.stringify(out.loki));
    // The turning point at Loki season 1 has the glyph, and its (i) the Nexus card.
    out.turn = await page.evaluate(() => { const t = document.querySelector('.era-turn[data-turn="5"]'); return t && { text: t.textContent, glyph: !!t.querySelector('.nexus-glyph') }; });
    expect(out.turn && out.turn.text === 'The multiverse opens · 2024' && out.turn.glyph, 'the turning point reads "The multiverse opens · 2024" with the glyph: ' + JSON.stringify(out.turn));
    await page.hover('.era-turn[data-turn="5"] .era-turn-info'); await page.waitForTimeout(700);
    out.turnCard = await page.evaluate(() => (document.querySelector('.turn-pop .nexus-card') || {}).textContent || null);
    expect(/At the end of the season, the Sacred Timeline branches without limit/.test(out.turnCard || '') && !/Click to follow/.test(out.turnCard || ''), 'its (i) opens the Nexus card: ' + out.turnCard);
    await page.mouse.move(5, 450); await page.waitForTimeout(300);
    // What If…?'s lane note, on its name.
    // (Keyboard focus: the name can sit under the edge cues at this view.)
    await page.keyboard.press('Shift'); await page.focus('.lane-note-name'); await page.waitForTimeout(700);
    out.laneNote = await page.evaluate(() => (document.querySelector('.nexus-lane-note') || {}).textContent || null);
    expect(/each episode branches/.test(out.laneNote || '') && /Peggy Carter taking the serum/.test(out.laneNote || ''), 'focusing What If…?\\'s name shows its lane note: ' + out.laneNote);
    await page.evaluate(() => document.activeElement && document.activeElement.blur()); await page.waitForTimeout(300);
    // Zoomed out, the node keeps a 16px floor.
    for (let i = 0; i < 4; i++) { await page.locator('.zoom-btn').first().click(); await page.waitForTimeout(350); }
    out.far = await along(page, 'endgame');
    out.scale = await page.evaluate(() => (document.querySelector('.zoom-val') || {}).textContent);
    expect(out.far && out.far.w >= 16, 'zoomed out (' + out.scale + '), the node is at least 16px: ' + JSON.stringify(out.far));
    expect(!pe.length, 'console errors (canvas): ' + pe.join(' | '));
    await ctx.close();
  }

  // ---- End to start mirrors the split.
  {
    const { ctx, page, errors: pe } = await ctxPage(browser, DESKTOP, prefs('chrono', 'spatial', 'desc'));
    await go(page);
    await page.locator('.time-dot[data-title="loki-s1"]').click(); await page.waitForTimeout(1400);
    out.lokiDesc = await along(page, 'loki-s1');
    expect(out.lokiDesc && Math.abs(out.lokiDesc.f - 0.33) < 0.05, 'End to start: the leaving bridge starts at the left third: ' + JSON.stringify(out.lokiDesc));
    expect(!pe.length, 'console errors (end to start): ' + pe.join(' | '));
    await ctx.close();
  }

  // ---- Details, Titles and a guide page, on desktop.
  {
    const { ctx, page, errors: pe } = await ctxPage(browser, DESKTOP, prefs('chrono', 'spatial'));
    await page.goto(URL + '?title=endgame'); await settle(page); await page.waitForTimeout(600);
    out.row = await page.evaluate(() => (document.querySelector('.drawer.open .td-moment[data-moment="nendgame"]') || {}).textContent || null);
    expect(out.row === 'The 2012 Loki escapesNexus event · 2012 · leads to Loki', 'Endgame\\'s Details row: ' + out.row);
    out.order = await page.evaluate(() => { const s = document.querySelector('.drawer.open .td-synopsis'), n = document.querySelector('.drawer.open .td-moments'); return !!(s && n && (s.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING)); });
    expect(out.order, 'the row comes after the synopsis');
    await page.click('.drawer.open .td-moment[data-moment="nendgame"]'); await page.waitForTimeout(2200);
    out.leads = await page.evaluate(() => ({ drawer: !!document.querySelector('.drawer.open'), card: (document.querySelector('.nexus-tap-card') || {}).textContent || '' }));
    expect(!out.leads.drawer && /The 2012 Loki escapes/.test(out.leads.card), 'the row closes Details and opens the Nexus card: ' + JSON.stringify(out.leads));
    await page.goto(URL + '?title=loki-s1'); await settle(page); await page.waitForTimeout(600);
    out.lokiRow = await page.evaluate(() => [...document.querySelectorAll('.drawer.open .td-moment')].map(b => b.textContent).join(' / '));
    expect(out.lokiRow === 'The multiverse opensTurning point · Nexus event · 2024', 'Loki\\'s row, one for both: ' + out.lokiRow);
    await page.goto(URL + '?title=what-if-s2'); await settle(page); await page.waitForTimeout(600);
    out.whatIf = await page.evaluate(() => (document.querySelector('.drawer.open .td-nexus') || {}).textContent || null);
    expect(/^Nexus event/.test(out.whatIf || '') && /Peggy Carter/.test(out.whatIf || '') && !/Leads to/.test(out.whatIf || ''), 'What If…? season 2 carries the lane note: ' + out.whatIf);
    await page.goto(URL + '?title=loki-s2'); await settle(page); await page.waitForTimeout(600);
    out.loki2 = await page.evaluate(() => !!document.querySelector('.drawer.open .td-nexus, .drawer.open .td-moments'));
    expect(!out.loki2, 'Loki season 2 has no Nexus row');
    // The Titles table: the seal bottom right on the two posters.
    await page.goto(URL + 'titles?sort=chrono'); await settle(page); await page.waitForTimeout(600);
    out.list = await page.evaluate(() => [...document.querySelectorAll('.dl-thumb .poster-nexus')].map(s => { const a = s.getBoundingClientRect(), b = s.parentElement.getBoundingClientRect(); return { id: s.dataset.nexus, label: s.getAttribute('aria-label'), w: Math.round(a.width), br: Math.round(b.right - a.right) <= 4 && Math.round(b.bottom - a.bottom) <= 4 }; }));
    expect(out.list.map(s => s.id).join() === 'endgame,loki-s1' && out.list.every(s => s.label === 'Nexus event' && s.w === 16 && s.br), 'the Titles table seals the two posters, 16px, bottom right: ' + JSON.stringify(out.list));
    // A guide page's steps carry it; its hero strip doesn't.
    const gid = await page.evaluate(() => (window.GUIDES.find(g => g.stops.some(s => s.id === 'endgame')) || {}).id);
    await page.goto(URL + 'guides/' + gid + '?view=list'); await settle(page); await page.waitForTimeout(800);
    out.guide = await page.evaluate(() => ({ steps: document.querySelectorAll('.g-thumb .poster-nexus').length, hero: document.querySelectorAll('.g-hstop .poster-nexus').length }));
    expect(out.guide.steps >= 1 && out.guide.hero === 0, 'guide ' + gid + ' page: the steps carry the seal, the hero strip none: ' + JSON.stringify(out.guide));
    // The same guide on Connections: its panel's stops.
    await page.goto(URL + 'guides/' + gid); await settle(page); await page.waitForTimeout(800);
    out.panel = await page.evaluate(() => document.querySelectorAll('.g-panel-stop .poster-nexus').length);
    expect(out.panel >= 1, 'guide ' + gid + ' panel: its stops carry the seal: ' + out.panel);
    expect(!pe.length, 'console errors (details): ' + pe.join(' | '));
    await ctx.close();
  }

  // ---- Phones, in Portuguese: the stub, its card, the Titles row, the sheet.
  for (const width of [375, 320]) {
    const { ctx, page, errors: pe } = await ctxPage(browser, { ...MOBILE, viewport: { width, height: 740 } }, prefs('chrono', 'spatial') + PT);
    await go(page);
    await page.goto(URL + 'pt?view=spatial&sort=chrono'); await settle(page); await page.waitForTimeout(800);
    // Bring Endgame to the middle with one-finger drags.
    await page.evaluate(async () => {
      const el = document.querySelector('.viewport');
      const pan = async (dx) => {
        const x0 = 180, y0 = 420, mk = (x) => new Touch({ identifier: 1, target: el, clientX: x, clientY: y0 });
        const fire = (t, x) => el.dispatchEvent(new TouchEvent(t, { bubbles: true, cancelable: true, touches: t === 'touchend' ? [] : [mk(x)], changedTouches: [mk(x)] }));
        fire('touchstart', x0);
        for (let i = 1; i <= 12; i++) { await new Promise(q => setTimeout(q, 30)); fire('touchmove', x0 + dx * i / 12); }
        for (let i = 0; i < 4; i++) { await new Promise(q => setTimeout(q, 30)); fire('touchmove', x0 + dx); }
        fire('touchend', x0 + dx);
      };
      const at = () => { const r = document.querySelector('.nexus-node[data-nexus-node="endgame"]').getBoundingClientRect(); return (r.left + r.right) / 2; };
      for (let i = 0; i < 40 && Math.abs(at() - innerWidth / 2) > 15; i++) { await pan(Math.max(-300, Math.min(300, innerWidth / 2 - at()))); await new Promise(q => setTimeout(q, 250)); }
    });
    out['phone' + width] = await page.evaluate(() => {
      const n = document.querySelector('.nexus-node[data-nexus-node="endgame"]'), r = n.getBoundingClientRect(), seal = n.querySelector('.nexus-seal').getBoundingClientRect();
      const stub = [...document.querySelectorAll('.lane-note')].find(e => /↑/.test(e.textContent));
      return { hit: Math.round(r.width), seal: Math.round(seal.width), mid: Math.round((r.left + r.right) / 2), stub: stub && stub.textContent, stubShown: !!(stub && !stub.dataset.hidden) };
    });
    const ph = out['phone' + width];
    expect(ph.hit === 44 && ph.seal === 18, width + ': an 18px node with a 44px tap target: ' + JSON.stringify(ph));
    expect(ph.stub === '↑ o Loki de 2012 escapa' && ph.stubShown, width + ': the stub\\'s label shows with its arrow: ' + JSON.stringify(ph));
    await page.click('.nexus-node[data-nexus-node="endgame"]'); await page.waitForTimeout(400);
    out['tap' + width] = await page.evaluate(() => {
      const c = document.querySelector('.nexus-tap-card'), bar = document.querySelector('.p-timebar');
      if (!c) return null;
      const r = c.getBoundingClientRect();
      return { text: c.textContent, inside: r.left >= 0 && r.right <= innerWidth && r.bottom <= bar.getBoundingClientRect().top };
    });
    const tp = out['tap' + width];
    expect(tp && /Toque para seguir/.test(tp.text) && /Um Loki de 2012 escapa com o Tesserato/.test(tp.text) && /A AVT dá esse nome a ele em Loki \\(2021\\)/.test(tp.text) && tp.inside, width + ': a tap opens the card above the time bar: ' + JSON.stringify(tp));
    await page.click('.nexus-tap-card'); await page.waitForTimeout(1500);
    out['tapGo' + width] = await page.evaluate(() => { const r = document.querySelector('.canvas .card[data-id="loki-s1"]').getBoundingClientRect(); return { mid: Math.round((r.left + r.right) / 2), w: innerWidth, open: !!document.querySelector('.nexus-tap-card') }; });
    const tg = out['tapGo' + width];
    expect(Math.abs(tg.mid - tg.w / 2) < 30 && !tg.open, width + ': "Toque para seguir" goes to Loki: ' + JSON.stringify(tg));
    // The Titles row and the sheet.
    await page.goto(URL + 'pt/titulos?sort=chrono'); await settle(page); await page.waitForTimeout(700);
    out['rows' + width] = await page.evaluate(() => [...document.querySelectorAll('.m-lthumb .poster-nexus')].map(s => s.dataset.nexus + ':' + s.getAttribute('aria-label')).join());
    expect(out['rows' + width] === 'endgame:Evento Nexus,loki-s1:Evento Nexus', width + ': the phone rows seal the two posters: ' + out['rows' + width]);
    await page.locator('.m-lrow:has(.poster-nexus[data-nexus="endgame"]) .m-lrow-open').click(); await page.waitForTimeout(800);
    out['sheet' + width] = await page.evaluate(() => (document.querySelector('.m-sheet .td-moment[data-moment="nendgame"]') || {}).textContent || null);
    expect(out['sheet' + width] === 'O Loki de 2012 escapaEvento Nexus · 2012 · leva a Loki', width + ': the sheet\\'s row in Portuguese: ' + out['sheet' + width]);
    expect(!pe.length, 'console errors (phone ' + width + '): ' + pe.join(' | '));
    await ctx.close();
  }

  // ---- The title pages' text, for search.
  {
    const { ctx, page } = await ctxPage(browser, DESKTOP, '');
    const text = async (p) => { const r = await page.request.get(URL + p); const h = await r.text(); const m = h.match(/<article id="mcu-page-text"[^>]*>([\\s\\S]*?)<\\/article>/); return m ? m[1] : ''; };
    out.pages = { endgame: await text('titles/endgame'), whatIf: await text('titles/what-if'), pt: await text('pt/titulos/vingadores-ultimato'), loki2: await text('titles/loki-s2') };
    expect(/<h2>Nexus event · 2012<\\/h2><p>A Loki from 2012 escapes with the Tesseract[^<]*The TVA gives it its name in Loki \\(2021\\)\\.<\\/p>/.test(out.pages.endgame) && /Leads to <a href="\\/titles\\/loki-s1">/.test(out.pages.endgame), 'Endgame\\'s page carries its Nexus event');
    expect(/<h2>Nexus event<\\/h2><p>Each episode branches off the Sacred Timeline/.test(out.pages.whatIf), 'What If…?\\'s page carries the lane note');
    expect(/<h2>Evento Nexus · 2012<\\/h2><p>Um Loki de 2012 escapa/.test(out.pages.pt), 'the Portuguese page says "Evento Nexus"');
    expect(out.pages.loki2 && !/Nexus/.test(out.pages.loki2), 'Loki season 2\\'s page has none');
    for (const k of Object.keys(out.pages)) out.pages[k] = out.pages[k].length;
    await ctx.close();
  }

  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
  if (errors.length) { console.error('FAIL ' + errors.length + ' check(s)'); process.exit(1); }
})().catch(e => { console.error('FAIL', e.message.split('\\n')[0]); console.log(JSON.stringify(globalThis.__o, null, 1)); process.exit(1); });
`);
