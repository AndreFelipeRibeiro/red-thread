// Pictures the app hosts itself, in src/assets/portraits/, where TMDB's own
// photo doesn't work (Notion "Every Spider-Man: show each Spider-Man's actor
// photo larger"; Explorations "✅ 35 · Spider-Man actor photos", the approved
// board, 2026-12-17). TMDB's profile photos are framed so tight that a circle
// cuts into the head, so the round faces are each actor cut out of their own
// photo and set on a flat color matching its backdrop: nothing blurred or
// made up. The two animated Peters have no photo on TMDB at all; theirs are
// crops of their shows' posters.
//
// File names only, with no imports, so the link-preview build
// (scripts/og-previews.js) can read this too. The app resolves them to URLs
// in src/app/portraits.ts.

/** A character's round face everywhere one is drawn (Character links, Cast
 *  rows in Details, the Character panel, pinned people, search, link
 *  previews), in place of their TMDB photo in MEDIA.actors. Andre,
 *  2026-12-17: "these new photos should be updated across the board on the
 *  site, not just on this page." */
export const CHAR_PORTRAITS: Record<string, string> = {
  peter: 'circle-peter.jpg', // Tom Holland
  'peter-raimi': 'circle-peter-raimi.jpg', // Tobey Maguire
  'peter-webb': 'circle-peter-webb.jpg', // Andrew Garfield
};
