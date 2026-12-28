// What floats over the Spatial canvas (Notion "shadcn pass 2/5: Spatial
// canvas, cards and threads"): the zoom control, the band labels over each
// row, the whole-catalogue meter, the note shown when nothing matches, and the
// tooltip for a hovered thread.
//
// Moved out of app.tsx so they can be built on the design system: this file is
// listed with `@source` in src/index.css. Same content, same places; the app
// shell still decides when each shows and hands over what it needs.
//
// Class names the canvas code, the Escape ladder and the QA checks read are
// kept as hooks (`zoom-ctl`, `zoom-btn`, `zoom-val`, `band-label`,
// `spatial-overall`, `spatial-empty`, `line-tooltip`, `rest`, `touch`…); they
// carry no V3 styling any more. Inside the canvas (band labels) sizes stay in
// pixels, as the canvas has its own zoom; nothing here uses backdrop-filter.
import React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import * as B from './banners';
import { Button, buttonVariants } from '@/components/ui/button';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import { XIcon } from 'lucide-react';
import { ChevronDownIcon, InfoIcon, ScanIcon } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { NEXUS, nexusByBridge, NexusGlyph, NexusSeal, NexusCard, LaneNoteCard, type NexusEvent } from './nexus';
import { NEXUS_SNIPPETS } from '../data/snippets-data';
import { VideoSnippet, snippetFull } from './snippet';
import { turnLabelWith, eraTitlesWith } from '../data/eras-data';

const tr = (key: string, vars?: Record<string, unknown>) => window.MCU_I18N.tr(key, vars);

// A card floating over the canvas: the band labels, the meter, the empty note.
const FLOAT = 'border border-border bg-background shadow-sm';

/** − / value / +, bottom-left on desktop (Notion "Spatial: the zoom
 *  control overlaps title cards", 2026-11-16: bottom-right it sat on the next
 *  row of cards, which the timelines bring in at the right; bottom-left they
 *  leave empty, and it is clear of the open drawer) and
 *  top-right on phones, where it rests hidden and shows while zooming. The
 *  value is a button: a double-click (desktop) or a tap (phone) types a zoom.
 *  Opaque in dark too (the input tint mixed into the background), so a card
 *  passing under it never shows through the value. A fourth segment after +
 *  fits the whole canvas on screen (Notion "Canvas: a \"Fit to screen\" button
 *  beside the zoom control", Andre, 2026-12-17, picked A · scan): Lucide's
 *  scan, its tooltip, and dimmed (disabled) once everything is on screen. */
export function ZoomControl({ scale, min, max, touch, rest, edit, onEdit, onCommit, onCancel, onStep, onFit, fits, plain = false }: {
  scale: number; min: number; max: number; touch: boolean; rest: boolean; plain?: boolean;
  edit: string | null; onEdit: (v: string | null) => void; onCommit: () => void; onCancel: () => void;
  onStep: (factor: number) => void; onFit: () => void; fits: boolean;
}) {
  // Phones (Notion "The Multiverse on phones: visit marks and the reality in
  // the count pill", Andre, 2026-12-02: "Share the top, and maybe make the
  // zoom a bit smaller"): as tall as the count pill, − and + w-8 and the
  // level min-w-11; each target is padded to at least 44 × 44 by an invisible
  // area past its edge (− leftward, + rightward, all of them up and down).
  const btn = cn('zoom-btn h-auto rounded-none border-0 p-0 leading-none text-muted-foreground shadow-none hover:bg-muted hover:text-foreground focus-visible:ring-inset disabled:opacity-30 active:not-disabled:scale-92 motion-reduce:active:scale-100 [:root.reduce-motion_&]:active:scale-100',
    touch ? 'relative w-8 text-heading after:absolute after:-inset-y-2' : 'w-6 text-heading');
  const val = cn('zoom-val min-w-12 border-x border-border px-1 py-[5px] text-center text-label text-muted-foreground tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset',
    touch && 'relative min-w-11 py-0 after:absolute after:inset-x-0 after:-inset-y-2');
  const start = String(Math.round(scale * 100));
  return (
    <div className={cn('zoom-ctl absolute flex items-stretch gap-px rounded-md border border-input bg-(--control-surface) shadow-xs',
      // On phones the targets reach past the box, so it doesn't clip them.
      !touch && 'overflow-hidden',
      touch
        // Far out (cam-far, app.tsx) it shows and hides at once: while it
        // faded, the canvas-sized lines layer under it became a GPU layer
        // for the fade (Notion "Phone, the Multiverse crashes zoomed far out").
        ? 'touch top-3 right-3 z-22 box-border h-[max(26px,1.625rem)] transition-opacity duration-250 motion-reduce:transition-none [.viewport:has(>.canvas.cam-far)_&]:transition-none [.viewport:has(>.canvas.cam-far)_&_*]:transition-none'
        // Story order: plain − level + at the minimap's right end, no box
        // (Realities, Round 6, Z-E).
        : plain ? 'plain z-31 right-3 bottom-[59px] border-0 bg-transparent shadow-none [&_.zoom-val]:border-x-0 [&_.zoom-val]:font-semibold [&_.zoom-val]:text-foreground [&_.zoom-btn]:w-7 [&_.zoom-btn]:rounded-md'
        : 'bottom-4 left-4',
      touch && rest && 'rest pointer-events-none opacity-0 focus-within:pointer-events-auto focus-within:opacity-100')}>
      <Button variant="ghost" className={cn(btn, touch && 'rounded-l-md after:-left-3 after:right-0')} onClick={() => onStep(1 / 1.15)} disabled={scale <= min + 1e-4} aria-label={tr('canvas.zoomOut')}>&minus;</Button>
      {edit != null
        ? <input className={cn(val, 'edit w-12 bg-foreground/6 text-foreground', touch && 'w-11')} autoFocus value={edit} inputMode="decimal"
            onChange={(e) => onEdit(e.target.value)} onBlur={onCommit}
            onKeyDown={(e) => { if (e.key === 'Enter') onCommit(); if (e.key === 'Escape') onCancel(); }}/>
        : <button type="button" className={cn(val, 'cursor-pointer hover:text-foreground')}
            onClick={touch ? () => onEdit(start) : undefined}
            onDoubleClick={touch ? undefined : () => onEdit(start)}
            title={tr(touch ? 'canvas.zoomTypeTouch' : 'canvas.zoomTypeDesktop')}>{start}%</button>}
      {/* Phones: + sits between two buttons now, so it is a full 44 wide
          itself; the fit button takes its target past the right edge. */}
      <Button variant="ghost" className={cn(btn, touch && 'w-11 after:inset-x-0')} onClick={() => onStep(1.15)} disabled={scale >= max - 1e-4} aria-label={tr('canvas.zoomIn')}>+</Button>
      {/* Plain (beside the time bar): a short hairline before it, as between
          the time bar's own groups; boxed: the segments' own border. */}
      {plain && !touch && <span aria-hidden="true" className="zoom-sep mx-0.5 my-1.5 w-px self-stretch bg-border"/>}
      {/* A plain <button> with the Button styles, not <Button>: under React 18
          the library Button takes no ref, so the tooltip had nothing to anchor
          to and never opened (Notion "Canvas: the Fit to screen tooltip never
          appears"). The video snippet's full-screen button does the same. */}
      <Tooltip>
        <TooltipTrigger delay={400} render={
          <button type="button" data-slot="button" className={cn(buttonVariants({ variant: 'ghost' }), btn, 'zoom-fit', !(plain && !touch) && 'border-l border-border', plain && !touch && 'w-6!', touch && 'rounded-r-md after:left-0 after:-right-3')}
            onClick={onFit} disabled={fits} aria-label={tr('canvas.fit')}/>
        }>
          <ScanIcon aria-hidden="true" className="size-4"/>
        </TooltipTrigger>
        <TooltipContent side="top">{tr('canvas.fit')}</TooltipContent>
      </Tooltip>
    </div>
  );
}

/** A row's name over the Release (phase) and Chronological (era) timelines,
 *  and in By Phase its count ("Phase 1 4/6"): a pill that hugs its words, as
 *  on the landing view (Andre, 2026-11-16: the dashed meters were busy). In
 *  canvas pixels. The labels wait for the cards after a new layout, then
 *  fade in with a small rise (`lines-settling` / `bands-settling` on the
 *  canvas). */
export function BandLabel({ x, y, phase, plain, touch, count = null, children }: {
  x: number; y: number; phase?: number | null; plain: boolean; touch: boolean;
  count?: { seen: number; released: number } | null; children: React.ReactNode;
}) {
  return (
    <div className={cn('band-label pointer-events-none absolute top-0 left-0 z-1 rounded-lg text-body font-semibold tracking-tight whitespace-nowrap', FLOAT,
      touch ? 'w-[240px] px-[11px] pt-[7px] pb-[8px]' : 'w-[420px] px-[13px] pt-[8px] pb-[9px]', plain && 'plain w-auto',
      phase ? 'phase text-(--band)' : 'text-muted-foreground',
      '[transition:opacity_320ms_ease_60ms,top_420ms_cubic-bezier(.2,.8,.2,1)_60ms] motion-reduce:[transition:opacity_200ms_ease]',
      '[.canvas.zl-scrub_&]:opacity-0 [.canvas.lines-settling_&]:top-[10px] [.canvas.lines-settling_&]:opacity-0 [.canvas.lines-settling_&]:transition-none [.canvas.bands-settling_&]:top-[10px] [.canvas.bands-settling_&]:opacity-0 [.canvas.bands-settling_&]:transition-none',
      'motion-reduce:[.canvas.lines-settling_&]:top-0 motion-reduce:[.canvas.bands-settling_&]:top-0')}
      style={{ transform: `translate(${x}px, ${y}px)` }}>
      {children}
      {count && <span className="band-count ml-2 font-semibold tabular-nums text-foreground" title={tr('progress.seen', { seen: count.seen, n: count.released })}>{count.seen}/{count.released}</span>}
    </div>
  );
}

/** On the canvas (app.tsx adds `cam-far`): far out on a touch device nothing
 *  inside it animates, since every animation makes a GPU layer for its length
 *  and far out all of them are on screen at once (Notion "Phone, the
 *  Multiverse crashes zoomed far out"). Written here, a file Tailwind scans. */
export const CAM_FAR = '[&.cam-far_*]:transition-none! [&.cam-far_*]:animate-none!';

/** A clearing of the canvas's own color behind a lane's name and its
 *  notes, so a line that crosses them (a Nexus stub on phones, a bridge, a
 *  connection line) passes behind instead of striking them through (Andre,
 *  2026-12-12, across a few rounds: "Let's see the halo"; the count "feels
 *  like it's blending in with the grey connection lines"; "a bit smaller";
 *  "Tighten to 1px"; then "less about the blur … but also the size of the
 *  background box"). A patch rather than a halo around the letters, which
 *  left the lines showing between the words; drawn as ::before, cut to the
 *  letters' height (the line box runs a few px above and below them) with a
 *  1px edge, so the label keeps its size for the collision checks. Its
 *  color is the canvas gradient's at the label's height on screen (--halo,
 *  haloAt below), with the era shading where a label sits in a shaded era
 *  (split at the era line where it crosses one), so it doesn't show as a
 *  box (Andre, 2026-12-12: "still grey box here", over The Multiverse). z-1 lifts it over the
 *  connection lines, drawn after this layer, and keeps it under the cards
 *  (z-10). */
const HALO = "z-1 before:absolute before:-inset-x-px before:top-[2px] before:bottom-px before:-z-1 before:rounded-[2px] before:[background:var(--halo)] before:content-['']";

/** A reality's color token, as a CSS value. */
export const realityColor = (k: string) => `var(--reality-${['616', 'tva', 'whatif', '828', '10005', '86445'].includes(k) ? k : 'visited'})`;

type LaneBand = { lane: string; x: number; x1: number; y: number; count: number };
type Pos = Record<string, { x: number; y: number }>;

/** Story order's lanes on desktop (Notion "Realities", Round 6, approved
 *  2026-11-29), drawn under the cards in canvas pixels: one thin track per
 *  reality through its titles' posters, its name sitting on the track (and
 *  sticking to the left edge as the canvas pans), dashed bridges where a story
 *  crosses into another lane, Earth-828 and Earth-10005 bending into Doomsday,
 *  and a small mark under a title that visits an Earth with no lane of its
 *  own. No boxes and no gridlines: time lives in the minimap. Labels keep
 *  their screen size at any zoom. */
