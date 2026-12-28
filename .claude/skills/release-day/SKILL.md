---
name: release-day
description: 'The release-day check: when a Marvel title comes out (or its date moves, or it joins the catalog), list every count, guide, explainer, sentence, piece of title data and Figma place that went stale, fix what is a fact, and hand Andre what is a decision. Use on or right after any release day in src/data/data.ts, when asked to "run the release check", at the end of a catalog-change, and before shipping a batch that touches titles.'
---

# Release-day check

Andre, 2026-12-13: "I wanna make sure that we have a systematic way of
keeping all accounts up-to-date as time goes by in new titles are released",
so nobody has to remember where to look.

## 1. Run it

```bash
node tools/release-check.cjs <title-id>
```

Leave the id out for the whole catalog. `--today 2027-01-13` answers as if it
were that day: run it a few days ahead to see what the release will bring.
`--numbers` also lists every other number written by hand in the explainers.
It only reads, takes about a second and needs no network. It exits 1 while
something needs doing.

## 2. Work through the report

- **Title data**: runtime, ratings, story year, where to watch, sources. Use
  the tools it names (they need `TMDB_READ_TOKEN`, in `.env`: never print it)
  and a source for every fact (AGENTS.md: never invent one). A score that
  doesn't exist yet stays out and is said on the ticket. Runtimes change the
  guides' hours, so run the check again afterwards.
- **Marvel's official timeline**: a title on Marvel's list and not in the
  catalog, or the other way round, or a reading older than 35 days. Read the
  page again and update `docs/official-timeline.json`
  ([catalog-change](../catalog-change/SKILL.md), step 0).
- **Counts**: change the number in both languages, or the pattern in the
  script's `COUNTS` when the sentence was rewritten. A new typed count gets a
  row in `COUNTS` in the same change.
- **Guides**: the stops or hours its text states don't match its stops.
- **Still says it's coming**, **Wrong day**, **Renamed guide**: fix the
  tense, the date (Brazil's own day in Portuguese) or the guide's name, in
  both languages. The check finds sentences by the title's name or date, so
  also read the guide or explainer around each one.
- **Needs a decision**: guides and explainers the title may belong in. Never
  add a stop alone: the rule is a reason a fan would agree with, not shared
  cast. List them for Andre with a recommendation. Copy about a new title is
  checked in First watch and Rewatching, spoilers first.
- **Look at in Figma**: open each place; fix it through `promote-design`.

## 3. Report

On the ticket and in chat, short: what changed, what needs Andre (each with
its file or ticket), and what follows the data by itself. Anything bigger than
a line becomes its own ticket. The full cross-check of a new or edited title
is still [catalog-change](../catalog-change/SKILL.md); shipping is
[ship-batch](../ship-batch/SKILL.md), which sends IndexNow after the merge.

## What it can't see

Figma, the live site, Notion (Marvel on screen: Works), whether a claim about
a title's story is still true, and sentences that speak of a title without its
name or its date.
