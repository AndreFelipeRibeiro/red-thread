# Figma library → code

Every component in the [**Red Thread – Design System**](https://www.figma.com/design/P92ZRC9X0R6WoCmoB8MG8P)
file and the code that draws it (Notion "Build the Red Thread component
library in Figma" and "Connect Figma to code and make Figma the source of
truth"). This page is the link between the two: Figma's Code Connect, which
would carry it inside Figma, needs an Organization plan (the AFR team is on
Pro), so the map lives here and in each component's description, which names
its file.

Read a component with the Figma MCP from its link (`get_design_context`,
`get_screenshot`, `get_metadata`); find its code here. Variables and styles
are in [design-tokens.md](design-tokens.md).

Published as a team library in the AFR folder (2026-11-17). Library key,
for scoping MCP searches (`search_design_system` `includeLibraryKeys`):
`lk-5749d6357a7c79740c5ccbfab85d638b1dde13ff537b2ef534703dfdf08d47d9c5ea5275930be18c258ae5bcbeef726e3599f4ecd88083be9c12f2d19cfaf6a2`.
Only published components import into other files, so publish again after
adding or changing components.

Links: `https://www.figma.com/design/P92ZRC9X0R6WoCmoB8MG8P?node-id=<id>`
(the node ids below with `:` written as `-`).

## How the file is laid out

Since 2026-11-28 (Notion "DS file reorganization"), the pages run in this order:
- **Cover**, **Read me** (a page map and four working rules), **Changelog** and
  **Previews**.
- **"--- Foundations ---"**:
  - Color: the 40 primitives first. Then the roles, as 14 family cards. Each role is drawn the way it's used (a fill, ink on its fill, text, a wash, an edge, a line, a bar) on the Light and Dark page backgrounds side by side. Overlays sit over striped artwork.
  - Typography.
  - Layout: spacing and radius, size steps, the grid.
  - Elevation.
  - Motion.
  - Icons.
  - Illustrations.
- **"--- Components ---"**:
  - Base controls: the shadcn primitives below.
  - App bar & navigation.
  - Lists & rows.
  - Cards & posters, with the Poster set.
  - Details & thread.
  - Guides & Up next.
  - Dialogs & sheets.
- **"--- Archive ---"**.

**On every component page, one section per component**, named after it:
- The section's header gives the code file and the use, both taken from the component's description, and a status line: `Desktop · Phone · Live · N variants`.
- Desktop sits on the left and the phone version on the right.
- A set wider than 1,500 px has its variants stacked.
- Retired components and shipped proposals keep their gray sections at the bottom.
- Foundations frames are 1,440 px wide, 400 px apart. Grid is 2,000 px, for its 1,920 px example.

**Naming:**
- The Icons page keeps its name, because `tools/figma/build.js` and `components-dump.js` find it by name.
- These library pages keep their names and order. The numbered `NN · …` pages are only for work files (docs/STANDARDS.md, "Figma").

## Primitives (shadcn on Base UI)

On the Base controls page.

Only the ones the app uses. Card, Checkbox, Dialog, Dropdown menu, Scroll
area, Sheet, Tabs, Toggle and Tooltip are in `src/components/ui` but no
surface uses them, so they have no Figma counterpart until one does.

| Figma | Node | Code | Variants and properties |
| --- | --- | --- | --- |
| Button | `11:243` | `src/components/ui/button.tsx` `<Button>` | Variant (default, outline, secondary, ghost, destructive, link) × Size (xs, sm, default, lg); Label; Icon (on/off) and Icon glyph (swap), before the label; Trailing icon (on/off, off by default) and Trailing glyph (swap, `icon/arrow-right`), after it |
| Icon button | `11:308` | `button.tsx` `<Button size="icon…">` | Variant (default, outline, secondary, ghost) × Size (icon-xs, icon-sm, icon, icon-lg); Icon glyph |
| Badge | `12:36` | `src/components/ui/badge.tsx` | Variant (6); Label |
| Input | `12:49` | `src/components/ui/input.tsx` | State (placeholder, filled, disabled, invalid) |
| Label | `12:52` | `src/components/ui/label.tsx` | |
| Switch | `12:65` | `src/components/ui/switch.tsx` | Size (default, sm) × Checked |
| Radio | `12:71` | `src/components/ui/radio-group.tsx` `<RadioGroupItem>` | Checked |
| Select trigger | `12:82` | `src/components/ui/select.tsx` `<SelectTrigger>` | Size (default, sm); Value |
| Select content | `12:92` | `select.tsx` `<SelectContent>` + `<SelectItem>` | |
| Popover content | `12:97` | `src/components/ui/popover.tsx` | |
| Separator | `12:99` | `src/components/ui/separator.tsx` | |

## Red Thread

| Figma | Node | Code |
| --- | --- | --- |
| Spatial card (Seen × Release × Ring: None, Up next, Guide stop, Selected (2026-11-27: the selected title at its own size, a border, ring and glow in its reality's color (the phase's until 2026-11-30); the app draws no enlarged copy); one selected look since 2026-11-30: Guide stop is Selected's 1px border, 1px ring and glow in `guide-current`, and the stepper's current title takes it in the character's color (not a variant); the Multiverse's cards show "Name +N" and three faces in place of the year from 42% up (Realities Round 8); rings are token-bound spread shadows standing in for the code's outlines; Char mark and Year switches: a picked or searched character's Char mark takes the year line's place, so the card keeps its height, V5 Batch 26; the phase dot's visibility is bound to Year, so a Char mark line has no phase dot, 2026-11-28, Batch 34; Type switch and Type label: "· Series" / "· Special" after the year, 2026-12-07; Story year switch: the hourglass and the story year in Story order, used with Year off, 2026-12-13, example `839:734` beside the set) | `14:59` | `src/app/spatial-card.tsx` `SpatialCard`, `CardMark`, `CardText` |
| Mini card (Size = Laptop, Large; nested Poster, exposed): a title's whole 2:3 poster with no bar, in the overview below 40% zoom, sized to the screen (Notion "Connections: zoom levels", Round 5, 2026-11-29); Laptop 44 × 66 and Large 58 × 87 with seven phase lines, 2026-12-07 | `381:775` | `spatial-chrome.tsx` `PhaseLine` (`.mini-card`) |
| Score chip (IMDb, RT) | `24:25` | `src/app/list-parts.tsx` `ScoreChip` |
| Phase badge (1–6): retired 2026-11-30, in Cards & posters' Retired section (phases have no color; no replacement); named "Retired / Phase badge", kept because the Social Media file still uses it | `24:44` | none (`PhaseBadge` removed) |
| Poster (Title: one variant per catalog title id, 99, all drawn since 2026-12-28; on the Posters page, 168 × 252, live TMDB posters at w500 over the poster's own color, checked 2026-11-19) | `100:696` | `src/app/poster.tsx` `PosterArt`; paths in `src/data/media-data.ts` |
| Outside poster (Title: one variant per work id in Notion's "Marvel on screen: Works", 78 in 12 studio lines, all drawn since 2026-12-28; eight more variants, Netflix's six, Agents of S.H.I.E.L.D. and Agent Carter, are marked retired, to delete once no file uses them: they're catalog titles now; in Cards & posters' Outside poster section, 168 × 252, live TMDB posters at w342 over a dark backdrop, read 2026-12-17; not a link). Its gray stand-in, "Poster outside the catalog", was deleted on 2026-12-26 | `979:844` | `src/app/explainer.tsx` `OutsideRows`, `GuideBanner` (plain `<img>`); paths in `OUTSIDE_MCU`, `src/data/explainers-data.ts` |
| Outside poster card (Poster: instance swap from Outside poster; Title, Studio and year): one work outside the MCU in an explainer's open studio line, a nested Outside poster in the Rounded poster treatment (radius-md, muted, 1 px inside edge in border), then the title (text-caption, Semi Bold, foreground) and "Studio · year" (text-caption, muted-foreground), 8 apart (spacing-2); 158 wide on desktop, 108 on phones, poster at 2:3; not a link (2026-12-17) | `983:1293` | `src/app/explainer.tsx` `OutsideRows` (`.ex-outside`) |
| List row (Seen × Up next; Up next is the row with the brand tint and the Up next pill; a Char mark switch shows the Char mark under the caption, V5 Batch 26); a Reality switch, the reality mark after the meta line (2026-11-29); a Nexus switch, the 16px Nexus seal in the poster corner (2026-12-12) | `16:61` | `src/app/desktop-list.tsx` (row), `status-actions.tsx` (buttons) |
| List header | `16:82` | `desktop-list.tsx` `DlSortHeader` |
| Phase header (no dot since 2026-11-30: phases have no color; Count switch, off for After Secret Wars, 2026-12-07) | `16:87` | `desktop-list.tsx` `GroupHeader` |
| Era header (Label, Count, Years): an era's heading in Story order, its years on a second line (Story eras, 2026-12-12) | `779:819` | `desktop-list.tsx` `GroupHeader` (`g.years`) |
| Phone era header | `779:824` | `desktop-list.tsx` `GroupHeader` (phone) |
| Saga row (Name, Sub): a Saga over its Phases in Release date and Phase, a rule above (none for the first) | `779:829` | `desktop-list.tsx` `GroupHeader` (`g.saga`) |
| Phone saga row | `779:832` | `desktop-list.tsx` `GroupHeader` (phone, `g.saga`) |
| Phone title row (Seen, Unseen, Up next; a Char mark switch, as on the List row); a Reality switch, the reality mark ending the meta row (2026-11-29); a Nexus switch, the 16px Nexus seal in the poster corner (2026-12-12) | `63:691` | `list-parts.tsx` (m-lrow) |
| Phone title row · swiped: a row held at the swipe threshold, the Watchlist action showing under it; the row is an exposed instance, and its Reality switch shows the reality mark (off by default, a Sacred Timeline title) (phone design pass, 2026-12-01) | `484:805` | `src/app/status-actions.tsx` `SwipeRow` |
| Empty state: the list's message when nothing matches, its mark, title, line and action (phone design pass, 2026-12-01) | `472:757` | `list-parts.tsx` `EmptyState` |
| Char mark (Size: Row, Phone row, Card, Phone card, Selected card × Faces: 1, 2, 3): a picked or searched character's overlapping portraits and name, quiet, under a title (V5 Batch 26, Notion "Titles: show the picked character on each of their title rows") | `224:740` | `src/app/list-parts.tsx` `CharMark` |
| Reality tag (Reality: Sacred Timeline, Outside time, What If…?, Earth-828, Earth-10005, Earth-86445, Visited × Name: Colored, Muted; Notion "Reality marks across the app", 2026-11-29) | `400:730` | `src/app/title-details.tsx` `RealityTag` (the dot and the name, `reality-*` variables), nested and exposed in List row, Phone title row, Up next, Guide stop, Search suggestion and Character card behind a Reality / Realities switch |
| Phone phase header | `63:642` | `desktop-list.tsx` `GroupHeader` (phone) |
| Phone Up next | `63:705` | `src/app/upnext.tsx` (phone card) |
| Logo / mark, Logo / wordmark | `17:2`, `17:3` | `src/assets/logo-mark.svg`, `logo-wordmark.svg` (CSS masks in the app) |
| Startup loader (Motion: Bounce, the pin at rest in the animation's 78 px box; Reduced, the still pin and the ring). The bounce itself is designed in LottieFiles Creator ("Red Thread loader – Bounce") and shipped as CSS keyframes, not drawn here. No `components.json` entry: the app replaces the startup screen before the check can capture it; `qa/test-boot.js` checks it instead | `234:716` | `index.html` `#mcu-boot`, `boot.js`, `src/index.css` (`boot-bounce`, `boot-ripple-*`) |
| App bar (View: Titles, Connections, Guides; the view switch's current page, since 2026-11-27; Guides, with no Sort or Filters, since 2026-11-29; Connections' sort reads "The Multiverse · Start to end" since 2026-11-30) | `295:762` (Titles `17:57`) | `src/app/toolbar.tsx` `Toolbar`, `header-controls.tsx` (`StatusCounts`, `SortMenu`, `PickerButton`) |
| Zoom control: Style = Default (boxed, bottom left), Plain (no box, at the Time bar's right end in The Multiverse) or Phone (top right); each ends with Fit to screen, `icon/scan`, dimmed once every card is on screen (Notion "Canvas: a \"Fit to screen\" button beside the zoom control", 2026-12-17) | `414:678` | `src/app/spatial-chrome.tsx` `ZoomControl` (`plain`) |
| Title count: the desktop Titles list's plain count, no chevron, while a search or filter narrows it; the canvas uses Count pill | `20:35` | `spatial-chrome.tsx` `ContextSummary` |
| Band label (ink since 2026-11-30) | `20:38` | `spatial-chrome.tsx` `BandLabel` |
| Era label (Name, Years): an era's name pinned on the desktop Multiverse; the spans and lines behind the canvas are in its description (Story eras, 2026-12-12) | `780:906` | `spatial-chrome.tsx` `EraLayer` |
| Turning point (Label): the pill on the line where one era ends, with an (i) | `780:909` | `spatial-chrome.tsx` `EraLayer` (`era-turn`) |
| Turning point card: the (i)'s card, the Reality card's layout at radius-md | `780:914` | `header-controls.tsx` `TurnCard` |
| Phase line (text properties Phase and Caption; exposed Mini cards): one phase in the overview below 40% zoom, a plain heading over every title in the phase | `377:1093` | `spatial-chrome.tsx` `PhaseLine` |
| Lane label (Reality: 616, tva, whatif, 828, 10005, 86445): a reality's name on its lane in Story order, its dot, name and "N titles · …" (Realities, Round 6, 2026-11-29; Folded was dropped on 2026-12-02, since a reality left out by Where takes its lane out) | `404:850` | `spatial-chrome.tsx` `LaneLayer` (`.lane-label`) |
| Time bar (State: Default, Pinned × Window: One lane, Several lanes, All lanes): Story order's minimap, 92 tall, six lanes in the realities' colors, a dot per title (a plain drawing), the window and its year (as wide as the time on screen and as tall as the lanes on screen, 14px for one lane, the lane span + 16 for all; it drags across and up or down, since 2026-11-30), Doomsday, the eras below it; the open title's dot, 6px solid ink with a 1px background ring; Pinned shows only a character's titles, evenly spaced, as brand dots (Round 6, Round 8 2026-11-30; 99 dots since 2026-12-28) | `404:1028` | `spatial-chrome.tsx` `TimeBar` |
| Time bar · Phone (State: Rest, Pinned × Width: 390, 375): the time bar under Connections on phones, a dot per title on its reality's lane; Pinned shows only the character's titles, evenly spaced | `612:1198` | `phone-timebar.tsx` `PhoneTimeBar` |
| Time bar · Phone · Stretch (State: Hold, Edge scroll, Drag up): the phone time bar pressed and held, 236 tall with lane names | `613:1039` | `phone-timebar.tsx` `PhoneTimeBar` |
| Minimap tip (Kind: Title, Lane, Window, Doomsday; nested Posters, exposed): the time bar's light hover card, capped at 360 wide; Lane is a size up (400 wide, 40 × 60 posters, `text-heading`, `text-label` lines; 2026-11-30) (Round 6); Kind = Title says how many titles it connects to, with icon/connections (2026-11-30) | `405:842` | `spatial-chrome.tsx` `TimeBar` (`MinimapTip`) |
| Count pill (Style: Desktop, Phone; State: Default, Hover, Open, Filtered, phones Default and Filtered only): the canvas's count, a white pill with 8px corners and `icon/chevron-down`; Where shows in it, with the shown realities' dots and names and one × (Round 6; Hidden was dropped on 2026-12-02, when the Count menu became Where). Style = Phone (2026-12-02): 28 tall, the same chevron in Default; a tap opens the Filters sheet at Where. Since 2026-12-07 (Andre: "Let's follow the desktop closer") the phone variants take desktop's corners, `radius-md` bound, and Filtered has no chevron, as desktop's | `405:871` | `spatial-chrome.tsx` `ContextSummary` (`.ctx-count`) |
| Count menu: the count pill's menu, "On the canvas" and the realities with checkbox, dot, name and count, one row unchecked; it is Filters' Where (since 2026-12-02); hovering a row shows its Reality card (Round 6) | `405:879` | `spatial-chrome.tsx` `ContextSummary` (`.ctx-menu`) |
| Context chip (Kind: Filter, Connections, Connections (short); text property Label): the removable chip beside the count pill, one per search or filter on the canvas, an outline button 28 tall with full corners and a × at 60%. Kind = Connections is the Connections lens, "Connected to <title> ×" ('Connected to' fixed, the title in Label); × closes the lens. Connections (short) is the 320 form, icon/connections in place of "Connected to" (Notion "Connections: a selected title filters the lanes to its connections", approved 2026-12-06; Connections not built yet). Kind = Folded: the "N filters" pill the chips fold into when they won't fit on one line (Notion "Filter chips: keep the row on one line", 2026-12-15) | `628:912` | `spatial-chrome.tsx` `ContextSummary` (`.ctx-chip`, `.ctx-fold`) |
| Context chip menu: the list Context chip Kind = Folded opens, one row per filter with its × (Notion "Filter chips: keep the row on one line", 2026-12-15) | `916:991` | `spatial-chrome.tsx` `ContextSummary` (`.ctx-fold-menu`, `.ctx-fold-item`) |
| Visit mark: the chip under a card whose story visits an Earth with no lane ("visits Earth-838") (Round 6) | `405:929` | `spatial-chrome.tsx` `VisitMark` |
| Line tooltip (text properties Title A, Title B, Character 1–4; booleans Show character 2–4): the light card over a hovered line on Connections, the two titles and the characters they share; desktop only (promoted as built, 2026-11-30; no components.json entry, since it exists only while hovering) | `422:817` | `spatial-chrome.tsx` `LineTooltip` |
| Multiverse line (State: Rest, Hover): the Multiverse's one line per pair of titles, `muted-foreground` at 40% (45% in Dark, code only) and 1.5 wide at rest, the pair's main character's color and 1.875 wide on hover (2.25 and 3.6 until 2026-12-01); drawn only between cards on screen, never named (Realities Round 8, 2026-11-30); since the line rule (2026-12-01) also the quiet line Title, IMDb and Rotten Tomatoes draw at rest, and the timelines' gray "+N more" line past 6 lines between two titles on desktop; on phones, since 2026-12-14 (Notion "Connections: quiet lines in every order"), the one line every order draws at rest, Release, Chronological and By Phase included; with the Connections lens (approved 2026-12-06, not built yet) a selected title's lines take Hover's look, only from the selection to connected cards on screen, and a click selects the far title | `430:3859` | `src/app/app.tsx` `FloatingConnections` (`merged`) |
| Edge cue (Side: Above, Below; Reality and Count text): in the Multiverse, a lane running above or below the screen, as a chip naming it with a 3px line in its color on that edge (wayfinding W1, 2026-11-30; V6) | `446:824` | `src/app/spatial-chrome.tsx` `EdgeCues` |
| Bridge card (Name and Leads text): a bridge between lanes, hovered, following the pointer; a click goes to its far end (wayfinding W3, 2026-11-30; V6) | `446:837` | `src/app/spatial-chrome.tsx` `LaneLayer` (`bridge-card`) |
| Nexus glyph, Nexus seal (Size 22, 18, 16 × Lane: Outside time, What If…?), Nexus note (Lane), Nexus card (Kind: Click to follow, Tap to follow, Turning point, Lane note): a Nexus event's glyph, its seal on the card's edge (22 desktop, 18 phone) or a poster corner (16), the bridge's label, and its card (Nexus events, 2026-12-12) | `788:916`, `788:941`, `788:952`, `788:1027` | `src/app/nexus.tsx` `NexusGlyph`, `NexusSeal`, `NexusCard`, `LaneNoteCard`; `spatial-chrome.tsx` `LaneLayer` (nexus-node, nexus-note, bridge-card) |
| Thread label (Kind = Name, Count; text properties Name and Count): a name on the canvas's lines, for the title in focus (selected or hovered) and the pair view, a hovered ring card's spoke, and once under a selected title in its ring (V5 Batch 34, Notion "Connections: fewer labels"). On phones the pair view draws it at its full size on screen, whatever the zoom, and on both devices a canvas label it sits on (a Phase pill, a lane's name or note, a turning point) fades under it (Notion "Connections: a readable pair view", 2026-12-14) | `353:691` | `src/app/app.tsx` `FloatingConnections` (`labelEls`) |
| Phone nav bar (View: Titles, Connections, Guides; the current tab, since 2026-11-27; Guides since 2026-12-01) | `295:780` (Titles `22:42`) | `src/app/phone-header.tsx` `MobileNavBar` |
| Details panel (since the Details pass, 2026-11-29: no year in the eyebrow, the runtime under the release, one story line last with the reality); a Nexus switch, the Nexus row after the synopsis (2026-12-12); a Poster hover switch, the expand icon over the poster (2026-12-28) | `19:104` | `src/app/title-details.tsx` `DrawerFrame`, `TitleDetailsBody` |
| Status actions | `19:24` | `src/app/status-actions.tsx` `TitleStatusActions` (inline) |
| Cast row | `19:14` | `title-details.tsx` `CastConnections` |
| Cast row, outside the MCU (Name, Also known as, Has other name, Actor): a 36 portrait, the name with the hero name after it, and the actor, for the cast of a work such as X2 (2026-12-27) | `1197:1945` | `src/app/outside-panel.tsx`, the Cast list |
| Follow the thread | `19:29` | `title-details.tsx` `FollowThreadButton` |
| Up next (the list's meta line under the title, with a Reality switch, 2026-11-29); a Nexus switch, the 16px Nexus seal in the poster corner (2026-12-12) | `20:51` | `src/app/upnext.tsx` |
| Guide promo (State: Following, Not started, Complete: the lead-up hero once the guide is complete, the release in the big slot; Ready for + Ready line: "Gets you ready for …" after the name and blurb, since 2026-12-20) | `147:698` | `src/app/guides-ui.tsx` (Guides page hero) |
| Countdown (State: In progress, Complete × Moment: Counting, Release day; Days on/off): the guide countdown in the guide header and the Guides hero | `104:701` | `src/app/countdown.tsx` `GuideTicker` |
| Guide continue card | `21:67` | `guides-ui.tsx` (Continue shelf) |
| Guide card (State: Following, Not followed, Complete); a Realities switch, "crosses 4 realities" (2026-11-29) | `147:696` | `guides-ui.tsx` (guide shelves) |
| Spoiler mode switch (State: Ask, First watch, Rewatching × Size: Default 36, Large 44): First watch or Rewatching; before an answer two outline buttons, after it a radio track (`switch-track`) with the chosen option a raised `segment-on` pill (Notion "Spoilers: a first-watch mode…", 2026-12-17) | `929:1121` | `src/app/spoilers.tsx` `ModeSwitch` |
| Spoiler card (Kind: Guide, Explainer × State: Ask, First watch, Rewatching, Seen): the Spoilers card right of a guide's or explainer's title, naming the unseen titles as links; `muted` fill, `border` edge (2026-12-17); its copy sits on a 160% line height and, on a desktop explainer, the card's top is level with the title when it fits, and a taller card ends with the intro (2026-12-25; it was level with the Back link) | `930:1190` | `spoilers.tsx` `SpoilerCard`; placed in `guides-ui.tsx` `GuideHeader` and `explainer.tsx` `ExplainerPage` |
| Spoiler row (Mode: First watch, Rewatching): the phone guide's one quiet row, with Change opening a sheet of the card's copy and the switch (2026-12-17) | `931:1184` | `spoilers.tsx` `SpoilerRow` |
| Earth entry (Size: Desktop, Phone × Portrait: No, Yes): an Earth with films and shows in an explainer; Portrait=Yes adds a round picture beside the heading, 88 px (72 on phones), ringed 2 px inside in the Earth color, and a Pictured line (2026-12-17, Every Spider-Man actor photos; published); More after, a switch off by default: what it adds once a title is Seen (2026-12-27, published 2026-12-28) | `851:1097` | `explainer.tsx` `EarthEntryBlock`, `Face` |
| Earth glimpse (Portrait: No, Yes): an Earth with no films or shows of its own; Portrait=Yes adds a 64 px picture beside the how line and name (a set since 2026-12-17; the old component is Portrait=No, so instances stay linked); More after, a switch off by default: what it adds once a title is Seen (2026-12-27, published 2026-12-28) | `951:1292` | `explainer.tsx` `Glimpse` |
| Who card (Kind: Person, Held × Size: Desktop, Phone): one person in an explainer hero's who's who, a 4:5 picture, the name, the Reality tag and a line; Held stands in for the cards First watch leaves out (2026-12-17); Every Loki uses it for its eleven Lokis, in a strip that scrolls sideways, and Held has 4 px above and below its text (2026-12-21) | `952:1271` | `explainer.tsx` `WhoStrip` |
| Studio line row (Size: Desktop, Phone × State: Closed, Open; Name, About, Show about, Meta, More): one related studio line in an explainer's "Outside the MCU" chapter, the name, what its world is about (Show about, off by default, 2026-12-28), the meta ("6 films and 1 series · Sony Pictures"), six thumbnails with "+N" before them (after them on phones), and a chevron; Open hides the strip (2026-12-17); the complete guide's era rows take the same shape | `949:1225` | `src/app/explainer.tsx` `AccordionRow` (`OutsideRows`, `EraRows`) |
| Marvel on screen banner (Size: Desktop, Phone; Kicker, Title, Blurb): after an explainer's studio lines, six Rounded posters (four on phones), "Explainer · 145 films and series", an Instrument Serif title, the blurb and Button lg "Open the guide" (2026-12-17) | `949:1283` | `explainer.tsx` `MarvelBanner` (`GuideBanner`, `ExplainerBanner`) |
| Explainer card (Size: Large, Small): an explainer under another's More explainers, its posters on a band, the kicker (read time, or "Coming soon"), an Instrument Serif title and the dek; 548 wide, two to a row (2026-12-17, The Complete Guide); the kicker also gives the day it was published, and an explainer with a cover picture shows it in place of the posters (2026-12-21); Small is the phone card, full width; on Small the poster lines up with the top of the text (2026-12-27, published 2026-12-28) | `850:1040` | `explainer.tsx` `ExplainerCard` |
| Explainer heading (Size: Desktop, Phone; Kicker, Published, Title, Intro): the top of every explainer, Back, the kicker with the reading time, "Published December 21, 2026" (then "· Updated …" after a major update), the title and the intro (2026-12-21, Every Loki; published 2026-12-21) | `1053:1493` | `explainer.tsx` `ExplainerPage` |
| Explainer profile (Size: Desktop, Phone; Name, Played by, Story, Fact 1–4, Line above): one person in an explainer, a 4:5 picture, the Reality tag, the name, who plays them, a paragraph and rows of facts; phones put the name beside the picture (2026-12-21, Every Loki; published 2026-12-21); More after, a switch off by default: what it adds once a title is Seen (2026-12-27, published 2026-12-28) | `1053:1561` | `explainer.tsx` `ProfileBlock` |
| Profile fact (Size: Desktop, Phone; Label, Value, Divider): one row of facts in an Explainer profile (2026-12-21; published 2026-12-21) | `1053:1502` | `explainer.tsx` `ProfileBlock` |
| Explainer clip (Size: Desktop, Phone; Caption, Video controls): a 16:9 film clip in an explainer with its sound and full screen buttons and a caption; Video controls off for a still (2026-12-21, Every Loki; published 2026-12-21) | `1053:1592` | `explainer.tsx` `Clip`; `snippet.tsx` `VideoSnippet` |
| Explainer note (Size: Desktop, Phone × State: Open, Closed; Title, Body; Closed waits for its title in Rewatching too, `ClosedNote`, 2026-12-27): a short aside in a chapter on the `muted` surface (2026-12-21; published 2026-12-21); More after, a switch off by default: what it adds once a title is Seen (2026-12-27, published 2026-12-28) | `1053:1599` | `explainer.tsx`, the chapter notes |
| More after (Place: Card, Fact × Size: Desktop, Phone; Titles, Divider): what a card, a person, an Earth or a note adds once a title is Seen, with "Show it": a footer, or the last row of facts; `icon/eye-off` before the label (2026-12-27, Explorations "Show it · Round 1", A; published 2026-12-28) | `1216:1871` | `explainer.tsx` `MoreAfter`, `MoreAfterFact`, `placeWaits` |
| Title rows (Size: Desktop, Phone; Label, Second label, Second group): a person’s titles in labeled groups under their profile, with a line between the groups; seven posters in the first, three in the second, hide the extra ones; Explainer profile’s Titles switch shows it (2026-12-28, Every Spider-Man) | `1236:1855` | `explainer.tsx` `TitleRows` |
| Number source (Source: On screen, Film’s makers, Comics and books, No number): where an Earth’s number comes from (2026-12-23, Every Earth) | `1107:1514` | `explainer-earths.tsx` `KindTag` |
| Earth tile (Size: Desktop, Phone; Number, Name): one of the six Earths at the top of Every Earth (2026-12-23, Every Earth) | `1107:1537` | `explainer-earths.tsx` `EarthTiles` |
| Number source row (Size; Text): one line of the key in chapter 1 (2026-12-23, Every Earth) | `1107:1555` | `explainer-earths.tsx` the number key |
| Pull quote (Size; Quote): every explainer’s quote, italic Instrument Serif against a 2 px brand line (2026-12-23, Every Earth) | `1107:1566` | `explainer.tsx` `PullQuote` |
| Chapter opening (Size; Number, Phone label, Title, Intro): the line, the number, the title and the first paragraphs, on the long Explainers (2026-12-23, Every Earth; How magic works, 2026-12-28) | `1107:1585` | `explainer-earths.tsx` `ChapterOpening` |
| Place pill (Number, Name, Show name): one Earth in the contents or the phone guide (2026-12-23, Every Earth) | `1107:1592` | `explainer-earths.tsx` `PlacePills` |
| Chapter contents row (Size × State: Closed, Open; Number, Title, Count, Has Earths) (2026-12-23, Every Earth) | `1107:1665` | `explainer-earths.tsx` `Contents` |
| Details row (State: Closed, Open): an Earth’s facts, closed on phones (2026-12-23, Every Earth) | `1107:1680` | `explainer-earths.tsx` `Details` |
| Earth place (Look: Wide, Beside, Picture right, Clip right, Pair, Card, Year × Size; Name, Text, Number, Year, Whose): one Earth; hidden slots for up to four facts, six posters and a “more” count (2026-12-23, Every Earth; Picture right, Clip right, Pair and the slots 2026-12-25); More after, a switch off by default: what it adds once a title is Seen (2026-12-27, published 2026-12-28) | `1109:1746` | `explainer-earths.tsx` `WidePlace`, `SplitPlace`, `CardPlace`, `LinePlace` |
| Earth row (Size; Name, Text, Film): a stand-alone Earth (2026-12-23, Every Earth) | `1109:1775` | `explainer-earths.tsx` `Row` |
| Folded Earth (Mode: First watch, Rewatching × Size; Name, Text, From): an Earth held back until its film is Seen, with “Show it” (2026-12-23, Every Earth) | `1109:1858` | `explainer-earths.tsx` `Fold` |
| Variant card (Size; Name, Text) (2026-12-23, Every Earth); More after, a switch off by default: what it adds once a title is Seen (2026-12-27, published 2026-12-28) | `1109:1873` | `explainer-earths.tsx` `Variant` |
| Ways across (Size; Name, Text, Film): the clip and its words hold still while the page scrolls, the words fade, each dash fills (2026-12-23, Every Earth) | `1110:1718` | `explainer-earths.tsx` `Ways`; `snippet.tsx` `VideoSnippet` |
| Picture callout (Size; Name, Text): a still and a word on the `muted` surface (Incursion) (2026-12-23, Every Earth) | `1110:1735` | `explainer-earths.tsx` the callout block |
| Clip moment (Size; Name, Text, Caption): one scene beside its clip (2026-12-23, Every Earth) | `1110:1780` | `explainer-earths.tsx` the moment block |
| Chapter guide (Part: Marks, List, Phone pill, Phone sheet Chapters, Phone sheet Earths): where you are in a long explainer; the Earths tab has a search (2026-12-23, Every Earth; published 2026-12-25) | `1110:1919` | `explainer-earths.tsx` `ChapterMarks`, `ChapterPill`, `EarthsTab` |
| Character preview (Name, Actor, Line, Titles, Link): the card over a character’s name (2026-12-23, Every Earth), in the facts and, since 2026-12-28, over a profile on every Explainer. Titles names up to three, then counts them | `1110:1926` | `explainer-earths.tsx` `CharName` |
| Earth preview (Name, Line, Count, Link, Show count): the card over an Earth’s name in every explainer, compact, picked by Andre 2026-12-25 (2026-12-25, Every Earth) | `1114:1681` | `earth-card.tsx` |
| Start here stop (Size; Number, Name, Why), on the long Explainers (2026-12-23, Every Earth; How magic works, 2026-12-28) | `1110:1962` | `explainer-earths.tsx` `StartPosters` |
| Explainer tile (State: Rest, Hover × Cover: Poster, Four posters × Size: Desktop, Phone; Phone has Rest only): an explainer on the Guides page's Explainers shelf, its cover (one poster or picture, or two by two posters from different studios), the reading time and the day it was published, the title and the dek (date, Cover and Size added 2026-12-21; published 2026-12-21) | `887:1010` | `explainer.tsx` `ExplainerTile`, `CoverArt` |
| Explainer cover (Title: earths-cover, loki-original, loki-tva, multiverse-cover, magic-cover; the property takes the picture's file name): the pictures an Explainer uses in place of a poster, on its tile and card; 168 × 252 like Poster, so it can take a Poster's place (2026-12-26) | `1152:1760` | `explainer.tsx` `CoverArt`, `src/assets/portraits` |
| Picker poster (Seen) | `23:13` | `src/app/picker.tsx` |
| Picker dialog | `23:43` | `picker.tsx` |
| Phone app bar (Sort, then Filters, since 2026-11-29; a set since 2026-12-01, State: Default, Guides, Search open, Filter on; the old component is its Default variant, so App Screens' instances stay linked. Since 2026-12-02 its description gives Sort's fit steps: on a 375px phone a shorter word, Story, RT, Estreia, before the label is dropped; not drawn) | `473:961` (Default `34:662`) | `src/app/phone-header.tsx` `MobileTopBar` |
| Sort menu (View: Default, the list and phones; Connections, desktop Connections, The Multiverse first, since 2026-11-30) | `430:3847` (Default `38:699`) | `src/app/header-controls.tsx` `SortMenu`, `SortList` (desktop popover) |
| Account menu | `38:729` | `src/app/account.tsx` `AccountPanel` |
| Filters panel (since Realities Round 6, 2026-11-29: 420 wide, Clear in the header, Status, When (phases 1–6 and After, phase 7 / After Secret Wars, since 2026-12-07; All / Out now / Coming soon), every switch 40px buttons in a 46px track (2026-11-30), Where (six reality pills with an (i) each), What (type: All · Films · Series · Specials · Shorts, and budget), the match count at the bottom) | `38:797` | `header-controls.tsx` `FiltersPanel` (desktop popover) |
| Reality card (Size: Short, Long; nested Posters, exposed): the (i) card of a reality pill, its posters, what it is, its titles and who is in it (Round 6) | `406:944` | `header-controls.tsx` `RealityCard` |
| Menu switch | `36:667` | `header-controls.tsx` `MenuSwitch` |
| Filter chip | `36:675` | `phone-header.tsx` `ChipGroup` |
| Filter sheet (the Filters panel's layout at the phone size since Realities Round 6, 2026-11-29; each reality pill's (i) a 28 × 28 tap target; every switch one height, the release switch "All", 2026-11-30) | `36:705` | `phone-header.tsx` `FilterSheet` |
| Details sheet (the same hero as the Details panel since 2026-11-29); a Nexus switch, the Nexus row after the synopsis (2026-12-12) | `37:801` | `title-details.tsx` `SheetFrame` + `TitleDetailsBody` (phones) |
| Poster view (Device: Desktop, Phone; an exposed Poster): the Details panel's poster shown larger over the page, up to 560 wide, × above its corner (2026-12-28) | `1234:2987` | `src/app/poster-view.tsx` `PosterView` |
| Settings panel (Spoilers first since 2026-12-17: First watch / Rewatching and its footnote) | `40:810` | `src/app/settings.tsx` `SettingsPanel` (the phone sheet shows the same content) |
| Sort sheet: the phone's sort choices in a sheet (phone design pass, 2026-12-01) | `622:3984` | `header-controls.tsx` `SortMenu` with `SortList` (`phone`) |
| Toast (Kind: Mark, Left a guide, Left a character × Device: Desktop, Phone): the status message, with Undo or a way back | `676:739` | `celebrate.tsx` `StatusToast` |
| Settings sheet: Settings on phones (phone design pass, 2026-12-01) | `486:3750` | `settings.tsx` `SettingsSheet` |
| Account sheet: the account menu on phones (phone design pass, 2026-12-01) | `486:3797` | `src/app/account.tsx` `AccountSheet` |
| Picker sheet: the Seen picker on phones, no phase dot (Neutral phases) (phone design pass, 2026-12-01) | `489:3660` | `src/app/picker.tsx` `SeenPicker` (`touch`) |
| Search suggestion (Kind: Title, Character, Actor, Guide, Era, Moment, Earth, Explainer, Studio line × State; Studio line added 2026-12-20, a Poster stack Size=Search and "Studio line · 13 films"); a Reality switch, the reality mark after the sub line (2026-11-29); a Count switch and an X switch: a recent pick in the empty box is any kind with Count off and X on (Era, Moment, Earth, Explainer, Count and X added 2026-12-15, Notion "Search: find Explainers" and "Search: what the empty box shows"; published); Question, published 2026-12-23, and Question (title) and Question (character), published 2026-12-23: a question with, under it, its Explainer or its answer | `41:759` | `src/app/search-suggest.tsx` (one row; the X is `.ss-x`) |
| Search suggestions | `41:773` | `search-suggest.tsx` (the list) |
| Search suggestions, questions; nothing found; best match and questions; questions about titles; questions about characters (V7 Batch 6) | `1080:1019`, `1080:1079`, `1090:1059`, `1090:1133`, `1090:1180` | `search-suggest.tsx` (the list while someone types a question) |
| Character card (Device = Desktop; phones draw the Dock card, and the Phone variants were retired 2026-12-08 to Lists & rows' Retired section); a Realities switch, "in 3 realities" and the title's reality under it (2026-11-29); no ⋯ since Character lens (2026-12-07); a Nexus switch, the 16px Nexus seal at the poster's bottom left (2026-12-12) | `81:729` | `src/app/char-card.tsx` `CharCard` (the pinned character's floating card; B.WIDGET, B.W_* in `banners.tsx`) |
| Retired / Character card · Phone, Retired / Character card · Phone, grabber | `81:728`, `550:1431` | Replaced by the Dock card (Kind = Character, Character condensed) on 2026-12-08; App Screens no longer uses them; kept because old Explorations pages do |
| Nexus row (Kind: Event, Lane note × Device): Details' "Nexus event" row, 14px under the synopsis, "Leads to Loki ›" (Nexus events, 2026-12-12); the Details panel and sheet show it with their Nexus switch | `790:905` | `src/app/nexus.tsx` `NexusRow` (in `title-details.tsx`) |
| Thread stop | `44:632` | `title-details.tsx` `ThreadView` row (also the rows of `TrailView`) |
| Thread view (the drawer's close × at the top right, since 2026-11-29) | `44:650` | `title-details.tsx` `ThreadView` |
| Guide header (State: In progress, Complete; Ready for + Ready line: "Gets you ready for …" after the blurb, since 2026-12-20) | `172:774` | `guides-ui.tsx` (g-head) |
| Guide stop (Up next, Default, Seen); the list's meta line, the reason on its own line, a Reality switch (2026-11-29); a Nexus switch, the 16px Nexus seal in the poster corner (2026-12-12) | `45:670` | `guides-ui.tsx` (g-stop) |
| Phone guide header (State: In progress, Complete; Ready for + Ready line after the blurb, the countdown's "Until …" hidden with it on, since 2026-12-20) | `172:1009` | `guides-ui.tsx` (g-head, phones) |
| Guide destination (State: Watchlist off, On Watchlist; "Where it leads", Placement = Set apart, with Mark seen beside the Watchlist button since 2026-12-13; Placement = Stacked retired 2026-12-13; title text-title and eyebrow text-caption since 2026-12-20) | `192:1614` | `guides-ui.tsx` `GuideDestApart` |
| Guide destination, Placement = Set apart: 32 px under the last stop, joined to its poster by the dashed thread, no route mark (since 2026-12-03, Notion "Where it leads: join the destination to the last stop") | `550:1570` | `guides-ui.tsx` `GuideDestApart`, the last row's `g-thread` |
| Card guide mark (Kind: Stop, Destination): a guide stop's mark in a Spatial card's poster corner; the destination's is a flag in a dashed ring (2026-12-03) | `578:870` | `spatial-card.tsx` `gnumClass`, `CardMark`, `DestFlag`; the badges in `app.tsx` |
| Guide route mark: the arrow in a circle on the canvas's dashed route to where a guide leads | `550:1546` | the guide route in `app.tsx` |
| Guide about (Device: Desktop, Phone): what a guide is about, with its facts beside it on desktop | `550:1600` | `guides-ui.tsx` `GuideAbout` |
| Dock card (Kind: Up next, Character, Guide, Character condensed): the phone dock above the time bar | `611:937` | `banners.tsx` |
| Rounded poster (State: Rest, Hover): a catalog Poster standing alone, with card corners and a 1 px edge | `887:999` | `explainer.tsx` `RoundedPoster` |
| Character link: a ringed portrait, the name and the title count, in an Explainer | `850:966` | `explainer.tsx` `CharLink` |
| Back link: ‹ Guides, on Collections and the Explainers | `850:977` | `explainer.tsx` `BackLink` |
| Earth index item: one Earth in an Explainer's index on desktop | `851:891` | `explainer.tsx` `EarthIndex` |
| Phone Earth index row: the same index as a list on phones | `851:972` | `explainer.tsx` `EarthIndex` |
| Earth index group (Device: Desktop, Phone): one Earth's films about one character, in Every Spider-Man | `905:1105` | `explainer.tsx` `EarthIndex` |
| Era spine (Device: Desktop, Phone): the Sacred Timeline's eras with the Earths that branch from it | `853:1061` | `explainer.tsx` `EraSpine` |
| Explainer promo (Size: Desktop, Phone): an Explainer in the Guides page's hero slot | `876:1160` | `explainer.tsx` `ExplainerPromo` |
| Explainer feature (Size: Large, Half, Lead, Phone × State: Rest, Hover; Hover on desktop only): an Explainer on the page that lists them all, `/explainers`: its wide picture, the read time and day, the name and the longer line; one Large then two Half, repeating, Lead for the newest on phones; fill "picture (data)" with the Explainer's wide art (2026-12-29) | `1272:1862` | `explainers-page.tsx` `ExplainerFeature` |
| Explainer contents row (Size: Desktop, Phone × State: Rest, Hover): a chapter in an Explainer's contents list | `887:1033` | `explainer.tsx` |
| Skyline legend (Side: MCU, Outside × Size: Desktop, Phone): the complete guide's legend, on its line | `997:1260` | `explainer.tsx` `Skyline` |
| Phone guide destination (State: Watchlist off, On Watchlist, Seen): the desktop card at phone size, brand tint and border, "WHERE IT LEADS", the buttons full width below, the dashed thread in the 32 px gap from the last stop (A · v2, 2026-12-20; "Then: …" retired) | `192:1629` | `guides-ui.tsx` `GuideDest` (phones) |
| Outside pick row (Size: Desktop, Phone; Title, Meta, Why, an exposed Outside poster): a work in "Also worth watching · outside the MCU" after Where it leads; in First watch, picks that give a stop away fold into a Held row (Guide outside picks section, `1035:1446`, 2026-12-20); "Details ›" is text-label Regular, as the app draws it | `1035:1452` | `guides-ui.tsx` `GuideOutside` |
| Phone guide stop (Up next, Default, Seen); a Nexus switch, the 16px Nexus seal in the poster corner (2026-12-12) | `64:704` | `guides-ui.tsx` (g-stop, phones) |
| Guide panel and Character panel: a guide or a character in the Details panel's drawer, with × (Findability 18; their lists are Panel rows since 2026-12-03; the desktop Character panel has Share under About since Character lens, 2026-12-07, and the kicker, count line, share chips and guide row since 2026-12-08) | `616:918`, `616:919` | `guides-ui.tsx` `GuidePanel`, `char-card.tsx` `CharPanel` |
| Where it fits (Device: Desktop, Phone × State: Closed, Open): a title's third accordion, its place in Story order and by release date | `551:787` | `title-details.tsx` `WhereItFits` |
| Moment row (Device: Desktop, Phone × State: Default, Hover): a turning point or Nexus event in Details | `883:1002` | `nexus.tsx` `MomentRow` |
| Explainer row (Device: Desktop, Phone; Title, Cover): an Explainer that covers a title, a character or a guide, one row: cover, name, "Explainer"; the Details, Guide and Character panels show it with their Explainers switch (Explorations 46, A, 2026-12-26) | `1188:1020` | `explainer.tsx` `ExplainerLinks` (which ones: `src/lib/explainer-links.ts`) |
| Panel row (Kind: Stop, Appearance × Digits: 1, 2 × State: Default, Up next): the panels' list row, the number column as wide as the longest number, then 8 px to the poster (Notion "Guide panel and sheet: bring the poster closer to the stop number", 2026-12-03); a Nexus switch, the 16px Nexus seal in the poster corner (2026-12-12); Kind = Stop with Number empty and num hidden is the row in an outside work's "Where it meets the MCU" and a studio line in an MCU title's "Outside the MCU" section, with an example in Details & thread's Outside the MCU rows section (`1013:920`, 2026-12-20) | `577:890` | `guides-ui.tsx` (`g-panel-stop`), `char-card.tsx` (`c-panel-title`), `outside-panel.tsx` `MeetRowView` |
| Held row (Title, Note): what First watch shows in place of rows that would give a film away, in an outside work's or an MCU title's Outside the MCU rows: `icon/eye-off` (`1012:719`) at 16 in muted-foreground on a muted 32 × 48 tile (radius-md), the title (fs-body, Medium, foreground) and the note (text-label, muted-foreground), spacing-3 apart; in Details & thread's Outside the MCU rows section (`1013:904`, 2026-12-20) | `1013:910` | `src/app/outside-panel.tsx` `HeldRow` |
| Held row, Show it (Size: Desktop, Phone): what an Explainer leaves out altogether in First watch, in its own place and named by what it is, a Held row with its own "Show it" (2026-12-27; only for what is left out since More after, the same day) | `1197:1943` | `src/app/explainer.tsx` `WaitRow` |
| Poster stack (Size = Row, Search, Level 1–4): a studio line drawn as a stack of its first works, never one poster (docs/STANDARDS.md, "A group of titles is drawn as a poster stack"): each card a step to the right of the one before, the later card on top, radius 4–6, a 0.75px background ring. Row 30 × 45 stepping 10, up to four; Search 24 × 36 stepping 4, up to three, in a 32 × 36 box (Search suggestion, Kind=Studio line; `search-suggest.tsx` `SsThumb`); Level 1 72 × 108 / 4 cards, Level 2 64 × 96 / 3, Level 3 56 × 84 / 3, Level 4 48 × 72 / 2, the studio line thread's header, which steps down until the line's name fits (Explorations 36, Round 6 v2). Never more cards than the line has works. In Details & thread's Outside the MCU rows section (2026-12-20) | `1019:953` | `src/app/outside-panel.tsx` `PosterStack` |
| Studio line row (panel) (Title, Meta, Why, Show why): a studio line in Outside the MCU on an MCU title's panel; one button that opens the line's thread, a Poster stack (Row) in a fixed 60 px slot so every name lines up, the title (fs-body, Semi Bold), the meta (text-label, muted-foreground) and the sentence (text-label, foreground); hover accent. Replaces the Panel row there (2026-12-20) | `1019:954` | `src/app/outside-panel.tsx` `LineMeetRow` |
| Studio line thread header (Level = 1–4; Title, Studio, Count): the studio line thread's header, a Poster stack beside the name. Level 1 4 cards 72 × 108 with display; Level 2 3 cards 64 × 96 with display; Level 3 3 cards 56 × 84 with display-sm on desktop, title on phones; Level 4 2 cards 48 × 72 with title. Steps down while a word is wider than the column or the name runs past three lines; up to three balanced lines; short joining words stay with the next word; no breaks at hyphens; tracking-tight. Above the name Outside the MCU (text-label Medium, muted); below, the studio (text-label, muted) and the count (text-body Semi Bold, brand) (2026-12-20) | `1026:984` | `src/app/outside-panel.tsx` `OutsideLineView` |
| Phone guide promo (State: Not started, Complete: every stop a small seen poster; Ready for + Ready line after the title, since 2026-12-20) | `167:815` | `guides-ui.tsx` `GuidesHero` (phones) |
| Guide dock (Device: Desktop, Phone): the followed guide's bar while you step through it, its name or step, count and meter, back and next (phone design pass, 2026-12-01) | `490:888` | `guides-ui.tsx` `GuideWidget` (`g-dock`) |
| Shelf header (Label; See all and Arrows switches): the heading of a Guides shelf, since 2026-11-29 | `368:4320` | `guides-ui.tsx` (`g-shelf-head`) |
| About dialog (Device: Desktop, Phone; the About picture and descriptor, two rows each led by a picture, credits; pictures since 2026-12-26) | `119:1765` | `src/app/about.tsx` `AboutContent` in `ModalDialog` (desktop) or `Sheet` (phones) |
| Wrong address (Device: Desktop, Phone): the message for an address that isn't a page, with Guides and Titles (2026-12-27) | `1197:1580` | `src/app/about.tsx` `WrongAddress` |
| First visit welcome (Device: Desktop dialog, Phone sheet; the Welcome picture up to the top edge with the logo and × in white on it, the descriptor, Explore connections, Browse Guides and Explainers; Notion "First visit", 2026-11-27, and "New illustrations", 2026-12-26: on the site the picture plays as an 8-second silent loop) | `300:1309` | `src/app/about.tsx` (the first visit's welcome) in `ModalDialog` or `Sheet` |
| Tour card (switched off in the app since 2026-12-26, `TOUR_ON`; Device: Desktop, Phone × Step: 1–5; × in the corner, the step's picture (Desktop only), kicker, title, body, progress dashes, Back and Next → or Finish) | `300:2756` | `src/app/first-visit.tsx` `TourCard` |
| First visit finish (switched off with the tour; Device: Desktop panel of three cards, Phone sheet of three rows: Doomsday guide, Mark what you've seen, Explore) | `302:3598` | `src/app/first-visit.tsx` `TourFinish` |
| Welcome-back pop-up (Device: Desktop dialog, Phone sheet × State: Upcoming release, In theaters now, Guide picked for you, Guide in progress, Release tomorrow; a Dark outline switch, on in Dark only; the phone bar's color comes from the poster, so it's a plain fill; Notion "Welcome-back pop-up", 2026-12-26) | `1137:4506` | `src/app/guides-ui.tsx` `GuidePromo` in `ModalDialog` (desktop) or `Sheet` (phones); the bar's color, `src/lib/poster-tint.ts` |
| Pop-up stop (Seen: No, Yes): one small poster in the pop-up's row of stops, 44 px wide (34 with 12 stops, 38 on phones); the poster is a nested Poster | `1137:3783` | `guides-ui.tsx` `PromoStops` |
| Spotlight (size the instance to the control; `spotlight-dim` outside, 2px brand ring) | `300:868` | `src/app/first-visit.tsx` `Spotlight` |
| Illustration (Drawing: Welcome, Look around, Pick, Follow, Sort, Track, Guide, Mark seen, Explore, Take the tour, What's new, Share, About; Illustrations page; one image fill per variant that covers its slot, the same in Light and Dark) | `293:2004` | `src/assets/first-visit/*.webp`, drawn by `src/app/first-visit.tsx` (`Drawing`) |

Icons: the Icons page, one component per entry in `tools/figma/icons.js`.

Illustrations: the Illustrations page (since 2026-11-27), the Illustration set. The pictures are red night skies with white papers and the thread, made with the Recraft style "Shadowed Red Glow" and the same in Light and Dark (Notion "New illustrations", 2026-12-26; they replaced the ink drawings of 2026-11-27, kept in the file's version "Before the new illustrations · 2026-12-26"). An instance takes its slot's size and the picture covers it, as `object-fit: cover` does in the app; the slot gives the corners. The app's files are smaller WebP copies of the same images.

Foundations pages (Color, Typography, Layout, Elevation): generated from
the file's own variables and styles (2026-11-17, rebuilt 2026-11-25 and
split into pages 2026-11-28), so they list exactly what exists:
- every color role in Light and Dark, and the 40 primitives;
- the text styles;
- spacing and radius (bound bars and boxes);
- the size steps and the grid;
- the effect styles.

Regenerate them after adding or renaming tokens.

Grid: the **Grid** collection and the grid styles Grid/Columns, Grid/Reading 1128 and Grid/List 1488, with a specimen on the Layout page (`55:631`). See `design-tokens.md`, "Grid".

## Screens

[**Red Thread – App Screens**](https://www.figma.com/design/FBDC4AxFAi5gyABtpdJM8Z)
(same Figma folder) holds the key screens, built only from instances of the
published library, so they follow every library update. Each screen has a
Light and a Dark frame (the Dark one sets the Color collection to Dark),
except the short-phone frame, drawn in Light only.

The Desktop and Phone pages group their frames into one section per area:
Loading, Welcome flow, Connections, Titles, Guides, Explainers, and Settings
& About. **Guides** holds the Guides page with its Explainer tiles,
the page of all the Explainers, Collections and the guide pages. **Explainers** holds the explainer
(In depth) articles, Light and Dark; it sits right of Guides (Desktop
`614:28098`, Phone `614:47045`; Andre, 2026-12-14: "Yes, reorganize both
files"). Each new explainer's frames go there, **side by side**: each
explainer's Light and Dark pair sits to the right of the one before, 300
px apart, all tops aligned, in publishing order (Andre, 2026-12-17: "let's
have the explainer pages side by side on the App Screen files, not on top
of each other"). Widen the section to fit, and move the Settings & About
section right so it keeps its gap. In Explorations, each
explainer's rounds have their own page under the `EXPLAINERS` divider
([WORKFLOW.md](WORKFLOW.md), the names table).

| Screen | Light | Dark |
| --- | --- | --- |
| Titles (desktop) | `16:4664` | `16:5009` |
| Connections with a title open (desktop) | `16:6270` | `16:6661` |
| Details panel, the poster larger (desktop) | `833:60356` | `833:60391` |
| Connections · The Avengers open (desktop; its connections in rings around it, Details open; took the place of the lens on 2026-12-28) | `379:18094` | `379:18592` |
| Connections overview at 15% (desktop; Phase lines with every title as a Mini card, Notion "Connections: zoom levels", 2026-11-29; the zoom isn't in the address, so it's compared by hand) | `227:14074` | `227:14323` |
| Guides (desktop, before Explainers; replaced by "Guides with Explainers" and moved to an Archive page on 2026-12-26) | `17:2384` | `17:2624` |
| Guide page, Thor (desktop) | `17:2641` | `17:2876` |
| Guide page, Thor, complete (desktop; every stop seen) | `77:7009` | `77:7439` |
| Guide page, Before Doomsday (desktop; event guide, 12 stops, Where it leads on the right) | `82:7456` | `97:7866` |
| Follow the thread (desktop) | `17:2888` | `17:3142` |
| Settings over Titles (desktop) | `16:5024` | `16:5152` |
| Search open (desktop) | `19:3906` | `19:4033` |
| Filters open (desktop) | `19:4050` | `19:4138` |
| What have you seen? (desktop) | `19:4155` | `19:4252` |
| Character pinned, Titles (desktop): the Character card top right | `19:4270` | `19:4565` |
| Startup screen (desktop): the Startup loader (Bounce, drawn at rest) and "Loading…" | `114:9580` | `114:9595` |
| The Multiverse (desktop; the Realities view: the Sacred Timeline, Earth-828 and What If…? lanes, the Time bar) | `238:14712` | `238:15085` |
| The Multiverse · wayfinding (desktop) | `269:15707` | `269:15926` |
| Connections · Title (A–Z), Avengers: Endgame hovered (desktop) | `309:16500` | `309:17116` |
| Connections overview, Captain America: The First Avenger hovered (desktop) | `320:18783` | `320:19041` |
| Character lens · Thor, the panel on arrival (desktop) | `419:19133` | `419:19874` |
| Character lens · the Watchlist lens on The Multiverse (desktop) | `419:20686` | `419:21304` |
| Character lens · the Watchlist lens on Release date (desktop) | `419:21922` | `419:22538` |
| Search · left Before Doomsday, the toast (desktop) | `441:36810` | `441:37269` |
| Search · left Thor's titles, the toast (desktop) | `441:37728` | `441:38186` |
| Titles (phone) | `17:4759` | `17:4964` |
| Connections, the lens (phone; Story order's strip filtered to The Avengers' connections, the half-height Details sheet; never shipped, Andre kept the ring on 2026-12-07; on an Archive page since 2026-12-28) | `382:12822` | `382:13078` |
| Connections, the lens on the phone lanes (phone; The Multiverse's lanes filtered to The Avengers' connections, the half-height Details sheet; never shipped; on an Archive page since 2026-12-28) | `383:13285` | `383:13720` |
| Connections with a title open (phone) | `258:5765` | `258:5950` |
| Follow the thread (phone) | `259:6147` | `259:6529` |
| Character pinned, Connections (phone) | `259:6332` | `259:6683` |
| Connections · Story order, V6 direction A (phone; replaced by The Multiverse on phones; on an Archive page since 2026-12-28) | `305:9041` | `305:9214` |
| Connections · Lanes, no Up next (phone) | `368:9294` | `370:12907` |
| Connections · Lanes, Character pinned (phone) | `368:9944` | `370:13153` |
| Connections · Lanes, Character pinned on a short phone, 375 × 667 (phone; drawn in Light only) | `465:37633` | — (Light only) |
| Connections · Lanes, a guide (phone) | `368:10207` | `370:13408` |
| Connections · Lanes, the Time bar held (phone) | `368:10475` | `370:13668` |
| Connections · Lanes, the Account sheet (phone) | `368:10896` | `370:13876` |
| Connections · Lanes, the Character sheet (phone) | `368:11009` | `370:14168` |
| Connections · Lanes, the Guide sheet (phone) | `368:11210` | `370:14470` |
| Connections · Lanes, left Before Doomsday, the toast (phone) | `442:13408` | `442:13469` |
| Connections · Lanes, left Thor's titles, the toast (phone) | `442:13439` | `442:13500` |
| Details sheet over Titles (phone) | `17:4952` | `17:5267` |
| Details sheet, the poster larger (phone) | `833:61396` | `833:61420` |
| Character pinned, Titles (phone): their titles, the card docked | `33:7655` | `33:7876` |
| Character trail, Titles (phone): a cast member's titles in release order, with Follow {name}'s steps (outline Button, no icon); reached from the cast, compared by hand (no URL) | `518:15667` | `518:16073` |
| Startup screen (phone) | `114:9605` | `114:9615` |
| Startup failed (phone) | `259:9923` | `259:9958` |
| Filters open (phone) | `259:7187` | `259:7323` |
| First visit · 0 Welcome (desktop; the welcome dialog over The Multiverse as a first visit sees it, Up next on Eyes of Wakanda; redrawn 2026-12-08) | `151:13290` | `151:21539` |
| First visit · 4 Watch your way (tour switched off, on an Archive page since 2026-12-26; desktop; Tour card step 4 over The Multiverse, the Sort menu's Connections view open under a Spotlight) | `151:13913` | `151:21574` |
| About (desktop; the About dialog over the Connections canvas) | `160:12806` | `160:13861` |
| Wrong address (desktop; the message over the Connections canvas; 2026-12-27) | `821:35276` | `821:35663` |
| First visit · 6 Finish (tour switched off, on an Archive page since 2026-12-26; desktop; over The Multiverse) | `151:14570` | `151:21610` |
| First visit · 0 Welcome (phone; the welcome sheet) | `151:17149` | `151:19804` |
| First visit · 1 Look around (tour switched off, on an Archive page since 2026-12-26; phone; Tour card step 1 docked above the nav bar) | `151:17853` | `151:19838` |
| First visit · 2 Pick a title (tour switched off, on an Archive page since 2026-12-26; phone) | `259:7456` | `259:8512` |
| First visit · 3 Follow a character (tour switched off, on an Archive page since 2026-12-26; phone; Tour card step 3 over the Details sheet's cast) | `259:7686` | `259:8731` |
| First visit · 4 Watch your way (tour switched off, on an Archive page since 2026-12-26; phone) | `259:8056` | `259:9073` |
| First visit · 5 Keep track (tour switched off, on an Archive page since 2026-12-26; phone) | `259:8286` | `259:9292` |
| About (phone; the About sheet) | `160:20065` | `160:21118` |
| Wrong address (phone; the message in a sheet; 2026-12-27) | `821:59320` | `821:59489` |
| First visit · 6 Finish (tour switched off, on an Archive page since 2026-12-26; phone; the finish sheet) | `151:18407` | `151:19871` |
| Welcome back · Upcoming release (desktop; the Welcome-back pop-up over The Multiverse, no Up next behind it; compared by hand, since the app shows it once) | `778:66237` | `778:66885` |
| Welcome back · Guide picked for you (desktop) | `778:67497` | `778:68158` |
| Welcome back · Guide you started (desktop; a guide already started, since 2026-12-26; compared by hand) | `808:68695` | `808:69128` |
| Welcome back · Upcoming release (phone; the pop-up as a sheet over Titles) | `778:68787` | `778:69190` |
| Welcome back · Guide picked for you (phone) | `778:69555` | `778:69971` |
| Welcome back · Guide you started (phone) | `808:69554` | `808:69933` |
| Guides with Explainers (desktop) | `572:24438` | `572:24771` |
| Collections (desktop) | `577:24953` | `577:25803` |
| Explainer, The Multiverse, explained (desktop; First watch; six chapters since 2026-12-28) | `580:26465` | `584:27208` |
| Explainer, Every Spider-Man in the MCU (desktop; First watch; person by person since 2026-12-28) | `626:27825` | `626:28385` |
| Explainer, A comprehensive guide to Marvel’s Earths (desktop) | `759:35192` | `763:37213` |
| Explainer, How magic works in the MCU (desktop; First watch; eleven chapters, 2026-12-28) | `846:37082` | `846:40348` |
| Guides with Explainers (phone) | `575:16841` | `575:17189` |
| Collections (phone) | `579:17249` | `579:17730` |
| Explainer, The Multiverse, explained (phone; First watch; six chapters since 2026-12-28) | `585:18027` | `586:18858` |
| Explainer, Every Spider-Man in the MCU (phone; First watch; person by person since 2026-12-28) | `627:19295` | `627:19774` |
| Explainer, A comprehensive guide to Marvel’s Earths (phone) | `765:25400` | `765:65487` |
| Explainer, How magic works in the MCU (phone; First watch; eleven chapters, 2026-12-28) | `847:25998` | `847:29390` |
| Details panel, X2, outside the MCU (desktop) | `703:29432` | `703:29797` |
| Details panel, Deadpool & Wolverine, Outside the MCU (desktop) | `704:29866` | `704:30271` |
| Studio line thread, Fox’s X-Men, from Deadpool & Wolverine (desktop) | `717:30602` | `717:31034` |
| Search, questions (desktop) | `746:55354` | `746:55780` |
| Search, nothing found (desktop) | `746:56206` | `746:56637` |
| Search, best match and questions (desktop) | `749:56822` | `749:57339` |
| Search, questions about titles (desktop) | `749:57854` | `749:58346` |
| Explainer, The complete guide to every Marvel film and series (desktop) | `694:29346` | `694:29856` |
| Explainer, Every Loki in the MCU, Rewatching (desktop) | `734:31290` | `734:32605` |
| Details sheet, X2, outside the MCU (phone) | `704:50849` | `706:22153` |
| Details sheet, Deadpool & Wolverine, Outside the MCU (phone) | `704:51391` | `706:22282` |
| Search, questions (phone) | `746:57749` | `746:58018` |
| Search, nothing found (phone) | `746:58238` | `746:58673` |
| Search, best match and questions (phone) | `749:58838` | `749:59013` |
| Search, questions about titles (phone) | `749:59188` | `749:59340` |
| Search, questions about characters (phone) | `749:59492` | `749:59647` |
| Explainer, The complete guide to every Marvel film and series (phone) | `695:49556` | `695:50030` |
| Explainer, Every Loki in the MCU, Rewatching (phone) | `736:21756` | `736:22999` |

Posters are the app's TMDB posters: the library's **Poster** component set
(`100:696`, the Poster section of Cards & posters) has one per catalog title, so a screen or an
exploration file swaps an instance's Title instead of pasting an image.
Every poster slot in the library's components (Spatial card, rows, guide
stops, promos and cards, details, thread, search, picker, Up next) holds a
nested Poster instance, exposed, so a screen picks the title from the
instance's properties; never paste an image over a slot (2026-11-19). Add a
variant in the same change as a new title or a changed poster path. The
screens override only content (text, posters), the view switch, phase
colors and unseen states; every other paint comes from the library, so
don't copy fills or opacities onto instances (a copied fill stops taking
library updates). The canvas
lines on Connections are drawn by hand (the app computes them), plain: a
lit line is a plain stroke in the character's color with no glow, halo or
end dots, the same for a selected title, a pinned character and a guide
(2026-11-27, Notion "Connections: a selected title's lines drop the
glow"), and since 2026-11-28 in every state, the pair of two titles and a
hovered line included (Notion "Connections: no glow on any line"). Every
line is one 1.5 px width in every state, lit, resting or dimmed (2.25 px
until V6; 1.5 as App Screens' Multiverse frames draw it, since 2026-12-01, Andre:
"Let's save this same thinness on the other spatial views"; a hovered
Multiverse line is 1.25 times as wide): a
character's thread, a selected title's lines (which no longer thicken
with the characters they share), Follow the thread, the pair of two
titles, a guide's route (solid and dashed) and the threads among its
stops; only the opacity tells the states apart (2026-11-28, Notion
"Connections: one line width everywhere, a step thicker (2.25 px)", which
replaces the 3 px / 2 px widths of "Follow the thread: every line one
even width"). The
canvas frames of Connections and Follow the thread carry the app's
top-to-bottom gradient, its stops bound to `canvas-top` and `canvas-bottom`
(2026-11-18). The Character card's photo badge keeps the component's
placeholder ring: the file has no portrait images yet.

## Checking it against the app

"Check components against the app" compares the components listed in
`tools/figma/components.json` with the elements that draw them, and the
Screens frames with the app (`tools/figma/screens.json`): the
`figma-components` skill. Add a row there when a component gets a place the
check can reach.

## Upkeep

The rules are the `promote-design` skill (`.claude/skills/promote-design/SKILL.md`). How to apply them:

- **Posters:** every poster slot (`art` or `poster` in a component) holds a
  nested, exposed instance of the Poster set (`100:696`). In a screen, select
  the card and pick the title under its Poster property. A new title, or a
  changed poster path in `src/data/media-data.ts`, updates its variant (the
  w500 image, its description's path, the poster color under the image), and
  every file that uses it follows on the next library update.
- **Promoting a design:** build it from the library's variables and styles,
  give it a description naming its code file, and put its behavior in Dev
  Mode annotations. Add its row here. If it is a state of an existing
  component, make it a variant or a property: the guide countdown is a
  nested, exposed Countdown with a **Countdown** switch in Guide promo,
  Phone guide promo, Guide header and Phone guide header. After Andre
  publishes, accept the update in App Screens and swap the hand-drawn parts
  of each affected screen for instances.
- **Progress bars in instances:** an instance can't resize a layer, so the
  In progress Guide header and Phone guide header set their bar with the
  track's right padding: padding = track width × (1 − seen ÷ total), 25 for
  7 of 8 on the desktop's 200 track (since 2026-11-22).
- **Checking a publish:** the Plugin API's `getPublishStatusAsync()` on a
  component reads Current, Changed or Unpublished. Changed or Unpublished
  after a publish means it did not go out. Other files are not updated
  automatically: each one shows "Updates" and takes them with Update all,
  with "Show updates for all pages" turned on. Close and reopen a file that
  was open during the publish first: a tab opened before it can apply its
  older copy of the library on Update all (2026-11-19, the Spatial cards in
  App Screens lost their posters that way).
- **Retired:** a gray section at the bottom of the page, "Retired · not for
  new designs". A retired part stays while any of our Figma files uses it and
  is deleted after that. Check by walking every page of the other files:
  counting instances from the library misses some. On 2026-12-26 five were
  deleted (the old Welcome dialog, About dialog · Welcome, Character banner,
  Character pill, Poster outside the catalog) and four stayed, because older
  files use them: Phase badge, icon/sparkles and the two phone Character
  cards. Shipped proposals go to an "Archive · shipped proposals" section
  beside it.
- **Releases and history** (2026-11-25): every publish is a named release,
  logged on the **Changelog** page of the Design System (`255:647`) and of App
  Screens (`126:9547`) and in [design-system-changelog.md](design-system-changelog.md),
  with the history back to the first library ([WORKFLOW.md](WORKFLOW.md),
  "Design system releases"). Both files keep archived pages below a
  "--- Archive ---" divider: in the Design System, "Archive · Foundations
  explorations · 2026-11-25" (Headline pairings, Theme test), "Archive ·
  Foundations before reboot · 2026-11-25" and "Archive · Titles picked
  character · approved 2026-11-24".
- **Fill overrides in App Screens:** an instance should take its component's
  fill. A fill override bound to a token at a hand-set opacity looks right
  until the next publish, then renders solid (2026-11-25, the Titles Up next
  row). After accepting an update, scan for instances whose root fill differs
  from their component's; the Dark-mode translucent tokens differ on purpose,
  since their opacity comes from the token.
- **Artboard outlines** (since 2026-12-13, Notion "Figma: a border outline
  on every light-theme artboard in Explorations and App Screens"): every
  Light artboard in Explorations and App Screens gets a 1 px stroke bound
  to the library's `border` variable, position Outside, so it stands out on
  Figma's white canvas and sections, and its size, clipping and content stay
  the same. An artboard is a screen or board frame at the top of a page or
  directly inside a section. Dark frames (named Dark, or with the Color
  collection set to Dark), notes, read-mes, headers, components and frames
  nested in a board get none. A new round or a new App Screens frame adds the
  outline when it's drawn, and the same outline replaces older edges (a 10%
  black hairline, a gray, `border` inside, `popover-ring`). Only a stroke
  that means something stays: the 2 px red edge of a recommended option,
  or the pink edge of the answers to Andre's notes. Six boards keep theirs;
  they're listed in that ticket.
- **Archiving explorations** (since 2026-12-07): the approved page stays
  where it is, with its number and ✅. Its earlier rounds go inside the gray
  Iterations section, Andre saves a named version ("Multiverse (Mobile)
  shipped 2026-12-07"; the plugin API can't), and a `Shipped` note names the
  chosen frames, the ticket and the library component. Only pages with no
  approved direction move below the Archive divider. Before 2026-12-07,
  approved pages were renamed "Archive · <topic> · approved <date>" and moved
  there. Node ids
  don't change, so ticket links keep working.

## Not in the library yet

Built from the app as it was on 2026-11-17; these still need a Figma
counterpart (same tools, `tools/figma/README.md`):

- the phone Grid card and canvas pop card, the cast sheet on phones;
- a character's trail header (its rows are Thread stops; drawn in the
  phone Character trail frames, `518:15667`, from the Button and loose text),
  the share sheet and the celebration;
- a skipped Guide stop (the seen one is State=Seen since 2026-11-21);
- hover, focus and pressed states (rest states only today).

## Known gaps

- **Translucent colors in other files.** A paint bound to a variable takes
  its opacity from the variable's own alpha in any file that uses the
  library; a hand-set paint opacity survives only inside the library. So a
  translucent color is a token that carries its alpha, with the paint's
  opacity equal to that alpha (`seen-tint`, `brand-tint`, and since
  2026-11-18 `popover-ring`, `border-soft`, `background-glass`,
  `seen-foreground-soft`, `foreground-strong`,
  `muted-soft`, and since 2026-11-22 `muted-foreground-soft`;
  `docs/design-tokens.md`). Published and checked in Screens
  on 2026-11-18: the popover and dialog outlines resolve to 10%. Left: the
  tokens whose alpha differs by mode, where one paint opacity can't match
  both and the token's own alpha applies in other files, which is right:
  `destructive-tint` (10% / 20%), `field` (0% / 5%; still to check against
  the code) and `border-soft` (70% / 7%).

- **Colors without a token** keep their light value in Figma, so those
  spots don't switch in Dark: the seen button's border, overlays on
  posters, the tints still waiting for the merge decision (Notion "Name the
  mixed colors"). The score chips, dimmed text, Watchlist ink and zoom
  control are bound since 2026-11-17.
- **Data colors** stay raw on purpose: a character's color, a guide's color,
  a poster's own color (`docs/design-tokens.md`, "Not variables, on purpose").
- **Sizes** are the desktop Default text size (phone components: the phone's
  Default, 112.5%).
- **Icon sizes fixed by a button's size** (2026-12-07). A button's glyph
  slot takes its size from the Button variant (Size = xs draws 12px), and
  Figma doesn't hold a resize of that glyph in an instance. So the Tour
  card's Next arrow (`300:2756`, the 8 variants with one) is 12px in Figma,
  while `src/app/first-visit.tsx` draws it at 14 (`size-3.5`). Its line
  weight does match: 1.17, lucide's 2 at 14px (DS · 2026-12-07 · Even
  strokes on button arrows). Tried at the source on 2026-12-07: resizing the
  glyph in the Tour card's variants, with fixed sizing, didn't hold.
- **Two hidden arrows with uneven strokes.** In App Screens' desktop Titles
  frames, two Button (Size = sm) instances keep a hidden trailing arrow at
  1.33 / 2 (`I16:4843;141:894;318:4364`, `I16:5017;141:894;318:4364`).
  They don't show, so they stay. Every visible icon draws even strokes
  (checked 2026-12-07 with a walk of every node).
