// Explainers (Notion "A multiverse explainer guide", V6 Batch 16): long reads
// on the Guides page, next to the step-by-step guides. The board is
// "✅ Multiverse explainer · approved" in Explorations; the library pieces are
// on the Design System's Guides & Up next page (Explainer tile, Explainer card,
// Explainer promo, Back link, Earth index item, Earth entry, Earth glimpse,
// Character link, Rounded poster, Poster outside the catalog, Era spine).
//
// Plain data, no React and no window, like guides.ts and earths-data.ts, so the
// build's page text and link previews (scripts/og-previews.js) read the same
// words the app draws. An explainer's own words live here, in both languages,
// as guides' names and reasons do; the locales hold only the interface around
// them (labels, buttons, "8 min read"). Names that already exist come from the
// app: Earths from reality.<id>, eras and turning points from era.*, titles and
// characters from the catalog. Counts ("62 films and shows", a character's
// films and shows) are counted from the catalog, never typed here.
//
// Editorial copy says "films and shows" where the app says "titles" (Andre,
// Round 5). Spoiler rule as for guides: say what a title sets up, not how it
// ends.
//
// First watch and Rewatching (Notion "Spoilers: a first-watch mode for Guides,
// Explainers and Settings"; docs/STANDARDS.md, "The two mindsets"): every text
// that can spoil says which titles it gives away, keyed on the title it spoils,
// not the one it describes, as in guides.ts.
//   - A chapter's `spoils` covers everything drawn in it except its stops,
//     which carry their own. Nothing is folded (Andre, 2026-12-16: "Swap to
//     safe wording"): in First watch, until every title a chapter spoils is
//     Seen, `summaryFirst` stands in for its paragraphs and `titleFirst` for
//     its heading where the heading spoils too.
//   - Inside such a chapter every other block says what it gives away, and
//     swaps to its own First watch version the same way (Andre, 2026-12-16:
//     "Write them", so nothing drops out): asides (`bodyFirst`), quotes,
//     Earth entries and glimpses (`blurbFirst`, `nameFirst`, `charsFirst`),
//     spine notes (`noteFirst`), and glimpse groups, which show only
//     `titleFirst` / `subFirst` when their subject is the spoiler.
//   - Posters show in both modes (Andre, 2026-12-16: "Keep posters"): they
//     are the studios' own marketing and only name the title.
//   - The hero's intro, dek and promo each have `…Spoils`, and a `…First`
//     version where that isn't empty.
//   - A stop has `spoils`, and `whyFirst` where they aren't empty.
//   - `chapterSpoils()` gathers what the chapters give away.
// Every chapter is tagged, the outside-the-MCU ones included (facts only,
// `spoils: []`). src/app/explainer.tsx reads
// the First watch fields through useSpoilers() (src/app/spoilers.tsx).

import { OUTSIDE_WORKS } from './outside-data';
import { EVERY_EARTH, earthsBlockSpoils, type EarthsBlock } from './every-earth-data';
import { MAGIC } from './magic-data';

export type Loc = { en: string; 'pt-BR': string };

/** The studio lines Marvel's films outside the MCU come from, in the order
 *  chapter 4 lists them as rows (Explorations 🚧 33, Round 5). The names and
 *  studios are Marvel on screen: Works'. */
export type StudioLine = 'fox-x-men' | 'fox-x-men-tv' | 'fox-fantastic-four' | 'fox-daredevil-elektra' | 'sony-spider-man'
  | 'sony-spider-man-universe' | 'new-line-blade' | 'before-mcu' | 'marvel-tv' | 'early-tv' | 'sony-animation' | 'marvel-animated';

export const STUDIO_LINES: { id: StudioLine; name: Loc; studio: Loc; animated?: true }[] = [
  // Live action, then animated (Andre, 2026-12-17: "Keep live, then animated");
  // the lanes chart sorts them by first release instead.
  { id: 'fox-x-men', name: { en: 'Fox’s X-Men', 'pt-BR': 'Os X-Men da Fox' }, studio: { en: '20th Century Fox', 'pt-BR': '20th Century Fox' } },
  { id: 'fox-x-men-tv', name: { en: 'Fox’s X-Men on TV', 'pt-BR': 'Os X-Men da Fox na TV' }, studio: { en: 'FX and Fox', 'pt-BR': 'FX e Fox' } },
  { id: 'fox-fantastic-four', name: { en: 'Fox’s Fantastic Four', 'pt-BR': 'O Quarteto Fantástico da Fox' }, studio: { en: '20th Century Fox', 'pt-BR': '20th Century Fox' } },
  { id: 'fox-daredevil-elektra', name: { en: 'Fox’s Daredevil and Elektra', 'pt-BR': 'Demolidor e Elektra da Fox' }, studio: { en: '20th Century Fox', 'pt-BR': '20th Century Fox' } },
  { id: 'sony-spider-man', name: { en: 'Sony’s Spider-Man', 'pt-BR': 'O Homem-Aranha da Sony' }, studio: { en: 'Sony Pictures', 'pt-BR': 'Sony Pictures' } },
  { id: 'sony-spider-man-universe', name: { en: 'Sony’s Spider-Man Universe', 'pt-BR': 'O Universo Homem-Aranha da Sony' }, studio: { en: 'Sony Pictures', 'pt-BR': 'Sony Pictures' } },
  { id: 'new-line-blade', name: { en: 'New Line’s Blade', 'pt-BR': 'O Blade da New Line' }, studio: { en: 'New Line Cinema and Spike', 'pt-BR': 'New Line Cinema e Spike' } },
  { id: 'before-mcu', name: { en: 'Other studios', 'pt-BR': 'Outros estúdios' }, studio: { en: 'Universal, Lionsgate, Sony and others', 'pt-BR': 'Universal, Lionsgate, Sony e outros' } },
  { id: 'marvel-tv', name: { en: 'Marvel Television', 'pt-BR': 'Marvel Television' }, studio: { en: 'ABC, Hulu and Freeform', 'pt-BR': 'ABC, Hulu e Freeform' } },
  { id: 'early-tv', name: { en: 'Early Marvel TV', 'pt-BR': 'Os primeiros anos na TV' }, studio: { en: 'CBS, NBC, Fox and others', 'pt-BR': 'CBS, NBC, Fox e outros' } },
  { id: 'sony-animation', name: { en: 'Spider-Verse', 'pt-BR': 'Aranhaverso' }, studio: { en: 'Sony Pictures Animation', 'pt-BR': 'Sony Pictures Animation' }, animated: true },
  { id: 'marvel-animated', name: { en: 'Marvel’s animated films', 'pt-BR': 'Filmes animados da Marvel' }, studio: { en: 'Lionsgate and Marvel Animation', 'pt-BR': 'Lionsgate e Marvel Animation' }, animated: true },
];

/** The lanes chart's three posters beside each line's name (the approved
 *  board), the MCU's under `mcu`: catalog or OUTSIDE_MCU ids. */
export const LANE_POSTERS: Record<StudioLine | 'mcu', string[]> = {
  'mcu': ['iron-man', 'avengers', 'endgame'],
  'before-mcu': ['howard-the-duck', 'captain-america-1990', 'punisher-war-zone'],
  'new-line-blade': ['blade-1998', 'blade-ii', 'blade-trinity'],
  'fox-x-men': ['x-men-2000', 'logan', 'deadpool-2016'],
  'sony-spider-man': ['spider-man-2002', 'spider-man-2', 'amazing-spider-man'],
  'fox-daredevil-elektra': ['daredevil-2003', 'elektra-2005'],
  'fox-fantastic-four': ['fantastic-four-2005', 'fantastic-four-rise-of-the-silver-surfer', 'fantastic-four-2015'],
  'marvel-animated': ['ultimate-avengers', 'planet-hulk', 'hulk-vs'],
  'marvel-tv': ['inhumans', 'runaways', 'cloak-and-dagger'],
  'early-tv': ['incredible-hulk-1977', 'spider-man-toei', 'dr-strange-1978'],
  'fox-x-men-tv': ['legion', 'the-gifted'],
  'sony-spider-man-universe': ['venom-2018', 'morbius', 'spider-noir'],
  'sony-animation': ['into-the-spider-verse', 'across-the-spider-verse'],
};

/** Where a line crosses into the MCU, on the lanes chart: the MCU title, and
 *  the join's color variable. `visit` is dashed: a character comes over, not
 *  the whole line. Joins with the same `legend` share one line under the
 *  chart (explainer.legend.<legend>). The Vulture, who goes the other way, is
 *  left out (Notion "say what world each studio line is about", 2026-12-23). */
export const LINE_JOINS: { line: StudioLine; title: string; color: string; visit?: true; legend: string }[] = [
  { line: 'new-line-blade', title: 'deadpool-3', color: '--reality-10005', visit: true, legend: 'deadpool-visits' },
  { line: 'fox-daredevil-elektra', title: 'deadpool-3', color: '--reality-10005', visit: true, legend: 'deadpool-visits' },
  { line: 'fox-fantastic-four', title: 'deadpool-3', color: '--reality-10005', visit: true, legend: 'deadpool-visits' },
  // After the visits, so its solid line covers their dashes where they meet.
  { line: 'fox-x-men', title: 'deadpool-3', color: '--reality-10005', legend: 'fox-x-men' },
  { line: 'sony-spider-man', title: 'no-way-home', color: '--reality-visited', visit: true, legend: 'no-way-home-visits' },
  { line: 'sony-spider-man-universe', title: 'no-way-home', color: '--reality-visited', visit: true, legend: 'no-way-home-visits' },
];
/** The legend's order: the solid line first. */
export const JOIN_LEGENDS = ['fox-x-men', 'deadpool-visits', 'no-way-home-visits'];

/** A Marvel film or series made outside the MCU: shown with its TMDB poster,
 *  not a link. Shaped so it can move unchanged into the full inventory
 *  (Notion "Marvel on screen: a full inventory of every Marvel film and
 *  series"). TMDB ids, posters and the official Brazilian titles were checked
 *  against TMDB on 2026-12-16. */
export type OutsideFilm = {
  /** Permanent, like a catalog id, and never one of the catalog's. */
  id: string;
  line: StudioLine;
  kind: 'film' | 'series';
  tmdb: number;
  name: Loc;
  studio: string;
  year: number;
  poster: string;
  /** Catalog titles that bring back a character from it. Data only: the
   *  grid shows names, so a First watch visitor reads no spoiler. */
  returnsIn?: string[];
};

/** An Earth with films and shows of its own (an Earth entry). */
export type EarthEntry = {
  /** reality.<id>, data.ts t.reality. */
  earth: string;
  /** The entry's heading, when it says more than the Earth's name. */
  name?: Loc;
  studio: Loc;
  /** One line under the studio naming films outside the MCU that are set on
   *  this Earth (Earth-10005: Fox's X-Men). Film names only, no plot. */
  films?: Loc;
  blurb: Loc;
  /** KEY CHARACTERS: up to four character ids, or a note instead. */
  chars?: string[];
  note?: Loc;
  /** Up to three catalog title ids. */
  posters: string[];
  /** A round picture beside the heading, ringed in the Earth's color: a
   *  file in src/assets/portraits/ (src/data/portraits.ts). */
  portrait?: string;
  /** Said under the studio when the picture needs explaining ("Art from the
   *  show · voiced by Hudson Thames"). */
  portraitNote?: Loc;
} & FirstWatchItem;

/** First watch versions of an Earth entry or glimpse: in a chapter that
 *  spoils, every item says what it gives away (`spoils`, [] for nothing), and
 *  with spoils it has `blurbFirst`, plus `nameFirst` / `charsFirst` where the
 *  heading or the KEY CHARACTERS give it away too. */
export type FirstWatchItem = {
  spoils?: string[];
  nameFirst?: Loc;
  blurbFirst?: Loc;
  charsFirst?: string[];
};

/** How a glimpse Earth is met. */
export type GlimpseHow = 'visited' | 'visitors' | 'screen' | 'outside';

/** An Earth with no films or shows of its own (an Earth glimpse). */
export type EarthGlimpse = {
  /** reality.<id>, or none for the Earths outside the MCU. */
  earth?: string;
  name?: Loc;
  /** The small line over the name: how the Earth is met, or, for anything
   *  that isn't an Earth (How magic works), the words themselves. */
  how: GlimpseHow | Loc;
  howFirst?: Loc;
  blurb: Loc;
  chars?: string[];
  /** The catalog title it's seen in, and its poster. */
  seenIn?: string;
  /** The title it names instead in First watch. */
  seenInFirst?: string;
  /** Said after the title's name ("(Encore cut)"). */
  seenNote?: Loc;
  /** A round picture beside the heading, as in an Earth entry. */
  portrait?: string;
  /** First watch leaves the whole card out until these are Seen. */
  needs?: string[];
} & FirstWatchItem;

/** A group of glimpses. A group whose very subject is a spoiler (No Way
 *  Home's visitors) has `spoils`, and in First watch shows only its
 *  `titleFirst` / `subFirst`, without its items; otherwise each item carries
 *  its own spoils. */
export type GlimpseGroup = {
  title: Loc;
  sub: Loc;
  items: EarthGlimpse[];
  spoils?: string[];
  titleFirst?: Loc;
  subFirst?: Loc;
  /** The line while First watch leaves some of its cards out (`needs`),
   *  when `sub` counts them. */
  subHeld?: Loc;
  /** With `spoils`: what its row calls the cards it holds back. */
  oneMore?: Loc;
  /** A clip over the cards, held back with them. */
  clip?: { id: string; caption: Loc };
};

/** One card in the hero's who's who: a person and the Earth they're from.
 *  `card` is a 4:5 picture in src/assets/portraits/. `role` says what the
 *  line under the name is: none, the Earth's Reality tag; `voice`, the tag
 *  and "Voice · art from the show" (an animated character, shown in art from
 *  their show, named by who voices them). A card whose very presence spoils a title has `spoils`,
 *  and First watch leaves it out until those titles are Seen. */
export type WhoCard = {
  name: string | Loc; earth: string; card: string; role?: 'voice'; spoils?: string[];
  /** The profile further down the page it goes to (Every Loki, where several
   *  people share an Earth); without it, the Earth's entry or glimpse. */
  at?: string;
  /** Who plays them, under the Reality tag. */
  by?: Loc;
};

/** One card in the hero's strip of an explainer about kinds of something (How
 *  magic works, "44 · Magic · Round 7"): the kind, who is known for it, and
 *  the chapter it goes to (0-based). `first` is what First watch shows until
 *  `needs` are Seen. */
export type KindCard = {
  chapter: number; name: Loc; card: string; line: Loc;
  first?: { card?: string; line: Loc; needs: string[] };
};

/** The hero's who's who (Every Spider-Man, "✅ 35 · Spider-Man actor
 *  photos"): the people the explainer is about, side by side. While cards
 *  are left out, First watch says so in a card of its own (`held`), and
 *  uses `titleFirst`. */
export type WhoStrip = {
  title: Loc;
  titleFirst?: Loc;
  cards: (WhoCard | KindCard)[];
  held?: {
    name: Loc; note: Loc; body: Loc;
    /** Once some of the cards show (Every Loki): the name by how many are
     *  still held, and the body for the titles that hold them. */
    left?: { names: Record<number, Loc>; bodies: { spoils: string[]; body: Loc }[] };
  };
};

/** A person's profile in a chapter (Every Loki, Explorations "Every Loki in
 *  the MCU · Round 4", approved 2026-12-20): a 4:5 picture, their Reality
 *  tag, name and who plays them, a paragraph, and rows of facts. `needs`
 *  leaves the whole profile out of First watch until those titles are Seen;
 *  `spoils`, with `textFirst`, swaps the paragraph, and a fact's `first`
 *  its value (`hold`: the row stays out). */
export type Profile = {
  id: string;
  picture: string;
  /** Another picture in First watch, until `spoils` is Seen. */
  pictureFirst?: string;
  /** Their Reality tag, on a page that is about Earths or variants. */
  earth?: string;
  /** Who they are in the catalog: their name opens their Character panel, and
   *  shows their card on hover. Their own page links here too
   *  (lib/explainer-links.ts). */
  char?: string;
  name: Loc;
  nameFirst?: Loc;
  by: Loc;
  text: Loc;
  textFirst?: Loc;
  facts: { label: Loc; value: Loc; first?: Loc; hold?: true }[];
  /** Where they appear, as rows of posters under the facts (Every Spider-Man,
   *  Round 4, approved 2026-12-28), each with its label: catalog or
   *  OUTSIDE_MCU ids. A poster opens its title. */
  titles?: { label: Loc; ids: string[] }[];
  needs?: string[];
  /** With `needs`: its own row in First watch, by name, and what opens it when
   *  "mark it as Seen" isn't exact (The Multiverse's ways to end a universe). */
  wait?: { name: Loc; note?: Loc };
  spoils: string[];
};

/** The part of a paragraph that names a guide or another explainer, and
 *  which one it opens. */
export type GuideLink = ({ guide: string } | { explainer: string }) & { text: Loc };

/** Someone with a card but no profile (Every Spider-Man's Spider-People): a
 *  picture in src/assets/earths/, their name and where they're from. The card
 *  opens their Earth on Marvel's Earths. */
