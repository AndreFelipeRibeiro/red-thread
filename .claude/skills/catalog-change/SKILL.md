---
name: catalog-change
description: 'Add, remove or revise a Red Thread catalog title (or a character, a release date, a cast, a story year): the data rows and every place that reads them, the cross-checks against guides, Story order and "Where it fits", counts, link previews and QA. Use every time the library changes, however small, and before handing the change over.'
---

# Change the catalog: a title and everything that reads it

Andre, 2026-12-06: whenever a title is added or the library is edited or
revised, check the whole site against it, so a title never lands in
isolation and nothing it touches goes stale. Facts follow
[AGENTS.md](../../../AGENTS.md): never invent one; what can't be confirmed is
left out or marked as announced, and listed on the ticket.

## 0. Is it on Marvel's own list?

Read Marvel's page again (`page` in `docs/official-timeline.json`), never
from memory or from our own list. marvel.com refuses scripts: open it in a
browser, or read the newest Wayback Machine copy.

- Compare every entry with `titles` in that file, not only the title you came
  for. An entry we don't have is a finding for Andre, even when it has nothing
  to do with this ticket. That is how Netflix's series went unnoticed from
  January 2024 to December 2026.
- Update the file: the names as the page writes them, their catalog ids,
  `pageDate` and `readOn`.
- A title that is out and not on the list needs its reason in `notListed`.
- A decision to leave something out goes in `docs/decisions.md` with its date,
  so nobody has to find it again.

## 1. The title itself

- `src/data/data.ts`, `TITLES`: a permanent id (never renamed or reused),
  `type` (film, series, special, short), `phase` (7 is "After Secret Wars"),
  `release` (a day, or `YYYY-MM` when only the month is known), `reality`,
  `story` and `storyNote` (released titles only), `accent`, `cast`, `credits`
  for a recast. Keep the rows in release order within their phase.
- `chronOrder`: renumber so it runs 1..n with no gaps, the new title where
  the story puts it (header comment of `data.ts`); unreleased titles at the
  end, in release order.
- Ratings (`IMDB_RATINGS`, `RT_SCORES`) and `RUNTIMES` (from
  `tools/refresh-runtimes.cjs`, or by hand from TMDB with the same shape).
  Rotten Tomatoes doesn't score the Marvel One-Shots.
- Characters: new ones in `CHARACTERS` (one identity, one id), with a
  portrait in `media-data.ts`; `src/data/leads.ts` for the title's leads.
- `src/data/media-data.ts`: the poster, then `node tools/poster-colors.cjs`.
  It recomputes every poster, so keep only the new titles' `poster_color` /
  `poster_color_raw` and restore the rest. No poster: an announced title
  with no exact day shares the app-wide link preview; any other missing
  poster fails the build.
- `watch-data.js` (where to watch, TMDB ids and providers, US and BR).
- `docs/CATALOG-SOURCES.json`: a source for the release, story year, cast,
  ratings; anything inferred says so.
- Both locales: the Brazilian title (official, or a translation said to be
  one in the comment), a synopsis written for the app, story notes and
  character names; then `node tools/pt-slugs.mjs`.
- `src/data/guides.ts` `CONTINUITY` for anything outside the main timeline.

## 2. Cross-check the rest of the site

Read each, decide, and write down the decision (on the ticket's Research
notes and in `docs/CATALOG-AUDIT.md`), even when the answer is "no change":

- **Guides** (`src/data/guides.ts`): does the title belong in any guide
  under its rules (a reason a fan would agree with, never shared cast alone)?
  Scan every guide, not just the obvious one: character, team, corner,
  story and event guides. When a stop goes in, update the guide's `about`
  in both languages (the number of stops, films/series/specials, the hours
  from `RUNTIMES`, the order notes) and its `reviewed` date. Does an
  upcoming title want a guide's `preparesFor`, or an event guide?
- **Story order and "Where it fits"**: the neighbours in `chronOrder` read
  right in Story order (Spatial and Titles) and in the title's Where it fits,
  for the new title and the ones on either side; a story note where the
  placement needs one.
- **Filters, sort and grouping**: the title's type, phase and reality show
  up in Filters (When, Where, What) and the phase/type groups, in both
  languages.
- **Counts and copy that name the catalog**: README "The data",
  `whats-new.tsx`, guide `about` texts, glossary, and any QA check that counts
  titles or connections (compute from `window.TITLES` rather than
  hard-coding a number; where a number has to stay, as What If…?'s ring in
  test-labels, update it with a dated note). `grep` for the old total and
  for wording such as "films and series". A work outside the MCU also needs
  its place in `src/data/studio-line-text.ts` (`qa/test-studiolines.js` fails
  without it).
- **Link previews and site files**: they are built from the data
  (`scripts/og-previews.js`, `src/share-card/`), so the title's own card,
  the cards of its characters and of any guide that gained a stop, the
  sitemap, `llms.txt` and the structured data change on the next build.
  Check the build passes and look at the affected cards in `dist/og/`.
- **Code keyed on a fixed list**: a new phase, type or reality has to reach
  every place that lists them by hand. `grep` for literal lists such as
  `{1:[],2:[],…}`, `[1, 2, 3, 4, 5, 6]`, `type === 'film' ? … : …` and
  `phase <= 6`, and open the canvas in every sort (By Phase crashed on
  phase 7 until its buckets were built from the titles, 2026-12-06).
- **Search questions**: `node tools/question-check.cjs`
  ([docs/STANDARDS.md](../../../docs/STANDARDS.md), "Search questions"). The
  questions made from the catalog ("When does Thor take place?") follow the
  data by themselves; the written ones don't. Propose any change to Andre.
- **Posterless titles**: an announced title with no poster has a page but
  no card of its own; its structured data and link preview use the app-wide
  card (`scripts/og-previews.js`, `structured-data.ts`).
- **Figma**: a new kind of title, band, kicker or filter option changes how
  a component looks; say so on the ticket so the design follows before
  shipping.

## 3. Check

- `node tools/release-check.cjs <title-id>` (the
  [release-day](../release-day/SKILL.md) skill): typed counts, guide texts,
  dates and tenses, missing data.
- `npm run typecheck`.
- `bash qa/quick.sh test-threads test-labels test-ringcenter test-pickperson
  test-promo test-monogram test-guides test-guidetime test-realities
  test-previews test-i18n` (plus whatever `qa/checks.json` adds for the
  files changed), in en and pt-BR.
- Screenshots of the title in Spatial, Titles and its details, and of any
  guide that changed, desktop and phone.
