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

export type Loc = { en: string; 'pt-BR': string };

/** A Marvel film made outside the MCU: shown with its TMDB poster, not a link. */
export type OutsideFilm = { tmdb: number; name: Loc; studio: string; year: number; poster: string };

/** An Earth with films and shows of its own (an Earth entry). */
export type EarthEntry = {
  /** reality.<id>, data.ts t.reality. */
  earth: string;
  /** The entry's heading, when it says more than the Earth's name. */
  name?: Loc;
  studio: Loc;
  blurb: Loc;
  /** KEY CHARACTERS: up to four character ids, or a note instead. */
  chars?: string[];
  note?: Loc;
  /** Up to three catalog title ids. */
  posters: string[];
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
};

export type GlimpseGroup = { title: Loc; sub: Loc; items: EarthGlimpse[] };

export type ExplainerBlock =
  | { p: Loc }
  | { spine: true }
  | { quote: Loc }
  | { aside: { title: Loc; body: Loc } }
  | { entries: EarthEntry[] }
  | { groups: GlimpseGroup[] }
  | { outside: OutsideFilm[] }
  | { stops: { title: string; why: Loc }[] };

export type ExplainerChapter = { title: Loc; blocks: ExplainerBlock[] };

export type Explainer = {
  /** Permanent: used in addresses (/guides/<id>) and the Portuguese slug table. */
  id: string;
  title: Loc;
  /** The hero's paragraph under the title. */
  intro: Loc;
  /** One line, for tiles, cards and the promo. */
  dek: Loc;
  /** The promo's blurb (Explainer promo, switched off for now). */
  promo: Loc;
  minutes: number;
  /** Three catalog posters for its cards (Explainer card, Explainer promo). */
  art: string[];
  /** The hero's index: the Earths with films and shows, in lane order, and a
   *  poster for each. */
  index: { earth: string; poster: string }[];
  /** The Era spine's line for each Earth that branches in 2024. */
  spineNotes: { earth: string; note: Loc; visited?: boolean }[];
  sagas: Loc[];
  chapters: ExplainerChapter[];
  published: string;
};

const NOTE_616: Loc = { en: 'Home to nearly every MCU character.', 'pt-BR': 'Lar de quase todos os personagens do MCU.' };