export type EarthPerson = { earth: string; name: string; picture: string; from: Loc };

/** `until` on a block is stricter than `needs`: it waits for these titles to
 *  be Seen in Rewatching too, or for "Show it" (Avengers: Doomsday, while
 *  it's new). */
export type ExplainerBlock =
  /** With `spoils`, or `until`, `pFirst` stands in until they're Seen; with
   *  `needs`, First watch leaves the paragraph out. */
  | { p: Loc; link?: GuideLink; pFirst?: Loc; spoils?: string[]; needs?: string[]; until?: string[] }
  /** A Video Snippet by its id (snippets-data.ts), with a line under it. In
   *  First watch it stays out until every title in `needs` is Seen. */
  | { clip: string; caption: Loc; needs?: string[]; until?: string[] }
  /** A film still (src/assets/portraits/), 16:9, held back like a clip. */
  | { still: string; caption: Loc; needs: string[] }
  /** `more`: what a row calls the ones it holds back, by how many. */
  | { profiles: Profile[]; until?: string[]; more?: Loc[] }
  /** The gray row for what waits in both modes, until `until` is Seen. Every
   *  other row and "Show it" is placed by the page (explainer.tsx,
   *  placeWaits), from what each piece waits for. */
  | { held: { name: Loc;
      /** First watch's name for it, and Rewatching's own line. */
      nameFirst?: Loc; note?: Loc }; until: string[] }
  | { spine: true }
  | { quote: Loc; spoils?: string[]; quoteFirst?: Loc }
  | { aside: { title: Loc; body: Loc; titleFirst?: Loc; bodyFirst?: Loc;
    /** More of the body, a sentence for each story. First watch adds each one
     *  once its own titles are Seen; the note's "More after" names the rest. */
    parts?: { text: Loc; needs: string[] }[];
    /** A link under the body that opens another explainer. */
    link?: { explainer: string; label: Loc } }; spoils?: string[];
    /** First watch leaves the whole note out until these are Seen. With
     *  `until`, Rewatching shows it closed; First watch doesn't mention it,
     *  unless it's `named`: closed under its own title in both. */
    needs?: string[]; until?: string[]; named?: true;
    /** What its row calls it, instead of "a note". */
    oneMore?: Loc }
  | { entries: EarthEntry[] }
  | { groups: GlimpseGroup[] }
  /** Chapter 4's studio line rows: the films, and how the count line names
   *  their lines ("3 studio lines", or "3 Sony lines" in Every Spider-Man). */
  | { outside: OutsideFilm[]; lines?: 'studio' | 'sony';
      /** One grid of posters under this heading, with no studio line rows
       *  (Every Spider-Man, Round 4). */
      title?: Loc;
      /** The complete guide's "All 78, line by line": its heading, and the
       *  rows split into live action, then animated. */
      grouped?: true }
  | { stops: ExplainerStop[] }
  | { earthPeople: EarthPerson[] }
  /** The complete guide's seven era rows: the MCU's titles by story era,
   *  with how many you've seen. */
  | { eras: true }
  /** The complete guide's lanes: every studio line by release year. The
   *  three crossings into the MCU (their joins and legend) give `spoils`
   *  away, so First watch leaves them out. */
  | { lanes: true; spoils: string[] }
  /** Another explainer's banner, at the end of a page: its id and the six
   *  posters it draws. */
  | { banner: string; posters: string[] }
  /** Every Earth's own blocks (every-earth-data.ts). */
  | EarthsBlock;

/** A "Where to start" stop: `why` is the full (Rewatching) reason. */
export type ExplainerStop = { title: string; why: Loc; whyFirst?: Loc; spoils: string[] };

export type ExplainerChapter = {
  title: Loc;
  blocks: ExplainerBlock[];
  /** The titles the chapter gives away ([] for none), its stops apart. */
  spoils?: string[];
  /** The First watch heading, where `title` spoils too. */
  titleFirst?: Loc;
  /** The spoiler-free summary that stands in for the chapter's paragraphs
   *  in First watch, with "Show this chapter" under it; present when `spoils`
   *  isn't empty, unless the page's paragraphs each carry their own
   *  (`layout: 'kinds'`). */
  summaryFirst?: Loc;
  /** What the row says that stands in for everything the chapter leaves out
   *  in First watch, when one title opens it all. */
  row?: Loc;
  /** Every Earth: the chapter's name in the chapter guide. */
  short?: Loc;
  /** Every Earth: "7 places" beside it in the contents, not "7 Earths". */
  count?: 'places';
  /** Every Earth: tagged "Outside the MCU". */
  outside?: true;
};

export type Explainer = {
  /** Permanent: used in addresses (/guides/<id>) and the Portuguese slug table. */
  id: string;
  title: Loc;
  /** Other names search finds it by, in either language, never shown. */
  findAs?: string[];
  /** The hero's paragraph under the title. */
  intro: Loc;
  introFirst?: Loc;
  introSpoils: string[];
  /** One line, for cards and page descriptions. */
  dek: Loc;
  dekFirst?: Loc;
  dekSpoils: string[];
  /** The longer line, for the Guides page's tiles (Andre, 2026-12-29: "Let's
   *  make all these sub headers a bit longer") and the promo, switched off. */
  promo: Loc;
  promoFirst?: Loc;
  promoSpoils: string[];
  minutes: number;
  /** Three catalog posters for its cards (Explainer card, Explainer promo). */
  art: string[];
  /** The hero's index: the Earths with films and shows, in lane order, and a
   *  poster for each. */
  index: { earth: string; poster: string;
    /** The titles to show, in an explainer about one character that names
     *  its own (Every Loki): the strip then counts series in seasons. */
    titles?: string[] }[];
  /** The Era spine's line for each Earth that branches in 2024. */
  /** With `spoils`, a note has `noteFirst` (First watch, as for items). */
  spineNotes: { earth: string; note: Loc; visited?: boolean; spoils?: string[]; noteFirst?: Loc }[];
  sagas: Loc[];
  /** An explainer about one character (Every Spider-Man): the hero index
   *  shows that character's films and shows, grouped by Earth, every count
   *  counts only their titles, and the hero button follows their steps
   *  (trail.pin) instead of opening the Multiverse map. `name` is the short
   *  name the button uses ("Follow Peter's steps", the approved board). */
  subject?: { char: string; name: Loc;
    /** No row of titles in the hero: the page covers many more than the ones
     *  the index counts, and shows them all lower down (Every Spider-Man;
     *  Andre, 2026-12-28). */
    noIndex?: true };
  /** The hero's who's who, under the intro. */
  who?: WhoStrip;
  chapters: ExplainerChapter[];
  /** The day it came out (YYYY-MM-DD): shown in the hero, on its tile and
   *  cards. */
  published: string;
  /** The day of its last major revision (YYYY-MM-DD): the page then says
   *  Updated after Published, and search engines read it. Small fixes don't
   *  set it (Andre, 2026-12-20). */
  updated?: string;
  /** Every Earth's layout (explainer-earths.tsx): wide pictures, the index
   *  inside the contents, the chapter guide. `kinds` (How magic works): the
   *  hero's cards are kinds, not people, so it has no index of Earths and no
   *  map button; it has the chapter guide, Marvel's Earths' large chapter
   *  openings and posters (Andre, 2026-12-28), and its pieces open one by one. */
  layout?: 'earths' | 'kinds';
  /** The titles its Spoilers card names while any of them is unseen, when the
   *  page gives away more than a card can list. */
  notice?: string[];
  /** The complete guide's hero: the poster skyline instead of an index, and a
   *  button that skips to this chapter (0-based) instead of the map. */
  skyline?: { skipTo: number };
  /** Pictures of the people it's about, for its tile and cards, in place of
   *  posters: files in src/assets/portraits/, or catalog title ids. `cover`
   *  is the tile's and the phone card's, `card` the desktop card's three;
   *  each has a First watch version until `spoils` is Seen. */
  pictures?: { cover: string; coverFirst: string; card: string[]; cardFirst: string[]; spoils: string[];
    /** One poster for the phone card and a page's link, where `cover` is too
     *  busy to read. */
    small?: string };
  /** Its wide picture on the Explainers page: two sizes in
   *  src/assets/portraits/, `<file>.jpg` and `<file>-small.jpg` (1120 wide),
   *  and how far down the part to keep sits when the picture is cropped wider
   *  still, in %. Official art from TMDB, picked by Andre (2026-12-29).
   *  `width` where the large one isn't 1920. */
  wide: { file: string; y: number; width?: number };
  /** Four posters, 2 by 2, for its Explainer tile (catalog or OUTSIDE_MCU
   *  ids); without it the tile shows art[0]. */
  tileArt?: string[];
};

const NOTE_616: Loc = { en: 'Home to nearly every MCU character.', 'pt-BR': 'Lar de quase todos os personagens do MCU.' };

// The works, with their dates, synopses, Earths and casts, live in
// outside-data.ts (Notion Marvel on screen: Works, exported 2026-12-19). The
// grids read the same records in the same order.
export const OUTSIDE_MCU: OutsideFilm[] = OUTSIDE_WORKS;

