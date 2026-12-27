# Red Thread: hand-over

The current state of the project: what is live, what bites, and what is open.
[AGENTS.md](../AGENTS.md) has the rules. Search [decisions.md](decisions.md)
when a choice is in question; there is no need to read it through. How V3 to V6
got here is in [history/HANDOFF-v3-v6.md](history/HANDOFF-v3-v6.md).

## The current version

This is the one place that names it. Other files say "the current version".

| | |
| --- | --- |
| Version | V7, the content layer: Explainers, Guides with Collections, Marvel beyond the MCU, First watch and Rewatching |
| Branch and folder | `version/7.0`, in `red-thread-wip` |
| Staging | https://red-thread-v7.vercel.app/ (the address to share is https://red-thread-git-version-70-afr-bfcd.vercel.app/) |
| Production | `main`, in `red-thread-live`: https://redthread.tv/, running V7's code |
| Last batch | The newest entry in CHANGELOG.md |
| Frozen | V6 (`v6-final`), V5, V4, V3: branches, tags and previews are in STANDARDS.md, "Released versions" |

What's new says Version 6 or 7 according to `src/app/whats-new.tsx`; read it
there rather than here. The V7 launch batch turns it to Version 7 (7.0.0).
V7's batches started at Batch 1 at the split on 2026-12-20.

## How the app is put together

- Vite builds one bundle from `src/main.ts`. `boot.js`, the locale files and
  `i18n.js` load before it as plain scripts, because the startup screen has to
  speak the visitor's language. `supabase-js` is the one library from a CDN.
- The files talk through `window.*` on purpose, typed in
  `src/types/globals.d.ts`. QA checks read it.
- `src/data/` holds the content: the catalog (`data.ts`), pictures
  (`media-data.ts`), guides, Explainers, Earths, search questions, and
  everything outside the MCU (`outside-data.ts`, mirrored by hand from Notion).
- `src/app/app.tsx` (about 8,000 lines) owns state, layout and the Connections
  canvas. `mobile.tsx` owns the phone.
- Seen and Watchlist: on the device for guests, in Supabase for people signed
  in (`tracking.tsx`, `supabase-client.ts`, `schema.sql`).
- `middleware.ts` runs on Vercel and serves the page addresses, the redirects
  and the link previews. It can only be proven on a deploy, which is why the
  smoke test opens those addresses.

## What bites

**Connections canvas**
- The camera is the most fragile part: glides, the view it returns to, rings,
  drag against click. After a change, try pan, zoom, select, close, sort while
  selected, and zoomed out.
- No GPU layer or backdrop filter per card, and the canvas is composited only
  at 30% zoom and above. iOS Safari reloads the tab when it runs out of
  graphics memory. No headless check covers this: look on a real iPhone.
- `BAND_LABEL_H` is shared by the band pills and the camera. Change both.
- During the opening, posters load small and sharpen as the camera lands
  (`farPosters`).

**The two downloads**
- The first download is `main-*.js`. The Explainers, everything outside the MCU
  and the typed search questions are in a second one (`src/app/later.ts`,
  asked for by `src/lib/later.ts`), after the page has drawn. A page that is
  about one of those waits for it.
- Code in the first download reaches them through `onLater` or `useLater`,
  never an import: one import in the wrong place puts it all back.
  `test-later` fails if that happens, or if the first download grows past its
  limit.
- Portuguese loads with the page only for someone reading in it; everyone else
  gets it afterwards, for search and Settings (`loadAll` in `i18n.js`).

**Keyboard and layers**
- Escape closes one layer at a time. Menus close on `keydown` and React
  re-renders between listeners, so details listen in the capture phase.
- Each card's first child is an invisible `.card-open` button; clicks still go
  to the card.
- On phones each sheet owns one history entry. Two at once confuses Back.

**Styles**
- Tailwind makes classes only from the files listed with `@source` in
  `src/index.css`. A new file whose styles don't show is often missing there.
- Sticky headers stay out of the reorder animation (no `data-flip-id`), and
  each needs its own containing block.
- Two rules are written twice, because the page needs them before it paints:
  the theme (`src/theme.ts`) and the text size (`systemTextSize()` in
  `settings.tsx`). Their copies are in `vite.config.js`. Change both.
- Text sizes are in rem and controls grow with them. Canvas cards stay in px.

**Content**
- A title added, removed or revised touches guides, counts, Story order, link
  previews and search: the `catalog-change` skill. On a release day, the
  `release-day` skill.
- Typed counts and dates in our text are compared with the data by
  `tools/release-check.cjs`, search questions by `tools/question-check.cjs`,
  and both are part of the full test run.
- A new character needs a portrait, or `test-recastname` fails. Mike McGill is
  the one allowed without.

**Tests**
- One run at a time on this computer. Overlapping runs fail about five times
  as many checks.
- "exited 137" is the five-minute limit, not a pass. Run it again with less
  going on: on 2026-12-26 three time-outs were hiding real failures.
- When a failure makes no sense, compare the check's expectations with the
  page and `git log` before calling it an app bug.
- axe reports text it can't judge as incomplete, not as a failure.
  `test-contrast` measures those.

**Services**
- Sign-in works only on allowed addresses: production, the previews that were
  added, and `localhost:8126`.
- Supabase's free tier pauses idle projects. Restore it from the dashboard.
- Vercel deletes old builds after a while: STANDARDS.md has the rule.
- Agents can't reorder Notion cards.

## Open, waiting on Andre

- Early February 2027: remove the old `mcu-connections` addresses from Google
  and Supabase (README.md, "App redirects"), and `http://localhost:8123/` from
  Supabase.
- (confirm) `user_preferences` in `schema.sql` has been run in Supabase, and
  settings sync between two browsers.
- (confirm) `redthread.tv` is allowed for Google sign-in.
- (confirm) A real iPhone with its system Text Size changed.
- An iPhone (Safari) and an Android phone are worth a pass before a larger
  release.
- Everything else is on the Notion board, in his order.

## Deferred

Email and password accounts: they need their own plan and his approval.