export function LaneLayer({ bands, positions, card, view, width, height, hot = null, gaps = [], phone = false, onBridgeGo = null, onLaneName = null, onLaneGo = null, eras = null }: {
  bands: LaneBand[]; positions: Pos; card: { w: number; h: number };
  /** Phones (Notion "Multiverse (Mobile) build 4/5"): the tracks and names
   *  only. A track runs from the lane's first title to its last (a lane of
   *  one title has none), and no bridges, starts or notes. */
  phone?: boolean;
  view: { x: number; y: number; scale: number }; width: number; height: number;
  /** A lane hovered on the time bar: its track and name stand out. */
  hot?: string | null;
  /** The story's long jumps (computeLayout): named on the Sacred Timeline. */
  gaps?: { x0: number; x1: number; years: number }[];
  /** A bridge clicked: go to one of its two ends (app.tsx picks which). */
  onBridgeGo?: ((ends: [string, string]) => void) | null;
  /** A lane's name or track under the pointer (or null): the time bar lights its line. */
  onLaneName?: ((k: string | null) => void) | null;
  /** A lane's start clicked ("Earth-828 begins"): go to that lane. */
  onLaneGo?: ((k: string) => void) | null;
  /** The desktop Multiverse's eras (EraLayer), so a label's clearing takes
   *  the era shading behind it (HALO). */
  eras?: EraRun[] | null;
}) {
  // A bridge under the pointer (Notion "The Multiverse: wayfinding across
  // lanes", W3): it thickens and a card at the pointer says where it leads.
  const [over, setOver] = React.useState<null | { key: string; x: number; y: number }>(null);
  // Phones: the Nexus event a tap opened, and the bottom of its card's row
  // on screen (its card opens below the row).
  // A turning point picked in search opens its card the same way on phones
  // (`turn`, with no event); on desktop a Nexus event's sits by its seal
  // (`left`).
  const [tapped, setTapped] = React.useState<null | { ev: NexusEvent | null; turn?: number; top: number; left?: number }>(null);
  // The card stays over the canvas: where it would run under the time bar
  // (or the tab bar), it rises until it clears it, over the row's lower half.
  const tapRef = React.useRef<HTMLElement | null>(null);
  const setTapEl = (el: HTMLElement | null) => { tapRef.current = el; };
  const [tapTop, setTapTop] = React.useState<number | null>(null);
  React.useLayoutEffect(() => {
    if (!tapped || !tapRef.current) { setTapTop(null); return; }
    const bar = document.querySelector('.p-timebar') || document.querySelector('.m-navbar');
    const limit = (bar ? bar.getBoundingClientRect().top : window.innerHeight) - 8, h = tapRef.current.offsetHeight;
    setTapTop(Math.max(8, Math.min(tapped.top, limit - h)));
  }, [tapped]);
  // What If…?'s lane note: open on hover (the popover's own) and on focus.
  const [noteOpen, setNoteOpen] = React.useState(false);
  // A clip in full screen (snippet.tsx) keeps its card, to come back to:
  // turning the phone there moves the view, and on iPhone the card's own
  // video is the one in full screen.
  React.useEffect(() => { if (!snippetFull()) setTapped(null); }, [view.x, view.y, view.scale]);
  // A turning point or Nexus event picked in search (app.tsx MCU_searchGo,
  // once the camera has arrived): its card opens as a tap opens it, below
  // its title's card; on desktop a Nexus event's opens by its seal (Andre,
  // 2026-12-14: "It's not very clear" on phones).
  React.useEffect(() => {
    const onFound = (e: Event) => {
      const d = (e as CustomEvent<{ nexus: string | null; turn: number | null; title: string }>).detail;
      const ev = d.nexus ? NEXUS[d.nexus] || null : null;
      const node = ev ? document.querySelector('[data-nexus-node="' + ev.id + '"]') : null;
      const card = document.querySelector('.card[data-id="' + d.title + '"]');
      const at = (phone ? card : node || card);
      if (!at || (!ev && !d.turn)) return;
      const r = at.getBoundingClientRect();
      setTapped({ ev, turn: ev ? undefined : d.turn ?? undefined, top: r.bottom + 12, left: phone ? undefined : Math.max(8, Math.min(r.right - 8, window.innerWidth - 352)) });
    };
    window.addEventListener('mcu:search-card', onFound);
    return () => window.removeEventListener('mcu:search-card', onFound);
  }, [phone]);
  React.useEffect(() => {
    if (!tapped) return;
    const off = (e: PointerEvent) => { const t = e.target as Element; if (!t.closest('.nexus-tap-card, .nexus-node') && !snippetFull()) setTapped(null); };
    document.addEventListener('pointerdown', off, true);
    return () => document.removeEventListener('pointerdown', off, true);
  }, [tapped]);
  // A lane's name or track under the pointer: its track doubles its width
  // here and its line on the time bar thickens (Andre, 2026-11-30: hovering
  // the timeline should do something). A lane start under the pointer, too.
  const [laneOver, setLaneOver] = React.useState<string | null>(null);
  const [stubOver, setStubOver] = React.useState<string | null>(null);
  const laneHover = (k: string | null) => { setLaneOver(k); if (onLaneName) onLaneName(k); };
  React.useEffect(() => () => { if (onLaneName) onLaneName(null); }, []);
  const { w: W, h: H } = card;
  const lane = (k: string) => bands.find((b) => b.lane === k);
  const trackY = (b: LaneBand) => b.y + W * 0.75;
  const p = (id: string) => positions[id];
  const k = 1 / view.scale; // canvas px per screen px
  // The lanes' lines' unit: on a desktop a screen pixel at any zoom, so far
  // out a line is 1.5px, not under a pixel (it flickered lighter and darker
  // as the camera settled, Motion pass, Andre, 2026-12-14); phones cap it.
  const lw = phone ? Math.min(4, k) : k;
  // The canvas gradient's color at a height on the canvas, as the viewport
  // paints it (shell.tsx VIEWPORT, top to bottom in oklab): a label's
  // clearing takes it, so it blends with the ground behind it (HALO).
  const vpH = (typeof document !== 'undefined' && document.querySelector<HTMLElement>('.viewport')?.clientHeight) || 800;
  const haloAt = (y: number) => `color-mix(in oklab, var(--canvas-top), var(--canvas-bottom) ${Math.round(Math.min(100, Math.max(0, ((y * view.scale + view.y) / vpH) * 100)))}%)`;
  // The same, with EraLayer's shading (every other era, foreground at 3.5%)
  // where the label sits in a shaded era: a hard-stop gradient across the
  // label, split at each era line it crosses. x0 is the label's left on the
  // canvas, w its width in its own px (screen px: labels are scaled by k).
  const haloFor = (x0: number, w: number | undefined, y: number) => {
    const base = haloAt(y);
    if (!eras || !eras.length) return base;
    // (--era-shade: 3.5%, or 0% while the stripes are away: index.css, eras-quiet.)
    const shade = `color-mix(in srgb, ${base}, var(--foreground) var(--era-shade, 3.5%))`;
    const ww = (w || 160) + 2, px = (cx: number) => Math.round((cx - x0) / k + 1);
    const stops: string[] = [];
    let at = 0, open = false;
    for (const r of eras) {
      if (r.e % 2 !== 1) continue;
      const a = Math.max(0, px(r.x0)), b = Math.min(ww, px(r.x1));
      if (b <= a) continue;
      stops.push(`${base} ${at}px ${a}px`, `${shade} ${a}px ${b}px`); at = b; open = true;
    }
    if (!open) return base;
    stops.push(`${base} ${at}px`);
    return `linear-gradient(to right, ${stops.join(', ')})`;
  };
  type Bridge = { label: string; from: string; to: string; ends: [string, string] };
  const paths: { d: string; color: string; dash?: boolean; key: string; op?: number; bridge?: Bridge; lane?: string; go?: string }[] = [];
  // `end`: the note's right edge sits at x (End to start's mirrored notes).
  const labels: { x: number; y: number; text: string; color: string; key: string; strong?: boolean; center?: boolean; end?: boolean; go?: string; glyph?: boolean }[] = [];
  const dots: { x: number; y: number; color: string; key: string }[] = [];
  const doom = p('doomsday') && lane('616') ? p('doomsday') : null;
  // End to start (?order=desc) lays the story out right to left: a lane's
  // first title is its rightmost, and the lanes reach Doomsday from the
  // right (Notion "The Multiverse: lines into Doomsday bend the wrong way in
  // End to start", 2026-12-08: the runs overshot Doomsday and hooked back,
  // and "Earth-86445 begins" sat at its last title). Read from the layout:
  // the earliest and latest story years on the canvas.
  const rev = React.useMemo(() => {
    let lo: { y: number; x: number } | null = null, hi: { y: number; x: number } | null = null;
    (window.TITLES as TimeTitle[]).forEach((t) => {
      const q = positions[t.id], m = q && /(\d{3,4})/.exec(t.story || '');
      if (!m) return;
      const yr = /BC/.test(t.story || '') ? -Number(m[1]) : Number(m[1]);
      if (!lo || yr < lo.y) lo = { y: yr, x: q.x };
      if (!hi || yr > hi.y) hi = { y: yr, x: q.x };
    });
    return !!(lo && hi && (lo as { x: number }).x > (hi as { x: number }).x);
  }, [positions]);
  // A lane's first title in story order.
  const firstX = (b: LaneBand) => (rev ? b.x1 : b.x);
  // Tracks: a hairline through each lane's posters; Earth-828 and Earth-10005
  // run on into Doomsday and bend up into it.
  bands.forEach((b) => {
    const y = trackY(b), c = realityColor(b.lane);
    const into = doom && (b.lane === '828' || b.lane === '10005');
    if (phone && !into) {
      // Same opacities as desktop: the Sacred Timeline at 30%, the rest at 55%.
      if (b.x1 > b.x) paths.push({ key: 'track-' + b.lane, lane: b.lane, color: c, op: b.lane === '616' ? 0.3 : 0.55, d: `M ${firstX(b) + W / 2} ${y} L ${(rev ? b.x : b.x1) + W / 2} ${y}` });
      return;
    }
    // Phones bend these two into Doomsday too, with their notes: they show
    // the worlds meeting there (Andre, 2026-12-08: "these lines are not
    // showing on mobile, they are important to explain the worlds meeting
    // and colliding on Doomsday").
    if (into) {
      // Earth-828, the higher lane, turns up first and Earth-10005 runs on
      // past it, so the two never cross: mirrored in End to start.
      const s = rev ? -1 : 1;
      const ex = doom.x + W / 2 + (b.lane === '828' ? -10 : 10) * s, r = 40 * Math.min(4, k);
      paths.push({ key: 'track-' + b.lane, lane: b.lane, color: c, op: 0.55, d: `M ${firstX(b) + W / 2} ${y} L ${ex - r * s} ${y} Q ${ex} ${y} ${ex} ${y - r} L ${ex} ${doom.y + H}` });
      labels.push({ key: 'into-' + b.lane, x: ex - 12 * k * s, y: y - 26 * k, text: tr('lanes.intoDoomsday'), color: c, center: false, end: rev });
    } else {
      // One opacity per lane, the same as its line on the time bar (616 at
      // 30%, the rest at 55%; Andre, 2026-11-30, "matching the time bar").
      // Each track starts at its lane's first title (End to start: its
      // rightmost), so it draws itself in along the story (below).
      const a = b.lane === '616' ? 40 : b.x + W / 2, z = b.lane === '616' ? width - 40 : b.x1 + W / 2;
      paths.push({ key: 'track-' + b.lane, lane: b.lane, color: c, op: b.lane === '616' ? 0.3 : 0.55, d: rev ? `M ${z} ${y} L ${a} ${y}` : `M ${a} ${y} L ${z} ${y}` });
    }
  });
  // Bridges, as drawn in Round 6: from a title's card to a card (or a track)
  // in another lane.
  const vcurve = (x1: number, y1: number, x2: number, y2: number) => { const m = (y1 + y2) / 2; return `M ${x1} ${y1} C ${x1} ${m} ${x2} ${m} ${x2} ${y2}`; };
  const nameOf = (id: string) => { const t = (window.TITLES as TimeTitle[]).find((x) => x.id === id); return t ? window.MCU_I18N.titleName(t) : id; };
  // The card bridges join, and the edge they leave or land on (a bridge
  // leaves from the top center when its other lane is above, the bottom
  // center when it's below; never the sides).
  const BRIDGES: [string, string, string][] = [['loki-escapes', 'endgame', 'loki-s1'], ['multiverse', 'loki-s1', 'what-if']];
  const edgeOf = (from: string, to: string) => { const a = p(from), b = p(to); return a && b ? (b.y < a.y ? 'top' : 'bottom') : null; };
  // A shared edge (Nexus events, Round 2 · v3, Andre: "yes split them"): a
  // card with one bridge landing and one leaving through the same edge (Loki
  // season 1) takes the landing one at its left third and the leaving one at
  // its right third, mirrored in End to start, so the node clearly sits on
  // the leaving one. Otherwise both stay at the center.
  const attachX = (id: string, edge: 'top' | 'bottom', leaving: boolean) => {
    const a = p(id);
    // A bridge leaving its card's top lands on the other card's bottom.
    const lands = BRIDGES.some(([, f, t]) => t === id && (edgeOf(f, t) === 'top' ? 'bottom' : 'top') === edge);
    const leaves = BRIDGES.some(([, f, t]) => f === id && edgeOf(f, t) === edge);
    if (!(lands && leaves)) return a.x + W / 2;
    return a.x + (leaving !== rev ? (2 * W) / 3 : W / 3);
  };
  // Nexus events (approved 2026-12-12, direction B): a bridge that starts a
  // branch carries a node where it leaves its card, and its label reads
  // "Nexus event · the 2012 Loki escapes" after the glyph.
  const nodes: { key: string; x: number; y: number; ev: NexusEvent; up: boolean }[] = [];
  const bridge = (key: string, from: string, to: string, text: string, color: string) => {
    const a = p(from), b = p(to);
    if (!a || !b) return;
    const up = b.y < a.y;
    const x1 = attachX(from, up ? 'top' : 'bottom', true), y1 = up ? a.y : a.y + H;
    const x2 = attachX(to, up ? 'bottom' : 'top', false), y2 = up ? b.y + H : b.y;
    const ev = nexusByBridge(key);
    paths.push({ key, color, dash: true, d: vcurve(x1, y1, x2, y2), bridge: { label: text, from: nameOf(from), to: nameOf(to), ends: [from, to] } });
    labels.push({ key: key + '-l', x: (x1 + x2) / 2 + 10 * k, y: (y1 + y2) / 2, text: ev ? tr('nexus.head', { label: text }) : text, color, glyph: !!ev });
    if (ev) nodes.push({ key, x: x1, y: y1, ev, up });
  };
  // Phones (Round 2, the phone stub): no full bridges, so a Nexus event
  // keeps B's look with a short dashed stub of its bridge out of the card's
  // edge toward the lane, an 18px node (a 44px tap target) and its label
  // with an arrow ("↑ the 2012 Loki escapes"). A tap opens the card below
  // the row.
  if (phone) {
    Object.values(NEXUS).forEach((ev) => {
      const a = p(ev.id), b = p(ev.to);
      if (!a || !b) return;
      const up = b.y < a.y, x = a.x + W / 2, y1 = up ? a.y : a.y + H, len = 38 * k, y2 = up ? y1 - len : y1 + len;
      paths.push({ key: 'nexus-stub-' + ev.id, color: realityColor(ev.lane), dash: true, op: 0.9, d: `M ${x} ${y1} L ${x} ${y2}` });
      // The label starts at the stub's far end, clear of the lane's name,
      // which sits just above the cards.
      labels.push({ key: 'nexus-stub-l-' + ev.id, x: x - 6 * k, y: up ? y2 - 20 * k : y2 + 4 * k, text: (up ? '↑ ' : '↓ ') + tr(ev.label), color: realityColor(ev.lane) });
      nodes.push({ key: 'nexus-stub-' + ev.id, x, y: y1, ev, up });
    });
  }
  // Bridges, starts and notes are desktop's: phones draw tracks and names.
  if (!phone) {
    bridge('loki-escapes', 'endgame', 'loki-s1', tr('lanes.bridge.lokiEscapes'), realityColor('tva'));
    bridge('multiverse', 'loki-s1', 'what-if', tr('lanes.bridge.multiverse'), realityColor('whatif'));
    const tva = lane('tva'), dp = p('deadpool-3');
    if (tva && dp && dp.y > trackY(tva)) {
      const x = dp.x + W / 2;
      paths.push({ key: 'tva-steps-in', color: realityColor('tva'), dash: true, d: `M ${x} ${trackY(tva)} L ${x} ${dp.y}`,
        bridge: { label: tr('lanes.bridge.tvaStepsIn'), from: tr('reality.tva'), to: nameOf('deadpool-3'), ends: [(window.TITLES as TimeTitle[]).filter((t) => t.reality === 'tva').slice(-1)[0]?.id || 'loki-s2', 'deadpool-3'] } });
      labels.push({ key: 'tva-steps-in-l', x: x + 10 * k, y: dp.y - 60 * k, text: tr('lanes.bridge.tvaStepsIn'), color: realityColor('tva') });
    }
    const xm = lane('10005'), mv = p('marvels');
    if (xm && mv && trackY(xm) > mv.y + H) {
      const x = mv.x + W / 2;
      paths.push({ key: 'xmen', color: realityColor('10005'), dash: true, d: `M ${x} ${mv.y + H} L ${x} ${trackY(xm)}`,
        bridge: { label: tr('lanes.bridge.xmenEarth'), from: nameOf('marvels'), to: tr('reality.10005'), ends: ['marvels', 'deadpool-3'] } });
      dots.push({ key: 'xmen-dot', x, y: trackY(xm), color: realityColor('10005') });
      labels.push({ key: 'xmen-l', x: x + 10 * k, y: trackY(xm) - 24 * k, text: tr('lanes.bridge.xmenEarth'), color: realityColor('10005') });
    }
    // Where a lane begins (W2): on the Sacred Timeline, a short dashed stub in
    // that lane's color, toward it, with its name, at its first title's place.
    // Lanes a bridge leads into (Outside time, What If…?, Earth-10005) have
    // their bridge instead.
    const main = lane('616');
    if (main) {
      const my = trackY(main);
      bands.filter((b) => (b.lane === '828' || b.lane === '86445')).forEach((b) => {
        const x = firstX(b) + W / 2, down = b.y > main.y, len = 90, c = realityColor(b.lane);
        const y2 = down ? my + len : my - len;
        // A click on the stub or its name goes to the lane (Andre, 2026-11-30).
        paths.push({ key: 'begins-' + b.lane, go: b.lane, color: c, dash: true, op: 0.8, d: `M ${x} ${my} L ${x} ${y2}` });
        dots.push({ key: 'begins-dot-' + b.lane, x, y: my, color: c });
        labels.push({ key: 'begins-l-' + b.lane, go: b.lane, x, y: down ? y2 + 6 * k : y2 - 22 * k, text: (down ? '↓ ' : '↑ ') + tr('lanes.begins', { reality: tr('reality.' + b.lane) }), color: c, center: true });
      });
      // The story's long jumps, named on the main track (W5).
      const nf = new Intl.NumberFormat(document.documentElement.lang || 'en');
      gaps.forEach((g, i) => {
        const n = g.years >= 1000 ? Math.round(g.years / 100) * 100 : Math.round(g.years / 10) * 10;
        labels.push({ key: 'gap-' + i, x: (g.x0 + g.x1) / 2, y: my - 26 * k, text: tr('lanes.gap', { n: nf.format(n) }), color: 'var(--muted-foreground)', center: true });
      });
    }
    if (doom && (lane('828') || lane('10005'))) labels.push({ key: 'meet', x: doom.x + W / 2, y: doom.y - 34 * k, text: tr('lanes.realitiesMeet'), color: 'var(--foreground)', strong: true, center: true });
  }
  // The sticky lane names: on the track's left end, or the left edge of the
  // screen once the lane runs off it.
  const left = (16 - view.x) * k;
  // Phones: a lane of one or two titles centers its name over its title, as
  // the promo's reality views do (Andre, 2026-12-06). Between its two titles
  // the name keeps to the middle of the screen; it never runs past the
  // screen's left edge, and stops at its last title as the others do.
  const laneX = (b: LaneBand) => {
    const w = sizes.current['lane-' + b.lane]?.w;
    if (phone && b.count <= 2 && w) {
      const half = (w * k) / 2, tA = b.x + W / 2 - half, tB = b.x1 + W / 2 - half;
      const mid = left - 16 * k + (window.innerWidth / 2) * k - half;
      return Math.min(Math.max(left, Math.max(tA, Math.min(mid, tB))), Math.max(b.x1, tB));
    }
    return Math.max(b.x, Math.min(left, b.x1));
  };
  // Notes give way (Andre, 2026-11-30, at bird's-eye: "suppress some of these
  // in-canvas labels ... the ones that are getting covered by cards"). The
  // notes keep their screen size while the cards shrink, so a note that would
  // touch a card, a lane's name or a note before it hides; its dashed line
  // and dot stay. Lane names never hide. Sizes are measured once per text
  // (offsetWidth ignores the scale), then boxes are canvas pixels.
  const sizes = React.useRef<Record<string, { w: number; h: number }>>({});
  const [, remeasured] = React.useState(0);
  const measure = (key: string) => (el: HTMLElement | null) => {
    if (!el) return;
    const w = el.offsetWidth, h = el.offsetHeight, was = sizes.current[key];
    if (!was || was.w !== w || was.h !== h) { sizes.current[key] = { w, h }; pending.current = true; }
  };
  const pending = React.useRef(false);
  React.useLayoutEffect(() => { if (pending.current) { pending.current = false; remeasured((n) => n + 1); } });
  // A lane's name keeps its screen size and sticks to the left edge, so
  // zoomed out it can sit over a visit mark under a card of the lane above
  // (Andre, 2026-12-07, on a phone: "Depending on the zoom level some
  // elements are overlapping, check the pill under Deadpool"). The name
  // wins: the mark fades while a name covers it, and comes back as soon as
  // a pan or a zoom parts them (Andre's pick). Both sit in the canvas, so
  // they compare in canvas pixels, from where this render puts them: a
  // screen box read while the camera still glides (a pan's throw, a step)
  // is the glide's, and left a mark hidden once the glide moved it clear.
  React.useLayoutEffect(() => {
    const at = (el: HTMLElement) => {
      let x = 0, y = 0, e: HTMLElement | null = el;
      while (e && !e.classList.contains('canvas')) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent as HTMLElement | null; }
      return { x, y };
    };
    const names = [...document.querySelectorAll<HTMLElement>('.canvas .lane-label')].map((e) => { const p = at(e); return [p.x, p.y, p.x + e.offsetWidth * k, p.y + e.offsetHeight * k]; });
    const px = k; // a screen pixel, in canvas pixels
    document.querySelectorAll<HTMLElement>('.canvas .visit-mark').forEach((m) => {
      const p = at(m), b = [p.x, p.y, p.x + m.offsetWidth, p.y + m.offsetHeight];
      const under = names.some((n) => Math.min(b[2], n[2]) - Math.max(b[0], n[0]) > px && Math.min(b[3], n[3]) - Math.max(b[1], n[1]) > px);
      if (under) m.dataset.under = '1'; else delete m.dataset.under;
    });
  });
  type Box = [number, number, number, number];
  const boxOf = (key: string, x: number, y: number, center = false, end = false): Box | null => {
    const z = sizes.current[key]; if (!z || !z.w) return null;
    const w = z.w * k, h = z.h * k, x0 = center ? x - w / 2 : end ? x - w : x;
    return [x0, y, x0 + w, y + h];
  };
  const touches = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const hiddenNotes = new Set<string>();
  {
    const m = 2 * k;
    const taken: Box[] = Object.values(positions).map((q) => [q.x - m, q.y - m, q.x + W + m, q.y + H + m] as Box);
    bands.forEach((b) => { const bx = boxOf('lane-' + b.lane, laneX(b), b.y - 30 * k); if (bx) taken.push(bx); });
    // "Realities meet" and other strong notes first, then in the order drawn.
    [...labels].sort((a, b) => Number(!!b.strong) - Number(!!a.strong)).forEach((l) => {
      const bx = boxOf(l.key, l.x, l.y, l.center, l.end);
      if (!bx) return;
      if (taken.some((t) => touches(bx, t))) hiddenNotes.add(l.key); else taken.push(bx);
    });
  }
  // While a Nexus event is hovered or focused (its node or its bridge), or
  // its card is open on a phone, the other lines step back so the branch
  // reads on its own (Andre, 2026-12-12: "some moments are getting a bit
  // busy"): the other bridges here, and the connection lines through
  // data-nexus-hot (shell.tsx THREADS).
  // The tap card's close button, top right (Andre, 2026-12-14: "we need a
  // close button on this panel").
  const closeX = (
    <Button variant="ghost" size="icon-sm" className="nexus-tap-x absolute top-2 right-2 text-muted-foreground" aria-label={tr('details.close')} title={tr('details.close')} onClick={() => setTapped(null)}>
      <XIcon aria-hidden="true"/>
    </Button>
  );
  const nexusHot = over && nexusByBridge(over.key) ? over.key : tapped && tapped.ev ? 'nexus-stub-' + tapped.ev.id : null;
  return (
    // A layer of no size of its own, and one small SVG per track, bridge and
    // dot, each only as big as what it draws. One SVG as big as the canvas
    // (12,687 × 3,620 in Story order) made the browser drop whole tiles of
    // the canvas while hovering: cards and lines blinked out, at times the
    // whole view went blank (Andre, 2026-11-29, "very glitchy").
    // It waits for the cards after a new layout (lines-settling on the
    // canvas), then comes in with them (Notion "The Multiverse: lines into
    // Doomsday bend the wrong way in End to start, and lanes and lines pop in
    // instead of animating", Andre, 2026-12-07): the layer fades in as the
    // connection lines do, each solid track draws itself along the story as
    // a thread does, and the lanes' names rise 10px into place as the phase
    // names do. Reduce motion: the fade only.
    <div className="lane-layer pointer-events-none absolute top-0 left-0 size-0 transition-opacity delay-60 duration-300 motion-reduce:delay-0 motion-reduce:duration-200 [.canvas.lines-settling_&]:opacity-0 [.canvas.lines-settling_&]:transition-none [.canvas.camera-zooming_&]:opacity-0 [.canvas.camera-zooming_&]:transition-none" data-w={width} data-h={height} data-nexus-hot={nexusHot || undefined}
      style={{ '--lk': k } as React.CSSProperties}>
      {/* Lines, names and notes are pictures of what the cards say; only
          the Nexus nodes and What If…?'s lane note are reachable. */}
      <div className="lane-tracks" aria-hidden="true">
        {paths.map((q) => {
          const lit = (!!hot && q.key === 'track-' + hot) || (!!over && over.key === q.key) || (!!laneOver && q.lane === laneOver) || (!!stubOver && q.go === stubOver);
          const n = (q.d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
          const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1);
          const pad = 8 * Math.min(4, k), x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad;
          const w = Math.max(...xs) + pad - x0, h = Math.max(...ys) + pad - y0;
          return (
            <svg key={q.key} data-path={q.key} className="absolute overflow-visible" style={{ left: x0, top: y0 }} width={w} height={h} viewBox={`${x0} ${y0} ${w} ${h}`}>
              <path d={q.d} fill="none" stroke={q.color} pathLength={q.dash ? undefined : 1}
                className={cn('transition-[stroke-width,stroke-opacity] duration-150 motion-reduce:transition-none',
                  !q.dash && 'lane-draw animate-[thread-draw_520ms_cubic-bezier(.2,.8,.2,1)_both] [stroke-dasharray:1] motion-reduce:animate-none [.canvas.lines-settling_&]:animate-none')}
                // Hovered on the time bar, a track only doubles its width, as
                // its line there does: the same color, never darker.
                style={{ strokeOpacity: q.bridge && lit ? 1 : nexusHot && q.bridge && q.key !== nexusHot ? 0.2 : q.op ?? 0.9, strokeWidth: (lit ? 3 : 1.5) * lw }} strokeDasharray={q.dash ? `${5 * lw} ${4 * lw}` : undefined} strokeLinecap="round"/>
              {q.bridge && onBridgeGo && (
                <path className="lane-bridge-hit cursor-pointer" d={q.d} fill="none" stroke="transparent" strokeWidth={14 * Math.min(4, k)} pointerEvents="stroke" data-bridge={q.key}
                  onMouseEnter={(e) => setOver({ key: q.key, x: e.clientX, y: e.clientY })}
                  onMouseMove={(e) => setOver({ key: q.key, x: e.clientX, y: e.clientY })}
                  onMouseLeave={() => setOver(null)}
                  onClick={(e) => { e.stopPropagation(); setOver(null); onBridgeGo(q.bridge!.ends); }}/>
              )}
              {q.lane && onLaneName && (
                <path className="lane-track-hit" d={q.d} fill="none" stroke="transparent" strokeWidth={14 * Math.min(4, k)} pointerEvents="stroke" data-lane={q.lane}
                  onMouseEnter={() => laneHover(q.lane!)} onMouseLeave={() => laneHover(null)}/>
              )}
              {q.go && onLaneGo && (
                <path className="lane-begins-hit cursor-pointer" d={q.d} fill="none" stroke="transparent" strokeWidth={14 * Math.min(4, k)} pointerEvents="stroke" data-go={q.go}
                  onMouseEnter={() => setStubOver(q.go!)} onMouseLeave={() => setStubOver(null)}
                  onClick={(e) => { e.stopPropagation(); setStubOver(null); onLaneGo(q.go!); }}/>
              )}
            </svg>
          );
        })}
        {dots.map((d) => { const r = 4 * Math.min(4, k); return (
          <svg key={d.key} data-path={d.key} className="absolute overflow-visible" style={{ left: d.x - r, top: d.y - r }} width={r * 2} height={r * 2} viewBox={`${d.x - r} ${d.y - r} ${r * 2} ${r * 2}`}>
            <circle cx={d.x} cy={d.y} r={r} fill={d.color}/>
          </svg>
        ); })}
      </div>
      {bands.map((b, i) => {
        const x = laneX(b);
        // 30 screen px over its cards. With the whole map in view on a
        // computer the lanes sit closer than that (99 titles fit at 7%), so
        // the name comes down to 20, clear of the cards above. Phones part
        // the lanes instead (app.tsx, phoneLaneGap).
        const room = phone || !i ? 30 : (b.y - bands[i - 1].y - card.h) / k;
        const up = Math.min(30, Math.max(20, room - 4));
        // What If…?'s one note for its lane (Nexus events): its name's hover
        // or focus shows it, in the Nexus card's look.
        const note = b.lane === 'whatif' && !phone;
        return (
          <div key={b.lane} ref={measure('lane-' + b.lane)} className={cn('lane-label absolute flex items-baseline gap-2 whitespace-nowrap', HALO,
            // Under a shown era name (EraLayer sets data-under-era) it fades.
            '[transition:translate_420ms_cubic-bezier(.2,.8,.2,1)_60ms,opacity_150ms] data-[under-era]:pointer-events-none! data-[under-era]:opacity-0',
            'motion-reduce:transition-none [.canvas.lines-settling_&]:[translate:0_calc(10px*var(--lk))] [.canvas.lines-settling_&]:transition-none motion-reduce:[.canvas.lines-settling_&]:[translate:none]',
            // Hidden while a phone's camera zooms (app.tsx glideZoom), and
            // rising back in when it lands, as after a new layout.
            '[.canvas.camera-zooming_&]:[translate:0_calc(10px*var(--lk))] [.canvas.camera-zooming_&]:transition-none motion-reduce:[.canvas.camera-zooming_&]:[translate:none]',
            hot === b.lane && 'hot', onLaneName && 'pointer-events-auto')} data-lane={b.lane} aria-hidden={note ? undefined : true}
            onMouseEnter={onLaneName ? () => laneHover(b.lane) : undefined} onMouseLeave={onLaneName ? () => laneHover(null) : undefined}
            style={{ left: x, top: b.y - up * k, transform: `scale(${k})`, transformOrigin: '0 0', '--halo': haloFor(x, sizes.current['lane-' + b.lane]?.w, b.y - (up - 9) * k) } as React.CSSProperties}>
            <span aria-hidden="true" className={cn('self-center rounded-full transition-[width,height] duration-150 motion-reduce:transition-none', hot === b.lane ? 'size-2.5' : 'size-[7px]')} style={{ background: realityColor(b.lane) }}/>
            {note ? (
              <Popover open={noteOpen} onOpenChange={setNoteOpen}>
                <PopoverTrigger openOnHover delay={120} aria-label={tr('nexus.laneInfo', { name: tr('reality.' + b.lane) })}
                  onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setNoteOpen(true); }} onBlur={() => setNoteOpen(false)}
                  className="lane-note-name cursor-help rounded-sm text-label font-semibold text-foreground underline decoration-foreground/40 decoration-dotted underline-offset-[3px] outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                  {tr('reality.' + b.lane)}
                </PopoverTrigger>
                <PopoverContent side="bottom" align="start" sideOffset={10} initialFocus={false} finalFocus={false} className="nexus-pop w-[340px] max-w-[calc(100vw-24px)] rounded-md p-3.5">
                  <LaneNoteCard/>
                </PopoverContent>
              </Popover>
            ) : <span className="text-label font-semibold text-foreground">{tr('reality.' + b.lane)}</span>}
            <span aria-hidden="true" className="text-caption text-muted-foreground tabular-nums">{tr('lanes.count', { n: b.count })} · {tr('lanes.sub.' + b.lane)}</span>
          </div>
        );
      })}
      {labels.filter((l) => !(over && l.key === over.key + '-l')).map((l) => (
        <div key={l.key} ref={measure(l.key)} data-path={l.key} aria-hidden="true" data-hidden={hiddenNotes.has(l.key) ? '1' : undefined} className={cn('lane-note absolute whitespace-nowrap text-caption transition-opacity duration-150 motion-reduce:transition-none data-[under-era]:pointer-events-none! data-[under-era]:opacity-0', HALO, l.glyph && 'nexus-note inline-flex items-center gap-1.5', l.strong && 'font-semibold', hiddenNotes.has(l.key) && 'invisible', l.go && onLaneGo && 'lane-begins pointer-events-auto cursor-pointer hover:underline', l.go && stubOver === l.go && 'underline')}
          data-go={l.go} onMouseEnter={l.go ? () => setStubOver(l.go!) : undefined} onMouseLeave={l.go ? () => setStubOver(null) : undefined}
          onMouseDown={l.go && onLaneGo ? (e) => e.stopPropagation() : undefined} onClick={l.go && onLaneGo ? (e) => { e.stopPropagation(); setStubOver(null); onLaneGo(l.go!); } : undefined}
          style={{ left: l.x, top: l.y, color: l.color, transform: `scale(${k})${l.center ? ' translateX(-50%)' : l.end ? ' translateX(-100%)' : ''}`, transformOrigin: '0 0', '--halo': haloFor(l.x - (l.center ? 0.5 : l.end ? 1 : 0) * (sizes.current[l.key]?.w || 0) * k, sizes.current[l.key]?.w, l.y + 8 * k) } as React.CSSProperties}>{l.glyph && <NexusGlyph/>}{l.text}</div>
      ))}
      {/* Nexus nodes: on the card's edge where the branch's bridge leaves it,
          in the color of the lane it leads to. 22px on the card's scale,
          never under 16px on screen; phones, 18px with a 44px tap target. */}
      {nodes.map((nd) => {
        const size = phone ? 18 * k : Math.max(22, 16 * k), hit = phone ? 44 * k : size;
        const show = (el: HTMLElement) => { const r = el.getBoundingClientRect(); setOver({ key: nd.key, x: r.right - 8, y: r.bottom - 6 }); };
        return (
          <button key={'node-' + nd.key} type="button" data-nexus-node={nd.ev.id} aria-label={tr('nexus.label')}
            aria-expanded={phone ? tapped?.ev === nd.ev : undefined}
            // Over the cards (z-10, hovered z-20): it straddles the edge.
            className="nexus-node pointer-events-auto absolute z-21 flex cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            style={{ left: nd.x - hit / 2, top: nd.y - hit / 2, width: hit, height: hit }}
            onMouseEnter={phone ? undefined : (e) => show(e.currentTarget)} onMouseLeave={phone ? undefined : () => setOver(null)}
            onFocus={phone ? undefined : (e) => show(e.currentTarget)} onBlur={phone ? undefined : () => setOver(null)}
            onClick={(e) => {
              e.stopPropagation();
              if (phone) {
                if (tapped?.ev === nd.ev) { setTapped(null); return; }
                const r = e.currentTarget.getBoundingClientRect(), cy = r.top + r.height / 2;
                setTapped({ ev: nd.ev, top: (nd.up ? cy + H * view.scale : cy) + 12 });
                return;
              }
              setOver(null);
              if (onBridgeGo) onBridgeGo([nd.ev.id, nd.ev.to]);
            }}>
            <NexusSeal ev={nd.ev} size={size} label={false} style={{ boxShadow: `0 0 0 ${1.5 * Math.min(4, k)}px var(--on-image-base)` }} className="ring-0"/>
          </button>
        );
      })}
      {/* Phones: the tapped event's card, below its row. A tap follows the
          bridge, as a click does on desktop. */}
      {tapped && tapped.ev && createPortal(
        <div ref={setTapEl} className={cn('nexus-tap-card fixed z-100 rounded-xl bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10', tapped.left == null ? 'right-4 left-4' : 'w-[340px] max-w-[calc(100vw-24px)]')}
          style={{ top: tapTop ?? tapped.top, left: tapped.left }}>
          {/* Its clip above the follow button, not in it, so it can take
              the sound and full screen buttons (snippet.tsx). */}
          {NEXUS_SNIPPETS[tapped.ev.id] && <VideoSnippet snip={NEXUS_SNIPPETS[tapped.ev.id]} sound/>}
          <button type="button" className="block w-full cursor-pointer rounded-xl px-3.5 py-3 pr-11 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [.video-snippet+&]:rounded-t-none"
            onClick={() => { const ev = tapped.ev; setTapped(null); if (ev && onBridgeGo) onBridgeGo([ev.id, ev.to]); }}>
            <NexusCard ev={tapped.ev} go={phone ? 'tap' : 'click'} clip={false}/>
          </button>
          {closeX}
        </div>, document.body)}
      {/* A turning point picked in search, on phones (which have no era
          layer): its card, as the desktop's (i) opens it. */}
      {tapped && !tapped.ev && tapped.turn && createPortal(
        <div ref={setTapEl} role="status" className="nexus-tap-card turn-tap-card fixed right-4 left-4 z-100 rounded-xl bg-popover px-3.5 py-3 pr-11 text-left text-popover-foreground shadow-md ring-1 ring-foreground/10"
          style={{ top: tapTop ?? tapped.top }}>
          <window.TurnCard n={tapped.turn}/>
          {closeX}
        </div>, document.body)}
      {/* The hovered bridge's card, at the pointer, outside the canvas's
          transform (a portal), like the line tooltip. */}
      {over && (() => {
        const q = paths.find((x) => x.key === over.key);
        if (!q || !q.bridge) return null;
        const head = q.bridge.label.charAt(0).toUpperCase() + q.bridge.label.slice(1);
        const ev = nexusByBridge(q.key);
        if (ev) return createPortal(
          <div className="bridge-card nexus-bridge-card pointer-events-none fixed z-100 w-[340px] max-w-[calc(100vw-24px)] rounded-xl bg-popover px-3.5 py-3 text-popover-foreground shadow-md ring-1 ring-foreground/10"
            style={{ left: Math.min(over.x + 16, window.innerWidth - 352), top: over.y + 14 }} role="tooltip">
            <NexusCard ev={ev} go="click"/>
          </div>, document.body);
        return createPortal(
          <div className="bridge-card pointer-events-none fixed z-100 flex max-w-[300px] flex-col gap-1 rounded-xl bg-popover px-3.5 py-3 text-label text-popover-foreground shadow-md ring-1 ring-foreground/10"
            style={{ left: over.x + 16, top: over.y + 14 }} role="tooltip">
            <span className="flex items-center gap-2 text-body font-semibold text-foreground"><span className="size-2 flex-none rounded-full" style={{ background: q.color }}/>{head}</span>
            <span className="text-muted-foreground">{q.bridge.from} → {q.bridge.to}</span>
            <span className="font-semibold" style={{ color: q.color }}>{tr('lanes.bridgeGo')}</span>
          </div>, document.body);
      })()}
    </div>
  );
}

