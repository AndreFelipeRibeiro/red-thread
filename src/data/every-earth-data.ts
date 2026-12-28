// Every Earth in Marvel's films and series (Notion "Every Earth", V7 Batch 6):
// the explainer's words and the shapes only it uses. The board is "Every Earth
// · Round 2" in Explorations, approved by Andre on 2026-12-23 ("Designs
// approved"); its English is the board's, word for word. The Portuguese is ours
// and waits for Andre's review.
//
// Plain data, no React and no window, like explainers-data.ts, which lists it:
// the build's page text (share-card/explainer-pages.ts) reads the same words.
// The page is drawn by src/app/explainer-earths.tsx.
//
// First watch: every text, fact and poster that gives a title away says which
// (`spoils`). Until those are Seen its `first` version stands in, and a piece
// with none stays out. A whole piece waits on `needs`; the `held` rows say what
// is waiting, and for which title. Earth-1438 (`fold`) is stricter: it waits
// for Avengers: Doomsday to be Seen in Rewatching too, or for its own "Show it"
// (Andre, 2026-12-23: "Yes, add it folded", "Yes, add the button").
//
// Numbers typed here (99, 89, ten, six, and the "more than 40" in the intro)
// are checked against the catalog by qa/test-everyearth.js.

import type { Explainer, Loc } from './explainers-data';

const t = (en: string, pt: string): Loc => ({ en, 'pt-BR': pt });
const same = (s: string): Loc => ({ en: s, 'pt-BR': s });

/** Where an Earth's number comes from. */
export type NumberKind = 'screen' | 'makers' | 'books' | 'none';

/** A row of an Earth's facts. With `spoils`, `first` stands in for `v` in
 *  First watch, or the row stays out. `chars` are the people in it who have a
 *  Character panel, by the words that name them. */
export type EarthFact = {
  k: 'lives' | 'works' | 'out' | 'see' | 'meets' | 'number';
  v: Loc; first?: Loc; spoils?: string[];
  chars?: { id: string; name: Loc }[];
};

/** An Earth (or a place that isn't one) with an entry of its own. */
export type EarthPlace = {
  /** Its anchor, ex-earth-<id>. */
  id: string;
  /** wide: a picture across the page, the facts beside the text. split: the
   *  picture beside everything. card: one of two or three in a row. line: a
   *  year, for the other studios' timeline. */
  look: 'wide' | 'split' | 'card' | 'line';
  /** split: the picture sits on the right. */
  right?: true;
  /** reality.<id>, for the Reality tag. */
  earth?: string;
  /** Drawn large over the picture (wide, card). */
  number?: string;
  /** The heading; under the number where there is one. */
  name?: Loc;
  /** line: whose Earth it is, under the number. */
  whose?: Loc;
  year?: number;
  kind: NumberKind;
  /** In the list of chapters: its number, or its name where it has none. */
  short: { n: Loc; name?: Loc };
  /** A file in src/assets/earths/, and where to keep it when it's cropped. */
  picture?: string;
  focus?: string;
  /** A Video Snippet in place of the picture. */
  clip?: string;
  caption?: Loc;
  text: Loc;
  textFirst?: Loc;
  spoils: string[];
  facts: EarthFact[];
  /** Catalog and outside ids; one that gives a title away says so. */
  posters: (string | { id: string; spoils: string[] })[];
  /** "+57 more" after them: how many this Earth has in all. `catalog` counts
   *  the Earth's titles. */
  of?: 'catalog' | number;
};

/** A stand-alone Earth: one line and a poster. */
export type EarthRow = { n: Loc; kind: NumberKind; text: Loc; film: Loc; poster: string };

/** One of the ways across, beside its clip. */
export type EarthWay = { id: string; title: Loc; text: Loc; from: { title: string; label: Loc }; clip: string; needs: string[] };

/** A group in "Does everyone have a variant?". */
export type VariantGroup = { id: string; title: Loc; picture: string; focus?: string; text: Loc; textFirst?: Loc; spoils: string[]; needs?: string[] };

/** What First watch is still holding back: a name, a line, and the titles. */
export type HeldRow = { name: Loc; note: Loc; needs: string[] };

/** The blocks only this layout draws (ExplainerBlock, explainers-data.ts). */
export type EarthsBlock =
  | { read: { full: Loc; first?: Loc; spoils: string[] }[] }
  | { numberKey: { lead: Loc; rows: { kind: NumberKind; text: Loc }[] } }
  | { places: EarthPlace[]; needs?: string[] }
  | { ways: EarthWay[] }
  /** A card with a picture on the left (Incursion). */
  | { callout: { title: Loc; text: Loc; strong?: Loc; picture: string; focus?: string }; needs: string[] }
  | { variants: VariantGroup[] }
  /** Text on the left, a clip on the right (The fall through the universes). */
  | { moment: { title: Loc; text: Loc[]; clip: string; caption: Loc }; needs: string[] }
  | { wideStill: string }
  | { rows: { title: Loc; items: EarthRow[] }[] }
  | { heldRows: HeldRow[] }
  /** Earth-1438: folded until `until` is Seen, in both modes. */
  | { fold: EarthPlace; until: string; from: Loc; note: Loc; noteFirst: Loc };

/** The hero's six pictures. */
export type EarthTile = { id: string; earth: string; n: string; word?: true; name: Loc; picture: string; focus: string };

/** The line in a character's preview card, by character id: who they are on
 *  this page, spoiling nothing past the name itself. Only characters with a
 *  Character panel get a preview. */
export const EARTH_PREVIEWS: Record<string, Loc> = {
  mobius: t('Hunts variants for the TVA', 'Caça variantes para a AVT'),
  'captain-carter': t('Peggy Carter with the super-soldier serum', 'Peggy Carter com o soro do supersoldado'),
  watcher: t('Observes every branch', 'Observa todas as ramificações'),
  reed: t('Leads the Fantastic Four', 'Lidera o Quarteto Fantástico'),
  sue: t('Founded the Future Foundation', 'Fundou a Fundação Futuro'),
  johnny: t('The Human Torch', 'O Tocha Humana'),
  ben: t('The Thing', 'O Coisa'),
  deadpool: t('A mercenary who talks to the audience', 'Um mercenário que fala com o público'),
  xavier: t('Founded the X-Men', 'Fundou os X-Men'),
  magneto: t('Controls metal', 'Controla metais'),
  beast: t('A scientist and an X-Man', 'Cientista e membro dos X-Men'),
  'peter-raimi': t('The Spider-Man of Sam Raimi’s films', 'O Homem-Aranha dos filmes de Sam Raimi'),
  'peter-webb': t('The Spider-Man of The Amazing Spider-Man', 'O Homem-Aranha de O Espetacular Homem-Aranha'),
};

export const EARTH_TILES: EarthTile[] = [
  { id: '616', earth: '616', n: '616', name: t('The Sacred Timeline', 'A Linha do Tempo Sagrada'), picture: '616-tile.webp', focus: '38% 50%' },
  { id: 'tva', earth: 'tva', n: 'TVA', name: t('Outside time', 'Fora do tempo'), picture: 'tva-tile.webp', focus: '50% 50%' },
  { id: 'whatif', earth: 'whatif', n: 'What If…?', word: true, name: t('The branches', 'As ramificações'), picture: 'whatif-tile.webp', focus: '68% 50%' },
  { id: '828', earth: '828', n: '828', name: t('The Fantastic Four', 'O Quarteto Fantástico'), picture: '828-tile.webp', focus: '59% 50%' },
  { id: '10005', earth: '10005', n: '10005', name: t('Fox’s X-Men', 'Os X-Men da Fox'), picture: '10005-tile.webp', focus: '38% 50%' },
  { id: '86445', earth: '86445', n: '86445', name: t('Friendly Neighborhood', 'Amigão da Vizinhança'), picture: '86445-tile.webp', focus: '50% 50%' },
];

/** The card of an Earth outside those six (earth-card.tsx). They are only
 *  linked where the text about them is open. */
export const EARTH_CARDS: Record<string, { line: Loc; picture: string; focus: string }> = {
  '838': { line: t('Home of the Illuminati', 'Lar dos Illuminati'), picture: '838.jpg', focus: '50% 50%' },
  '1127': { line: t('Seen on a TVA screen', 'Vista em uma tela da AVT'), picture: '1127.jpg', focus: '50% 50%' },
  '96283': { line: t('Sam Raimi’s Spider-Man films', 'Os filmes do Homem-Aranha de Sam Raimi'), picture: '96283.jpg', focus: '50% 50%' },
  '120703': { line: t('The Amazing Spider-Man films', 'Os filmes O Espetacular Homem-Aranha'), picture: '120703.jpg', focus: '50% 50%' },
};

const MOM = 'multiverse-madness';
const NWH = 'no-way-home';
const DPW = 'deadpool-3';

const REFERENCE = t('From Marvel’s reference books', 'Dos livros de referência da Marvel');
const NOT_SAID = t('Not said on screen. It comes from fan-run lists of Marvel’s Earths', 'Não é dito na tela. Vem de listas de Terras da Marvel mantidas por fãs');
const FROM_THERE = t('From the comics, where this world comes from', 'Dos quadrinhos, de onde vem esse mundo');
const IN_BOTH = t('Into the Spider-Verse and Across the Spider-Verse', 'Homem-Aranha no Aranhaverso e Homem-Aranha: Através do Aranhaverso');
const IN_ACROSS = t('Across the Spider-Verse', 'Homem-Aranha: Através do Aranhaverso');
const ONE_WAY = t('One more way', 'Mais um caminho');
const N = (n: string): Loc => t('Earth-' + n, 'Terra-' + n);

