# V3 catalog audit — 2026-10-24

Branch at the time: `version/3.0`, continuing from released V3 commit
`1f79b74`. *(This is a dated V3 report, kept as history. Development has since
moved to `version/4.0`; the catalog itself now lives at `src/data/data.ts`.
The sources and findings below still stand — only the paths and the branch
have moved.)*
The user classified this as V3 maintenance, not a new major release.
The catalog is static JavaScript in `data.js`; this audit does not change the
Supabase database, collections, title ids, auth or application architecture.

## Coverage and score meaning

Reviewed ratings for all 60 released catalog entries; four upcoming entries stay
unrated. 40 entries have a changed or newly populated rating. Ratings are dated
snapshots, not a live service. Source mapping for all 64 permanent title ids:
[CATALOG-SOURCES.json](CATALOG-SOURCES.json).

- IMDb: weighted **movie or whole-series** user rating. Released season entries
  share their series rating. Never label an average of episode scores as an
  official IMDb season rating. Desktop/mobile score tooltips identify the scope.
- Rotten Tomatoes: critics' **Tomatometer**, specific season for TV, not
  Popcornmeter or a series average. The source's [own MCU guide](https://editorial.rottentomatoes.com/guide/marvel-movies-in-order/)
  supplied catalog-wide comparisons, with direct title/season checks for Phase 6.
- IMDb evidence is principally search-indexed primary IMDb title/ratings pages;
  direct fetches sometimes returned 403. Ms. Marvel's 6.2 was corroborated by
  IMDb filmography/list displays, rather than a directly fetched title page.
  Do not describe these snapshots as a fresh authenticated/API export.