/** Story eras on the desktop Multiverse (Notion "Story eras and Sagas",
 *  approved 2026-12-12; the board's A · v2 frames). `runs`: each era's span
 *  in canvas x, from halfway across the gap before its first card to halfway
 *  across the gap after its last. Two parts, drawn in screen space:
 *  - `back`, under the canvas: every other era a faint tint (foreground at
 *    3.5%), and a line (foreground at 22%) where one era meets the next;
 *  - `front`, over it: each era's name and years pinned to the top edge
 *    while its span is on screen (kept inside its span, as lane names pin to
 *    the left), and each boundary's turning point at the bottom, "The Snap ·
 *    2018" with an (i) that opens its card (TurnCard). */
export type EraRun = { e: number; x0: number; x1: number };
export function EraLayer({ runs, view, vw, vh, part, cards = null, card = null }: {
  runs: EraRun[]; view: { x: number; y: number; scale: number }; vw: number; vh: number; part: 'back' | 'front';
  /** `front`: the cards' places on the canvas and their size, so a turning
   *  point never sits on a card (read from the layout, not the screen: a
   *  box read while the camera glides is the glide's). */
  cards?: Record<string, { x: number; y: number }> | null; card?: { w: number; h: number } | null;
}) {
  const E = window.MCU_storyEras;
  // A turning point picked in search opens its card (app.tsx MCU_searchGo
  // sends mcu:open-turn, and leaves it in MCU_openTurn for a layer that
  // mounts after it, coming from Titles): it opens once the pill is on screen.
  const pending = window as unknown as { MCU_openTurn?: number | null };
  const [openTurn, setOpenTurnState] = React.useState<number | null>(() => (part === 'front' && pending.MCU_openTurn) || null);
  const setOpenTurn = (n: number | null) => { pending.MCU_openTurn = n; setOpenTurnState(n); };
  React.useEffect(() => {
    if (part !== 'front') return;
    const onTurn = (e: Event) => setOpenTurnState((e as CustomEvent<number>).detail);
    window.addEventListener('mcu:open-turn', onTurn);
    return () => window.removeEventListener('mcu:open-turn', onTurn);
  }, [part]);
  // The popover's hover-out was held off while its clip was in full screen:
  // when full screen ends, the first move off the card closes it.
  React.useEffect(() => {
    if (openTurn == null) return;
    const move = (e: PointerEvent) => {
      document.removeEventListener('pointermove', move, true);
      if (!(e.target as Element).closest('.turn-pop, .era-turn')) setOpenTurn(null);
    };
    const change = () => { if (!document.fullscreenElement) document.addEventListener('pointermove', move, true); };
    document.addEventListener('fullscreenchange', change);
    return () => { document.removeEventListener('fullscreenchange', change); document.removeEventListener('pointermove', move, true); };
  }, [openTurn]);
  const sx = (x: number) => view.x + x * view.scale;
  const shown = runs.filter((r) => sx(r.x1) > 0 && sx(r.x0) < vw);
  const frontRef = React.useRef<HTMLDivElement>(null);
  // Zoomed out, the eras' labels run into each other (Andre, 2026-12-13, at
  // the bird's-eye: "Th", pills over pills and over the cards, a lane's name
  // under the era names). After each render, before paint, from where this
  // render puts things (the layout and the camera's target, as LaneLayer's
  // visit marks do):
  // - an era's name takes the longest form its span holds: its name and
  //   years, the name alone, the short name (Pós-Ultimato), or nothing, never
  //   a clipped stub (as the time bar names only the eras that fit);
  // - the turning points, left to right, each shows only where it touches no
  //   turning point already shown, no card, no lane name or note and no edge chip;
  //   zooming in parts them and they come back (as lane notes do);
  // - a lane's name or note under a shown era name fades (data-under-era)
  //   while they meet: the era row is pinned like a header, and the canvas
  //   passes under it.
  React.useLayoutEffect(() => {
    const root = frontRef.current;
    if (part !== 'front') return;
    if (!root) { document.querySelectorAll<HTMLElement>('.canvas [data-under-era]').forEach((el) => { delete el.dataset.underEra; }); return; }
    type Box = [number, number, number, number];
    const hit = (a: Box, b: Box, m = 0) => a[0] < b[2] + m && a[2] + m > b[0] && a[1] < b[3] + m && a[3] + m > b[1];
    const names: Box[] = [];
    root.querySelectorAll<HTMLElement>('.era-name-box').forEach((box) => {
      const room = box.clientWidth - 16 - 8; // left-4, and a little air before the next era's line
      let picked = false;
      box.querySelectorAll<HTMLElement>('[data-era-form]').forEach((f) => {
        const fits = !picked && f.offsetWidth <= room;
        if (fits) { picked = true; f.dataset.fit = '1'; const l = box.offsetLeft + f.offsetLeft; names.push([l, box.offsetTop, l + f.offsetWidth, box.offsetTop + box.offsetHeight]); }
        else delete f.dataset.fit;
      });
    });
    // Lane names and their notes ("Nexus event · the multiverse opens", "the
    // TVA steps in"; Andre, 2026-12-13) live on the canvas: their place
    // there, then on screen. A note centered on its x, or ending at it,
    // shifts by its width (translateX in its transform).
    const at = (el: HTMLElement) => {
      let x = 0, y = 0, e: HTMLElement | null = el;
      while (e && !e.classList.contains('canvas')) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent as HTMLElement | null; }
      return { x, y };
    };
    const taken: Box[] = [];
    document.querySelectorAll<HTMLElement>('.canvas :is(.lane-label, .lane-note)').forEach((el) => {
      if (el.dataset.hidden) { delete el.dataset.underEra; return; } // a note LaneLayer already hid
      const p = at(el), w = el.offsetWidth, tf = el.style.transform;
      const l = view.x + p.x * view.scale - (tf.includes('-50%') ? w / 2 : tf.includes('-100%') ? w : 0), t = view.y + p.y * view.scale;
      const b: Box = [l, t, l + w, t + el.offsetHeight];
      if (names.some((n) => hit(n, b, 4))) el.dataset.underEra = '1'; else { delete el.dataset.underEra; taken.push(b); }
    });
    if (cards && card) Object.values(cards).forEach((q) => { const l = sx(q.x), t = view.y + q.y * view.scale; taken.push([l, t, l + card.w * view.scale, t + card.h * view.scale]); });
    // The edge chips ("Earth-86445 runs below") share the pills' row: a
    // pill they meet rises above them (where the row sat before), and hides
    // only if something is there too.
    const rootBox = root.getBoundingClientRect();
    const chips: Box[] = [...document.querySelectorAll<HTMLElement>('.edge-chip')].map((el) => { const r = el.getBoundingClientRect(); return [r.left - rootBox.left, r.top - rootBox.top, r.right - rootBox.left, r.bottom - rootBox.top]; });
    const pills: Box[] = [];
    [...root.querySelectorAll<HTMLElement>('.era-turn')].sort((a, b) => a.offsetLeft - b.offsetLeft).forEach((el) => {
      const w = el.offsetWidth, h = el.offsetHeight, l = el.offsetLeft - w / 2; // -translate-x-1/2
      let b: Box = [l, el.offsetTop, l + w, el.offsetTop + h];
      const met = chips.filter((c) => hit(c, b, 6));
      const lift = met.length ? Math.min(0, Math.min(...met.map((c) => c[1])) - 8 - h - el.offsetTop) : 0;
      if (lift) b = [b[0], b[1] + lift, b[2], b[3] + lift];
      // Never two pills one over the other: a pill beside a shown one hides,
      // in either row.
      const clash = pills.some((p) => b[0] < p[2] + 6 && b[2] + 6 > p[0]) || taken.some((t) => hit(t, b, 6)) || chips.some((c) => hit(c, b, 6));
      if (lift) { el.dataset.lift = '1'; el.style.setProperty('--lift', lift + 'px'); } else delete el.dataset.lift;
      if (clash) el.dataset.hidden = '1'; else { delete el.dataset.hidden; pills.push(b); }
    });
  });
  // Gone (a selection, another view): no lane name stays faded.
  React.useLayoutEffect(() => () => {
    if (part === 'front') document.querySelectorAll<HTMLElement>('.canvas [data-under-era]').forEach((el) => { delete el.dataset.underEra; });
  }, [part]);
  if (!E || !shown.length) return null;
  if (part === 'back') {
    return (
      <div className="era-back pointer-events-none absolute inset-x-0 top-0 bottom-[132px] overflow-hidden" aria-hidden="true">
        {shown.map((r) => (
          <React.Fragment key={r.e}>
            {r.e % 2 === 1 && <span className="era-span absolute top-0 bottom-0 bg-foreground/[.035]" style={{ left: sx(r.x0), width: sx(r.x1) - sx(r.x0) }}/>}
            {r !== runs[0] && <span className="era-line absolute top-0 bottom-0 w-px bg-foreground/22" style={{ left: sx(r.x0) }}/>}
          </React.Fragment>
        ))}
      </div>
    );
  }
  return (
    <div ref={frontRef} className="era-front pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {shown.map((r) => {
        const a = Math.max(sx(r.x0), 0), b = Math.min(sx(r.x1), vw);
        // Its forms, longest first; the layout effect shows the first that fits.
        const name = E.name(r.e), short = E.name(r.e, true);
        const form = 'absolute top-0 left-4 invisible whitespace-nowrap data-[fit]:visible';
        return (
          <div key={'n' + r.e} className="era-name-box absolute top-[70px] h-6 overflow-hidden" style={{ left: a, width: Math.max(0, b - a) }}>
            <span data-era-form="full" className={cn('era-name flex items-baseline gap-2', form)}>
              <span className="text-label font-semibold text-foreground">{name}</span>
              <span className="text-label text-muted-foreground tabular-nums">{E.years(r.e)}</span>
            </span>
            <span data-era-form="name" className={cn('era-name-only text-label font-semibold text-foreground', form)}>{name}</span>
            {short !== name && <span data-era-form="short" className={cn('era-name-short text-label font-semibold text-foreground', form)}>{short}</span>}
          </div>
        );
      })}
      {shown.map((r) => {
        const k = runs.indexOf(r);
        if (k === 0) return null;
        const n = Math.max(r.e, runs[k - 1].e);
        if (n < 1) return null;
        const x = sx(r.x0);
        if (x < 0 || x > vw) return null;
        const label = turnLabelWith(tr, n);
        const nx = n === 5 ? NEXUS['loki-s1'] : null;
        return (
          // At the foot of the era shading (era-back ends 132 above the
          // bottom, over the time bar), 10px clear of it; hidden where it
          // would touch another turning point, a card or a lane name.
          <span key={'t' + n} data-turn={n} className="era-turn pointer-events-auto absolute flex h-7 -translate-x-1/2 items-center gap-0.5 rounded-full border border-border bg-background pr-0.5 pl-2.5 text-caption font-medium whitespace-nowrap text-foreground shadow-xs data-[hidden]:invisible data-[lift]:translate-y-[var(--lift)]"
            style={{ left: x, top: vh - 132 - 28 - 10 }}>
            {/* The multiverse opens is Loki season 1's Nexus event: one moment,
                one name, one card (Nexus events, Round 1, question 4). */}
            {nx && <span className="mr-1 flex" style={{ color: realityColor(nx.lane) }}><NexusGlyph/></span>}
            {label}
            {/* Full screen takes the pointer off the card: it stays open
                underneath, to come back to (snippet.tsx). */}
            <Popover open={openTurn === n} onOpenChange={(o) => { if (o || !snippetFull()) setOpenTurn(o ? n : null); }}>
              <PopoverTrigger openOnHover delay={120} aria-label={tr('era.turnInfo', { name: tr('era.turn.' + n) })}
                className="era-turn-info inline-flex size-6 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                <InfoIcon aria-hidden="true" className="size-3.5 text-foreground/55"/>
              </PopoverTrigger>
              <PopoverContent side="top" align="start" sideOffset={12} className="turn-pop w-[340px] max-w-[calc(100vw-24px)] rounded-md p-3.5">
                {nx ? <NexusCard ev={nx}/> : <window.TurnCard n={n}/>}
              </PopoverContent>
            </Popover>
          </span>
        );
      })}
    </div>
  );
}

