// How long a new film stays "in theaters" (Andre, 2026-12-19, Notion
// "Search: keep Doomsday leading the empty box while it's in theaters"):
// about 30 days after its release date it keeps leading what the app shows as
// "the next release", and then the next dated release takes over. One number,
// read by Search's empty box and by the Catch up guides (Notion "Guides: the
// Doomsday guide follows the in-theaters rule": it leads Guides while its
// film is in theaters, then turns into a story guide), so both switch over on
// the same day.
export const IN_THEATERS_DAYS = 30;

/** True while a film released on `release` (YYYY-MM-DD) is in theaters on
 *  `today` (YYYY-MM-DD): from its release day through the 29 days after. */
export function inTheaters(release: string, today: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(release) || !/^\d{4}-\d{2}-\d{2}$/.test(today) || release > today) return false;
  const days = (Date.parse(today + 'T00:00:00Z') - Date.parse(release + 'T00:00:00Z')) / 86400000;
  return days < IN_THEATERS_DAYS;
}

/** The first day a film released on `release` (YYYY-MM-DD) is no longer in
 *  theaters, IN_THEATERS_DAYS after its release day; null without a date. */
export function leavesTheaters(release: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(release)) return null;
  return new Date(Date.parse(release + 'T00:00:00Z') + IN_THEATERS_DAYS * 86400000).toISOString().slice(0, 10);
}

// The guides read the rule on `window`: src/data/guides.ts imports nothing,
// because the link-preview step (scripts/og-previews.js) runs the data files
// on their own. main.ts loads this file just before the guides, and the
// link-preview step loads it first.
if (typeof window !== 'undefined') window.MCU_IN_THEATERS = { days: IN_THEATERS_DAYS, inTheaters, leavesTheaters };
