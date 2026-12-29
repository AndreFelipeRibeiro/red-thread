// Titles written by hand for search results (Notion "Findability 23";
// approved by Andre, 2026-12-27): the index pages by their address, then the
// guides, Explainers and Collections by id. search-text.ts reads them; a page
// not listed here uses its own name. {mcu_total} is filled from the data. A
// number written out is the page's own count: recheck it when its list changes
// (qa/test-previews.js compares the guides').
import type { Localized } from '../types/catalog';

export const SEARCH_TITLES: Record<string, Localized> = {
  titles: { en: 'All {mcu_total} MCU films and series in release order', 'pt-BR': 'Todos os {mcu_total} filmes e séries do MCU em ordem de lançamento' },
  characters: { en: 'MCU characters: who plays them and where they appear', 'pt-BR': 'Personagens do MCU: quem interpreta e onde aparecem' },
  guides: { en: 'Marvel watch guides: what to watch, and in what order', 'pt-BR': 'Guias da Marvel: o que assistir e em que ordem' },
  'before-doomsday': { en: 'What to watch before Avengers: Doomsday', 'pt-BR': 'O que ver antes de Vingadores: Doutor Destino' },
  'before-secret-wars': { en: 'What to watch before Avengers: Secret Wars', 'pt-BR': 'O que ver antes de Vingadores: Guerras Secretas' },
  'infinity-saga': { en: 'The Infinity Saga in order: 12 essential films', 'pt-BR': 'Saga do Infinito em ordem: os 12 filmes essenciais' },
  'multiverse-saga': { en: 'The Multiverse Saga in order: 6 titles to watch', 'pt-BR': 'Saga do Multiverso em ordem: 6 títulos para ver' },
  avengers: { en: 'Avengers films in order, up to Endgame', 'pt-BR': 'Filmes dos Vingadores em ordem, até Ultimato' },
  'spider-man': { en: 'Tom Holland’s Spider-Man films in order', 'pt-BR': 'Homem-Aranha de Tom Holland: os filmes em ordem' },
  'iron-man': { en: 'Iron Man films in order: 8 to watch', 'pt-BR': 'Homem de Ferro em ordem: 8 filmes para ver' },
  'captain-america': { en: 'Captain America films and series in order', 'pt-BR': 'Capitão América em ordem: filmes e séries' },
  thor: { en: 'Thor films in order: 7 to watch', 'pt-BR': 'Thor em ordem: 7 filmes para ver' },
  hulk: { en: 'Hulk in the MCU: 6 films in order', 'pt-BR': 'Hulk no MCU: 6 filmes em ordem' },
  'black-widow': { en: 'Black Widow in order: Natasha and Yelena', 'pt-BR': 'Viúva Negra em ordem: Natasha e Yelena' },
  'doctor-strange': { en: 'Doctor Strange films in order: 5 to watch', 'pt-BR': 'Doutor Estranho em ordem: 5 filmes para ver' },
  wanda: { en: 'Wanda Maximoff in order: films and WandaVision', 'pt-BR': 'Wanda Maximoff em ordem: filmes e WandaVision' },
  loki: { en: 'Loki in order: the films and the series', 'pt-BR': 'Loki em ordem: os filmes e a série' },
  'black-panther': { en: 'Black Panther films in order: 4 to watch', 'pt-BR': 'Pantera Negra em ordem: 4 filmes para ver' },
  'ant-man': { en: 'Ant-Man films in order: 5 to watch', 'pt-BR': 'Homem-Formiga em ordem: 5 filmes para ver' },
  'captain-marvel': { en: 'Captain Marvel films and series in order', 'pt-BR': 'Capitã Marvel em ordem: filmes e séries' },
  guardians: { en: 'Guardians of the Galaxy in order: 6 to watch', 'pt-BR': 'Guardiões da Galáxia em ordem: 6 para ver' },
  thunderbolts: { en: 'Thunderbolts*: what to watch first', 'pt-BR': '*Os Novos Vingadores: o que ver antes' },
  'next-generation': { en: 'The MCU’s young heroes: 7 titles in order', 'pt-BR': 'Os jovens heróis do MCU: 7 títulos em ordem' },
  animated: { en: 'Marvel Studios animated series in order', 'pt-BR': 'Séries animadas da Marvel Studios em ordem' },
  cosmic: { en: 'The cosmic side of the MCU: 5 films in order', 'pt-BR': 'O lado cósmico do MCU: 5 filmes em ordem' },
  'street-level': { en: 'Street-level MCU: Hawkeye, Echo and Daredevil', 'pt-BR': 'Heróis das ruas no MCU: Gavião, Eco e Demolidor' },
  mystic: { en: 'The mystic side of the MCU: 6 titles in order', 'pt-BR': 'O lado místico do MCU: 6 títulos em ordem' },
  'infinity-stones': { en: 'The 6 Infinity Stones and where each one appears', 'pt-BR': 'As 6 Joias do Infinito e onde cada uma aparece' },
  thanos: { en: 'Thanos in order: the 3 films to watch', 'pt-BR': 'Thanos em ordem: os 3 filmes para ver' },
  'every-loki': { en: 'Every Loki in the MCU: all 11, explained', 'pt-BR': 'Todos os Lokis do MCU: quem são os 11' },
  'every-spider-man': { en: 'Every Spider-Man in the MCU: the 5 Peter Parkers', 'pt-BR': 'Todos os Homens-Aranha do MCU: os 5 Peter Parkers' },
  'multiverse-explained': { en: 'The MCU multiverse explained: timelines and Earths', 'pt-BR': 'O multiverso da Marvel explicado: linhas do tempo e Terras' },
  'marvels-earths': { en: 'Marvel’s Earths explained: 616, 838 and more', 'pt-BR': 'As Terras da Marvel explicadas: 616, 838 e mais' },
  'every-marvel-film-and-series': { en: 'Every Marvel film and series: the complete list', 'pt-BR': 'Todos os filmes e séries da Marvel: a lista completa' },
  explainers: { en: 'Marvel explainers: Earths, Lokis, magic and more', 'pt-BR': 'Explicativos da Marvel: Terras, Lokis, magia e mais' },
  collections: { en: 'Marvel watch orders by character, team and saga', 'pt-BR': 'Marvel por personagem, equipe e saga: o que ver' },
};
