// Marvel's films and series made outside the MCU, and the people in them:
// the 78 works and 437 characters that Notion keeps in "Marvel on screen:
// Works" and "Marvel on screen: Characters" (the content pass of 2026-12-18,
// checked against TMDB and a second source; the titles check of 2026-12-27
// moved Netflix's six series into the MCU and added early TV; Agents of
// S.H.I.E.L.D. and Agent Carter followed on 2026-12-28). Kept apart from the MCU catalog
// in data.ts: nothing here is on the MCU timeline.
//
// Generated, not written by hand. To change a fact, change it in Notion, then
// regenerate this file from Notion and run the catalog-change checks
// (.claude/skills/catalog-change). The explainers' outside grids
// (OUTSIDE_MCU in explainers-data.ts) and the Complete Guide read the works
// from here, so their counts move with this file: recheck the in-page counts
// whenever it changes.
//
// - Ids are permanent and never a catalog id: Nicolas Cage's Ghost Rider is
//   ghost-rider-2007, because ghost-rider is the MCU's.
// - A character that is the MCU's own person (Same as MCU: same) keeps the
//   catalog's CHARACTERS key as its id (deadpool,
//   peter-raimi, peter-webb).
// - Facts, not plot: synopses set a work up and stop. What a First watch
//   visitor must not read sits in `meets` and in the Earths' `spoils`, which
//   name the catalog titles they give away.

import type { Loc, StudioLine } from './explainers-data';

/** TMDB's genres, as Notion lists them. */
export type Genre = 'Action' | 'Adventure' | 'Science Fiction' | 'Fantasy' | 'Drama' | 'Comedy' | 'Thriller' | 'Horror'
  | 'Crime' | 'Animation' | 'Family' | 'Mystery' | 'Romance';

/** An Earth a work outside the MCU is set on (Notion "Marvel on screen:
 *  Earths"). Lane and visited Earths (10005, 96283, 120703) are also in
 *  earths-data.ts and take their names from the locales (reality.<id>). */
export type OutsideEarth = {
  id: string;
  number?: string;
  name?: Loc;
  nickname?: Loc;
  /** Where the number comes from, as the Earth entry says it. */
  numberLine: Loc;
  named: 'on-screen' | 'official' | 'handbook' | 'wiki' | 'unconfirmed' | 'fan' | 'none';
  tier: 'lane' | 'visited' | 'outside';
  /** Catalog titles the Earth gives away to a First watch visitor. */
  spoils?: string[];
};

/** Where a work meets the MCU (Notion Works "Links").
 *  - earth: it becomes an MCU Earth in `title`.
 *  - in: its people come into the MCU title.
 *  - out: MCU people, or a scene, come into the work from the MCU title.
 *  - variant: the MCU title has another version of its character, played by
 *    the same performer (Anson Mount's Black Bolt), who doesn't cross over.
 *  - echo: a nod in the work to the MCU title, no crossing. */
export type OutsideMeet = {
  how: 'earth' | 'in' | 'out' | 'variant' | 'echo';
  /** A catalog title id. */
  title: string;
  earth?: string;
  /** Outside character ids. */
  chars?: string[];
  /** Catalog CHARACTERS keys. */
  mcuChars?: string[];
};

export type OutsideWork = {
  /** Permanent, like a catalog id, and never one of the catalog's. */
  id: string;
  line: StudioLine;
  kind: 'film' | 'series';
  tmdb: number;
  name: Loc;
  studio: string;
  year: number;
  /** A TMDB poster path (MEDIA.poster_base). */
  poster: string;
  /** First US release (films) or first air date (series). */
  released: string;
  lastAired?: string;
  /** Minutes, films only. */
  runtime?: number;
  seasons?: number;
  episodes?: number;
  genres: Genre[];
  synopsis: Loc;
  /** OUTSIDE_EARTHS ids. Empty where no Earth is named. */
  earths: string[];
  /** brought-in: the MCU has taken it in (Fox's X-Men as Earth-10005). */
  status: 'outside' | 'brought-in';
  meets: OutsideMeet[];
  /** Catalog titles that bring back a character from it (the explainers'
   *  grids, data only). */
  returnsIn?: string[];
  /** OUTSIDE_CHARACTERS ids, in billing order. */
  cast: string[];
};

export type OutsideCharacter = {
  /** Permanent. name-actor's-surname, or the catalog key (see above). */
  id: string;
  name: string;
  /** The hero or villain name, where they have one. */
  aka?: Loc;
  actor: string;
  actorNote?: Loc;
  tmdbPerson: number;
  /** A TMDB profile path (MEDIA.profile_base). Two have none. */
  portrait?: string;
  /** The line of their first work. */
  line: StudioLine;
  /** OUTSIDE_WORKS ids, in release order. */
  works: string[];
  /** The catalog CHARACTERS key for who they are in the comics, where the MCU
   *  has that character. */
  identity?: string;
  /** The MCU character they are, or may be. */
  mcu?: string;
  /** same: the MCU's own person. variant: another version (Jackman's Logan).
   *  unconfirmed: the same performer and name, not said to be the same. */
  same?: 'same' | 'variant' | 'unconfirmed';
  /** They appear in an MCU title. */
  crosses?: true;
};

