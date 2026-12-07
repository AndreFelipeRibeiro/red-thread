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
// press, the finger still for 600 ms) grows the bar up over the canvas (236
// tall, 420 ms) around the window, which stays put, as does the canvas: the
// lane names in a column, lanes 26 apart, the track ×3. Held, it moves as
// freely; 48 pt zones at the edges scroll the track. The dot the window is
// nearest the window, on any lane (within 12 pt, 18 held), grows; let go
// there, its title lands centered.
// Otherwise letting go leaves the canvas where it is, unless the window is
// between two lanes (it settles on the nearer) or off that lane's titles
// (the nearest title on the bar lands). Phones have no tip over the window (Andre,
// 2026-12-07): the cards are right there.
//
// Sizes are the library's points; on the phone the root is 18px, so a point
// is fs/16 CSS px (k below). Hooks for the QA checks: `p-timebar`, `held`,
// `p-tb-dot`, `p-tb-window`, `p-tb-year`, `p-tb-doom`, `p-tb-era`,
// `p-tb-name`, `data-lane`.
import React from 'react';
import { cn } from '@/lib/utils';
import { realityColor } from './spatial-chrome';

type Title = import('../types/catalog').Title;

const TAP_PT = 6, HOLD_MS = 1000, STILL_MS = 600, SNAP_REST = 12, SNAP_HELD = 18, STILL_PT = 6, OPEN_MS = 420, CLOSE_MS = 260, LANE_PT = 26, EDGE_PT = 48, EDGE_WAIT = 80, EDGE_MAX = 900, STRETCH = 3, BETWEEN = 0.2;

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
}

