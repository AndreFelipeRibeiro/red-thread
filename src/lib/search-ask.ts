// Reads a question typed in the search box (Notion "Search: read a typed
// question and show the questions we answer", V7 Batch 6). No AI, and only
// asked when search itself, near matches included, finds nothing
// (search-suggest.tsx), so no search that already works changes.
//
// 1. Clean up: case and accents go, "spider man" and "linha do tempo" become
//    one word, filler words are skipped, and a topic word of six letters or
//    more may be one letter off ("timline").
// 2. A whole name inside the question ("who plays yelena") finds that person
//    or title.
// 3. Otherwise the words pick a topic; of several, the most specific.
// 4. The topic picks the questions (src/data/search-questions.ts).
//
// Pure: it knows nothing of React, the catalog or First watch.

import { EARTH_NUMBERS, FILLER_WORDS, NOT_A_NAME, OPENING_SPELLINGS, OPENING_WORDS, PLAYS_WORDS, QUESTION_WORDS, type QuestionTopic, type QuestionWord, type SearchQuestion } from '../data/search-questions';
import { variants, withinOne } from './search-match';

const set = (s: string): Set<string> => new Set(s.split(/\s+/).filter(Boolean));
const FILLER = set(FILLER_WORDS), PLAIN = set(NOT_A_NAME), PLAYS = set(PLAYS_WORDS);
const GROUP = new Map<string, QuestionWord>();
(Object.keys(QUESTION_WORDS) as QuestionWord[]).forEach(g => QUESTION_WORDS[g].split(' ').forEach(w => {
  // "start" and "begin" are in two groups: the first one listed keeps them,
  // and FIRST reads them on their own.
  if (!GROUP.has(w)) GROUP.set(w, g);
}));
const FIRST = set(QUESTION_WORDS.first);

// Asking what to watch, or in what order.
const WATCHING = set(QUESTION_WORDS.watch + ' ' + QUESTION_WORDS.order);
const BEFORE = set('before antes');

const NEAR_WORD_MIN = 6;
// Names that are topics too: the topic answers. "who plays loki" still finds
// the person; "who plays spider-man" is what Every Spider-Man answers.
const PLAYED_NAMES = new Set(['loki', 'peter', 'peter parker', 'parker', 'sylvie']);
const TOPIC_NAMES = new Set([...PLAYED_NAMES, 'lokis', 'spiderman', 'aranha', 'tva', 'avt', 'multiverse', 'multiverso', 'void', 'vazio']);

/** The text as whole words: "Homem-Aranha: Sem Volta" → aranha, sem, volta. */
export function askWords(text: string): string[] {
  return String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’ʼ]/g, '')
    .replace(/spider[\s-]?m[ae]ns?\b/g, 'spiderman')
    .replace(/\b(?:homem|homens)[\s-]aranhas?\b/g, 'aranha')
    .replace(/\btime[\s-]lines?\b|\blinhas? (?:do tempo|temporal|temporais)\b/g, 'timeline')
    .replace(/\bweb[\s-]slingers?\b/g, 'webslinger')
    .replace(/\bcatch(?:ing)? up\b/g, 'watch')
    .replace(/\b(earth|terra)s?-?(\d)/g, '$1 $2')
    .split(/[^a-z0-9]+/).filter(Boolean);
}

function groupOf(word: string): QuestionWord | null {
  const g = GROUP.get(word);
  if (g) return g;
  if (word.length < NEAR_WORD_MIN || FILLER.has(word)) return null;
  for (const [w, group] of GROUP) if (w.length >= NEAR_WORD_MIN - 1 && withinOne(word, w)) return group;
  return null;
}

