// What the complete guide says about each studio line (src/data/studio-line-text.ts)
// holds together with the works (src/data/outside-data.ts): every line has a
// sentence and its text in both languages, and a line told as separate stories
// puts each of its works in exactly one of them, so a new work can't be left
// without a story. No browser.
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const SRC = path.join(__dirname, '..', 'src', 'data');
function loadTs(file) {
  const js = ts.transpileModule(fs.readFileSync(path.join(SRC, file), 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS }, fileName: file,
  }).outputText;
  const exports = {};
  new Function('exports', 'require', js)(exports, () => ({}));
  return exports;
}
const { OUTSIDE_WORKS: W } = loadTs('outside-data.ts');
const { STUDIO_LINE_TEXT: T } = loadTs('studio-line-text.ts');

const errors = [];
const both = (where, x) => { if (!x || !x.en || !x['pt-BR']) errors.push(`${where}: missing in a language`); };
const lines = [...new Set(W.map((w) => w.line))];
for (const id of lines) if (!T[id]) errors.push(`${id}: no text`);
for (const [id, t] of Object.entries(T)) {
  const works = W.filter((w) => w.line === id).map((w) => w.id);
  if (!works.length) errors.push(`${id}: text for a line with no works`);
  both(`${id}, sentence`, t.line);
  (t.intro || []).forEach((p, i) => both(`${id}, intro ${i + 1}`, p));
  (t.outro || []).forEach((p, i) => both(`${id}, outro ${i + 1}`, p));
  if (!t.intro && !t.stories) errors.push(`${id}: only its sentence`);
  if (!t.stories) continue;
  const told = t.stories.flatMap((s) => s.works);
  t.stories.forEach((s, i) => { both(`${id}, story ${i + 1} name`, s.name); both(`${id}, story ${i + 1}`, s.text); if (!s.works.length) errors.push(`${id}, ${s.name.en}: no works`); });
  for (const w of works) { const n = told.filter((x) => x === w).length; if (n !== 1) errors.push(`${id}: ${w} is told ${n} times`); }
  for (const w of told) if (!works.includes(w)) errors.push(`${id}: ${w} isn't one of its works`);
}
console.log(JSON.stringify({ lines: lines.length, works: W.length, stories: Object.values(T).reduce((n, t) => n + (t.stories || []).length, 0), errors }, null, 1));
process.exit(errors.length ? 1 : 0);
