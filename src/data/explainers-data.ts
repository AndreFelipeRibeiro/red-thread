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
//   - `explainerSpoils()` gathers them all: the list the spoiler notice names.
// Every chapter is tagged, the outside-the-MCU ones included (facts only,
// `spoils: []`). src/app/explainer.tsx reads
// the First watch fields through useSpoilers() (src/app/spoilers.tsx).

export type Loc = { en: string; 'pt-BR': string };

/** The studio lines Marvel's films outside the MCU come from, in the order
 *  chapter 4 lists them as rows (Explorations 🚧 33, Round 5). The names and
 *  studios are Marvel on screen: Works'. */
export type StudioLine = 'fox-x-men' | 'sony-spider-man' | 'sony-spider-man-universe' | 'sony-animation' | 'other';

export const STUDIO_LINES: { id: StudioLine; name: Loc; studio: Loc; animated?: true }[] = [
  { id: 'fox-x-men', name: { en: 'Fox’s X-Men', 'pt-BR': 'Os X-Men da Fox' }, studio: { en: '20th Century Fox', 'pt-BR': '20th Century Fox' } },
  { id: 'sony-spider-man', name: { en: 'Sony’s Spider-Man', 'pt-BR': 'O Homem-Aranha da Sony' }, studio: { en: 'Sony Pictures', 'pt-BR': 'Sony Pictures' } },
  { id: 'sony-spider-man-universe', name: { en: 'Sony’s Spider-Man Universe', 'pt-BR': 'O Universo Homem-Aranha da Sony' }, studio: { en: 'Sony Pictures', 'pt-BR': 'Sony Pictures' } },
  { id: 'sony-animation', name: { en: 'Spider-Verse', 'pt-BR': 'Aranhaverso' }, studio: { en: 'Sony Pictures Animation', 'pt-BR': 'Sony Pictures Animation' }, animated: true },
  { id: 'other', name: { en: 'More Marvel films', 'pt-BR': 'Outros filmes da Marvel' }, studio: { en: 'Other studios', 'pt-BR': 'Outros estúdios' } },
];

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
  how: GlimpseHow;
  blurb: Loc;
  chars?: string[];
  /** The catalog title it's seen in, and its poster. */
  seenIn?: string;
  /** Said after the title's name ("(Encore cut)"). */
  seenNote?: Loc;
  /** A round picture beside the heading, as in an Earth entry. */
  portrait?: string;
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
};

/** One card in the hero's who's who: a person and the Earth they're from.
 *  `card` is a 4:5 picture in src/assets/portraits/. `role` says what the
 *  line under the name is: none, the Earth's Reality tag; `voice`, the tag
 *  and "Voice · art from the show" (an animated character, shown in art from
 *  their show, named by who voices them); `visitor`, "<Earth> · visitor" in
 *  place of the tag. A card whose very presence spoils a title has `spoils`,
 *  and First watch leaves it out until those titles are Seen. */
export type WhoCard = { name: string; earth: string; card: string; role?: 'voice' | 'visitor'; spoils?: string[] };

/** The hero's who's who (Every Spider-Man, "✅ 35 · Spider-Man actor
 *  photos"): the people the explainer is about, side by side. While cards
 *  are left out, First watch says so in a card of its own (`held`), and
 *  uses `titleFirst`. */
export type WhoStrip = {
  title: Loc;
  titleFirst?: Loc;
  cards: WhoCard[];
  held?: { name: Loc; note: Loc; body: Loc };
};

export type ExplainerBlock =
  | { p: Loc }
  | { spine: true }
  | { quote: Loc; spoils?: string[]; quoteFirst?: Loc }
  | { aside: { title: Loc; body: Loc; titleFirst?: Loc; bodyFirst?: Loc }; spoils?: string[] }
  | { entries: EarthEntry[] }
  | { groups: GlimpseGroup[] }
  /** Chapter 4's studio line rows: the films, and how the count line names
   *  their lines ("3 studio lines", or "3 Sony lines" in Every Spider-Man). */
  | { outside: OutsideFilm[]; lines?: 'studio' | 'sony' }
  | { stops: ExplainerStop[] };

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
   *  in First watch; present when `spoils` isn't empty. */
  summaryFirst?: Loc;
};

export type Explainer = {
  /** Permanent: used in addresses (/guides/<id>) and the Portuguese slug table. */
  id: string;
  title: Loc;
  /** The hero's paragraph under the title. */
  intro: Loc;
  introFirst?: Loc;
  introSpoils: string[];
  /** One line, for tiles, cards and the promo. */
  dek: Loc;
  dekFirst?: Loc;
  dekSpoils: string[];
  /** The promo's blurb (Explainer promo, switched off for now). */
  promo: Loc;
  promoFirst?: Loc;
  promoSpoils: string[];
  minutes: number;
  /** Three catalog posters for its cards (Explainer card, Explainer promo). */
  art: string[];
  /** The hero's index: the Earths with films and shows, in lane order, and a
   *  poster for each. */
  index: { earth: string; poster: string }[];
  /** The Era spine's line for each Earth that branches in 2024. */
  /** With `spoils`, a note has `noteFirst` (First watch, as for items). */
  spineNotes: { earth: string; note: Loc; visited?: boolean; spoils?: string[]; noteFirst?: Loc }[];
  sagas: Loc[];
  /** An explainer about one character (Every Spider-Man): the hero index
   *  shows that character's films and shows, grouped by Earth, every count
   *  counts only their titles, and the hero button follows their steps
   *  (trail.pin) instead of opening the Multiverse map. `name` is the short
   *  name the button uses ("Follow Peter's steps", the approved board). */
  subject?: { char: string; name: Loc };
  /** The hero's who's who, under the intro. */
  who?: WhoStrip;
  chapters: ExplainerChapter[];
  published: string;
};

const NOTE_616: Loc = { en: 'Home to nearly every MCU character.', 'pt-BR': 'Lar de quase todos os personagens do MCU.' };