export const OUTSIDE_EARTHS: OutsideEarth[] = [
  { id: '96283', number: '96283', numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'visited', spoils: ['no-way-home'] },
  { id: '120703', number: '120703', numberLine: { en: 'Not said on screen; the name fan-run wikis use', 'pt-BR': 'Não é dito na tela; o nome usado pelas wikis de fãs' }, named: 'wiki', tier: 'visited', spoils: ['no-way-home'] },
  { id: '688', number: '688', name: { en: 'Earth-688', 'pt-BR': 'Terra-688' }, nickname: { en: 'Sony’s Spider-Man Universe', 'pt-BR': 'O Universo Homem-Aranha da Sony' }, numberLine: { en: 'From the makers of Across the Spider-Verse', 'pt-BR': 'De quem fez Homem-Aranha: Através do Aranhaverso' }, named: 'official', tier: 'outside' },
  { id: '1610', number: '1610', name: { en: 'Earth-1610', 'pt-BR': 'Terra-1610' }, nickname: { en: 'Miles Morales’s Earth', 'pt-BR': 'A Terra de Miles Morales' }, numberLine: { en: 'The name fan-run wikis use', 'pt-BR': 'O nome usado pelas wikis de fãs' }, named: 'unconfirmed', tier: 'outside' },
  { id: '65', number: '65', name: { en: 'Earth-65', 'pt-BR': 'Terra-65' }, nickname: { en: 'Gwen Stacy’s Earth', 'pt-BR': 'A Terra de Gwen Stacy' }, numberLine: { en: 'The name fan-run wikis use', 'pt-BR': 'O nome usado pelas wikis de fãs' }, named: 'unconfirmed', tier: 'outside' },
  { id: '928', number: '928', name: { en: 'Earth-928', 'pt-BR': 'Terra-928' }, nickname: { en: 'Nueva York', 'pt-BR': 'Nueva York' }, numberLine: { en: 'The name fan-run wikis use', 'pt-BR': 'O nome usado pelas wikis de fãs' }, named: 'unconfirmed', tier: 'outside' },
  { id: '138', number: '138', name: { en: 'Earth-138', 'pt-BR': 'Terra-138' }, nickname: { en: 'Spider-Punk’s London', 'pt-BR': 'A Londres do Aranha-Punk' }, numberLine: { en: 'From the film’s makers', 'pt-BR': 'Dos criadores do filme' }, named: 'official', tier: 'outside' },
  { id: '616B', number: '616B', name: { en: 'Earth-616B', 'pt-BR': 'Terra-616B' }, nickname: { en: 'Peter B. Parker’s Earth', 'pt-BR': 'A Terra de Peter B. Parker' }, numberLine: { en: 'From the film’s makers', 'pt-BR': 'Dos criadores do filme' }, named: 'official', tier: 'outside' },
  { id: '50101', number: '50101', name: { en: 'Earth-50101', 'pt-BR': 'Terra-50101' }, nickname: { en: 'Mumbattan', 'pt-BR': 'Mumbattan' }, numberLine: { en: 'Said on screen in Across the Spider-Verse', 'pt-BR': 'Dito na tela em Através do Aranhaverso' }, named: 'on-screen', tier: 'outside' },
  { id: '10005', number: '10005', numberLine: { en: 'Said on screen in Deadpool & Wolverine', 'pt-BR': 'Dito na tela em Deadpool & Wolverine' }, named: 'on-screen', tier: 'lane', spoils: ['deadpool-3'] },
  { id: '17040', number: '17040', name: { en: 'Earth-17040', 'pt-BR': 'Terra-17040' }, numberLine: { en: 'Not said on screen; the name fan-run wikis use', 'pt-BR': 'Não é dito na tela; o nome usado pelas wikis de fãs' }, named: 'wiki', tier: 'outside' },
  { id: '17372', number: '17372', name: { en: 'Earth-17372', 'pt-BR': 'Terra-17372' }, numberLine: { en: 'Not said on screen; the name fan-run wikis use', 'pt-BR': 'Não é dito na tela; o nome usado pelas wikis de fãs' }, named: 'wiki', tier: 'outside' },
  { id: '121698', number: '121698', name: { en: 'Earth-121698', 'pt-BR': 'Terra-121698' }, nickname: { en: 'Fox’s first Fantastic Four', 'pt-BR': 'O primeiro Quarteto Fantástico da Fox' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '15866', number: '15866', name: { en: 'Earth-15866', 'pt-BR': 'Terra-15866' }, nickname: { en: 'Fox’s 2015 Fantastic Four', 'pt-BR': 'O Quarteto Fantástico da Fox de 2015' }, numberLine: { en: 'Not said on screen; the name fan-run wikis use', 'pt-BR': 'Não é dito na tela; o nome usado pelas wikis de fãs' }, named: 'wiki', tier: 'outside' },
  { id: '701306', number: '701306', name: { en: 'Earth-701306', 'pt-BR': 'Terra-701306' }, nickname: { en: 'Fox’s Daredevil and Elektra', 'pt-BR': 'O Demolidor e a Elektra da Fox' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '62533', number: '62533', name: { en: 'Earth-62533', 'pt-BR': 'Terra-62533' }, nickname: { en: 'Spider-Noir’s 1930s New York', 'pt-BR': 'A Nova York dos anos 1930 de Spider-Noir' }, numberLine: { en: 'Not said on screen; the name fan-run wikis use', 'pt-BR': 'Não é dito na tela; o nome usado pelas wikis de fãs' }, named: 'wiki', tier: 'outside' },
  { id: '26320', number: '26320', name: { en: 'Earth-26320', 'pt-BR': 'Terra-26320' }, nickname: { en: 'New Line’s Blade', 'pt-BR': 'O Blade da New Line' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '58470', number: '58470', name: { en: 'Earth-58470', 'pt-BR': 'Terra-58470' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '58627', number: '58627', name: { en: 'Earth-58627', 'pt-BR': 'Terra-58627' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '697064', number: '697064', name: { en: 'Earth-697064', 'pt-BR': 'Terra-697064' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '400083', number: '400083', name: { en: 'Earth-400083', 'pt-BR': 'Terra-400083' }, nickname: { en: 'Ang Lee’s Hulk', 'pt-BR': 'O Hulk de Ang Lee' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '58732', number: '58732', name: { en: 'Earth-58732', 'pt-BR': 'Terra-58732' }, nickname: { en: 'Thomas Jane’s Punisher', 'pt-BR': 'O Justiceiro de Thomas Jane' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '58460', number: '58460', name: { en: 'Earth-58460', 'pt-BR': 'Terra-58460' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '121347', number: '121347', name: { en: 'Earth-121347', 'pt-BR': 'Terra-121347' }, nickname: { en: 'Nicolas Cage’s Ghost Rider', 'pt-BR': 'O Motoqueiro Fantasma de Nicolas Cage' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '47281', number: '47281', name: { en: 'Earth-47281', 'pt-BR': 'Terra-47281' }, numberLine: { en: 'Not said on screen; the name fan-run wikis use', 'pt-BR': 'Não é dito na tela; o nome usado pelas wikis de fãs' }, named: 'wiki', tier: 'outside' },
  { id: '3488', number: '3488', name: { en: 'Earth-3488', 'pt-BR': 'Terra-3488' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '199673', number: '199673', name: { en: 'Earth-199673', 'pt-BR': 'Terra-199673' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '2772', number: '2772', name: { en: 'Earth-2772', 'pt-BR': 'Terra-2772' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '555326', number: '555326', name: { en: 'Earth-555326', 'pt-BR': 'Terra-555326' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '8096', number: '8096', name: { en: 'Earth-8096', 'pt-BR': 'Terra-8096' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '10022', number: '10022', name: { en: 'Earth-10022', 'pt-BR': 'Terra-10022' }, numberLine: { en: 'Not said on screen; the name fan-run wikis use', 'pt-BR': 'Não é dito na tela; o nome usado pelas wikis de fãs' }, named: 'wiki', tier: 'outside' },
  { id: '101001', number: '101001', name: { en: 'Earth-101001', 'pt-BR': 'Terra-101001' }, numberLine: { en: 'Not said on screen; the name fan-run wikis use', 'pt-BR': 'Não é dito na tela; o nome usado pelas wikis de fãs' }, named: 'wiki', tier: 'outside' },
  { id: 'heroes-united', name: { en: 'Heroes United’s Earth', 'pt-BR': 'A Terra de Heroes United' }, numberLine: { en: 'No number', 'pt-BR': 'Sem número' }, named: 'fan', tier: 'outside' },
  { id: 'frost-fight', name: { en: 'Frost Fight’s Earth', 'pt-BR': 'A Terra de A Luta no Gelo' }, numberLine: { en: 'No number', 'pt-BR': 'Sem número' }, named: 'none', tier: 'outside' },
  { id: '12041', number: '12041', name: { en: 'Earth-12041', 'pt-BR': 'Terra-12041' }, numberLine: { en: 'From Marvel’s reference books', 'pt-BR': 'Dos livros de referência da Marvel' }, named: 'handbook', tier: 'outside' },
  { id: '18878', number: '18878', name: { en: 'Earth-18878', 'pt-BR': 'Terra-18878' }, numberLine: { en: 'Not said on screen; the name fan-run wikis use', 'pt-BR': 'Não é dito na tela; o nome usado pelas wikis de fãs' }, named: 'wiki', tier: 'outside' },
];

/** Marvel Television's series made as part of the MCU, but not on Marvel's
 *  timeline and with nobody from the films, so they stay outside (Andre,
 *  2026-12-26 and 28). Helstrom was never one of them.
 *  Agents of S.H.I.E.L.D. and Agent Carter are MCU titles since 2026-12-28. */
export const MADE_FOR_MCU: ReadonlySet<string> = new Set(['inhumans', 'runaways', 'cloak-and-dagger']);

export const OUTSIDE_WORKS: OutsideWork[] = [
  // Sony's Spider-Man.
  {
    id: 'spider-man-2002', line: 'sony-spider-man', kind: 'film', tmdb: 557, name: { en: 'Spider-Man', 'pt-BR': 'Homem-Aranha' }, studio: 'Sony Pictures', year: 2002, poster: '/or6XJBVpcEbIkma0V9zshnbEtx4.jpg', released: '2002-05-03', runtime: 121, genres: ['Action', 'Science Fiction'], earths: ['96283'], status: 'outside', returnsIn: ['no-way-home'],
    synopsis: {
      en: 'Shy high school student Peter Parker, who lives with his Aunt May and Uncle Ben, is bitten by a genetically engineered spider and develops amazing abilities. As he learns to use them as Spider-Man, Norman Osborn, the father of his best friend Harry, tests a dangerous serum on himself.',
      'pt-BR': 'O tímido estudante Peter Parker, que mora com os tios May e Ben, é picado por uma aranha geneticamente modificada e ganha habilidades incríveis. Enquanto aprende a usá-las como Homem-Aranha, Norman Osborn, pai de seu melhor amigo, Harry, testa em si mesmo uma substância perigosa.',
    },
    meets: [{ how: 'in', title: 'no-way-home', chars: ['peter-raimi', 'norman-osborn-dafoe'] }],
    cast: ['peter-raimi', 'norman-osborn-dafoe', 'mary-jane-watson-dunst', 'harry-osborn-franco', 'ben-parker-robertson', 'may-parker-harris', 'j-jonah-jameson-simmons'],
  },
  {
    id: 'spider-man-2', line: 'sony-spider-man', kind: 'film', tmdb: 558, name: { en: 'Spider-Man 2', 'pt-BR': 'Homem-Aranha 2' }, studio: 'Sony Pictures', year: 2004, poster: '/aGuvNAaaZuWXYQQ6N2v7DeuP6mB.jpg', released: '2004-06-30', runtime: 127, genres: ['Action', 'Adventure', 'Science Fiction'], earths: ['96283'], status: 'outside', returnsIn: ['no-way-home'],
    synopsis: {
      en: 'Peter Parker is struggling to keep up with rent, classes and his double life as Spider-Man, and he keeps his distance from Mary Jane Watson to protect her. When a fusion experiment goes wrong, scientist Otto Octavius is left bonded to four mechanical arms and becomes Doctor Octopus.',
      'pt-BR': 'Peter Parker mal dá conta do aluguel, da faculdade e da vida dupla como Homem-Aranha, e mantém distância de Mary Jane Watson para protegê-la. Quando um experimento de fusão dá errado, o cientista Otto Octavius fica preso a quatro braços mecânicos e se torna o Doutor Octopus.',
    },
    meets: [{ how: 'in', title: 'no-way-home', chars: ['peter-raimi', 'otto-octavius-molina', 'norman-osborn-dafoe'] }],
    cast: ['peter-raimi', 'mary-jane-watson-dunst', 'harry-osborn-franco', 'otto-octavius-molina', 'may-parker-harris', 'j-jonah-jameson-simmons', 'rosalie-octavius-murphy', 'norman-osborn-dafoe', 'ben-parker-robertson'],
  },
  {
    id: 'spider-man-3', line: 'sony-spider-man', kind: 'film', tmdb: 559, name: { en: 'Spider-Man 3', 'pt-BR': 'Homem-Aranha 3' }, studio: 'Sony Pictures', year: 2007, poster: '/qFmwhVUoUSXjkKRmca5yGDEXBIj.jpg', released: '2007-05-04', runtime: 139, genres: ['Action', 'Adventure', 'Science Fiction'], earths: ['96283'], status: 'outside', returnsIn: ['no-way-home'],
    synopsis: {
      en: 'Peter Parker is happy as Spider-Man and plans to propose to Mary Jane Watson, but trouble builds: Harry Osborn wants revenge for his father, escaped convict Flint Marko becomes the Sandman, and an alien substance bonds to Peter\'s suit and brings out his darker side.',
      'pt-BR': 'Peter Parker vive uma boa fase como Homem-Aranha e pretende pedir Mary Jane Watson em casamento, mas os problemas se acumulam: Harry Osborn quer vingar o pai, o fugitivo Flint Marko vira o Homem-Areia e uma substância alienígena se une ao uniforme de Peter e desperta seu lado sombrio.',
    },
    meets: [{ how: 'in', title: 'no-way-home', chars: ['peter-raimi', 'flint-marko-church'] }],
    cast: ['peter-raimi', 'mary-jane-watson-dunst', 'harry-osborn-franco', 'flint-marko-church', 'eddie-brock-grace', 'gwen-stacy-howard', 'may-parker-harris', 'j-jonah-jameson-simmons'],
  },
  {
    id: 'amazing-spider-man', line: 'sony-spider-man', kind: 'film', tmdb: 1930, name: { en: 'The Amazing Spider-Man', 'pt-BR': 'O Espetacular Homem-Aranha' }, studio: 'Sony Pictures', year: 2012, poster: '/3zbb5XD0hEA8IpAcUmv1J9Rej3B.jpg', released: '2012-07-03', runtime: 136, genres: ['Action', 'Adventure', 'Science Fiction'], earths: ['120703'], status: 'outside', returnsIn: ['no-way-home'],
    synopsis: {
      en: 'Raised by his Aunt May and Uncle Ben after his parents vanished, teenager Peter Parker finds his father\'s old briefcase and starts looking for answers. The trail leads him to Oscorp and his father\'s old friend Dr. Curt Connors, and a spider bite there gives Peter extraordinary powers.',
      'pt-BR': 'Criado pelos tios May e Ben depois do desaparecimento dos pais, o adolescente Peter Parker encontra a antiga pasta do pai e começa a buscar respostas. A pista o leva à Oscorp e ao Dr. Curt Connors, velho amigo do pai, e lá a picada de uma aranha lhe dá poderes extraordinários.',
    },
    meets: [{ how: 'in', title: 'no-way-home', chars: ['peter-webb', 'curt-connors-ifans'] }],
    cast: ['peter-webb', 'gwen-stacy-stone', 'curt-connors-ifans', 'george-stacy-leary', 'ben-parker-sheen', 'may-parker-field', 'rajit-ratha-khan'],
  },
  {
    id: 'amazing-spider-man-2', line: 'sony-spider-man', kind: 'film', tmdb: 102382, name: { en: 'The Amazing Spider-Man 2', 'pt-BR': 'O Espetacular Homem-Aranha 2: A Ameaça de Electro' }, studio: 'Sony Pictures', year: 2014, poster: '/bU7nTmvmy0h3VUP01v1T2imgH6N.jpg', released: '2014-05-02', runtime: 141, genres: ['Action', 'Adventure', 'Science Fiction'], earths: ['120703'], status: 'outside', returnsIn: ['no-way-home'],
    synopsis: {
      en: 'Just out of high school, Peter Parker is busy as Spider-Man and torn over a promise to stay away from Gwen Stacy to keep her safe. His childhood friend Harry Osborn comes home as heir to Oscorp, and an accident in an Oscorp lab turns lonely engineer Max Dillon into Electro.',
      'pt-BR': 'Recém-formado no colégio, Peter Parker vive ocupado como Homem-Aranha e dividido por uma promessa de se afastar de Gwen Stacy para protegê-la. Enquanto Harry Osborn, seu amigo de infância, volta para casa como herdeiro da Oscorp, um acidente num laboratório da empresa transforma o solitário engenheiro Max Dillon em Electro.',
    },
    meets: [{ how: 'in', title: 'no-way-home', chars: ['peter-webb', 'max-dillon-foxx'] }],
    cast: ['peter-webb', 'gwen-stacy-stone', 'max-dillon-foxx', 'harry-osborn-dehaan', 'donald-menken-feore', 'felicia-hardy-jones', 'aleksei-sytsevich-giamatti', 'may-parker-field'],
  },
  // Sony's Spider-Man Universe.
  {
    id: 'venom-2018', line: 'sony-spider-man-universe', kind: 'film', tmdb: 335983, name: { en: 'Venom', 'pt-BR': 'Venom' }, studio: 'Sony Pictures', year: 2018, poster: '/2uNW4WbgBXL25BAbXGLnLqX71Sw.jpg', released: '2018-10-05', runtime: 112, genres: ['Science Fiction', 'Action'], earths: ['688'], status: 'outside', returnsIn: ['no-way-home'],
    synopsis: {
      en: 'In San Francisco, reporter Eddie Brock loses his job and his fiancée, Anne Weying, after confronting Carlton Drake about deadly human trials at his Life Foundation. Digging deeper, Eddie bonds with an alien symbiote called Venom, which gives him great strength and a voice in his head.',
      'pt-BR': 'Em São Francisco, o repórter Eddie Brock perde o emprego e a noiva, Anne Weying, depois de confrontar Carlton Drake sobre testes mortais em humanos na Fundação Vida. Ao investigar mais a fundo, ele se une a um simbionte alienígena chamado Venom, que lhe dá uma força enorme e uma voz dentro da cabeça.',
    },
    meets: [{ how: 'in', title: 'no-way-home', chars: ['eddie-brock-hardy'] }],
    cast: ['eddie-brock-hardy', 'anne-weying-williams', 'carlton-drake-ahmed', 'dr-dan-lewis-scott', 'dr-dora-skirth-slate', 'cletus-kasady-harrelson', 'mrs-chen-lu'],
  },
  {
    id: 'venom-let-there-be-carnage', line: 'sony-spider-man-universe', kind: 'film', tmdb: 580489, name: { en: 'Venom: Let There Be Carnage', 'pt-BR': 'Venom: Tempo de Carnificina' }, studio: 'Sony Pictures', year: 2021, poster: '/pzKsRuKLFmYrW5Q0q8E8G78Tcgo.jpg', released: '2021-10-01', runtime: 97, genres: ['Science Fiction', 'Action', 'Adventure'], earths: ['688'], status: 'outside', returnsIn: ['no-way-home'],
    synopsis: {
      en: 'Eddie Brock and Venom are still learning to share one body when Eddie lands an exclusive interview with Cletus Kasady, a serial killer on death row. When Kasady bites Eddie, he takes in part of the symbiote and becomes Carnage, an even more violent creature.',
      'pt-BR': 'Eddie Brock e Venom ainda estão aprendendo a dividir o mesmo corpo quando Eddie consegue uma entrevista exclusiva com Cletus Kasady, um assassino em série no corredor da morte. Ao morder Eddie, Kasady absorve parte do simbionte e se torna Carnificina, uma criatura ainda mais violenta.',
    },
    meets: [{ how: 'in', title: 'no-way-home', chars: ['eddie-brock-hardy'] }, { how: 'out', title: 'no-way-home', mcuChars: ['peter'] }],
    cast: ['eddie-brock-hardy', 'cletus-kasady-harrelson', 'anne-weying-williams', 'frances-barrison-harris', 'dr-dan-lewis-scott', 'patrick-mulligan-graham', 'mrs-chen-lu'],
  },
  {
    id: 'morbius', line: 'sony-spider-man-universe', kind: 'film', tmdb: 526896, name: { en: 'Morbius', 'pt-BR': 'Morbius' }, studio: 'Sony Pictures', year: 2022, poster: '/Av8Z2jZhEm1FLkFzMThzz9hndJF.jpg', released: '2022-04-01', runtime: 105, genres: ['Action', 'Science Fiction', 'Fantasy'], earths: ['688'], status: 'outside',
    synopsis: {
      en: 'Dr. Michael Morbius has lived since childhood with a rare blood disease, as has his oldest friend, Milo. Desperate for a cure, the scientist splices his genes with those of vampire bats from Costa Rica, and the treatment leaves him with strength, speed and a thirst for blood.',
      'pt-BR': 'O Dr. Michael Morbius vive desde criança com uma rara doença no sangue, assim como seu amigo de infância, Milo. Em busca de uma cura, o cientista combina seus genes com os de morcegos-vampiros da Costa Rica, e o tratamento lhe dá força, velocidade e sede de sangue.',
    },
    meets: [{ how: 'out', title: 'homecoming', chars: ['adrian-toomes-keaton'] }],
    cast: ['michael-morbius-leto', 'lucien-smith', 'martine-bancroft-arjona', 'dr-emil-nicholas-harris', 'agent-simon-stroud-gibson', 'agent-rodriguez-madrigal', 'adrian-toomes-keaton'],
  },
  {
    id: 'madame-web', line: 'sony-spider-man-universe', kind: 'film', tmdb: 634492, name: { en: 'Madame Web', 'pt-BR': 'Madame Teia' }, studio: 'Sony Pictures', year: 2024, poster: '/rULWuutDcN5NvtiZi4FRPzRYWSh.jpg', released: '2024-02-14', runtime: 117, genres: ['Action', 'Fantasy'], earths: ['688'], status: 'outside',
    synopsis: {
      en: 'In 2003, New York paramedic Cassandra Webb nearly drowns on a call and begins having visions of the future. When she foresees Ezekiel Sims, a man with spiderlike powers, killing three teenage girls, she steps in to protect them.',
      'pt-BR': 'Em 2003, a paramédica Cassandra Webb quase se afoga durante um resgate em Nova York e começa a ter visões do futuro. Quando prevê que Ezekiel Sims, um homem com poderes de aranha, vai matar três adolescentes, ela decide protegê-las.',
    },
    meets: [],
    cast: ['cassandra-webb-johnson', 'julia-cornwall-sweeney', 'anya-corazon-merced', 'mattie-franklin-o-connor', 'ezekiel-sims-rahim', 'o-neil-epps', 'mary-parker-roberts'],
  },
  {
    id: 'venom-the-last-dance', line: 'sony-spider-man-universe', kind: 'film', tmdb: 912649, name: { en: 'Venom: The Last Dance', 'pt-BR': 'Venom: A Última Rodada' }, studio: 'Sony Pictures', year: 2024, poster: '/vGXptEdgZIhPg3cGlc7e8sNPC2e.jpg', released: '2024-10-25', runtime: 109, genres: ['Science Fiction', 'Action', 'Adventure'], earths: ['688'], status: 'outside',
    synopsis: {
      en: 'Wanted for a murder he didn\'t commit, Eddie Brock is hiding out in Mexico with Venom and sets off for New York to clear his name. On the way, they are tracked by a military unit led by Rex Strickland and by an alien creature sent by Knull, the symbiotes\' creator.',
      'pt-BR': 'Procurado por um assassinato que não cometeu, Eddie Brock se esconde no México com Venom e parte rumo a Nova York para limpar seu nome. No caminho, a dupla é caçada por uma unidade militar comandada por Rex Strickland e por uma criatura alienígena enviada por Knull, o criador dos simbiontes.',
    },
    meets: [{ how: 'out', title: 'no-way-home', chars: ['eddie-brock-hardy'] }],
    cast: ['eddie-brock-hardy', 'strickland-ejiofor', 'dr-teddy-paine-temple', 'martin-ifans', 'patrick-mulligan-graham', 'mrs-chen-lu', 'sadie-backo', 'dr-dan-lewis-scott'],
  },
  {
    id: 'kraven-the-hunter', line: 'sony-spider-man-universe', kind: 'film', tmdb: 539972, name: { en: 'Kraven the Hunter', 'pt-BR': 'Kraven: O Caçador' }, studio: 'Sony Pictures', year: 2024, poster: '/1GvBhRxY6MELDfxFrete6BNhBB5.jpg', released: '2024-12-13', runtime: 127, genres: ['Action', 'Adventure', 'Thriller'], earths: ['688'], status: 'outside',
    synopsis: {
      en: 'Sergei Kravinoff grows up under his father, Nikolai, a ruthless Russian crime boss who takes his sons hunting to toughen them up. After a lion nearly kills him in Ghana, a mysterious serum gives Sergei animal strength and senses, and he starts hunting criminals instead.',
      'pt-BR': 'Sergei Kravinoff cresce sob o comando do pai, Nikolai, um implacável chefão do crime russo que leva os filhos para caçar para endurecê-los. Depois de quase ser morto por um leão em Gana, ele recebe um soro misterioso que lhe dá força e sentidos de animal, e passa a caçar criminosos.',
    },
    meets: [],
    cast: ['sergei-kravinoff-taylor-johnson', 'calypso-ezili-debose', 'dmitri-kravinoff-hechinger', 'aleksei-sytsevich-nivola', 'the-foreigner-abbott', 'nikolai-kravinoff-crowe', 'semyon-chorney-kolokolnikov'],
  },
  {
    id: 'spider-noir', line: 'sony-spider-man-universe', kind: 'series', tmdb: 220102, name: { en: 'Spider-Noir', 'pt-BR': 'Spider-Noir' }, studio: 'Sony Pictures Television', year: 2026, poster: '/oD8WSVqz84ZRfelkr7JPeJwR9Iv.jpg', released: '2026-05-25', lastAired: '2026-05-25', seasons: 1, episodes: 8, genres: ['Drama', 'Mystery', 'Crime'], earths: ['62533'], status: 'outside',
    synopsis: {
      en: 'Ben Reilly is an aging, down-on-his-luck private investigator in 1930s New York who was once the city\'s only superhero, the Spider. When an unusual case drags him into the city\'s gangster underworld, he has to face that past and put on the mask again.',
      'pt-BR': 'Na Nova York dos anos 1930, Ben Reilly é um detetive particular decadente que já foi o único super-herói da cidade, o Aranha. Quando um caso fora do comum o arrasta para o submundo dos gângsteres, ele precisa encarar esse passado e voltar a vestir a máscara.',
    },
    meets: [],
    cast: ['ben-reilly-cage', 'robbie-robertson-morris', 'cat-hardy-li', 'janet-ruiz-rodriguez', 'lonnie-lincoln-popoola', 'flint-marko-huston'],
  },
  // Spider-Verse.
  {
    id: 'into-the-spider-verse', line: 'sony-animation', kind: 'film', tmdb: 324857, name: { en: 'Spider-Man: Into the Spider-Verse', 'pt-BR': 'Homem-Aranha no Aranhaverso' }, studio: 'Sony Pictures Animation', year: 2018, poster: '/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg', released: '2018-12-14', runtime: 117, genres: ['Animation', 'Action', 'Adventure', 'Science Fiction'], earths: ['1610', '65'], status: 'outside',
    synopsis: {
      en: 'Brooklyn teen Miles Morales is adjusting to a new school when a radioactive spider bite gives him powers like Spider-Man\'s. Then the Kingpin\'s super collider opens the way to other dimensions, and Miles meets Peter B. Parker, Gwen Stacy and other spider-people from parallel worlds.',
      'pt-BR': 'Miles Morales, um adolescente do Brooklyn, está se adaptando a uma nova escola quando a picada de uma aranha radioativa lhe dá poderes como os do Homem-Aranha. Então o supercolisor do Rei do Crime abre passagem para outras dimensões, e Miles conhece Peter B. Parker, Gwen Stacy e outras versões do herói.',
    },
    meets: [],
    cast: ['miles-morales-moore', 'peter-b-parker-johnson', 'gwen-stacy-steinfeld', 'aaron-davis-ali', 'jefferson-davis-henry', 'may-parker-tomlin', 'rio-morales-velez', 'wilson-fisk-schreiber'],
  },
  {
    id: 'across-the-spider-verse', line: 'sony-animation', kind: 'film', tmdb: 569094, name: { en: 'Spider-Man: Across the Spider-Verse', 'pt-BR': 'Homem-Aranha: Através do Aranhaverso' }, studio: 'Sony Pictures Animation', year: 2023, poster: '/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg', released: '2023-06-02', runtime: 140, genres: ['Animation', 'Action', 'Adventure', 'Science Fiction'], earths: ['1610', '65', '928', '138', '616B', '50101'], status: 'outside',
    synopsis: {
      en: 'Miles Morales is juggling life as Brooklyn\'s Spider-Man with school and family when Gwen Stacy returns from her own dimension. Following her across the multiverse, he finds the Spider-Society, a team of spider-people led by Miguel O\'Hara, while a new villain called the Spot grows more dangerous.',
      'pt-BR': 'Miles Morales tenta equilibrar a vida de Homem-Aranha do Brooklyn com a escola e a família quando Gwen Stacy volta de sua dimensão. Ao segui-la pelo multiverso, ele encontra a Sociedade Aranha, uma equipe de heróis-aranha liderada por Miguel O\'Hara, enquanto um novo vilão, o Mancha, fica cada vez mais perigoso.',
    },
    meets: [{ how: 'echo', title: 'no-way-home' }, { how: 'echo', title: 'homecoming' }],
    cast: ['miles-morales-moore', 'gwen-stacy-steinfeld', 'miguel-o-hara-isaac', 'jefferson-davis-henry', 'rio-morales-velez', 'peter-b-parker-johnson', 'jonathan-ohnn-schwartzman', 'aaron-davis-ali'],
  },
  // Fox's X-Men.
  {
    id: 'x-men-2000', line: 'fox-x-men', kind: 'film', tmdb: 36657, name: { en: 'X-Men', 'pt-BR': 'X-Men: O Filme' }, studio: '20th Century Fox', year: 2000, poster: '/bRDAc4GogyS9ci3ow7UnInOcriN.jpg', released: '2000-07-14', runtime: 104, genres: ['Adventure', 'Action', 'Science Fiction'], earths: ['10005'], status: 'brought-in', returnsIn: ['deadpool-3'],
    synopsis: {
      en: 'Runaway teenager Marie, who calls herself Rogue, crosses paths with Logan, a loner known as Wolverine who has metal claws and a healing factor. Both are brought to Charles Xavier\'s school for mutants, where the X-Men are trying to stop Magneto and his Brotherhood as fear of mutants grows.',
      'pt-BR': 'A jovem Marie, que se apresenta como Vampira, foge de casa e cruza o caminho de Logan, o Wolverine, um andarilho com garras de metal e fator de cura. Os dois vão parar na escola de Charles Xavier para mutantes, onde os X-Men tentam deter Magneto e sua Irmandade enquanto cresce o medo dos mutantes.',
    },
    meets: [{ how: 'earth', title: 'deadpool-3', earth: '10005' }, { how: 'in', title: 'deadpool-3', chars: ['victor-creed-mane'] }, { how: 'in', title: 'doomsday', chars: ['charles-xavier-stewart', 'erik-lehnsherr-mckellen', 'scott-summers-marsden', 'raven-darkholme-romijn'] }, { how: 'variant', title: 'multiverse-madness', chars: ['charles-xavier-stewart'] }],
    cast: ['logan-jackman', 'charles-xavier-stewart', 'erik-lehnsherr-mckellen', 'jean-grey-janssen', 'scott-summers-marsden', 'ororo-munroe-berry', 'marie-paquin', 'victor-creed-mane', 'raven-darkholme-romijn'],
  },
  {
    id: 'x2', line: 'fox-x-men', kind: 'film', tmdb: 36658, name: { en: 'X2', 'pt-BR': 'X-Men 2' }, studio: '20th Century Fox', year: 2003, poster: '/bst4alFUXCxISwdRUKSMhhkrX1M.jpg', released: '2003-05-02', runtime: 133, genres: ['Adventure', 'Action', 'Science Fiction'], earths: ['10005'], status: 'brought-in', returnsIn: ['deadpool-3'],
    synopsis: {
      en: 'After the teleporting mutant Nightcrawler attacks the President, military scientist William Stryker gets approval to raid Charles Xavier\'s school. As Stryker\'s plan comes into view, the X-Men are pushed into an uneasy alliance with Magneto and Mystique, and Logan finds that Stryker knows his past.',
      'pt-BR': 'Depois que o mutante teleportador Noturno ataca o presidente dos Estados Unidos, o cientista militar William Stryker recebe aval para invadir a escola de Charles Xavier. Diante da ameaça, os X-Men aceitam uma aliança incômoda com Magneto e Mística, e Logan descobre que Stryker conhece seu passado.',
    },
    meets: [{ how: 'earth', title: 'deadpool-3', earth: '10005' }, { how: 'in', title: 'deadpool-3', chars: ['john-allerdyce-stanford'] }, { how: 'in', title: 'doomsday', chars: ['charles-xavier-stewart', 'erik-lehnsherr-mckellen', 'scott-summers-marsden', 'raven-darkholme-romijn', 'kurt-wagner-cumming'] }, { how: 'variant', title: 'multiverse-madness', chars: ['charles-xavier-stewart'] }],
    cast: ['charles-xavier-stewart', 'logan-jackman', 'erik-lehnsherr-mckellen', 'ororo-munroe-berry', 'jean-grey-janssen', 'scott-summers-marsden', 'raven-darkholme-romijn', 'william-stryker-cox', 'kurt-wagner-cumming', 'john-allerdyce-stanford', 'marie-paquin'],
  },
  {
    id: 'x-men-last-stand', line: 'fox-x-men', kind: 'film', tmdb: 36668, name: { en: 'X-Men: The Last Stand', 'pt-BR': 'X-Men: O Confronto Final' }, studio: '20th Century Fox', year: 2006, poster: '/a2xicU8DpKtRizOHjQLC1JyCSRS.jpg', released: '2006-05-26', runtime: 104, genres: ['Adventure', 'Action', 'Science Fiction'], earths: ['10005'], status: 'brought-in', returnsIn: ['marvels', 'deadpool-3'],
    synopsis: {
      en: 'A company announces a cure that can switch off the mutant gene, and mutants are split over whether to take it. Magneto rebuilds his Brotherhood to fight what he sees as a weapon, while Charles Xavier and the X-Men try to keep the peace.',
      'pt-BR': 'Um laboratório anuncia uma cura capaz de suprimir o gene mutante, e os mutantes se dividem entre aceitá-la ou não. Magneto reconstrói sua Irmandade para combater o que vê como uma arma, enquanto Charles Xavier e os X-Men tentam manter a paz.',
    },
    meets: [{ how: 'earth', title: 'deadpool-3', earth: '10005' }, { how: 'in', title: 'marvels', chars: ['hank-mccoy-grammer'] }, { how: 'in', title: 'deadpool-3', chars: ['john-allerdyce-stanford'] }, { how: 'in', title: 'doomsday', chars: ['charles-xavier-stewart', 'erik-lehnsherr-mckellen', 'scott-summers-marsden', 'raven-darkholme-romijn', 'hank-mccoy-grammer'] }, { how: 'variant', title: 'multiverse-madness', chars: ['charles-xavier-stewart'] }],
    cast: ['logan-jackman', 'ororo-munroe-berry', 'erik-lehnsherr-mckellen', 'charles-xavier-stewart', 'jean-grey-janssen', 'marie-paquin', 'hank-mccoy-grammer', 'scott-summers-marsden', 'raven-darkholme-romijn', 'john-allerdyce-stanford'],
  },
  {
    id: 'x-men-origins-wolverine', line: 'fox-x-men', kind: 'film', tmdb: 2080, name: { en: 'X-Men Origins: Wolverine', 'pt-BR': 'X-Men Origens: Wolverine' }, studio: '20th Century Fox', year: 2009, poster: '/yj8LbTju1p7CUJg7US2unSBk33s.jpg', released: '2009-05-01', runtime: 107, genres: ['Adventure', 'Action', 'Science Fiction'], earths: ['10005'], status: 'brought-in',
    synopsis: {
      en: 'Logan and his half-brother Victor Creed, mutants with healing powers, have fought side by side in wars for more than a century. Years after Logan quits William Stryker\'s covert mutant team, Victor comes after him, and Logan agrees to the Weapon X procedure that turns him into Wolverine.',
      'pt-BR': 'Logan e o meio-irmão Victor Creed, mutantes com poder de cura, lutam lado a lado em guerras por mais de um século. Anos depois de Logan abandonar a equipe secreta de mutantes de William Stryker, Victor volta para persegui-lo, e Logan aceita passar pelo programa Arma X, que o transforma em Wolverine.',
    },
    meets: [{ how: 'earth', title: 'deadpool-3', earth: '10005' }],
    cast: ['logan-jackman', 'victor-creed-schreiber', 'william-stryker-huston', 'kayla-silverfox-collins', 'fred-dukes-durand', 'bradley-monaghan', 'remy-lebeau-kitsch'],
  },
  {
    id: 'x-men-first-class', line: 'fox-x-men', kind: 'film', tmdb: 49538, name: { en: 'X-Men: First Class', 'pt-BR': 'X-Men: Primeira Classe' }, studio: '20th Century Fox', year: 2011, poster: '/hNEokmUke0dazoBhttFN0o3L7Xv.jpg', released: '2011-06-03', runtime: 132, genres: ['Action', 'Science Fiction', 'Adventure'], earths: ['10005'], status: 'brought-in',
    synopsis: {
      en: 'In 1962, telepath Charles Xavier and Erik Lehnsherr, a Holocaust survivor who can control metal, join forces with the CIA to stop Sebastian Shaw, a mutant pushing the world toward nuclear war. Along with Raven and other young mutants, they form the first X-Men.',
      'pt-BR': 'Em 1962, o telepata Charles Xavier e Erik Lehnsherr, sobrevivente do Holocausto capaz de controlar metais, se juntam à CIA para deter Sebastian Shaw, um mutante que empurra o mundo para uma guerra nuclear. Ao lado de Raven e de outros jovens mutantes, eles formam os primeiros X-Men.',
    },
    meets: [{ how: 'earth', title: 'deadpool-3', earth: '10005' }],
    cast: ['charles-xavier-mcavoy', 'erik-lehnsherr-fassbender', 'raven-darkholme-lawrence', 'moira-mactaggert-byrne', 'sebastian-shaw-bacon', 'emma-frost-jones', 'hank-mccoy-hoult', 'azazel-flemyng'],
  },
  {
    id: 'the-wolverine', line: 'fox-x-men', kind: 'film', tmdb: 76170, name: { en: 'The Wolverine', 'pt-BR': 'Wolverine: Imortal' }, studio: '20th Century Fox', year: 2013, poster: '/t2wVAcoRlKvEIVSbiYDb8d0QqqS.jpg', released: '2013-07-26', runtime: 126, genres: ['Action', 'Science Fiction', 'Adventure'], earths: ['10005'], status: 'brought-in',
    synopsis: {
      en: 'Living alone in the Canadian wilderness, Logan is tracked down by Yukio on behalf of Yashida, a dying industrialist whose life Logan saved in Nagasaki in 1945. In Japan, Yashida offers to take away Logan\'s immortality, and Logan is drawn into a fight to protect Yashida\'s granddaughter Mariko.',
      'pt-BR': 'Vivendo isolado nas florestas do Canadá, Logan é encontrado por Yukio, enviada por Yashida, um industrial à beira da morte cuja vida Logan salvou em Nagasaki, em 1945. No Japão, Yashida oferece livrá-lo da imortalidade, e Logan acaba tendo que proteger Mariko, neta de Yashida.',
    },
    meets: [{ how: 'earth', title: 'deadpool-3', earth: '10005' }],
    cast: ['logan-jackman', 'mariko-okamoto', 'yukio-fukushima', 'harada-lee', 'viper-khodchenkova', 'yashida-yamanouchi', 'shingen-sanada', 'jean-grey-janssen'],
  },
  {
    id: 'x-men-days-of-future-past', line: 'fox-x-men', kind: 'film', tmdb: 127585, name: { en: 'X-Men: Days of Future Past', 'pt-BR': 'X-Men: Dias de um Futuro Esquecido' }, studio: '20th Century Fox', year: 2014, poster: '/tYfijzolzgoMOtegh1Y7j2Enorg.jpg', released: '2014-05-23', runtime: 132, genres: ['Action', 'Adventure', 'Science Fiction'], earths: ['10005'], status: 'brought-in',
    synopsis: {
      en: 'In a future where robot Sentinels have hunted mutants nearly to extinction, the older Charles Xavier and Magneto send Logan\'s mind back to 1973. There he must convince a young, embittered Charles and an imprisoned Erik to help stop Mystique from an assassination that sets the war in motion.',
      'pt-BR': 'Num futuro em que robôs Sentinelas caçaram os mutantes quase até a extinção, os veteranos Charles Xavier e Magneto enviam a consciência de Logan de volta a 1973. Lá, ele precisa convencer um jovem e amargurado Charles e um Erik preso a impedir que Mística cometa o assassinato que dá início à guerra.',
    },
    meets: [{ how: 'earth', title: 'deadpool-3', earth: '10005' }, { how: 'in', title: 'doomsday', chars: ['charles-xavier-stewart', 'erik-lehnsherr-mckellen'] }, { how: 'variant', title: 'multiverse-madness', chars: ['charles-xavier-stewart'] }],
    cast: ['logan-jackman', 'charles-xavier-mcavoy', 'erik-lehnsherr-fassbender', 'charles-xavier-stewart', 'erik-lehnsherr-mckellen', 'raven-darkholme-lawrence', 'ororo-munroe-berry', 'hank-mccoy-hoult', 'marie-paquin', 'peter-maximoff-peters'],
  },
  {
    id: 'deadpool-2016', line: 'fox-x-men', kind: 'film', tmdb: 293660, name: { en: 'Deadpool', 'pt-BR': 'Deadpool' }, studio: '20th Century Fox', year: 2016, poster: '/3E53WEZJqP6aM84D8CckXx4pIHw.jpg', released: '2016-02-12', runtime: 108, genres: ['Action', 'Adventure', 'Comedy'], earths: ['10005'], status: 'brought-in', returnsIn: ['deadpool-3'],
    synopsis: {
      en: 'Former special forces soldier Wade Wilson is working as a mercenary when a terminal cancer diagnosis drives him to an experimental treatment. It leaves him scarred but able to heal from almost anything, and as the wisecracking Deadpool he hunts Ajax, the man who ran the program.',
      'pt-BR': 'O ex-soldado das forças especiais Wade Wilson trabalha como mercenário quando um diagnóstico de câncer terminal o leva a um tratamento experimental. Ele sai do processo desfigurado, mas capaz de se curar de quase tudo, e, como o debochado Deadpool, vai atrás de Ajax, o homem que comandava o programa.',
    },
    meets: [{ how: 'earth', title: 'deadpool-3', earth: '10005' }, { how: 'in', title: 'deadpool-3', chars: ['deadpool', 'piotr-rasputin-kapicic', 'ellie-phimister-hildebrand', 'vanessa-baccarin', 'blind-al-uggams', 'dopinder-soni'] }],
    cast: ['deadpool', 'vanessa-baccarin', 'ajax-skrein', 'weasel-miller', 'angel-dust-carano', 'blind-al-uggams', 'ellie-phimister-hildebrand', 'piotr-rasputin-kapicic', 'dopinder-soni'],
  },
  {
    id: 'x-men-apocalypse', line: 'fox-x-men', kind: 'film', tmdb: 246655, name: { en: 'X-Men: Apocalypse', 'pt-BR': 'X-Men: Apocalipse' }, studio: '20th Century Fox', year: 2016, poster: '/ikA8UhYdTGpqbatFa93nIf6noSr.jpg', released: '2016-05-27', runtime: 144, genres: ['Science Fiction', 'Fantasy', 'Action'], earths: ['10005'], status: 'brought-in',
    synopsis: {
      en: 'In 1983, En Sabah Nur, an ancient and immensely powerful mutant known as Apocalypse, wakes in Egypt after thousands of years and recruits four followers to remake the world. Charles Xavier, Raven and a new generation of students, including Jean Grey and Scott Summers, must stand against him.',
      'pt-BR': 'Em 1983, En Sabah Nur, um mutante ancestral e extremamente poderoso conhecido como Apocalipse, desperta no Egito depois de milhares de anos e recruta quatro seguidores para refazer o mundo. Charles Xavier, Raven e uma nova geração de alunos, entre eles Jean Grey e Scott Summers, precisam enfrentá-lo.',
    },
    meets: [{ how: 'earth', title: 'deadpool-3', earth: '10005' }],
    cast: ['charles-xavier-mcavoy', 'erik-lehnsherr-fassbender', 'raven-darkholme-lawrence', 'hank-mccoy-hoult', 'en-sabah-nur-isaac', 'moira-mactaggert-byrne', 'peter-maximoff-peters', 'jean-grey-turner', 'scott-summers-sheridan', 'ororo-munroe-shipp'],
  },
  {
    id: 'logan', line: 'fox-x-men', kind: 'film', tmdb: 263115, name: { en: 'Logan', 'pt-BR': 'Logan' }, studio: '20th Century Fox', year: 2017, poster: '/fnbjcRDYn6YviCcePDnGdyAkYsB.jpg', released: '2017-03-03', runtime: 137, genres: ['Action', 'Drama', 'Science Fiction'], earths: ['10005'], status: 'brought-in', returnsIn: ['deadpool-3'],
    synopsis: {
      en: 'In 2029, with mutants nearly gone, an aging Logan works as a limo driver and cares for an ailing Charles Xavier in a hideout across the Mexican border. His quiet life ends when he is asked to protect Laura, a young girl hunted by a powerful corporation.',
      'pt-BR': 'Em 2029, com os mutantes praticamente extintos, um Logan envelhecido trabalha como motorista de limusine e cuida de um Charles Xavier debilitado num esconderijo do lado mexicano da fronteira. A rotina acaba quando ele é chamado a proteger Laura, uma menina caçada por uma poderosa corporação.',
    },
    meets: [{ how: 'earth', title: 'deadpool-3', earth: '10005' }, { how: 'in', title: 'deadpool-3', chars: ['laura-keen'] }, { how: 'in', title: 'doomsday', chars: ['charles-xavier-stewart'] }, { how: 'variant', title: 'multiverse-madness', chars: ['charles-xavier-stewart'] }],
    cast: ['logan-jackman', 'laura-keen', 'charles-xavier-stewart', 'gabriela-rodriguez', 'pierce-holbrook', 'caliban-merchant', 'dr-rice-grant'],
  },
  {
    id: 'deadpool-2', line: 'fox-x-men', kind: 'film', tmdb: 383498, name: { en: 'Deadpool 2', 'pt-BR': 'Deadpool 2' }, studio: '20th Century Fox', year: 2018, poster: '/gyfPKfFYcVW54MoqhYlwwDDIfJR.jpg', released: '2018-05-18', runtime: 120, genres: ['Action', 'Comedy', 'Adventure'], earths: ['10005'], status: 'brought-in', returnsIn: ['deadpool-3'],
    synopsis: {
      en: 'Two years into life as Deadpool, Wade Wilson grudgingly joins the X-Men and gets tangled up with Russell, a troubled young mutant who can throw fire. When Cable, a soldier from the future, arrives to kill the boy, Wade puts together his own team, X-Force.',
      'pt-BR': 'Depois de dois anos como Deadpool, Wade Wilson entra a contragosto para os X-Men e se envolve com Russell, um jovem mutante instável que lança fogo pelas mãos. Quando Cable, um soldado vindo do futuro, chega para matar o garoto, Wade monta a própria equipe, a X-Force.',
    },
    meets: [{ how: 'earth', title: 'deadpool-3', earth: '10005' }, { how: 'in', title: 'deadpool-3', chars: ['deadpool', 'piotr-rasputin-kapicic', 'ellie-phimister-hildebrand', 'yukio-kutsuna', 'vanessa-baccarin', 'blind-al-uggams', 'dopinder-soni'] }],
    cast: ['deadpool', 'nathan-summers-brolin', 'vanessa-baccarin', 'russell-collins-dennison', 'neena-thurman-beetz', 'weasel-miller', 'blind-al-uggams', 'dopinder-soni', 'ellie-phimister-hildebrand', 'yukio-kutsuna', 'piotr-rasputin-kapicic'],
  },
  {
    id: 'dark-phoenix', line: 'fox-x-men', kind: 'film', tmdb: 320288, name: { en: 'Dark Phoenix', 'pt-BR': 'X-Men: Fênix Negra' }, studio: '20th Century Fox', year: 2019, poster: '/cCTJPelKGLhALq3r51A9uMonxKj.jpg', released: '2019-06-07', runtime: 114, genres: ['Science Fiction', 'Action', 'Adventure'], earths: ['10005'], status: 'brought-in',
    synopsis: {
      en: 'In 1992, the X-Men are national heroes when Charles Xavier sends them to rescue astronauts from a damaged space shuttle. During the mission, Jean Grey absorbs a mysterious cosmic force that makes her far more powerful and much harder to control.',
      'pt-BR': 'Em 1992, os X-Men são heróis nacionais quando Charles Xavier os envia para resgatar astronautas de um ônibus espacial danificado. Durante a missão, Jean Grey absorve uma misteriosa força cósmica que a torna muito mais poderosa e cada vez mais difícil de controlar.',
    },
    meets: [{ how: 'earth', title: 'deadpool-3', earth: '10005' }],
    cast: ['jean-grey-turner', 'charles-xavier-mcavoy', 'hank-mccoy-hoult', 'scott-summers-sheridan', 'erik-lehnsherr-fassbender', 'ororo-munroe-shipp', 'peter-maximoff-peters', 'raven-darkholme-lawrence'],
  },
  {
    id: 'new-mutants', line: 'fox-x-men', kind: 'film', tmdb: 340102, name: { en: 'The New Mutants', 'pt-BR': 'Os Novos Mutantes' }, studio: '20th Century Studios', year: 2020, poster: '/xiDGcXJTvu1lazFRYip6g1eLt9c.jpg', released: '2020-08-28', runtime: 94, genres: ['Science Fiction', 'Horror'], earths: ['10005'], status: 'brought-in',
    synopsis: {
      en: 'After a disaster destroys her reservation, Dani Moonstar wakes up in an isolated hospital run by Dr. Cecilia Reyes. She meets four other young mutants held there to learn to control their powers, but frightening visions start to suggest the place is not what it seems.',
      'pt-BR': 'Depois que uma tragédia destrói sua reserva indígena, Dani Moonstar acorda num hospital isolado comandado pela Dra. Cecilia Reyes. Lá ela conhece outros quatro jovens mutantes mantidos no local para aprender a controlar seus poderes, mas visões assustadoras começam a mostrar que o lugar esconde algo.',
    },
    meets: [{ how: 'earth', title: 'deadpool-3', earth: '10005' }],
    cast: ['dani-moonstar-hunt', 'samuel-guthrie-heaton', 'rahne-sinclair-williams', 'roberto-da-costa-zaga', 'illyana-rasputin-taylor-joy', 'dr-reyes-braga', 'reverend-craig-anderson'],
  },
  // Fox's X-Men on TV.
  {
    id: 'legion', line: 'fox-x-men-tv', kind: 'series', tmdb: 67195, name: { en: 'Legion', 'pt-BR': 'Legion' }, studio: 'FX', year: 2017, poster: '/xhJtYVTsdXQCIlB5hAXkMCPUG9y.jpg', released: '2017-02-08', lastAired: '2019-08-12', seasons: 3, episodes: 27, genres: ['Action', 'Adventure', 'Science Fiction', 'Fantasy', 'Drama'], earths: ['17040'], status: 'outside',
    synopsis: {
      en: 'Diagnosed with schizophrenia as a boy, David Haller has spent years in psychiatric hospitals. After he meets fellow patient Syd Barrett, he begins to suspect the voices and visions are signs of psychic powers, and he is soon caught between a government agency and a group of mutants.',
      'pt-BR': 'Diagnosticado com esquizofrenia ainda criança, David Haller passou anos entrando e saindo de hospitais psiquiátricos. Depois de conhecer a paciente Syd Barrett, ele começa a desconfiar que as vozes e visões são sinais de poderes psíquicos e logo fica entre uma agência do governo e um grupo de mutantes.',
    },
    meets: [],
    cast: ['david-haller-stevens', 'sydney-syd-barrett-keller', 'lenny-busker-plaza', 'ptonomy-wallace-harris', 'kerry-loudermilk-midthunder', 'cary-loudermilk-irwin'],
  },
  {
    id: 'the-gifted', line: 'fox-x-men-tv', kind: 'series', tmdb: 69629, name: { en: 'The Gifted', 'pt-BR': 'The Gifted' }, studio: 'Fox', year: 2017, poster: '/nshCqszjTNuqhrB53vrSqWO18sE.jpg', released: '2017-10-02', lastAired: '2019-02-26', seasons: 2, episodes: 29, genres: ['Science Fiction', 'Fantasy', 'Action', 'Adventure', 'Drama'], earths: ['17372'], status: 'outside',
    synopsis: {
      en: 'In a world where the X-Men have disappeared, district attorney Reed Strucker and his wife Caitlin learn that their teenage children, Lauren and Andy, are mutants. Hunted by the government\'s Sentinel Services, the family goes on the run and joins an underground network of mutants.',
      'pt-BR': 'Num mundo em que os X-Men desapareceram, o promotor Reed Strucker e a esposa, Caitlin, descobrem que os filhos adolescentes, Lauren e Andy, são mutantes. Perseguida por uma agência do governo, a família foge e se junta a uma rede clandestina de mutantes.',
    },
    meets: [],
    cast: ['reed-strucker-moyer', 'caitlin-strucker-acker', 'lauren-strucker-lind', 'andy-strucker-white', 'marcos-diaz-teale', 'john-proudstar-redford'],
  },
  // Fox's Fantastic Four.
  {
    id: 'fantastic-four-2005', line: 'fox-fantastic-four', kind: 'film', tmdb: 9738, name: { en: 'Fantastic Four', 'pt-BR': 'Quarteto Fantástico' }, studio: '20th Century Fox', year: 2005, poster: '/4YMcYEFS8sFuW3soP1HVmgR3cSm.jpg', released: '2005-07-08', runtime: 106, genres: ['Action', 'Fantasy', 'Science Fiction'], earths: ['121698'], status: 'outside', returnsIn: ['deadpool-3'],
    synopsis: {
      en: 'Scientist Reed Richards persuades industrialist Victor von Doom to let him study a cosmic storm from Victor\'s space station. When the storm arrives early, Reed, his friend Ben Grimm, his ex-girlfriend Sue Storm and her brother Johnny come home with strange new powers.',
      'pt-BR': 'O cientista Reed Richards convence o industrial Victor von Doom a deixá-lo estudar uma tempestade cósmica a bordo de sua estação espacial. Quando a tempestade chega antes do previsto, Reed, o amigo Ben Grimm, a ex-namorada Sue Storm e o irmão dela, Johnny, voltam à Terra com estranhos superpoderes.',
    },
    meets: [{ how: 'in', title: 'deadpool-3', chars: ['johnny-storm-evans'] }],
    cast: ['reed-richards-gruffudd', 'sue-storm-alba', 'johnny-storm-evans', 'ben-grimm-chiklis', 'victor-von-doom-mcmahon', 'leonard-linklater', 'alicia-masters-washington'],
  },
  {
    id: 'fantastic-four-rise-of-the-silver-surfer', line: 'fox-fantastic-four', kind: 'film', tmdb: 1979, name: { en: 'Fantastic Four: Rise of the Silver Surfer', 'pt-BR': 'Quarteto Fantástico e o Surfista Prateado' }, studio: '20th Century Fox', year: 2007, poster: '/9wRfzTcMyyzkQxVDqBHv8RwuZOv.jpg', released: '2007-06-15', runtime: 92, genres: ['Science Fiction', 'Adventure', 'Action'], earths: ['121698'], status: 'outside',
    synopsis: {
      en: 'As Reed Richards and Sue Storm prepare for their wedding, a silver alien on a flying board streaks across the planet, leaving giant craters behind. Asked by the government to track it, the Fantastic Four try to learn who this Silver Surfer is and what his arrival means for Earth.',
      'pt-BR': 'Enquanto Reed Richards e Sue Storm preparam o casamento, um alienígena prateado sobre uma prancha voadora cruza o planeta deixando crateras gigantes pelo caminho. Chamado pelo governo para rastreá-lo, o Quarteto Fantástico tenta descobrir quem é o Surfista Prateado e o que sua chegada significa para a Terra.',
    },
    meets: [{ how: 'in', title: 'deadpool-3', chars: ['johnny-storm-evans'] }],
    cast: ['reed-richards-gruffudd', 'sue-storm-alba', 'johnny-storm-evans', 'ben-grimm-chiklis', 'victor-von-doom-mcmahon', 'norrin-radd-fishburne', 'alicia-masters-washington'],
  },
  {
    id: 'fantastic-four-2015', line: 'fox-fantastic-four', kind: 'film', tmdb: 166424, name: { en: 'Fantastic Four', 'pt-BR': 'Quarteto Fantástico' }, studio: '20th Century Fox', year: 2015, poster: '/cDroz5qSlP8xZ6tOpeYoPkBvKyL.jpg', released: '2015-08-07', runtime: 100, genres: ['Action', 'Adventure', 'Science Fiction'], earths: ['15866'], status: 'outside',
    synopsis: {
      en: 'Teen inventor Reed Richards, who has built a teleporter with his childhood friend Ben Grimm, is recruited by the Baxter Foundation to help open a gateway to another dimension. An unauthorized trip there goes badly wrong, leaving Reed, Ben, Johnny Storm and his sister Sue with frightening new powers.',
      'pt-BR': 'O jovem inventor Reed Richards, que construiu um teletransportador com o amigo de infância Ben Grimm, é recrutado pela Fundação Baxter para ajudar a abrir um portal para outra dimensão. Uma viagem não autorizada dá muito errado e deixa Reed, Ben, Johnny Storm e a irmã dele, Sue, com poderes assustadores.',
    },
    meets: [],
    cast: ['reed-richards-teller', 'johnny-storm-jordan', 'sue-storm-mara', 'ben-grimm-bell', 'victor-von-doom-kebbell', 'dr-franklin-storm-cathey', 'dr-allen-nelson'],
  },
  // Fox's Daredevil and Elektra.
  {
    id: 'daredevil-2003', line: 'fox-daredevil-elektra', kind: 'film', tmdb: 9480, name: { en: 'Daredevil', 'pt-BR': 'Demolidor: O Homem Sem Medo' }, studio: '20th Century Fox', year: 2003, poster: '/oCDBwSkntYamuw8VJIxMRCtDBmi.jpg', released: '2003-02-14', runtime: 103, genres: ['Fantasy', 'Action'], earths: ['701306'], status: 'outside', returnsIn: ['deadpool-3'],
    synopsis: {
      en: 'Blinded as a boy by radioactive waste that sharpened his other senses, Matt Murdock is a lawyer in Hell\'s Kitchen by day and the masked vigilante Daredevil by night. He falls for Elektra Natchios just as the Kingpin, the city\'s hidden crime boss, hires the assassin Bullseye.',
      'pt-BR': 'Cego desde a infância por um acidente com lixo radioativo que aguçou seus outros sentidos, Matt Murdock é advogado em Hell\'s Kitchen de dia e, à noite, o vigilante mascarado Demolidor. Ele se apaixona por Elektra Natchios justamente quando o Rei do Crime, o chefão oculto da cidade, contrata o assassino Mercenário.',
    },
    meets: [{ how: 'in', title: 'deadpool-3', chars: ['elektra-natchios-garner'] }],
    cast: ['matt-murdock-affleck', 'elektra-natchios-garner', 'bullseye-farrell', 'wilson-fisk-duncan', 'ben-urich-pantoliano', 'foggy-nelson-favreau', 'karen-page-pompeo'],
  },
  {
    id: 'elektra-2005', line: 'fox-daredevil-elektra', kind: 'film', tmdb: 9947, name: { en: 'Elektra', 'pt-BR': 'Elektra' }, studio: '20th Century Fox', year: 2005, poster: '/delKBZg2QeVH2FMdU7YOuZSIG4Q.jpg', released: '2005-01-14', runtime: 97, genres: ['Action', 'Fantasy', 'Adventure'], earths: ['701306'], status: 'outside', returnsIn: ['deadpool-3'],
    synopsis: {
      en: 'Trained by the blind martial arts master Stick, Elektra Natchios now works as a hired assassin. A mysterious contract sends her to a rented house on an island, where she befriends Mark Miller and his daughter Abby, and she ends up protecting them from the Hand, a ninja crime syndicate.',
      'pt-BR': 'Treinada pelo mestre cego de artes marciais Stick, Elektra Natchios agora trabalha como assassina de aluguel. Um contrato misterioso a leva a uma casa alugada numa ilha, onde ela faz amizade com Mark Miller e a filha dele, Abby, e acaba protegendo os dois do Tentáculo, uma organização criminosa de ninjas.',
    },
    meets: [{ how: 'in', title: 'deadpool-3', chars: ['elektra-natchios-garner'] }],
    cast: ['elektra-natchios-garner', 'abby-zien', 'mark-visnjic', 'kirigi-lee', 'stick-stamp', 'roshi-tagawa', 'tattoo-ackerman'],
  },
  // New Line's Blade.
  {
    id: 'blade-1998', line: 'new-line-blade', kind: 'film', tmdb: 36647, name: { en: 'Blade', 'pt-BR': 'Blade: O Caçador de Vampiros' }, studio: 'New Line Cinema', year: 1998, poster: '/oWT70TvbsmQaqyphCZpsnQR7R32.jpg', released: '1998-08-21', runtime: 121, genres: ['Horror', 'Action'], earths: ['26320'], status: 'outside', returnsIn: ['deadpool-3'],
    synopsis: {
      en: 'Born to a mother bitten by a vampire, Blade is half human, half vampire, and hunts the creatures with his mentor, Whistler. After saving hematologist Karen Jenson from a vampire attack, he uncovers the plans of Deacon Frost, an ambitious vampire who wants to start a war on humanity.',
      'pt-BR': 'Filho de uma mulher mordida por um vampiro, Blade é metade humano, metade vampiro e caça essas criaturas ao lado do mentor, Whistler. Depois de salvar a hematologista Karen Jenson de um ataque, ele descobre os planos de Deacon Frost, um vampiro ambicioso que quer declarar guerra à humanidade.',
    },
    meets: [{ how: 'in', title: 'deadpool-3', chars: ['eric-brooks-snipes'] }],
    cast: ['eric-brooks-snipes', 'karen-wright', 'deacon-frost-dorff', 'abraham-whistler-kristofferson', 'quinn-logue', 'dragonetti-kier', 'mercury-jover'],
  },
  {
    id: 'blade-ii', line: 'new-line-blade', kind: 'film', tmdb: 36586, name: { en: 'Blade II', 'pt-BR': 'Blade II: O Caçador de Vampiros' }, studio: 'New Line Cinema', year: 2002, poster: '/wAn6VYamKbnOtfyTZ6arVtkMzDv.jpg', released: '2002-03-22', runtime: 117, genres: ['Fantasy', 'Horror', 'Action', 'Thriller'], earths: ['26320'], status: 'outside', returnsIn: ['deadpool-3'],
    synopsis: {
      en: 'Blade\'s war on vampires takes a turn when a new breed of mutant creatures, the Reapers, starts feeding on vampires and humans alike. The vampire leaders offer a truce, and Blade reluctantly joins the Bloodpack, an elite vampire squad trained to kill him, to hunt the Reapers.',
      'pt-BR': 'A guerra de Blade contra os vampiros muda de rumo quando uma nova raça de mutantes, os Ceifadores, começa a se alimentar de vampiros e humanos. Os líderes vampiros propõem uma trégua, e Blade aceita, a contragosto, caçar os Ceifadores ao lado do Bloodpack, um esquadrão de elite de vampiros treinado para matá-lo.',
    },
    meets: [{ how: 'in', title: 'deadpool-3', chars: ['eric-brooks-snipes'] }],
    cast: ['eric-brooks-snipes', 'abraham-whistler-kristofferson', 'scud-reedus', 'reinhardt-perlman', 'nyssa-varela', 'damaskinos-kretschmann', 'nomak-goss'],
  },
  {
    id: 'blade-trinity', line: 'new-line-blade', kind: 'film', tmdb: 36648, name: { en: 'Blade: Trinity', 'pt-BR': 'Blade Trinity' }, studio: 'New Line Cinema', year: 2004, poster: '/6f7iXvPOnf83MaLB1JmPzUor1rr.jpg', released: '2004-12-08', runtime: 113, genres: ['Action', 'Horror', 'Science Fiction'], earths: ['26320'], status: 'outside', returnsIn: ['deadpool-3'],
    synopsis: {
      en: 'Framed by vampires for killing a human, Blade becomes a target for the FBI. He is rescued by the Nightstalkers, a band of human vampire hunters that includes Abigail Whistler and Hannibal King, just as the vampires awaken the first of their kind: Dracula.',
      'pt-BR': 'Acusado pelos vampiros de matar um humano, Blade vira alvo do FBI. Ele é resgatado pelos Nightstalkers, um grupo de caçadores de vampiros humanos que inclui Abigail Whistler e Hannibal King, no momento em que os vampiros despertam o primeiro de sua espécie: Drácula.',
    },
    meets: [{ how: 'in', title: 'deadpool-3', chars: ['eric-brooks-snipes'] }],
    cast: ['eric-brooks-snipes', 'abigail-whistler-biel', 'hannibal-king-reynolds', 'abraham-whistler-kristofferson', 'drake-purcell', 'danica-talos-posey', 'sommerfield-lyonne'],
  },
  {
    id: 'blade-the-series', line: 'new-line-blade', kind: 'series', tmdb: 4619, name: { en: 'Blade: The Series', 'pt-BR': 'Blade: A Nova Geração' }, studio: 'Spike', year: 2006, poster: '/e3pnvrKkwgX3GKI0vzgQ0igFt0l.jpg', released: '2006-06-28', lastAired: '2006-09-13', seasons: 1, episodes: 12, genres: ['Action', 'Adventure', 'Science Fiction', 'Fantasy', 'Drama', 'Mystery'], earths: ['26320'], status: 'outside',
    synopsis: {
      en: 'Home from Iraq, army veteran Krista Starr looks into the death of her twin brother, Zack, in Detroit and finds a world of vampires behind it. Her search crosses paths with Blade, who is waging his own war against Marcus Van Sciver and the vampire House of Chthon.',
      'pt-BR': 'De volta do Iraque, a veterana do Exército Krista Starr investiga a morte do irmão gêmeo, Zack, em Detroit e descobre um mundo de vampiros por trás dela. A busca a coloca no caminho de Blade, que trava sua própria guerra contra Marcus Van Sciver e a Casa de Chthon.',
    },
    meets: [],
    cast: ['eric-brooks-fingaz', 'krista-starr-wagner', 'shen-lee', 'chase-gower', 'marcus-van-sciver-jackson', 'vanessa-brooks-bennett'],
  },
  // Before the MCU.
  {
    id: 'howard-the-duck', line: 'before-mcu', kind: 'film', tmdb: 10658, name: { en: 'Howard the Duck', 'pt-BR': 'Howard, o Super-Herói' }, studio: 'Universal Pictures', year: 1986, poster: '/30tnH0hy6S5FjGCfCdnkBd3wqS2.jpg', released: '1986-08-01', runtime: 110, genres: ['Comedy', 'Adventure', 'Science Fiction'], earths: ['58470'], status: 'outside',
    synopsis: {
      en: 'Howard, a sarcastic duck from a planet of ducks, is pulled across space and lands in Cleveland, Ohio. There he rescues rock singer Beverly Switzler from a gang of thugs, and she tries to find a way to send him home, with help from lab assistant Phil Blumburtt.',
      'pt-BR': 'Howard, um pato sarcástico de um planeta habitado por patos, é arrancado de casa e vai parar em Cleveland, nos Estados Unidos. Lá ele salva a cantora de rock Beverly Switzler de um bando de arruaceiros, e ela tenta achar um jeito de mandá-lo de volta, com a ajuda do assistente de laboratório Phil Blumburtt.',
    },
    meets: [],
    cast: ['beverly-switzler-thompson', 'dr-walter-jenning-jones', 'phil-blumburtt-robbins', 'howard-the-duck-gale'],
  },
  {
    id: 'the-punisher-1989', line: 'before-mcu', kind: 'film', tmdb: 8867, name: { en: 'The Punisher', 'pt-BR': 'O Justiceiro' }, studio: 'New World Pictures', year: 1989, poster: '/tA0O0hYyHX7Hl2Fl8VEtGtfBtjI.jpg', released: '1991-04-25', runtime: 89, genres: ['Action', 'Crime', 'Drama'], earths: ['58627'], status: 'outside',
    synopsis: {
      en: 'Five years after a Mafia car bomb killed his family, former cop Frank Castle lives in the city\'s sewers and wages a one-man war on the mob as the Punisher. When the Yakuza, led by Lady Tanaka, move in on the weakened families and kidnap the bosses\' children, he steps in.',
      'pt-BR': 'Cinco anos depois de perder a família num atentado a bomba da máfia, o ex-policial Frank Castle vive nos esgotos da cidade e trava uma guerra solitária contra o crime organizado como o Justiceiro. Quando a Yakuza, liderada por Lady Tanaka, avança sobre a máfia enfraquecida e sequestra os filhos dos chefões, ele entra em ação.',
    },
    meets: [],
    cast: ['frank-castle-lundgren', 'jake-berkowitz-jr', 'gianni-franco-krabbe', 'lady-tanaka-miyori', 'dino-moretti-marshall', 'sam-leary-everhard', 'shake-otto'],
  },
  {
    id: 'captain-america-1990', line: 'before-mcu', kind: 'film', tmdb: 13995, name: { en: 'Captain America', 'pt-BR': 'Capitão América' }, studio: '21st Century Film', year: 1990, poster: '/vdHrLFfHcJX9nlvUfG3LK2a2hq4.jpg', released: '1992-07-22', runtime: 97, genres: ['Action', 'Adventure', 'Science Fiction'], earths: ['697064'], status: 'outside',
    synopsis: {
      en: 'In 1943, frail polio survivor Steve Rogers volunteers for an experiment that turns him into the super-soldier Captain America. A mission against the Red Skull leaves him frozen in the Alaskan ice for decades. He wakes in the 1990s to find the Skull plotting against the U.S. president.',
      'pt-BR': 'Em 1943, Steve Rogers, um rapaz franzino que sobreviveu à poliomielite, se oferece para um experimento que o transforma no supersoldado Capitão América. Uma missão contra o Caveira Vermelha o deixa congelado no gelo do Alasca por décadas. Ele desperta nos anos 1990 e descobre que o Caveira conspira contra o presidente dos Estados Unidos.',
    },
    meets: [],
    cast: ['steve-rogers-salinger', 'tom-kimball-cox', 'sam-kolawetz-beatty', 'general-fleming-mcgavin', 'lt-colonel-louis-nouri', 'red-skull-paulin', 'bernice-stewart-gillingham'],
  },
  {
    id: 'hulk-2003', line: 'before-mcu', kind: 'film', tmdb: 1927, name: { en: 'Hulk', 'pt-BR': 'Hulk' }, studio: 'Universal Pictures', year: 2003, poster: '/UllIft2jLSBaay3zQyMV4GNdfy.jpg', released: '2003-06-20', runtime: 138, genres: ['Science Fiction', 'Action', 'Drama', 'Adventure'], earths: ['400083'], status: 'outside',
    synopsis: {
      en: 'Geneticist Bruce Banner works with his colleague Betty Ross at a Berkeley lab until an accident exposes him to a massive dose of gamma radiation. He survives, but anger now turns him into a giant green creature, which draws the attention of Betty\'s father, General Ross.',
      'pt-BR': 'O geneticista Bruce Banner trabalha com a colega Betty Ross num laboratório em Berkeley até que um acidente o expõe a uma dose maciça de radiação gama. Ele sobrevive, mas a raiva passa a transformá-lo numa gigantesca criatura verde, o que chama a atenção do pai de Betty, o General Ross.',
    },
    meets: [],
    cast: ['bruce-banner-bana', 'betty-ross-connelly', 'thaddeus-ross-elliott', 'glenn-talbot-lucas', 'david-banner-nolte', 'edith-banner-buono', 'harper-rankin'],
  },
  {
    id: 'the-punisher-2004', line: 'before-mcu', kind: 'film', tmdb: 7220, name: { en: 'The Punisher', 'pt-BR': 'O Justiceiro' }, studio: 'Lionsgate', year: 2004, poster: '/7rmA1HwYp2GKM85BL0cVwCaosGr.jpg', released: '2004-04-16', runtime: 124, genres: ['Action', 'Crime', 'Drama'], earths: ['58732'], status: 'outside',
    synopsis: {
      en: 'Undercover FBI agent Frank Castle\'s last sting in Tampa ends with the death of the son of crime boss Howard Saint. Saint takes revenge by having Castle\'s whole family killed at a reunion in Puerto Rico. Left for dead, Castle returns as the Punisher to take Saint\'s empire apart.',
      'pt-BR': 'A última operação do agente infiltrado do FBI Frank Castle, em Tampa, termina com a morte do filho do chefão do crime Howard Saint. Em retaliação, Saint manda matar toda a família de Castle durante uma reunião em Porto Rico. Dado como morto, Castle volta como o Justiceiro para destruir o império de Saint.',
    },
    meets: [],
    cast: ['frank-castle-jane', 'howard-saint-travolta', 'quentin-glass-patton', 'frank-castle-sr-scheider', 'livia-saint-harring', 'specker-dave-foster', 'maria-castle-mathis'],
  },
  {
    id: 'man-thing', line: 'before-mcu', kind: 'film', tmdb: 18882, name: { en: 'Man-Thing', 'pt-BR': 'O Homem-Coisa: A Natureza do Medo' }, studio: 'Lionsgate', year: 2005, poster: '/kfPPnOygXSGaBFpsCUyu7xQdkoO.jpg', released: '2005-04-30', runtime: 97, genres: ['Action', 'Horror', 'Adventure', 'Science Fiction', 'Romance'], earths: ['58460'], status: 'outside',
    synopsis: {
      en: 'New sheriff Kyle Williams arrives in Bywater, a Louisiana swamp town where dozens of people have vanished since oil tycoon Fred Schist bought sacred Seminole land for drilling. As bodies turn up, locals tell him the legend of the swamp\'s guardian, the Man-Thing.',
      'pt-BR': 'O novo xerife Kyle Williams chega a Bywater, cidadezinha cercada por pântanos na Louisiana, onde dezenas de pessoas sumiram desde que o magnata do petróleo Fred Schist comprou terras sagradas dos seminoles para perfurar. Enquanto corpos aparecem, moradores lhe contam a lenda do guardião do pântano, o Homem-Coisa.',
    },
    meets: [],
    cast: ['kyle-nevez', 'teri-taylor', 'schist-thompson', 'pete-horn-paratene', 'fraser-o-loughlin', 'rene-bastoni', 'mike-ploog-mammone'],
  },
  {
    id: 'ghost-rider-2007', line: 'before-mcu', kind: 'film', tmdb: 1250, name: { en: 'Ghost Rider', 'pt-BR': 'Motoqueiro Fantasma' }, studio: 'Columbia Pictures', year: 2007, poster: '/4quwR1VwZouD0YF9AaD72kQAjxH.jpg', released: '2007-02-16', runtime: 110, genres: ['Thriller', 'Action', 'Fantasy'], earths: ['121347'], status: 'outside',
    synopsis: {
      en: 'As a teenager, stunt rider Johnny Blaze sold his soul to Mephistopheles to cure his father\'s cancer. Years later, now a famous daredevil, he is called to pay his debt: as the Ghost Rider, he must stop Mephistopheles\' son Blackheart from finding an old cursed contract.',
      'pt-BR': 'Na adolescência, o motociclista Johnny Blaze vendeu a alma a Mefisto para curar o câncer do pai. Anos depois, já famoso por suas acrobacias, ele é cobrado: como Motoqueiro Fantasma, precisa impedir que Coração Negro, filho de Mefisto, encontre um antigo contrato amaldiçoado.',
    },
    meets: [],
    cast: ['johnny-blaze-cage', 'roxanne-simpson-mendes', 'carter-slade-elliott', 'blackheart-bentley', 'mephistopheles-fonda', 'barton-blaze-cullen', 'mack-logue'],
  },
  {
    id: 'punisher-war-zone', line: 'before-mcu', kind: 'film', tmdb: 13056, name: { en: 'Punisher: War Zone', 'pt-BR': 'O Justiceiro: Em Zona de Guerra' }, studio: 'Lionsgate', year: 2008, poster: '/oOvKJgYUIpfswGHAdW6159bPbvM.jpg', released: '2008-12-05', runtime: 102, genres: ['Action', 'Crime'], earths: ['47281'], status: 'outside',
    synopsis: {
      en: 'Frank Castle has spent five years at war with the New York mob as the Punisher. A raid leaves gangster Billy Russoti horribly disfigured, and he returns as Jigsaw, bent on revenge. Shaken after killing an undercover FBI agent, Castle sets out to protect the agent\'s widow and daughter.',
      'pt-BR': 'Há cinco anos Frank Castle trava uma guerra contra a máfia de Nova York como o Justiceiro. Uma invasão deixa o gângster Billy Russoti terrivelmente desfigurado, e ele ressurge como Retalho, sedento por vingança. Abalado por ter matado um agente infiltrado do FBI, Castle decide proteger a viúva e a filha dele.',
    },
    meets: [],
    cast: ['frank-castle-stevenson', 'billy-russoti-west', 'angela-donatelli-benz', 'paul-budiansky-salmon', 'james-russoti-hutchison', 'martin-soap-mihok', 'linus-lieberman-knight'],
  },
  {
    id: 'ghost-rider-spirit-of-vengeance', line: 'before-mcu', kind: 'film', tmdb: 71676, name: { en: 'Ghost Rider: Spirit of Vengeance', 'pt-BR': 'Motoqueiro Fantasma: Espírito de Vingança' }, studio: 'Columbia Pictures', year: 2012, poster: '/xEoBT6lYfQNpSpTm8gJMTrQytiw.jpg', released: '2012-02-17', runtime: 96, genres: ['Action', 'Fantasy', 'Thriller'], earths: ['121347'], status: 'outside',
    synopsis: {
      en: 'Johnny Blaze is hiding in Eastern Europe, trying to keep the Ghost Rider inside him under control. A monk named Moreau offers to lift his curse if he protects Danny, a boy hunted by the devil Roarke. To save the boy, Johnny has to let the Rider loose again.',
      'pt-BR': 'Escondido no Leste Europeu, Johnny Blaze tenta controlar o Motoqueiro Fantasma que vive dentro dele. O monge Moreau promete livrá-lo da maldição se ele proteger Danny, um garoto caçado pelo demônio Roarke. Para salvar o menino, Johnny precisa libertar o Motoqueiro mais uma vez.',
    },
    meets: [],
    cast: ['johnny-blaze-cage', 'danny-riordan', 'nadya-placido', 'roarke-hinds', 'ray-carrigan-whitworth', 'moreau-elba', 'grannik-wilding'],
  },
  // Marvel Television.
  {
    id: 'inhumans', line: 'marvel-tv', kind: 'series', tmdb: 68716, name: { en: 'Inhumans', 'pt-BR': 'Inumanos' }, studio: 'ABC', year: 2017, poster: '/zKfGip55oJ9tdzhyd9ayGyFFhuo.jpg', released: '2017-09-29', lastAired: '2017-11-10', seasons: 1, episodes: 8, genres: ['Drama', 'Science Fiction', 'Fantasy', 'Action', 'Adventure'], earths: [], status: 'outside',
    synopsis: {
      en: 'On the Moon, in the hidden city of Attilan, the Inhuman royal family is overthrown in a coup led by Maximus, brother of King Black Bolt, whose voice can level buildings. Scattered across Hawaii, Black Bolt, Queen Medusa and their family fight to reunite and take back their home.',
      'pt-BR': 'Na Lua, na cidade secreta de Attilan, a família real dos Inumanos é derrubada por um golpe liderado por Maximus, irmão do rei Raio Negro, cuja voz é capaz de destruir prédios. Espalhados pelo Havaí, Raio Negro, a rainha Medusa e sua família lutam para se reencontrar e recuperar seu lar.',
    },
    meets: [{ how: 'variant', title: 'multiverse-madness', chars: ['blackagar-boltagon-mount'] }],
    cast: ['blackagar-boltagon-mount', 'medusalith-amaquelin-swan', 'maximus-boltagon-rheon', 'crystalia-amaquelin-cornish', 'karnak-mander-azur-leung', 'gorgon-petragon-ikwuakor'],
  },
  {
    id: 'runaways', line: 'marvel-tv', kind: 'series', tmdb: 67466, name: { en: 'Runaways', 'pt-BR': 'Fugitivos' }, studio: 'Hulu', year: 2017, poster: '/hnHEhbzh0F7kN3Ah1lzRjtQuW16.jpg', released: '2017-11-21', lastAired: '2019-12-13', seasons: 3, episodes: 33, genres: ['Action', 'Adventure', 'Drama', 'Science Fiction', 'Fantasy'], earths: [], status: 'outside',
    synopsis: {
      en: 'Six Los Angeles teenagers who had drifted apart reunite on the night their parents hold one of their regular meetings. What they see there reveals that their parents run a secret criminal group called the Pride, and the teens decide to stand against them.',
      'pt-BR': 'Seis adolescentes de Los Angeles que tinham se afastado voltam a se reunir na noite de um dos encontros regulares dos pais. O que eles veem ali revela que os pais comandam um grupo criminoso secreto chamado Pride, e os jovens decidem enfrentá-los.',
    },
    meets: [],
    cast: ['alex-wilder-feliz', 'nico-minoru-okano', 'karolina-dean-gardner', 'gert-yorkes-barer', 'chase-stein-sulkin', 'molly-hernandez-acosta'],
  },
  {
    id: 'cloak-and-dagger', line: 'marvel-tv', kind: 'series', tmdb: 66190, name: { en: 'Cloak & Dagger', 'pt-BR': 'Manto & Adaga' }, studio: 'Freeform', year: 2018, poster: '/pYnRJuBPEqZO1o4fcxBTgmKNHfy.jpg', released: '2018-06-07', lastAired: '2019-05-30', seasons: 2, episodes: 20, genres: ['Action', 'Adventure', 'Drama', 'Science Fiction', 'Fantasy'], earths: [], status: 'outside',
    synopsis: {
      en: 'In New Orleans, Tandy Bowen and Tyrone Johnson each lost a family member on the night a Roxxon oil platform collapsed. Years later, Tandy is a street thief and Tyrone a teenager from a very different world, and they discover new powers that seem to bind them together.',
      'pt-BR': 'Em Nova Orleans, Tandy Bowen e Tyrone Johnson perderam alguém da família na noite em que uma plataforma de petróleo da Roxxon desabou. Anos depois, ela vive de pequenos golpes nas ruas e ele vem de um mundo bem diferente, e os dois descobrem poderes que parecem ligá-los um ao outro.',
    },
    meets: [],
    cast: ['tyrone-johnson-joseph', 'tandy-bowen-holt', 'adina-johnson-reuben', 'melissa-bowen-roth', 'detective-connors-evermore', 'brigid-o-reilly-lahana'],
  },
  {
    id: 'helstrom', line: 'marvel-tv', kind: 'series', tmdb: 88987, name: { en: 'Helstrom', 'pt-BR': 'Helstrom' }, studio: 'Hulu', year: 2020, poster: '/5QmcKsepYpO9XYsWNLwsiULoaAu.jpg', released: '2020-10-16', lastAired: '2020-10-16', seasons: 1, episodes: 10, genres: ['Action', 'Adventure', 'Science Fiction', 'Fantasy', 'Drama'], earths: [], status: 'outside',
    synopsis: {
      en: 'Daimon and Ana Helstrom are the grown children of a serial killer. Daimon, an ethics professor in Portland, and Ana, who runs an auction house in San Francisco, each use dark powers to hunt evil, and both are drawn back to their mother, Victoria, who has spent decades in a psychiatric center.',
      'pt-BR': 'Daimon e Ana Helstrom são filhos adultos de um assassino em série. Daimon, professor de ética em Portland, e Ana, dona de uma casa de leilões em São Francisco, usam poderes sombrios para caçar o mal, e os dois voltam a se aproximar da mãe, Victoria, internada há décadas numa clínica psiquiátrica.',
    },
    meets: [],
    cast: ['daimon-helstrom-austen', 'ana-helstrom-lemmon', 'victoria-helstrom-marvel', 'henry-wisdom', 'louise-hastings-carryl', 'gabriella-rosetti-guerra'],
  },
  // Early Marvel TV: the live-action series and TV films before 2000, and
  // Mutant X (Notion "V7 - Titles check", 2026-12-27).
  {
    id: 'amazing-spider-man-1977', line: 'early-tv', kind: 'series', tmdb: 4552, name: { en: 'The Amazing Spider-Man', 'pt-BR': 'Homem-Aranha' }, studio: 'CBS', year: 1977, poster: '/kUTCJhSnH3Dt0KVzcQp8DnbmsjN.jpg', released: '1977-09-14', lastAired: '1979-07-06', seasons: 2, episodes: 13, genres: ['Action', 'Adventure', 'Science Fiction'], earths: [], status: 'outside',
    synopsis: {
      en: 'Graduate student Peter Parker gains the powers of a spider and becomes Spider-Man. He sells photos of his alter ego to J. Jonah Jameson at the Daily Bugle, while taking on criminals around New York.',
      'pt-BR': 'O estudante de pós-graduação Peter Parker ganha os poderes de uma aranha e se torna o Homem-Aranha. Ele vende fotos do seu alter ego a J. Jonah Jameson, do Clarim Diário, enquanto enfrenta criminosos em Nova York.',
    },
    meets: [],
    cast: ['peter-parker-hammond', 'j-jonah-jameson-simon', 'rita-conway-fields', 'julie-masters-bry', 'barbera-pataki'],
  },
  {
    id: 'incredible-hulk-1977', line: 'early-tv', kind: 'series', tmdb: 648, name: { en: 'The Incredible Hulk', 'pt-BR': 'O Incrível Hulk' }, studio: 'CBS', year: 1977, poster: '/8q7uFuNuMWTWfcpnCpBuZa3KZXx.jpg', released: '1977-11-04', lastAired: '1982-05-12', seasons: 5, episodes: 82, genres: ['Action', 'Adventure', 'Science Fiction', 'Drama'], earths: [], status: 'outside',
    synopsis: {
      en: 'After an overdose of gamma radiation, Dr. David Banner turns into a huge green creature whenever he loses his temper. Believed dead, he travels the United States under false names in search of a cure, with tabloid reporter Jack McGee on his trail.',
      'pt-BR': 'Depois de uma overdose de radiação gama, o Dr. David Banner se transforma em uma enorme criatura verde sempre que perde a calma. Dado como morto, ele viaja pelos Estados Unidos com nomes falsos em busca de uma cura, com o repórter sensacionalista Jack McGee no seu encalço.',
    },
    meets: [],
    cast: ['david-banner-bixby', 'hulk-ferrigno', 'jack-mcgee-colvin'],
  },
  {
    id: 'spider-man-toei', line: 'early-tv', kind: 'series', tmdb: 2640, name: { en: 'Spider-Man', 'pt-BR': 'Spider-Man' }, studio: 'Tokyo Channel 12', year: 1978, poster: '/w5pTlusOFWrOib6XX3iCMjHSzB1.jpg', released: '1978-05-17', lastAired: '1979-03-14', seasons: 1, episodes: 41, genres: ['Action', 'Adventure', 'Science Fiction', 'Family'], earths: [], status: 'outside',
    synopsis: {
      en: 'In this Japanese series, motorcycle racer Takuya Yamashiro gets spider powers from Garia, the last warrior of Planet Spider. As Spider-Man, with a spaceship that turns into the giant robot Leopardon, he fights Professor Monster and his Iron Cross Army.',
      'pt-BR': 'Nesta série japonesa, o piloto de motocicletas Takuya Yamashiro recebe poderes de aranha de Garia, o último guerreiro do Planeta Aranha. Como Spider-Man, com uma nave que vira o robô gigante Leopardon, ele enfrenta o Professor Monstro e seu Exército da Cruz de Ferro.',
    },
    meets: [],
    cast: ['takuya-yamashiro-todo', 'monster-ando', 'amazoness-kagawa', 'juzo-mamiya-nakaya'],
  },
  {
    id: 'dr-strange-1978', line: 'early-tv', kind: 'film', tmdb: 50468, name: { en: 'Dr. Strange', 'pt-BR': 'Doutor Estranho' }, studio: 'CBS', year: 1978, poster: '/hEyHVgBE28Jl13h2Qpbr3LH77sP.jpg', released: '1978-09-06', runtime: 93, genres: ['Action', 'Adventure', 'Fantasy', 'Science Fiction'], earths: [], status: 'outside',
    synopsis: {
      en: 'Psychiatrist Stephen Strange tries to help Clea Lake, a patient haunted by nightmares. They lead him to Thomas Lindmer, the aging Sorcerer Supreme, who needs a successor, and to the sorceress Morgan le Fay.',
      'pt-BR': 'O psiquiatra Stephen Strange tenta ajudar Clea Lake, uma paciente atormentada por pesadelos. Eles o levam a Thomas Lindmer, o envelhecido Mago Supremo, que precisa de um sucessor, e à feiticeira Morgana le Fay.',
    },
    meets: [],
    cast: ['stephen-strange-hooten', 'thomas-lindmer-mills', 'morgan-le-fay-walter', 'clea-lake-martin', 'wong-kusatsu', 'frank-taylor-sterling'],
  },
  {
    id: 'captain-america-1979', line: 'early-tv', kind: 'film', tmdb: 197467, name: { en: 'Captain America', 'pt-BR': 'Capitão América' }, studio: 'CBS', year: 1979, poster: '/gNGq4u0cymxZqGADZrx7AWrSB5m.jpg', released: '1979-01-19', runtime: 97, genres: ['Action', 'Adventure', 'Science Fiction'], earths: [], status: 'outside',
    synopsis: {
      en: 'Steve Rogers, a former Marine turned artist, is badly hurt in an attempt on his life. A serum his late father developed saves him and makes him stronger and faster, and the government asks him to become Captain America.',
      'pt-BR': 'Steve Rogers, um ex-fuzileiro naval que virou artista, fica gravemente ferido em um atentado. Um soro criado por seu falecido pai salva sua vida e o deixa mais forte e mais rápido, e o governo pede que ele se torne o Capitão América.',
    },
    meets: [],
    cast: ['steve-rogers-brown', 'simon-mills-birman', 'wendy-day-menzies', 'harley-legault', 'lou-brackett-forrest'],
  },
  {
    id: 'captain-america-2-1979', line: 'early-tv', kind: 'film', tmdb: 197481, name: { en: 'Captain America II: Death Too Soon', 'pt-BR': 'Capitão América II' }, studio: 'CBS', year: 1979, poster: '/pocmh0P8Ddf5w33pP3Vuqm0JRP9.jpg', released: '1979-11-23', runtime: 88, genres: ['Action', 'Drama', 'Science Fiction'], earths: [], status: 'outside',
    synopsis: {
      en: 'A revolutionary known as Miguel kidnaps a scientist whose drug speeds up aging and threatens to use it on Portland, Oregon. Captain America goes looking for him.',
      'pt-BR': 'Um revolucionário conhecido como Miguel sequestra um cientista cuja droga acelera o envelhecimento e ameaça usá-la em Portland, no Oregon. O Capitão América sai atrás dele.',
    },
    meets: [],
    cast: ['steve-rogers-brown', 'simon-mills-birman', 'wendy-day-sellecca', 'miguel-lee', 'ian-ilson-cary', 'helen-moore-justice'],
  },
  {
    id: 'hulk-returns-1988', line: 'early-tv', kind: 'film', tmdb: 26881, name: { en: 'The Incredible Hulk Returns', 'pt-BR': 'A Volta do Incrível Hulk' }, studio: 'NBC', year: 1988, poster: '/rDAWdpW0uzUj9c4YPeuanPGWHBq.jpg', released: '1988-05-22', runtime: 94, genres: ['Action', 'Drama', 'Adventure'], earths: [], status: 'outside',
    synopsis: {
      en: 'David Banner hasn\'t turned into the Hulk for two years, and the machine he hopes will cure him is almost ready. Then his former student Donald Blake turns up with a magic hammer that summons Thor.',
      'pt-BR': 'David Banner não se transforma no Hulk há dois anos, e a máquina que ele espera que o cure está quase pronta. É quando seu ex-aluno Donald Blake aparece com um martelo mágico que invoca Thor.',
    },
    meets: [],
    cast: ['david-banner-bixby', 'hulk-ferrigno', 'thor-kramer', 'donald-blake-levitt', 'maggie-shaw-purcell', 'jack-mcgee-colvin'],
  },
  {
    id: 'hulk-trial-1989', line: 'early-tv', kind: 'film', tmdb: 26883, name: { en: 'The Trial of the Incredible Hulk', 'pt-BR': 'O Julgamento do Incrível Hulk' }, studio: 'NBC', year: 1989, poster: '/jaaeLvonWry3TdTXaGSu2VveNEG.jpg', released: '1989-05-07', runtime: 95, genres: ['Action', 'Adventure', 'Drama', 'Fantasy', 'Science Fiction'], earths: [], status: 'outside',
    synopsis: {
      en: 'David Banner is arrested for a crime he tried to stop. His lawyer is Matt Murdock, who is blind and fights crime at night as Daredevil, and who is after the man behind it all: Wilson Fisk.',
      'pt-BR': 'David Banner é preso por um crime que tentou impedir. Seu advogado é Matt Murdock, que é cego, combate o crime à noite como Demolidor e está atrás do homem por trás de tudo: Wilson Fisk.',
    },
    meets: [],
    cast: ['david-banner-bixby', 'hulk-ferrigno', 'matt-murdock-smith', 'wilson-fisk-rhys-davies', 'ellie-mendez-dubois', 'christa-klein-everhard'],
  },
  {
    id: 'hulk-death-1990', line: 'early-tv', kind: 'film', tmdb: 19593, name: { en: 'The Death of the Incredible Hulk', 'pt-BR': 'A Morte do Incrível Hulk' }, studio: 'NBC', year: 1990, poster: '/6q6CviMLR97ssODmKhxgyxQuoYp.jpg', released: '1990-02-18', runtime: 95, genres: ['Action', 'Drama', 'Science Fiction'], earths: [], status: 'outside',
    synopsis: {
      en: 'Posing as a janitor, David Banner sneaks into the laboratory of Dr. Ronald Pratt, whose research could hold a cure. Pratt and his wife, Amy, agree to help him, but spies are after the same work.',
      'pt-BR': 'Fingindo ser faxineiro, David Banner entra escondido no laboratório do Dr. Ronald Pratt, cuja pesquisa pode trazer a cura. Pratt e a esposa, Amy, aceitam ajudá-lo, mas espiões estão atrás do mesmo trabalho.',
    },
    meets: [],
    cast: ['david-banner-bixby', 'hulk-ferrigno', 'jasmin-gracen', 'ronald-pratt-sterling', 'amy-pratt-tarbuck', 'kasha-katsulas'],
  },
  {
    id: 'generation-x-1996', line: 'early-tv', kind: 'film', tmdb: 26623, name: { en: 'Generation X', 'pt-BR': 'Geração X' }, studio: 'Fox', year: 1996, poster: '/9LeTRxm04eW6Ls4429DTT4MU9b7.jpg', released: '1996-02-20', runtime: 87, genres: ['Action', 'Science Fiction'], earths: [], status: 'outside',
    synopsis: {
      en: 'Teenager Jubilation Lee, a mutant who makes fireworks with her hands, joins Emma Frost and Sean Cassidy\'s school, where young mutants learn to control their powers. Then a scientist obsessed with dreams starts to haunt hers.',
      'pt-BR': 'A adolescente Jubilation Lee, uma mutante que solta fogos de artifício pelas mãos, entra na escola de Emma Frost e Sean Cassidy, onde jovens mutantes aprendem a controlar seus poderes. Até que um cientista obcecado por sonhos começa a assombrar os dela.',
    },
    meets: [],
    cast: ['emma-frost-hughes', 'sean-cassidy-ratchford', 'jubilation-lee-mccomb', 'angelo-espinosa-rodriguez', 'mondo-robinson', 'monet-st-croix-amarilis', 'russel-tresh-frewer'],
  },
  {
    id: 'nick-fury-1998', line: 'early-tv', kind: 'film', tmdb: 27460, name: { en: 'Nick Fury: Agent of S.H.I.E.L.D.', 'pt-BR': 'Nick Fury: Agente da S.H.I.E.L.D.' }, studio: 'Fox', year: 1998, poster: '/4T0YjvnBaMASZkkRKxMIe6IoWO0.jpg', released: '1998-05-26', runtime: 91, genres: ['Action', 'Science Fiction'], earths: [], status: 'outside',
    synopsis: {
      en: 'Nick Fury, retired and living in the Yukon, is asked back to S.H.I.E.L.D. when Hydra returns. It\'s now led by the children of his old enemy Baron von Strucker, and they threaten Manhattan with a deadly virus.',
      'pt-BR': 'Aposentado e vivendo no Yukon, Nick Fury é chamado de volta à S.H.I.E.L.D. quando a Hidra retorna. Ela agora é comandada pelos filhos de seu velho inimigo, o Barão von Strucker, que ameaçam Manhattan com um vírus mortal.',
    },
    meets: [],
    cast: ['nick-fury-hasselhoff', 'valentina-allegra-de-fontaine-rinna', 'andrea-von-strucker-hess', 'alexander-pierce-roberts', 'timothy-dugan-chalk', 'kate-neville-waterhouse', 'gabriel-jones-canada'],
  },
  {
    id: 'mutant-x', line: 'early-tv', kind: 'series', tmdb: 1449, name: { en: 'Mutant X', 'pt-BR': 'Mutante X' }, studio: 'Fireworks Entertainment', year: 2001, poster: '/yiKg027jdpkSsguVBI9WqliNWez.jpg', released: '2001-10-06', lastAired: '2004-05-17', seasons: 3, episodes: 66, genres: ['Action', 'Adventure', 'Science Fiction', 'Mystery'], earths: [], status: 'outside',
    synopsis: {
      en: 'Adam Kane leads Mutant X, a team of people whose powers come from secret government experiments in genetics. They search for others like them and protect them from Mason Eckhart. It shares only its name with Marvel\'s comic Mutant X.',
      'pt-BR': 'Adam Kane lidera o Mutante X, uma equipe de pessoas cujos poderes vêm de experimentos genéticos secretos do governo. Eles procuram outros como eles e os protegem de Mason Eckhart. A série só divide o nome com o quadrinho Mutante X, da Marvel.',
    },
    meets: [],
    cast: ['adam-kane-shea', 'shalimar-fox-pratt', 'brennan-mulwray-webster', 'jesse-kilmartin-march', 'emma-delauro-smith', 'mason-eckhart-mccamus', 'lexa-pierce-cliche'],
  },
  // Marvel's animated films.
  {
    id: 'ultimate-avengers', line: 'marvel-animated', kind: 'film', tmdb: 14609, name: { en: 'Ultimate Avengers: The Movie', 'pt-BR': 'Os Supremos: O Filme' }, studio: 'Lionsgate', year: 2006, poster: '/iMCkGHVrYRdqKROPRPmVaJVSlg3.jpg', released: '2006-02-21', runtime: 72, genres: ['Action', 'Animation', 'Family', 'Adventure', 'Science Fiction'], earths: ['3488'], status: 'outside',
    synopsis: {
      en: 'Lost in the North Atlantic since a 1945 mission, Captain America is found and thawed out by S.H.I.E.L.D. With the shape-shifting alien Chitauri threatening Earth, Nick Fury asks him to lead a new team: Iron Man, Giant-Man, the Wasp, Black Widow and Bruce Banner, who struggles to keep the Hulk in check.',
      'pt-BR': 'Desaparecido no Atlântico Norte desde uma missão em 1945, o Capitão América é encontrado e descongelado pela S.H.I.E.L.D. Com os chitauri, alienígenas que mudam de forma, ameaçando a Terra, Nick Fury pede que ele lidere uma nova equipe: Homem de Ferro, Gigante, Vespa, Viúva Negra e Bruce Banner, que luta para conter o Hulk.',
    },
    meets: [],
    cast: ['steve-rogers-gross', 'janet-pym-delisle', 'hank-pym-north', 'natalia-romanoff-d-abo', 'tony-stark-worden', 'bruce-banner-massee'],
  },
  {
    id: 'ultimate-avengers-2', line: 'marvel-animated', kind: 'film', tmdb: 14611, name: { en: 'Ultimate Avengers 2', 'pt-BR': 'Os Supremos 2: Descubra o Poder da Pantera' }, studio: 'Lionsgate', year: 2006, poster: '/sMFyYZR9krqcQC99G6jnb10Zv4P.jpg', released: '2006-08-08', runtime: 73, genres: ['Adventure', 'Animation', 'Action', 'Science Fiction'], earths: ['3488'], status: 'outside',
    synopsis: {
      en: 'The alien Chitauri return, this time aiming for Wakanda, a hidden African nation closed to outsiders. To defend it, its young king T\'Challa, the Black Panther, breaks his people\'s sacred laws and turns to Captain America and the Avengers for help.',
      'pt-BR': 'Os alienígenas chitauri voltam, agora de olho em Wakanda, uma nação africana escondida e fechada a estrangeiros. Para defendê-la, o jovem rei T\'Challa, o Pantera Negra, desafia as leis sagradas de seu povo e pede ajuda ao Capitão América e sua equipe.',
    },
    meets: [],
    cast: ['steve-rogers-gross', 't-challa-sams', 'janet-pym-delisle', 'hank-pym-north', 'natalia-romanoff-d-abo', 'tony-stark-worden', 'bruce-banner-massee'],
  },
  {
    id: 'the-invincible-iron-man', line: 'marvel-animated', kind: 'film', tmdb: 13647, name: { en: 'The Invincible Iron Man', 'pt-BR': 'O Invencível Homem de Ferro' }, studio: 'Lionsgate', year: 2007, poster: '/eebNTSRa5Hh5skPKGdGJIJpo9Ls.jpg', released: '2007-01-23', runtime: 83, genres: ['Adventure', 'Animation', 'Action', 'Science Fiction'], earths: ['199673'], status: 'outside',
    synopsis: {
      en: 'Tony Stark\'s company is raising an ancient city in China, stirring a prophecy that the Mandarin, a cruel emperor, will rise again. Badly wounded and held captive by the Jade Dragons, a group sworn to stop that return, Tony builds a suit of armor to fight back as Iron Man.',
      'pt-BR': 'A empresa de Tony Stark está desenterrando uma cidade antiga na China e desperta uma profecia: o Mandarim, um imperador cruel, vai voltar. Gravemente ferido e mantido prisioneiro pelos Dragões de Jade, um grupo que jurou impedir esse retorno, Tony constrói uma armadura para reagir como Homem de Ferro.',
    },
    meets: [],
    cast: ['tony-stark-worden-2', 'li-mei-yeo', 'howard-stark-mccook', 'the-mandarin-tatasciore', 'virginia-pepper-potts-gabrielli', 'james-rhodey-rhodes-saulsberry'],
  },
  {
    id: 'doctor-strange-2007', line: 'marvel-animated', kind: 'film', tmdb: 14830, name: { en: 'Doctor Strange', 'pt-BR': 'Doutor Estranho' }, studio: 'Lionsgate', year: 2007, poster: '/7ygcpWXsWmEc83j7zE8P0lvC0Q.jpg', released: '2007-08-14', runtime: 76, genres: ['Action', 'Animation', 'Fantasy', 'Science Fiction'], earths: ['2772'], status: 'outside',
    synopsis: {
      en: 'After a car crash damages the nerves in his hands, arrogant neurosurgeon Stephen Strange goes looking for a cure. His search leads him to a hidden temple in Tibet, where the Ancient One and his students, among them Wong and Mordo, guard the world against mystical threats.',
      'pt-BR': 'Depois que um acidente de carro danifica os nervos de suas mãos, o arrogante neurocirurgião Stephen Strange sai em busca de uma cura. A procura o leva a um templo escondido no Tibete, onde o Ancião e seus discípulos, entre eles Wong e Mordo, protegem o mundo de ameaças místicas.',
    },
    meets: [],
    cast: ['doctor-strange-johnson', 'wong-nakauchi', 'mordo-richardson', 'ancient-one-yama', 'dr-gina-atwater-spano', 'dormammu-adams'],
  },
  {
    id: 'next-avengers', line: 'marvel-animated', kind: 'film', tmdb: 14613, name: { en: 'Next Avengers: Heroes of Tomorrow', 'pt-BR': 'Os Novos Vingadores: Heróis do Amanhã' }, studio: 'Lionsgate', year: 2008, poster: '/1y4J9HZJoTIMdt77wCq80uXaQJ.jpg', released: '2008-09-02', runtime: 78, genres: ['Animation', 'Family', 'Action', 'Adventure', 'Science Fiction'], earths: ['555326'], status: 'outside',
    synopsis: {
      en: 'After Ultron defeated the Avengers and took over the world, Tony Stark raised their children in secret at a hidden Arctic refuge. Twelve years later, Ultron finds them, and James, Torunn, Azari and Pym must leave home and face him themselves.',
      'pt-BR': 'Depois que Ultron derrotou os Vingadores e dominou o mundo, Tony Stark criou os filhos dos heróis em segredo, num refúgio escondido no Ártico. Doze anos depois, Ultron os encontra, e James, Torunn, Azari e Pym precisam deixar o esconderijo e enfrentá-lo por conta própria.',
    },
    meets: [],
    cast: ['james-rogers-crawford', 'torunn-o-brien', 'pym-drummond', 'azari-pappion', 'tony-stark-kane', 'hulk-tatasciore'],
  },
  {
    id: 'hulk-vs', line: 'marvel-animated', kind: 'film', tmdb: 394355, name: { en: 'Hulk Vs.', 'pt-BR': 'Hulk Vs.' }, studio: 'Lionsgate', year: 2009, poster: '/cjUNXJIXBHmKjpI0oH5MmEKgOTt.jpg', released: '2009-01-27', runtime: 78, genres: ['Science Fiction', 'Animation', 'Action', 'Adventure', 'Fantasy'], earths: ['8096'], status: 'outside',
    synopsis: {
      en: 'Two stories in one release. In Hulk vs. Wolverine, Canada\'s Department H sends Wolverine to stop the Hulk\'s rampage through the Canadian wilderness. In Hulk vs. Thor, Loki and the Enchantress split the Hulk from Bruce Banner and turn the monster loose on Asgard while Odin sleeps.',
      'pt-BR': 'Duas histórias num só lançamento. Em Hulk vs. Wolverine, o Departamento H do Canadá envia Wolverine para deter o Hulk, que espalha destruição pelo interior canadense. Em Hulk vs. Thor, Loki e a feiticeira Amora separam o Hulk de Bruce Banner e soltam o monstro em Asgard enquanto Odin dorme.',
    },
    meets: [],
    cast: ['hulk-tatasciore-2', 'bruce-banner-johnson', 'thor-wolf', 'loki-mctavish', 'amora-wahlgren', 'sif-delisle', 'odin-tickner', 'logan-blum', 'wade-wilson-north', 'victor-creed-acheson'],
  },
  {
    id: 'planet-hulk', line: 'marvel-animated', kind: 'film', tmdb: 30675, name: { en: 'Planet Hulk', 'pt-BR': 'Planeta Hulk' }, studio: 'Lionsgate', year: 2010, poster: '/5wCzY3sAs6zHIzzHIcTKN2g0pu8.jpg', released: '2010-02-02', runtime: 81, genres: ['Science Fiction', 'Animation', 'Action'], earths: ['10022'], status: 'outside',
    synopsis: {
      en: 'Judged too dangerous to stay on Earth, the Hulk is launched into space by his fellow heroes. His ship crash-lands on Sakaar, a planet ruled by the cruel Red King, where he is sold into slavery and forced to fight as a gladiator.',
      'pt-BR': 'Considerado perigoso demais para continuar na Terra, o Hulk é lançado ao espaço pelos outros heróis. Sua nave cai em Sakaar, planeta governado pelo cruel Rei Vermelho, onde ele é vendido como escravo e obrigado a lutar como gladiador.',
    },
    meets: [],
    cast: ['hulk-wasserman', 'caiera-beley', 'red-king-hildreth', 'hiroim-o-brien', 'korg-richardson', 'miek-vincent'],
  },
  {
    id: 'thor-tales-of-asgard', line: 'marvel-animated', kind: 'film', tmdb: 63686, name: { en: 'Thor: Tales of Asgard', 'pt-BR': 'Thor: O Filho de Asgard' }, studio: 'Lionsgate', year: 2011, poster: '/nM2rBqEMrAFiNFHXKWOhUgdKK45.jpg', released: '2011-05-17', runtime: 77, genres: ['Adventure', 'Animation', 'Action'], earths: ['8096'], status: 'outside',
    synopsis: {
      en: 'Long before he wields his hammer, young Thor is eager to prove himself a warrior. With his brother Loki and the Warriors Three, he sets out for Jotunheim to find the lost sword of Surtur, a quest that risks reigniting an old war between Asgard and the Frost Giants.',
      'pt-BR': 'Muito antes de empunhar o martelo, o jovem Thor quer provar que é um guerreiro. Com o irmão, Loki, e os Três Guerreiros, ele parte para Jotunheim em busca da espada perdida de Surtur, uma aventura que pode reacender uma antiga guerra entre Asgard e os Gigantes de Gelo.',
    },
    meets: [],
    cast: ['thor-wolf-2', 'loki-gomez', 'fandral-abell', 'sif-strong', 'hogun-dobson', 'odin-britton'],
  },
  {
    id: 'iron-man-rise-of-technovore', line: 'marvel-animated', kind: 'film', tmdb: 169934, name: { en: 'Iron Man: Rise of Technovore', 'pt-BR': 'Homem de Ferro: A Batalha Contra Ezekiel Stane' }, studio: 'Madhouse', year: 2013, poster: '/eHDez1uN5X2ZAq4niX7HvhyZIIO.jpg', released: '2013-04-16', runtime: 88, genres: ['Science Fiction', 'Animation', 'Action'], earths: ['101001'], status: 'outside',
    synopsis: {
      en: 'A mysterious enemy ambushes Iron Man and War Machine during a race in the Utah desert and targets Tony Stark\'s new security satellite. When Tony slips away from S.H.I.E.L.D. to find who is behind it, Black Widow and Hawkeye are sent after him, and he finds an unlikely ally in the Punisher.',
      'pt-BR': 'Um inimigo misterioso ataca o Homem de Ferro e o Máquina de Combate durante uma corrida no deserto de Utah e mira o novo satélite de segurança de Tony Stark. Quando Tony foge da S.H.I.E.L.D. para achar o culpado, a Viúva Negra e o Gavião Arqueiro vão atrás dele, e ele ganha um aliado improvável: o Justiceiro.',
    },
    meets: [],
    cast: ['tony-stark-mercer', 'frank-castle-reedus', 'ezekiel-stane-bauza', 'james-rhodey-rhodes-iii', 'pepper-potts-higgins', 'natasha-romanoff-grant', 'clint-barton-baker', 'nick-fury-bentley', 'maria-hill-wahlgren'],
  },
  {
    id: 'iron-man-hulk-heroes-united', line: 'marvel-animated', kind: 'film', tmdb: 230896, name: { en: 'Iron Man & Hulk: Heroes United', 'pt-BR': 'Homem de Ferro e Hulk: Super-Heróis Unidos' }, studio: 'Marvel Animation', year: 2013, poster: '/xCBBQMPxXsqIlZUAbpeSo1SVj6R.jpg', released: '2013-12-03', runtime: 71, genres: ['Action', 'Adventure', 'Animation', 'Family', 'Science Fiction'], earths: ['heroes-united'], status: 'outside',
    synopsis: {
      en: 'Two Hydra scientists, helped by the Abomination, capture the Hulk and try to drain his gamma energy into their own copy of Tony Stark\'s arc reactor. By the time Iron Man arrives to investigate, the experiment has created Zzzax, a creature of pure electricity, and the two heroes have to learn to work together.',
      'pt-BR': 'Dois cientistas da HIDRA, com a ajuda do Abominável, capturam o Hulk e tentam drenar sua energia gama para uma cópia do reator arc de Tony Stark. Quando o Homem de Ferro chega para investigar, o experimento já deu origem a Zzzax, uma criatura de pura eletricidade, e os dois heróis precisam aprender a lutar juntos.',
    },
    meets: [],
    cast: ['tony-stark-pasdar', 'the-hulk-tatasciore', 'dr-cruler-baker', 'dr-fump-downes', 'jarvis-kaye', 'the-red-skull-o-brien'],
  },
  {
    id: 'avengers-confidential', line: 'marvel-animated', kind: 'film', tmdb: 257346, name: { en: 'Avengers Confidential: Black Widow & Punisher', 'pt-BR': 'Os Vingadores Confidencial: Viúva Negra & Justiceiro' }, studio: 'Madhouse', year: 2014, poster: '/wJcyYVRPZDOZOD2w0r2R6wuZqqN.jpg', released: '2014-03-25', runtime: 83, genres: ['Animation', 'Science Fiction', 'Action'], earths: ['101001'], status: 'outside',
    synopsis: {
      en: 'While hunting the arms dealer Cain, the Punisher wrecks a covert mission led by Black Widow, and S.H.I.E.L.D. takes him into custody. Nick Fury offers him a deal: work with Black Widow to stop Leviathan, a terrorist group planning to sell stolen S.H.I.E.L.D. technology.',
      'pt-BR': 'Ao caçar o traficante de armas Cain, o Justiceiro atrapalha uma missão secreta da Viúva Negra e acaba preso pela S.H.I.E.L.D. Nick Fury propõe um acordo: unir forças com a Viúva Negra para deter a Leviatã, um grupo terrorista que pretende leiloar tecnologia roubada da agência.',
    },
    meets: [],
    cast: ['natasha-romanoff-carpenter', 'frank-castle-bloom', 'nick-fury-bentley-2', 'elihas-starr-george', 'cain-hebert', 'orion-blanc', 'amadeus-cho-bauza', 'maria-hill-wahlgren-2', 'tony-stark-mercer-2', 'clint-barton-mercer', 'bruce-banner-tatasciore'],
  },
  {
    id: 'iron-man-captain-america-heroes-united', line: 'marvel-animated', kind: 'film', tmdb: 284274, name: { en: 'Iron Man & Captain America: Heroes United', 'pt-BR': 'Homem de Ferro e Capitão América: Super-Heróis Unidos' }, studio: 'Marvel Animation', year: 2014, poster: '/CX7eRlaxFXiW3UGQBdQUoSVZRi.jpg', released: '2014-07-29', runtime: 71, genres: ['Adventure', 'Animation', 'Action', 'Science Fiction'], earths: ['heroes-united'], status: 'outside',
    synopsis: {
      en: 'The Red Skull and the mercenary Taskmaster raid the S.H.I.E.L.D. Helicarrier, steal Iron Man\'s weapons and capture Captain America. They plan to use Cap\'s super-soldier blood to build an army of Hydra super-soldiers, and Iron Man has to stop them.',
      'pt-BR': 'O Caveira Vermelha e o mercenário Treinador invadem o aeroporta-aviões da S.H.I.E.L.D., roubam armas do Homem de Ferro e capturam o Capitão América. O plano é usar o sangue de supersoldado de Cap para criar um exército da HIDRA, e o Homem de Ferro precisa detê-los.',
    },
    meets: [],
    cast: ['tony-stark-pasdar', 'captain-america-smith', 'the-hulk-tatasciore', 'jarvis-kaye', 'taskmaster-brown', 'dr-cruler-baker'],
  },
  {
    id: 'frost-fight', line: 'marvel-animated', kind: 'film', tmdb: 372631, name: { en: 'Marvel Super Hero Adventures: Frost Fight!', 'pt-BR': 'Aventuras dos Super-Heróis da Marvel: A Luta no Gelo' }, studio: 'Marvel Animation', year: 2015, poster: '/h7pgMFwnx2dhSZypbBYdoVCV1eT.jpg', released: '2015-12-15', runtime: 73, genres: ['Animation', 'Fantasy', 'Action', 'Science Fiction', 'Family'], earths: ['frost-fight'], status: 'outside',
    synopsis: {
      en: 'As the holidays approach, Loki and the frost giant Ymir set out to steal Santa Claus\'s power and conquer the world. Iron Man, Captain America, Thor, the Hulk and their young recruit Reptil have to find the mysterious Santa first, while Rocket Raccoon and Groot are hunting him too.',
      'pt-BR': 'Perto do Natal, Loki e o gigante de gelo Ymir planejam roubar o poder do Papai Noel e conquistar o mundo. Homem de Ferro, Capitão América, Thor, Hulk e o jovem recruta Reptil precisam encontrar o misterioso Papai Noel primeiro, enquanto Rocket Raccoon e Groot também estão atrás dele.',
    },
    meets: [],
    cast: ['captain-america-mercer', 'thor-willingham', 'the-hulk-tatasciore-2', 'loki-baker', 'captain-marvel-delisle', 'reptil-del-rio', 'tony-stark-wingert'],
  },
  {
    id: 'hulk-where-monsters-dwell', line: 'marvel-animated', kind: 'film', tmdb: 422153, name: { en: 'Hulk: Where Monsters Dwell', 'pt-BR': 'O Incrível Hulk: Onde os Monstros Habitam' }, studio: 'Marvel Animation', year: 2016, poster: '/udUnSnQKzYddDpU6WNdTMB5XVEE.jpg', released: '2016-10-21', runtime: 75, genres: ['Action', 'Animation', 'Fantasy', 'Science Fiction'], earths: ['12041'], status: 'outside',
    synopsis: {
      en: 'On Halloween night in New York, teenagers trapped in their dreams are turning into the monsters they fear. Doctor Strange calls on the Hulk to enter the Dream Dimension and confront Nightmare, while a S.H.I.E.L.D. unit of monsters guards their bodies and contains the chaos.',
      'pt-BR': 'Na noite do Dia das Bruxas em Nova York, adolescentes presos em seus sonhos se transformam nos monstros que temem. O Doutor Estranho convoca o Hulk para entrar na Dimensão dos Sonhos e enfrentar o Pesadelo, enquanto uma unidade de monstros da S.H.I.E.L.D. protege seus corpos e contém o caos.',
    },
    meets: [],
    cast: ['hulk-tatasciore-2-2', 'doctor-strange-o-brien', 'bruce-banner-burch', 'warwolf-bosco', 'nina-price-zanni', 'zombie-jasper-sitwell-vaughn', 'nightmare-waterson'],
  },
  {
    id: 'marvel-rising-secret-warriors', line: 'marvel-animated', kind: 'film', tmdb: 491633, name: { en: 'Marvel Rising: Secret Warriors', 'pt-BR': 'Marvel Rising: Guerreiros Secretos' }, studio: 'Marvel Animation', year: 2018, poster: '/rXmc4jvDBU04Wp8r5JMWy3HbhB3.jpg', released: '2018-09-30', runtime: 80, genres: ['Family', 'Animation', 'Action', 'Comedy', 'Science Fiction', 'Adventure'], earths: ['18878'], status: 'outside',
    synopsis: {
      en: 'Jersey City teen Kamala Khan, Ms. Marvel, and her best friend Doreen Green, Squirrel Girl, are still learning to be heroes. When a series of incidents puts young Inhumans under suspicion, the two set out to find the cause and prove that Inhumans can be heroes, not threats.',
      'pt-BR': 'A adolescente Kamala Khan, a Ms. Marvel, e sua melhor amiga, Doreen Green, a Garota Esquilo, ainda estão aprendendo a ser heroínas em Jersey City. Quando uma série de incidentes coloca jovens inumanos sob suspeita, as duas decidem investigar e provar que os inumanos podem ser heróis, não ameaças.',
    },
    meets: [],
    cast: ['carol-danvers-raver', 'daisy-johnson-bennet-2', 'doreen-green-vayntrub', 'kamala-khan-khavari', 'america-chavez-ramirez', 'hala-the-accuser-wen'],
  },
];

export const OUTSIDE_CHARACTERS: OutsideCharacter[] = [
  // Fox's X-Men.
  { id: 'logan-jackman', name: 'Logan', aka: { en: 'Wolverine', 'pt-BR': 'Wolverine' }, actor: 'Hugh Jackman', tmdbPerson: 6968, portrait: '/4Xujtewxqt6aU0Y81tsS9gkjizk.jpg', line: 'fox-x-men', works: ['x-men-2000', 'x2', 'x-men-last-stand', 'x-men-origins-wolverine', 'the-wolverine', 'x-men-days-of-future-past', 'logan'], identity: 'wolverine', mcu: 'wolverine', same: 'variant' },
  { id: 'charles-xavier-stewart', name: 'Charles Xavier', aka: { en: 'Professor X', 'pt-BR': 'Professor X' }, actor: 'Patrick Stewart', tmdbPerson: 2387, portrait: '/3yExCGqCMfSOVVHdEYTJhXaTtFZ.jpg', line: 'fox-x-men', works: ['x-men-2000', 'x2', 'x-men-last-stand', 'x-men-days-of-future-past', 'logan'], identity: 'xavier', mcu: 'xavier', same: 'unconfirmed', crosses: true },
  { id: 'erik-lehnsherr-mckellen', name: 'Erik Lehnsherr', aka: { en: 'Magneto', 'pt-BR': 'Magneto' }, actor: 'Ian McKellen', tmdbPerson: 1327, portrait: '/5cnnnpnJG6TiYUSS7qgJheUZgnv.jpg', line: 'fox-x-men', works: ['x-men-2000', 'x2', 'x-men-last-stand', 'x-men-days-of-future-past'], identity: 'magneto', mcu: 'magneto', same: 'unconfirmed', crosses: true },
  { id: 'jean-grey-janssen', name: 'Jean Grey', aka: { en: 'Phoenix', 'pt-BR': 'Fênix' }, actor: 'Famke Janssen', tmdbPerson: 10696, portrait: '/uvZGwNsLqe9NyA57Qlt46IkO8Bd.jpg', line: 'fox-x-men', works: ['x-men-2000', 'x2', 'x-men-last-stand', 'the-wolverine'], identity: 'jean' },
  { id: 'scott-summers-marsden', name: 'Scott Summers', aka: { en: 'Cyclops', 'pt-BR': 'Ciclope' }, actor: 'James Marsden', tmdbPerson: 11006, portrait: '/lf7OnfKZnMgNh9b98764tqSocGK.jpg', line: 'fox-x-men', works: ['x-men-2000', 'x2', 'x-men-last-stand'], identity: 'cyclops', mcu: 'cyclops', same: 'unconfirmed', crosses: true },
  { id: 'ororo-munroe-berry', name: 'Ororo Munroe', aka: { en: 'Storm', 'pt-BR': 'Tempestade' }, actor: 'Halle Berry', tmdbPerson: 4587, portrait: '/84HRDZodRCuBSpYGSc3ow8WucI4.jpg', line: 'fox-x-men', works: ['x-men-2000', 'x2', 'x-men-last-stand', 'x-men-days-of-future-past'], identity: 'storm' },
  { id: 'marie-paquin', name: 'Marie', aka: { en: 'Rogue', 'pt-BR': 'Vampira' }, actor: 'Anna Paquin', tmdbPerson: 10690, portrait: '/5FjBCsn3kujldP8LizoCrc3hsHp.jpg', line: 'fox-x-men', works: ['x-men-2000', 'x2', 'x-men-last-stand', 'x-men-days-of-future-past'] },
  { id: 'raven-darkholme-romijn', name: 'Raven Darkhölme', aka: { en: 'Mystique', 'pt-BR': 'Mística' }, actor: 'Rebecca Romijn', tmdbPerson: 11008, portrait: '/doqFBHNbNhoLF9RX9SYPqwu1mvd.jpg', line: 'fox-x-men', works: ['x-men-2000', 'x2', 'x-men-last-stand'], identity: 'mystique', mcu: 'mystique', same: 'unconfirmed', crosses: true },
  { id: 'hank-mccoy-grammer', name: 'Hank McCoy', aka: { en: 'Beast', 'pt-BR': 'Fera' }, actor: 'Kelsey Grammer', tmdbPerson: 7090, portrait: '/qn38jJHEqRBsj50Gqo2uM38fgJx.jpg', line: 'fox-x-men', works: ['x-men-last-stand'], identity: 'beast', mcu: 'beast', same: 'unconfirmed', crosses: true },
  { id: 'victor-creed-schreiber', name: 'Victor Creed', aka: { en: 'Sabretooth', 'pt-BR': 'Dentes-de-Sabre' }, actor: 'Liev Schreiber', tmdbPerson: 23626, portrait: '/26G7QjSb5ZazgWb9XB2X6SwcILQ.jpg', line: 'fox-x-men', works: ['x-men-origins-wolverine'] },
  { id: 'william-stryker-huston', name: 'William Stryker', actor: 'Danny Huston', tmdbPerson: 6413, portrait: '/mNz9t7MNANopavbLgcsZMMQBJ0u.jpg', line: 'fox-x-men', works: ['x-men-origins-wolverine'] },
  { id: 'kayla-silverfox-collins', name: 'Kayla Silverfox', actor: 'Lynn Collins', tmdbPerson: 21044, portrait: '/ajPwDxFs3D0gbsaphHyB0ufWc3V.jpg', line: 'fox-x-men', works: ['x-men-origins-wolverine'] },
  { id: 'fred-dukes-durand', name: 'Fred Dukes', actor: 'Kevin Durand', tmdbPerson: 79072, portrait: '/hINvryvce5tpod6kTnUg9ZTH8wg.jpg', line: 'fox-x-men', works: ['x-men-origins-wolverine'] },
  { id: 'bradley-monaghan', name: 'Bradley', actor: 'Dominic Monaghan', tmdbPerson: 1330, portrait: '/h3VEhi6cMaEdmmvoH3keWTv4vEb.jpg', line: 'fox-x-men', works: ['x-men-origins-wolverine'] },
  { id: 'remy-lebeau-kitsch', name: 'Remy LeBeau', actor: 'Taylor Kitsch', tmdbPerson: 60900, portrait: '/pTFkwvE2URbbftiaofexfolhkH9.jpg', line: 'fox-x-men', works: ['x-men-origins-wolverine'], identity: 'gambit' },
  { id: 'charles-xavier-mcavoy', name: 'Charles Xavier', aka: { en: 'Professor X', 'pt-BR': 'Professor X' }, actor: 'James McAvoy', tmdbPerson: 5530, portrait: '/u4REKbm3zhFI2J5tVyqRovGRYUJ.jpg', line: 'fox-x-men', works: ['x-men-first-class', 'x-men-days-of-future-past', 'x-men-apocalypse', 'dark-phoenix'], identity: 'xavier' },
  { id: 'erik-lehnsherr-fassbender', name: 'Erik Lehnsherr', aka: { en: 'Magneto', 'pt-BR': 'Magneto' }, actor: 'Michael Fassbender', tmdbPerson: 17288, portrait: '/xvbnUiB2ZBR3QIt595OzNy657Vw.jpg', line: 'fox-x-men', works: ['x-men-first-class', 'x-men-days-of-future-past', 'x-men-apocalypse', 'dark-phoenix'], identity: 'magneto' },
  { id: 'raven-darkholme-lawrence', name: 'Raven Darkhölme', aka: { en: 'Mystique', 'pt-BR': 'Mística' }, actor: 'Jennifer Lawrence', tmdbPerson: 72129, portrait: '/6WTY6HjXMGxnHilJRVC3eLnu43F.jpg', line: 'fox-x-men', works: ['x-men-first-class', 'x-men-days-of-future-past', 'x-men-apocalypse', 'dark-phoenix'], identity: 'mystique' },
  { id: 'moira-mactaggert-byrne', name: 'Moira MacTaggert', actor: 'Rose Byrne', tmdbPerson: 9827, portrait: '/wR8YZlrewVW2FixRBrJcxaXU3R1.jpg', line: 'fox-x-men', works: ['x-men-first-class', 'x-men-apocalypse'] },
  { id: 'sebastian-shaw-bacon', name: 'Sebastian Shaw', actor: 'Kevin Bacon', tmdbPerson: 4724, portrait: '/rjX2Oz3tCZMfSwOoIAyEhdtXnTE.jpg', line: 'fox-x-men', works: ['x-men-first-class'] },
  { id: 'emma-frost-jones', name: 'Emma Frost', actor: 'January Jones', tmdbPerson: 31717, portrait: '/9HYdabnECNzUPG9QcO9qLnZZG8h.jpg', line: 'fox-x-men', works: ['x-men-first-class'], identity: 'emma' },
  { id: 'hank-mccoy-hoult', name: 'Hank McCoy', aka: { en: 'Beast', 'pt-BR': 'Fera' }, actor: 'Nicholas Hoult', tmdbPerson: 3292, portrait: '/pXm8GWTm9eIA8pUGOjvmYjlxamu.jpg', line: 'fox-x-men', works: ['x-men-first-class', 'x-men-days-of-future-past', 'x-men-apocalypse', 'dark-phoenix'], identity: 'beast' },
  { id: 'mariko-okamoto', name: 'Mariko', actor: 'Tao Okamoto', tmdbPerson: 1156024, portrait: '/ztnb6OVslOSaTILOvGVpUOCY88W.jpg', line: 'fox-x-men', works: ['the-wolverine'] },
  { id: 'yukio-fukushima', name: 'Yukio', actor: 'Rila Fukushima', tmdbPerson: 1179243, portrait: '/raklPPc6AZcDnNrjmJu60FHxI2F.jpg', line: 'fox-x-men', works: ['the-wolverine'] },
  { id: 'harada-lee', name: 'Harada', actor: 'Will Yun Lee', tmdbPerson: 10884, portrait: '/zR29E2BHrp6PF7bxD6bVq0nDZXm.jpg', line: 'fox-x-men', works: ['the-wolverine'] },
  { id: 'viper-khodchenkova', name: 'Viper', actor: 'Svetlana Khodchenkova', tmdbPerson: 94064, portrait: '/xldEh62hTjgxcmJPAyDeBnwKFCg.jpg', line: 'fox-x-men', works: ['the-wolverine'] },
  { id: 'yashida-yamanouchi', name: 'Yashida', actor: 'Hal Yamanouchi', tmdbPerson: 74540, portrait: '/xLKDaYedV8SmBQBC19HqCNSlRso.jpg', line: 'fox-x-men', works: ['the-wolverine'] },
  { id: 'shingen-sanada', name: 'Shingen', actor: 'Hiroyuki Sanada', tmdbPerson: 9195, portrait: '/SOwDxhGnRccP2lAtssQ7TxCzOe.jpg', line: 'fox-x-men', works: ['the-wolverine'] },
  { id: 'deadpool', name: 'Wade Wilson', aka: { en: 'Deadpool', 'pt-BR': 'Deadpool' }, actor: 'Ryan Reynolds', tmdbPerson: 10859, portrait: '/trzgptffGvAlAT6MEu01fz47cLW.jpg', line: 'fox-x-men', works: ['deadpool-2016', 'deadpool-2'], identity: 'deadpool', mcu: 'deadpool', same: 'same', crosses: true },
  { id: 'vanessa-baccarin', name: 'Vanessa', actor: 'Morena Baccarin', tmdbPerson: 54882, portrait: '/4gyHyg6FJ1oFczOm5pmMkdEEo2J.jpg', line: 'fox-x-men', works: ['deadpool-2016', 'deadpool-2'], crosses: true },
  { id: 'ajax-skrein', name: 'Ajax', actor: 'Ed Skrein', tmdbPerson: 1047649, portrait: '/btJvbQbWf3ciYM4SM5tMWSJEkXX.jpg', line: 'fox-x-men', works: ['deadpool-2016'] },
  { id: 'weasel-miller', name: 'Weasel', actor: 'T.J. Miller', tmdbPerson: 51990, portrait: '/rRrVvBxOkyYM5XdLXimShHR1Itn.jpg', line: 'fox-x-men', works: ['deadpool-2016', 'deadpool-2'] },
  { id: 'angel-dust-carano', name: 'Angel Dust', actor: 'Gina Carano', tmdbPerson: 78452, portrait: '/6K89PVbt3v2N7cqbPyZiO74yuOj.jpg', line: 'fox-x-men', works: ['deadpool-2016'] },
  { id: 'blind-al-uggams', name: 'Blind Al', actor: 'Leslie Uggams', tmdbPerson: 122750, portrait: '/8zQO5GNWQwJG4we5AYfjopblRFe.jpg', line: 'fox-x-men', works: ['deadpool-2016', 'deadpool-2'], crosses: true },
  { id: 'ellie-phimister-hildebrand', name: 'Ellie Phimister', aka: { en: 'Negasonic Teenage Warhead', 'pt-BR': 'Míssil Adolescente Megassônico' }, actor: 'Brianna Hildebrand', tmdbPerson: 1492326, portrait: '/8lGwV4rMQReWMlsXhLBYMRTYzTA.jpg', line: 'fox-x-men', works: ['deadpool-2016', 'deadpool-2'], crosses: true },
  { id: 'en-sabah-nur-isaac', name: 'En Sabah Nur', aka: { en: 'Apocalypse', 'pt-BR': 'Apocalipse' }, actor: 'Oscar Isaac', tmdbPerson: 25072, portrait: '/dW5U5yrIIPmMjRThR9KT2xH6nTz.jpg', line: 'fox-x-men', works: ['x-men-apocalypse'] },
  { id: 'peter-maximoff-peters', name: 'Peter Maximoff', aka: { en: 'Quicksilver', 'pt-BR': 'Mercúrio' }, actor: 'Evan Peters', tmdbPerson: 55089, portrait: '/m9okq20ca2Md38i2ekJeKs3vTwa.jpg', line: 'fox-x-men', works: ['x-men-days-of-future-past', 'x-men-apocalypse', 'dark-phoenix'] },
  { id: 'laura-keen', name: 'Laura', aka: { en: 'X-23', 'pt-BR': 'X-23' }, actor: 'Dafne Keen', tmdbPerson: 1464650, portrait: '/34BhddK5z2YHjfppOleezVrQ7Jt.jpg', line: 'fox-x-men', works: ['logan'], crosses: true },
  { id: 'gabriela-rodriguez', name: 'Gabriela', actor: 'Elizabeth Rodriguez', tmdbPerson: 65421, portrait: '/9f851DP7NHAOKvvlZdXxYigDYbl.jpg', line: 'fox-x-men', works: ['logan'] },
  { id: 'pierce-holbrook', name: 'Pierce', actor: 'Boyd Holbrook', tmdbPerson: 467645, portrait: '/xmkpedcct3ey1d1HGDNsUMQPHcB.jpg', line: 'fox-x-men', works: ['logan'] },
  { id: 'caliban-merchant', name: 'Caliban', actor: 'Stephen Merchant', tmdbPerson: 39189, portrait: '/6WM2rK6390Nwk398syJbGcPvRct.jpg', line: 'fox-x-men', works: ['logan'] },
  { id: 'dr-rice-grant', name: 'Dr. Rice', actor: 'Richard E. Grant', tmdbPerson: 20766, portrait: '/92oaBntIXhndCxUXaGywUyILIIE.jpg', line: 'fox-x-men', works: ['logan'] },
  { id: 'nathan-summers-brolin', name: 'Nathan Summers', aka: { en: 'Cable', 'pt-BR': 'Cable' }, actor: 'Josh Brolin', tmdbPerson: 16851, portrait: '/7QpneI3HoZCCDVPyWx3p3t7yeo7.jpg', line: 'fox-x-men', works: ['deadpool-2'] },
  { id: 'russell-collins-dennison', name: 'Russell Collins', aka: { en: 'Firefist', 'pt-BR': 'Firefist' }, actor: 'Julian Dennison', tmdbPerson: 1139349, portrait: '/zSFwaT2osi7D2G0vFetub4yCDwi.jpg', line: 'fox-x-men', works: ['deadpool-2'] },
  { id: 'neena-thurman-beetz', name: 'Neena Thurman', aka: { en: 'Domino', 'pt-BR': 'Dominó' }, actor: 'Zazie Beetz', tmdbPerson: 1545693, portrait: '/sgxzT54GnvgeMnOZgpQQx9csAdd.jpg', line: 'fox-x-men', works: ['deadpool-2'] },
  { id: 'jean-grey-turner', name: 'Jean Grey', aka: { en: 'Phoenix', 'pt-BR': 'Fênix' }, actor: 'Sophie Turner', tmdbPerson: 1001657, portrait: '/8ur4aHFakVCinWk0cvrGO8qAUhv.jpg', line: 'fox-x-men', works: ['x-men-apocalypse', 'dark-phoenix'], identity: 'jean' },
  { id: 'scott-summers-sheridan', name: 'Scott Summers', aka: { en: 'Cyclops', 'pt-BR': 'Ciclope' }, actor: 'Tye Sheridan', tmdbPerson: 1034681, portrait: '/d5ZS2fjqC98cIGkhEGX0fRYhku4.jpg', line: 'fox-x-men', works: ['x-men-apocalypse', 'dark-phoenix'], identity: 'cyclops' },
  { id: 'ororo-munroe-shipp', name: 'Ororo Munroe', aka: { en: 'Storm', 'pt-BR': 'Tempestade' }, actor: 'Alexandra Shipp', tmdbPerson: 1253199, portrait: '/98AfO5NSqWnlhIxjSg08gGYdxUG.jpg', line: 'fox-x-men', works: ['x-men-apocalypse', 'dark-phoenix'], identity: 'storm' },
  { id: 'dani-moonstar-hunt', name: 'Dani Moonstar', actor: 'Blu Hunt', tmdbPerson: 1827498, portrait: '/5ilXt7HoEbaJPYZbmRYDDRXvve.jpg', line: 'fox-x-men', works: ['new-mutants'] },
  { id: 'samuel-guthrie-heaton', name: 'Samuel Guthrie', actor: 'Charlie Heaton', tmdbPerson: 1448222, portrait: '/8Se6WZuvRmoB990bT29OPgVAyBo.jpg', line: 'fox-x-men', works: ['new-mutants'] },
  { id: 'rahne-sinclair-williams', name: 'Rahne Sinclair', actor: 'Maisie Williams', tmdbPerson: 1181313, portrait: '/zk1rlBVci2fmnFhMezaPpa4kwZF.jpg', line: 'fox-x-men', works: ['new-mutants'] },
  { id: 'roberto-da-costa-zaga', name: 'Roberto da Costa', actor: 'Henrique Zaga', tmdbPerson: 1563169, portrait: '/ievztVvYh3chqStu5ZdZI6anxfh.jpg', line: 'fox-x-men', works: ['new-mutants'] },
  { id: 'illyana-rasputin-taylor-joy', name: 'Illyana Rasputin', actor: 'Anya Taylor-Joy', tmdbPerson: 1397778, portrait: '/qYNofOjlRke2MlJVihmJmEdQI4v.jpg', line: 'fox-x-men', works: ['new-mutants'] },
  { id: 'dr-reyes-braga', name: 'Dr. Reyes', actor: 'Alice Braga', tmdbPerson: 8602, portrait: '/d9JdgvUiqyWuGQLmozNfGZOpIBz.jpg', line: 'fox-x-men', works: ['new-mutants'] },
  { id: 'reverend-craig-anderson', name: 'Reverend Craig', actor: 'Happy Anderson', tmdbPerson: 1370986, portrait: '/xdkUre1Yr9F0B40tFhhwbCJoE7c.jpg', line: 'fox-x-men', works: ['new-mutants'] },
  // Fox's X-Men on TV.
  { id: 'david-haller-stevens', name: 'David Haller', aka: { en: 'Legion', 'pt-BR': 'Legião' }, actor: 'Dan Stevens', tmdbPerson: 221018, portrait: '/fFsgginZKH527o38ZfdDxuzx7Ew.jpg', line: 'fox-x-men-tv', works: ['legion'] },
  { id: 'sydney-syd-barrett-keller', name: 'Sydney ‘Syd’ Barrett', actor: 'Rachel Keller', tmdbPerson: 1365769, portrait: '/7WPsuYzygjtLbbG97GQksQNi1eG.jpg', line: 'fox-x-men-tv', works: ['legion'] },
  { id: 'lenny-busker-plaza', name: 'Lenny Busker', actor: 'Aubrey Plaza', tmdbPerson: 119592, portrait: '/ejtGfjOAvUHBdVc3xTIV1HtJBi9.jpg', line: 'fox-x-men-tv', works: ['legion'] },
  { id: 'ptonomy-wallace-harris', name: 'Ptonomy Wallace', actor: 'Jeremie Harris', tmdbPerson: 1349102, portrait: '/ch08czz0JbGFm346bDpoladXwsG.jpg', line: 'fox-x-men-tv', works: ['legion'] },
  { id: 'kerry-loudermilk-midthunder', name: 'Kerry Loudermilk', actor: 'Amber Midthunder', tmdbPerson: 1654001, portrait: '/f8VWGyaIS38NkDIzQ2hapXKt0N5.jpg', line: 'fox-x-men-tv', works: ['legion'] },
  { id: 'cary-loudermilk-irwin', name: 'Cary Loudermilk', actor: 'Bill Irwin', tmdbPerson: 58549, portrait: '/bAV5qsljgiHQkn3QluB5clVYC13.jpg', line: 'fox-x-men-tv', works: ['legion'] },
  { id: 'reed-strucker-moyer', name: 'Reed Strucker', actor: 'Stephen Moyer', tmdbPerson: 32203, portrait: '/rQDODAKYgDGSXAShNHMmGGOJI35.jpg', line: 'fox-x-men-tv', works: ['the-gifted'] },
  { id: 'caitlin-strucker-acker', name: 'Caitlin Strucker', actor: 'Amy Acker', tmdbPerson: 81133, portrait: '/9lpLwfscOoG4jyYIH761SRnm09U.jpg', line: 'fox-x-men-tv', works: ['the-gifted'] },
  { id: 'lauren-strucker-lind', name: 'Lauren Strucker', actor: 'Natalie Alyn Lind', tmdbPerson: 211484, portrait: '/kV3ubfjGlSBJKerh9ICmx9NgUXI.jpg', line: 'fox-x-men-tv', works: ['the-gifted'] },
  { id: 'andy-strucker-white', name: 'Andy Strucker', actor: 'Percy Hynes White', tmdbPerson: 1477961, portrait: '/de84y3MlgDBnEtZZ3f7RDkYQPYs.jpg', line: 'fox-x-men-tv', works: ['the-gifted'] },
  { id: 'marcos-diaz-teale', name: 'Marcos Diaz', aka: { en: 'Eclipse', 'pt-BR': 'Eclipse' }, actor: 'Sean Teale', tmdbPerson: 1221076, portrait: '/cPUrMPo9VTD4EgFbS9kASoVAiI7.jpg', line: 'fox-x-men-tv', works: ['the-gifted'] },
  { id: 'john-proudstar-redford', name: 'John Proudstar', aka: { en: 'Thunderbird', 'pt-BR': 'Pássaro Trovejante' }, actor: 'Blair Redford', tmdbPerson: 212647, portrait: '/wARCfH2qUHfkkaCumrf4kzCGbjF.jpg', line: 'fox-x-men-tv', works: ['the-gifted'] },
  // Fox's Fantastic Four.
  { id: 'reed-richards-gruffudd', name: 'Reed Richards', aka: { en: 'Mister Fantastic', 'pt-BR': 'Senhor Fantástico' }, actor: 'Ioan Gruffudd', tmdbPerson: 65524, portrait: '/h2pg2XwJPcOWotHgiohXjEZUBLa.jpg', line: 'fox-fantastic-four', works: ['fantastic-four-2005', 'fantastic-four-rise-of-the-silver-surfer'], identity: 'reed' },
  { id: 'sue-storm-alba', name: 'Sue Storm', aka: { en: 'Invisible Woman', 'pt-BR': 'Mulher Invisível' }, actor: 'Jessica Alba', tmdbPerson: 56731, portrait: '/hPoy6FRfiCIxguX3w2CoBbDoaEV.jpg', line: 'fox-fantastic-four', works: ['fantastic-four-2005', 'fantastic-four-rise-of-the-silver-surfer'], identity: 'sue' },
  { id: 'johnny-storm-evans', name: 'Johnny Storm', aka: { en: 'Human Torch', 'pt-BR': 'Tocha Humana' }, actor: 'Chris Evans', tmdbPerson: 16828, portrait: '/3bOGNsHlrswhyW79uvIHH1V43JI.jpg', line: 'fox-fantastic-four', works: ['fantastic-four-2005', 'fantastic-four-rise-of-the-silver-surfer'], identity: 'johnny', crosses: true },
  { id: 'ben-grimm-chiklis', name: 'Ben Grimm', aka: { en: 'The Thing', 'pt-BR': 'Coisa' }, actor: 'Michael Chiklis', tmdbPerson: 19654, portrait: '/pAkKjbzxP6Z6Y5zAGpwmWQo1iji.jpg', line: 'fox-fantastic-four', works: ['fantastic-four-2005', 'fantastic-four-rise-of-the-silver-surfer'], identity: 'ben' },
  { id: 'victor-von-doom-mcmahon', name: 'Victor Von Doom', aka: { en: 'Doctor Doom', 'pt-BR': 'Doutor Destino' }, actor: 'Julian McMahon', tmdbPerson: 20402, portrait: '/PirhJFimrT5iK0qru4SzlwLW4G.jpg', line: 'fox-fantastic-four', works: ['fantastic-four-2005', 'fantastic-four-rise-of-the-silver-surfer'], identity: 'doom' },
  { id: 'leonard-linklater', name: 'Leonard', actor: 'Hamish Linklater', tmdbPerson: 184581, portrait: '/ksTXQnWuKvmcVcbmHrvGaDof0P2.jpg', line: 'fox-fantastic-four', works: ['fantastic-four-2005'] },
  { id: 'alicia-masters-washington', name: 'Alicia Masters', actor: 'Kerry Washington', tmdbPerson: 11703, portrait: '/zgyjYlxmHG6Ntbg16JcTp8Vu8M3.jpg', line: 'fox-fantastic-four', works: ['fantastic-four-2005', 'fantastic-four-rise-of-the-silver-surfer'] },
  { id: 'norrin-radd-fishburne', name: 'Norrin Radd', aka: { en: 'Silver Surfer', 'pt-BR': 'Surfista Prateado' }, actor: 'Laurence Fishburne', actorNote: { en: 'Voiced by Laurence Fishburne; Doug Jones plays the Surfer on set', 'pt-BR': 'Voz de Laurence Fishburne; Doug Jones faz o Surfista no set' }, tmdbPerson: 2975, portrait: '/2GbXERENPpl5MmlqOLlPVaVtifD.jpg', line: 'fox-fantastic-four', works: ['fantastic-four-rise-of-the-silver-surfer'] },
  { id: 'reed-richards-teller', name: 'Reed Richards', aka: { en: 'Mister Fantastic', 'pt-BR': 'Senhor Fantástico' }, actor: 'Miles Teller', tmdbPerson: 996701, portrait: '/kDf3sW3USjEBDQ3Ua7lbwOfwty6.jpg', line: 'fox-fantastic-four', works: ['fantastic-four-2015'], identity: 'reed' },
  { id: 'johnny-storm-jordan', name: 'Johnny Storm', aka: { en: 'Human Torch', 'pt-BR': 'Tocha Humana' }, actor: 'Michael B. Jordan', tmdbPerson: 135651, portrait: '/515xNvaMC6xOEOlo0sFqW69ZqUH.jpg', line: 'fox-fantastic-four', works: ['fantastic-four-2015'], identity: 'johnny' },
  { id: 'sue-storm-mara', name: 'Sue Storm', aka: { en: 'Invisible Woman', 'pt-BR': 'Mulher Invisível' }, actor: 'Kate Mara', tmdbPerson: 51072, portrait: '/t8a9iWAZrkdKjRG8jmtT27bJf0W.jpg', line: 'fox-fantastic-four', works: ['fantastic-four-2015'], identity: 'sue' },
  { id: 'ben-grimm-bell', name: 'Ben Grimm', aka: { en: 'The Thing', 'pt-BR': 'Coisa' }, actor: 'Jamie Bell', tmdbPerson: 478, portrait: '/xAfNYOJYOy5ee9PHbBF8Y6xzZ9I.jpg', line: 'fox-fantastic-four', works: ['fantastic-four-2015'], identity: 'ben' },
  { id: 'victor-von-doom-kebbell', name: 'Victor von Doom', aka: { en: 'Doctor Doom', 'pt-BR': 'Doutor Destino' }, actor: 'Toby Kebbell', tmdbPerson: 20286, portrait: '/mlYytYJvoEHmhDH2enLtES1098Q.jpg', line: 'fox-fantastic-four', works: ['fantastic-four-2015'], identity: 'doom' },
  { id: 'dr-franklin-storm-cathey', name: 'Dr. Franklin Storm', actor: 'Reg E. Cathey', tmdbPerson: 38951, portrait: '/cgyJJQUdbK4S7ihkL9hgIIwutk3.jpg', line: 'fox-fantastic-four', works: ['fantastic-four-2015'] },
  { id: 'dr-allen-nelson', name: 'Dr. Allen', actor: 'Tim Blake Nelson', tmdbPerson: 1462, portrait: '/rWuTGiAMaaHIJ30eRkQS23LbRSW.jpg', line: 'fox-fantastic-four', works: ['fantastic-four-2015'] },
  // Fox's Daredevil and Elektra.
  { id: 'matt-murdock-affleck', name: 'Matt Murdock', aka: { en: 'Daredevil', 'pt-BR': 'Demolidor' }, actor: 'Ben Affleck', tmdbPerson: 880, portrait: '/aTcqu8cI4wMohU17xTdqmXKTGrw.jpg', line: 'fox-daredevil-elektra', works: ['daredevil-2003'], identity: 'matt' },
  { id: 'elektra-natchios-garner', name: 'Elektra Natchios', aka: { en: 'Elektra', 'pt-BR': 'Elektra' }, actor: 'Jennifer Garner', tmdbPerson: 9278, portrait: '/eiX083VOa0RCGSgwENZgVi5MgDi.jpg', line: 'fox-daredevil-elektra', works: ['daredevil-2003', 'elektra-2005'], identity: 'elektra-natchios-yung', crosses: true },
  { id: 'bullseye-farrell', name: 'Bullseye', actor: 'Colin Farrell', tmdbPerson: 72466, portrait: '/5FdalJbrbZ5UCsED5rFrXpvbqJa.jpg', line: 'fox-daredevil-elektra', works: ['daredevil-2003'] },
  { id: 'wilson-fisk-duncan', name: 'Wilson Fisk', aka: { en: 'Kingpin', 'pt-BR': 'Rei do Crime' }, actor: 'Michael Clarke Duncan', tmdbPerson: 61981, portrait: '/3RX8OBqt3gbvFwKYZqiom4O3Ta6.jpg', line: 'fox-daredevil-elektra', works: ['daredevil-2003'] },
  { id: 'ben-urich-pantoliano', name: 'Ben Urich', actor: 'Joe Pantoliano', tmdbPerson: 532, portrait: '/3OHUI3nX4SYGGItDk3xqeIvWtIf.jpg', line: 'fox-daredevil-elektra', works: ['daredevil-2003'] },
  { id: 'foggy-nelson-favreau', name: 'Foggy Nelson', actor: 'Jon Favreau', tmdbPerson: 15277, portrait: '/8MtRRnEHaBSw8Ztdl8saXiw1egP.jpg', line: 'fox-daredevil-elektra', works: ['daredevil-2003'], identity: 'foggy-nelson-henson' },
  { id: 'karen-page-pompeo', name: 'Karen Page', actor: 'Ellen Pompeo', tmdbPerson: 9280, portrait: '/yPd4G2RcjXQPNWkKUPbWh5v1flC.jpg', line: 'fox-daredevil-elektra', works: ['daredevil-2003'], identity: 'karen-page-woll' },
  { id: 'abby-zien', name: 'Abby', actor: 'Kirsten Zien', tmdbPerson: 60715, portrait: '/eQZtLsjTxfQx8ikPCLXeWDzPUFd.jpg', line: 'fox-daredevil-elektra', works: ['elektra-2005'] },
  { id: 'mark-visnjic', name: 'Mark', actor: 'Goran Višnjić', tmdbPerson: 5725, portrait: '/2jFpq46QPjCbRmmGYdW9WSVC47W.jpg', line: 'fox-daredevil-elektra', works: ['elektra-2005'] },
  { id: 'kirigi-lee', name: 'Kirigi', actor: 'Will Yun Lee', tmdbPerson: 10884, portrait: '/zR29E2BHrp6PF7bxD6bVq0nDZXm.jpg', line: 'fox-daredevil-elektra', works: ['elektra-2005'] },
  { id: 'stick-stamp', name: 'Stick', actor: 'Terence Stamp', tmdbPerson: 28641, portrait: '/ept9urkuhPbGndVXkERw39R9oid.jpg', line: 'fox-daredevil-elektra', works: ['elektra-2005'] },
  { id: 'roshi-tagawa', name: 'Roshi', actor: 'Cary-Hiroyuki Tagawa', tmdbPerson: 11398, portrait: '/5F8MQ4J4qIqUwGIfcWN4osrTUtP.jpg', line: 'fox-daredevil-elektra', works: ['elektra-2005'] },
  { id: 'tattoo-ackerman', name: 'Tattoo', actor: 'Chris Ackerman', tmdbPerson: 60717, portrait: '/2OgS0BB5Gf8Kuk3eo0eJOxaIIUZ.jpg', line: 'fox-daredevil-elektra', works: ['elektra-2005'] },
  // Sony's Spider-Man.
  { id: 'peter-raimi', name: 'Peter Parker', aka: { en: 'Spider-Man', 'pt-BR': 'Homem-Aranha' }, actor: 'Tobey Maguire', tmdbPerson: 2219, portrait: '/s6PwSvq6gC7PGEjIku69tPbvR8M.jpg', line: 'sony-spider-man', works: ['spider-man-2002', 'spider-man-2', 'spider-man-3'], identity: 'peter', mcu: 'peter-raimi', same: 'same', crosses: true },
  { id: 'norman-osborn-dafoe', name: 'Norman Osborn', aka: { en: 'Green Goblin', 'pt-BR': 'Duende Verde' }, actor: 'Willem Dafoe', tmdbPerson: 5293, portrait: '/ui8e4sgZAwMPi3hzEO53jyBJF9B.jpg', line: 'sony-spider-man', works: ['spider-man-2002', 'spider-man-2'], crosses: true },
  { id: 'mary-jane-watson-dunst', name: 'Mary Jane Watson', actor: 'Kirsten Dunst', tmdbPerson: 205, portrait: '/yhLKGjuiMMdbGnFrR8AREkCZcVF.jpg', line: 'sony-spider-man', works: ['spider-man-2002', 'spider-man-2', 'spider-man-3'] },
  { id: 'harry-osborn-franco', name: 'Harry Osborn', aka: { en: 'New Goblin', 'pt-BR': 'Novo Duende' }, actor: 'James Franco', tmdbPerson: 17051, portrait: '/bjmAntHGiibLZixH8nTNVBzaFQn.jpg', line: 'sony-spider-man', works: ['spider-man-2002', 'spider-man-2', 'spider-man-3'] },
  { id: 'ben-parker-robertson', name: 'Ben Parker', actor: 'Cliff Robertson', tmdbPerson: 19153, portrait: '/8pH2RWCPtXKzT9P33MbzgnzPlF0.jpg', line: 'sony-spider-man', works: ['spider-man-2002', 'spider-man-2'] },
  { id: 'may-parker-harris', name: 'May Parker', actor: 'Rosemary Harris', tmdbPerson: 18998, portrait: '/3Mu02enwaF8dFuT195f7esILXns.jpg', line: 'sony-spider-man', works: ['spider-man-2002', 'spider-man-2', 'spider-man-3'] },
  { id: 'j-jonah-jameson-simmons', name: 'J. Jonah Jameson', actor: 'J.K. Simmons', tmdbPerson: 18999, portrait: '/ScmKoJ9eiSUOthAt1PDNLi8Fkw.jpg', line: 'sony-spider-man', works: ['spider-man-2002', 'spider-man-2', 'spider-man-3'] },
  { id: 'otto-octavius-molina', name: 'Otto Octavius', aka: { en: 'Doctor Octopus', 'pt-BR': 'Doutor Octopus' }, actor: 'Alfred Molina', tmdbPerson: 658, portrait: '/nJo91Czesn6z0d0pkfbDoVZY3sg.jpg', line: 'sony-spider-man', works: ['spider-man-2'], crosses: true },
  { id: 'rosalie-octavius-murphy', name: 'Rosalie Octavius', actor: 'Donna Murphy', tmdbPerson: 2517, portrait: '/nbhjInhXh1puhwnfRU7Ov1XFmD0.jpg', line: 'sony-spider-man', works: ['spider-man-2'] },
  { id: 'flint-marko-church', name: 'Flint Marko', aka: { en: 'Sandman', 'pt-BR': 'Homem-Areia' }, actor: 'Thomas Haden Church', tmdbPerson: 19159, portrait: '/74NK9HCYvNafMggSp1PAK5Nwkpe.jpg', line: 'sony-spider-man', works: ['spider-man-3'], crosses: true },
  { id: 'eddie-brock-grace', name: 'Eddie Brock', aka: { en: 'Venom', 'pt-BR': 'Venom' }, actor: 'Topher Grace', tmdbPerson: 17052, portrait: '/89sF57Br5lq8nrepS7HLzJ41QD1.jpg', line: 'sony-spider-man', works: ['spider-man-3'] },
  { id: 'gwen-stacy-howard', name: 'Gwen Stacy', actor: 'Bryce Dallas Howard', tmdbPerson: 18997, portrait: '/6yhDkPXythZavS6Wk57XQ2sg5AW.jpg', line: 'sony-spider-man', works: ['spider-man-3'] },
  { id: 'peter-webb', name: 'Peter Parker', aka: { en: 'Spider-Man', 'pt-BR': 'Homem-Aranha' }, actor: 'Andrew Garfield', tmdbPerson: 37625, portrait: '/beO5YvbTjrr5yy8hW26KVDMSr35.jpg', line: 'sony-spider-man', works: ['amazing-spider-man', 'amazing-spider-man-2'], identity: 'peter', mcu: 'peter-webb', same: 'same', crosses: true },
  { id: 'gwen-stacy-stone', name: 'Gwen Stacy', actor: 'Emma Stone', tmdbPerson: 54693, portrait: '/mstXxlDqhoK0s0molsNpskJ1wLH.jpg', line: 'sony-spider-man', works: ['amazing-spider-man', 'amazing-spider-man-2'] },
  { id: 'curt-connors-ifans', name: 'Curt Connors', aka: { en: 'The Lizard', 'pt-BR': 'Lagarto' }, actor: 'Rhys Ifans', tmdbPerson: 7026, portrait: '/5X8XcIqCDxsQYyHdx7mBwPVkSTs.jpg', line: 'sony-spider-man', works: ['amazing-spider-man'], crosses: true },
  { id: 'george-stacy-leary', name: 'George Stacy', actor: 'Denis Leary', tmdbPerson: 5724, portrait: '/ph4hP11V1GpiOegnSklflqdo62G.jpg', line: 'sony-spider-man', works: ['amazing-spider-man'] },
  { id: 'ben-parker-sheen', name: 'Ben Parker', actor: 'Martin Sheen', tmdbPerson: 8349, portrait: '/m2Y3Q0uyuW6htrn2W9UWCWMkpZu.jpg', line: 'sony-spider-man', works: ['amazing-spider-man'] },
  { id: 'may-parker-field', name: 'May Parker', actor: 'Sally Field', tmdbPerson: 35, portrait: '/iMeq1j9Xwvaf6PbTJ0FQz69fpuA.jpg', line: 'sony-spider-man', works: ['amazing-spider-man', 'amazing-spider-man-2'] },
  { id: 'rajit-ratha-khan', name: 'Rajit Ratha', actor: 'Irrfan Khan', tmdbPerson: 76793, portrait: '/qkA9PpWJRw3rNjVkWfNZdwLvRZx.jpg', line: 'sony-spider-man', works: ['amazing-spider-man'] },
  { id: 'max-dillon-foxx', name: 'Max Dillon', aka: { en: 'Electro', 'pt-BR': 'Electro' }, actor: 'Jamie Foxx', tmdbPerson: 134, portrait: '/zD8Nsy4Xrghp7WunwpCj5JKBPeU.jpg', line: 'sony-spider-man', works: ['amazing-spider-man-2'], crosses: true },
  { id: 'harry-osborn-dehaan', name: 'Harry Osborn', aka: { en: 'Green Goblin', 'pt-BR': 'Duende Verde' }, actor: 'Dane DeHaan', tmdbPerson: 122889, portrait: '/vZ7ix8UeRYgepFPFc4FIVKDLKDX.jpg', line: 'sony-spider-man', works: ['amazing-spider-man-2'] },
  { id: 'donald-menken-feore', name: 'Donald Menken', actor: 'Colm Feore', tmdbPerson: 10132, portrait: '/oOxcf1qB1IvVZrBEE1PdrfMiyBK.jpg', line: 'sony-spider-man', works: ['amazing-spider-man-2'] },
  { id: 'felicia-hardy-jones', name: 'Felicia Hardy', actor: 'Felicity Jones', tmdbPerson: 72855, portrait: '/35KdWSfTldNEdsn4MUGFIRoxJEu.jpg', line: 'sony-spider-man', works: ['amazing-spider-man-2'] },
  { id: 'aleksei-sytsevich-giamatti', name: 'Aleksei Sytsevich', actor: 'Paul Giamatti', tmdbPerson: 13242, portrait: '/wbrVVJRr5TwhDZuvijBgOorzcAb.jpg', line: 'sony-spider-man', works: ['amazing-spider-man-2'] },
  // Sony's Spider-Man Universe.
  { id: 'eddie-brock-hardy', name: 'Eddie Brock', aka: { en: 'Venom', 'pt-BR': 'Venom' }, actor: 'Tom Hardy', tmdbPerson: 2524, portrait: '/d81K0RH8UX7tZj49tZaQhZ9ewH.jpg', line: 'sony-spider-man-universe', works: ['venom-2018', 'venom-let-there-be-carnage', 'venom-the-last-dance'], crosses: true },
  { id: 'anne-weying-williams', name: 'Anne Weying', actor: 'Michelle Williams', tmdbPerson: 1812, portrait: '/jn3BVMVbIptz2gc6Fhxo1qwJVvW.jpg', line: 'sony-spider-man-universe', works: ['venom-2018', 'venom-let-there-be-carnage'] },
  { id: 'carlton-drake-ahmed', name: 'Carlton Drake', aka: { en: 'Riot', 'pt-BR': 'Riot' }, actor: 'Riz Ahmed', tmdbPerson: 53240, portrait: '/1uP9RaX7BGVx7XGTEmwObBJJzsC.jpg', line: 'sony-spider-man-universe', works: ['venom-2018'] },
  { id: 'dr-dan-lewis-scott', name: 'Dr. Dan Lewis', actor: 'Reid Scott', tmdbPerson: 81316, portrait: '/kBAeDUDA7XJRXFLGNALlpE5d3lA.jpg', line: 'sony-spider-man-universe', works: ['venom-2018', 'venom-let-there-be-carnage', 'venom-the-last-dance'] },
  { id: 'dr-dora-skirth-slate', name: 'Dr. Dora Skirth', actor: 'Jenny Slate', tmdbPerson: 213001, portrait: '/mMxsNO6r966ut0sordYzj2iDOb6.jpg', line: 'sony-spider-man-universe', works: ['venom-2018'] },
  { id: 'cletus-kasady-harrelson', name: 'Cletus Kasady', aka: { en: 'Carnage', 'pt-BR': 'Carnificina' }, actor: 'Woody Harrelson', tmdbPerson: 57755, portrait: '/igxYDQBbTEdAqaJxaW6ffqswmUU.jpg', line: 'sony-spider-man-universe', works: ['venom-2018', 'venom-let-there-be-carnage'] },
  { id: 'mrs-chen-lu', name: 'Mrs. Chen', actor: 'Peggy Lu', tmdbPerson: 2141479, portrait: '/ng5eaDcOf9kSwIYGNmwF9wEfIHp.jpg', line: 'sony-spider-man-universe', works: ['venom-2018', 'venom-let-there-be-carnage', 'venom-the-last-dance'] },
  { id: 'frances-barrison-harris', name: 'Frances Barrison', aka: { en: 'Shriek', 'pt-BR': 'Shriek' }, actor: 'Naomie Harris', tmdbPerson: 2038, portrait: '/41TVAcYqKKF7PGf3x7QfaLvkLSW.jpg', line: 'sony-spider-man-universe', works: ['venom-let-there-be-carnage'] },
  { id: 'patrick-mulligan-graham', name: 'Patrick Mulligan', actor: 'Stephen Graham', tmdbPerson: 1115, portrait: '/yguEO9zFvuccq87kOJpFLsmUgvs.jpg', line: 'sony-spider-man-universe', works: ['venom-let-there-be-carnage', 'venom-the-last-dance'] },
  { id: 'michael-morbius-leto', name: 'Michael Morbius', actor: 'Jared Leto', tmdbPerson: 7499, portrait: '/ca3x0OfIKbJppZh8S1Alx3GfUZO.jpg', line: 'sony-spider-man-universe', works: ['morbius'] },
  { id: 'lucien-smith', name: 'Lucien', aka: { en: 'Milo', 'pt-BR': 'Milo' }, actor: 'Matt Smith', tmdbPerson: 136532, portrait: '/wxMdHj4UA6LgIU5MiA7CKySZeVU.jpg', line: 'sony-spider-man-universe', works: ['morbius'] },
  { id: 'martine-bancroft-arjona', name: 'Martine Bancroft', actor: 'Adria Arjona', tmdbPerson: 1371297, portrait: '/xbYQ0I5rDY3g3Ra0NpJQVMacEG7.jpg', line: 'sony-spider-man-universe', works: ['morbius'] },
  { id: 'dr-emil-nicholas-harris', name: 'Dr. Emil Nicholas', actor: 'Jared Harris', tmdbPerson: 15440, portrait: '/r9nIq0jPz1oBm4WwtlZhqlsX8p0.jpg', line: 'sony-spider-man-universe', works: ['morbius'] },
  { id: 'agent-simon-stroud-gibson', name: 'Agent Simon Stroud', actor: 'Tyrese Gibson', tmdbPerson: 8169, portrait: '/jxoy4fbXNKFQtBdK73cLXEz3ufS.jpg', line: 'sony-spider-man-universe', works: ['morbius'] },
  { id: 'agent-rodriguez-madrigal', name: 'Agent Rodriguez', actor: 'Al Madrigal', tmdbPerson: 90534, portrait: '/p4vN80EGGlzLb5J7G8Ss3n9K2pc.jpg', line: 'sony-spider-man-universe', works: ['morbius'] },
  { id: 'adrian-toomes-keaton', name: 'Adrian Toomes', aka: { en: 'Vulture', 'pt-BR': 'Abutre' }, actor: 'Michael Keaton', tmdbPerson: 2232, portrait: '/tYSja1KByFnZ4Hkp3stPqkKHnNL.jpg', line: 'sony-spider-man-universe', works: ['morbius'], crosses: true },
  { id: 'cassandra-webb-johnson', name: 'Cassandra Webb', actor: 'Dakota Johnson', tmdbPerson: 118545, portrait: '/bSfVBJ8S3F1MPpCmIWb8UJcUZGP.jpg', line: 'sony-spider-man-universe', works: ['madame-web'] },
  { id: 'julia-cornwall-sweeney', name: 'Julia Cornwall', actor: 'Sydney Sweeney', tmdbPerson: 115440, portrait: '/OR7qGVoyVc5CdVn0N4pnA98Cxq.jpg', line: 'sony-spider-man-universe', works: ['madame-web'] },
  { id: 'anya-corazon-merced', name: 'Anya Corazón', actor: 'Isabela Merced', tmdbPerson: 1428070, portrait: '/7O5GWIH8IHwU4kGZIhC3JkGDiZr.jpg', line: 'sony-spider-man-universe', works: ['madame-web'] },
  { id: 'mattie-franklin-o-connor', name: 'Mattie Franklin', actor: 'Celeste O\'Connor', tmdbPerson: 1972881, portrait: '/jI3pNOhj9Gr7ym9cUcv8vsI0lCF.jpg', line: 'sony-spider-man-universe', works: ['madame-web'] },
  { id: 'ezekiel-sims-rahim', name: 'Ezekiel Sims', actor: 'Tahar Rahim', tmdbPerson: 81051, portrait: '/yG9Oahm683jcka0t5HqW1c82HIZ.jpg', line: 'sony-spider-man-universe', works: ['madame-web'] },
  { id: 'o-neil-epps', name: 'O\'Neil', actor: 'Mike Epps', tmdbPerson: 51944, portrait: '/kDI4E3ALm2rVkF38GwhWwXmDq0a.jpg', line: 'sony-spider-man-universe', works: ['madame-web'] },
  { id: 'mary-parker-roberts', name: 'Mary Parker', actor: 'Emma Roberts', tmdbPerson: 34847, portrait: '/uywAcH9PkPgEF1tOBlNPqeqhVZL.jpg', line: 'sony-spider-man-universe', works: ['madame-web'] },
  { id: 'sergei-kravinoff-taylor-johnson', name: 'Sergei Kravinoff', aka: { en: 'Kraven the Hunter', 'pt-BR': 'Kraven, o Caçador' }, actor: 'Aaron Taylor-Johnson', tmdbPerson: 27428, portrait: '/pFtHhih2XEaFaD3qOFyQW6q83br.jpg', line: 'sony-spider-man-universe', works: ['kraven-the-hunter'] },
  { id: 'calypso-ezili-debose', name: 'Calypso Ezili', actor: 'Ariana DeBose', tmdbPerson: 1437491, portrait: '/sPJo4F7NxllcPD1oSi6uh9OpAyj.jpg', line: 'sony-spider-man-universe', works: ['kraven-the-hunter'] },
  { id: 'dmitri-kravinoff-hechinger', name: 'Dmitri Kravinoff', actor: 'Fred Hechinger', tmdbPerson: 2099497, portrait: '/nxQfwTWev2VzQJDdKHixPvwXiZS.jpg', line: 'sony-spider-man-universe', works: ['kraven-the-hunter'] },
  { id: 'aleksei-sytsevich-nivola', name: 'Aleksei Sytsevich', aka: { en: 'Rhino', 'pt-BR': 'Rino' }, actor: 'Alessandro Nivola', tmdbPerson: 4941, portrait: '/53wfpjSwPTMwhfuOSdgGgojMI8m.jpg', line: 'sony-spider-man-universe', works: ['kraven-the-hunter'] },
  { id: 'the-foreigner-abbott', name: 'The Foreigner', actor: 'Christopher Abbott', tmdbPerson: 984629, portrait: '/bE7zzh60RXydH3p632ZZSmsTlcn.jpg', line: 'sony-spider-man-universe', works: ['kraven-the-hunter'] },
  { id: 'nikolai-kravinoff-crowe', name: 'Nikolai Kravinoff', actor: 'Russell Crowe', tmdbPerson: 934, portrait: '/3IBZF0qCZMZ7zJYlgrH0sQzNZV.jpg', line: 'sony-spider-man-universe', works: ['kraven-the-hunter'] },
  { id: 'semyon-chorney-kolokolnikov', name: 'Semyon Chorney', actor: 'Yuri Kolokolnikov', tmdbPerson: 238130, portrait: '/77g4exFoU4FvCWoWVgn6aXR01rA.jpg', line: 'sony-spider-man-universe', works: ['kraven-the-hunter'] },
  { id: 'strickland-ejiofor', name: 'Strickland', actor: 'Chiwetel Ejiofor', tmdbPerson: 5294, portrait: '/kq5DDnqqofoRI0t6ddtRlsJnNPT.jpg', line: 'sony-spider-man-universe', works: ['venom-the-last-dance'] },
  { id: 'dr-teddy-paine-temple', name: 'Dr. Teddy Paine', actor: 'Juno Temple', tmdbPerson: 36594, portrait: '/n20TNExAma6q9iVcWtPRxLl7pEc.jpg', line: 'sony-spider-man-universe', works: ['venom-the-last-dance'] },
  { id: 'martin-ifans', name: 'Martin', actor: 'Rhys Ifans', tmdbPerson: 7026, portrait: '/5X8XcIqCDxsQYyHdx7mBwPVkSTs.jpg', line: 'sony-spider-man-universe', works: ['venom-the-last-dance'] },
  { id: 'sadie-backo', name: 'Sadie', actor: 'Clark Backo', tmdbPerson: 1861573, portrait: '/d24KKFxfoql6PBsBPsejFgzhSlH.jpg', line: 'sony-spider-man-universe', works: ['venom-the-last-dance'] },
  { id: 'ben-reilly-cage', name: 'Ben Reilly', aka: { en: 'The Spider', 'pt-BR': 'O Aranha' }, actor: 'Nicolas Cage', tmdbPerson: 2963, portrait: '/y1RtezurZYveYkVNRht7CwEgSYY.jpg', line: 'sony-spider-man-universe', works: ['spider-noir'] },
  { id: 'robbie-robertson-morris', name: 'Robbie Robertson', actor: 'Lamorne Morris', tmdbPerson: 1181327, portrait: '/9qPDnMsF7JbYSSn1K9yryFBmmXl.jpg', line: 'sony-spider-man-universe', works: ['spider-noir'] },
  { id: 'cat-hardy-li', name: 'Cat Hardy', actor: 'Li Jun Li', tmdbPerson: 1321015, portrait: '/9glGNxymt1vHxyMPesTreJTpD7n.jpg', line: 'sony-spider-man-universe', works: ['spider-noir'] },
  { id: 'janet-ruiz-rodriguez', name: 'Janet Ruiz', actor: 'Karen Rodriguez', tmdbPerson: 3966106, portrait: '/3CxunqumXE9ZYofJ0rhF7nSSMqX.jpg', line: 'sony-spider-man-universe', works: ['spider-noir'] },
  { id: 'lonnie-lincoln-popoola', name: 'Lonnie Lincoln', aka: { en: 'Tombstone', 'pt-BR': 'Lápide' }, actor: 'Abraham Popoola', tmdbPerson: 1432064, portrait: '/r5mojn6TjWgHefdMCJNiohvY82f.jpg', line: 'sony-spider-man-universe', works: ['spider-noir'] },
  { id: 'flint-marko-huston', name: 'Flint Marko', actor: 'Jack Huston', tmdbPerson: 54738, portrait: '/qWGoZaUbeuaOLbDvyP5txYr9Hct.jpg', line: 'sony-spider-man-universe', works: ['spider-noir'] },
  // Spider-Verse.
  { id: 'miles-morales-moore', name: 'Miles Morales', aka: { en: 'Spider-Man', 'pt-BR': 'Homem-Aranha' }, actor: 'Shameik Moore', tmdbPerson: 587506, portrait: '/ovUKfVOwJ7CadEHaG3NDsfA5xRq.jpg', line: 'sony-animation', works: ['into-the-spider-verse', 'across-the-spider-verse'] },
  { id: 'peter-b-parker-johnson', name: 'Peter B. Parker', aka: { en: 'Spider-Man', 'pt-BR': 'Homem-Aranha' }, actor: 'Jake Johnson', tmdbPerson: 543505, portrait: '/3UNfW2qZgRkW81neNVfQvaRC92K.jpg', line: 'sony-animation', works: ['into-the-spider-verse', 'across-the-spider-verse'] },
  { id: 'gwen-stacy-steinfeld', name: 'Gwen Stacy', aka: { en: 'Spider-Woman', 'pt-BR': 'Mulher-Aranha' }, actor: 'Hailee Steinfeld', tmdbPerson: 130640, portrait: '/qDInsG0cxWNxS1X4t59TBZ5S6x5.jpg', line: 'sony-animation', works: ['into-the-spider-verse', 'across-the-spider-verse'] },
  { id: 'aaron-davis-ali', name: 'Aaron Davis', aka: { en: 'Prowler', 'pt-BR': 'Gatuno' }, actor: 'Mahershala Ali', tmdbPerson: 932967, portrait: '/j0c8X3ieYolm9UgOMDV4Ty5kf5M.jpg', line: 'sony-animation', works: ['into-the-spider-verse', 'across-the-spider-verse'] },
  { id: 'jefferson-davis-henry', name: 'Jefferson Davis', actor: 'Brian Tyree Henry', tmdbPerson: 226366, portrait: '/2MsJh0bpyzwvOUnXOltHp3j85Pb.jpg', line: 'sony-animation', works: ['into-the-spider-verse', 'across-the-spider-verse'] },
  { id: 'may-parker-tomlin', name: 'May Parker', actor: 'Lily Tomlin', tmdbPerson: 10437, portrait: '/eoFMSqRykiaXMGCiz7Kxehfqy1W.jpg', line: 'sony-animation', works: ['into-the-spider-verse'] },
  { id: 'miguel-o-hara-isaac', name: 'Miguel O\'Hara', aka: { en: 'Spider-Man 2099', 'pt-BR': 'Homem-Aranha 2099' }, actor: 'Oscar Isaac', tmdbPerson: 25072, portrait: '/dW5U5yrIIPmMjRThR9KT2xH6nTz.jpg', line: 'sony-animation', works: ['across-the-spider-verse'] },
  { id: 'jonathan-ohnn-schwartzman', name: 'Jonathan Ohnn', aka: { en: 'The Spot', 'pt-BR': 'Mancha' }, actor: 'Jason Schwartzman', tmdbPerson: 17881, portrait: '/gCjMdmW1DiPAClHVl4zHEIffIsE.jpg', line: 'sony-animation', works: ['across-the-spider-verse'] },
  { id: 'rio-morales-velez', name: 'Rio Morales', actor: 'Luna Lauren Vélez', tmdbPerson: 141610, portrait: '/sMCBQuPULvbTg7NN5qKGtbqIori.jpg', line: 'sony-animation', works: ['into-the-spider-verse', 'across-the-spider-verse'] },
  { id: 'wilson-fisk-schreiber', name: 'Wilson Fisk', aka: { en: 'Kingpin', 'pt-BR': 'Rei do Crime' }, actor: 'Liev Schreiber', tmdbPerson: 23626, portrait: '/26G7QjSb5ZazgWb9XB2X6SwcILQ.jpg', line: 'sony-animation', works: ['into-the-spider-verse'], identity: 'fisk' },
  // New Line's Blade.
  { id: 'eric-brooks-snipes', name: 'Eric Brooks', aka: { en: 'Blade', 'pt-BR': 'Blade' }, actor: 'Wesley Snipes', tmdbPerson: 10814, portrait: '/oOjRfYKQOBS6XsRyXaZktmSQBph.jpg', line: 'new-line-blade', works: ['blade-1998', 'blade-ii', 'blade-trinity'], crosses: true },
  { id: 'karen-wright', name: 'Karen', actor: 'N\'Bushe Wright', tmdbPerson: 10824, portrait: '/jSXuSko6tZQ69LfJEMmNLiXEOS8.jpg', line: 'new-line-blade', works: ['blade-1998'] },
  { id: 'deacon-frost-dorff', name: 'Deacon Frost', actor: 'Stephen Dorff', tmdbPerson: 10822, portrait: '/bhlM1xNzBvc8jTw42YloUKlGTCL.jpg', line: 'new-line-blade', works: ['blade-1998'] },
  { id: 'abraham-whistler-kristofferson', name: 'Abraham Whistler', actor: 'Kris Kristofferson', tmdbPerson: 10823, portrait: '/efD2Uu8QYBN7ZWSFa79mm3Pkk4L.jpg', line: 'new-line-blade', works: ['blade-1998', 'blade-ii', 'blade-trinity'] },
  { id: 'quinn-logue', name: 'Quinn', actor: 'Donal Logue', tmdbPerson: 10825, portrait: '/5Rj850yVkIqsgCihtZLbkNSHbFb.jpg', line: 'new-line-blade', works: ['blade-1998'] },
  { id: 'dragonetti-kier', name: 'Dragonetti', actor: 'Udo Kier', tmdbPerson: 1646, portrait: '/lIOGDMvrVHMgPXdhicLI41tY1zf.jpg', line: 'new-line-blade', works: ['blade-1998'] },
  { id: 'mercury-jover', name: 'Mercury', actor: 'Arly Jover', tmdbPerson: 66147, portrait: '/zmznPrQ9GSZwcOIUT0c3GyETwrP.jpg', line: 'new-line-blade', works: ['blade-1998'] },
  { id: 'scud-reedus', name: 'Scud', actor: 'Norman Reedus', tmdbPerson: 4886, portrait: '/ozHPdO5jAt7ozzdZUgyRAMNPSDW.jpg', line: 'new-line-blade', works: ['blade-ii'] },
  { id: 'reinhardt-perlman', name: 'Reinhardt', actor: 'Ron Perlman', tmdbPerson: 2372, portrait: '/nfky6J9ueey1gMdWMNU9k9YdfGP.jpg', line: 'new-line-blade', works: ['blade-ii'] },
  { id: 'nyssa-varela', name: 'Nyssa', actor: 'Leonor Varela', tmdbPerson: 10839, portrait: '/ooZQvMganzssNGoTKaIgFXM38U7.jpg', line: 'new-line-blade', works: ['blade-ii'] },
  { id: 'damaskinos-kretschmann', name: 'Damaskinos', actor: 'Thomas Kretschmann', tmdbPerson: 3491, portrait: '/7M0P39a3CVA22dJyv5YQEkTThU7.jpg', line: 'new-line-blade', works: ['blade-ii'] },
  { id: 'nomak-goss', name: 'Nomak', actor: 'Luke Goss', tmdbPerson: 10843, portrait: '/umjHJpsrNxxDqUxGyvLAaR1oub0.jpg', line: 'new-line-blade', works: ['blade-ii'] },
  { id: 'abigail-whistler-biel', name: 'Abigail Whistler', actor: 'Jessica Biel', tmdbPerson: 10860, portrait: '/pinWUmBolfwxEjOT48SZy4QPEyp.jpg', line: 'new-line-blade', works: ['blade-trinity'] },
  { id: 'hannibal-king-reynolds', name: 'Hannibal King', actor: 'Ryan Reynolds', tmdbPerson: 10859, portrait: '/trzgptffGvAlAT6MEu01fz47cLW.jpg', line: 'new-line-blade', works: ['blade-trinity'] },
  { id: 'drake-purcell', name: 'Drake', actor: 'Dominic Purcell', tmdbPerson: 10862, portrait: '/5GtHSYdnH7o2x5UIm09XqqLoJKO.jpg', line: 'new-line-blade', works: ['blade-trinity'] },
  { id: 'danica-talos-posey', name: 'Danica Talos', actor: 'Parker Posey', tmdbPerson: 7489, portrait: '/eWZbjpBmdW4nb2Fo3ekqABGqpzm.jpg', line: 'new-line-blade', works: ['blade-trinity'] },
  { id: 'sommerfield-lyonne', name: 'Sommerfield', actor: 'Natasha Lyonne', tmdbPerson: 10871, portrait: '/2QJoTBEIeYyjGSDot9qxv2ayPH3.jpg', line: 'new-line-blade', works: ['blade-trinity'] },
  { id: 'eric-brooks-fingaz', name: 'Eric Brooks', aka: { en: 'Blade', 'pt-BR': 'Blade' }, actor: 'Sticky Fingaz', tmdbPerson: 86462, portrait: '/21IRexFdibIGWyKpb4T2nyi8Q78.jpg', line: 'new-line-blade', works: ['blade-the-series'] },
  { id: 'krista-starr-wagner', name: 'Krista Starr', actor: 'Jill Wagner', tmdbPerson: 82943, portrait: '/gFtPDkS14CoDqNGnHsxNmaXZcGj.jpg', line: 'new-line-blade', works: ['blade-the-series'] },
  { id: 'shen-lee', name: 'Shen', actor: 'Nelson Lee', tmdbPerson: 109019, portrait: '/3zKvaCGrZnxQLnlUxnCITeMp86K.jpg', line: 'new-line-blade', works: ['blade-the-series'] },
  { id: 'chase-gower', name: 'Chase', actor: 'Jessica Gower', tmdbPerson: 109020, portrait: '/dBWjeTDF1jnimYNrqXPLVYUnc10.jpg', line: 'new-line-blade', works: ['blade-the-series'] },
  { id: 'marcus-van-sciver-jackson', name: 'Marcus Van Sciver', actor: 'Neil Jackson', tmdbPerson: 20289, portrait: '/gzRKy6Q4lU2euuBh1bXXQMFDyRk.jpg', line: 'new-line-blade', works: ['blade-the-series'] },
  { id: 'vanessa-brooks-bennett', name: 'Vanessa Brooks', actor: 'Sonja Bennett', tmdbPerson: 58800, portrait: '/iiMEEWt10g9w9pWOEFG8M0GxDSn.jpg', line: 'new-line-blade', works: ['blade-the-series'] },
  // Marvel Television.
  { id: 'blackagar-boltagon-mount', name: 'Blackagar Boltagon', aka: { en: 'Black Bolt', 'pt-BR': 'Raio Negro' }, actor: 'Anson Mount', tmdbPerson: 56675, portrait: '/A4YBdwnzJKRcZXfodjT4UalHOK9.jpg', line: 'marvel-tv', works: ['inhumans'] },
  { id: 'medusalith-amaquelin-swan', name: 'Medusalith Amaquelin', aka: { en: 'Medusa', 'pt-BR': 'Medusa' }, actor: 'Serinda Swan', tmdbPerson: 86268, portrait: '/mA4qtNZnn0A2oT1s4IIHseO8oiu.jpg', line: 'marvel-tv', works: ['inhumans'] },
  { id: 'maximus-boltagon-rheon', name: 'Maximus Boltagon', actor: 'Iwan Rheon', tmdbPerson: 221978, portrait: '/xF8bGBL6nUYH9QrXAbah1VQIHU4.jpg', line: 'marvel-tv', works: ['inhumans'] },
  { id: 'crystalia-amaquelin-cornish', name: 'Crystalia Amaquelin', aka: { en: 'Crystal', 'pt-BR': 'Cristal' }, actor: 'Isabelle Cornish', tmdbPerson: 1769524, portrait: '/4TLBrFQ7NDPuKBE7uk11Ji9l9dx.jpg', line: 'marvel-tv', works: ['inhumans'] },
  { id: 'karnak-mander-azur-leung', name: 'Karnak Mander-Azur', aka: { en: 'Karnak', 'pt-BR': 'Karnak' }, actor: 'Ken Leung', tmdbPerson: 2131, portrait: '/hpatUP6u74gkpDRmn9voNY9V43O.jpg', line: 'marvel-tv', works: ['inhumans'] },
  { id: 'gorgon-petragon-ikwuakor', name: 'Gorgon Petragon', aka: { en: 'Gorgon', 'pt-BR': 'Gorgon' }, actor: 'Eme Ikwuakor', tmdbPerson: 92748, portrait: '/uKuIc0GznLWnavgDO8KUMYwkgyS.jpg', line: 'marvel-tv', works: ['inhumans'] },
  { id: 'alex-wilder-feliz', name: 'Alex Wilder', actor: 'Rhenzy Feliz', tmdbPerson: 1761634, portrait: '/b2Ba7MLybozIRdvZquimRGOHE0V.jpg', line: 'marvel-tv', works: ['runaways'] },
  { id: 'nico-minoru-okano', name: 'Nico Minoru', actor: 'Lyrica Okano', tmdbPerson: 1684139, portrait: '/kzA7nhFugU9RqTzN5BmgFH3w71m.jpg', line: 'marvel-tv', works: ['runaways'] },
  { id: 'karolina-dean-gardner', name: 'Karolina Dean', actor: 'Virginia Gardner', tmdbPerson: 1279279, portrait: '/53BsLl54uesFOa2DBraibwtRdEL.jpg', line: 'marvel-tv', works: ['runaways'] },
  { id: 'gert-yorkes-barer', name: 'Gert Yorkes', actor: 'Ariela Barer', tmdbPerson: 82764, portrait: '/1ylIA82xeDufEbBnb63lXAlSvD5.jpg', line: 'marvel-tv', works: ['runaways'] },
  { id: 'chase-stein-sulkin', name: 'Chase Stein', actor: 'Gregg Sulkin', tmdbPerson: 212686, portrait: '/cF0w2ZQTE3ZTEFFeYZRbRJVmLCm.jpg', line: 'marvel-tv', works: ['runaways'] },
  { id: 'molly-hernandez-acosta', name: 'Molly Hernandez', actor: 'Allegra Acosta', tmdbPerson: 1761635, portrait: '/7K8jgfSKFRiflHxySb1OaycRfve.jpg', line: 'marvel-tv', works: ['runaways'] },
  { id: 'tyrone-johnson-joseph', name: 'Tyrone Johnson', aka: { en: 'Cloak', 'pt-BR': 'Manto' }, actor: 'Aubrey Joseph', tmdbPerson: 1472862, portrait: '/cUdkKvjf9JzgRKvA4snH2sdTbhP.jpg', line: 'marvel-tv', works: ['cloak-and-dagger'] },
  { id: 'tandy-bowen-holt', name: 'Tandy Bowen', aka: { en: 'Dagger', 'pt-BR': 'Adaga' }, actor: 'Olivia Holt', tmdbPerson: 542870, portrait: '/gOYenPpic8MJnfzszGyUWgsYHSC.jpg', line: 'marvel-tv', works: ['cloak-and-dagger'] },
  { id: 'adina-johnson-reuben', name: 'Adina Johnson', actor: 'Gloria Reuben', tmdbPerson: 21369, portrait: '/7Ttd3nj1M9P8YE9LzCvGZcvPUQR.jpg', line: 'marvel-tv', works: ['cloak-and-dagger'] },
  { id: 'melissa-bowen-roth', name: 'Melissa Bowen', actor: 'Andrea Roth', tmdbPerson: 44151, portrait: '/xkxB0LETefC9t91sgNhw5xfJTvA.jpg', line: 'marvel-tv', works: ['cloak-and-dagger'] },
  { id: 'detective-connors-evermore', name: 'Detective Connors', actor: 'J.D. Evermore', tmdbPerson: 129868, portrait: '/bTLrDTIj9DNnYP8afZXPTo31CJA.jpg', line: 'marvel-tv', works: ['cloak-and-dagger'] },
  { id: 'brigid-o-reilly-lahana', name: 'Brigid O\'Reilly', aka: { en: 'Mayhem', 'pt-BR': 'Mayhem' }, actor: 'Emma Lahana', tmdbPerson: 85955, portrait: '/5kG7w7xdLJCI1u0lCHags3446Q1.jpg', line: 'marvel-tv', works: ['cloak-and-dagger'] },
  { id: 'daimon-helstrom-austen', name: 'Daimon Helstrom', actor: 'Tom Austen', tmdbPerson: 1171128, portrait: '/6TC9gW3ZJzrNyFgsYDeWj8V6RYo.jpg', line: 'marvel-tv', works: ['helstrom'] },
  { id: 'ana-helstrom-lemmon', name: 'Ana Helstrom', actor: 'Sydney Lemmon', tmdbPerson: 1303156, portrait: '/heGyUuth1HInFdywZ6y8gqjf0q6.jpg', line: 'marvel-tv', works: ['helstrom'] },
  { id: 'victoria-helstrom-marvel', name: 'Victoria Helstrom', actor: 'Elizabeth Marvel', tmdbPerson: 126713, portrait: '/zJaDO2YI0XHeUDB5onVSgAVrvg2.jpg', line: 'marvel-tv', works: ['helstrom'] },
  { id: 'henry-wisdom', name: 'Henry', aka: { en: 'Caretaker', 'pt-BR': 'Caretaker' }, actor: 'Robert Wisdom', tmdbPerson: 21505, portrait: '/5fd8CwnL2YpWyq2G9WooejgnKiX.jpg', line: 'marvel-tv', works: ['helstrom'] },
  { id: 'louise-hastings-carryl', name: 'Louise Hastings', actor: 'June Carryl', tmdbPerson: 19979, portrait: '/7p0lxKz4KGfUPc8r5q5j7N8vy5N.jpg', line: 'marvel-tv', works: ['helstrom'] },
  { id: 'gabriella-rosetti-guerra', name: 'Gabriella Rosetti', actor: 'Ariana Guerra', tmdbPerson: 1702392, portrait: '/1bZcu30gkzKkLHRKgz5b2dg59et.jpg', line: 'marvel-tv', works: ['helstrom'] },
  // Early Marvel TV.
  { id: 'peter-parker-hammond', name: 'Peter Parker', aka: { en: 'Spider-Man', 'pt-BR': 'Homem-Aranha' }, actor: 'Nicholas Hammond', tmdbPerson: 29095, portrait: '/H1OuDU9pbRxgdrfXtXPZvQX8KU.jpg', line: 'early-tv', works: ['amazing-spider-man-1977'], identity: 'peter' },
  { id: 'j-jonah-jameson-simon', name: 'J. Jonah Jameson', actor: 'Robert F. Simon', tmdbPerson: 106506, portrait: '/3pIfE1s5WxdAWlcAnpPR0X4HpiH.jpg', line: 'early-tv', works: ['amazing-spider-man-1977'] },
  { id: 'rita-conway-fields', name: 'Rita Conway', actor: 'Chip Fields', tmdbPerson: 127737, portrait: '/b7ukuXWamfYVg90izZPJzkClL55.jpg', line: 'early-tv', works: ['amazing-spider-man-1977'] },
  { id: 'julie-masters-bry', name: 'Julie Masters', actor: 'Ellen Bry', tmdbPerson: 1216952, portrait: '/hXay7n5gTLFep5JcfpnIYyGmwMk.jpg', line: 'early-tv', works: ['amazing-spider-man-1977'] },
  { id: 'barbera-pataki', name: 'Captain Barbera', actor: 'Michael Pataki', tmdbPerson: 15993, portrait: '/sBhGgVS3o8oWiD85lmh4W3n15OK.jpg', line: 'early-tv', works: ['amazing-spider-man-1977'] },
  { id: 'david-banner-bixby', name: 'David Banner', actor: 'Bill Bixby', tmdbPerson: 19138, portrait: '/eKcpqTutiVxQeAPbwupjSV5DXE.jpg', line: 'early-tv', works: ['incredible-hulk-1977', 'hulk-returns-1988', 'hulk-trial-1989', 'hulk-death-1990'], identity: 'bruce' },
  { id: 'hulk-ferrigno', name: 'The Hulk', actor: 'Lou Ferrigno', tmdbPerson: 19137, portrait: '/obTtRrm8EbDzuiKpLjAd9s1i9v5.jpg', line: 'early-tv', works: ['incredible-hulk-1977', 'hulk-returns-1988', 'hulk-trial-1989', 'hulk-death-1990'], identity: 'bruce' },
  { id: 'jack-mcgee-colvin', name: 'Jack McGee', actor: 'Jack Colvin', tmdbPerson: 19139, portrait: '/muGB3L9Nn7CAVeKnZwm79BVr1P3.jpg', line: 'early-tv', works: ['incredible-hulk-1977', 'hulk-returns-1988'] },
  { id: 'takuya-yamashiro-todo', name: 'Takuya Yamashiro', aka: { en: 'Spider-Man', 'pt-BR': 'Homem-Aranha' }, actor: 'Shinji Tôdô', tmdbPerson: 1621846, portrait: '/4IA6EicobzmOzJIMSBnjoFxs4Ww.jpg', line: 'early-tv', works: ['spider-man-toei'] },
  { id: 'monster-ando', name: 'Professor Monster', actor: 'Mitsuo Andō', tmdbPerson: 1322280, portrait: '/ezGGNzTfSScyiCiEsBkrJGsxwNX.jpg', line: 'early-tv', works: ['spider-man-toei'] },
  { id: 'amazoness-kagawa', name: 'Amazoness', actor: 'Yukie Kagawa', tmdbPerson: 142408, portrait: '/3hnbWL7TwpGWxb6RFFm08ohCAft.jpg', line: 'early-tv', works: ['spider-man-toei'] },
  { id: 'juzo-mamiya-nakaya', name: 'Jūzō Mamiya', actor: 'Noboru Nakaya', tmdbPerson: 140106, portrait: '/wZluvwUD2iCUukV5Ph6CUDHpALu.jpg', line: 'early-tv', works: ['spider-man-toei'] },
  { id: 'stephen-strange-hooten', name: 'Stephen Strange', aka: { en: 'Doctor Strange', 'pt-BR': 'Doutor Estranho' }, actor: 'Peter Hooten', tmdbPerson: 91624, portrait: '/lpl3ymXsh58rUmqRycJWgveSJOd.jpg', line: 'early-tv', works: ['dr-strange-1978'], identity: 'strange' },
  { id: 'thomas-lindmer-mills', name: 'Thomas Lindmer', actor: 'John Mills', tmdbPerson: 11859, portrait: '/jMqhI1NeTwgdKsrj9vMshk1r5hP.jpg', line: 'early-tv', works: ['dr-strange-1978'] },
  { id: 'morgan-le-fay-walter', name: 'Morgan le Fay', actor: 'Jessica Walter', tmdbPerson: 41232, portrait: '/dR7b2FmJGgjfSpwfz3AZzm6X13O.jpg', line: 'early-tv', works: ['dr-strange-1978'] },
  { id: 'clea-lake-martin', name: 'Clea Lake', actor: 'Anne-Marie Martin', tmdbPerson: 9986, portrait: '/gEbQH0lKltnDdStdrXAP5ZjTy4l.jpg', line: 'early-tv', works: ['dr-strange-1978'] },
  { id: 'wong-kusatsu', name: 'Wong', actor: 'Clyde Kusatsu', tmdbPerson: 2249, portrait: '/5dTSe1F9cnReZGHYzbCbVy7vbcf.jpg', line: 'early-tv', works: ['dr-strange-1978'], identity: 'wong' },
  { id: 'frank-taylor-sterling', name: 'Dr. Frank Taylor', actor: 'Philip Sterling', tmdbPerson: 22437, portrait: '/r9i8O4VJfQRdkjPfzsVRRdMbBVH.jpg', line: 'early-tv', works: ['dr-strange-1978'] },
  { id: 'steve-rogers-brown', name: 'Steve Rogers', aka: { en: 'Captain America', 'pt-BR': 'Capitão América' }, actor: 'Reb Brown', tmdbPerson: 61144, portrait: '/qffYtpWE8PmbTpLlEuhh2YUG7Gl.jpg', line: 'early-tv', works: ['captain-america-1979', 'captain-america-2-1979'], identity: 'steve' },
  { id: 'simon-mills-birman', name: 'Dr. Simon Mills', actor: 'Len Birman', tmdbPerson: 136104, portrait: '/7GuXOQXUVafIkW1goUMDfwGBov4.jpg', line: 'early-tv', works: ['captain-america-1979', 'captain-america-2-1979'] },
  { id: 'wendy-day-menzies', name: 'Dr. Wendy Day', actor: 'Heather Menzies', tmdbPerson: 92691, portrait: '/dqvVyBGvfelVSSHR6azFAUn4Xfu.jpg', line: 'early-tv', works: ['captain-america-1979'] },
  { id: 'harley-legault', name: 'Harley', actor: 'Lance LeGault', tmdbPerson: 119776, portrait: '/dQOCLWXsB1VKFtg4TZqC9QCxpLJ.jpg', line: 'early-tv', works: ['captain-america-1979'] },
  { id: 'lou-brackett-forrest', name: 'Lou Brackett', actor: 'Steve Forrest', tmdbPerson: 44998, portrait: '/gIAQMiYS5n9ULS7D363kJvStqlR.jpg', line: 'early-tv', works: ['captain-america-1979'] },
  { id: 'wendy-day-sellecca', name: 'Dr. Wendy Day', actor: 'Connie Sellecca', tmdbPerson: 115343, portrait: '/q05JJcAJjC51Jh6Jd50AqYUWrrE.jpg', line: 'early-tv', works: ['captain-america-2-1979'] },
  { id: 'miguel-lee', name: 'Miguel', actor: 'Christopher Lee', tmdbPerson: 113, portrait: '/dA26fBr3t7mKqjn3OYW6kbD1LXM.jpg', line: 'early-tv', works: ['captain-america-2-1979'] },
  { id: 'ian-ilson-cary', name: 'Professor Ian Ilson', actor: 'Christopher Cary', tmdbPerson: 19427, portrait: '/8OtPURlaSjcpcTZW6I00BawCmGP.jpg', line: 'early-tv', works: ['captain-america-2-1979'] },
  { id: 'helen-moore-justice', name: 'Helen Moore', actor: 'Katherine Justice', tmdbPerson: 40445, portrait: '/17y0DmMxswYmv30wol0vYI884Ow.jpg', line: 'early-tv', works: ['captain-america-2-1979'] },
  { id: 'thor-kramer', name: 'Thor', actor: 'Eric Allan Kramer', tmdbPerson: 41125, portrait: '/nqa9idbLT0AdhrIIu0o8bbxvoBk.jpg', line: 'early-tv', works: ['hulk-returns-1988'], identity: 'thor' },
  { id: 'donald-blake-levitt', name: 'Donald Blake', actor: 'Steve Levitt', tmdbPerson: 78384, portrait: '/iIKahZI4i1aOjQpyJJC4O6XBeE0.jpg', line: 'early-tv', works: ['hulk-returns-1988'] },
  { id: 'maggie-shaw-purcell', name: 'Maggie Shaw', actor: 'Lee Purcell', tmdbPerson: 41246, portrait: '/m3Hg7Ww0Sfd8UzqExtbuXpKqB8y.jpg', line: 'early-tv', works: ['hulk-returns-1988'] },
  { id: 'matt-murdock-smith', name: 'Matt Murdock', aka: { en: 'Daredevil', 'pt-BR': 'Demolidor' }, actor: 'Rex Smith', tmdbPerson: 87028, portrait: '/xxwTepFwKpYkJeky40PuxMBcHDl.jpg', line: 'early-tv', works: ['hulk-trial-1989'], identity: 'matt' },
  { id: 'wilson-fisk-rhys-davies', name: 'Wilson Fisk', actor: 'John Rhys-Davies', tmdbPerson: 655, portrait: '/qpXl1YnqQsUKYEDm3BB2zK5wbhe.jpg', line: 'early-tv', works: ['hulk-trial-1989'], identity: 'fisk' },
  { id: 'ellie-mendez-dubois', name: 'Ellie Mendez', actor: 'Marta DuBois', tmdbPerson: 175628, portrait: '/kUmj0ooPSyrEEVg7MMAYFkgrO6a.jpg', line: 'early-tv', works: ['hulk-trial-1989'] },
  { id: 'christa-klein-everhard', name: 'Christa Klein', actor: 'Nancy Everhard', tmdbPerson: 64778, portrait: '/nnusgoUuzDD4vXfl2wmg6I7ebeF.jpg', line: 'early-tv', works: ['hulk-trial-1989'] },
  { id: 'jasmin-gracen', name: 'Jasmin', actor: 'Elizabeth Gracen', tmdbPerson: 154716, portrait: '/9UjiQnswCcHrRjzHzFOzOE0QDYA.jpg', line: 'early-tv', works: ['hulk-death-1990'] },
  { id: 'ronald-pratt-sterling', name: 'Dr. Ronald Pratt', actor: 'Philip Sterling', tmdbPerson: 22437, portrait: '/r9i8O4VJfQRdkjPfzsVRRdMbBVH.jpg', line: 'early-tv', works: ['hulk-death-1990'] },
  { id: 'amy-pratt-tarbuck', name: 'Amy Pratt', actor: 'Barbara Tarbuck', tmdbPerson: 31391, portrait: '/nSy8TAenwwnHNXU6ECxNFeJAHnE.jpg', line: 'early-tv', works: ['hulk-death-1990'] },
  { id: 'kasha-katsulas', name: 'Kasha', actor: 'Andreas Katsulas', tmdbPerson: 43773, portrait: '/nUWW0rW02JEVxIvu8y0Y4W0oK41.jpg', line: 'early-tv', works: ['hulk-death-1990'] },
  { id: 'emma-frost-hughes', name: 'Emma Frost', actor: 'Finola Hughes', tmdbPerson: 66881, portrait: '/6VQEOrue9NrsC2VnkhzO6R8udWR.jpg', line: 'early-tv', works: ['generation-x-1996'], identity: 'emma' },
  { id: 'sean-cassidy-ratchford', name: 'Sean Cassidy', aka: { en: 'Banshee', 'pt-BR': 'Banshee' }, actor: 'Jeremy Ratchford', tmdbPerson: 44205, portrait: '/lpqoU3SIc2QB3JwfA2D8U85hHg5.jpg', line: 'early-tv', works: ['generation-x-1996'] },
  { id: 'jubilation-lee-mccomb', name: 'Jubilation Lee', aka: { en: 'Jubilee', 'pt-BR': 'Jubileu' }, actor: 'Heather McComb', tmdbPerson: 22248, portrait: '/AhZ4n5qfZ4j0H6A1GQkMAeSOpcU.jpg', line: 'early-tv', works: ['generation-x-1996'] },
  { id: 'angelo-espinosa-rodriguez', name: 'Angelo Espinosa', aka: { en: 'Skin', 'pt-BR': 'Skin' }, actor: 'Agustin Rodriguez', tmdbPerson: 41740, portrait: '/pWZWlsvers3LZbcr6bafOpoMr0b.jpg', line: 'early-tv', works: ['generation-x-1996'] },
  { id: 'mondo-robinson', name: 'Mondo', actor: 'Bumper Robinson', tmdbPerson: 35111, portrait: '/9KU72zZXIfsGAPgHmhlJmTYvor9.jpg', line: 'early-tv', works: ['generation-x-1996'] },
  { id: 'monet-st-croix-amarilis', name: 'Monet St. Croix', aka: { en: 'M', 'pt-BR': 'M' }, actor: 'Amarilis', tmdbPerson: 95827, line: 'early-tv', works: ['generation-x-1996'] },
  { id: 'russel-tresh-frewer', name: 'Russel Tresh', actor: 'Matt Frewer', tmdbPerson: 40009, portrait: '/ouicMpmW9O01nB1c7BzoOBHipKw.jpg', line: 'early-tv', works: ['generation-x-1996'] },
  { id: 'nick-fury-hasselhoff', name: 'Nick Fury', actor: 'David Hasselhoff', tmdbPerson: 28238, portrait: '/gRcqYNBUQWFxRoAVRNY7xHzOONP.jpg', line: 'early-tv', works: ['nick-fury-1998'], identity: 'fury' },
  { id: 'valentina-allegra-de-fontaine-rinna', name: 'Valentina Allegra de Fontaine', actor: 'Lisa Rinna', tmdbPerson: 97783, portrait: '/e1reRbSRgIEUDp56LwyEgID2sfc.jpg', line: 'early-tv', works: ['nick-fury-1998'] },
  { id: 'andrea-von-strucker-hess', name: 'Andrea von Strucker', aka: { en: 'Viper', 'pt-BR': 'Víbora' }, actor: 'Sandra Hess', tmdbPerson: 59642, portrait: '/qqXxOm6UzrjxQ4yQ9jhApHw8ZXD.jpg', line: 'early-tv', works: ['nick-fury-1998'] },
  { id: 'alexander-pierce-roberts', name: 'Alexander Pierce', actor: 'Neil Roberts', tmdbPerson: 97784, portrait: '/veUDk8f5qcYmGmCNRfKm4MwFC19.jpg', line: 'early-tv', works: ['nick-fury-1998'] },
  { id: 'timothy-dugan-chalk', name: 'Timothy Dugan', actor: 'Garry Chalk', tmdbPerson: 26089, portrait: '/jESGnBSP0OjFxJejN1OPsjXA9sJ.jpg', line: 'early-tv', works: ['nick-fury-1998'] },
  { id: 'kate-neville-waterhouse', name: 'Kate Neville', actor: 'Tracy Waterhouse', tmdbPerson: 177579, portrait: '/4IEjzCIRiI10TOGNXbiLK820PFh.jpg', line: 'early-tv', works: ['nick-fury-1998'] },
  { id: 'gabriel-jones-canada', name: 'Gabriel Jones', actor: 'Ron Canada', tmdbPerson: 85170, portrait: '/2B8fFweT0PGcA1sj3duMzPpLgD6.jpg', line: 'early-tv', works: ['nick-fury-1998'] },
  { id: 'adam-kane-shea', name: 'Adam Kane', actor: 'John Shea', tmdbPerson: 78439, portrait: '/hw8bJ85kNBx0cz5Ml2X5vqMP7bu.jpg', line: 'early-tv', works: ['mutant-x'] },
  { id: 'shalimar-fox-pratt', name: 'Shalimar Fox', actor: 'Victoria Pratt', tmdbPerson: 20980, portrait: '/ej5U4JNHrhu85QSPXpON3Q0WxdF.jpg', line: 'early-tv', works: ['mutant-x'] },
  { id: 'brennan-mulwray-webster', name: 'Brennan Mulwray', actor: 'Victor Webster', tmdbPerson: 1215144, portrait: '/16bNzaHZRXLGB8T6nByDCGY6lhI.jpg', line: 'early-tv', works: ['mutant-x'] },
  { id: 'jesse-kilmartin-march', name: 'Jesse Kilmartin', actor: 'Forbes March', tmdbPerson: 1224338, portrait: '/i9K15EaIPs33OX2nL7UdRSFuV3J.jpg', line: 'early-tv', works: ['mutant-x'] },
  { id: 'emma-delauro-smith', name: 'Emma DeLauro', actor: 'Lauren Lee Smith', tmdbPerson: 52394, portrait: '/9rpryFGqrUUafGRMhnd6fQAlzHc.jpg', line: 'early-tv', works: ['mutant-x'] },
  { id: 'mason-eckhart-mccamus', name: 'Mason Eckhart', actor: 'Tom McCamus', tmdbPerson: 64712, portrait: '/t9OjLyV9i0LilORn3kBp1YXwMYD.jpg', line: 'early-tv', works: ['mutant-x'] },
  { id: 'lexa-pierce-cliche', name: 'Lexa Pierce', actor: 'Karen Cliche', tmdbPerson: 139419, portrait: '/xt2sJAOSoYXnDV541SQmWsHXMlT.jpg', line: 'early-tv', works: ['mutant-x'] },
  // Before the MCU.
  { id: 'beverly-switzler-thompson', name: 'Beverly Switzler', actor: 'Lea Thompson', tmdbPerson: 1063, portrait: '/85E9NTEfkRdUdK4kTrrnk5of25w.jpg', line: 'before-mcu', works: ['howard-the-duck'] },
  { id: 'dr-walter-jenning-jones', name: 'Dr. Walter Jenning', actor: 'Jeffrey Jones', tmdbPerson: 4004, portrait: '/zLodpqWUb9OzQLpK1ZY9im1Lh0p.jpg', line: 'before-mcu', works: ['howard-the-duck'] },
  { id: 'phil-blumburtt-robbins', name: 'Phil Blumburtt', actor: 'Tim Robbins', tmdbPerson: 504, portrait: '/djLVFETFTvPyVUdrd7aLVykobof.jpg', line: 'before-mcu', works: ['howard-the-duck'] },
  { id: 'howard-the-duck-gale', name: 'Howard', aka: { en: 'Howard the Duck', 'pt-BR': 'Howard, o Pato' }, actor: 'Ed Gale', actorNote: { en: 'Howard is played by several suit performers (Ed Gale and others) and voiced by Chip Zien', 'pt-BR': 'Howard é vivido por vários atores dentro da fantasia (Ed Gale e outros), com a voz original de Chip Zien' }, tmdbPerson: 1471, portrait: '/pTX4hpATB8F9lrH17OkFCB9DBjR.jpg', line: 'before-mcu', works: ['howard-the-duck'] },
  { id: 'frank-castle-lundgren', name: 'Frank Castle', aka: { en: 'Punisher', 'pt-BR': 'Justiceiro' }, actor: 'Dolph Lundgren', tmdbPerson: 16644, portrait: '/fB1tOws6Gav0xE8LYlELEb82hJt.jpg', line: 'before-mcu', works: ['the-punisher-1989'], identity: 'frank' },
  { id: 'jake-berkowitz-jr', name: 'Jake Berkowitz', actor: 'Louis Gossett Jr.', tmdbPerson: 20959, portrait: '/gNdTmckVFDz5M9k9zMiwCFb2cl9.jpg', line: 'before-mcu', works: ['the-punisher-1989'] },
  { id: 'gianni-franco-krabbe', name: 'Gianni Franco', actor: 'Jeroen Krabbé', tmdbPerson: 1924, portrait: '/r26lZKUeLIaUt8DMotm4mdc4EaY.jpg', line: 'before-mcu', works: ['the-punisher-1989'] },
  { id: 'lady-tanaka-miyori', name: 'Lady Tanaka', actor: 'Kim Miyori', tmdbPerson: 56182, portrait: '/9ObH7PKyl3DsnWABHUF1rZUCOS8.jpg', line: 'before-mcu', works: ['the-punisher-1989'] },
  { id: 'dino-moretti-marshall', name: 'Dino Moretti', actor: 'Bryan Marshall', tmdbPerson: 76184, portrait: '/7g6rBCW7N49J9wwuFxoUr3KSeFk.jpg', line: 'before-mcu', works: ['the-punisher-1989'] },
  { id: 'sam-leary-everhard', name: 'Sam Leary', actor: 'Nancy Everhard', tmdbPerson: 64778, portrait: '/nnusgoUuzDD4vXfl2wmg6I7ebeF.jpg', line: 'before-mcu', works: ['the-punisher-1989'] },
  { id: 'shake-otto', name: 'Shake', actor: 'Barry Otto', tmdbPerson: 150536, portrait: '/mj26EPgD1Yi5VA9N1T5Jpln57Ju.jpg', line: 'before-mcu', works: ['the-punisher-1989'] },
  { id: 'steve-rogers-salinger', name: 'Steve Rogers', aka: { en: 'Captain America', 'pt-BR': 'Capitão América' }, actor: 'Matt Salinger', tmdbPerson: 76234, portrait: '/6XekW5u9FAKKkEMiWmsyxCNcoXm.jpg', line: 'before-mcu', works: ['captain-america-1990'], identity: 'steve' },
  { id: 'tom-kimball-cox', name: 'Tom Kimball', actor: 'Ronny Cox', tmdbPerson: 780, portrait: '/cKkVkqft2RacSDhsKxO8nMFgeAd.jpg', line: 'before-mcu', works: ['captain-america-1990'] },
  { id: 'sam-kolawetz-beatty', name: 'Sam Kolawetz', actor: 'Ned Beatty', tmdbPerson: 13726, portrait: '/rUNNq9CYLkyOwnyGd8QA0LzhmJf.jpg', line: 'before-mcu', works: ['captain-america-1990'] },
  { id: 'general-fleming-mcgavin', name: 'General Fleming', actor: 'Darren McGavin', tmdbPerson: 7333, portrait: '/xD9rZ6SLGPVs6QHjart68QhjVTt.jpg', line: 'before-mcu', works: ['captain-america-1990'] },
  { id: 'lt-colonel-louis-nouri', name: 'Lt. Colonel Louis', actor: 'Michael Nouri', tmdbPerson: 8699, portrait: '/4fqIgEp0REKkAzif9ZWPOTJrIRc.jpg', line: 'before-mcu', works: ['captain-america-1990'] },
  { id: 'red-skull-paulin', name: 'Red Skull', actor: 'Scott Paulin', tmdbPerson: 48810, portrait: '/cGSy2R21wL02JzTbEQl4DxyMDNZ.jpg', line: 'before-mcu', works: ['captain-america-1990'] },
  { id: 'bernice-stewart-gillingham', name: 'Bernice Stewart', actor: 'Kim Gillingham', tmdbPerson: 76235, portrait: '/r7Palfscdt6ob1UVTs4qJOwBkEZ.jpg', line: 'before-mcu', works: ['captain-america-1990'] },
  { id: 'bruce-banner-bana', name: 'Bruce Banner', aka: { en: 'Hulk', 'pt-BR': 'Hulk' }, actor: 'Eric Bana', tmdbPerson: 8783, portrait: '/l9yoDgw3YFC2gMD1HTo5djGOwSY.jpg', line: 'before-mcu', works: ['hulk-2003'], identity: 'bruce' },
  { id: 'betty-ross-connelly', name: 'Betty Ross', actor: 'Jennifer Connelly', tmdbPerson: 6161, portrait: '/bpILtSl6z5xc6YOAiPnDBlXDYMJ.jpg', line: 'before-mcu', works: ['hulk-2003'] },
  { id: 'thaddeus-ross-elliott', name: 'Thaddeus Ross', actor: 'Sam Elliott', tmdbPerson: 16431, portrait: '/zE1fpXlIUo7fcujlVlGvHdDiCv6.jpg', line: 'before-mcu', works: ['hulk-2003'], identity: 'ross' },
  { id: 'glenn-talbot-lucas', name: 'Glenn Talbot', actor: 'Josh Lucas', tmdbPerson: 6164, portrait: '/ueR4CH32f22DGjFxuhnW1o3YKB3.jpg', line: 'before-mcu', works: ['hulk-2003'] },
  { id: 'david-banner-nolte', name: 'David Banner', actor: 'Nick Nolte', tmdbPerson: 1733, portrait: '/jpYzFBi6zfn8CHVaXmqgiOTas4V.jpg', line: 'before-mcu', works: ['hulk-2003'] },
  { id: 'edith-banner-buono', name: 'Edith Banner', actor: 'Cara Buono', tmdbPerson: 20047, portrait: '/A6ndzjkovf8l4GUthLk5INwBsSQ.jpg', line: 'before-mcu', works: ['hulk-2003'] },
  { id: 'harper-rankin', name: 'Harper', actor: 'Kevin Rankin', tmdbPerson: 114000, portrait: '/fOW5R6BSgRvMrt2R7KAxSk7L4H2.jpg', line: 'before-mcu', works: ['hulk-2003'] },
  { id: 'frank-castle-jane', name: 'Frank Castle', aka: { en: 'Punisher', 'pt-BR': 'Justiceiro' }, actor: 'Thomas Jane', tmdbPerson: 11155, portrait: '/9frnlc2zoDcoeqZALB6aeYSQddl.jpg', line: 'before-mcu', works: ['the-punisher-2004'], identity: 'frank' },
  { id: 'howard-saint-travolta', name: 'Howard Saint', actor: 'John Travolta', tmdbPerson: 8891, portrait: '/ap8eEYfBKTLixmVVpRlq4NslDD5.jpg', line: 'before-mcu', works: ['the-punisher-2004'] },
  { id: 'quentin-glass-patton', name: 'Quentin Glass', actor: 'Will Patton', tmdbPerson: 883, portrait: '/1V4DbU1mfEim4oaA5bvJywDAKwB.jpg', line: 'before-mcu', works: ['the-punisher-2004'] },
  { id: 'frank-castle-sr-scheider', name: 'Frank Castle, Sr.', actor: 'Roy Scheider', tmdbPerson: 6355, portrait: '/yyZ0DwUz3qAelJIUGVoOktGgMIh.jpg', line: 'before-mcu', works: ['the-punisher-2004'] },
  { id: 'livia-saint-harring', name: 'Livia Saint', actor: 'Laura Harring', tmdbPerson: 15007, portrait: '/6g64N2VsADTPRDsKcJDO2ayGQUt.jpg', line: 'before-mcu', works: ['the-punisher-2004'] },
  { id: 'specker-dave-foster', name: 'Specker Dave', actor: 'Ben Foster', tmdbPerson: 11107, portrait: '/p5FlM9OOStD9I0Nm3GGlhaiAC5r.jpg', line: 'before-mcu', works: ['the-punisher-2004'] },
  { id: 'maria-castle-mathis', name: 'Maria Castle', actor: 'Samantha Mathis', tmdbPerson: 20767, portrait: '/7J7gvH1uRqfPAPlg7b35rrxSbLB.jpg', line: 'before-mcu', works: ['the-punisher-2004'] },
  { id: 'kyle-nevez', name: 'Kyle', actor: 'Matthew Le Nevez', tmdbPerson: 75488, portrait: '/barpilioX3UdOoHCq4NQgTGz9QF.jpg', line: 'before-mcu', works: ['man-thing'] },
  { id: 'teri-taylor', name: 'Teri', actor: 'Rachael Taylor', tmdbPerson: 19538, portrait: '/9K3u4xM3fnyzulvqT0cVg8s2mKt.jpg', line: 'before-mcu', works: ['man-thing'] },
  { id: 'schist-thompson', name: 'Schist', actor: 'Jack Thompson', tmdbPerson: 12536, portrait: '/GeyiTMB48UEGo2cpCAbxrNZ6vj.jpg', line: 'before-mcu', works: ['man-thing'] },
  { id: 'pete-horn-paratene', name: 'Pete Horn', actor: 'Rawiri Paratene', tmdbPerson: 15294, portrait: '/oGSLpDSqlNlSCt7evHz3EPlDET2.jpg', line: 'before-mcu', works: ['man-thing'] },
  { id: 'fraser-o-loughlin', name: 'Fraser', actor: 'Alex O\'Loughlin', tmdbPerson: 41297, portrait: '/l3Cd7jD3r3TLkqWaDijmK7GgWxo.jpg', line: 'before-mcu', works: ['man-thing'] },
  { id: 'rene-bastoni', name: 'Rene', actor: 'Steve Bastoni', tmdbPerson: 75121, portrait: '/gPCisCPAouIEHiO9P03O4SGIR3C.jpg', line: 'before-mcu', works: ['man-thing'] },
  { id: 'mike-ploog-mammone', name: 'Mike Ploog', actor: 'Robert Mammone', tmdbPerson: 83769, portrait: '/6R2xAV1tpJow5mLUmewOdtDA2Rg.jpg', line: 'before-mcu', works: ['man-thing'] },
  { id: 'johnny-blaze-cage', name: 'Johnny Blaze', aka: { en: 'Ghost Rider', 'pt-BR': 'Motoqueiro Fantasma' }, actor: 'Nicolas Cage', tmdbPerson: 2963, portrait: '/y1RtezurZYveYkVNRht7CwEgSYY.jpg', line: 'before-mcu', works: ['ghost-rider-2007', 'ghost-rider-spirit-of-vengeance'] },
  { id: 'roxanne-simpson-mendes', name: 'Roxanne Simpson', actor: 'Eva Mendes', tmdbPerson: 8170, portrait: '/4xptMw7AjNamFgfGt75sHaT0wsI.jpg', line: 'before-mcu', works: ['ghost-rider-2007'] },
  { id: 'carter-slade-elliott', name: 'Carter Slade', aka: { en: 'Caretaker', 'pt-BR': 'Caretaker' }, actor: 'Sam Elliott', tmdbPerson: 16431, portrait: '/zE1fpXlIUo7fcujlVlGvHdDiCv6.jpg', line: 'before-mcu', works: ['ghost-rider-2007'] },
  { id: 'blackheart-bentley', name: 'Blackheart', actor: 'Wes Bentley', tmdbPerson: 8210, portrait: '/voD93lzFZrr9xfAggwFcPRBi84i.jpg', line: 'before-mcu', works: ['ghost-rider-2007'] },
  { id: 'mephistopheles-fonda', name: 'Mephistopheles', actor: 'Peter Fonda', tmdbPerson: 8949, portrait: '/dgorN06SQ9ZNL2NY3I7BNxg93lc.jpg', line: 'before-mcu', works: ['ghost-rider-2007'] },
  { id: 'barton-blaze-cullen', name: 'Barton Blaze', actor: 'Brett Cullen', tmdbPerson: 16841, portrait: '/4P6TsRcnr9MRbXlCdHitulGM5LT.jpg', line: 'before-mcu', works: ['ghost-rider-2007'] },
  { id: 'mack-logue', name: 'Mack', actor: 'Donal Logue', tmdbPerson: 10825, portrait: '/5Rj850yVkIqsgCihtZLbkNSHbFb.jpg', line: 'before-mcu', works: ['ghost-rider-2007'] },
  { id: 'frank-castle-stevenson', name: 'Frank Castle', aka: { en: 'Punisher', 'pt-BR': 'Justiceiro' }, actor: 'Ray Stevenson', tmdbPerson: 56614, portrait: '/msafbswGI6uisRuNvQ8a1wMF5Ca.jpg', line: 'before-mcu', works: ['punisher-war-zone'], identity: 'frank' },
  { id: 'billy-russoti-west', name: 'Billy Russoti', aka: { en: 'Jigsaw', 'pt-BR': 'Retalho' }, actor: 'Dominic West', tmdbPerson: 17287, portrait: '/6y2M3EWslBPwPlugEFg8XDHfSJ0.jpg', line: 'before-mcu', works: ['punisher-war-zone'] },
  { id: 'angela-donatelli-benz', name: 'Angela Donatelli', actor: 'Julie Benz', tmdbPerson: 35551, portrait: '/4rLq98jWRAOJIMzGZW0bB5Y6fGX.jpg', line: 'before-mcu', works: ['punisher-war-zone'] },
  { id: 'paul-budiansky-salmon', name: 'Paul Budiansky', actor: 'Colin Salmon', tmdbPerson: 5414, portrait: '/mLlAU6Zl2MIL5znp5UHdX3sVTN7.jpg', line: 'before-mcu', works: ['punisher-war-zone'] },
  { id: 'james-russoti-hutchison', name: 'James Russoti', actor: 'Doug Hutchison', tmdbPerson: 6806, portrait: '/a32hLANC5LIqT0Pk2nyV7dGdh23.jpg', line: 'before-mcu', works: ['punisher-war-zone'] },
  { id: 'martin-soap-mihok', name: 'Martin Soap', actor: 'Dash Mihok', tmdbPerson: 6066, portrait: '/jnruNUJv57nNtO66SR3oJ5tQuM5.jpg', line: 'before-mcu', works: ['punisher-war-zone'] },
  { id: 'linus-lieberman-knight', name: 'Linus Lieberman', actor: 'Wayne Knight', tmdbPerson: 4201, portrait: '/yS3k7HZ8gSWyXrvvsX7V7oEmdHY.jpg', line: 'before-mcu', works: ['punisher-war-zone'] },
  { id: 'danny-riordan', name: 'Danny', actor: 'Fergus Riordan', tmdbPerson: 567332, portrait: '/dKehk0aPUNMGX2nqMRk03yHj9UJ.jpg', line: 'before-mcu', works: ['ghost-rider-spirit-of-vengeance'] },
  { id: 'nadya-placido', name: 'Nadya', actor: 'Violante Placido', tmdbPerson: 44649, portrait: '/qVs8LdHIU2E5RlSuSr4MK0zyf7B.jpg', line: 'before-mcu', works: ['ghost-rider-spirit-of-vengeance'] },
  { id: 'roarke-hinds', name: 'Roarke', actor: 'Ciarán Hinds', tmdbPerson: 8785, portrait: '/lyaKf0FipuiYWsVEQ5Nt0v5KwYx.jpg', line: 'before-mcu', works: ['ghost-rider-spirit-of-vengeance'] },
  { id: 'ray-carrigan-whitworth', name: 'Ray Carrigan', actor: 'Johnny Whitworth', tmdbPerson: 73589, portrait: '/v8pUdmBfRp4oQuG7PAAXtsvuomk.jpg', line: 'before-mcu', works: ['ghost-rider-spirit-of-vengeance'] },
  { id: 'moreau-elba', name: 'Moreau', actor: 'Idris Elba', tmdbPerson: 17605, portrait: '/be1bVF7qGX91a6c5WeRPs5pKXln.jpg', line: 'before-mcu', works: ['ghost-rider-spirit-of-vengeance'] },
  { id: 'grannik-wilding', name: 'Grannik', actor: 'Spencer Wilding', tmdbPerson: 25451, portrait: '/4NMcve4Nckpi653znyYOnoS4Mci.jpg', line: 'before-mcu', works: ['ghost-rider-spirit-of-vengeance'] },
  // Marvel's animated films.
  { id: 'steve-rogers-gross', name: 'Steve Rogers', aka: { en: 'Captain America', 'pt-BR': 'Capitão América' }, actor: 'Justin Gross', tmdbPerson: 87174, line: 'marvel-animated', works: ['ultimate-avengers', 'ultimate-avengers-2'], identity: 'steve' },
  { id: 'janet-pym-delisle', name: 'Janet Pym', aka: { en: 'The Wasp', 'pt-BR': 'Vespa' }, actor: 'Grey DeLisle', tmdbPerson: 15761, portrait: '/anib3yRL9GyUvTkYNHWxQPlXLUH.jpg', line: 'marvel-animated', works: ['ultimate-avengers', 'ultimate-avengers-2'] },
  { id: 'hank-pym-north', name: 'Hank Pym', aka: { en: 'Giant Man', 'pt-BR': 'Gigante' }, actor: 'Nolan North', tmdbPerson: 19508, portrait: '/gb499KZIoBTZnKCGKE4zwzlcfSe.jpg', line: 'marvel-animated', works: ['ultimate-avengers', 'ultimate-avengers-2'], identity: 'hank' },
  { id: 'natalia-romanoff-d-abo', name: 'Natalia Romanoff', aka: { en: 'Black Widow', 'pt-BR': 'Viúva Negra' }, actor: 'Olivia D\'Abo', tmdbPerson: 46423, portrait: '/sQTqkjNyUSl25cIDr8xhjmO4DhA.jpg', line: 'marvel-animated', works: ['ultimate-avengers', 'ultimate-avengers-2'], identity: 'natasha' },
  { id: 'tony-stark-worden', name: 'Tony Stark', aka: { en: 'Iron Man', 'pt-BR': 'Homem de Ferro' }, actor: 'Marc Worden', tmdbPerson: 31536, portrait: '/d91IoBbnS5HX2I8lzGosvc39PgS.jpg', line: 'marvel-animated', works: ['ultimate-avengers', 'ultimate-avengers-2'], identity: 'tony' },
  { id: 'bruce-banner-massee', name: 'Bruce Banner', actor: 'Michael Massee', tmdbPerson: 9289, portrait: '/swlvVVcDhaJztxr3fgB04YGoX6I.jpg', line: 'marvel-animated', works: ['ultimate-avengers', 'ultimate-avengers-2'], identity: 'bruce' },
  { id: 't-challa-sams', name: 'T\'Challa', aka: { en: 'Black Panther', 'pt-BR': 'Pantera Negra' }, actor: 'Jeffrey D. Sams', tmdbPerson: 103898, portrait: '/tEjdUfCEiX7ZrPm2HTGs5Y1Sn7V.jpg', line: 'marvel-animated', works: ['ultimate-avengers-2'] },
  { id: 'tony-stark-worden-2', name: 'Tony Stark', aka: { en: 'Iron Man', 'pt-BR': 'Homem de Ferro' }, actor: 'Marc Worden', tmdbPerson: 31536, portrait: '/d91IoBbnS5HX2I8lzGosvc39PgS.jpg', line: 'marvel-animated', works: ['the-invincible-iron-man'], identity: 'tony' },
  { id: 'li-mei-yeo', name: 'Li Mei', actor: 'Gwendoline Yeo', tmdbPerson: 46774, portrait: '/qcT51wtWxdS51q9FQcDC455HrqY.jpg', line: 'marvel-animated', works: ['the-invincible-iron-man'] },
  { id: 'howard-stark-mccook', name: 'Howard Stark', actor: 'John McCook', tmdbPerson: 105179, portrait: '/oGk0S0V8EoXXlIinU3rGMUSPbsH.jpg', line: 'marvel-animated', works: ['the-invincible-iron-man'], identity: 'howard-stark-cooper' },
  { id: 'the-mandarin-tatasciore', name: 'The Mandarin', actor: 'Fred Tatasciore', tmdbPerson: 60279, portrait: '/8YCIAGSWcxeTmPfOWMtVjLSwGOH.jpg', line: 'marvel-animated', works: ['the-invincible-iron-man'] },
  { id: 'virginia-pepper-potts-gabrielli', name: 'Virginia \'Pepper\' Potts', actor: 'Elisa Gabrielli', tmdbPerson: 64445, portrait: '/kPUwjZbbRbOVTYuVVAKNI5wqagA.jpg', line: 'marvel-animated', works: ['the-invincible-iron-man'], identity: 'pepper' },
  { id: 'james-rhodey-rhodes-saulsberry', name: 'James \'Rhodey\' Rhodes', actor: 'Rodney Saulsberry', tmdbPerson: 159068, portrait: '/oq8ppTU9gFt6pju7Kkxd2CfuciJ.jpg', line: 'marvel-animated', works: ['the-invincible-iron-man'], identity: 'rhodey' },
  { id: 'doctor-strange-johnson', name: 'Doctor Strange', actor: 'Bryce Johnson', tmdbPerson: 65769, portrait: '/m27ITiYlBJ4biPS8dmZ9W5QOPZX.jpg', line: 'marvel-animated', works: ['doctor-strange-2007'], identity: 'strange' },
  { id: 'wong-nakauchi', name: 'Wong', actor: 'Paul Nakauchi', tmdbPerson: 80122, portrait: '/oKBP7IPy3OdGGNePltjdPVaMd5x.jpg', line: 'marvel-animated', works: ['doctor-strange-2007'], identity: 'wong' },
  { id: 'mordo-richardson', name: 'Mordo', actor: 'Kevin Michael Richardson', tmdbPerson: 24362, portrait: '/xXt9Nh7RAT5bOen66TaXreNYmCl.jpg', line: 'marvel-animated', works: ['doctor-strange-2007'] },
  { id: 'ancient-one-yama', name: 'Ancient One', actor: 'Michael Yama', tmdbPerson: 80123, portrait: '/1TaxJr5SkPg2EdWGcMRE59NpXEF.jpg', line: 'marvel-animated', works: ['doctor-strange-2007'] },
  { id: 'dr-gina-atwater-spano', name: 'Dr. Gina Atwater', actor: 'Susan Spano', tmdbPerson: 1310333, line: 'marvel-animated', works: ['doctor-strange-2007'] },
  { id: 'dormammu-adams', name: 'Dormammu', actor: 'Jonathan Adams', tmdbPerson: 13477, portrait: '/mkgyl2MciZ14wsYi6zedyj6hnR8.jpg', line: 'marvel-animated', works: ['doctor-strange-2007'] },
  { id: 'james-rogers-crawford', name: 'James Rogers', actor: 'Noah Crawford', tmdbPerson: 141530, portrait: '/c3R1GuH9wzKUlyZIM8f6uzY0lG9.jpg', line: 'marvel-animated', works: ['next-avengers'] },
  { id: 'torunn-o-brien', name: 'Torunn', actor: 'Brenna O\'Brien', tmdbPerson: 87736, portrait: '/uELRo1iat97rVeyBxCrpqy6v1OR.jpg', line: 'marvel-animated', works: ['next-avengers'] },
  { id: 'pym-drummond', name: 'Pym', actor: 'Aidan Drummond', tmdbPerson: 215395, portrait: '/atlly2oEm9ng6baREYcIuZc3EYN.jpg', line: 'marvel-animated', works: ['next-avengers'] },
  { id: 'azari-pappion', name: 'Azari', actor: 'Dempsey Pappion', tmdbPerson: 167756, portrait: '/jPqHoYUzlo5MwZbvFUKi2XqNYaN.jpg', line: 'marvel-animated', works: ['next-avengers'] },
  { id: 'tony-stark-kane', name: 'Tony Stark', aka: { en: 'Iron Man', 'pt-BR': 'Homem de Ferro' }, actor: 'Tom Kane', tmdbPerson: 71535, portrait: '/sq49aVP56G50Nr5kCL7Ove6Z9jE.jpg', line: 'marvel-animated', works: ['next-avengers'], identity: 'tony' },
  { id: 'hulk-tatasciore', name: 'Hulk', actor: 'Fred Tatasciore', tmdbPerson: 60279, portrait: '/8YCIAGSWcxeTmPfOWMtVjLSwGOH.jpg', line: 'marvel-animated', works: ['next-avengers'], identity: 'bruce' },
  { id: 'hulk-tatasciore-2', name: 'Hulk', actor: 'Fred Tatasciore', tmdbPerson: 60279, portrait: '/8YCIAGSWcxeTmPfOWMtVjLSwGOH.jpg', line: 'marvel-animated', works: ['hulk-vs'], identity: 'bruce' },
  { id: 'bruce-banner-johnson', name: 'Bruce Banner', actor: 'Bryce Johnson', tmdbPerson: 65769, portrait: '/m27ITiYlBJ4biPS8dmZ9W5QOPZX.jpg', line: 'marvel-animated', works: ['hulk-vs'], identity: 'bruce' },
  { id: 'thor-wolf', name: 'Thor', actor: 'Matthew Wolf', tmdbPerson: 94022, portrait: '/x3Lrc41VrY5wf0KsJNCUvyCjHhc.jpg', line: 'marvel-animated', works: ['hulk-vs'], identity: 'thor' },
  { id: 'loki-mctavish', name: 'Loki', actor: 'Graham McTavish', tmdbPerson: 95047, portrait: '/qpKVz46PkKVaXzthcJO4ldFPdM9.jpg', line: 'marvel-animated', works: ['hulk-vs'], identity: 'loki' },
  { id: 'amora-wahlgren', name: 'Amora', aka: { en: 'Enchantress', 'pt-BR': 'Encantor' }, actor: 'Kari Wahlgren', tmdbPerson: 116315, portrait: '/kc0BOnSdzCfq8w9qoNVEm5K12x1.jpg', line: 'marvel-animated', works: ['hulk-vs'] },
  { id: 'sif-delisle', name: 'Sif', actor: 'Grey DeLisle', tmdbPerson: 15761, portrait: '/anib3yRL9GyUvTkYNHWxQPlXLUH.jpg', line: 'marvel-animated', works: ['hulk-vs'], identity: 'sif' },
  { id: 'odin-tickner', name: 'Odin', actor: 'French Tickner', tmdbPerson: 82818, portrait: '/4d8mCCDp72dvrvLpdqrmvFHQET2.jpg', line: 'marvel-animated', works: ['hulk-vs'], identity: 'odin' },
  { id: 'logan-blum', name: 'Logan', aka: { en: 'Wolverine', 'pt-BR': 'Wolverine' }, actor: 'Steve Blum', tmdbPerson: 571562, portrait: '/qgI8Lvzjpo4d7eMEdnahtDkPmiv.jpg', line: 'marvel-animated', works: ['hulk-vs'] },
  { id: 'wade-wilson-north', name: 'Wade Wilson', aka: { en: 'Deadpool', 'pt-BR': 'Deadpool' }, actor: 'Nolan North', tmdbPerson: 19508, portrait: '/gb499KZIoBTZnKCGKE4zwzlcfSe.jpg', line: 'marvel-animated', works: ['hulk-vs'] },
  { id: 'victor-creed-acheson', name: 'Victor Creed', aka: { en: 'Sabretooth', 'pt-BR': 'Dentes-de-Sabre' }, actor: 'Mark Acheson', tmdbPerson: 32751, portrait: '/gY6VEIa7BoLjzMCaO3slSnocuah.jpg', line: 'marvel-animated', works: ['hulk-vs'] },
  { id: 'hulk-wasserman', name: 'Hulk', actor: 'Rick D. Wasserman', tmdbPerson: 106774, portrait: '/gjjsSK4WMvDQhComOC02ht1Yo26.jpg', line: 'marvel-animated', works: ['planet-hulk'], identity: 'bruce' },
  { id: 'caiera-beley', name: 'Caiera', actor: 'Lisa Ann Beley', tmdbPerson: 89545, portrait: '/5Lz5k8JKoCE4NFK82gMOlMx6cK2.jpg', line: 'marvel-animated', works: ['planet-hulk'] },
  { id: 'red-king-hildreth', name: 'Red King', actor: 'Mark Hildreth', tmdbPerson: 59311, portrait: '/pHkXbCjIPbUSeOZLV3z6dnj8WVB.jpg', line: 'marvel-animated', works: ['planet-hulk'] },
  { id: 'hiroim-o-brien', name: 'Hiroim', actor: 'Liam O\'Brien', tmdbPerson: 89966, portrait: '/ko7Bba6fQEaAbVFAp1kQHTzuYCp.jpg', line: 'marvel-animated', works: ['planet-hulk'] },
  { id: 'korg-richardson', name: 'Korg', actor: 'Kevin Michael Richardson', tmdbPerson: 24362, portrait: '/xXt9Nh7RAT5bOen66TaXreNYmCl.jpg', line: 'marvel-animated', works: ['planet-hulk'] },
  { id: 'miek-vincent', name: 'Miek', actor: 'Sam Vincent', tmdbPerson: 106776, portrait: '/eJadsFcztqQZQIKzL5cMyasi1oa.jpg', line: 'marvel-animated', works: ['planet-hulk'] },
  { id: 'thor-wolf-2', name: 'Thor', actor: 'Matthew Wolf', tmdbPerson: 94022, portrait: '/x3Lrc41VrY5wf0KsJNCUvyCjHhc.jpg', line: 'marvel-animated', works: ['thor-tales-of-asgard'], identity: 'thor' },
  { id: 'loki-gomez', name: 'Loki', actor: 'Rick Gomez', tmdbPerson: 123532, portrait: '/gmVYPHJgmRVIzhaVYMns4kgBVqm.jpg', line: 'marvel-animated', works: ['thor-tales-of-asgard'], identity: 'loki' },
  { id: 'fandral-abell', name: 'Fandral', actor: 'Alistair Abell', tmdbPerson: 63797, portrait: '/3IAmQJ8s2WqZDQscbVoyWFV7LaL.jpg', line: 'marvel-animated', works: ['thor-tales-of-asgard'] },
  { id: 'sif-strong', name: 'Sif', actor: 'Tara Strong', tmdbPerson: 15762, portrait: '/Cm3X7CCSuYbjW1ZKJ8vxCj4SI7.jpg', line: 'marvel-animated', works: ['thor-tales-of-asgard'], identity: 'sif' },
  { id: 'hogun-dobson', name: 'Hogun', actor: 'Paul Dobson', tmdbPerson: 52283, portrait: '/huQqiIHgnswYR9x5V1e46FTYfSI.jpg', line: 'marvel-animated', works: ['thor-tales-of-asgard'] },
  { id: 'odin-britton', name: 'Odin', actor: 'Chris Britton', tmdbPerson: 37981, portrait: '/aglAvk5ctIPWVWsGHX5T41Cna2V.jpg', line: 'marvel-animated', works: ['thor-tales-of-asgard'], identity: 'odin' },
  { id: 'tony-stark-mercer', name: 'Tony Stark', aka: { en: 'Iron Man', 'pt-BR': 'Homem de Ferro' }, actor: 'Matthew Mercer', tmdbPerson: 556275, portrait: '/fe1S317253vfMuNuIDjhp9vtNSs.jpg', line: 'marvel-animated', works: ['iron-man-rise-of-technovore'], identity: 'tony' },
  { id: 'frank-castle-reedus', name: 'Frank Castle', aka: { en: 'The Punisher', 'pt-BR': 'Justiceiro' }, actor: 'Norman Reedus', tmdbPerson: 4886, portrait: '/ozHPdO5jAt7ozzdZUgyRAMNPSDW.jpg', line: 'marvel-animated', works: ['iron-man-rise-of-technovore'], identity: 'frank' },
  { id: 'ezekiel-stane-bauza', name: 'Ezekiel Stane', actor: 'Eric Bauza', tmdbPerson: 89599, portrait: '/lQl3CAkX5mY49bJUCGozO3wE6u1.jpg', line: 'marvel-animated', works: ['iron-man-rise-of-technovore'] },
  { id: 'james-rhodey-rhodes-iii', name: 'James "Rhodey" Rhodes', aka: { en: 'War Machine', 'pt-BR': 'Máquina de Combate' }, actor: 'James C. Mathis III', tmdbPerson: 1252366, portrait: '/m2K3qkTJYtpSOWbEKRLBsAM8W9H.jpg', line: 'marvel-animated', works: ['iron-man-rise-of-technovore'], identity: 'rhodey' },
  { id: 'pepper-potts-higgins', name: 'Pepper Potts', actor: 'Kate Higgins', tmdbPerson: 191855, portrait: '/kFAAyE63EWFiNdJEjwD534A7hQY.jpg', line: 'marvel-animated', works: ['iron-man-rise-of-technovore'], identity: 'pepper' },
  { id: 'natasha-romanoff-grant', name: 'Natasha Romanoff', aka: { en: 'Black Widow', 'pt-BR': 'Viúva Negra' }, actor: 'Clare Grant', tmdbPerson: 53266, portrait: '/uCPsHBUYuDAdOyTpDYDften00El.jpg', line: 'marvel-animated', works: ['iron-man-rise-of-technovore'], identity: 'natasha' },
  { id: 'clint-barton-baker', name: 'Clint Barton', aka: { en: 'Hawkeye', 'pt-BR': 'Gavião Arqueiro' }, actor: 'Troy Baker', tmdbPerson: 963818, portrait: '/mppX8pDkwNvx3dJzclwcGkngEb3.jpg', line: 'marvel-animated', works: ['iron-man-rise-of-technovore'], identity: 'clint' },
  { id: 'nick-fury-bentley', name: 'Nick Fury', actor: 'John Eric Bentley', tmdbPerson: 183507, portrait: '/2r2ybtn1qDCl3JlKFYklODelvW8.jpg', line: 'marvel-animated', works: ['iron-man-rise-of-technovore'], identity: 'fury' },
  { id: 'maria-hill-wahlgren', name: 'Maria Hill', actor: 'Kari Wahlgren', tmdbPerson: 116315, portrait: '/kc0BOnSdzCfq8w9qoNVEm5K12x1.jpg', line: 'marvel-animated', works: ['iron-man-rise-of-technovore'], identity: 'hill' },
  { id: 'natasha-romanoff-carpenter', name: 'Natasha Romanoff', aka: { en: 'Black Widow', 'pt-BR': 'Viúva Negra' }, actor: 'Jennifer Carpenter', tmdbPerson: 53828, portrait: '/sQeNgRFfCjt3EHMuaJBm8jRCLgw.jpg', line: 'marvel-animated', works: ['avengers-confidential'], identity: 'natasha' },
  { id: 'frank-castle-bloom', name: 'Frank Castle', aka: { en: 'The Punisher', 'pt-BR': 'Justiceiro' }, actor: 'Brian Bloom', tmdbPerson: 4753, portrait: '/9mZKhI3aVbzZ5Xq43n7fGzWAqi0.jpg', line: 'marvel-animated', works: ['avengers-confidential'], identity: 'frank' },
  { id: 'nick-fury-bentley-2', name: 'Nick Fury', actor: 'John Eric Bentley', tmdbPerson: 183507, portrait: '/2r2ybtn1qDCl3JlKFYklODelvW8.jpg', line: 'marvel-animated', works: ['avengers-confidential'], identity: 'fury' },
  { id: 'elihas-starr-george', name: 'Elihas Starr', aka: { en: 'Egghead', 'pt-BR': 'Cabeça de Ovo' }, actor: 'Grant George', tmdbPerson: 1248445, portrait: '/julROMpew9wvfV1z6Lzik1qngsn.jpg', line: 'marvel-animated', works: ['avengers-confidential'] },
  { id: 'cain-hebert', name: 'Cain', actor: 'Kyle Hebert', tmdbPerson: 114061, portrait: '/8rF2fIrYpP0md2KXCH5psOGzgsd.jpg', line: 'marvel-animated', works: ['avengers-confidential'] },
  { id: 'orion-blanc', name: 'Orion', actor: 'JB Blanc', tmdbPerson: 136152, portrait: '/fHLyXboPlBDo1aoAl085YqaPjO8.jpg', line: 'marvel-animated', works: ['avengers-confidential'] },
  { id: 'amadeus-cho-bauza', name: 'Amadeus Cho', actor: 'Eric Bauza', tmdbPerson: 89599, portrait: '/lQl3CAkX5mY49bJUCGozO3wE6u1.jpg', line: 'marvel-animated', works: ['avengers-confidential'] },
  { id: 'maria-hill-wahlgren-2', name: 'Maria Hill', actor: 'Kari Wahlgren', tmdbPerson: 116315, portrait: '/kc0BOnSdzCfq8w9qoNVEm5K12x1.jpg', line: 'marvel-animated', works: ['avengers-confidential'], identity: 'hill' },
  { id: 'tony-stark-mercer-2', name: 'Tony Stark', aka: { en: 'Iron Man', 'pt-BR': 'Homem de Ferro' }, actor: 'Matthew Mercer', tmdbPerson: 556275, portrait: '/fe1S317253vfMuNuIDjhp9vtNSs.jpg', line: 'marvel-animated', works: ['avengers-confidential'], identity: 'tony' },
  { id: 'clint-barton-mercer', name: 'Clint Barton', aka: { en: 'Hawkeye', 'pt-BR': 'Gavião Arqueiro' }, actor: 'Matthew Mercer', tmdbPerson: 556275, portrait: '/fe1S317253vfMuNuIDjhp9vtNSs.jpg', line: 'marvel-animated', works: ['avengers-confidential'], identity: 'clint' },
  { id: 'bruce-banner-tatasciore', name: 'Bruce Banner', aka: { en: 'Hulk', 'pt-BR': 'Hulk' }, actor: 'Fred Tatasciore', tmdbPerson: 60279, portrait: '/8YCIAGSWcxeTmPfOWMtVjLSwGOH.jpg', line: 'marvel-animated', works: ['avengers-confidential'], identity: 'bruce' },
  { id: 'tony-stark-pasdar', name: 'Tony Stark', aka: { en: 'Iron Man', 'pt-BR': 'Homem de Ferro' }, actor: 'Adrian Pasdar', tmdbPerson: 17304, portrait: '/4KdM69ljovbLumGoVe8ct9s6GJm.jpg', line: 'marvel-animated', works: ['iron-man-hulk-heroes-united', 'iron-man-captain-america-heroes-united'], identity: 'tony' },
  { id: 'the-hulk-tatasciore', name: 'The Hulk', actor: 'Fred Tatasciore', tmdbPerson: 60279, portrait: '/8YCIAGSWcxeTmPfOWMtVjLSwGOH.jpg', line: 'marvel-animated', works: ['iron-man-hulk-heroes-united', 'iron-man-captain-america-heroes-united'], identity: 'bruce' },
  { id: 'dr-cruler-baker', name: 'Dr. Cruler', aka: { en: 'Zzzax', 'pt-BR': 'Zzzax' }, actor: 'Dee Bradley Baker', tmdbPerson: 23680, portrait: '/9oFnToDZWp0I484s7Ua1EzNQQ2m.jpg', line: 'marvel-animated', works: ['iron-man-hulk-heroes-united', 'iron-man-captain-america-heroes-united'] },
  { id: 'dr-fump-downes', name: 'Dr. Fump', actor: 'Robin Atkin Downes', tmdbPerson: 130081, portrait: '/qb4xPIJGiKyiQ2MhSDQzFWxN0jS.jpg', line: 'marvel-animated', works: ['iron-man-hulk-heroes-united'] },
  { id: 'jarvis-kaye', name: 'Jarvis', actor: 'David Kaye', tmdbPerson: 84490, portrait: '/izxtFSio5twcVA1oJWPvobxpcZj.jpg', line: 'marvel-animated', works: ['iron-man-hulk-heroes-united', 'iron-man-captain-america-heroes-united'] },
  { id: 'the-red-skull-o-brien', name: 'The Red Skull', actor: 'Liam O\'Brien', tmdbPerson: 89966, portrait: '/ko7Bba6fQEaAbVFAp1kQHTzuYCp.jpg', line: 'marvel-animated', works: ['iron-man-hulk-heroes-united'] },
  { id: 'captain-america-smith', name: 'Captain America', actor: 'Roger Craig Smith', tmdbPerson: 75038, portrait: '/6oE356GbRHAf91Llw7LDpvsAf5L.jpg', line: 'marvel-animated', works: ['iron-man-captain-america-heroes-united'], identity: 'steve' },
  { id: 'taskmaster-brown', name: 'Taskmaster', actor: 'Clancy Brown', tmdbPerson: 6574, portrait: '/1JeBRNG7VS7r64V9lOvej9bZXW5.jpg', line: 'marvel-animated', works: ['iron-man-captain-america-heroes-united'] },
  { id: 'captain-america-mercer', name: 'Captain America', actor: 'Matthew Mercer', tmdbPerson: 556275, portrait: '/fe1S317253vfMuNuIDjhp9vtNSs.jpg', line: 'marvel-animated', works: ['frost-fight'], identity: 'steve' },
  { id: 'thor-willingham', name: 'Thor', actor: 'Travis Willingham', tmdbPerson: 1221888, portrait: '/clvP30k6cUMf4hukRQqZD3k9z4S.jpg', line: 'marvel-animated', works: ['frost-fight'], identity: 'thor' },
  { id: 'the-hulk-tatasciore-2', name: 'The Hulk', actor: 'Fred Tatasciore', tmdbPerson: 60279, portrait: '/8YCIAGSWcxeTmPfOWMtVjLSwGOH.jpg', line: 'marvel-animated', works: ['frost-fight'], identity: 'bruce' },
  { id: 'loki-baker', name: 'Loki', actor: 'Troy Baker', tmdbPerson: 963818, portrait: '/mppX8pDkwNvx3dJzclwcGkngEb3.jpg', line: 'marvel-animated', works: ['frost-fight'], identity: 'loki' },
  { id: 'captain-marvel-delisle', name: 'Captain Marvel', actor: 'Grey DeLisle', tmdbPerson: 15761, portrait: '/anib3yRL9GyUvTkYNHWxQPlXLUH.jpg', line: 'marvel-animated', works: ['frost-fight'], identity: 'carol' },
  { id: 'reptil-del-rio', name: 'Reptil', actor: 'Antony Del Rio', tmdbPerson: 1112043, line: 'marvel-animated', works: ['frost-fight'] },
  { id: 'tony-stark-wingert', name: 'Tony Stark', aka: { en: 'Iron Man', 'pt-BR': 'Homem de Ferro' }, actor: 'Mick Wingert', tmdbPerson: 971877, portrait: '/2Apga68BihekhCSPHNk5pXqC5Gq.jpg', line: 'marvel-animated', works: ['frost-fight'], identity: 'tony' },
  { id: 'hulk-tatasciore-2-2', name: 'Hulk', actor: 'Fred Tatasciore', tmdbPerson: 60279, portrait: '/8YCIAGSWcxeTmPfOWMtVjLSwGOH.jpg', line: 'marvel-animated', works: ['hulk-where-monsters-dwell'], identity: 'bruce' },
  { id: 'doctor-strange-o-brien', name: 'Doctor Strange', actor: 'Liam O\'Brien', tmdbPerson: 89966, portrait: '/ko7Bba6fQEaAbVFAp1kQHTzuYCp.jpg', line: 'marvel-animated', works: ['hulk-where-monsters-dwell'], identity: 'strange' },
  { id: 'bruce-banner-burch', name: 'Bruce Banner', actor: 'Jesse Burch', tmdbPerson: 1214389, portrait: '/6H8a2ulXIDnwfjHdSKz2cJYt8y3.jpg', line: 'marvel-animated', works: ['hulk-where-monsters-dwell'], identity: 'bruce' },
  { id: 'warwolf-bosco', name: 'Warwolf', actor: 'Edward Bosco', tmdbPerson: 1697431, portrait: '/bdeYwiVuyStWiKRztvq0zixMbcU.jpg', line: 'marvel-animated', works: ['hulk-where-monsters-dwell'] },
  { id: 'nina-price-zanni', name: 'Nina Price', actor: 'Chiara Zanni', tmdbPerson: 33053, portrait: '/dq1rqHIpRV9F5guFupyxglIix4a.jpg', line: 'marvel-animated', works: ['hulk-where-monsters-dwell'] },
  { id: 'zombie-jasper-sitwell-vaughn', name: 'Zombie Jasper Sitwell', actor: 'Mike Vaughn', tmdbPerson: 1464399, portrait: '/dos8n3mIUphmxFUOgyZQPzJ4i1N.jpg', line: 'marvel-animated', works: ['hulk-where-monsters-dwell'], identity: 'jasper-sitwell-hernandez' },
  { id: 'nightmare-waterson', name: 'Nightmare', actor: 'Matthew Waterson', tmdbPerson: 1662744, portrait: '/eqL4KlMVQrL5yZrF1YDXKz5gHIj.jpg', line: 'marvel-animated', works: ['hulk-where-monsters-dwell'] },
  { id: 'carol-danvers-raver', name: 'Carol Danvers', aka: { en: 'Captain Marvel', 'pt-BR': 'Capitã Marvel' }, actor: 'Kim Raver', tmdbPerson: 17836, portrait: '/o9OYkG0b48125tim78ebyGeC4lO.jpg', line: 'marvel-animated', works: ['marvel-rising-secret-warriors'], identity: 'carol' },
  { id: 'daisy-johnson-bennet-2', name: 'Daisy Johnson', aka: { en: 'Quake', 'pt-BR': 'Tremor' }, actor: 'Chloe Bennet', tmdbPerson: 1181303, portrait: '/xVBralOFNCG3sXTcrd4d0wgaB42.jpg', line: 'marvel-animated', works: ['marvel-rising-secret-warriors'], identity: 'daisy-johnson-bennet' },
  { id: 'doreen-green-vayntrub', name: 'Doreen Green', aka: { en: 'Squirrel Girl', 'pt-BR': 'Garota Esquilo' }, actor: 'Milana Vayntrub', tmdbPerson: 1454946, portrait: '/i5Cou9ExwTZvRRtl79V75CsI7oC.jpg', line: 'marvel-animated', works: ['marvel-rising-secret-warriors'] },
  { id: 'kamala-khan-khavari', name: 'Kamala Khan', aka: { en: 'Ms. Marvel', 'pt-BR': 'Ms. Marvel' }, actor: 'Kathreen Khavari', tmdbPerson: 1290937, portrait: '/maa5uhT9np44gi1lNWBAbOyOrWv.jpg', line: 'marvel-animated', works: ['marvel-rising-secret-warriors'], identity: 'kamala' },
  { id: 'america-chavez-ramirez', name: 'America Chavez', actor: 'Cierra Ramirez', tmdbPerson: 1389750, portrait: '/8CSdcCyr3E2kB5wOpYPNyYtVHgG.jpg', line: 'marvel-animated', works: ['marvel-rising-secret-warriors'] },
  { id: 'hala-the-accuser-wen', name: 'Hala the Accuser', actor: 'Ming-Na Wen', tmdbPerson: 21702, portrait: '/eqCzFF83It56cUdjpskzvg8jgq.jpg', line: 'marvel-animated', works: ['marvel-rising-secret-warriors'] },
  // Fox's X-Men.
  { id: 'victor-creed-mane', name: 'Victor Creed', aka: { en: 'Sabretooth', 'pt-BR': 'Dentes-de-Sabre' }, actor: 'Tyler Mane', tmdbPerson: 9832, portrait: '/3M8oXR5bBsnOJX29SGrQ1vx9L7R.jpg', line: 'fox-x-men', works: ['x-men-2000'], crosses: true },
  { id: 'kurt-wagner-cumming', name: 'Kurt Wagner', aka: { en: 'Nightcrawler', 'pt-BR': 'Noturno' }, actor: 'Alan Cumming', tmdbPerson: 10697, portrait: '/axil8ufunARfqyU4ceZNh36fkVQ.jpg', line: 'fox-x-men', works: ['x2'], identity: 'nightcrawler', mcu: 'nightcrawler', same: 'unconfirmed', crosses: true },
  { id: 'william-stryker-cox', name: 'William Stryker', actor: 'Brian Cox', tmdbPerson: 1248, portrait: '/scSjbFCTRngXlkJRoKptM5kQGw7.jpg', line: 'fox-x-men', works: ['x2'] },
  { id: 'john-allerdyce-stanford', name: 'John Allerdyce', aka: { en: 'Pyro', 'pt-BR': 'Pyro' }, actor: 'Aaron Stanford', tmdbPerson: 11022, portrait: '/xt2c0vdTb6UmSFq6fl09iCcIFve.jpg', line: 'fox-x-men', works: ['x2', 'x-men-last-stand'], crosses: true },
  { id: 'azazel-flemyng', name: 'Azazel', actor: 'Jason Flemyng', tmdbPerson: 973, portrait: '/nYl0180ACnLzVlGbaAfuPtdGr9K.jpg', line: 'fox-x-men', works: ['x-men-first-class'] },
  { id: 'piotr-rasputin-kapicic', name: 'Piotr Rasputin', aka: { en: 'Colossus', 'pt-BR': 'Colossus' }, actor: 'Stefan Kapičić', tmdbPerson: 80507, portrait: '/6qHO7ckiyjLNOmW0v5RZj1MpLBj.jpg', line: 'fox-x-men', works: ['deadpool-2016', 'deadpool-2'], crosses: true },
  { id: 'dopinder-soni', name: 'Dopinder', actor: 'Karan Soni', tmdbPerson: 1109702, portrait: '/t3eNrzRKy3wTVCUiEp002UXbjxX.jpg', line: 'fox-x-men', works: ['deadpool-2016', 'deadpool-2'], crosses: true },
  { id: 'yukio-kutsuna', name: 'Yukio', actor: 'Shioli Kutsuna', tmdbPerson: 230660, portrait: '/5EdMbcRIemzLszjEr36Ic0Obmdb.jpg', line: 'fox-x-men', works: ['deadpool-2'], crosses: true },
];