type TimeTitle = import('../types/catalog').Title;

/** Edge cues (Notion "The Multiverse: wayfinding across lanes", W1, Andre,
 *  2026-11-30): a lane running above or below the screen shows as a line in
 *  its color on that edge, where its titles are, and a chip naming it ("What
 *  If…? · 2 titles above", or "runs below" when only its track passes). A
 *  click glides to the lane. Screen pixels, over the canvas. */
export type EdgeCue = { lane: string; side: 'above' | 'below'; x0: number; x1: number; n: number };
export function EdgeCues({ cues, top, bottom, width, onGo }: {
  cues: EdgeCue[]; top: number; bottom: number; width: number; onGo: (lane: string) => void;
}) {
  // The chips above start after the last chip of the count pill's row (the
  // count pill, a filter's chips), never under it; with no room left there
  // before the Up next card, they take a row of their own under the era
  // names (Notion "Filters and sorting: audit every combination", Q2,
  // 2026-12-15: the "↑ Outside time" cue ran under the Watchlist chip).
  const ref = React.useRef<HTMLDivElement>(null);
  const [lead, setLead] = React.useState<{ left: number; top: number; max: number } | null>(null);
  React.useLayoutEffect(() => {
    const root = ref.current, vp = root && root.parentElement;
    if (!root || !vp) return;
    const box = vp.getBoundingClientRect();
    const ctx = vp.querySelector(':scope > .ctx-float');
    const kids = ctx ? [...ctx.children].filter((k) => k.getClientRects().length > 0) : [];
    const last = kids.length ? kids[kids.length - 1].getBoundingClientRect() : null;
    const chips = [...root.querySelectorAll<HTMLElement>('.edge-chips[data-side="above"] .edge-chip')];
    const need = chips.reduce((a, c) => a + c.offsetWidth, 0) + 8 * Math.max(0, chips.length - 1);
    let next: { left: number; top: number; max: number } | null = null;
    if (last) {
      // A row that wrapped (long Portuguese chips) leaves no room on its
      // first line, and its second sits over the era names' line.
      const oneLine = last.top - box.top < 30;
      const left = Math.max(150, Math.round(last.right - box.left + 12));
      const room = width - left - 460;
      if (oneLine && need <= room) next = { left, top: Math.round(last.top - box.top + (last.height - 32) / 2), max: room };
      else {
        const under = [...vp.querySelectorAll('.era-name-box'), ...kids]
          .map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0 && r.top - box.top < 160)
          .reduce((a, r) => Math.max(a, r.bottom - box.top), 0);
        next = { left: 16, top: Math.round(under + 8), max: Math.max(240, width - 16 - 460) };
      }
    }
    if (JSON.stringify(next) !== JSON.stringify(lead)) setLead(next);
  });
  if (!cues.length) return null;
  const row = (side: 'above' | 'below') => cues.filter((c) => c.side === side);
  return (
    <div ref={ref} className="edge-cues pointer-events-none absolute inset-0 z-20">
      {(['above', 'below'] as const).map((side) => row(side).map((c, i) => {
        const y = side === 'above' ? top + i * 4 : bottom - 3 - i * 4;
        return <span key={'line-' + c.lane} className="edge-line absolute h-[3px] rounded-full opacity-75" data-lane={c.lane}
          style={{ left: Math.max(0, c.x0), width: Math.max(24, Math.min(width, c.x1) - Math.max(0, c.x0)), top: y, background: realityColor(c.lane) }}/>;
      }))}
      {(['above', 'below'] as const).map((side) => {
        const list = row(side);
        if (!list.length) return null;
        const mid = list.reduce((a, c) => a + (Math.max(0, c.x0) + Math.min(width, c.x1)) / 2, 0) / list.length;
        return (
          // Above, the chips start after the count pill, clear of the Up next
          // card in the top right; below, they center on their lanes' titles.
          // Many lanes at once (more than three), on a narrow window: the
          // chips drop their counts, and the row above wraps before the Up
          // next card (about 440 wide in the top right; Andre, 2026-11-30).
          <div key={side} data-side={side} className={cn('edge-chips absolute flex flex-wrap gap-2', side === 'above' ? '' : '-translate-x-1/2 -translate-y-full justify-center')}
            style={side === 'above' ? (lead ? { left: lead.left, top: lead.top, maxWidth: lead.max } : { left: 150, top: top + 14, maxWidth: Math.max(240, width - 150 - 460) }) : { left: Math.max(220, Math.min(width - 220, mid)), top: bottom - 14, maxWidth: width - 48 }}>
            {list.map((c) => (
              <button key={c.lane} type="button" data-lane={c.lane} onClick={() => onGo(c.lane)} aria-label={tr('lanes.edge.go', { reality: tr('reality.' + c.lane) })}
                className="edge-chip pointer-events-auto inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background pr-3 pl-2.5 text-label whitespace-nowrap shadow-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
                <span className="font-semibold" style={{ color: realityColor(c.lane) }} aria-hidden="true">{side === 'above' ? '↑' : '↓'}</span>
                <span className="size-[7px] flex-none rounded-full" style={{ background: realityColor(c.lane) }}/>
                <span className="font-semibold text-foreground">{tr('reality.' + c.lane)}</span>
                {list.length <= 3 && <span className="edge-count text-muted-foreground">{c.n ? tr(side === 'above' ? 'lanes.edge.above' : 'lanes.edge.below', { n: c.n }) : tr(side === 'above' ? 'lanes.edge.runsAbove' : 'lanes.edge.runsBelow')}</span>}
              </button>
            ))}
          </div>
        );
      })}
    </div>
  );
}

