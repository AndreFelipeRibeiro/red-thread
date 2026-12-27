#!/bin/bash
# Full regression: every check in qa/checks.json "regress" (headless checks
# across desktop and phone viewports, English and Portuguese) plus the
# accessibility scan in both languages, run side by side by qa/run.js.
# Under each script name every errors field is listed, and all of them should
# read [] or 0; the scans say "no violations". Lines marked !! are failures; the
# run exits non-zero when there is any. At the end: the total time and the ten
# slowest checks.
#
#   JOBS=6 bash qa/regress.sh     6 at a time, 16 to 20 minutes: what the
#                                 ship-batch skill uses, on a frozen copy
#   bash qa/regress.sh            8 at a time, only on an idle machine
#   JOBS=1 bash qa/regress.sh     one at a time, as before
#   QA_VERBOSE=1 bash qa/regress.sh   also prints the tail of a failing check
#
# The app is built once first (or not at all, when dist/ was already built
# from this very source), and every check is served that built site
# (qa/serve-site.js), which is also how it reaches a visitor. The longest
# checks start first. The timing-sensitive checks ("serial" in checks.json:
# camera and inertia) run afterwards, alone, so a busy machine can't make
# them flaky.
# Known noise: test-camera's desktopErrors carries one pre-existing console
# warning ("Unable to preventDefault inside passive event listener"), allowed
# in run.js. Its timing-sensitive steps are described in qa/README.md.
# Each check is capped at 300s (run.js), as before.
cd "$(dirname "$0")"
exec node run.js --all