/** What the question is about, or null. */
export function askTopic(query: string): QuestionTopic | null {
  const words = askWords(query);
  const has = new Set<QuestionWord>();
  let unknown = 0;
  words.forEach(w => {
    const g = groupOf(w);
    if (g) has.add(g);
    else if (!FILLER.has(w)) unknown++;
  });
  const said = (...list: string[]) => words.some(w => list.includes(w));
  // "earth 65": a number too short to mean anything without the word.
  if (words.some((w, i) => /^(earth|terra)$/.test(w) && EARTH_NUMBERS.includes(words[i + 1]))) has.add('earthNumber');
  // Everyday words ("order", "phase", "start") count only when the question
  // is about watching or Marvel, or says nothing else: "how do i track my
  // order" isn't about the MCU.
  const ours = has.has('watch') || has.has('film') || has.has('mcu') || unknown === 0;
  const first = words.some(w => FIRST.has(w));
  const found: [QuestionTopic, number][] = [];
  const add = (t: QuestionTopic, weight: number) => found.push([t, weight]);

  if (has.has('incursion') && (has.has('earth') || has.has('multiverse') || said('incursion', 'incursions', 'incursao', 'incursoes'))) add('incursion', 9);
  if (has.has('peter')) add('peter', 8.5);
  if (has.has('spider')) add('spider', 8);
  if (has.has('sylvie')) add('sylvie', 8);
  if (has.has('gator')) add(has.has('loki') ? 'void' : 'loki', has.has('loki') ? 8 : 1);
  if (has.has('multiverse')) add(has.has('cause') ? 'cause' : 'universes', 7.5);
  if (has.has('tva')) add('tva', 7.2);
  if (has.has('timeline')) add(has.has('cause') ? 'cause' : 'timeline', 7);
  if (has.has('earthNumber')) add(said('616', '199999') ? 'earthNumber' : 'earths', 7);
  if (has.has('earth')) {
    if (has.has('cause') && ours) add('cause', 6.5);
    else if (said('many', 'tantos', 'tantas') && !(words[0] === 'how')) add('universes', 6.5);
    else if (said('many', 'quantas', 'quantos')) add('earthCount', 6);
    else if (has.has('number')) add('earthNumber', 6);
    else if (has.has('mcu') || said('which', 'quais', 'different', 'diferente', 'diferentes', 'other', 'outra', 'outras', 'outros', 'parallel', 'paralela', 'paralelas', 'paralelo', 'paralelos', 'alternate')) add('earths', 6);
  }
  if (has.has('loki')) add('loki', 6);
  // The kinds of magic, each with its own chapter. The words that are also
  // everyday words or half of a name count only next to "magic".
  if (has.has('necromancy')) add('necromancy', 6.4);
  if (has.has('relic')) add('relics', 6.3);
  if (said('mystic', 'misticas')) add('mysticArts', 6.2);
  if (has.has('magic')) {
    if (has.has('chaos')) add('chaosMagic', 6.2);
    else if (said('asgard', 'asgardian', 'asgardians', 'asgardiana', 'asgardiano', 'asgardianos')) add('asgardianMagic', 6.2);
    else if (said('divine', 'divina', 'god', 'gods', 'deus', 'deuses')) add('divineMagic', 6.1);
    else if (said('dark', 'sombria', 'negra')) add('darkMagic', 6.1);
    else if (said('witch', 'bruxa') && !said('scarlet')) add('witchcraft', 6.1);
    add(has.has('kind') ? 'magicKind' : 'magic', 6);
  }
  if (has.has('witches')) add('witchcraft', 6.05);
  if (has.has('order') && ours) add('order', 6);
  if (has.has('phase') && ours) add('counts', 6);
  // "what do i watch first", "where do i start"; not "when did the MCU start".
  if (ours && ((has.has('watch') && first) || (said('where', 'onde', 'should', 'devo') && said('start', 'begin', 'comecar', 'comeco')))) add('order', 5.8);
  if (has.has('prune')) add('tva', 5.5);
  if (has.has('void')) add('void', 5);
  if (has.has('outside') && (has.has('film') || has.has('mcu') || has.has('rights'))) add('counts', 5);
  // Whose variants comes first: "all the loki variants" is about Loki.
  if (has.has('variant')) add('variant', 4.5);
  // "what is the mcu", "how many marvel movies are there"
  if (unknown === 0 && !has.has('watch') && (said('mcu', 'ucm') || (has.has('mcu') && has.has('film')))) add('counts', 1);
  if (!found.length) return null;
  return found.sort((a, b) => b[1] - a[1])[0][0];
}