/** A light hover card over the minimap: a poster (or a stack), a heading with
 *  an optional reality dot, and a line or two (Realities, Round 6, R6-4). */
export function MinimapTip({ x, posters, dot, heading, lines, big = false, bottom }: { x: number; posters: TimeTitle[]; dot?: string; heading: string; lines: React.ReactNode[]; big?: boolean;
  /** From the screen's bottom, in px (the phone's bar sits higher than desktop's). */
  bottom?: number }) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [w, setW] = React.useState(0);
  React.useLayoutEffect(() => { if (ref.current) setW(ref.current.offsetWidth); }, [heading, lines.length]);
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const left = Math.max(8, Math.min(x - w / 2, vw - w - 8));
  // A lane's card is a size up from a title's: taller posters, a heading-size
  // name, more room (Andre, 2026-11-29: a reality should read as more than
  // one title).
  const pw = big ? 40 : 28, ph = big ? 60 : 42, step = big ? 14 : 11;
  return (
    <div ref={ref} className={cn('minimap-tip pointer-events-none fixed bottom-[120px] z-60 flex w-max items-center rounded-xl border border-border bg-popover text-popover-foreground shadow-md',
      big ? 'lane max-w-[400px] gap-3.5 py-3.5 pr-5 pl-3' : 'max-w-[360px] gap-2.5 py-2.5 pr-3.5 pl-2')}
      style={{ left, ...(bottom != null ? { bottom } : null) }} role="tooltip">
      {posters.length > 0 && (
        <span className="relative flex-none" style={{ width: pw + Math.min(4, posters.length - 1) * step, height: ph }}>
          {posters.slice(0, 5).map((t, i) => (
            <span key={t.id} className="absolute top-0 block overflow-hidden rounded-[4px] ring-[0.75px] ring-background [&>*]:size-full [&_img]:size-full [&_img]:object-cover [&_.poster-mono-year]:hidden" style={{ left: i * step, width: pw, height: ph }}>
              <window.PosterArt title={t}/>
            </span>
          ))}
        </span>
      )}
      <span className={cn('flex min-w-0 flex-col', big ? 'gap-1' : 'gap-0.5')}>
        <span className={cn('flex items-center font-semibold text-foreground', big ? 'gap-2 text-heading' : 'gap-1.5 text-label')}>
          {dot && <span className={cn('rounded-full', big ? 'size-2.5' : 'size-2')} style={{ background: dot }}/>}{heading}
        </span>
        {lines.map((l, i) => <span key={i} className={cn('text-muted-foreground', big ? 'text-label' : 'text-caption')}>{l}</span>)}
      </span>
    </div>
  );
}

// The camera's glide (app.tsx glideTo, the cards' MOVE): 600ms on this curve.
// The window glides with the canvas: the camera's glide sets --cam-glide to
// its length and curve (glideTo in app.tsx; a zoom eases in and out).
const GLIDE_EASE = 'var(--cam-glide, 600ms cubic-bezier(.2,.8,.2,1))';
const GLIDE_LEFT = `left ${GLIDE_EASE}`;
const GLIDE_BOX = ['left', 'width', 'top', 'height', 'opacity'].map((p) => `${p} ${GLIDE_EASE}`).join(', ');

/** Story order's time bar (Notion "Realities", Round 6, approved 2026-11-29):
 *  a minimap of the lanes along the bottom of the canvas, six thin lines in
 *  the realities' colors with a dot per title, so it needs no key. The window
 *  is what's on screen, with the year in the story at its center above it;
 *  drag it (or the bar) to move through time, click a dot to go to that title,
 *  click a lane to go to that track. Every mark names itself on hover in the
 *  same light card. Desktop only; zoom sits at its right end. */
