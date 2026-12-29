// Descriptions written by hand for search results and link previews (Notion
// "Findability 23"; approved by Andre, 2026-12-27), keyed as search-titles.ts.
// Only the build reads them (scripts/og-previews.js and the pages it writes),
// so they are not part of the app's download. A page not listed here keeps its
// own blurb. {mcu_total}, {outside_total}, {first_title} and {last_title} are
// filled from the data; a number written out is the page's own count.
import type { Localized, Title } from '../types/catalog';

export const SEARCH_DESCRIPTIONS: Record<string, Localized> = {
  titles: {
    en: 'Every Marvel Cinematic Universe film and series, from {first_title} to {last_title}, with release dates and the characters that connect them.',
    'pt-BR': 'Todos os filmes e séries do Universo Cinematográfico Marvel, de {first_title} a {last_title}, e os personagens que os conectam.',
  },
  characters: {
    en: 'Every MCU character on Red Thread, from Tony Stark to Yelena Belova: the actor, the first title, and every film and series they’re in.',
    'pt-BR': 'Todos os personagens do MCU no Red Thread, de Tony Stark a Yelena Belova: quem interpreta, o primeiro título e cada filme e série em que aparecem.',
  },
  guides: {
    en: 'Short watch orders for the MCU by saga, character and team, what to see before a new release, and Explainers on Loki, Spider-Man and the multiverse.',
    'pt-BR': 'Ordens curtas para ver o MCU por saga, personagem e equipe, o que ver antes de cada estreia, e explicativos sobre Loki, Homem-Aranha e o multiverso.',
  },
  'before-doomsday': {
    en: 'Twelve films and series that set up Avengers: Doomsday, in order, about 33 hours in all. Nothing about the film itself.',
    'pt-BR': 'Doze filmes e séries que preparam Vingadores: Doutor Destino, em ordem, cerca de 33 horas no total. Nada sobre o filme em si.',
  },
  'before-secret-wars': {
    en: 'Six films and series to watch before Avengers: Secret Wars, in order. Nothing about Secret Wars itself.',
    'pt-BR': 'Seis filmes e séries para ver antes de Vingadores: Guerras Secretas, em ordem. Nada sobre Guerras Secretas em si.',
  },
  'infinity-saga': {
    en: 'The Infinity Saga has 23 films. These twelve carry the main story, from Iron Man to Avengers: Endgame, in the order to watch them. About 27 hours.',
    'pt-BR': 'A Saga do Infinito tem 23 filmes. Estes doze levam a história principal, de Homem de Ferro a Vingadores: Ultimato, na ordem certa. Cerca de 27 horas.',
  },
  'multiverse-saga': {
    en: 'Six films and series that carry the main story of the Multiverse Saga, from Loki to Deadpool & Wolverine, in order. About 19 hours.',
    'pt-BR': 'Seis filmes e séries que levam a história principal da Saga do Multiverso, de Loki a Deadpool & Wolverine, em ordem. Cerca de 19 horas.',
  },
  avengers: {
    en: 'The Avengers films in order, with Captain America: Civil War in its place, from The Avengers (2012) to Endgame. Five films, about 13 hours.',
    'pt-BR': 'Os filmes dos Vingadores em ordem, com Capitão América: Guerra Civil no lugar certo, de Os Vingadores (2012) a Ultimato. Cinco filmes, cerca de 13 horas.',
  },
  'spider-man': {
    en: 'Seven MCU films with Tom Holland’s Spider-Man, in order, from Captain America: Civil War to Spider-Man: Brand New Day. About 17 hours.',
    'pt-BR': 'Sete filmes do MCU com o Homem-Aranha de Tom Holland, em ordem, de Capitão América: Guerra Civil a Homem-Aranha: Um Novo Dia. Cerca de 17 horas.',
  },
  'iron-man': {
    en: 'Eight films that follow Robert Downey Jr.’s Tony Stark, in order, from Iron Man (2008) to Avengers: Endgame. About 19 hours.',
    'pt-BR': 'Oito filmes com o Tony Stark de Robert Downey Jr., em ordem, de Homem de Ferro (2008) a Vingadores: Ultimato. Cerca de 19 horas.',
  },
  'captain-america': {
    en: 'Steve Rogers and Sam Wilson in nine films and series, in order, from The First Avenger to Brave New World. About 24 hours.',
    'pt-BR': 'Steve Rogers e Sam Wilson em nove filmes e séries, em ordem, de O Primeiro Vingador a Admirável Mundo Novo. Cerca de 24 horas.',
  },
  thor: {
    en: 'Seven films that follow Chris Hemsworth’s Thor, in order, from Thor (2011) to Thor: Love and Thunder. About 16 hours.',
    'pt-BR': 'Sete filmes com o Thor de Chris Hemsworth, em ordem, de Thor (2011) a Thor: Amor e Trovão. Cerca de 16 horas.',
  },
  hulk: {
    en: 'Six films that follow Bruce Banner and the Hulk, in order, from The Incredible Hulk (2008) to Avengers: Endgame. About 14 hours.',
    'pt-BR': 'Seis filmes com Bruce Banner e o Hulk, em ordem, de O Incrível Hulk (2008) a Vingadores: Ultimato. Cerca de 14 horas.',
  },
  'black-widow': {
    en: 'Natasha Romanoff and Yelena Belova in seven films and series, in order, from The Avengers (2012) to Thunderbolts*. About 19 hours.',
    'pt-BR': 'Natasha Romanoff e Yelena Belova em sete filmes e séries, em ordem, de Os Vingadores (2012) a *Os Novos Vingadores. Cerca de 19 horas.',
  },
  'doctor-strange': {
    en: 'Five films that follow Benedict Cumberbatch’s Doctor Strange, in order, from Doctor Strange (2016) to Multiverse of Madness. About 12 hours.',
    'pt-BR': 'Cinco filmes com o Doutor Estranho de Benedict Cumberbatch, em ordem, de Doutor Estranho (2016) a Multiverso da Loucura. Cerca de 12 horas.',
  },
  wanda: {
    en: 'Four films and one series that follow Elizabeth Olsen’s Wanda Maximoff, in order, from Avengers: Age of Ultron to Multiverse of Madness. About 15 hours.',
    'pt-BR': 'Quatro filmes e uma série com a Wanda Maximoff de Elizabeth Olsen, em ordem, de Vingadores: Era de Ultron a Multiverso da Loucura. Cerca de 15 horas.',
  },
  loki: {
    en: 'Tom Hiddleston’s Loki in five films and two seasons of his own series, in the order to watch them. About 22 hours.',
    'pt-BR': 'O Loki de Tom Hiddleston em cinco filmes e duas temporadas da própria série, na ordem para assistir. Cerca de 22 horas.',
  },
  'black-panther': {
    en: 'Four films with T’Challa and Shuri, in order, from Captain America: Civil War to Black Panther: Wakanda Forever. About 10 hours.',
    'pt-BR': 'Quatro filmes com T’Challa e Shuri, em ordem, de Capitão América: Guerra Civil a Pantera Negra: Wakanda Para Sempre. Cerca de 10 horas.',
  },
  'ant-man': {
    en: 'Five films that follow Paul Rudd’s Scott Lang, in order, from Ant-Man (2015) to Ant-Man and the Wasp: Quantumania. About 11 hours.',
    'pt-BR': 'Cinco filmes com o Scott Lang de Paul Rudd, em ordem, de Homem-Formiga (2015) a Homem-Formiga e a Vespa: Quantumania. Cerca de 11 horas.',
  },
  'captain-marvel': {
    en: 'Carol Danvers, Monica Rambeau and Kamala Khan in five films and series, in order, from Captain Marvel to The Marvels. About 18 hours.',
    'pt-BR': 'Carol Danvers, Monica Rambeau e Kamala Khan em cinco filmes e séries, em ordem, de Capitã Marvel a As Marvels. Cerca de 18 horas.',
  },
  guardians: {
    en: 'The Guardians of the Galaxy trilogy in order, with the two Avengers films and the Holiday Special in their places. About 13 hours.',
    'pt-BR': 'A trilogia dos Guardiões da Galáxia em ordem, com os dois filmes dos Vingadores e o Especial de Festas no lugar certo. Cerca de 13 horas.',
  },
  thunderbolts: {
    en: 'Five films and series that introduce the Thunderbolts* team, in order, and then the film itself. About 19 hours.',
    'pt-BR': 'Cinco filmes e séries que apresentam a equipe de *Os Novos Vingadores, em ordem, e depois o próprio filme. Cerca de 19 horas.',
  },
  'next-generation': {
    en: 'Kate Bishop, America Chavez, Kamala Khan, Cassie Lang and Riri Williams: seven films and series that introduce the MCU’s young heroes, in order.',
    'pt-BR': 'Kate Bishop, America Chavez, Kamala Khan, Cassie Lang e Riri Williams: sete filmes e séries que apresentam os jovens heróis do MCU, em ordem.',
  },
  animated: {
    en: 'Marvel Studios’ animated series in order, from What If…? to Marvel Zombies, and which reality each one is set in. About 25 hours.',
    'pt-BR': 'As séries animadas da Marvel Studios em ordem, de What If…? a Marvel Zumbis, e em que realidade cada uma se passa. Cerca de 25 horas.',
  },
  cosmic: {
    en: 'The Guardians, the Kree, the Skrulls, the Eternals and the Fantastic Four: five films about the universe beyond Earth, in order. About 10 hours.',
    'pt-BR': 'Guardiões, Kree, Skrulls, Eternos e Quarteto Fantástico: cinco filmes que vão além da Terra, em ordem. Cerca de 10 horas.',
  },
  'street-level': {
    en: 'New York’s neighborhood heroes in order: Hawkeye, Echo, two seasons of Daredevil: Born Again and The Punisher: One Last Kill. About 24 hours.',
    'pt-BR': 'Os heróis de bairro de Nova York em ordem: Gavião Arqueiro, Eco, duas temporadas de Demolidor: Renascido e O Justiceiro. Cerca de 24 horas.',
  },
  mystic: {
    en: 'Sorcerers, witches and monsters: six films and series on the MCU’s mystic side, in order, from Doctor Strange to Agatha All Along. About 22 hours.',
    'pt-BR': 'Feiticeiros, bruxas e monstros: seis filmes e séries do lado místico do MCU, em ordem, de Doutor Estranho a Agatha Desde Sempre. Cerca de 22 horas.',
  },
  'infinity-stones': {
    en: 'Space, Mind, Reality, Power, Time and Soul: the six Infinity Stones and the film to watch for each one, in order. Six films, about 13 hours.',
    'pt-BR': 'Espaço, Mente, Realidade, Poder, Tempo e Alma: as seis Joias do Infinito e o filme para ver cada uma, em ordem. Seis filmes, cerca de 13 horas.',
  },
  thanos: {
    en: 'The three films that tell Thanos’s story, in order: Guardians of the Galaxy, Avengers: Infinity War and Avengers: Endgame. About 8 hours.',
    'pt-BR': 'Os três filmes que contam a história de Thanos, em ordem: Guardiões da Galáxia, Vingadores: Guerra Infinita e Ultimato. Cerca de 8 horas.',
  },
  'every-loki': {
    en: 'Which Loki is the one in the series? Meet the eleven Lokis of the MCU, from Thor’s brother to the TVA’s variants: who each one is, and where to see them.',
    'pt-BR': 'Qual Loki é o da série? Conheça os onze Lokis do MCU, do irmão de Thor às variantes da AVT: quem é cada um e onde ver.',
  },
  'every-spider-man': {
    en: 'How many Spider-Men are in the MCU? There are five Peter Parkers, starting with Tom Holland’s: who each one is, and where to see him.',
    'pt-BR': 'Quais são os Homens-Aranha do MCU? São cinco Peter Parkers, a começar pelo de Tom Holland: quem é cada um e onde ver.',
  },
  'multiverse-explained': {
    en: 'How the multiverse works in the MCU, in 9 minutes: the Sacred Timeline, how it branches, and the Earths the films and series visit.',
    'pt-BR': 'Como funciona o multiverso no MCU, em 9 minutos: a Linha do Tempo Sagrada, como ela se ramifica e as Terras que os filmes e séries visitam.',
  },
  'marvels-earths': {
    en: 'More than 40 numbered Earths from Marvel’s films and series: what’s different on each, who lives there, where to see it, and where its number comes from.',
    'pt-BR': 'Mais de 40 Terras numeradas dos filmes e séries da Marvel: o que muda em cada uma, quem vive lá, onde ver e de onde vem o número.',
  },
  'every-marvel-film-and-series': {
    en: 'All {mcu_total} MCU titles and {outside_total} more from other studios, from Fox’s X-Men to Sony’s Spider-Man, grouped by studio.',
    'pt-BR': 'Os {mcu_total} títulos do MCU e mais {outside_total} de outros estúdios, dos X-Men da Fox ao Homem-Aranha da Sony, agrupados por estúdio.',
  },
  // The page's own first paragraph (locales, explainers.intro).
  explainers: {
    en: 'Each one takes a single question about Marvel, like who every Loki is or how magic works, and answers it from the start.',
    'pt-BR': 'Cada um parte de uma só pergunta sobre a Marvel, como quem é cada Loki ou como funciona a magia, e responde desde o começo.',
  },
  collections: {
    en: 'Pick a character, a team or a saga and get a short MCU watch order, from 3 to 12 films and series each.',
    'pt-BR': 'Escolha um personagem, uma equipe ou uma saga e veja uma ordem curta para assistir ao MCU, de 3 a 12 filmes e séries cada.',
  },
};

/** What the slots say today. `name` gives a title's name in the page's
 *  language, `outside` how many works the site has outside the MCU. */
export function handSlots(titles: Title[], name: (t: Title) => string, outside: number): Record<string, string | number> {
  const byRelease = [...titles].sort((a, b) => (a.release < b.release ? -1 : a.release > b.release ? 1 : a.chronOrder - b.chronOrder));
  const label = (t: Title) => `${name(t)} (${t.year})`;
  return { mcu_total: titles.length, outside_total: outside, first_title: label(byRelease[0]), last_title: label(byRelease[byRelease.length - 1]) };
}

/** A page's description, its slots filled; null when none is written. */
export function handDescription(id: string, lang: string, slots: Record<string, string | number>): string | null {
  const d = SEARCH_DESCRIPTIONS[id];
  if (!d) return null;
  return ((lang === 'pt-BR' && d['pt-BR']) || d.en).replace(/\{(\w+)\}/g, (m, k: string) => (slots[k] != null ? String(slots[k]) : m));
}