export const MULTIVERSE: Explainer = {
  id: 'multiverse-explained',
  wide: { file: 'wide-multiverse', y: 49 },
  published: '2026-12-14',
  updated: '2026-12-28',
  minutes: 9,
  title: { en: 'The Multiverse, explained', 'pt-BR': 'O Multiverso, explicado' },
  intro: {
    en: 'The multiverse is every way the story could have gone, each one a universe of its own. For years the MCU keeps to a single timeline, the Sacred Timeline. Then Loki breaks it open, and other universes start spilling into it.',
    'pt-BR': 'O multiverso é cada caminho que a história poderia ter seguido, cada um um universo próprio. Por anos o MCU segue uma única linha do tempo, a Linha do Tempo Sagrada. Então Loki a abre, e outros universos começam a transbordar para dentro dela.',
  },
  // "Then Loki breaks it open" is the explainer's premise (spoiler sweep X1).
  introSpoils: [],
  dek: {
    en: 'How one timeline became many, and the Earths the MCU visits.',
    'pt-BR': 'Como uma linha do tempo virou muitas, e as Terras que o MCU visita.',
  },
  dekSpoils: [],
  promo: {
    en: 'How one timeline became many, the Earths the MCU visits, what can end a universe, and where to start watching.',
    'pt-BR': 'Como uma linha do tempo virou muitas, as Terras que o MCU visita, o que pode acabar com um universo e por onde começar a assistir.',
  },
  promoSpoils: [],
  art: ['loki-s1', 'multiverse-madness', 'deadpool-3'],
  // The tile is Doctor Strange in broken glass, official art for Multiverse of
  // Madness (Andre, 2026-12-28).
  pictures: {
    cover: 'multiverse-cover.jpg', coverFirst: 'multiverse-cover.jpg',
    card: ['loki-s1', 'multiverse-madness', 'deadpool-3'],
    cardFirst: ['loki-s1', 'multiverse-madness', 'deadpool-3'],
    spoils: [],
  },
  index: [
    { earth: '616', poster: 'endgame' },
    { earth: 'tva', poster: 'loki-s1' },
    { earth: 'whatif', poster: 'what-if' },
    { earth: '828', poster: 'fantastic-four' },
    { earth: '10005', poster: 'deadpool-3' },
    { earth: '86445', poster: 'friendly-spidey' },
  ],
  spineNotes: [
    { earth: '616', note: { en: 'Earth-616. Every era runs here.', 'pt-BR': 'Terra-616. Todas as eras passam por aqui.' }, spoils: [] },
    { earth: 'tva', note: { en: 'The TVA, outside the flow of time. Loki starts here.', 'pt-BR': 'A AVT, fora do fluxo do tempo. Loki começa aqui.' }, spoils: [] },
    { earth: 'whatif', note: { en: 'Branches the Watcher observes, each from one change.', 'pt-BR': 'Ramificações que o Vigia observa, cada uma a partir de uma mudança.' }, spoils: [] },
    { earth: '828', note: { en: 'The Fantastic Four’s Earth. Their ship arrives in Thunderbolts*.', 'pt-BR': 'A Terra do Quarteto Fantástico. A nave deles chega em *Os Novos Vingadores.' }, spoils: ['thunderbolts'],
      noteFirst: { en: 'The Fantastic Four’s Earth, a retro-futurist 1960s.', 'pt-BR': 'A Terra do Quarteto Fantástico, uns anos 1960 retrofuturistas.' } },
    { earth: '10005', note: { en: 'The Fox X-Men’s Earth, in Deadpool & Wolverine.', 'pt-BR': 'A Terra dos X-Men da Fox, em Deadpool & Wolverine.' }, spoils: [] },
    { earth: '86445', note: { en: 'Animated. Norman Osborn mentors Peter Parker.', 'pt-BR': 'Animada. Norman Osborn é o mentor de Peter Parker.' }, spoils: [] },
    { earth: '838', visited: true, note: { en: 'Visited in Doctor Strange in the Multiverse of Madness.', 'pt-BR': 'Visitada em Doutor Estranho no Multiverso da Loucura.' }, spoils: [] },
    { earth: '96283', visited: true, note: { en: 'Tobey Maguire’s Spider-Man, in No Way Home.', 'pt-BR': 'O Homem-Aranha de Tobey Maguire, em Sem Volta para Casa.' }, spoils: ['no-way-home'],
      noteFirst: { en: 'Another Earth. People from it turn up in No Way Home.', 'pt-BR': 'Outra Terra. Gente de lá aparece em Sem Volta para Casa.' } },
    { earth: '120703', visited: true, note: { en: 'Andrew Garfield’s Spider-Man, in the same film.', 'pt-BR': 'O Homem-Aranha de Andrew Garfield, no mesmo filme.' }, spoils: ['no-way-home'],
      noteFirst: { en: 'One more Earth, in the same film.', 'pt-BR': 'Mais uma Terra, no mesmo filme.' } },
  ],
  sagas: [
    { en: 'The Infinity Saga · Phases 1–3 · 2008–2019', 'pt-BR': 'A Saga do Infinito · Fases 1–3 · 2008–2019' },
    { en: 'The Multiverse Saga · Phases 4–6 · 2021–2027', 'pt-BR': 'A Saga do Multiverso · Fases 4–6 · 2021–2027' },
    { en: 'After Secret Wars', 'pt-BR': 'Depois de Guerras Secretas' },
  ],
  chapters: [
    {
      title: { en: 'One timeline, then many', 'pt-BR': 'Uma linha do tempo, depois muitas' },
      // The end of Loki's first season, and the spine's notes: Thunderbolts*'
      // post-credits ship, No Way Home's two Spider-Men.
      spoils: ['loki-s1', 'thunderbolts', 'no-way-home'],
      summaryFirst: {
        en: 'For most of the story the MCU keeps to one timeline, the Sacred Timeline, guarded by the TVA. Loki’s first season is where that changes.',
        'pt-BR': 'Na maior parte da história, o MCU segue uma única linha do tempo, a Linha do Tempo Sagrada, guardada pela AVT. A primeira temporada de Loki é onde isso muda.',
      },
      blocks: [
        { p: {
          en: 'For its first five eras, from First heroes to After Endgame, the story runs on a single line: Earth-616, the Sacred Timeline. The Time Variance Authority keeps it that way. It works from outside the flow of time and prunes anything that strays.',
          'pt-BR': 'Nas cinco primeiras eras, de Primeiros heróis a Depois de Ultimato, a história segue uma única linha: a Terra-616, a Linha do Tempo Sagrada. A Autoridade de Variância Temporal a mantém assim. Ela trabalha de fora do fluxo do tempo e poda tudo o que se desvia.',
        } },
        { p: {
          en: 'In 2024, at the end of Loki’s first season, that stops working. The timeline branches, other Earths come into reach, and The Multiverse era begins. It runs until Avengers: Secret Wars.',
          'pt-BR': 'Em 2024, no fim da primeira temporada de Loki, isso deixa de funcionar. A linha do tempo se ramifica, outras Terras ficam ao alcance e começa a era O Multiverso. Ela vai até Vingadores: Guerras Secretas.',
        } },
        { spine: true },
        { quote: {
          en: 'Every Earth is a universe of its own, with its own galaxies, planets and people. The MCU follows six of them, and meets a few more along the way.',
          'pt-BR': 'Cada Terra é um universo à parte, com galáxias, planetas e habitantes próprios. O MCU acompanha seis delas, e encontra mais algumas pelo caminho.',
        }, spoils: [] },
        { aside: {
          title: { en: 'A note on numbers', 'pt-BR': 'Uma nota sobre os números' },
          body: {
            en: 'The number names the whole universe, not only the planet. Marvel’s reference books long called the movie universe Earth-199999. Doctor Strange in the Multiverse of Madness names it Earth-616 on screen, so this explainer does too. Earths that are never numbered on screen keep the number Marvel’s books or fan-run lists give them.',
            'pt-BR': 'O número dá nome ao universo inteiro, não só ao planeta. Os livros de referência da Marvel chamaram por muito tempo o universo dos filmes de Terra-199999. Doutor Estranho no Multiverso da Loucura o chama de Terra-616 na tela, e este explicativo também. As Terras que nunca recebem um número na tela ficam com o número que os livros da Marvel ou as listas de fãs lhes dão.',
          },
        }, spoils: [] },
        // Follows from how Loki explains branches; no source states it, so it says "can".
        { aside: {
          title: { en: 'Why some Earths look so alike', 'pt-BR': 'Por que algumas Terras são tão parecidas' },
          body: {
            en: 'When a timeline branches, both sides keep the same past. The later they split, the more they can still have in common, down to the same people living nearly the same lives. An older split has had more time to become different. The films don’t say that every Earth began as a branch, so some may never have shared a past.',
            'pt-BR': 'Quando uma linha do tempo se ramifica, os dois lados guardam o mesmo passado. Quanto mais tarde eles se separam, mais ainda podem ter em comum, até as mesmas pessoas levando quase a mesma vida. Uma separação mais antiga teve mais tempo para criar diferenças. Os filmes não dizem que toda Terra começou como uma ramificação, então algumas talvez nunca tenham tido um passado em comum.',
          },
        }, spoils: [] },
        // What Loki's first season tells last, so it waits for the season in
        // Rewatching too (Andre, 2026-12-28: "should only be unlocked for
        // people who marked those as seen").
        { aside: {
          title: { en: 'Why there was only one timeline', 'pt-BR': 'Por que só havia uma linha do tempo' },
          body: {
            en: 'The Sacred Timeline was one man’s plan. Long ago, versions of He Who Remains from different universes went to war. He ended the war, cut his own timeline off from the rest, and built the TVA so no other could grow.',
            'pt-BR': 'A Linha do Tempo Sagrada era o plano de um homem só. Muito tempo atrás, versões de Aquele Que Permanece de universos diferentes entraram em guerra. Ele pôs fim à guerra, isolou a própria linha do tempo das outras e criou a AVT para que nenhuma outra pudesse crescer.',
          },
        }, until: ['loki-s1'], named: true },
      ],
    },
    {
      title: { en: 'Earths with films and shows of their own', 'pt-BR': 'Terras com filmes e séries próprios' },
      // He Who Remains among the TVA's characters, Thunderbolts*' post-credits
      // ship, Deadpool & Wolverine's plot and Gambit, the Encore cut's scene.
      spoils: ['loki-s1', 'thunderbolts', 'deadpool-3', 'endgame'],
      summaryFirst: {
        en: 'Six Earths have films and shows of their own: the Sacred Timeline, the TVA outside time, the branches of What If…?, the Fantastic Four’s Earth-828, the Fox X-Men’s Earth-10005 and the animated Earth-86445.',
        'pt-BR': 'Seis Terras têm filmes e séries próprios: a Linha do Tempo Sagrada, a AVT fora do tempo, as ramificações de What If…?, a Terra-828 do Quarteto Fantástico, a Terra-10005 dos X-Men da Fox e a Terra-86445, animada.',
      },
      blocks: [
        { p: {
          en: 'The MCU’s 99 titles, released and coming, are set on six Earths. Nearly all of them happen on one, the Sacred Timeline. The other five share the remaining ten. Two of the six are special cases: the TVA is outside time, and What If…? is many Earths.',
          'pt-BR': 'Os 99 títulos do MCU, lançados e por vir, se passam em seis Terras. Quase todos acontecem em uma só, a Linha do Tempo Sagrada. As outras cinco dividem os dez restantes. Duas das seis são casos especiais: a AVT fica fora do tempo, e What If…? são muitas Terras.',
        } },
        { entries: [
          {
            earth: '616',
            name: { en: 'Earth-616, the Sacred Timeline', 'pt-BR': 'Terra-616, a Linha do Tempo Sagrada' },
            studio: { en: 'Marvel Studios and Marvel Television', 'pt-BR': 'Marvel Studios e Marvel Television' },
            blurb: {
              en: 'The main timeline, from Iron Man to Avengers: Secret Wars. Almost every MCU film and show happens here, and it is the line the TVA protects.',
              'pt-BR': 'A linha do tempo principal, de Homem de Ferro a Vingadores: Guerras Secretas. Quase todo filme e série do MCU acontece aqui, e é a linha que a AVT protege.',
            },
            note: NOTE_616,
            posters: ['iron-man', 'avengers', 'endgame'],
            spoils: [],
          },
          {
            earth: 'tva',
            name: { en: 'The TVA, outside time', 'pt-BR': 'A AVT, fora do tempo' },
            studio: { en: 'Marvel Studios', 'pt-BR': 'Marvel Studios' },
            blurb: {
              en: 'The Time Variance Authority sits outside the flow of time, watching the Sacred Timeline and pruning its variants. Loki is brought here in his first season, and both seasons stay close to it.',
              'pt-BR': 'A Autoridade de Variância Temporal fica fora do fluxo do tempo, vigiando a Linha do Tempo Sagrada e podando suas variantes. Loki é trazido para cá na primeira temporada, e as duas temporadas ficam perto dela.',
            },
            chars: ['loki', 'mobius', 'sylvie', 'he-who-remains'],
            posters: ['loki-s1', 'loki-s2'],
            // Sylvie and He Who Remains are reveals of the first season.
            spoils: ['loki-s1'],
            charsFirst: ['loki', 'mobius'],
          },
          {
            earth: 'whatif',
            name: { en: 'What If…?, the branches', 'pt-BR': 'What If…?, as ramificações' },
            studio: { en: 'Marvel Studios Animation', 'pt-BR': 'Marvel Studios Animation' },
            blurb: {
              en: 'Branches of the multiverse, watched by the Watcher. Each story changes one moment and follows where it leads: Peggy Carter takes the serum, a virus turns heroes into zombies.',
              'pt-BR': 'Ramificações do multiverso, observadas pelo Vigia. Cada história muda um momento e segue aonde ele leva: Peggy Carter toma o soro, um vírus transforma heróis em zumbis.',
            },
            chars: ['captain-carter', 'scott', 'hope', 'watcher'],
            posters: ['what-if', 'what-if-s2', 'marvel-zombies'],
            spoils: [],
          },
          {
            earth: '828',
            studio: { en: 'Marvel Studios', 'pt-BR': 'Marvel Studios' },
            blurb: {
              en: 'The Fantastic Four’s Earth, a retro-futurist 1960s outside the Sacred Timeline. A post-credits scene in Thunderbolts* shows their ship arriving at Earth-616.',
              'pt-BR': 'A Terra do Quarteto Fantástico, uns anos 1960 retrofuturistas fora da Linha do Tempo Sagrada. Uma cena pós-créditos de *Os Novos Vingadores mostra a nave deles chegando à Terra-616.',
            },
            chars: ['reed', 'sue', 'johnny', 'ben'],
            posters: ['fantastic-four'],
            spoils: ['thunderbolts'],
            blurbFirst: {
              en: 'The Fantastic Four’s Earth, a retro-futurist 1960s outside the Sacred Timeline.',
              'pt-BR': 'A Terra do Quarteto Fantástico, uns anos 1960 retrofuturistas fora da Linha do Tempo Sagrada.',
            },
          },
          {
            earth: '10005',
            studio: { en: '20th Century Fox, then Marvel Studios', 'pt-BR': '20th Century Fox, depois Marvel Studios' },
            films: {
              en: 'Fox’s X-Men films are set here too, from X-Men (2000) to The New Mutants (2020), Deadpool and Logan among them. They’re listed under Outside the MCU.',
              'pt-BR': 'Os filmes dos X-Men da Fox também se passam aqui, de X-Men: O Filme (2000) a Os Novos Mutantes (2020), entre eles Deadpool e Logan. Eles estão em Fora do MCU.',
            },
            blurb: {
              en: 'The Earth of Fox’s X-Men films, named on screen in Deadpool & Wolverine. A rogue TVA agent wants to speed up its end, and Wade Wilson goes as far as the Void to save it. In the Encore cut of Avengers: Endgame, a TVA screen shows red lines between it and Earth-1127.',
              'pt-BR': 'A Terra dos filmes dos X-Men da Fox, nomeada na tela em Deadpool & Wolverine. Um agente rebelde da AVT quer apressar o fim dela, e Wade Wilson vai até o Vazio para salvá-la. Na versão Encore de Vingadores: Ultimato, uma tela da AVT mostra linhas vermelhas entre ela e a Terra-1127.',
            },
            chars: ['deadpool', 'wolverine', 'gambit'],
            posters: ['deadpool-3'],
            spoils: ['deadpool-3', 'endgame'],
            blurbFirst: {
              en: 'The Earth of Fox’s X-Men films, named on screen in Deadpool & Wolverine, where the TVA comes for Wade Wilson.',
              'pt-BR': 'A Terra dos filmes dos X-Men da Fox, nomeada na tela em Deadpool & Wolverine, onde a AVT vem buscar Wade Wilson.',
            },
            // Gambit is a cameo.
            charsFirst: ['deadpool', 'wolverine'],
          },
          {
            earth: '86445',
            studio: { en: 'Marvel Studios Animation', 'pt-BR': 'Marvel Studios Animation' },
            blurb: {
              en: 'An animated Earth where Norman Osborn, not Tony Stark, mentors Peter Parker. Season 2 arrives January 13, 2027.',
              'pt-BR': 'Uma Terra animada onde Norman Osborn, e não Tony Stark, é o mentor de Peter Parker. A 2ª temporada chega em 13 de janeiro de 2027.',
            },
            chars: ['peter', 'tony', 'strange', 'ross'],
            posters: ['friendly-spidey', 'friendly-spidey-s2'],
            spoils: [],
          },
        ] },
      ],
    },
    {
      title: { en: 'Earths seen only in passing', 'pt-BR': 'Terras vistas só de passagem' },
      // The Illuminati's fate, The Marvels' ending, No Way Home's visitors, the
      // Encore cut's TVA screen.
      spoils: ['multiverse-madness', 'marvels', 'no-way-home', 'endgame'],
      summaryFirst: {
        en: 'A few more Earths turn up only inside other stories, when MCU characters visit them or people from them cross over, and some are only seen on a TVA screen.',
        'pt-BR': 'Mais algumas Terras só aparecem dentro de outras histórias, quando personagens do MCU as visitam ou gente de lá atravessa, e algumas só são vistas numa tela da AVT.',
      },
      blocks: [
        { p: {
          en: 'Some Earths only turn up inside another Earth’s story. MCU characters spend part of a film there, or people from there come to the Sacred Timeline. Some are only seen on a TVA screen. No MCU film or show is set on them.',
          'pt-BR': 'Algumas Terras só aparecem dentro da história de outra Terra. Personagens do MCU passam parte de um filme nelas, ou pessoas de lá vêm para a Linha do Tempo Sagrada. Algumas só são vistas numa tela da AVT. Nenhum filme ou série do MCU se passa nelas.',
        } },
        { groups: [
          {
            title: { en: 'Visited by MCU characters', 'pt-BR': 'Visitadas por personagens do MCU' },
            sub: { en: 'MCU characters spend part of a film on these Earths.', 'pt-BR': 'Personagens do MCU passam parte de um filme nestas Terras.' },
            items: [
              {
                earth: '838', how: 'visited', seenIn: 'multiverse-madness', chars: ['strange'],
                blurb: {
                  en: 'Doctor Strange and America Chavez spend much of the film here. On this Earth the Illuminati, not the Avengers, stopped Thanos, and most of them fall to the Scarlet Witch.',
                  'pt-BR': 'Doutor Estranho e America Chavez passam boa parte do filme aqui. Nesta Terra foram os Illuminati, e não os Vingadores, que pararam Thanos, e a maioria deles cai diante da Feiticeira Escarlate.',
                },
                spoils: ['multiverse-madness'],
                blurbFirst: {
                  en: 'Doctor Strange and America Chavez spend much of the film here, on an Earth whose history went another way.',
                  'pt-BR': 'Doutor Estranho e America Chavez passam boa parte do filme aqui, numa Terra cuja história seguiu outro caminho.',
                },
              },
              {
                earth: 'xmen', how: 'visited', seenIn: 'marvels', chars: ['monica', 'beast'],
                name: { en: 'An X-Men Earth, unnumbered', 'pt-BR': 'Uma Terra dos X-Men, sem número' },
                blurb: {
                  en: 'The Marvels ends here: Monica Rambeau wakes up on an Earth where the X-Men are real, beside Beast. The film doesn’t give it a number.',
                  'pt-BR': 'As Marvels termina aqui: Monica Rambeau acorda numa Terra onde os X-Men existem, ao lado do Fera. O filme não dá um número a ela.',
                },
                spoils: ['marvels'],
                nameFirst: { en: 'One more Earth, in The Marvels', 'pt-BR': 'Mais uma Terra, em As Marvels' },
                blurbFirst: {
                  en: 'The Marvels reaches one more Earth. Which one, and who lives there, is best left to the film.',
                  'pt-BR': 'As Marvels chega a mais uma Terra. Qual é, e quem vive lá, é melhor deixar para o filme.',
                },
                charsFirst: ['monica'],
              },
            ],
          },
          {
            title: { en: 'Visitors to the Sacred Timeline', 'pt-BR': 'Visitantes da Linha do Tempo Sagrada' },
            sub: { en: 'People from these Earths come to the Sacred Timeline. Their own Earth is never shown.', 'pt-BR': 'Pessoas destas Terras vêm para a Linha do Tempo Sagrada. A Terra delas nunca aparece.' },
            // Who the visitors are is the spoiler, so First watch shows the
            // group's heading and this line only.
            spoils: ['no-way-home'],
            oneMore: { en: 'a clip and two Earths', 'pt-BR': 'um vídeo e duas Terras' },
            clip: { id: 'multiverse-rooftop', caption: {
              en: 'Spider-Man: No Way Home. Peter Parker meets two more Peter Parkers.',
              'pt-BR': 'Homem-Aranha: Sem Volta para Casa. Peter Parker encontra mais dois Peter Parkers.',
            } },
            subFirst: { en: 'No Way Home brings visitors from other Earths onto the Sacred Timeline. Who they are is the film’s to tell.', 'pt-BR': 'Sem Volta para Casa traz visitantes de outras Terras para a Linha do Tempo Sagrada. Quem eles são, o filme conta.' },
            items: [
              {
                earth: '96283', how: 'visitors', seenIn: 'no-way-home', chars: ['peter-raimi'],
                blurb: {
                  en: 'Tobey Maguire’s Spider-Man. He crosses into No Way Home along with his old enemies Doctor Octopus, the Green Goblin and Sandman.',
                  'pt-BR': 'O Homem-Aranha de Tobey Maguire. Ele atravessa para Sem Volta para Casa junto com seus velhos inimigos Doutor Octopus, Duende Verde e Homem-Areia.',
                },
              },
              {
                earth: '120703', how: 'visitors', seenIn: 'no-way-home', chars: ['peter-webb'],
                blurb: {
                  en: 'Andrew Garfield’s Spider-Man, also pulled into No Way Home, with Electro and the Lizard.',
                  'pt-BR': 'O Homem-Aranha de Andrew Garfield, também puxado para Sem Volta para Casa, com Electro e o Lagarto.',
                },
              },
            ],
          },
          {
            title: { en: 'Seen on a TVA screen', 'pt-BR': 'Vista numa tela da AVT' },
            sub: { en: 'Shown on a screen at the TVA, never visited on screen.', 'pt-BR': 'Mostrada numa tela da AVT, nunca visitada na tela.' },
            items: [
              {
                earth: '1127', how: 'screen', seenIn: 'endgame',
                seenNote: { en: '(Encore cut)', 'pt-BR': '(versão Encore)' },
                blurb: {
                  en: 'A new TVA scene in the Encore cut of Avengers: Endgame shows it on a screen beside Earth-10005, with red lines between the two Earths and the warning “Missiles detected”.',
                  'pt-BR': 'Uma nova cena da AVT na versão Encore de Vingadores: Ultimato a mostra numa tela ao lado da Terra-10005, com linhas vermelhas entre as duas Terras e o aviso “Mísseis detectados”.',
                },
                spoils: ['endgame'],
                blurbFirst: {
                  en: 'A new TVA scene in the Encore cut of Avengers: Endgame shows this Earth on a screen.',
                  'pt-BR': 'Uma nova cena da AVT na versão Encore de Vingadores: Ultimato mostra esta Terra numa tela.',
                },
              },
            ],
          },
        ] },
        // Where to read about the rest, right after the Earths seen in passing
        // (Andre, 2026-12-28: "a promo banner after chapter 3 on this new
        // Multiverse page, to promote the every earth explainer"). None of the
        // posters repeats the complete guide's banner at the end.
        { banner: 'marvels-earths', posters: ['logan', 'across-the-spider-verse', 'avengers', 'loki-s1', 'deadpool-3', 'what-if'] },
      ],
    },
    {
      title: { en: 'What can end a universe', 'pt-BR': 'O que pode acabar com um universo' },
      // Each way is its own film's or season's to give away; First watch names
      // the title and keeps the way.
      spoils: ['multiverse-madness', 'deadpool-3', 'what-if', 'loki-s1'],
      blocks: [
        { p: {
          en: 'A universe isn’t safe just because it exists. The MCU keeps finding ways to lose one.',
          'pt-BR': 'Um universo não está a salvo só porque existe. O MCU vive encontrando maneiras de perder um.',
        } },
        { profiles: [
          { id: 'incursion', picture: 'multiverse-incursion.jpg', needs: ['multiverse-madness'], spoils: [], facts: [],
            wait: { name: { en: 'One way, in Doctor Strange in the Multiverse of Madness', 'pt-BR': 'Uma maneira, em Doutor Estranho no Multiverso da Loucura' } },
            name: { en: 'Two universes collide', 'pt-BR': 'Dois universos colidem' },
            by: { en: 'Doctor Strange in the Multiverse of Madness', 'pt-BR': 'Doutor Estranho no Multiverso da Loucura' },
            text: {
              en: 'When the boundary between two universes wears away, they run into each other, and one or both are destroyed. That’s an incursion. People cause them, by crossing over and interfering. The film has three, and a different Doctor Strange is behind each.',
              'pt-BR': 'Quando a fronteira entre dois universos se desgasta, eles se chocam, e um deles ou os dois são destruídos. Isso é uma incursão. Quem as causa são as pessoas, ao atravessar e interferir. O filme tem três, e por trás de cada uma há um Doutor Estranho diferente.',
            } },
          { id: 'anchor', picture: 'multiverse-anchor.jpg', needs: ['deadpool-3'], spoils: [], facts: [],
            wait: { name: { en: 'Another, in Deadpool & Wolverine', 'pt-BR': 'Outra, em Deadpool & Wolverine' } },
            name: { en: 'It loses the person holding it together', 'pt-BR': 'Ele perde a pessoa que o sustenta' },
            by: { en: 'Deadpool & Wolverine', 'pt-BR': 'Deadpool & Wolverine' },
            text: {
              en: 'A TVA agent named Paradox tells Wade Wilson about anchor beings, people so important that their universe fades once they die. In Wade’s, it was Logan. The fading is slow, so Paradox wants to speed it up.',
              'pt-BR': 'Um agente da AVT chamado Paradox conta a Wade Wilson sobre os seres âncora, pessoas tão importantes que o universo delas começa a se apagar quando elas morrem. No de Wade, era Logan. O fim é lento, então Paradox quer apressá-lo.',
            } },
          { id: 'from-inside', picture: 'multiverse-what-if.jpg', needs: ['what-if'], spoils: [], facts: [],
            wait: { name: { en: 'Another, in What If…?', 'pt-BR': 'Outra, em What If…?' }, note: { en: 'Opens once you mark season 1 as Seen.', 'pt-BR': 'Abre quando você marcar a 1ª temporada como vista.' } },
            name: { en: 'Someone breaks it from inside', 'pt-BR': 'Alguém o quebra por dentro' },
            by: { en: 'What If…? season 1', 'pt-BR': 'What If…?, temporada 1' },
            text: {
              en: 'Doctor Strange can’t accept Christine Palmer’s death and keeps trying to undo it. When he finally does, he breaks time, and his whole universe goes with it.',
              'pt-BR': 'O Doutor Estranho não aceita a morte de Christine Palmer e continua tentando desfazê-la. Quando enfim consegue, ele quebra o tempo, e o universo inteiro vai junto.',
            } },
          { id: 'erased', picture: 'multiverse-pruned.jpg', needs: ['loki-s1'], spoils: [], facts: [],
            wait: { name: { en: 'Another, in Loki', 'pt-BR': 'Outra, em Loki' }, note: { en: 'Opens once you mark season 1 as Seen.', 'pt-BR': 'Abre quando você marcar a 1ª temporada como vista.' } },
            name: { en: 'The TVA erases it', 'pt-BR': 'A AVT o apaga' },
            by: { en: 'Loki, season 1', 'pt-BR': 'Loki, temporada 1' },
            text: {
              en: 'For most of the TVA’s history, a new branch was erased soon after it began. Whoever and whatever it pruned went to the Void, at the end of time.',
              'pt-BR': 'Durante a maior parte da história da AVT, uma nova ramificação era apagada pouco depois de começar. Tudo e todos que ela podava iam para o Vazio, no fim dos tempos.',
            } },
        ] },
        // Its ending, so it stays folded until it's Seen, in Rewatching too.
        { profiles: [
          { id: 'doom', picture: 'magic-doom.jpg', spoils: [], facts: [],
            name: { en: 'Doctor Doom ends the rest', 'pt-BR': 'O Doutor Destino acaba com o resto' },
            by: { en: 'Avengers: Doomsday', 'pt-BR': 'Vingadores: Doutor Destino' },
            text: {
              en: 'Doctor Doom brings the multiverse down. Universes keep colliding until only Earth-616 and Earth-828 are left, and when those two meet, he turns what remains into one place: Battleworld.',
              'pt-BR': 'O Doutor Destino derruba o multiverso. Os universos vão colidindo até restarem só a Terra-616 e a Terra-828, e, quando as duas se encontram, ele transforma o que sobra em um só lugar: o Battleworld.',
            } },
        ], until: ['doomsday'] },
        { held: {
          name: { en: 'One more, in Avengers: Doomsday', 'pt-BR': 'Mais uma, em Vingadores: Doutor Destino' },
          nameFirst: { en: 'The last one, in Avengers: Doomsday', 'pt-BR': 'A última, em Vingadores: Doutor Destino' },
          note: { en: 'This one stays folded, so it doesn’t give the film away. It opens once you mark it as Seen.', 'pt-BR': 'Esta fica fechada, para não entregar o filme. Ela abre quando você marcar como visto.' },
        }, until: ['doomsday'] },
      ],
    },
    {
      title: { en: 'Where to start', 'pt-BR': 'Por onde começar' },
      // Its stops carry their own spoils.
      spoils: [],
      blocks: [
        { p: {
          en: 'Four films and shows take you into the Multiverse. Watch them in this order and the rest of the era makes sense.',
          'pt-BR': 'Quatro filmes e séries levam você para dentro do Multiverso. Assista nesta ordem e o resto da era faz sentido.',
        } },
        { stops: [
          { title: 'loki-s1', why: { en: 'Where the timeline branches.', 'pt-BR': 'Onde a linha do tempo se ramifica.' }, spoils: [] },
          { title: 'what-if', why: { en: 'The branches, one moment at a time.', 'pt-BR': 'As ramificações, um momento de cada vez.' }, spoils: [] },
          { title: 'no-way-home', why: { en: 'Two other Spider-Men come to visit.', 'pt-BR': 'Dois outros Homens-Aranha vêm visitar.' },
            whyFirst: { en: 'Peter asks Doctor Strange for help, and other universes answer.', 'pt-BR': 'Peter pede ajuda ao Doutor Estranho, e outros universos respondem.' }, spoils: ['no-way-home'] },
          { title: 'multiverse-madness', why: { en: 'Strange walks into Earth-838.', 'pt-BR': 'Strange entra na Terra-838.' }, spoils: [] },
        ] },
      ],
    },
    {
      title: { en: 'Outside the MCU', 'pt-BR': 'Fora do MCU' },
      // Facts only: which crossing happens where is the titles' to tell
      // (V6 orchestrator, 2026-12-17, after Beyond MCU Round 2).
      spoils: [],
      blocks: [
        { p: {
          en: 'The MCU, the Marvel Cinematic Universe, is the shared story Marvel Studios began with Iron Man in 2008: the films and series that follow one continuity. Those are the 99 titles this explainer counts.',
          'pt-BR': 'O MCU, o Universo Cinematográfico Marvel, é a história compartilhada que a Marvel Studios começou com Homem de Ferro em 2008: os filmes e as séries que seguem uma só continuidade. São os 99 títulos que este explicativo conta.',
        } },
        // "Three" is typed: the studio lines the filter below keeps (ship-batch,
        // "Counts in copy").
        { p: {
          en: 'Marvel characters also star in films and series other studios made. Three of those studio lines come up in this explainer. They aren’t part of the MCU.',
          'pt-BR': 'Personagens da Marvel também estrelam filmes e séries feitos por outros estúdios. Três dessas linhas de estúdio aparecem neste explicativo. Elas não fazem parte do MCU.',
        } },
        // Only the lines this explainer names. Blade, Daredevil, Elektra and
        // Fantastic Four (2005) would point at Deadpool & Wolverine's cameos
        // (Beyond MCU's overlap review, Andre: "Apply all").
        { outside: OUTSIDE_MCU.filter((f) => f.line === 'fox-x-men' || f.line === 'sony-spider-man' || f.line === 'sony-animation') },
      ],
    },
  ],
};