export function TimeBar({ titles, places = null, rows = null, counts = null, glide = false, canvasHot = null, canvasLane = null, inView = null, onTitleHover, lanes, window: win, year, onSeek, onPanRows, onGo, onLane, onLaneHover, lit = null, current = null }: {
  /** Each title's place along the bar, 0 to 1 (its place on the canvas, the
   *  story's long jumps included); by default, even steps. */
  places?: number[] | null;
  /** The lanes on screen, as a range of the bar's lane rows (0 is the first
   *  line; a half row past either end is that lane's whole row): the
   *  window's height. Null: every lane, the bar's whole height. */
  rows?: [number, number] | null;
  /** The camera is gliding (app.tsx glideTo: 600ms on the cards' curve): the
   *  window and its year glide with it rather than jump (Andre, 2026-12-01). */
  glide?: boolean;
  /** Each title's number of connected titles, as its card's badge shows it:
   *  the dot's card gives it too (Andre, 2026-11-30). */
  counts?: Record<string, number> | null;
  /** The title hovered on the canvas: its dot grows, ringed in its
   *  reality's color, its name shows over it, and its lane's line thickens
   *  (Andre, 2026-11-30: the card and its dot should answer each other). */
  canvasHot?: string | null;
  /** A lane's name hovered on the canvas: its line here thickens. */
  canvasLane?: string | null;
  /** The lanes on screen: their lines read a little stronger. */
  inView?: string[] | null;
  /** A title hovered here, so the canvas can outline its card. */
  onTitleHover?: (id: string | null) => void;
  titles: TimeTitle[]; lanes: string[]; window: [number, number] | null; year: string; lit?: Set<string> | null;
  /** The title open in the details or under the stepper: the bar marks it. */
  current?: string | null;
  onSeek: (f: number, grab?: boolean) => void; onGo: (id: string) => void; onLane: (k: string) => void;
  /** The window dragged up or down, in lane rows (Andre, 2026-11-30): the
   *  canvas moves between the lanes with it. */
  onPanRows?: (rows: number) => void;
  /** The lane under the pointer on the bar, or null: the canvas bolds its track. */
  onLaneHover?: (k: string | null) => void;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  type Hover = null | { kind: 'title' | 'lane' | 'window' | 'doom' | 'era'; id?: string; x: number };
  const [hover, setHover] = React.useState<Hover>(null);
  // A dot's card hands over to its lane's (or the window's) only after a
  // short pause, so running the pointer along a lane doesn't flip between
  // the two at every dot (Andre, 2026-11-30); each dot's hit area also runs
  // 7px past it on either side.
  const hoverNow = React.useRef<Hover>(null);
  hoverNow.current = hover;
  const handoff = React.useRef<number | null>(null);
  const clearHandoff = () => { if (handoff.current != null) { window.clearTimeout(handoff.current); handoff.current = null; } };
  React.useEffect(() => clearHandoff, []);
  const later = (h: Hover) => { clearHandoff(); handoff.current = window.setTimeout(() => { handoff.current = null; setHover(h); }, 160); };
  const enterDot = (id: string, x: number) => { clearHandoff(); setHover({ kind: 'title', id, x }); };
  const enterOther = (h: Hover) => { if (hoverNow.current && hoverNow.current.kind === 'title') later(h); else { clearHandoff(); setHover(h); } };
  const leaveAny = () => { if (hoverNow.current && hoverNow.current.kind === 'title') later(null); else { clearHandoff(); setHover(null); } };
  // A lane hovered on the bar lights its track on the canvas too, so the two
  // read as one (Andre, 2026-11-30).
  const hotLane = hover && hover.kind === 'lane' ? hover.id || null : null;
  React.useEffect(() => { if (onLaneHover) onLaneHover(hotLane); }, [hotLane]);
  React.useEffect(() => () => { if (onLaneHover) onLaneHover(null); }, []);
  const hotDot = hover && hover.kind === 'title' ? hover.id || null : null;
  React.useEffect(() => { if (onTitleHover) onTitleHover(hotDot); }, [hotDot]);
  React.useEffect(() => () => { if (onTitleHover) onTitleHover(null); }, []);
  const drag = React.useRef<null | { off: number; last: number; t: number; v: number; y: number }>(null);
  const winRef = React.useRef<HTMLDivElement | null>(null);
  const lastWin = React.useRef<[number, number] | null>(null);
  const [liveYear, setLiveYear] = React.useState<string | null>(null);
  const lastYear = React.useRef(year);
  // Let go of the window while it moves and it glides on, slowing to a stop,
  // the canvas with it (Andre, 2026-11-29). v is in bar widths per ms.
  const fling = React.useRef<number | null>(null);
  const stopFling = () => { if (fling.current != null) cancelAnimationFrame(fling.current); fling.current = null; };
  React.useEffect(() => stopFling, []);
  // Let go over an empty stretch (or with only a card cut at an edge): after
  // a beat (300 ms) the canvas glides (400 ms) along the time to the lane's
  // nearest titles, the nearest one centered, or the cluster around it that
  // fits (Andre, 2026-12-07: "only trigger after release, maybe with a slight
  // delay"; "Even some off states like this should probably
  // reposition/"re-center" around titles on the rail/lane"). The lane is the
  // one the window is on (see lead), and its lane lands too when its card is
  // cut at the top or bottom. Only when none of that lane's cards is whole
  // on screen, clear of the bar and the floating chrome, so a drop that
  // already shows its titles is never pulled; a new press stops it. Free
  // panning on the canvas never settles. The phone bar does the same.
  const settleTimer = React.useRef(0);
  const settleRaf = React.useRef(0);
  const winNow = React.useRef(win);
  winNow.current = win;
  const rowsNow = React.useRef(rows);
  rowsNow.current = rows;
  const stopSettle = () => { window.clearTimeout(settleTimer.current); settleTimer.current = 0; cancelAnimationFrame(settleRaf.current); settleRaf.current = 0; };
  React.useEffect(() => stopSettle, []);
  const settle = () => {
    stopSettle();
    settleTimer.current = window.setTimeout(() => {
      settleTimer.current = 0;
      const w0 = winNow.current, vpEl = document.querySelector('.viewport');
      if (!w0 || !vpEl || drag.current) return;
      const vp = vpEl.getBoundingClientRect();
      // The lanes on screen: a lane whose dots sit inside the window as the
      // bar draws it (4 px past the rows, about 0.57 of a row). It was a
      // quarter row, so a drop between two lanes could leave out the one
      // with the title, and the canvas glided off to the empty lane's
      // nearest title, far away.
      const rw = rowsNow.current, pad = 4 / gap;
      const onScreen = (j: number) => !rw || (j >= rw[0] - pad && j <= rw[1] + pad);
      // On screen means clear of the time bar below and of the chrome that
      // floats over the canvas (the count pill, the Up next card, a docked
      // card): a card behind them is not one you can see.
      const barEl = ref.current ? ref.current.closest('.time-bar') : null;
      const barTop = barEl ? barEl.getBoundingClientRect().top : vp.bottom;
      const top = vp.top, bottom = Math.min(vp.bottom, barTop);
      const cover = [...document.querySelectorAll('.ctx, .card.up-next, .docked, .g-dock')].map((e) => e.getBoundingClientRect()).filter((b) => b.width > 0);
      const rect = (i: number) => { const el = document.querySelector('.canvas [data-id="' + CSS.escape(titles[i].id) + '"]'); const b = el ? el.getBoundingClientRect() : null; return b && b.width > 0 ? b : null; };
      const inX = (b: DOMRect) => b.left >= vp.left - 1 && b.right <= vp.right + 1;
      const inY = (b: DOMRect) => b.top >= top - 1 && b.bottom <= bottom + 1;
      const covered = (b: DOMRect) => cover.some((c) => Math.min(b.right, c.right) - Math.max(b.left, c.left) > 4 && Math.min(b.bottom, c.bottom) - Math.max(b.top, c.top) > 4);
      const whole = (b: DOMRect | null) => !!b && inX(b) && inY(b) && !covered(b);
      const mid = (w0[0] + w0[1]) / 2, span = w0[1] - w0[0];
      // The lane the window is on leads: of the lanes on screen, those with a
      // title inside the window, the row nearer the window's middle first;
      // dropped across two lanes, one with nothing in it no longer pulls the
      // canvas (Andre, 2026-12-07: "if you drop the in view grey area over 2
      // timelines, the snapping and re-aligning tries to zero out with both
      // of those timelines in view, even when one of them doesn't have any
      // title showing"). With none, the nearest title on any lane on screen.
      const inWin = (i: number) => f(i) >= w0[0] && f(i) <= w0[1];
      const rowMid = rw ? (rw[0] + rw[1]) / 2 : 0;
      const lead = [...new Set(titles.map((t, i) => (onScreen(laneOf(t)) && inWin(i) ? laneOf(t) : -1)).filter((j) => j >= 0))]
        .sort((a, c) => Math.abs(a - rowMid) - Math.abs(c - rowMid));
      let near = -1;
      titles.forEach((t, i) => {
        const j = laneOf(t);
        if (lead.length ? j !== lead[0] : !onScreen(j)) return;
        if (near < 0 || Math.abs(f(i) - mid) < Math.abs(f(near) - mid)) near = i;
      });
      if (near < 0) return;
      const lane = laneOf(titles[near]);
      // A whole card of that lane on screen: leave it. Any other whole card
      // no longer counts: the canvas used to stay with the window's own lane
      // behind the bar because a card elsewhere was whole (Andre,
      // 2026-12-07: "the re-centering / adjusting the view upon release could
      // work harder and be more helpful… more supported and guided, without
      // forcing things too much").
      if (titles.some((t, i) => laneOf(t) === lane && whole(rect(i)))) return;
      // Cut at a side, or under the chrome, its titles come to the middle;
      // cut at the top or bottom (behind the bar, say), its lane lands, after
      // that glide.
      const nb = rect(near);
      const cardW = nb ? nb.width : 0;
      const moveX = !nb || !inX(nb) || covered(nb);
      const land = () => { if (!nb || !inY(nb)) onLane(lanes[lane]); };
      // Its lane's titles around it, while they fit on screen with a margin.
      const fs = titles.map((t, i) => [t, i] as const).filter(([t]) => laneOf(t) === lane).map(([, i]) => f(i)).sort((a, c) => a - c);
      const fit = span * (1 - (cardW + 64) / Math.max(1, vp.width));
      let at0 = fs.indexOf(f(near)), lo = at0, hi = at0;
      for (;;) {
        const l = lo > 0 && fs[hi] - fs[lo - 1] <= fit, r = hi < fs.length - 1 && fs[hi + 1] - fs[lo] <= fit;
        if (!l && !r) break;
        if (l && (!r || mid - fs[lo - 1] <= fs[hi + 1] - mid)) lo--; else hi++;
      }
      const to = moveX ? (fs[lo] + fs[hi]) / 2 : mid;
      if (!moveX) { land(); return; }
      if (window.MCU_MOTION.reduced()) { onSeek(to, true); land(); return; }
      const t0 = performance.now();
      let last = mid;
      const step = () => {
        const now = winNow.current;
        // Moved by something else (a pan, a zoom, a click): stop there.
        if (!now || Math.abs((now[0] + now[1]) / 2 - last) > 0.02 * Math.max(span, 0.01) + 0.002) { settleRaf.current = 0; return; }
        const t = Math.min(1, (performance.now() - t0) / 400), e = 1 - Math.pow(1 - t, 3);
        last = mid + (to - mid) * e;
        onSeek(last, true);
        settleRaf.current = t < 1 ? requestAnimationFrame(step) : 0;
        if (t >= 1) land();
      };
      settleRaf.current = requestAnimationFrame(step);
    }, 300);
  };
  const release = () => {
    const d = drag.current;
    drag.current = null;
    // A pause before letting go is a drop, not a throw.
    if (!d) return;
    if (performance.now() - d.t > 80 || Math.abs(d.v) < 0.00012 || window.MCU_MOTION.reduced()) { settle(); return; }
    let v = Math.max(-0.004, Math.min(0.004, d.v)), pos = d.last, prev = performance.now();
    const step = (now: number) => {
      const dt = Math.min(32, now - prev); prev = now;
      pos += v * dt; v *= Math.pow(0.995, dt);
      const end = pos <= 0 || pos >= 1;
      pos = Math.max(0, Math.min(1, pos));
      onSeek(pos, true);
      fling.current = end || Math.abs(v) < 0.00002 ? null : requestAnimationFrame(step);
      if (fling.current == null) settle();
    };
    fling.current = requestAnimationFrame(step);
  };
  const n = titles.length, gap = 7;
  const [barW, setBarW] = React.useState(1266);
  React.useLayoutEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const ro = new ResizeObserver(() => setBarW(el.offsetWidth));
    ro.observe(el); setBarW(el.offsetWidth);
    return () => ro.disconnect();
  }, []);
  const f = (i: number) => (places && places[i] != null ? places[i] : n > 1 ? i / (n - 1) : 0.5);
  const laneOf = (t: TimeTitle) => lanes.indexOf(t.reality || '616');
  const pct = (v: number) => `${(v * 100).toFixed(3)}%`;
  const at = (e: React.PointerEvent) => { const r = ref.current!.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
  const I18N = window.MCU_I18N;
  const doomI = titles.findIndex((t) => t.id === 'doomsday');
  const hotI = canvasHot ? titles.findIndex((t) => t.id === canvasHot) : -1;
  const hotTitle = hotI >= 0 ? titles[hotI] : null;
  // Story eras (approved 2026-12-12): each era's run along the bar, from a
  // tick halfway between its first title and the last title of the era
  // before it to the next tick. Its name sits at its start only where the
  // segment holds it (The Blip and After Endgame are too narrow: the window's
  // readout and the hover tip name them).
  const E = window.MCU_storyEras;
  const eraOf = E ? E.eraOf(titles) : {} as Record<string, number>;
  const runs: { e: number; i: number; j: number; a: number; b: number }[] = [];
  titles.forEach((t, i) => { const e = eraOf[t.id] ?? 0; const last = runs[runs.length - 1]; if (last && last.e === e) last.j = i; else runs.push({ e, i, j: i, a: 0, b: 1 }); });
  runs.forEach((r, k) => {
    r.a = k === 0 ? Math.min(f(r.i), f(r.j)) : (f(runs[k - 1].j) + f(r.i)) / 2;
    r.b = k === runs.length - 1 ? Math.max(f(r.i), f(r.j)) : (f(r.j) + f(runs[k + 1].i)) / 2;
  });
  const eraRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const [eraWs, setEraWs] = React.useState('');
  React.useLayoutEffect(() => {
    const ws = runs.map((_, k) => (eraRefs.current[k] ? eraRefs.current[k]!.offsetWidth : 0)).join(',');
    if (ws !== eraWs) setEraWs(ws);
  });
  const eraW = eraWs ? eraWs.split(',').map(Number) : [];
  const titleTip = (t: TimeTitle, x: number, go: boolean) => {
    const k = t.reality || '616';
    return <MinimapTip x={x} posters={[t]} heading={I18N.titleName(t)} lines={[
      <span className="inline-flex items-center gap-1.5">{k !== '616' && <span className="size-1.5 rounded-full" style={{ background: realityColor(k) }}/>}<span style={k !== '616' ? { color: realityColor(k) } : undefined}>{tr('reality.' + k)}</span>{t.story && k === '616' ? ' · ' + t.story : ''}</span>,
      // How many titles it connects to, with the card badge's icon (Andre,
      // 2026-11-30: "how many connections each movie establishes").
      ...(counts && counts[t.id] ? [<span className="time-tip-conn inline-flex items-center gap-1.5 tabular-nums">
        <svg className="size-3 flex-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="8" r="2.5"/><circle cx="10" cy="18" r="2.5"/><path d="M8.4 6.5 15.6 7.5M7 8.4 9.2 15.6M16.5 10.1 11.6 16.2"/></svg>
        {tr('card.connections', { n: counts[t.id] })}</span>] : []),
      ...(go ? [tr('timebar.go')] : [])]}/>;
  };
  // A card hovered on the canvas gets the card its dot gets, floating over
  // the bar at the dot, clear of the screen's edges (Andre, 2026-11-30: the
  // small name ran off screen and lined up with the bar's own marks).
  const canvasTip = !hover && hotTitle && ref.current ? titleTip(hotTitle, ref.current.getBoundingClientRect().left + f(hotI) * barW, false) : null;
  const tip = canvasTip || (hover && (() => {
    if (hover.kind === 'title' && hover.id) {
      const t = titles.find((x) => x.id === hover.id)!;
      return titleTip(t, hover.x, true);
    }
    if (hover.kind === 'lane' && hover.id) {
      const own = titles.filter((t) => (t.reality || '616') === hover.id);
      return <MinimapTip big x={hover.x} posters={own.slice(0, 4)} dot={realityColor(hover.id)} heading={tr('reality.' + hover.id)}
        // Short, like the lane's own label ("2 titles · a Peter Parker of its
        // own"): titles' names ran the card past half the screen (Andre, 2026-11-29).
        lines={[tr('lanes.count', { n: own.length }) + ' · ' + tr('lanes.sub.' + hover.id), tr('timebar.laneGo')]}/>;
    }
    if (hover.kind === 'window' && win) {
      const on = titles.filter((_, i) => f(i) >= win[0] && f(i) <= win[1]);
      return <MinimapTip x={hover.x} posters={on.slice(0, 5)} heading={tr('timebar.onScreen', { year })} lines={[tr('timebar.windowHint', { n: on.length })]}/>;
    }
    if (hover.kind === 'era' && hover.id != null && E) {
      const r = runs[Number(hover.id)];
      if (r) {
        const own = titles.slice(Math.min(r.i, r.j), Math.max(r.i, r.j) + 1);
        return <MinimapTip big x={hover.x} posters={own.slice(0, 4)} heading={E.name(r.e)} lines={[eraTitlesWith(tr, r.e, own.length), tr('timebar.go')]}/>;
      }
    }
    if (hover.kind === 'doom' && doomI >= 0) {
      return <MinimapTip x={hover.x} posters={[titles[doomI]]} heading={I18N.titleName(titles[doomI])} lines={[tr('lanes.realitiesMeet')]}/>;
    }
    return null;
  })());
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();
  // While the camera glides, the window and its year ride the same 600ms
  // curve as the canvas (spatial-card.tsx MOVE, app.tsx glideTo), and the
  // year reads the title under the window's middle as it moves. Reduce
  // motion: the camera snaps (no glide), and so does the window.
  const w: [number, number] = win || [0, 1];
  if (win) lastWin.current = win;
  // The year shown: the live one while gliding (until the first frame reads
  // it, the one shown before the glide), else the camera's.
  // A title with no story year of its own under the window's middle (Black
  // Panther 3, where End to start opens) left the year blank: the nearest
  // title that has one names it, as on phones.
  const yearAt = year || (() => {
    if (!win) return '';
    const fm = (win[0] + win[1]) / 2;
    let best = '', bd = Infinity;
    titles.forEach((t, i) => { const d = Math.abs(f(i) - fm); if (t.story && d < bd) { bd = d; best = t.story; } });
    return best;
  })();
  const shownYear = glide ? (liveYear ?? lastYear.current) : yearAt;
  lastYear.current = shownYear;
  // The readout names the era the window is in: "2018–2023 · The Blip".
  const midEra = (() => {
    if (!win || !E || !titles.length) return null;
    const fm = (win[0] + win[1]) / 2;
    let best = 0, bd = Infinity;
    titles.forEach((t, i) => { const d = Math.abs(f(i) - fm); if (d < bd) { bd = d; best = i; } });
    return eraOf[titles[best].id] ?? null;
  })();
  // A title whose story year is a word (What If…?'s "Multiverse", Loki's
  // "Outside time") read "Multiverse · The Multiverse": the era alone then.
  const readout = shownYear && midEra != null && E ? (/^\d/.test(String(shownYear)) ? `${shownYear} · ${E.name(midEra)}` : E.name(midEra)) : shownYear;
  // Doomsday's name hides while the window's year would touch it, as on
  // phones: with the window over Doomsday the two were drawn over each other
  // ("c. 2028" on "Doomsday"), and End to start opens there (Notion "The time
  // bar's year covers Doomsday's name", 2026-12-08). Widths are measured
  // after each change.
  const yearRef = React.useRef<HTMLSpanElement | null>(null);
  const doomRef = React.useRef<HTMLButtonElement | null>(null);
  const [labelWs, setLabelWs] = React.useState<[number, number]>([0, 0]);
  React.useLayoutEffect(() => {
    const ws: [number, number] = [yearRef.current ? yearRef.current.offsetWidth : 0, doomRef.current ? doomRef.current.offsetWidth : 0];
    if (Math.abs(ws[0] - labelWs[0]) > 0.5 || Math.abs(ws[1] - labelWs[1]) > 0.5) setLabelWs(ws);
  });
  const doomCovered = !!win && doomI >= 0 && Math.abs(((win[0] + win[1]) / 2 - f(doomI)) * barW) < (labelWs[0] + labelWs[1]) / 2 + 8;
  React.useEffect(() => {
    if (!glide) { setLiveYear(null); return undefined; }
    let raf = 0;
    const tick = () => {
      const box = winRef.current, track = ref.current;
      if (box && track) {
        const b = box.getBoundingClientRect(), r = track.getBoundingClientRect();
        const mid = ((b.left + b.right) / 2 - r.left) / r.width;
        let best = -1, bd = Infinity;
        // The nearest title with a story year, as at rest (yearAt).
        titles.forEach((t, i) => { const d = Math.abs(f(i) - mid); if (t.story && d < bd) { bd = d; best = i; } });
        const y = best >= 0 ? titles[best].story || '' : '';
        setLiveYear((v) => (v === y ? v : y));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); setLiveYear(null); };
  }, [glide]);
  return (
    <>
    <div className="time-veil pointer-events-none absolute right-0 bottom-0 left-0 z-29 h-[146px] bg-linear-to-t from-(--canvas-bottom) from-55% to-transparent" aria-hidden="true"/>
    <div className="time-bar absolute right-[166px] bottom-[26px] left-6 z-30 h-[92px] select-none" onMouseDown={stop} onWheel={stop} onClick={stop}
      role="group" aria-label={tr('timebar.label')}>
      {/* The year above the window, and Doomsday's name above its dot. The two
          share one baseline (Notion "Desktop time bar: the Doomsday label and
          the year label share one baseline", 2026-12-08): Doomsday's button takes the year's
          line box (text-label at top 0), so its line sits on the year's
          baseline, and the caption-sized name sits on that line. The year stops
          8px from the screen's left edge (the bar starts at 24): a narrow window
          at the start would center a long era name past it. */}
      {win && <span ref={yearRef} className="time-year absolute -top-1 -translate-x-1/2 text-label font-semibold whitespace-nowrap text-foreground tabular-nums" style={{ left: `max(${labelWs[0] / 2 - 16}px, ${pct((win[0] + win[1]) / 2)})`, transition: glide ? GLIDE_LEFT : undefined }}>{readout}</span>}
      {doomI >= 0 && <button ref={doomRef} type="button" className={cn('time-doom absolute -top-1 -translate-x-1/2 cursor-pointer text-label font-semibold whitespace-nowrap text-foreground', doomCovered && 'invisible')}
        style={{ left: pct(f(doomI)) }} onMouseEnter={(e) => setHover({ kind: 'doom', x: e.clientX })} onMouseLeave={() => setHover(null)} onClick={() => onGo('doomsday')}><span className="text-caption">{tr('timebar.doomsday')}</span></button>}
      <div ref={ref} className="time-track absolute top-[26px] right-0 left-0 cursor-pointer" style={{ height: (lanes.length - 1) * gap + 4 }}
        onPointerDown={(e) => { stopSettle(); if ((e.target as HTMLElement).closest('.time-dot, .time-window')) return; stopFling(); onSeek(at(e)); }}>
        {(win || lastWin.current) && (
          <div ref={winRef} className="time-window absolute -top-1.5 cursor-grab rounded-md border-[1.25px] border-foreground/30 bg-foreground/5 hover:border-foreground/70 active:cursor-grabbing"
            // As tall as the lanes on screen, as wide as the time on screen
            // (Andre, 2026-11-30): a lane's row is its line ± half a row.
            style={{ left: `calc(${pct(w[0])} - 6px)`, width: `calc(${pct(w[1] - w[0])} + 12px)`,
              // Every lane on screen and every year: the bar's whole span,
              // faded out, so a glide in from there can grow out of it.
              opacity: win ? 1 : 0, pointerEvents: win ? undefined : 'none', transition: glide ? GLIDE_BOX : undefined,
              ...(rows ? { top: 2 + Math.max(-0.5, rows[0]) * gap - 4, height: Math.max(12, (Math.min(lanes.length - 0.5, rows[1]) - Math.max(-0.5, rows[0])) * gap + 8) } : { height: (lanes.length - 1) * gap + 16 }) }}
            onPointerDown={(e) => { stopFling(); stopSettle(); e.currentTarget.setPointerCapture(e.pointerId); const c = (w[0] + w[1]) / 2; drag.current = { off: at(e) - c, last: c, t: performance.now(), v: 0, y: e.clientY }; }}
            onPointerMove={(e) => {
              const d = drag.current; if (!d) return;
              const c = at(e) - d.off, now = performance.now(), dt = now - d.t;
              if (dt > 0) d.v = 0.8 * ((c - d.last) / dt) + 0.2 * d.v;
              d.last = c; d.t = now;
              onSeek(c, true);
              // Up and down too, while only some lanes are on screen.
              const dy = e.clientY - d.y; d.y = e.clientY;
              if (dy && rows && onPanRows) onPanRows(dy / gap);
            }}
            onPointerUp={release} onPointerCancel={() => { drag.current = null; }}
            onMouseEnter={(e) => enterOther({ kind: 'window', x: e.clientX })} onMouseLeave={leaveAny}/>
        )}
        {lanes.map((k, j) => {
          const own = titles.map((t, i) => [t, i] as const).filter(([t]) => (t.reality || '616') === k);
          if (!own.length) return null;
          const s = k === '616' ? 0 : f(own[0][1]);
          const e = (k === '828' || k === '10005') && doomI >= 0 ? f(doomI) : k === '616' ? 1 : f(own[own.length - 1][1]);
          const dim = hover && hover.kind === 'lane' && hover.id !== k;
          return (
            <button key={k} type="button" className="time-lane absolute h-[7px] -translate-y-1/2 cursor-pointer" aria-label={tr('reality.' + k)}
              style={{ left: pct(s), width: pct(Math.max(0.002, e - s)), top: j * gap + 2 }}
              onMouseEnter={(ev) => enterOther({ kind: 'lane', id: k, x: ev.clientX })} onMouseLeave={leaveAny} onClick={() => onLane(k)}>
              <span className="absolute top-1/2 right-0 left-0 block -translate-y-1/2" style={{ height: (hover && hover.kind === 'lane' && hover.id === k) || canvasLane === k || (hotTitle && (hotTitle.reality || '616') === k) ? 2 : 1, background: realityColor(k),
                // The lanes on screen read a little stronger (Andre, 2026-11-30);
                // with a person pinned every line fades to 15%, as the library's
                // Pinned variant draws it, so their red dots stand out.
                opacity: dim || lit ? 0.15 : inView && inView.includes(k) ? (k === '616' ? 0.5 : 0.85) : k === '616' ? 0.3 : 0.55 }}/>
            </button>
          );
        })}
        {titles.map((t, i) => {
          const k = t.reality || '616', j = laneOf(t);
          const hot = hover && hover.kind === 'title' && hover.id === t.id;
          // Hovered on the canvas: the same answer the bar gives its own hover.
          const fromCanvas = !hot && canvasHot === t.id;
          // The open title (the stepper's, with a character pinned): a solid
          // ink dot a little larger than the rest, so the bar says where you
          // are (Andre, 2026-11-29: the red dots didn't show which one was on;
          // 2026-11-30: smaller, so it doesn't touch its neighbors).
          const cur = current === t.id;
          // A pinned character's titles: red dots with a white ring, the rest faded (R6-3).
          const pin = lit ? lit.has(t.id) : false;
          const dim = (hover && hover.kind === 'lane' && hover.id !== k) || (lit && !pin);
          return (
            <button key={t.id} data-title={t.id} type="button" className={cn('time-dot absolute -translate-1/2 cursor-pointer rounded-full after:absolute after:-inset-x-[7px] after:-inset-y-[1.5px]', cur ? 'current z-1 size-1.5 shadow-[0_0_0_1px_var(--background)]' : fromCanvas ? 'canvas-hot z-1 size-1.5 shadow-[0_0_0_1px_var(--background)]' : hot ? 'size-1.5 shadow-[0_0_0_1px_var(--background)]' : pin ? 'lit size-1.5 ring-[1.5px] ring-background' : 'size-1')}
              aria-current={cur ? 'true' : undefined}
              style={{ left: pct(f(i)), top: j * gap + 2, // Hovered or open, a dot is only a little larger (6px against 4px), solid,
              // with a 1px background ring: 7px apart, the lanes' dots never touch
              // (Andre, 2026-11-30: the 17px ringed dot ran into its neighbors).
              // The open title is ink, among a pinned person's red dots too.
              background: cur ? 'var(--foreground)' : pin ? 'var(--brand)' : realityColor(k), '--cur-dot': pin || lit ? 'var(--brand)' : 'var(--foreground)', '--hot-ring': realityColor(k), opacity: cur || fromCanvas ? 1 : dim ? 0.2 : k === '616' && !hot && !pin ? 0.55 : 1 } as React.CSSProperties}
              aria-label={I18N.titleName(t)}
              onMouseEnter={(e) => enterDot(t.id, e.clientX)} onMouseLeave={leaveAny}
              onClick={() => onGo(t.id)}/>
          );
        })}
      </div>
      {/* Story eras along the bottom: a tick at each era's start, and its name
          where its segment holds it (foreground 85%, medium; Andre,
          2026-12-12: the years' gray read too muted as words). The board
          draws them at 11; the app's floor is 12 (text-caption). Hovering a
          segment names any era in the Lane-sized tip; a click goes to its
          first title. */}
      {runs.map((r, k) => k > 0 && (
        <span key={'tick' + r.e + '-' + k} className="time-era-tick pointer-events-none absolute top-[20px] h-[calc(100%-38px)] w-px bg-foreground/35" style={{ left: pct(r.a) }} aria-hidden="true"/>
      ))}
      {runs.map((r, k) => {
        const segW = (r.b - r.a) * barW;
        const fits = eraW[k] > 0 && eraW[k] + 10 <= segW;
        const first = titles[Math.min(r.i, r.j)];
        return (
          <button key={'era' + r.e + '-' + k} type="button" className="time-era absolute bottom-0 h-4 cursor-pointer text-left"
            style={{ left: pct(r.a), width: pct(Math.max(0.002, r.b - r.a)) }} aria-label={E ? E.name(r.e) : ''}
            onMouseEnter={(ev) => enterOther({ kind: 'era', id: String(k), x: ev.clientX })} onMouseLeave={leaveAny}
            onClick={() => first && onGo(first.id)}>
            <span ref={(el) => { eraRefs.current[k] = el; }} className={cn('time-era-name absolute bottom-0 left-1 text-caption leading-4 font-medium whitespace-nowrap text-foreground/85', !fits && 'invisible')}>{E ? E.name(r.e) : ''}</span>
          </button>
        );
      })}
      {tip}
    </div>
    </>
  );
}

