// The phone's time bar (Notion "Multiverse (Mobile) build 5/5"; library "Time
// bar · Phone" and "Time bar · Phone · Stretch"; the board's note "Time bar ·
// how it moves"). Under phone Connections in the lanes, above the tab bar.
//
// At rest (96 tall): one dot per title on its reality's lane, the lanes'
// rails as on desktop (Sacred Timeline 30%, the others 55%), the in-view
// window with its year above it, Doomsday at the right and the eras along the
// bottom. Short phones (under 740 tall) drop the eras row, so the bar is its
// lanes and the year (60 tall with three lanes; Andre, 2026-12-07). With a character pinned, their titles are brand dots at 5 and the
// rest fade to 20% (rails 15%).
//
// The whole bar is the handle. A tap moves there (a dot lands its title).
// A drag carries the window along the small bar, the canvas following,
// sideways and between the lanes (a lane every 7 pt, the bar's own, so the
// window stays under the finger). A pause (1 s into the
// press, the finger still for 600 ms) grows the bar up over the canvas (420
// ms) around the window, which stays put, as does the canvas: the lane names
// in a column, lanes 18 apart, the track ×3, and no year axis under them (the
// window's year says it), so the bar is 140 tall with six lanes and the
// canvas keeps its lanes above it. Only on the full timeline: with a
// character pinned or a guide open, the bar drags but a pause never grows it
// (no zoom, the chrome stays) (Andre, 2026-12-07: "on pinned character
// leave the time bar still dragable but not expandable"; a guide, "drag-only
// too"). Held, it moves as
// freely; 48 pt zones at the edges scroll the track (the left one from the
// names column's edge, partly over the names). The dot the window is
// nearest the window, on any lane (within 12 pt, 18 held), grows; let go
// there, its title lands centered.
// Otherwise letting go leaves the canvas where it is, unless the window is
// between two lanes (it settles on the nearer). Then, if no card of that
// lane is whole on screen (none there, or only one cut at an edge), the
// window waits 300 ms and glides 400 ms along the same lane to its nearest
// titles, centering the nearest one, or the cluster around it that fits
// (Andre, 2026-12-07: "only trigger after release, maybe with a slight
// delay"; "Even some off states like this should probably
// reposition/"re-center" around titles on the rail/lane"). A new press stops
// it; with reduced motion it moves after the wait, without the glide.
// Phones have no tip over the window (Andre, 2026-12-07): the cards are
// right there.
//
// Sizes are the library's points; on the phone the root is 18px, so a point
// is fs/16 CSS px (k below). Hooks for the QA checks: `p-timebar`, `held`,
// `p-tb-dot`, `p-tb-window`, `p-tb-year`, `p-tb-doom`, `p-tb-era`,
// `p-tb-name`, `data-lane`.
import React from 'react';
import { cn } from '@/lib/utils';
import { realityColor } from './spatial-chrome';

type Title = import('../types/catalog').Title;

const TAP_PT = 6, HOLD_MS = 1000, STILL_MS = 600, SNAP_REST = 12, SNAP_HELD = 18, STILL_PT = 6, OPEN_MS = 420, CLOSE_MS = 260, LANE_PT = 18, LANE_MAX = 32, HELD_TOP = 36, HELD_PAD = 14, EDGE_PT = 48, EDGE_WAIT = 80, EDGE_MAX = 900, STRETCH = 3, BETWEEN = 0.01, SETTLE_WAIT = 300, SETTLE_MS = 400, EARLY_MS = 350, EARLY_STILL = 300;

export interface PhoneTimeBarProps {
  /** The titles in story order, and each one's place along the bar (0 to 1). */
  titles: Title[]; places: number[];
  /** The lanes, top to bottom (the canvas's bands). */
  lanes: string[];
  /** The part of the story on screen, as places; null when all of it is. */
  window: [number, number] | null;
  /** The lanes on screen, in lane rows (desktop's `rows`); null for all. */
  rows: [number, number] | null;
  /** The lane the canvas is on (its index in lanes). */
  lane: number;
  year: string;
  counts: Record<string, number> | null;
  /** A pinned character's titles. */
  lit: Set<string> | null;
  /** The camera is gliding (its length in ms), so the window glides too. */
  glide: number | false;
  /** Move the canvas to a place along the story, live or gliding. */
  onSeek: (f: number, glide: boolean) => void;
  /** Move the canvas to a lane (220 ms). */
  onLane: (j: number) => void;
  /** Held: the canvas between the lanes, live (j may fall between two). */
  onLaneAt?: (jf: number) => void;
  /** The canvas lands on this title, its card 16 from the left, or centered
   *  (a drag let go on its dot) (240 ms). */
  onSnap: (id: string, center?: boolean) => void;
  /** The bar's height changed (rest or held), in CSS px. */
  onHeight?: (h: number) => void;
  /** The height at rest, in pt: 96, or less on short phones, which drop the
   *  eras row (Andre, 2026-12-07). */
  rest?: number;
  /** How far the held bar may grow down past its own bottom, over the tab
   *  bar, in CSS px (Andre, 2026-12-07: "maybe the time bar expands not only
   *  upwards, but also downwards too and cover the bottom nav temporary").
   *  With a card docked on it, its top stays where it was at rest; with
   *  none, it rises just enough to keep the window's row under the finger
   *  (either way further only when its lanes need more), and its lanes
   *  spread to fill it. Never past the screen's bottom
   *  (Infinity: down to the screen's bottom, covering the tab bar whole). 0 (the default) grows only up. While it reaches below, the bar is
   *  fixed to the screen, so the phone shell's clipping wrappers (m-main,
   *  m-spatial-wrap) don't cut it and it draws over the tab bar. */
  growBelow?: number;
  /** Where a press is on its way to a hold, for the canvas zoom while held
   *  (Andre, 2026-12-07: "zooming out the canvas view a bit (camera) while
   *  the time bar is held could be a good idea. Let's see if the zoom should
   *  happen even earlier, when the time bar hasn't expanded yet"): 'press'
   *  once a press is on its way to a hold (EARLY_MS in, the finger still for
   *  EARLY_STILL, so a drag that is still moving doesn't zoom under the
   *  finger), 'held' when the bar grows, 'off' when it is let go or
   *  cancelled (before the release's own camera move). */
  onHoldPhase?: (phase: 'press' | 'held' | 'off') => void;
}