// Every Spider-Man in the MCU (Notion "In depth: Every Spider-Man in the MCU",
// V6 Batch 18). Board: Explorations "✅ Every Spider-Man · approved", Figma
// version "Every Spider-Man · approved 2026-12-15". The hero index is the
// approved Option C: Peter's 11 films and shows. Told person by person since
// Round 4 (Explorations "29 · Every Spider-Man", 1700:10805, approved with its
// words 2026-12-28; pt approved the same day).
const APPEARS: Loc = { en: 'Appears in', 'pt-BR': 'Aparece em' };
const CHANGED: Loc = { en: 'What changed', 'pt-BR': 'O que mudou' };
const WEBS: Loc = { en: 'Webs', 'pt-BR': 'Teias' };
const THE_WAY: Loc = { en: 'Shows him the way', 'pt-BR': 'Quem mostra o caminho' };
const FOLLOW: Loc = { en: 'Follow him here', 'pt-BR': 'Vêm atrás dele' };
const OWN_FILMS: Loc = { en: 'His own films, outside the MCU', 'pt-BR': 'Os filmes dele, fora do MCU' };
const BUILT_THEM: Loc = { en: 'Web-shooters he built himself', 'pt-BR': 'Lançadores de teia que ele mesmo construiu' };
const THAMES: Loc = { en: 'Voiced by Hudson Thames', 'pt-BR': 'Voz de Hudson Thames' };

