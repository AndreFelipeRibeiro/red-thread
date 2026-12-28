// The hero names search knows the MCU's characters by, in English and
// Brazilian Portuguese (Notion "Search: "feiticeira escarlate" doesn't find
// Wanda"). `CHARACTERS` (data.ts) and the locales hold the name each one is
// shown under ("Wanda Maximoff"); these are only for finding them, and are
// never shown. A character already shown under the hero name (Nebula, Rogue)
// needs none. The people outside the MCU carry theirs in outside-data.ts
// (`aka`); the same hero has the same names in both.
//
// `needs`: the titles that give the name away (who the Winter Soldier is, who
// takes up the shield). In First watch it finds no one until they're all Seen,
// as with anything else a title gives away (docs/STANDARDS.md, "The two
// mindsets").
//
// Only names in official or established use; the Portuguese ones are the
// Brazilian ones (approved by Andre, 2026-12-26). When a character is added,
// add theirs; qa/test-heronames.js checks that every name here finds its
// character.

export interface HeroName {
  en: string;
  'pt-BR': string;
  needs?: string[];
}

export const HERO_NAMES: Record<string, HeroName[]> = {
  tony: [{ en: 'Iron Man', 'pt-BR': 'Homem de Ferro' }],
  steve: [{ en: 'Captain America', 'pt-BR': 'Capitão América' }],
  bruce: [{ en: 'Hulk', 'pt-BR': 'Hulk' }],
  natasha: [{ en: 'Black Widow', 'pt-BR': 'Viúva Negra' }],
  clint: [{ en: 'Hawkeye', 'pt-BR': 'Gavião Arqueiro' }, { en: 'Ronin', 'pt-BR': 'Ronin', needs: ['endgame'] }],
  rhodey: [{ en: 'War Machine', 'pt-BR': 'Máquina de Combate' }],
  bucky: [{ en: 'Winter Soldier', 'pt-BR': 'Soldado Invernal', needs: ['cap-winter-soldier'] }],
  sam: [{ en: 'Falcon', 'pt-BR': 'Falcão' }, { en: 'Captain America', 'pt-BR': 'Capitão América', needs: ['falcon-winter'] }],
  wanda: [{ en: 'Scarlet Witch', 'pt-BR': 'Feiticeira Escarlate' }],
  scott: [{ en: 'Ant-Man', 'pt-BR': 'Homem-Formiga' }],
  hope: [{ en: 'The Wasp', 'pt-BR': 'Vespa' }],
  peter: [{ en: 'Spider-Man', 'pt-BR': 'Homem-Aranha' }],
  'peter-raimi': [{ en: 'Spider-Man', 'pt-BR': 'Homem-Aranha', needs: ['no-way-home'] }],
  'peter-webb': [{ en: 'Spider-Man', 'pt-BR': 'Homem-Aranha', needs: ['no-way-home'] }],
  tchalla: [{ en: 'Black Panther', 'pt-BR': 'Pantera Negra' }],
  shuri: [{ en: 'Black Panther', 'pt-BR': 'Pantera Negra', needs: ['wakanda-forever'] }],
  strange: [{ en: 'Doctor Strange', 'pt-BR': 'Doutor Estranho' }],
  quill: [{ en: 'Star-Lord', 'pt-BR': 'Senhor das Estrelas' }],
  carol: [{ en: 'Captain Marvel', 'pt-BR': 'Capitã Marvel' }],
  jane: [{ en: 'Mighty Thor', 'pt-BR': 'Poderosa Thor', needs: ['thor-love'] }],
  ross: [{ en: 'Red Hulk', 'pt-BR': 'Hulk Vermelho', needs: ['cap-brave'] }],
  matt: [{ en: 'Daredevil', 'pt-BR': 'Demolidor' }],
  fisk: [{ en: 'Kingpin', 'pt-BR': 'Rei do Crime' }],
  riri: [{ en: 'Ironheart', 'pt-BR': 'Coração de Ferro' }],
  simon: [{ en: 'Wonder Man', 'pt-BR': 'Magnum' }],
  kamala: [{ en: 'Ms. Marvel', 'pt-BR': 'Ms. Marvel' }],
  alexei: [{ en: 'Red Guardian', 'pt-BR': 'Guardião Vermelho' }],
  frank: [{ en: 'The Punisher', 'pt-BR': 'Justiceiro' }],
  'danny-rand-jones': [{ en: 'Iron Fist', 'pt-BR': 'Punho de Ferro' }],
  'benjamin-poindexter-bethel': [{ en: 'Bullseye', 'pt-BR': 'Mercenário', needs: ['daredevil-netflix-s3'] }],
  // Agents of S.H.I.E.L.D., 2026-12-28.
  'daisy-johnson-bennet': [{ en: 'Skye', 'pt-BR': 'Skye' }, { en: 'Quake', 'pt-BR': 'Tremor', needs: ['agents-of-shield-s2'] }],
  'robbie-reyes-luna': [{ en: 'Ghost Rider', 'pt-BR': 'Motoqueiro Fantasma', needs: ['agents-of-shield-s4'] }],
  'bobbi-morse-palicki': [{ en: 'Mockingbird', 'pt-BR': 'Harpia' }],
  'mike-peterson-richards': [{ en: 'Deathlok', 'pt-BR': 'Deathlok', needs: ['agents-of-shield'] }],
  tommy: [{ en: 'Speed', 'pt-BR': 'Célere', needs: ['visionquest'] }],
  billy: [{ en: 'Wiccan', 'pt-BR': 'Wiccano', needs: ['agatha'] }],
  kate: [{ en: 'Hawkeye', 'pt-BR': 'Gaviã Arqueira', needs: ['hawkeye'] }],
  jennifer: [{ en: 'She-Hulk', 'pt-BR': 'Mulher-Hulk' }],
  maya: [{ en: 'Echo', 'pt-BR': 'Eco' }],
  deadpool: [{ en: 'Deadpool', 'pt-BR': 'Deadpool' }],
  wolverine: [{ en: 'Wolverine', 'pt-BR': 'Wolverine' }],
  reed: [{ en: 'Mister Fantastic', 'pt-BR': 'Senhor Fantástico' }],
  sue: [{ en: 'Invisible Woman', 'pt-BR': 'Mulher Invisível' }],
  johnny: [{ en: 'Human Torch', 'pt-BR': 'Tocha Humana' }],
  ben: [{ en: 'The Thing', 'pt-BR': 'Coisa' }],
  doom: [{ en: 'Doctor Doom', 'pt-BR': 'Doutor Destino' }],
  marc: [{ en: 'Moon Knight', 'pt-BR': 'Cavaleiro da Lua' }],
  layla: [{ en: 'Scarlet Scarab', 'pt-BR': 'Escaravelho Escarlate', needs: ['moon-knight'] }],
  walker: [{ en: 'U.S. Agent', 'pt-BR': 'Agente Americano', needs: ['falcon-winter'] }],
  torres: [{ en: 'Falcon', 'pt-BR': 'Falcão', needs: ['cap-brave'] }],
  ghost: [{ en: 'Ghost', 'pt-BR': 'Fantasma', needs: ['ant-man-wasp'] }],
  bob: [{ en: 'Sentry', 'pt-BR': 'Sentinela', needs: ['thunderbolts'] }],
  xavier: [{ en: 'Professor X', 'pt-BR': 'Professor X' }],
  magneto: [{ en: 'Magneto', 'pt-BR': 'Magneto' }],
  beast: [{ en: 'Beast', 'pt-BR': 'Fera' }],
  nightcrawler: [{ en: 'Nightcrawler', 'pt-BR': 'Noturno' }],
  mystique: [{ en: 'Mystique', 'pt-BR': 'Mística' }],
  cyclops: [{ en: 'Cyclops', 'pt-BR': 'Ciclope' }],
  gambit: [{ en: 'Gambit', 'pt-BR': 'Gambit' }],
  jack: [{ en: 'Werewolf by Night', 'pt-BR': 'Lobisomem na Noite', needs: ['werewolf-by-night'] }],
  storm: [{ en: 'Storm', 'pt-BR': 'Tempestade' }],
  emma: [{ en: 'White Queen', 'pt-BR': 'Rainha Branca' }],
};

/** A character's hero names in both languages, less those `open` holds back. */
export function heroNames(id: string, open: (needs?: string[]) => boolean): string[] {
  return (HERO_NAMES[id] || []).filter((h) => open(h.needs)).flatMap((h) => [h.en, h['pt-BR']]);
}
