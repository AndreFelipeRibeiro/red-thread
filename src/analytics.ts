// Vercel Web Analytics (Notion "Analytics: Vercel Web Analytics on
// production", Andre, 2026-11-18): page views, referrers, countries and
// devices, with no cookies, so no consent banner greets a first visit.
//
// - Production only (redthread.tv). Previews, localhost and the QA server
//   load nothing, so staging and the checks never count as visits and never
//   ask for a script that isn't there.
// - The app keeps its state in the address and rewrites it as you browse.
//   Each page view reports the page's own address (/titles/iron-man,
//   /pt/guias/<slug>), so the numbers say which pages people use, plus the
//   view and a `ref` a post's link can carry. Everything else in the query
//   (a second open thing, filters, searches) is dropped. A view whose address
//   matches the last one sent is dropped too, so moving the map or opening a
//   menu doesn't spend the plan's monthly events. Until 2026-12-26 every page
//   was reported as the home page (Notion "Analytics: every page counts as
//   the home page").
// - What is measured is listed in docs/PRIVACY-REVIEW.md.
import { inject } from '@vercel/analytics';
import { addressFor, langOfPath, stateParams } from '@/share-card/addresses';

const KEEP = ['view', 'ref'];

/** The address a page view reports: the page's own, plus the kept parameters. */
export function analyticsURL(href: string): string {
  const u = new URL(href);
  // An older link names its page in the query (/?guide=before-doomsday):
  // addressFor gives it the same address as the page it opens. The language
  // stays in the path (/pt).
  const { pathname, search } = addressFor(stateParams(u.pathname, u.search), langOfPath(u.pathname));
  const kept = new URLSearchParams();
  KEEP.forEach((k) => { const v = search.get(k); if (v) kept.set(k, v); });
  u.pathname = pathname;
  u.search = kept.toString();
  u.hash = '';
  return u.toString();
}

export function startAnalytics(): void {
  if (location.hostname !== 'redthread.tv') return;
  let last: string | null = null;
  inject({
    mode: 'production',
    beforeSend: (event) => {
      const url = analyticsURL(event.url);
      if (event.type === 'pageview') {
        if (url === last) return null;
        last = url;
      }
      return { ...event, url };
    },
  });
}