export function PhoneTimeBar({ titles, places, lanes, window: win, rows, lane, year, lit, glide, onSeek, onLane, onLaneAt, onSnap, onHeight, rest = 96, growBelow = 0, onHoldPhase }: PhoneTimeBarProps) {
  const { tr } = window.useI18n();
  const I18N = window.MCU_I18N;
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [W, setW] = React.useState(390);
  const [k, setK] = React.useState(1.125);
  React.useLayoutEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const read = () => { setW(el.offsetWidth); setK(parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1); };
    const ro = new ResizeObserver(read); ro.observe(el); read();
    return () => ro.disconnect();
  }, []);
  const reduce = window.MCU_MOTION.reduced();
  const n = titles.length;
  const fOf = (i: number) => (places[i] != null ? places[i] : n > 1 ? i / (n - 1) : 0.5);
  const laneOf = (t: Title) => Math.max(0, lanes.indexOf(t.reality || '616'));
  const L = 16 * k, R = W - 16 * k;
  const restX = (f: number) => L + f * (R - L);

  // ---- The gesture ----
  type Press = { done: boolean; id: number; x0: number; y0: number; t0: number; x: number; y: number; held: boolean; dragged: boolean; grab: number; f: number; A: number; ox: number; j: number; jt: number; jf: number; j0: number; yOpen: number; yb: number; b0: number; moved: boolean; vert: boolean; stillX: number; stillY: number; stillSince: number; snap: number; early: boolean; hx: number; hyb: number };
  const press = React.useRef<Press | null>(null);
  const [held, setHeld] = React.useState(false);
  const yearRef = React.useRef<HTMLSpanElement | null>(null);
  const [, redraw] = React.useState(0);
  const holdTimer = React.useRef(0);
  const edgeRaf = React.useRef(0);
  const closeTimer = React.useRef(0);
  const [closing, setClosing] = React.useState(false);
  // The held lanes as last drawn (how far apart, and the first one's place),
  // for the finger: a lane every gap.
  const geo = React.useRef({ gap: LANE_PT, top: HELD_TOP });
  // Where the bar's slot is on screen when it grows below: it is fixed there
  // until it has closed (see growBelow).
  const [slot, setSlot] = React.useState<{ left: number; top: number; width: number; bottom: number; safe: number; docked: boolean; j: number } | null>(null);
  // While the bar opens (420 ms) or closes (260 ms), everything on it glides
  // between its rest and held places, so it reads as one bar growing around
  // the window, not two interfaces swapping. Only then: while held, the track
  // follows the finger with no lag.
  const [morph, setMorph] = React.useState<false | 'open' | 'close'>(false);
  const morphTimer = React.useRef(0);
  const startMorph = (to: 'open' | 'close') => { if (reduce) return; clearTimeout(morphTimer.current); setMorph(to); morphTimer.current = window.setTimeout(() => setMorph(false), (to === 'open' ? OPEN_MS : CLOSE_MS) + 40); };
  // The settle after letting go: its wait, then its glide.
  const settleTimer = React.useRef(0);
  const settleRaf = React.useRef(0);
  const winRef = React.useRef(win);
  winRef.current = win;
  const stopSettle = () => { clearTimeout(settleTimer.current); settleTimer.current = 0; cancelAnimationFrame(settleRaf.current); settleRaf.current = 0; };
  React.useEffect(() => () => { clearTimeout(holdTimer.current); cancelAnimationFrame(edgeRaf.current); clearTimeout(closeTimer.current); clearTimeout(morphTimer.current); stopSettle(); }, []);

  // The names column fits the longest lane name (104 in English, 166 in
  // Portuguese, in the library).
  const nameRefs = React.useRef<Record<string, HTMLSpanElement | null>>({});
  const [colW, setColW] = React.useState(104);
  React.useLayoutEffect(() => {
    const ws = Object.values(nameRefs.current).map((e) => (e ? e.offsetWidth : 0));
    if (ws.length) setColW(Math.max(...ws) / k + 16);
  });
  const C = colW * k;
  const S = STRETCH * (R - L);
  // Held, the track is ×3: a place's x is A + f × S, A set so the window
  // stays where it was on the small bar when the bar opens.
  const heldX = (f: number, A: number) => A + f * S;
  const fAt = (x: number, p: Press) => Math.max(0, Math.min(1, p.held ? (x + p.ox - p.A) / S : (x - L) / (R - L) + p.grab));
  // A lane has a title near this time: one with its dot on the stretched
  // track on screen (held), or within 5 % of the story (a tap).
  const laneNear = (j: number, f: number) => {
    const p = press.current;
    const [lo, hi] = p && p.held ? [(C - p.A) / S, (W - p.A) / S] : [f - 0.05, f + 0.05];
    return titles.some((t, i) => laneOf(t) === j && fOf(i) >= lo && fOf(i) <= hi);
  };
  const laneHas = (j: number) => titles.some((t) => laneOf(t) === j);
  const nearestIn = (j: number, f: number) => {
    let best = -1, bd = Infinity;
    titles.forEach((t, i) => { if (laneOf(t) !== j) return; const d = Math.abs(fOf(i) - f); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  // The nearest lane with a title there, the current one first.
  const laneFor = (f: number, cur: number) => {
    if (laneNear(cur, f)) return cur;
    let best = cur, bd = Infinity;
    lanes.forEach((_, j) => { if (!laneHas(j)) return; const i = nearestIn(j, f); if (i < 0) return; const d = Math.abs(fOf(i) - f) * 10 + Math.abs(j - cur) * 0.001; if (d < bd) { bd = d; best = j; } });
    return best;
  };
  const tick = () => { try { if (navigator.vibrate) navigator.vibrate(4); } catch (e) { /* no haptics here */ } };

  // Held only after a pause: a second into the press, with the finger still
  // (within 6 pt) for the last 600 ms, so a drag can stop on a dot and let go
  // before the bar grows. Before that, a drag moves the window
  // on the small bar.
  // How far a dot is from the window on the bar, as drawn: across, and down
  // the rows (7 apart on the small bar, 26 held), so a dot on the lane above
  // counts as much as one on the window's own.
  const barDist = (p: Press, i: number) => {
    const dx = (fOf(i) - p.f) * (p.held ? S : R - L), dy = (laneOf(titles[i]) - p.jf) * (p.held ? geo.current.gap : 7) * k;
    return Math.hypot(dx, dy);
  };
  // The dot a drag would land on if let go now: the nearest on any lane,
  // within 12 pt on the small bar (18 held).
  const snapTarget = (p: Press) => {
    let best = -1, bd = Infinity;
    titles.forEach((_, i) => { const d = barDist(p, i); if (d < bd) { bd = d; best = i; } });
    return best >= 0 && bd <= (p.held ? SNAP_HELD : SNAP_REST) * k ? best : -1;
  };
  // The held bar is the full timeline's (Andre, 2026-12-07: "save the
  // expandable effect just on the full timeline"): with a character pinned
  // or a guide's card docked, a press only drags. Its lanes spread down from
  // the docked card lost the place you were looking at ("you kind of lose
  // the connection with the previous state").
  const subset = () => !!lit || !!document.querySelector('.m-main .g-dock');
  const dwell = (p: Press) => {
    if (press.current !== p || p.held || p.done || subset()) return;
    const now = performance.now();
    if (!p.early && now - p.t0 >= EARLY_MS && now - p.stillSince >= EARLY_STILL) { p.early = true; if (onHoldPhase) onHoldPhase('press'); }
    if (now - p.t0 >= HOLD_MS && now - p.stillSince >= STILL_MS) { open(p); return; }
    holdTimer.current = window.setTimeout(() => dwell(p), 40);
  };
  const open = (p: Press) => {
    if (p.held) return;
    p.held = true;
    // The track stretches ×3 around the window, which stays put (only kept
    // clear of the names column and the right edge); so does the canvas, on
    // the lane it is on.
    const wx = Math.max(C + 28 * k, Math.min(W - 28 * k, restX(p.f)));
    p.A = wx - p.f * S;
    p.ox = wx - p.x;
    // Up and down carries on from wherever a drag on the small bar left it.
    p.j0 = p.jf; p.yOpen = p.yb; p.vert = false; p.moved = false; p.hx = p.x; p.hyb = p.yb;
    clearTimeout(closeTimer.current); setClosing(false);
    const box = growBelow > 0 && ref.current && ref.current.parentElement ? ref.current.parentElement.getBoundingClientRect() : null;
    // The home indicator's room (safe area) is covered but kept clear of lanes.
    let safe = 0;
    if (box) { const s = document.createElement('div'); s.style.cssText = 'position:fixed;visibility:hidden;padding-bottom:env(safe-area-inset-bottom,0px)'; document.body.appendChild(s); safe = parseFloat(getComputedStyle(s).paddingBottom) || 0; s.remove(); }
    // A card docked on the bar (a pinned character's, a guide's) keeps the
    // bar's top where it was; with none, the bar rises to keep the window's
    // row under the finger.
    const docked = !!document.querySelector('.m-main .docked, .m-main .g-dock');
    setSlot(box ? { left: box.left, top: box.top, width: box.width, bottom: window.innerHeight - box.bottom, safe, docked, j: Math.round(p.jf) } : null);
    startMorph('open'); setHeld(true); tick();
    if (!p.early) { p.early = true; if (onHoldPhase) onHoldPhase('press'); }
    if (onHoldPhase) onHoldPhase('held');
  };
  const edgeLoop = () => {
    const p = press.current;
    if (!p || !p.held) { edgeRaf.current = 0; return; }
    const now = performance.now();
    // The right zone is the screen's last 48 pt. The left one is measured
    // from the names column's edge, not the screen's, since the names cover
    // the first 120 to 200 px: it starts 16 pt out over the track and is at
    // full speed 32 pt into the names, so a finger touching their edge
    // already scrolls back (Andre, 2026-12-07: "we need to overlap the labels
    // on the left quite a bit… move the area sensing… a bit further right?
    // Not by a tone, some finger overlapping over the lane labels is still
    // fine").
    const z = EDGE_PT * k, zl = C + 16 * k;
    const into = p.x < zl ? Math.min(1, (zl - p.x) / z) : p.x > W - z ? -(p.x - (W - z)) / z : 0;
    if (!into) { edgeRaf.current = 0; return; }
    if (now - p.t0 >= EDGE_WAIT) {
      // From 0 at the zone's inner edge to 900 pt/s at the screen's, eased.
      const sp = Math.sign(into) * into * into * EDGE_MAX * k / 60;
      const maxA = C, minA = R - S;
      p.A = Math.max(minA, Math.min(maxA, p.A + sp));
      move(p);
    }
    edgeRaf.current = requestAnimationFrame(edgeLoop);
  };
  const move = (p: Press) => {
    const f = fAt(p.x, p);
    const yearBefore = titles[nearestIn(p.j, p.f)]?.story;
    p.f = f;
    onSeek(f, false);
    const snap = p.dragged || p.held ? snapTarget(p) : -1;
    if (snap >= 0 && snap !== p.snap) tick();
    else if (p.held && snap < 0 && titles[nearestIn(p.j, f)]?.story !== yearBefore) tick();
    p.snap = snap;
    redraw((c) => c + 1);
  };

  const down = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* a pointer the browser no longer tracks */ }
    stopSettle();
    const r = ref.current!.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now();
    const f = Math.max(0, Math.min(1, (x - L) / (R - L)));
    clearTimeout(closeTimer.current); setClosing(false);
    if (press.current && press.current.done) { startMorph('close'); setHeld(false); }
    // On the window, a drag carries it from where it is; elsewhere the
    // window first moves under the finger.
    const fw = win ? (win[0] + win[1]) / 2 : f;
    const onWin = !!win && x >= restX(win[0]) - 12 * k && x <= restX(win[1]) + 12 * k;
    const p: Press = { done: false, id: e.pointerId, x0: x, y0: y, t0: now, x, y, held: false, dragged: false, grab: onWin ? fw - f : 0, f: onWin ? fw : f, A: 0, ox: 0, j: lane, jt: lane, jf: lane, j0: lane, yOpen: y - r.height, yb: y - r.height, b0: r.bottom, moved: false, vert: false, stillX: x, stillY: y, stillSince: now, snap: -1, early: false, hx: x, hyb: 0 };
    press.current = p;
    // A tap goes to the row under the finger (lanes 7 apart at rest), when
    // it has a title near this time; otherwise the one the canvas is on.
    const jy = Math.max(0, Math.min(lanes.length - 1, Math.round((y / k - 30) / 7)));
    if (jy !== lane && laneNear(jy, f)) p.jt = jy;
    if (!onWin) onSeek(f, !reduce);
    clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => dwell(p), 40);
  };
  const moveEv = (e: React.PointerEvent) => {
    const p = press.current; if (!p || p.id !== e.pointerId || p.done) return;
    const r = ref.current!.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now();
    // Up and down is measured from the bar's bottom, which stays put: its top
    // climbs 140 pt while it grows, which read as the finger going down and
    // pulled the window back (Andre, 2026-12-07: "the expanded one still
    // feels stuck or if its been held back").
    // (From the bottom it had when pressed: grown down over the tab bar, the
    // bar's own bottom moves too.)
    const yb = e.clientY - p.b0;
    // Moved, held: 3 pt from where the finger was when the bar opened. A
    // finger held still trembles a point or so, which is not a move: the
    // window and its year glide on to their held places (Andre, 2026-12-07:
    // "the year jumps around").
    if (p.held && !p.moved && Math.hypot(x - p.hx, yb - p.hyb) >= 3 * k) p.moved = true;
    p.x = x; p.y = y; p.yb = yb;
    if (Math.hypot(x - p.stillX, y - p.stillY) >= STILL_PT * k) { p.stillX = x; p.stillY = y; p.stillSince = now; }
    // Held and not yet moved, the finger is still: a tremble moves neither
    // the track nor the canvas (on the ×3 track a point is a long way on the
    // canvas). Only the edge scroll may start.
    if (p.held && !p.moved) { if (!edgeRaf.current) edgeRaf.current = requestAnimationFrame(edgeLoop); return; }
    if (!p.held) {
      // The small bar: the window and the canvas with it, sideways and up and
      // down alike.
      if (!p.dragged && Math.hypot(x - p.x0, y - p.y0) < TAP_PT * k) return;
      p.dragged = true;
    }
    // Up and down glides the canvas between the lanes, as freely as sideways,
    // once the finger has gone 6 pt up or down (4 held); it settles on one
    // when let go. On the small bar a lane is the bar's own 7 pt, so the
    // window stays under the finger (Andre, 2026-12-07: "specially noticeable
    // while trying to move up and down across reality lanes"; it was a lane
    // every 26 pt after 10, a quarter of the finger's speed); held, 18, the
    // grown bar's own.
    if (!p.vert && Math.abs(yb - p.yOpen) >= (p.held ? 4 : 6) * k) { p.vert = true; p.yOpen = yb; }
    if (p.vert) {
      const jf = Math.max(0, Math.min(lanes.length - 1, p.j0 + (yb - p.yOpen) / ((p.held ? geo.current.gap : 7) * k)));
      const j = Math.round(jf);
      if (j !== p.j) { p.j = j; tick(); }
      p.jf = jf;
      if (onLaneAt) onLaneAt(jf);
    }
    move(p);
    if (p.held && !edgeRaf.current) edgeRaf.current = requestAnimationFrame(edgeLoop);
  };
  // After letting go: when no card of lane j is whole on screen, the canvas
  // moves along that lane to its titles near the window. The cards are read
  // on screen, so "whole" is what the visitor sees.
  const settle = (j: number) => {
    stopSettle();
    settleTimer.current = window.setTimeout(() => {
      settleTimer.current = 0;
      const w0 = winRef.current;
      const vpEl = document.querySelector('.viewport');
      if (!w0 || !vpEl || press.current) return;
      const vp = vpEl.getBoundingClientRect();
      const mine = titles.map((t, i) => i).filter((i) => laneOf(titles[i]) === j);
      if (!mine.length) return;
      let cardW = 0;
      for (const i of mine) {
        const el = document.querySelector('.canvas [data-id="' + CSS.escape(titles[i].id) + '"]');
        if (!el) continue;
        const b = el.getBoundingClientRect();
        cardW = b.width;
        if (b.left >= vp.left - 1 && b.right <= vp.right + 1 && b.width > 0) return; // a whole card: leave it
      }
      // The nearest title, and its neighbors on the lane while they all fit
      // on screen with a margin.
      const mid = (w0[0] + w0[1]) / 2, span = w0[1] - w0[0];
      const cardF = vp.width > 0 ? (cardW / vp.width) * span : 0;
      const fit = span - cardF - (32 * k / Math.max(1, vp.width)) * span;
      const fs = mine.map(fOf).sort((a, c) => a - c);
      let at = 0;
      fs.forEach((f, i) => { if (Math.abs(f - mid) < Math.abs(fs[at] - mid)) at = i; });
      let lo = at, hi = at;
      for (;;) {
        const l = lo > 0 && fs[hi] - fs[lo - 1] <= fit, r = hi < fs.length - 1 && fs[hi + 1] - fs[lo] <= fit;
        if (!l && !r) break;
        if (l && (!r || mid - fs[lo - 1] <= fs[hi + 1] - mid)) lo--; else hi++;
      }
      const to = (fs[lo] + fs[hi]) / 2;
      if (reduce) { onSeek(to, false); return; }
      const t0 = performance.now();
      let last = mid;
      const step = () => {
        const now = winRef.current;
        // Moved by something else (a pan on the canvas): stop there.
        if (!now || Math.abs((now[0] + now[1]) / 2 - last) > 0.02 * Math.max(span, 0.01) + 0.002) { settleRaf.current = 0; return; }
        const t = Math.min(1, (performance.now() - t0) / SETTLE_MS), e = 1 - Math.pow(1 - t, 3);
        last = mid + (to - mid) * e;
        onSeek(last, false);
        settleRaf.current = t < 1 ? requestAnimationFrame(step) : 0;
      };
      settleRaf.current = requestAnimationFrame(step);
    }, SETTLE_WAIT);
  };
  const close = (p: Press) => { if (press.current === p) press.current = null; startMorph('close'); setHeld(false); setClosing(false); };
  const up = (e: React.PointerEvent) => {
    const p = press.current; if (!p || p.id !== e.pointerId || p.done) return;
    clearTimeout(holdTimer.current);
    cancelAnimationFrame(edgeRaf.current); edgeRaf.current = 0;
    if (p.early && onHoldPhase) onHoldPhase('off');
    if (!p.held && !p.dragged) {
      press.current = null;
      // A tap: there, in the lane of the row tapped (or the nearest with a
      // title), nothing opens. On a dot, its title lands.
      const j = p.jt !== lane && laneNear(p.jt, p.f) ? p.jt : laneFor(p.f, lane);
      const i = nearestIn(j, p.f);
      if (i >= 0 && Math.abs(restX(fOf(i)) - p.x0) <= 12 * k) { onSnap(titles[i].id); return; }
      if (j !== lane) onLane(j);
      onSeek(p.f, !reduce);
      return;
    }
    // Let go after a drag or a hold: the canvas stays where it is, unless the
    // window was let go between two lanes (it settles on the nearer one with
    // a title). Let go on a dot (the one grown under the window), its title
    // lands in the middle, so the window stays on the dot. Otherwise, after
    // a beat, the lane's titles come into view if none is whole (settle).
    const hit = snapTarget(p);
    let jr = Math.round(p.jf);
    // Let go between two lanes, the one with a title near the window wins
    // over the nearer row with none (Andre, 2026-12-07, on desktop: a lane
    // "that doesn't have any title showing" pulled the canvas).
    const jLo = Math.floor(p.jf), jHi = Math.ceil(p.jf);
    if (jLo !== jHi && laneNear(jLo, p.f) !== laneNear(jHi, p.f)) jr = laneNear(jLo, p.f) ? jLo : jHi;
    if (!laneHas(jr)) jr = laneFor(p.f, jr);
    // Anywhere off a lane's landing, however little, it lands: the old cross-
    // lane snap no longer tidies a near miss.
    const between = Math.abs(p.jf - jr) > BETWEEN;
    if (hit >= 0) onSnap(titles[hit].id, true);
    else {
      if (between || jr !== Math.round(p.jf)) onLane(jr);
      settle(jr);
    }
    if (!p.held) { press.current = null; return; }
    tick();
    // The bar stays open while the canvas settles, then shrinks back.
    p.done = true;
    setClosing(true);
    if (reduce) close(p); else closeTimer.current = window.setTimeout(() => close(p), 180);
  };
  const cancel = () => {
    const p = press.current;
    press.current = null; clearTimeout(holdTimer.current); cancelAnimationFrame(edgeRaf.current); edgeRaf.current = 0;
    if (p && p.early && onHoldPhase) onHoldPhase('off');
    if (p && p.held) { startMorph('close'); setHeld(false); }
  };

  // Held: as tall as its lanes, 18 apart under the window's year, with no
  // year axis below them (Andre, 2026-12-07, on an iPhone Pro Max: "we barely
  // have enough space to see a single rail on the canvas area when that's
  // expanded"; it was 236, lanes 26 apart over a row of years). Six lanes
  // make 140 at the least.
  const heldPt = HELD_TOP + LANE_PT * Math.max(0, lanes.length - 1) + HELD_PAD;
  // Growing below (growBelow), the held bar reaches down to growBelow or the
  // screen's bottom, whichever comes first: the tab bar is covered whole,
  // never cut in two (Andre, 2026-12-07: "This view should fully cover the
  // bottom bar"). Its lanes spread to fill it, LANE_PT to LANE_MAX apart,
  // above the home indicator's room. Upward (Andre, 2026-12-07, choosing
  // "Rise only with no card"):
  // - With nothing docked on it, it rises just enough to keep the window's
  //   row under the finger (30 + 7j at rest, HELD_TOP + gap × j held), with
  //   the lanes below that row spread to fill the rest.
  // - With a card docked on it (a pinned character's, a guide's), its top
  //   stays where it was, so it never runs into the card ("not go above its
  //   previous max height so it doesn't touch the toaster"); its lanes then
  //   spread over the whole bar, the rest split above and below them, and
  //   the window glides to its lane's row as the bar grows.
  // Either way it rises further only if its lanes need more room.
  const below = held && slot ? Math.max(0, Math.min(growBelow, slot.bottom)) : 0;
  const nGaps = Math.max(0, lanes.length - 1);
  const clampGap = (g: number) => Math.max(LANE_PT, Math.min(LANE_MAX, g));
  let heldH = heldPt, gap = LANE_PT, laneTop = HELD_TOP;
  if (slot) {
    const safe = Math.min(below, slot.safe) / k;
    const room = rest + below / k - safe; // from the rest top to the home indicator's room
    if (slot.docked || !nGaps) {
      gap = nGaps ? clampGap((room - HELD_TOP - HELD_PAD) / nGaps) : LANE_PT;
      const used = HELD_TOP + gap * nGaps + HELD_PAD;
      const rise = Math.max(0, used - room);
      laneTop = HELD_TOP + Math.max(0, room - used) / 2;
      heldH = rest + below / k + rise;
    } else {
      const j = Math.max(0, Math.min(nGaps, slot.j));
      gap = j < nGaps ? clampGap((room + 6 - 7 * j - HELD_TOP - HELD_PAD) / (nGaps - j)) : LANE_PT;
      const rise = Math.max(HELD_TOP + gap * j - (30 + 7 * j), HELD_TOP + gap * nGaps + HELD_PAD - room);
      heldH = rest + below / k + rise;
    }
  }
  const h = (held ? heldH : rest) * k;
  if (held) geo.current = { gap, top: laneTop };
  // How far the top climbs (none with a card docked). The floating bar keeps
  // its top on the slot's and climbs by a negative margin, so its top and its
  // height are both laid out, frame by frame, on the same thread: grown with
  // a transform as well, the transform ran ahead on the compositor while the
  // height waited on a busy main thread, and the top dipped into the empty
  // slot (Andre, 2026-12-07: "a grey line above moving across the white area").
  const climb = held && slot ? Math.max(0, h - rest * k - below) : 0;
  // Fixed to the screen while held and while closing; back in its slot after.
  const floating = !!slot && (held || morph === 'close');
  React.useEffect(() => { if (slot && !held && morph !== 'close') setSlot(null); }, [slot, held, morph]);
  React.useEffect(() => { if (onHeight) onHeight(rest * k); }, [k, rest]);

  // ---- Drawing ----
  const p = press.current;
  const A = p && p.held ? p.A : 0;
  const xOf = (f: number) => (held && p ? heldX(f, A) : restX(f));
  const laneY = (j: number) => (held ? laneTop + gap * j : 30 + 7 * j) * k;
  const doomI = titles.findIndex((t) => t.id === 'doomsday');
  const tipI = held && p ? nearestIn(p.j, p.f) : -1;
  // Dragged on the small bar, the window is drawn under the finger at once
  // (the camera's width, centered on the finger's place), not where the
  // camera last rendered, so it never trails (Andre, 2026-12-07).
  const dragging = !!p && p.dragged && !held;
  const winF: [number, number] | null = held && p ? [p.f, p.f]
    : dragging && win ? (() => { const half = (win[1] - win[0]) / 2; return [Math.max(0, p.f - half), Math.min(1, p.f + half)] as [number, number]; })()
    : win;
  // Rest: the window's box spans the time and the lanes on screen; held: a
  // 40 × 15 box on the finger's lane.
  const winBox = (() => {
    if (!winF) return null;
    if (held && p) { const cx = heldX(p.f, A); return { left: cx - 20 * k, top: laneY(p.jf) - 7.5 * k, width: 40 * k, height: 15 * k }; }
    const x0 = restX(winF[0]) - 6 * k, x1 = restX(winF[1]) + 6 * k;
    const r0 = rows ? Math.max(-0.5, rows[0]) : -0.5, r1 = rows ? Math.min(lanes.length - 0.5, rows[1]) : lanes.length - 0.5;
    const top = (30 + 7 * r0) * k - 4 * k, bottom = (30 + 7 * r1) * k + 4 * k;
    return { left: x0, top, width: Math.max(12 * k, x1 - x0), height: Math.max(12 * k, bottom - top) };
  })();
  // Closing, the year keeps the held one's label until the bar is small
  // again (the canvas, still settling, would show a passing "c." year).
  const heldYear = React.useRef('');
  if (held && p) heldYear.current = I18N.storyLabel(titles[Math.max(0, tipI)]?.story || year);
  // A title with no story year of its own (Black Panther 3, Ghost Rider and
  // X-Men, where End to start opens) left the year blank: the nearest title
  // to the window's middle that has one names it instead (Notion "The phone's
  // time bar in End to start", 2026-12-08).
  const yearAt = (() => {
    if (year || !winF) return year;
    const fm = (winF[0] + winF[1]) / 2;
    let best = '', bd = Infinity;
    titles.forEach((t, i) => { const d = Math.abs(fOf(i) - fm); if (t.story && d < bd) { bd = d; best = t.story; } });
    return best;
  })();
  const yearOnly = held && p ? heldYear.current : morph === 'close' && heldYear.current ? heldYear.current : I18N.storyLabel(yearAt);
  // Story eras (approved 2026-12-12): the era joins the year, "2018–2023 ·
  // The Blip": the held title's era, else that of the title nearest the
  // window's middle. The bottom row keeps each era's starting year.
  const heldEra = React.useRef<number | null>(null);
  const SE = window.MCU_storyEras;
  const eraNow = (() => {
    if (!SE || !titles.length) return null;
    if (held && p && tipI >= 0) return SE.eraOfTitle(titles[tipI]);
    if (!winF) return null;
    const fm = (winF[0] + winF[1]) / 2;
    let best = 0, bd = Infinity;
    titles.forEach((t, i) => { const d = Math.abs(fOf(i) - fm); if (d < bd) { bd = d; best = i; } });
    return SE.eraOfTitle(titles[best]);
  })();
  if (held && p) heldEra.current = eraNow;
  const eraShown = (held && p) || (morph === 'close' && heldYear.current) ? heldEra.current : eraNow;
  // A story year that is a word ("Multiverse", "Outside time") gives the era alone.
  const yearText = yearOnly && eraShown != null && SE ? (/^\d/.test(String(yearOnly)) ? `${yearOnly} · ${SE.name(eraShown)}` : SE.name(eraShown)) : yearOnly;
  // Centered over the window, kept 16 from the edges (and clear of the
  // names column while held). The year's and Doomsday's widths are measured
  // after each change (an estimate until then).
  const doomRef = React.useRef<HTMLSpanElement | null>(null);
  const [widths, setWidths] = React.useState<[number, number]>([0, 0]);
  // Measured again once the web font is in (it is wider than the fallback).
  React.useEffect(() => { let on = true; if (document.fonts) document.fonts.ready.then(() => { if (on) redraw((c) => c + 1); }); return () => { on = false; }; }, []);
  React.useLayoutEffect(() => {
    const w: [number, number] = [yearRef.current ? yearRef.current.offsetWidth : 0, doomRef.current ? doomRef.current.offsetWidth : 0];
    if (Math.abs(w[0] - widths[0]) > 0.5 || Math.abs(w[1] - widths[1]) > 0.5) setWidths(w);
  });
  const yearW = widths[0] || String(yearText).length * 7.5 * k;
  const yearX = winBox ? Math.max((held ? C : L) + yearW / 2, Math.min(R - yearW / 2, winBox.left + winBox.width / 2)) : -999;
  // Doomsday sits at the margin on its own side of the bar: right-aligned at
  // 16 in Start to end, left-aligned in End to start, where its dot is near
  // the left (it stayed at the right, over the oldest titles). It hides while
  // the window's year would touch it.
  const doomLeft = doomI >= 0 && fOf(doomI) < 0.5;
  const doomW = widths[1] || 70 * k;
  const doomHidden = !!winBox && (doomLeft ? yearX - yearW / 2 - 6 * k < L + doomW : yearX + yearW / 2 + 6 * k > R - doomW);

  // The eras along the bottom (rest; they fade as the bar grows). A label
  // closer than 12 to the one before it hides.
  const marks: { key: string; x: number; text: string; year: boolean }[] = [];
  // A short bar (short phones) has no eras row.
  if (window.MCU_storyEras && rest >= 96) {
    const eraOf = window.MCU_storyEras.eraOf(titles), starts = window.MCU_storyEras.starts;
    let last = -1;
    titles.forEach((t, i) => { const e = eraOf[t.id]; if (e !== last && (e === 0 || starts[e - 1] !== null)) { marks.push({ key: 'e' + e, x: restX(fOf(i)), text: e === 0 ? tr('era.before', { year: starts[0] }) : String(starts[e - 1]), year: false }); last = e; } });
  }
  const markRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const [hiddenMarks, setHiddenMarks] = React.useState<string>('');
  // An era's label starts at its first title and stays inside the right
  // margin: End to start ends on "Before 2008", which ran off the screen.
  const [markWs, setMarkWs] = React.useState<string>('');
  const markW = markWs ? markWs.split(',').map(Number) : [];
  const markX = (i: number) => Math.min(marks[i].x, R - (markW[i] || 0));
  React.useLayoutEffect(() => {
    const ws = markRefs.current.slice(0, marks.length).map((el) => (el ? el.offsetWidth : 0)).join(',');
    if (ws !== markWs) setMarkWs(ws);
    // Read from the oldest era on, so "Before 2008" always stays and the
    // eras crowding it give way: from the left in Start to end, from the
    // right in End to start.
    const back = marks.length > 1 && marks[marks.length - 1].key === 'e0';
    const edge = { era: back ? Infinity : -Infinity, year: back ? Infinity : -Infinity }; const hide: number[] = [];
    const order = marks.map((_, i) => i);
    if (back) order.reverse();
    order.forEach((i) => {
      const el = markRefs.current[i];
      if (!el || !marks[i]) return;
      const kind = marks[i].year ? 'year' : 'era';
      const r = el.getBoundingClientRect();
      if (back ? r.right > edge[kind] - 12 * k : r.left < edge[kind] + 12 * k) hide.push(i); else edge[kind] = back ? r.left : r.right;
    });
    hide.sort((a, b) => a - b);
    const key = hide.join(',');
    if (key !== hiddenMarks) setHiddenMarks(key);
  });
  const hiddenSet = new Set(hiddenMarks ? hiddenMarks.split(',').map(Number) : []);

  // Each lane's rail: the Sacred Timeline from end to end, Earth-828 and
  // Earth-10005 on into Doomsday, the others from their first title to their last.
  const rails = lanes.map((k2, j) => {
    const own = titles.map((t, i) => [t, i] as const).filter(([t]) => (t.reality || '616') === k2);
    if (!own.length) return null;
    const s = k2 === '616' ? 0 : fOf(own[0][1]);
    const e = (k2 === '828' || k2 === '10005') && doomI >= 0 ? fOf(doomI) : k2 === '616' ? 1 : fOf(own[own.length - 1][1]);
    return { k: k2, j, x0: xOf(s), x1: xOf(e) };
  });
  const tr2 = (ms: number) => (reduce ? undefined : `${ms}ms cubic-bezier(.2,.8,.2,1)`);
  // The opening and closing glide (see morph).
  const EASE = morph === 'open' ? `${OPEN_MS}ms cubic-bezier(.25,.8,.25,1)` : `${CLOSE_MS}ms cubic-bezier(.2,.8,.2,1)`;
  const glideAll = (...props: string[]) => (morph && !reduce ? props.map((q) => `${q} ${EASE}`).join(', ') : undefined);
  const fade = reduce ? undefined : `opacity ${EASE}`;
  // Held, once the finger moves (see moved), the window and its year follow
  // it at once, even while the rest of the bar is still growing.
  const follow = held && !!p && p.moved;
  // The window glides with the canvas, on the camera's length and curve
  // (--cam-glide, set by glideTo in app.tsx; a zoom eases in and out).
  const camGlide = `var(--cam-glide, ${glide}ms cubic-bezier(.2,.8,.2,1))`;
  const winGlide = !held && !dragging && glide && !reduce ? ['left', 'top', 'width', 'height'].map((q) => `${q} ${camGlide}`).join(', ') : undefined;

  // Screen readers: two sliders, the year (by title) and the reality (by lane).
  const curI = (() => { const fm = winF ? (winF[0] + winF[1]) / 2 : 0; let b = 0, bd = Infinity; titles.forEach((_, i) => { const d = Math.abs(fOf(i) - fm); if (d < bd) { bd = d; b = i; } }); return b; })();
  const stepTitle = (d: number) => { const i = Math.max(0, Math.min(n - 1, curI + d)); const j = laneOf(titles[i]); if (j !== lane) onLane(j); onSnap(titles[i].id); };
  const stepLane = (d: number) => { let j = lane + d; while (j >= 0 && j < lanes.length && !laneHas(j)) j += d; if (j >= 0 && j < lanes.length) onLane(j); };
  const sliderKey = (e: React.KeyboardEvent, f: (d: number) => void) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); f(e.key === 'ArrowUp' && f === stepLane ? -1 : 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); f(e.key === 'ArrowDown' && f === stepLane ? 1 : -1); }
  };

  return (
    <div ref={ref} className={cn('p-timebar absolute right-0 bottom-0 left-0 z-41 touch-none border-t border-border bg-background select-none', held && 'held')}
      style={{ height: h, marginTop: -climb,
        ...(floating && slot ? { position: 'fixed', left: slot.left, width: slot.width, right: 'auto', top: slot.top, bottom: 'auto' } : null),
        // The same curves as everything else on the bar (EASE).
        transition: tr2(0) ? ['height', 'margin-top'].map((q) => `${q} ${held ? `${OPEN_MS}ms cubic-bezier(.25,.8,.25,1)` : `${CLOSE_MS}ms cubic-bezier(.2,.8,.2,1)`}`).join(', ') : undefined }}
      onPointerDown={down} onPointerMove={moveEv} onPointerUp={up} onPointerCancel={cancel}
      onTouchStart={(e) => e.stopPropagation()} onTouchMove={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}
      role="group" aria-label={tr('timebar.label')}>
      {/* The window's year above it, and Doomsday at the right. */}
      {/* With its era the readout is a step smaller, Doomsday's size, on
          Doomsday's line (Andre, 2026-12-12, on the board: 13, level with
          Doomsday). */}
      {winBox && <span ref={yearRef} className="p-tb-year absolute z-1 -translate-x-1/2 text-caption font-semibold whitespace-nowrap text-foreground tabular-nums"
        style={{ left: yearX, top: (held ? 10 : 8) * k, transition: follow ? undefined : glideAll('left', 'top') || (winGlide ? `left ${camGlide}` : undefined) }}>{yearText}</span>}
      {doomI >= 0 && <span ref={doomRef} className={cn('p-tb-doom absolute z-1 text-caption font-medium whitespace-nowrap text-muted-foreground', doomHidden && 'invisible')}
        style={{ ...(doomLeft ? { left: 16 * k } : { right: 16 * k }), top: (held ? 10 : 8) * k, transition: glideAll('top') }}>{tr('timebar.doomsday')}</span>}
      {/* The track: rails, dots and the window. */}
      <div className="p-tb-track pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {rails.map((r) => r && (
          <span key={r.k} className="absolute block h-px" data-lane={r.k}
            style={{ left: Math.max(held ? C : 0, r.x0), width: Math.max(1, Math.min(W, r.x1) - Math.max(held ? C : 0, r.x0)), top: laneY(r.j), background: realityColor(r.k),
              opacity: lit ? 0.15 : held && p && !laneNear(r.j, p.f) && r.j !== p.j ? (r.k === '616' ? 0.12 : 0.2) : r.k === '616' ? 0.3 : 0.55,
              transition: glideAll('left', 'width', 'top', 'opacity') }}/>
        ))}
        {titles.map((t, i) => {
          // Off the held track, a dot is left out, except while the bar opens
          // or closes: then it slides on or off past the edge.
          const x = xOf(fOf(i)); if (held && !morph && (x < C - 40 || x > W + 40)) return null;
          const j = laneOf(t), pin = lit ? lit.has(t.id) : false;
          const target = !!p && p.snap === i && (p.dragged || p.held);
          const size = (target ? (held ? 9 : 7) : held || pin ? 5 : 3) * k;
          const dimLane = held && p && !laneNear(j, p.f) && j !== p.j;
          return <span key={t.id} className="p-tb-dot absolute block -translate-1/2 rounded-full" data-id={t.id}
            style={{ left: x, top: laneY(j), width: size, height: size, background: pin ? 'var(--brand)' : target || (held && p && j === p.j) ? 'var(--foreground)' : realityColor(t.reality || '616'),
              opacity: lit && !pin ? 0.2 : dimLane ? 0.25 : 1, transition: glideAll('left', 'top', 'width', 'height', 'opacity') }}/>;
        })}
        {winBox && <span className={cn('p-tb-window absolute block border-[1.25px]', held ? 'rounded-[0.28125rem] border-foreground' : 'rounded-xs border-foreground/55 bg-foreground/5')}
          style={{ ...winBox, transition: follow ? undefined : glideAll('left', 'top', 'width', 'height', 'border-radius') || winGlide }}/>}
      </div>
      {/* Held: the names column, sliding in from the left edge as one panel
          (its names on it, the track going under it behind a fade), not
          fading in over the track; and a fade where the track runs on past
          the right edge. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-0 bottom-0 left-0" style={{ width: C + 30 * k, transform: held ? undefined : `translateX(${-(C + 30 * k)}px)`, transition: reduce ? undefined : `transform ${EASE}` }}>
          <span className="absolute top-[1px] bottom-0 left-0 bg-background" style={{ width: C }}/>
          <span className="absolute top-[1px] bottom-0 bg-linear-to-r from-background to-transparent" style={{ left: C, width: 30 * k }}/>
          {/* The lane names (measured even at rest, so the column is ready). */}
          {lanes.map((k2, j) => (
            <span key={k2} ref={(el) => { nameRefs.current[k2] = el; }} data-lane={k2}
              className={cn('p-tb-name absolute left-4 text-caption whitespace-nowrap', p && p.j === j ? 'font-semibold text-foreground' : 'font-medium text-muted-foreground', held && p && !laneNear(j, p.f) && j !== p.j && 'opacity-50')}
              style={{ top: (held ? laneTop + gap * j - 8 : 30 + 7 * j - 8) * k, transition: glideAll('top') }}>{tr('reality.' + k2)}</span>
          ))}
        </div>
      </div>
      <span className="pointer-events-none absolute top-[1px] right-0 bottom-0 bg-linear-to-l from-background to-transparent" style={{ width: 44 * k, opacity: held ? 1 : 0, transition: fade }} aria-hidden="true"/>
      {/* The eras (rest): they fade out first as the bar grows, staying where
          they are on screen, and come back last as it shrinks. */}
      {marks.map((m, i) => (
        <span key={m.key} ref={(el) => { markRefs.current[i] = el; }} className={cn('p-tb-era pointer-events-none absolute text-caption font-medium whitespace-nowrap text-muted-foreground', hiddenSet.has(i) && 'invisible')}
          style={{ left: markX(i), top: 73 * k + climb, opacity: held ? 0 : 1, transition: reduce ? undefined : `opacity ${held ? '140ms ease-out' : '180ms ease-out 100ms'}, top ${EASE}` }} aria-hidden="true">{m.text}</span>
      ))}
      {/* Screen readers: the year, by title, and the reality, by lane. */}
      <span role="slider" tabIndex={0} className="story-sr" aria-label={tr('timebar.yearSlider')} aria-valuemin={1} aria-valuemax={n} aria-valuenow={curI + 1}
        aria-valuetext={titles[curI] ? I18N.titleName(titles[curI]) + (titles[curI].story ? ', ' + titles[curI].story : '') : ''} onKeyDown={(e) => sliderKey(e, stepTitle)}/>
      <span role="slider" tabIndex={0} className="story-sr" aria-label={tr('timebar.realitySlider')} aria-valuemin={1} aria-valuemax={lanes.length} aria-valuenow={lane + 1}
        aria-valuetext={tr('reality.' + (lanes[lane] || '616'))} onKeyDown={(e) => sliderKey(e, stepLane)}/>
    </div>
  );
}

