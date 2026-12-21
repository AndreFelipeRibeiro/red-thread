// @ts-nocheck — not yet converted. See docs/V4-PLAN.md §3.1 and the Notion
// ticket "Convert the app to TypeScript": this file is renamed and inside the
// type-checked project, but still has 193 errors under `strict`, almost all of
// them component props and callback parameters that need real types rather
// than `any`. Delete this line and type the file; the shared surface it reads
// is already typed in src/types/globals.d.ts, so the errors it reports are the
// real ones.
import React from 'react';
import { XIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button, buttonVariants } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import * as B from './banners';
import * as S from './shell';
import { GuideTicker } from './countdown';
import { OUTSIDE_WORKS } from '../data/outside-data';
import { PosterSeal } from './nexus';
import { inTheaters, leavesTheaters } from '@/lib/in-theaters';
import { useSpoilers, SpoilerCard, SpoilerRow, type Spoilers } from './spoilers';

// On the design system since Notion "shadcn pass 6" (this file is listed with
// `@source` in src/index.css). Same content,
// order and actions; the classes depend on where a piece sits (the phone List
// or Grid, the desktop table, the module's List or Spatial layout), chosen
// here rather than by the old stylesheet's contexts. Hook classes kept for the
// app and the QA checks: `g-*`, `gm-*`, `gp-*`, `guide-banner`, `guide-pill`,
// `cb-*`, and the state classes (`on`, `done`, `next`, `seen`, `compact`,
// `optional`, `skipped`, `current`, `dest`, `cur`, `o`, `skip`).
const DIM = 'text-(--dim)';
const XS = 'text-caption';
// A poster thumbnail: the art fills the box.
const THUMB = 'overflow-hidden bg-muted [&>:first-child]:block [&>:first-child]:size-full [&>:first-child_svg]:size-full [&>:first-child_img]:size-full [&>:first-child_img]:object-cover';
const FOCUS = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';
// shadcn's Card, as the guide's head, stops, cards and "Part of" rows use it.
const CARD = 'rounded-xl border bg-card text-card-foreground shadow-sm';
const OUTLINE_BTN = 'inline-flex cursor-pointer items-center rounded-md border bg-(--button-outline) font-medium whitespace-nowrap text-foreground shadow-xs hover:bg-(--field-hover) border-input';

// Guides (guides.js): short, curated paths through the catalogue. This file
// holds the helpers every surface shares and the guide's own pieces of UI:
// the Guides menu (desktop popover and phone sheet), the desktop module, the
// phone pill, the flat guide view (phone List/Grid, desktop List) and "Part of"
// in a title's details. The app shell (app.jsx) owns the state: which guide is
// open, Include optional and the stepper. A guide shows only its own titles
// (no "All titles" switch): closing it brings back the whole catalogue.

const GI18N = window.MCU_I18N;
const gtr = (key: string, vars?: Record<string, unknown>) => GI18N.tr(key, vars);
const gloc = (o) => (o ? (o[GI18N.lang] || o.en || '') : '');

// A title's release day in the visitor's language's market (i18n.js
// releaseDay: Avengers: Doomsday opens a day earlier in Brazil; Notion
// "Findability 6"). Every date this file shows or counts to goes through it.
const relDay = (t) => (t && ((window.MCU_I18N && window.MCU_I18N.releaseDay && window.MCU_I18N.releaseDay(t)) || t.release)) || '';

const MCU_GUIDE = {
  all: () => window.GUIDES || [],
  get: (id) => (window.GUIDES || []).find(g => g.id === id) || null,
  name: (g) => gloc(g.name),
  short: (g) => gloc(g.short) || gloc(g.name),
  // First watch (Notion "Spoilers: a first-watch mode…"): with the visitor's
  // useSpoilers(), the spoiler-free version until its titles are Seen.
  blurb: (g, sp?: Spoilers) => gloc(sp ? sp.pick(g.blurb, g.blurbFirst, g.blurbSpoils) : g.blurb),
  // A title as the promo names it ("Name: Subtitle" → "Subtitle", "… Season 2"
  // → "… S2" when short); qa/test-ctafit.js fits every one in the Continue button.
  coverName: (t, short) => promoCoverName(t, short),
  why: (s, sp?: Spoilers) => gloc(sp ? sp.pick(s.why, s.whyFirst, s.spoils) : s.why),
  /** Every title a guide gives away (its stops' and its blurb's), in order:
   *  what the Spoilers card names. */
  spoils: (g, includeOptional = true): string[] => [...new Set([
    ...(g.blurbSpoils || []),
    ...(g.stops || []).filter(s => includeOptional || !s.optional).flatMap(s => s.spoils || []),
  ])],
  title: (id) => (window.TITLES || []).find(t => t.id === id) || null,
  // The stops with their titles and numbers. Essential stops are numbered
  // 1..n in order; optional ones carry no number, so switching them on never
  // shifts the essential numbers.
  stops(g, includeOptional) {
    let n = 0;
    return g.stops.map(s => {
      const title = MCU_GUIDE.title(s.id);
      const optional = s.weight !== 'essential';
      return { ...s, title, optional, n: optional ? null : ++n };
    }).filter(s => s.title && (includeOptional || !s.optional));
  },
  // Released stops only: a title not out yet is never a gap in what you have
  // seen (the event guide's target is not a stop at all). A skipped stop is
  // out of the count too, unless it was seen anyway (seen wins). `total` keeps
  // every stop, for "Stop 2 of 5".
  progress(g, statusOf) {
    const count = (list) => {
      const counted = list.filter(s => !MCU_GUIDE.skippedNow(g, s.id, statusOf));
      const released = counted.filter(s => window.MCU_isReleased(s.title));
      return { total: list.length, released: released.length, upcoming: counted.length - released.length,
        seen: released.filter(s => statusOf(s.id) === 'seen').length, skipped: list.length - counted.length };
    };
    const all = MCU_GUIDE.stops(g, true);
    const ess = count(all.filter(s => !s.optional));
    const opt = count(all.filter(s => s.optional));
    return { ess, opt, complete: ess.released > 0 && ess.seen === ess.released };
  },
  // The next stop: the first released, unseen stop in guide order (optional
  // ones only when they are shown). The same rule as Up next, scoped.
  next(g, includeOptional, statusOf) {
    return MCU_GUIDE.stops(g, includeOptional).find(s => window.MCU_isReleased(s.title) && statusOf(s.id) !== 'seen'
      && !MCU_GUIDE.isSkipped(g, s.id)) || null;
  },
  forTitle: (id) => (window.GUIDES || []).filter(g => g.stops.some(s => s.id === id)),
  forChar: (ch) => (window.GUIDES || []).find(g => g.kind === 'character' && g.character === ch) || null,
  kind: (g) => gtr('guide.kind.' + (g.group || 'stories')),
  // The guide's dated state (src/data/guides.ts `phases`): 'now', 'after' or null.
  phase: (g) => window.MCU_guidePhase(g),
  // The kicker's second half: the release day ("Dec 18"); "In theaters now"
  // once it is out (Explorations 18, A v1); nothing once the guide is a story
  // guide, as the other story guides read.
  kickerDate(g) {
    const ph = MCU_GUIDE.phase(g);
    if (ph === 'after') return '';
    const t = g.target && MCU_GUIDE.title(g.target);
    if (ph === 'now' && t) return gtr('guide.kicker.now.' + (t.type === 'series' ? 'series' : 'film'));
    return MCU_GUIDE.leadDate(g);
  },
  // compact: just the day and the month, for the chip on a guide's last
  // poster, which is 40px wide on a phone ("17 dez" rather than "17 de dez.";
  // Notion "Portuguese copy pass"). English reads "Dec 18" either way.
  targetDate(g, compact = false) {
    return MCU_GUIDE.dayOf(g.target && MCU_GUIDE.title(g.target), compact);
  },
  // A title's release day as the guides show it ("Jan 13"), '' without a
  // day-precision date.
  dayOf(t, compact = false) {
    const day = t && relDay(t);
    if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return '';
    try {
      const f = new Intl.DateTimeFormat(document.documentElement.lang || 'en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
      const d = new Date(day + 'T00:00:00Z');
      if (!compact) return f.format(d);
      return f.formatToParts(d).filter(p => p.type === 'day' || p.type === 'month').map(p => p.value.replace('.', '')).join(' ');
    } catch (e) { return day; }
  },
  // "5 stops · about 11 h" (Notion "Time to finish"): the stops' runtimes,
  // released ones only.
  size(g) {
    const all = MCU_GUIDE.stops(g, true);
    const e = all.filter(s => !s.optional).length, o = all.length - e;
    const base = gtr('guide.stops', { n: e });
    const min = MCU_GUIDE.minutes(g, null).total;
    const sized = o ? gtr('guide.plusOptional', { base, n: o }) : base;
    return min ? sized + ' · ' + MCU_GUIDE.duration(min, true) : sized;
  },
  // A guide's watching time: `total` over its released stops (skipped ones
  // out), `left` over those not yet seen. Minutes.
  minutes(g, statusOf) {
    const stops = MCU_GUIDE.stops(g, false).filter(s => window.MCU_isReleased(s.title)
      && !(statusOf ? MCU_GUIDE.skippedNow(g, s.id, statusOf) : MCU_GUIDE.isSkipped(g, s.id)));
    const total = stops.reduce((a, s) => a + (s.title.runtime || 0), 0);
    const left = statusOf ? stops.filter(s => statusOf(s.id) !== 'seen').reduce((a, s) => a + (s.title.runtime || 0), 0) : total;
    return { total, left };
  },
  // Minutes as words. Totals (`about`): to the nearest half hour, "about
  // 11 h", "about 10 h 30 min"; under an hour, minutes. A title's own
  // runtime is exact: "2 h 6 min".
  duration(min, about, word = true) {
    if (!min) return '';
    let text;
    if (about && min >= 60) {
      const half = Math.round(min / 30) * 30, h = Math.floor(half / 60), m = half % 60;
      text = m ? gtr('runtime.hm', { h, m }) : gtr('runtime.h', { h });
    } else {
      const h = Math.floor(min / 60), m = min % 60;
      text = h && m ? gtr('runtime.hm', { h, m }) : h ? gtr('runtime.h', { h }) : gtr('runtime.m', { m });
    }
    return about && word ? gtr('runtime.about', { t: text }) : text;
  },
  // The facts beside About this guide (Findability 18; a column since
  // 2026-12-06): the stops by kind, the watching time, who it's for (event
  // guides) and when it was last reviewed.
  facts(g) {
    const ess = MCU_GUIDE.stops(g, false);
    // Specials are their own kind in the count; for the time split they
    // stream, so they go with the series.
    const films = ess.filter(s => s.title.type === 'film'), series = ess.filter(s => s.title.type !== 'film');
    const nSpecials = ess.filter(s => s.title.type === 'special').length, nSeries = series.length - nSpecials;
    const kinds = [films.length && gtr('guide.fact.films', { n: films.length }), nSeries && gtr('guide.fact.series', { n: nSeries }), nSpecials && gtr('guide.fact.specials', { n: nSpecials })].filter(Boolean).join(', ');
    const out = [{ key: 'stops', label: gtr('guide.fact.stops'), value: gtr('guide.fact.stopsValue', { n: ess.length, kinds }) }];
    const mins = (list) => list.filter(s => window.MCU_isReleased(s.title)).reduce((a, s) => a + (s.title.runtime || 0), 0);
    const total = mins(ess);
    if (total) {
      const t = MCU_GUIDE.duration(total, true);
      out.push({ key: 'time', label: gtr('guide.fact.time'), value: films.length && series.length && mins(films) && mins(series)
        ? gtr(nSpecials ? 'guide.fact.timeSplitSpecials' : 'guide.fact.timeSplit', { t, films: MCU_GUIDE.duration(mins(films), true, false), series: MCU_GUIDE.duration(mins(series), true, false) })
        : t });
    }
    const target = g.target && MCU_GUIDE.title(g.target);
    const date = MCU_GUIDE.targetDate(g);
    // Out, a dated guide still says what it is for (Explorations 18): "…, in
    // theaters since Dec 18" while it is in theaters, then "Avengers:
    // Doomsday (2026)". Its Updated day is the day its words changed.
    const phase = MCU_GUIDE.phase(g);
    const isSeries = target && target.type !== 'film';
    if (target && date && !window.MCU_isReleased(target)) {
      out.push({ key: 'for', label: gtr('guide.fact.for'), value: gtr(isSeries ? 'guide.fact.forSeries' : 'guide.fact.forFilm', { title: MCU_GUIDE.coverName(target, true), date }) });
    } else if (target && date && phase === 'now') {
      out.push({ key: 'for', label: gtr('guide.fact.for'), value: gtr(isSeries ? 'guide.fact.forNowSeries' : 'guide.fact.forNowFilm', { title: MCU_GUIDE.coverName(target, true), date }) });
    } else if (target && phase === 'after') {
      out.push({ key: 'for', label: gtr('guide.fact.for'), value: gtr('guide.fact.forAfter', { title: GI18N.titleName(target), year: target.year }) });
    } else if (MCU_GUIDE.preparesTitle(g)) {
      // A guide that prepares for a release says it too (✅ 37 · Promoted
      // guide release): "Your Friendly Neighborhood Spider-Man Season 2,
      // streaming Jan 13".
      out.push({ key: 'for', label: gtr('guide.fact.for'), value: MCU_GUIDE.forLine(MCU_GUIDE.preparesTitle(g)) });
    }
    const reviewed = phase === 'after' ? leavesTheaters(relDay(target)) : phase === 'now' ? relDay(target) : g.reviewed;
    if (/^\d{4}-\d{2}-\d{2}$/.test(reviewed || '')) {
      let day = reviewed;
      try { day = new Intl.DateTimeFormat(document.documentElement.lang || 'en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(reviewed + 'T00:00:00Z')); } catch (e) { /* keep the ISO day */ }
      out.push({ key: 'updated', label: gtr('guide.fact.updated'), value: day });
    }
    return out;
  },
  // "about 4 h left", or '' when nothing is left.
  left(g, statusOf) {
    const { left } = MCU_GUIDE.minutes(g, statusOf);
    return left ? gtr('runtime.left', { t: MCU_GUIDE.duration(left, true, false) }) : '';
  },
};
window.MCU_GUIDE = MCU_GUIDE;

// Share a guide (Notion "Share 1/3"). The link opens the guide; the message
// says what it is, or, once its essentials are all seen, that it is finished
// and how many days are left to its destination when that is still to come.
function guideDaysLeft(g) {
  const t = g.target && MCU_GUIDE.title(g.target);
  const m = t && /^(\d{4})-(\d{2})-(\d{2})$/.exec(relDay(t));
  if (!m) return 0;
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - today) / 86400000));
}
function guideSharePayload(g, statusOf) {
  const name = MCU_GUIDE.name(g);
  const p = MCU_GUIDE.progress(g, statusOf);
  const days = p.complete ? guideDaysLeft(g) : 0;
  const text = !p.complete ? gtr('share.guideText', { name, n: p.ess.total })
    : days > 0 ? gtr('share.guideDoneDays', { name, n: days }) : gtr('share.guideDone', { name });
  return { params: { guide: g.id }, text };
}
// A finished guide shares its card (Notion "Share 2/3"; the V5 style: Notion
// "Share images: re-create every share card in the new style"): Guide
// complete, the guide's name, the days to its destination while that is still
// ahead (else its kind and size), and its stops climbing the thread to the
// destination. An event guide ends on its release, with the date chip while
// it is ahead; a story guide ends on its last stop.
function openGuideCard(g, statusOf) {
  const name = MCU_GUIDE.name(g);
  const days = guideDaysLeft(g);
  const target = g.target && MCU_GUIDE.title(g.target);
  const line = days > 0 && target ? gtr('card.daysTo', { n: days, title: GI18N.titleName(target) }) : `${MCU_GUIDE.kind(g)} · ${MCU_GUIDE.size(g)}`;
  const poster = window.MCU_SHARE_IMAGE.poster;
  const stops = MCU_GUIDE.stops(g, false).filter(s => !target || s.id !== target.id)
    .map(s => ({ poster: poster(s.id), lit: statusOf(s.id) === 'seen' }));
  const last = target ? { poster: poster(target.id), lit: statusOf(target.id) === 'seen' } : (stops.pop() || { poster: poster(''), lit: true });
  const chip = target && days > 0 ? MCU_GUIDE.targetDate(g, true) : '';
  window.MCU_SHARE_IMAGE.open({
    heading: gtr('share.imageGuide', { name }),
    alt: gtr('share.imageAltGuide', { name }),
    filename: 'red-thread-' + g.id,
    payload: guideSharePayload(g, statusOf),
    render: async () => {
      const r = await window.MCU_SHARE_IMAGE.renderer();
      return r.renderShare({ site: window.MCU_SHARE_IMAGE.site(), kicker: gtr('guide.complete'), check: true,
        headline: { kind: 'line', text: name }, support: line,
        art: { layout: 'climb', stops, last, chip: chip || undefined } });
    },
  });
}
function GuideShare({ guide, className, iconOnly = false, size }) {
  const { statusOf } = window.useCollection();
  const complete = MCU_GUIDE.progress(guide, statusOf).complete;
  return <window.ShareButton className={className} iconOnly={iconOnly} size={size}
    label={gtr('share.guideLabel', { name: MCU_GUIDE.name(guide) })} payload={() => guideSharePayload(guide, statusOf)}
    onShare={complete ? () => openGuideCard(guide, statusOf) : undefined}/>;
}