export const SPIDER_MAN: Explainer = {
  id: 'every-spider-man',
  wide: { file: 'wide-spider', y: 75 },
  published: '2026-12-15',
  updated: '2026-12-28',
  minutes: 7,
  title: { en: 'Every Spider-Man in the MCU', 'pt-BR': 'Todos os Homens-Aranha do MCU' },
  intro: {
    en: 'Peter Parker is Spider-Man on more than one Earth. The MCU follows three of them in films and shows of their own, and two more come to visit in Spider-Man: No Way Home. Here is who each one is, and where to meet him.',
    'pt-BR': 'Peter Parker é o Homem-Aranha em mais de uma Terra. O MCU acompanha três deles em filmes e séries próprios, e mais dois vêm visitar em Homem-Aranha: Sem Volta para Casa. Aqui está quem é cada um, e onde encontrá-lo.',
  },
  introFirst: {
    en: 'Peter Parker is Spider-Man on more than one Earth. The MCU follows three of them in films and shows of their own. Here is who each one is, and where to meet him.',
    'pt-BR': 'Peter Parker é o Homem-Aranha em mais de uma Terra. O MCU acompanha três deles em filmes e séries próprios. Aqui está quem é cada um, e onde encontrá-lo.',
  },
  introSpoils: ['no-way-home'],
  dek: {
    en: 'Five Peter Parkers, and the Earths they swing through.',
    'pt-BR': 'Cinco Peter Parkers, e as Terras por onde eles se balançam.',
  },
  dekFirst: {
    en: 'Every Peter Parker, and the Earths they swing through.',
    'pt-BR': 'Todos os Peter Parkers, e as Terras por onde eles se balançam.',
  },
  dekSpoils: ['no-way-home'],
  promo: {
    en: 'Five Peter Parkers and the Earths they swing through, plus the Spider-People outside the MCU, like Miles and Gwen.',
    'pt-BR': 'Cinco Peter Parkers e as Terras por onde eles se balançam, além das Pessoas-Aranha fora do MCU, como Miles e Gwen.',
  },
  promoFirst: {
    en: 'Every Peter Parker and the Earths they swing through, plus the Spider-People outside the MCU, like Miles and Gwen.',
    'pt-BR': 'Todos os Peter Parkers e as Terras por onde eles se balançam, além das Pessoas-Aranha fora do MCU, como Miles e Gwen.',
  },
  promoSpoils: ['no-way-home'],
  art: ['homecoming', 'no-way-home', 'friendly-spidey'],
  index: [
    { earth: '616', poster: 'homecoming' },
    { earth: 'whatif', poster: 'what-if' },
    { earth: '86445', poster: 'friendly-spidey' },
  ],
  spineNotes: [],
  sagas: [],
  subject: { char: 'peter', name: { en: 'Peter', 'pt-BR': 'Peter' }, noIndex: true },
  // Friendly Neighborhood's portal is a small part of the page, so the
  // Spoilers card names the two that matter most first.
  notice: ['no-way-home', 'what-if'],
  // Explorations "✅ 35 · Spider-Man actor photos", the approved board
  // (Andre, 2026-12-17). The two Sony Peters are No Way Home's to show.
  who: {
    title: { en: 'The five Peters', 'pt-BR': 'Os cinco Peters' },
    titleFirst: { en: 'The Peters', 'pt-BR': 'Os Peters' },
    cards: [
      { at: 'holland', name: 'Tom Holland', earth: '616', card: 'card-holland.jpg' },
      { at: 'zombie-hunter', name: 'Hudson Thames', earth: 'whatif', card: 'card-zombie-hunter.jpg', role: 'voice' },
      { at: 'earth-86445', name: 'Hudson Thames', earth: '86445', card: 'card-earth-86445.jpg', role: 'voice' },
      { at: 'maguire', name: 'Tobey Maguire', earth: '96283', card: 'card-maguire.jpg', spoils: ['no-way-home'] },
      { at: 'garfield', name: 'Andrew Garfield', earth: '120703', card: 'card-garfield.jpg', spoils: ['no-way-home'] },
    ],
    held: {
      name: { en: 'And more', 'pt-BR': 'Tem mais' },
      note: { en: 'Hidden in First watch', 'pt-BR': 'Ocultos no Primeira vez' },
      body: {
        en: 'Shown here once you’ve seen Spider-Man: No Way Home.',
        'pt-BR': 'Aparece aqui depois que você assistir a Homem-Aranha: Sem Volta para Casa.',
      },
    },
  },
  chapters: [
    {
      title: { en: 'One name, five Peter Parkers', 'pt-BR': 'Um nome, cinco Peter Parkers' },
      // The two Sony Spider-Men in No Way Home, in the heading too. Its
      // paragraphs carry their own First watch words, so it has no summary.
      spoils: ['no-way-home'],
      titleFirst: { en: 'One name, many Peter Parkers', 'pt-BR': 'Um nome, muitos Peter Parkers' },
      blocks: [
        { p: {
          en: 'Spider-Man joins the MCU in Captain America: Civil War, in 2016, after Sony Pictures, which holds his film rights, agreed to share him with Marvel Studios. Since then the MCU has met five Peter Parkers. Three have films and shows of their own.',
          'pt-BR': 'O Homem-Aranha chega ao MCU em Capitão América: Guerra Civil, em 2016, depois que a Sony Pictures, dona dos direitos dele no cinema, aceitou dividi-lo com a Marvel Studios. Desde então o MCU já conheceu cinco Peter Parkers. Três têm filmes e séries próprios.',
        }, pFirst: {
          en: 'Spider-Man joins the MCU in Captain America: Civil War, in 2016, after Sony Pictures, which holds his film rights, agreed to share him with Marvel Studios. Three Peter Parkers have films and shows of their own.',
          'pt-BR': 'O Homem-Aranha chega ao MCU em Capitão América: Guerra Civil, em 2016, depois que a Sony Pictures, dona dos direitos dele no cinema, aceitou dividi-lo com a Marvel Studios. Três Peter Parkers têm filmes e séries próprios.',
        }, spoils: ['no-way-home'] },
        { p: {
          en: 'The other two come from Sony’s earlier films. Tobey Maguire’s and Andrew Garfield’s Spider-Men cross into Spider-Man: No Way Home.',
          'pt-BR': 'Os outros dois vêm dos filmes anteriores da Sony. Os Homens-Aranha de Tobey Maguire e de Andrew Garfield atravessam para Homem-Aranha: Sem Volta para Casa.',
        }, needs: ['no-way-home'] },
        { clip: 'spider-man-civil-war', caption: {
          en: 'Captain America: Civil War. Peter Parker’s first fight beside the Avengers.',
          'pt-BR': 'Capitão América: Guerra Civil. A primeira luta de Peter Parker ao lado dos Vingadores.',
        } },
        { quote: {
          en: 'Every one of them is Peter Parker. What changes is the Earth he lives on, and who shows him the way.',
          'pt-BR': 'Todos eles são Peter Parker. O que muda é a Terra onde ele vive, e quem lhe mostra o caminho.',
        }, spoils: [] },
        { aside: {
          title: { en: 'A note on names and numbers', 'pt-BR': 'Uma nota sobre nomes e números' },
          body: {
            en: 'All five are called Peter Parker on screen, so this explainer tells them apart by the actor who plays them, or by their Earth. Only Earth-616 has its number said on screen. The other Earths keep the numbers Marvel’s books or fan-run lists give them.',
            'pt-BR': 'Os cinco se chamam Peter Parker na tela, então este explicativo os diferencia pelo ator que os interpreta, ou pela Terra deles. Só a Terra-616 tem o número dito na tela. As outras Terras ficam com os números que os livros da Marvel ou as listas de fãs lhes dão.',
          },
          // "All five" counts No Way Home's visitors.
          bodyFirst: {
            en: 'Every Peter here is called Peter Parker on screen, so this explainer tells them apart by the actor who plays them, or by their Earth. Only Earth-616 has its number said on screen. The other Earths keep the numbers Marvel’s books or fan-run lists give them.',
            'pt-BR': 'Todos os Peters daqui se chamam Peter Parker na tela, então este explicativo os diferencia pelo ator que os interpreta, ou pela Terra deles. Só a Terra-616 tem o número dito na tela. As outras Terras ficam com os números que os livros da Marvel ou as listas de fãs lhes dão.',
          },
        }, spoils: ['no-way-home'] },
      ],
    },
    {
      title: { en: 'The MCU’s own Spider-Men', 'pt-BR': 'Os Homens-Aranha do MCU' },
      // What each Peter gives away is on his own profile.
      spoils: [],
      blocks: [
        { p: {
          en: 'Three Peter Parkers have stories of their own in the MCU, 11 films and shows between them. Most belong to one of them: Tom Holland’s, on the Sacred Timeline.',
          'pt-BR': 'Três Peter Parkers têm histórias próprias no MCU, 11 filmes e séries entre eles. A maioria é de um deles: o de Tom Holland, na Linha do Tempo Sagrada.',
        } },
        { profiles: [
          { id: 'holland', picture: 'card-holland.jpg', earth: '616', char: 'peter',
            name: { en: 'Tom Holland’s Spider-Man', 'pt-BR': 'O Homem-Aranha de Tom Holland' }, by: { en: 'Tom Holland', 'pt-BR': 'Tom Holland' },
            // The spell, and Brand New Day "on his own", give No Way Home away.
            spoils: ['no-way-home'],
            text: {
              en: 'A teenager from Queens whom Tony Stark recruits in Captain America: Civil War. He fights beside the Avengers in Infinity War and Endgame. In No Way Home he asks Doctor Strange for a spell that opens the way to other Earths, and by the end nobody remembers Peter Parker. In Brand New Day he protects New York on his own.',
              'pt-BR': 'Um adolescente do Queens que Tony Stark recruta em Capitão América: Guerra Civil. Ele luta ao lado dos Vingadores em Guerra Infinita e Ultimato. Em Sem Volta para Casa, pede ao Doutor Estranho um feitiço que abre caminho para outras Terras e, no fim, ninguém se lembra de Peter Parker. Em Um Novo Dia, ele protege Nova York sozinho.',
            },
            textFirst: {
              en: 'A teenager from Queens whom Tony Stark recruits in Captain America: Civil War. He fights beside the Avengers in Infinity War and Endgame, takes a school trip to Europe in Far From Home, and asks Doctor Strange for help in No Way Home. Spider-Man: Brand New Day picks up his story from there.',
              'pt-BR': 'Um adolescente do Queens que Tony Stark recruta em Capitão América: Guerra Civil. Ele luta ao lado dos Vingadores em Guerra Infinita e Ultimato, faz uma viagem escolar pela Europa em Longe de Casa e, em Sem Volta para Casa, pede ajuda ao Doutor Estranho. Homem-Aranha: Um Novo Dia continua a história dele a partir daí.',
            },
            facts: [
              { label: THE_WAY, value: { en: 'Tony Stark', 'pt-BR': 'Tony Stark' } },
              { label: WEBS, value: BUILT_THEM },
            ],
            titles: [{ label: APPEARS, ids: ['civil-war', 'homecoming', 'infinity-war', 'endgame', 'far-from-home', 'no-way-home', 'brand-new-day'] }] },
          { id: 'zombie-hunter', picture: 'card-zombie-hunter.jpg', earth: 'whatif',
            name: { en: 'Peter Parker, zombie hunter', 'pt-BR': 'Peter Parker, caçador de zumbis' },
            nameFirst: { en: 'The Peter of What If…?', 'pt-BR': 'O Peter de What If…?' }, by: THAMES,
            // That he's still standing, and back in Marvel Zombies.
            spoils: ['what-if'],
            text: {
              en: 'In What If…? season 1, episode 5, a virus turns most of the Avengers into zombies, and Peter is one of the few heroes still standing. He sets out with the other survivors to find a cure. Marvel Zombies goes back to that world, and to him, years later.',
              'pt-BR': 'No episódio 5 da primeira temporada de What If…?, um vírus transforma a maioria dos Vingadores em zumbis, e Peter é um dos poucos heróis que continuam de pé. Ele parte com os outros sobreviventes em busca de uma cura. Marvel Zumbis volta a esse mundo, e a ele, anos depois.',
            },
            textFirst: {
              en: 'In What If…? season 1, episode 5, a virus spreads through the Avengers and turns heroes into zombies, and Peter is caught in the middle of it. Marvel Zombies goes back to that world years later.',
              'pt-BR': 'No episódio 5 da primeira temporada de What If…?, um vírus se espalha entre os Vingadores e transforma heróis em zumbis, e Peter fica no meio disso. Marvel Zumbis volta a esse mundo anos depois.',
            },
            facts: [{ label: CHANGED, hold: true, value: { en: 'Janet van Dyne brings a virus back from the Quantum Realm.', 'pt-BR': 'Janet van Dyne traz um vírus do Reino Quântico.' } }],
            titles: [{ label: APPEARS, ids: ['what-if', 'marvel-zombies'] }] },
          { id: 'earth-86445', picture: 'card-earth-86445.jpg', earth: '86445',
            name: { en: 'The Peter of Earth-86445', 'pt-BR': 'O Peter da Terra-86445' }, by: THAMES,
            // Where his spider comes from.
            spoils: ['friendly-spidey'],
            text: {
              en: 'Your Friendly Neighborhood Spider-Man follows his first year: a new school, new friends, an internship at Oscorp and his first fights. He crosses paths with Daredevil too. Season 2 arrives January 13, 2027.',
              'pt-BR': 'Seu Amigão da Vizinhança: Homem-Aranha acompanha o primeiro ano dele: escola nova, amigos novos, um estágio na Oscorp e as primeiras lutas. Ele também cruza com o Demolidor. A segunda temporada chega em 13 de janeiro de 2027.',
            },
            facts: [
              { label: CHANGED, hold: true, value: { en: 'The spider that bites him falls out of a portal Doctor Strange opened.', 'pt-BR': 'A aranha que o pica cai de um portal aberto pelo Doutor Estranho.' } },
              { label: THE_WAY, value: { en: 'Norman Osborn, not Tony Stark', 'pt-BR': 'Norman Osborn, e não Tony Stark' } },
              { label: WEBS, value: { en: 'Web-shooters, clumsy ones at first', 'pt-BR': 'Lançadores de teia, meio desajeitados no começo' } },
            ],
            titles: [{ label: APPEARS, ids: ['friendly-spidey', 'friendly-spidey-s2'] }] },
        ] },
        { aside: {
          title: { en: 'One voice, two Peters', 'pt-BR': 'Uma voz, dois Peters' },
          body: {
            en: 'Hudson Thames voices both animated Peter Parkers. They are still two different people: the zombie hunter lives in a branch of the What If…? multiverse, and the Peter of Earth-86445 has an Earth of his own.',
            'pt-BR': 'Hudson Thames dá voz aos dois Peter Parkers animados. Ainda assim, são duas pessoas diferentes: o caçador de zumbis vive numa ramificação do multiverso de What If…?, e o Peter da Terra-86445 tem uma Terra só dele.',
          },
          // The zombie hunter by name says he survives What If…?.
          bodyFirst: {
            en: 'Hudson Thames voices both animated Peter Parkers, the one in What If…? and the one in Your Friendly Neighborhood Spider-Man. They are still two different people: one lives in a branch of the What If…? multiverse, and the Peter of Earth-86445 has an Earth of his own.',
            'pt-BR': 'Hudson Thames dá voz aos dois Peter Parkers animados, o de What If…? e o de Seu Amigão da Vizinhança: Homem-Aranha. Ainda assim, são duas pessoas diferentes: um vive numa ramificação do multiverso de What If…?, e o Peter da Terra-86445 tem uma Terra só dele.',
          },
        }, spoils: ['what-if'] },
      ],
    },
    {
      title: { en: 'Spider-Men who come to visit', 'pt-BR': 'Homens-Aranha que vêm visitar' },
      // The heading says more Spider-Men turn up, which is No Way Home's.
      spoils: ['no-way-home'],
      titleFirst: { en: 'Other Earths, in passing', 'pt-BR': 'Outras Terras, de passagem' },
      row: { en: 'Who comes to visit', 'pt-BR': 'Quem vem visitar' },
      blocks: [
        { p: {
          en: 'Two more Spider-Men turn up inside Tom Holland’s story. A spell gone wrong in No Way Home pulls them onto the Sacred Timeline, along with enemies from their own films.',
          'pt-BR': 'Mais dois Homens-Aranha aparecem dentro da história de Tom Holland. Um feitiço que dá errado em Sem Volta para Casa os puxa para a Linha do Tempo Sagrada, junto com inimigos dos filmes deles.',
        }, pFirst: {
          en: 'Other Earths the MCU only brushes past.',
          'pt-BR': 'Outras Terras por onde o MCU só passa de raspão.',
        }, spoils: ['no-way-home'] },
        { clip: 'spider-man-three', needs: ['no-way-home'], caption: {
          en: 'Spider-Man: No Way Home. Three Peter Parkers fight side by side.',
          'pt-BR': 'Homem-Aranha: Sem Volta para Casa. Três Peter Parkers lutam lado a lado.',
        } },
        { profiles: [
          { id: 'maguire', picture: 'card-maguire.jpg', earth: '96283', char: 'peter-raimi',
            name: { en: 'Tobey Maguire’s Spider-Man', 'pt-BR': 'O Homem-Aranha de Tobey Maguire' }, by: { en: 'Tobey Maguire', 'pt-BR': 'Tobey Maguire' },
            needs: ['no-way-home'], spoils: [],
            text: {
              en: 'The Peter of Sam Raimi’s three films. He’s older now than in his last one, and still Spider-Man.',
              'pt-BR': 'O Peter dos três filmes de Sam Raimi. Está mais velho do que no último deles, e continua sendo o Homem-Aranha.',
            },
            facts: [
              { label: WEBS, value: { en: 'They come out of his wrists', 'pt-BR': 'Saem dos próprios pulsos' } },
              { label: FOLLOW, value: { en: 'Doctor Octopus, the Green Goblin and Sandman', 'pt-BR': 'Doutor Octopus, Duende Verde e Homem-Areia' } },
            ],
            titles: [{ label: APPEARS, ids: ['no-way-home'] }, { label: OWN_FILMS, ids: ['spider-man-2002', 'spider-man-2', 'spider-man-3'] }] },
          { id: 'garfield', picture: 'card-garfield.jpg', earth: '120703', char: 'peter-webb',
            name: { en: 'Andrew Garfield’s Spider-Man', 'pt-BR': 'O Homem-Aranha de Andrew Garfield' }, by: { en: 'Andrew Garfield', 'pt-BR': 'Andrew Garfield' },
            needs: ['no-way-home'], spoils: [],
            text: {
              en: 'The Peter of Marc Webb’s two films. He couldn’t save Gwen Stacy. In No Way Home, he saves MJ.',
              'pt-BR': 'O Peter dos dois filmes de Marc Webb. Ele não conseguiu salvar Gwen Stacy. Em Sem Volta para Casa, salva MJ.',
            },
            facts: [
              { label: WEBS, value: BUILT_THEM },
              { label: FOLLOW, value: { en: 'Electro and the Lizard', 'pt-BR': 'Electro e o Lagarto' } },
            ],
            titles: [{ label: APPEARS, ids: ['no-way-home'] }, { label: OWN_FILMS, ids: ['amazing-spider-man', 'amazing-spider-man-2'] }] },
        ] },
      ],
    },
    {
      title: { en: 'Spider-People outside the MCU', 'pt-BR': 'Pessoas-Aranha fora do MCU' },
      // Facts only: which crossing happens where is the titles' to tell
      // (V6 orchestrator, 2026-12-17, after Beyond MCU Round 2).
      spoils: [],
      blocks: [
        { p: {
          en: 'Sony’s other Spider-Man films and series tell their own stories, and none of them is part of the MCU. Here are seven more people who wear the mask in them. Marvel’s Earths has each of their worlds.',
          'pt-BR': 'Os outros filmes e séries do Homem-Aranha da Sony contam as próprias histórias, e nenhum deles faz parte do MCU. Aqui estão mais sete pessoas que usam a máscara neles. O guia das Terras da Marvel mostra o mundo de cada uma.',
        }, link: { explainer: 'marvels-earths', text: { en: 'Marvel’s Earths', 'pt-BR': 'Terras da Marvel' } } },
        { earthPeople: [
          { earth: '1610', name: 'Miles Morales', picture: '1610.jpg', from: { en: 'Earth-1610 · Brooklyn', 'pt-BR': 'Terra-1610 · Brooklyn' } },
          { earth: '65', name: 'Gwen Stacy', picture: '65.jpg', from: { en: 'Earth-65', 'pt-BR': 'Terra-65' } },
          { earth: '616b', name: 'Peter B. Parker', picture: '616b.jpg', from: { en: 'Earth-616B', 'pt-BR': 'Terra-616B' } },
          { earth: '928', name: 'Miguel O’Hara', picture: '928.jpg', from: { en: 'Earth-928 · Nueva York', 'pt-BR': 'Terra-928 · Nueva York' } },
          { earth: '50101', name: 'Pavitr Prabhakar', picture: '50101.jpg', from: { en: 'Earth-50101 · Mumbattan', 'pt-BR': 'Terra-50101 · Mumbattan' } },
          { earth: '138', name: 'Hobie Brown', picture: '138.jpg', from: { en: 'Earth-138 · London', 'pt-BR': 'Terra-138 · Londres' } },
          { earth: '62533', name: 'Ben Reilly', picture: '62533.jpg', from: { en: 'Earth-62533 · 1930s', 'pt-BR': 'Terra-62533 · Anos 1930' } },
        ] },
        // Sony's own Spider-Man films and the Spider-Verse, as one grid.
        { outside: OUTSIDE_MCU.filter((f) => f.kind === 'film' && (f.line === 'sony-spider-man' || f.line === 'sony-animation')),
          title: { en: 'Marvel films outside the MCU', 'pt-BR': 'Filmes da Marvel fora do MCU' } },
      ],
    },
    {
      title: { en: 'Where to start', 'pt-BR': 'Por onde começar' },
      // Its stops carry their own spoils.
      spoils: [],
      blocks: [
        { p: {
          en: 'Start with these four films and shows: Tom Holland’s Peter first, then the Peter of Earth-86445. Watch them in this order and you’re ready for Season 2. For Tom Holland’s whole story, the Spider-Man guide has all seven of his films.',
          'pt-BR': 'Comece por estes quatro filmes e séries: primeiro o Peter de Tom Holland, depois o Peter da Terra-86445. Assista nesta ordem e você estará pronto para a segunda temporada. Para a história inteira de Tom Holland, o guia do Homem-Aranha tem os sete filmes dele.',
        } },
        { stops: [
          { title: 'homecoming', why: { en: 'Tom Holland’s Peter, in his first film of his own.', 'pt-BR': 'O Peter de Tom Holland, no primeiro filme só dele.' }, spoils: [] },
          { title: 'no-way-home', why: { en: 'Three Spider-Men meet on the Sacred Timeline.', 'pt-BR': 'Três Homens-Aranha se encontram na Linha do Tempo Sagrada.' },
            whyFirst: { en: 'A spell goes wrong, and other universes reach Peter.', 'pt-BR': 'Um feitiço dá errado, e outros universos chegam até Peter.' }, spoils: ['no-way-home'] },
          { title: 'brand-new-day', why: { en: 'Where Holland’s Peter stands now.', 'pt-BR': 'Onde o Peter de Holland está agora.' }, spoils: [] },
          { title: 'friendly-spidey', why: { en: 'Another Earth’s Peter, before Season 2.', 'pt-BR': 'O Peter de outra Terra, antes da segunda temporada.' }, spoils: [] },
        ] },
      ],
    },
  ],
};

/** Every explainer, newest first; the Guides page lists them all. */
/** The complete guide to every Marvel film and series (Notion "The Complete
 *  Guide: build", the approved board "✅ The Complete Guide", 1130:37112): the
 *  MCU first, then every studio line outside it. Its counts are typed from the
 *  catalog (99) and Marvel on screen: Works (78 in 12 lines, 2026-12-28):
 *  recheck them whenever either changes. */
