// The shapes every component reads (docs/V4-PLAN.md §9 step 7; the Notion
// ticket "Convert the app to TypeScript" calls these the highest-value types).
//
// Written from the data itself rather than from the comments above it: each
// field below was derived by walking all 64 titles, 89 characters and every
// guide, so an "optional" here means genuinely absent from some entries, not
// a guess. Keep it that way when the catalog grows.

/** A locale key, e.g. `en` or `pt-BR`. */
export type Lang = string;

/** Text held per language in the catalog (guides carry their own copies). */
export type Localized = Record<Lang, string>;

/** `special`: a one-off Disney+ Special Presentation (Werewolf by Night,
 *  the Guardians Holiday Special), beside films and series (Notion "Every
 *  official release", 2026-12-06). `short`: a Marvel One-Shot, 4 to 15
 *  minutes (Notion "V7 - Titles check", 2026-12-27). */
export type TitleType = 'film' | 'series' | 'special' | 'short';

/** A film, series, special or short. `id` is a permanent collection key: never renamed. */
export interface Title {
  id: string;
  title: string;
  year: number;
  /** 1–6, and 7 for the band after Secret Wars, which Marvel hasn't
   *  numbered yet: the locales name it (`phase.label`'s `=7` form). */
  phase: number;
  type: TitleType;
  /** A US first-release day `YYYY-MM-DD`, or `YYYY-MM` when the day is not confirmed. */
  release: string;
  /** In-universe order, 1 = earliest. */
  chronOrder: number;
  /** In-universe timeframe shown to visitors; absent for unreleased titles. */
  story?: string;
  /** Context for alternate realities, beside `story`. */
  storyNote?: string;
  /** The reality the title happens in (Notion "Reality tag"). */
  reality: RealityId;
  /** Set in the MCU, but not on Marvel's official timeline (Agents of
   *  S.H.I.E.L.D. and Agent Carter; Andre, 2026-12-28): its details and its
   *  page say so. docs/official-timeline.json lists it under notListed. */
  offTimeline?: true;
  /** Other realities the story crosses into, where it does: the canvas's
   *  bridges, later (Notion "Realities"). Attached from CROSSINGS. */
  crossings?: Crossing[];
  accent: string;
  /** Character ids, in billing order. */
  cast: string[];
  /** People whose place in this title is itself a surprise (Jean Grey in Brand
   *  New Day). Its own cast list shows them once the title is Seen, or in
   *  Rewatching; nothing else reads them, so search, connections and the
   *  pages search engines read never give them away. */
  castSpoils?: string[];
  /** Character id to the performer credited for *this* title, where it differs. */
  credits?: Record<string, string>;
  // The three below are attached after the literals, from BUDGETS, RT_SCORES
  // and IMDB_RATINGS, and `continuity` by guides.ts. They are optional
  // because data.ts publishes TITLES before it fills them in, not because a
  // title can end up without them — every reader null-checks anyway.
  /** Millions of USD, or null when not public. */
  budget?: number | null;
  /** Rotten Tomatoes critics score, from RT_SCORES. */
  rt?: number | null;
  /** IMDb user rating, from IMDB_RATINGS. */
  imdb?: number | null;
  /** Where the title sits relative to the main continuity. */
  continuity?: ContinuityMark;
  /** Minutes to watch it (a series: the season's aired episodes, summed),
   *  from RUNTIMES (tools/refresh-runtimes.cjs); absent until released. */
  runtime?: number;
  /** A series season's aired episodes. */
  episodes?: number;
  /** Other cuts of the same title (Endgame's Encore), from EDITIONS: not
   *  titles of their own, so counts, progress and seen marks don't change. */
  editions?: Edition[];
}

/** Where a title happens (Notion "Reality tag", 2026-11-29): `616` the
 *  Sacred Timeline, `tva` outside time, `whatif` the What If…? branches, and
 *  the numbered Earths. Its name is the locale string `reality.<id>`. */
export type RealityId = '616' | 'tva' | 'whatif' | '828' | '10005' | '86445';

/** A reality a story crosses into without happening there: a home reality,
 *  or one only visited (Earth-838, the Raimi and Webb Earths, the Void, the
 *  unnumbered X-Men Earth at the end of The Marvels). */
export type VisitedRealityId = RealityId | '838' | '96283' | '120703' | 'void' | 'xmen';

/** How a title crosses: `branches` splits a new timeline off that reality,
 *  `visits` goes there, `meets` brings people from there into this one. */
export type CrossingKind = 'branches' | 'visits' | 'meets';

export interface Crossing {
  reality: VisitedRealityId;
  kind: CrossingKind;
}

/** A cut of a title, such as Avengers: Endgame Encore. */
export interface Edition {
  id: string;
  name: Localized;
  /** `YYYY-MM-DD`: in theaters, then streaming. */
  theatrical: string;
  streaming: string;
  /** The streaming service it is on. */
  service: string;
  /** The countries it streams in; left out, everywhere. */
  streamsIn?: string[];
  /** About how many minutes it adds. */
  extraMinutes: number;
  note: Localized;
}

export interface Character {
  name: string;
  actor: string;
  color: string;
  initials: string;
  /** The title id this character is most associated with, where one stands out. */
  prime?: string;
  /** A variant from another reality (the Raimi and Webb Peter Parkers, Notion
   *  "Reality marks across the app"): where it comes from. */
  reality?: VisitedRealityId;
}