- A cached VisionQuest series landing page said 79%; the current
  [season page](https://www.rottentomatoes.com/tv/visionquest/s01) said 90%.
  The specific season page takes precedence.
- Existing earlier budgets and complete historical cast lists were not fully
  re-audited. This is a full ratings pass plus focused Phase 6 metadata corrections,
  not a claim that every historical production credit was independently checked.

IMDb [explains its separate series and episode ratings here](https://help.imdb.com/article/imdb/track-movies-tv/faq-for-imdb-ratings/G67Y87TFYYP6TWAV).

## Phase 6 corrections and confirmations

- Spider-Man: Brand New Day: IMDb 8.0, RT 90%; July 31, 2026 remains correct.
  Added Frank Castle/Jon Bernthal, confirmed by [Sony](https://www.sonypictures.com/movies/spidermanbrandnewday).
  Retained Yelena because IMDb lists the credit; absence from a shorter studio
  marketing cast list is not proof a performer is absent. Added the IMDb budget
  **estimate** of $225m; it is not an audited production-cost figure.
- VisionQuest: IMDb 8.0, season RT 90%; first US availability corrected to
  **October 13**, per [Disney's launch article](https://thewaltdisneycompany.com/news/marvel-television-visionquest-disney-plus/).
  Some international listings remain October 14. Added Tommy Shepherd/Ruaridh
  Mollica using episode credits and the actor interview linked in the source map.
- Eyes of Wakanda: filled IMDb 6.2; retained RT 92%.
- Marvel Zombies: filled IMDb 7.0; RT 62 → 66%.
- Wonder Man: filled IMDb 7.4; retained RT 91%.
- Daredevil: Born Again season 2: filled whole-series IMDb 8.1; season RT
  95 → 87%. Season 1 also uses the current whole-series 8.1. Frank Castle was
  added to season 1's cast from [Marvel's credits](https://www.marvel.com/tv-shows/daredevil-born-again/1);
  that season 1 credit was not assumed to prove an appearance in season 2.
- Fantastic Four: retained IMDb 6.8 / RT 86%; added Shalla-Bal/Julia Garner from
  [Disney's film interview](https://thewaltdisneycompany.com/news/kevin-feige-fantastic-four/).
  Approximate chronological placement now reflects its 1960s alternate-Earth
  setting, between The First Avenger and Captain Marvel rather than after
  Thunderbolts. This is a cross-universe ordering convention, not a claim that
  the film takes place on the main MCU Earth.
- Friendly Neighborhood Spider-Man season 2: moved from the unsupported
  December 1, 2026 date to **January 13, 2027**, following
  [NYCC reporting](https://www.laughingplace.com/disney-entertainment/your-friendly-neighborhood-spider-man-season-2-date/),
  also [reported by GamesRadar](https://www.gamesradar.com/entertainment/marvel-tv-shows/marvel-fans-may-not-have-to-wait-two-more-years-for-the-next-season-of-your-friendly-neighborhood-spider-man-as-seasons-3-and-4-are-already-being-worked-on/).
  It remains unrated; do not copy season 1's score into it.
- Daredevil season 3: replaced the invented March 1 day with a March 2027 window
  (`release: '2027-03'`). [Current reporting](https://www.techradar.com/streaming/disney-plus/marvel-has-canceled-daredevil-born-again-after-three-seasons-and-ive-been-afraid-this-would-happen-to-the-disney-show-for-many-many-months)
  supports the window. No confirmed exact day was verified.
- [Doomsday](https://www.rottentomatoes.com/m/avengers_doomsday) December 18, 2026
  and [Secret Wars](https://www.rottentomatoes.com/m/avengers_secret_wars)
  December 17, 2027 reconfirmed; both remain unrated.

Month-only windows retain lexical release ordering, but `isReleased()` requires
a full day before including a title in completion. When a window passes without
a confirmed day, the weekly checker must flag it for review rather than silently
assuming a premiere. The actual denominator remains computed at runtime.

The graph models characters with one default actor label, including animation and
recast roles; per-appearance cast fidelity is a separate model limitation. New
characters use the existing initials fallback when no portrait is mapped. Future
cast lists remain provisional; this pass does not certify every rumored cameo.

## Rating changes

IMDb values are out of 10; RT values are critics' percentages. A dash means there
was no score. Unchanged reviewed entries remain in the source mapping.

| Permanent id | IMDb before → after | RT before → after | IMDb source |
|---|---|---|---|
| `incredible-hulk` | 6.6 → 6.6 | 67 → 68 | [IMDb](https://www.imdb.com/title/tt0800080/) |
| `iron-man-2` | 6.9 → 6.9 | 71 → 72 | [IMDb](https://www.imdb.com/title/tt1228705/) |
| `thor-dark-world` | 6.8 → 6.7 | 66 → 67 | [IMDb](https://www.imdb.com/title/tt1981115/) |
| `gotg` | 8 → 8 | 92 → 91 | [IMDb](https://www.imdb.com/title/tt2015381/) |
| `aou` | 7.3 → 7.3 | 76 → 75 | [IMDb](https://www.imdb.com/title/tt2395427/) |
| `ant-man` | 7.3 → 7.2 | 83 → 83 | [IMDb](https://www.imdb.com/title/tt0478970/) |
| `captain-marvel` | 6.8 → 6.7 | 79 → 79 | [IMDb](https://www.imdb.com/title/tt4154664/) |
| `far-from-home` | 7.3 → 7.3 | 90 → 91 | [IMDb](https://www.imdb.com/title/tt6320628/) |
| `wandavision` | 7.9 → 7.9 | 91 → 92 | [IMDb](https://www.imdb.com/title/tt9140560/) |
| `falcon-winter` | 7.2 → 7.1 | 84 → 85 | [IMDb](https://www.imdb.com/title/tt9208876/) |
| `black-widow` | 6.7 → 6.6 | 79 → 79 | [IMDb](https://www.imdb.com/title/tt3480822/) |
| `what-if` | 7.4 → 7.3 | 91 → 89 | [IMDb](https://www.imdb.com/title/tt10168312/) |
| `shang-chi` | 7.4 → 7.3 | 91 → 92 | [IMDb](https://www.imdb.com/title/tt9376612/) |
| `eternals` | 6.3 → 6.2 | 47 → 48 | [IMDb](https://www.imdb.com/title/tt9032400/) |
| `hawkeye` | 7.6 → 7.4 | 92 → 92 | [IMDb](https://www.imdb.com/title/tt10160804/) |
| `no-way-home` | 8.2 → 8.1 | 93 → 93 | [IMDb](https://www.imdb.com/title/tt10872600/) |
| `ms-marvel` | 6.5 → 6.2 | 82 → 98 | [IMDb](https://www.imdb.com/title/tt10857164/) |
| `multiverse-madness` | 6.9 → 6.8 | 74 → 73 | [IMDb](https://www.imdb.com/title/tt9419884/) |
| `thor-love` | 6.2 → 6.1 | 63 → 64 | [IMDb](https://www.imdb.com/title/tt10648342/) |
| `moon-knight` | 7.4 → 7.3 | 86 → 86 | [IMDb](https://www.imdb.com/title/tt10234724/) |
| `she-hulk` | 5.6 → 5.2 | 78 → 77 | [IMDb](https://www.imdb.com/title/tt10857160/) |
| `wakanda-forever` | 6.7 → 6.6 | 84 → 84 | [IMDb](https://www.imdb.com/title/tt9114286/) |
| `quantumania` | 6.1 → 6 | 46 → 46 | [IMDb](https://www.imdb.com/title/tt10954600/) |
| `secret-invasion` | 5.7 → 5.8 | 53 → 53 | [IMDb](https://www.imdb.com/title/tt13157618/) |
| `loki-s2` | 8.5 → 8.2 | 82 → 82 | [IMDb](https://www.imdb.com/title/tt9140554/) |
| `marvels` | 5.6 → 5.4 | 62 → 63 | [IMDb](https://www.imdb.com/title/tt10676048/) |
| `what-if-s2` | — → 7.3 | 88 → 88 | [IMDb](https://www.imdb.com/title/tt10168312/) |
| `echo` | 6.5 → 5.9 | 72 → 71 | [IMDb](https://www.imdb.com/title/tt13966962/) |
| `deadpool-3` | 7.6 → 7.5 | 78 → 77 | [IMDb](https://www.imdb.com/title/tt6263850/) |
| `agatha` | 7 → 7.2 | 84 → 84 | [IMDb](https://www.imdb.com/title/tt15571732/) |
| `what-if-s3` | — → 7.3 | 80 → 80 | [IMDb](https://www.imdb.com/title/tt10168312/) |
| `friendly-spidey` | — → 7.5 | 97 → 97 | [IMDb](https://www.imdb.com/title/tt16027074/) |
| `daredevil-born-again` | 8 → 8.1 | 87 → 87 | [IMDb](https://www.imdb.com/title/tt18923754/) |
| `ironheart` | 4.5 → 4.5 | 71 → 76 | [IMDb](https://www.imdb.com/title/tt13623126/) |
| `eyes-of-wakanda` | — → 6.2 | 92 → 92 | [IMDb](https://www.imdb.com/title/tt13968252/) |
| `marvel-zombies` | — → 7 | 62 → 66 | [IMDb](https://www.imdb.com/title/tt16027014/) |
| `wonder-man` | — → 7.4 | 91 → 91 | [IMDb](https://www.imdb.com/title/tt21066182/) |
| `daredevil-born-again-s2` | — → 8.1 | 95 → 87 | [IMDb](https://www.imdb.com/title/tt18923754/) |
| `brand-new-day` | — → 8 | — → 90 | [IMDb](https://www.imdb.com/title/tt22084616/) |
| `visionquest` | — → 8 | — → 90 | [IMDb](https://www.imdb.com/title/tt23112594/) |

## Weekly review

Configured in Codex as **Review MCU catalog updates**, Mondays at **9am Eastern**,
starting October 26, 2026. It continues this chat and prepares a sourced patch/diff
for review when meaningful changes are found. It does not apply files, commit,
push, merge or publish. The user corrected their initial report-only selection
to prepared updates for review. Nothing is deployed automatically by this job.

This is a Codex scheduled research/review task, not a Vercel cron endpoint, GitHub
Action or live browser-side fetch. It needs access to this checkout and current
sources at run time; inaccessible sources/conflicts are reported, not guessed.
For a future fully programmatic importer, IMDb supplies
[daily non-commercial datasets](https://data.imdb.com/non-commercial-datasets/);
Rotten Tomatoes directs API/feed requests through its
[licensing process](https://www.rottentomatoes.com/help_desk/licensing).
No API credentials or new runtime dependencies are added by this audit.

## Verification

- Actual `data.js` evaluated with Node's built-in VM: 64 unchanged permanent ids,
  83 defined characters, valid cast references, score ranges, valid date shapes,
  60 released entries with both scores and four upcoming entries with neither.
- Actual `isReleased()` helper: checked Oct 12/13 and Oct 24, Dec 17/18,
  Jan 12/13, and March 31; month-only March remains uncounted even in April.
  These are source-level date-input probes, not a changed browser/system clock.
- Actual sorting helper: all six sorts in both directions retain all 64 entries;
  rating order/unknown placement and Fantastic Four chronology passed.
- Browser: desktop VisionQuest scores/cast and IMDb/RT sort controls; emulated
  390×844 mobile Grid/List/detail sheet scores and Tommy's initials fallback.
  Guest mark survived reload; Account showed 1 of 60; removed the test mark.
  Browser console error log was empty. Temporary viewport override was reset.
- No fresh Google/cross-device or physical-phone tests were performed for this
  catalog-only change. Those existing V3 checks are in V3-VERIFICATION.md.
- Local doc links and `git diff --check` checked before commit. No packages,
  bundler, runtime dependency or schema change. Source mapping is not loaded by
  the browser and adds no catalog network request.

The catalog maintenance is included in the V3 maintenance release approved for
main on 2026-10-24. The research dates and limitations above are historical;
this release does not represent a fresh ratings audit.

## In-story timeframes — 2026-10-24

Added `story` (and `storyNote` for alternate realities) to the 60 released
titles in `data.js`, and renumbered `chronOrder` (1–64) so the Chronological
sort follows these timeframes, as the user approved.

- Primary source: Marvel Studios' 2023 book *The Marvel Cinematic Universe: An
  Official Timeline*, as summarized with citations in Wikipedia's
  [Marvel Cinematic Universe timeline](https://en.wikipedia.org/wiki/Marvel_Cinematic_Universe_timeline)
  article. Later titles the book does not cover use that article's in-film and
  creator-statement evidence. Checked 2026-10-24.
- Where sources disagree, the book wins: Iron Man is 2008 (some fan and earlier
  timelines say 2010); Iron Man 2, The Incredible Hulk and Thor are 2010; Iron Man
  3 is December 2013–early 2014; Spider-Man: Homecoming is 2016 despite its
  "eight years later" card; Wakanda Forever is 2025.
- Ranges cover stories that span years (The First Avenger 1943–1945, Endgame
  2018–2023, Daredevil: Born Again 2025–2027). `c.` marks approximate years the
  sources only infer (Secret Invasion, VisionQuest, Your Friendly Neighborhood
  Spider-Man).
- Loki seasons read "Outside time" and What If…? seasons "Multiverse"; the
  sources give them no place in the Sacred Timeline. Alternate-reality titles
  (The Fantastic Four: First Steps, Marvel Zombies, Your Friendly Neighborhood
  Spider-Man, Deadpool & Wolverine) keep a year plus a note naming the reality.
- Unreleased titles (Avengers: Doomsday, Avengers: Secret Wars, Daredevil: Born
  Again Season 3, Your Friendly Neighborhood Spider-Man Season 2) have no value
  yet; add one after release from on-screen evidence.
- Chronological order: the previous `chronOrder` disagreed with these years in
  about 17 places (e.g. Guardians of the Galaxy Vol. 2, set in 2014, sorted after
  Civil War; Ant-Man and the Wasp, set in 2018, before Black Widow; Echo,
  Ironheart and Daredevil: Born Again Season 2 after later-set titles). It now
  moves forward by timeframe. Within a year it follows the book's seasons (e.g.
  Thor: The Dark World, fall 2013, before Iron Man 3, Christmas 2013; Shang-Chi
  before The Falcon and the Winter Soldier). Dated alternate realities sit at
  their year (Marvel Zombies after WandaVision, Deadpool & Wolverine at the end of
  2024); She-Hulk, which runs from fall 2024 into 2025, closes 2024; undated
  Loki and What If…? seasons keep their previous neighbours (What If…? seasons 2
  and 3 together); unreleased titles sit at the end. The mobile Chrono list groups by timeframe.

## Brazilian Portuguese titles — 2026-10-25

`locales/pt-BR.js` maps all 64 title ids to their official Brazilian release
titles (cinema or Disney+ Brasil). Checked 2026-10-25.

- Films through The Marvels: consistent across Brazilian watch-order guides
  ([Canaltech](https://canaltech.com.br/cinema/marvel-qual-a-ordem-certa-dos-filmes-para-assistir-no-disney/),
  [AdoroCinema](https://www.adorocinema.com/noticias/filmes/noticia-158775/)),
  e.g. Os Vingadores, Capitão América 2: O Soldado Invernal, Vingadores: Ultimato.
- Later films and series: [Universo Marvel 616](https://www.marvel616.com/),
  [Omelete](https://www.omelete.com.br/), [Rolling Stone Brasil](https://rollingstone.com.br/)
  and [JustWatch Brasil](https://www.justwatch.com/br) (which mirrors the
  Disney+ catalog): Capitão América: Admirável Mundo Novo, Quarteto Fantástico:
  Primeiros Passos, Homem-Aranha: Um Novo Dia, Vingadores: Doomsday, Vingadores:
  Guerras Secretas, Coração de Ferro, Olhos de Wakanda, Demolidor: Renascido.
- Judgment calls: Agatha All Along used the title "Foi Sempre a Agatha" until
  2026-12-26; it is "Agatha Desde Sempre", with the old one a search alias.
  Wonder Man is "Magnum" in Brazil. Your Friendly Neighborhood Spider-Man is
  "Seu Amigão da Vizinhança: Homem-Aranha" ("Seu Amigável Vizinho Homem-Aranha"
  kept as an alias). Untranslated originals stay as released (WandaVision,
  Loki, What If…?, Ms. Marvel, Echo, Thunderbolts*, Marvel Zombies, VisionQuest).
  Seasons read "– Temporada N".
- Character names change only where Brazil uses a different name (Visão,
  Nebulosa, Valquíria, Aquele Que Permanece, Kang, o Conquistador, Capitã
  Carter, Surfista Prateada); personal names stay as in `data.js`.


## Weekly maintenance — 2026-10-26

- VisionQuest: add Paladin / Todd Stashwick, explicitly identified in
  [Disney's launch article](https://thewaltdisneycompany.com/news/marvel-television-visionquest-disney-plus/),
  retrieved October 26. Adds the permanent character id `paladin`; all 64 title
  ids and existing character ids remain unchanged. Uses the existing initials
  portrait and untranslated-name fallback in both languages; no verified
  Brazilian localized name was found.
- Spider-Man: Brand New Day: IMDb 8.0 → 7.9, from the newer search-indexed
  [IMDb ratings page](https://www.imdb.com/de/title/tt22084616/ratings/)
  (363,885 votes), rechecked October 26. The older main-title index still shows
  8.0 / 305K votes. Direct retrieval returned 403; this is an indexed primary
  snapshot, not live verification or a personal/episode rating.
- RT scores, release dates/windows and upcoming unrated entries are unchanged.
  Source-map per-entry checked dates distinguish these updates from the
  historical catalog-wide audit; its global checkedAt stays October 24.

Verification for this local update: Node VM checks confirm 64 stable title ids,
84 characters, valid cast references, IMDb 7.9 for Brand New Day, unchanged RT
and release values, and upcoming entries still unrated. Desktop and 390px
mobile cast displays show Paladin / Todd Stashwick. Mobile Brand New Day shows
7.9 / 90 in English and Portuguese; Portuguese character search returns
VisionQuest for Paladin. Cached entry HTML initially omitted language scripts;
a fresh query parameter loaded the current entry page and resolved rendering
without a code change. No fresh physical-phone, auth, cloud-write or production
checks. Changes remain local pending commit/push approval.

## Per-title performer credits — 2026-10-28

Characters carried a single `actor`, used wherever a performer was shown. That
leaked the current performer into every title: Iron Man credited Don Cheadle as
Rhodes, and The Incredible Hulk credited Mark Ruffalo as Banner and Harrison
Ford as Ross.

Titles may now carry `credits`, a map of character id to the performer actually
credited in that production. The character keeps one identity — one colour, one
portrait, one connection thread — and `CHARACTERS[id].actor` is only the
default, used when a title says nothing.

### Corrections applied

| Title | Character | Was (default) | Now |
|---|---|---|---|
| Iron Man | James Rhodes | Don Cheadle | **Terrence Howard** |
| The Incredible Hulk | Bruce Banner | Mark Ruffalo | **Edward Norton** |
| The Incredible Hulk | Thaddeus Ross | Harrison Ford | **William Hurt** |
| Captain America: Civil War | Thaddeus Ross | Harrison Ford | **William Hurt** |
| Avengers: Infinity War | Thaddeus Ross | Harrison Ford | **William Hurt** |
| Avengers: Endgame | Thaddeus Ross | Harrison Ford | **William Hurt** |
| Black Widow | Thaddeus Ross | Harrison Ford | **William Hurt** |

Captain America: Brave New World keeps Harrison Ford, which is the default and
correct. Resulting search counts: Terrence Howard 1, Don Cheadle 10 (was 11),
Edward Norton 1, Mark Ruffalo 11 (was 12), William Hurt 5, Harrison Ford 3
(was 8).

### The two animated credits, since sourced

Both were left on the default at first and have since been corrected, with
sources supplied by the maintainer:

| Title | Character | Now | Source |
|---|---|---|---|
| What If…? | Thaddeus Ross | **Mike McGill** | MCU Fandom, Entertainment Weekly voice-cast guide, Behind The Voice Actors — McGill replaced William Hurt; Ross appears in episodes 3 and 6 |
| Your Friendly Neighborhood Spider-Man | Thaddeus Ross | **Travis Willingham** | IMDb, ScreenRant character guide |

Both suspicions were right: the default Harrison Ford was wrong in each case.
Thaddeus Ross now has four distinct performers across his eight titles —
William Hurt 5, and one each for Harrison Ford, Mike McGill and Travis
Willingham. Harrison Ford is credited in Brave New World alone.

Worth noting for the recast sweep: a voice recast in an animated title counts
exactly like a live-action one here, and animated series are where most of the
remaining uncorrected cases are likely to be.

No other recasts were audited then (the sweep came on 2026-12-26, below). The catalogue holds several characters who have
been recast or voiced by more than one performer elsewhere in the MCU; only the
cases named in the ticket, plus the rest of William Hurt's run, were corrected.
A full sweep is a separate piece of work.

### Portraits — since fixed

This section first recorded a limit: `MEDIA.actors` is keyed by character, so a
recast row showed the **default** performer's photo beside the corrected name.
That is now resolved.

`MEDIA.performers` maps a performer name to a TMDB profile path, alongside the
character-keyed `MEDIA.actors`. A row uses the character's portrait when the
credited performer is the default, the performer map when it is not, and no
photo at all otherwise — never a different performer's face.

Four profile paths were looked up on TMDB and each verified against that
person's own credits before use (Iron Man for Howard, The Incredible Hulk for
Norton, Civil War for Hurt, Your Friendly Neighborhood Spider-Man for
Willingham), then checked to return HTTP 200:

| Performer | TMDB person | Profile path |
|---|---|---|
| Terrence Howard | 18288 | `/wXWt2NSY23v7DHe2yZQ1C8TikBp.jpg` |
| Edward Norton | 819 | `/8nytsqL59SFJTVYVrN72k6qkGgJ.jpg` |
| William Hurt | 227 | `/j3mjmuHLBW4XQSw53C8Sh0Lh3ZQ.jpg` |
| Travis Willingham | 1221888 | `/clvP30k6cUMf4hukRQqZD3k9z4S.jpg` |

**Mike McGill is deliberately absent.** The only TMDB person of that name has
no profile photo and no *What If…?* credit, so it is a different Mike McGill.
What If…? therefore shows initials for Ross rather than a face — correct, and
better than borrowing one. If a profile is found later, adding the name to
`MEDIA.performers` is the whole change.

## Credit-scene cast audit — 2026-10-28

**Rule, set by the user:** a character counts for a title only if they appear in
the **main feature**. A character whose sole appearance in that title is a mid-
or post-credit scene comes out of its `cast`, which also removes the connection
line it drew. There is no new field: membership in `cast` is the whole
mechanism, so nothing in the app had to learn a new concept.

Primary source for the scene inventory:
[Mid-credits and post-credits scenes in the MCU](https://en.wikipedia.org/wiki/Mid-credits_and_post-credits_scenes_in_the_Marvel_Cinematic_Universe),
with per-case corroboration recorded in
[CATALOG-SOURCES.json](CATALOG-SOURCES.json) under `creditSceneAudit`.

### Removed — 19 cast entries across 13 titles

| Title | Removed | Scene |
|---|---|---|
| Iron Man | Nick Fury | post-credits |
| Thor | Nick Fury | post-credits |
| Iron Man 3 | Bruce Banner | post-credits |
| Captain America: The Winter Soldier | Wanda Maximoff | mid-credits |
| Ant-Man | Steve Rogers, Bucky Barnes | post-credits |
| Doctor Strange | Thor | mid-credits |
| Black Panther | Bucky Barnes | post-credits |
| Avengers: Infinity War | Nick Fury, Carol Danvers | post-credits |
| Captain Marvel | Steve Rogers, Natasha Romanoff, Bruce Banner, James Rhodes | mid-credits |
| Shang-Chi | Bruce Banner, Carol Danvers | mid-credits |
| Ms. Marvel | Carol Danvers | post-credits |
| Spider-Man: Homecoming | Steve Rogers | PSA videos + post-credits |
| Deadpool & Wolverine | Scott Lang | **absent entirely** |

Two of those are not really credit-scene cases:

- **Carol Danvers in Infinity War** never appears on screen at all. Only her
  insignia shows on Fury's pager. She is removed as absent.
- **Scott Lang in Deadpool & Wolverine** likewise does not appear. The film
  shows a giant Ant-Man *corpse* used as Cassandra Nova's lair, and Paul Rudd
  is not in the picture.

Resulting count drops: Nick Fury 14 → 11, Carol Danvers 7 → 4, Bruce Banner
12 → 9, Steve Rogers 12 → 9, Bucky Barnes 12 → 10, Natasha 10 → 9, Rhodes
11 → 10, Thor 12 → 11, Wanda 9 → 8, Scott 10 → 9. No character was left with
zero titles.

### Checked and deliberately kept

The ticket named Steve Rogers, Sam Wilson and Bucky Barnes as Ant-Man
connections that should go. **Sam Wilson stays:** Falcon fights Scott Lang at
the New Avengers facility in the main feature, which is where Scott takes the
signal decoy. Only Rogers and Barnes are credits-only there.

| Title | Kept | Why |
|---|---|---|
| The Incredible Hulk | Tony Stark | The bar scene with Ross plays **before** the credits. It is the last scene of the main feature, not a post-credits scene, though it is almost always described as one. |
| Ant-Man | Sam Wilson | Falcon fights Ant-Man in the main feature. |
| Deadpool & Wolverine | Happy Hogan | Happy interviews Wade for the Avengers early in the main feature. |
| Shang-Chi | Wong | Wong fights Abomination in the cage-fight sequence. |
| Captain America: The Winter Soldier | Bucky Barnes | He is the title character; the Smithsonian scene is an extra credits scene. |

### Two judgement calls, decided by the user on 2026-10-28

Both were raised rather than settled quietly. The user decided each, and the
two answers together sharpen the rule: **what counts is a physical, in-story
appearance by the performer — not whether the character is referred to, and
not whether the person on screen turns out to be someone else.**

- **Nick Fury in Spider-Man: Far From Home — kept.** The Fury on screen
  through the main feature is Talos impersonating him, which the post-credits
  scene reveals. He is kept because Samuel L. Jackson does appear in the film:
  the later reveal changes who the character was, not whether the performance
  is in the main feature.
- **Steve Rogers in Spider-Man: Homecoming — removed.** He appears only
  through a series of low-budget in-universe educational videos and a
  post-credits gag, never as a physical live-action presence in the story.
  Being shown on a screen inside the film is not being in it.

That removal is the audit's **19th**, and takes Rogers from 10 titles to 9. It
is in a separate commit from the first eighteen.

### Not audited

The unreleased titles (Avengers: Doomsday, Secret Wars, Spider-Man: Brand New
Day, VisionQuest, Your Friendly Neighborhood Spider-Man S2, Daredevil: Born
Again S2 and S3, Wonder Man) have provisional casts and no scene inventory to
check against. Marvel Zombies was not checked scene by scene.

## Sparse-series character pass — 2026-10-28

The review counted 11 series with two or fewer featured characters. Five
characters were added, each verified per production and each chosen because
it joins titles that were already in the catalog. Sources and the per-title
reasoning are in [CATALOG-SOURCES.json](CATALOG-SOURCES.json) under
`sparseSeriesAudit`.

| Character | Performer | Titles |
|---|---|---|
| Maria Hill | Cobie Smulders | The Avengers, The Winter Soldier, Age of Ultron, Endgame, Far From Home, Secret Invasion |
| Talos | Ben Mendelsohn | Captain Marvel, Secret Invasion |
| Monica Rambeau | Teyonah Parris | Captain Marvel, WandaVision, The Marvels |
| Mobius M. Mobius | Owen Wilson | Loki, Loki: Season 2 |
| Sylvie | Sophia Di Martino | Loki, Loki: Season 2 |

Sparse titles: **13 → 9**. Captain Marvel and Secret Invasion are no longer
sparse, and Secret Invasion gains threads to five earlier titles through Hill
and to Captain Marvel through Talos.

### The credit-scene rule decided three of these

The rule set earlier the same day — a character counts for a title only if the
performer appears in the **main feature** — is what kept this pass honest:

- **Maria Hill is not added to Infinity War.** Her only appearance there is the
  post-credits scene, the same one Nick Fury was removed from.
- **Talos is not added to Far From Home.** Ben Mendelsohn appears only in the
  post-credits reveal; through the main feature he is disguised as Fury, so the
  performer on screen is Samuel L. Jackson.
- **Maria Hill *is* added to Far From Home**, which looks like the opposite call
  but follows the same rule. The Hill on screen is Soren in disguise, yet Cobie
  Smulders plays her throughout the main feature — the same reading that keeps
  Fury in that title.

### Two corrections worth recording

- **Maria Hill is not in Captain America: Civil War.** A Deadline piece lists
  her there; Wikipedia and CinemaBlend both have her absent, and that same
  Deadline list also mislabels Winter Soldier. The claim does not survive.
- **Mobius is not added to Deadpool & Wolverine.** A pre-release cast guide
  predicted it, but the post-release cameo round-ups name only Happy Hogan and
  Thor. A prediction is not a credit.

### Monica Rambeau is a recast

Akira Akbar plays the 1990s Monica in Captain Marvel and Teyonah Parris plays
her everywhere else, so Captain Marvel carries `credits: { monica: 'Akira
Akbar' }` and the batch 5 credit machinery handles the rest. She is not her
mother Maria Rambeau (Lashana Lynch), who is not in the catalog.

### Sylvie threads onto Loki

She is a Loki variant, so she carries `prime: 'loki'` — the same treatment He
Who Remains and Victor Timely get for Kang, keeping the arc continuous.

### Left sparse on purpose

**Eyes of Wakanda stays at zero.** It is an anthology set centuries before the
modern MCU; its characters are genuine one-offs, not a missing appearance, and
the ticket asks for that distinction rather than for the map to be filled in.
Doctor Strange and Ms. Marvel are sparse because the credit-scene audit removed
Thor and Carol respectively — that is the audit working, not a gap. The
unreleased titles keep provisional casts; nothing was added to a title that has
not aired.

## Budget audit — 2026-10-30

Budgets are in millions of US dollars (`BUDGETS` in `data.js`), shown as
"$180M" in the details and the desktop List, and used by the budget filter
(under $50M, $50–200M, $200–300M, $300M and over). None of them is an audited
figure: studios rarely publish production costs, so every value is a reported
estimate.

**Filled, from trade reporting (production totals, before marketing):**

- Thunderbolts*: **$180M**. [Variety](https://variety.com/2025/film/box-office/thunderbolts-opening-weekend-projections-marvel-1236381299)
  ($180M to produce, about $100M to market), [The Hollywood Reporter](https://www.hollywoodreporter.com/movies/movie-news/thunderbolts-box-office-promising-previews-1236204629)
  and [The Numbers](https://www.the-numbers.com/movie/Thunderbolts-%282025%29) agree.
- The Fantastic Four: First Steps: **$200M**. [The Numbers](https://www.the-numbers.com/movie/Fantastic-Four-The-First-Steps-%282025%29)
  lists $200M, citing Variety. Some outlets estimate $210–250M; the reported
  figure is used.

**Left unknown (no title-specific, reliable figure found):**

- Daredevil: Born Again (season 1): about $200M for the season is repeated
  from Screen Rant ([Popverse summary](https://www.thepopverse.com/tv-daredevil-born-again-mcu-marvel-studios-television-netflix-jessica-jones-luke-cage-iron-fist-defenders-punisher)),
  unconfirmed by Marvel, and the season was partly reshot, so what it covers
  is unclear.
- Ironheart: the $100–150M sometimes quoted is a general estimate for Marvel's
  Disney+ shows, not this one; reviews suggested it cost less than its peers.
- Wonder Man: no figure published; reported as one of Marvel's cheapest
  series.
- Not searched in depth, and very unlikely to be public: What If…? seasons 2
  and 3, Your Friendly Neighborhood Spider-Man, Eyes of Wakanda, Marvel
  Zombies, Daredevil: Born Again season 2, VisionQuest. Unreleased titles
  (Doomsday, Secret Wars, Spider-Man season 2, Daredevil season 3) stay empty.

**Series budgets (decided by the user, 2026-10-30: clear them unless a
figure for that series itself exists).** The values the catalogue used for
most series (25 for WandaVision, The Falcon and the Winter Soldier, What If…?,
Hawkeye, Ms. Marvel, Moon Knight, She-Hulk, Secret Invasion and Loki season 2;
20 for Loki season 1; 40 for Agatha All Along) were not series-specific: the 25
traces to a 2019 report that Marvel's Disney+ shows would cost ["as much as $25
million per episode"](https://comicbookmovie.com/marvel-studios/marvel-studios-disney-tv-shows-reportedly-have-budgets-of-up-to-25-millionper-episode-a170840),
a per-episode ceiling shown beside film totals. They were removed, so those
series read "Not published" and fall outside the budget filter's bands.

Kept or replaced with a reported total for that series:

- Secret Invasion (removed 2026-12-26, see below): **$211.6M** final cost (six episodes), reported by Forbes
  from Disney's public UK filings ([summary](https://comicbookmovie.com/tv/marvel/secret-invasion/marvel-studios-secret-invasion-reportedly-has-a-jaw-dropping-budget-a204393)).
- Echo: **$40M** for five episodes, reported by Forbes ([summary](https://comicbookmovie.com/tv/marvel/echo/echos-budget-sets-a-surprising-marvel-studios-record-cinematographer-shares-potential-season-2-update-a209137)).

Not used: Loki season 2's reported $141.3M covers only pre-production and UK
filming, not the whole cost; She-Hulk has conflicting second-hand figures
($212M and $225M) with no primary report found; Agatha All Along is confirmed
by Marvel as its least expensive series, without a figure.

## Announced casts of unreleased titles — 2026-11-02

Every character listed for a title not yet out was checked against an official
or reliable announcement (Notion V4 Tasks, "Verify announced casts of
unreleased titles"). Sources are in `CATALOG-SOURCES.json` (`castSources`,
`castEvidence`). Changes approved by Andre on 2026-11-02.

- **Avengers: Doomsday** (December 18, 2026): 17 of the 18 confirmed. Marvel's
  March 2025 cast reveal ([NME's list](https://www.nme.com/news/film/all-the-actors-confirmed-for-avengers-doomsday-3855950)),
  Downey as Doom (SDCC 2024), Evans as Steve Rogers (the December 2025
  teaser) and Atwell as Peggy Carter, not Captain Carter (SDCC July 2026,
  [GeekTyrant](https://geektyrant.com/news/avengers-doomsday-officially-confirms-hayley-atwell-is-returning-as-peggy-carter)).
  **Removed: Peter Parker**: Tom Holland is in no official cast list or
  trailer. The confirmed characters the catalog lacked were added the same
  day (next section).
- **Avengers: Secret Wars** (December 17, 2027): Marvel's page lists only
  Downey (Doom); Evans has said he is in it, and [Screen Rant](https://screenrant.com/avengers-secret-wars-cast-noah-jupe/)
  (Sep 1, 2026) reports Wright and Liu. **Removed: Sam, Vision, Peter and
  Alexei** (leaks and fan lists only). **Added: Doom, Steve and Shuri.** Kept:
  Shang-Chi. Peggy is reported only through a relay of THR and stays out.
- **Daredevil: Born Again season 3** (March 2027): Matt and Fisk confirmed by
  the renewal ([Variety](https://au.variety.com/2025/tv/global/daredevil-born-again-renewed-season-3-27865/)).
  No change.
- **Your Friendly Neighborhood Spider-Man season 2** (January 13, 2027): Hudson
  Thames returns as Peter ([GamesRadar](https://www.gamesradar.com/entertainment/marvel-tv-shows/your-friendly-neighborhood-spider-man-season-2-release-date-trailer-cast-news/)).
  No change.
- **VisionQuest** came out on October 13, 2026; its cast was sourced on
  2026-10-26.
- **Variant mappings** (Captain Carter → Peggy; He Who Remains and Victor
  Timely → Kang; Sylvie → Loki; White Vision → Vision; Peter Parker (Raimi)
  and (Webb) → Peter): each is that character's variant on screen. No change.

## Avengers: Doomsday newcomers — 2026-11-02

Thirteen characters confirmed for Avengers: Doomsday ([NME's list](https://www.nme.com/news/film/all-the-actors-confirmed-for-avengers-doomsday-3855950))
were missing from the catalog, so they drew no threads (Notion V4 Tasks, "Add
the confirmed Doomsday newcomers to the catalog"). Each was added with every
other catalog title they appear in, under the credit-scene rule (a mid- or
post-credits scene alone does not count). Names follow the catalog's habit of
civilian names. Portraits are TMDB profile images. Per-title reasoning and
sources: `doomsdayNewcomers` in [CATALOG-SOURCES.json](CATALOG-SOURCES.json).
Characters: 89 → 102.

| Character | Performer | Titles besides Doomsday |
|---|---|---|
| John Walker (U.S. Agent) | Wyatt Russell | The Falcon and the Winter Soldier, Thunderbolts*, What If…? season 3, Marvel Zombies |
| Joaquín Torres | Danny Ramirez | The Falcon and the Winter Soldier, Brave New World |
| Namor | Tenoch Huerta Mejía | Wakanda Forever, Marvel Zombies |
| Ava Starr (Ghost) | Hannah John-Kamen | Ant-Man and the Wasp, Thunderbolts*, Marvel Zombies |
| Cassie Lang | Kathryn Newton | Ant-Man, Ant-Man and the Wasp, Endgame, Quantumania |
| Bob Reynolds (Sentry) | Lewis Pullman | Thunderbolts* |
| Charles Xavier | Patrick Stewart | Multiverse of Madness |
| Remy LeBeau (Gambit) | Channing Tatum | Deadpool & Wolverine |
| Hank McCoy (Beast) | Kelsey Grammer | none |
| Erik Lehnsherr (Magneto) | Ian McKellen | none |
| Kurt Wagner (Nightcrawler) | Alan Cumming | none |
| Raven Darkhölme (Mystique) | Rebecca Romijn | none |
| Scott Summers (Cyclops) | James Marsden | none |

- **Cassie Lang is one character with three performers:** Abby Ryder Fortson
  in Ant-Man and Ant-Man and the Wasp, Emma Fuhrmann in Endgame, Kathryn
  Newton from Quantumania on. The titles carry `credits`, as Monica Rambeau's
  recast does.
- **Beast stays at Doomsday only.** Kelsey Grammer's other MCU appearance is
  The Marvels' post-credits scene.
- **Xavier is one identity.** Patrick Stewart's Xavier in Multiverse of Madness
  is Earth-838's; same performer and name, so no variant entry.
- **Animated appearances follow the catalog's existing practice** of listing a
  character under its main identity: John Walker in What If…? season 3's
  "1872" episode (voiced by Russell) and in Marvel Zombies. Namor and Ghost are
  non-speaking zombies in Marvel Zombies, which already lists non-speaking
  Groot and Hope.
- What If…? season 2 has none of them.

## Cast additions — 2026-11-28

Andre, 2026-11-28 ("Why Thanos, The Watcher, etc. aren't in the data? Let's
add them all"), after drafting each title's main characters for the canvas
labels (Notion "Connections: fewer labels") showed titles whose lead or
narrator had no character. The cast lists hold each title's recurring and
central characters; these were never added, there was no rule against them.
The existing convention stays: a post-credits cameo does not count (Nick Fury
is not in Iron Man's cast), so Thanos's teases in The Avengers and Age of
Ultron are not added.

Six permanent character ids, appended to the end of each cast so the order of
the existing characters (and the labels that read it) is unchanged:

| Id | Character | Performer | Titles | Source |
|---|---|---|---|---|
| `thanos` | Thanos | Josh Brolin | Guardians of the Galaxy, Avengers: Infinity War, Avengers: Endgame, What If…? | [TMDB 16851](https://www.themoviedb.org/person/16851-josh-brolin); What If…? season 1, episodes 2 and 9 ([GameRevolution](https://www.gamerevolution.com/news/690307-what-if-episode-2-thanos-josh-brolin-voice-actor)) |
| `watcher` | The Watcher (pt-BR "O Vigia", as the app's own What If…? descriptions) | Jeffrey Wright | What If…? seasons 1–3 | [TMDB 2954](https://www.themoviedb.org/person/2954-jeffrey-wright) |
| `kate` | Kate Bishop | Hailee Steinfeld | Hawkeye, Marvel Zombies | [TMDB 130640](https://www.themoviedb.org/person/130640-hailee-steinfeld); Marvel Zombies voice cast ([SuperHeroHype](https://www.superherohype.com/guides/628724-marvel-zombies-cast-recast-characters-actors)) |
| `jennifer` | Jennifer Walters | Tatiana Maslany | She-Hulk: Attorney at Law | [TMDB 61134](https://www.themoviedb.org/person/61134-tatiana-maslany) |
| `noni` | Noni | Winnie Harlow | Eyes of Wakanda | [Disney+](https://www.disneyplus.com/explore/articles/eyes-of-wakanda-plot-cast); [TMDB 2476360](https://www.themoviedb.org/person/2476360-winnie-harlow) |
| `lion` | The Lion | Cress Williams | Eyes of Wakanda | [Disney+](https://www.disneyplus.com/explore/articles/eyes-of-wakanda-plot-cast); [TMDB 157847](https://www.themoviedb.org/person/157847-cress-williams) |

Eyes of Wakanda had no cast at all; its two leads are new to the MCU, so it
still connects to no other title. Iron Fist also appears in it but his voice
credit was not confirmed, so he is not added. Portraits are each person's
current TMDB profile image (`src/data/media-data.ts`), checked to load at w92
and w185 on image.tmdb.org, which the link previews require. Portuguese
addresses come from `tools/pt-slugs.mjs` (`o-vigia`, `kate-bishop`, …; the
existing slugs are unchanged). 64 stable title ids, 106 characters (100 before).

## Every official release — 2026-12-06

Notion "Catalog: every official MCU release on the site". Eleven titles added,
64 → 75, then the three Marvel Zombies specials held back (below), so the
catalog is 72 (43 films, 26 series, 3 specials); sources per title in
`CATALOG-SOURCES.json`. A new `type`, `special`, holds the Disney+ Special
Presentations, and phase 7 is the band after Secret Wars, named "After Secret
Wars" until Marvel numbers it (Marvel hasn't used "Phase 7").

- **Werewolf by Night** (special, Disney+ 2022-10-07, Phase 4). Story 2025:
  Marvel's timeline book puts it in its fall 2025 row ("late 2025") and calls
  the placement uncertain; the special gives no date, so the title carries a
  story note saying so. Story order: after Thor: Love and Thunder.
- **The Guardians of the Galaxy Holiday Special** (special, 2022-11-25,
  Phase 4). December 2025 in the book: after Werewolf by Night, before
  Ironheart and Vol. 3.
- **The Punisher: One Last Kill** (Marvel Television Special Presentation,
  2026-05-12, Phase 6 per Wikipedia). Story 2027, inferred (no Marvel source
  gives a year): the showrunner sets it before and during Daredevil: Born
  Again season 2; placed after that season and before Brand New Day, as
  Marvel's page does. Karen Page (Deborah Ann Woll) appears but isn't a
  catalog character yet.
- **Marvel Zombies: The Winter Soldier** (special, announced 2026-10-08 for
  Halloween 2027, no day): `release: '2027-10'`, the What If…? reality, no
  cast (none announced), no poster (none published; its link preview is the
  app-wide card until one exists).
- **I Am Groot** (series, 2022-08-10, Phase 4) and **I Am Groot Season 2**
  (2023-09-06, Phase 5): five shorts each, released the same day. Story 2014:
  the timeline book puts the first short with Guardians of the Galaxy and the
  rest with Vol. 2; Brad Winderbaum sets season 2 between Vol. 2 and its
  mid-credits scene. Story order: right after Vol. 2. Cast from TMDB's season
  credits: Groot and Rocket, and the Watcher in season 2 (the additional
  voices and James Gunn's wrist watch are not catalog characters). IMDb rates
  the series as a whole (6.7), shared by both seasons as Loki's are; RT 87 for
  season 1 (season 2 has no score read).
- **Marvel Zombies: The Fist of Khonshu** (2028-10) and **The Last Guardian**
  (2029-10): announced with The Winter Soldier, each for a year with no month.
  October is Andre's call (2026-12-06), as the specials are billed as yearly
  Halloween releases. After Secret Wars band, the What If…? reality, no cast,
  no poster (the app-wide card is their link preview).
- **X-Men** (2028-05-05), **Ghost Rider** (2028-07-28), **Black Panther 3**
  (2028-12-15): dated by Disney, unreleased. Casts as Marvel announced them
  (D23 and Hall H 2026); X-Men's Cyclops and Professor X are the existing
  characters credited to Kit Connor and Christopher Abbott. Ghost Rider's
  version isn't announced, so the character is "Ghost Rider". Black Panther
  3: David Jonsson as T'Challa's son (Toussaint) and Letitia Wright (AV
  Club); Winston Duke and Denzel Washington are reported only and left out.
  Their posters are TMDB's Marvel Studios logo cards, as Secret Wars' is.
- Ratings: Werewolf by Night RT 90 / IMDb 7.1, Holiday Special RT 95 / IMDb
  6.9, One Last Kill RT 73 (its IMDb rating couldn't be read). Runtimes from
  TMDB (tools/refresh-runtimes.cjs). Where to watch from TMDB's providers,
  written the way tools/refresh-watch.cjs does (it didn't run at the time;
  fixed 2026-12-23).
- Decisions (Andre, 2026-12-06, through the V6 orchestrator): the band is
  "After Secret Wars" / "Depois de Guerras Secretas" (Filters button "After" /
  "Depois"), not "Phase 7"; The Winter Soldier is month-only, "October 2027";
  I Am Groot and the two later Marvel Zombies specials are in; the Marvel
  One-Shots and the Team Thor shorts are not (a later ticket).
- **Held back, 2026-12-07** (Andre: "suppress the 3 upcoming Marvel Zombies
  without poster covers available yet. We can bring them back once more info
  is released"): The Winter Soldier, The Fist of Khonshu and The Last
  Guardian are out of the catalog, 75 → 72; Story order renumbered 1–72
  (Secret Wars 69, X-Men 70, Ghost Rider 71, Black Panther 3 72). Their
  sources moved to `heldBack` in `CATALOG-SOURCES.json`. To bring one back,
  restore it from commit `c63cfcc` and run the catalog-change skill: its row
  in `data.ts` (`release` 2027-10, 2028-10 or 2029-10, `type: 'special'`,
  `reality: 'whatif'`, phase 6 for The Winter Soldier and 7 for the others,
  no cast), its synopses in both locales and its pt-BR title ("Marvel Zombies:
  O Soldado Invernal", "O Punho de Khonshu", "O Último Guardião", our own
  translations), `CONTINUITY` 'alternate' in `guides.ts`, `pt-slugs`,
  test-monogram's `MZ` and test-reality's `whatif`. Month-only dates and the
  app-wide link preview for posterless titles stay in the code (Daredevil:
  Born Again Season 3 is month-only too).
- Cross-checks (every title added gets them): I Am Groot joins The animated
  series guide (eight series, about 25 hours) and Werewolf by Night The mystic
  arts (six stops, about 22 hours), both about texts rewritten in both
  languages; the Holiday Special joins Guardians and One Last Kill Street level;
  Black Panther prepares for Black Panther 3. One Last Kill gets no Spider-Man
  stop (that guide is Peter's own titles, and One Last Kill has no Peter); its
  about text sends readers to Street level for Frank Castle, who comes into
  Brand New Day from there. The link previews are built from
  the data, so the guide, title and character cards (Groot, Rocket, the
  Watcher, Frank Castle, …) pick the new titles up on the next build.

## Outside the MCU: works and characters — 2026-12-19

Notion "Outside the MCU, build 1: data file for the works and characters
outside the MCU" (Batch 23). Notion's "Marvel on screen: Works" (73) and
"Marvel on screen: Characters" (412, every work's main cast) now live in
`src/data/outside-data.ts`, apart from the MCU catalog. `OUTSIDE_MCU` in
`explainers-data.ts` reads them from there; nothing in `data.ts` changed.

- Content: the pass of 2026-12-18 (TMDB plus a second source per fact; US
  release dates; synopses written for Red Thread, 40–55 words, both
  languages). Earths per Notion "Marvel on screen: Earths" (34 used).
- Decisions: Nicolas Cage's Ghost Rider keeps the id `ghost-rider-2007`
  (Notion's Work id corrected to match, since `ghost-rider` is the MCU
  title). The MCU's own people keep their catalog keys as ids (matt, fisk,
  frank, peggy, deadpool, peter-raimi, peter-webb). The Caretaker keeps his
  English name in Portuguese (Andre, 2026-12-19). Ben Reilly's hero name is
  "O Aranha". Links added in Notion while building: Pyro (The Last Stand) in
  Deadpool & Wolverine, James D'Arcy's Jarvis in Endgame, Frank Castle in One
  Last Kill.
- Cross-checks: the explainers' outside grids, the Complete Guide's lists,
  skyline and lanes chart read the same 73 records in the same order, so
  their counts (72 MCU titles, 73 more in 12 lines) are unchanged; guides,
  Story order and "Where it fits" read only the catalog and don't change;
  link previews, sitemap and llms files are unchanged until the pages ticket
  (build 4). `qa/test-outside.js` checks the data holds together.

## Loki in What If…? seasons 2 and 3 — 2026-12-20

Notion "In depth: Loki's variants, who is who" (V7, Batch 4). The explainer
counts 12 films and shows with Loki; the catalog had 10, because two casts
left him out. He joins both, under his main identity, as in season 1:

- `what-if-s2`: Prince Loki, episode 8 (1602), voiced by Tom Hiddleston
  ([Wikipedia](https://en.wikipedia.org/wiki/What_If...%3F_season_2)).
- `what-if-s3`: Frost Giant Loki, episode 4, voiced by Tom Hiddleston
  ([Comic Book Club](https://comicbookclublive.com/2024/12/25/what-if-season-3-episode-4-voice-cast-whos-who/)).

What moved: Loki goes from 10 titles to 12, level with Tony Stark at the top
of the catalog. Season 2 goes from 27 connected titles to 32, season 3 from
18 to 24, and linked pairs across the catalog from 534 to 545. Titles stay
at 72 and characters are unchanged.

Cross-checks:

- Guides: no change. The Loki guide follows the 2012 Loki from the films into
  his series, and already leaves out What If…? season 1. The animated series
  guide has both seasons, and its text names no Lokis.
- Story order, Where it fits, filters, runtimes and ratings: no change, since
  no title, date or order moved.
- Leads: no change. The Watcher and Captain Carter lead both seasons.
- Link previews, the sitemap and structured data are built from the casts, so
  the two seasons' and Loki's own follow on the next build.

## Avengers: Doomsday after its release — 2026-12-23

Notion "Avengers: Doomsday is out". Sources per fact are in
`docs/CATALOG-SOURCES.json`.

- **Story year: c. 2029**, 66th in Story order, now ahead of the unreleased
  titles. Inferred: a scene in Avengers: Endgame Encore is dated January 12,
  2029 on screen, and Screen Rant puts this film's start right after it. No
  Marvel source gives a year. Wikipedia's timeline says 2028, citing an
  article from May 2025, before the film.
- **Tomatometer: 39%** from 369 reviews.
- **IMDb: 6.6** from 261,442 ratings, read on its
  [own page](https://www.imdb.com/title/tt21357150/) on 2026-12-28, after its
  first ten days.
- **Runtime: 152 minutes** (TMDB; Rotten Tomatoes and Wikipedia say 150).
- **Where to watch: nothing yet** in the US or Brazil. The snapshot was
  refreshed for every released title the same day, the first time since
  2026-10-29. `tools/refresh-watch.cjs` (was `.js`) runs again, and looks the
  specials up as movies, as TMDB lists them.
- **Older gaps, still open**: I Am Groot Season 2's Rotten Tomatoes page shows
  75% next to 3 critic reviews. Three reviews can't make 75%, so it is most
  likely the audience score, and it stays out. The Punisher: One Last Kill's
  IMDb rating was added on 2026-12-28 ("Missing scores", below).

## The fact-check — 2026-12-26

Every title, guide, Explainer and work outside the MCU was checked, in both
languages (Notion "Audit: what we found, and what happens next"). Andre
approved the picks ("Yes to all"). What changed in the catalog:

- **Recasts**: 19 credits corrected, mostly voices in What If…?, Marvel Zombies
  and Your Friendly Neighborhood Spider-Man, whose Peter is Hudson Thames.
- **Casts**: the leads and small roles that were missing, from Riri in Marvel
  Zombies to Matt Murdock in Spider-Man Season 2. Brand New Day's Jean Grey is
  in `castSpoils`: First watch shows her once the film is Seen.
- **Story order**: Iron Man 2 comes before The Incredible Hulk, as on Disney+.
- **Budgets, one basis**: press estimates only, labeled as estimates. Age of
  Ultron $365M → **$250M** and Guardians of the Galaxy $195.9M → **$170M**
  (Box Office Mojo); The Marvels $274.8M → **$220M**
  ([Variety](https://variety.com/2023/film/box-office/box-office-the-marvels-opening-day-second-lowest-1235787894/)).
  Secret Invasion's only figure came from filings, so it reads "Not published".
- **Eras**: The Multiverse is "2024 on", and After Secret Wars has no year,
  until Marvel gives one.
- **Another cut**: Brand New Day's extended cut, with a streaming line that
  shows only in the US and only from December 29, 2026 (`streamsIn`).
- **Outside the MCU**: Marvel Super Hero Adventures: Frost Fight! added (74
  works, 424 characters), a new link kind, `variant` ("Another version of"),
  and the links to the MCU that were missing or wrong.
- **Not proven, so not claimed**: that 1610, 65 and 928 can be read on screen.
  The clips we have don't show the frames.

## The titles check — 2026-12-27

Every official title was checked three ways, separately: Marvel's and Disney's
own pages, independent lists built from nothing, and the site's own data. The
full table and its sources are on Notion's titles-check ticket; the sources per
title are in `docs/CATALOG-SOURCES.json`.

*(Counts as of 2026-12-27; the next section adds nine titles.)*

- **In the MCU: 72 → 90 titles.** Netflix's six series, one title per season
  (13), and the five Marvel One-Shots (5, a new kind, `short`). All 18 are on
  Marvel's "Complete MCU Timeline" (page of October 22, 2026). The other 72
  stay.
- **Outside the MCU: 74 → 80 works, still 12 studio lines.** Netflix's six left
  for the catalog, with their line, and Early Marvel TV joined: 12 live-action
  series and TV films, from The Amazing Spider-Man (1977) to Mutant X (2001).
- **Story years** for the Netflix seasons and the One-Shots follow the site's
  own Story order. Marvel's list is an order, not dates, so each year is our
  reading of the season's own dates and its place in that order. Most have no
  second source: treat them as estimates. The "Assembled" era now runs to 2016,
  because Iron Fist and The Defenders come just before Civil War.
- **Phases**: the seasons released before Captain America: Civil War are in
  Phase 2 (Daredevil 1 and 2, Jessica Jones 1), the other ten in Phase 3. Marvel
  gives them no phase; ours goes by release.
- **No Rotten Tomatoes score for the One-Shots**: it doesn't score them.
- **People**: 36 characters joined the catalog with them (117 → 153). Claire
  Temple, Vanessa, Poindexter, Cottonmouth and Alexandra came last, from TMDB's
  cast of each season.
- **Not in, because the evidence is mixed**: the Marvel Zombies specials and
  Zodiac.
- **Guides**: Street level takes Daredevil's three seasons, The
  Punisher's two and The Defenders as stops (11 stops). The Iron Man,
  Captain America and Hulk guides name one One-Shot each; their stops didn't
  change.

## Agents of S.H.I.E.L.D. and Agent Carter — 2026-12-28

Andre's decision: both count in the MCU, with a small note that Marvel doesn't
list them. Marvel's timeline page was read again the same day: none of Marvel
Television's six ABC, Hulu and Freeform series is on it.

- **In the MCU: 90 → 99 titles** (43 films, 48 series, 3 specials, 5 shorts), 89
  of them on the Sacred Timeline. Seven seasons and two seasons, one title each.
- **Outside the MCU: 80 → 78 works, still 12 studio lines**, 437 characters.
  Marvel Television keeps Inhumans, Runaways, Cloak & Dagger and Helstrom.
- **People**: 21 joined the catalog (153 → 174). Twelve had a page outside the
  MCU and keep its address. Howard Stark is one person played by two actors
  (Dominic Cooper, John Slattery) and is now also in the nine films, shorts and
  What If…? seasons that credit either of them; James D'Arcy's Jarvis is also in
  Endgame and What If…? Season 3.
- **Sources**: release dates, episodes, running times, posters and casts from
  TMDB; IMDb from its ratings file (one score per show); Rotten Tomatoes from
  each season's own page. Read 2026-12-28.
- **Phases** go by release, as Netflix's do: seasons before Captain America:
  Civil War are in Phase 2, later ones in Phase 3. Marvel gives them none.
- **Story years**: Agent Carter's are stated (1946, 1947). S.H.I.E.L.D.'s come
  from the films each season runs beside (Season 1 beside The Dark World and The
  Winter Soldier, 2 beside Age of Ultron, 3 beside Civil War, 4 beside Doctor
  Strange, 5 up to Infinity War): estimates.
- **Seasons 6 and 7 sit before Infinity War.** Season 6 opens a year after
  Season 5 and never mentions the Snap; its showrunner, Jed Whedon, said they
  "made the decision to just be pre-snap" ([TV
  Guide](https://www.tvguide.com/news/marvels-agents-of-shield-season-6-takes-place-before-thanos-snap),
  May 2019). The dates don't add up, and nobody at Marvel has explained them.
  Season 7 follows straight on and is mostly time travel.
- **The Agent Carter One-Shot stays before the series**, where Marvel's list has
  it, straight after The First Avenger. A showrunner of the series called it
  "sort of the end" of theirs, so no order is clean.
- **First watch** hides Nick Fury in Season 1, Coulson in Seasons 6 and 7, and
  the other returns, until each season is Seen.
- **Renamed**: the One-Shot is "Agent Carter (One-Shot)", to tell it from the
  series.

## Missing scores — 2026-12-28

Every released title without an IMDb or a Rotten Tomatoes score, looked up again
at the source (Andre, in chat, 2026-12-28).

- **Added, IMDb:** Avengers: Doomsday 6.6 (261,442 ratings) and [The Punisher:
  One Last Kill](https://www.imdb.com/title/tt36042156/) 7.0 (62,626 ratings).
  Every released MCU title now has an IMDb score.
- **No Tomatometer exists:** The Consultant, A Funny Thing Happened on the Way
  to Thor's Hammer, Item 47 and the Agent Carter One-Shot have a page with no
  critics' reviews. All Hail the King has no page. [I Am Groot Season
  2](https://www.rottentomatoes.com/tv/i_am_groot/s02) has three reviews and no
  score. Any percentage on those pages is the audience's, which we don't show.
- **Not out yet:** Your Friendly Neighborhood Spider-Man Season 2, Daredevil:
  Born Again Season 3, Secret Wars, X-Men, Ghost Rider and Black Panther 3.