export const COMPLETE: Explainer = {
  // Renamed from complete-guide before anyone used it (Andre, 2026-12-17:
  // "I have a feeling we'll have other 'complete guides'"; "no one knows
  // about this page yet"). Google had been sent the old addresses, so
  // middleware.ts redirects them (2026-12-21). Permanent from here on.
  id: 'every-marvel-film-and-series',
  wide: { file: 'wide-guide', y: 20 },
  published: '2026-12-17',
  minutes: 10,
  title: { en: 'The complete guide to every Marvel film and series', 'pt-BR': 'O guia completo de todos os filmes e séries da Marvel' },
  intro: {
    en: 'Every Marvel film and series in one place: the MCU’s 99 titles first, then 78 more from 12 other studio lines.',
    'pt-BR': 'Todos os filmes e séries da Marvel em um só lugar: primeiro os 99 títulos do MCU, depois mais 78 de 12 outras linhas de estúdio.',
  },
  introSpoils: [],
  dek: {
    en: 'The MCU’s 99 titles first, then 78 more from 12 other studio lines.',
    'pt-BR': 'Primeiro os 99 títulos do MCU, depois mais 78 de 12 outras linhas de estúdio.',
  },
  dekSpoils: [],
  promo: {
    en: 'The MCU’s 99 titles first, then 78 more from 12 other studio lines, from Blade and the X-Men to the Spider-Verse.',
    'pt-BR': 'Primeiro os 99 títulos do MCU, depois mais 78 de 12 outras linhas de estúdio, de Blade e dos X-Men ao Aranhaverso.',
  },
  promoSpoils: [],
  art: ['iron-man', 'x-men-2000', 'spider-man-2002'],
  tileArt: ['iron-man', 'x-men-2000', 'spider-man-2002', 'blade-1998'],
  index: [],
  spineNotes: [],
  sagas: [],
  skyline: { skipTo: 1 },
  chapters: [
    {
      title: { en: 'The MCU, in seven eras', 'pt-BR': 'O MCU, em sete eras' },
      spoils: [],
      blocks: [
        { p: {
          en: 'The MCU, the Marvel Cinematic Universe, is the shared story Marvel Studios began with Iron Man in 2008. Red Thread counts 99 titles so far: films, series, specials and shorts, including the ones dated through 2028. Most of them build on one another.',
          'pt-BR': 'O MCU, o Universo Cinematográfico Marvel, é a história compartilhada que a Marvel Studios começou com Homem de Ferro em 2008. O Red Thread conta 99 títulos até agora: filmes, séries, especiais e curtas, incluindo os que já têm data até 2028. Quase todos se apoiam uns nos outros.',
        } },
        { p: {
          en: 'It began with Iron Man, not Spider-Man or the X-Men, because in the 1990s Marvel had licensed the film rights to many of its best-known characters to other studios: Spider-Man to Sony, the X-Men and the Fantastic Four to Fox, Blade to New Line. Those studios kept their characters to themselves, so Marvel Studios started with heroes it still held or had won back, Iron Man among them.',
          'pt-BR': 'Começou com Homem de Ferro, e não com o Homem-Aranha ou os X-Men, porque nos anos 1990 a Marvel tinha licenciado os direitos de cinema de muitos dos seus personagens mais conhecidos para outros estúdios: o Homem-Aranha para a Sony, os X-Men e o Quarteto Fantástico para a Fox, Blade para a New Line. Esses estúdios guardavam os personagens para si, então a Marvel Studios começou com heróis que ainda tinha ou que havia recuperado, entre eles o Homem de Ferro.',
        } },
        { p: {
          en: 'Over time, Marvel brought many of them back. Sony agreed in 2015 to share Spider-Man, and Disney bought Fox’s film and TV studios in 2019. Each deal opened the door to crossovers, and to stories with more characters in them. Netflix’s six series, from Daredevil to The Punisher, and the five Marvel One-Shots, short films of 4 to 15 minutes, count here too, because Marvel has them on the MCU’s official timeline. Agents of S.H.I.E.L.D. and Agent Carter count as well: both are set in the MCU and follow people from its films, though Marvel hasn’t put them on that timeline.',
          'pt-BR': 'Com o tempo, a Marvel trouxe muitos deles de volta. A Sony aceitou dividir o Homem-Aranha em 2015, e a Disney comprou os estúdios de cinema e TV da Fox em 2019. Cada acordo abriu caminho para crossovers, e para histórias com mais personagens. As seis séries da Netflix, de Demolidor a O Justiceiro, e os cinco Marvel One-Shots, curtas de 4 a 15 minutos, também contam aqui, porque a Marvel os inclui na linha do tempo oficial do MCU. Agentes da S.H.I.E.L.D. e Agente Carter também contam: as duas se passam no MCU e acompanham pessoas dos filmes, embora a Marvel não as tenha colocado nessa linha do tempo.',
        } },
        { p: {
          en: 'Red Thread groups them in seven story eras, from First heroes to After Secret Wars, in story order. These are the only titles you can mark Seen, and the only ones your progress counts.',
          'pt-BR': 'O Red Thread agrupa esses títulos em sete eras da história, de Primeiros heróis a Depois de Guerras Secretas, na ordem da história. São os únicos títulos que você pode marcar como Visto, e os únicos que contam no seu progresso.',
        } },
        { eras: true },
        { p: {
          en: 'These 99 are the heart of Red Thread. You can follow them in story order, by release, or in The Multiverse, where every Earth and timeline gets its own lane. Mark the ones you’ve seen, and Red Thread keeps track of how far you are.',
          'pt-BR': 'Estes 99 são o coração do Red Thread. Você pode segui-los na ordem da história, por lançamento ou em O Multiverso, onde cada Terra e linha do tempo tem sua própria faixa. Marque os que já viu, e o Red Thread acompanha até onde você chegou.',
        } },
        { aside: {
          title: { en: 'One timeline, then many', 'pt-BR': 'Uma linha do tempo, depois muitas' },
          body: {
            en: 'In its later eras, the MCU’s single timeline, the Sacred Timeline, branches into many. The Multiverse, explained, follows how it happens.',
            'pt-BR': 'Nas eras mais recentes, a única linha do tempo do MCU, a Linha do Tempo Sagrada, se divide em muitas. O Multiverso, explicado, acompanha como isso acontece.',
          },
          link: { explainer: 'multiverse-explained', label: { en: 'Read The Multiverse, explained', 'pt-BR': 'Ler O Multiverso, explicado' } },
        } },
      ],
    },
    {
      title: { en: 'Beyond the MCU', 'pt-BR': 'Além do MCU' },
      spoils: [],
      blocks: [
        { p: {
          en: 'Marvel characters were on screen long before 2008, and they still are outside the MCU. Twelve other studio lines have made 78 films and series since 1977, from New Line’s Blade to Sony’s Spider-Verse. Outside the MCU, this page leaves out animated series, shorts and the Captain America film serial from 1944.',
          'pt-BR': 'Os personagens da Marvel estavam nas telas muito antes de 2008, e continuam fora do MCU. Doze outras linhas de estúdio fizeram 78 filmes e séries desde 1977, do Blade da New Line ao Aranhaverso da Sony. Fora do MCU, esta página deixa de lado as séries animadas, os curtas e o seriado de cinema do Capitão América, de 1944.',
        } },
        { p: {
          en: 'A studio line isn’t always one world. Fox’s X-Men films share a story across 20 years, while Sony started Spider-Man over with a new cast. Open a line below to see what it’s about, and which of its titles belong together.',
          'pt-BR': 'Uma linha de estúdio nem sempre é um só mundo. Os filmes dos X-Men da Fox dividem uma história ao longo de 20 anos, enquanto a Sony recomeçou o Homem-Aranha com um novo elenco. Abra uma linha abaixo para ver do que ela trata e quais dos seus títulos andam juntos.',
        } },
        { p: {
          en: 'You can watch any of these lines without the others. None of them count toward your progress, and they can’t be marked Seen on our site.',
          'pt-BR': 'Você pode ver qualquer uma dessas linhas sem as outras. Nenhuma delas conta no seu progresso, e elas não podem ser marcadas como Visto no site.',
        } },
        { lanes: true, spoils: ['no-way-home', 'deadpool-3'] },
        { outside: OUTSIDE_MCU, grouped: true },
      ],
    },
    {
      title: { en: 'Where the lines meet the MCU', 'pt-BR': 'Onde as linhas encontram o MCU' },
      // Which lines cross, and where, is part of the story (the approved
      // First watch frame). Homecoming for the Vulture, who turns up in Morbius.
      spoils: ['no-way-home', 'deadpool-3', 'homecoming'],
      summaryFirst: {
        en: 'Several of these lines cross into the MCU years later. Which ones, and where, is part of the story, so this chapter waits for Rewatching. The story keeps going: Avengers: Doomsday opened on December 18, 2026, and Avengers: Secret Wars comes out on December 17, 2027.',
        'pt-BR': 'Várias dessas linhas cruzam com o MCU anos depois. Quais, e onde, faz parte da história, então este capítulo espera pelo Revendo. A história continua: Vingadores: Doutor Destino estreou em 17 de dezembro de 2026, e Vingadores: Guerras Secretas estreia em 16 de dezembro de 2027.',
      },
      blocks: [
        { p: {
          en: 'Several of these lines meet the MCU, some of them years after their own films. The two biggest meetings come first.',
          'pt-BR': 'Várias dessas linhas encontram o MCU, algumas delas anos depois dos próprios filmes. Os dois encontros maiores vêm primeiro.',
        } },
        { p: {
          en: 'Fox’s X-Men join the MCU in Deadpool & Wolverine, in 2024, from their own Earth, Earth-10005. And two of Sony’s Spider-Men visit the MCU in Spider-Man: No Way Home, in 2021.',
          'pt-BR': 'Os X-Men da Fox entram no MCU em Deadpool & Wolverine, em 2024, vindos da sua própria Terra, a Terra-10005. E dois dos Homens-Aranha da Sony visitam o MCU em Homem-Aranha: Sem Volta para Casa, em 2021.',
        } },
        { p: {
          en: 'Deadpool & Wolverine also brings back heroes from three smaller lines: Wesley Snipes’s Blade, Jennifer Garner’s Elektra, and Chris Evans’s Johnny Storm. Venom’s visit is an accident. The spell in No Way Home pulls Eddie Brock into the MCU, then sends him home. In Morbius, the Vulture from Spider-Man: Homecoming goes the other way and ends up in Sony’s world.',
          'pt-BR': 'Deadpool & Wolverine também traz de volta heróis de três linhas menores: o Blade de Wesley Snipes, a Elektra de Jennifer Garner e o Johnny Storm de Chris Evans. A visita de Venom é um acidente. O feitiço de Sem Volta para Casa puxa Eddie Brock para o MCU e depois o manda de volta. Em Morbius, o Abutre de Homem-Aranha: De Volta ao Lar faz o caminho inverso e vai parar no mundo da Sony.',
        } },
        { p: {
          en: 'Their own films and series stay outside the MCU. The MCU titles they cross into count like any other.',
          'pt-BR': 'Os filmes e séries deles continuam fora do MCU. Os títulos do MCU em que eles aparecem contam como qualquer outro.',
        } },
        { p: {
          en: 'And there’s more. Avengers: Doomsday, out since December 18, 2026, brings back Fox’s X-Men: Professor X, Magneto, Beast, Nightcrawler, Mystique and Cyclops, alongside the Avengers and the Fantastic Four. Avengers: Secret Wars follows on December 17, 2027, and closes the Multiverse Saga.',
          'pt-BR': 'E tem mais. Vingadores: Doutor Destino, que estreou em 17 de dezembro de 2026, traz de volta os X-Men da Fox: Professor X, Magneto, Fera, Noturno, Mística e Ciclope, ao lado dos Vingadores e do Quarteto Fantástico. Vingadores: Guerras Secretas vem em seguida, em 16 de dezembro de 2027, e fecha a Saga do Multiverso.',
        } },
        { p: {
          en: 'Nearly fifty years after the first title on this page, more of Marvel’s characters share one story than ever before.',
          'pt-BR': 'Quase cinquenta anos depois do primeiro título desta página, mais personagens da Marvel dividem uma mesma história do que nunca.',
        } },
        { banner: 'multiverse-explained', posters: ['loki-s1', 'what-if', 'multiverse-madness', 'loki-s2', 'deadpool-3', 'what-if-s2'] },
      ],
    },
  ],
};

// Every Loki in the MCU (Notion "V7 - Explainer: Every Loki in the MCU";
// Explorations "Every Loki in the MCU · Round 4", approved by Andre,
// 2026-12-20). Told person by person instead of Earth by Earth, since seven of
// the eleven share the TVA's and the Void's two places.
//
// The Avengers stop's full line is keyed to Infinity War, the first title in
// which the original Loki's story moves past New York, so the Spoilers card
// names the four titles the approved board names.
const POWERS: Loc = { en: 'Powers', 'pt-BR': 'Poderes' };
const TO_VOID_HE: Loc = { en: 'How he got to the Void', 'pt-BR': 'Como chegou ao Vazio' };
const TO_VOID_SHE: Loc = { en: 'How she got to the Void', 'pt-BR': 'Como chegou ao Vazio' };
const NEVER_SAYS: Loc = { en: 'The series never says.', 'pt-BR': 'A série nunca diz.' };
const HIDDLESTON: Loc = { en: 'Tom Hiddleston', 'pt-BR': 'Tom Hiddleston' };
const HIDDLESTON_VOICE: Loc = { en: 'Voiced by Tom Hiddleston', 'pt-BR': 'Voz de Tom Hiddleston' };

/** What a row calls the Lokis it holds back, by how many. */
const MORE_LOKIS: Loc[] = [
  { en: 'one more Loki', 'pt-BR': 'mais um Loki' }, { en: 'two more Lokis', 'pt-BR': 'mais dois Lokis' }, { en: 'three more Lokis', 'pt-BR': 'mais três Lokis' },
  { en: 'four more Lokis', 'pt-BR': 'mais quatro Lokis' }, { en: 'five more Lokis', 'pt-BR': 'mais cinco Lokis' },
];

const LOKI_NAMES = {
  original: { en: 'The original Loki', 'pt-BR': 'O Loki original' },
  tva: { en: 'The TVA Loki', 'pt-BR': 'O Loki da AVT' },
  sylvie: { en: 'Sylvie', 'pt-BR': 'Sylvie' },
  classic: { en: 'Classic Loki', 'pt-BR': 'Loki Clássico' },
  kid: { en: 'Kid Loki', 'pt-BR': 'Loki Criança' },
  boastful: { en: 'Boastful Loki', 'pt-BR': 'Loki Fanfarrão' },
  alligator: { en: 'Alligator Loki', 'pt-BR': 'Loki Jacaré' },
  president: { en: 'President Loki', 'pt-BR': 'Presidente Loki' },
  ruler: { en: 'The Loki who rules Earth', 'pt-BR': 'O Loki que governa a Terra' },
  frost: { en: 'Frost Giant Loki', 'pt-BR': 'Loki Gigante de Gelo' },
  prince: { en: 'Prince Loki of 1602', 'pt-BR': 'Príncipe Loki de 1602' },
} satisfies Record<string, Loc>;
const LOKI_BY = {
  sylvie: { en: 'Sophia Di Martino', 'pt-BR': 'Sophia Di Martino' },
  classic: { en: 'Richard E. Grant', 'pt-BR': 'Richard E. Grant' },
  kid: { en: 'Jack Veal', 'pt-BR': 'Jack Veal' },
  boastful: { en: 'DeObia Oparei', 'pt-BR': 'DeObia Oparei' },
  alligator: { en: 'A digital character', 'pt-BR': 'Um personagem digital' },
} satisfies Record<string, Loc>;

