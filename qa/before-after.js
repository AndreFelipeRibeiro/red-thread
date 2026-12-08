// Before and after pictures for a ticket, in one command (Andre, 2026-12-08:
// before and after on tickets, "without over burden our process or creating a
// lot of duplication with what's already in Figma"). See docs/WORKFLOW.md,
// "Before and after".
//
// "Before" is staging (the last push), so nobody has to remember to capture it
// before editing; "after" is the dev server on 8126. Both open the same address
// at the same size, language, theme and motion setting, as a returning visitor,
// and are cropped the same way, so the pair lines up.
//
//   node qa/before-after.js --path "/?order=desc" --size desktop --name doomsday-desc
//   node qa/before-after.js --path "/pt/" --size 390x844 --lang pt-BR --selector ".m-guide-dock"
//   node qa/before-after.js --path "/" --size phone --clip 0,0,390,420 --wait 2500
//
// Options (all optional):
//   --path      address after the site root, e.g. "/?order=desc" (default "/")
//   --size      desktop (1440x900), phone (390x844), small (375x667) or WxH
//   --lang      en or pt-BR (default en)
//   --theme     light or dark (default light)
//   --motion    reduce, to capture with Reduce motion on
//   --selector  crop to the first element matching this CSS selector
//   --clip      crop to x,y,w,h in page pixels (ignored with --selector)
//   --full      the whole scrolling page instead of the viewport
//   --wait      ms to wait after the page settles (default 1500)
//   --do        JavaScript run in the page before the picture, e.g. a click
//   --fresh     a first visit (no stored settings, welcome shows)
//   --before    base address for "before" (default staging)
//   --after     base address for "after" (default http://localhost:8126/)
//   --name      folder name for the pair (default from the path)
//   --out       folder to write into (default $TMPDIR/red-thread-before-after)
//
// Prints the two file paths as JSON. Upload them to the ticket's "Before and
// after" section with a one-line caption under each.
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (!a.startsWith('--')) continue;
  const key = a.slice(2);
  const next = process.argv[i + 1];
  if (next === undefined || next.startsWith('--')) args[key] = true; else { args[key] = next; i++; }
}

const STAGING = 'https://red-thread-git-version-60-afr-bfcd.vercel.app/';
const SIZES = { desktop: [1440, 900], phone: [390, 844], small: [375, 667] };
const sizeArg = String(args.size || 'desktop');
const [w, h] = SIZES[sizeArg] || sizeArg.split('x').map(Number);
if (!w || !h) { console.error(`Unknown --size ${sizeArg}`); process.exit(2); }
const touch = w < 768;
const lang = args.lang || 'en';
const theme = args.theme || 'light';
const rel = String(args.path || '/').replace(/^\//, '');
const base = (u) => (u.endsWith('/') ? u : u + '/');
const sites = { before: base(String(args.before || STAGING)), after: base(String(args.after || 'http://localhost:8126/')) };
const name = String(args.name || (rel.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home') + '-' + sizeArg + '-' + lang);
const outDir = path.join(String(args.out || path.join(os.tmpdir(), 'red-thread-before-after')), name);
const wait = Number(args.wait || 1500);
fs.mkdirSync(outDir, { recursive: true });

const SEED = args.fresh ? '' : "try { localStorage.setItem('mcu.welcome.v1','shot'); localStorage.setItem('mcu.signInNudge.v1','2');"
  + " localStorage.setItem('mcu.promoted.v1', JSON.stringify((window.GUIDES || []).map(g => g.id).concat(['before-doomsday','infinity-saga','animated'])));"
  + ` localStorage.setItem('mcu.lang.v1', ${JSON.stringify(lang)}); localStorage.setItem('mcu.theme', ${JSON.stringify(theme)}); } catch (e) {}`;

(async () => {
  const browser = await chromium.launch();
  const out = { size: `${w}x${h}`, lang, theme, path: '/' + rel };
  const errors = [];
  try {
    for (const which of ['before', 'after']) {
      const ctx = await browser.newContext({
        viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch,
        colorScheme: theme === 'dark' ? 'dark' : 'light', reducedMotion: args.motion === 'reduce' ? 'reduce' : 'no-preference',
      });
      if (SEED) await ctx.addInitScript(SEED);
      const page = await ctx.newPage();
      const url = sites[which] + rel;
      try {
        await page.goto(url, { waitUntil: 'load', timeout: 45000 });
        await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
        if (args.do) { await page.evaluate(String(args.do)); await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {}); }
        await page.waitForTimeout(wait);
        const file = path.join(outDir, which + '.png');
        if (args.selector) {
          const el = page.locator(String(args.selector)).first();
          await el.waitFor({ timeout: 15000 });
          await el.screenshot({ path: file });
        } else if (args.clip) {
          const [x, y, cw, ch] = String(args.clip).split(',').map(Number);
          await page.screenshot({ path: file, clip: { x, y, width: cw, height: ch } });
        } else {
          await page.screenshot({ path: file, fullPage: !!args.full });
        }
        out[which] = file;
        out[which + 'Url'] = url;
      } catch (e) {
        errors.push(`${which} (${url}): ${e.message.split('\n')[0].slice(0, 200)}`);
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  out.errors = errors;
  console.log(JSON.stringify(out, null, 1));
  process.exitCode = errors.length ? 1 : 0;
})();
