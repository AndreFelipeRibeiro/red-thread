// The works and characters outside the MCU (src/data/outside-data.ts, the
// Notion export of "Marvel on screen: Works" and "Characters") hold together:
// ids are unique and never a catalog id, every cast, work, Earth, studio line
// and MCU link points at something that exists, and the counts match what the
// pages say (73 works in 12 lines, 412 characters). Data only: no browser.
const fs = require('fs');
const path = require('path');
const ts = require('typescript');
const { loadCatalog } = require('./load-catalog');

const SRC = path.join(__dirname, '..', 'src', 'data');
function loadTs(file) {
  const js = ts.transpileModule(fs.readFileSync(path.join(SRC, file), 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
    fileName: file,
  }).outputText;
  const exports = {};
  new Function('exports', 'require', js)(exports, () => ({}));
  return exports;
}

const { OUTSIDE_WORKS: W, OUTSIDE_CHARACTERS: C, OUTSIDE_EARTHS: E } = loadTs('outside-data.ts');
const { EARTHS } = loadTs('earths-data.ts');
const cat = loadCatalog();
const titles = new Set(cat.TITLES.map((t) => t.id));
const mcuChars = new Set(Object.keys(cat.CHARACTERS));
const LINES = ['fox-x-men', 'fox-x-men-tv', 'fox-fantastic-four', 'fox-daredevil-elektra', 'sony-spider-man',
  'sony-spider-man-universe', 'new-line-blade', 'before-mcu', 'marvel-tv', 'netflix-defenders', 'sony-animation', 'marvel-animated'];

const errors = [];
const err = (m) => errors.push(m);
const works = new Map(W.map((w) => [w.id, w]));
const chars = new Map(C.map((c) => [c.id, c]));
const earths = new Map(E.map((e) => [e.id, e]));

if (works.size !== W.length) err('duplicate work ids');
if (chars.size !== C.length) err('duplicate character ids');
if (W.length !== 73) err(`${W.length} works, the pages say 73`);
if (C.length !== 412) err(`${C.length} characters, expected 412`);
if (new Set(W.map((w) => w.line)).size !== 12) err('works are not in 12 studio lines');

for (const w of W) {
  if (titles.has(w.id)) err(`work ${w.id} is a catalog id`);
  if (!LINES.includes(w.line)) err(`work ${w.id}: unknown line ${w.line}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(w.released)) err(`work ${w.id}: release date ${w.released}`);
  if (!w.synopsis.en || !w.synopsis['pt-BR']) err(`work ${w.id}: synopsis missing`);
  if (!w.name.en || !w.name['pt-BR']) err(`work ${w.id}: name missing`);
  if (w.cast.length < 4) err(`work ${w.id}: ${w.cast.length} in its cast`);
  for (const id of w.cast) {
    if (!chars.has(id)) err(`work ${w.id}: unknown character ${id}`);
    else if (!chars.get(id).works.includes(w.id)) err(`work ${w.id}: ${id} doesn't list it`);
  }
  for (const id of w.earths) if (!earths.has(id)) err(`work ${w.id}: unknown Earth ${id}`);
  for (const m of w.meets) {
    if (!titles.has(m.title)) err(`work ${w.id}: meets unknown title ${m.title}`);
    for (const id of m.chars || []) if (!w.cast.includes(id)) err(`work ${w.id}: meets names ${id}, not in its cast`);
    for (const id of m.mcuChars || []) if (!mcuChars.has(id)) err(`work ${w.id}: unknown MCU character ${id}`);
  }
  for (const id of w.returnsIn || []) if (!titles.has(id)) err(`work ${w.id}: returnsIn unknown ${id}`);
}

for (const c of C) {
  if (!LINES.includes(c.line)) err(`character ${c.id}: unknown line ${c.line}`);
  if (!c.works.length) err(`character ${c.id}: no works`);
  for (const id of c.works) {
    if (!works.has(id)) err(`character ${c.id}: unknown work ${id}`);
    else if (!works.get(id).cast.includes(c.id)) err(`character ${c.id}: not in ${id}'s cast`);
  }
  if (c.aka && (!c.aka.en || !c.aka['pt-BR'])) err(`character ${c.id}: hero name missing a language`);
  if (c.mcu && !mcuChars.has(c.mcu)) err(`character ${c.id}: unknown MCU character ${c.mcu}`);
  if (c.mcu && !c.same) err(`character ${c.id}: MCU link without how`);
  if (c.same === 'same' && c.id !== c.mcu) err(`character ${c.id}: the MCU's own person keeps the catalog key ${c.mcu}`);
  if (c.id !== c.mcu && mcuChars.has(c.id)) err(`character ${c.id} is a catalog key`);
  if (c.identity && !mcuChars.has(c.identity)) err(`character ${c.id}: unknown identity ${c.identity}`);
}

const known = new Set(EARTHS.map((e) => e.id));
for (const e of E) {
  if (e.tier !== 'outside' && !known.has(e.id)) err(`Earth ${e.id} is ${e.tier} but not in earths-data.ts`);
  if (e.tier === 'outside' && !e.name) err(`Earth ${e.id} has no name`);
  for (const id of e.spoils || []) if (!titles.has(id)) err(`Earth ${e.id}: spoils unknown ${id}`);
}

console.log(JSON.stringify({ works: W.length, characters: C.length, earths: E.length,
  roles: W.reduce((n, w) => n + w.cast.length, 0), meets: W.filter((w) => w.meets.length).length, errors }, null, 1));
process.exit(errors.length ? 1 : 0);
