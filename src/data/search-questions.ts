// The questions search answers when someone types one (Notion "Search: read a
// typed question and show the questions we answer", V7 Batch 6; the design is
// Explorations' search page, Round 1, option C: Andre, 2026-12-23, "Go with
// option C for search").
//
// Two lists, both in English and Portuguese:
// - SEARCH_QUESTIONS: each question, the Explainer that answers it and the
//   chapter it opens at;
// - QUESTION_TOPICS: what a typed question can be about, and the questions
//   that fit it, closest first. Search shows the first two that may show.
//
// The words that lead to a topic are QUESTION_WORDS, and the reading itself is
// src/lib/search-ask.ts. No AI: it matches words, not meaning, so a word
// nobody listed ("web suit") finds nothing until it's added here.
//
// Adding a question: its chapter must be the one that answers it, `needs` the
// titles that must be Seen before First watch may show it (the same rule as
// the chapter's own heading in explainers-data.ts), and at least one question
// without `needs` in every topic, so First watch always has an answer.
// qa/test-searchask.js checks all three.

import type { Loc } from './explainers-data';

export type SearchQuestion = {
  id: string;
  q: Loc;
  /** The Explainer that answers it (its permanent id). */
  explainer: string;
  /** The chapter it opens at, counted from 1; left out, the top of the page. */
  chapter?: number;
  /** First watch leaves the question out until every one of these is Seen:
   *  the page hides that chapter's heading until then too. */
  needs?: string[];
  /** Other ways to ask it, read once the text is past its opening word ("what
   *  should i watch"); the row always shows `q`. */
  also?: Partial<Record<keyof Loc, string[]>>;
};

export const SEARCH_QUESTIONS: SearchQuestion[] = [
  // The Multiverse, explained
  { id: 'universes', explainer: 'multiverse-explained', chapter: 1, q: { en: 'Why are there so many universes?', 'pt-BR': 'Por que existem tantos universos?' } },
  { id: 'sacred-timeline', explainer: 'multiverse-explained', chapter: 1, q: { en: 'What is the Sacred Timeline?', 'pt-BR': 'O que é a Linha do Tempo Sagrada?' } },
  { id: 'multiverse-cause', explainer: 'multiverse-explained', chapter: 1, q: { en: 'What caused the Multiverse?', 'pt-BR': 'O que causou o Multiverso?' } },
  { id: 'tva', explainer: 'multiverse-explained', chapter: 1, q: { en: 'What is the TVA?', 'pt-BR': 'O que é a AVT?' } },
  { id: 'which-earths', explainer: 'multiverse-explained', chapter: 2, q: { en: 'Which Earths does the MCU follow?', 'pt-BR': 'Quais Terras o MCU acompanha?' } },
  // Every Spider-Man in the MCU
  { id: 'spider-men', explainer: 'every-spider-man', q: { en: 'Who are all the Spider-Men?', 'pt-BR': 'Quem são todos os Homens-Aranha?' } },
  { id: 'peter-parkers', explainer: 'every-spider-man', chapter: 1, q: { en: 'How many Peter Parkers are there?', 'pt-BR': 'Quantos Peter Parkers existem?' } },
  // Every Loki in the MCU
  { id: 'lokis', explainer: 'every-loki', q: { en: 'How many Lokis are there?', 'pt-BR': 'Quantos Lokis existem?' } },
  { id: 'sylvie', explainer: 'every-loki', chapter: 2, needs: ['loki-s1'], q: { en: 'Is Sylvie a Loki?', 'pt-BR': 'A Sylvie é uma Loki?' } },
  { id: 'void', explainer: 'every-loki', chapter: 3, needs: ['loki-s1'], q: { en: 'What is the Void?', 'pt-BR': 'O que é o Vazio?' } },
  // The complete guide
  { id: 'what-counts', explainer: 'every-marvel-film-and-series', chapter: 1, q: { en: 'What counts as the MCU?', 'pt-BR': 'O que faz parte do MCU?' } },
  // No chapter is about watch order; the first one lists the seven eras in
  // story order and says the ways to follow them. Where it opens is Andre's
  // to confirm.
  { id: 'watch-order', explainer: 'every-marvel-film-and-series', chapter: 1, q: { en: 'What order should I watch in?', 'pt-BR': 'Em que ordem devo assistir?' },
    also: { en: ['What should I watch?'], 'pt-BR': ['O que devo assistir?'] } },
];

/** What a typed question can be about, with the questions that fit it, closest
 *  first. */
