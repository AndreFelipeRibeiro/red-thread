# V5 and V6 side by side (history)

Moved whole from docs/WORKFLOW.md on 2026-12-27. Its live rules are in
[WORKFLOW.md](../WORKFLOW.md), "Several sessions at once".

History, kept because AGENTS.md and older tickets point here. From
2026-11-30 (Andre: "Flag, one branch (for now, later on I'd like to have a
dedicated v6 environment.")) until the split, Realities and everything built
on it were **V6** and lived in V5's branch, `version/5.0`, behind a
build-time switch: off on V5 staging and, until the V6 release, in
production; on in the `version/6.0` preview and locally. The V6 release
(Batch 38, 2026-12-02, tagged `v6.0`) turned it on in production. After the
split it was deleted with V5's code paths (Notion "After the split", V6
Batch 3), so the app has one behavior, V6's, on every build, and the
regression runs once.

- **Two orchestrators** (Andre, 2026-11-30): the V5 orchestrator session
  ran V5's tickets and sessions; the V6 orchestrator ran V6's, and V6
  sessions reported to it. Until the split, the V5 orchestrator also did what
  both shared: the push, the `version/6.0` mirror, merges to `main`, and
  these rules. Since the split (2026-12-03, Andre: "V6 orchestrator"), the V6
  orchestrator does all of it: pushes, merges to `main`, tags and these
  rules. V6 Batch 1 was the V5 orchestrator's last push. At the V7 split
  (2026-12-20) the V7 orchestrator took over the same role; V7 Batch 1
  (formerly V6 Batch 24) was the V6 orchestrator's last push.
- **One session per feature, idea to build** (Andre, 2026-12-07: "each
  sub thread handles it's design explorations, DS/library/App screen/build"):
  the session that explores a feature also does its library and App Screens
  step and its build. The orchestrator files the tickets, sets the file
  hand-offs, and runs the push. When two features share code, the second one
  builds on the first one's pieces (Character lens on the Connections lens's
  shared filter) and doesn't write its own.
- **One owner per set of files:** sessions share the `red-thread-wip`
  worktree, so a session says which files it holds, and no other session
  edits them until that session commits.
- **The split** (done 2026-12-03, Andre: "nothing should be shipped to V5
  any longer"; `version/5.0` is frozen at `c40db5e`, and V6 Batch 1 was the
  first push to `version/6.0` alone): `version/6.0` became the working
  branch (and the folder switched to it), and V6 batches start at Batch 1.
  Until then `version/6.0` mirrored `version/5.0` (a fast-forward at every
  push), batches were numbered on V5's line with the V6 tickets marked in
  the recap (`Red Thread V5 – Batch 37 (Findability 21; V6: Reality
  marks)`), and a V6 ticket was done only once the V5 build still looked and
  worked as before.