export const EVERY_EARTH: Explainer = {
  id: 'marvels-earths',
  layout: 'earths',
  published: '2026-12-25',
  minutes: 19,
  // Was "Every Earth in Marvel's films and series" until Andre renamed it on
  // 2026-12-25; the code and the tickets still call it Every Earth.
  title: t('A comprehensive guide to Marvel’s Earths', 'Um guia completo das Terras da Marvel'),
  findAs: ['Every Earth', 'All Earths', 'A guide to Marvel’s Earths', 'Todas as Terras', 'Um guia das Terras da Marvel'],
  intro: t(
    'The MCU follows six Earths, visits a few more, and hears about others along the way. Marvel films from other studios have Earths of their own too. This page covers more than 40 of them: what’s different there, who lives there, where to see it, and where its number comes from.',
    'O MCU acompanha seis Terras, visita mais algumas e ouve falar de outras pelo caminho. Os filmes da Marvel de outros estúdios também têm Terras próprias. Esta página reúne mais de 40 delas: o que há de diferente em cada uma, quem vive lá, onde ver e de onde vem o número.',
  ),
  introSpoils: [],
  dek: t(
    'Marvel’s numbered Earths, inside the MCU and outside it, and where each number comes from.',
    'As Terras numeradas da Marvel, dentro e fora do MCU, e de onde vem cada número.',
  ),
  dekSpoils: [],
  promo: t(
    'More than 40 Earths, inside the MCU and outside it: who lives there, where to see them, and where each number comes from.',
    'Mais de 40 Terras, dentro e fora do MCU: quem vive lá, onde ver e de onde vem cada número.',
  ),
  promoSpoils: [],
  // The Spoilers card names these; the rest of what the page gives away is
  // named once these are Seen.
  notice: ['loki-s1', NWH, MOM, DPW],
  // The posters on its small cards and in search: colors that don't run into
  // each other, none with a pale edge (Andre, 2026-12-23: "Those are blending
  // in"; First Steps' white border "doesn't work very well").
  art: ['logan', 'into-the-spider-verse', 'avengers'],
  // The tile is one Earth: Earth-828's skyline, from First Steps' promo art
  // (Andre, 2026-12-23: "B, one Earth"). The still's credit lines are cropped out.
  pictures: {
    cover: 'earths-cover.jpg', coverFirst: 'earths-cover.jpg',
    card: ['logan', 'into-the-spider-verse', 'avengers'],
    cardFirst: ['logan', 'into-the-spider-verse', 'avengers'],
    spoils: [],
  },
  index: [
    { earth: '616', poster: 'avengers' },
    { earth: 'tva', poster: 'loki-s1' },
    { earth: 'whatif', poster: 'what-if' },
    { earth: '828', poster: 'fantastic-four' },
    { earth: '10005', poster: DPW },
    { earth: '86445', poster: 'friendly-spidey' },
  ],
  spineNotes: [],
  sagas: [],
  chapters: [
    // ---- 1 -----------------------------------------------------------------
    {
      title: t('What makes an Earth different', 'O que torna uma Terra diferente'),
      short: t('What’s different', 'O que muda'),
      spoils: [],
      blocks: [
        { read: [
          { spoils: [], full: t(
            'In Marvel’s stories, “Earth” is short for a whole universe. Earth-616 is the planet and everything around it, out to other galaxies, with planets and people of their own. Two Earths can have the same people in them and still turn out differently, because something happened another way. On one, Peter Parker’s mentor is Tony Stark. On another, it’s Norman Osborn.',
            'Nas histórias da Marvel, “Terra” é um jeito curto de dizer um universo inteiro. A Terra-616 é o planeta e tudo ao redor dele, até outras galáxias, com planetas e povos próprios. Duas Terras podem ter as mesmas pessoas e ainda assim ser diferentes, porque alguma coisa aconteceu de outro jeito. Em uma, o mentor de Peter Parker é Tony Stark. Em outra, é Norman Osborn.',
          ) },
          { spoils: [], full: t(
            'How different they are can depend on when they split. If two timelines parted last year, everything before that happened on both. If they parted centuries ago, far more has had time to change. Some Earths may have no shared past at all, and the films don’t always say.',
            'O tamanho da diferença pode depender de quando elas se separaram. Se duas linhas do tempo se separaram no ano passado, tudo o que veio antes aconteceu nas duas. Se foi há séculos, muito mais coisa teve tempo de mudar. Algumas Terras talvez nem tenham um passado em comum, e os filmes nem sempre dizem.',
          ) },
          { spoils: ['far-from-home'], full: t(
            'The numbers come from the comics. Marvel first printed “Earth-616” in 1983, in a Captain Britain story, as the name of its main comics universe. The MCU uses the same number for its own main Earth. It’s written on a chalkboard in Thor: The Dark World, and Mysterio is the first to say it aloud, in Spider-Man: Far From Home. He was lying about where he came from, but the number was right. In Doctor Strange in the Multiverse of Madness, people on another Earth use it too.',
            'Os números vêm dos quadrinhos. A Marvel publicou “Earth-616” pela primeira vez em 1983, numa história do Capitão Britânia, como nome do seu universo principal nos quadrinhos. O MCU usa o mesmo número para a sua própria Terra principal. Ele aparece escrito num quadro-negro em Thor: O Mundo Sombrio, e Mysterio é o primeiro a dizê-lo em voz alta, em Homem-Aranha: Longe de Casa. Ele mentia sobre de onde vinha, mas o número estava certo. Em Doutor Estranho no Multiverso da Loucura, pessoas de outra Terra também o usam.',
          ), first: t(
            'The numbers come from the comics. Marvel first printed “Earth-616” in 1983, in a Captain Britain story, as the name of its main comics universe. The MCU uses the same number for its own main Earth. It’s written on a chalkboard in Thor: The Dark World, and Mysterio is the first to say it aloud, in Spider-Man: Far From Home. In Doctor Strange in the Multiverse of Madness, people on another Earth use it too.',
            'Os números vêm dos quadrinhos. A Marvel publicou “Earth-616” pela primeira vez em 1983, numa história do Capitão Britânia, como nome do seu universo principal nos quadrinhos. O MCU usa o mesmo número para a sua própria Terra principal. Ele aparece escrito num quadro-negro em Thor: O Mundo Sombrio, e Mysterio é o primeiro a dizê-lo em voz alta, em Homem-Aranha: Longe de Casa. Em Doutor Estranho no Multiverso da Loucura, pessoas de outra Terra também o usam.',
          ) },
        ] },
        { numberKey: {
          lead: t('Not every number comes from a film, though. Each Earth on this page says where its number comes from:', 'Mas nem todo número vem de um filme. Cada Terra desta página diz de onde vem o seu:'),
          rows: [
            { kind: 'screen', text: t('Somebody says it, or it’s written in the picture.', 'Alguém diz, ou está escrito na imagem.') },
            { kind: 'makers', text: t('They gave it outside the film.', 'Foi dado por quem fez o filme, fora dele.') },
            { kind: 'books', text: t('Marvel’s comics, handbooks and reference lists number many films that never number themselves. Fans use these numbers too.', 'Os quadrinhos, manuais e listas de referência da Marvel numeram muitos filmes que nunca se numeram. Os fãs também usam esses números.') },
            { kind: 'none', text: t('Nobody has given it one that stuck.', 'Ninguém deu um que tenha pegado.') },
          ],
        } },
        { quote: t('A number is only a label. What makes an Earth is who lives there, and what happened differently.', 'Um número é só uma etiqueta. O que faz uma Terra é quem vive nela e o que aconteceu de diferente.') },
        { aside: {
          title: t('One Earth, two numbers', 'Uma Terra, dois números'),
          body: t(
            'Marvel’s 2008 handbook called the films’ universe Earth-199999, to keep it apart from the comics’ 616. The films went with Earth-616, so this page does too. The old number isn’t gone: in Spider-Man: Across the Spider-Verse, Miguel O’Hara complains about Doctor Strange and a certain Spider-Man “back on Earth-199999”.',
            'O manual da Marvel de 2008 chamou o universo dos filmes de Terra-199999, para separá-lo do 616 dos quadrinhos. Os filmes ficaram com Terra-616, e esta página também. O número antigo não sumiu: em Homem-Aranha: Através do Aranhaverso, Miguel O’Hara reclama do Doutor Estranho e de um certo Homem-Aranha “lá na Terra-199999”.',
          ),
        } },
        { aside: {
          title: t('The Earth that wasn’t real', 'A Terra que não existia'),
          body: t('In Far From Home, Mysterio says he comes from Earth-833. He made it up, along with the rest of his story.', 'Em Longe de Casa, Mysterio diz que vem da Terra-833. Ele inventou isso, junto com o resto da história.'),
        }, spoils: ['far-from-home'], needs: ['far-from-home'] },
        { heldRows: [
          { name: t('One more Earth', 'Mais uma Terra'), note: t('Shown here once you’ve seen Spider-Man: Far From Home.', 'Aparece aqui depois que você assistir a Homem-Aranha: Longe de Casa.'), needs: ['far-from-home'] },
        ] },
      ],
    },
    // ---- 2 -----------------------------------------------------------------
    {
      title: t('The six Earths the MCU follows', 'As seis Terras que o MCU acompanha'),
      short: t('The six Earths', 'As seis Terras'),
      spoils: [],
      blocks: [
        { read: [{ spoils: [], full: t(
          'The MCU’s 99 titles, released and coming, are set on six Earths. Eighty-nine of them happen on one, the Sacred Timeline. The other five share the remaining ten.',
          'Os 99 títulos do MCU, lançados e por vir, se passam em seis Terras. Oitenta e nove acontecem em uma só, a Linha do Tempo Sagrada. As outras cinco dividem os dez restantes.',
        ) }] },
        { places: [
          {
            id: '616', look: 'wide', earth: '616', number: '616', name: t('The Sacred Timeline', 'A Linha do Tempo Sagrada'), kind: 'screen',
            short: { n: same('616'), name: t('The Sacred Timeline', 'A Linha do Tempo Sagrada') },
            picture: '616.jpg', focus: '50% 30%',
            spoils: ['infinity-war', 'endgame', 'loki-s1'],
            text: t(
              'This is the Earth all the others get compared to. Tony Stark builds his armor here, the Avengers form here, and half of all life disappears here for five years. The TVA calls it the Sacred Timeline, and for a long time it allows no other.',
              'É com esta Terra que todas as outras são comparadas. É aqui que Tony Stark constrói sua armadura, que os Vingadores se formam e que metade de toda a vida desaparece por cinco anos. A AVT a chama de Linha do Tempo Sagrada, e por muito tempo não permite nenhuma outra.',
            ),
            textFirst: t(
              'This is the Earth all the others get compared to. Tony Stark builds his armor here and the Avengers form here. The TVA, an agency that polices time, calls it the Sacred Timeline.',
              'É com esta Terra que todas as outras são comparadas. É aqui que Tony Stark constrói sua armadura e que os Vingadores se formam. A AVT, uma agência que policia o tempo, a chama de Linha do Tempo Sagrada.',
            ),
            facts: [
              { k: 'lives', v: t('Nearly everyone you know from the MCU', 'Quase todo mundo que você conhece do MCU') },
              { k: 'see', v: t('89 titles, starting with Iron Man', '89 títulos, a começar por Homem de Ferro') },
              { k: 'number', v: t('Said on screen in Far From Home and Multiverse of Madness', 'Dito na tela em Longe de Casa e Multiverso da Loucura') },
            ],
            posters: ['iron-man', 'avengers', 'civil-war', 'black-panther', 'endgame'], of: 'catalog',
          },
          {
            id: 'tva', look: 'split', earth: 'tva', name: t('The TVA', 'A AVT'), kind: 'none',
            short: { n: t('TVA', 'AVT'), name: t('Outside time', 'Fora do tempo') },
            picture: 'tva.jpg', focus: '50% 50%',
            spoils: ['loki-s1'],
            text: t(
              'This one isn’t an Earth. The Time Variance Authority works from outside the flow of time, where it watched the Sacred Timeline and pruned whatever strayed from it. Then Loki’s first season ends with the timeline breaking open, and one line becomes many. Every other Earth in the MCU’s story comes into reach after that.',
              'Esta não é uma Terra. A Autoridade de Variância Temporal trabalha fora do fluxo do tempo, de onde vigiava a Linha do Tempo Sagrada e podava tudo o que se desviava dela. A primeira temporada de Loki termina com a linha do tempo se rompendo, e uma linha vira muitas. Depois disso, todas as outras Terras da história do MCU ficam ao alcance.',
            ),
            textFirst: t(
              'This one isn’t an Earth. The Time Variance Authority works from outside the flow of time, where it watches the Sacred Timeline and prunes whatever strays from it.',
              'Esta não é uma Terra. A Autoridade de Variância Temporal trabalha fora do fluxo do tempo, de onde vigia a Linha do Tempo Sagrada e poda tudo o que se desvia dela.',
            ),
            facts: [
              { k: 'works', v: same('Mobius, Ravonna Renslayer, Miss Minutes'), chars: [{ id: 'mobius', name: same('Mobius') }] },
              { k: 'see', v: t('Both seasons of Loki, and Deadpool & Wolverine', 'As duas temporadas de Loki, e Deadpool & Wolverine'), first: t('Both seasons of Loki', 'As duas temporadas de Loki'), spoils: [DPW] },
            ],
            posters: ['loki-s1', 'loki-s2', { id: DPW, spoils: [DPW] }],
          },
          {
            id: 'whatif', look: 'split', right: true, earth: 'whatif', name: same('What If…?'), kind: 'none',
            short: { n: same('What If…?'), name: t('The branches', 'As ramificações') },
            picture: 'whatif.jpg', focus: '60% 50%',
            spoils: [],
            text: t(
              'This is many Earths, not one. Each episode takes a moment you know and changes it. Peggy Carter gets the super-soldier serum. T’Challa grows up in space and becomes Star-Lord. A virus turns the Avengers into zombies. The Tesseract lands in North America before colonization, and a young Mohawk woman named Kahhori is changed by it.',
              'São muitas Terras, não uma. Cada episódio pega um momento que você conhece e o muda. Peggy Carter recebe o soro do supersoldado. T’Challa cresce no espaço e vira o Senhor das Estrelas. Um vírus transforma os Vingadores em zumbis. O Tesseract cai na América do Norte antes da colonização, e uma jovem mohawk chamada Kahhori é transformada por ele.',
            ),
            facts: [
              { k: 'lives', v: t('Captain Carter, Kahhori, the Peter Parker who fights zombies, and the Watcher, who sees them all', 'A Capitã Carter, Kahhori, o Peter Parker que enfrenta zumbis e o Vigia, que vê todos eles'),
                chars: [{ id: 'captain-carter', name: t('Captain Carter', 'Capitã Carter') }, { id: 'watcher', name: t('the Watcher', 'o Vigia') }] },
              { k: 'see', v: t('Three seasons of What If…?, and Marvel Zombies', 'Três temporadas de What If…?, e Marvel Zumbis') },
              { k: 'number', v: t('None. Each branch is its own Earth, and the show doesn’t number them', 'Nenhum. Cada ramificação é uma Terra, e a série não as numera') },
            ],
            posters: ['what-if', 'what-if-s2', 'what-if-s3', 'marvel-zombies'],
          },
          {
            id: '828', look: 'wide', earth: '828', number: '828', kind: 'screen',
            short: { n: same('828'), name: t('The Fantastic Four', 'O Quarteto Fantástico') },
            picture: '828.jpg', focus: '50% 40%',
            spoils: ['fantastic-four'],
            text: t(
              'It’s 1964, but cars fly and the family next door has a robot. The Fantastic Four are the most famous people on the planet, and people everywhere look up to them. Sue Storm’s Future Foundation has helped bring peace to much of the world. So when Galactus comes to eat the planet, the whole planet works on Reed Richards’s plan to move it out of his way.',
              'É 1964, mas os carros voam e a família ao lado tem um robô. O Quarteto Fantástico é o grupo mais famoso do planeta, e gente de toda parte o admira. A Fundação Futuro, de Sue Storm, ajudou a levar paz a boa parte do mundo. Por isso, quando Galactus vem devorar o planeta, o planeta inteiro trabalha no plano de Reed Richards para tirá-lo do caminho.',
            ),
            textFirst: t(
              'It’s 1964, but cars fly and the family next door has a robot. The Fantastic Four are the most famous people on the planet, and people everywhere look up to them. Sue Storm’s Future Foundation has helped bring peace to much of the world.',
              'É 1964, mas os carros voam e a família ao lado tem um robô. O Quarteto Fantástico é o grupo mais famoso do planeta, e gente de toda parte o admira. A Fundação Futuro, de Sue Storm, ajudou a levar paz a boa parte do mundo.',
            ),
            facts: [
              { k: 'lives', v: same('Reed Richards, Sue Storm, Johnny Storm, Ben Grimm'),
                chars: [{ id: 'reed', name: same('Reed Richards') }, { id: 'sue', name: same('Sue Storm') }, { id: 'johnny', name: same('Johnny Storm') }, { id: 'ben', name: same('Ben Grimm') }] },
              { k: 'see', v: t('The Fantastic Four: First Steps. Their ship also reaches Earth-616 after the credits of Thunderbolts*', 'Quarteto Fantástico: Primeiros Passos. A nave deles também chega à Terra-616 depois dos créditos de *Os Novos Vingadores'),
                first: t('The Fantastic Four: First Steps', 'Quarteto Fantástico: Primeiros Passos'), spoils: ['thunderbolts'] },
              { k: 'number', v: t('On screen at the end of First Steps. It’s a birthday: Jack Kirby, who created the team with Stan Lee, was born on August 28', 'Na tela no fim de Primeiros Passos. É um aniversário: Jack Kirby, que criou a equipe com Stan Lee, nasceu em 28 de agosto (8/28, em inglês)') },
            ],
            posters: ['fantastic-four', { id: 'thunderbolts', spoils: ['thunderbolts'] }],
          },
          {
            id: '10005', look: 'wide', earth: '10005', number: '10005', kind: 'screen',
            short: { n: same('10005'), name: t('Fox’s X-Men', 'Os X-Men da Fox') },
            picture: '10005.jpg', focus: '50% 30%',
            spoils: [DPW],
            text: t(
              'This is the Earth of Fox’s X-Men films, where everyone knows about mutants and many people fear them. Wade Wilson lives here too. In Deadpool & Wolverine, the TVA tells him his world is dying. Every universe has an anchor being, someone it can’t go on without. This one’s was Logan, and he’s dead.',
              'Esta é a Terra dos filmes dos X-Men da Fox, onde todos sabem dos mutantes e muita gente tem medo deles. Wade Wilson também vive aqui. Em Deadpool & Wolverine, a AVT conta a ele que seu mundo está morrendo. Todo universo tem um ser âncora, alguém sem quem ele não consegue continuar. O deste era Logan, e ele está morto.',
            ),
            textFirst: t(
              'This is the Earth of Fox’s X-Men films, where everyone knows about mutants and many people fear them. Wade Wilson lives here too, and in Deadpool & Wolverine the TVA comes for him.',
              'Esta é a Terra dos filmes dos X-Men da Fox, onde todos sabem dos mutantes e muita gente tem medo deles. Wade Wilson também vive aqui, e em Deadpool & Wolverine a AVT vai atrás dele.',
            ),
            facts: [
              { k: 'lives', v: t('Deadpool, Professor X, Magneto, and the rest of Fox’s X-Men', 'Deadpool, Professor X, Magneto e os outros X-Men da Fox'),
                chars: [{ id: 'deadpool', name: same('Deadpool') }, { id: 'xavier', name: same('Professor X') }, { id: 'magneto', name: same('Magneto') }] },
              { k: 'see', v: t('Deadpool & Wolverine. Before that, 13 Fox films, from X-Men (2000) to The New Mutants (2020)', 'Deadpool & Wolverine. Antes dele, 13 filmes da Fox, de X-Men: O Filme (2000) a Os Novos Mutantes (2020)') },
              { k: 'number', v: t('Said on screen in Deadpool & Wolverine. Marvel’s 2008 handbook had it first', 'Dito na tela em Deadpool & Wolverine. O manual da Marvel de 2008 o usou primeiro') },
            ],
            // Deadpool & Wolverine and the 13 Fox films.
            posters: [DPW, 'x-men-2000', 'x-men-days-of-future-past', 'deadpool-2016', 'logan'], of: 14,
          },
        ] },
        { aside: {
          title: t('One Earth or three?', 'Uma Terra ou três?'),
          body: t(
            'Fox’s X-Men films don’t always agree with each other, so the Marvel Database, a fan-run wiki, splits them into three Earths: 41578 for the first trilogy, 10005 from Days of Future Past on, and 17315 for Logan. Deadpool & Wolverine calls Fox’s world Earth-10005, so this page keeps them together.',
            'Os filmes dos X-Men da Fox nem sempre concordam entre si, então o Marvel Database, uma wiki de fãs, os divide em três Terras: 41578 para a primeira trilogia, 10005 a partir de Dias de um Futuro Esquecido e 17315 para Logan. Deadpool & Wolverine chama o mundo da Fox de Terra-10005, então esta página os mantém juntos.',
          ),
        }, spoils: [DPW], needs: [DPW] },
        { heldRows: [
          { name: t('One Earth or three?', 'Uma Terra ou três?'), note: t('Shown here once you’ve seen Deadpool & Wolverine.', 'Aparece aqui depois que você assistir a Deadpool & Wolverine.'), needs: [DPW] },
        ] },
        { places: [
          {
            id: '86445', look: 'split', earth: '86445', name: N('86445'), kind: 'books',
            short: { n: same('86445'), name: t('Friendly Neighborhood', 'Amigão da Vizinhança') },
            picture: '86445.jpg', focus: '80% 50%',
            spoils: [NWH],
            text: t(
              'Peter Parker gets his powers, and it isn’t Tony Stark who finds him. It’s Norman Osborn, who offers him an internship at Oscorp and becomes his mentor. If you know who Osborn is on other Earths, you’ll spend the whole show waiting for it to go wrong.',
              'Peter Parker ganha seus poderes, e não é Tony Stark quem o encontra. É Norman Osborn, que lhe oferece um estágio na Oscorp e vira seu mentor. Se você sabe quem Osborn é em outras Terras, vai passar a série inteira esperando dar errado.',
            ),
            textFirst: t(
              'Peter Parker gets his powers, and it isn’t Tony Stark who finds him. It’s Norman Osborn, who offers him an internship at Oscorp and becomes his mentor.',
              'Peter Parker ganha seus poderes, e não é Tony Stark quem o encontra. É Norman Osborn, que lhe oferece um estágio na Oscorp e vira seu mentor.',
            ),
            facts: [
              { k: 'lives', v: same('Peter Parker, Norman Osborn, Nico Minoru, Lonnie Lincoln') },
              { k: 'see', v: t('Your Friendly Neighborhood Spider-Man, an animated series. Season 1 came out in 2025, and season 2 starts January 13, 2027', 'Seu Amigão da Vizinhança: Homem-Aranha, uma série animada. A primeira temporada saiu em 2025, e a segunda estreia em 13 de janeiro de 2027') },
              { k: 'number', v: NOT_SAID },
            ],
            posters: ['friendly-spidey', 'friendly-spidey-s2'],
          },
        ] },
      ],
    },
    // ---- 3 -----------------------------------------------------------------
    {
      title: t('How people get from one Earth to another', 'Como se vai de uma Terra a outra'),
      short: t('Getting across', 'A travessia'),
      spoils: [],
      blocks: [
        { read: [{ spoils: [MOM, NWH, 'loki-s1', 'thunderbolts'], full: t(
          'Most people never leave the Earth they’re born on. The MCU has shown a few ways to do it.',
          'A maioria das pessoas nunca sai da Terra em que nasceu. O MCU já mostrou alguns jeitos de fazer isso.',
        ), first: t(
          'Most people never leave the Earth they’re born on. The MCU has shown a few ways to do it, and each one opens here once you’ve seen its film.',
          'A maioria das pessoas nunca sai da Terra em que nasceu. O MCU já mostrou alguns jeitos de fazer isso, e cada um se abre aqui depois que você assistir ao filme dele.',
        ) }] },
        { ways: [
          { id: 'power', title: t('A power', 'Um poder'), clip: 'earths-power', needs: [MOM],
            text: t('America Chavez opens doors between universes. When she meets Doctor Strange, she has already been to 72 of them.', 'America Chavez abre portas entre universos. Quando conhece o Doutor Estranho, ela já passou por 72 deles.'),
            from: { title: MOM, label: t('Doctor Strange in the Multiverse of Madness', 'Doutor Estranho no Multiverso da Loucura') } },
          { id: 'spell', title: t('A spell', 'Um feitiço'), clip: 'earths-spell', needs: [NWH],
            text: t('In Spider-Man: No Way Home, Doctor Strange tries to make the world forget that Peter Parker is Spider-Man. The spell goes wrong, and people from other Earths who know Peter’s secret start arriving.', 'Em Homem-Aranha: Sem Volta para Casa, o Doutor Estranho tenta fazer o mundo esquecer que Peter Parker é o Homem-Aranha. O feitiço dá errado, e começam a chegar pessoas de outras Terras que conhecem o segredo de Peter.'),
            from: { title: NWH, label: t('Spider-Man: No Way Home', 'Homem-Aranha: Sem Volta para Casa') } },
          { id: 'device', title: t('A device', 'Um aparelho'), clip: 'earths-device', needs: ['loki-s1'],
            text: t('TVA agents carry TemPads, which open doors to other times and timelines.', 'Os agentes da AVT carregam TemPads, que abrem portas para outras épocas e linhas do tempo.'),
            from: { title: 'loki-s2', label: t('Loki, season 2', 'Loki, segunda temporada') } },
          { id: 'ship', title: t('A ship', 'Uma nave'), clip: 'earths-ship', needs: ['thunderbolts'],
            text: t('After the credits of Thunderbolts*, the Fantastic Four’s ship arrives over Earth-616.', 'Depois dos créditos de *Os Novos Vingadores, a nave do Quarteto Fantástico chega à Terra-616.'),
            from: { title: 'fantastic-four', label: t('The Fantastic Four: First Steps', 'Quarteto Fantástico: Primeiros Passos') } },
          { id: 'dream', title: t('A dream', 'Um sonho'), clip: 'earths-dream', needs: [MOM],
            text: t('Doctor Strange believes dreams are windows into the lives of our other selves. The Darkhold, a book of dark magic, goes further: it lets you take over another self’s body.', 'O Doutor Estranho acredita que os sonhos são janelas para a vida das nossas outras versões. O Darkhold, um livro de magia sombria, vai além: ele permite tomar o corpo de outra versão sua.'),
            from: { title: MOM, label: t('Doctor Strange in the Multiverse of Madness', 'Doutor Estranho no Multiverso da Loucura') } },
        ] },
        { heldRows: [
          { name: t('Two ways across', 'Dois caminhos'), note: t('Shown here once you’ve seen Doctor Strange in the Multiverse of Madness.', 'Aparecem aqui depois que você assistir a Doutor Estranho no Multiverso da Loucura.'), needs: [MOM] },
          { name: ONE_WAY, note: t('Shown here once you’ve seen Spider-Man: No Way Home.', 'Aparece aqui depois que você assistir a Homem-Aranha: Sem Volta para Casa.'), needs: [NWH] },
          { name: ONE_WAY, note: t('Shown here once you’ve seen Loki, season 1.', 'Aparece aqui depois que você assistir à primeira temporada de Loki.'), needs: ['loki-s1'] },
          // Not on the board, whose First watch page left this way out.
          { name: ONE_WAY, note: t('Shown here once you’ve seen Thunderbolts*.', 'Aparece aqui depois que você assistir a *Os Novos Vingadores.'), needs: ['thunderbolts'] },
        ] },
        { callout: {
          title: t('Incursion', 'Incursão'), picture: 'incursion.jpg',
          text: t('Crossing over can go very badly. When the boundary between two universes wears away, they collide, and one or both are destroyed. The Reed Richards of Earth-838 has a word for it: an incursion.', 'Atravessar pode dar muito errado. Quando a fronteira entre dois universos se desgasta, eles colidem, e um ou os dois são destruídos. O Reed Richards da Terra-838 tem uma palavra para isso: incursão.'),
          strong: t('incursion', 'incursão'),
        }, needs: [MOM] },
      ],
    },
    // ---- 4 -----------------------------------------------------------------
    {
      title: t('Does everyone have a variant?', 'Todo mundo tem uma variante?'),
      short: t('Variants', 'Variantes'),
      spoils: [],
      blocks: [
        { read: [{ spoils: ['loki-s1'], full: t(
          'A variant is another version of the same person, from a different Earth or a different branch of time. The word comes from Loki, where the TVA uses it for people who stray from the Sacred Timeline. Nearly everyone seems to have them, but not quite everyone.',
          'Uma variante é outra versão da mesma pessoa, de outra Terra ou de outra ramificação do tempo. A palavra vem de Loki, onde a AVT a usa para quem se desvia da Linha do Tempo Sagrada. Quase todo mundo parece ter variantes, mas não todo mundo.',
        ), first: t(
          'A variant is another version of the same person, from a different Earth or a different branch of time. Nearly everyone seems to have them, but not quite everyone.',
          'Uma variante é outra versão da mesma pessoa, de outra Terra ou de outra ramificação do tempo. Quase todo mundo parece ter variantes, mas não todo mundo.',
        ) }] },
        { variants: [
          { id: 'belong', title: t('People who belong to one universe', 'Quem pertence a um universo'), picture: 'variants-belong.jpg', spoils: ['fantastic-four'],
            text: t('This is almost everybody, and not only humans. What If…? has a Thor who grew up without Loki as a brother. Even Galactus has turned up twice. One comes for Earth-828 in First Steps, and Fox’s first Fantastic Four faced another in 2007.', 'É quase todo mundo, e não só humanos. What If…? tem um Thor que cresceu sem Loki como irmão. Até Galactus já apareceu duas vezes. Um vem atrás da Terra-828 em Primeiros Passos, e o primeiro Quarteto Fantástico da Fox enfrentou outro em 2007.'),
            textFirst: t('This is almost everybody, and not only humans. What If…? has a Thor who grew up without Loki as a brother.', 'É quase todo mundo, e não só humanos. What If…? tem um Thor que cresceu sem Loki como irmão.') },
          { id: 'none', title: t('The one who has none', 'A que não tem nenhuma'), picture: 'variants-none.jpg', spoils: [MOM], needs: [MOM],
            text: t('America Chavez says no other universe has a version of her. She has looked. She also never dreams, and Doctor Strange believes dreams show us the lives of our other selves.', 'America Chavez diz que nenhum outro universo tem uma versão dela. Ela já procurou. Ela também nunca sonha, e o Doutor Estranho acredita que os sonhos mostram a vida das nossas outras versões.') },
          { id: 'left', title: t('People who left their universe', 'Quem deixou seu universo'), picture: 'variants-left.jpg', spoils: ['loki-s1', 'loki-s2'], needs: ['loki-s1', 'loki-s2'],
            text: t('The TVA’s workers believed they were created there. In fact they’re variants, with lives on the timeline they no longer remember. Mobius’s other self is Don, who sells Jet Skis in Cleveland and is raising his children alone. He Who Remains, who founded the TVA, began as a scientist in the 31st century. His own variants went to war with each other, and he built the TVA so it wouldn’t happen again.', 'Quem trabalha na AVT acreditava que tinha sido criado lá. Na verdade, são variantes, com vidas na linha do tempo de que não se lembram mais. A outra versão de Mobius é Don, que vende jet skis em Cleveland e cria os filhos sozinho. Aquele Que Permanece, que fundou a AVT, começou como cientista no século 31. As próprias variantes dele entraram em guerra umas com as outras, e ele construiu a AVT para que isso não se repetisse.') },
          { id: 'watch', title: t('Those who watch', 'Os que observam'), picture: 'variants-watch.jpg', spoils: ['what-if-s3'],
            text: t('The Watcher of What If…? observes every branch without belonging to any of them. He isn’t the only Watcher. Season 3 introduces three more, and tells us his name is Uatu. We’ve never been shown another version of him, and nobody has said if there is one.', 'O Vigia de What If…? observa todas as ramificações sem pertencer a nenhuma. Ele não é o único Vigia. A terceira temporada apresenta mais três e conta que o nome dele é Uatu. Nunca vimos outra versão dele, e ninguém disse se existe uma.'),
            textFirst: t('The Watcher of What If…? observes every branch without belonging to any of them.', 'O Vigia de What If…? observa todas as ramificações sem pertencer a nenhuma.') },
        ] },
        { heldRows: [
          { name: t('One exception', 'Uma exceção'), note: t('Shown here once you’ve seen Doctor Strange in the Multiverse of Madness.', 'Aparece aqui depois que você assistir a Doutor Estranho no Multiverso da Loucura.'), needs: [MOM] },
          { name: t('One more group', 'Mais um grupo'), note: t('Shown here once you’ve seen both seasons of Loki.', 'Aparece aqui depois que você assistir às duas temporadas de Loki.'), needs: ['loki-s1', 'loki-s2'] },
        ] },
      ],
    },
    // ---- 5 -----------------------------------------------------------------
    {
      title: t('Earths the MCU visits', 'Terras que o MCU visita'),
      short: t('Earths it visits', 'As visitadas'),
      count: 'places',
      spoils: [],
      blocks: [
        { read: [{ spoils: [], full: t(
          'No MCU film or show is set on these Earths. You see them for part of someone else’s story, or you only meet the people who come from them.',
          'Nenhum filme ou série do MCU se passa nestas Terras. Você as vê durante parte da história de outra pessoa, ou só conhece quem vem delas.',
        ) }] },
        { places: [{
          id: '838', look: 'wide', number: '838', kind: 'screen', short: { n: same('838') },
          picture: '838.jpg', focus: '50% 30%',
          spoils: [MOM],
          text: t(
            'Here the Illuminati stopped Thanos, not the Avengers, and they did it with the Book of Vishanti. The world celebrates its Doctor Strange as the hero who died doing it. That isn’t what happened. He had used the Darkhold and caused an incursion that destroyed another universe, and the Illuminati executed him for it. Then the Scarlet Witch arrives looking for America Chavez, and most of the Illuminati don’t survive her.',
            'Aqui foram os Illuminati que detiveram Thanos, não os Vingadores, e fizeram isso com o Livro de Vishanti. O mundo celebra o seu Doutor Estranho como o herói que morreu nessa luta. Não foi o que aconteceu. Ele tinha usado o Darkhold e causado uma incursão que destruiu outro universo, e os Illuminati o executaram por isso. Depois a Feiticeira Escarlate chega em busca de America Chavez, e a maioria dos Illuminati não sobrevive a ela.',
          ),
          textFirst: t(
            'Doctor Strange and America Chavez spend much of the film here, on an Earth whose history went another way.',
            'O Doutor Estranho e America Chavez passam boa parte do filme aqui, numa Terra cuja história tomou outro rumo.',
          ),
          facts: [
            { k: 'lives', spoils: [MOM], v: t('Charles Xavier, Reed Richards, Captain Carter, Maria Rambeau’s Captain Marvel, Black Bolt, Mordo, and Christine Palmer, who studies other universes', 'Charles Xavier, Reed Richards, a Capitã Carter, a Capitã Marvel de Maria Rambeau, Raio Negro, Mordo e Christine Palmer, que estuda outros universos'),
              chars: [{ id: 'xavier', name: same('Charles Xavier') }, { id: 'captain-carter', name: t('Captain Carter', 'Capitã Carter') }] },
            { k: 'see', v: t('Doctor Strange in the Multiverse of Madness', 'Doutor Estranho no Multiverso da Loucura') },
            { k: 'number', spoils: [MOM], v: t('Said on screen, by Christine Palmer', 'Dito na tela, por Christine Palmer') },
          ],
          posters: [MOM],
        }] },
        { moment: {
          title: t('The fall through the universes', 'A queda pelos universos'), clip: 'earths-fall',
          text: [
            t('On the way to Earth-838, America Chavez’s power drops her and Doctor Strange through about 20 universes in 40 seconds. In one they’re made of paint, in another they break into cubes, and in another they’re drawn like a comic. They pass giant bees, a New York where fish land on the cars, and a T. rex in the Savage Land. The film doesn’t number any of them.', 'A caminho da Terra-838, o poder de America Chavez faz ela e o Doutor Estranho caírem por cerca de 20 universos em 40 segundos. Em um eles são feitos de tinta, em outro se desfazem em cubos e em outro são desenhados como um quadrinho. Passam por abelhas gigantes, por uma Nova York onde peixes caem sobre os carros e por um tiranossauro na Terra Selvagem. O filme não numera nenhum deles.'),
            t('The film also opens in the space between universes, with a Strange from another Earth, and later visits a universe an incursion has already ruined.', 'O filme também começa no espaço entre os universos, com um Strange de outra Terra, e depois visita um universo que uma incursão já arruinou.'),
          ],
          caption: t('Doctor Strange in the Multiverse of Madness.', 'Doutor Estranho no Multiverso da Loucura.'),
        }, needs: [MOM] },
        { places: [{
          id: 'xmen', look: 'split', name: t('An X-Men Earth, unnumbered', 'Uma Terra dos X-Men, sem número'), kind: 'none',
          short: { n: t('X-Men', 'X-Men'), name: t('Unnumbered', 'Sem número') },
          picture: 'xmen.jpg', focus: '50% 40%',
          spoils: ['marvels'],
          text: t(
            'The Marvels ends with Monica Rambeau waking up in another universe. A woman with her mother’s face is there, but she isn’t her mother. She’s a hero called Binary, and the doctor looking after Monica is Beast, of the X-Men. Kelsey Grammer played Beast in Fox’s X-Men: The Last Stand, but the film doesn’t say if this is the same Earth.',
            'As Marvels termina com Monica Rambeau acordando em outro universo. Uma mulher com o rosto de sua mãe está lá, mas não é sua mãe. É uma heroína chamada Binária, e o médico que cuida de Monica é o Fera, dos X-Men. Kelsey Grammer foi o Fera em X-Men: O Confronto Final, da Fox, mas o filme não diz se é a mesma Terra.',
          ),
          facts: [
            { k: 'lives', v: t('Binary, Beast', 'Binária, Fera'), chars: [{ id: 'beast', name: t('Beast', 'Fera') }] },
            { k: 'see', v: t('The Marvels, in the scene during the credits', 'As Marvels, na cena durante os créditos') },
          ],
          posters: ['marvels'],
        }], needs: ['marvels'] },
        { places: [{
          id: 'void', look: 'split', right: true, name: t('The Void', 'O Vazio'), kind: 'none',
          short: { n: t('The Void', 'O Vazio') },
          clip: 'lokis-of-the-void', caption: t('Loki, season 1, episode 5. The Lokis who live in the Void.', 'Loki, primeira temporada, episódio 5. Os Lokis que vivem no Vazio.'),
          spoils: [DPW],
          text: t(
            'This isn’t an Earth either. It’s a wasteland at the end of time, where the TVA sends everything it prunes. A cloud-like creature called Alioth eats most of what lands there. Several Lokis hide from it in Loki. In Deadpool & Wolverine, Cassandra Nova rules the place, and heroes from older Marvel films are stuck there: Blade, Elektra, Laura, Johnny Storm, and a Gambit who never got a film of his own.',
            'Também não é uma Terra. É um deserto no fim dos tempos, para onde a AVT manda tudo o que poda. Uma criatura parecida com uma nuvem, chamada Alioth, devora quase tudo o que cai lá. Em Loki, vários Lokis se escondem dela. Em Deadpool & Wolverine, Cassandra Nova manda no lugar, e heróis de filmes mais antigos da Marvel estão presos ali: Blade, Elektra, Laura, Johnny Storm e um Gambit que nunca teve um filme só dele.',
          ),
          textFirst: t(
            'This isn’t an Earth either. It’s a wasteland at the end of time, where the TVA sends everything it prunes. A cloud-like creature called Alioth eats most of what lands there. Several Lokis hide from it in Loki.',
            'Também não é uma Terra. É um deserto no fim dos tempos, para onde a AVT manda tudo o que poda. Uma criatura parecida com uma nuvem, chamada Alioth, devora quase tudo o que cai lá. Em Loki, vários Lokis se escondem dela.',
          ),
          facts: [
            { k: 'lives', v: t('Cassandra Nova, Alioth, and people the TVA pruned', 'Cassandra Nova, Alioth e pessoas que a AVT podou'), first: t('Alioth, and people the TVA pruned', 'Alioth e pessoas que a AVT podou'), spoils: [DPW] },
            { k: 'see', v: t('Loki season 1, episode 5, and Deadpool & Wolverine', 'Loki, primeira temporada, episódio 5, e Deadpool & Wolverine'), first: t('Loki season 1, episode 5', 'Loki, primeira temporada, episódio 5'), spoils: [DPW] },
          ],
          posters: ['loki-s1', { id: DPW, spoils: [DPW] }],
        }], needs: ['loki-s1'] },
        { places: [
          {
            id: '96283', look: 'card', number: '96283', kind: 'books', short: { n: same('96283'), name: t('Raimi’s Spider-Man', 'O Homem-Aranha de Raimi') },
            picture: '96283.jpg', focus: '50% 50%',
            spoils: [],
            text: t('This is the Earth of Sam Raimi’s Spider-Man films, where Peter Parker’s webs come out of his own wrists. By the time Tobey Maguire’s Peter reaches No Way Home, he has been Spider-Man for a long time. Doctor Octopus, the Green Goblin and Sandman come through too.', 'Esta é a Terra dos filmes do Homem-Aranha de Sam Raimi, onde as teias de Peter Parker saem dos próprios pulsos. Quando o Peter de Tobey Maguire chega a Sem Volta para Casa, ele já é o Homem-Aranha há muito tempo. O Doutor Octopus, o Duende Verde e o Homem-Areia também atravessam.'),
            facts: [
              { k: 'lives', v: t('Tobey Maguire’s Peter Parker, Mary Jane Watson, the Osborns', 'O Peter Parker de Tobey Maguire, Mary Jane Watson, os Osborn'), chars: [{ id: 'peter-raimi', name: t('Tobey Maguire’s Peter Parker', 'Peter Parker de Tobey Maguire') }] },
              { k: 'see', v: t('Spider-Man (2002), Spider-Man 2 and Spider-Man 3. Its people visit Earth-616 in No Way Home', 'Homem-Aranha (2002), Homem-Aranha 2 e Homem-Aranha 3. Sua gente visita a Terra-616 em Sem Volta para Casa') },
              { k: 'number', v: REFERENCE },
            ],
            posters: ['spider-man-2002', 'spider-man-2', 'spider-man-3', NWH],
          },
          {
            id: '120703', look: 'card', number: '120703', kind: 'books', short: { n: same('120703'), name: t('The Amazing Spider-Man', 'O Espetacular Homem-Aranha') },
            picture: '120703.jpg', focus: '50% 40%',
            spoils: [],
            text: t('This is the Earth of The Amazing Spider-Man. Andrew Garfield’s Peter builds his own web-shooters, and his story starts with his father’s old briefcase and a trail that leads to Oscorp. Electro and the Lizard follow him into No Way Home.', 'Esta é a Terra de O Espetacular Homem-Aranha. O Peter de Andrew Garfield constrói os próprios lançadores de teia, e sua história começa com a velha pasta do pai e uma pista que leva à Oscorp. Electro e o Lagarto vão atrás dele em Sem Volta para Casa.'),
            facts: [
              { k: 'lives', v: t('Andrew Garfield’s Peter Parker, Gwen Stacy, Curt Connors', 'O Peter Parker de Andrew Garfield, Gwen Stacy, Curt Connors'), chars: [{ id: 'peter-webb', name: t('Andrew Garfield’s Peter Parker', 'Peter Parker de Andrew Garfield') }] },
              { k: 'see', v: t('The Amazing Spider-Man and The Amazing Spider-Man 2. Its people visit Earth-616 in No Way Home', 'O Espetacular Homem-Aranha e O Espetacular Homem-Aranha 2. Sua gente visita a Terra-616 em Sem Volta para Casa') },
              { k: 'number', v: NOT_SAID },
            ],
            posters: ['amazing-spider-man', 'amazing-spider-man-2', NWH],
          },
        ], needs: [NWH] },
        { places: [{
          id: '1127', look: 'split', right: true, name: N('1127'), kind: 'screen', short: { n: same('1127') },
          picture: '1127.jpg', focus: '50% 50%', caption: t('The TVA’s monitors, in Deadpool & Wolverine.', 'Os monitores da AVT, em Deadpool & Wolverine.'),
          spoils: [],
          text: t('In the Encore cut of Avengers: Endgame, a new scene at the TVA shows this Earth on a screen beside Earth-10005. Red lines run between them, with the warning “Missiles detected”. Casey says the two universes are about to collide, and that they’re at war. The scene doesn’t say who lives there.', 'Na versão Encore de Vingadores: Ultimato, uma nova cena na AVT mostra esta Terra numa tela, ao lado da Terra-10005. Linhas vermelhas correm entre as duas, com o aviso “Mísseis detectados”. Casey diz que os dois universos estão prestes a colidir e que estão em guerra. A cena não diz quem vive lá.'),
          facts: [
            { k: 'see', v: t('The Encore cut of Avengers: Endgame', 'A versão Encore de Vingadores: Ultimato') },
            { k: 'number', v: t('On screen in that scene', 'Na tela, nessa cena') },
          ],
          posters: ['endgame'],
        }], needs: ['endgame'] },
        { heldRows: [
          { name: t('One more Earth, in The Marvels', 'Mais uma Terra, em As Marvels'), note: t('The Marvels reaches one more Earth. Which one, and who lives there, is best left to the film.', 'As Marvels chega a mais uma Terra. Qual é, e quem vive lá, é melhor deixar para o filme.'), needs: ['marvels'] },
          { name: t('Visitors, in No Way Home', 'Visitantes, em Sem Volta para Casa'), note: t('No Way Home brings visitors from other Earths onto the Sacred Timeline. Who they are is the film’s to tell.', 'Sem Volta para Casa traz visitantes de outras Terras para a Linha do Tempo Sagrada. Quem são, cabe ao filme contar.'), needs: [NWH] },
          { name: t('One more place', 'Mais um lugar'), note: t('Shown here once you’ve seen Loki, season 1.', 'Aparece aqui depois que você assistir à primeira temporada de Loki.'), needs: ['loki-s1'] },
          { name: t('One more Earth', 'Mais uma Terra'), note: t('Shown here once you’ve seen the Encore cut of Avengers: Endgame.', 'Aparece aqui depois que você assistir à versão Encore de Vingadores: Ultimato.'), needs: ['endgame'] },
        ] },
        { fold: {
          id: '1438', look: 'split', name: N('1438'), number: '1438', kind: 'screen', short: { n: same('1438') },
          picture: '1438.jpg', focus: '50% 50%',
          spoils: [],
          text: t('An incursion has destroyed this Earth. The film shows one person who got out: another Tony Stark, in an escape craft from his company, Stark Solutions.', 'Uma incursão destruiu esta Terra. O filme mostra uma pessoa que escapou: outro Tony Stark, numa nave de fuga da sua empresa, a Stark Solutions.'),
          facts: [
            { k: 'out', v: t('Another Tony Stark, played by Robert Downey Jr.', 'Outro Tony Stark, interpretado por Robert Downey Jr.') },
            { k: 'see', v: t('Avengers: Doomsday', 'Vingadores: Doutor Destino') },
            { k: 'number', v: t('Said aloud in the film', 'Dito em voz alta no filme') },
          ],
          posters: ['doomsday'],
        },
        until: 'doomsday',
        from: t('From Avengers: Doomsday', 'De Vingadores: Doutor Destino'),
        note: t('This one stays folded, so it doesn’t give the film away. It opens once you mark Avengers: Doomsday as Seen.', 'Esta fica fechada, para não entregar o filme. Ela se abre quando você marcar Vingadores: Doutor Destino como visto.'),
        noteFirst: t('Shown here once you’ve seen Avengers: Doomsday.', 'Aparece aqui depois que você assistir a Vingadores: Doutor Destino.') },
      ],
    },
    // ---- 6 -----------------------------------------------------------------
    {
      title: t('The Spider-Verse’s Earths', 'As Terras do Aranhaverso'),
      short: t('The Spider-Verse', 'O Aranhaverso'),
      outside: true,
      spoils: [],
      blocks: [
        { read: [{ spoils: [], full: t(
          'Sony’s animated Spider-Verse films aren’t part of the MCU, but they do something the MCU hasn’t: every Earth looks like it was drawn by a different artist.',
          'Os filmes animados do Aranhaverso, da Sony, não fazem parte do MCU, mas fazem algo que o MCU não fez: cada Terra parece ter sido desenhada por um artista diferente.',
        ) }] },
        { wideStill: 'across.jpg' },
        { places: [
          { id: '1610', look: 'card', number: '1610', name: t('Miles Morales’s Earth', 'A Terra de Miles Morales'), kind: 'books', short: { n: same('1610'), name: same('Miles Morales') },
            picture: '1610.jpg', focus: '50% 50%', spoils: [],
            text: t('Miles is a Brooklyn teenager at a new school when a spider bites him. His world looks like a printed comic book. When the Kingpin’s collider opens the way to other dimensions, five other Spider-People end up in his.', 'Miles é um adolescente do Brooklyn numa escola nova quando uma aranha o pica. Seu mundo parece um quadrinho impresso. Quando o colisor do Rei do Crime abre caminho para outras dimensões, outras cinco Pessoas-Aranha vão parar na dele.'),
            facts: [{ k: 'see', v: IN_BOTH }, { k: 'number', v: t('From the comics. It’s the number of the universe Miles comes from there', 'Dos quadrinhos. É o número do universo de onde Miles vem neles') }], posters: [] },
          { id: '65', look: 'card', number: '65', name: t('Gwen Stacy’s Earth', 'A Terra de Gwen Stacy'), kind: 'books', short: { n: same('65'), name: same('Gwen Stacy') },
            picture: '65.jpg', focus: '50% 50%', spoils: [],
            text: t('Here the spider bites Gwen, not Peter. Her world looks like a watercolor, and its colors change with her mood.', 'Aqui a aranha pica Gwen, não Peter. Seu mundo parece uma aquarela, e as cores mudam com o humor dela.'),
            facts: [{ k: 'see', v: IN_BOTH }, { k: 'number', v: FROM_THERE }], posters: [] },
          { id: '616b', look: 'card', number: '616B', name: t('Peter B. Parker’s Earth', 'A Terra de Peter B. Parker'), kind: 'makers', short: { n: same('616B'), name: same('Peter B. Parker') },
            picture: '616b.jpg', focus: '50% 50%', spoils: [],
            text: t('Peter B. Parker has been Spider-Man for years, and it shows. He’s 38, divorced and out of shape when he lands in Miles’s world and has to teach him. The B matters: this isn’t the MCU’s Earth-616.', 'Peter B. Parker é o Homem-Aranha há anos, e dá para notar. Ele tem 38 anos, é divorciado e está fora de forma quando cai no mundo de Miles e precisa treiná-lo. O B importa: esta não é a Terra-616 do MCU.'),
            facts: [{ k: 'see', v: t('He’s in both films. You only see his Earth briefly', 'Ele está nos dois filmes. A Terra dele aparece só de passagem') }, { k: 'number', v: t('From the film’s makers. Producer Christopher Miller gives it on the commentary track of Across the Spider-Verse', 'Da equipe do filme. O produtor Christopher Miller o cita na faixa de comentários de Através do Aranhaverso') }], posters: [] },
          { id: '928', look: 'card', number: '928', name: same('Nueva York'), kind: 'books', short: { n: same('928'), name: same('Nueva York') },
            picture: '928.jpg', focus: '50% 50%', spoils: [],
            text: t('This is New York in 2099, and Miguel O’Hara is its Spider-Man. It’s also the headquarters of the Spider-Society, hundreds of Spider-People who police the multiverse.', 'Esta é Nova York em 2099, e Miguel O’Hara é o seu Homem-Aranha. É também a sede da Sociedade-Aranha, centenas de Pessoas-Aranha que policiam o multiverso.'),
            facts: [{ k: 'see', v: IN_ACROSS }, { k: 'number', v: FROM_THERE }], posters: [] },
          { id: '50101', look: 'card', number: '50101', name: same('Mumbattan'), kind: 'screen', short: { n: same('50101'), name: same('Mumbattan') },
            picture: '50101.jpg', focus: '50% 50%', spoils: [],
            text: t('Mumbai and Manhattan are one city here. Its Spider-Man is Pavitr Prabhakar, who has had his powers for a few months and finds the whole thing easy.', 'Aqui Mumbai e Manhattan são uma cidade só. Seu Homem-Aranha é Pavitr Prabhakar, que tem poderes há poucos meses e acha tudo muito fácil.'),
            facts: [{ k: 'see', v: IN_ACROSS }, { k: 'number', v: t('Said on screen in the film', 'Dito na tela, no filme') }], posters: [] },
          { id: '138', look: 'card', number: '138', name: t('Spider-Punk’s London', 'A Londres do Aranha-Punk'), kind: 'makers', short: { n: same('138'), name: t('Spider-Punk', 'Aranha-Punk') },
            picture: '138.jpg', focus: '50% 50%', spoils: [],
            text: t('Hobie Brown plays guitar, hates authority and fights it as Spider-Punk. He’s animated like a collage of 1970s punk posters and zines.', 'Hobie Brown toca guitarra, odeia autoridade e a enfrenta como Aranha-Punk. Ele é animado como uma colagem de cartazes e zines punk dos anos 1970.'),
            facts: [{ k: 'see', v: t('Across the Spider-Verse. Hobie is in it, but his London only gets a glimpse', 'Homem-Aranha: Através do Aranhaverso. Hobie está no filme, mas a Londres dele aparece só por um instante') }, { k: 'number', v: t('From the film’s makers. Sony Pictures Animation confirmed it in 2023', 'Da equipe do filme. A Sony Pictures Animation o confirmou em 2023') }], posters: [] },
        ] },
      ],
    },
    // ---- 7 -----------------------------------------------------------------
    {
      title: t('Other studios’ Earths', 'As Terras de outros estúdios'),
      short: t('Other studios', 'Outros estúdios'),
      outside: true,
      spoils: [],
      blocks: [
        { read: [{ spoils: [], full: t(
          'Before Marvel Studios made its own films, and for years afterward, other studios made theirs. Their stories aren’t part of the MCU’s, so they have Earths of their own. The films almost never number them. Marvel’s books and fans did that later.',
          'Antes de a Marvel Studios fazer os próprios filmes, e por anos depois disso, outros estúdios fizeram os deles. As histórias deles não fazem parte da do MCU, então têm Terras próprias. Os filmes quase nunca as numeram. Os livros da Marvel e os fãs fizeram isso depois.',
        ) }] },
        { places: [
          { id: '26320', look: 'line', year: 1998, name: N('26320'), whose: t('New Line’s Blade', 'O Blade da New Line'), kind: 'books', short: { n: same('26320'), name: t('New Line’s Blade', 'O Blade da New Line') },
            picture: '26320.jpg', focus: '50% 30%', spoils: [],
            text: t('Vampires run things from the shadows, and Blade, half human and half vampire, hunts them. The first film came out in 1998, two years before X-Men and ten before Iron Man.', 'Vampiros comandam tudo nas sombras, e Blade, meio humano e meio vampiro, os caça. O primeiro filme saiu em 1998, dois anos antes de X-Men e dez antes de Homem de Ferro.'),
            facts: [
              { k: 'lives', v: t('Wesley Snipes’s Blade, and his mentor, Whistler', 'O Blade de Wesley Snipes e seu mentor, Whistler') },
              { k: 'see', v: t('Blade, Blade II, Blade: Trinity and Blade: The Series', 'Blade, Blade II, Blade Trinity e Blade: A Série') },
              { k: 'meets', spoils: [DPW], v: t('Snipes plays Blade again in Deadpool & Wolverine', 'Snipes volta a ser Blade em Deadpool & Wolverine') },
              { k: 'number', v: REFERENCE },
            ], posters: ['blade-1998', 'blade-ii', 'blade-trinity', 'blade-the-series'] },
          { id: '701306', look: 'line', year: 2003, name: N('701306'), whose: t('Fox’s Daredevil and Elektra', 'Demolidor e Elektra da Fox'), kind: 'books', short: { n: same('701306'), name: t('Fox’s Daredevil and Elektra', 'Demolidor e Elektra da Fox') },
            picture: '701306.jpg', focus: '50% 40%', spoils: [],
            text: t('Matt Murdock is a lawyer in Hell’s Kitchen by day and Daredevil by night, and he falls for Elektra Natchios just as the Kingpin hires an assassin named Bullseye. Elektra got a film of her own two years later.', 'Matt Murdock é advogado em Hell’s Kitchen de dia e o Demolidor de noite, e se apaixona por Elektra Natchios bem quando o Rei do Crime contrata um assassino chamado Mercenário. Elektra ganhou um filme só dela dois anos depois.'),
            facts: [
              { k: 'lives', v: t('Ben Affleck’s Daredevil and Jennifer Garner’s Elektra', 'O Demolidor de Ben Affleck e a Elektra de Jennifer Garner') },
              { k: 'see', v: t('Daredevil (2003) and Elektra (2005)', 'Demolidor: O Homem Sem Medo (2003) e Elektra (2005)') },
              { k: 'meets', spoils: [DPW], v: t('Garner plays Elektra again in Deadpool & Wolverine', 'Garner volta a ser Elektra em Deadpool & Wolverine') },
              { k: 'number', v: REFERENCE },
            ], posters: ['daredevil-2003', 'elektra-2005'] },
          { id: '400083', look: 'line', year: 2003, name: N('400083'), whose: t('Ang Lee’s Hulk', 'O Hulk de Ang Lee'), kind: 'books', short: { n: same('400083'), name: t('Ang Lee’s Hulk', 'O Hulk de Ang Lee') },
            picture: '400083.jpg', focus: '50% 40%', spoils: [],
            text: t('Bruce Banner’s father experimented on himself and passed the changes on to his son. The gamma accident only wakes up what was already there. It’s easy to mix this film up with The Incredible Hulk (2008), but that one is a new start, and it’s set on the MCU’s own Earth.', 'O pai de Bruce Banner fez experimentos em si mesmo e passou as mudanças para o filho. O acidente com raios gama só desperta o que já estava lá. É fácil confundir este filme com O Incrível Hulk (2008), mas aquele é um recomeço e se passa na Terra do próprio MCU.'),
            facts: [
              { k: 'lives', v: t('Eric Bana’s Bruce Banner, and Betty Ross', 'O Bruce Banner de Eric Bana, e Betty Ross') },
              { k: 'see', v: same('Hulk (2003)') },
              { k: 'number', v: REFERENCE },
            ], posters: ['hulk-2003'] },
          { id: '58732', look: 'line', year: 2004, name: N('58732'), whose: t('Thomas Jane’s Punisher', 'O Justiceiro de Thomas Jane'), kind: 'books', short: { n: same('58732'), name: t('Thomas Jane’s Punisher', 'O Justiceiro de Thomas Jane') },
            picture: '58732.jpg', focus: '50% 40%', spoils: [],
            text: t('Frank Castle is an FBI agent in Tampa until a crime boss has his whole family killed. There are three Punisher films, each with a different Frank Castle, and each has its own Earth.', 'Frank Castle é agente do FBI em Tampa até que um chefão do crime manda matar toda a sua família. Existem três filmes do Justiceiro, cada um com um Frank Castle diferente, e cada um tem sua própria Terra.'),
            facts: [
              { k: 'lives', v: t('Thomas Jane’s Frank Castle', 'O Frank Castle de Thomas Jane') },
              { k: 'see', v: t('The Punisher (2004)', 'O Justiceiro (2004)') },
              { k: 'number', v: REFERENCE },
            ], posters: ['the-punisher-2004'] },
          { id: '121698', look: 'line', year: 2005, name: N('121698'), whose: t('Fox’s first Fantastic Four', 'O primeiro Quarteto Fantástico da Fox'), kind: 'books', short: { n: same('121698'), name: t('Fox’s first Fantastic Four', 'O primeiro Quarteto da Fox') },
            picture: '121698.jpg', focus: '50% 50%', spoils: [],
            text: t('Reed Richards talks Victor von Doom into letting him study a cosmic storm from Victor’s space station. The storm arrives early, and all of them come home changed. Chris Evans plays Johnny Storm here. Six years later he took a different role in the MCU, as Captain America. The two characters aren’t connected.', 'Reed Richards convence Victor von Doom a deixá-lo estudar uma tempestade cósmica da estação espacial de Victor. A tempestade chega antes da hora, e todos voltam para casa mudados. Chris Evans é Johnny Storm aqui. Seis anos depois, ele assumiu outro papel no MCU, o do Capitão América. Os dois personagens não têm ligação.'),
            facts: [
              { k: 'lives', v: t('Ioan Gruffudd’s Reed Richards, Jessica Alba’s Sue Storm, Chris Evans’s Johnny Storm, Michael Chiklis’s Ben Grimm', 'O Reed Richards de Ioan Gruffudd, a Sue Storm de Jessica Alba, o Johnny Storm de Chris Evans e o Ben Grimm de Michael Chiklis') },
              { k: 'see', v: t('Fantastic Four (2005) and Rise of the Silver Surfer (2007)', 'Quarteto Fantástico (2005) e Quarteto Fantástico e o Surfista Prateado (2007)') },
              { k: 'meets', spoils: [DPW], v: t('Evans plays Johnny Storm again in Deadpool & Wolverine', 'Evans volta a ser Johnny Storm em Deadpool & Wolverine') },
              { k: 'number', v: REFERENCE },
            ], posters: ['fantastic-four-2005', 'fantastic-four-rise-of-the-silver-surfer'] },
          { id: '121347', look: 'line', year: 2007, name: N('121347'), whose: t('Nicolas Cage’s Ghost Rider', 'O Motoqueiro Fantasma de Nicolas Cage'), kind: 'books', short: { n: same('121347'), name: t('Nicolas Cage’s Ghost Rider', 'O Motoqueiro de Nicolas Cage') },
            picture: '121347.jpg', focus: '50% 40%', spoils: [],
            text: t('Stunt rider Johnny Blaze sold his soul as a teenager to cure his father’s cancer. Years later the devil collects, and Johnny becomes a burning skeleton on a motorcycle.', 'O motociclista acrobático Johnny Blaze vendeu a alma na adolescência para curar o câncer do pai. Anos depois o diabo vem cobrar, e Johnny vira um esqueleto em chamas numa motocicleta.'),
            facts: [
              { k: 'lives', v: t('Nicolas Cage’s Johnny Blaze', 'O Johnny Blaze de Nicolas Cage') },
              { k: 'see', v: t('Ghost Rider (2007) and Ghost Rider: Spirit of Vengeance (2012)', 'Motoqueiro Fantasma (2007) e Motoqueiro Fantasma: Espírito de Vingança (2012)') },
              { k: 'number', v: REFERENCE },
            ], posters: ['ghost-rider-2007', 'ghost-rider-spirit-of-vengeance'] },
          { id: '15866', look: 'line', year: 2015, name: N('15866'), whose: t('Fox’s 2015 Fantastic Four', 'O Quarteto Fantástico da Fox de 2015'), kind: 'books', short: { n: same('15866'), name: t('Fox’s 2015 Fantastic Four', 'O Quarteto da Fox de 2015') },
            picture: '15866.jpg', focus: '0% 50%', spoils: [],
            text: t('This team never goes to space. Reed Richards helps build a gateway to another dimension, he and his friends make an unauthorized trip, and it goes badly wrong.', 'Esta equipe nunca vai ao espaço. Reed Richards ajuda a construir um portal para outra dimensão, ele e os amigos fazem uma viagem sem autorização, e tudo dá muito errado.'),
            facts: [
              { k: 'lives', v: t('Miles Teller’s Reed Richards, Kate Mara’s Sue Storm, Michael B. Jordan’s Johnny Storm, Jamie Bell’s Ben Grimm', 'O Reed Richards de Miles Teller, a Sue Storm de Kate Mara, o Johnny Storm de Michael B. Jordan e o Ben Grimm de Jamie Bell') },
              { k: 'see', v: t('Fantastic Four (2015)', 'Quarteto Fantástico (2015)') },
              { k: 'number', v: NOT_SAID },
            ], posters: ['fantastic-four-2015'] },
          { id: '688', look: 'line', year: 2018, name: N('688'), whose: t('Sony’s Spider-Man Universe', 'O Universo Homem-Aranha da Sony'), kind: 'makers', short: { n: same('688'), name: t('Sony’s Spider-Man Universe', 'O Universo Homem-Aranha da Sony') },
            picture: '688.jpg', focus: '50% 40%', spoils: [],
            text: t('This Earth has Spider-Man’s enemies and almost no Spider-Man. Eddie Brock shares his body with an alien called Venom. Michael Morbius treats his blood disease and wakes up needing blood. Kraven hunts criminals.', 'Esta Terra tem os inimigos do Homem-Aranha e quase nada de Homem-Aranha. Eddie Brock divide o corpo com um alienígena chamado Venom. Michael Morbius trata sua doença no sangue e acorda precisando de sangue. Kraven caça criminosos.'),
            facts: [
              { k: 'lives', v: t('Venom, Morbius, Madame Web, Kraven', 'Venom, Morbius, Madame Teia, Kraven') },
              { k: 'see', v: t('Three Venom films, Morbius, Madame Web and Kraven the Hunter', 'Três filmes do Venom, Morbius, Madame Teia e Kraven: O Caçador') },
              { k: 'meets', spoils: [NWH], v: t('A spell pulls Eddie to Earth-616 and sends him home in No Way Home. In Morbius, the Vulture from Spider-Man: Homecoming goes the other way', 'Um feitiço puxa Eddie para a Terra-616 e o manda de volta em Sem Volta para Casa. Em Morbius, o Abutre de Homem-Aranha: De Volta ao Lar faz o caminho inverso') },
              { k: 'number', v: t('From the makers of Across the Spider-Verse, which visits this Earth', 'De quem fez Homem-Aranha: Através do Aranhaverso, que visita esta Terra') },
            ], posters: ['venom-2018', 'venom-let-there-be-carnage', 'morbius', 'madame-web', 'venom-the-last-dance', 'kraven-the-hunter'] },
          { id: '62533', look: 'line', year: 2026, name: N('62533'), whose: t('Spider-Noir’s New York', 'A Nova York de Spider-Noir'), kind: 'books', short: { n: same('62533'), name: t('Spider-Noir’s New York', 'A Nova York de Spider-Noir') },
            picture: '62533.jpg', focus: '50% 40%', spoils: [],
            // Sources disagree on whether it shares Venom's universe, so the
            // text only says the story is separate (Andre, 2026-12-26).
            text: t('It’s the 1930s, and Ben Reilly is an aging private eye who used to be the city’s only superhero, the Spider. Then a case pulls him back in. You can watch the series in black and white or in color. Sony made it, but it tells a separate story from Venom’s.', 'Estamos nos anos 1930, e Ben Reilly é um detetive particular já de certa idade que foi o único super-herói da cidade, o Aranha. Então um caso o puxa de volta. Dá para assistir à série em preto e branco ou em cores. É da Sony, mas conta uma história separada da de Venom.'),
            facts: [
              { k: 'lives', v: t('Nicolas Cage’s Ben Reilly', 'O Ben Reilly de Nicolas Cage') },
              { k: 'see', v: same('Spider-Noir (2026)') },
              { k: 'number', v: NOT_SAID },
            ], posters: ['spider-noir'] },
        ] },
        { aside: {
          title: t('What about the Marvel TV shows?', 'E as séries da Marvel na TV?'),
          body: t('Netflix’s six series, from Daredevil to The Punisher, are on Marvel’s official timeline, so they belong to the Sacred Timeline. Agents of S.H.I.E.L.D. and Agent Carter grew out of the MCU’s films, so Red Thread counts them there too, though Marvel hasn’t put them on that timeline. Marvel Television’s other four series, and Marvel’s early TV series and TV films, don’t get an Earth on this page.', 'As seis séries da Netflix, de Demolidor a O Justiceiro, estão na linha do tempo oficial da Marvel, então pertencem à Linha do Tempo Sagrada. Agentes da S.H.I.E.L.D. e Agente Carter nasceram dos filmes do MCU, então o Red Thread também as conta nela, embora a Marvel não as tenha colocado na linha do tempo oficial. As outras quatro séries da Marvel Television e as primeiras séries e telefilmes da Marvel não ganham uma Terra nesta página.'),
        } },
      ],
    },
    // ---- 8 -----------------------------------------------------------------
    {
      title: t('Stand-alone films and series', 'Filmes e séries independentes'),
      short: t('Stand-alone', 'Independentes'),
      outside: true,
      spoils: [],
      blocks: [
        { read: [{ spoils: [], full: t('On this page, each of these Earths has one or two films, or a single series.', 'Nesta página, cada uma destas Terras tem um ou dois filmes, ou uma única série.') }] },
        { rows: [
          { title: t('Live action', 'Com atores'), items: [
            { n: same('58470'), kind: 'books', poster: 'howard-the-duck', film: t('Howard the Duck (1986)', 'Howard, o Super-Herói (1986)'), text: t('A sarcastic duck from a planet of ducks lands in Cleveland.', 'Um pato sarcástico de um planeta de patos vai parar em Cleveland.') },
            { n: same('58627'), kind: 'books', poster: 'the-punisher-1989', film: t('The Punisher (1989)', 'O Justiceiro (1989)'), text: t('Dolph Lundgren’s Frank Castle lives in the sewers and fights the mob.', 'O Frank Castle de Dolph Lundgren vive nos esgotos e enfrenta a máfia.') },
            { n: same('697064'), kind: 'books', poster: 'captain-america-1990', film: t('Captain America (1990)', 'Capitão América (1990)'), text: t('Captain America is frozen in 1943 and wakes up in the 1990s.', 'O Capitão América é congelado em 1943 e acorda nos anos 1990.') },
            { n: same('58460'), kind: 'books', poster: 'man-thing', film: t('Man-Thing (2005)', 'O Homem-Coisa: A Natureza do Medo (2005)'), text: t('Something in a Louisiana swamp is killing people who drill there.', 'Alguma coisa num pântano da Louisiana está matando quem perfura ali.') },
            { n: same('47281'), kind: 'books', poster: 'punisher-war-zone', film: t('Punisher: War Zone (2008)', 'O Justiceiro: Em Zona de Guerra (2008)'), text: t('Ray Stevenson’s Frank Castle faces Jigsaw.', 'O Frank Castle de Ray Stevenson enfrenta o Retalho.') },
            { n: same('17040'), kind: 'books', poster: 'legion', film: t('Legion (2017–2019)', 'Legion (2017–2019)'), text: t('David Haller has been told he’s mentally ill. He may be a powerful mutant.', 'Disseram a David Haller que ele tem uma doença mental. Ele pode ser um mutante poderoso.') },
            { n: same('17372'), kind: 'books', poster: 'the-gifted', film: t('The Gifted (2017–2019)', 'The Gifted (2017–2019)'), text: t('The X-Men have disappeared, and a family with mutant children goes on the run.', 'Os X-Men desapareceram, e uma família com filhos mutantes foge.') },
          ] },
          { title: t('Animated', 'Animação'), items: [
            { n: same('3488'), kind: 'books', poster: 'ultimate-avengers', film: t('Ultimate Avengers and Ultimate Avengers 2 (2006)', 'Os Supremos e Os Supremos 2 (2006)'), text: t('Nick Fury’s Avengers fight the Chitauri, first at home and then in Wakanda.', 'Os Vingadores de Nick Fury enfrentam os Chitauri, primeiro em casa e depois em Wakanda.') },
            { n: same('199673'), kind: 'books', poster: 'the-invincible-iron-man', film: t('The Invincible Iron Man (2007)', 'O Invencível Homem de Ferro (2007)'), text: t('Tony Stark raises an ancient city in China, and the Mandarin with it.', 'Tony Stark traz à tona uma cidade antiga na China, e o Mandarim com ela.') },
            { n: same('2772'), kind: 'books', poster: 'doctor-strange-2007', film: t('Doctor Strange (2007)', 'Doutor Estranho (2007)'), text: t('A surgeon with ruined hands looks for a cure and finds magic.', 'Um cirurgião com as mãos arruinadas procura uma cura e encontra a magia.') },
            { n: same('555326'), kind: 'books', poster: 'next-avengers', film: t('Next Avengers: Heroes of Tomorrow (2008)', 'Os Novos Vingadores: Heróis do Amanhã (2008)'), text: t('Ultron has won, and Tony Stark raises the Avengers’ children in hiding.', 'Ultron venceu, e Tony Stark cria escondido os filhos dos Vingadores.') },
            { n: same('8096'), kind: 'books', poster: 'hulk-vs', film: t('Hulk Vs. (2009) and Thor: Tales of Asgard (2011)', 'Hulk Vs. (2009) e Thor: O Filho de Asgard (2011)'), text: t('The Hulk meets Wolverine, then Thor. Thor and Loki go on a quest when they’re young.', 'O Hulk encontra Wolverine, depois Thor. Thor e Loki partem numa missão quando jovens.') },
            { n: same('10022'), kind: 'books', poster: 'planet-hulk', film: t('Planet Hulk (2010)', 'Planeta Hulk (2010)'), text: t('Earth’s heroes send the Hulk into space, and he becomes a gladiator.', 'Os heróis da Terra mandam o Hulk para o espaço, e ele vira gladiador.') },
            { n: same('101001'), kind: 'books', poster: 'iron-man-rise-of-technovore', film: t('Iron Man: Rise of Technovore (2013) and Avengers Confidential (2014)', 'Homem de Ferro: A Batalha Contra Ezekiel Stane (2013) e Os Vingadores Confidencial (2014)'), text: t('Iron Man and Black Widow each end up working with the Punisher.', 'O Homem de Ferro e a Viúva Negra acabam, cada um, trabalhando com o Justiceiro.') },
            { n: t('No number', 'Sem número'), kind: 'none', poster: 'iron-man-hulk-heroes-united', film: t('The two Heroes United films (2013 and 2014)', 'Os dois filmes Super-Heróis Unidos (2013 e 2014)'), text: t('Iron Man teams up with the Hulk, then with Captain America.', 'O Homem de Ferro se une ao Hulk, depois ao Capitão América.') },
            { n: t('No number', 'Sem número'), kind: 'none', poster: 'frost-fight', film: t('Marvel Super Hero Adventures: Frost Fight! (2015)', 'Aventuras dos Super-Heróis da Marvel: A Luta no Gelo (2015)'), text: t('Loki and a frost giant try to steal Santa’s power, and the Avengers go after them.', 'Loki e um gigante de gelo tentam roubar o poder do Papai Noel, e os Vingadores vão atrás deles.') },
            { n: same('12041'), kind: 'books', poster: 'hulk-where-monsters-dwell', film: t('Hulk: Where Monsters Dwell (2016)', 'O Incrível Hulk: Onde os Monstros Habitam (2016)'), text: t('Doctor Strange sends the Hulk into a world of nightmares on Halloween.', 'O Doutor Estranho manda o Hulk para um mundo de pesadelos no Halloween.') },
            { n: same('18878'), kind: 'books', poster: 'marvel-rising-secret-warriors', film: t('Marvel Rising: Secret Warriors (2018)', 'Marvel Rising: Guerreiros Secretos (2018)'), text: t('Ms. Marvel and Squirrel Girl are best friends learning to be heroes.', 'Ms. Marvel e a Garota Esquilo são melhores amigas aprendendo a ser heroínas.') },
          ] },
        ] },
      ],
    },
    // ---- 9 -----------------------------------------------------------------
    {
      title: t('Where to start', 'Por onde começar'),
      short: t('Where to start', 'Por onde começar'),
      spoils: [],
      blocks: [
        { read: [{ spoils: [], full: t(
          'Four films and shows take you across the MCU’s Earths. Watch them in this order and the numbers on this page will mean something.',
          'Quatro filmes e séries levam você pelas Terras do MCU. Assista nesta ordem e os números desta página vão fazer sentido.',
        ) }] },
        { stops: [
          { title: 'loki-s1', spoils: [], why: t('Where one timeline becomes many.', 'Onde uma linha do tempo vira muitas.') },
          { title: MOM, spoils: [], why: t('A long visit to Earth-838.', 'Uma longa visita à Terra-838.') },
          { title: DPW, spoils: [], why: t('Fox’s X-Men get their number.', 'Os X-Men da Fox ganham seu número.') },
          { title: 'fantastic-four', spoils: [], why: t('A whole Earth that works differently.', 'Uma Terra inteira que funciona de outro jeito.') },
        ] },
        { aside: {
          title: t('And Avengers: Doomsday?', 'E Vingadores: Doutor Destino?'),
          body: t(
            'The film opened on December 18, 2026, and it has more to say about some of these Earths. For now, this page adds only Earth-1438 from it, in chapter 5. An update will add the rest.',
            'O filme estreou em 17 de dezembro de 2026 e tem mais a dizer sobre algumas destas Terras. Por enquanto, esta página acrescenta só a Terra-1438, no capítulo 5. O resto entra numa atualização.',
          ),
        } },
      ],
    },
  ],
};