export const QUESTION_TOPICS = {
  universes: ['universes', 'sacred-timeline', 'multiverse-cause'],
  cause: ['multiverse-cause', 'sacred-timeline', 'universes'],
  timeline: ['sacred-timeline', 'tva', 'multiverse-cause'],
  tva: ['tva', 'sacred-timeline'],
  earths: ['which-earths', 'universes'],
  // Two Earths colliding. No Explainer covers incursions yet (Every Earth
  // will), so the closest is why there are many.
  incursion: ['universes', 'which-earths'],
  spider: ['spider-men', 'peter-parkers'],
  peter: ['peter-parkers', 'spider-men'],
  loki: ['lokis', 'sylvie', 'tva'],
  sylvie: ['sylvie', 'lokis', 'tva'],
  void: ['void', 'lokis', 'tva'],
  order: ['watch-order', 'what-counts'],
  counts: ['what-counts', 'watch-order'],
} satisfies Record<string, string[]>;
export type QuestionTopic = keyof typeof QUESTION_TOPICS;

/** When nothing is found: two to try, from two different Explainers, neither
 *  ever held back (Notion "Search: say when nothing is found, with questions
 *  to try"). */
export const QUESTIONS_TO_TRY = ['universes', 'spider-men'];

// ---------------------------------------------------------------------------
// Questions from the first word (Notion "Search: suggest questions from the
// first word, including ones made from our data", V7 Batch 6; Explorations,
// page 42, options F and H: Andre, 2026-12-23, "Yes to your picks, F and H").
// ---------------------------------------------------------------------------

/** The words a question opens with: typed whole, search lists the questions
 *  that start that way. Left out: words that open a question but are common in
 *  names or too short to mean one ("is", "em"); those list a question only
 *  when nothing else matches. */
export const OPENING_WORDS = ['what', 'who', 'how', 'why', 'when', 'where', 'which', 'o que', 'quem', 'quantos', 'por que', 'quando', 'onde', 'quais'];
/** Other spellings of an opening word, and what each is read as. */
export const OPENING_SPELLINGS: Record<string, string> = { whats: 'what is', oq: 'o que', oque: 'o que', porque: 'por que', pq: 'por que', qual: 'quais', quantas: 'quantos' };

/** Every question, in the order the list shows them. */
export const QUESTION_ORDER = ['watch-order', 'tva', 'what-counts', 'sacred-timeline', 'multiverse-cause', 'void', 'universes', 'spider-men', 'which-earths', 'peter-parkers', 'lokis', 'sylvie'];

/** The question that follows when only one is left; else its topic's second. */
export const QUESTION_NEXT: Record<string, string> = { universes: 'multiverse-cause' };

/** Questions made from the catalog, one per title or character. The answer is
 *  the row's second line (search-suggest.tsx). Andre approved the
 *  Portuguese (2026-12-23). No article goes before a name, so none can be
 *  wrong. `also`: other ways to start the same question. */
export type DataQuestion = 'when' | 'where' | 'who' | 'which';
export const DATA_QUESTIONS: Record<DataQuestion, { q: Loc; also?: string[] }> = {
  when: { q: { en: 'When does {title} take place?', 'pt-BR': 'Quando se passa {title}?' } },
  where: { q: { en: 'Where can I watch {title}?', 'pt-BR': 'Onde assistir {title}?' }, also: ['Where to watch {title}?', 'Onde posso assistir {title}?', 'Onde ver {title}?'] },
  who: { q: { en: 'Who plays {character}?', 'pt-BR': 'Quem interpreta {character}?' } },
  which: { q: { en: 'Which titles is {character} in?', 'pt-BR': 'Quais títulos têm {character}?' } },
};