export const OUTSIDE_MCU: OutsideFilm[] = [
  { tmdb: 557, name: { en: 'Spider-Man', 'pt-BR': 'Homem-Aranha' }, studio: 'Sony Pictures', year: 2002, poster: '/or6XJBVpcEbIkma0V9zshnbEtx4.jpg' },
  { tmdb: 558, name: { en: 'Spider-Man 2', 'pt-BR': 'Homem-Aranha 2' }, studio: 'Sony Pictures', year: 2004, poster: '/aGuvNAaaZuWXYQQ6N2v7DeuP6mB.jpg' },
  { tmdb: 559, name: { en: 'Spider-Man 3', 'pt-BR': 'Homem-Aranha 3' }, studio: 'Sony Pictures', year: 2007, poster: '/qFmwhVUoUSXjkKRmca5yGDEXBIj.jpg' },
  { tmdb: 1930, name: { en: 'The Amazing Spider-Man', 'pt-BR': 'O Espetacular Homem-Aranha' }, studio: 'Sony Pictures', year: 2012, poster: '/3zbb5XD0hEA8IpAcUmv1J9Rej3B.jpg' },
  { tmdb: 102382, name: { en: 'The Amazing Spider-Man 2', 'pt-BR': 'O Espetacular Homem-Aranha 2: A Ameaça de Electro' }, studio: 'Sony Pictures', year: 2014, poster: '/bU7nTmvmy0h3VUP01v1T2imgH6N.jpg' },
  { tmdb: 324857, name: { en: 'Spider-Man: Into the Spider-Verse', 'pt-BR': 'Homem-Aranha no Aranhaverso' }, studio: 'Sony Pictures Animation', year: 2018, poster: '/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg' },
  { tmdb: 569094, name: { en: 'Spider-Man: Across the Spider-Verse', 'pt-BR': 'Homem-Aranha: Através do Aranhaverso' }, studio: 'Sony Pictures Animation', year: 2023, poster: '/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg' },
  { tmdb: 36657, name: { en: 'X-Men', 'pt-BR': 'X-Men: O Filme' }, studio: '20th Century Fox', year: 2000, poster: '/bRDAc4GogyS9ci3ow7UnInOcriN.jpg' },
  { tmdb: 127585, name: { en: 'X-Men: Days of Future Past', 'pt-BR': 'X-Men: Dias de um Futuro Esquecido' }, studio: '20th Century Fox', year: 2014, poster: '/tYfijzolzgoMOtegh1Y7j2Enorg.jpg' },
  { tmdb: 293660, name: { en: 'Deadpool', 'pt-BR': 'Deadpool' }, studio: '20th Century Fox', year: 2016, poster: '/3E53WEZJqP6aM84D8CckXx4pIHw.jpg' },
  { tmdb: 263115, name: { en: 'Logan', 'pt-BR': 'Logan' }, studio: '20th Century Fox', year: 2017, poster: '/fnbjcRDYn6YviCcePDnGdyAkYsB.jpg' },
  { tmdb: 383498, name: { en: 'Deadpool 2', 'pt-BR': 'Deadpool 2' }, studio: '20th Century Fox', year: 2018, poster: '/gyfPKfFYcVW54MoqhYlwwDDIfJR.jpg' },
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
  dek: {
    en: 'How one timeline became many, and the Earths the MCU visits.',
    'pt-BR': 'Como uma linha do tempo virou muitas, e as Terras que o MCU visita.',
  },
  promo: {
    en: 'Every way the story could have gone, and the six Earths the MCU visits, before Avengers: Doomsday.',
    'pt-BR': 'Cada caminho que a história poderia ter seguido, e as seis Terras que o MCU visita, antes de Vingadores: Doutor Destino.',
  },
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
    { earth: '616', note: { en: 'Earth-616. Every era runs here.', 'pt-BR': 'Terra-616. Todas as eras passam por aqui.' } },
    { earth: 'tva', note: { en: 'The TVA, outside the flow of time. Loki starts here.', 'pt-BR': 'A AVT, fora do fluxo do tempo. Loki começa aqui.' } },
    { earth: 'whatif', note: { en: 'Branches the Watcher observes, each from one change.', 'pt-BR': 'Ramificações que o Vigia observa, cada uma a partir de uma mudança.' } },
    { earth: '828', note: { en: 'The Fantastic Four’s Earth, met in Thunderbolts*.', 'pt-BR': 'A Terra do Quarteto Fantástico, vista em Thunderbolts*.' } },
    { earth: '10005', note: { en: 'The Fox X-Men’s Earth, in Deadpool & Wolverine.', 'pt-BR': 'A Terra dos X-Men da Fox, em Deadpool & Wolverine.' } },
    { earth: '86445', note: { en: 'Animated. Norman Osborn mentors Peter Parker.', 'pt-BR': 'Animada. Norman Osborn é o mentor de Peter Parker.' } },
    { earth: '838', visited: true, note: { en: 'Visited in Doctor Strange in the Multiverse of Madness.', 'pt-BR': 'Visitada em Doutor Estranho no Multiverso da Loucura.' } },
    { earth: '96283', visited: true, note: { en: 'Tobey Maguire’s Spider-Man, in No Way Home.', 'pt-BR': 'O Homem-Aranha de Tobey Maguire, em Sem Volta Para Casa.' } },
    { earth: '120703', visited: true, note: { en: 'Andrew Garfield’s Spider-Man, in the same film.', 'pt-BR': 'O Homem-Aranha de Andrew Garfield, no mesmo filme.' } },
  ],
  sagas: [
    { en: 'The Infinity Saga · Phases 1–3 · 2008–2019', 'pt-BR': 'A Saga do Infinito · Fases 1–3 · 2008–2019' },
    { en: 'The Multiverse Saga · Phases 4–6 · 2021–2027', 'pt-BR': 'A Saga do Multiverso · Fases 4–6 · 2021–2027' },
    { en: 'After Secret Wars · 2028 on', 'pt-BR': 'Depois de Guerras Secretas · 2028 em diante' },
  ],
  chapters: [
    {
      title: { en: 'One timeline, then many', 'pt-BR': 'Uma linha do tempo, depois muitas' },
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
        } },
        { aside: {
          title: { en: 'A note on numbers', 'pt-BR': 'Uma nota sobre os números' },
          body: {
            en: 'Marvel’s reference books long called the movie universe Earth-199999. Doctor Strange in the Multiverse of Madness names it Earth-616 on screen, so this explainer does too. Earths that are never numbered on screen keep the number Marvel’s reference material gives them.',
            'pt-BR': 'Os livros de referência da Marvel chamaram por muito tempo o universo dos filmes de Terra-199999. Doutor Estranho no Multiverso da Loucura o chama de Terra-616 na tela, e este explicativo também. As Terras que nunca recebem um número na tela ficam com o número que o material de referência da Marvel lhes dá.',
          },
        } },
      ],
    },
    {
      title: { en: 'Earths with films and shows of their own', 'pt-BR': 'Terras com filmes e séries próprios' },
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
          },
          {
            earth: '10005',
            studio: { en: '20th Century Fox, then Marvel Studios', 'pt-BR': '20th Century Fox, depois Marvel Studios' },
            blurb: {
              en: 'The Earth of Fox’s X-Men films, named on screen in Deadpool & Wolverine. A rogue TVA agent wants to speed up its end, and Wade Wilson goes as far as the Void to save it. In the Encore cut of Avengers: Endgame, a TVA screen shows red lines between it and Earth-1127.',
              'pt-BR': 'A Terra dos filmes dos X-Men da Fox, nomeada na tela em Deadpool & Wolverine. Um agente rebelde da AVT quer apressar o fim dela, e Wade Wilson vai até o Vazio para salvá-la. Na versão Encore de Vingadores: Ultimato, uma tela da AVT mostra linhas vermelhas entre ela e a Terra-1127.',
            },
            chars: ['deadpool', 'wolverine', 'happy', 'gambit'],
            posters: ['deadpool-3'],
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
          },
        ] },
      ],
    },
    {
      title: { en: 'Earths seen only in passing', 'pt-BR': 'Terras vistas só de passagem' },
      blocks: [
        { p: {
          en: 'Some Earths only turn up inside another Earth’s story. MCU characters spend part of a film there, or people from there come to the Sacred Timeline. One is only ever seen on a TVA screen. No film or show is set on them. A few more come from Marvel films made outside the MCU.',
          'pt-BR': 'Algumas Terras só aparecem dentro da história de outra Terra. Personagens do MCU passam parte de um filme nelas, ou pessoas de lá vêm para a Linha do Tempo Sagrada. Uma só é vista numa tela da AVT. Nenhum filme ou série se passa nelas. Algumas outras vêm de filmes da Marvel feitos fora do MCU.',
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
              },
              {
                earth: 'xmen', how: 'visited', seenIn: 'marvels', chars: ['monica', 'beast'],
                name: { en: 'An X-Men Earth, unnumbered', 'pt-BR': 'Uma Terra dos X-Men, sem número' },
                blurb: {
                  en: 'The Marvels ends here: Monica Rambeau wakes up on an Earth where the X-Men are real, beside Beast. The film doesn’t give it a number.',
                  'pt-BR': 'As Marvels termina aqui: Monica Rambeau acorda numa Terra onde os X-Men existem, ao lado do Fera. O filme não dá um número a ela.',
                },
              },
            ],
          },
          {
            title: { en: 'Visitors to the Sacred Timeline', 'pt-BR': 'Visitantes da Linha do Tempo Sagrada' },
            sub: { en: 'People from these Earths come to the Sacred Timeline. Their own Earth is never shown.', 'pt-BR': 'Pessoas destas Terras vêm para a Linha do Tempo Sagrada. A Terra delas nunca aparece.' },
            items: [
              {
                earth: '96283', how: 'visitors', seenIn: 'no-way-home', chars: ['peter-raimi'],
                blurb: {
                  en: 'Tobey Maguire’s Spider-Man. He crosses into No Way Home along with his old enemies Doctor Octopus, the Green Goblin and Sandman. His own trilogy is outside the MCU.',
                  'pt-BR': 'O Homem-Aranha de Tobey Maguire. Ele atravessa para Sem Volta Para Casa junto com seus velhos inimigos Doutor Octopus, Duende Verde e Homem-Areia. A trilogia dele está fora do MCU.',
                },
              },
              {
                earth: '120703', how: 'visitors', seenIn: 'no-way-home', chars: ['peter-webb'],
                blurb: {
                  en: 'Andrew Garfield’s Spider-Man, also pulled into No Way Home, with Electro and the Lizard. His two films are outside the MCU.',
                  'pt-BR': 'O Homem-Aranha de Andrew Garfield, também puxado para Sem Volta Para Casa, com Electro e o Lagarto. Os dois filmes dele estão fora do MCU.',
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
              },
            ],
          },
          {
            title: { en: 'Outside the MCU', 'pt-BR': 'Fora do MCU' },
            sub: { en: 'Mentioned for context. These films aren’t part of the MCU.', 'pt-BR': 'Citadas para contexto. Estes filmes não fazem parte do MCU.' },
            items: [
              {
                how: 'outside',
                name: { en: 'Earth-1610, Earth-65, Earth-928 and more', 'pt-BR': 'Terra-1610, Terra-65, Terra-928 e outras' },
                blurb: {
                  en: 'Miles Morales lives on Earth-1610, Gwen Stacy on Earth-65, and the Spider Society meets on Earth-928. It is a separate animated multiverse, outside the MCU, so this explainer only mentions it.',
                  'pt-BR': 'Miles Morales vive na Terra-1610, Gwen Stacy na Terra-65, e a Sociedade Aranha se reúne na Terra-928. É um multiverso animado à parte, fora do MCU, então este explicativo só o menciona.',
                },
              },
            ],
          },
        ] },
      ],
    },
    {
      title: { en: 'What counts as the MCU', 'pt-BR': 'O que conta como MCU' },
      blocks: [
        { p: {
          en: 'The MCU, the Marvel Cinematic Universe, is the shared story Marvel Studios began with Iron Man in 2008: the films and Disney+ shows that follow one continuity. Those are the 72 this explainer counts.',
          'pt-BR': 'O MCU, o Universo Cinematográfico Marvel, é a história compartilhada que a Marvel Studios começou com Homem de Ferro em 2008: os filmes e as séries do Disney+ que seguem uma só continuidade. São os 72 que este explicativo conta.',
        } },
        { p: {
          en: 'Marvel characters also star in films other studios made, each with its own continuity: Sony’s Spider-Man films with Tobey Maguire and Andrew Garfield, Fox’s X-Men films, and the animated Spider-Verse films. They aren’t part of the MCU, but the multiverse lets some of them in. No Way Home brings Sony’s Spider-Men across, and Deadpool & Wolverine is set on the Fox X-Men’s Earth.',
          'pt-BR': 'Personagens da Marvel também estrelam filmes feitos por outros estúdios, cada um com sua própria continuidade: os filmes do Homem-Aranha da Sony com Tobey Maguire e Andrew Garfield, os filmes dos X-Men da Fox e os filmes animados do Aranhaverso. Eles não fazem parte do MCU, mas o multiverso deixa alguns entrarem. Sem Volta Para Casa traz os Homens-Aranha da Sony, e Deadpool & Wolverine se passa na Terra dos X-Men da Fox.',
        } },
        { outside: OUTSIDE_MCU },
      ],
    },
    {
      title: { en: 'Where to start', 'pt-BR': 'Por onde começar' },
      blocks: [
        { p: {
          en: 'Four films and shows take you into the Multiverse. Watch them in this order and the rest of the era makes sense.',
          'pt-BR': 'Quatro filmes e séries levam você para dentro do Multiverso. Assista nesta ordem e o resto da era faz sentido.',
        } },
        { stops: [
          { title: 'loki-s1', why: { en: 'Where the timeline branches.', 'pt-BR': 'Onde a linha do tempo se ramifica.' } },
          { title: 'what-if', why: { en: 'The branches, one moment at a time.', 'pt-BR': 'As ramificações, um momento de cada vez.' } },
          { title: 'no-way-home', why: { en: 'Two other Spider-Men come to visit.', 'pt-BR': 'Dois outros Homens-Aranha vêm visitar.' } },
          { title: 'multiverse-madness', why: { en: 'Strange walks into Earth-838.', 'pt-BR': 'Estranho entra na Terra-838.' } },
        ] },
      ],
    },
  ],
};

/** Every explainer, newest first. One today; the Guides page lists them all. */
export const EXPLAINERS: Explainer[] = [MULTIVERSE];

export const explainerById = (id: string) => EXPLAINERS.find((e) => e.id === id) || null;

/** The Explainer promo (B2) takes the Guides hero slot when this is on. Off
 *  until a few weeks after Avengers: Doomsday (Andre, 2026-12-14: "let's
 *  build it, but not use it right now"). */
export const EXPLAINER_PROMO: { on: boolean; id: string } = { on: false, id: 'multiverse-explained' };