/**
 * The watch guide a question is about, when it asks what to watch ("thor movies
 * in order"), and the words that say so; the longest of its `about` that is in
 * the text wins. "before" is enough for a guide that is about just that ("what
 * do i need before doomsday"), and "where do i start" for any.
 */
export function askGuide(query: string, questions: SearchQuestion[]): { id: string; words: string[] } | null {
  const words = askWords(query);
  if (words.some(w => PLAYS.has(w))) return null;
  const start = words.some(w => ['where', 'onde', 'should', 'devo'].includes(w)) && words.some(w => ['start', 'begin', 'comecar', 'comeco'].includes(w));
  const watching = start || words.some(w => WATCHING.has(w)), before = words.some(w => BEFORE.has(w));
  let best: { id: string; words: string[] } | null = null;
  for (const x of questions) for (const about of x.about || []) {
    if (!watching && !(before && askWords(x.q.en).includes('before'))) continue;
    const run = askWords(about);
    if (run.length > (best ? best.words.length : 0) && words.some((_, i) => run.every((w, k) => words[i + k] === w))) best = { id: x.id, words: run };
  }
  return best;
}

/** A name in the catalog, as whole words. `person`: one word of it, the first
 *  or the last, is enough to name them ("yelena", "pugh"); a title's first
 *  word or its last ("ragnarok") too. */
export type AskName = { words: string[] };
export const askName = (name: string): AskName => ({ words: askWords(name) });

/** The runs of words in the question that could be a name, longest first. */
function runs(words: string[], plays: boolean): string[][] {
  const w = words.slice(0, 14), out: string[][] = [];
  for (let n = Math.min(6, w.length); n >= 1; n--) for (let i = 0; i + n <= w.length; i++) {
    const run = w.slice(i, i + n);
    if (run.every(x => FILLER.has(x) || /^\d+$/.test(x))) continue;
    if (n === 1 && (run[0].length < 4 || (!plays && PLAIN.has(run[0])))) continue;
    if (FILLER.has(run[n - 1]) || (FILLER.has(run[0]) && n < 3)) continue;
    out.push(run);
  }
  return out;
}

const holds = (name: string[], run: string[]): boolean => {
  const n = run.length;
  if (n === 1) return name[0] === run[0] || name[name.length - 1] === run[0];
  for (let i = 0; i + n <= name.length; i++) if (run.every((x, k) => name[i + k] === x)) return true;
  return false;
};
/** Whether `name` has the words found in the question. */
export const askHolds = (name: string, run: string[]): boolean => holds(askWords(name), run);

/** Whether the question asks who plays someone. */
export function askPlays(query: string): boolean {
  const words = askWords(query);
  return words.some(w => PLAYS.has(w)) || /\bquem (faz|fez|e o ator)\b/.test(words.join(' '));
}

/**
 * The words of the question that name someone or something in `names`, or null.
 * A name of two words or more wins over a topic ("spider-man no way home"
 * isn't about every Spider-Man); one word doesn't ("is venom part of the mcu").
 */
export function askNameIn(query: string, names: AskName[], topic: QuestionTopic | null): string[] | null {
  const words = askWords(query);
  const plays = askPlays(query);
  for (const run of runs(words, plays)) {
    const text = run.join(' ');
    if (TOPIC_NAMES.has(text) && !(plays && PLAYED_NAMES.has(text))) continue;
    if (!plays) {
      if (topic && (run.length === 1 || run.every(x => groupOf(x) === 'spiderActor'))) continue;
    }
    if (run.length === 1 && !TOPIC_NAMES.has(text) && groupOf(text) && groupOf(text) !== 'spiderActor') continue;
    if (names.some(n => holds(n.words, run))) return run;
  }
  return null;
}

/** Whether the last word is still being typed: the start (`min` letters or
 *  more) of a longer word that would find something. */