// Held, the app bar's second row (the sort, filters and collection) folds
// away and comes back on letting go (Andre, 2026-12-07: "the second top nav
// row isn't closing yet"), for the app's phone root: bar-fold while it folds,
// stays folded or unfolds (the row clipped to its measured height, --fold-h),
// bar-folded while the bar is pressed toward a hold or held. The canvas
// camera moves down by the same amount on the same curve (app.tsx), so the
// cards stay where they are while the canvas gains the row's room. The
// curve and times are the canvas glide's: 300 in, 260 out.
export const PHONE_BAR_FOLD = '[&.bar-fold_.m-toolrow]:max-h-(--fold-h) [&.bar-fold_.m-toolrow]:overflow-hidden [&.bar-fold_.m-toolrow]:transition-[max-height,margin-top,opacity] [&.bar-fold_.m-toolrow]:duration-260 [&.bar-fold_.m-toolrow]:ease-[cubic-bezier(.2,.8,.2,1)] [&.bar-fold.bar-folded_.m-toolrow]:duration-300 [&.bar-folded_.m-toolrow]:max-h-0 [&.bar-folded_.m-toolrow]:-mt-2.5 [&.bar-folded_.m-toolrow]:opacity-0 [&.bar-folded_.m-toolrow]:pointer-events-none motion-reduce:[&.bar-fold_.m-toolrow]:transition-none [:root.reduce-motion_&.bar-fold_.m-toolrow]:transition-none'
  // Held, the tab bar's buttons fade away as the bar starts to grow over them,
  // so it grows into an empty strip instead of wiping across the icons and
  // labels (Andre, 2026-12-07); they come back as it shrinks.
  + ' [&_.m-tabs>*]:transition-opacity [&_.m-tabs>*]:duration-150 [&_.m-tabs>*]:ease-out [&:has(.p-timebar.held)_.m-tabs>*]:opacity-0 motion-reduce:[&_.m-tabs>*]:transition-none [:root.reduce-motion_&_.m-tabs>*]:transition-none';

Object.assign(window, { PhoneTimeBar, PHONE_BAR_FOLD });
