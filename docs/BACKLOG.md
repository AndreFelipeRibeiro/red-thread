# The backlog: how tickets are ordered, nested, filed and batched

Part of the rulebook ([AGENTS.md](../AGENTS.md)). Moved whole from there (Notion "How we work"), so it is read when a ticket
is filed, claimed or chosen rather than at the start of every session.

The backlog is one Notion database for every version: **Red Thread -
Backlog/Tasks (MASTER)**, under the top-level **Red Thread** page
(`https://app.notion.com/p/4189e188029f809c9a95e8b91ae22bdf`; data source
`collection://6d19e188-029f-8328-8e70-07717fc07aa6`; the **All tasks** board
is `view://f6b9e188-029f-83bb-a3bc-08b3404d87ee`). Since 2026-11-14 it
replaces the per-version boards: it started as a copy of **V4 Tasks** (V4's
completed tickets, the V5 tickets and the unversioned ideas), and the
**Version** field says which release a ticket belongs to. New versions do not
get a board of their own. **V4 Tasks** (under **Red Thread - V4**) and **V3
Tasks** (under **Red Thread - V3**) are history; do not add tickets there.

- **Priority = the order of the "Backlog (priority)" board view**, top
  first: Status = Backlog and no Sub-items, unsorted, so the user can drag
  cards into order (Andre, 2026-12-02). Take the top unclaimed ticket unless
  the user names others. Do not use another view's order (Notion keeps a
  separate manual order per view): **All tasks** sorts every column newest
  first (Completed by Completed on, then Completion order), and the **By
  track** board shows the same open tickets by Track, both for looking
  only. The user drags cards to set the order; agents cannot reorder cards
  and must not add priority numbers. A card titled `———` is the user's divider:
  tickets above it are the next ones to do.
