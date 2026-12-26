// The Earths search knows (Notion "Search: find Earths, eras, turning points,
// Nexus events and Sagas"): plain data, no React and no window, so search and
// the build-time page text can read one list.
//
// - Lane Earths have films and shows of their own, and a lane on the
//   Multiverse (app.tsx LANES, in that order).
// - Visited Earths have no titles of their own: a story visits them or brings
//   people from them (data.ts CROSSINGS), so the titles come from there.
// - Earth-1127 is only ever seen on a screen: a new TVA scene in the Encore
//   cut of Avengers: Endgame shows it beside Earth-10005 (Andre's screenshot,
//   2026-12-13). Casey says the two are about to collide and are at war;
//   the scene doesn't say who lives there.
//
// Names come from the locales (reality.<id>; the Sacred Timeline's number from
// lanes.sub.616). `number` makes every spelling of it match: 1127, E1127,
// :E1127 (as the TVA screen writes it), Earth 1127, Earth-1127, Terra-1127.

export type Earth = {
  /** The reality key (reality.<id> in the locales, t.reality in data.ts). */
  id: string;
  /** Its number, where it has one. */
  number?: number;
  /** It has a lane of its own on the Multiverse. */
  lane?: boolean;
  /** Seen only on a screen in this title, with this cut (editions in data.ts). */
  screen?: { title: string; edition: string };
};

export const EARTHS: Earth[] = [
  { id: '616', number: 616, lane: true },
  { id: 'tva', lane: true },
  { id: 'whatif', lane: true },
  { id: '828', number: 828, lane: true },
  { id: '10005', number: 10005, lane: true },
  { id: '86445', number: 86445, lane: true },
  { id: '838', number: 838 },
  { id: '96283', number: 96283 },
  { id: '120703', number: 120703 },
  { id: 'void' },
  { id: 'xmen' },
  { id: '1127', number: 1127, screen: { title: 'endgame', edition: 'encore' } },
];

/** Every way people write an Earth's number, in English and Portuguese. */
export const earthSpellings = (n: number) =>
  [String(n), `E${n}`, `:E${n}`, `Earth-${n}`, `Earth ${n}`, `Earth${n}`, `Terra-${n}`, `Terra ${n}`];