/** A title from another reality, or one that visits an Earth with no lane of
 *  its own, gets a small mark under its card in the lanes ("visits
 *  Earth-838", "visitors from 2 other Earths"). Phones draw it under the era
 *  rows' cards too (direction A), where the cards sit closer: `short` says
 *  "visitors from 2 Earths", as the phone board does, and `maxW` (the card's
 *  width) keeps a long one from running into its neighbor's. It fades while
 *  a lane's name sits over it (LaneLayer sets data-under). */
export function VisitMark({ x, y, title, short = false, maxW }: { x: number; y: number; title: import('../types/catalog').Title; short?: boolean; maxW?: number }) {
  const lanes = ['616', 'tva', 'whatif', '828', '10005', '86445'];
  const off = (title.crossings || []).filter((c) => !lanes.includes(c.reality) && c.reality !== 'xmen');
  if (!off.length) return null;
  const meets = off.filter((c) => c.kind === 'meets');
  const text = meets.length ? tr(short ? 'lanes.mark.meetsShort' : 'lanes.mark.meets', { n: meets.length })
    : tr('lanes.mark.visits', { reality: off.map((c) => tr('reality.' + c.reality)).join(tr('lanes.and')) });
  return (
    <span className="visit-mark pointer-events-none absolute z-2 inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2 py-0.5 text-caption whitespace-nowrap text-foreground/80 shadow-xs transition-opacity duration-150 motion-reduce:transition-none data-[under]:opacity-0 [.canvas.lines-settling_&]:opacity-0"
      style={{ left: x, top: y, maxWidth: maxW }}>
      <span className="size-1.5 flex-none rounded-full" style={{ background: realityColor(off[0].reality) }}/><span className="min-w-0 truncate">{text}</span>
    </span>
  );
}

/** The overview below 40% zoom (Notion "Connections: zoom levels", Round 5,
 *  Andre, 2026-11-29): every title as a Mini card, one line per phase,
 *  stacked and left-aligned, the block centered across the screen, a little
 *  above the middle (32px over it, 64px under it, clear of the zoom
 *  control), and grown to fill it (Andre, 2026-11-29, reviewing the build:
 *  on a tall window the frames' 72px cap left the space below empty, and the
 *  block sat too close to the bottom). The Mini card is 54px wide on a
 *  laptop (1440 × 900), 71px at 1920 × 1080 and larger on
 *  taller screens, up to OVERVIEW.max; its corners, the gaps between cards and
 *  between lines grow with it (Figma Design System, Mini card 377:1084 and
 *  Phase line 377:1093). The canvas lays it out here and morphs its cards
 *  from the places this returns, all in viewport pixels. `counts` is each
 *  line's number of titles; `fontScale` is the root font size over 16, so a
 *  larger Text size keeps the heading clear of its cards. */
export const OVERVIEW = { top: 32, bottom: 64, side: 64, max: 120, min: 24 };
export function overviewLayout(counts: number[], W: number, H: number, fontScale = 1) {
  const n = counts.length, most = Math.max(1, ...counts);
  // The heading's line (text-body at line-height 1.2) and the 8px under it.
  const head = Math.round(18 * fontScale) + 8;
  // A card w wide is 1.5w tall; cards are w/9 apart and lines w/3 apart.
  const byH = (H - OVERVIEW.top - OVERVIEW.bottom - n * head) / (n * 1.5 + (n - 1) / 3);
  const byW = (W - 2 * OVERVIEW.side) / (most + (most - 1) / 9);
  const w = Math.max(OVERVIEW.min, Math.floor(Math.min(OVERVIEW.max, byH, byW)));
  const h = w * 1.5, gap = Math.round(w / 9), lineGap = Math.round(w / 3), radius = Math.round(w / 12);
  const width = most * w + (most - 1) * gap;
  const height = n * (head + h) + (n - 1) * lineGap;
  const x = Math.max(OVERVIEW.side, Math.round((W - width) / 2));
  // Centered in the room left between the margins: a little higher than the
  // middle, clear of the zoom control (Andre, 2026-11-29).
  const y = Math.max(OVERVIEW.top, Math.round(OVERVIEW.top + (H - OVERVIEW.top - OVERVIEW.bottom - height) / 2));
  const lines = counts.map((_, i) => ({ x, y: y + i * (head + h + lineGap) }));
  return { w, h, gap, radius, head, lines };
}

/** One phase in the overview below 40% zoom, in place of its row and its
 *  lines: a plain heading ("Phase 3" in the foreground color, then "11
 *  titles · 2016–2019" muted; phases carry no color, which only ever means a
 *  reality: Andre, 2026-11-29, "Yes, neutral phases") and every title in the phase as a Mini card, the whole
 *  poster with no bar. A click zooms to the phase's row, centered on the
 *  title clicked (or the phase's first titles, from the keyboard).
 *  On the way between the cards and the overview the canvas's own cards are
 *  drawn where the Mini cards go: `reveal` (0 to 1) fades the heading in,
 *  and `cards` shows the Mini cards (and takes clicks) once the overview is
 *  all the way in. */
export function PhaseLine({ x, y, size, label, phase, titles, caption, reveal, cards, onOpen, onHoverTitle, lit = null }: {
  x: number; y: number; size: { w: number; h: number; gap: number; radius: number; head: number };
  label: string; phase?: number | null; titles: import('../types/catalog').Title[];
  caption: string; reveal: number; cards: boolean; onOpen: (id?: string) => void;
  /** A Mini card hovered (or left: null): its title's lines draw (Notion
   *  "Connections: one line rule for every order", 2026-12-01). */
  onHoverTitle?: (id: string | null) => void;
  /** While a title is hovered: it and the titles it connects to; the rest fade. */
  lit?: Set<string> | null;
}) {
  const down = React.useRef<{ x: number; y: number } | null>(null);
  const { w, h, gap, radius, head } = size;
  return (
    <button type="button" data-phase={phase || undefined}
      className={cn('phase-line absolute block cursor-pointer rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
        cards ? 'pointer-events-auto' : 'blending pointer-events-none')}
      tabIndex={cards ? undefined : -1}
      style={{ left: x, top: y, width: titles.length * w + (titles.length - 1) * gap, height: head + h }}
      aria-label={label + ', ' + caption + '. ' + tr('overview.open')}
      onMouseDown={(e) => { down.current = { x: e.clientX, y: e.clientY }; }}
      onClick={(e) => {
        // A drag that started here pans the canvas; only a click zooms.
        const d = down.current;
        if (d && e.detail && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 4) return;
        e.stopPropagation();
        const card = (e.target as HTMLElement).closest<HTMLElement>('.mini-card');
        onOpen(card ? card.dataset.id : undefined);
      }}>
      <span className="phase-heading absolute top-0 left-0 flex items-baseline gap-2 whitespace-nowrap leading-[1.2]" style={{ opacity: reveal }}>
        <span className="text-body font-semibold text-foreground">{label}</span>
        <span className="phase-caption text-caption text-muted-foreground tabular-nums">{caption}</span>
      </span>
      {titles.map((t, k) => (
        <span key={t.id} data-id={t.id}
          className={cn('mini-card absolute block overflow-hidden border border-border bg-card shadow-card [&>*]:size-full [&_img]:size-full [&_img]:object-cover [&_svg]:size-full [&_.poster-mono-year]:hidden',
            'transition-[translate,opacity] duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 [:root.reduce-motion_&]:hover:translate-y-0',
            !cards && 'invisible', lit && !lit.has(t.id) && 'opacity-35')}
          style={{ left: k * (w + gap), top: head, width: w, height: h, borderRadius: radius }}
          onMouseEnter={onHoverTitle && cards ? () => onHoverTitle(t.id) : undefined}
          onMouseLeave={onHoverTitle && cards ? () => onHoverTitle(null) : undefined}>
          <window.PosterArt title={t}/>
        </span>
      ))}
    </button>
  );
}

/** The compact card: All titles with its bar (every order but By Phase), then
 *  Up next with ✓ and ✕. The same card in the same place on Connections and
 *  in Titles (Andre, 2026-11-15): top right on desktop, docked above the
 *  bottom bar on phones (Notion "Titles 4/5"), where it is within thumb reach.
 *  `floating`: desktop, placed top right of the canvas; off, the host places
 *  it (the desktop Titles list pins it to its own top-right corner).
 *  On phones it publishes the room it takes as --dock-h on the main area, as
 *  a guide's dock does, so the list's last row scrolls clear of it. */
export function SpatialOverall({ touch, floating = true, children }: { touch: boolean; floating?: boolean; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    const main = touch && el ? el.closest<HTMLElement>('.m-main') : null;
    if (!el || !main) return undefined;
    const set = () => main.style.setProperty('--dock-h', Math.ceil(el.offsetHeight + (parseFloat(getComputedStyle(el).bottom) || 0)) + 'px');
    set();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(set);
    if (ro) ro.observe(el);
    return () => { if (ro) ro.disconnect(); main.style.removeProperty('--dock-h'); };
  }, [touch]);
  return (
    <div ref={ref} className={cn('spatial-overall pointer-events-none z-40',
      // Desktop: top right, on Connections and in Titles, as wide as a
      // guide's card.
      !touch && cn(B.WIDGET, floating ? 'absolute top-3.5 right-4 w-[340px] max-w-[calc(100%-32px)]' : 'w-[340px]'),
      // Phones: the dock card over the bottom of the main area, the same
      // card as a pinned character's and a guide's (Multiverse (Mobile)).
      touch && B.DOCK)}>
      {children}
    </div>
  );
}

/** Nothing matches: say so and offer the one action that brings titles back,
 *  instead of an empty canvas. Events stop here so the button never starts a
 *  pan or a background tap. */
export function SpatialEmpty({ actionLabel, onAction, query = null, title = null, sub = null }: { actionLabel: string | null; onAction: () => void; query?: string | null; title?: string | null; sub?: string | null }) {
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();
  return (
    <div className={cn('spatial-empty absolute top-1/2 left-1/2 z-30 w-max max-w-[min(360px,calc(100%-32px))] -translate-1/2 rounded-xl px-6 py-[22px] text-center', FLOAT)}
      role="status" onMouseDown={stop} onTouchStart={stop} onTouchEnd={stop} onClick={stop}>
      {/* A search names what it looked for: search finds more than titles now. */}
      <div className="spatial-empty-t text-heading font-semibold text-foreground">{title || (query ? tr('empty.query', { q: query }) : tr('empty.title'))}</div>
      <div className="spatial-empty-s mt-1.5 text-body leading-[1.4] text-muted-foreground">{sub || tr('empty.sub')}</div>
      {actionLabel && <Button variant="outline" className="spatial-empty-btn mt-3.5" onClick={onAction}>{actionLabel}</Button>}
    </div>
  );
}

/** The two titles a hovered thread joins and the characters they share.
 *  Desktop only: phones have no hover. */
export function LineTooltip({ x, y, a, b, characters }: { x: number; y: number; a: string; b: string; characters: string[] }) {
  const I18N = window.MCU_I18N;
  const ta = window.TITLES.find((t) => t.id === a), tb = window.TITLES.find((t) => t.id === b);
  return (
    <div className="line-tooltip pointer-events-none fixed z-100 min-w-[180px] rounded-md bg-popover px-3 py-2.5 text-label text-popover-foreground shadow-md ring-1 ring-foreground/10 [.app.touch_&]:hidden"
      style={{ left: x + 12, top: y + 12 }}>
      {ta && tb && <div className="tt-titles mb-1.5 max-w-[280px] border-b border-border pb-1.5 font-semibold text-foreground">
        {I18N.titleName(ta)} <span className="font-normal text-muted-foreground" aria-hidden="true">↔</span> {I18N.titleName(tb)}
      </div>}
      <div className="tt-label mb-1.5 text-label font-medium text-muted-foreground">{tr('canvas.sharedCharacters')}</div>
      {characters.map((c) => (
        <div key={c} className="tt-row flex items-center gap-2 py-[3px]">
          <span className="tt-dot size-2 rounded-full" style={{ background: window.CHARACTERS[c].color }}/>
          <span>{I18N.charName(c)}</span>
        </div>
      ))}
    </div>
  );
}

export interface ContextFilters {
  search: string; setSearch: (v: string) => void;
  collectionFilter: string; setCollectionFilter: (v: string) => void;
  typeFilter: string; setTypeFilter: (v: string) => void;
  phaseFilter: string; setPhaseFilter: (v: string) => void;
  budgetFilter: string; setBudgetFilter: (v: string) => void;
  releaseFilter: string; setReleaseFilter: (v: string) => void;
  realityFilter?: string; setRealityFilter?: (v: string) => void;
}

// What the view is showing, and the way back to everything:
//   'float' - desktop Spatial, top-left of the canvas: the count, one removable
//             chip per filter (search, collection, type, phase, budget) and
//             Clear all. With `inList` it sits at the top of the desktop List.
//   'line'  - top of the mobile List/Grid (scrolls away with it).
//   'pill'  - mobile Spatial, top-left of the canvas clear of the zoom control.
// Phones show the count and how many filters, plus Clear; the search box,
// collection switch and Filters badge already name them.
// `showing` counts titles matching every filter, including the collection one,
// which only dims cards in Spatial.
/** The realities on the canvas, for the count pill's menu (Realities, Round
 *  6): each with its count; `hidden` is what Where leaves out. Since
 *  2026-12-02 the menu is Where, so a reality left out leaves the canvas
 *  (its lane, its cards) as it does from Filters. */
export interface CanvasRealities { list: { id: string; count: number }[]; hidden: string[]; onToggle: (id: string) => void }