export function PhoneTimeBar({ titles, places, lanes, window: win, rows, lane, year, lit, glide, onSeek, onLane, onLaneAt, onSnap, onHeight, rest = 96 }: PhoneTimeBarProps) {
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
  type Press = { done: boolean; id: number; x0: number; y0: number; t0: number; x: number; y: number; held: boolean; dragged: boolean; grab: number; f: number; A: number; ox: number; j: number; jt: number; jf: number; j0: number; yOpen: number; yb: number; moved: boolean; vert: boolean; stillX: number; stillY: number; stillSince: number; snap: number };
  const press = React.useRef<Press | null>(null);
  const [held, setHeld] = React.useState(false);
  const yearRef = React.useRef<HTMLSpanElement | null>(null);
  const [, redraw] = React.useState(0);
  const holdTimer = React.useRef(0);
  const edgeRaf = React.useRef(0);
  const closeTimer = React.useRef(0);
  const [closing, setClosing] = React.useState(false);
  // While the bar opens (420 ms) or closes (260 ms), everything on it glides
  // between its rest and held places, so it reads as one bar growing around
  // the window, not two interfaces swapping. Only then: while held, the track
  // follows the finger with no lag.
  const [morph, setMorph] = React.useState<false | 'open' | 'close'>(false);
  const morphTimer = React.useRef(0);
  const startMorph = (to: 'open' | 'close') => { if (reduce) return; clearTimeout(morphTimer.current); setMorph(to); morphTimer.current = window.setTimeout(() => setMorph(false), (to === 'open' ? OPEN_MS : CLOSE_MS) + 40); };
  React.useEffect(() => () => { clearTimeout(holdTimer.current); cancelAnimationFrame(edgeRaf.current); clearTimeout(closeTimer.current); clearTimeout(morphTimer.current); }, []);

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
    const dx = (fOf(i) - p.f) * (p.held ? S : R - L), dy = (laneOf(titles[i]) - p.jf) * (p.held ? LANE_PT : 7) * k;
    return Math.hypot(dx, dy);
  };
  // The dot a drag would land on if let go now: the nearest on any lane,
  // within 12 pt on the small bar (18 held).
  const snapTarget = (p: Press) => {
    let best = -1, bd = Infinity;
    titles.forEach((_, i) => { const d = barDist(p, i); if (d < bd) { bd = d; best = i; } });
    return best >= 0 && bd <= (p.held ? SNAP_HELD : SNAP_REST) * k ? best : -1;
  };
  const dwell = (p: Press) => {
    if (press.current !== p || p.held || p.done) return;
    const now = performance.now();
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
    p.j0 = p.jf; p.yOpen = p.yb; p.vert = false; p.moved = false;
    clearTimeout(closeTimer.current); setClosing(false);
    startMorph('open'); setHeld(true); tick();
  };
  const edgeLoop = () => {
    const p = press.current;
    if (!p || !p.held) { edgeRaf.current = 0; return; }
    const now = performance.now();
    const z = EDGE_PT * k;
    const into = p.x < z ? (z - p.x) / z : p.x > W - z ? -(p.x - (W - z)) / z : 0;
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
    const r = ref.current!.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now();
    const f = Math.max(0, Math.min(1, (x - L) / (R - L)));
    clearTimeout(closeTimer.current); setClosing(false);
    if (press.current && press.current.done) { startMorph('close'); setHeld(false); }
    // On the window, a drag carries it from where it is; elsewhere the
    // window first moves under the finger.
    const fw = win ? (win[0] + win[1]) / 2 : f;
    const onWin = !!win && x >= restX(win[0]) - 12 * k && x <= restX(win[1]) + 12 * k;
    const p: Press = { done: false, id: e.pointerId, x0: x, y0: y, t0: now, x, y, held: false, dragged: false, grab: onWin ? fw - f : 0, f: onWin ? fw : f, A: 0, ox: 0, j: lane, jt: lane, jf: lane, j0: lane, yOpen: y - r.height, yb: y - r.height, moved: false, vert: false, stillX: x, stillY: y, stillSince: now, snap: -1 };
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
    const yb = e.clientY - r.bottom;
    if (p.held && Math.hypot(x - p.x, yb - p.yb) > 0) p.moved = true;
    p.x = x; p.y = y; p.yb = yb;
    if (Math.hypot(x - p.stillX, y - p.stillY) >= STILL_PT * k) { p.stillX = x; p.stillY = y; p.stillSince = now; }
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
    // every 26 pt after 10, a quarter of the finger's speed); held, 26.
    if (!p.vert && Math.abs(yb - p.yOpen) >= (p.held ? 4 : 6) * k) { p.vert = true; p.yOpen = yb; }
    if (p.vert) {
      const jf = Math.max(0, Math.min(lanes.length - 1, p.j0 + (yb - p.yOpen) / ((p.held ? LANE_PT : 7) * k)));
      const j = Math.round(jf);
      if (j !== p.j) { p.j = j; tick(); }
      p.jf = jf;
      if (onLaneAt) onLaneAt(jf);
    }
    move(p);
    if (p.held && !edgeRaf.current) edgeRaf.current = requestAnimationFrame(edgeLoop);
  };
  const close = (p: Press) => { if (press.current === p) press.current = null; startMorph('close'); setHeld(false); setClosing(false); };
  const up = (e: React.PointerEvent) => {
    const p = press.current; if (!p || p.id !== e.pointerId || p.done) return;
    clearTimeout(holdTimer.current);
    cancelAnimationFrame(edgeRaf.current); edgeRaf.current = 0;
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
    // a title) or off that lane's titles (its nearest title lands).
    // Let go on a dot (the one grown under the window), its title lands in
    // the middle, so the window stays on the dot.
    const hit = snapTarget(p);
    let jr = Math.round(p.jf);
    if (!laneHas(jr)) jr = laneFor(p.f, jr);
    const between = Math.abs(p.jf - jr) > BETWEEN;
    const range = win || [0, 1];
    const onTitles = titles.some((t, i) => laneOf(t) === jr && fOf(i) >= range[0] && fOf(i) <= range[1]);
    // Off every title of that lane: the nearest title on the bar lands, on
    // whichever lane, not the window's own lane's far one.
    let near = -1, nd = Infinity;
    titles.forEach((_, i) => { const d = barDist(p, i); if (d < nd) { nd = d; near = i; } });
    if (hit >= 0) onSnap(titles[hit].id, true);
    else if (!onTitles && near >= 0) onSnap(titles[near].id, true);
    else if (between || jr !== Math.round(p.jf)) onLane(jr);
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
    if (p && p.held) { startMorph('close'); setHeld(false); }
  };

  const h = (held ? 236 : rest) * k;
  React.useEffect(() => { if (onHeight) onHeight(rest * k); }, [k, rest]);

  // ---- Drawing ----
  const p = press.current;
  const A = p && p.held ? p.A : 0;
  const xOf = (f: number) => (held && p ? heldX(f, A) : restX(f));
  const laneY = (j: number) => (held ? 44 + LANE_PT * j : 30 + 7 * j) * k;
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
  const yearText = I18N.storyLabel(held && p ? titles[Math.max(0, tipI)]?.story || year : year);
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
  // Doomsday (right-aligned at the 16 margin) hides while the window's year
  // would touch it.
  const doomHidden = !!winBox && yearX + yearW / 2 + 6 * k > R - (widths[1] || 70 * k);

  // The eras along the bottom (rest) or the years under the track (held). A
  // label closer than 12 to the one before it hides.
  const marks: { key: string; x: number; text: string; year: boolean }[] = [];
  // A short bar (short phones) has no eras row; held, the years show as usual.
  if (window.MCU_storyEras && rest >= 96) {
    const eraOf = window.MCU_storyEras.eraOf(titles), starts = window.MCU_storyEras.starts;
    let last = -1;
    titles.forEach((t, i) => { const e = eraOf[t.id]; if (e !== last) { marks.push({ key: 'e' + e, x: restX(fOf(i)), text: e === 0 ? tr('era.before', { year: starts[0] }) : String(starts[e - 1]), year: false }); last = e; } });
  }
  if (held && p && window.MCU_storyEras) {
    let lastY: number | null = null;
    titles.forEach((t, i) => {
      const y = window.MCU_storyEras.storyYear(t);
      if (y === null || y === lastY) return;
      lastY = y;
      const x = heldX(fOf(i), A);
      if (x >= C && x <= W) marks.push({ key: 'y' + y, x, text: String(y), year: true });
    });
  }
  const markRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const [hiddenMarks, setHiddenMarks] = React.useState<string>('');
  React.useLayoutEffect(() => {
    const right = { era: -Infinity, year: -Infinity }; const hide: number[] = [];
    markRefs.current.slice(0, marks.length).forEach((el, i) => {
      if (!el || !marks[i]) return;
      const kind = marks[i].year ? 'year' : 'era';
      const r = el.getBoundingClientRect();
      if (r.left < right[kind] + 12 * k) hide.push(i); else right[kind] = r.right;
    });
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
  // Held, once the finger moves, the window and its year follow it at once,
  // even while the rest of the bar is still growing.
  const follow = held && !!p && p.moved;
  const winGlide = !held && !dragging && glide && !reduce ? ['left', 'top', 'width', 'height'].map((q) => `${q} ${glide}ms cubic-bezier(.2,.8,.2,1)`).join(', ') : undefined;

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
      style={{ height: h, transition: tr2(0) ? `height ${held ? OPEN_MS : CLOSE_MS}ms cubic-bezier(.25,.8,.25,1)` : undefined }}
      onPointerDown={down} onPointerMove={moveEv} onPointerUp={up} onPointerCancel={cancel}
      onTouchStart={(e) => e.stopPropagation()} onTouchMove={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}
      role="group" aria-label={tr('timebar.label')}>
      {/* The window's year above it, and Doomsday at the right. */}
      {winBox && <span ref={yearRef} className="p-tb-year absolute z-1 -translate-x-1/2 text-label font-semibold whitespace-nowrap text-foreground tabular-nums"
        style={{ left: yearX, top: (held ? 9 : 7) * k, transition: follow ? undefined : glideAll('left', 'top') || (winGlide ? `left ${glide}ms cubic-bezier(.2,.8,.2,1)` : undefined) }}>{yearText}</span>}
      {doomI >= 0 && <span ref={doomRef} className={cn('p-tb-doom absolute z-1 text-caption font-medium whitespace-nowrap text-muted-foreground', doomHidden && 'invisible')}
        style={{ right: 16 * k, top: (held ? 10 : 8) * k, transition: glideAll('top') }}>{tr('timebar.doomsday')}</span>}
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
      {/* Held: the names column, the track sliding under it behind a fade,
          and a fade where the track runs on past the right edge. */}
      <span className="pointer-events-none absolute top-[1px] bottom-0 left-0 bg-background" style={{ width: C, opacity: held ? 1 : 0, transition: fade }} aria-hidden="true"/>
      <span className="pointer-events-none absolute top-[1px] bottom-0 bg-linear-to-r from-background to-transparent" style={{ left: C, width: 30 * k, opacity: held ? 1 : 0, transition: fade }} aria-hidden="true"/>
      <span className="pointer-events-none absolute top-[1px] right-0 bottom-0 bg-linear-to-l from-background to-transparent" style={{ width: 44 * k, opacity: held ? 1 : 0, transition: fade }} aria-hidden="true"/>
      {/* The lane names (measured even at rest, so the column is ready). */}
      <div className="pointer-events-none absolute top-0 left-0" style={{ opacity: held ? 1 : 0, transition: fade }} aria-hidden="true">
        {lanes.map((k2, j) => (
          <span key={k2} ref={(el) => { nameRefs.current[k2] = el; }} data-lane={k2}
            className={cn('p-tb-name absolute left-4 text-caption whitespace-nowrap', p && p.j === j ? 'font-semibold text-foreground' : 'font-medium text-muted-foreground', held && p && !laneNear(j, p.f) && j !== p.j && 'opacity-50')}
            style={{ top: (held ? 44 + LANE_PT * j - 8 : 30 + 7 * j - 8) * k, transition: glideAll('top') }}>{tr('reality.' + k2)}</span>
        ))}
      </div>
      {/* Eras (rest) or years with their ticks (held). */}
      {marks.map((m, i) => (
        <React.Fragment key={m.key}>
          {m.year && <span className="pointer-events-none absolute block w-px bg-border transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none" style={{ left: m.x, top: 194 * k, height: 5 * k }} aria-hidden="true"/>}
          <span ref={(el) => { markRefs.current[i] = el; }} className={cn('pointer-events-none absolute text-caption font-medium whitespace-nowrap text-muted-foreground', m.year ? 'p-tb-year-mark -translate-x-1/2 transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none' : 'p-tb-era', hiddenSet.has(i) && 'invisible')}
            style={{ left: m.x, top: (m.year ? 204 : held ? 204 : 73) * k, ...(m.year ? null : { opacity: held ? 0 : 1, transition: reduce ? undefined : `opacity ${EASE}, top ${EASE}` }) }} aria-hidden="true">{m.text}</span>
        </React.Fragment>
      ))}
      {/* Screen readers: the year, by title, and the reality, by lane. */}
      <span role="slider" tabIndex={0} className="story-sr" aria-label={tr('timebar.yearSlider')} aria-valuemin={1} aria-valuemax={n} aria-valuenow={curI + 1}
        aria-valuetext={titles[curI] ? I18N.titleName(titles[curI]) + (titles[curI].story ? ', ' + titles[curI].story : '') : ''} onKeyDown={(e) => sliderKey(e, stepTitle)}/>
      <span role="slider" tabIndex={0} className="story-sr" aria-label={tr('timebar.realitySlider')} aria-valuemin={1} aria-valuemax={lanes.length} aria-valuenow={lane + 1}
        aria-valuetext={tr('reality.' + (lanes[lane] || '616'))} onKeyDown={(e) => sliderKey(e, stepLane)}/>
    </div>
  );
}

Object.assign(window, { PhoneTimeBar });