// ---- Skipped stops (V3 Tasks, "Guides: skip a stop, and bring it back").
// Per guide, remembered on this device (mcu.guideSkips.v1: { guideId: [ids] }).
// A skipped stop stays listed but leaves the path: progress, the next stop,
// the stepper, Up next and "Mark N more seen" pass over it. Seen wins: a
// skipped stop marked seen counts as seen (app.jsx then drops the skip).
const SKIPS_KEY = 'mcu.guideSkips.v1';
let skipsMap = null;
const skipListeners = new Set();
const skipsNow = () => {
  if (skipsMap) return skipsMap;
  try { const v = JSON.parse(localStorage.getItem(SKIPS_KEY) || '{}'); skipsMap = v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { skipsMap = {}; }
  return skipsMap;
};
Object.assign(MCU_GUIDE, {
  isSkipped: (g, id) => (skipsNow()[g.id] || []).indexOf(id) !== -1,
  // Skipped and not seen: what every count and the path leave out.
  skippedNow: (g, id, statusOf) => MCU_GUIDE.isSkipped(g, id) && statusOf(id) !== 'seen',
  setSkipped(g, id, on) {
    const map = { ...skipsNow() };
    const list = (map[g.id] || []).filter(x => x !== id);
    if (on) list.push(id);
    if (list.length) map[g.id] = list; else delete map[g.id];
    skipsMap = map;
    try { localStorage.setItem(SKIPS_KEY, JSON.stringify(map)); } catch (e) { /* this visit only */ }
    skipListeners.forEach(fn => fn());
  },
  // Settings, "Reset guide progress": every skipped stop back on its path.
  resetSkips() {
    skipsMap = {};
    try { localStorage.removeItem(SKIPS_KEY); } catch (e) { /* this visit only */ }
    skipListeners.forEach(fn => fn());
  },
  // Drops the skip on stops that have been seen since (seen wins).
  dropSeenSkips(statusOf) {
    const map = skipsNow();
    Object.keys(map).forEach(gid => {
      const g = MCU_GUIDE.get(gid);
      (map[gid] || []).filter(id => statusOf(id) === 'seen').forEach(id => g && MCU_GUIDE.setSkipped(g, id, false));
    });
  },
  onSkips(fn) { skipListeners.add(fn); return () => skipListeners.delete(fn); },
});
// Re-renders a component when any skip changes; returns a version number.
function useGuideSkips() {
  const [v, bump] = React.useReducer(x => x + 1, 0);
  React.useEffect(() => MCU_GUIDE.onSkips(bump), []);
  return v;
}
window.useGuideSkips = useGuideSkips;

// ---- Remembering and promoting guides (V3 Tasks, "Promote guide: Coming
// soon"). Both are per device, like the display preferences.
// mcu.guide.v1: the guide being followed, reopened on the home page.
// mcu.promoted.v1: guides already promoted; each is promoted once, except
// the guide for a release in the next 60 days, offered once a day
// ("<id>@<YYYY-MM-DD>").
const GUIDE_MEMORY_KEY = 'mcu.guide.v1';
const PROMOTED_KEY = 'mcu.promoted.v1';
const PROMO_LEAD_DAYS = 60;
const readIdList = (key) => {
  try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
};
Object.assign(MCU_GUIDE, {
  remembered() { try { return localStorage.getItem(GUIDE_MEMORY_KEY) || null; } catch (e) { return null; } },
  remember(id) { try { localStorage.setItem(GUIDE_MEMORY_KEY, id); } catch (e) { /* this visit only */ } },
  // Forgets the remembered guide; with an id, only if that one is remembered.
  forget(id) {
    try { if (!id || localStorage.getItem(GUIDE_MEMORY_KEY) === id) localStorage.removeItem(GUIDE_MEMORY_KEY); } catch (e) { /* nothing stored */ }
  },
  markPromoted(id) {
    // A daily key replaces the same guide's key from an earlier day.
    const day = id.indexOf('@') > 0 ? id.slice(0, id.indexOf('@') + 1) : null;
    const list = readIdList(PROMOTED_KEY).filter(k => !day || k === id || k.indexOf(day) !== 0);
    if (list.indexOf(id) === -1) { try { localStorage.setItem(PROMOTED_KEY, JSON.stringify(list.concat(id))); } catch (e) { /* this visit only */ } }
  },
  // The upcoming title a guide leads to: an event guide's target, or the title
  // it prepares for. Only a day-precision date counts.
  upcomingTitle(g) {
    const t = MCU_GUIDE.title(g.target || g.preparesFor);
    return t && /^\d{4}-\d{2}-\d{2}$/.test(relDay(t)) ? t : null;
  },
  // The release a guide prepares for (`preparesFor`; an event guide's target
  // is in its name already), while it is still to come with a day date
  // (Notion "Guides: a promoted guide says which release it prepares for",
  // ✅ 37 · Promoted guide release, B · v1, Andre 2026-12-20).
  preparesTitle(g) {
    if (g.target || !g.preparesFor) return null;
    const t = MCU_GUIDE.upcomingTitle(g);
    return t && !window.MCU_isReleased(t) ? t : null;
  },
  // The day a guide leads to: its target's, else the release it prepares for.
  leadDate(g, compact = false) {
    return MCU_GUIDE.targetDate(g, compact) || MCU_GUIDE.dayOf(MCU_GUIDE.preparesTitle(g), compact);
  },
  // "Your Friendly Neighborhood Spider-Man Season 2, streaming Jan 13".
  forLine(t) {
    return gtr(t.type === 'film' ? 'guide.fact.forFilm' : 'guide.fact.forSeries', { title: GI18N.titleName(t), date: MCU_GUIDE.dayOf(t) });
  },
  // The line under a prepping guide's name and blurb, on the Guides hero and
  // the guide page header: "Gets you ready for …". '' for any other guide.
  readyFor(g) {
    const t = MCU_GUIDE.preparesTitle(g);
    return t ? gtr('guide.readyFor', { what: MCU_GUIDE.forLine(t) }) : '';
  },
  // Whole days from one calendar date to another (both YYYY-MM-DD).
  daysBetween(from, to) {
    const d = (iso) => { const [y, m, dd] = iso.split('-').map(Number); return Date.UTC(y, m - 1, dd); };
    return Math.round((d(to) - d(from)) / 86400000);
  },
  // Essential stops released and not yet seen (skipped ones don't count).
  remaining(g, statusOf) {
    const p = MCU_GUIDE.progress(g, statusOf);
    return p.ess.released - p.ess.seen;
  },
  // Nothing left to watch today: every released essential stop seen. A guide
  // whose stops are all still to come counts as finished for now.
  finished(g, statusOf) { return MCU_GUIDE.remaining(g, statusOf) === 0; },
  // A guide's place in the Guides menu (its group, then the catalog order).
  menuOrder(g) {
    const all = MCU_GUIDE.all();
    const grp = GUIDE_GROUPS.indexOf(g.group || 'stories');
    return (grp < 0 ? GUIDE_GROUPS.length : grp) * 1000 + all.indexOf(g);
  },
  // Guides whose film is in theaters today (src/lib/in-theaters.ts, the rule
  // Search's empty box follows): they lead the Guides page as a release still
  // ahead would, then step back for the next release (Notion "Guides: the
  // Doomsday guide follows the in-theaters rule", Andre, 2026-12-20).
  showing(today) {
    if (!today) return [];
    return MCU_GUIDE.all().filter(g => {
      const t = g.target ? MCU_GUIDE.title(g.target) : null;
      return t && t.type === 'film' && inTheaters(relDay(t), today);
    });
  },
  // Guides leading to a dated release still ahead, the soonest first.
  comingUp(today) {
    return MCU_GUIDE.all()
      .map(g => ({ guide: g, title: MCU_GUIDE.upcomingTitle(g) }))
      .filter(x => x.title)
      .map(x => ({ ...x, days: MCU_GUIDE.daysBetween(today, relDay(x.title)) }))
      .filter(x => x.days >= 1)
      .sort((a, b) => a.days - b.days || MCU_GUIDE.menuOrder(a.guide) - MCU_GUIDE.menuOrder(b.guide));
  },
  // What to promote today (Notion V4 Tasks, "Don't promote a guide that the
  // user has already finished"), never a guide already promoted on this device
  // or with nothing left to watch:
  //   1. the guide leading to the soonest release in the next 60 days, once a
  //      day until release day (Andre, 2026-11-22: keep pushing the Doomsday
  //      guide until the film is out); while it is unfinished no other guide
  //      is offered, so once it was offered today there is nothing more;
  //   2. else, when the guide for a release in the next 60 days is finished,
  //      the caught-up moment for that release: the guide shown complete,
  //      its countdown, and Share (`ready`). Finishing that one guide earns
  //      it; the others needn't be done;
  //   3. else the evergreen guide;
  //   4. else any other unfinished guide, the closest to finished first
  //      (fewest essential stops left; ties in the Guides menu's order);
  //   5. else, when every guide is finished, the caught-up moment for the
  //      next dated release however far off (or with no countdown, if no
  //      release ahead has a date).
  // A caught-up moment comes once per release per device. `key` is what
  // markPromoted() remembers.
  promotion(statusOf, today) {
    const shown = readIdList(PROMOTED_KEY);
    const ok = (g) => shown.indexOf(g.id) === -1 && !MCU_GUIDE.finished(g, statusOf);
    const ahead = MCU_GUIDE.comingUp(today);
    const lead = ahead.find(x => x.days <= PROMO_LEAD_DAYS && !MCU_GUIDE.finished(x.guide, statusOf));
    if (lead && shown.indexOf(lead.guide.id + '@' + today) === -1) return { ...lead, key: lead.guide.id + '@' + today };
    const readyFor = ahead.find(x => x.days <= PROMO_LEAD_DAYS && MCU_GUIDE.finished(x.guide, statusOf)
      && shown.indexOf('caught-up:' + x.title.id) === -1);
    if (readyFor) return { ...readyFor, caughtUp: true, ready: true, key: 'caught-up:' + readyFor.title.id };
    if (lead) return null;
    const ever = MCU_GUIDE.all().find(g => g.evergreen && ok(g));
    if (ever) return { guide: ever, title: null, days: null, key: ever.id };
    const rest = MCU_GUIDE.all().filter(ok)
      .sort((a, b) => MCU_GUIDE.remaining(a, statusOf) - MCU_GUIDE.remaining(b, statusOf) || MCU_GUIDE.menuOrder(a) - MCU_GUIDE.menuOrder(b));
    if (rest.length) return { guide: rest[0], title: null, days: null, key: rest[0].id };
    if (!MCU_GUIDE.all().every(g => MCU_GUIDE.finished(g, statusOf))) return null;
    const next = ahead[0] || null;
    const key = 'caught-up:' + (next ? next.title.id : 'all');
    if (shown.indexOf(key) !== -1) return null;
    return next ? { ...next, caughtUp: true, key } : { guide: null, title: null, days: null, caughtUp: true, key };
  },
});

// ---- Followed guides (Notion "Guides 1/4", and "Guides 2/4" for the rest).
// Following is the visitor's intent; progress stays automatic (seen marks
// count everywhere, followed or not). Several guides can be followed, the
// most recent activity first; one of them is the guide in focus (the Guides
// page's hero; `focus`). Kept on this device in
// mcu.guidesFollowed.v1 as [{ id, at }]. It replaces the single remembered
// guide (mcu.guide.v1) as the visitor's list: on first read that guide, if
// any, becomes the first followed one. Signed-in sync, auto-follow and the
// Continue shelf come with Guides 2/4.
const FOLLOWED_KEY = 'mcu.guidesFollowed.v1';
const FOLLOWED_EVENT = 'mcu:guides-followed';
function readFollowed() {
  try {
    const raw = localStorage.getItem(FOLLOWED_KEY);
    if (raw == null) {
      const kept = localStorage.getItem(GUIDE_MEMORY_KEY);
      return kept && MCU_GUIDE.get(kept) ? [{ id: kept, at: Date.now() }] : [];
    }
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter(x => x && typeof x.id === 'string' && MCU_GUIDE.get(x.id)) : [];
  } catch (e) { return []; }
}
let followedCache = null;
function writeFollowed(list) {
  followedCache = list;
  try { localStorage.setItem(FOLLOWED_KEY, JSON.stringify(list)); } catch (e) { /* this visit only */ }
  window.dispatchEvent(new Event(FOLLOWED_EVENT));
}
Object.assign(MCU_GUIDE, {
  // Followed guide ids, the most recent activity first.
  followed() {
    if (!followedCache) followedCache = readFollowed();
    return followedCache.slice().sort((a, b) => b.at - a.at).map(x => x.id);
  },
  isFollowed: (id) => MCU_GUIDE.followed().indexOf(id) !== -1,
  follow(id) {
    if (!MCU_GUIDE.get(id)) return;
    const list = (followedCache || readFollowed()).filter(x => x.id !== id);
    writeFollowed(list.concat({ id, at: Date.now() }));
  },
  unfollow(id) { writeFollowed((followedCache || readFollowed()).filter(x => x.id !== id)); },
  // The guide in focus: a followed guide whose film is in theaters, else one
  // leading to a release in the next 60 days (the soonest), else the most
  // recent followed guide; never a finished one.
  focus(statusOf, today) {
    const open = MCU_GUIDE.followed().map(MCU_GUIDE.get).filter(g => g && !MCU_GUIDE.finished(g, statusOf));
    const showing = MCU_GUIDE.showing(today).find(g => open.indexOf(g) !== -1);
    if (showing) return showing;
    const soon = today ? MCU_GUIDE.comingUp(today).find(x => x.days <= PROMO_LEAD_DAYS && open.indexOf(x.guide) !== -1) : null;
    return soon ? soon.guide : open[0] || null;
  },
  // The Guides page's hero in a release's lead-up (Notion "Guides page hero:
  // turn green when the guide is complete", Andre, 2026-11-21): a guide leading
  // to a release in the next 60 days stays the hero once it is complete, until
  // the day before the release (comingUp counts days from 1), so the milestone
  // and its countdown stay in front. Followed or not; the soonest first.
  leadUpComplete(statusOf, today) {
    const x = today ? MCU_GUIDE.comingUp(today).find(x => x.days <= PROMO_LEAD_DAYS && MCU_GUIDE.progress(x.guide, statusOf).complete) : null;
    return x ? x.guide : null;
  },
  // The Guides page's hero when nothing followed is in focus: an unfinished
  // guide whose film is in theaters, else the guide the promotion rules would
  // pick (one leading to a release in the next 60 days, else the evergreen
  // one, else the unfinished guide closest to done), without the device's
  // "already promoted" memory, which is the dialog's.
  heroPick(statusOf, today) {
    const showing = MCU_GUIDE.showing(today).find(g => !MCU_GUIDE.finished(g, statusOf));
    if (showing) return showing;
    const ahead = MCU_GUIDE.comingUp(today).filter(x => x.days <= PROMO_LEAD_DAYS && !MCU_GUIDE.finished(x.guide, statusOf));
    if (ahead.length) return ahead[0].guide;
    const open = MCU_GUIDE.all().filter(g => !MCU_GUIDE.finished(g, statusOf));
    return open.find(g => g.evergreen) || open.sort((a, b) => MCU_GUIDE.remaining(a, statusOf) - MCU_GUIDE.remaining(b, statusOf)
      || MCU_GUIDE.menuOrder(a) - MCU_GUIDE.menuOrder(b))[0] || null;
  },
});
// Re-renders on follow and unfollow (in this tab and others).
function useFollowedGuides() {
  const [, bump] = React.useReducer((n) => n + 1, 0);
  React.useEffect(() => {
    const on = () => bump();
    const onStorage = (e) => { if (e.key === FOLLOWED_KEY) { followedCache = null; bump(); } };
    window.addEventListener(FOLLOWED_EVENT, on);
    window.addEventListener('storage', onStorage);
    return () => { window.removeEventListener(FOLLOWED_EVENT, on); window.removeEventListener('storage', onStorage); };
  }, []);
  return MCU_GUIDE.followed();
}
// Signed-in sync (Guides 2/4): the list travels with the account's
// preferences (settings.tsx, `guidesFollowed`), the account's copy winning on
// sign-in like every other preference.
Object.assign(MCU_GUIDE, {
  followedList() { if (!followedCache) followedCache = readFollowed(); return followedCache.slice(); },
  setFollowedList(list) {
    if (!Array.isArray(list)) return;
    const clean = list.filter(x => x && typeof x.id === 'string' && typeof x.at === 'number' && MCU_GUIDE.get(x.id));
    if (JSON.stringify(clean) === JSON.stringify(MCU_GUIDE.followedList())) return;
    writeFollowed(clean);
  },
  onFollowed(fn) { window.addEventListener(FOLLOWED_EVENT, fn); return () => window.removeEventListener(FOLLOWED_EVENT, fn); },
});

// Auto-follow and auto-unfollow (Guides 2/4). Marking a stop seen from inside
// a guide (the open guide's list, its Spatial stops, its bulk action) follows
// that guide; the status toast then says so, and its Undo stops following
// (the seen mark stays). Seen marks made anywhere else, and the "What have
// you seen?" picker, never follow a guide. A followed guide whose essential
// stops are now all seen stops being followed on its own, so the next one
// takes focus. Runs before the toast's own listener (registered at load), and
// leaves `autoFollow` on the event for it.
window.onStatusChange((e) => {
  if (!e) return;
  const before = (id) => (e.states && e.states[id]) || 'none';
  const afterMap = e.bulk ? (e.after || {}) : Object.assign({}, e.states, { [e.title.id]: e.to });
  const after = (id) => afterMap[id] || 'none';
  MCU_GUIDE.followed().forEach(id => {
    const g = MCU_GUIDE.get(id);
    if (g && !MCU_GUIDE.progress(g, before).complete && MCU_GUIDE.progress(g, after).complete) {
      MCU_GUIDE.unfollow(id);
      e.finishedGuide = id;
    }
  });
  const open = window.MCU_activeGuideId ? MCU_GUIDE.get(window.MCU_activeGuideId) : null;
  if (!open || e.picker || MCU_GUIDE.isFollowed(open.id) || e.finishedGuide === open.id) return;
  const seenIds = e.bulk ? (e.to === 'seen' ? e.ids : (e.seenIds || [])) : (e.to === 'seen' ? [e.title.id] : []);
  if (!seenIds.length || MCU_GUIDE.progress(open, after).complete) return;
  const stopIds = MCU_GUIDE.stops(open, true).map(s => s.id);
  if (!seenIds.some(id => stopIds.indexOf(id) !== -1)) return;
  MCU_GUIDE.follow(open.id);
  e.autoFollow = open.id;
});

function GuideArt({ guide, size = 44, round = false, className = '' }) {
  return (
    <span aria-hidden="true"
      className={cn('g-art inline-flex items-end justify-start rounded-lg p-[5px] [&_i]:block [&_i]:size-1.5 [&_i]:rounded-full [&_i]:bg-white/70 [&_i]:shadow-[9px_-6px_0_rgba(255,255,255,.5),18px_-12px_0_rgba(255,255,255,.35)]',
        round && 'round items-center justify-center rounded-full p-0 [&_i]:shadow-none', className)}
      style={{ width: size, height: size, flex: `0 0 ${size}px`, background: `linear-gradient(150deg, ${guide.color || '#4a6da3'}, #14121a)` }}>
      <i/>
    </span>
  );
}

// Progress beside a guide in the menu: "2/5" and a small bar, or a check.
function GuideMenuProgress({ guide }) {
  const { statusOf } = window.useCollection();
  useGuideSkips();
  const p = MCU_GUIDE.progress(guide, statusOf);
  if (p.complete) return <span className="g-done inline-flex size-5 flex-[0_0_20px] items-center justify-center rounded-full bg-(--seen) text-(--seen-foreground) [&_svg]:size-[11px]" role="img" aria-label={gtr('guide.complete')}><window.CheckIcon/></span>;
  const pct = p.ess.released ? Math.round(p.ess.seen / p.ess.released * 100) : 0;
  return (
    <span className="g-prog flex flex-none flex-col items-end gap-[5px]">
      <span className={cn('g-n tabular-nums', XS, DIM)} aria-label={gtr('guide.progressAria', { seen: p.ess.seen, n: p.ess.released })}>{p.ess.seen}/{p.ess.released}</span>
      <span className="g-bar h-[3px] w-[46px] overflow-hidden rounded-[2px] bg-(--brand-tint-strong)" aria-hidden="true">
        <span className="block h-[3px] bg-(--progress) transition-[width] duration-600 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none" style={{ width: pct + '%' }}/>
      </span>
    </span>
  );
}

// The Guides menu: grouped like the mockups (Coming up, Stories, Characters,
// Animation), each guide with its size and progress. Shared by the desktop
// popover and the phone sheet.
const GUIDE_GROUPS = ['coming', 'stories', 'characters', 'teams', 'corners', 'animation'];
// A guide in the menu (and in "Part of"): the menu item's look.
const ROW = cn('g-row flex min-h-[max(56px,3.5rem)] w-full cursor-pointer items-center gap-3 rounded-md px-2 py-[7px] text-left hover:bg-accent hover:text-accent-foreground', FOCUS);
const ROW_TEXT = 'g-row-text flex min-w-0 flex-1 flex-col';
const ROW_NAME = 'g-row-name text-body leading-[1.3] font-medium text-foreground';
const ROW_SUB = 'g-row-sub mt-0.5 text-label text-muted-foreground';
function GuideMenu({ onPick, currentId }) {
  window.useI18n();
  const all = MCU_GUIDE.all();
  return (
    <div className="g-menu text-body text-foreground">
      <p className="g-menu-sub mt-0.5 text-body text-muted-foreground">{gtr('guide.menuSub')}</p>
      {GUIDE_GROUPS.map(grp => {
        const list = all.filter(g => g.group === grp);
        if (!list.length) return null;
        return (
          <section key={grp} className="g-group" aria-label={gtr('guide.group.' + grp)}>
            <h3 className="g-group-h mt-4 mb-1 text-label font-medium text-muted-foreground">{gtr('guide.group.' + grp)}</h3>
            {list.map(g => {
              const date = MCU_GUIDE.targetDate(g);
              const who = g.character && window.CHARACTERS[g.character] ? window.CHARACTERS[g.character].actor : null;
              return (
                <button key={g.id} type="button" className={cn(ROW, currentId === g.id && 'on bg-accent text-accent-foreground')} onClick={() => onPick(g.id)}
                  aria-current={currentId === g.id ? 'true' : undefined}>
                  <GuideArt guide={g} size={40}/>
                  <span className={ROW_TEXT}>
                    <span className={ROW_NAME}>{MCU_GUIDE.name(g)}{date && <span className="g-ev ml-1.5 rounded-full border px-1.5 py-px align-[1px] text-label font-medium text-foreground tabular-nums">{date}</span>}</span>
                    <span className={ROW_SUB}>{who ? `${who} · ` : ''}{MCU_GUIDE.size(g)}</span>
                  </span>
                  <GuideMenuProgress guide={g}/>
                </button>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}

// The Guides page (Notion "Guides 1/4", direction B · Shelves with a hero;
// Figma "Red Thread – V5 - High-Fi Explorations", page Guides): a hero for the
// guide in focus, then shelves of guide cards across the full content width.
// Real posters throughout (PosterArt and its fallback), never the Figma's
// monogram stand-ins. Hooks: `g-page`, `g-hero`, `g-strip`, `g-hstop`,
// `g-shelf`, `g-gcard`, `g-card-open`, `g-follow`; each
// guide's open button keeps the old gallery's `g-row` (the hero's title and
// every card's name). The strip's stops are `g-hstop` (`g-stop` is the open
// guide's list).
//
// Shelves follow the guides' `group`, at least 4 guides each (no orphan
// shelves): a group with fewer joins a broader shelf ("More guides", or the
// last shelf when that would be short too, or one "All guides" shelf when no
// group is big enough yet). The animated series belong to "Corners of the
// universe" (Guides 4/4 renames the group in the data).
const SHELF_ORDER = ['coming', 'stories', 'characters', 'teams', 'corners'];
const shelfGroup = (g) => (g.group === 'animation' ? 'corners' : (g.group || 'stories'));
function guideShelves(excludeId) {
  const list = MCU_GUIDE.all().filter(g => g.id !== excludeId);
  const by = SHELF_ORDER.map(key => ({ key, items: list.filter(g => shelfGroup(g) === key) }));
  // Event guides not in the hero sit with the stories until there are 4.
  const coming = by.find(sh => sh.key === 'coming'), stories = by.find(sh => sh.key === 'stories');
  if (coming.items.length && coming.items.length < 4) { stories.items = stories.items.concat(coming.items); coming.items = []; }
  const full = by.filter(sh => sh.items.length >= 4);
  const rest = by.filter(sh => sh.items.length && sh.items.length < 4).flatMap(sh => sh.items);
  if (!rest.length) return full;
  if (!full.length) return [{ key: 'all', items: rest }];
  if (rest.length >= 4) return full.concat({ key: 'more', items: rest });
  const last = full[full.length - 1];
  return full.slice(0, -1).concat({ ...last, items: last.items.concat(rest) });
}
// The Guides page's Collections row (Notion "Guides page: the Catch up guides
// lead Collections…", Andre, 2026-12-19): the Catch up guides first, the
// soonest release first, while their film or series is still ahead or in
// theaters ('now'); once a guide turns into a story guide ('after') it takes
// its shelf's place like any other. Then the shelves' order. The hero's guide
// is left out.
function landingGuides(excludeId, n = 4) {
  const day = (g) => relDay(MCU_GUIDE.title(g.target)) || '9999';
  const lead = MCU_GUIDE.all()
    .filter(g => g.id !== excludeId && g.target && MCU_GUIDE.title(g.target)
      && (!window.MCU_isReleased(MCU_GUIDE.title(g.target)) || MCU_GUIDE.phase(g) === 'now'))
    .sort((a, b) => (day(a) < day(b) ? -1 : day(a) > day(b) ? 1 : 0));
  const rest = guideShelves(excludeId).flatMap(sh => sh.items).filter(g => lead.indexOf(g) === -1);
  return lead.concat(rest).slice(0, n);
}
const shelfLabel = (key) => gtr(key === 'all' ? 'guide.shelf.all' : key === 'more' ? 'guide.shelf.more' : 'guide.group.' + key);
// What a guide is, in one word ("Story", "Character"), for kickers.
const guideType = (g) => gtr('guide.type.' + shelfGroup(g));

// Guide posters show their own year chip, so the fallback's year steps aside.
const POSTER = cn('g-poster relative block overflow-hidden bg-muted [&_.poster-mono-year]:hidden', THUMB);
// The release year over a poster's top-left corner (decorative: the title's
// name is read out instead).
function PosterYear({ title, className = '' }) {
  return <span aria-hidden="true" className={cn('g-year absolute top-1 left-1 z-2 rounded-xs bg-black/55 px-1 text-tag font-medium text-white/90 tabular-nums', className)}>{title.year}</span>;
}
// The cards' quiet seen mark in a poster's corner.
function PosterSeen({ className = '' }) {
  return (
    <span aria-hidden="true" className={cn('g-seen absolute right-1 bottom-1 z-2 inline-flex size-4 items-center justify-center rounded-full border border-(--seen) bg-(--seen) text-(--seen-foreground) shadow-mark [&_svg]:size-2.5', className)}>
      <window.CheckIcon/>
    </span>
  );
}
const BRAND_TEXT = 'text-(--brand-text)';

// The hero (H2 · Focus strip): the guide in focus, or, with nothing followed,
// the guide the promotion rules pick, shown not started. Left, what it is;
// right, its stops on a thread: seen ones dimmed with the seen mark, the next
// one larger with its call to action attached (Mark seen when followed,
// Start guide when not), and an event guide's destination last, dashed, with
// its date. A long guide shows the next stop with up to three on each side.
// Phones show four small posters beside it, the destination included (the
// one before the next stop, when there is one, then the ones after); three
// below 390px and two below 360px (Andre, 2026-11-16: only Loki and Doomsday read as sparse).
// Narrow desktops (Notion "Guides page hero: the title is cut off at narrow
// desktop widths", 2026-11-28): the intro keeps at least 20rem and the strip
// takes what's left, measuring itself (useFitSteps): each step hides one more
// small poster, the one farthest from the next stop (the earliest when the
// guide is complete), until the posters fit. The strip is measured, not the
// hero, so the intro's own rows (the countdown, which wraps under About on its
// own) never cost a poster. The next stop, the destination and the release
// poster always stay. Before, the strip kept its full width and left the
// title ~110px at 920px, "Doomsday" running under the posters.
// Literal strings so Tailwind sees each class: rank r hides from step r on.
const HERO_DROP = ['',
  'group-data-[fit=1]/strip:hidden group-data-[fit=2]/strip:hidden group-data-[fit=3]/strip:hidden group-data-[fit=4]/strip:hidden group-data-[fit=5]/strip:hidden group-data-[fit=6]/strip:hidden',
  'group-data-[fit=2]/strip:hidden group-data-[fit=3]/strip:hidden group-data-[fit=4]/strip:hidden group-data-[fit=5]/strip:hidden group-data-[fit=6]/strip:hidden',
  'group-data-[fit=3]/strip:hidden group-data-[fit=4]/strip:hidden group-data-[fit=5]/strip:hidden group-data-[fit=6]/strip:hidden',
  'group-data-[fit=4]/strip:hidden group-data-[fit=5]/strip:hidden group-data-[fit=6]/strip:hidden',
  'group-data-[fit=5]/strip:hidden group-data-[fit=6]/strip:hidden',
  'group-data-[fit=6]/strip:hidden',
];
function GuidesHero({ guide, followed, onPick, phone = false }) {
  const sp = useSpoilers();
  const { statusOf, states, toggleSeen, toggleWatchlist } = window.useCollection();
  useGuideSkips();
  const [said, setSaid] = React.useState('');
  const today = window.todayISO();
  const stops = MCU_GUIDE.stops(guide, false);
  const p = MCU_GUIDE.progress(guide, statusOf);
  const next = MCU_GUIDE.next(guide, false, statusOf);
  const at = next ? stops.findIndex(s => s.id === next.id) : -1;
  const from = at < 0 ? 0 : Math.max(0, at - 3);
  const shown = stops.slice(from, at < 0 ? 6 : at + 4);
  const coming = MCU_GUIDE.comingUp(today).find(x => x.guide.id === guide.id) || null;
  // A guide that prepares for a release ends its strip with that release, as
  // an event guide's does with its film (✅ 37, B · v1).
  const target = guide.target ? MCU_GUIDE.title(guide.target) : MCU_GUIDE.preparesTitle(guide);
  const date = MCU_GUIDE.leadDate(guide);
  const ready = MCU_GUIDE.readyFor(guide);
  // No "29 days to go": the countdown below carries it (Andre, 2026-11-19).
  // Complete (only in a release's lead-up, MCU_GUIDE.leadUpComplete): green,
  // as the guide page's header is, and on desktop the release takes the big
  // slot (Figma Guide promo State=Complete; phones keep one row of small
  // posters, Phone guide promo State=Complete).
  const done = p.complete;
  const kicker = done
    ? [gtr('guide.complete'), date].filter(Boolean).join(' · ')
    : coming
    ? [gtr('guide.group.coming'), date].filter(Boolean).join(' · ')
    : followed ? gtr('guide.hero.following', { kind: guideType(guide) }) : guideType(guide);
  const upcoming = MCU_GUIDE.upcomingTitle(guide);
  const name = MCU_GUIDE.name(guide);
  const mark = (t) => {
    const was = statusOf(t.id);
    toggleSeen(t.id);
    window.MCU_emitStatusChange({ title: t, from: was, to: was === 'seen' ? 'none' : 'seen', states });
  };
  const start = () => { MCU_GUIDE.follow(guide.id); setSaid(gtr('guide.followedSaid', { name })); };
  const pct = p.ess.released ? Math.round(p.ess.seen / p.ess.released * 100) : 0;
  const stopName = (s) => GI18N.titleName(s.title);
  // Phones: which small posters show (see above).
  const phoneShown = (() => {
    const ids = new Set(), midOut = new Set(), narrowOut = new Set();
    if (at < 0) { shown.slice(0, 4 - (target ? 1 : 0)).forEach(s => ids.add(s.id)); return { ids, midOut, narrowOut }; }
    let budget = 4 - (target ? 1 : 0);
    if (at > 0 && budget > 1) { ids.add(stops[at - 1].id); budget--; }
    const after = stops.slice(at + 1, at + 1 + budget);
    after.forEach(s => ids.add(s.id));
    // Narrower phones keep three, the narrowest two (the destination counts).
    const order = [...(at > 0 && ids.has(stops[at - 1].id) ? [stops[at - 1]] : []), ...after];
    const dest = target ? 1 : 0;
    order.slice(Math.max(0, 3 - dest)).forEach(s => midOut.add(s.id));
    order.slice(Math.max(0, 2 - dest)).forEach(s => narrowOut.add(s.id));
    return { ids, midOut, narrowOut };
  })();
  // Narrow desktops: the order the small posters give way in (see above),
  // farthest from the next stop first, the one before it on a tie; with no
  // next stop (complete), the earliest first.
  const dropRank = (() => {
    const small = shown.filter(s => !(next && s.id === next.id));
    const away = (s) => { const i = stops.indexOf(s); return at < 0 ? -i : Math.abs(i - at) + (i < at ? 0.5 : 0); };
    const order = [...small].sort((a, b) => away(b) - away(a));
    return new Map(order.map((s, i) => [s.id, i + 1]));
  })();
  const stripRef = React.useRef(null);
  const actsRef = React.useRef(null);
  // The countdown goes under About when the row can't hold both (step 1, as
  // the guide page's header does).
  window.useFitSteps(actsRef, phone ? 0 : 1, [phone, GI18N.lang, guide.id, p.complete]);
  window.useFitSteps(stripRef, phone ? 0 : Math.min(dropRank.size, HERO_DROP.length - 1), [phone, GI18N.lang, guide.id, next && next.id, p.complete, shown.length]);
  // Progress: under the blurb on desktop, under the strip on phones.
  const prog = (cls) => (
    <div className={cn('g-hero-prog flex items-center gap-3 text-label font-semibold text-muted-foreground tabular-nums', cls)}>
      {followed || done ? <>
        <span className="g-hero-bar h-1 w-[100px] overflow-hidden rounded-full bg-(--brand-tint-strong) in-[.app.touch]:flex-1" aria-hidden="true"><span className={cn('block h-full rounded-full', done ? 'bg-(--seen)' : 'bg-(--progress)')} style={{ width: pct + '%' }}/></span>
        <span aria-label={gtr('guide.progressAria', { seen: p.ess.seen, n: p.ess.released })}>{gtr('guide.hero.stopsOf', { seen: p.ess.seen, n: p.ess.released })}{MCU_GUIDE.left(guide, statusOf) ? ' · ' + MCU_GUIDE.left(guide, statusOf) : ''}</span>
      </> : <span>{p.ess.seen ? gtr('guide.seenOf', { seen: p.ess.seen, n: p.ess.released }) : gtr('guide.hero.notStarted', { size: MCU_GUIDE.size(guide) })}</span>}
    </div>
  );
  return (
    <section className="g-hero relative grid grid-cols-[minmax(20rem,1fr)_minmax(0,auto)] items-center gap-8 overflow-hidden rounded-xl border bg-card p-11 text-card-foreground max-[1100px]:p-7 in-[.app.touch]:grid-cols-1 in-[.app.touch]:gap-4 in-[.app.touch]:p-4"
      aria-labelledby="g-hero-title"
      style={{ backgroundImage: `linear-gradient(90deg, color-mix(in oklab, var(${done ? '--seen' : '--brand'}) 22%, transparent) 0%, transparent 75%)` }}>
      <div className="g-hero-intro flex min-w-0 flex-col items-start gap-4 in-[.app.touch]:gap-2.5">
        <p className={cn('g-hero-kicker m-0 text-label font-semibold tracking-[.04em] uppercase', done ? 'done text-(--seen-text)' : BRAND_TEXT)}>{kicker}</p>
        <h2 id="g-hero-title" className="m-0 max-w-[520px] text-display leading-[1.08] font-semibold tracking-tight text-foreground">
          <button type="button" className={cn('g-row g-hero-title cursor-pointer rounded-sm text-left', FOCUS)} onClick={() => onPick(guide.id)}>{name}</button>
        </h2>
        <p className="g-hero-blurb m-0 max-w-[480px] text-body leading-[1.45] text-muted-foreground in-[.app.touch]:hidden">
          {done ? <>{gloc(guide.done) && <b className="text-(--seen-text)">{gloc(guide.done)} </b>}{gtr('guide.allEssentialSeen')}</> : MCU_GUIDE.blurb(guide, sp)}
        </p>
        {ready && <p className="g-hero-ready m-0 max-w-[480px] text-body leading-[1.45] text-foreground">{ready}</p>}
        {prog('in-[.app.touch]:hidden')}
        {/* The countdown beside About this guide (Notion countdown ticket,
            desktop A). */}
        <div ref={actsRef} className="g-hero-act group/acts flex w-full flex-nowrap items-center gap-x-4 gap-y-3 data-[fit=1]:flex-wrap in-[.app.touch]:hidden">
          <Button variant="outline" className="g-hero-about h-[38px] text-label" onClick={() => onPick(guide.id)}>{gtr('guide.about')}</Button>
          <GuideTicker title={upcoming} now={MCU_GUIDE.phase(guide) === 'now'} complete={p.complete} divider/>
        </div>
      </div>
      <ol ref={stripRef} className="g-strip group/strip relative m-0 flex list-none items-center gap-3 p-0 in-[.app.touch]:gap-1.5" aria-label={gtr('guide.promoStops')}>
        <span aria-hidden="true" className="g-thread absolute inset-x-8 top-1/2 h-0.5 bg-border"/>
        {shown.map(s => {
          const seen = statusOf(s.id) === 'seen';
          if (next && s.id === next.id) {
            return (
              <li key={s.id} className="g-hstop next relative z-1 flex w-[124px] flex-none flex-col overflow-hidden rounded-lg border-2 border-(--brand) bg-card shadow-sm in-[.app.touch]:w-[100px]">
                <span className={cn(POSTER, 'h-[186px] w-full in-[.app.touch]:h-[150px]')}>
                  <window.PosterArt title={s.title}/>
                  <PosterYear title={s.title}/>
                  <span className="absolute top-1.5 right-1.5 z-2 rounded-full bg-primary px-[7px] py-0.5 text-tag font-semibold whitespace-nowrap text-primary-foreground">
                    {followed ? gtr('upnext.label') : gtr('guide.stopPill', { i: s.n })}
                  </span>
                </span>
                {/* One line, on phones too (Andre, 2026-11-16): there the
                    words alone, without the + or the check. */}
                <button type="button" className={cn('g-cta flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 bg-primary px-1 text-label font-semibold whitespace-nowrap text-primary-foreground hover:bg-primary/90 focus-visible:ring-inset [&_svg]:size-[15px] [&_svg]:flex-none in-[.app.touch]:[&_svg]:hidden', FOCUS)}
                  onClick={followed ? () => mark(s.title) : start}
                  aria-label={followed ? gtr('status.markSeenAria', { title: stopName(s) }) : gtr('guide.startAria', { name })}>
                  {followed ? <window.CheckIcon/> : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>}
                  {followed ? gtr('status.markSeen') : gtr('guide.start')}
                </button>
              </li>
            );
          }
          const far = !phoneShown.ids.has(s.id);
          return (
            <li key={s.id} className={cn('g-hstop relative z-1 flex-none', seen && 'seen', HERO_DROP[dropRank.get(s.id) || 0], far && 'in-[.app.touch]:hidden', phoneShown.midOut.has(s.id) && 'max-[389px]:in-[.app.touch]:hidden', phoneShown.narrowOut.has(s.id) && 'max-[359px]:in-[.app.touch]:hidden')}
              aria-label={gtr(seen ? 'guide.promoStopSeenAria' : 'guide.promoStopAria', { title: stopName(s), i: s.n })}>
              <span className={cn(POSTER, 'h-24 w-16 rounded-md in-[.app.touch]:h-12 in-[.app.touch]:w-8', seen && '[&>:first-child]:opacity-45')}>
                <window.PosterArt title={s.title}/>
                <PosterYear title={s.title} className="in-[.app.touch]:hidden"/>
              </span>
              {seen && <PosterSeen className="in-[.app.touch]:right-0.5 in-[.app.touch]:bottom-0.5"/>}
            </li>
          );
        })}
        {target && done && (
          <li className="g-hstop dest g-hero-dest relative z-1 flex w-[124px] flex-none flex-col overflow-hidden rounded-lg border-2 border-(--brand) bg-card shadow-sm in-[.app.touch]:hidden"
            aria-label={gtr('guide.destLabel', { title: GI18N.titleName(target) }) + (date ? ' · ' + date : '')}>
            <span className={cn(POSTER, 'h-[186px] w-full')}>
              <window.PosterArt title={target}/>
              <PosterYear title={target}/>
              {date && <span aria-hidden="true" className="absolute top-1.5 right-1.5 z-2 rounded-full bg-primary px-[7px] py-0.5 text-tag font-semibold whitespace-nowrap text-primary-foreground">{date}</span>}
            </span>
            {(() => {
              const listed = statusOf(target.id) === 'watchlist';
              const watch = () => { const was = statusOf(target.id); toggleWatchlist(target.id); window.MCU_emitStatusChange({ title: target, from: was, to: was === 'watchlist' ? 'none' : 'watchlist', states }); };
              return (
                <button type="button" className={cn('g-cta g-hero-watch flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 bg-primary px-1 text-label font-semibold whitespace-nowrap text-primary-foreground hover:bg-primary/90 focus-visible:ring-inset [&_svg]:size-[15px] [&_svg]:flex-none', FOCUS)}
                  aria-pressed={listed} onClick={watch}
                  aria-label={gtr(listed ? 'status.removeWatchAria' : 'status.addWatchAria', { title: GI18N.titleName(target) })}>
                  <window.BookmarkIcon filled={listed}/>
                  {gtr(listed ? 'status.onWatch' : 'status.watchlist')}
                </button>
              );
            })()}
          </li>
        )}
        {target && (
          <li className={cn('g-hstop dest relative z-1 flex-none', done && 'hidden in-[.app.touch]:block')} aria-label={gtr('guide.destLabel', { title: GI18N.titleName(target) }) + (date ? ' · ' + date : '')}>
            <span className={cn(POSTER, 'h-24 w-16 rounded-md border-[1.5px] border-dashed border-muted-foreground in-[.app.touch]:h-12 in-[.app.touch]:w-8 [&>:first-child]:opacity-60')}>
              <window.PosterArt title={target}/>
              {date && <span aria-hidden="true" className="absolute inset-x-1 bottom-1.5 z-2 rounded-full bg-black/60 px-1 py-0.5 text-center text-tag leading-[1.3] font-semibold whitespace-nowrap text-white/90 in-[.app.touch]:inset-x-0 in-[.app.touch]:bottom-0.5 in-[.app.touch]:text-card-micro">{MCU_GUIDE.leadDate(guide, true)}</span>}
            </span>
          </li>
        )}
      </ol>
      {prog('hidden in-[.app.touch]:flex')}
      {/* Phones: the countdown under the progress (phone A). */}
      <GuideTicker title={upcoming} now={MCU_GUIDE.phase(guide) === 'now'} complete={p.complete} className="hidden in-[.app.touch]:flex"/>
      <span className="story-sr" aria-live="polite">{said}</span>
    </section>
  );
}

// A guide card: three posters with their years, the name, the size, then a
// fixed 28px status row (Andre, 2026-11-15: a progress bar only for a guide
// you follow). Followed: the bar and "5 of 7 · Following". Not followed: a
// quiet "2 of 6 seen" / "None seen yet" and "+ Follow". Every essential stop
// seen: "✓ All 10 seen", no button. The whole card opens the guide (its name
// is the button, stretched over the card); Follow sits above that.
function GuideCard({ guide, onPick, className = '' }) {
  const { statusOf } = window.useCollection();
  useGuideSkips();
  useFollowedGuides();
  const followed = MCU_GUIDE.isFollowed(guide.id);
  const p = MCU_GUIDE.progress(guide, statusOf);
  const name = MCU_GUIDE.name(guide);
  const posters = MCU_GUIDE.stops(guide, false).slice(0, 3);
  const pct = p.ess.released ? Math.round(p.ess.seen / p.ess.released * 100) : 0;
  const [said, setSaid] = React.useState('');
  // The realities its route crosses, in the order it meets them (Notion
  // "Reality marks across the app"): said only when there is more than one.
  const realities = [...new Set(MCU_GUIDE.stops(guide, true).map(s => s.title.reality).filter(Boolean))];
  return (
    <article className={cn('g-gcard @container/gcard relative flex flex-col gap-2.5 rounded-xl border bg-card p-3 text-card-foreground shadow-xs transition-colors hover:bg-muted/40', followed && 'followed', p.complete && 'done', className)}>
      {/* A narrow card's posters are too small for their years. */}
      <div className="g-card-posters grid grid-cols-3 gap-2 @max-[180px]/gcard:gap-1.5 @max-[180px]/gcard:[&_.g-year]:hidden" aria-hidden="true">
        {posters.map(s => (
          <span key={s.id} className={cn(POSTER, 'aspect-[2/3] rounded-md')}>
            <window.PosterArt title={s.title}/>
            <PosterYear title={s.title}/>
          </span>
        ))}
      </div>
      {/* The name and size line follow the size steps (Notion "Size steps 2/3"). */}
      <h3 className="m-0 text-(length:--step-title) leading-[1.35] font-semibold text-foreground">
        <button type="button" className="g-row g-card-open cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50" onClick={() => onPick(guide.id)}>{name}</button>
      </h3>
      <p className="g-card-size m-0 -mt-1 text-(length:--step-meta) text-muted-foreground">{MCU_GUIDE.size(guide)}</p>
      {realities.length > 1 && (
        <p className="g-card-realities m-0 -mt-1 flex min-w-0 items-center gap-1.5 text-label text-muted-foreground">
          <span className="flex flex-none gap-1" aria-hidden="true">
            {realities.map(id => <span key={id} className={cn('size-1.5 rounded-full', window.realityBg(id))}/>)}
          </span>
          <span className="truncate">{gtr('reality.crosses', { n: realities.length })}</span>
          <span className="sr-only">: {realities.map(id => gtr('reality.' + id)).join(', ')}</span>
        </p>
      )}
      {/* A narrow card (two a row on a phone) stacks the row: the bar or the
          count on its own line, then the label or Follow. */}
      <div className="g-card-status mt-auto flex h-7 items-center gap-2.5 text-label text-muted-foreground tabular-nums @max-[180px]/gcard:h-auto @max-[180px]/gcard:min-h-7 @max-[180px]/gcard:flex-wrap @max-[180px]/gcard:gap-y-2">
        {p.complete ? (
          <span className="inline-flex items-center gap-1.5">
            {/* The seen mark (as on the posters, without their shadow). */}
            <span aria-hidden="true" className="g-card-seen inline-flex size-4 flex-none items-center justify-center rounded-full border border-(--seen) bg-(--seen) text-(--seen-foreground) [&_svg]:size-2.5"><window.CheckIcon/></span>
            {gtr('guide.card.allSeen', { n: p.ess.released })}
          </span>
        ) : followed ? <>
          <span className="g-card-bar h-1 flex-1 overflow-hidden rounded-full bg-(--brand-tint-strong) @max-[180px]/gcard:basis-full" aria-hidden="true"><span className="block h-full rounded-full bg-(--progress)" style={{ width: pct + '%' }}/></span>
          <span className="whitespace-nowrap" aria-label={gtr('guide.progressAria', { seen: p.ess.seen, n: p.ess.released }) + ' · ' + gtr('guide.following')}>
            {/* Narrow: the count alone (the bar already says it is followed). */}
            <span className="@max-[180px]/gcard:hidden" aria-hidden="true">{gtr('guide.card.following', { seen: p.ess.seen, n: p.ess.released })}</span>
            <span className="hidden @max-[180px]/gcard:inline" aria-hidden="true">{gtr('guide.seenOf', { seen: p.ess.seen, n: p.ess.released })}</span>
          </span>
        </> : <>
          <span className="truncate @max-[180px]/gcard:basis-full">{p.ess.seen ? gtr('guide.seenOf', { seen: p.ess.seen, n: p.ess.released }) : gtr('guide.card.noneSeen')}</span>
          <span className="flex-1"/>
          <Button variant="outline" size="sm" className="g-follow relative z-2 h-7 gap-1 rounded-full px-2.5 text-label font-semibold in-[.app.touch]:h-9 in-[.app.touch]:px-3 [&_svg]:size-3"
            aria-label={gtr('guide.followAria', { name })}
            onClick={() => { MCU_GUIDE.follow(guide.id); setSaid(gtr('guide.followedSaid', { name })); }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
            {gtr('guide.follow')}
          </Button>
        </>}
      </div>
      <span className="story-sr" aria-live="polite">{said}</span>
    </article>
  );
}

// A shelf's ‹ › (desktop): scrolls the row by a view.
function shelfArrow(row, dir, label) {
  const scroll = () => {
    const el = row.current;
    if (!el) return;
    const still = window.MCU_MOTION && window.MCU_MOTION.reduced();
    el.scrollBy({ left: dir * el.clientWidth, behavior: still ? 'auto' : 'smooth' });
  };
  return (
    <Button key={dir} variant="outline" size="icon" className="g-shelf-arrow size-7 rounded-full p-0 in-[.app.touch]:hidden [&_svg]:size-3.5" aria-label={label} onClick={scroll}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={dir < 0 ? 'm15 6-6 6 6 6' : 'm9 6 6 6-6 6'}/></svg>
    </Button>
  );
}

// The Continue shelf (Guides 2/4; Figma 31:424, phone 31:777): right under
// the hero, the followed guides other than the one in the hero, the most
// recent activity first, finished ones left out. Each card: the kicker
// ("Following · Character"), the name, the next stop ("Stop 6 of 7: …"),
// progress, "Open guide →", and the next poster with Mark seen attached (the
// hero's object; "Seen" on phones). "Manage" opens the guide switcher's list.
// Hidden when nothing else is followed. Hooks: `g-continue`, `g-ccard`,
// `g-ccard-open`, `g-cta`, `g-manage`.
function ContinueCard({ guide, onPick }) {
  const { statusOf, states, toggleSeen } = window.useCollection();
  const p = MCU_GUIDE.progress(guide, statusOf);
  const next = MCU_GUIDE.next(guide, false, statusOf);
  const total = MCU_GUIDE.stops(guide, false).length;
  const name = MCU_GUIDE.name(guide);
  const pct = p.ess.released ? Math.round(p.ess.seen / p.ess.released * 100) : 0;
  const mark = (t) => {
    const was = statusOf(t.id);
    toggleSeen(t.id);
    window.MCU_emitStatusChange({ title: t, from: was, to: was === 'seen' ? 'none' : 'seen', states });
  };
  return (
    <article className="g-ccard relative flex min-h-[176px] items-stretch gap-4 rounded-xl border bg-card p-4 pr-3 text-card-foreground shadow-xs transition-colors hover:bg-muted/40 in-[.app.touch]:min-h-0 in-[.app.touch]:gap-3 in-[.app.touch]:p-3">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 py-1">
        <p className="m-0 text-label font-semibold tracking-[.04em] text-muted-foreground uppercase">{gtr('guide.hero.following', { kind: guideType(guide) })}</p>
        <h3 className="m-0 text-title leading-[1.2] font-semibold tracking-tight text-foreground">
          <button type="button" className="g-row g-ccard-open cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50" onClick={() => onPick(guide.id)}>{name}</button>
        </h3>
        {next && <p className="m-0 line-clamp-2 text-body leading-[1.4] text-muted-foreground">{gtr('guide.continue.stop', { i: next.n, n: total, title: GI18N.titleName(next.title) })}</p>}
        <span className="flex-1"/>
        <div className="mt-2 flex items-center gap-3 text-label text-muted-foreground tabular-nums">
          <span className="g-card-bar h-1 flex-1 overflow-hidden rounded-full bg-(--brand-tint-strong)" aria-hidden="true"><span className="block h-full rounded-full bg-(--progress)" style={{ width: pct + '%' }}/></span>
          <span className="whitespace-nowrap" aria-label={gtr('guide.progressAria', { seen: p.ess.seen, n: p.ess.released })}>{gtr('guide.hero.stopsOf', { seen: p.ess.seen, n: p.ess.released })}{MCU_GUIDE.left(guide, statusOf) ? ' · ' + MCU_GUIDE.left(guide, statusOf) : ''}</span>
        </div>
        <span className="mt-1.5 text-label font-medium text-foreground in-[.app.touch]:hidden" aria-hidden="true">{gtr('guide.continue.open')}</span>
      </div>
      {next && (
        <div className="g-hstop next relative z-2 flex w-[104px] flex-none flex-col self-start overflow-hidden rounded-lg border-2 border-(--brand) bg-card shadow-sm in-[.app.touch]:w-[84px]">
          <span className={cn(POSTER, 'aspect-[2/3] w-full')}>
            <window.PosterArt title={next.title}/>
            <PosterYear title={next.title} className="in-[.app.touch]:hidden"/>
            <span className="absolute top-1 right-1 z-2 rounded-full bg-primary px-1.5 py-px text-tag font-semibold whitespace-nowrap text-primary-foreground">{gtr('upnext.label')}</span>
          </span>
          <button type="button" className={cn('g-cta flex h-9 w-full cursor-pointer items-center justify-center gap-1 bg-primary text-label font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:ring-inset [&_svg]:size-3.5', FOCUS)}
            onClick={() => mark(next.title)} aria-label={gtr('status.markSeenAria', { title: GI18N.titleName(next.title) })}>
            <window.CheckIcon/>
            <span className="in-[.app.touch]:hidden">{gtr('status.markSeen')}</span>
            <span className="hidden in-[.app.touch]:inline">{gtr('guide.continue.seen')}</span>
          </button>
        </div>
      )}
    </article>
  );
}
function ManageFollowed({ phone, onPick }) {
  const [open, setOpen] = React.useState(false);
  const pick = (id) => { setOpen(false); onPick(id); };
  const btn = 'g-manage h-7 px-2 text-label font-medium text-muted-foreground hover:text-foreground';
  if (phone) {
    const Sheet = window.Sheet;
    return <>
      <Button variant="ghost" size="sm" className={btn} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>{gtr('guide.continue.manage')}</Button>
      {open && <Sheet onClose={() => setOpen(false)} label={gtr('guide.switchTitle')}>
        <div className="g-switch-sheet -mx-2"><GuideSwitchList currentId={null} onPick={pick} onAll={() => setOpen(false)}/></div>
      </Sheet>}
    </>;
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), btn)}>{gtr('guide.continue.manage')}</PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} aria-label={gtr('guide.switchTitle')}
        className="g-pop g-switch-pop max-h-[min(560px,calc(100vh-160px))] w-[380px] gap-0 overflow-y-auto p-1.5">
        <GuideSwitchList currentId={null} onPick={pick} onAll={() => setOpen(false)}/>
      </PopoverContent>
    </Popover>
  );
}
function ContinueShelf({ heroId, onPick, phone }) {
  const { statusOf } = window.useCollection();
  useGuideSkips();
  useFollowedGuides();
  const list = MCU_GUIDE.followed().map(MCU_GUIDE.get)
    .filter(g => g && g.id !== heroId && !MCU_GUIDE.finished(g, statusOf) && MCU_GUIDE.next(g, false, statusOf));
  const row = React.useRef(null);
  if (!list.length) return null;
  return (
    <section className="g-shelf g-continue flex flex-col gap-3.5" aria-labelledby="g-shelf-continue">
      <div className="g-shelf-head flex items-center gap-2.5">
        <h2 id="g-shelf-continue" className="m-0 text-label font-semibold tracking-[.04em] text-muted-foreground uppercase">{gtr('guide.continue.title')}</h2>
        <span className="text-label text-muted-foreground">{gtr('guide.continue.count', { n: list.length })}</span>
        <span className="flex-1"/>
        <ManageFollowed phone={phone} onPick={onPick}/>
        {list.length > 2 && <>{shelfArrow(row, -1, gtr('guide.shelf.prev'))}{shelfArrow(row, 1, gtr('guide.shelf.next'))}</>}
      </div>
      <div ref={row} className="g-shelf-row flex snap-x snap-mandatory gap-(--grid-gutter) overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden in-[.app.touch]:-mx-3.5 in-[.app.touch]:gap-3 in-[.app.touch]:scroll-px-3.5 in-[.app.touch]:px-3.5">
        {list.map(g => (
          <div key={g.id} className="w-[calc((100%-var(--grid-gutter))/2)] flex-none snap-start max-[700px]:w-full in-[.app.touch]:w-[min(84vw,320px)]">
            <ContinueCard guide={g} onPick={onPick}/>
          </div>
        ))}
      </div>
    </section>
  );
}

// `inMain`: phones render the page inside their own main area, so it is a
// region there rather than a second main landmark. "‹ Guides" from an open
// guide comes back to where the list was scrolled (for the visit).
// The Guides page with explainers (Notion "A multiverse explainer guide", B1;
// App Screens "Guides · with Explainers", 572:24438, phone 575:16841): the
// page title, the hero slot (the Guide promo, or the Explainer promo once it
// is switched on), the Continue shelf, one Collections row with a centered
// "See all", then the Explainers shelf. "See all" opens Collections, every
// guide by kind (App Screens "Collections"). `sub` is the page within Guides
// that app.tsx keeps in the address: 'collections' or an explainer's id.
let guidesPageScroll = 0;
// A link to /guides#explainers (the Explainers launch posts; Notion "Guides
// page: a #explainers link opens the page at the Explainers shelf") opens the
// page at the Explainers shelf. It's used once, then the hash leaves the
// address, so a later return to Guides restores its scroll as before.
function takeExplainersHash() {
  if (window.location.hash !== '#explainers') return false;
  try {
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  } catch (e) { /* the hash staying in the address is harmless */ }
  return true;
}
function GuidesPage({ onPick, inMain = false, sub = null, onSub = () => {}, onTitle = () => {}, onChar = () => {}, onMap = () => {} }) {
  window.useI18n();
  const ex = sub && sub !== 'collections' && window.ExplainerPage ? (window.MCU_EXPLAINERS || []).find(e => e.id === sub) : null;
  if (ex) {
    return <window.ExplainerPage id={ex.id} phone={inMain} inMain={inMain} onBack={() => onSub(null)}
      onTitle={onTitle} onChar={onChar} onMap={onMap} onExplainer={(id) => onSub(id)}/>;
  }
  if (sub === 'collections') return <CollectionsPage onPick={onPick} inMain={inMain} onBack={() => onSub(null)}/>;
  return <GuidesIndex onPick={onPick} inMain={inMain} onSub={onSub}/>;
}
const SHELF_H = 'm-0 text-label font-semibold tracking-[.04em] text-muted-foreground uppercase';
function GuidesIndex({ onPick, inMain, onSub }) {
  const pageRef = React.useRef(null);
  // Restored on mount; kept as it scrolls (a detached element reads 0).
  // A #explainers link starts at the Explainers shelf instead.
  React.useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    const shelf = takeExplainersHash() ? page.querySelector('#explainers') : null;
    if (shelf) {
      page.scrollTop = shelf.getBoundingClientRect().top - page.getBoundingClientRect().top + page.scrollTop
        - parseFloat(getComputedStyle(page).paddingTop);
      guidesPageScroll = page.scrollTop;
    } else page.scrollTop = guidesPageScroll;
  }, []);
  const { statusOf } = window.useCollection();
  useGuideSkips();
  useFollowedGuides();
  const today = window.todayISO();
  const hero = MCU_GUIDE.leadUpComplete(statusOf, today) || MCU_GUIDE.focus(statusOf, today) || MCU_GUIDE.heroPick(statusOf, today);
  // The Explainer promo (B2) takes the hero slot when switched on (off until
  // a few weeks after Doomsday; explainers-data.ts EXPLAINER_PROMO).
  const promo = window.MCU_EXPLAINER_PROMO && window.MCU_EXPLAINER_PROMO.on
    ? (window.MCU_EXPLAINERS || []).find(e => e.id === window.MCU_EXPLAINER_PROMO.id) : null;
  const heroGuide = promo ? null : hero;
  // Collections: the Catch up guides, then the shelves' order; the hero's
  // guide left out (landingGuides).
  const firstFour = landingGuides(heroGuide ? heroGuide.id : null);
  const explainers = window.MCU_EXPLAINERS || [];
  return (
    <div ref={pageRef} onScroll={(e) => { guidesPageScroll = e.currentTarget.scrollTop; }} className="g-page @container min-h-0 flex-1 overflow-y-auto px-(--grid-margin) pt-10 pb-[72px] in-[.app.touch]:px-4 in-[.app.touch]:pt-5 in-[.app.touch]:pb-6" role={inMain ? 'region' : 'main'} aria-labelledby="g-page-title">
      <div className="step-sizes mx-auto flex max-w-(--content-max) flex-col gap-11 in-[.app.touch]:gap-7">
        <h1 id="g-page-title" className="m-0 -mb-3 text-display font-semibold text-foreground in-[.app.touch]:-mb-2 in-[.app.touch]:text-display-sm">{gtr('guide.menuTitle')}</h1>
        {promo && window.ExplainerPromo && <window.ExplainerPromo ex={promo} phone={inMain} onOpen={(id) => onSub(id)}/>}
        {heroGuide && <GuidesHero guide={heroGuide} followed={MCU_GUIDE.isFollowed(heroGuide.id)} onPick={onPick} phone={inMain}/>}
        <ContinueShelf heroId={heroGuide ? heroGuide.id : null} onPick={onPick} phone={inMain}/>
        <section className="g-shelf g-collections flex flex-col gap-5 in-[.app.touch]:gap-3" aria-labelledby="g-shelf-collections">
          <div className="g-shelf-head flex items-center gap-2.5">
            <h2 id="g-shelf-collections" className={SHELF_H}>{gtr('guide.collections')}</h2>
          </div>
          <div className="g-shelf-row flex snap-x snap-mandatory gap-(--grid-gutter) overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden in-[.app.touch]:-mx-4 in-[.app.touch]:gap-3 in-[.app.touch]:scroll-px-4 in-[.app.touch]:px-4">
            {firstFour.map(g => (
              <GuideCard key={g.id} guide={g} onPick={onPick}
                className="w-[calc((100%-3*var(--grid-gutter))/4)] flex-none snap-start in-[.app.touch]:w-[min(64vw,240px)]"/>
            ))}
          </div>
          <div className="flex justify-center">
            <Button variant="outline" className="g-collections-all px-5 in-[.app.touch]:w-full" onClick={() => onSub('collections')}>{gtr('guide.shelf.seeAll')}</Button>
          </div>
        </section>
        {explainers.length > 0 && window.ExplainerTile && (
          <section id="explainers" className="g-explainers flex flex-col gap-5 in-[.app.touch]:gap-3" aria-labelledby="g-shelf-explainers">
            <div className="g-shelf-head flex items-center gap-2.5">
              <h2 id="g-shelf-explainers" className={SHELF_H}>{gtr('guide.explainers')}</h2>
            </div>
            {/* Phones: one row that scrolls sideways out to the screen's edge
                (Every Loki's board, Round 4). */}
            <div className="grid grid-cols-4 gap-6 max-[900px]:grid-cols-3 max-[600px]:grid-cols-2 in-[.app.touch]:-mx-4 in-[.app.touch]:flex in-[.app.touch]:gap-3 in-[.app.touch]:overflow-x-auto in-[.app.touch]:px-4 in-[.app.touch]:[scrollbar-width:none] in-[.app.touch]:[&::-webkit-scrollbar]:hidden in-[.app.touch]:[&>*]:w-[12.5625rem] in-[.app.touch]:[&>*]:flex-none">
              {explainers.map(e => <window.ExplainerTile key={e.id} ex={e} onOpen={(id) => onSub(id)}/>)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

// Collections (App Screens "Collections"): every guide, by kind, each shelf
// shown whole. The Back link returns to the Guides page.
function CollectionsPage({ onPick, inMain, onBack }) {
  useFollowedGuides();
  const pageRef = React.useRef(null);
  React.useLayoutEffect(() => { if (pageRef.current) pageRef.current.scrollTop = 0; }, []);
  const shelves = guideShelves(null);
  return (
    <div ref={pageRef} className="g-page g-collections-page @container min-h-0 flex-1 overflow-y-auto px-(--grid-margin) pt-10 pb-20 in-[.app.touch]:px-4 in-[.app.touch]:pt-3 in-[.app.touch]:pb-6" role={inMain ? 'region' : 'main'} aria-labelledby="g-page-title">
      <div className="step-sizes mx-auto flex max-w-(--content-max) flex-col gap-12 in-[.app.touch]:gap-8">
        <div className="flex flex-col gap-3">
          {window.BackLink && <window.BackLink label={gtr('guide.menuTitle')} onBack={onBack}/>}
          <h1 id="g-page-title" className="m-0 text-display font-semibold text-foreground in-[.app.touch]:text-display-sm">{gtr('guide.collections')}</h1>
        </div>
        {shelves.map(sh => (
          <section key={sh.key} className="g-shelf flex flex-col gap-5 in-[.app.touch]:gap-3" aria-labelledby={'g-shelf-' + sh.key}>
            <div className="g-shelf-head flex items-center gap-2.5">
              <h2 id={'g-shelf-' + sh.key} className={SHELF_H}>{shelfLabel(sh.key)}</h2>
            </div>
            <div className="g-shelf-row grid grid-cols-4 gap-(--grid-gutter) max-[900px]:grid-cols-3 max-[600px]:grid-cols-2 max-[359px]:grid-cols-1 in-[.app.touch]:gap-3">
              {sh.items.map(g => <GuideCard key={g.id} guide={g} onPick={onPick}/>)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

// The guide's meter: the shared ProgressHeader over its essential stops, with
// the optional count beside it while optional stops are shown.
// In the List and Grid it also offers "Mark N more seen" for the stops shown
// (the bulk action, with its Undo and its confirmation above 20).
const OPT_COUNT = 'g-opt-count flex-none pb-[7px] text-label font-medium tabular-nums text-muted-foreground in-[.spatial-overall]:pb-0';
function GuideMeter({ guide, includeOptional, className = '', bulk = false }) {
  const { statusOf } = window.useCollection();
  useGuideSkips();
  const p = MCU_GUIDE.progress(guide, statusOf);
  // "Mark N more seen" leaves skipped stops alone.
  const ids = MCU_GUIDE.stops(guide, includeOptional).filter(s => !MCU_GUIDE.skippedNow(guide, s.id, statusOf)).map(s => s.id);
  const action = bulk && window.BulkHeaderAction ? <window.BulkHeaderAction ids={ids} group={MCU_GUIDE.name(guide)}/> : null;
  const skipped = p.ess.skipped + (includeOptional ? p.opt.skipped : 0);
  return (
    <div className={cn('g-meter flex flex-wrap items-end gap-3 [&_.pgh]:min-w-0 [&_.pgh]:flex-1 [&_.pgh-label]:text-label [&_.pgh-label]:font-medium [&_.pgh-label]:text-muted-foreground', p.complete && 'done [--pm:var(--seen)]', className)}>
      <window.ProgressHeader label={MCU_GUIDE.short(guide)} seen={p.ess.seen} released={p.ess.released} upcoming={p.ess.upcoming} action={action}/>
      {includeOptional && p.opt.total > 0 && (
        <span className={OPT_COUNT}>{gtr('guide.optCount', { seen: p.opt.seen, n: p.opt.released })}</span>
      )}
      {/* On its own line under the meter, so the label keeps its room. */}
      {skipped > 0 && <span className={cn(OPT_COUNT, 'g-skip-count -mt-0.5 basis-full p-0 text-right')}>{gtr('guide.skippedCount', { n: skipped })}</span>}
    </div>
  );
}

// Desktop: the guide's module (V3 Tasks, "Desktop guide: one taller module for
// the guide, and compact rows for seen stops"), the phone dock's sibling. One
// card holds what the banner, the intro row and the meter row used to spread
// over three bands, each control once:
// - List (layout "list"), at the top of the guide's table: the guide on the
//   left (art, kind, name, two-line blurb), where you are on the right (the
//   segment meter with its count, then the next stop with Seen and Open), and
//   a footer strip (Include optional, Mark N more seen, the stepper, ×). Once
//   complete it turns green and shows where the guide leads.
// - Spatial (layout "spatial"), one row floating over the top of the canvas:
//   art, short name, the next stop with Seen, the meter, Include optional as
//   an icon button, the stepper and ×.
// It keeps the banner's hooks (guide-banner, cb-step, cb-pos, cb-close,
// g-optcheck) so the stepper and close read the same everywhere.
function GuideSegments({ guide, statusOf, done = false, currentId = null, onJump = null }) {
  // One segment per essential stop that counts (released, not skipped), in
  // order: seen ones red, as in every other meter (green once the guide is
  // complete), the rest the plain track. Andre, 2026-11-16: the dark dashes
  // with an outlined next one read as a different kind of meter.
  const segs = MCU_GUIDE.stops(guide, false)
    .filter(s => window.MCU_isReleased(s.title) && !MCU_GUIDE.skippedNow(guide, s.id, statusOf))
    .map(s => {
      const on = statusOf(s.id) === 'seen';
      // The stop the stepper is on gets a quiet gray outline (Andre,
      // 2026-11-16), so stepping shows where you are on the bar.
      const bar = <i key={s.id} className={cn(B.W_SEG_BAR, !onJump && 'flex-1',
        done ? 'bg-(--seen)' : on ? 'on bg-(--progress)' : 'bg-(--brand-tint-strong)',
        currentId === s.id && 'cur outline-1 outline-offset-2 outline-muted-foreground/70')}/>;
      // A dash pressed steps straight to its stop (B.W_SEG).
      return onJump
        ? <button key={s.id} type="button" tabIndex={-1} aria-hidden="true" className={B.W_SEG} title={GI18N.titleName(s.title)} onClick={() => onJump(s.id)}>{bar}</button>
        : bar;
    });
  return <span className={cn('gm-segs', B.W_SEGS)} aria-hidden="true">{segs}</span>;
}

// The open guide's card on Connections, the same on desktop (top right) and
// phones (the dock at the bottom), laid out like the All titles card (B.W_*,
// Andre 2026-11-16): the next stop's poster, "Before Doomsday · 3/5" over its
// name, × in the corner; under them the progress with ‹ › at its end, the
// stop the stepper is on outlined. The poster and name open the stop's
// details, where it is marked seen (no ✓ in the card). On desktop the
// guide's name opens its page. A finished guide says what it was for.
// The card follows the stepper (Andre, 2026-11-16): while you step it shows
// the stop you are on ("Before Doomsday · Stop 2 of 5"), so the outlined
// dash, the card and the details name the same title; at rest it shows the
// next stop not yet seen ("Before Doomsday · Next"). The seen count is the
// bar's (its label says it for screen readers).
// `dock`: the phone dock card (Multiverse (Mobile); banners.tsx DOCK): the
// title on up to two lines over its meta line (Dock titles, 2026-12-07), ×
// and ‹ › at the dock's sizes.
function GuideWidget({ guide, p, next, current = null, stepIndex = -1, currentId = null, pos, stepCount, onOpenPage = null, onOpenNext, onPrev, onNext, onJump = null, onClose, dock = false }) {
  const { statusOf } = window.useCollection();
  const complete = p.complete;
  const date = MCU_GUIDE.targetDate(guide);
  const doneLine = date ? gtr('guide.pillDoneDate', { date }) : gtr('guide.complete');
  const name = MCU_GUIDE.short(guide);
  const stepping = !!current && stepIndex >= 0;
  const shown = stepping ? current : next;
  const where = stepping
    ? (stepIndex >= stepCount ? gtr('guide.destPos') : gtr('guide.stepOf', { i: stepIndex + 1, n: stepCount }))
    : next ? gtr('guide.dockNextTag') : null;
  const count = <>{where && <span className={cn('gm-where', stepping ? 'text-foreground' : '')}>{where}</span>}<span className="gm-count g-dock-count story-sr">{p.ess.seen}/{p.ess.released}</span></>;
  const open = () => shown && onOpenNext && onOpenNext(shown.id);
  return (
    <>
      <div className={cn(dock ? B.DOCK_HEAD : B.W_ROW, 'gm-next')}>
        {shown
          ? <button type="button" tabIndex={-1} aria-hidden="true" className={cn('gm-nthumb g-dock-poster relative cursor-pointer', dock ? B.DOCK_POSTER : B.W_POSTER, THUMB)} onClick={open}><window.PosterArt title={shown}/><PosterSeal id={shown.id} className="right-0.5 bottom-0.5"/></button>
          : <GuideArt guide={guide} size={36} round/>}
        <div className={dock ? B.DOCK_TEXT : B.W_TEXT}>
          <span className={cn(B.W_KICKER, 'flex min-w-0 items-baseline gap-1')}>
            {onOpenPage
              ? <button type="button" className={cn('gm-page g-dock-name min-w-0 cursor-pointer truncate rounded-sm text-left hover:text-foreground', FOCUS)}
                  onClick={onOpenPage} aria-label={gtr('guide.openPageAria', { name: MCU_GUIDE.name(guide) })}>{name}</button>
              : <span className="g-dock-name min-w-0 truncate">{name}</span>}
            {where && <span aria-hidden="true">·</span>}
            <span className="flex-none whitespace-nowrap">{count}</span>
          </span>
          {shown
            ? <button type="button" className={cn('gm-nextopen g-dock-next max-w-full cursor-pointer self-start rounded-sm text-left', FOCUS)} onClick={open}
                aria-label={gtr('guide.openNextAria', { title: GI18N.titleName(shown) })} title={GI18N.titleName(shown)}><span className={cn('gm-ntitle', dock ? B.DOCK_TITLE_2 : B.W_TITLE_2)}>{GI18N.titleName(shown)}</span></button>
            : <span className={cn(B.W_TITLE, 'gm-doneline g-dock-sub', complete ? 'text-(--seen-text)' : 'text-muted-foreground')}>{complete ? doneLine : MCU_GUIDE.size(guide)}</span>}
          {dock && shown && <window.TitleMetaLine title={shown} className={cn('gm-nmeta', B.DOCK_SUB)}/>}
        </div>
        {dock
          ? <button type="button" className={B.DOCK_CLOSE} aria-label={gtr('guide.close')} title={gtr('guide.close')} onClick={onClose}><XIcon aria-hidden="true"/></button>
          : <button type="button" className={B.W_CLOSE} aria-label={gtr('guide.close')} title={gtr('guide.close')} onClick={onClose}><XIcon aria-hidden="true"/></button>}
      </div>
      <div className={dock ? B.DOCK_FOOT : B.W_FOOT}>
        {/* One spoken line; the dashes are press targets, so the meter
            can't be one image (nested controls). */}
        <span className="gm-meter g-dock-meter min-w-0 flex-1">
          <span className="story-sr">{gtr('guide.partSeen', { seen: p.ess.seen, n: p.ess.released })}</span>
          <GuideSegments guide={guide} statusOf={statusOf} done={complete} currentId={currentId} onJump={onJump}/>
        </span>
        <div className={dock ? B.DOCK_STEP : B.W_STEP}>
          <button type="button" className={dock ? B.DOCK_STEP_BTN : B.W_STEP_BTN} onClick={onPrev} aria-label={gtr('guide.prev')} disabled={!stepCount}>‹</button>
          <span className="cb-pos story-sr" aria-live="polite">{pos}</span>
          <button type="button" className={dock ? B.DOCK_STEP_BTN : B.W_STEP_BTN} onClick={onNext} aria-label={gtr('guide.next')} disabled={!stepCount}>›</button>
        </div>
      </div>
    </>
  );
}

function GuideModule({ guide, layout = 'list', includeOptional, setIncludeOptional, stepIndex, stepCount, currentId = null, onOpenNext, onSeenNext, onOpenPage, onPrev, onNext, onJump = null, onClose }) {
  const sp = useSpoilers();
  window.useI18n();
  const { statusOf, states } = window.useCollection();
  useGuideSkips();
  const PosterArt = window.PosterArt;
  const p = MCU_GUIDE.progress(guide, statusOf);
  const complete = p.complete;
  const next = complete ? null : MCU_GUIDE.next(guide, includeOptional, statusOf);
  const all = MCU_GUIDE.stops(guide, true);
  const nOpt = all.filter(s => s.optional).length;
  const target = guide.target && MCU_GUIDE.title(guide.target);
  const release = target ? GI18N.release(target) : null;
  const date = MCU_GUIDE.targetDate(guide);
  const spatial = layout === 'spatial';
  const pos = stepIndex >= 0 && stepIndex >= stepCount
    ? gtr('guide.destPos')
    : stepIndex >= 0
    ? gtr(spatial ? 'guide.stepShort' : 'guide.stepOf', { i: stepIndex + 1, n: stepCount })
    : gtr('guide.stops', { n: stepCount }) + (!spatial && MCU_GUIDE.left(guide, statusOf) ? ' · ' + MCU_GUIDE.left(guide, statusOf) : '');
  const step = (
    <div className={cn(B.STEP, 'gap-0.5')}>
      <button type="button" className={B.STEP_BTN} onClick={onPrev} aria-label={gtr('guide.prev')} disabled={!stepCount}>‹</button>
      <span className={cn(B.POS, 'min-w-0 px-2')} aria-live="polite">{pos}</span>
      <button type="button" className={B.STEP_BTN} onClick={onNext} aria-label={gtr('guide.next')} disabled={!stepCount}>›</button>
    </div>
  );
  const close = <button type="button" className={B.CLOSE} aria-label={gtr('guide.close')} title={gtr('guide.close')} onClick={onClose}>×</button>;
  const meterLabel = gtr('guide.partSeen', { seen: p.ess.seen, n: p.ess.released });
  const nextTag = next && (next.optional ? gtr('guide.nextStop') : gtr('guide.nextTag', { i: next.n, n: p.ess.total }));
  const doneLine = date ? gtr('guide.pillDoneDate', { date }) : gtr('guide.complete');
  const vr = <span className="gm-vr h-[22px] w-px flex-[0_0_1px] bg-(--gm-line)" aria-hidden="true"/>;
  // One card in the List, one row floating over the top of the canvas (clear
  // of the drawer). A completed guide turns green: its edge, its tint, its
  // meter and its eyebrow.
  const cls = cn('guide-banner g-module rounded-xl border bg-card text-card-foreground shadow-sm [--gm-line:var(--border)]',
    complete && 'done border-(--seen-border) bg-(--seen-tint) [--char-color:var(--seen)] [--gm-line:var(--seen-line)]',
    spatial
      ? 'spatial absolute top-3 right-(--grid-margin) left-(--grid-margin) z-40 flex cursor-default items-center gap-3 bg-(--veil) py-2 pr-2 pl-2.5 shadow-float in-[.app:not(.touch).drawer-open]:right-[calc(var(--drawer-w)+var(--grid-margin))]'
      : 'list mx-auto mb-2.5 max-w-(--list-max)');
  // Seen only, labelled (Watchlist stays on the row); on a complete guide's
  // destination, Watchlist only.
  const tsaCls = (watch) => cn('gm-tsa m-0 flex-none flex-nowrap [&_.tsa-btn]:font-semibold [&_.tsa-btn:not(.on)]:text-foreground',
    spatial ? '[&_.tsa-btn]:min-h-[max(34px,2.125rem)]' : '[&_.tsa-btn]:min-h-[max(36px,2.25rem)]',
    watch ? 'gm-watch [&_.tsa-btn.watch:not(.on)_svg]:text-(--status-watch)' : '[&_.tsa-btn.seen:not(.on)_svg]:text-(--seen) [&_.tsa-btn.watch]:hidden');
  const thumb = (big) => cn('gm-nthumb', THUMB, big ? 'big h-12 w-8 flex-[0_0_32px] rounded-xs' : 'h-9 w-6 flex-[0_0_24px] rounded-xs');
  const meterCls = cn('gm-meter flex flex-col gap-1.5 text-label font-medium', complete ? 'text-(--seen-text)' : 'text-muted-foreground',
    spatial && 'w-[170px] flex-[0_0_170px] gap-[5px] max-[1180px]:w-[120px] max-[1180px]:basis-[120px]');
  const ntag = (done) => cn('gm-ntag text-label font-medium', done ? 'done text-(--seen-text)' : 'text-muted-foreground');
  const region = gtr('guide.regionAria', { name: MCU_GUIDE.name(guide) });
  // Clicks and drags on the floating row never reach the canvas behind it.
  const stop = (e) => e.stopPropagation();

  if (spatial) {
    // Option A (Notion "Desktop guide bar on Connections", Andre 2026-11-16):
    // the guide takes the All titles card's place, top right, in the same
    // card (GuideWidget). Clicks and drags never reach the canvas behind it.
    return (
      <section aria-label={region} onMouseDown={stop} onClick={stop} onWheel={stop}
        className={cn('guide-banner g-module spatial absolute top-3.5 right-[18px] z-40 w-[340px] max-w-[calc(100%-36px)] cursor-default', B.WIDGET,
          'in-[.app:not(.touch).drawer-open]:right-[calc(var(--drawer-w)+18px)]', complete && 'done border-(--seen-border)')}>
        <GuideWidget guide={guide} p={p} next={next ? next.title : null} currentId={currentId} pos={pos} stepCount={stepCount}
          stepIndex={stepIndex} current={currentId ? window.TITLES.find(t => t.id === currentId) || null : null}
          onOpenPage={onOpenPage} onOpenNext={onOpenNext} onPrev={onPrev} onNext={onNext} onJump={onJump} onClose={onClose}/>
      </section>
    );
  }

  const sub = [MCU_GUIDE.size(guide)];
  if (release && release.date) sub.push(release.date);
  const ids = MCU_GUIDE.stops(guide, includeOptional).filter(s => !MCU_GUIDE.skippedNow(guide, s.id, statusOf)).map(s => s.id);
  const bulkN = window.BulkHeaderAction && window.MCU_bulkTargets ? window.MCU_bulkTargets(ids, 'seen', states).length : 0;
  const skipped = p.ess.skipped + (includeOptional ? p.opt.skipped : 0);
  const notes = [];
  if (includeOptional && p.opt.total > 0) notes.push(gtr('guide.optCount', { seen: p.opt.seen, n: p.opt.released }));
  if (skipped > 0) notes.push(gtr('guide.skippedCount', { n: skipped }));
  const done = gloc(guide.done);
  return (
    <section className={cls} aria-label={region}>
      <div className="gm-top grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] max-[1100px]:grid-cols-[minmax(0,1fr)]">
        <div className="gm-guide flex min-w-0 gap-4 px-5 py-[18px]">
          <GuideArt guide={guide} size={64} className="rounded-xl p-3 [&_i]:size-[9px]"/>
          <div className="gm-gtext min-w-0">
            <div className={cn('gm-kind text-label font-medium [&>span]:text-muted-foreground', complete ? 'done text-(--seen-text)' : 'text-foreground')}>{complete ? gtr('guide.complete') : MCU_GUIDE.kind(guide)} <span>· {sub.join(' · ')}</span></div>
            <h2 className="gm-name mt-[5px] text-title leading-[1.25] font-bold">{MCU_GUIDE.name(guide)}</h2>
            <p className={cn('gm-blurb mt-1.5 line-clamp-2 text-body leading-normal', DIM)}>{MCU_GUIDE.blurb(guide, sp)}</p>
          </div>
        </div>
        <div className="gm-where flex min-w-0 flex-col justify-center gap-3 border-l border-(--gm-line) px-5 py-4 max-[1100px]:border-t max-[1100px]:border-l-0">
          <div className={meterCls}>
            <span className="story-sr">{meterLabel}</span>
            <span className="gm-mtop flex items-center gap-2.5" aria-hidden="true">
              <span className="gm-mlabel min-w-0 flex-1 truncate">{complete ? (done || gtr('guide.complete')).replace(/\.$/, '') : MCU_GUIDE.short(guide)}</span>
              {complete
                ? <span className="gm-check inline-flex size-4 flex-[0_0_16px] items-center justify-center rounded-full bg-(--seen) text-(--seen-foreground) [&_svg]:size-2.5" aria-hidden="true"><window.CheckIcon/></span>
                : <span className={cn('gm-count tabular-nums text-foreground', XS)}>{p.ess.seen}/{p.ess.released}</span>}
            </span>
            <GuideSegments guide={guide} statusOf={statusOf} done={complete} currentId={currentId} onJump={onJump}/>
            {notes.length > 0 && <span className={cn('gm-notes font-medium text-muted-foreground', XS)} aria-hidden="true">{notes.join(' · ')}</span>}
          </div>
          {next ? (
            <div className="gm-nextrow flex min-w-0 items-center gap-[11px]">
              <span className={thumb(true)}><PosterArt title={next.title}/></span>
              <span className="gm-ntext flex min-w-0 flex-1 flex-col">
                <span className={ntag(false)}>{nextTag}</span>
                <span className="gm-ntitle mt-0.5 truncate text-heading font-bold">{GI18N.titleName(next.title)}</span>
                <span className={cn('gm-nmeta mt-0.5 tabular-nums text-muted-foreground', XS)}>{gtr('type.' + next.title.type + '.one')} · {next.title.year}</span>
              </span>
              <window.TitleStatusActions title={next.title} variant="inline" className={tsaCls(false)}/>
              <button type="button" className={cn(buttonVariants(), 'gm-open h-[max(36px,2.25rem)] flex-none px-3 text-label font-bold whitespace-nowrap')} onClick={() => onOpenNext && onOpenNext(next.id)}
                aria-label={gtr('guide.openNextAria', { title: GI18N.titleName(next.title) })}>{gtr('guide.open')} ›</button>
            </div>
          ) : complete && target ? (
            <div className="gm-nextrow flex min-w-0 items-center gap-[11px]">
              <span className={thumb(true)}><PosterArt title={target}/></span>
              <span className="gm-ntext flex min-w-0 flex-1 flex-col">
                <span className={ntag(true)}>{gtr('guide.completeLeads')}</span>
                <span className="gm-ntitle mt-0.5 truncate text-heading font-bold">{GI18N.titleName(target)}</span>
                <window.ReleaseLine title={target} className={cn('gm-nmeta mt-0.5 flex items-center gap-1.5', XS, DIM)}/>
              </span>
              <window.TitleStatusActions title={target} variant="inline" className={tsaCls(true)}/>
            </div>
          ) : complete ? (
            <p className="gm-ready text-body text-(--seen-text)">{gtr('guide.allEssentialSeen')}</p>
          ) : null}
        </div>
      </div>
      <div className="gm-foot flex items-center gap-2.5 border-t border-(--gm-line) py-2 pr-2.5 pl-5 [&_.pgh-action]:h-[max(34px,2.125rem)]">
        {nOpt > 0 && (
          // shadcn's Switch look over a native checkbox (role="switch").
          <label className="g-optcheck gm-switch relative inline-flex min-h-[max(36px,2.25rem)] cursor-pointer items-center gap-2 text-body whitespace-nowrap text-muted-foreground">
            <input type="checkbox" role="switch" className="peer absolute z-1 m-0 h-[18px] w-8 cursor-pointer opacity-0" checked={includeOptional} onChange={e => setIncludeOptional(e.target.checked)}/>
            <i aria-hidden="true" className="pointer-events-none relative h-[18px] w-8 flex-[0_0_32px] rounded-full bg-input transition-colors duration-150 after:absolute after:top-0.5 after:left-0.5 after:size-3.5 after:rounded-full after:bg-background after:shadow-sm after:transition-transform after:duration-150 after:content-[''] peer-checked:bg-primary peer-checked:after:translate-x-3.5 peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50 motion-reduce:transition-none motion-reduce:after:transition-none dark:after:bg-foreground dark:peer-checked:after:bg-primary-foreground"/>
            <span>{gtr('guide.includeOptional', { n: nOpt })}</span>
          </label>
        )}
        {nOpt > 0 && bulkN > 0 && vr}
        {bulkN > 0 && <window.BulkHeaderAction ids={ids} group={MCU_GUIDE.name(guide)}/>}
        {(nOpt > 0 || bulkN > 0) && vr}
        <GuideShare guide={guide} className="gm-share h-[max(36px,2.25rem)]"/>
        <span className="gm-fill flex-1"/>
        {step}
        {vr}
        {close}
      </div>
    </section>
  );
}

// Phones: the guide's dock at the bottom (V3 Tasks, "Phone guide: one bar for
// progress, next stop and stepper"), in every view. It replaces the All
// titles card and the old pill, and is the same card as the desktop guide's
// (GuideWidget, Andre 2026-11-16). Once complete it turns green and says what
// the guide was for.
function GuidePill({ guide, stepIndex, stepCount, current, next, onOpenNext, onSeenNext, onPrev, onNext, onJump = null, onClose, grabber = null }) {
  const { statusOf } = window.useCollection();
  window.useI18n();
  useGuideSkips();
  const p = MCU_GUIDE.progress(guide, statusOf);
  const showNext = !p.complete && next ? next : null;
  // The List and Grid behind the dock keep their last card clear of it: the
  // dock publishes the room it takes (its height plus its gap to the bottom)
  // as --dock-h on the phone's main area.
  const dockRef = React.useRef(null);
  React.useLayoutEffect(() => {
    const el = dockRef.current;
    const main = el && el.closest('.m-main');
    if (!main) return undefined;
    const set = () => main.style.setProperty('--dock-h', Math.ceil(el.offsetHeight + (parseFloat(getComputedStyle(el).bottom) || 0)) + 'px');
    set();
    const ro = window.ResizeObserver ? new ResizeObserver(set) : null;
    if (ro) ro.observe(el);
    return () => { if (ro) ro.disconnect(); main.style.removeProperty('--dock-h'); };
  }, []);
  const pos = stepIndex >= stepCount
    ? gtr('guide.destLabel', { title: current ? GI18N.titleName(current) : '' })
    : stepIndex >= 0
    ? gtr('guide.stepLabel', { i: stepIndex + 1, title: current ? GI18N.titleName(current) : '' })
    : `${stepCount} ${gtr('guide.stopsWord', { n: stepCount })}`;
  return (
    <div ref={dockRef} className={cn(B.PILL, 'guide-pill g-dock', p.complete && 'done [--char-color:var(--seen)]')} role="group" aria-label={gtr('guide.regionAria', { name: MCU_GUIDE.name(guide) })}>
      {/* Outside the canvas, so the blur is allowed. */}
      {/* Findability 18: the dock is the guide's sheet folded down, with a
          grabber on top (app.tsx's UnfoldSheet). */}
      {/* Multiverse (Mobile): the dock card Up next and a pinned character
          share (banners.tsx DOCK_CARD). */}
      <div className={cn('g-dock-card relative', B.DOCK_CARD, 'in-[.g-dock.done]:border-(--seen-border)')}>
        {grabber}
        <GuideWidget guide={guide} p={p} next={showNext} currentId={current ? current.id : null} pos={pos} stepCount={stepCount}
          stepIndex={stepIndex} current={current} dock
          onOpenNext={onOpenNext} onPrev={onPrev} onNext={onNext} onJump={onJump} onClose={onClose}/>
      </div>
    </div>
  );
}

// The stop's number badge: a check once seen, its number (or + for an
// optional stop) otherwise, highlighted for the next stop.
// Skip or Unskip on a Spatial card (desktop) or the phone's tapped-card popup.
// `info` is { state: 'can' | 'skipped', stop } from app.jsx. The wrapper keeps
// a press from starting a card drag or selecting the card.
// On the phone's tapped-card popup: beside Seen and Watchlist, or in their
// place (Unskip) on a skipped stop.
const FP_SKIP = 'absolute top-[7px] right-[83px] z-3 has-[.g-unskip]:right-[7px] [&_.g-skip]:size-[max(32px,2rem)] [&_.g-skip]:basis-8 [&_.g-skip]:bg-(--veil) [&_.g-unskip]:min-h-[max(32px,2rem)] [&_.g-unskip]:bg-(--veil)';
function GuideSkipControl({ guide, info, className = '', onDone }) {
  if (!guide || !info) return null;
  const swallow = (e) => e.stopPropagation();
  return (
    <span className={cn('g-skipctl relative z-5 inline-flex', /\bm-fp-skip\b/.test(className) && FP_SKIP, className)} onMouseDown={swallow} onTouchStart={swallow} onClick={swallow}>
      {info.state === 'skipped'
        ? <UnskipButton guide={guide} stop={info.stop} onDone={onDone}/>
        : <SkipButton guide={guide} stop={info.stop} onDone={onDone}/>}
    </span>
  );
}

// Skip or Unskip in the details (desktop drawer and phone sheet), under Seen
// and Watchlist, when the title is a stop of the open guide. It works at any
// zoom, including in Spatial where the card's own buttons hide when small.
function GuideDetailsSkip({ title }) {
  useGuideSkips();
  const { statusOf } = window.useCollection();
  const [said, setSaid] = React.useState('');
  const ref = React.useRef(null);
  const guide = window.MCU_activeGuideId ? MCU_GUIDE.get(window.MCU_activeGuideId) : null;
  const stop = guide ? MCU_GUIDE.stops(guide, true).find(s => s.id === title.id) : null;
  if (!stop) return null;
  const skipped = MCU_GUIDE.skippedNow(guide, stop.id, statusOf);
  const can = !skipped && statusOf(stop.id) !== 'seen' && window.MCU_isReleased(stop.title);
  if (!skipped && !can) return null;
  const name = GI18N.titleName(stop.title);
  const set = (on) => {
    const viaKeys = ref.current && ref.current.contains(document.activeElement);
    MCU_GUIDE.setSkipped(guide, stop.id, on);
    setSaid(gtr(on ? 'guide.skippedSaid' : 'guide.unskippedSaid', { title: name }));
    if (viaKeys) requestAnimationFrame(() => { const b = ref.current && ref.current.querySelector('button'); if (b) b.focus(); });
  };
  return (
    <div className={cn('g-dskip mt-2.5 flex items-center gap-2.5 text-label', DIM)} ref={ref}>
      {skipped ? <>
        <span className="g-dskip-note">{gtr('guide.skippedInGuide')}</span>
        <button type="button" className={cn(UNSKIP, 'in-[.app.touch]:min-h-[max(40px,2.5rem)]')} aria-label={gtr('guide.unskipAria', { title: name })} onClick={() => set(false)}>{gtr('guide.unskip')}</button>
      </> : (
        <button type="button" className={cn('g-dskip-btn min-h-[max(32px,2rem)] gap-[7px] px-3 text-body in-[.app.touch]:min-h-[max(40px,2.5rem)]', OUTLINE_BTN, FOCUS)} aria-label={gtr('guide.skipAria', { title: name })} onClick={() => set(true)}>
          <SkipIcon/>{gtr('guide.skipInGuide')}
        </button>
      )}
      <span className="story-sr" aria-live="polite">{said}</span>
    </div>
  );
}


// Skip and Unskip for one stop. Skip is an icon button beside Seen and
// Watchlist on desktop, under the stop's number in the phone List; Unskip is
// a text button in the minimized row. Focus follows to the other button, since the one pressed goes.
function SkipIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 5l9 7-9 7z"/><path d="M18 5v14"/>
    </svg>
  );
}
const UNSKIP = cn('g-unskip min-h-[max(32px,2rem)] px-3 text-body', OUTLINE_BTN, FOCUS);
function SkipButton({ guide, stop, className = '', onDone }) {
  return (
    <button type="button" className={cn('g-skip inline-flex size-[max(26px,1.625rem)] flex-[0_0_26px] cursor-pointer items-center justify-center rounded-md border border-transparent bg-transparent p-0 text-muted-foreground hover:bg-muted hover:text-foreground', FOCUS, className)} title={gtr('guide.skip')}
      aria-label={gtr('guide.skipAria', { title: GI18N.titleName(stop.title) })}
      onClick={(e) => { e.stopPropagation(); MCU_GUIDE.setSkipped(guide, stop.id, true); onDone && onDone(stop, true); }}>
      <SkipIcon/>
    </button>
  );
}
function UnskipButton({ guide, stop, className = '', onDone }) {
  return (
    <button type="button" className={cn(UNSKIP, className)}
      aria-label={gtr('guide.unskipAria', { title: GI18N.titleName(stop.title) })}
      onClick={(e) => { e.stopPropagation(); MCU_GUIDE.setSkipped(guide, stop.id, false); onDone && onDone(stop, false); }}>
      {gtr('guide.unskip')}
    </button>
  );
}

// The title switcher's list (Notion "Guides 3/4"): the guides you follow
// (with progress, and the days left for an event guide), then the others,
// then "All guides" (back to the list). A check marks the open guide. A
// dropdown under the title on desktop, a bottom sheet on phones.
function GuideSwitchList({ currentId, onPick, onAll }) {
  const { statusOf } = window.useCollection();
  useGuideSkips();
  useFollowedGuides();
  const today = window.todayISO();
  const followed = MCU_GUIDE.followed().map(MCU_GUIDE.get).filter(Boolean);
  const others = MCU_GUIDE.all().filter(g => followed.indexOf(g) === -1)
    .sort((a, b) => MCU_GUIDE.menuOrder(a) - MCU_GUIDE.menuOrder(b));
  const status = (g, isFollowed) => {
    const p = MCU_GUIDE.progress(g, statusOf);
    if (p.complete) return gtr('guide.card.allSeen', { n: p.ess.released });
    if (!isFollowed && !p.ess.seen) return MCU_GUIDE.size(g);
    const coming = isFollowed ? MCU_GUIDE.comingUp(today).find(x => x.guide.id === g.id) : null;
    return [gtr('guide.stepShort', { i: p.ess.seen, n: p.ess.released }), coming && `${coming.days} ${gtr('guide.promoDays', { n: coming.days })}`].filter(Boolean).join(' · ');
  };
  const item = (g, isFollowed) => {
    const on = g.id === currentId;
    return (
      <button key={g.id} type="button" aria-current={on ? 'true' : undefined} onClick={() => onPick(g.id)}
        className={cn('g-sw-item flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-body hover:bg-accent hover:text-accent-foreground', FOCUS, on && 'on bg-muted font-semibold')}>
        <span className="inline-flex w-4 flex-none justify-center [&_svg]:size-3.5" aria-hidden="true">{on && <window.CheckIcon/>}</span>
        <span className="min-w-0 flex-1 truncate" title={MCU_GUIDE.name(g)}>{MCU_GUIDE.short(g)}</span>
        <span className="flex-none text-label font-normal text-muted-foreground tabular-nums">{status(g, isFollowed)}</span>
      </button>
    );
  };
  const head = (label) => <h3 className="m-0 px-3 pt-3 pb-1.5 text-label font-semibold tracking-[.04em] text-muted-foreground uppercase">{label}</h3>;
  return (
    <div className="g-switch-list flex flex-col">
      {followed.length > 0 && <section aria-label={gtr('guide.following')}>{head(gtr('guide.following'))}{followed.map(g => item(g, true))}</section>}
      {others.length > 0 && <section aria-label={gtr('guide.shelf.more')} className={cn(followed.length > 0 && 'mt-1 border-t pt-1')}>{head(gtr('guide.shelf.more'))}{others.map(g => item(g, false))}</section>}
      <div className="mt-1 border-t pt-1">
        <button type="button" onClick={onAll} className={cn('g-sw-all flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-body hover:bg-accent hover:text-accent-foreground', FOCUS)}>
          <span className="w-4 flex-none" aria-hidden="true"/>{gtr('guide.shelf.all')}
        </button>
      </div>
    </div>
  );
}

// The open guide's title as the switcher: the name with a chevron.
function GuideSwitcher({ guide, phone, onPick, onAll }) {
  const [open, setOpen] = React.useState(false);
  const name = MCU_GUIDE.name(guide);
  const chevron = (
    <span className="g-sw-chev ml-2 inline-flex size-8 flex-none translate-y-[-2px] items-center justify-center rounded-md bg-muted align-middle text-foreground [&_svg]:size-4" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
    </span>
  );
  const title = 'g-sw-btn cursor-pointer rounded-md text-left';
  // The chevron stays with the title's last word when the title wraps.
  const words = name.split(' ');
  const label = <span className="g-name">{words.slice(0, -1).join(' ')}{words.length > 1 ? ' ' : ''}<span className="whitespace-nowrap">{words[words.length - 1]}{chevron}</span></span>;
  const pick = (id) => { setOpen(false); if (id !== guide.id) onPick(id); };
  const all = () => { setOpen(false); onAll(); };
  if (phone) {
    const Sheet = window.Sheet;
    return <>
      <button type="button" className={cn(title, FOCUS)} aria-haspopup="dialog" aria-expanded={open} aria-label={gtr('guide.switchAria', { name })} onClick={() => setOpen(true)}>
        {label}
      </button>
      {open && <Sheet onClose={() => setOpen(false)} label={gtr('guide.switchTitle')}>
        <div className="g-switch-sheet -mx-2"><GuideSwitchList currentId={guide.id} onPick={pick} onAll={all}/></div>
      </Sheet>}
    </>;
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={cn(title, FOCUS)} aria-label={gtr('guide.switchAria', { name })}>
        {label}
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={8} aria-label={gtr('guide.switchTitle')}
        className="g-pop g-switch-pop max-h-[min(560px,calc(100vh-160px))] w-[380px] gap-0 overflow-y-auto p-1.5">
        <GuideSwitchList currentId={guide.id} onPick={pick} onAll={all}/>
      </PopoverContent>
    </Popover>
  );
}

// The open guide's header (Notion "Guides 3/4"): "‹ Guides", the kicker, the
// title (the switcher), the blurb, progress, then Following / Stop
// following, Share and Include optional. "Mark N more seen" stays at the end
// of the progress row (the bulk action, with its Undo; Andre to confirm).
function GuideHeader({ guide, includeOptional, setIncludeOptional, phone, onBack, onPick, onConnections = null, onOpen = null }) {
  const sp = useSpoilers();
  const { statusOf } = window.useCollection();
  useGuideSkips();
  useFollowedGuides();
  const [said, setSaid] = React.useState('');
  const p = MCU_GUIDE.progress(guide, statusOf);
  const nOpt = MCU_GUIDE.stops(guide, true).filter(s => s.optional).length;
  const name = MCU_GUIDE.name(guide);
  const date = MCU_GUIDE.targetDate(guide);
  const followed = MCU_GUIDE.isFollowed(guide.id);
  // No "29 days to go" in the eyebrow: the countdown carries it (Andre,
  // 2026-11-19, Notion countdown ticket).
  const kicker = p.complete ? gtr('guide.complete') : [MCU_GUIDE.kind(guide), MCU_GUIDE.kickerDate(guide)].filter(Boolean).join(' · ');
  const upcoming = MCU_GUIDE.upcomingTitle(guide);
  // "Gets you ready for …" under the blurb (✅ 37); it names the release, so
  // the phone countdown drops its "Until …" label then.
  const ready = MCU_GUIDE.readyFor(guide);
  // Desktop: the countdown sits beside the buttons while the row fits it, and
  // goes under them (no divider) when it doesn't: language, Text size, an
  // Include optional switch (step 1).
  const actsRef = React.useRef(null);
  window.useFitSteps(actsRef, phone ? 0 : 1, [phone, GI18N.lang, followed, nOpt, includeOptional, p.complete, upcoming && upcoming.id]);
  const pct = p.ess.released ? Math.round(p.ess.seen / p.ess.released * 100) : 0;
  const ids = MCU_GUIDE.stops(guide, includeOptional).filter(s => !MCU_GUIDE.skippedNow(guide, s.id, statusOf)).map(s => s.id);
  const skipped = p.ess.skipped + (includeOptional ? p.opt.skipped : 0);
  const toggleFollow = () => {
    if (followed) { MCU_GUIDE.unfollow(guide.id); setSaid(gtr('guide.unfollowedSaid', { name })); }
    else { MCU_GUIDE.follow(guide.id); setSaid(gtr('guide.followedSaid', { name })); }
  };
  // The Spoilers card (Round 3): right of the title on desktop, its top on
  // the title's (Andre, 2026-12-17: "align the spoilers box with the top of
  // the headline"), and under everything when the row is too narrow (the
  // column keeps 44rem, so Portuguese at 1100 still fits the countdown beside
  // the buttons, test-countdown); phones
  // get one quiet row with a sheet (Option 1, Andre: "Approved").
  const spoils = MCU_GUIDE.spoils(guide, includeOptional);
  const colRef = React.useRef<HTMLDivElement>(null), titleRef = React.useRef<HTMLHeadingElement>(null), cardRef = React.useRef<HTMLDivElement>(null);
  const [cardTop, setCardTop] = React.useState(0);
  React.useLayoutEffect(() => {
    if (phone || !spoils.length) return;
    const measure = () => {
      const col = colRef.current, title = titleRef.current, card = cardRef.current;
      if (!col || !title || !card) return;
      setCardTop(card.offsetLeft > col.offsetLeft + 8 ? title.offsetTop : 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (colRef.current) ro.observe(colRef.current);
    return () => ro.disconnect();
  }, [phone, spoils.length]);
  const back = (
    <button type="button" onClick={onBack} aria-label={gtr('guide.backAria')}
      className={cn('g-back -ml-1 inline-flex h-9 cursor-pointer items-center gap-1 rounded-md px-1 text-body text-muted-foreground hover:text-foreground [&_svg]:size-4', FOCUS)}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>
      {gtr('guide.menuTitle')}
    </button>
  );
  return (
    <section className={cn('g-head relative flex min-w-0', phone ? 'flex-col items-start gap-3' : 'flex-wrap items-start gap-x-10 gap-y-4')} aria-label={name}>
      <div ref={colRef} className={cn('g-head-main flex min-w-0 flex-col items-start gap-3', phone ? 'w-full' : 'min-w-[min(100%,44rem)] flex-1')}>
      {phone ? <div className="flex w-full items-center justify-between">{back}<GuideShare guide={guide} className="g-share h-10 px-3.5"/></div> : back}
      <p className={cn('g-kind m-0 text-label font-semibold tracking-[.04em] uppercase', p.complete ? 'done text-(--seen-text)' : BRAND_TEXT)}>{kicker}</p>
      <h2 ref={titleRef} className="g-title-h m-0 text-display leading-[1.12] font-semibold tracking-tight text-foreground">
        <GuideSwitcher guide={guide} phone={phone} onPick={onPick} onAll={onBack}/>
      </h2>
      {p.complete
        ? <p className="g-ready m-0 max-w-[560px] text-body leading-[1.45] text-muted-foreground [&_b]:text-(--seen-text)">{gloc(guide.done) && <><b>{gloc(guide.done)}</b> </>}{gtr('guide.allEssentialSeen')}</p>
        : <p className="g-blurb m-0 max-w-[560px] text-body leading-[1.45] text-muted-foreground">{MCU_GUIDE.blurb(guide, sp)}</p>}
      {ready && <p className="g-ready-for m-0 max-w-[560px] text-body leading-[1.45] text-foreground">{ready}</p>}
      {/* Desktop: Mark all seen right beside the count (Findability 18,
          the library's Guide header without the spacer). */}
      <div className={cn('g-meter flex w-full flex-wrap items-center gap-x-3 gap-y-2 text-label font-semibold text-muted-foreground tabular-nums', phone && 'max-w-[560px]')}>
        <span className="h-1 w-[200px] overflow-hidden rounded-full bg-(--brand-tint-strong) in-[.app.touch]:min-w-0 in-[.app.touch]:flex-1" aria-hidden="true">
          <span className={cn('block h-full rounded-full', p.complete ? 'bg-(--seen)' : 'bg-(--brand)')} style={{ width: pct + '%' }}/>
        </span>
        <span className="pgh-count" aria-label={gtr('guide.progressAria', { seen: p.ess.seen, n: p.ess.released })}>
          {gtr('guide.hero.stopsOf', { seen: p.ess.seen, n: p.ess.released })}{nOpt ? ' · ' + gtr('guide.optN', { n: nOpt }) : ''}{skipped ? ' · ' + gtr('guide.skippedCount', { n: skipped }) : ''}{MCU_GUIDE.left(guide, statusOf) ? ' · ' + MCU_GUIDE.left(guide, statusOf) : ''}
        </span>
        {!phone && <window.BulkHeaderAction ids={ids} group={name} className="ml-0"/>}
      </div>
      {/* Phones: the countdown right after the progress, under "Until … ·
          Dec 18". */}
      {phone && <GuideTicker title={upcoming} now={MCU_GUIDE.phase(guide) === 'now'} complete={p.complete} label={!ready}/>}
      <div ref={actsRef} className={cn('g-actions group/acts flex w-full items-center gap-2.5', phone ? 'flex-wrap' : 'flex-nowrap data-[fit=1]:flex-wrap')}>
        <Button variant="outline" className={cn('g-following h-10 gap-1.5 px-3.5 text-body [&_svg]:size-3.5 in-[.g-desk]:h-(--step-control-h)', followed && 'on')} aria-pressed={followed}
          aria-label={followed ? gtr('guide.unfollowAria', { name }) : gtr('guide.followAria', { name })} onClick={toggleFollow}>
          {followed ? <window.CheckIcon/> : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>}
          {followed ? gtr('guide.following') : gtr('guide.follow')}
        </Button>
        {!phone && <GuideShare guide={guide} className="g-share h-10 px-3.5 in-[.g-desk]:h-(--step-control-h)"/>}
        {/* The guide on the canvas (Notion "Guides: a See connections button",
            2026-11-18): Connections with the guide open, landing as a shared
            guide link (/guides/<id>) does. */}
        {onConnections && (
          <Button variant="outline" className="g-connections h-10 gap-1.5 text-body [&_svg]:size-3.5 in-[.g-desk]:h-(--step-control-h)"
            onClick={onConnections}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="8" r="2.5"/><circle cx="10" cy="18" r="2.5"/><path d="M8.4 6.5 15.6 7.5M7 8.4 9.2 15.6M16.5 10.1 11.6 16.2"/></svg>
            {gtr('guide.seeConnections')}
          </Button>
        )}
        {nOpt > 0 && (
          <label className="g-optrow inline-flex cursor-pointer items-center gap-2.5 text-body text-muted-foreground">
            {/* shadcn's Switch look. */}
            <button type="button" role="switch" aria-checked={includeOptional} aria-label={gtr('guide.optionalAria')} onClick={() => setIncludeOptional(!includeOptional)}
              className={cn('g-switch relative h-[26px] w-11 flex-[0_0_44px] cursor-pointer rounded-full border border-transparent p-0 [&_i]:absolute [&_i]:top-[3px] [&_i]:left-[3px] [&_i]:size-[18px] [&_i]:rounded-full [&_i]:shadow-sm [&_i]:transition-transform [&_i]:duration-160 motion-reduce:[&_i]:transition-none', FOCUS,
                includeOptional ? 'on bg-primary [&_i]:translate-x-[18px] [&_i]:bg-background dark:[&_i]:bg-primary-foreground' : 'bg-input [&_i]:bg-background dark:[&_i]:bg-foreground')}><i/></button>
            <span aria-hidden="true">{gtr('guide.includeOptional', { n: nOpt })}{includeOptional && p.opt.released ? ' · ' + gtr('guide.optSeen', { seen: p.opt.seen, n: p.opt.released }) : ''}</span>
          </label>
        )}
        {/* Phones: "Mark N more seen" joins the actions, sized like them, so
            it no longer wraps under the progress on its own line (Andre,
            2026-11-19, Fix 1). Desktop keeps it in the meter row. */}
        {phone && <window.BulkHeaderAction ids={ids} group={name} className="ml-0 h-10 px-3.5 text-body"/>}
        {!phone && <GuideTicker title={upcoming} now={MCU_GUIDE.phase(guide) === 'now'} complete={p.complete} divider/>}
      </div>
      <span className="story-sr" aria-live="polite">{said}</span>
      {phone && <div className="w-full max-w-[560px]"><SpoilerRow spoils={spoils} onTitle={onOpen || undefined}/></div>}
      </div>
      {!phone && spoils.length > 0 && (
        <div ref={cardRef} className="g-spoilers w-[21rem] max-w-full shrink-0" style={{ marginTop: cardTop }}>
          <SpoilerCard kind="guide" spoils={spoils} onTitle={onOpen || undefined}/>
        </div>
      )}
    </section>
  );
}

// About this guide (Notion "Findability 18"; the library's Guide about): the
// guide's own words, who it's for and how long it takes, and on desktop the
// facts in a column beside it. The same words are the page text crawlers read
// (src/share-card/page-text.ts), so they are text people can see. Phones fold
// it to three lines with Read more. Nothing when the guide has no About yet.
/** A guide's About as paragraphs: they are split by a blank line. */
function aboutParas(text: string): string[] {
  return text.split(/\n\s*\n/).map(t => t.trim()).filter(Boolean);
}

function GuideAbout({ guide, phone }) {
  window.useI18n();
  const [open, setOpen] = React.useState(false);
  const text = gloc(guide.about);
  const id = 'g-about-' + guide.id;
  if (!text) return null;
  // Paragraphs are split by a blank line; folded, a phone shows the first.
  const paras = aboutParas(text);
  const shown = phone && !open ? paras.slice(0, 1) : paras;
  const facts = MCU_GUIDE.facts(guide);
  const head = <h3 id={id + '-h'} className="m-0 text-body font-semibold text-foreground">{gtr('guide.about')}</h3>;
  const body = (
    <div id={id} className="g-about-text flex flex-col gap-3">
      {shown.map((t, i) => <p key={i} className={cn('m-0 text-body leading-[1.5] text-foreground', phone && !open && 'line-clamp-3')}>{t}</p>)}
    </div>
  );
  if (phone) {
    // Phones keep About folded and leave the facts to the drawer and the
    // stops below (Findability 18, Guide B v3 phone).
    return (
      <section className="g-about flex min-w-0 flex-col gap-2" aria-labelledby={id + '-h'}>
        {head}
        {body}
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}
          className={cn('g-about-more -ml-1 self-start rounded-md px-1 text-body font-semibold text-foreground underline-offset-2 hover:underline', FOCUS)}>
          {gtr(open ? 'guide.readLess' : 'guide.readMore')}
        </button>
      </section>
    );
  }
  // Desktop (Explorations 18, A v1; Andre, December 6, 2026): the facts sit
  // in a column on the right of About this guide, one per line, so they no
  // longer wrap into a second row under the text. The text keeps at least
  // 440px; the column takes what it needs up to 440px and gives way first
  // on a narrow window, where a long value wraps inside its own line.
  return (
    <section className="g-about flex min-w-0 flex-col gap-2" aria-labelledby={id + '-h'}>
      {head}
      <div className="g-about-row flex min-w-0 items-start justify-between gap-16">
        <div className="min-w-0 max-w-[680px] flex-[1_0_440px]">{body}</div>
        <dl className="g-facts m-0 grid w-fit max-w-[440px] min-w-[240px] shrink grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-6 gap-y-1.5 pt-0.5">
          {facts.map(f => (
            <React.Fragment key={f.key}>
              <dt className="text-caption text-muted-foreground">{f.label}</dt>
              <dd className="m-0 text-label text-foreground">{f.value}</dd>
            </React.Fragment>
          ))}
        </dl>
      </div>
    </section>
  );
}

// "Where it leads", set apart (Notion "Findability 18"; the library's Guide
// destination, Placement = Set apart): on the desktop Guide page the
// destination comes 32 px under the last stop, as a tinted card with the
// poster, the label, title and release, and Watchlist. Its poster sits in
// the stops' poster column, and the last stop draws the dashed thread from
// its poster down to this one (Notion "Where it leads: join the destination
// to the last stop", Guide page A · v1, Andre 2026-12-03; the → route mark
// left the card). It keeps the destination row's hooks (`g-stop dest`,
// data-row-id).
function GuideDestApart({ guide, current, onOpen }) {
  const target = guide.target && MCU_GUIDE.title(guide.target);
  if (!target) return null;
  return (
    <div className="g-dest-apart mt-8 flex flex-col">
      {/* The poster's left edge: the stops' poster center (row padding,
          number column and gap: 3rem, then half the step poster), less half
          this poster (2rem) and the card's border. */}
      <section className={cn('g-stop dest g-dest relative flex items-center gap-4 rounded-xl border border-(--brand-border) bg-(--brand-tint) py-4 pr-5 pl-[calc(var(--spacing)*4+var(--step-poster-w)/2-1px)] text-card-foreground', current && 'current shadow-[0_0_0_2px_var(--ring)]')}
        data-row-id={target.id} aria-label={gtr('guide.destLabel', { title: GI18N.titleName(target) })}>
        <button type="button" className={cn('g-open flex min-w-0 flex-1 cursor-pointer items-center gap-4 rounded-md text-left', FOCUS)} onClick={() => onOpen(target.id)}>
          <span className={cn(POSTER, 'h-24 w-16 flex-none rounded-md border border-dashed border-muted-foreground/60')}><window.PosterArt title={target}/></span>
          <span className="flex min-w-0 flex-col gap-1">
            <span className="g-dest-label text-caption font-semibold tracking-[.04em] text-muted-foreground uppercase">{gtr('guide.destPos')}</span>
            <span className="g-title text-(length:--step-title) leading-[1.3] font-semibold text-foreground">{GI18N.titleName(target)}</span>
            <window.ReleaseLine title={target} now={MCU_GUIDE.phase(guide) === 'now'} className="g-release text-label"/>
          </span>
        </button>
        <window.TitleStatusActions title={target} variant="inline" className="g-dest-tsa mt-0 flex-none"/>
      </section>
    </div>
  );
}

// "Where it leads" on phones (Notion "Guides on phones: Where it leads
// matches the desktop's look", ✅ 40 · Where it leads on phones, A · v2,
// Andre 2026-12-20): the desktop card's look at phone size. A tinted card with
// the brand border, the WHERE IT LEADS label, the title and its release, then
// Mark seen and Watchlist full width below (Seen too from a week before
// release). It sits 32 px under the last stop (the stops' 9 px gap plus
// 23 px), and the dashed thread runs only in that gap, from the last stop's
// bottom edge to this card's top, on this poster's center: the card's
// padding (1rem) plus half the 46 px poster, less half the 2 px line. Same
// thread as the desktop's (GuideView's g-thread). The "Then:" title is gone:
// the label says where it leads. It keeps the destination row's hooks
// (`g-stop dest`, data-row-id).
function GuideDest({ guide, current, onOpen }) {
  const { statusOf } = window.useCollection();
  const target = guide.target && MCU_GUIDE.title(guide.target);
  if (!target) return null;
  return (
    <section className={cn('g-stop dest g-dest relative mt-[23px] flex flex-col gap-3 rounded-xl border border-(--brand-border) bg-(--brand-tint) p-4 text-card-foreground', current && 'current shadow-[0_0_0_2px_var(--ring)]')}
      data-row-id={target.id} aria-label={gtr('guide.destLabel', { title: GI18N.titleName(target) })}>
      <span className="g-thread pointer-events-none absolute bottom-[calc(100%+1px)] left-[calc(var(--spacing)*4+22px)] h-[32px] w-0 border-l-2 border-dashed border-(--brand-border)" aria-hidden="true"/>
      <button type="button" className={cn('g-open flex min-w-0 cursor-pointer items-center gap-3 rounded-md text-left', FOCUS)} onClick={() => onOpen(target.id)}>
        <span className={cn(POSTER, 'h-[69px] w-[46px] flex-none rounded-md border border-dashed border-muted-foreground/60')}>
          <window.PosterArt title={target}/>
          {statusOf(target.id) === 'seen' && <PosterSeen className="top-[3px] right-[3px] bottom-auto"/>}
        </span>
        <span className="flex min-w-0 flex-col gap-1">
          <span className="g-dest-label text-caption font-semibold tracking-[.04em] text-muted-foreground uppercase">{gtr('guide.destPos')}</span>
          <span className="g-title text-body leading-[1.3] font-semibold text-foreground">{GI18N.titleName(target)}</span>
          <window.ReleaseLine title={target} now={MCU_GUIDE.phase(guide) === 'now'} className="g-release text-label"/>
        </span>
      </button>
      <window.TitleStatusActions title={target} variant="inline" className="g-dest-tsa mt-0 w-full [&_.tsa-btn]:flex-1 [&_.tsa-btn]:justify-center"/>
    </section>
  );
}

// Also worth watching · outside the MCU (Notion "Guides: 'Outside the MCU'
// picks", ✅ 38 · Outside the MCU in guides, A · v2, Andre 2026-12-20): a
// guide's optional works made outside the MCU (`outside` in guides.ts), after
// Where it leads, or after the last stop when the guide has none. The rows
// look like stops but aren't: no number, no Seen, nothing counted in the
// guide's stops, time or progress. A row opens the work's Details panel
// (window.MCU_openOutside). In First watch a pick whose `spoils` aren't all
// Seen is held in one gray row, as the outside panel holds what it would
// give away (🚧 36's held row).
const OUTSIDE_BY_ID = new Map(OUTSIDE_WORKS.map((w) => [w.id, w]));
type OutsidePick = { id: string; why: { en: string; 'pt-BR'?: string }; spoils?: string[] };
function outsidePicks(g): { pick: OutsidePick; work: (typeof OUTSIDE_WORKS)[number] }[] {
  return ((g && g.outside) || []).map((pick: OutsidePick) => ({ pick, work: OUTSIDE_BY_ID.get(pick.id) })).filter((x) => x.work);
}
/** "2000 · Film · 20th Century Fox · 1 h 44 min", "2015–2018 · Series · Netflix · 3 seasons, 39 episodes". */
function outsideMeta(w, phone: boolean): string {
  const last = w.lastAired ? +w.lastAired.slice(0, 4) : null;
  const years = last && last !== w.year ? w.year + '–' + last : String(w.year);
  const size = w.kind === 'series'
    ? [w.seasons && gtr('outside.seasons', { n: w.seasons }), w.episodes && gtr('runtime.episodes', { n: w.episodes })].filter(Boolean).join(', ')
    : MCU_GUIDE.duration(w.runtime || 0, false);
  return [years, gtr('type.' + w.kind + '.one'), w.studio, phone ? '' : size].filter(Boolean).join(' · ');
}
function GuideOutside({ guide, phone }) {
  const sp = useSpoilers();
  const picks = outsidePicks(guide);
  if (!picks.length) return null;
  const shown = picks.filter(({ pick }) => !(pick.spoils || []).length || sp.open(pick.spoils));
  const held = picks.filter((x) => shown.indexOf(x) === -1);
  const gives = [...new Set(held.flatMap(({ pick }) => pick.spoils || []))].map((id) => MCU_GUIDE.title(id)).filter(Boolean);
  const nStops = MCU_GUIDE.stops(guide, false).length;
  const hours = Math.round(MCU_GUIDE.minutes(guide, null).total / 60);
  const note = [gloc(guide.outsideNote), hours ? gtr('guide.outside.optionalTime', { n: nStops, h: hours }) : gtr('guide.outside.optional', { n: nStops })].filter(Boolean).join(' ');
  const open = (id) => { if (window.MCU_openOutside) window.MCU_openOutside('work', id); };
  const base = window.MEDIA ? window.MEDIA.poster_base : '';
  const allFilms = held.every(({ work }) => work.kind === 'film');
  return (
    <section className={cn('g-outside flex flex-col', phone ? 'mt-6' : 'mt-12')} aria-labelledby={'g-outside-' + guide.id}>
      <div className={cn('flex flex-col gap-1', phone ? 'pb-1' : 'px-3 pb-3')}>
        <h3 id={'g-outside-' + guide.id} className={cn('m-0 leading-[1.4] font-semibold text-foreground', phone ? 'text-heading' : 'text-(length:--step-title)')}>{gtr('guide.outside.title')}</h3>
        <p className="g-outside-note m-0 text-body leading-[1.45] text-muted-foreground">{note}</p>
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {shown.map(({ pick, work }) => (
          <li key={work.id} className="g-pick border-b border-border/70" data-outside-id={work.id}>
            <button type="button" className={cn('g-pick-open flex w-full cursor-pointer items-center gap-3 rounded-md text-left hover:bg-accent/50', FOCUS, phone ? 'min-h-[78px] py-2.5' : 'min-h-(--step-row-h) px-3 py-2')}
              onClick={() => open(work.id)} aria-label={gtr('guide.outside.openAria', { title: gloc(work.name) })}>
              {!phone && <span className="w-6 flex-none" aria-hidden="true"/>}
              <span className={cn(POSTER, 'rounded-xs', phone ? 'h-[66px] w-11 flex-[0_0_44px]' : 'h-(--step-poster-h) w-(--step-poster-w) flex-[0_0_var(--step-poster-w)]')} aria-hidden="true">
                {work.poster ? <img src={base + work.poster} alt="" loading="lazy"/> : <span className="block size-full bg-muted"/>}
              </span>
              <span className="flex min-w-0 flex-1 flex-col items-start">
                <span className={cn('g-title leading-[1.3] font-semibold text-foreground', phone ? 'text-body' : 'text-(length:--step-title)')}>{gloc(work.name)}</span>
                <span className={cn('g-meta mt-0.5 text-muted-foreground tabular-nums', phone ? 'text-label' : 'text-(length:--step-meta)')}>{outsideMeta(work, phone)}</span>
                <span className={cn('g-why mt-0.5 leading-[1.4]', DIM, phone ? 'text-label' : 'text-(length:--step-meta)')}>{gloc(pick.why)}</span>
              </span>
              <span className="flex flex-none items-center gap-1 text-label text-muted-foreground [&_svg]:size-4" aria-hidden="true">
                {!phone && gtr('guide.outside.details')}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
              </span>
            </button>
          </li>
        ))}
        {held.length > 0 && (
          <li className={cn('g-pick-held flex items-start gap-3 py-3', !phone && 'pl-12')} data-held="first-watch">
            <span className="flex h-12 w-8 flex-[0_0_32px] items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-4" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-body leading-[1.3] font-medium text-foreground">{gtr(allFilms ? 'guide.outside.heldFilms' : 'guide.outside.held', { n: held.length })}</span>
              <span className="text-label leading-[1.45] text-muted-foreground">{gtr('outside.held.note', { titles: gives.map((t) => GI18N.titleName(t)).join(', '), n: held.length })}</span>
            </span>
          </li>
        )}
      </ul>
    </section>
  );
}

// The open guide (Notion "Guides 3/4"): the header, then its stops as the
// Titles list in the guide's order (Titles 1/5 and 4/5: the poster with the
// seen mark, the title, one meta line, Seen and Watchlist; the next stop with
// the red edge, the "Up next" pill and the filled check; no dimming), each
// with its number and its reason. Skip and Unskip as before. The phone List
// (`surface` phone) and the desktop list.
function GuideView({ guide, includeOptional, setIncludeOptional, surface, currentId, openId, onOpen, onFollow, onBack, onPick, onConnections = null }) {
  const sp = useSpoilers();
  const { statusOf } = window.useCollection();
  window.useI18n();
  // Desktop: ↑ ↓ / Home / End between stops, as in the List.
  const rowKeys = window.useRowKeys('.g-stop[data-row-id]:not(.dest)', surface === 'desktop' ? openId : null, onFollow);
  useGuideSkips();
  // After Skip or Unskip: say so, and put focus on the button that replaced
  // the one pressed (only if focus was on it, so a mouse user sees nothing).
  const [said, setSaid] = React.useState('');
  const afterSkip = (stop, on) => {
    const name = GI18N.titleName(stop.title);
    setSaid(gtr(on ? 'guide.skippedSaid' : 'guide.unskippedSaid', { title: name }));
    const hadFocus = document.activeElement && document.activeElement.closest && document.activeElement.closest('.g-skip, .g-unskip');
    if (hadFocus) requestAnimationFrame(() => {
      const el = document.querySelector(`[data-row-id="${stop.id}"] ${on ? '.g-unskip' : '.g-skip'}`);
      if (el) el.focus();
    });
  };
  const isSkipped = (s) => MCU_GUIDE.skippedNow(guide, s.id, statusOf);
  // Skip is offered on released stops not yet seen.
  const canSkip = (s) => window.MCU_isReleased(s.title) && statusOf(s.id) !== 'seen' && !isSkipped(s);
  const PosterArt = window.PosterArt;
  const stops = MCU_GUIDE.stops(guide, includeOptional);
  const next = MCU_GUIDE.next(guide, includeOptional, statusOf);
  const phone = surface === 'phone', desk = !phone;
  const name = MCU_GUIDE.name(guide);
  const tsa = phone
    // Phones: Seen as the one button, as in Titles (direction B, Andre
    // 2026-11-16); Watchlist is a swipe to the left or in the details.
    ? 'g-tsa static z-auto flex-none flex-row gap-1.5 [transform:none] [&_.tsa-btn]:size-[max(40px,2.5rem)] [&_.tsa-btn_svg]:size-4 [&_.tsa-next]:px-0 [&_.tsa-lab]:hidden [&_.tsa-gap]:hidden [&:has(.tsa-btn.seen:not(.tsa-gap))_.tsa-btn.watch]:hidden'
    // Desktop: the size steps, as the Titles list (Notion "Size steps 2/3").
    : 'g-tsa static z-auto flex-row gap-1.5 [transform:none] [&_.tsa-btn:not(.tsa-next)]:size-(--step-button) [&_.tsa-btn:not(.tsa-next)_svg]:size-(--step-icon) [&_.tsa-next]:h-(--step-button) @min-[84rem]:[&_.tsa-next]:text-body [&_.tsa-gap]:order-0';
  const otag = cn('g-otag ml-1.5 rounded-full border border-input px-[5px] py-px align-[1px] text-label font-medium', DIM);
  // Desktop: the last stop joins Where it leads (no divider; the dashed
  // thread from its poster to the destination's, GuideDestApart).
  const joinsDest = desk && !!(guide.target && MCU_GUIDE.title(guide.target));
  const rows = stops.map((s, i) => {
    const seen = statusOf(s.id) === 'seen';
    const skipped = isSkipped(s);
    const isNext = !!next && next.id === s.id;
    const t = s.title;
    const why = MCU_GUIDE.why(s, sp);
    const joins = joinsDest && i === stops.length - 1;
    const numLabel = s.optional
      ? gtr(seen ? 'guide.optSeenAria' : skipped ? 'guide.optSkippedAria' : 'guide.optAria')
      : gtr(seen ? 'guide.stopSeenAria' : skipped ? 'guide.stopSkippedAria' : 'guide.stopAria', { i: s.n });
    const row = (
      <div key={s.id} data-row-id={s.id} role={desk ? 'row' : undefined}
        className={cn('g-stop relative flex items-center gap-3', seen && 'seen', s.optional && 'optional', skipped && 'skipped',
          desk ? cn('min-h-(--step-row-h) px-3 py-2', !joins && 'border-b border-border/70') : 'min-h-[78px] rounded-xl border bg-card py-2 pr-2.5 pl-2 text-card-foreground shadow-sm',
          s.optional && !desk && 'border-dashed', skipped && (desk ? 'min-h-[56px] border-dashed' : 'min-h-0 border-dashed py-1.5'),
          isNext && cn('next up-next', desk ? 'bg-(--brand-tint)' : 'border-(--brand-border) bg-(--brand-tint)'),
          currentId === s.id && cn('current', desk ? 'shadow-[inset_3px_0_0_var(--ring)]' : 'shadow-[0_0_0_2px_var(--ring)]'))}>
        {isNext && <span className="g-next-bar absolute top-2.5 bottom-2.5 left-[-1px] w-[3px] rounded-full bg-(--brand)" aria-hidden="true"/>}
        {/* The thread to Where it leads: from this poster's bottom (it is
            centered in the row) down 32 px and through the card's border and
            padding to the destination's poster, in the posters' column. */}
        {joins && <span className="g-thread pointer-events-none absolute top-[calc(50%+var(--step-poster-h)/2)] bottom-[calc(var(--spacing)*-12-1px)] left-[calc(var(--spacing)*12+var(--step-poster-w)/2-1px)] z-1 w-0 border-l-2 border-dashed border-(--brand-border)" aria-hidden="true"/>}
        <span role={desk ? 'cell' : undefined} className="g-numcell inline-flex w-6 flex-none flex-col items-center gap-1.5">
          <span role="img" aria-label={numLabel} className={cn('g-num font-semibold tabular-nums', desk ? 'text-(length:--step-figure)' : 'text-body', isNext ? 'text-foreground' : 'text-muted-foreground')}>{s.optional ? '+' : s.n}</span>
          {phone && canSkip(s) && <SkipButton guide={guide} stop={s} className="size-[max(32px,2rem)] basis-8" onDone={afterSkip}/>}
        </span>
        {/* The cell is a span around the button: a button can't carry role
            cell (axe aria-allowed-role), as with g-numcell and g-acts. */}
        <span role={desk ? 'cell' : undefined} className="g-opencell flex min-w-0 flex-1">
        <button type="button" className={cn('g-open flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-md text-left', FOCUS, skipped && 'opacity-55')} onClick={() => onOpen(s.id)}>
          <span className={cn(POSTER, 'g-thumb rounded-xs', skipped ? 'h-[42px] w-7 flex-[0_0_28px]' : desk ? 'h-(--step-poster-h) w-(--step-poster-w) flex-[0_0_var(--step-poster-w)]' : 'h-[60px] w-10 flex-[0_0_40px]')}>
            <PosterArt title={t}/>
            {seen && <PosterSeen className="top-[3px] right-[3px] bottom-auto"/>}
            {!skipped && <PosterSeal id={t.id}/>}
          </span>
          <span className="g-text flex min-w-0 flex-col items-start">
            <span className="flex max-w-full min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <span className={cn('g-title leading-[1.3] font-semibold text-foreground', desk ? 'text-(length:--step-title)' : 'text-body')}>{GI18N.titleName(t)}</span>
              {s.optional && <span className={otag}>{gtr('guide.optionalTag')}</span>}
              {skipped && <span className={cn(otag, 'g-skiptag-inline border-dashed')}>{gtr('guide.skippedTag')}</span>}
              {isNext && desk && <span className="g-next-pill rounded-full border border-(--brand-border) bg-(--brand-tint) px-2 py-px text-label font-semibold whitespace-nowrap text-(--brand-text)">{gtr('upnext.label')}</span>}
            </span>
            {/* The Titles list's meta line, with the reality outside the Sacred
                Timeline, so the route reads its realities stop by stop; the
                stop's reason on a line of its own (Notion "Reality marks
                across the app", Realities Round 6 P4). */}
            {!skipped && <span className={cn('g-meta mt-0.5 flex max-w-full min-w-0 items-center gap-1.5 text-muted-foreground tabular-nums', desk ? 'text-(length:--step-meta)' : 'text-label')}>
              {isNext && phone && <><span className="g-next-pill flex-none font-semibold text-(--brand-text)">{gtr('upnext.label')}</span><span aria-hidden="true">·</span></>}
              <window.TitleMetaLine title={t}/>
            </span>}
            {/* The stop's reason: two lines at most on a phone. */}
            {!skipped && why && <span className={cn('g-why mt-0.5 text-label leading-[1.4]', phone && 'line-clamp-2', desk && 'mt-1 text-(length:--step-meta)', DIM)}>{why}</span>}
            {/* A quiet extra once the stop is seen (Endgame: "Seen the
                original? The Encore adds…"); it changes no progress. */}
            {!skipped && seen && s.seenNote && <span className={cn('g-seen-note mt-0.5 text-label leading-[1.4]', DIM)}>{gloc(s.seenNote)}</span>}
            <window.ReleaseBadge title={t} className="g-release mt-1"/>
          </span>
        </button>
        </span>
        <span role={desk ? 'cell' : undefined} className="g-acts inline-flex flex-none items-center justify-end gap-1.5">
          {skipped ? <UnskipButton guide={guide} stop={s} className={phone ? 'min-h-[max(36px,2.25rem)]' : ''} onDone={afterSkip}/> : <>
            {desk && canSkip(s) && <SkipButton guide={guide} stop={s} className="size-[max(30px,1.875rem)] basis-[30px]" onDone={afterSkip}/>}
            <window.TitleStatusActions title={t} upNext={isNext} className={tsa}/>
          </>}
        </span>
      </div>
    );
    // Phones: swipe right for Seen, left for Watchlist (not on a skipped stop).
    return phone && !skipped ? <window.SwipeRow key={s.id} title={t}>{row}</window.SwipeRow> : row;
  });
  // Stepping (↑ ↓ ← →, or a stop opened) says where you are, as the old
  // module's stepper did: "Stop 3 of 5".
  const [stepSaid, setStepSaid] = React.useState('');
  React.useEffect(() => {
    const st = currentId ? stops.find(x => x.id === currentId) : null;
    if (!st || phone) return;
    setStepSaid(st.optional ? gtr('guide.optAria') : gtr('guide.stepOf', { i: st.n, n: MCU_GUIDE.stops(guide, false).length }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId, guide.id]);
  const announcer = <><span className="story-sr" aria-live="polite">{said}</span><span className="story-sr" aria-live="polite">{stepSaid}</span></>;
  const header = <GuideHeader guide={guide} includeOptional={includeOptional} setIncludeOptional={setIncludeOptional} phone={phone} onBack={onBack} onPick={onPick} onConnections={onConnections} onOpen={onOpen}/>;
  const dest = <GuideDest guide={guide} current={!!guide.target && currentId === guide.target} onOpen={onOpen}/>;

  if (phone) {
    return (
      <div className={cn(S.SCROLL, 'g-scroll')}>
        <div className="mb-4">{header}</div>
        {guide.about && <div className="mb-5"><GuideAbout guide={guide} phone/></div>}
        <div className="g-stops flex flex-col gap-[9px]">{rows}{dest}</div>
        <GuideOutside guide={guide} phone/>
        {announcer}
      </div>
    );
  }
  // Desktop (Findability 18, Guide B v3): the header across the page, About,
  // the stops, then Where it leads set apart after the last stop.
  return (
    <div className="dlist g-desk relative @container min-h-0 flex-1 overflow-y-auto px-(--grid-margin) pt-6 pb-12 wide:in-[.app.drawer-open]:pr-[calc(var(--drawer-w)+var(--grid-margin))]" role="main" aria-label={name}>
      {/* The size steps (Notion "Size steps 2/3"), by this page's width. */}
      <div className="step-sizes mx-auto w-full max-w-(--content-max)">
        {header}
        {guide.about && <div className="mt-8"><GuideAbout guide={guide} phone={false}/></div>}
        <div className="g-table mt-8 flex flex-col text-body" role="table" aria-label={name} ref={rowKeys.tableRef} onKeyDown={rowKeys.onKeyDown}>
          {rows}
        </div>
        <GuideDestApart guide={guide} current={!!guide.target && currentId === guide.target} onOpen={onOpen}/>
        <GuideOutside guide={guide} phone={false}/>
      </div>
      {announcer}
    </div>
  );
}

// The guide in the desktop drawer on Connections (Notion "Findability 18",
// Guide A v2; the library's Guide panel): opening a guide there opens the
// drawer on the guide itself, not on stop 1. Its kind and date, the facts,
// Start with the next stop and Follow, About this guide, then every stop with
// its sentence. A stop opens that title in the drawer.
function GuidePanel({ guide, includeOptional = false, headingRef = null, headingId = 'drawer-title', onOpen, phone = false }) {
  const sp = useSpoilers();
  const { statusOf } = window.useCollection();
  window.useI18n();
  useGuideSkips();
  useFollowedGuides();
  const [said, setSaid] = React.useState('');
  const PosterArt = window.PosterArt;
  const p = MCU_GUIDE.progress(guide, statusOf);
  const name = MCU_GUIDE.name(guide);
  const date = MCU_GUIDE.targetDate(guide);
  const kicker = p.complete ? gtr('guide.complete') : [MCU_GUIDE.kind(guide), MCU_GUIDE.kickerDate(guide)].filter(Boolean).join(' · ');
  const stops = MCU_GUIDE.stops(guide, includeOptional);
  const next = p.complete ? null : MCU_GUIDE.next(guide, includeOptional, statusOf);
  // The number column is as wide as the list's longest number (1ch a
  // digit), then 8 px to the poster (Notion "Guide panel and sheet: bring the
  // poster closer to the stop number", A · v1, Andre 2026-12-03; library:
  // Panel row). An optional stop's + takes one.
  const numCol = ['w-[1ch]', 'w-[2ch]', 'w-[3ch]'][Math.min(3, String(Math.max(1, ...stops.map(st => st.n || 0))).length) - 1];
  const followed = MCU_GUIDE.isFollowed(guide.id);
  const facts = MCU_GUIDE.facts(guide);
  const fact = (key) => (facts.find(x => x.key === key) || { value: '' }).value;
  const time = MCU_GUIDE.duration(MCU_GUIDE.minutes(guide).total, true);
  const line = [gtr('guide.stops', { n: MCU_GUIDE.stops(guide, false).length }), time,
    fact('updated') && gtr('guide.panel.updated', { date: fact('updated') })].filter(Boolean).join(' · ');
  const toggleFollow = () => {
    if (followed) { MCU_GUIDE.unfollow(guide.id); setSaid(gtr('guide.unfollowedSaid', { name })); }
    else { MCU_GUIDE.follow(guide.id); setSaid(gtr('guide.followedSaid', { name })); }
  };
  const h3 = 'm-0 text-body font-semibold text-foreground';
  const followBtn = (size: string) => (
    <Button variant="outline" className={cn('g-following gap-1.5 text-body [&_svg]:size-3.5', size, followed && 'on')} aria-pressed={followed}
      aria-label={followed ? gtr('guide.unfollowAria', { name }) : gtr('guide.followAria', { name })} onClick={toggleFollow}>
      {followed && <window.CheckIcon/>}
      {followed ? gtr('guide.following') : gtr('guide.follow')}
    </Button>
  );
  return (
    <div className="g-panel flex flex-col gap-6 px-6 pt-6 pb-8 min-[1600px]:px-7">
      <header className="flex flex-col gap-2 pr-10">
        <p className={cn('g-kind m-0 text-label font-semibold tracking-[.04em] uppercase', p.complete ? 'text-(--seen-text)' : BRAND_TEXT)}>{kicker}</p>
        <h2 id={headingId} ref={headingRef} tabIndex={-1} className="m-0 text-title leading-[1.25] font-semibold tracking-tight text-foreground outline-none">{name}</h2>
        <p className="m-0 text-label text-muted-foreground tabular-nums">{line}</p>
        {!phone && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {next && (
              <Button className="g-panel-start h-10 text-body" onClick={() => onOpen(next.id)}>
                {gtr(p.ess.seen ? 'guide.continueWith' : 'guide.startWith', { i: next.n })}
              </Button>
            )}
            {followBtn('h-10 px-3.5')}
          </div>
        )}
      </header>
      {guide.about && (
        <section className="flex flex-col gap-3" aria-labelledby="g-panel-about">
          <h3 id="g-panel-about" className={h3}>{gtr('guide.about')}</h3>
          {aboutParas(gloc(guide.about)).map((t, i) => <p key={i} className="m-0 text-body leading-[1.5] text-foreground">{t}</p>)}
        </section>
      )}
      {/* The phone sheet (Multiverse (Mobile), approved 2026-12-06; library:
          Guide panel, Platform = Phone): the actions under About, 45 tall.
          Start guide fills the row; Follow and Share hug their words. When
          the three don't fit (Portuguese), Start takes its own row and the
          other two follow on the next. The dock has no ⋯ menu, so Share is
          here. */}
      {phone && (
        <div className="g-panel-actions flex flex-wrap items-center gap-2">
          {next && (
            <Button className="g-panel-start h-10 flex-[1_0_auto] text-body" onClick={() => onOpen(next.id)}>
              {p.ess.seen ? gtr('guide.continueWith', { i: next.n }) : gtr('guide.start')}
            </Button>
          )}
          {/* Follow and Share wrap as one, so Start keeps a row to itself. */}
          <div className="flex flex-none gap-2">
            {followBtn('h-10 flex-none px-[1.125rem]')}
            <GuideShare guide={guide} className="g-panel-share h-10 flex-none px-[1.125rem]"/>
          </div>
        </div>
      )}
      <section className="flex flex-col gap-1" aria-labelledby="g-panel-stops">
        <h3 id="g-panel-stops" className={cn(h3, 'mb-2')}>{gtr('guide.theStops')}</h3>
        <ol className="-mx-2 my-0 flex list-none flex-col gap-1 p-0">
          {stops.map(st => {
            const seen = statusOf(st.id) === 'seen';
            const why = MCU_GUIDE.why(st, sp);
            return (
              <li key={st.id}>
                <button type="button" onClick={() => onOpen(st.id)} data-title={st.id}
                  className={cn('g-panel-stop flex w-full cursor-pointer items-start gap-2 rounded-lg px-2 py-2.5 text-left hover:bg-accent', FOCUS, next && next.id === st.id && 'bg-(--brand-tint)')}>
                  <span className={cn('g-panel-num flex-none pt-0.5 text-left text-label font-semibold text-muted-foreground tabular-nums', numCol)}>{st.optional ? '+' : st.n}</span>
                  <span className={cn(POSTER, 'h-12 w-8 flex-[0_0_32px] rounded-xs')}>
                    <PosterArt title={st.title}/>
                    {seen && <PosterSeen className="top-[2px] right-[2px] bottom-auto"/>}
                    <PosterSeal id={st.id} className="right-[2px] bottom-[2px]"/>
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-body leading-[1.3] font-semibold text-foreground">{GI18N.titleName(st.title)}</span>
                    <span className="flex min-w-0 items-center gap-1.5 text-label text-muted-foreground tabular-nums"><window.TitleMetaLine title={st.title}/></span>
                    {why && <span className="mt-0.5 text-label leading-[1.4] text-foreground">{why}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
      <span className="story-sr" aria-live="polite">{said}</span>
    </div>
  );
}

// "Part of" in a title's details (the shared details body's "guides" slot):
// each guide the title is a stop in, with its place and progress. Opening one
// opens the guide.
// "Part of": the guides a title belongs to, as a collapsible details section
// like Where to watch. It starts closed while a guide is open (the banner
// already shows the stop) and open otherwise; each context remembers its own
// open/closed state for the visit.
function GuidePartOf({ title }) {
  const { statusOf } = window.useCollection();
  useGuideSkips();
  window.useI18n();
  const list = MCU_GUIDE.forTitle(title.id);
  if (!list.length || !window.MCU_openGuide) return null;
  return (
    <window.DetailSection id="guides" stateKey={window.MCU_activeGuideId ? 'guidesInGuide' : 'guides'}
      className="g-partof border-t pt-3" labelClass="g-partof-title p-0 text-label font-medium text-muted-foreground" bodyClass="g-partof-body pt-1.5"
      label={gtr('guide.partOfCount', { n: list.length })}>
      {list.map(g => {
        const stop = MCU_GUIDE.stops(g, true).find(s => s.id === title.id);
        const p = MCU_GUIDE.progress(g, statusOf);
        const place = stop.optional ? gtr('guide.partOptional') : gtr('guide.stepOf', { i: stop.n, n: p.ess.total });
        const state = p.complete ? gtr('guide.partComplete') : gtr('guide.partSeen', { seen: p.ess.seen, n: p.ess.released });
        return (
          <button key={g.id} type="button" onClick={() => window.MCU_openGuide(g.id, title.id)}
            className={cn('g-partof-row flex min-h-[max(48px,3rem)] w-full cursor-pointer items-center gap-3 px-2.5 py-[7px] text-left hover:bg-accent hover:text-accent-foreground [&+&]:mt-[7px]', CARD, FOCUS)}>
            <GuideArt guide={g} size={30}/>
            <span className={ROW_TEXT}>
              <span className={ROW_NAME}>{MCU_GUIDE.name(g)}</span>
              <span className={ROW_SUB}>{place} · {state}</span>
            </span>
            <span className="g-chev ml-auto text-title text-muted-foreground" aria-hidden="true">›</span>
          </button>
        );
      })}
    </window.DetailSection>
  );
}
GuidePartOf.has = (title) => !!window.MCU_openGuide && MCU_GUIDE.forTitle(title.id).length > 0;
window.MCU_detailSlots = Object.assign(window.MCU_detailSlots || {}, { guides: GuidePartOf });

// The route icon from the mockups: two stops joined by a path.
function GuideIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/><path d="M7 19h7a3.5 3.5 0 0 0 0-7h-4a3.5 3.5 0 0 1 0-7h7"/>
    </svg>
  );
}

// Desktop: the Guides button in the toolbar's top row (before the language
// menu) and its popover, the same grouped list as the phone sheet. Closes on a
// pick, an outside click or Escape (one layer: the app's Escape stands back
// while .g-pop is open).
// Controls an open guide doesn't use (V3 Tasks, "Guide disables other view
// options"): dimmed and inert, with a tooltip, but still reachable by keyboard
// and screen readers, which hear why (aria-disabled plus the hint below).
// Their values are kept for when the guide closes. The wrapper takes no space
// (display: contents), so toolbar layouts are untouched.
const GUIDE_OFF_HINT_ID = 'guide-off-hint';
function GuideOff({ off, children }) {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const hint = gtr('guide.offHint');
    el.querySelectorAll('button').forEach(b => {
      if (off) {
        // Keep the button's own title for later; React may have just set a
        // new one (a language change), which replaces the kept copy.
        const own = b.getAttribute('title');
        if (!b.hasAttribute('data-guide-off') || own !== hint) b.setAttribute('data-guide-off', own || '');
        b.setAttribute('aria-disabled', 'true');
        b.setAttribute('aria-describedby', GUIDE_OFF_HINT_ID);
        b.setAttribute('title', hint);
      } else if (b.hasAttribute('data-guide-off')) {
        const t = b.getAttribute('data-guide-off');
        if (t) b.setAttribute('title', t); else b.removeAttribute('title');
        b.removeAttribute('data-guide-off');
        b.removeAttribute('aria-disabled');
        b.removeAttribute('aria-describedby');
      }
    });
  });
  const block = (e) => { if (off) { e.preventDefault(); e.stopPropagation(); } };
  return <div ref={ref} className={cn('guide-off-wrap contents', off && 'guide-off [&_.m-tabs]:opacity-38 [&_button]:cursor-not-allowed [&>:not(.m-sort-footer)]:opacity-38')} onClickCapture={block}>{children}</div>;
}
// The text the dimmed controls point to; rendered once while a guide is open.
function GuideOffHint() {
  return <span id={GUIDE_OFF_HINT_ID} className="story-sr">{gtr('guide.offHint')}</span>;
}

function GuidesButton({ currentId, onPick }) {
  window.useI18n();
  const [open, setOpen] = React.useState(false);
  // shadcn's Popover: it closes on a pick, an outside click or Escape, and
  // returns focus to the button (the app's Escape stands back while .g-pop is
  // open).
  return (
    <div className="g-btn-wrap relative">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger aria-label={currentId && MCU_GUIDE.get(currentId) ? gtr('guide.buttonOpen', { name: MCU_GUIDE.name(MCU_GUIDE.get(currentId)) }) : undefined}
          className={cn(buttonVariants({ variant: 'outline' }), 'filters-pill g-btn h-11 shrink-0 gap-2 px-3.5 text-label max-[1000px]:px-[11px] [&_svg]:flex-none',
            (open || currentId) && 'active', currentId && 'on border-foreground/30 bg-(--field-hover) text-foreground')}>
          <GuideIcon/><span className="filters-label">{gtr('guide.button')}</span>
        </PopoverTrigger>
        <PopoverContent align="end" sideOffset={8} aria-label={gtr('guide.menuTitle')}
          className="g-pop max-h-[min(640px,calc(100vh-120px))] w-[400px] gap-0 overflow-y-auto px-4 pt-3.5 pb-2.5">
          <h2 className="g-pop-title text-title font-semibold tracking-tight text-foreground">{gtr('guide.menuTitle')}</h2>
          <GuideMenu currentId={currentId} onPick={(id) => { setOpen(false); onPick(id); }}/>
        </PopoverContent>
      </Popover>
    </div>
  );
}

// ---- The promotion (Option C, chosen 2026-10-30) ------------------------
// A returning visitor is offered one guide: a countdown band tinted with the
// guide's colour, its essential stops as numbered covers overlapping the
// band's lower edge, ending at a dated tile for the upcoming title; then the
// name, blurb, size and Start (or Continue, with the meter, once started).
// The evergreen guide has a label instead of the countdown and no tile.
// A dialog on desktop, a sheet on phones; app.jsx decides when it appears.

// Covers on phones get one line, so they use a short name: a season becomes
// "S2" ("Loki: Season 2" → "Loki S2", "Loki – Temporada 2" → "Loki T2"), and
// otherwise the part after a colon is kept ("Captain America: Brave New World"
// → "Brave New World"). The full title is always in the accessible name.
const promoCoverName = (t, short) => {
  const n = GI18N.titleName(t);
  if (!short) return n;
  const season = n.match(/^(.*?)[\s:–-]*\b(Season|Temporada)\s+(\d+)$/);
  if (season) return `${season[1]} ${season[2][0]}${season[3]}`;
  const i = n.indexOf(': ');
  return i > 0 ? n.slice(i + 2) : n;
};
function promoDateParts(iso, longMonth) {
  const d = new Date(iso + 'T00:00:00Z');
  const lang = document.documentElement.lang || 'en-US';
  try {
    const full = new Intl.DateTimeFormat(lang, { month: longMonth ? 'long' : 'short', day: 'numeric', timeZone: 'UTC' }).format(d);
    const mon = new Intl.DateTimeFormat(lang, { month: 'short', timeZone: 'UTC' }).format(d).replace('.', '');
    return { full, mon, day: String(d.getUTCDate()) };
  } catch (e) { return { full: iso, mon: iso.slice(5, 7), day: iso.slice(8, 10) }; }
}

// The promotion (Option C): a countdown band in the guide's colour, the stop
// covers overlapping its lower edge, then the name, blurb and actions. The
// covers' numbers and the dated tile keep their capitals: they are artwork.
const promoCls = (touch) => ({
  root: cn('gp text-foreground [--gc-top:color-mix(in_srgb,var(--gc)_82%,#000)] [--gc-mid:color-mix(in_srgb,var(--gc)_50%,#000)]', touch && 'touch'),
  band: cn('gp-band relative bg-linear-[170deg] from-(--gc-top) via-(--gc-mid) via-55% to-card', touch ? 'px-[18px] pt-[22px] pb-16' : 'px-7 pt-[26px] pb-[92px]'),
  strip: cn('gp-strip relative m-0 flex list-none items-start', touch ? '-mt-[50px] gap-1.5 px-[18px]' : '-mt-[74px] gap-3 px-7'),
  st: (mods = '') => cn('gp-st flex min-w-0 flex-[1_1_0] flex-col', touch ? 'gap-1.5' : 'gap-[7px]', mods),
  p: (kind = '') => cn('gp-p relative block aspect-[2/3] overflow-hidden bg-muted', touch ? 'rounded-md shadow-pop' : 'rounded-md shadow-pop',
    kind === 'next' && 'shadow-[0_0_0_2px_var(--brand),var(--elevation-pop)]',
    kind === 'skipped' && 'outline-1 outline-offset-[-1px] outline-input outline-dashed',
    // Phones: the month and day alone; "in 32 days" didn't fit a cover's
    // width at Large, and the band above already counts the days.
    kind === 'dest' && cn('flex flex-col items-center justify-center border-[1.5px] border-dashed border-[color-mix(in_srgb,var(--gc)_45%,#fff)] bg-[color-mix(in_srgb,var(--gc)_18%,var(--card))] text-center shadow-none [&_b]:leading-[1.05] [&_b]:font-extrabold [&_b]:text-foreground [&_b]:tabular-nums [&_small]:mt-1 [&_small]:px-[3px] [&_small]:font-bold [&_small]:text-caption', touch ? '[&_b]:text-heading [&_small]:hidden' : '[&_b]:text-title [&_small]:tracking-[.6px]', '[&_small]:text-(--dim)'),
    kind === 'more' && cn('flex items-center justify-center border border-input bg-card text-heading font-bold shadow-none', DIM)),
  art: (mods = '') => cn('gp-art block size-full *:block *:size-full [&_img]:object-cover [&_svg]:size-full', mods),
  n: (mods = '') => cn('gp-n absolute inline-flex items-center justify-center rounded-full border border-(--border-strong) bg-(--veil) font-bold tabular-nums text-foreground [&_svg]:size-[11px]', XS,
    touch ? 'top-1 left-1 size-[18px]' : 'top-[5px] left-[5px] size-5', mods),
  // Phones show the covers alone (Andre, 2026-11-16: a few letters each was
  // all that fit); each stop's name stays for screen readers (story-sr).
  t: (strong) => cn('gp-t leading-[1.3] [overflow-wrap:anywhere]', XS, touch ? 'hidden' : 'line-clamp-2', strong ? 'text-foreground' : DIM),
  arr: cn('gp-arr flex-none text-muted-foreground', touch ? 'mt-[30px] text-heading' : 'mt-[46px] text-title'),
  body: cn('gp-body', touch ? 'px-[18px] pt-4 pb-6' : 'px-7 pt-[18px] pb-[22px]'),
  h: cn('gp-h leading-[1.25] font-bold text-foreground', touch ? 'text-title' : 'text-title'),
  b: cn('gp-b mt-2', DIM, touch ? 'text-body leading-normal' : 'text-heading leading-[1.55]'),
  foot: cn('gp-foot flex', touch ? 'mt-2.5 flex-col items-stretch gap-2' : 'mt-5 items-center gap-2.5 border-t pt-4'),
  meta: cn('gp-meta text-label', DIM, touch ? 'mb-2 flex-none' : 'flex-1'),
  later: cn('nudge-later gp-later h-auto px-4', touch ? 'min-h-[max(44px,2.75rem)] border-0 shadow-none dark:border-0' : 'min-h-[max(42px,2.625rem)]'),
  // The label carries the next stop's name, so it wraps (balanced) instead of
  // running past the button's edges: up to three lines, which fit every title
  // on a 320px phone today, then an ellipsis. A long title can never overflow
  // it (Notion "Guide promo: a long title must never overflow the Continue
  // button", 2026-11-23; qa/test-ctafit.js).
  go: cn('picker-go gp-go h-auto max-w-full min-w-0 shrink px-[18px] py-2 leading-tight whitespace-normal', touch ? 'min-h-[max(48px,3rem)] text-heading' : 'min-h-[max(42px,2.625rem)]'),
  goLabel: 'gp-go-label line-clamp-3 min-w-0 text-center text-balance [overflow-wrap:anywhere]',
});
// The dialog and sheet frames: the band runs to the top edge, under the × (and
// the phone's handle), which float on it.
const PROMO_DIALOG = 'promo-dialog w-[min(640px,calc(100vw-48px))] overflow-x-hidden overflow-y-auto p-0 [&>.about-x]:top-3 [&>.about-x]:right-3 [&>.about-x]:z-3 [&>.about-x]:size-[max(40px,2.5rem)] [&>.about-x]:rounded-lg [&>.about-x]:bg-(--veil-light) [&>.about-x]:text-foreground [&>.about-x]:hover:bg-(--veil)';
const PROMO_SHEET = "promo-sheet overflow-hidden [&_.m-grab]:absolute [&_.m-grab]:top-0 [&_.m-grab]:left-1/2 [&_.m-grab]:z-2 [&_.m-grab]:m-0 [&_.m-grab]:-ml-[23px] [&_.m-grab]:after:bg-white/40 [&_.m-sheet-x]:top-2.5 [&_.m-sheet-x]:right-2 [&_.m-sheet-x]:size-[max(44px,2.75rem)] [&_.m-sheet-x]:rounded-lg [&_.m-sheet-x]:bg-(--veil-light) [&_.m-sheet-x]:text-title [&_.m-sheet-x]:text-foreground [&_.m-sheet-body]:px-0 [&_.m-sheet-body]:pt-0 [&_.m-sheet-body]:pb-[env(safe-area-inset-bottom,0px)]";

function GuidePromo({ promo, touch, onStart, onClose }) {
  if (promo.caughtUp) return <GuideCaughtUp promo={promo} touch={touch} onClose={onClose}/>;
  return <GuidePromoOffer promo={promo} touch={touch} onStart={onStart} onClose={onClose}/>;
}

// The countdown band shared by the offer and the caught-up moment.
function PromoCountdown({ target, days, touch, label }) {
  const cd = cn('gp-cd flex items-end', touch ? 'gap-3 pr-12' : 'gap-3.5 pr-[52px]');
  if (!target) return <div className={cd} id="gp-cd"><span className="gp-lab inline-flex items-center gap-2 pt-2 pb-6 text-label font-bold tracking-[1.2px] text-white uppercase [&_i]:block [&_i]:size-2 [&_i]:rounded-[2px] [&_i]:bg-white"><i aria-hidden="true"/>{label}</span></div>;
  const date = promoDateParts(relDay(target), !touch);
  const word = days === 1;
  return (
    <div className={cd} id="gp-cd">
      <span className={cn('gp-big leading-[.9] font-extrabold text-white tabular-nums', word
        ? cn('word tracking-[-.01em]', 'text-numeral-word')
        : cn('tracking-[-.02em]', 'text-numeral'))}>{word ? gtr('guide.promoTomorrow') : days}</span>{' '}
      <span className={cn('gp-cdt leading-normal font-bold tracking-[1.1px] text-[#f4ecec] uppercase [&_b]:block [&_b]:tracking-[.08em] [&_b]:text-white', XS, touch ? 'pb-[3px] [&_b]:text-heading' : 'pb-1 [&_b]:text-title')}>
        {days !== 1 && <><b>{gtr('guide.promoDays', { n: days })}</b>{' '}</>}
        {gtr('guide.promoUntil', { title: GI18N.titleName(target), date: date.full })}
      </span>
    </div>
  );
}

// Every guide finished (Notion V4 Tasks, "Don't promote a guide that the user
// has already finished"): the same dialog, as a celebration. Confetti (which
// follows Settings' Celebrations and reduced motion), the guide for the next
// dated release shown complete with its countdown, and Share: that guide's
// card, or the progress card when no release ahead has a date.
function GuideCaughtUp({ promo, touch, onClose }) {
  const { statusOf, progress } = window.useCollection();
  window.useI18n();
  const PosterArt = window.PosterArt;
  const g = promo.guide, target = promo.title, days = promo.days;
  React.useEffect(() => { window.burstConfetti(); }, []);
  const ess = g ? MCU_GUIDE.stops(g, false) : [];
  const cap = target ? 5 : 6;
  const shown = ess.length > cap ? ess.slice(0, cap - 1) : ess;
  const more = ess.length - shown.length;
  const date = target ? promoDateParts(relDay(target), !touch) : null;
  const when = target ? (days === 1 ? gtr('guide.promoTomorrow') : gtr('guide.promoIn', { n: days })) : '';
  const P = promoCls(touch);
  const share = g
    ? <window.ShareButton className={cn(window.MCU_SHARE.PRIMARY, P.go, 'gp-share')} text={gtr('share.button')} label={gtr(promo.ready ? 'guide.caughtUpShareReady' : 'guide.caughtUpShare')}
        payload={() => guideSharePayload(g, statusOf)} onShare={() => { onClose(); openGuideCard(g, statusOf); }}/>
    : <window.ShareButton className={cn(window.MCU_SHARE.PRIMARY, P.go, 'gp-share')} text={gtr('share.button')} label={gtr('guide.caughtUpShare')}
        payload={() => ({ text: gtr('share.progressText', { n: progress.seenReleased, total: progress.releasedTotal }) })}
        onShare={() => { onClose(); window.MCU_SHARE_IMAGE.progress(progress.seenReleased, progress.releasedTotal); }}/>;
  const close = <Button type="button" variant="outline" className={P.later} onClick={onClose}>{gtr('guide.caughtUpClose')}</Button>;
  const body = (
    <div className={cn(P.root, 'caught')} style={{ '--gc': (g && g.color) || '#4a6da3' }}>
      <div className={P.band}>
        <PromoCountdown target={target} days={days} touch={touch} label={gtr(promo.ready ? 'guide.caughtUpLabelReady' : 'guide.caughtUpLabel')}/>
      </div>
      {g && (
        <ol className={P.strip} aria-label={gtr('guide.promoStops')}>
          {shown.map(s => (
            <li key={s.id} className={P.st('seen')}>
              <span className={P.p()} aria-hidden="true">
                <span className={P.art('opacity-45')}><PosterArt title={s.title}/></span>
                <span className={P.n('done border-(--seen) bg-(--seen) text-(--seen-foreground)')}><window.CheckIcon/></span>
              </span>
              <span className={P.t(false)} aria-hidden="true">{promoCoverName(s.title, touch)}</span>
              <span className="story-sr">{gtr('guide.promoStopSeenAria', { title: GI18N.titleName(s.title), i: s.n })}</span>
            </li>
          ))}
          {more > 0 && (
            <li className={P.st('more')}>
              <span className={P.p('more')} aria-hidden="true">+{more}</span>
              <span className="story-sr">{gtr('guide.promoMore', { n: more })}</span>
            </li>
          )}
          {target && <li className={P.arr} aria-hidden="true">→</li>}
          {target && (
            <li className={P.st('dest')}>
              <span className={P.p('dest')} aria-hidden="true"><b>{GI18N.upper(date.mon)}</b><b>{date.day}</b><small>{GI18N.upper(when)}</small></span>
              <span className={P.t(true)} aria-hidden="true">{promoCoverName(target, touch)}</span>
              <span className="story-sr">{gtr('guide.promoDestAria', { title: GI18N.titleName(target), date: date.full, when })}</span>
            </li>
          )}
        </ol>
      )}
      <div className={P.body}>
        <h2 id="gp-title" className={P.h}>{gtr('guide.caughtUp')}</h2>
        <p className={P.b}>{!target ? gtr('guide.caughtUpBodyNone')
          : gtr(promo.ready ? 'guide.caughtUpBodyReady' : 'guide.caughtUpBody', { title: GI18N.titleName(target) })}</p>
        <div className={P.foot}>
          {g && <span className={P.meta}>{gtr('guide.complete')}</span>}
          {!touch && close}
          {share}
          {touch && close}
        </div>
      </div>
    </div>
  );
  if (touch) return <window.Sheet onClose={onClose} tall labelledBy="gp-title" describedBy="gp-cd" className={PROMO_SHEET}>{body}</window.Sheet>;
  return <window.ModalDialog onClose={onClose} labelledBy="gp-title" describedBy="gp-cd" className={PROMO_DIALOG}>{body}</window.ModalDialog>;
}

function GuidePromoOffer({ promo, touch, onStart, onClose }) {
  const sp = useSpoilers();
  const { statusOf } = window.useCollection();
  useGuideSkips();
  window.useI18n();
  const PosterArt = window.PosterArt;
  const g = promo.guide, target = promo.title, days = promo.days;
  const p = MCU_GUIDE.progress(g, statusOf);
  const started = p.ess.seen > 0;
  const next = started ? MCU_GUIDE.next(g, false, statusOf) : null;
  const ess = MCU_GUIDE.stops(g, false);
  // Covers share the width: five and the tile with a countdown, six without;
  // a longer guide shows the first ones and a "+n" tile.
  const cap = target ? 5 : 6;
  const shown = ess.length > cap ? ess.slice(0, cap - 1) : ess;
  const more = ess.length - shown.length;
  const date = target ? promoDateParts(relDay(target), !touch) : null;
  const when = days === 1 ? gtr('guide.promoTomorrow') : gtr('guide.promoIn', { n: days });
  const P = promoCls(touch);
  const later = <Button type="button" variant="outline" className={P.later} onClick={onClose}>{gtr('guide.promoLater')}</Button>;
  const body = (
    <div className={P.root} style={{ '--gc': g.color || '#4a6da3' }}>
      <div className={P.band}>
        <PromoCountdown target={target} days={days} touch={touch} label={gtr(g.evergreen ? 'guide.promoEvergreen' : 'guide.promoPick')}/>
      </div>
      <ol className={P.strip} aria-label={gtr('guide.promoStops')}>
        {shown.map(s => {
          const seen = statusOf(s.id) === 'seen';
          const isNext = !!(next && next.id === s.id);
          const skippedNow = MCU_GUIDE.skippedNow(g, s.id, statusOf);
          return (
            <li key={s.id} className={P.st(cn(seen && 'seen', isNext && 'next', skippedNow && 'skipped'))}>
              <span className={P.p(isNext ? 'next' : skippedNow ? 'skipped' : '')} aria-hidden="true">
                <span className={P.art(seen ? 'opacity-45' : skippedNow ? 'opacity-30' : '')}><PosterArt title={s.title}/></span>
                <span className={P.n(seen ? 'done border-(--seen) bg-(--seen) text-(--seen-foreground)' : isNext ? 'cur border-primary bg-primary text-primary-foreground' : '')}>{seen ? <window.CheckIcon/> : s.n}</span>
              </span>
              <span className={cn(P.t(false), isNext && 'font-semibold text-foreground')} aria-hidden="true">{promoCoverName(s.title, touch)}</span>
              <span className="story-sr">{gtr(seen ? 'guide.promoStopSeenAria' : 'guide.promoStopAria', { title: GI18N.titleName(s.title), i: s.n })}</span>
            </li>
          );
        })}
        {more > 0 && (
          <li className={P.st('more')}>
            <span className={P.p('more')} aria-hidden="true">+{more}</span>
            <span className="story-sr">{gtr('guide.promoMore', { n: more })}</span>
          </li>
        )}
        {target && <li className={P.arr} aria-hidden="true">→</li>}
        {target && (
          <li className={P.st('dest')}>
            <span className={P.p('dest')} aria-hidden="true"><b>{GI18N.upper(date.mon)}</b><b>{date.day}</b><small>{GI18N.upper(when)}</small></span>
            <span className={P.t(true)} aria-hidden="true">{promoCoverName(target, touch)}</span>
            <span className="story-sr">{gtr('guide.promoDestAria', { title: GI18N.titleName(target), date: date.full, when })}</span>
          </li>
        )}
      </ol>
      <div className={P.body}>
        {started && <GuideMeter guide={g} includeOptional={false} className="gp-meter mb-3.5"/>}
        <h2 id="gp-title" className={P.h}>{MCU_GUIDE.name(g)}</h2>
        <p className={P.b}>{MCU_GUIDE.blurb(g, sp)}</p>
        <div className={P.foot}>
          <span className={P.meta}>{MCU_GUIDE.size(g)}</span>
          {!touch && later}
          <Button type="button" className={P.go} onClick={onStart}>
            <span className={P.goLabel}>{next ? gtr('guide.continue', { title: promoCoverName(next.title, true) }) : gtr('guide.promoStart')}</span>
          </Button>
          {touch && later}
        </div>
      </div>
    </div>
  );
  if (touch) return <window.Sheet onClose={onClose} tall labelledBy="gp-title" describedBy="gp-cd" className={PROMO_SHEET}>{body}</window.Sheet>;
  return <window.ModalDialog onClose={onClose} labelledBy="gp-title" describedBy="gp-cd" className={PROMO_DIALOG}>{body}</window.ModalDialog>;
}

Object.assign(window, { GuideMenu, GuidesPage, GuideModule, GuidePill, GuideView, GuidePanel, GuideMeter, GuideArt, GuidePartOf, GuideIcon, GuidesButton, GuidePromo, GuideOff, GuideOffHint, GuideSkipControl, GuideDetailsSkip });

// Exported so the shared `window` surface can be typed from the real
// implementations rather than a second, drifting copy of their signatures
// (src/types/globals.d.ts). The window publication above stays: it is what
// every reader and 15 of the QA checks still use. docs/V4-PLAN.md §5.3.
export { GuideMenu, GuideModule, GuidePill, GuideView, GuidePanel, GuideMeter, GuideArt,
  GuidePartOf, GuideIcon, GuidesButton, GuidesPage, GuidePromo, GuideOff, GuideOffHint,
  GuideSkipControl, GuideDetailsSkip, MCU_GUIDE, useGuideSkips };
