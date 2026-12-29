// @ts-nocheck — not yet converted. See docs/V4-PLAN.md §3.1 and the Notion
// ticket "Convert the app to TypeScript": this file is renamed and inside the
// type-checked project, but still has 697 errors under `strict`, almost all of
// them component props and callback parameters that need real types rather
// than `any`. Delete this line and type the file; the shared surface it reads
// is already typed in src/types/globals.d.ts, so the errors it reports are the
// real ones.
import { FirstHint, MCU_HINTS, useHintsVersion } from './hints'
import { TOUR_ON, TOUR_TITLE, TOUR_CHANGE_MS } from './first-visit';
import { CharCard, CharPanel } from './char-card';
import { loadLater, onLater } from '@/lib/later';
import { Grabber, UnfoldSheet } from './unfold-sheet';
import { openDetail } from './title-details';
import { MCU_KEYS, ShortcutsDialog, SORT_BY_KEY, SORT_KEY_ALIASES, SECTION_BY_KEY, STATUS_BY_KEY, keyIsTaken } from './shortcuts';
import React from 'react';
import * as B from './banners';
import * as S from './shell';
import ReactDOM from 'react-dom/client';
import { addressFor, homePath, isKnownPath, parseIndexPath, parseThingPath, stateParams } from '@/share-card/addresses';
import { appearancesOf } from '@/share-card/char-intro';
import { charPageTitle, handPageTitle, isUpcoming, titlePageTitle } from '@/share-card/search-text';
import { LEADS } from '@/data/leads';
import { STORY_ERAS, STORY_TURNS, ERA_STARTS, storyYear, eraStartOrders as eraStartsFrom, eraAt, eraYearsWith } from '@/data/eras-data';
import { Button } from '@/components/ui/button';
import { NEAR_MIN, compact, matchText } from '@/lib/search-match';
import { heroNames } from '@/data/hero-names';
import { useSpoilers } from './spoilers';
import { SafetyNet } from './safety-net';

// Red Thread — the app shell and the floating (Spatial) canvas layout

const { useState, useEffect, useMemo, useRef, useLayoutEffect, useCallback } = React;

// Outside the MCU comes with the second download (src/lib/later.ts). Nothing
// opens one of its panels before then: a page about one waits for it to start
// (needsLater), and every row that opens one arrives with it.
let OutsideBody = () => null, isOutside = (_kind, _id) => false, outsideLabel = (_s) => '', outsidePageTitle = (_s) => null, outsideTouches = (_s) => [];
onLater(m => { ({ OutsideBody, isOutside, outsideLabel, outsidePageTitle, outsideTouches } = m); });

// Phases have no color (Notion "Neutral phases: color means reality,
// everywhere", Andre, 2026-11-30): they keep their names and numbers, and
// color always means a reality (--reality-*).
// Text goes through the i18n runtime (i18n.js); `tr` avoids clashing with the
// `t` used for titles throughout this file.
const I18N = window.MCU_I18N;
const tr = (key: string, vars?: Record<string, unknown>) => I18N.tr(key, vars);
const phaseLabel = (n) => I18N.upper(tr('phase.label', { n }));
const typeLabel = (type) => tr('type.' + type + '.one');
// Each type's plural, for the filter chips and the empty-result line.
const TYPE_PLURAL = { film: 'type.films', series: 'type.series', special: 'type.specials', short: 'type.shorts' };
// Both are read as bare names by the other files in src/app, which found them
// in the shared global scope while every file was its own classic script.
// Inside a module they are no longer global, so publish them as the names
// those readers already use (docs/V4-PLAN.md §5.7).
window.tr = tr;               // about, account, celebrate, desktop-list, mobile, tracking
window.typeLabel = typeLabel; // desktop-list.jsx

// The card's size, which the layout reads (spatial-card.tsx draws the card).
const CARD_W = window.CARD_SIZE.w;
const CARD_H = window.CARD_SIZE.h;
// The phone's reading zoom: about 2.5 titles across (one title step is
// CARD_W * 1.15), capped at 100%. The timelines open at it, and every order
// uses it to frame Up next and a title whose details just closed, so cards
// read at one size whichever order is on.
const phoneReadScale = (w) => Math.min(1, w / (CARD_W * 1.15 * 2.5));
// The phone canvas's overview (Notion "Explore E 5/5"): about four posters
// across. The canvas still opens at the reading zoom (Andre, 2026-11-16: the
// larger cards worked better); a double-tap on empty canvas switches to the
// overview and back, and a pinch or double-tap sets the zoom for the rest of
// the visit (phoneZoom).
const phoneOverviewScale = (w) => Math.min(1, w / (CARD_W * 1.15 * 4.3));
let phoneZoom = null;
// Below this zoom a phone card shows its title alone, larger (E 5/5).
const PHONE_OVERVIEW_BELOW = 0.6;
// Desktop's reading zoom: the timeline orders open at about 7.5 titles across
// (one title step is CARD_W * 1.15), capped at 100%, so any window 1,466px or
// wider reads at 100%. Stepping through a character or a guide, and centring
// a title after its details close, never go below it either (Notion V4 Tasks,
// "Desktop Spatial: character and guide stepping zoom to 70%"), so the cards
// keep the size the landing showed them at.
const deskReadScale = (w) => Math.min(1, w / (CARD_W * 1.15 * 7.5));
// The landing zoom (Notion "Spatial: one landing for every strip", Andre,
// 2026-11-18): where every strip lands and steps, a pinned character's row,
// a guide's route and the filter lens alike. Phones: the reading zoom, or the
// zoom a pinch or double-tap set for the visit. Desktop: its reading zoom.
const landScale = (w, touch) => touch ? (phoneZoom || phoneReadScale(w)) : Math.max(0.05, deskReadScale(w));
// Phones, a character pinned: the camera lands further out than the reading
// zoom, about PIN_STEPS title steps across (CARD_W * 1.15 each), so several of
// their titles show at once, above the docked card (Andre, 2026-12-08: "I am
// thinking the camera zoom level on a pinned character could be smaller").
// A zoom pinched further out stays. Desktop keeps the landing zoom.
const PIN_STEPS = 4.5;
const pinScale = (w, touch) => touch ? Math.min(landScale(w, touch), w / (CARD_W * 1.15 * PIN_STEPS)) : landScale(w, touch);
// Phones: how far down the canvas the room above whatever is docked at its
// bottom reaches (a guide's dock, the pinned character's card, the All
// titles card), in the canvas's own coordinates.
const dockTop = (viewport, rect) => {
  let bottom = rect.height;
  const main = viewport.closest('.m-main') || document;
  main.querySelectorAll('.g-dock, .char-card.docked, .spatial-overall.docked').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.height && r.top > rect.top) bottom = Math.min(bottom, r.top - rect.top - 8);
  });
  return bottom;
};
// How far above its row a band label's pill starts, in canvas units. The pill
// is drawn there and the camera leaves room for it, so both read this one
// number: when they disagreed, By Phase cut the first pill off at the top and
// Chronological slid its first pill under the count pill.
const BAND_LABEL_H = 58;
// Space between the two titles of the pair view (room for the labels).
const PAIR_GAP = 380;
// The canvas's own labels that fade under a character's name (FloatingConnections).
const UNDER_NAMES = '.canvas :is(.band-label, .lane-label, .lane-note, .visit-mark, .phase-heading, .era-turn, .era-name-box, .edge-chip)';
// Phones (Andre, 2026-12-14: "the pair views looks quite small and hard to
// read on mobile"): the two titles sit closer, so the camera comes in as far
// as the screen allows, and the shared characters' names keep their full
// size on screen. PAIR_NAMES_W is the room the names take between the cards
// on screen (a long name such as "Natasha Romanoff" and the cards' margins),
// PAIR_EDGE the margin at each side: about 0.6 at 375px, where the pair was
// 0.47.
const PAIR_NAMES_W = 152, PAIR_EDGE = 10;
const phonePair = (w) => {
  const scale = Math.max(0.4, Math.min(1, (w - 2 * PAIR_EDGE - PAIR_NAMES_W) / (CARD_W * 2)));
  return { gap: PAIR_NAMES_W / scale, scale, names: 1 / scale };
};
// Desktop, following a title's thread (Notion "Explore E 4/5", Andre
// 2026-11-16): its connected titles in one row by release, this far apart.
const LINE_GAP = 48;
// An open guide's destination sits one more gap out than its stops, set
// apart (Notion "Findability 18", Canvas v3): 48 + 96 = 144 px after the last
// stop, with a → mark in the gap.
const DEST_GAP = 96;
// The desktop ring's circles, innermost first.
const RING_CAPS = [6, 10, 16, 22];
// The details drawer's width (--drawer-w in src/index.css: 380px, 440px from a
// 1600px window; Notion "Size steps 3/3"), for the camera's sums.
const drawerW = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--drawer-w')) || 380;

// Variant handling: a character may declare `prime`, pointing at the "through-line"
// identity it is a variant of (He Who Remains -> kang, Captain Carter -> peggy).
// Connections chain on the prime so the thread stays unbroken, while each segment is
// still drawn and labelled with the specific variant that appears in that title.
function primeOf(id) {
  const c = window.CHARACTERS[id];
  return (c && c.prime) || id;
}

// Layout follows the viewport width; input capability does not. A touch laptop
// or a tablet in landscape is 900px or wider, so it takes the desktop layout
// while still needing the canvas's touch pan and pinch. `any-pointer` is what
// asks "is a coarse pointer available", rather than "is it the primary one",
// which is false on a hybrid with a mouse attached.
function hasTouchInput() {
  if (navigator.maxTouchPoints > 0) return true;
  return !!(window.matchMedia && window.matchMedia('(any-pointer: coarse)').matches);
}
const HAS_TOUCH = hasTouchInput();

function useDevice() {
  const get = () => (window.innerWidth < 900 ? 'mobile' : 'desktop');
  const [device, setDevice] = useState(get);
  useEffect(() => {
    const on = () => setDevice(get());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return device;
}


// Default direction per sort mode, chosen to match each mode's natural/prior default
// (e.g. ratings default to highest-first, dates/phase default to earliest-first).
const DEFAULT_SORT_DIR = { release: 'asc', chrono: 'asc', phase: 'asc', imdb: 'desc', rt: 'desc', title: 'asc' };

// Full labels for both directions of a sort; `short` gives the compact form
// shown on the mobile order button.
function sortDirectionLabels(sort, short = false) {
  const sfx = short ? 'Short' : '';
  if (sort === 'title') return [tr('order.title.asc'), tr('order.title.desc')];
  if (sort === 'release') return [tr('order.release.asc' + sfx), tr('order.release.desc' + sfx)];
  if (sort === 'chrono') return [tr('order.chrono.asc' + sfx), tr('order.chrono.desc' + sfx)];
  if (sort === 'phase') {
    // The numbered phases only: since Story eras (2026-12-12) Phase 7 is
    // numbered too, so the range reads "Phase 1 → 7".
    const phases = window.TITLES.map(t => t.phase).filter(n => tr('phase.label', { n }).indexOf(String(n)) !== -1);
    const low = Math.min(...phases), high = Math.max(...phases);
    const key = short ? 'order.phase.rangeShort' : 'order.phase.range';
    return [tr(key, { from: low, to: high }), tr(key, { from: high, to: low })];
  }
  return [tr('order.rating.asc' + sfx), tr('order.rating.desc' + sfx)];
}
window.sortDirectionLabels = sortDirectionLabels;

// The phrase naming the order Up next follows ("release order", "newest
// first", "highest IMDb first"…), for its tag.
function upNextOrderKey(sort, dir) {
  if ((sort === 'release' || sort === 'chrono') && dir === 'asc') return 'upnext.order.' + sort;
  return 'upnext.order.' + sort + '.' + dir;
}

function sortTitles(list, sort, dir = 'asc') {
  const mul = dir === 'desc' ? -1 : 1;
  return list.slice().sort((a, b) => {
    if (sort === 'imdb' || sort === 'rt') {
      // Unrated titles are not low ratings: keep them last in either direction.
      if (a[sort] == null) return b[sort] == null ? 0 : 1;
      if (b[sort] == null) return -1;
      return mul * (a[sort] - b[sort]);
    }
    if (sort === 'chrono') return mul * (a.chronOrder - b.chronOrder);
    if (sort === 'title') return mul * I18N.compare(I18N.titleName(a), I18N.titleName(b));
    if (sort === 'phase') return mul * ((a.phase - b.phase) || a.release.localeCompare(b.release));
    return mul * a.release.localeCompare(b.release);
  });
}

// The budget filter's bands, shared by the views and the Up next scope.
// Phase is multi-select (Notion "Rethink the Filters menu", option A):
// 'all', or the chosen phases joined with commas ("2,3"), which is also how
// the address carries them (phase=2,3).
// Since Story eras (2026-12-12) the same value carries the era too, as
// "e<n>" ("3,4,e3": Phases 3 and 4, in The Blip): a title matches the phases
// picked (any, when none) and the era picked (any, when none).
function phaseMatches(t, phases) {
  if (phases === 'all') return true;
  const parts = phases.split(',');
  const ph = parts.filter(x => x[0] !== 'e'), er = parts.filter(x => x[0] === 'e');
  return (!ph.length || ph.indexOf(String(t.phase)) !== -1) && (!er.length || er.indexOf('e' + eraOfTitle(t)) !== -1);
}
// A When pick's name: "Phase 3", or an era's ("The Blip").
function whenLabel(n) {
  return String(n)[0] === 'e' ? eraName(Number(String(n).slice(1))) : tr('phase.label', { n });
}
// One test for the catalog filters (phase, type, budget, released), so the
// Filters panel's live count agrees with what the views show.
function filterMatches(t, f) {
  return phaseMatches(t, f.phase) && (f.type === 'all' || t.type === f.type)
    && (f.budget === 'all' || budgetMatches(t, f.budget)) && releaseMatches(t, f.release)
    && realityMatches(t, f.reality || 'all');
}
// When (Filters, Realities Round 6): out and coming, out now, or coming soon.
function releaseMatches(t, r) {
  return r === 'released' ? window.MCU_isReleased(t) : r === 'coming' ? !window.MCU_isReleased(t) : true;
}
// Where: one reality or several.
function realityMatches(t, r) {
  return r === 'all' || r.split(',').indexOf(t.reality || '616') !== -1;
}
function budgetMatches(t, band) {
  const b = t.budget;
  if (b == null) return false;
  if (band === 'low') return b < 50;
  if (band === 'mid') return b >= 50 && b < 200;
  if (band === 'high') return b >= 200 && b < 300;
  if (band === 'mega') return b >= 300;
  return true;
}

// Shared with the Up next rule (MCU_nextUp in tracking.jsx), so both agree on
// what release and story order mean.
window.sortTitles = sortTitles;

// What the view is showing that the controls don't (how many titles match and
// which filters are on): ContextSummary lives in spatial-chrome.tsx (Notion
// "shadcn pass 2/5"), on the design system.
const ContextSummary = window.ContextSummary;

// Compute layout positions per sort mode on an even grid: cards in a row share
// a top edge and neighbours are a constant distance apart (a per-card random
// offset used to make gaps uneven and could make release neighbours overlap).
// Release/chronology flow left-to-right in phase bands; the others use rows.
// Story eras (Notion "Story eras and Sagas", approved by Andre 2026-12-12): the
// story in seven named chapters. The eras, their turning points and how a
// title finds its era live in src/data/eras-data.ts, plain data the title
// pages' text reads too (Notion "Story eras in the page text").
// Where each era begins in story order (chronOrder), from the whole catalog,
// so a filtered set still gets every title's own era.
let eraStartsCache = null;
function eraStartOrders() {
  if (eraStartsCache) return eraStartsCache;
  eraStartsCache = eraStartsFrom(window.TITLES || []);
  return eraStartsCache;
}
function eraOfTitle(t) {
  return eraAt(eraStartOrders(), t.chronOrder);
}
function chronoEras(titles) {
  const out = {};
  titles.forEach(t => { out[t.id] = eraOfTitle(t); });
  return out;
}
// Each era's span on the Multiverse's canvas (EraLayer): from halfway across
// the gap before its first card to halfway across the gap after its last;
// the first and last run on past the canvas's edges.
function eraRunsFor(order, pos) {
  const runs = [];
  order.forEach(t => {
    const p = pos[t.id]; if (!p) return;
    const e = eraOfTitle(t), last = runs[runs.length - 1];
    if (last && last.e === e) { last.lo = Math.min(last.lo, p.x); last.hi = Math.max(last.hi, p.x + CARD_W); }
    else runs.push({ e, lo: p.x, hi: p.x + CARD_W });
  });
  runs.sort((a, b) => a.lo - b.lo);
  return runs.map((r, k) => ({ e: r.e, x0: k === 0 ? -1e6 : (runs[k - 1].hi + r.lo) / 2, x1: k === runs.length - 1 ? 1e6 : (r.hi + runs[k + 1].lo) / 2 }));
}
// An era's name, its short form (only where a name truncates: Pós-Ultimato),
// and its years ("Before 2012", "2012–2016", "2028 on").
function eraName(i, short = false) {
  return tr((short ? 'era.short.' : 'era.') + i);
}
function eraYears(i) {
  return eraYearsWith(tr, i);
}
// The desktop Titles list groups Story order by these same eras (Notion
// "Titles 1/5"), so its headers match the canvas's band labels.
window.MCU_storyEras = { eraOf: chronoEras, eraOfTitle, storyYear, starts: ERA_STARTS, eras: STORY_ERAS, turns: STORY_TURNS, name: eraName, years: eraYears };

// Story order on Connections is one open lane per reality (Notion
// "Realities", Round 6, Andre approved 2026-11-29; on phones since
// "Multiverse (Mobile) build 4/5"): each title keeps its own slot along the
// story, left to right, and sits on its reality's lane, top to bottom in
// this order. Only realities with titles of their own get a lane; a visited
// Earth is a mark on the titles that visit it.
const LANES = ['tva', 'whatif', '616', '828', '10005', '86445'];
const LANE_H = CARD_H + 280;
// Phones stack the lanes closer (library "Connections · Lanes" frames: a
// lane's name 28 above its cards, the next lane's 70 below them, on screen).
const LANE_H_PHONE = CARD_H + 85;
// Zoomed out, the phone's lanes spread apart (Andre, 2026-12-07, a lane's
// name over the cards of the lane above: "What about when the lanes are
// colliding like this?"; he picked "Spread lanes apart"). A lane's name keeps
// its screen size and sits 30 screen px above its cards, so the gap between
// one lane's cards and the next's keeps LANE_CLEAR_PT on screen: the reading
// zoom's own spacing (85 canvas px at about 77 to 80%, 65 to 68 on screen),
// which leaves the name about 35 clear of the cards above and 10 above its
// own. Below the reading zoom the gap grows as LANE_CLEAR_PT / zoom.
// phoneLaneGap is that extra, in canvas px. At 34 (the first cut) the name
// sat 4 under the cards above, nearer them than its own (Andre, 2026-12-07:
// "Earth-828 label is closer to the sacred timeline than Fantastic Four.
// That's even worse when the time bar is expanded"); held, the bar's 85%
// zoom keeps the name about 25 clear, as the held bar at the reading zoom.
const LANE_CLEAR_PT = 65;
const phoneLaneGap = (s) => Math.max(0, Math.round(LANE_CLEAR_PT / Math.max(s, 0.01) - (LANE_H_PHONE - CARD_H)));
window.MCU_LANES = LANES;
function computeLayout(titles, sort, dir = DEFAULT_SORT_DIR[sort], lanes = false, phone = false, laneGap = 0) {
  const ordered = sortTitles(titles, sort, dir);
  const positions = {};
  let layoutBands = [];
  // The Multiverse's long jumps in story time (computeLayout lanes, below).
  const layoutGaps = [];
  const colW = CARD_W + 60;
  // Rows in the grid orders leave room under each card for the arcs that join
  // neighbours on a row and their name labels (ARC_MAX + a label), so neither
  // reaches the next row (Notion "Show posters uncropped": the cards grew).
  const rowH = CARD_H + 110;
  // The timelines' staircase keeps the spacing it had.
  const bandH = (CARD_H + 70) * 1.25;

  if (sort === 'phase') {
    // Group by phase into vertical lanes
    // Every phase in the catalog, 7 (After Secret Wars) included.
    const byPhase = {};
    ordered.forEach(t => { (byPhase[t.phase] = byPhase[t.phase] || []).push(t); });
    let y = 60;
    Object.keys(byPhase).sort((a,b) => (dir === 'desc' ? -1 : 1) * (Number(a) - Number(b))).forEach(p => {
      const list = byPhase[p];
      const cols = Math.max(6, Math.ceil(Math.sqrt(list.length * 1.6)));
      list.forEach((t, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        positions[t.id] = {
          x: 80 + col * colW,
          y: y + row * rowH,
        };
      });
      // A band per phase, so By Phase carries the same heading and meter the
      // timeline layouts do. Its width is the widest row of this block, which
      // is what the meter measures.
      if (list.length) layoutBands.push({ x: 80, y, phase: Number(p) });
      const rows = Math.ceil(list.length / cols);
      y += rows * rowH + 80;
    });
  } else if (sort === 'imdb' || sort === 'rt' || sort === 'title') {
    // Use the same ordering as Grid/List; layout must not silently re-sort it.
    const cols = 7;
    ordered.forEach((t,i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      positions[t.id] = {
        x: 80 + col * colW,
        y: 80 + row * rowH,
      };
    });
  } else if (sort === 'chrono' && lanes) {
    // The lanes: a title's slot along the story is its place in the order,
    // its row its reality's lane. A lane with no title left (Where, from
    // Filters or the count pill's menu, leaves it out) takes no room. The
    // menu's folded lane (R6-6) was dropped on 2026-12-02: the menu is Where.
    const present = LANES.filter(k => ordered.some(t => (t.reality || '616') === k));
    const laneY = {};
    let yy = 120;
    present.forEach(k => { laneY[k] = yy; yy += phone ? LANE_H_PHONE + laneGap : LANE_H; });
    const laneBand = {};
    // Even steps, with room where the story jumps far (Notion "The Multiverse:
    // wayfinding across lanes", Andre, 2026-11-30: Eyes of Wakanda, 1260 BC,
    // "shouldn't be that close" to Captain America, 1943): half a step more
    // for 30 years or more, one for 100, one and a half for 1,000. A gap of
    // 100 years or more is named on the canvas (gaps, LaneLayer).
    const STEP = CARD_W * 1.15;
    let x = 80 - STEP, lastYear = null;
    ordered.forEach((t, i) => {
      const k = t.reality || '616';
      const yr = storyYear(t);
      const jump = yr !== null && lastYear !== null ? Math.abs(yr - lastYear) : 0;
      // Phones keep at most half a step: a step and a half was more than a
      // screen of empty canvas after Eyes of Wakanda, with Captain America,
      // the first title with connections, off screen (the gap's note is
      // desktop's; Multiverse (Mobile) build 4/5).
      const extra = Math.min(phone ? 0.5 : 1.5, jump >= 1000 ? 1.5 : jump >= 100 ? 1 : jump >= 30 ? 0.5 : 0);
      if (extra && jump >= 100) layoutGaps.push({ x0: x + CARD_W, x1: x + STEP * (1 + extra), years: jump });
      x += STEP * (1 + extra);
      if (yr !== null) lastYear = yr;
      const y = laneY[k];
      positions[t.id] = { x, y };
      const b = laneBand[k] || (laneBand[k] = { lane: k, x, x1: x, y, count: 0 });
      if (x < b.x) b.x = x;
      if (x > b.x1) b.x1 = x;
      b.count += 1;
    });
    layoutBands = present.map(k => laneBand[k]);
  } else {
    // Release or chronology flows left-to-right in the selected direction, one
    // row per band: phases for Release, in-story eras for Chrono. Story order
    // rises through the eras the way release order rises through the phases,
    // so both read as a staircase (phase rows made Chrono zigzag, since e.g.
    // Captain Marvel is Phase 3 but set in 1995).
    const chrono = sort === 'chrono';
    const eraOf = chrono ? chronoEras(titles) : null;
    const bands = {};
    ordered.forEach((t, i) => {
      const x = 80 + i * (CARD_W * 1.15);
      const row = chrono ? eraOf[t.id] : t.phase - 1;
      const y = 80 + row * bandH;
      positions[t.id] = { x, y };
      const b = bands[row] || (bands[row] = { row, x, y, years: [] });
      if (x < b.x) b.x = x;
      if (chrono) { const yr = storyYear(t); if (yr !== null) b.years.push(yr); } else b.phase = t.phase;
    });
    layoutBands = Object.values(bands).map(b => Object.assign(
      { x: b.x, y: b.y },
      chrono
        ? { era: b.row, from: b.years.length ? Math.min(...b.years) : null, to: b.years.length ? Math.max(...b.years) : null }
        : { phase: b.phase }));
  }

  // Compute canvas bounds
  let maxX = 0, maxY = 0;
  Object.values(positions).forEach(p => {
    if (p.x + CARD_W > maxX) maxX = p.x + CARD_W;
    if (p.y + CARD_H > maxY) maxY = p.y + CARD_H;
  });
  return { positions, bands: layoutBands, gaps: layoutGaps, width: maxX + 120, height: maxY + 120 };
}

// The Spatial card lives in spatial-card.tsx (Notion "shadcn pass 2/5"),
// built on the design system; it is published on window like the other views.
const Card = window.SpatialCard;

// How the visitor last interacted: the details drawer only takes focus when it
// was opened from the keyboard, so a mouse or touch open shows no focus ring.
let lastInput = 'pointer';
document.addEventListener('keydown', (e) => { if (!e.metaKey && !e.ctrlKey && !e.altKey) lastInput = 'keyboard'; }, true);
document.addEventListener('pointerdown', () => { lastInput = 'pointer'; }, true);
// Set by the arrow keys that step from title to title: the details then follow
// without taking focus, so the next press still reaches the list. Cleared once
// the details have shown that title, or after a moment if they never change.
let drawerStepFocus = false;
const stepReducedMotion = () => window.MCU_MOTION.reduced();
let drawerStepTimer = 0;
// Set by a step (a guide's or a character's arrows, the List's): the drawer
// swaps to the next title at once. Any other change of what the drawer shows
// (a search pick, a ring card, a character or guide) slides it out and back
// in with the new content (Notion "Details panel slides out and back in when
// its subject changes", Andre, 2026-12-07). Cleared by the swap, or after a
// moment if the drawer never changes.
let drawerSwapQuiet = false;
let drawerSwapTimer = 0;
const quietDrawerSwap = () => {
  drawerSwapQuiet = true;
  clearTimeout(drawerSwapTimer);
  drawerSwapTimer = setTimeout(() => { drawerSwapQuiet = false; }, 600);
};
const keepFocusOnStep = () => {
  drawerStepFocus = true;
  clearTimeout(drawerStepTimer);
  drawerStepTimer = setTimeout(() => { drawerStepFocus = false; }, 1000);
};

function CastDrawer({ title: current, subject = null, renderSubject = null, back = null, ex = null, onClose, onCharacterClick, hoveredCharacter, onCharacterHover, activeChar, activeChars, search, onShowInExplore, peer = null }) {
  // Slide in and out: mount closed and open on the next frame, and keep showing
  // the last title while it slides away. Switching titles swaps the content.
  const [title, setTitle] = useState(current);
  // A guide or a character (Findability 18) when no title is open.
  const [subj, setSubj] = useState(current ? null : subject);
  const [open, setOpen] = useState(false);
  const shownNow = current || subject;
  const subjKey = subject ? subject.kind + ':' + subject.id : '';
  // Keyboard flow for this modeless panel (no focus trap): remember what
  // opened it, move focus to its heading once it is visible (keyboard opens
  // only), and give focus
  // back to the opener when it closes (if focus was still in the panel).
  const asideRef = useRef(null);
  const headingRef = useRef(null);
  const openerRef = useRef(null);
  useEffect(() => {
    const aside = asideRef.current;
    const active = document.activeElement;
    const inPanel = !!(aside && active && aside.contains(active));
    if (shownNow) {
      if (!openerRef.current && active && active !== document.body && !inPanel) openerRef.current = active;
      return;
    }
    const opener = openerRef.current;
    openerRef.current = null;
    if (opener && opener.isConnected && lastInput === 'keyboard' && (inPanel || active === document.body)) opener.focus({ preventScroll: true });
  }, [current && current.id, subjKey]);
  useEffect(() => {
    if (!open) return;
    if (headingRef.current && lastInput === 'keyboard' && !drawerStepFocus) headingRef.current.focus({ preventScroll: true });
    drawerStepFocus = false;
  }, [open, title && title.id, subj && subj.kind + ':' + subj.id]);
  // Details and cast scroll as one, so a new title starts at its poster rather
  // than wherever the last one's cast was scrolled to.
  const scrollRef = useRef(null);
  const explore = current && ex ? ex.explore : null;
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0; }, [title && title.id, subj && subj.kind + ':' + subj.id, explore && explore.kind]);
  // Leaving the thread or trail puts keyboard focus back on the heading.
  useEffect(() => {
    if (headingRef.current && lastInput === 'keyboard' && open) headingRef.current.focus({ preventScroll: true });
  }, [explore && explore.kind]);
  // The swap under way: { to, anim, live }. The effect below runs again on
  // renders that don't change what the drawer is headed for (a camera glide
  // re-renders every frame): those leave a swap under way alone.
  const swapRef = useRef(null);
  const latestRef = useRef(null);
  latestRef.current = { current, subject };
  const stopSwap = () => { const j = swapRef.current; if (j) { j.live = false; j.anim.cancel(); swapRef.current = null; } };
  useEffect(() => {
    if (!shownNow) { stopSwap(); setOpen(false); return; }
    const swap = () => { const l = latestRef.current; setTitle(l.current || null); setSubj(l.current ? null : l.subject); };
    const was = title ? 't:' + title.id : subj ? subj.kind + ':' + subj.id : '';
    const next = current ? 't:' + current.id : subjKey;
    if (swapRef.current && swapRef.current.to === next) return;
    const quiet = drawerSwapQuiet;
    drawerSwapQuiet = false;
    const aside = asideRef.current;
    stopSwap();
    if (open && was && next !== was && !quiet && aside && aside.animate) {
      // Out with what it showed, then in with the new: a short slide and a
      // fade, not the whole width (Reduce motion: the fade alone).
      const reduced = window.MCU_MOTION.reduced();
      const shown = reduced ? { opacity: 1 } : { opacity: 1, transform: 'translateX(0)' };
      const gone = reduced ? { opacity: 0 } : { opacity: 0, transform: 'translateX(24px)' };
      const outMs = reduced ? 90 : 120;
      const out = aside.animate([shown, gone], { duration: outMs, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
      const job = { to: next, anim: out, live: true, swapped: false };
      swapRef.current = job;
      const done = () => { if (swapRef.current === job) swapRef.current = null; };
      // Timers as well as the animation's finish: a tab in the background
      // runs no animation frames, and the drawer must still change.
      const finish = () => {
        if (!job.live || job.swapped) return;
        job.swapped = true;
        swap();
        setTimeout(() => {
          if (!job.live) return;
          out.cancel();
          const back = aside.animate([gone, shown], { duration: reduced ? 140 : 200, easing: 'cubic-bezier(0,0,.2,1)' });
          job.anim = back;
          back.onfinish = done;
          setTimeout(done, 400);
        }, 16);
      };
      out.onfinish = finish;
      setTimeout(finish, outMs + 120);
      return;
    }
    swap();
    let inner = 0;
    const outer = requestAnimationFrame(() => { inner = requestAnimationFrame(() => setOpen(true)); });
    return () => { cancelAnimationFrame(outer); cancelAnimationFrame(inner); };
  }, [current, subjKey]);
  if (!title && !subj) return null;
  // The frame and the cast list are on the design system (title-details.tsx,
  // Notion "shadcn pass 3/5"); the behaviour above stays here.
  return (
    <window.DrawerFrame asideRef={asideRef} scrollRef={scrollRef} open={open} onClose={onClose}
      onSlid={() => { if (!shownNow) { setTitle(null); setSubj(null); } }}>
      {!title && subj ? renderSubject && renderSubject(subj, headingRef) : explore && explore.kind === 'thread' ? (
        <window.ThreadView id={title.id} surface="drawer" headingRef={headingRef} headingId="drawer-title"
          onLeave={ex.onLeave} onOpen={ex.onOpen}/>
      ) : explore && explore.kind === 'trail' ? (
        <window.TrailView char={explore.char} from={explore.from} current={ex.current} pinned={ex.charView} surface="drawer" headingRef={headingRef} headingId="drawer-title"
          onLeave={ex.onLeave} onOpen={ex.onOpen} onPin={ex.onPin}/>
      ) : (
      <window.TitleDetailsBody title={title} surface="drawer" search={search} headingRef={headingRef} headingId="drawer-title" back={current ? back : null}
        onThread={current && ex ? ex.onThread : null}
        // From My list and Guides: the title on the Explore canvas.
        onExplore={onShowInExplore ? () => onShowInExplore(title.id) : null}
        cast={<window.DrawerCast title={title} activeChar={activeChar} activeChars={activeChars} search={search} peer={peer}
          onCharacterClick={onCharacterClick} onCharacterHover={onCharacterHover}/>}/>
      )}
    </window.DrawerFrame>
  );
}

// [sort, icon]; labels come from the active language (sort.* / sort.short.*).
// The desktop toolbar lives in toolbar.tsx (Notion "shadcn pass 1/5"), built on
// the design system; it is published on window like the other views.
const Toolbar = window.Toolbar;

// Connection layer with bolder lines and improved bezier control
// Label pill width from the rendered name (11px Inter, dot + 20px on the
// left, 12px on the right), so short and long names get the same padding.
let labelMeasure = null;
function labelPillWidth(text) {
  try {
    if (!labelMeasure) labelMeasure = document.createElement('canvas').getContext('2d');
    labelMeasure.font = "500 11px 'Inter Variable', sans-serif";
    return Math.ceil(labelMeasure.measureText(text).width) + 32;
  } catch (e) {
    return Math.ceil(text.length * 6.6) + 32;
  }
}

// How many titles each title is connected to: the titles that share at least
// one character with it (matched on the character's core identity), which is
// exactly the set its connections ring shows when it is selected (relatedIds),
// so the card's number and the ring always agree (Andre, 2026-11-15).
function connectionCounts(titles) {
  const byPrime = {};
  titles.forEach(t => t.cast.forEach(c => {
    const p = primeOf(c);
    (byPrime[p] || (byPrime[p] = new Set())).add(t.id);
  }));
  const out = {};
  titles.forEach(t => {
    const near = new Set();
    t.cast.forEach(c => byPrime[primeOf(c)].forEach(id => { if (id !== t.id) near.add(id); }));
    out[t.id] = near.size;
  });
  return out;
}

// How far below a row the arc joining two of its cards may dip (see control()).
const ARC_MAX = 80;

// Who a bundle of lines names first (Notion "Connections: fewer labels", the
// C rules): a pinned or hovered character; then the two titles' main
// characters (src/data/leads.ts), a main character in both beating one in a
// single title and the list's order breaking ties; then reach, the number of
// titles the character is in; then continuity, a thread that carries on to
// the next title; then A–Z, so the order never shuffles. The cast lists are
// not in billing order, so they can't decide this.
let REACH = null;
function reachOf(p) {
  if (!REACH) {
    REACH = {};
    window.TITLES.forEach(t => new Set(t.cast.map(primeOf)).forEach(q => { REACH[q] = (REACH[q] || 0) + 1; }));
  }
  return REACH[p] || 0;
}
function rankShared(chars, a, b, activeChars, starts) {
  const la = (LEADS[a] || []).map(primeOf), lb = (LEADS[b] || []).map(primeOf);
  const active = new Set((activeChars || []).map(primeOf));
  const key = (ch) => {
    const p = primeOf(ch), ia = la.indexOf(p), ib = lb.indexOf(p);
    const lead = ((ia >= 0 ? 1 : 0) + (ib >= 0 ? 1 : 0)) * 10 - Math.min(ia >= 0 ? ia : 9, ib >= 0 ? ib : 9);
    return [active.has(p) ? 0 : 1, -lead, -reachOf(p), starts && starts.has(b + '|' + p) ? 0 : 1];
  };
  return [...chars].sort((x, y) => {
    const kx = key(x), ky = key(y);
    for (let i = 0; i < kx.length; i++) if (kx[i] !== ky[i]) return kx[i] - ky[i];
    return I18N.charName(x).localeCompare(I18N.charName(y));
  });
}
// The one width of every line on Connections: a character's thread, a
// selected title's lines, Follow the thread, a guide's route and the threads
// among its stops, lit or resting. Only the opacity tells the states apart
// (Andre, 2026-11-28: "slightly thicker", "all the same size across the
// board"; Notion "Connections: one line width everywhere"). Since V6 it is
// thinner, 1.5 (Andre, 2026-12-01: the Multiverse's gray lines read heavy
// at 2.25, "Both thinner", then "Let's save this same thinness on the other
// spatial views"). A hovered Multiverse line is MERGED_HOVER times as wide.
const LINE_W = 1.5, MERGED_HOVER = 1.25;
// One line rule for every order (Notion "Connections: one line rule for every
// order", Andre, 2026-12-01). At rest the timelines (Release, Story, By Phase)
// draw at most LINE_CAP of their characters' lines between two titles; the
// rest fold into one gray line, MORE_LINE, which opens the pair view like any
// line and is named "+N more" with the others. On desktop only: phones draw
// one quiet gray line per pair in every order (Notion "Connections: quiet
// lines in every order", Andre, 2026-12-14: "I want that just on mobile").
const LINE_CAP = 6, MORE_LINE = '__more';
// A line hover on touch screens: none (see onHoverConnection).
const NO_HOVER = () => {};
// A line's hover and click area (an invisible stroke over it), in canvas
// units: wide enough to close the gap between two lines of one bundle (at most
// 9 at the middle of a same-row arc, 7 elsewhere), so the pointer anywhere
// across a bundle finds it (Andre, 2026-11-28).
const HIT_W = 12;
// A line lights only once the pointer over it slows below LINE_FAST (px per
// ms, 500 px a second; a pointer aimed at a line slows well under that) or
// stops on it for LINE_REST ms; then App's LINE_IN delay runs as before.
const LINE_FAST = 0.5, LINE_REST = 60;

// Control point of a connection's curve. Titles on the same row (neighbours
// on a timeline or grid) would be joined by a line hidden behind the cards,
// so those arc below the row instead, one lane per character (`lane`).
// The pair view keeps its two cards apart with nothing between, so it uses
// the normal gentle curve. At module level so a card drag can redraw its own
// lines between renders (see onCardDragStart).
function lineControl(p1, p2, offset, lane, straight) {
  const x1 = p1.x + CARD_W/2, y1 = p1.y + CARD_H/2;
  const x2 = p2.x + CARD_W/2, y2 = p2.y + CARD_H/2;
  const dx = x2 - x1, dy = y2 - y1;
  if (!straight && Math.abs(dy) < CARD_H * 0.5) {
    // The arc's lowest point sits this far below the cards, at most ARC_MAX,
    // so it stays in the gap above the next row.
    const depth = CARD_H / 2 + Math.min(ARC_MAX, 34 + lane * 9 + Math.min(70, Math.abs(dx) * 0.04));
    return { x1, y1, x2, y2, cx: (x1 + x2) / 2, cy: Math.max(y1, y2) + depth * 2 };
  }
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy/dist, ny = dx/dist;
  const sag = Math.min(120, 30 + dist * 0.15);
  return { x1, y1, x2, y2, cx: (x1+x2)/2 + nx * (sag*0.6 + offset), cy: (y1+y2)/2 + ny * (sag*0.6 + offset) };
}
function lineCurve(p1, p2, offset, lane, straight) {
  const c = lineControl(p1, p2, offset, lane, straight);
  return `M ${c.x1} ${c.y1} Q ${c.cx} ${c.cy} ${c.x2} ${c.y2}`;
}
// The cards' glide (spatial-card.tsx, MOVE): 600ms on cubic-bezier(.2,.8,.2,1).
// The lines move on the same clock, so each end stays on its card's center.
const GLIDE_MS = 600;
// The camera's curves: pans ease out; zooms ease in and out, and last at
// least ZOOM_GLIDE_MS (glideTo).
const PAN_EASE = 'cubic-bezier(.2,.8,.2,1)', ZOOM_EASE = 'cubic-bezier(.45,0,.25,1)', ZOOM_GLIDE_MS = 700;
// Zoom levels (Notion "Connections: zoom levels"): the desktop canvas shows
// its cards at CARDS_ABOVE and over and the phase overview at the zoom floor;
// in between, the cards travel between the two with the zoom. Above 100% the
// lines on screen are named at rest. The overview's layout is
// overviewLayout, in spatial-chrome.tsx.
const CARDS_ABOVE = 0.42, NAMES_ABOVE = 1;
const NO_TITLES = [];
const glideEase = (() => {
  const x1 = 0.2, y1 = 0.8, x2 = 0.2, y2 = 1;
  const bz = (t, a, b) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  return (x) => {
    let lo = 0, hi = 1;
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (bz(m, x1, x2) < x) lo = m; else hi = m; }
    return bz((lo + hi) / 2, y1, y2);
  };
})();
// The camera's zoom curve (ZOOM_EASE), for glides drawn frame by frame (glideTo).
const zoomEase = (() => {
  const x1 = 0.45, y1 = 0, x2 = 0.25, y2 = 1;
  const bz = (t, a, b) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  return (x) => {
    let lo = 0, hi = 1;
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (bz(m, x1, x2) < x) lo = m; else hi = m; }
    return bz((lo + hi) / 2, y1, y2);
  };
})();
const lerpGeom = (f, g, e) => ({ x1: f.x1 + (g.x1 - f.x1) * e, y1: f.y1 + (g.y1 - f.y1) * e, cx: f.cx + (g.cx - f.cx) * e, cy: f.cy + (g.cy - f.cy) * e, x2: f.x2 + (g.x2 - f.x2) * e, y2: f.y2 + (g.y2 - f.y2) * e });
const geomPath = (c) => `M ${c.x1} ${c.y1} Q ${c.cx} ${c.cy} ${c.x2} ${c.y2}`;

function FloatingConnections({ visibleTitles, positions, hoveredTitle, activeChar, activeChars, litIds, onHoverConnection, hoveredConnection, selectedId, focusId, pair, onPickConnection, shownIds, route, drawChar, spokes = null, dragId = null, glide = true, onRingAll = null, restBox = null, drawAll = null, merged = null, lineOrder = null, capBundles = false, hubBox = null, noNames = false, zoomedOut = null, screenW = null, pairNames = 1 }) {
  // `merged` (The Multiverse, Realities Round 8, Andre, 2026-11-30): one gray
  // line per pair of titles, only between cards on screen (merged is that
  // part of the canvas), named by the cards' faces rather than on the line; a
  // hovered line or card takes each pair's main character's color.
  // The lines glide with the cards (Andre, 2026-11-28, opening the pair view:
  // "can we more seamless animate the transition between these 2 states,
  // including the lines"). When the cards move (the pair view, a selected
  // title's ring, back), each line runs from where it was drawn to where it
  // lands on the cards' own 600ms curve: its ends with the cards' centers, its
  // bend morphing from the old shape (an arc under a row) to the new one (the
  // pair's line). A line that wasn't drawn starts from where its two cards
  // were. The names wait, hidden, and fade in when the lines land. Not while
  // a card is dragged or just dropped (the drag draws its lines), not under
  // a new sort or filter (the lines are hidden until the cards land,
  // linesSettling: glide is false), and not with reduced motion.
  const threadsRef = useRef(null), labelsRef = useRef(null);
  const glideRef = useRef({ geom: new Map(), from: null, to: null, e: 1, raf: 0, dragged: false });
  useLayoutEffect(() => {
    const G = glideRef.current, svg = threadsRef.current;
    if (!svg) return;
    // Where each card is drawn now: mid-glide, between the last two layouts.
    const shownAt = (id) => {
      const a = G.from && G.from[id], b = G.to && G.to[id];
      if (!a || !b) return b || a || positions[id];
      return { x: a.x + (b.x - a.x) * G.e, y: a.y + (b.y - a.y) * G.e };
    };
    const lines = [];
    svg.querySelectorAll('path[data-ch]').forEach(p => {
      const a = p.getAttribute('data-a'), b = p.getAttribute('data-b');
      if (!positions[a] || !positions[b]) return;
      const off = +(p.getAttribute('data-off') || 0), lane = +(p.getAttribute('data-lane') || 0), straight = p.getAttribute('data-straight') === '1';
      lines.push({ p, k: a + '|' + b + '|' + p.getAttribute('data-ch'), a, b, off, lane, straight, to: lineControl(positions[a], positions[b], off, lane, straight) });
    });
    const reduce = document.documentElement.classList.contains('reduce-motion') || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const skip = !glide || !!dragId || G.dragged || reduce || !G.to;
    G.dragged = !!dragId;
    const moved = !skip && lines.some(l => { const f = G.geom.get(l.k); return f && (Math.abs(f.x1 - l.to.x1) > 0.5 || Math.abs(f.y1 - l.to.y1) > 0.5 || Math.abs(f.x2 - l.to.x2) > 0.5 || Math.abs(f.y2 - l.to.y2) > 0.5 || Math.abs(f.cx - l.to.cx) > 0.5 || Math.abs(f.cy - l.to.cy) > 0.5); });
    const lbl = labelsRef.current;
    if (!moved) {
      // Nothing moved (a hover, a new name): keep a glide that is running.
      if (G.raf && !skip) return;
      // Otherwise every line is drawn where it lands. A glide cut short (a
      // new sort hides the lines, a card is grabbed) left lines part-way, and
      // React only rewrites a line whose own shape changed, so the rest stayed
      // there, pinned to where the cards had been (Andre, 2026-11-28: the
      // character view and the way back looked messy).
      if (G.raf) lines.forEach(l => l.p.setAttribute('d', geomPath(l.to)));
      cancelAnimationFrame(G.raf); G.raf = 0;
      G.geom = new Map(lines.map(l => [l.k, l.to])); G.from = null; G.to = { ...positions }; G.e = 1;
      if (lbl) { lbl.style.transition = ''; lbl.style.opacity = ''; }
      return;
    }
    cancelAnimationFrame(G.raf);
    lines.forEach(l => { l.from = G.geom.get(l.k) || lineControl(shownAt(l.a), shownAt(l.b), l.off, l.lane, l.straight); l.p.setAttribute('d', geomPath(l.from)); });
    G.from = Object.fromEntries(Object.keys(positions).map(id => [id, shownAt(id)])); G.to = { ...positions }; G.e = 0;
    if (lbl) { lbl.style.transition = 'none'; lbl.style.opacity = '0'; }
    const t0 = performance.now();
    const step = (now) => {
      const x = Math.min(1, (now - t0) / GLIDE_MS), e = glideEase(x);
      G.e = e;
      lines.forEach(l => {
        // Where the line lands, read again each frame: a render during the
        // glide can change its lane or bend (a hovered spoke fans out).
        const pa = G.to[l.a], pb = G.to[l.b];
        if (!l.p.isConnected || !pa || !pb) return;
        l.to = lineControl(pa, pb, +(l.p.getAttribute('data-off') || 0), +(l.p.getAttribute('data-lane') || 0), l.p.getAttribute('data-straight') === '1');
        const c = lerpGeom(l.from, l.to, e); G.geom.set(l.k, c); l.p.setAttribute('d', geomPath(c));
      });
      if (x < 1) { G.raf = requestAnimationFrame(step); return; }
      G.raf = 0; G.from = null;
      if (lbl) { lbl.style.transition = ''; requestAnimationFrame(() => { lbl.style.opacity = ''; }); }
    };
    G.raf = requestAnimationFrame(step);
  }, [positions, glide, dragId]);
  useEffect(() => () => cancelAnimationFrame(glideRef.current.raf), []);
  // The bundle last sent to onHoverConnection. The hoveredConnection prop
  // lags a render behind: within one pointer move the pointer leaves one
  // line's area and enters the next, and the new line compared itself with
  // the stale prop, skipped, and the leave's "nothing" won, so the tooltip
  // flickered off with the pointer still on the bundle (Andre's recording,
  // 2026-11-28).
  const sentHover = useRef(null);
  // Cleared elsewhere (the pair view opened, the layout changed): forget it.
  if (!hoveredConnection) sentHover.current = null;
  // How fast the pointer moves (px per ms, smoothed), read in the capture
  // phase so a line's own handler sees the move that reached it. A line
  // lights only once the pointer slows down over it: lines run into the
  // cards, so a pointer heading for a card travels along them for longer
  // than LINE_IN and lit a bundle it was only passing (Notion "Connections:
  // line hover waits while the pointer is moving fast", Andre, 2026-11-29).
  const motion = useRef({ x: 0, y: 0, t: 0, v: 0 });
  const restTimer = useRef(0);
  useEffect(() => {
    const on = (e) => {
      const M = motion.current, now = e.timeStamp, dt = now - M.t;
      M.v = dt > 0 && dt < 120 ? M.v * 0.4 + 0.6 * Math.hypot(e.clientX - M.x, e.clientY - M.y) / dt : 0;
      M.x = e.clientX; M.y = e.clientY; M.t = now;
    };
    window.addEventListener('pointermove', on, { capture: true, passive: true });
    return () => { window.removeEventListener('pointermove', on, { capture: true }); clearTimeout(restTimer.current); };
  }, []);
  // An open guide: one route through its stops in guide order, dashed on to
  // the destination. It used to be drawn in place of the character threads;
  // since the guide line puts the stops in one row, the threads among them
  // arc under it as in Follow the thread, and the route runs in the gaps
  // between the cards (Notion "Guide line: draw the character connections
  // among its stops", Andre, 2026-11-18).
  let routeEl = null;
  if (route) {
    const centre = (id) => { const p = positions[id]; return p && { x: p.x + CARD_W / 2, y: p.y + CARD_H / 2 }; };
    const pts = route.ids.map(centre).filter(Boolean);
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) segs.push([pts[i], pts[i + 1], false]);
    const dest = route.target && !route.ids.includes(route.target) && centre(route.target);
    if (dest && pts.length) segs.push([pts[pts.length - 1], dest, true]);
    const d = (a, b) => {
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 1;
      const sag = Math.min(90, 20 + dist * 0.12);
      return `M ${a.x} ${a.y} Q ${mx - dy / dist * sag} ${my + dx / dist * sag} ${b.x} ${b.y}`;
    };
    routeEl = (
      <svg className={`${S.THREADS} guide-route`} style={{position:'absolute', top:0, left:0, width:'100%', height:'100%', pointerEvents:'none', overflow:'visible'}} aria-hidden="true">
        {/* The dashed leg to the destination runs straight (Notion "Where it
            leads: join the destination to the last stop", canvas A · v1,
            Andre 2026-12-03: "can we make the dashed connection line
            straight"); the solid legs keep their bend under the cards. */}
        {segs.map(([a, b, dashed], i) => (
          <path key={i} d={dashed ? `M ${a.x} ${a.y} L ${b.x} ${b.y}` : d(a, b)} fill="none" style={{ stroke: 'var(--brand)' }} strokeWidth={LINE_W} strokeLinecap="round"
            strokeDasharray={dashed ? '10 9' : undefined} opacity={dashed ? 0.7 : 0.9}/>
        ))}
        {/* The → mark in the destination's gap, on the dashed route
            (Findability 18, Canvas v3): decorative, no click. */}
        {dest && pts.length > 0 && (() => {
          const a = pts[pts.length - 1], b = dest;
          // The straight leg's midpoint.
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          return (
            <g className="guide-route-mark" transform={`translate(${mx} ${my})`}>
              <circle r="14" style={{ fill: 'var(--background)' }}/>
              <circle r="14" style={{ fill: 'var(--brand)', stroke: 'var(--brand)' }} fillOpacity={0.1} strokeOpacity={0.45} strokeWidth={1.5}/>
              <path d="M-6 0h11M1-5l5 5-5 5" fill="none" style={{ stroke: 'var(--brand-text)' }} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/>
            </g>
          );
        })()}
      </svg>
    );
  }
  // Group appearances by prime identity so variants share one continuous thread,
  // but remember which specific variants appeared in each title.
  // One appearance per (prime, title): several variants of the same identity can share a
  // title (the three Peters in No Way Home) — that is not a connection between titles.
  const primeToAppearances = {};
  visibleTitles.forEach(t => {
    t.cast.forEach(c => {
      const p = primeOf(c);
      if (!primeToAppearances[p]) primeToAppearances[p] = {};
      const app = primeToAppearances[p][t.id];
      if (!app) primeToAppearances[p][t.id] = { id: t.id, variants: [c], release: t.release, prime: p };
      else if (app.variants.indexOf(c) === -1) app.variants.push(c);
    });
  });

  // Build pairs: connect consecutive (release-ordered) appearances of each prime identity
  const grouped = {};
  Object.values(primeToAppearances).forEach(byTitle => {
    const apps = Object.values(byTitle);
    if (apps.length < 2) return;
    // The Multiverse links each person's titles in the order the canvas lays
    // them out (story time), so a line joins neighbors, not release dates;
    // Title, IMDb and Rotten Tomatoes do too, in their grid's reading order
    // (lineOrder), not by x.
    const ordered = merged
      ? apps.sort((a, b) => (lineOrder ? (lineOrder.get(a.id) ?? 0) - (lineOrder.get(b.id) ?? 0) : ((positions[a.id] || {}).x || 0) - ((positions[b.id] || {}).x || 0)) || a.id.localeCompare(b.id))
      : apps.sort((a,b) => a.release.localeCompare(b.release) || a.id.localeCompare(b.id));
    for (let i = 0; i < ordered.length - 1; i++) {
      const a = ordered[i], b = ordered[i+1];
      if (a.id === b.id) continue;
      const key = a.id + '__' + b.id;
      if (!grouped[key]) grouped[key] = { a: a.id, b: b.id, characters: [] };
      // Label/colour the segment by the variant(s) in both titles (No Way Home
      // to Your Friendly Neighborhood Spider-Man is Holland's Peter, whichever
      // Peter No Way Home lists first). A thread that passes between variants
      // (Captain Carter on to Peggy) has none in common: it takes the earlier
      // title's, preferring the core identity when that title has it.
      const shared = a.variants.filter(v => b.variants.indexOf(v) !== -1);
      const labels = shared.length ? shared
        : [a.variants.indexOf(a.prime) !== -1 ? a.prime : a.variants[0]];
      labels.forEach(v => { if (!grouped[key].characters.includes(v)) grouped[key].characters.push(v); });
    }
  });
  let connections = Object.values(grouped);
  // Everyone two titles share, in the first title's cast order, each as that
  // title's own variant (its core identity when it has it). A line is drawn
  // for the characters whose next title it is, but wherever a pair is named
  // (the Multiverse's one line, the line tooltip, the pair view) it names
  // all of them, so the same two titles always list the same people
  // (Andre, 2026-11-30: Iron Man ↔ Iron Man 2 listed four in the tooltip and
  // three in the pair view; Tony's next title being The Incredible Hulk).
  const byId = new Map(visibleTitles.map(t => [t.id, t]));
  const sharedAll = (a, b) => {
    const ta = byId.get(a), tb = byId.get(b);
    if (!ta || !tb) return null;
    const inB = new Set(tb.cast.map(primeOf)), out = [], got = new Set();
    ta.cast.forEach(ch => { const p = primeOf(ch); if (inB.has(p) && !got.has(p)) { got.add(p); out.push(ta.cast.includes(p) ? p : ch); } });
    return out.length ? out : null;
  };
  // The Multiverse: a pair's one line stands for everyone the two titles
  // share, not only those for whom it's the next title (Iron Man ↔ Iron Man 2
  // came out as Rhodey's line), so its color and tooltip say who links them
  // most. The pair view draws a strand for each of them too.
  if (merged) connections.forEach(c => { const all = sharedAll(c.a, c.b); if (all) c.characters = all; });
  // A hovered card, in every order, draws one line to each title it connects
  // to whose card's center is on screen (hubBox), in the pair's main
  // character's color, in place of its threads: the Multiverse's hover since
  // Andre, 2026-11-30 ("all that are available on the screen"), made the rule
  // everywhere (Notion "Connections: one line rule for every order", option
  // A, 2026-12-01). Its count and the pair view still name everyone else.
  const onHub = (id) => {
    const p = positions[id];
    if (!p || !hubBox) return false;
    const cx = p.x + CARD_W / 2, cy = p.y + CARD_H / 2;
    return cx > hubBox.x0 && cx < hubBox.x1 && cy > hubBox.y0 && cy < hubBox.y1;
  };
  if (hubBox && hoveredTitle && byId.has(hoveredTitle)) {
    connections = connections.filter(c => c.a !== hoveredTitle && c.b !== hoveredTitle);
    visibleTitles.forEach(t => {
      if (t.id === hoveredTitle || !onHub(t.id)) return;
      const all = sharedAll(hoveredTitle, t.id);
      if (all) connections.push({ a: hoveredTitle, b: t.id, characters: all, hub: true });
    });
  }
  if (pair && !spokes) {
    const all = sharedAll(pair.a, pair.b);
    const own = connections.find(c => c.a === pair.a && c.b === pair.b);
    if (all && own) own.characters = all;
    else if (all) connections.push({ a: pair.a, b: pair.b, characters: all });
  }
  // A selected title's ring: only its own lines, one from it to each title
  // it connects to, through the characters they share (Notion "Connections:
  // a selected title's ring, legible at first sight"); the lines among the
  // other titles are left out. Its first circle carries the labels.
  if (spokes) {
    const ft = visibleTitles.find(t => t.id === spokes.focus);
    if (ft) {
      const mine = new Map();
      ft.cast.forEach(c => { const p = primeOf(c); if (!mine.has(p)) mine.set(p, c); });
      connections = visibleTitles.filter(t => t.id !== ft.id).map(t => {
        const characters = [];
        t.cast.forEach(c => { const own = mine.get(primeOf(c)); if (own && characters.indexOf(own) === -1) characters.push(own); });
        return { a: ft.id, b: t.id, characters };
      }).filter(c => c.characters.length);
    }
  }
  // A capped ring (Notion "Connections: a capped ring", Andre, 2026-11-29):
  // the selected title draws its lines to the first circle only, the six
  // titles its cards name; the outer circles keep their cards without lines,
  // and "+N more" under the selected card draws the rest. A hovered outer
  // card still draws its own line, and a hovered or pinned person draws
  // theirs to every title, as before. `ringConns` keeps every spoke, for the
  // lead's count ("in 11 of these") and the button's.
  const ringConns = connections;
  let ringHidden = 0;
  if (spokes && !spokes.all) {
    const inner = connections.filter(c => spokes.inner.has(c.b));
    ringHidden = connections.length - inner.length;
    if (!activeChar) connections = connections.filter(c => spokes.inner.has(c.b) || c.b === focusId);
  }

  const control = lineControl;
  const curve = lineCurve;

  // Compute label point along curve at parameter t (0..1)
  function pointOnCurve(p1, p2, offset, t, lane, straight) {
    const { x1, y1, x2, y2, cx, cy } = control(p1, p2, offset, lane, straight);
    // Quadratic bezier at t
    const u = 1 - t;
    return {
      x: u*u*x1 + 2*u*t*cx + t*t*x2,
      y: u*u*y1 + 2*u*t*cy + t*t*y2,
    };
  }

  // Card rectangles, so labels can avoid sitting on a card: every card on
  // screen, dimmed ones included (a name over a faded card's text still reads
  // as clutter); a connections ring hides the rest, so only its cards count.
  // The pair view fades every other card to a ghost and its lines run across
  // them, so only its two titles count there (Andre, 2026-11-28: the pair
  // view showed no names at all, its every spot sat on a faded card).
  const cardRects = visibleTitles.filter(t => pair ? (t.id === pair.a || t.id === pair.b) : (!shownIds || shownIds.has(t.id))).map(t => positions[t.id]).filter(Boolean)
    .map(p => ({ x0: p.x - 6, y0: p.y - 6, x1: p.x + CARD_W + 6, y1: p.y + CARD_H + 6 }));
  // The lines' names (Notion "Connections: fewer labels", direction C, "Fit,
  // then +N"): for the title in focus, selected (Follow the thread, a guide,
  // a pinned character's row) or hovered (Andre, 2026-11-28: "bring names
  // back on hover with the new rules"), and the pair of two titles. A
  // selected title's ring names nothing on its spokes, its cards say who they
  // share (ringMarks) and its lead is named once under it; hovering one of
  // its cards names that card's spoke. The lines between two titles are one
  // bundle and get one place; the bundles are placed below.
  const bundles = new Map();
  const labelFocus = !!focusId && (!spokes || focusId !== spokes.focus);

  // A pinned character's thread draws itself (Notion V4 Tasks, "Micro-
  // interaction: a pinned character's thread draws itself"): each of its lit
  // segments strokes in, one after another in the order its titles are laid
  // out, about 0.8s in all. Only pinning draws (hovering lights the thread at
  // once); the class is added when the pin starts and stays while it lasts,
  // so later renders never replay it. A pin that re-lays the canvas hides the
  // lines while the cards glide (linesSettling): the canvas passes no
  // drawChar until they land, so the thread draws where it can be seen.
  // Reduce motion: the thread appears at once.
  const drawRank = new Map();
  if (drawChar && !pair) {
    const order = new Map(visibleTitles.map((t, i) => [t.id, i]));
    const segs = connections.filter(c => c.characters.some(ch => primeOf(ch) === primeOf(drawChar)))
      .sort((x, y) => Math.min(order.get(x.a) ?? 0, order.get(x.b) ?? 0) - Math.min(order.get(y.a) ?? 0, order.get(y.b) ?? 0));
    const step = segs.length > 1 ? Math.min(90, 700 / (segs.length - 1)) : 0;
    segs.forEach((c, i) => drawRank.set(c.a + '__' + c.b, Math.round(i * step)));
  }

  const hitEls = [];
  const hoverOnly = !!hoveredConnection && !focusId && !activeChar && !pair;
  // Where two bundles' areas overlap (they cross, or leave one card side by
  // side), the pointer takes the bundle whose line is nearest it, not the one
  // drawn on top (Andre, 2026-11-28: "test that in scenarios in which multiple
  // groups of connections cross near each other").
  const hoverNearest = (e, conn) => {
    const x = e.clientX, y = e.clientY;
    clearTimeout(restTimer.current);
    // Moving fast: no line yet, and one about to light lets go. Look again
    // when the pointer slows (its next move) or stops here (LINE_REST).
    if (motion.current.v > LINE_FAST) {
      if (sentHover.current) { sentHover.current = null; onHoverConnection(null); }
      restTimer.current = setTimeout(() => { motion.current.v = 0; hoverNearest({ clientX: x, clientY: y }, conn); }, LINE_REST);
      return;
    }
    let best = conn;
    const under = document.elementsFromPoint(x, y).filter(el => el.getAttribute && el.getAttribute('data-hit'));
    if (under.length > 1) {
      let bd = Infinity;
      for (const el of under) {
        const L = el.getTotalLength(), m = el.getScreenCTM();
        if (!L || !m) continue;
        const at = (l) => { const q = el.getPointAtLength(l); return Math.hypot(q.x * m.a + q.y * m.c + m.e - x, q.x * m.b + q.y * m.d + m.f - y); };
        // Coarse along the line, then finer around the closest sample.
        let bl = 0, bdl = Infinity;
        for (let k = 0; k <= 32; k++) { const d = at(L * k / 32); if (d < bdl) { bdl = d; bl = L * k / 32; } }
        for (let k = -8; k <= 8; k++) { const l = Math.min(L, Math.max(0, bl + k * L / 256)); bdl = Math.min(bdl, at(l)); }
        if (bdl < bd) { bd = bdl; best = { a: el.getAttribute('data-a'), b: el.getAttribute('data-b') }; }
      }
      best = connections.find(c => c.a === best.a && c.b === best.b) || conn;
    }
    const was = sentHover.current;
    if (was && was.a === best.a && was.b === best.b) return;
    sentHover.current = { a: best.a, b: best.b };
    onHoverConnection({ a: best.a, b: best.b, characters: sharedAll(best.a, best.b) || best.characters, x, y });
  };
  // Leaving a line for another line's area sends nothing: the line entered
  // says which bundle the pointer is on.
  const leaveLine = (e) => {
    const to = e.relatedTarget;
    if (to && to.getAttribute && to.getAttribute('data-hit')) return;
    clearTimeout(restTimer.current);
    sentHover.current = null;
    onHoverConnection(null);
  };
  // A card counts as on screen when its center is: one cut off at an edge
  // (What If…? peeking down from the lane above) drew long lines in from out
  // of view.
  const inMerged = (p) => { const cx = p.x + CARD_W / 2, cy = p.y + CARD_H / 2; return cx > merged.x0 && cx < merged.x1 && cy > merged.y0 && cy < merged.y1; };
  const lineEls = connections.map(conn => {
    const p1 = positions[conn.a], p2 = positions[conn.b];
    if (!p1 || !p2) return null;
    // Off-screen links are left to the details panel, as Release order does.
    if (merged && (!inMerged(p1) || !inMerged(p2))) return null;
    const isHovered = hoveredConnection && hoveredConnection.a === conn.a && hoveredConnection.b === conn.b;
    const isPair = pair && pair.a === conn.a && pair.b === conn.b;
    // A hovered title's lines run only to titles on screen (hubBox above): a
    // line to a title far off screen ran out of view and named nothing there;
    // Endgame lit 75, most of them leading off the edge (Notion "Connections:
    // hover lights only the lines you can follow on screen", Andre,
    // 2026-11-29; the 40px followBox it used is gone). Selection, Follow the
    // thread, the pair view, a pin and guides keep every line.
    const involvesFocus = focusId && (focusId === conn.a || focusId === conn.b);
    const anyFocus = focusId || hoveredConnection || activeChar || pair;
    // The ring's spokes: one line per title, in its first shared character's
    // color (a bundle of one line per character tangled at The Avengers' 30);
    // the spokes carry no names, the ring's cards do (ringMarks). A hovered or
    // pinned person narrows them to that person's own lines.
    // A spoke is drawn in its top-ranked character's color, the one its card
    // names (rankShared), not the first in the cast list; the spoke of a
    // hovered card fans out into one line per shared character, each in its
    // own color, and is named like any bundle (Andre, 2026-11-28: "shouldn't
    // that be various lines of different colors to indicate all the other
    // characters connecting these 2 titles").
    const spokeHovered = spokes && focusId && focusId !== spokes.focus && (conn.a === focusId || conn.b === focusId);
    const ranked = spokes ? rankShared(conn.characters, conn.a, conn.b, null, null) : null;
    // One line for a Multiverse pair and for a hovered card's line to each
    // title; in the timelines at most LINE_CAP per pair, then MORE_LINE.
    // A hovered card's line takes its own lead's color first (Hulk → The
    // Avengers is Bruce Banner's, not Tony Stark's).
    const chars = merged || conn.hub ? rankShared(conn.characters, conn.a, conn.b, conn.hub ? LEADS[conn.a] : null, null).slice(0, 1)
      : !spokes ? (capBundles && !isPair && conn.characters.length > LINE_CAP
        ? [...rankShared(conn.characters, conn.a, conn.b, activeChars, null).slice(0, LINE_CAP), MORE_LINE]
        : conn.characters)
      : activeChar ? conn.characters.filter(ch => activeChars && activeChars.some(a => primeOf(a) === primeOf(ch)))
      : spokeHovered ? ranked
      : ranked.slice(0, 1);
    const N = chars.length;

    return chars.map((ch, i) => {
      const more = ch === MORE_LINE;
      const charObj = more ? { color: 'var(--thread-merged)' } : window.CHARACTERS[ch];
      if (!charObj) return null;
      const offsetIdx = i - (N - 1) / 2;
      const offset = offsetIdx * 14;
      // A hovered character narrows everything to that character's thread, so
      // no other line stays lit while leading into a dimmed card. Otherwise the
      // pair view, a hovered line or the focused title's lines are lit.
      // A character lights its whole identity thread (hovering Captain Carter
      // lights Peggy's lines too), and only where both ends are lit cards: a
      // performer pin lights their own titles, so a line on to a title they are
      // not in stays dim. Every lit line ends in two lit cards.
      const isChar = !more && !!activeChars && activeChars.some(a => primeOf(a) === primeOf(ch))
        && (!litIds || (litIds.has(conn.a) && litIds.has(conn.b)));
      const emphasized = pair ? isPair : activeChar ? isChar : (isHovered || involvesFocus);
      const dimmed = anyFocus && !emphasized;
      const baseOpacity = dimmed ? 0.05 : (emphasized ? 1 : 0.55);
      // Every line, in every state, is LINE_W wide; lit, resting and dimmed
      // differ by opacity only (Notion "Connections: one line width
      // everywhere", which follows "Follow the thread: every line one even
      // width"). The ring's spokes no longer thicken with the characters they
      // share.
      // Zoomed out (the overview, the Multiverse's bird's-eye), a hovered
      // title's lines keep a steady 1px on screen (zoomedOut is that width in
      // canvas units): at 15% the canvas's own width drew a third of a pixel
      // (Andre, 2026-12-02: "the lines on that zoom level feel very thin";
      // then, at 1.5px, "feels a bit heavy, let's bring that down a bit").
      // The lanes on a phone draw every line 1.25 on screen, at any zoom
      // (Notion "Multiverse (Mobile) build 4/5"; screenW is that width in
      // canvas units).
      const strokeW = screenW || zoomedOut || LINE_W;
      // Zoom levels: back from the clusters, once the cards land, every line
      // draws itself in, left to right across the screen (drawAll is the
      // part of the canvas on screen), as a pinned thread does.
      // The Multiverse: a line that comes on screen (its two cards' centers in
      // view, as the time bar or a pan brings them) draws itself in rather
      // than popping up (Andre, 2026-11-30). It keeps the class while it
      // stays, so the draw plays once, when it appears.
      const drawDelay = emphasized && drawChar && primeOf(ch) === primeOf(drawChar) ? drawRank.get(conn.a + '__' + conn.b)
        : merged ? 0
        : drawAll && !dimmed ? Math.round(Math.min(400, Math.max(0, (Math.min(p1.x, p2.x) - drawAll.x0) / drawAll.w * 400))) : undefined;
      const draw = drawDelay !== undefined ? { className: 'thread-draw', pathLength: 1, style: { '--d': drawDelay + 'ms' } } : null;

      // While a card is dragged, its lines follow it frame by frame and
      // their names wait for the drop, where they are placed again.
      // Above 100%, with nothing in focus, the lines on screen are named at
      // rest (Notion "Connections: zoom levels"): restBox is the part of the
      // canvas on screen, and a bundle is named when both its cards are on
      // it (a long line from a card off screen would be named far from
      // either end).
      const onBox = (p) => p.x + CARD_W > restBox.x0 && p.x < restBox.x1 && p.y + CARD_H > restBox.y0 && p.y < restBox.y1;
      const restNamed = !!restBox && !anyFocus && onBox(p1) && onBox(p2);
      // Names: never on the Multiverse's lines (its cards carry the faces),
      // but a hovered card's lines in Title, IMDb and Rotten Tomatoes
      // (lineOrder) are named as the timelines' are: their cards show only a
      // year (Andre, 2026-12-02: "Yes").
      if ((!merged || (conn.hub && lineOrder)) && !noNames && ((emphasized && (isPair || (labelFocus && involvesFocus))) || restNamed) && !(dragId && (conn.a === dragId || conn.b === dragId))) {
        const k = conn.a + '__' + conn.b;
        let bd = bundles.get(k);
        if (!bd) { bd = { a: conn.a, b: conn.b, p1, p2, isPair, chars: [], colors: {}, off0: offset, lane0: i, rest: restNamed, hub: !!conn.hub }; bundles.set(k, bd); }
        // A pinned or hovered character's spoke is one line standing for all
        // its characters: its label names them all.
        // So is a hovered card's one line to a title, and the gray "+N more"
        // line names the characters it stands for.
        (spokes && activeChar || conn.hub || more ? conn.characters : [ch]).forEach(c => {
          if (!bd.chars.includes(c) && window.CHARACTERS[c]) { bd.chars.push(c); bd.colors[c] = window.CHARACTERS[c].color; }
        });
      }

      const line = (
        <g key={ch+i+conn.a+conn.b}>
          {/* Every lit line is a plain stroke: no halo, glow or end dots, in
              every state (a pinned character, a guide, a selected title, a
              hovered line and the pair of two titles; Notion "Connections:
              no glow on any line", 2026-11-28). */}
          <path
            d={curve(p1,p2,offset,i,isPair)}
            data-a={conn.a} data-b={conn.b} data-ch={ch} data-em={emphasized ? '1' : '0'}
            data-lane={i} data-off={offset} data-straight={isPair ? '1' : undefined}
            onClick={(e) => { e.stopPropagation(); if (onPickConnection) onPickConnection({ a: conn.a, b: conn.b }); }}
            // A resting line takes the theme's --thread-rest (quieter on the
            // light paper than on black); lit and dimmed lines keep theirs.
            style={{transition:'opacity 220ms, stroke 220ms, stroke-width 220ms', cursor: 'pointer', ...(dimmed || emphasized ? {} : { opacity: merged || more ? 'var(--thread-merged-rest)' : 'var(--thread-rest)' }), ...(draw ? draw.style : {})}}
            className={draw ? draw.className : undefined}
            pathLength={draw ? draw.pathLength : undefined}
            fill="none"
            // Gray at rest; lit, the pair's main character's color, and a
            // hovered line a little thicker.
            stroke={(merged && !emphasized) || more ? 'var(--thread-merged)' : charObj.color}
            strokeWidth={merged && isHovered ? strokeW * MERGED_HOVER : strokeW}
            opacity={baseOpacity}
            strokeLinecap="round"
            pointerEvents={zoomedOut ? 'none' : 'stroke'}
            onMouseEnter={(e)=>hoverNearest(e, conn)}
            onMouseLeave={leaveLine}
          />
        </g>
      );
      // The line's hover and click area, wider than the line, drawn over
      // every line: a bundle's lines sit up to 9 apart, and the pointer in a
      // gap between two of them found nothing (Andre, 2026-11-28). HIT_W
      // covers the gap, so a bundle reads as one band. A faded line keeps
      // only its own thin stroke, and the lit lines' areas lie on top, so
      // where bundles cross the pointer finds the one that is lit; on the
      // plain canvas, where only the hovered bundle fades the rest, every
      // line keeps its area and its place, so the pointer can move on to the
      // next bundle. It carries
      // the line's data-a/-b/-lane/-off, so a dragged card redraws it, and no
      // data-ch, so it never counts as a line.
      // Zoomed out, the lines exist only while a title is hovered: leaving it
      // for a line removed the line from under a tooltip that stayed (Andre,
      // 2026-12-02), so there they take no hover.
      if (!zoomedOut && (!dimmed || hoverOnly)) hitEls.push({ em: emphasized && !hoverOnly, el: (
        <path key={'hit_'+ch+i+conn.a+conn.b} d={curve(p1,p2,offset,i,isPair)} data-hit="1"
          data-a={conn.a} data-b={conn.b} data-lane={i} data-off={offset} data-straight={isPair ? '1' : undefined}
          fill="none" stroke="transparent" strokeWidth={HIT_W} strokeLinecap="round" pointerEvents="stroke" style={{ cursor: 'pointer' }}
          onClick={(e) => { e.stopPropagation(); if (onPickConnection) onPickConnection({ a: conn.a, b: conn.b }); }}
          onMouseEnter={(e)=>hoverNearest(e, conn)} onMouseMove={(e)=>hoverNearest(e, conn)}
          onMouseLeave={leaveLine}/>) });
      return line;
    });
  });

  // Place the bundles, biggest first, then the nearest (direction C):
  //   - neighbors (two cards side by side): up to three names stacked under
  //     the bundle, then "+N more"; the pair view and a ring's hovered card
  //     list every one, up to eight;
  //   - titles further apart: one name, "Name +N", and a longer arc with one
  //     character its name, placed last, where it fits;
  //   - never stacked on each other: a label keeps clear of every card and
  //     label; one that doesn't fit slides along its curve, then drops a
  //     level (3, 2, "Name +N"), and if it still doesn't fit its line goes
  //     unnamed (the details panel lists every connection). There is no
  //     "+K more threads" count any more (Andre, 2026-11-28: "I am still
  //     unsure what this 'x more threads' means").
  const labels = [];
  const placed = cardRects.map(r => [r.x0, r.y0, r.x1, r.y1]);
  const fits = (x0, y0, x1, y1) => !placed.some(([a0, b0, a1, b1]) => x0 < a1 + 4 && a0 < x1 + 4 && y0 < b1 + 4 && b0 < y1 + 4);
  const keep = (x0, y0, x1, y1) => placed.push([x0 - 1, y0 - 1, x1 + 1, y1 + 1]);
  // A selected title's ring: its lead is named once, under it, with how many
  // of the ring's titles share them ("Tony Stark · in 11 of these"); while a
  // character from the cast is hovered or pinned, that character instead.
  const rp = spokes && positions[spokes.focus];
  const lead = spokes && (activeChar || (LEADS[spokes.focus] || [])[0]);
  if (rp && lead && window.CHARACTERS[lead] && !(dragId && dragId === spokes.focus)) {
    const k = ringConns.filter(c => c.characters.some(ch => primeOf(ch) === primeOf(lead))).length;
    if (k) {
      const text = tr('labels.leadIn', { name: I18N.charName(lead), n: k });
      const w = labelPillWidth(text), cx = rp.x + CARD_W / 2, cy = rp.y + CARD_H + 22;
      // Placed first, so a hovered spoke's name keeps clear of it.
      keep(cx - w / 2, cy - 11, cx + w / 2, cy + 11);
      labels.push({ x: cx, y: cy, w, h: 22, color: window.CHARACTERS[lead].color, text, key: 'ring-lead' });
    }
  }
  // "+N more" / "Show fewer", under the lead's name (or the card when it has
  // none), kept clear of the names like a label.
  let ringMore = null;
  if (rp && spokes && (ringHidden || spokes.all) && onRingAll && !(dragId && dragId === spokes.focus)) {
    const text = spokes.all ? tr('labels.fewer') : tr('labels.more', { n: ringHidden });
    const w = labelPillWidth(text) + 4, cx = rp.x + CARD_W / 2;
    const top = rp.y + CARD_H + (labels.some(l => l.key === 'ring-lead') ? 41 : 10);
    keep(cx - w / 2, top, cx + w / 2, top + 24);
    ringMore = { x: cx, y: top, text, all: !!spokes.all };
  }
  const starts = new Set();
  connections.forEach(c => c.characters.forEach(ch => starts.add(c.a + '|' + primeOf(ch))));
  const T_STEPS = [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65];
  [...bundles.values()]
    .sort((x, y) => y.chars.length - x.chars.length || Math.abs(x.p1.x - x.p2.x) - Math.abs(y.p1.x - y.p2.x))
    .forEach(bd => {
      const chs = rankShared(bd.chars, bd.a, bd.b, activeChars || (bd.hub ? LEADS[bd.a] : null), starts);
      const n = chs.length;
      const sameRow = Math.abs(bd.p1.y - bd.p2.y) < CARD_H * 0.5;
      const adjacent = bd.isPair || !!spokes || (sameRow && Math.abs(bd.p1.x - bd.p2.x) < CARD_W * 1.5);
      // An arc between cards of one row hangs below them: its names start
      // under the cards, not on them.
      const floor = sameRow && !bd.isPair ? Math.max(bd.p1.y, bd.p2.y) + CARD_H + 15 : -Infinity;
      // In a ring only the hovered card's spoke is named, so it lists every
      // shared character (up to eight) before it falls back to three.
      const levels = n > 1 && adjacent ? (spokes || bd.isPair ? [Math.min(n, 8), 3, 2, 1] : [3, 2, 1]) : [1];
      // The pair view's names on a phone are drawn larger by this much, so they
      // keep their full size on screen (phonePair).
      const k = bd.isPair ? pairNames : 1;
      for (const lvl of levels) {
        const rows = lvl === 1
          ? [{ text: I18N.charName(chs[0]) + (n > 1 ? ' +' + (n - 1) : ''), color: bd.colors[chs[0]] }]
          : [...chs.slice(0, lvl).map(c => ({ text: I18N.charName(c), color: bd.colors[c] })),
             ...(n > lvl ? [{ text: tr('labels.more', { n: n - lvl }), color: null }] : [])];
        rows.forEach(r => { r.w = labelPillWidth(r.text) * k; });
        // Along the curve first; a hovered card's spoke in the ring can run
        // behind other cards, so its names may then sit under the card, or
        // above it.
        const hp = spokes && positions[focusId];
        const spots = [];
        for (const t of T_STEPS) for (const dx of [0, -24, 24]) {
          const pt = pointOnCurve(bd.p1, bd.p2, bd.off0, t, bd.lane0, bd.isPair);
          spots.push([pt.x + dx, Math.max(pt.y, floor)]);
        }
        // The pair view's stack hangs just under its lines first, so no
        // name sits on one.
        if (bd.isPair) [0.58, 0.5, 0.42].forEach(t => {
          const pt = pointOnCurve(bd.p1, bd.p2, bd.off0, t, bd.lane0, bd.isPair);
          spots.unshift([pt.x, pt.y + 22 * k + Math.abs(bd.off0) / 2]);
        });
        if (hp) {
          spots.push([hp.x + CARD_W / 2, hp.y + CARD_H + 22]);
          spots.push([hp.x + CARD_W / 2, hp.y - 22 - (rows.length - 1) * 27]);
        }
        for (const [cx, cy] of spots) {
          const rects = rows.map((r, i) => [cx - r.w / 2, cy - 11 * k + i * 27 * k, cx + r.w / 2, cy + 11 * k + i * 27 * k]);
          if (rects.every(r => fits(...r))) {
            rects.forEach(r => keep(...r));
            rows.forEach((r, i) => labels.push({ x: cx, y: cy + i * 27 * k, w: r.w, h: 22 * k, k, color: r.color, text: r.text, key: bd.a + '__' + bd.b + '__' + i, rest: bd.rest }));
            return;
          }
        }
      }
    });

  // A count ("+4 more") is the same pill in the border's
  // gray, with no dot, its text centered.
  // A pill drawn larger (the pair view's names on a phone) is the same pill,
  // scaled about its center.
  const labelEls = labels.map(({ k = 1, ...l }) => { if (k !== 1) { l.w /= k; l.h /= k; } return (
    <g key={'lbl_' + l.key} data-label={l.color ? 'name' : 'count'} className={l.rest ? S.REST_NAME : undefined} style={{pointerEvents:'none'}}
      transform={k !== 1 ? `translate(${l.x} ${l.y}) scale(${k}) translate(${-l.x} ${-l.y})` : undefined}>
      <rect x={l.x - l.w/2} y={l.y - l.h/2 + 2} width={l.w} height={l.h} rx={l.h/2} fill="#000" opacity="0.45"/>
      <rect x={l.x - l.w/2} y={l.y - l.h/2} width={l.w} height={l.h} rx={l.h/2}
        style={{ fill: 'var(--background)', ...(l.color ? {} : { stroke: 'var(--border)' }) }} stroke={l.color || undefined} strokeWidth="1.2" opacity="0.97"/>
      {l.color && <circle cx={l.x - l.w/2 + 11} cy={l.y} r={3.5} fill={l.color}/>}
      {/* The canvas's art size for a line of metadata (src/index.css). */}
      <text className="text-card-meta" x={l.color ? l.x - l.w/2 + 20 : l.x} textAnchor={l.color ? undefined : 'middle'} y={l.y + 3.6} fontWeight="500" style={{ fill: 'var(--foreground)', fontFamily: 'var(--font-sans)' }}>{l.text}</text>
    </g>
  ); });
  // The characters' names come first (Andre, 2026-12-14: "The character
  // names should take precedent over the other 'ever green' items"): the
  // canvas's own labels (a Phase or row pill, a lane's name, its notes such
  // as "Earth-828 begins" with their dashed line and dot, a year gap, a
  // visit mark, a turning point, an era's name) fade while a name sits on
  // them, in every order, and come back when it moves. Checked after each
  // render, from where both are on screen: the camera's moves render too.
  useLayoutEffect(() => {
    const root = labelsRef.current;
    const marked = [...document.querySelectorAll('[data-under-names]')];
    const boxes = root ? [...root.querySelectorAll('g[data-label]')].map(g => g.getBoundingClientRect()).filter(r => r.width) : [];
    if (!boxes.length) { marked.forEach(el => { delete el.dataset.underNames; }); return; }
    const hit = (r) => boxes.some(b => r.left < b.right + 4 && b.left < r.right + 4 && r.top < b.bottom + 4 && b.top < r.bottom + 4);
    const under = new Set();
    document.querySelectorAll(UNDER_NAMES).forEach(el => {
      const r = el.getBoundingClientRect();
      if (!r.width || !hit(r)) return;
      under.add(el);
      // A lane's start is one marker: its note, dashed line and dot go together.
      const m = /^begins-l-(.+)$/.exec(el.getAttribute('data-path') || '');
      if (m) document.querySelectorAll(`[data-path="begins-${m[1]}"], [data-path="begins-dot-${m[1]}"]`).forEach(x => under.add(x));
    });
    marked.forEach(el => { if (!under.has(el)) delete el.dataset.underNames; });
    under.forEach(el => { el.dataset.underNames = '1'; });
  });

  return (
    <>
    {routeEl}
    <svg ref={threadsRef} className={S.THREADS} style={{position:'absolute', top:0, left:0, width:'100%', height:'100%', pointerEvents:'none', overflow:'visible'}}>
      {lineEls}
      {hitEls.filter(h => !h.em).map(h => h.el)}
      {hitEls.filter(h => h.em).map(h => h.el)}
      {!zoomedOut && <style>{`.connection-layer path { pointer-events: stroke; }`}</style>}
    </svg>
    {/* Labels above the cards (z-index: shell.tsx), so none hides behind one. */}
    <svg ref={labelsRef} className={S.LABELS} style={{position:'absolute', top:0, left:0, width:'100%', height:'100%', pointerEvents:'none', overflow:'visible'}}>
      {/* Each label keeps its own opacity transition, so it fades out and back. */}
      <style>{'[data-under-names] { opacity: 0 !important; pointer-events: none !important; }'}</style>
      {labelEls}
    </svg>
    {ringMore && (
      <div className={S.RING_MORE} style={{ left: ringMore.x, top: ringMore.y }}>
        {/* Its own press and click: the canvas behind pans on a press and
            clears the selection on a click. */}
        <Button variant="outline" size="xs" aria-expanded={ringMore.all}
          onMouseDown={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); onRingAll(!ringMore.all); }}>{ringMore.text}</Button>
      </div>
    )}
    </>
  );
}

// Display preferences (V3-SPEC D6): device-scoped, localStorage only, not tied to
// the account and not cleared on sign-out. Saves the mobile view mode, the
// desktop view (Spatial or List), the sort mode and the order direction. Filters, search and the
// spatial camera deliberately start fresh each visit, so nobody returns to a
// silently filtered catalog. Nothing is written until the visitor changes one of
// these, so first visits keep following the defaults below. Missing, malformed or
// unknown values fall back to those defaults.
const PREFS_KEY = 'mcu.prefs.v1';
// Set once the Multiverse's bird's-eye intro has played this session.
const INTRO_KEY = 'mcu.multiverse.intro';
// The landing this page load plays (Notion "Motion pass"; App, "The
// landing"), decided once as the app mounts, null until then: 'intro' (the
// bird's-eye builds, then the glide; playIntro sets it), 'build' (a canvas
// builds where it lands, no camera: phones), 'nav' (the header and the
// bottom panel slide in over a list that is simply there, and a link or the
// tour) or 'none' (Reduce motion, automated browsers). Every page load plays
// it, a returning visit and a reload too (Andre, 2026-12-13). `started` is
// set once the posters it shows have loaded (a build waits for them under
// the startup screen); `queue` holds what waits for that moment.
const LANDING = { mode: null, t0: 0, started: false, queue: [], reveal: () => {}, done: () => {}, sharpen: () => {} };
// When the bird's-eye has fully built, from the landing's start: the Nexus
// badges, the last of its one-after-another fades, are in (index.css,
// intro-build). The hold counts from here, so the whole view rests.
const introBuilt = () => 1900 + window.MCU_MOTION.ms.base;
// The bird's-eye draws every poster about 15px wide, but the browser picks a
// file by the card's own width (168px) and can't see the zoom, so the home
// page downloaded 3 to 5.6 MB of full posters for it (site audit, 2026-12-26).
// They load small instead. `sharpen(view)` asks for the full ones: at once for
// the cards the camera is heading to, for the rest as they come near.
const farPosters = (vp: HTMLElement) => {
  const imgs = (Array.from(vp.querySelectorAll('.canvas .card img.poster-img[srcset]')) as HTMLImageElement[]).filter(img => !img.complete);
  imgs.forEach(img => { img.sizes = '46px'; });
  let done = !imgs.length;
  return (near: (card: HTMLElement) => boolean) => {
    if (done) return;
    done = true;
    const full = (img: HTMLImageElement) => { if (img.isConnected) img.sizes = 'auto, 342px'; };
    const rest = imgs.filter(img => { const card = img.closest('.card') as HTMLElement | null; if (card && near(card)) { full(img); return false; } return true; });
    // Once the camera has landed: before that, every card is still on screen.
    setTimeout(() => {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); full(e.target as HTMLImageElement); } }), { root: vp, rootMargin: '50%' });
      rest.forEach(img => { if (img.isConnected) io.observe(img); });
    }, ZOOM_GLIDE_MS + 200);
  };
};
const onLanding = (fn) => { if (LANDING.started) fn(); else LANDING.queue.push(fn); };
// The era dividers and the shaded era stripes stay away through a
// bird's-eye (eras-quiet) and come in once the camera has zoomed in: the
// dividers draw down from the top, left to right, 80ms apart, as the
// stripes fade in (Andre, 2026-12-13: "The divider lines and stripped
// backgrounds … should only animate once the timeline is fully zoomed
// in"). Once only: nothing happens without eras-quiet.
const erasIn = () => {
  const root = document.documentElement, M = window.MCU_MOTION;
  if (!root.classList.contains('eras-quiet')) return;
  const lines = Array.from(document.querySelectorAll<HTMLElement>('.era-line'))
    .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
  lines.forEach((el, i) => el.style.setProperty('--line-d', i * 80 + 'ms'));
  root.classList.remove('eras-quiet');
  root.classList.add('eras-in');
  setTimeout(() => {
    root.classList.remove('eras-in');
    lines.forEach((el) => el.style.removeProperty('--line-d'));
  }, Math.max(M.ms.slow, M.ms.draw + Math.max(0, lines.length - 1) * 80) + 60);
};
const PREFS_VERSION = 1;
// 'grid' (the phone's old Grid) is read as the List, for saved links.
const VIEW_MODE_VALUES = ['list', 'spatial'];
const DESKTOP_VIEW_VALUES = ['spatial', 'list'];

// The order the app opens in: the Multiverse, Story order's lanes, on desktop
// (Realities Round 8, Andre, 2026-11-30: "Make it what Connections opens on")
// and on phones (Andre, 2026-12-07: "Let's make Multiverse the default view on
// mobile. Right now it seems like we are landing on Release order"). A saved
// choice, or an address with a sort, still wins.
const defaultSort = () => 'chrono';
// Whether an address is about a title, a guide or a character.
const linkedThing = (u) => !!(u.title || u.guide || u.char || u.outside);

function readDisplayPrefs() {
  // Phones open on Connections, the Multiverse's canvas, as desktop does
  // (Andre, 2026-12-07). A returning visitor's view still wins: the saved one,
  // or, with none saved, Titles, where phones opened until now.
  const prefs = { viewMode: window.MCU_RETURNING ? 'list' : 'spatial', desktopView: 'spatial', sort: defaultSort(), sortDir: DEFAULT_SORT_DIR[defaultSort()], guidesPage: false };
  let parsed = null;
  try {
    parsed = JSON.parse(window.localStorage.getItem(PREFS_KEY) || 'null');
  } catch (e) {
    return prefs; // Storage disabled, or not valid JSON.
  }
  if (!parsed || typeof parsed !== 'object' || parsed.version !== PREFS_VERSION) {
    // A first visit on a phone opens on Connections, the map (Notion "First
    // visit", Andre 2026-11-27: "On Connections"; the default above). The
    // welcome's first visit saves it, so a reload or the next visit opens
    // where this one did. A shared link never reaches here (it takes the
    // address's view).
    if (window.MCU_WELCOME) writeDisplayPrefs(prefs);
    return prefs;
  }
  if (VIEW_MODE_VALUES.indexOf(parsed.viewMode) !== -1) prefs.viewMode = parsed.viewMode;
  if (DESKTOP_VIEW_VALUES.indexOf(parsed.desktopView) !== -1) prefs.desktopView = parsed.desktopView;
  if (Object.prototype.hasOwnProperty.call(DEFAULT_SORT_DIR, parsed.sort)) {
    prefs.sort = parsed.sort;
    prefs.sortDir = parsed.sortDir === 'asc' || parsed.sortDir === 'desc' ? parsed.sortDir : DEFAULT_SORT_DIR[parsed.sort];
  }
  prefs.guidesPage = parsed.guidesPage === true && prefs.desktopView === 'list';
  return prefs;
}

// Public exploration state in the address, so a view can be bookmarked or
// shared: the open title, a pinned character, the view, sort, order and the
// catalogue filters. Never the collection filter (it means something different
// to whoever opens the link), the search text, the language or anything from
// the account. The names avoid code / state / error, which the sign-in
// redirect uses (account.jsx stripAuthParams).
const URL_KEYS = ['view', 'sort', 'order', 'phase', 'type', 'budget', 'release', 'reality', 'title', 'char', 'guide', 'explore', 'line'];
function readURLState() {
  const out = { any: false };
  let q;
  // The thing a link is about is in the path since Findability 3
  // (/guides/<id>, /titles/<id>, /characters/<id>); stateParams puts it back
  // under its key, so everything below reads one query, as before.
  try { q = stateParams(window.location.pathname, window.location.search); } catch (e) { return out; }
  out.any = URL_KEYS.some(k => q.has(k));
  const v = q.get('view'); if (v === 'grid') out.view = 'list'; else if (VIEW_MODE_VALUES.indexOf(v) !== -1 || v === 'guides') out.view = v;
  const s = q.get('sort'); if (Object.prototype.hasOwnProperty.call(DEFAULT_SORT_DIR, s)) out.sort = s;
  const o = q.get('order'); if (o === 'asc' || o === 'desc') out.order = o;
  // One phase or several (phase=3, phase=2,3), kept in order without repeats.
  // With at most one era after them (phase=e3, phase=2,3,e2), as Filters'
  // era menu writes it: a reload kept the phases and dropped the era.
  const ph = q.get('phase'); if (/^([1-7]|e\d)(,([1-7]|e\d))*$/.test(ph || '')) {
    const toks = ph.split(','), era = toks.find(x => x[0] === 'e' && +x.slice(1) < STORY_ERAS.length);
    const next = [...new Set(toks.filter(x => x[0] !== 'e'))].sort().concat(era ? [era] : []);
    if (next.length) out.phase = next.join(',');
  }
  const ty = q.get('type'); if (ty === 'film' || ty === 'series' || ty === 'special' || ty === 'short') out.type = ty;
  const b = q.get('budget'); if (['low', 'mid', 'high', 'mega'].indexOf(b) !== -1) out.budget = b;
  const rl = q.get('release'); if (rl === 'released' || rl === 'coming') out.release = rl;
  // One reality or several (reality=tva,828), as Filters' Where section sets.
  const re = (q.get('reality') || '').split(',').filter(k => LANES.indexOf(k) !== -1);
  if (re.length) out.reality = [...new Set(re)].sort().join(',');
  // reality=none: every reality turned off in the count pill's menu, which
  // shares this state (Notion "The count pill's reality menu doesn't update
  // the address", 2026-12-02).
  else if (q.get('reality') === 'none') out.reality = 'none';
  const t = q.get('title'); if (t && window.TITLES.some(x => x.id === t)) out.title = t;
  const c = q.get('char'); if (c && window.CHARACTERS && window.CHARACTERS[c]) out.char = c;
  // A film or series made outside the MCU, or a person in one, at the same
  // addresses (Notion "Films outside the MCU", build 2).
  if (!out.title && t && isOutside('work', t)) out.outside = { kind: 'work', id: t };
  else if (!out.char && !out.title && c && isOutside('char', c)) out.outside = { kind: 'char', id: c };
  // A studio line's thread (Notion "a studio line's thread has an address of
  // its own"): ?line=fox-x-men, on the path of what it was opened from
  // (/titles/deadpool-3?line=fox-x-men), so Back to details still works.
  const ln = q.get('line');
  if (ln && isOutside('line', ln)) {
    const from = out.title ? { kind: 'mcu', id: out.title } : out.outside || (out.char ? { kind: 'char', id: out.char } : null);
    out.outside = { kind: 'line', id: ln, from };
    delete out.title; delete out.char;
  }
  const g = q.get('guide'); if (g && (window.GUIDES || []).some(x => x.id === g)) out.guide = g;
  // A page within Guides (Notion "A multiverse explainer guide"): Collections
  // or an explainer, at /guides/<id> as a guide is, or the page of all the
  // Explainers, at /explainers; on the Guides tab.
  else if (g && (g === 'collections' || g === 'explainers' || (window.MCU_EXPLAINERS || []).some(x => x.id === g))) { out.guidesSub = g; out.view = 'guides'; }
  // ?title=…&explore=thread opens that title's Follow the thread (Notion
  // "Link straight to a title's Follow the thread view"); only with a title.
  if (out.title && q.get('explore') === 'thread') out.explore = 'thread';
  return out;
}

// Whether the page at this address is one the second download holds: an
// Explainer, or a work, person or studio line outside the MCU. By what it
// isn't, since the names themselves are in that download: a mistyped address
// waits too, and then gets the wrong-address message. A link to the Explainers
// shelf waits so it can scroll there.
function needsLater() {
  if (window.location.hash === '#explainers') return true;
  let q;
  try { q = stateParams(window.location.pathname, window.location.search); } catch (e) { return false; }
  const t = q.get('title'), c = q.get('char'), g = q.get('guide');
  return q.has('line') || !!(t && !window.TITLES.some(x => x.id === t)) || !!(c && !window.CHARACTERS[c])
    || !!(g && g !== 'collections' && !(window.GUIDES || []).some(x => x.id === g));
}

// Writes the given state into the address without adding a history entry.
// history.state is passed through untouched: it carries the phone sheets'
// token (mobile.jsx sheetHistory), and replacing it would break their Back.
// MCU_stateParams: an address's state as one query, in either language (the
// QA checks read the open guide or title with it; Notion "Findability 6").
Object.assign(window, { MCU_phaseMatches: phaseMatches, MCU_whenLabel: whenLabel, MCU_filterMatches: filterMatches, MCU_stateParams: stateParams });

// The language addresses are written in: the one on screen.
function addressLang() {
  return window.MCU_I18N && window.MCU_I18N.lang === 'pt-BR' ? 'pt-BR' : 'en';
}

// Choosing another language moves the address to that language's version of
// the same page (/titles/iron-man ↔ /pt/titulos/homem-de-ferro), keeping the
// query and history.state, without a new history entry.
function rewriteAddressLang() {
  try {
    const url = new URL(window.location.href);
    const { pathname, search } = addressFor(stateParams(url.pathname, url.search), addressLang());
    const query = search.toString().replace(/%2C/gi, ',');
    const next = pathname + (query ? '?' + query : '') + url.hash;
    if (next !== url.pathname + url.search + url.hash) window.history.replaceState(window.history.state, '', next);
  } catch (e) { /* an out-of-date address is not worth a crash */ }
}
if (window.MCU_I18N && window.MCU_I18N.subscribe) window.MCU_I18N.subscribe(rewriteAddressLang);

/** What counts as the visitor doing something, for the address (Findability 20). */
const ADDRESS_THAW_EVENTS = ['pointerdown', 'touchstart', 'keydown'];

// keepPath (Findability 20): while set, a write that would move the address
// to another path is dropped, and one that keeps the path goes through.
function writeURLState(params, keepPath = null) {
  try {
    const url = new URL(window.location.href);
    const q = stateParams(url.pathname, url.search);
    URL_KEYS.forEach(k => q.delete(k));
    Object.keys(params).forEach(k => q.set(k, params[k]));
    // The open title, else the guide, else the pinned character becomes the
    // path (src/share-card/addresses.ts); the rest stays in the query.
    // In the language on screen: /titles/iron-man or /pt/titulos/homem-de-ferro
    // (Notion "Findability 6").
    const { pathname, search } = addressFor(q, addressLang());
    // Phases stay readable in the address: phase=2,3, not phase=2%2C3.
    const query = search.toString().replace(/%2C/gi, ',');
    const next = pathname + (query ? '?' + query : '') + url.hash;
    const now = window.location.pathname + window.location.search + window.location.hash;
    if (keepPath && pathname !== keepPath) return;
    if (next !== now) window.history.replaceState(window.history.state, '', next);
  } catch (e) { /* an out-of-date address is not worth a crash */ }
}

function writeDisplayPrefs(prefs) {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify({ version: PREFS_VERSION, ...prefs }));
  } catch (e) { /* Quota or disabled storage: the choice lasts for this visit only. */ }
}

function App() {
  // Re-render the whole tree when the language changes.
  const { lang } = window.useI18n();
  const [urlAtLoad] = useState(readURLState);
  // A shared address opens what it says, and what it leaves out takes the
  // app's defaults rather than this device's saved ones, so the link looks the
  // same to everyone. An address with none of our keys uses the saved prefs.
  const [initialPrefs] = useState(() => {
    if (!urlAtLoad.any) return readDisplayPrefs();
    // On a phone a link to a title, a guide or a character opens on Titles,
    // as it always has (the guide's page is there); any other link opens on
    // Connections, the default. urlParams below writes the view to match.
    const p = { viewMode: linkedThing(urlAtLoad) ? 'list' : 'spatial', desktopView: 'spatial', sort: defaultSort(), sortDir: DEFAULT_SORT_DIR[defaultSort()], guidesPage: urlAtLoad.view === 'guides' };
    if (urlAtLoad.view) {
      const v = urlAtLoad.view === 'guides' ? 'list' : urlAtLoad.view;
      p.viewMode = v; p.desktopView = v;
    }
    if (urlAtLoad.sort) { p.sort = urlAtLoad.sort; p.sortDir = DEFAULT_SORT_DIR[urlAtLoad.sort]; }
    if (urlAtLoad.order) p.sortDir = urlAtLoad.order;
    return p;
  });
  const [sort, setSort] = useState(initialPrefs.sort);
  const [sortDir, setSortDir] = useState(initialPrefs.sortDir);
  const changeSort = (v) => { if (v === sort) return; setSort(v); setSortDir(DEFAULT_SORT_DIR[v] || 'asc'); };
  // Another order, then back to the Multiverse, plays its intro again.
  useEffect(() => { if (sort !== 'chrono') { try { sessionStorage.removeItem(INTRO_KEY); } catch (e) { /* storage off */ } } }, [sort]);
  const [phaseFilter, setPhaseFilter] = useState(urlAtLoad.phase || 'all');
  const [typeFilter, setTypeFilter] = useState(urlAtLoad.type || 'all');
  const [budgetFilter, setBudgetFilter] = useState(urlAtLoad.budget || 'all');
  const [releaseFilter, setReleaseFilter] = useState(urlAtLoad.release || 'all');
  const [realityFilter, setRealityFilter] = useState(urlAtLoad.reality || 'all');
  const [collectionFilter, setCollectionFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [mediaReady, setMediaReady] = useState(!!window.MEDIA);
  const { states: collectionStates, statusOf, ready: collectionReady, settled: collectionSettled } = window.useCollection();
  // The latest statusOf, for code that runs after a delay.
  const statusOfRef = useRef(statusOf);
  statusOfRef.current = statusOf;

  useEffect(() => { setMediaReady(true); }, []);
  const device = useDevice();
  const isTouch = device !== 'desktop';
  // Phone layout, or a wide screen that can still be touched.
  const touchPan = isTouch || HAS_TOUCH;
  // Mobile opens in List unless the visitor chose another view before. Desktop
  // has its own choice (Spatial by default, or List) so the two never fight.
  const [viewMode, setViewMode] = useState(initialPrefs.viewMode);
  const [desktopView, setDesktopView] = useState(initialPrefs.desktopView);
  // Desktop sections (Notion "Desktop: navigation for Explore, My list and
  // Guides"): Explore is the Spatial canvas, My list the List, and Guides
  // either the gallery of guides (guidesPage) or the open guide's own list.
  // Connections and Titles share one sort, one set of filters and one status
  // filter (Andre, 2026-11-16): what is applied in one stays applied in the
  // other, since both show the same catalog.
  const [guidesPage, setGuidesPage] = useState(!!initialPrefs.guidesPage);
  const prefsLoaded = useRef(false);
  useEffect(() => {
    if (!prefsLoaded.current) { prefsLoaded.current = true; return; }
    writeDisplayPrefs({ viewMode, desktopView, sort, sortDir, guidesPage });
  }, [viewMode, desktopView, sort, sortDir, guidesPage]);
  const [drawerId, setDrawerId] = useState(null);
  const drawerIdRef = useRef(null);
  drawerIdRef.current = drawerId;
  // Desktop (Notion "Findability 18"): the drawer can hold a guide or a
  // character instead of a title, { kind: 'guide' | 'char', id }. A title
  // opened from it takes the drawer over; closing the drawer closes both.
  const [drawerSubject, setDrawerSubject] = useState(null);
  const drawerSubjectRef = useRef(null);
  drawerSubjectRef.current = drawerSubject;
  useEffect(() => { if (drawerId) setDrawerSubject(null); }, [drawerId]);
  // Phones: an outside work, person or studio line in its own sheet
  // (outside-panel.tsx), or null. Desktop keeps it in drawerSubject.
  const [outsideSheet, setOutsideSheet] = useState(null);
  useEffect(() => { if (drawerId) setOutsideSheet(null); }, [drawerId]);
  // Phones (Findability 18): the guide's dock or the Character card unfolded
  // into its sheet ('guide' | 'char'), or null.
  const [phoneFold, setPhoneFold] = useState(null);
  // Where the Explainer on screen was opened from (MCU_openExplainer), for Back.
  const explainerFromRef = useRef(null);
  const [sheet, setSheet] = useState(null);
  // Phones, V6: the count pill opens Filters at Where ('where'); the header's
  // Filters button opens it at the top (null).
  const [filtersAt, setFiltersAt] = useState(null);
  // Desktop About dialog (phones use the 'about' sheet).
  const [aboutOpen, setAboutOpen] = useState(false);
  // Settings: a panel on desktop, a sheet on phones (sheet === 'settings').
  const [settingsOpen, setSettingsOpen] = useState(false);
  // The list of keyboard shortcuts (? opens it; src/app/shortcuts.tsx).
  const [keysOpen, setKeysOpen] = useState(false);
  // Settings stays on screen while it slides away (settingsShown), and the
  // details drawer waits for it, so closing Settings onto a title reads as one
  // move: Settings out, then the details in.
  const [settingsShown, setSettingsShown] = useState(false);
  useEffect(() => { if (settingsOpen) setSettingsShown(true); }, [settingsOpen]);
  // First visit: the same About content as a one-time welcome (about.jsx).
  const [welcome, setWelcome] = useState(() => !!window.MCU_WELCOME);
  // The page was opened at an address nothing answers: no such path, or a
  // title, guide or character that isn't here.
  const [lost, setLost] = useState(() => {
    const p = window.location.pathname;
    return !isKnownPath(p) || (!!parseThingPath(p) && !['title', 'char', 'outside', 'guide', 'guidesSub'].some(k => urlAtLoad[k]));
  });
  // The tour, off since 2026-12-26 (TOUR_ON): steps 1…5, then 'finish' (see
  // the first visit's tour below).
  const [tour, setTour] = useState(null);
  // Whether the last step change came from the visitor doing the step (a
  // drag, a tap on Iron Man) rather than Next, Back or a dash.
  const [tourByAction, setTourByAction] = useState(false);
  // The title tapped on step 2: its details open once step 2 has gone.
  const tourPickRef = useRef(null);
  const tourStep = typeof tour === 'number' ? tour : null;
  // After the tour, the phone's Guides tip waits (see the tour below).
  const [tourHoldsTabs, setTourHoldsTabs] = useState(false);
  // "What have you seen?" (picker.jsx): from the welcome, the account menu or
  // sheet, and the Seen tab's empty state. It replaces whatever layer opened it.
  const [pickerOpen, setPickerOpen] = useState(false);
  const openPicker = () => { setWelcome(false); setAboutOpen(false); setSheet(null); setPickerOpen(true); };
  window.MCU_openPicker = openPicker;
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredTitle, setHoveredTitle] = useState(null);
  // Follow the thread or a character's trail (E 4/5), shown in place of the
  // details; declared here because the canvas layout reads it.
  const [explore, setExplore] = useState(null);
  const [hoveredCharacter, setHoveredCharacter] = useState(null);
  const [hoveredConnection, setHoveredConnection] = useState(null);
  // The capped ring drawn in full ("+N more"); a new selection starts capped.
  const [ringAll, setRingAll] = useState(false);
  // A clicked connection: its two titles are brought side by side.
  const [pair, setPair] = useState(null);
  const [highlightedChar, setHighlightedChar] = useState(null);
  // A pin is either one portrayal or a performer. The performer form covers
  // that actor's own characters and nothing else, so exact portrayal still
  // holds: their titles are the titles they are actually in. `highlightedChar`
  // stays a real character id either way (the representative one), because
  // colour, photo and name are looked up through window.CHARACTERS.
  const [pinnedActor, setPinnedActor] = useState(null);
  // An open guide (guides.js, guides-ui.jsx): a curated path through the
  // catalogue. It works like a pinned character (narrows the flat views,
  // dims the rest of the canvas, steps through its stops) but in its own
  // order, with optional stops behind a switch. One of the two at a time.
  const [guideId, setGuideId] = useState(() => readURLState().guide || null);
  // The page within Guides: 'collections', 'explainers', an explainer's id, or null for the
  // Guides page itself (Notion "A multiverse explainer guide").
  const [guidesSub, setGuidesSub] = useState(() => readURLState().guidesSub || null);
  // A folded sheet closes when what it shows goes away.
  useEffect(() => {
    if ((phoneFold === 'guide' && !guideId) || (phoneFold === 'char' && (!highlightedChar || guideId))) setPhoneFold(null);
  }, [phoneFold, guideId, highlightedChar]);
  const [guideOptional, setGuideOptional] = useState(false);
  const guideOptionalById = useRef({});
  const guide = useMemo(() => (guideId && window.MCU_GUIDE ? window.MCU_GUIDE.get(guideId) : null), [guideId]);
  // Read by the details' "Part of" section (guides-ui.jsx), which starts
  // closed while a guide is open. Set during render, before the details render.
  window.MCU_activeGuideId = guideId;
  // Skipped stops (guides-ui.jsx) leave the guide's path: the stepper, Up
  // next and the Spatial route all read guideStepTitles, which leaves them out
  // unless they were seen anyway.
  const skipsVersion = window.useGuideSkips();
  const guideStepTitles = useMemo(() => (guide ? window.MCU_GUIDE.stops(guide, guideOptional)
    .filter(st => !window.MCU_GUIDE.skippedNow(guide, st.id, (id) => collectionStates[id] || 'none'))
    .map(st => st.title) : []), [guide, guideOptional, skipsVersion, collectionStates]);
  // The guide's titles on the canvas (its stops and, for an event guide, the
  // destination): the rest dim, nothing moves. A guide only ever shows its
  // own titles; closing it brings back everything.
  // Number badges for the canvas: a check once seen, the stop's number (or +
  // for optional), an arrow for an event guide's destination.
  const guideBadges = useMemo(() => {
    if (!guide) return null;
    const m = {};
    window.MCU_GUIDE.stops(guide, guideOptional).forEach(st => {
      const seen = collectionStates[st.id] === 'seen';
      if (!seen && window.MCU_GUIDE.isSkipped(guide, st.id)) {
        m[st.id] = { text: '–', cls: `skip${st.optional ? ' o' : ''}`, label: st.optional ? tr('guide.optSkippedAria') : tr('guide.stopSkippedAria', { i: st.n }) };
        return;
      }
      m[st.id] = {
        text: seen ? '✓' : st.optional ? '+' : String(st.n),
        cls: `${seen ? 'done' : ''}${st.optional ? ' o' : ''}`,
        label: st.optional ? tr(seen ? 'guide.optSeenAria' : 'guide.optAria') : tr(seen ? 'guide.stopSeenAria' : 'guide.stopAria', { i: st.n }),
      };
    });
    // The destination's mark is a flag, the route's end (Notion "Where it
    // leads: join the destination to the last stop", canvas A · v1 with
    // Andre's flag, 2026-12-03): the → read as if there were more to its
    // right. CardMark draws it for cls dest; the text stays empty.
    if (guide.target) m[guide.target] = { text: '', cls: 'dest', label: tr('guide.dest') };
    return m;
  }, [guide, guideOptional, collectionStates, lang, skipsVersion]);
  // Finishing a guide's essential stops while it is open bursts green
  // confetti, every time it becomes complete (like the phase milestones), by
  // marking the last stop seen or skipping it. Opening a guide that is already
  // complete does not, and reduced motion gets none.
  const guideWasComplete = useRef(null);
  useEffect(() => {
    if (!guide || !collectionReady) { guideWasComplete.current = null; return; }
    const complete = window.MCU_GUIDE.progress(guide, statusOf).complete;
    const prev = guideWasComplete.current;
    guideWasComplete.current = { id: guide.id, complete };
    if (!complete || !prev || prev.id !== guide.id || prev.complete) return;
    // A finished guide is not reopened on the next visit.
    window.MCU_GUIDE.forget(guide.id);
    window.burstConfetti(['var(--seen)', '#7cc46f', '#3d8a4a', '#b6e3a8', '#ffffff']);
  }, [guide, collectionStates, collectionReady, skipsVersion]);
  // Seen wins: a skipped stop that has been marked seen since is no longer
  // skipped (in any guide).
  useEffect(() => {
    if (collectionReady && window.MCU_GUIDE) window.MCU_GUIDE.dropSeenSkips((id) => collectionStates[id] || 'none');
  }, [collectionStates, collectionReady]);
  // Skip and Unskip on the canvas: released, unseen stops can be skipped; a
  // skipped one offers Unskip and dims everything but that button.
  const guideSkipInfo = useMemo(() => {
    if (!guide) return null;
    const statusNow = (id) => collectionStates[id] || 'none';
    const m = {};
    window.MCU_GUIDE.stops(guide, guideOptional).forEach(st => {
      if (window.MCU_GUIDE.skippedNow(guide, st.id, statusNow)) m[st.id] = { state: 'skipped', stop: st };
      else if (statusNow(st.id) !== 'seen' && window.MCU_isReleased(st.title)) m[st.id] = { state: 'can', stop: st };
    });
    return m;
  }, [guide, guideOptional, collectionStates, skipsVersion]);
  // After Skip or Unskip on the canvas: say so, and, for keyboard users, put
  // focus on the button that replaced the one pressed.
  const onCanvasSkip = (stop, on) => {
    const viaKeys = document.activeElement && document.activeElement.closest && document.activeElement.closest('.g-skipctl');
    setHomeAnnounce('');
    setTimeout(() => setHomeAnnounce(tr(on ? 'guide.skippedSaid' : 'guide.unskippedSaid', { title: I18N.titleName(stop.title) })), 50);
    if (viaKeys) requestAnimationFrame(() => requestAnimationFrame(() => {
      const el = document.querySelector(`[data-id="${stop.id}"] .g-skipctl button, .m-focuspop .g-skipctl button`);
      if (el) el.focus();
    }));
  };
  // The guide's titles stay lit on the canvas; a skipped stop dims like a
  // title outside the guide (its badge, a dash, says why), except its Unskip.
  const guideIds = useMemo(() => {
    if (!guide) return null;
    const set = new Set(guideStepTitles.map(t => t.id));
    if (guide.target) set.add(guide.target);
    return set;
  }, [guide, guideStepTitles]);
  // Characters an actor plays, catalogue-wide and busiest first. Read from
  // TITLES, not the filtered set, since a pin is what narrows that.
  const performers = useMemo(() => {
    const seen = {};
    window.TITLES.forEach(t => t.cast.forEach(c => { seen[c] = (seen[c] || 0) + 1; }));
    // Keyed per title, not per character, because a part can change hands:
    // Rhodes is Terrence Howard in Iron Man and Don Cheadle after it, so each
    // performer gets the titles they were actually credited in.
    const byActor = {};
    window.TITLES.forEach(t => t.cast.forEach(id => {
      if (!window.CHARACTERS[id]) return;
      const name = window.MCU_credit(t, id);
      const p = byActor[name] || (byActor[name] = { chars: [], titles: new Set() });
      if (p.chars.indexOf(id) === -1) p.chars.push(id);
      p.titles.add(t.id);
    }));
    // Busiest role first; on a tie the through-line identity leads, so the
    // banner's photo and colour come from the recognisable one (Jonathan
    // Majors' three roles are one title each, and Kang should head them).
    const rank = id => (window.CHARACTERS[id].prime ? 1 : 0);
    Object.values(byActor).forEach(p => p.chars.sort((x, y) =>
      (seen[y] - seen[x]) || (rank(x) - rank(y)) || x.localeCompare(y)));
    return byActor;
  }, []);
  const charsByActor = useMemo(() => {
    const m = {};
    Object.keys(performers).forEach(name => { m[name] = performers[name].chars; });
    return m;
  }, [performers]);
  // Every title a character is in, over the WHOLE catalog. Not the same thing
  // as primeToTitleIds, which counts only what is currently visible: a search
  // narrows that, so using it to work out whether a performer covers a
  // character's whole run gives the wrong answer at exactly the moment the
  // question is asked — while the user is searching.
  const charTitleTotals = useMemo(() => {
    const m = {};
    window.TITLES.forEach(t => t.cast.forEach(c => { m[c] = (m[c] || 0) + 1; }));
    return m;
  }, []);
  // A part can change hands, so a character has a roster of performers rather
  // than one actor. Ordered by how much of the run each carries, so the first
  // name is the one most of the catalog means by that character.
  const creditsByChar = useMemo(() => window.MCU_creditRoster(), []);
  // The characters the current pin covers: one, or all of a performer's.
  const pinnedChars = useMemo(() => {
    if (pinnedActor) return charsByActor[pinnedActor] || null;
    return highlightedChar ? [highlightedChar] : null;
  }, [pinnedActor, charsByActor, highlightedChar]);
  // The titles it covers, catalogue-wide. A performer pin uses the titles they
  // are credited in, so Terrence Howard gives Iron Man alone rather than every
  // title Rhodes appears in.
  const pinnedTitleIds = useMemo(() => {
    if (pinnedActor) return (performers[pinnedActor] && performers[pinnedActor].titles) || null;
    if (!highlightedChar) return null;
    // A pinned character covers its whole identity: pinning Captain Carter
    // takes in Peggy Carter's titles, as her thread does (Andre, 2026-11-01).
    const prime = primeOf(highlightedChar);
    const s = new Set();
    window.TITLES.forEach(t => { if (t.cast.some(c => primeOf(c) === prime)) s.add(t.id); });
    return s;
  }, [pinnedActor, performers, highlightedChar]);
  // The title the highlight stepper (‹ ›) is on.
  const [stepId, setStepId] = useState(null);
  // Set while pinning a character: the canvas glides to this title (or '*' to
  // frame the set) once the new layout exists, instead of resetting first.
  const pendingStepRef = useRef(null);
  // Per-card position overrides from dragging
  const [overrides, setOverrides] = useState({});
  const [draggingId, setDraggingId] = useState(null);
  const dragRef = useRef(null);
  // Undo on the canvas (Notion "Connections: Ctrl+Z (⌘Z) undoes the last
  // canvas change"): each drop that moved a card is a step { id, from, to },
  // `from` being its override before the drag (null: its place in the
  // layout). ⌘Z / Ctrl+Z takes the last step back, ⇧⌘Z / Ctrl+Shift+Z /
  // Ctrl+Y puts it again. Drags only, the last CANVAS_UNDO_STEPS of them; a
  // new layout (sort, filter, search) clears the overrides and the history
  // with them, since the old places belong to the old layout.
  const CANVAS_UNDO_STEPS = 20;
  const canvasUndoRef = useRef({ past: [], future: [] });

  // Pan + zoom
  const [view, setView] = useState({ x: 0, y: 0, scale: 1 });
  const [zoomEdit, setZoomEdit] = useState(null);
  // The phone's time bar, pressed on its way to a hold ('press') or held:
  // the chrome steps aside (the count pill fades) and the canvas zooms out a
  // little, by holdZoom, until it is let go (Andre, 2026-12-07).
  const [barHold, setBarHold] = useState(null);
  // The phone lanes' extra gap for the zoom they last settled at
  // (phoneLaneGap; the effect after the touch handlers).
  const [laneGap, setLaneGap] = useState(0);
  // Set as the gap settles, so the layout it changes doesn't reframe the
  // canvas: the camera stays at the zoom it was left at (Andre, 2026-12-07:
  // "Every times I try to zoom the Multiverse view on mobile below 45%, the
  // camera zoom goes back to that").
  const laneGapMoveRef = useRef(false);
  const holdZoom = useRef(1);
  // Held, the app bar's second row folds away too (PHONE_BAR_FOLD in
  // phone-timebar.tsx): fold is { h, folded, start } while it folds, stays
  // folded or unfolds, and foldRef is how far the canvas moved down for it.
  const [fold, setFold] = useState(null);
  const foldRef = useRef(0), foldTimer = useRef(0);
  // The row starts folding from its measured height: its style is read
  // first, so the clip has a height to ease from.
  useLayoutEffect(() => {
    if (!fold || !fold.start) return;
    const row = document.querySelector('.m-appbar > .m-toolrow');
    if (row) getComputedStyle(row).maxHeight;
    setFold({ h: fold.h, folded: true });
  }, [fold]);
  useEffect(() => () => clearTimeout(foldTimer.current), []);
  // Desktop's floor rose from 5% to 15% with the phase overview (Notion
  // "Connections: zoom levels"); phones keep theirs.
  const ZOOM_MIN = isTouch ? 0.05 : 0.15;
  // A pinch, by finger or on a trackpad, zooms by the fingers' spread raised
  // to this power, so one pinch reaches the floor from 100% (Notion "Canvas:
  // pinching to zoom out is too slow", Andre, 2026-12-16: "you need to pinch
  // several time to see more"). At 1 the zoom matched the spread, and a pinch
  // from 250 to 50 px apart only got from 77% to 15% on a phone; at 1.75 it
  // reaches 5%. A trackpad pinch arrives as a wheel with Ctrl, its deltaY
  // -100 × ln(the gesture's scale) (Chrome, Firefox), so the same power
  // applies to it. A mouse wheel, with or without Ctrl or ⌘, keeps its step.
  const PINCH_GAIN = 1.75;
  // Zoom levels: every zoom (wheel, pinch, the zoom control) goes through
  // zoomStepRef, so leaving the phase overview can land the title under the
  // pointer, and zoomSettleRef then settles a zoom that stopped halfway
  // between the overview and the cards (both set further down).
  const zoomStepRef = useRef(null);
  const zoomSettleRef = useRef(null);
  // Below this zoom the canvas is drawn at screen resolution instead of as one
  // GPU layer. As a layer it is rasterized at full size, and zoomed far out the
  // whole 12,000px-wide canvas is on screen at once: iOS Safari runs out of
  // memory and reloads the tab when it is panned.
  const LAYER_MIN_SCALE = 0.3;
  // How far the canvas zooms out while the phone's time bar is held (see
  // onHoldPhase): 85%, the least that shows the next lane's name under a
  // whole row on 375 × 667.
  const HOLD_ZOOM = 0.85;

  // Camera glide, for programmatic returns (see the selection return below).
  // Manual panning has its own, lighter glide — see the inertia below — but
  // both obey the same rule: any pointer or wheel input on the viewport
  // cancels them, so the canvas is never moving when you reach for it.
  const [cameraGlide, setCameraGlide] = useState(false);
  // A glide that changes the zoom by more than a tenth (a flight in or out,
  // a double-tap, a tap to zoom). The lanes' names and tracks size and place
  // themselves from the view, which is already the glide's end while the
  // canvas is still on its way there, so on phones they hide for the glide
  // (camera-zooming on the canvas) and rise back in when it lands, rather
  // than jumping to their end size and back (Notion "Phone, pinning a
  // character: the lane names jump and vanish during the fly-out and
  // zoom-in", Andre, 2026-12-08). A glide retargeted mid-zoom stays one.
  // 2 is a flight (the zoom changes by half or more): desktop hides the
  // names for those too, and keeps them for a small settle.
  const [glideZoom, setGlideZoom] = useState(0);
  const [cameraEase, setCameraEase] = useState(PAN_EASE);
  const glideZoomRef = useRef(false);
  const glideTimer = useRef(null);
  // ms: the glide's length (600 by default; the phone's time bar glides
  // between lanes in 220 and snaps in 240, Multiverse (Mobile) build 5/5).
  // A zoom eases in and out over at least 700ms (Notion "Phone, pinning a
  // character: the lane names jump and vanish during the fly-out and
  // zoom-in", Andre, 2026-12-08: Thor's zoom-in "seems to jump a bit"). The
  // browser steps the scale evenly, so a zoom in from far out already starts
  // fast; the old curve front-loaded it further (most of the zoom in the
  // first 200ms). Pans keep the quick ease-out, and so does a glide given
  // its own length, which moves with something else (the held time bar's
  // 300ms zoom grows with the bar). Both time bars read the same length and
  // curve from --cam-glide, so their windows move with the canvas.
  //
  // Far out on a touch device (either end of the glide under LAYER_MIN_SCALE)
  // the camera glides frame by frame, as a throw does, instead of by a CSS
  // transition: a transition makes the canvas a GPU layer for its length, and
  // with the lanes spread apart far out that layer is the whole 14,446 ×
  // 8,720 canvas, all of it on screen. iOS Safari draws a layer at full
  // resolution and runs out of memory (Notion "Phone, the Multiverse crashes
  // zoomed far out", Andre, 2026-12-08: "crashing on mobile when you zoom out
  // significantly and tries to move around, or pinch down"). The curve and
  // length are the same.
  const isTouchRef = useRef(isTouch);
  isTouchRef.current = isTouch;
  const farGlideRef = useRef(null);
  // Ends a far or anchored glide where it is headed (as a transition taken
  // off does); `snap` puts the canvas at the current view straight away.
  const dropFarGlide = (snap = false) => {
    const g = farGlideRef.current, el = canvasElRef.current;
    if (!g) return;
    cancelAnimationFrame(g.raf);
    farGlideRef.current = null;
    if (g.anim) g.anim.cancel();
    if (!el) return;
    delete el.dataset.glide;
    if (snap && viewRef.current && !g.anchor) el.style.transform = camCss(viewRef.current);
  };
  const [cameraFar, setCameraFar] = useState(false);
  const canvasElRef = useRef(null);
  // The canvas's transform for a view: a GPU layer only at LAYER_MIN_SCALE and above.
  const camCss = (v, layer = true) => layer && v.scale >= LAYER_MIN_SCALE
    ? `translate3d(${v.x}px, ${v.y}px, 0) scale(${v.scale})`
    : `translate(${v.x}px, ${v.y}px) scale(${v.scale})`;
  // `anchor` (desktop): a card the camera keeps on one unbroken line while
  // the layout moves it (into a selected title's circle and back out). The
  // camera is written as three steps, `translate(S) scale(s) translate(-c)`:
  // S the card's center on screen, c its center on the canvas. The browser
  // glides each step on its own, so S goes straight from where the card was
  // to where it lands while c follows the card's own glide (the same 600ms
  // and PAN_EASE), and the card stays on S the whole way. All of it runs on
  // the compositor, as the cards do; a camera stepped frame by frame from
  // script hiccuped whenever the page was busy (Andre, 2026-12-13: "it's
  // like it's having hiccups"). A plain glide beside the cards' own glide
  // swung the card along a curve
  // (Andre, 2026-12-13: "we want to seamlessly move the selected card from
  // one position to another, without breaking its flow and visual
  // connection"). `c1`: the card's center on the canvas once it lands.
  const glideTo = useCallback((next, ms?: number, anchor?: { id: string; c1: { x: number; y: number } }) => {
    // Reduce motion: every glide is a cut (Notion "Motion pass": the stepper,
    // the lane keys and the far glide on touch used to glide anyway).
    if (window.MCU_MOTION.reduced()) {
      clearTimeout(glideTimer.current); glideTimer.current = null; glideZoomRef.current = 0;
      dropFarGlide();
      setGlideZoom(0); setCameraFar(false); setCameraGlide(false);
      setView(next);
      return;
    }
    const cur = viewRef.current;
    const ratio = cur ? Math.max(next.scale / cur.scale, cur.scale / next.scale) : 1;
    const zoom = Math.max(glideTimer.current ? glideZoomRef.current : 0, ratio >= 1.5 ? 2 : ratio > 1.1 ? 1 : 0);
    const cardEl = anchor && !isTouchRef.current && canvasElRef.current && cur && !(farGlideRef.current && farGlideRef.current.anchor)
      ? canvasElRef.current.querySelector<HTMLElement>(`.card[data-id="${CSS.escape(anchor.id)}"]`) : null;
    const eased = zoom > 0 && ms == null && !cardEl;
    const dur = cardEl ? 600 : ms ?? (eased ? ZOOM_GLIDE_MS : 600);
    clearTimeout(glideTimer.current);
    glideZoomRef.current = zoom;
    // A far glide retargeted mid-way starts from where the canvas is drawn.
    const live = farGlideRef.current && !farGlideRef.current.anchor && farGlideRef.current.at;
    const from = live || cur;
    const far = (isTouchRef.current && !!from && Math.min(from.scale, next.scale) < LAYER_MIN_SCALE) || (!!cardEl && !!from);
    // Where the card starts, on the canvas (its own glide has just begun, so
    // it is drawn where it was), read before the camera moves.
    let c0 = null;
    if (cardEl) {
      const cr = canvasElRef.current.getBoundingClientRect(), r = cardEl.getBoundingClientRect();
      c0 = { x: (r.left + r.width / 2 - cr.left) / cur.scale, y: (r.top + r.height / 2 - cr.top) / cur.scale };
    }
    dropFarGlide();
    farGlideRef.current = far ? { from: { ...from }, to: next, dur, ease: eased ? zoomEase : glideEase, t0: 0, raf: 0, anim: null, at: null,
      anchor: cardEl ? { c0, c1: anchor.c1 } : null } : null;
    document.documentElement.style.setProperty('--cam-glide', `${dur}ms ${eased ? ZOOM_EASE : PAN_EASE}`);
    setGlideZoom(zoom);
    setCameraEase(eased ? ZOOM_EASE : PAN_EASE);
    setCameraFar(far);
    setCameraGlide(dur);
    setView(next);
    glideTimer.current = setTimeout(() => { glideTimer.current = null; glideZoomRef.current = 0; setGlideZoom(0); setCameraGlide(false); setCameraFar(false); }, dur + 50);
  }, []);
  const lensFlightRef = useRef(null);
  const canvasShownBeforeRef = useRef(false);
  const stopGlide = useCallback(() => {
    if (lensFlightRef.current) { clearTimeout(lensFlightRef.current); lensFlightRef.current = null; }
    if (!glideTimer.current) return;
    clearTimeout(glideTimer.current);
    glideTimer.current = null;
    glideZoomRef.current = 0;
    // A far glide stops where it lands, as a transition taken off does.
    if (farGlideRef.current) dropFarGlide(true);
    setGlideZoom(0);
    setCameraFar(false);
    setCameraGlide(false);
  }, []);

  // The far glide's frames (glideTo): React has drawn the glide's end, so it
  // starts back where the canvas was, before the frame is painted, and moves
  // on a 2D transform all the way (the layer, if the end has one, comes on
  // when it lands). Anything else that moves the view ends it there.
  useLayoutEffect(() => {
    const g = farGlideRef.current, el = canvasElRef.current;
    if (!g || !el) return;
    // Anything else that moved the view (React has drawn it) ends an anchored glide.
    if (g.t0) { if (g.anchor && viewRef.current !== g.to) dropFarGlide(); return; }
    g.t0 = performance.now(); g.at = { ...g.from };
    const a = g.anchor;
    if (a) {
      // data-glide: the camera is gliding on its three-step transform (the
      // checks read it, as they read a plain glide's transition).
      const three = (v, c) => `translate3d(${v.scale * c.x + v.x}px, ${v.scale * c.y + v.y}px, 0) scale(${v.scale}) translate3d(${-c.x}px, ${-c.y}px, 0)`;
      // A Web Animation over the canvas's own transform, which React has
      // already set to the glide's end (as a CSS glide leaves it): when it
      // ends or is cancelled, the canvas is simply at its view.
      el.dataset.glide = 'anchored';
      g.anim = el.animate([{ transform: three(g.from, a.c0) }, { transform: three(g.to, a.c1) }], { duration: g.dur, easing: PAN_EASE });
      g.anim.onfinish = () => { if (farGlideRef.current !== g) return; farGlideRef.current = null; delete el.dataset.glide; };
      return;
    }
    el.style.transform = camCss(g.from, false);
    const step = (now) => {
      if (farGlideRef.current !== g) return;
      if (viewRef.current !== g.to) { farGlideRef.current = null; el.style.transform = camCss(viewRef.current); return; }
      const x = Math.min(1, (now - g.t0) / g.dur), e = g.ease(x);
      g.at = { x: g.from.x + (g.to.x - g.from.x) * e, y: g.from.y + (g.to.y - g.from.y) * e, scale: g.from.scale + (g.to.scale - g.from.scale) * e };
      if (x < 1) { el.style.transform = camCss(g.at, false); g.raf = requestAnimationFrame(step); return; }
      farGlideRef.current = null; el.style.transform = camCss(g.to);
    };
    g.raf = requestAnimationFrame(step);
  });
  useEffect(() => () => { if (farGlideRef.current) { cancelAnimationFrame(farGlideRef.current.raf); if (farGlideRef.current.anim) farGlideRef.current.anim.cancel(); } }, []);
  // Far out on a touch device, nothing in the canvas animates (cam-far): a
  // card's glide, a line's draw or a fade makes a GPU layer for its length,
  // and far out all of them are on screen at once (see glideTo).
  const camFar = isTouch && (view.scale < LAYER_MIN_SCALE || cameraFar);

  // Inertia. A drag that ends with some speed keeps going and decelerates,
  // rather than stopping dead with the finger. Light on purpose: a short glide
  // that reads as polish, not a slide you have to chase back.
  //
  // This is a deliberate change to the rule above, which kept manual pan
  // instant so that nothing fought the hand. The rule still holds for what it
  // was protecting: a new press, touch or wheel kills the glide immediately,
  // so the canvas is never moving when you reach for it.
  const flickRef = useRef({ vx: 0, vy: 0, t: 0, px: 0, py: 0 });
  const inertiaRef = useRef(0);
  // A frame already queued can still run after cancelAnimationFrame, so the
  // token makes any such frame a no-op and the glide stops exactly where the
  // press caught it. (Belt and braces: the 17px drift this was first written
  // for turned out to be the test reading across React's final flush.)
  const inertiaGen = useRef(0);
  const stopInertia = useCallback(() => {
    inertiaGen.current += 1;
    if (!inertiaRef.current) return;
    cancelAnimationFrame(inertiaRef.current);
    inertiaRef.current = 0;
  }, []);
  // Called on every pan move, from both the mouse and the touch path, so the
  // release has a recent speed to work from rather than the whole drag's average.
  const sampleFlick = useCallback((x, y) => {
    const f = flickRef.current, now = performance.now(), dt = now - f.t;
    if (f.t && dt > 0 && dt < 120) { f.vx = (x - f.px) / dt; f.vy = (y - f.py) / dt; }
    f.t = now; f.px = x; f.py = y;
  }, []);
  const armFlick = useCallback((x, y) => {
    flickRef.current = { vx: 0, vy: 0, t: performance.now(), px: x, py: y };
  }, []);
  const startInertia = useCallback(() => {
    if (window.MCU_MOTION.reduced()) return;
    let { vx, vy } = flickRef.current;
    let speed = Math.hypot(vx, vy);
    // A slow release is a placement, not a throw: leave it exactly where it is.
    if (speed < 0.35) return;
    const MAX = 3;
    if (speed > MAX) { vx = (vx / speed) * MAX; vy = (vy / speed) * MAX; }
    let last = performance.now();
    const gen = ++inertiaGen.current;
    const step = (now) => {
      if (gen !== inertiaGen.current) return;
      // Clamped so a dropped frame cannot jump the canvas across the screen.
      const dt = Math.min(32, now - last);
      last = now;
      const decay = Math.pow(0.0018, dt / 1000);
      vx *= decay; vy *= decay;
      if (Math.hypot(vx, vy) < 0.02) { inertiaRef.current = 0; return; }
      setView(v => ({ ...v, x: v.x + vx * dt, y: v.y + vy * dt }));
      inertiaRef.current = requestAnimationFrame(step);
    };
    inertiaRef.current = requestAnimationFrame(step);
  }, []);
  useEffect(() => stopInertia, [stopInertia]);
  // Anything that reaches for the canvas stops both the programmatic glide and
  // the inertia, so the camera is still under the hand.
  const zoomTweenRef = useRef(0);
  const stopZoomTween = useCallback(() => { if (zoomTweenRef.current) { cancelAnimationFrame(zoomTweenRef.current); zoomTweenRef.current = 0; } }, []);
  const stopCamera = useCallback(() => { stopGlide(); stopInertia(); stopZoomTween(); }, [stopGlide, stopInertia, stopZoomTween]);
  // Where the camera was before a card was selected, so closing its details can
  // return there instead of leaving the viewport on the focus ring (laid out
  // near the canvas origin, i.e. the Phase 1 end of the timeline layouts).
  const viewRef = useRef(view);
  // A card reached with Tab that sits outside the visible canvas (or under the
  // details drawer) glides just far enough into view. Pointer focus never pans.
  const revealCard = useCallback((id) => {
    if (lastInput !== 'keyboard') return;
    const vp = viewportRef.current;
    const el = vp && vp.querySelector(`.card[data-id="${id}"]`);
    if (!el) return;
    const r = el.getBoundingClientRect(), v = vp.getBoundingClientRect();
    const left = v.left + 24, right = v.right - (drawerIdRef.current || drawerSubjectRef.current ? drawerW() : 0) - 24;
    const top = v.top + 64, bottom = v.bottom - 64;
    let dx = 0, dy = 0;
    if (r.left < left) dx = left - r.left; else if (r.right > right) dx = right - r.right;
    if (r.top < top) dy = top - r.top; else if (r.bottom > bottom) dy = bottom - r.bottom;
    if (!dx && !dy) return;
    const cur = viewRef.current;
    glideTo({ x: cur.x + dx, y: cur.y + dy, scale: cur.scale });
  }, [glideTo]);
  viewRef.current = view;
  const selectionReturnRef = useRef(null);
  // The id of the card just picked on the canvas (see the selection return).
  const canvasPickRef = useRef(null);
  // False until resetView has framed the canvas; the mobile canvas only exists
  // while Spatial is showing, so its camera is unframed after each visit.
  const cameraFramedRef = useRef(false);
  const viewportRef = useRef(null);
  const panRef = useRef({ panning: false, sx: 0, sy: 0, ox: 0, oy: 0 });
  // When a touch last drove the canvas. A device with both pointers synthesizes
  // a mouse press and a click about 300ms after a tap, and neither may run on
  // top of what the touch handlers already did: a background tap would step
  // back twice, closing two layers at once.
  const touchActiveRef = useRef(0);
  const afterTouch = () => !!touchRef.current || Date.now() - touchActiveRef.current < 400;

  // Maps title id -> array of cast character ids whose name/actor matched the
  // search text (empty array if the title only matched on its own title text).
  // null when there's no active search.
  // Spaces and punctuation don't count ("xmen", "x men" find X-Men); with no
  // exact match anywhere, a typed word of five or more letters finds names one
  // letter off ("avengrs"), as the search box's suggestions do
  // (src/lib/search-match.ts; Notion "Search: find near matches").
  // A question still half typed in the box ("what", "when does") leaves the
  // page as it was, neither narrowed nor emptied, whatever names hold those
  // letters; the suggestions carry it (search-suggest; Notion "Search: suggest
  // questions from the first word, including ones made from our data").
  const spoilersOpen = useSpoilers().open;
  const searchHalf = useMemo(() => !!search.trim() && !!(window.MCU_searchHalf && window.MCU_searchHalf(search)), [search, lang]);
  const pageSearch = searchHalf ? '' : search;
  const searchNear = useMemo(() => {
    const q = pageSearch.trim();
    if (!compact(q) || compact(q).length < NEAR_MIN) return false;
    // Anything else search matches exactly ("terra" names the Earths) keeps
    // the list to exact matches too.
    if (window.MCU_searchExact && window.MCU_searchExact(q, spoilersOpen)) return false;
    const hit = n => !!matchText(n, q);
    return !window.TITLES.some(t => I18N.titleNames(t).some(hit)
      || t.cast.some(c => window.CHARACTERS[c] && (I18N.charNames(c).some(hit) || hit(window.MCU_credit(t, c)))));
  }, [pageSearch, spoilersOpen]);
  // Characters by their hero name ("feiticeira escarlate" is Wanda Maximoff),
  // only when no title, name or performer matches, so "iron man" keeps to its
  // films. A string, not a list: marking a title Seen can open a name First
  // watch held, and only a real change may lay the canvas out again.
  const searchHeroes = useMemo(() => {
    const q = pageSearch.trim();
    if (compact(q).length < 2) return '';
    const hit = n => !!matchText(n, q, searchNear);
    if (window.TITLES.some(t => I18N.titleNames(t).some(hit)
      || t.cast.some(c => window.CHARACTERS[c] && (I18N.charNames(c).some(hit) || hit(window.MCU_credit(t, c)))))) return '';
    return Object.keys(window.CHARACTERS).filter(c => heroNames(c, spoilersOpen).some(hit)).join(' ');
  }, [pageSearch, searchNear, spoilersOpen]);
  const searchCharMatches = useMemo(() => {
    const q = pageSearch.trim();
    if (!compact(q)) return null;
    const hit = n => !!matchText(n, q, searchNear);
    const heroes = searchHeroes.split(' ');
    const m = {};
    window.TITLES.forEach(t => {
      // Names in every language match, whichever language is showing.
      // Character-name matches come before actor-name ones, so "Sam" shows Sam
      // Wilson ahead of Nick Fury (Samuel L. Jackson) in the match badge.
      const byName = c => heroes.includes(c) || I18N.charNames(c).some(hit);
      // Matched on the credit for *this* title, not the character's default,
      // so "Edward Norton" finds The Incredible Hulk and nothing else.
      const chars = t.cast.filter(c => {
        const ch = window.CHARACTERS[c];
        return ch && (byName(c) || hit(window.MCU_credit(t, c)));
      }).sort((a, b) => byName(b) - byName(a));
      if (I18N.titleNames(t).some(hit) || chars.length) m[t.id] = chars;
    });
    return m;
  }, [pageSearch, searchNear, searchHeroes]);

  // NOTE: the collection filter (seen/watchlist/unseen) deliberately does NOT
  // belong in here. `filtered` feeds computeLayout -> basePositions -> resetView,
  // which runs from a useLayoutEffect — so anything added to this memo re-lays-out
  // the spatial canvas and recenters the viewport. With "Unseen" active, marking a
  // title seen would make the card vanish and yank the viewport out from under the
  // cursor mid-click. Collection is a dimming treatment on the canvas, and a
  // separate `visible` memo downstream of `ordered` for the flat mobile lists.
  // Story order on Connections: the reality lanes (computeLayout), on
  // desktop and phones (Multiverse (Mobile) build 4/5).
  // The count pill's menu is Filters' Where seen from the canvas (Notion "The
  // count pill's reality menu doesn't update the address (?reality=)", Andre,
  // 2026-12-02: "I'd like for the count pill's reality menu to work exactly
  // how the Filters (where) work"): one state, realityFilter, the realities
  // shown (reality= in the address, reality=none for none), which either
  // control writes. A reality left out leaves the layout, its lane and its
  // cards, and the camera frames what is left. The menu's own fold and dim
  // (R6-6, R6-7) are gone.
  const onCanvas = isTouch ? viewMode === 'spatial' : desktopView === 'spatial';
  const lanesOn = sort === 'chrono' && onCanvas;
  // The sort menu calls Story order "The Multiverse" where its lanes are:
  // named for the view, not the device (Andre, 2026-12-06).
  window.MCU_lanesView = onCanvas;
  // The lane hovered on the time bar: the canvas bolds its track (LaneLayer).
  const [hotLane, setHotLane] = useState(null);
  // The title hovered on the time bar (its card outlines), and a lane's name
  // hovered on the canvas (its line on the bar thickens).
  const [barHot, setBarHot] = useState(null);
  const [nameLane, setNameLane] = useState(null);
  // The selected title, when its reality is filtered out or hidden: it stays
  // (below). Null otherwise, so selecting a title never re-lays the canvas.
  const keepSelected = (() => {
    const st = selectedId && window.TITLES.find(t => t.id === selectedId);
    if (!st) return null;
    const out = realityFilter !== 'all' && !realityMatches(st, realityFilter);
    return out ? selectedId : null;
  })();
  // Search narrows only the full view (Notion "Search inside a guide or the
  // ring", Andre, 2026-12-07: "if someone searches inside a guide the guide
  // closes and you search back on the 'all' view"). Inside a guide, or around
  // a selected title's ring on desktop Connections, typing shows the
  // suggestions over the canvas and leaves it alone; a pick or Enter is what
  // leaves (pickTitleFromSearch, pickPerson, submitSearch).
  // A pinned character too: a kept search ("ruffalo") would otherwise hide
  // part of their run (The Incredible Hulk from Banner's).
  // No title matches the text, but a suggestion does ("earth", "blip",
  // "10005"): the canvas stays as it is, with no count, chip or empty state,
  // and the suggestions carry the results; Enter picks the top one
  // (search-suggest; Andre, 2026-12-13: "Yes, do that").
  const searchElsewhere = useMemo(() => !!pageSearch.trim() && !!searchCharMatches && !Object.keys(searchCharMatches).length
    && !!(window.MCU_searchSuggests && window.MCU_searchSuggests(pageSearch)), [pageSearch, searchCharMatches]);
  window.MCU_searchElsewhere = searchElsewhere;
  const searchNarrows = !searchElsewhere && !guide && !highlightedChar && !(!isTouch && onCanvas && selectedId && !pair);
  // Null with no search, so selecting or pairing doesn't rebuild `filtered`
  // (the camera's memory and the pair view key on it).
  const narrowBy = searchNarrows ? searchCharMatches : null;
  const filtered = useMemo(() => {
    let list = window.TITLES.slice();
    // An open guide sets the filters aside (they are kept, dimmed in the
    // toolbar, for when it closes), so Spatial lays out every stop.
    const useFilters = !guide;
    if (useFilters && phaseFilter !== 'all') list = list.filter(t => phaseMatches(t, phaseFilter));
    if (useFilters && typeFilter !== 'all') list = list.filter(t => t.type === typeFilter);
    if (useFilters && budgetFilter !== 'all') list = list.filter(t => budgetMatches(t, budgetFilter));
    // Released only uses the same test as the completion count, so a title
    // with an announced month never passes as out.
    if (useFilters && releaseFilter !== 'all') list = list.filter(t => releaseMatches(t, releaseFilter));
    // A selected title stays on the canvas when its reality is filtered out
    // or hidden, with its ring of what's left (Andre, 2026-11-30: hiding the
    // Sacred Timeline with Thor: The Dark World open left an empty ring).
    if (useFilters && realityFilter !== 'all') list = list.filter(t => t.id === keepSelected || realityMatches(t, realityFilter));
    if (narrowBy) list = list.filter(t => narrowBy[t.id] !== undefined);
    // "Their titles": a pin narrows the layout like search does. Deliberate
    // (the visitor pins or toggles it), so re-laying out is expected. In the
    // lanes too (the orchestrator's rule, 2026-12-07, from the Connections
    // lens and Andre's "narrows the lanes, as search does"): the lanes stay,
    // every title the character isn't in leaves, a lane left empty folds
    // away, and the time bar and lane counts count only what shows. A pin
    // never dims; dimming is for hover. "Show all titles" went with the
    // card's ⋯ (Notion "Character lens on desktop", approved 2026-12-07).
    if (pinnedTitleIds) {
      list = list.filter(t => pinnedTitleIds.has(t.id));
    }
    return list;
  }, [phaseFilter, typeFilter, budgetFilter, releaseFilter, realityFilter, narrowBy, pinnedTitleIds, isTouch, guide, lanesOn, keepSelected]);

  // How much of each phase and era has been seen. Deliberately NOT derived from
  // `visible`: the collection tab must not feed back into its own numbers, or
  // Seen would always read 100% and Unseen 0%. `filtered` is the right base —
  // it carries the type, phase and budget filters and nothing else.
  //
  // Hidden entirely during a text search, and while a character is pinned:
  // both narrow `filtered`, and a pinned character's progress is the one thing
  // the ticket rules out.
  const showProgress = (!pageSearch.trim() || searchElsewhere) && !highlightedChar;
  const groupProgress = useMemo(() => {
    if (!showProgress) return null;
    const eraOf = chronoEras(filtered);
    const byPhase = {}, byEra = {};
    const bump = (g, t) => {
      // Unreleased titles count towards neither side of the fraction — they are
      // not a gap in what you have watched — but they are still announced.
      if (!window.MCU_isReleased(t)) { g.upcoming += 1; return; }
      g.released += 1;
      if (statusOf(t.id) === 'seen') g.seen += 1;
    };
    const add = (m, k, t) => bump(m[k] || (m[k] = { seen: 0, released: 0, upcoming: 0 }), t);
    // `all` is the same tally over the whole set, for the views that group by
    // nothing: the phone Grid in Release order reads as one run of cards, so
    // one meter over all of it says more than six phase headings would.
    const all = { seen: 0, released: 0, upcoming: 0 };
    filtered.forEach(t => { add(byPhase, t.phase, t); add(byEra, eraOf[t.id], t); bump(all, t); });
    return { byPhase, byEra, all };
  }, [showProgress, filtered, collectionStates]);

  // Per-group meters belong to the By Phase tab alone; every other order shows
  // one meter over the whole catalogue. Shaped once here rather than tested at
  // each call site, so the views stay ignorant of the rule: they draw whichever
  // of `byPhase` / `byEra` / `all` they are handed, and skip what is null.
  const viewProgress = useMemo(() => {
    if (!groupProgress) return null;
    return sort === 'phase'
      ? { byPhase: groupProgress.byPhase, byEra: null, all: null }
      : { byPhase: null, byEra: null, all: groupProgress.all };
  }, [groupProgress, sort]);

  // Up next: the earliest released title not marked seen, in the order being
  // browsed (MCU_nextUp in tracking.jsx). Its scope follows the collection
  // switch (Watchlist narrows it, Seen has nothing to suggest), a pinned
  // character and the type, phase and budget filters. Search does not narrow
  // it: the card hides while typing instead of jumping about. It waits for the
  // collection to load, so a signed-in visitor never sees Iron Man flash up
  // before their own collection arrives.
  //
  // The compact card's ✕ (Connections and Titles, desktop and phones) hides
  // the card for this visit (Andre, 2026-11-15): plain state, nothing stored,
  // so a reload brings it back. It leaves Up next itself alone, so the list
  // still marks its row.
  const [cardHidden, setCardHidden] = useState(false);
  // The welcome-back pop-up (below, "Coming back to a guide"). Up next, its
  // ring and its row wait until it closes (Andre, 2026-12-25: "Up next should
  // only appear once the modal is dismissed"), and so do the moments before it
  // opens, so nothing shows and then hides. `promoDue` ends as soon as the
  // visit turns out to have no pop-up. The camera still opens on Up next.
  const [promo, setPromo] = useState(null);
  const [promoDue, setPromoDue] = useState(() => !!window.MCU_RETURNING && !window.MCU_WELCOME && !lost && !navigator.webdriver);
  // Following and unfollowing re-pick the guide in focus.
  const [followedV, bumpFollowed] = useState(0);
  useEffect(() => (window.MCU_GUIDE && window.MCU_GUIDE.onFollowed ? window.MCU_GUIDE.onFollowed(() => bumpFollowed(v => v + 1)) : undefined), []);
  const upNextData = useMemo(() => {
    if (!collectionReady) return null;
    // An open guide scopes Up next to its stops, in guide order.
    if (guide) {
      const result = window.MCU_nextUp(guideStepTitles, statusOf, { ordered: true });
      return { result, lead: tr('guide.nextStop'), detail: window.MCU_GUIDE.short(guide), scoped: true, watchScope: false, guide: true };
    }
    if ((pageSearch.trim() && !searchElsewhere) || collectionFilter === 'seen') return null;
    // The guide in focus (Guides 2/4): with a followed guide in focus and
    // nothing narrowing the view (a filter, the Watchlist tab, a pinned
    // character), Up next is that guide's next stop, as on the Guides page's
    // hero. Nothing followed, or nothing left in it to watch today: the
    // view's own order, as before.
    const unscoped = collectionFilter !== 'watchlist' && !pinnedTitleIds && phaseFilter === 'all' && typeFilter === 'all' && budgetFilter === 'all';
    const focus = unscoped && window.MCU_GUIDE ? window.MCU_GUIDE.focus(statusOf, window.todayISO()) : null;
    if (focus) {
      const stops = window.MCU_GUIDE.stops(focus, false).filter(s => !window.MCU_GUIDE.skippedNow(focus, s.id, statusOf)).map(s => s.title);
      const result = window.MCU_nextUp(stops, statusOf, { ordered: true });
      if (result.kind === 'next') return { result, lead: tr('guide.nextStop'), detail: window.MCU_GUIDE.short(focus), scoped: true, watchScope: false, guide: true, focusGuide: focus.id };
    }
    let list = window.TITLES.slice();
    if (phaseFilter !== 'all') list = list.filter(t => phaseMatches(t, phaseFilter));
    if (typeFilter !== 'all') list = list.filter(t => t.type === typeFilter);
    if (budgetFilter !== 'all') list = list.filter(t => budgetMatches(t, budgetFilter));
    if (pinnedTitleIds) list = list.filter(t => pinnedTitleIds.has(t.id));
    const watchScope = collectionFilter === 'watchlist';
    // One rule for every surface (MCU_selectUpNext, tracking.tsx): the first
    // released, unseen title in the list's own order and direction, in the
    // tab (Watchlist: its first title), less this session's skips. The card
    // names the order it used.
    const result = window.MCU_selectUpNext({ titles: list, statusOf, collection: collectionFilter, order: sort, dir: sortDir });
    const who = pinnedActor || (highlightedChar ? I18N.charName(highlightedChar) : null);
    const lead = watchScope ? tr('upnext.fromWatchlist') : who ? tr('upnext.forChar', { name: who }) : tr('upnext.label');
    const parts = [tr(upNextOrderKey(sort, sortDir))];
    if (typeFilter !== 'all') parts.push(tr(TYPE_PLURAL[typeFilter]));
    if (phaseFilter !== 'all') parts.push(phaseFilter.split(',').map(whenLabel).join(', '));
    if (budgetFilter !== 'all') parts.push(tr('budget.' + budgetFilter));
    const scoped = watchScope || !!pinnedTitleIds || phaseFilter !== 'all' || typeFilter !== 'all' || budgetFilter !== 'all';
    return { result, lead, detail: parts.join(' · '), scoped, watchScope };
  }, [collectionReady, pageSearch, collectionFilter, phaseFilter, typeFilter, budgetFilter, pinnedTitleIds, pinnedActor, highlightedChar, sort, sortDir, collectionStates, lang, guide, guideStepTitles, followedV, skipsVersion]);

  const sortLayout = useMemo(() => computeLayout(filtered, sort, sortDir, lanesOn, isTouch, isTouch ? laneGap : 0), [filtered, sort, sortDir, lanesOn, isTouch, isTouch ? laneGap : 0, sort === 'title' ? lang : '']);
  // The guide line (Notion "Guide line: an open guide lays its stops out in a
  // line on Connections"): an open guide shows only its own titles, in its
  // order, one row, the destination last, as Follow the thread does; the rest
  // keep their places, so closing the guide glides everything back. Skipped
  // stops stay in the row with their dash. The camera, the route and stepping
  // all read this layout.
  const guideLineIds = useMemo(() => {
    if (!guide || !(isTouch ? viewMode === 'spatial' : desktopView === 'spatial')) return null;
    const ids = window.MCU_GUIDE.stops(guide, guideOptional).map(st => st.id);
    if (guide.target && !ids.includes(guide.target)) ids.push(guide.target);
    return ids.filter(id => window.TITLES.some(t => t.id === id));
  }, [guide, guideOptional, isTouch, viewMode, desktopView]);
  // The filter lens (Notion "Filter lens", 2026-11-17): with Seen, Unseen or
  // Watchlist on, Connections packs the matching titles into their own
  // timeline in the current order, and the rest fade out in place (as around
  // a ring), instead of dimming them on a canvas laid out for every title,
  // which only fit at about 20%. It replaces V3-SPEC §7.1's "status dims,
  // never removes" for these filters on the canvas (Andre's decision). §7.1's
  // reason still holds: marking a title while the lens is on must not reflow
  // the canvas under the cursor. So the lens takes its titles once, when the
  // filter (or the order, another filter, the collection's first load)
  // changes; a title marked meanwhile just dims, as before.
  const collStatesRef = useRef(collectionStates);
  collStatesRef.current = collectionStates;
  const lensOn = !guide && collectionFilter !== 'all' && (isTouch ? viewMode === 'spatial' : desktopView === 'spatial');
  const lensIds = useMemo(() => {
    if (!lensOn || !collectionReady) return null;
    const ids = filtered.filter(t => window.matchesCollection(collStatesRef.current[t.id] || 'none', collectionFilter, t)).map(t => t.id);
    // None of these titles match (the Watchlist in Phase 1, say): an empty
    // lens, so the canvas shows the empty state, not every card dimmed
    // (Notion "Filters and sorting: audit every combination", 2026-12-14).
    return ids.length || filtered.length ? new Set(ids) : null;
  }, [lensOn, collectionFilter, collectionReady, filtered]);
  // The titles the canvas lays out: the lens's when it is on. The eras, the
  // time bar and the edge cues read these, so with the Watchlist on they
  // follow its few titles, not every title at its full-layout place.
  const canvasTitles = useMemo(() => (lensIds ? filtered.filter(t => lensIds.has(t.id)) : filtered), [lensIds, filtered]);
  // The lens follows the view (Notion "Character lens on desktop", What 5,
  // approved 2026-12-07, "Approve the lens"):
  // - the grid orders pack it into their grid;
  // - desktop's Multiverse keeps its lanes, each with only the lens's titles
  //   in story order, a lane left empty folding away, as search and a pin do;
  // - Release order puts it in one row, as the guide line does, with a phase
  //   label (no count) where each phase starts and a small gap between
  //   phases: each phase is its own row in the full layout, so a few titles
  //   from different phases became a staircase of single cards;
  // - phones' Story order keeps its one row.
  const lensLayout = useMemo(() => {
    if (!lensIds) return null;
    const titles = filtered.filter(t => lensIds.has(t.id));
    const grid = sort === 'phase' || sort === 'title' || sort === 'imdb' || sort === 'rt';
    if (grid) return computeLayout(titles, sort, sortDir);
    if (lanesOn && !isTouch) return computeLayout(titles, sort, sortDir, true, false);
    const row = sortTitles(titles, sort, sortDir);
    const step = CARD_W + LINE_GAP, x0 = 240, y0 = 320;
    const phases = sort === 'release';
    const gap = phases ? Math.round(step / 2) : 0;
    const positions = {}, bands = [];
    let x = x0 - step, last = null;
    row.forEach((t) => {
      x += step + (phases && last !== null && t.phase !== last ? gap : 0);
      positions[t.id] = { x, y: y0 };
      if (phases && t.phase !== last) bands.push({ x, y: y0, phase: t.phase });
      last = t.phase;
    });
    return { ...computeLayout(titles, sort, sortDir), positions, bands, width: x0 + x + CARD_W, height: y0 * 2 + CARD_H };
  }, [lensIds, filtered, sort, sortDir, lanesOn, isTouch, sort === 'title' ? lang : '']);
  // The character view (Notion "Character view: one view, their titles in a
  // row", 2026-11-18): a pinned character's titles (Their titles) in one row
  // in the current order, as the guide line and the filter lens do, instead
  // of each phase's row stepping down like stairs.
  const charLine = !!pinnedTitleIds && !guide && !lanesOn && (isTouch ? viewMode === 'spatial' : desktopView === 'spatial');
  const charLineIds = useMemo(() => charLine ? sortTitles(filtered, sort, sortDir).map(t => t.id) : null,
    [charLine, filtered, sort, sortDir, sort === 'title' ? lang : '']);
  const layout = useMemo(() => {
    if (charLineIds && charLineIds.length && !lensLayout) {
      const step = CARD_W + LINE_GAP, x0 = 240, y0 = 320;
      const positions = { ...sortLayout.positions };
      charLineIds.forEach((id, i) => { positions[id] = { x: x0 + i * step, y: y0 }; });
      return { ...sortLayout, positions, bands: [], width: x0 * 2 + charLineIds.length * step, height: y0 * 2 + CARD_H };
    }
    if (lensLayout && !(guideLineIds && guideLineIds.length)) {
      // The titles left out keep their places (hidden), so clearing the
      // filter glides every card back.
      return { ...lensLayout, positions: { ...sortLayout.positions, ...lensLayout.positions } };
    }
    if (!guideLineIds || !guideLineIds.length) return sortLayout;
    const step = CARD_W + LINE_GAP, x0 = 240, y0 = 320;
    const positions = { ...sortLayout.positions };
    // The destination, when it isn't a stop itself, comes last, set apart.
    const apart = (id) => (guide && guide.target === id && !window.MCU_GUIDE.stops(guide, guideOptional).some(st => st.id === id) ? DEST_GAP : 0);
    guideLineIds.forEach((id, i) => { positions[id] = { x: x0 + i * step + apart(id), y: y0 }; });
    const extra = guideLineIds.some(apart) ? DEST_GAP : 0;
    return { ...sortLayout, positions, bands: [], width: Math.max(sortLayout.width, x0 * 2 + guideLineIds.length * step + extra), height: Math.max(sortLayout.height, y0 * 2 + CARD_H) };
  }, [sortLayout, guideLineIds, lensLayout, charLineIds, guide, guideOptional]);
  // Story order's time bar shows only over the lanes themselves, on
  // desktop for now (the phone's comes with Multiverse (Mobile) build 5/5).
  // The lanes on the canvas, phone or desktop: their quiet lines (below).
  const lanesCanvas = lanesOn && layout.bands.length > 0 && !!layout.bands[0].lane;
  const timeBarOn = !isTouch && lanesOn && layout.bands.length > 0 && !!layout.bands[0].lane;
  const basePositions = layout.positions;
  // A new layout (sort, order, filters, a pinned character) makes the cards
  // glide for 600ms while the lines would be drawn at their final places at
  // once: hide the lines until the cards have landed, then fade them back in.
  // A layout effect, so the new lines never paint before they are hidden.
  const [linesSettling, setLinesSettling] = useState(false);
  const laidOutRef = useRef(false);
  useLayoutEffect(() => {
    if (!laidOutRef.current) { laidOutRef.current = true; return undefined; }
    setLinesSettling(true);
    const id = setTimeout(() => setLinesSettling(false), 520);
    return () => clearTimeout(id);
  }, [basePositions]);
  // A title opened, closed, or the ring moved on to another: the cards glide
  // into (or out of) the circle for 600ms, so the lines and their names wait
  // hidden until the cards have landed. Then the lines draw in from the
  // selected title outward and the names fade in under it (Andre,
  // 2026-12-13: "the connection lines already hanging in the background
  // before the cards fully animate looks off. They should probably draw in
  // once the cards are all in place", and the lead's name "slides over the
  // title cover" while its card is still on the way). This replaces the
  // lines gliding with the cards for a selection (Andre, 2026-11-28): lines
  // that weren't drawn before the move appeared at once, where the cards
  // were headed. Not with reduced motion: the lines are there at once.
  const selSettleRef = useRef(selectedId);
  useLayoutEffect(() => {
    if (selSettleRef.current === selectedId) return undefined;
    selSettleRef.current = selectedId;
    const M = window.MCU_MOTION;
    if (!M.plays()) return undefined;
    setLinesSettling(true);
    let raf = 0;
    const id = setTimeout(() => {
      setLinesSettling(false);
      raf = requestAnimationFrame(() => {
        const svg = canvasElRef.current && canvasElRef.current.querySelector('.connection-layer');
        if (!svg) return;
        svg.querySelectorAll<SVGPathElement>('path[data-ch]').forEach((p) => {
          // A dashed line, or a pinned character's own drawing thread, keeps its look.
          if (p.classList.contains('thread-draw') || getComputedStyle(p).strokeDasharray !== 'none') return;
          const len = p.getTotalLength();
          if (!len) return;
          p.animate([{ strokeDasharray: `${len} ${len}`, strokeDashoffset: len }, { strokeDasharray: `${len} ${len}`, strokeDashoffset: 0 }],
            { duration: M.ms.draw, easing: M.ease.standard });
        });
      });
    }, M.ms.move);
    return () => { clearTimeout(id); cancelAnimationFrame(raf); };
  }, [selectedId]);
  const canvasW = layout.width;
  const canvasH = layout.height;

  // Compute focus + related titles BEFORE positions, since positions reflows around focus.
  // Only the SELECTED (clicked) card triggers the rearrangement, not hover (which would flicker).
  const focusId = selectedId;
  useEffect(() => { setRingAll(false); }, [selectedId]);
  const relatedIds = useMemo(() => {
    if (!focusId) return null;
    const focusTitle = window.TITLES.find(t => t.id === focusId);
    if (!focusTitle) return null;
    const set = new Set([focusId]);
    // Matched on the character's core identity, as the connection lines are
    // (Captain Carter joins Peggy Carter's thread), so every lit line ends in a
    // lit title.
    const focusCast = new Set(focusTitle.cast.map(primeOf));
    filtered.forEach(t => {
      if (t.id === focusId) return;
      if (t.cast.some(c => focusCast.has(primeOf(c)))) set.add(t.id);
    });
    return set;
  }, [focusId, filtered]);
  // The ring's order: the titles sharing the most characters with the
  // selected one first. The first circle (RING_CAPS[0] titles) is what the
  // camera frames and what the lines label (Notion "Connections: a selected
  // title's ring, legible at first sight").
  const ringOrder = useMemo(() => {
    if (!focusId || !relatedIds) return null;
    const focusTitle = window.TITLES.find(t => t.id === focusId);
    const focusCast = new Set(focusTitle.cast.map(primeOf));
    return [...relatedIds].filter(id => id !== focusId).map(id => {
      const t = window.TITLES.find(x => x.id === id);
      return { id, shared: t.cast.filter(c => focusCast.has(primeOf(c))).length };
    }).sort((a, b) => b.shared - a.shared).map(x => x.id);
  }, [focusId, relatedIds]);

  // While a title's rings are showing, only it and its connected titles stay
  // on the canvas: the rest fade out in place (in the grids they would sit
  // under the rings), and the lines are drawn among the ring's titles alone.
  // An open guide keeps its own linear route: a selected title (details open,
  // or carried over from Titles) does not turn the canvas into its ring
  // (Andre, 2026-11-16).
  const ringIds = !isTouch && !guide && !pair && relatedIds && relatedIds.size > 1 ? relatedIds : null;
  const lineTitles = useMemo(() => {
    // Only cards on the canvas: no line or line name runs to a card that
    // isn't shown (Notion "Search inside a guide or the ring").
    if (guideLineIds && guideLineIds.length) return guideLineIds.map(id => filtered.find(t => t.id === id)).filter(Boolean);
    if (ringIds) return filtered.filter(t => ringIds.has(t.id));
    return lensIds ? filtered.filter(t => lensIds.has(t.id)) : filtered;
  }, [filtered, ringIds, guideLineIds, lensIds]);
  // The guide line shows only its own stops; the rest fade out in place,
  // as around a ring.
  const guideLineSet = useMemo(() => guideLineIds && guideLineIds.length ? new Set(guideLineIds) : null, [guideLineIds]);
  const shownIds = guideLineSet || ringIds || lensIds;
  // Counted over what the filters show (not the ring), so a card's number
  // holds while you move around a selection.
  const connCounts = useMemo(() => connectionCounts(filtered), [filtered]);

  // Desktop Connections with the thread open: the canvas lines up (above).
  const threadLine = !isTouch && desktopView === 'spatial' && !!explore && explore.kind === 'thread';
  // The Multiverse's own rules (the time bar, a swipe that pans, the arrow
  // keys through time and lanes, the plain zoom beside the bar) hold only
  // while its lanes are what the canvas shows. A selected title's ring, a
  // pair, or a thread laid out in a row is not arranged by time, so it keeps
  // the other views' rules (Andre, 2026-11-30: "the ring view showing a
  // timeline-like interface and allowing for lateral scrolling").
  const lanesShown = timeBarOn && !pair && !threadLine && !ringIds && !(selectedId && !highlightedChar);
  // The phone's own time bar (Notion "Multiverse (Mobile) build 5/5"), under
  // phone Connections in the lanes on the same terms.
  const phoneBarOn = isTouch && lanesOn && layout.bands.length > 0 && !!layout.bands[0].lane && !pair && !ringIds && !(selectedId && !highlightedChar);
  // The line rule (Notion "Connections: one line rule for every order",
  // 2026-12-01): the orders laid out in time draw their characters' threads,
  // capped; the others (Title, IMDb, Rotten Tomatoes) draw one quiet gray line
  // between neighboring titles, as the Multiverse does, in their reading order.
  // Phones draw the quiet line in the timelines too (Notion "Connections:
  // quiet lines in every order", Andre, 2026-12-14: "I want that just on
  // mobile. Desktop with the colorful lines look fine […] It just gets
  // unusable on phone"): about 2.5 cards across, the bundles read as a mesh.
  const timeSort = sort === 'release' || sort === 'chrono' || sort === 'phase';
  const quietLines = (!timeSort || isTouch) && !threadLine;
  const lineOrder = useMemo(() => new Map(sortTitles(filtered, sort, sortDir).map((t, i) => [t.id, i])), [filtered, sort, sortDir]);

  // Phones (E 5/5): while a title's details are open over the canvas, the
  // canvas dims everything not connected to it and outlines it; nothing
  // moves, so closing leaves the canvas where it was.
  const phoneFocusId = isTouch && viewMode === 'spatial' && drawerId && !guide && !highlightedChar ? drawerId : null;

  // Hover-focus is separate: used only for dimming/labels, not reflow.
  const hoverFocusId = hoveredTitle || selectedId || phoneFocusId;
  const hoverRelatedIds = useMemo(() => {
    if (!hoverFocusId) return null;
    const ft = window.TITLES.find(t => t.id === hoverFocusId);
    if (!ft) return null;
    const set = new Set([hoverFocusId]);
    const cast = new Set(ft.cast.map(primeOf));
    filtered.forEach(t => {
      if (t.id === hoverFocusId) return;
      if (t.cast.some(c => cast.has(primeOf(c)))) set.add(t.id);
    });
    return set;
  }, [hoverFocusId, filtered]);

  // Effective positions: layout + focus reflow + per-card override
  const positions = useMemo(() => {
    const out = {};
    let focusLayout = null;
    // Pair view: the two titles side by side where they meet, with room for the
    // shared characters' labels between them; everything else stays put, dimmed.
    if (pair && basePositions[pair.a] && basePositions[pair.b]) {
      const pa = basePositions[pair.a], pb = basePositions[pair.b];
      const mx = (pa.x + pb.x) / 2 + CARD_W / 2, my = (pa.y + pb.y) / 2 + CARD_H / 2;
      const gap = isTouch ? phonePair(viewportRef.current ? viewportRef.current.clientWidth : window.innerWidth).gap : PAIR_GAP;
      focusLayout = { [pair.a]: { x: mx - gap / 2 - CARD_W / 2, y: my }, [pair.b]: { x: mx + gap / 2 + CARD_W / 2, y: my } };
    } else
    // Desktop, following the thread: the title and its connected titles in
    // one row by release, the threads arcing below it (Andre, 2026-11-16:
    // the panel's list is the timeline, the canvas lines up with it).
    if (threadLine && !guide && focusId && relatedIds && relatedIds.size > 1) {
      const row = [...relatedIds].map(id => window.TITLES.find(t => t.id === id)).filter(Boolean)
        .sort((a, b) => String(a.release || '').localeCompare(String(b.release || '')) || a.id.localeCompare(b.id));
      const at = row.findIndex(t => t.id === focusId);
      const cx = 800, cy = 560, step = CARD_W + LINE_GAP;
      focusLayout = {};
      row.forEach((t, i) => { focusLayout[t.id] = { x: cx + (i - at) * step, y: cy }; });
    } else
    // An open guide keeps its linear route: no ring, as for ringIds (Andre,
    // 2026-11-16: a link with a title and a guide opened on the ring). Phones
    // have no ring at all (E 5/5): the canvas dims around the title instead.
    if (!isTouch && !guide && focusId && relatedIds && relatedIds.size > 1) {
      const scored = ringOrder.map(id => ({ id }));
      const cx = 800, cy = 560;
      const compact = isTouch;
      const ringCaps = compact ? [5, 9, 14, 20] : RING_CAPS;
      const ringRadii = compact ? [340, 600, 860, 1120] : [480, 800, 1120, 1440];
      const placed = { [focusId]: { x: cx, y: cy } };
      // The rings are ellipses, flatter than circles; they were tuned for a
      // 270px card, so their height grows with the card's (Notion "Show
      // posters uncropped": cards are taller), or neighbours overlap.
      const squash = 0.7 * CARD_H / 270;
      let idx = 0;
      for (let ring = 0; ring < ringCaps.length && idx < scored.length; ring++) {
        const cap = Math.min(ringCaps[ring], scored.length - idx);
        const r = ringRadii[ring];
        for (let k = 0; k < cap; k++) {
          const angle = (k / cap) * Math.PI * 2 + (ring % 2) * (Math.PI / cap);
          placed[scored[idx].id] = {
            x: cx + Math.cos(angle) * r,
            y: cy + Math.sin(angle) * r * squash,
          };
          idx++;
        }
      }
      // Neighbouring rings can still bring two cards together where one's
      // angle meets the other's: push the outer one away from the centre
      // until they clear (a few passes settle every ring).
      // The centre card counts as an obstacle but never moves.
      const ids = Object.keys(placed);
      const gapX = CARD_W + 28, gapY = CARD_H + 28;
      for (let pass = 0; pass < 12; pass++) {
        let moved = false;
        for (let i = 0; i < ids.length; i++) {
          for (let j = i + 1; j < ids.length; j++) {
            const a = placed[ids[i]], b = placed[ids[j]];
            if (Math.abs(a.x - b.x) >= gapX || Math.abs(a.y - b.y) >= gapY) continue;
            const da = Math.hypot(a.x - cx, a.y - cy), db = Math.hypot(b.x - cx, b.y - cy);
            const o = da > db ? a : b, d = Math.max(da, db) || 1;
            if (o === placed[focusId]) continue;
            const need = Math.min(gapX - Math.abs(a.x - b.x), gapY - Math.abs(a.y - b.y)) + 4;
            o.x += (o.x - cx) / d * need; o.y += (o.y - cy) / d * need;
            moved = true;
          }
        }
        if (!moved) break;
      }
      focusLayout = placed;
    }

    Object.entries(basePositions).forEach(([id, p]) => {
      const o = overrides[id];
      const f = focusLayout && focusLayout[id];
      out[id] = o ? { x: o.x, y: o.y } : (f ? { x: f.x - CARD_W/2, y: f.y - CARD_H/2 } : p);
    });
    return out;
  }, [basePositions, overrides, focusId, relatedIds, ringOrder, isTouch, pair, guide, threadLine]);

  // Keep the title the app points at in view (Notion "Keep the highlighted
  // title in view", 2026-11-17): one rule for stepping through a character's
  // titles and the thread list's hover and focus. Reads where the card really
  // is (a ring, a trail or the thread's row move cards off their base
  // places), and the room left by the bars, the details panel, the zoom
  // control and anything docked at the bottom. A card fully inside that room
  // keeps the camera still; a cropped one is panned just far enough in, with
  // a margin; the camera zooms out only when the card can't fit at all.
  // Reduce motion jumps. A press or wheel stops the glide (stopCamera).
  const positionsRef = useRef(positions);
  positionsRef.current = positions;
  const followCard = (id) => {
    const vp = viewportRef.current;
    const p = positionsRef.current && positionsRef.current[id];
    if (!vp || !p) return;
    const rect = vp.getBoundingClientRect();
    let left = 24, right = rect.width - 24, top = isTouch ? 56 : 52, bottom = rect.height - (isTouch ? 16 : 60);
    if (!isTouch && (drawerIdRef.current || drawerSubjectRef.current)) right -= drawerW();
    if (isTouch) {
      document.querySelectorAll('.g-dock, .char-pill, .char-card.docked, .spatial-overall.docked').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height && r.top > rect.top + rect.height / 2) bottom = Math.min(bottom, r.top - rect.top - 12);
      });
    }
    // Desktop: clear of Story order's time bar (and the year over its
    // window) at the bottom, and of the pinned character's card where the
    // card would sit under it (Andre, 2026-11-29: stepping through Peter
    // Parker parked cards behind both).
    let block = null, lanesBar = false;
    if (!isTouch) {
      const tb = vp.querySelector('.time-bar');
      lanesBar = !!tb;
      if (tb) { const r = tb.getBoundingClientRect(); if (r.height) bottom = Math.min(bottom, r.top - rect.top - 12); }
      const cc = vp.querySelector('.char-card.pinned') || document.querySelector('.char-card.pinned');
      if (cc) { const r = cc.getBoundingClientRect(); if (r.height) block = { l: r.left - rect.left - 12, r: r.right - rect.left + 12, b: r.bottom - rect.top + 12 }; }
    }
    const v = viewRef.current;
    let scale = v.scale;
    const fit = Math.min((right - left) / CARD_W, (bottom - top) / CARD_H);
    if (scale > fit) scale = fit;
    const cl = v.x + p.x * scale, ct = v.y + p.y * scale;
    const cr = cl + CARD_W * scale, cb = ct + CARD_H * scale;
    let dx = 0, dy = 0;
    if (cl < left) dx = left - cl; else if (cr > right) dx = right - cr;
    // Under the character's card once moved sideways: start below it, if the
    // room below still holds the card.
    if (block && cl + dx < block.r && cr + dx > block.l && bottom - block.b >= CARD_H * scale) top = Math.max(top, block.b);
    if (ct < top) dy = top - ct; else if (cb > bottom) dy = bottom - cb;
    // Story order: a step to another lane (or back) centers the card between
    // the chrome and the time bar, as landing does; moving only as far as
    // needed left the Sacred Timeline's row low, by the time bar, after a
    // trip to What If…? (Andre, 2026-11-29).
    if (dy && lanesBar) dy = (top + bottom) / 2 - (ct + cb) / 2;
    if (!dx && !dy && scale === v.scale) return;
    const next = { x: v.x + dx, y: v.y + dy, scale };
    if (window.MCU_MOTION.reduced()) setView(next); else glideTo(next);
  };
  // A step asks for the follow; it runs once the step has rendered, so it
  // reads the card's place in the new layout.
  const followPendingRef = useRef(null);
  useLayoutEffect(() => {
    const id = followPendingRef.current;
    if (!id) return;
    followPendingRef.current = null;
    followCard(id);
  });

  // Reset overrides when sort/filter changes the layout
  useEffect(() => { setOverrides({}); canvasUndoRef.current = { past: [], future: [] }; }, [sort, sortDir, phaseFilter, typeFilter, budgetFilter, releaseFilter, realityFilter, pageSearch]);

  const selectedTitle = selectedId ? window.TITLES.find(t => t.id === selectedId) : null;
  const drawerTitle = drawerId ? window.TITLES.find(t => t.id === drawerId) : null;
  // The details' back stack (Notion "Explore E 2/5"): hopping to another
  // title from inside the details (a poster in Cast and connections, a row in
  // the thread or a trail) pushes where you were, and ‹ names it and goes
  // back, to the thread or trail too (E 4/5). Opening a title any other way,
  // or closing the details, starts over.
  const [detailBack, setDetailBack] = useState([]);
  const hoppingRef = useRef(false);
  // Follow the thread and a character's trail (Notion "Explore E 4/5") take
  // the details' place: in the desktop panel and in the phone sheet, full
  // height. The details' title (drawerId) stays put underneath; a new title,
  // or closing, leaves them, unless ‹ is bringing one back.
  const exploreRestoreRef = useRef(null);
  useEffect(() => {
    const restore = exploreRestoreRef.current;
    exploreRestoreRef.current = null;
    setExplore(restore);
    if (hoppingRef.current) { hoppingRef.current = false; return; }
    setDetailBack([]);
  }, [drawerId]);
  const hopTo = (id) => {
    if (!drawerId || id === drawerId) return;
    hoppingRef.current = true;
    setDetailBack(b => b.concat({ id: drawerId, explore }));
    setDrawerId(id);
    // Desktop Connections: the canvas follows the details (a pinned
    // character keeps their row: no ring).
    if (!isTouch && desktopView === 'spatial' && !highlightedChar) setSelectedId(id);
  };
  const hopBack = () => {
    const prev = detailBack[detailBack.length - 1];
    if (!prev) return;
    hoppingRef.current = true;
    exploreRestoreRef.current = prev.explore || null;
    setDetailBack(b => b.slice(0, -1));
    setDrawerId(prev.id);
    if (!isTouch && desktopView === 'spatial' && !highlightedChar) setSelectedId(prev.id);
  };
  window.MCU_hopTitle = hopTo;
  // Desktop: a poster hovered in Cast and connections marks its card; the
  // person's block keeps their thread lit (Andre, 2026-11-16).
  const [peekId, setPeekId] = useState(null);
  window.MCU_peekTitle = (id) => setPeekId(id);
  useEffect(() => { setPeekId(null); }, [drawerId]);
  const backEntry = detailBack.length ? detailBack[detailBack.length - 1] : null;
  const backTitle = backEntry ? window.TITLES.find(t => t.id === backEntry.id) : null;
  // ‹ back to a trail names the character; to anything else, the title.
  const detailBackProp = backTitle ? {
    label: backEntry.explore && backEntry.explore.kind === 'trail' ? I18N.charName(backEntry.explore.char) : I18N.titleName(backTitle),
    onBack: hopBack,
  } : null;
  const exploreDesk = !isTouch && desktopView === 'spatial';
  // The character view: on desktop a character from the cast is pinned
  // straight away, in Connections and Titles alike (`?char=`, their card and
  // their Character panel; Notion "A character from the cast opens the same
  // view everywhere", 2026-12-12). Phones keep the trail, with its pin
  // button (Follow {name}'s steps).
  const charView = !!explore && explore.kind === 'trail' && !!highlightedChar && highlightedChar === explore.char;
  const exploreLeave = () => {
    // A pinned character's trail closes back to the details of the title it
    // was opened on; the card and the row stay.
    if (charView) { setExplore(null); return; }
    setExplore(null); if (exploreDesk && drawerId) setSelectedId(drawerId);
  };
  const exploreProps = {
    explore,
    onThread: () => { setHoveredCharacter(null); setPeekId(null); setExplore({ kind: 'thread' }); },
    onTrail: (ch) => {
      setHoveredCharacter(null); setPeekId(null);
      // Desktop pins them straight away, in Connections (their row on the
      // canvas) and in Titles (the list narrowed to them): their card as the
      // stepper and their Character panel in the drawer. Phones open the
      // trail, whose button pins them.
      if (!isTouch) { pinSubject([ch], null, drawerId); return; }
      setExplore({ kind: 'trail', char: ch, from: drawerId });
    },
    onLeave: exploreLeave,
    // A row in the thread or a trail opens that title's details; ‹ comes back
    // to the list (Andre, 2026-11-16: no path built inside the panel, which
    // would only re-create the canvas).
    onOpen: (id) => {
      setPeekId(null);
      if (charView) {
        // A row steps there and opens its details; ‹ (the character's name)
        // comes back to the trail.
        stepTo(id, { details: false });
        hoppingRef.current = id !== drawerId;
        setDetailBack(b => b.concat({ id: drawerId, explore }));
        if (id !== drawerId) setDrawerId(id); else setExplore(null);
        return;
      }
      if (id !== drawerId) hopTo(id); else exploreLeave();
    },
  };
  // Desktop: the trail's character stays lit on the canvas, around the title
  // it started from.
  const trailChar = !isTouch && explore && explore.kind === 'trail' ? explore.char : null;
  const ordered = useMemo(() => sortTitles(filtered, sort, sortDir), [filtered, sort, sortDir, sort === 'title' ? lang : '']);

  // Real filtering, but only for the flat mobile grid/list — they have no layout
  // or viewport to disturb. Derived from `ordered` so the canvas keeps every card.
  const visible = useMemo(() => {
    if (collectionFilter === 'all') return ordered;
    return ordered.filter(t => window.matchesCollection(collectionStates[t.id] || 'none', collectionFilter, t));
  }, [ordered, collectionFilter, collectionStates]);

  // The filter lens's anchor, where its camera lands (resetView): the last
  // seen title in order for Seen (where you left off), else the first (the
  // next to watch).
  const lensAnchorRef = useRef(null);
  lensAnchorRef.current = useMemo(() => {
    if (!lensIds) return null;
    const inLens = ordered.filter(t => lensIds.has(t.id));
    if (!inLens.length) return null;
    return (collectionFilter === 'seen' ? inLens[inLens.length - 1] : inLens[0]).id;
  }, [lensIds, ordered, collectionFilter]);

  // Only speak in collection terms when the collection filter is what emptied
  // the list — otherwise the generic "clear a filter or the search box" is right.
  const emptyCopy = (ordered.length > 0 && visible.length === 0)
    ? window.collectionEmptyCopy(collectionFilter)
    // A search that finds nothing anywhere names it: search finds more than
    // titles now (Earths, eras), so not "No titles match".
    : !filtered.length && searchNarrows && pageSearch.trim() ? { title: tr('empty.query', { q: pageSearch.trim() }) }
    : null;
  // With other filters on, the collection's copy names them ("Nothing on your
  // Watchlist here"), not an empty Watchlist, and Unseen with nothing out
  // says so; the canvas's empty lens says the same (Notion "Filters and
  // sorting: audit every combination", 2026-12-14).
  const collEmpty = window.collectionEmptyCopy(collectionFilter, { narrowed: filtered.length < window.TITLES.length, noneOut: !filtered.some(t => window.MCU_isReleased(t)) });
  const listEmpty = ordered.length > 0 && visible.length === 0 ? collEmpty : emptyCopy;

  // Keyed by prime identity: the threading, a title's connection count, and the
  // titles a hovered or pinned character lights all go by the identity, so
  // every lit line ends in a lit card (Andre, 2026-11-01, replacing the
  // 2026-10-28 rule that a character meant that one portrayal).
  const primeToTitleIds = useMemo(() => {
    const m = {};
    filtered.forEach(t => t.cast.forEach(c => {
      const p = primeOf(c);
      if (!m[p]) m[p] = new Set();
      m[p].add(t.id);
    }));
    return m;
  }, [filtered]);

  // The visible titles a character lights: its whole identity thread.
  const charTitleIds = (c) => (c && primeToTitleIds[primeOf(c)]) || null;

  const activeChar = highlightedChar || hoveredCharacter || trailChar;
  // Every character the highlight covers, so a performer's whole cast list and
  // all their connection threads light up, not just the representative one.
  const activeChars = useMemo(() => {
    if (highlightedChar) return pinnedChars;
    const c = hoveredCharacter || trailChar;
    return c ? [c] : null;
  }, [highlightedChar, pinnedChars, hoveredCharacter, trailChar]);
  // Who each title is here for, for the quiet marker on rows and cards
  // (CharMark in list-parts.tsx; Notion "Titles: show the picked character on
  // each of their title rows", design v2/v3, Andre 2026-11-24). A typed search
  // wins over a pick, so the two never show at once.
  //   search  each title's own matches, grouped by character (a recast's
  //           Peters read "Peter Parker" once); a character matched only by
  //           its actor's credit names the actor, who is what matched.
  //   pick    the picked character's portrayals in that title, the picked one
  //           first, named once; the performer only when the one portrayal
  //           there isn't the picked performer ("Bruce Banner · Edward
  //           Norton"). A performer of several characters (pinnedActor) shows
  //           the one they play in each title.
  // A title matched only by its own name has no entry and keeps its year.
  const charMarks = useMemo(() => {
    const credit = (t, c) => window.MCU_credit(t, c);
    const q = pageSearch.trim();
    if (q && searchCharMatches) {
      const hit = n => !!matchText(n, q, searchNear), heroes = searchHeroes.split(' ');
      const byName = c => heroes.includes(c) || I18N.charNames(c).some(hit);
      const out = {};
      window.TITLES.forEach(t => {
        const chars = searchCharMatches[t.id];
        if (!chars || !chars.length) return;
        const groups = [];
        chars.forEach(c => {
          const p = primeOf(c);
          let g = groups.find(x => x.prime === p);
          if (!g) { g = { prime: p, chars: [], named: false }; groups.push(g); }
          g.chars.push(c);
          if (byName(c)) g.named = true;
        });
        out[t.id] = {
          query: q,
          groups: groups.map(g => {
            // The family's name, unless only a variant's own name matched
            // ("raimi" finds "Peter Parker (Raimi)").
            const family = I18N.charName(g.prime);
            const name = !g.named || g.chars.includes(g.prime) || hit(family) ? family : I18N.charName(g.chars[0]);
            return { chars: g.chars, name, actor: g.named ? null : credit(t, g.chars[0]), actorMatched: !g.named };
          }),
        };
      });
      return out;
    }
    if (!highlightedChar) return null;
    const out = {};
    if (pinnedActor) {
      const mine = pinnedChars || [];
      window.TITLES.forEach(t => {
        const chars = t.cast.filter(c => mine.includes(c) && credit(t, c) === pinnedActor);
        if (chars.length) out[t.id] = { groups: chars.map(c => ({ chars: [c], name: I18N.charName(c), actor: null, actorMatched: false })) };
      });
      return out;
    }
    const prime = primeOf(highlightedChar);
    const usual = window.CHARACTERS[highlightedChar].actor;
    window.TITLES.forEach(t => {
      const chars = t.cast.filter(c => primeOf(c) === prime).sort((a, b) => (b === highlightedChar ? 1 : 0) - (a === highlightedChar ? 1 : 0));
      if (!chars.length) return;
      const actor = chars.length === 1 && credit(t, chars[0]) !== usual ? credit(t, chars[0]) : null;
      out[t.id] = { groups: [{ chars, name: I18N.charName(prime), actor, actorMatched: false }] };
    });
    return out;
  }, [pageSearch, searchCharMatches, searchNear, searchHeroes, highlightedChar, pinnedActor, pinnedChars, lang]);
  // A selected title's ring names its connections on the cards, not on the
  // spokes (Notion "Connections: fewer labels", the ring's "names on the
  // cards", Andre 2026-11-28): each card of the first circle says who else it
  // shares with the selected title in the Char mark line, in place of its
  // year: the top-ranked name, "+N", up to three faces. The selected title's
  // lead is left out, since it is named once under the selected card.
  const ringMarks = useMemo(() => {
    if (isTouch || !ringIds || threadLine || !selectedId || guide || pair) return null;
    const ft = window.TITLES.find(t => t.id === selectedId);
    if (!ft) return null;
    const mine = new Map();
    ft.cast.forEach(c => { const p = primeOf(c); if (!mine.has(p)) mine.set(p, c); });
    const lead = (LEADS[selectedId] || [])[0];
    const out = {};
    // A character hovered or pinned from the cast (Clint Barton): every card
    // of the ring that has them names them, whatever its circle (Andre,
    // 2026-11-28: his lines lit, "but his name doesn't appear on the canvas").
    if (activeChar) {
      const p = primeOf(activeChar);
      const own = mine.get(p) || activeChar;
      (ringOrder || []).forEach(id => {
        const t = window.TITLES.find(x => x.id === id);
        if (t && t.cast.some(c => primeOf(c) === p)) out[id] = { groups: [{ chars: [own], name: I18N.charName(own), actor: null, actorMatched: false }] };
      });
      return out;
    }
    (ringOrder || []).slice(0, RING_CAPS[0]).forEach(id => {
      const t = window.TITLES.find(x => x.id === id);
      if (!t) return;
      const shared = [];
      t.cast.forEach(c => { const own = mine.get(primeOf(c)); if (own && !shared.includes(own) && !(lead && primeOf(own) === primeOf(lead))) shared.push(own); });
      if (!shared.length) return;
      out[id] = { groups: rankShared(shared, selectedId, id, null, null).map(c => ({ chars: [c], name: I18N.charName(c), actor: null, actorMatched: false })) };
    });
    return out;
  }, [isTouch, ringIds, threadLine, selectedId, guide, pair, ringOrder, activeChar, lang]);
  // The Multiverse's cards (Realities Round 8, Andre, 2026-11-30): from 42%
  // up, three faces and "Name +N" in place of the year. The name is the
  // character who links the title to the most other titles; +N counts every
  // other character it shares with any title.
  const multiverseMarks = useMemo(() => {
    // A search keeps its own marks: a character match names them, a title
    // match shows its year (test-charmark).
    if (!timeBarOn || highlightedChar || guide || pair || ringIds || (pageSearch.trim() && !searchElsewhere)) return null;
    const out = {};
    window.TITLES.forEach(t => {
      const seen = new Map();
      // One per identity, the core one when the title has it (No Way Home's
      // Peter Parker, not the first Peter its cast lists).
      t.cast.forEach(c => { const p = primeOf(c); if (reachOf(p) > 1 && (!seen.has(p) || c === p)) seen.set(p, c); });
      if (!seen.size) return;
      // The title's own leads first (Doctor Strange, not Captain Carter, on
      // Multiverse of Madness), then whoever reaches the most titles.
      const lead = (LEADS[t.id] || []).map(primeOf);
      const li = (c) => { const i = lead.indexOf(primeOf(c)); return i < 0 ? 99 : i; };
      const chars = [...seen.values()].sort((x, y) => li(x) - li(y) || reachOf(primeOf(y)) - reachOf(primeOf(x)));
      out[t.id] = { groups: chars.map(c => ({ chars: [c], name: I18N.charName(c), actor: null, actorMatched: false })) };
    });
    return out;
  }, [timeBarOn, highlightedChar, guide, pair, ringIds, pageSearch, lang]);
  // One portrayal reuses its own set; a performer needs the union, memoised so
  // the canvas is not handed a fresh Set on every render.
  const pinnedVisibleIds = useMemo(() => {
    if (!pinnedTitleIds) return null;
    const s = new Set();
    filtered.forEach(t => { if (pinnedTitleIds.has(t.id)) s.add(t.id); });
    return s;
  }, [pinnedTitleIds, filtered]);
  const highlightedIds = (guide ? guideIds : null)
    || (highlightedChar ? pinnedVisibleIds : null)
    || charTitleIds(activeChar);

  // The ids the active canvas filters single out. Collection status and a pinned
  // character are both *dimming* treatments — the cards stay in the layout — so
  // without this, Recenter frames the whole graph including everything dimmed,
  // and a handful of matches sitting far apart on a timeline layout can end up
  // entirely off-screen. Only the pinned character counts, not the hovered one,
  // so passing the cursor over the cast list can't move the viewport.
  const pinnedCharIds = useMemo(() => {
    if (!highlightedChar) return null;
    return pinnedVisibleIds || charTitleIds(highlightedChar);
  }, [highlightedChar, pinnedVisibleIds, primeToTitleIds]);

  const recenterFocusIds = useMemo(() => {
    const sets = [];
    if (collectionFilter !== 'all' && !guide) {
      const s = new Set();
      filtered.forEach(t => {
        if (window.matchesCollection(collectionStates[t.id] || 'none', collectionFilter, t)) s.add(t.id);
      });
      sets.push(s);
    }
    if (pinnedCharIds) sets.push(pinnedCharIds);
    if (guideIds) sets.push(guideIds);
    if (!sets.length) return null;
    const both = sets.reduce((a, b) => new Set([...a].filter(id => b.has(id))));
    return both.size ? both : null;
  }, [filtered, collectionFilter, collectionStates, pinnedCharIds, guideIds, guide]);

  // Read through a ref inside resetView rather than as a dependency. If the
  // match set were a dependency, marking a title seen while "Unseen" is active
  // would change resetView's identity, fire the layout effect and recenter the
  // canvas mid-click — the exact failure §7.1 exists to prevent.
  const recenterFocusRef = useRef(null);
  recenterFocusRef.current = recenterFocusIds;
  // An open guide is framed on its next stop (or its first, once complete)
  // rather than the whole route, on phones and on desktop (Notion "Guide view
  // zooms out to 17%": fitting every stop landed at an unreadable zoom).
  // Read through a ref for the same reason.
  const guideFrameRef = useRef(null);
  const charFrameRef = useRef(null);
  // Phones fit the guide's whole path instead (E 5/5): its stops' ids.
  guideFrameRef.current = guide
    ? ((window.MCU_GUIDE.next(guide, guideOptional, statusOf) || {}).id || (guideStepTitles[0] && guideStepTitles[0].id) || null)
    : null;

  // Phones open each order on the Up next title once something is Seen. Set
  // further down, where Up next is worked out; read through a ref so marking a
  // title seen (which moves Up next on) never recenters the canvas (§7.1).
  const upNextFrameRef = useRef(null);
  // Desktop with a guide open: its module floats over the top of the canvas.
  const deskGuideRef = useRef(false);
  // The last view resetView framed, so the collection arriving can reframe a
  // camera nobody has moved yet.
  const lastResetViewRef = useRef(null);

  // Also read through a ref, and for the same reason: resetView must not gain a
  // selectedId dependency or selecting a card would recenter the canvas. While
  // a card is selected the canvas shows the focus ring layout, whose positions
  // are not basePositions — so framing a match set then would aim the viewport
  // at coordinates the cards are no longer at.
  const selectedIdRef = useRef(null);
  selectedIdRef.current = selectedId;

  // Card drag (Notion "Connections: dragging a card by its poster starts the
  // browser's image drag" and "smooth card dragging"). The press records
  // where the card and the pointer start; each move only stores the pointer,
  // and once per frame the card and its own lines are moved in place (the
  // card's transform, each line's `d`, from lineCurve), with no render. The
  // drop commits the place to `overrides` in one render, which re-places the
  // card's labels. Hover is frozen meanwhile (hoverCard, hoverLine), so
  // nothing under a card that lags the pointer re-dims the canvas.
  const [dragLabelId, setDragLabelId] = useState(null);
  const onCardDragStart = (e, id) => {
    e.stopPropagation();
    if (e.button !== undefined && e.button !== 0) return;
    const start = positions[id] || { x: 0, y: 0 };
    dragRef.current = {
      id,
      sx: e.clientX,
      sy: e.clientY,
      ox: start.x,
      oy: start.y,
      x: start.x,
      y: start.y,
      moved: false,
      scale: view.scale,
      raf: 0,
      el: null,
      lines: null,
    };
    setDraggingId(id);
  };
  // The card and its lines at the drag's current place, straight in the DOM.
  const paintDrag = () => {
    const d = dragRef.current;
    if (!d) return;
    d.raf = 0;
    const vp = viewportRef.current;
    if (!vp) return;
    if (!d.el) {
      d.el = vp.querySelector('.card[data-id="' + d.id + '"]');
      const pos = positionsRef.current || {};
      d.lines = [...vp.querySelectorAll('path[data-a="' + d.id + '"], path[data-b="' + d.id + '"]')].map(path => {
        const a = path.getAttribute('data-a'), b = path.getAttribute('data-b');
        return { path, a, b, pa: pos[a], pb: pos[b], lane: +(path.getAttribute('data-lane') || 0),
          off: +(path.getAttribute('data-off') || 0), straight: path.getAttribute('data-straight') === '1' };
      }).filter(l => l.pa && l.pb);
    }
    const here = { x: d.x, y: d.y };
    if (d.el) d.el.style.transform = `translate(${d.x}px, ${d.y}px) scale(var(--lift, 1))`;
    d.lines.forEach(l => {
      l.path.setAttribute('d', lineCurve(l.a === d.id ? here : l.pa, l.b === d.id ? here : l.pb, l.off, l.lane, l.straight));
    });
  };
  const endCardDrag = () => {
    const d = dragRef.current;
    if (!d) return;
    if (d.raf) cancelAnimationFrame(d.raf);
    dragRef.current = null;
    if (d.moved) {
      const H = canvasUndoRef.current;
      H.past = [...H.past, { id: d.id, from: overrides[d.id] || null, to: { x: d.x, y: d.y } }].slice(-CANVAS_UNDO_STEPS);
      H.future = [];
      setOverrides(prev => ({ ...prev, [d.id]: { x: d.x, y: d.y } }));
    }
    setDragLabelId(null);
    setDraggingId(null);
  };
  const endCardDragRef = useRef(endCardDrag);
  endCardDragRef.current = endCardDrag;
  const paintDragRef = useRef(paintDrag);
  paintDragRef.current = paintDrag;
  // Hover with intent (Notion "Connections: calm hover"). A card lights its
  // lines once the pointer has rested on it for HOVER_IN; leaving it keeps it
  // lit until the pointer rests on empty canvas for HOVER_OUT, so crossing
  // the gap to the next card no longer un-dims the whole canvas in between.
  // A line lights after the pointer rests on it (LINE_IN), so crossing one on
  // the way to a card changes nothing. While a card is held, hovering other
  // cards and lines changes nothing.
  // Leaving a line lets go after LINE_OUT, so a pointer slipping a pixel off
  // a bundle's edge and back keeps it lit (Andre's recording, 2026-11-28: the
  // tooltip blinked off with the pointer resting on the bundle).
  const HOVER_IN = 120, HOVER_OUT = 160, LINE_IN = 160, LINE_OUT = 120;
  const hoverTimer = useRef(0);
  const lineTimer = useRef(0);
  const hoverCard = useCallback((id) => {
    if (dragRef.current && dragRef.current.moved) return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setHoveredTitle(id), id ? HOVER_IN : HOVER_OUT);
  }, []);
  const hoverLine = useCallback((c) => {
    if (dragRef.current) return;
    clearTimeout(lineTimer.current);
    if (c) lineTimer.current = setTimeout(() => setHoveredConnection(c), LINE_IN);
    else lineTimer.current = setTimeout(() => setHoveredConnection(null), LINE_OUT);
  }, []);
  useEffect(() => () => { clearTimeout(hoverTimer.current); clearTimeout(lineTimer.current); }, []);
  // On the time bar a card's hover lets go at once: a dot or a lane hovered
  // there is the focus now (Andre, 2026-11-30: a hovered dot outlines its
  // card, which the last card's hover had left dimmed).
  useEffect(() => { if (barHot || hotLane) { clearTimeout(hoverTimer.current); setHoveredTitle(null); } }, [barHot, hotLane]);
  useEffect(() => {
    const onMove = (e) => {
      const d = dragRef.current;
      if (!d) return;
      // A release outside the window never reaches us: no button held means
      // the drag is over.
      if (e.buttons === 0) { endCardDragRef.current(); return; }
      const dx = (e.clientX - d.sx) / d.scale;
      const dy = (e.clientY - d.sy) / d.scale;
      if (!d.moved && Math.hypot(dx, dy) < 3) return;
      if (!d.moved) { d.moved = true; setDragLabelId(d.id); }
      d.x = d.ox + dx; d.y = d.oy + dy;
      if (!d.raf) d.raf = requestAnimationFrame(() => paintDragRef.current());
    };
    const onUp = () => endCardDragRef.current();
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('blur', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); window.removeEventListener('blur', onUp); };
  }, []);
  useEffect(() => {
    const onMove = (e) => {
      if (!panRef.current.panning) return;
      const dx = e.clientX - panRef.current.sx;
      const dy = e.clientY - panRef.current.sy;
      sampleFlick(e.clientX, e.clientY);
      setView(v => ({ ...v, x: panRef.current.ox + dx, y: panRef.current.oy + dy }));
    };
    const onUp = () => {
      if (!panRef.current.panning) return;
      panRef.current.panning = false;
      startInertia();
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, []);

  // Pan handlers
  const onMouseDown = (e) => {
    if (afterTouch()) return;
    if (e.target.closest('.card') || e.target.closest('.toolbar') || e.target.closest('.drawer')) return;
    armFlick(e.clientX, e.clientY);
    panRef.current = { panning: true, sx: e.clientX, sy: e.clientY, ox: view.x, oy: view.y };
  };

  const onWheel = (e) => {
    e.preventDefault();
    // The Multiverse pans like a design canvas (Andre, 2026-11-30: "if I swipe
    // it with two fingers, that the canvas moves/slides to that given
    // direction"): a two-finger swipe, or a mouse wheel (with Shift, sideways),
    // moves the canvas; a pinch (the browser sends it with Ctrl) or Ctrl/⌘ +
    // wheel zooms. The other layouts keep wheel-to-zoom.
    if (lanesShown && !e.ctrlKey && !e.metaKey) {
      const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? viewportRef.current.clientHeight : 1;
      const dx = (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * k, dy = (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * k;
      setView(v => ({ ...v, x: v.x - dx, y: v.y - dy }));
      return;
    }
    const rect = viewportRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const delta = -e.deltaY * 0.0015;
    // A trackpad pinch: Ctrl (the browser adds it), pixel deltas, and small
    // ones (a mouse notch is 100 or more). It follows the fingers' spread at
    // PINCH_GAIN; everything else keeps the wheel's step.
    const pinch = e.ctrlKey && e.deltaMode === 0 && Math.abs(e.deltaY) < 50;
    const factor = pinch ? Math.exp(-e.deltaY / 100 * PINCH_GAIN) : 1 + delta;
    setView(v => {
      const newScale = Math.min(2, Math.max(Math.min(ZOOM_MIN, v.scale), v.scale * factor));
      if (zoomStepRef.current) return zoomStepRef.current(v, newScale, mx, my);
      const ratio = newScale / v.scale;
      // zoom toward cursor
      const nx = mx - (mx - v.x) * ratio;
      const ny = my - (my - v.y) * ratio;
      return { x: nx, y: ny, scale: newScale };
    });
    if (zoomSettleRef.current) zoomSettleRef.current(delta < 0 ? -1 : 1, mx, my);
  };

  // Zoom about the viewport centre (button + typed-value controls)
  // Phones: the zoom control stays out of the way and shows only while the
  // person zooms (pinch, double-tap or its own buttons), fading out 1.5s after.
  const [zoomPeek, setZoomPeek] = useState(false);
  const zoomPeekTimer = useRef(null);
  const peekZoom = useCallback(() => {
    setZoomPeek(true);
    clearTimeout(zoomPeekTimer.current);
    zoomPeekTimer.current = setTimeout(() => setZoomPeek(false), 1500);
  }, []);
  useEffect(() => () => clearTimeout(zoomPeekTimer.current), []);
  const applyScale = useCallback((next) => {
    const rect = viewportRef.current && viewportRef.current.getBoundingClientRect();
    const cx = rect ? rect.width / 2 : 0, cy = rect ? rect.height / 2 : 0;
    // The direction, for settling a zoom that stops between the overview and
    // the cards (the updater below runs later, at render).
    const s0 = viewRef.current.scale;
    const dir = Math.min(2, Math.max(Math.min(ZOOM_MIN, s0), typeof next === 'function' ? next(s0) : next)) < s0 ? -1 : 1;
    setView(v => {
      const ns = Math.min(2, Math.max(Math.min(ZOOM_MIN, v.scale), typeof next === 'function' ? next(v.scale) : next));
      if (zoomStepRef.current) return zoomStepRef.current(v, ns, cx, cy);
      const ratio = ns / v.scale;
      return { x: cx - (cx - v.x) * ratio, y: cy - (cy - v.y) * ratio, scale: ns };
    });
    if (zoomSettleRef.current) zoomSettleRef.current(dir, cx, cy);
  }, []);
  // Fit to screen (the zoom control's fourth segment; Notion "Canvas: a \"Fit
  // to screen\" button beside the zoom control", Andre, 2026-12-17). The room
  // is the canvas less its chrome, as for the follow rule: the count pill and
  // the zoom on top, the time bar (desktop or phone) and anything docked at
  // the bottom, the details panel at the right. fitRoom gives that room,
  // fitBox the cards' extent in canvas px, and fitTarget the view that puts
  // the one inside the other, centered.
  const fitRoom = () => {
    const vp = viewportRef.current;
    if (!vp) return null;
    const rect = vp.getBoundingClientRect();
    let left = 24, right = rect.width - 24, top = isTouch ? 56 : 64, bottom = rect.height - (isTouch ? 16 : 60);
    if (!isTouch && (drawerIdRef.current || drawerSubjectRef.current)) right -= drawerW();
    vp.querySelectorAll('.time-bar, .p-timebar, .g-dock, .char-pill, .char-card.docked, .spatial-overall.docked').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.height && r.top > rect.top + rect.height / 2) bottom = Math.min(bottom, r.top - rect.top - 12);
    });
    // A lane's name sits over its cards: room for the top lane's.
    if (lanesCanvas) top += isTouch ? 30 : 32;
    return { rect, left, right, top, bottom };
  };
  const fitBox = (pos) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    Object.values(pos).forEach((p) => {
      if (!p) return;
      x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y);
      x1 = Math.max(x1, p.x + CARD_W); y1 = Math.max(y1, p.y + CARD_H);
    });
    return x0 < x1 ? { x0, y0, x1, y1 } : null;
  };
  const fitTarget = () => {
    const room = fitRoom(), box = fitBox(positionsRef.current || {});
    if (!room || !box) return null;
    const w = room.right - room.left, h = room.bottom - room.top;
    // On phones the lanes part as the zoom goes out (phoneLaneGap): the last
    // lane moves down by its index times the gap's change, so the fit is
    // worked out for the gap at the zoom it lands on (a few rounds settle it).
    const lanes = isTouch && lanesCanvas ? layout.bands.filter(b => b.lane).length : 0;
    const grow = (s) => lanes > 1 ? (lanes - 1) * (phoneLaneGap(s) - laneGap) : 0;
    let s = viewRef.current.scale;
    for (let i = 0; i < 6; i++) s = Math.min(1, w / (box.x1 - box.x0), h / (box.y1 - box.y0 + grow(s)));
    // Under the floor when the whole canvas needs it, as the bird's-eye
    // (playIntro); a zoom from there only goes back in. The Multiverse on a
    // phone needs about 2.3% (14,400 canvas px across 327).
    s = Math.max(0.015, s);
    const y1 = box.y1 + grow(s);
    return {
      view: { x: room.left + (w - (box.x1 - box.x0) * s) / 2 - box.x0 * s, y: room.top + (h - (y1 - box.y0) * s) / 2 - box.y0 * s, scale: s },
      gap: lanes ? phoneLaneGap(s) : null,
    };
  };
  const fitView = () => {
    stopZoomTween();
    if (isTouch) peekZoom();
    // The desktop orders with an overview: under CARDS_ABOVE the overview is
    // what fits, sized to the screen; zoom out to it about the middle.
    const vp = viewportRef.current;
    if (clusterable && overview && vp) {
      const t = fitTarget();
      if (!t || t.view.scale < CARDS_ABOVE) {
        const v = viewRef.current, cx = vp.clientWidth / 2, cy = vp.clientHeight / 2;
        zoomTween(ZOOM_MIN, { x: (cx - v.x) / v.scale, y: (cy - v.y) / v.scale }, { x: cx, y: cy }, { x: cx, y: cy });
        return;
      }
    }
    const t = fitTarget();
    if (!t) return;
    // The phone lanes take the gap they'll settle at now, so the view lands on
    // the layout it was worked out for (the settle then has nothing to move).
    if (t.gap != null && t.gap !== laneGap) { laneGapMoveRef.current = true; setLaneGap(t.gap); }
    lastResetViewRef.current = t.view;
    glideTo(t.view);
  };
  const commitZoomEdit = useCallback(() => {
    setZoomEdit(cur => {
      const n = parseFloat(String(cur).replace('%', ''));
      if (!isNaN(n)) applyScale(n / 100);
      return null;
    });
  }, [applyScale]);

  // opts.fit frames a strip's whole set (the filter lens's matches, a pinned
  // character's titles, a guide's route) rather than its anchor; opts.glide
  // moves the camera there smoothly; opts.dry only works the view out and
  // returns it (flyIn compares the two legs); opts.drawer keeps the desktop
  // details panel's width clear even before it has opened.
  // Desktop: a guide's or a pinned character's row fills the room from the
  // left (Notion "Guide and character rows fill the canvas from the left on
  // desktop", Andre, 2026-12-07: stop 1 landed mid-canvas with half the room
  // empty to its left). The camera still centers the current card, but never
  // past the row's ends: the first card stops at the left margin, the last at
  // the right one, and a row that fits starts at the margin. Phones keep
  // centering: about one card fits across.
  const ROW_EDGE = 48;
  // Phones clamp only when given an edge: a pinned character's row (pinScale)
  // and a guide's route start at the screen's edge rather than centering
  // their first title (Andre, 2026-12-08).
  const clampToRow = (x, scale, roomW, edge = null) => {
    const strip = recenterFocusRef.current;
    if ((isTouch && edge == null) || !strip || !strip.size) return x;
    let x0 = Infinity, x1 = -Infinity;
    strip.forEach(id => { const p = basePositions[id]; if (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x + CARD_W); } });
    if (!(x1 > x0)) return x;
    const e = edge == null ? ROW_EDGE : edge;
    const first = e - x0 * scale;
    const last = roomW - e - x1 * scale;
    return last >= first ? first : Math.min(first, Math.max(last, x));
  };
  const resetView = useCallback((opts: { fit?: boolean; glide?: boolean; dry?: boolean; drawer?: boolean; follow?: boolean } = {}) => {
    // Every framing goes through here, so a later reframe can tell whether
    // the visitor has moved the camera since.
    // follow: a reframe because the layout changed under a canvas already on
    // screen (a sort, a filter, an unpin, leaving a guide) glides with the
    // cards instead of cutting (Notion "Motion pass", M3). It still cuts
    // the first framing, and far out on a touch device (under
    // LAYER_MIN_SCALE at either end), which keeps the phone crash fix.
    const follows = (v) => {
      const cur = viewRef.current;
      if (!opts.follow || !cameraFramedRef.current || !canvasShownBeforeRef.current || !cur || !window.MCU_MOTION.plays()) return false;
      return !(isTouch && Math.min(cur.scale, v.scale) < LAYER_MIN_SCALE);
    };
    const frame = (v) => {
      if (opts.dry) return v;
      const glide = opts.glide || follows(v);
      lastResetViewRef.current = v;
      if (glide) glideTo(v); else setView(v);
      return v;
    };
    if (!viewportRef.current) return null;
    if (!opts.dry) {
      // A layout change or Recenter supersedes any remembered pre-selection view.
      selectionReturnRef.current = null;
      cameraFramedRef.current = true;
    }
    const rect = viewportRef.current.getBoundingClientRect();
    // The landing zoom every strip lands and steps at (landScale, above).
    const land = landScale(rect.width, isTouch);
    // Desktop: the room left of the details panel, when it is (or is about
    // to be) open.
    const side = !isTouch && (opts.drawer || drawerIdRef.current || drawerSubjectRef.current) ? drawerW() : 0;
    // Phones: the room above whatever is docked at the bottom.
    const bottom = isTouch ? dockTop(viewportRef.current, rect) : rect.height;
    const colW = CARD_W + 60;
    const gridSort = sort === 'phase' || sort === 'title' || sort === 'imdb' || sort === 'rt';
    // Height of the floating chrome at the top of the viewport that content has
    // to clear. Desktop: the count pill (the whole-catalogue meter sits in the
    // top-right corner there, out of the way). Phone: the count pill and zoom
    // control share the first row, so the meter takes a row of its own beneath
    // them in every order but By Phase.
    // Phones: the count pill at the top of the canvas (the All titles meter
    // that sat under it moved into the card docked at the bottom; Notion
    // "Titles 4/5").
    const chromeTop = isTouch ? 44 : 52;

    // The scale this sort opens at with no filter applied. Used as the yardstick
    // below: framing a match set is only an improvement if it doesn't mean
    // zooming out past the view you'd have had anyway.
    const defaultScale = gridSort
      ? Math.min(1, isTouch
          ? Math.max((rect.width - 32) / canvasW, rect.width / (colW * 3))
          : (rect.width - 32) / canvasW)
      // Timeline layouts open at about 7.5 titles across on desktop and 2.5 on
      // touch (one title step is CARD_W * 1.15), capped at 100%.
      : isTouch ? (phoneZoom || phoneReadScale(rect.width)) : Math.max(ZOOM_MIN, deskReadScale(rect.width));

    // Phones, a guide open: its next stop, centred at the readable zoom this
    // layout opens at, between the top chrome and the guide pill. The route
    // line leads on to the other stops.
    const guideStop = !selectedIdRef.current && !opts.fit ? guideFrameRef.current : null;
    const gp = guideStop && basePositions[guideStop];
    // Desktop: the reading zoom this order opens at (never the fit-everything
    // zoom), the stop centred below the guide's module at the top; the guide's
    // arrows step on from there, and − / Fit still show the whole route.
    if (gp && !isTouch) {
      const scale = Math.max(land, 0.5);
      const top = chromeTop + (deskGuideRef.current ? 72 : 0), pad = 24;
      return frame({
        x: clampToRow((rect.width - side) / 2 - (gp.x + CARD_W / 2) * scale, scale, rect.width - side),
        y: top + (rect.height - top - pad) / 2 - (gp.y + CARD_H / 2) * scale,
        scale,
      });
    }
    // Phones: the guide's next stop at the reading zoom, like every other
    // order (Andre, 2026-11-17). The canvas used to zoom out to fit the
    // guide's whole path (Notion "Explore E 5/5"); since the guide line puts
    // the stops in one row, that fit was a row of thumbnails. ‹ › and the
    // route line lead on along the row.
    if (gp) {
      // In a guide the phone canvas has no top chrome (the count, meter and
      // zoom control step aside); the dock covers the bottom. The landing
      // zoom, as everywhere (it was 85% here until 2026-11-18), with the
      // stop's neighbours peeking in at the sides.
      // The route's row starts at the screen's left edge, as on desktop,
      // rather than centering its first stop (Andre, 2026-12-08: "both
      // character and guide title rows should be closer to the left edge too,
      // not centered on the first card").
      const top = 12;
      return frame({
        x: clampToRow(rect.width / 2 - (gp.x + CARD_W / 2) * land, land, rect.width, 16),
        y: top + (bottom - top) / 2 - (gp.y + CARD_H / 2) * land,
        scale: land,
      });
    }

    // A pinned character: the title the stepper is on, or their first in the
    // current order, at the landing zoom and where a step puts it (stepTo):
    // centred left of the details panel on desktop, above the docked card on
    // phones. Pinning flies in to it over their whole row (flyIn).
    const charStop = !selectedIdRef.current && !opts.fit ? charFrameRef.current : null;
    const cp = charStop && basePositions[charStop];
    if (cp) {
      // Phones in the lanes: as Up next (below), the card under its lane's
      // name, clear of the count pill, centered only where there is room.
      const lanesP = isTouch && !!(layout.bands.length && layout.bands[0].lane);
      const topP = chromeTop + 30 + 8;
      const pin = pinScale(rect.width, isTouch);
      return frame({
        x: clampToRow((rect.width - side) / 2 - (cp.x + CARD_W / 2) * pin, pin, rect.width - side, isTouch ? 16 : null),
        y: lanesP ? topP + Math.max(0, (bottom - topP - CARD_H * pin) / 2) - cp.y * pin : bottom / 2 - (cp.y + CARD_H / 2) * pin,
        scale: pin,
      });
    }

    // Phones, once you've started (at least one title Seen): each order opens
    // on your Up next title, centred between the top chrome and the compact
    // card docked at the bottom, at the phone's reading zoom (the same in every order), its
    // neighbours peeking in. A dimming filter
    // frames its matches instead (below), and first-time visitors and anyone
    // caught up keep the bird's-eye view of the order's start.
    const upStop = isTouch && !selectedIdRef.current && !opts.fit && !(recenterFocusRef.current && recenterFocusRef.current.size)
      ? upNextFrameRef.current : null;
    const up = upStop && basePositions[upStop];
    if (up) {
      const scale = phoneZoom || phoneReadScale(rect.width);
      const dock = viewportRef.current.closest('.m-main');
      const card = dock && dock.querySelector('.spatial-overall.docked');
      const cr = card && card.getBoundingClientRect();
      const bottom = cr && cr.height ? cr.top - rect.top - 8 : rect.height - 14;
      // In the lanes the card's lane name sits above it (30 on screen,
      // LaneLayer): it stays clear of the count pill, and on a short phone
      // (375 × 667) the card sits under it rather than centered.
      const lanes = !!(layout.bands.length && layout.bands[0].lane);
      const top = lanes ? chromeTop + 30 + 8 : chromeTop;
      return frame({
        x: rect.width / 2 - (up.x + CARD_W / 2) * scale,
        y: lanes ? top + Math.max(0, (bottom - top - CARD_H * scale) / 2) - up.y * scale
          : top + (bottom - top) / 2 - (up.y + CARD_H / 2) * scale,
        scale,
      });
    }

    // The filter lens lands on its anchor at the reading zoom (Watchlist and
    // Unseen: the first title in order, the next to watch; Seen: the last,
    // where you left off), centred above whatever is docked at the bottom.
    // Its whole set is the flight's first leg (opts.fit, below).
    const anchor = !selectedIdRef.current && !opts.fit ? lensAnchorRef.current : null;
    const ap = anchor && basePositions[anchor];
    if (ap) {
      const scale = isTouch ? (phoneZoom || phoneReadScale(rect.width)) : Math.max(ZOOM_MIN, deskReadScale(rect.width));
      let bottom = rect.height - (isTouch ? 14 : 24);
      if (isTouch) {
        const dock = viewportRef.current.closest('.m-main');
        const card = dock && dock.querySelector('.spatial-overall.docked');
        const cr = card && card.getBoundingClientRect();
        if (cr && cr.height) bottom = cr.top - rect.top - 8;
      }
      return frame({
        x: rect.width / 2 - (ap.x + CARD_W / 2) * scale,
        y: chromeTop + (bottom - chromeTop) / 2 - (ap.y + CARD_H / 2) * scale,
        scale,
      });
    }

    // A dimming filter is active: frame exactly what it matches. Card positions
    // are not touched — only the viewport moves — so this stays inside the rule
    // that the collection filter must never reflow the graph.
    const focus = recenterFocusRef.current;
    if (focus && focus.size && !selectedIdRef.current) {
      let fx0 = Infinity, fy0 = Infinity, fx1 = -Infinity, fy1 = -Infinity;
      focus.forEach(id => {
        const p = basePositions[id];
        if (!p) return;
        if (p.x < fx0) fx0 = p.x;
        if (p.y < fy0) fy0 = p.y;
        if (p.x + CARD_W > fx1) fx1 = p.x + CARD_W;
        if (p.y + CARD_H > fy1) fy1 = p.y + CARD_H;
      });
      if (isFinite(fx0)) {
        const pad = isTouch ? 28 : 70;
        // A desktop guide's module floats over the top of the canvas (about
        // 70px with its margin): frame the stops below it.
        const topIn = deskGuideRef.current ? 72 : 0;
        const w = fx1 - fx0, h = fy1 - fy0;
        // Phones keep the strip above the docked card; desktop keeps it left
        // of the details panel.
        const below = rect.height - bottom;
        // Always fit the whole match set, however far apart it is. On the
        // release and chronological layouts two matches at opposite ends only
        // fit at around 9%, which is small — but seeing where everything is and
        // zooming in beats being shown a subset with no clue the rest exists.
        // ZOOM_MIN is the only floor.
        const scale = Math.min(1, Math.max(ZOOM_MIN, Math.min(
          (rect.width - side - pad * 2) / w,
          (rect.height - topIn - below - pad * 2) / h
        )));
        return frame({
          x: (rect.width - side) / 2 - (fx0 + w / 2) * scale,
          y: topIn + (rect.height - topIn - below) / 2 - (fy0 + h / 2) * scale,
          scale,
        });
      }
    }

    // Desktop: the zoom control sits in the bottom-left corner (about 46px
    // with its margin), which the timelines leave empty as they step down to
    // the right; a grid that fits is centered above it (Notion "Spatial: the
    // zoom control overlaps title cards").
    const zoomReserve = isTouch ? 0 : 52;
    // Left/top-most card in canvas coords, so we can pad from the real content edge
    let minX = Infinity, minY = Infinity;
    Object.values(basePositions).forEach(p => { if (p.x < minX) minX = p.x; if (p.y < minY) minY = p.y; });
    if (!isFinite(minX)) { minX = 0; minY = 0; }
    // Aim for a legible card size rather than fitting the whole canvas.
    if (gridSort && isTouch && canvasW * defaultScale > rect.width - 32) {
      // Phones: a grid that fits three columns exactly looks complete, so pick a
      // zoom and top offset where the next column and row visibly peek past the
      // right and bottom edges, signalling that the canvas pans. Three whole
      // columns stay on screen. The top offset also clears the count pill.
      const xs = [], ys = [];
      Object.values(basePositions).forEach(p => { if (!xs.includes(p.x)) xs.push(p.x); if (!ys.includes(p.y)) ys.push(p.y); });
      xs.sort((a, b) => a - b); ys.sort((a, b) => a - b);
      const bottom = rect.height;
      // How much of the first card cut by an edge shows, as a share of the card
      // (0 when the edge falls in a gap, so nothing peeks).
      const peek = (starts, size, origin, s, edge) => {
        for (const v of starts) {
          const a = origin + (v - starts[0]) * s, b = a + size * s;
          if (b > edge) return Math.max(0, (edge - a) / (size * s));
        }
        return null; // everything fits: nothing needs to peek
      };
      const miss = (f, lo, hi) => f === null ? 0 : f < lo ? lo - f : f > hi ? f - hi : 0;
      // By Phase also has a band pill above its first row to keep on screen.
      const pill = chromeTop + (sort === 'phase' ? BAND_LABEL_H * defaultScale : 0);
      let best = null;
      for (let s = Math.min(1, defaultScale); s >= defaultScale * 0.8; s -= 0.0025) {
        if (xs.length > 3 && 14 + (xs[2] - xs[0]) * s + CARD_W * s > rect.width) continue;
        const ph = peek(xs, CARD_W, 14, s, rect.width);
        for (let top = pill + 6; top <= pill + 70; top += 2) {
          const pv = peek(ys, CARD_H, top, s, bottom);
          const score = miss(ph, 0.22, 0.6) * 4 + miss(pv, 0.25, 0.6) * 4
            + (1 - s / defaultScale) + (top - pill) / 400;
          if (!best || score < best.score) best = { score, s, top };
        }
      }
      const scale = best ? best.s : defaultScale;
      return frame({ x: 14 - xs[0] * scale, y: (best ? best.top : 14) - ys[0] * scale, scale });
    } else if (gridSort) {
      // Grid layouts: match the grid's width (mobile keeps a legibility floor of ~3 columns)
      const scale = defaultScale;
      const rectH = rect.height - zoomReserve;
      const zoomed = canvasW * scale > rect.width - 32;
      // By Phase is the one grid layout with band labels: leave room above the
      // first row for its pill, below the count pill, as the timelines do.
      const top = sort === 'phase' ? chromeTop + BAND_LABEL_H * scale : 14;
      return frame({
        x: zoomed ? 14 - minX * scale : (rect.width - canvasW * scale) / 2,
        y: canvasH * scale <= rectH - 32 ? (rectH - canvasH * scale) / 2 : top - minY * scale,
        scale,
      });
    } else {
      // Timeline layouts step down one phase band at a time as they move right,
      // so anchoring the top-left corner left most of the screen empty. Centre
      // vertically on the titles actually in view horizontally instead; if they
      // are taller than the viewport, top-align them but keep the leading title
      // (which may sit in a lower band in reverse order) on screen.
      const scale = defaultScale;
      // The Multiverse opens on the Sacred Timeline, centered between the
      // Up next card at the top right and the time bar (Andre, 2026-11-30:
      // the row sat right under Up next on a laptop). Its name sits 30px
      // above its cards; the other lanes are found by their edge cues.
      const main = timeBarOn ? layout.bands.find(b => b.lane === '616') : null;
      if (main) {
        const top = 122, bottomY = rect.height - 176, labelH = 30;
        const h = CARD_H * scale + labelH;
        const yLabel = h <= bottomY - top ? top + (bottomY - top - h) / 2 : top;
        return frame({ x: 14 - minX * scale, y: yLabel + labelH - main.y * scale, scale });
      }
      // Phones in the lanes (Multiverse (Mobile) build 5/5): the Sacred
      // Timeline's name just under the count pill and its cards centered
      // above the docked card, which sits on the time bar (App Screens
      // "Connections · Lanes, Up next").
      const phoneMain = isTouch && layout.bands.length && layout.bands[0].lane ? layout.bands.find(b => b.lane === '616') : null;
      if (phoneMain) {
        const dock = viewportRef.current.closest('.m-main');
        const card = dock && dock.querySelector('.spatial-overall.docked');
        const cr = card && card.getBoundingClientRect();
        const bottom = cr && cr.height ? cr.top - rect.top - 8 : rect.height - 14;
        const top = chromeTop + 30 + 8;
        return frame({ x: 14 - minX * scale, y: top + Math.max(0, (bottom - top - CARD_H * scale) / 2) - phoneMain.y * scale, scale });
      }
      const left = minX - 14 / scale, right = left + rect.width / scale;
      let y0 = Infinity, y1 = -Infinity, leading = null;
      Object.values(basePositions).forEach(p => {
        if (!leading || p.x < leading.x) leading = p;
        if (p.x + CARD_W < left || p.x > right) return;
        if (p.y < y0) y0 = p.y;
        if (p.y + CARD_H > y1) y1 = p.y + CARD_H;
      });
      // Each row has its label BAND_LABEL_H units above it, and the count pill
      // sits at the top-left of the viewport: keep the first label clear of it.
      const pill = chromeTop;
      const top = pill + BAND_LABEL_H * scale;
      const rectH = rect.height - zoomReserve;
      let y = top - minY * scale;
      if (isFinite(y0)) {
        const yTop = y0 - BAND_LABEL_H;
        if ((y1 - yTop) * scale <= rectH - 28 - pill) {
          y = Math.max(rectH / 2 - ((yTop + y1) / 2) * scale, pill - yTop * scale);
        } else {
          y = top - y0 * scale;
          if (leading && (leading.y + CARD_H) * scale + y > rectH - 14) y = rectH - 14 - (leading.y + CARD_H) * scale;
        }
      }
      return frame({ x: 14 - minX * scale, y, scale });
    }
  }, [canvasW, canvasH, basePositions, sort, isTouch, glideTo, timeBarOn, layout]);
  const resetViewRef = useRef(resetView);
  resetViewRef.current = resetView;

  // Zoom levels (Notion "Connections: zoom levels", Round 5, Andre,
  // 2026-11-29). On desktop, below 40%, the plain canvas (no title selected
  // or open, no pinned character, guide, pair view, collection filter or
  // tour) leads to the phase overview: one line per phase, stacked and
  // left-aligned, each a plain heading and every title in the phase as a Mini
  // card, sized to the screen (overviewLayout). The overview is the zoom
  // floor (15%); between it and 42% each card travels from its place on the
  // canvas to its Mini card as you zoom (the blend, below), and settles to
  // one end or the other when the zoom stops. Release and
  // By Phase only, the orders whose groups are the phases; Story order keeps
  // its cards until the Realities work gives it lanes. Phones keep their
  // canvas as it is.
  const overviewSort = sort === 'release' || sort === 'phase';
  const clusterRows = useMemo(() => {
    if (isTouch || !overviewSort || !layout.bands || !layout.bands.length) return null;
    const rows = layout.bands.filter(b => b.phase).sort((u, w) => u.y - w.y)
      .map(b => ({ b, ids: filtered.filter(t => t.phase === b.phase && basePositions[t.id]).map(t => t.id) }))
      .filter(r => r.ids.length);
    if (!rows.length) return null;
    return rows.map(({ b, ids }) => {
      // Reading order: By Phase wraps a phase into several rows.
      ids.sort((u, w) => (basePositions[u].y - basePositions[w].y) || (basePositions[u].x - basePositions[w].x));
      const ts = ids.map(id => window.TITLES.find(t => t.id === id)).filter(Boolean);
      const years = ts.map(t => +String(t.release || '').slice(0, 4)).filter(Boolean);
      const lo = Math.min(...years), hi = Math.max(...years);
      const caption = tr('overview.caption', { n: ids.length, years: !years.length ? '' : lo === hi ? String(lo) : `${lo}–${hi}` });
      return { key: 'p' + b.phase, b, ids, label: tr('phase.label', { n: b.phase }), caption, phase: b.phase, titles: ts };
    });
  }, [isTouch, overviewSort, layout, filtered, basePositions, window.MCU_I18N && window.MCU_I18N.lang]);
  const clusterable = !!clusterRows && desktopView === 'spatial' && !selectedId && !drawerId && !highlightedChar && !guide && !pair && collectionFilter === 'all' && !tour;
  // The overview is sized to the screen, so it follows the viewport's size.
  const [vpSize, setVpSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const vp = viewportRef.current;
    if (!clusterable || !vp) return;
    const set = () => setVpSize(o => (o.w === vp.clientWidth && o.h === vp.clientHeight ? o : { w: vp.clientWidth, h: vp.clientHeight }));
    set();
    if (!window.ResizeObserver) return;
    const ro = new ResizeObserver(set);
    ro.observe(vp);
    return () => ro.disconnect();
  }, [clusterable]);
  const overview = useMemo(() => {
    if (!clusterRows || !vpSize.w) return null;
    const fs = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
    const ov = window.overviewLayout(clusterRows.map(r => r.ids.length), vpSize.w, vpSize.h, fs);
    // Each Mini card's place on screen (viewport pixels), by title.
    const minis = {};
    clusterRows.forEach((row, i) => row.ids.forEach((id, k) => {
      minis[id] = { x: ov.lines[i].x + k * (ov.w + ov.gap), y: ov.lines[i].y + ov.head, w: ov.w, h: ov.h };
    }));
    return { ...ov, minis };
  }, [clusterRows, vpSize]);
  // How far the canvas is into the overview: 0 at CARDS_ABOVE (42%) and over,
  // 1 at the zoom floor, eased in between on the zoom's log scale, so every
  // wheel step moves it the same amount (Andre, 2026-11-29: the timed morph
  // jumped, and the overview held on to the zoom). The zoom drives it, so it
  // follows the gesture both ways; a zoom that stops halfway settles to the
  // nearer end in the direction it was going (zoomSettleRef).
  const blendAt = useCallback((s) => {
    if (s >= CARDS_ABOVE) return 0;
    const u = Math.min(1, Math.log(CARDS_ABOVE / s) / Math.log(CARDS_ABOVE / ZOOM_MIN));
    return u * u * (3 - 2 * u);
  }, [ZOOM_MIN]);
  const blend = clusterable && overview ? blendAt(view.scale) : 0;
  const clustered = blend > 0.999;
  // Whether everything is already on screen, for the Fit to screen button:
  // the overview, or every card inside fitRoom (2px of slack). Worked out
  // once the camera has rested 150ms, not on every frame of a pan.
  const [fits, setFits] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => {
      if (clusterable && clustered) { setFits(true); return; }
      const room = fitRoom(), box = fitBox(positionsRef.current || {});
      if (!room || !box) { setFits(true); return; }
      const v = viewRef.current;
      setFits(v.x + box.x0 * v.scale >= room.left - 2 && v.x + box.x1 * v.scale <= room.right + 2
        && v.y + box.y0 * v.scale >= room.top - 2 && v.y + box.y1 * v.scale <= room.bottom + 2);
    }, 150);
    return () => clearTimeout(id);
  }, [view, positions, laneGap, clusterable, clustered, drawerId, drawerSubject]);
  // Leaving the overview (a Mini card clicked, a zoom in) drops its hover: the
  // Mini card goes away under the pointer with no leave, and its lines and
  // fading stayed on the cards (Andre, 2026-12-02: a click on Captain America
  // landed on the phase rows still half-lit).
  const wasClustered = useRef(clustered);
  useEffect(() => {
    if (wasClustered.current && !clustered) { clearTimeout(hoverTimer.current); setHoveredTitle(null); setHoveredConnection(null); }
    wasClustered.current = clustered;
  }, [clustered]);
  // The overview, a title hovered: its lines run between the Mini cards, so
  // FloatingConnections gets each card placed (in canvas units) where its
  // Mini card sits on screen, centered (Notion "Connections: one line rule
  // for every order": lines on hover in the overview, none at rest).
  const overviewLinePos = useMemo(() => {
    if (!clustered || !overview || !hoveredTitle) return null;
    const out = {};
    Object.entries(overview.minis).forEach(([id, m]) => {
      out[id] = { x: (m.x + m.w / 2 - view.x) / view.scale - CARD_W / 2, y: (m.y + m.h / 2 - view.y) / view.scale - CARD_H / 2 };
    });
    return out;
  }, [clustered, overview, hoveredTitle, view]);
  const scrubbing = blend > 0 && !clustered;
  const zlRef = useRef(null);
  zlRef.current = { on: clusterable && !!overview, overview, positions };
  // A zoom step. Leaving the overview (it was all the way in, now it isn't),
  // the camera is first put where the title nearest the zoom's point (the
  // pointer, or the middle for the zoom control) has its card under that
  // point, at the same spot on its poster; zooming in about that point then
  // keeps it there while it grows out of its Mini card. Otherwise a plain
  // zoom about the point.
  zoomStepRef.current = (v, ns, px, py) => {
    const Z = zlRef.current;
    if (Z.on && blendAt(v.scale) > 0.999 && blendAt(ns) <= 0.999) {
      let best = null, bestD = Infinity;
      Object.keys(Z.overview.minis).forEach(id => {
        const m = Z.overview.minis[id];
        const dx = Math.max(m.x - px, 0, px - m.x - m.w), dy = Math.max(m.y - py, 0, py - m.y - m.h);
        const d = dx * dx + dy * dy;
        if (d < bestD && Z.positions[id]) { best = id; bestD = d; }
      });
      if (best) {
        const m = Z.overview.minis[best], p = Z.positions[best];
        const fx = Math.min(1, Math.max(0, (px - m.x) / m.w)), fy = Math.min(1, Math.max(0, (py - m.y) / m.h));
        return { x: px - (p.x + fx * CARD_W) * ns, y: py - (p.y + fy * CARD_W * 1.5) * ns, scale: ns };
      }
    }
    const r = ns / v.scale;
    return { x: px - (px - v.x) * r, y: py - (py - v.y) * r, scale: ns };
  };
  // A tween of the camera to a zoom, keeping canvas point q on its way from
  // screen point a to b (the settle, a click on a Mini card). Each frame goes
  // through the blend, so the cards travel with it. Reduced motion: no tween.
  const zoomTween = useCallback((to, q, a, b, ms = 380) => {
    stopZoomTween();
    const from = viewRef.current.scale;
    const at = (k) => {
      const sc = Math.exp(Math.log(from) + (Math.log(to) - Math.log(from)) * k);
      const px = a.x + (b.x - a.x) * k, py = a.y + (b.y - a.y) * k;
      return { x: px - q.x * sc, y: py - q.y * sc, scale: sc };
    };
    if (window.MCU_MOTION.reduced()) { setView(at(1)); return; }
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      setView(at(e));
      zoomTweenRef.current = k < 1 ? requestAnimationFrame(step) : 0;
    };
    zoomTweenRef.current = requestAnimationFrame(step);
  }, [stopZoomTween]);
  // After a zoom that leaves the canvas between the two, a short pause, then
  // on to the end it was heading for: out to the overview, in to the cards.
  const settleTimer = useRef(0);
  const settle = useCallback((dir, px, py) => {
    clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      const Z = zlRef.current, v = viewRef.current, b = blendAt(v.scale);
      if (!Z.on || b <= 0 || b > 0.999) return;
      const to = dir < 0 ? ZOOM_MIN : CARDS_ABOVE;
      const q = { x: (px - v.x) / v.scale, y: (py - v.y) / v.scale };
      zoomTween(to, q, { x: px, y: py }, { x: px, y: py });
    }, 160);
  }, [blendAt, zoomTween, ZOOM_MIN]);
  zoomSettleRef.current = isTouch ? null : settle;
  useEffect(() => () => { clearTimeout(settleTimer.current); stopZoomTween(); }, [stopZoomTween]);
  // Coming back to a canvas left halfway (a new order, a closed title),
  // settle to the nearer end.
  useEffect(() => {
    if (!scrubbing) return;
    const vp = viewportRef.current;
    if (vp && !zoomTweenRef.current) settle(blend > 0.5 ? -1 : 1, vp.clientWidth / 2, vp.clientHeight / 2);
  }, [clusterable, sort]);
  // Halfway, each card is drawn between its place on the canvas and its
  // Mini card: moved, scaled down onto it and its bar clipped away, its words
  // and marks fading out. The lines and band labels fade as it starts; the
  // overview's headings fade in near the end; at the floor the Phase lines
  // take over from the cards.
  const blendAnims = useRef(new Map());
  useLayoutEffect(() => {
    const A = blendAnims.current;
    const vp = viewportRef.current, canvasEl = vp && vp.querySelector('.canvas');
    if (!scrubbing || !canvasEl || !overview) { A.forEach(a => a.forEach(x => x.cancel())); A.clear(); return; }
    const v = view, t = blend, s = v.scale, fade = Math.max(0, 1 - 2 * t);
    const bar = (CARD_H - CARD_W * 1.5) * t;
    const set = (key, el, kf) => {
      let list = A.get(key);
      if (!list) { list = []; A.set(key, list); }
      let a = list.find(x => x.effect.target === el);
      if (!a) { a = el.animate([kf, kf], { duration: 1000, fill: 'both' }); a.pause(); a.currentTime = 0; list.push(a); return; }
      a.effect.setKeyframes([kf, kf]);
    };
    Object.keys(overview.minis).forEach(id => {
      const el = canvasEl.querySelector(`.card[data-id="${CSS.escape(id)}"]`), p = positions[id], m = overview.minis[id];
      if (!el || !p) return;
      const bx = (v.x + p.x * s) * (1 - t) + m.x * t, by = (v.y + p.y * s) * (1 - t) + m.y * t;
      const bw = CARD_W * s * (1 - t) + m.w * t;
      set(id, el, { transform: `translate(${(bx - v.x) / s}px, ${(by - v.y) / s}px) scale(${bw / (CARD_W * s)})`, transformOrigin: '0 0', clipPath: `inset(0px 0px ${bar}px 0px round ${CARD_W / 12}px)` });
      const poster = el.querySelector('.card-poster');
      if (poster && poster.nextElementSibling) set(id, poster.nextElementSibling, { opacity: fade });
      if (poster) [...poster.children].slice(1).forEach(c => set(id, c, { opacity: fade }));
    });
  });
  useEffect(() => () => { blendAnims.current.forEach(a => a.forEach(x => x.cancel())); }, []);
  // A hover halfway would dim the other cards and draw lines: not while blending.
  useEffect(() => { if (blend > 0) hoverCard(null); }, [blend > 0]);
  // A click on a Mini card (or Enter on a phase line): the camera travels to
  // its row at the first card level, centered on the title clicked (or on
  // the phase's first five titles), the title growing out of its Mini card on
  // the way.
  const openCluster = useCallback((row, id) => {
    const vp = viewportRef.current;
    if (!vp || !overview) return;
    stopCamera();
    clearTimeout(settleTimer.current);
    const pick = (id && basePositions[id] ? [id] : row.ids.slice(0, 5)).filter(i => basePositions[i]);
    if (!pick.length) return;
    const ps = pick.map(i => basePositions[i]);
    const x0 = Math.min(...ps.map(p => p.x)), x1 = Math.max(...ps.map(p => p.x)) + CARD_W;
    const y0 = Math.min(...ps.map(p => p.y)) - BAND_LABEL_H, y1 = Math.max(...ps.map(p => p.y)) + CARD_H;
    const q = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
    // From the clicked Mini card's place (the middle of the picked ones).
    const ms = pick.map(i => overview.minis[i]).filter(Boolean);
    const a = ms.length ? { x: (Math.min(...ms.map(m => m.x)) + Math.max(...ms.map(m => m.x + m.w))) / 2, y: (Math.min(...ms.map(m => m.y)) + Math.max(...ms.map(m => m.y + m.h))) / 2 } : { x: vp.clientWidth / 2, y: vp.clientHeight / 2 };
    // Start the camera where q sits at a, so the tween leaves the overview there.
    setView({ x: a.x - q.x * ZOOM_MIN, y: a.y - q.y * ZOOM_MIN, scale: ZOOM_MIN });
    viewRef.current = { x: a.x - q.x * ZOOM_MIN, y: a.y - q.y * ZOOM_MIN, scale: ZOOM_MIN };
    zoomTween(CARDS_ABOVE, q, a, { x: vp.clientWidth / 2, y: vp.clientHeight / 2 }, 600);
  }, [basePositions, stopCamera, overview, zoomTween, ZOOM_MIN]);

  // The flight every strip lands with (Notion "Spatial: one landing for every
  // strip", Andre, 2026-11-18; first the filter lens's, 2026-11-17): out to
  // the whole strip, a beat, then in to its anchor at the landing zoom. A
  // strip that already shows at about that zoom, or Reduce motion, lands
  // straight away. A press, touch or wheel stops it (stopGlide). A canvas
  // nobody has framed yet starts on the whole strip rather than gliding out
  // to it.
  // One bird's-eye hold for every flight: a character searched or pinned, a
  // filter lens, a guide, the Multiverse's intro (Andre, 2026-11-30: "make
  // sure it is universal, and that it stays up for 4 seconds"; it was 1s,
  // and 2.4s for the intro; then 3 seconds, Andre, 2026-11-30; then 2.5,
  // Andre, 2026-12-01: "Let's reduce the birdeye view to 2.5 seconds"; then
  // 2, Andre, 2026-12-02: "let's reduce the birdeyes timer to just 2
  // seconds"). Automated browsers keep a short hold, so the QA checks that
  // wait for a landing don't each wait 2s more; the checks read the real
  // value from window.MCU_BIRDS_EYE_HOLD.
  const BIRDS_EYE_HOLD = 2000;
  window.MCU_BIRDS_EYE_HOLD = BIRDS_EYE_HOLD;
  const FLY_HOLD = navigator.webdriver ? 1000 : BIRDS_EYE_HOLD;
  const INTRO_HOLD = navigator.webdriver ? 2400 : BIRDS_EYE_HOLD;
  const flyIn = (opts: { drawer?: boolean } = {}) => {
    clearTimeout(lensFlightRef.current);
    lensFlightRef.current = null;
    const there = resetView({ ...opts, dry: true });
    if (!there) return;
    const strip = recenterFocusRef.current;
    const whole = strip && strip.size > 1 && !window.MCU_MOTION.reduced() ? resetView({ ...opts, fit: true, dry: true }) : null;
    if (!whole || whole.scale >= there.scale * 0.9) { resetView({ ...opts, glide: cameraFramedRef.current && !window.MCU_MOTION.reduced() }); return; }
    resetView({ ...opts, fit: true, glide: cameraFramedRef.current });
    lensFlightRef.current = setTimeout(() => { lensFlightRef.current = null; resetViewRef.current({ ...opts, glide: true }); }, FLY_HOLD);
  };

  // Reset view whenever layout changes
  // (not when only the phone lanes' gap settled: laneGapMoveRef).
  useLayoutEffect(() => {
    if (laneGapMoveRef.current) { laneGapMoveRef.current = false; return; }
    if (!pendingStepRef.current) frameCanvas();
  }, [resetView]);

  // Recentering because the user changed a filter is intentional. Recentering
  // because the *contents* of the match set changed — someone marked a title
  // seen — is the bug §7.1 describes, so this keys off the filter identity
  // only and never off the matched ids.
  const prevFocusKey = useRef(null);
  // A layout effect, so the lens's flight starts before the first paint (the
  // layout effect above has already put the camera on the anchor).
  useLayoutEffect(() => {
    const key = `${collectionFilter}|${highlightedChar || ''}`;
    if (prevFocusKey.current === null) { prevFocusKey.current = key; return; }
    if (prevFocusKey.current === key) return;
    prevFocusKey.current = key;
    clearTimeout(lensFlightRef.current);
    // A selected card owns the viewport — the ring-layout auto-fit below is
    // driving it, and stepping on that would fight it mid-animation.
    if (selectedIdRef.current || pendingStepRef.current) return;
    // The filter lens lands in one motion (Andre, 2026-11-17: start zoomed
    // out, then zoom in): out to the whole packed set while the cards pack,
    // a beat, then in to the anchor at the reading zoom. A press, touch or
    // wheel stops it (stopGlide). Reduce motion goes straight to the anchor.
    if (lensAnchorRef.current) { flyIn(); return; }
    resetView({ follow: true });
  }, [collectionFilter, highlightedChar, resetView]);
  useEffect(() => () => clearTimeout(lensFlightRef.current), []);

  // Entering Spatial (from List or Grid on touch, from List on desktop) mounts a
  // fresh canvas whose camera was never framed (it would open at 100% on the
  // top-left corner). Frame it, unless a card is already selected (opened from a
  // detail sheet or the List's drawer): the focus-ring auto-fit owns it then.
  const spatialShown = isTouch ? viewMode === 'spatial' : desktopView === 'spatial';
  // A swipe on the desktop canvas is the canvas's: no back or forward
  // gesture (index.css html[data-canvas]), and the wheel's default is
  // cancelled in a listener that isn't passive, as React's own onWheel is
  // (Andre, 2026-11-30: a fast swipe went back a page). A scrolling area
  // inside the canvas keeps its own wheel.
  useEffect(() => {
    const on = !isTouch && spatialShown;
    if (on) document.documentElement.dataset.canvas = ''; else delete document.documentElement.dataset.canvas;
    const vp = viewportRef.current;
    if (!on || !vp) return;
    const stop = (e) => {
      for (let n = e.target; n && n !== vp; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if ((/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight) || (/(auto|scroll)/.test(cs.overflowX) && n.scrollWidth > n.clientWidth)) return;
      }
      e.preventDefault();
    };
    vp.addEventListener('wheel', stop, { passive: false });
    return () => { vp.removeEventListener('wheel', stop); delete document.documentElement.dataset.canvas; };
  }, [isTouch, spatialShown]);
  // True once the canvas has shown its cards: from then on a card that mounts
  // is one a filter brought back, and it fades in. Reset while the canvas is
  // hidden, so opening Spatial again shows every card at once.
  const cardsShownRef = useRef(false);
  useEffect(() => { cardsShownRef.current = spatialShown; }, [spatialShown]);

  // The desktop details drawer opens below the toolbar (its height changes with
  // the width and language), so the view switch, language and account stay
  // usable while a title is open.
  useLayoutEffect(() => {
    if (isTouch) return;
    const bar = document.querySelector('.toolbar');
    if (!bar) return;
    const set = () => document.documentElement.style.setProperty('--tb-h', bar.offsetHeight + 'px');
    set();
    if (!window.ResizeObserver) return;
    const ro = new ResizeObserver(set);
    ro.observe(bar);
    return () => ro.disconnect();
  }, [isTouch]);
  useLayoutEffect(() => {
    if (!spatialShown) { cameraFramedRef.current = false; return; }
    if (!selectedIdRef.current && !pendingStepRef.current) frameCanvas();
  }, [spatialShown]);

  // Remember the camera when a card becomes selected; when the selection clears,
  // glide back so the visitor returns to where they were (e.g. Phase 6) rather
  // than the focus ring's spot near Phase 1. If they moved on to another card
  // through the ring, centre that card's layout position at the original zoom.
  // An unframed camera (selection opened straight into Spatial) gets a normal
  // reset instead.
  const prevSelectedRef = useRef(null);
  // (A layout effect, as the auto-fit below: the camera and the cards start
  // in the same frame.)
  useLayoutEffect(() => {
    const prev = prevSelectedRef.current;
    prevSelectedRef.current = selectedId;
    if (selectedId && !prev) {
      // Whether the card was picked on the canvas itself (onCardTap), as
      // opposed to Up next, search, a guide stop or the address.
      const fromCanvas = canvasPickRef.current === selectedId;
      canvasPickRef.current = null;
      selectionReturnRef.current = { view: cameraFramedRef.current ? viewRef.current : null, id: selectedId, fromCanvas };
      return;
    }
    if (selectedId || !prev) return;
    const back = selectionReturnRef.current;
    selectionReturnRef.current = null;
    // Cleared by a reset (Back to home, a sort or layout change): no return.
    if (!back || !viewportRef.current) return;
    const p = basePositions[prev];
    const rect = viewportRef.current.getBoundingClientRect();
    // The title travels back on one line with the camera (glideTo, anchor).
    const home = p ? { id: prev, c1: { x: p.x + CARD_W / 2, y: p.y + CARD_H / 2 } } : undefined;
    const centreOn = (scale) => glideTo({
      x: rect.width / 2 - (p.x + CARD_W / 2) * scale,
      y: rect.height / 2 - (p.y + CARD_H / 2) * scale,
      scale,
    }, undefined, home);
    // A pinned character or an open guide keeps its stepper's behaviour.
    if (highlightedChar || guide) {
      if (!back.view) { resetView(); return; }
      if (prev === back.id || !p) { glideTo(back.view); return; }
      centreOn(back.view.scale);
      return;
    }
    if (!p) { if (back.view) glideTo(back.view); else resetView(); return; }
    // The view lands on the title whose details just closed (V3 Tasks,
    // "Refocus view…"): a card clicked on the canvas is still in view from
    // where the camera was, so that return trip stays as it was; a title
    // opened from elsewhere (Up next, search, a guide stop, Part of, the
    // address) is centred instead, at a readable zoom (the stepper's floor).
    const v = back.view;
    // Only a card picked on the canvas returns the camera exactly: one opened
    // from Up next is centred even when it happened to be on screen already.
    const fits = v && prev === back.id && back.fromCanvas && (() => {
      const left = p.x * v.scale + v.x, top = p.y * v.scale + v.y;
      return left >= 8 && top >= 8 && left + CARD_W * v.scale <= rect.width - 8 && top + CARD_H * v.scale <= rect.height - 8;
    })();
    if (fits) glideTo(v, undefined, home);
    else centreOn(isTouch ? (phoneZoom || phoneReadScale(rect.width)) : Math.max(v ? v.scale : 0, deskReadScale(rect.width)));
    refocusAfterKeyboard(`.card[data-id="${prev}"] button`);
  }, [selectedId]);

  // After the details close, keyboard users get focus back on the title itself
  // (its card's or row's first button) rather than wherever they opened it.
  const refocusAfterKeyboard = (selector) => {
    if (lastInput !== 'keyboard') return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const el = document.querySelector(selector);
      if (el) el.focus({ preventScroll: true });
    }));
  };

  // The List, phone List and Grid: when a title's details close, its row
  // scrolls into view (below the pinned headers) and flashes briefly. A pinned
  // character or a guide keep their own stepping; Back to home goes to the top.
  // On phones, the Up next title has no row (nothing scrolls) and a title in a
  // folded run of seen titles brings the fold into view, still folded.
  const prevDrawerRef = useRef(null);
  useEffect(() => {
    const prev = prevDrawerRef.current;
    prevDrawerRef.current = drawerId;
    if (!prev || drawerId || spatialShown || highlightedChar || guide || homePendingRef.current) return;
    requestAnimationFrame(() => {
      let row = [...document.querySelectorAll(`[data-row-id="${prev}"]`)].find(el => !el.classList.contains('un-inline'));
      if (!row) return;
      // Folded away: the nearest fold header above the row stands in for it.
      const fold = row.closest('.m-fx.shut');
      const heads = fold ? [...document.querySelectorAll('.m-run.shut')].filter(h => h.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING) : [];
      const target = fold ? heads[heads.length - 1] : row;
      if (!target) return;
      window.MCU_scrollInArea(target, 'nearest', !stepReducedMotion());
      if (!fold && !stepReducedMotion()) {
        row.classList.remove('refocus-flash');
        void row.offsetWidth;
        row.classList.add('refocus-flash');
        setTimeout(() => row.classList.remove('refocus-flash'), 1200);
      }
      if (!fold) refocusAfterKeyboard(`[data-row-id="${prev}"] .dl-open, [data-row-id="${prev}"] .m-lrow-open, [data-row-id="${prev}"] .m-card-open, [data-row-id="${prev}"] button`);
    });
  }, [drawerId]);

  // Auto-fit view to focused layout when a card is selected. A layout
  // effect: the camera starts in the frame the cards start moving, so the
  // selected title travels as one (glideTo, anchor).
  useLayoutEffect(() => {
    if (!selectedId || !viewportRef.current || !relatedIds) return;
    const p0 = positions[selectedId];
    if (isTouch) {
      // No ring on phones (E 5/5): fly to the card (Up next, See connections)
      // at the visit's zoom, centered above whatever is docked at the bottom.
      if (!p0) return;
      const rect = viewportRef.current.getBoundingClientRect();
      const scale = phoneZoom || phoneReadScale(rect.width);
      let bottom = rect.height;
      document.querySelectorAll('.g-dock, .char-pill, .char-card.docked, .spatial-overall.docked').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height && r.top > rect.top) bottom = Math.min(bottom, r.top - rect.top - 8);
      });
      glideTo({
        x: rect.width / 2 - (p0.x + CARD_W/2) * scale,
        y: bottom / 2 - (p0.y + CARD_H/2) * scale,
        scale,
      });
      return;
    }
    // Following the thread: the row centered on the title beside the panel,
    // about five and a half cards across, the next one cut by the edge so the
    // row reads as going on (Andre, 2026-11-16); the rest is a pan away.
    if (threadLine && !guide) {
      if (!p0) return;
      const rect = viewportRef.current.getBoundingClientRect();
      const w = rect.width - drawerW();
      const scale = Math.max(0.4, Math.min(1, w / (5.5 * (CARD_W + LINE_GAP))));
      // Centered on the title, unless that leaves room empty at an end of
      // the row (Thor comes first in its own thread): then the row starts
      // or ends at the edge, and a row that fits is centered whole.
      let x0 = Infinity, x1 = -Infinity;
      relatedIds.forEach(id => { const p = positions[id]; if (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x + CARD_W); } });
      const pad = 24;
      let x = w / 2 - (p0.x + CARD_W / 2) * scale;
      if ((x1 - x0) * scale <= w - pad * 2) x = w / 2 - (x0 + x1) / 2 * scale;
      else x = Math.min(pad - x0 * scale, Math.max(w - pad - x1 * scale, x));
      // The arcs hang below the row, so the row sits a little above center.
      glideTo({ x, y: rect.height / 2 - (p0.y + CARD_H / 2 + ARC_MAX / 2) * scale, scale });
      return;
    }
    // An open guide keeps its route (no ring): centre the selected card left
    // of the details, below the guide's card, at a readable zoom.
    if (guide) {
      if (!p0) return;
      const rect = viewportRef.current.getBoundingClientRect();
      const v = viewRef.current, w = rect.width - drawerW();
      // A card already in view (a click on the canvas) stays where it is.
      const left = p0.x * v.scale + v.x, top = p0.y * v.scale + v.y;
      if (left >= 8 && top >= 8 && left + CARD_W * v.scale <= w - 8 && top + CARD_H * v.scale <= rect.height - 8) return;
      const scale = Math.max(v.scale, deskReadScale(rect.width));
      setView({ x: w / 2 - (p0.x + CARD_W / 2) * scale, y: 36 + (rect.height - 36) / 2 - (p0.y + CARD_H / 2) * scale, scale });
      return;
    }
    // The selected title and its first circle, not every circle: the outer
    // ones run off the edges at a readable zoom (Andre, 2026-11-16). The
    // selected title is always the center: the zoom fits the farthest card
    // of the first circle on either side of it. (Centering the circle's
    // bounding box put a title with a lopsided circle off center: Ironheart,
    // with one connected title, landed 204px left of the middle; Notion
    // "Connections: a selected title lands off center".)
    if (!p0) return;
    const ids = (ringOrder || []).slice(0, RING_CAPS[0]);
    const cx = p0.x + CARD_W / 2, cy = p0.y + CARD_H / 2;
    let reachX = CARD_W / 2, reachY = CARD_H / 2;
    ids.forEach(id => {
      const p = positions[id];
      if (!p) return;
      reachX = Math.max(reachX, Math.abs(p.x + CARD_W / 2 - cx) + CARD_W / 2);
      reachY = Math.max(reachY, Math.abs(p.y + CARD_H / 2 - cy) + CARD_H / 2);
    });
    const rect = viewportRef.current.getBoundingClientRect();
    const drawerOffset = drawerW();
    // An open guide's module floats over the top: fit the ring below it.
    const topIn = deskGuideRef.current ? 72 : 0;
    const availW = rect.width - drawerOffset - 80;
    const availH = rect.height - topIn - 80;
    const scale = Math.max(0.45, Math.min(availW / (reachX * 2), availH / (reachY * 2), 0.85));
    // The camera glides there with the cards, on their own time and curve
    // (600ms, the standard curve: spatial-card's MOVE), so the selected card
    // travels to the middle as one movement and its circle forms around it
    // (Notion "Motion pass"; Andre, 2026-12-13: "the main card kind of jumps
    // around"). It used to cut, while the cards took 600ms to arrive.
    glideTo({
      x: (rect.width - drawerOffset) / 2 - cx * scale,
      y: topIn + (rect.height - topIn) / 2 - cy * scale,
      scale,
    }, 600, { id: selectedId, c1: { x: cx, y: cy } });
  }, [selectedId, relatedIds, isTouch, guide, threadLine]);
  // Following the thread: a row hovered or focused in the panel brings its
  // card into view as soon as it is cropped (scanning the list stays calm).
  // Not in the first moments: the pointer that pressed Follow the thread
  // lands on a row as the list appears, which is not a request to move.
  const lineSinceRef = useRef(0);
  useEffect(() => { if (threadLine) lineSinceRef.current = performance.now(); }, [threadLine]);
  useEffect(() => {
    if (!threadLine || !peekId || !viewportRef.current) return undefined;
    if (performance.now() - lineSinceRef.current < 900) return undefined;
    // A short beat, so running the pointer down the list doesn't jitter the
    // camera; a card partly cropped counts (the follow rule, above).
    const id = setTimeout(() => followCard(peekId), 120);
    return () => clearTimeout(id);
  }, [peekId, threadLine]);

  // Touch gestures for the spatial canvas: pan, pinch, double-tap zoom, tap-background clear
  const touchRef = useRef(null);
  const lastTapRef = useRef(null);
  const onTouchStart = (e) => {
    touchActiveRef.current = Date.now();
    if (e.target instanceof Element && e.target.closest('.zoom-ctl')) { touchRef.current = null; return; }
    if (e.touches.length === 2) {
      const a = e.touches[0], b = e.touches[1];
      const rect = viewportRef.current.getBoundingClientRect();
      touchRef.current = {
        mode: 'pinch',
        d: Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY) || 1,
        scale: view.scale, vx: view.x, vy: view.y,
        mx: (a.clientX + b.clientX) / 2 - rect.left,
        my: (a.clientY + b.clientY) / 2 - rect.top,
      };
    } else if (e.touches.length === 1) {
      const t = e.touches[0];
      const el = e.target instanceof Element ? e.target : null;
      armFlick(t.clientX, t.clientY);
      touchRef.current = {
        mode: 'pan', sx: t.clientX, sy: t.clientY, vx: view.x, vy: view.y, moved: false,
        onCard: !!(el && el.closest('.card, .m-focuspop')),
      };
    }
  };
  const onTouchMove = (e) => {
    const s = touchRef.current;
    if (!s) return;
    if (s.mode === 'pinch' && e.touches.length === 2) {
      const a = e.touches[0], b = e.touches[1];
      const d = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY) || 1;
      // The spread at PINCH_GAIN (see there), and the point that was between
      // the fingers stays between them as they move.
      const ns = Math.min(2, Math.max(ZOOM_MIN, s.scale * Math.pow(d / s.d, PINCH_GAIN)));
      const ratio = ns / s.scale;
      const rect = viewportRef.current.getBoundingClientRect();
      const mx = (a.clientX + b.clientX) / 2 - rect.left, my = (a.clientY + b.clientY) / 2 - rect.top;
      setView({ x: mx - (s.mx - s.vx) * ratio, y: my - (s.my - s.vy) * ratio, scale: ns });
      peekZoom();
    } else if (s.mode === 'pan' && e.touches.length === 1) {
      const t = e.touches[0];
      const dx = t.clientX - s.sx, dy = t.clientY - s.sy;
      if (!s.moved && Math.hypot(dx, dy) < 6) return;
      s.moved = true;
      sampleFlick(t.clientX, t.clientY);
      setView(v => ({ ...v, x: s.vx + dx, y: s.vy + dy }));
    }
  };
  const onTouchEnd = (e) => {
    touchActiveRef.current = Date.now();
    const s = touchRef.current;
    touchRef.current = null;
    // A pinch sets the zoom for the rest of the visit (E 5/5).
    if (s && s.mode === 'pinch') phoneZoom = viewRef.current.scale;
    // A finger that was moving throws the canvas; a tap falls through to the
    // tap and double-tap handling below.
    if (s && s.mode === 'pan' && s.moved) { startInertia(); return; }
    if (!s || s.mode !== 'pan' || s.moved) return;
    const now = Date.now();
    const last = lastTapRef.current;
    const isDouble = last && now - last.t < 300 && Math.hypot(s.sx - last.x, s.sy - last.y) < 34;
    lastTapRef.current = { t: now, x: s.sx, y: s.sy };
    if (s.onCard) return;
    if (isDouble) {
      // Double-tap on empty canvas switches between the overview and a
      // closer, reading view, about the point tapped (E 5/5).
      peekZoom();
      const rect = viewportRef.current.getBoundingClientRect();
      const mx = s.sx - rect.left, my = s.sy - rect.top;
      const over = phoneOverviewScale(rect.width), close = phoneReadScale(rect.width);
      const v = viewRef.current;
      const ns = v.scale < (over + close) / 2 ? close : over;
      const r = ns / v.scale;
      phoneZoom = ns;
      glideTo({ x: mx - (mx - v.x) * r, y: my - (my - v.y) * r, scale: ns });
    } else {
      // Closing a title's rings brings the hidden cards straight back; the
      // click the browser synthesizes after this tap would then land on
      // whichever card is under the finger, so cancel it.
      if (selectedIdRef.current && e && e.cancelable) e.preventDefault();
      setSelectedId(null);
      setPair(null);
      setHoveredConnection(null);
    }
  };

  // The phone lanes part as the zoom settles (phoneLaneGap): once a zoom
  // (a pinch, a double-tap, a tap on a card, a glide) has rested a moment,
  // with no finger down and the time bar not held, the lanes glide apart or
  // together with the cards' own 600ms glide, and the camera glides with
  // them so the point in the middle of the canvas keeps its place between
  // its lanes. Following every frame of a pinch would retarget the cards'
  // glide each frame and hide the lines throughout (a new layout hides them
  // until the cards land). Held, the bar's 85% zoom leaves the gap as it
  // was (the bar's lane rows and landings read these lanes). Reduce Motion
  // moves at once. Not while the pair view is open: its own glide zooms out,
  // and the lanes re-spacing under it is a new layout, which closes the pair
  // view (Andre, 2026-12-14: a tap on a gray line showed the pair's names,
  // then lost them as the zoom ended; a second tap worked). The gap settles
  // once the pair view closes.
  useEffect(() => {
    if (!isTouch || !lanesCanvas) { if (laneGap) setLaneGap(0); return undefined; }
    if (pair) return undefined;
    let timer = 0;
    const settle = () => {
      if (touchRef.current || barHold) { timer = window.setTimeout(settle, 200); return; }
      const v = viewRef.current, want = phoneLaneGap(v.scale);
      // Less than 2px a lane on screen: not worth a glide.
      if (Math.abs(want - laneGap) * v.scale < 2) return;
      const vp = viewportRef.current, bands = layout.bands.filter(b => b.lane);
      let dy = 0;
      if (vp && bands.length) {
        const c = (vp.clientHeight / 2 - v.y) / v.scale;
        // Everything in a lane moves with it, by its index times the change,
        // so the lane under the middle (whole lanes, not a fraction) keeps its
        // place on screen; a tapped card eased to the middle stays there.
        const f = Math.max(0, Math.min(bands.length - 1, Math.floor((c - bands[0].y) / (LANE_H_PHONE + laneGap))));
        dy = f * (want - laneGap) * v.scale;
      }
      laneGapMoveRef.current = true;
      setLaneGap(want);
      if (!dy) return;
      const next = { ...v, y: v.y - dy };
      if (window.MCU_MOTION.reduced()) setView(next); else glideTo(next);
    };
    // A glide's view is already its end, so a zooming glide settles the gap
    // at once: the lanes re-space while the camera flies, in one motion,
    // rather than 220ms into the flight, which retargeted the camera
    // mid-way and re-laid out the lanes under it (Notion "Phone, pinning a
    // character: the lane names jump and vanish", 2026-12-08).
    timer = window.setTimeout(settle, glideZoomRef.current ? 0 : 220);
    return () => clearTimeout(timer);
  }, [isTouch, lanesCanvas, view.scale, laneGap, barHold, !!pair]);

  // Desktop Settings takes the details drawer's place, so a title opened while
  // it is up would load behind it (Notion V4 Tasks, "Close Settings when a
  // title is opened"). Clicking a title closes Settings and shows that
  // title's details, even the one already open behind it (which a second
  // click would otherwise close).
  const settingsOpenRef = useRef(settingsOpen);
  settingsOpenRef.current = settingsOpen;
  const toggleDetails = (id) => {
    if (settingsOpen) { setSettingsOpen(false); setDrawerId(id); return; }
    setDrawerId(drawerId === id ? null : id);
  };
  // Every other way in (search, Up next, the stepper, a guide's stops): a new
  // title in the drawer closes Settings.
  const lastDrawerRef = useRef(drawerId);
  useEffect(() => {
    if (drawerId && drawerId !== lastDrawerRef.current && settingsOpenRef.current) setSettingsOpen(false);
    lastDrawerRef.current = drawerId;
  }, [drawerId]);

  // Phones, zoomed out (Andre, 2026-12-07: "when you tap a card on a zoomed
  // out view on the canvas, maybe we could zoom in a bit, while the bottom
  // panel opens up? Not all the way"): below the overview's card style
  // (PHONE_OVERVIEW_BELOW), a tap on a card eases the canvas in toward it as
  // the details sheet opens. Twice the zoom, at most halfway from there to
  // the reading zoom (about 70% on a 390-wide phone), with the card in the
  // middle of the canvas. Closing the sheet keeps that view. At or above
  // PHONE_OVERVIEW_BELOW nothing moves, as before. Reduce Motion jumps.
  // A guide's stops keep the guide's own camera, so not in a guide.
  const phoneTapZoom = (id) => {
    if (!isTouch || viewMode !== 'spatial' || guide || !viewportRef.current) return;
    const v = viewRef.current, p = positions[id];
    if (!p || v.scale >= PHONE_OVERVIEW_BELOW) return;
    const rect = viewportRef.current.getBoundingClientRect();
    const cap = (PHONE_OVERVIEW_BELOW + phoneReadScale(rect.width)) / 2;
    const ns = Math.max(v.scale, Math.min(cap, v.scale * 2));
    const next = { x: rect.width / 2 - (p.x + CARD_W / 2) * ns, y: rect.height / 2 - (p.y + CARD_H / 2) * ns, scale: ns };
    phoneZoom = ns;
    if (window.MCU_MOTION.reduced()) setView(next); else glideTo(next, 320);
  };

  const onCardTap = (id) => {
    // Step 2 of the first visit's tour: the tap ends the step; the details
    // open once the card and highlight have gone (the step 3 change below),
    // not under them (Andre, 2026-11-27).
    if (tourStep === 2) { tourPickRef.current = id; setTourByAction(true); setTour(3); return; }
    setPair(null);
    canvasPickRef.current = id;
    if (settingsOpen && !isTouch) {
      setSettingsOpen(false);
      if (drawerId === id) return;
    }
    // In a guide, a click on one of its stops makes it the current stop, so
    // the guide's stepper and arrows follow (Andre, 2026-12-07: clicking
    // Shang-Chi in Before Doomsday left the stepper on stop 1; the arrow keys
    // moved it).
    if (guide && (guide.target === id || guideStepTitles.some(t => t.id === id))) setStepId(id);
    // With a character pinned the canvas keeps their layout: a tap makes the
    // title current (if it is theirs) and opens its details, without the
    // connections ring.
    if (highlightedChar) {
      if (pinnedCharIds && pinnedCharIds.has(id)) setStepId(id);
      setDrawerId(!isTouch && drawerId === id ? null : id);
      phoneTapZoom(id);
      return;
    }
    if (!isTouch) {
      const next = selectedId === id ? null : id;
      setSelectedId(next);
      setDrawerId(next);
      return;
    }
    // Phones (E 5/5): a tap opens the details, with no focus ring; the
    // canvas dims around the title behind the sheet (phoneFocusId) and stays
    // where it is, unless zoomed out (phoneTapZoom).
    setDrawerId(id);
    phoneTapZoom(id);
  };

  // Collection has its own switch in the header, so the Filters badge skips it.
  // Grid and List animate when any of these change: sort, order, collection,
  // phase, films/series and budget. Search is left out so typing stays calm.
  // What the cards' meta line shows for this sort and these filters.
  const cardFacet = window.cardFacet(sort, { budget: budgetFilter });
  const flipKey = [sort, sortDir, collectionFilter, phaseFilter, typeFilter, budgetFilter, releaseFilter, realityFilter].join(':');
  const filterCount = (collectionFilter !== 'all' ? 1 : 0) + (phaseFilter !== 'all' ? 1 : 0) + (typeFilter !== 'all' ? 1 : 0) + (budgetFilter !== 'all' ? 1 : 0) + (releaseFilter !== 'all' ? 1 : 0) + (realityFilter !== 'all' ? 1 : 0);
  // Spatial keeps every card on screen (dimmed), so it counts `filtered`; the
  // flat views actually drop non-matching rows and count what they render.
  // Switching to Spatial with a title open in the drawer selects that card, so
  // the canvas opens on its connections; switching to List keeps the drawer.
  // A title picked from the search suggestions opens its details (and, in
  // desktop Spatial, selects its card so the canvas shows its connections).
  // Leaving a guide from search (Notion "Search inside a guide or the ring",
  // 2026-12-07): a pick or Enter closes the guide and lands on the pick in the
  // full view, a stop of the same guide too. The status toast's slot says so,
  // "Left Before Doomsday", and its "Back to the guide" reopens the guide at
  // the stop you were on (guideReturnRef, read where the guide lands).
  const guideReturnRef = useRef(null);
  const leaveGuideForSearch = () => {
    if (!guide) return;
    const g = guide;
    const at = stepCurrent && stepIndex >= 0 ? stepCurrent : null;
    const name = window.MCU_GUIDE.short(g);
    closeGuide();
    // Closing from the Titles list would show the gallery of guides; a
    // search lands on the full view instead.
    setGuidesPage(false);
    if (window.MCU_showToast) window.MCU_showToast({
      kind: 'left-guide',
      head: tr('toast.leftGuide', { name }),
      icon: <window.GuideArt guide={g} size={32}/>,
      action: {
        label: tr('toast.backToGuide'),
        aria: at ? tr('toast.backToGuideAria', { name, i: stepIndex + 1 }) : undefined,
        run: () => {
          guideReturnRef.current = at;
          // The guide lands on its own panel and the stop, as when it opens.
          if (!isTouch) { setDrawerId(null); setDrawerSubject(null); }
          openGuide(g.id, at);
        },
      },
    });
  };
  // Leaving a pinned character from search, the same way (Andre,
  // 2026-12-07: "I think it should be both on guides and character, or not at
  // all"): a title picked, Enter, or another character or performer unpins
  // them, and the toast says "Left Thor's titles" with "Back to their titles",
  // which pins them again on the title you were on. Leaving a selected
  // title's ring has no toast: nothing is lost there.
  const leaveCharForSearch = ({ unpin = true } = {}) => {
    if (!highlightedChar) return;
    const ch = highlightedChar, actor = pinnedActor;
    const chars = actor && performers[actor] ? performers[actor].chars : [ch];
    const at = stepCurrent && pinnedCharIds && pinnedCharIds.has(stepCurrent) ? stepCurrent : null;
    const c = window.CHARACTERS[ch];
    const name = actor || I18N.charName(ch);
    const photo = window.performerPortrait(actor || c.actor, ch);
    if (unpin) unpinCharacter();
    if (window.MCU_showToast) window.MCU_showToast({
      kind: 'left-char',
      head: tr('toast.leftChar', { name }),
      icon: <span className="block size-8 overflow-hidden rounded-full" style={{ background: c.color }}><window.Portrait url={photo} alt="" initials={c.initials}/></span>,
      action: {
        label: tr('toast.backToChar'),
        aria: tr('toast.backToCharAria', { name }),
        run: () => {
          if (guide) closeGuide();
          setGuidesPage(false);
          pinSubject(chars, chars.length > 1 ? actor : null, at);
        },
      },
    });
  };
  // Only a pick from search leaves the guide. pickTitle itself keeps it: a
  // link with a title and a guide opens both through it (applyURLSubject, on
  // load and on Back and Forward), and leaving there dropped the guide from
  // the address (Notion "A link with both a title and a guide opens neither
  // on a fresh load", 2026-12-07).
  const pickTitleFromSearch = (id) => {
    if (guide) leaveGuideForSearch();
    else if (highlightedChar) leaveCharForSearch();
    pickTitle(id);
  };
  const pickTitle = (id) => {
    // Picking a title is navigating to it, so a pinned character steps aside:
    // its narrowed canvas would otherwise hide the very title just picked. Pin
    // Tommy Shepherd, who is in one title, then pick Endgame, and Endgame was
    // not on the canvas at all while its details filled the panel.
    // Only the pin goes — the phase, type and collection filters stay.
    if (highlightedChar) unpinCharacter();
    setDrawerId(id);
    if (!isTouch && desktopView === 'spatial') setSelectedId(id);
  };
  // ---- Outside the MCU (Notion "Films outside the MCU", build 2) ----------
  // A film or series made outside the MCU, a person in one, or a studio line's
  // thread (outside-panel.tsx). Desktop: the drawer's subject, over the canvas
  // with nothing selected, the MCU cards it meets ringed as a guide's stop is.
  // Phones: a sheet of its own. `from` is what ‹ goes back to.
  const outsideNow = isTouch ? outsideSheet : (drawerSubject && drawerSubject.kind === 'outside' ? drawerSubject.subject : null);
  const showOutside = (s) => {
    if (isTouch) { if (s) setDrawerId(null); setOutsideSheet(s); return; }
    if (!s) { if (drawerSubjectRef.current && drawerSubjectRef.current.kind === 'outside') setDrawerSubject(null); return; }
    if (highlightedChar) unpinCharacter();
    setDrawerId(null);
    if (selectedIdRef.current) { selectionReturnRef.current = null; setSelectedId(null); }
    setDrawerSubject({ kind: 'outside', id: s.kind + ':' + s.id, subject: s });
  };
  const openOutside = (kind, id, from = null) => {
    // The MCU's own person (Charlie Cox's Matt Murdock) is the MCU character.
    if (kind === 'char' && !isOutside('char', id) && window.CHARACTERS[id]) {
      showOutside(null);
      if (isTouch) pickPerson({ kind: 'character', id });
      else setDrawerSubject({ kind: 'char', id });
      return true;
    }
    if (!isOutside(kind, id)) return false;
    showOutside({ kind, id, from });
    return true;
  };
  window.MCU_openOutside = (kind, id, fromTitle) => openOutside(kind, id, fromTitle && window.TITLES.some(t => t.id === fromTitle) ? { kind: 'mcu', id: fromTitle } : null);
  const outsideNav = (s) => ({
    onTitle: (id) => { showOutside(null); pickTitle(id); },
    onOutside: (kind, id) => openOutside(kind, id, s),
    onMcuChar: (id) => openOutside('char', id),
    back: s.from ? {
      label: outsideLabel(s.from),
      onBack: () => { if (s.from.kind === 'mcu') { showOutside(null); pickTitle(s.from.id); } else showOutside(s.from); },
    } : null,
  });
  // The MCU cards an open outside work or person meets (desktop canvas).
  const outsideRing = useMemo(() => {
    if (isTouch || !outsideNow) return null;
    const ids = outsideTouches(outsideNow);
    return ids.length ? new Set(ids) : null;
  }, [isTouch, outsideNow && outsideNow.kind + ':' + outsideNow.id]);
  // The canvas glides to the first card it meets, centered in what the
  // drawer leaves of it, at the zoom it has (nothing is selected).
  useEffect(() => {
    if (!outsideRing || desktopView !== 'spatial' || section !== 'explore') return;
    const p = positions[[...outsideRing][0]], vp = viewportRef.current;
    if (!p || !vp) return;
    const cur = viewRef.current;
    const w = vp.clientWidth - drawerW(), h = vp.clientHeight;
    glideTo({ x: w / 2 - (p.x + CARD_W / 2) * cur.scale, y: h / 2 - (p.y + CARD_H / 2) * cur.scale, scale: cur.scale });
  }, [outsideRing]);
  // Opening the suggestion: its details, and in Spatial its card too, so the
  // camera glides to it. A pinned character stays pinned (the suggestion is
  // one of their titles) and the stepper moves to it.
  const openUpNext = (id) => {
    setPair(null);
    canvasPickRef.current = null;
    if (highlightedChar) {
      if (pinnedCharIds && pinnedCharIds.has(id)) setStepId(id);
      setDrawerId(id);
      return;
    }
    setDrawerId(id);
    if (isTouch ? viewMode === 'spatial' : desktopView === 'spatial') setSelectedId(id);
  };
  const upNextHeld = promoDue || !!promo;
  const upNext = upNextData && {
    ...upNextData,
    onOpen: openUpNext,
    onHide: () => setCardHidden(true),
  };
  // Announce a new suggestion politely once the previous one was marked seen
  // (the toast already announces the mark itself).
  const upNextId = upNext && upNext.result.kind === 'next' ? upNext.result.title.id : null;
  // The card the Up next card or a guide's dock names, marked on the canvas;
  // it goes with the Up next card when that is hidden for the visit.
  // Up next's outline belongs to the strip on screen (Notion "Connections: Up
  // next's outline follows the open strip", Andre, 2026-11-18): a guide's
  // next stop and a pinned character's first unseen title come scoped above;
  // Follow the thread outlines the thread's first unseen title in the row's
  // order, not the All titles one (a followed guide's next stop, say).
  const threadUpId = useMemo(() => {
    if (!threadLine || guide || !relatedIds || relatedIds.size < 2 || !collectionReady) return null;
    const row = [...relatedIds].filter(id => positions[id]).sort((a, b) => positions[a].x - positions[b].x)
      .map(id => window.TITLES.find(t => t.id === id)).filter(Boolean);
    const r = window.MCU_nextUp(row, statusOf, { ordered: true });
    return r.kind === 'next' ? r.title.id : null;
  }, [threadLine, guide, relatedIds, positions, collectionStates, collectionReady]);
  const upNextCardId = upNextHeld ? null : threadLine && !guide ? threadUpId
    : upNextId && (guide || !cardHidden) ? upNextId : null;
  deskGuideRef.current = !isTouch && !!guide;
  upNextFrameRef.current = isTouch && !guide && upNextId
    && Object.values(collectionStates).some(s => s === 'seen') ? upNextId : null;
  const [upAnnounce, setUpAnnounce] = useState('');
  const upPrevRef = useRef(null);
  useEffect(() => {
    const prev = upPrevRef.current;
    upPrevRef.current = upNextId;
    if (!prev || !upNextId || prev === upNextId) return;
    if (statusOf(prev) === 'seen') {
      setUpAnnounce(tr('upnext.announce', { title: I18N.titleName(upNext.result.title) }));
    }
  }, [upNextId]);
  const upAnnouncer = <div className="story-sr" aria-live="polite">{upAnnounce}</div>;
  // Up next is a row in the compact card, which stands down while a title is
  // selected on Connections.
  const upNextInMeter = !upNextHeld && !guide && !!upNext && upNext.result.kind === 'next';
  // The compact card, the same card in the same place on Connections and in
  // Titles: top right on desktop, docked above the bottom bar on phones
  // (Notion "Titles 4/5"), in the compact layout an open guide's card shares
  // (AllTitlesWidget, Andre 2026-11-16): Up next with "All titles · 37/60",
  // × in the corner (it hides the card for this visit) and the catalog's
  // progress under them. In By Phase there is no All titles meter (the phase
  // pills carry it), so the card is Up next alone.
  const allHeader = !!(viewProgress && viewProgress.all);
  // Phone Connections (E 5/5): panned away from the Up next card, its row
  // points to it ("↖ off screen"). The row always shows (Andre, 2026-11-16:
  // folding it while the card was on screen hid Up next).
  const upNextAt = (() => {
    if (!isTouch || viewMode !== 'spatial' || !upNextInMeter || !upNextCardId || !viewportRef.current) return null;
    const p = positions[upNextCardId];
    if (!p) return null;
    const rect = viewportRef.current.getBoundingClientRect();
    const cx = view.x + (p.x + CARD_W / 2) * view.scale, cy = view.y + (p.y + CARD_H / 2) * view.scale;
    // The docked widget covers the bottom of the canvas.
    const bottom = rect.height - 130;
    if (cx >= 0 && cx <= rect.width && cy >= 0 && cy <= bottom) return { on: true };
    const ang = Math.atan2(cy - bottom / 2, cx - rect.width / 2);
    const arrows = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];
    return { on: false, arrow: arrows[(Math.round(ang / (Math.PI / 4)) + 8) % 8] };
  })();
  // Story eras (approved 2026-12-12): in Story order the era of the Up next
  // title leads the progress line, with that era's count ("The Blip · 1/1
  // seen · Up next"); the short form where a name runs long (Pós-Ultimato).
  // Other orders keep All titles.
  const upNextEra = sort === 'chrono' && upNextInMeter && upNext && upNext.result && upNext.result.kind === 'next' && groupProgress
    ? eraOfTitle(upNext.result.title) : null;
  const eraCount = upNextEra != null ? groupProgress.byEra[upNextEra] : null;
  // With a When, Where or What filter on, the card's count covers only those
  // titles, so it names them as the chips do ("Phase 1 · 6/6 seen") instead
  // of "All titles" (Notion "Filters and sorting: audit every combination",
  // Q4, Andre, 2026-12-15). The status filter doesn't narrow the count.
  const scopeLabel = (() => {
    const parts = [];
    if (phaseFilter !== 'all') {
      // Several phases read as one, "Phases 4–6", as their chip does.
      const toks = phaseFilter.split(','), nums = toks.filter(n => n[0] !== 'e').map(Number).sort((a, b) => a - b);
      if (nums.length > 1) parts.push(tr('ctx.phases', { list: nums.reduce((runs, n, i) => (i && n === nums[i - 1] + 1 ? [...runs.slice(0, -1), runs[runs.length - 1].split('–')[0] + '–' + n] : [...runs, String(n)]), []).join(', ') }));
      toks.filter(n => nums.length < 2 || n[0] === 'e').forEach(n => parts.push(window.MCU_whenLabel ? window.MCU_whenLabel(n) : tr('phase.label', { n })));
    }
    if (typeFilter !== 'all') parts.push(tr(TYPE_PLURAL[typeFilter]));
    if (budgetFilter !== 'all') parts.push(tr('budget.' + budgetFilter));
    if (releaseFilter !== 'all') parts.push(tr(releaseFilter === 'coming' ? 'filter.release.comingChip' : 'filter.release.chip'));
    if (realityFilter !== 'all' && realityFilter !== 'none') realityFilter.split(',').forEach(id => parts.push(tr('reality.' + id)));
    return parts.length ? parts.join(', ') : tr('progress.all');
  })();
  const compactCard = !cardHidden && (allHeader || upNextInMeter) ? (inList) => (
    <window.SpatialOverall touch={isTouch} floating={!inList}>
      <window.AllTitlesWidget info={upNextInMeter ? upNext : null} all={allHeader ? (eraCount && eraCount.released ? eraCount : viewProgress.all) : null}
        offScreen={!inList && upNextAt && !upNextAt.on ? upNextAt.arrow : null}
        label={eraCount && eraCount.released ? eraName(upNextEra, true) : scopeLabel} onClose={() => setCardHidden(true)}
        dock={isTouch}
        grabber={isTouch && upNextInMeter ? <Grabber label={tr('details.openTitle', { title: I18N.titleName(upNext.result.title) })} onOpen={() => upNext.onOpen(upNext.result.title.id)}/> : null}/>
    </window.SpatialOverall>
  ) : null;

  // A character picked from the search suggestions opens the character view
  // (photo, Their titles / All titles, stepper) rather than a text search, as
  // if pinned from a cast list. A character pins that one portrayal; an actor
  // pins every character they play, which for all but four of them is one.
  const pickPerson = (item, how = {}) => {
    const chars = item.kind === 'character' ? [item.id]
      : item.kind === 'actor' ? (charsByActor[item.label] || [])
      : [];
    // Checked against the whole catalog: another character may be pinned (so
    // the current titles are theirs) when this one is picked.
    if (!chars.length || !window.TITLES.some(t => chars.some(c => t.cast.includes(c)))) return false;
    if (guide) leaveGuideForSearch();
    // Another character or performer than the one pinned: the toast offers
    // the way back (leaveCharForSearch); the new pin replaces the old.
    const pickedName = item.kind === 'actor' ? item.label : item.actor;
    const pickedSame = pickedName && item.kind === 'actor'
      ? pinnedActor === pickedName || (!pinnedActor && performers[pickedName] && performers[pickedName].chars.length === 1 && performers[pickedName].chars[0] === highlightedChar)
      : !pinnedActor && highlightedChar === chars[0];
    if (!guide && highlightedChar && !pickedSame) leaveCharForSearch({ unpin: false });
    // The typed text stays in the box (Andre, 2026-12-07: "The search field
    // is still clearing out here when I select a result from its dropdown");
    // with a character pinned it no longer narrows the canvas (searchNarrows).
    // Both an actor row and a character row naming one performer go through
    // pinActor, which keeps a recast character's run whole and starts on that
    // performer's first title.
    // A pick never unpins: pinActor on the performer already pinned would.
    // The character already pinned, with a title open: their Character panel
    // takes the drawer (Notion "Search inside a guide or the ring", Andre,
    // 2026-12-07: with Thor pinned and Age of Ultron open, picking Thor kept
    // Age of Ultron).
    const actorName = item.kind === 'actor' ? item.label : item.actor;
    // A character row stays that character, whatever else its performer plays:
    // Tony Stark isn't Robert Downey Jr.'s Victor von Doom too.
    if (actorName && item.kind === 'character') pinActor(actorName, item.id);
    else if (actorName) { if (pinnedActor !== actorName) pinActor(actorName); }
    else if (pinnedActor || highlightedChar !== chars[0]) pinCharacter(chars[0]);
    else if (!isTouch) { setDrawerId(null); setDrawerSubject({ kind: 'char', id: chars[0] }); }
    // On Guides, which shows nothing of a pinned character, the pick opens
    // Titles on their titles (Notion "Search: Enter on the Guides page does
    // nothing"; Andre, 2026-11-24). Guides is already the list view and the
    // pin has closed any open guide, so only the Guides page is left to leave;
    // goSection would also reset the stepper's starting title.
    if (section === 'guides') setGuidesPage(false);
    // The search box lets go of focus; after a keyboard pick on desktop, hand
    // it to the stepper so keyboard users can carry on through the titles.
    if (!isTouch && how.viaKeyboard) requestAnimationFrame(() => requestAnimationFrame(() => {
      const next = document.querySelector('.char-card .cb-step button:last-child');
      if (next) next.focus();
    }));
    return true;
  };
  const changeDesktopView = (v) => {
    if (v === desktopView) return;
    setSelectedId(v === 'spatial' && !highlightedChar ? drawerId : null);
    setDesktopView(v);
  };
  // The section shown, and moving between them. Phones
  // use the same three (Notion "Phone: bottom bar becomes Explore, My list
  // and Guides"): Explore is Spatial, My list the List.
  const spatialNow = isTouch ? viewMode === 'spatial' : desktopView === 'spatial';
  const section = spatialNow ? 'explore' : (guide || guidesPage) ? 'guides' : 'mylist';
  // Switching Connections, Titles and Guides (Notion "Motion pass", M1; it
  // cut): one dissolve. A copy of the view leaving, pinned where it was and
  // opaque, lies over the new one and fades out (240ms) once the new one is
  // there underneath, whole (leaveSection and the layout effect below). The
  // header stays put, and so do the Up next panel and its contents when both
  // views show it (Andre, 2026-12-13: "The up next stepper should stay put";
  // 2026-12-14: "Up next content blinks within the card").
  const sectionInRef = useRef(false);
  const sectionCopyRef = useRef(null);
  // The Titles list beside the details panel (Andre, 2026-12-13: "the row
  // getting smaller when the details panel slides in", then "still feels a
  // bit jarring"): the rows take their new width at once, and every cell on
  // screen glides from where it was to where it is, with the panel (360ms
  // on the standard curve opening, 240ms on the exit curve closing). No
  // width is animated, so no row reflows frame by frame and no column
  // pops in or out mid-way.
  const dlistFlipRef = useRef(null);
  useLayoutEffect(() => {
    const list = isTouch ? null : Array.from(document.querySelectorAll('.dlist')).find((el) => !el.closest('.m-leaving'));
    const app = document.querySelector('.app');
    const now = list ? { pad: getComputedStyle(list).paddingRight, open: !!app && app.classList.contains('drawer-open') } : null;
    const was = dlistFlipRef.current;
    dlistFlipRef.current = now;
    if (!now || !was || was.open === now.open || was.pad === now.pad || !window.MCU_MOTION.plays()) return;
    const M = window.MCU_MOTION, box = list.getBoundingClientRect();
    const cells = [];
    list.querySelectorAll('.dl-row').forEach((row) => {
      const r = row.getBoundingClientRect();
      if (r.bottom > box.top && r.top < box.bottom) cells.push(...Array.from(row.children));
    });
    list.style.paddingRight = was.pad;
    const before = cells.map((c) => c.getBoundingClientRect());
    list.style.paddingRight = '';
    // A list narrower than 84rem takes the smaller posters and type at once
    // (its container sizes): each cell also scales from its old height, so
    // they grow or shrink with the glide instead of jumping. One scale for
    // both axes, so no text is squashed.
    cells.forEach((c: HTMLElement, i) => {
      const a = c.getBoundingClientRect(), b = before[i], dx = b.left - a.left, dy = b.top - a.top;
      const k = a.height > 0 && b.height > 0 ? b.height / a.height : 1;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(k - 1) < 0.01) return;
      c.animate([{ translate: `${dx}px ${dy}px`, scale: String(k), transformOrigin: '0 0' }, { translate: '0 0', scale: '1', transformOrigin: '0 0' }],
        // (Opening, the panel starts two frames later: CastDrawer mounts it
        // closed and opens it on the next frame but one.)
        now.open ? { duration: M.ms.slow, easing: M.ease.standard, delay: 32, fill: 'backwards' } : { duration: M.ms.base, easing: M.ease.exit });
    });
  });
  const mainEl = () => isTouch ? document.querySelector('.m-main')
    : Array.from(document.querySelectorAll('.app > *')).filter(c => !c.classList.contains('toolbar') && !c.classList.contains('m-leaving') && c.getBoundingClientRect().height > 200).pop();
  const leaveSection = () => {
    const M = window.MCU_MOTION;
    // On a phone a section switch is a cut, as the phone's Titles loads
    // (Andre: "Hard load, no fade or stagger"): the crossfade showed the
    // background between the two (Andre, 2026-12-13: "Flashing between
    // Connections/Titles and Guides on mobile").
    if (!M.plays() || isTouch) return;
    const main = mainEl();
    if (!main) return;
    // A dissolve, not two fades (Andre, 2026-12-14: "screen is flashing/
    // blinking on every switch"): the old screen's copy lies over the new one,
    // opaque, and only fades once the new one is there underneath, whole.
    // (It used to fade out under the new screen while that faded in, so
    // halfway both were see-through and the page white showed: a blink.)
    // It holds still until the new section's layout effect fades it.
    const copy = M.leaveCopy(main, [{ opacity: 1 }, { opacity: 1 }], { pin: true, duration: 1200 });
    if (copy) {
      copy.style.zIndex = '60';
      if (getComputedStyle(main).backgroundColor === 'rgba(0, 0, 0, 0)') copy.style.backgroundColor = 'var(--background)';
    }
    sectionCopyRef.current = copy;
    sectionInRef.current = true;
  };
  useLayoutEffect(() => {
    if (!sectionInRef.current) return;
    sectionInRef.current = false;
    const M = window.MCU_MOTION, main = mainEl(), copy = sectionCopyRef.current;
    sectionCopyRef.current = null;
    if (copy) {
      const done = () => copy.remove();
      copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: M.ms.base, easing: M.ease.standard, fill: 'forwards' }).finished.then(done, done);
    }
    const view = isTouch ? main && main.firstElementChild : main;
    if (!view) return;
    // The Up next panel stays put, and so does what's in it: a new section
    // mounts a new panel, whose contents would play their own fade-in
    // (upnext.tsx un-in) behind the copy's (Andre, 2026-12-14: "Up next
    // content blinks within the card"). The copy keeps its panel, so the
    // two lie on one another and nothing in it moves.
    const keep = view.querySelector('.spatial-overall:not(.m-leaving *)');
    if (keep) keep.getAnimations({ subtree: true }).forEach(a => a.finish());
  }, [section]);
  const goSection = (next, opts) => {
    // Guides again (bottom bar or desktop tab) with a guide open goes back to
    // the list, as an iPhone tab bar returns to its top level; on the list
    // itself it scrolls to the top (Notion "Phone: tapping Guides in the
    // bottom bar closes the open guide").
    if (next === section && next === 'guides' && !(opts && opts.force)) {
      if (guideId && (isTouch ? viewMode !== 'spatial' : desktopView === 'list')) { closeGuide(); return; }
      if (guidesSub) { setGuidesSub(null); return; }
      const page = document.querySelector('.g-page');
      if (page && page.scrollTop) page.scrollTo({ top: 0, behavior: window.MCU_MOTION.reduced() ? 'auto' : 'smooth' });
      return;
    }
    if (next === section && !(opts && opts.force)) return;
    if (next !== section) leaveSection();
    // My list is the person's own list: an open guide closes (it stays one
    // click away in Guides).
    if (next === 'mylist' && guideId) closeGuide();
    // Guides closes a character's steps, as opening a guide sets them aside:
    // on phones the stepper otherwise stayed docked over the guide or
    // explainer being read (Andre, 2026-12-17: "the stepper over the tutorial
    // content doesn't make much sense"). The explainer's Follow brings it back.
    if (next === 'guides' && highlightedChar) unpinCharacter();
    setGuidesPage(next === 'guides');
    if (isTouch) {
      if (next === 'explore') setViewMode('spatial');
      else { setViewMode('list'); setSelectedId(null); }
      return;
    }
    // Switching Connections, Titles or Guides closes the drawer's guide or
    // character (Findability 18); a title's details stay open, and selected
    // on the canvas, as before.
    setDrawerSubject(null);
    if (opts && opts.select) {
      // "Show in Explore": that title, selected on the canvas.
      setDrawerId(opts.select);
      setSelectedId(opts.select);
      setDesktopView('spatial');
    } else changeDesktopView(next === 'explore' ? 'spatial' : 'list');
  };
  const showInExplore = (id) => goSection('explore', { select: id, force: true });
  // A Nexus event's "Leads to Loki ›" in Details: that title on Connections,
  // selected (desktop: as "Show in Explore"; phones: as See connections).
  window.MCU_nexusGo = (id) => {
    if (!isTouch) { showInExplore(id); return; }
    goSection('explore', { force: true });
    setSelectedId(id);
    setDrawerId(null);
  };
  // Search's Earths, eras, Sagas, turning points and Nexus events (Notion
  // "Search: find Earths, eras, turning points, Nexus events and Sagas").
  // Every one goes to the Multiverse, in Story order where the lanes and eras
  // are, with nothing selected (no ring, no Details) and no filter, and the
  // camera moves to it (Andre, 2026-12-13 and 2026-12-14):
  // - an Earth with a lane: that lane, its name and titles in view, from its
  //   first title when they don't fit ("An Earth should open the Multiverse
  //   view on its lane"). An Earth with no lane (Earth-838, Earth-1127) opens
  //   the Multiverse and the camera stays: the Multiverse explainer will be
  //   its place once it ships.
  // - an era or a Saga: where it starts, its first title in Story order;
  // - a turning point: its boundary, with its card open on desktop (EraLayer
  //   listens for mcu:open-turn; the eras hide over a selection);
  // - a Nexus event: the title it happens in, unselected.
  const searchGoRef = useRef(null);
  // Bumped by every pick, so the camera moves even when nothing else changes
  // (already in the Multiverse with nothing selected: The Battle of New York
  // opened its card off screen, and on phones nothing seemed to happen).
  const [searchGoN, setSearchGoN] = useState(0);
  useEffect(() => {
    const go = searchGoRef.current, vp = viewportRef.current;
    if (!go || !vp || !spatialShown || selectedId) return undefined;
    const lane = go.lane ? layout.bands.find(x => x.lane === go.lane) : null, p = go.id ? basePositions[go.id] : null;
    if (!lane && !p) return undefined;
    // After the switch to the canvas, Story order and the cleared selection
    // have framed it.
    const t = setTimeout(() => {
      searchGoRef.current = null;
      const sc = viewRef.current.scale, w = vp.clientWidth, h = vp.clientHeight;
      const band = lane || layout.bands.find(x => x.lane && x.y === p.y);
      const y = !band ? h / 2 - (p.y + CARD_H / 2) * sc : isTouch ? h / 2 - (band.y + CARD_H / 2) * sc : laneLandY(band, sc, h);
      let x;
      if (lane) {
        const span = lane.x1 + CARD_W - lane.x;
        x = span * sc <= w - 96 ? w / 2 - (lane.x + span / 2) * sc : 48 - lane.x * sc;
      } else x = go.edge != null ? w * go.edge - p.x * sc : w / 2 - (p.x + CARD_W / 2) * sc;
      glideTo({ x, y, scale: sc });
      // Then its card, once the camera has arrived (LaneLayer opens it).
      if (go.card) setTimeout(() => window.dispatchEvent(new CustomEvent('mcu:search-card', { detail: go.card })), 700);
    }, 80);
    return () => clearTimeout(t);
  }, [basePositions, layout, spatialShown, selectedId, searchGoN]);
  window.MCU_searchGo = (item) => {
    const earth = item.kind === 'earth' ? item.earth : null;
    if (!earth && !item.title) return false;
    if (guide) leaveGuideForSearch();
    else if (highlightedChar) leaveCharForSearch();
    changeSort('chrono');
    setPhaseFilter('all'); setTypeFilter('all'); setBudgetFilter('all'); setReleaseFilter('all'); setRealityFilter('all');
    goSection('explore', { force: true });
    setSelectedId(null);
    setDrawerId(null);
    setSearchGoN(n => n + 1);
    searchGoRef.current = earth ? (earth.lane ? { lane: earth.id } : null)
      : item.kind === 'era' ? { id: item.title.id, edge: 0.3 }
      : item.turn ? { id: item.title.id, edge: 0.5 }
      : { id: item.title.id };
    // A turning point's or Nexus event's card: on phones both (no era layer
    // there), on desktop a Nexus event's (a turning point's opens in
    // EraLayer, below).
    if (searchGoRef.current && item.kind === 'moment' && (isTouch || !item.turn)) {
      searchGoRef.current.card = { nexus: item.nexus || null, turn: item.turn || null, title: item.title.id };
    }
    if (item.kind === 'moment' && item.turn && !isTouch) {
      window.MCU_openTurn = item.turn;
      window.dispatchEvent(new CustomEvent('mcu:open-turn', { detail: item.turn }));
    }
    return true;
  };
  // The header's Seen and Watchlist pills: on Guides, where there is nothing
  // to filter, they open Titles with that status (Andre, 2026-11-16).
  const pickCollection = (v) => {
    setCollectionFilter(v);
    if (section === 'guides') goSection('mylist');
  };
  // Enter in the search box with no suggestion highlighted: on Guides, where
  // there is nothing to filter, it opens Titles with that search, as the Seen
  // and Watchlist pills do (Notion "Search: Enter on the Guides page does
  // nothing").
  // The text stays in the box as the filter. Elsewhere it already filters.
  const submitSearch = () => {
    // Enter inside a guide leaves it for the full view, the text kept as the
    // search there (Notion "Search inside a guide or the ring").
    if (guide) { leaveGuideForSearch(); return true; }
    if (highlightedChar) { leaveCharForSearch(); if (section === 'guides') goSection('mylist'); return true; }
    if (section !== 'guides') return false;
    goSection('mylist');
    return true;
  };
  // The phone trail's pin (Follow {name}'s steps) pins the character where
  // you are, Titles or Connections; already pinned, it stays pinned.
  // The character view: the trail marks the stepper's title, and has no pin
  // button (the canvas already shows the character).
  exploreProps.charView = charView;
  exploreProps.current = charView ? (stepId || (explore && explore.kind === 'trail' ? explore.from : null)) : null;
  exploreProps.onPin = () => {
    const ch = explore && explore.kind === 'trail' ? explore.char : null;
    if (!ch) return;
    setExplore(null);
    if (highlightedChar === ch && !pinnedActor) { if (isTouch) setDrawerId(null); return; }
    pinSubject([ch], null);
  };
  // The progress widget's counts open Titles on that tab (Notion "Titles 3/5").

  // `showing` is overridable because the Spatial canvas counts what is actually
  // on it: selecting a card fades every unconnected title out, so the pill has
  // to follow the ring rather than keep reporting the whole filtered set.
  // "64 titles" and its chips show in Titles only when a search or a filter
  // narrows the list (Notion "Titles 1/5"); the tabs already count the rest.
  // The search counts here only when it narrows (searchNarrows): with a
  // character pinned, or a selected title's ring, a kept search leaves the
  // canvas alone, so the pill shows no chip for it (Andre, 2026-12-07: "11 of
  // 72 · loki" with Thor pinned). The text stays in the box.
  const pillSearch = searchNarrows ? pageSearch : '';
  const narrowed = !!pillSearch.trim() || phaseFilter !== 'all' || typeFilter !== 'all' || budgetFilter !== 'all' || releaseFilter !== 'all' || realityFilter !== 'all';
  // The count pill's menu: every reality with its number of titles.
  const canvasRealities = useMemo(() => ({
    list: ['616', 'tva', 'whatif', '828', '10005', '86445'].map(id => ({ id, count: window.TITLES.filter(t => (t.reality || '616') === id).length })).filter(r => r.count),
    hidden: realityFilter === 'all' ? [] : LANES.filter(k => !realityFilter.split(',').includes(k)),
    // A row's checkbox turns its reality on or off in Where: every reality on
    // is 'all' (no reality= in the address), none on is 'none'.
    onToggle: (id) => setRealityFilter(f => {
      const all = LANES.filter(k => window.TITLES.some(t => (t.reality || '616') === k));
      const on = f === 'all' ? all : f === 'none' ? [] : f.split(',');
      const next = on.includes(id) ? on.filter(x => x !== id) : [...on, id];
      return all.every(k => next.includes(k)) ? 'all' : next.length ? next.sort().join(',') : 'none';
    }),
  }), [realityFilter]);
  const contextSummary = (variant, inList, showing) => (
    <ContextSummary variant={variant} inList={inList}
      showing={showing == null ? visible.length : showing} total={window.TITLES.length}
      filters={{ search: pillSearch, setSearch, collectionFilter, setCollectionFilter, typeFilter, setTypeFilter,
        phaseFilter, setPhaseFilter, budgetFilter, setBudgetFilter, releaseFilter, setReleaseFilter, realityFilter, setRealityFilter }}
      realities={!isTouch && desktopView === 'spatial' && !inList ? canvasRealities : null}
      onOpen={() => { setFiltersAt('where'); setSheet('filters'); }} zoomShown={!isTouch || zoomPeek || zoomEdit != null}/>
  );
  // What the count pill says, on the canvas too: the status lens takes its
  // titles off the canvas now, so "Show 6 titles" under "0 of 72" was wrong.
  const mobileShowing = visible.length;

  // Character highlight. Pinning a character (from the details cast list) shows
  // their photo, a Their titles / All titles switch and a stepper that visits
  // each of their titles in the current order. Hovering a cast row previews the
  // same banner without the controls.
  const pinnedTitles = useMemo(() => {
    if (!pinnedCharIds) return [];
    return (spatialShown ? ordered : visible).filter(t => pinnedCharIds.has(t.id));
  }, [pinnedCharIds, ordered, visible, spatialShown]);
  // Where the camera lands with a character pinned (resetView): the title
  // the stepper is on, or their first in the current order.
  charFrameRef.current = highlightedChar && !guide && pinnedTitles.length
    ? (stepId && pinnedTitles.some(t => t.id === stepId) ? stepId : pinnedTitles[0].id)
    : null;
  // Pinning a character switches the canvas to their titles in the current
  // order (the connections ring belongs to a selected title) and starts the
  // stepper on the title it was pinned from. Phones close the sheet so the
  // change is visible.
  const pinSubject = (chars, actor, startAt) => {
    const from = startAt || drawerId;
    const covers = from && chars.some(c => { const ids = charTitleIds(c); return ids && ids.has(from); });
    const start = covers ? from : null;
    setGuideId(null);
    setPinnedActor(actor);
    setHighlightedChar(chars[0]);
    setHoveredCharacter(null);
    setStepId(start);
    if (selectedIdRef.current) { selectionReturnRef.current = null; setSelectedId(null); }
    pendingStepRef.current = start || '*';
    if (isTouch) setDrawerId(null);
    // Desktop (Notion "Character lens on desktop", approved 2026-12-07):
    // arriving at one character, from a search pick, a cast row, a name or
    // a photo, opens their Character panel in the drawer, as a guide opens
    // its panel. A performer of several characters has no one panel.
    else if (!actor && chars.length === 1) { setDrawerId(null); setDrawerSubject({ kind: 'char', id: chars[0] }); }
  };
  const pinCharacter = (ch) => {
    if (!pinnedActor && highlightedChar === ch) { unpinCharacter(); return; }
    pinSubject([ch], null);
  };
  // A performer of ONE character pins that character, whole run and all, and
  // just starts on their first title. A recast is the same person — Rhodes is
  // Rhodes whether Terrence Howard or Don Cheadle is playing him — so breaking
  // his ten titles into a one and a nine breaks the chain the stepper exists to
  // walk. The banner names the credited performer per title, which is what
  // tells the portrayals apart now.
  // Someone who plays SEVERAL characters still pins as themselves: their roles
  // are genuinely different people, and no single character's run covers them.
  // `as`: the one character meant, when a character's own row was picked.
  const pinActor = (name, as?: string) => {
    const p = performers[name];
    if (!p || !p.chars.length) return;
    if (as || p.chars.length === 1) {
      const ch = as || p.chars[0];
      // Only a recast performer needs a starting title, because they cover
      // part of the run and the stepper should open where their part begins.
      // Someone who played the whole run has no particular place to start, so
      // the stepper stays idle on the count, as it always has.
      // Neither has the main performer whose first title opens the run: a voice
      // elsewhere (Hudson Thames's Peter) doesn't make Tom Holland a late start.
      const total = charTitleTotals[ch] || 0;
      const run = window.TITLES.filter(t => t.cast.indexOf(ch) !== -1);
      const own = run.filter(t => window.MCU_credit(t, ch) === name);
      const first = own.length < total ? own[0] : null;
      const whole = first === run[0] && window.CHARACTERS[ch].actor === name;
      pinSubject([ch], null, first && !whole ? first.id : null);
      return;
    }
    if (pinnedActor === name) { unpinCharacter(); return; }
    pinSubject(p.chars, name);
  };
  const unpinCharacter = () => {
    pendingStepRef.current = null;
    setPinnedActor(null);
    setHighlightedChar(null);
    setHoveredCharacter(null);
    setStepId(null);
    // Desktop details still open: back to that title's connections.
    if (!isTouch && spatialShown && drawerId) setSelectedId(drawerId);
  };
  // Opening a guide sets any pinned character aside, clears the search, shows
  // its essential stops and brings Up next back, scoped to the guide (even if
  // its × was used). `startAt` puts the stepper on a stop ("Part of").
  // The guide a person opens is remembered on this device and reopened on the
  // home page; closing it forgets it. Guides opened or closed by the address
  // (a shared link, Back and Forward) leave that memory alone: a link wins
  // for the visit without replacing the guide being followed.
  const openGuide = (id, startAt, opts) => {
    if (!window.MCU_GUIDE || !window.MCU_GUIDE.get(id)) return;
    if (opts && opts.fromSearch && guide && guide.id !== id) leaveGuideForSearch();
    if (!(opts && opts.fromURL)) window.MCU_GUIDE.remember(id);
    setPinnedActor(null);
    setHighlightedChar(null);
    setHoveredCharacter(null);
    // A guide picked from search keeps the typed text (Andre, 2026-12-07);
    // opened any other way, it clears the search as before.
    if (!(opts && opts.fromSearch)) setSearch('');
    setPair(null);
    if (selectedIdRef.current) { selectionReturnRef.current = null; setSelectedId(null); }
    setGuideId(id);
    // The open guide is what the Guides tab shows; closing it brings the
    // gallery back (closeGuide).
    setGuidesPage(false);
    // Each guide keeps its own "Include optional" for the visit (Notion
    // "Phone: tapping Guides in the bottom bar closes the open guide").
    setGuideOptional(!!guideOptionalById.current[id]);
    setStepId(startAt || null);
    if (isTouch) setDrawerId(null);
  };
  useEffect(() => { if (guideId) guideOptionalById.current[guideId] = guideOptional; }, [guideId, guideOptional]);
  // The drawer's guide or character goes when it closes or is unpinned.
  useEffect(() => {
    const d = drawerSubjectRef.current;
    if (d && ((d.kind === 'guide' && d.id !== guideId) || (d.kind === 'char' && (d.id !== highlightedChar || pinnedActor)))) setDrawerSubject(null);
  }, [guideId, highlightedChar, pinnedActor]);
  // Collections and the explainers open as a step in history of their own,
  // so the browser's Back returns to where the visitor was, one page at a
  // time. The page's "‹ Guides" link always lands on the Guides page (Notion
  // "Explainers: ‹ Guides goes back to the previous Explainer"): each step
  // counts how many of these pages deep it is (mcuGuidesSub), so the link
  // goes back past all of them at once. A chain that began on a page opened
  // at its own address (mcuGuidesRoot 'page') goes back to Guides in place.
  // The count only holds while one of these pages is showing: a reload keeps
  // history.state, so a page that isn't one of them starts again from 0.
  const openGuidesSub = (id) => {
    const st = window.history.state || {};
    const depth = guidesSub ? (st.mcuGuidesSub || 0) : 0;
    if (id) {
      const root = depth ? (st.mcuGuidesRoot || 'index') : (guidesSub ? 'page' : 'index');
      try { window.history.pushState({ mcuGuidesSub: depth + 1, mcuGuidesRoot: root }, '', window.location.href); } catch (e) { /* the page still opens */ }
      setGuidesSub(id);
      return;
    }
    if (depth && st.mcuGuidesRoot !== 'page') window.history.go(-depth);
    else setGuidesSub(null);
  };
  const guidesPageProps = {
    sub: guidesSub, onSub: openGuidesSub, onTitle: (id) => pickTitle(id),
    onChar: (id) => pickPerson({ kind: 'character', id }), onMap: () => goSection('explore'),
    onSettings: () => { if (isTouch) setSheet('settings'); else setSettingsOpen(true); },
  };
  const closeGuide = (opts) => {
    if (guideId && !(opts && opts.fromURL)) window.MCU_GUIDE.forget(guideId);
    setGuideId(null);
    setStepId(null);
    // A guide closed from its list stays in the Guides tab, on the gallery of
    // guides (desktop and phones).
    if (guideId && (isTouch ? viewMode !== 'spatial' : desktopView === 'list')) setGuidesPage(true);
  };
  // Opening a guide (or showing its optional stops) in Spatial frames its
  // titles once the dimming has applied; nothing on the canvas moves. It waits
  // for the collection, since a phone frames the next stop, which depends on
  // what has been seen.
  // A selected title keeps the camera (centred on it, above).
  // Desktop goes one step further when the guide opens with no title open (a
  // shared ?guide= link, or the guide opened onto Connections): its next
  // unseen stop is selected and its details open, so the stop and its Mark
  // seen are right there (Andre, 2026-11-17). Phones select the stop as well
  // but keep the canvas clear: the details sheet would cover it.
  const guideLandedRef = useRef(null);
  // A link's title that is a stop of its guide (applyURLSubject): the guide
  // lands on it as a step does, centered, instead of on its next stop.
  const urlStopRef = useRef(null);
  useEffect(() => {
    if (!guide || !spatialShown || !collectionReady) return undefined;
    const id = requestAnimationFrame(() => {
      if (selectedIdRef.current) return;
      const at = urlStopRef.current;
      urlStopRef.current = null;
      if (at && at === drawerIdRef.current && guideLandedRef.current !== guideId) {
        guideLandedRef.current = guideId;
        stepTo(at, { details: false });
        return;
      }
      if (!drawerIdRef.current && guideLandedRef.current !== guideId) {
        guideLandedRef.current = guideId;
        // Back to the guide (leaveGuideForSearch): the stop you were on.
        const back = guideReturnRef.current && guideStepTitles.concat(guide.target ? [{ id: guide.target }] : []).some(t => t.id === guideReturnRef.current) ? guideReturnRef.current : null;
        guideReturnRef.current = null;
        const first = back || (window.MCU_GUIDE.next(guide, guideOptional, statusOf) || {}).id || (guideStepTitles[0] && guideStepTitles[0].id);
        // Phones select the stop too, so the dock reads "Stop 1 of 5" and ›
        // goes on to stop 2, as on desktop, but keep the landing's frame (the
        // reading zoom, above the dock) and leave the details sheet closed
        // (Andre, 2026-11-17).
        // Both fly in over the route to the stop (flyIn).
        if (first && isTouch) { setStepId(first); flyIn(); return; }
        // Desktop (Findability 18, Guide A v2): the drawer opens on the guide
        // itself, with the stepper on the stop.
        if (first) { setStepId(first); setDrawerSubject({ kind: 'guide', id: guideId }); flyIn({ drawer: true }); return; }
      }
      resetView();
    });
    return () => cancelAnimationFrame(id);
  }, [guideId, guideOptional, spatialShown, collectionReady]);
  useEffect(() => { if (!guideId) guideLandedRef.current = null; }, [guideId]);
  // A guide about to land (above) frames itself with its flight, so the
  // layout's own reframe leaves the camera alone until then.
  const guideFlightDue = () => !!guide && spatialShown && guideLandedRef.current !== guideId
    && !drawerIdRef.current && !selectedIdRef.current;
  // The canvas framing itself (a layout change, Spatial opening): a guide
  // about to land waits on its whole route for its flight; a flight under
  // way is left to finish; a canvas that opens with a character already
  // pinned (a shared ?char= link, or the Titles tab to Connections) flies in
  // to their title as a pin does; anything else is framed as it lands.
  // The Multiverse's bird's-eye intro (Realities Round 7, approved with
  // Round 8, Andre, 2026-11-30): the first time its lanes open in a session,
  // the camera starts on every lane at once, holds, then glides in to the
  // start at the reading zoom. It plays again after another order and back.
  // Not for a link to a title, a character or a guide, not during the first
  // visit's tour, not with Reduce motion, and any press, touch or wheel stops
  // it (stopGlide). Automated browsers skip it unless a check asks for it.
  // Set once a page opened at an address has passed on its intro (introDue).
  const linkIntroSkipRef = useRef(false);
  // The first visit's bird's-eye stays behind the welcome until it's closed,
  // then a second more, and only then zooms in (Andre, 2026-12-26: "The page
  // should stay on the birdeye view until you dismiss this window, for about
  // a second or so"). What zooms it in waits here meanwhile; null once it
  // has, or when nothing waits (a returning visit, a phone, Reduce motion).
  const introHoldRef = useRef(null);
  const welcomeNowRef = useRef(welcome);
  welcomeNowRef.current = welcome;
  // From the welcome closing to the camera settling: no hint, and the tour's
  // first step waits, since it counts a move of the map as looking around.
  const [introResting, setIntroResting] = useState(false);
  // How long the camera still rests once the welcome closes: the second, or
  // the rest of the build when that is longer.
  const introRest = () => Math.max(1000, LANDING.t0 + introBuilt() + 300 - performance.now());
  const introDue = () => {
    // A page opened at a title's, character's or guide's address has had its
    // intro this session: its subject lands a render or two after the
    // canvas first frames itself (applyURLSubject), so the selection and
    // drawer refs below are still empty then, and the bird's-eye (the
    // landing's, or a later reframe's) glided the camera off the selected
    // title's ring and its hold's reframe left it at the reading zoom
    // elsewhere (Notion "A direct title link draws the ring tiny in the
    // corner", 2026-12-14). Another order and back plays it again, as before.
    if (!linkIntroSkipRef.current && linkedThing(urlAtLoad)) {
      linkIntroSkipRef.current = true;
      try { sessionStorage.setItem(INTRO_KEY, '1'); } catch (e) { /* storage off: the check below says no */ }
      return false;
    }
    if (!timeBarOn || !spatialShown || isTouch || guide || tour || highlightedChar) return false;
    if (drawerIdRef.current || selectedIdRef.current || window.MCU_MOTION.reduced()) return false;
    if (navigator.webdriver && !window.MCU_FORCE_INTRO) return false;
    // The page's own landing plays it on every load (Andre, 2026-12-13:
    // "Returning visits, let's please still play the intro animation and
    // the birdseye view"); later in the session, only after another order.
    if (!cameraFramedRef.current && LANDING.mode === null) return true;
    try { if (sessionStorage.getItem(INTRO_KEY)) return false; } catch (e) { return false; }
    return true;
  };
  const playIntro = () => {
    const rect = viewportRef.current && viewportRef.current.getBoundingClientRect();
    if (!rect) return false;
    try { sessionStorage.setItem(INTRO_KEY, '1'); } catch (e) { /* storage off: it may play again */ }
    const top = 64, bottom = 150, room = rect.height - top - bottom;
    // The whole Story order fits, even past the zoom floor (15%): the
    // timeline grew with the newest titles, out to Doomsday, and the floor
    // cut its end off (Andre, 2026-12-13: "The birdeye view now doesn't show
    // the whole timeline"). A zoom from there only goes back in (the wheel
    // and the zoom control keep a view under the floor where it is).
    const sc = Math.max(0.06, Math.min(1, (rect.width - 48) / layout.width, room / layout.height));
    const bird = { x: 24 - 40 * sc, y: top + Math.max(0, (room - layout.height * sc) / 2), scale: sc };
    const landing = !cameraFramedRef.current && LANDING.mode === null;
    cameraFramedRef.current = true;
    lastResetViewRef.current = bird;
    clearTimeout(lensFlightRef.current);
    if (landing) {
      // The landing (Round 2 · A · v2): the bird's-eye builds (the landing
      // effect) with the camera 6% further out, settles onto it over the
      // build (300 to 1300ms), holds 1.75 s once everything has come in
      // (introBuilt; Andre, 2026-12-14: "needs to stay for a bit longer",
      // settled on "reduce the birdseye to 1.75s during startup"), then glides in to Up next as before. The clock starts when the landing does, once the posters
      // on screen have loaded.
      LANDING.mode = 'intro';
      const sharpen = farPosters(viewportRef.current);
      LANDING.sharpen = () => sharpen(() => false);
      const k = 0.94, cx = rect.width / 2, cy = top + room / 2;
      setView({ scale: sc * k, x: cx - (cx - bird.x) * k, y: cy - (cy - bird.y) * k });
      lensFlightRef.current = -1; // reserved: nothing else frames meanwhile
      const zoomIn = () => {
        const waited = !!introHoldRef.current;
        introHoldRef.current = null;
        lensFlightRef.current = null;
        if (waited) LANDING.done();
        // (Something opened as the welcome closed: the camera is its own.)
        if (!waited || !(drawerIdRef.current || selectedIdRef.current)) resetViewRef.current({ glide: true });
        // Where that glide ends (resetView keeps it): full posters for the
        // cards there, and a little around it, while the camera travels.
        const to = lastResetViewRef.current;
        sharpen(card => {
          const at = to && positionsRef.current[card.dataset.id || ''];
          if (!at) return false;
          const x = to.x + at.x * to.scale, y = to.y + at.y * to.scale, m = 200;
          return x + CARD_W * to.scale > -m && x < rect.width + m && y + CARD_H * to.scale > -m && y < rect.height + m;
        });
        // The era dividers and stripes come in as the camera lands; the
        // era names, turning points and Up next a beat later (Andre,
        // 2026-12-13).
        setTimeout(erasIn, ZOOM_GLIDE_MS);
        setTimeout(() => { LANDING.reveal(); setIntroResting(false); }, ZOOM_GLIDE_MS + 1200);
      };
      if (welcomeNowRef.current) introHoldRef.current = zoomIn;
      onLanding(() => {
        if (lensFlightRef.current !== -1) return; // a press ended it first
        lensFlightRef.current = setTimeout(() => {
          glideTo(bird, 1000);
          // (The welcome is up: closing it zooms in, below.)
          lensFlightRef.current = introHoldRef.current ? -1
            : setTimeout(zoomIn, introBuilt() - 300 + window.MCU_MOTION.introHold);
        }, 300);
      });
      return true;
    }
    // Back to Story order from another order: the bird's-eye at once, the
    // 2.0 s hold (Andre, 2026-12-13: "Stays as 2 seconds when you go from
    // release back to Multiverse"), the glide.
    setView(bird);
    // The era dividers and stripes stay away through the hold and come in
    // once the camera has zoomed in (erasIn; Andre, 2026-12-13).
    if (window.MCU_MOTION.plays()) {
      document.documentElement.classList.add('eras-quiet');
      // Its own clock too, so a hold cut short (a press) doesn't leave them away.
      setTimeout(erasIn, INTRO_HOLD + ZOOM_GLIDE_MS + 300);
    }
    lensFlightRef.current = setTimeout(() => {
      lensFlightRef.current = null;
      resetViewRef.current({ glide: true });
      setTimeout(erasIn, ZOOM_GLIDE_MS);
    }, INTRO_HOLD);
    return true;
  };
  // Filters' Where with several realities, in the Multiverse: the camera pulls
  // back until every chosen lane fits between the top chrome and the time
  // bar (Andre, 2026-11-30, Notion "Filters: When, Where, What"), never past
  // the reading zoom. One reality, or none, frames as usual.
  // Where a lane lands when we go to it (its edge cue, its start on the
  // Sacred Timeline, its line on the time bar): its name and cards centered
  // between the Up next card at the top right and the time bar, as the
  // Multiverse opens on the Sacred Timeline (resetView; Andre, 2026-11-30).
  const laneLandY = (b, sc, vh) => {
    const top = 122, bottom = vh - 176, h = CARD_H * sc + 30;
    return (h <= bottom - top ? top + (bottom - top - h) / 2 : top) + 30 - b.y * sc;
  };
  const fitRealities = () => {
    const rect = viewportRef.current && viewportRef.current.getBoundingClientRect();
    const lanes = layout.bands.filter(b => b.lane);
    if (!rect || !timeBarOn || lanes.length < 2) return false;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    Object.values(layout.positions).forEach((p: { x: number; y: number }) => {
      x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x + CARD_W); y1 = Math.max(y1, p.y + CARD_H);
    });
    if (!isFinite(x0)) return false;
    y0 -= 40; // each lane's name sits above its cards
    const top = 64, bottom = rect.height - 150, pad = 48;
    const scale = Math.max(ZOOM_MIN, Math.min(deskReadScale(rect.width), (rect.width - pad * 2) / (x1 - x0), (bottom - top) / (y1 - y0)));
    const v = { x: rect.width / 2 - ((x0 + x1) / 2) * scale, y: top + (bottom - top) / 2 - ((y0 + y1) / 2) * scale, scale };
    cameraFramedRef.current = true;
    lastResetViewRef.current = v;
    if (window.MCU_MOTION.reduced()) setView(v); else glideTo(v);
    return true;
  };
  const frameCanvas = () => {
    if (guideFlightDue()) { resetView({ fit: true }); return; }
    if (realityFilter.includes(',') && fitRealities()) return;
    if (lensFlightRef.current) return;
    if (introDue() && playIntro()) return;
    if (!cameraFramedRef.current && charFrameRef.current) { flyIn(); return; }
    resetView({ follow: true });
  };
  // Whether the canvas was on screen at the last commit: a reframe as it
  // comes back (a section switch) is placed, not glided (resetView, follow).
  useEffect(() => { canvasShownBeforeRef.current = spatialShown; });

  // The cards a filter takes away fade and drop 8px instead of vanishing
  // (Notion "Motion pass", M4): a copy of each takes its place on the canvas
  // for the exit (its place is in its own inline style). Only cards removed
  // from a canvas that stays: a section switch takes the whole canvas, and
  // nothing is copied.
  useEffect(() => {
    const el = canvasElRef.current;
    if (!el || typeof MutationObserver === 'undefined') return undefined;
    const M = window.MCU_MOTION;
    const mo = new MutationObserver((list) => {
      if (!el.isConnected || !M.plays()) return;
      list.forEach((m) => m.removedNodes.forEach((n) => {
        if (n instanceof HTMLElement && n.classList.contains('card') && !n.classList.contains('m-leaving')) {
          M.leaveCopy(n, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 8px' }], { into: el });
        }
      }));
    });
    mo.observe(el, { childList: true });
    return () => mo.disconnect();
  }, [spatialShown]);

  // The welcome closed: the bird's-eye rests a second, then zooms in.
  useEffect(() => {
    if (welcome || !introHoldRef.current) return;
    clearTimeout(lensFlightRef.current);
    setIntroResting(true);
    lensFlightRef.current = setTimeout(introHoldRef.current, introRest());
  }, [welcome]);
  // ---- The landing (Notion "Motion pass", Round 2 · A · v2) -------------
  // Runs once, as the app mounts (after the canvas has framed itself, so
  // playIntro has already said whether this is the intro), on every page
  // load (Andre, 2026-12-13: returning visits and reloads play it too).
  // - intro (desktop, Connections, as introDue): the startup screen stays
  //   until the posters on screen have loaded (at most 3.5 s), so nothing
  //   builds in as a block of color; then, ms from that moment, it fades out
  //   (0–160), the header slides in over the canvas fading in (0–240), the
  //   bird's-eye builds (titles left to right 380–1140, then one after
  //   another the lanes' lines, threads, names, Nexus badges, to 2140) as
  //   the camera settles onto it, holds 1.75 s once built, and glides in to
  //   Up next (to 4.6 s).
  // - build (phones on Connections): the same without the camera, at the
  //   landing zoom: never a glide from far out.
  // - nav (a list, a link, the tour): the screen fades out and the header
  //   and the bottom bar slide in; the list is simply there (Andre,
  //   2026-12-13: "Hard load, no fade or stagger").
  // No pin flies to the logo (Andre, 2026-12-13). Reduce motion: the screen
  // fades out in 160ms, nothing else. Automated browsers drop it at once,
  // unless a check sets window.MCU_FORCE_INTRO. A press, tap, wheel or key
  // ends the landing at once (and skips the wait for posters).
  useLayoutEffect(() => {
    const boot = document.getElementById('mcu-boot');
    const root = document.documentElement;
    const M = window.MCU_MOTION;
    if (boot) { boot.id = 'mcu-boot-leaving'; boot.setAttribute('aria-hidden', 'true'); boot.removeAttribute('role'); }
    const automated = navigator.webdriver && !window.MCU_FORCE_INTRO;
    const mode = automated || M.reduced() ? 'none'
      : LANDING.mode === 'intro' ? 'intro'
      : spatialShown && isTouch && !urlAtLoad.any && !tour ? 'build'
      : 'nav';
    LANDING.mode = mode;
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const gone = () => { if (boot) boot.remove(); };
    let on = [];
    let ended = false;
    // The startup screen and the page don't crossfade: the screen fades
    // out (360ms) over an empty page (landing-hold hides the app), a 120ms
    // breather, then the landing starts (Andre, 2026-12-13: "the red pin +
    // load kind of overlaps the list view"; "The red pin loading and the
    // timeline content is also crossfading on desktop, let's add a breather
    // here as well"). A press ends the wait at once.
    let holding = false;
    const release = () => {
      if (LANDING.started) return;
      root.classList.remove('landing-hold');
      gone();
      start();
    };
    const begin = () => {
      if (LANDING.started) return;
      if (holding) { if (ended) release(); return; }
      if (boot) boot.classList.add('pointer-events-none');
      if (boot && !automated && !ended && mode !== 'none') {
        holding = true;
        root.classList.add('landing-hold');
        boot.animate([{ opacity: 1 }, { opacity: 0 }], { duration: M.ms.slow, easing: M.ease.exit, fill: 'forwards' });
        later(release, M.ms.slow + 120);
        return;
      }
      if (!boot || automated) gone();
      else {
        boot.animate([{ opacity: 1 }, { opacity: 0 }], { duration: M.ms.fast, easing: M.ease.exit, fill: 'forwards' });
        later(gone, M.ms.fast);
      }
      start();
    };
    const start = () => {
      if (LANDING.started) return;
      LANDING.started = true; LANDING.t0 = performance.now();
      if (!ended && mode !== 'none') {
        root.classList.add('landing-nav');
        later(() => root.classList.remove('landing-nav'), 120 + M.ms.base + 40);
      }
      if (!ended && mode === 'intro') {
        // The bird's-eye is the titles and their threads alone: the era
        // names, the turning points and Up next wait until the camera has
        // landed (LANDING.reveal, from playIntro), so nothing crowds or
        // overlaps it (Andre, 2026-12-13: "it's looking very busy").
        root.classList.add('intro-quiet', 'eras-quiet');
        LANDING.reveal = () => {
          LANDING.reveal = () => {};
          if (!root.classList.contains('intro-quiet')) return;
          // Up next's red ring on its title draws itself around the card
          // while the panel slides in (Andre, 2026-12-13): a copy of the
          // outline (3px, 3px clear of the card, its corners) as an SVG
          // stroke beside the card on the canvas, so the camera scales it
          // the same; the outline itself returns when it's drawn.
          const card = document.querySelector('.canvas .card.up-next') as HTMLElement | null;
          let ring = null;
          if (card && card.parentElement && !M.reduced()) {
            const w = card.offsetWidth, h = card.offsetHeight, pad = 6;
            const r = (parseFloat(getComputedStyle(card).borderTopLeftRadius) || 0) + 4.5;
            const NS = 'http://www.w3.org/2000/svg';
            ring = document.createElementNS(NS, 'svg');
            // (Inline: app.tsx isn't one of index.css's Tailwind sources.)
            ring.setAttribute('class', 'up-next-draw');
            Object.assign(ring.style, { position: 'absolute', top: '0', left: '0', overflow: 'visible', pointerEvents: 'none' });
            ring.setAttribute('aria-hidden', 'true');
            ring.setAttribute('width', String(w + pad * 2)); ring.setAttribute('height', String(h + pad * 2));
            // Where the card is in its layer's own units (the camera scales
            // the layer by k).
            const cb = card.getBoundingClientRect(), pb = card.parentElement.getBoundingClientRect(), k = cb.width / w || 1;
            ring.style.transform = `translate(${(cb.left - pb.left) / k - pad}px, ${(cb.top - pb.top) / k - pad}px)`;
            ring.style.zIndex = getComputedStyle(card).zIndex;
            const rect = document.createElementNS(NS, 'rect');
            [['x', 1.5], ['y', 1.5], ['width', w + pad * 2 - 3], ['height', h + pad * 2 - 3], ['rx', r], ['pathLength', 1]].forEach(([k, v]) => rect.setAttribute(String(k), String(v)));
            rect.setAttribute('fill', 'none'); rect.setAttribute('stroke-width', '3');
            rect.style.stroke = 'var(--brand)'; // (a custom property only resolves in style)
            rect.setAttribute('stroke-dasharray', '1');
            ring.appendChild(rect);
            card.parentElement.appendChild(ring);
            rect.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: M.ms.draw, easing: M.ease.standard, fill: 'forwards' });
          }
          erasIn(); // (a press, or the fallback: if they haven't come in yet)
          root.classList.remove('intro-quiet');
          root.classList.add('intro-reveal');
          setTimeout(() => {
            root.classList.remove('intro-reveal');
            if (ring) ring.remove();
          }, M.ms.draw + 40);
        };
        // (Should the camera's chain not run, they don't stay away. Behind
        // the welcome they wait for it, however long: zoomIn or end.)
        if (!introHoldRef.current) later(() => LANDING.reveal(), introBuilt() + M.introHold + ZOOM_GLIDE_MS + 1200 + 1500);
      }
      if (!ended && (mode === 'intro' || mode === 'build')) {
        root.classList.add('intro-build');
        later(() => {
          root.classList.remove('intro-build');
          on.forEach(el => el.style.removeProperty('--intro-d'));
        }, introBuilt() + 60);
      }
      LANDING.queue.splice(0).forEach(fn => fn());
    };
    // The titles on screen, left to right (then top to bottom), as the
    // camera's first view shows them; each comes in at its moment, spread
    // over 520ms whatever their number.
    const onScreen = () => {
      const vp = viewportRef.current;
      if (!vp) return [];
      const r = vp.getBoundingClientRect();
      return Array.from(vp.querySelectorAll('.canvas .card')).map((el: HTMLElement) => ({ el, c: el.getBoundingClientRect() }))
        .filter(({ c }) => c.right > r.left && c.left < r.right && c.bottom > r.top && c.top < r.bottom)
        .sort((a, b) => (Math.round(a.c.left / 8) - Math.round(b.c.left / 8)) || (a.c.top - b.c.top))
        .map(({ el }) => el);
    };
    let raf = 0;
    if (mode === 'intro' || mode === 'build') {
      // A frame later, once the camera's first view is drawn: place the
      // titles, then wait for their posters under the startup screen.
      raf = requestAnimationFrame(() => {
        on = onScreen();
        on.forEach((el, i) => el.style.setProperty('--intro-d', Math.round(380 + (on.length > 1 ? i * M.ms.draw / (on.length - 1) : 0)) + 'ms'));
        const imgs = on.flatMap(el => Array.from(el.querySelectorAll('img')));
        const waits = imgs.filter(img => !img.complete).map(img => new Promise(res => {
          img.addEventListener('load', res, { once: true }); img.addEventListener('error', res, { once: true });
        }));
        if (!waits.length) begin();
        else { Promise.all(waits).then(begin); later(begin, 3500); }
      });
    } else begin();
    // A press, tap, wheel or key ends it: everything where it lands, and the
    // camera stops where it is (as stopCamera does for a press on the canvas).
    // Behind the welcome it plays on: a press there is the welcome's.
    const end = () => {
      if (introHoldRef.current && welcomeNowRef.current) return;
      introHoldRef.current = null; setIntroResting(false);
      ended = true;
      LANDING.reveal(); // what the intro held back fades in now
      root.classList.remove('landing-nav', 'intro-build');
      if (mode === 'intro') { stopGlide(); LANDING.sharpen(); }
      begin();
      off();
    };
    const off = () => ['pointerdown', 'keydown', 'wheel'].forEach(t => window.removeEventListener(t, end, true));
    if (mode !== 'none') {
      ['pointerdown', 'keydown', 'wheel'].forEach(t => window.addEventListener(t, end, true));
      LANDING.done = off;
      onLanding(() => { if (!introHoldRef.current) later(off, mode === 'intro' ? 3000 : 1400); });
    }
    return () => { off(); cancelAnimationFrame(raf); timers.forEach(clearTimeout); root.classList.remove('intro-quiet', 'eras-quiet', 'landing-hold'); };
  }, []);
  // Phone Spatial frames itself before the collection has loaded, when there
  // is no Up next yet. Once it arrives, an untouched camera moves to Up next.
  useEffect(() => {
    if (!collectionReady || !isTouch || !spatialShown || guide || selectedIdRef.current) return undefined;
    const id = requestAnimationFrame(() => {
      const v = viewRef.current, last = lastResetViewRef.current;
      if (!upNextFrameRef.current || !last) return;
      if (Math.abs(v.x - last.x) > 1 || Math.abs(v.y - last.y) > 1 || Math.abs(v.scale - last.scale) > 0.001) return;
      resetView();
    });
    return () => cancelAnimationFrame(id);
  }, [collectionReady]);
  window.MCU_openGuide = openGuide;
  // An Explainer picked in search (Notion "Search: find Explainers"): its
  // page on Guides, as its tile there opens it. A question picked in search
  // says the chapter too (counted from 1; 0, the top of the page): once the
  // page is drawn it goes there, its heading focused, so a screen reader reads
  // on from it. An Earth searched for says its places instead (`places`,
  // selectors): the first one on the page, else the top.
  // Opened from a title's details, a character or a guide (explainer.tsx
  // ExplainerLinks), that closes first: the page is on Guides' own list, where
  // an open guide would cover it.
  window.MCU_openExplainer = (id, chapter, places) => {
    explainerFromRef.current = { id, section, fold: phoneFold };
    setDrawerId(null);
    setDrawerSubject(null);
    if (guideId) closeGuide();
    if (section !== 'guides') goSection('guides');
    const lands = chapter !== undefined || !!places;
    if (!lands || section !== 'guides' || guidesSub !== id) openGuidesSub(id);
    if (!lands) return;
    let tries = 0;
    const land = () => {
      const page = document.querySelector('[data-explainer="' + id + '"]');
      const at = page && (places ? places.map(p => page.querySelector(p)).find(Boolean) || page : chapter ? page.querySelector('#ex-ch-' + chapter) : page);
      if (!at) { if (tries++ < 40) setTimeout(land, 50); return; }
      // Only the page scrolls (scrollIntoView moves the app's frame too, and
      // the toolbar with it), to the chapter's own scroll margin.
      page.scrollTop = at !== page ? page.scrollTop + at.getBoundingClientRect().top - page.getBoundingClientRect().top - (parseFloat(getComputedStyle(at).scrollMarginTop) || 0) : 0;
      const head = at !== page ? at.querySelector('h2, h3, h4') || at : at.querySelector('h1');
      if (!head) return;
      // Focused for a screen reader, not a control: no ring around it.
      if (!head.hasAttribute('tabindex')) { head.setAttribute('tabindex', '-1'); head.style.outline = 'none'; }
      head.focus({ preventScroll: true });
    };
    setTimeout(land, 50);
  };
  // A question made from the catalog (search-suggest): a title's details at
  // the line that says when it's set, or at Where to watch, opened; a
  // character's panel, or its Every appearance list. The place it lands on is
  // focused, so a screen reader reads the answer first.
  window.MCU_openAnswer = (kind, id) => {
    if (kind === 'when' || kind === 'where') {
      pickTitleFromSearch(id);
      if (kind === 'where') openDetail('watch');
    } else {
      pickPerson({ kind: 'character', id });
      if (isTouch) setPhoneFold('char');
    }
    const at = { when: '.story-year.detail', where: '.td-acc-watch .td-acc-btn', which: '#c-panel-titles' }[kind];
    if (!at) return;
    // The drawer's own heading doesn't take focus after it, however late the
    // drawer opens (from Guides, after the landing below).
    keepFocusOnStep();
    let tries = 0;
    const land = () => {
      const el = Array.from(document.querySelectorAll<HTMLElement>(at)).find((x) => x.getClientRects().length > 0);
      if (!el) { if (tries++ < 40) setTimeout(land, 50); return; }
      let box = el.parentElement;
      while (box && !(box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
      // The panel's top stays in view when the answer already is.
      if (box) {
        const from = el.getBoundingClientRect().top - box.getBoundingClientRect().top;
        if (from > box.clientHeight * 0.6) box.scrollTop += from - 72;
      }
      if (el.tabIndex < 0) { el.setAttribute('tabindex', '-1'); el.style.outline = 'none'; }
      el.focus({ preventScroll: true });
    };
    setTimeout(land, 120);
  };
  // Ready: the first render is on screen and the collection has loaded. Set
  // once per page load as data-ready="1" on <html>; the QA checks wait for it
  // instead of sleeping a fixed time after each load. Never set when startup
  // fails (boot.js shows its own screen then).
  useEffect(() => {
    if (!collectionReady) return undefined;
    // With the second download, so a check finds everything in place; without
    // it, if it can't be had.
    let id = 0, off = false;
    const ready = () => { if (!off) id = requestAnimationFrame(() => { document.documentElement.dataset.ready = '1'; }); };
    // Asked for once the startup screen has gone, so neither holds up the
    // posters that screen waits for.
    onLanding(() => { Promise.allSettled([loadLater(), I18N.loadAll()]).then(ready); });
    return () => { off = true; cancelAnimationFrame(id); };
  }, [collectionReady]);
  // The first visit's welcome waits for the map to be drawn and a beat more,
  // so its fade-in plays on a settled page instead of during the first,
  // heavy render (Andre, 2026-11-27: "still don't see an animation").
  const [welcomeReady, setWelcomeReady] = useState(false);
  useEffect(() => {
    if (!collectionReady || welcomeReady) return undefined;
    // (No pause for automated browsers, as for the hints: the QA checks
    // look for the welcome as soon as the app is ready.)
    // After a landing that builds the canvas, it waits for the build too
    // (about 1.4 s from the start), so the welcome comes over the finished map.
    let t = 0;
    const quick = window.MCU_MOTION.reduced() || navigator.webdriver;
    if (quick) t = window.setTimeout(() => setWelcomeReady(true), 0);
    else onLanding(() => {
      const build = LANDING.mode === 'intro' || LANDING.mode === 'build' ? Math.max(0, LANDING.t0 + 1400 - performance.now()) : 0;
      t = window.setTimeout(() => setWelcomeReady(true), Math.max(600, build));
    });
    return () => clearTimeout(t);
  }, [collectionReady]);

  // ---- Coming back to a guide --------------------------------------------
  // A visit that starts on the home page (no title, character, guide or
  // filter in the address) reopens the guide being followed, once the
  // collection has settled: a guide finished meanwhile is forgotten instead.
  // Otherwise a returning visitor may be offered one guide (GuidePromo; which
  // one, and how often, is MCU_GUIDE.promotion's rule). Never on a
  // first visit, after a link, with a guide open, or while anything else
  // (welcome, picker, sign-in reminder) is on screen.
  // It waits for `settled`, not `ready`: ready can arrive with this device's
  // titles while a signed-in session is still restoring, and every guide
  // looked unfinished then (Notion V4 Tasks, "Don't promote a guide that the
  // user has already finished"). The pick reads the titles again when it
  // fires, and is re-checked while it is up.
  // A link to the Guides page's Explainers shelf, /guides#explainers, counts as
  // a link too. It's read once, at load: the Guides page takes the hash out of
  // the address (Notion "Guides page: a #explainers link isn't covered by the
  // guide promotion for returning visitors").
  const [explainersAtLoad] = useState(() => window.location.hash === '#explainers');
  const urlLinked = !!(urlAtLoad.title || urlAtLoad.char || urlAtLoad.guide || urlAtLoad.phase
    || urlAtLoad.type || urlAtLoad.budget || urlAtLoad.release || urlAtLoad.reality || explainersAtLoad);
  const homeStartRef = useRef(false);
  const guideIdNowRef = useRef(guideId);
  guideIdNowRef.current = guideId;
  useEffect(() => {
    if (homeStartRef.current || !collectionSettled) return undefined;
    homeStartRef.current = true;
    // Whatever this visit opens on, Up next stops waiting; a pop-up on its way
    // (below) holds it again in the same update.
    setPromoDue(false);
    if (urlLinked || guideId || !window.MCU_GUIDE) return undefined;
    // A visit that opens on the welcome belongs to it: the remembered guide
    // doesn't reopen under the welcome, whose buttons say where it goes next
    // (Notion "Welcome: the finish's Doomsday card opened The
    // Animated Series guide").
    if (window.MCU_WELCOME) return undefined;
    const G = window.MCU_GUIDE;
    const kept = G.remembered();
    const keptGuide = kept && G.get(kept);
    if (keptGuide && !G.progress(keptGuide, statusOf).complete) { openGuide(kept); return undefined; }
    if (kept) G.forget(kept);
    // Automated browsers (crawlers, link previews, the QA checks) are never
    // offered one; qa/test-promo.js clears the flag to test it.
    if (!window.MCU_RETURNING || welcome || lost || navigator.webdriver) return undefined;
    if (!G.promotion(statusOf, window.todayISO())) return undefined;
    setPromoDue(true);
    setTimeout(() => {
      setPromoDue(false);
      if (guideIdNowRef.current) return;
      if (document.querySelector('.m-sheet, .about-dialog, [aria-modal="true"], .g-pop, .mcu-confetti')) return;
      const pick = G.promotion(statusOfRef.current, window.todayISO());
      if (!pick) return;
      G.markPromoted(pick.key);
      setPromo(pick);
    }, 1200);
    return undefined;
  }, [collectionSettled]);
  // Signing in (or a sync landing) while a guide is offered: if it turns out
  // finished, offer the next pick instead, or close it when there is none.
  useEffect(() => {
    if (!promo || !collectionSettled || !window.MCU_GUIDE) return;
    const G = window.MCU_GUIDE;
    if (!G.finished(promo.guide, statusOf)) return;
    const pick = G.promotion(statusOf, window.todayISO());
    if (pick) G.markPromoted(pick.key);
    setPromo(pick);
  }, [collectionStates, collectionSettled]);
  const startPromo = () => { const id = promo.guide.id; setPromo(null); openGuide(id); };
  // ---- First-use hints (Notion "First-use hints", 2026-11-18) -------------
  // Which moment applies now, first in this order; none over the welcome, a
  // sheet or a dialog. A shared link's landing skips the canvas hint (the
  // visitor came for what it shows). Each is marked done by its action below.
  const hintsV = useHintsVersion();
  const landedOnLinkRef = useRef(['guide', 'title', 'char'].some(k => stateParams(window.location.pathname, window.location.search).has(k)));
  const hintOverlay = welcome || lost || introResting || !!tour || !!sheet || !!phoneFold || aboutOpen || settingsOpen || pickerOpen || !!promo || keysOpen;
  const hintId = useMemo(() => {
    if (!MCU_HINTS.enabled() || hintOverlay || !spatialShown) return null;
    const open = (id) => !MCU_HINTS.isDone(id);
    if (guide && guideLineIds && guideLineIds.length) return open('guide') ? 'guide' : null;
    if (highlightedChar) return open('char') ? 'char' : null;
    if (!isTouch && ringIds && open('ring')) return 'ring';
    if (!selectedId && !drawerId && !landedOnLinkRef.current && open('canvas')) return 'canvas';
    // Phones (Notion "First visit", 2026-11-27): once a title has been
    // picked and closed, the bottom bar's Guides, which nothing else points
    // to on the first visit now that it opens on Connections.
    if (isTouch && !selectedId && !drawerId && !tourHoldsTabs && !open('canvas') && open('tabs')) return 'tabs';
    return null;
  }, [hintsV, hintOverlay, spatialShown, guide, guideLineIds, highlightedChar, isTouch, ringIds, selectedId, drawerId, tourHoldsTabs]);
  // In the lanes nothing is set aside for a pin: the hint says the thread runs across them.
  const hintText = hintId ? tr('hint.' + (hintId === 'char' && isTouch ? 'charTouch' : hintId === 'char' && lanesOn ? 'charLanes' : hintId),
    hintId === 'char' && highlightedChar ? { name: pinnedActor || I18N.charName(highlightedChar) } : undefined) : '';
  // What each hint points at: Up next's card (or the card nearest the
  // middle), the details' Cast and connections, the step arrows, the
  // guide's ×. (Phones open a card's details on the first tap, so the
  // ticket's "route to the details" needs no hint.)
  // The canvas hint asks for a pick that shows connections, so it points at
  // a title that has some (Andre, 2026-12-01: in Story order Up next is Eyes
  // of Wakanda, which "doesn't really connect with anything"): Up next when
  // it has connections, else the first title on screen in the current order
  // that does.
  const hintConnRef = useRef(connCounts);
  hintConnRef.current = connCounts;
  const hintOrder = useMemo(() => sortTitles(filtered, sort, sortDir).map(t => t.id), [filtered, sort, sortDir]);
  const hintOrderRef = useRef(hintOrder);
  hintOrderRef.current = hintOrder;
  const hintAnchor = useMemo(() => {
    const visible = (sel) => [...document.querySelectorAll(sel)].find(el => { const r = el.getBoundingClientRect(); return r.width && r.height; }) || null;
    if (hintId === 'canvas') return () => {
      const onScreen = (el) => { const r = el.getBoundingClientRect(); return r.width && r.top > 60 && r.bottom < innerHeight - 40 && r.left > 0 && r.right < innerWidth; };
      const linked = (el) => (hintConnRef.current[el.dataset.id] || 0) > 0;
      const up = document.querySelector('.card.up-next');
      if (up && linked(up) && onScreen(up)) return up;
      for (const id of hintOrderRef.current) {
        const c = document.querySelector(`.card[data-id="${id}"]:not(.ring-hidden)`);
        if (c && linked(c) && onScreen(c)) return c;
      }
      let best = null, bd = Infinity;
      document.querySelectorAll('.card:not(.ring-hidden)').forEach(c => {
        const r = c.getBoundingClientRect(); if (!r.width) return;
        const d = Math.hypot((r.left + r.right) / 2 - innerWidth / 2, (r.top + r.bottom) / 2 - innerHeight / 2);
        if (d < bd) { bd = d; best = c; }
      });
      return best;
    };
    if (hintId === 'ring') return '.drawer.open .td-acc-cast .td-acc-head';
    if (hintId === 'char') return () => visible(`.char-card button[aria-label="${tr('highlight.next')}"]`);
    if (hintId === 'guide') return () => visible(`button[aria-label="${tr('guide.close')}"]`);
    if (hintId === 'tabs') return '.m-tab[data-section="guides"]';
    return null;
  }, [hintId, lang]);
  // The actions that teach each one.
  useEffect(() => { if (spatialShown && (drawerId || selectedId)) { MCU_HINTS.done('canvas'); landedOnLinkRef.current = false; } }, [drawerId, selectedId, spatialShown]);
  useEffect(() => { if (section === 'guides') MCU_HINTS.done('tabs'); }, [section]);
  useEffect(() => { if (highlightedChar) MCU_HINTS.done('ring'); }, [highlightedChar]);
  const hintStepRef = useRef(null);
  useEffect(() => {
    if (highlightedChar && hintStepRef.current && stepId && stepId !== hintStepRef.current) MCU_HINTS.done('char');
    hintStepRef.current = highlightedChar ? stepId : null;
  }, [stepId, highlightedChar]);
  const hintGuideRef = useRef(false);
  useEffect(() => {
    if (guide && guideLineIds && guideLineIds.length) hintGuideRef.current = true;
    else if (!guide && hintGuideRef.current) { hintGuideRef.current = false; MCU_HINTS.done('guide'); }
  }, [guide, guideLineIds]);
  // ---- The first visit's tour (Notion "First visit: a graphic welcome on
  // Connections", design B · v5, 2026-11-27) ------------------------------
  // Off since 2026-12-26 (TOUR_ON, first-visit.tsx). Five steps on one card
  // (first-visit.tsx), then the finish with three ways in. Steps 1–2 end when
  // the visitor does them (a drag of 80px or a zoom; a title's details), or
  // with Next; steps 3–5 put a spotlight on the real control. It replaces
  // hint.canvas (step 2) and hint.ring (step 3) and marks them done, and no
  // hint shows while it runs. Skip tour or Escape jumps to the finish.
  // About's "Take the tour again" starts it too, closing About first.
  const startTour = () => {
    setWelcome(false); setAboutOpen(false); setSheet(s => (s === 'about' ? null : s)); setTour(null);
    if (section !== 'explore') goSection('explore', { force: true });
    // From the bird's-eye behind the welcome: once the camera has zoomed in.
    if (introHoldRef.current) setTimeout(() => setTour(1), introRest() + ZOOM_GLIDE_MS + 60);
    else setTour(1);
  };
  // The welcome's two ways in (Andre, 2026-12-26: "have 2 CTA on the welcome
  // modal — one for Explore connections, and another one for
  // Guides/Explainers"). Connections closes it, over the map it opened on;
  // asked for again from Settings on another page, it goes there too.
  const welcomeExplore = () => { setWelcome(false); if (section !== 'explore') goSection('explore'); };
  // Guides leaves the map before its bird's-eye has zoomed in, so nothing is
  // left waiting to move the camera: Connections frames itself as usual when
  // the visitor gets there.
  const welcomeGuides = () => {
    if (introHoldRef.current) {
      introHoldRef.current = null;
      stopGlide();
      LANDING.done();
      LANDING.reveal();
    }
    setWelcome(false);
    goSection('guides');
  };
  // The wrong-address message closes onto the page behind it, whose own
  // address takes the wrong one's place.
  const leaveLost = (next) => {
    setLost(false);
    if (next && next !== section) goSection(next);
    setTimeout(() => writeURLState(urlLatest.current.urlParams()), 0);
  };
  // To the finish: the card and the dim fade out where they are, then the
  // finish rises (rather than the dim cutting out under it).
  const [tourLeaving, setTourLeaving] = useState(false);
  const leaveTour = () => {
    if (window.MCU_MOTION.reduced()) { setTour('finish'); return; }
    setTourLeaving(true);
    setTimeout(() => { setTourLeaving(false); setTour(t => (typeof t === 'number' ? 'finish' : t)); }, 240);
  };
  const nextTour = () => { setTourByAction(false); if (tourStep === 5) leaveTour(); else setTour(t => (typeof t === 'number' && t < 5 ? t + 1 : 'finish')); };
  const backTour = () => { setTourByAction(false); setTour(t => (typeof t === 'number' && t > 1 ? t - 1 : t)); };
  const goTour = (n) => { setTourByAction(false); setTour(n); };
  const skipTour = () => leaveTour();
  // Step 4 opens the Sort menu (header-controls.tsx listens) and leaving it
  // closes the menu again, without changing the sort.
  const tourSortMenu = (open) => window.dispatchEvent(new CustomEvent('mcu:sort-menu', { detail: open }));
  const tourBaseRef = useRef(null);
  const viewNowRef = useRef(view);
  viewNowRef.current = view;
  useEffect(() => {
    if (!tourStep) { if (tour === 'finish') tourSortMenu(false); return undefined; }
    const reduce = window.MCU_MOTION.reduced();
    const timers = [];
    if (tourStep >= 2) MCU_HINTS.done('canvas');
    if (tourStep >= 3) MCU_HINTS.done('ring');
    tourBaseRef.current = null;
    // Tells the tour card the page is ready for this step (first-visit.tsx
    // opens the highlight then): after a glide, the details or the menu.
    const settle = (ms = 0) => timers.push(setTimeout(() => window.dispatchEvent(new CustomEvent('mcu:tour-settled', { detail: tourStep })), reduce ? 0 : ms));
    // The page changes for the step only once the card and the dim have
    // faded out (first-visit.tsx, TOUR_CHANGE_MS; Andre, 2026-11-27: card
    // out, dim out, the page changes, the highlight and dim in, the card in).
    // Going back or jumping with the dashes undoes what later steps opened.
    timers.push(setTimeout(() => {
      if (tourStep !== 4) tourSortMenu(false);
      if (tourStep !== 3) {
        // A character picked on step 3 lets go too, under the dim, so the
        // Sort step shows every title re-sorting (Andre, 2026-11-27). First,
        // since letting go would select the open title again.
        if (highlightedChar) unpinCharacter();
        if (explore) setExplore(null);
        setDrawerId(null); if (!isTouch) setSelectedId(null);
      }
      // Step 1 counts a drag or a zoom from here (the map doesn't move by
      // itself: Andre took the nudge out, 2026-11-27). On phones the map
      // first scrolls up enough that the first row of titles sits whole
      // between the header and the tour card; the visitor's own drag counts
      // after that.
      if (tourStep === 1) {
        let lift = 0;
        // The first row on screen, not Iron Man: in Story order (or any
        // order but Release) he isn't on the first row, and lifting him into
        // view left the map on an empty patch (Andre, 2026-11-27).
        if (isTouch) {
          const tc = document.querySelector('.tour-card'), bar = document.querySelector('.m-toolrow');
          const floor = bar ? bar.getBoundingClientRect().bottom + 12 : 120;
          const shown = [...document.querySelectorAll('.card[data-id]')].map(c => c.getBoundingClientRect())
            .filter(r => r.width && r.right > 0 && r.left < innerWidth && r.bottom > floor - 12 && r.top < innerHeight);
          if (shown.length && tc) {
            const rowTop = Math.min(...shown.map(r => r.top));
            const rowBottom = Math.max(...shown.filter(r => r.top < rowTop + 40).map(r => r.bottom));
            lift = Math.max(0, Math.min(rowBottom + 12 - tc.getBoundingClientRect().top, rowTop - floor));
          }
        }
        if (lift > 4) {
          stopCamera();
          const v = viewNowRef.current;
          if (reduce) setView({ ...v, y: v.y - lift }); else glideTo({ ...v, y: v.y - lift });
          timers.push(setTimeout(() => { tourBaseRef.current = viewNowRef.current; }, reduce ? 50 : 750));
          settle(700);
        } else { tourBaseRef.current = viewNowRef.current; settle(); }
      }
      if (tourStep === 3) {
        if (!drawerId) pickTitle(tourPickRef.current || TOUR_TITLE);
        tourPickRef.current = null;
        // The details open as usual, scrolled to the cast as soon as it is
        // there (the card and spotlight wait for it to settle).
        const findCast = (n) => {
          const cast = document.querySelector(isTouch ? '.m-sheet .td-acc-cast' : '.drawer.open .td-acc-cast');
          if (cast) { cast.scrollIntoView({ block: isTouch ? 'center' : 'nearest', behavior: reduce ? 'auto' : 'smooth' }); settle(450); }
          else if (n > 0) timers.push(setTimeout(() => findCast(n - 1), 100));
          else settle();
        };
        timers.push(setTimeout(() => findCast(30), 150));
      }
      if (tourStep === 4 && !isTouch) { tourSortMenu(true); settle(250); }
      // On phones steps 4 and 5 dock the card under the top bar, over the
      // first row of titles: while the highlight is closed, the map glides
      // down so the first row on screen sits below the card: in the middle of
      // the space above the nav bar when it is the only row (Andre,
      // 2026-11-27). The first row
      // on screen, not Iron Man: a sort picked on step 4 reframes the map on
      // its new first row, right under the top bar.
      if (isTouch && (tourStep === 4 || tourStep === 5)) {
        const bar = document.querySelector('.m-toolrow'), tc = document.querySelector('.tour-card'), nav = document.querySelector('.m-navbar');
        const barBottom = bar ? bar.getBoundingClientRect().bottom : 0;
        const navTop = nav ? nav.getBoundingClientRect().top : innerHeight;
        const shown = [...document.querySelectorAll('.card[data-id]')].map(c => c.getBoundingClientRect())
          .filter(r => r.width && r.right > 0 && r.left < innerWidth && r.bottom > barBottom && r.top < navTop);
        if (shown.length && tc) {
          const rowTop = Math.min(...shown.map(r => r.top));
          const rowBottom = Math.max(...shown.filter(r => r.top < rowTop + 40).map(r => r.bottom));
          const top = barBottom + 14 + tc.offsetHeight + 16, bottom = navTop - 16;
          if (rowTop < top) {
            // One row: in the middle. A grid (IMDb, phase…): its first row
            // just under the card, so the rows below aren't pushed off. The
            // card still holds the last step's words here (this step's may
            // run a line longer), hence the room.
            const more = shown.some(r => r.top >= rowBottom);
            const dy = Math.round(more ? top + 32 - rowTop : Math.max(top - rowTop, (top + bottom) / 2 - (rowTop + rowBottom) / 2));
            stopCamera();
            const v = viewNowRef.current;
            if (reduce) setView({ ...v, y: v.y + dy }); else glideTo({ ...v, y: v.y + dy });
            settle(720);
          } else settle(150);
        } else settle(150);
      } else if (tourStep === 5) settle(150);
      // Step 2 points at Iron Man, who step 1's looking around may have moved
      // off screen (Andre, 2026-11-27): while the highlight is closed, the map
      // glides him whole into the free space (on phones, above the docked
      // card), and the highlight then opens on him.
      if (tourStep === 2) {
        const card = document.querySelector(`.card[data-id="${TOUR_TITLE}"]`);
        if (card) {
          const r = card.getBoundingClientRect();
          const bar = document.querySelector(isTouch ? '.m-toolrow' : '.toolbar');
          const top = (bar ? bar.getBoundingClientRect().bottom : 0) + 16;
          const tc = document.querySelector('.tour-card'), nav = document.querySelector('.m-navbar');
          const bottom = isTouch
            ? (nav ? nav.getBoundingClientRect().top : innerHeight) - 10 - (tc ? tc.offsetHeight : 0) - 16
            : innerHeight - 16;
          const left = 16, right = (!isTouch && drawerId ? innerWidth - 380 : innerWidth) - 16;
          const inside = r.top >= top && r.bottom <= bottom && r.left >= left && r.right <= right;
          if (!inside) {
            const dx = (left + right) / 2 - (r.left + r.right) / 2;
            const dy = isTouch ? Math.min((top + bottom) / 2 - (r.top + r.bottom) / 2, bottom - r.bottom) : (top + bottom) / 2 - (r.top + r.bottom) / 2;
            // A swipe on step 1 may still be coasting: stop it, or it wins.
            stopCamera();
            const v = viewNowRef.current;
            if (reduce) setView({ ...v, x: v.x + dx, y: v.y + dy }); else glideTo({ ...v, x: v.x + dx, y: v.y + dy });
            settle(720);
          } else settle(100);
        } else settle();
      }
    }, reduce ? 0 : TOUR_CHANGE_MS));
    return () => timers.forEach(clearTimeout);
  }, [tour]);
  // Step 1 ends once the visitor has looked around (a drag of 80px or a
  // zoom) and then let the map rest for 1.2s: every move restarts the
  // wait, so the first swipe doesn't cut the exploring short (Andre,
  // 2026-11-27). Next moves on at any time.
  const tourRestRef = useRef(0);
  useEffect(() => () => clearTimeout(tourRestRef.current), [tour]);
  useEffect(() => {
    const b = tourBaseRef.current;
    if (tourStep !== 1 || !b) return;
    if (Math.abs(view.x - b.x) + Math.abs(view.y - b.y) < 80 && Math.abs(view.scale - b.scale) / b.scale <= 0.02) return;
    clearTimeout(tourRestRef.current);
    tourRestRef.current = setTimeout(() => { setTourByAction(true); setTour(t => (t === 1 ? 2 : t)); }, 1200);
  }, [view, tour]);
  // Step 3: picking a character (its view on desktop, its thread on
  // phones) pauses the tour while the visitor looks; coming back from it
  // goes on to step 4 (Andre, 2026-11-27).
  // The same when the visitor opens what step 4 or 5 points at: the phone's
  // Sort sheet, or on step 5 the picker, Settings or a menu sheet (Andre,
  // 2026-11-27). Coming back goes on to the next step (the finish after 5).
  // The hold outlives what was open by the one render before the next step
  // takes over, so the old step never shows again on the way.
  const [sortSheetOpen, setSortSheetOpen] = useState(false);
  useEffect(() => {
    const f = (e) => { if (e.detail && e.detail.mobile) setSortSheetOpen(!!e.detail.open); };
    window.addEventListener('mcu:sort-menu-open', f);
    return () => window.removeEventListener('mcu:sort-menu-open', f);
  }, []);
  // Phones: a character's thread is a sheet over everything, so the tour
  // waits for the visitor to come back. Desktop: the character's view floats
  // over the map, so picking one counts as doing step 3 and the tour moves
  // on after a moment, the character still pinned (Andre, 2026-11-27: the
  // tour waited until the stepper was closed).
  const tourExploring = (tourStep === 3 && isTouch && (!!highlightedChar || !!explore))
    || (tourStep === 4 && isTouch && sortSheetOpen)
    || (tourStep === 5 && (!!sheet || settingsOpen || pickerOpen));
  useEffect(() => {
    if (tourStep !== 3 || isTouch || !(highlightedChar || explore)) return undefined;
    const t = setTimeout(() => { setTourByAction(true); setTour(s => (s === 3 ? 4 : s)); }, 1500);
    return () => clearTimeout(t);
  }, [tourStep, highlightedChar, explore]);
  const [tourHold, setTourHold] = useState(null);
  const tourPaused = tourExploring || !!tourHold;
  useEffect(() => {
    if (tourExploring) { setTourHold(tourStep); return; }
    if (tourHold) { const from = tourHold; setTourHold(null); setTour(t => (t === from ? (from < 5 ? from + 1 : 'finish') : t)); }
  }, [tourExploring]);
  // Step 2 ends when a title opens on it (not one already open when Back
  // returned to it).
  const tourDrawerRef = useRef(drawerId);
  useEffect(() => {
    const prev = tourDrawerRef.current; tourDrawerRef.current = drawerId;
    if (tourStep === 2 && drawerId && drawerId !== prev) { setTourByAction(true); setTour(3); }
  }, [drawerId, tour]);
  // After the tour the phone's Guides tip waits for the visitor to open a
  // title on their own, rather than arriving as the finish closes.
  useEffect(() => { if (tour) setTourHoldsTabs(true); }, [tour]);
  useEffect(() => { if (!tour && drawerId) setTourHoldsTabs(false); }, [drawerId, tour]);
  // The finish's guide (Notion "Welcome: offer to start the Doomsday
  // guide"): the promotion's pick for the tour. Starting it counts as its
  // promotion (no promo card on top), follows it and opens it; Mark what you've seen still nudges later,
  // as for any guide start. Picked again when the titles change (a signed-in
  // collection landing while the finish is up), so the card never offers a
  // guide already finished and always names the guide it opens.
  const welcomeGuide = useMemo(() => {
    if (tour !== 'finish' || !window.MCU_GUIDE) return null;
    return window.MCU_GUIDE.promotion(statusOf, window.todayISO(), { tour: true });
  }, [tour, collectionStates, collectionSettled]);
  const startWelcomeGuide = () => {
    if (!welcomeGuide) return;
    const id = welcomeGuide.guide.id;
    window.MCU_GUIDE.markPromoted(welcomeGuide.key);
    window.MCU_GUIDE.follow(id);
    setTour(null);
    openGuide(id);
  };
  const tourPick = () => { setTour(null); openPicker(); };
  // ---- The address ------------------------------------------------------
  // The pinned character, when it is one portrayal (a performer pin covering
  // several characters has no single id to share). With a character pinned the
  // title in the address is the stepper's, since on phones pinning closes the
  // details and the step lives in stepId.
  const urlChar = highlightedChar && !pinnedActor ? highlightedChar : null;
  const urlTitle = urlChar ? (stepId || drawerId) : drawerId;
  // What an open outside panel puts in the address: the work or person it is
  // about, or, for a studio line's thread, what the thread was opened from.
  const urlOutside = outsideNow && !urlTitle && !urlChar ? (outsideNow.kind === 'line' ? outsideNow.from : outsideNow) : null;
  const urlParams = () => {
    const p = {};
    const view = section === 'guides' && !guideId ? 'guides' : isTouch ? viewMode : desktopView;
    // Connections and the Multiverse are the default on every screen, so the
    // address leaves them out, and a phone on Titles writes /titles (it stays
    // /titles as the app starts, which search engines crawling as a phone
    // would read as a redirect otherwise; Notion "Findability 20"). On a
    // phone, an address about a title, a guide or a character opens on
    // Titles, one outside the MCU included (linkedThing above), so there it is
    // Connections that is written.
    if (view !== (isTouch && (urlTitle || urlChar || outsideNow || guideId) ? 'list' : 'spatial')) p.view = view;
    if (sort !== defaultSort()) p.sort = sort;
    if (sortDir !== DEFAULT_SORT_DIR[sort]) p.order = sortDir;
    if (phaseFilter !== 'all') p.phase = phaseFilter;
    if (typeFilter !== 'all') p.type = typeFilter;
    if (budgetFilter !== 'all') p.budget = budgetFilter;
    if (releaseFilter !== 'all') p.release = releaseFilter;
    if (realityFilter !== 'all') p.reality = realityFilter;
    if (urlTitle) p.title = urlTitle;
    if (urlChar) p.char = urlChar;
    // An outside panel has the address an MCU title or character has
    // (/titles/x2, /characters/laura-keen); a studio line's thread keeps the
    // address of the work it was opened from.
    if (outsideNow && !urlTitle && !urlChar) {
      if (urlOutside && (urlOutside.kind === 'work' || urlOutside.kind === 'mcu')) p.title = urlOutside.id;
      else if (urlOutside && urlOutside.kind === 'char') p.char = urlOutside.id;
      if (outsideNow.kind === 'line') p.line = outsideNow.id;
    }
    if (guideId) p.guide = guideId;
    // Collections and an explainer have the guide's path (/guides/<id>), and
    // being on Guides goes without saying there.
    else if (guidesSub && section === 'guides') { delete p.view; p.guide = guidesSub; }
    // The thread is part of the address while it is on screen, so it can be
    // copied at any moment; Back to details or closing drops it.
    if (urlTitle && urlTitle === drawerId && explore && explore.kind === 'thread') p.explore = 'thread';
    return p;
  };
  // Applies a title and character from the address: once on load, and again
  // on Back and Forward.
  const applyURLSubject = (u) => {
    // Back from an Explainer: the section it was opened from, and on a phone
    // the character's or guide's sheet it was opened in. What was open there
    // comes from the address, below.
    const from = explainerFromRef.current;
    if (from && guidesSub === from.id && !u.guidesSub) {
      explainerFromRef.current = null;
      if (from.section !== 'guides') goSection(from.section);
      if (isTouch && from.fold && (u.char || u.guide)) setPhoneFold(from.fold);
    }
    if ((u.guidesSub || null) !== guidesSub) setGuidesSub(u.guidesSub || null);
    if (u.guidesSub && section !== 'guides') goSection('guides');
    if ((u.guide || null) !== guideId) {
      if (u.guide) openGuide(u.guide, null, { fromURL: true });
      else closeGuide({ fromURL: true });
    }
    // An outside work or person (Films outside the MCU, build 2).
    if (u.outside) {
      if (!outsideNow || outsideNow.kind !== u.outside.kind || outsideNow.id !== u.outside.id) showOutside({ kind: u.outside.kind, id: u.outside.id, from: u.outside.from || null });
      return;
    }
    if (outsideNow) showOutside(null);
    if (u.char) {
      if (urlChar !== u.char) pinSubject([u.char], null, u.title);
      if (u.title && !isTouch) setDrawerId(u.title);
      // A character link with no title (/characters/<id>): the drawer opens
      // on the character (Findability 18, Character B v2).
      else if (!isTouch) setDrawerSubject({ kind: 'char', id: u.char });
      return;
    }
    if (urlChar) unpinCharacter();
    const wantThread = u.explore === 'thread';
    if ((u.title || null) === drawerId) {
      if (u.title && wantThread !== !!(explore && explore.kind === 'thread')) setExplore(wantThread ? { kind: 'thread' } : null);
      return;
    }
    // Opening the title restores the thread through the details' explore
    // restore (the [drawerId] effect), as ‹ does.
    if (u.title && wantThread) exploreRestoreRef.current = { kind: 'thread' };
    // Desktop: a link's title that is a stop of its guide lands as a step of
    // the guide does (stepTo): the stepper on it and its details open, with
    // no selection, so no ring dims the other stops; the guide's landing
    // centers it (urlStopRef). Andre, 2026-12-07, on
    // /titles/loki-s1?guide=before-doomsday: "I thought we weren't going to
    // show greyed out cards anymore".
    const g = u.guide && !isTouch && window.MCU_GUIDE ? window.MCU_GUIDE.get(u.guide) : null;
    if (u.title && g && (g.target === u.title || window.MCU_GUIDE.stops(g, true).some(st => st.title && st.title.id === u.title))) {
      if (highlightedChar) unpinCharacter();
      if (selectedIdRef.current) { selectionReturnRef.current = null; setSelectedId(null); }
      urlStopRef.current = u.title;
      setStepId(u.title);
      setDrawerId(u.title);
      return;
    }
    if (u.title) pickTitle(u.title);
    else { setDrawerId(null); if (!isTouch) setSelectedId(null); }
  };
  const urlLatest = useRef({});
  urlLatest.current = { urlParams, applyURLSubject };

  // ---- Back to home (the logo) -------------------------------------------
  // Resets in place to the app's first state: search, filters, collection tab,
  // pinned character, guide (and the remembered one), details, pair view,
  // menus, dialogs and the List's bulk selection are cleared; the sort goes
  // back to Release, earliest first; Up next comes back. The view (Spatial or
  // List) stays, as a per-device choice. Spatial frames the map again; List
  // and Grid scroll to the top. One new history step, so Back returns to where
  // the person was (title, character, guide, search, filters and sort).
  // The details close without the camera's usual return trip.
  const [homeAnnounce, setHomeAnnounce] = useState('');
  const homeSnapRef = useRef(null);
  const homePendingRef = useRef(false);
  const goHome = (opts) => {
    const fromHistory = !!(opts && opts.fromHistory);
    if (!fromHistory) {
      homeSnapRef.current = { search, phaseFilter, typeFilter, budgetFilter, releaseFilter, realityFilter, collectionFilter, sort, sortDir };
      try { window.history.pushState({ mcuHome: 1 }, '', homePath(addressLang())); } catch (e) { /* the reset still happens */ }
    }
    // A drag's momentum glide would carry on past the reset: stop it first.
    stopInertia();
    selectionReturnRef.current = null;
    setSelectedId(null);
    setDrawerId(null);
    setPair(null);
    clearTimeout(hoverTimer.current); clearTimeout(lineTimer.current);
    setHoveredTitle(null);
    setHoveredConnection(null);
    setPinnedActor(null);
    setHighlightedChar(null);
    setHoveredCharacter(null);
    setStepId(null);
    setGuideId(null);
    setGuidesSub(null);
    if (window.MCU_GUIDE) window.MCU_GUIDE.forget();
    setSearch('');
    setPhaseFilter('all'); setTypeFilter('all'); setBudgetFilter('all'); setReleaseFilter('all');
    setCollectionFilter('all');
    { const ds = defaultSort(); setSort(ds); setSortDir(DEFAULT_SORT_DIR[ds]); }
    setSheet(null); setAboutOpen(false); setWelcome(false); setPickerOpen(false); setPromo(null);
    setCardHidden(false);
    window.dispatchEvent(new Event('mcu:home'));
    homePendingRef.current = true;
    setHomeAnnounce('');
    setTimeout(() => setHomeAnnounce(tr('home.announce')), 50);
  };
  // Back from the home step: put back what the person had before it.
  const leaveHome = () => {
    const snap = homeSnapRef.current;
    if (!snap) return;
    homeSnapRef.current = null;
    setSearch(snap.search);
    setPhaseFilter(snap.phaseFilter); setTypeFilter(snap.typeFilter); setBudgetFilter(snap.budgetFilter); setReleaseFilter(snap.releaseFilter); setRealityFilter(snap.realityFilter || 'all');
    setCollectionFilter(snap.collectionFilter);
    setSort(snap.sort); setSortDir(snap.sortDir);
  };
  const homeLatest = useRef({});
  homeLatest.current = { goHome, leaveHome };
  // After the reset has rendered (the new sort laid out): frame Spatial and
  // put the List or Grid back at the top.
  useEffect(() => {
    if (!homePendingRef.current) return;
    homePendingRef.current = false;
    if (spatialShown) resetView();
    document.querySelectorAll('.dlist, .m-scrollarea').forEach(el => { el.scrollTop = 0; });
  });
  // The logo link: a plain click resets in place; Cmd-, Ctrl-, Shift- and
  // middle-click open the home page elsewhere, as any link does.
  const onHomeClick = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    goHome();
  };
  const homeAnnouncer = <div className="story-sr" aria-live="polite">{homeAnnounce}</div>;
  useEffect(() => {
    if (urlAtLoad.title || urlAtLoad.char || urlAtLoad.outside) applyURLSubject(urlAtLoad);
    // Phones (Notion "Phones: a character link opens the Character sheet
    // unfolded"): a character address with no title, loaded fresh, lands
    // with the Character sheet open, as desktop opens its panel. The sheet
    // mounts open, so it is simply there, with no unfold (UnfoldSheet starts
    // at 1). Back, × and a drag down fold it into the card as usual; picking
    // a character in the app, Back or Forward onto one, and the older
    // ?char= query (no character page) still fold.
    const page = parseThingPath(window.location.pathname);
    if (isTouch && page && page.kind === 'char' && urlAtLoad.char && !urlAtLoad.title && !urlAtLoad.guide) setPhoneFold('char');
  }, []);
  // A page opened at its own address (a guide, title or character, or an
  // index page) keeps that path until the visitor does something (Notion
  // "Findability 20"). Until then, every change is the app presenting that
  // address: the title or character it names landing a render late, a guide
  // opening its first stop, the phone's default list, an index page with no
  // view of its own. Written back, each moved the address to another path for
  // a moment or for good, and search engines, which run the app but never
  // touch it, read that as the page redirecting. Writes that keep the path
  // still go through, and the home page (with or without a query) is
  // unaffected. The first press, tap or key (or Back and Forward, below) ends
  // it; from then on the address follows what is on screen, as before.
  const [pathAtLoad] = useState(() => {
    const p = window.location.pathname.replace(/\/+$/, '') || '/';
    return p === homePath('en') || p === homePath('pt-BR') ? null : p;
  });
  const addressFrozenRef = useRef(true);
  useEffect(() => {
    const off = () => { for (const t of ADDRESS_THAW_EVENTS) window.removeEventListener(t, thaw, true); };
    const thaw = () => { addressFrozenRef.current = false; off(); };
    for (const t of ADDRESS_THAW_EVENTS) window.addEventListener(t, thaw, true);
    return off;
  }, []);
  // The Titles or Characters index, while the address still names it: neither
  // has a view that is only its own (a phone opens both on Connections), so
  // without this they took the home page's title, and Google filed Characters
  // as a copy of it (Notion "Findability 23"). Let go when the address moves.
  const [indexAtLoad, setIndexAtLoad] = useState(() => { const i = parseIndexPath(window.location.pathname); return i === 'guides' ? null : i; });
  const indexShown = section === 'guides' ? null : indexAtLoad || ((isTouch ? viewMode : desktopView) === 'list' ? 'titles' : null);
  // Whether the page is about something: its name is then the main heading,
  // and the logo is not one.
  const pageNamed = !!(urlTitle || urlOutside || urlChar || guide || section === 'guides' || indexShown);
  // The two indexes show no name of their own, so it is there for search
  // engines and screen readers only.
  const indexHeading = indexShown && !urlTitle && !urlOutside && !urlChar && !guide
    ? <h1 className="story-sr">{tr('page.' + indexShown + 'Name')}</h1> : null;
  useEffect(() => {
    writeURLState(urlParams(), addressFrozenRef.current ? pathAtLoad : null);
    if (!addressFrozenRef.current) setIndexAtLoad(null);
  },
    [isTouch, viewMode, desktopView, guidesPage, guidesSub, sort, sortDir, phaseFilter, typeFilter, budgetFilter, releaseFilter, realityFilter, urlTitle, urlChar, guideId, explore && explore.kind, outsideNow && outsideNow.kind + ':' + outsideNow.id]);
  // The tab title follows the address (Notion "Findability 2"): the open
  // title, else the guide, else the pinned character, the same order the path
  // takes (src/share-card/addresses.ts) and the same words as each page's own
  // <title> (src/share-card/search-text.ts), in the visitor's language. Search
  // engines that run scripts read this one; with nothing open it is the home
  // page's.
  useEffect(() => {
    const titleId = urlTitle || (urlOutside && urlOutside.kind === 'mcu' ? urlOutside.id : null);
    const t = titleId ? window.TITLES.find(x => x.id === titleId) : null;
    const hand = (id, name) => handPageTitle(id, name, lang, window.TITLES.length, tr);
    const releases = (window.MCU_LOCALES[lang] || {}).releases || {};
    const today = new Date().toISOString().slice(0, 10);
    const found = (x) => ({ id: x.id, name: I18N.titleName(x), year: x.year, story: x.story || '', type: x.type,
      season: /\bSeason \d/.test(x.title), upcoming: isUpcoming(releases[x.id] || x.release, today) });
    let title = null;
    if (t) title = titlePageTitle(found(t), tr);
    else if (urlOutside && urlOutside.kind === 'work') title = outsidePageTitle(urlOutside);
    else if (guide) title = hand(guide.id, window.MCU_GUIDE.name(guide));
    else if (urlChar) {
      title = charPageTitle({ id: urlChar, name: I18N.charName(urlChar), actor: window.CHARACTERS[urlChar].actor,
        titles: appearancesOf(window.TITLES, urlChar, primeOf).map(found) }, tr);
    } else if (urlOutside && urlOutside.kind === 'char') title = outsidePageTitle(urlOutside);
    // The index addresses (Findability 4) say what their pages' own <title>
    // does: /guides and what sits in it, and /titles where the list is asked for.
    else if (section === 'guides' && guidesSub) {
      const ex = (window.MCU_EXPLAINERS || []).find(x => x.id === guidesSub);
      title = ex ? hand(ex.id, ex.title[lang === 'pt-BR' ? 'pt-BR' : 'en']) : guidesSub === 'collections' ? hand('collections', tr('guide.collections')) : guidesSub === 'explainers' ? hand('explainers', tr('guide.explainers')) : hand('guides', tr('page.guidesName'));
    } else if (section === 'guides') title = hand('guides', tr('page.guidesName'));
    else if (indexShown) title = hand(indexShown, tr('page.' + indexShown + 'Name'));
    document.title = title || tr('page.homeTitle');
  }, [urlTitle, urlChar, urlOutside && urlOutside.kind + ':' + urlOutside.id, guide, lang, section, indexShown, guidesSub]);
  // Back and Forward restore the title and the character, never the filters:
  // closing the phone filter sheet is itself a step back in history, and
  // restoring filters there would undo the choices just made in it. A step
  // the phone sheets take on their own (a sheet closing itself) restores
  // nothing at all — pinning a character from the details closes the sheet,
  // and treating that step as Back unpinned the character just pinned. Either
  // way the address is then re-synced from the state it describes.
  useEffect(() => {
    const onPop = (e) => {
      addressFrozenRef.current = false;
      setIndexAtLoad(null);
      const own = window.MCU_isOwnSheetPop && window.MCU_isOwnSheetPop();
      // Back to home's own history step (Forward onto it resets again), and
      // Back from it, which also restores the search, filters and sort.
      if (!own && e && e.state && e.state.mcuHome) { homeLatest.current.goHome({ fromHistory: true }); return; }
      if (!own) homeLatest.current.leaveHome();
      if (!own) urlLatest.current.applyURLSubject(readURLState());
      setTimeout(() => writeURLState(urlLatest.current.urlParams()), 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const stepCurrent = stepId || drawerId;
  // A guide's arrows step through its stops and then, for an event guide, the
  // title it leads to, so nobody misses it at the end of the list. The count
  // shown stays the number of stops.
  const guideTarget = guide && guide.target && !guideStepTitles.some(t => t.id === guide.target)
    ? window.TITLES.find(t => t.id === guide.target) || null : null;
  const stepList = guide ? (guideTarget ? guideStepTitles.concat(guideTarget) : guideStepTitles) : pinnedTitles;
  const stepStops = guide ? guideStepTitles.length : stepList.length;
  const stepIndex = stepCurrent ? stepList.findIndex(t => t.id === stepCurrent) : -1;
  const stepTo = (id, { details = true, camera = true } = {}) => {
    setStepId(id);
    // Desktop opens each title's details; on phones the sheet would cover the
    // view, so the step only moves to the title (tap it to open). `details`
    // off moves the camera alone (Seen in a guide's dock or bar).
    const trailShown = !!explore && explore.kind === 'trail' && highlightedChar === explore.char;
    if (!isTouch && details && !trailShown) {
      if (highlightedChar && detailBack.length && id !== drawerId) hoppingRef.current = true;
      quietDrawerSwap();
      setDrawerId(id);
    }
    // camera off: the caller frames it (a pin or a guide flying in, flyIn).
    if (spatialShown && !camera) {
      if (selectedIdRef.current) { selectionReturnRef.current = null; setSelectedId(null); }
    } else if (spatialShown && viewportRef.current) {
      // A selected card's focus ring would fight the glide: let it go without
      // its return trip.
      if (selectedIdRef.current) { selectionReturnRef.current = null; setSelectedId(null); }
      const p = basePositions[id];
      if (!p) return;
      const rect = viewportRef.current.getBoundingClientRect();
      // A camera that was never framed (Spatial just opened) sits at 100%.
      // Steps go no further out than the landing zoom (landScale; phones
      // stepped at 60% until 2026-11-18).
      const floor = highlightedChar && !guide ? pinScale(rect.width, isTouch) : landScale(rect.width, isTouch);
      // Stepping through a character's titles, already at a reading zoom:
      // keep the outlined card in view, moving only as far as needed (above).
      // A guide's steps center their stop, as before.
      if (!guide && cameraFramedRef.current && viewRef.current.scale >= floor - 0.01) {
        followPendingRef.current = id;
        return;
      }
      const scale = cameraFramedRef.current ? Math.max(viewRef.current.scale, floor) : floor;
      cameraFramedRef.current = true;
      const drawerSpace = isTouch ? 0 : drawerW();
      // Phones: center in the room above whatever is docked at the bottom
      // (a guide's card, the pinned character's pill), as the landing frame
      // does, so a step never parks the card behind it (Andre, 2026-11-16).
      // Desktop, Story order: centered above the time bar.
      const tb = !isTouch && viewportRef.current.querySelector('.time-bar');
      const bottom = isTouch ? dockTop(viewportRef.current, rect) : tb ? tb.getBoundingClientRect().top - rect.top : rect.height;
      glideTo({
        x: clampToRow((rect.width - drawerSpace) / 2 - (p.x + CARD_W / 2) * scale, scale, rect.width - drawerSpace, isTouch ? 16 : null),
        y: bottom / 2 - (p.y + CARD_H / 2) * scale,
        scale,
      });
    } else {
      requestAnimationFrame(() => {
        const row = document.querySelector(`[data-row-id="${id}"]`);
        if (!row) return;
        window.MCU_followRowFocus(row);
        window.MCU_scrollInArea(row, 'nearest', !stepReducedMotion());
      });
    }
  };
  const stepBy = (dir) => {
    const n = stepList.length;
    if (!n) return;
    const i = stepIndex < 0 ? (dir > 0 ? 0 : n - 1) : (stepIndex + dir + n) % n;
    stepTo(stepList[i].id);
  };
  useEffect(() => {
    const id = pendingStepRef.current;
    if (!id) return;
    // A pin made from the address lands in the same pass as other changes to
    // the titles: wait for the render that holds the character's own.
    if (!highlightedChar || !pinnedTitles.length) return;
    pendingStepRef.current = null;
    // In Spatial a pin flies in over the character's row to the title it was
    // pinned from, or their first (flyIn); desktop opens that title's details,
    // unless the pin opened the Character panel (Character lens, 2026-12-07):
    // then the step only moves the stepper and the panel stays.
    if (id !== '*' && pinnedTitles.some(t => t.id === id)) {
      const details = isTouch || !drawerSubject || drawerSubject.kind !== 'char';
      if (!spatialShown) { stepTo(id, { details }); return; }
      stepTo(id, { camera: false, details });
      flyIn({ drawer: !isTouch });
    } else if (spatialShown) flyIn();
  }, [pinnedTitles]);
  // The desktop List with a title's details open and no character or guide:
  // the arrows step through the titles in the order the List shows them (its
  // sort, collection tab, filters and search), wrapping at the ends, and the
  // position is announced.
  const [listAnnounce, setListAnnounce] = useState('');
  const listStepOn = !isTouch && desktopView === 'list' && !highlightedChar && !guide && !!drawerId;
  const listStep = (dir) => {
    const n = visible.length;
    if (!n) return;
    const i = visible.findIndex(t => t.id === drawerId);
    const j = i < 0 ? (dir > 0 ? 0 : n - 1) : (i + dir + n) % n;
    const t = visible[j];
    quietDrawerSwap();
    setDrawerId(t.id);
    setListAnnounce(tr('list.stepPos', { title: I18N.titleName(t), n: j + 1, total: n }));
    requestAnimationFrame(() => {
      const row = document.querySelector(`.dl-row[data-row-id="${t.id}"]`);
      if (!row) return;
      window.MCU_followRowFocus(row);
      row.scrollIntoView({ block: 'nearest', behavior: stepReducedMotion() ? 'auto' : 'smooth' });
    });
  };
  // Left/right arrows step too, unless typing or inside a menu.
  const stepRef = useRef(null);
  stepRef.current = (highlightedChar || guide) ? stepBy : listStepOn ? listStep : null;
  useEffect(() => {
    const onKey = (e) => {
      if (!stepRef.current || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.metaKey || e.ctrlKey) return;
      const el = e.target;
      // A checkbox has no use for the arrows, so a List row's checkbox steps too.
      if (el instanceof Element && el.closest('input:not([type="checkbox"]), textarea, select, [contenteditable="true"], [role="listbox"], [role="group"]')) return;
      e.preventDefault();
      keepFocusOnStep();
      stepRef.current(e.key === 'ArrowRight' ? 1 : -1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // The Multiverse on the keyboard (Realities Round 7, R7-K1, approved with
  // Round 8, 2026-11-30): ←/→ move one title through time, ↑/↓ go to the
  // lane above or below. A pinned character or an open guide keeps ←/→ for
  // its steps (above); typing, menus and dialogs keep their own arrows.
  const laneKeysRef = useRef(null);
  laneKeysRef.current = lanesShown && !highlightedChar && !guide ? { bands: layout.bands } : null;
  useEffect(() => {
    const onKey = (e) => {
      const K = laneKeysRef.current;
      if (!K || stepRef.current || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.defaultPrevented) return;
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      const el = e.target;
      if (el instanceof Element && el.closest('input, textarea, select, [contenteditable="true"], [role="listbox"], [role="menu"], [role="dialog"], [data-popup-open], .drawer')) return;
      if (document.querySelector('[role="dialog"][data-open], [data-slot="popover-content"][data-open]')) return;
      const vp = viewportRef.current; if (!vp) return;
      const v = viewRef.current, vw = vp.clientWidth, vh = vp.clientHeight;
      e.preventDefault();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const dx = CARD_W * 1.15 * v.scale * (e.key === 'ArrowRight' ? -1 : 1);
        glideTo({ ...v, x: v.x + dx });
        return;
      }
      if (!K.bands.length) return;
      const cy = (vh / 2 - v.y) / v.scale;
      let i = 0, best = Infinity;
      K.bands.forEach((b, j) => { const d = Math.abs(b.y + CARD_H / 2 - cy); if (d < best) { best = d; i = j; } });
      const j = Math.max(0, Math.min(K.bands.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)));
      if (j === i && best < 4) return;
      glideTo({ ...v, y: vh / 2 - (K.bands[j].y + CARD_H / 2) * v.scale });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // D and L switch to the dark and light themes (Notion V4 Tasks, "Desktop
  // keyboard shortcut: D for dark mode, L for light mode"): the same choice as
  // Settings → Theme, so Auto stays one tap away there. The phone layout has
  // them too ("D / L theme shortcut on the phone layout too"): they only fire
  // from a real keyboard (Chrome's device preview, a tablet or phone with one),
  // since the on-screen keyboard only opens in a field. Never while typing, in
  // a menu or dialog, or with a modifier held (browser shortcuts keep
  // working). Screen readers hear the new theme.
  const [themeAnnounce, setThemeAnnounce] = useState('');
  // The rest of the single keys (Notion "Keyboard shortcuts", 2026-11-18):
  // 1 2 3 the sections; R C P A I T the sorts (again flips the order); U S W 0
  // what's shown; F Filters; ? the list of keys. All off with Settings →
  // Keyboard shortcuts (WCAG 2.1.4). Each is announced, as D and L are.
  const keysRef = useRef(null);
  // Sort is dimmed while a guide is open where the header dims it (GuideOff),
  // and its keys are too: they say why instead of changing the kept order.
  const sortOff = isTouch ? !!guide && section === 'explore' : !!guideId && section !== 'guides';
  keysRef.current = { goSection: (v) => goSection(v), sort, sortDir, sortOff, changeSort, setSortDir, collectionFilter, pickCollection: (v) => pickCollection(v) };
  useEffect(() => {
    let timer = null;
    const say = (text) => { setThemeAnnounce(''); clearTimeout(timer); timer = setTimeout(() => setThemeAnnounce(text), 50); };
    const onKey = (e) => {
      if (keyIsTaken(e) || !MCU_KEYS.enabled()) return;
      const k = (e.key || '').toLowerCase();
      const K = keysRef.current;
      if (k === 'd' || k === 'l') {
        const next = k === 'd' ? 'dark' : 'light';
        window.MCU_THEME.setChoice(next);
        say(tr(next === 'dark' ? 'theme.darkOn' : 'theme.lightOn'));
        return;
      }
      // The Theme lab (dev only) takes Shift+T; T alone is Rotten Tomatoes.
      if (e.shiftKey && k !== '?') return;
      if (k === '?') { e.preventDefault(); setKeysOpen(true); return; }
      if (SECTION_BY_KEY[k]) { e.preventDefault(); K.goSection(SECTION_BY_KEY[k]); say(tr(SECTION_BY_KEY[k] === 'explore' ? 'nav.explore' : SECTION_BY_KEY[k] === 'mylist' ? 'nav.mylist' : 'nav.guides')); return; }
      if (SORT_BY_KEY[k] || SORT_KEY_ALIASES[k]) {
        e.preventDefault();
        if (K.sortOff) { say(tr('guide.offHint')); return; }
        const v = SORT_BY_KEY[k] || SORT_KEY_ALIASES[k];
        let dir = K.sortDir;
        if (v === K.sort) { dir = K.sortDir === 'asc' ? 'desc' : 'asc'; K.setSortDir(dir); }
        else { K.changeSort(v); dir = DEFAULT_SORT_DIR[v] || 'asc'; }
        say(window.sortPhrase ? window.sortPhrase(v, dir) : tr('sortmenu.name.' + v));
        return;
      }
      if (STATUS_BY_KEY[k]) {
        e.preventDefault();
        const v = STATUS_BY_KEY[k];
        const next = v !== 'all' && K.collectionFilter === v ? 'all' : v;
        K.pickCollection(next);
        say(tr(next === 'all' ? 'keys.all' : 'collection.' + next));
        return;
      }
      if (k === 'f') {
        const pill = [...document.querySelectorAll('.filters-pill')].find(el => el.getClientRects().length);
        if (pill) { e.preventDefault(); pill.click(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); clearTimeout(timer); };
  }, []);
  const themeAnnouncer = <div className="story-sr theme-announce" aria-live="polite">{themeAnnounce}</div>;

  // ⌘Z / Ctrl+Z on Connections takes the last drag back, and the card glides
  // to where it was (its transform transition); ⇧⌘Z, Ctrl+Shift+Z and Ctrl+Y
  // put it again. A text field keeps its own undo, a modal dialog its keys,
  // and nothing happens while a card is held or the canvas isn't shown.
  // Not a single-character shortcut, so it stays on when Settings turns those
  // off (WCAG 2.1.4), as Escape and the arrows do. Screen readers hear which
  // title moved; there is no toast (proposed separately, it needs Figma).
  const canvasStepRef = useRef(null);
  canvasStepRef.current = spatialShown && !isTouch ? (redo) => {
    const H = canvasUndoRef.current;
    const step = redo ? H.future.pop() : H.past.pop();
    if (!step) return null;
    (redo ? H.past : H.future).push(step);
    const place = redo ? step.to : step.from;
    setOverrides(prev => { const next = { ...prev }; if (place) next[step.id] = place; else delete next[step.id]; return next; });
    followPendingRef.current = step.id;
    return step;
  } : null;
  useEffect(() => {
    let timer = null;
    const onKey = (e) => {
      if (!(e.metaKey || e.ctrlKey) || (e.metaKey && e.ctrlKey) || e.altKey || e.defaultPrevented) return;
      const k = (e.key || '').toLowerCase();
      const redo = (k === 'z' && e.shiftKey) || (k === 'y' && e.ctrlKey && !e.shiftKey);
      if (k !== 'z' && !redo) return;
      const apply = canvasStepRef.current;
      if (!apply || dragRef.current) return;
      const el = e.target;
      if (el instanceof Element && el.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
      if (document.querySelector('[aria-modal="true"]')) return;
      const step = apply(redo);
      if (!step) return;
      e.preventDefault();
      const t = window.TITLES.find(x => x.id === step.id);
      setThemeAnnounce(''); clearTimeout(timer);
      if (t) timer = setTimeout(() => setThemeAnnounce(tr(redo ? 'keys.redone' : 'keys.undone', { title: I18N.titleName(t) })), 50);
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); clearTimeout(timer); };
  }, []);

  // Clicking a connection line opens the pair view and glides to it.
  const pickConnection = (c) => {
    if (selectedIdRef.current) { selectionReturnRef.current = null; setSelectedId(null); }
    setHoveredConnection(null);
    setPair(c);
  };
  // Phones: closing the pair view takes the camera back to where it was when
  // the pair opened (Andre, 2026-12-14: "The cards are still showing the
  // enlarged fonts once you exit the paired view"; the pair's zoom sits just
  // under the overview's, PHONE_OVERVIEW_BELOW). Not after a new layout (a
  // new order or filter closed it) or when a title is now selected.
  // While that glide runs the cards keep the pair's text and take the
  // overview's when it lands (pairBack), or its larger title shows on cards
  // still pair-sized (Andre, 2026-12-14: "the large font still flashes for a
  // second when transitioning from paired view back into the Multiverse").
  const pairFromRef = useRef(null);
  const [pairBack, setPairBack] = useState(false);
  const pairBackTimer = useRef(null);
  // Before paint, so no frame shows the cards at the pair's zoom with no pair.
  useLayoutEffect(() => {
    if (pair) { clearTimeout(pairBackTimer.current); setPairBack(false); if (!pairFromRef.current) pairFromRef.current = { view: { ...viewRef.current }, base: basePositions }; return; }
    const from = pairFromRef.current;
    pairFromRef.current = null;
    if (!from || !isTouch || from.base !== basePositions || selectedIdRef.current) return;
    if (window.MCU_MOTION.reduced()) { setView(from.view); return; }
    glideTo(from.view);
    setPairBack(true);
    clearTimeout(pairBackTimer.current);
    pairBackTimer.current = setTimeout(() => setPairBack(false), ZOOM_GLIDE_MS + 60);
  }, [pair]);
  useEffect(() => () => clearTimeout(pairBackTimer.current), []);
  useEffect(() => {
    if (!pair || !viewportRef.current) return;
    const pa = basePositions[pair.a], pb = basePositions[pair.b];
    if (!pa || !pb) { setPair(null); return; }
    const rect = viewportRef.current.getBoundingClientRect();
    const side = !isTouch && drawerId ? drawerW() : 0;
    const span = PAIR_GAP + CARD_W * 2 + 80;
    const scale = isTouch ? phonePair(rect.width).scale : Math.min(1, Math.max(viewRef.current.scale, 0.6), (rect.width - side) / span);
    const mx = (pa.x + pb.x) / 2 + CARD_W / 2, my = (pa.y + pb.y) / 2 + CARD_H / 2;
    cameraFramedRef.current = true;
    glideTo({ x: (rect.width - side) / 2 - mx * scale, y: rect.height / 2 - my * scale, scale });
  }, [pair]);
  // Row labels come back when a selection closes, while the cards glide home:
  // they wait for the glide, as they do after a new layout.
  const [bandsReturning, setBandsReturning] = useState(false);
  const hadSelectionRef = useRef(false);
  useLayoutEffect(() => {
    const had = hadSelectionRef.current;
    hadSelectionRef.current = !!selectedId;
    if (!had || selectedId) return undefined;
    setBandsReturning(true);
    const id = setTimeout(() => setBandsReturning(false), 520);
    return () => clearTimeout(id);
  }, [selectedId]);
  // Escape, or a new layout, leaves the pair view.
  useEffect(() => {
    if (!pair) return;
    const onKey = (e) => { if (e.key === 'Escape') setPair(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pair]);
  // Escape unwinds one layer per press: the open details and its selection
  // first (desktop), then the pinned character or performer. The pair view, the
  // search box and any open menu, popover, dialog or sheet handle Escape
  // themselves, so this stands back for them and checks the page first.
  //
  // Both rungs share one listener deliberately. Two listeners would each see
  // the same press, and React re-renders between them: the second would read
  // state the first had just cleared, decide nothing was in its way, and close
  // two layers at once.
  const detailsOpen = !isTouch && !!(drawerId || selectedId);
  // A work, person or studio line outside the MCU has the same drawer, but no
  // title of its own to select, so it's asked for by name.
  const outsideOpen = !isTouch && !drawerId && !settingsOpen && !!outsideNow;
  useEffect(() => {
    if (!detailsOpen && !outsideOpen && !highlightedChar && !guide) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented || pair) return;
      const t = e.target instanceof Element ? e.target : null;
      // Text fields keep Escape for themselves; a List checkbox has no use for it.
      if (t && t.closest('input:not([type="checkbox"]), textarea, select, [contenteditable="true"]')) return;
      if (document.querySelector('.sort-order-pop, .acct-pop, .filters-pop, .ss-pop, .bulk-more-pop, .g-pop, .m-sheet, [role="dialog"], [aria-modal="true"]')) return;
      // The thread or trail first: back to the details they replaced.
      if (detailsOpen && explore) { exploreLeave(); return; }
      if (outsideOpen) {
        // A studio line's thread steps back to the work it was opened from.
        const back = outsideNow.kind === 'line' && outsideNav(outsideNow).back;
        if (back) back.onBack(); else { setSelectedId(null); showOutside(null); }
        return;
      }
      if (detailsOpen) { setSelectedId(null); setDrawerId(null); return; }
      if (guide) { closeGuide(); return; }
      unpinCharacter();
    };
    // Capture phase: runs before the menus' own handlers close them (React
    // re-renders between listeners), so an open menu is still visible here.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [detailsOpen, outsideOpen, outsideNow, highlightedChar, pair, guide, explore]);
  useEffect(() => { setPair(null); }, [basePositions]);
  // Labels steer clear of the cards that are lit; dimmed ones may sit under them.
  const labelAvoidIds = useMemo(() => {
    if (pair) return new Set([pair.a, pair.b]);
    if (activeChar && highlightedIds) return highlightedIds;
    return hoverRelatedIds;
  }, [pair, activeChar, highlightedIds, hoverRelatedIds]);

  // Share a character's timeline: the link pins it, and the message counts the
  // titles its identity lights (the same set the banner counts).
  const charSharePayload = (ch) => ({
    params: { char: ch },
    text: tr('share.charText', { name: I18N.charName(ch), n: (charTitleIds(ch) || new Set()).size }),
  });
  // The pinned character's card (char-card.tsx; Notion "Connections with a
  // character pinned"): top right on desktop, on Connections and in Titles,
  // where it takes the All titles card's place; docked above the bottom bar
  // on phones. Hovering a character in a cast only lights their thread: the
  // card comes with the pin.
  // Short phones (under 740 tall) with the time bar on Connections: the
  // pinned character's card folds to one row and the bar drops its eras, so
  // the canvas keeps about half the screen (Andre, 2026-12-07, on 375 × 667:
  // "a combination of a smaller character stepper on that view, and a
  // shorter time bar"; to try in code before the DS and App Screens).
  const shortPhone = isTouch && window.innerHeight < 740;
  const barShort = shortPhone && phoneBarOn && viewMode === 'spatial';
  // The bar's height at rest, in pt: 96, or on short phones its lanes and the
  // window's year with no eras row (60 for three lanes).
  const barRestPt = barShort ? Math.max(56, 30 + 7 * (layout.bands.length - 1) + 16) : 96;
  const charCard = highlightedChar ? (inList) => {
    const ch = highlightedChar;
    const c = window.CHARACTERS[ch];
    // The performer follows the title the stepper is on, because the credit
    // belongs to the title: stepping onto The Incredible Hulk reads Edward
    // Norton. With no single title in view the roster speaks for the run.
    const inView = !pinnedActor && stepCurrent && window.TITLES.find(t => t.id === stepCurrent);
    const creditedHere = inView && inView.cast.indexOf(ch) !== -1 ? window.MCU_credit(inView, ch) : null;
    const roster = creditsByChar[ch] || [];
    const named = pinnedActor || creditedHere || (roster[0] && roster[0].name) || c.actor;
    const photo = window.performerPortrait(named, ch);
    const who = pinnedActor || I18N.charName(ch);
    // When the line names one performer of a part several people played, the
    // count beside it is that performer's share (the number their search
    // suggestion shows); otherwise it is the titles lit.
    const namedRow = creditedHere && roster.length > 1 ? roster.find(r => r.name === creditedHere) : null;
    const count = namedRow ? namedRow.n : (pinnedVisibleIds || new Set()).size;
    const performer = (pinnedActor ? tr('suggest.as', { names: pinnedChars.map(id => I18N.charName(id)).join(', ') })
      : (creditedHere || roster.length < 2) ? named
      : tr('credit.more', { name: named, n: roster.length - 1 })) + ' · ' + tr('header.count', { n: count });
    // A title from the card opens its details (the sheet on phones) and
    // becomes the current one.
    const openTitle = (id) => { stepTo(id, { details: false }); setExplore(null); setDrawerId(id); };
    // The photo (and on desktop the name): on desktop their Character panel
    // in the drawer, again after its × closed it (Notion "Character lens on
    // desktop", approved 2026-12-07); on phones their trail on the current
    // title (the first, before a step), and again, it closes.
    const openTrail = () => {
      if (!isTouch) { setExplore(null); setDrawerId(null); setDrawerSubject({ kind: 'char', id: ch }); return; }
      if (charView) { setExplore(null); return; }
      const from = stepIndex >= 0 ? stepList[stepIndex].id : pinnedTitles[0] && pinnedTitles[0].id;
      if (!from) return;
      const trail = { kind: 'trail', char: ch, from };
      if (stepIndex < 0) setStepId(from);
      if (drawerId === from) setExplore(trail);
      else { exploreRestoreRef.current = trail; setDrawerId(from); }
    };
    return (
      <CharCard touch={isTouch} inList={inList} color={c.color} photo={photo} initials={c.initials}
        name={who} performer={performer} titles={pinnedTitles} stepIndex={stepIndex}
        onPrev={() => stepBy(-1)} onNext={() => stepBy(1)} onJump={(id) => stepTo(id)} onOpen={openTitle} onTrail={openTrail}
        compact={isTouch && !inList && barShort}
        grabber={isTouch && !inList ? <Grabber label={tr('charcard.sheetOpen', { name: who })} onOpen={() => setPhoneFold('char')}/> : null}
        onClose={() => { setExplore(null); unpinCharacter(); }}/>
    );
  } : null;
  // Phones dock the card where the All titles card sits.
  const charPill = isTouch && charCard ? charCard(false) : null;

  // No pop card for the selected title anywhere (Andre, 2026-11-27: "Never,
  // one card"). Phones lost it in Explore E 5/5; on desktop its leftover
  // guard read the phone's view (viewMode), so it showed whenever that was
  // Connections, and past 188px of zoom the canvas card showed behind it too.
  // The selected card is the canvas card itself, outlined, at its own size.

  // Seen on the next stop in a guide's dock or bar while the camera is on
  // another stop: the camera glides back to it, so the mark is seen landing
  // (Andre, 2026-11-16). Its details stay closed.
  const seenNextStop = (id) => {
    const on = stepIndex >= 0 && stepList[stepIndex] ? stepList[stepIndex].id : null;
    if (on !== id) stepTo(id, { details: false });
  };
  // Seen on an open guide's stop, from its details, with the canvas showing:
  // once the mark has landed, the guide moves on to its next unseen stop, as ›
  // does (desktop opens its details; phones move the camera). Only a change
  // made here counts: the same title, unseen a moment ago (Andre, 2026-11-17).
  const guideSeenRef = useRef(null);
  // The last move Mark seen made ({ from, to }), so the toast's Undo can take
  // it back as well: undoing the mark while still on the stop it moved to
  // steps back to the title (Andre, 2026-11-17). Going anywhere else first
  // forgets it.
  const guideAdvanceRef = useRef(null);
  useEffect(() => {
    const prev = guideSeenRef.current;
    const now = drawerId ? collectionStates[drawerId] || null : null;
    guideSeenRef.current = { id: drawerId, status: now };
    if (!guide || !spatialShown || !drawerId || !prev || prev.id !== drawerId) return undefined;
    if (prev.status === 'seen' || now !== 'seen') return undefined;
    if (!guideStepTitles.some(t => t.id === drawerId)) return undefined;
    const next = window.MCU_GUIDE.next(guide, guideOptional, statusOf);
    if (!next || next.id === drawerId) return undefined;
    const from = drawerId;
    const timer = setTimeout(() => { guideAdvanceRef.current = { from, to: next.id }; stepTo(next.id); }, 700);
    return () => clearTimeout(timer);
  }, [drawerId, collectionStates]);
  useEffect(() => {
    const a = guideAdvanceRef.current;
    if (!a) return;
    const at = stepId || drawerId;
    if (!guide || !spatialShown || (at && at !== a.to && at !== a.from)) { guideAdvanceRef.current = null; return; }
    if (collectionStates[a.from] === 'seen') return;
    guideAdvanceRef.current = null;
    if (at === a.to) stepTo(a.from);
  }, [collectionStates, stepId, drawerId, guide, spatialShown]);
  // The drawer's guide or character (Findability 18), desktop only, while no
  // title holds it. A stop or a title opens in the drawer, with the stepper
  // on it; a person in "Shares the most titles with" is pinned in turn.
  const subjectShown = !isTouch && !drawerTitle && !settingsOpen && !settingsShown && drawerSubject
    && (drawerSubject.kind === 'guide' ? !!guide && guide.id === drawerSubject.id
      : drawerSubject.kind === 'outside' ? true : !!window.CHARACTERS[drawerSubject.id])
    ? drawerSubject : null;
  const renderDrawerSubject = (d, headingRef) => {
    if (d.kind === 'outside') {
      return <OutsideBody key={d.id} subject={d.subject} surface="drawer" headingRef={headingRef} headingId="drawer-title" nav={outsideNav(d.subject)}/>;
    }
    if (d.kind === 'guide') {
      return guide ? <window.GuidePanel guide={guide} includeOptional={guideOptional} headingRef={headingRef} onOpen={(id) => stepTo(id)}/> : null;
    }
    const c = window.CHARACTERS[d.id];
    return (
      <CharPanel id={d.id} actor={c.actor} photo={window.performerPortrait(c.actor, d.id)} headingRef={headingRef}
        onOpenTitle={(id) => stepTo(id)}
        onPin={(id) => { pinCharacter(id); setDrawerSubject({ kind: 'char', id }); }}
        onOpenGuide={(id) => openGuide(id)}
        sharePayload={() => charSharePayload(d.id)} shareLabel={tr('share.charLabel', { name: I18N.charName(d.id) })}/>
    );
  };
  // The desktop guide's module, in the List or over the canvas.
  const guideModule = (layout) => guide && (
    <window.GuideModule guide={guide} layout={layout} includeOptional={guideOptional} setIncludeOptional={setGuideOptional}
      stepIndex={stepIndex} stepCount={stepStops} currentId={stepIndex >= 0 && stepList[stepIndex] ? stepList[stepIndex].id : null}
      onOpenNext={(id) => { if (layout === 'list' || !upNext) { setStepId(id); setDrawerId(id); } else { setStepId(id); upNext.onOpen(id); } }}
      onSeenNext={layout === 'spatial' ? seenNextStop : undefined}
      onOpenPage={() => changeDesktopView('list')}
      onPrev={() => stepBy(-1)} onNext={() => stepBy(1)} onJump={(id) => stepTo(id)} onClose={closeGuide}/>
  );

  // Story eras on the desktop Multiverse (EraLayer): spans and lines under
  // the canvas, names and turning points over it. Not over a selection,
  // whose rings move the cards.
  const eraRunsNow = !isTouch && !selectedId && layout.bands.length > 0 && layout.bands[0].lane
    ? eraRunsFor(sortTitles(canvasTitles, sort, sortDir), basePositions) : null;
  const vpNow = viewportRef.current;
  const eraVw = vpNow ? vpNow.clientWidth : 1440, eraVh = vpNow ? vpNow.clientHeight : 800;
  const canvasEl = (
    <div
      className={S.VIEWPORT}
      ref={viewportRef}
      /* Focusing a card would let the browser scroll this clipped box; the
         camera does the moving instead (revealCard), so keep it at 0,0. */
      onScroll={(e) => { e.currentTarget.scrollLeft = 0; e.currentTarget.scrollTop = 0; }}
      role={isTouch ? undefined : 'main'}
      aria-label={isTouch ? undefined : tr('view.spatial')}
      onPointerDownCapture={stopCamera}
      onWheelCapture={stopCamera}
      onMouseDown={isTouch ? undefined : onMouseDown}
      onWheel={isTouch ? undefined : onWheel}
      onTouchStart={touchPan ? onTouchStart : undefined}
      onTouchMove={touchPan ? onTouchMove : undefined}
      onTouchEnd={touchPan ? onTouchEnd : undefined}
      onClick={(e) => {
        // A click on the empty background (not a drag) steps back one level:
        // out of the pair view, or else closes the selected title and its
        // details, as a background tap does on phones. Cards, connection
        // lines and the on-canvas controls keep their own clicks.
        if (afterTouch() || isTouch || (!pair && !selectedId && !drawerId)) return;
        const s = panRef.current;
        if (e.target.closest('.card, path, button, input, a, .zoom-ctl, .ctx, .drawer, .toolbar, .spatial-empty')) return;
        if (s && Math.hypot(e.clientX - s.sx, e.clientY - s.sy) > 4) return;
        if (pair) { setPair(null); return; }
        setSelectedId(null);
        setDrawerId(null);
      }}
    >
      <div className={S.CANVAS_BG}/>
      {eraRunsNow && <window.EraLayer part="back" runs={eraRunsNow} view={view} vw={eraVw} vh={eraVh}/>}
      <div
        ref={canvasElRef}
        className={`${S.CANVAS}${linesSettling ? ' lines-settling' : ''}${cameraGlide && (glideZoom === 2 || (isTouch && glideZoom)) ? ' camera-zooming' : ''}${bandsReturning ? ' bands-settling' : ''}${clustered ? ' ' + S.CLUSTERED : scrubbing ? ' zl-scrub' : ''}${camFar ? ' cam-far' : ''} ${window.CAM_FAR}`}
        style={{
          width: canvasW + 'px',
          height: canvasH + 'px',
          transform: camCss(view),
          transformOrigin: '0 0',
          transition: cameraGlide && !cameraFar ? `transform ${cameraGlide}ms ${cameraEase}` : undefined,
        }}
      >
        {/* Row labels for the Release (phase) and Chrono (era) timelines. Hidden
            while a title is selected: its connection rings move the cards. */}
        {/* Story order's lanes (Realities, Round 6): tracks, names, bridges. */}
        {!selectedId && layout.bands.length > 0 && layout.bands[0].lane && (
          <window.LaneLayer bands={layout.bands} positions={positions} card={{ w: CARD_W, h: CARD_H }} phone={isTouch} eras={eraRunsNow}
            view={view} width={canvasW} height={canvasH} hot={hotLane} gaps={layout.gaps || []} onLaneName={isTouch ? null : setNameLane}
            onLaneGo={isTouch ? null : (k) => {
              // A lane's start on the Sacred Timeline ("Earth-828 begins")
              // goes to that lane, as its edge cue does.
              const vp = viewportRef.current, b = layout.bands.find(x => x.lane === k); if (!vp || !b) return;
              const v = viewRef.current;
              glideTo({ ...v, y: laneLandY(b, v.scale, vp.clientHeight) });
            }}
            onBridgeGo={isTouch ? (ends) => {
              // Phones (a Nexus event's card, "Tap to follow"): to where the
              // branch leads, at the scale the canvas is at.
              const vp = viewportRef.current, p = basePositions[ends[1]]; if (!vp || !p) return;
              const v = viewRef.current;
              glideTo({ x: vp.clientWidth / 2 - (p.x + CARD_W / 2) * v.scale, y: vp.clientHeight / 2 - (p.y + CARD_H / 2) * v.scale, scale: v.scale });
            } : (ends) => {
              // A bridge leads to whichever end is off screen (its far end), or
              // to where it goes when both are.
              const vp = viewportRef.current; if (!vp) return;
              const vw = vp.clientWidth, vh = vp.clientHeight, v = viewRef.current;
              const onScreen = (id) => { const p = basePositions[id]; if (!p) return false; const cx = v.x + (p.x + CARD_W / 2) * v.scale, cy = v.y + (p.y + CARD_H / 2) * v.scale; return cx > 0 && cx < vw && cy > 52 && cy < vh - 150; };
              const id = onScreen(ends[1]) && !onScreen(ends[0]) ? ends[0] : ends[1];
              const p = basePositions[id]; if (!p) return;
              const sc = Math.max(v.scale, CARDS_ABOVE);
              glideTo({ x: vw / 2 - (p.x + CARD_W / 2) * sc, y: 52 + (vh - 202) / 2 - (p.y + CARD_H / 2) * sc, scale: sc });
            }}/>
        )}
        {/* Visit marks: under the Multiverse's cards on desktop, and under the
            era rows' cards in Story order on phones (Notion "The Multiverse on
            phones: visit marks and the reality in the count pill", direction A). */}
        {!selectedId && layout.bands.length > 0 && (layout.bands[0].lane || (isTouch && sort === 'chrono')) && filtered.map(t => positions[t.id] && (
          <window.VisitMark key={'vm-' + t.id} title={t} x={positions[t.id].x} y={positions[t.id].y + CARD_H + 12} short={isTouch} maxW={isTouch ? CARD_W : undefined}/>
        ))}
        {!selectedId && layout.bands.filter(b => !b.lane).map(b => {
          // Story eras: a Story order band is its era, "The Blip · 2018–2023";
          // in Release date (only) the first phase of each Saga names the Saga,
          // "The Multiverse Saga · Phase 4" (approved board, 2026-12-12).
          const sagaN = b.phase ? (b.phase <= 3 ? 1 : b.phase <= 6 ? 2 : 3) : 0;
          const sagaFirst = sort === 'release' && !lensLayout && !!b.phase && !layout.bands.some(o => o.phase && o.phase < b.phase && (o.phase <= 3 ? 1 : o.phase <= 6 ? 2 : 3) === sagaN);
          const label = b.phase ? (sagaFirst ? `${tr('saga.' + sagaN)} · ${tr('phase.label', { n: b.phase })}` : tr('phase.label', { n: b.phase }))
            : [eraName(b.era), eraYears(b.era)].filter(Boolean).join(' · ');
          // The lens's phase labels carry no count (Character lens, approved
          // 2026-12-07): the count is the phase's, not the lens's.
          const g = viewProgress && !lensLayout && (b.phase
            ? (viewProgress.byPhase && viewProgress.byPhase[b.phase])
            : (viewProgress.byEra && viewProgress.byEra[b.era]));
          return (
            <window.BandLabel key={b.phase ? 'p' + b.phase : 'e' + b.era} x={b.x} y={b.y - BAND_LABEL_H} phase={b.phase}
              plain touch={isTouch}
              count={g && g.released ? { seen: g.seen, released: g.released } : null}>
              {label}
            </window.BandLabel>
          );
        })}
        <FloatingConnections
          // Clustered, the canvas draws no lines at all.
          // The lanes' bird's-eye draws tracks and bridges only, until a title,
          // a character or a line is in focus (Realities, Round 6).
          // So does a zoomed-out view of the orders without time (Notion
          // "Connections: one line rule for every order": the zoomed-out views
          // draw no lines at rest, and a hovered title still draws its own).
          visibleTitles={(clustered && !hoveredTitle) || ((lanesOn || !timeSort) && view.scale < CARDS_ABOVE && !highlightedChar && !hoveredTitle && !selectedId) ? NO_TITLES : lineTitles}
          positions={overviewLinePos || positions}
          // In the overview the Mini cards are too small to carry names.
          noNames={!!overviewLinePos}
          zoomedOut={overviewLinePos || ((lanesOn || !timeSort) && view.scale < CARDS_ABOVE) ? 1 / view.scale : null}
          screenW={isTouch && lanesOn ? 1.25 / view.scale : null}
          pairNames={isTouch && pair && viewportRef.current ? phonePair(viewportRef.current.clientWidth).names : 1}
          glide={!linesSettling && !overviewLinePos && !camFar}
          hoveredTitle={hoveredTitle}
          activeChar={activeChar}
          activeChars={activeChars}
          drawChar={linesSettling ? null : highlightedChar}
          litIds={activeChar ? highlightedIds : null}
          // Phones have no hover: a tap on a line opens the pair view, and the
          // mouse events it emulates would leave the line "hovered" (every card
          // dimmed but its two) after the pair view closed, as cards' hovers are
          // ignored on touch too.
          onHoverConnection={isTouch ? NO_HOVER : hoverLine}
          dragId={dragLabelId}
          hoveredConnection={hoveredConnection}
          selectedId={selectedId}
          // In a guide, the current stop is the lines' focus, as a selected
          // title is: its lines are lit and named. Opening a guide clears the
          // selection, so a guide reached by a click named nothing, while the
          // same address loaded fresh did (Andre, 2026-11-28: "why the
          // connections (character labels) are not showing on the guides").
          // The cards' dimming keeps to hoverFocusId, so no stop fades.
          focusId={pair ? null : (hoverFocusId || (guide && !isTouch ? (stepId || drawerId) : null))}
          pair={pair}
          onPickConnection={pickConnection}
          shownIds={shownIds}
          spokes={ringIds && !threadLine && focusId ? { focus: focusId, inner: new Set((ringOrder || []).slice(0, RING_CAPS[0])), all: ringAll } : null}
          onRingAll={setRingAll}
          route={guide ? { ids: guideStepTitles.map(t => t.id), target: guide.target } : null}
          // The part of the canvas on screen, plus a margin of 40px on screen,
          // while a title is only hovered: its lines to cards beyond it stay
          // out (FloatingConnections, "far").
          restBox={!clustered && view.scale > NAMES_ABOVE && viewportRef.current ? (() => {
            const vp = viewportRef.current;
            return { x0: -view.x / view.scale, y0: -view.y / view.scale, x1: (vp.clientWidth - view.x) / view.scale, y1: (vp.clientHeight - view.y) / view.scale };
          })() : null}
          merged={(lanesCanvas || quietLines) && !highlightedChar && !pair && !guide && !ringIds && viewportRef.current ? (() => {
            // The part of the canvas on screen; in the phone's lanes, half a
            // screen more each side, so the lines run on off the edges to the next cards
            // as in the frames (two or three cards fit across).
            const vp = viewportRef.current, m = isTouch && lanesCanvas ? vp.clientWidth / 2 : 0;
            return { x0: (-m - view.x) / view.scale, y0: (-m - view.y) / view.scale, x1: (vp.clientWidth + m - view.x) / view.scale, y1: (vp.clientHeight + m - view.y) / view.scale };
          })() : null}
          // A hovered title draws one line to each connected title whose card's
          // center is on screen (Notion "Connections: one line rule for every
          // order", option A). Selection, Follow the thread, the pair view, a
          // pin and a guide keep their reach.
          hubBox={hoveredTitle && !selectedId && !pair && !guide && !activeChar && !threadLine && !ringIds && viewportRef.current ? (() => {
            const vp = viewportRef.current;
            return { x0: -view.x / view.scale, y0: -view.y / view.scale, x1: (vp.clientWidth - view.x) / view.scale, y1: (vp.clientHeight - view.y) / view.scale };
          })() : null}
          // At rest the timelines (Release, Story, By Phase) cap each pair at
          // LINE_CAP lines plus one gray "+N more" on desktop; the orders
          // without time (Title, IMDb, Rotten Tomatoes), and every order on a
          // phone, draw one gray line between neighboring titles, in their
          // reading order.
          capBundles={timeSort && !lanesCanvas && !isTouch}
          lineOrder={quietLines ? lineOrder : null}
        />
        {filtered.map(t => {
          const charHL = highlightedIds ? highlightedIds.has(t.id) : false;
          const charDim = highlightedIds ? !highlightedIds.has(t.id) : false;
          // A hovered connection line lights up the two titles it joins; the
          // pair view lights its two titles and dims everything else.
          const onLine = hoveredConnection && (hoveredConnection.a === t.id || hoveredConnection.b === t.id);
          const inPair = pair && (pair.a === t.id || pair.b === t.id);
          const hoverDim = hoveredConnection ? !onLine : hoverRelatedIds ? !hoverRelatedIds.has(t.id) : false;
          // A skipped stop dims through its own class, which keeps Unskip legible.
          const skippedHere = guideSkipInfo && guideSkipInfo[t.id] && guideSkipInfo[t.id].state === 'skipped';
          const isDimmed = pair ? !inPair : ((charDim && !skippedHere) || hoverDim);
          const phoneFocus = (phoneFocusId || (isTouch && selectedId)) === t.id;
          const isHighlighted = pair ? !!inPair : (charHL || (hoverFocusId === t.id && !phoneFocus) || !!onLine);
          // Visual only — the card stays in the layout so nothing reflows.
          const isCollDimmed = (collectionFilter !== 'all' && !guide
            && !window.matchesCollection(collectionStates[t.id] || 'none', collectionFilter, t));
          return (
            <Card
              key={t.id}
              facet={cardFacet}
              entering={cardsShownRef.current}
              title={t}
              connections={connCounts[t.id] || 0}
              pos={positions[t.id] || {x:0,y:0}}
              onClick={() => onCardTap(t.id)}
              onHover={isTouch || blend > 0 ? (() => {}) : hoverCard}
              onDragStart={isTouch ? (() => {}) : onCardDragStart}
              focusable={!isTouch}
              onFocusCard={revealCard}
              isSelected={selectedId === t.id || phoneFocus}
              guideBadge={guideBadges ? guideBadges[t.id] : null}
              guide={guide} guideSkip={guideSkipInfo ? guideSkipInfo[t.id] : null} onGuideSkip={onCanvasSkip}
              isHighlighted={isHighlighted}
              isDimmed={isDimmed || (!!outsideRing && !outsideRing.has(t.id))}
              isCollDimmed={isCollDimmed}
              isRingHidden={!!shownIds && !shownIds.has(t.id)}
              isRingFocus={!!ringIds && selectedId === t.id}
              isDragging={draggingId === t.id}
              isCurrent={!!highlightedChar && stepId === t.id}
              lineView={charLine}
              isUpNext={upNextCardId === t.id && !tour} isEcho={lanesShown && barHot === t.id} isPeek={!isTouch && peekId === t.id}
              isGuideAt={(!!guide && (stepId || drawerId) === t.id) || (!!outsideRing && outsideRing.has(t.id))}
              curColor={highlightedChar ? window.CHARACTERS[highlightedChar].color : null}
              // Selected, a title takes its lead's color,
              // as its ring's lines and "Thor · in 10 of these" do (Andre,
              // 2026-11-30); in the lanes the cards keep their reality's.
              selColor={selectedId === t.id && window.CHARACTERS[(LEADS[t.id] || [])[0]] ? window.CHARACTERS[(LEADS[t.id] || [])[0]].color : null}
              mark={(charMarks && charMarks[t.id]) || (ringMarks && ringMarks[t.id]) || (multiverseMarks && view.scale >= CARDS_ABOVE && multiverseMarks[t.id]) || null}
              searchQuery={pageSearch}
              scale={view.scale}
              touch={isTouch}
              // Not in the pair view: it opens near the overview's zoom, and
              // its cards keep their title and year at the canvas size (Andre,
              // 2026-12-14: the overview's larger title read too big there).
              overview={isTouch && !pair && !pairBack && !pairFromRef.current && view.scale < PHONE_OVERVIEW_BELOW}
            />
          );
        })}
      </div>
      {overview && blend > 0 && (
        <div className={S.OVERVIEW}>
          {clusterRows.map((row, i) => overview.lines[i] && (
            <window.PhaseLine key={row.key} x={overview.lines[i].x} y={overview.lines[i].y} size={overview} label={row.label} phase={row.phase}
              titles={row.titles} caption={row.caption} reveal={clustered ? 1 : Math.max(0, (blend - 0.6) / 0.4)} cards={clustered}
              // A Mini card clicked opens its title's ring and details, as a
              // card's click does at the reading zoom (Andre, 2026-12-02: "Yes"
              // to a tap on Captain America going to its ring, not its row);
              // the phase's heading still travels to the row.
              onOpen={(id) => (id ? onCardTap(id) : openCluster(row))}
              onHoverTitle={isTouch ? undefined : hoverCard} lit={clustered && hoveredTitle ? hoverRelatedIds : null}/>
          ))}
        </div>
      )}
      {lanesShown && (() => {
        // The minimap time bar (Realities, Round 6): the window is the part of
        // the story on screen; dragging or clicking it moves the camera.
        const vp = viewportRef.current;
        const vw = vp ? vp.clientWidth : 1440, vh = vp ? vp.clientHeight : 800;
        const order = sortTitles(canvasTitles, sort, sortDir);
        // The bar follows the canvas: each title sits at its own place along
        // the story, the long jumps included (computeLayout's gaps).
        const xs = order.map(t => (basePositions[t.id] ? basePositions[t.id].x + CARD_W / 2 : null));
        const known = xs.filter(x => x !== null);
        const first = known.length ? Math.min(...known) : 80 + CARD_W / 2, span = Math.max(1, (known.length ? Math.max(...known) : first) - first);
        const at = xs.map((x, i) => (x === null ? (order.length > 1 ? i / (order.length - 1) : 0.5) : (x - first) / span));
        const cx0 = -view.x / view.scale, cx1 = (vw - view.x) / view.scale;
        const fa = Math.max(0, Math.min(1, (cx0 - first) / span)), fb = Math.max(0, Math.min(1, (cx1 - first) / span));
        const win = fa <= 0 && fb >= 1 ? null : [fa, Math.max(fa + 0.004, fb)];
        // The window's height: the lanes on screen, in the bar's lane rows
        // (Andre, 2026-11-30: it followed the view across but not down). A
        // lane's row runs from its name to its cards' bottom; between two
        // lanes the row changes halfway across the gap. Null when every lane
        // is on screen (the bar's whole height).
        const ub = layout.bands;
        const rowTop = ub.map(b => b.y - 30), rowBot = ub.map(b => b.y + CARD_H);
        const edge = ub.map((b, j) => (j < ub.length - 1 ? (rowBot[j] + rowTop[j + 1]) / 2 : rowBot[j] + 40));
        const rowOf = (cy) => {
          let lo = rowTop[0] - 40;
          if (cy <= lo) return -0.5;
          for (let j = 0; j < ub.length; j++) {
            if (cy <= edge[j]) return j - 0.5 + (cy - lo) / Math.max(1, edge[j] - lo);
            lo = edge[j];
          }
          return ub.length - 0.5;
        };
        const ra = rowOf((52 - view.y) / view.scale), rb = rowOf((vh - 132 - view.y) / view.scale);
        const rows = ub.length && (ra > -0.5 || rb < ub.length - 0.5) ? [ra, rb] : null;
        // Dragging the window up or down moves the canvas between the lanes:
        // a row's worth of the bar is that row's height on the canvas, and it
        // stops where the first or last lane would land from its edge cue.
        const panRows = (dr) => setView(v => {
          const mid = ((52 + vh - 132) / 2 - v.y) / v.scale;
          const r = rowOf(mid), j = Math.max(0, Math.min(ub.length - 1, Math.round(r)));
          const lo = j === 0 ? rowTop[0] - 40 : edge[j - 1];
          const y = (52 + vh - 132) / 2 - (mid + dr * (edge[j] - lo)) * v.scale;
          const yMax = laneLandY(ub[0], v.scale, vh), yMin = laneLandY(ub[ub.length - 1], v.scale, vh);
          return { ...v, y: Math.max(Math.min(yMin, yMax), Math.min(Math.max(yMin, yMax), y)) };
        });
        const fm = (fa + fb) / 2;
        const mid = order.reduce((best, t, i) => (best === null || Math.abs(at[i] - fm) < Math.abs(at[best] - fm) ? i : best), null) !== null
          ? order[order.reduce((best, t, i) => (best === null || Math.abs(at[i] - fm) < Math.abs(at[best] - fm) ? i : best), null)] : null;
        const year = mid ? (mid.story || '') : '';
        const center = (cx, glide) => { const next = { ...viewRef.current, x: vw / 2 - cx * viewRef.current.scale }; if (glide) glideTo(next); else setView(next); };
        const goLane = (k) => { const b = layout.bands.find(x => x.lane === k); if (!b) return; glideTo({ ...viewRef.current, y: laneLandY(b, viewRef.current.scale, vh) }); };
        // Edge cues (W1): lanes running above or below the screen, where we
        // follow one that is on it. Not over a selection, a pinned person, a
        // guide or the bird's-eye view (every lane is on screen there).
        // The lanes on screen, for the bar to read a little stronger.
        const inView = layout.bands.filter(b => b.lane && view.y + (b.y + CARD_H) * view.scale > 52 && view.y + (b.y - 30) * view.scale < vh - 132).map(b => b.lane);
        const cues = [];
        const cueTop = 0, cueBottom = vh - 132;
        if (!selectedId && !highlightedChar && !guide && view.scale >= CARDS_ABOVE) {
          const sy = (y) => view.y + y * view.scale, sx = (x) => view.x + x * view.scale;
          const lanes = layout.bands.filter(b => b.lane);
          const shown = (b) => sy(b.y + CARD_H) > 52 && sy(b.y - 30) < cueBottom;
          if (lanes.some(shown)) lanes.filter(b => !shown(b)).forEach(b => {
            const side = sy(b.y + CARD_H) <= 52 ? 'above' : 'below';
            const own = canvasTitles.filter(t => (t.reality || '616') === b.lane && basePositions[t.id])
              .map(t => sx(basePositions[t.id].x)).filter(x => x + CARD_W * view.scale > 0 && x < vw);
            if (own.length) { cues.push({ lane: b.lane, side, x0: Math.min(...own), x1: Math.max(...own) + CARD_W * view.scale, n: own.length }); return; }
            // No title here, but its track runs through (the Sacred Timeline
            // everywhere, Earth-828 and Earth-10005 on into Doomsday).
            const doom = basePositions['doomsday'];
            // In End to start Doomsday sits left of the lane, so the run spans both ways.
            const intoDoom = (b.lane === '828' || b.lane === '10005') && doom;
            const end = b.lane === '616' ? Infinity : intoDoom ? Math.max(b.x1, doom.x) + CARD_W : b.x1 + CARD_W;
            const start = b.lane === '616' ? -Infinity : intoDoom ? Math.min(b.x, doom.x) : b.x;
            const a = Math.max(0, sx(start)), z = Math.min(vw, sx(end));
            if (z - a > 40) cues.push({ lane: b.lane, side, x0: a, x1: z, n: 0 });
          });
        }
        return (
          <>
          {eraRunsNow && <window.EraLayer part="front" runs={eraRunsNow} view={view} vw={vw} vh={vh} cards={positions} card={{ w: CARD_W, h: CARD_H }}/>}
          <window.EdgeCues cues={cues} top={cueTop} bottom={cueBottom} width={vw} onGo={goLane}/>
          <window.TimeBar titles={order} places={at} rows={rows} glide={!!cameraGlide} counts={connCounts} canvasHot={hoveredTitle || null} canvasLane={nameLane} inView={inView} onTitleHover={setBarHot} lanes={layout.bands.map(b => b.lane)} window={win} year={year} lit={highlightedChar ? highlightedIds : null} current={stepCurrent || selectedId || null}
            onSeek={(f, grab) => center(first + f * span, !grab)} onPanRows={panRows}
            onGo={(id) => { const p = positions[id]; if (!p) return; const sc = Math.max(viewRef.current.scale, CARDS_ABOVE); glideTo({ x: vw / 2 - (p.x + CARD_W / 2) * sc, y: vh / 2 - (p.y + CARD_H / 2) * sc, scale: sc }); }}
            onLane={goLane}
            onLaneHover={setHotLane}/>
          </>
        );
      })()}
      {/* Plain only beside the time bar: a guide (or anything else that
          replaces the lanes) keeps the boxed zoom at the bottom left, clear of
          the details panel (Andre, 2026-11-29). */}
      <window.ZoomControl plain={lanesShown} scale={view.scale} min={ZOOM_MIN} max={2} touch={isTouch} rest={isTouch && !zoomPeek && zoomEdit == null}
        edit={zoomEdit} onEdit={setZoomEdit} onCommit={commitZoomEdit} onCancel={() => setZoomEdit(null)}
        onStep={(f) => { if (isTouch) peekZoom(); applyScale(s => s * f); }}
        onFit={fitView} fits={fits}/>
      {filtered.length === 0 && (() => {
        // Nothing matches: say so and offer the one action that brings titles
        // back, instead of an empty canvas. Events stop here so the button
        // never starts a pan or a background tap.
        const searching = !!pageSearch.trim() && searchNarrows;
        const filtering = phaseFilter !== 'all' || typeFilter !== 'all' || budgetFilter !== 'all' || releaseFilter !== 'all' || realityFilter !== 'all';
        const label = searching && filtering ? tr('empty.clearBoth') : searching ? tr('search.clear') : tr('filters.clear');
        return <window.SpatialEmpty query={searching ? search.trim() : null} actionLabel={searching || filtering ? label : null} onAction={() => {
          if (searching) setSearch('');
          if (filtering) { setPhaseFilter('all'); setTypeFilter('all'); setBudgetFilter('all'); setReleaseFilter('all'); setRealityFilter('all'); }
        }}/>;
      })()}
      {filtered.length > 0 && !!lensIds && lensIds.size === 0 && (() => {
        // An empty lens: the Watchlist, Seen or Unseen with none of these
        // titles (Watchlist + Phase 1, say). It says so in the status's own
        // words and keeps the status on: the button clears the other
        // filters and the search, or with none on, shows every title (Notion
        // "Filters and sorting: audit every combination", 2026-12-14).
        const searching = !!pageSearch.trim() && searchNarrows;
        const filtering = phaseFilter !== 'all' || typeFilter !== 'all' || budgetFilter !== 'all' || releaseFilter !== 'all' || realityFilter !== 'all';
        const label = searching && filtering ? tr('empty.clearBoth') : searching ? tr('search.clear') : filtering ? tr('filters.clear')
          : collEmpty && collEmpty.action ? collEmpty.action.label : tr('empty.showAll');
        return <window.SpatialEmpty title={collEmpty ? collEmpty.title : null} sub={collEmpty ? collEmpty.sub : null} actionLabel={label} onAction={() => {
          if (searching) setSearch('');
          if (filtering) { setPhaseFilter('all'); setTypeFilter('all'); setBudgetFilter('all'); setReleaseFilter('all'); setRealityFilter('all'); }
          if (!searching && !filtering) { if (collEmpty && collEmpty.action) collEmpty.action.run(); else setCollectionFilter('all'); }
        }}/>;
      })()}
      {/* ringIds is the selected title plus everything sharing a character
          with it — exactly the cards left standing on the canvas. */}
      {/* The summary describes filters an open guide sets aside, so it waits. */}
      {!guide && contextSummary(isTouch ? 'pill' : 'float', false, ringIds ? ringIds.size : null)}
      {/* The compact card (All titles and Up next; Andre, 2026-11-15: the
          progress widget's bigger card was too much for the canvas). It
          stands down while a title is selected, since the canvas is then
          showing one ring, and while a guide is open (the guide carries its
          own progress). Its ✕ hides it for the visit. Phones dock it above
          the bottom bar instead (below). */}
      {!guide && !isTouch && (charCard ? charCard(false) : !selectedId && compactCard && compactCard(false))}
      {guide && !isTouch && guideModule('spatial')}
    </div>
  );

  // Phones: the time bar under Connections in the lanes (Notion "Multiverse
  // (Mobile) build 5/5"; App Screens "Connections · Lanes" and "Time bar
  // held"). It takes 96 below the canvas, above the tab bar, and the docked
  // card rises with it (--time-bar-h); held, it stretches up over the canvas.
  // The window is the part of the story on screen; the bar moves the camera
  // along the story (sideways) and, held, between the lanes (up and down);
  // letting go settles it on a lane, or lands a title when none of that
  // lane's is on screen.
  const phoneTimeBar = () => {
    const vp = viewportRef.current;
    const vw = vp ? vp.clientWidth : 390, vh = vp ? vp.clientHeight : 560;
    const k = (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;
    const top = 44, landTop = top + 30 + 8;
    // Where a lane lands now: lower by the app bar's folded row while held,
    // so it stays at the same place on screen.
    const landAt = () => landTop + foldRef.current;
    const order = sortTitles(canvasTitles, sort, sortDir);
    const xs = order.map(t => (basePositions[t.id] ? basePositions[t.id].x + CARD_W / 2 : null));
    const known = xs.filter(x => x !== null);
    const first = known.length ? Math.min(...known) : 80 + CARD_W / 2, span = Math.max(1, (known.length ? Math.max(...known) : first) - first);
    const at = xs.map((x, i) => (x === null ? (order.length > 1 ? i / (order.length - 1) : 0.5) : (x - first) / span));
    const cx0 = -view.x / view.scale, cx1 = (vw - view.x) / view.scale;
    const fa = Math.max(0, Math.min(1, (cx0 - first) / span)), fb = Math.max(0, Math.min(1, (cx1 - first) / span));
    const win = fa <= 0 && fb >= 1 ? null : [fa, Math.max(fa + 0.004, fb)];
    // The lanes on screen, in the bar's rows (as desktop's, above).
    const ub = layout.bands;
    const rowTop = ub.map(b => b.y - 30), rowBot = ub.map(b => b.y + CARD_H);
    const edge = ub.map((b, j) => (j < ub.length - 1 ? (rowBot[j] + rowTop[j + 1]) / 2 : rowBot[j] + 40));
    const rowOf = (cy) => {
      let lo = rowTop[0] - 40;
      if (cy <= lo) return -0.5;
      for (let j = 0; j < ub.length; j++) {
        if (cy <= edge[j]) return j - 0.5 + (cy - lo) / Math.max(1, edge[j] - lo);
        lo = edge[j];
      }
      return ub.length - 0.5;
    };
    const ra = rowOf((top - view.y) / view.scale), rb = rowOf((vh - view.y) / view.scale);
    const rows = ub.length && (ra > -0.5 || rb < ub.length - 0.5) ? [ra, rb] : null;
    // The lane the camera is on: the one whose name and cards are nearest
    // the top of the canvas, where a lane lands.
    const laneNow = ub.reduce((best, b, j) => (Math.abs(view.y + b.y * view.scale - landAt()) < Math.abs(view.y + ub[best].y * view.scale - landAt()) ? j : best), 0);
    const fm = (fa + fb) / 2;
    let mi = -1;
    order.forEach((t, i) => { if (mi < 0 || Math.abs(at[i] - fm) < Math.abs(at[mi] - fm)) mi = i; });
    const year = mi >= 0 ? (order[mi].story || '') : '';
    const reduced = window.MCU_MOTION.reduced();
    // Each move changes only its own axis, on the camera as it is now: a
    // seek right after a lane change keeps the lane's glide going. A live
    // move (no ms: a drag) ends any glide first, so the canvas never eases
    // after the finger (Andre, 2026-12-07: "as if there's some sort of
    // elastic resistance pushing him backwards").
    const go = (patch, ms) => {
      // viewRef is the camera's target at once, so two moves in a row (the
      // zoom back, then the release's snap) both count.
      if (reduced || !ms) {
        if (cameraGlide) stopGlide();
        setView(v => ({ ...v, ...patch }));
        viewRef.current = { ...viewRef.current, ...patch };
        return;
      }
      glideTo({ ...viewRef.current, ...patch }, ms);
      viewRef.current = { ...viewRef.current, ...patch };
    };
    // While the bar is pressed toward a hold or held, the canvas zooms out to
    // HOLD_ZOOM around the lane's landing line, so the lane under the finger
    // stays put and a whole row and the next lane's name show even on 375 ×
    // 667 (Andre, 2026-12-07: "zooming out the canvas view a bit (camera)
    // while the time bar is held could be a good idea. Let's see if the zoom
    // should happen even earlier, when the time bar hasn't expanded yet. And
    // I'd say this could be useful across mobile"). It starts as the press
    // settles (the bar's 'press'), before the bar grows, and comes back on
    // letting go, merged with the release's own move. Not with Reduce Motion.
    //
    // With it, the app bar's second row folds away (Andre, 2026-12-07: "the
    // second top nav row isn't closing yet"), and the camera moves down by
    // the row's room in the same glide, so the cards stay where they are and
    // the canvas gains the room above them. Letting go unfolds it and moves
    // the camera back, with the zoom.
    const moveHold = (z, d, ay, ms) => {
      const v = viewRef.current, ax = vw / 2;
      go({ scale: v.scale * z, x: ax - (ax - v.x) * z, y: ay - (ay - v.y) * z + d }, ms);
    };
    const onHoldPhase = (ph) => {
      // The zoom's anchor is the landing line as it is before the fold moves.
      const ay = landAt();
      if (ph === 'press') {
        let z = 1, d = 0;
        if (holdZoom.current === 1 && !reduced) {
          const s = viewRef.current.scale;
          z = Math.max(ZOOM_MIN, s * HOLD_ZOOM) / s;
          if (z < 1) holdZoom.current = z; else z = 1;
        }
        const row = foldRef.current ? null : document.querySelector('.m-appbar > .m-toolrow');
        if (row && row.previousElementSibling) {
          // From the row above's bottom to this one's: the gap and the row,
          // as much of it as shows (it may still be unfolding).
          d = row.getBoundingClientRect().bottom - row.previousElementSibling.getBoundingClientRect().bottom;
          if (d > 0) {
            foldRef.current = d;
            clearTimeout(foldTimer.current);
            setFold({ h: row.scrollHeight, folded: false, start: true });
          } else d = 0;
        }
        if (z !== 1 || d) moveHold(z, d, ay, 300);
      }
      if (ph === 'off') {
        const z = 1 / holdZoom.current, d = foldRef.current;
        holdZoom.current = 1;
        if (d) {
          foldRef.current = 0;
          setFold(f => (f ? { h: f.h, folded: false } : f));
          clearTimeout(foldTimer.current);
          foldTimer.current = setTimeout(() => { if (!foldRef.current) setFold(null); }, 300);
        }
        if (z !== 1 || d) moveHold(z, -d, ay, 260);
      }
      setBarHold(ph === 'off' ? null : ph);
    };
    // A lane lands with its name just under the count pill (the Up next
    // framing's place, above).
    const landY = (b, sc) => landAt() - b.y * sc;
    return (
      <div className="relative shrink-0" style={{ height: barRestPt / 16 + 'rem' }}>
        <window.PhoneTimeBar rest={barRestPt} growBelow={Infinity} onHoldPhase={onHoldPhase} titles={order} places={at} lanes={ub.map(b => b.lane)} window={win} rows={rows} lane={laneNow} year={year}
          counts={connCounts} lit={highlightedChar ? highlightedIds : null} glide={cameraGlide}
          onSeek={(f, glide) => go({ x: vw / 2 - (first + f * span) * viewRef.current.scale }, glide ? 240 : 0)}
          onLane={(j) => { const b = ub[j]; if (b) go({ y: landY(b, viewRef.current.scale) }, 220); }}
          onLaneAt={(jf) => {
            // Held: between two lanes, the camera sits that far between their
            // landing places, live.
            const a = Math.max(0, Math.min(ub.length - 1, Math.floor(jf))), b = Math.min(ub.length - 1, a + 1), t = jf - a, sc = viewRef.current.scale;
            if (ub[a]) go({ y: landY(ub[a], sc) + (landY(ub[b], sc) - landY(ub[a], sc)) * t }, 0);
          }}
          onSnap={(id, center) => {
            const p = basePositions[id], t = order.find(x => x.id === id);
            if (!p || !t) return;
            const v = viewRef.current, b = ub.find(x => x.lane === (t.reality || '616'));
            // A lane of one or two titles lands its title in the middle of
            // the screen, its name centered over it, as in the promo's reality
            // views (Promo Videos S13–S19; Andre, 2026-12-06): across, and
            // down in the room between the count pill and the docked card.
            if (b && b.count <= 2 && vp) {
              const sc = v.scale, nameH = 30 * k * sc, cardH = CARD_H * sc;
              const bottom = dockTop(vp, vp.getBoundingClientRect()) - 4 * k;
              const freeTop = landAt() - nameH;
              const cardTop = freeTop + Math.max(0, (bottom - freeTop - nameH - cardH) / 2) + nameH;
              go({ x: vw / 2 - (p.x + CARD_W / 2) * sc, y: cardTop - b.y * sc }, 240);
              return;
            }
            // A drag let go on a dot: its card in the middle across, so the
            // bar's window stays on the dot.
            go({ x: center ? vw / 2 - (p.x + CARD_W / 2) * v.scale : 16 * k - p.x * v.scale, y: b ? landY(b, v.scale) : v.y }, 240);
          }}/>
      </div>
    );
  };

  // Phones have no Up next dock card, on Connections or in Titles (Andre,
  // 2026-12-07, on Connections: "I am thinking about hiding the up next on
  // mobile completely, regardless of how tall or short the device is"; then
  // on Titles: "I think we can remove the up next here too"). Its grabber
  // went with it: it only opened Up next's details, which read as an unfold.
  // A pinned character's and a guide's dock stay (they do unfold), and the
  // first visit's tour card docks in their place until the tour ends.

  if (isTouch) {
    return (
      <div className={`${S.APP} touch ${device} ${window.PHONE_BAR_FOLD || ''}${fold ? ' bar-fold' : ''}${fold && fold.folded ? ' bar-folded' : ''}`}
        style={fold ? { '--fold-h': fold.h + 'px' } : undefined}>
        {upAnnouncer}
        {homeAnnouncer}
        {themeAnnouncer}
        <window.MobileTopBar
          onHome={onHomeClick} pageNamed={pageNamed}
          section={section}
          search={search} setSearch={setSearch} onPickTitle={pickTitleFromSearch} onPickPerson={pickPerson} onSubmitSearch={submitSearch}
          onOpenFilters={() => { if (viewMode !== 'spatial') window.captureFlip(); setFiltersAt(null); setSheet('filters'); }}
          filterCount={filterCount}
          sort={sort} sortDir={sortDir} setSort={changeSort} setSortDir={setSortDir}
          onOpenAccount={() => setSheet('account')}
          onOpenSettings={() => setSheet('settings')}
          guideActive={!!guide}
          collection={collectionFilter} setCollection={pickCollection}
        />
        {/* Held, the time bar's chrome steps aside: bar-held fades the count
            pill (spatial-chrome.tsx; Andre, 2026-12-07: "when the time bar is
            expanded, that the count pill could temporary fade away"), and it
            comes back on letting go. */}
        <div role="main" className={`${S.M_MAIN}${charPill || (guide && viewMode === 'spatial') ? ' has-pill' : ''}${barHold && viewMode === 'spatial' ? ' bar-held' : ''}`}
          style={highlightedChar || (phoneBarOn && viewMode === 'spatial') ? { ...(highlightedChar ? { '--cur-color': window.CHARACTERS[highlightedChar].color } : null), ...(phoneBarOn && viewMode === 'spatial' ? { '--time-bar-h': barRestPt / 16 + 'rem' } : null) } : undefined}>
          {indexHeading}
          {guide && viewMode !== 'spatial' && (
            <window.GuideView guide={guide} surface="phone" includeOptional={guideOptional} setIncludeOptional={setGuideOptional}
              currentId={stepCurrent} onOpen={(id) => { setStepId(id); setDrawerId(id); }}
              onBack={() => closeGuide()} onPick={(id) => openGuide(id)} onConnections={() => goSection('explore')}/>
          )}
          {!guide && guidesPage && viewMode !== 'spatial' && <window.GuidesPage inMain onPick={(id) => openGuide(id)} {...guidesPageProps}/>}
          {!guide && !guidesPage && viewMode === 'list' && <window.MobileList upNext={upNextHeld ? null : upNext} groupProgress={groupProgress} markWatch={collectionFilter !== 'watchlist'} header={narrowed ? contextSummary('line') : null} currentId={highlightedChar ? stepId : null} titles={visible} sort={sort} sortDir={sortDir} onSelect={onCardTap} charMarks={charMarks} search={pageSearch} empty={listEmpty} orderKey={flipKey} flipPaused={sheet === 'filters'}/>}
          {viewMode === 'spatial' && (
            <div className={S.M_SPATIAL_WRAP}>
              {canvasEl}
              {phoneBarOn && phoneTimeBar()}
            </div>
          )}
          {/* An open guide's dock is Connections' (Notion "Guides 3/4": in
              Guides, the header's "‹ Guides", progress and switcher do its
              job). */}
          {guide ? viewMode === 'spatial' && (
            <window.GuidePill guide={guide} stepIndex={stepIndex} stepCount={stepStops}
              current={stepIndex >= 0 ? stepList[stepIndex] : null}
              next={!upNextHeld && upNext && upNext.result && upNext.result.kind === 'next' ? upNext.result.title : null}
              onOpenNext={(id) => upNext && upNext.onOpen(id)} onSeenNext={seenNextStop}
              onPrev={() => stepBy(-1)} onNext={() => stepBy(1)} onJump={(id) => stepTo(id)} onClose={closeGuide}
              grabber={<Grabber label={tr('guide.sheetOpen', { name: window.MCU_GUIDE.name(guide) })} onOpen={() => setPhoneFold('guide')}/>}/>
          ) : charPill}
        </div>
        {/* The dock and the card unfolded (Findability 18, A · Unfold). A
            stop or a title opens its own sheet; × , a drag down or Back
            folds the sheet back into the stepper. */}
        {guide && viewMode === 'spatial' && (
          <UnfoldSheet dock=".g-dock" open={phoneFold === 'guide'} onOpen={() => setPhoneFold('guide')} onClose={() => setPhoneFold(null)} labelledBy="g-sheet-title">
            <window.GuidePanel guide={guide} includeOptional={guideOptional} headingId="g-sheet-title" phone onLeave={() => setPhoneFold(null)}
              onOpen={(id) => { setPhoneFold(null); setStepId(id); setDrawerId(id); }}/>
          </UnfoldSheet>
        )}
        {!guide && charPill && highlightedChar && window.CHARACTERS[highlightedChar] && (
          <UnfoldSheet dock=".char-card.docked" open={phoneFold === 'char'} onOpen={() => setPhoneFold('char')} onClose={() => setPhoneFold(null)} labelledBy="c-sheet-title">
            <CharPanel id={highlightedChar} actor={window.CHARACTERS[highlightedChar].actor} headingId="c-sheet-title"
              photo={window.performerPortrait(window.CHARACTERS[highlightedChar].actor, highlightedChar)}
              onOpenTitle={(id) => { setPhoneFold(null); setStepId(id); setDrawerId(id); }}
              onPin={(id) => pinCharacter(id)}
              onOpenGuide={(id) => { setPhoneFold(null); openGuide(id); }} onLeave={() => setPhoneFold(null)}
              phone sharePayload={() => charSharePayload(highlightedChar)} shareLabel={tr('share.charLabel', { name: I18N.charName(highlightedChar) })}/>
          </UnfoldSheet>
        )}
        <window.MobileNavBar section={section} onSection={(v) => goSection(v)} onReselect={(v) => { if (v !== 'guides') return false; goSection(v); return true; }}/>
        {sheet === 'filters' && (
          <window.FilterSheet
            collectionFilter={collectionFilter} setCollectionFilter={setCollectionFilter}
            phaseFilter={phaseFilter} setPhaseFilter={setPhaseFilter}
            typeFilter={typeFilter} setTypeFilter={setTypeFilter}
            budgetFilter={budgetFilter} setBudgetFilter={setBudgetFilter}
            releaseFilter={releaseFilter} setReleaseFilter={setReleaseFilter}
            realityFilter={realityFilter} setRealityFilter={setRealityFilter}
            showing={mobileShowing} focus={filtersAt}
            onClear={() => { setPhaseFilter('all'); setTypeFilter('all'); setBudgetFilter('all'); setReleaseFilter('all'); setRealityFilter('all'); }}
            onClose={() => { setSheet(null); requestAnimationFrame(() => window.playPendingFlip()); }}
          />
        )}
        {sheet === 'account' && (
          <window.AccountSheet
            onClose={() => setSheet(null)}
            onAbout={() => setSheet('about')}
          />
        )}
        {sheet === 'about' && <window.AboutSheet onTour={TOUR_ON ? startTour : undefined} onClose={() => setSheet(null)}/>}
        {sheet === 'settings' && (
          <window.SettingsSheet onClose={() => setSheet(null)}
            onAbout={() => setSheet('about')} onShowWelcome={() => { setSheet(null); setTour(null); MCU_HINTS.reset(); setWelcome(true); }}/>
        )}
        {sheet === 'guides' && (
          <window.Sheet onClose={() => setSheet(null)} tall label={tr('guide.menuTitle')}>
            <h2 className={S.GUIDES_SHEET_TITLE}>{tr('guide.menuTitle')}</h2>
            <window.GuideMenu currentId={guideId} onPick={(id) => { setSheet(null); openGuide(id); }}/>
          </window.Sheet>
        )}
        <window.StatusToast touch/>
        {/* Dev and preview builds only (theme-lab.tsx). */}
        <window.ThemeLab/>
        <window.ShareImageHost touch/>
        <window.PosterViewHost touch/>
        <window.SignInNudge touch/>
        <window.BulkConfirm touch/>
        {welcome && welcomeReady && !sheet && !drawerTitle && !pickerOpen && <window.AboutSheet welcome onExplore={welcomeExplore} onGuides={welcomeGuides} onClose={() => setWelcome(false)}/>}
        {lost && <window.WrongAddress touch onGuides={() => leaveLost('guides')} onTitles={() => leaveLost('mylist')} onClose={() => leaveLost()}/>}
        {tourStep && <window.TourCard step={tourStep} touch paused={tourPaused} count={window.TITLES.length} onNext={nextTour} onBack={backTour} onGo={goTour} byAction={tourByAction} leaving={tourLeaving} onSkip={skipTour}/>}
        {tour === 'finish' && !pickerOpen && <window.TourFinish touch guide={welcomeGuide} onGuide={startWelcomeGuide} onPick={tourPick} onClose={() => setTour(null)}/>}
        {pickerOpen && <window.SeenPicker touch onClose={() => setPickerOpen(false)}/>}
        {promo && <window.GuidePromo promo={promo} touch onStart={startPromo} onClose={() => setPromo(null)}/>}
        {hintId && hintAnchor && <FirstHint id={hintId} text={hintText} anchor={hintAnchor} touch/>}
        {keysOpen && <ShortcutsDialog onClose={() => setKeysOpen(false)}/>}
        {drawerTitle && (
          <window.CastSheet
            title={drawerTitle} search={pageSearch} back={detailBackProp}
            inSpatial={viewMode === 'spatial'}
            onClose={() => {
              setDrawerId(null);
              // Details opened from Up next (or anywhere but the canvas) close
              // back to the plain canvas, centred on the title, with Up next
              // in place, rather than leaving its connections ring open.
              const back = selectionReturnRef.current;
              if (viewMode === 'spatial' && selectedIdRef.current && back && back.id === selectedIdRef.current && !back.fromCanvas) setSelectedId(null);
            }}
            onCharacterClick={exploreProps.onTrail}
            ex={exploreProps}
            activeChar={activeChar}
            activeChars={activeChars}
            onGoSpatial={() => {
              // Into the Connections section, with its own sort and filters.
              goSection('explore', { force: true });
              if (highlightedChar) {
                if (pinnedCharIds && pinnedCharIds.has(drawerId)) { setStepId(drawerId); pendingStepRef.current = drawerId; }
              } else setSelectedId(drawerId);
              setDrawerId(null);
            }}
          />
        )}
        {/* Outside the MCU (build 2): a work, a person or a studio line. */}
        {outsideSheet && !drawerTitle && (
          <window.Sheet key={outsideSheet.kind + ':' + outsideSheet.id} onClose={() => setOutsideSheet(null)} tall label={outsideLabel(outsideSheet)}
            className={outsideSheet.kind === 'line' ? 'ex-sheet h-[calc(100dvh-32px-env(safe-area-inset-top,0px))] [&_.m-grab]:hidden [&_.m-sheet-body]:pt-2' : ''}>
            <OutsideBody subject={outsideSheet} surface="sheet" nav={outsideNav(outsideSheet)}/>
          </window.Sheet>
        )}
      </div>
    );
  }

  return (
    <div className={`${S.APP} ${drawerTitle || subjectShown ? 'drawer-open' : ''}`}>
      {upAnnouncer}
      {homeAnnouncer}
      {/* The list holds it in its own main area. */}
      {desktopView !== 'list' && indexHeading}
      {themeAnnouncer}
      <Toolbar
        onHome={onHomeClick} pageNamed={pageNamed}
        onAbout={() => setAboutOpen(true)}
        onSettings={() => setSettingsOpen(o => !o)} settingsOpen={settingsOpen}
        onPickTitle={pickTitleFromSearch} onPickPerson={pickPerson} onSubmitSearch={submitSearch}
        section={section} onSection={(s) => goSection(s)}
        sort={sort} setSort={changeSort} sortDir={sortDir} setSortDir={setSortDir}
        phaseFilter={phaseFilter} setPhaseFilter={setPhaseFilter}
        typeFilter={typeFilter} setTypeFilter={setTypeFilter}
        budgetFilter={budgetFilter} setBudgetFilter={setBudgetFilter}
        releaseFilter={releaseFilter} setReleaseFilter={setReleaseFilter}
        realityFilter={realityFilter} setRealityFilter={setRealityFilter}
        search={search} setSearch={setSearch}
        guideId={guideId}
        // Titles' second layer: the status tabs and "Mark what you've seen".
        collection={collectionFilter} setCollection={pickCollection}
        showing={visible.length}
      />

      {/* An open guide shows its own module instead: at the top of the List,
          floating over the canvas in Spatial. */}
      {/* Always present, so each step's title and position is read out. */}
      {desktopView === 'list' && <div className="story-sr" aria-live="polite">{listAnnounce}</div>}
      {desktopView === 'list' && guide
        ? <window.GuideView guide={guide} surface="desktop" includeOptional={guideOptional} setIncludeOptional={setGuideOptional}
            // "‹ Guides" and the title switcher (Notion "Guides 3/4").
            onBack={() => closeGuide()} onPick={(id) => openGuide(id)} onConnections={() => goSection('explore')}
            // A stop opened by a click becomes the guide's current one too,
            // like ← → and ↑ ↓: the marker and "Stop n of N" follow it.
            currentId={stepCurrent} openId={drawerId} onOpen={(id) => { setStepId(id); toggleDetails(id); }}
            onFollow={(id) => {
              // The stop becomes the guide's current one too, so ← → carry on
              // from it and the banner announces "Stop n of N", as it does for
              // ← →.
              keepFocusOnStep();
              setStepId(id);
              setDrawerId(id);
            }}/>
        : desktopView === 'list' && guidesPage
        ? <window.GuidesPage onPick={(id) => openGuide(id)} {...guidesPageProps}/>
        : desktopView === 'list'
        ? <window.DesktopList heading={indexHeading} upNext={upNextHeld ? null : upNext} titles={visible} floatingCard={charCard ? charCard(true) : compactCard && compactCard(true)}
            myList={{ collection: collectionFilter, setCollection: setCollectionFilter,
              filters: { phaseFilter, setPhaseFilter, typeFilter, setTypeFilter, budgetFilter, setBudgetFilter, releaseFilter, setReleaseFilter, realityFilter, setRealityFilter } }}
            groupProgress={groupProgress} sort={sort} sortDir={sortDir} setSort={changeSort} setSortDir={setSortDir}
            search={pageSearch} charMarks={charMarks} openId={drawerId} activeChar={activeChar} activeChars={activeChars}
            onOpen={toggleDetails}
            onFollow={(id, n, total) => {
              keepFocusOnStep();
              setDrawerId(id);
              // Focus moving to the row reads it out; without that, say where we are.
              const t = n && window.TITLES.find(x => x.id === id);
              if (t) setListAnnounce(tr('list.stepPos', { title: I18N.titleName(t), n, total }));
            }}
            // "64 titles" says something only when a search or a filter
            // narrows the list (the tabs carry their own counts).
            header={narrowed ? contextSummary('float', true) : null}
            empty={listEmpty} orderKey={flipKey} progress={viewProgress}/>
        : canvasEl}

      {hoveredConnection && (
        <window.LineTooltip x={hoveredConnection.x} y={hoveredConnection.y} a={hoveredConnection.a} b={hoveredConnection.b}
          characters={hoveredConnection.characters}/>
      )}

      {/* Settings takes the details drawer's place rather than stacking a
          second panel; closing it brings the drawer back. */}
      {/* The drawer that comes back must not take focus from the gear. */}
      {(settingsOpen || settingsShown) && <window.SettingsPanel leaving={!settingsOpen} onGone={() => setSettingsShown(false)}
        onClose={() => { if (drawerTitle) keepFocusOnStep(); setSettingsOpen(false); }}
        onAbout={() => setAboutOpen(true)} onShowWelcome={() => { setTour(null); MCU_HINTS.reset(); setWelcome(true); }}/>}
      <CastDrawer
        title={settingsOpen || settingsShown ? null : drawerTitle} back={detailBackProp}
        subject={subjectShown} renderSubject={renderDrawerSubject}
        onShowInExplore={section !== 'explore' ? showInExplore : null}
        onClose={() => { setSelectedId(null); setDrawerId(null); setDrawerSubject(null); }}
        onCharacterClick={exploreProps.onTrail}
        ex={exploreProps}
        hoveredCharacter={hoveredCharacter}
        // The card hovered on the canvas, so the cast lights who it shares.
        peer={section === 'explore' && !isTouch && !hoveredCharacter ? hoveredTitle : null}
        onCharacterHover={setHoveredCharacter}
        activeChar={activeChar}
        activeChars={activeChars}
        search={pageSearch}
      />
      <window.StatusToast touch={false}/>
      {/* Dev and preview builds only (theme-lab.tsx). */}
      <window.ThemeLab/>
      <window.ShareImageHost touch={false}/>
      <window.PosterViewHost touch={false}/>
      <window.SignInNudge touch={false}/>
      <window.BulkConfirm touch={false}/>
      {(aboutOpen || (welcome && welcomeReady)) && !pickerOpen && <window.AboutDialog welcome={welcome && !aboutOpen} onExplore={welcomeExplore} onGuides={welcomeGuides} onTour={TOUR_ON ? startTour : undefined}
        onClose={() => { setAboutOpen(false); setWelcome(false); }}/>}
      {lost && <window.WrongAddress onGuides={() => leaveLost('guides')} onTitles={() => leaveLost('mylist')} onClose={() => leaveLost()}/>}
      {tourStep && <window.TourCard step={tourStep} touch={false} paused={tourPaused} count={window.TITLES.length} onNext={nextTour} onBack={backTour} onGo={goTour} byAction={tourByAction} leaving={tourLeaving} onSkip={skipTour}/>}
      {tour === 'finish' && !pickerOpen && <window.TourFinish touch={false} guide={welcomeGuide} onGuide={startWelcomeGuide} onPick={tourPick} onClose={() => setTour(null)}/>}
      {pickerOpen && <window.SeenPicker touch={false} onClose={() => setPickerOpen(false)}/>}
      {promo && <window.GuidePromo promo={promo} touch={false} onStart={startPromo} onClose={() => setPromo(null)}/>}
      {hintId && hintAnchor && <FirstHint id={hintId} text={hintText} anchor={hintAnchor}/>}
      {keysOpen && <ShortcutsDialog onClose={() => setKeysOpen(false)}/>}
    </div>
  );
}

// The landing (Notion "Motion pass", Round 2 · A · v2): the startup screen
// leaves over the app instead of being replaced by the first render. It moves
// out of #root (index.html already draws it as a screen over the page: these
// files aren't among index.css's Tailwind sources), keeping its id until the
// app has mounted, so a start that fails before then still shows boot.js's message
// and Reload button there. The App's landing (useLanding) takes it away.
(() => {
  const boot = document.getElementById('mcu-boot');
  if (!boot) return;
  document.body.appendChild(boot);
})();

// Account wraps collection: from Phase 3 the collection needs to know who is
// signed in before it can decide what to load.
const start = () => ReactDOM.createRoot(document.getElementById('root')).render(
  <SafetyNet>
    <window.AccountProvider>
      <window.PreferencesSync/>
      <window.CollectionProvider><App/></window.CollectionProvider>
    </window.AccountProvider>
  </SafetyNet>
);
// A page in the second download starts with it; without it there's nothing to
// show, so the error goes up and boot.js puts its message and Reload button.
if (needsLater()) loadLater().then(start, e => { setTimeout(() => { throw e; }); });
else start();

// Exported so the shared `window` surface can be typed from the real
// implementations rather than a second, drifting copy of their signatures
// (src/types/globals.d.ts). The window publication above stays: it is what
// every reader and 15 of the QA checks still use. docs/V4-PLAN.md §5.3.
export { tr, typeLabel, sortDirectionLabels, sortTitles };