/** Whether a stop is essential to a guide or an optional extra. */
export type StopWeight = string;

export interface GuideStop {
  /** A `Title['id']`. */
  id: string;
  weight: StopWeight;
  /** The reason it's a stop: the full (Rewatching) text. */
  why: Localized;
  /** The spoiler-free (First watch) reason, present when `spoils` isn't
   *  empty (src/data/guides.ts, "First watch and Rewatching"). */
  whyFirst?: Localized;
  /** The title ids `why` gives away; [] when it gives nothing away. In First
   *  watch, `why` shows once all of them are Seen. */
  spoils: string[];
  /** A quiet extra line once the stop is seen (Endgame: its Encore cut). */
  seenNote?: Localized;
}

export interface Guide {
  id: string;
  kind: string;
  group: string;
   /** The title id the guide leads to. Absent on the evergreen collections
   *  (the sagas, Spider-Man, Avengers, animated), which lead nowhere. */
  target?: string;
  color: string;
  /** ISO date the content was last reviewed. */
  reviewed: string;
  name: Localized;
  short: Localized;
  blurb: Localized;
  /** The First watch blurb, where `blurb` spoils `blurbSpoils`. */
  blurbFirst?: Localized;
  blurbSpoils?: string[];
  /** Shown once the guide is complete; absent on the evergreen collections. */
  done?: Localized;
  /** About this guide (Findability 18): who it's for and how long it takes,
   *  on the Guide page and in the page text crawlers read. */
  about?: Localized;
  /** A draft awaiting Andre's approval: shown only in development and on
   *  Vercel previews (src/data/guides.ts). */
  draft?: boolean;
  /** The shelf a guide moves to once the drafts are approved. */
  draftGroup?: string;
  stops: GuideStop[];
  /** Set when the guide is not tied to an upcoming release. */
  evergreen?: boolean;
  /** Set on character guides. */
  character?: string;
  /** A title id this guide prepares for. */
  preparesFor?: string;
  /** Dated states of an event guide (src/data/guides.ts): `now` from the
   *  target's release day, `after` from its `from` day; each replaces the
   *  fields it names. */
  phases?: { now?: GuidePhase; after?: GuidePhase };
}
export interface GuidePhase {
  group?: string;
  name?: Localized;
  short?: Localized;
  blurb?: Localized;
  done?: Localized;
  about?: Localized;
}

/** Where a title sits relative to the main continuity. guides.ts marks every
 *  title, defaulting to `main`. */
export type ContinuityMark = 'main' | 'alternate' | 'anthology';

export interface Media {
  poster_base: string;
  profile_base: string;
  /** Title id to TMDB poster path. */
  posters: Record<string, string>;
  performers: Record<string, string>;
  actors: Record<string, string>;
  ratings: Record<string, unknown>;
  local_posters: Record<string, string>;
  /** Title id to the official poster's dominant colour ("#rrggbb"), from
   *  tools/poster-colors.cjs; the Monogram fallback's colour. */
  poster_color?: Record<string, string>;
  /** The plain most common colour, kept for comparison. */
  poster_color_raw?: Record<string, string>;
}

/** One service offering a title in one country. */
export interface WatchOffer {
  [key: string]: unknown;
}

export interface WatchData {
  /** ISO date the snapshot was taken. */
  checkedAt: string;
  source: string;
  /** Country codes the snapshot covers, e.g. `US`, `BR`. */
  regions: string[];
  logoBase: string;
  ids: Record<string, unknown>;
  /** Title id to country code to that country's offers. */
  titles: Record<string, Record<string, WatchOffer>>;
}

/** What a visitor has done with a title. */
export type CollectionStatus = 'seen' | 'watchlist' | null;

/** What `MCU_nextUp` (tracking) worked out: the one suggestion of what to
 *  watch now, or why there is none. */
export type NextUpResult =
  /** Nothing in scope at all. */
  | { kind: 'empty' }
  /** Everything in scope is seen. */
  | { kind: 'allSeen' }
  /** Everything left in scope was skipped in the guide. */
  | { kind: 'allSkipped' }
  /** Everything released is seen, and more is coming. */
  | { kind: 'caughtUp'; upcoming: Title }
  /** Nothing in scope has been released yet. */
  | { kind: 'notOut'; upcoming: Title }
  /** Watch this one next. */
  | { kind: 'next'; title: Title; rank: number; released: number };

/** The same bundle every Up next surface is handed by the app shell, so the
 *  words and actions stay identical across the phone row, the Grid card, the
 *  desktop strip, the Spatial meter row and the phone chip. */
export interface UpNextInfo {
  result: NextUpResult;
  /** "Up next", "Next from your Watchlist", "Up next for Loki". */
  lead: string;
  /** "release order", plus any type, phase or budget filter. */
  detail: string;
  /** A Watchlist, character or filter is narrowing the suggestion. */
  scoped: boolean;
  /** On the Watchlist tab. */
  watchScope: boolean;
  onOpen(id: string): void;
  /** The compact card's ✕: hides the card for this visit. */
  onHide(): void;
}

/** The same bundle, narrowed to the case where there is a title to show. The
 *  surfaces that render a card are only mounted for a `next` result, so this
 *  states that contract in the type instead of adding a runtime guard. */
export type UpNextWithTitle = UpNextInfo & { result: Extract<NextUpResult, { kind: 'next' }> };
