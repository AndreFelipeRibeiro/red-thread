# Repository instructions

The shared rulebook for every agent working on Red Thread (Claude Code, Codex
or any other). It assumes no chat history. `CLAUDE.md` only imports this file.
A new rule goes here if every session needs it, otherwise in the linked file
or skill it belongs to, and never in an agent's memory.

**This file is the core. The rest is linked, and is followed just the same:**

| Read | When |
| --- | --- |
| [docs/HANDOFF.md](docs/HANDOFF.md): the current version, its branch and addresses, what bites, what is open | At the start of every session |
| [docs/STANDARDS.md](docs/STANDARDS.md): the stack, design, accessibility and interaction standards, Figma, translated text, released versions | Before writing app code, changing the interface or working in Figma |
| [docs/BACKLOG.md](docs/BACKLOG.md): how tickets are ordered, nested, filed and batched | Before filing, claiming or choosing a ticket |
| [docs/WORKFLOW.md](docs/WORKFLOW.md): how work moves from idea to production, the tracks, who approves what | When a stage or an approval is in question |
| [docs/glossary.md](docs/glossary.md): the one name for each idea, in both languages | Before writing a string |
| [docs/decisions.md](docs/decisions.md), [docs/history/](docs/history/) | Search them when a choice is in question; don't read them through |

**Skills**, in `.claude/skills/`: Claude Code runs them, any other agent reads
and follows the same files.

- [close-ticket](.claude/skills/close-ticket/SKILL.md): claim, hand off and
  close a ticket.
- [ship-batch](.claude/skills/ship-batch/SKILL.md): every push and merge.
- [log-session](.claude/skills/log-session/SKILL.md): the recap and the purple
  calendar event.
- [promote-design](.claude/skills/promote-design/SKILL.md): an approved design
  into the library and App Screens.
- [figma-tokens](.claude/skills/figma-tokens/SKILL.md),
  [figma-components](.claude/skills/figma-components/SKILL.md): Figma against
  the code.
- [catalog-change](.claude/skills/catalog-change/SKILL.md): a title added,
  removed or revised, and everything that reads it.
- [release-day](.claude/skills/release-day/SKILL.md): what went stale when a
  title came out.

"The current version" below is the one docs/HANDOFF.md names, with its branch.

## Start of every session

