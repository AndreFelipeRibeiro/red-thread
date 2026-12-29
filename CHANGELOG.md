# Changelog

A backfilled record of the project through the current V3 maintenance branch.
Backfilled commit entries use **Git author timestamps**, converted to
America/New_York (EDT for these dates), including seconds. Entries labeled
**Recorded** identify the time the checkpoint was written, not an inferred
deployment time. Deployment checks are identified explicitly. This record was assembled from
commit messages, diffs, the planning/verification documents and user-reported
checks on 2026-10-24; it does not invent deployment times.

Each commit link opens its full message and exact diff. Early commits sometimes
landed related files separately; each is listed rather than implying those were
separate product releases. The merge checkpoint is included explicitly.


## V7 — Explainers and Marvel beyond the MCU

V7 started on 2026-12-20 (Andre: "everything related to beyond the MCU as well as the explainers should be tagged as v7"). `version/7.0` was cut from the V6 tip, `fdbde89`, and V7 batches count from 1. That work began under V6, and those entries keep their V6 headings: the Explainers and the Guides page with Collections (V6 Batches 16, 17, 18, 20, 21 and 22), First watch and Rewatching and the X-Men list (Batch 19), and Outside the MCU (Batch 23). Notion lists those tickets as Version V7. `version/6.0` is frozen at Batch 14 with Batch 15 (Video Snippets and turning points) re-applied, tagged `v6-final`, at `red-thread-v6.vercel.app`.

## V7 Batch 11 — The Explainers page

Recorded: 2026-12-29 02:44 EST (-0500). Pushed to `version/7.0` (V7 staging)
at 02:28 on 2026-12-29, [cad7ca0](https://github.com/AndreFelipeRibeiro/red-thread/commit/cad7ca0).
Andre, on the built page: "Once this is done you can ship this batch" (staging
and the merge to `main`). Merged to `main` (production) at 02:42 as
[925206a](https://github.com/AndreFelipeRibeiro/red-thread/commit/925206a),
the same tree as staging. IndexNow: 6 new or changed addresses sent and
accepted. Notion "Explainers: a landing page of their own".

- **New page, `/explainers` (`/pt/explicativos`):** every Explainer, newest
  first, with a wide picture, the read time and day, its name and a longer
  line. The newest runs at full width, then two side by side, repeating; none
  is left alone in a row. Phones show one under the other. First watch says
  what stays closed, with Change opening Settings. Design: Explorations
  "50 · Explainers page", Round 3, approved by Andre 2026-12-29.
- **Ways in:** "See all" on the Guides page's Explainers shelf and beside More
  explainers, and the first row when someone searches for "explainers".
  `/guides/explainers` redirects; `/guides#explainers` still opens the shelf.
- **For search engines and AI:** page text and structured data in both
  languages, sitemap, `llms.txt` and `llms-full.txt`, a link from the Guides
  page's text. It shares the app-wide link preview, as Collections does.
- **Covers and lines:** The Multiverse, explained has Doctor Strange in broken
  glass, and Every Loki has the show's poster. The Guides page's shelf shows
  longer lines under the names. Posters used as covers load at a sharper size.
- **Fixed:** Every Loki says Alioth devours most of what lands in the Void, not
  whatever lands there.
- **Figma:** Design System `DS · 2026-12-29 · Explainers page` (Explainer
  feature, two pictures in Explainer cover, two type sizes), then App Screens
  the same day.
- **Verified:** `qa/test-explainerspage.js` is new (the rows for 1 to 14
  Explainers, both sizes, languages and modes, the ways in and out). The
  related checks pass, one at a time where the Mac was busy. The question check
  and the count check find nothing to do. The
  full regression ran on a frozen copy (tree 6958401c), JOBS=6: 31m 6s, on a
  very busy Mac. Seven of its 161 check runs failed (`test-undo`,
  `test-labels`, `test-realities`, `test-motion`, `test-magic`, two parts of
  `test-promo`); all passed unchanged at JOBS=3. After that copy only
  README.md changed. On staging and production the smoke tests are clean, and
  the page, its redirects, "See all", opening an Explainer and going back were
  tried on both.
- **What's new:** Version 7's Explainers line says they have a page of their
  own. Andre approved it in both languages.
- **Shipping** ([dac2e61](https://github.com/AndreFelipeRibeiro/red-thread/commit/dac2e61)):
  the `ship-batch` skill searches App Screens for old counts when titles are
  added or removed. App Screens itself was brought up to 99 titles on
  2026-12-28. Notion "Figma: bring App Screens up to 99 titles (what Batch 10
  left behind)".
- **Limits:** not tried on a real iPhone or in Safari. The page doesn't
  remember what someone has read, and an article's Guides link still goes to
  the Guides page.

## V7 Batch 10 — 27 more titles in the MCU, a magic Explainer, and three Explainers rebuilt

Recorded: 2026-12-28 17:06 EST (-0500). Pushed to `version/7.0` (V7 staging) at 16:59 on 2026-12-28, [b614d55](https://github.com/AndreFelipeRibeiro/red-thread/commit/b614d55). Andre: "Once the full test ended let's ship Batch 10" (staging and the merge to `main`), then "Approve it" for The Multiverse page and "DS · 2026-12-28 · Batch 10 — published". Merged to `main` (production) at 17:03 as [60a40b5](https://github.com/AndreFelipeRibeiro/red-thread/commit/60a40b5), the tested tree plus documentation. IndexNow: 1,644 new or changed addresses sent and accepted.

- **27 more titles in the MCU** ([d55b0d1](https://github.com/AndreFelipeRibeiro/red-thread/commit/d55b0d1)): Netflix's six Marvel series, one title per season (13), and the five Marvel One-Shots, a new kind of title, Short, since Marvel's own timeline lists them; and Agents of S.H.I.E.L.D. (7 seasons) and Agent Carter (2), whose pages say Marvel hasn't put them on that timeline. 99 titles in all, with 174 characters. They start as unseen, so finished progress goes down, and What's new says so. Street level has 11 stops. `docs/official-timeline.json` keeps Marvel's list, and `tools/release-check.cjs` compares the catalog with it. Notion "Netflix's six Marvel series join the MCU, everywhere on the site".
- **Outside the MCU, 78 works in 12 studio lines** ([d55b0d1](https://github.com/AndreFelipeRibeiro/red-thread/commit/d55b0d1)): Early Marvel TV is new, 12 series and TV films from 1977 to 2001, and Netflix's line is gone. The complete guide says what each line is about, and hovering a studio darkens its line and fades the rest. Notion "Every Marvel Film and Series: say what world each studio line is about" and "Every Marvel Film and Series: hovering a studio darkens its line and fades the rest of the chart".
- **Larger posters** ([d55b0d1](https://github.com/AndreFelipeRibeiro/red-thread/commit/d55b0d1)): the Details panel's poster opens larger over the page, with an expand icon on hover. Escape closes the panel for titles outside the MCU too. Notion "Details panel: press the poster to see it larger".
- **Titles and descriptions written for search results** ([7dd7035](https://github.com/AndreFelipeRibeiro/red-thread/commit/7dd7035)): index pages, guides, Explainers, titles and characters, in both languages. Notion "Findability 23: more visits from Google (titles, descriptions, and pages it hasn't added)".
- **How magic works in the MCU, a new Explainer** ([b614d55](https://github.com/AndreFelipeRibeiro/red-thread/commit/b614d55)): where each kind of magic comes from, with clips, in both languages. Notion "In depth: Witches, sorcerers and other magic in the MCU".
- **Every Spider-Man, with a profile for each** ([b614d55](https://github.com/AndreFelipeRibeiro/red-thread/commit/b614d55)): the five Peters and the other Spider-People, with where each one appears. Notion "Every Spider-Man: profiles for the five Peters, and the other Spider-People".
- **The Multiverse, explained, rewritten as the story of what changed** ([b614d55](https://github.com/AndreFelipeRibeiro/red-thread/commit/b614d55)), with a banner to the Marvel's Earths guide. Notion "The Multiverse, explained: rewrite as the story of what changed".
- **One set of parts for every Explainer** ([b614d55](https://github.com/AndreFelipeRibeiro/red-thread/commit/b614d55)): the same corners, labels and cards, and larger Explainer cards on phones. Jumps keep the keyboard's place, and Marvel's Earths respects Reduce motion. Notion "Explainers: one set of shared parts, and which variations to keep" and "Explainers: keyboard focus stays behind on jumps, and Marvel's Earths ignores Reduce motion".
- **Missing scores** ([b614d55](https://github.com/AndreFelipeRibeiro/red-thread/commit/b614d55)): IMDb 6.6 for Avengers: Doomsday and 7.0 for The Punisher: One Last Kill. Every released MCU title has an IMDb score. Six have no Tomatometer, because none exists. Notion "Catalog: check every official MCU title, and everything outside it, against Marvel's own sources".
- **Screen readers** ([b614d55](https://github.com/AndreFelipeRibeiro/red-thread/commit/b614d55)): panel sections are second-level headings, and the phone's index heading sits in the main area.
- **Rules** ([b614d55](https://github.com/AndreFelipeRibeiro/red-thread/commit/b614d55)): Figma boards run newest on the left with the history in gray, and new Portuguese counts as approved unless a translation is in question. Notion "Figma: boards on a page run newest on the left, with the history in gray".

**Figma gate**
- "DS · 2026-12-28 · Batch 10": published by Andre on 2026-12-28; all 15 new and changed components read Current.
- App Screens: "Screens · 2026-12-28 · Batch 10": the larger poster (Desktop and Phone), The Multiverse, explained and Every Spider-Man (eight frames). New: How magic works in the MCU (four frames).
- **Correction, 2026-12-28, after the push:** part of the gate was missed. App
  Screens still showed 72 titles. The same evening every screen was brought up
  to 99: the counts, the complete guide's chart, the Connections, Multiverse
  and Titles screens (Design System releases `DS · 2026-12-28 · 99 titles`
  and `DS · 2026-12-28 · Time bar`). Six phone frames of
  views that aren't on the site moved to an Archive page. Notion "Figma: bring App Screens up to 99
  titles (what Batch 10 left behind)".
- Counts in copy: `tools/release-check.cjs --copy` and `tools/question-check.cjs` are clean.

- Verified:
  - Full regression on a frozen copy (tree 4c0d6021), JOBS=6: 27m 40s, 155 of 160 check runs clean. The other five (`test-charsheet`, `test-fivechoices`, `test-magic`, `test-motion`, `test-searchempty`) ran on a very busy Mac and all passed unchanged at JOBS=3. After that copy, only documentation and Figma records changed.
  - Two full runs before it found heading levels and a landmark (fixed), an outdated check (updated) and timing in slow checks: `test-pickperson` and `test-promo` now run in more parts, and double-taps go through `qa/ready.js`'s `doubleTap`, which measures the gap and resends only late taps.
  - The accessibility scans, in English, Portuguese and English in the dark: 0 problems on 19 screens each.
  - Each commit type-checks by itself.
  - V7 staging and production after the deploys: the smoke tests are clean, and on both, the three Explainers, the complete guide, a Daredevil and an Agents of S.H.I.E.L.D. page, the 99 titles, the two new scores and the larger poster were tried, some on a phone and in Portuguese.
- Not checked: a real iPhone or Android phone, Safari, Firefox, or the magic clip's sound.
- After this: a new "updated" date on the complete guide, and the outside-MCU tables in Notion.

## V7 Batch 9 — A faster first visit on phones, clearer dead ends, and a shorter rulebook

Recorded: 2026-12-27 17:39 EST (-0500). Pushed to `version/7.0` (V7 staging) at 17:37 on 2026-12-27, [9ab2584](https://github.com/AndreFelipeRibeiro/red-thread/commit/9ab2584). Andre: "Ship Batch 9" (staging and the merge to `main`). Merged to `main` (production) at 17:38 as [8ca0aad](https://github.com/AndreFelipeRibeiro/red-thread/commit/8ca0aad), the tested tree. IndexNow: no page address changed, so nothing was sent.

- **A faster first visit on phones** ([4aeee34](https://github.com/AndreFelipeRibeiro/red-thread/commit/4aeee34)): the Explainers, everything outside the MCU and the typed search questions are a second download, asked for once the page is up, or at once by a page about one of them. Portuguese loads only for people reading in it. The Marvel's Earths tiles are half the size. On a simulated mid-range phone, home goes from 6.5 to 5.7 seconds and a title page from 4.5 to 3.7; the Portuguese home gains about 0.5; Marvel's Earths and pages outside the MCU gain little or nothing. Notion "Speed: the first visit on a mid-range phone".
- **A wrong address says so** ([4c4f955](https://github.com/AndreFelipeRibeiro/red-thread/commit/4c4f955)): a message in both languages, with buttons to Guides and Titles. In First watch, each hidden row and chapter has its own "Show it" or "Show this chapter" button, for this visit. On phones, "Marked as seen" no longer covers Sign in, and the welcome shows only on Connections. Notion "Five small choices from the site critique: wrong addresses, hidden sections, the welcome".
- **Pages outside the MCU keep their address and title** ([c9e233c](https://github.com/AndreFelipeRibeiro/red-thread/commit/c9e233c)): on a phone they added `?view=list` to their own address, and everywhere they took the home page's title. Google had filed 903 of them as redirects. Notion "Findability 22: pages outside the MCU keep their address and title on phones (Google's "Page with redirect")".
- **A shorter rulebook** ([9ab2584](https://github.com/AndreFelipeRibeiro/red-thread/commit/9ab2584)): `AGENTS.md` and `docs/HANDOFF.md` go from about 8,800 words to 2,900. The backlog rules are in `docs/BACKLOG.md` and the old texts whole in `docs/history/`. The nine slowest checks run in parts, the smoke test opens the page addresses `middleware.ts` answers, and every push checks the dates and counts in our text. A weekly task on Andre's Mac reports dates about to pass. Notion "How we work: a shorter hand-over page and rulebook, and a daily check for passed dates".

**Figma gate**
- "DS · 2026-12-27 · Wrong address and Show it": published by Andre on 2026-12-27; all 219 components read Current.
- App Screens: the wrong-address screens, "Show this chapter" on two Explainers, and X2's cast.
- Counts in copy: `tools/release-check.cjs --copy` and `tools/question-check.cjs` are clean.

- Verified:
  - Full regression on a frozen copy, JOBS=6, 20m 17s: 153 of 154 check runs clean. `test-camera` stopped after 5 s without an answer, on a busy Mac; run alone, unchanged, it is clean twice.
  - Each commit type-checks by itself.
  - V7 staging and production after the deploys: the smoke tests are clean, and on both, X2's address and title on a phone and a desktop in both languages, a wrong address in both languages, "Show it" on Every Loki, the second download and the Marvel's Earths pictures were tried.
- Not checked: a real iPhone or Android phone, Safari, or loading times on a real network.
- After this: Andre presses Validate fix for "Page with redirect" in Search Console.

## V7 Batch 8 — Explainers linked across the site, a lighter first load, and saved progress that survives two tabs

Recorded: 2026-12-26 12:41 EST (-0500). Pushed to `version/7.0` (V7 staging) at 12:37 on 2026-12-26, [b0b1b2e](https://github.com/AndreFelipeRibeiro/red-thread/commit/b0b1b2e). Andre: "Once the Explainers link is done let's ship Batch 8" (staging and the merge to main), then "I've published it" for the Figma release. Merged to `main` (production) at 12:39 on 2026-12-26, [a33822f](https://github.com/AndreFelipeRibeiro/red-thread/commit/a33822f); production's smoke test is clean, and IndexNow accepted 100 new or changed addresses.

- **Explainers linked from the pages they cover** ([b0b1b2e](https://github.com/AndreFelipeRibeiro/red-thread/commit/b0b1b2e)): title, character and guide pages link to the Explainers that cover them, two at most, worked out from the data (`src/lib/explainer-links.ts`). More explainers follows the same rule in place of typed lists. In First watch, a link that would name something not seen yet stays out. Browser Back returns to the page, and on phones to the open sheet. Notion "Explainers: link them from the title, character and guide pages they cover".
- **Explainers come first in search** ([b0b1b2e](https://github.com/AndreFelipeRibeiro/red-thread/commit/b0b1b2e)): before guides, in both languages and in the empty box. An Explainer found only through a character comes after the characters. "miles" and "venom" now find the Earths guide too. Notion "Small fixes from the site critique: sharing, hidden sections, wrong addresses".
- **A lighter first load** ([b0f6415](https://github.com/AndreFelipeRibeiro/red-thread/commit/b0f6415)): while the desktop map is zoomed out, posters load small, and sharpen as it zooms in. Leaving a page of posters no longer downloads large copies nobody sees. On the desktop home page, measured on one Mac: 3.8 MB instead of 5.8 MB, and the main content in about 1.0 s instead of 1.5 s. Notion "Speed: posters nobody sees, memory, and the first visit on a phone".
- **Small fixes from the site critique** ([b0f6415](https://github.com/AndreFelipeRibeiro/red-thread/commit/b0f6415)): every Explainer has Share on phones; "guides" and "collections" in search list every guide; long search details end in "…"; a page that stops working shows a message and a Reload button; a failed sign-in shows our own words; other sites can't show Red Thread inside their pages. Same ticket as the search order.
- **Two open tabs keep each other's marks** ([3ef87ee](https://github.com/AndreFelipeRibeiro/red-thread/commit/3ef87ee)): a tab reads what is saved before it adds its own change, and a signed-in setting reaches the account even when you leave right away. Notion "Saved progress: two open tabs can erase a guest's Seen marks".
- **Visitor numbers by page** ([6e42a9b](https://github.com/AndreFelipeRibeiro/red-thread/commit/6e42a9b)): each page counts under its own address, titles and characters included. Searches and filters are still left out, and nothing says who is looking. `docs/PRIVACY-REVIEW.md` says so. Notion "Analytics: every page counts as the home page".
- **Test runs that can't overlap** ([10d1b30](https://github.com/AndreFelipeRibeiro/red-thread/commit/10d1b30)): the runner refuses to start while another run is going, and the history says why a check failed. The cut-off text check reads the Explainers top to bottom. Notion "How we work: one test run at a time, faster checks, and less to read at the start".

**Figma gate**
- "DS · 2026-12-26 · Explainer row": published by Andre on 2026-12-26; all 216 components read Current. The new Explainer row, with a switch (off by default) on the Details, Guide and Character panels. The same release cleaned stray codes out of over 100 component descriptions.
- App Screens: "Screens · 2026-12-26 · Explainer row", on Civil War, The Avengers, Deadpool & Wolverine and Before Doomsday.
- For the next library release: a cast row for films outside the MCU, and "Estimated budget" as the default label.
- Counts in copy: `tools/release-check.cjs` finds all 34 typed counts right; what it lists as missing (three scores, and where Doomsday goes in the guides) was known and is not from this batch. Search questions: `tools/question-check.cjs` is clean.

- Verified:
  - Full regression on a frozen copy, JOBS=6, 25m 47s, on a busy Mac: 11 of 141 check runs failed. Rerun three at a time, all 11 are clean (8m 16s). Two of them, `test-explainer` and `test-outsidesearch`, still expected the old More explainers lists and no Explainers for "miles" and "venom", and were corrected. The other nine passed unchanged; four of those had hit the five-minute cap. No app code changed after the full run: the pushed tree differs from it only in those two checks and two design docs. The merge to `main` has the same tree as staging.
  - V7 staging and production after the deploys: the smoke tests are clean. On both, the links on Civil War (English and Portuguese), The Avengers on a phone-sized screen and the Loki guide, the order in search, and Share on Every Loki at phone size were tried.
- Not checked: a real iPhone or Android phone, Safari, a real account in two browsers, memory, and the visitor numbers in Vercel, which can only be seen after shipping.
- Not done, still open on their tickets or waiting on Andre: the first visit on a mid-range phone (about 5 s), five small design choices, and a shorter hand-over page.

## V7 Batch 7 — A new welcome and illustrations, a new pop-up for returning visitors, and the site audit's fixes

Recorded: 2026-12-26 04:05 EST (-0500). Pushed to `version/7.0` (V7 staging) at 04:01 on 2026-12-26, [45b2db0](https://github.com/AndreFelipeRibeiro/red-thread/commit/45b2db0). Andre: "Let's ship Batch 7 without the magic Explainer, once the illustrations and videos are in", and later that night "Please try to ship this tonight" (staging and the merge to main). Merged to `main` (production) at 04:03 on 2026-12-26, [a28082b](https://github.com/AndreFelipeRibeiro/red-thread/commit/a28082b); production's smoke test is clean, and IndexNow accepted 824 addresses.

- **New illustrations** ([45b2db0](https://github.com/AndreFelipeRibeiro/red-thread/commit/45b2db0)): the first-visit and About pictures are redrawn as red night skies with white papers and the thread. The welcome's picture plays as a silent loop, and stays still with Reduce motion or the browser's data saver on. Notion "New illustrations: build the approved set and the looping welcome video".
- **The welcome has two ways in, and no tour** ([45b2db0](https://github.com/AndreFelipeRibeiro/red-thread/commit/45b2db0)): "Explore connections" and "Browse Guides and Explainers" ("Explorar conexões", "Ver guias e explicativos"). The five-step tour is switched off; its code stays until a later cleanup. Settings says "Show the welcome again". Notion "Welcome: two ways in (Connections, Guides and Explainers) and no tour".
- **The map waits for the welcome** ([45b2db0](https://github.com/AndreFelipeRibeiro/red-thread/commit/45b2db0)): on a first visit the desktop map stays zoomed out until the welcome closes, rests about a second, then zooms in. Notion "First visit: keep the whole map in view behind the welcome, then zoom in".
- **The pop-up for returning visitors** ([a3d0e7b](https://github.com/AndreFelipeRibeiro/red-thread/commit/a3d0e7b)): redesigned. Release news comes first; with none, it shows the guide you've started ("Pick up where you left off"), at most once a week and three times per guide. Notion "Welcome-back pop-up: build the new design (A · v3)".
- **The site audit's fixes** ([1068fc3](https://github.com/AndreFelipeRibeiro/red-thread/commit/1068fc3)): 85 corrected facts, credits and Portuguese lines, and Andre's 17 choices: the outside-the-MCU list gains Frost Fight!, the complete guide says what it leaves out, "Before the MCU" becomes "Other studios", Iron Man 2 comes before The Incredible Hulk in Story order, budgets are labeled as estimates, and First watch hides more of No Way Home and Brand New Day. Agatha's Portuguese address changed, with a redirect. Notion "Site audit fixes: facts, credits, Portuguese, and checks that keep them current".
- **Copy that can't go stale unseen** ([1068fc3](https://github.com/AndreFelipeRibeiro/red-thread/commit/1068fc3)): `qa/test-copycurrent.js` runs with every full regression and compares each typed total and release date with the data. Same ticket.
- **Search** ([6af3a08](https://github.com/AndreFelipeRibeiro/red-thread/commit/6af3a08)): Marvel's Earths has its own questions ("Search: add Every Earth's questions"); an Earth outside the MCU is found by its number ("Search: find Earths outside the MCU (Earth-1610, Earth-65, Earth-928…)"); "feiticeira escarlate" finds Wanda ("Search: "feiticeira escarlate" doesn't find Wanda").
- **Search questions stay current** ([6af3a08](https://github.com/AndreFelipeRibeiro/red-thread/commit/6af3a08)): `tools/question-check.cjs` lists what a new page, title or feature leaves unanswered, and the ship-batch and catalog-change skills run it. Notion "Search: keep the questions current as content and features change".
- **Explainers** ([4f4f24b](https://github.com/AndreFelipeRibeiro/red-thread/commit/4f4f24b)): the Spoilers box lines up with the title when it fits ("Explainers: line up the Spoilers box with the title when it fits"); picking a chapter no longer pushes the toolbar off the screen ("Explainers: clicking a chapter in the contents list pushes the toolbar off the screen"); The Multiverse, explained says what an Earth is and why some look alike ("The Multiverse, explained: say clearly what an Earth is, and how branches drift apart").

The tickets share files, so each commit carries one area instead of one ticket.

**Figma gate**
- Shipped ahead of the library's last release, on Andre's word: "Please try to ship this tonight, I'll publish anything needed to Figma tomorow when I am back." "DS · 2026-12-26 · New illustrations" is built and waits for that publish; the welcome and About frames in App Screens follow it. The pop-up's library parts were published by Andre on 2026-12-26.
- App Screens took the audit's text on 86 desktop and 64 phone layers ("Screens · 2026-12-26 · Site audit text") and the Spoilers box's new place.
- Tokens: no real difference (214 variables, 14 effect styles, 31 text styles). The check can't read three sizes that follow the window's width (`fs-earth`, `fs-earth-card`, `fs-place`); their largest sizes match by hand. `fs-ticker` on phones is the known one.
- Counts in copy: `tools/release-check.cjs` finds all 34 typed counts and 52 guide texts right. Search questions: `tools/question-check.cjs` is clean.

- Verified:
  - Full regression on a frozen copy, JOBS=6, 15m 23s: all 136 check runs clean. The pushed tree is the one tested (`79ebd81`), and the merge to `main` has the same tree. An earlier run the same night had seven misses. Four passed when rerun with less running. The other three had been stopped at the five-minute cap, and with time to finish they failed: one had found a real mistake (picking Tony Stark in search also brought in Victor von Doom's titles, from the audit's new voice credits), fixed before the run above; the checks themselves were corrected too.
  - V7 staging and production after the deploys: the smoke tests are clean. On both, the welcome in English and Portuguese, its two buttons, the map's wait and zoom, the video, and the redirect from Agatha's old Portuguese address were tried.
- Not checked: a real iPhone or Android phone, and the pop-up and the welcome in Safari.

## V7 Batch 6 — A comprehensive guide to Marvel's Earths, questions in search, and Avengers: Doomsday's details

Recorded: 2026-12-25 18:54 EST (-0500). Pushed to `version/7.0` (V7 staging) at 18:48 on 2026-12-25, [9a97069](https://github.com/AndreFelipeRibeiro/red-thread/commit/9a97069). Andre: "Let's ship Batch 6" (staging and the merge to main). Merged to `main` (production) at 18:52 on 2026-12-25, [f42f1b2](https://github.com/AndreFelipeRibeiro/red-thread/commit/f42f1b2); production's smoke test is clean, and IndexNow accepted 20 new or changed addresses.

- **A comprehensive guide to Marvel's Earths** ([9b7317b](https://github.com/AndreFelipeRibeiro/red-thread/commit/9b7317b), title in [9a97069](https://github.com/AndreFelipeRibeiro/red-thread/commit/9a97069)): a new explainer at `/guides/marvels-earths` and `/pt/guias/terras-da-marvel`, dated December 25, 2026. Every numbered Earth on screen, inside the MCU and outside it, with who lives there, where to see it and where its number comes from. Seven film clips, a chapter guide, a search in the phone's Earths panel, and a preview card on Earth names (also on Every Spider-Man and the complete guide). First watch folds what gives a story away until its title is marked Seen. Andre picked the title just before the ship ("A comprehensive guide"); [9b7317b](https://github.com/AndreFelipeRibeiro/red-thread/commit/9b7317b)'s message still has the earlier one, "A guide to Marvel's Earths". Its working name was Every Earth, and search finds it by all three. Notion "Every Earth in Marvel's films and series".
- **Shared by all explainers** ([9b7317b](https://github.com/AndreFelipeRibeiro/red-thread/commit/9b7317b)): once sound is on, the other clips on the page play with it. Pull quotes share one style.
- **Every Loki's cover** ([9b7317b](https://github.com/AndreFelipeRibeiro/red-thread/commit/9b7317b)): the first Loki in his horned helmet, in place of Kid Loki.
- **Search answers typed questions** ([651041e](https://github.com/AndreFelipeRibeiro/red-thread/commit/651041e)): "why so many universes" shows the closest question an explainer answers and opens it at the right chapter. Notion "Search: read a typed question and show the questions we answer".
- **Questions from the first word** ([651041e](https://github.com/AndreFelipeRibeiro/red-thread/commit/651041e)): "what", "when", "where", "who" and "which" suggest questions at once, including ones made from the catalog. Notion "Search: suggest questions from the first word, including ones made from our data".
- **Nothing found** ([651041e](https://github.com/AndreFelipeRibeiro/red-thread/commit/651041e)): search says so, with two questions to try. Notion "Search: say when nothing is found, with questions to try".
- **Explainers in search** ([651041e](https://github.com/AndreFelipeRibeiro/red-thread/commit/651041e)): an explainer whose posters come from outside the MCU now shows them. The three search tickets and this one share files, so they share a commit; it also registers the Earths guide's check in `qa/checks.json`.
- **Avengers: Doomsday's details** ([ea711cc](https://github.com/AndreFelipeRibeiro/red-thread/commit/ea711cc)): story year c. 2029, 2 h 32 min, Tomatometer 39%. Where to watch refreshed for all 66 released titles; 9 changed. Its IMDb rating is left out until it settles. Notion "Avengers: Doomsday is out: add its runtime, ratings, story year and where to watch".
- **The release-day check** ([20a4c35](https://github.com/AndreFelipeRibeiro/red-thread/commit/20a4c35)): `node tools/release-check.cjs` and the `release-day` skill list what goes stale when a title comes out. `docs/STANDARDS.md` also says how long Vercel keeps builds now. Notion "Release-day check: keep title counts, guides, social images and page metadata current when a title comes out".

**Figma gate**
- Passed 2026-12-25: every library part of the batch reads Current; the releases of 2026-12-23 and 2026-12-25 are logged; App Screens is up to date. The explainers' text styles, published by Andre on 2026-12-22, are recorded in the repo with this batch. Explorations page 41 has its approved board and its Changed in build card.
- Tokens: no real difference. The check can't read three sizes that follow the window's width (`fs-earth`, `fs-earth-card`, `fs-place`); their largest sizes match by hand. `fs-ticker` on phones is the known one.
- Major feature: not ticked for the Earths guide; Andre to say whether it is one, as Every Loki was. What's new names it (Andre: "Approve both", the line with the final title and the Portuguese title). Its page text, sitemap, `llms.txt`, `llms-full.txt` and link preview are built from its data. Its questions are on Findability 21.
- Counts in copy: no title added or removed; `tools/release-check.cjs` finds all 24 typed counts right.

- Verified:
  - Full regression on a frozen copy, JOBS=6, 16m 14s: all 134 check runs clean. The pushed tree is the one tested (`a358029`), and the merge to `main` has the same tree. An earlier run the same evening at JOBS=8 had four misses, three of them checks stopped at the five-minute cap; the four passed when rerun with less running, the camera check three times.
  - Safari's engine (macOS WebKit) at 1280 and 390 px on the Earths guide: no errors, nothing past the edges, muted clips play. It found two clip buttons cut off on phones, fixed before the run above.
  - V7 staging and production after the deploys: the smoke tests are clean, the new page answers in both languages with its preview image, and Doomsday's page shows its new details.
- Not checked: a real iPhone or Android phone, and turning a clip's sound on in Safari.

## V7 Batch 5 — A sharing image for every explainer, the complete guide's old addresses, and two phone fixes

Recorded: 2026-12-21 09:57 EST (-0500). Pushed to `version/7.0` (V7 staging) at 09:54 on 2026-12-21, [db3953f](https://github.com/AndreFelipeRibeiro/red-thread/commit/db3953f). Andre: "Ship Batch 5" (staging and the merge to main). Merged to `main` (production) at 09:55 on 2026-12-21, [3c4f73b](https://github.com/AndreFelipeRibeiro/red-thread/commit/3c4f73b); production's smoke test is clean, and IndexNow accepted 8 new or changed addresses.

- **A link preview image for each explainer** ([469fffb](https://github.com/AndreFelipeRibeiro/red-thread/commit/469fffb)): a shared explainer link showed the app-wide card. The Multiverse, explained shows one thread branching into six Earths, Every Spider-Man and Every Loki each show three pictures on the red thread, and the complete guide shows a wall of posters. The build fails when an explainer has no picture. The Portuguese pages use the same English images, as every other page does. Andre: "Social sharing images approved". Notion "Explainers: a link preview image for each one".
- **The complete guide's old addresses** ([331c1ac](https://github.com/AndreFelipeRibeiro/red-thread/commit/331c1ac)): `/guides/complete-guide` and `/pt/guias/guia-completo`, live for three days and sent to Google, now redirect permanently (308) to `/guides/every-marvel-film-and-series` and `/pt/guias/todos-os-filmes-e-series-da-marvel`, query kept. They answered 404 since the rename. Notion "Redirect the complete guide's old addresses to the new ones".
- **The studio line button** ([db3953f](https://github.com/AndreFelipeRibeiro/red-thread/commit/db3953f)): at the end of an outside title's panel it shows the line's name alone and wraps when it has to; with the count it ran past its edges on phones. The rows of a studio line and the cast rows wrap instead of cutting text off. Notion "Outside the MCU: the studio line button runs past its edges on phones".
- **The Spoilers card on phones** ([a537eb8](https://github.com/AndreFelipeRibeiro/red-thread/commit/a537eb8)): a long title stays left-aligned when it wraps, and takes the full width when no comma follows it. Notion "Spoilers card on phones: a long title sits centered when it wraps".

**Figma gate**
- No library release. App Screens' four X2 panel frames take the button's shorter text ("Screens · 2026-12-21 · Studio line button shows the name only"). The four preview images are drawn in the Social Media and OG link preview file. The Spoiler card and the three studio line parts read Current.
- Tokens: this batch changes none. The check lists 18 differences that date from 2026-12-14: the explainers' eight type sizes, and two line heights, have no Figma variables or text styles. Notion "Design System: add the Explainers' text sizes as Figma text styles".
- **Correction to Batch 4:** its library release was published on 2026-12-21, all ten components read Current, and App Screens is up to date. The repo's design records say so since [a537eb8](https://github.com/AndreFelipeRibeiro/red-thread/commit/a537eb8).

- Verified:
  - Full regression on a frozen copy, JOBS=6, 14m 20s: all 132 check runs clean. The pushed tree is the one tested (`131af66`) plus one line in `docs/glossary.md`; the merge to `main` has the same tree as staging.
  - Every button on 2,874 outside-the-MCU panels, measured in English and Portuguese at 320, 390 and 1440 px and at the Large text size: 325 long or cut labels before, none after.
  - The other 694 preview images are byte-identical to the ones already live.
  - V7 staging and production after the deploys: the smoke tests are clean, the old addresses redirect with and without a trailing slash and with a query, the four images load, and Morbius's button fits at 390 and 320 px.
- Not checked: a real iPhone or Android phone, and the images inside WhatsApp or any other chat app, which can keep an old preview for a while.

## V7 Batch 4 — Every Loki in the MCU, dates on every explainer, and the #explainers link without the promotion

Recorded: 2026-12-21 01:12 EST (-0500). Pushed to `version/7.0` (V7 staging) at 01:09 on 2026-12-21, [f50c479](https://github.com/AndreFelipeRibeiro/red-thread/commit/f50c479). Andre: "Let's ship this last batch" (staging and the merge to main). Merged to `main` (production) at 01:11 on 2026-12-21, [e91d91c](https://github.com/AndreFelipeRibeiro/red-thread/commit/e91d91c); production's smoke test is clean, and IndexNow accepted 52 new or changed addresses.

**Figma gate**
- Shipped ahead of the library, on Andre's word: "Keep going with the Batch 4 ship, I'll publish the Figma Library tomorrow when I am back." The Design System part is built and waits for that publish as "DS · 2026-12-21 · Every Loki explainer, dates on explainers"; App Screens follows it.
- **Major feature:** Every Loki in the MCU. What's new names it in Version 7's Explainers line, in English and Portuguese. The page text, `llms.txt`, `llms-full.txt`, the sitemap, the link previews and the Guides page's links are built from the explainer's own data. Its questions are on Findability 21.
- Counts in copy: no title was added or removed. Loki goes from 10 titles to 12 and linked pairs from 534 to 545, both counted from the data; no typed count changes.

- **Every Loki in the MCU** ([f50c479](https://github.com/AndreFelipeRibeiro/red-thread/commit/f50c479)): a new explainer at `/guides/every-loki` and `/pt/guias/todos-os-lokis`, dated December 21, 2026. Eleven Lokis, each with a portrait, a short story and the same facts, three film clips that play while they're on screen and start muted, and where to start. First watch shows two Lokis and holds the rest until each series is marked Seen; Rewatching shows all eleven. The catalog now lists Loki in What If…? seasons 2 and 3 (sources in `docs/CATALOG-AUDIT.md`). Notion "In depth: Loki's variants, who is who".
- **Dates on every explainer** ([f50c479](https://github.com/AndreFelipeRibeiro/red-thread/commit/f50c479), the same commit, since the two share most files): the day it was published, at the top of the page and on its tiles and cards. An explainer with an `updated` day adds "Updated …"; none has one yet. Notion "Explainers: show the date published, and the date of a major update".
- **Text on all explainers** ([f50c479](https://github.com/AndreFelipeRibeiro/red-thread/commit/f50c479)): labels, headings and captions wrap evenly. On the Spoilers card, which guides use too, a title and the comma after it stay on one line and the copy has a taller line height.
- **The #explainers link** ([e1f5299](https://github.com/AndreFelipeRibeiro/red-thread/commit/e1f5299)): a returning visitor who follows `/guides#explainers` no longer gets the guide promotion over the shelf, and someone following a guide stays on the shelf. Closes the gap found after Batch 3. Notion "Guides page: a #explainers link isn't covered by the guide promotion for returning visitors".
- Verified:
  - Full regression on a frozen copy, JOBS=6, 19m 19s: 132 check runs, seven not clean. `test-promo`, `test-threads`, `test-phonelanes` and `test-phonetimebar` ran out of time under load, and `test-timebarsettle` and `test-motion` missed a timing check; all six passed on the same copy at JOBS=3. `test-searchempty` failed because Search's empty box now features Loki instead of Thor: its rule picks the next release's character in the most titles, and Loki's 12 pass Thor's 11. The rule is unchanged, the check now expects Loki, and it passes.
  - The pushed tree is `8bf55ee`, the tree tested with that one check updated. The merge to `main` has the same tree.
  - V7 staging and production after the deploys: the smoke tests are clean, Every Loki opens in English on desktop and Portuguese on a phone, and its three clips load, play and start muted.
- Not checked: real iPhone Safari and Android, and the clips' sound. The Portuguese text hasn't had a close read; "Loki Fanfarrão" (Boastful Loki) has no official source.

## V7 Batch 3 — Search finds near matches, the Doomsday guide follows the in-theaters rule, Where it leads sizes, and a link to the Explainers shelf

Recorded: 2026-12-20 19:35 EST (-0500). Pushed to `version/7.0` (V7 staging) at 19:32 on 2026-12-20, [ffdf547](https://github.com/AndreFelipeRibeiro/red-thread/commit/ffdf547). Andre: "Let's ship batch 3" (staging and the merge to main). Merged to `main` (production) at 19:33 on 2026-12-20, [85134e7](https://github.com/AndreFelipeRibeiro/red-thread/commit/85134e7); production's smoke test is clean, `redthread.tv/guides#explainers` opens at the Explainers shelf, and IndexNow had nothing to send (no page added, changed or removed).

**Figma gate**
- Where it leads' sizes and the search studio line stack are published in the library (DS changelog entries of 2026-12-20, Current). Near matches, the in-theaters rule and the anchor change nothing the library draws.
- No Major feature; no titles data changed, so no counts change.

- **Search near matches** ([c2ac2a5](https://github.com/AndreFelipeRibeiro/red-thread/commit/c2ac2a5)): Search and the Titles filter match a query that is close but not exact: missing spaces and hyphens ("xmen", "spiderman"), small typos, and the short forms fans type (dr, gotg, aou, iw, nwh, mom, ff, f4, dd, tfatws, spidey; in Portuguese gdg, qf, dr for Doutor), in one matcher, `src/lib/search-match.ts`. Exact matches come first; cap, mcu and ucm are left out on purpose. New check `qa/test-nearsearch.js`. Notion "Search: find near matches".
- **The Doomsday guide follows the in-theaters rule** ([5724161](https://github.com/AndreFelipeRibeiro/red-thread/commit/5724161)): a guide whose film is in theaters leads the Guides page and the guide in focus while it's showing, by the same rule as Search's empty box (`src/lib/in-theaters.ts`), and steps back for the next release the day it leaves theaters; the guide's after state starts that day too. Notion "Guides: the Doomsday guide follows the in-theaters rule".
- **Where it leads sizes** ([98c8a74](https://github.com/AndreFelipeRibeiro/red-thread/commit/98c8a74)): the destination's title takes the guide stop titles' size and the eyebrow drops to text-caption, desktop and phones. Notion "Where it leads: the title matches the guide rows' size, and a smaller eyebrow".
- **A link to the Explainers shelf** ([e157832](https://github.com/AndreFelipeRibeiro/red-thread/commit/e157832)): `/guides#explainers` (and `/pt/guias#explainers`) opens the Guides page at the Explainers shelf for the launch posts; the hash is used once, and the link skips the first-visit welcome. Notion "Guides page: a #explainers link opens the page at the Explainers shelf".
- **Docs** ([6b0d051](https://github.com/AndreFelipeRibeiro/red-thread/commit/6b0d051), [ffdf547](https://github.com/AndreFelipeRibeiro/red-thread/commit/ffdf547)): the design system records Guides' release line, outside picks and phone Where it leads (shipped in V7 Batch 1), and the search studio line stack.
- Verified:
  - Full regression on a frozen copy of tree `9d646c1`, JOBS=8, 15m 38s: 126 check runs, all clean but four. `test-threads` and `test-phonetimebar` were killed under load (exit 137), and `test-segpill` and `test-snippets` missed a timing check; all four passed rerun one at a time on the same copy.
  - The pushed tree is `9d646c1`, the tree tested.
  - V7 staging after the deploy: the smoke test is clean.
- Not checked: real iPhone Safari and Android.
- Found after the merge: a returning visitor who follows a `#explainers` link can still get the guide promotion dialog over the shelf about a second later (the welcome is skipped, the promotion isn't). First-time visitors don't see it.

## V7 Batch 2 — The V7 launch: Version 7 in What's new, and the app at 7.0.0

Recorded: 2026-12-20 15:23 EST (-0500). Pushed to `version/7.0` (V7 staging) at 15:22 on 2026-12-20, [46b304d](https://github.com/AndreFelipeRibeiro/red-thread/commit/46b304d). Andre: "Use these lines", then "Ship the V7 launch once checks pass" (staging and the merge to main). Merged to `main` (production) at 15:23 on 2026-12-20, [9f0d8c4](https://github.com/AndreFelipeRibeiro/red-thread/commit/9f0d8c4); production's smoke test is clean, its What's new opens with Version 7, and IndexNow had nothing to send (no page added, changed or removed).

**Figma gate**
- Text and the version number only: nothing the library draws changes.
- **Major feature:** the V7 launch itself. What's new gets Version 7; the content it names already shipped in V6 Batches 16–23 and V7 Batch 1.

- **The V7 launch** ([46b304d](https://github.com/AndreFelipeRibeiro/red-thread/commit/46b304d)): What's new opens with Version 7 (December 2026), four lines in English and Portuguese: Explainers, Marvel beyond the MCU, whole studio lines at a glance, and watching without spoilers. Version 6 drops its Explainers line, and its search line drops "and Explainers". `package.json` is 7.0.0, so About, the top release and Settings say Version 7.
- **Docs** ([9c16815](https://github.com/AndreFelipeRibeiro/red-thread/commit/9c16815)): AGENTS.md, README, HANDOFF, STANDARDS, WORKFLOW and the ship-batch skill say V7: `version/7.0` staging, V6 frozen at `v6-final`, the V7 orchestrator.
- **V6 frozen** (not on this branch): `version/6.0` holds Batch 14 with Batch 15 re-applied, one restore commit ([9556ccf](https://github.com/AndreFelipeRibeiro/red-thread/commit/9556ccf)), tagged `v6-final`, noindexed on every path. `red-thread-v6.vercel.app` serves it; `/guides/multiverse-explained` answers 404 there.
- Verified:
  - Full regression on a frozen copy of tree `d4e9171`, JOBS=6, 16m 39s: 130 of 131 clean; test-promo failed its 2027-02-01 case under load and was clean rerun alone (3m 21s).
  - The pushed tree is `d4e9171`, the tree tested.
  - V7 staging after the deploy: the smoke test is clean.
- Not checked: real iPhone Safari and Android.

## V7 Batch 1 — Guides that say what they get you ready for and what's worth watching outside the MCU, Where it leads on phones, and studio lines as poster stacks

Recorded: 2026-12-20 14:43 EST (-0500). Pushed to `version/7.0` (V7 staging, `red-thread-git-version-70-afr-bfcd.vercel.app`) at 14:42 on 2026-12-20, [74844d6](https://github.com/AndreFelipeRibeiro/red-thread/commit/74844d6). Andre: "Let's go ahead and ship batch 24" (it was Batch 24 until V7 started). Merged to `main` (production) at 14:43 on 2026-12-20, [416b504](https://github.com/AndreFelipeRibeiro/red-thread/commit/416b504); production's smoke test is clean, `/titles/deadpool-3?line=fox-x-men` answers 200, and IndexNow had nothing to send (no page added, changed or removed).

**Figma gate**
- Studio line poster stacks and the thread header: published (DS · 2026-12-20 · Studio line poster stacks, · Studio line thread header) and in App Screens. The held row builds to the published Held row. The label and the line address change nothing the library draws.
- **Waived** by Andre ("Waive it for this push") for the guide release line (✅ 37), Also worth watching (✅ 38), Where it leads on phones (✅ 40) and the search row's 24 × 36 stack: approved Explorations boards, not yet in the Design System or App Screens. V6 - Guides and V6/V7 - Beyond MCU add them, and Andre publishes.
- No Major feature. Counts: the Outside the MCU label counts lines and films from the data.

- **Guides** ([0708349](https://github.com/AndreFelipeRibeiro/red-thread/commit/0708349)): a promoted guide says "Gets you ready for" its release (the Doomsday guide's in-theaters rule is now its own ticket); "Also worth watching · outside the MCU" after a guide's stops, starting with the X-Men films in the Doomsday guide; Where it leads on phones takes the desktop card's look, with no "Then:".
- **Outside the MCU** ([c8ef119](https://github.com/AndreFelipeRibeiro/red-thread/commit/c8ef119)): the held row as designed; the label counts studio lines; a studio line is a poster stack whose row opens its thread, with a header that fits the name; the thread has its own address (`?line=`); search lists a studio line as a result of its own.
- **Docs** ([74844d6](https://github.com/AndreFelipeRibeiro/red-thread/commit/74844d6)): text above a Figma frame ends 96 px above it.
- Verified:
  - Full regression on a frozen copy of tree `6edd4e8`, JOBS=6, 19m 24s: all 131 check runs clean.
  - The pushed tree is `6edd4e8`, the tree tested.
  - V7 staging after the deploy: the smoke test is clean (72 cards, 72 list rows, 72 phone rows, no errors); `/titles/deadpool-3?line=fox-x-men` answers 200.
- Not checked: real iPhone Safari and Android.

## V6 Batch 23 — Outside the MCU: a page, a panel and search results for every film, series and character; Catch up guides first in Collections

Recorded: 2026-12-20 00:55 EST (-0500). Pushed to `version/6.0` (V6 staging) at 00:50 on 2026-12-20, [b10988a](https://github.com/AndreFelipeRibeiro/red-thread/commit/b10988a). Merged to `main` (production) at 00:56 on 2026-12-20, [55cfa15](https://github.com/AndreFelipeRibeiro/red-thread/commit/55cfa15); production's smoke test is clean, and IndexNow accepted 973 addresses (971 new or changed, 2 removed). Andre: "Yes, approve both and ship it" (staging and the merge to main), after approving the four outside builds, the What's new line, the Collections part of the Guides ticket and the docs ticket ("Yes").

**Figma gate**
- Outside builds 1, 3 and 4, the Complete Guide revision (its Skyline legend published 2026-12-17), the Fit tooltip, the Collections order and the QA and celebrations fixes change nothing the library draws, or already match it.
- **Build 2: gate waived** by Andre ("Waive it for this push"). The panel's "Where it meets the MCU" row and gray hidden row aren't in the Design System or App Screens yet; V6/V7 - Beyond MCU adds them after the push, and Andre publishes.
- **Major feature:** pages for every film, series and character outside the MCU. What's new's Explainers line names them in English and Portuguese; they're in the sitemap with link previews; at the V7 split this moves to Version 7.

- **The date-driven checks fix their own date** ([2606182](https://github.com/AndreFelipeRibeiro/red-thread/commit/2606182)): test-partof, test-firstvisit and test-guidetime broke when Avengers: Doomsday came out; they set the clock to Dec 10, and two add a Dec 19 case where the tour offers the Spider-Man guide.
- **No star pop download on a first visit in a release week** ([74687d2](https://github.com/AndreFelipeRibeiro/red-thread/commit/74687d2)): since Doomsday came out, every first visit downloaded two Lottie files it couldn't use; now only a visitor with a title marked seen gets the prefetch. Found by test-cel in this batch's regression.
- **The Fit to screen tooltip appears** ([f8d3bae](https://github.com/AndreFelipeRibeiro/red-thread/commit/f8d3bae)).
- **The Catch up guides lead Collections** ([05ad86c](https://github.com/AndreFelipeRibeiro/red-thread/commit/05ad86c)): the Doomsday and Secret Wars guides sit in the Guides page's first row. The promoted guide's release line waits for Andre's pick.
- **Outside the MCU, build 1** ([b4c311b](https://github.com/AndreFelipeRibeiro/red-thread/commit/b4c311b)): 73 works, 412 characters and 34 Earths from Notion's Marvel on screen database; "Marvel's animated films"; the Complete Guide's id becomes `every-marvel-film-and-series`.
- **Outside the MCU, build 2** ([1d1cc03](https://github.com/AndreFelipeRibeiro/red-thread/commit/1d1cc03)): Details panels for an outside work, a person in one and a studio line, with "Where it meets the MCU"; MCU title panels gain an Outside the MCU section. Also the Complete Guide revision's skyline: pills on the line, wider on desktop, a magnifier with poster cards, and studio-line bubbles.
- **Outside the MCU, build 3** ([256f1ef](https://github.com/AndreFelipeRibeiro/red-thread/commit/256f1ef)): search lists outside works, characters and studio lines in their own group, and a line's name lists its works ("x-men" gives all 13 Fox films). The empty box keeps leading with Doomsday for 30 days after release.
- **Outside the MCU, build 4** ([0a1a924](https://github.com/AndreFelipeRibeiro/red-thread/commit/0a1a924)): 956 pages in English and Portuguese with link previews and sitemap entries; the Complete Guide moves to `/guides/every-marvel-film-and-series` (`/pt/guias/todos-os-filmes-e-series-da-marvel`), with no redirect, as Andre asked.
- **Docs** ([b10988a](https://github.com/AndreFelipeRibeiro/red-thread/commit/b10988a)): "ship" vs "push" and the explainer Findability rule in the ship-batch skill; the Fit to screen library records.
- Verified:
  - Full regression on a frozen copy of tree `e6b6bee`, JOBS=6, 13m 45s: 130 check runs, two failures, test-recastname (counted the outside group as recasts; check fixed) and test-cel (the star pop bug; app fixed).
  - Rerun on the fixed tree `decf437`, JOBS=6, 17m 22s: 130 runs, all clean but test-threads and test-phonetimebar, killed under load (exit 137); both passed when rerun on their own.
  - The pushed tree is `decf437`, the tree tested.
  - Staging after the deploy: the smoke test is clean (72 cards, 72 list rows, 72 phone rows, no errors); `/guides/every-marvel-film-and-series` answers 200; `/titles/logan` reads "Logan (2017), outside the MCU · Red Thread"; the sitemap lists the outside pages in both languages.
- Not checked: real iPhone Safari and Android; the outside panels and pages on a phone in this push (the build sessions looked at them on 8126).

## V6 Batch 22 — "‹ Guides" always opens Guides, no scroll in the Multiverse timeline, one-pinch zoom, and Fit to screen

Recorded: 2026-12-17 15:40 EST (-0500). Pushed to `version/6.0` (V6 staging) at 15:33 on 2026-12-17, [61030e0](https://github.com/AndreFelipeRibeiro/red-thread/commit/61030e0). Andre: "Ship Batch 22, including the canvas work (pinch, fit screen)", which approves all four tickets and the merge to `main` once staging passes. Merged to `main` (production) at 15:36 on 2026-12-17 as [d483652](https://github.com/AndreFelipeRibeiro/red-thread/commit/d483652). The production smoke test was clean, and IndexNow had nothing to send (no page text changed).

**Figma gate**
- "‹ Guides", the timeline and pinch change nothing in Figma: they change behavior, and the timeline looks the same in the English App Screens frames.
- **Fit to screen: gate waived** by Andre ("Waive it for this push"). The Zoom control set (`414:678`: Default, Plain, Phone) has no Fit button yet. The canvas session adds it to the three styles and the App Screens frames after the push, and Andre publishes.
- No Major feature.

- **"‹ Guides" always lands on the Guides page** ([e7ccda3](https://github.com/AndreFelipeRibeiro/red-thread/commit/e7ccda3)): after jumping from one explainer to another, the page's link used to go back to the previous explainer. Each Collections or explainer page now records how deep it is, and the link goes back past them all. The browser's Back still steps back one page at a time.
- **The Multiverse timeline no longer scrolls on its own** ([b5d1c74](https://github.com/AndreFelipeRibeiro/red-thread/commit/b5d1c74)): its box can't scroll up and down, the saga names fit inside it, and the Portuguese "Depois de Guerras Secretas" wraps instead of running past the edge at 1024px. Below 960px wide it still scrolls sideways, as before.
- **One pinch zooms all the way out** ([443d38b](https://github.com/AndreFelipeRibeiro/red-thread/commit/443d38b)): on phones and trackpads the zoom moves 1.75 times as far as the fingers, so one pinch goes from 77% to the 5% floor (it stopped at 15%). The mouse wheel and the − / + buttons are unchanged.
- **Fit to screen** ([61030e0](https://github.com/AndreFelipeRibeiro/red-thread/commit/61030e0)): a scan button after the zoom control frames everything on the canvas, in the boxed and plain controls and on phones, labeled "Fit to screen" / "Ajustar à tela". The plain control sits closer to the edge and the time bar ends earlier, so they keep a 17px gap.
- Verified:
  - Full regression on a frozen copy of tree `7a44485`, JOBS=6, 22m 18s: 120 check runs, all clean but three. `test-promo` and `test-phonetimebar` ran out of time under load and `test-undo` (timing-sensitive) missed a glide; all three passed when rerun one at a time on the same copy.
  - The canvas session's own runs on the frozen tree: `test-timebarsettle`, `test-eras`, `test-pan`, `test-stepzoom`, `test-zoomlevels`, `test-phonelanes` and 12 more, all clean.
  - Every file in the four commits matches the tested copy.
  - In the browser: "‹ Guides" from two explainers deep on desktop and a 375px phone; the timeline at 1024, 1280, 1440 and 1920 in English and Portuguese.
  - Staging after the deploy: the smoke test is clean (72 cards, 72 list rows, 72 phone rows, no errors).
- Not checked: real iPhone Safari and Android, a real Mac trackpad, Safari's own trackpad pinch events, and Reduce Motion.

## V6 Batch 21 — The Complete Guide, and names and canvas links with every Figma publish

Recorded: 2026-12-17 14:20 EST (-0500). Pushed to `version/6.0` (V6 staging) at 14:01 on 2026-12-17, [38e8c38](https://github.com/AndreFelipeRibeiro/red-thread/commit/38e8c38). Andre: "Ok, let's ship Batch 21". The Complete Guide was Ship approved on the board, and he confirmed it covers the day's phone changes ("Yes, ship it all"). The names ticket was Ship approved on the board. He approved the What's new wording ("Use that line"). "Ship" means staging and then the merge to `main` (Andre, 2026-12-17: "When I say ship, I usually mean staging + merge into main"), so this batch merges once staging passes. Merged to `main` (production) at 14:04 on 2026-12-17 as [350d626](https://github.com/AndreFelipeRibeiro/red-thread/commit/350d626). The production smoke test was clean, and IndexNow accepted 4 addresses.

**Figma gate**
- The Complete Guide follows its approved board, "✅ 34 · The Complete Guide" (Explorations `1130:37112`), and the Design System's Studio line row, Marvel on screen banner, Explainer card and Outside poster card all read Current. The Outside poster and Outside poster card releases are logged in `docs/design-system-changelog.md`, and so is "Screens · 2026-12-17 · Explainers side by side".
- **Major feature:** The Complete Guide.
  - What's new's Explainers line names it, in English and Portuguese.
  - Its page is in the sitemap, `llms.txt` and `llms-full.txt`, with a link preview in both languages, and it's linked from the Guides shelf and the explainers' banner.
  - At the V7 split, this content moves to "Version 7" (the V7 ticket's list).

**Counts in copy:** the page's counts (72 MCU titles, 73 outside it, 145 in all, the eras and the studio lines) are computed from the data, not typed.

- **The Complete Guide** ([d1af5cd](https://github.com/AndreFelipeRibeiro/red-thread/commit/d1af5cd)): `/guides/complete-guide`, and `/pt/guias/guia-completo` in Portuguese.
  - **Hero:** the poster skyline by release year. On phones it scrolls sideways and opens on the newest years.
  - **Chapters:** the MCU's seven eras; the studio lanes and "All 73, line by line"; and chapter 3, folded in First watch.
  - **End:** The Multiverse banner and More explainers.
  - **Where it's found:** its tile on the Guides shelf. The explainers' banner button now opens it.
  - **QA:** `test-explainer` covers the page. Its phone overflow read skips what the skyline's strip clips and checks the strip itself.
- **Docs** ([38e8c38](https://github.com/AndreFelipeRibeiro/red-thread/commit/38e8c38)):
  - `WORKFLOW.md`: every publish or version request gives the exact names, ready to paste, and labeled links to every canvas section or artboard it changes (Andre, 2026-12-17).
  - `figma-library.md`: rows for Outside poster, Outside poster card and Explainer card, and App Screens' explainers side by side.
  - `design-system-changelog.md`: the two releases and the App Screens version.
- Verified:
  - Full regression on a frozen copy of tree `add6c37`, JOBS=6, 20m 45s: 123 check runs, all clean but `test-camera`, a timing-sensitive serial check, which passed on its own rerun. The accessibility scan found no violations.
  - What's new's wording changed after the freeze, so `test-whatsnew`, `test-about`, `test-i18n` and `test-camera` reran on the frozen copy with it: all clean.
  - Every file in the two commits matches the tested copy.
  - Staging after the deploy: the smoke test is clean (72 list rows, 72 phone rows, no errors), and `llms-full.txt` names the guide.
- Not checked: real iPhone Safari and Android.

## V6 Batch 20 — Explainers' studio line rows and guide banner, Spider-Man actor photos, clickable Earths, wider buttons, and three fixes

Recorded: 2026-12-17 03:12 EST (-0500). Pushed to `version/6.0` (V6 staging) at 03:08 on 2026-12-17, [fd2864a](https://github.com/AndreFelipeRibeiro/red-thread/commit/fd2864a). All seven tickets were Ship approved by Andre: six on the board ("all of these should be good to ship"), then clickable Earths in chat ("Ship approved"). He held the push until clickable Earths was done ("Wait for clickable Earths"). He re-approved the banner revision that fixed two checks ("Ship approved", "Match the library"). He approved the merge to `main` once it was on staging ("Once in staging, merge it to main"). Merged to `main` (production) on 2026-12-17, with Batch 19.

**Figma gate**
- The Button set (`11:243`), Studio line row (`949:1225`), Marvel on screen banner (`949:1283`), Earth entry, Earth glimpse and Who card all read Current in the Design System after Andre's publishes. App Screens' Button instances carry the new padding, and the studio rows and banner were pulled into App Screens. Every release is logged in `docs/design-system-changelog.md`.
- The stepper fix and the overlap cleanup change nothing in Figma. The switch-track fix restores the approved Spoilers design.
- No ticket is a Major feature, so What's new is unchanged.

**Counts in copy:** this batch adds Spider-Noir (TMDB tv/220102) to Sony's Spider-Man Universe line. The counts were rechecked: Every Spider-Man reads "3 Sony lines · 14 films and series" and the Sony row "6 films and 1 series · Sony Pictures". The banner's "145" is computed from the data (the catalog's 72 plus 73 outside the MCU). The Multiverse explainer's "3 studio lines · 20 films" carries a code comment naming its source.

- **Button: wider side padding** ([89dbe26](https://github.com/AndreFelipeRibeiro/red-thread/commit/89dbe26)): xs 10, sm 12, default 14 and lg 16 px, 2 px less on the side next to an inline icon, matching the Design System. The overrides the new scale made redundant are removed from the guide hero, Connections, the panel's Start buttons, Explore in Details and Undo.
- **Spoilers: the mode switch's gray track** ([bd3872d](https://github.com/AndreFelipeRibeiro/red-thread/commit/bd3872d)): `src/app/spoilers.tsx` joins Tailwind's `@source` list, so the switch's track shows again. The guide header's main column is named `g-head-main` for the components check.
- **Guides closes a character's steps** ([0e2ad7d](https://github.com/AndreFelipeRibeiro/red-thread/commit/0e2ad7d)): going to Guides unpins the character, so the stepper no longer stays docked over a guide or explainer on phones. Titles keeps it, and an explainer's Follow brings it back.
- **Every Spider-Man: actor photos** ([32eada7](https://github.com/AndreFelipeRibeiro/red-thread/commit/32eada7), [fcccf59](https://github.com/AndreFelipeRibeiro/red-thread/commit/fcccf59)): a who's who under the intro. Rewatching shows five cards; First watch shows three plus "Two more" until No Way Home is Seen. Round portraits sit beside the Earth entries. The approved faces are hosted in `src/assets/portraits/` and replace TMDB's everywhere the three Peters appear, link previews included.
- **Explainers: the overlap review** ([fcccf59](https://github.com/AndreFelipeRibeiro/red-thread/commit/fcccf59)): the Multiverse explainer's Outside the MCU now lists Fox's X-Men, Sony's Spider-Man and Spider-Verse only, so Blade, Daredevil, Elektra and Fantastic Four (2005) no longer point at Deadpool & Wolverine's cameos. The Animated Earths card and repeated lines are gone.
- **Explainers: studio line rows and the guide banner** ([fcccf59](https://github.com/AndreFelipeRibeiro/red-thread/commit/fcccf59)): one row per studio line, with "+N" before six thumbnails, opening one at a time to its poster grid. Spider-Noir is on Sony's line. After the rows comes the banner, "Explainer · 145 films and series", with an Instrument Serif title in the new `text-banner` role (52 on desktop, 40 on phones), the kicker in `brand-text`, and "Open the guide", which opens the Guides page until the complete guide has a page of its own.
- **Explainers: clickable Earths** ([fcccf59](https://github.com/AndreFelipeRibeiro/red-thread/commit/fcccf59)): on the era spine, each Earth scrolls down the page to its entry, with focus on its heading and the hash set. In First watch, a hidden visitor goes to its group heading instead. In eyebrows and text, Earths open the Multiverse, followed by a "Left the explainer" toast whose "Back to the explainer" button returns to the section. Earths without a lane open their title in Details.
- **Records** ([a303fb5](https://github.com/AndreFelipeRibeiro/red-thread/commit/a303fb5)): the library doc and the Design System changelog for this batch's releases, their components check entries, and the STANDARDS rule that every new explainer is drawn on the Guides page and under More explainers.
- **QA:**
  - `test-explainer` covers the rows, the banner, the who's who and the Earth links.
  - `test-typescale` knows `text-banner`.
  - `test-previews` reads only `EXPLAINERS` for pages.
  - `test-searchempty` accepts a series as the next release ([fd2864a](https://github.com/AndreFelipeRibeiro/red-thread/commit/fd2864a)): since 2026-12-17 the next release in its seed is the second season of Your Friendly Neighborhood Spider-Man.
- Verified:
  - Full regression on a frozen copy of tree `2db4180` (the tree of [a303fb5](https://github.com/AndreFelipeRibeiro/red-thread/commit/a303fb5)), JOBS=8, 13m 26s: 115 of 120 check runs clean, and the accessibility scan found no violations in English, Portuguese or dark mode.
  - The five failures:
    - Four checks killed at the 300s cap (`test-promo`, `test-threads`, `test-phonelanes`, `test-phonetimebar`) all passed on a rerun with JOBS=2.
    - `test-searchempty` failed on its Portuguese "Filme · estreia" expectation, which no longer holds since the calendar moved on, not because of this batch. After the fix in [fd2864a](https://github.com/AndreFelipeRibeiro/red-thread/commit/fd2864a) it is clean.
  - The pushed tree is the tested tree plus that one check change.
  - Staging after the deploy: the smoke test is clean (72 list rows, 72 phone rows, no errors).
- Not checked: real iPhone Safari and Android, and dark mode for the clickable Earths.

## V6 Batch 19 — First watch and Rewatching, the full X-Men list, Outside the MCU, and the two-mindsets and counts rules

Recorded: 2026-12-16 21:07 EST (-0500). Pushed to `version/6.0` (V6 staging) at 21:04 on 2026-12-16, [f5b0e9f](https://github.com/AndreFelipeRibeiro/red-thread/commit/f5b0e9f), with Andre's approval in chat ("Release the batch"). He held the batch earlier "until we figure out what's going to happen on Outside the MCU section", then released it with the 24-film list after Round 2 and Round 3 of that section were drawn. Merged to `main` (production) on 2026-12-17, with Batch 20, on Andre's approval ("Once in staging, merge it to main").

**Figma gate**
- Spoilers: the approved board "✅ Spoilers · approved" (`1064:22794`) exists. The library and App Screens promotion is under way, and the gate was waived for this push by Andre in chat ("Waive it for this push"). The Design System's Spoilers release is logged in `docs/design-system-changelog.md`.
- The X-Men list, the section rename and the two rules change nothing in Figma.
- Spoilers isn't a Major feature (Andre: "Not major"), so What's new is unchanged.

- **Spoilers: First watch and Rewatching** ([f5b0e9f](https://github.com/AndreFelipeRibeiro/red-thread/commit/f5b0e9f)):
  - Settings has a Spoilers section first. If you haven't chosen, you get First watch.
  - Guides: a card beside the title names the titles you haven't seen and asks once. On phones it's a quiet row with a Change sheet. Stop reasons and guide blurbs show spoiler-free versions until you've seen the titles they spoil, or in Rewatching.
  - Explainers: a card beside the headline. In First watch, a chapter that spoils an unseen title shows its First watch heading and summary, and every block inside swaps to its own First watch text.
  - Public text follows "Both versions on page": guide page text and `llms-full.txt` give the spoiler-free line, then the full one labeled "Spoilers for …". Link previews, structured data and `llms.txt` use the spoiler-free line.
  - The Captain America guide is now "Captain America" / "Capitão América". The addresses are unchanged.
- **Multiverse explainer: every Fox X-Men film** ([f5b0e9f](https://github.com/AndreFelipeRibeiro/red-thread/commit/f5b0e9f)): the outside-the-MCU list now has 24 films in their studio lines. Both Explainers' "Outside the MCU" chapters are facts only, so who crosses into No Way Home and Deadpool & Wolverine is no longer named there.
- **Explainers: "What counts as the MCU" renamed** ([f5b0e9f](https://github.com/AndreFelipeRibeiro/red-thread/commit/f5b0e9f)): the chapter is "Outside the MCU", and the Spider-Verse subsection is "Animated Earths outside the MCU" / "Terras animadas fora do MCU".
- **Two mindsets** ([f5b0e9f](https://github.com/AndreFelipeRibeiro/red-thread/commit/f5b0e9f)): `AGENTS.md`, `docs/STANDARDS.md` and the glossary now say that every feature and every piece of writing is checked through First watch and Rewatching.
- **Counts in copy** ([f5b0e9f](https://github.com/AndreFelipeRibeiro/red-thread/commit/f5b0e9f)): the ship-batch skill now has every batch that touches the titles data, MCU or outside, recheck each title count shown on a page in the same batch. This batch's counts were checked: the Multiverse explainer's "72 this explainer counts" still matches the catalog.
- **QA:** `test-spoilers` is new. `test-explainer` fails any chapter without a spoils list. `test-guides` and `test-settings` are updated.
- Verified:
  - Full regression on a frozen copy of the tree (`c3459cb`), JOBS=8, 20m 23s, on a busy machine: 116 of 125 check runs clean. The nine failures were 4 checks killed at the 300s cap (`test-overflow`, `test-threads`, `test-phonelanes`, `test-phonetimebar`) and 5 timing checks (`test-realities`, `test-cards`, `test-motion`, `test-promo`, `test-cel`). Rerun on the same copy with JOBS=3, eight passed. `test-cel` failed again on its star-pop timing, as it has under load since 2026-12-07, and passed on its own.
  - The committed tree is the tested tree plus documentation, the ship-batch skill and `tools/figma/icons.js`.
  - Staging after the deploy: the smoke test is clean (72 cards, 72 list rows, 72 phone rows, no errors), and `llms-full.txt` carries 49 "Spoilers for" lines.
- Not checked: real iPhone Safari and Android. Open on the spoilers ticket: in dark mode the switch's track barely shows, at 375 px the phone row wraps, and the 18 guide About texts and the phase blurbs have no First watch versions yet.

## V6 Batch 18 — Every Spider-Man, search's empty box and Explainers, the filters audit, chips on one line, and the sitemap check

Recorded: 2026-12-15 23:45 EST (-0500). Pushed to `version/6.0` (V6 staging) at 23:36 on 2026-12-15, [97dd7f0](https://github.com/AndreFelipeRibeiro/red-thread/commit/97dd7f0), with Andre's approval in chat ("Let's ship Batch 18"). All six tickets were Ship approved in Notion. The What's new wording follows his "Use both lines".

Merged to `main` (production) at 23:40 on 2026-12-15 as [e4f2746](https://github.com/AndreFelipeRibeiro/red-thread/commit/e4f2746), with Andre's approval in chat ("Merge to main"). `version/6.0` was fast-forwarded to it. The merged tree is the staged tree plus CHANGELOG.md, so only the smoke test ran: clean on redthread.tv (72 cards, 72 list rows, 72 phone rows, no errors). `/guides` links `/guides/every-spider-man` for Googlebot, and `llms-full.txt` names it. IndexNow: 4 new or changed addresses since e8e3b66 (`/guides`, `/pt/guias`, `/guides/every-spider-man`, `/pt/guias/todos-os-homens-aranha`), accepted (200). After the merge, the Design System changelog and `docs/figma-library.md` gained the two releases Andre published after the push (filter chips on one line, the Earth search row). Status updated 2026-12-15 23:43 EST (-0500).

**Figma gate**
- Every Spider-Man: Earth index group and the explainer reading text are published and read Current. App Screens has both explainers' frames and Guides with Explainers, built from library instances.
- Search: Search suggestion (`41:759`) with the Era, Moment, Earth and Explainer kinds is published and reads Current. The approved board "✅ 31 · Search" uses library instances, and its Changed in build card lists the build's changes.
- Filter chips on one line: the gate was waived by Andre in chat ("Waive it for this push"). The folded "N filters" chip has since been drawn in the Design System and is waiting for his publish.
- The filters audit and the sitemap check change nothing in Figma.

- **In depth: Every Spider-Man in the MCU** ([97dd7f0](https://github.com/AndreFelipeRibeiro/red-thread/commit/97dd7f0)), a Major feature: the second Explainer, in English and Portuguese, at `/guides/every-spider-man` and `/pt/guias/todos-os-homens-aranha`.
  - The hero index shows Peter's 11 titles grouped by Earth, and the hero button is "Follow Peter's steps".
  - More explainers is at the foot of both Explainers.
  - On phones, the reading text is smaller and gray, with a longer line height, in both Explainers.
  - The Guides page, the sitemap, the link previews and `llms-full.txt` carry it. What's new names both Explainers, and the search line names Explainers.
- **Search: what the empty box shows** ([97dd7f0](https://github.com/AndreFelipeRibeiro/red-thread/commit/97dd7f0)):
  - Your two latest searches come first, each with an X.
  - Then picks that follow the catalog: the next release's guide, the newest Explainer, Doomsday and the latest title, an Earth (Earth-10005), the current era and its turning point.
  - The full guide list is gone from the empty box.
- **Search: find Explainers** ([97dd7f0](https://github.com/AndreFelipeRibeiro/red-thread/commit/97dd7f0)):
  - Explainers have their own group and match their title in either language. They also match their Earths ("838": "matches Earth-838") and the characters in them, below the people rows.
  - "earth" and "terra" list the Sacred Timeline, then the Explainers, then every other Earth under "More Earths".
  - An Earth with no lane opens its one title, with that title's poster on the row.
- **Filters and sorting audit** ([97dd7f0](https://github.com/AndreFelipeRibeiro/red-thread/commit/97dd7f0)): the edge cues sit after the chip row, or on a row of their own (Q2). The Filters sheet uses whole words, and the card shows phase progress. Portuguese plurals are fixed (Q3–Q5).
- **Filter chips on one line** ([97dd7f0](https://github.com/AndreFelipeRibeiro/red-thread/commit/97dd7f0)): several phases make one chip ("Phases 4–6"). On the desktop canvas, a row that won't fit folds into "N filters ▾", which lists each filter with its ×.
- **QA: every sitemap page linked and in llms-full.txt** ([97dd7f0](https://github.com/AndreFelipeRibeiro/red-thread/commit/97dd7f0)): `test-sitemaplinks` fetches every sitemap address as Googlebot. Each needs its own canonical, a link from another page and a path from home, and English pages are named in `llms-full.txt`. Its 13 known gaps are allowlisted, listed on the ticket.
- **Also:** `test-searchempty` and `test-filtercombo` are new. `test-recastname` now counts people rows only, since Explainers that name a character now appear in search. The Figma docs gained their Explainers sections, and the Design System changelog has the Every Spider-Man and search releases.
- Verified:
  - Typecheck green.
  - Full regression on a frozen copy of the tree (`6461feb`), JOBS=8, 11m 5s: 124 of 125 check runs clean. `test-recastname` failed because "Tony Stark" now also offers the two Explainers he's in, as intended. After the fix, it passes, along with `test-suggest` and `test-searchempty`. The committed tree is the tested tree plus that check and `docs/design-system-changelog.md`.
  - Staging after the deploy: the smoke test is clean (72 cards, 72 list rows, 72 phone rows, no errors). `/guides/every-spider-man` serves its own page, `/guides` links it for Googlebot, and `llms-full.txt` names it.
- Not checked: real iPhone Safari and Android, a screen reader on the new search rows.

## V6 Batch 17 — Quiet lines on phones, a readable pair view, the explainer findable from Guides, What's new for Version 6, and the Major feature step

Recorded: 2026-12-15 00:10 EST (-0500). Pushed to `version/6.0` (V6 staging) at 00:04 on 2026-12-15, [3863263](https://github.com/AndreFelipeRibeiro/red-thread/commit/3863263), with Andre's approval in chat ("Push Batch 17"). Quiet lines, findability and What's new were Ship approved in Notion. The readable pair view was Ship approved, then reopened for two more phone fixes that Andre asked to ship with this batch ("Can we make sure this get's shipped with Batch 17?"). The Major feature step follows his "This checklist sounds good", and the What's new trim his "please feel free to adjust as you see fit". The filters audit, uncommitted in the same files (`app.tsx`, `header-controls.tsx`, `spatial-chrome.tsx`, `toolbar.tsx`, `tracking.tsx`, the locales, `checks.json`), stays out of this commit.

Merged to `main` (production) at 00:31 on 2026-12-15 as [d5794b4](https://github.com/AndreFelipeRibeiro/red-thread/commit/d5794b4), with Andre's approval in chat ("Merge to main"). `version/6.0` was fast-forwarded to it. The merged tree is the tested tree plus CHANGELOG.md, so only the smoke test ran: clean on redthread.tv (72 cards, 72 list rows, 72 phone rows, no errors). `/guides` links the explainer for Googlebot and `llms-full.txt` names it. IndexNow: 2 new or changed addresses since 0102971, accepted (200). Status updated 2026-12-15 00:40 EST (-0500).

**Figma gate**
- App Screens: phone Connections — Light `258:5765` and Dark `258:5950` (Release) now draw the one quiet gray line at rest (the Multiverse line's Rest look), not colored bundles. Their band label reads "The Infinity Saga · Phase 1" at the canvas zoom, 14.5 px above the cards, as the app draws it.
- App Screens has no phone pair-view frame. The Design System is unchanged, so nothing needed publishing. What's new, findability and the workflow step change nothing in Figma.

- **Connections on phones: quiet lines in every order** ([3863263](https://github.com/AndreFelipeRibeiro/red-thread/commit/3863263)): phones draw one gray line per pair at rest in Release, Chronological and By Phase too, only between cards whose centers are on screen. Desktop keeps its capped colored bundles. Also fixed: the first tap on a Multiverse gray line on a phone opened the pair view and then closed it as the zoom ended (since Batch 10).
- **A readable pair view** ([3863263](https://github.com/AndreFelipeRibeiro/red-thread/commit/3863263)):
  - On phones the two titles sit closer, so the pair opens at about 0.6 zoom at 375 (it was 0.47), with the names at full size on screen.
  - The pair's cards keep their title and year, and closing the pair glides the camera back to where it was, with no flash of the overview's large title.
  - In every order, a character name wins over the canvas's own labels (Phase pills, lane names and notes, visit marks, turning points, era names), which fade under it.
- **Findability: the explainer from Guides** ([3863263](https://github.com/AndreFelipeRibeiro/red-thread/commit/3863263)): the Guides index pages, English and Portuguese, link The Multiverse, explained and the Collections with plain links crawlers follow, and `llms-full.txt` carries the explainer.
- **What's new: Version 6** ([3863263](https://github.com/AndreFelipeRibeiro/red-thread/commit/3863263)): nine lines covering what shipped after the Multiverse launch (the Multiverse on phones, the Explainers, Story eras, Nexus events and Video Snippets, search, and more), in English and Portuguese. The Portuguese lines are drafts for Andre to read.
- **Workflow: Major features** ([3863263](https://github.com/AndreFelipeRibeiro/red-thread/commit/3863263)): `ship-batch` and `docs/WORKFLOW.md` gain a step. A ticket with the new Notion checkbox **Major feature** carries, in the batch that ships it, a What's new line, its page text, `llms.txt`/`llms-full.txt`, links and the sitemap; after the merge, Andre gets the addresses to request in Google Search Console.
- **QA** ([3863263](https://github.com/AndreFelipeRibeiro/red-thread/commit/3863263)): `test-pairtap` (the Multiverse line tap, the phone pair's size, names first, the camera back and no overview flash on close), a phone section in `test-linerule`, and the Guides links and `llms-full.txt` in `test-previews`.
- Verified:
  - Typecheck green on the committed tree.
  - Full regression on the committed tree (`bb31998`, a frozen copy), JOBS=4: 19m 39s, all 122 check runs clean.
  - Staging after the deploy: the smoke test is clean (72 cards, 72 list rows, 72 phone rows, no errors), `/guides` links `/guides/multiverse-explained` for Googlebot, and `llms-full.txt` names the explainer.
- Not checked: the pair view and the quiet lines on a real phone.

## V6 Batch 15 — Video Snippets, a title's turning points in Details, and a direct title link that frames its ring

Recorded: 2026-12-14 18:14 EST (-0500). Pushed to `version/6.0` (V6 staging) at 18:09 on 2026-12-14, [2d724bb](https://github.com/AndreFelipeRibeiro/red-thread/commit/2d724bb). Approvals, from Andre: the Video Snippets build and the turning points list in Details are Ship approved in Notion (the list's approval, "Ship approved", was given in its own session); the full-screen button and the ring fix were approved in chat ("Video Snippets full-screen button — approved", "Direct-link ring bug: … — approved"). He asked for Video Snippets to ship with the Details links ("Let's hold and push with the snippets links on the details panel"). The filters audit, quiet lines on phones and the explainer findability fix, uncommitted in the same files (`app.tsx`, `header-controls.tsx`, `spatial-chrome.tsx`, the locales, `checks.json`), stay out of this commit.

Merged to `main` (production) at 18:28 on 2026-12-14 as [b539f0a](https://github.com/AndreFelipeRibeiro/red-thread/commit/b539f0a), with Andre's approval in chat ("Merge to main"). `version/6.0` was fast-forwarded to it. The merged tree is the tested tree plus CHANGELOG.md, so only the smoke test ran: clean on redthread.tv (72 cards, 72 list rows, 72 phone rows, no errors). IndexNow: no new or changed addresses since 531ea0a, nothing sent. Status updated 2026-12-14 18:33 EST (-0500).

**Figma gate**
- All 134 components on the seven component pages of the Design System read Current, including Turning point card, Nexus card, Nexus row and Moment row. Video Snippets has no library component of its own.

- **Video Snippets** ([2d724bb](https://github.com/AndreFelipeRibeiro/red-thread/commit/2d724bb)):
  - Official clips at the top of the turning point and Nexus event cards, where the moment has footage (five moments). They play muted, with the moment's still as the cover.
  - A sound button and a full screen button. Full screen plays a 1080p copy in its own player, switching at the same moment and back; iPhone has its own path.
  - On phones, the Nexus tap card's clip sits above its follow button, with sound and full screen. Clicking the picture on the desktop Nexus event card no longer follows the thread; the text below still does.
  - The turning point popover and the tap cards stay open while a clip is in full screen.
  - About 37 MB of video in `src/assets/snippets` (the clips, their 1080p copies and the hover loops).
- **Turning points in Details** ([2d724bb](https://github.com/AndreFelipeRibeiro/red-thread/commit/2d724bb)): after the synopsis, the panel and the phone sheet list a title's turning points and its Nexus event in story-year order, in place of the Nexus row. On desktop a row plays a short loop on hover or focus (8–23 KB, loaded on first hover). A click goes to the moment, as search does. `nexus.tsx` joins Tailwind's sources, so some of its classes now apply.
- **A direct title link frames its ring** ([2d724bb](https://github.com/AndreFelipeRibeiro/red-thread/commit/2d724bb)): a page opened at a title's, character's or guide's address no longer plays the Multiverse's bird's-eye intro over the ring (since Batch 13 it zoomed out to 6–12% and landed far from the ring). Other orders and back still play it; the home page is unchanged.
- **QA** ([2d724bb](https://github.com/AndreFelipeRibeiro/red-thread/commit/2d724bb)): new checks `test-snippets` and `test-moments`; a cold-link section in `test-ringcenter`; `test-nexus` updated for the Details row.
- Verified:
  - Typecheck green on the committed tree.
  - Full regression on the committed tree (`6e6aaf6`, a frozen copy), JOBS=4: 23m 27s, all runs clean but two, test-flyin (a phone zoom-easing step) and test-nudgeundo. Both are clean run alone on the same copy.
  - Staging after the deploy, in the in-app browser: `/titles/avengers` lands at 50% with no bird's-eye at 1024 wide, Details lists The Battle of New York, its card plays the clip muted with sound and full screen, the 1080p copies are served, Portuguese home has 72 cards, no console errors.
- Not checked: full screen in a real desktop browser window, Safari on iPhone, Android.

## V6 Batch 16 — The Multiverse, explained, and a new Guides page with Collections

Recorded: 2026-12-14 16:20 EST (-0500). Pushed to `version/6.0` (V6 staging) at 16:17 on 2026-12-14, [8097e29](https://github.com/AndreFelipeRibeiro/red-thread/commit/8097e29). The ticket is Ship approved; Andre approved it in chat ("These are approved, update everything and ship it"). It shipped ahead of Batch 15, whose uncommitted changes in the same files (`app.tsx`, the locales, `index.css`, `checks.json`, the glossary) stay out of this commit.

Merged to `main` (production) at 16:28 on 2026-12-14 as [c49dd38](https://github.com/AndreFelipeRibeiro/red-thread/commit/c49dd38), with Andre's approval in chat ("Merge Batch 16 to main"). `version/6.0` was fast-forwarded to it. The merged tree is the tested tree plus CHANGELOG.md, so only the smoke test ran: clean on redthread.tv (72 cards, 72 list rows, 72 phone rows, no errors). IndexNow accepted the 4 new or changed addresses since 197479a (the explainer and Collections, in English and Portuguese). Status updated 2026-12-14 16:32 EST (-0500).

**Figma gate**
- Andre published DS · 2026-12-14 · Explainer hover states and spacing (Changelog row `887:1034`). Rounded poster, Explainer tile and Explainer contents row read Current, and so do all 68 components on the four component pages that hold them.
- App Screens took the release (row `607:47104`). Earlier releases for this ticket: Multiverse explainer, Explainer posters keep their shape, Rounded posters get an edge, and Character portraits and the Explainer promo, all published.
- No variable or style changed. The seven editorial type roles live in code only (docs/design-tokens.md).

- **The Multiverse, explained** ([8097e29](https://github.com/AndreFelipeRibeiro/red-thread/commit/8097e29)):
  - The first explainer, at `/guides/multiverse-explained` (`/pt/guias/multiverso-explicado`). It has the Earth index, five chapters and the Era spine, which runs vertically on phones.
  - Earth entries show glimpses and key characters with portraits. Tapping a character opens the Character panel.
  - Chapter 4 shows the 12 Marvel films outside the MCU with their TMDB posters, which aren't links.
  - Posters that open something lift on hover.
- **Guides page** ([8097e29](https://github.com/AndreFelipeRibeiro/red-thread/commit/8097e29)): a visible title, the Guide promo, one Collections row with a centered "See all", then Explainers (two a row on phones). The Collections page is at `/guides/collections` (`/pt/guias/colecoes`). The Explainer promo is built but off until a few weeks after Doomsday.
- **Addresses and Back** ([8097e29](https://github.com/AndreFelipeRibeiro/red-thread/commit/8097e29)): pages within Guides keep `/guides/<id>`, work with Back and Forward, and set the tab title. Home clears them.
- **Findable** ([8097e29](https://github.com/AndreFelipeRibeiro/red-thread/commit/8097e29)): the explainer and Collections have their own built pages in English and Portuguese, with title, description, canonical, hreflang, text and JSON-LD. They are in the sitemap, and llms.txt has an Explainers section.
- **Type** ([8097e29](https://github.com/AndreFelipeRibeiro/red-thread/commit/8097e29)): seven editorial roles. Instrument Serif is now self-hosted (`@fontsource/instrument-serif` 5.3.1, pinned), replacing the Georgia stand-in on the explainers and the poster initials.
- **QA** ([8097e29](https://github.com/AndreFelipeRibeiro/red-thread/commit/8097e29)): new check `test-explainer`. `test-gpage`, `test-guides`, `test-guidedone`, `test-previews` and `test-typescale` are updated for the new Guides page.
- Verified:
  - Typecheck green.
  - Full regression on the committed tree (`1a5ec26`, a frozen copy): 115 of 119 runs clean at JOBS=8 under a load average of about 24. The four that failed all hit the 300s cap (test-promo, test-threads, test-phonelanes, test-phonetimebar).
  - Rerun on the same copy: test-phonelanes (268s) and test-phonetimebar (273s) clean at JOBS=2. Run alone without the cap: test-promo (281s) and test-threads (307s) clean.
  - Staging after the deploy, in the in-app browser (the Vercel checkpoint blocks the headless smoke test): 72 cards, the explainer, Portuguese Collections, the display font loaded, no console errors.
- Open:
  - test-threads now runs past the 300s cap under load (Notion "Faster regression").
  - Andre to read the Portuguese copy.
  - Retiring the old Guides frames (17:2384, 17:2624) in App Screens is Andre's call.
- Not checked: real iPhone Safari.

## V6 Batch 14 — Search finds Earths, eras, turning points, Nexus events and Sagas

Recorded: 2026-12-14 13:55 EST (-0500). Pushed to `version/6.0` (V6 staging) at 13:43 on 2026-12-14, in one commit with Batch 13, [f516364](https://github.com/AndreFelipeRibeiro/red-thread/commit/f516364), with Andre's approval in chat ("push the to other batches approved in Notion (13 and 14)"; the ticket is Ship approved). One commit for both because the two batches share hunks in `app.tsx`, `spatial-chrome.tsx`, `page-text.ts` and both locales, and the regression had to test the exact tree pushed. Batch 15 (Video Snippets and the filters audit) was split out of the same files and stays uncommitted. Figma gate: no component changes in this batch. Full regression: see Batch 13. Merged to `main` (production) at 14:02 on 2026-12-14 as [9da4750](https://github.com/AndreFelipeRibeiro/red-thread/commit/9da4750), with Andre's approval in chat ("Merge to main"); `version/6.0` fast-forwarded to it. The merged tree is the tested tree plus CHANGELOG.md and two docs, so only the smoke test ran: clean on redthread.tv (72 cards, 72 list rows, 72 phone rows, no errors). IndexNow: 146 new or changed addresses since d739597, accepted (200). Status updated 2026-12-14 14:06 EST (-0500).

- **Search** ([f516364](https://github.com/AndreFelipeRibeiro/red-thread/commit/f516364)):
  - Suggestions now include Earths, Story eras, turning points, Nexus events and Sagas, each under its own heading.
  - Every pick opens the Multiverse in Story order with nothing selected. An Earth with a lane frames that lane. Earth-838 and Earth-1127 have no lane, so the camera stays where it is until the explainer ships. An era or Saga goes to its first title, a turning point to its boundary with its card open on desktop, and a Nexus event to its title.
  - The box clears after these picks. Titles, guides and people keep the text.
  - Text that matches no title but matches a suggestion ("earth", "blip") leaves the canvas alone, and Enter picks the top suggestion. Text that matches nothing reads "Nothing matches “…”".
  - On phones, results are cards with an X.
  - Earth-1127 gets its sentence in the title pages' text.
- **QA** ([f516364](https://github.com/AndreFelipeRibeiro/red-thread/commit/f516364)): test-suggest covers the new groups and landings. test-previews checks the Earth-1127 text.
- Open: Andre to check the Portuguese wording ("Nada encontrado para “…”" and the Earth-1127 line).
- Not checked: real iPhone Safari.

## V6 Batch 13 — The motion pass, Story eras in the page text, and Figma brought level with code

Recorded: 2026-12-14 13:55 EST (-0500). Pushed to `version/6.0` (V6 staging) at 13:43 on 2026-12-14, in one commit with Batch 14, [f516364](https://github.com/AndreFelipeRibeiro/red-thread/commit/f516364) (committed 13:43), with Andre's approval in chat ("push the to other batches approved in Notion (13 and 14)"; all seven tickets Ship approved).

**Figma gate**
- All 165 Design System components read Current (`getPublishStatusAsync`, every component page).
- The releases DS · 2026-12-13 · Older components match the app, Guide destination Stacked retired, and Turning point Nexus are published, and App Screens took them.
- The motion tokens are documentation only. Figma has no motion variables (all 201 checked), and the Design System's Motion page (`872:712`) now shows the shipped 1750ms hold.
- The approved board "✅ Motion pass · approved" (`902:630`) has a 13-line Changed in build card (`903:630`). The page is now "✅ 26 · Motion pass".

**Tests**
- Full regression on the frozen tree 5cccded (the pushed tree), 13m 32s, JOBS=8: 115 of 119 check runs clean.
- Four failed under load (load average near 20):
  - test-promo, test-phonelanes and test-phonetimebar hit the 300s cap;
  - test-lens's flight-out timing missed once.
- Rerun on the same tree at JOBS=2, all four were clean (201s, 233s, 237s, 18s).
- The scripted smoke test was stopped by Vercel's bot checkpoint on the staging address. In the app's browser, staging loaded the new build: 72 cards, `--hold-intro` 1.75s, the new search hooks present, no console errors.

Merged to `main` (production) at 14:02 on 2026-12-14 as [9da4750](https://github.com/AndreFelipeRibeiro/red-thread/commit/9da4750), with Andre's approval in chat ("Merge to main"); `version/6.0` fast-forwarded to it. The merged tree is the tested tree plus CHANGELOG.md and two docs, so only the smoke test ran: clean on redthread.tv (72 cards, 72 list rows, 72 phone rows, no errors). IndexNow: 146 new or changed addresses since d739597, accepted (200). Status updated 2026-12-14 14:06 EST (-0500).

- **Motion pass** ([f516364](https://github.com/AndreFelipeRibeiro/red-thread/commit/f516364)):
  - One motion language: seven durations, four curves, a stagger step and the intro hold, in `src/index.css` and `window.MCU_MOTION`.
  - Toasts, dialogs, sheets and the details drawer leave as well as arrive.
  - On desktop Connections, the landing builds the bird's-eye once the posters on screen have loaded, holds it 1.75s, then glides in. The era lines draw and Up next slides in with its red ring after the glide.
  - Section switches fade each layer to its own opacity.
  - Posters fade in once per visit.
  - The Titles list glides beside the opening drawer.
  - Reduce motion (Settings, or the system setting under Auto) cuts all of it, from boot.
- **Story eras in the page text** ([f516364](https://github.com/AndreFelipeRibeiro/red-thread/commit/f516364)): each title page's text names its era, and the Titles index groups by era, in English and Portuguese. The eras move into `src/data/eras-data.ts`, shared by the canvas, the list and the page text.
- **Era labels** ([f516364](https://github.com/AndreFelipeRibeiro/red-thread/commit/f516364)): era names and turning-point pills no longer overlap at the bird's-eye zoom.
- **Spatial card Story year, the 24 older differences, Figma ⇄ code after Batch 12** ([f516364](https://github.com/AndreFelipeRibeiro/red-thread/commit/f516364), records only): the components and screens check entries (`tools/figma/components.json`, `components-check.mjs`, `screens.json`), the library map and the Design System changelog. The Figma side shipped as the releases above.
- **Artboard outlines**: Figma only. Every light artboard in Explorations (840) and App Screens (59) has the standard 1px `border` outline, apart from a short list of boards whose stroke means something.
- **QA** ([f516364](https://github.com/AndreFelipeRibeiro/red-thread/commit/f516364)): new test-motion. test-eras, test-previews, test-camera and test-realities are updated.
- **Records** ([f516364](https://github.com/AndreFelipeRibeiro/red-thread/commit/f516364)): design-tokens "Motion", STANDARDS (motion and reduce-motion), the Design System changelog, the library map and the glossary.
- Not checked: real iPhone Safari, and the intro on a slow connection.

## V6 Batch 12 — Story eras, Nexus events, and a cast click that opens the same view everywhere

Recorded: 2026-12-13 14:49 EST (-0500). Pushed to `version/6.0` (V6 staging) at 14:47 on 2026-12-13, as [00bbef4](https://github.com/AndreFelipeRibeiro/red-thread/commit/00bbef4) (committed 14:33), with Andre's approval in chat ("Yes, push it"; all three tickets Ship approved). Figma gate: the releases "DS · 2026-12-12 · Story eras", "DS · 2026-12-12 · Story eras heights" and "DS · 2026-12-12 · Nexus events" are published and read Current, and App Screens took them (Changelog rows "Screens · 2026-12-12 · Story eras", "Screens · 2026-12-13 · Nexus events" and the phone Character trail pair). The approved boards ✅ 21 · Story eras and ✅ 25 · Nexus events have Changed in build cards (eight lines and six lines). The Nexus board was consolidated during the gate. Tokens: no change in this batch (`src/index.css` and `docs/design-tokens.md` untouched). The check reports two code tokens missing in Figma (`--thread-merged`, `--thread-merged-rest`) and the six phase colors missing from design-tokens.md, all from before this batch. Full regression on the frozen tree 1e4673c (the pushed tree): 118 of 118 check runs clean in 10m 56s (JOBS=8). test-phonetimebar (261s) and test-phonelanes (260s) are near the 300s cap. Smoke test on the deploy clean (72 cards, 72 list rows, 72 phone rows, no errors). Merged to `main` (production) at 14:50 on 2026-12-13 as [d739597](https://github.com/AndreFelipeRibeiro/red-thread/commit/d739597), with Andre's approval in chat ("When pushed, merge it to main"); `version/6.0` fast-forwarded to it. The merged tree is the tested tree plus CHANGELOG.md, so only the smoke test ran: clean on redthread.tv (72 cards, 72 list rows, 72 phone rows, no errors). IndexNow: 18 new or changed addresses since ebcae9e, accepted (200). Status updated 2026-12-13 14:54 EST (-0500).

- **Story eras** ([00bbef4](https://github.com/AndreFelipeRibeiro/red-thread/commit/00bbef4)):
  - Story order lists show era headers (First heroes, Assembled, Divided, The Blip, After Endgame, The Multiverse, After Secret Wars) with their years, in place of the year bands.
  - Release order has Saga rows over the Phases (The Infinity Saga, The Multiverse Saga, After Secret Wars over Phase 7). On the canvas, the Saga leads its first Phase's band label in Release date.
  - The desktop Multiverse names each era over its span, and The Snap, The return and The multiverse opens sit on the boundaries with an (i) card.
  - Both time bars mark the era boundaries, name the eras that fit, and read "years · era".
  - Up next leads with the era in Story order.
  - Filters' When has a Phase menu grouped by Saga and an Era menu. Links keep working (`phase=3,e3`).
  - Phase 7 is numbered everywhere.
- **Nexus events** ([00bbef4](https://github.com/AndreFelipeRibeiro/red-thread/commit/00bbef4)):
  - Where Endgame's and Loki season 1's bridges branch, a node opens one card: the Nexus event, its sentence, where it leads, and Click to follow. While it's open, the other lines fade.
  - A card with a line arriving and one leaving on the same edge splits them into thirds.
  - Phones show a short stub with a node; a tap opens the card, with Tap to follow.
  - A 16px seal sits on the posters of Titles rows, guide steps, docks and the Character card.
  - Details gets a "Nexus event" row with "Leads to {title} ›", and What If…? gets its lane note.
  - The title pages' text carries the same sentence, in English and Portuguese.
  - Lane names sit on a clearing of the canvas's color, so lines no longer cross the text.
- **A character from the cast opens the same view everywhere** ([00bbef4](https://github.com/AndreFelipeRibeiro/red-thread/commit/00bbef4)): on desktop, a cast click in Titles pins them as it does in Connections. On phones the trail's button reads "Follow {name}'s steps" / "Seguir os passos de {name}", with no icon, and long names wrap.
- **QA** ([00bbef4](https://github.com/AndreFelipeRibeiro/red-thread/commit/00bbef4)): new test-eras and test-nexus. test-explore, test-dlist, test-charsheet, test-urlstate, test-realities, test-phonelanes and others are updated for the new menus, labels and cast click.
- **Records** ([00bbef4](https://github.com/AndreFelipeRibeiro/red-thread/commit/00bbef4)): the Design System changelog, the library map and the glossary (era names, Nexus event, Follow {name}'s steps, Tap to follow).
- Not checked: real iPhone Safari; large text on the time bars; the Up next and guide dock seals by eye.

## V6 Batch 11 — Doomsday lines and time bars in End to start, a smoother pin zoom, the phone crash zoomed far out, guide Sort off, toasts, and pickers above their sheets

Recorded: 2026-12-08 14:23 EST (-0500). Pushed to `version/6.0` (V6 staging) at 13:40 on 2026-12-08, as [dc8a302](https://github.com/AndreFelipeRibeiro/red-thread/commit/dc8a302) (app and checks) and [5bf2d8c](https://github.com/AndreFelipeRibeiro/red-thread/commit/5bf2d8c) (rules, the before/after helper, library records), with Andre's approval in chat ("Push Batch 11, staging and merge it to main"). Figma gate: Toast (`676:739`), Character panel, Time bar, Time bar · Phone, Stretch, Lane label, Visit mark and Count pill read Current (`getPublishStatusAsync`). The gate first held the push on two items: the Toast phone variants' photo slot (an oval in Figma) and the phone Doomsday bends in App Screens. Both were fixed, and Andre published the Toast set. No App Screens phone frame reaches Doomsday, so the bends need no new frame. Earth-828's track now shows in the 14 phone Lanes and toast frames, and the App Screens structure check passes, 115 of 115. Full regression on the frozen tree 18e9712 (the pushed tree): 116 of 116 check runs clean in 10m 7s (JOBS=8). Smoke test on the deploy clean (72 cards, 72 list rows, 72 phone rows). Merged to `main` (production) at 14:24 on 2026-12-08 as [ebcae9e](https://github.com/AndreFelipeRibeiro/red-thread/commit/ebcae9e), with Andre's approval in chat ("Push Batch 11, staging and merge it to main"); `version/6.0` fast-forwarded to it. The merged tree is the tested tree plus CHANGELOG.md, so only the smoke test ran: clean on redthread.tv (72 cards, 72 list rows, 72 phone rows, no errors). IndexNow: nothing changed since d4a28e2, nothing sent. Status updated 2026-12-08 14:30 EST (-0500).

- **The Multiverse in End to start** ([dc8a302](https://github.com/AndreFelipeRibeiro/red-thread/commit/dc8a302)): lines into Doomsday bend the right way, lanes and lines draw in instead of popping, and centered notes ("the realities meet") stay centered zoomed out.
- **Time bars in End to start** ([dc8a302](https://github.com/AndreFelipeRibeiro/red-thread/commit/dc8a302)): on desktop the year no longer covers Doomsday's name and isn't blank where the canvas opens, and the year and Doomsday labels share one baseline. On phones Doomsday's name is on the right side, "Before 2008" isn't cut off, and the year shows.
- **Pinning a character** ([dc8a302](https://github.com/AndreFelipeRibeiro/red-thread/commit/dc8a302)): the camera lands showing four or five of their titles. Zooms ease in and out over 700 ms, the reality names hide until the camera lands, and both time bars glide on the same curve.
- **Phones, the Multiverse zoomed far out no longer crashes** ([dc8a302](https://github.com/AndreFelipeRibeiro/red-thread/commit/dc8a302)): under 30% zoom on a touch device, the camera moves frame by frame and nothing in the canvas animates through a GPU layer. Chromium's peak went from 132 Mpx to 0.7 Mpx.
- **Phones, Earth-828 and Earth-10005 bend into Doomsday**, as on desktop ([dc8a302](https://github.com/AndreFelipeRibeiro/red-thread/commit/dc8a302)).
- **Phones, an open guide's stops fill from the left edge**, as on desktop ([dc8a302](https://github.com/AndreFelipeRibeiro/red-thread/commit/dc8a302)).
- **Phones, the Country list in Settings and a reality's info in Filters open above their sheets** ([dc8a302](https://github.com/AndreFelipeRibeiro/red-thread/commit/dc8a302)). Before, both opened behind the sheet; production had the Country one too.
- **Guides: Sort and the order arrow are disabled while a guide is open** and keep their setting for when you leave ([dc8a302](https://github.com/AndreFelipeRibeiro/red-thread/commit/dc8a302)).
- **Toasts** ([dc8a302](https://github.com/AndreFelipeRibeiro/red-thread/commit/dc8a302)): the X stays beside a long name on phones, the photo sits in a square slot, and every toast has the less rounded corner.
- **QA** ([dc8a302](https://github.com/AndreFelipeRibeiro/red-thread/commit/dc8a302)): new test-guidesort. test-phonelanes counts GPU layers far out and waits for the settled view in its tap-zoom step instead of fixed times; that step had failed under load in Batch 10. test-flyin, test-timebarsettle, test-realities, test-guidemode and test-settings cover the rest.
- **Rules and library** ([5bf2d8c](https://github.com/AndreFelipeRibeiro/red-thread/commit/5bf2d8c)):
  - Tickets whose change shows in the app carry a before and after with a caption under each, made by `node qa/before-after.js`.
  - A ticket's page icon says its Type.
  - The library map lists all 58 App Screens frames, and the Design System changelog records Toast corners, the Toast photo slot and the Character panel.
- Not checked: the crash on a real iPhone (there's no iOS Simulator here; Andre is trying it on staging), and real iPhone Safari generally.

## V6 Batch 10 — Phone lanes spread apart, tap-to-zoom, the drag-only held bar, two-line stepper titles, and title+guide links without greyed stops

Recorded: 2026-12-08 00:02 EST (-0500). Pushed to `version/6.0` (V6 staging) at 00:00 on 2026-12-08, as [a39f97b](https://github.com/AndreFelipeRibeiro/red-thread/commit/a39f97b), with Andre's approval in chat ("Alright these 2 are approved now. Batch 10 can be shipped"; all nine tickets Ship approved). Figma gate: the two releases, "DS · 2026-12-07 · Dock titles" and "DS · 2026-12-07 · Phone time bar and lanes", read Current (`getPublishStatusAsync`: Dock card, Guide dock, Character card, Up next, Time bar · Phone, Stretch, Lane label, Visit mark, Count pill). App Screens took them. Character card and Dock card needed a description-only republish before App Screens applied the update: twice, "Update all" reported success and left the old copies. All 12 Character card and Dock card instances were then checked. Full regression on the frozen tree 0aca2aa (the pushed tree differs only in `docs/design-system-changelog.md`): 108 of 109 check runs clean in 9m 28s (JOBS=8). test-phonelanes' tap-zoom step with Reduce motion (pt-BR, 390 wide) read the camera before it settled under load, and passed alone on the same tree. Smoke test on the deploy clean (72 cards, 72 list rows, 72 phone rows). Merged to `main` (production) at 00:11 on 2026-12-08 as [d4a28e2](https://github.com/AndreFelipeRibeiro/red-thread/commit/d4a28e2), with Batches 7–10 together and Andre's approval in chat ("Merge to main"); `version/6.0` fast-forwarded to it. `qa/smoke.js` clean on redthread.tv (72 cards, 72 list rows, 72 phone rows, no errors). IndexNow: 204 new or changed addresses since d0221ff, accepted (200). Status updated 2026-12-08 00:14 EST (-0500).

- **A title-plus-guide link lands as a guide step** on desktop ([a39f97b](https://github.com/AndreFelipeRibeiro/red-thread/commit/a39f97b)): `/titles/loki-s1?guide=before-doomsday` opens at Stop 3 of 12 with Loki's panel and nothing selected, so none of the guide's stops are greyed out (English and Portuguese). test-guidesearch covers the fresh load.
- **Phone lanes spread apart when zoomed out** ([a39f97b](https://github.com/AndreFelipeRibeiro/red-thread/commit/a39f97b)): below the reading zoom, each lane name stays about 35 pt under the cards above and 10 over its own (25 and 10 with the time bar held), and the camera keeps the middle of the screen.
- **A visit mark fades while a lane's name covers it** on phones ([a39f97b](https://github.com/AndreFelipeRibeiro/red-thread/commit/a39f97b)). With the spread, that overlap no longer happens at rest.
- **Tapping a card while zoomed out eases the canvas in** toward it as the sheet opens on phones, part way, not a close-up. With Reduce motion it jumps ([a39f97b](https://github.com/AndreFelipeRibeiro/red-thread/commit/a39f97b)).
- **The held phone time bar expands only on the full timeline** ([a39f97b](https://github.com/AndreFelipeRibeiro/red-thread/commit/a39f97b)): with a character pinned or a guide open it only drags.
- **The left edge's scroll-back starts at the lane names' edge** on the held bar ([a39f97b](https://github.com/AndreFelipeRibeiro/red-thread/commit/a39f97b)), so a finger can rest over the names without scrolling.
- **The phone count pill's padding is even** after the chevron ([a39f97b](https://github.com/AndreFelipeRibeiro/red-thread/commit/a39f97b)).
- **Stepper titles take two lines** ([a39f97b](https://github.com/AndreFelipeRibeiro/red-thread/commit/a39f97b)): the condensed character card keeps its kicker over a two-line title, with ‹ › under the close icon and no number between them. The full dock cards wrap their titles. The desktop character card, guide dock and Up next draw the 16 px close icon.
- **QA** ([a39f97b](https://github.com/AndreFelipeRibeiro/red-thread/commit/a39f97b)): test-dockcard covers long titles in English and Portuguese. test-phonelanes covers the lane spread, the visit mark and tap-to-zoom. The pinned and desktop blocks moved from test-phonetimebar to test-timebarsettle, so test-phonetimebar stays under its 300 s cap.
- **Design System changelog** ([a39f97b](https://github.com/AndreFelipeRibeiro/red-thread/commit/a39f97b)): both releases are recorded.

## V6 Batch 9 — Character lens, search inside a guide, phones open in the Multiverse, and the held time bar

Recorded: 2026-12-07 19:47 EST (-0500). Pushed to `version/6.0` (V6 staging) at 19:44 on 2026-12-07, up to [dea0917](https://github.com/AndreFelipeRibeiro/red-thread/commit/dea0917), with Andre's approval in chat ("Push Batch 9 when everything's green"; seven tickets were already Ship approved). Figma gate: all 140 Design System components and 199 variables read Current (`getPublishStatusAsync`). This batch's releases (Character lens, Tour card, count pill, button strokes, Search inside a guide's Toast, the parents that carry the 72-title Poster) are published, and App Screens took them. The approved boards ✅ 14 · Findability 18 and ✅ 22 · Character lens have Changed in build cards for the panel slide and rows from the left. Full regression on the frozen tree 30610b1 (the pushed tree): 117 of 118 check runs clean in 14m 21s (JOBS=8). test-phonereal's double-tap zoom step failed under load and passed alone on the same tree. A first run on tree 6622489 caught a real bug: a link with both a guide and a title hung on reload (test-skip, test-partof). It was fixed in app.tsx before this run. Smoke test on the deploy clean (72 cards, 72 list rows, 72 phone rows). Merged to `main` (production) at 00:11 on 2026-12-08 as [d4a28e2](https://github.com/AndreFelipeRibeiro/red-thread/commit/d4a28e2), with Batches 7–10 together and Andre's approval in chat ("Merge to main"); `version/6.0` fast-forwarded to it. `qa/smoke.js` clean on redthread.tv (72 cards, 72 list rows, 72 phone rows, no errors). IndexNow: 204 new or changed addresses since d0221ff, accepted (200). Status updated 2026-12-08 00:14 EST (-0500).

- **Character lens on desktop (build)** ([dea0917](https://github.com/AndreFelipeRibeiro/red-thread/commit/dea0917), 19:44 on 2026-12-07): the panel opens with the pin, the dock card loses its ⋯ menu, and the Watchlist lens keeps the view's groups.
- **Search inside a guide or the ring** ([dea0917](https://github.com/AndreFelipeRibeiro/red-thread/commit/dea0917)):
  - Picking a result inside a guide, or around a selected title's ring, leaves for the full view. A toast says "Left Before Doomsday" (or "Left Thor's titles") with Back to the guide, which returns to the stop you were on.
  - Typing doesn't narrow or dim a guide, the ring or a pinned character. The count pill's search chip shows only when the search narrows.
  - Portuguese addresses carry the Portuguese guide slug, and a link with both a title and a guide opens again.
- **Search keeps the typed text** ([dea0917](https://github.com/AndreFelipeRibeiro/red-thread/commit/dea0917)): picking a title, guide or character from the suggestions no longer clears the box.
- **Details panel slides out and back in** when its subject changes (120 ms out, 200 ms in; a fade only with Reduce motion). Stepping through a guide still swaps at once ([dea0917](https://github.com/AndreFelipeRibeiro/red-thread/commit/dea0917)).
- **Guide and character rows fill from the left** on desktop: stop 1 sits at the 48 px margin, and the current card stays centered but never past the row's ends ([dea0917](https://github.com/AndreFelipeRibeiro/red-thread/commit/dea0917)).
- **Phones open Connections in The Multiverse**, not Release order, for a new visitor. A returning visitor keeps their saved view ([dea0917](https://github.com/AndreFelipeRibeiro/red-thread/commit/dea0917)).
- **No Up next card on phone Titles either** ([dea0917](https://github.com/AndreFelipeRibeiro/red-thread/commit/dea0917)).
- **The phone time bar** ([dea0917](https://github.com/AndreFelipeRibeiro/red-thread/commit/dea0917)):
  - A shorter held bar, so the canvas keeps its lanes, with room for a lane row at 375 × 667.
  - While it's held, the chrome steps aside: the count pill fades, the nav row folds and the bar grows over the tab bar.
  - Let go over an empty stretch and the window settles on the nearest titles. A drop across two lanes follows the lane that has a title in view.
- **Tour card**: object corners and the × on the grid ([dea0917](https://github.com/AndreFelipeRibeiro/red-thread/commit/dea0917)).
- **QA** ([dea0917](https://github.com/AndreFelipeRibeiro/red-thread/commit/dea0917)): new checks test-charlens, test-guidesearch and test-timebarsettle. test-guides expects the typed search to stay, test-dlist closes whichever panel the lens opens, and the phone checks expect The Multiverse and no Up next.
- **Docs and rules** ([c516c52](https://github.com/AndreFelipeRibeiro/red-thread/commit/c516c52), [161de70](https://github.com/AndreFelipeRibeiro/red-thread/commit/161de70)):
  - One session per feature, from exploration through library, App Screens and build.
  - 🗃️ marks a parked Explorations page.
  - Agents tried publishing the Design System on 2026-12-07, and Andre ended it the same day, so he publishes. Check App Screens with "Show updates for all pages" on.
  - The Design System changelog records this batch's releases.
- Not checked: real iPhone Safari, the held time bar and the Multiverse landing on a real phone (Andre is trying them on staging), and the panel slide's smoothness by eye.

## V6 Batch 8 — No Up next on phone Connections, and a time bar that follows the finger

Recorded: 2026-12-07 12:34 EST (-0500). Pushed to `version/6.0` (V6 staging) at 12:28 on 2026-12-07, up to [fd6a212](https://github.com/AndreFelipeRibeiro/red-thread/commit/fd6a212), with Andre's approval in chat ("Yes, push it"). Figma gate: App Screens hides the Up next dock card in the phone Lanes frames (`368:9294`, `370:12907` and the six Lanes sheet frames); no Design System change, so nothing to publish. Explorations ✅ 19's Changed in build card has lines 14 and 15. Full regression on the frozen tree e9efaf0 (HEAD c3421a0 plus this batch's eight files, without another session's uncommitted work; it is the pushed tree): 104 of 106 check runs clean in 14m 37s (JOBS=6). test-firstvisit (a tour step's cutout timing) failed under load and passed alone on the same tree; test-threads hit its 300 s cap under load and passed when run alone. A first run on tree b9d4665 failed in test-progress, test-nextup and test-phonetimebar (pt-BR at 375 × 667); those were fixed before this run. Smoke test on the deploy clean (72 cards, 72 list rows, 72 phone rows). Merged to `main` (production) at 00:11 on 2026-12-08 as [d4a28e2](https://github.com/AndreFelipeRibeiro/red-thread/commit/d4a28e2), with Batches 7–10 together and Andre's approval in chat ("Merge to main"); `version/6.0` fast-forwarded to it. `qa/smoke.js` clean on redthread.tv (72 cards, 72 list rows, 72 phone rows, no errors). IndexNow: 204 new or changed addresses since d0221ff, accepted (200). Status updated 2026-12-08 00:14 EST (-0500).

- **Phone Connections: no Up next card, at every phone height** ([fd6a212](https://github.com/AndreFelipeRibeiro/red-thread/commit/fd6a212), 12:28 on 2026-12-07):
  - Up next on phones docks only on Titles. Connections never shows it, with or without the time bar. A pinned character's and a guide's dock card are unchanged; desktop is untouched.
  - Up next still rings its card on the canvas. With the card gone, phone Connections no longer shows the All titles meter; Titles keeps it.
  - A lane of one or two titles lands centered in the taller canvas.
- **The time bar follows the finger** ([fd6a212](https://github.com/AndreFelipeRibeiro/red-thread/commit/fd6a212)):
  - Small bar: live moves end any running glide, so nothing eases behind the finger. Up and down steps a lane every 7 pt after 6 (was 26 after 10). The nearest dot only lights while dragging and lands on release.
  - Held bar: vertical moves are measured from the bar's fixed bottom while it grows, so moving up no longer reads as down, and the window follows at once.
- **QA** ([fd6a212](https://github.com/AndreFelipeRibeiro/red-thread/commit/fd6a212)): test-phonetimebar measures the window against the finger on the small and held bars, at 390 × 844 and 375 × 667, in English and Portuguese. test-firstvisit, test-refocus, test-progress and test-nextup expect no Up next on phone Connections.
- **Rules** ([b37b9fb](https://github.com/AndreFelipeRibeiro/red-thread/commit/b37b9fb), [69c68cb](https://github.com/AndreFelipeRibeiro/red-thread/commit/69c68cb), [c3421a0](https://github.com/AndreFelipeRibeiro/red-thread/commit/c3421a0), 10:53 to 11:08 on 2026-12-07):
  - A built Design ticket closes in the push that ships its last build ticket, with its explorations archived first.
  - A shipped Explorations page keeps its number and ✅ in the list. Its earlier rounds go into its gray Iterations section, and the ARCHIVE divider holds only pages with no approved direction.
- Not checked: real iPhone Safari, and the time bar drag on a real phone (Andre is trying it on staging).

## V6 Batch 7 — Every official release, the Multiverse on phones, the guide page's facts and Earth-616

Recorded: 2026-12-07 10:43 EST (-0500). Pushed to `version/6.0` (V6 staging) at 10:41 on 2026-12-07, up to [23c0c92](https://github.com/AndreFelipeRibeiro/red-thread/commit/23c0c92), with Andre's approval in chat ("Yes, ship to staging"; the merges: "Commit Builds 1–5 now and merge both"; the Figma gate: "Figma first"). Figma gate: "DS · 2026-12-07 · Every official release", "Guide facts beside About" and "Count pill follows desktop" published by Andre ("Published"), with every changed asset reading Current. App Screens took them, along with the guide line, the pin rule and the 72-title counts (Changelog rows 400:16525, 405:2, 407:33219). Full regression on the frozen tree a48f99f6 (HEAD 0f1829e; the pushed tree differs only in docs and one `tools/figma/components.json` row): 104 of 106 check runs clean in 10m 32s (JOBS=8). test-undo (a card's release glide) and test-nudgeundo (no result) failed under load and passed when re-run alone on the same tree. `qa/smoke.js` clean on the version-60 preview (72 cards, 72 list rows, 72 phone rows, no errors). Merged to `main` (production) at 00:11 on 2026-12-08 as [d4a28e2](https://github.com/AndreFelipeRibeiro/red-thread/commit/d4a28e2), with Batches 7–10 together and Andre's approval in chat ("Merge to main"); `version/6.0` fast-forwarded to it. `qa/smoke.js` clean on redthread.tv (72 cards, 72 list rows, 72 phone rows, no errors). IndexNow: 204 new or changed addresses since d0221ff, accepted (200). Status updated 2026-12-08 00:14 EST (-0500).

- **Every official release** ([c63cfcc](https://github.com/AndreFelipeRibeiro/red-thread/commit/c63cfcc), [3c4a22d](https://github.com/AndreFelipeRibeiro/red-thread/commit/3c4a22d), [9f44039](https://github.com/AndreFelipeRibeiro/red-thread/commit/9f44039), merged as [9aeb56d](https://github.com/AndreFelipeRibeiro/red-thread/commit/9aeb56d), committed 22:00 on 2026-12-06 to 00:40 on 2026-12-07):
  - 64 → 72 titles. New: Werewolf by Night, The Guardians of the Galaxy Holiday Special, The Punisher: One Last Kill, I Am Groot (two seasons), and X-Men, Ghost Rider and Black Panther 3.
  - A new Special type, and an After Secret Wars band (Filters: "After" / "Depois"). Month-only releases sort in their month, with no countdown.
  - The three Marvel Zombies specials are held back until their posters are out.
  - New `catalog-change` skill: every title added or revised is checked against the whole site.
- **Multiverse (Mobile), builds 1–5** ([bb51b69](https://github.com/AndreFelipeRibeiro/red-thread/commit/bb51b69), [5a4afc9](https://github.com/AndreFelipeRibeiro/red-thread/commit/5a4afc9), [67e43cd](https://github.com/AndreFelipeRibeiro/red-thread/commit/67e43cd), [4c82907](https://github.com/AndreFelipeRibeiro/red-thread/commit/4c82907), [89b0d35](https://github.com/AndreFelipeRibeiro/red-thread/commit/89b0d35), 09:16 on 2026-12-07):
  - Build 1: the phone app bar without Mark seen; Mark what you've seen moves to Account.
  - Builds 2 and 3: Share in the Character and Guide sheets, and one dock card for Up next, a pinned character and a guide.
  - Build 4: the lanes on phone Connections, in Story order.
  - Build 5: the phone time bar (drag, hold to stretch, snap to a dot on any lane).
  - The pin rule: a pinned character on the lanes keeps only their titles, empty lanes fold, and a pin never dims.
  - Short phones: Up next stands down while the time bar shows, the pinned card is one row and the bar is shorter.
  - The count pill follows desktop.
- **Guide page facts and Doomsday's dates** ([e18d40f](https://github.com/AndreFelipeRibeiro/red-thread/commit/e18d40f), [42d3b62](https://github.com/AndreFelipeRibeiro/red-thread/commit/42d3b62), merged as [6453dcc](https://github.com/AndreFelipeRibeiro/red-thread/commit/6453dcc), 21:26 on 2026-12-06):
  - On desktop, Stops, Time, For and Updated sit in a column beside About this guide, one per line.
  - The Doomsday guide reads "Now in theaters" from release day. From January 15, 2027 it reads "The road to Avengers: Doomsday", a story guide. It switches by date, with no deploy.
- **Earth-616** ([63fca1f](https://github.com/AndreFelipeRibeiro/red-thread/commit/63fca1f), 17:59 on 2026-12-06): the main timeline's secondary line names its Earth number.
- **QA** ([0f1829e](https://github.com/AndreFelipeRibeiro/red-thread/commit/0f1829e)): new checks test-dockcard, test-phonelanes, test-phonetimebar and test-guidephase. The phone lanes check reads the Sacred Timeline's count from the page.
- **Docs and process** ([326efd1](https://github.com/AndreFelipeRibeiro/red-thread/commit/326efd1), [db58c01](https://github.com/AndreFelipeRibeiro/red-thread/commit/db58c01), [c0606c8](https://github.com/AndreFelipeRibeiro/red-thread/commit/c0606c8), [22fd5c4](https://github.com/AndreFelipeRibeiro/red-thread/commit/22fd5c4), [2bd63eb](https://github.com/AndreFelipeRibeiro/red-thread/commit/2bd63eb), [fe1729a](https://github.com/AndreFelipeRibeiro/red-thread/commit/fe1729a), [c67e7d2](https://github.com/AndreFelipeRibeiro/red-thread/commit/c67e7d2), [477b752](https://github.com/AndreFelipeRibeiro/red-thread/commit/477b752), [94df3a7](https://github.com/AndreFelipeRibeiro/red-thread/commit/94df3a7), [23c0c92](https://github.com/AndreFelipeRibeiro/red-thread/commit/23c0c92)):
  - Explorations pages are marked 🚧 or ✅, and ✅ appears only on the approved board and the page name.
  - The approved board is complete for Build. Everything else on the page goes into a gray Iterations section below it.
  - A new rule 6, "Changed in build": the board stays the record of what Andre approved. Beside it go a numbered card, tags on outdated frames, a Read me line and a few visuals "from the library". The ship-batch Figma gate checks for them.
  - The design-system changelog and the library doc record the batch's releases.
- Not checked: real iPhone Safari, and the phone gestures on a real phone.

## V6 Batch 6 — Faster regression: 8 at a time, longest first, build reuse and condition waits

Recorded: 2026-12-06 16:32 EST (-0500). Committed to `version/6.0` as [f6abc54](https://github.com/AndreFelipeRibeiro/red-thread/commit/f6abc54) (03:51 on 2026-12-06, the QA runner and checks) and [0752be9](https://github.com/AndreFelipeRibeiro/red-thread/commit/0752be9) (12:36, the docs), pushed to `version/6.0` (V6 staging) at 16:29 on 2026-12-06, with Andre's approval in chat ("Update the docs and ship Batch 6"; the run: "Run it now"). Figma gate: no visual change. Four full regressions earlier in the day (12:36–13:38, tree 53e3a490, load average 19–33) were not clean: test-phonereal, test-threads, test-segpill, test-overflow, test-promo, test-share, test-pickperson, test-labels and test-realities failed under load, several at the 300s cap, and each passed when re-run alone. Full regression on the pushed tree at 16:18 (load average 7–17): all 108 check runs clean in 9m 54s (JOBS=8; test-threads the slowest at 238s). `qa/smoke.js` clean on the version-60 preview (64 cards, 64 list rows, 64 phone rows, no errors). Merged to `main` (production) at 17:00 on 2026-12-06 as [d0221ff](https://github.com/AndreFelipeRibeiro/red-thread/commit/d0221ff), with Andre's approval in chat ("Yes, merge it"); `version/6.0` fast-forwarded to it. `qa/smoke.js` clean on redthread.tv (64 cards, 64 list rows, 64 phone rows, no errors). IndexNow: nothing changed, nothing sent. Status updated 2026-12-06 17:03 EST (-0500).

- QA runner (`qa/run.js`): 8 checks at a time by default (JOBS=6 on a busy machine), the longest first from the local, gitignored `qa/timings.json`, and only test-camera and test-inertia run alone at the end (test-anim and test-widetouch join the pool).
- Build reuse: the runner fingerprints the app source (tracked and untracked files, `.env*`, `VITE_`/`NODE_ENV`; `qa/` left out) and skips the build when `dist/` matches; `QA_REBUILD=1` builds anyway. `qa/regress-frozen.sh` records the tree, copies it, passes the fingerprint and runs.
- Condition waits: `qa/ready.js` gains `settled()`; test-promo, test-ringcenter, test-labels, test-threads, test-undo, test-progress, test-pickperson and test-cel wait for the motion or file they need instead of fixed sleeps, and no check is less strict. Measured on a quiet machine: 19m 30s before (JOBS=3), 8m 35s after.
- Docs: AGENTS.md and the ship-batch skill describe the new run (108 check runs, about 9 minutes); README, STANDARDS and HANDOFF list every past version's Vercel address (V1a, V1b, V2 added).
- Limits: under heavy daytime load the long sweeps can reach the 300s cap; test-threads is the one to watch (Notion "Faster regression").

## V6 Batch 5 — Version 6 in Settings, About and What's new

Recorded: 2026-12-04 09:08 EST (-0500). Committed and pushed to `version/6.0` (V6 staging) at 09:01 on 2026-12-04 as [555f2c4](https://github.com/AndreFelipeRibeiro/red-thread/commit/555f2c4), with Andre's approval in chat ("Approve and merge"; the five lines: "Lines approved"). Figma gate: no component changes. Full regression on the pushed tree (frozen copy, tree 9dfe8617): all 108 check runs clean in 18m 56s. `qa/smoke.js` clean on the version-60 preview (64 cards, 64 list rows, 64 phone rows, no errors). Merged to `main` (production) at 09:03 on 2026-12-04 as [878fdb0](https://github.com/AndreFelipeRibeiro/red-thread/commit/878fdb0), with the same approval; `version/6.0` fast-forwarded to it. `qa/smoke.js` clean on redthread.tv (64 cards, 64 list rows, 64 phone rows, no errors), and production's bundle carries 6.0.0 and the Version 6 lines. IndexNow: nothing changed, nothing sent.

- Settings' footer reads Version 6.0.0 (`package.json` and `package-lock.json`, the package's own lines only).
- What's new: a Version 6 release on top (December 2026, Current), five lines in English and Portuguese: the realities lanes and color meaning reality, the reality on every title, time in the story and dashed lines across realities, Filters' When, Where and What, and the guides' and titles' new page text. About's row reads "Version 6 · December 2026".
- QA: `qa/test-whatsnew.js` reads `package.json` and checks Settings, About's row and the top release name the same major version; `qa/checks.json` runs it when `package.json` changes.
- Process: the `ship-batch` skill gains "A new version reaching production" (Andre: every major release updates the version everywhere), and the README says production runs V6. Not checked: real iPhone Safari.

## V6 Batch 4 — Panels: portraits, row spacing, character links and Where it leads joined

Recorded: 2026-12-03 21:52 EST (-0500). Committed and pushed to `version/6.0` (V6 staging) at 21:46 on 2026-12-03 as [236444f](https://github.com/AndreFelipeRibeiro/red-thread/commit/236444f), with Andre's ship approval on all four tickets (Ship approved in Notion). Figma gate: "DS · 2026-12-03 · After the split", "Panel rows" and "Where it leads joined" published by Andre ("Published all three"). Full regression on the tested tree (frozen copy, tree 24f4f106; the pushed tree differs only in those three "Published" lines of `docs/design-system-changelog.md`): all 108 check runs clean. `qa/smoke.js` clean on the version-60 preview (64 cards, 64 list rows, 64 phone rows, no errors). Merged to `main` (production) at 21:49 on 2026-12-03 as [2fc4f34](https://github.com/AndreFelipeRibeiro/red-thread/commit/2fc4f34), with Andre's approval in chat ("Whenever these tests pass, go ahead and merge Batch 4 onto main"); `version/6.0` fast-forwarded to it. `qa/smoke.js` clean on redthread.tv (64 cards, 64 list rows, 64 phone rows, no errors). IndexNow: nothing changed, nothing sent (the page text is unchanged). Status updated 2026-12-03 21:55 EST (-0500).

- Character panel and sheet: the portrait fills and crops to its circle instead of stretching.
- Phones: a fresh load of `/characters/{id}` or `/pt/personagens/{slug}` opens the Character sheet unfolded, with no animation; Back, × and dragging down fold it. Picking a character in the app, `?char=` links, desktop and guides are unchanged.
- Guide panel, guide sheet and Character panel: the number column is only as wide as the longest number, then 8 px to the poster (A · v1; the Character panel matches, Andre: "Yes, match it").
- Guide page: Where it leads joins the last stop, 32 px under it, with a dashed thread from poster to poster and no route mark. Canvas: the leg to the destination is straight, and the destination's card carries Andre's flag in place of the →.
- Figma: new Panel row (`577:890`) and Card guide mark (`578:870`); Guide panel, Character panel and Guide destination (Set apart) changed. Checked in the new `qa/test-charsheet.js`, `test-panelrows.js` and `test-wherelead.js`; `test-guides.js` and `test-titlefit.js` updated. Not checked: real iPhone Safari.

## V6 Batch 3 — After the split: the realities switch and V5's code paths are gone

Recorded: 2026-12-03 17:50 EST (-0500). Committed and pushed to `version/6.0` (V6 staging) at 17:40 on 2026-12-03 as [59aa161](https://github.com/AndreFelipeRibeiro/red-thread/commit/59aa161), with Andre's ship approval in the build session ("Cool so let's ship it, and do any of the Figma cleaning up needed"). Full regression on the pushed tree (frozen copy, tree bd381ce1), once, since there is no switch left to run both ways: all 105 check runs clean. `qa/smoke.js` clean on the version-60 preview (64 cards, 64 list rows, 64 phone rows, no errors). Merged to `main` (production) at 18:00 on 2026-12-03 as [1df64d1](https://github.com/AndreFelipeRibeiro/red-thread/commit/1df64d1), with Andre's approval in chat ("Yes, merge it"); `version/6.0` fast-forwarded to it. `qa/smoke.js` clean on redthread.tv (64 cards, 64 list rows, 64 phone rows, no errors). IndexNow: nothing changed, nothing sent (the built pages are byte-identical). Status updated 2026-12-03 18:04 EST (-0500).

- Deleted `src/flags.ts` and `scripts/realities-flag.js`, with every reader: the build-time `REALITIES` env, `?realities=` and the `mcu.realities` session key. The code paths that only ran with the switch off are gone, so V6 is the only behavior.
- Production is unchanged: built pages, page text and all 199 link previews are byte-identical to a build of d7c5bf3. Branch previews other than `version/6.0` now build V6 too; `version/5.0`'s preview stays as V5 left it.
- QA: one regression run instead of two (`qa/checks.json`, 113 → 105 runs); switch-off-only cases are dropped and the rest rewritten for V6.
- Docs: WORKFLOW's "V5 and V6 side by side" is now a short history, and the switch rules are gone from WORKFLOW and AGENTS.md.
- Figma: descriptions on 12 library components no longer mention the switch or the V5 look (release "DS · 2026-12-03 · After the split", Changelog row 572:707), waiting for Andre to publish; the repo's design-system notes follow in the next push.

## V6 Batch 2 — Guides, titles and characters: page text people can see

Recorded: 2026-12-03 15:45 EST (-0500). Committed and pushed to `version/6.0` (V6 staging, switch on) at 15:37 on 2026-12-03 as [d7c5bf3](https://github.com/AndreFelipeRibeiro/red-thread/commit/d7c5bf3), with Andre's ship approval in chat ("Yes approve it. Let's ship it"), which covers the drafted About copy for the 25 guides besides Doomsday, in English and Portuguese. The first full regression (tree 4957d77b) failed test-dlist (switching views closed a title's drawer) and the accessibility scans (`role="cell"` on the guide rows' open button), in both modes; both were fixed before the push. Full regression on the pushed tree (frozen copy, tree cef1f075), twice: with the switch off, all 113 check runs clean; with it on, all 113 clean. The accessibility scans in English, Portuguese and dark: no violations. `qa/smoke.js` clean on the version-60 preview (64 cards, 64 list rows, 64 phone rows, no errors), which serves the new page titles and About this guide. Merged to `main` (production) at 15:49 on 2026-12-03 as [3a3c98d](https://github.com/AndreFelipeRibeiro/red-thread/commit/3a3c98d), with Andre's approval in chat ("Yes, merge it"); `version/6.0` fast-forwarded to it. `qa/smoke.js` clean on redthread.tv (64 cards, 64 list rows, 64 phone rows, no errors), which serves the new page titles and About this guide. IndexNow: 396 addresses new or changed since 466b4dc, accepted (200). Status updated 2026-12-03 15:53 EST (-0500).

- Guide pages: About this guide, two paragraphs for every guide in English and Portuguese (each guide page now reads 352 to 469 words), and Where it leads set apart at the end on a dashed thread with the route mark. On the canvas the destination sits one gap further out.
- Desktop: a guide address opens the guide in the drawer (Guide panel), and a stop swaps it to that title; a character address opens the Character panel (intro, appearances, who they share the most titles with, their guides). Switching Connections, Titles or Guides closes a guide or character in the drawer; a title's details stay open, as before.
- Details: Where it fits, the panel's third accordion, after Part of.
- Page titles read "{title} ({year}): where it fits in the MCU timeline" (Findability 19, folded in), with new descriptions; the page text carries the guide's About, Where it fits and the character intro, the same text people see.
- Phones: the guide dock and the Character card unfold into their sheets (A · Unfold); Back, × and dragging down fold them, and Reduce motion cross-fades. The stops and appearances lists line up with their headings.
- Figma: "DS · 2026-12-02 · Findability 18" and "DS · 2026-12-03 · Panel lists aligned", published; every changed and new component reads Current. Checked in `qa/test-guidecanvas.js`, `test-firstvisit.js` and `test-guidemode.js` (updated to the new landing), `test-previews.js`, `test-dlist.js`. Not checked: real iPhone Safari.

## V6 Batch 1 — Count pill: its reality menu is Where

Recorded: 2026-12-03 10:19 EST (-0500). Committed at 01:00 on 2026-12-03 as [8183dcb](https://github.com/AndreFelipeRibeiro/red-thread/commit/8183dcb), pushed to `version/6.0` (V6 staging, switch on) alone at 10:17 with the batch at [9c1d34f](https://github.com/AndreFelipeRibeiro/red-thread/commit/9c1d34f): the first V6 batch after the split, so `version/5.0` stays at c40db5e. Full regression on the pushed tree (frozen copy, tree 63797645), twice. With the switch on: all 113 check runs clean. With it off: 112 of 113; test-ringcenter's centering step failed under load (load average near 20) and passed alone. `qa/smoke.js` clean on the version-60 preview, which runs with the switch on in a fresh browser. Merged to `main` (production) at 10:22 on 2026-12-03 as [466b4dc](https://github.com/AndreFelipeRibeiro/red-thread/commit/466b4dc), with Andre's approval in chat ("Yes, merge it"); `version/6.0` fast-forwarded to it. `qa/smoke.js` clean on redthread.tv (64 cards, 64 list rows, 64 phone rows, no errors). IndexNow: nothing changed, nothing sent. Status updated 2026-12-03 10:25 EST (-0500).

- The count pill's menu and Filters' Where are one state: either writes `?reality=` (every reality on drops it, none on is `reality=none`, "Every reality hidden"), reload and Back/Forward restore it, and the camera frames what is left. The menu's own folded lanes and dimmed cards are gone.
- One commit with the phone pill ticket: both rewrite `ContextSummary` and the same App state.
- Figma: "DS · 2026-12-02 · Count menu is Where", published; Count menu, Count pill and Lane label read Current. Checked in the new `qa/test-realityurl.js` and `qa/test-realities.js` (switch on).

## V6 Batch 1 — Phone: the count pill opens Filters at Where

Recorded: 2026-12-03 10:19 EST (-0500). Committed at 01:00 on 2026-12-03 as [8183dcb](https://github.com/AndreFelipeRibeiro/red-thread/commit/8183dcb), pushed to `version/6.0` (V6 staging, switch on) alone at 10:17 with the batch at [9c1d34f](https://github.com/AndreFelipeRibeiro/red-thread/commit/9c1d34f): the first V6 batch after the split, so `version/5.0` stays at c40db5e. Full regression on the pushed tree (frozen copy, tree 63797645), twice. With the switch on: all 113 check runs clean. With it off: 112 of 113; test-ringcenter's centering step failed under load (load average near 20) and passed alone. `qa/smoke.js` clean on the version-60 preview, which runs with the switch on in a fresh browser. Merged to `main` (production) at 10:22 on 2026-12-03 as [466b4dc](https://github.com/AndreFelipeRibeiro/red-thread/commit/466b4dc), with Andre's approval in chat ("Yes, merge it"); `version/6.0` fast-forwarded to it. `qa/smoke.js` clean on redthread.tv (64 cards, 64 list rows, 64 phone rows, no errors). IndexNow: nothing changed, nothing sent. Status updated 2026-12-03 10:25 EST (-0500).

- With V6 on, the phone pill shows the desktop chevron, and a tap opens the Filters sheet scrolled to Where, whose heading flashes once (not with reduced motion). The header's Filters button still opens the sheet at its top. With the switch off the pill is unchanged.
- Figma: "DS · 2026-12-02 · Phone count pill chevron", published; Count pill and Title count read Current, and the two V6 phone Connections frames in App Screens use the new pill. Checked in the new `qa/test-phonewhere.js` (375 and 320 wide, off and on); `qa/test-pairtap.js`'s empty-canvas probe now skips the pill.

## V5 Batch 38 — V6 release: the switch on in production

Recorded: 2026-12-02 02:41 EST (-0500). Committed at 02:36 as [d1f3d21](https://github.com/AndreFelipeRibeiro/red-thread/commit/d1f3d21), pushed to `version/5.0` (V5 staging, switch off) and its `version/6.0` mirror (switch on) at 02:36 with the batch at [c061415](https://github.com/AndreFelipeRibeiro/red-thread/commit/c061415). Full regression on the pushed tree (frozen copy, tree eb9c819), twice. With every check at REALITIES=1 (production runs V6 from this batch): all 109 check runs clean. With the switch off: 108 of 109; test-micro's press-scale step flaked under load and passed alone. The accessibility scans in English, Portuguese and dark: no violations. `qa/smoke.js` clean on the version-50 and version-60 previews; in a fresh browser version-50 runs with the switch off (no Multiverse) and version-60 with it on. Merged to `main` (production) at 02:42 on 2026-12-02 as [9fe12c1](https://github.com/AndreFelipeRibeiro/red-thread/commit/9fe12c1) and tagged `v6.0`: the staging tree plus a CHANGELOG commit only, so no new regression. Production is V6: in a fresh browser redthread.tv runs with the switch on and ignores `?realities=0`; `qa/smoke.js` clean on production. IndexNow: 128 addresses new or changed since b6546d9, accepted (200).

- The V6 switch now defaults on for production (`main`) and the version-60 preview, and stays off on version-50 (V5 staging) and other previews. Production ignores `?realities=`; previews and local builds keep it. Link previews, page text and the sitemap follow the same rule.
- Five checks (test-dlist, test-guidemode, test-nextup, test-settings, test-urlstate) now expect V6 with the switch on and V5 with it off.

## V5 Batch 38 — Connections: one line rule for every order

Recorded: 2026-12-02 02:41 EST (-0500). Committed at 02:36 as [e45fe69](https://github.com/AndreFelipeRibeiro/red-thread/commit/e45fe69), pushed to `version/5.0` (V5 staging, switch off) and its `version/6.0` mirror (switch on) at 02:36 with the batch at [c061415](https://github.com/AndreFelipeRibeiro/red-thread/commit/c061415). Full regression on the pushed tree (frozen copy, tree eb9c819), twice. With every check at REALITIES=1 (production runs V6 from this batch): all 109 check runs clean. With the switch off: 108 of 109; test-micro's press-scale step flaked under load and passed alone. The accessibility scans in English, Portuguese and dark: no violations. `qa/smoke.js` clean on the version-50 and version-60 previews; in a fresh browser version-50 runs with the switch off (no Multiverse) and version-60 with it on. Merged to `main` (production) at 02:42 on 2026-12-02 as [9fe12c1](https://github.com/AndreFelipeRibeiro/red-thread/commit/9fe12c1) and tagged `v6.0`: the staging tree plus a CHANGELOG commit only, so no new regression. Production is V6: in a fresh browser redthread.tv runs with the switch on and ignores `?realities=0`; `qa/smoke.js` clean on production. IndexNow: 128 addresses new or changed since b6546d9, accepted (200).

- At rest, Release, Story order and By Phase draw at most 6 lines between two titles plus one gray "+N more" line; Title, IMDb and Rotten Tomatoes draw one gray line between neighboring titles. On hover, every order draws the title's lines to the connected titles on screen; the overview below 40% does too (1px), and draws none at rest.
- One commit with the phone tap fix and the phone Multiverse ticket: they share FloatingConnections line by line.
- Figma: "DS · 2026-12-01 · One line rule", published. Checked in `qa/test-linerule.js` (switch off and on), `test-labels.js`, `test-zoomlevels.js`.

## V5 Batch 38 — Phones: a tap on a line no longer leaves every card dimmed

Recorded: 2026-12-02 02:41 EST (-0500). Committed at 02:36 as [e45fe69](https://github.com/AndreFelipeRibeiro/red-thread/commit/e45fe69), pushed to `version/5.0` (V5 staging, switch off) and its `version/6.0` mirror (switch on) at 02:36 with the batch at [c061415](https://github.com/AndreFelipeRibeiro/red-thread/commit/c061415). Full regression on the pushed tree (frozen copy, tree eb9c819), twice. With every check at REALITIES=1 (production runs V6 from this batch): all 109 check runs clean. With the switch off: 108 of 109; test-micro's press-scale step flaked under load and passed alone. The accessibility scans in English, Portuguese and dark: no violations. `qa/smoke.js` clean on the version-50 and version-60 previews; in a fresh browser version-50 runs with the switch off (no Multiverse) and version-60 with it on. Merged to `main` (production) at 02:42 on 2026-12-02 as [9fe12c1](https://github.com/AndreFelipeRibeiro/red-thread/commit/9fe12c1) and tagged `v6.0`: the staging tree plus a CHANGELOG commit only, so no new regression. Production is V6: in a fresh browser redthread.tv runs with the switch on and ignores `?realities=0`; `qa/smoke.js` clean on production. IndexNow: 128 addresses new or changed since b6546d9, accepted (200).

- On touch screens the canvas passes no line hover, and a tap on empty canvas clears a hovered line, so the canvas comes back after the pair view closes. Desktop is unchanged. It was live in production.
- Checked in `qa/test-pairtap.js` (switch off and on), which failed on the earlier code.

## V5 Batch 38 — Phones: the Sort button keeps a word when its label doesn't fit

Recorded: 2026-12-02 02:41 EST (-0500). Committed at 02:35 as [cd0397c](https://github.com/AndreFelipeRibeiro/red-thread/commit/cd0397c), pushed to `version/5.0` (V5 staging, switch off) and its `version/6.0` mirror (switch on) at 02:36 with the batch at [c061415](https://github.com/AndreFelipeRibeiro/red-thread/commit/c061415). Full regression on the pushed tree (frozen copy, tree eb9c819), twice. With every check at REALITIES=1 (production runs V6 from this batch): all 109 check runs clean. With the switch off: 108 of 109; test-micro's press-scale step flaked under load and passed alone. The accessibility scans in English, Portuguese and dark: no violations. `qa/smoke.js` clean on the version-50 and version-60 previews; in a fresh browser version-50 runs with the switch off (no Multiverse) and version-60 with it on. Merged to `main` (production) at 02:42 on 2026-12-02 as [9fe12c1](https://github.com/AndreFelipeRibeiro/red-thread/commit/9fe12c1) and tagged `v6.0`: the staging tree plus a CHANGELOG commit only, so no new regression. Production is V6: in a fresh browser redthread.tv runs with the switch on and ignores `?realities=0`; `qa/smoke.js` clean on production. IndexNow: 128 addresses new or changed since b6546d9, accepted (200).

- At 375px, where "Story order", "Tomatometer" or "Lançamento" doesn't fit, the Sort button shows "Story", "RT" or "Estreia" instead of only its icon; 390px phones and desktop keep the full labels.
- Figma: "DS · 2026-12-02 · Phone sort label, short form", published. Checked in `qa/test-sortlabel.js`, every sort in English and Portuguese.

## V5 Batch 38 — The bird's-eye hold: 2 seconds

Recorded: 2026-12-02 02:41 EST (-0500). Committed at 02:35 as [347653d](https://github.com/AndreFelipeRibeiro/red-thread/commit/347653d), pushed to `version/5.0` (V5 staging, switch off) and its `version/6.0` mirror (switch on) at 02:36 with the batch at [c061415](https://github.com/AndreFelipeRibeiro/red-thread/commit/c061415). Full regression on the pushed tree (frozen copy, tree eb9c819), twice. With every check at REALITIES=1 (production runs V6 from this batch): all 109 check runs clean. With the switch off: 108 of 109; test-micro's press-scale step flaked under load and passed alone. The accessibility scans in English, Portuguese and dark: no violations. `qa/smoke.js` clean on the version-50 and version-60 previews; in a fresh browser version-50 runs with the switch off (no Multiverse) and version-60 with it on. Merged to `main` (production) at 02:42 on 2026-12-02 as [9fe12c1](https://github.com/AndreFelipeRibeiro/red-thread/commit/9fe12c1) and tagged `v6.0`: the staging tree plus a CHANGELOG commit only, so no new regression. Production is V6: in a fresh browser redthread.tv runs with the switch on and ignores `?realities=0`; `qa/smoke.js` clean on production. IndexNow: 128 addresses new or changed since b6546d9, accepted (200).

- Every camera flight holds the bird's-eye view for 2 seconds instead of 2.5. Not behind the V6 switch, so it reaches V5 (version-50) too.
- Checked in `qa/test-realities.js`.

## V5 Batch 38 — The Multiverse on phones: visit marks and the reality in the count pill (V6)

Recorded: 2026-12-02 02:41 EST (-0500). Committed at 02:36 as [e45fe69](https://github.com/AndreFelipeRibeiro/red-thread/commit/e45fe69), pushed to `version/5.0` (V5 staging, switch off) and its `version/6.0` mirror (switch on) at 02:36 with the batch at [c061415](https://github.com/AndreFelipeRibeiro/red-thread/commit/c061415). Full regression on the pushed tree (frozen copy, tree eb9c819), twice. With every check at REALITIES=1 (production runs V6 from this batch): all 109 check runs clean. With the switch off: 108 of 109; test-micro's press-scale step flaked under load and passed alone. The accessibility scans in English, Portuguese and dark: no violations. `qa/smoke.js` clean on the version-50 and version-60 previews; in a fresh browser version-50 runs with the switch off (no Multiverse) and version-60 with it on. Merged to `main` (production) at 02:42 on 2026-12-02 as [9fe12c1](https://github.com/AndreFelipeRibeiro/red-thread/commit/9fe12c1) and tagged `v6.0`: the staging tree plus a CHANGELOG commit only, so no new regression. Production is V6: in a fresh browser redthread.tv runs with the switch on and ignores `?realities=0`; `qa/smoke.js` clean on production. IndexNow: 128 addresses new or changed since b6546d9, accepted (200).

- On phones with the switch on, Story order's era rows show visit marks under their cards, the count pill names the reality, and Filters gets the Where pill. The zoom control is smaller (h-8) and shares the top row; it is one component, so V5 phones get the smaller zoom too. Hit areas stay at least 44px.
- Figma: "DS · 2026-12-01 · Phone visit marks and count pill", published. Checked in `qa/test-phonereal.js`.

## V5 Batch 38 — Details: the story line names the reality in its color (V6)

Recorded: 2026-12-02 02:41 EST (-0500). Committed at 02:35 as [fada328](https://github.com/AndreFelipeRibeiro/red-thread/commit/fada328), pushed to `version/5.0` (V5 staging, switch off) and its `version/6.0` mirror (switch on) at 02:36 with the batch at [c061415](https://github.com/AndreFelipeRibeiro/red-thread/commit/c061415). Full regression on the pushed tree (frozen copy, tree eb9c819), twice. With every check at REALITIES=1 (production runs V6 from this batch): all 109 check runs clean. With the switch off: 108 of 109; test-micro's press-scale step flaked under load and passed alone. The accessibility scans in English, Portuguese and dark: no violations. `qa/smoke.js` clean on the version-50 and version-60 previews; in a fresh browser version-50 runs with the switch off (no Multiverse) and version-60 with it on. Merged to `main` (production) at 02:42 on 2026-12-02 as [9fe12c1](https://github.com/AndreFelipeRibeiro/red-thread/commit/9fe12c1) and tagged `v6.0`: the staging tree plus a CHANGELOG commit only, so no new regression. Production is V6: in a fresh browser redthread.tv runs with the switch on and ignores `?realities=0`; `qa/smoke.js` clean on production. IndexNow: 128 addresses new or changed since b6546d9, accepted (200).

- With the switch on, a title outside the Sacred Timeline shows its reality on the details story line with a dot, in the reality's color, as the Reality tag does elsewhere.
- Figma: "DS · 2026-12-02 · Details reality color", published. Checked in `qa/test-reality.js`.

## V5 Batch 38 — Docs: the V6 release, the Ship approved clean-up, and five DS releases

Recorded: 2026-12-02 02:41 EST (-0500). Committed at 02:36 as [c061415](https://github.com/AndreFelipeRibeiro/red-thread/commit/c061415), pushed to `version/5.0` (V5 staging, switch off) and its `version/6.0` mirror (switch on) at 02:36 with the batch at [c061415](https://github.com/AndreFelipeRibeiro/red-thread/commit/c061415). Full regression on the pushed tree (frozen copy, tree eb9c819), twice. With every check at REALITIES=1 (production runs V6 from this batch): all 109 check runs clean. With the switch off: 108 of 109; test-micro's press-scale step flaked under load and passed alone. The accessibility scans in English, Portuguese and dark: no violations. `qa/smoke.js` clean on the version-50 and version-60 previews; in a fresh browser version-50 runs with the switch off (no Multiverse) and version-60 with it on. Merged to `main` (production) at 02:42 on 2026-12-02 as [9fe12c1](https://github.com/AndreFelipeRibeiro/red-thread/commit/9fe12c1) and tagged `v6.0`: the staging tree plus a CHANGELOG commit only, so no new regression. Production is V6: in a fresh browser redthread.tv runs with the switch on and ignores `?realities=0`; `qa/smoke.js` clean on production. IndexNow: 128 addresses new or changed since b6546d9, accepted (200).

- AGENTS.md and `docs/WORKFLOW.md` say where the switch is on now and add the REALITIES=1 regression before a production push; the ship-batch skill adds the Ship approved clean-up after every merge to `main`; the library map, design system changelog and glossary are brought up to date. Docs only.

## V5 Batch 37 — First-use hint: point at the first title on screen that has connections

Recorded: 2026-12-01 22:31 EST (-0500). Committed at 22:23 as [4068240](https://github.com/AndreFelipeRibeiro/red-thread/commit/4068240), pushed to `version/5.0` (V5 staging) and its `version/6.0` mirror (V6 staging, switch on) at 22:23 with the batch at [7b195d8](https://github.com/AndreFelipeRibeiro/red-thread/commit/7b195d8). Full regression on the pushed tree (frozen copy, tree da49e6d), twice. With the V6 switch off plus the REALITIES=1 checks: all 102 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. With every check at REALITIES=1 (production will run V6 next): 99 of 105 clean. test-micro passed when run alone. test-settings, test-dlist, test-urlstate, test-nextup and test-guidemode fail the same way on Batch 36 with the switch on: they still expect V5's default sort and names, so they need V6 updates before the switch defaults on. `qa/smoke.js` clean on the version-50 and version-60 previews. Merged to `main` (production) at 22:31 on 2026-12-01 as [b6546d9](https://github.com/AndreFelipeRibeiro/red-thread/commit/b6546d9): the staging tree plus a CHANGELOG commit only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off, so the window glide and thinner lines aren't shown there. IndexNow: no address new or changed since 18bd940, so nothing sent.

- The canvas hint points at Up next only when Up next has connections; otherwise at the first title on screen, in the current order, that has some. In Story order it used to point at Eyes of Wakanda, which connects with nothing.
- Checked in `qa/test-hints.js`: Release date (Iron Man), Story order (Captain America), the Multiverse with the switch on, and a phone in Story order.

## V5 Batch 37 — Connections: Ctrl+Z (⌘Z) undoes the last card dragged out of place

Recorded: 2026-12-01 22:31 EST (-0500). Committed at 22:23 as [6eaf20d](https://github.com/AndreFelipeRibeiro/red-thread/commit/6eaf20d), pushed to `version/5.0` (V5 staging) and its `version/6.0` mirror (V6 staging, switch on) at 22:23 with the batch at [7b195d8](https://github.com/AndreFelipeRibeiro/red-thread/commit/7b195d8). Full regression on the pushed tree (frozen copy, tree da49e6d), twice. With the V6 switch off plus the REALITIES=1 checks: all 102 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. With every check at REALITIES=1 (production will run V6 next): 99 of 105 clean. test-micro passed when run alone. test-settings, test-dlist, test-urlstate, test-nextup and test-guidemode fail the same way on Batch 36 with the switch on: they still expect V5's default sort and names, so they need V6 updates before the switch defaults on. `qa/smoke.js` clean on the version-50 and version-60 previews. Merged to `main` (production) at 22:31 on 2026-12-01 as [b6546d9](https://github.com/AndreFelipeRibeiro/red-thread/commit/b6546d9): the staging tree plus a CHANGELOG commit only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off, so the window glide and thinner lines aren't shown there. IndexNow: no address new or changed since 18bd940, so nothing sent.

- On desktop Connections, ⌘Z / Ctrl+Z takes the last drag back with a glide; ⇧⌘Z, Ctrl+Shift+Z and Ctrl+Y put it again. The last 20 drags are kept; a new layout (sort, filter, search) clears them. Text fields keep their own undo. Screen readers hear which title moved. The shortcuts sheet lists both keys.
- Checked in `qa/test-undo.js`, with the switch off and on. Not checked: Safari, Windows.

## V5 Batch 37 — The bird's-eye hold: 2.5 seconds

Recorded: 2026-12-01 22:31 EST (-0500). Committed at 22:23 as [000077d](https://github.com/AndreFelipeRibeiro/red-thread/commit/000077d), pushed to `version/5.0` (V5 staging) and its `version/6.0` mirror (V6 staging, switch on) at 22:23 with the batch at [7b195d8](https://github.com/AndreFelipeRibeiro/red-thread/commit/7b195d8). Full regression on the pushed tree (frozen copy, tree da49e6d), twice. With the V6 switch off plus the REALITIES=1 checks: all 102 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. With every check at REALITIES=1 (production will run V6 next): 99 of 105 clean. test-micro passed when run alone. test-settings, test-dlist, test-urlstate, test-nextup and test-guidemode fail the same way on Batch 36 with the switch on: they still expect V5's default sort and names, so they need V6 updates before the switch defaults on. `qa/smoke.js` clean on the version-50 and version-60 previews. Merged to `main` (production) at 22:31 on 2026-12-01 as [b6546d9](https://github.com/AndreFelipeRibeiro/red-thread/commit/b6546d9): the staging tree plus a CHANGELOG commit only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off, so the window glide and thinner lines aren't shown there. IndexNow: no address new or changed since 18bd940, so nothing sent.

- Every camera flight holds the bird's-eye view for 2.5 seconds instead of 3. Not behind the V6 switch, so it reaches V5.
- Checked in `qa/test-realities.js`, which reads the value.

## V5 Batch 37 — The Multiverse: the time bar's window glides with the camera (V6)

Recorded: 2026-12-01 22:31 EST (-0500). Committed at 22:23 as [2afe3dc](https://github.com/AndreFelipeRibeiro/red-thread/commit/2afe3dc), pushed to `version/5.0` (V5 staging) and its `version/6.0` mirror (V6 staging, switch on) at 22:23 with the batch at [7b195d8](https://github.com/AndreFelipeRibeiro/red-thread/commit/7b195d8). Full regression on the pushed tree (frozen copy, tree da49e6d), twice. With the V6 switch off plus the REALITIES=1 checks: all 102 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. With every check at REALITIES=1 (production will run V6 next): 99 of 105 clean. test-micro passed when run alone. test-settings, test-dlist, test-urlstate, test-nextup and test-guidemode fail the same way on Batch 36 with the switch on: they still expect V5's default sort and names, so they need V6 updates before the switch defaults on. `qa/smoke.js` clean on the version-50 and version-60 previews. Merged to `main` (production) at 22:31 on 2026-12-01 as [b6546d9](https://github.com/AndreFelipeRibeiro/red-thread/commit/b6546d9): the staging tree plus a CHANGELOG commit only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off, so the window glide and thinner lines aren't shown there. IndexNow: no address new or changed since 18bd940, so nothing sent.

- With the V6 switch on, the time bar's window and its year glide with the camera (600ms, the cards' curve) instead of jumping; with reduced motion they snap, as the camera does. Behind the switch: V5 and production are unchanged.
- Checked in `qa/test-realities.js`: partway through the intro and a lane click.

## V5 Batch 37 — Connections: thinner lines in every spatial view (V6)

Recorded: 2026-12-01 22:31 EST (-0500). Committed at 22:23 as [1b990d7](https://github.com/AndreFelipeRibeiro/red-thread/commit/1b990d7), pushed to `version/5.0` (V5 staging) and its `version/6.0` mirror (V6 staging, switch on) at 22:23 with the batch at [7b195d8](https://github.com/AndreFelipeRibeiro/red-thread/commit/7b195d8). Full regression on the pushed tree (frozen copy, tree da49e6d), twice. With the V6 switch off plus the REALITIES=1 checks: all 102 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. With every check at REALITIES=1 (production will run V6 next): 99 of 105 clean. test-micro passed when run alone. test-settings, test-dlist, test-urlstate, test-nextup and test-guidemode fail the same way on Batch 36 with the switch on: they still expect V5's default sort and names, so they need V6 updates before the switch defaults on. `qa/smoke.js` clean on the version-50 and version-60 previews. Merged to `main` (production) at 22:31 on 2026-12-01 as [b6546d9](https://github.com/AndreFelipeRibeiro/red-thread/commit/b6546d9): the staging tree plus a CHANGELOG commit only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off, so the window glide and thinner lines aren't shown there. IndexNow: no address new or changed since 18bd940, so nothing sent.

- With the V6 switch on every line is 1.5 wide instead of 2.25, and a hovered Multiverse line 1.25 times that instead of 1.6. V5 keeps 2.25.
- Figma: "DS · 2026-12-01 · Thinner lines", published; App Screens' V5 frames keep V5's widths.
- Checked in `qa/test-threads.js` (each switch state) and `qa/test-realities.js`.

## V5 Batch 37 — Docs: the phone library in the library map, and three DS releases

Recorded: 2026-12-01 22:31 EST (-0500). Committed at 22:23 as [7b195d8](https://github.com/AndreFelipeRibeiro/red-thread/commit/7b195d8), pushed to `version/5.0` (V5 staging) and its `version/6.0` mirror (V6 staging, switch on) at 22:23 with the batch at [7b195d8](https://github.com/AndreFelipeRibeiro/red-thread/commit/7b195d8). Full regression on the pushed tree (frozen copy, tree da49e6d), twice. With the V6 switch off plus the REALITIES=1 checks: all 102 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. With every check at REALITIES=1 (production will run V6 next): 99 of 105 clean. test-micro passed when run alone. test-settings, test-dlist, test-urlstate, test-nextup and test-guidemode fail the same way on Batch 36 with the switch on: they still expect V5's default sort and names, so they need V6 updates before the switch defaults on. `qa/smoke.js` clean on the version-50 and version-60 previews. Merged to `main` (production) at 22:31 on 2026-12-01 as [b6546d9](https://github.com/AndreFelipeRibeiro/red-thread/commit/b6546d9): the staging tree plus a CHANGELOG commit only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off, so the window glide and thinner lines aren't shown there. IndexNow: no address new or changed since 18bd940, so nothing sent.

- `docs/figma-library.md` maps the new phone components (sheets, Empty state, swiped row, Guide dock, app bar set, Guides in the nav bar); `docs/design-system-changelog.md` logs three releases, all published on 2026-12-01. Docs only.

## V5 Batch 36 — Connections: a capped ring (lines to the closest six, "+N more" shows the rest)

Recorded: 2026-12-01 00:06 EST (-0500). Committed at 23:15 as [b5e28c3](https://github.com/AndreFelipeRibeiro/red-thread/commit/b5e28c3), pushed to `version/5.0` (V5 staging) at 23:45 on 2026-11-30 with the batch at [972aa0a](https://github.com/AndreFelipeRibeiro/red-thread/commit/972aa0a); `version/6.0` (V6 staging, switch on) created at the same commit. Full regression on the pushed tree (frozen copy, tree 868f42b): all 100 check runs clean, the V6 switch off plus the REALITIES=1 checks, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on the version-50 preview. `qa/smoke.js` clean on the version-60 preview too (switch on), once the CHANGELOG push started its first build. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- A selected title draws lines only to its closest six; "+N more" under the lead's name draws the rest ("+45 more" on What If…?), then reads "Show fewer". It resets with each new selection. A hovered outer card still draws its own line.
- One commit with the other canvas tickets: they share FloatingConnections and the locales line by line.
- Checked in `qa/test-labels.js` and `qa/test-explore.js`. Not checked: Safari.

## V5 Batch 36 — Connections: zoom levels (the overview below 42%, names at rest above 100%)

Recorded: 2026-12-01 00:06 EST (-0500). Committed at 23:15 as [b5e28c3](https://github.com/AndreFelipeRibeiro/red-thread/commit/b5e28c3), pushed to `version/5.0` (V5 staging) at 23:45 on 2026-11-30 with the batch at [972aa0a](https://github.com/AndreFelipeRibeiro/red-thread/commit/972aa0a); `version/6.0` (V6 staging, switch on) created at the same commit. Full regression on the pushed tree (frozen copy, tree 868f42b): all 100 check runs clean, the V6 switch off plus the REALITIES=1 checks, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on the version-50 preview. `qa/smoke.js` clean on the version-60 preview too (switch on), once the CHANGELOG push started its first build. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- Below 42% on desktop (Release and By Phase, nothing in focus) each card moves and shrinks into the overview: every title as a Mini card, one line per phase, centered and sized to the screen; the floor is 15%. A Mini card click lands on its row at 42%. Above 100% the lines are named at rest. Phones are unchanged.
- Figma: "DS · 2026-11-29 · Phase cluster and Mini card", published; App Screens has the Connections overview at 15%.
- Checked in `qa/test-zoomlevels.js`. Not checked: Safari, a real trackpad pinch.

## V5 Batch 36 — Details panel: a layout and content pass, desktop and phone

Recorded: 2026-12-01 00:06 EST (-0500). Committed at 23:15 as [b5e28c3](https://github.com/AndreFelipeRibeiro/red-thread/commit/b5e28c3), pushed to `version/5.0` (V5 staging) at 23:45 on 2026-11-30 with the batch at [972aa0a](https://github.com/AndreFelipeRibeiro/red-thread/commit/972aa0a); `version/6.0` (V6 staging, switch on) created at the same commit. Full regression on the pushed tree (frozen copy, tree 868f42b): all 100 check runs clean, the V6 switch off plus the REALITIES=1 checks, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on the version-50 preview. `qa/smoke.js` clean on the version-60 preview too (switch on), once the CHANGELOG push started its first build. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- The details hero reads eyebrow (no year), title, release, runtime, other cuts, then one story line, "Set in 2023 · What If…?", that says the reality once. Portuguese release days are short: "Lançado em 24 Set. 2025".
- Figma: "DS · 2026-11-29 · Details pass", published; App Screens updated.
- Checked in `qa/test-reality.js`, `test-details.js`, `test-release.js`, `test-ptpages.js`. Not checked: a real iPhone.

## V5 Batch 36 — Findability 20: every page keeps its address while the app starts

Recorded: 2026-12-01 00:06 EST (-0500). Committed at 23:15 as [0e3ae69](https://github.com/AndreFelipeRibeiro/red-thread/commit/0e3ae69), pushed to `version/5.0` (V5 staging) at 23:45 on 2026-11-30 with the batch at [972aa0a](https://github.com/AndreFelipeRibeiro/red-thread/commit/972aa0a); `version/6.0` (V6 staging, switch on) created at the same commit. Full regression on the pushed tree (frozen copy, tree 868f42b): all 100 check runs clean, the V6 switch off plus the REALITIES=1 checks, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on the version-50 preview. `qa/smoke.js` clean on the version-60 preview too (switch on), once the CHANGELOG push started its first build. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- A guide, title, character or index page, in either language, keeps its path until the visitor presses, taps or types; before, the app's first renders moved it (a phone at /titles became the home address), which Google reported as "Page with redirect".
- Checked in `qa/test-previews.js`: 14 pages on a phone and a desktop, every pushState and replaceState recorded from the first script on. Google re-crawls on its own schedule.

## V5 Batch 36 — Camera: the bird's-eye hold is 3 seconds

Recorded: 2026-12-01 00:06 EST (-0500). Committed at 23:15 as [b5e28c3](https://github.com/AndreFelipeRibeiro/red-thread/commit/b5e28c3), pushed to `version/5.0` (V5 staging) at 23:45 on 2026-11-30 with the batch at [972aa0a](https://github.com/AndreFelipeRibeiro/red-thread/commit/972aa0a); `version/6.0` (V6 staging, switch on) created at the same commit. Full regression on the pushed tree (frozen copy, tree 868f42b): all 100 check runs clean, the V6 switch off plus the REALITIES=1 checks, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on the version-50 preview. `qa/smoke.js` clean on the version-60 preview too (switch on), once the CHANGELOG push started its first build. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- Every camera flight holds the bird's-eye view for 3 seconds instead of 1. Not behind the V6 switch, so it reaches V5.

## V5 Batch 36 — Ticket drafts: earlier versions collapse under the latest

Recorded: 2026-12-01 00:06 EST (-0500). Committed at 11:41 on 2026-11-29 as [39c6acd](https://github.com/AndreFelipeRibeiro/red-thread/commit/39c6acd), pushed to `version/5.0` (V5 staging) at 23:45 on 2026-11-30 with the batch at [972aa0a](https://github.com/AndreFelipeRibeiro/red-thread/commit/972aa0a); `version/6.0` (V6 staging, switch on) created at the same commit. Full regression on the pushed tree (frozen copy, tree 868f42b): all 100 check runs clean, the V6 switch off plus the REALITIES=1 checks, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on the version-50 preview. `qa/smoke.js` clean on the version-60 preview too (switch on), once the CHANGELOG push started its first build. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- `docs/WORKFLOW.md`: on a ticket's page the latest draft keeps a plain heading and the earlier ones sit in one collapsed "Earlier drafts" toggle. Docs only.

## V5 Batch 36 — Realities switch: V6 behind a flag in version/5.0

Recorded: 2026-12-01 00:06 EST (-0500). Committed at 23:15 as [aedc86a](https://github.com/AndreFelipeRibeiro/red-thread/commit/aedc86a), pushed to `version/5.0` (V5 staging) at 23:45 on 2026-11-30 with the batch at [972aa0a](https://github.com/AndreFelipeRibeiro/red-thread/commit/972aa0a); `version/6.0` (V6 staging, switch on) created at the same commit. Full regression on the pushed tree (frozen copy, tree 868f42b): all 100 check runs clean, the V6 switch off plus the REALITIES=1 checks, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on the version-50 preview. `qa/smoke.js` clean on the version-60 preview too (switch on), once the CHANGELOG push started its first build. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- `window.MCU_REALITIES`, set at page load: on for `version/6.0`'s builds and locally, off on every other Vercel build; `?realities=0/1` per tab, ignored on production. Production and the version-50 preview are V5.

## V5 Batch 36 — Realities: several Earths and timelines on the Connections canvas (V6, behind the switch)

Recorded: 2026-12-01 00:06 EST (-0500). Committed at 23:15 as [b5e28c3](https://github.com/AndreFelipeRibeiro/red-thread/commit/b5e28c3), pushed to `version/5.0` (V5 staging) at 23:45 on 2026-11-30 with the batch at [972aa0a](https://github.com/AndreFelipeRibeiro/red-thread/commit/972aa0a); `version/6.0` (V6 staging, switch on) created at the same commit. Full regression on the pushed tree (frozen copy, tree 868f42b): all 100 check runs clean, the V6 switch off plus the REALITIES=1 checks, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on the version-50 preview. `qa/smoke.js` clean on the version-60 preview too (switch on), once the CHANGELOG push started its first build. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- The Multiverse: one lane per reality, gaps where the story jumps, the selected title in its lead's color. Behind the Realities switch: seen only on the version-60 preview and locally.
- Checked in `qa/test-realities.js`, `test-reality.js` and the REALITIES=1 runs of `test-cards.js` and `test-pickperson.js`.

## V5 Batch 36 — The Multiverse: wayfinding across lanes (V6, behind the switch)

Recorded: 2026-12-01 00:06 EST (-0500). Committed at 23:15 as [b5e28c3](https://github.com/AndreFelipeRibeiro/red-thread/commit/b5e28c3), pushed to `version/5.0` (V5 staging) at 23:45 on 2026-11-30 with the batch at [972aa0a](https://github.com/AndreFelipeRibeiro/red-thread/commit/972aa0a); `version/6.0` (V6 staging, switch on) created at the same commit. Full regression on the pushed tree (frozen copy, tree 868f42b): all 100 check runs clean, the V6 switch off plus the REALITIES=1 checks, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on the version-50 preview. `qa/smoke.js` clean on the version-60 preview too (switch on), once the CHANGELOG push started its first build. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- Edge cues, the lane-start stubs, bridge hovers and the time bar, whose window follows the view and drags up and down. Behind the Realities switch: seen only on the version-60 preview and locally.
- Checked in `qa/test-realities.js`, `test-reality.js` and the REALITIES=1 runs of `test-cards.js` and `test-pickperson.js`.

## V5 Batch 36 — Filters: When, Where, What, with a Reality section (V6, behind the switch)

Recorded: 2026-12-01 00:06 EST (-0500). Committed at 23:15 as [b5e28c3](https://github.com/AndreFelipeRibeiro/red-thread/commit/b5e28c3), pushed to `version/5.0` (V5 staging) at 23:45 on 2026-11-30 with the batch at [972aa0a](https://github.com/AndreFelipeRibeiro/red-thread/commit/972aa0a); `version/6.0` (V6 staging, switch on) created at the same commit. Full regression on the pushed tree (frozen copy, tree 868f42b): all 100 check runs clean, the V6 switch off plus the REALITIES=1 checks, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on the version-50 preview. `qa/smoke.js` clean on the version-60 preview too (switch on), once the CHANGELOG push started its first build. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- Filters gain Where (the realities) beside When and What. Behind the Realities switch: seen only on the version-60 preview and locally.
- Checked in `qa/test-realities.js`, `test-reality.js` and the REALITIES=1 runs of `test-cards.js` and `test-pickperson.js`.

## V5 Batch 36 — Reality tag: every title names the reality it happens in (V6, behind the switch)

Recorded: 2026-12-01 00:06 EST (-0500). Committed at 23:15 as [b5e28c3](https://github.com/AndreFelipeRibeiro/red-thread/commit/b5e28c3), pushed to `version/5.0` (V5 staging) at 23:45 on 2026-11-30 with the batch at [972aa0a](https://github.com/AndreFelipeRibeiro/red-thread/commit/972aa0a); `version/6.0` (V6 staging, switch on) created at the same commit. Full regression on the pushed tree (frozen copy, tree 868f42b): all 100 check runs clean, the V6 switch off plus the REALITIES=1 checks, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on the version-50 preview. `qa/smoke.js` clean on the version-60 preview too (switch on), once the CHANGELOG push started its first build. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- Each title names its reality in the details, the page text and link previews. Behind the Realities switch: seen only on the version-60 preview and locally.
- Checked in `qa/test-realities.js`, `test-reality.js` and the REALITIES=1 runs of `test-cards.js` and `test-pickperson.js`.

## V5 Batch 36 — Reality marks across the app (V6, behind the switch)

Recorded: 2026-12-01 00:06 EST (-0500). Committed at 23:15 as [b5e28c3](https://github.com/AndreFelipeRibeiro/red-thread/commit/b5e28c3), pushed to `version/5.0` (V5 staging) at 23:45 on 2026-11-30 with the batch at [972aa0a](https://github.com/AndreFelipeRibeiro/red-thread/commit/972aa0a); `version/6.0` (V6 staging, switch on) created at the same commit. Full regression on the pushed tree (frozen copy, tree 868f42b): all 100 check runs clean, the V6 switch off plus the REALITIES=1 checks, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on the version-50 preview. `qa/smoke.js` clean on the version-60 preview too (switch on), once the CHANGELOG push started its first build. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- A reality's dot on the list, phone rows, search, Up next, guides and link previews. Behind the Realities switch: seen only on the version-60 preview and locally.
- Checked in `qa/test-realities.js`, `test-reality.js` and the REALITIES=1 runs of `test-cards.js` and `test-pickperson.js`.

## V5 Batch 36 — Neutral phases: color means reality, everywhere (V6, behind the switch)

Recorded: 2026-12-01 00:06 EST (-0500). Committed at 23:15 as [b5e28c3](https://github.com/AndreFelipeRibeiro/red-thread/commit/b5e28c3), pushed to `version/5.0` (V5 staging) at 23:45 on 2026-11-30 with the batch at [972aa0a](https://github.com/AndreFelipeRibeiro/red-thread/commit/972aa0a); `version/6.0` (V6 staging, switch on) created at the same commit. Full regression on the pushed tree (frozen copy, tree 868f42b): all 100 check runs clean, the V6 switch off plus the REALITIES=1 checks, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on the version-50 preview. `qa/smoke.js` clean on the version-60 preview too (switch on), once the CHANGELOG push started its first build. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- Phases lose their color; color only ever means a reality. Behind the Realities switch: seen only on the version-60 preview and locally.
- Checked in `qa/test-realities.js`, `test-reality.js` and the REALITIES=1 runs of `test-cards.js` and `test-pickperson.js`.

## V5 Batch 35 — Connections: hover lights only the lines you can follow on screen

Recorded: 2026-11-29 02:15 EST (-0500). Committed at 02:13 as [2f9d6f9](https://github.com/AndreFelipeRibeiro/red-thread/commit/2f9d6f9), pushed to `version/5.0` (V5 staging) at 02:13 with the batch at [8bf7aa5](https://github.com/AndreFelipeRibeiro/red-thread/commit/8bf7aa5). Full regression on the pushed tree (frozen copy, tree 6227057): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- While a title is only hovered, its lines light only to cards on screen or just past its edge (40px); a line to a card far off screen stays at rest, unnamed. Endgame lit 77 lines before, now the 17 that can be followed at that view.
- Selection, Follow the thread, the pair view and guides keep every line.
- Checked in `qa/test-labels.js` (The First Avenger at the default view). Not checked: a real trackpad, Safari. At a close zoom a hovered title may light only one or two lines; its card still shows its full count.

## V5 Batch 35 — Connections: line hover waits while the pointer is moving fast

Recorded: 2026-11-29 02:15 EST (-0500). Committed at 02:13 as [93190ab](https://github.com/AndreFelipeRibeiro/red-thread/commit/93190ab), pushed to `version/5.0` (V5 staging) at 02:13 with the batch at [8bf7aa5](https://github.com/AndreFelipeRibeiro/red-thread/commit/8bf7aa5). Full regression on the pushed tree (frozen copy, tree 6227057): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- A line lights only once the pointer slows below 500px a second over it, or rests there 60ms, then the usual delay; a pointer heading for a card along a bundle no longer lights it in passing.
- Checked in `qa/test-labels.js` (a fast pass along the Hulk to Avengers line lights nothing; stopping lights it). Not checked: a real trackpad or mouse feel.

## V5 Batch 35 — Favicon: the light tile

Recorded: 2026-11-29 02:15 EST (-0500). Committed at 02:13 as [adf916b](https://github.com/AndreFelipeRibeiro/red-thread/commit/adf916b), pushed to `version/5.0` (V5 staging) at 02:13 with the batch at [8bf7aa5](https://github.com/AndreFelipeRibeiro/red-thread/commit/8bf7aa5). Full regression on the pushed tree (frozen copy, tree 6227057): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- The favicon, the browser tab icon and the home-screen icon are the red pin on the launch kit's light gray (#F5F5F5 to #EEEEEE, no dot grid) instead of the navy tile; `tools/make-icons.js` draws them.
- Checked: `qa/test-previews.js`, before/after at real sizes (Google light and dark, tabs, iPhone home), staging serves the new files. Google picks up a new favicon on its own schedule. Not checked: a real iPhone home screen.

## V5 Batch 35 — Figma check: the 20 newer App Screens frames are listed

Recorded: 2026-11-29 02:15 EST (-0500). Committed at 02:13 as [8bf7aa5](https://github.com/AndreFelipeRibeiro/red-thread/commit/8bf7aa5), pushed to `version/5.0` (V5 staging) at 02:13 with the batch at [8bf7aa5](https://github.com/AndreFelipeRibeiro/red-thread/commit/8bf7aa5). Full regression on the pushed tree (frozen copy, tree 6227057): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging. Merged to `main` (production) at 00:15 on 2026-12-01 as [18bd940](https://github.com/AndreFelipeRibeiro/red-thread/commit/18bd940), with Batches 35 and 36 together: the staging tree plus CHANGELOG commits only, so no new regression. `qa/smoke.js` clean on production; production keeps the V6 switch off (`?realities=1` is ignored there); `/page-dates.json` still served with `X-Robots-Tag: noindex`. IndexNow: no address new or changed since 9323cfc, so nothing sent.

- `tools/figma/screens.json` lists the Startup screen, First visit and About frames (desktop and phone, Light and Dark); the structure check reads 50 of 50 frames clean. Follow the thread opens Civil War's thread, as its rebuilt frame shows.
- `docs/figma-library.md` and `docs/design-system-changelog.md` record "DS · 2026-11-29 · App Screens catch-up", published by Andre (Shelf header, App bar View = Guides, phone Filters, the runtime line, the Thread view's close).

## V5 Batch 34 — Connections: fewer labels (none on hover, one per bundle, never stacked)

Recorded: 2026-11-28 21:31 EST (-0500). Committed at 21:29 as [9a733fd](https://github.com/AndreFelipeRibeiro/red-thread/commit/9a733fd), pushed to `version/5.0` (V5 staging) at 21:29 with the batch at [876dce1](https://github.com/AndreFelipeRibeiro/red-thread/commit/876dce1). Full regression on the pushed tree (frozen copy, tree ca2884d): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging; staging serves `/page-dates.json` with `X-Robots-Tag: noindex`. Merged to `main` (production) at 21:52 as [9323cfc](https://github.com/AndreFelipeRibeiro/red-thread/commit/9323cfc), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; production serves `/page-dates.json` with `X-Robots-Tag: noindex`; IndexNow's first run since Findability 17 sent all 404 addresses (the 392 before plus the 12 new character pages), accepted (200).

- Lines are named once per bundle, never stacked, and hovering a line no longer adds a label. A bundle with more names than fit says "+N more". A selected title's first circle names who each card shares with it on the card itself (the Char mark line, in place of the year), and the selected card names its lead ("in N of these").
- `src/data/leads.ts` holds each title's main characters, which choose and order the names.
- Five tickets in one commit: the labels, the bundle hover area, the glide, the guide stop's names and the Char mark's dot all change FloatingConnections' drawing code.
- Figma: "DS · 2026-11-28 · Fewer labels", published by Andre; App Screens updated (Connections Light and Dark). Not run: the figma-components check for the Thread label and the Spatial card.
- Not checked: real iPhone Safari.

## V5 Batch 34 — Connections: a bundle's hover area covers the gaps between its lines

Recorded: 2026-11-28 21:31 EST (-0500). Committed at 21:29 as [9a733fd](https://github.com/AndreFelipeRibeiro/red-thread/commit/9a733fd), pushed to `version/5.0` (V5 staging) at 21:29 with the batch at [876dce1](https://github.com/AndreFelipeRibeiro/red-thread/commit/876dce1). Full regression on the pushed tree (frozen copy, tree ca2884d): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging; staging serves `/page-dates.json` with `X-Robots-Tag: noindex`. Merged to `main` (production) at 21:52 as [9323cfc](https://github.com/AndreFelipeRibeiro/red-thread/commit/9323cfc), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; production serves `/page-dates.json` with `X-Robots-Tag: noindex`; IndexNow's first run since Findability 17 sent all 404 addresses (the 392 before plus the 12 new character pages), accepted (200).

- A bundle of lines is one hover target, gaps included, and leaving it lets go after 120 ms, so a pointer resting on the bundle's edge no longer flickers its tooltip (Andre's recording).
- Checked in `qa/test-labels.js`. Not checked: a trackpad on a real device.

## V5 Batch 34 — Connections: lines glide with the cards

Recorded: 2026-11-28 21:31 EST (-0500). Committed at 21:29 as [9a733fd](https://github.com/AndreFelipeRibeiro/red-thread/commit/9a733fd), pushed to `version/5.0` (V5 staging) at 21:29 with the batch at [876dce1](https://github.com/AndreFelipeRibeiro/red-thread/commit/876dce1). Full regression on the pushed tree (frozen copy, tree ca2884d): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging; staging serves `/page-dates.json` with `X-Robots-Tag: noindex`. Merged to `main` (production) at 21:52 as [9323cfc](https://github.com/AndreFelipeRibeiro/red-thread/commit/9323cfc), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; production serves `/page-dates.json` with `X-Robots-Tag: noindex`; IndexNow's first run since Findability 17 sent all 404 addresses (the 392 before plus the 12 new character pages), accepted (200).

- When the cards glide to new places, their lines move on the same 600 ms clock and easing, so each end stays on its card (not with reduced motion).
- Checked in `qa/test-labels.js`. Not checked: Safari's frame rate.

## V5 Batch 34 — Guides: the current stop names its lines

Recorded: 2026-11-28 21:31 EST (-0500). Committed at 21:29 as [9a733fd](https://github.com/AndreFelipeRibeiro/red-thread/commit/9a733fd), pushed to `version/5.0` (V5 staging) at 21:29 with the batch at [876dce1](https://github.com/AndreFelipeRibeiro/red-thread/commit/876dce1). Full regression on the pushed tree (frozen copy, tree ca2884d): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging; staging serves `/page-dates.json` with `X-Robots-Tag: noindex`. Merged to `main` (production) at 21:52 as [9323cfc](https://github.com/AndreFelipeRibeiro/red-thread/commit/9323cfc), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; production serves `/page-dates.json` with `X-Robots-Tag: noindex`; IndexNow's first run since Findability 17 sent all 404 addresses (the 392 before plus the 12 new character pages), accepted (200).

- In a guide on desktop, the current stop's lines are lit and named, as a selected title's are. A guide opened by a click named nothing, while the same address loaded fresh did. The cards' dimming is unchanged, so no stop fades.

## V5 Batch 34 — Connections: no phase dot beside a Char mark

Recorded: 2026-11-28 21:31 EST (-0500). Committed at 21:29 as [9a733fd](https://github.com/AndreFelipeRibeiro/red-thread/commit/9a733fd), pushed to `version/5.0` (V5 staging) at 21:29 with the batch at [876dce1](https://github.com/AndreFelipeRibeiro/red-thread/commit/876dce1). Full regression on the pushed tree (frozen copy, tree ca2884d): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging; staging serves `/page-dates.json` with `X-Robots-Tag: noindex`. Merged to `main` (production) at 21:52 as [9323cfc](https://github.com/AndreFelipeRibeiro/red-thread/commit/9323cfc), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; production serves `/page-dates.json` with `X-Robots-Tag: noindex`; IndexNow's first run since Findability 17 sent all 404 addresses (the 392 before plus the 12 new character pages), accepted (200).

- A card whose Char mark line names a character drops the phase dot beside the portrait, where it read as the character's color; the year line keeps it. Figma: the Spatial card in "DS · 2026-11-28 · Fewer labels".

## V5 Batch 34 — Details: cast list in main-character order

Recorded: 2026-11-28 21:31 EST (-0500). Committed at 21:29 as [876dce1](https://github.com/AndreFelipeRibeiro/red-thread/commit/876dce1), pushed to `version/5.0` (V5 staging) at 21:29 with the batch at [876dce1](https://github.com/AndreFelipeRibeiro/red-thread/commit/876dce1). Full regression on the pushed tree (frozen copy, tree ca2884d): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging; staging serves `/page-dates.json` with `X-Robots-Tag: noindex`. Merged to `main` (production) at 21:52 as [9323cfc](https://github.com/AndreFelipeRibeiro/red-thread/commit/9323cfc), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; production serves `/page-dates.json` with `X-Robots-Tag: noindex`; IndexNow's first run since Findability 17 sent all 404 addresses (the 392 before plus the 12 new character pages), accepted (200).

- A title's cast lists its main characters first, in their order, then the rest as the data lists them; Thor read Jane Foster, Sif, Odin and Heimdall before Thor.
- Two tickets in one commit with the lit shared names: they change the same cast block in `src/app/title-details.tsx`. New `qa/test-labels.js` covers this batch's Connections and Details changes.

## V5 Batch 34 — Details: light up who a hovered ring card shares

Recorded: 2026-11-28 21:31 EST (-0500). Committed at 21:29 as [876dce1](https://github.com/AndreFelipeRibeiro/red-thread/commit/876dce1), pushed to `version/5.0` (V5 staging) at 21:29 with the batch at [876dce1](https://github.com/AndreFelipeRibeiro/red-thread/commit/876dce1). Full regression on the pushed tree (frozen copy, tree ca2884d): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging; staging serves `/page-dates.json` with `X-Robots-Tag: noindex`. Merged to `main` (production) at 21:52 as [9323cfc](https://github.com/AndreFelipeRibeiro/red-thread/commit/9323cfc), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; production serves `/page-dates.json` with `X-Robots-Tag: noindex`; IndexNow's first run since Findability 17 sent all 404 addresses (the 392 before plus the 12 new character pages), accepted (200).

- On desktop, while a card of the selected title's ring is hovered, the cast lights the people the two titles share and fades the rest.
- Not checked: Safari.

## V5 Batch 34 — Connections: a selected title lands in the center

Recorded: 2026-11-28 21:31 EST (-0500). Committed at 21:29 as [faafc8e](https://github.com/AndreFelipeRibeiro/red-thread/commit/faafc8e), pushed to `version/5.0` (V5 staging) at 21:29 with the batch at [876dce1](https://github.com/AndreFelipeRibeiro/red-thread/commit/876dce1). Full regression on the pushed tree (frozen copy, tree ca2884d): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging; staging serves `/page-dates.json` with `X-Robots-Tag: noindex`. Merged to `main` (production) at 21:52 as [9323cfc](https://github.com/AndreFelipeRibeiro/red-thread/commit/9323cfc), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; production serves `/page-dates.json` with `X-Robots-Tag: noindex`; IndexNow's first run since Findability 17 sent all 404 addresses (the 392 before plus the 12 new character pages), accepted (200).

- Selecting a title now keeps its card in the middle and fits the zoom to the farthest card of its first circle on either side. Centering the circle's bounding box put a title with a lopsided circle off center: Ironheart landed 204 px left of the middle.
- New `qa/test-ringcenter.js`. Behavior only, so nothing changes in Figma.

## V5 Batch 34 — Catalog: add Thanos, the Watcher, Kate Bishop, Jennifer Walters and Eyes of Wakanda's cast

Recorded: 2026-11-28 21:31 EST (-0500). Committed at 21:29 as [8785ba9](https://github.com/AndreFelipeRibeiro/red-thread/commit/8785ba9), pushed to `version/5.0` (V5 staging) at 21:29 with the batch at [876dce1](https://github.com/AndreFelipeRibeiro/red-thread/commit/876dce1). Full regression on the pushed tree (frozen copy, tree ca2884d): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging; staging serves `/page-dates.json` with `X-Robots-Tag: noindex`. Merged to `main` (production) at 21:52 as [9323cfc](https://github.com/AndreFelipeRibeiro/red-thread/commit/9323cfc), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; production serves `/page-dates.json` with `X-Robots-Tag: noindex`; IndexNow's first run since Findability 17 sent all 404 addresses (the 392 before plus the 12 new character pages), accepted (200).

- Six characters join their titles: Thanos, the Watcher ("O Vigia"), Kate Bishop, Jennifer Walters, and Eyes of Wakanda's Noni and the Lion. They are added at the end of each cast, so existing order is unchanged, and post-credits cameos still don't count. 106 characters (100 before).
- Portraits from TMDB, checked to load; Portuguese addresses from `tools/pt-slugs.mjs`. Sources are in `docs/CATALOG-AUDIT.md`. Eyes of Wakanda still connects to no other title.

## V5 Batch 34 — Findability 17: IndexNow sends only new, changed and removed pages, and every sitemap entry gets a true lastmod

Recorded: 2026-11-28 21:31 EST (-0500). Committed at 21:29 as [04aa430](https://github.com/AndreFelipeRibeiro/red-thread/commit/04aa430), pushed to `version/5.0` (V5 staging) at 21:29 with the batch at [876dce1](https://github.com/AndreFelipeRibeiro/red-thread/commit/876dce1). Full regression on the pushed tree (frozen copy, tree ca2884d): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging; staging serves `/page-dates.json` with `X-Robots-Tag: noindex`. Merged to `main` (production) at 21:52 as [9323cfc](https://github.com/AndreFelipeRibeiro/red-thread/commit/9323cfc), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; production serves `/page-dates.json` with `X-Robots-Tag: noindex`; IndexNow's first run since Findability 17 sent all 404 addresses (the 392 before plus the 12 new character pages), accepted (200).

- Each build fingerprints what every address serves to crawlers and compares it with production's `/page-dates.json` (served `noindex`): unchanged pages keep their date, and new and changed ones get the build's. Every sitemap entry's `lastmod` is the day its page last changed.
- `node tools/indexnow.js` now sends only what a deploy added, changed or removed, and `--all` sends every address. The first production run after this merge sends all 392 once, since production has no list yet. It must run before anything else is pushed to `main`.
- `qa/test-previews.js` checks the dates and the list; the `ship-batch` skill and README describe the new run.

## V5 Batch 34 — Figma: number work pages, newest on top, in every file

Recorded: 2026-11-28 21:31 EST (-0500). Committed at 21:29 as [6a3ea70](https://github.com/AndreFelipeRibeiro/red-thread/commit/6a3ea70), pushed to `version/5.0` (V5 staging) at 21:29 with the batch at [876dce1](https://github.com/AndreFelipeRibeiro/red-thread/commit/876dce1). Full regression on the pushed tree (frozen copy, tree ca2884d): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging; staging serves `/page-dates.json` with `X-Robots-Tag: noindex`. Merged to `main` (production) at 21:52 as [9323cfc](https://github.com/AndreFelipeRibeiro/red-thread/commit/9323cfc), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; production serves `/page-dates.json` with `X-Robots-Tag: noindex`; IndexNow's first run since Findability 17 sent all 404 addresses (the 392 before plus the 12 new character pages), accepted (200).

- `docs/STANDARDS.md` and `docs/WORKFLOW.md`: a work page in any Red Thread Figma file is named `NN · <name>`, the newest on top; the library's own pages and a file's sections keep their order. Docs only.

## V5 Batch 34 — close-ticket: set Awaiting review on its own and re-read it

Recorded: 2026-11-28 21:31 EST (-0500). Committed at 21:29 as [82a0fca](https://github.com/AndreFelipeRibeiro/red-thread/commit/82a0fca), pushed to `version/5.0` (V5 staging) at 21:29 with the batch at [876dce1](https://github.com/AndreFelipeRibeiro/red-thread/commit/876dce1). Full regression on the pushed tree (frozen copy, tree ca2884d): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging; staging serves `/page-dates.json` with `X-Robots-Tag: noindex`. Merged to `main` (production) at 21:52 as [9323cfc](https://github.com/AndreFelipeRibeiro/red-thread/commit/9323cfc), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; production serves `/page-dates.json` with `X-Robots-Tag: noindex`; IndexNow's first run since Findability 17 sent all 404 addresses (the 392 before plus the 12 new character pages), accepted (200).

- The `close-ticket` skill sets Awaiting review in a property update of its own and reads it back, since a status sent with a content edit can be dropped. Skill text only.

## V5 Batch 34 — Docs: the Design System file's new page map

Recorded: 2026-11-28 21:31 EST (-0500). Committed at 17:24 as [322340e](https://github.com/AndreFelipeRibeiro/red-thread/commit/322340e), pushed to `version/5.0` (V5 staging) at 21:29 with the batch at [876dce1](https://github.com/AndreFelipeRibeiro/red-thread/commit/876dce1). Full regression on the pushed tree (frozen copy, tree ca2884d): all 95 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging; staging serves `/page-dates.json` with `X-Robots-Tag: noindex`. Merged to `main` (production) at 21:52 as [9323cfc](https://github.com/AndreFelipeRibeiro/red-thread/commit/9323cfc), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; production serves `/page-dates.json` with `X-Robots-Tag: noindex`; IndexNow's first run since Findability 17 sent all 404 addresses (the 392 before plus the 12 new character pages), accepted (200).

- `docs/figma-library.md` describes the Design System file's reorganized pages (Read me; Foundations as Color, Typography, Layout and Elevation; one section per component) and `docs/design-system-changelog.md` logs "DS · 2026-11-28 · File reorganization". Docs only; Notion: DS file reorganization (Design).

## V5 Batch 33 — Connections: one line width (2.25 px) and no glow on any line

Recorded: 2026-11-28 16:00 EST (-0500). Committed at 15:57 as [11af63c](https://github.com/AndreFelipeRibeiro/red-thread/commit/11af63c), pushed to `version/5.0` (V5 staging) at 15:58 with the batch at [0aaaebb](https://github.com/AndreFelipeRibeiro/red-thread/commit/0aaaebb). Full regression on the pushed tree (frozen copy, tree 39ebe10): all 93 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging. Merged to `main` (production) at 16:09 as [396b3a2](https://github.com/AndreFelipeRibeiro/red-thread/commit/396b3a2), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200).

- Every line on Connections is 2.25 px in every state: a character's thread, a selected title's lines, Follow the thread, a guide's route and the threads among its stops, lit, resting or dimmed. Only the opacity tells the states apart.
- Lit lines lose the halo, glow filter and end dots everywhere, so the `quiet` prop is gone. It replaces Batch 32's 2 px / 3 px widths, and closes "Follow the thread: every line one even width" as superseded.
- Figma: App Screens' drawn lines are at 2.25 px ("Screens · 2026-11-28 · Canvas lines"); `docs/figma-library.md` updated. `qa/test-threads.js` checks the one width, the plain strokes and the pair view.
- Not checked: real iPhone Safari.

## V5 Batch 33 — Connections: a quieter outline and glow on the selected card

Recorded: 2026-11-28 16:00 EST (-0500). Committed at 15:57 as [3b30d64](https://github.com/AndreFelipeRibeiro/red-thread/commit/3b30d64), pushed to `version/5.0` (V5 staging) at 15:58 with the batch at [0aaaebb](https://github.com/AndreFelipeRibeiro/red-thread/commit/0aaaebb). Full regression on the pushed tree (frozen copy, tree 39ebe10): all 93 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging. Merged to `main` (production) at 16:09 as [396b3a2](https://github.com/AndreFelipeRibeiro/red-thread/commit/396b3a2), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200).

- The selected card's ring is 1 px over its phase-color border, and its glow below is softer (40%, tighter); it was a 2 px ring and a 70% glow.
- Figma: the Spatial card's Ring=Selected changed and published ("DS · 2026-11-28 · Canvas lines and selected card", Current); Andre updated App Screens; the release is on both Changelog pages and in `docs/design-system-changelog.md`.
- Not checked: real iPhone Safari (the phone hides the selected card).

## V5 Batch 33 — Connections: smooth card dragging, no image drag, and calm hover

Recorded: 2026-11-28 16:00 EST (-0500). Committed at 15:57 as [0aaaebb](https://github.com/AndreFelipeRibeiro/red-thread/commit/0aaaebb), pushed to `version/5.0` (V5 staging) at 15:58 with the batch at [0aaaebb](https://github.com/AndreFelipeRibeiro/red-thread/commit/0aaaebb). Full regression on the pushed tree (frozen copy, tree 39ebe10): all 93 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging. Merged to `main` (production) at 16:09 as [396b3a2](https://github.com/AndreFelipeRibeiro/red-thread/commit/396b3a2), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200).

- Dragging a card by its poster no longer starts the browser's image drag, where the card froze and then stuck to the pointer.
- A drag repaints only the dragged card and its own lines, once per frame, and places their names again on the drop.
- Hover waits for intent, no longer flashes between neighboring cards, and dims the rest by opacity only.
- Three tickets in one commit: the hover timers live inside the drag code. New `qa/test-carddrag.js`. Behavior only, so nothing changes in Figma.
- Not checked: a trackpad or touch drag on a real device.

## V5 Batch 33 — Guides page hero: the title no longer cuts off at narrow desktop widths

Recorded: 2026-11-28 16:00 EST (-0500). Committed at 15:57 as [41b84f4](https://github.com/AndreFelipeRibeiro/red-thread/commit/41b84f4), pushed to `version/5.0` (V5 staging) at 15:58 with the batch at [0aaaebb](https://github.com/AndreFelipeRibeiro/red-thread/commit/0aaaebb). Full regression on the pushed tree (frozen copy, tree 39ebe10): all 93 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging. Merged to `main` (production) at 16:09 as [396b3a2](https://github.com/AndreFelipeRibeiro/red-thread/commit/396b3a2), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200).

- At narrow desktop widths (900–1100 px) the hero's title wrapped to four lines and ran under the poster strip. The intro now keeps at least 20rem, and the strip hides its small posters one at a time, farthest from the next stop first; the next stop, the destination and the release poster stay.
- When About and the countdown don't both fit, the countdown goes under About.
- New `qa/test-herofit.js` (three guide states, English and Portuguese, 900 to 1280 px, Light and Dark); it fails on the old build. Nothing changes in Figma (narrow-width behavior only).
- Not checked: real Safari, the Large text size by eye.

## V5 Batch 33 — Social images: thinner thread lines, as in the app

Recorded: 2026-11-28 16:00 EST (-0500). Committed at 15:57 as [7155ae5](https://github.com/AndreFelipeRibeiro/red-thread/commit/7155ae5), pushed to `version/5.0` (V5 staging) at 15:58 with the batch at [0aaaebb](https://github.com/AndreFelipeRibeiro/red-thread/commit/0aaaebb). Full regression on the pushed tree (frozen copy, tree 39ebe10): all 93 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations. `qa/smoke.js` clean on staging. Merged to `main` (production) at 16:09 as [396b3a2](https://github.com/AndreFelipeRibeiro/red-thread/commit/396b3a2), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200).

- Share cards draw their thread at 4.5 px and its rings at 4 px (were 6 px): a 1080 px card is seen at about a third of its size, where 3 px read too thin.
- Link previews draw a title's lines and a character's or guide's thread at 3 px (were 6 px). Production's link previews change when this reaches `main`, since the build draws them.
- Not checked: the previews as each social network crops them.

## V5 Batch 32 — Connections: the selected card shows its phase ring

Recorded: 2026-11-28 12:24 EST (-0500). Committed at 12:03 as [f7a9bff](https://github.com/AndreFelipeRibeiro/red-thread/commit/f7a9bff), pushed to `version/5.0` (V5 staging) at 12:21 with the batch at [5a45290](https://github.com/AndreFelipeRibeiro/red-thread/commit/5a45290). Merged to `main` (production) at 12:53 as [f5b7400](https://github.com/AndreFelipeRibeiro/red-thread/commit/f5b7400), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on the pushed tree (frozen copy of 5a45290, tree 55fa207): 90 of 91 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations; `test-micro` failed once under load (the settings button's press scale caught mid-transition, a button this batch doesn't touch) and passed twice on its own. `qa/smoke.js` clean on staging; the progress card drawn on staging (Chromium) with its TMDB posters.

- A selected card is also highlighted (it lights its own threads), and the highlight's gray outline won. The selected card now shows its phase-color ring and glow, as the Spatial card's Ring=Selected variant does (Andre: the app follows Figma).
- Figma: Ring=Selected (310:664) published and Current; App Screens' Connections frames already show it. `qa/test-cards.js` checks the outline in Light and Dark; the components check has a Ring=Selected entry.
- Not checked: real iPhone Safari (the phone hides the selected card).

## V5 Batch 32 — Seen picker: no posters above the phone's sticky phase header

Recorded: 2026-11-28 12:24 EST (-0500). Committed at 12:03 as [ea7ea1c](https://github.com/AndreFelipeRibeiro/red-thread/commit/ea7ea1c), pushed to `version/5.0` (V5 staging) at 12:21 with the batch at [5a45290](https://github.com/AndreFelipeRibeiro/red-thread/commit/5a45290). Merged to `main` (production) at 12:53 as [f5b7400](https://github.com/AndreFelipeRibeiro/red-thread/commit/f5b7400), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on the pushed tree (frozen copy of 5a45290, tree 55fa207): 90 of 91 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations; `test-micro` failed once under load (the settings button's press scale caught mid-transition, a button this batch doesn't touch) and passed twice on its own. `qa/smoke.js` clean on staging; the progress card drawn on staging (Chromium) with its TMDB posters.

- On the phone the Seen picker's phase header sticks at the sheet's top edge, so posters no longer show above it as the list scrolls. Desktop is unchanged.
- `qa/test-picker.js` covers it at phone size. Nothing changes in Figma.
- Not checked: real iPhone Safari.

## V5 Batch 32 — Welcome: the finish card opens the guide it names

Recorded: 2026-11-28 12:24 EST (-0500). Committed at 12:03 as [6156f79](https://github.com/AndreFelipeRibeiro/red-thread/commit/6156f79), pushed to `version/5.0` (V5 staging) at 12:21 with the batch at [5a45290](https://github.com/AndreFelipeRibeiro/red-thread/commit/5a45290). Merged to `main` (production) at 12:53 as [f5b7400](https://github.com/AndreFelipeRibeiro/red-thread/commit/f5b7400), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on the pushed tree (frozen copy of 5a45290, tree 55fa207): 90 of 91 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations; `test-micro` failed once under load (the settings button's press scale caught mid-transition, a button this batch doesn't touch) and passed twice on its own. `qa/smoke.js` clean on staging; the progress card drawn on staging (Chromium) with its TMDB posters.

- The guide a visitor last had open no longer reopens under the welcome and its tour, which end with a guide of their own.
- The finish card picks its guide again once a signed-in collection lands, so it never offers a guide already finished: with Doomsday done it offers Your Friendly Neighborhood Spider-Man S2, and opens it.
- `qa/test-firstvisit.js` covers both. Nothing changes in Figma.
- Not checked: the real signed-in flow on staging (the exact jump to The Animated Series wasn't reproduced; both causes found are fixed).

## V5 Batch 32 — Connections: a selected title's lines are plain, thin and even

Recorded: 2026-11-28 12:24 EST (-0500). Committed at 12:03 as [6b91723](https://github.com/AndreFelipeRibeiro/red-thread/commit/6b91723), pushed to `version/5.0` (V5 staging) at 12:21 with the batch at [5a45290](https://github.com/AndreFelipeRibeiro/red-thread/commit/5a45290). Merged to `main` (production) at 12:53 as [f5b7400](https://github.com/AndreFelipeRibeiro/red-thread/commit/f5b7400), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on the pushed tree (frozen copy of 5a45290, tree 55fa207): 90 of 91 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations; `test-micro` failed once under load (the settings button's press scale caught mid-transition, a button this batch doesn't touch) and passed twice on its own. `qa/smoke.js` clean on staging; the progress card drawn on staging (Chromium) with its TMDB posters.

- A selected or hovered title's lines are drawn like a pinned character's and a guide's: no glow, halo or end dots. They are an even 2 px and no longer thicken with the characters they share (up to 5 px before); a character's thread and a guide stay 3 px.
- Figma: App Screens' Connections — Light and Dark, lit lines at 2 px; docs/figma-library.md says the rule. `qa/test-threads.js` checks no filter and an even 2 px.
- Not checked: phones by eye.

## V5 Batch 32 — Share: after a deploy, the share card offers Reload

Recorded: 2026-11-28 12:24 EST (-0500). Committed at 12:04 as [0e99e23](https://github.com/AndreFelipeRibeiro/red-thread/commit/0e99e23), pushed to `version/5.0` (V5 staging) at 12:21 with the batch at [5a45290](https://github.com/AndreFelipeRibeiro/red-thread/commit/5a45290). Merged to `main` (production) at 12:53 as [f5b7400](https://github.com/AndreFelipeRibeiro/red-thread/commit/f5b7400), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on the pushed tree (frozen copy of 5a45290, tree 55fa207): 90 of 91 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations; `test-micro` failed once under load (the settings button's press scale caught mid-transition, a button this batch doesn't touch) and passed twice on its own. `qa/smoke.js` clean on staging; the progress card drawn on staging (Chromium) with its TMDB posters.

- A tab opened before a deploy asked for the share renderer's old hashed file, which production no longer serves, and the card said "Couldn't draw the image". It now says Red Thread was just updated and offers Reload, in English and Portuguese; other errors keep the old message.
- `qa/test-share.js` serves the renderer as a 404 and checks the message and that Reload reloads the page.
- Not confirmed: that this was the cause of Andre's report (from the code and production's 404s, not his console).

## V5 Batch 32 — Share images: every share card in the new light style

Recorded: 2026-11-28 12:24 EST (-0500). Committed at 12:04 as [5a45290](https://github.com/AndreFelipeRibeiro/red-thread/commit/5a45290), pushed to `version/5.0` (V5 staging) at 12:21 with the batch at [5a45290](https://github.com/AndreFelipeRibeiro/red-thread/commit/5a45290). Merged to `main` (production) at 12:53 as [f5b7400](https://github.com/AndreFelipeRibeiro/red-thread/commit/f5b7400), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on the pushed tree (frozen copy of 5a45290, tree 55fa207): 90 of 91 check runs clean, including the accessibility scans in English, Portuguese and dark with no violations; `test-micro` failed once under load (the settings button's press scale caught mid-transition, a button this batch doesn't touch) and passed twice on its own. `qa/smoke.js` clean on staging; the progress card drawn on staging (Chromium) with its TMDB posters.

- The progress, All caught up, phase complete and guide complete cards (1080 × 1350, drawn on the device) take the OG link previews' light style: the canvas, the logo, a red kicker, the headline, and posters climbing the red thread, lit as far as you've seen. A finished event guide ends on its destination with its date chip.
- Posters load from TMDB when the card is drawn (6 s limit); one that fails leaves its color, and the card always draws. New strings in English and pt-BR.
- Design: Social Media and OG link preview file, "4. Share cards – new style", Round 1 · v1, approved by Andre in chat. No library component or variable changed.
- `qa/test-share.js`, test-previews, test-cel, test-guides and test-promo cover it. Not checked: Safari and a real iPhone (the first card with images inside the SVG), and a slow connection past the 6 s limit.

## V5 Batch 31 — First visit: a graphic welcome, a five-step tour and a finish

Recorded: 2026-11-27 16:22 EST (-0500). Committed at 16:05 as [855d670](https://github.com/AndreFelipeRibeiro/red-thread/commit/855d670), pushed to `version/5.0` (V5 staging) at 16:19 with the batch at [855d670](https://github.com/AndreFelipeRibeiro/red-thread/commit/855d670). Merged to `main` (production) at 17:46 as [cc1d203](https://github.com/AndreFelipeRibeiro/red-thread/commit/cc1d203), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on the pushed tree (frozen copy of 855d670): all 91 check runs clean, plus the accessibility scans in English, Portuguese and dark, with no violations. `qa/smoke.js` clean on staging.

- A first visit (once per browser, never over a shared link) gets a welcome over a blurred, dimmed map: the logo, the Welcome drawing, "An interactive map of how every Marvel film and series connects." at 30px, then Show me around or skip. Settings › Show the welcome tour again brings it back.
- The tour: five steps on one card. Look around ends after a drag or zoom and a short rest; Pick a title spotlights Iron Man, glided into view; then the cast, the Sort menu (opened) and the counts with Sign in. Between steps the card fades out, the dim lifts, the page changes, then the spotlight and the card return. The dim blocks the page outside the spotlight; × skips to the finish; Back, the dashes and Escape work; opening Sort, a character or a sheet pauses it. On phones the map moves so the first row of titles clears the card.
- The finish: three equal choices (the promoted guide, Mark what you've seen, Explore), a panel on desktop and a sheet on phones. The tour marks the canvas and ring hints done; no hint shows while it runs.
- Nine hand-drawn drawings (black ink, red thread, white paper that stays white in Dark); tokens `--surface-raised`, `--neutral-24`, `--spotlight-dim`, `--welcome-scrim`, `--fs-display-sm` 30px. The red hint tooltips' arrow is a plain triangle with straight sides.
- Figma: DS · 2026-11-27 · First visit, · First visit finish and · About published and Current; App Screens has the first-visit frames. `qa/test-firstvisit.js` covers the welcome rules, every step forward and back, Escape, the pauses, Dark and Reduce motion, desktop and a Portuguese phone.
- Not checked: real iPhone Safari.

## V5 Batch 31 — About: the new style, after the first-visit tour

Recorded: 2026-11-27 16:22 EST (-0500). Committed at 16:05 as [855d670](https://github.com/AndreFelipeRibeiro/red-thread/commit/855d670), pushed to `version/5.0` (V5 staging) at 16:19 with the batch at [855d670](https://github.com/AndreFelipeRibeiro/red-thread/commit/855d670). Merged to `main` (production) at 17:46 as [cc1d203](https://github.com/AndreFelipeRibeiro/red-thread/commit/cc1d203), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on the pushed tree (frozen copy of 855d670): all 91 check runs clean, plus the accessibility scans in English, Portuguese and dark, with no violations. `qa/smoke.js` clean on staging.

- About shows the welcome's drawing beside what Red Thread is, then three rows each led by its own drawing: Take the tour again (closes About and starts the tour), What's new (opens in place) and Share Red Thread; then credits as a source list, the TMDB notice and the fan-project line. Phones get a sheet with the × beside the logo; the scrim dims harder in Dark.
- Ways to explore, the lead paragraph and the old tagline are gone, with their strings. Three new drawings; Take the tour has a Dark copy whose dashed route is white.
- Figma: About dialog rebuilt, its old Welcome variants retired; App Screens has About frames, Light and Dark. `qa/test-about.js` covers the new layout and Take the tour again, desktop, Portuguese and phones at 390 and 320.
- Not checked: real iPhone Safari.

## V5 Batch 31 — Workflow: Design rounds are Light first, Portuguese once a direction is close

Recorded: 2026-11-27 16:22 EST (-0500). Committed at 15:41 as [f53017a](https://github.com/AndreFelipeRibeiro/red-thread/commit/f53017a), pushed to `version/5.0` (V5 staging) at 16:19 with the batch at [855d670](https://github.com/AndreFelipeRibeiro/red-thread/commit/855d670). Merged to `main` (production) at 17:46 as [cc1d203](https://github.com/AndreFelipeRibeiro/red-thread/commit/cc1d203), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on the pushed tree (frozen copy of 855d670): all 91 check runs clean, plus the accessibility scans in English, Portuguese and dark, with no violations. `qa/smoke.js` clean on staging.

- Explorations start in Light (Dark too when it's cheap); Portuguese frames wait until a direction is close or approved.

## V5 Batch 31 — Connections: one selected card at its own size

Recorded: 2026-11-27 16:22 EST (-0500). Committed at 15:16 as [75da639](https://github.com/AndreFelipeRibeiro/red-thread/commit/75da639), pushed to `version/5.0` (V5 staging) at 16:19 with the batch at [855d670](https://github.com/AndreFelipeRibeiro/red-thread/commit/855d670). Merged to `main` (production) at 17:46 as [cc1d203](https://github.com/AndreFelipeRibeiro/red-thread/commit/cc1d203), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on the pushed tree (frozen copy of 855d670): all 91 check runs clean, plus the accessibility scans in English, Portuguese and dark, with no violations. `qa/smoke.js` clean on staging.

- The desktop's enlarged copy of the selected card is gone: the selected card is the canvas card itself, outlined, at its neighbors' size, at every zoom. Figma's Spatial card has a Ring = Selected variant.
- `qa/test-cards.js` selects Thor with the phone's view on Connections, zooms in and out, and expects one Thor card.

## V5 Batch 31 — Workflow: the Red Thread – References file in Where work lives

Recorded: 2026-11-27 16:22 EST (-0500). Committed at 07:44 as [821a81e](https://github.com/AndreFelipeRibeiro/red-thread/commit/821a81e), pushed to `version/5.0` (V5 staging) at 16:19 with the batch at [855d670](https://github.com/AndreFelipeRibeiro/red-thread/commit/855d670). Merged to `main` (production) at 17:46 as [cc1d203](https://github.com/AndreFelipeRibeiro/red-thread/commit/cc1d203), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on the pushed tree (frozen copy of 855d670): all 91 check runs clean, plus the accessibility scans in English, Portuguese and dark, with no violations. `qa/smoke.js` clean on staging.

- The Figma References file (one page per topic) and its private Mobbin collections are listed as Explore-stage material, never copied into the app.

## V5 Batch 31 — First visit 1: phones open on Connections, and a Guides mark on the tab bar

Recorded: 2026-11-27 16:22 EST (-0500). Committed at 07:44 as [5d04cf2](https://github.com/AndreFelipeRibeiro/red-thread/commit/5d04cf2), pushed to `version/5.0` (V5 staging) at 16:19 with the batch at [855d670](https://github.com/AndreFelipeRibeiro/red-thread/commit/855d670). Merged to `main` (production) at 17:46 as [cc1d203](https://github.com/AndreFelipeRibeiro/red-thread/commit/cc1d203), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on the pushed tree (frozen copy of 855d670): all 91 check runs clean, plus the accessibility scans in English, Portuguese and dark, with no violations. `qa/smoke.js` clean on staging.

- A first visit on a phone opens on Connections and keeps that view; shared links and returning visitors are unchanged.
- A one-time "tabs" hint points at the bottom bar's Guides once a title has been picked and closed. English and Portuguese. `qa/test-welcome.js` and `qa/test-hints.js` cover both.

## V5 Batch 31 — Small win: halfway through a phase, with a star pop

Recorded: 2026-11-27 16:22 EST (-0500). Committed on 2026-11-26 at 21:00 as [8d32307](https://github.com/AndreFelipeRibeiro/red-thread/commit/8d32307), pushed to `version/5.0` (V5 staging) at 16:19 with the batch at [855d670](https://github.com/AndreFelipeRibeiro/red-thread/commit/855d670). Merged to `main` (production) at 17:46 as [cc1d203](https://github.com/AndreFelipeRibeiro/red-thread/commit/cc1d203), the staging tree plus the CHANGELOG commit, so no new regression; `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on the pushed tree (frozen copy of 855d670): all 91 check runs clean, plus the accessibility scans in English, Portuguese and dark, with no violations. `qa/smoke.js` clean on staging.

- The mark that brings a phase (four or more released titles) to half seen shows "Halfway through Phase 1!" with one star pop. Undo and mark again shows it again; marks past halfway and bulk marks never do. A guide's halfway on the same mark wins; one animation at most.
- `qa/test-cel.js` covers the toast, the single star pop, the prefetch and the mark past halfway.

## V5 Batch 30 — Small win: halfway through a guide, with a star pop

Recorded: 2026-11-26 17:08 EST (-0500). Committed at 16:04 as [8e0e386](https://github.com/AndreFelipeRibeiro/red-thread/commit/8e0e386), pushed to `version/5.0` (V5 staging) at 17:06 with the batch at [35f4159](https://github.com/AndreFelipeRibeiro/red-thread/commit/35f4159). Merged to `main` (production) at 18:43 as [8def450](https://github.com/AndreFelipeRibeiro/red-thread/commit/8def450); `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on the pushed tree (frozen copy of 35f4159): all 90 check runs clean, plus the accessibility scans in English, Portuguese and dark, with no violations. `qa/smoke.js` clean on staging.

- A mark that brings a followed guide (4 or more released essential stops) to half its stops seen shows "Halfway there!" with the guide's name and "6 of 12 seen", and plays C · Star pop from the toast's star, above the toast. The star pop is fetched when the guide is one stop short.
- Once per guide: Undo and mark again shows it again, never after the guide is past halfway. A milestone on the same mark wins; Celebrations off gives an ordinary toast, reduced motion the toast with no star pop. Small wins never fall back to the canvas confetti.
- The sign-in reminder waits for the star pop to finish.
- `qa/test-cel.js` covers the toast, the star pop, the fetch, Undo, Celebrations off and the phone.
- Not checked: Portuguese on screen (strings and `test-i18n` only), real iPhone Safari.

## V5 Batch 30 — Small win: the first title marked, once, with a star pop

Recorded: 2026-11-26 17:08 EST (-0500). Committed at 16:23 as [4e3ff0e](https://github.com/AndreFelipeRibeiro/red-thread/commit/4e3ff0e), pushed to `version/5.0` (V5 staging) at 17:06 with the batch. Merged to `main` (production) at 18:43 as [8def450](https://github.com/AndreFelipeRibeiro/red-thread/commit/8def450); `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression: all 90 check runs clean, accessibility scans with no violations. `qa/smoke.js` clean on staging.

- A visitor's very first seen mark shows "Your first title!" with C · Star pop, once per device (`mcu.firstSeen.v1`, which Undo doesn't reset). A visitor who already has seen marks, such as a synced account, never gets it; a bulk mark, a mark that starts following a guide, or Celebrations off uses it up silently.
- The star pop is fetched at a markless visitor's first scroll, tap or key on a screen with Seen buttons, once the page is idle, never on the way in. The sign-in reminder waits while a small win's toast is on screen.
- `qa/test-cel.js` covers no fetch before interacting, the toast, once only (Undo, reload), a visitor with marks, and the reminder.
- Not checked: real iPhone Safari.

## V5 Batch 30 — Small win: up to date with the newest release, with a star pop

Recorded: 2026-11-26 17:08 EST (-0500). Committed at 16:38 as [c60d365](https://github.com/AndreFelipeRibeiro/red-thread/commit/c60d365), pushed to `version/5.0` (V5 staging) at 17:06 with the batch. Merged to `main` (production) at 18:43 as [8def450](https://github.com/AndreFelipeRibeiro/red-thread/commit/8def450); `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression: all 90 check runs clean, accessibility scans with no violations. `qa/smoke.js` clean on staging.

- Marking the newest release seen in its first 7 days shows "You're up to date!" with C · Star pop. The week runs from the release day in the visitor's market, in their own calendar; a series counts by its premiere; titles released the same day are all the newest. Single marks only.
- A milestone, halfway or a first title on the same mark wins. The star pop is fetched once the page is idle while the newest release is in its week and unseen.
- `qa/test-cel.js` fixes the clock: inside the week, the toast and star pop; after it, an ordinary toast and no fetch; as the last unseen release, the milestone wins.
- Not checked: real iPhone Safari.

## V5 Batch 30 — Tokens: merge four duplicate color roles, in the code and the Design System

Recorded: 2026-11-26 17:08 EST (-0500). Committed at 15:42 as [c9bdff5](https://github.com/AndreFelipeRibeiro/red-thread/commit/c9bdff5). It reached `version/5.0` (V5 staging) earlier, under Batch 29's CHANGELOG push, before its full regression; merged to `main` (production) at 18:43 as [8def450](https://github.com/AndreFelipeRibeiro/red-thread/commit/8def450) with the batch (Batch 29 had merged [fd0b067](https://github.com/AndreFelipeRibeiro/red-thread/commit/fd0b067) only); `qa/smoke.js` clean on production; IndexNow accepted 392 addresses (200). This batch's full regression covers it: all 90 check runs clean, accessibility scans with no violations. `qa/smoke.js` clean on staging.

- `brand-foreground` into `on-color`, `progress-done` into `seen`, `button-outline-border` into `input`, `switch-thumb-off` into `switch-thumb`. Each pair had the same Light and Dark values, so nothing changes on screen.
- Figma: bindings moved first, then the variables merged, published as "DS · 2026-11-26 · Foundations reboot, four color merges". `docs/design-tokens.md` records the six groups kept apart on purpose.

## V5 Batch 30 — Tokens: second consolidation pass (solid bars, named radii, three color merges)

Recorded: 2026-11-26 17:08 EST (-0500). Committed at 16:53 as [35f4159](https://github.com/AndreFelipeRibeiro/red-thread/commit/35f4159), pushed to `version/5.0` (V5 staging) at 17:06. Merged to `main` (production) at 18:43 as [8def450](https://github.com/AndreFelipeRibeiro/red-thread/commit/8def450); `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on this tree: all 90 check runs clean, accessibility scans with no violations. `qa/smoke.js` clean on staging.

- The desktop and phone app bars, the phone nav bar, the band labels, the meter and the empty note are solid `background` with no blur: nothing scrolls under them, so the 95% glass never showed. The floating cards over the canvas keep their glass.
- A new `--radius-xs` (4 px). Every one-off `rounded-[Npx]` in `src/` becomes a named size (14 → `xl`, 10 → `lg`, 9 and 7 → `md`, 5/4/3 → `xs`; the filter badge and the canvas count pill → `rounded-full`), all within 2 px of before.
- `--progress-track` into `--brand-tint-strong`, the 78% `on-image-base` glass into `--on-image-ground`, `--chip-border` into `--input`. The seen check uses `shadow-mark`; Dark `--elevation-card` stays written out, with a note (Tailwind doesn't expose `--shadow-sm` at runtime).
- Figma: published as "DS · 2026-11-26 · Solid bars, named corner radii" and "DS · 2026-11-26 · Three color merges"; App Screens updated (52 Phone instances swapped by hand). All 66 components and 186 variables read Current. Logged in `docs/design-system-changelog.md`.
- Not checked: real iPhone Safari.


## V5 Batch 29 — Milestone confetti: a Lottie burst, fetched only near a milestone

Recorded: 2026-11-26 15:44 EST (-0500). Committed at 13:19 as [4656449](https://github.com/AndreFelipeRibeiro/red-thread/commit/4656449) by the animation session (Andre approved it there), pushed to `version/5.0` (V5 staging) at 15:41 and merged to `main` (production) at 15:46 as [c9a868e](https://github.com/AndreFelipeRibeiro/red-thread/commit/c9a868e). `qa/smoke.js` clean on production; IndexNow accepted the live sitemap's 392 addresses (200). Full regression on the pushed tree ([fd0b067](https://github.com/AndreFelipeRibeiro/red-thread/commit/fd0b067)'s, frozen copy): all 90 check runs clean, plus the accessibility scans in English, Portuguese and dark, with no violations. `qa/smoke.js` clean on staging.

- Milestones (a phase finished, every title seen, a guide finished) play A · Flutter, a Lottie burst from both ends of the toast, in the phase or guide palette. It stays clear of the desktop details drawer.
- `lottie-web` 5.13.0 (pinned; its light build as a chunk of its own) and the two animations are fetched only when a visitor is one title or one essential stop from a milestone, never on the startup path. Until they arrive, the canvas confetti plays as before. Off when Celebrations is off or motion is reduced.
- On phones the toast now stays at the bottom while a sheet is open, so the burst always rises.
- `qa/test-cel.js` covers the Lottie burst on desktop and phone, the layer removing itself, and a visit far from a milestone never fetching the player.
- Not checked: real iPhone Safari, Lighthouse. The small-win animation (C · Star pop) ships in the tree but nothing plays it yet; three tickets will.

## V5 Batch 29 — Findability 11.1: the site's description uses the descriptor

Recorded: 2026-11-26 15:44 EST (-0500). Committed at 15:26 as [56efb5a](https://github.com/AndreFelipeRibeiro/red-thread/commit/56efb5a), pushed to `version/5.0` (V5 staging) at 15:41 and merged to `main` (production) at 15:46 as [c9a868e](https://github.com/AndreFelipeRibeiro/red-thread/commit/c9a868e). redthread.tv serves the new description; IndexNow accepted 392 addresses (200). Full regression on the pushed tree: all 90 check runs clean, plus the accessibility scans with no violations. `qa/smoke.js` clean on staging, which serves the new description.

- The home page's description, link-preview and Twitter description, in English (`index.html`) and Portuguese (`og.defaultSub`), now open with the descriptor Andre picked: "An interactive map of how every Marvel film and series connects."
- A new `site.descriptor` string feeds the WebSite, WebApplication and (new) Organization descriptions in the structured data, and the footer line under every page's crawler text.
- `docs/glossary.md`: the descriptor's row. "Map" is for off-site text only; the canvas stays Connections.
- GitHub's About box got the same line on 2026-11-26 (outside the repo).

## V5 Batch 29 — Standards: phone mockups keep a band above and below the screen

Recorded: 2026-11-26 15:44 EST (-0500). Committed at 15:26 as [fd0b067](https://github.com/AndreFelipeRibeiro/red-thread/commit/fd0b067), pushed to `version/5.0` (V5 staging) at 15:41 and merged to `main` (production) at 15:46 as [c9a868e](https://github.com/AndreFelipeRibeiro/red-thread/commit/c9a868e). Docs only; it shipped with the batch's full regression (90 check runs clean).

- `docs/STANDARDS.md`, Figma: a phone screenshot in any design, promo or marketing file sits in a device frame, with a band above the screen and a band with the home bar below it, so the rounded corners never cut into the app. The model is 1. Social Post's phone (364 px wide, 36 px above, 26 px below, radius 43).
- Applied in the Social file's 3. Launch kit and the Promo file's ★ C · v1 storyboard.


## V5 Batch 28 — Design system releases: named, logged in both files and the repo

Recorded: 2026-11-25 21:58 EST (-0500). Committed at 21:52 as [3128638](https://github.com/AndreFelipeRibeiro/red-thread/commit/3128638) by the design session (Andre approved the process in chat), pushed to `version/5.0` (V5 staging) at 21:53 and merged to `main` (production) at 21:55 as [de954e5](https://github.com/AndreFelipeRibeiro/red-thread/commit/de954e5). Docs and skills only, no app code: the full regression was skipped (ship-batch, "When it can be skipped"), and `qa/smoke.js` is clean on staging and production. IndexNow accepted the live sitemap's 392 addresses (200).

- `docs/design-system-changelog.md` (new): every Design System release and App Screens change, newest first, back to the first library on 2026-11-17. Each Figma file has a Changelog page with the same rows.
- `docs/WORKFLOW.md` "Design system releases": a release is named "DS · YYYY-MM-DD · <short name>", logged before Andre publishes, published with that name and saved as a named version. App Screens is scanned for fill overrides after each update. Archived pages sit below an "--- Archive ---" divider.
- The promote-design skill gains the release step and the scan. In ship-batch, the Figma gate now checks that the release is logged.
- `docs/figma-library.md`: the Changelog and archive pages, and the lesson from the Titles Up next row. `docs/design-tokens.md`: the Typeface collection has one mode, Live · Inter.

## V5 Batch 28 — Docs: the Portuguese addresses in the README, and the labels rule decided

Recorded: 2026-11-25 21:58 EST (-0500). Committed at 21:51 as [7c2135e](https://github.com/AndreFelipeRibeiro/red-thread/commit/7c2135e), pushed to `version/5.0` (V5 staging) at 21:53 and merged to `main` (production) at 21:55 as [de954e5](https://github.com/AndreFelipeRibeiro/red-thread/commit/de954e5). Docs and skills only, no app code: the full regression was skipped (ship-batch, "When it can be skipped"), and `qa/smoke.js` is clean on staging and production. IndexNow accepted the live sitemap's 392 addresses (200).

- `README.md`: a "Portuguese addresses (Findability 6)" entry, covering the `/pt` addresses, the frozen slugs, `hreflang`, the language switch and Brazil's names and date. The sitemap line covers both languages. "Shareable addresses" now says the language goes in as the `/pt` prefix.
- `docs/STANDARDS.md` "Text that doesn't fit": labels and meta lines take one line, then "…", with no shorter strings (Andre: "Use 'Todos os...'"). The guide keeps "Antes de Doutor Destino".

## V5 Batch 27 — Startup loader: the bounce in CSS, no Lottie player

Recorded: 2026-11-25 19:22 EST (-0500). Committed at 19:00 as
[0eae20c](https://github.com/AndreFelipeRibeiro/red-thread/commit/0eae20c) by the Lottie session (Andre approved it there), pushed to `version/5.0` (V5 staging) on 2026-11-25 at 19:15 and merged to `main` (production) on 2026-11-25 at 19:19 as [02c8a23](https://github.com/AndreFelipeRibeiro/red-thread/commit/02c8a23). Full regression on the merged tree ([0eae20c](https://github.com/AndreFelipeRibeiro/red-thread/commit/0eae20c)'s, the tree that was pushed and merged): all 90 check runs clean, plus the accessibility scans in English, Portuguese and dark, with no violations. `qa/test-boot.js`: every loader case passes; its only `!!` is the intentional broken-bundle case. `qa/smoke.js` clean on staging and on production.

- The Bounce animation is now CSS keyframes (`boot-bounce`, `boot-ripple-*` in `src/index.css`), driven by `boot.js`. lottie-web, its 46 KB player and `boot-loader.json` are gone, so nothing downloads beside the bundle while the app loads.
- Reduced motion (Settings or the system) still shows the still pin and the ring.
- Figma: the Startup loader component set (`234:716`) and the App Screens startup frames, published. The set's description changed to "ships as CSS keyframes" and needs a republish.

## V5 Batch 27 — Findability 8 closes: phone speed on staging

Recorded: 2026-11-25 19:22 EST (-0500). The two passes above ([fe74ce4](https://github.com/AndreFelipeRibeiro/red-thread/commit/fe74ce4), [5fe6bb6](https://github.com/AndreFelipeRibeiro/red-thread/commit/5fe6bb6)), with the CSS loader.
- PageSpeed Insights (mobile) on staging, 19:17–19:18: 92, 90 and 93; LCP 2.2, 3.6 and 2.1 s; TBT 40–120 ms; CLS 0–0.01.
- For comparison, production on 2026-11-24 read 81 and 81, with LCP 3.2 and 4.8 s.
- The target (LCP under 2.5 s, 90+) holds on the median and on two runs of three. Google's estimate varies run to run.

## V5 Batch 27 — test-settings: no more intermittent failures under load

Recorded: 2026-11-25 19:22 EST (-0500). Committed on 2026-11-24 at 23:47 as [7cb9afe](https://github.com/AndreFelipeRibeiro/red-thread/commit/7cb9afe), pushed to `version/5.0` (V5 staging) on 2026-11-25 at 19:15 and merged to `main` (production) on 2026-11-25 at 19:19 as [02c8a23](https://github.com/AndreFelipeRibeiro/red-thread/commit/02c8a23). Covered by the full regression above.

- The check, not the app. The card press waited a fixed 700 ms and sometimes landed while the canvas was still moving; it now waits until the card has stopped, and presses once more if nothing opens.
- The slide was sampled frame by frame, which a busy machine skips. It now listens for the panels' `transitionrun` events and the moment Settings leaves.
- Twelve runs in a row were clean, four of them under heavy CPU load. `qa/README.md` "Known noise" explains both causes.

## V5 Batch 27 — Stepper: long titles wrap to two lines, then "…"

Recorded: 2026-11-25 19:22 EST (-0500). Committed at 23:57 on 2026-11-24 as [35b57d2](https://github.com/AndreFelipeRibeiro/red-thread/commit/35b57d2), pushed to `version/5.0` (V5 staging) on 2026-11-25 at 19:15 and merged to `main` (production) on 2026-11-25 at 19:19 as [02c8a23](https://github.com/AndreFelipeRibeiro/red-thread/commit/02c8a23).

- "Your Friendly Neighborhood Spider-Man" and "Seu Amigão da Vizinhança: Homem-Aranha" ran under the stepper's ⋯ and × and past its edge. The title was a button sized to its own text, so its ellipsis never applied.
- Names on the floating cards now take up to two lines, then "…", with the full name on hover (`W_TITLE_2` in `banners.tsx`; Andre's rule): the stepper, the guide dock's next title, and the phone's All titles card.
- New check `test-titlefit`: Peter Parker's 11 stops on desktop and phone, in English and Portuguese.
- Andre waived the Figma gate for this push. The library follows in the Design ticket "Library: two-line names".

## V5 Batch 27 — Findability 6: Portuguese pages at /pt, hreflang, and Brazil's names

Recorded: 2026-11-25 19:22 EST (-0500). Committed at 00:24 as [392036b](https://github.com/AndreFelipeRibeiro/red-thread/commit/392036b), pushed to `version/5.0` (V5 staging) on 2026-11-25 at 19:15 and merged to `main` (production) on 2026-11-25 at 19:19 as [02c8a23](https://github.com/AndreFelipeRibeiro/red-thread/commit/02c8a23). On production: `/pt`, `/pt/titulos/vingadores-doutor-destino` and the other Portuguese pages answer 200 with `lang="pt-BR"`. The sitemap lists 392 addresses, and IndexNow accepted all 392 (200).

- **Addresses:** every page has a Portuguese address in Portuguese words (Andre, 2026-11-24): `/pt`, `/pt/guias`, `/pt/titulos/homem-de-ferro`, `/pt/personagens/peter-parker`. The 192 slugs are frozen in `src/share-card/pt-slugs.ts` (`tools/pt-slugs.mjs` makes new ones).
- **Pages crawlers read:**
  - each Portuguese page is its own copy with `lang="pt-BR"`, `og:locale` pt_BR, and Portuguese title, description, text and JSON-LD;
  - every page in both languages names its twin with `hreflang`;
  - the sitemap carries `xhtml:link` alternates;
  - `middleware.ts` serves `/pt/…`.
- **The app:** a `/pt` address opens it in Portuguese. Addresses and share links follow the language on screen, and switching language moves the address.
- **Brazil's names** (Andre, 2026-11-23): "Vingadores: Doutor Destino" and "*Os Novos Vingadores". The guide is "Antes de Doutor Destino". The English names stay findable (an alias, "Título original: …", JSON-LD `alternateName`).
- **Brazil's release day** for Doomsday, 2026-12-17, in the Portuguese app's dates, countdown and "released".
- New check `test-ptpages`. `test-previews` covers the Portuguese pages. Four checks were updated to the new behavior.
- The Portuguese pages reuse the English preview images for now.

## V5 Batch 27 — Overflow pass: names wrap to two lines, no text runs past its box

Recorded: 2026-11-25 19:22 EST (-0500). Committed at 00:42 as [ac99be1](https://github.com/AndreFelipeRibeiro/red-thread/commit/ac99be1), pushed to `version/5.0` (V5 staging) on 2026-11-25 at 19:15 and merged to `main` (production) on 2026-11-25 at 19:19 as [02c8a23](https://github.com/AndreFelipeRibeiro/red-thread/commit/02c8a23).

- `qa/overflow-audit.js` checked 88 views (every surface, English and Portuguese, 1440, 1024, 375 and 320 px).
  - Before: 6 pieces of text ran past their box, and 28 were cut without "…" (all false positives).
  - Now: 0 and 0. The 184 "…" left are listed on the ticket.
- Follow the thread, the Trail, and the cast list's names now get two lines, then "…".
- The Guides page's date chip on phones takes Brazil's day and a compact form ("17 dez", "Dec 18"), and guides-ui counts to Brazil's day.
- New check `test-overflow`. The rules are in `docs/STANDARDS.md` ("Text that doesn't fit"). The rule for labels is proposed and waits for Andre.

## V5 Batch 27 — Figma records: Char mark

Recorded: 2026-11-25 19:22 EST (-0500). Committed at 00:44 as [366420d](https://github.com/AndreFelipeRibeiro/red-thread/commit/366420d), pushed to `version/5.0` (V5 staging) on 2026-11-25 at 19:15 and merged to `main` (production) on 2026-11-25 at 19:19 as [02c8a23](https://github.com/AndreFelipeRibeiro/red-thread/commit/02c8a23). Docs and Figma tooling only.

- Batch 26's Char mark in the repo's records: its row in `docs/figma-library.md`, its switch noted on the Spatial card, List row and Phone title row rows, and four entries in `tools/figma/components.json`. All four capture from the app.

## V5 Batch 27 — Findability 8 (second pass): supabase-js loads on demand

Recorded: 2026-11-24 21:50 EST (-0500). Committed at 21:17 as
[5fe6bb6](https://github.com/AndreFelipeRibeiro/red-thread/commit/5fe6bb6) and pushed to `version/5.0` (V5 staging) at 21:44, with the startup loader and the Figma records below., and merged to `main` (production) on 2026-11-25 at 19:19 as [02c8a23](https://github.com/AndreFelipeRibeiro/red-thread/commit/02c8a23). Full regression on [4837cef](https://github.com/AndreFelipeRibeiro/red-thread/commit/4837cef)'s app tree, the tree that was pushed (4837cef adds only docs and Figma tooling): all 87 check runs clean, plus the accessibility scans in English, Portuguese and dark, with no violations. `qa/smoke.js` clean on the staging preview.

- A visitor who isn't signed in no longer downloads supabase-js (53 KB from unpkg) before the app can draw. `index.html` replaces its script tag with a small head script that holds the address and hash, and preloads it at once only when a session is saved (the `mcu.auth.v1` keys) or the address carries a Google return (`?code=`, `?error=`).
- `src/supabase-client.ts`: `window.MCU_loadSupabase()` fetches it once and sends `mcu:supabase` when the client is ready or has failed. `src/app/account.tsx` follows the client as it arrives. A guest's Sign in fetches supabase-js first, then goes to Google. A session waiting on it shows "checking" and falls back to guest after 5 s.
- New check `test-signin-lazy`, in the regression. It covers three cases:
  - a guest's load asks unpkg for nothing, and Sign in fetches it once and reaches Supabase's Google authorize;
  - a saved session preloads it;
  - with the CDN down, the app runs as a guest with sync marked unavailable.
- Andre signed in with Google on localhost:8126. A reload kept the session, with supabase-js preloaded. Signing out wasn't tested.
- Local Lighthouse (mobile), alone: 90–91 and LCP 3.5–3.6 s (the first pass: 88–89, 3.7–3.9 s).
- PageSpeed Insights on staging with the startup loader (below), 21:47–21:48: 90, 91 and 86; FCP 1.1 s each time; LCP 3.6, 3.2 and 3.9 s.
  - Locally the loader's player takes back about 0.3–0.4 s of LCP (86–88 with it, 91 without), because it downloads beside the bundle.
  - Findability 8's target (LCP under 2.5 s) isn't met, and the ticket stays open.

## V5 Batch 27 — Startup loader: the pin bounces while the app loads

Recorded: 2026-11-24 21:50 EST (-0500). Committed at 21:27 as
[54f184b](https://github.com/AndreFelipeRibeiro/red-thread/commit/54f184b) by the Lottie session, and pushed to `version/5.0` (V5 staging) at 21:44 in the same push., and merged to `main` (production) on 2026-11-25 at 19:19 as [02c8a23](https://github.com/AndreFelipeRibeiro/red-thread/commit/02c8a23). Covered by the batch's full regression above. `qa/test-boot.js` (not in the regression) passes every loader case on the pushed tree. Its only `!!` is the intentional broken-bundle case.

- "Bounce", made in LottieFiles Creator: the pin from the logo lifts and pushes in with a ripple, a 1.2 s loop (`boot-loader.json`, 4.2 KB). It replaces the startup screen's spinner.
- lottie-web 5.13.0, pinned. Its light SVG build (46 KB gzipped) is served at `/lottie-light.js`, not bundled. `boot.js` fetches it at low priority beside the bundle, and plays the animation once the markup is parsed and the stylesheet has sized the box.
- Reduced motion (Settings or the system), a player that can't load, or a failed start shows the still pin and the ring instead. A player failure never counts as a failed start.
- Andre approved the commit in the Lottie session, and waived the Figma gate for this push. The library and App Screens step follows in its own change, and the ticket stays open until then.

## V5 Batch 27 — Figma records: "Where it leads", the event guide's destination card

Recorded: 2026-11-24 21:50 EST (-0500). Committed at 21:28 as
[4837cef](https://github.com/AndreFelipeRibeiro/red-thread/commit/4837cef) by the Lottie session, and pushed to `version/5.0` at 21:44 in the same push, and merged to `main` (production) on 2026-11-25 at 19:19 as [02c8a23](https://github.com/AndreFelipeRibeiro/red-thread/commit/02c8a23). Docs and Figma tooling only, no app code.

- The repo records of the Design ticket "Library: Where it leads, the event guide's destination card…" (Completed 2026-11-23 without a commit): `docs/figma-library.md`, `docs/design-tokens.md`, and `tools/figma/` components, fingerprint and screens. They had sat uncommitted since then. Andre reviewed them and approved committing them.

## V5 Batch 27 — Findability 8 (first pass): first paint no longer waits on scripts, posters at the size shown

Recorded: 2026-11-24 19:58 EST (-0500). Committed at 19:38 as
[fe74ce4](https://github.com/AndreFelipeRibeiro/red-thread/commit/fe74ce4), pushed to `version/5.0` (V5 staging) at 19:51, and merged to `main` (production) on 2026-11-25 at 19:19 as [02c8a23](https://github.com/AndreFelipeRibeiro/red-thread/commit/02c8a23). Full regression on fe74ce4's tree, the tree that was pushed: all 86 check runs clean, plus the accessibility scans in English, Portuguese and dark. `qa/smoke.js` clean on the staging preview.

- `index.html`: the Google Fonts stylesheet for Bebas Neue and its two preconnects are gone. Nothing has used that face since the Monogram posters (Batch 8), and the stylesheet held up every first paint.
- `index.html`: the classic scripts the bundle reads (`locales/en.js`, `locales/pt-BR.js`, `i18n.js`, supabase-js, `watch-data.js`) are now `defer` in `<head>`. They download at once and no longer stop the startup screen from painting. They still run in the same order before the bundle, which Vite places after them.
- `src/app/poster.tsx`: posters list TMDB's 92/154/185/342 widths with `sizes="auto, 342px"`. A 40 px list thumbnail now loads w92 or w154 instead of w342, about 1.2 MB less on a phone's first screen. A browser without `sizes=auto` keeps the 342 px file, as before.
- PageSpeed Insights, mobile, same evening:
  - Production (Batch 26): 81 and 81; LCP 3.2 s and 4.8 s.
  - Staging: 98, 87 and 86; LCP 0.9, 2.8 and 4.1 s; first paint 0.9–2.8 s.
  - Findability 8's target, LCP under 2.5 s and 90+, isn't met reliably yet, so the ticket stays open.
- Checked headless (Chromium) on phone and desktop, in English and Portuguese: no errors, supabase-js ready before the app, posters at w154 for 40 px rows at 3× and w342 for desktop cards. Not checked on a real phone.

## V5 Batch 26 — Titles and Connections: a quiet marker for who each title is here for

Recorded: 2026-11-24 19:13 EST (-0500). Committed at 17:58 as
[98dba3d](https://github.com/AndreFelipeRibeiro/red-thread/commit/98dba3d), pushed to `version/5.0` (V5 staging) at 19:09 and
merged to `main` (production) at 19:11 as [200baa4](https://github.com/AndreFelipeRibeiro/red-thread/commit/200baa4). Full regression on
[40f5265](https://github.com/AndreFelipeRibeiro/red-thread/commit/40f5265)'s tree, the tree that was pushed: all 86 check runs clean, plus the accessibility scans in English,
Portuguese and dark, with no violations. `qa/smoke.js` clean on the staging preview and on production.

- `CharMark` (`src/app/list-parts.tsx`) replaces the pink match badge: overlapping portraits (up to three) and the name on one muted line, with no box. The typed part is semibold. Rows list every name ("Peter Quill, Peter Parker"; "Peter Parker · Tom Holland" when the actor matched). A card shows the first name, "+1" for more, or only the actor. The tooltip reads "Tom Holland as Peter Parker" (Portuguese: "como").
- `charMarks` (`src/app/app.tsx`) decides what each title shows. A typed search wins over a pick, so the two never show at once. A pick shows the picked character's portrayals with the picked one first, and names the performer only where it isn't the picked one ("Bruce Banner · Edward Norton").
- Desktop and phone rows show the line under the caption. On Connections cards it replaces the year line, so the card keeps its 330 px; before, the badge was cut off there. A title-only match keeps its year.
- Design approved by Andre in chat (v2, v3). Figma: a new Char mark component, and a "Char mark" property on List row, Phone title row and Spatial card, published and Current. App Screens shows it in the Character pinned and Search open frames, Light and Dark. The tokens check is clean.
- QA: the new `test-charmark` covers typed, actor and pick cases on desktop cards and rows, on phone rows, and in Portuguese. Checked live on production: "pete" marks Guardians of the Galaxy "Peter Quill" and Infinity War "Peter Quill, Peter Parker", and the old badge is gone. Not checked on a real iPhone.

## V5 Batch 26 — Connections cards: a series not out yet drops "Series" for its release pill

Recorded: 2026-11-24 19:13 EST (-0500). Committed at 18:57 as
[40f5265](https://github.com/AndreFelipeRibeiro/red-thread/commit/40f5265), pushed to `version/5.0` (V5 staging) at 19:09 and merged to `main`
(production) at 19:11 in [200baa4](https://github.com/AndreFelipeRibeiro/red-thread/commit/200baa4). Covered by the batch's full regression and smoke tests above.

- "2027 Series Coming soon" was 157 px in the card's 144 px line, so the pill ran into the card's right edge (Your Friendly Neighborhood Spider-Man Season 2). `CardText` (`src/app/spatial-card.tsx`) now shows "Series" only for a series that's out. A title not out yet shows its release pill instead, on the canvas cards and the phone's selected card. Rows and details keep "Series". This was Andre's choice.
- The library's Spatial card (`Release=coming`) matches, published and Current. No App Screens frame uses that variant.
- `test-cards` checks that no canvas card's line runs past its padding and that no card shows "Series" beside a release pill, on desktop (dark, light) and the phone canvas. Measured in the dev server, every pill card has at least 37 px to spare on desktop and 34 px on the phone canvas. The phone's selected card wasn't seen on screen, because a tap opens the details.

## V5 Batch 26 — Search: Enter and picking a person on the Guides page lead to Titles

Recorded: 2026-11-24 19:13 EST (-0500). Committed at 14:33 as [bac1920](https://github.com/AndreFelipeRibeiro/red-thread/commit/bac1920) and at 14:56 as
[64b1125](https://github.com/AndreFelipeRibeiro/red-thread/commit/64b1125), pushed to `version/5.0` (V5 staging) at 19:09 and merged to `main` (production) at 19:11
in [200baa4](https://github.com/AndreFelipeRibeiro/red-thread/commit/200baa4). Covered by the batch's full regression and smoke tests above.

- Enter with typed text and no suggestion highlighted did nothing on Guides. `SearchInput` (`src/app/search-suggest.tsx`) now takes an `onSubmit`, and on Guides `submitSearch` opens Titles with the text kept as the filter, on desktop and phone. Elsewhere, Enter behaves as before.
- Picking a person from the suggestions on Guides pinned them but stayed on Guides. `pickPerson` now lands on Titles on their titles (`/characters/peter?view=list`).
- `test-suggest` covers both on desktop and phone. Not checked on a real phone.

## V5 Batch 26 — Findability 16: every listed film gets an image

Recorded: 2026-11-24 19:13 EST (-0500). Committed at 14:33 as [9e22653](https://github.com/AndreFelipeRibeiro/red-thread/commit/9e22653), pushed to `version/5.0`
(V5 staging) at 19:09 and merged to `main` (production) at 19:11 in [200baa4](https://github.com/AndreFelipeRibeiro/red-thread/commit/200baa4). IndexNow accepted the 196 addresses
after the merge.

- Google's Rich Results Test found image-less Movie items on guide and character pages. `work()` in `src/share-card/structured-data.ts` now gives every film or series `image: <site>/og/title/<id>.jpg`, so every list's items have one. Still no `director`: the catalog has no director data, and Google lists it as optional.
- `test-previews` fails any Movie or TVSeries in a page's or index's JSON-LD whose image is missing or names a card the build didn't write.
- The Rich Results Test on `/guides/before-doomsday`, `/characters/peter` and `/titles` is still to be repeated on production.

## V5 Batch 25 — Findability 4: index pages, the home page's links and richer page text

Recorded: 2026-11-24 00:35 EST (-0500). Pushed to `version/5.0` (V5 staging) at 00:32 and merged to
`main` (production); full regression on commit
[20d7e99](https://github.com/AndreFelipeRibeiro/red-thread/commit/20d7e99)'s tree plus the other
agent's uncommitted Figma docs and tools (`7d84f6a`, no app code): all 85 check runs clean;
`qa/smoke.js` clean on the staging preview and on production.

- `/guides` is the Guides tab and `/titles` the Titles list, both ways (`src/share-card/addresses.ts`; on phones the list is the default view, so the address there stays `/`); `/characters` opens the home view. `middleware.ts` serves each index's page, which lists every guide, title or character with a link, and redirects `/?view=guides` and `/?view=list` there (308). The home page's HTML links the three indexes and every guide, so every page is reachable from the home page in plain HTML (Search Console had shown the Doomsday guide with no referring page).
- A title's page text lists the titles it connects to and who connects them; a character's names them in its appearances heading and lists who they share the most titles with. The tab title names the Guides and Titles sections ("Marvel watch guides · Red Thread"), in English and Portuguese. The sitemap lists 196 addresses; `llms.txt` links the indexes.
- Real links inside the rendered app are split to Findability 15 (on phones the names sit inside buttons).
- Verified on staging: the three indexes 200 with their own title and canonical, `/?view=guides` 308 to `/guides`, the app boots there on the Guides tab with no console errors. Locally: desktop English and phone Portuguese tabs and addresses, a title from the list and back. Not checked on a real iPhone.

## V5 Batch 25 — Findability 5: structured data (JSON-LD) on every page

Recorded: 2026-11-24 00:35 EST (-0500). Pushed to `version/5.0` (V5 staging) at 00:32 and merged to
`main` (production), in commit [20d7e99](https://github.com/AndreFelipeRibeiro/red-thread/commit/20d7e99).

- Every page's `<head>` carries one JSON-LD block (`src/share-card/structured-data.ts`): WebSite, Organization and WebApplication on the home page; an ordered list of films and series for a guide or a character; a Movie or TVSeries with its synopsis, runtime and cast for a title; a list for each index page; breadcrumbs on every page but home. No FAQPage (no Q&A to mark up, and Google shows FAQ results only for government and health sites) and no `sameAs` until Red Thread has social profiles.
- test-previews checks every page's block. Google's Rich Results Test not yet run.

## V5 Batch 25 — Findability 13: a favicon Google can show

Recorded: 2026-11-24 00:35 EST (-0500). Pushed to `version/5.0` (V5 staging) at 00:32 and merged to
`main` (production), in commit [20d7e99](https://github.com/AndreFelipeRibeiro/red-thread/commit/20d7e99).

- Google showed the old favicon: it accepts only multiples of 48px, the site had a 64px PNG, and `/favicon.ico` was a 404. `tools/make-icons.js` now also draws `favicon-96.png` and `favicon.ico` (48 and 32px) from the same mark, and `index.html` links both. The tab looks the same. Google updates it on its own schedule after recrawling the home page.

## V5 Batch 25 — Findability 14: IndexNow

Recorded: 2026-11-24 00:35 EST (-0500). Pushed to `version/5.0` (V5 staging) at 00:32 and merged to
`main` (production), in commit [20d7e99](https://github.com/AndreFelipeRibeiro/red-thread/commit/20d7e99).

- `indexnow-key.txt` ships at the root, and `tools/indexnow.js` submits every address in the live sitemap to IndexNow (Bing and others) once production serves the key; the ship-batch skill runs it after each merge to `main`. Run for this batch after the production smoke test.
- Also in the commit: the link previews write to the build's own output folder rather than always `dist`.

## V5 Batch 24 — Findability 3: an address with readable text for every guide, title and character

Recorded: 2026-11-23 22:10 EST (-0500). Pushed to `version/5.0` (V5 staging) at 22:07 and merged to
`main` (production); full regression on the tested tree (`02d31ca`: commit
[39769be](https://github.com/AndreFelipeRibeiro/red-thread/commit/39769be) plus the other agent's
uncommitted Figma docs and tools, no app code): all 85 check runs clean; `qa/smoke.js` clean on
the staging preview and on production.

- Option B1 from the Findability audit (Notion "Findability 0"): `/guides/<id>`, `/titles/<id>` and `/characters/<id>` open the app exactly as `?guide=`, `?title=` and `?char=` did, with no design change. `middleware.ts` serves each page's build-written copy with its own `<title>`, canonical and readable text (a guide's stops and reasons, a title's facts and cast, a character's appearances; `src/share-card/page-text.ts`), which the app's first render replaces. An unknown id gets the home page with a 404.
- Every link shared before redirects (308) to the new address with the rest of the query kept: `/?title=endgame&guide=before-doomsday` becomes `/titles/endgame?guide=before-doomsday`. The app reads and writes the new addresses and shares them (`src/share-card/addresses.ts`, `src/app/app.tsx`, `share.tsx`; analytics still records the old form).
- Two things the deeper paths broke, fixed: `index.html`'s local scripts are root-relative, and HarfBuzz loads `hb.wasm` from the root (`src/share-card/harfbuzz.js`), so the share card works on `/titles/…`.
- Verified on staging with `curl`: pages 200, unknown ids 404, the three old link kinds 308 to the right address, an unknown old id passes through; in the browser, phone and desktop, English and Portuguese, reload, Back and the logo, with no console errors. Not checked on a real iPhone.

## V5 Batch 24 — Findability 1: robots.txt and a sitemap built from the catalog

Recorded: 2026-11-23 22:10 EST (-0500). Pushed to `version/5.0` (V5 staging) at 22:07 and merged to
`main` (production), in commit [39769be](https://github.com/AndreFelipeRibeiro/red-thread/commit/39769be).

- The build writes `robots.txt` (everyone may crawl everything; the search and AI crawlers named; the sitemap and `llms.txt` pointed to) and `sitemap.xml` (the home page and 192 pages; guides dated by their review). `src/share-card/site-files.ts`, `scripts/og-previews.js`.
- Every host but `redthread.tv` answers `X-Robots-Tag: noindex` (`vercel.json` for files, `middleware.ts` for pages), so staging and previews never compete with production. Verified on staging.

## V5 Batch 24 — Findability 2: the tab title follows what's open

Recorded: 2026-11-23 22:10 EST (-0500). Pushed to `version/5.0` (V5 staging) at 22:07 and merged to
`main` (production), in commit [39769be](https://github.com/AndreFelipeRibeiro/red-thread/commit/39769be).

- The tab title names the open title, guide or character in the visitor's language ("Iron Man (2008) · Red Thread"), and the home page has a descriptive title in English and Portuguese (`page.homeTitle`). Checked by test-previews and on staging.

## V5 Batch 24 — Findability 7: llms.txt and llms-full.txt from the catalog

Recorded: 2026-11-23 22:10 EST (-0500). Pushed to `version/5.0` (V5 staging) at 22:07 and merged to
`main` (production), in commit [39769be](https://github.com/AndreFelipeRibeiro/red-thread/commit/39769be).

- `llms.txt` (what Red Thread is, then every guide, title and character at its address) and `llms-full.txt` (every guide's stops in order with why each matters), in the llmstxt.org format. No major assistant says it reads them; the pages themselves are the main fix.

## V5 Batch 23 — Before Doomsday: the twelve stops the major watch guides agree on

Recorded: 2026-11-23 15:31 EST (-0500). Pushed to `version/5.0` (V5 staging) at 15:29 and merged to
`main` (production); full regression on `cabe998`'s tree (`6c54999`): the first run 81 of 85
check runs clean while the machine was overloaded (load average about 21: test-promo,
test-threads, test-settings and test-micro, which then passed one at a time), the second run
all 85 check runs clean; `qa/smoke.js` clean on the staging preview and on production.

- Andre asked why the Doomsday guide had Endgame but not Infinity War, then asked for Loki's first season, Deadpool & Wolverine (Fox's X-Men, whom Doomsday brings back), and, after comparing Rotten Tomatoes' and IMDb's guides and Google's overview, No Way Home and Multiverse of Madness in place of Quantumania. Twelve stops in release order: Infinity War, Endgame, Loki, Shang-Chi, No Way Home, Multiverse of Madness, Wakanda Forever, Loki Season 2, Deadpool & Wolverine, Brave New World, Thunderbolts*, The Fantastic Four: First Steps; about 33 h 30 min; "Twelve films and series" / "Doze filmes e séries"; reasons in English and Portuguese. `src/data/guides.ts`.
- The checks that list or count the guide's stops follow it: test-promo, test-skip, test-countdown, test-herodone, test-guidemode, test-partof, test-flyin, test-guidecanvas and test-ctafit. The guide's link preview now draws twelve stops in the longer layout from Batch 22. Commit [cabe998](https://github.com/AndreFelipeRibeiro/red-thread/commit/cabe998).
- Figma: the Design System's guide promos and Welcome dialog (published), App Screens' Guides hero and Before Doomsday page, the OG long frame (now Thor, since Doomsday moved to the longer layout) and the "06 · Live" social post.
- Limits: test-ringfocus, outside the regression, crashes on a phone tap here as on Batch 22's code. The Promo Videos file's eight-stop rounds are out of date (the Library session's ticket).

## V5 Batch 22 — Guide link previews fit up to 14 stops; The Infinity Saga takes 12

Recorded: 2026-11-23 13:22 EST (-0500). Pushed to `version/5.0` (V5 staging) at 13:20 and merged to
`main` (production); full regression on `e293da0`'s tree (`bfebe1d`): the first run 84 of 85
check runs clean, test-settings failing once ("Spatial card click with Settings open"; then 11 of
11 clean alone and four at a time; Backlog ticket), the second run all 85 check runs clean;
`qa/smoke.js` clean on the staging preview and on production.

- A guide's link preview had room for ten stops, so The Infinity Saga couldn't take Age of Ultron and Doctor Strange. From 11 stops, the long layout's climb is now cut into more, smaller steps (posters, steps and nodes scale by 8 ÷ (stops − 1); the last small poster keeps the long layout's right edge), and `MAX_STOPS` is 14. Designed in Figma (Social Media and OG link preview, "OG · Guide · longer (11 to 14 stops)" `139:184`) and approved by Andre in chat. `src/share-card/link-cards.ts`, `src/share-card/previews.ts`; `docs/decisions.md`.
- The Infinity Saga adds Age of Ultron (after Guardians of the Galaxy) and Doctor Strange (after Civil War) as essential stops, with reasons in English and Portuguese: 12 stops, about 27 h 30 min, "The twelve films" / "Os doze filmes". `src/data/guides.ts`.
- test-previews lays a guide out at 3 to 14 stops, with and without a release, and checks every poster stays clear of the copy column, inside the image and climbing, and that a guide with more than ten stops exists; test-guidemode and test-promo expect the saga's 12 stops. Compared the build's 12-stop render with the Figma frame. Commit [e293da0](https://github.com/AndreFelipeRibeiro/red-thread/commit/e293da0).
- Figma: the short and long preview frames now show a real guide of their layout (Guardians of the Galaxy; Before Doomsday with eight stops and its date chip), the "06 · Live" social post says eight films and series with re-captured phone screens, and The Infinity Saga's Guide card says 12 stops in the Design System (published) and App Screens.
- Limits: past 14 stops the build still fails; a longer guide needs a new design. Not checked in a real WhatsApp or iMessage card.

## V5 Batch 22 — test-camera: try the next card when A's ring is out of reach

Recorded: 2026-11-23 13:22 EST (-0500). Pushed to `version/5.0` (V5 staging) at 13:20 and merged to
`main` (production); full regression on `e293da0`'s tree (`bfebe1d`): the first run 84 of 85
check runs clean, test-settings failing once ("Spatial card click with Settings open"; then 11 of
11 clean alone and four at a time; Backlog ticket), the second run all 85 check runs clean;
`qa/smoke.js` clean on the staging preview and on production.

- "A -> B: no ring card could be clicked" failed about one run in three under load, on production's code too. Card A is the one nearest the centre after the scripted pan, which lands a few hundred pixels differently under load; a title with a small ring (Eyes of Wakanda, Marvel Zombies) could leave every connected card outside the clickable area. The step now closes that A and tries the next card out from the centre, up to four, and names each one passed over in `ringClickAttempts`. `qa/test-camera.js`; `qa/README.md`, Known noise. Commit [eae7a55](https://github.com/AndreFelipeRibeiro/red-thread/commit/eae7a55).
- 12 of 12 runs clean, four at a time; four needed the next A. Iron Man 3 in Wonder Man's ring sometimes keeps moving under the pointer three times running; the README says to look at the app if that grows.

## V5 Batch 22 — Guide promo: a long title never overflows the Continue button

Recorded: 2026-11-23 13:22 EST (-0500). Pushed to `version/5.0` (V5 staging) at 13:20 and merged to
`main` (production); full regression on `e293da0`'s tree (`bfebe1d`): the first run 84 of 85
check runs clean, test-settings failing once ("Spatial card click with Settings open"; then 11 of
11 clean alone and four at a time; Backlog ticket), the second run all 85 check runs clean;
`qa/smoke.js` clean on the staging preview and on production.

- On a phone, the promo's "Continue: Shang-Chi and the Legend of the Ten Rings" ran past both edges of the button (Andre's screenshot from production). The label now wraps, balanced, up to three lines, then an ellipsis; the button grows with it. `src/app/guides-ui.tsx`; `MCU_GUIDE.coverName` exposes the promo's short-name rule.
- qa/test-ctafit.js (new) puts the Continue label of every catalog title, at full length and as the promo shortens it, plus a 60-letter word, into the real button at 320px, 390px and desktop, in English and Portuguese: nothing shows outside the button, and every real label fits in three lines. It fails against the old button classes. Looked at 390px English and 320px Portuguese. Commit [97479fc](https://github.com/AndreFelipeRibeiro/red-thread/commit/97479fc).
- Limits: not checked on a real iPhone or in Instagram's in-app browser.

## V5 Batch 21 — Guides: the dropped optional stops that carry the story come back

Recorded: 2026-11-22 23:59 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression on `6abb2db`'s tree: 83 of 84 runs clean, the one failure
test-guidemode expecting the Doomsday guide's old five stops (updated in `6d460bb`, re-run clean;
nothing else changed); `qa/smoke.js` clean on the staging preview and on production.

- Andre asked why Black Panther: Wakanda Forever wasn't in the Doomsday guide: it was an optional stop until Batch 9 removed all 43 optional stops (2026-11-16). He asked for it back, and for a pass on every guide. 17 return as essential stops, in release order, with reasons in both languages: Before Doomsday gains Shang-Chi, Wakanda Forever and Quantumania (eight stops, "Eight films and series"); The Avengers, Civil War; Captain America, Age of Ultron; Thor and Loki, The Dark World; Hulk, The Incredible Hulk; Ant-Man, Civil War; Captain Marvel, WandaVision; Guardians, Endgame; Thunderbolts*, The Winter Soldier, Ant-Man and the Wasp and Hawkeye; The next generation, Quantumania and Agatha All Along; Before Secret Wars, No Way Home. Cameos, alternate realities and anthologies stay out; the ticket lists each. `src/data/guides.ts`. test-promo, test-skip, test-countdown, test-herodone and test-guidemode follow the eight-stop guide. Looked at the Guides hero with eight stops on desktop and phone. Commit [6d460bb](https://github.com/AndreFelipeRibeiro/red-thread/commit/6d460bb).
- Limits: The Infinity Saga stays at ten (Andre's choice): its link preview fits ten, so Age of Ultron and Doctor Strange wait for a longer layout (Design ticket). App Screens still draws the Doomsday guide with five stops and Thor with six.

## V5 Batch 21 — Guide complete v2 in code: the card's seen mark, Guide complete said once

Recorded: 2026-11-22 23:59 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression on `6abb2db`'s tree: 83 of 84 runs clean, the one failure
test-guidemode expecting the Doomsday guide's old five stops (updated in `6d460bb`, re-run clean;
nothing else changed); `qa/smoke.js` clean on the staging preview and on production.

- A completed guide card shows the seen mark (16px, seen fill, a 10px check) before "All N seen"; a completed guide's header without a done line reads only "You've seen every essential stop.", one with a done line keeps it. `src/app/guides-ui.tsx`; new `qa/test-guidedone.js` (card light and dark; header desktop and phone, English and Portuguese). The components check on the Complete entries: Guide card, Guide header and Phone guide header agree with Figma. Commit [ae58b57](https://github.com/AndreFelipeRibeiro/red-thread/commit/ae58b57).
- Limits: not checked on a real iPhone.

## V5 Batch 21 — Library states: the Complete variants in the docs and the Figma checks

Recorded: 2026-11-22 23:59 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression on `6abb2db`'s tree: 83 of 84 runs clean, the one failure
test-guidemode expecting the Doomsday guide's old five stops (updated in `6d460bb`, re-run clean;
nothing else changed); `qa/smoke.js` clean on the staging preview and on production.

- `docs/figma-library.md` and `tools/figma/` list the Complete variants of Guide card, Guide header and Phone guide header, the Seen guide stops, and App Screens' completed Thor guide page (published 2026-11-21, every set Current). Docs and tools only. Commit [2a422b2](https://github.com/AndreFelipeRibeiro/red-thread/commit/2a422b2).
- Limits: the Design ticket stays at Awaiting review for Andre's flags.

## V5 Batch 21 — Guides page hero: green when the guide is complete, in the release's lead-up

Recorded: 2026-11-22 23:59 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression on `6abb2db`'s tree: 83 of 84 runs clean, the one failure
test-guidemode expecting the Doomsday guide's old five stops (updated in `6d460bb`, re-run clean;
nothing else changed); `qa/smoke.js` clean on the staging preview and on production.

- A completed guide leading to a release in the next 60 days stays the hero until release day: "Guide complete · Dec 18", its done line, a green bar, no Mark seen; on desktop the release takes the big slot with a Watchlist button, on phones every stop is a small seen poster. `src/app/guides-ui.tsx`; new `qa/test-herodone.js`. Commit [5116543](https://github.com/AndreFelipeRibeiro/red-thread/commit/5116543).
- Limits: not checked on a real iPhone.

## V5 Batch 21 — Up next row: its tint and pill on the brand tokens

Recorded: 2026-11-22 23:59 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression on `6abb2db`'s tree: 83 of 84 runs clean, the one failure
test-guidemode expecting the Doomsday guide's old five stops (updated in `6d460bb`, re-run clean;
nothing else changed); `qa/smoke.js` clean on the staging preview and on production.

- The desktop List's Up next row uses `--brand-tint` and `--brand-tint-strong`, and its pill `--brand-border`, `--brand-tint` and `--brand-text`, instead of untokened brand mixes. `src/app/desktop-list.tsx`. Commit [c95cb50](https://github.com/AndreFelipeRibeiro/red-thread/commit/c95cb50).

## V5 Batch 21 — QA before a push: a run history, a frozen copy, and when the regression can be skipped

Recorded: 2026-11-22 23:59 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression on `6abb2db`'s tree: 83 of 84 runs clean, the one failure
test-guidemode expecting the Doomsday guide's old five stops (updated in `6d460bb`, re-run clean;
nothing else changed); `qa/smoke.js` clean on the staging preview and on production.

- `qa/run.js` logs every run and failing check to `qa/history.log`; `qa/regress-frozen.sh` runs the full regression on a frozen copy; the ship-batch skill and AGENTS.md say when a push with no app code, or a merge of a tree staging passed, runs the smoke test only. Commit [e7c8385](https://github.com/AndreFelipeRibeiro/red-thread/commit/e7c8385).
- Limits: test-camera fails about one run in three under load, on `main` too ("no ring card could be clicked"): a Maintenance ticket.

## V5 Batch 21 — One rulebook everywhere: the last rules from chat, in the repo

Recorded: 2026-11-22 23:59 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression on `6abb2db`'s tree: 83 of 84 runs clean, the one failure
test-guidemode expecting the Doomsday guide's old five stops (updated in `6d460bb`, re-run clean;
nothing else changed); `qa/smoke.js` clean on the staging preview and on production.

- The last two standing rules kept only in chat move into AGENTS.md and `docs/STANDARDS.md`. Docs only. Commit [c93192c](https://github.com/AndreFelipeRibeiro/red-thread/commit/c93192c).

## V5 Batch 21 — Calendar log: bold subjects linked to tickets, real times, CHANGELOG notes

Recorded: 2026-11-22 23:59 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression on `6abb2db`'s tree: 83 of 84 runs clean, the one failure
test-guidemode expecting the Doomsday guide's old five stops (updated in `6d460bb`, re-run clean;
nothing else changed); `qa/smoke.js` clean on the staging preview and on production.

- The calendar log's events get bold subjects linked to their tickets and real times over Andre's placeholders, and the ship-batch skill says what the CHANGELOG notes. Docs and skills only. Commit [a1fd53c](https://github.com/AndreFelipeRibeiro/red-thread/commit/a1fd53c).

## V5 Batch 21 — Hotfix: the Doomsday guide offered once a day until the film opens

Recorded: 2026-11-22 23:09 EST (-0500). Pushed to `main` (production) as a hotfix and merged
into `version/5.0`; full regression 82 of 82 runs clean on the hotfix tree; `qa/smoke.js` clean
on production.

- Andre saw redthread.tv offer The Infinity Saga essentials on his phone, and asked for the Doomsday guide to be pushed until the film is out; he chose once a day. Each guide had been offered once per device, so after a visitor closed Doomsday's offer the next visit fell to the next pick (the animated series' guide, also inside its 60 days, or the Infinity Saga). Now the guide for the soonest release in the next 60 days is offered once a day (`mcu.promoted.v1` keeps `<id>@<date>`, replacing the same guide's earlier day) until release day, and while it is unfinished no other guide is offered; the caught-up moment and the order after the lead-up are unchanged. `src/app/guides-ui.tsx` `promotion()`; `qa/test-promo.js` covers the same day, the next day and the order after the lead-up; README's rule updated. Commit [8d4b57f](https://github.com/AndreFelipeRibeiro/red-thread/commit/8d4b57f) (2026-11-22 23:01:12 EST).
- Verified on production in a phone-sized headless browser: a returning visitor whose device had already been offered Doomsday under the old rule gets it again, and nothing more the same day. Limits: not checked on a real iPhone or in Instagram's browser; a visitor who finishes Doomsday's guide is offered the next release's guide daily (the animated series', Jan 13), with Doomsday's caught-up moment on a later visit that day (the same order as before the hotfix).

## V5 Batch 20 — Pilot fixes: the playbook gaps the first run through the loop found

Recorded: 2026-11-21 15:07 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `e0e3233` (the commits after it
change the CHANGELOG only); `qa/smoke.js` clean on the staging preview and on production.

- The Pilot took Titles headings (Development) and Library states (Design) through the loop. Its fixes: a ticket Andre has approved counts as done for another's "Before you start" (AGENTS.md); a record ticket doesn't count toward one ticket at a time (close-ticket); docs/WORKFLOW.md, "The paper trail", gets a longer short name when a title is unclear, names for state frames, "Drafts of a library change" (a Drafts page in the Design System, the components check before approval, variants at promotion) and chat approvals recorded in the Trail; the figma-components skill re-reads only fixed components; `tools/figma/build.js`'s header no longer names a missing `call.mjs`; the skills' links to `docs/` now resolve (`../../../docs/`). Library states: `docs/figma-library.md` lists the Guide card and Guide promo sets (State) and the List row's Up next property, and `tools/figma/components.json` covers the three new states (21 entries). Docs and tools only. Commit [e0e3233](https://github.com/AndreFelipeRibeiro/red-thread/commit/e0e3233).
- Limits: the Pilot ticket stays open until the batch reaches production; finding 8 (the Up next row's untokened brand mixes) is its own Backlog ticket.

## V5 Batch 20 — Titles headings: a phase-color dot, the name in the foreground, a quieter count

Recorded: 2026-11-21 15:07 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `e0e3233` (the commits after it
change the CHANGELOG only); `qa/smoke.js` clean on the staging preview and on production.

- Titles' phase headings, on the desktop List and the phone, show a small dot in the phase color, the phase name in the foreground, and the "4/6" count after it in regular weight, muted and a step smaller. Era headings get no dot. It matches the library's Phase header and Phone phase header, which production had drifted from on 2026-11-16 (Batch 10). `src/app/desktop-list.tsx` `GroupHeader`. Checked on the dev server at desktop and phone sizes, English and Portuguese; the 13 checks for the file clean (test-progress, test-dlist, test-contrast, test-typescale among them). Commit [f07299c](https://github.com/AndreFelipeRibeiro/red-thread/commit/f07299c).
- Limits: the count missing from Andre's local screenshot wasn't reproduced (it hides only during a search or with a character pinned, as in production); dark mode checked only by test-contrast; not checked on a real iPhone.

## V5 Batch 20 — Slim AGENTS.md: a short core, a standards doc and four procedure skills

Recorded: 2026-11-21 15:07 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `e0e3233` (the commits after it
change the CHANGELOG only); `qa/smoke.js` clean on the staging preview and on production.

- AGENTS.md goes from 893 lines to a 385-line core every session reads; the stack, design, accessibility, Figma, design system, translated text and released versions move verbatim to `docs/STANDARDS.md`, and the repeated procedures to skills in `.claude/skills/`: ship-batch, close-ticket, log-session and promote-design. Docs only. Commit [1b11d60](https://github.com/AndreFelipeRibeiro/red-thread/commit/1b11d60).

## V5 Batch 20 — One rulebook everywhere (repo half): the rules memory held, in AGENTS.md

Recorded: 2026-11-21 15:07 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `e0e3233` (the commits after it
change the CHANGELOG only); `qa/smoke.js` clean on the staging preview and on production.

- The three standing rules Claude Code's memory held only in part are now in AGENTS.md: the full regression only before a push (and how to run it on a frozen copy), new Figma files straight into the AFR folder, and the logo on dark footage (the pin stays red). Memory keeps preferences only. Docs only. Commit [02ad53e](https://github.com/AndreFelipeRibeiro/red-thread/commit/02ad53e).
- Limits: the core-rules doc in the claude.ai Project (the chat side) is still to do; the ticket stays open for it.

## V5 Batch 20 — Logging for every track: a calendar event and a close for every session

Recorded: 2026-11-21 15:07 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `e0e3233` (the commits after it
change the CHANGELOG only); `qa/smoke.js` clean on the staging preview and on production.

- docs/WORKFLOW.md, "Logging by track": one purple calendar event per session on every track (at the push for Development and repo Ops, at Andre's approval for Design, Marketing and Notion-only Ops), real times, no overlaps (an overlapping session joins the existing event), tickets with no commit closing on approval, and recap labels by Type. Docs only. Commit [acc2fe1](https://github.com/AndreFelipeRibeiro/red-thread/commit/acc2fe1).

## V5 Batch 20 — Figma ⇄ code check 2/2: components and App Screens

Recorded: 2026-11-21 15:07 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `e0e3233` (the commits after it
change the CHANGELOG only); `qa/smoke.js` clean on the staging preview and on production.

- "Check components against the app": each entry of `tools/figma/components.json` read from the running app and from the Design System into the same fingerprint and compared (`components-capture.mjs`, `components-dump.js`, `components-fingerprint.mjs`, `components-check.mjs`); App Screens' frames checked for current library instances only (`screens-dump.js`, `screens-check.mjs`) and screenshotted beside the app (`screens-capture.mjs`). The figma-components skill is the procedure. Development tools only; nothing in the app loads them. Commit [88bf8a4](https://github.com/AndreFelipeRibeiro/red-thread/commit/88bf8a4).

## V5 Batch 20 — Figma ⇄ code check 1/2: tokens

Recorded: 2026-11-21 15:07 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `e0e3233` (the commits after it
change the CHANGELOG only); `qa/smoke.js` clean on the staging preview and on production.

- "Check tokens against Figma" and "sync tokens from Figma": `tools/figma/tokens-dump.js` reads the Design System's variables, effect styles and text styles in one call, and `tools/figma/tokens-check.mjs` compares them with `src/index.css` and `docs/design-tokens.md` (modes mapped, aliases followed, `color-mix()` and `calc()` worked out as the browser does; colors within 1/255 of Chrome on all 146 opaque tokens). The figma-tokens skill is the procedure; `.gitignore` now shares `.claude/skills/`. Commit [5757346](https://github.com/AndreFelipeRibeiro/red-thread/commit/5757346).

## V5 Batch 20 — Shipping a batch: a Figma gate before every push

Recorded: 2026-11-21 15:07 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `e0e3233` (the commits after it
change the CHANGELOG only); `qa/smoke.js` clean on the staging preview and on production.

- A new step before every push: for each ticket that changes how something looks, the library and App Screens are updated, Andre has published and each changed asset reads Current, and the tokens match Figma; a ticket that fails doesn't ship. Closing a ticket whose design shipped also archives its explorations. Docs only. Commit [931b2c5](https://github.com/AndreFelipeRibeiro/red-thread/commit/931b2c5).

## V5 Batch 20 — Paper trail: a Trail section on every designed ticket, and names for its work

Recorded: 2026-11-21 15:07 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `e0e3233` (the commits after it
change the CHANGELOG only); `qa/smoke.js` clean on the staging preview and on production.

- A `## Trail` section on every ticket that goes through Explore or Design, one line per stage; names that start with the ticket's short name across Claude Design, Figma Explorations and named versions; links straight to the picked artboard; the ticket's Figma field holds only the selected frame. Docs only. Commit [337bc4f](https://github.com/AndreFelipeRibeiro/red-thread/commit/337bc4f).

## V5 Batch 20 — Backlog fields: Design approved, Track, and a naming pass

Recorded: 2026-11-21 15:07 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `e0e3233` (the commits after it
change the CHANGELOG only); `qa/smoke.js` clean on the staging preview and on production.

- AGENTS.md and the playbook follow the Notion master backlog's new fields: a Design approved status beside Ship approved (renamed from Approved), a Track field (Development, Design, Marketing, Ops) with only tickets that ship as a commit taking a Batch, Type renamed to stop repeating Track, and a By track board in place of the Queue view. Docs only. Commit [f0cf9b7](https://github.com/AndreFelipeRibeiro/red-thread/commit/f0cf9b7).

## V5 Batch 20 — Workflow playbook: docs/WORKFLOW.md, the loop from idea to production

Recorded: 2026-11-21 15:07 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `e0e3233` (the commits after it
change the CHANGELOG only); `qa/smoke.js` clean on the staging preview and on production.

- `docs/WORKFLOW.md`: the nine stages from Idea to Log in Andre's wording, what each produces and where it lives, the tracks, batches (only what ships as a commit), approvals, who does what on each surface, and where work lives. AGENTS.md links to it as the source of truth for the process. Docs only. Commit [3b583e2](https://github.com/AndreFelipeRibeiro/red-thread/commit/3b583e2).

## V5 Batch 19 — Link previews: redesigned to match the app, with real posters

Recorded: 2026-11-20 07:43 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `dbca421` (the commits after
it change the CHANGELOG only); `qa/smoke.js` clean on the staging preview and on production.

- The link preview images for the home page, every title, character and guide (193) are redrawn from the Figma templates (Launch carousel file, "OG · Link previews"): light, on the app's canvas, with the real logo and the real posters (`src/share-card/link-cards.ts`). Titles and the home page show Spatial cards joined by their shared characters' threads; guides climb the red thread to a larger last poster, an event guide's with its date ("Dec 18"); characters show the actor's portrait and their titles strung on their own thread. The build fetches the posters and portraits from TMDB's image CDN, and a missing image fails the build. The images are now JPEG (`/og/<kind>/<id>.jpg`, via `jpeg-js` 0.4.4, a new pinned dev dependency), the largest 150 KB, under WhatsApp's 300 KB; the old `.png` addresses redirect. `qa/test-previews.js` updated. Commit [dbca421](https://github.com/AndreFelipeRibeiro/red-thread/commit/dbca421).
- Limits: LinkedIn's Post Inspector and paste checks in X, Threads and iMessage are still to do on production.

## V5 Batch 18 — Guides: a live countdown to the release

Recorded: 2026-11-19 19:28 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `a35e629`
(the commits after it change the CHANGELOG only); `qa/smoke.js` clean on
the staging preview and on production.

- Every dated guide counts down to its release at local midnight, "29d 04h 12m 37s" (`src/app/countdown.tsx`): in the guide header (desktop after See connections behind a divider, under the buttons when the row runs out of room; phones after the progress, under "Until {title} · {date}") and in the Guides hero (beside About this guide; phones under the progress). The seconds are brand red while the guide is in progress and green once it is complete; the last day drops the days; release day reads "In theaters today" ("Streaming today" for a series); the day after it is gone. Only a changed digit rolls, in place with Reduce motion; screen readers get one line that changes once a day. The eyebrow and the hero kicker drop "· 29 days to go". On phones "Mark N more seen" joins the actions row. New tokens `--fs-ticker`, `text-ticker`, `text-ticker-unit`; Portuguese units "min". Figma: Countdown `104:701`. `qa/test-countdown.js`. Commit [fb4d62e](https://github.com/AndreFelipeRibeiro/red-thread/commit/fb4d62e).
- Limits: not checked on a real iPhone; "Streaming today" untested (no guide leads to a series yet).

## V5 Batch 18 — Catalog audit: current posters and season posters

Recorded: 2026-11-19 19:28 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `a35e629`
(the commits after it change the CHANGELOG only); `qa/smoke.js` clean on
the staging preview and on production.

- All 64 titles checked against TMDB (wiring, links, release dates, type, runtimes, episodes, TMDB ids, posters at both sizes); no data errors. Andre's choices: Endgame, Brand New Day and VisionQuest move to TMDB's current posters, and Loki, What If…? (seasons 2 and 3), Daredevil: Born Again and Your Friendly Neighborhood Spider-Man season 2 get their own season posters; poster colors rerun for those eight. Commit [1a8a679](https://github.com/AndreFelipeRibeiro/red-thread/commit/1a8a679).

## V5 Batch 18 — Figma library upkeep

Recorded: 2026-11-19 19:28 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `a35e629`
(the commits after it change the CHANGELOG only); `qa/smoke.js` clean on
the staging preview and on production.

- AGENTS.md "Keeping the library whole" and docs/figma-library.md "Upkeep": screens use only library instances (posters through the Poster set `100:696`, nested in every component), approved designs are promoted into the library and App Screens before their code ships, retired components sit in a Retired section, explorations are archived once a direction ships, and a file open during a publish is reopened before Update all. App Screens' 256 posters are linked to the Poster set. Docs only. Commit [a35e629](https://github.com/AndreFelipeRibeiro/red-thread/commit/a35e629).

## V5 Batch 18 — Figma: the Welcome and About dialogs match the live app

Recorded: 2026-11-19 19:28 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 82 of 82 runs clean on `a35e629`
(the commits after it change the CHANGELOG only); `qa/smoke.js` clean on
the staging preview and on production.

- The library's About dialog (`119:1765`, Kind × Device) is rebuilt from the live app with `tools/figma`; the old Welcome dialog is retired. Docs row only. Commit [a35e629](https://github.com/AndreFelipeRibeiro/red-thread/commit/a35e629).

## V5 Batch 17 — Character view: one view, their titles in a row

Recorded: 2026-11-18 14:52 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 78 of 81 runs clean on `90ae87c`
(test-threads was killed under full load, test-settings' and test-segpill's
slide timings missed under full load; each clean on three solo reruns;
`32d7770` after it changes docs only).

- A person picked from a cast pins them: their titles in one row in the current order, the details of the title they were picked from kept in the panel; the photo badge opens their trail, × unpins. The thread is drawn plain in that row. `qa/test-charview.js`. Commit [91cb43b](https://github.com/AndreFelipeRibeiro/red-thread/commit/91cb43b).

## V5 Batch 17 — The pinned character's card

Recorded: 2026-11-18 14:52 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 78 of 81 runs clean on `90ae87c`
(test-threads was killed under full load, test-settings' and test-segpill's
slide timings missed under full load; each clean on three solo reruns;
`32d7770` after it changes docs only).

- `src/app/char-card.tsx` replaces the full-width banner (desktop) and the pill (phones): the title's poster with the character's photo, "Thor · 2 of 11" over its name, the progress with ‹ › and a ⋯ menu (who plays them, the curated path, Show all titles, Share). Top right on desktop, docked above the bottom bar on phones. Figma: Character card `81:729`; Screens frames updated, desktop and phone. Commit [91cb43b](https://github.com/AndreFelipeRibeiro/red-thread/commit/91cb43b).
- Limits: the phone ⋯ menu is a dropdown, not a sheet; not checked on a real iPhone.

## V5 Batch 17 — First-use hints

Recorded: 2026-11-18 14:52 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 78 of 81 runs clean on `90ae87c`
(test-threads was killed under full load, test-settings' and test-segpill's
slide timings missed under full load; each clean on three solo reruns;
`32d7770` after it changes docs only).

- `src/app/hints.tsx`: Connections, the character view and guides explained the first time they're used, in red bubbles. `qa/test-hints.js`. Commit [91cb43b](https://github.com/AndreFelipeRibeiro/red-thread/commit/91cb43b).

## V5 Batch 17 — Keyboard shortcuts

Recorded: 2026-11-18 14:52 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 78 of 81 runs clean on `90ae87c`
(test-threads was killed under full load, test-settings' and test-segpill's
slide timings missed under full load; each clean on three solo reruns;
`32d7770` after it changes docs only).

- `src/app/shortcuts.tsx`: single keys for sections, views, sorts and status, with a visible list; the Theme lab moves to Shift+T. `qa/test-keys.js`. Commit [91cb43b](https://github.com/AndreFelipeRibeiro/red-thread/commit/91cb43b).

## V5 Batch 17 — Guides: See connections

Recorded: 2026-11-18 14:52 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 78 of 81 runs clean on `90ae87c`
(test-threads was killed under full load, test-settings' and test-segpill's
slide timings missed under full load; each clean on three solo reruns;
`32d7770` after it changes docs only).

- A guide's page has See connections beside Following and Share: it opens the guide on Connections (desktop: its card and next stop's details; phones: its dock). Back doesn't return to the guide page, as the Connections tab never adds history. `qa/test-guidecanvas.js`. Commit [91cb43b](https://github.com/AndreFelipeRibeiro/red-thread/commit/91cb43b).

## V5 Batch 17 — Spatial: one landing for every strip

Recorded: 2026-11-18 14:52 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 78 of 81 runs clean on `90ae87c`
(test-threads was killed under full load, test-settings' and test-segpill's
slide timings missed under full load; each clean on three solo reruns;
`32d7770` after it changes docs only).

- A pinned character's row and a guide's route fly out to the whole strip, then in to their anchor; every landing and step uses one zoom (`landScale`: about 2.5 titles across on phones, 7.5 on desktop), retiring the 60% steps and 85% guide landing. Shared links fly too. `qa/test-flyin.js`. Commit [91cb43b](https://github.com/AndreFelipeRibeiro/red-thread/commit/91cb43b).

## V5 Batch 17 — Up next's outline follows the open strip

Recorded: 2026-11-18 14:52 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 78 of 81 runs clean on `90ae87c`
(test-threads was killed under full load, test-settings' and test-segpill's
slide timings missed under full load; each clean on three solo reruns;
`32d7770` after it changes docs only).

- Follow the thread outlines its own first unseen title instead of All titles' (a followed guide's next stop); pins and guides were already scoped. Desktop only. `qa/test-threadup.js`. Commit [91cb43b](https://github.com/AndreFelipeRibeiro/red-thread/commit/91cb43b).

## V5 Batch 17 — Steppers: tap a dash to jump

Recorded: 2026-11-18 14:52 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 78 of 81 runs clean on `90ae87c`
(test-threads was killed under full load, test-settings' and test-segpill's
slide timings missed under full load; each clean on three solo reruns;
`32d7770` after it changes docs only).

- On the character's and a guide's cards each dash jumps to its title, as ‹ › would; 16px press targets, hover names the title, out of the tab order. The meters speak as one hidden line, since buttons can't sit inside an image (axe, nested-interactive). `qa/test-segjump.js`. Commits [91cb43b](https://github.com/AndreFelipeRibeiro/red-thread/commit/91cb43b), [658e6c9](https://github.com/AndreFelipeRibeiro/red-thread/commit/658e6c9).

## V5 Batch 17 — Guide line: the character threads among its stops

Recorded: 2026-11-18 14:52 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 78 of 81 runs clean on `90ae87c`
(test-threads was killed under full load, test-settings' and test-segpill's
slide timings missed under full load; each clean on three solo reruns;
`32d7770` after it changes docs only).

- The threads among a guide's stops arc under its row, as in Follow the thread; the red route stays between the cards. `qa/test-guides.js` checks they join only the guide's cards. Commit [91cb43b](https://github.com/AndreFelipeRibeiro/red-thread/commit/91cb43b).

## V5 Batch 17 — Analytics: Vercel Web Analytics on production

Recorded: 2026-11-18 14:52 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 78 of 81 runs clean on `90ae87c`
(test-threads was killed under full load, test-settings' and test-segpill's
slide timings missed under full load; each clean on three solo reruns;
`32d7770` after it changes docs only).

- `src/analytics.ts` with `@vercel/analytics` 2.0.1 on redthread.tv only: cookieless, no banner; a page view keeps only `guide`, `view` and `ref`, and a repeat is dropped. `docs/PRIVACY-REVIEW.md` says what's recorded. `qa/test-analytics.js`. Commit [0fae441](https://github.com/AndreFelipeRibeiro/red-thread/commit/0fae441).
- Web Analytics was switched on in the Vercel project on 2026-11-18; its script route answers after this deploy.

## V5 Batch 17 — Connections canvas: a neutral gray

Recorded: 2026-11-18 14:52 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 78 of 81 runs clean on `90ae87c`
(test-threads was killed under full load, test-settings' and test-segpill's
slide timings missed under full load; each clean on three solo reruns;
`32d7770` after it changes docs only).

- The light canvas moves from `slate-97`/`slate-95` (a faint blue) to `neutral-97` and a new `neutral-95`; the slate pair is retired, in code and in the Figma library, and the Screens canvases carry the gradient. Commit [90ae87c](https://github.com/AndreFelipeRibeiro/red-thread/commit/90ae87c).

## V5 Batch 17 — Figma library: translucent colors render as in the app

Recorded: 2026-11-18 14:52 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 78 of 81 runs clean on `90ae87c`
(test-threads was killed under full load, test-settings' and test-segpill's
slide timings missed under full load; each clean on three solo reruns;
`32d7770` after it changes docs only).

- Seven Figma color tokens that carry their alpha (`popover-ring`, `border-soft`, `background-glass`, `on-image-veil`, `seen-foreground-soft`, `foreground-strong`, `muted-soft`); published and checked in Screens (popover outlines at 10%). Docs commit [32d7770](https://github.com/AndreFelipeRibeiro/red-thread/commit/32d7770).

## V5 Batch 17 — Workflow: a batch is a release chunk

Recorded: 2026-11-18 14:52 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 78 of 81 runs clean on `90ae87c`
(test-threads was killed under full load, test-settings' and test-segpill's
slide timings missed under full load; each clean on three solo reruns;
`32d7770` after it changes docs only).

- AGENTS.md: until the current batch ships, every new or reworked ticket joins it. Commit [6bc6bad](https://github.com/AndreFelipeRibeiro/red-thread/commit/6bc6bad).

## V5 Batch 16 — Welcome: one calm first moment

Recorded: 2026-11-18 01:35 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 75 of 76 runs clean (test-camera's
glide-timing step missed once under full load; clean on three solo reruns).

- The welcome keeps to what Red Thread is, Ways to explore as open rows, and
  one pinned strip holding only the actions: the promoted guide as a banner in
  the Guides hero's style (poster, kicker, size and time, Start the guide),
  then Mark what I've seen and Start exploring. No language choice (Settings
  switches it), no Credits or Share (About keeps both); a 28px heading, the new
  type role `text-display-sm`. Commit [7a8e264](https://github.com/AndreFelipeRibeiro/red-thread/commit/7a8e264).

## V5 Batch 16 — About and What's new

Recorded: 2026-11-18 01:35 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 75 of 76 runs clean (test-camera's
glide-timing step missed once under full load; clean on three solo reruns).

- About takes the welcome's heading, copy and rows, quieter credits, and a
  What's new row with the version. What's new (`src/app/whats-new.tsx`):
  versions 5 to 2 in English and Portuguese, opened in place; Escape, × and
  Back step back one layer. `qa/test-whatsnew.js`. Commit [7a8e264](https://github.com/AndreFelipeRibeiro/red-thread/commit/7a8e264).

## V5 Batch 16 — Guides: a copy pass on every stop's reason

Recorded: 2026-11-18 01:35 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 75 of 76 runs clean (test-camera's
glide-timing step missed once under full load; clean on three solo reruns).

- Every stop of the 26 guides says what it gives the guide's destination, in
  one short line (the table Andre approved): 128 rewritten, 12 kept, in both
  languages; every guide reviewed 2026-11-18. Commit [2dd037d](https://github.com/AndreFelipeRibeiro/red-thread/commit/2dd037d).

## V5 Batch 15 — Welcome: start the promoted guide

Recorded: 2026-11-18 00:24 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression all 72 runs clean.

- The welcome leads with the guide the promotion would pick: its poster,
  "Getting ready for Avengers: Doomsday?", its stops and days to go, and a
  full-width Start the guide that follows and opens it (and counts as its
  promotion, so no promo card follows). Mark what I've seen becomes the outline
  button below it. Commit [216ac46](https://github.com/AndreFelipeRibeiro/red-thread/commit/216ac46).

## V5 Batch 15 — Avengers: Endgame Encore

Recorded: 2026-11-18 00:24 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression all 72 runs clean.

- The Encore cut is an edition of Endgame, not a new title (counts and progress
  unchanged): the details say it is also available, with its extra minutes and
  when it reached Disney+; Titles rows tag it on both layouts. The Doomsday
  guide recommends the cut and adds a quiet note once Endgame is seen.
  Commit [24512f2](https://github.com/AndreFelipeRibeiro/red-thread/commit/24512f2).

## V5 Batch 15 — Time to finish

Recorded: 2026-11-18 00:24 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression all 72 runs clean.

- Runtimes for every released title, from TMDB (`tools/refresh-runtimes.cjs`
  rewrites the marked block in `data.ts`, which stays import-free so the link
  previews and the QA loader can run it in Node). The details show "2 h 6 min",
  or "6 episodes · 5 h 13 min" for a season; guides show their total ("5 stops ·
  about 14 h 30 min") and, once followed, the time left.
- `qa/test-guidetime.js`; test-details allows the runtime line; Titles row
  captions truncate (the Encore tag overflowed at 1024 wide in Portuguese with
  large text). Commit [24512f2](https://github.com/AndreFelipeRibeiro/red-thread/commit/24512f2).

## V5 Batch 14 — Keep the highlighted title in view

Recorded: 2026-11-17 22:49 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 65 of 66 runs clean (test-settings' slide check, which
counts animation frames, missed the drawer under full load; clean on three solo reruns).

- Stepping through a character's titles, and hovering or focusing a row in
  Follow the thread, keep the card in view: the camera reads where the card
  really is (a ring, a trail or the thread's row move cards), stays still when
  it is fully visible, and otherwise pans just far enough, with a margin. Reduce
  motion jumps. Thread rows now follow keyboard focus too.
- `qa/test-keepinview.js`: every outlined card stays visible stepping through
  Happy Hogan's titles at 1440, 1100 and 390; thread rows; Reduce motion.

## V5 Batch 14 — The filter lens

Recorded: 2026-11-17 22:49 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 65 of 66 runs clean (test-settings' slide check, which
counts animation frames, missed the drawer under full load; clean on three solo reruns).

- Seen, Unseen and Watchlist on Connections pack their titles into one row
  (Release, Story) or their grid (other orders) and hide the rest; the camera
  flies out to the set, then lands on the last seen title (Seen) or the first.
  The lens takes its titles when the filter changes, so marking a title under
  it never moves the canvas. Replaces V3-SPEC §7.1's dim-in-place rule for
  these filters (docs/decisions.md).
- `qa/test-lens.js`: desktop, unmarking under the lens, Watchlist, clearing,
  phone, Reduce motion.

## V5 Batch 14 — The guide line

Recorded: 2026-11-17 22:49 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 65 of 66 runs clean (test-settings' slide check, which
counts animation frames, missed the drawer under full load; clean on three solo reruns).

- An open guide on Connections shows only its stops and target, in one row;
  closing it glides everything back. The stop the stepper is on gets a gray
  outline (`--guide-current`) when it isn't Up next. Phones open on the next
  stop at the reading zoom, with it selected.
- Figma: `guide-current` variable; the Spatial card's Ring property (None, Up
  next, Guide stop).

## V5 Batch 14 — Guides open on the next stop; Mark seen moves on, Undo steps back

Recorded: 2026-11-17 22:49 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 65 of 66 runs clean (test-settings' slide check, which
counts animation frames, missed the drawer under full load; clean on three solo reruns).

- A guide opened onto Connections selects its next unseen stop (desktop opens
  its details). Mark seen moves on to the next stop after 0.7s; Undo takes the
  mark back and returns to the title.
- `qa/test-guidemode.js`: the line, landing, Mark seen → next and Undo.

## V5 Batch 14 — Link straight to Follow the thread

Recorded: 2026-11-17 22:49 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 65 of 66 runs clean (test-settings' slide check, which
counts animation frames, missed the drawer under full load; clean on three solo reruns).

- `?title=…&explore=thread` opens a title with its thread laid out, on
  desktop and phones; the address keeps it while the thread is open.

## V5 Batch 14 — Headlines in Inter; Theme lab pairings

Recorded: 2026-11-17 22:49 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 65 of 66 runs clean (test-settings' slide check, which
counts animation frames, missed the drawer under full load; clean on three solo reruns).

- The thread and trail titles, the last headlines on the display face, are
  Inter Semi Bold. The dev-only Theme lab tries the five headline pairings on
  every headline and title name, each scaled to read as large as Inter;
  Figma's title names follow the Typeface collection too.

## V5 Batch 14 — Figma: screens map

Recorded: 2026-11-17 22:49 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression 65 of 66 runs clean (test-settings' slide check, which
counts animation frames, missed the drawer under full load; clean on three solo reruns).

- docs/figma-library.md: the Screens file's frames, the phone components and
  the Foundations sections.

## V5 Batch 13 — Shared links land on their content

Recorded: 2026-11-17 21:21 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression clean (72 runs; one test-camera click timeout, clean on
six reruns).

- A first visit through a shared link (`?guide=`, `?title=`, `?char=`) lands
  on the guide, title or character, with no welcome on top; the visit counts
  as decided, so the welcome doesn't come back on reload. Promotions still
  wait for a returning visit. Ships ahead of the Nov 18 launch post
  (`?guide=before-doomsday`).
- `qa/test-welcome.js` checks the three links on desktop and phone.

## V5 Batch 13 — A layout grid

Recorded: 2026-11-17 21:21 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression clean (72 runs).

- 4 columns on phones, 8 from 600, 12 from 900; gutters 16 then 24;
  margins 16, 24, and 32 from 1600. Reading pages stop at 1128, lists at
  1488. Tokens `--grid-*`, `--content-max`, `--list-max`, named breakpoints
  (tab, desk, wide, xwide) and a `layout-grid` utility.
- The app bar, character banner, Titles, Guides and a guide page use it:
  the desktop margin is 24 (it was 16–22, 48 on Guides), Guides is 1128
  wide (was 1120) with cards on whole columns (264 and 552), Titles 1488.
- Figma: a Grid collection (Phone, Tablet, Desktop, Extra wide) and grid
  styles; `docs/design-tokens.md` "Grid".
- The desktop header re-measures its compact steps when a control in it
  grows or a font loads (it ran 15px over at 1440 in Portuguese).

## V5 Batch 13 — The palette named and streamlined

Recorded: 2026-11-17 21:21 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression clean (72 runs).

- The 49 colors the components mixed by hand became 30 named roles (dim,
  brand-text, the seen and Watchlist tints, control-surface, chips …), the
  near-duplicate washes merged (brand tint 10%, seen tint 14%), and the reds
  went from five to three; 38 primitives.
- Grey secondary text is a touch darker (oklch 0.52) so it keeps 4.5:1 on
  the brand tint of an Up next row.

## V5 Batch 13 — The Figma library finished, and a Screens file

Recorded: 2026-11-17 21:21 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production); full regression clean (72 runs).

- New components: Filters panel, Settings panel, search suggestions,
  character banner and pill, thread view and stops, guide header and stops,
  the phone rows, Up next card, guide header, stops and promo, and the
  Welcome dialog; the Foundations page is generated from the variables.
- Translucent colors are tokens that carry their alpha, so they hold in
  other files; the builder no longer copies opacities onto instances.
- Red Thread – Screens: the key desktop and phone screens, Light and Dark,
  built only from library instances (`docs/figma-library.md`).
- The library is published as a team library from the AFR folder.

## V5 Batch 13 — Tickets link exact Figma frames

Recorded: 2026-11-17 21:21 EST (-0500). Pushed to `version/5.0` (V5 staging) and merged to
`main` (production).

- AGENTS.md: a ticket's Figma field is a node link to the exact frame, with
  behavior notes as Dev Mode annotations; and the "Shipping a batch"
  checklist (regression and push, CHANGELOG, close tickets, calendar, recap).

## V5 workflow — Connect Figma to code: Figma leads

Recorded: 2026-11-17 18:05 EST (-0500). Pushed to `version/5.0` (V5
staging); full regression clean (69 runs).

- AGENTS.md now says Figma leads: a change to the look starts in the Red
  Thread – Design System file; agents read a component with the Figma MCP
  before changing its code, and update the Figma component in the same ticket
  when code changes how something looks. All Red Thread Figma files live in
  the AFR team folder.
- Code Connect needs a Figma Organization plan (AFR is on Pro), so
  `docs/figma-library.md` maps every Figma component to its code, and each
  component's description names its file.
- Limits: no Code Connect mappings until the plan changes.

## V5 design — The Red Thread component library in Figma

Recorded: 2026-11-17 18:05 EST (-0500). Pushed to `version/5.0` (V5
staging); full regression clean (69 runs).

- The Design System file gains a Cover (Light and Dark side by side), Icons
  (31), the shadcn primitives the app uses (Button with 24 variants, Icon
  button, Badge, Input, Label, Switch, Radio, Select, Popover, Separator) and
  Red Thread's own pieces: Spatial card, Score chip, Phase badge, List row and
  header, Phase header, Phone list row, App bar, Zoom control, Title count,
  Band label, Phone nav bar, Details panel, Status actions, Cast row, Follow
  the thread, Up next, the Guides promo and cards, and the picker. 35
  components and sets; 447 of 523 paints bound to variables.
- Built from the running app with the new `tools/figma/` (capture in both
  themes, match every value to its token, build bound components; a
  dev-only specimens page of every primitive, `src/design/Specimens.tsx`).
- Nine control tokens (`--field`, `--button-outline`,
  `--button-outline-border`, `--destructive-tint`, `--switch-track`,
  `--switch-thumb`, `--switch-thumb-off`, `--invalid-border`,
  `--invalid-ring`) replace shadcn's dark-only resting colors in the button,
  badge, input, select, radio and switch, so Figma holds one variable per
  color. Same colors: 336 readings across every control, in both themes,
  identical before and after.
- Verified: typecheck; `qa/quick.sh` with test-contrast, test-v4scope and
  test-typescale, 49 check runs clean.
- Limits: about 55 mixed colors have no token yet and keep their light value
  in Figma (Notion "Name the mixed colors"); the remaining surfaces and the
  hover and focus states are listed in `docs/figma-library.md` (Notion
  "Finish the Figma library").

## V5 design — Figma foundations and the primitive palette

Recorded: 2026-11-17 18:05 EST (-0500). Pushed to `version/5.0` (V5
staging); full regression clean (69 runs).

- `src/index.css` gains a primitive palette (42 colors named by hue and
  lightness, `red-55`, `neutral-98`); every theme color points at one, with
  the same value as before. The share cards resolve the palette too.
- The Design System Figma file mirrors it: Primitives, Color (Light, Dark),
  Type (Desktop, Phone), Radius & Spacing and Size steps collections, 14
  effect styles and 17 text styles, named like the tokens with code syntax
  `var(--name)`. `docs/design-tokens.md` is the map.

## V5 maintenance — Token cleanup before the Figma foundations

Recorded: 2026-11-17 18:05 EST (-0500). Pushed to `version/5.0` (V5
staging); full regression clean (69 runs).

- Unused shadcn chart and sidebar tokens removed; every shadow is one of
  seven elevation tokens (`shadow-mark` … `shadow-lift`); the stray raw
  colors are named (`--on-image-base`, `--imdb`, `--rt`, `--rt-text`).
- A few near-identical shadows were merged on purpose (listed on the Notion
  ticket); everything else is unchanged.

## V5 improvement — Seen and Watchlist pills on Guides open Titles, filtered

Recorded: 2026-11-16 21:57 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- On Guides, which has nothing to filter, the header's Seen and Watchlist
  pills now open Titles with that status on (an open guide closes, as the
  Titles tab does). There a press always turns the filter on, even when the
  pill already shows as on; on Connections and Titles they work as before.
- Verified: `qa/test-nav.js` gains the case (Guides → Seen opens Titles with
  exactly the seen titles, twice, and a second press in Titles returns to
  All); seen in a browser at 1440×900.
- Limits: phones show no pills on Guides (that section has no toolbar row),
  so nothing changes there.

## V5 improvement — A glossary, and one name per idea

Recorded: 2026-11-16 21:57 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- `docs/glossary.md` names each idea once in English and Portuguese, with the
  names that must not come back; AGENTS.md and the README link it.
- Portuguese calls the Watchlist "Quero ver" everywhere (Andre's choice),
  replacing "Para assistir" and "lista para assistir"; English always writes
  "Watchlist" capitalized.
- The poster badge says "Phase 1" / "Fase 1" (was "PH 1" / "F 1"); meters say
  "40/60 seen · 4 coming" (was "40/60 +4"); the Up next card says "All titles
  · 40/60 seen · Up next", and in Portuguese only its label truncates, so the
  count and "A seguir" always show; "Upcoming" is "Coming soon". Dead
  `sort.*` strings ("Chronological", "Chrono", "By Phase") are removed.
- A title's "Not saved" line no longer shows the service's own error message:
  it says "Couldn't save. Try again in a moment" or "Can't reach your account
  right now", with the detail in the console. Error strings drop "cloud", and
  Portuguese "login" became "entrar".
- Verified: `qa/test-progress.js`, `qa/test-unreleased.js` and
  `qa/test-nextup.js` read the new count; quick runs of test-i18n, test-fit,
  test-guides and test-skip clean; the Up next card measured in English and
  Portuguese.
- Limits: strings were searched for the listed conflicts, not each reread.

## V5 design — Light mode, designed on purpose

Recorded: 2026-11-16 21:57 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- The light theme's Connections canvas is a neutral, slightly cool paper a
  step below the white cards, replacing the warm wash that read as a pink
  cast and the cool one opposite. New tokens `--canvas-top`,
  `--canvas-bottom` and `--canvas-dot` (the dark theme keeps its page black).
- Cards rest on it with a short contact shadow and a soft, cool one below;
  resting threads are quieter in light (`--thread-rest`, 0.42; dark keeps
  0.55). Lit and dimmed threads, and the dark theme, are unchanged.
- Verified: test-contrast in both themes, test-threads, test-v4scope and
  test-cards clean; desktop landing, the details drawer and the phone home
  looked at in light.
- Limits: awaiting Andre's side-by-side review; thread colors themselves
  belong to "Make the red thread the signature".

## V5 design — "What have you seen?" as a poster wall

Recorded: 2026-11-16 21:57 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- Direction A of the explorations, Andre's pick: posters with no titles over
  the art (the name is the accessible name and tooltip), an empty ring when
  unmarked and the one green check when marked, dimmed; no "Seen" or
  "Unmark" labels or outlines.
- A guide-style meter on top (the bar, then "37 of 60 seen"), the title in
  the display size on desktop ("Start with what you've seen" on a first
  visit, "Update what you've seen" after), and a search on desktop that
  matches every language's names. Sticky phase headers carry the phase
  color, years, count, a small bar and Mark all, which turns into Undo for
  that phase, then ✓ All seen.
- The always-on Watchlist note is gone: marking a Watchlist title says, in
  the footer, that saving moves it to Seen. One button: Save (red) once there
  is something to save, otherwise Done / Skip for now. Saving, Undo, sync and
  the leave prompt behave as before.
- Desktop is a 760px dialog with 6 columns; phones a full-height sheet with
  3 columns, the footer above the sticky headers.
- Verified: `qa/test-picker.js` rewritten for the new design (title, count,
  nothing over the posters, search, Mark all / Undo / All seen, the Watchlist
  line, Done); test-contrast clean; desktop at 1440×900 and phones at 375
  and 320px. Andre's first review (footer overlap on phones, title size,
  meter, search width, shadows at the sticky headers) addressed.
- Limits: not tried on a real iPhone.

## V5 design — Connections: a selected title's ring, legible at first sight

Recorded: 2026-11-16 20:02 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- Selecting a title on the desktop canvas frames it and its first circle
  (the six titles sharing the most characters) at a readable zoom: about 73%
  at 1440px, 63% at 1280 and 85% at 1920, where it used to fit all of The
  Avengers' 30 at about 31%. The outer circles run off the edges.
- The ring draws only the selected title's own lines: one per connected
  title, in its first shared character's color, thicker the more characters
  they share, labeled "Tony Stark +3" on the first circle. The lines among
  the other titles are left out. Hovering a person narrows it to their thread.
- Verified: `qa/test-threads.js` checks the No Way Home → Spider-Man line on
  the canvas with nothing selected (a ring no longer draws it); screenshots of
  The Avengers, Thor and Endgame at 1280, 1440 and 1920, light and dark;
  full `qa/regress.sh` on the final tree: 69 of 70 runs clean; the one failure was test-guidemode still expecting the phone guide framed on its next stop, updated for the whole-path fit and rerun alone clean.
- Limits: the selected card has no mark of its own in the thread's row.

## V5 feature — Explore E 5/5: a phone tap opens the details, and the phone canvas

Recorded: 2026-11-16 20:02 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- Phones: a tap on a card opens its details with no focus ring or pop card;
  the canvas dims every title not connected to it and outlines it, and
  stays where it is. Desktop keeps the ring.
- The phone canvas still opens at the reading zoom around Up next (Andre
  kept the larger cards); a double-tap on empty canvas switches to an
  overview of about four posters across, where each card shows its title
  alone at a new art size (`text-card-title-ov`), and back. A pinch or
  double-tap sets the zoom for the rest of the visit.
- The All titles widget on the phone canvas shows Up next always and, when
  the Up next card is panned off screen, points to it ("↖ off screen");
  tapping it flies there and opens the details.
- With a guide open, the phone canvas fits the guide's whole path above its
  dock.
- Every phone sheet opens up to one height, 32px below the top (the
  picker's full-height sheet too); shorter content stays shorter.
- From Andre's review: the pinned character's phone pill takes the
  widgets' radius and soft shadow (a fuller pass is on its ticket), and
  stepping through a character's titles in the Titles list keeps the row
  above the pill (and above the docked widget or a guide's dock). The
  Guides page's promo on phones shows four small posters beside the next
  stop (three below 390px, two below 360px) and "Start guide" on one line.
- Verified: test-cards, test-skip, test-camera (its phone part now gated),
  test-nextup, test-refocus, test-micro and test-typescale updated;
  screenshots at 390×844 light and dark against the Figma board, and the
  promo at 320, 375 and 390 in English and Portuguese; full `qa/regress.sh` on the final tree: 69 of 70 runs clean; the one failure was test-guidemode still expecting the phone guide framed on its next stop, updated for the whole-path fit and rerun alone clean.
- Limits: marking a title seen doesn't glide the canvas to the next one; the
  optional first-visit ease-in isn't done; a long guide's fit is far out on
  phones. `qa/test-bgclick.js` and `qa/test-ringfocus.js` (not in regress)
  fail the same way on the previous commit. Not checked on a real iPhone.

## V5 feature — Explore E 4/5: Follow the thread and a character's trail

Recorded: 2026-11-16 20:02 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- **Follow the thread · N titles**, a red button after the cast, lists every
  title connected to the open one on a red line, by year, with who connects
  them ("2012 · via Tony Stark, Pepper Potts +1") and their colors. A row
  opens that title's details and ‹ comes back to the list; "‹ Back to
  details" leaves it. No path is built inside the panel (Andre).
- Tapping a person in Cast and connections opens their **trail**: their
  titles through the timeline on one line in their color, the title you came
  from marked "you're here", "Actor · N titles · first–last". A row opens
  its details (‹ back to the trail); See on canvas (Highlight in Titles in
  Titles) pins them, which is what tapping a person used to do.
- Desktop: both fill the panel; in Connections the thread lays its titles
  out in one row by release (about five and a half cards across), the
  threads arcing below, and a hovered row glides its card into view; the
  trail keeps the character lit. Escape leaves either first. Phones: both
  fill the sheet.
- Verified: `qa/test-explore.js` extended (the count, open, hop and back,
  Escape and ‹, the row on the canvas, Pepper Potts's 7-title trail, the
  pin); eight checks that pinned by tapping a person now tap the trail's pin
  (test-align2, test-layers, test-micro, test-threads, test-escpin,
  test-urlstate, test-dlist, test-recastname); test-details expects the
  button; full `qa/regress.sh` on the final tree: 69 of 70 runs clean; the one failure was test-guidemode still expecting the phone guide framed on its next stop, updated for the whole-path fit and rerun alone clean.

## V5 feature — Explore E 3/5: Cast and connections

Recorded: 2026-11-16 20:02 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- Featured cast becomes Cast and connections: "Cast and connections · 4" and
  "17 connected titles"; each person says "in N more", and a chevron opens
  those titles as posters (everyone closed to start). A poster hops the
  details (‹ comes back).
- Desktop: hovering a person lights their thread on the canvas, and the whole
  block keeps it lit across the gaps; hovering a poster marks its card.
- Verified: new `qa/test-explore.js` (desktop and phone); full `qa/regress.sh` on the final tree: 69 of 70 runs clean; the one failure was test-guidemode still expecting the phone guide framed on its next stop, updated for the whole-path fit and rerun alone clean.

## V5 feature — Explore E 2/5: one details component, sections collapsed, a back stack

Recorded: 2026-11-16 20:02 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- The desktop panel and the phone sheet share one details component. Where
  to watch and Part of start collapsed; chevrons point down closed, up open.
- A hop from inside the details (a poster, a thread row) pushes the title
  you were on: ‹ names it and goes back; ✕ closes the stack; opening a title
  any other way starts over.
- Verified: `qa/test-explore.js`; test-partof and test-guides open Part of
  first; full `qa/regress.sh` on the final tree: 69 of 70 runs clean; the one failure was test-guidemode still expecting the phone guide framed on its next stop, updated for the whole-path fit and rerun alone clean.

## V5 design — Connections by Phase: minimal phase pills, and Titles' headings

Recorded: 2026-11-16 20:02 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- The canvas's phase labels are plain pills with the phase and its count
  ("Phase 1 · 4/6"), no dashed meter. Titles' group headings read "Phase 1"
  in the phase color and the count, with no dashes or dot.
- Verified: test-progress (band counts, `dl-group-num`); full `qa/regress.sh` on the final tree: 69 of 70 runs clean; the one failure was test-guidemode still expecting the phone guide framed on its next stop, updated for the whole-path fit and rerun alone clean.

## V5 improvement — Phone: the All titles and guide widgets, less obtrusive

Recorded: 2026-11-16 20:02 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- One compact layout for both widgets on every viewport: Up next's (or the
  stop's) poster, "All titles · 37/60 · Up next" over its name, × in the
  corner, the progress under them. No check in any widget: the details mark
  titles seen.
- The guide's widget shows the stop you're on while stepping ("Stop 3 of 10")
  and the next one at rest, with ‹ › together at the bottom right beside its
  dashes; unseen dashes are a tint of the progress red, the current one
  outlined.
- Verified: test-guidemode (a 375×667 stepping check, no check in the dock),
  test-nextup and test-micro; full `qa/regress.sh` on the final tree: 69 of 70 runs clean; the one failure was test-guidemode still expecting the phone guide framed on its next stop, updated for the whole-path fit and rerun alone clean.

## V5 design — Size steps 3/3: the details panel

Recorded: 2026-11-16 20:02 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- From a 1600px window the details panel is 440px wide (`--drawer-w`) and
  takes the Large step: lines, poster, portraits and buttons grow with it.
  Below 1600px it is as before. The canvas framing reads the width.
- Verified: full `qa/regress.sh` on the final tree: 69 of 70 runs clean; the one failure was test-guidemode still expecting the phone guide framed on its next stop, updated for the whole-path fit and rerun alone clean.

## V5 design — Size steps 2/3: the Guides pages

Recorded: 2026-11-16 20:02 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- A guide's page is its own container with the size steps: stop rows,
  posters, titles and controls take Regular or Large from its width.
- Verified: full `qa/regress.sh` on the final tree: 69 of 70 runs clean; the one failure was test-guidemode still expecting the phone guide framed on its next stop, updated for the whole-path fit and rerun alone clean.

## V5 design — Size steps 1/3: shared tokens, used by the Titles list

Recorded: 2026-11-16 20:02 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- One set of sizes in two steps, Regular and Large (from 84rem of the
  surface's own container), as `--step-*` tokens under `step-sizes` in
  `src/index.css`; the desktop Titles list reads them. AGENTS.md records the
  rule.
- Verified: test-fit, test-dlist; full `qa/regress.sh` on the final tree: 69 of 70 runs clean; the one failure was test-guidemode still expecting the phone guide framed on its next stop, updated for the whole-path fit and rerun alone clean.

## V5 fix — Spatial: the zoom control no longer covers cards

Recorded: 2026-11-16 20:02 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- The zoom control stays at the bottom left (Andre's decision); the desktop
  landing frame keeps 52px clear above it, so a grid that fits is centered
  above it and no card sits under it.
- Verified: test-layers (no card under the zoom control on landing);
  full `qa/regress.sh` on the final tree: 69 of 70 runs clean; the one failure was test-guidemode still expecting the phone guide framed on its next stop, updated for the whole-path fit and rerun alone clean.

## V5 feature — Phone lists: swipe a row to mark it seen or add it to the Watchlist

Recorded: 2026-11-16 15:44 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- On Titles and a guide's stops, a row slid right is marked seen and slid
  left joins the Watchlist; on a title already in that state the swipe
  undoes it ("Not seen", "Remove"). Past the threshold the action runs on
  release with the usual toast, Undo and sync; short of it the row springs
  back. A vertical drag scrolls, a canceled gesture never commits, and with
  Reduce motion the row stays put. The details keep both buttons.
- The auto-follow toast ("Following Infinity Saga · You marked a stop
  seen") now undoes the mark as well as the follow; it used to keep the
  mark, and Undo looked broken (Andre's video).
- Verified: new `qa/test-swipe.js` with real touch input (both directions,
  Undo from both toasts, the threshold, vertical scrolling, the spring back);
  test-follow updated.

## V5 design — Phone rows: Seen as the one button (direction B)

Recorded: 2026-11-16 15:44 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- Titles rows drop the rank, carry "Up next" at the start of the meta line
  instead of a pill, show the score in place of the phase in a score order,
  and keep Seen as the one button (Watchlist only where Seen can't be
  offered, a title not out yet). Watchlist is a swipe to the left.
- A guide's stops on phones follow suit, and the stop's note is two lines at
  most, so a stop reads in about four lines at 390px.
- Verified: test-swipe checks the rows; test-nextup and test-guides keep
  their Up next hooks; screenshots at 390px.

## V5 design — One type system: six roles and the art sizes

Recorded: 2026-11-16 15:44 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- Every font size is a role in `src/index.css` (`text-display`, `-title`,
  `-heading`, `-body`, `-label`, `-caption`, in rem, so Text size and the
  browser's default reach them) or a fixed art size (the canvas cards, poster
  tags, the promo countdown). Tailwind's default scale is cleared.
- `cn()` (`src/lib/utils.ts`) knows the size names, so a size next to a text
  color is no longer dropped as a second color; every import goes through
  `@/lib/utils`.
- Rows of controls measure themselves with transitions off, so a padding
  animation can't make a step that doesn't fit look as if it does.
- The design.html phase labels use a dot beside plain text (Phase 4 measured
  4.21:1 as colored text).
- Verified: new `qa/test-typescale.js` (source scan, token list, every
  visible text size on 11 screens); test-textsize and test-contrast.

## V5 design — Red as the interface accent; Seen is one green

Recorded: 2026-11-16 15:44 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- Red is the one accent through tokens: `--primary` fills (buttons, Mark
  seen, the radio and switch), `--brand` draws text, lines and rings (links,
  the guide route, the Up next outline, focus), `--progress` colors every
  progress bar and turns `--progress-done` once complete.
- Seen is one green with three roles, as the red has: `--seen` (fills and
  marks, the same in both themes), `--seen-foreground` (white on it, 4.76:1)
  and `--seen-text`; the older `--status-seen`, `--status-seen-text` and
  `--seen-mark` tokens are gone, and the confetti and share cards use it.
- Verified: test-contrast (pairs updated), test-progress, test-cards,
  test-themelab, test-share.

## V5 feature — Sort menu: six sorts and an Order switch, shared with Titles

Recorded: 2026-11-16 15:44 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- One row per sort with a line on what it's for, then an Order switch whose
  labels follow the sort; choosing a sort applies its usual direction and
  closes the menu. A bottom sheet on phones.
- Connections and Titles share one sort, one set of filters and one status
  filter: what is applied in one stays applied in the other.
- Phone sheets grow with their content up to nearly the screen's height,
  leaving a strip of the page above them.
- Verified: test-nav (the sort and status carry across both ways),
  test-dlist, test-nextup, test-urlstate.

## V5 feature — Filters: one panel, with Status

Recorded: 2026-11-16 15:44 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- One panel (popover on desktop, sheet on phones): Status, Phase as
  multi-select chips (`phase=2,3`), Type, Budget, Released only, a live
  "11 of 64 titles match", and "Show 11 titles" on phones.
- Status shows the icons of All / Unseen / Watchlist / Seen and only the
  picked option's word, so nothing truncates on a phone.
- Verified: test-ctxfn2, test-empty, test-micro, test-release,
  test-urlstate, test-fit.

## V5 design — Status pills in every header; Titles loses its tabs row

Recorded: 2026-11-16 15:44 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- The Seen and Watchlist pills, with their counts, sit in the header of
  every section on desktop and phone and filter in place; All and Unseen are
  in Filters → Status. Titles' second row is gone.
- "Mark what you've seen" is an icon button beside them, now a stack with a
  check.
- The desktop header fits by measuring (shorter sort name, counts only,
  icon-only Account, narrower search, then Sort as its icon alone), from
  900px, in both languages and at Large text; the phone row adds a step that
  narrows the count pills (Portuguese at Large text, 320px).
- Verified: test-nav, test-fit, test-segpill and the checks moved to
  `qa/coll.js`.

## V5 design — The seen mark: a filled green circle with a white check

Recorded: 2026-11-16 15:44 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- On cards, rows, guide covers and stop badges, the picker and the Seen
  button over a poster.
- Verified: test-progress, test-cards, test-contrast.

## V5 improvement — The All titles card and a guide's card share one design

Recorded: 2026-11-16 15:44 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- Desktop and phone, both cards: a mini header (the name, its count, the
  stepper for a guide, then ×), a 4px bar, a rule, then the next title with
  its poster, "Up next" or "Next", and ✓. A smaller corner radius, no extra
  space above the header, the guide's name opens its page on desktop.
- Verified: test-guidemode, test-guides, test-nextup, test-skip.

## V5 fix — A selected title with a guide open no longer turns the canvas into its ring

Recorded: 2026-11-16 15:44 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- A link with a title and a guide (or a title carried over from Titles)
  keeps the guide's linear route: the ring layout and its fading need no
  guide open, and the camera centers the selected title, left of the
  details, instead of framing the guide's start.
- Verified: in the browser at 1440px with `?title=black-panther&guide=infinity-saga`;
  test-layers, test-align2, test-camera.

## V5 design — Guides: no optional stops

Recorded: 2026-11-16 15:44 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- The 43 optional stops are gone from the 20 guides, and "Include optional"
  with them; counts, segments and "Part of" count only the stops that
  matter.
- Verified: test-guides, test-gpage, test-promo, test-partof, test-share.

## V5 maintenance — Batch 9 verification

Recorded: 2026-11-16 15:44 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- Full regress on the committed tree: all 68 check runs clean (63 check scripts in 65 runs plus the accessibility scan in English, Portuguese and English in the dark theme); the first run caught the header overflowing in Portuguese at Large text (900px desktop, 320px phone), fixed by the extra fit steps before this commit.
- Limits: headless Chromium; the swipe was checked with protocol touch
  input, not on an iPhone.

## V5 feature — Guides: the 20 new guides are live

Recorded: 2026-11-16 09:21 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- Andre approved the Guides 4/4 drafts: the eleven character guides, the
  Guardians, the Thunderbolts and the next generation, the cosmic,
  street-level and mystic corners, the Infinity Stones, Thanos and "Catch up
  before Avengers: Secret Wars" now show on redthread.tv, each with its link
  preview. The Avengers move to the Teams shelf and the animated series to
  Corners of the universe.
- The draft switch stays for future guides (`draft: true`, none now).
- Search suggestions carry their kind (`data-kind` on each row): with the
  new guides, "Iron Man" and "Sam" also suggest a guide, so test-layers and
  test-align2 pick the title row, test-pickperson picks the person's row
  (a character guide can share the name) and test-panel closes the
  suggestions before tapping a row.
- QA follows the new data: test-promo checks that the closest-to-finished
  guide has the fewest stops left (Hulk now ties The Avengers and comes
  first in the menu), that finishing every guide in 2027 counts down to
  Secret Wars, and keeps the no-release case after its date; test-partof
  finds a title in no guide from the data.
- Verified: test-guides checks that production shows all 26; the full
  regress.

## V5 feature — Guides: following, the Continue shelf and Up next from your guide (Guides 2/4)

Recorded: 2026-11-16 08:54 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- **Continue:** under the hero, a shelf of the other guides you follow that
  are unfinished, each with its next stop's poster, "Up next" and Mark seen;
  Manage (a popover on desktop, a sheet on phones) changes which you follow.
- **Following by doing:** marking a stop seen inside a guide follows it, with
  a toast and Undo (Undo stops following and keeps the mark); finishing a
  guide stops following it (Undo on that mark follows it again).
- **Up next:** with no tab, character or filter narrowing the view, Up next on
  Connections and Titles is the next essential stop of the guide in focus.
- **Synced:** followed guides are part of the account's preferences, so they
  follow you across devices when signed in.
- Verified: new `qa/test-follow.js`; test-gpage updated; the full regress.

## V5 feature — Guides: 20 new draft guides, hidden on production (Guides 4/4)

Recorded: 2026-11-16 08:54 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- Characters (11), teams (Guardians, Thunderbolts, the next generation),
  corners of the universe (cosmic, street-level, mystic), stories (the
  Infinity Stones, Thanos) and an event guide before Secret Wars, so every
  shelf holds at least 4. The Avengers move to teams and the animated
  series to corners with them.
- Drafts until Andre approves them: shown only on localhost and Vercel
  previews (or with `window.__GUIDE_DRAFTS`), never on redthread.tv, and no
  link previews are generated for them.
- Verified: test-guides checks the drafts' data and that production hides
  them; the full regress.

## V5 fix — Connections: an opened guide lands at a readable zoom

Recorded: 2026-11-16 08:54 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- Opening a guide on desktop Connections framed its whole route at about 17%;
  it now opens on the next stop at the reading zoom (about 70%), below the
  guide bar.
- Verified: test-guidemode and test-stepzoom; the full regress.

## V5 design — Guides review: Show all, the guide dock and bar, the promotion

Recorded: 2026-11-16 08:54 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- **Show all on phones:** two guide cards a row (one under 360px), not three;
  a narrow card stacks its status row and drops the posters' year chips.
- **The guide's dock (phones) and bar (desktop):** the Up next card's border
  and small shadow; the next stop's poster in the dock; red progress
  segments like every other meter; ✓ with the camera on another stop glides
  back to the stop being marked, without opening its details.
- **Picked for you:** the square before "Guide · Picked for you" is white, so
  it reads on every guide colour; the phone drawer is taller and drops the
  names under the covers; at Large the dated tile shows month and day only.
- Verified: test-gpage now opens Show all at 320–430px; screenshots at 390×664
  (Default and Large) and 1440px; the full regress.

## V5 design — Fallback posters: initials on a colour, and each poster's colour

Recorded: 2026-11-16 08:54 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- A missing or broken poster shows the title's initials in the display face
  and its year (the generated shapes are gone), as an image named after the
  title. Colours: nine muted hues, fixed per title and never the same as its
  release-order neighbour; dark, a deep field; light, a near-white tile with
  coloured initials and a hairline edge (initials at 3.4–3.9:1, above the 3:1
  for large text and graphics).
- `tools/poster-colors.cjs` extracts every official poster's main colour into
  the media data (`poster_color`); a poster's box shows it while loading.
- The dark zoom control is opaque, so a card under it never shows through.
- Verified: new `qa/test-monogram.js` (the initials of all 64 titles, the
  hues); test-img and test-contrast; the full regress.

## V5 design — Cards and Titles follow the sort; Up next stands out

Recorded: 2026-11-16 08:54 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- **Cards:** the meta line shows the year (Release, A–Z, By Phase, IMDb and
  Tomatometer), where it is set (Story order) or the budget (Budget filter);
  in a score sort the score sits on the poster's bottom-left corner. The
  card keeps its size.
- **Up next on Connections:** the card the Up next card (or a guide's dock)
  names has a red outline.
- **Phone canvas cards:** a 17px title and 12px year line in the same card.
- **Titles:** smaller IMDb and RT pills everywhere; phone rows show "Set in"
  only in Story order and the sorted score only in a score sort; section
  headings show a short segmented bar instead of dots.
- Verified: test-cards (every sort, the outline, phone text); test-progress;
  the full regress.

## V5 improvement — Phone text sizes: Default is bigger, Large is new

Recorded: 2026-11-16 08:54 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- Phones: Small is the old Default (16px), Default the old Large (18px) and
  Large a new 20px. Desktop unchanged. The character pill and the phone
  toolbar tighten step by step when a name or label would not fit.
- Verified: test-textsize with the new sizes; test-fit at 320px; the full
  regress.

## V5 fix — Phones at Large text: Titles no longer pushes the header off screen

Recorded: 2026-11-16 08:54 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-16 after Andre's approval.

- Titles brought Up next into view with `scrollIntoView`, which on iOS Safari
  also scrolls the page; at Large the whole app slid up under the address
  bar. Rows now scroll only inside their list, and the page is held at the
  top unless a text field has focus.
- Verified: new `qa/test-pagescroll.js`; the full regress. Not yet tried on
  an iPhone (desktop Chromium can't reproduce the page scroll).

## V5 design — Guides: a page with a hero and shelves, and moving between guides (Guides 1/4 and 3/4)

Recorded: 2026-11-15 22:44 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- **The Guides page (1/4):** a hero for the guide in focus (a followed guide
  leading to a release in the next 60 days, else the most recent one you
  follow; with none, the guide the promotion rules pick, not started), its
  stops on a thread with the next one larger and its button attached ("Mark
  seen" when followed, "Start guide" when not), an event guide's destination
  last with its date. Below, shelves of guide cards, 4 across on desktop and
  sideways on phones, at least 4 guides a shelf; each card has three posters
  and a status row: a progress bar only when followed, "2 of 6 seen" with
  "+ Follow" otherwise, "✓ All 10 seen" once finished. Real posters
  throughout. Replaces the misaligned phone cards.
- **Following (1/4, ahead of 2/4):** several guides can be followed, kept on
  the device (`mcu.guidesFollowed.v1`); the old remembered guide becomes the
  first one.
- **The open guide (3/4):** "‹ Guides" (back to the list where it was
  scrolled), the kicker, the title as a switcher (Following, More guides,
  All guides: a dropdown on desktop, a bottom sheet on phones), progress with
  Mark N more seen, Following, Share and Include optional (kept per guide for
  the visit), "Where it leads" for event guides, and the stops as the Titles
  list. The desktop module and the phone dock stay on Connections only; the
  arrow keys still step, and the current stop is announced.
- **Guides again:** the Guides tab or bottom-bar button with a guide open goes
  back to the list; on the list it scrolls to the top. The desktop tabs now
  react to a click on the selected tab.
- On phones the Guides page is a region inside the phone's main area (it was
  a second main landmark).
- Verified: typecheck and build; the full `qa/regress.sh` before the push; the
  accessibility scan in English and Portuguese (now with the phone Guides
  page); checked against the Figma at 1440, 390 and 320px, dark and light.
  New `qa/test-gpage.js`; test-guides, test-skip, test-nav, test-partof,
  test-share, test-guidemode, test-listkeys and test-home updated.
- Limits: not yet tried on a real iPhone. Following is on the device only
  until Guides 2/4 syncs it.

## V5 fix — Titles: switching tabs no longer flashes unstyled rows

Recorded: 2026-11-15 22:44 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- On desktop, rows leaving the list during the tab-switch animation are
  copies in a layer under the scroll area; since Titles 1/5 the list's sizes
  are `--dl-*` variables on the table, so the copies lost them and showed
  full-size posters and collapsed columns for half a second (Andre's
  recording). The layer now carries those values.
- Verified: frozen mid-animation, the copies match the live rows at both size
  steps; `qa/test-anim.js` now fails if they don't; the full regress.

## V5 design — Phone Titles: the desktop list's rules, and one card above the bottom bar (Titles 4/5)

Recorded: 2026-11-15 20:39 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- **Header:** the toolbar row is Sort, Filters and, in Titles, "Mark what
  you've seen" in place of the "12 of 60 seen" count (an icon button, its
  label kept for screen readers, where the label doesn't fit; at a large
  text size at 320px Filters does too). The status tabs are the header's
  last row, pinned with it, as on desktop, and measure again as their counts
  change; at the last step the selected tab shows its icon and count only.
- **List:** the desktop List's groups and headings (phase for Release date
  and Phase, in-story era for Story order, flat for Title, IMDb and RT), each
  with a mark per released title and "4/6". No folded seen runs, no dimming,
  no "Mark all seen" on headings. Rows: a 40×60 poster with the seen mark in
  its corner, the title, one meta line, the IMDb and RT badges, and Seen and
  Watchlist side by side as 40px buttons. "64 titles" only when a search or
  filter narrows the list.
- **Up next:** marked in its own row (red edge, pill, filled check); the list
  opens with that row in view.
- **The compact card** (All titles and Up next with ✓ and ✕) is docked above
  the bottom bar on Connections and Titles, in the same place on both (Andre,
  2026-11-15). The list's last row scrolls clear of it; ✕ hides it for the
  visit; a pinned character's pill or an open guide takes its place. Phone
  Connections frames Up next above it.
- **Removed:** the phone list's Up next card, the Connections chip, the
  "caught up" / "Watchlist empty" states (the card shows progress alone, as
  on desktop), the top meter on phone Connections, seen-run folding, the
  sticky phase dividers and 15 unused locale keys. Swipes: not now (Andre).
- Verified: typecheck and build; the full `qa/regress.sh` before the push;
  the accessibility scan in English and Portuguese; by eye at 390 and 320px,
  English and Portuguese, light and dark. QA updated for the new design
  (test-nextup, test-progress, test-bulk, test-refocus, test-micro,
  test-guides, test-home, test-guidemode).
- Limits: not yet tried on a real iPhone. The bulk confirmation above 20
  titles has no surface left to reach it (no guide is that long).

## V5 design — Titles: one header, a quieter list and Up next (Titles 1/5–3/5)

Recorded: 2026-11-15 19:54 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- **Header (1/5):** Titles uses the same header as Connections (search, the
  Sort menu, Filters, settings, profile) plus a second row with the status
  tabs (no divider after All) and "Mark what you've seen". The list's column
  headers (#, Title, Released, IMDb, RT) sort with one click and reverse with
  a second; they and the Sort menu are one state, kept in the address.
- **List (1/5):** groups by phase (Release date, Phase) or in-story era (Story
  order) as plain headings with a mark per released title and "4/6"; the
  column sorts are one flat ranked list. Rows show the poster, the title with
  its phase and setting, the year, the IMDb and RT chips, Seen and Watchlist;
  seen titles keep full strength with a check on the poster's corner. The
  Type, Phase, Set in, Budget and Characters columns, row checkboxes and the
  bulk bar are gone (marking many at once is "Mark what you've seen"). Two
  sizes by the list's own width (Regular, and Large from 84rem), up to
  1480px wide. "64 titles" shows only when a search or filter narrows it.
- **Up next (2/5):** one rule for every surface, `MCU_selectUpNext`: the first
  released, unseen title in the list's own order and direction, tab and
  filters (none on Seen; the Watchlist tab's first title). The Titles row gets
  a red edge, an "Up next" pill and a filled red "Mark seen"
  (`--brand-foreground` added for AA on the red), and the list opens with it
  in view.
- **The compact card (3/5):** "All titles 43/60 +4", its bar, and Up next with
  ✓ and ✕, top right on both Connections and Titles; ✕ hides it for the visit
  without removing the list's Up next mark. The larger progress widget, its
  strip and scrolling bar were built and removed in review.
- Escape no longer has a bulk-selection layer (AGENTS.md updated).
- Verified: `npm run typecheck`; checks updated and added for the new list,
  order, groups, Up next and the card (`test-dlist`, `test-progress`,
  `test-nextup`, `test-bulk`, `test-nav`, `test-listkeys`, `test-home`,
  `test-unreleased`, `test-textsize`, `test-themelab`, `test-anim`,
  `test-refocus`); `a11y-scan` in English, Portuguese and dark; full
  `qa/regress.sh` on the final tree, 62 check runs clean. Looked at in the
  browser at 1280 (with and without the drawer), 1440 and 1920, dark and
  light, English and Portuguese, and with the Theme lab presets.
- Limits: not checked in Safari or on a phone; the phone's version is Titles
  4/5. The card can cover the top rows' buttons on the right in Titles (it
  floats; ✕ hides it).

## V5 design — A shorter card: connections in the corner

Recorded: 2026-11-15 16:48 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- The connections count is a small pill in the poster's top-left corner
  (thread icon + number); the seen check or a guide stop's mark stays
  top-right.
- The white area holds the title and one meta line (phase dot · year ·
  "Series") with tighter padding: the card is 170 × 330 (was 352). A
  not-yet-released series drops the separator before "Series" so its badge
  fits.
- Verified: `test-cards` updated; 32 canvas and guide checks; the
  accessibility scan in light and dark; full `qa/regress.sh` on the final
  tree, 62 check runs clean.

## V5 maintenance — AGENTS.md: ticket placement, ✅ on completion, calendar events

Recorded: 2026-11-15 15:36 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- New tickets are placed under an epic, start a new epic, or stay standalone,
  and the report says which and why (Andre's edit).
- A Completed ticket gets the ✅ icon (Andre's edit).
- Red Thread calendar events: purple, an HTML bullet list with bold labels,
  real times, one event per session, set through the Google Calendar
  connector.

## V5 design — Card review: one card everywhere, cleaner canvas

Recorded: 2026-11-15 15:36 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- The selected card (the ring's centre, the phone's pop-out) is the same card
  as the rest, at the same size, with no action row; Seen, Watchlist and the
  scores are in the details.
- Seen titles keep their poster untouched and get a check in a circle in its
  top-right corner (a guide stop's mark takes that place). "Set in" and the
  budget are gone; the second line counts the titles that share a character
  with it, the same titles its connections ring shows.
  Titles are 15px medium and wrap a little sooner; a dropped line height that
  clipped descenders is fixed. Cards, Up next and the phase labels have
  softer (10px) corners.
- The ring spaces its cards for the taller card and pushes apart any that
  touch; grid-order rows are 110px apart with arcs kept in the gap; name
  labels avoid every visible card.
- QA: `test-cards` checks that a card's count matches its ring;
  `test-recastname`, `test-picker` and `test-unreleased` follow the new
  cards and tabs.
- Verified: 31 card, canvas and guide checks; full `qa/regress.sh`
  on the final tree, 62 check runs clean.

## V5 fix — Titles: the heading and tabs line up with the table

Recorded: 2026-11-15 15:36 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- On wide screens the Titles heading, its progress, the summary pill, the
  tabs and the sort note share the table's width cap instead of floating at
  the window's edges.
- Verified: `test-nav`, `test-dlist`, `test-fit`, `test-textsize`,
  `test-progress`; full `qa/regress.sh` on the final tree, 62 check runs clean.

## V5 design — One card design at rest, selected and on the phone

Recorded: 2026-11-15 15:36 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- No hover band over the poster; hover only lifts the card. One status mark
  per card, never two in a guide. The phone's selected card is built from the
  same pieces as the canvas card.
- QA: `test-cards` rewritten, `test-skip` updated.
- Verified: 30 card, canvas and guide checks; full `qa/regress.sh`
  on the final tree, 62 check runs clean.

## V5 design — Posters shown whole at 2:3

Recorded: 2026-11-15 15:36 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- Spatial cards show the whole poster at 2:3 (168 × 252); every other poster
  box was checked, and the desktop List and search thumbnails, which cropped
  slightly, are now 2:3. The generated fallback art is drawn at 2:3 too.
- `CARD_SIZE` is the one number the canvas reads, so rows, threads, hit areas
  and zoom-to-fit follow it.
- Verified: 28 canvas and poster checks; full `qa/regress.sh` on the final tree, 62 check runs clean.

## V5 feature — Connections / Titles / Guides

Recorded: 2026-11-15 15:36 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- The sections are Connections / Titles / Guides (pt: Conexões / Títulos /
  Guias). Titles' tabs read All | Unseen, Watchlist, Seen, each with a soft
  count pill (Watchlist and Seen tinted); Unseen counts released titles only,
  so it matches "43 of 60 seen".
- Titles' heading carries the progress (count, bar, share). "See connections"
  replaces "Show in Explore" in the details and is new on Up next.
- Verified: 24 checks the rename touches, the accessibility scan (English,
  Portuguese, dark); full `qa/regress.sh` on the final tree, 62 check runs clean.

## V5 improvement — Theme lab: no button; T opens it

Recorded: 2026-11-15 15:36 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- The floating Theme lab button is gone. T opens and closes it (never while
  typing), Esc closes it first; on a phone, a long press on the wordmark or
  `?lab` opens it. It starts closed on every load; production ignores all of
  it.
- Verified: `test-themelab` rewritten; full `qa/regress.sh` on the final tree, 62 check runs clean.
- Limits: a real iPhone long press not checked.

## V5 design — One quiet seen mark: the picker and guide stops

Recorded: 2026-11-15 15:36 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- A seen guide stop's number uses the quiet seen mark (soft green tint, tinted
  ring, green check) instead of a solid green disc; the promo strip's stops
  get the dark-glass version; "What have you seen?" ticks are dark glass with
  a green check and a softer ring.
- Includes check fixes the per-ticket QA found (`test-anim`, `test-segpill`,
  `test-progress`, `test-nav`).
- Verified: `test-picker`, `test-guides`, `test-promo`, `test-skip`,
  `test-contrast`; full `qa/regress.sh` on the final tree, 62 check runs clean.

## V5 improvement — Phone: the Grid view is removed

Recorded: 2026-11-15 15:36 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- My list (now Titles) is one list on the phone: the List / Grid switch and
  the guide's phone grid are gone, and a saved Grid setting or an old
  `?view=grid` link opens the List. The code only the Grid used is deleted
  (`MobileGrid`, `PhoneCard`, the grid recipes, the unused View menu).
- The status tabs carry `data-coll`, so the QA checks pick a tab by name.
- README's navigation section catches up with the sections.
- Verified: the checks the change touches; full `qa/regress.sh` on the final tree, 62 check runs clean.

## V5 maintenance — Theme lab: try visual directions on the real app

Recorded: 2026-11-15 15:36 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- A dev-only panel (`src/app/theme-lab.tsx`), in development and on Vercel
  previews only, never on redthread.tv: presets (the app's own look,
  Editorial, Studio), body and display typefaces, corner radius, density, and
  a pasted tweakcn / shadcn export as a Custom preset. The choice is kept on
  the device.
- `--font-sans` and `--spacing` moved to a plain `@theme` block so the lab can
  set them (AGENTS.md notes why).
- QA: new `test-themelab`.
- Verified: typecheck and build; full `qa/regress.sh` on the final tree, 62 check runs clean.
- Limits: real iPhone not checked.

## V5 improvement — The Account menu holds account things only

Recorded: 2026-11-15 12:04 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- Show unseen / seen / watchlist and "Mark what you've seen" left the Account
  menu; the collection lives in My list, and "Mark what you've seen" sits in
  My list's status row.
- Sync and sign-in errors read in plain language; the technical details go
  to the console.
- QA: `test-nav` checks the menu; `test-picker` opens the picker from My
  list.
- Verified: typecheck and build; full `qa/regress.sh` with the cards ticket,
  61 check runs clean.
- Limits: the signed-in menu and a real sync error were not seen by eye.

## V5 design — Simpler Spatial cards

Recorded: 2026-11-15 12:04 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- Nothing sits on the posters any more. Under each card: the title, a dot in
  its phase colour, the year, and a small check once seen.
- Hovering a card, or tabbing to its buttons, shows a band with the scores,
  the budget and Seen / Watchlist; touch screens and small zooms leave it
  out.
- Seen, when on, is a soft green tint everywhere instead of a solid fill.
- QA: new `test-cards`.
- Verified: typecheck and build; full `qa/regress.sh` with the Account
  ticket, 61 check runs clean; light and dark themes.
- Limits: the "What have you seen?" picker and guide stops keep their own
  seen marks (a follow-up ticket).

## V5 feature — Phone: bottom bar for Explore, My list and Guides

Recorded: 2026-11-15 12:04 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- The phone's bottom bar is Explore / My list / Guides; tapping the active
  tab scrolls back to the top. The header is the wordmark with search,
  Settings and Account buttons; search opens from its button and takes the
  keyboard at once.
- One row under the header holds Sort, Filters and a "2 of 60 seen" count.
  My list adds the collection tabs and a List / Grid switch; Guides shows
  the gallery.
- QA: `test-retap` rewritten for the bottom bar; the phone checks open search
  from its button and switch sections from the bar.
- Verified: typecheck and build; full `qa/regress.sh` with the desktop
  ticket, 60 check runs clean; 390×844 in English and Portuguese.
- Limits: real iPhone Safari not checked.

## V5 feature — Desktop: Explore, My list and Guides

Recorded: 2026-11-15 12:04 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- The desktop header is one row: the wordmark, Explore / My list / Guides
  tabs, search with a "/" shortcut, Sort and Filters (Type moved inside
  Filters), then sync, Settings and Account.
- Explore is the Spatial canvas; My list is the List with its title and the
  All / Unseen / Seen / Watchlist tabs, the only place the collection filter
  lives. Each section keeps its own sort and filters, remembered on the
  device.
- Guides shows a gallery of the guides when none is open (also at
  `?view=guides`); picking one opens it there, closing it brings the gallery
  back, and choosing My list closes it.
- "Show in Explore" in the details jumps to that title on the canvas.
- QA: new `test-nav`; the checks that used the view switch, the Guides
  button or the old header follow the tabs.
- Verified: typecheck and build; full `qa/regress.sh` with the phone ticket,
  60 check runs clean; the header fits on one row from 900px in English and
  Portuguese.
- Limits: the designs' bottom selection bar, progress chip and simplified
  My list rows were not built (Andre: keep the details panel; the list gets
  its own ticket).

## V5 improvement — One Sort menu for sort and order

Recorded: 2026-11-15 12:04 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval.

- One Sort menu replaces the six sort tabs, the Oldest / Newest button and
  the Order rows in Filters, on desktop and phone. Each choice reads as a
  plain phrase ("Release date, oldest first"); the trigger shows the full
  phrase from 1280px and the sort's short name below that
  (`SortMenu` and `sortPhrase` in `src/app/header-controls.tsx`).
- QA: the checks that picked a sort from the tabs or the Order rows go
  through the menu; `test-camera`, `test-fit` and the `test-jit2` pair lose
  their sort-tab cases.
- Verified: typecheck and build; full `qa/regress.sh` on this ticket's tree,
  58 check runs clean; desktop and phone in English and Portuguese.
- Limits: real iPhone Safari not checked.

## V5 maintenance — shadcn pass 6: guides, banners, Share and the app shell; the V3 stylesheets deleted

Recorded: 2026-11-15 01:23 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval, in V5's
first release.

- The guides (`src/app/guides-ui.tsx`: the menu, now shadcn's Popover; the
  meters, the desktop module, the phone dock, the guide List, Grid and table,
  Skip / Unskip, "Part of", the promotion and "caught up"), the pinned
  character's banner and pill, Share and the share-card dialog, Settings'
  gear and panel, and the rest of the app shell are on the design system.
  New recipe files `src/app/banners.tsx` and `src/app/shell.tsx` (listed with
  `@source`) hold the classes for markup in `app.tsx` and `mobile.tsx`.
- Deleted: `styles.css`, `styles-mobile.css`, `src/preflight-v4.css`, the
  `--v3-` tokens and the `v4` opt-in class. Tailwind's preflight covers the
  whole page; the only hand-written CSS left is in `src/index.css` (tokens,
  keyframes, a few page-level rules). The startup screen's classes are in
  `index.html`. No monospace in the UI.
- Fixed in passing: the guide's "Next stop" tag (unstyled since 2/5); seen
  Spatial cards now fade only their title, which fixes a 3.4:1 contrast on
  the year and budget in the light theme.
- From Andre's review: the Spatial cards' badge, Seen / Watchlist and rating
  chips are aligned again; "On watchlist" is white on the guide module's
  yellow; clicking a guide stop makes it the current one (the marker and
  "Stop n of N" follow); the labelled Seen / Watchlist buttons get a smaller
  pop and a tight halo; Share in the details is an icon-only square the
  height of Seen and Watchlist, so the row stays on one line in English and
  Portuguese.
- QA: `test-v4scope` now checks that no V3 stylesheet or token returns;
  `test-skip` and `test-share` read hook classes and names; `checks.json` maps
  the new files. AGENTS.md and README.md describe the setup without V3 sheets.
- Verified: typecheck and build; full `qa/regress.sh`, 59 check runs clean (a first run had one timing failure in `test-settings`, clean three times on its own and in the re-run); quick runs after
  each review fix; desktop 1440×900 and phone captures of the guide, the
  banner and pill, the details drawer and sheet, and the light Spatial canvas.
- Limits: the phone's tapped-card popup and the startup screen were checked
  by the QA runs, not by eye; signed-in state and a real iPhone not checked.
  In development the startup screen is unstyled for a moment (its styles come
  with the bundle); the built site loads them with the page.

## V5 fix — Phone welcome: the pinned buttons no longer cut the list mid-sentence

Recorded: 2026-11-14 23:12 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval, in V5's
first release.

- The welcome's pinned footer ("Seen some already?" and its two buttons) has
  a fade above it, so text scrolling under it fades out instead of being cut
  mid-line, and it reads as a list that carries on. The fade goes once the
  content is scrolled to its end (`src/app/about.tsx`, `useScrolledToEnd`).
  Same on the desktop welcome dialog. Content and copy unchanged.
- Verified: reproduced at 390×844 first ("Watch your way" cut by the
  footer), then checked the fade there and at 1440×900; test-welcome,
  test-picker, test-about and test-settings clean; full regression below.
- Limits: not checked on a real iPhone or in Portuguese.

## V5 maintenance — shadcn pass 5/5: menus and dialogs

Recorded: 2026-11-14 23:12 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval, in V5's
first release.

- About and the welcome, the desktop dialog shell (`ModalDialog`, shadcn's
  Dialog look, keeping its own focus trap, Escape and focus return), the
  sign-in reminder and the bulk confirmation, toasts and confetti, "What have
  you seen?", the Account menu (now shadcn's Popover), its phone sheet and
  avatar button, the sync status, Where to watch and the search suggestions
  are on the design system. Each file is listed with `@source`; its V3 rules
  are deleted.
- The toast keeps its own component in Sonner's look: its placement, one
  toast at a time, Undo, Share and the pause on hover are the app's.
- Fixed in passing: the `tsa-spin` keyframes had gone, so the Seen /
  Watchlist saving spinner and the account loading dots stopped turning.
- The guides, the pinned-character banner and pill, Share, the rest of the
  shell and deleting both V3 stylesheets moved to a new ticket ("shadcn pass
  6"). `styles.css` is now 1,081 lines and `styles-mobile.css` 292 (2,696 and
  753 at the start of the epic).
- The full regression's axe scan found the Account popover (a dialog) had no
  name; it now carries the Account title.
- Verified: typecheck and build; 22 targeted checks clean; desktop and phone
  captures of the welcome and the Account menu and sheet; full regression
  below.
- Limits: light theme of these surfaces, Portuguese and signed-in state not
  captured; not checked on a real iPhone.

## V5 maintenance — shadcn pass 4/5: List and Grid views

Recorded: 2026-11-14 23:12 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval, in V5's
first release.

- New `src/app/list-parts.tsx` (typed): the progress meters, score chips,
  the PH badge (a Badge), the search-match badge, the empty state, the phone
  List row and Grid card (shadcn's Card), the seen-run header and fold, and
  the layout recipes MobileGrid / MobileList use.
- Desktop List (`desktop-list.tsx`): rows and heads take the Table recipe,
  sort heads are ghost Buttons, the bulk bar uses Buttons and count Badges,
  and its More menu is a DropdownMenu. Same columns and column drops. It
  keeps its own grid rather than a `<table>` (sticky meters, container-query
  column drops, the reorder animation); the checkboxes stay native inputs in
  the Checkbox recipe, and the faces keep `Portrait` in the Avatar look.
- Numbers lost their monospace (tabular figures instead). The search-match
  text is 12px outside the Spatial canvas (was 9–10px). DropdownMenu sits on
  z-80 like Popover.
- QA: test-v4scope adds its own icon outside `.v4`; the guide's desktop view
  keeps its scroll frame (`.dlist.g-desk`) until the guides convert.
- Verified: typecheck and build; quick run clean after those two fixes;
  desktop 1440×900 light and dark (Release and By Phase, selection, mixed
  phase checkbox, bulk bar and More), phone 390×844 dark (List, Grid by
  phase with a seen run, meters, Up next); full regression below.
- Limits: Portuguese, phone light theme and signed-in state not captured;
  not checked on a real iPhone.

## V5 maintenance — shadcn pass 3/5: details drawer and phone sheet

Recorded: 2026-11-14 23:12 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval, in V5's
first release.

- The details body moved to `src/app/title-details.tsx` with the same order,
  content and actions: collapsible sections in the accordion look, "No scores
  yet" and the release badge as Badges, "See more" a link Button, Buttons
  elsewhere. "Set in" and the budget lost their monospace.
- The desktop drawer has shadcn's Sheet look and keeps its behaviour in
  `app.tsx` (modeless, no focus trap, the Escape ladder); every phone sheet's
  frame has the Sheet look and keeps its focus trap, Back entry and swipe.
- Verified: typecheck and build; quick run with the details checks, 39 check
  runs clean; signed-in captures of the drawer and phone sheets, dark and
  light; full regression below.
- Limits: not checked on a real iPhone.

## V5 maintenance — shadcn pass 2/5: Spatial canvas, cards and threads

Recorded: 2026-11-14 23:12 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval, in V5's
first release.

- The Spatial card (`src/app/spatial-card.tsx`), Seen / Watchlist and the
  seen marker (`status-actions.tsx`, outline Buttons used by every surface),
  the canvas chrome (`spatial-chrome.tsx`: zoom, band labels, meter frame,
  empty note, thread tooltip, the "64 titles" summary) and all five Up next
  layouts (`upnext.tsx`) are on the design system. Same marks, sizes and
  states; the canvas keeps its pixel sizes and performance rules; thread
  drawing untouched. No monospace.
- Verified: typecheck and build; three quick runs (39, 38, 38 check runs
  clean) and the fixes they found; signed-in captures, dark and light;
  full regression below.
- Limits: not checked on a real iPhone.

## V5 maintenance — shadcn pass 1/5: toolbar, header and filters

Recorded: 2026-11-14 23:12 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval, in V5's
first release.

- The desktop toolbar (`src/app/toolbar.tsx`), the Order toggle, View menu
  and collection switch (`header-controls.tsx`), and the phone app bar,
  bottom sort bar and Filters sheet (`phone-header.tsx`) are on shadcn's
  ToggleGroup, Popover and Button, in the same places with the same labels
  and fitting steps. Popover sits on z-80. No monospace.
- Behaviour from the library: each segmented group is one Tab stop with
  arrow keys inside; Escape on Filters and the View menu returns focus to its
  button.
- QA: `qa/run.js` quotes its `--require` path (the folder name has a space);
  test-release, test-fit, test-guidemode and four View-menu checks updated.
- Verified: typecheck and build; a full regression run with two failures,
  fixed and re-run clean; signed-in captures at 1440, 1240 and 1000px and on
  a 390px phone, dark and light; full regression below.
- Limits: not checked on a real iPhone.

The six entries above share one commit. The tickets were
built one after another in the same files (`styles.css`,
`styles-mobile.css`, `src/index.css`, `src/main.ts`, `mobile.tsx`,
`app.tsx`) without commits in between, so they could not be separated into
one commit each. Full `qa/regress.sh` on the pushed tree: 59 check runs clean.

## V5 maintenance — Working an epic: one leaf ticket at a time

Recorded: 2026-11-14 23:12 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval, in V5's
first release.

- `AGENTS.md` (Backlog workflow): when the user names an epic or a parent
  task, its leaf tickets are worked in Backlog order, one at a time (claim,
  build, verify, hand off to Awaiting review, then the next), stopping where
  the user said, at a Blocked ticket or an unmet "Before you start", and
  keeping to one epic or batch per session.
- Verified: read back in the file. Limits: documentation only.

## V5 maintenance — One master backlog in Notion

Recorded: 2026-11-14 17:56 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval, in V5's
first release.

- The backlog is now one Notion database for every version, **Red Thread -
  Backlog/Tasks (MASTER)**, under the top-level Red Thread page. It started
  as a copy of V4 Tasks; **Version** says which release a ticket is for,
  batches restart per version and Completion order runs on across versions.
  V3 Tasks and V4 Tasks are history, and new versions get no board of their
  own.
- `AGENTS.md` (Start of every session, Backlog workflow, Deferred work),
  `README.md`, `docs/V5-KICKOFF.md`, `docs/HANDOFF.md` and
  `docs/decisions.md` point at it.
- Verified: the master database's schema, views and rows read through the
  Notion connector (56 completed V4 tickets, 3 V5 tickets in Backlog, 11
  unversioned ideas in Deferred), matching V4 Tasks row for row.
- Limits: documentation only. Nothing in Notion was changed; the database's
  description still says "Shared V4 queue", and the New Major Version
  Checklist still describes a board per version.

## V5 maintenance — Two local folders, version tags and V5 sign-in

Recorded: 2026-11-14 17:23 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval, in V5's
first release.

- The local checkouts are now two folders named by role, inside
  `Developer/Red Thread/`: `red-thread-live` (`main`: merges and hotfixes)
  and `red-thread-wip` (the version in progress, `version/5.0` today). They
  replace `MCU Connections`, `MCU-V3`, `MCU-V4` and `Red Thread (V5)`; moved
  with `git worktree move`, `mv` and `git worktree repair`. Production
  hotfixes are made on `main` and merged into `version/5.0`.
- Shipped states are tagged on GitHub: `v2-import` (`f567dbf`), `v3-final`
  (`a44891a`), `v4.0` (`553e0ac`) and `v4-final` (`d11d5b5`). Every version
  branch and its Vercel preview is kept.
- The V5 preview is allowed for Google sign-in: its origin was added to the
  Google OAuth client and its address to Supabase's redirect URLs.
- `AGENTS.md`, `docs/V5-KICKOFF.md`, `docs/HANDOFF.md` and
  `docs/decisions.md` describe the two folders, the hotfix flow, the tags and
  the old sign-in addresses to retire in early 2027.
- Verified: `git worktree list` shows the two folders, both in step with
  GitHub; `npm run typecheck` in `red-thread-wip`; every production and
  preview address loaded (the V3 preview only at its `mcu-connections-…`
  address); the Google and Supabase lists re-read after saving.
- Limits: documentation only. Google sign-in on the V5 preview is untested
  (Google can take up to a few hours to apply the change). The Notion
  checklist still describes one folder per version.

## V5 maintenance — V5 workspace setup

Recorded: 2026-11-14 16:37 EST (-0500). Pushed to `version/5.0` (V5 staging);
merged to `main` (production) on 2026-11-15 after Andre's approval, in V5's
first release.

- Opens V5 on branch `version/5.0`, branched from `d11d5b5` (V4 Batch 8, the
  commit `main` and `version/4.0` shared), in the worktree `Red Thread (V5)`,
  deployed as the preview
  `https://red-thread-git-version-50-afr-bfcd.vercel.app/`. V5 is a
  look-and-feel release: art direction from Figma, UX/UI and branding.
- `AGENTS.md` retargeted to V5: `version/5.0` as staging, `version/4.0` as V4
  maintenance merged forward, merges to `main` from `version/5.0`, Notion
  **V5 Tasks** as the backlog (not created yet; until then, the Version = V5
  tickets on V4 Tasks), the **V4 ticket** field, batches restarting at Batch 1,
  the `V5` CHANGELOG prefix and recap title, and the Figma section no longer
  tied to V4.
- `docs/V5-KICKOFF.md` added: what V5 is (goals to be confirmed with Andre's
  scope), where everything lives, the first-session checklist, the order of
  work, Andre's to-do and the open decisions.
- `README.md` carries the V5 preview link and its sign-in redirect row;
  `docs/decisions.md` records the start of V5; `docs/HANDOFF.md` says where
  things stand; `package.json` is 5.0.0.
- Verified: `npm ci`, `npm run typecheck` and `npm run build` in the new
  worktree; `qa/setup.sh`; `qa/smoke.js` against the local build
  (`npm run preview` on port 8126: desktop and phone, no errors).
- Limits: documentation and configuration only — no app code, so no
  regression run. Google sign-in on the V5 preview waits on its Google and
  Supabase entries (Andre's to-do), so it is untested. The Notion V5 page and
  board and the V5 Figma file do not exist yet.


## V4 maintenance — test-segpill checks the slide frame by frame

Recorded: 2026-11-08 10:14 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-08 after Andre's approval, in Batch 8.

Notion V4 Tasks, "QA: test-segpill's slide check can miss the slide on a
loaded machine". A slow regression run (11 minutes against 8) failed
`test-segpill`: its one sample, 90ms after the click, landed after the 300ms
slide had finished. The app was fine.

- The check records the pill's place on every frame from the click and
  expects places between the start and the end (11-12 of them in practice).
  The new Batch 8 check, test-micro, does the same throughout.
- Verified: test-segpill twice; full Batch 8 regression on the final tree (59
  check runs clean).

## V4 fix — Marking a title no longer nudges its buttons while it saves

Recorded: 2026-11-08 10:14 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-08 after Andre's approval, in Batch 8.

Notion V4 Tasks, "Signed in: marking a title briefly pushes the Seen /
Watchlist buttons left (the saving spinner)". Signed in, the saving spinner
was added after the two buttons while a mark saved, pushing them about 12px
left for a moment (Andre's screen recording, desktop List).

- The spinner is now a small badge on the corner of the button being saved
  (the first button while the collection loads), out of the layout.
- test-micro: with the spinner on a List row's Seen button, neither button
  moves.
- Verified: frames from the recording; test-micro; full Batch 8 regression on
  the final tree (59 check runs clean). A real signed-in save is still to be
  seen on staging.

## V4 design — A pinned character's thread draws itself

Recorded: 2026-11-08 10:14 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-08 after Andre's approval, in Batch 8.

Notion V4 Tasks, "Micro-interaction: a pinned character's thread draws
itself".

- Pinning a character strokes each segment of its thread in, one after another
  in the order its titles are laid out (about 0.8s in all), once the cards have
  landed. Hovering lights the thread at once, as before. Reduce motion: at
  once.
- test-micro: Tony Stark's 11 segments, staggered, none finished as the cards
  land, all finished 1.6s later; hovering draws nothing.
- README describes Batch 8's motion.
- Verified: test-micro; full Batch 8 regression on the final tree (59 check
  runs clean). Not tried on a real iPhone.

## V4 design — Up next slides to the next title

Recorded: 2026-11-08 10:14 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-08 after Andre's approval, in Batch 8.

Notion V4 Tasks, "Micro-interaction: Up next slides to the next title when one
is marked seen".

- In all four Up next layouts, the title just marked slides out to the left
  (an inert copy, hidden from screen readers) while the next slides in from
  the right; the card keeps its size. Reduce motion: an instant swap.
- test-micro: desktop meter row and phone chip mid-slide, heights unchanged,
  then settled; nothing leaving with Reduce motion.
- Verified: test-micro; full Batch 8 regression on the final tree (59 check
  runs clean).

## V4 design — Cards a filter brings back fade in

Recorded: 2026-11-08 10:14 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-08 after Andre's approval, in Batch 8.

Notion V4 Tasks, "Micro-interaction: cards fade softly when a filter changes".
A collection change already faded cards to and from their dimmed look; cards
that a type, phase, budget or Released filter brings back popped in.

- They now fade in over 300ms, opacity only (no per-card GPU layer). Not on
  first paint, nor when Spatial opens again from List. Reduce motion: none.
- test-micro: none on first paint or after List; Iron Man caught mid-fade
  coming back; a collection change caught mid-dim; at once with Reduce motion.
- Verified: test-micro; full Batch 8 regression on the final tree (59 check
  runs clean). Cards that a filter removes still go at once.

## V4 fix — The Seen / Watchlist counters finish their bump

Recorded: 2026-11-08 10:14 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-08 after Andre's approval, in Batch 8.

Notion V4 Tasks, "Micro-interaction: the Seen check pops in and the Seen /
Watchlist counters tick". The pop and the counters' bump already existed, but
the counter's bump and number roll were cut off about 20ms in: its direction
was worked out on each render, so the next one dropped it.

- `CountBadge` keeps the direction until the bump ends (about 460ms now).
- test-micro: a List row's Seen plays the pop and the bump, still ticking
  250ms in; neither with Reduce motion.
- Verified: traced in the browser (23ms before, about 460ms after); test-
  micro; full Batch 8 regression on the final tree (59 check runs clean).

## V4 design — Guide meters fill smoothly

Recorded: 2026-11-08 10:14 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-08 after Andre's approval, in Batch 8.

Notion V4 Tasks, "Micro-interaction: progress bars fill smoothly". The All
titles and phase meters already filled; the guide meters jumped.

- The guide card's and the phone dock's segments fade to their lit colour
  (260ms) and the Guides menu bars fill (600ms). Nothing animates on load.
- The phase meters' staggered light-up now respects the Reduce motion setting
  (the rule shortened animations but kept their delays).
- test-micro: the All titles bar is caught mid-fill after marking Up next; the
  guide segments carry their fade; neither with Reduce motion.
- Verified: test-micro; full Batch 8 regression on the final tree (59 check
  runs clean).

## V4 design — Icon buttons give a little when pressed

Recorded: 2026-11-08 10:14 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-08 after Andre's approval, in Batch 8.

Notion V4 Tasks, "Micro-interaction: a press effect on icon buttons".

- Settings, guides and account buttons, stepper arrows, close buttons, zoom
  buttons, Seen / Watchlist, Up next and share buttons shrink to 92% while
  pressed and spring back (the separate `scale` property, so no button's own
  transform is touched). Disabled buttons don't react; Reduce motion: none.
- New check `qa/test-micro.js`, which holds all of Batch 8: pressed scale 0.92,
  released none, none with Reduce motion.
- Verified: test-micro; full Batch 8 regression on the final tree (59 check
  runs clean). Not tried on a real iPhone.

## V4 design — The selection slides in the toolbar's segmented groups

Recorded: 2026-11-02 22:54 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 7.

Notion V4 Tasks, "Interface animation: sliding selection in the segmented
controls, plus other micro-interactions". Picking another item in a group
now slides the selection across to it instead of switching it over.

- New `src/app/seg-pill.tsx`: one pill behind a group's buttons that measures
  the selected button and moves to it (300ms, the layout curve). It fits any
  language, Text size or compact toolbar step, settles without a slide on first
  paint and on resizes, and moves at once with Reduce motion.
- In sort, type, collection (desktop and phone), view, the character banner's
  mode switch, and the filter popover's Budget, Released and Order groups. The
  phase group keeps its own coloured pills.
- New check `qa/test-segpill.js`: on the selected button in every group in
  English, Portuguese and at Large text; mid-slide then aligned after a change;
  immediate with Reduce motion (setting and system); the phone row.
- Verified: those checks; measured the slide in headless Chromium; full Batch 7
  regression on the final tree. The other suggested micro-interactions are
  Batch 8.

## V4 improvement — D and L switch the theme on the phone layout too

Recorded: 2026-11-02 22:54 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 7.

Notion V4 Tasks, "D / L theme shortcut on the phone layout too". The keyboard
shortcut was off on the phone layout, so it did nothing in Chrome's device
preview or on a tablet with a keyboard.

- D and L now work on the phone layout, with the same rules (never while
  typing, in a menu or dialog, or with a modifier held), and screen readers
  hear the new theme there too.
- `qa/test-settings.js` expects the phone layout to switch, announce and switch
  back.
- Verified: test-settings; full Batch 7 regression on the final tree.

## V4 design — The work-in-progress Red Thread logo: push pin and wordmark

Recorded: 2026-11-02 22:54 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 7.

Notion V4 Tasks, "Apply the WIP Red Thread logo (push pin + wordmark) and
favicon". Andre's work-in-progress logo replaces the placeholder: a red push
pin and a "Red Thread" serif wordmark.

- `src/assets/logo-mark.svg` is now the pin, so every place that draws the mark
  follows: toolbar, phone app bar, Welcome/About, startup screen, share cards,
  link previews and icons. New `src/assets/logo-wordmark.svg` holds the
  lettering, drawn as a mask in the text colour, so one file serves light and
  dark. Both stay single files, so the next version is a swap.
- The toolbar and the phone app bar show pin and lettering in the designer's
  lockup proportions, at the same size on both (Andre found the first desktop
  size a bit big); the name stays as text for screen readers.
- New `--logo` token, the designer's `#c41e3a` in both themes, paints the mark;
  `--brand` stays for interface accents.
- Icons redrawn in the designer's "dark bg" favicon colours (red pin on navy),
  the pin larger than in the padded source file.
- Share cards and link previews keep the mark's shape (a tall mark was being
  stretched to a square).
- Verified: test-logo (pin sizes and colour, the wordmark's file, colour per
  theme, size, aria-hidden); looked at desktop light and dark, phone in
  Portuguese, 320px, the icons and the link preview; full Batch 7 regression on
  the final tree. Not checked: a real iPhone.

## V4 improvement — Stepping through a character or guide keeps the landing's zoom

Recorded: 2026-11-02 22:54 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 7.

Notion V4 Tasks, "Desktop Spatial: character and guide stepping zoom to 70%,
smaller than the landing". On a wide screen the landing opens at 100%, but
stepping through a pinned character or a guide landed every stop at a fixed
70% (a V3 floor tuned for laptops), so the cards felt small.

- Desktop stepping and the re-centring after a title's details close now use
  the landing's own reading zoom (about 7.5 titles across, capped at 100%):
  100% on windows 1,466px and wider, the landing's smaller zoom on narrower
  ones. A bigger zoom chosen by hand is kept. Phones unchanged.
- New check `qa/test-stepzoom.js`: 100% at 1600px and 87% at 1280px for
  character and guide steps, and a chosen zoom kept; `test-refocus` expects
  the reading zoom instead of 70%.
- Verified: the checks above, and in the browser at 1600 and 1280px; full
  Batch 7 regression on the final tree: 58 check runs clean. Not checked on Andre's own screen.

## V4 fix — test-camera no longer clicks a hidden card

Recorded: 2026-11-02 20:47 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 6.

Notion V4 Tasks, "test-camera fails intermittently". The check failed 3 runs in
4 on the unchanged Batch 5 commit: in its A → B step it picked Iron Man 3, a
card hidden outside A's ring, so the press hit empty canvas, closed A and left
nothing selected. The app was fine.

- `centerCard` skips `.ring-hidden` cards.
- The B click waits for the cards to stop moving, hovers, finds B where it now
  is and presses only when the pointer is on B; attempts are reported as
  `ringClickAttempts`, and a failed one says why.
- Verified: 20 runs in a row, 20 passed on the first click; full Batch 6
  regression on the final tree.

## V4 maintenance — The rename to Red Thread reaches GitHub, Vercel and sign-in

Recorded: 2026-11-02 20:47 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 6.

Notion V4 Tasks, "Rename the app to Red Thread (redthread.tv)". Andre's
answers: names `red-thread`; a simple redirect from the old address; Claude
makes the dashboard changes with his approval for each.

- Outside the code, approved one by one: GitHub `AndreFelipeRibeiro/MCU-Connections`
  → `AndreFelipeRibeiro/red-thread` (old links and Git addresses redirect),
  with redthread.tv as its website; Vercel project `mcu-connections` →
  `red-thread`; Supabase allows the new staging address and is named Red
  Thread; Google's OAuth client allows redthread.tv and the new staging
  address, and its consent screen names the app Red Thread; the Google Cloud
  project and the Notion pages are named Red Thread.
- `mcu-connections.vercel.app` redirects to `https://redthread.tv`, path and
  query kept (`vercel.json`, and `middleware.ts` for the home page in case
  middleware runs first). Visitors signed out there arrive without the
  progress saved on that address; signed-in visitors sync it back.
  `red-thread.vercel.app` belongs to another project, so the old address stays
  this project's own production alias.
- npm packages `red-thread` and `red-thread-qa`; the design preview, comments,
  the `qa/smoke.js` examples, README, AGENTS.md, HANDOFF.md, decisions.md and
  the V4 brief titles; the calendar recap title becomes "Red Thread V4 –
  Backlog batch n".
- Kept as `mcu` on purpose, as one rule (Andre, after a full pass over every
  remaining "MCU"): everything people see says Red Thread, and `mcu` stays the
  internal prefix (saved-data keys, `window.MCU_*`, CSS classes), because the
  saved-data keys can't change without wiping progress. "MCU" meaning the
  Marvel Cinematic Universe and history files stay too.
- `qa/test-previews.js` checks the redirect rule (old host redirected;
  redthread.tv, www, staging and localhost not) and the middleware's 308s.
- Verified: each dashboard change read back after saving; the old GitHub
  address answers 301; Vercel's Git connection shows the new repository; full
  Batch 6 regression on the final tree: 56 check runs clean; staging smoke
  check clean. Still to do: the local folders (`red-thread`, `red-thread-v4`;
  commands on the ticket, run with every session closed) and, in about three
  months, removing the old addresses from Google and Supabase.

## V4 design — Link previews: the red thread, X tags and the old image retired

Recorded: 2026-11-02 20:47 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 6.

Notion V4 Tasks, "Social media post cover art". Most of it had landed with
Batch 3's link previews ("Share 3/3"), which replaced the V3 `og-image.jpg`
with a card the build draws under the Red Thread name. This finishes it.

- The app-wide card (`og/default.png`) draws the lines tying its cards together
  in the brand red, so the picture is the name; the cards keep their phase
  colours (`src/share-card/previews.ts`).
- `index.html` gains `twitter:title`, `twitter:description` and
  `twitter:image:alt`, equal to their `og:` tags, and a canonical link to
  `https://redthread.tv/`. Every title, character and guide page the build
  writes sets all of them to its own values, its canonical being its own
  address (`src/share-card/meta.ts`).
- The V3 `og-image.jpg` ("MCU Connections") is deleted; `vercel.json`
  redirects its address to `/og/default.png`, so a client that cached it gets
  the new card.
- `qa/test-previews.js` now also fails if a page's `twitter:` tags differ from
  its `og:` tags, its canonical isn't its own address, a preview tag says MCU
  Connections, an image reaches 300 KB (WhatsApp skips bigger ones; the largest
  is 62 KB), or the build still ships `og-image.jpg`.
- Verified: build and test-previews (172 preview pages); the new card looked
  at full size and at 300 px wide; full Batch 6 regression on the final tree:
  56 check runs clean; staging smoke check clean. Limits: at 300 px the small
  "Red Thread" beside the logo is about 9 px (headline clear; chat apps print
  the site name under the image). The Facebook and LinkedIn re-scrapes and the
  iMessage, WhatsApp and Slack paste checks need production. No social profile
  art (no accounts yet).

## V4 improvement — The Avengers: Doomsday newcomers join the catalog

Recorded: 2026-11-02 12:50 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 5.

Notion V4 Tasks, "Add the confirmed Doomsday newcomers to the catalog".
Thirteen characters confirmed for Avengers: Doomsday were missing, so they drew
no threads. Characters: 89 → 102.

- John Walker (Falcon and the Winter Soldier, Thunderbolts*, What If…? season
  3, Marvel Zombies), Joaquín Torres (Falcon and the Winter Soldier, Brave New
  World), Namor (Wakanda Forever, Marvel Zombies), Ava Starr (Ant-Man and the
  Wasp, Thunderbolts*, Marvel Zombies), Cassie Lang (both Ant-Man films,
  Endgame, Quantumania), Bob Reynolds (Thunderbolts*), Charles Xavier
  (Multiverse of Madness), Remy LeBeau (Deadpool & Wolverine).
- Doomsday only: Hank McCoy (his other appearance is a post-credits scene),
  Erik Lehnsherr, Kurt Wagner, Raven Darkhölme, Scott Summers.
- Cassie Lang credits Abby Ryder Fortson in the first two Ant-Man films and
  Emma Fuhrmann in Endgame. TMDB portraits for all 13 and both recast
  performers.
- Sources: `doomsdayNewcomers` in `docs/CATALOG-SOURCES.json`, and
  `docs/CATALOG-AUDIT.md`.
- Verified: Doomsday's details list 30 characters; every portrait address
  returns an image; test-threads; Full Batch 5 regression on the final tree: 56
  check runs clean. Not checked: portraits rendering in a real browser.

## V4 feature — Text size starts from the iPhone's Text Size

Recorded: 2026-11-02 12:50 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 5.

Notion V4 Tasks, "Text size: start from the iPhone's system Text Size". On an
iPhone or iPad, until a size is picked in Settings, Text size starts from the
system Text Size.

- Read through WebKit's `-apple-system-body` font, which follows Dynamic Type:
  15px or less → Small, 16–17 → Default, 19 and up → Large (Accessibility sizes
  included). iPhone and iPad only; desktop Safari and everything else are
  unchanged.
- Applied before the first paint (the copy in `vite.config.js`), and again when
  the app comes back from the background, so a change in iOS flows through.
- Only a choice made in Settings is saved, now Default included; Settings shows
  the size it picked and says "Matches the Text Size set on this device until
  you pick one."
- `qa/test-textsize.js` plays an iPhone (its user agent and a stand-in for the
  system font) at seven sizes, the Settings note, a choice winning across a
  reload, a background change, and Android and desktop ignoring it.
- Verified: Full Batch 5 regression on the final tree: 56 check runs clean.
  **Not checked on a real iPhone** with its Text Size changed; headless
  Chromium has no Dynamic Type.

## V4 fix — Room around "Mark what you've seen"

Recorded: 2026-11-02 12:50 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 5.

Notion V4 Tasks, "Account menu: "Mark what you've seen" text sits too close to
the button's edges". The account menu's two-line button had its text touching
the top and bottom edges.

- **Cause:** every button in that menu has a fixed 32px height, too short for
  two lines.
- The button now grows to fit, with 8px padding top and bottom (52px minimum on
  the phone sheet); Portuguese at Large wraps to three lines and the button
  grows with it.
- `qa/test-picker.js` fails if the text comes within 6px of the edge.
- Verified: measured in the browser at every Text size in English and
  Portuguese, desktop and phone (9px each side). Full Batch 5 regression on the
  final tree: 56 check runs clean.

## V4 fix — Announced casts of unreleased titles

Recorded: 2026-11-02 12:50 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 5.

Notion V4 Tasks, "Verify announced casts of unreleased titles (Doomsday, Secret
Wars, VisionQuest…)". Every character listed for a title not yet out was
checked against an announcement; Andre approved the changes.

- Avengers: Doomsday drops Peter Parker (Tom Holland is in no official cast
  list or trailer); the other 17 are confirmed.
- Avengers: Secret Wars is now Doom, Steve Rogers, Shang-Chi and Shuri (was
  Alexei, Sam, Vision, Peter, Shang-Chi; four of those were leaks or fan lists
  only).
- Daredevil: Born Again season 3, Friendly Neighborhood Spider-Man season 2,
  VisionQuest and the seven variant mappings checked: no change.
- Sources in `docs/CATALOG-SOURCES.json` (`castSources`, `castEvidence`) and
  `docs/CATALOG-AUDIT.md`.
- Verified: test-threads; Full Batch 5 regression on the final tree: 56 check
  runs clean.

## V4 improvement — Opening a title closes Settings

Recorded: 2026-11-02 12:50 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 5.

Notion V4 Tasks, "Close Settings when a title is opened". On desktop, opening a
title while Settings was open loaded its details behind the panel.

- A Spatial card, a List row, search, Up next or a guide stop now closes
  Settings and shows the details, the title already open behind it included.
- Settings slides out (240ms), then the details slide in, instead of Settings
  vanishing at once. The panel stays mounted while it leaves (`settingsShown`),
  ignores clicks and Escape, and slides back if reopened mid-way.
- `qa/test-settings.js`: a card, the card already open, a List row, and every
  frame's position of both panels (Settings seen sliding, never both on screen,
  then the details seen sliding).
- Verified: Full Batch 5 regression on the final tree: 56 check runs clean. Not
  checked: Safari, Firefox.

## V4 fix — Don't promote a finished guide; celebrate it instead

Recorded: 2026-11-02 12:50 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 5.

Notion V4 Tasks, "Don’t promote a guide that the user has already finished it".
A returning visitor was offered a guide they had already finished, and
finishing one earned nothing.

- **Cause:** the pick ran before a signed-in account's titles had loaded, so
  every guide looked unfinished. It now waits for the collection to settle
  (`useCollection().settled`), reads the titles again when it fires, and swaps
  or closes the offer if a sync shows that guide finished.
- **The order now:** an unfinished guide for a release in the next 60 days;
  else, when that guide is finished, the caught-up moment for the release
  (confetti, countdown, Share), whatever the other guides' progress; else the
  evergreen guide; else the unfinished guide closest to done; else, with every
  guide finished, the caught-up moment for the next release (or with no
  countdown). Each guide is offered once per device, each caught-up moment once
  per release.
- New wording in English and Portuguese for the caught-up moment and the
  "picked for you" offer.
- `qa/test-promo.js`: titles arriving late, a guide finished while offered, the
  closest guide, the guide-finished moment (then the evergreen guide), every
  guide finished on three dates, desktop and phone, English and Portuguese.
- Verified: Full Batch 5 regression on the final tree: 56 check runs clean. Not
  checked: a real Google sign-in round trip (simulated by titles arriving after
  load).

## V4 design — Light theme polish

Recorded: 2026-11-02 12:49 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 5.

Notion V4 Tasks, "Light mode polish: rating pills, card hover, Spatial
background, progress bar". Four light-theme fixes from Andre's screenshots, and
softer shadows on Spatial's floating pieces.

- IMDb and RT pills sit on the card colour with a thin border in the light
  theme (Spatial cards, the List, the details, the phone), instead of a dark
  chip.
- A highlighted card's outline is one light hairline with a soft shadow,
  instead of a heavy grey double line.
- Spatial's light background has two soft colour washes (warm top left, cool
  bottom right) and a fainter dot grid; no pattern. Cards get a gentler shadow.
- The All titles progress bar is red (`--brand`) in both themes.
- The guide banner, Up next chip, line tooltip, toasts and bulk bar have a much
  lighter shadow in the light theme.
- Verified: test-contrast and the accessibility scans in both themes,
  in-browser at desktop and phone sizes. Full Batch 5 regression on the final
  tree: 56 check runs clean. Not checked: Safari, Firefox, a real phone.

## V4 feature — D and L switch the theme on desktop

Recorded: 2026-11-02 11:55 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 5.

Notion V4 Tasks, "Desktop keyboard shortcut: D for dark mode, L for light
mode". On desktop, pressing D switches to the dark theme and L to the light
one.

- Saved like choosing it in Settings (Theme), so it lasts across visits;
  Settings → Appearance mentions the shortcut under Theme.
- Ignored while typing (search, any field), with Ctrl, Cmd or Alt held, on a
  held-down key, while a menu or dialog is open, and on the phone layout.
- Screen readers hear "Dark mode" or "Light mode" (a polite live region).
- `qa/test-settings.js` covers D, L, typing "daredevil" in search, the Settings
  note and the phone layout.
- Verified: committed on its own on top of Batch 4, with `bash qa/quick.sh
  test-settings` (18 check runs clean) and `npm run typecheck`; also part of
  the full Batch 5 regression (56 check runs clean). Not checked: Safari,
  Firefox, a real screen reader.

## V4 improvement — Bigger text and a Text size setting

Recorded: 2026-11-02 09:31 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 4.

Notion V4 Tasks, "Font size increase". Text is bigger by default and follows
one type scale; Settings adds Text size.

- **One type scale in rem** (`--fs-xs` 12px … `--fs-7xl` 68px,
  `src/index.css`): 316 pixel font sizes converted, so text follows the
  browser's default font size. The Spatial canvas's cards keep px (they have
  zoom).
- **Bigger by default:** no informative text under 12px; desktop body text
  15–16px; Tailwind's `text-xs` / `text-sm` one step up (13 / 15px). **Phones**
  set body text at 14px, the bottom nav at 12px, and draw the search field at
  13px while its own font stays 16px or more, so iPhones don't zoom on focus.
- **Settings → Text size: Small / Default / Large**, kept per device and
  applied before the first paint. Small is 87.5%; Large is 106.25% on desktop
  and 112.5% on phones, where the bottom nav and search grow only to 106.25%.
- **Controls grow with the text, never shrink:** heights are `max(Npx, N/16
  rem)` (162 declarations) and Tailwind's spacing unit is `max(0.25rem, 4px)`,
  so Large gets taller buttons and Small keeps today's touch targets.
- **Fits:** the desktop sort row steps down by measuring instead of width
  breakpoints; the desktop List's columns are in rem and drop earlier with
  bigger text (all 12 at 1280px by Default); the phone progress header wraps;
  rows count a label eating into its padding as not fitting.
- New `qa/test-textsize.js` (the 12px floor, the three sizes, phone sizes,
  controls, List columns, 200% zoom); `test-fit` takes a Text size and the full
  run adds Portuguese at Large; `test-listkeys` measuring fix.
- Verified: full regression, 56 check runs clean; `test-fit` for English and
  Portuguese at every size and width; in-browser at 375 and 1280–1440px in both
  languages. Not checked: a real phone, Safari, Firefox, the browser's own
  font-size preference, iOS's system Text Size (its own ticket).

## V4 fix — Portuguese header rows fit; test-fit fails on overflow

Recorded: 2026-11-02 09:31 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-02 after Andre's approval, in Batch 4.

Notion V4 Tasks, "Top nav (PT) / content overflowing". The phone's second
header row ran past the right edge in Portuguese; it now fits at every width.

- **Wording:** the phone sort bar says **Lançados**; the desktop List's column
  says **Lançamento** (Andre's choice).
- **The phone collection row fits by measuring** (`useFitSteps`,
  `src/app/mobile.tsx`): it tries every label, then an icon-only view menu,
  then only All and the selected option labelled, then "Para ver" for "Para
  assistir" (approved), and keeps the first step that fits. It re-measures on
  resize, language, selection, view and font load, and the row is held to the
  screen's width. Before, Portuguese ran about 27px past the edge at 430px and
  29px at 320px.
- The short label is hidden in every other switch, the desktop toolbar's
  included.
- **`test-fit` now fails** on a control past the screen or its row, overlapping
  toolbar controls, a label past its button, a switch showing both labels, or
  sideways scroll, and checks the phone collection row and 375px. Its
  Portuguese Watchlist pass now really selects Watchlist.
- Sweep of every surface in Portuguese and English at phone and desktop widths:
  nothing else overflowed.
- Verified: `test-fit` against the old build fails in Portuguese and is clean
  on this one in both languages; full regression with the font-size change, 56
  check runs clean. Not checked: a real phone, Safari, Firefox.

## V4 feature — Share cards and link previews; links go to redthread.tv

Recorded: 2026-11-01 21:52 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in Batch 3.

Notion V4 Tasks, "Share 2/3 — Progress and guide share card (image)" and
"Share 3/3 — Link previews per title, character and guide", committed
together because they are built from one set of templates
(`src/share-card/`); and "Share 1/3", revision 2.

- **Links go to https://redthread.tv/** (Andre), which serves production.
- **Share cards:** your progress, a finished guide and the celebration
  toasts share a 1080×1350 image drawn on the device, with the link. Phones
  that can share files send it through the share sheet (Share image);
  elsewhere: Download image and Copy link. Dark palette whatever the theme,
  the visitor's language, no personal details. Nothing on first load; opening
  a card loads about 340 KB (gzip).
- **Link previews:** the build draws a 1200×630 preview for the app-wide card
  and every title, character and guide (160 images, about 3.5 s,
  `scripts/og-previews.js`), and a copy of the page with that preview's tags;
  `middleware.ts` (Vercel Routing Middleware) serves it to `/?title=`,
  `/?char=` and `/?guide=`. Unknown ids and every other request pass through.
  The app-wide card is redrawn with the Red Thread name and mark.
- Templates take colours from `src/index.css` and the logo from
  `src/assets/logo-mark.svg`. New dependencies, pinned: `satori` 0.33.5,
  `@fontsource/inter` 5.3.0, `@resvg/resvg-js` 2.6.2 (build only).
- **Verification:** new `qa/test-previews.js` (every preview image and page,
  tags pointing at redthread.tv, pages identical to index.html otherwise, the
  middleware run against the built files, the app boots from a preview page);
  `test-share` covers the cards on desktop and phone; full regression 54
  check runs clean.
- **Limits:** the middleware is proven only once deployed; previews are
  English only; real share sheets with an image and Safari's canvas are not
  tested. Google sign-in from redthread.tv needs that address allowed in
  Supabase and the Google client.

## V4 feature — Share buttons and links

Recorded: 2026-11-01 21:52 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in Batch 3.

Notion V4 Tasks, "Share 1/3 — Share buttons and links".

- **Share** at every point: a title (details drawer and phone sheet), a
  pinned character (banner, phone pill), a guide (card, Spatial row, phone
  header), your progress (account), the app (About, Settings) and the
  celebration toasts (after Undo).
- One helper, `src/app/share.tsx`: phones open the system share sheet with a
  short message in the visitor's language; elsewhere the link is copied and a
  "Link copied" toast is announced. A cancelled sheet does nothing; sharing
  adds no history entry. Links carry only `?title=`, `?char=` or `?guide=`.
- **Verification:** new `qa/test-share.js` (every point on desktop and a
  375px phone with a stubbed share sheet, links open what they shared,
  keyboard, Portuguese); `test-details` follows the new actions row; full
  regression 53 check runs clean.
- **Limits:** a real phone's share sheet is not exercised. On phones the
  pinned pill gives longer names ("Natasha Romanoff") about 20px less room.

## V4 feature — Settings, laid out like a phone's settings app; the public name is Red Thread

Recorded: 2026-11-01 21:52 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in Batch 3.

Notion V4 Tasks, "Settings menu" (two revisions after Andre's first look).

- **Settings:** a gear in the desktop toolbar and the phone app bar opens a
  panel from the right (desktop, in the details drawer's place) or a sheet
  (phones). It holds theme (a Light / Dark / Auto segmented control),
  language (checkmark rows), the where-to-watch country, Reduce motion and
  Celebrations (switches), this device's actions (reset guide progress, show
  the welcome again, clear this device, with a confirmation), and About, the
  fan note and the version. Grouped rounded lists with hairlines, rows at
  least 44px. The theme control and both language menus are gone; the
  Welcome offers a language choice.
- **Reduce motion** puts `reduce-motion` on `<html>`, which cuts every
  transition and animation; scripts ask `window.MCU_MOTION.reduced()`.
  Celebrations off: no confetti.
- **Sync:** signed-in visitors' preferences sync through a new
  `user_preferences` table (`schema.sql`, idempotent; Andre runs it in
  Supabase). Until it exists, preferences stay on the device and nothing fails.
- **Red Thread everywhere a visitor reads:** About and Welcome, the fan note,
  the startup error and the link-preview tags no longer say MCU Connections
  (Andre: the public name is Red Thread). Recorded in AGENTS.md.
- First surface built from the shadcn components (Radio group, Select,
  Switch, Label, Button), opted into `v4`.
- **Verification:** new `qa/test-settings.js` (every setting applies at once
  and survives a reload, keyboard and Escape ladder, device actions, phone
  Back, the theme labels fit at 320px in Portuguese, axe clean in both
  themes); `test-i18n` and `test-layers` follow the moved controls; full
  regression 52 check runs clean, then quick runs after the rename.
- **Limits:** account sync is untested until the table exists (two-browser
  check); not checked on a real phone, Safari or Firefox.

## V4 fix — character variants light their whole thread, and every lit line ends in lit cards

Recorded: 2026-11-01 19:18 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in Batch 3.

Notion V4 Tasks, "Re-check all the title and character connections". Hovering
Captain Carter drew a lit line into Avengers: Doomsday while Doomsday stayed
dimmed. Lines followed a character's identity (Peggy and Captain Carter are one
thread) but lit cards followed the exact character only.

- **One rule for cards and lines (Andre's Option A):** hovering or pinning a
  character lights every title of its identity (Captain Carter lights Peggy
  Carter's titles; He Who Remains and Victor Timely light Kang's; Sylvie,
  Loki's; White Vision, Vision's; Raimi and Webb Peter, Peter Parker's), and a
  line is emphasised only when both its cards are lit. A pinned performer keeps
  their own credited titles.
- **Line labels:** a line is labelled with the variant(s) in both titles, so
  No Way Home → Your Friendly Neighborhood Spider-Man is Holland's Peter, not
  whichever Peter was listed first.
- **Counts follow:** the search suggestion and the banner count the identity's
  titles; parts several people played keep the named performer's own share.
- Supersedes the 2026-10-28 "one exact portrayal" rule (docs/decisions.md).
- **Verification:** new `qa/test-threads.js` (425 hovers and 14 pins; every
  lit line ends in two lit cards, counts match): 0 errors, against 261 on the
  build before the fix. `qa/test-pickperson.js` updated to the identity
  counts. `bash qa/quick.sh test-threads` clean; full regression (52 check
  runs) clean on the tree that also holds the Settings work. Headless
  screenshots of Andre's example in both themes.
- **Limits:** variants played by someone else now light that identity's other
  titles too (pinning Raimi Peter lists Tom Holland's titles), which Andre
  accepted with the ticket. Not checked on a real phone, Safari or Firefox.
  The announced casts of unreleased titles are their own ticket.

## V4 design — toolbar and phone header controls back to V3's heights

Recorded: 2026-11-01 09:02 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Notion V4 Tasks, "Phase 4 — Toolbar and app bar (revision)". Andre found the
re-skinned controls too short: the first pass had set them to shadcn's 36px
(desktop) and 40px (phone). They are back to V3's heights.

- **Desktop toolbar:** every control 44px again (search, Order, Filters,
  All/Films/Series, Guides, language, account, the sort tabs, the collection
  switch, Spatial/List), with 34px segments inside a group. The theme control
  is as tall as its neighbours; its buttons stay 28px wide so the Portuguese
  top row still fits at 1280px. Toolbar 129px, as in V3.
- **Phone app bar:** search, Order, Filters and View are 44px touch targets,
  the top row 38/40px, the bar 170px, as in V3.
- Measured against the pre-reskin build (desktop at 2000px, phone at 390px):
  every control matches. `test-fit`'s layout numbers in both languages are
  identical to V3's.

## V4 design — Red Thread placeholder logo, name and page title

Recorded: 2026-11-01 09:02 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Notion V4 Tasks, "Placeholder new logo". A placeholder Red Thread mark replaces
the rainbow square, and the header, home link, page title and icons say Red
Thread. The link preview, About copy and startup error keep MCU Connections
until the rename ticket.

- **One file:** `src/assets/logo-mark.svg`, used as a CSS mask painted with a
  new `--brand` token (light and dark), in the toolbar, phone app bar,
  About/Welcome dialog and startup screen. The three copied conic-gradient
  rules are gone; sizes stay 32 / 28 / 48px. It builds into the stylesheet, so
  the startup screen needs no extra request.
- **Icons:** `tools/make-icons.js` redraws `favicon.png` and
  `apple-touch-icon.png` from the SVG.
- **Name:** `app.name` / `home.link` in both locales; title "Red Thread —
  Marvel movies, series and character connections", and
  `apple-mobile-web-app-title` so iOS offers "Red Thread" for the home screen.
- New check `qa/test-logo.js` (fails on the build before, 39 errors); swapping
  a dummy shape into the SVG changed all four places. Full regression: 50 check
  runs clean.

## V4 fix — Spatial band labels pass contrast in phases 3 and 6

Recorded: 2026-11-01 09:02 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Notion V4 Tasks, "Spatial band labels fail WCAG AA in phases 3 and 6 (live in
V3)". Andre chose to lighten the two dark phase colours: phase 3 `#d04040` →
`#e86a6a`, phase 6 `#c8384a` → `#e5677a`. They now meet AA as text on every
dark surface, and the dark ink on their fills improves with them.

- The eight phase 3 and 6 entries in `qa/test-contrast.js`'s `KNOWN` are
  deleted; phase 4 on a card stays there (not part of this decision).
- Full regression: 49 check runs clean.

## V4 improvement — tapping the active sort tab on a phone goes back to the top

Recorded: 2026-11-01 09:02 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Notion V4 Tasks, "Mobile: Press twice resets the list". On a phone, tapping the
sort tab that is already selected scrolls the List or Grid back to the top,
smoothly, or at once under reduced motion. Nothing else changes; a different
tab still re-sorts.

- New check `qa/test-retap.js` (fails on the build before the change).

## V4 fix — contrast fixes from the full run, and an accessibility scan in dark

Recorded: 2026-11-01 09:02 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Notion V4 Tasks, "Phase 4 — Desktop List / Guides (fixes found by the
regression)". The full regression caught two shortfalls the re-skin had
introduced, and showed the accessibility scan had only ever run in light.

- **Rating chips** went grey over light rows: they now sit on a solid dark
  chip. **The guide promotion's date tile** was near-white on near-white:
  fixed.
- **`qa/a11y-scan.js` takes `SCHEME`** and the full run scans English in dark
  as well (46 → 49 check runs then).

## V4 maintenance — the first re-skin pass, written down

Recorded: 2026-11-01 09:02 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Notion V4 Tasks, "Phase 4 — first pass (docs)". AGENTS.md and HANDOFF.md
describe how the first pass works and how a surface moves onto the real
components later.

- The "RE-SKIN, FIRST PASS — <surface>" sections, why they sit last, and that
  new work either edits a section or swaps the markup for components and
  deletes the section with the V3 rules it overrides.

## V4 design — startup screen

Recorded: 2026-11-01 09:02 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Notion V4 Tasks, "Phase 4 — Startup screen". The startup screen before the
bundle arrives: the design system's background, foreground and spinner, in the
visitor's theme from the first paint.

- In development the screen paints before the token stylesheet arrives, so it
  can flash unthemed there; the built site loads the tokens with the page.

## V4 design — desktop Spatial

Recorded: 2026-11-01 09:02 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Notion V4 Tasks, "Phase 4 — Desktop Spatial". Spatial cards are shadcn cards at
exactly their old size (the layout is computed from it); band labels, the
overall header and the zoom control float as cards.

- iOS rules kept: no `will-change`, 3D transform or `backdrop-filter` on cards
  or inside the canvas.

## V4 design — guides

Recorded: 2026-11-01 09:01 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Notion V4 Tasks, "Phase 4 — Guides". The guide menu, views, banner, pill, "Part
of" and the phone guide dock in Vega's look. Labels are sentence case.

- The promotion's poster art keeps its capitals.

## V4 design — phone List, Grid, Spatial and sheets

Recorded: 2026-11-01 09:01 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Notion V4 Tasks, "Phase 4 — Phone List, Grid, Spatial and sheets". The phone
views and bottom sheets in Vega's look: cards, sheet surfaces, tab bar,
sentence-case phase and type labels (the code no longer upper-cases them).

- Sheets keep their focus trap and history entry.

## V4 design — dialogs (About, Account, "What have you seen?")

Recorded: 2026-11-01 09:01 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Notion V4 Tasks, "Phase 4 — Dialogs (About, Account, "What have you seen?")".
The dialogs in Vega's dialog look: radius, border, shadow, title and
description type, primary and outline buttons.

- Focus trap, Escape order and focus return unchanged.

## V4 design — desktop List

Recorded: 2026-11-01 09:01 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Notion V4 Tasks, "Phase 4 — Desktop List". The desktop List in Vega's table
look: header row, row hover, checkboxes, sentence-case section headings (the
code no longer upper-cases them). Phases keep their colour.

- Restyle only: same columns, keys and bulk selection.

## V4 design — details drawer

Recorded: 2026-11-01 09:01 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Notion V4 Tasks, "Phase 4 — Details drawer". The desktop details drawer in
Vega's look: card surface, section headings, outline buttons, badges. It stays
modeless, as the rules require.

- Restyle only: same controls in the same places.

## V4 design — toolbar and app bar, and the Light / Dark / Auto control

Recorded: 2026-11-01 09:01 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Notion V4 Tasks, "Phase 4 — Toolbar and app bar; Design: Dark/Light mode".
Desktop toolbar and phone app bar in Vega's look, and the theme control Andre
chose.

- **Theme control:** `src/app/theme-toggle.tsx`, three buttons (Light, Dark,
  Auto) in a labelled group. In the desktop toolbar, and in the phone account
  sheet (in the app bar it cut the name short). Auto follows the system; the
  choice survives a reload.
- Tab lists, Order, language, filters, search and the account pill take
  shadcn's outline-button and input recipes.
- Strings in English and Portuguese (`theme.*`).

## V4 design — V3's palette and type onto the design-system tokens

Recorded: 2026-11-01 09:01 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Notion V4 Tasks, "Phase 4 — V3's palette and type onto the design-system tokens
(all surfaces)". The first re-skin step, under every surface ticket: V3's
colours now come from shadcn's tokens, so the app follows the light and dark
themes.

- **V3's tokens are defined from the design system's** (`--v3-surface:
  var(--card)` and so on), and about 350 colours written straight into
  `styles.css` and `styles-mobile.css` were mapped onto tokens. New tokens in
  both themes: `--status-seen`, `--status-seen-text`, `--status-watch`,
  `--on-color` (ink on phase and status fills) and `--on-image*` (fixed light
  text on the dark overlays over posters).
- **Type is Vega's default**: Inter (served with the bundle) and the system
  monospace in place of JetBrains Mono, in all 81 places. Google Fonts now
  loads only Bebas Neue, for the generated poster art.
- Both stylesheets start with `@reference "./src/index.css"` so the surface
  sections can use shadcn's class recipes through `@apply`. Eight more shadcn
  components are added to `src/components/ui/` for the surfaces to move onto
  later; react is re-pinned exactly.
- `PHASE_COLORS` / `MPHASE_COLORS` hold `var(--phase-N)`; the canvas and
  confetti resolve them before painting.
- Verified with the surface tickets: full regression (49 check runs clean at
  the end of the pass), both themes in the in-app browser at desktop and phone
  sizes, English and Portuguese.

## V4 design — the design system wired into the app, with no visible change

Recorded: 2026-11-01 01:19 EST (-0500). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

The first Phase 4 ticket (Notion V4 Tasks, "Phase 4 — wire the design system
into the app (before any surface)"). The app now loads Tailwind, the token file
and the theme, so each surface ticket can start using them. Nothing on screen
changes: V3's stylesheets still paint every surface.

- **The app loads the design system.** `src/main.ts` imports `src/index.css`
  and starts the theme. The `dark` class follows the system before first
  paint, through a rule Vite injects into every page's `<head>`
  (`THEME_PREPAINT` in `vite.config.js`, replacing the copy pasted into
  `design.html`). An override set through `window.MCU_THEME` survives a
  reload.
- **V3's colour tokens are now `--v3-*`.** shadcn defines `--border` and
  `--accent` too, so with both files on one page whichever loaded last would
  have recoloured the other's. All ten tokens renamed: 653 uses, all in CSS.
- **Tailwind's preflight reset is scoped to `.v4`** (`src/preflight-v4.css`,
  generated from Tailwind 4.3.3's own). Loaded globally it changed 166 computed
  properties on V3 elements: line height everywhere, icon alignment, button
  fonts, border and outline colours. A converted surface opts in with class
  `v4` on its root; the dialog and tooltip carry it on their portaled roots,
  and `design.html` on `<html>`. Temporary: Tailwind is imported whole again
  once no V3 surface is left.
- **Tailwind generates classes only from `src/components` and
  `src/design`.** Scanning the whole project generated 3.8 KB of utilities
  from V3's class names.
- **The tokens sit in the base cascade layer**, and V3's `:root` holds
  `color-scheme: normal`, so native controls and scrollbars stay as they were.
- **`qa/test-v4scope.js`**, a new regression check: the reset stays out of V3
  and works inside `.v4`, the token sets don't collide, and the theme is wired.
- Docs: AGENTS.md (the renamed V3 tokens, the first pass's exception to the
  Figma rules, how a surface opts in, the theme wiring, the check count), four
  decisions, two handoff quirks, README, qa/README.md, and a dated note in
  docs/V4-KICKOFF.md recording that the first re-skin pass has no Figma frames.

Verified: a pixel diff of 42 app states before and after (desktop and phone,
light and dark system, English and Portuguese, the welcome dialog) shows no
visible change, the largest leftover being 58 px of anti-aliasing on generated
art that the same build also shows run to run. The computed style of every
element, about 26,900 across 8 states, has zero differences. `design.html` is
pixel-identical in 4 full-page shots. The new check fails the old build and a
build with the reset made global again, and passes this one. Looked at in the
in-app browser on the dev server, at desktop and phone size. `npm run
typecheck` green; `bash qa/regress.sh` all 47 check runs clean in 5m 40s. The
design system adds 48.7 KB of CSS (8.9 KB gzipped).

Limits: not checked on a real iPhone or in Safari or Firefox. The `v4` marks on
the dialog and tooltip have nothing to open them in the app yet.

## V4 design — theme switching, and the contrast check the rules always asked for

Recorded: 2026-10-31 20:30 EDT (-0400). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

Finishes the design-system ticket. Most of its scope arrived with the preview
page (`07ea940`): Tailwind, shadcn on Base UI, `components.json`, the token
stylesheet with both themes, the phase tokens, eight components and the three
app surfaces as proof. What was left was theme switching and the acceptance
checks.

- **`src/theme.ts`** is the mechanism: class `dark` on `<html>`, following
  `prefers-color-scheme` until the visitor overrides it. The override lives
  under `mcu.theme` and is *removed*, not overwritten, to go back to following
  the system. It follows the system live with no reload, survives
  `localStorage` throwing in a private window, and follows another tab.
  Published as `window.MCU_THEME` with a `useTheme()` hook. **The app does not
  call it yet** — `index.html` still serves V3's stylesheets, which are dark
  whatever class `<html>` carries. `design.html` repeats the rule inline
  because the bundle arrives too late to paint with.
- **`qa/test-contrast.js`** is the calculation AGENTS.md has asked for beside
  axe since V3 and that had never been run. It measures the declared token
  pairs and the phase colours in both themes, every piece of text on
  `design.html` in both themes, and the app's own text that axe returns as
  *incomplete* rather than as a violation — which `a11y-scan.js` therefore
  passes, 107 nodes on desktop Spatial alone. Those are measured against the
  background actually painted: the text is made transparent, the page is
  photographed, and the commonest colour in each text box is its background.
  338 measurements, 17 seconds, added to `qa/checks.json`.
- **Two light-theme library defaults were below AA** and are darkened, same
  hue and chroma: `--muted-foreground` 0.556 → 0.54 (was 4.35:1 on `--muted`
  and `--secondary`, now 4.61) and `--destructive` 0.577 → 0.52 (was 3.97:1 on
  the 10% tint Vega always paints it over, now 4.65). The preview's
  destructive swatch is gone with them: Vega has no `--destructive-foreground`
  because it never fills a surface with `--destructive`.
- **The dark phase colours stay as V3 wrote them** — the user's call, art
  direction left for the Phase 4 re-skin. Those five pairs and the three
  rendered labels that follow sit in the check's `KNOWN` list with the ratio
  each was accepted at, so a worse ratio fails and one that starts passing
  asks to be deleted. Two are the open band-label bug, which this check
  reproduces independently at 4.17:1 and 3.83:1.
- Smaller: `color-scheme` per theme so the browser's own furniture follows;
  the preview header wraps below 640px, where three buttons no longer fit
  beside the title.

Verified: `bash qa/regress.sh` on the final tree, **all 46 check runs clean**
including both accessibility scans; `npm run typecheck` and `npm run build`
clean; looked at in a real browser on the built site at desktop and 375px, in
light, dark and Auto, with the system colour scheme flipped live.

Limits: **non-text contrast is not covered** (WCAG 1.4.11 — borders, focus
rings, the switch's track); it needs measuring where it renders, not at the
token level, and is said so in the check's own header. The preview page has no
translations; it is a development page the app never loads. Nothing here
changes the running app.

## V4 maintenance — the docs stop describing V3

Recorded: 2026-10-31 17:25 EDT (-0400). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

The V4 setup commit retargeted AGENTS.md and README.md but left the two files
AGENTS.md sends a new agent to read *first* describing V3, so they actively
misled. Documentation only; no application code.

- **docs/HANDOFF.md** now opens by saying V3 is released and this checkout is
  V4, and points at V4-KICKOFF.md and V4-PLAN.md. "Where things stand" is
  rewritten: Batch 10 merged to production on 2026-10-31, V4 is open on
  `version/4.0` in the `MCU-V4` worktree with its own preview, and Batch 1 is
  on staging. The architecture section described a static site compiling JSX
  in the browser — it now describes the Vite build, the single bundle, the
  classic scripts that stay outside it and why, TypeScript at `strict`, and
  the fact that the files still share through `window`. The quirks section
  loses the Babel startup cost and the hard-refresh advice (neither is true
  any more), gains the fact that the source tree can no longer be opened in a
  browser, and records that `test-camera`'s flakiness is fixed. The batch
  history is kept: it is how most of the behaviour got here.
- **A new quirk worth having written down:** a check that has drifted from the
  app looks exactly like an app bug. Two were carried as suspected bugs for
  days. When a check fails in a way that makes no sense, compare its selectors
  against the DOM and `git log` the feature before believing it.
- **docs/decisions.md** gains the three V4 setup decisions that were never
  recorded: the `version/4.0` branch and `MCU-V4` worktree layout, Notion
  **V4 Tasks** as the backlog with V3 Tasks kept as history, and the Figma
  pipeline — including the rule that where a frame and the accessibility,
  keyboard, contrast or localisation rules disagree, the rules win.
- **docs/CATALOG-AUDIT.md** and **docs/PRIVACY-REVIEW.md** named
  `version/3.0` in the present tense. Both are dated reports, so they are
  marked as such rather than rewritten. The privacy review additionally now
  states plainly that **as of 2026-10-31 the historical exposure is still
  unresolved** — no history rewrite has been authorised or performed, and
  `version/4.0` inherits the same history.
- **.gitignore** described `qa/.cache/` as written by `qa/precompile.js`,
  which no longer exists. The entry stays so an old directory does not show as
  untracked; the comment now says so.

Verification:

- `npm run typecheck` green; `npm run build` ok.
- `bash qa/quick.sh` maps the changed files to no checks, as expected for a
  documentation change.

Limits:

- No application code changed, so there is nothing to see in a browser.
- The privacy finding is recorded, not fixed; it still needs the user's
  explicit approval before any history rewrite.

## V4 maintenance — TypeScript, at full strict

Recorded: 2026-10-31 17:19 EDT (-0400). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

The source is renamed to `.ts`/`.tsx`, `jsconfig.json` becomes a `tsconfig.json`
at full `strict`, and `npm run typecheck` is a script. No behaviour change: the
built bundle is the same size and the full regression is unchanged.

- **The strictness setting was measured, not guessed.** 2,679 errors at full
  `strict`, 1,284 with `noImplicitAny` off, 632 with null checks off too, and
  **626 even with `strict` off entirely** — no setting reaches green, so
  loosening would only have hidden work while looking tidier. The setting
  therefore stays at its strongest, and the files not yet converted carry a
  `// @ts-nocheck` header naming how many errors each still has. Nothing is
  annotated `any` to reach green; the check is green from this commit, and
  deleting one of those headers is a self-contained piece of work.
- **The catalog shapes are written from the data, not the comments around
  it.** `src/types/catalog.ts` holds `Title`, `Character`, `Guide`, `Media`,
  `WatchData` and the Up next result. Annotating `TITLES` as `Title[]` and
  `CHARACTERS` as `Record<string, Character>` checks those types against all
  64 titles and 89 characters, which is what makes them worth having.
- **The shared surface is typed from the implementations.**
  `src/types/globals.d.ts` covers all 132 names, taking component signatures
  with `typeof import(...)` rather than restating them, so a changed prop is
  an error at every use site instead of a second copy that drifts within a
  week. 103 names gained an `export` beside their existing `window`
  publication to make that possible; the publication stays, because every
  reader and 15 QA checks still use it.
- **Writing those declarations and then checking them caught six that were
  wrong**: `MCU_CONFIG`'s real keys, `MCU_SUPABASE_STATUS` being an object and
  not a string, `mediaURL`'s arity, `MCU_creditRoster`'s signature, four i18n
  functions (`storyLabel` takes a story string, `release` returns an object,
  `budget` takes a number, `languages` returns different keys), and two
  missing kinds in the Up next result union. None was a runtime bug; all were
  places where the documentation in my head disagreed with the code.
- **Fully typed under `strict`:** the data layer, the Supabase client, all
  eight shadcn components, the design preview, and `poster`, `upnext` and
  `about`. The other ten V3 app files are marked, and the four largest hold
  75% of what is left.
- **The shadcn components are regenerated by the CLI as TypeScript** rather
  than hand-typed — they were `.jsx` only because `components.json` had
  `"tsx": false` when there was no tsconfig to generate against. They now
  carry upstream's own types.
- **TypeScript is pinned to 5.9.3, not 7.0.2.** A ten-thousand-line migration
  needs a checker whose verdicts are trustworthy more than fast, and 7.0.2 is
  a brand-new major (the Go rewrite) — the same reasoning that kept React
  at 18.
- `qa/load-catalog.js` is new: three checks build their expectations from the
  catalog source, which Node can no longer execute now that it carries
  annotations, so they share one loader that transpiles it with the
  repository's own pinned TypeScript. `checks.json` follows the renames.

Verification:

- `npm run typecheck` green at full `strict`.
- `bash qa/regress.sh` on the final tree: **all 45 check runs clean, exit 0**,
  both accessibility scans report no violations.
- The design preview renders on React 18.3.1 with **no console or page
  errors** (14 buttons, 4 switches, 3 cards, 10 badges, 4 separators). With
  the clean type check against `@types/react@18.3.31`, that settles that
  shadcn on Base UI does not need React 19 here; the upgrade stays its own
  ticket.
- `npm run build` output is the same size as before the conversion, as it
  should be: types erase.

Limits:

- Ten of the thirteen V3 app files are not yet typed, `app.tsx` (693 errors)
  and `mobile.tsx` (339) chief among them. Their headers carry the counts.
- The files are interdependent, so the leaves cannot be finished before the
  trunk: `picker` is blocked on `useCollection`'s shape in `tracking`.
- No application code changed, so there is nothing new to look at in a
  browser.

## V4 maintenance — three checks that had drifted from the app

Recorded: 2026-10-31 16:37 EDT (-0400). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

`test-skip`, `test-camera` and later `test-back` had been carried as
pre-existing failures, with `test-skip` suspected of being a real bug in the
Batch 10 guide work. **All three were the checks.** This change touches no
application code at all.

- **`test-skip` read only the phone's guide markup.** Batch 10 replaced the
  desktop meter row with one taller card (`GuideModule`), which draws progress
  as `.gm-count` and `.gm-notes` and puts the bulk action in its own footer,
  while phones kept `GuideMeter` and `.g-meter`. On desktop the check found
  nothing and reported `count null`, `meter: null / null` and `bulk action
  reads "null"` — which reads exactly like the guide failing to count its own
  stops. Four selectors now read both layouts, plus the Spatial Up next, which
  with a guide open is the guide card's own next stop rather than `.un-mrow`.
  Every expected value in the check is unchanged (`1/5`, `1/4`, `1 skipped`,
  `Mark 3 more seen`, `cap-brave`); they had nothing to compare against
  before, so most of this check had not really run on desktop since Batch 10.
- **`test-back` was invalidated by a feature a day after it was written.** It
  landed 2026-10-28; on 2026-10-29 the address gained the open title, so going
  forward restores `?title=…` and the details reopen — the address doing its
  job, not the sheet's history entry leaking. Step 2 still expected nothing to
  reopen, so the sheet stayed over the page and every later click timed out
  against it, which is why it reported a Playwright timeout instead of a
  failed assertion. Its init script is now wrapped in try/catch as well,
  because the check deliberately starts on a `data:` URL where `localStorage`
  throws and those page errors were its own doing.
- **`test-back` joins the regress set.** The phone's "each sheet owns one
  history entry, so Back closes it" rule is an AGENTS.md invariant that
  nothing else covers. Its absence from the full run is why this drifted
  unnoticed for three days, and why that rule had to be verified by hand for
  the previous commit.
- **`test-camera` needed nothing.** It is clean individually and in the full
  run; the flakiness the ticket described was already fixed by the earlier
  `clickCard()` and glide-settle work. Its one known console warning is
  unchanged and still allowed by name.

Verification:

- `bash qa/regress.sh` on the final tree: **all 45 check runs clean, exit 0,
  no `!!` lines**, both accessibility scans report no violations. The first
  fully green suite, and the first whose verdict can be trusted, since the
  runner bug that could report a failing check as clean was fixed earlier the
  same day.
- The full run is now 43 check runs plus two scans (was 42 + 2), about seven
  minutes. Counts in AGENTS.md, qa/README.md and docs/V4-PLAN.md updated, and
  the "known failures" notes replaced with what each one actually was.
- `test-skip`, `test-back` and `test-camera` each also run clean on their own
  against the built site; `test-camera` was run three times to check it is not
  flaky.

Limits:

- No application code changed, so there is nothing here to look at in a
  browser.
- `test-skip`'s desktop assertions are being exercised for the first time
  since Batch 10. They pass, but they have less history behind them than the
  rest of the suite.

## V4 maintenance — the whole app moves into the bundle (Phase 2, steps 4–5)

Recorded: 2026-10-31 16:05 EDT (-0400). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

- All thirteen `.jsx` files move to `src/app/` and are imported by
  `src/main.js`. `index.html` loads one bundle instead of thirteen
  `text/babel` scripts, and the React, ReactDOM and Babel CDN tags are gone
  with them. supabase-js is the only script still fetched from unpkg.
- **They had to convert together, not one at a time as the plan expected.**
  React cannot be split across the two loading paths: a component from the
  bundled copy calling a hook inside a tree rendered by the CDN UMD copy reads
  that copy's null dispatcher and throws, so a half-converted app does not run
  at all. Removing the CDN React is therefore part of converting at all, which
  pulled plan step 5 into step 4. docs/V4-PLAN.md §5 point 7.
- **A change of delivery, not of design.** Every file still publishes its
  components on `window` and its readers still read them from there, so the
  thirteen files together add 34 lines and remove none — an `import React`
  line each, two more for `app.jsx`. No application logic was touched.
  Replacing `window` with real imports stays a later ticket.
- `tr`, `typeLabel` and `MPHASE_COLORS` are published explicitly now: other
  files read them as bare names, which worked only while every file shared one
  script scope. The bundle also publishes `window.React`, because `i18n.js`
  stays a classic script — the startup screen has to speak the visitor's
  language before the bundle arrives — and its `useI18n()` calls
  `React.useSyncExternalStore`.
- The source tree can no longer be opened in a browser, so `qa/run.js` builds
  once at the start of a run and serves every check that build. That retires
  `qa/precompile.js`: with no Babel to run and no tags to rewrite, what is left
  is serving the site, as `qa/serve-site.js`. `test-boot`'s three CDN-shaped
  failures become bundle-shaped ones (blocked, will not parse, never answers);
  `boot.js` itself needed no change.
- **Fixes a bug in the check runner that could report a failing check as
  clean.** It read an `"errors"` field only as far as the first `]`, and
  `test-skip`'s messages contain `{"skipped":[]`, so the value it saw ended in
  `":[]"` and passed the "is it empty" test. The first full run after the
  conversion printed "44 check runs clean" with a real failure in it. It now
  finds the end of the array by scanning, ignoring brackets inside strings.
  The two commits before this one were verified with the broken runner, so
  their "regression exit 0" meant less than it sounded; what carried them was
  the per-check comparison against a baseline, which compared printed output.
- Local development changes: `npm install`, then `npm run dev` on port 8126
  (strict, so the Google OAuth origin keeps working) instead of
  `python3 -m http.server 8123`, which can no longer serve the app at all.
  README, AGENTS.md and qa/README.md updated; `connections.jsx`, which was not
  loaded, is deleted.
- **Startup, measured on this machine with the old tree and the new one back
  to back** (`qa/perf2.js`, median of three, time to the first title): desktop
  1507 ms to **134 ms**; phone at 4× CPU throttle 6178 ms to **244 ms**. The
  old numbers were dominated by downloading Babel and compiling thirteen files
  in the page on every load.

Verification:

- `bash qa/regress.sh` on the final tree, re-run after the runner fix:
  **43 of 44 runs clean**, both accessibility scans report no violations.
- The one failure, `test-skip`, is **pre-existing and not caused by the
  bundle**, proven rather than assumed: run against the pre-conversion tree
  through in-page Babel it produces the same 7 errors with the same messages.
  `test-back` fails identically on both trees too (a Playwright timeout where
  the details sheet intercepts a click); it is not in the regress set, so no
  full run had shown it. Both are recorded on the pre-existing-failures ticket.
- `node qa/test-boot.js`: all five startup scenarios behave correctly, in both
  languages.
- Real browser (Chromium, the built output through `npm run preview`): desktop
  Spatial with bands, connection lines and Up next; the details drawer opens
  and Escape closes it and clears the URL; the language switch to Portuguese
  and back; phone at 375×812 in both languages, the guide promotion sheet, a
  details sheet, and browser Back closing that sheet — that last one by hand,
  because `test-back` is broken. No console errors anywhere.
- `data-ready="1"` is preserved and every `window` name the checks read is
  present.

Limits:

- **No real-device check.** Everything above is desktop Chromium, the phone
  sizes included. Spatial zoomed out on real iOS Safari is what the canvas
  memory rules exist for and what no headless check covers.
- Google sign-in was not exercised against the bundle.
- `test-skip` and `test-back` are left failing, exactly as they were before.

## V4 maintenance — back to React 18.3.1

Recorded: 2026-10-31 14:12 EDT (-0400). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

- Reverts the move to React 19.3.1 made earlier today with the design-system
  preview. V4 stays on **18.3.1**, the version the app loads from the CDN.
- The reasoning for 19 was that nothing imported the npm React, so the upgrade
  was free. That stopped being true the moment the app's own files began
  entering the bundle: from then on they use the npm React, and converting the
  module system and the React major together would break Phase 2's single
  claim that behaviour is identical.
- The original driver was shadcn's components expecting `ref` as an ordinary
  prop. Tested: the eight copied components render on 18.3.1 with no console
  or page errors, because Base UI supports 18 and those components do not rely
  on it. They are our code, so `forwardRef` can be added if a later component
  needs it.
- A React 19 upgrade becomes its own ticket, to sit with the TypeScript step.
- Verified: both entries build; the design preview renders on 18.3.1 with no
  errors (14 controls, 11 phase swatches); the app is unchanged.

## V4 maintenance — the data layer moves into the bundle (Phase 2, steps 2–3)

Recorded: 2026-10-31 14:09 EDT (-0400). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

- `data.js`, `guides.js`, `media-data.js`, `config.js` and `supabase-client.js`
  move to `src/` and are bundled by Vite. `index.html` loads one module script
  in their place; the twelve `.jsx` files are untouched and still compile in
  the browser.
- They are imported for their side effects and still publish the same `window`
  names. Changing the delivery and the sharing mechanism at once would be two
  changes in one commit, and the regression could not say which caused a
  failure. Exports come later, per file, as each reader converts. Those same
  names are the documented test surface that 15 checks read (plan §5.4).
- `watch-data.js` deliberately stays a separate file: `test-watch` replaces it
  over the network to serve a fixture, so it keeps its own URL (plan §5.6).
  `boot.js`, the locales and `i18n.js` also stay out for now — `boot.js` must
  run in the head before anything else, and the startup screen's timing needs
  its own look.
- `test-pickperson`, `test-nextup` and `test-refocus` read `data.js` from the
  source tree instead of the served site. They execute it in Node to build
  their expectations, and expectations should come from the source rather than
  from whatever is in the build.
- **`qa/precompile.js` now emits `defer`** on the scripts it rewrites. It turns
  each `text/babel` tag into a plain classic script; in the real page Babel
  runs those after `DOMContentLoaded`, which is after any module script, but as
  plain classic scripts they ran during parsing — before the bundle. The first
  run after this change failed 43 of 44 checks with nothing wrong in the app.
  `defer` puts them in the same ordered queue as the module and restores the
  real order. Recorded in the plan as §5.2.
- The build guard now ignores module scripts, which are Vite's to bundle.
- Verified: full regression against the build, exit 0, both accessibility scans
  clean, and 42 of 44 checks identical to a working-tree baseline run. The two
  that differ are the known pre-existing pair (`test-skip`, `test-camera`),
  unchanged from that baseline. All fourteen `window` names confirmed present
  in the built page with no page errors; `qa/smoke.js` clean.
- Limits: twelve `.jsx` files are still compiled in the browser, so the
  conversion is maybe a third done by file count and much less by line count —
  `app.jsx` and `mobile.jsx` are untouched. No real-device check. The startup
  screen's timing has not been re-examined.

## V4 design — design-system preview page

Recorded: 2026-10-31 13:44 EDT (-0400). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

- Sets up the V4 design system on its own Vite entry, `design.html`, reachable
  at `/design.html` on the V4 preview. The app never loads it and it never
  loads the app: `index.html` is untouched, and the app still loads React
  18.3.1 from the CDN and compiles its `.jsx` in the browser.
- An approved exception to "Phases 2 and 3 do not overlap" (docs/V4-PLAN.md
  §9), so the new look can be reacted to before the module conversion makes it
  possible to apply it to the app. The rule guards against migration risk and
  design churn sharing a batch; a separate entry mixes neither.
- Tailwind 4.3.3 and shadcn 4.23.0 with Base UI 1.9.0, set up with
  `npx shadcn@4.23.0 init --base base --preset vega`: Vega style, Neutral base
  colour, default radius, Inter, lucide icons. `components.json` is committed
  and the components live in `src/components/ui` as our own code.
- `src/index.css` is the token file docs/V4-PLAN.md §6 describes: shadcn's
  variables with a light `:root` and a `.dark` block. The phase colours join
  them as `--phase-1` … `--phase-6`; the dark values are V3's, and the light
  ones are darkened so they hold WCAG AA on a light background.
- The preview shows the surface tokens, the phase colours, the controls, and
  the Spatial card, details drawer and phone sheet rebuilt on the new
  components. Those three are static compositions: the Escape ladder, the
  modeless drawer and the sheet's history entry are Phase 4 work.
- npm React and ReactDOM move to 19.3.1. Nothing imported the npm copy yet, so
  this costs nothing today where after the conversion it would be a migration;
  it also avoids adding `forwardRef` to every copied component, since shadcn's
  components expect React 19.
- Verified: the app is untouched — its built page still carries 13
  `text/babel` tags and the same stylesheet fingerprint as before this change,
  and `qa/smoke.js` is clean against the built site. The preview page was
  looked at in a browser in both themes at desktop and phone widths; the phase
  swatches, the tokens and the three surfaces render, and nothing scrolls
  sideways on a phone. `npm audit` reports no vulnerabilities.
- Corrects AGENTS.md: the shadcn CLI's preset is `vega`, not `base-vega`;
  `--base base` is what makes the recorded style `base-vega`.
- Limits: no contrast measurement yet, so the light phase colours are
  calculated rather than verified with axe-core; no Portuguese pass, since the
  page has no translated strings; the components are not wired to the app's
  interaction rules; and the regression was not re-run, as no app file changed.

## V4 design — component base decided: shadcn/ui on Base UI, Vega style

Recorded: 2026-10-31 13:17 EDT (-0400). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

- Records Andre's decision of 2026-10-31: V4's component base is shadcn/ui on
  Base UI, starting from shadcn's Vega style (preset `base-vega`: Neutral base
  colour and theme, default radius, Inter, lucide icons), with light and dark
  themes from day one. It starts from the library's own defaults, not V3's
  colours; V4's art direction arrives later through Figma variables.
- Chosen after comparing shadcn/ui and Radix Themes side by side on their
  default themes, in both modes, against V3's Spatial card, details drawer and
  phone sheet. Answers question 5 in `docs/V4-PLAN.md` §10.
- `AGENTS.md` gains a **Design system (V4)** section after **Figma (V4)**: the
  decision, the rule to start from library defaults, the CLI pinned to an exact
  version with `components.json` committed, components owned in
  `src/components/ui/` and restyled there rather than wrapped, shadcn's CSS
  variables as the single token file with `:root` and `.dark` blocks (phase
  colours among them), the `dark` class following `prefers-color-scheme`, and
  the rule that this repository's interaction standards beat library defaults.
  The opening line of **Design, accessibility and interaction standards** now
  names the incoming system.
- Setup is Phase 3 work and does not start yet: Tailwind, shadcn and Base UI
  are not to be installed until that ticket begins, after the Phase 2
  migration and the TypeScript conversion.
- `docs/decisions.md` gains the 2026-10-31 row, and `docs/V4-PLAN.md` marks §6
  **Component base** and §10 question 5 as decided.
- Verified: documentation only, no app code and no dependency change, so no
  checks were run.
- Limits: nothing is installed or configured, and the open question of React
  versions is unresolved — V4 pins React 18.3.1 while shadcn's current
  components take `ref` as an ordinary prop, which React 18 does not forward.
  The Notion ticket carries that question, to be settled before setup starts.

## V4 maintenance — build scaffold (Phase 2, step 1)

Recorded: 2026-10-31 13:06 EDT (-0400). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

- Stands up the V4 build step without converting the app. Added
  `package.json`, `package-lock.json`, `vite.config.js`, `jsconfig.json` and
  `vercel.json`; `.gitignore` now covers `node_modules/` and `dist/`.
- Pinned after checking npm the day the work started: Vite 8.3.5,
  @vitejs/plugin-react 6.1.2, React and ReactDOM 18.3.1. The plan's draft had
  named Vite 7, which was out of date.
- Vite takes `index.html` as its entry unchanged: it bundles the two
  stylesheets into one fingerprinted file in the head and fingerprints the
  icons, while every app script still loads the V3 way, compiled by Babel in
  the browser. A `LEGACY` list in `vite.config.js` copies the 23 unconverted
  scripts and the root-path assets into the build, and shrinks to nothing as
  the conversion proceeds. `favicon.png`, `apple-touch-icon.png` and
  `og-image.jpg` keep their plain root paths, because iOS and crawlers ask for
  those directly without reading the HTML.
- A guard plugin fails the build if `index.html` ever loads a script that is
  neither bundled nor copied, so a missing file is a build error rather than a
  404 that shows as a blank page.
- Build settings live in `vercel.json` on this branch, never in the Vercel
  dashboard: dashboard settings apply to every branch and would break `main`'s
  static deploy.
- The dev server runs on port 8126 with a strict port, so the Google OAuth
  origin registered for local work keeps working and the server stops rather
  than quietly taking another port.
- `qa/precompile.js` now serves any file under the root when `SITE` is set, so
  the checks can be pointed at a built site. Guarded on `SITE`: a run against
  the working tree is unchanged. This is part of the next ticket, brought
  forward because this one could not otherwise be verified — the plan had
  claimed `SITE` alone was enough, and it was not. `docs/V4-PLAN.md` §5.1
  records the mistake, and §3.1 and §9 now match what was built.
- Verified: the full regression run three times, once against the working tree
  and twice against the build. 41 of 44 checks clean in all three, both
  accessibility scans clean in all three, and the second built-site run was
  fully green (exit 0) where the working-tree baseline was not. `test-fit`
  matches the working tree at all 24 viewports. `qa/smoke.js` clean against a
  locally served build and against the deployed preview. Dev server confirmed
  on 8126. `main` was then redeployed from the Vercel dashboard with the build
  cache off: Ready in 2 seconds with no install or build step, production
  still serving the unbuilt V3 site (plain stylesheet links, no `/assets/`
  bundle) and its smoke check clean.
- Limits: the app is not converted to modules, which is the next work. Three
  checks are noisy for reasons that are not the build's — `test-skip` fails
  identically on the working tree and the build, `test-camera` is
  timing-sensitive and was the working-tree run's only flagged failure, and
  `test-guides` crashed once in one built-site run but passed in the other and
  twice more on its own; the first two have their own ticket. No real-device
  check. The AGENTS.md no-build rule is left in force until the conversion
  lands.

## V4 maintenance — V4 plan

Recorded: 2026-10-31 12:11 EDT (-0400). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

- `docs/V4-PLAN.md` added and approved by the user: the Phase 1 plan for V4.
  Goals, non-goals and what "done" means for the release to `main`; the build
  step (Vite 7, React 18.3.1, plain JavaScript, folder layout, how the locales
  and data files load); Vercel build settings from a committed `vercel.json` so
  `main`'s static deploy is untouched; how `qa/` runs against the built site;
  the design-system and Figma token approach; the risks; and how V3 fixes merge
  forward.
- Records the language decision: the build step lands in plain JavaScript, and
  the TypeScript conversion is its own ticket and batch straight after Phase 2,
  before the design system starts. Phase 2's only claim is "behaviour
  identical" and the regression suite certifies it, so a type migration in the
  same commits would leave a failing check unable to say which change caused
  it.
- Three findings from measuring the current tree shaped the plan: every file
  already declares its exports through a trailing `Object.assign(window, …)`,
  so the module conversion is largely mechanical; `qa/precompile.js` already
  resolves its document root through `process.env.SITE`, so the checks can
  serve the built site without being rewritten; and 17 of the 42 checks read
  the app's globals from inside the page, which is the migration's most likely
  hidden breakage.
- `docs/decisions.md` gains the 2026-10-31 row for the language decision.
- Verified: documentation only, no app code. Smoke check run against the V4
  preview after the push.
- Limits: the plan is approved, the work in it is not started. Five questions
  in §10 are still open — `watch-data.js` lazy loading, the QA globals surface,
  Supabase config, the V3 support window and the component base. The no-build
  rule in AGENTS.md stays in force until the ticket that lands the build step
  rewrites that section.

## V4 maintenance — V4 workspace setup

Recorded: 2026-10-31 10:59 EDT (-0400). Pushed to `version/4.0` (V4 staging);
merged to `main` (production) on 2026-11-01 after Andre's approval, in the
first V4 release.

- Opens V4 on branch `version/4.0`, worktree `MCU-V4`, deployed as the preview
  `https://mcu-connections-git-version-40-afr-bfcd.vercel.app/`.
- `AGENTS.md` retargeted to V4: `version/4.0` as staging, Notion **V4 Tasks**
  as the backlog (with the **Design** type and the **Figma** and **V3 ticket**
  fields), batches restarting at Batch 1, the `V4` CHANGELOG prefix, and a new
  **Figma** section making the Figma file the source of truth for the V4 design
  while accessibility, keyboard, contrast and localisation rules still win over
  a frame. The no-build rule stays in force on `version/4.0` until the build
  step has its own approved plan.
- `docs/V4-KICKOFF.md` added: the V4 brief, the first-session checklist, the
  six phases, the Figma round trip and the open decisions.
- `.mcp.json` registers the remote Figma MCP server for this folder; it holds
  no credentials, and `.vercelignore` keeps it out of the deployed site.
- `README.md` carries the V4 preview link and its sign-in redirect row, and its
  roadmap, deploy and credit lines now point at `version/4.0`.
- Verified: `git status` clean against `origin/version/4.0` before and after;
  the five setup files read in full; the Notion V4 Tasks board checked (nothing
  in Approved, the kickoff ticket claimed); the V4 preview loaded in a browser
  on 2026-10-31 (desktop, signed out, no console errors); `qa/smoke.js` run
  against the preview after this push.
- Limits: documentation and agent configuration only — no app code, so no
  regression run. The Figma MCP is registered but not yet authenticated, so no
  frame has been read. Google sign-in, sync and sign-out on the V4 preview are
  untested; `docs/HANDOFF.md` and `docs/decisions.md` still describe V3 and are
  retargeted by their own ticket.

## V3 feature — guides, phone Spatial and celebrations (Batch 10)

Recorded: 2026-10-30 23:54 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-30 after the user's approval, in the Batch 10 merge. ([`43247ea`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/43247ea1bd01527c97259bd9869405ce2dbf783e))

- Guides: skip a stop and bring it back from the List, the Grid, the details
  or a Spatial card; the view options a guide doesn't use are dimmed with a
  tooltip; a completed guide turns green and bursts confetti every time it
  completes; "Part of" in the details folds; a guide leading to a coming
  release is offered once to returning visitors.
- Desktop guide module: one card heads the guide List (the guide and its
  blurb, progress segments, the next stop with Seen and Open, Include
  optional, Mark N more seen, the stepper and ×) and one row floats over
  Spatial. Seen stops are compact rows on desktop and phones.
- Phones: one guide dock at the bottom and a shorter top bar; the List keeps
  its last card clear of the dock; the arrows step on to the destination.
  Spatial opens on Up next once anything is Seen, at one card size in every
  order; a guide opens on its next stop at 85%; the zoom control shows only
  while zooming; the instruction line is gone.
- Closing a title's details lands on that title (a title opened from Up next
  is centred, with no ring left behind). Confetti bursts from the toast's
  edges, aligned with it when the details are open; All titles progress
  turns green when complete. The logo goes back home; titles not yet out
  hide Seen.
- Verified: `bash qa/regress.sh` on the final tree, 44 check runs clean in
  5m43s with both accessibility scans clean; checked in the in-app browser on
  desktop and a phone-sized viewport, English and Portuguese. Limits: not
  checked on a real iPhone or in Safari itself.

## V3 maintenance — faster QA checks

Recorded: 2026-10-30 23:53 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-30 after the user's approval, in the Batch 10 merge. ([`fb64cea`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/fb64cead2ff69f3ecac22c14282d400dfff322fe))

- Checks run four at a time on their own ports, with the app's scripts
  pre-compiled once and a ready signal instead of fixed sleeps. `qa/quick.sh`
  runs a ticket's check plus those mapped to the changed files
  (`qa/checks.json`); `qa/smoke.js` checks a deployed site.
- Measured: the full run with both accessibility scans went from about 24
  minutes to 5m43s; a typical ticket's checks from about 5.5 to about 1.5
  minutes.

## V3 maintenance — reconcile the V3 planning documents

Recorded: 2026-10-30 23:53 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-30 after the user's approval, in the Batch 10 merge. ([`a643831`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/a6438317b39165ece06b1333c0afbc8e4d1dd714))

- `V3-SPEC.md`, `V3-TASKS.md` and `KICKOFF-PROMPT.md` open with a note that
  they are history; lines that no longer hold carry dated Superseded notes.
  The handoff and decisions record the current state and open questions.

## V3 maintenance — stop loading connections.jsx

Recorded: 2026-10-30 23:53 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-30 after the user's approval, in the Batch 10 merge. ([`60642d0`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/60642d0f74e5829ec55bca7888158cd53d791ab3))

- The unused early line layer is no longer fetched and compiled at startup;
  the file stays for reference. Verified by the full check run.

## V3 fix — audit unknown catalog budgets

Recorded: 2026-10-30 23:53 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-30 after the user's approval, in the Batch 10 merge. ([`ec6f5bf`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/ec6f5bfee5519c8c4749e1bdece87d56cae51f92))

- Series no longer show the generic per-episode figure: only series with a
  reported total of their own (Secret Invasion, Echo) list one; the rest read
  "Not published". Thunderbolts* and The Fantastic Four: First Steps gain
  reported budgets. Sources and dates in `docs/CATALOG-AUDIT.md`.

## V3 improvement — move through the desktop List with the arrow keys

Recorded: 2026-10-30 08:54 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-30 after the user's approval, in the Batch 9 merge. ([`5752bc8`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/5752bc8f7d61ce985f73e345d09bf75b01f847fe))

- With a title's details open, ← → step through the titles in the order the
  List shows (sort, tab, filters, search), wrapping at the ends, and a screen
  reader hears "title, n of N". ↑ ↓ move between rows keeping the column, Home
  and End go to the ends, and the details follow, also after a mouse click.
  The Guides table works the same way. A pinned character or a guide keeps its
  own stepping, and arrow steps no longer pull focus into the details.
- Fixed: a row stepped to (wrapping to Iron Man with Tony pinned, for example)
  no longer sits half under the pinned meter and column headers: 38px were
  hidden before, none now. On phones a step onto the Up next title scrolls to
  its card.
- Verified: new `qa/test-listkeys.js`; checked in the in-app browser. Limits:
  not checked in Safari itself or with a real screen reader.

## V3 feature — "What have you seen?"

Recorded: 2026-10-30 08:54 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-30 after the user's approval, in the Batch 9 merge. ([`0b7be83`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/0b7be835d20609623e8a7c10802e9296360a3ae8))

- A poster grid of every released title by phase, to mark many as seen in one
  go. The first-visit welcome offers it ("Mark what I've seen"); the account
  menu or sheet and the Seen tab's empty state open it later, with titles
  already seen ticked and untickable. Saving is one change: one toast with
  Undo, at most one celebration, no extra confirmation. Closing with unsaved
  picks asks first (Back too, on phones).
- Verified: new `qa/test-picker.js`; the accessibility scan covers it on
  desktop and phone. Limits: saving while signed in and a real iPhone not
  checked.

## V3 feature — curated watch guides

Recorded: 2026-10-30 08:54 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-30 after the user's approval, in the Batch 9 merge. ([`fec0e8b`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/fec0e8ba6f3fe96b655e2074cffc943a46655dda))

- Six guides: before Avengers: Doomsday, the Infinity Saga essentials,
  Spider-Man, the Avengers films, the Multiverse Saga and the animated series.
  Each stop says why it is there; optional stops sit behind "Include
  optional". An open guide shows only its own titles (close it to see all):
  a List and Grid of stops, a route in Spatial, a stepper, Up next on the next
  stop and "Mark N more seen". Search suggests guides, a character with a guide
  offers it, a title's details list its guides, and finishing a guide bursts
  green confetti once.
- Verified: new `qa/test-guides.js`; the Guides List's columns line up with
  their headers at every width. Four older checks now tell the Guides button
  from the Filters button.

## V3 improvement — a whole phase at once in the desktop List

Recorded: 2026-10-30 08:54 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-30 after the user's approval, in the Batch 9 merge. ([`40f8fa5`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/40f8fa5656bcfb693cf053dd12fdf95df13168d1))

- In By Phase, each phase header has a checkbox that selects that phase for
  the bulk bar, and every progress header offers "Mark all seen" / "Mark N
  more seen" with the phones' confirmation and Undo.
- Verified: `qa/test-bulk.js` covers the phase checkbox, its mixed state and
  the header button.
- Batch verification, on the final tree: `bash qa/regress.sh` 35 check runs
  clean; the accessibility scan empty for 13 screens in English and
  Portuguese.

## V3 feature — Up next: what to watch now

Recorded: 2026-10-29 23:28 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-29 after the user's approval, in the Batch 8 merge. ([`9a092a6`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/9a092a62e2b9ac781fdeedd98f924f4a8c85924d))

- One suggestion: the first released title not marked seen, earliest first in
  release order (story order on Chronological), or the first of the list itself
  on A–Z, IMDb and RT, in the list's direction. It follows the Watchlist tab, a
  pinned character and the type, phase and budget filters, and says which.
- A card at the top of the phone List and Grid (the title's own row left out),
  a strip above the desktop List, a row in desktop Spatial's All titles meter,
  a chip in phone Spatial. Mark seen and Watchlist go through the usual toast,
  Undo and sync; the × hides it until the page is reloaded. Caught up names the
  next arrival; the Watchlist tab has its own states.
- Verified: new `qa/test-nextup.js` (expectations from the catalogue and
  today's date); full suite and both scans on the final tree. Limits: the
  wait for a signed-in collection was checked as a guest only.

## V3 improvement — collapsible sections in the title details

Recorded: 2026-10-29 23:28 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-29 after the user's approval, in the Batch 8 merge. ([`0d7d6bd`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/0d7d6bd1bef96d6aa394214b9bf2a6fb87a4265b))

- The cast and Where to watch are collapsible (one shared `DetailSection`):
  the cast starts open and Where to watch closed, so the details stay short as
  sections are added. A section stays as you left it while you move between
  titles; a reload restores the defaults. Nothing is stored.
- Verified: `qa/test-details.js` and `qa/test-watch.js` check the defaults and
  that each heading toggles only its own section.

## V3 feature — where to watch, by country

Recorded: 2026-10-29 23:28 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-29 after the user's approval, in the Batch 8 merge. ([`182acb0`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/182acb0fc03a13f7ba5b5a86284e71d150f7c558))

- A Where to watch section lists the services offering a released title in
  your country (stream and free with logos, rent or buy on one line), with one
  link to TMDB's page and a "Checked <date> · Data from JustWatch via TMDB"
  credit. The country is guessed from the browser and can be changed; it is
  kept on this device only. United States and Brazil to start.
- Data: a dated snapshot (`watch-data.js`) written by `tools/refresh-watch.js`
  from TMDB (token from the maintainer's environment only; the script is not
  deployed). First run 2026-10-29: 60 released titles, no title or year
  warnings. The app makes no API calls of its own. About credits JustWatch.
- Verified: new `qa/test-watch.js` (every state against a test snapshot, plus
  the real one); screenshots with real logos.

## V3 improvement — the same title details on desktop and phones

Recorded: 2026-10-29 23:28 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-29 after the user's approval, in the Batch 8 merge. ([`32ba5a5`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/32ba5a56c1a33e52f4f13e3ac471ec940e836055))

- One shared body for the desktop drawer and the phone sheet: poster beside
  the title and dates, then scores ("Ratings after release" when not out yet),
  budget ("Not published" when unknown), Seen and Watchlist, synopsis and cast.
  The drawer gains the poster, scores and budget and scrolls as one; phones
  gain the budget and the search highlight in the title.
- Verified: new `qa/test-details.js` (desktop, 390 and 320px).

## V3 improvement — desktop List meters above the column headers

Recorded: 2026-10-29 23:28 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-29 after the user's approval, in the Batch 8 merge. ([`17a2dde`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/17a2dde8e31b83f08a17e21fd76f7075ef84b4b8))

- The All titles meter (or the current phase's, in By Phase) pins at the top
  of the List with the column headers right beneath it; each phase takes the
  top slot at its boundary. The table's ARIA stays valid.
- Verified: `qa/test-progress.js` updated to the new positions.

## V3 improvement — subtler desktop List checkboxes

Recorded: 2026-10-29 23:28 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-29 after the user's approval, in the Batch 8 merge. ([`09db23e`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/09db23ec4be718dbab2d0c0d6968226f6014c03a))

- Drawn checkboxes instead of the browser's white boxes: a muted outline, the
  accent with a dark tick when selected, a dash for the mixed header. Contrast
  measured at 4.66:1 or better for the outline and 4.83:1 for the fill.

## V3 workflow — the full suite runs once per batch

Recorded: 2026-10-29 00:15 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-29 after the user's approval, in the Batch 7 merge. ([`24c6150`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/24c6150c6b6521a52e5d30ef40182b52cff0a877))

- User decision: each ticket runs the targeted check for its area before
  review; the full regression and both accessibility scans run once per batch,
  on the final tree, before staging, reading the scan's output rather than its
  exit code. Recorded in AGENTS.md and the handoff doc.
- [`4eba664`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/4eba664b8693c138243b13aadd635c1c432181df) restores the executable bit on `qa/regress.sh`, which the
  Batch 7 commits dropped (they were assembled from per-ticket file contents
  staged as mode 100644). `bash qa/regress.sh` was unaffected.

## V3 feature — mark many titles at once

Recorded: 2026-10-29 00:15 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-29 after the user's approval, in the Batch 7 merge. ([`8e6543d`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/8e6543d826a8848fcaf4c2042226a7386c92c018))

- Desktop List: a checkbox column (header box with a mixed state, Shift-click
  ranges) and a bar with Mark as seen, Add to Watchlist, More > Mark as unseen
  and Clear, each showing how many titles it will change. Escape clears the
  selection before it closes the details.
- Phones: "Mark all seen" / "Mark 4 more seen" on each By Phase header and on
  the All titles header in every other order.
- Per-title writes (user decision): one commit and one guest-storage write per
  action, then each title through its own writer queue, so failures roll back
  per title. One rule (`bulkTargets`) decides what an action changes, for the
  counts and the action alike: unreleased titles are never marked seen in
  bulk. One toast and one announcement, with Undo restoring each title (a
  replaced watchlist included); over 20 titles, and any Mark as unseen, ask
  first, and Cancel keeps the selection.
- **Verified:** `qa/test-bulk.js` (selection, exact targets, one storage write
  and one announcement, Undo, the confirmation, real Escape presses, phone
  headers); looked at the bar, the confirmation and both phone headers.
- **Limits:** the signed-in path (the same queue a single mark uses) has not
  been exercised against a real session; not checked on a real phone.

## V3 feature — shareable addresses

Recorded: 2026-10-29 00:15 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-29 after the user's approval, in the Batch 7 merge. ([`2597259`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/2597259ef26aa5a9c63a7549e3c703e5ce2b3f02))

- The address carries the open title, a pinned character, the view, sort,
  order and catalogue filters; a link opens exactly that state, and what it
  leaves out takes the app's defaults. The collection filter, search text,
  language and anything from the account never go in; names avoid the sign-in
  redirect's `code` / `state` / `error`.
- The address follows the state without adding history (keeping the phone
  sheets' Back working); Back and Forward restore the title and character, and
  a phone sheet closing itself restores nothing. The first version treated that
  as Back and unpinned a character just pinned from the details; the regression
  run caught it (`test-align2`).
- **Verified:** `qa/test-urlstate.js`; looked at two example links rendered.
- **Limits:** opening a link saves its view and sort as this device's
  preferences; desktop Back still leaves the site; a first-time visitor sees
  the welcome first; not checked on a real phone.

## V3 fix — the desktop List's All titles header is valid ARIA, and pins

Recorded: 2026-10-29 00:15 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-29 after the user's approval, in the Batch 7 merge. ([`d8f2434`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/d8f243441dc7be6d52b3a9acde76ff873a1be880))

- Batch 6 shipped the header in a rowgroup with no row: a **critical** axe
  `aria-required-children` violation in production, and the reason it never
  pinned. It is now a row owned by the table.
- `qa/a11y-scan.js` now exits non-zero on any violation. It used to exit 0
  whatever it found, which is how the Batch 6 entry below came to report a
  clean scan.
- **Verified:** axe output empty for 7 screens in both languages; `test-progress`
  checks the header pins under the column header.

## V3 feature — release status at the precision the catalog knows it

Recorded: 2026-10-29 00:15 EDT (-0400). Pushed to `version/3.0` (staging); merged to main
(production) on 2026-10-29 after the user's approval, in the Batch 7 merge. ([`c54e685`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/c54e6859f814c6aa909a124b214a4da98ea4d962))

- "Released May 2, 2008", "Coming December 18, 2026", or "Expected March 2027 ·
  day not yet confirmed" in the details; Upcoming / Expected badges on titles
  not out yet; Released only in the Filters panel. A month window never counts
  as released.
- **Verified:** `qa/test-release.js` (expectations from the dates at run time);
  badge contrast computed (4.83 and 6.51 at worst); looked at in both languages.
- **Limits:** not checked on a real phone.

## Batch 7 verification

Full regression on the final tree: 29 check runs clean. axe: no violations in
7 screens × 2 languages, read from the output.

## V3 feature — progress: phase meters on By Phase, one catalogue meter everywhere else

Recorded: 2026-10-28 22:13 EDT (-0400). Pushed to `version/3.0` (staging); merged to main (production) on
2026-10-28 after the user's approval, in the Batch 6 merge.
Revises the progress entry below after the user's design review
([`1fc30af`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/1fc30af58978698053888ec313ecc39583bfdb5a)).

- **One rule.** Per-phase meters appear on the By Phase tab only; every other
  order (Release, Chronological, A–Z, IMDb, Tomatometer) shows one **All
  titles** meter over the whole catalogue, so the Release and Phase tabs no
  longer repeat each other. The rule is shaped once (`viewProgress` in
  `app.jsx`); the views draw whichever tallies they are handed.
- **Segmented meter**, one tick per released title (a solid bar past 24), so
  it reads as "5 of 6" without the number. A complete group shows a check disc
  sized to the label's cap height instead of a glyph that read too small. The
  meter fills when its header scrolls into view (once; never with reduced
  motion). Type scale: 13px label, 11px count.
- **Sticky headers** in the desktop List (one rowgroup per phase, pinned under
  the column header), the phone List and the phone Grid, which now share one
  component. Seen runs on the phone no longer straddle a phase boundary.
- **Spatial:** phase headers sit on opaque pills above their rows (no
  `backdrop-filter` inside the canvas); row names without a meter hug their
  text. Pill and camera share `BAND_LABEL_H`, which fixes the first By Phase
  pill being cut off and the Chronological one sliding under the count pill.
  By Phase now has bands at all. The All titles meter floats top-right on
  desktop and takes its own row under the count pill and zoom control on
  phones, and stands down while a title is selected.
- **Verified:** `test-progress` rewritten around the rule — all 30 view and
  order combinations, the counts (released only, collection tab ignored,
  hidden during search), stickiness, framing and the reveal; full regression
  (26 check runs) clean; axe clean in English and Portuguese. **Correction:**
  it was not — see "the desktop List's All titles header is valid ARIA"
  above; the claim was read from an exit code that never failed. Looked at in the
  browser at 1440 and 375 wide.
- **Limits:** not checked on a real iPhone; the phone layout is from Chromium
  device emulation.

## V3 improvement — the Spatial count follows a selected title

Recorded: 2026-10-28 22:13 EDT (-0400). Pushed to `version/3.0` (staging); merged to main (production) on
2026-10-28 after the user's approval, in the Batch 6 merge. ([`3b2a5f5`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/3b2a5f5bc510a47c2606cea35bf91e8119f1adb2))

- Selecting a title fades the unconnected cards out, but the count pill kept
  saying "64 titles". It now reads, for example, "17 of 64": the selected title
  plus every title sharing a character with it, the same set the canvas keeps
  lit. Closing the selection returns it to the total.
- **Verified:** `test-camera` compares the pill with the number of lit cards
  rather than a fixed figure; checked by hand on The Incredible Hulk (17 lit,
  "17 of 64").

## V3 fix — every character has a portrait

Recorded: 2026-10-28 22:13 EDT (-0400). Pushed to `version/3.0` (staging); merged to main (production) on
2026-10-28 after the user's approval, in the Batch 6 merge. ([`958dc3d`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/958dc3d741a1d620ac0389591000fe4b41cdf27d))

- Ten portraits were missing because adding a character does not add its TMDB
  path: the five sparse-series characters (Maria Hill, Talos, Monica Rambeau,
  Mobius, Sylvie), four added earlier (Frank Castle, Tommy, Paladin, Silver
  Surfer) and the recast credit Akira Akbar. Each path was taken from TMDB's
  person search and confirmed to return a real image.
- Mike McGill stays as initials: TMDB has no photo for either person of that
  name.
- **Verified:** `test-recastname` fails when any character or credited
  performer has no portrait, with Mike McGill the one allowed exception.

## V3 improvement — a recast performer's own title count beside their name

Recorded: 2026-10-28 22:13 EDT (-0400). Pushed to `version/3.0` (staging); merged to main (production) on
2026-10-28 after the user's approval, in the Batch 6 merge. ([`56f44b7`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/56f44b73b68d295883bc22cd138f036b755be67d))

- The banner names the performer credited on the title in view, but counted the
  whole character's titles beside the name while the stepper already showed
  the chain ("Mike McGill · 8 titles", "6 of 8"). It now counts that
  performer's share, the figure the search suggestion shows: Mike McGill 1,
  Harrison Ford 1, William Hurt 5.
- **Verified:** `test-pickperson` now keeps the stepper total and the subtitle
  count apart (it had failed on every recast) and passes for all 179 subjects;
  `test-recastname` checks Norton (1) and Ruffalo (8).

## V3 improvement — the character banner stops at the details panel

Recorded: 2026-10-28 22:13 EDT (-0400). Pushed to `version/3.0` (staging); merged to main (production) on
2026-10-28 after the user's approval, in the Batch 6 merge. ([`3ae170c`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/3ae170c5fefd70911b9f0c9376674abbf925862d))

- Reverses the full-width pinned banner recorded further down ("the pinned
  banner holds its place…"). That kept the stepper still, but the hover preview
  stopped at the panel, so pinning a character changed the bar's width, which
  the user found worse than the controls moving. Both now take the same 402px
  indent; the panel hangs from the toolbar at full height and the `--cb-h`
  measurement is removed.
- **Verified:** `test-bannerhold` rewritten for the new rule (content stops
  before the panel, panel hangs from the toolbar, hover and pinned indents
  equal).

## V3 feature — phase and era progress, on four of the five surfaces

Recorded: 2026-10-28 17:43 EDT (-0400). Pushed to `version/3.0` (staging); merged to main (production) on
2026-10-28 after the user's approval, in the Batch 6 merge.
Revised after design review; see the progress entry above.

- One shared `ProgressHeader` carries the label, the `9/18` count in JetBrains
  Mono, a slim bar in the group's colour and a screen-reader sentence
  ("9 of 18 seen"). Complete swaps the count for a check; nothing-seen shows an
  empty track rather than hiding, so the structure stays consistent.
- **Desktop List:** By Phase headers become progress headers, and Release gains
  a phase divider above the first year of each phase, acting as a super-header
  while the year rows below are untouched. **Desktop and phone Spatial:** phase
  bands (Release) and era bands (Chrono) carry the count and bar. **Phone
  List:** the same divider, including inside the folded seen-runs branch, which
  renders through a different path and needed the divider added separately —
  it deliberately does not fold with a run, being the super-header.
- Counts are computed from `filtered`, never `visible`: the collection tab must
  not feed its own numbers, or Seen would always read 100% and Unseen 0%. They
  follow the type, phase and budget filters, count seen over **released** only,
  report "+N" for upcoming, and update live.
- Hidden during a text search and while a character is pinned — both narrow the
  base set, and pinned-character progress is the one thing the ticket rules out.
- **The phone Grid is NOT done.** It has no group headers at all today, only
  seen-run sections, so "the same component" means giving the Grid grouping it
  has never had. That is a visible change to that view's design rather than a
  styling job, so it is left for the user's call.
- Verification: checked in a real browser on desktop List (Release and By
  Phase), desktop Spatial (Release and Chrono), phone List and phone Spatial,
  in English and Portuguese, with complete, partial and zero states and the
  live update after marking. At 320px all six dividers sit on one line and fit
  the width. axe-core clean on 7 screens in both languages. Contrast measured
  against real composited backgrounds: complete count 8.34:1, partial count and
  the upcoming hint 5.63:1.
- One fix found by measuring rather than looking: `.pgh-up` had `opacity: .75`
  over `--text-muted`, which sits exactly at AA, so the fade would have pushed
  the "+N" hint under the line. The opacity is gone.
- `qa/test-progress.js` guards the rules that are easy to get subtly wrong:
  one divider per phase, the denominator counting **released** titles only
  (Phase 6 reads 0/7 with "+4"), a live update after marking, the count
  **not** following the collection tab, and the headers standing down during
  a text search and returning after it.
- `qa/shots-progress.js` is a screenshot run, not part of regress.sh: it
  captures all eight surfaces in both languages into `qa/shots/` for the
  design review the ticket requires.
- The full suite ran clean against the committed change — **all 25 check
  runs clean, exit 0**, with nothing edited underneath it.
- Limits: the phone Grid is outstanding and needs the user's decision, and
  the screenshots still need their approval before this merges.

## V3 maintenance — five source-verified characters for the sparse series

Recorded: 2026-10-28 17:17 EDT (-0400). Pushed to `version/3.0` (staging); merged to main (production) on
2026-10-28 after the user's approval, in the Batch 6 merge.

- The review counted 11 series with two or fewer featured characters. Five
  characters were added, each verified per production and each chosen because
  it joins titles already in the catalog: **Maria Hill** (6 titles), **Talos**
  (2), **Monica Rambeau** (3), **Mobius M. Mobius** (2) and **Sylvie** (2).
- Sparse titles **13 → 9**. Captain Marvel and Secret Invasion are no longer
  sparse; Secret Invasion gains threads to five earlier titles through Hill and
  to Captain Marvel through Talos.
- **The credit-scene rule decided three of these**, and kept the pass honest.
  Maria Hill is *not* added to Infinity War — her only appearance there is the
  post-credits scene Fury was removed from. Talos is *not* added to Far From
  Home: Mendelsohn appears only in the post-credits reveal, since through the
  main feature he is disguised as Fury. Maria Hill *is* added to Far From Home,
  which looks like the opposite call but follows the same rule — the Hill on
  screen is Soren in disguise, yet Cobie Smulders plays her throughout.
- Two claims were checked and rejected. **Maria Hill is not in Civil War**: a
  Deadline piece lists her, but Wikipedia and CinemaBlend have her absent and
  that same list also mislabels Winter Soldier. **Mobius is not in Deadpool &
  Wolverine**: a pre-release cast guide predicted it, and the post-release
  cameo round-ups name only Happy Hogan and Thor. A prediction is not a credit.
- Monica Rambeau is a child/adult recast, so Captain Marvel carries
  `credits: { monica: 'Akira Akbar' }` and the batch 5 machinery handles it.
  Sylvie is a Loki variant and carries `prime: 'loki'`, the treatment He Who
  Remains and Victor Timely get for Kang.
- **Eyes of Wakanda stays at zero deliberately.** It is an anthology set
  centuries before the modern MCU, so its characters are genuine one-offs, not
  a missing appearance — the distinction the ticket asks for.
- Verification: checked in a real browser — all five are searchable and pin
  correctly with the right counts, and the credit resolver returns Akira Akbar
  for Captain Marvel and Teyonah Parris for WandaVision and The Marvels. No
  character was left with zero titles.
- Limits: the five have **no TMDB portraits**, so they fall back to initials.
  That is the designed behaviour and is better than risking a wrong face, but
  it is unfinished polish. The full suite had not yet run against this change
  when it was committed.

## V3 improvement — picking a title from search navigates to it instead of filtering by its name

Recorded: 2026-10-28 16:59 EDT (-0400). Pushed to `version/3.0` (staging); merged to main (production) on
2026-10-28 after the user's approval, in the Batch 6 merge.

- Picking a title put its name in the search box, which left a text filter
  behind. On the Spatial canvas that narrowed 64 cards down to the one just
  picked, stranding it with nothing to connect to — the one thing that view is
  for. Codex reproduced it with Iron Man 2.
- A title pick now clears the box and opens the title selected, so its rings
  come up and it lands among its neighbours. Typing text without picking still
  filters, exactly as before.
- The phase, type and collection filters are **not** touched, so a deliberate
  filter survives the pick rather than being silently reset.
- Verification: checked in a real browser — picking Iron Man 2 leaves the box
  empty, all 64 cards on the canvas, the card selected with its ring up and 41
  unrelated cards hidden, the details open, and the count still reading "64
  titles". `test-suggest` now asserts all three of those (empty box, catalog
  intact, title selected); it already captured them and never checked them.
- A pinned character now steps aside when a title is picked. Its narrowed
  canvas otherwise hid the very title just picked: pin Tommy Shepherd, who
  is in one title, then pick Endgame, and Endgame's details filled the panel
  while Endgame was not on the canvas at all. Only the pin goes; the phase,
  type and collection filters stay.
- That one was found by the new assertion rather than by eye — the first
  version of this change fixed the text filter and left this second way of
  stranding a title untouched.
- Limits: the phone path rests on `test-suggest`'s existing mobile case; no
  phone-width browser pass.

## V3 improvement — the pinned banner holds its place when the details panel opens

Recorded: 2026-10-28 16:55 EDT (-0400). Pushed to `version/3.0` (staging); merged to main (production) on
2026-10-28 after the user's approval, in the Batch 6 merge.
Reversed before release by "the character banner stops at the details panel".

- The banner was indented by `padding-right: 402px` to clear the drawer, which
  slid its mode toggle, stepper and close button 402px left the moment a title
  opened. Stepping with `›` is what opens a title, so the controls moved at the
  exact moment they were in use and the button left the cursor.
- The pinned banner now spans the full width and the drawer opens **below** it:
  `--cb-h` is measured with a ResizeObserver, like `--tb-h`, because the banner
  wraps and is taller in Portuguese — a constant would be wrong for the same
  reason it would be wrong for the toolbar.
- **Only the pinned banner counts.** The hover banner comes and goes as the
  cursor crosses a cast row *inside* the open drawer; tying the drawer's top to
  that would slide it out from under the pointer. The hover banner keeps the
  402px indent so its close button stays clear. The ticket did not anticipate
  this case.
- The cost is that the drawer's top moves on pin and unpin, which are
  deliberate and occasional, instead of on every step. It is transitioned, and
  `prefers-reduced-motion` keeps the slide-in but drops the reflow.
- Verification: new `qa/test-bannerhold.js` asserts the stepper's box is
  identical before and after the panel opens, that the panel starts at the
  banner's bottom and still reaches the viewport floor, and that hovering a
  cast row does not move it. `test-panel` and `test-camera`, which both measure
  drawer geometry, still pass. axe-core clean on 7 screens in both languages.
- Limits: desktop only by design; phones show a floating pill, not this banner.

## V3 improvement — a failed collection sync is visible without opening Account

Recorded: 2026-10-28 16:55 EDT (-0400). Pushed to `version/3.0` (staging); merged to main (production) on
2026-10-28 after the user's approval, in the Batch 6 merge.

- A failed account-wide load was reported only inside the Account panel, so a
  signed-in visitor browsed on with collection editing silently paused and no
  way to retry without opening a menu. `SyncStatus` now sits in the desktop
  toolbar and the phone app bar, and carries the Retry with it.
- It takes space only when something needs attention — a failure, or an account
  load in progress. Working sync and guest storage are reported through
  `role="status"` to assistive technology and nothing more: a permanent "all
  fine" chip is noise, and the Sign in button already says who you are.
- On phones "Syncing…" loses its words and leaves the spinner to say it,
  clipped rather than `display: none`, which would take the text from screen
  readers too. A failure keeps its words; it is the state that must be legible.
- It reuses `.acct-error`'s red rather than introducing a colour, so a failure
  reads the same wherever it is met. Measured against the real composited
  toolbar background: failure text 5.21:1, "Syncing…" 7.86:1, Retry 14.89:1 —
  all above the 4.5:1 the standards section requires.
- Verification: the guest path checked in a real browser (no visible chip, the
  hidden status reading "Collection saved on this device", no console errors),
  and axe-core clean on 7 screens in both languages. The two visible states'
  styling and contrast were measured by injecting their markup.
- **Limits, and this one matters:** the failure and loading states were **not**
  exercised live. Reaching them needs a signed-in session whose network then
  fails, which neither the headless checks (external requests are blocked) nor
  a guest session can produce. The logic that picks the state is unverified at
  runtime; only its rendering is. Worth one real signed-in test with the
  network cut before this is called done.

## V3 improvement — one name for a recast character, everywhere, and one unbroken chain

Recorded: 2026-10-28 16:37 EDT (-0400). Pushed to `version/3.0` (staging); merged to main (production) on
2026-10-28 after the user's approval, in the Batch 6 merge.

- **The name now follows the title.** The pinned banner, the phone pill and the
  card match badge all named the character's *default* performer, so the banner
  read "Mark Ruffalo" above a cast row reading "Edward Norton", about the same
  title, at the same moment. All three now resolve through the credit for the
  title in view. The badge needed the title passed to it at four call sites —
  it had no way to know which title it was describing.
- A character search offers **one row per performer** of a recast part:
  "Bruce Banner · Mark Ruffalo" and "Bruce Banner · Edward Norton". A part that
  never changed hands keeps its single row.
- **The chain stays whole.** A performer of one character now pins that
  character and keeps the entire run, opening on their first title. Rhodes
  walks 1–10 through Terrence Howard and Don Cheadle; Ross walks 1–8 through
  William Hurt, Mike McGill, Travis Willingham and Harrison Ford. Breaking a
  recast into separate runs broke the chain the stepper exists to walk — a
  recast is the same person. A performer of *several* characters (Majors,
  Atwell, Bettany) still pins as themselves; those are genuinely different
  people. This **reverses** part of the rule set on 2026-10-28, which named a
  recast performer as themselves with their own titles.
- Card search matching also moved onto the per-title credit, so "Edward Norton"
  finds The Incredible Hulk and nothing else.
- One shared helper, `window.MCU_creditRoster()`, backs the banner, the pill
  and the suggestions. Naming a performer differently in two places is the bug
  this replaced, so they read from one source.
- **A bug the checks caught, worth recording:** the first version decided
  whether a performer was a recast from `charToTitleIds`, which is built from
  the *filtered* set. A search narrows it, so the test silently failed at
  exactly the moment it is asked — while the user is searching. The
  whole-catalog `charTitleTotals` exists for this; deleting it as unused was
  the mistake. The trap is now written above it.
- `qa/regress.sh` counted its own checks wrong: the summary said "all 22 checks
  clean" for a run of 23, because the number was hardcoded in two places. It
  now counts what actually ran, and says **runs** rather than checks, since
  `test-fit` runs twice and the two can fail independently.
- Verification: full `qa/regress.sh` — **all 24 check runs clean, exit 0** —
  including the rewritten `test-pickperson` (168 subjects, every actor and
  character picked from the search) and a new `qa/test-recastname.js`. Checked
  in a real desktop browser in both languages: the Rhodes and Ross chains
  walked end to end, and the List badge reading "Edward Norton" on
  *O Incrível Hulk* while every other Banner title reads "Mark Ruffalo".
- Limits: no phone-width browser pass for this change; the phone pill rests on
  the checks. `test-pickperson`'s expectations were rewritten to the new rule,
  so it no longer guards the old one.

## V3 workflow — Version and Batch tags on the Notion backlog

Recorded: 2026-10-28 15:45 EDT (-0400). Pushed to `version/3.0` (staging); merged to main (production) on
2026-10-28 after the user's approval, in the Batch 6 merge.

- The backlog recorded *when* a ticket was completed but not *what it shipped
  in*, so reconstructing a batch meant reading completion timestamps and
  guessing at the clusters. **Version** (V3, V4) and **Batch** (Pre-batch,
  Batch 1…n) are now fields on the V3 Tasks database.
- All 70 completed tickets were backfilled: 43 Pre-batch, then 4 / 5 / 5 / 8 /
  5 across batches 1 to 5. The five batch 6 tickets are tagged, and the three
  unbatched backlog tickets carry V3 with no batch.
- The batch boundaries are anchored, not guessed. The user's own calendar
  screenshot of "Backlog batch 2" lists five bullets that match completion
  orders 44–48 exactly, which fixes batch 2 and therefore the numbering on
  either side of it. Batch 4 is 54–61 and batch 5 is 62–66, both confirmed
  against their merge commits.
- Deferred tickets are deliberately left without a Version, except the two
  explicitly named "V4 -". Guessing a version for an idea nobody has scheduled
  is worse than leaving it blank.

## V3 improvement — the two open credit-scene cases, decided

Recorded: 2026-10-28 15:35 EDT (-0400). Pushed to `version/3.0` (staging); merged to main (production) on
2026-10-28 after the user's approval, in the Batch 6 merge.

- The credit-scene audit left two cases for the user rather than deciding
  them. Both are now settled, and together they sharpen the rule: what counts
  is a **physical, in-story appearance by the performer** — not a mention, not
  footage shown on a screen inside the film, and not invalidated by a later
  reveal that the character was someone else in disguise.
- **Nick Fury stays in Spider-Man: Far From Home.** The Fury on screen through
  the main feature is Talos impersonating him, which the post-credits scene
  reveals. Samuel L. Jackson is in the film; the reveal changes who the
  character was, not whether the performance is there. No data change.
- **Steve Rogers leaves Spider-Man: Homecoming.** He appears only through a
  series of low-budget in-universe educational videos and a post-credits gag,
  never as a physical live-action presence in the story. Being shown on a
  screen inside the film is not being in it.
- That is the audit's 19th removal, across 13 titles. Rogers drops from 10
  titles to 9. No character was left with zero titles.
- Verification: `test-pickperson`, `test-variant`, `test-suggest` and
  `test-ctxfn2`, all `errors: []`. The full `qa/regress.sh` was still running
  when this was committed; nothing is pushed until it is green.
- Limits: no new browser pass for this one-entry change; it rests on the
  checks and on the earlier desktop pass for the audit as a whole.

## V3 improvement — credit-scene-only cast comes out of the catalog

Recorded: 2026-10-28 15:30 EDT (-0400). Pushed to `version/3.0` (staging); merged to main (production) on
2026-10-28 after the user's approval, in the Batch 6 merge.

- Rule, set by the user: a character counts for a title only if they appear
  in the **main feature**. A character whose sole appearance is a mid- or
  post-credit scene leaves that title's `cast`, which also removes the
  connection line it drew. No new field: membership in `cast` is the whole
  mechanism, so nothing in the app had to learn a new concept.
- 18 cast entries removed across 12 titles — Nick Fury from Iron Man, Thor
  and Infinity War; Bruce Banner from Iron Man 3, Captain Marvel and
  Shang-Chi; Carol Danvers from Infinity War, Shang-Chi and Ms. Marvel;
  Steve Rogers and Bucky Barnes from Ant-Man; Wanda from The Winter Soldier;
  Thor from Doctor Strange; Bucky from Black Panther; Steve, Natasha and
  Rhodes from Captain Marvel; Scott Lang from Deadpool & Wolverine.
- Two are not credit-scene cases at all: **Carol Danvers never appears in
  Infinity War** (only her insignia on the pager), and **Scott Lang is not in
  Deadpool & Wolverine** (a giant Ant-Man corpse is; Paul Rudd is not in the
  film). Both are removed as absent.
- Two of the audit's starting assumptions were wrong and are recorded as
  such. **Sam Wilson stays in Ant-Man**, though the ticket named him: Falcon
  fights Scott Lang at the Avengers facility in the main feature. **Tony
  Stark stays in The Incredible Hulk**: his bar scene with Ross plays before
  the credits and is the last scene of the main feature, however often it is
  described as a post-credits scene.
- Counts drop accordingly: Fury 14 → 11, Carol 7 → 4, Banner 12 → 9, Steve
  12 → 10, Bucky 12 → 10, Thor 12 → 11, Rhodes 11 → 10, Natasha 10 → 9,
  Scott 10 → 9, Wanda 9 → 8. No character was left with zero titles.
- Every removal is sourced in docs/CATALOG-SOURCES.json under
  `creditSceneAudit`, with the reasoning and the kept cases in
  docs/CATALOG-AUDIT.md.
- Verification: full `qa/regress.sh` — **22 of 22 clean, exit 0** — including
  `test-pickperson` (166 subjects), `test-variant` and `test-suggest`. Then
  checked in a real desktop browser: Ant-Man reads 5 cast with Sam Wilson
  present and Rogers and Barnes gone, Captain Marvel 2, Shang-Chi 3 with Wong
  kept, Iron Man 4 with Rhodes still credited to Terrence Howard.
- Limits: the browser pass was **English and desktop only**; Portuguese and
  phone widths rest on the headless checks. Two judgement calls are flagged
  open rather than decided — Fury in Far From Home (the one on screen is
  Talos) and Rogers in Homecoming (he appears only in in-universe PSAs). The
  unreleased titles have provisional casts and were not audited, and Marvel
  Zombies was not checked scene by scene.

## V3 workflow — the calendar recap format, so it pastes with its formatting

Recorded: 2026-10-28 15:30 EDT (-0400). Pushed to `version/3.0` (staging); merged to main (production) on
2026-10-28 after the user's approval, in the Batch 6 merge.

- The recap the user pastes into their Notion Calendar event was specified
  inside a code fence, so it reached them as plain text and pasted
  unformatted — the exact problem the format exists to prevent. It is now
  specified as ordinary chat text with real Markdown bold.
- The shape is a title line carrying the version, batch number and a short
  keyword phrase, then **one bullet per ticket** opening with a bold Fixed /
  Improved / Added label. The date, duration and commit-count lines are gone:
  the calendar event itself holds the time.
- Recorded that the assistant can create the event directly on the user's
  Google Personal calendar through the Notion calendar tools, and that doing
  so is an outward-facing action to offer rather than perform unasked.
- Verified by creating the batch 4 and batch 5 events. **Two limits found and
  worth knowing:** the connector strips HTML from the description, so bold
  labels arrive as plain text, and neither the create nor the update tool has
  a colour field, so the event colour must be set by hand.

## V3 fix — a recast cast row shows the credited performer's face, or none

Recorded: 2026-10-28 13:29 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-28 15:10 EDT
(`ca3112d`).

- Correcting the per-title credits left the right name under the wrong face:
  `MEDIA.actors` is keyed by character, so Iron Man read "Terrence Howard"
  beside Don Cheadle's photo. A right name under a wrong face is worse than
  both being wrong together.
- `MEDIA.performers` maps a performer name to a TMDB profile path.
  `castPortrait(title, charId)` uses the character's portrait when the credited
  performer is the default, the performer map when it is not, and `null`
  otherwise — which `Portrait` already renders as initials, so an unknown
  performer costs a face rather than borrowing someone else's.
- `performerPortrait(name, repCharId)` does the same for the pinned banner and
  the phone pill, keeping the character's portrait when that character's
  default performer *is* the pinned person. Without it, pinning Jonathan
  Majors would have lost his photo even though Kang's portrait is his face.
- Four profile paths were each verified against that person's own credits
  before use, then confirmed to return 200. Mike McGill is deliberately
  absent: the only TMDB person of that name has no profile photo and no
  What If…? credit, so it is someone else, and What If…? shows initials.
- Verification: new `qa/test-portrait.js` (9 cases, all `errors: []`) and the
  full `qa/regress.sh` — 22 of 22 clean.
- Limits: the check asserts the resolver, not rendered pixels, because
  external images are blocked in these runs. No real browser load of a
  recast title's drawer is claimed by this entry.

## V3 improvement — a pan coasts to a stop instead of stopping dead

Recorded: 2026-10-28 13:14 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-28 15:10 EDT
(`68b1953`).

- A drag now ends with a short inertial glide on both the mouse and the touch
  path. Velocity is sampled from the last few moves rather than the whole
  drag, capped, and decays exponentially, settling in about a third of a
  second. A slow release places the canvas rather than throwing it.
- Any press, touch or wheel on the viewport stops the glide exactly where it
  is, so the canvas is never moving when you reach for it.
- This **reverses** the earlier rule that a manual pan must stop instantly;
  the comment beside `glideTo` was rewritten rather than left contradicting
  the code (docs/decisions.md).
- Verification: new `qa/test-inertia.js` (deceleration on release, and a dead
  stop when grabbed), plus `qa/test-camera.js`, which needed a new
  `settleCanvas()` because it had been snapshotting a camera position
  mid-glide. Full `qa/regress.sh` clean.
- Limits: the deceleration constants were chosen by eye on a trackpad. How
  the throw feels under a finger on a real phone is **not** verified.

## V3 fix — per-title performer credits

Recorded: 2026-10-28 12:56 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-28 15:10 EDT
(`5d153f0`, `41e61aa`).

- One `actor` per character leaked the current performer into every title:
  Iron Man credited Don Cheadle as Rhodes, and The Incredible Hulk credited
  Mark Ruffalo and Harrison Ford. A title may now carry `credits` (character
  id to performer) and `CHARACTERS[id].actor` is only the default.
- `window.MCU_credit(title, charId)` resolves it. The character's identity,
  colour and connection thread are untouched, so the arc stays continuous.
- Search suggestions are built per title, not per character, so searching
  either performer returns that performer's own titles and no others. A
  performer pins as themselves unless they are that character's whole run —
  Terrence Howard plays Rhodes in one title of eleven, so pinning him must
  not open the other ten.
- Eight titles were sourced: Rhodes (Terrence Howard), Banner (Edward
  Norton), and Ross (William Hurt ×5, Mike McGill, Travis Willingham).
- Verification: `qa/test-pickperson.js` picks every actor and character from
  the search — 166 subjects, all opening the pinned widget. Full
  `qa/regress.sh` clean.
- Limits: **the audit is not finished.** What If…? lists 31 cast members and
  only Ross is corrected; Tony Stark, Steve Rogers, Natasha Romanoff and
  Peter Parker are voiced by different performers there and still carry
  their live-action defaults, as do Marvel Zombies' ten. Those remain open on
  the ticket.

## V3 maintenance — ignore editor swap files

Recorded: 2026-10-28 12:28 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-28 15:10 EDT
(`b5e9bf7`).

- An open vim session leaves `.<name>.swp` beside the file; `git difftool -y
  -x vimdiff` produced one in the worktree. `*.swp` is now ignored.

## V3 fix — the phone document no longer scrolls behind the app shell

Recorded: 2026-10-28 12:27 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-28 15:10 EDT
(`3413caf`).

- Dragging up from the bottom nav scrolled the page behind the app, exposing
  a band below it. `html, body` now take `min-height: 100vh` then
  `100dvh` — `100vh` is the *largest* viewport, excluding collapsed browser
  chrome, while `100dvh` is what is actually visible — and below 900px they
  are locked to `height: 100%` with `overflow: hidden` and
  `overscroll-behavior: none`.
- Verification: new `qa/test-mviewport.js` asserts the document does not
  scroll behind the shell at phone sizes. Full `qa/regress.sh` clean.
- Limits: **headless Chromium treats `100vh` and `100dvh` alike**, so the
  symptom itself cannot be reproduced or disproved there. The check proves
  the lock is applied, not that the band is gone. Real iPhone Safari is not
  checked.

## V3 fix — test-camera is reliable, and its assertions now count

Recorded: 2026-10-28 12:27 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-28 15:10 EDT
(`00894d8`, `53412fb`).

- `test-camera` failed at "sort change while selected", and separately
  reported a false "wheel cancels the glide" about one run in four. Both were
  the check, not the app. `page.mouse.click` moves the cursor and presses in
  the same tick; hovering a card re-lays the canvas out, so the press landed
  after the cards had shifted. Card clicks now go through `clickCard()`, and
  the two that must open a card through `openCentreCard()`, which waits for
  the drawer and re-measures. The glide steps guessed at 60ms and 80ms; they
  now wait for the transition to appear and to clear.
- `qa/regress.sh` only reads fields whose name contains `errors`, so
  `test-camera`'s six standalone booleans gated nothing — a run could report
  clean with `glideCancelledByWheel=False`. They are collected into
  `assertErrors`. Recorded in qa/README.md: an assertion that is not in an
  errors field is decorative.
- Verification: repeated `test-camera` runs, then the full `qa/regress.sh` —
  22 of 22 clean, exit 0.
- Limits: this is development tooling; no app behaviour changed in these two
  commits.

## V3 maintenance — the regression run reports failures instead of passing in silence

Recorded: 2026-10-28 11:14 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-28 11:30 EDT
(`b28c271`; development tooling only, no app files changed).

- `qa/regress.sh` wrapped every check in GNU `timeout`, which is part of
  coreutils and ships with neither macOS nor this machine. Each check exited
  "command not found", the grep matched nothing, and the run reported success
  in about two seconds having started no browser. It now falls back to
  `gtimeout` and then to perl's `alarm`.
- Four checks print their JSON indented, so a non-empty errors array spans
  lines. The single-line pattern could not match one and fell back to matching
  zero digits, printing a bare `"desktopErrors": ` that read exactly like an
  empty array. Output is flattened before matching, and a field must hold `[]`
  or a real number.
- The run marks anything that is not `[]` or `0` with `!!`, fails a check that
  exits non-zero or prints no errors field, and exits non-zero overall.
- Verification: the reporting logic was exercised against six output shapes
  (empty and non-empty indented arrays, the documented warning, zero, a
  non-zero count, and a crash with no JSON). It found a real failure on first
  use — `test-camera` fails at "sort change while selected" on unmodified code
  too, which the old script swallowed; raised as its own ticket, not fixed here.
- Limits: no real-device work is claimed by this entry. The second half of its
  ticket, current iPhone/Safari and Android evidence, is not done.

## V3 improvement — "Lançamento" and "Lançado" replace "Estreia" in Portuguese

Recorded: 2026-10-28 11:15 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-28 11:30 EDT
(`088b9c1`).

- "Estreia" alone reads as something still to come, the opposite of what the
  release sort means. `sort.release` becomes "Lançamento";
  `sort.short.release` and `list.col.release` become "Lançado", which fits the
  phone sort tabs and the desktop compact span beside Crono, Fase, A–Z, IMDb
  and RT, where "Lançamento" at ten characters would not.
- **The commit message on `088b9c1` is wrong.** It says the short label became
  "Saiu", because that is what the agent set and verified. The maintainer
  edited the file to "Lançado" for both keys while the batch was being
  prepared, and the agent staged the file without re-reading it, so the commit
  shipped "Lançado" under a message describing "Saiu". The message cannot be
  corrected in place now that it is in production; this entry is the record.
- Verification: the earlier run covered the "Saiu" wording. What actually
  shipped was re-checked afterwards: `test-fit` in Portuguese (24 fields, all
  `errors: 0`), `test-i18n`, `test-dlist`, and the painted label read back at
  1440, 390 and 320px with no horizontal overflow. "Lançado" is seven
  characters, the same length as the "Estreia" it replaces.
- Limits: not viewed by eye in a real browser; whether "Lançado" reads well to
  a Brazilian user is a judgement the maintainer owns, and in this case made.

## V3 fix — the guest sign-in reminder stays true to the saved collection

Recorded: 2026-10-28 11:15 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-28 11:30 EDT
(`6d74b0c`).

- The reminder captured its mark count at the tap, so undoing that mark during
  its delay left it opening anyway with a number the collection no longer had.
- The cause runs deeper than the count: the toast's `undo()` calls `setStatus`
  directly and never goes through `emitStatusChange`, so the reminder could not
  learn about a removal on that path at all. It now reads the live collection
  when the reminder comes due, and hands its stage back if the marks are under
  the threshold again.
- Verification: new `qa/test-nudgeundo.js`. Against unmodified code the check
  cannot finish, because the reminder's scrim blocks the next mark.
- Limits: guest only, signed out; no live Google OAuth. Only the 3-mark
  threshold was driven end to end, not the 10.

## V3 fix — Spatial touch, portrayal scope, performer pins and Escape

Recorded: 2026-10-28 11:15 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-28 11:30 EDT
(`87ccb33`). Four tickets in one commit: they edit overlapping lines in the same
functions, and each later one corrected the earlier before any of it was
committed, so separate commits would have recorded states already known wrong.

- **Touch follows the device, not the window width.** The canvas attached its
  touch handlers from a 900px layout breakpoint, so a touch laptop or a tablet
  in landscape took the desktop layout and lost pan and pinch altogether. It
  now reads `navigator.maxTouchPoints` and `(any-pointer: coarse)`. Mouse and
  wheel are untouched, and mouse events synthesized within 400ms of a touch are
  ignored so a background tap cannot step back twice.
- **A selected character means one exact portrayal.** "Peter Parker (Raimi)"
  offered 1 title and opened Tom Holland's 13. The pin's scope is now keyed by
  the exact character; a separate prime-keyed map keeps the connection
  threading, so arcs like Kang's stay continuous. It also narrows Kang 3→1,
  Peggy Carter 10→6, Vision 7→6, Captain Carter 10→4, White Vision 7→2.
- **A pin is one portrayal or a performer.** Picking an actor who plays several
  characters pins the performer — the union of their own roles' titles, named
  as themselves. This restored the widget for Jonathan Majors, Hayley Atwell
  and Paul Bettany, and gave it to Robert Downey Jr., who had never had it.
- **Escape clears the pin**, last in the ladder. The details rung and the pin
  rung share one listener, because two listeners both see the same press and
  React re-renders between them.
- Verification: new `test-widetouch`, `test-variant`, `test-pickperson` and
  `test-escpin`, each run against an unmodified copy of the previous tree as
  well. `test-pickperson` is a full pass over all 84 characters and all 79
  actors: 163 of 163 open the widget with the right count, against 162 and 14
  wrong counts before.
- Limits: **no real-device verification.** The wide-screen touch fix was
  exercised with emulated touch at 1440×900 only; a real touch laptop or an
  iPad in landscape, including orientation changes, has not been tried, and
  that is the first acceptance criterion of its ticket. The pick pass is
  desktop and English only.

## V3 workflow — Approved status, new checks in the regression run, verification log

Recorded: 2026-10-28 11:15 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-28 11:30 EDT
(tooling and documentation; no app files changed).

- Notion **V3 Tasks** gains an **Approved** status between Awaiting review and
  Blocked. The maintainer sets it; it clears that ticket's current revision to
  be committed and pushed to staging, never a merge to `main`, and it lapses if
  the work changes. AGENTS.md records the rule and asks agents to ship anything
  already Approved at the start of a session.
- The five new checks join `qa/regress.sh`, taking the run from 14 to 19
  checks (about 20 minutes). `qa/README.md` gains a Reporting section and a
  corrected account of the `test-camera` failure.
- `.gitignore` now ignores a root `shots/`. Checks resolve their screenshot
  path relative to the working directory, so running one from the repository
  root, as qa/README.md says to, wrote PNGs outside the ignored `qa/shots/`.
- `docs/V3-VERIFICATION.md` gains the batch 4 checkpoint and
  `docs/decisions.md` the decisions behind each change.
- Expected result of a full run right now is **18 of 19**, with `test-camera`
  the only failure, for a reason that predates this batch.

## V3 workflow — QA checks in the repository; no-build rule with a V4 exit

Recorded: 2026-10-28 08:55 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-28 11:30 EDT
(tooling and documentation only; no app files changed).

- New `qa/`: the curated headless checks used during V3. That is the 14-check
  regression run (`qa/regress.sh`), the axe-core scan (`qa/a11y-scan.js`), a
  startup timing check and one targeted check per recent fix, all serving the
  repository root. Its own `package.json` pins Playwright 1.63.0 and axe-core
  4.10.2; `qa/setup.sh` installs them and fetches the pinned app libraries.
  `.gitignore` keeps installs out of Git; new `.vercelignore` keeps `qa/` off
  the deployed site.
- Rule recorded in AGENTS.md and docs/decisions.md: the V3 app stays build-free
  (`qa/` is the one development-only npm exception); V4 moves to a standard
  build step as one planned migration. AGENTS.md now asks agents to run the
  regression and axe scan before handing work over. README and HANDOFF updated.
- Verification: in a fresh copy of the repository, setup steps and
  `qa/test-panel.js` passed (no errors); Git ignores the installed packages. The
  full `qa/regress.sh` run was still in progress at push time; its result is
  recorded on the Notion ticket.

## V3 workflow — handoff to Claude Code

Recorded: 2026-10-28 08:39 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-28 11:30 EDT
(documentation only).

- AGENTS.md rewritten as a self-contained, agent-neutral rulebook: stack and
  load order, local commands (no install or build; `python3 -m http.server`
  on 8123, 8126 for sign-in), staging/production flow and approvals, commit and
  CHANGELOG rules with real git times, the Notion V3 Tasks workflow (board
  priority, screenshots, statuses, completion time and order), the calendar
  recap, design/accessibility/keyboard standards, deferred work (Phase 6 waits
  on a custom domain) and secrets.
- New docs/HANDOFF.md (state, architecture, decisions, quirks, open threads) and
  docs/decisions.md (decision log). The 2026-10-24 handoff sections in V3-SPEC.md,
  V3-TASKS.md and KICKOFF-PROMPT.md are labelled historical; README lists the
  new docs.
- Verification: documents reviewed against the code, git state, CHANGELOG and
  the Notion board; no application files changed.

## V3 improvement — Spatial cards from the keyboard

Recorded: 2026-10-27 23:26 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-27 23:30 EDT.

- On desktop each Spatial card starts with an invisible button over the whole
  card, so Tab reaches the card before its Seen/Watchlist buttons and Enter or
  Space opens it; pointer clicks pass through to the card as before. A card
  tabbed to off-screen glides into view, the clipped canvas never scrolls, and
  Escape from its details returns focus to it.
- Verification: headless Chromium, 1440×900. First Tab into a card lands on the
  card (it used to land on Seen) with the ring around the whole card; 20 more Tabs
  go card, Seen, Watchlist… with every card in view; Enter opened Thor: The
  Dark World with focus on its title and Escape returned focus to the card; a
  mouse click opens without a ring. Full regression suite and axe scan pass.
- Limits: Tab follows catalog order rather than on-screen position; phones
  unchanged.

## V3 improvement — favicon, home-screen icon and link previews

Recorded: 2026-10-27 23:26 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-27 23:30 EDT.

- New `favicon.png`, `apple-touch-icon.png` and `og-image.jpg` (1200×630),
  rendered from the app's brand mark with no studio imagery. `index.html` adds a
  description, theme colour, icon links, Open Graph and `twitter:card` tags; no
  manifest or service worker.
- Verification: headless Chromium, desktop and phone: all three files served
  and linked, no console errors; icon checked at 32 and 16 px.
- Limits: the description is English (crawlers do not run scripts); `og:image`
  points at production, so previews work once this reaches main.

## V3 improvement — Escape and keyboard focus for desktop details

Recorded: 2026-10-27 23:26 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-27 23:30 EDT.

- Escape closes the open desktop details and selection unless the pair view,
  a text field, or an open menu, popover or dialog claims it first (listened in
  the capture phase so an open menu is still seen). Details opened from the
  keyboard move focus to their title and give it back to the opener on close;
  mouse and touch opens leave focus alone, so no focus ring appears (revised
  after review).
- Verification: headless Chromium. List: Enter → focus on the title, Escape →
  closed with focus back on the row; Escape in the search box or with the
  account menu open only closes those; Spatial: Escape closes the selection;
  pair view first leaves the pair. A mouse open leaves no outline. No console
  errors.
- Limits: after the pair view, closing does not return the camera to its
  pre-selection position; not tried with a screen reader.

## V3 improvement — page landmarks and List column labels

Recorded: 2026-10-27 23:26 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-27 23:30 EDT.

- The app name is the page's `<h1>`; the desktop toolbar and phone app bar are
  the banner; the Spatial canvas, the List or the phone's main area is `main`.
  The List's blank poster and actions headers get screen-reader-only labels
  (new keys `list.col.poster`, `list.col.actions`).
- Verification: axe-core on the same 7 screens in both languages reports no
  violations of any kind; screenshots are pixel-identical before and after.
- Limits: not tried with VoiceOver or NVDA.

## V3 improvement — readable muted text and RT tags

Recorded: 2026-10-27 23:26 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-27 23:30 EDT.

- `--text-muted` `#5c6278` → `#8389a1` (2.67–3.23:1 → 4.66–5.63:1 across the
  app's surfaces) and `--text-dim` `#8a90a6` → `#9ea4b8` so it stays a step
  brighter. The RT tag red `#fa320a` → `#cc2a0a` (white text 3.80 → 5.38:1). List
  cast initials pick dark or white text by the character colour.
- Verification: axe-core 4.10 on 7 screens (desktop Spatial, details, List,
  account menu; phone List, details, Spatial): `color-contrast` failures 61 → 0
  (English), 60 → 0 (Portuguese). Before/after screenshots checked; sizes and
  layout unchanged.
- Limits: text over poster art keeps its own semi-opaque backing and was not
  flagged; not checked on physical screens.

## V3 improvement — selected title drawn larger in the Spatial ring

Recorded: 2026-10-27 22:20 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-27 22:21 EDT.

- On desktop, the title at the centre of an open connection ring is drawn 18%
  larger (its existing lift scale), above its neighbours. Phones keep their
  compact ring unchanged.
- Verification: headless Chromium. Rings for Iron Man 2, Endgame and Shang-Chi:
  1.18× with 17–22 px to the nearest card and no overlaps; phone sizes unchanged.
  Screenshot checked; Spatial regression scripts pass.
- Limits: a larger centre card on phones would need a wider phone ring.

## V3 improvement — startup screen with failure recovery

Recorded: 2026-10-27 22:20 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-27 22:21 EDT.

- `index.html` shows the brand, a spinner and a localized "Loading…" inside
  `#root` until React's first render replaces it, instead of a blank page. New
  `boot.js` (loaded first) turns it into "couldn't start" with Reload when a
  script fails to load or startup errors, and into a "taking longer than usual"
  note after 25 s. Locale files and `i18n.js` now load before the CDN scripts.
- Verification: headless Chromium. Normal start in English and Portuguese; React
  blocked and a tampered ReactDOM (SRI) both show the failure screen; a JSX
  compile error in one file shows it only until the app renders; a held-back
  Babel shows the slow note after a fast-forwarded 25 s. Image and font failures
  never trigger it. All 14 regression scripts pass with this batch.
- Limits: if even the locale files fail, the Reload button shows ↻ with an
  English accessible name. Caching of HTML and scripts on Vercel is unchanged.

## V3 improvement — click empty canvas to close a desktop selection

Recorded: 2026-10-27 22:20 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-27 22:21 EDT.

- In desktop Spatial a click on empty background (not a drag) now steps back one
  level: out of the pair view, or else closes the selected title and its
  details, as a background tap does on phones. Cards, lines and on-canvas
  controls keep their own clicks.
- Verification: headless Chromium, 1440×900. A drag keeps the selection; a click
  closes it and the drawer and returns the camera to its exact earlier position;
  a connection line still opens the pair view, which a background click leaves
  (a second click closes the drawer); clicking another card switches the
  selection. No console errors.
- Limits: not checked on a trackpad or touch laptop.

## V3 fix — Spatial explains an empty result

Recorded: 2026-10-27 22:20 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-27 22:21 EDT.

- When a search or filter leaves no titles, Spatial (desktop and phone) shows
  "No titles match" with one button that clears the search, the filters or both,
  instead of a blank canvas. The phone's "Tap a title" hint hides meanwhile. New
  key `empty.clearBoth` in both languages; collection dimming is unchanged.
- Verification: headless Chromium. Desktop "zzzz" → "Clear search" restores 64
  titles; Phase 1 + "Endgame" → "Clear search and filters" restores 64; phone in
  Portuguese shows "Limpar busca" centred and hides the hint. Screenshots checked;
  no console errors.
- Limits: not checked on a physical phone.

## V3 fix — search matches with or without accents

Recorded: 2026-10-27 22:20 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-27 22:21 EDT.

- One shared `MCU_I18N.fold()` (case and accents removed) now drives the search
  filter behind Spatial, List and Grid, the suggestions and the highlights. Before,
  suggestions ignored accents but the filter did not, so "Capitao" suggested
  Captain America titles and then showed none. Highlights map folded matches back
  to the original text, so "capitao" marks "Capitão".
- Verification: headless Chromium, desktop Spatial and List, phone List and Grid,
  English and Portuguese. "Capitao" 0 → 4 results (4 suggestions), "capitao
  america" 0 → 4, "Viuva" 0 → 1; accented queries, actors and character names
  unchanged. No console errors; regression scripts pass.
- Limits: punctuation still matters ("homem formiga" without the hyphen finds
  nothing, in suggestions and results alike).

## V3 improvement — production React and ReactDOM builds

Recorded: 2026-10-27 21:28 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-27 22:21 EDT.

- `index.html` loads the production UMD builds of React and ReactDOM 18.3.1
  instead of the development builds, with the same pinned version,
  `crossorigin` and new SRI hashes computed from the npm package files (the
  same method reproduces the old development hashes exactly). No npm, bundler
  or precompile step.
- Verification: headless Chromium, which enforces the SRI on every load.
  About 214 KB less to download (gzipped). First title on screen locally:
  desktop 3.5–4.1 s → 3.3–4.0 s; slowed-phone runs too noisy to show a
  difference. Spatial panning with the CPU slowed 4×: 16–17 → 24–31 fps at the
  default zoom and 13 → 28–29 fps fully zoomed out. All 14 regression scripts
  pass on the four changes together; `test-camera` logs one desktop
  passive-listener warning that the unchanged base logs too.
- Limits: React's development warnings no longer appear in the console on the
  live site. Not measured on a real network or device.

## V3 fix — fallbacks for posters and cast photos that fail to load

Recorded: 2026-10-27 21:28 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-27 22:21 EDT.

- A poster that fails to load now shows the generated poster art instead of a
  broken image with spilling alt text. A cast photo that fails shows the
  character's initials, in the desktop details, phone details and character
  pills (new shared `window.Portrait`; the desktop List already had this).
  Failed addresses are remembered for the session, so they are not requested
  again when a card or sheet comes back.
- Verification: headless Chromium, desktop and phone. With images blocked,
  16 broken posters on desktop and 31 on the phone became generated art (0
  broken), and all 5 portraits in details showed initials without overflow.
  With images served, all posters and portraits render as images. Reopening
  details makes no new requests for failed images. Regression scripts pass.
- Limits: an image that fails while briefly offline stays on the fallback until
  the page is reloaded. The Google account avatar is unchanged.

## V3 fix — browser Back closes phone sheets

Recorded: 2026-10-27 21:28 EDT (-0400). Pushed to `version/3.0` (staging); merged to
main (production) after user approval, 2026-10-27 22:21 EDT.

- Back now closes the open phone sheet (details, Filters, Account, About, the
  welcome sheet and the sign-in reminder) instead of leaving the app. Each sheet
  owns one history entry (`pushState`/`popstate`, no router). Closing a sheet
  any other way steps back over its entry, a sheet that hands off to another
  (Account → About) reuses it, and an entry left by Forward or a reload is
  reused rather than duplicated.
- Verification: headless Chromium, phone viewport. Details → Back closes it
  and stays in the app; Forward reopens nothing; five open/close cycles leave
  history length unchanged; Escape and Back both close Filters cleanly; Account
  → About → Back closes About, and the next Back leaves the app; Back closes the
  first-visit welcome sheet; desktop adds no history entries. Regression
  scripts pass.
- Limits: not tried on a physical phone or with the system swipe-back gesture;
  the Google sign-in return was not exercised end to end. Desktop dialogs and
  the details drawer are unchanged.

## V3 fix — zoomed-out Spatial no longer exhausts phone memory

Recorded: 2026-10-27 21:28 EDT (-0400). Pushed to `version/3.0` (staging) for
testing on a phone; merged to main (production) after user approval,
2026-10-27 22:21 EDT.

- Phones could reload or crash when panning Spatial zoomed out to about 5–10%.
  It was graphics memory, not a script error: the whole canvas was one GPU
  layer (12,687×2,595 at full size) and every card, badge and seen-title wash
  had its own layer as well, all on screen at once when zoomed out.
- Cards are now positioned with a 2D transform and no `will-change`; the canvas
  keeps its GPU layer only at 30% zoom and above (`LAYER_MIN_SCALE`) and below
  that is drawn at screen resolution. Spatial cards no longer use backdrop
  blur (the badges are opaque enough), and the seen wash desaturates the poster
  itself instead of using a backdrop filter.
- Verification: headless Chromium, 390×844 at 3× pixel density. At minimum zoom
  223 compositor layers covering about 37 million pixels became 6 layers
  covering 0.4 million; at the default zoom 340 became 8. Desktop Spatial
  screenshots differ in 0.07% of pixels (anti-aliasing). Pan frame rate with
  the CPU slowed 4× is unchanged at the default zoom and lower when fully zoomed
  out with development React (23 → 17 fps). Regression scripts pass; two that
  parsed `translate3d(` now accept both forms.
- Limits: iOS Safari could not be run here, so the crash itself was not
  reproduced; confirmation is pending on a real phone. Below 30% zoom each pan
  frame is redrawn rather than moved as a cached layer.

## V3 fix — Spatial rings hide unrelated cards

Recorded: 2026-10-26 22:01:32 EDT (-0400).

- While a selected title's rings are showing in Spatial, unrelated cards fade
  out in place (no clicks, no tab stop) instead of staying dimmed under the
  ring, which was most visible in the A–Z and Phase grids. They fade back when
  the selection closes; nothing reflows. Lines are drawn among the ring's
  titles only, so none lead to a hidden card. The pair view and a title with no
  connections are unchanged.
- Phones: closing the rings by tapping the background no longer lets the
  browser's follow-up click select the card that reappears under the finger.
- Verification: headless Chromium.
  - Desktop A–Z with Black Panther: Wakanda Forever: 7 visible cards, 57
    hidden, no overlaps, no lines to hidden cards, all 64 back after closing.
  - Desktop Release with Iron Man 2: 24 visible, no orphan lines.
  - Phone A–Z: same result; a tap on empty space over a hidden card closes the
    selection without selecting anything.
  - No console errors; regression scripts and the label test pass.
  - Screenshot reviewed by the user, who approved committing and merging to
    main.
- Limits: an unrelated title can't be clicked while the rings are showing
  (close the selection first). Not checked on a physical phone.

## V3 feature — guest sign-in reminder

Recorded: 2026-10-26 21:39:35 EDT (-0400).

- A signed-out guest (when Google sign-in is available) is reminded that
  signing in saves their list to an account and syncs it across devices: about
  1.4s after the tap that brings their seen + watchlist marks to 3, and once
  more at 10, never again after that and never on page load
  (`mcu.signInNudge.v1`). It waits until any open sheet or dialog closes.
- Dialog on desktop and sheet on phones, in the About style: "Keep your list on
  every device", how many titles they've marked, "Everything you've marked so
  far comes with you", then Sign in with Google (with the Google mark, as in
  the account menu) and Not now. English and Brazilian Portuguese.
- `about.jsx`: the About dialog's shell (scrim, focus trap, Escape, ×, focus
  return) is now a shared `ModalDialog`; `account.jsx` exports `GoogleMark`.
- Verification: headless Chromium.
  - Desktop, fresh guest: nothing after 2 marks, shown after the 3rd, Not now
    closes it, quiet through 9, shown at 10, Escape closes it, nothing at 11 or
    after a reload.
  - Phone (Portuguese): marking from a details sheet waits until the sheet
    closes, then shows the sheet version.
  - Sign in with Google starts the Supabase Google authorize redirect; Undo on
    the status toast stays usable while the dialog is open.
  - No console errors; regression scripts pass. Test helpers mark the reminder
    as already shown unless a test asks for it.
  - Screenshots reviewed by the user, who approved committing and merging to
    main.
- Limits: a guest who already has 10+ marks sees it once on their next mark,
  then never again. A real Google sign-in wasn't completed in testing. Not
  checked on a physical phone.

## V3 improvement — Order toggle and smoother Spatial reorders

Recorded: 2026-10-26 20:47:14 EDT (-0400).

- Order (desktop toolbar and phone search row) is now a toggle: every sort has
  exactly two directions, so a tap reverses the order with no dropdown. It
  shows the current direction (Oldest, Highest, 1 → 6, A–Z…) beside a sort icon
  whose bars flip with the order. Its accessible name and tooltip say the
  current order and what it switches to (`order.toggleAria` replaces
  `order.aria`, English and Brazilian Portuguese). The Filters panel keeps its
  explicit two-option choice.
- Spatial: after a new layout (order, sort, filters, a pinned character) the
  connection lines, their labels and the row labels are hidden before the next
  paint and fade back in once the cards have finished gliding. Row labels also
  wait for the cards to return after a selected title closes, and rise slightly
  as they fade in (fade only with reduced motion).
- Phone character pill: before the first step it shows just the number of
  titles ("‹ 13 ›", read as "13 titles"), then "1/13".
- Verification: headless Chromium.
  - Toggle: desktop List Oldest ↔ Newest (first title Iron Man ↔ Avengers:
    Secret Wars, choice saved); IMDb by Enter and Space; Spatial Earliest →
    Latest; phone List Highest → Lowest with the reorder animation; phone Grid
    in Portuguese 1 → 6 ↔ 6 → 1. No dropdown opens.
  - Spatial: lines and row labels at opacity 0 while the cards move (to about
    600ms), back by about 1s, for the toggle and Release → IMDb/Chrono; row
    labels hidden while the cards return after closing a title.
  - Pill reads "13" (accessible "13 titles"), then "1/13".
  - No console errors; regression scripts and the label test pass (test-camera
    still has its known intermittent desktop timeout).
  - Videos and screenshots reviewed by the user, who approved committing and
    merging to main.
- Limits: not checked on a physical phone.

## V3 improvement — picking a character from search opens the character view

Recorded: 2026-10-26 19:07:38 EDT (-0400).

- Picking a character in the search suggestions now opens the character view,
  as if pinned from a cast list: photo, Their titles / All titles (desktop) and
  the stepper. The search box clears. An actor suggestion does the same when the
  actor plays one character (variants included). Robert Downey Jr. (Tony Stark
  and Doom) stays a text search. Title suggestions and free-text search are
  unchanged. Picking a new character while another is pinned switches to it.
  After a keyboard pick on desktop, focus moves to the stepper.
- Phone pill: before the first step it shows the number of titles (stacked "13
  / titles") instead of "–/13"; new `highlight.titlesWord` string in English and
  Brazilian Portuguese.
- Desktop banner: Their titles / All titles is now as tall as the stepper
  buttons (34px).
- Verification: headless Chromium at 1440×900 and 320/360/390px phones (English
  and Portuguese):
  - Peter Parker (Tom Holland) shows 13 titles, then › gives 1 of 13; Benedict
    Wong shows 9 titles; Wanda by keyboard pins and focuses the stepper;
    Robert Downey Jr. stays a text search; Iron Man 3 opens its details.
  - Pill counts "9 titles", "13 títulos", "1 title", then "1/9" after ›.
  - The banner switch and stepper buttons are both 34px and aligned.
  - No console errors; regression scripts pass.
  - Screenshots reviewed by the user, who approved committing and merging to
    main.
- Limits: Peter Parker (Raimi) and (Webb) are variants of Peter Parker, so
  picking them shows all of Peter Parker's titles while the suggestion says "1
  title" (same as pinning them from a cast list). At 320px long names still
  truncate in the pill. Not checked on a physical phone.

## V3 feature — folded seen titles on phones

Recorded: 2026-10-26 18:21:23 EDT (-0400).

- Phones, All tab (no character pinned, no search): each run of two or more
  consecutive seen titles gets an accordion header ("✓ 11 seen") that folds the
  run into one summary row (stacked posters, count, first – last title). Order
  never changes: a run only groups neighbours, and headings inside a folded run
  hide with it (a group that continues after it repeats its heading).
- List shows seen titles as compact rows (small poster, title, buttons side by
  side); Grid keeps full cards, with each run as its own section, and cards
  glide to their new cells when runs form or split. The Seen tab keeps full rows
  and cards.
- Rows shrink and grow when marked or unmarked, runs fold and unfold with a
  height animation, and the header morphs between bar and summary. Motion
  starts once the saved collection has loaded (new `ready` flag on the
  collection context), so the list opens already compact; none with reduced
  motion.
- Folded runs are remembered on this device (`mcu.seenFolds.v1`, not synced to
  the account) and shared by List and Grid. The folded titles are stored
  rather than runs: a run is folded when most of its titles were.
- Watchlisted titles have a thin amber outline on List rows and Grid cards
  outside the Watchlist tab.
- Folder headers fit the column (long summaries end in "…"), and the phone
  list/grid area never scrolls sideways.
- English and Brazilian Portuguese strings.
- Verification: headless Chromium at 390×760 (and 320/360/375 where noted):
  - marking Ant-Man seen shrank its row 95 → 52px over ~0.34s and merged the
    runs (11 → 13); folding hid the run; unmarking restored it;
  - folds stayed closed after a reload, matched across List/Grid switches
    without reloading, and reopened state was remembered;
  - order kept in Release, Phase, Chrono, IMDb and A–Z;
  - no horizontal overflow in 48 combinations (320/360/390 × Grid/List × four
    sorts × open/folded), where 40 overflowed before the guardrail;
  - no console errors; regression scripts pass (test-camera's known
    intermittent desktop timeout recurred once and passed on re-run).
  - Videos and screenshots reviewed by the user, who approved committing and
    merging to main.
- Limits: fold memory is per device; a Grid run ending on an odd count leaves
  the cell beside its last card empty; not checked on a physical phone.

## V3 fix — mobile stepping keeps the current title in view

Recorded: 2026-10-26 13:37:21 EDT (-0400).

- On phones, stepping through a character's titles (‹ › on the floating pill)
  in List or Grid scrolled each title flush with the scroll area's edges: from
  about the fifth result the current row sat under the pill, and stepping back
  to the first title clipped its 2px ring at the top. The scroll area now has
  scroll padding (10px at the top, and 84px at the bottom while the pill shows),
  so the browser keeps the current title clear of both. CSS only.
- Verification: headless Chromium, Wong with the IMDb sort, stepping ten times
  at 390×760 and 375×667 (List) and 390×760 (Grid): the current row went from
  60px under the pill to at least 24px clear of it, and the first title's ring
  from 2px above the scroll area to 8px inside it. No console errors; the
  regression scripts pass. Before/after screenshots reviewed by the user, who
  approved committing and merging to main.
- Limits: not checked on a physical phone or in Safari.

## V3 fix — mobile Spatial grids peek at the edges

Recorded: 2026-10-26 13:00:55 EDT (-0400).

- On phones, Spatial's grid layouts (Phase, A–Z, IMDb, RT) opened at exactly
  three columns' width, so the canvas looked complete. The opening view now
  picks a zoom (80–100% of the previous one) and top offset that keep three whole
  columns on screen while the next column and row peek past the right and bottom
  edges (allowing for the hint bar), and puts the first row below the count
  pill. Release/Chrono and grids that fit the screen are unchanged.
- Verification: headless Chromium at 360×640, 390×760 and 430×880 for Phase,
  A–Z and IMDb: three full columns in every case, right peek 21–60% and bottom
  peek 18–67% of a card, the count pill never over a card, zoom 47–57% (was
  52–62%). Regression scripts listed above pass. Before/after screenshots
  reviewed by the user, who approved committing and merging to main.
- Limits: cards open about 8–15% smaller; on short phones A–Z leaves up to
  ~70px above the first row, and at 430×880 its bottom peek is about a fifth of
  a card. Not checked on a physical phone.

## V3 Spatial — chronological eras and connection labels

Recorded: 2026-10-26 13:00:42 EDT (-0400).

- Chronological Spatial rows are in-story eras (Before 2008, 2008–2012, …
  2027–2028, from the titles' own years); an undated title stays in the era of
  the one before it, so Chrono reads as the same left-to-right staircase as
  Release (phase rows made it zigzag). Both timelines label their rows ("Phase
  1"… in phase colours, or the era years; translated), hidden while a title is
  selected, and the opening view keeps the first label clear of the count pill.
- Character labels on a hovered or selected title's connections draw in their
  own layer above the cards, at the nearest point on the line no card covers
  (or just above/below the row), with a soft shadow; pill widths come from the
  measured name, so padding is even.
- Hovering a connection line highlights the two titles it joins and names them
  in its tooltip. Clicking a line opens a pair view: the two titles move side by
  side, the rest dims and the camera glides to them; Escape, a background click,
  tapping a card or a new layout restores it. Links between titles in the same
  row arc below the row instead of running behind the cards between them.
- Hovering a character in the drawer lights only that character's lines, and
  related titles are judged by core identity (character variants such as Captain
  Carter count as Peggy Carter), so a lit line never leads to a dimmed card.
- Verification: headless Chromium at 1440×900 and 390px (pt-BR). QA sweep of
  all 64 titles × 403 cast hovers: no lit line led to a dimmed card, no console
  errors. Labels overlapping a card when hovering Iron Man 2 / The Avengers /
  with a selection: 11/14/9 before, 1/2/2 after. Pair view: Fantastic Four ↔
  Avengers: Doomsday side by side, 62 others dimmed, restored by Escape and a
  background click. Fit, context, panel, language, List, suggestions, layering,
  animation, celebration, alignment, About, welcome and camera scripts pass; the
  camera script fails intermittently (about 1 in 4 runs) at a timing-dependent
  step on both this and the previous revision. Screenshots reviewed by the user,
  who approved committing and merging to main.
- Limits: the pair view and line tooltips were checked on desktop only (lines
  are hard to tap on phones); a few labels can still sit on a card when many
  share one spot. Notion screenshots on the tickets could not be opened by
  Claude, so the states were reproduced in the app.

## V3 feature — Seen/Watchlist counters and celebrations

Recorded: 2026-10-26 10:39:08 EDT (-0400).

- Count badges on Seen and Watchlist in the collection switch (desktop and
  phones): green and amber, hidden at zero and never on Unseen; they pop in when
  they first appear and bump with the number rolling up or down (not on load).
- Marking a title seen or adding it to the watchlist pops the tapped button with
  a coloured ring (lifted above the neighbouring button so the ring is never
  hidden) and shows a toast with Undo (restores the previous state, including the
  watchlist) and dismiss, paused while hovered or focused. Removals only update
  the counters. The toast stays clear of the desktop drawer, the phone sort bar
  and character pill, moves to the top while a phone sheet is open, and renders
  outside the app so sheets don't block Undo.
- Confetti only for milestones newly completed by the tap: every released title
  in a phase ("Phase 1 complete!") or every released title ("You're all caught
  up!"). New `celebrate.jsx`; `tracking.jsx` announces only taps on the
  seen/watchlist buttons, never sync or merges. English and Brazilian Portuguese.
  Pop, badge motion and confetti are skipped with reduced motion.
- Verification: headless Chromium. Desktop List: watchlist badge 4→5 and toast;
  seen + Undo; watchlisted title seen then Undo returns it to the watchlist;
  Ant-Man completing Phase 2 and re-marking The Avengers completing Phase 1
  (confetti removed after ~2 s); auto-hide; toast centred beside the open drawer;
  fresh visitor has no badges until the first mark; the popping button sits above
  its neighbour (z-index 2 vs auto) on rows and cards. Phone 390px: badges on the
  icon-only switch, toast 11px above the sort bar, at the top inside a details
  sheet with a working Undo. Fit, context, panel, language, List, suggestions,
  layering, animation, About and welcome scripts pass, with the October 26 catalog
  data loaded. Recorded clips reviewed by the user, who approved committing and
  merging to main.
- Limits: not checked on a physical phone; milestone confetti was checked with
  seeded collections, not a real account.

## V3 catalog — October 26 review

Recorded: 2026-10-26 10:31:09 EDT (-0400).

- VisionQuest now includes Paladin / Todd Stashwick, confirmed by Disney's
  publisher article. Adds the character id `paladin`, with the existing initials
  portrait and proper-name fallback in English and Portuguese. All 64 title ids
  are preserved; the documented character count is now 84.
- Spider-Man: Brand New Day IMDb 8.0 → 7.9, from a newer indexed primary
  ratings-page snapshot (363,885 votes). Rechecked October 26; direct access
  returned 403 and an older title-page index still shows 8.0. This is not live
  verification. Evidence and per-entry checked dates are in the catalog audit
  and source mapping; other scores and release dates are unchanged.
- Verification: Node VM checks passed for stable title ids, 84 characters, cast
  references, the new IMDb value, unchanged release/RT values and upcoming
  unrated entries. Browser checks: desktop and 390px mobile VisionQuest cast
  shows four entries including Paladin / Todd Stashwick; mobile Brand New Day
  shows IMDb 7.9 / RT 90 in English and Portuguese; Portuguese Paladin search
  returns VisionQuest with the correct actor. `git diff --check` passed.
- An initially stale cached entry page omitted the language scripts and failed
  to render; loading the current entry page with a fresh query parameter
  resolved that issue without code changes. No physical-device, auth, cloud
  write or production checks were performed. The user approved committing and
  merging to main on 2026-10-26; this record is not a deployment timestamp.

## V3 feature — About and first-visit welcome

Recorded: 2026-10-26 10:02:00 EDT (-0400).

- New `about.jsx`: About MCU Connections, opened from a footer link in the account
  menu (desktop) and account sheet (phones), for guests and signed-in users. The
  footer is the planned home for a future Settings entry. Desktop shows a centred
  dialog (focus kept inside; Escape, × or a click outside closes it; focus returns
  to the account button); phones use the bottom sheet.
- Content (English and Brazilian Portuguese): a short description, four ways to
  explore in a 2 × 2 grid (one column on narrow screens) and credits: TMDB's
  notice for posters and photos, IMDb and Rotten Tomatoes ratings, synopses
  written for the site, and a fan-project disclaimer.
- First-time visitors see the same content once as a welcome with a "Start
  exploring" button. It is decided when the page loads, before anything is saved:
  browsers with saved preferences, language, collection or a sign-in count as
  returning and never see it; the result is kept in `mcu.welcome.v1`. A private
  window counts as a first visit and `?welcome` forces it for testing. Not shown
  when storage is unavailable.
- Phone sheets and the About dialog now focus the sheet/dialog itself on open, so
  no focus ring appears on a control the visitor didn't choose.
- Verification: headless Chromium. Desktop en/pt-BR: footer link, dialog focus,
  Tab/Shift+Tab containment, Escape/scrim close with focus return, no scrolling at
  1440x900. Phones 390 (pt-BR) and 320 (en): About sheet without horizontal
  overflow. Welcome: shown on a first visit, gone after Start exploring and
  reload, forced by `?welcome`, never for a returning visitor, not shown with
  storage blocked. Fit, context, panel, language, List, suggestions, layering,
  animation and camera scripts pass. The user reviewed the screenshots and
  approved committing and merging to main.
- Limits: TMDB's terms also ask for its logo in this section; only the notice
  text is shown for now. The welcome was not checked on a physical phone.

## V3 fix and improvement — Menu layering and filter animations

Recorded: 2026-10-25 21:59:44 EDT (-0400).

- Layering: the desktop toolbar was a sticky layer at z-index 50, below the
  details drawer (60), so the language, order, filters and account menus and the
  search suggestions opened under the drawer. The toolbar now sits at 70 (the
  drawer starts below it). The Spatial zoom control, hidden under the open drawer,
  now moves left of it. On phones the app bar (30) sat under the floating count
  and character pills, covering search suggestions in Spatial; it is now 50
  (sheets stay above).
- Animations: the mobile Grid/List reorder animation now also runs for All /
  Unseen / Seen / Watchlist and the phase, films/series and budget filters, and
  between List and Grid (titles move from their old spot while the old layout
  fades). The desktop List uses the same animation for sort tabs, column headers,
  order, collection and filters; leaving rows fade in a layer inside the list so
  they keep its columns. On phones, filter-sheet changes play when the sheet
  closes. Returning from an empty result animates titles in. Off with reduced
  motion; search typing does not animate.
- Verification: headless Chromium. A layering audit (elementFromPoint over a 5x5
  grid) of every toolbar menu, suggestions, zoom, count, banner controls and
  drawer close at 1440 and 1100px in Spatial and List with details open and a
  character pinned, and on a 390px phone in List and Spatial with the pill: all
  clear after the change (menus under the drawer, hidden zoom and covered phone
  suggestions before). Animation script: animations start and clean up for each
  toggle, filter, sort, List/Grid switch and a scrolled desktop List (leaving
  copies keep 11 columns); none while the phone filter sheet is open, played on
  close, nothing when it closes unchanged. Fit sweeps, context summary, List,
  panel, search, suggestions, synopsis, alignment and language scripts pass.
  Recorded clips of the phone and desktop List animations were reviewed by the
  user, who approved committing and merging to main.
- Limits: below 1280px the drawer still overlays the desktop List by design;
  marking a title seen while a filter hides it removes it without animation.

## V3 feature — Synopses and character highlighting

Recorded: 2026-10-25 21:12:20 EDT (-0400).

- Synopses: a short, spoiler-light summary for each of the 64 titles in English
  and Brazilian Portuguese (`synopses` locale tables, `MCU_I18N.synopsis()`),
  written for this app rather than copied. Unreleased titles state only what has
  been announced; Daredevil: Born Again S3 and Secret Wars say the plot has not
  been announced. Shown under the title in the desktop drawer and above the cast
  in the phone sheet, clamped to three lines with See more / See less.
- Character highlighting: picking a character in the details pins them. Their
  titles are laid out in the current order (the connection rings stay with a
  selected title) and the stepper (‹ ›, or the arrow keys) starts on the title it
  was pinned from, gliding or scrolling to each and opening its details on
  desktop. The current card gets a ring in the character's colour and a slight
  lift; their other titles step back. Clicking a card while pinned makes it
  current without the rings; unpinning with details open returns to them.
- Desktop: banner with photo, actor and title count, Their titles / All titles
  switch, stepper and clear. Phones: picking a character closes the sheet and a
  floating pill above the sort bar shows the character, actor, stepper and clear;
  phones always show only that character's titles.
- Phone sheets gain a close (×) button and swipe-down to close (from the handle,
  or the content when scrolled to the top; short drags spring back).
- AGENTS.md: new catalog titles also need a written synopsis per locale.
- Verification: headless Chromium. Synopsis clamp/toggle and reset on title
  change (en, pt-BR, phone). Desktop: Iron Man → pin Tony Stark gives 12 cards,
  no selection, "1 of 12" on Iron Man; stepping through all 12 keeps the current
  card centred on its layout position (0 px offset; the first build's CSS
  `scale` lift drifted up to ~125 px, fixed before commit); card click and unpin
  behave as above. Phone 390px: × and swipe close (a 50 px drag springs back);
  pin closes the sheet, pill 48 px tall without overflow; stepping in List and
  Spatial (0 px offset). Toolbar fit sweeps (en, pt-BR), context summary, List,
  panel, search, suggestions and language scripts pass. The user reviewed the
  desktop and phone flows and approved committing and merging to main.
- Limits: swipe tested with synthetic touch events, not on a physical phone;
  posters and photos were not loadable in the test browser; the camera script's
  passive-listener warning also occurs on the previous code.

## V3 feature — Search suggestions

Recorded: 2026-10-25 14:41:47 EDT (-0400).

- New `search-suggest.jsx` (`window.SearchInput`), shared by the desktop toolbar
  and the mobile app bar. From two letters it lists matching actors (with their
  characters and title count), characters (actor, title count) and titles (type,
  year) under the search box, with the matched part in bold and photo/poster
  thumbnails. Matching folds accents and covers names in every language. Names
  or words starting with the query rank first; people by title count, titles by
  release. Up to eight rows.
- Picking an actor or character searches for that name; picking a title also
  opens its details (desktop drawer, with the card selected in Spatial; mobile
  sheet). Combobox keyboard pattern (arrows, Enter, Escape); free-text search is
  unchanged. On phones the list spans the search row.
- Verification: headless Chromium. Desktop: no list for one letter; "tom" lists
  Tom Holland, Tom Hiddleston, Tommy Shepherd; arrows + Enter, click, title pick
  (drawer + Spatial selection), Escape, reopen on typing, close on blur, ARIA
  combobox attributes. pt-BR: "iron" and "vinga" results. Mobile 390px: full-row
  list, actor pick filters to 13 rows, title pick opens the sheet. Toolbar fit,
  desktop List, search highlighting, context summary, camera and language
  scripts pass. The user reviewed and approved committing and merging to main.
- Limits: on phones the open list covers the collection row until the box loses
  focus; thumbnails were not loadable in the test browser.

## V3 feature — Desktop List view

Recorded: 2026-10-25 14:22:35 EDT (-0400).

- Desktop gets a List view beside Spatial (switch at the end of the sort row,
  remembered as `desktopView` in `mcu.prefs.v1`, Spatial by default). New
  `desktop-list.jsx`: one row per title with poster, title, type, phase,
  release, in-story years, budget, IMDb, RT, character faces and status
  buttons; group headers follow the sort and rating sorts are ranked. Title,
  Phase, Released, Set in, IMDb and RT headers sort the list (click again to
  reverse) and stay in step with the sort row and Order menu. Columns drop by
  the List's own width (container queries). No desktop Grid: it would echo
  Spatial.
- A row opens the cast drawer, which now slides in and out and opens below the
  toolbar so the view switch, language and account stay usable. From 1280px the
  List makes room for it. Switching to Spatial with a title open selects that
  card; re-entering Spatial frames the camera like a fresh load.
- Search: a match badge under each List title shows the matched character at
  every width; character-name matches now come before actor-name ones (also on
  Spatial cards and mobile); the drawer and mobile details sheet underline
  matched names in the character's colour.
- Verification: headless Chromium, en-US and pt-BR. List: default Spatial,
  switch and reload persistence, mobile/desktop view independence, invalid
  value fallback, header sorting and reversal synced with the sort row, row
  open/highlight, status toggle without opening, character dimming, Spatial
  hand-off selection, filters/search/empty state, Spatial re-entry framing.
  No row overflow or clipped headers at 900–1920px with and without the drawer.
  Drawer slide traced frame by frame. Toolbar fit sweep, context summary,
  camera and language scripts pass (the camera script's wheel-cancels-glide
  step is timing-flaky on old and new code alike). The user reviewed and
  approved committing and merging to main.
- Limits: posters and actor photos were not loadable in the test browser;
  below 1280px the open drawer overlays the List's right-hand columns; no
  physical tablet check.

## V3 workflow — Completion time and order rules

Recorded: 2026-10-25 12:35:17 EDT (-0400).

- AGENTS.md (Backlog workflow) now matches the MCU - V3 Notion page: priority is
  the drag order of the Backlog column in the All tasks board (no priority
  numbers); closing a task records the actual America/New_York date and time and
  the next Completion order (highest existing value plus one, queried first),
  never creation or last-edited time; All tasks and Completed sort by Completed
  on, then Completion order, both descending. The Notion page's stale "Queue
  sorted by Order" instruction was replaced to match.
- Documentation only; no application change. Verified by re-reading both
  documents and querying the All tasks view (latest completion listed first).

## V3 maintenance — Floating desktop context summary

Recorded: 2026-10-25 12:15:11 EDT (-0400).

- The desktop context summary no longer takes a strip under the toolbar. It
  floats at the top-left of Spatial like the mobile pill: a count pill ("64
  titles" / "8 of 64"), one removable chip per active filter and Clear all when
  two or more are on. The desktop header returns to its previous height.
- Removed text the controls already show (sort and order) and the seen count on
  every screen size (seen without watchlist was arbitrary). Phones now read
  "24 of 64 · 2 filters · Clear".
- Removed the Recenter button again and its strings, plus the unused
  `header.seen`.
- Verification: headless Chromium, en-US and pt-BR. Fit sweep at 20 desktop and 4
  phone widths with All and Watchlist active: no overflow, overlaps, clipping,
  horizontal scroll or console errors; header 121px from 1280px, 177px below.
  Desktop: count matches the undimmed cards, chips match the filters, removing
  one resets its control, Clear all appears only with two or more chips and
  resets everything, the floating group covers no card at the default framing.
  Mobile: count matches rows, Clear works from the line, empty state and Spatial
  pill. Camera regression and language scripts pass. The user reviewed
  screenshots and approved committing and merging to main.
- Limits: many filters can wrap the chips to a second row over the top of the
  canvas; no physical-device check.

## V3 maintenance — Context summary on every screen size

Recorded: 2026-10-25 11:47:47 EDT (-0400).

- New context summary for what the view is showing. Desktop: a bar under the
  toolbar with the matching count, sort and seen count, one removable chip per
  active filter (search, collection, type, phase, budget), Clear all and a
  Recenter button (restored). Phones: one line at the top of List and Grid
  (count · seen · N filters, Clear) that scrolls with the list, and a pill at the
  top-left of Spatial clear of the zoom control; the line also shows above the
  empty state.
- The logo subtitles are gone on desktop and mobile, which also resolves the
  320px mobile subtitle overflow. The count is now the titles matching every
  filter, including the collection filter, on every surface (Spatial previously
  also counted cards the collection filter only dims). Below 360px the language
  globe hides so the app name fits.
- Locales: added `context.*`, restored `canvas.recenter*`; removed the unused
  `header.countOfTitles` and `sort.by.*` keys.
- Verification: headless Chromium, en-US and pt-BR. Fit sweep at 20 desktop and 4
  phone widths with All and Watchlist active: no overflow, overlaps, clipping,
  horizontal scroll or console errors. Desktop: chips match the filters, removing
  one resets its control, Clear all resets everything, Recenter restores the
  start camera after a pan, count equals the undimmed cards. Mobile: count equals
  list rows, Clear resets search and collection, empty state keeps the line, the
  Spatial pill does not overlap the zoom control and its Clear does not select a
  card. Camera regression and language scripts pass (the camera script now
  measures the card actually selected in its A→B step). The user reviewed
  screenshots and approved committing, pushing and merging to main.
- Limits: the desktop bar adds about 40px; the compact collection switch at 320px
  in Portuguese remains tight (pre-existing); no physical-device check.

## V3 maintenance — Even Spatial card layout; backlog priority rule

Recorded: 2026-10-25 09:44:26 EDT (-0400).

- Spatial cards sit on an even grid. Each card used to get a pseudo-random
  offset (±18–30px) for an "organic" look, which broke row alignment and made
  gaps uneven: Release/Chrono neighbours ranged from 8px overlapping to 57px
  apart, grid sorts from 15 to 110px. Gaps are now constant (25px in
  Release/Chrono, 60px in Phase/A–Z/IMDb/RT) and rows share a top edge.
- Card footers reserve room for a two-line title plus the year and story rows
  (92px), so every poster is the same height (176px) and the status buttons and
  rating badges line up; a one-line title previously left a taller poster
  (177–209px). Cards showing a search match badge shrink their posters equally.
- AGENTS.md: backlog priority is the order of the Backlog column in the Notion
  All tasks board (Notion keeps a separate manual order per view, so the Queue
  table's order is not the priority).
- Verification: headless Chromium at 1440px in all six sorts: no overlapping
  cards; neighbour gaps 25–26px (Release/Chrono) and 60px (grid sorts). Footer
  92px and poster 176px on all 64 cards in en-US, pt-BR and mobile Spatial; no
  card overflow while searching. Camera regression script (desktop
  select/close/glide/wheel/sort, mobile enter/select/restore/re-enter) unchanged;
  its mobile half was updated for the view menu. The user reviewed screenshots
  and approved committing and pushing to `version/3.0`.
- Limits: posters were blocked in the test browser, so poster cropping at the
  new height was not checked there; the canvas looks less scattered by design.

## V3 maintenance — Desktop navigation grouped like mobile

Recorded: 2026-10-25 00:57:40 EDT (-0400).

- The desktop toolbar now follows the mobile header's grouping. Top row: brand,
  then search, Order, Filters and All / Films / Series, then the language menu
  and account at the right. Second row: the six sort modes (sharing the width)
  and Unseen / Seen / Watchlist. Below 1280px the search group wraps onto its
  own full-width row between them (three rows).
- Step-downs sized for Portuguese: short sort labels at 1300px and below; at
  1150px and below the collection switch labels only All and the active option
  and "Order:" is hidden; below 1000px the switch is icon-only apart from All and
  Filters loses its text. The former single-row layout at 1920px+ is replaced.
- Removed the Recenter button (and its unused `canvas.recenter*` strings).
  Spatial still frames itself when the layout, filters or selection change and
  when details close.
- Verification: headless Chromium, pt-BR and en-US, with All and Watchlist
  active: no offscreen controls, row overflow, overlaps, clipped buttons,
  horizontal scroll or console errors at 20 desktop widths (900–2560, including
  1279/1280/1300/1301) and 4 phone widths (320–430). The 1280px breakpoint was
  measured with a long 176px account name in Portuguese (search ≈ 274px).
  Filters, Order and language popovers open inside the viewport; Order,
  language, sort, type and search work. Header height: 121–129px from 1280px,
  177px below. The user reviewed and approved committing and merging to main.
- Limits: no manual way to re-frame Spatial after panning other than changing a
  sort or filter; no physical-device or signed-in check.

## V3 maintenance — English and Brazilian Portuguese

Recorded: 2026-10-25 00:38:53 EDT (-0400).

- Added a build-free language system: one catalog per language in `locales/`
  (`en.js` is the complete base, 160 keys; `pt-BR.js` translates all of them)
  and `i18n.js`, which picks the language (saved choice `mcu.lang.v1`, then the
  browser/phone language, then English), falls back to English per key, handles
  plurals, budget formatting and collation, and re-renders on change.
- All interface text now goes through the catalogs. Portuguese shows official
  Brazilian release titles for all 64 entries (with search aliases), Brazilian
  character names where they differ, and translated story labels and notes.
  Search matches titles and characters in every language; A–Z sorts by the
  shown name.
- Header language menu (EN / PT) on the desktop toolbar and the mobile app bar.
  The mobile subtitle now truncates instead of running under the header
  buttons; the desktop toolbar steps labels down sooner so both languages fit.
- AGENTS.md requires new UI text to be added to every locale; README documents
  adding a language; docs/CATALOG-AUDIT.md lists the Brazilian title sources.
- Verification: headless Chromium with pt-BR and en-US browser locales: automatic
  detection, menu switching and persistence; no leftover English or missing keys
  across list, grid, spatial, filters, details, account and menus; cross-language
  search; fit at 16 desktop widths (900–2560) and 4 phone widths (320–430) in
  both languages with All and Watchlist active. No console errors. The user
  reviewed and approved committing and merging to main.
- Limits: Portuguese copy written by Claude; Supabase server error text stays in
  its original language; no physical-device or OAuth check.

## V3 maintenance — Always-visible Unseen / Seen / Watchlist switch

Recorded: 2026-10-24 23:48:23 EDT (-0400).

- All / Unseen / Seen / Watchlist moved out of Filters into an always-visible
  switch with icons (dashed ring = Unseen, check = Seen, bookmark = Watchlist).
  Desktop: second toolbar row beside All / Films / Series, stepping down to
  All + active label (and icon-only Recenter) below 1250px and on the joined
  1920–2399px row, icon-only below 1000px.
- Mobile header reorganised: search · order menu (no "Order:" text) · icon-only
  Filters on row two; collection switch · List/Grid/Spatial menu on row three.
  The switch labels All and the active option (all four from 400px).
- Collection no longer appears in the Filters popover/sheet, badge or Clear
  actions. Account modal "Show …" links gained the icons.
- Verification: headless Chromium with All and Watchlist active at desktop 900,
  1000, 1100, 1250, 1251, 1440, 1600, 1919, 1920, 2099, 2100 and 2560 and mobile
  320, 360, 390 and 430: no off-screen controls, row overflow or overlaps.
  Mobile list filtered 64 → 52 / 12 / 4; desktop dimmed 52 cards for Seen; view
  menu stayed on screen and switched to Grid. No console errors. The user
  approved committing and merging to main.
- Limits: the existing 320px title/subtitle overflow (e.g. with RT selected)
  is unchanged; no physical-phone, OAuth or cloud-write check by Claude.

## V3 maintenance — Remove mobile List rating bars

Recorded: 2026-10-24 23:15 EDT (-0400).

- Removed the score-length progress bars from mobile List when sorting by IMDb
  or Rotten Tomatoes. Numeric rating badges and rank numbers remain. Removed
  the unused bar styles and score calculation.
- User approved committing, pushing and merging all current V3 work into main,
  including the earlier in-story timeframe / Chrono update in
  [cbd8b3f](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/cbd8b3f).
  Original commit attribution is preserved.
- Verified locally in Chrome at 320px and 390px with IMDb and RT selected:
  all 64 List rows rendered, numeric badges and ranks remained, and rating bars
  were absent. List rows fit both widths; no browser errors were observed.
  `git diff --check` passed.
- Limits: existing header overflow with RT selected at 320px (340px content)
  remains separate from this List-only change. No physical-device, OAuth or
  cloud-write checks were repeated. These checks describe the local change,
  not a verified production deployment.

## V3 maintenance — In-story timeframes and a story-ordered Chrono view

Recorded: 2026-10-24 23:10:58 EDT (-0400).

- Every released title now has an in-story timeframe (`story`, plus
  `storyNote` for alternate realities) in `data.js`: a year, a range, `c.` for
  approximate years, or "Outside time" / "Multiverse". Primary source: Marvel's
  2023 official timeline book via Wikipedia's MCU timeline article; the book wins
  disputes (e.g. Iron Man 2008). Unreleased titles have none yet. Sources and
  judgment calls are in `docs/CATALOG-AUDIT.md`.
- A shared hourglass label shows it on desktop spatial cards, mobile grid cards,
  list rows and the mobile focus pop-up; the drawer and detail sheet read
  "Set in 1943–1945" plus any reality note. Release years stay visible.
- Chronological order now follows those timeframes (`chronOrder` renumbered
  1–64; about 17 backwards jumps removed). Within a year it follows the book's
  seasons; undated Loki/What If…? seasons keep their neighbours; unreleased
  titles sit at the end. The mobile Chrono list groups under story-timeframe
  headers and rows show their release year.
- Verification: headless Chromium. Labels on all 60 released titles on desktop
  1440×900 and mobile 390×844/320×640, none on the 4 unreleased; no clipped card
  text or horizontal overflow. 35 Chrono headers, none backwards, in both
  directions; Release headers unchanged; desktop Chrono opens with Eyes of
  Wakanda, First Avenger, Fantastic Four, Captain Marvel, Iron Man. No console
  errors. The user reviewed and approved it.
- Limits: in-universe years are partly disputed and judged from the cited
  sources; posters were blocked in the test renders; no physical-phone check by
  Claude.

## V3 maintenance — Main merge and production verification

Recorded: 2026-10-24 22:19:17 EDT (-0400).

- Final mobile layout and release documentation:
  [e36e4fd](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/e36e4fd5fa1fc8316649ad105da0203d3ff10a71).
  Approved V3 maintenance merged and pushed to main in
  [8731121](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/8731121cb4f9ab85e228315e44236532fda326d3).
  This preserved all original maintenance commits and coauthor credits.
- Closed both Notion tasks (List information layout and List/Grid navigation)
  with the 2026-10-24 completion date, implementation commit and merge link.
  Main and version/3.0 were synchronized; local worktrees were clean.
- Production smoke check at mcu-connections.vercel.app: at 390×844, List / Grid /
  Spatial appeared in order, all 64 rows loaded, ratings appeared inline under
  metadata and no horizontal overflow occurred. VisionQuest search returned one
  row with IMDb 8.0 / RT 90%; clearing restored the list. At 1440×900, desktop
  navigation loaded with Order and no toolbar overflow. No console errors.
- This proves the updated UI was observed on production; it does not establish
  the exact deployment time or repeat live OAuth, cloud-write, physical-device,
  Safari or screen-reader acceptance tests. No account data was modified.

## V3 maintenance — Mobile List layout and approved main release

Recorded: 2026-10-24 22:16:01 EDT (-0400).

- Move IMDb and Rotten Tomatoes together beneath List metadata, retaining
  RT-first ordering on RT sorts, rank numbers/bars, search matches, the unrated
  fallback and independent tracking/detail buttons.
- Order the mobile view switch List / Grid / Spatial with stable view ids;
  existing defaults and saved preferences continue to work.
- User approved these two tasks and merging all current V3 maintenance into
  main. The release includes the catalog refresh, reverse sorts, responsive
  navigation, mobile animations/default List, saved preferences, Safari Order
  fix and spatial camera/framing work recorded below. Preserve their original
  commits and tool attribution.
- Refresh README, spec/task/kickoff handoffs, catalog release status and the
  verification record. Notion is the live task database; code-task closure
  records approval, completion date and implementation commit after the push.
- Verification for this mobile change: Chrome at 320, 390, 430, 768 and 899px
  with Release/IMDb/RT sorts; ratings were below metadata and paired inline,
  with no row overflow or nested buttons. Checked unrated copy, details,
  seen/watchlist actions without opening details, Grid/Spatial/List switching
  and List persistence after reload. No console errors; whitespace check passed.
- Limits: physical phone/Safari keyboard, live sign-in and cloud sync were not
  repeated. Earlier maintenance checks below are preserved as historical
  evidence, not claimed as newly rerun. Email/password Phase 6 stays deferred.

## V3 maintenance — Spatial keeps your place and opens bolder

Recorded: 2026-10-24 22:07:27 EDT (-0400).

- Closing title details no longer drops the camera at the Phase 1 end. The
  focus ring is laid out near the canvas origin and the camera stayed there
  after the cards returned. The camera position is now remembered on selection
  and restored on close with a 600ms glide (cancelled by any pointer or wheel
  input). If the visitor hopped to another card through the ring, that card's
  layout position is centred at the original zoom. A layout change or Recenter
  in between clears the memory.
- Release/Chrono open at about 7.5 titles across on desktop and 2.5 on touch
  (capped at 100%), centred vertically on the titles in view instead of the
  top-left corner, keeping the leading title visible in reverse order.
  Grid-style sorts are unchanged.
- Entering Spatial on mobile from List/Grid now frames the canvas; it previously
  opened unframed at 100% on the top-left corner.
- Verification: headless Chromium. Desktop 1440×900: from a Phase 6 card,
  open/close restored the exact camera position (two runs); A→B through the
  ring centred B with 0px offset at the original zoom; sorting while open did not
  jump on close. Mobile 390×844: deselect restored the framed view; List → detail
  sheet → Spatial → deselect framed at 80%. Opening zoom for Release: 1280 65→87%,
  1440 74→98%, 1920 98→100%, phone 50→80%. No new console errors. The user
  reviewed and approved it.
- Limits: no physical phone/trackpad check by Claude; posters were blocked in
  the test renders. A pre-existing passive-listener warning on desktop wheel
  zoom remains.

## V3 maintenance — Fix the Order menu in Safari (awaiting phone check)

Recorded: 2026-10-24 21:41:19 EDT (-0400).

- Choosing an option in the Order menu did nothing on iPhone. Safari (iOS and
  macOS) does not focus a tapped button, so tapping an option blurred the
  focused one with no new focus target; the menu treated that as focus leaving
  and closed, unmounting the option before its click fired. The menu now only
  closes on focus loss when focus moves to an element outside it. Outside taps
  (pointerdown listener) and Escape still close it. Shared by desktop and mobile.
- Verification: headless Chromium with a script reproducing Safari's tap focus
  behavior. Before the fix both options failed on mobile 390×844 and desktop
  1440×900; after it both work in both directions, with and without the
  emulation. Outside tap, Escape with focus return, Enter to open, Tab out to
  close and keyboard selection pass. No console errors.
- Limits: WebKit was not available to Claude; pushed to the V3 preview so the
  user can confirm on a real iPhone.

## V3 maintenance — Agent workflow uses the Notion task database

Recorded: 2026-10-24 21:41:19 EDT (-0400).

- AGENTS.md now points Codex and Claude to the Notion V3 Tasks database instead
  of the archived checklist: take the next task from the Queue view, claim it
  with Assigned to + Status In progress and re-read the record, set Awaiting
  review when ready, and complete code tasks only after approval and a push,
  filling Completed on and Latest commit. Phase 6 stays Deferred.
- Verification: documentation-only; diff reviewed against the database's own
  workflow notes. No application files changed.

## V3 maintenance — Remember view, sort mode and order per device

Recorded: 2026-10-24 21:34:34 EDT (-0400).

- Each device now remembers the mobile view (List/Grid/Spatial), the sort mode
  and the order direction, on desktop and mobile, in `localStorage` key
  `mcu.prefs.v1` (`{ version: 1, viewMode, sort, sortDir }`), per V3-SPEC D6.
- Nothing is written until the visitor changes one of these, so first visits keep
  following the defaults (List, Release, oldest first). Preferences are not tied
  to the account and are not cleared on sign-out.
- Filters, search and the spatial camera are deliberately not saved, so nobody
  returns to a silently filtered catalog. D6 and README note this.
- Missing, malformed, wrong-version or unknown values fall back to defaults; an
  invalid direction falls back to that mode's default; blocked storage keeps
  choices for the visit only.
- Verification: headless Chromium. Mobile 390×844: Grid + IMDb lowest-first and
  Spatial + Chrono latest-first survived reloads; returning to List/Release
  persisted too; a Series filter (24 titles) reset to all 64 after reload with
  nothing stored. Desktop 1440×900: Phase 6→1 survived reload. Malformed JSON,
  wrong version, unknown values, an invalid direction and throwing storage all
  loaded without console errors. The user reviewed locally and approved it.
- Limits: browser emulation only; no physical-phone or private-browsing check by
  Claude.

## V3 maintenance — Mobile opens in List view

Recorded: 2026-10-24 21:20:39 EDT (-0400).

- Mobile (and touch layouts under 900px) now start in List instead of Grid.
  Grid and Spatial remain one tap away. The choice is not yet remembered between
  visits. Desktop is spatial-only and unaffected.
- Verification: headless Chromium at 390×844, 320×640 and 899×1100 opened with
  List selected and all 64 rows; List→Grid→Spatial→List switching worked;
  1440×900 still rendered the desktop spatial canvas. No console errors. The
  user approved the change.
- Limits: browser emulation only; no physical-phone check by Claude.

## V3 maintenance — Animated grid/list reordering

Recorded: 2026-10-24 19:49:39 EDT (-0400).

- Mobile Grid and List now animate when the sort mode or order changes, instead
  of swapping content instantly. Titles still on screen glide to their new slot;
  titles arriving from off-screen slide in from the direction they came from;
  titles leaving the viewport slide toward their new position and fade, using
  temporary copies in a clipped, inert, aria-hidden layer that is removed when
  done. Travel is capped to part of the viewport.
- Uses the Web Animations API with the spatial view's easing (520ms). Titles are
  tracked by id, since the list rebuilds its phase/year groups on reorder. A new
  sort mid-animation continues from the cards' current positions. Search,
  filters and status toggles do not animate. Skipped for prefers-reduced-motion.
- Verification: headless Chromium with touch emulation at 390×844 and 320×640,
  using npm copies of the pinned React/Babel/Supabase builds because the CDN was
  unreachable from the test environment. Checked Release→IMDb, order reversal,
  sorting while scrolled, a rapid IMDb→RT interrupt, and List Phase→A–Z and
  reversal; inspected mid-animation frames. No console errors, no animations or
  copies left behind, no horizontal overflow; reduced motion runs none. The
  user reviewed the result locally and approved it.
- Limits: the automated run blocked poster images; a physical-phone check was
  not performed by Claude. Desktop Spatial behavior is unchanged.

## V3 maintenance — Shared Codex/Claude workflow

Recorded: 2026-10-24 19:35:53 EDT (-0400).

- Codex and Claude now both work directly in the `version/3.0` worktree, one at
  a time. AGENTS.md gains a shared-working-tree section: check `git status`
  first and ask before touching another agent's uncommitted work; fast-forward
  only; claim Notion tasks as "In progress — Codex/Claude"; no destructive git
  commands or worktree pruning without approval; read-only cross-reviews; local
  preview on port 8123 (8126 also allowed for Google sign-in).
- Add a Claude co-author trailer rule naming the model actually used, matching
  the earlier Claude credits in history. Codex attribution is unchanged.
- Add CLAUDE.md, which only imports AGENTS.md so both agents share one rule set.
  README credits and project-structure table updated accordingly.
- Claude's push access to this repository was set up through the Claude GitHub
  App; pushes remain limited to `version/3.0` and still require user approval.
- Verification: documentation-only change; reviewed the diff and confirmed no
  application files changed. A dry-run push to `version/3.0` succeeded before
  this commit.
- Limits: no app behavior changed, so no browser checks were run. A main merge
  remains separately gated.

## V3 maintenance — Approved responsive navigation and mobile order placement

Recorded: 2026-10-24 17:20:14 EDT (-0400).

- Finalize the user-approved desktop layout: one row from 1920px, sorting above
  a full-width utilities row below that. Keep Order and Recenter labeled;
  show Sign in or the active session's name beside the desktop account icon.
  Long names truncate visually; profile values are never stored in the source.
- Move mobile Order beside search on header row two. Put Grid/List/Spatial and
  Filters together below it. Render search text at 13px using a scaled 16px
  input, retaining the existing iOS focus-zoom safeguard.
- Remove the visible Sort by caption while preserving an accessible navigation
  name. Increase bottom sort-tab height from 56px to 68px plus safe-area padding.
- Record the review-first Git workflow: keep future iterations local until the
  user approves committing/pushing. This change and V3 task completion were
  explicitly approved; a main merge remains separately gated.
- Verification: desktop fit and menus checked at 900–2560px during this review;
  the final row transition passed at 1919/1920px. Mobile fit passed at 320, 375,
  390, 430, 768 and 899px, with Order beside search, no horizontal overflow,
  13px rendered search text, no caption and 68px tabs. Selected both directions
  for all six mobile modes, searched/cleared VisionQuest, opened/closed Filters,
  switched Grid/List/Spatial and checked Escape focus return. No console errors.
- Limits: phone checks used Chrome viewport emulation, not a fresh physical iOS
  run; native keyboard/autozoom and live Google sign-in/cloud sync were not
  re-tested. Earlier entries below describe superseded layouts and review states.

## V3 maintenance — Desktop navigation spacing (awaiting review)

Recorded: 2026-10-24 16:45:26 EDT (-0400).

- Use two desktop rows at every desktop width: brand, search, Recenter and
  account in the first; sort mode/order, title type and Filters in the second.
  Give search the remaining first-row width with a 280px minimum container.
- Keep Recenter's text label visible and replace its ambiguous glyph with a
  crosshair. Preserve a DOM/tab order matching the visible row order.
- Replace the order selector's baseline-dependent text caret with a centered
  inline SVG chevron, shared by desktop and mobile. No new dependencies.
- Verification: both navigation rows fit without overflow at 900, 1000, 1100,
  1101, 1200, 1440, 1560 and 1920px; the search input had over 460px at 900px.
  Checked a one-title search and clearing it, Zoom in → Recenter restoring the
  previous canvas transform, order selection and matching Filters choices.
  Checked the mobile order popup at 390×844 and measured its chevron at the
  button's vertical center. The browser console contained no errors.
- Limits: mobile was browser-emulated; auth/cloud behavior was not re-tested.
  The V3 preview remains awaiting user review; main is not part of this change.

## V3 maintenance — Separate order menu (awaiting review)

Recorded: 2026-10-24 16:33:29 EDT (-0400).

- Replace the reversal arrows with the user-selected separate order menu:
  beside desktop sorting and above the mobile sort navigation. Compact labels
  show the current direction; the popover offers both full contextual labels.
- Keep mode selection in the main navigation. Move mobile A–Z out of Filters
  into the six-tab navigation; Filters contains only the current mode's two
  order choices, alongside its existing collection/phase/type/budget controls.
- Add full order choices to desktop Filters. Preserve existing sorting/layout
  functions, defaults, collection filtering and permanent title ids.
- Support pointer dismissal, Escape, focus return after selection and keyboard
  activation. Widen the desktop search-wrap breakpoint to accommodate the label.
- Verification: selected both directions for all six modes on desktop and mobile
  (24 menu selections); checked Filters wording/selection, mobile Grid/List Z–A,
  order-menu access in Spatial, keyboard Space/Escape/focus return, outside-click
  dismissal, no nested buttons and no browser console errors. Toolbar fit passed
  at 900/1000/1200/1440px; mobile navigation fit at 320px with 53px-wide tabs.
- Limits: phone layouts were browser-emulated, including 390×844; a new physical
  phone check and final user approval remain pending. No new auth/cloud checks
  were run. This change does not authorize merging into main.

## V3 maintenance — Reverse sort order (initial implementation)

Recorded: 2026-10-24 15:55:24 EDT (-0400).

- Add a desktop reverse-order arrow and mobile Order button; expose A–Z/Z–A
  alongside the other explicit direction choices in mobile Filters.
- Make release, chronology, phase, title, IMDb and RT ordering consistent across
  Grid, List and Spatial. Reverse phase groups and their within-phase release
  order; keep unrated titles last for either rating direction.
- Keep the leading timeline title visible when its phase band starts below the
  initial viewport. Reselecting the active mode preserves its current direction;
  changing modes retains the existing natural default for that new mode.
- Preserve collection dimming without reflow/recentering on status changes.
- Record the agreed Notion priority, approval and completion-date workflow.
- Verification: all 12 sort/direction combinations checked against the actual
  sort/layout functions; all 48 rendered combinations checked across desktop
  Spatial and mobile Grid/List/Spatial. Checked 900/1000/1200/1440px toolbar fit,
  mobile alphabetical direction chips, keyboard reversal, active-mode reselect,
  no nested buttons and the Unseen status-click viewport invariant. Local guest
  test marks were removed; the final browser console had no errors.
- Limits: mobile checks used a 390×844 browser viewport, not a physical phone.
  No fresh Google sign-in or cloud-sync regression was run; auth/schema/config,
  catalog ids, runtime dependencies and script loading are unchanged. Main merge
  and task completion still await user approval.

## Current documentation and privacy update — not yet on main

Recorded: 2026-10-24 15:11:55 EDT (-0400).

- Backfill this chronological commit overview and link it from the README.
- Credit Claude and ChatGPT/Codex, supporting tools, services and data sources.
- Add repository instructions to maintain this log and use Codex co-author credit.
- Correct README wording left over from before the initial V3 production merge.
- Review tracked files and reachable Git history for credentials and personal data;
  remove machine-specific home paths from current plans, expand ignore rules and
  configure the local repository to use the owner's GitHub noreply email for
  future commits. Old commit metadata is unchanged.
- Record findings and limits in [the privacy review](docs/PRIVACY-REVIEW.md).

## V3 maintenance — awaiting a separate merge approval

Catalog updates and this documentation update continue on `version/3.0`.
The weekly checker runs Mondays at 9am Eastern and prepares sourced patches for
review; it does not apply or publish them. It was configured outside Git, so it
has no standalone commit or inferred commit/deployment time.

| Date/time (EDT, UTC−04:00) | Commit | Overview |
|---|---|---|
| 2026-10-24 11:37:19 | [`902377c`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/902377c03f422e702964687684b97e6e1265052c) | Refresh released-title IMDb/RT ratings and Phase 6 release/cast metadata; preserve title ids, clarify rating scopes and handle month-only release windows. |
| 2026-10-24 11:57:53 | [`807cbf3`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/807cbf3d04f3db85df49855afe0ffcd4df03aafc) | Classify catalog work as V3 maintenance, consolidate its plan into V3 tasks and retire the temporary major-version branch. |

## History included in the initial V3 release

The user approved the V3 merge after the Phase 5 checkpoint (`1f79b74`).
Its commit time below is not a claim about the exact merge/deployment time.

| Date/time (EDT, UTC−04:00) | Commit | Overview |
|---|---|---|
| 2026-08-08 00:13:47 | [`663ad24`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/663ad24e2911aa9b908fb256eee56d663467fd59) | Create the repository and initial README. |
| 2026-08-08 00:43:22 | [`3f88b18`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/3f88b1816c849cfb751fb894fdfe2e5cf55a60a5) | Add the browser app shell, views and desktop/mobile styles. |
| 2026-08-08 00:44:08 | [`556a16e`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/556a16e2ebe1cee58fa9805fc019643c2ed513a4) | Add poster rendering and a standalone connection layer. |
| 2026-08-08 00:44:34 | [`4d87f66`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/4d87f661f115c90cedc3bc70ca4ff64d3e418aa6) | Add the standalone connection-layer source. |
| 2026-08-08 00:45:31 | [`bf57573`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/bf575733d8a27124390b310a0b9f31aba724c3e7) | Add touch navigation with Grid, List and Spatial views. |
| 2026-08-08 00:46:38 | [`870a832`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/870a832d9587322dead80214092b32a7f1640d1d) | Add desktop and mobile layout and visual styles. |
| 2026-08-08 07:28:51 | [`4a45847`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/4a45847201d8d81bc03c7c168ff133b927a943b3) | Add mobile styling and the TMDB media mapping. |
| 2026-08-08 07:31:37 | [`572af14`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/572af14397fb15e98d27675a17bef00a4546ba35) | Add TMDB poster and actor-portrait paths. |
| 2026-08-08 07:34:16 | [`ba5abc1`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/ba5abc1bef17532fb3846280588163bf02f78eb2) | Add the 64-title MCU catalog, character variants and cast connections. |
| 2026-08-08 07:37:49 | [`c7bde87`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/c7bde87db229e29f0b6d2b2b3619c4c0c18fbd5e) | Add canvas pan/zoom, connection threading, toolbar, search/filter controls and cast drawer. |
| 2026-08-08 07:43:08 | [`1d706bb`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/1d706bb3c1669b118e4c491be7ad90d1d65c5f13) | Restore missing connection-grouping comments. |
| 2026-08-08 07:50:55 | [`baac6ae`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/baac6ae36657a921d5fea92c29117e1cd4a02501) | Document features, data model, local startup and known limitations. |
| 2026-08-08 08:00:06 | [`5e9c236`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/5e9c236e77c9423b9b077ff2d1614efd0286c2b9) | Use index.html as the static Vercel entry point. |
| 2026-08-08 10:44:10 | [`713c67e`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/713c67ed160942584fb573fa6b56b60e83a95c27) | Search character/actor names, highlight matching cast and show full actor names. |
| 2026-08-08 10:47:23 | [`044fc4e`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/044fc4e439335b8d1c7c259c55050c3541edd5ed) | Merge pull request #1 containing the character/actor search improvements; integration checkpoint, not another implementation. |
| 2026-08-08 11:37:34 | [`f567dbf`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/f567dbfd7480009e04afa89e78e51297ded38ebf) | Prevent mobile search/input focus from zooming the page. |
| 2026-08-08 12:23:56 | [`47b947d`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/47b947dddfb0b736e920a73ad8f839f08514648f) | Add the V3 planning/setup checkpoint. |
| 2026-08-08 17:38:36 | [`1bf565a`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/1bf565aee62daccea21de973097ae5d729a73a47) | Implement local guest seen/watchlist tracking, status controls and collection filters; add the proposed database schema. |
| 2026-08-08 18:01:25 | [`4130f8c`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/4130f8c071c475a9efb5993d1d365f069034dac0) | Add the Supabase browser client, Google OAuth state and desktop/mobile account surfaces. |
| 2026-08-09 13:06:55 | [`cd43999`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/cd439997b6439bbc57e09ba0a6018690bca5be80) | Fix mobile list-row status-control placement and frame collection matches when recentering; keep status clicks from moving the viewport. |
| 2026-08-09 13:15:11 | [`b4609f8`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/b4609f84d686f7372de5c9cdbe2860c4c420e89e) | Fit the full matching set when recentering, with a minimum zoom and selected-card protection. |
| 2026-10-24 00:30:45 | [`5f34d7d`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/5f34d7d4121ecf61efa997bbde930078bc87f6bc) | Record Phase 1 manual verification and remaining checks. |
| 2026-10-24 10:08:37 | [`5d238d1`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/5d238d1579ed77fa286d168b9c6c0d0c54df8b2b) | Complete the Google-auth setup checkpoint; document deferred, separately approved email/password accounts. |
| 2026-10-24 10:23:00 | [`b36910e`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/b36910e494fef793406bb16ede82743dc6a22944) | Add cloud collection loading, guest merging, account-scoped per-title queues, rollback/retry and stale-response protection. |
| 2026-10-24 10:59:41 | [`a2364d7`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/a2364d797e56088350bc0a8d8b66f568aff84301) | Harden offline recovery, bounded requests and OAuth cancellation; improve modal focus, keyboard handling and mobile accessibility. |
| 2026-10-24 11:03:31 | [`503963a`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/503963afe465e9c90c9f9d873594522f2a4acde2) | Record the user’s successful post-hardening phone sheet, tap and scroll checks. |
| 2026-10-24 11:12:28 | [`1f79b74`](https://github.com/AndreFelipeRibeiro/MCU-Connections/commit/1f79b7430efc8d0553c77a824f19407ec743b2b1) | Complete Phase 5 setup/release documentation and verification evidence. This is the V3 commit subsequently approved and merged to main. |

## Verification and source notes

- [V3 manual verification](docs/V3-VERIFICATION.md): actual checks, user phone
  confirmations and untested areas; a successful commit alone is not verification.
- [Catalog audit](docs/CATALOG-AUDIT.md) and [source mapping](docs/CATALOG-SOURCES.json):
  score definitions, changed values, source URLs, dates and research limits.
- [V3 tasks](V3-TASKS.md): completion status and remaining approval gates.
- Email/password accounts remain deferred to Phase 6 and require explicit approval.
- Historical messages and timestamps are retained as recorded, including earlier
  naming decisions; the current workflow is V3 maintenance.

Future commits should add a dated overview, meaningful verification and any
material limitation here. Do not copy personal profile data, emails, tokens or
private local paths into this file.