/** The places a chapter lists under its name in "In this explainer". `also`,
 *  `films`: its heading and the posters it shows, for the panel's search. */
export type ChapterPlace = { at: string; n: Loc; name?: Loc; earth?: string; needs?: string[]; also?: Loc[]; films?: EarthPlace['posters']; of?: EarthPlace['of'] };
export const rowId = (poster: string) => 'row-' + poster;
export const chapterPlaces = (blocks: readonly object[]): ChapterPlace[] => (blocks as EarthsBlock[]).flatMap((b): ChapterPlace[] => {
  if ('places' in b) return b.places.map((p) => ({ at: p.id, n: p.short.n, name: p.short.name, earth: p.earth, needs: b.needs, also: [p.name, p.whose].flatMap((x) => x || []), films: p.posters, of: p.of }));
  if ('fold' in b) return [{ at: b.fold.id, n: b.fold.short.n }];
  if ('rows' in b) return b.rows.flatMap((g) => g.items.map((r) => ({ at: rowId(r.poster), n: r.n, name: r.film, films: [r.poster] })));
  return [];
});

/** Every title a block of this layout gives away. Earth-1438 isn't here: it
 *  stays folded in both modes, so the page gives nothing away by itself. */
export const earthsBlockSpoils = (b: EarthsBlock): string[] => {
  if ('read' in b) return b.read.flatMap((r) => r.spoils);
  if ('places' in b) return [...(b.needs || []), ...b.places.flatMap((p) => [...p.spoils, ...p.facts.flatMap((f) => f.spoils || [])])];
  if ('ways' in b) return b.ways.flatMap((w) => w.needs);
  if ('variants' in b) return b.variants.flatMap((v) => [...v.spoils, ...(v.needs || [])]);
  if ('callout' in b || 'moment' in b) return b.needs;
  return [];
};
