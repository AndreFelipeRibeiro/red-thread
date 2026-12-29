# Design system changelog

Every release of the Figma **Design System**
([P92ZRC9X0R6WoCmoB8MG8P](https://www.figma.com/design/P92ZRC9X0R6WoCmoB8MG8P))
and **App Screens**
([FBDC4AxFAi5gyABtpdJM8Z](https://www.figma.com/design/FBDC4AxFAi5gyABtpdJM8Z)),
newest first. A release is one publish of the Design System, together with
the App Screens update that follows it. Each file has a **Changelog** page
with its own rows; App Screens rows from before
2026-12-08 that changed no library part may be only there. How a release is named, logged and versioned is in
[WORKFLOW.md](WORKFLOW.md), "Design system releases".

Each entry gives:

- **Release:** the name Andre gives the publish and the named version he saves
  right after it, `DS · YYYY-MM-DD · <short name>`.
- **What changed:** the components, variables and App Screens frames
  touched.
- **Ticket:** its Notion ticket, and the batch when code shipped with it.

**Before 2026-11-25** nobody saved named versions or wrote publish notes.
Those entries are rebuilt from CHANGELOG.md, the git history of
`docs/figma-library.md`, `docs/design-tokens.md` and `tools/figma/`, and the
Notion tickets. To see one of those states in Figma, open the file's version
history (File → Show version history) at the entry's date.

## DS · 2026-12-29 · Explainers page

Published by Andre on 2026-12-29. Every new and changed part reads Current.

- **Explainer feature** (`1272:1862`; Size: Large, Half, Lead, Phone × State:
  Rest, Hover, on desktop only) is new, in its own section on Guides & Up next:
  an Explainer on the page that lists them all, `/explainers`, with a wide
  picture, the read time and day, the name and a longer line.
- **Explainer cover** (`1152:1760`) gets two pictures, `multiverse-cover` and
  `magic-cover`. The three it had don't change.
- **Type:** `fs-feature` (56, phones 44) and `fs-feature-half` (44, phones 34),
  with the text styles `text-feature` and `text-feature-half`, each with a row
  on **Typography** (`253:647`).
- **App Screens:** updated the same day. New: Explainers page · First watch
  (Desktop `901:42092`, `901:42246`; Phone `902:69561`, `902:69683`). Guides
  with Explainers: How magic works first, longer lines, new covers and "See
  all"; its phone tiles take the current Explainer tile. Phone: the small Every
  Loki and Multiverse cards under More explainers take the same covers.
- **Ticket:** Notion "Explainers: a landing page of their own".

## DS · 2026-12-28 · Time bar

Published by Andre on 2026-12-28; all 223 components read Current.

- **Time bar** (`404:1028`) and **Time bar · Phone** (`612:1198`): one dot per
  title for the 99 titles (they drew 65), with the lanes, the eras and their
  ticks where the live site has them. Pinned draws only the character's titles,
  evenly spaced from end to end (Loki's 12), as the site does.
- **App Screens** (Desktop and Phone, Light and Dark): every bar updated, and
  the phone's window at its live size and place. Character lens · Thor and
  Watchlist lens, the Multiverse draw only the filtered titles; Watchlist lens,
  Release date has no time bar, and its zoom control is at the bottom left.
- **Archived** from Phone, as they aren't on the site: Connections in Story
  order (`305:9041`, `305:9214`), and the lens (`382:12822`, `382:13078`,
  `383:13285`, `383:13720`), which never shipped (Andre, 2026-12-07: "Keep the
  ring").
- **Ticket:** "Figma: bring App Screens up to 99 titles (what Batch 10 left
  behind)". No code.

## DS · 2026-12-28 · 99 titles

Published by Andre on 2026-12-28; all 223 components read Current.

- **Cards & posters:** Poster has 27 new titles, 99 in all (Netflix's series,
  Agents of S.H.I.E.L.D., Agent Carter and the One-Shots). Outside poster has
  Early Marvel TV (12) and Frost Fight, 78 works; the eight shows that joined
  the MCU are marked retired, to delete once no file uses them.
- **Filters panel and Filter sheet:** a Shorts option in the type switch, as
  the site has had since Batch 10.
- **Studio line row:** Show about (off by default) adds the line that says what
  the studio's world is about; the desktop row grows with it, and phones show
  "+N" after the posters.
- **Skyline legend, Explainer card, Chapter opening:** the examples use today's
  counts.
- **App Screens, before the publish:** 478 text layers on Desktop and Phone
  moved to the live site's numbers (connected titles, card badges, places in
  Story order, cast counts, realities, seen totals).
- **App Screens, after the publish** (Desktop and Phone, Light and Dark): the
  complete guide's chart (177 posters), the Connections overview, Title (A–Z),
  Captain America: Civil War open, the first view behind the welcome,
  welcome-back, About and Wrong address screens, and the Titles lists.
  "Connections · The Avengers open" (`379:18094`, `379:18592`) takes the place
  of the desktop lens: the site spreads an open title's connections in rings.
- **Ticket:** "Figma: bring App Screens up to 99 titles (what Batch 10 left
  behind)". No code.

## DS · 2026-12-28 · Batch 10

Published by Andre on 2026-12-28; all 15 new and changed components read Current.

- **New:** Poster view (`1234:2987`; Desktop, Phone), the Details panel's
  poster shown larger over the page, and `icon/expand` (`1234:1854`).
- **Details panel:** a Poster hover switch, off by default.
- **Explainers:**
  - **Title rows** (`1236:1855`; Desktop, Phone) is new, in its own section on
    Guides & Up next: a person's titles in labeled groups, with a line between
    them. **Explainer profile** (`1053:1561`) gets a Titles switch, off by
    default, that shows it.
  - One look on every Explainer: 14 px corners on the profile and clip
    pictures, the notes, the picture callouts and **Earth glimpse**
    (`951:1292`); small labels in capitals, in a 128 px column (Profile fact,
    Earth place, More after).
  - **Explainer tile** (`887:1010`), Phone: the headline at 28, and the text
    uses the full width.
- **App Screens, Explainers:** updated 2026-12-28 to the approved pages, in
  First watch as the site opens them, desktop and phone, Light and Dark (eight
  frames, same ids). The Multiverse, explained: six chapters, with "What can
  end a universe" as folded rows, a closed note in chapter 1, and the banner
  to Marvel's Earths after chapter 3. Every Spider-Man in the MCU: each person
  as an Explainer profile with Title rows, a clip, the Spider-People and the
  films outside the MCU; the poster row under the title is gone. Counts read
  99 titles.
- **App Screens, also:** the larger poster (Desktop `833:60356` / `833:60391`,
  Phone `833:61396` / `833:61420`) and How magic works, First watch (Desktop
  `846:37082` / `846:40348`, Phone `847:25998` / `847:29390`).
- **Ticket:** Notion "Details panel: press the poster to see it larger",
  "Every Spider-Man" and "Explainer parts: one everywhere, or a choice", V7
  Batch 10.

## DS · 2026-12-27 · More after

Published by Andre, checked 2026-12-28: every changed component reads Current.

- **What changed:**
  - **More after** (`1216:1871`, Place: Card, Fact × Size: Desktop, Phone;
    properties Titles and Divider) is new, in its own section on Guides & Up
    next: what a card, a person, an Earth or a note adds once a title is Seen,
    with "Show it".
  - **Earth glimpse** (`951:1292`), **Explainer profile** (`1053:1561`),
    **Earth entry** (`851:1097`), **Explainer note** (`1053:1599`), **Variant
    card** (`1109:1873`) and **Earth place** (`1109:1746`) have a More after
    switch, off by default, so no instance changes.
  - **Explainer note** has a State: Open (every note until now) and Closed, a
    note that waits for its title in Rewatching too, with "Show it".
  - **Held row, Show it** (`1197:1943`) is only for what is left out
    altogether, and says "Opens once you mark … as Seen."
  - **Explainer card** (`850:1040`), Small: the poster lines up with the top of
    the text; the arrow stays centered.
- **App Screens:** updated 2026-12-28. The Multiverse, explained and Every
  Spider-Man in the MCU are drawn in First watch, desktop and phone, Light and
  Dark (eight frames): More after and a Held row, Show it take the place of
  their "Show this chapter" buttons, and sample posters left on some Earths are
  hidden. How magic works in the MCU isn't there yet: it's drawn once its last
  words and photos are approved. The other
  Explainers are in Rewatching, where only the phone's Explainer card changes.
- **Design:** Explorations "Show it · Round 1", A, picked by Andre on
  2026-12-27.
- **Ticket:** Notion "Explainer: magic in the MCU" (V7 Batch 10).

## DS · 2026-12-27 · Wrong address and Show it

Published by Andre, checked 2026-12-27: all 219 components read Current.

- **What changed:**
  - **Wrong address** (`1197:1580`, Device: Desktop, Phone) is new, in its own
    section on Dialogs & sheets: the message for an address that isn't a page.
  - **Held row, Show it** (`1197:1943`, Size: Desktop, Phone) is new, in
    Outside the MCU rows: what an Explainer holds back in First watch, with
    its button. The Held row inside is an exposed instance.
  - **Cast row, outside the MCU** (`1197:1945`; Name, Also known as, Has other
    name, Actor) is new, beside Cast row: the cast of a work such as X2.
  - **Details panel** (`19:104`) and **Details sheet** (`37:801`) say
    Estimated budget by default, as the app does.
- **App Screens:** "Show this chapter" is already on The Multiverse, explained
  and Every Spider-Man in the MCU, desktop and phone, Light and Dark
  (Changelog row `819:58634`; it uses the published Button). After the
  publish (row "Wrong address and X2's cast"): Wrong address is new, desktop
  (`821:35276`, `821:35663`) and phone (`821:59320`, `821:59489`), and X2's
  screens show First watch as the site does, with the cast.
- **Ticket:** Notion "Five small choices from the site critique: wrong
  addresses, hidden sections, the welcome" (V7 Batch 9) and "Figma: tidy the
  Design System and App Screens files".

## DS · 2026-12-26 · Explainer row

Published by Andre, checked 2026-12-26: all 216 components read Current.

- **What changed:**
  - **Explainer row** (`1188:1020`, Device: Desktop, Phone; properties Title and
    Cover) is new, in its own section on Details & thread: the link to an
    Explainer on a title, a character or a guide.
  - **Details panel** (`19:104`), **Details sheet** (`37:801`), **Guide panel**
    (`616:918`) and **Character panel** (`616:919`) have an Explainers switch,
    off by default, so no instance changes.
  - Descriptions only: stray codes such as `&#39;` are gone from every
    component, nine that said "not built yet" now name their code, and five
    more name theirs. Most components show as changed in the publish list for
    this reason; none looks different.
- **App Screens:** the row is on every screen whose title or guide has one
  (Civil War, The Avengers, Deadpool & Wolverine, the Before Doomsday guide
  page and sheet), desktop and phone, Light and Dark. Thor has none, as in the
  app. Two old labels corrected: Estimated budget, and 20 films in Deadpool &
  Wolverine's Outside the MCU.
- **Design:** Explorations "46 · Explainer links", A, approved by Andre on
  2026-12-26.
- **Ticket:** Notion "Link to Explainers from title, character and guide pages"
  (V7 Batch 8) and "Figma: tidy the Design System and App Screens files".

## Screens · 2026-12-26 · Welcome-back pop-up, guide you started

App Screens only, no publish.

- **App Screens:** four new frames, Welcome back · Guide you started: desktop (`808:68695`, `808:69128`) and phone (`808:69554`, `808:69933`), in Light and Dark, built from the published component.
- **Ticket:** Notion "Welcome-back pop-up: build the new design (A · v3)", V7 Batch 7. The frames came after it shipped.

## DS · 2026-12-26 · New illustrations

Published by Andre, checked 2026-12-26: all seven components read Current. The version "Before the new illustrations · 2026-12-26" is the library before it.

- **What changed:**
  - **Illustration** (`293:2004`): the 12 ink drawings are replaced by the approved red night-sky pictures, and **About** is new (`1163:727`). Each is one image that covers its slot, the same in Light and Dark.
  - **First visit welcome** (`300:1309`): the picture runs to the top edge, with the logo, × and handle in white on it.
  - **Tour card** (`300:2756`), **First visit finish** (`302:3598`) and **About dialog** (`119:1765`): the pictures fill their frames.
  - The welcome as shipped: **First visit welcome** has two buttons, Explore connections and Browse Guides and Explainers, and no caption. **About dialog** has two rows, without Take the tour, and says Version 7. **Settings panel** (`40:810`) and **Settings sheet** (`486:3750`) say Show the welcome again. Tour card and First visit finish are marked as switched off in the app.
- **App Screens** (Changelog row `810:71313`): First visit · 0 Welcome, About and Settings show the release. The tour is switched off, so its 16 frames, steps and finish, moved to the page "Archive · First-visit tour (switched off and archived 2026-12-26)" (`810:71310`).
- **Repo:** `tools/figma/screens.json` drops the eight tour pairs.
- **Ticket:** Notion "New illustrations: build the approved set and the looping welcome video" and "Welcome: two ways in (Connections, Guides and Explainers) and no tour", V7 Batch 7.

## File · 2026-12-26 · File cleanup

Both files, layout and words only; nothing to publish (Changelog rows: Design
System `1169:985`, App Screens `803:2`).

- **Design System:** no overlapping sections, 400 between them; Card guide
  mark and Thread label have their own; headers say Live, with today's variant
  counts; Color shows the realities' colors, merged lines and teal; eight
  Poster captions added; Read me and Cover list today's pages; five old
  Changelog entries say published.
- **App Screens:** Desktop's Titles and the sections below it moved down, so
  nothing overlaps Connections; ten Search frames moved inside Connections;
  Phone's loose Outside the MCU sheets are back in Titles; Dark frames lost
  their outline.
- **Repo:** `tools/figma/screens.json` lists 18 more pairs, and
  `docs/figma-library.md` 18 more components.
- **Ticket:** Notion "Figma: tidy the Design System and App Screens files" (V7).

## Screens · 2026-12-26 · Site audit text

Text and order only, so there is no Design System release.

- **What changed:** App Screens, Desktop and Phone, Light and Dark, wherever
  the audit's new wording shows: the five Explainers, Guides · with
  Explainers, Before Doomsday's stops and The Avengers' plot. The Multiverse
  map says "2024 on" and gives no years after Secret Wars. Maps in Story
  order show Iron Man 2 before The Incredible Hulk; lists by release date
  are unchanged. Counts are 74 titles outside the MCU and 146 in all.
- **Ticket:** "Site audit fixes: facts, credits, Portuguese, and checks that
  keep them current" (V7 Batch 7).

## DS · 2026-12-26 · Library and screens cleanup

Published by Andre together with "Welcome-back pop-up follow-up" below, checked 2026-12-26: Explainer cover reads Current and loads in App Screens. Nothing in the app changes. Andre approved all 14 choices in chat ("Yes to all 14"). Both files have a version named "Before the cleanup · 2026-12-26" to go back to.

- **What changed** in the library:
  - New component **Explainer cover** (`1152:1760`, on **Guides & Up next**, code `CoverArt` in `src/app/explainer.tsx`): the pictures an Explainer uses in place of a poster.
  - Deleted, unused in every file: Welcome dialog (`65:796`), About dialog · Welcome (`320:3653`), Character banner (`42:655`), Character pill (`43:656`), Poster outside the catalog (`850:988`).
  - Kept and named "Retired / …", because older files use them: Phase badge (`24:44`), icon/sparkles (`117:850`), Character card · Phone (`81:728`) and its grabber version (`550:1431`).
  - The cover page's buttons and cards are library instances again, so their text is readable in Light and Dark.
- **App Screens**, brought back in line with the app: Before Doomsday has its 12 stops (`82:7456`, `97:7866`); Captain America: Civil War's panel and phone sheet; X2 and Deadpool & Wolverine; The Multiverse Saga filter (`19:4050`, `19:4138`); Thor's line, and Skip and Share below the chart in the complete guide (`694:29346`, `694:29856`); phone top bars without counts where the app has none.
  - Marvel on screen banners use Outside poster, and Explainer tiles and cards use Explainer cover, in place of pictures pasted over a poster.
  - The Guides page from before Explainers (`17:2384`, `17:2624`) moved to its own Archive page (`795:39561`).
  - 136 hidden leftover layers removed.
- **Ticket:** Notion "Figma: tidy the Design System and App Screens files".

## Screens · 2026-12-26 · The Multiverse, explained: what an Earth is

App Screens only, so there is nothing to publish.

- **What changed:** chapter 1 of The Multiverse, explained. The pull quote says what an Earth is, "A note on numbers" has a new first sentence, and a second aside, "Why some Earths look so alike", follows it. Desktop `580:26465` (Light) and `584:27208` (Dark), Phone `585:18027` and `586:18858`.
- **Ticket:** Notion "The Multiverse, explained: say clearly what an Earth is, and how branches drift apart" (V7 Batch 7). Wording approved by Andre in chat, 2026-12-26.

## DS · 2026-12-26 · Welcome-back pop-up follow-up

Published by Andre, checked 2026-12-26: Welcome-back pop-up and Pop-up stop read Current. Corrects the release below, found by comparing the new App Screens frames with the app. The design is the same (Explorations page 43, v3), and nothing in the app changes.

- **What changed** (on **Dialogs & sheets**):
  - **Welcome-back pop-up** (`1137:4506`): the five Phone states are drawn at the phone's text size (112.5%), like the other phone sheets, so they are 38 to 72 px taller, and the × is text. The title's letter spacing matches the app on Desktop and Phone.
  - The Retired and Archive sections moved down again to make room. Nothing retired.
- **App Screens:** the eight frames of the release below took the update: Phone at the new size, Desktop with the new title spacing. Measured against the app on Phone, within 1 px.
- **Ticket:** Notion "Welcome-back pop-up" (V7).

## DS · 2026-12-26 · Welcome-back pop-up

Published by Andre, checked 2026-12-26: Welcome-back pop-up and Pop-up stop read Current. Promotes Explorations page 43 "Welcome-back pop-up", v3 (`1477:17206`), approved by Andre in chat, 2026-12-25 ("Approve v3"), as built and reviewed the same day ("Looks right").

- **What changed** (all on **Dialogs & sheets**, code in `src/app/guides-ui.tsx`):
  - New component **Welcome-back pop-up** (`1137:4506`, `GuidePromo`): Desktop dialog and Phone sheet, each as Upcoming release, In theaters now, Guide picked for you, Guide in progress and Release tomorrow. A Dark outline switch adds the thin border it has in Dark.
  - New component **Pop-up stop** (`1137:3783`, `PromoStops`): the small poster in its row of stops, seen or not.
  - The Retired and Archive sections moved down to make room. Nothing retired.
- **App Screens:** `Screens · 2026-12-26 · Welcome-back pop-up`. New in Welcome flow, Light and Dark: Welcome back · Upcoming release, Desktop (`778:66237`, `778:66885`) and Phone (`778:68787`, `778:69190`); Welcome back · Guide picked for you, Desktop (`778:67497`, `778:68158`) and Phone (`778:69555`, `778:69971`). The Phone page's sections to the right moved over to make room.
- **Ticket:** Notion "Welcome-back pop-up" (V7).

## DS · 2026-12-25 · Spoilers box position

Published by Andre, checked 2026-12-26: Spoiler card reads Current. Only a description changed, so nothing looks different in the library. Andre picked option C in chat ("Build option C").

- **What changed** (on **Guides & Up next**, code in `src/app/explainer.tsx` `ExplainerPage`):
  - **Spoiler card** (`930:1190`): its description gives the new place on a desktop Explainer: level with the title when it fits, otherwise ending with the intro, and never above the Back link. It was level with the Back link (2026-12-21). The component itself doesn't change, and neither do phones.
  - Nothing retired.
- **App Screens:** `Screens · 2026-12-25 · Spoilers box level with the title`. Every Spider-Man in the MCU, Desktop (`626:27825` Light, `626:28385` Dark), Every Loki in the MCU, Desktop (`734:31290`, `734:32605`), and A comprehensive guide to Marvel's Earths, Desktop (`759:35192`, `763:37213`). The Multiverse, explained (`580:26465`, `584:27208`) stays as it was, since its card is taller than the heading.
- **Ticket:** Notion "Explainers: line up the Spoilers box with the title when it fits" (V7 Batch 7).

## DS · 2026-12-25 · Every Earth follow-up

Published by Andre, checked 2026-12-25: every Every Earth component reads Current. Finishes the 2026-12-23 release below.

- **What changed** (all on **Guides & Up next**):
  - New component **Earth preview** (`1114:1681`, code in `src/app/earth-card.tsx`): the card that opens over an Earth's name. Andre picked the compact one ("A looks good, let's go with that one").
  - **Earth place** (`1109:1746`): three more looks, Picture right, Clip right and Pair, Desktop and Phone, plus hidden slots for up to four facts, six posters and a "more" count. The looks already published don't change.
  - **Chapter guide** (`1110:1919`): Figma skipped it in the 2026-12-23 publish because two variant names had a comma, which reads as a broken variant. They're now Phone sheet Chapters and Phone sheet Earths. The current chapter's mark is 2 px, like the others ("let's make the select dash here a bit thinner").
  - Nothing retired.
- **App Screens:** `Screens · 2026-12-25 · Every Earth explainer`. New: "A comprehensive guide to Marvel's Earths" (the Every Earth explainer; title picked by Andre in chat, 2026-12-25, after "A guide to Marvel's Earths" earlier that day), Rewatching, Desktop (`759:35192` Light, `763:37213` Dark) and Phone (`765:25400`, `765:65487`). Updated: Guides · with Explainers, Desktop (`572:24438`, `572:24771`) and Phone (`575:16841`, `575:17189`), with Every Earth first and Every Loki's new cover (the first Loki, in his horned helmet, for Kid Loki; Andre in chat, 2026-12-25).
- **Ticket:** Notion "Every Earth" explainer (V7 Batch 6).

## DS · 2026-12-23 · Every Earth explainer

Published by Andre, checked 2026-12-25: seventeen of the eighteen components and the three type variables read Current. Chapter guide was left out and went with the follow-up above. Promotes Explorations page 41 "Every Earth", Round 2 (`1397:16145`), approved by Andre in chat ("Designs approved, let's please start building it", "Yes, update Figma"), as built: the pull quote, the ways across, the incursion's still and the phone panel's search follow Andre's notes on the build, not the board.

- **What changed** (all on **Guides & Up next**, code in `src/app/explainer-earths.tsx` unless named):
  - Eighteen new components: **Number source** (`1107:1514`), **Earth tile** (`1107:1537`), **Number source row** (`1107:1555`), **Pull quote** (`1107:1566`, `explainer.tsx` `PullQuote`, for every explainer), **Chapter opening** (`1107:1585`), **Place pill** (`1107:1592`), **Chapter contents row** (`1107:1665`), **Details row** (`1107:1680`), **Earth place** (`1109:1746`; Look = Wide, Beside, Card, Year), **Earth row** (`1109:1775`), **Folded Earth** (`1109:1858`), **Variant card** (`1109:1873`), **Ways across** (`1110:1718`), **Picture callout** (`1110:1735`), **Clip moment** (`1110:1780`), **Chapter guide** (`1110:1919`; marks, list, phone pill, phone sheet), **Character preview** (`1110:1926`) and **Start here stop** (`1110:1962`).
  - **Type collection:** `fs-earth`, `fs-earth-card` and `fs-place`, Desktop and Phone, with the text styles `text-earth`, `text-earth-card` and `text-place` and their rows on **Typography** (`253:647`).
  - Left out: the card that opens over an Earth's name (`src/app/earth-card.tsx`), which went with the follow-up above.
  - Nothing retired.
- **App Screens:** with the follow-up above.
- **Ticket:** Notion "Every Earth" explainer (V7 Batch 6).

## DS · 2026-12-23 · Questions from the first word

Published by Andre, 2026-12-23 (all four assets read Current). Promotes Explorations page 42 "Search questions", approved board (`1391:16449`), Round 2 · F and H, approved by Andre in chat ("Yes to your picks, F and H").

- **What changed** (all on **App bar & navigation**, code in `src/app/search-suggest.tsx`):
  - **Search suggestion** (`41:759`): new Kind=Question (title), Default (`1090:1025`) and Active (`1090:1042`): a question made from the catalog, the title's poster, and the answer on the second line. New Kind=Question (character), Default (`1090:1033`) and Active (`1090:1050`): the same with the character's photo.
  - **Search suggestions, best match and questions** (`1090:1059`, new): the one best match, then up to five questions ("what").
  - **Search suggestions, questions about titles** (`1090:1133`, new): "when" and "where".
  - **Search suggestions, questions about characters** (`1090:1180`, new): "who" and "which".
  - Nothing retired.
- **App Screens** (`Screens · 2026-12-23 · Questions from the first word`): ten new frames. Desktop, Connections section: Best match and questions `749:56822`, `749:57339`; Questions about titles `749:57854`, `749:58346`. Phone, Titles section: Best match and questions `749:58838`, `749:59013`; Questions about titles `749:59188`, `749:59340`; Questions about characters `749:59492`, `749:59647`. The list in each is the library component since the publish (swapped 2026-12-23).
- **Ticket:** Notion "Search: suggest questions from the first word, including ones made from our data" (V7 Batch 6).

## DS · 2026-12-23 · Typed questions in search

Published (all three assets read Current, checked 2026-12-23). Promotes Explorations page 42 "Search questions", Round 1 · option C (`1348:10246`), and the nothing-found state every option shared (`1348:11114`), approved by Andre in chat ("Go with option C for search, file the build").

- **What changed** (all on **App bar & navigation**, code in `src/app/search-suggest.tsx`):
  - **Search suggestion** (`41:759`): new Kind=Question, Default (`1080:997`) and Active (`1080:1008`): the question, which wraps instead of being cut, and the Explainer it opens. No count, X or reality mark.
  - **Search suggestions, questions** (`1080:1019`, new): the Questions heading and two rows.
  - **Search suggestions, nothing found** (`1080:1079`, new): the line with what was typed (text property Line), "Questions you can ask" and two rows.
  - Nothing retired.
- **App Screens** (`Screens · 2026-12-23 · Typed questions in search`): eight new frames. Desktop, Connections section: Questions `746:55354`, `746:55780`; Nothing found `746:56206`, `746:56637`. Phone, Titles section: Questions `746:57749`, `746:58018`; Nothing found `746:58238`, `746:58673`. The list in each is the library component since the publish (swapped 2026-12-23).
- **Ticket:** Notion "Search: read a typed question and show the questions we answer" and "Search: say when nothing is found, with questions to try" (V7 Batch 6).

## DS · 2026-12-21 · Explainer text styles

Published by Andre on 2026-12-22. Nothing looks different; typed sizes became styles.

- **What changed:**
  - **Type collection:** ten new variables, Desktop and Phone: `fs-explainer`, `fs-chapter`, `fs-pullquote`, `fs-tile`, `fs-promo`, `fs-banner`, `fs-dek`, `fs-read`, `lh-dek` and `lh-read`. `font-display`: description only.
  - **Text styles:** eight new ones, `text-explainer`, `text-chapter`, `text-pullquote`, `text-tile`, `text-promo`, `text-banner`, `text-dek` and `text-read`, each with a row on **Typography** (`253:647`).
  - **Guides & Up next:** the text in Explainer tile (`887:1010`), Explainer promo (`876:1111`), Marvel on screen banner (`949:1283`), Explainer heading (`1053:1493`) and Explainer profile (`1053:1561`) uses them. The phone parts read the Phone mode.
  - No code change: the sizes have been in `src/index.css` since V6 Batch 16. No App Screens change.
- **Ticket:** Notion "Design System: add the Explainers' text sizes as Figma text styles" (V7 Batch 6), found by the token check at Batch 5's Figma gate.

## DS · 2026-12-21 · Every Loki explainer, dates on explainers

Published (all ten components read Current, checked 2026-12-21). Promotes Explorations "✅ Every Loki in the MCU · Round 4" (`1309:5996`), approved by Andre in chat ("Round 4 is approved. Let's go ahead and start the build. Let's publish it with a December 21st date.").

- **What changed** (all on **Guides & Up next**, code in `src/app/explainer.tsx` unless named):
  - **Explainer heading** (`1053:1493`, new; Size = Desktop, Phone; section `1054:1501`): Back, the kicker, the date published, the title and the intro. The date sits between the kicker and the title, on every explainer. After a major update it adds "· Updated February 3, 2027" (the explainer's `updated` field).
  - **Explainer profile** (`1053:1561`, new; Size = Desktop, Phone; section `1054:1507`) and **Profile fact** (`1053:1502`, new; section `1054:1513`): one person, with up to four rows of facts. Code: `ProfileBlock`.
  - **Explainer clip** (`1053:1592`, new; Size = Desktop, Phone; section `1054:1519`): a film clip or a still, and its caption. Code: `Clip`, `VideoSnippet` in `src/app/snippet.tsx`.
  - **Explainer note** (`1053:1599`, new; Size = Desktop, Phone; section `1054:1525`): a short aside in a chapter.
  - **Explainer tile** (`887:1010`): new Cover property, Poster (the old variants, so instances stay linked) and Four posters (`1055:1501` Rest, `1055:1515` Hover), and new Size property: Desktop (the old variants) and Phone, 201 wide with a 22 title (`1058:1501` Poster, `1058:1510` Four posters); the kicker carries the date, "8 min read · Dec 14, 2026". Code: `ExplainerTile`, `CoverArt`.
  - **Explainer card** (`850:1040`): the date in its kicker. Code: `ExplainerCard`.
  - **Spoiler card** (`930:1190`), all eight variants: the copy's line height goes from 140% to 160%, so the underlined titles have room. Code: `SpoilerCard` in `src/app/spoilers.tsx`.
  - **Who card** (`952:1271`): Held has 4 px above and below its text; the description covers Every Loki. **Earth index group** (`905:1105`): description only.
  - Nothing retired.
  - **App Screens** ("Screens · 2026-12-21 · Every Loki explainer, dates on explainers"), checked 2026-12-21: no old component versions and no fill overrides on either page.
    - **Every Loki in the MCU**, the whole page in Rewatching, right of The complete guide: Desktop `734:31290` (Light) and `734:32605` (Dark), Phone `736:21756` and `736:22999`. The Explainers sections are now 13340 × 11266 (Desktop) and 4860 × 11424 (Phone), and phone **Settings & About** (`254:21454`) moved right to keep its 70 px gap.
    - **The three other explainers**, both sizes and modes: the heading with its date, the taller Spoilers card, the poster index above the buttons, Share outlined, a gray strip label, and the real More explainers cards (small on phones).
    - **Guides · with Explainers**: four tiles, newest first, with dates. The desktop guide pages take the taller Spoilers card.
    - Every Loki's poster groups are unpacked Earth index groups, because its posters are 80 wide (72 on phones) and the library's are 88 and 64. The posters and Reality tags inside are still instances.
  - **Explorations:** page `✅ 39 · Loki’s variants`; Rounds 1 to 3 are in its Iterations section.
- **Ticket:** Notion "In depth: Loki's variants, who is who" and "Explainers: show the date published, and the date of a major update" (V7 Batch 4).

## Screens · 2026-12-21 · Studio line button shows the name only

No library release (App Screens row `743:55100`). X2's panel, outside the MCU:
the red button reads "Fox's X-Men", without its count, on Desktop and Phone,
Light and Dark. Notion "Outside the MCU: the studio line button runs past its
edges on phones" (V7 Batch 5).

## DS · 2026-12-20 · Where it leads title and eyebrow sizes, outside pick Details label

Published (Guide destination, Phone guide destination and Outside pick row read Current, checked 2026-12-20). Notion "Where it leads: the title matches the guide rows' size, and a smaller eyebrow (desktop and phones)" (V7 Batch 3, Visual). Andre, in chat, 2026-12-20: the destination's title should match the rows' size, and the eyebrow can go down.

- **What changed** (Guides & Up next, section Guide destination `343:845`):
  - **Guide destination** (`192:1614`), both Set apart variants: the title is text-title (20, the Guide stop titles' `--step-title`), the "WHERE IT LEADS" eyebrow text-caption (12).
  - **Phone guide destination** (`192:1629`), all three states: the eyebrow is 13.5 (text-caption at the phone scale). The title stays 15.8, already the Phone guide stop title's size.
  - **Outside pick row** (`1035:1452`), Desktop: the "Details ›" label is text-label Regular (13), as the app draws it. Andre, in chat, 2026-12-20: "Library matches app". The app is unchanged.
  - **App Screens** (Changelog row `724:52798`, "Screens · 2026-12-20 · Where it leads title and eyebrow sizes, outside pick Details label"): Desktop Event guide Light `82:7456` and Dark `97:7866`, both Guide destination · Set apart instances and the eight Outside pick rows take the published versions; no fill overrides on the 10. The Phone page has no Phone guide destination or Outside pick row instances.
- **Ticket:** Notion "Where it leads: the title matches the guide rows' size, and a smaller eyebrow (desktop and phones)" (V7 Batch 3).

## DS · 2026-12-20 · Guides: release line, outside picks, phone Where it leads

Published (Phone guide destination, Guide promo, Phone guide promo, Guide header, Phone guide header and Outside pick row read Current, checked 2026-12-20). Promotes three designs Andre approved on 2026-12-20 and that shipped in V7 Batch 1 with their Figma gates waived: Explorations ✅ 37 · Promoted guide release (B · v1), ✅ 38 · Outside the MCU in guides (A · v2) and ✅ 40 · Phone Where it leads (A · v2). Andre, in chat, 2026-12-20: "Please go ahead".

- **What changed** (all on **Guides & Up next**):
  - **Phone guide destination** (`192:1629`, section Guide destination `343:845`): redrawn as A · v2, the desktop card at phone size: brand tint and border, "WHERE IT LEADS", the title and release, the buttons full width below, and the dashed thread in the 32 px gap from the last stop, on the poster's center. New State=Seen (`1033:1250`). "Then: …" retired. The section now has the desktop set above the phone set.
  - **Guide promo** (`147:698`), **Phone guide promo** (`167:815`), **Guide header** (`172:774`), **Phone guide header** (`172:1009`): a Ready for switch (off by default) and a Ready line text, "Gets you ready for Your Friendly Neighborhood Spider-Man Season 2, streaming Jan 13", Medium in foreground, after the name and blurb (after the title on the phone promo). An example of each with it on sits under its section's sets. On the phone header, turn off the countdown's "Until …" with it on. Code: `MCU_GUIDE.readyFor` in `src/app/guides-ui.tsx`.
  - **Outside pick row** (`1035:1452`, new; Size = Desktop `1035:1425`, Phone `1035:1437`; Title, Meta, Why, an exposed Outside poster) in a new section, **Guide outside picks** (`1035:1446`), with an example of the whole Also worth watching section, ending in a Held row (`1013:910`). Code: `GuideOutside` in `src/app/guides-ui.tsx`.
  - Sections below moved down to keep the 400 px gaps. Nothing retired.
  - Known gap: the code draws the guide thread as a 2px dashed `--brand-border` line; the library draws it 1.5px dashed brand-text, as the desktop Guide destination already did.
  - **App Screens** (Screens · 2026-12-20 · Guides: release line, outside picks, phone Where it leads, Changelog row `722:53599`): Desktop Event guide — Light (`82:7456`) and — Dark (`97:7866`) gain "Also worth watching · outside the MCU" after Where it leads (heading, note, four Outside pick rows: X-Men, X2, The Last Stand, Days of Future Past). Guide promo and Guide header on Desktop (10 instances) and Phone guide promo on Phone (2) swapped to the published versions, Ready for off: these frames show the Doomsday and Thor guides, which prepare for no release. No frame shows a phone guide page, so Phone guide destination isn't used there. No fill overrides on any of the 20 instances.
- **Ticket:** Notion "Guides: a promoted guide says which release it prepares for, and the Doomsday guide follows the in-theaters rule" (✅ 37), "Guides: "Outside the MCU" picks, starting with the X-Men films in the Doomsday guide" (✅ 38) and "Guides on phones: Where it leads matches the desktop's look" (✅ 40), all V7 Batch 1.

## Screens · 2026-12-20 · Studio line rows and thread

App Screens row `718:2`. Deadpool & Wolverine's panel uses Studio line row
(panel) for its four lines; new pair, Studio line thread · Fox's X-Men
(`717:30602`, `717:31034`). Notion "Outside the MCU rows: one button per studio
line, drawn as a poster stack".

## DS · 2026-12-20 · Search studio line stack

Published (Poster stack, Search suggestion, Studio line row (panel) and Studio line thread header read Current, checked 2026-12-20; the last two only nest the stack). Built in V7 Batch 1 with its Figma gate waived (Notion "Studio lines and their thread are searchable", Andre, 2026-12-20: "Studio lines and it's thread panel should be searchable"). Andre, in chat, 2026-12-20: "Promote the search row's poster stack to the DS now".

- **What changed:**
  - **Poster stack** (`1019:953`): new variant Size=Search (`1031:1736`): 24 × 36 cards stepping 4, up to three, in a 32 × 36 box so names line up with the other rows, a 0.75px background ring and 4px corners (radius-xs). Code: `SsThumb` in `src/app/search-suggest.tsx`.
  - **Search suggestion** (`41:759`): new Kind=Studio line, Default (`1031:1745`) and Active (`1031:1763`): the Poster stack (Size=Search), the line's name and "Studio line · 13 films" ("Linha de estúdio · 13 filmes"; films, series or both). Picking it opens the line's thread with `?line=`; it isn't saved to Recent.
  - App Screens: no frame shows the search list with a studio line, so nothing changed there.
- **Ticket:** Notion "Studio lines and their thread are searchable" (V7 Batch 1).

## DS · 2026-12-20 · Studio line thread header

Published (Studio line thread header and Studio line row (panel) read Current, checked 2026-12-20). Andre, in chat, 2026-12-20, asked whether the header's ladder is captured in the Design System, then "Add it". Notion "Outside the MCU: a studio line is a stacked poster, and its row opens only the thread" (V6 Batch 24). Explorations 36, Round 6 v2.

- **Details & thread**, section **Outside the MCU rows** (`1013:904`):
  - **Studio line thread header** (`1026:984`, new; Level = 1–4; Title, Studio, Count): the Poster stack beside the line's name at each level, with the title role that goes with it: display at Levels 1–2 (36 desktop, 27 phones), display-sm on desktop or title on phones at Level 3 (30 / 22.5), title at Level 4. The name is tracking-tight (−2.5%), as in code. Its description holds the whole rule: start at Level 1 and step down while any word is wider than the text column or the name runs past three lines; up to three balanced lines at every level; short joining words (and, of, the; da, do, de, e, o…) stay with the next word; never break at a hyphen; never more cards than the line has works. Three examples beside it show the level the rule picks for real names. Code: `OutsideLineView` (`data-fit` on `.ex-hero`).
  - **Studio line row (panel)** (`1019:954`): now hugs its text height. It was fixed at 90, so a three-line Why overflowed.
  - The section's notes name the header.
- **Changelog page** row `1028:994`. The row of the release below now reads Published.

## DS · 2026-12-20 · Studio line poster stacks

Published (both parts read Current, checked 2026-12-20). App Screens' Deadpool & Wolverine panels (Light and Dark) use the new rows. Notion "Outside the MCU: a studio line is a stacked poster, and its row opens only the thread" (V6 Batch 24). Design approved by Andre on 2026-12-20 (Explorations 36: Round 5's rows and parts, and Round 6 v2's thread header; "Approve Round 6", then "Go ahead and build").

- **Details & thread**, section **Outside the MCU rows** (`1013:904`):
  - **Poster stack** (`1019:953`, new; Size = Row, Level 1, Level 2, Level 3, Level 4): a studio line drawn as a stack of its first works, each card a step to the right of the one before with a 0.75px background ring (the Reality card's treatment; docs/STANDARDS.md, "A group of titles is drawn as a poster stack"). Row is 30 × 45 stepping 10, up to four. Levels 1–4 are the thread header's sizes: 72 × 108 / 4 cards, 64 × 96 / 3, 56 × 84 / 3, 48 × 72 / 2. Code: `PosterStack` in `src/app/outside-panel.tsx`.
  - **Studio line row (panel)** (`1019:954`, new; Title, Meta, Why, Show why): a studio line in Outside the MCU on an MCU title's panel. The whole row is one button that opens the line's thread, with a Poster stack (Row) in a fixed 60 px slot so the names line up. It replaces the Panel row there; Where it meets the MCU on an outside film keeps the Panel row. Code: `LineMeetRow`.
  - The section's notes and status line name both.
- **Changelog page** row `1020:924`. The row of the release below now reads Published.

## DS · 2026-12-20 · Outside the MCU rows

Published (the Held row reads Current, checked 2026-12-20). Notion build 2 of "Films outside the MCU: a Details panel and search results for the Sony and Fox Marvel films" (shipped in V6 Batch 23, Figma gate waived for that push; this closes it). Design approved by Andre on 2026-12-19 (Explorations 36, the ✅ Outside the MCU panel board and Round 4).

- **Icons**, Settings: **icon/eye-off** (`1012:719`, new), Lucide's eye-off, added to `tools/figma/icons.js`.
- **Details & thread**, a new section **Outside the MCU rows** (`1013:904`), below Moment row:
  - **Held row** (`1013:910`, new; Title, Note): what First watch shows in place of rows that would give a film away. An `icon/eye-off` on a muted 32 × 48 tile, a Medium title and a muted note. The shipped `HeldRow` (`src/app/outside-panel.tsx`) draws a dashed tile with no icon and a muted title instead: reported to the V6 orchestrator, not changed here.
  - **Where it meets the MCU** is not a new component: it is the **Panel row** (`577:890`) with Kind = Stop, Number empty, num hidden and the MCU title's poster. The section shows it as an example (`1013:920`), and the Panel row's description says so.
- **Changelog page** row `1014:917`.

## Screens · 2026-12-20 · Outside the MCU panels

Goes with the DS release above. The Rewatching frames use only published parts and are in the file already; the First watch frames with the Held row follow the publish.

- **Desktop › Connections** (`254:15722`), a new row at y 7860: **X2**, an outside film's Details panel with Where it meets the MCU open (Light `703:29432`, Dark `703:29797`), and **Deadpool & Wolverine**, an MCU film's panel with the Outside the MCU section open (Light `704:29866`, Dark `704:30271`).
- **Phone › Titles** (`254:21453`), a new row at y 2208: the same two as Details sheets (X2 Light `704:50849`, Dark `706:22153`; Deadpool & Wolverine Light `704:51391`, Dark `706:22282`, scrolled to the section).
- The panels are detached frames, as on Explorations, because the library Details panel and Details sheet have no outside slots; everything inside them is a library instance.
- **Changelog page** row `707:21573`.

## DS · 2026-12-17 · Skyline legend

Published 2026-12-17 by Andre; Skyline legend reads Current (Changelog row:
Design System `1002:714`).

- **What changed:** new component **Skyline legend** (`997:1260`; Side: MCU,
  Outside × Size: Desktop, Phone), the complete guide's legend on its own line.
- **App Screens:** `Screens · 2026-12-17 · Skyline legend` (`695:50405`): new
  frames for The complete guide to every Marvel film and series, Desktop and
  Phone, Light and Dark.
- **Ticket:** Notion "The Complete Guide after Batch 21: skyline pills on the
  line, wider on desktop, a magnifier with poster cards, and its own address"
  (V6 Batch 23).

## DS · 2026-12-17 · Zoom control: Fit to screen

Published 2026-12-17 by Andre ("done"), with a named version of the same name; Zoom control and icon/scan read Current. Notion "Canvas: a "Fit to screen" button beside the zoom control", shipped in V6 Batch 22 (`61030e0`). Andre picked A · scan in chat on 2026-12-17, and waived the Figma gate for that push; this closes it.

- **Icons**, App areas and actions: **icon/scan** (`991:987`, new), Lucide's scan, added to `tools/figma/icons.js`.
- **App bar & navigation**, **Zoom control** (`414:678`): a fourth segment, **fit**, after +, with an `icon/scan` instance at 16 in `muted-foreground` (stroke 1.33, as Lucide draws it at that size).
  - **Default** (`20:32`): 24 wide, with the segments' border before it.
  - **Plain** (`414:671`): a 1px hairline in `border`, 16 tall with 2px each side, then a 24-wide fit. In the build the control sits 12px from the right and the Time bar stops 166px from the right.
  - **Phone** (`512:5433`): + is 44 wide now, and the fit is 32 wide with its border.
  - The set's description and its caption (`414:679`) say where each style is used and when the fit dims. [figma-library.md](figma-library.md) has the same.
- **Changelog page** row `993:714`.

## Screens · 2026-12-17 · Zoom control: Fit to screen

Follows the DS release above. Andre accepted the update and saved this named version on 2026-12-17 ("done"): all 34 zoom controls show the Fit segment, and the Plain ones end 12 px from the frame edge, or from the details panel where it is open.

- **Desktop**: the 18 frames with the Plain zoom control (The Multiverse, its wayfinding, the lens and Character lens frames, and First visit 0, 4 and 6, Light and Dark). The zoom control moved 19px left, so it ends 12px from the canvas edge at its new 137px width. The Time bar is 1250 wide (166px from the right, was 150). The 16 frames with the Default control need no move: it grows to the right from 24px.
- **Phone**: no frame shows the zoom control (it rests hidden).
- **Changelog page** row `686:2`.

## Screens · 2026-12-17 · Explainers side by side

Named version saved by Andre ("Saved"). Layout only, no library change. Andre, in chat, 2026-12-17: "let's have the explainer pages side by side on the App Screen files, not on top of each other".

- **Desktop, Explainers** (`614:28098`): Every Spider-Man's Light and Dark pair (`626:27825`, `626:28385`) moved to the right of The Multiverse, explained, 300 px apart, tops aligned. The section is now 6580 × 9406.
- **Phone, Explainers** (`614:47045`): the same for `627:19295` and `627:19774`. The section is now 2300 wide, and **Settings & About** (`254:21454`) moved right to keep its 70 px gap.
- **Changelog page** row `678:2`. The rule for new explainers is in [figma-library.md](figma-library.md).

## DS · 2026-12-17 · Outside poster card

Published 2026-12-17 by Andre, with a named version of the same name ("Published and saved"); Outside poster card reads Current. Notion "Design System: an Outside poster set for the 73 Marvel works outside the MCU, next to Poster", part 2 (Andre, via the V6 orchestrator, 2026-12-17: "Add the card").

- **Cards & posters**, Outside poster section: **Outside poster card** (`983:1293`, new). One Marvel work outside the MCU, as `OutsideRows` (`src/app/explainer.tsx`) draws it in an open studio line's grid.
  - It has a nested Outside poster, swapped with the Poster property (an instance swap, with Outside poster as its preferred values).
  - The poster sits in the Rounded poster treatment: `radius-md`, `muted` behind it, and a 1 px inside edge in `border`, with no shadow, as in the build.
  - Under it are Title (`text-caption` at `fs-caption`, Semi Bold, `foreground`) and Studio and year (`text-caption`, `muted-foreground`), 8 apart (`spacing-2`).
  - It's 158 wide in the desktop grid and 108 on phones; the poster keeps 2:3 at any width. Not a link.
- **Poster outside the catalog** (`850:988`) stays in this release. Explorations' ✅ 32 · Spoilers still uses it 315 times (112 on the approved board, 203 in its history), all of them Sony's Spider-Man and Spider-Verse films. The other Explorations pages and App Screens don't use it.
- **After the publish:** in Explorations, the 211 "Outside poster card · …" frames become instances of the card, each keeping its poster and captions.

## DS · 2026-12-17 · Outside poster

Published 2026-12-17 by Andre, with a named version of the same name ("Published and saved"); Outside poster and the stand-in read Current. Notion "Design System: an Outside poster set for the 73 Marvel works outside the MCU, next to Poster" (Andre, via the V6 orchestrator, 2026-12-17: "Move them now"). Source: the local "Outside poster" set (`1052:1597`) on Explorations' Titles page (`1135:14351`).

- **Cards & posters**, new section **Outside poster** (`979:765`), below Poster:
  - **Outside poster** (`979:844`; Title: 73 variants, one per work id in Notion's "Marvel on screen: Works"): each work's TMDB poster at 2:3, 168 × 252 like Poster, over a dark backdrop, clipped, no corner radius. Rows are the 12 studio lines in Works order, each with its name, count and studios; each caption gives the title, year, kind and studio. The posters were read from Works' Poster column (image.tmdb.org, w342) on 2026-12-17 and uploaded, since Figma can't load TMDB images. Not a link: these works have no page in the app. Code: plain images in `OutsideRows` and `GuideBanner` (`src/app/explainer.tsx`), from `OUTSIDE_MCU` in `src/data/explainers-data.ts`.
  - The Retired section moved down to make room.
- **Guides & Up next**: **Poster outside the catalog** (`850:988`), the gray stand-in, is retired. Its description now begins "Replaced by Outside poster". It's deleted once Outside poster is published and no file uses it: 35 instances on Explorations' Every Spider-Man page (the approved board and its history) and 26 on 🚧 34's history; on 🚧 33, 54 in Round 1, 36 in Round 2 and 60 in Round 5. App Screens has none.
- **After the publish:** the boards on the Titles page and 🚧 33's rounds swap from the local set to Outside poster, then the local set goes.

## DS · 2026-12-17 · Spider-Man actor photos

Published 2026-12-17 by Andre, twice (Changelog row: Design System `952:1277`): the second publish carried a fix, because Earth entry's two Portrait=Yes variants had lost their Name, Studio, Blurb, Count and Note bindings when they were cloned, so instances showed the placeholders. Earth entry, Earth glimpse and Who card read Current in App Screens. Code: Batch 20, uncommitted. Notion "Every Spider-Man: show each Spider-Man's actor photo larger" (Design approved in chat, Andre, 2026-12-17: "Design approved", then "This is approved, let's build and update the page that's live"). Source: Explorations "✅ 35 · Spider-Man actor photos", the approved board (`1112:7031`).

- **Guides & Up next**:
  - **Earth entry** (`851:1097`): a Portrait property. Portrait=Yes (`951:1187` desktop, `951:1213` phone) puts a round picture beside the meta, name and studio, 88 px (72 on phones), 18 / 14 apart, ringed 2 px inside in the Earth's `--reality-*` color, and an optional Pictured line under the studio (text property Pictured, boolean Show pictured): "Art from the show · voiced by Hudson Thames". The old variants are Portrait=No.
  - **Earth glimpse** (`951:1292`): now a set. Portrait=No is the old component (`851:988`); Portrait=Yes (`951:1277`) puts a 64 px picture, no ring, beside the how line and name, 12 apart. Combining renamed the set's properties (Name, Blurb, Seen in, Show seen in, How): check that App Screens' glimpses keep their text once they take the update.
  - **Who card** (`952:1271`, new; Kind Person / Held × Size Desktop / Phone; text properties Name, Line, Held text; booleans Show tag, Show line): one person in an explainer hero's who's who. A 4:5 picture (160 × 200, 124 × 155 on phones, 10 px corners), the name (15 Semi Bold), the Reality tag and a caption line. Held is First watch's stand-in for the cards that spoil an unseen title, an eye-off icon and a line in the muted box. Code: `WhoStrip` in `src/app/explainer.tsx`.
- **App Screens** (2026-12-17): the four Every Spider-Man explainer frames (desktop and phone, Light and Dark; `626:27825`, `626:28385`, `627:19295`, `627:19774`) have the who's who after the headline row (after the Spoilers card on phones, a strip running to the screen edge), in the unanswered state: three Who cards and Held. Their three Earth entries are Portrait=Yes with the hosted pictures, ringed in `reality-616`, `reality-whatif` and `reality-86445`. Tom Holland's face is the hosted circle everywhere in the file: 134 places on Desktop, 20 on Phone (Connections, the Multiverse, Character lens, search toasts, Character pinned, the welcome steps, both explainers). No frame shows Tobey Maguire's or Andrew Garfield's face.

## DS · 2026-12-17 · Explainer studio rows and banner

Published twice by Andre on 2026-12-17; Studio line row and Marvel on screen banner read Current (Changelog rows: Design System `949:1290`, App Screens `664:49276`, "Screens · 2026-12-17 · Explainer studio rows and banner"). The second publish carries a fix: the two Phone row variants were stuck at 80 px tall, so the strip spilled out, and now hug their content (126 Closed, 71 Open). App Screens took that update, so all 12 phone rows hug at 126 from the component and the hand sizing is gone. Code: Batch 20, uncommitted. Notion "Explainers' Outside the MCU: related studio line rows and the complete guide banner (🚧 33 Round 5)" (Design approved, Andre, 2026-12-17: "This is approved", then "Lets match the number placement"). Source: Explorations 🚧 33 · Beyond the MCU, Round 5 (`1072:6476`).

- **Guides & Up next**, new components:
  - **Studio line row** (`949:1225`; Size Desktop / Phone × State Closed / Open; text properties Name, Meta, More): one related studio line in an explainer's "Outside the MCU" chapter. The name (Semi Bold 16), the meta (13, muted: "13 films · 20th Century Fox", "6 films and 1 series · Sony Pictures"), "+N" (12, muted) before six 32 × 48 thumbnails (30 × 45 on phones), and a chevron; 16 top and bottom padding on desktop, 14 on phones, a bottom border. Open hides the strip. Code: `OutsideRows` in `src/app/explainer.tsx`.
  - **Marvel on screen banner** (`949:1283`; Size Desktop / Phone; text properties Kicker, Title, Blurb): muted, radius 14, padding 32 (20 on phones), six Rounded posters at 96 × 144 (four at 73 × 110 on phones), the kicker (brand, 13 Semi Bold, uppercase), an Instrument Serif title at 52 (40 on phones) and 1.05, the blurb (15, muted) and Button lg. Code: `GuideBanner` in `src/app/explainer.tsx`, switched on, with "Open the guide" opening the Guides page until the complete guide has a page (Andre, 2026-12-17: "Open Guides page"). The set's frame hugs its variants.
- **App Screens** (by V6/V7 - Beyond MCU, 2026-12-17): all eight explainer frames show the new chapter 4, "Outside the MCU": the code's paragraphs, the count line, three rows with TMDB thumbnails, and the banner. Chapter 3's "Outside the MCU" group is gone. Desktop `580:26465`, `584:27208`, `626:27825`, `626:28385`; phone `585:18027`, `586:18858`, `627:19295`, `627:19774`.
- `tools/figma/components.json` gains rows for Studio line row (Desktop Closed and Phone Closed) and both banner sizes.

## DS · 2026-12-17 · Button side padding

Published; Button reads Current (checked 2026-12-26; Changelog row: Design System `942:1014`). Code: Batch 20, uncommitted. Notion "Button: widen side padding in code and the Design System" (Andre, via the Beyond MCU thread, 2026-12-17: "padding left and right on some of these ctas feel a bit tight").

- **Button** (`11:243`, all 24 variants): side padding is now xs 10, sm 12, default 14 and lg 16 px, bound to `spacing-2_5`, `spacing-3`, `spacing-3_5` and `spacing-4` (it was 8, 10, 10, 10). `src/components/ui/button.tsx` matches; in code the side next to an inline icon is 2px less. The set's description records the scale.
- **App Screens**: no frames redrawn. Its Button instances pick up the new padding once the library is published and accepted.

## DS · 2026-12-17 · Spoilers phone scale

Published 2026-12-17 by Andre; Spoiler row and Spoiler mode switch read Current (Changelog rows: Design System `943:1167`, App Screens `647:20037`, "Screens · 2026-12-17 · Spoilers phone scale", published by Andre the same day). A fix from the components check on "DS · 2026-12-17 · Spoilers" (Andre in chat, 2026-12-17: "Fix them"). Notion "Spoilers: a first-watch mode for Guides, Explainers and Settings".

- **Spoiler row** (`931:1154`, `931:1170`) and **Spoiler mode switch**, Size = Large (`929:1093`, `929:1107`, `929:1071`), redrawn at the phone text scale (×1.125), as Phone guide header (`172:1008`) is: text 14.6 and 15.8, the row 61 tall with 5 / 5 / 5 / 14 padding and 16 corners, the switch track 16, Ask's buttons 11. As on the other phone components the sizes are raw values (no variable is 5, 14 or 16), and the fs-label, text-label, spacing and radius-xl bindings they replace are gone. No new tokens.
- `tools/figma/components.json` gains rows for every Spoilers variant and the Settings panel; Guide header reads only the header's left column (`.g-head-main`), since the Spoiler card beside it is its own component. All 17 entries compared then agree except the Settings panel's close button (a text × in the app, `icon/close` in Figma), which was there before.
- **App Screens** ("Screens · 2026-12-17 · Spoilers phone scale"): the four phone Explainer frames (`627:19295` / `627:19774`, `585:18027` / `586:18858`) took the update; their Spoiler cards (Ask) now show the phone-scale switch, 358 × 236 and 358 × 272, the content below moved down by the growth. No new fill overrides.

## DS · 2026-12-17 · Spoilers

Published 2026-12-17 by Andre; icon/first-watch, icon/repeat, Spoiler mode switch, Spoiler card, Spoiler row, Settings panel and Settings sheet read Current (Changelog rows: Design System `933:714`, App Screens `642:49593`, "Screens · 2026-12-17 · Spoilers", published by Andre the same day). Code: Batch 19, uncommitted. Notion "Spoilers: a first-watch mode for Guides, Explainers and Settings" (Design approved, Andre in chat, 2026-12-17: "Design approved, promote it to the library and App Screens"). Source: Explorations "✅ 32 · Spoilers", the approved board `1064:22794`.

- **Icons**: `icon/first-watch` (`927:718`), icon A, an eye with a filled sparkle in its corner; `icon/repeat` (`927:724`), lucide's repeat, for Rewatching. Both 2px round strokes on `foreground`, and in `tools/figma/icons.js`.
- **Guides & Up next**, new components:
  - **Spoiler mode switch** (`929:1121`), State: Ask, First watch, Rewatching × Size: Default 36, Large 44. `switch-track`, `segment-on`, `shadow-sm`.
  - **Spoiler card** (`930:1190`), Kind: Guide, Explainer × State: Ask, First watch, Rewatching, Seen. `muted` fill, `border` edge, `radius-xl`, `text-label` and `text-caption`; copy word for word from `locales/en.js` (`spoilers.*`).
  - **Spoiler row** (`931:1184`), First watch, Rewatching: the phone guide's quiet row with Change, at least 48 tall.
- **Settings panel** (`40:810`) and **Settings sheet** (`486:3750`) open with a Spoilers section: First watch / Rewatching, First watch chosen, and the `settings.spoilersHint` footnote.
- Variables and styles used: `foreground`, `muted-foreground`, `muted`, `border`, `switch-track`, `segment-on`, `radius-xl`, `radius-lg`, the spacing scale, `fs-label`; `text-label`, `text-caption`, `shadow-sm`. No new tokens.
- **App Screens** ("Screens · 2026-12-17 · Spoilers"), with instances swapped to the published components by key (the plugin API can't accept library updates):
  - desktop Guide pages, the Spoiler card right of the title: Thor (`17:2641` / `17:2876`) in First watch, naming Thor: Ragnarok and Avengers: Endgame; Guide complete (`77:7009` / `77:7439`) and Before Doomsday (`82:7456` / `97:7866`) in Seen;
  - Explainers, the card in Ask, right of the headline and lede on desktop (Every Spider-Man `626:27825` / `626:28385`, The Multiverse `580:26465` / `584:27208`) and under the lede on phones (`627:19295` / `627:19774`, `585:18027` / `586:18858`), with every chapter in its First watch text;
  - Settings (`16:5024` / `16:5152`) opens with Spoilers.
  - No fill overrides from this change. No phone Guide page or phone Settings frame exists, so the Spoiler row and the sheet's section aren't shown there. Before Doomsday Dark (`97:7866`) still shows an older 8-stop guide and the Every Spider-Man frames still name chapter 4 "What counts as the MCU": both predate this release.

## DS · 2026-12-15 · Filter chips on one line

Published 2026-12-15 by Andre; Context chip and Context chip menu read Current (Changelog row: Design System `917:714`). Code: Batch 18. Notion "Filter chips: keep the row on one line" (Andre in chat, 2026-12-15: "A then B"). Drawn after the push, since Andre waived the gate for it ("Waive it for this push").

- **Context chip** (`628:912`, App bar & navigation) gains **Kind = Folded** (`916:986`): "N filters" and `icon/chevron-down` at 14, 28 tall, full corners, `background` fill, `border` edge, `shadow-xs`. The desktop canvas folds its chips into it when they won't fit on one line before the Up next card.
- New component **Context chip menu** (`916:991`): the list the Folded chip opens, one row per filter with its ×; `popover`, `popover-ring`, `shadow-md`, `radius-md`, 264 wide.
- Several phases share one Kind = Filter chip, "Phases 4–6": no new variant, since Label carries it. Two examples beside the set show both (`916:1007`, `916:1036`).
- **App Screens**: unchanged. No desktop frame shows several phase chips or a row long enough to fold.

## DS · 2026-12-15 · Earth search row with its title

Published 2026-12-15 by Andre; Search suggestion reads Current (Changelog row: Design System `916:975`). Code: built in Batch 18 (Round 3 · B on Explorations "✅ 31 · Search", Andre in chat, 2026-12-15). Drawn after the push, at Andre's "Can you also start updating the Figma stuff that needed to be updated?" Notion "Search: what the empty box shows".

- **Search suggestion** (`41:759`, App bar & navigation) gains **Kind = Earth (no lane)**, Default and Active (`916:949`, `916:962`): an Earth with no lane on the Multiverse (838, 96283, 120703, the Void, the X-Men's, 1127) shows the poster of the one title it opens, with its reality's dot (`reality-visited`) on the corner, ringed in `popover` (`accent` when active), in a 32-wide thumb so its name lines up with the other Earths. Text, Count and X as the Earth kind. The set is 9 kinds wide; its section (`348:861`) widened to fit.
- The "More Earths" heading needs no library change: search group headings are text in the **Search suggestions** popover (`41:773`), not a part of their own.
- Round 3 · B's six local poster rows on Explorations "✅ 31 · Search" swap to the new kind after the publish.
- **App Screens**: unchanged (its search frames show typed results for "thor").

## DS · 2026-12-15 · Search rows

Published 2026-12-15 by Andre; Search suggestion reads Current (Changelog row: Design System `915:714`). Code: the search build (Batch 18), from the approved Round 2 on Explorations "✅ 31 · Search" (Andre in chat, 2026-12-15: "31. Search approved", then "Start the build"). Notion "Search: what the empty box shows" and "Search: find Explainers".

- **Search suggestion** (`41:759`, App bar & navigation) gains four kinds, each Default and Active: **Era** (an era or a Saga: its first title's poster, and a count), **Moment** (a turning point or Nexus event: its title's poster), **Earth** (its reality's dot, `reality-visited`, on a `muted` disc, and a count) and **Explainer** (two of its posters, the front one with a `popover` ring). The set is 8 kinds wide now; its section (`348:861`) widened to fit.
- Two switches on every row: **Count** (on by default; the count on Character, Actor, Era and Earth) and **X** (off by default; an `icon/close` at 16 in a 32 frame, last in the row). A recent pick in the empty box is any kind with Count off and X on.
- These replace the round's local Parts set on Explorations (`966:1053`, "Parts · Search row · Earths, eras, moments, Explainers and recents (local, this round only)"): after the publish, the approved board's rows on "✅ 31 · Search" were swapped for library instances.
- **Follow-up, not in the library yet:** Round 3 · B (Andre in chat, 2026-12-15: "Switch it to B"), built in Batch 18: an Earth with no lane shows the poster of the one title it opens, with its reality dot on the corner. The Earth kind still draws the dot only; the Earth-with-poster variant is a follow-up. So is the "More Earths" heading (`suggest.moreEarths`) that "earth" now shows. Both are listed on the approved board's "Changed in build" card.
- **App Screens**: unchanged. Its search frames (`19:3906` / `19:4033`) show typed results ("thor"), which look the same after this build; the empty box isn't drawn there.

## DS · 2026-12-15 · Explainer reading text

Published 2026-12-15 by Andre; Earth entry reads Current (Changelog row: Design System `910:1020`; App Screens row `632:48951`). App Screens took it the same day: the Earth entries in both explainers' eight frames show the gray blurb, 15px at 155% on phones. Andre in chat (2026-12-15), reviewing Every Spider-Man on a phone: the intro "somewhat tight", the chapter text "a bit spaced out, or maybe the font is a bit big", the aside "increase the line height", and "a dark grey as opposed to the current black"; then "This grey is fine, as long as it passes accessibility contrast" (5.5:1 Light, 7.6:1 Dark) and "Yes, update both". Notion "In depth: Every Spider-Man in the MCU", V6 Batch 18.

- **Earth entry**: the blurb is `muted-foreground`, and on Size=Phone it's 15px at 155%.
- **App Screens**: both explainers' phone frames (intro, chapter text, asides) and desktop frames (chapter text color).

## DS · 2026-12-15 · Every Spider-Man

Published 2026-12-15 by Andre; Earth index group reads Current (Changelog row: Design System `905:1108`; App Screens row `627:48674`). Andre in chat (2026-12-15): "Approved, go build" on the Every Spider-Man board (Explorations, ✅ 29 · Every Spider-Man, Option C) and "Yes, do it now" for the library. Notion "In depth: Every Spider-Man in the MCU", V6 Batch 18.

- **Earth index group** (`905:1105`, Guides & Up next, its own section `905:1053`): new. Device = Desktop, Phone, with a Count property. Code: `src/app/explainer.tsx`, TitleIndex.
- **App Screens**: Explainer · Every Spider-Man in the MCU, desktop and phone, Light and Dark (`626:27825`, `626:28385`, `627:19295`, `627:19774`), built from the approved board with library instances only. Its twelve hero groups are Earth index group instances. Guides with Explainers, desktop and phone, shows the Every Spider-Man tile before The Multiverse, as in the app. `tools/figma/screens.json` lists the two new screens.

## Screens · 2026-12-14 · Explainers section

App Screens only, no publish (Changelog row: App Screens `615:283`): no component, variable or style changed. Andre in chat (2026-12-14): "Yes, reorganize both files. Create a subthread V6 – Explainers and cover that there." The explainer series is grouped apart from feature work.

- **Desktop** (`0:1`): a new **Explainers** section (`614:28098`) right of Guides holds The Multiverse, explained (`580:26465` / `584:27208`). Guides (`254:15724`) keeps the Guides page, the guide pages, Guides with Explainers and Collections, and is fitted to them.
- **Phone** (`1:2`): a new **Explainers** section (`614:47045`) right of Guides holds `585:18027` / `586:18858`. Guides (`574:16841`) is fitted, and Settings & About (`254:21454`) moved right to make room.
- Frames moved only: nothing redrawn, node ids unchanged, so `tools/figma/screens.json` still matches.
- **Explorations** (not a library file, noted here because it moved with this change): a `----` line page (`944:949`) and an **EXPLAINERS** divider page (`944:950`) now sit below the feature rounds and above the Archive divider, and `✅ 17 · Multiverse explainer` (`459:2058`) moved under them.

## DS · 2026-12-14 · Explainer hover states and spacing

Published 2026-12-14 by Andre (Changelog rows: Design System `887:1034`, App Screens `607:47104`). Code: the Multiverse explainer build (Batch 16), after Andre's review of it in chat (2026-12-14): "more clear hover states on some of the new elements: Posters, table of contents", "the rest feels a bit too crammed", "Table of contents on mobile looks big", "The spacement on the vertical timeline feels off", then "These are approved, update everything and ship it". Notion "A multiverse explainer guide".

- **Rounded poster** becomes a set (`887:999`): State=Rest is the old component (`850:885`, same key, so every instance stays linked) and State=Hover adds `elevation-card-hover`. In code the poster also rises 4px wherever it opens something, still under Reduce motion. The library draws hover states for the first time here; everything else is still rest only.
- **Explainer tile** becomes a set (`887:1010`): State=Rest (`850:999`) and State=Hover (the poster's Hover, the title in `brand-text`).
- **Explainer contents row** (`887:1033`, in its own section `887:1011`): new. Size=Desktop in State Rest and Hover (a `muted` row reaching 12 past the column, number and title in `brand-text`, a down arrow) and Size=Phone in Rest (semibold body size, 40 to spare on the right); Number, Title and Divider properties.
- **Earth entry** (`851:1097`): padding 40 on desktop (was 28) and 32 on phones (was 24), phone gap 20 (was 16); key characters 12 below the text, 10 apart.
- **Era spine** Device=Phone (`853:967`): one 36px row per era and turning point and 28px per branch, so the gaps are even; the trunk ends on the first and last rows; the sagas sit lower and wider apart. 825 tall (was 700).
- No variable or style changed.
- **App Screens**: the four explainer screens get more room after the Era spine and around the pull quote, a narrower quote on desktop (514 wide, was 649), and more room above the glimpse groups and the poster grid. After the publish they took the library: each contents list is five Explainer contents row instances (Divider off on the last), and the 24 Earth entries, 4 Era spines and the Guides screens' 6 Explainer tiles moved to this version. No frame moved.

## DS · 2026-12-14 · Turning points in Details

Published 2026-12-14 by Andre; Moment row, Details panel and Details sheet read
Current (Changelog row: Design System `883:4320`).

- **What changed:** new component **Moment row** (`883:1002`); Details panel and
  Details sheet gain a Moments switch, off by default.
- **Ticket:** Notion "Turning points in Details: link a title's turning points
  from its Details panel and sheet" (V6).

## DS · 2026-12-14 · Motion gets its own page

Documentation only, no publish (Changelog row: Design System `872:772`): no component, variable or style changed. Andre asked for the motion tokens in the Design System on 2026-12-14. Notion "Motion pass build: the landing intro, motion tokens and four transitions" (V6 Batch 13).

- **Motion page** (`872:712`), a new Foundations page after Elevation. The Motion frame (`810:708`) moved there from the Layout page, keeping its node id. It now shows the shipped `hold-intro`, 1750ms (it said 1000ms, from before Andre's review), large curve cards (`872:713`) and eight Rules for how the tokens combine into a sequence (`872:747`).
- The landing's own timeline isn't in the Design System: it lives in code and on the approved board, Explorations "✅ 26 · Motion pass" (`902:630`, with its Changed in build card `903:630`).
- **App Screens**: unchanged.

## DS · 2026-12-14 · Character portraits and the Explainer promo

Published 2026-12-14 by Andre (Changelog row: Design System `876:1161`). Code: the Multiverse explainer build (Batch 16). Andre in chat (2026-12-14): "characters should have their portraits in. Please update Figma as well", and on the Explainer promo (B2): "let's build it, but not use it right now". Notion "A multiverse explainer guide" (V6).

- **Character link** (`850:966`): the face shows the character's portrait (an image fill, from TMDB in the build) in a 2 px ring of their color, as the Cast row draws it. A new **Show initials** property (off by default) brings back the initials on the character color when there's no portrait, as the app's `Portrait` falls back. It reaches every Earth entry and Earth glimpse.
- **Explainer promo** (`876:1160`, Size Desktop/Phone, in its own section `876:1111`): new. The B2 hero from Round 5 with Andre's revisions: the Guide promo's slot on the neutral `muted` background, 440 tall on desktop and 560 on phones, a `brand` kicker (13 Semi Bold, uppercase), an Instrument Serif title, the blurb, Button lg "Read the explainer" with 24 side padding, and three Rounded posters. Built behind a switch, off until a few weeks after Doomsday.
- No variable or style changed.
- **App Screens** (Screens · 2026-12-14 · Character portraits, row `599:47890`): the four explainer screens' Earth entries and Earth glimpses moved to this version, and each of their 100 Character links shows its character's portrait in a ring of their color. No frame moved or changed size.

## DS · 2026-12-14 · Rounded posters get an edge

Published 2026-12-14 by Andre; Rounded poster reads Current (Changelog row: Design System `864:1004`). No code ships with it. Andre on the App Screens frame Guides · with Explainers — Dark (2026-12-14): "We might need a subtle grey outline around the Explainer posters here on dark mode". Notion "A multiverse explainer guide" (V6).

- **Rounded poster** (`850:885`): a 1 px inside stroke bound to `border`, so a dark poster doesn't melt into the Dark page; faint in Light. It reaches every poster built on it: Explainer tile, Explainer card (Large and Small), Earth entry, Earth index item and Phone Earth index row. Its description says so.
- No variable or style changed.
- **App Screens**: no frame changes; the edge came through the instances (checked on Guides · with Explainers — Dark, `572:24771`).

## DS · 2026-12-14 · Explainer posters keep their shape

Published 2026-12-14 by Andre; both components read Current (Changelog rows: Design System `861:992`, App Screens `587:46938`). No code ships with it. Found on 2026-12-14 while drawing the App Screens frames for DS · 2026-12-13 · Multiverse explainer (Notion "A multiverse explainer guide", V6).

- **Explainer tile** (`850:999`): the art poster fills the tile's width and keeps its 2:3 ratio, so the phone tile (171 wide) gets a 171 × 256.5 poster instead of the fixed 268-wide one. A layer inside an instance can't be resized, so only the component can fix it.
- **Poster outside the catalog** (`850:988`): the poster keeps its 2:3 ratio at any width (the phone grid's 108-wide posters).
- No variable or style changed.
- **App Screens** (Screens · 2026-12-14 · Multiverse explainer): the Explainer tiles and outside-catalog posters took the update, so every Guides and Explainer screen is now the board's height. One leftover override on the phone Guides tile's poster was cleared, and the phone "More explainers" tile titles were set to the board's 22.

## DS · 2026-12-13 · Multiverse explainer

Published 2026-12-14 by Andre; the eleven components read Current (Changelog rows: Design System `853:1068`, App Screens `587:46938`). No code ships with it; the explainer build follows. Notion "A multiverse explainer guide" (V6): Design approved by Andre in chat ("Pages are approved, let's build them"), board "✅ Multiverse explainer · approved" in Explorations (`852:10449`); Library go-ahead in chat ("Yes, start Library").

- **Guides & Up next page**: eleven new components, each in its own section, with descriptions that say "Code: not built yet (the Multiverse explainer build)":
  - **Rounded poster** (`850:885`): the catalog Poster in a radius-md clip with shadow-md; the poster scales with the instance.
  - **Character link** (`850:966`): a character's initials, name and "10 titles · 3 realities", which opens their Character panel.
  - **Back link** (`850:977`): a red chevron and the page it returns to, with no side padding.
  - **Poster outside the catalog** (`850:988`): a poster for a Marvel film outside the MCU, with its studio and year; not a link.
  - **Explainer tile** (`850:999`) and **Explainer card** (`850:1040`, Size Large/Small): an explainer on the Guides page and under "More explainers", with its reading time in red.
  - **Earth index item** (`851:891`) and **Phone Earth index row** (`851:972`): the hero's index of Earths on desktop and on phones.
  - **Earth glimpse** (`851:988`): an Earth with no films or shows of its own, with how we see it, up to two Character links and the title it's seen in.
  - **Earth entry** (`851:1097`, Size Desktop/Phone): an Earth with films and shows of its own, with KEY CHARACTERS (up to four Character links) or a note, and three catalog posters.
  - **Era spine** (`853:1061`, Device Desktop/Phone): the Sacred Timeline cut into the seven Story eras and their turning points, the Earths branching in 2024, and the Sagas by release date.
- No variable or style changed. The Collections page uses the existing Shelf header eyebrow.
- **App Screens** (Screens · 2026-12-14 · Multiverse explainer): six new screens, Light and Dark, copied from the approved board with library instances only. Desktop, in the Guides section: Guides with Explainers (`572:24438` / `572:24771`), Collections (`577:24953` / `577:25803`) and The Multiverse, explained (`580:26465` / `584:27208`); the section grew and Settings & About moved down. Phone, in a new Guides section (`574:16841`): `575:16841` / `575:17189`, `579:17249` / `579:17730` and `585:18027` / `586:18858`. The twelve Marvel films outside the MCU carry their TMDB posters, uploaded to App Screens. The screens check is clean (no local, retired or missing components on 62 Desktop and 67 Phone frames); the only fill overrides are data (character faces, TMDB posters). The tile and outside-catalog posters took DS · 2026-12-14 · Explainer posters keep their shape, after which every screen matches the board's height. The new frames aren't in `tools/figma/screens.json` yet.

## DS · 2026-12-13 · Guide destination Stacked retired

Published 2026-12-13 (Changelog rows: Design System `841:712`, App Screens `563:2`). No code ships with it. Notion "Figma ⇄ code: the 24 older component differences from before Batch 12" (the retirement, Andre: "Yes, retire it") and "Spatial card: a Story year option, to match the canvas cards in Story order" (V6 Batch 13), folded into one release.

- **Guide destination** (`192:1614`): Placement = Stacked retired. Its two variants (`192:1599`, `192:1600`) were deleted, leaving State × Set apart; the app draws only Set apart (`GuideDestApart`), and phones use Phone guide destination. No App Screens frame used Stacked. The one board that did, Explorations "✅ 14 · Findability 18" (frame `416:9626`, "Guide · B · v2 · Guide page, Where it leads on top (as today) · desktop V6"), had its instance `416:9743` detached first (now frame `830:20121`), so the approved board looks the same and shows no missing-component warning. Nothing else on that board changed.
- **Spatial card** (`14:59`): a **Story year** property (off by default), as the app's canvas cards show in Story order (`CardText`, facet `story`; `StoryYear`): the hourglass at 75% and the story year ("2010", "1260 BC–1896", "Outside time"), both 9.5px (`text-card-micro`) in `muted-foreground`, 4px apart. Turn it on with Year off and type the story year. The Selected variant's year now follows the Year property, like the other variants. An example of the Selected card in Story order sits beside the set (`839:734`).
- **App Screens** (Screens · 2026-12-13 · Guide destination Stacked retired): took it on both pages (272 Desktop and 132 Phone Spatial cards, 2 Guide destinations; overrides kept). The frames drawn in Story order turn Story year on with each title's story label from the app: Desktop, The Multiverse and its wayfinding, First visit · 0 Welcome and Follow the thread (56 cards); Phone, Connections · Story order (direction A), every Lanes frame, the Story order lens and the First visit frames (100 cards). Three cards now show the app's story year: Follow the thread's Spider-Man: Homecoming (2017 → 2016) and Black Panther (2018 → 2016), and the phone Lanes Guide frames' Captain America: The First Avenger (2011 → 1943–1945). Frames drawn in Release order or Title (A–Z) keep the year. The screens check is clean (117 frames).
- **The check** (`tools/figma/components.json`): a second Selected entry, "Spatial card · Ring=Selected, Story order", reads that example against the app in Story order; Spatial card agrees in both orders (53 of 54 agree; Band label can't be captured).

## DS · 2026-12-13 · Older components match the app

Published 2026-12-13 (Changelog rows: Design System `831:1243`, App Screens `555:46917`). No code ships with it. Notion "Figma ⇄ code: the 24 older component differences from before Batch 12" (V6 Batch 13). The components check had listed 22 components that differed from the app since before Batch 12 (the 24 in the ticket's title counted Phone title row twice by mistake).

- **Guide destination** (`192:1614`, all four variants) and **Phone guide destination** (`192:1629`): the app's **Mark seen** button beside the Watchlist button (outline, `button-outline` on `input`, `icon/seen`), as `TitleStatusActions` draws it; the phone pair share the row, and the phone card's corners are 16px.
- **First visit welcome** and **About dialog**, Device = Phone (`300:1100`, `119:825`): the phone's text sizes (12, 13, 15, 16 and 20 become 13.5, 14.625, 15.75, 18 and 22.5), 16px top corners, a 1px `border` along the top, the sheet's × as text (22.5px medium, as the app's sheet draws it) and the app's spacing. **About dialog** (both devices) says "Version 6 · December 2026".
- **Count pill**, Style = Phone (`538:5445`, `538:5448`): the phone's text size (14.625) and spacing (11.25 × 2.25 padding, 9 gap).
- **Title count** (`20:35`): 8px corners (`radius-md`). **Context chip**, Kind = Filter (`628:898`): `shadow-xs`, as the outline button. **Zoom control**, Style = Plain (`414:671`): 28 tall. **Guide about**, Device = Desktop (`550:1598`): the heading is 15px at 145%. **Phone guide promo** (`167:815`): 16px corners. **Guide destination**, Set apart: the card's corners are 14px.
- **App Screens** (Screens · 2026-12-13 · Older components match the app): took it on both pages, 53 Phone and 86 Desktop instances swapped, overrides kept; the phone About and First visit sheets sit on the frame's bottom edge again at their new heights. The components check agrees on 52 of 53 (15 with known differences only; Band label can't be captured) and the screens check is clean (117 frames).
- **The check** (`tools/figma/`): several entries pointed at a state their component doesn't draw, and now point at the right one (List header in Release order, Zoom control's Plain style, Title count in the Titles list, the Selected card in Release order, the Complete guides fully seen, Set apart's card). The Stacked Guide destination's row came out, since the app no longer draws that placement (retired in the next release). The phone guide promo's 9.5px "Dec 18" chip is an app fix with its own ticket (Notion "Phone guide promo: the 'Dec 18' chip is 9.5px, below the type floor"). Same-look differences are now listed as `known`, each with its reason, and `components-check.mjs` reports them apart. Band label still can't be captured.

## DS · 2026-12-13 · Motion

Documentation only, no publish (Changelog row: Design System `811:708`): no component, variable or style changed. The Notion ticket "Motion pass build: the landing intro, motion tokens and four transitions" (V6 Batch 13), from the Design ticket "Motion pass: a landing intro and one motion language across the app".

- **Layout page** (moved to its own Motion page on 2026-12-14): a new **Motion** frame (`810:708`) records the motion tokens (seven durations, four curves, `stagger-step`, `hold-intro`), since Figma has no motion variables. The code names them in `src/index.css` (`@theme`) and `window.MCU_MOTION`; `docs/design-tokens.md`, "Motion".
- **App Screens**: unchanged (motion doesn't show in a still frame).

## Screens · 2026-12-13 · Artboard outlines

App Screens row `567:42588`. Every Light frame has a 1 px outline in the border
color, outside its edge; Dark frames have none. Notion "Figma: a border outline
on every light-theme artboard in Explorations and App Screens" (V6 Batch 13).

## DS · 2026-12-13 · Turning point Nexus

Published 2026-12-13 by Andre; Turning point reads Current. App Screens took the update: 8 Turning point instances swapped, and the Nexus switch is on for "The multiverse opens · 2024" in The Multiverse and its wayfinding frames, Light and Dark (`526:24010`, `526:24033`, `526:24056`, `526:24079`), each pill kept centered where it was (Changelog row: Design System `818:952`). No code ships with it. Item 2 of the Notion ticket "Figma ⇄ code after Batch 12", with Andre's go-ahead in chat on 2026-12-13.

- **Turning point** (`780:909`): a **Nexus** switch, off by default. Turned on, it shows the **Nexus glyph** (`788:916`, 12px, in `reality-whatif`) 6px before the label, as the app's "The multiverse opens · 2024" pill does, because that turning point is Loki season 1's Nexus event.

## DS · 2026-12-13 · Phone title row wraps

Published 2026-12-13 by Andre; both components read Current, and App Screens took the update: 70 Phone instances swapped, overrides kept (Changelog row: Design System `814:903`). No code ships with it. Found while App Screens took DS · 2026-12-13 · Figma ⇄ code after Batch 12.

- **Phone title row** (`63:691`): the meta line wraps as the app's does (7px × 4.5px gap, filling the text column). The Story year's dot and year are now separate items, so a long year moves to the next line and leaves the dot at the end of the first (Eyes of Wakanda's "1260 BC–1896", or a row with a Reality tag). **Phone title row · swiped** (`484:805`) follows.

## DS · 2026-12-13 · Figma ⇄ code after Batch 12

Published 2026-12-13 by Andre; every component and both new variables read Current (Changelog rows: Design System `809:826`, App Screens `546:2`). No code ships with it. The Notion ticket "Figma ⇄ code after Batch 12", from the Reconcile step on the Design tickets "Story eras" and "Nexus events" (V6 Batch 12).

- **Variables**, Color collection: `thread-merged` (alias of `muted-foreground` in both modes, stroke) and `thread-merged-rest` (40% / 45%, opacity), the Multiverse's merged lines. They were in `src/index.css` and missing from Figma.
- **Era header** (`779:819`), **Phone era header** (`779:824`), **Saga row** (`779:829`) and **Phone saga row** (`779:832`) take the app's line heights, gap and padding (85, 79, 71 and 75 px tall, as measured in the app).
- **Phone title row** (`63:691`): the Story order year, a dot, an 11px hourglass and the year in `dim` at 14.6 / 400, on all three variants, behind a new **Story year** property that is on by default. **Phone title row · swiped** (`484:805`) follows, since it nests it.
- **App Screens** (`Screens · 2026-12-13 · Figma ⇄ code after Batch 12`, row `546:2`): the Thor Guide page and Guide complete frames, Light and Dark (`17:2641`, `17:2876`, `77:7009`, `77:7439`), take the app's stop lines ("Phase 1 · Set in 2010", one reason line) and an About this guide instance. The Multiverse and its wayfinding frames, Light and Dark (`238:14712`, `238:15085`, `269:15707`, `269:15926`), get the Outside time edge cue ("1 title above") and Endgame's "the 2012 Loki escapes" bridge, landing on Loki season 1's left third, with its Nexus note. `tools/figma/screens.json` allows those frames' drawn canvas, and says why. App Screens took the update on both pages: 74 Phone and 12 Desktop instances of the six published components were swapped to the new copy, overrides kept. All ten Phone frames with title rows are in Story order, so the Story year stays on, and each row shows its title's own year from the catalog.

## DS · 2026-12-12 · Nexus events

Published 2026-12-13 by Andre; all fourteen components read Current (Changelog rows: Design System `791:4725`, App Screens `536:40600`). Ships with V6 Batch 12. The Library stage of Notion "Nexus events: build the approved design" (from the Design ticket "Nexus events"; Figma Explorations 25 · Nexus events, Round 2 · v3, `768:1528`).

- **New, App bar & navigation**, section "Nexus event" (`788:907`):
  - **Nexus glyph** (`788:916`): 12px, a line with a branch curving off it and the dot where it leaves; its parts scale with it.
  - **Nexus seal** (`788:941`, Size 22, 18, 16 × Lane Outside time, What If…?): the lane's reality-* color, a 1.5px on-image-base ring, the glyph in on-image. 22 on the desktop canvas at the card's edge, 18 on phones (44 tap target), 16 in a poster corner.
  - **Nexus note** (`788:952`, Lane): the bridge's label, the glyph first, text-caption in the lane's color; its description covers the clearing behind every lane name and note.
  - **Nexus card** (`788:1027`, Kind: Click to follow, Tap to follow, Turning point, Lane note): the Turning point card's layout with the two posters 10px apart, the glyph heading, the sentence, "A → B", the naming line and the follow line.
- **New, Details & thread**, section "Nexus row" (`790:867`): **Nexus row** (`790:905`, Kind: Event, Lane note × Device: Desktop, Phone), "Nexus event · 2012", the sentence and "Leads to Loki ›".
- **A Nexus switch**, the 16px seal in the poster's free corner, off by default: **List row** (`16:61`), **Phone title row** (`63:691`), **Character card** (`81:729`, bottom left, over the poster's edge), **Guide stop** (`45:670`), **Phone guide stop** (`64:704`), **Up next** (`20:51`) and **Panel row** (`577:890`, 2px in).
- **Details panel** (`19:104`) and **Details sheet** (`37:801`): a Nexus switch showing the Nexus row 14px under the synopsis. The panel's `head` and `scroll` frames are auto-layout now (scores and fact grouped 10 apart, the rest 14), so the row pushes the sections down; every position is unchanged with the switch off.
- **App Screens** (`Screens · 2026-12-13 · Nexus events`, row `536:40600`): took the update on both pages, every top-level library instance on an outdated copy swapped to the published copy with its overrides kept. The Nexus switch is on, with the 16px seal, for the Up next with Loki in both Character lens frames (`419:22520`, `419:23136`; Lane What If…?), the seven Endgame and Loki guide stops (`17:2836`, `17:2886`, `77:7019`, `77:7449`, `101:8142`, `101:8162`, `97:7875`) and the phone Guide sheet's Endgame and Loki Panel rows (in `368:11271`, `370:14494`). The Multiverse Light and Dark (`238:14712`, `238:15085`) and its wayfinding frames (`269:15707`, `269:15926`): the 22px What If…? seal at Loki season 1's bottom, right third, the bridge leaving from it, and the Nexus note in place of the plain label; the wayfinding frames' hovered Bridge card is now the Nexus card (Click to follow) with Loki season 1's event. The Character lens Multiverse frames (`419:20686`, `419:21304`) draw no bridges, so they get no seal. No instance overrides its component's fills.

## Screens · 2026-12-12 · A cast member's trail on phones

App Screens row `519:16129`. New pair, Character trail (`518:15667`,
`518:16073`): Thunderbolts* › Ava Starr. Notion "A character from the cast opens
the same view everywhere" (V6 Batch 12).

## DS · 2026-12-12 · Story eras heights

Published 2026-12-12 by Andre; all four components read Current (Changelog row: Design System `783:700`). Ships with V6 Batch 12. Found while App Screens took DS · 2026-12-12 · Story eras.

- **Era header** (`779:819`), **Phone era header** (`779:824`), **Saga row** (`779:829`) and **Phone saga row** (`779:832`) hug their height. They were fixed at the first line's height, so the years (and a Saga's sub line) ran over the row below.

## DS · 2026-12-12 · Story eras

Published 2026-12-12 by Andre; all 14 components read Current (Changelog row: Design System `780:3991`). Ships with V6 Batch 12. The Library stage of Notion "Story eras: build the approved design" (from the Design ticket "Story eras and Sagas"; Figma Explorations ✅ 21 · Story eras, board `740:3063`).

- **New, Lists & rows**, section "Era header · Saga row" (`779:811`):
  - **Era header** (`779:819`) and **Phone era header** (`779:824`): an era's name and seen count, its years on a second line (Label, Count, Years).
  - **Saga row** (`779:829`) and **Phone saga row** (`779:832`): a Saga's name over "Phases 1–3 · 23 titles", a rule above (Name, Sub). The name is text-title (20), not the board's 24, the nearest role.
- **New, App bar & navigation**, section "Era label · Turning point" (`780:900`):
  - **Era label** (`780:906`): an era's name and years, pinned on the Multiverse; its description covers the spans and lines behind the canvas.
  - **Turning point** (`780:909`): "The Snap · 2018" with an (i).
  - **Turning point card** (`780:914`): the Reality card's layout at radius-md.
- **Time bar** (`404:1028`, all three variants): a tick at each era's start; era names where their segment holds them (First heroes, Assembled, Divided, The Multiverse), foreground 85% Medium 12 (the board's 11; the app's floor is 12); the readout "2024 · The Multiverse".
- **Time bar · Phone** (`612:1198`): a year readout, "1943–1945 · First heroes", at Doomsday's size and line. The library had none; the build always had it. The bottom row now takes the eras' start years: Before 2012, 2016, 2018, 2024, 2028.
- **Time bar · Phone · Stretch** (`613:1039`): the window's year takes its era ("2010 · First heroes"), 12 on Doomsday's line; Doomsday hides where the readout reaches it.
- **Filters panel** (`38:797`) and **Filter sheet** (`36:705`): When's phase buttons become a Phase menu and an Era menu (Select trigger, stacked). The hint now reads "phase, era, and whether it's out".
- **Phase header** (`16:87`) and **Phone phase header** (`63:642`): Phase 7 is numbered (the examples read "Phase 7").
- **App Screens:** after the publish, the Multiverse, Titles (Story order and Release date), Filters and phone Connections frames take the update. The eras on the canvas are added as instances.

## DS · 2026-12-08 · Toast photo slot

Published; Toast reads Current (checked 2026-12-26; Changelog row: Design System `768:3981`). Shipped with V6 Batch 11. Found by the Batch 11 Figma gate: the app's toast slot went square with the round photo, and the library still drew the oval.

- **Toast** (`676:739`), **Kind = Left a character, Device = Phone** (`694:1225`): the photo (`694:1234`) was 32 × 36 at radius 16, an oval. It is now 36 × 36 at radius 18, round, as the app draws it: a square `size-8` slot (36 at the phone's 112.5%, `rounded-md`, clipped) with the round photo filling it (`src/app/celebrate.tsx`, `mt-ic`).
- **Kind = Left a guide, Device = Phone** (`676:738`): the same slot holds the 32px guide art, centered. The guide art (`676:730`, 32 × 36 at radius 9) is now 32 × 32 at radius 11.25 inside a new 36 × 36 `slot` frame (`768:3744`, radius 9, clipped), so the name starts where the app's does.
- **Desktop** variants already match: a 32 slot, the photo 32 round and the guide art 32. **Mark** keeps its 32 × 2rem icon in both, as the app does. Measured on the dev server at 8126, 390 wide (an 18px root).
- **App Screens:** the four phone Toast instances (Connections · Lanes, left Before Doomsday / Thor's titles, the toast, Light and Dark: `442:13430`, `442:13461`, `442:13491`, `442:13522`) take it when the update is accepted. They carry no overrides, so nothing is lost. No frame to redraw.
- **Ticket:** Notion "Toasts: the X stays beside a long name on phones, and every toast has a less rounded corner" (Batch 11).

## DS · 2026-12-08 · Toast corners

Published 2026-12-08 by Andre (Changelog row: Design System `755:4172`); App Screens took it once he accepted the update: all eight Toast instances read the lg corner (10 desktop, 11.25 phone), with no fill overrides. Ships with V6 Batch 11.

- **Toast** (`676:739`, all six variants): corner `radius-xl` (14; 15.8 on phones) to `radius-lg` (10; 11.25 on phones), the docked card's corner. The desktop variants bind `radius-lg`; the phone variants keep the scaled number, as before.
- **Description:** a long name takes the room beside the icon and the ×, and runs to two lines on phones rather than pushing the × to a row of its own. The library already drew it that way; the app had drifted (`celebrate.tsx`).
- **App Screens:** eight Toast instances take the new corner when the update is accepted after the publish: Desktop "Search · left Before Doomsday, the toast" and "Search · left Thor's titles, the toast" (Light and Dark, `441:37260`, `441:37719`, `441:38178`, `441:38636`) and Phone "Connections · Lanes, left Before Doomsday, the toast" and "… left Thor's titles, the toast" (Light and Dark, `442:13430`, `442:13461`, `442:13491`, `442:13522`). No frame to redraw.
- **Ticket:** Notion "Toasts: the X stays beside a long name on phones, and every toast has a less rounded corner" (Batch 11). Andre, 2026-12-08, in chat: "Also they should all have a less bubbly rounded corner".

## DS · 2026-12-08 · Character panel catches up

Published 2026-12-08 by Andre ("Done, check it"); Character panel read Current, and App Screens took it (Changelog row: Design System `751:755`). The figma-components check then found one difference of this release's own: the guide row's › was 20 semibold, and the app draws it 20 regular. It is fixed in both variants. Andre published that fix in a second pass the same day, and App Screens took it: all four instances draw › at 20 regular. Ticket: Notion "Library: the desktop Character panel catches up with the app (kicker, count line, Shares the most titles with)" (Design, V6). It comes from the Figma ⇄ code check at the Character lens Reconcile, 2026-12-07. Measured against the app at 8126, 1440 × 900 and 375 × 812, in English and Portuguese.

- **Character panel** (`616:919`, both Platform variants, `551:3882` and `616:778`), changed in place so instance overrides keep their layers:
  - **Header:** the kicker "Character" (text-label semibold, uppercase, tracking 4%, muted) over the name, then the count line "11 titles · 2 realities" under "Played by …" (text-label, muted; the realities part shows only past one). The name takes 125% leading and -2.5% tracking, and "Played by" moves from text-caption to text-label. The photo sits 20 from the text, and 40 stays clear on the right for the ×, which now sits over the header's right end.
  - **Shares the most titles with:** up to six chips with counts instead of one line (32 tall, full corners, border, 12 sides, 6 gap; the name in text-label, the count muted; they wrap 8 apart).
  - **In these guides:** the app's bordered row (guide art 30, the name in body medium, ›) instead of a line of text.
  - **Layout:** sections sit 24 apart (padding 24, and 32 at the bottom), with text-body semibold headings 8 above their content (12 above the appearances).
  - **Example:** Thor, as the app shows him. The description gives the Portuguese strings.
- **App Screens:** the four instances took the update: "Character lens · Thor, panel on arrival" (Light `419:19792`, Dark `419:20522`) and the two phone Connections sheets (`368:11128`, `370:14192`). Their earlier text overrides match the new text, so the styles came through, and Thor's photo is kept.
- **figma-components check** (run on a scratch copy of `tools/figma/components.json` with two entries for the panel, `characters/thor`, `.c-panel`; the repo's list has none):
  - Desktop differs only where expected. The component draws the drawer's card fill, its border and its ×, which the app puts on `.drawer`. The capture also seeds Thor as seen, so `phase` and `seen-foreground` show only in the app.
  - Phone needs `keepDialog`, and it matches at the phone's 112.5% (27 / 36 padding, 14.6 / 15.8 / 22.5 type).

## DS · 2026-12-08 · Retire the phone Character card

Published 2026-12-08 by Andre, after one fix: the grabber variant, once out of the set, kept a Realities property no layer used ("Invalid asset: Unused properties"), and its reality row now uses it. Character card and both retired components read Current; the published Character card offers only Device = Desktop. Ticket: Notion "Condensed guide stepper: the title is cut off" (Batch 10). Andre, 2026-12-07, in chat: "I am still seeing ... in some places" (App Screens' Character pinned frames still showed the phone card's ⋯ and a cut title; they moved to the Dock card under Dock titles), then "Yes, retire them".

- **Character card** (`81:729`): the two Phone variants (Device = Phone, Grabber Off `81:728` and On `550:1431`) leave the set for the Lists & rows page's Retired section, as "Retired / Character card · Phone" and "… · Phone, grabber". Their keys are unchanged, so a file that still uses them keeps working. Phones draw the Dock card (Kind = Character, and Character condensed on short phones). The set keeps Device = Desktop, and its description no longer describes a phone card. Desktop doesn't change.
- **App Screens:** no change; no frame uses the Phone variants since Dock titles.

## DS · 2026-12-07 · Phone time bar and lanes

Published 2026-12-07 by Andre; all five read Current, and App Screens took the update (Changelog row: Design System `724:900`). Batch 10's phone tickets, built in V6 - Multiverse (Mobile), all approved by Andre.

- **Changed:** descriptions only, with no visual change:
  - **Time bar · Phone** (`612:1198`): the hold stretches the bar on the full timeline only. With a character pinned or a guide open, the bar only drags (window, year, snap, settle), with no stretch and no canvas zoom. Notion "Phone time bar: a hold expands it only on the full timeline (pinned character and guide stay drag-only)".
  - **Time bar · Phone · Stretch** (`613:1039`): the left edge zone is measured from the lane names' right edge. It starts 16 pt right of the names, over the track, and reaches full speed 32 pt into them. The state shows on the full timeline only. Notion "Phone time bar, held: the left edge's scroll-back starts at the lane names' edge".
  - **Lane label** (`404:850`): on phones, once the zoom rests below the reading zoom, the lanes spread apart to keep the reading zoom's spacing: each name about 35 pt under the cards above and 10 over its own (about 25 and 10 with the time bar held), and the camera glides to hold the middle of the screen. Zooming back in closes the gap. Notion "Phone lanes, zoomed out: a lane's name runs into the cards of the lane above" (Andre: "Spread lanes apart").
  - **Visit mark** (`405:929`): on phones, a mark fades while a lane's name covers it (150 ms; none with Reduce Motion), and comes back once they part. Notion "Phone lanes, zoomed out: a visit mark fades while a lane's name sits over it".
  - **Count pill** (`405:871`): a note that the app's phone pill now has the even padding Style = Phone already draws (about 12 px before the count, 14 px after the chevron's ink). Notion "Phone count pill: even padding after the chevron".
- **App Screens:** nothing to redraw; take the update after the publish. The held frames (`368:10475`, `370:13668`) are on the full timeline. The phone lanes frames show the reading zoom (cards 141 × 274, about 83%), where the spread hasn't started. No frame shows a lane name over a visit mark: the frames with visit marks are the direction A era rows, which have no lane names. The phone frames' count pills are instances of the component, which already has the even padding: at 390 wide the app now measures 12.3 px before the count and 10 px after the chevron's box, against Figma's 12 and 9.
- **Tickets with nothing in Figma:** the phone tap-zoom ticket (a tap on a card while zoomed out eases the camera in: a camera move, with no component or frame).

## DS · 2026-12-07 · Dock titles

Published 2026-12-07 by Andre, in three passes the same day: the release; a description-only republish of Character card and Dock card, because App Screens had kept stale copies after two Update alls; then Dock card (× pinned right, which the short-phone frame showed) with Phone nav bar (below). All read Current. App Screens took each: its Character card, Up next and Dock card instances are on the new copies (icon ×, two-line titles), with no override holding the old look, and all 45 Connections nav bars draw the brand icon. Ticket: Notion "Condensed guide stepper: the title is cut off" (Batch 10). Approved by Andre in chat, 2026-12-07: Explorations 24, Round 2 · B v2, with his edits (no number between ‹ ›, the kicker kept, the icon sizes) and "make sure the other steppers are updated too".

- **Dock card** (`611:937`):
  - Character and Guide: the title takes up to two lines, and the card grows a line when it wraps. Up next keeps one line.
  - All three: the × icon has a 1.25 stroke.
  - **New variant:** Kind = Character condensed (`717:857`), the pinned character on short phones with the time bar. The kicker (name · position) sits over a two-line title. ‹ › sit under × in the corner, with no number between them. About 78 tall.
- **Guide dock** (`490:888`): every variant's × is the 16 px icon instead of the "×" glyph. On Desktop the title takes two lines (it was drawn as one line; the app has wrapped it since 2026-11-24), and the component now uses auto layout so it grows.
- **Character card** (`81:729`) and **Up next** (`20:51`): × is the 16 px icon instead of the glyph, as in the app now.
- **Phone nav bar** (`295:780`): in View = Connections the active icon is `brand`, like its label (it was `muted-foreground`; Andre, 2026-12-07: "the Connections icon should be red"). Titles and Guides were already right.
- **App Screens:** the phone frames' docks hold short titles (Thor, Iron Man), so they change only in the × stroke. New short-phone frame (375 × 667) with the condensed card. Character pinned (Titles) and Character pinned, Connections (Light and Dark) now use the Dock card instead of Character card's phone variants, which no App Screens frame uses any more.

## DS · 2026-12-07 · Parents carry the 72-title Poster

Published 2026-12-07 by Andre ("Done, check it"); all 10 read Current (Changelog row: Design System `707:1019`). App Screens took it in three updates the same day; the last covered Phase line, Guide promo, Guide continue card, Guide stop, Guide destination and Search suggestions. All 10 are on the new copies, and all 1,050 nested Posters are on the 72-title copy, with none left on the 64-title one (was 108). Andre, 2026-12-07: "Yes, refresh them", on getting App Screens' 108 old Posters onto the current copy.

- **Changed:** the descriptions of 10 components, with no visual change: Spatial card, Phase line, Thread view, Guide promo, Guide stop, Character card, Guide continue card, Guide destination, Search suggestions and Details sheet.
  - **Why:** in the Design System these components already nest the current Poster (`100:696`, 72 titles). App Screens' copies of them still held the older 64-title Poster: 108 nested Posters (Spatial card 32, Phase line 36, Thread view 12, Guide promo 10, Guide stop 6, Character card 4, and 2 each in the other four).
  - **How:** Figma's Publish dialog lists only changed components, and Figma didn't count these as changed. Each one gets a dated line in its description, so it can be republished and App Screens picks up the current Poster.
- **App Screens:** accept the update with "Show updates for all pages" turned on.

## DS · 2026-12-07 · Search inside a guide

Published 2026-12-07 by Claude (the Connections Lens session) from the Figma app, under the agent-publishing rule, which Andre ended later that day (Changelog rows: Design System `698:3973`, App Screens `442:44234`). Andre, 2026-12-07: "Toast C approved", then to that session: "Yes, publish all". Picker sheet and Shelf header may have gone out in the same publish or in Andre's own republish earlier that day; his version history shows which. App Screens took it with Update all, which also accepted Phone Up next, Poster and Dock card from Andre's earlier publish; those copies already matched the library (App Screens row `439:36758`). All 8 Toast instances are on the published set, with no fill or text overrides.

- **New:** Toast (`676:739`): Kind = Mark, Left a guide, Left a character; Device = Desktop, Phone. Option C: a `brand-border` border and a filled primary action on its own row on phones. The Drafts · Toast page is no longer a draft.
  - **Known difference:** the components check lists "only in code: seen-foreground" on both Left a guide rows. It reads the white dots of the guide's art as a token; the Toast's description notes it.
- **App Screens:** new frames. Desktop › Connections: `441:36810` / `441:37269` (left Before Doomsday, Light / Dark) and `441:37728` / `441:38186` (left Thor's titles). Phone › Connections: `442:13408` / `442:13469` (left a guide) and `442:13439` / `442:13500` (left Thor's titles).
- **Ticket:** Search inside a guide or the ring (Batch 9).

## DS · 2026-12-07 · Tour card: a note on Next’s arrow

Published 2026-12-07 by Claude, from the Figma app, under the agent-publishing rule (Changelog row: Design System `695:694`). Andre, 2026-12-07: "publish the Tour card description note now". Only the Tour card was ticked: Picker sheet, Toast and Shelf header, changed by other work, stayed unpublished. App Screens took the Tour card update only. Its 12 Tour cards point at the new copy with the note, and their corners are still `radius-md` (8).

- **Changed:** the description of the Tour card (`300:2756`). There is no visual change.
  - **Known difference:** a new note says Next's arrow is 12 in Figma and 14 in the code (`size-3.5`). Button's xs size sets the glyph slot, and Figma doesn't keep a resize of that glyph in an instance. The line weight matches the code at 1.17. The same gap is listed in [figma-library.md](figma-library.md), Known gaps.
  - **Fix:** two apostrophes in the description were showing as HTML codes. They now read as apostrophes.

## DS · 2026-12-07 · Even strokes on button arrows

Published 2026-12-07 by Andre ("Done, check it"; Changelog row: Design System `691:6402`). Found on 2026-12-07 while checking App Screens after Andre published "Even strokes on swapped button icons".

- **Fixed:** the same fault, in Button's trailing slot.
  - `icon/arrow-right` has two strokes. It drew its shaft thin and its head at 2: 1.33 / 2 at 16 px, and 1 / 2 at 12 px.
  - 51 instances: in Button itself (22 variants), and in everything built on it: Cover, List row, Empty state, the Guide and Character panels, Guide card, First visit (Next and Finish) and the Picker sheet.
  - Every stroke now draws 2 × size / 24.
  - A full walk of the Design System finds no icon with mixed strokes. The first scan missed these, because it didn't reach icons nested two instances deep.
  - **The Tour card's Next** (the 8 variants with an arrow): both strokes draw at 1.17, the code's line weight (lucide's 2 at 14 px). They were at 2, which read heavy (Andre, 2026-12-07: "the arrow on the next cta … looks thicker"). The arrow's box stays 12 px: the code draws it at 14 (`size-3.5`), but resizing the nested icon didn't hold in Figma.
- **Code:** no change. The app's lucide arrows draw even strokes.
- **App Screens:** took it 2026-12-07 with Update all. No visible icon has mixed strokes; 2 hidden desktop arrows still do. Its 10 Tour card Next arrows draw 1.17 / 1.17.

## DS · 2026-12-07 · Even strokes on swapped button icons

Published 2026-12-07 by Andre ("Done, check it"; Changelog row: Design System `689:694`). App Screens took it: the Tour card's × draws 1 / 1, and none of its close or share icons has mixed strokes. Andre, 2026-12-07, on the Tour card in App Screens: "x button still messed up here", then "its the shape itself".

- **Fixed:** 22 icons inside Icon buttons drew their strokes at different weights.
  - **Why:** Icon button's default icon is `icon/plus`, which has one stroke, scaled to the button: 1 at 12 px, 1.33 at 16 px. Swapping in an icon with several strokes carried that weight onto its first stroke only, so the others stayed at 2.
  - **Now:** every stroke draws 2 × size / 24, as the code's icons do.
  - **Where:**
    - the Tour card's × (10 variants, 12 px; was 1 / 2);
    - First visit welcome's × (2) and First visit finish's × (1);
    - the About dialog's × (2);
    - the Guide panel's × (2) and share (1);
    - the Character panel's × (2) and share (2).

    The 16 px ones were 1.33 / 2.
  - A rescan of the Design System finds no icon with mixed stroke weights.
- **Code:** no change. The app's lucide icons already draw even strokes.
- **App Screens:** took it 2026-12-07 with Update all.

## DS · 2026-12-07 · Tour card: object corners, the × on the grid

Published 2026-12-07 by Andre ("Done, check it"; Changelog rows: Design System `682:1409`, App Screens `430:34117`). The Tour card reads 8 bound in every variant, and so do App Screens' 12 instances. Andre, 2026-12-07: "the guides steps box looks really rounded … Don't love how bubbly that one feel", then "Yes, all of it" on moving it to `radius-md`, and "even the close button of that element looks off".

- **Changed:** Tour card (`300:2756`), all 10 variants.
  - **Corners:** the card takes the Object step, `radius-md` (8, bound on desktop and phone, as the count pill does). It was `radius-xl`, 14. It floats over the canvas like the Character card, so the 2026-12-06 corner rule puts it at Object, not Surface.
  - **Drawing frame:** the desktop drawing's frame goes from `radius-lg` (10) to `radius-xs` (4), because an inner corner never exceeds the outer one.
  - **The ×:** it moves in from the corner. The button sits 10 from the right edge, so its icon's edge is on the 16 padding line, and its center lines up with the kicker. It was 6 from the top and 6 from the right.
  - **Unchanged:** Next, Back and × keep `radius-md`. First visit welcome and First visit finish keep `radius-xl`.
- **Code:** in the same batch (Notion "Tour card: object corners and the × on the grid (build)"). In `src/app/first-visit.tsx`, the card is `rounded-md` and the drawing frame `rounded-xs`. The × moved into the text column, on the kicker's line, so it stays there when the desktop column is centered.
- **App Screens:** took it 2026-12-07 with Update all. Its 12 Tour cards (10 phone, 2 desktop, in the First visit frames) read `radius-md` (8, bound), with the × 10 from the edge and the desktop drawing at `radius-xs`. None overrides its corners.

## DS · 2026-12-07 · Character lens

Published 2026-12-07 by Andre ("both done"; Changelog rows: Design System `668:694`, App Screens `413:19241`). Character card and Character panel read Current. Notion "Character lens on desktop: the panel holds the character, the canvas only their titles" (Design approved 2026-12-07) and its build ticket, "Character lens on desktop (build)". Approved board: Explorations, ✅ 22 · Character lens (`668:7029`). Andre, 2026-12-07: "Once those are address we can consider them as approved and move onto the build stage".

- **Changed:** Character card (`81:729`), Device = Desktop (`81:689`): the ⋯ button (`cb-more`) is gone and the text takes its room. There's no All titles control: Show all titles goes on desktop, so only hover dims. Phone variants unchanged.
- **Changed:** Character panel (`616:919`), Platform = Desktop (`551:3882`): Share under About, the Phone variant's actions row (Button, outline, lg).
- **Unchanged:** the Watchlist lens frames use Band label, Lane label, Mini card and Spatial card as they are.
- **App Screens** (`Screens · 2026-12-07 · Character lens`): Desktop › Titles, "Character pinned" Light and Dark, takes the Desktop card with no ⋯ (`32:6761`, `32:6799`).
- **App Screens** (`Screens · 2026-12-07 · Character lens desktop frames`, row `419:23154`): Desktop › Connections, a new row drawn from the built app on 8126, Light and Dark: "Character lens · Thor, panel on arrival" (`419:19133`, `419:19874`), "Character lens · Watchlist lens, the Multiverse" (`419:20686`, `419:21304`, at 66% so both lanes show) and "Character lens · Watchlist lens, Release date" (`419:21922`, `419:22538`). Library instances only (Character card, Character panel, Spatial card, Lane label, Band label, Context chip, Up next); no Connections lens chip or camera.

## DS · 2026-12-07 · Every official release

Published 2026-12-07 by Andre ("Published"; Changelog rows: Design System `656:704`, App Screens `400:16525`). Poster, Filters panel, Filter sheet, Spatial card, Phase header, Phone phase header, Mini card, Phase line, Details panel and Details sheet read Current. Notion "Every official release" (Catalog, V6 Batch 7, `c63cfcc`, `9f44039`). Andre, 2026-12-06: "Everything that's an official marvel release and is part of the MCU SHOULD be on our site", and the band after Secret Wars is "After Secret Wars" / "Depois de Guerras Secretas", with "After" / "Depois" on the Filters button. Drawn from the code and the app on 8126 (72 titles).

- **New:** Poster (`100:696`), 8 variants, one per new title: `werewolf-by-night`, `gotg-holiday`, `i-am-groot`, `i-am-groot-s2`, `punisher-one-last-kill`, `x-men`, `ghost-rider`, `black-panther-3` (`653:707`–`653:714`). Each is the TMDB w500 poster from `src/data/media-data.ts` over its own color (MEDIA.poster_color). Each new title sits at the end of its phase's row, and phase 7 starts a new row. The set has 72 variants.
- **Changed:** Filters panel (`38:797`) and Filter sheet (`36:705`):
  - When gets a seventh phase button, "After" (`phase.pill`). Screen readers hear "After Secret Wars". The seven buttons share the track.
  - Type reads All · Films · Series · Specials.
  - The match line reads "1 of 72 titles match".
  - The descriptions say so.
- **Changed:** Spatial card (`14:59`) gets a Type switch and a Type label (text, "Series" by default) on the released variants. They draw "· Series" or "· Special" after the year, as `CardText` does for a released title that isn't a film. On Release = coming, the hidden type text takes the label, and the release pill still replaces it.
- **Changed:** Phase header (`16:87`) and Phone phase header (`63:642`) get a Count switch. Turn it off for "After Secret Wars", which has no progress count. Each has an example instance beside it.
- **Changed:** Mini card (`381:775`) for seven phase lines:
  - Size = Laptop: 44 × 66 with 4px corners (was 56 × 84, 5px; 1440 × 900).
  - Size = Large: 58 × 87 with 5px corners (was 72 × 108, 6px; 1920 × 1080).
  - Phase line (`377:1093`): its cards are 5 apart at Laptop, so a line of six is 289 × 92, as in the app.
- **Changed:** descriptions only on Details panel (`19:104`) and Details sheet (`37:801`): the kicker reads "Phase N · Film / Series / Special", for example "Phase 4 · Special". After Secret Wars reads "After Secret Wars · Film".
- **App Screens:** took it 2026-12-07. Connections overview Light (`227:14074`), Dark (`227:14323`) and the two Captain America hovered frames (`320:18783`, `320:19041`) are redrawn from the app on 8126 at 1440 × 900. They show seven phase lines, 44px Mini cards 49 apart, lines 107 apart and the 72 titles' posters, with the live captions and "72 titles". The hovered frames' 21 lines follow the live curves. Filters open (desktop `19:4050`, `19:4138`; phone `259:7187`, `259:7323`) shows "After" and Specials, with no overrides.

## DS · 2026-12-07 · Guide facts beside About

Published 2026-12-07 by Andre ("Published"; Changelog rows: Design System `656:698`, App Screens `400:16525`). Guide about reads Current. Notion "Guide page: the facts beside About this guide" (V6 Batch 7, `e18d40f`). Andre, 2026-12-06: the facts "sometimes break into 2, which makes the page look old". He asked for them "on the right side next to About this guide". Drawn from the code and the app on 8126.

- **Changed:** Guide about (`550:1600`), Device = Desktop (`550:1598`):
  - The facts (Stops, Time, For, Updated) move from a row under the text into a column on its right, one per line: the label (text-caption, muted), then the value (text-label), 24 apart, rows 6 apart.
  - The column sits 64 from the text, pushed to the right edge. The text is 680 wide.
  - The variant is the content width, 1128 (it was 680).
  - Time reads the live value, "about 33 h 30 min (films 23 h, series 10 h 30 min)".
  - Phone is unchanged. The description says so.
- **App Screens:** took it 2026-12-07. In Event guide (Light `82:7456`, Dark `97:7866`), Guide about (`335:28278`, `335:28370`) fills the 1128 column, with the facts in a column on its right.

## DS · 2026-12-07 · Room after the × on the phone count pill

Published 2026-12-07 by Andre, in the same publish as "Character lens" (Changelog row: Design System `664:694`). Andre, 2026-12-07: "we need to add a bit more right padding on the count pill on mobile, the X is too close to the right edge".

- **Changed:** Count pill (`405:871`), Style = Phone, State = Filtered.
  - The right padding is now `spacing-2_5`, 10 px. It was 4 px and unbound.
  - The × now sits 11 px from the edge instead of 5, and the variant is 190 px wide instead of 184.
  - This matches the app. There, the × is a 24 px button with `mr-1`: about 10.5 px at a 16 px root, or 13 px on phones' 18 px root (measured on 8126 at 390 × 844).
  - Desktop's Filtered is unchanged: 8 px, `spacing-2`.
- **App Screens:** the phone Filtered count pills take it on update.

## DS · 2026-12-07 · Count pill follows desktop

Published 2026-12-07 by Andre ("Published"; Changelog rows: Design System `648:686`, App Screens `400:16525`). Count pill reads Current; all 34 phone count pills in App Screens draw radius-md, and none is Filtered. Andre, 2026-12-07, on the phone pill: "Let's follow the desktop closer." Routed by the V6 orchestrator.

- **Changed:** Count pill (`405:871`), Style = Phone. Both variants take desktop's corners, `radius-md` bound (8; they were 9, unbound; the app draws the same token at 9 on phones' 18px root). State = Filtered (`538:5448`) drops `icon/chevron-down` before the ×, as desktop's Filtered has none; this reverses the chevron on Filtered from 2026-12-02. Default keeps its chevron, as desktop's does. The description says so.
- **Ticket:** Multiverse (Mobile) build 5/5 (V6 Batch 7). Its code moves the app's pill from full corners to `radius-md` on both breakpoints and drops the Filtered chevron on phones and desktop.
- **App Screens:** its 34 phone count pills are linked Style = Phone, State = Default instances (none Filtered, none overridden), so they take the new corners when the library update is accepted after the publish; no frame needs redrawing.
- **Correction, 2026-12-07:** the phone pills hadn't taken `radius-md`. Andre found them still at 9 in App Screens. App Screens held a stale copy of the phone variant (`422:14927`, 9, unbound) beside the current one (`426:13362`). On top of that, 18 of the 32 phone pills carried a hand-set 9 override, so neither Update all nor a swap that kept overrides could fix them. The fix is recorded in App Screens Changelog row `415:32558`, "Screens · 2026-12-07 · Count pills take the published library", in its dated correction:
  - All 32 phone and 20 desktop pills on stale copies moved to the current variants, with the 18 corner overrides cleared and their text kept.
  - The 18 "72 titles" pills that were drawn with Title count (About, First visit, and the Avengers: Endgame hovered frames) became Count pill.
  - Measured on each node: all 70 Count pills (40 phone, 30 desktop) read 8 on every corner, bound to `radius-md`, and every count is unchanged. App Screens had 32 phone count pills before the Title count swap, not the 34 this entry gives.

## DS · 2026-12-06 · Where it leads on Watchlist

Published 2026-12-06 by Andre ("Published the Design System update"; Changelog row: Design System `638:849`); Guide destination reads Current. Andre, 2026-12-06, via the V6 orchestrator ("Yes, take all ten"): the Set apart variant should draw the button on. Found while bringing Explorations 16 · Where it leads up to the board rules; checked against the app at /guides/before-doomsday with Doomsday on the Watchlist.

- **New:** Guide destination › State = On Watchlist, Placement = Set apart (`637:849`): the status button filled (status-watch, "On Watchlist").
- **Changed:** Guide destination › the old Set apart variant (`550:1570`), named On Watchlist but drawing the button off, is now State = Watchlist off. Both Set apart buttons are 40 tall and centered, as the app draws them (they filled the card at 96). The set's description says so, with 32 px under the last stop.
- **Changed:** descriptions only, repaired where Figma had stored quotes and apostrophes as HTML codes (&#39;, &quot;): Guide dock (`490:888`), Sort sheet (`622:3984`), Phone app bar (`473:961`), Phone title row · swiped (`484:805`), Account sheet (`486:3797`).
- **App Screens:** no change. Event guide Light `335:28294` and Dark `335:28386` were already on the latest version (Watchlist off, Set apart).
- **Explorations:** 16's On Watchlist card (`620:5198`) swapped to the new variant.

## DS · 2026-12-06 · Connections lens

Published 2026-12-06 by Andre ("Published"; Changelog row: Design System `628:917`); Context chip and Multiverse line read Current. Andre, 2026-12-06: "The design exploration look got to me … We can go ahead and prepare to build it", then "Yes, promote it". The approved board is Explorations 20 · Connections lens, "✅ Connections lens · approved" ([576:3233](https://www.figma.com/design/v2yL8aeK8uyRfgUfhVm74z?node-id=576-3233)).

- **New:** Context chip (`628:912`, App bar & navigation › Context chip): the removable chip beside the count pill (`.ctx-chip`), an outline button 28 tall with full corners. Kind = Filter (`628:898`) is the search and filter chip as built. Kind = Connections (`628:901`) is the lens: "Connected to" and the title, then ×, which closes the lens. Kind = Connections (short) (`628:904`) is the 320 form, with icon/connections in place of "Connected to". Label is a text property. `tools/figma/components.json` checks Kind = Filter (`?view=spatial&type=film`).
- **Changed:** Multiverse line (`430:3859`), its description only. With the lens, a selected title's lines take Hover's look, and they run only from the selection to connected cards on screen. A click selects the far title.
- **Not promoted:**
  - The half-height Details sheet: Andre checks it in the built app and fills it out then.
  - The Time bar's window, year and selected dot, and its width: the instance can't move or resize them on any frame, not only the lens's.
  - The Phone app bar at 320: its description already gives Sort's fit steps.
- **App Screens:** "Screens · 2026-12-06 · Connections lens" (Changelog row `382:13326`), built from the published library on 2026-12-06.
  - Desktop › Connections: "Connections · The Avengers, the lens", Light `379:18094` and Dark `379:18592`.
  - Phone › Connections: "Connections · Story order, the lens", Light `382:12822` and Dark `382:13078`, at 390 × 844 with the half-height Details sheet.
  - Phone › Connections: "Connections · Lanes, the lens", Light `383:13285` and Dark `383:13720`. With the Multiverse on phones, the lens filters the phone lanes as it does on desktop (Andre, 2026-12-06: "Yes, draw it"; on the ✅ board as "A · v1 · Phone lanes: The Avengers, the lens", `611:16612`, added at consolidation).
  - The time bar's window, year and selected dot are drawn on top of the instance, which can't move them.
  - The character portraits the cards and the cast list use were uploaded to App Screens (the same images as in Explorations).
- **Code:** not built yet. Build follows the publish ([Connections lens: build the lens and remove the ring](https://app.notion.com/p/42f9e188029f816f9ffacfb039411442)).
- **Ticket:** [Connections: a selected title filters the lanes to its connections (replaces the ring)](https://app.notion.com/p/42e9e188029f81618a34d3eca7486ff5) (V6).

## DS · 2026-12-06 · The Multiverse on phone Connections

Published 2026-12-06 by Andre ("Published the Design System update"; Changelog rows: Design System `622:3985`, App Screens `372:30833`); Sort sheet and Sort menu read Current. Andre, 2026-12-06: "shouldn't the drop-down story order say the Multiverse instead? … The sort by drop down/panel should probably match across both break points", then "Yes, use M".

- **Changed:** Sort sheet (Dialogs & sheets) becomes a set, `622:3984`. View = Default (`470:3696`, same key) is the sheet as before, for Titles. View = Connections (`622:3925`) is new: The Multiverse first ("Every Earth and timeline, in story order"), then Release date, Phase, IMDb rating, Tomatometer, Title; Order reads Start to end · End to start. It matches Sort menu view for view.
- **Changed:** Sort menu's description: the Connections view covers phones once the lanes reach them, and the sort's key is M (C before, still working but no longer listed).
- **App Screens:** the Sort button in the 14 "Connections · Lanes" frames (Light and Dark) reads "The Multiverse". The two "Connections · Story order, V6 (direction A)" frames keep "Story order": they draw today's phone, without lanes.
- **Explorations:** on the approved board ([538:10374](https://www.figma.com/design/v2yL8aeK8uyRfgUfhVm74z?node-id=538-10374)), the sort buttons read "The Multiverse" / "Multiverso". At 375 in Portuguese, the count icons are off so "Multiverso" fits. The read me line on sort labels says why.
- **Ticket:** [Multiverse (Mobile)](https://app.notion.com/p/42e9e188029f8108bd1bf1d90e706bd3). The code (`MCU_lanesView` on phones, the M key) goes in build 4/5.

## DS · 2026-12-06 · Multiverse on phones

Published 2026-12-06 by Andre ("Published"; Changelog rows: Design System `617:686`, App Screens `370:14778`); all eight changed assets read Current. Andre, 2026-12-06: "Multiverse on Mobile is approved", then, on the approved board's last tweaks: "Once all these tweaks are in place, please go ahead and start building it." The approved board is Explorations 19 · Multiverse (Mobile), "✅ Multiverse (Mobile) · approved" (`538:10374`).

- **New:** Dock card (`611:937`, Guides & Up next › Dock card): the phone dock above the time bar on Connections, Kind = Up next, Character or Guide, all 366 × 122 (grabber, head row with poster, kicker, title, detail and ×, foot row with progress and ‹ › or the seen count). Time bar · Phone (`612:1198`, App bar & navigation › Time bar): State = Rest or Pinned × Width = 390 or 375, 96 tall, one dot per title on its reality's lane, rails at 30% (Sacred Timeline) and 55% (others) as on desktop; Pinned lights the pinned character's titles in brand at 5 px. Time bar · Phone · Stretch (`613:1039`): State = Hold, Edge scroll or Drag up, 236 tall, with a Finger property for the gesture marks; its in-view window uses `foreground` at 7% and 55% rather than black, so it holds in Dark.
- **Changed:** Phone app bar (`473:961`): every button 45 × 45, 6.75 apart; Mark what you've seen leaves the bar; the Seen and Watchlist counts carry their icons again, behind a new Count icons property (on while the full sort label fits; off for Story order and Tomatometer). Account sheet (`486:3797`): a Mark what you've seen row above Share my progress; the three actions are all 46 tall. Account menu (`38:729`, desktop): the same row, 36 like the others. Guide panel (`616:918`) and Character panel (`616:919`) are now sets: Platform = Desktop is the Details drawer, unchanged; Platform = Phone is the bottom sheet (390), with the actions under About at size lg, Share added, and the Guide panel's primary button reading "Start guide".
- **Not retired yet:** Phone Up next (`63:705`) and the phone use of Character card (`81:729`) and Guide dock (`490:888`) stay live until the build ships; they retire at Reconcile.
- **App Screens:** accepted 2026-12-06. All 32 Phone app bar instances are on the new version (no Mark seen; Count icons off beside "Story order"). Phone page, Connections section: 14 new frames off the approved board, from library instances, Light (`368:9294`, `368:9944`, `368:10207`, `368:10475`, `368:10896`, `368:11009`, `368:11210`) and Dark (`370:12907`, `370:13153`, `370:13408`, `370:13668`, `370:13876`, `370:14168`, `370:14470`): "Connections · Lanes", with Up next, Character pinned, Guide, Time bar held, and the Account, Character and Guide sheets. The Story order V6 canvas and four First visit tour cards moved up 4.5 to meet the shorter app bar. The older Connections frames keep Phone Up next and Character card until the code ships.
- **Code:** not built yet; Build follows the publish.
- **Ticket:** [Multiverse (Mobile): what the 9:16 promo's phone design could bring to the real app](https://app.notion.com/p/42e9e188029f8108bd1bf1d90e706bd3) (V6).

## DS · 2026-12-06 · Phone fits

Published 2026-12-06 by Andre ("DS Pushed"; Changelog row `604:686`; App Screens row `360:2`). Andre, 2026-12-06, on the App Screens phone frames: "some dates are going beyond their box edge, etc."

- **Changed:** three fixed widths now hug their text, so longer labels stay inside their box. Band label (`20:38`): was 80 wide, and "2021–2024" ran 25 past its edge. Phone app bar (`473:961`), Default and Filter on: the sort button (was 129, its ↑ ran 9 past) and both count pills (min width 23). Details sheet's Tomatometer chip `rt` (`37:711`): was 71, and "90%" and "94%" ran past. Nothing else looks different.
- **App Screens:** accepted 2026-12-06. Connections · Story order, V6; Details sheet, Light and Dark; First visit · 3 Follow a character, Light and Dark now fit, and the Phone page's overflow scan finds nothing.
- **Code:** not affected; the code's elements already size to their text.
- **Ticket:** [Multiverse (Mobile): what the 9:16 promo's phone design could bring to the real app](https://app.notion.com/p/42e9e188029f8108bd1bf1d90e706bd3) (V6).

## DS · 2026-12-06 · Corners and the phone count pill

Published 2026-12-06 by Andre ("Published, check it went through"; Changelog row `600:720`; App Screens row `356:9375`). Andre, 2026-12-06: "the count pill shape — approved" and, on the corner system from Explorations 19 · Multiverse (Mobile), Round 3: "If not please go ahead and incorporate those rule onto the design system."

- **New:** Corners (`600:686`, Foundations › Layout): three steps by role, Detail (`radius-xs`, 4 / 4.5), Object (`radius-md`, 8 / 9) and Surface (`radius-xl`, 14 / 15.75), plus full for round things, and the nesting rule. Also in docs/design-tokens.md, "Which corner".
- **Changed:** to the Object step, `radius-md` on desktop and 9 on phones: Up next (`20:51`, was `lg`), Phone Up next (`63:705`, was 11.3), Character card (`81:729`: Desktop was `lg`, Phone 11.3), Guide dock (`490:888`, the same), Minimap tip (`405:842`, was `xl`, 14). Count pill, Style = Phone: Default (`538:5445`) from full corners to 9, Filtered (`538:5448`) from 8 to 9. Their descriptions say so.
- **App Screens:** on the Phone page, the 14 count pills that used Style = Desktop (Connections, Follow the thread, Character pinned, First visit 2–5, Light and Dark) now use Style = Phone, keeping their counts. After the publish the update was accepted on 2026-12-06: 20 instances on the Phone page and 16 on Desktop swapped to the published versions, keeping their text.
- **Code:** not changed; the corners and the phone count pill need a build ticket.
- **Ticket:** [Multiverse (Mobile): what the 9:16 promo's phone design could bring to the real app](https://app.notion.com/p/42e9e188029f8108bd1bf1d90e706bd3) (V6).

## DS · 2026-12-03 · Where it leads joined

Published 2026-12-03 by Andre ("Published all three", with Panel rows and After the split; Changelog row `579:686`). Andre, 2026-12-03: "Where it leads: A · v1 · poster to poster, no arrow" and "A · v1 · straight, a flag in the corner", "I changed the flag icon just a bit".

- **Changed:** Guide destination, Placement = Set apart (`550:1570`): 32 px under the last stop, with no route mark; its poster sits in the stops' poster column, and the dashed thread runs from the last stop's poster to this one. Guide route mark (`550:1546`), description only: it now marks the canvas's dashed route to the destination, which runs straight.
- **New:** Card guide mark (`578:870`): a guide stop's mark in a Spatial card's poster corner. Kind = Stop is the number on primary; Kind = Destination is Andre's flag in the dashed primary ring, in place of the →.
- **App Screens (after the publish):** Andre accepted the update on 2026-12-03; Event guide (Light, Dark) now shows the joined Where it leads, and its last Guide stop takes no divider (a stroke override on that instance).
- **Ticket:** [Where it leads: join the destination to the last stop (Guide page and canvas)](https://app.notion.com/p/42c9e188029f81298b51ddfd37561f3f) (V6 Batch 4).

## DS · 2026-12-03 · Panel rows

Published 2026-12-03 by Andre ("Published all three", with Where it leads joined and After the split; Changelog row `577:942`). Andre, 2026-12-03: "Let's go with: A · v1 · fit the column, gap 8" and, on the Character panel, "Yes, match it".

- **New:** Panel row (`577:890`): Kind = Stop (the number, the poster, title, meta line and the stop's reason; State = Up next takes brand-tint) or Appearance (the number, poster, title and meta line, centered) × Digits = 1, 2. The number column is as wide as the list's longest number (1ch a digit), left-aligned, then 8 px to the poster; the poster is an exposed Poster.
- **Changed:** Guide panel (`551:3881`) and Character panel (`551:3882`) draw their lists with Panel row, in place of Phone guide stop and Phone title row, as the code does (a lighter row, no seen button), with the real copy of Catch up before Avengers: Doomsday and Yelena Belova. Phone guide stop and Phone title row did not change.
- **App Screens:** no frames use these panels; nothing to update.
- **Ticket:** [Guide panel and sheet: bring the poster closer to the stop number](https://app.notion.com/p/42b9e188029f81a7be58c3ce715f3f9d) (V6 Batch 4).

## DS · 2026-12-03 · After the split

Published 2026-12-03 by Andre ("Published all three", with Panel rows and Where it leads joined; Changelog row `572:707`). Andre, 2026-12-03: "Cool so let's ship it, and do any of the Figma cleaning up needed." The app lost the switch that kept V5 and V6 apart (V6 Batch 3), so no component may describe a switch-off or V5 look. The library drew none any more (no phase dots, Band label in ink); only descriptions changed.

- **Changed (descriptions only):** Title count (`20:35`) is the desktop Titles list's plain count, no chevron, shown while a search or filter narrows it; the canvas uses Count pill. Count pill (`405:871`) drops its switch-off note. Band label (`20:38`), Phase header (`16:87`) and Phone phase header (`63:642`): no phase color or dot (Neutral phases). Spatial card (`14:59`): the meta line's dot is a reality's, and a selected card takes its lead character's color, else its reality's (reality-616 in the Selected variant). Wording only: Multiverse line (`430:3859`), Time bar (`404:1028`), Edge cue (`446:824`), Bridge card (`446:837`), Phone title row · swiped (`484:805`), Zoom control (`414:678`).
- **App Screens:** no frames change.
- **Ticket:** [After the split: remove the switch and V5's code paths](https://app.notion.com/p/42b9e188029f81039419faa668124fc9) (V6 Batch 3).

## DS · 2026-12-03 · Panel lists aligned

Published 2026-12-03 by Andre ("Published"; Changelog row `561:686`). Guide panel and Character panel read Current. Andre, 2026-12-03: "Can we please align the stops list with the title "The stops". Right now it's a bit indented. Let's please update the Figma files as well."

- **Changed:** Guide panel (`551:3881`) and Character panel (`551:3882`). The stops and appearances lists now reach 8 px past the content edge on each side, like the code's `-mx-2`, and the rows' left padding is 7 px, so the stop number and the appearance thumbnail line up with the left edge of The stops and Every appearance, in release order. Phone guide stop and Phone title row did not change.
- **App Screens:** no frames use these panels; nothing to update.
- **Ticket:** Findability 18 (with 19) (V6).

## DS · 2026-12-02 · Findability 18

Published 2026-12-03 by Andre (Changelog row `551:4152`; App Screens row `336:28147`, "Screens · 2026-12-03 · Findability 18"). Every changed and new component reads Current. Andre, 2026-12-02: "Approve, promote" (the nine Library drafts of the approved Findability 18 board), then "Published".

- **Changed:**
  - Guide header (`172:774`): the meter's spacer is removed, so Mark all seen sits beside the count.
  - Phone guide header (`172:1009`): its variants are fixed at 360 wide and their rows fill, so the count reflows instead of clipping when an instance is narrower.
  - Guide dock (`490:888`) and Character card (`81:729`): a Grabber property. Device = Phone, Grabber = On (`550:824`, `550:1431`) is the folded sheet with a 36 × 4 grabber, the start of the phone swipe-up (A · Unfold). The existing variants are Grabber = Off.
  - Guide destination (`192:1614`): a Placement property. Stacked is the card as it was. Set apart (`550:1570`) puts the card 64 px below the last stop on a dashed thread: a full-width tinted card with the route mark, the poster, the label, title and release, and Watchlist.
  - Details panel (`19:104`) and Details sheet (`37:801`): Where it fits, closed, after Part of. The panel is 63 px taller.
- **New:**
  - Guide route mark (`550:1546`).
  - Guide about (`550:1600`): Desktop with a facts row, and Phone folded to three lines with Read more.
  - Where it fits (`551:787`): Desktop and Phone, Closed and Open.
  - Guide panel (`551:3881`) and Character panel (`551:3882`): the Details panel's drawers, each with ×.
- **Removed:** the "Drafts · Findability 18" page.
- **App Screens:**
  - Event guide (Light, Dark) is the approved Guide page: the header at full width, Guide about, the stops, then Where it leads set apart.
  - Guide page and Guide complete: the header without the spacer.
  - Connections: the Details panel with Where it fits.
  - Phone: the Details sheets with Where it fits, and Character pinned on Connections with Grabber = On.
- **Ticket:** "Findability 18: page text people can see, and richer guide text" (V6). Code not built yet.

## DS · 2026-12-02 · Phone count pill chevron

Published 2026-12-02 by Andre (Changelog row `538:5457`; App Screens row `333:9352`); Count pill and Title count read Current. Andre, 2026-12-02 (V6 thread): the phone pill gets the desktop pill's chevron, and a tap opens the Filters sheet scrolled to Where. No popover on phones, and no simplified sheet.

- **Changed:** Count pill (`405:871`) gets a Style property. The four existing variants become Style = Desktop and are otherwise unchanged. New: Style = Phone, State = Default (`538:5445`): 28 tall, full corners, background and border, no shadow, the count and `icon/chevron-down`. Style = Phone, State = Filtered (`538:5448`): the Filtered look (dots, "2 of 64", the names), then the chevron, then ×. The description and the page header are updated, and a "Phone" label sits over the new row. Title count (`20:35`): the description now says it is the switch-off look, with no chevron.
- **App Screens:** the two V6 phone Connections frames (`305:9041`, `305:9214`) swapped Title count for Count pill Style = Phone, State = Default after the publish ("64 titles" and the chevron).
- **Code:** `ContextSummary` in `src/app/spatial-chrome.tsx`; `FiltersPanel` (`focus`) in `src/app/header-controls.tsx`; `FilterSheet` in `src/app/phone-header.tsx`; `filtersAt` in `src/app/app.tsx`; `@keyframes f-flash` in `src/index.css`.
- **Ticket:** "Phone: the count pill gets a chevron and opens Filters at Where" (V6), Batch 1.

## DS · 2026-12-02 · Descriptions: escaped characters

Published 2026-12-02 by Andre (Changelog row `534:2764`); all 128 library components read Current after it. Andre, 2026-12-02: "fix the Phone app bar description now", then "Yes, clean all 106 as one release".

- **Changed (descriptions only, nothing visual):** 116 components whose descriptions showed escape codes instead of the characters (`&quot;`, `&#39;`, `&lt;`, `&amp;`), from every icon to Button, App bar, Illustration and the phone sheets. The Phone app bar (`473:961`) had been escaped several times over (`&amp;amp;amp;#39;`). 123 components read Changed: these 116, and 7 that contain them (Search suggestions, Status actions, Guide continue card, Menu switch, Settings panel, and two retired ones).
- **How:** each description is rewritten through `descriptionMarkdown`, which keeps the characters as written. The plain `description` setter re-escapes apostrophes and quotes when it stores them, which is how the Phone app bar got this way, so write descriptions through `descriptionMarkdown`. When read back, `description` still shows `<`, `>` and `&` as entities, and that's only how it reads.

## DS · 2026-12-02 · Count menu is Where

Published 2026-12-02 by Andre (Changelog row `530:679`); Count menu, Count pill and Lane label read Current. Andre, 2026-12-02: "I'd like for the count pill's reality menu to work exactly how the Filters (where) work at the moment."

- **Changed:** Count menu (`405:879`): an unchecked row keeps its count (no "Hidden"); the description says the menu is Where (`reality=` in the address), and that unchecking a reality takes its lane and cards out while the camera frames the rest. Count pill (`405:871`): State = Hidden removed, since it is Filtered now; the description gives "Every reality hidden" for `reality=none`. Lane label (`404:850`): the Folded property and its six Folded = true variants removed, and the page note updated. No file used any of the removed variants.
- **App Screens:** no change. No frame showed the folded lane, the Hidden row or the Hidden pill.
- **Code:** `ContextSummary` and `LaneLayer` in `src/app/spatial-chrome.tsx`; `realityFilter` and `computeLayout` in `src/app/app.tsx`.
- **Ticket:** "The count pill's reality menu doesn't update the address (?reality=)" (V6), Batch 1.

## DS · 2026-12-02 · Phone sort label, short form

Published 2026-12-02 by Andre (Changelog row `519:671`); the Phone app bar reads Current. Andre, 2026-12-02: option B, with "RT" for Tomatometer ("Critics might get confusing as IMDB is also a rated"); "ok, go ahead with the Figma updates".

- **Changed (description only):** Phone app bar (`473:961`): where Sort's short name doesn't fit (a 375px phone at Default text: Story order, Tomatometer, Lançamento), Sort shows a shorter word, Story, RT, Estreia (`sortmenu.tiny.*`). It drops its label only where even that doesn't fit (320px, Large text). This replaces "Not drawn: the compact fit at Large text or in Portuguese (Sort drops its label)". No property was added, because the label is free text on the instance.
- **App Screens:** no change. Its 32 phone frames with the app bar are 390px wide, where the build keeps the short name ("Release", or "Story order" on the two V6 Connections frames).
- **Code:** `SortMenu` (mobile, `.sort-menu-tiny`) in `src/app/header-controls.tsx`; the toolbar row's fit steps in `src/app/phone-header.tsx` (step 4 is the shorter word; icon only moved to 5, narrow pills to 6).
- **Ticket:** "Phone: Sort button loses its label for Story order and Rotten Tomatoes" (V5), Batch 38.

## DS · 2026-12-02 · Details reality color

Published 2026-12-02 by Andre, with "Phone sort label, short form" (Changelog row `517:671`); Details panel, Details sheet and Reality tag read Current. Andre, 2026-12-01: "Should we color code them on the details panel, desktop and mobile?"; 2026-12-02: "Yes, file it for Batch 38".

- **Changed (descriptions only):** Details panel (`19:104`) and Details sheet (`37:801`): off the Sacred Timeline the story line names the reality as the Reality tag (Colored) draws it, "⧗ Set in 1964 · ● Earth-828"; a story that is its reality ("⧗ Outside time") is the tag itself. Reality tag (`400:730`): also used there.
- **App Screens:** no change. Its Details frames show Sacred Timeline titles (Captain America: Civil War, Iron Man).
- **Code:** `StoryLine` in `src/app/title-details.tsx`, behind the V6 switch.
- **Ticket:** "Details: the story line names the reality in its color" (V6), Batch 38.

## DS · 2026-12-01 · One line rule

Published 2026-12-02 by Andre, with "Phone sort label, short form" (Changelog rows: Design System `508:671`, App Screens `309:17728`); the Multiverse line reads Current. Andre, 2026-12-01: "Let's go with A"; "the more standardized the caping and the connection rules on the spatial view are, the better"; "keep the lines".

- **Changed (description only):** Multiverse line (`430:3859`) also stands for two more lines:
  - the gray line Title (A–Z), IMDb and Rotten Tomatoes draw at rest between neighboring titles;
  - the gray "+N more" line the timelines draw when two titles share more than 6 characters.
  Its State = Hover is the hovered card's line in every order: one line to each connected title on screen.
- **App Screens:** Desktop page, Connections section, "Connections · Title (A–Z), Avengers: Endgame hovered", Light (`309:16500`) and Dark (`309:17116`), built from library instances off Round 6's frame (Explorations `363:17008`). The Release frames need no change: their pairs stay under the cap.
- **Review, 2026-12-02 (descriptions):** Mini card (`377:1084`) and Phase line (`377:1093`): a hovered Mini card draws its lines to the Mini cards it connects to, 1px on screen, unnamed, and the rest fade; a click opens the title's ring. Multiverse line: zoomed-out hover lines are 1px and take no hover; the grid orders name a hovered card's lines. App Screens: name pills on the Title (A–Z) hovered frames (`309:16500`, `309:17116`).
- **App Screens, added 2026-12-02:** Desktop page, Connections section, "Connections overview · Captain America: The First Avenger hovered", Light (`320:18783`) and Dark (`320:19041`), copied from the overview frames (`227:14074`, `227:14323`). At 15%, the hovered Mini card draws one 1px line to each of the 21 titles it connects to, in the pair's main character's color, with no names; the other 42 fade to 35%. App Screens isn't a library, so nothing new to publish. Note: the Mini cards nested in the Phase lines for Phases 2–6 keep Phase 1's layer names (their Poster variant is right), in the original overview frames too.
- **Code:** `FloatingConnections` in `src/app/app.tsx` (`LINE_CAP`, `MORE_LINE`, `hubBox`, `lineOrder`, `capBundles`).
- **Ticket:** "Connections: one line rule for every order" (V5), Batch 38.

## DS · 2026-12-01 · Phone visit marks and count pill

Published 2026-12-02 by Andre, with "Phone sort label, short form" (Changelog rows: Design System `507:671`, App Screens `306:2`); Count pill, Visit mark, Spatial card and Zoom control read Current. Andre, 2026-12-01, picking direction A of "13 · Multiverse on phones": "Can I see the A version built?"

- **Changed (descriptions only, nothing drawn changes):**
  - Count pill (`405:871`): phones use its Filtered state when Where is the only filter. A tap opens Filters, and × clears Where with a 44px target. Any other filter keeps the phone's "· N filters".
  - Visit mark (`405:929`): also drawn under the phone era rows' cards, in the short wording ("visitors from 2 Earths", `lanes.mark.meetsShort`), no wider than a card.
  - Spatial card (`14:59`): notes that it has no hourglass yet, while the app draws one before the story's year or reality.
  - Zoom control (`414:678`): new Style=Phone (`512:5433`), 32 tall like the Count pill, − and + 32 wide and the level 44, each target padded to 44 × 44. It shares the phone's top row with the Count pill, which stops short of it (Andre, 2026-12-02: "Share the top, and maybe make the zoom a bit smaller"). V5 phones take it too: it's one component. Several realities' dots in the Count pill overlap as a stack.
- **App Screens:** Phone page, Connections section, two new frames, "Connections · Story order, V6 (direction A)", Light (`305:9041`) and Dark (`305:9214`), built from library instances off the ✅ Multiverse on phones board. They show the visit marks, the app's meta lines, and lines at rest by today's line rule at the V6 width.
- **Review, 2026-12-02:** Count pill (`405:871`) State=Hidden names the realities still shown with their dots, "2 of 64 · Earth-86445" (the count leaves the hidden ones out in every order); State=Filtered is also desktop's Where, with no reality chips beside it. Count menu (`405:879`): with Where on, its rows are Where's realities. The phone pill takes the whole top row at rest and makes room while the zoom shows.
- **Code:** `VisitMark` (`short`, `maxW`) and `ContextSummary`'s phone pill in `src/app/spatial-chrome.tsx`; the phone visit marks in `src/app/app.tsx`.
- **Ticket:** "The Multiverse on phones: visit marks and the reality in the count pill" (V6), Batch 38.

## DS · 2026-12-01 · Thinner lines

Published 2026-12-01 (Changelog row `499:671`); the Multiverse line reads Current, and App Screens has no instance of it to update. Andre, 2026-12-01: "Both thinner" (the Multiverse's gray lines, at rest and on hover), then "Let's save this same thinness on the other spatial views".

- **Changed:** Multiverse line (`430:3859`): State = Rest from 2.25 to 1.5 wide (`430:3856`), State = Hover from 3.6 to 1.875 (`430:3858`, LINE_W × 1.25); its description says so.
- **App Screens:** the drawn connection lines (the "connections" and "thread lines" groups) two thirds as wide in the 14 desktop frames that show the Multiverse, Light and Dark: The Multiverse and its wayfinding frame (2.25 to 1.5), Follow the thread (2 to 1.33), About and First visit 0, 4 and 6 (2.21 to 1.47), the frames' own scales kept. The frames that show V5 keep V5's width, as the V5 build does (Andre, 2026-12-01, "ok" to putting them back after they were thinned too): desktop Connections, Release date (2.25), and all 22 phone frames (1.8). The loose top-level "Connections" groups on both pages, outside every screen, were left as they were.
- **Code:** `LINE_W` 1.5 in `src/app/app.tsx` with the V6 switch on (V5 keeps 2.25 until the V6 release), and `MERGED_HOVER` 1.25 (was 1.6).
- **Ticket:** "Connections: thinner lines in every spatial view" (V6), Batch 37.

## DS · 2026-12-01 · Picker sheet neutral, swiped row reality

Published 2026-12-01 by Andre, with "Thinner lines" (Changelog row `495:3872`); Picker sheet and Phone title row · swiped read Current. It absorbs the earlier "Picker sheet, neutral phases" release, which was never published on its own. Andre, 2026-12-01: "the phases color will be dropped soon … make sure that those v6 changes … get reflected into these components already created, Desktop and Mobile".

- **Changed:** Picker sheet (`489:3660`): its phase dots, bound to the retired `phase-1` and `phase-2` variables, are gone, as Picker dialog's went in "DS · 2026-11-30 · Neutral phases". No other new phone component carried a phase color.
- **Changed:** Phone title row · swiped (`484:805`): the row is an exposed instance, so its Reality switch (the V6 reality mark, off by default) can be set from the swiped row.
- **Tickets:** "Neutral phases: color means reality, everywhere" (V6, Batch 36); the V6 phone library ticket (https://app.notion.com/p/42a9e188029f813791b2c0986c1e7232).

## DS · 2026-12-01 · Phone library: sheets, states, bars and the Guide dock

Published 2026-12-01 by Andre (Changelog row `473:970`); every new and changed component read Current after it. From the phone design pass's audit (Notion "Phone design pass", 2026-11-30): seven V5 "Library: …" tickets, built in the Design System by the V6 Figma upkeep session at Andre's request ("feel free to start on these"), each in Awaiting review. App Screens takes them in the phone design pass after the publish.

- **New:** Sort sheet (`470:3696`), Settings sheet (`486:3750`), Account sheet (`486:3797`) and Picker sheet (`489:3660`), on Dialogs & sheets.
- **New:** Empty state (`472:757`) and Phone title row · swiped (`484:805`), on Lists & rows.
- **New:** Guide dock (`490:888`; Device: Desktop, Phone), on Guides & Up next.
- **Changed:** Phone app bar is a set (`473:961`; State: Default, Guides, Search open, Filter on). The old `34:662` is its Default variant, so App Screens' instances stay linked. Phone nav bar gains View = Guides.
- **Tidied:** the App bar page's phone sets restacked; the App bar, Phone nav bar and Time bar sections resized; Search suggestion, Minimap tip and Bridge card moved down to keep the page's spacing.
- **Noted for Andre:** at the swipe threshold the row still covers part of "Not seen" and the Watchlist icon; the component draws it as the app does.
- **Tickets:** the seven "Library: …" tickets (V5, Design, no batch).

## DS · 2026-11-30 · Line tooltip

Published by Andre; Line tooltip (`422:817`) reads Current (checked 2026-12-02). Andre, 2026-11-30: "Let's add it to the design system, and to the App Screens later".

- **New:** Line tooltip (`422:817`), on App bar & navigation after Visit mark: the card over a hovered line on Connections, with the two titles joined by ↔, "Shared characters" and one row per character (their color's dot and name). Text properties Title A, Title B and Character 1–4; booleans Show character 2–4. Desktop only. Not in `tools/figma/components.json`, since it exists only while hovering.
- **Limit:** the app wraps a long title pair at 280px; the Figma titles row doesn't wrap.
- **App Screens:** a later step.
- **Ticket:** "Line tooltip: add the Connections line hover card to the Design System" (V5, Design).

## DS · 2026-11-30 · Connection count and lane window

Published 2026-11-30 by Andre (Changelog row `465:795`); Minimap tip and Time bar read Current. App Screens ("Screens · 2026-11-30 · Time bar window", row `279:17126`): the four Multiverse frames' Time bar is Window = Several lanes. Andre, 2026-11-30: the count on the dot's card ("let's try"), then "yes" to the library, with a Time bar variant for App Screens.

- **Changed:** Minimap tip (`405:842`), Kind = Title: a line with `icon/connections` (12px, muted) and "9 connections" (`card.connections`, how many titles it connects to, as the card badge says), between the reality and "Click to go there".
- **Changed:** Time bar (`404:1028`): a new Window property. State = Default is Window = One lane (`404:858`), State = Pinned is Window = All lanes (`404:943`), and the new State = Default, Window = Several lanes (`465:709`) has a 28px window over What If…?, the Sacred Timeline and Earth-828 (rows 0.6 to 3.4 in code), as App Screens' Multiverse frames show them.
- V6, behind the switch.
- **Ticket:** Realities (Batch 36).

## DS · 2026-11-30 · Time bar window follows the view

Published 2026-11-30 by Andre (Changelog row `460:671`); Time bar and Bridge card read Current. App Screens: the four Multiverse frames' Time bars took the published version. Those frames show three lanes (What If…?, the Sacred Timeline, Earth-828), and an instance can't move the window, so their window showed one lane until the next release's Window = Several lanes. Andre, reviewing the Multiverse, 2026-11-30: "Can we try a version in which depending on your zoom level, the preview window on the mini timebar changes its height as well", then "draggable up and down also".

- **Changed:** Time bar (`404:1028`):
  - The window is as tall as the lanes on screen, not only as wide as the time on screen. State = Default now shows the Sacred Timeline at card level: a 14px window around its line. State = Pinned keeps the bar's whole height (every lane on screen).
  - It drags up and down to move between the lanes, stopping where the first or last lane lands.
  - Description rewritten and cleaned of stray HTML entities: a dot hovered on the bar outlines its card at its lane's opacity (30% on the Sacred Timeline, 55% elsewhere); a lane's track hovered on the canvas, like its name, thickens its line on the bar.
- **Changed:** Bridge card (`446:837`) description and its section note: the lane-start stub ("↓ Earth-828 begins", W2) is clickable; hovered, its line thickens and its name underlines.
- V6, behind the switch.
- **Ticket:** Realities (Batch 36).

## DS · 2026-11-30 · Time bar answers the canvas

Published 2026-11-30 by Andre (Changelog row `450:671`); Time bar reads Current. App Screens ("Screens · 2026-11-30 · Time bar answers the canvas"): the four Multiverse frames' Time bar took it. Andre, 2026-11-30: "Hovering a card on Realities view isn't making it's equivalent dot on the timebar change."

- **Changed:** Time bar (`404:1028`):
  - The open title's dot is now 6px, solid ink, with a 1px background ring. It was 10px with two rings, which ran into the next lane ("not touch the elements around them"). Hovered dots are the same size.
  - Description: a card hovered on the canvas shows its dot's card over the bar and thickens its lane's line; a dot hovered outlines its card on the canvas; a lane's name hovered on the canvas thickens its line; the lanes on screen read stronger (616 at 50%, others at 85%).
  - V6, behind the switch.
- **Ticket:** Realities (Batch 36).

## DS · 2026-11-30 · Wayfinding

Published 2026-11-30 by Andre (Changelog row `446:843`); Edge cue, Bridge card and Time bar read Current. Notion "The Multiverse: wayfinding across lanes", Round 1 (Explorations "12 · Wayfinding"); Andre, 2026-11-30: "W1 + W3, with W2's stubs only where a lane begins. — yes", plus room where the story jumps far. V6, behind the switch.

- **New:** Edge cue (`446:824`, App bar & navigation; Side = Above, Below; Reality and Count text), a lane running above or below the screen in the Multiverse (W1).
- **New:** Bridge card (`446:837`, Name and Leads text), a bridge hovered (W3). Its section also notes the lane-start stub (W2) and the long-jump label ("≈ 3,200 years").
- **Changed:** Time bar (`404:1028`) description. The dots sit at their titles' places on the canvas; a lane hover changes only the track's width; a two-finger swipe pans and a pinch zooms.
- **App Screens:** "Screens · 2026-11-30 · Wayfinding" (row `269:16611`): new The Multiverse · wayfinding — Light (`269:15707`) / Dark (`269:15926`). They show the multiverse bridge hovered, with the Bridge card, and Earth-10005 and Earth-86445 as Edge cues running below.
- **Ticket:** The Multiverse: wayfinding across lanes (Batch 36).

## DS · 2026-11-30 · Selected glow

Published 2026-11-30 by Andre (Changelog row `445:671`); Spatial card reads Current. Spatial card (`14:59`), Ring = Selected: the soft glow under the card was a hard-coded gold (Phase 1 at 40%), a leftover of the phase ring. It now takes `highlight-border` (ink at 22% in Light, 53% in Dark), so the selected card reads ink, like its ring. Found while App Screens took "Neutral phases". Ticket: Neutral phases (Batch 36).

## DS · 2026-11-30 · Neutral phases

Published 2026-11-30 by Andre (Changelog row `440:694`); every changed asset reads Current, and the retired phase variables, hidden from publishing, read Unpublished. Notion "Neutral phases: color means reality, everywhere"; Andre, 2026-11-30, before Realities ships: no dot on a Sacred Timeline card, the character card's bar seen/unseen only, share cards and celebrations neutral too, straight to code.

- **Variables** `phase-1` … `phase-6`: retired. They are hidden from publishing and kept only for the archived explorations that still use them; code dropped `--phase-*` and `--color-phase-*`.
- **Spatial card** (`14:59`): the year line's phase dot is now "reality dot". It is hidden unless the new Reality dot property is on, for a title outside the Sacred Timeline, and its fill takes that reality's variable. Ring = Selected's border and glow are `reality-616` (ink); in code the selected ring is the title's reality color.
- **Band label** (`20:38`): ink.
- **Phase N as muted text:** Phone title row (`63:691`), Details panel (`19:104`) and Details sheet (`37:801`) set "Phase N" in `muted-foreground`.
- **No dot:** Phase header (`16:87`), Phone phase header (`63:642`), Picker dialog (`23:43`) and Filter chip Kind=phase (`36:671`) lose their phase dot.
- **Phase badge** (`24:44`): retired to the new Retired section on Cards & posters; the app no longer has a PhaseBadge.
- **Color · Roles:** the Phases card is gone (83 roles in 13 families).
- **Ticket:** Neutral phases, with the Realities batch (Batch 36).

## DS · 2026-11-30 · Earth-86445 blue

Published 2026-11-30 by Andre (Changelog row `436:5227`); `reality-86445` reads Current. Andre, reviewing The Multiverse, 2026-11-30: Earth-86445 and Earth-10005 "both use red", so the color coding "doesn't make much sense"; he picked blue ("Blue (A)").

- **Variable** `reality-86445` (Color): now aliases `blue-50` (Light) and `blue-64` (Dark), instead of `rose-50` / `rose-67`. Rose sat 15° of hue from Earth-10005's red. `src/index.css` and `docs/design-tokens.md` match. No component changed: every Reality tag, Lane label, Time bar, Minimap tip and Visit mark showing Earth-86445 takes the color through the variable.
- **Ticket:** Realities, with the Realities batch (Batch 36).

## DS · 2026-11-30 · The Multiverse

Published 2026-11-30 by Andre (Changelog row `430:3860`); every changed asset reads Current. Realities Round 8, approved in Explorations, "10 · Realities" (Round 8 `291:9720`, with the kept Round 7 frames `282:7693`); Andre, 2026-11-30: "Design approved, let's build Round 8". Every size is taken from the built code. App Screens ("Screens · 2026-11-30 · The Multiverse", row `250:15803`): Story order — Light / Dark are now The Multiverse — Light (`238:14712`) / Dark (`238:15085`), with one gray Multiverse line per pair of titles, the cards' faces, the 92px time bar and the new sort label. Every instance of the changed components on Desktop and Phone took the published versions, Filters open included. The fill-override scan found nothing new in those frames.

- **Time bar** (App bar & navigation, `404:1028`; Default `404:858`, Pinned `404:943`): 92 tall (was 78). The window sits 6px above the lanes' track (y 20) and is the lane span + 16 tall (51). The era years sit along the bottom (y 76), under the window and clear of it. New: the current title's marker on one dot in both variants, Loki (season 1): a 10px dot, a 2px `background` ring, then a 1.5px `foreground` ring (`404:899` and its rings `430:802`, `430:803`); in Pinned the dot and the outer ring are `brand` (`404:984`, `430:804`, `430:805`). The year and Doomsday labels now take `text-label` and `text-caption` (semibold). The description says so. `spatial-chrome.tsx` `TimeBar`.
- **Minimap tip** (`405:842`), Kind = Lane (`405:814`) is a size up from Kind = Title: max width 400; padding 14 top and bottom, 20 right, 12 left (`spacing-3_5`, `spacing-5`, `spacing-3`); a 14px gap; posters 40 × 60 stepping 14px (up to four); the heading in `text-heading` with a 10px reality dot; `text-label` lines in `muted-foreground`, "4 titles · branches", then "Click to go to its lane". Title, Window and Doomsday don't change; each is capped at 360 wide. `TimeBar`'s `MinimapTip` (`big`).
- **Spatial card** (Cards & posters, `14:59`), Ring = Guide stop (`77:1300`, `77:1312`): the same treatment as Ring = Selected, in `guide-current`. That's a 1px border, a 1px ring and the 0 14 36 -12 glow at 40%, with no outline set off the card. The set's description now explains one selected look everywhere. The stepper's current title uses the same treatment in the character's color, with no 3px ring, big glow or lift, and a card that's both Up next and current shows only the current ring. It also adds the Multiverse's char-mark rule: from 42% up, "Name +N" with three faces replaces the year line. The name is the title's lead who's in other titles, else whoever reaches the most titles; +N counts every other character it shares with any title. The rule is off while a search is on. `spatial-card.tsx` `SHADOW.at`, `SHADOW.current`; `app.tsx` `multiverseMarks`.
- **Filters panel** (`38:797`) and **Filter sheet** (Dialogs & sheets, `36:705`): every switch is one height. Status, the phases 1–6, the release switch and Type are 40px buttons in a 46px track (3px padding, 2px gap, `radius-lg`); the sheet is 45 in a 51 track at the phone size. The release switch reads "All · Out now · Coming soon" (was "Out and coming"). `header-controls.tsx` `FiltersPanel`, `MenuSwitch`.
- **App bar** (`295:762`), View = Connections (`295:709`): the sort button reads "The Multiverse · Start to end", since desktop Connections now opens on it. The list and phones keep "Story order". `header-controls.tsx` `sortName`.
- **Sort menu** (now component set `430:3847`; `38:699` is its View = Default variant, so every instance stays linked). View = Default is the list and phones, unchanged. View = Connections (`430:3794`) is desktop Connections: The Multiverse first, "Every Earth and timeline, in story order", above Release date, with no separate Story order row; Order reads Start to end / End to start. `header-controls.tsx` `SortList`.
- **Multiverse line** (new, App bar & navigation, its own section `430:3848` after Line tooltip, component set `430:3859`). No line or thread component existed. State = Rest (`430:3855`): one line per pair of titles in `muted-foreground` at 40%, 2.25 wide. State = Hover (`430:3857`): the pair's main character's color (Peter Parker's, a data color set per instance, as on Thread label), 3.6 wide. The description says a line is drawn only when both cards' centers are on screen, the lines carry no names, and a hovered card's lines each take their pair's main character's color. `app.tsx` `FloatingConnections` (`merged`), `--thread-merged` / `--thread-merged-rest` in `src/index.css`.
- **Not matched exactly:** the Multiverse line's Dark opacity (45% in code) can't be shown, since a paint opacity doesn't change by mode, so the description gives it. Guide stop's 40% glow is stored as `guide-current`'s Light value, as Selected's is, since a bound color drops the 40%.
- **Ticket:** [Realities](https://www.notion.so/4279e188029f818ab1b3e875899be173), Round 8, with the Realities batch.

## DS · 2026-11-29 · Realities, hover card and plain zoom

Published 2026-11-29 (Zoom control and Count menu read Current); App Screens' Story order frames then took Style=Plain. A follow-up to the release below, from what the App Screens update needed and Andre's ask after the publish.

- **Zoom control** (App Bar & navigation, now component set `414:678`; `20:32` is its Default variant, so every instance stays linked): Style = Default, Plain. Plain has no surface, border or shadow; the value is semibold `foreground` with no dividers; − and + are 28 wide. In Story order it sits at the right end of the Time bar. `spatial-chrome.tsx` `ZoomControl` `plain`.
- **Count menu** (`405:879`): its description adds the row hover. Hovering or focusing a row shows that reality's Reality card (Size=Short) to the menu's right, as the (i) in Filters does. Nothing drawn changed.
- **Ticket:** [Realities](https://www.notion.so/4279e188029f818ab1b3e875899be173), with the Realities batch.

## DS · 2026-11-29 · Realities

Published 2026-11-29: one release with the Connections canvas's Realities work (that session adds its part here). Every changed component and the seven `reality-*` variables read Current after the publish. App Screens ("Screens · 2026-11-29 · Realities"): new Story order — Light (`238:14712`) / Dark (`238:15085`), the card level in 2024 with three lanes, their labels, the multiverse bridge, two visit marks, the count pill and the time bar; the count pill replaces Title count on Connections, Follow the thread and Connections overview; Filters open takes the rebuilt Filters panel. The Story order zoom took Style=Plain with the follow-up release above. Title count stays: phones still use it.

- **Variables:** Color gains `reality-616` (alias `foreground`), `reality-tva` (`gold-55` / `gold-74`), `reality-whatif` (`purple-49` / `purple-60`), `reality-828` (`teal-52` / `teal-68`), `reality-10005` (`red-50` / `red-68`), `reality-86445` (`rose-50` / `rose-67`) and `reality-visited` (alias `muted-foreground`), scope fills, code syntax `var(--reality-…)`; Primitives gain `teal-52` (#007979) and `teal-68` (#4bb3b3). Matching `src/index.css` and docs/design-tokens.md.
- **Reality tag** (new, Lists & rows, component set `400:730`): the dot and the name in the reality's color; Reality × Name (Colored, Muted); text `fs-label`. `src/app/title-details.tsx` `RealityTag`.
- **List row** (`16:61`), **Phone title row** (`63:691`), **Up next** (`20:51`), **Guide stop** (`45:670`), **Search suggestion** (`41:759`), **Character card** (`81:729`), **Guide card** (`147:696`): a Reality (or Realities) switch, off by default, shows the reality mark as built: after the meta line; "in 3 realities" under the character card's title; "crosses 4 realities" with a dot per reality on the guide card (the card now hugs its rows). Up next and Guide stop take the Titles list's meta line ("Phase 3 · Set in 2018–2023"); the guide stop's reason is on its own line.
- **Details panel** (`19:104`) and **Details sheet** (`37:801`): a Crossing switch shows the crossing line under the story line ("Visits Outside time and the Void"). On the panel the hero text is placed by hand, so a screen that turns it on moves the lines below.
- **The Connections canvas's lanes** (approved in Explorations, "10 · Realities", Round 6, `269:6445`; built 2026-11-29, not shipped yet). New, each in its own section on App bar & navigation, after Phase line, every reality color bound to the `reality-*` variables:
  - **Lane label** (component set `404:850`): the reality's dot, name (`text-label` semibold) and "N titles · <what the lane holds>" (`text-caption`, muted); Reality (616, tva, whatif, 828, 10005, 86445) × Folded (false, true: "hidden · N titles"). `src/app/spatial-chrome.tsx` `LaneLayer`.
  - **Time bar** (component set `404:1028`): the minimap, 1266 × 78; six 1px lanes in the realities' colors, a dot per title (the 64 drawn as a plain picture), the window with its year above, Doomsday, the eras under it; State = Default, Pinned (Loki's ten titles as brand dots, the rest faded). `spatial-chrome.tsx` `TimeBar`.
  - **Minimap tip** (component set `405:842`): the light hover card (popover, `radius-xl`, shadow-md) with nested Posters; Kind = Title, Lane, Window, Doomsday. `TimeBar`'s `MinimapTip`.
  - **Count pill** (component set `405:871`): the white pill with 8px corners (`radius-md`), the count and `icon/chevron-down`; State = Default, Hover, Open, Filtered ("2 of 64 · Outside time ×"), Hidden ("60 of 64 · What If…? hidden ×"). `spatial-chrome.tsx` `ContextSummary`.
  - **Count menu** (`405:879`): "On the canvas" and the six realities, each with checkbox, dot, name and count; What If…? unchecked, "Hidden". No "Jump to" section (Andre dropped it). `ContextSummary`. Hovering a row shows the Reality card (Size=Short) to its right (added after the publish, Andre, 2026-11-29; the description says so, nothing drawn changed).
  - **Visit mark** (`405:929`): the chip under a card, a `reality-visited` dot and "visits Earth-838". `spatial-chrome.tsx` `VisitMark`.
- **Filters panel** (`38:797`), rebuilt to R6-8: 420 wide, 24px sides, 20px top and bottom, `radius-2xl`; Clear in the header; Status; When (phases 1–6, then Out and coming / Out now / Coming soon); Where (six reality pills, each with dot, name and an (i)); What (Type, then the budget pills); the match count at the bottom. Released only and the Phase chips are gone. `src/app/header-controls.tsx` `FiltersPanel`.
- **Filter sheet** (Dialogs & sheets, `36:705`): the same panel at the phone size, each (i) a 28 × 28 tap target, then Show N titles. `src/app/phone-header.tsx` `FilterSheet`.
- **Reality card** (new, App bar & navigation, after Filters panel, component set `406:944`): the (i) card, a popover 340 wide: poster stack, dot and name, what it is, "Titles: …", "Who: …"; Size = Short (Earth-828), Long (Sacred Timeline: four posters and "+50"). `header-controls.tsx` `RealityCard`.
- **Ticket:** "Reality marks across the app: list, phone, search, Up next, guides, link previews" · Batch 36.

## DS · 2026-11-29 · Details pass

Published 2026-11-29 by Andre. App Screens: "Screens · 2026-11-29 · Details pass" (after the publish).

- **Details panel** (Details & thread, `19:104`) and **Details sheet** (Dialogs & sheets, `37:801`): no year in the eyebrow ("Phase 1 · Film"; the release line gives it); the runtime right under the release line, which sits 6px under the title on desktop; one story line last, "Set in 2023 · What If…?" (the reality, in the note's `muted-foreground`, only outside the Sacred Timeline), filling the hero's width so a long line wraps, with the hourglass in an `icon-box` as tall as the line so it sits on the first line's middle. Portuguese release days read "Lançado em 24 Set. 2025". Approved in Explorations, "11 · Details pass", Round 1 (`239:2402`). Built 2026-11-29: `src/app/title-details.tsx` (`StoryLine`, `TD_SURFACE`), `i18n.js` (`releaseDateStyle`).
- **App Screens** (updated 2026-11-29, after the publish): Connections — Light `16:6270` / Dark `16:6661` and Details sheet — Light `17:4952` / Dark `17:5267` show the new hero; the year is dropped from their eyebrow overrides, and the phone sheets were swapped from an older copy of Details sheet (`192:21652`) to the published one.
- **Ticket:** "Details panel: a layout and content pass, desktop and phone" · Batch 36.

## DS · 2026-11-29 · Phase cluster and Mini card

Published 2026-11-29 by Andre. App Screens: "Screens · 2026-11-29 · Capped ring" (before the publish) and "Screens · 2026-11-29 · Connections overview" (after it).

- **Mini card** (new, Cards & posters, after Spatial card, component set `381:775`; Size=Laptop is `377:1084`): a title's whole 2:3 poster with no bar, with the card's fill (`card`), border (`border`) and `elevation-card`; its nested Poster is exposed, so a screen picks the title. Size=Laptop is 56 × 84 with 5px corners (no token; the code takes width / 12), Size=Large 72 × 108 with `radius-sm`. In the app the width is fitted to the screen. Round 5, built 2026-11-29: `src/app/spatial-chrome.tsx` `PhaseLine` (`.mini-card`).
- **Phase line** (new, App bar & navigation, `377:1093`; drawn first as Phase cluster and renamed before the publish): one phase in the overview below 40% zoom, in place of its row and lines: a plain heading (the Phase text property, `text-body` semibold in `foreground`: phases carry no color, which only ever means a reality, Andre, 2026-11-29, "Yes, neutral phases"; then the Caption text property, "6 titles · 2008–2012", `text-caption`, `muted-foreground`) 8px above every title in the phase as Mini cards 6px apart. Round 5, built 2026-11-29: `spatial-chrome.tsx` `PhaseLine`.
- **App Screens** (updated 2026-11-29, before the publish): Connections with a title open — Light / Dark show the capped ring: five lines to Civil War's closest titles on the frame (What If…?, the sixth, is off the frame) and "+29 more" (Button outline xs) under the lead name. After the publish (2026-11-29): Connections overview at 15% — Light `227:14074` / Dark `227:14323`, six Phase lines with every title as a Mini card (Size=Laptop), from library instances only.
- **Tickets:** "Connections: a capped ring" and "Connections: zoom levels" · Batch 36.

## DS · 2026-11-29 · App Screens catch-up

Published 2026-11-29 by Andre. App Screens: "Screens · 2026-11-29 · App Screens catch-up".

- **Shelf header** (new, Guides & Up next, `368:4320`): the heading of a Guides shelf (Stories, Characters, Events): the label (`text-label`, semibold, uppercase, 0.04em, `muted-foreground`), See all (Button ghost xs at 28 tall) and the round outline scroll arrows (Icon button outline, 28, radius 14, 16px chevrons); text property Label, switches See all and Arrows. `src/app/guides-ui.tsx` (`g-shelf-head`).
- **App bar** (`295:762`): View = Guides (`368:743`): Guides current in the view switch, Sort and Filters hidden, as on the Guides pages.
- **Phone app bar** (`34:662`): the Filters button after Sort (outline, 50 wide, 14px `icon/filters`), as the app draws it.
- **Details panel** (`19:104`) and **Details sheet** (`37:801`): the runtime line under Set in ("2 h 6 min", `dim`, as `RuntimeLine` in `src/app/title-details.tsx`), and the Where to watch and Part of chevrons at the right edge. The panel grows 22px for the new line.
- **Thread view** (`44:650`): the drawer's close × at the top right, beside Back to details.
- **App Screens** (updated 2026-11-29 after the publish): Follow the thread — Light / Dark rebuilt from the app's own layout (Civil War at 88%, its lines lit and named with library Thread labels, the others at rest; App bar View = Connections; 59 drawn lines). Titles (phone) — Light / Dark: Phase 1 and Phase 2 headers, Thor as Up next, the phone Up next card. Guides, Guide page, Guide complete and Event guide — Light / Dark: App bar View = Guides; on Guides the two drawn shelf labels became Shelf header instances (Stories with See all and arrows, Continue without). Connections and the Details sheet: Civil War's runtime, 2 h 27 min. The Phone page is laid out in app order, Light frames above their Dark ones. Structure check 50 of 50 clean; the only fill overrides are the Zoom control's in Dark frames (the Dark translucent token, on purpose).
- **Not covered:** the Continue shelf's count ("2 guides") and Manage button, which the Shelf header doesn't draw; cast portraits stay placeholder circles.
- **Ticket:** "App Screens: catch up with the app (check of 2026-11-28)" (Design). `tools/figma/screens.json` lists the 20 newer frames: "Figma check: list the 20 newer App Screens frames in screens.json" · Batch 35.

## DS · 2026-11-28 · Fewer labels

Published 2026-11-28 by Andre. App Screens: "Screens · 2026-11-28 · Fewer labels".

- **Thread label** (new, Details & thread, `353:691`): Kind = Name | Count, text properties Name and Count. Name is a character on the canvas, its dot and outline in the character's color (a data color, set per instance) on `background`, text `art/text-tag` in `foreground`; Count is "+N more", in `border` with no dot. Shown for the title in focus, selected or hovered, every line of the pair view, and a hovered ring card's spoke. A 2px hard shadow, as the app draws it (`labelEls`, `src/app/app.tsx`).
- **As built** (2026-11-28, after Andre's review): no "+K more threads" count (it read as unclear); a long line with one character gets its name where it fits, placed last, otherwise it stays unnamed; the pair view and a hovered ring card list everyone they share (up to eight). The component's description says so. Explorations › Fewer labels: "Round 3 · v3 · as built · 2026-11-28".
- **Spatial card** (`14:59`), every variant: the phase dot (`phase`, in the meta `line`) shows with the year only, its visibility bound to Year, so a card whose Char mark takes the year's place has no dot (Andre, 2026-11-28: "Drop the phase dot on Char-mark cards"; beside a portrait the phase color read as the character's). `src/app/spatial-card.tsx` `CardText`.
- **App Screens:** Connections — Light / Dark (Civil War's ring): the first circle's cards show the Spatial card's Char mark in place of the year, as the build draws them, and with the published update no phase dot. The library Thread label under Civil War, "Steve Rogers · in 9 of these" (Kind = Name, Steve's color), at the frame's card scale (0.73). Follow the thread — Light / Dark: no change. Explorations › Fewer labels, Round 3: its labels swapped for the library Thread label.
- **Ticket:** "Connections: fewer labels (none on hover, one per bundle, never stacked)" · Batch 34 (code).

## DS · 2026-11-28 · Canvas lines and selected card

Published 2026-11-28 by Andre. App Screens: "Screens · 2026-11-28 · Canvas lines".

- **Spatial card** (`14:59`), Ring = Selected (`310:664`): the phase ring around the border goes from 2px to 1px (2px with the border; still bound to the phase color), and the glow from `0 20 50 -8` at 70% to `0 14 36 -12` at 40%, as in the app (`SHADOW.selected`, `src/app/spatial-card.tsx`).
- **App Screens:** every drawn connection line (the "connections" and "thread lines" groups) at one 2.25px width, 278 lines in all (was 3px or 2px): Connections, Follow the thread, First visit 0 / 1 / 4 / 6 and About, Light and Dark, desktop and phone (`LINE_W`, `src/app/app.tsx`).
- **Tickets:** "Connections: one line width everywhere (2.25 px)" and "Connections: a quieter outline and glow on the selected card" · Batch 33 (code).

## DS · 2026-11-27 · About

Published 2026-11-27 by Andre; About dialog, Illustration, Tour card, Button, icon/arrow-right and the retired About dialog · Welcome read Current afterwards. App Screens: the new About frames and the Tour card swaps below ("Screens · 2026-11-27 · About"); every other Button instance takes the Trailing icon properties with Update all, and looks the same (off by default).

- **About dialog** (`119:1765`; Desktop `117:875`, Phone `119:825`), rebuilt to the approved design B · v3 (Explorations › About, `131:9503`): the logo and ×; the Illustration · Welcome drawing beside the descriptor (`text-title` on Desktop, `text-heading` on Phone) and one muted line; one list of three equal rows, hairline dividers, each led by its own drawing, with a title, a detail line and a 14px chevron (Take the tour again, What's new, Share Red Thread); credits as a source list (label · value), then the required TMDB notice and the fan-project line. Surface `surface-raised`.
- **Retired:** About dialog's **Kind = Welcome** variants (the old first-visit welcome, replaced by First visit welcome) moved out of the set to the page's Retired section as "About dialog · Welcome (retired 2026-11-27)" (`320:3653`), still linked for any file that uses them; About dialog keeps only Device. No App Screens frame used either Kind. Delete once no file uses it.
- **Illustration** (`293:2004`): new **Drawing = Take the tour** (`317:829`), **What's new** (`317:830`) and **Share** (`317:831`), from the About exploration's parts, in the set's form (paper, locked ink bound to `foreground`, `card` and `brand`, pinned to Light).
- **Tour card** (`300:2756`, all ten variants), as built after Andre's review rounds: × (Skip tour) in the top right corner in place of the Skip tour button; Back from step 2; Next with a trailing arrow (Finish on step 5, no arrow); the current dash 16px (Phone 14px), the others 6px (Phone 5px); the words clear of the ×; Phone shows words only (no drawing), 16px padding; no caret.
- **Button** (`11:127`'s set): new **Trailing icon** (boolean, off by default) and **Trailing glyph** (instance swap, default `icon/arrow-right`), an icon after the label in every variant, colored as the label.
- **Icons:** new `icon/arrow-right` (`318:4352`; lucide ArrowRight, `tools/figma/icons.js`).
- **Tickets:** [About: the new style, after the first-visit tour](https://app.notion.com/p/4259e188029f81c1abf9f25ee4383f83) and [First visit](https://app.notion.com/p/4259e188029f81638bd8f0ddc816756e), Batch 31 (with the code).

## Screens · 2026-11-27 · Selected card

- **App Screens:** after "DS · 2026-11-27 · First visit finish" (Spatial card Ring = Selected), Connections (Light `16:6518`, Dark `16:6691`) shows Captain America: Civil War selected at the same size as its neighbors, Ring = Selected in its Phase 3 color, instead of the old enlarged copy (213 wide; the app no longer draws one). The six Phone First visit frames had the same enlarged Civil War card at rest; it is back to its neighbors' size, Ring = None, since nothing is selected on a first visit.
- **Ticket:** [Connections: one selected card at its own size](https://app.notion.com/p/4259e188029f818e8133fefec0bd6319), Batch 31.

## Screens · 2026-11-27 · About

- **App Screens:** new frames "About — Light" and "About — Dark", built from library instances only over the Connections canvas (scrim bound to `welcome-scrim`, 10% in Light, 50% in Dark):
  - Desktop: the About dialog centered (`160:12806`, Dark `160:13861`);
  - Phone: the About sheet docked at the bottom (`160:20065`, Dark `160:21118`).
  - In the Dark frames, Take the tour's seven `dash` layers are bound to `background` (white, the drawing being pinned to Light), as in the approved Dark rows: the dashed route runs off the paper and would vanish on the dark surface. The app does the same with a Dark copy of the drawing (`take-the-tour-dark.svg`).
- **Tour card** instances swapped to the published card: Desktop "First visit · 4 Watch your way" (Light, Dark) and Phone "· 1 Look around" (Light, Dark; the card is shorter without its drawing and stays docked 10px above the nav bar).
- **Ticket:** [About: the new style, after the first-visit tour](https://app.notion.com/p/4259e188029f81c1abf9f25ee4383f83).

## DS · 2026-11-27 · First visit finish

Published 2026-11-27 by Andre; Spatial card, First visit finish and Settings panel read Current afterwards. App Screens takes it with Update all (the "First visit · 6 Finish" frames).

- **First visit finish** (`302:3598`): the Desktop headline is `text-display-sm` (30px, as the welcome's); the Doomsday choice drops its red outline on Desktop and Phone, so the three read as equal choices rather than a next step (Andre, 2026-11-27).
- **Settings panel** (`40:810`): "Show the welcome tour again" (was "Show the welcome again"); Portuguese "Mostrar o tour de boas-vindas de novo".
- **Spatial card** (`14:59`): new **Ring = Selected** variant (`310:664`), the selected title at the same size as every card, now that the app draws no enlarged copy of it: border and a 2px ring in the title's phase color (bound to `phase-1`; set per title, as for the phase dot) and a soft glow below in that color at 70% (stored as `phase-1`'s Light value, since a bound variable can't carry the 70%). `spatial-card.tsx` `SHADOW.selected`. Ticket: [Connections: one selected card at its own size](https://app.notion.com/p/4259e188029f818e8133fefec0bd6319), Batch 31. App Screens has no frame with a selected title, so it takes this with Update all and nothing else changes.
- **Explorations** (not the library): the v5 finish frames (Light, Dark, Português) match, and the phone step 2 frames lose the spotlight's ring (Iron Man's card has its own red outline, as on desktop).
- **Ticket:** [First visit](https://app.notion.com/p/4259e188029f81638bd8f0ddc816756e), Batch 31 (with the code).

## Screens · 2026-11-27 · First visit

- **App Screens:** new first-visit frames, Light and Dark, built only from library instances over the Connections canvas (no Details panel; the App bar and Phone nav bar on View = Connections; scrims bound to `welcome-scrim`):
  - Desktop: "First visit · 0 Welcome" (`151:13290`, Dark `151:21539`), "· 4 Watch your way" with the Sort menu, a Spotlight and Tour card step 4 (`151:13913`, Dark `151:21574`), "· 6 Finish" (`151:14570`, Dark `151:21610`);
  - Phone: "First visit · 0 Welcome" (`151:17149`, Dark `151:19804`), "· 1 Look around" with Tour card step 1 docked above the nav bar (`151:17853`, Dark `151:19838`), "· 6 Finish" (`151:18407`, Dark `151:19871`).
- **Explorations:** the v5 Dark row's 37 fills moved from the draft `surface-raised` to the library's; the draft collection "Draft tokens · First visit" was removed (nothing else used it).
- **The finish, updated** (2026-11-27, after "DS · 2026-11-27 · First visit finish" was published): the four "· 6 Finish" frames (Desktop `151:14570`, Dark `151:21610`; Phone `151:18407`, Dark `151:19871`) swapped to the published First visit finish (30px Desktop headline, no red outline on the Doomsday choice); the Desktop dialog re-centered (477px tall now) and the Phone sheet re-seated on the bottom edge.
- **Step 4's spotlight** (Andre, 2026-11-27): it now hugs the open Sort menu only, 6px around it, in App Screens' "First visit · 4 Watch your way" (Light, Dark) and the Explorations v5 step 4 frames (Light, Dark, Português). Around the menu and its button together, the ring cut across Filters, since the menu is wider than the button and opens under it.
- **Ticket:** [First visit](https://app.notion.com/p/4259e188029f81638bd8f0ddc816756e).

## DS · 2026-11-27 · First visit

Published 2026-11-27 by Andre; every changed set and component read Current afterwards.

- **Illustrations** (new page, after Icons): the **Illustration** set (`293:2004`), one variant per drawing: Welcome, Look around, Pick, Follow, Sort, Track, Guide, Mark seen, Explore. Each has a `paper` layer (white fills bound to `card`) under a locked `ink` layer (`foreground`, `card`, `brand`), and every variant is pinned to the Color Light mode, so a drawing keeps black ink on white paper in Dark. Imported from the approved design's "Parts · current" as SVG; vectors scale with the instance.
- **Dialogs & sheets › First visit** (section `300:867`):
  - **First visit welcome** (`300:1309`, Device: Desktop dialog 600 wide, Phone sheet), with Headline, Body and Caption text properties;
  - **Tour card** (`300:2756`, Device × Step 1–5);
  - **First visit finish** (`302:3598`, Desktop panel of three cards, Phone sheet of three rows);
  - **Spotlight** (`300:868`): resize the instance to the control; dims the rest with `spotlight-dim` and draws the 2px brand ring. It sits in a clipping specimen frame so its dim stays off the page.
- **App bar** (`295:762`) and **Phone nav bar** (`295:780`) become sets with **View** = Titles (the old components, same nodes and keys) | Connections. The explorations faked Connections with overrides.
- **Variables:**
  - `surface-raised` (Color): Light → `popover`, Dark → new primitive `neutral-24` (#1f1f1f, oklch 0.239). The welcome, sheets, tour card, finish and their drawing panels.
  - `spotlight-dim` (black 40% Light, 70% Dark) and `welcome-scrim` (black 10% Light, 50% Dark): the alpha is in the token.
  - `fs-display-sm` 28 → 30 on Desktop and Phone; `text-display-sm` follows. It moves the welcome headline and the About and What's new dialog titles together (Andre, 2026-11-27: "Yes, raise to 30").
- **Foundations:** Color · Roles has 89 roles (`surface-raised` under Surfaces; `spotlight-dim` and `welcome-scrim` after `veil-light`); the `neutral-24` swatch; the `text-display-sm` row reads 30px.
- **Ticket:** [First visit: a graphic welcome on Connections, and coach marks that build on today's hints](https://app.notion.com/p/4259e188029f81638bd8f0ddc816756e), Batch 31 (with the code).

## DS · 2026-11-28 · File reorganization (no publish needed)

- **Pages:** the list now runs Cover, Read me, Changelog, then "--- Foundations ---", "--- Components ---" and "--- Archive ---".
  - New pages: Read me, Typography, Layout, Elevation.
  - Renamed: Foundations → Color, Primitives → Base controls, App bar & controls → App bar & navigation, Lists & meters → Lists & rows.
  - Posters: its set and catalog labels moved into a Poster section on Cards & posters, and the emptied page was removed.
- **Color:** the page leads with the 38 primitives. Below them, Color · Roles is 14 family cards with four specimens per row. Each role is drawn the way it's used, on the Light and Dark page backgrounds side by side: a fill, ink on its fill, text, a wash, an edge, a ring, a line, a bar or dots. Overlays sit over striped artwork. Andre picked this on Explorations "08 · Color roles display" (A · v1). It replaces the two small swatches per role, which hid dark colors in Dark. The frame is 7,729 px tall (it was 8,140).
- **Foundations frames:** 1,440 px wide, 400 px apart (Grid stays 2,000).
- **Components:** one section per component on all seven component pages (54 sections), with the code file, use and status in each header. Desktop sits left and phone right. Guide promo and Guide header have their variants stacked.
- **IDs:** unchanged. Every component still reads Current, so there was nothing to publish. Save a named version with this name.
- **Ticket:** [DS file reorganization](https://app.notion.com/p/4269e188029f8120afc6c9b92ba62b00).

## Screens · 2026-11-26 · Solid bars, radii, three color merges

- **App Screens:** took today's three Design System releases with Update all ("Foundations reboot, four color merges", "Solid bars, named corner radii", "Three color merges").
  - **Before the update:** 46 overrides moved off the merged variables: 30 strokes to `input`, and 16 more off `progress-track`, `on-image-veil` and `chip-border`.
  - **After the update:** 4 Phone Details sheet chip strokes moved to `input`. Two of them dropped a hand-set 14% opacity that doubled the token's own.
  - **Phone page:** Update all had missed it. 52 instances (Phone app bar, Phone title rows, Phone nav bar, Details sheet) were still on the old library copy; they were swapped to the latest, with their overrides kept. Every instance on both pages is now on the latest version.
  - **Scan:** no references to deleted variables, and no corner-radius overrides. The two Titles Up next rows keep fill overrides that equal their component's.
- **Ticket:** [Tokens: second consolidation pass](https://app.notion.com/p/4249e188029f8162b6defaced6350216).

## DS · 2026-11-26 · Three color merges

Published 2026-11-26 by Andre.

- **Variables:** three near-duplicates merged, with every binding moved first (283 in the Design System, 16 overrides in App Screens). Color goes from 90 to 87 variables:
  - `progress-track` (brand at 22%) into `brand-tint-strong` (20%);
  - `on-image-veil` (78%, the connections count on a card's poster) into `on-image-ground` (82%);
  - `chip-border` into `input` (Dark goes from 14% to 15% white).
- **Foundations · Color · Roles:** the three rows removed; 86 roles.
- **Ticket:** [Tokens: second consolidation pass](https://app.notion.com/p/4249e188029f8162b6defaced6350216), Batch 30 (with the code). Andre approved each on the comparison board.

## DS · 2026-11-26 · Solid bars, named corner radii

Published 2026-11-26 by Andre. App Screens took it the same day.

- **Tier 1:** Foundations · Color · Roles shows `progress` and `ring` as "→ brand" rows, without swatches, since they only point at `brand`.
- **Glass bars made solid:** App bar, Phone app bar, Phone nav bar and Band label use `background`, and their background blur is removed. Nothing ever scrolled under them, so the 95% `background-glass` never showed. `background-glass` stays for the Character card and Up next, which float over the Connections canvas.
- **Corner radii:**
  - New variable `radius-xs` (4px, `calc(var(--radius) * 0.4)`), with a row on Foundations · Spacing & radius.
  - Desktop components' unbound corners are bound to the named radii.
  - Desktop thumbnails, posters, the year tag and the keyboard key go from 3 or 5px to 4px, as `radius-xs`.
  - Phone thumbnails and posters go to 4.5px, `radius-xs` at 112.5%.
  - Circles, pills, 1 and 2px bars, and component-set containers are unchanged.
- **Ticket:** [Tokens: second consolidation pass](https://app.notion.com/p/4249e188029f8162b6defaced6350216), Batch 30 (with the code).

## Screens · 2026-11-25 · Up next rows

- **App Screens:** in Titles (Light, Dark), the Up next row had an old fill override, `brand` at a hand-set 10% opacity. A paint bound to a variable keeps a hand-set opacity only inside the library, so the Design System's re-publish turned that row solid red. It now uses the List row's own `brand-tint`, which carries its alpha. A scan of both pages found no other instance overriding its component's fill. The remaining differences are Dark-mode translucent tokens, whose opacity Figma takes from the token.
- **Ticket:** [Version control for the Design System and App Screens](https://app.notion.com/p/4249e188029f81ac91afdfcd89830a92) (found while backfilling this log; Andre reported it).

## DS · 2026-11-26 · Foundations reboot, four color merges

Published 2026-11-26 by Andre. One publish carries both pieces of work: the Foundations reboot and the token merges below. App Screens took it the same day ("Screens · 2026-11-26 · Solid bars, radii, three color merges").

- **Variables:** four Color duplicates merged, with every binding moved first (322 in the Design System, 30 stroke overrides in App Screens; the rest of App Screens follows when it takes this update): `brand-foreground` into `on-color`, `progress-done` into `seen`, `button-outline-border` into `input`, `switch-thumb-off` into `switch-thumb`. Color goes from 94 to 90 variables. The survivors' descriptions name what they took in. Nothing changes on screen: each pair had the same values in both modes.
- **Foundations · Color · Roles:** the four rows and their "Same as" chips removed; 89 roles. The page now says the remaining "Same as" roles are kept apart on purpose.
- **Ticket:** [Tokens: consolidate the ten color aliases](https://app.notion.com/p/4249e188029f815b9d22e6f8bbe2de96), Batch 29 (with `src/index.css` and the components).

Foundations reboot, the same release:


- **Foundations page:**
  - An index frame.
  - Color · Roles: 93 roles in 14 groups (89 after the merges above) by use, Light and Dark swatches bound to the variables, each role's token, aliases and use, and a "Same as" chip on the ten alias groups.
  - Color · Primitives by hue.
  - Type: each style with its desktop and phone sizes and its use.
  - Size steps: aliases resolved; the old frame showed "NaN" for four of them.
  - Spacing & radius, Elevation and Grid kept as they were.
- **Descriptions:** 108 written, so every variable has one.
- **Typeface collection:** the five headline pairing modes removed. Only "Live · Inter" is left; the removed modes' values are recorded on the archive page.
- **Archive:** a "--- Archive ---" divider page, and under it the Foundations explorations (Headline pairings, baked to literal fonts, and Theme test), the Foundations before the reboot, and the Titles picked character drafts.
- **Ticket:** [Foundations reboot](https://app.notion.com/p/4249e188029f81adbf94fba943c7b3f7).

## DS · 2026-11-25 · Two-line names (published twice)

- **Library:** a name too long for its box now takes up to two lines, then "…", in Character card (Desktop, Phone), Up next, Phone Up next, Thread stop, Cast row and Phone title row.
- **Char mark:** the Phone row size is now 13.5 px (text-caption at the phone root, 112.5%).
- **App Screens:**
  - Character pinned (desktop, phone; Light, Dark): Peter Parker stepped to "Your Friendly Neighborhood Spider-Man", 8 of 11.
  - Character card, Up next, Thread view, Details panel and all 38 Phone title rows moved to the published versions.
- **Ticket:** [Library: two-line names](https://app.notion.com/p/4239e188029f819d9460f8faa4335c9c). The code shipped in V5 Batch 27.

## DS · 2026-11-25 · Startup loader

- **Library:** the Startup loader component set (`234:716`, Bounce, drawn at rest) and its description: it ships as CSS keyframes.
- **App Screens:** the Startup screen frames (desktop, phone).
- **Ticket:** "Startup loader: a branded Lottie animation instead of the plain spinner" (V5 Batch 27).

## DS · 2026-11-24 · Char mark

- **Library:**
  - New component Char mark (`224:740`): Size (Row, Phone row, Card, Phone card, Selected card) × Faces 1–3, with a Name text property.
  - A Char mark switch on List row, Phone title row and Spatial card, plus a Year switch on Spatial card.
  - Spatial card `Release=coming` drops "Series".
- **App Screens:** Character pinned and Search open (desktop, phone) show the marker; 38 Phone title rows moved to the published version.
- **Tickets:** "Titles: show the picked character on each of their title rows" and "Connections cards: the Coming soon pill runs into a series card's right edge" (V5 Batch 26).

## DS · 2026-11-23 · Where it leads; guides after Batch 21

- **Library:** Guide destination and Phone guide destination ("Where it leads", the event guide's destination card); the guide components updated to the guides as they are after Batch 21.
- **App Screens:**
  - Guide page, Before Doomsday (the eight-stop event guide).
  - Thor's seven-stop guide.
  - The Infinity Stones and The Thanos arc cards matching the app.
- **Tickets:** "Library: Where it leads…", "Design System: guide components show the guides as they are after Batch 21", "App Screens: Thor's seven-stop guide", "App Screens: the eight-stop Before Doomsday guide", "App Screens: The Infinity Stones and The Thanos arc cards match the app" (Design; the repo records shipped in V5 Batch 27).

## DS · 2026-11-21 · Library states

- **Library:**
  - The states the app draws that the components didn't have yet: guides not followed, and the List row's Up next.
  - Complete variants of Guide card, Guide header and Phone guide header, and the Seen guide stops.
- **App Screens:** Guide page, Thor, complete (every stop seen).
- **Tickets:** "Library: the states the app draws that the components don't have yet", "Library states: a Complete state for the guide header…" (Design; the docs shipped in V5 Batch 21).

## DS · 2026-11-19 · Upkeep, Countdown, About dialog

- **Library:**
  - The Poster set (`100:696`, one variant per catalog title), nested in every poster slot.
  - Countdown promoted to a component (`104:701`), and a Countdown switch on the guide promos and guide headers.
  - A "Retired · not for new designs" section.
  - About dialog (`119:1765`) rebuilt from the live app, and the Welcome dialog retired.
  - Posters refreshed after the catalog audit.
- **App Screens:** posters through the Poster set everywhere.
- **Tickets:** "Figma library upkeep…", "Figma library: rebuild the Welcome and About dialogs…", "Catalog audit…" (V5 Batch 18).

## DS · 2026-11-18 · Translucent tokens, neutral canvas, Character card

- **Variables:**
  - Seven translucent color roles that carry their alpha: `popover-ring`, `border-soft`, `background-glass`, `on-image-veil`, `seen-foreground-soft`, `foreground-strong`, `muted-soft`.
  - The light canvas moved from `slate-97`/`slate-95` to `neutral-97` and the new `neutral-95`.
- **Library:** Character card (Desktop, Phone) replaced the Character banner and pill, which were retired.
- **App Screens:** Character pinned frames (desktop, phone), and the canvases' gradient.
- **Tickets:** "Library: translucent strokes and fills render solid outside the library", "The pinned character's card" (V5 Batch 17).

## DS · 2026-11-17 · The library finished, App Screens, grid, palette named

- **Library:** the components not built yet (Filters panel, Settings panel, search suggestions…), the phone components and the Spatial card's Ring.
- **Variables:**
  - The 49 colors the components mixed by hand became 30 named roles.
  - A Grid collection (Phone, Tablet, Desktop, Extra wide) and grid styles.
  - The Typeface collection with five headline pairings, an exploration (removed on 2026-11-25).
- **App Screens:** the file created ("Red Thread – Screens" then): the key desktop and phone screens, Light and Dark, built only from library instances.
- **Publishing:** the Design System moved to the AFR folder and published as a team library.
- **Tickets:** "Finish the Figma library", "A screens file built from library instances", "Define a layout grid", "Move the Design System file to the AFR folder and publish it as a team library", "Headline fonts: try stylish headline and body pairings" (V5 Batches 13 and 14).

## DS · 2026-11-17 · First library

- **Foundations:** the variables (Primitives, Color Light and Dark, Type, Radius & Spacing, Size steps), the effect styles for elevation, and the text styles.
- **Library:** the component library built from the running app with `tools/figma/`, a Cover, and Icons.
- **Tickets:** "Build the Figma foundations…", "Build the Red Thread component library in Figma", "Token cleanup before the Figma foundations", "Connect Figma to code and make Figma the source of truth" (V5 Batch 12).

## Before the library

- **V4 (2026-10-31 to 2026-11-01):** the design system lived in code: shadcn/ui on Base UI, Vega style, a design-system preview page, and V3's palette and type moved onto the tokens. There was no Figma library.
- **V5 setup (2026-11-14 to 2026-11-16):** the shadcn pass, then the first hi-fi explorations in Figma (Explore E, the guides pages) in the earlier explorations file `HFwjyn1zLiNJGSfGtSfrr3`, and the "Before (V4)" captures with audit notes (`iDkkTvrXqP08Kxrs3XMfVf`).
