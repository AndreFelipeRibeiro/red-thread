// Story eras (Notion "Story eras and Sagas", approved by Andre 2026-12-12; the
// Figma board "✅ Story eras · approved"): the data alone, with no React and
// no window, so the title pages' text (src/share-card/page-text.ts, run by
// the build in Node) reads the same eras the app draws (app.tsx, which
// exposes them as window.MCU_storyEras). Moved here from app.tsx by Notion
// "Story eras in the page text", as Nexus events did with nexus-data.ts.
//
// The story in seven named chapters. An era starts at a title in story order
// (each boundary is a turning point, not a round year), so a title's era is
// the last era whose first title comes at or before it; After Secret Wars
// starts after Avengers: Secret Wars. The years are each era's secondary line
// (era.years); `from` years feed the time bars' bottom row, which names an era
// by the year it starts.

export type StoryEra = {
  /** The title the era starts at, in story order (null: from the start). */
  start?: string | null;
  /** The era starts right after this title instead. */
  after?: string;
  /** Its years: from (null: "Before <to>") to (null: "<from> on"). */
  from: number | null;
  to: number | null;
};

export const STORY_ERAS: StoryEra[] = [
  { start: null, from: null, to: 2012 },
  { start: 'avengers', from: 2012, to: 2015 },
  { start: 'civil-war', from: 2016, to: 2018 },
  // The Blip holds Avengers: Endgame alone, between The Snap and The return
  // (Andre, 2026-12-12: the two "work better when bookending Endgame").
  { start: 'endgame', from: 2018, to: 2023 },
  { start: 'wandavision', from: 2023, to: 2024 },
  // The Multiverse opens with Loki season 1, where the timeline branches
  // (Andre, 2026-12-12).
  { start: 'loki-s1', from: 2024, to: 2027 },
  // After Secret Wars: renamed with Phase 7 once Marvel names what follows.
  { after: 'secret-wars', from: 2028, to: null },
];

// The turning point that ends each era but the last (era.turn.N names the one
// between era N-1 and era N), with the titles its card lists.
export const STORY_TURNS: (string[] | null)[] = [null, ['avengers'], ['civil-war'], ['infinity-war', 'endgame'], ['endgame'], ['loki-s1'], ['secret-wars']];

// Each turning point's year, as its label on the Multiverse says it
// ("The Snap · 2018"; era.turnLabel).
export const TURN_YEARS = [0, 2012, 2016, 2018, 2023, 2024, 2027];

export const ERA_STARTS = STORY_ERAS.slice(1).map((e) => e.from as number);

/** A title's story year from its story label ("2018", "c. 965 BC"). */
export function storyYear(t: { story?: string }): number | null {
  const m = /(\d{3,4})/.exec(t.story || '');
  if (!m) return null;
  return /BC/.test(t.story || '') ? -Number(m[1]) : Number(m[1]);
}

/** Where each era begins in story order (chronOrder), from the whole catalog,
 *  so a filtered set still gets every title's own era. */
export function eraStartOrders(titles: { id: string; chronOrder: number }[]): number[] {
  const order: Record<string, number> = {};
  titles.forEach((t) => { order[t.id] = t.chronOrder; });
  return STORY_ERAS.map((e) => (e.start ? (order[e.start] ?? Infinity) : e.after ? (order[e.after] ?? Infinity) + 0.5 : -Infinity));
}

/** The era a story position falls in, given eraStartOrders. */
export function eraAt(starts: number[], chronOrder: number): number {
  let era = 0;
  starts.forEach((s, i) => { if (chronOrder >= s) era = i; });
  return era;
}

/** An era's years ("Before 2012", "2012–2015", "2028 on"), in the language
 *  `tr` speaks. */
export function eraYearsWith(tr: (key: string, vars: Record<string, number>) => string, i: number): string {
  const e = STORY_ERAS[i];
  if (!e) return '';
  if (e.from === null) return tr('era.before', { year: e.to as number });
  if (e.to === null) return tr('era.on', { year: e.from });
  return `${e.from}–${e.to}`;
}

/** Marvel's Saga for a phase (saga.N): The Infinity Saga over Phases 1–3, The
 *  Multiverse Saga over 4–6, After Secret Wars over 7. */
export const sagaOfPhase = (phase: number) => (phase <= 3 ? 1 : phase <= 6 ? 2 : 3);
