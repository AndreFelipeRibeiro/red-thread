# Red Thread

Formerly MCU Connections (a working title).

An interactive explorer for the Marvel Cinematic Universe: films and series on
a spatial map, connected by shared actors and characters. V3 adds seen/watchlist
tracking, Google sign-in and cloud sync across devices.

- [Production](https://redthread.tv/) — published from `main`; V7's code
  since 2026-12-20 (V6 since 2026-12-02, tag `v6.0`). The project's own `mcu-connections.vercel.app` and
  `www.redthread.tv` redirect there.
- [V7 preview](https://red-thread-git-version-70-afr-bfcd.vercel.app/) — V7
  staging, published from `version/7.0` (also at `red-thread-v7.vercel.app`).
- [V6 preview](https://red-thread-v6.vercel.app/) — V6 as frozen at the V7
  split (2026-12-20): Batch 14 plus Batch 15, before the Explainers and Beyond
  the MCU, published from `version/6.0` (tag `v6-final`, with a noindex rule
  for every address).
- [V5 preview](https://red-thread-git-version-50-afr-bfcd.vercel.app/) — V5 as it was left at the split (2026-12-03), published from `version/5.0` (frozen at `c40db5e`, plus `81c2b99`, a noindex rule for every address).
- [V4 preview](https://red-thread-git-version-40-afr-bfcd.vercel.app/) — V4 as released, published from `version/4.0`.
- [V3 preview](https://red-thread-git-version-30-afr-bfcd.vercel.app/) — V3 as released, published from `version/3.0` (rebuilt 2026-12-05 after Vercel deleted the pre-rename build; the old `mcu-connections-git-version-30` address answers 410).
- [V2 preview](https://red-thread-git-version-20-afr-bfcd.vercel.app/) — V2, the first Vite build, published from `version/2.0` (the `v2-import` tag plus a noindex rule; added 2026-12-05).
- [V1b preview](https://red-thread-git-version-1bclaude-afr-bfcd.vercel.app/) — V1b, the Claude Code single-file explorer, published from `version/1b_Claude` (the archived HTML file as is; added 2026-12-05).
- [V1a preview](https://red-thread-git-version-1acodex-afr-bfcd.vercel.app/) — V1a, the Codex build, published from `version/1a_Codex` (the archived May 2026 build output, committed as built; added 2026-12-05).
  See the changelog for approved maintenance changes and deployment checks.
- Work continues on `version/7.0`; [catalog audit and sources](docs/CATALOG-AUDIT.md).
  The Notion master backlog (one board for every version) is the roadmap and
  the live queue. [docs/V5-KICKOFF.md](docs/V5-KICKOFF.md) is the V5 brief
  (V4 and V3 Tasks, [docs/V4-KICKOFF.md](docs/V4-KICKOFF.md) and the original
  [phase checklist](V3-TASKS.md) are kept as history).
  Future changes still require review and approval before committing/pushing
  and a separate approval before merging to main. Email/password Phase 6 is deferred.

See the [dated changelog](CHANGELOG.md) for commit-by-commit history and the
[privacy review](docs/PRIVACY-REVIEW.md) for the repository audit and its limits.
Production counts visits with Vercel Web Analytics: cookieless, with no
consent banner, and only an open guide, the view and a post's `ref` kept from
the address (`src/analytics.ts`; the privacy review lists what it records).
It is switched on in the Vercel project's Analytics tab.

## Features

- Spatial connection canvas with pan, zoom, draggable cards and cast highlighting.
  On phones the zoom control stays hidden and shows only while you zoom.
  Release/Chrono open closer and centred on the titles in view; closing a title's
  details glides the camera back to where you were.
- Three sections: **Connections** (the Spatial canvas), **Titles** (the List)
  and **Guides** (the Guides page, then the open guide). Connections and Titles share one
  sort and one set of filters: what you apply in one stays applied in the other. Titles' heading carries the progress ("44 of 60 seen", a bar
  and the share). On desktop they are tabs in one header row: the wordmark,
  the tabs, search ("/" focuses it), Sort and Filters (Type is inside Filters),
  the Seen and Watchlist pills with their counts, "Mark what you've seen",
  then sync, Settings and Account; the row fits from 900px in English and
  Portuguese. On phones they are the bottom bar; the header holds the wordmark
  and the search, Settings and Account buttons, and one row below it holds
  Sort, Filters, the Seen and Watchlist pills and "Mark what you've seen".
  The header is the same on Connections and Titles; neither has a second
  row. "See connections" in a title's details selects
  it on the canvas.
- Exploring a title (Explore E, V5 Batch 10): the details are one component,
  a panel on desktop and a sheet on phones, with Where to watch and Part of
  collapsed. **Cast and connections** lists each person with "in N more"; a
  chevron opens their other titles as posters, and a poster hops the details
  (‹ comes back). Tapping a person opens their **trail**: their titles on one
  line in their color, the one you came from marked. On desktop Connections
  that is the **character view** (V5 Batch 17), where each surface has one
  job: the person is pinned (`?char=`), their titles sit in one row in the
  current order (the timeline), their **card** top right is the stepper, and
  the panel keeps the details of the title you came from as the current one.
  The stepper's title has the quiet gray outline and the thread is drawn
  plain. The photo on the card opens their trail in the panel (a row opens
  that title, ‹ the person comes back, ‹ the title closes it). Phones and
  Titles keep the trail on its own, with See on canvas (or Highlight in
  Titles) to pin them. **Follow the thread** lists every
  connected title on a red line, by year, with who connects them; on desktop
  Connections lays those titles out in one row by release while it is open.
  A selected title's ring frames its first circle at a readable zoom and
  draws only its own lines, one per title ("Tony Stark +3"). On phones a tap
  opens the details with no ring (the canvas dims what isn't connected
  behind them), a double-tap on empty canvas switches to a zoomed-out
  overview where cards show their titles alone (there, a tap on a card also
  eases the canvas in toward it as the sheet opens: twice the zoom, at most
  halfway to the reading zoom, and closing keeps that view; Reduce Motion
  jumps, and a guide keeps its own camera), and the All titles widget
  points "↖ off screen" when Up next is panned away. Every phone sheet opens
  up to the same height, 32px below the top.
- A context summary shows what the controls don't: how many titles match and
  which filters are on. On desktop it floats at the top-left of Spatial: the
  count, a removable chip per active filter (search, collection, type, one per
  chosen phase, budget) and Clear all when two or more are on. On phones it is
  a line at the top of the List with the same removable chips under it (only
  when a search or filter narrows it) and a small pill in Spatial (count, how
  many filters, Clear).
- Filters is one panel, a popover on desktop and a bottom sheet on phones:
  Status (All / Unseen / Watchlist / Seen) as a switch whose options show
  their icon and only the picked one its word, Phase as chips with their color dots (one or more; the address carries
  them as `phase=2,3`), Type as a three-way switch, Budget as chips (one;
  picking it again clears it) and Released only as a switch. Filters apply as
  you choose them; the panel counts what matches ("11 of 64 titles match"),
  and on phones its button closes the sheet ("Show 11 titles"). The trigger
  reads "Filters · 2" when filters are on.
- Red is the one interface accent, through tokens in `src/index.css`:
  `--primary` fills buttons (white ink), `--brand` draws accent text, lines,
  focus rings and fills (the guide route, the Up next edge and outline, the
  active section on phones), and progress is `--progress` (red) everywhere,
  turning the seen green (`--seen`) once complete. Seen keeps a muted
  green of its own (`--status-seen`, `--seen-mark` on posters): done is not an
  action.
- Six sort modes: release, chronology, phase, title, IMDb and Rotten Tomatoes.
- Each released title shows its in-story timeframe (e.g. "Set in 1943–1945") on
  list rows and details, alongside the release year. Chronological order
  follows those timeframes, and the mobile Chrono list groups by them.
- A Spatial card's meta line (and the phone's selected card) shows what the
  sort or filter is about, after a reality's dot for a title outside the
  Sacred Timeline (phases have no color): the year (Release, A–Z, By
  Phase, and IMDb or Tomatometer, whose score sits on the poster's
  bottom-left corner), where it is set on Chronological, the budget with the
  Budget filter on; "Series" and a coming title's release badge stay.
- Phones show Titles as a List (the Grid was removed on 2026-11-15; old
  `?view=grid` links open the List), with the desktop List's rules at the
  phone's size: the same phase or era headings with their bar and "4/6",
  no folding and no dimming, the seen mark on the poster, and the Up next
  row's red edge, "Up next" at the start of its meta line and filled check.
  Rows show a 40×60 poster, the title, one meta line (year and phase; where
  it is set in Story order; the score in place of the phase in a score
  order) and Seen as the one button (Watchlist only on titles not out yet).
- Phone lists (Titles, a guide's stops) swipe: a row slid right is marked
  seen, slid left joins the Watchlist; on a title already in that state it
  undoes it. Past a threshold the action runs on release with the usual
  toast and Undo; short of it the row springs back, and a vertical drag
  scrolls. The details keep both buttons.
- One Sort menu (a popover on desktop, a bottom sheet on phones) lists the six
  sorts once each, with a line on what each is for, then an Order switch whose
  labels follow the sort (Oldest first / Newest first, Highest first / Lowest
  first, A–Z / Z–A). Choosing a sort applies its usual direction and closes the
  menu; flipping Order keeps it open. The trigger reads "Release date · Oldest
  first" on desktop and "Release ↑" on phones. Desktop Titles also sorts from
  its column headers (below). In Spatial, connection lines and
  row labels wait for the cards to finish moving after a new layout (row labels
  also after a selection closes), then fade back in. The List and Spatial use
  the same order; unrated titles stay last for either rating direction.
  Changing the sort, the status filter or the phase, films/series and budget
  filters animates the phone and desktop Lists:
  titles glide to their new slots, echoing Spatial. On phones, changes made in the
  filter sheet play when the sheet closes (all off with reduced motion).
- Menus in the desktop toolbar (language, order, filters, account, search
  suggestions) open over the details drawer; the zoom control moves left of it.
- Phase (several at once), film/series, budget, release (Released only) and
  status filters. The header's Seen and Watchlist pills show their counts on
  landing and filter the current section (a second tap clears it; on Guides,
  which has nothing to filter, they open Titles with that status); All and
  Unseen are in Filters → Status. Unseen counts released titles only, so it
  matches "44 of 60 seen". Each state has its icon: a dashed ring, a check
  and a bookmark.
- One name per idea, in both languages: [docs/glossary.md](docs/glossary.md)
  (Connections, Titles, Guides, Seen, Unseen, Watchlist / "Quero ver", Story
  order, Phase 1…). Errors visitors see are plain sentences, never a
  service's own message.
- English and Brazilian Portuguese. The first visit follows the browser/phone
  language; the Welcome screen and Settings let the visitor choose another. Portuguese shows official Brazilian release titles,
  and search matches titles and characters in either language, with or without
  accents ("Capitao" finds "Capitão").
- Share: a title (details), a character's timeline (the ⋯ menu on their
  card on desktop; their sheet on phones), a guide (its card, or once it is finished), your progress
  (account), the app (About, Settings) and a finished phase (the celebration
  toast). Phones open the system share sheet with a short message; desktop
  copies the link and says "Link copied". Links always point at
  https://redthread.tv and open the same title, character or guide; nothing
  personal is shared.
- Share cards: your progress, a finished guide and a celebration share an
  image (1080×1350, drawn on the device) with the link. They use the link
  previews' light style: the posters climb the red thread, lit as far as
  you've seen and faded beyond, with a phase's or guide's own titles on a
  milestone or finished guide. The posters load from TMDB when the card is
  drawn; one that doesn't load leaves its color in its place. Phones that can
  share files send the image through the share sheet; elsewhere it can be
  downloaded.
- Link previews: a shared title, character, guide or explainer shows its own preview card
  in chat apps and social networks (its name, a short description and the
  app's own card art, no studio imagery). The build draws one 1200×630 image
  per title, character, guide and explainer (`scripts/og-previews.js`, a few seconds),
  and `middleware.ts` serves each one's page at its own address with that
  preview's tags. Previews are English (the Portuguese pages use them too);
  unknown ids get the app-wide card.
- Page addresses (Findability 3): every guide, title and character has its
  own address, `/guides/<id>`, `/titles/<id>` and `/characters/<id>`. It
  opens the app exactly as before, on that guide, title or character; the
  page's HTML also carries its own `<title>`, canonical and readable text
  (the guide's stops and their reasons, a title's facts and cast, a
  character's appearances, from `src/share-card/page-text.ts`) for search
  engines and assistants that read pages without running scripts. The text
  is visually hidden and the app's first render replaces it. Old
  `/?guide=…`, `/?title=…` and `/?char=…` links redirect (308) to the new
  address with the rest of the query kept; an unknown id at a page's
  address gets the home page with a 404.
- The Explainers page, `/explainers` (`/pt/explicativos`), lists every
  Explainer, newest first (`src/app/explainers-page.tsx`). The Explainers
  themselves stay at `/guides/<name>`.
- Index addresses (Findability 4): `/guides` is the Guides tab and
  `/titles` the Titles list (on phones, where the list is the default view,
  the address stays `/`); `/characters` opens the home view. Their HTML lists
  every guide, title or character with a link, and the home page's HTML
  links to all three and to every guide, so a crawler reaches every page from
  the home page. Old `/?view=guides` and `/?view=list` links redirect there.
  A title's page text also lists the titles it connects to (Follow the
  thread's list), and a character's who they share the most titles with.
- Portuguese addresses (Findability 6): every page also has a Portuguese
  address in Portuguese words: `/pt`, `/pt/guias`, `/pt/titulos`,
  `/pt/personagens`, and `/pt/guias/antes-de-doutor-destino`,
  `/pt/titulos/homem-de-ferro`, `/pt/personagens/peter-parker` for each
  guide, title and character. The slugs come from the Portuguese names and
  are frozen in `src/share-card/pt-slugs.ts`, so renaming a title never
  breaks a link; `node tools/pt-slugs.mjs` gives a new id its slug. The build
  writes each Portuguese page's own copy (`lang="pt-BR"`, Portuguese title,
  description, text and structured data), and every page in both languages
  links to its twin with `hreflang` (en, pt-BR, x-default). A `/pt` address
  opens the app in Portuguese, the app writes and shares addresses in the
  language on screen, and switching language moves the address to its twin.
  Brazil's names and release days apply there: "Vingadores: Doutor Destino"
  (17 December 2026) and "*Os Novos Vingadores"; each Portuguese title page
  also gives its original title, so searches for the English name find it.
- Search and crawlers (Findability 1): the build writes `robots.txt` (every
  crawler allowed, the search and AI crawlers named, the sitemap linked) and
  `sitemap.xml` (the home page, the three index pages and every guide, title and character address,
  each in English and Portuguese with its `hreflang` alternates, and each
  dated by the day its page last changed), from `src/share-card/site-files.ts`.
- Page dates (Findability 17): every build fingerprints what each address
  serves to crawlers and compares it with production's `/page-dates.json`
  (`src/share-card/page-dates.ts`). Unchanged pages keep their date, new and
  changed ones get the build's, and the build publishes the new list
  (`noindex`) with what was added, changed or removed. `PAGE_DATES_LIVE`
  points a build at another list (a URL, a file, or `none`).
  Everything off `redthread.tv` (staging, previews) answers
  `X-Robots-Tag: noindex` (`vercel.json`, and `middleware.ts` for the pages
  it serves), so only production is indexed.
- For AI assistants (Findability 7): the build also writes `llms.txt` (what
  Red Thread is, then every guide, title and character at its address, in
  the llmstxt.org format) and `llms-full.txt` (every guide's stops in order
  with their reasons); robots.txt points to both.
- Structured data (Findability 5): every page's HTML also carries JSON-LD
  from `src/share-card/structured-data.ts`: WebSite, Organization and
  WebApplication on the home page; an ordered list of films and series for a
  guide or a character; a Movie or TVSeries with its cast for a title; a list
  for each index page; and breadcrumbs. No `sameAs` until Red Thread has
  profiles elsewhere.
- IndexNow (Findability 14 and 17): after each merge to `main`,
  `node tools/indexnow.js` tells Bing and the other IndexNow engines which
  pages that deploy added, changed or removed (from `/page-dates.json`), so
  they don't wait to find out; `--all` sends every address in the sitemap.
- Text size: Settings → Text size (Small / Default / Large) scales every
  piece of text, and the controls around it, except the Spatial cards (zoom
  the canvas for those): 87.5 / 100 / 106.25% on desktop, and a step larger
  on phones, 100 / 112.5 / 125%; controls never get smaller than the default,
  saved on the device. A larger default font size in the browser enlarges the
  app's text too. On an iPhone or iPad it starts from the system Text Size
  (the two smallest steps → Small, xLarge and up → Large) until a size is
  picked in Settings. The default size has no informative text under 12px.
- Settings (the gear in the desktop toolbar and the phone app bar; a panel
  from the right on desktop, a sheet on phones), laid out like a phone's own
  settings app in grouped lists: theme (a Light / Dark / Auto segmented
  control), language, the where-to-watch country, Reduce motion (off follows
  the device's reduced-motion setting, on always cuts animation), celebrations
  (confetti when a phase or guide is finished), and actions for this device
  (reset guide progress, show the welcome again, clear everything saved in
  this browser, with a confirmation). Changes apply at once. Signed-in
  visitors' settings sync to their account; signed out, they stay on the device.
  With a keyboard, D and L switch to the dark and light themes (not while
  typing or in a menu; the phone layout too, for a tablet or phone with a
  keyboard). The other single keys (V5 Batch 17): 1 2 3 the sections; R M P A
  I T the sorts (again flips the order; the Sort menu shows each key; M,
  for the Multiverse, is Story order, and C still works unlisted); U S W 0
  what's shown (again shows all); F Filters; / search; ? the list of keys.
  Settings → Keyboard shortcuts turns every single key off (WCAG 2.1.4). and opening a title closes Settings so its details show (Settings
  slides out, then the details slide in).
- First-use hints (V5 Batch 17, `src/app/hints.tsx`): a small bubble whose
  arrow points at what it's about, once per device: Connections' first visit
  (a card), a title's ring (Cast and connections), the character view (the
  step arrows), a guide on Connections (its ×). It goes when its action is
  taken, or with × or Escape (Escape dismisses the hint alone). None over the
  welcome, a sheet or a dialog, and no canvas hint on a shared link's landing.
  Settings → Show the welcome again resets them. Automated browsers get them
  only with `mcu.hints.qa` = '1' in localStorage.
- In the toolbar's segmented groups (sort, type, collection, view, the filter
  choices) and the phone collection row, the selection slides to the item
  you pick rather than switching over; with Reduce motion it moves at once.
- Small motion elsewhere, all off with Reduce motion: icon buttons give a
  little when pressed; progress bars and guide meters fill; marking a title
  pops its check and ticks the Seen / Watchlist counters; cards a filter
  brings back fade in; Up next slides to the next title; a pinned
  character's thread draws itself along their titles.
- Desktop Titles is your path through the catalogue in an order you choose.
  Its header is the same as on Connections (search, Sort, Filters, the
  status pills and "Mark what you've seen"). Below it, a
  slim header row (#, Title, Released, IMDb, RT) sorts with one click and
  reverses with a second; it and the Sort menu are one state with the
  address's `sort` and `order`. Release date and Phase group the rows by
  phase, Story order by in-story era, and each heading shows a short
  segmented bar, one segment per released title, red when seen ("4/6"). The column sorts are one flat
  ranked list. Rows show the poster, the title with its phase and setting,
  the year, the IMDb and RT chips, Seen and Watchlist; a seen title keeps
  full strength and carries the cards' seen mark in its poster's corner. "64
  titles" appears only when a search or filter narrows the list. A row opens
  the details drawer. The list sizes itself to its own width in two steps:
  Regular, and Large from 84rem (1344px), with bigger posters, type and rows.
  The column is up to 1480px wide.
- Up next (the first released, unseen title in the order, tab and filters)
  is marked in its Titles row with a red edge, an "Up next" pill and a filled
  "Mark seen", and on Connections its card has a red outline (an open
  guide's next stop too); the list opens with that row in view. The compact card
  (Up next's poster and name under "All titles · 43/60 seen · Up next", ✕ in
  the corner and the progress under them; no ✓, the details mark it; laid
  out like an open guide's card) is the same card in the
  same place on Connections and Titles: the top-right corner on desktop,
  docked above the bottom bar on phones (the list's last row scrolls clear
  of it). ✕ hides it, and the outline, until the next visit. Phone
  Connections cards use a 17px title and a 12px meta line in the same card
  size, so the layout is the same on both.
- Cast drawer on desktop; List and Spatial views with detail sheets on mobile.
- Details read the same on desktop and phones: poster beside the phase, type,
  year, title, release date and story timeframe; then IMDb and RT scores
  ("Ratings after release" for a title not out yet), the budget ("Not
  published" when unknown), Seen and Watchlist, the synopsis and the cast.
  Both surfaces render one shared body (`TitleDetailsBody` in `mobile.tsx`).
- Up next suggests what to watch now: the first released title you haven't
  marked seen, earliest first in release order (story order on Chronological),
  or the first of the list itself on A–Z, IMDb and RT. It follows the
  Watchlist tab, a pinned character and the type, phase and budget filters,
  and says so in one line. It is the compact card's second row (above) and
  is marked in its own row in Titles; with nothing to suggest (all caught up,
  the Seen tab) the card shows progress alone.
- The Guides page opens with a hero for the guide in focus: a followed guide
  leading to a release in the next 60 days, else the most recent one you
  follow; with none, the guide the promotion rules pick, shown not started.
  Its stops sit on a thread (seen ones dimmed with the seen mark, the next one
  larger with "Mark seen", or "Start guide" when not followed, attached to it,
  and an event guide's destination last with its date). Below, shelves of
  guide cards (4 across on desktop, sideways on phones; "See all" and ‹ ›
  past 4); a shelf needs at least 4 guides, so smaller groups share one. Each
  card shows three posters, its name and size, and a status row: a progress
  bar only for a guide you follow, "2 of 6 seen" with "+ Follow" otherwise,
  "✓ All 10 seen" once finished. Under the hero, the Continue shelf holds the
  other guides you follow (the most recent activity first): each with its
  next stop ("Stop 6 of 7: …"), progress, "Open guide →" and the next poster
  with Mark seen ("Seen" on phones); "Manage" opens the list of guides.
  Marking a stop seen inside an open guide follows it, with a toast whose
  Undo takes the mark back and stops following; seen marks anywhere else never
  follow a guide. A followed guide is unfollowed once every essential stop
  is seen. With a followed guide in focus and nothing narrowing the view, Up
  next in Titles and on Connections is that guide's next stop. Followed
  guides are kept on the device (`mcu.guidesFollowed.v1`) and, signed in,
  travel with the account's preferences; the old remembered guide becomes
  the first one.
- Shelves follow each guide's group: Stories, Characters, Teams and Corners
  of the universe, each needing 4 guides (a smaller group joins "More
  guides"); event guides other than the hero sit with the stories until
  there are 4.
- Phone Spatial opens on your Up next title once you've marked anything
  seen: each order (and Recenter) centres it at a readable zoom, at one card
  size in every order. A first visit, or one with everything
  seen, opens on the start of the order instead; a Seen, Unseen or Watchlist
  filter frames its matches.
- Where to watch: a section of the details, closed until you open it (the
  cast folds the same way), lists the services offering a released title in
  your country (stream and free with their logos, rent or buy on one line),
  with one link to TMDB's page for all options and prices. The country is
  guessed from the browser (language, then time zone, then the US) and can be
  changed in the section; it is kept on this device only. The data is a dated
  snapshot from JustWatch via TMDB (`watch-data.js`), refreshed by a
  maintainer script; the app makes no API calls of its own. United States and
  Brazil to start; titles not out yet show their release date instead.
- Guides: short, curated paths through the catalogue (a Guides button in the
  desktop toolbar and the phone app bar). Catch up before Avengers: Doomsday,
  the Infinity Saga essentials, Spider-Man, the Avengers films, the Multiverse
  Saga and the animated series, plus twenty more since Guides 4/4: eleven
  characters, three teams, three corners of the universe, the Infinity
  Stones, Thanos, and an event guide before Secret Wars. A guide marked
  `draft: true` in `src/data/guides.ts` shows only in development and on
  Vercel previews until it is approved (none are now). Each
  stop says why it is there, and every stop counts: a guide is just the
  titles that matter for its storyline (optional stops were dropped on
  2026-11-16), numbered in viewing order. An open
  guide works like a pinned character: the List and Grid show its stops in
  order with the next one marked, Spatial lays its stops out in one row, draws
  the route between its numbered cards (an arrow on an event guide's
  destination) with the character threads among them arcing underneath, as
  in Follow the thread, and flies in to the next stop (− or Fit shows the
  route), the
  stepper walks the stops and then an event guide's destination, Up next
  suggests the next stop, Escape, "‹ Guides" or the Guides tab closes
  it (closing is how to see every title again: a guide shows only its own),
  any unseen stop can be skipped from the List, the Grid, the details or a
  Spatial card (it stays listed, minimized, with Unskip, but
  leaves the progress count, the next stop and the stepper; remembered per
  guide on the device; marking it seen brings it back),
  the controls it doesn't use are dimmed with a tooltip and kept for when it
  closes (Filters, type and collection always; the layout tabs and Order
  outside Spatial), Spatial lays out every stop whatever the filters. In
  Guides an open guide is a page of its own: "‹ Guides" (back to the list,
  where it was scrolled), the kicker ("Event guide · Dec 18 · 33 days to
  go"), the title as a switcher (the guides you follow with their progress,
  then the others, then All guides: a dropdown on desktop, a bottom sheet on
  phones), the blurb, progress with Mark N more seen, Following / Follow,
  Share, and See connections (V5 Batch 17), which opens Connections with the
  guide on, landing as a shared guide link does; an event
  guide's "Where it leads" (the destination and its Watchlist) sits in the
  right column on desktop and after the stops on phones. Its stops are the
  Titles list in the guide's order: number, poster with the seen mark,
  title, one meta line, the stop's note (two lines at most on phones), Seen
  and Watchlist (Seen alone on phones, where a swipe adds to the Watchlist),
  and the next stop with the red edge, "Up next" and filled check. On Connections
  one card sits top right on desktop (where Up next sits without a guide),
  and on phones one dock at the bottom; both are the compact card: the next
  stop's poster and name under "Before Doomsday · 3/5" (the poster and name
  open its details, where it is marked seen), ✕ in the corner, then the red
  progress with ‹ › at its end and the current stop outlined; the canvas
  opens on the next stop,
  and `?guide=` shares it. The guide you are following reopens when you come
  back to the home page (until you close or finish it). Returning visitors
  are offered one guide they haven't finished, in a pop-up led by the poster
  of the release it prepares for: the one whose film is in theaters, once;
  else the one leading to the soonest release in the next 60 days, up to three
  times (the first visit in those 60 days, one in the last week, one the day
  before; at most one release a day and no other guide meanwhile); else the
  guide you follow that leads the Guides page ("Pick up where you left off"),
  at most once a week and three times in all, with no new guide suggested
  while it is unfinished; else The Infinity Saga essentials, else the
  unfinished guide closest to done, each once per device. A finished guide is never offered. Up next and its ring
  wait until the pop-up closes. The choice waits for a
  signed-in account's titles to load.
  Search suggests guides by name, a character
  with a guide offers "See the curated path", and a title's details list the
  guides it belongs to ("Part of", a collapsible section: open, but closed
  while a guide is open; each case remembers its own choice for the visit). Finishing a guide's essential stops bursts
  green confetti each time it becomes complete, skipped stops included (none
  with reduced motion). Every title also
  carries a continuity marker (main, alternate reality or anthology).
- "What have you seen?": a poster wall of every released title, by phase in
  release order, to mark many as seen in one go ("Start with what you've
  seen" on a first visit, "Update what you've seen" after). The first-visit
  welcome offers it ("Mark what I've seen"), and it stays reachable from the
  header's "Mark what you've seen" button and the Seen empty state. No titles
  sit over the art: an unmarked poster has an empty ring, a marked one is
  dimmed with the green check. A bar and "37 of 60 seen" fill as you tap;
  each phase has its count, a small bar and Mark all (then Undo, then ✓ All
  seen); desktop adds a search. Marking a Watchlist title says it moves to
  Seen. Saving is one change with one toast and Undo (no extra confirmation:
  the button names the number); closing with unsaved picks asks first. A
  full-height sheet on phones, a 760px dialog on desktop.
- The synopsis is short and spoiler-light (three lines, then See more),
  written for this app in each language.
- Shareable addresses: the open title, a pinned character, the view, sort,
  order and catalogue filters live in the URL (for example
  `/titles/thor-ragnarok?sort=chrono&phase=3`: the open title, else the
  guide, else the pinned character is the path, the rest the query;
  `src/share-card/addresses.ts`), so a view can be bookmarked or
  sent. A link opens exactly that state; what it leaves out takes the app's
  defaults. `&explore=thread` with a title opens its Follow the thread (the
  horizontal line on Connections and the timeline in the panel; the thread
  sheet on phones), and leaves the address when you go back to the details.
  The language goes in only as the Portuguese prefix (`/pt/titulos/…`,
  above). The Seen / Unseen / Watchlist filter, the search text and anything
  from the account never go in. On phones, Back and Forward close
  and reopen the details.
- Release status at the precision it is known: "Released May 2, 2008",
  "Coming December 18, 2026", or "Expected March 2027 · day not yet confirmed"
  for a title with only an announced month (never counted as released, even
  once the month passes). Titles not out yet carry an Upcoming or Expected
  badge on cards and rows; released titles carry none.
- Selecting a title in Spatial arranges the titles that share its characters in
  rings around it, closest when they share the most; on desktop the selected
  title is drawn slightly larger. Unrelated cards fade out
  while the rings show (and come back when it closes), and lines are drawn
  among the ring's titles only. On desktop a click on empty canvas closes the
  selection, as a background tap does on phones. While a title is selected the
  count pill reads, for example, "17 of 64": the titles left on the canvas.
- When a search or filter leaves no titles, Spatial says so and offers to clear
  the search, the filters or both.
- Picking a character in the details highlights them: their titles are laid out
  in the current order (the rings belong to a selected title), with a Their
  titles / All titles switch (only their titles, or everything with the rest
  dimmed; in the Multiverse's lanes "their titles" keeps the lanes, a lane
  without them folds away, and the time bar counts only theirs; phones always
  show only their titles) and a stepper (‹ ›, or the arrow keys) that starts on the title you
  came from and visits each of their titles. The pinned character gets the
  same floating card as All titles and a guide (top right on desktop, left of
  the details panel; docked above the bottom bar on phones): the current
  title's poster with the character's photo on its corner, "Thor · 2 of 11"
  over its name, the progress through their titles with ‹ › at its end, and,
  on desktop, a ⋯ menu with who plays them, See the curated path, Show all
  titles and Share. On phones Up next (on Titles), the pinned character and
  an open guide share one dock card (122 tall: a grabber that opens the sheet, the
  title on one line over its meta line, × at the top right, the progress
  with the seen count or ‹ ›) and have no ⋯: Share and the character's
  guides are in their sheet. Hovering a character in a cast only lights their thread; the
  card comes with the pin. Phones always show only that character's titles;
  stepping in List or Grid scrolls the current title fully into view, clear
  of the card and the top edge. Recast characters (Bruce Banner, James
  Rhodes, Thaddeus Ross, Monica Rambeau) keep one chain across all their
  performers: the menu names whoever plays the character in the title in
  view, with that performer's own title count, while the stepper counts the
  whole chain ("6 of 8").
- On phones, watchlisted titles have a thin amber outline outside the
  Watchlist tab.
- Phone sheets grow with their content up to nearly the screen's height,
  leaving a strip of the page above them on any phone. They close with the × button, a tap on the handle, a swipe down or
  the browser's Back button (each open sheet owns one history entry).
- Spatial timelines have labelled rows: Release by phase, Chronological by
  in-story era (Before 2008, 2008–2012, … 2027–2028), so both read as a
  left-to-right staircase. On a phone every order draws one quiet gray line
  at rest between two neighboring titles whose cards are both on screen
  (since 2026-12-14 the timelines too); a tap lights the tapped title's own
  lines on screen. Desktop's timelines keep their colored lines, at most six
  per pair and a gray "+N more".
  Character labels on a hovered or selected title's
  connections draw above the cards and avoid covering them; hovering a line
  highlights the two titles it joins and names them in its tooltip. Clicking a
  connection brings its two titles side by side (Escape or a background click
  restores the layout); links between titles in the same row arc below it.
  Hovering a character in the drawer lights only that character's lines.
- When a title's details close, the view lands on that title: Spatial centres
  its card at a readable zoom if it opened from elsewhere (Up next, search, a
  guide, a link), or returns to where you were if you clicked it on the
  canvas; the List and Grid scroll its row into view with a brief highlight.
  A pinned character or a guide keeps its own stepping; Back to home wins.
- Escape closes the desktop details unless the search box, a menu or the pair
  view claims it. Details opened from the keyboard take focus and give it back
  when they close.
- The logo (desktop toolbar and phone app bar) is a link home: it clears the
  search, filters, collection tab, pinned character, guide, details and any
  open menu, sorts by Release (earliest first), re-frames Spatial or scrolls
  the List to the top, and brings Up next back. The view stays as chosen.
  Back returns to where you were; Cmd/Ctrl-click opens a new tab.
- In desktop Spatial, Tab reaches each card (then its Seen and Watchlist
  buttons) and Enter opens it; a card tabbed to off-screen glides into view.
- In the desktop List, ↑ ↓ move between rows keeping the column (title,
  Seen, Watchlist) and Home / End jump to the first and last row; with a
  title's details open the details follow, also when it was opened with the
  mouse (↑ ↓ then move from the open title). ← → then step to the previous or
  next title in the order shown, wrapping at the ends, and a screen reader
  hears the title and its position. A pinned character or an open guide keeps
  stepping through its own titles. A row scrolled into view always clears the
  pinned controls, column headers and group header.
- On phones, Spatial's grid layouts (Phase, A–Z, IMDb, RT) open with three
  whole columns and the next column and row peeking past the right and bottom
  edges, so it's clear the canvas pans; the first row sits below the count pill.
- Story order on Connections is the Multiverse on phones too (Multiverse
  (Mobile) build 4/5): one lane per reality, named with its count ("Sacred
  Timeline 54 titles · Earth-616"), the name staying at the left edge as the
  canvas pans both ways. A lane's track runs from its first title to its last
  (a lane of one title has none), the Sacred Timeline at 30% and the others at
  55%; desktop's bridges and notes stay on desktop. Connection lines are 1.25
  on screen, and a pan never snaps. The Sort button and sheet call it "The
  Multiverse" (Portuguese "Multiverso") there, first in the list; Titles keeps
  "Story order". Phones open on Connections in the Multiverse, as desktop
  does (Andre, 2026-12-07); a returning visitor keeps their view (Titles,
  where phones opened before, if none was saved), and a link to a title, a
  guide or a character opens on Titles, as always. The lanes draw the
  Multiverse's quiet gray lines, as desktop does. A lane's name keeps its
  screen size, so zoomed out the lanes spread apart: once the zoom rests
  below the reading zoom, the gap between lanes grows to keep the reading
  zoom's spacing on screen (each name about 35 points under the cards above
  and 10 over its own, so it reads as its own lane's; held, about 25 and
  10), and the camera glides so the middle of the screen stays put;
  zooming back in closes it again. It waits while a
  finger is down or the time bar is held (Andre, 2026-12-07: "Spread lanes
  apart"). A visit mark that a lane's name still covers fades out (150 ms,
  none with Reduce Motion) and comes back once a pan or a zoom parts them.
- Under them, the phone's time bar (Multiverse (Mobile) build 5/5): 96 tall
  above the tab bar, with a dot per title on its reality's lane, the window
  on the part of the story on screen with its year, Doomsday and the eras;
  a pinned character's or a guide's card docks on it. A tap moves the canvas
  there, onto the lane tapped; a tap on a dot lands that title. A drag
  carries the window along the small bar, sideways or up and down (a lane
  every 7, the bar's own, once the finger has gone 6 up or down), the
  window under the finger and the canvas following at once, with no glide
  behind it (Andre, 2026-12-07); the nearest dot only lights while dragging
  and lands on letting go. A pause
  (1 s into the press, the finger still for 0.6 s) grows the bar to its
  lanes (36 to the first, 18 apart, 14 under the last: 140 with six at the
  least, so a Pro Max keeps a lane row and more above it; Andre,
  2026-12-07), the canvas staying put: one bar that grows (the dots spread ×3, the lanes part, the names column slides
  in from the left edge as one panel, the eras fade first where they are,
  the tab bar's buttons step aside; the window's year is the only axis)
  and shrinks back the same way, the year keeping the held label until it
  is small again. It grows by its height and top alone, never a transform,
  so on a phone its top cannot dip while the page is busy (Andre,
  2026-12-07, filmed: "a grey line above moving across the white area").
  Held, the bar grows down over the tab bar, covering it whole to
  the screen's bottom, and its lanes spread to fill it, 18 to 32 apart,
  clear of the home indicator, rising just enough to keep the window's row
  under the finger. Only on the full timeline: with a character pinned or
  a guide open, the bar drags as usual but a hold never grows it, nor
  zooms the canvas or moves the chrome (Andre, 2026-12-07: "save the
  expandable effect just on the full timeline, and on pinned character
  leave the time bar still dragable but not expandable"; a guide too).
  The chrome steps aside: the count pill fades; and from the moment the press settles
  (0.35 s, the finger still), before the bar grows, the app bar's second
  row folds away and the canvas zooms out to 85% around the lane's landing
  line, moving down by the row's room so the cards stay where they are on
  screen, and 375 × 667 keeps a whole lane row and the next lane's name;
  all of it comes back on letting go (Andre, 2026-12-07; not the zoom, and
  the fold without easing, with Reduce Motion). Held, sideways and up and
  down both move the canvas freely (a lane every lane's spacing), and the edges scroll the track (the left zone starts 16 points past the lane names and is at full speed 32 points into them, so a finger touching their edge scrolls back; Andre, 2026-12-07: "some finger overlapping over the lane labels is still fine"); once
  the finger has moved 3 points from where it opened the bar, the window
  follows it at once, even while the bar is still growing (up and down is
  measured from the bar's bottom, which stays put). Less is a held finger's
  tremble: nothing moves, and the window and its year glide on to their
  held places (Andre, 2026-12-07: "the year jumps around").
  While dragging, the dot nearest the window on any lane (within 12, or 18
  held) grows: letting go there lands that title in the middle of the
  screen. Otherwise letting go leaves the canvas where it is, unless the
  window is between two lanes (it settles on the nearer). Then, if no card
  of that lane is whole on screen (none there, or one cut at an edge), it
  waits 300 ms and glides 400 ms along the same lane to its nearest titles,
  centering the nearest one or the cluster around it that fits; a new press
  stops it (Andre, 2026-12-07: "only trigger after release, maybe with a
  slight delay"). Phone Connections has no Up
  next card at any height (Andre, 2026-12-07: it felt crowded on landing);
  Titles keeps it. Phones under 740 tall keep the canvas clear while the bar
  shows: a bar with no eras
  row (its lanes and the year, 60 tall with three lanes), and a pinned
  character's card in one row (poster, name and position over the title,
  ‹ ›, ×). A lane of one or two titles
  (Earth-828, Outside time, Earth-10005, Earth-86445) lands its title in the
  middle of the screen instead, its name centered over it, as in the
  promo's reality views. Phones have no tip over the window: the cards are
  right there. Screen readers get two sliders, Year (by title) and
  Reality (by lane); Reduce Motion makes every move a jump.
- The desktop time bar settles the same way: letting go of its window (a
  drop, or the end of a throw) looks at the lane the window is on, the one
  with a title inside the window (dropped across two lanes, the one with
  nothing there is ignored; Andre, 2026-12-07: "even when one of them
  doesn't have any title showing"). If no card of that lane is whole on
  screen, clear of the bar and of the chrome floating over the canvas, it
  waits 300 ms, then glides 400 ms along the time to its nearest titles,
  centering the nearest one or the cluster around it that fits, so a card
  cut at an edge ends up whole; a card cut at the top or bottom (behind the
  bar, say) lands its lane, as the lane's chip does. A new press on the bar
  stops it; with Reduce Motion it jumps. Panning the canvas itself never
  settles: that stays free for exploring (Andre, 2026-12-07: "the direct in
  canvas interaction and two finger trackpad control should give this fine
  tuned navigation mode").
- Marking a title seen or adding it to the watchlist pops the button and shows a
  toast with Undo; completing every released title in a phase (or the whole MCU)
  adds confetti. The confetti is a Lottie animation ("A · Flutter", made in
  LottieFiles Creator) whose player is fetched only when a visitor is one title
  from a milestone, once the page is idle; until it arrives, the older canvas
  confetti plays instead. A smaller win, a followed guide reaching halfway
  (half its released essential stops, for a guide with at least four), shows
  "Halfway there!" with a star pop from the toast's icon, fetched the same way
  when one stop short; so does a phase reaching half its released titles
  ("Halfway through Phase 3!", for a phase with at least four). A milestone
  plays only the confetti: never both. A visitor's very first seen mark, once
  per device (`mcu.firstSeen.v1`), shows "Your first title!" with the same
  star pop, fetched at their first scroll, tap or key on a screen with Seen
  buttons.
  Marking the newest release seen in its first 7 days (a series by its
  premiere) shows "You're up to date!" with the star pop, fetched while it is
  in its week and unseen; a milestone, halfway or first title on the same
  mark wins. Seen and Watchlist show a count badge (hidden at zero) that
  animates as it changes. Motion is skipped with reduced motion.
- A title not out yet has no Seen button until 7 days before its release day
  (for early screenings), and none at all while only the month is known; the
  Watchlist button is always there. Progress and Up next still count it only
  from release day. A title marked seen earlier keeps its button.
- Progress: in By Phase order each phase has a header with a segmented meter
  (one tick per released title), the count (5/6), a check disc once complete
  and "+N" for titles not yet released. Every other order shows one All titles
  meter over the whole catalogue instead. In both Lists and the phone Grid the
  header pins while its section is on screen and its meter fills as it scrolls
  into view; on Spatial, phase headers sit on pills above their rows and the
  All titles meter floats top-right (desktop) or under the count pill (phones).
  Counts ignore the Seen/Watchlist tab, and the headers stand down during a
  text search or with a character pinned.
- About Red Thread (account menu footer on desktop, account sheet on phones,
  and Settings, for guests too): what the app is, beside the welcome's
  picture; two rows, each with its own picture: What's new (opened in place)
  and Share Red Thread; then credits (the sources, the TMDB notice and the
  fan-project line). First-time visitors get the first-visit welcome instead,
  with the logo in white on a picture that plays as a silent 8-second loop
  (a still with Reduce motion or the browser's data saver on) and two
  buttons, Explore connections and Browse Guides and Explainers
  (a browser with no saved preferences, language, collection or sign-in); to
  see it again, use Settings › Show the welcome again, a private window,
  or add `?welcome` to the URL.
- Search suggestions: from two letters, a list under the search box previews
  matching actors, characters and titles (names in every language). Picking a
  character (or an actor who plays one character) opens that character's view,
  with Their titles / All titles and the stepper, and clears the box; an actor
  with two roles stays a text search. Picking a title opens its details and
  clears the box rather than filtering by its name, so on Spatial it is selected
  among its neighbours; a pinned character steps aside first. A recast
  character offers one row per performer, each naming who played the part.
  Arrow keys, Enter and Escape work; free-text search is unchanged.
  Every screen opens on Connections in Story order (the Multiverse); each
  device then remembers its last view, sort mode and order.
- Seen and watchlist controls on cards and details. Marking a watchlisted title
  seen moves it to seen; un-seeing returns it to untracked.
- Marking many at once. On desktop, "Mark what you've seen" opens the poster
  picker (the List's row checkboxes and bulk bar were removed with Notion
  "Titles 1/5"). On phones every progress header offers "Mark all seen" or
  "Mark 4 more seen" (each phase in By Phase, All titles in every other
  order). Unreleased titles are never marked seen in bulk, anything over 20
  titles asks first, and the toast's Undo puts every title back as it was, a
  replaced watchlist included.
- Guest tracking saved in this browser; Google sign-in merges those marks and
  syncs the collection across devices. Merge precedence is seen > watchlist > none.
  A signed-out guest (when sign-in is available) is reminded once, right after
  marking a 3rd title, that signing in saves the list across devices, and once
  more at 10 (`mcu.signInNudge.v1` remembers it; dialog on desktop, sheet on
  phones; it waits until any open sheet or dialog closes).
- Released-title completion computed from release dates and the local calendar
  date, with a separate watchlist count. Unreleased titles do not affect completion.
- On Connections, Seen, Unseen and Watchlist pack their titles into one row
  (Release, Story) or their grid (the other orders) and hide the rest; the
  camera flies out to the set, then lands on the last seen title (Seen) or the
  first (the others). Titles and the phone lists filter their contents.
- Every strip on Connections lands the same way: a pinned character's row
  and a guide's route fly out to the whole strip, then in to the title it was
  pinned from (or their first) or the guide's next stop. Landings and ‹ ›
  steps all use one zoom: about 2.5 titles across on phones (or the zoom a
  pinch or double-tap set), about 7.5 on desktop. On phones a pinned
  character lands further out, about 4.5 titles across (44% at 390 wide), so
  several of their titles show above the docked card; a guide keeps the
  reading zoom. Both rows fill from the left as on desktop: the first title
  starts at the screen's edge (16px on phones, 48 on desktop) rather than
  centered, and a step never pushes the row past its ends. A strip that
  already fits, or Reduce motion, lands straight away. The flight out and
  back in eases in and out (at least 700ms), and the lanes' names hide while
  the zoom changes, then rise back in once the camera lands, on desktop and
  phones; both time bars' windows glide on the same curve.
- Up next's red outline belongs to the strip on screen: a guide's next stop,
  a pinned character's first unseen title, or the first unseen title in
  Follow the thread's row; with none open, All titles' (or a followed
  guide's). On the character's and a guide's cards, pressing a dash jumps
  straight to that title, as ‹ › would.
  Changing a title's status while a filter is on does not reflow the canvas.
- Named mobile dialogs, keyboard focus handling and accessible pressed states.

## The data

- **99 titles** spanning Phases 1–6 and the titles after Secret Wars, 2008–2028
  (43 films, 48 series, 3 specials, 5 shorts)
- **174 characters**, connecting titles through shared character identities
- Posters and actor portraits sourced from TMDB (credited in About with TMDB's
  notice; TMDB also asks for its logo there, not added yet)
- A poster that is missing or fails to load falls back to a monogram: a
  field in one of nine hues, fixed per title and never the same as its
  release-order neighbour's (a muted deep field in dark; in light, a
  near-white tile with coloured initials and a hairline edge), the title's
  initials in the display face and the year. While a real poster loads, its
  box takes the official poster's main colour (`poster_color` in the media
  data, from `tools/poster-colors.cjs`; the title's accent until a title has
  one); a portrait
  falls back to the character's initials
- IMDb and Rotten Tomatoes scores where available

Titles and cast lists are maintained by hand in [`data.js`](data.js) against Wikipedia's per-character MCU filmographies — this isn't pulled from a live API, so it reflects whatever was true as of the last update. Unreleased titles (anything past a "Not yet rated" badge) carry pre-release cast announcements, which can and do change before release.

### Variant characters

Some actors play more than one identity in the MCU — Jonathan Majors as He Who Remains, Kang the Conqueror, and Victor Timely; Hayley Atwell as Peggy Carter and Captain Carter; the multiverse Peter Parkers in *No Way Home*. Each variant is its own entry in the character map with its own name and connection-line color, but can declare a `prime` identity it threads through:

```js
kang:             { name: 'Kang the Conqueror', color: '#3f9fa8' },
'he-who-remains': { name: 'He Who Remains', color: '#6fd0c0', prime: 'kang' },
'victor-timely':  { name: 'Victor Timely', color: '#2f7f8f', prime: 'kang' },
```

Connections chain on the prime, so *Loki* → *Quantumania* → *Loki Season 2* draws as one unbroken arc — but each segment is still labeled and colored by whichever face actually appeared in that title. Titles where multiple variants of the same identity share a single credit (e.g. all three Peter Parkers in *No Way Home*) collapse to one appearance per title, so that never produces a self-referential loop.

Hovering or pinning a character lights its whole identity thread: Captain Carter lights Peggy Carter's titles too, and the counts in search and in the banner count those titles. A line lights only when both of its cards are lit, so no lit line runs into a dimmed card; a pinned performer lights the titles they are credited in and the lines between them. A segment is labeled with the variant(s) present in both of its titles (*No Way Home* → *Your Friendly Neighborhood Spider-Man* is Tom Holland's Peter), or, where the thread passes from one variant to another, by the earlier title's.

## Running it locally

V4 builds with [Vite](https://vite.dev/); React and ReactDOM 18.3.1 come from
npm, exactly pinned. (V3 had no build step at all — see docs/decisions.md and
docs/V4-PLAN.md for why that changed.) The entry point is `index.html`, which
loads one bundle, `src/main.ts`. supabase-js is the one script still fetched
from a CDN, pinned and with an SRI hash. Inside the bundle the app's files
share their components through `window.*` rather than imports; that is
deliberate for now and docs/V4-PLAN.md §5 explains it.

`boot.js` loads first and shows a startup screen inside `#root` (the pin,
"Loading…") until React's first render replaces it. The pin bounces: "Bounce",
designed in LottieFiles Creator and shipped as CSS keyframes (`boot-bounce`,
`boot-ripple-*` in `src/index.css`), so nothing downloads for it. `boot.js`
picks the mode before the first paint (`<html data-boot-anim>`): when motion
is reduced, or once startup has failed, the still pin shows with the spinner
instead. A bundle that cannot load,
or will not parse, or an error before that render turns it into a short
explanation with a Reload button; a slow start says so after 25 seconds. The
locale files and `i18n.js` stay plain classic scripts, loaded before the
bundle, so that screen is translated.

Install once, then run the dev server:

```bash
npm install
```

```bash
npm run dev
```

Open [http://localhost:8126/](http://localhost:8126/). The port is fixed and
strict: Google sign-in only works from origins the OAuth client allows, 8126 is
the one registered, and the dev server stops rather than quietly moving to
another port. Do not use `file://` for OAuth. Any different port must also be
configured in Google/Supabase before testing sign-in.

To check the real built output rather than the dev server:

```bash
npm run build && npm run preview
```

The catalog does not require Supabase to render. This is not an offline app or
a service worker.

### Theme lab (development and previews only)

In development (`npm run dev`) and on Vercel previews (`*.vercel.app`), press
**Shift+T** to open or close the Theme lab (T alone sorts by Rotten Tomatoes) (Esc closes it too); on a phone, press and
hold the Red Thread wordmark for about a second, or add `?lab` to the address.
It starts closed on every load, with no button on screen. It swaps theme presets live
on the real app: Default, Editorial (from the V5 navigation hi-fi screens) and
Studio, plus the body and display typefaces, the corner radius, the density
and any pasted tweakcn / shadcn export. The choice is kept per device. It never
appears on redthread.tv (`src/app/theme-lab.tsx`).

### Automated checks (optional)

`qa/` holds headless browser checks (Playwright and axe-core) for agents and
maintainers. Set up once with `bash qa/setup.sh` (Node 18+), then run
`bash qa/regress.sh` for the full regression or `node qa/a11y-scan.js` for
accessibility. They are development-only: the site never loads them and Vercel
does not deploy the folder. Details are in [qa/README.md](qa/README.md).

## Supabase and Google setup

### Database and public client configuration

1. Create a Supabase project, or use the existing project
   `wauhmmftltlxzrcwpdvp`. Its schema is already deployed; a new project needs
   [schema.sql](schema.sql) run in its SQL editor.
2. Run the sanity checks at the bottom of the schema: RLS enabled, four ownership
   policies on each table, and two-account isolation tested with actual
   signed-in client requests. `authenticated` has CRUD grants; `anon` cannot
   access `title_states` or `user_preferences`. The schema is idempotent, so
   re-running the whole file adds `user_preferences` (V4 Settings) to a
   project that only had `title_states`.
3. Put the project's URL and **public publishable key** in
   [config.js](config.js). Both are intentionally committed. Never add a
   service-role/secret key, Google client secret, database or SMTP credential.
4. In Supabase → Authentication → Sign In / Providers: Google ON, new-user signup
   ON, anonymous sign-ins OFF, and **Email → Enable email provider OFF**.
   Email/password is deferred to Phase 6 and requires separate approval.

Collections use `title_states.user_id → auth.users.id`, with RLS based on
`auth.uid()`; preferences use one `user_preferences` row per user the same way. Auth credentials stay with Supabase Auth; there is no application
password table or profile table. Title ids in `data.js` are permanent and must
never be renamed or reused. `none` is the absence of a row, so clearing deletes it.

### Google OAuth client

1. In [Google Auth Platform](https://console.cloud.google.com/auth/overview),
   create/select the project, configure branding/support details and audience,
   and create a **Web application** OAuth client. If the app is in Testing,
   add the Google accounts that will test it to the test-user audience.
2. Configure the required basic identity scopes: openid, email and profile.
3. Under **Authorized JavaScript origins**, add the origins in the table below
   without a trailing slash.
4. Under **Authorized redirect URIs**, use the Supabase callback, not an app URL:

   ```text
   https://wauhmmftltlxzrcwpdvp.supabase.co/auth/v1/callback
   ```

   For a different Supabase project, use that project's exact callback value.
5. Enter the Google client ID and secret in Supabase's Google provider dashboard
   and enable it. The secret belongs only in that dashboard.

### App redirects

In Supabase → Authentication → URL Configuration, set the **Site URL** to
`https://redthread.tv/` and allow the exact app page URLs needed:

| Environment | Google JavaScript origin | Supabase redirect URL |
|---|---|---|
| Production | `https://redthread.tv` | `https://redthread.tv/` |
| V5 preview | `https://red-thread-git-version-50-afr-bfcd.vercel.app` | `https://red-thread-git-version-50-afr-bfcd.vercel.app/` |
| V4 preview | `https://red-thread-git-version-40-afr-bfcd.vercel.app` | `https://red-thread-git-version-40-afr-bfcd.vercel.app/` |
| Local (`npm run dev` and `npm run preview`, both fixed to this port) | `http://localhost:8126` | `http://localhost:8126/` |

Still allowed, until the old addresses are retired (Notion "Rename the app to
Red Thread"): `https://mcu-connections.vercel.app` (now a redirect to
redthread.tv), the V3 preview
`https://mcu-connections-git-version-30-afr-bfcd.vercel.app` and the V4
preview's old address `https://mcu-connections-git-version-40-afr-bfcd.vercel.app`.
The Google consent screen names the app Red Thread, with redthread.tv as its
home page.

Add the corresponding `/index.html` URL separately if entering the app that way.
The app supplies `redirectTo = origin + pathname`, so sign-in returns to the
origin/page where it began. Preview and production share the configured Supabase
project and collections, but browser sessions/guest storage are separate per
origin. No callback route is needed: supabase-js handles PKCE, then the account
provider removes OAuth parameters from the URL.

References: [Supabase Google setup](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
and [redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls).

## Sync, errors and availability

Guest marks use `localStorage` key `mcu.collection.v1`; the auth client uses
`mcu.auth.v1`. Display preferences (mobile view, desktop view, sort mode and order) use
`mcu.prefs.v1` on that device only; filters and search are not saved. The
language choice uses `mcu.lang.v1`, the theme `mcu.theme`, the where-to-watch
country `mcu.region.v1`, motion `mcu.motion.v1` and celebrations
`mcu.celebrations.v1`. Signed in, those five also sync to the account's
`user_preferences` row: signing in applies the account's settings, or uploads
this device's if the account has none, and a change is saved locally at once and
sent in the background, retried on the next change, when the connection
returns or when the tab is shown again. Until `user_preferences` exists in the
project, settings stay on the device and the console says so once. Signed-in rows load from Supabase. Guest merges write only changed
rows and clear guest storage only after success. Per-title write queues retain
their original account scope, keep the latest intent, and prevent stale responses
from changing a different account's UI. Writes are optimistic; failures roll back
to the last confirmed value and show an inline error.

Initial loading disables collection controls without blocking the catalog.
Five-second deadlines cover session restoration, collection operations and stalled
OAuth startup. If the initial cloud read/merge cannot reach the service, tracking
falls back to guest mode with **Sync unavailable**. Account data is never copied
into guest storage. **Retry connection** reloads to restore the saved session and
merge local marks once service is reachable. Permission/validation failures offer
**Retry sync** and pause collection editing until resolved. A failed sync also
shows a chip with **Retry** in the desktop toolbar and the phone app bar, so it
is visible without opening Account; while syncing, the chip shows a spinner.

A failed signed-in write can have an uncertain server outcome after a network
loss; reload to reconcile with the cloud. Unknown title ids are retained and
ignored by the UI. Sign-out clears the displayed account collection and never
copies it into guest storage; any independently retained, unmerged guest marks
remain guest data.

**Free-tier policy: accept pauses; no keep-alive automation.** Restore a paused
project from the Supabase dashboard when needed. Guest tracking continues during
an outage. See [Supabase project pausing](https://supabase.com/docs/guides/platform/free-project-pausing).

## Languages

Each language is one file in `locales/` that registers itself on
`window.MCU_LOCALES`; `i18n.js` loads after them. English (`locales/en.js`) holds
every key and is the fallback for anything another language omits (missing keys
are reported once in the console on localhost). Strings use `{placeholders}`;
`{ one, other }` objects are plural forms chosen with `Intl.PluralRules`.
Besides interface text, a locale may provide `titles` (official local release
names by title id), `titleAliases` (other names people search for),
`characters`, `storyWords`, `storyNotes` and `synopses` (English is the
fallback for any title a language leaves out).

To add a language: copy `locales/pt-BR.js` to `locales/<code>.js`, set its
`meta` (name in that language, short code, `htmlLang`, matching browser
prefixes), translate it, and add its `<script>` tag to `index.html` before
`i18n.js`. Settings and the Welcome screen list it automatically. Check long labels at the
narrowest desktop and phone widths; the toolbar steps down labels by width.

## Deploying and releasing

- Commit locally, then push `version/4.0` to update the V4 Vercel preview (or
  `version/3.0` for the V3 one). A commit alone does not upload anything. The
  Vercel Git integration deploys each branch separately from the production
  branch.
- To rebuild with changed Vercel settings, select the latest **version/4.0**
  deployment and Redeploy into **Preview / Pre-Production**. Confirm the source
  branch and commit in the modal. Redeploy rebuilds source; it does not merge Git.
- Vercel's deployment protection is separate from MCU Google sign-in. Public
  browsing can be enabled for previews in Deployment Protection. The toolbar's
  Preview setting is separate and changes apply to new deployments.
- **Wait for fresh user confirmation before merging maintenance into main.** That merge
  can trigger the production deployment. After approval and deployment, verify
  production Google sign-in, reload, sync and sign-out at the production URL.
- `main` serves V4 since the first V4 release (2026-11-01). Each later batch
  reaches production only with explicit approval for that merge; take V4 work
  from the Notion V4 Tasks board.
  Email/password work needs its own plan and explicit confirmation.

## Project structure

| File | Purpose |
|---|---|
| `index.html` | Entry point; startup screen markup, the locale scripts, the pinned/SRI supabase-js script and the app bundle |
| `boot.js` | Startup screen states (loading, slow, failed start with Reload) and the bouncing pin before the first render; a classic script so it runs before the bundle |
| `favicon.png`, `favicon-96.png`, `favicon.ico`, `apple-touch-icon.png` | Tab icon (the 96px PNG and the 48px .ico are the sizes search results can show) and home-screen icon, drawn from the logo mark by `tools/make-icons.js`. Link-preview images are drawn by the build (`scripts/og-previews.js`); the old `og-image.jpg` address redirects to the app-wide card |
| `src/data/data.ts` | Static titles/characters, ratings, phases, stable ids and variant links |
| `src/data/media-data.ts` | TMDB poster and actor-portrait paths |
| `src/config.ts` | Public Supabase project URL and publishable key |
| `src/supabase-client.ts` | Shared client as `window.mcuSupabase`, or graceful unavailability |
| `src/app/tracking.tsx` | Guest/account state, merge, request deadlines, queues, progress, status actions |
| `src/app/account.tsx` | Google auth/session state, account UI, sign-out and degraded-mode recovery |
| `src/app/about.tsx` | About dialog (desktop) and sheet (phones) with credits; shared dialog shell |
| `src/app/celebrate.tsx` | Status toast with Undo, milestone confetti and the guest sign-in reminder |
| `src/app/celebrate-lottie.ts`, `src/app/celebrations/` | The Lottie celebrations: the lazy player, the milestone burst and the small-win star pop, recolored from the theme's tokens |
| `src/app/app.tsx` | Desktop canvas, toolbar, cast drawer and shared root/mobile integration |
| `src/app/mobile.tsx` | Phone List, filters, details and accessible sheets |
| `src/app/upnext.tsx` | Up next: the suggestion card, List strip, Spatial meter row and phone chip (the rule is `MCU_nextUp` in `tracking.tsx`) |
| `src/app/watch.tsx` | Where to watch in the details: offers for the chosen country, the country picker, credits |
| `src/main.ts` | V4 bundle entry: imports the data layer and then every view below, in the order `index.html` used to load them. The files still share their components through `window`, so the bundle changed how the app is delivered, not how its pieces fit together |
| `watch-data.js` | The where-to-watch snapshot (written by `tools/refresh-watch.cjs`; do not edit by hand) |
| `src/assets/logo-mark.svg` | The logo mark (the work-in-progress push pin), the one file every place that shows the mark draws from, icons and link previews included |
| `src/assets/logo-wordmark.svg` | The wordmark's lettering, drawn beside the mark in the toolbar and the phone app bar |
| `tools/indexnow.js`, `indexnow-key.txt` | After a merge to `main` has deployed, `node tools/indexnow.js` submits to IndexNow (Bing and others) the pages that deploy added, changed or removed, from production's `/page-dates.json`, once redthread.tv serves the key file and the commit `main` points at (`--all`: every sitemap address); the key is public by design. The ship-batch skill runs it (Findability 14 and 17) |
| `tools/make-icons.js` | Maintainer script: redraws the favicons and `apple-touch-icon.png` from the logo mark (uses the Playwright that `qa/` installs; not deployed) |
| `tools/poster-colors.cjs` | Maintainer script: each poster's dominant colour into `src/data/media-data.ts` (`poster_color`, `poster_color_raw`) and a review table in `tools/poster-colors-report.html` (uses the Playwright that `qa/` installs; not deployed). Re-run when posters change |
| `tools/refresh-watch.cjs` | Maintainer script: refreshes `watch-data.js` from TMDB (needs `TMDB_READ_TOKEN` in your environment; not deployed) |
| `src/data/guides.ts` | Guides data (stops, weights, reasons in each language) and the per-title continuity marker; edited by hand, reviewed before shipping |
| `src/app/guides-ui.tsx` | Guides: the menu, desktop module and List, phone views and dock, the meter, "Part of" in the details |
| `src/app/picker.tsx` | "What have you seen?": the poster-grid picker opened from the welcome, the account menu/sheet and the Seen empty state |
| `src/app/desktop-list.tsx` | Desktop Titles list: the order bar, sortable column headers, foldable phase and era groups, status actions |
| `src/app/search-suggest.tsx` | Search box with guide/actor/character/title suggestions, shared by desktop and mobile |
| `src/app/poster.tsx` | TMDB posters or the Monogram fallback (also when an image fails; the initials rule is `monogram()`); cast portraits with initials fallback |
| `src/index.css` | The design tokens: shadcn's CSS variables with a light `:root` block and a `.dark` block, the reality colors as `--reality-*` in both (phases have no color since 2026-11-30), and the Tailwind entry, with classes generated only from the files listed with `@source`; plus the keyframes and the few page-level rules (page background, search highlights, logo masks, Reduce motion). The app and `design.html` both load it. Every surface is styled on its components; V3's `styles.css` and `styles-mobile.css` are gone (shadcn pass, 2026-11-14) |
| `src/app/shell.tsx`, `src/app/banners.tsx`, `src/app/list-parts.tsx` | Class recipes for markup in `app.tsx` and `mobile.tsx` (the app frame, Spatial's viewport and threads, the phone frame and focus card; the pinned character's banner and pill and the guide's stepper; the List and Grid rows, meters and score chips) |
| `src/components/ui/` | The shadcn components on Base UI (Vega style), added with the pinned CLI and ours to edit |
| `src/theme.ts` | The theme mechanism: `dark` on `<html>`, following the system until the visitor overrides it (`window.MCU_THEME`, `useTheme()`) |
| `src/app/share-image.tsx` | The share card dialog (desktop) and sheet (phone): the progress or finished-guide image, Share image, Download image, Copy link |
| `src/share-card/` | The share card's templates (`cards.ts`) and the link previews' (`link-cards.ts`), colors read from `src/index.css` (`tokens.ts`), what each title, character and guide preview says and shows (`previews.ts`), the preview tags and page title (`meta.ts`), each page's readable text (`page-text.ts`), the page addresses (`addresses.ts`), and the in-browser renderer (`render-browser.ts`, loaded on demand) |
| `scripts/og-previews.js` | Renders the link previews during `npm run build` as 1200×630 JPEGs in `dist/og/` (Satori, resvg and jpeg-js; no browser), with the real posters and portraits fetched from TMDB's image CDN; a missing image fails the build. Also writes each page's HTML, `robots.txt`, `sitemap.xml` and `page-dates.json` |
| `middleware.ts` | Vercel Routing Middleware: `/titles/<id>`, `/characters/<id>` and `/guides/<id>` get their page (an unknown id: the home page, 404), and `/guides`, `/titles`, `/characters` their index page; the old `/?title=`, `/?char=`, `/?guide=`, `/?view=guides` and `/?view=list` links redirect there; everything else passes through |
| `src/app/share.tsx` | Sharing: the one `share()` helper (the system share sheet on phones, copy the link elsewhere, with a "Link copied" toast), the Share button, and the production address every link uses |
| `src/app/settings.tsx` | Settings (panel on desktop, sheet on phones), the motion and celebration preferences, and their sync to the account; the first surface built from the shadcn components |
| `design.html` / `src/design/` | The V4 design-system preview, a page of its own that the app never loads and that never loads the app |
| `src/types/catalog.ts` | The catalog's shapes (`Title`, `Character`, `Guide`, `Media`, `WatchData`), written from the data itself |
| `src/types/globals.d.ts` | The shared `window` surface, typed from the modules themselves rather than restated |
| `tsconfig.json` | TypeScript at full `strict`; `npm run typecheck` |
| `vite.config.js` / `vercel.json` / `package.json` | The V4 build: entries, the `@` alias, the dev port, the files that stay plain URLs, the build Vercel runs, and the redirects from the old addresses |
| `schema.sql` | Watch-state table, constraints, trigger, grants and ownership RLS |
| `V3-SPEC.md` / `V3-TASKS.md` / `KICKOFF-PROMPT.md` | The original V3 plan (2026-10-24), kept as history with dated notes where it no longer holds; current guidance is this README, AGENTS.md and docs/ |
| `KICKOFF-PROMPT.md` | Original kickoff and current continuation/approval rules |
| `qa/` | Development-only headless checks (Playwright, axe-core); not deployed. See qa/README.md |
| `docs/HANDOFF.md` | Current handoff: state, architecture, quirks, open threads |
| `docs/history/` | What is no longer current, kept whole: the handoff from V3 to V6 |
| `docs/decisions.md` | Running decision log (date, decision, reason) |
| `docs/WORKFLOW.md` | The workflow playbook: the nine stages from idea to production, the tracks, approvals, who does what and where each piece of work lives |
| `docs/V3-VERIFICATION.md` | Detailed phase-by-phase evidence and limitations |
| `CHANGELOG.md` | Dated commit summaries, release context and verification links |
| `AGENTS.md` | The core rulebook for every agent: session start, approvals, the backlog, commits, language, safety; links to the rest |
| `docs/BACKLOG.md` | How tickets are ordered, nested, filed and batched |
| `docs/STANDARDS.md` | The reference half of the rulebook: stack and layout, design, accessibility and interaction standards, Figma, the design system |
| `.claude/skills/` | The step-by-step procedures (close a ticket, ship a batch, log a session, promote a design, the Figma ⇄ code check), run as skills by Claude Code and read by Codex |
| `CLAUDE.md` | Points Claude to `AGENTS.md` so both agents follow one rule set |
| `i18n.js` | Language runtime: detection, `tr()` lookup with English fallback, plurals, title/character names, formatting |
| `locales/en.js` / `locales/pt-BR.js` | One catalog per language: UI strings, official titles, search aliases, character names, story labels |
| `docs/PRIVACY-REVIEW.md` | Source/history review, findings and proposed historical cleanup |

## Manual verification

Automated checks live in [`qa/`](qa/README.md): a targeted check per ticket,
and the full run (`bash qa/regress.sh`) plus the accessibility scan once per
batch. Each batch's evidence is recorded on its Notion tickets and in the
[CHANGELOG](CHANGELOG.md). The table below is the last full manual pass
(2026-10-24, the original spec's §10 checklist); real-device checks, such as
an iPhone, are still manual and noted as limits when they weren't done.

| Check | Result and evidence |
|---|---|
| Cross-device sync | Passed on deployed V3: user marked as guest on desktop, signed in, then restored marks on phone. |
| Cross-account isolation | Passed with two Google accounts switched in the same browser and a real account A API request for account B's populated rows returning zero. Separate browser-profile testing remains unperformed. |
| Sign-out clearing | Passed with a populated account; guest key was not filled from account rows. |
| Account switching | Passed with distinct populated collections; no UI/data bleed. |
| Guest merge | Real guest merge passed. Controlled failures preserved the guest copy; precedence seen > watchlist verified. |
| Drag/click isolation | Passed on desktop at 100/75/50% and mobile Spatial; status changes kept the canvas transform. |
| Mobile nesting and navigation | No nested buttons; Grid/List/Spatial detail navigation and keyboard order passed. User repeated phone sheet/scroll checks after Phase 4. |
| Degraded mode | Real browser CSP blocked backend connections; bounded recovery, guest persistence and missing-CDN behavior passed. Hung-request fixtures recorded no unhandled rejection. |
| OAuth cancellation | Real Google chooser → Back returned to usable signed-out state; stalled-start fixture also recovered. |
| Release denominator | Browser-local clock overrides gave 59 on Oct 13 and 60 on Oct 14; no constant denominator. |

Additional hardening: toolbar fit at 900–1200px; modal focus trapping/Escape/return
and visible focus rings passed; selected/saving state exposed in browser
accessibility output. **Spoken VoiceOver/TalkBack output is untested.** Controlled
fixtures lived outside the repository. No CI/test runner is claimed; Vercel's
successful deployment status is a deployment check.

The initial V3 release has been merged into main. The checks above retain their
original preview scope; a fresh post-merge production OAuth/sync check is not
claimed here. The catalog audit supersedes the earlier release-date boundary
example for VisionQuest.

## Catalog maintenance

IMDb scores represent whole movies/series; released season entries share their
series IMDb score. RT scores are season-specific critics’ Tomatometer values.
The [2026-10-24 audit](docs/CATALOG-AUDIT.md) records sources and research limits.
Month-only release windows do not count toward released completion until a day
is confirmed. A weekly Codex task prepares sourced updates for review on Mondays
at 9am Eastern; it does not apply, commit or publish changes.

Where to watch is refreshed with the weekly audit, and in the week a title
reaches streaming. With a TMDB API Read Access Token in your own environment
(never in the repository or chat):

    TMDB_READ_TOKEN=... node tools/refresh-watch.cjs

It finds each released title's TMDB id from its IMDb id in
`docs/CATALOG-SOURCES.json`, warns when the TMDB title or year does not match,
rewrites `watch-data.js` and prints what changed. Review the diff and commit it
like any catalogue change. TMDB's data is free for non-commercial use with
attribution to TMDB and JustWatch; affiliate or tracking links would need a
commercial licence first.

## Known limitations

- Catalog/cast lists, ratings and budgets are hand-maintained. Upcoming cast
  announcements and release dates can change.
- Some titles have no shared-character connections with the rest of the graph.
- Cold loads require the CDN libraries; there is no service worker/offline bundle.
- Changing the collection filter itself intentionally repacks and reframes
  Connections. Changing a title's tracking status under that filter does not.
- Active filters/view preferences are device-scoped; only collection rows sync.
- Email/password signup, recovery and SMTP are deferred to Phase 6.

Keep this README current when behavior/setup changes. Treat the dated verification
log as evidence, not as a live list of pending setup tasks.


## Credits and tools

Created and maintained by [Andre Ribeiro](https://github.com/AndreFelipeRibeiro),
with development, planning, documentation and verification assistance from
**Anthropic Claude** and **OpenAI ChatGPT/Codex**. Earlier commits include Claude
co-author credits. Codex and Claude now share the `version/4.0` working tree;
assisted commits carry a Codex or Claude co-author trailer while retaining the
maintainer as the primary author.

| Area | Tools, services and sources used |
|---|---|
| Application | React and ReactDOM, built with Vite; browser HTML, CSS and JavaScript |
| Source control and hosting | Git, GitHub and Vercel |
| Accounts and cloud data | Supabase Auth/Postgres and Google OAuth |
| Catalog and images | TMDB poster/portrait paths; where-to-watch data from JustWatch via TMDB; IMDb user ratings; Rotten Tomatoes critics scores; Marvel and Wikipedia references, with specific catalog evidence in the audit |
| Development and verification | Claude and ChatGPT/Codex; browser inspection and desktop/mobile manual checks; supporting Python/Node checks outside the application runtime |

[AGENTS.md](AGENTS.md) records the project workflow, changelog maintenance,
co-author attribution and privacy rules. These credits do not retroactively
change the authorship metadata of published commits.