export const OUTSIDE_MCU: OutsideFilm[] = [
  // Sony's Spider-Man, live action.
  { id: 'spider-man-2002', line: 'sony-spider-man', kind: 'film', tmdb: 557, name: { en: 'Spider-Man', 'pt-BR': 'Homem-Aranha' }, studio: 'Sony Pictures', year: 2002, poster: '/or6XJBVpcEbIkma0V9zshnbEtx4.jpg', returnsIn: ['no-way-home'] },
  { id: 'spider-man-2', line: 'sony-spider-man', kind: 'film', tmdb: 558, name: { en: 'Spider-Man 2', 'pt-BR': 'Homem-Aranha 2' }, studio: 'Sony Pictures', year: 2004, poster: '/aGuvNAaaZuWXYQQ6N2v7DeuP6mB.jpg', returnsIn: ['no-way-home'] },
  { id: 'spider-man-3', line: 'sony-spider-man', kind: 'film', tmdb: 559, name: { en: 'Spider-Man 3', 'pt-BR': 'Homem-Aranha 3' }, studio: 'Sony Pictures', year: 2007, poster: '/qFmwhVUoUSXjkKRmca5yGDEXBIj.jpg', returnsIn: ['no-way-home'] },
  { id: 'amazing-spider-man', line: 'sony-spider-man', kind: 'film', tmdb: 1930, name: { en: 'The Amazing Spider-Man', 'pt-BR': 'O Espetacular Homem-Aranha' }, studio: 'Sony Pictures', year: 2012, poster: '/3zbb5XD0hEA8IpAcUmv1J9Rej3B.jpg', returnsIn: ['no-way-home'] },
  { id: 'amazing-spider-man-2', line: 'sony-spider-man', kind: 'film', tmdb: 102382, name: { en: 'The Amazing Spider-Man 2', 'pt-BR': 'O Espetacular Homem-Aranha 2: A Ameaça de Electro' }, studio: 'Sony Pictures', year: 2014, poster: '/bU7nTmvmy0h3VUP01v1T2imgH6N.jpg', returnsIn: ['no-way-home'] },
  // Sony's Spider-Man Universe, in release order (Marvel on screen: Works, TMDB 2026-12-16).
  { id: 'venom-2018', line: 'sony-spider-man-universe', kind: 'film', tmdb: 335983, name: { en: 'Venom', 'pt-BR': 'Venom' }, studio: 'Sony Pictures', year: 2018, poster: '/2uNW4WbgBXL25BAbXGLnLqX71Sw.jpg' },
  { id: 'venom-let-there-be-carnage', line: 'sony-spider-man-universe', kind: 'film', tmdb: 580489, name: { en: 'Venom: Let There Be Carnage', 'pt-BR': 'Venom: Tempo de Carnificina' }, studio: 'Sony Pictures', year: 2021, poster: '/pzKsRuKLFmYrW5Q0q8E8G78Tcgo.jpg', returnsIn: ['no-way-home'] },
  { id: 'morbius', line: 'sony-spider-man-universe', kind: 'film', tmdb: 526896, name: { en: 'Morbius', 'pt-BR': 'Morbius' }, studio: 'Sony Pictures', year: 2022, poster: '/Av8Z2jZhEm1FLkFzMThzz9hndJF.jpg' },
  { id: 'madame-web', line: 'sony-spider-man-universe', kind: 'film', tmdb: 634492, name: { en: 'Madame Web', 'pt-BR': 'Madame Teia' }, studio: 'Sony Pictures', year: 2024, poster: '/rULWuutDcN5NvtiZi4FRPzRYWSh.jpg' },
  { id: 'venom-the-last-dance', line: 'sony-spider-man-universe', kind: 'film', tmdb: 912649, name: { en: 'Venom: The Last Dance', 'pt-BR': 'Venom: A Última Rodada' }, studio: 'Sony Pictures', year: 2024, poster: '/vGXptEdgZIhPg3cGlc7e8sNPC2e.jpg' },
  { id: 'kraven-the-hunter', line: 'sony-spider-man-universe', kind: 'film', tmdb: 539972, name: { en: 'Kraven the Hunter', 'pt-BR': 'Kraven: O Caçador' }, studio: 'Sony Pictures', year: 2024, poster: '/1GvBhRxY6MELDfxFrete6BNhBB5.jpg' },
  // Spider-Noir: Sony's first Spider-Man Universe series (Andre, "lets add", 2026-12-17).
  { id: 'spider-noir', line: 'sony-spider-man-universe', kind: 'series', tmdb: 220102, name: { en: 'Spider-Noir', 'pt-BR': 'Spider-Noir' }, studio: 'Sony Pictures Television', year: 2026, poster: '/oD8WSVqz84ZRfelkr7JPeJwR9Iv.jpg' },
  // Sony Pictures Animation.
  { id: 'into-the-spider-verse', line: 'sony-animation', kind: 'film', tmdb: 324857, name: { en: 'Spider-Man: Into the Spider-Verse', 'pt-BR': 'Homem-Aranha no Aranhaverso' }, studio: 'Sony Pictures Animation', year: 2018, poster: '/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg' },
  { id: 'across-the-spider-verse', line: 'sony-animation', kind: 'film', tmdb: 569094, name: { en: 'Spider-Man: Across the Spider-Verse', 'pt-BR': 'Homem-Aranha: Através do Aranhaverso' }, studio: 'Sony Pictures Animation', year: 2023, poster: '/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg' },
  // Fox's X-Men: every film, Earth-10005's (the entry above says so).
  { id: 'x-men-2000', line: 'fox-x-men', kind: 'film', tmdb: 36657, name: { en: 'X-Men', 'pt-BR': 'X-Men: O Filme' }, studio: '20th Century Fox', year: 2000, poster: '/bRDAc4GogyS9ci3ow7UnInOcriN.jpg', returnsIn: ['deadpool-3'] },
  { id: 'x2', line: 'fox-x-men', kind: 'film', tmdb: 36658, name: { en: 'X2', 'pt-BR': 'X-Men 2' }, studio: '20th Century Fox', year: 2003, poster: '/bst4alFUXCxISwdRUKSMhhkrX1M.jpg', returnsIn: ['deadpool-3'] },
  { id: 'x-men-last-stand', line: 'fox-x-men', kind: 'film', tmdb: 36668, name: { en: 'X-Men: The Last Stand', 'pt-BR': 'X-Men: O Confronto Final' }, studio: '20th Century Fox', year: 2006, poster: '/a2xicU8DpKtRizOHjQLC1JyCSRS.jpg', returnsIn: ['marvels', 'deadpool-3'] },
  { id: 'x-men-origins-wolverine', line: 'fox-x-men', kind: 'film', tmdb: 2080, name: { en: 'X-Men Origins: Wolverine', 'pt-BR': 'X-Men Origens: Wolverine' }, studio: '20th Century Fox', year: 2009, poster: '/yj8LbTju1p7CUJg7US2unSBk33s.jpg' },
  { id: 'x-men-first-class', line: 'fox-x-men', kind: 'film', tmdb: 49538, name: { en: 'X-Men: First Class', 'pt-BR': 'X-Men: Primeira Classe' }, studio: '20th Century Fox', year: 2011, poster: '/hNEokmUke0dazoBhttFN0o3L7Xv.jpg' },
  { id: 'the-wolverine', line: 'fox-x-men', kind: 'film', tmdb: 76170, name: { en: 'The Wolverine', 'pt-BR': 'Wolverine: Imortal' }, studio: '20th Century Fox', year: 2013, poster: '/t2wVAcoRlKvEIVSbiYDb8d0QqqS.jpg' },
  { id: 'x-men-days-of-future-past', line: 'fox-x-men', kind: 'film', tmdb: 127585, name: { en: 'X-Men: Days of Future Past', 'pt-BR': 'X-Men: Dias de um Futuro Esquecido' }, studio: '20th Century Fox', year: 2014, poster: '/tYfijzolzgoMOtegh1Y7j2Enorg.jpg' },
  { id: 'deadpool-2016', line: 'fox-x-men', kind: 'film', tmdb: 293660, name: { en: 'Deadpool', 'pt-BR': 'Deadpool' }, studio: '20th Century Fox', year: 2016, poster: '/3E53WEZJqP6aM84D8CckXx4pIHw.jpg', returnsIn: ['deadpool-3'] },
  { id: 'x-men-apocalypse', line: 'fox-x-men', kind: 'film', tmdb: 246655, name: { en: 'X-Men: Apocalypse', 'pt-BR': 'X-Men: Apocalipse' }, studio: '20th Century Fox', year: 2016, poster: '/ikA8UhYdTGpqbatFa93nIf6noSr.jpg' },
  { id: 'logan', line: 'fox-x-men', kind: 'film', tmdb: 263115, name: { en: 'Logan', 'pt-BR': 'Logan' }, studio: '20th Century Fox', year: 2017, poster: '/fnbjcRDYn6YviCcePDnGdyAkYsB.jpg', returnsIn: ['deadpool-3'] },
  { id: 'deadpool-2', line: 'fox-x-men', kind: 'film', tmdb: 383498, name: { en: 'Deadpool 2', 'pt-BR': 'Deadpool 2' }, studio: '20th Century Fox', year: 2018, poster: '/gyfPKfFYcVW54MoqhYlwwDDIfJR.jpg', returnsIn: ['deadpool-3'] },
  { id: 'dark-phoenix', line: 'fox-x-men', kind: 'film', tmdb: 320288, name: { en: 'Dark Phoenix', 'pt-BR': 'X-Men: Fênix Negra' }, studio: '20th Century Fox', year: 2019, poster: '/cCTJPelKGLhALq3r51A9uMonxKj.jpg' },
  { id: 'new-mutants', line: 'fox-x-men', kind: 'film', tmdb: 340102, name: { en: 'The New Mutants', 'pt-BR': 'Os Novos Mutantes' }, studio: '20th Century Studios', year: 2020, poster: '/xiDGcXJTvu1lazFRYip6g1eLt9c.jpg' },
  // Other studios' Marvel films that Deadpool & Wolverine brings a character back from.
  { id: 'blade-1998', line: 'other', kind: 'film', tmdb: 36647, name: { en: 'Blade', 'pt-BR': 'Blade: O Caçador de Vampiros' }, studio: 'New Line Cinema', year: 1998, poster: '/oWT70TvbsmQaqyphCZpsnQR7R32.jpg', returnsIn: ['deadpool-3'] },
  { id: 'daredevil-2003', line: 'other', kind: 'film', tmdb: 9480, name: { en: 'Daredevil', 'pt-BR': 'Demolidor: O Homem Sem Medo' }, studio: '20th Century Fox', year: 2003, poster: '/oCDBwSkntYamuw8VJIxMRCtDBmi.jpg', returnsIn: ['deadpool-3'] },
  { id: 'elektra-2005', line: 'other', kind: 'film', tmdb: 9947, name: { en: 'Elektra', 'pt-BR': 'Elektra' }, studio: '20th Century Fox', year: 2005, poster: '/delKBZg2QeVH2FMdU7YOuZSIG4Q.jpg', returnsIn: ['deadpool-3'] },
  { id: 'fantastic-four-2005', line: 'other', kind: 'film', tmdb: 9738, name: { en: 'Fantastic Four', 'pt-BR': 'Quarteto Fantástico' }, studio: '20th Century Fox', year: 2005, poster: '/4YMcYEFS8sFuW3soP1HVmgR3cSm.jpg', returnsIn: ['deadpool-3'] },
];