1. `git status` in `red-thread-wip`. Several sessions share this folder, so
   uncommitted changes you didn't make are normal. Never edit, stash, reset,
   discard or commit another session's work. If it's in a file you need, find
   out who holds it (the ticket's Trail, the linked sessions) and ask before
   touching it.
2. `git fetch origin`. If the current version's branch moved, fast-forward
   only (`git pull --ff-only`), on a clean tree.
3. Open the backlog's **All tasks** board. Anything in **Ship approved** comes
   first, since Andre has cleared it: the orchestrator commits it, pushes it to
   staging and completes it; any other session tells the orchestrator. Then
   take the right ticket and claim it before writing code.

## Code

- **Every dependency is pinned exactly** (no `^`, no `~`). Re-pin after the
  shadcn CLI adds a component.
- **TypeScript at full `strict`**: `npm run typecheck` is green before work is
  handed over. **Never add `any` or a new `@ts-nocheck` to get there.**
- **The files talk through `window.*`** on purpose: QA checks read it.
  Replacing it with imports is its own ticket. Keep `src/main.ts`'s import
  order, and keep the Explainers and everything outside the MCU in the second
  download (docs/HANDOFF.md, "The two downloads").
- **Nothing in the app loads from `qa/`**, which is development-only.
- **A catalog change is never made on its own**: it runs `catalog-change`.
- **Styles go on the components, with the design system's tokens**: no raw
  colors or sizes, no new stylesheet, and the type roles for every font size.

## Commands

- Install: `npm install` (Node 18+). `qa/` installs separately, once per
  machine: `bash qa/setup.sh`.
- Run: `npm run dev`, then `http://localhost:8126/`. The port is fixed, since
  Google sign-in works on no other; if it's taken, the server stops.
- Type check: `npm run typecheck`. Build: `npm run build`, then
  `npm run preview`. The app can't be opened from the source tree.
- **Per ticket, before handing it over:** `bash qa/quick.sh <the ticket's own
  check>`. It adds every check `qa/checks.json` lists for the files changed. A
  new check goes into `checks.json` in the same change.
- **Before a push:** the full regression, then the smoke test after the
  deploy: `ship-batch` has both, and when they can be shortened. Never run it
  just because a ticket is finished.
- One test run at a time on this computer; the runner refuses
  a second one ("NOT STARTED", which is not a failed check). How the checks
  work and how to write one: [qa/README.md](qa/README.md).
- Update a check in the same commit that changes what it looks for.
- The checks are headless Chromium. Also look at the change in a browser, on
  desktop and at phone size, in English and Portuguese, and record what you
  did and didn't verify (real iPhone Safari, for example).

## Branches, deploys and approvals

- GitHub `AndreFelipeRibeiro/red-thread`, Vercel project `red-thread`. Every
  branch deploys through Vercel's Git integration. Build settings live in
  `vercel.json`, never in the dashboard, whose settings would reach every
  branch, production included. Check a deploy with the commit status on GitHub.
  Never create a repository under the old name, `MCU-Connections`: it would
  break the redirects from the old addresses.
- **Two folders**, side by side in `Developer/Red Thread/`: `red-thread-live`
  is `main`, production, for merges and hotfixes only. `red-thread-wip` is the
  current version, a linked worktree of the first. It can look missing or
  "prunable" from a sandboxed shell; it is not. Move either only with
  `git worktree move` or `repair` (the main checkout: `mv`, then `repair`
  inside it), never in Finder. At a new version, `red-thread-wip` switches to
  its branch; no new folder is made.
- **`main` is production**, `https://redthread.tv/`. The current version's
  branch is staging. Released versions are frozen: nothing is committed to
  them (docs/STANDARDS.md, "Released versions").
- **Work stays local and uncommitted until Andre approves that revision**, in
  chat or by setting the ticket to **Ship approved**. Approval never carries
  over to a new revision, a later batch or another ticket. Don't push layout
  experiments for review.
- **Work ships in batches**: a few tickets built and checked, pushed to staging
  for Andre to try, often on a phone, then merged when he approves. When he
  says to commit or push a batch that is in Awaiting review, that is his
  approval of those tickets.
- **Never merge to `main` without his explicit approval for that merge.** From
  an up-to-date `main`: `git merge --no-ff <the current branch>`, push, then
  fast-forward the branch so both match.
- **Hotfixes** are made on `main` in `red-thread-live`, with his approval for
  that change, then merged into the current version.
- **Tags** need his approval too.
- Never run `git reset --hard`, `git checkout -- .`, `git clean`, `git stash`,
  a rebase, a force push or `git worktree prune` without his approval.

## Commits

- One commit per ticket where possible. The author is
  `Andre Ribeiro <19270235+AndreFelipeRibeiro@users.noreply.github.com>`, with
  a blank line and a co-author trailer naming the tool and model really used:
  `Co-Authored-By: Claude <model> <noreply@anthropic.com>` or
  `Co-authored-by: Codex <codex@openai.com>`.
  Keep existing credits. Never claim tools or checks that weren't used.
- Every committed change gets a CHANGELOG.md entry with the real time from
  git (`ship-batch`). Keep README.md current when behavior, setup, release
  status or workflow changes.
- Before pushing, check the staged content and the commit's details for
  personal emails, home paths and secrets, and that the pushed tree is the one
  you tested.

## Tickets

The backlog is one Notion database for every version, **Red Thread -
Backlog/Tasks (MASTER)**
(`https://app.notion.com/p/4189e188029f809c9a95e8b91ae22bdf`, data source
`collection://6d19e188-029f-8328-8e70-07717fc07aa6`).
[docs/BACKLOG.md](docs/BACKLOG.md) has its fields and rules. The ones that
bite most often:

- **Andre sets the priority**: the order of the "Backlog (priority)" view, top
  first. Take the top unclaimed ticket unless he names others.
- **A request in chat becomes a ticket first.** Claim only tickets with no
  Sub-items.
- **Read the whole page, images included**, and the frames in its **Figma**
  field with their annotations.
- **Every ticket gets a Track and its Type's icon.** Only one that ships as a
  commit takes a Batch, and everything claimed before the push joins the
  current batch.
- **Design approved and Ship approved are Andre's flags.** Never set them.
  Design approved is not approval to commit. Ship approved covers that
  revision, on staging only. His words in chat count the same.
- If the work changes after approval, it goes back to Awaiting review.

## Shipping and logging

- **Every push and every merge runs `ship-batch`**, unasked, all of it in the
  same turn, and checked before the turn ends: the Batch check, the Figma
  gate, the copy check (`node tools/release-check.cjs --copy`), the search
  questions, the regression, the push, the smoke test, the CHANGELOG, closing
  the tickets, the calendar event and the recap.
- **Every session gets its purple calendar event and a recap**, after a push
  or when Andre approves a ticket with no commit (`log-session`).
- **Figma leads.** The library is kept whole, and nothing is written to the
  Figma files unless the ticket or Andre asks. Only Andre publishes.

## Language

- The public name is **Red Thread** (Portuguese: "o Red Thread"), and every
  shared link uses `https://redthread.tv/`. `mcu` stays the internal prefix:
  the `mcu.*` saved-data keys (renaming them would wipe visitors' saved
  progress), `window.MCU_*`, class names (QA reads them) and the Supabase
  address are never renamed in passing. "MCU" is right where it means the
  Marvel Cinematic Universe, and history files stay as written.
- **Two mindsets, First watch and Rewatching.** Every feature and every piece
  of visitor-facing writing is checked through both, spoilers first, and its
  ticket says what each one sees (docs/STANDARDS.md, "The two mindsets").
- **Facts are never invented**, in the app or anywhere else: each has a
  source, and what can't be confirmed is left out or said to be unknown.
- **American English everywhere**: the app, code, commits, docs, tickets,
  calendar and chat. Existing names aren't changed in passing.
- **One name per idea**: docs/glossary.md. Add a row when you name something.
- **Visitor-facing text is translated, never hard-coded.** New Portuguese
  counts as approved (Andre, 2026-12-28), so don't ask for it line by line.
  Ask only when there's a real question about what the translation should be:
  a term the glossary doesn't settle, a new name for something, a title with
  no confirmed Brazilian name, or two readings that say different things. Ask
  about that line alone, with your pick. Errors a visitor sees are plain
  sentences that name no library, service or code; the detail goes to the
  console. How to add a string, and why title ids never change:
  docs/STANDARDS.md, "Translated text".

## Secrets and privacy

- Never write secrets into the repository, commits, the CHANGELOG, Notion or
  chat: no service-role or secret keys, OAuth client secrets, database or SMTP
  credentials, session tokens or personal emails. The Supabase project URL and
  publishable key in `config.js` are public on purpose.
- No machine-specific home paths or real user data in tracked files; account
  values come from the active session at runtime.
- Don't echo a suspected secret in output or reports. Removing it from a file
  doesn't remove it from history: explain the exposure and get approval before
  any history rewrite or force push.

## Deferred

- **Email and password accounts** need their own plan and Andre's approval.
  Add no forms, recovery handlers or SMTP settings before then.
- **Supabase's free tier** pauses idle projects. Accept it; no keep-alive.
- Ideas with no Version stay Deferred until Andre moves them.

## Several agents at once

Sessions, Claude's and Codex's, work side by side in `red-thread-wip`. One
session owns a feature and its files at a time, and the ticket's claim says
who. The orchestrator session runs every push and merge. When asked to review
another session's work, read it (`git diff`) and report; edit only if Andre
asks. docs/WORKFLOW.md, "Several sessions at once", has the rest.
