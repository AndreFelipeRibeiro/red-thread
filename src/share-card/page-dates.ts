// When each page last changed, for the sitemap's lastmod and for IndexNow
// (Notion "Findability 17").
//
// Every build fingerprints what each address serves to crawlers (its <title>,
// description, canonical, preview image, hreflang pair, readable text and
// JSON-LD; never the app bundle's file names, which change on every release)
// and compares it with the list production serves now, /page-dates.json:
//   - a page whose fingerprint is unchanged keeps its date;
//   - a new or changed page gets the build's date and goes on `changed`;
//   - a page production lists but this build no longer writes goes on
//     `removed` (it now answers 404 or a redirect, which engines need to see).
// The build publishes the result as /page-dates.json, so the next build
// compares with it, and tools/indexnow.js submits only `changed` and
// `removed` after the deploy. Nothing is kept in the repo: production is the
// memory. If production's list can't be read (the first deploy, or offline),
// every page counts as new and is dated by this build.
// Plain data in, data out.

export interface PageDate { hash: string; date: string }

export interface PageDates {
  about: string;
  /** When this build ran (ISO time). */
  built: string;
  /** The commit this build is of (Vercel's VERCEL_GIT_COMMIT_SHA), or null. */
  commit: string | null;
  /** The list this one was compared with: its commit, or null when none. */
  base: { commit: string | null; built: string } | null;
  /** New and changed addresses since `base`, in sitemap order. */
  changed: string[];
  /** Addresses `base` listed that this build no longer writes. */
  removed: string[];
  /** Every address the sitemap lists, with its fingerprint and date. */
  pages: Record<string, PageDate>;
}

export const ABOUT = 'Red Thread: when each page last changed (the sitemap lastmod), and what changed since the deploy before (for IndexNow). Written by the build.';

/** A list read from production, if it has the shape this module writes. */
export function readPageDates(json: unknown): PageDates | null {
  const o = json as PageDates;
  if (!o || typeof o !== 'object' || !o.pages || typeof o.pages !== 'object') return null;
  for (const v of Object.values(o.pages)) {
    if (!v || typeof v.hash !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(String(v.date))) return null;
  }
  return o;
}

/** This build's list: `hashes` maps every address, in sitemap order, to its
 *  fingerprint; `live` is production's list, or null; `today` the build's
 *  date (YYYY-MM-DD). */
export function datePages(
  hashes: Map<string, string>,
  live: PageDates | null,
  today: string,
  meta: { built: string; commit: string | null },
): PageDates {
  const pages: Record<string, PageDate> = {};
  const changed: string[] = [];
  for (const [url, hash] of hashes) {
    const before = live && live.pages[url];
    if (before && before.hash === hash) pages[url] = { hash, date: before.date };
    else { pages[url] = { hash, date: today }; changed.push(url); }
  }
  const removed = live ? Object.keys(live.pages).filter((url) => !hashes.has(url)) : [];
  return {
    about: ABOUT,
    built: meta.built,
    commit: meta.commit,
    base: live ? { commit: live.commit ?? null, built: live.built ?? '' } : null,
    changed,
    removed,
    pages,
  };
}

/** The parts of a built page that crawlers read, as one string to hash:
 *  everything in `html`'s head that names or describes the page, plus its
 *  readable text and structured data. */
export function pageFingerprint(html: string, text: string, jsonLd: string, pair: [string, string]): string {
  const one = (re: RegExp) => (re.exec(html) || [])[1] || '';
  return JSON.stringify([
    one(/<title>([^<]*)<\/title>/),
    one(/<meta name="description" content="([^"]*)"/),
    one(/<link rel="canonical" href="([^"]*)"/),
    one(/<meta property="og:image" content="([^"]*)"/),
    one(/<html lang="([^"]*)"/),
    pair,
    text,
    jsonLd,
  ]);
}