export function ContextSummary({ variant, inList = false, showing, total, filters: f, realities = null, onOpen, zoomShown = true }: {
  variant: 'float' | 'line' | 'pill'; inList?: boolean; showing: number; total: number; filters: ContextFilters; realities?: CanvasRealities | null;
  /** Opens the Filters sheet (the phone pill, when it names the reality). */
  onOpen?: () => void;
  /** Phones: the zoom control is up (a pinch, a double-tap), so the pill makes
   *  room for it; otherwise the pill may take the whole top row (Andre,
   *  2026-12-02: "the counter takes over the whole top area if needed"). */
  zoomShown?: boolean;
}) {
  const chips: [string, string, () => void][] = [];
  const query = f.search.trim();
  if (query) chips.push(['search', `“${query}”`, () => f.setSearch('')]);
  if (f.collectionFilter !== 'all') chips.push(['collection', tr('collection.' + f.collectionFilter), () => f.setCollectionFilter('all')]);
  if (f.typeFilter !== 'all') chips.push(['type', tr(({ film: 'type.films', special: 'type.specials', short: 'type.shorts' } as Record<string, string>)[f.typeFilter] || 'type.series'), () => f.setTypeFilter('all')]);
  // One chip per chosen phase (Phase is multi-select); removing one keeps
  // the others.
  if (f.phaseFilter !== 'all') {
    const phases = f.phaseFilter.split(',');
    // Several phases make one chip, "Phases 4–6" (Notion "Filter chips: keep
    // the row on one line", A, Andre, 2026-12-15); its × clears them and
    // keeps an era. One phase, and an era, keep a chip of their own.
    const nums = phases.filter((n) => n[0] !== 'e').map(Number).sort((a, b) => a - b);
    if (nums.length > 1) {
      const runs: string[] = [];
      nums.forEach((n, i) => {
        if (i > 0 && n === nums[i - 1] + 1) { const r = runs[runs.length - 1].split('–'); runs[runs.length - 1] = r[0] + '–' + n; }
        else runs.push(String(n));
      });
      const eras = phases.filter((n) => n[0] === 'e');
      chips.push(['phases', tr('ctx.phases', { list: runs.join(', ') }), () => f.setPhaseFilter(eras.length ? eras.join(',') : 'all')]);
    }
    phases.filter((n) => nums.length < 2 || n[0] === 'e').forEach((n) => chips.push(['phase-' + n, window.MCU_whenLabel ? window.MCU_whenLabel(n) : tr('phase.label', { n }), () => {
      const rest = phases.filter((x) => x !== n);
      f.setPhaseFilter(rest.length ? rest.join(',') : 'all');
    }]));
  }
  if (f.budgetFilter !== 'all') chips.push(['budget', tr('budget.' + f.budgetFilter), () => f.setBudgetFilter('all')]);
  if (f.releaseFilter !== 'all') chips.push(['release', tr(f.releaseFilter === 'coming' ? 'filter.release.comingChip' : 'filter.release.chip'), () => f.setReleaseFilter('all')]);
  if (f.realityFilter && f.realityFilter !== 'all') {
    const ids = f.realityFilter.split(',');
    ids.forEach((id) => chips.push(['where-' + id, tr('reality.' + id), () => { const rest = ids.filter((x) => x !== id); if (f.setRealityFilter) f.setRealityFilter(rest.length ? rest.join(',') : 'all'); }]));
  }
  // With Where set, from Filters or the count pill's menu (one state,
  // reality= in the address), the pill names the realities shown, with their
  // dots, as the phone's pill does (Andre, 2026-12-02: "Instead of saying all
  // the realities that are hidden, should we just say the ones that are
  // selected?"); with none shown (reality=none) it says "Every reality
  // hidden".
  const shownRealities = realities && realities.hidden.length ? realities.list.map((r) => r.id).filter((id) => !realities.hidden.includes(id)) : [];
  const hiddenNote = realities && realities.hidden.length
    ? (shownRealities.length ? shownRealities.map((id) => tr('reality.' + id)).join(tr('lanes.and')) : tr('reality.none'))
    : null;
  const clearAll = () => {
    f.setSearch(''); f.setCollectionFilter('all'); f.setTypeFilter('all');
    f.setPhaseFilter('all'); f.setBudgetFilter('all'); f.setReleaseFilter('all'); if (f.setRealityFilter) f.setRealityFilter('all');
  };
  const count = showing === total ? tr('header.count', { n: total }) : tr('header.countOf', { shown: showing, total });
  // Keep the canvas pan/pinch handlers from treating a click here as a drag.
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();
  const clear = 'ctx-clear h-auto flex-none px-1 text-label font-normal whitespace-nowrap text-(--brand) hover:bg-transparent hover:underline';

  // Desktop, V6: Where shows in the count pill, as on the phone (Andre,
  // 2026-12-02, "Like phone": "Desktop's count pill carries Where: the
  // realities' dots, the count and their names, with one × to clear. Its
  // dropdown lists each reality so you can remove one at a time. No reality
  // chips. Other filters (phase, type, budget) keep their chips.").
  const pillWhere = !!realities && !inList && !!hiddenNote && !!f.setRealityFilter;
  const pillShown = shownRealities;
  const pillNote = hiddenNote;
  const floatChips = realities && !inList ? chips.filter(([k]) => !k.startsWith('where-')) : chips;
  // On the canvas the row stays on one line, clear of the Up next card: when
  // its chips won't fit, they fold into one "N filters" pill that lists
  // them, as the phone's pill does (Notion "Filter chips: keep the row on one line", B, Andre,
  // 2026-12-15: a wrapped row sat on the era names). Measured before paint;
  // a new set of chips or a new width tries the full row again.
  const rowRef = React.useRef<HTMLDivElement>(null);
  const [folded, setFolded] = React.useState(false);
  const foldable = variant === 'float' && !inList;
  const rowSig = floatChips.map(([k, l]) => k + ':' + l).join('|') + '|' + count + '|' + (pillNote || '');
  React.useLayoutEffect(() => { setFolded(false); }, [rowSig]);
  React.useLayoutEffect(() => {
    const el = rowRef.current;
    if (!foldable || folded || !el || floatChips.length < 2) return;
    const kids = [...el.children] as HTMLElement[];
    if (kids.length < 2) return;
    const last = kids[kids.length - 1].getBoundingClientRect();
    // It wrapped, or it runs under the Up next card in the top right.
    const card = el.parentElement && el.parentElement.querySelector('.spatial-overall');
    const cr = card ? card.getBoundingClientRect() : null;
    const underCard = !!cr && cr.width > 0 && last.right > cr.left - 8 && last.top < cr.bottom;
    if (kids[kids.length - 1].offsetTop > kids[0].offsetTop + 4 || underCard) setFolded(true);
  });
  React.useEffect(() => {
    const host = rowRef.current && rowRef.current.parentElement;
    if (!foldable || !host || typeof ResizeObserver === 'undefined') return;
    let w = host.clientWidth;
    const ro = new ResizeObserver(() => { if (host.clientWidth !== w) { w = host.clientWidth; setFolded(false); } });
    ro.observe(host);
    return () => ro.disconnect();
  }, [foldable]);
  if (variant === 'float') {
    const showFold = foldable && folded && floatChips.length > 1;
    return (
      <div ref={rowRef} data-folded={showFold ? '' : undefined} className={cn('ctx ctx-float pointer-events-none absolute top-3.5 left-4 z-40 flex max-w-[min(760px,calc(100%-32px))] flex-wrap items-center gap-x-2 gap-y-1.5 text-label [&>*]:pointer-events-auto',
        inList && 'ctx-static static mb-1.5 max-w-none')} onMouseDown={stop} onWheel={stop}>
        {realities && !inList ? (
          // The count pill (Realities, Round 6): a white pill with 8px corners
          // that opens "On the canvas", the realities with their counts.
          <span className="ctx-pill-wrap inline-flex h-8 items-center rounded-md border border-border bg-background shadow-xs has-data-popup-open:border-(--highlight-border)">
          <Popover>
            <PopoverTrigger render={<button type="button"/>} aria-label={tr('ctx.realitiesMenu', { count })}
              className={cn('ctx-count ctx-pill inline-flex h-full cursor-pointer items-center gap-1.5 rounded-md pl-3 text-label font-semibold whitespace-nowrap text-foreground tabular-nums outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50', pillNote ? 'pr-1.5' : 'pr-2')}>
              {pillShown.length > 0 && <span className="inline-flex flex-none" aria-hidden="true">
                {pillShown.map((id, i) => <span key={id} className={cn('size-2 rounded-full ring-2 ring-background', i > 0 && '-ml-0.5')} style={{ background: realityColor(id) }}/>)}
              </span>}
              <span role="status">{count}</span>
              {pillNote && <span className={cn('ctx-hidden min-w-0 max-w-[420px] truncate font-normal text-muted-foreground', pillWhere && 'ctx-where-names')}>{pillNote}</span>}
              {/* Filtered has no chevron, only the × (the DS's Filtered;
                  Andre, 2026-12-07: "Let's follow the desktop closer"). */}
              {!pillNote && <ChevronDownIcon className="size-3.5 text-muted-foreground" aria-hidden="true"/>}
            </PopoverTrigger>
            <PopoverContent align="start" sideOffset={6} className="ctx-menu w-[264px] gap-0 p-2">
              <div className="px-2 pt-1 pb-1.5 text-caption font-semibold text-muted-foreground">{tr('ctx.onCanvas')}</div>
              {realities.list.map(({ id, count: c }) => {
                // Each row turns its reality on or off in Where.
                const on = !realities.hidden.includes(id);
                // Hovering (or focusing) a row shows the reality's light card,
                // the same one as the (i) in the Filters pills.
                return (
                  <TooltipPrimitive.Root key={id}>
                  <TooltipPrimitive.Trigger render={<label/>} delay={120} closeDelay={60} className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-muted" data-reality={id}>
                    <Checkbox checked={on} onCheckedChange={() => realities.onToggle(id)} className="data-checked:border-foreground data-checked:bg-foreground data-checked:text-background dark:data-checked:bg-foreground"/>
                    <span className="size-2 flex-none rounded-full" style={{ background: realityColor(id), opacity: on ? 1 : 0.4 }}/>
                    <span className={cn('flex-1 text-label', on ? 'text-foreground' : 'text-muted-foreground')}>{tr('reality.' + id)}</span>
                    <span className="text-caption text-muted-foreground tabular-nums">{c}</span>
                  </TooltipPrimitive.Trigger>
                  <TooltipPrimitive.Portal>
                    <TooltipPrimitive.Positioner side="right" align="start" sideOffset={14} alignOffset={-6} className="isolate z-90">
                      <TooltipPrimitive.Popup className="reality-pop w-[340px] max-w-[calc(100vw-24px)] rounded-xl bg-popover p-3.5 text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0">
                        <window.RealityCard id={id}/>
                      </TooltipPrimitive.Popup>
                    </TooltipPrimitive.Positioner>
                  </TooltipPrimitive.Portal>
                  </TooltipPrimitive.Root>
                );
              })}
            </PopoverContent>
          </Popover>
          {pillWhere && <button type="button" className="ctx-unhide ctx-where-clear mr-1 inline-flex size-6 cursor-pointer items-center justify-center rounded-sm text-heading leading-none text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={tr('ctx.showAll')} title={tr('ctx.showAll')} onClick={() => f.setRealityFilter!('all')}>×</button>}
          </span>
        ) : <span className="ctx-count inline-flex h-7 items-center rounded-md border border-border bg-background px-[11px] text-label font-medium whitespace-nowrap text-foreground tabular-nums" role="status">{count}</span>}
        {showFold ? (
          <Popover>
            <PopoverTrigger render={<button type="button"/>}
              className="ctx-fold inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-border bg-background pr-2 pl-[11px] text-label font-medium whitespace-nowrap text-foreground shadow-xs outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
              {tr('context.filters', { n: floatChips.length })}<ChevronDownIcon className="size-3.5 text-muted-foreground" aria-hidden="true"/>
            </PopoverTrigger>
            <PopoverContent align="start" sideOffset={6} className="ctx-fold-menu w-[264px] gap-0.5 p-2">
              {floatChips.map(([key, label, onClear]) => (
                <button key={key} type="button" onClick={onClear} title={tr('context.remove', { label })} aria-label={tr('context.remove', { label })}
                  className="ctx-fold-item flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-label text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
                  <span className="min-w-0 truncate">{label}</span><span aria-hidden="true" className="text-heading leading-none text-muted-foreground">×</span>
                </button>
              ))}
            </PopoverContent>
          </Popover>
        ) : floatChips.map(([key, label, onClear]) => (
          <Button key={key} variant="outline" onClick={onClear} title={tr('context.remove', { label })} aria-label={tr('context.remove', { label })}
            className="ctx-chip h-7 gap-1.5 rounded-full pr-2 pl-[11px] text-label font-medium [&_span]:text-heading [&_span]:leading-none [&_span]:opacity-60 hover:[&_span]:opacity-100">
            {label}<span aria-hidden="true">×</span>
          </Button>
        ))}
        {floatChips.length > 1 && <Button variant="ghost" className={cn(clear, 'h-7 rounded-full bg-background/82 px-[11px]')} onClick={clearAll}>{tr('filters.clearAll')}</Button>}
      </div>
    );
  }

  const pill = variant === 'pill';
  // Phones, V6 (Notion "The Multiverse on phones: visit marks and the reality
  // in the count pill", direction A, Andre, 2026-12-01: "Name only if Where
  // alone"): with Where the only filter, the pill names the reality, as the
  // desktop pill's Filtered state does: its dot, the count, the reality and
  // ×, which clears it (a 44px target), and no chevron (Andre, 2026-12-07:
  // "Let's follow the desktop closer"). A tap on the rest opens Filters,
  // where Where lives; phones have no realities menu. Any other filter, alone
  // or with Where, keeps "N filters".
  const where = f.realityFilter && f.realityFilter !== 'all' ? f.realityFilter.split(',') : [];
  if (pill && where.length && chips.length === where.length && f.setRealityFilter) {
    const names = where.map((id) => tr('reality.' + id)).join(tr('lanes.and'));
    return (
      // It shares the top row with the zoom control (top right), stopping
      // short of the zoom's targets: the reality's names truncate first.
      <div className={cn('ctx ctx-pill ctx-where absolute top-3 left-3.5 z-40 box-border inline-flex h-[max(26px,1.625rem)] items-center rounded-md border border-border bg-background shadow-xs transition-[max-width,opacity] duration-250 motion-reduce:transition-none in-[.m-main.bar-held]:pointer-events-none in-[.m-main.bar-held]:opacity-0',
        zoomShown ? 'max-w-[calc(100%-13.5rem)]' : 'max-w-[calc(100%-1.75rem)]')} data-zoom={zoomShown ? 'shown' : 'rest'} onTouchStart={stop} onMouseDown={stop}>
        <button type="button" className="ctx-open inline-flex h-full min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-md pr-1 pl-3 text-label outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-label={tr('ctx.openFilters', { count, reality: names })} onClick={onOpen}>
          {/* Several realities' dots overlap, as a stack, so the row stays
              narrow enough to share with the zoom control at 320px. */}
          <span className="inline-flex flex-none" aria-hidden="true">
            {where.filter((id) => id !== 'none').map((id, i) => <span key={id} className={cn('size-2 rounded-full ring-2 ring-background', i > 0 && '-ml-0.5')} style={{ background: realityColor(id) }}/>)}
          </span>
          <b className="flex-none font-semibold whitespace-nowrap text-foreground tabular-nums" role="status">{count}</b>
          <span className="ctx-reality min-w-0 truncate text-muted-foreground">{names}</span>
        </button>
        <button type="button" className="ctx-where-clear relative mr-1 inline-flex h-6 w-6 flex-none cursor-pointer items-center justify-center rounded-sm text-heading leading-none text-muted-foreground after:absolute after:top-1/2 after:left-1/2 after:size-11 after:-translate-x-1/2 after:-translate-y-1/2 hover:bg-muted hover:text-foreground"
          aria-label={tr('context.remove', { label: names })} title={tr('context.remove', { label: names })} onClick={() => f.setRealityFilter!('all')}>×</button>
      </div>
    );
  }
  const chipList = (
    // The phone list names what is applied too (Notion "Rethink the Filters
    // menu"): the same removable chips as the desktop, under the count.
    <div className="ctx-chips mb-2.5 flex flex-wrap gap-1.5">
      {chips.map(([key, label, onClear]) => (
        <Button key={key} variant="outline" onClick={onClear} title={tr('context.remove', { label })} aria-label={tr('context.remove', { label })}
          className="ctx-chip h-[max(32px,2rem)] gap-1.5 rounded-full pr-2.5 pl-3 text-label font-medium [&_span]:text-heading [&_span]:leading-none [&_span]:opacity-60">
          {label}<span aria-hidden="true">×</span>
        </Button>
      ))}
    </div>
  );
  // Phones, V6 (Notion "Phone: the count pill gets a chevron and opens
  // Filters at Where", Andre, 2026-12-02): on the canvas the pill carries the
  // desktop pill's chevron, and a tap opens Filters at Where. Before, the
  // count was only a status. Its corners are desktop's, radius-md (Andre,
  // 2026-12-07: "Let's follow the desktop closer"; it was a full pill).
  const opens = pill && !!onOpen;
  const text = (
    <span className="ctx-text inline-flex min-w-0 flex-nowrap gap-x-[1ch] overflow-hidden text-label leading-[1.4] tabular-nums [&_b]:font-semibold [&_b]:text-foreground" role="status">
      <span className="ctx-seg whitespace-nowrap"><b>{count}</b></span>
      {/* The narrowest phones: the Spatial pill keeps just the count and Clear. */}
      {chips.length > 0 && <>{' '}<span className={cn('ctx-seg ctx-nfilters whitespace-nowrap', pill && 'max-[359px]:hidden')}>· {tr('context.filters', { n: chips.length })}</span></>}
    </span>
  );
  // On a phone, while the time bar is held (app.tsx marks m-main bar-held),
  // the pill fades out of the way and comes back on letting go (Andre,
  // 2026-12-07: "the count pill could temporary fade away").
  const row = (
    <div className={cn('ctx flex items-center gap-x-2 gap-y-1.5 text-label text-muted-foreground', `ctx-${variant}`,
      pill && 'transition-[max-width,opacity] duration-250 motion-reduce:transition-none in-[.m-main.bar-held]:pointer-events-none in-[.m-main.bar-held]:opacity-0', pill && (zoomShown ? 'max-w-[calc(100%-13.5rem)]' : 'max-w-[calc(100%-1.75rem)]'),
      pill ? 'absolute top-3 left-3.5 z-40 box-border min-h-[max(26px,1.625rem)] rounded-md border border-border bg-background/82 px-2.5 py-0.5 backdrop-blur-[6px] has-[.ctx-clear]:pr-1'
        : '-mt-0.5 mb-2.5 min-h-[22px] justify-between')} onTouchStart={stop} onMouseDown={stop}>
      {opens ? (
        // Even padding (Andre, 2026-12-07: "too much space on the right side
        // after the arrow"): the pill's own 10px on both sides, less the
        // chevron's built-in 3px on its right.
        <button type="button" className="ctx-open -my-0.5 -ml-2.5 inline-flex min-h-[max(24px,1.5rem)] min-w-0 cursor-pointer items-center gap-1.5 rounded-md py-0.5 pr-0 pl-2.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-label={tr('ctx.realitiesMenu', { count })} onClick={onOpen}>
          {text}
          <ChevronDownIcon className="ctx-chevron -mr-0.5 size-3.5 flex-none text-muted-foreground" aria-hidden="true"/>
        </button>
      ) : text}
      {chips.length > 0 && <Button variant="ghost" className={cn(clear, 'h-[max(26px,1.625rem)]')} onClick={clearAll}>{tr('context.clear')}</Button>}
    </div>
  );
  return variant === 'line' && chips.length ? <>{row}{chipList}</> : row;
}

Object.assign(window, { CAM_FAR, ZoomControl, BandLabel, LaneLayer, EdgeCues, VisitMark, TimeBar, EraLayer, realityColor, PhaseLine, OVERVIEW, overviewLayout, SpatialOverall, SpatialEmpty, LineTooltip, ContextSummary });
