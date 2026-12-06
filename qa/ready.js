// Waiting for the app instead of sleeping a fixed time (V3 Tasks, "Make
// testing faster"). The app sets data-ready="1" on <html> once its first
// render is on screen and the collection has loaded (app.jsx). `appReady`
// waits for that, then a short margin for the entrance motion that follows a
// load (the Up next fade, the meters filling, a camera glide).
//
//   const { appReady } = require('./ready');
//   await page.goto(URL); await appReady(page);
//
// The timing-sensitive checks (camera, inertia, wide touch, animation) and
// test-boot keep their fixed waits on purpose.
const MARGIN = +process.env.QA_READY_MARGIN || 700;

async function appReady(page, margin = MARGIN) {
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1', null, { timeout: 30000, polling: 50 });
  if (margin) await page.waitForTimeout(margin);
}

// Waiting for the page to stop moving instead of a fixed time (Notion
// "Faster regression", 2026-12-06): resolves once no finite CSS animation or
// transition is running (an endless one, a spinner, is ignored) and the boxes
// of `selectors` haven't changed, for `quiet` ms in a row. It counts animation
// frames, so a busy machine makes it later, never earlier. After `timeout` it
// gives up and resolves anyway, as a long fixed wait would have: what the
// check measures next decides pass or fail, as before. Returns how long it
// took and whether it timed out.
//
//   await settled(page, ['.card[data-id="iron-man"]', '.drawer.open']);
async function settled(page, selectors = [], { quiet = 300, timeout = 8000 } = {}) {
  return page.evaluate(({ selectors, quiet, timeout }) => new Promise((resolve) => {
    const t0 = performance.now();
    let last = null, since = t0;
    const probe = () => selectors.map((s) => {
      const e = document.querySelector(s);
      if (!e) return '-';
      const r = e.getBoundingClientRect();
      return [r.left, r.top, r.width, r.height].map(v => Math.round(v * 2)).join(',');
    }).join('|') + '#' + document.getAnimations().filter(a => a.playState === 'running'
      && !(a.effect && a.effect.getComputedTiming().iterations === Infinity)).length;
    const tick = (now) => {
      const p = probe();
      if (p !== last || !p.endsWith('#0')) { last = p; since = now; } else if (now - since >= quiet) return resolve({ ms: Math.round(now - t0), timedOut: false });
      if (now - t0 > timeout) return resolve({ ms: Math.round(now - t0), timedOut: true });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { selectors, quiet, timeout });
}

module.exports = { appReady, settled };