/** Words that mean the same, in both languages, without accents. */
export const QUESTION_WORDS = {
  earth: 'earth earths universe universes reality realities dimension dimensions world worlds terra terras universo universos realidade realidades dimensao dimensoes mundo mundos',
  multiverse: 'multiverse multiverses multiverso multiversos',
  timeline: 'timeline timelines temporal sacred sagrada branch branches branching branched ramificacao ramificacoes',
  tva: 'tva avt',
  prune: 'prune prunes pruned pruning poda podam podar podado podados apaga apagam apagar',
  // The Earths' own numbers; a short one ("42", "65") means nothing alone.
  earthNumber: '616 838 828 10005 1610 199999 1127 86445 96283 120703',
  number: 'number numbers numbered numero numeros',
  incursion: 'incursion incursions incursao incursoes collide collides colliding colidem colidir crashing',
  cause: 'cause caused causes start started begin began happen happened open opened create created broke causou comecou aconteceu abriu criou surgiu nasceu',
  spider: 'spiderman spiderwoman spidey spideys aranha miranha webslinger webslingers',
  peter: 'peter peters',
  spiderActor: 'tobey maguire andrew garfield tom holland',
  loki: 'loki lokis mischief trapaca',
  variant: 'variant variants variante variantes',
  sylvie: 'sylvie',
  gator: 'alligator crocodile gator jacare crocodilo',
  void: 'void vazio',
  order: 'order ordem chronological chronologically cronologica sequence sequencia',
  watch: 'watch watching watched rewatch rewatching marathon assistir ver maratonar maratona',
  first: 'first start begin before need primeiro antes comecar comeco preciso',
  film: 'film films movie movies filme filmes show shows series serie season seasons temporada temporadas title titles titulo titulos',
  phase: 'phase phases fase fases saga sagas',
  outside: 'outside fora canon canonico sony fox disney count counts conta contam part parte studio studios estudio estudios',
  rights: 'own owns owned rights direitos dona dono',
  mcu: 'mcu ucm marvel marvels',
} satisfies Record<string, string>;
export type QuestionWord = keyof typeof QUESTION_WORDS;

/** Words that carry no topic: skipped when reading a question. */
export const FILLER_WORDS = `a an the of in on at to for from by with and or is are was were be been being do does did doing done can could should would will shall there their they them it its this that these those i me my we us you your he she his her so any some all every each many much how what whats which who whos whom whose why when where im ive id please tell explain explained explaned meaning mean means different have has had got get go goes going gone between about just really actually ever even still exist exists existed called one ones vs versus than like know want seen never not no if up out into onto over under again also too then
o os as um uma uns umas de do da dos das em na nos nas ao aos pra para por com e ou eh sao foi era ser tem ter ha existe existem existiu que qual quais quem quando onde como porque pq quantos quantas quanto quanta me eu meu minha voce isso esse essa este esta aquele aquela tudo todo toda todos todas cada tantos tantas tanto tanta diferente diferentes explicado explicada explicacao significa quer dizer sobre mais so ja afinal mesmo mesma nao sim la oq`;

/** Everyday words and common first names that also start or end a name in the
 *  catalog ("Mark Strong", "Moon Knight", "John Walker"): alone in a question
 *  they don't name anyone ("john wick", "phases of the moon"), unless it asks
 *  who plays them. Two words together still do ("moon knight"). */
export const NOT_A_NAME = `strong hero heroes heroi herois super best melhor new novo nova old last ultimo time tempo home casa war wars guerra guerras story historia day days dia dias night noite life vida world mundo black white red green grey gray silver gold branco branca verde negro negra preto prateado prateada
man men woman women homem homens mulher mulheres girl boy kid lady senhor mister king rei queen rainha doctor doutor doutora captain capitao capita professor agent agente agents agentes general detective reverend saint ancient giant gigante machine maquina human humana
future futuro next proximo proxima games game jogo cast elenco end fim final first infinity infinita forever sempre again along amanha tomorrow secret secreta secretas secretos special ultimate united unidos wonder strange estranho thing coisa what your verse zone class classe civil dance dark sombrio blind invisible invisivel fantastic fantastico
moon lua planet planeta storm tempestade thunder trovao raio torch tocha dust quake eclipse iron ferro crystal cristal glass bone rings aneis steps passos past passado eyes olhos cabeca hand fist punho stick soap sugar shake duck pato lion beast fera weasel cage castle page hill hope horn price rice crime combate charge morte medo festas ghost fantasma legion legiao knight cavaleiro soldier hunter cacador rider warrior warriors surfer walker cloak class combo movie filme serie series
aaron abby adrian alex andy angela anne ben billy bruce carol charles chase chris daniel danny dave david davis dean donald eddie emma eric frank franklin george harold harry henry howard jack jackson jake james jane janet jennifer jessica john johnny johnson jones julia kate kevin kurt kyle laura lewis lincoln lopez louis luke maria marie mark martin mary matt michael miguel mike miles molly monica nicholas nick oscar patricia patrick paul robbie robert roberto rodriguez ross russell samuel scott simon simpson stephen steve stewart taylor tommy tony torres vanessa victor victoria william williams wilson`;

/** Asking for the person behind a part: then a name that is a topic of its
 *  own ("who plays loki") finds the person. */
export const PLAYS_WORDS = 'plays played playing actor actors actress ator atores atriz interpreta interpretou interpretam';