export const LOKI: Explainer = {
  id: 'every-loki',
  wide: { file: 'wide-loki', y: 5 },
  published: '2026-12-21',
  minutes: 6,
  title: { en: 'Every Loki in the MCU', 'pt-BR': 'Todos os Lokis do MCU' },
  intro: {
    en: 'This page covers eleven Lokis from the MCU. The original Loki is Thor’s brother in the films. The TVA Loki escapes from New York with the Tesseract and leads the series Loki. The other nine come from Loki and What If…?. Here is who each one is, what they can do, and how they ended up where they are.',
    'pt-BR': 'Esta página reúne onze Lokis do MCU. O Loki original é o irmão de Thor nos filmes. O Loki da AVT foge de Nova York com o Tesseract e é o protagonista da série Loki. Os outros nove vêm de Loki e What If…?. Veja quem é cada um, o que cada um sabe fazer e como todos foram parar onde estão.',
  },
  introFirst: {
    en: 'The MCU has more than one Loki. The original Loki is Thor’s brother in the films. The TVA Loki leads the series Loki. Others turn up in Loki and What If…?. Here is who they are, and where to meet them.',
    'pt-BR': 'O MCU tem mais de um Loki. O Loki original é o irmão de Thor nos filmes. O Loki da AVT é o protagonista da série Loki. Outros aparecem em Loki e What If…?. Veja quem são eles e onde conhecê-los.',
  },
  introSpoils: ['infinity-war', 'endgame', 'loki-s1', 'what-if'],
  dek: { en: 'Eleven Lokis, from Thor’s brother to an alligator.', 'pt-BR': 'Onze Lokis, do irmão de Thor a um jacaré.' },
  dekFirst: { en: 'Who each Loki is, and where to meet them.', 'pt-BR': 'Quem é cada Loki, e onde conhecê-los.' },
  dekSpoils: ['loki-s1'],
  promo: {
    en: 'Eleven Lokis, from Thor’s brother to an alligator: who each one is, what they can do, and how they ended up where they are.',
    'pt-BR': 'Onze Lokis, do irmão de Thor a um jacaré: quem é cada um, o que sabem fazer e como foram parar onde estão.',
  },
  promoFirst: {
    en: 'Thor’s brother, the Loki who leads the series, and others along the way: who each one is, and where to meet them.',
    'pt-BR': 'O irmão de Thor, o Loki que protagoniza a série e outros pelo caminho: quem é cada um, e onde conhecê-los.',
  },
  promoSpoils: ['loki-s1'],
  art: ['loki-s1', 'avengers', 'endgame'],
  pictures: {
    // The series' own poster (Andre, 2026-12-29: "go back and use the show
    // poster").
    cover: 'loki-s1', coverFirst: 'loki-s1',
    card: ['loki-original.jpg', 'loki-classic.jpg', 'loki-ruler.jpg'],
    cardFirst: ['loki-original.jpg', 'loki-tva.jpg', 'what-if'],
    spoils: ['loki-s1', 'what-if'],
  },
  index: [
    { earth: '616', poster: 'thor', titles: ['thor', 'avengers', 'thor-dark-world', 'thor-ragnarok', 'infinity-war', 'endgame', 'doomsday'] },
    { earth: 'tva', poster: 'loki-s1', titles: ['loki-s1', 'loki-s2'] },
    { earth: 'whatif', poster: 'what-if', titles: ['what-if', 'what-if-s2', 'what-if-s3'] },
  ],
  spineNotes: [],
  sagas: [],
  subject: { char: 'loki', name: { en: 'Loki', 'pt-BR': 'Loki' } },
  who: {
    title: { en: 'The eleven Lokis', 'pt-BR': 'Os onze Lokis' },
    titleFirst: { en: 'The Lokis', 'pt-BR': 'Os Lokis' },
    cards: [
      { at: 'original', name: LOKI_NAMES.original, by: HIDDLESTON, earth: '616', card: 'loki-original.jpg' },
      { at: 'tva', name: LOKI_NAMES.tva, by: HIDDLESTON, earth: 'tva', card: 'loki-tva.jpg' },
      { at: 'sylvie', name: LOKI_NAMES.sylvie, by: LOKI_BY.sylvie, earth: 'tva', card: 'loki-sylvie.jpg', spoils: ['loki-s1'] },
      { at: 'classic', name: LOKI_NAMES.classic, by: LOKI_BY.classic, earth: 'void', card: 'loki-classic.jpg', spoils: ['loki-s1'] },
      { at: 'kid', name: LOKI_NAMES.kid, by: LOKI_BY.kid, earth: 'void', card: 'loki-kid.jpg', spoils: ['loki-s1'] },
      { at: 'boastful', name: LOKI_NAMES.boastful, by: LOKI_BY.boastful, earth: 'void', card: 'loki-boastful.jpg', spoils: ['loki-s1'] },
      { at: 'alligator', name: LOKI_NAMES.alligator, by: LOKI_BY.alligator, earth: 'void', card: 'loki-alligator.jpg', spoils: ['loki-s1'] },
      { at: 'president', name: LOKI_NAMES.president, by: HIDDLESTON, earth: 'void', card: 'loki-president.jpg', spoils: ['loki-s1'] },
      { at: 'ruler', name: LOKI_NAMES.ruler, by: HIDDLESTON_VOICE, earth: 'whatif', card: 'loki-ruler.jpg', spoils: ['what-if'] },
      { at: 'frost', name: LOKI_NAMES.frost, by: HIDDLESTON_VOICE, earth: 'whatif', card: 'loki-frost.jpg', spoils: ['what-if'] },
      { at: 'prince', name: LOKI_NAMES.prince, by: HIDDLESTON_VOICE, earth: 'whatif', card: 'loki-prince.jpg', spoils: ['what-if', 'what-if-s2'] },
    ],
    held: {
      name: { en: 'Nine more', 'pt-BR': 'Mais nove' },
      note: { en: 'Hidden in First watch', 'pt-BR': 'Ocultos no Primeira vez' },
      body: {
        en: 'Nine more Lokis appear in Loki and What If…?. They show up here once you’ve seen each series.',
        'pt-BR': 'Mais nove Lokis aparecem em Loki e What If…?. Assista a cada série para vê-los aqui.',
      },
      left: {
        names: {
          1: { en: 'One more', 'pt-BR': 'Mais um' },
          3: { en: 'Three more', 'pt-BR': 'Mais três' },
          6: { en: 'Six more', 'pt-BR': 'Mais seis' },
          7: { en: 'Seven more', 'pt-BR': 'Mais sete' },
        },
        bodies: [
          { spoils: ['loki-s1'], body: {
            en: 'More Lokis appear in Loki. They show up here once you’ve seen season 1.',
            'pt-BR': 'Mais Lokis aparecem em Loki. Assista à primeira temporada para vê-los aqui.',
          } },
          { spoils: ['what-if-s2'], body: {
            en: 'One more Loki appears in What If…?. He shows up here once you’ve seen season 2.',
            'pt-BR': 'Mais um Loki aparece em What If…?. Assista à segunda temporada para vê-lo aqui.',
          } },
          { spoils: ['what-if', 'what-if-s2'], body: {
            en: 'More Lokis appear in What If…?. They show up here once you’ve seen each season.',
            'pt-BR': 'Mais Lokis aparecem em What If…?. Assista a cada temporada para vê-los aqui.',
          } },
          { spoils: ['loki-s1', 'what-if', 'what-if-s2'], body: {
            en: 'More Lokis appear in Loki and What If…?. They show up here once you’ve seen each season.',
            'pt-BR': 'Mais Lokis aparecem em Loki e What If…?. Assista a cada temporada para vê-los aqui.',
          } },
        ],
      },
    },
  },
  chapters: [
    {
      title: { en: 'Two Lokis from New York', 'pt-BR': 'Dois Lokis de Nova York' },
      titleFirst: { en: 'One Loki in the films, one in the series', 'pt-BR': 'Um Loki nos filmes, outro na série' },
      spoils: ['infinity-war', 'endgame', 'loki-s1'],
      summaryFirst: {
        en: 'They’re two different people, and Tom Hiddleston plays both. The original Loki is Thor’s brother in the Thor and Avengers films. The TVA Loki leads the series Loki, and Avengers: Endgame sets up his story.',
        'pt-BR': 'São duas pessoas diferentes, e Tom Hiddleston interpreta as duas. O Loki original é o irmão de Thor nos filmes do Thor e dos Vingadores. O Loki da AVT é o protagonista da série Loki, e Vingadores: Ultimato prepara a história dele.',
      },
      blocks: [
        { p: {
          en: 'These are two different people who share a past until New York in 2012. Loki grows up in Asgard as Thor’s brother, and Thanos sends him to Earth for the Tesseract, the blue cube that holds the Space Stone. The Avengers stop him in New York.',
          'pt-BR': 'São duas pessoas diferentes que têm o mesmo passado até Nova York, em 2012. Loki cresce em Asgard como irmão de Thor, e Thanos o manda à Terra atrás do Tesseract, o cubo azul que guarda a Joia do Espaço. Os Vingadores o detêm em Nova York.',
        } },
        { p: {
          en: 'In The Avengers, Thor takes him home as a prisoner. That’s the original Loki. In Avengers: Endgame, the Avengers travel back to that same day and lose hold of the Tesseract, and Loki gets away with it. That’s the TVA Loki.',
          'pt-BR': 'Em Os Vingadores, Thor o leva para casa como prisioneiro. Esse é o Loki original. Em Vingadores: Ultimato, os Vingadores voltam no tempo até aquele mesmo dia, deixam o Tesseract escapar, e Loki foge com ele. Esse é o Loki da AVT.',
        } },
        { clip: 'loki-escapes', needs: ['endgame'], caption: {
          en: 'Avengers: Endgame. The Tesseract slides to Loki’s feet at Stark Tower, and he uses it to escape.',
          'pt-BR': 'Vingadores: Ultimato. O Tesseract desliza até os pés de Loki na Torre Stark, e ele o usa para fugir.',
        } },
        { profiles: [
          { id: 'original', char: 'loki', picture: 'loki-original.jpg', earth: '616', name: LOKI_NAMES.original, by: HIDDLESTON,
            spoils: ['infinity-war'],
            text: {
              en: 'Born to Laufey, king of the Frost Giants, and raised by Odin as Thor’s brother. After New York he goes home to Asgard as a prisoner. He takes the throne by posing as Odin, helps get Asgard’s people away from Hela, and is killed by Thanos at the start of Avengers: Infinity War.',
              'pt-BR': 'Filho de Laufey, rei dos Gigantes de Gelo, foi criado por Odin como irmão de Thor. Depois de Nova York, volta a Asgard como prisioneiro. Toma o trono se passando por Odin, ajuda a tirar o povo de Asgard do alcance de Hela e é morto por Thanos no começo de Vingadores: Guerra Infinita.',
            },
            textFirst: {
              en: 'Thor’s younger brother, raised in Asgard as Odin’s son. He’s jealous of Thor in Thor, invades New York in The Avengers, and is an uneasy ally in Thor: The Dark World and Thor: Ragnarok.',
              'pt-BR': 'O irmão mais novo de Thor, criado em Asgard como filho de Odin. Tem inveja de Thor em Thor, invade Nova York em Os Vingadores e é um aliado pouco confiável em Thor: O Mundo Sombrio e Thor: Ragnarok.',
            },
            facts: [
              { label: POWERS, value: { en: 'Illusions, shape-shifting and Asgardian strength. He fights with daggers.', 'pt-BR': 'Ilusões, mudança de forma e a força dos asgardianos. Luta com adagas.' } },
              { label: APPEARS, value: {
                en: 'Thor, The Avengers, Thor: The Dark World, Thor: Ragnarok and Avengers: Infinity War',
                'pt-BR': 'Thor, Os Vingadores, Thor: O Mundo Sombrio, Thor: Ragnarok e Vingadores: Guerra Infinita',
              } },
            ] },
          { id: 'tva', picture: 'loki-tva.jpg', earth: 'tva', name: LOKI_NAMES.tva, by: HIDDLESTON,
            spoils: ['endgame', 'loki-s1'],
            text: {
              en: 'He takes the Tesseract, lands in the Gobi Desert and is arrested by the TVA within minutes. Agent Mobius shows him parts of the life he would have had. Loki watches the rest alone, up to his own death. Then Mobius asks for his help, because another Loki is attacking the agency.',
              'pt-BR': 'Ele pega o Tesseract, vai parar no Deserto de Gobi e é preso pela AVT em poucos minutos. O agente Mobius mostra partes da vida que ele teria tido. Loki assiste ao resto sozinho, até a própria morte. Depois Mobius pede sua ajuda, porque outro Loki está atacando a agência.',
            },
            textFirst: {
              en: 'The TVA (Time Variance Authority), an agency that polices time, arrests him and puts him on trial. Agent Mobius thinks he could help with a case.',
              'pt-BR': 'A AVT (Autoridade de Variância Temporal), uma agência que vigia o tempo, o prende e o leva a julgamento. O agente Mobius acha que ele pode ajudar num caso.',
            },
            facts: [
              { label: POWERS, value: { en: 'The same as the original Loki. His magic doesn’t work inside the TVA.', 'pt-BR': 'Os mesmos do Loki original. A magia dele não funciona dentro da AVT.' } },
              { label: TO_VOID_HE, hold: true, value: { en: 'Judge Renslayer prunes him. That’s the TVA’s word for removing someone from time.', 'pt-BR': 'A juíza Renslayer o poda. É a palavra da AVT para tirar alguém do tempo.' } },
              { label: APPEARS, value: { en: 'Avengers: Endgame and both seasons of Loki', 'pt-BR': 'Vingadores: Ultimato e as duas temporadas de Loki' },
                first: { en: 'Both seasons of Loki. Watch Avengers: Endgame first.', 'pt-BR': 'As duas temporadas de Loki. Assista antes a Vingadores: Ultimato.' } },
            ] },
        ] },
      ],
    },
    {
      title: { en: 'Sylvie, the Loki on the run', 'pt-BR': 'Sylvie, a Loki em fuga' },
      titleFirst: { en: 'The case in season 1', 'pt-BR': 'O caso da primeira temporada' },
      spoils: ['loki-s1'],
      summaryFirst: {
        en: 'Loki’s first season opens with a case. Someone is attacking the TVA’s agents, and Mobius wants a Loki’s help to find them. The series tells you who the attacker is.',
        'pt-BR': 'A primeira temporada de Loki começa com um caso. Alguém está atacando os agentes da AVT, e Mobius quer a ajuda de um Loki para encontrar quem é. A série revela a identidade.',
      },
      blocks: [
        { p: {
          en: 'The TVA (Time Variance Authority) protects one version of history, the Sacred Timeline. When someone does something that isn’t part of it, the TVA arrests them and erases the branch they started. It calls these people variants. Sylvie is a variant of Loki, and the one the TVA has never managed to catch for long.',
          'pt-BR': 'A AVT (Autoridade de Variância Temporal) protege uma única versão da história, a Linha do Tempo Sagrada. Quando alguém faz algo que não está nela, a AVT prende essa pessoa e apaga a ramificação que ela criou. Essas pessoas são chamadas de variantes. Sylvie é uma variante de Loki, e a que a AVT nunca conseguiu segurar por muito tempo.',
        } },
        { clip: 'loki-and-sylvie', needs: ['loki-s1'], caption: {
          en: 'Loki, season 1. Mobius says the variant they’re hunting is a Loki. Sylvie takes off her hood, and the two Lokis argue on Lamentis-1.',
          'pt-BR': 'Loki, primeira temporada. Mobius diz que a variante que eles caçam é um Loki. Sylvie tira o capuz, e os dois Lokis discutem em Lamentis-1.',
        } },
        { more: MORE_LOKIS, profiles: [
          { id: 'sylvie', char: 'sylvie', picture: 'loki-sylvie.jpg', earth: 'tva', name: LOKI_NAMES.sylvie, by: LOKI_BY.sylvie,
            needs: ['loki-s1'], spoils: [],
            text: {
              en: 'She was a child in Asgard when Ravonna Renslayer, then a TVA hunter, arrested her. She stole Renslayer’s TemPad, the device agents use to travel through time, and got away before her trial. She grew up hiding in places about to be destroyed, where nothing she did could change the timeline.',
              'pt-BR': 'Era uma criança em Asgard quando Ravonna Renslayer, então caçadora da AVT, a prendeu. Roubou o TemPad de Renslayer, o aparelho que os agentes usam para viajar no tempo, e fugiu antes do julgamento. Cresceu escondida em lugares prestes a ser destruídos, onde nada do que fizesse mudaria a linha do tempo.',
            },
            facts: [
              { label: POWERS, value: { en: 'Enchantment. She taught herself to take over people’s minds. She fights with a sword.', 'pt-BR': 'Encantamento. Aprendeu sozinha a controlar a mente das pessoas. Luta com uma espada.' } },
              { label: TO_VOID_SHE, value: { en: 'By choice. She prunes herself to find out who is really behind the TVA.', 'pt-BR': 'Por escolha própria. Ela se poda para descobrir quem está mesmo por trás da AVT.' } },
              { label: APPEARS, value: { en: 'Both seasons of Loki', 'pt-BR': 'As duas temporadas de Loki' } },
            ] },
        ] },
        { aside: {
          title: { en: 'What did she do?', 'pt-BR': 'O que ela fez?' },
          body: {
            en: 'The series never says. When Sylvie asks why she was taken, Renslayer answers that she doesn’t remember.',
            'pt-BR': 'A série nunca diz. Quando Sylvie pergunta por que foi levada, Renslayer responde que não se lembra.',
          },
        }, spoils: ['loki-s1'], needs: ['loki-s1'] },
      ],
    },
    {
      title: { en: 'The Void, and the Lokis who live there', 'pt-BR': 'O Vazio, e os Lokis que vivem lá' },
      titleFirst: { en: 'More Lokis in season 1', 'pt-BR': 'Mais Lokis na primeira temporada' },
      spoils: ['loki-s1'],
      summaryFirst: {
        en: 'The season has more Lokis after that, most of them played by other actors.',
        'pt-BR': 'Depois disso a temporada tem mais Lokis, a maioria com outros atores.',
      },
      blocks: [
        { p: {
          en: 'The Void is a place at the end of time. The TVA sends everything it prunes there, from people and buildings to whole branches of time. Alioth, a creature like a giant storm cloud, eats most of what lands there.',
          'pt-BR': 'O Vazio é um lugar no fim dos tempos. É para lá que a AVT manda tudo o que poda, de pessoas e prédios a ramificações inteiras do tempo. Alioth, uma criatura que parece uma nuvem de tempestade gigante, devora quase tudo o que chega.',
        } },
        { p: {
          en: 'A few Lokis survive underground, in what’s left of a bowling alley. All five below appear in season 1, episode 5.',
          'pt-BR': 'Alguns Lokis sobrevivem no subsolo, no que restou de uma pista de boliche. Os cinco abaixo aparecem no episódio 5 da primeira temporada.',
        } },
        { clip: 'lokis-of-the-void', needs: ['loki-s1'], caption: {
          en: 'Loki, season 1, episode 5. President Loki’s army at the hatch, then the Lokis who live in the Void.',
          'pt-BR': 'Loki, primeira temporada, episódio 5. O exército do Presidente Loki na escotilha, e depois os Lokis que vivem no Vazio.',
        } },
        { more: MORE_LOKIS, profiles: [
          { id: 'classic', picture: 'loki-classic.jpg', earth: 'void', name: LOKI_NAMES.classic, by: LOKI_BY.classic,
            needs: ['loki-s1'], spoils: [],
            text: {
              en: 'He says he fooled Thanos with an illusion of his own death, then lived alone on a faraway planet for years. He’s the oldest Loki in the hideout.',
              'pt-BR': 'Ele diz que enganou Thanos com uma ilusão da própria morte e depois viveu anos sozinho num planeta distante. É o Loki mais velho do esconderijo.',
            },
            facts: [
              { label: POWERS, value: { en: 'Huge illusions. He conjures all of Asgard to distract Alioth, and dies doing it.', 'pt-BR': 'Ilusões enormes. Ele conjura Asgard inteira para distrair Alioth, e morre fazendo isso.' } },
              { label: TO_VOID_HE, value: { en: 'He left his planet because he missed his brother. The TVA arrested him on the way.', 'pt-BR': 'Saiu do planeta porque sentia falta do irmão. A AVT o prendeu no caminho.' } },
            ] },
          { id: 'kid', picture: 'loki-kid.jpg', earth: 'void', name: LOKI_NAMES.kid, by: LOKI_BY.kid,
            needs: ['loki-s1'], spoils: [],
            text: {
              en: 'The youngest Loki in the hideout, and the one the others treat as their king. He gives the TVA Loki his sword before the fight with Alioth.',
              'pt-BR': 'O Loki mais novo do esconderijo, e o que os outros tratam como rei. Ele entrega sua espada ao Loki da AVT antes da luta com Alioth.',
            },
            facts: [
              { label: TO_VOID_HE, value: { en: 'He says he killed Thor.', 'pt-BR': 'Ele diz que matou Thor.' } },
            ] },
          { id: 'boastful', picture: 'loki-boastful.jpg', earth: 'void', name: LOKI_NAMES.boastful, by: LOKI_BY.boastful,
            needs: ['loki-s1'], spoils: [],
            text: {
              en: 'He says he beat Captain America and Iron Man and collected all six Infinity Stones. Alligator Loki isn’t convinced. He tells President Loki where the hideout is, in exchange for the throne.',
              'pt-BR': 'Ele diz que derrotou o Capitão América e o Homem de Ferro e reuniu as seis Joias do Infinito. O Loki Jacaré não acredita. Ele conta ao Presidente Loki onde fica o esconderijo, em troca do trono.',
            },
            facts: [
              { label: POWERS, value: { en: 'Strength, and a hammer of his own.', 'pt-BR': 'Força, e um martelo só dele.' } },
              { label: TO_VOID_HE, value: NEVER_SAYS },
            ] },
          { id: 'alligator', picture: 'loki-alligator.jpg', earth: 'void', name: LOKI_NAMES.alligator, by: LOKI_BY.alligator,
            needs: ['loki-s1'], spoils: [],
            text: {
              en: 'An alligator with Loki’s horns. The other Lokis understand him and treat him as one of them. When President Loki attacks the hideout, he bites off the President’s hand.',
              'pt-BR': 'Um jacaré com os chifres de Loki. Os outros Lokis o entendem e o tratam como um deles. Quando o Presidente Loki ataca o esconderijo, ele arranca a mão do Presidente com uma mordida.',
            },
            facts: [
              { label: POWERS, value: { en: 'His bite.', 'pt-BR': 'A mordida.' } },
              { label: TO_VOID_HE, value: { en: 'Boastful Loki says he ate the wrong neighbor’s cat.', 'pt-BR': 'O Loki Fanfarrão diz que ele comeu o gato do vizinho errado.' } },
            ] },
          { id: 'president', picture: 'loki-president.jpg', earth: 'void', name: LOKI_NAMES.president, by: HIDDLESTON,
            needs: ['loki-s1'], spoils: [],
            text: {
              en: 'He arrives in a suit and a campaign button, with an army of Lokis, to take over the hideout. Then his own army turns on him.',
              'pt-BR': 'Ele chega de terno e broche de campanha, com um exército de Lokis, para tomar o esconderijo. Então o próprio exército se volta contra ele.',
            },
            facts: [
              { label: TO_VOID_HE, value: NEVER_SAYS },
            ] },
        ] },
        { still: 'loki-crew.jpg', needs: ['loki-s1'], caption: {
          en: 'Loki, season 1, episode 5. President Loki and his crew take over the hideout.',
          'pt-BR': 'Loki, primeira temporada, episódio 5. O Presidente Loki e sua turma tomam o esconderijo.',
        } },
        { aside: {
          title: { en: 'And the others', 'pt-BR': 'E os outros' },
          body: {
            en: 'President Loki brings more Lokis with him. Costume designer Christine Wada called four of them Glamshades, Poky, In Prison and Bicycle Loki. The TVA also keeps holograms of a few more. The series never tells their stories, so they aren’t part of the eleven.',
            'pt-BR': 'O Presidente Loki traz mais Lokis com ele. A figurinista Christine Wada chamou quatro deles de Glamshades, Poky, In Prison e Bicycle Loki. A AVT também guarda hologramas de mais alguns. A série nunca conta a história deles, então eles não entram nos onze.',
          },
        }, spoils: ['loki-s1'], needs: ['loki-s1'] },
      ],
    },
    {
      title: { en: 'Three Lokis from What If…?', 'pt-BR': 'Três Lokis de What If…?' },
      titleFirst: { en: 'Lokis in What If…?', 'pt-BR': 'Lokis em What If…?' },
      spoils: ['loki-s1', 'what-if', 'what-if-s2'],
      summaryFirst: {
        en: 'What If…? is an animated series. Each episode changes one moment in the MCU and follows what happens next. Some episodes imagine a different life for Loki, with Tom Hiddleston doing his voice.',
        'pt-BR': 'What If…? é uma série animada. Cada episódio muda um momento do MCU e acompanha o que acontece depois. Alguns imaginam uma vida diferente para Loki, com a voz de Tom Hiddleston.',
      },
      blocks: [
        { p: {
          en: 'Change one of Odin’s decisions and Thor grows up an only child. That leaves a whole other life for Loki. What If…? follows three Lokis whose lives went another way. None of them is ever pruned, so none of them ends up in the Void.',
          'pt-BR': 'Mude uma única decisão de Odin, e Thor cresce como filho único. Sobra para Loki uma vida totalmente diferente. What If…? acompanha três Lokis cuja vida tomou outro rumo. Nenhum deles é podado, então nenhum vai parar no Vazio.',
        } },
        { more: MORE_LOKIS, profiles: [
          { id: 'ruler', picture: 'loki-ruler.jpg', earth: 'whatif', name: LOKI_NAMES.ruler, by: HIDDLESTON_VOICE,
            needs: ['what-if'], spoils: [],
            text: {
              en: 'He comes to Earth with Asgard’s army to avenge Thor. He helps Nick Fury catch the killer, Hank Pym, then stays and makes himself ruler of the planet. Black Widow arrives from another universe in episode 9 and helps defeat him.',
              'pt-BR': 'Ele vem à Terra com o exército de Asgard para vingar Thor. Ajuda Nick Fury a pegar o assassino, Hank Pym, e depois fica e se torna o governante do planeta. A Viúva Negra chega de outro universo no episódio 9 e ajuda a derrotá-lo.',
            },
            facts: [
              { label: CHANGED, value: { en: 'Hope van Dyne dies working for Nick Fury, and Hank Pym kills the Avengers one by one in revenge.', 'pt-BR': 'Hope van Dyne morre trabalhando para Nick Fury, e Hank Pym mata os Vingadores um a um por vingança.' } },
              { label: POWERS, value: { en: 'The same as the original Loki, with Asgard’s army behind him.', 'pt-BR': 'Os mesmos do Loki original, com o exército de Asgard ao lado.' } },
              { label: APPEARS, value: { en: 'What If…? season 1, episodes 3 and 9', 'pt-BR': 'What If…?, primeira temporada, episódios 3 e 9' } },
            ] },
          { id: 'frost', picture: 'loki-frost.jpg', earth: 'whatif', name: LOKI_NAMES.frost, by: HIDDLESTON_VOICE,
            needs: ['what-if'], spoils: ['what-if-s3'],
            text: {
              en: 'He grows up among the Frost Giants as Laufey’s son. He and Thor meet as friends, and he comes to Thor’s party on Earth. In season 3 he wants to open a ski resort in Jotunheim.',
              'pt-BR': 'Ele cresce entre os Gigantes de Gelo como filho de Laufey. Ele e Thor se conhecem como amigos, e ele vai à festa de Thor na Terra. Na terceira temporada, quer abrir uma estação de esqui em Jotunheim.',
            },
            textFirst: {
              en: 'He grows up among the Frost Giants as Laufey’s son. He and Thor meet as friends, and he comes to Thor’s party on Earth.',
              'pt-BR': 'Ele cresce entre os Gigantes de Gelo como filho de Laufey. Ele e Thor se conhecem como amigos, e ele vai à festa de Thor na Terra.',
            },
            facts: [
              { label: CHANGED, value: { en: 'Odin gives him back to Laufey instead of adopting him.', 'pt-BR': 'Odin o devolve a Laufey em vez de adotá-lo.' } },
              { label: POWERS, value: { en: 'A Frost Giant’s size and strength.', 'pt-BR': 'O tamanho e a força de um Gigante de Gelo.' } },
              { label: APPEARS, value: { en: 'What If…? season 1, episode 7, and season 3, episode 4', 'pt-BR': 'What If…?, primeira temporada, episódio 7, e terceira temporada, episódio 4' } },
            ] },
          { id: 'prince', picture: 'loki-prince.jpg', earth: 'whatif', name: LOKI_NAMES.prince, by: HIDDLESTON_VOICE,
            needs: ['what-if', 'what-if-s2'], spoils: [],
            text: {
              en: 'He’s on stage playing Hamlet when a tear opens in the sky. Captain Carter saves him from being pulled into it.',
              'pt-BR': 'Ele está no palco, no papel de Hamlet, quando uma fenda se abre no céu. A Capitã Carter o salva de ser sugado por ela.',
            },
            facts: [
              { label: CHANGED, value: { en: 'Heroes of the MCU live in England in 1602.', 'pt-BR': 'Heróis do MCU vivem na Inglaterra de 1602.' } },
              { label: POWERS, value: { en: 'None shown. In this world he’s an actor.', 'pt-BR': 'Nenhum aparece. Neste mundo, ele é ator.' } },
              { label: APPEARS, value: { en: 'What If…? season 2, episode 8', 'pt-BR': 'What If…?, segunda temporada, episódio 8' } },
            ] },
        ] },
        { aside: {
          title: { en: 'Two more, briefly', 'pt-BR': 'Mais dois, rapidamente' },
          body: {
            en: 'Season 2 shows two more Lokis without telling their stories. One attacks New York in Captain Carter’s 2012 (episode 5), and the other is a cowboy (episode 9).',
            'pt-BR': 'A segunda temporada mostra mais dois Lokis sem contar a história deles. Um ataca Nova York no 2012 da Capitã Carter (episódio 5), e o outro é um caubói (episódio 9).',
          },
        }, spoils: ['what-if', 'what-if-s2'], needs: ['what-if', 'what-if-s2'] },
      ],
    },
    {
      title: { en: 'Where to start', 'pt-BR': 'Por onde começar' },
      spoils: ['loki-s1'],
      summaryFirst: {
        en: 'Start with these three. The Loki guide has the full path, seven titles in order.',
        'pt-BR': 'Comece por estes três. O guia do Loki tem o caminho completo, sete títulos em ordem.',
      },
      blocks: [
        { p: {
          en: 'Three titles take you from the original Loki to the Lokis of the Void. The Loki guide has the full path, seven titles in order.',
          'pt-BR': 'Três títulos levam você do Loki original aos Lokis do Vazio. O guia do Loki tem o caminho completo, sete títulos em ordem.',
        }, link: { guide: 'loki', text: { en: 'Loki guide', 'pt-BR': 'guia do Loki' } } },
        { stops: [
          { title: 'avengers', why: { en: 'Loki attacks New York and loses.', 'pt-BR': 'Loki ataca Nova York e perde.' },
            whyFirst: { en: 'Loki attacks New York with an army.', 'pt-BR': 'Loki ataca Nova York com um exército.' }, spoils: ['infinity-war'] },
          { title: 'endgame', why: { en: 'The same day again, and Loki escapes.', 'pt-BR': 'O mesmo dia de novo, e Loki foge.' },
            whyFirst: { en: 'It sets up the Loki the series follows.', 'pt-BR': 'Prepara o Loki que a série acompanha.' }, spoils: ['endgame'] },
          { title: 'loki-s1', why: { en: 'The TVA, Sylvie and the Void.', 'pt-BR': 'A AVT, Sylvie e o Vazio.' },
            whyFirst: { en: 'Loki meets the TVA.', 'pt-BR': 'Loki conhece a AVT.' }, spoils: ['loki-s1'] },
        ] },
        { aside: {
          title: { en: 'And Avengers: Doomsday?', 'pt-BR': 'E Vingadores: Doutor Destino?' },
          body: {
            en: 'Tom Hiddleston is in the cast. The film opened on December 18, 2026, so this page doesn’t say what he does in it. His part will be added in an update.',
            'pt-BR': 'Tom Hiddleston está no elenco. O filme estreou em 17 de dezembro de 2026, então esta página não conta o que ele faz ali. A parte dele entra numa atualização.',
          },
        }, spoils: [] },
      ],
    },
  ],
};

