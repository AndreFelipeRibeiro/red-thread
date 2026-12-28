// Video Snippets (Notion "Video Snippets: build the official clips on the
// turning point and Nexus event cards"; Andre's cuts, 2026-12-14): the clip
// full bleed at the top of the card; nothing loads until a card has been open
// 300 ms (a pointer passing over a turning point loads nothing); our own MP4,
// muted, looping, inline, out of reach of pointer and focus; the cover until
// it plays; the sound button where the card takes a click (it unmutes); the
// cover stays when a clip can't play; Reduce motion loads nothing; no snippet
// where there's no footage (The multiverse opens); English and Portuguese;
// the phone's Nexus card. The full screen button (Notion "Video Snippets: a
// full screen button on the clip"): bottom right with the sound button; a
// press puts the clip in full screen with the player's controls, sound on and
// the 1080p cut picked up at the same moment; leaving brings back the card's
// cut and the sound it had.
//
// The check doesn't depend on real playback (a Chromium build may have no
// H.264, or may already be playing): it fires the video's own "playing"
// event, and refuses one clip's file for the error path.
const QA_PORT = +process.env.PORT || 8483; // regress/quick give each check its own port
const base = require('fs').readFileSync(__dirname + '/test-jit2.js', 'utf8');
const head = base.slice(0, base.indexOf('(async () => {'));
eval(head + `
const prefs = "localStorage.setItem('mcu.prefs.v1', JSON.stringify({ version: 1, viewMode: 'spatial', desktopView: 'spatial', sort: 'chrono', sortDir: 'asc' }));";
const PT = "localStorage.setItem('mcu.lang.v1', 'pt-BR');";
async function snipPage(browser, opts, init) {
  const r = await ctxPage(browser, opts, init);
  r.mp4 = [];
  r.page.on('request', q => { if (/\\.mp4(\\?|$)/.test(q.url())) r.mp4.push(q.url().replace(/^.*\\//, '')); });
  return r;
}
const snip = (page, sel) => page.evaluate((sel) => {
  const s = document.querySelector(sel + ' .video-snippet');
  if (!s) return null;
  const card = s.parentElement.getBoundingClientRect(), r = s.getBoundingClientRect(), img = s.querySelector('img'), btn = s.querySelector('.video-snippet-sound'), v = s.querySelector('video');
  return { id: s.dataset.snippet, phase: s.dataset.phase, w: Math.round(r.width), h: Math.round(r.height), cardW: Math.round(card.width), top: Math.round(r.top - card.top), left: Math.round(r.left - card.left),
    radius: getComputedStyle(s).borderTopLeftRadius, cover: img && /\\.jpg$/.test(img.getAttribute('src')), coverShown: img && img.classList.contains('opacity-0') ? 0 : 1,
    video: v && { src: /\\.mp4$/.test(v.getAttribute('src')), muted: v.muted, loop: v.loop, inline: v.playsInline, auto: v.autoplay, tab: v.tabIndex, pe: getComputedStyle(v).pointerEvents, hidden: v.getAttribute('aria-hidden') },
    btn: btn && { label: btn.getAttribute('aria-label'), text: btn.textContent, pressed: btn.getAttribute('aria-pressed') } };
}, sel);
const playing = (page, sel) => page.evaluate((sel) => document.querySelector(sel + ' .video-snippet video').dispatchEvent(new Event('playing')), sel);
const openTurn = async (page, n, title) => {
  await page.locator('.time-dot[data-title="' + title + '"]').click(); await page.waitForTimeout(1400);
  // With Reduce motion, a jump can leave the pill under an edge chip until the
  // pointer moves over the map, which a real visitor's has to.
  await page.mouse.move(700, 300); await page.waitForTimeout(300);
  await page.hover('.era-turn[data-turn="' + n + '"] .era-turn-info');
};
(async () => {
  await new Promise(r => server.listen(QA_PORT, r));
  const browser = await chromium.launch();
  const out = {}; globalThis.__o = out;
  const errors = [];
  const expect = (ok, msg) => { if (!ok) errors.push(msg); };

  // ---- Desktop, English: the turning points and the Nexus card.
  {
    const { ctx, page, errors: pe, mp4 } = await snipPage(browser, DESKTOP, prefs);
    await go(page); await page.waitForTimeout(800);
    expect(mp4.length === 0, 'no clip loads with the page: ' + mp4.join());
    // A pointer passing over: the card opens at 120 ms and closes before 300.
    await openTurn(page, 1, 'avengers'); await page.waitForTimeout(190);
    out.pass = await snip(page, '.turn-pop');
    await page.mouse.move(5, 450); await page.waitForTimeout(900);
    expect(out.pass && out.pass.id === 'battle-of-new-york' && out.pass.cover && !out.pass.video, 'a passing pointer shows the cover only: ' + JSON.stringify(out.pass));
    expect(mp4.length === 0, 'a passing pointer loads no clip: ' + mp4.join());
    // Open and stay: the clip loads behind the cover after 300 ms.
    await page.hover('.era-turn[data-turn="1"] .era-turn-info'); await page.waitForTimeout(700);
    out.turn1 = await snip(page, '.turn-pop');
    const t1 = out.turn1;
    expect(t1 && t1.w === t1.cardW && t1.top === 0 && t1.left === 0 && Math.abs(t1.h - t1.w * 9 / 16) <= 1 && t1.radius === '8px', 'full bleed, 16:9, the popover\\'s corners: ' + JSON.stringify(t1));
    expect(t1 && t1.coverShown === (t1.phase === 'cover' ? 1 : 0), 'the still covers it until it plays: ' + JSON.stringify(t1));
    expect(t1 && t1.video && t1.video.src && t1.video.muted && t1.video.loop && t1.video.inline && t1.video.auto && t1.video.tab === -1 && t1.video.pe === 'none' && t1.video.hidden === 'true', 'our own clip, muted, looping, inline, out of reach: ' + JSON.stringify(t1 && t1.video));
    expect(mp4.length >= 1 && mp4.every(u => /^battle-of-new-york/.test(u)), 'the clip loads with the card: ' + mp4.join());
    expect(!!t1.btn === (t1.phase === 'playing'), 'the sound button only once it plays: ' + JSON.stringify(t1));
    // Playing: the cover fades, the sound button comes, muted; a press unmutes.
    await playing(page, '.turn-pop'); await page.waitForTimeout(400);
    out.play = await snip(page, '.turn-pop');
    expect(out.play.phase === 'playing' && out.play.coverShown === 0, 'the cover fades once it plays: ' + JSON.stringify(out.play));
    expect(out.play.btn && out.play.btn.label === 'Turn the sound on' && out.play.btn.text === 'Sound off' && out.play.btn.pressed === 'false', 'the sound button, off: ' + JSON.stringify(out.play.btn));
    await page.click('.turn-pop .video-snippet-sound'); await page.waitForTimeout(150);
    out.sound = await snip(page, '.turn-pop');
    expect(out.sound.video.muted === false && out.sound.btn.label === 'Turn the sound off' && out.sound.btn.text === 'Sound on' && out.sound.btn.pressed === 'true', 'a press turns the sound on: ' + JSON.stringify(out.sound));
    // Full screen: the button at the bottom right, with the sound button.
    out.fullBtn = await page.evaluate(() => { const b = document.querySelector('.turn-pop .video-snippet-full'), s = b && b.closest('.video-snippet').getBoundingClientRect(), r = b && b.getBoundingClientRect();
      return b && { label: b.getAttribute('aria-label'), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(s.right - r.right), bottom: Math.round(s.bottom - r.bottom) }; });
    expect(out.fullBtn && out.fullBtn.label === 'Full screen' && out.fullBtn.w === 24 && out.fullBtn.h === 24 && out.fullBtn.right === 10 && out.fullBtn.bottom === 10, 'the full screen button, bottom right: ' + JSON.stringify(out.fullBtn));
    // Sound off going in (the button turned it on above, so turn it off), on in full screen.
    await page.click('.turn-pop .video-snippet-sound'); await page.waitForTimeout(150);
    await page.evaluate(() => { document.querySelector('.turn-pop .video-snippet video').currentTime = 2; });
    await page.click('.turn-pop .video-snippet-full'); await page.waitForTimeout(900);
    // A player of its own on the page, not the card's video: the card can close under it.
    const fsState = () => page.evaluate(() => { const f = document.querySelector('.video-snippet-fullscreen'), v = document.querySelector('.turn-pop .video-snippet video');
      return { fs: !!f && document.fullscreenElement === f, src: f && f.getAttribute('src').replace(/^.*\\//, '').replace(/\\?.*$/, ''), muted: f && f.muted, controls: f && f.controls, fit: f && getComputedStyle(f).objectFit,
        card: !!document.querySelector('.turn-pop'), cardSrc: v && v.getAttribute('src').replace(/^.*\\//, ''), cardPaused: v && v.paused, cardMuted: v && v.muted, players: document.querySelectorAll('.video-snippet-fullscreen').length }; });
    out.full = await fsState();
    // The pointer is off the card now (the player is on the page): it stays open underneath.
    expect(out.full.fs && /-1080[-.]/.test(out.full.src) && out.full.muted === false && out.full.controls && out.full.fit === 'contain' && out.full.card && !/-1080/.test(out.full.cardSrc) && out.full.cardPaused, 'full screen: the 1080p cut, sound on, the player\\'s controls; the card waits: ' + JSON.stringify(out.full));
    expect(mp4.some(u => /^battle-of-new-york-1080/.test(u)), 'the 1080p cut loads only for full screen: ' + mp4.join());
    await page.evaluate(() => document.exitFullscreen()); await page.waitForTimeout(600);
    out.left = await fsState();
    expect(!out.left.fs && out.left.players === 0 && out.left.card && out.left.cardMuted === true && out.left.cardPaused === false, 'leaving full screen: the player goes, the card plays on with the sound as it was: ' + JSON.stringify(out.left));
    await page.mouse.move(5, 450); await page.waitForTimeout(900);
    out.closed = await page.evaluate(() => document.querySelectorAll('.video-snippet video').length);
    expect(out.closed === 0, 'closing removes the clip: ' + out.closed);
    // A clip that can't load (The Snap's, refused here): the cover stays.
    await page.route(/the-snap[^/]*\\.mp4/, r => r.abort());
    await openTurn(page, 3, 'infinity-war'); await page.waitForTimeout(1500);
    out.turn3 = await snip(page, '.turn-pop');
    out.turn3Text = await page.evaluate(() => document.querySelector('.turn-pop .video-snippet').textContent);
    expect(out.turn3 && out.turn3.id === 'the-snap' && out.turn3.coverShown === 1 && out.turn3.phase === 'cover' && out.turn3Text === '', 'a clip that can\\'t play keeps the cover, with no message: ' + JSON.stringify(out.turn3));
    await page.mouse.move(5, 450); await page.waitForTimeout(600);
    // The multiverse opens (the Nexus card in the popover): none.
    await openTurn(page, 5, 'loki-s1'); await page.waitForTimeout(700);
    out.turn5 = await page.evaluate(() => ({ nexus: !!document.querySelector('.turn-pop .nexus-card'), snip: !!document.querySelector('.turn-pop .video-snippet') }));
    expect(out.turn5.nexus && !out.turn5.snip, 'no clip on The multiverse opens: ' + JSON.stringify(out.turn5));
    await page.mouse.move(5, 450); await page.waitForTimeout(600);
    // The 2012 Loki escapes: the bridge card, no sound button (it takes no clicks).
    await page.locator('.time-dot[data-title="endgame"]').click(); await page.waitForTimeout(1400);
    await page.hover('.nexus-node[data-nexus-node="endgame"]'); await page.waitForTimeout(700);
    out.bridge = await snip(page, '.nexus-bridge-card');
    expect(out.bridge && out.bridge.id === 'loki-escapes' && out.bridge.w === out.bridge.cardW && out.bridge.top === 0 && out.bridge.radius === '14px' && out.bridge.video, 'the bridge card\\'s clip, full bleed: ' + JSON.stringify(out.bridge));
    await playing(page, '.nexus-bridge-card'); await page.waitForTimeout(300);
    out.bridgeBtn = await snip(page, '.nexus-bridge-card');
    expect(out.bridgeBtn && out.bridgeBtn.phase === 'playing' && !out.bridgeBtn.btn, 'no sound button on the bridge card: ' + JSON.stringify(out.bridgeBtn));
    expect(!pe.length, 'console errors (desktop): ' + pe.join(' | '));
    await ctx.close();
  }

  // ---- Reduce motion: the cover only, no clip.
  {
    const { ctx, page, mp4 } = await snipPage(browser, { ...DESKTOP, reducedMotion: 'reduce' }, prefs);
    await go(page);
    await openTurn(page, 1, 'avengers'); await page.waitForTimeout(900);
    out.reduce = await snip(page, '.turn-pop');
    expect(out.reduce && out.reduce.coverShown === 1 && !out.reduce.video && mp4.length === 0, 'Reduce motion: the cover only, no clip: ' + JSON.stringify(out.reduce) + ' ' + mp4.join());
    await ctx.close();
  }

  // ---- Portuguese: the sound button.
  {
    const { ctx, page, errors: pe } = await snipPage(browser, DESKTOP, prefs + PT);
    await go(page);
    await openTurn(page, 2, 'civil-war'); await page.waitForTimeout(700);
    await playing(page, '.turn-pop'); await page.waitForTimeout(300);
    out.pt = await snip(page, '.turn-pop');
    expect(out.pt && out.pt.id === 'sokovia-accords' && out.pt.btn && out.pt.btn.label === 'Ligar o som' && out.pt.btn.text === 'Sem som', 'in Portuguese: ' + JSON.stringify(out.pt));
    out.ptFull = await page.getAttribute('.turn-pop .video-snippet-full', 'aria-label');
    expect(out.ptFull === 'Tela cheia', 'the full screen button in Portuguese: ' + out.ptFull);
    expect(!pe.length, 'console errors (pt-BR): ' + pe.join(' | '));
    await ctx.close();
  }

  // ---- Phone: the tapped Nexus card, full bleed, no sound button (it's a button).
  {
    const { ctx, page, errors: pe } = await snipPage(browser, MOBILE, prefs);
    await go(page);
    await page.evaluate(async () => {
      const vp = document.querySelector('.viewport');
      const fire = (type, x) => { const t = new Touch({ identifier: 1, target: vp, clientX: x, clientY: 300 }); vp.dispatchEvent(new TouchEvent(type, { touches: type === 'touchend' ? [] : [t], changedTouches: [t], bubbles: true, cancelable: true })); };
      const pan = async (dx) => { const x0 = innerWidth / 2; fire('touchstart', x0); for (let i = 1; i <= 12; i++) { await new Promise(q => setTimeout(q, 30)); fire('touchmove', x0 + dx * i / 12); } for (let i = 0; i < 4; i++) { await new Promise(q => setTimeout(q, 30)); fire('touchmove', x0 + dx); } fire('touchend', x0 + dx); };
      const at = () => { const n = document.querySelector('.nexus-node[data-nexus-node="endgame"]'); if (!n) return innerWidth / 2 + 400; const r = n.getBoundingClientRect(); return (r.left + r.right) / 2; };
      for (let i = 0; i < 40 && Math.abs(at() - innerWidth / 2) > 15; i++) { await pan(Math.max(-300, Math.min(300, innerWidth / 2 - at()))); await new Promise(q => setTimeout(q, 250)); }
    });
    await page.click('.nexus-node[data-nexus-node="endgame"]'); await page.waitForTimeout(800);
    out.phone = await snip(page, '.nexus-tap-card');
    expect(out.phone && out.phone.id === 'loki-escapes' && out.phone.w === out.phone.cardW && out.phone.top === 0 && out.phone.video, 'the phone\\'s tap card, full bleed: ' + JSON.stringify(out.phone));
    await playing(page, '.nexus-tap-card'); await page.waitForTimeout(300);
    out.phoneBtn = await snip(page, '.nexus-tap-card');
    out.phoneX = await page.evaluate(() => getComputedStyle(document.querySelector('.nexus-tap-x')).backgroundColor);
    // Its clip sits above the follow button, not in it, with both buttons.
    out.phoneFull = await page.evaluate(() => ({ above: !!document.querySelector('.nexus-tap-card > .video-snippet'), inButton: !!document.querySelector('.nexus-tap-card button .video-snippet'), full: !!document.querySelector('.nexus-tap-card .video-snippet-full') }));
    expect(out.phoneBtn && out.phoneBtn.btn && out.phoneBtn.btn.text === 'Sound off' && out.phoneFull.above && !out.phoneFull.inButton && out.phoneFull.full, 'the tap card: its clip above the follow button, with sound and full screen: ' + JSON.stringify(out.phoneFull) + ' ' + JSON.stringify(out.phoneBtn));
    expect(out.phoneX && out.phoneX !== 'rgba(0, 0, 0, 0)', 'the close button sits on a ground over the picture: ' + out.phoneX);
    expect(!pe.length, 'console errors (phone): ' + pe.join(' | '));
    await ctx.close();
  }

  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  await browser.close(); server.close();
  if (errors.length) { console.error('FAIL ' + errors.length + ' check(s)'); process.exit(1); }
})().catch(e => { console.error('FAIL', e.message.split('\\n')[0]); console.log(JSON.stringify(globalThis.__o, null, 1)); process.exit(1); });
`);
