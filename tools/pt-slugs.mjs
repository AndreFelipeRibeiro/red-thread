// Writes src/share-card/pt-slugs.ts: the Portuguese address of every guide,
// title and character (Notion "Findability 6"; Andre, 2026-11-24, chose
// Portuguese words: /pt/guias/antes-de-…, /pt/titulos/homem-de-ferro).
//
// Run it when a title, character or guide is ADDED, in the catalog or
// outside it (src/data/outside-data.ts: every work outside the MCU is a title,
// and every character outside it that isn't the MCU's own person a character;
// Notion "Outside the MCU, build 4"). It keeps every slug
// already in the file, so a later rename never breaks a link someone shared
// or a search engine indexed; only new ids get a slug, from their Portuguese
// name (a guide's short name). To change an existing slug on purpose, edit
// the file by hand and add a redirect.
//
//   node tools/pt-slugs.mjs          write the file
//   node tools/pt-slugs.mjs --check  exit 1 if an id has no slug (qa uses it)
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { transformWithOxc } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'src/share-card/pt-slugs.ts');

async function load() {
  const window = { MCU_LOCALES: {} };
  for (const file of ['src/data/data.ts', 'src/data/guides.ts']) {
    const { code } = await transformWithOxc(readFileSync(join(root, file), 'utf8'), file, { lang: 'ts' });
    vm.runInNewContext(code.replace(/^export \{\};?\s*$/m, ''), { window, console });
  }
  vm.runInNewContext(readFileSync(join(root, 'locales/pt-BR.js'), 'utf8'), { window });
  // The works and characters outside the MCU are plain exports, not window
  // globals: import them (they import nothing but types).
  const file = 'src/data/outside-data.ts';
  const { code } = await transformWithOxc(readFileSync(join(root, file), 'utf8'), file, { lang: 'ts' });
  const tmp = join(tmpdir(), `rt-pt-slugs-outside-${process.pid}.mjs`);
  writeFileSync(tmp, code);
  let outside;
  try { outside = await import(pathToFileURL(tmp).href); } finally { unlinkSync(tmp); }
  return { titles: window.TITLES, characters: window.CHARACTERS, guides: window.GUIDES, pt: window.MCU_LOCALES['pt-BR'], outside };
}

/** "Seu Amigão da Vizinhança: Homem-Aranha" → "seu-amigao-da-vizinhanca-homem-aranha". */
export function slugify(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/&/g, ' e ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
}

function existing() {
  if (!existsSync(OUT)) return { title: {}, guide: {}, char: {} };
  const m = /export const PT_SLUGS[^=]*=\s*(\{[\s\S]*\});/.exec(readFileSync(OUT, 'utf8'));
  return m ? JSON.parse(m[1]) : { title: {}, guide: {}, char: {} };
}

const { titles, characters, guides, pt, outside } = await load();
const names = {
  title: titles.map((t) => [t.id, (pt.titles && pt.titles[t.id]) || t.title, String(t.year || '')])
    // Outside the MCU: Brazil's name, then the year on a clash.
    .concat(outside.OUTSIDE_WORKS.map((w) => [w.id, w.name['pt-BR'], String(w.year)])),
  char: Object.keys(characters).map((id) => [id, (pt.characters && pt.characters[id]) || characters[id].name, id])
    // Outside the MCU: the name (the same in both languages), then the actor
    // on a clash ("charles-xavier-patrick-stewart"). The MCU's own people
    // (same: 'same') keep the catalog's page and slug.
    .concat(outside.OUTSIDE_CHARACTERS.filter((c) => c.same !== 'same').map((c) => [c.id, c.name, c.actor])),
  guide: guides.map((g) => [g.id, (g.short && g.short['pt-BR']) || g.name['pt-BR'] || g.name.en, g.id]),
};
const old = existing();
const out = { title: {}, guide: {}, char: {} };
const missing = [];
for (const kind of ['title', 'guide', 'char']) {
  const used = new Set(Object.values(old[kind] || {}));
  // A new slug is never another thing's id either (addresses.ts reads a
  // second thing in a Portuguese query by slug or id).
  const ids = new Set(names[kind].map(([id]) => id));
  for (const [id, name, extra] of names[kind]) {
    if (old[kind] && old[kind][id]) { out[kind][id] = old[kind][id]; continue; }
    missing.push(kind + '/' + id);
    const taken = (x) => used.has(x) || (x !== id && ids.has(x));
    let s = slugify(name) || id;
    // Same name twice (two Peter Parkers; a series' seasons): add the year, then the id.
    if (taken(s)) s = slugify(name + ' ' + extra);
    if (taken(s)) s = slugify(name + ' ' + id);
    if (taken(s)) throw new Error(`pt-slugs: no free slug for ${kind} ${id}`);
    used.add(s);
    out[kind][id] = s;
  }
}
// The pages within Guides that aren't guides (Notion "A multiverse explainer
// guide"): Collections, the page of all the Explainers (at /pt/explicativos)
// and each explainer have /guides/<id> addresses too,
// with slugs written by hand. Their ids aren't in GUIDES, so keep them.
// The Explainers live in two files; each one's own id is the only one set two
// spaces in. One without a slug is named, never dropped in silence.
const explainerIds = ['explainers-data.ts', 'every-earth-data.ts'].flatMap((f) =>
  [...readFileSync(join(root, 'src/data', f), 'utf8').matchAll(/^ {2}id: '([a-z0-9-]+)',$/gm)].map((m) => m[1]));
const byHand = [];
for (const id of ['collections', 'explainers', ...explainerIds]) {
  if (old.guide && old.guide[id]) out.guide[id] = old.guide[id];
  else byHand.push(id);
}
if (byHand.length) { console.error('pt-slugs: write a Portuguese address by hand, under "guide" in src/share-card/pt-slugs.ts, for ' + byHand.join(', ')); process.exit(1); }

if (process.argv.includes('--check')) {
  if (missing.length) { console.error('pt-slugs: no Portuguese address yet for ' + missing.join(', ') + '. Run node tools/pt-slugs.mjs.'); process.exit(1); }
  console.log('pt-slugs: every guide, title and character has a Portuguese address');
  process.exit(0);
}

writeFileSync(OUT, `// The Portuguese address of every guide, title and character (Notion
// "Findability 6"): /pt/guias/<slug>, /pt/titulos/<slug>,
// /pt/personagens/<slug>. Written by tools/pt-slugs.mjs from the Portuguese
// names, then frozen: a slug never changes when a name does, so shared and
// indexed links keep working. New ids get one when the tool is run again.
// Plain data: the app, the build and the QA checks import it; middleware.ts
// doesn't need it (each page's file is named by its slug).
import type { ThingKind } from './addresses';

export const PT_SLUGS: Record<ThingKind, Record<string, string>> = ${JSON.stringify(out, null, 2)};
`);
console.log(`pt-slugs: ${missing.length} new, ${Object.values(out).reduce((n, m) => n + Object.keys(m).length, 0)} in all`);