export const EXPLAINERS: Explainer[] = [MAGIC, EVERY_EARTH, LOKI, COMPLETE, SPIDER_MAN, MULTIVERSE];

/** An explainer still being written, shown as "Coming soon" under More
 *  explainers when a page has room. None is announced today (Every Earth was the last). */
export type ComingSoon = { id: string; title: Loc; dek: Loc; art: string[] };
export const COMING_SOON: ComingSoon[] = [];

// The Guides shelf's order (the approved board: the complete guide first).

export const explainerById = (id: string) => EXPLAINERS.find((e) => e.id === id) || null;

/** What an explainer's chapters give away: the chapters themselves, their
 *  stops, and every block that is held back or says its own. */
export const chapterSpoils = (ex: Explainer): string[] => ex.chapters.flatMap((c) => [
  ...(c.spoils || []),
  ...c.blocks.flatMap((b) => ('stops' in b ? b.stops.flatMap((st) => st.spoils)
    : 'profiles' in b ? b.profiles.flatMap((x) => [...(x.needs || []), ...x.spoils])
    : [...('needs' in b ? b.needs || [] : []), ...earthsBlockSpoils(b as EarthsBlock)])),
]);

/** The Explainer promo (B2) takes the Guides hero slot when this is on. Off
 *  until a few weeks after Avengers: Doomsday (Andre, 2026-12-14: "let's
 *  build it, but not use it right now"). */
export const EXPLAINER_PROMO: { on: boolean; id: string } = { on: false, id: 'multiverse-explained' };

/** The banner that closes each explainer's Outside the MCU chapter, the
 *  "see all" into the complete guide (Explorations 🚧 33, Round 5; Notion
 *  "Explainers' Outside the MCU: related studio line rows and the complete
 *  guide banner"). Its button opens the complete guide (COMPLETE, above);
 *  the guide's own page doesn't show it. The outside counts are typed from
 *  Marvel on screen: Works (78 works in 12 studio lines, 2026-12-28):
 *  recheck them whenever Works changes. The MCU's count is the catalog's. */
export const COMPLETE_GUIDE: {
  on: boolean; id: string; outside: number; lines: number;
  posters: string[]; phonePosters: string[];
} = {
  on: true,
  id: COMPLETE.id,
  outside: OUTSIDE_MCU.length,
  lines: STUDIO_LINES.length,
  // One poster from each of six lines, as the banner draws them: OUTSIDE_MCU ids.
  posters: ['x-men-2000', 'spider-man-2002', 'venom-2018', 'into-the-spider-verse', 'blade-1998', 'fantastic-four-2005'],
  // Phones show four.
  phonePosters: ['x-men-2000', 'spider-man-2002', 'into-the-spider-verse', 'blade-1998'],
};
