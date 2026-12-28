# Workflow playbook

How any change to Red Thread moves from an idea to production and back:
the stages, the tracks, who does what, and where each piece of work lives.
This file is the source of truth for the process. [AGENTS.md](../AGENTS.md)
holds the rules for carrying out each step (commits, QA, Figma upkeep,
calendar format) and links here rather than repeating it.

Agreed with Andre on 2026-11-20 (Notion epic "Workflow playbook: one
end-to-end, two-way process from idea to production"). The stage
descriptions and decisions below use his wording from that epic.

## The loop

Nine stages, each with a name, so a ticket, a Figma page or a chat can say
exactly where a piece of work stands.

1. **Idea:** a ticket, with the placement check.
2. **Explore:** usually lo-fi prototypes in Claude Design, but not a hard
   rule: some ideas are better explored straight in hi-fi.
3. **Design:** hi-fi in Figma, built from the library. There's no mid-fi
   stage now that the library exists and chat can use it. Each exploration is
   versioned, and the selected one is clearly marked.
4. **Design approved:** Andre signs off. The ticket records the frame link
   and the version.
5. **Library:** the approved design is promoted to the library and App
   Screens, and Andre publishes. Always followed.
6. **Build:** the code follows the library. Always followed.
7. **Ship:** batch, staging, Andre's review, merge.
8. **Reconcile:** a drift check from code to Figma, and explorations
   archived.
9. **Log:** CHANGELOG, closing the Notion ticket, the calendar event.

It is two-way. Figma leads a change to the look (stages 3 to 6). When code
changes how something looks without a design first (a fix, a new state),
the Figma component is updated in the same ticket ([STANDARDS.md](STANDARDS.md), "Figma").
Reconcile catches whatever slipped through.

### What each stage produces

| Stage | Produces | Lives in | Moves on when | Ticket status |
| --- | --- | --- | --- | --- |
| Idea | A ticket: the request, why, done when; Track; placement (parent epic or standalone) | Notion master backlog | Someone claims it (top of the "Backlog (priority)" view first) | Backlog |
| Explore | Options to compare, named A, B, C…, each round versioned (see "The paper trail") | Claude Design (a claude.ai artifact), or straight in Figma Explorations | Andre picks a direction, written in the ticket's Trail | In progress |
| Design | Hi-fi frames built from library instances, each exploration a named Figma version, the selected one marked; behavior as Dev Mode annotations. Light first (Dark too when it's cheap); Portuguese only once a direction is close or approved, not in the first rounds (Andre, 2026-11-27) | Figma Explorations file | Andre reviews it | In progress, then Awaiting review |
| Design approved | Andre's sign-off; the ticket's **Figma** field holds the exact frame (`node-id` link) and the body names the approved version | Notion ticket | Andre sets it | **Design approved** |
| Library | The design as a component, variant or property in the Design System, then in the App Screens frames that show it; Andre publishes; each changed asset reads Current | Figma Design System, App Screens | Publish checked; the ticket's "Figma: library + App Screens updated" item is ticked | Design approved |
| Build | Code that follows the library and tokens (when the design changed a variable, the Figma ⇄ code check brings it into the code first); the ticket's QA check; Awaiting review with what was verified, and a before and after when the change shows in the app (see "Before and after") | `red-thread-wip`, uncommitted | Andre approves that revision | Awaiting review, then **Ship approved** |
| Ship | A commit, the batch pushed to staging after the Figma gate (library and App Screens updated and published, each changed asset Current, tokens in sync), regression and smoke test, Andre's review on staging, the merge to `main` with his approval | GitHub, Vercel | Pushed (staging) or merged (production) | Ship approved |
| Reconcile | The Figma ⇄ code check's report (tokens, components and App Screens), each difference fixed or ticketed; explorations archived on their own page (every earlier round inside Iterations, a named version, a `Shipped` note naming the choice; the page keeps its number and ✅) | Figma, Notion | Nothing drifts that isn't ticketed | — |
| Log | The CHANGELOG entry, the ticket closed (Completed, ✅, Completed on, Completion order, commits), the calendar event, the recap in chat | Repo, Notion, Google Calendar | Done | Completed |

Explore and Design are skipped when there's nothing to design: a bug fix
that doesn't change the look, a data change, a workflow change. Library and
Build are never skipped for work that changes how the app looks.

### Before and after

A ticket whose change shows in the app (a Bug, Visual or Improvement you can
see) goes to Awaiting review with a **before and after** (Andre, 2026-12-08:
"how we can incorporate having before and after as part of our tickets more
often, without over burden our process or creating a lot of duplication with
what's already in Figma"; "Let's also add a short caption under before and
after").

- **From the app, not Figma.** Figma holds the design; the pair shows what
  the app actually changed, so nothing is copied between them. Figma-only,
  QA, data and process tickets skip it.
- **One pair**, same address, size, language, theme and crop. "Before" is
  staging (the last push), so nobody has to capture it before editing;
  "after" is the dev server on 8126. Add a second pair only when phone and
  desktop, or English and Portuguese, really differ; a short video only when
  the ticket is about motion.
- **One command:** `node qa/before-after.js --path "/?order=desc" --size
  desktop` (options at the top of the file: `--size phone`, `--lang pt-BR`,
  `--selector`, `--clip`, `--do`, `--motion reduce`). It prints the two
  file paths; upload both to the ticket.
- **Where:** a `## Before and after` section near the top of the ticket,
  above the Trail, in place of prose describing the look (not in addition to
  it). Under each image, a **one-line caption** saying what to look at, for
  example "Before: Earth-828's line drops straight into Doomsday" and
  "After: the line leaves the lane's last title, the mirror of Start to
  end". Behavior and timings stay text, as before.
- **Reused, not redrawn:** where a design board's "Today, from the library"
  needs a dated app screenshot ("not in the library yet"), use the ticket's
  "after" image.

### The paper trail

Each tool keeps its own files, so a ticket that goes through Explore or
Design carries a map of where its work lives. Without one, finding the idea,
the prototypes, the explorations and the approved version means searching.

**A Trail section on the ticket.** It is a `## Trail` heading near the top of
the page body, with one line per stage. Whoever finishes a stage adds its
line in the same session, with links and dates. A stage that was skipped
says so, and a stage not reached yet stays "—".

```
## Trail
- Idea: <who, date, where it came from>
- Explore: <Claude Design link> · explore v1 (date) · explore v2 (date) · direction <letter> picked (date): <link to its artboard>
- Design: <Figma page link> · frames A · v1, B · v1… · ✅ approved board: <section link>
- Design approved: <frame link> · version "<short name> · approved YYYY-MM-DD" (or, approved in chat: Andre, in chat, YYYY-MM-DD ("<his words>"))
- Library: <component links> · App Screens <frame links> · published (date)
- Build: <commits> · Batch <n>
- Reconcile: Figma ⇄ code check (date) · explorations archived (date)
```

**Names.** Every name starts with the ticket's **short name**: its title up
to the colon ("Phone Explore", "Titles headings"). When that would be
unclear (a title starting "Library:" reads as the library itself), the
ticket's Idea line names a longer one ("Library states").

| What | Where | Name |
| --- | --- | --- |
| Claude Design prototype | claude.ai | `<short name> · explore v1`, then `v2`… for each round |
| Explorations page | Figma Explorations (HI-FI), one page per ticket, the newest at the top of the page list. An explainer (In depth) gets its page under the `EXPLAINERS` divider instead, below the feature rounds and above the Archive divider, newest on top there, numbered in the same sequence (`✅ 17 · Multiverse explainer`; Andre, 2026-12-14) | `🚧 NN · <short name>` while its rounds are open, `✅ NN · <short name>` once the page has its approved board: the next two-digit number (`✅ 07 · Fewer labels`; [STANDARDS.md](STANDARDS.md), "Figma"; see "The page's mark" below) |
| Exploration frames | On that page | `A · v1`, `B · v1`…; a new round of the same option is `A · v2` |
| State frames | A ticket that draws several states, each with no alternatives | `<component> · <state> · v1` (`Guide card · not followed · v1`) |
| The approved board | On that page, first, on the left: one section holding every approved state, from every round and direction | `✅ <short name> · approved` (`✅ Fewer labels · approved`); the frames inside keep their round names (`B · v2`) |
| Approved version | Figma's version history of the Explorations file | `<short name> · approved YYYY-MM-DD` |
| Shipped page | Where it was in the page list, once its design ships: an approved page is never moved under the Archive divider | Unchanged (`✅ NN · <short name>`), with a `Shipped` note on the page |
| Archived page | Below the Archive divider: only a page with no approved direction (dropped explorations, a page before a reboot) | `Archive · <short name> · <date>` |

**How a page is laid out** (Andre, 2026-12-28: "let's have them organized
right to left, as opposed to top/bottom. That means we start with the latest
on the further left, and the older versions are to the right"). It applies
to every Figma file with rounds, and Andre's portfolio follows the same rule:

| Order, from the left | What | Color |
| --- | --- | --- |
| 1 | The round to look at now, or the ✅ board once there is one, then its `Changed in build` card | White |
| 2 | `Iterations · history, not for build`: every earlier round, newest on its left, oldest on its right | Gray, `#E4E4E7` |

- **One row.** Every section's top sits at y 0, and the rounds inside the
  gray area share one top too. Nothing is stacked under anything else.
- **Spacing.** 1500 px between the current round and the gray area; inside
  it, 240 px of padding and 400 px between rounds.
- **The gray area starts with the second round**, whether the page is 🚧 or
  ✅, so the only white round is the one to review.
- **A new round** goes on the far left. The round it follows moves into the
  gray area as its first one, whole: its notes, comments and Today frames
  come along. The page grows to the left, so older rounds stay where they
  are.
- **Section names** say the round, what it is and where it stands:
  `Round 3 · Your three comments · For review`, then `· Commented`,
  `· Not picked` or `approved, moved to the approved board`.
- **Move sections, never copies**, so comments stay attached to their
  frames. Save a named version before moving anything. Figma's canvas ends
  about 65,000 px from its center on each side.
- **The layer list matches**: the current round on top, the gray area under
  it.
- **Pages from before this rule** stay top to bottom, and are rearranged when
  they get their next round. 48 and 49 were the first two.

**One approved board per page** (Andre, 2026-11-30: "Only one section per
page should be marked as approved, with only the exception in cases
explicitly discussed … Before moving anything into build a consolidated
board with all states approved across multiple directions need to be
created"). It applies to every Figma file with rounds, Explorations first:

1. **✅ marks approval: the section, and the page's name.** The section that holds the
   approved design starts its name with `✅ `, and it is the only ✅
   section on the page. A second one needs Andre's explicit OK, recorded on
   the ticket's Trail. ✅ appears in two places only: that board's name and
   the page's name (Andre, 2026-12-06: "we should avoid using that
   prominent green check anywhere else beyond the final selection /
   Section"). Rounds, notes and captions say it in words: a round whose
   states went to the board reads `approved, moved to the approved board`. Frames no longer get ` · ✓ Selected` (the suffix
   used before 2026-11-30); where an older page still has it, the frame
   moves to the board and loses the suffix.
2. **Consolidate before Build.** Before a design goes to Build, every state
   approved so far, from every round and direction, goes into that one
   board, first on the page: the full approved set in one place. Earlier
   rounds keep their frames and lose their ✅. The ticket's **Figma** field
   and the Trail's Design line link the board, and Design approved names
   the Figma version saved with it. Two more rules for the board (Andre,
   2026-12-06: "we should always create a new board with all the screens
   that were approved that may be spread out throughout different rounds
   of iteration, and any other screens that may be needed for the full
   implementation of a given feature. On that board we should also only
   have the layouts of the desired implementation, nothing showing the
   as-is/Today state"):
   - **Complete for Build.** Besides the approved frames, the board draws
     every other screen the build needs: the states, sizes and orders the
     rounds only described in notes. A screen added this way is labeled
     as added at consolidation, so Andre sees what he hasn't reviewed.
   - **Only the design to build.** No Today, as-is or as-built frames on
     the board. They stay in the gray area.
3. **Keep it whole.** A later round that approves more states adds them to
   the board, replacing what they supersede, so the board is always the
   whole approved design and the only place Build reads from.
4. **When it's unclear, the live app decides** (Andre, 2026-11-30: "For
   the ones without a findable ticket, let's go by the live
   implementation. Same thing for the ones with multiple 'approved'"). A
   page with no findable ticket, or with more than one round that reads
   approved, gets a board that matches what the app does today.
5. **The board, then the history** (Andre, 2026-12-06: "I do like having
   access in one place to both the final designs and the past iterations
   … perhaps we find a way of better delineating within that page what
   was approved, versus the iteration 'playground'"). Once a page has its
   ✅ board, everything else on the page goes into the gray section to its
   right, `Iterations · history, not for build` ("How a page is laid out",
   above): every round, its Today and
   as-built frames, notes, `Parts · …` and the page's `Archive · …`
   options. The board stays on white, on the left, and on top of the layer
   list. A page header frame and loose components stay outside. A later
   round on an approved page is drawn inside Iterations, on its left.
6. **Changed in build** (Andre, 2026-12-07, approving the orchestrator's
   proposal: how to tell what was approved in concepting from what was
   refined during the build). The board is never redrawn to match the
   build: it stays the record of what Andre approved, with the Figma
   version saved at Design approved. What shipped lives in the library
   and App Screens. A design that changes after approval (a review note,
   a rule decided in chat, a fix found in Build) gets one line on a text
   card beside the board, `Changed in build`, on white just right of the
   board and outside Iterations. Its lines are numbered, and each says:
   - what changed, in a few words;
   - who decided it and when, with their words where there are any
     (Andre, 2026-12-07: "Let's follow the desktop closer");
   - the ticket, and the App Screens frame or library component that now
     shows it, or "in code only, not in App Screens yet".

   Three more pieces make a change visible where people look (Andre,
   2026-12-07, after the pilot on ✅ 19 · Multiverse (Mobile): "Keep this
   format"):
   - **A tag on each outdated frame.** Above the heading of every board
     frame the change makes out of date: `Changed in build · N — <what>`,
     amber text, no ✅. The frame itself is not touched.
   - **A Read me line.** The board's Read me opens with "Approved <date>.
     This board is the record of that approval, not the app today: what
     ships is App Screens and the Design System. Changes since: the
     Changed in build card."
   - **"Today, from the library."** Beside the card, in the same white
     `Changed in build` section, a few numbered visuals of the changes
     you can see (about 4 to 6; behavior and timings stay text). Andre,
     2026-12-07: a quick visual cue, "not meant to be a exhaustive and
     full representation of the up-to-date state". Use library instances
     where the library has the change, App Screens frames where only App
     Screens draws it, and a dated screenshot of the app, captioned "not
     in the library yet", where it is in code only.

   The card and the tags are text. Neither the section nor the tags carry
   ✅, and nothing goes inside the board. Whoever updates the library and App
   Screens for the change writes the line in the same step, at the latest
   at the Figma gate before the push. The ticket's Trail keeps the long
   version. When the design ships, the card stays beside the board, and
   the page's `Shipped` note says whether anything changed in build. The
   first one: ✅ 19 · Multiverse (Mobile), section `649:3105`.

**Link to the picked option, not just the canvas.** A Claude Design canvas
opens on one artboard when its link ends in `#artboard-<file name without
.dc.html>`, for example
`https://claude.ai/artifact/LYLoGn8jQpWy2VGDjG8LMd#artboard-DetailsFirst`
(`#play-<name>` plays its flow instead). The link opens the canvas's
current version; there is no known link to an older one, which is why
each round is named `explore vN`, and a round that has to survive later
edits is kept as its own artboard (`E · v1`, `E · v2`) rather than
overwritten.

**Drafts of a library change.** A ticket that adds a state, variant or
property to existing library components drafts it on a page
`Drafts · <short name>` in the Design System, not in Explorations:
`tools/figma/build.js` binds to the Design System's own variables and
styles. Before asking for approval, add the drafts to
`tools/figma/components.json` and run the components check on them (the
`figma-components` skill), so a weight or a token that differs from the
app is caught at Design, not after. At the Library stage each draft becomes
a variant (a new node) and the draft page is removed, so the Trail's Design
line keeps the drafts' names and says they were promoted, and the Library
line links the variants.

**The page's mark** (Andre, 2026-12-06: "For the design explorations
approved, can we please add a check mark in the front on the page name?
That way it's easier to see which ones I've already looked/approved";
"For the ones still in progress let's add 🚧"). Every Explorations page
name starts with its state:

- `🚧 ` from the page's first round until Andre approves a direction.
- `✅ ` once the page holds its `✅ <short name> · approved` board. Whoever
  builds that board renames the page in the same step.
- A later round on an approved page (a follow-up, a tweak) leaves the `✅`.
- The `✅` stays after the design ships: the page stays in the list with its
  number. Only pages under the Archive divider, which were never approved,
  drop the mark; their `Archive · …` name already says it.
- `🗃️ ` when Andre parks the work after approval: the design isn't built, or
  its build is taken out before it ships (Andre, 2026-12-07: "Let's use this
  icon 🗃️ in Figma for a page that was parked"; `🗃️ 20 · Connections lens`).
  The page keeps its place, its number and its approved board; a "Changed in
  build" card beside the board says what was parked, with Andre's words, and
  the ticket goes to Deferred.

**Previews of the design system** (Andre, 2026-11-30). Explorations holds
UI and interaction work only. A board that shows the system itself, such as
tokens, colors and foundations, goes on the Design System's **Previews**
page (`454:672`, right after Changelog). Each preview gets one section,
newest on the left, and is archived once it ships. The difference from Drafts:
a draft is a component, variant or state being built, and it becomes a
library node at the Library stage. A preview is a board to look at and
decide on, and it never becomes a node itself.

**Retired page numbers:** in Explorations, `02` and `04` stay unused
(Andre, 2026-11-30: their countdown rounds were combined into
`01 · Countdown`), so a new page takes the next number after the highest.

**The ticket's Figma field** holds only the approved board (a `node-id`
link to its `✅` section), or the selected frame where a ticket has no
rounds. Claude Design links, other options and earlier rounds go in the
Trail, never in that field.

**Drafts on a ticket's page: the latest on top, earlier ones collapsed**
(Andre, 2026-11-29). When a page holds more than one version of the same
draft (posts, a pitch, a listing, copy), it has to show at a glance which
one was used:

- The latest version keeps a plain heading that says what it is: posted,
  submitted, live, or still a draft (`## Launch-day social posts (v3,
  posted 2026-11-28)`).
- Every earlier version goes into one collapsed toggle heading right below
  it, `Earlier drafts` (a `<toggle heading="h2">` through the Notion API),
  newest first. Each is a `### vN (date, …, replaced by vM)` heading, with
  its own subheadings one level down. Nothing is deleted.
- Whoever writes a new version moves the previous one into the toggle in
  the same edit.

## Tracks

Every ticket has a **Track**. Design-only, Notion-only, build and marketing
work share one backlog, and the Track says which stages a ticket goes
through, what "done" means, and how its session is logged.

| Track | What it covers | Stages | Done when | Batch |
| --- | --- | --- | --- | --- |
| **Development** | Anything that changes the app: features, fixes, the look in code | All nine, skipping Explore and Design when nothing is designed | Shipped (pushed, then merged), and logged | Yes, always |
| **Design** | Design work whose deliverable is in Figma: explorations for a direction, the library and App Screens, brand | Idea, Explore, Design, Design approved, Library, Reconcile (archive), Log | Andre approves the design; it is promoted to the library where it applies, archived, and logged | No |
| **Marketing** | Promo videos, social images, launch material | Idea, Explore, Design, Design approved, Log | Andre approves the final asset and it is delivered where it goes | No |
| **Ops** | How we work: the playbook, AGENTS.md, skills, QA tooling, Notion and Figma housekeeping | Idea, Build, Ship (only when it changes the repo), Log | Repo changes: shipped. Notion-only: Andre approves it | Only when it changes the repo |

A Development ticket that needs design keeps that design on the same ticket. It
goes through Design approved and then on to Build (decision, 2026-11-20). A
Design ticket is for design that isn't built on that ticket. When its
outcome needs code, the build is written as Development tickets under it, as
the Phone Explore direction was. Such a ticket closes in the push that ships its last build
ticket (staging or production, whichever comes first), once its
explorations are archived; Ship approved counts as Andre's approval of a
Design ticket as well as Design approved (Andre, 2026-12-07; the
`close-ticket` skill).

### Batches

**A batch is a release: a ticket takes a Batch only if it ships as a
commit** (Andre, 2026-11-21). That means every Development ticket, and Ops
tickets that change the repo. Design and Marketing tickets never take a
Batch, and neither do Notion-only Ops tickets. They have their own
definitions of done, so design work is never held to a release's timing.

The rest of the batch rule stands ([BACKLOG.md](BACKLOG.md)). The
current batch is the one after the highest Batch on a Completed ticket of
this version, counting only that version's own batches (the `close-ticket`
skill, "Choosing the Batch").
Every ticket that ships in the next push joins it, however late, and a new
batch starts only after the current one ships. Every ticket, whatever its
track, takes a **Version** once it is scheduled.

### Major features

A Development ticket that adds something visitors would come for (a new kind
of page, a new way to explore, new content) has the **Major feature**
checkbox ticked when it is filed or routed. Andre confirms it with Ship
approved. The batch that ships it also carries a What's new line and the
feature's place in the page text, `llms.txt`/`llms-full.txt`, links and the
sitemap. After the merge, Andre gets the addresses to request in Google
Search Console (the `ship-batch` skill, "Major features"; Andre, 2026-12-14).

### Several sessions at once

- **One orchestrator** for the current version (docs/HANDOFF.md names the
  version): it files and routes the tickets, sets the file hand-offs, and does
  every push, merge to `main` and tag, and these rules. Other sessions report
  to it.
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

How V5 and V6 ran side by side, and the splits, are in
[history/V5-V6-side-by-side.md](history/V5-V6-side-by-side.md).

### Logging by track

Every session of work gets **one purple calendar event**, whatever its
track (Andre, 2026-11-21: design, marketing and Notion-only sessions were
logged after the fact and overlapped). The format is the batch event's
(the `log-session` skill); what changes is the title and the
moment it's made.

| Track | Event title | Made when | Ticket closes |
| --- | --- | --- | --- |
| Development, and Ops in the repo | `Red Thread V<current> – Batch <n> (<keywords>)` | the batch is pushed (the `ship-batch` skill) | at the push, with its commit |
| Design | `Red Thread V<current> – Design (<keywords>)` | Andre approves the session's ticket | at his approval: no commit |
| Marketing | `Red Thread V<current> – Marketing (<keywords>)` | Andre approves the session's ticket | at his approval: no commit |
| Ops, Notion-only | `Red Thread V<current> – Ops (<keywords>)` | Andre approves the session's ticket | at his approval: no commit |

- **A session** is one sitting of work, from its first message or action to
  its approval, push or last handoff. A sitting that works on several
  tracks gets one event per track, each with its own tickets; a batch
  built overnight and the next morning's review fixes are two sessions.
- **The time is real**: the session's first message or action to its
  approval, push or last handoff, in America/New_York, never estimated.
  A design session's ticket may be approved hours later: the event ends
  at the last handoff, not at the approval.
- **Accurate, never doubled.** The time is never moved to avoid Andre's
  own events (Andre, 2026-11-21). Before creating an event, list that day's
  events. If another agent's event already covers this session (two agents
  in parallel, or a session already logged), add this session's bullets to
  it and widen its time; if it already lists the ticket, add nothing. If
  Andre made a placeholder for the same work, edit it into the log (title,
  purple, real times, bullets, his notes kept) rather than adding a second
  event or deleting his.
- **Who logs it:** whoever closes the session's ticket, in the same turn:
  Claude Code or Codex with the Google Calendar connector, or Claude in
  chat for a chat-only session. A session Andre does on his own is his to
  log, or he asks an agent to.
- **Closing a ticket with no commit** (Design, Marketing, Notion-only Ops):
  on Andre's approval, Status Completed, the ✅ icon, **Completed on** = the
  approval time, the next **Completion order**, no Batch and no Latest
  commit. The body lists what was delivered (the Trail's links: Figma
  frames, the published asset, the Notion pages changed).
- **Bullets** (Andre, 2026-11-21): each opens with one or two bold words
  naming its subject (**Workflow playbook:** …), linked to its ticket in
  the event; app changes first, then design, then process; one line each.
  The chat recap uses the same bullets.

## Approvals

Andre is the only one who approves, and each approval covers one thing:

| Approval | Means | How it's given |
| --- | --- | --- |
| **Design approved** | The design is signed off. Build may start once it is in the library | The status, set by Andre, or in chat. A chat approval is recorded in the Trail's Design approved line (who, date, his words); the status stays Andre's to set or not |
| **Ship approved** | That revision of that ticket may be committed and pushed to staging | The status, set by Andre, or in chat |
| **Merge** | That batch may go to `main` (production) | In chat, each time |
| **Tag** | A version tag may be created and pushed | In chat, each time |
| **Library publish** | Andre publishes the Design System himself | In Figma |

No approval carries over to a new revision, a later batch or another ticket.

## Who does what

| Job | Andre | Claude in chat | Claude Code | Codex |
| --- | --- | --- | --- | --- |
| Write ideas as tickets | Yes | Yes | Yes | Yes |
| Set priority (Backlog order) | **Only Andre** | — | — | — |
| Explore (lo-fi) | Reviews, picks | Claude Design prototypes | Can publish prototypes as artifacts | — |
| Design (hi-fi in Figma) | Art direction, reviews | Builds from the library | Builds from the library (`tools/figma/`) | Through the Figma MCP |
| Design approved, Ship approved, merge, tag | **Only Andre** | — | — | — |
| Promote to library and App Screens | Publishes | Can build it | Builds it, checks the publish | Can build it |
| Build, QA, commit, push | — | — | Yes | Yes |
| Ship a batch (regression, push, smoke, CHANGELOG) | Approves | — | Yes | Yes |
| Reconcile (Figma ⇄ code check, archive) | Reviews | Archives explorations | Runs the check | Runs the check |
| Log (Notion close, calendar, recap) | — | For chat-only sessions | Yes | Notion yes, calendar to confirm |
| Promo videos | Direction | Workflow and tools (with Andre) | Renders and scripts in `promo-video/` | — |

### What each surface can do

| | Claude in chat (claude.ai Project) | Claude Code (desktop app) | Codex |
| --- | --- | --- | --- |
| Reads AGENTS.md | No: reads the Project's copy of the core rules | Yes (`CLAUDE.md` imports it) | Yes |
| Git, the Mac's shell, dev server, QA | No | Yes | Yes |
| Figma: read | Yes | Yes | Yes (Figma MCP) |
| Figma: write (frames, components, variables) | Yes | Yes (`use_figma`, `tools/figma/`) | Yes (`use_figma`) |
| Figma: upload images | To confirm | Yes (`upload_assets`) | To confirm |
| Capture the running app for Figma (`tools/figma/capture-dom.js`) | No | Yes | Yes |
| Notion | Yes | Yes | To confirm |
| Google Calendar (color and HTML description) | To confirm | Yes (Google Calendar connector) | To confirm |
| Claude Design | Yes | Artifacts only | No |

Rows marked "to confirm" are filled in once each surface has been checked.
A step a surface can't do goes to one that can, and the ticket says who
holds it.

Claude's and Codex's sessions share one worktree, each with its own files.
Uncommitted changes are the hand-off point, and the Notion claim says who
holds which ticket
(AGENTS.md, "Several agents at once").

## Design system releases

Every publish of the Design System is a **release**, logged in three places so
the history can be traced back (Andre, 2026-11-25: "I am missing version
control and log on the design system in general, as well as the App
Screens"). Figma's plugin API can't save a named version, so that step is
always Andre's; everything else is the agent's job, at the Library stage, in
the same session as the change.

1. **Name it:** `DS · YYYY-MM-DD · <short name>`, the ticket's short name. App
   Screens' own changes are `Screens · YYYY-MM-DD · <short name>`, named after
   the release they follow.
2. **Log it before Andre publishes:**
   - a row on the **Changelog** page of the Design System, and of App Screens
     when its frames changed;
   - an entry at the top of [design-system-changelog.md](design-system-changelog.md),
     with the components, variables and frames touched, and the ticket;
   - **links for Andre in chat**, with the request to publish: the Changelog
     row's own node link (`…/design/<file>?node-id=<row id>`, which opens the
     long Changelog page zoomed on that row), and a node link to each page,
     component set or frame that changed, so he can check everything before
     he publishes (Andre, 2026-12-08: "whenever we do update the DS, as part
     of the process can you please post a link to the change log page
     (ideally zoomed in at the top, on the update row for reading …), as well
     as a link to the page/artboard with the components that were updated").
     The same for App Screens' Changelog row and frames when they changed.
     **Link the canvas, not just the component** (Andre, 2026-12-17: "let's
     please always provide links here to the main canvas/artboards affected,
     so I can more easily double check them before publishing and saving the
     changes"): the section or artboard that holds each change, so the link
     opens it in context. Include every affected place, not only the new
     part: a section that moved or was resized, the Retired section when
     something was retired, and the App Screens frames it touches. One
     labeled link per place, listed in the publish request itself, in this
     chat, every time.
   - **the exact names, ready to paste**, with every request to publish or to
     save a version (Andre, 2026-12-17: "Please always provide the title for
     me to publish the DS, as well as to save file versions in Figma (DS, App
     Screens, etc.)"): the publish description, and the named version for
     each file that needs one: the Design System, App Screens, and
     Explorations for an approved board (`<short name> · approved
     YYYY-MM-DD`). One line per file, each in its own code span.
3. **Andre publishes** with the release name as the publish description (App
   Screens shows it when updates are accepted), then saves a named version with
   the same name (File → Save to version history). The agent checks each
   changed asset reads Current and marks the row Published.
4. **App Screens:** accept the update, then scan for instances whose fills
   override their component's (a token at a hand-set opacity renders solid
   outside the library), and save a named version there too.

Agents don't publish or accept updates in the Figma app. It was tried on
2026-12-07 and ended the same day (Andre: "Let's go back to our previous
workflow, this one in which Claude tries to take over and publish in Figma
directly doesn't seem to be working"): Figma reported updates as accepted
that never applied, and the Publish dialog and the Updates list mix in other
sessions' pending changes. When an agent checks what waits in App Screens,
it turns on "Show updates for all pages"; the default view lists only the
current page.

Archiving a shipped direction happens on its own page (Andre, 2026-12-07: "These should've stayed on that list of pages above, with their numbers and green check mark and all"): the approved
board stays on white on the left, with Changed in build beside it; every
earlier round goes inside the gray Iterations section (rule 5); a named version is
saved; a `Shipped` note names the choice, the ticket, the commit and the
library components. The page keeps its number and ✅ in the page list. Only
pages with no approved direction (dropped explorations, drafts, a page
before a reboot) go below the "--- Archive ---" divider of their file,
named `Archive · <short name> · <date>`, with a note saying what they are
and which ticket moved them. Nothing
is deleted that a named version or an archive page doesn't keep.

The Figma gate in the `ship-batch` skill checks that every ticket that
changed the library has its release logged.

## Where work lives

| What | Where | Holds |
| --- | --- | --- |
| Backlog | Notion **Red Thread - Backlog/Tasks (MASTER)** (https://app.notion.com/p/4189e188029f809c9a95e8b91ae22bdf), board **All tasks** | Every ticket, every version; the record of each stage |
| References | Figma [Red Thread – References](https://www.figma.com/design/Y5nR5BRabTbZA028Ewakfb), one page per topic; the matching private Mobbin collection ("Red Thread – <topic>") | Explore stage: other products' screens for a pattern, each with its app, why it's there and its Mobbin link, beside how Red Thread does it today. Linked from the ticket's Explore line. References only: never copied into the app |
| Lo-fi prototypes | Claude Design (claude.ai artifacts) | Explore options, linked from the ticket |
| Hi-fi explorations | Figma [Red Thread – Explorations (HI-FI)](https://www.figma.com/design/v2yL8aeK8uyRfgUfhVm74z) | Design stage: versioned explorations, the selected one marked, archived once shipped |
| Earlier explorations | Figma [file `HFwjyn1zLiNJGSfGtSfrr3`](https://www.figma.com/design/HFwjyn1zLiNJGSfGtSfrr3) (pages 1–8: Navigation to Explore E) | V5's first explorations, from before the library; history |
| Design System | Figma [Red Thread – Design System](https://www.figma.com/design/P92ZRC9X0R6WoCmoB8MG8P) | Variables, styles, icons, a component for everything the app draws; map in [figma-library.md](figma-library.md) and [design-tokens.md](design-tokens.md) |
| App Screens | Figma [Red Thread – App Screens](https://www.figma.com/design/FBDC4AxFAi5gyABtpdJM8Z) | The key screens, only library instances, Light and Dark |
| Social media and link previews | Figma [Red Thread – Social Media and OG link preview](https://www.figma.com/design/K08JKKD172ulOhUobzWFMb) (formerly "Launch carousel") | The launch carousel, captures, mockups, "OG · Link previews" |
| Promo videos | Figma [Red Thread – Promo Videos](https://www.figma.com/design/OwiXe60JUJ6SK2GngrU89l); the `promo-video/` folder beside the repo | Storyboards and frames; captures, scripts and renders |
| Before V4 | Figma [Red Thread – Before (V4)](https://www.figma.com/design/iDkkTvrXqP08Kxrs3XMfVf) | The pre-V5 screens with audit notes; history |
| Code | GitHub `AndreFelipeRibeiro/red-thread`: `red-thread-wip` (`version/7.0`, staging, since the V7 split on 2026-12-20; `version/6.0` is frozen at `v6-final` and `version/5.0` at `c40db5e`, STANDARDS.md, "Released versions"), `red-thread-live` (`main`, production, V7's code since 2026-12-20) | The app, its docs, the QA checks |
| Rules and context | [AGENTS.md](../AGENTS.md) (the core), [BACKLOG.md](BACKLOG.md), [STANDARDS.md](STANDARDS.md), the skills in `.claude/skills/`, this file, [HANDOFF.md](HANDOFF.md), [decisions.md](decisions.md), [glossary.md](glossary.md) | How to do each step; why things are as they are |
| Release history | [CHANGELOG.md](../CHANGELOG.md) | Every committed change, with real times |
| Design system history | [design-system-changelog.md](design-system-changelog.md), and the Changelog page of the Design System and of App Screens | Every Design System release and App Screens change, back to the first library (2026-11-17) |
| Time log | Google Calendar, Personal (fronted by Notion Calendar) | One purple event per session |

All Figma files live in the AFR team folder
(https://www.figma.com/files/folder/683084303).

## Still to come

These are the epic's other tickets. Each one fills in a part this file only
names:

- **One rulebook everywhere, chat side:** the core rules in the claude.ai
  Project, written by Claude in chat (the rules once kept in memory are
  now in AGENTS.md).
- **Pilot:** one real feature through the whole loop, with nothing done from
  memory.