export function askUnfinished(query: string, names: AskName[], min = 3): boolean {
  if (/[^\p{L}\p{N}]$/u.test(query)) return false;
  const words = askWords(query), last = words[words.length - 1];
  if (!last || last.length < min) return false;
  const starts = (w: string) => w.length > last.length && w.startsWith(last);
  for (const w of GROUP.keys()) if (starts(w)) return true;
  return names.some(n => n.words.some(starts));
}

// ---------------------------------------------------------------------------
// A question still being typed (Notion "Search: suggest questions from the
// first word, including ones made from our data"). Nothing is guessed here:
// the text is the start of a question, letter for letter, or it isn't. Case,
// accents, spaces and punctuation don't count ("spiderman", "linha do te").
// ---------------------------------------------------------------------------

const plain = (s: string): string => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’ʼ]/g, '');
const flat = (s: string): string => plain(s).replace(/[^a-z0-9]+/g, '');

/** The typed text, its opening word spelled as the questions spell it.
 *  `only`: nothing is typed after that word. */
export type AskStart = { text: string; only: boolean };
const OPENING = new RegExp('^(' + [...OPENING_WORDS, ...Object.keys(OPENING_SPELLINGS)].map((w) => w.replace(' ', '\\s+')).join('|') + ')(?![a-z0-9])');

/** The text, when it opens with a question's first word ("what", "o que"). */
export function askStart(query: string): AskStart | null {
  const text = plain(query).trim();
  const m = OPENING.exec(text);
  if (!m) return null;
  const word = m[1].replace(/\s+/g, ' ');
  return { text: (OPENING_SPELLINGS[word] || word) + text.slice(m[0].length), only: m[0].length === text.length };
}
/** Any text of two words or more, for one that opens with another word ("is
 *  sylvie", "em que"). */
export function askAnyStart(query: string): AskStart | null {
  const text = plain(query).trim();
  return /[a-z0-9][^a-z0-9]+[a-z0-9]/.test(text) ? { text, only: false } : null;
}

/** Whether the text starts this question, or asks the whole of it. */
export function askBegins(start: AskStart, question: SearchQuestion): 'start' | 'whole' | null {
  const typed = flat(start.text);
  // The question's opening word is read as the typed one is ("quantas" as
  // "quantos"), or "Quantas Terras" would never match itself.
  const texts = Object.values(question.q).concat(start.only ? [] : Object.values(question.also || {}).flat()).map((t) => askStart(t)?.text ?? t);
  const hits = texts.map(flat).filter((t) => t.startsWith(typed));
  return !hits.length ? null : hits.includes(typed) ? 'whole' : 'start';
}

/** What is typed of a question with a name in it ("When does {title} take
 *  place?"): `name` is what follows the words before the name, '' until some
 *  of it is typed. */
export type AskPart = { name: string; after: string };
export function askTemplate(start: AskStart, template: string): AskPart | null {
  const [before, after] = template.split(/\{\w+\}/).map(flat);
  const typed = flat(start.text);
  if (before.startsWith(typed)) return { name: '', after };
  if (!typed.startsWith(before)) return null;
  // Past the words before the name: the rest as typed, spaces kept.
  let i = 0;
  for (let n = 0; n < before.length; i++) if (/[a-z0-9]/.test(start.text[i])) n++;
  return /[a-z0-9]/.test(start.text[i] || '') ? null : { name: start.text.slice(i).trim(), after };
}

/** Whether what is typed names one of `names`, from any of its words
 *  ("ragnarok"): 'whole' when the question is finished too. */
export function askNames(part: AskPart, names: string[]): 'start' | 'whole' | null {
  const typed = [part.name, part.name.replace(/^(the|o|a|os|as)\s+/, '')].flatMap(variants).map(flat).filter(Boolean);
  let found: 'start' | null = null;
  for (const name of names) {
    const words = plain(name).split(/[^a-z0-9]+/).filter(Boolean);
    for (let i = 0; i < words.length; i++) {
      const tail = words.slice(i).join('');
      for (const t of typed) {
        if (t.startsWith(tail) && t.slice(tail.length) === part.after) return 'whole';
        if (tail.startsWith(t) || (t.startsWith(tail) && part.after.startsWith(t.slice(tail.length)))) found = 'start';
      }
    }
  }
  return found;
}