export const MULTIVERSE: Explainer = {
  id: 'multiverse-explained',
  published: '2026-12-14',
  minutes: 8,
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
    en: 'Every way the story could have gone, and the six Earths the MCU visits, before Avengers: Doomsday.',
    'pt-BR': 'Cada caminho que a história poderia ter seguido, e as seis Terras que o MCU visita, antes de Vingadores: Doutor Destino.',
  },
  promoSpoils: [],
  art: ['loki-s1', 'multiverse-madness', 'deadpool-3'],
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
    { earth: '828', note: { en: 'The Fantastic Four’s Earth, met in Thunderbolts*.', 'pt-BR': 'A Terra do Quarteto Fantástico, vista em Thunderbolts*.' }, spoils: ['thunderbolts'],
      noteFirst: { en: 'The Fantastic Four’s Earth, a retro-futurist 1960s.', 'pt-BR': 'A Terra do Quarteto Fantástico, uns anos 1960 retrofuturistas.' } },
    { earth: '10005', note: { en: 'The Fox X-Men’s Earth, in Deadpool & Wolverine.', 'pt-BR': 'A Terra dos X-Men da Fox, em Deadpool & Wolverine.' }, spoils: [] },
    { earth: '86445', note: { en: 'Animated. Norman Osborn mentors Peter Parker.', 'pt-BR': 'Animada. Norman Osborn é o mentor de Peter Parker.' }, spoils: [] },
    { earth: '838', visited: true, note: { en: 'Visited in Doctor Strange in the Multiverse of Madness.', 'pt-BR': 'Visitada em Doutor Estranho no Multiverso da Loucura.' }, spoils: [] },
    { earth: '96283', visited: true, note: { en: 'Tobey Maguire’s Spider-Man, in No Way Home.', 'pt-BR': 'O Homem-Aranha de Tobey Maguire, em Sem Volta Para Casa.' }, spoils: ['no-way-home'],
      noteFirst: { en: 'Another Earth, reached in No Way Home.', 'pt-BR': 'Outra Terra, alcançada em Sem Volta Para Casa.' } },
    { earth: '120703', visited: true, note: { en: 'Andrew Garfield’s Spider-Man, in the same film.', 'pt-BR': 'O Homem-Aranha de Andrew Garfield, no mesmo filme.' }, spoils: ['no-way-home'],
      noteFirst: { en: 'One more Earth, reached in the same film.', 'pt-BR': 'Mais uma Terra, alcançada no mesmo filme.' } },
  ],
  sagas: [
    { en: 'The Infinity Saga · Phases 1–3 · 2008–2019', 'pt-BR': 'A Saga do Infinito · Fases 1–3 · 2008–2019' },
    { en: 'The Multiverse Saga · Phases 4–6 · 2021–2027', 'pt-BR': 'A Saga do Multiverso · Fases 4–6 · 2021–2027' },
    { en: 'After Secret Wars · 2028 on', 'pt-BR': 'Depois de Guerras Secretas · 2028 em diante' },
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
          en: 'Every Earth is a whole universe. The MCU follows six of them, and meets a few more along the way.',
          'pt-BR': 'Cada Terra é um universo inteiro. O MCU acompanha seis delas, e encontra mais algumas pelo caminho.',
        }, spoils: [] },
        { aside: {
          title: { en: 'A note on numbers', 'pt-BR': 'Uma nota sobre os números' },
          body: {
            en: 'Marvel’s reference books long called the movie universe Earth-199999. Doctor Strange in the Multiverse of Madness names it Earth-616 on screen, so this explainer does too. Earths that are never numbered on screen keep the number Marvel’s reference material gives them.',
            'pt-BR': 'Os livros de referência da Marvel chamaram por muito tempo o universo dos filmes de Terra-199999. Doutor Estranho no Multiverso da Loucura o chama de Terra-616 na tela, e este explicativo também. As Terras que nunca recebem um número na tela ficam com o número que o material de referência da Marvel lhes dá.',
          },
        }, spoils: [] },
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
          en: 'The MCU’s 72 films and shows, released and coming, are set on six Earths. Nearly all of them happen on one, the Sacred Timeline. The other five each have a story or two of their own.',
          'pt-BR': 'Os 72 filmes e séries do MCU, lançados e por vir, se passam em seis Terras. Quase todos acontecem em uma só, a Linha do Tempo Sagrada. As outras cinco têm, cada uma, uma ou duas histórias próprias.',
        } },
        { entries: [
          {
            earth: '616',
            name: { en: 'Earth-616, the Sacred Timeline', 'pt-BR': 'Terra-616, a Linha do Tempo Sagrada' },
            studio: { en: 'Marvel Studios', 'pt-BR': 'Marvel Studios' },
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
              'pt-BR': 'A Terra do Quarteto Fantástico, uns anos 1960 retrofuturistas fora da Linha do Tempo Sagrada. Uma cena pós-créditos de Thunderbolts* mostra a nave deles chegando à Terra-616.',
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
            chars: ['deadpool', 'wolverine', 'happy', 'gambit'],
            posters: ['deadpool-3'],
            spoils: ['deadpool-3', 'endgame'],
            blurbFirst: {
              en: 'The Earth of Fox’s X-Men films, named on screen in Deadpool & Wolverine, where the TVA comes for Wade Wilson.',
              'pt-BR': 'A Terra dos filmes dos X-Men da Fox, nomeada na tela em Deadpool & Wolverine, onde a AVT vem buscar Wade Wilson.',
            },
            // Happy and Gambit are cameos.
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
        en: 'A few more Earths turn up only inside other stories, when MCU characters visit them or people from them cross over, and one is only ever seen on a TVA screen.',
        'pt-BR': 'Mais algumas Terras só aparecem dentro de outras histórias, quando personagens do MCU as visitam ou gente de lá atravessa, e uma só é vista numa tela da AVT.',
      },
      blocks: [
        { p: {
          en: 'Some Earths only turn up inside another Earth’s story. MCU characters spend part of a film there, or people from there come to the Sacred Timeline. One is only ever seen on a TVA screen. No film or show is set on them.',
          'pt-BR': 'Algumas Terras só aparecem dentro da história de outra Terra. Personagens do MCU passam parte de um filme nelas, ou pessoas de lá vêm para a Linha do Tempo Sagrada. Uma só é vista numa tela da AVT. Nenhum filme ou série se passa nelas.',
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
            subFirst: { en: 'No Way Home brings visitors from other Earths onto the Sacred Timeline. Who they are is the film’s to tell.', 'pt-BR': 'Sem Volta Para Casa traz visitantes de outras Terras para a Linha do Tempo Sagrada. Quem eles são, o filme conta.' },
            items: [
              {
                earth: '96283', how: 'visitors', seenIn: 'no-way-home', chars: ['peter-raimi'],
                blurb: {
                  en: 'Tobey Maguire’s Spider-Man. He crosses into No Way Home along with his old enemies Doctor Octopus, the Green Goblin and Sandman.',
                  'pt-BR': 'O Homem-Aranha de Tobey Maguire. Ele atravessa para Sem Volta Para Casa junto com seus velhos inimigos Doutor Octopus, Duende Verde e Homem-Areia.',
                },
              },
              {
                earth: '120703', how: 'visitors', seenIn: 'no-way-home', chars: ['peter-webb'],
                blurb: {
                  en: 'Andrew Garfield’s Spider-Man, also pulled into No Way Home, with Electro and the Lizard.',
                  'pt-BR': 'O Homem-Aranha de Andrew Garfield, também puxado para Sem Volta Para Casa, com Electro e o Lagarto.',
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
      ],
    },
    {
      title: { en: 'Outside the MCU', 'pt-BR': 'Fora do MCU' },
      // Facts only: which crossing happens where is the titles' to tell
      // (V6 orchestrator, 2026-12-17, after Beyond MCU Round 2).
      spoils: [],
      blocks: [
        { p: {
          en: 'The MCU, the Marvel Cinematic Universe, is the shared story Marvel Studios began with Iron Man in 2008: the films and Disney+ shows that follow one continuity. Those are the 72 this explainer counts.',
          'pt-BR': 'O MCU, o Universo Cinematográfico Marvel, é a história compartilhada que a Marvel Studios começou com Homem de Ferro em 2008: os filmes e as séries do Disney+ que seguem uma só continuidade. São os 72 que este explicativo conta.',
        } },
        // "Three" is typed: the studio lines the filter below keeps (ship-batch,
        // "Counts in copy").
        { p: {
          en: 'Marvel characters also star in films and series other studios made, each with its own continuity. Three of those studio lines come up in this explainer. They aren’t part of the MCU.',
          'pt-BR': 'Personagens da Marvel também estrelam filmes e séries feitos por outros estúdios, cada um com sua própria continuidade. Três dessas linhas de estúdio aparecem neste explicativo. Elas não fazem parte do MCU.',
        } },
        // Only the lines this explainer names. Blade, Daredevil, Elektra and
        // Fantastic Four (2005) would point at Deadpool & Wolverine's cameos
        // (Beyond MCU's overlap review, Andre: "Apply all").
        { outside: OUTSIDE_MCU.filter((f) => f.line === 'fox-x-men' || f.line === 'sony-spider-man' || f.line === 'sony-animation') },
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
          { title: 'multiverse-madness', why: { en: 'Strange walks into Earth-838.', 'pt-BR': 'Estranho entra na Terra-838.' }, spoils: [] },
        ] },
      ],
    },
  ],
};

// Every Spider-Man in the MCU (Notion "In depth: Every Spider-Man in the MCU",
// V6 Batch 18). Board: Explorations "✅ Every Spider-Man · approved", Figma
// version "Every Spider-Man · approved 2026-12-15". The hero index is the
// approved Option C: Peter's 11 films and shows, grouped by Earth.
export const SPIDER_MAN: Explainer = {
  id: 'every-spider-man',
  published: '2026-12-15',
  minutes: 6,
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
    en: 'Five Peter Parkers on five Earths, before Your Friendly Neighborhood Spider-Man Season 2.',
    'pt-BR': 'Cinco Peter Parkers em cinco Terras, antes da segunda temporada de Seu Amigão da Vizinhança: Homem-Aranha.',
  },
  promoFirst: {
    en: 'Every Peter Parker and his Earth, before Your Friendly Neighborhood Spider-Man Season 2.',
    'pt-BR': 'Cada Peter Parker e sua Terra, antes da segunda temporada de Seu Amigão da Vizinhança: Homem-Aranha.',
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
  subject: { char: 'peter', name: { en: 'Peter', 'pt-BR': 'Peter' } },
  // Explorations "✅ 35 · Spider-Man actor photos", the approved board
  // (Andre, 2026-12-17). The two Sony Peters are No Way Home's to show.
  who: {
    title: { en: 'The five Peters', 'pt-BR': 'Os cinco Peters' },
    titleFirst: { en: 'The Peters', 'pt-BR': 'Os Peters' },
    cards: [
      { name: 'Tom Holland', earth: '616', card: 'card-holland.jpg' },
      { name: 'Hudson Thames', earth: 'whatif', card: 'card-zombie-hunter.jpg', role: 'voice' },
      { name: 'Hudson Thames', earth: '86445', card: 'card-earth-86445.jpg', role: 'voice' },
      { name: 'Tobey Maguire', earth: '96283', card: 'card-maguire.jpg', role: 'visitor', spoils: ['no-way-home'] },
      { name: 'Andrew Garfield', earth: '120703', card: 'card-garfield.jpg', role: 'visitor', spoils: ['no-way-home'] },
    ],
    held: {
      name: { en: 'Two more', 'pt-BR': 'Mais dois' },
      note: { en: 'Hidden in First watch', 'pt-BR': 'Ocultos no Primeira vez' },
      body: {
        en: 'Two more Peters arrive in Spider-Man: No Way Home. They show up here once you’ve seen it.',
        'pt-BR': 'Mais dois Peters chegam em Homem-Aranha: Sem Volta para Casa. Eles aparecem aqui depois que você assistir.',
      },
    },
  },
  chapters: [
    {
      title: { en: 'One name, five Peter Parkers', 'pt-BR': 'Um nome, cinco Peter Parkers' },
      // The two Sony Spider-Men in No Way Home, in the heading too.
      spoils: ['no-way-home'],
      titleFirst: { en: 'One name, many Earths', 'pt-BR': 'Um nome, muitas Terras' },
      summaryFirst: {
        en: 'Peter Parker is Spider-Man on more than one Earth: Tom Holland’s on the Sacred Timeline, and two animated Peters, one in What If…? and one on Earth-86445.',
        'pt-BR': 'Peter Parker é o Homem-Aranha em mais de uma Terra: o de Tom Holland, na Linha do Tempo Sagrada, e dois Peters animados, um em What If…? e outro na Terra-86445.',
      },
      blocks: [
        { p: {
          en: 'Spider-Man joins the MCU in Captain America: Civil War, in 2016, after Sony Pictures, which holds his film rights, agreed to share him with Marvel Studios. Since then the MCU has met five Peter Parkers. Three have films and shows of their own: Tom Holland’s on the Sacred Timeline, an animated Peter who fights through a zombie outbreak in What If…?, and another animated Peter on Earth-86445, mentored by Norman Osborn.',
          'pt-BR': 'O Homem-Aranha chega ao MCU em Capitão América: Guerra Civil, em 2016, depois que a Sony Pictures, dona dos direitos dele no cinema, aceitou dividi-lo com a Marvel Studios. Desde então o MCU já conheceu cinco Peter Parkers. Três têm filmes e séries próprios: o de Tom Holland, na Linha do Tempo Sagrada, um Peter animado que enfrenta um surto de zumbis em What If…?, e outro Peter animado na Terra-86445, orientado por Norman Osborn.',
        } },
        { p: {
          en: 'The other two come from Sony’s earlier films. Tobey Maguire’s and Andrew Garfield’s Spider-Men cross into Spider-Man: No Way Home, and that one film is all the MCU shows of them.',
          'pt-BR': 'Os outros dois vêm dos filmes anteriores da Sony. Os Homens-Aranha de Tobey Maguire e de Andrew Garfield atravessam para Homem-Aranha: Sem Volta para Casa, e esse filme é tudo o que o MCU mostra deles.',
        } },
        { quote: {
          en: 'Every one of them is Peter Parker. What changes is the Earth he lives on, and who shows him the way.',
          'pt-BR': 'Todos eles são Peter Parker. O que muda é a Terra onde ele vive, e quem lhe mostra o caminho.',
        }, spoils: [] },
        { aside: {
          title: { en: 'A note on names and numbers', 'pt-BR': 'Uma nota sobre nomes e números' },
          body: {
            en: 'All five are called Peter Parker on screen, so this explainer tells them apart by the actor who plays them, or by their Earth. Only Earth-616 is numbered on screen, in Doctor Strange in the Multiverse of Madness. The other Earths keep the numbers Marvel’s reference material gives them, as in The Multiverse, explained.',
            'pt-BR': 'Os cinco se chamam Peter Parker na tela, então este explicativo os diferencia pelo ator que os interpreta, ou pela Terra deles. Só a Terra-616 recebe um número na tela, em Doutor Estranho no Multiverso da Loucura. As outras Terras ficam com os números que o material de referência da Marvel lhes dá, como em O Multiverso, explicado.',
          },
          // "All five" counts No Way Home's visitors.
          bodyFirst: {
            en: 'Every Peter here is called Peter Parker on screen, so this explainer tells them apart by the actor who plays them, or by their Earth. Only Earth-616 is numbered on screen, in Doctor Strange in the Multiverse of Madness. The other Earths keep the numbers Marvel’s reference material gives them, as in The Multiverse, explained.',
            'pt-BR': 'Todos os Peters daqui se chamam Peter Parker na tela, então este explicativo os diferencia pelo ator que os interpreta, ou pela Terra deles. Só a Terra-616 recebe um número na tela, em Doutor Estranho no Multiverso da Loucura. As outras Terras ficam com os números que o material de referência da Marvel lhes dá, como em O Multiverso, explicado.',
          },
        }, spoils: ['no-way-home'] },
      ],
    },
    {
      title: { en: 'Spider-Men with films and shows of their own', 'pt-BR': 'Homens-Aranha com filmes e séries próprios' },
      // No Way Home's spell and where it leaves Peter (Brand New Day "on his
      // own"); the zombie Peter surviving What If…?'s episode.
      spoils: ['no-way-home', 'what-if'],
      summaryFirst: {
        en: 'Three Peter Parkers have films and shows of their own: Tom Holland’s on the Sacred Timeline, a Peter in What If…?’s zombie branch, and the animated Peter of Earth-86445, mentored by Norman Osborn.',
        'pt-BR': 'Três Peter Parkers têm filmes e séries próprios: o de Tom Holland, na Linha do Tempo Sagrada, um Peter na ramificação zumbi de What If…? e o Peter animado da Terra-86445, orientado por Norman Osborn.',
      },
      blocks: [
        { p: {
          en: 'Three Peter Parkers have stories of their own in the MCU, 11 films and shows between them. Most belong to one of them: Tom Holland’s, on the Sacred Timeline.',
          'pt-BR': 'Três Peter Parkers têm histórias próprias no MCU, 11 filmes e séries entre eles. A maioria é de um deles: o de Tom Holland, na Linha do Tempo Sagrada.',
        } },
        { entries: [
          {
            earth: '616',
            name: { en: 'Tom Holland’s Spider-Man', 'pt-BR': 'O Homem-Aranha de Tom Holland' },
            studio: { en: 'Marvel Studios and Sony Pictures', 'pt-BR': 'Marvel Studios e Sony Pictures' },
            blurb: {
              en: 'A teenager from Queens whom Tony Stark recruits in Captain America: Civil War. He fights beside the Avengers in Infinity War and Endgame, takes a school trip to Europe in Far From Home, and asks Doctor Strange for a spell in No Way Home that opens the way to other Earths. In Spider-Man: Brand New Day he protects New York on his own.',
              'pt-BR': 'Um adolescente do Queens que Tony Stark recruta em Capitão América: Guerra Civil. Ele luta ao lado dos Vingadores em Guerra Infinita e Ultimato, faz uma viagem escolar pela Europa em Longe de Casa e, em Sem Volta para Casa, pede ao Doutor Estranho um feitiço que abre caminho para outras Terras. Em Homem-Aranha: Um Novo Dia, ele protege Nova York sozinho.',
            },
            chars: ['peter', 'tony', 'happy', 'strange'],
            posters: ['homecoming', 'no-way-home', 'brand-new-day'],
            portrait: 'circle-peter.jpg',
            // The spell, and Brand New Day "on his own", give No Way Home away.
            spoils: ['no-way-home'],
            blurbFirst: {
              en: 'A teenager from Queens whom Tony Stark recruits in Captain America: Civil War. He fights beside the Avengers in Infinity War and Endgame, takes a school trip to Europe in Far From Home, and asks Doctor Strange for help in No Way Home. Spider-Man: Brand New Day picks up his story from there.',
              'pt-BR': 'Um adolescente do Queens que Tony Stark recruta em Capitão América: Guerra Civil. Ele luta ao lado dos Vingadores em Guerra Infinita e Ultimato, faz uma viagem escolar pela Europa em Longe de Casa e, em Sem Volta para Casa, pede ajuda ao Doutor Estranho. Homem-Aranha: Um Novo Dia continua a história dele a partir daí.',
            },
          },
          {
            earth: 'whatif',
            name: { en: 'Peter Parker, zombie hunter', 'pt-BR': 'Peter Parker, caçador de zumbis' },
            nameFirst: { en: 'Peter Parker, in a zombie outbreak', 'pt-BR': 'Peter Parker, num surto de zumbis' },
            studio: { en: 'Marvel Studios Animation', 'pt-BR': 'Marvel Studios Animation' },
            blurb: {
              en: 'In one branch of What If…?, a virus turns most of the Avengers into zombies, and Peter is one of the few heroes still standing. Marvel Zombies goes back to that world, and to him, years later.',
              'pt-BR': 'Numa ramificação de What If…?, um vírus transforma a maioria dos Vingadores em zumbis, e Peter é um dos poucos heróis que continuam de pé. Marvel Zombies volta a esse mundo, e a ele, anos depois.',
            },
            chars: ['peter', 'scott', 'hope', 'kamala'],
            posters: ['what-if', 'marvel-zombies'],
            portrait: 'circle-zombie-hunter.jpg',
            portraitNote: { en: 'Art from the show · voiced by Hudson Thames', 'pt-BR': 'Arte da série · voz de Hudson Thames' },
            // That he's still standing, and back in Marvel Zombies.
            spoils: ['what-if'],
            blurbFirst: {
              en: 'In one branch of What If…?, a virus spreads through the Avengers and turns heroes into zombies, and Peter is caught in the middle of it. Marvel Zombies goes back to that world years later.',
              'pt-BR': 'Numa ramificação de What If…?, um vírus se espalha entre os Vingadores e transforma heróis em zumbis, e Peter fica no meio disso. Marvel Zombies volta a esse mundo anos depois.',
            },
          },
          {
            earth: '86445',
            name: { en: 'The Peter of Earth-86445', 'pt-BR': 'O Peter da Terra-86445' },
            studio: { en: 'Marvel Studios Animation', 'pt-BR': 'Marvel Studios Animation' },
            blurb: {
              en: 'An animated Earth where Norman Osborn, not Tony Stark, mentors Peter Parker. Your Friendly Neighborhood Spider-Man follows his first year: a new school, new friends, an internship at Oscorp and his first fights, from Doctor Strange on day one to Daredevil. Season 2 arrives January 13, 2027.',
              'pt-BR': 'Uma Terra animada em que Norman Osborn, e não Tony Stark, orienta Peter Parker. Seu Amigão da Vizinhança: Homem-Aranha acompanha o primeiro ano dele: escola nova, amigos novos, um estágio na Oscorp e as primeiras lutas, do Doutor Estranho no primeiro dia ao Demolidor. A segunda temporada chega em 13 de janeiro de 2027.',
            },
            chars: ['peter', 'strange', 'matt'],
            posters: ['friendly-spidey', 'friendly-spidey-s2'],
            portrait: 'circle-earth-86445.jpg',
            portraitNote: { en: 'Art from the show · voiced by Hudson Thames', 'pt-BR': 'Arte da série · voz de Hudson Thames' },
            spoils: [],
          },
        ] },
        { aside: {
          title: { en: 'One voice, two Peters', 'pt-BR': 'Uma voz, dois Peters' },
          body: {
            en: 'Hudson Thames voices both animated Peter Parkers, in What If…?, Marvel Zombies and Your Friendly Neighborhood Spider-Man. They are still two different people: the zombie hunter lives in a branch of the What If…? multiverse, and the Peter of Earth-86445 has an Earth of his own.',
            'pt-BR': 'Hudson Thames dá voz aos dois Peter Parkers animados, em What If…?, Marvel Zombies e Seu Amigão da Vizinhança: Homem-Aranha. Ainda assim, são duas pessoas diferentes: o caçador de zumbis vive numa ramificação do multiverso de What If…?, e o Peter da Terra-86445 tem uma Terra só dele.',
          },
          // Voicing Peter in Marvel Zombies says he survives What If…?.
          bodyFirst: {
            en: 'Hudson Thames voices both animated Peter Parkers, the one in What If…? and the one in Your Friendly Neighborhood Spider-Man. They are still two different people: one lives in a branch of the What If…? multiverse, and the Peter of Earth-86445 has an Earth of his own.',
            'pt-BR': 'Hudson Thames dá voz aos dois Peter Parkers animados, o de What If…? e o de Seu Amigão da Vizinhança: Homem-Aranha. Ainda assim, são duas pessoas diferentes: um vive numa ramificação do multiverso de What If…?, e o Peter da Terra-86445 tem uma Terra só dele.',
          },
        }, spoils: ['what-if'] },
      ],
    },
    {
      title: { en: 'Spider-Men seen only in passing', 'pt-BR': 'Homens-Aranha vistos só de passagem' },
      // The heading says more Spider-Men turn up, which is No Way Home's.
      spoils: ['no-way-home'],
      titleFirst: { en: 'Other Earths, in passing', 'pt-BR': 'Outras Terras, de passagem' },
      summaryFirst: {
        en: 'Other Earths the MCU only brushes past.',
        'pt-BR': 'Outras Terras por onde o MCU só passa de raspão.',
      },
      blocks: [
        { p: {
          en: 'Two more Spider-Men only turn up inside Tom Holland’s story. A spell gone wrong in No Way Home pulls them onto the Sacred Timeline, along with enemies from their own films. Their Earths are never shown, and their films are outside the MCU.',
          'pt-BR': 'Mais dois Homens-Aranha só aparecem dentro da história de Tom Holland. Um feitiço que dá errado em Sem Volta para Casa os puxa para a Linha do Tempo Sagrada, junto com inimigos dos filmes deles. As Terras deles nunca aparecem, e os filmes deles estão fora do MCU.',
        } },
        { groups: [
          {
            title: { en: 'Visitors to the Sacred Timeline', 'pt-BR': 'Visitantes da Linha do Tempo Sagrada' },
            sub: { en: 'These Spider-Men come to the Sacred Timeline in No Way Home. Their own Earth is never shown.', 'pt-BR': 'Estes Homens-Aranha vêm para a Linha do Tempo Sagrada em Sem Volta para Casa. A Terra deles nunca aparece.' },
            // Who the visitors are is the spoiler, so First watch shows the
            // group's heading and this line only.
            spoils: ['no-way-home'],
            subFirst: { en: 'No Way Home brings visitors from other Earths onto the Sacred Timeline. Who they are is the film’s to tell.', 'pt-BR': 'Sem Volta para Casa traz visitantes de outras Terras para a Linha do Tempo Sagrada. Quem eles são, o filme conta.' },
            items: [
              {
                earth: '96283', how: 'visitors', seenIn: 'no-way-home', chars: ['peter-raimi'], portrait: 'circle-peter-raimi.jpg',
                blurb: {
                  en: 'Tobey Maguire’s Spider-Man, from Sam Raimi’s trilogy. He crosses into No Way Home, and so do his old enemies Doctor Octopus, the Green Goblin and Sandman.',
                  'pt-BR': 'O Homem-Aranha de Tobey Maguire, da trilogia de Sam Raimi. Ele atravessa para Sem Volta para Casa, assim como seus velhos inimigos Doutor Octopus, Duende Verde e Homem-Areia.',
                },
              },
              {
                earth: '120703', how: 'visitors', seenIn: 'no-way-home', chars: ['peter-webb'], portrait: 'circle-peter-webb.jpg',
                blurb: {
                  en: 'Andrew Garfield’s Spider-Man, from Marc Webb’s two films. He crosses into No Way Home too, and so do Electro and the Lizard.',
                  'pt-BR': 'O Homem-Aranha de Andrew Garfield, dos dois filmes de Marc Webb. Ele também atravessa para Sem Volta para Casa, assim como Electro e o Lagarto.',
                },
              },
            ],
          },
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
          en: 'The MCU, the Marvel Cinematic Universe, is the shared story Marvel Studios began with Iron Man in 2008: the films and Disney+ shows that follow one continuity.',
          'pt-BR': 'O MCU, o Universo Cinematográfico Marvel, é a história compartilhada que a Marvel Studios começou com Homem de Ferro em 2008: os filmes e as séries do Disney+ que seguem uma só continuidade.',
        } },
        { p: {
          en: 'Sony’s other Spider-Man films each keep their own continuity, and none of them is part of the MCU.',
          'pt-BR': 'Os outros filmes do Homem-Aranha da Sony mantêm cada um a sua própria continuidade, e nenhum deles faz parte do MCU.',
        } },
        // Sony's three Spider-Man lines: live action, the Spider-Man Universe
        // and the animated films (🚧 33, Round 5).
        { outside: OUTSIDE_MCU.filter((f) => f.line === 'sony-spider-man' || f.line === 'sony-spider-man-universe' || f.line === 'sony-animation'), lines: 'sony' },
      ],
    },
    {
      title: { en: 'Where to start', 'pt-BR': 'Por onde começar' },
      // Its stops carry their own spoils.
      spoils: [],
      blocks: [
        { p: {
          en: 'Four films and shows introduce every Spider-Man the MCU follows. Watch them in this order and you’re ready for Season 2. For Tom Holland’s whole story, the Spider-Man guide has all seven of his films.',
          'pt-BR': 'Quatro filmes e séries apresentam todos os Homens-Aranha que o MCU acompanha. Assista nesta ordem e você estará pronto para a segunda temporada. Para a história inteira de Tom Holland, o guia do Homem-Aranha tem os sete filmes dele.',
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
export const EXPLAINERS: Explainer[] = [SPIDER_MAN, MULTIVERSE];

export const explainerById = (id: string) => EXPLAINERS.find((e) => e.id === id) || null;

/** Every title an explainer gives away, in order of first
 *  mention: what its spoiler notice names (Notion "Spoilers: a first-watch
 *  mode…"; the notice is approved as the first piece to ship). */
export const explainerSpoils = (ex: Explainer): string[] => {
  const all = [...ex.introSpoils, ...ex.dekSpoils, ...ex.promoSpoils];
  for (const c of ex.chapters) {
    all.push(...(c.spoils || []));
    for (const b of c.blocks) if ('stops' in b) for (const st of b.stops) all.push(...st.spoils);
  }
  return [...new Set(all)];
};

/** The Explainer promo (B2) takes the Guides hero slot when this is on. Off
 *  until a few weeks after Avengers: Doomsday (Andre, 2026-12-14: "let's
 *  build it, but not use it right now"). */
export const EXPLAINER_PROMO: { on: boolean; id: string } = { on: false, id: 'multiverse-explained' };

/** The banner that closes each explainer's Outside the MCU chapter, the
 *  "see all" into the complete guide (Explorations 🚧 33, Round 5; Notion
 *  "Explainers' Outside the MCU: related studio line rows and the complete
 *  guide banner"). On since 2026-12-17: until the complete guide page ships
 *  (🚧 34), its button opens the Guides page (Andre: "Open Guides page"), so
 *  it never leads nowhere. The id isn't a page yet, so it sits below
 *  EXPLAINERS, which qa/test-previews reads as the explainer pages. The outside counts are typed
 *  from Marvel on screen: Works (72 works in 12 studio lines, 2026-12-16):
 *  recheck them whenever Works changes. The MCU's count is the catalog's. */
export const COMPLETE_GUIDE: {
  on: boolean; id: string; outside: number; lines: number;
  posters: string[]; phonePosters: string[]; morePosters: Record<string, string>;
} = {
  on: true,
  id: 'complete-guide',
  outside: 73,
  lines: 12,
  // One poster from each of six lines, as the banner draws them: OUTSIDE_MCU
  // ids, or morePosters for a work the explainers don't list.
  posters: ['x-men-2000', 'spider-man-2002', 'venom-2018', 'into-the-spider-verse', 'blade-1998', 'daredevil-netflix'],
  // Phones show four.
  phonePosters: ['x-men-2000', 'spider-man-2002', 'into-the-spider-verse', 'daredevil-netflix'],
  morePosters: { 'daredevil-netflix': '/QWbPaDxiB6LW2LjASknzYBvjMj.jpg' },
};
