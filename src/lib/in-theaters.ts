// How long a new film stays "in theaters" (Andre, 2026-12-19, Notion
// "Search: keep Doomsday leading the empty box while it's in theaters"):
// about 30 days after its release date it keeps leading what the app shows as
// "the next release", and then the next dated release takes over. One number,
// read by Search's empty box and by anything else that needs the same rule
// (the Catch up guides may).
export const IN_THEATERS_DAYS = 30;

/** True while a film released on `release` (YYYY-MM-DD) is in theaters on
 *  `today` (YYYY-MM-DD): from its release day through the 29 days after. */
export function inTheaters(release: string, today: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(release) || !/^\d{4}-\d{2}-\d{2}$/.test(today) || release > today) return false;
  const days = (Date.parse(today + 'T00:00:00Z') - Date.parse(release + 'T00:00:00Z')) / 86400000;
  return days < IN_THEATERS_DAYS;
}