- **Hierarchy: Epic > Task > Sub-task.** **Level** says which one a ticket is,
  and **Parent item** / **Sub-items** link them (Notion's sub-items relation).
  - Claim only **leaf tickets**: tickets with no Sub-items. An Epic, or a Task
    that has Sub-items, is a container: never claim it, set it In progress or
    put code against it. Work its children in their "Backlog (priority)" order.
  - A parent is Completed only when all of its Sub-items are Completed; the
    agent that completes the last child proposes closing the parent in its
    handoff, and the user approves it like any other ticket.
  - New work found while on a ticket becomes a new ticket under the same
    parent (Level and Parent item set), not extra scope on the current one.
  - **Placing any new ticket:** before creating it, check the Epics view and
    decide, in this order: (1) it belongs under an existing epic or task (set
    Parent item and Level); (2) it starts a new epic, when it opens an area of
    work with several tickets to come; or (3) it stays **standalone** (no
    Parent item, no Level), which suits one-off bugs and small improvements.
    Say which one you chose, and why, when you report the new ticket.
  - **When the user names an epic or a parent task** ("work the shadcn pass
    epic"), work its leaf tickets in their "Backlog (priority)" order, one at a
    time: claim, build, verify, hand off to Awaiting review, then take the
    next. Stop where the user said to stop (e.g. "stop after 1/5"), when a
    ticket is Blocked, or when the next one's "Before you start" isn't met,
    and say which ticket is next. Keep to one epic or batch per session.
  - The **All tasks** board filters out containers (Sub-items is empty), so
    every card on it is claimable; cards show their **Parent item** and
    **Level**. Epics are in the **Epics** table view, with their tasks listed
    under Sub-items.
  - Read the parent's page before starting a child: epics hold the goal, the
    audit or source behind it, and what is out of scope.
  - A "Before you start" line in a ticket names tickets that must be Completed
    first. A ticket Andre has already approved (Ship approved, or in chat)
    counts as done here, even before the push completes it. If they are not
    done, skip to the next leaf ticket and say so.
- Fields: **Status** (Backlog, In progress, Awaiting review, Design approved,
  Ship approved, Blocked, Deferred, Completed), **Track** (Development, Design,
  Marketing, Ops), **Assigned to** (Codex, Claude, Andre), **Type** (Bug,
  Improvement, Feature, Maintenance, Visual, Process), **Version** (V5, V6, V7),
  **Level** (Epic, Task, Sub-task), **Parent item** / **Sub-items**,
  **Batch** (Batch 1…n), **Source**, **Figma** (frame links), **Latest commit**,
  **Completed on** (date-time), **Completion order** (number; it continues
  across versions, so V4's tickets hold 1–56).
  Empty fields are hidden on ticket pages (hide-when-empty layout); they
  still exist, so set them through the API or the property menu as usual.
  The old **V3 ticket** field was removed on 2026-11-14: tickets carried over
  from V3 link their original in the page body ("Carried over from V3").
- **Assigned to marks a claim**: a ticket you file but don't start leaves it
  empty, so the board shows what is really being worked (Andre, 2026-11-21).
- **The page icon says the Type**, set when the ticket is created and
  changed with the Type (Andre, 2026-12-08: "let's please just be consistent
  about it"): 🐞 Bug, ✨ Improvement, 🚀 Feature, 🎨 Visual, 🔧 Maintenance,
  📋 Process. ✅ replaces it when the ticket is Completed (the `close-ticket`
  skill). An Epic keeps one icon for its area instead (🧵 Connections,
  🌌 Realities, 🔎 Findability, 🗃️ Parked); a new epic picks one. Separators
  and drafts with no Type have none. No other icons.
- **Track** says which stages a ticket goes through, what "done" means for
  it and whether it takes a Batch ([docs/WORKFLOW.md](WORKFLOW.md),
  "Tracks"). Every ticket gets one when it is created. **Development** changes
  the app. **Design** is design delivered in Figma and not built on that
  ticket. **Marketing** is promo videos, social images and launch material.
  **Ops** is how we work (the workflow, AGENTS.md, tooling, Notion). A
  Development ticket that needs design keeps it on the same ticket, through
  Design approved and on to Build.
- **Version** and **Batch** say where a ticket belongs in the shipping history.
  **Only a ticket that ships as a commit takes a Batch** (Andre, 2026-11-21):
  every Development ticket, and an Ops ticket that changes the repo. Design,
  Marketing and Notion-only Ops tickets take a Version but never a Batch.
  Set both when you claim a ticket that takes a Batch, **including a ticket
  you create from chat and start at once** (that is a claim too): Version
  is the current one, and Batch is the batch it is being worked in. They are what the calendar recap's
  title line is built from, so a ticket with no batch has no recap to belong
  to (Andre, 2026-11-17: five Batch 14 tickets went unbatched because the
  option did not exist yet).
  - **The current batch** and adding a missing Batch option: the
    `close-ticket` skill, "Choosing the Batch".
  - **A batch is a release chunk, not a set of tickets** (Andre, 2026-11-18):
    it is everything that ships in one push. Until the current batch is
    pushed, every ticket that ships as a commit and is claimed, created,
    reworked or held back for more work joins it, however late it was added. Never open a new batch for new
    tickets or to set work aside: the next batch starts only after the
    current one ships. If the user wants part of a batch to ship first, ask
    which tickets, and ship those as the current batch.
  - V7 tickets are active work (since 2026-12-20): they ship in the
    current batch like any other. V6 is frozen: a fix to something V6
    built is a V7 ticket. Unversioned ideas
    stay **Deferred**. Leave a
    ticket without a Version unless it says which one it is for; guessing a
    version for an idea nobody has scheduled is worse than leaving it blank.
- Read the whole ticket page, **including any screenshots or images**: fetch
  the page with its file URLs and look at each image before deciding what the
  ticket means. If the **Figma** field holds links, read those frames with the
  Figma MCP as well, annotations included ([STANDARDS.md](STANDARDS.md), "Figma"). New requests
  from the user in chat become tickets first.
- **Claiming, handing off and closing** a ticket (the fields to set, the
  Trail, Awaiting review, the commit, Completed on, Completion order, the ✅,
  and closing a ticket with no commit): the `close-ticket` skill.
- **Design approved** is the user's own flag too: the design on that ticket
  is signed off, and the ticket records the exact frame (the **Figma**
  field) and the approved Figma version. It means the design may go into
  the library and App Screens and then to Build. It is **not** approval to
  commit or push: the built revision still goes to Awaiting review and
  needs Ship approved. Never set it yourself.
- **Ship approved** is the user's own flag, set by them and nobody else. It means
  they have approved *that ticket's current revision* and you may commit and
  push it to the current version's branch without asking again. Never set it yourself, and
  never read it as approval for anything beyond that ticket.
  - It does **not** authorise a merge to `main`. That still needs the user's
    explicit approval for that merge ([AGENTS.md](../AGENTS.md), "Branches, deploys and approvals").
  - It does not survive a new revision: if you change the work after it was
    approved, move it back to Awaiting review and ask again.
  - Approval given in chat counts the same; the flag exists so an approval
    outlives the conversation and is visible to the other agent.
  - At the start of a session, a ticket sitting in Ship approved is work the user
    has already cleared — commit and push it, then complete it.
- Completing a ticket on staging is not approval to merge to `main`.
