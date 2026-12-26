// The words still match the data (the 2026-12-26 audit, "folded into our
// workflow"): every count typed into copy, each guide's stops and hours, a
// guide's old name, and a title that's out but still spoken of as coming, in
// both languages. tools/release-check.cjs --copy does the reading; add a new
// typed count to its COUNTS. A release day can turn this red on its own: that
// is the day the words went out of date.
const path = require('path');
const { spawnSync } = require('child_process');
const run = spawnSync(process.execPath, [path.join(__dirname, '..', 'tools', 'release-check.cjs'), '--copy'], { encoding: 'utf8' });
const report = (run.stdout + run.stderr).trim();
if (run.status) console.log(report);
console.log(JSON.stringify({ errors: run.status ? [report.split('## Needs doing')[1] || report] : [] }, null, 1));
process.exit(run.status ? 1 : 0);
