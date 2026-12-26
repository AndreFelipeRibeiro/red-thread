---
name: ship-batch
description: 'Ship a Red Thread batch: the checklist every push to staging (version/7.0) or merge to production (main) runs, unasked: the Batch check, the Figma gate, the full regression (on a frozen copy), the push and smoke test, CHANGELOG entries, closing the tickets, the calendar event and the recap. Use when Andre says to commit, push or merge a batch, or when a ticket sits in Ship approved.'
---

# Ship a batch

Moved verbatim from AGENTS.md ("Shipping a batch", the regression, the CHANGELOG and the merge to `main`), 2026-11-21. AGENTS.md keeps the approvals: never merge to `main`, tag or push without the approval each needs.

## The checklist

Andre, 2026-11-17: these steps are part of every push, not extras to be asked
for. When he says to commit or push a batch that is in Awaiting review
("commit Batch 12", "push it"), that is his approval of those tickets. Steps
0 and 1 come before the push; the rest follow it in the same turn, in this
order:

**"Ship" and "push" mean different things** (Andre, 2026-12-17: "When I say
ship, I usually mean staging + merge into main. When I say push that's just
staging."). "Ship Batch N" approves both the push to `version/7.0` and the
merge of that batch to `main`, once staging's smoke test passes. "Push" stops
at staging, and the merge waits for its own word. Anything unclear is asked,
never assumed.

0. **Every ticket in the batch has its Batch**: query the board for
   Development tickets, and Ops tickets with commits, that are In progress,
   Awaiting review or Ship approved with an empty Batch, and fix them before
   anything else (the recap and the calendar event are built from it). If
   this push makes production run a new major version, the batch also
   carries "A new version reaching production" (below). A ticket with
   **Major feature** ticked carries "Major features" (below), and one that
   looks major without the box is asked about, not ticked in silence.
   If the batch touches the titles data, MCU or outside, it also carries
   "Counts in copy" (below). If it adds or changes content (an Explainer, a
   guide, a title) or adds a feature visitors see, it also carries "Search
   questions" (below).
1. **Figma gate** (Andre, 2026-11-20: the library rules are always
   followed, not left to memory). For every ticket in the batch that
   changes how something looks:
   - its "Figma: library + App Screens updated" item is ticked: the
     component (or variant) is in the Design System and the App Screens
     frames that show it use it (the `promote-design` skill);
   - Andre has published, and each changed asset reads **Current**
     (`getPublishStatusAsync()`, [docs/figma-library.md](../../../docs/figma-library.md),
     "Upkeep"). Changed or Unpublished means it didn't go out: ask him to
     publish, and wait;
   - **tokens:** "check tokens against Figma" comes back with no
     differences, or only the known, documented ones (the `figma-tokens`
     skill);
   - **changed in build:** where the build changed the design after
     Andre approved it, the approved board's `Changed in build` card has
     a numbered line for each change, each outdated frame its tag, and
     the visible changes a picture beside the card ([docs/WORKFLOW.md](../../../docs/WORKFLOW.md),
     "One approved board per page", rule 6);
   - **release logged:** its Design System release has a row on the
     Changelog page and an entry in `docs/design-system-changelog.md`
     ([docs/WORKFLOW.md](../../../docs/WORKFLOW.md), "Design system releases").

   A ticket that fails the gate doesn't ship: fix it, or ask Andre whether
   to hold it back to the next push. Say on the ticket that the gate
   passed, or why the ticket changes nothing in Figma.
2. **Regression and push**: the full regression on the exact tree (unless
   the push changes no app code: "When it can be skipped" below), then the
   push; smoke-test the deployed site (`SITE_URL=… node qa/smoke.js`) once
   Vercel reports the deploy.
3. **CHANGELOG**: one entry per ticket with the real time, saying where it
   went (staging, production).
4. **Close the tickets** (the `close-ticket` skill, "Complete"): Status
   Completed, ✅ icon, **Completed on** = the push time, the next
   **Completion order** numbers, **Latest commit** and every commit in the
   body. A parent closes when its last sub-item does. A ticket whose design
   shipped also has its explorations archived (Reconcile: "Explorations are
   archived once a direction ships", the `promote-design` skill) and its
   Trail's Reconcile line filled in. A Design ticket whose last build
   ticket ships in this push closes in it, archive first (the
   `close-ticket` skill, "A Design ticket whose design is built").
5. **Calendar**: one purple event per session of work in the batch, created
   with the Google Calendar connector (the `log-session` skill). Check the calendar
   first so a batch never gets two events, and never misses one.
6. **Recap** in chat (the `log-session` skill).

After a merge to `main`, once production's smoke test is clean, tell the
search engines: `node tools/indexnow.js` (Notion "Findability 14" and
"Findability 17"; it checks that redthread.tv serves the key and the commit
`main` points at, then submits to IndexNow, which Bing and others read, only
the pages this deploy added, changed or removed, from production's
`/page-dates.json`). Run it before anything else is pushed to `main` (a
CHANGELOG merge included): each deploy's list covers only the deploy before
it, so a later push would hide this one's changes. If that happens, or a run
was skipped, `node tools/indexnow.js --all` sends every address once. "Nothing
changed, nothing sent" is a normal result for a batch that changes no page.
Never for staging. Say in the recap what was sent and that it was accepted,
or why it wasn't.

After every merge to `main`, also **clean up the Ship approved column**
(Andre, 2026-12-02: "that column is checked and cleaned up (tickets are marked
as completed), anytime we push something to production, even for tickets that
are not necessarily part of that given batch (or any batch for that matter)").
Whoever runs the merge reviews every Ship approved ticket on the board, in
every version and batch and with no batch, and closes it (the `close-ticket`
skill, "Complete": Completed, ✅, Completed on, the next Completion order, its
commits, and the calendar log) when either is true:

- its work is now in production (its commit is in `main`);
- it doesn't ship as a commit (Design, Marketing, Notion-only Ops) and Andre
  approved it: it should have closed at his approval, so Completed on is that
  approval's time, not the push's.

A ticket whose work isn't in production yet (uncommitted, or only on staging)
stays Ship approved, and the recap lists it with the reason. A ticket of the
other version's thread is that orchestrator's to close; tell it which ones.
Since the V7 split (2026-12-20), the V7 orchestrator runs every push and merge
(before it, the V6 orchestrator; docs/WORKFLOW.md, "Two orchestrators").

A merge of an already-shipped batch to production repeats steps 2 and 3
(CHANGELOG: "merged to main"), checks that 4 and 5 were done, and does them
if they weren't. Its step 2 is the smoke test on production only, with no
new regression, when the tree being merged is the tree the staging run
passed plus commits that change only CHANGELOG.md (Andre, 2026-11-21);
anything else in between runs the regression again. Before ending a turn that pushed anything, check all seven
(0 to 6).

## A new version reaching production

Andre, 2026-12-04 (V6 went to production on 2026-12-02 while Settings, About
and What's new still said Version 5): "a new version always updates these
and any other pages that show the app version whenever a new version major
push hits production". So the push that makes production run a new major
version (the one tagged `vN.0`, however it gets there: a merge, a switch
turned on) carries, in the same batch, before step 2:

- `package.json` and `package-lock.json` (its own two `"version"` lines, no
  dependency) at `N.0.0`: Settings' footer shows it.
- A Version N release on top of `RELEASES` in `src/app/whats-new.tsx`,
  dated the release month, about five plain lines in English and Portuguese
  drawn from the CHANGELOG, with the glossary's names, and Andre's OK on the
  lines. About's What's new row and the Current mark follow from it.
- README's opening list (what production runs, the previews, where work
  continues) says the new version.
- A search of `src/`, `locales/` and `index.html` for the old version in
  anything a visitor sees (`Version N-1`, `Versão N-1`, `vN-1`); code
  comments don't count.

`qa/test-whatsnew.js` reads `package.json` and fails when Settings, About's
row and the top of What's new don't all name its major version, so a bumped
`package.json` without a What's new entry (or the reverse) can't pass the
regression. It can't tell that neither was bumped: that is this list's job,
and the recap says it was done.

## Major features

Andre, 2026-12-14. The Multiverse explainer reached production with no link
from `/guides` and nothing in `llms-full.txt`, and What's new still listed only
the Multiverse launch. He agreed that a feature visitors would come for
gets into What's new and every way people and machines find the site, in
the batch that ships it, not in a cleanup batch after.

**Which tickets:** those with the Notion checkbox **Major feature**. The
orchestrator ticks it when it files or routes the ticket, and Andre confirms
it with Ship approved (he can untick it). It's for something a visitor would
come for: a new kind of page, a new way to explore, or new content (an
Explainer, Video Snippets, Story eras). Fixes, polish, internal work and QA
don't get it.

**What the batch carries for each one, before step 2:**

- **What's new:** a line in English and Portuguese under the current
  version in `src/app/whats-new.tsx`, using the glossary's names. Andre
  approves the wording, which can come with Ship approved when the line is
  on the ticket. Fold or reword older lines so the version stays readable,
  at about nine lines.
- **Page text:** the pages where the feature lives describe it in the
  prerendered text that crawlers read (`src/share-card/page-text.ts`,
  `previews.ts`, `structured-data.ts`).
- **AI summaries:** `llms.txt` and `llms-full.txt` mention it
  (`src/share-card/site-files.ts`).
- **Links and addresses:** a page of its own is linked from a crawlable page
  (Guides, a title page). It's in the sitemap, with a link preview and
  structured data.
- **Findability re-test:** a new explainer, or other editorial page people
  would search for, adds its questions to the next open findability re-test
  ticket in Notion (the Findability epic; Findability 21 for the
  post-Doomsday run). That means four or five questions people would ask,
  one in Portuguese, and the page's own address to look for in the answers
  (Andre, 2026-12-17: "Add the rule", after the editorial content group was
  added to the panel).

The ticket says which of these it needed and which it didn't, and why.

**After the merge to `main`:** IndexNow runs as above. The recap lists the
new or changed addresses for Andre to request in Google Search Console, since
only he can, and the marketing session gets a one-line heads-up in case the
feature is worth a post.

## Counts in copy

Andre, 2026-12-16, relayed by the Beyond MCU thread: "Let's make sure that
these in-page counts are always check in future releases, site updates in
which we touch the titles DB (MCU and out)".

A batch that adds, removes or reclassifies a title, in the MCU catalog
(`src/data/`) or outside it (`OUTSIDE_MCU` in `src/data/explainers-data.ts`,
and later the Works and Earths databases), finds every number shown on a page
that counts titles, works, Earths or studio lines and updates it in the same
batch, in English and Portuguese. Look in the Explainers' text (for example
"the 72 this explainer counts"), section kickers and eyebrows ("144 films and
series"), per-line counts, guide and page text, `llms.txt`/`llms-full.txt`,
link previews and structured data, What's new, and the Figma boards that
show the copy. `node tools/release-check.cjs` (the
[release-day](../release-day/SKILL.md) skill) checks the typed counts, guide
texts and dates against the data: run it, and fix or list what it finds.
Prefer counts derived from the data over numbers typed into
the copy; a typed count that stays says so in a code comment naming its
source. The batch's recap says the counts were checked, or that the batch
touched no titles.

## Search questions

Notion "Search: keep the questions current as content and features change"
(Andre, 2026-12-25: "Yes, do it next"). A batch that adds or changes content,
or adds a feature visitors see, runs `node tools/question-check.cjs` before
step 2, and it exits 0 ([docs/STANDARDS.md](../../../docs/STANDARDS.md),
"Search questions", says how to read it):

- every new Explainer and guide has its question, and each new feature's
  ticket lists the questions it answers, or says it answers none;
- better matches are decided: the question changed, or settled with a reason;
- Andre has approved the new questions in both languages, and has seen the
  changed answers.

Run it before the merge to `main`: it compares with production, so after the
merge there is nothing left to compare. The recap says it was clean, or that
the batch added no content or feature.

## The full regression

  - **Once per batch, before pushing it to staging:** `bash qa/regress.sh`
    (103 check scripts in 105 runs plus the accessibility scan in English,
    Portuguese and English in the dark theme, 8 at a time, about 9 minutes,
    10 on a new tree; it exits non-zero and marks failures with `!!`), on
    the final tree with nothing edited while it runs. Leave JOBS at its
    default (8); JOBS=6 only when the machine is busy (another session
    building, Figma work). Read the output, not just the exit code. A good
    run is **108 check runs clean** with no known failures. Watch
    test-threads: it is the longest check, and past about 270s of its 300s
    cap it needs splitting or sampling (Notion "Faster regression"). Only then: never just because a ticket or an
    epic is finished (Andre, 2026-11-15), so each ticket's handoff says the
    full run waits for the push.
  - **When it can be skipped** (Andre, 2026-11-21): a push whose commits
    since the last push change no app code runs the smoke test only. No app
    code means every changed path is documentation (`*.md`, `docs/`), the
    skills and local tooling (`.claude/`), or the Figma tools
    (`tools/figma/`); a change under `qa/` itself, `src/`, the data, the
    build or deploy files is app code for this rule. Check it with
    `git diff --stat origin/version/7.0..HEAD`, and say in the handoff and
    the CHANGELOG that the regression was skipped and why.
  - **Every run is logged** in `qa/history.log` (local; one line per run and
    one per failing check, written by `qa/run.js`), so over time it shows
    which checks catch problems.
    - **Keep working while it runs** on a frozen copy, because the runner
      reads each `qa/*.js` when that check starts, and an edit mid-run gives
      false failures. `bash qa/regress-frozen.sh` does all of this in one
      command (it records the tree, copies, links and runs, and reuses a
      matching build); the steps by hand are: record the tree first (`GIT_INDEX_FILE=<a copy of the
      index> git add -A && git write-tree`) so the handoff names what was
      tested. Then rsync the worktree to a scratch folder with anchored
      excludes (`/node_modules`, `/qa/node_modules`, `/dist`, `/.git`; an
      unanchored `dist` also drops `qa/vendor/**/dist`, which the checks
      need), symlink both `node_modules` back in, and run
      `QA_PORT_BASE=9300 bash qa/regress.sh` there. A `git archive` copy
      lacks `qa/node_modules` and the untracked `qa/vendor`: symlink those
      too, or every check exits with "Cannot find module 'playwright'".
      To stop a run, also kill its `node run.js --all`, which outlives
      `regress.sh`; confirm with `pgrep -fl "run.js --all"`.

## The smoke test

  - **After each push to staging, and after each merge to `main`:**
    `SITE_URL=<the deployed address> node qa/smoke.js` (about a minute)
    against the deployed site, once Vercel reports the deploy.
  Update checks in the same commit when you rename or restructure UI they
  rely on.

## CHANGELOG entries

- Every committed change gets a CHANGELOG.md entry at the top:
  `## V7 Batch <n> — <short title>`, one per ticket (older entries keep
  their `V3`…`V6` headings; V7 batches start at Batch 1 at the V7 split,
  2026-12-20), then
  `Recorded: YYYY-MM-DD HH:MM EST (-0500).` and its staging/production status,
  then bullets for the change, the verification actually performed, and the
  limits. Times are real, never estimated or written ahead: **Recorded** is
  when the entry is written (`TZ=America/New_York date`), since its own
  commit doesn't exist yet; the commit times it cites come from git
  (`TZ=America/New_York git log -1 --date=iso-local --format=%cd`). The zone and offset come from the clock as well:
  from the first Sunday of November to the second Sunday of March the entry
  reads `EST (-0500)`, and on the changeover night the hour from 1:00 to 2:00
  happens twice, so only the offset says which one it was. When a batch reaches `main`, update those
  entries' status line in a small follow-up commit before merging.

## Before pushing, and merging to `main`

AGENTS.md keeps both, as safety rules: check the staged content and commit metadata before pushing ("Commits and CHANGELOG.md"), and merge to `main` only with Andre's approval for that merge, with the command in "Branches, deploys and approvals".
