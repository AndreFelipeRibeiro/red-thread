import React from 'react';
import { cn } from '@/lib/utils';
import type { Title } from '../types/catalog';
import { NEXUS, LANE_NOTE_TITLES, nexusOf, type NexusEvent } from '../data/nexus-data';
import { ChevronRightIcon } from 'lucide-react';
import { NEXUS_SNIPPETS, TURN_SNIPPETS, type Snippet } from '../data/snippets-data';
import { STORY_TURNS, TURN_YEARS, turnKindWith } from '../data/eras-data';
import { VideoSnippet, motionReduced } from './snippet';

// Nexus events (Notion "Nexus events: mark where the timeline branches, on
// the canvas and in Details", approved 2026-12-12, Round 2 · v3, direction
// B). A Nexus event is a moment the timeline branches off the Sacred
// Timeline, in Loki's sense, not a big moment in general. Two titles hold
// one, each on the bridge that leaves it on the desktop Multiverse; What
// If…? gets one note for its lane rather than a mark per episode. Loki
// season 2 is out (it holds the branches together and starts none).
//
// Where they show:
// - the desktop canvas: a node where the bridge leaves the card, the bridge's
//   label and its card (spatial-chrome.tsx LaneLayer);
// - the phone canvas: a short stub of the bridge with its node (the same);
// - the turning point "The multiverse opens · 2024": its (i) opens the card;
// - posters in lists and docks: a 16px seal (NexusSeal);
// - Details: a row in the title's list of moments after the synopsis
//   (MomentsList), with its turning points.

const tr = (key: string, vars?: Record<string, unknown>) => window.MCU_I18N.tr(key, vars);
const laneColor = (k: string) => `var(--reality-${k})`;

export { NEXUS, LANE_NOTE_TITLES, nexusOf };
export type { NexusEvent };
export const nexusByBridge = (key: string): NexusEvent | null => Object.values(NEXUS).find((e) => e.bridge === key) || null;
const titleOf = (id: string) => (window.TITLES as Title[]).find((t) => t.id === id) || null;
const nameOf = (id: string) => { const t = titleOf(id); return t ? window.MCU_I18N.titleName(t) : id; };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The glyph (the Parts' "Nexus glyph", 751:7309): a line with a branch
 *  curving off it, and the dot where it leaves. 12px, in currentColor. */
export function NexusGlyph({ className, size = 12 }: { className?: string; size?: number }) {
  return (
    <svg className={cn('nexus-glyph flex-none', className)} width={size} height={size} viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M1 9h10.5M5 8.5C7.6 8.5 7.6 3 11.25 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="4.9" cy="8.9" r="1.9" fill="currentColor"/>
    </svg>
  );
}

/** The seal (the Parts' "Nexus mark · seal", 751:7314): the lane's color, a
 *  ring in the on-image ground, the glyph in on-image. 22px on the desktop
 *  canvas, 18 on phones, 16 on list posters. */
export function NexusSeal({ ev, size = 16, className, label = true, style }: { ev: NexusEvent; size?: number; className?: string; label?: boolean; style?: React.CSSProperties }) {
  return (
    <span className={cn('nexus-seal inline-flex flex-none items-center justify-center rounded-full text-(--on-image) ring-[1.5px] ring-(--on-image-base)', className)}
      data-nexus={ev.id} style={{ width: size, height: size, background: laneColor(ev.lane), ...style }}
      role={label ? 'img' : undefined} aria-label={label ? tr('nexus.label') : undefined} aria-hidden={label ? undefined : true}>
      <NexusGlyph size={Math.round((size * 12) / 22)}/>
    </span>
  );
}

/** The seal on a list or dock poster, in the corner the poster leaves free
 *  (Round 2 · v3): bottom right, or bottom left where a character's photo
 *  sits bottom right (char-card.tsx). Nothing for a title with no event. */
export function PosterSeal({ id, corner = 'right', className }: { id: string; corner?: 'right' | 'left'; className?: string }) {
  const ev = nexusOf(id);
  if (!ev) return null;
  return <NexusSeal ev={ev} size={16} className={cn('poster-nexus pointer-events-none absolute bottom-[3px] z-2', corner === 'left' ? 'left-[3px]' : 'right-[3px]', className)}/>;
}

/** The two posters, the branch's and where it leads, as the turning point
 *  cards stack theirs. */
function Posters({ ids }: { ids: string[] }) {
  const ts = ids.map(titleOf).filter(Boolean) as Title[];
  return (
    <span className="relative flex-none" style={{ width: 30 + (ts.length - 1) * 10, height: 45 }} aria-hidden="true">
      {ts.map((t, i) => (
        <span key={t.id} className="absolute top-0 block h-[45px] w-[30px] overflow-hidden rounded-[4px] ring-[0.75px] ring-background [&>*]:size-full [&_img]:size-full [&_img]:object-cover [&_.poster-mono-year]:hidden" style={{ left: i * 10 }}>
          <window.PosterArt title={t}/>
        </span>
      ))}
    </span>
  );
}

/** The Nexus card (the Parts' "Nexus card · B"): the bridge card and the
 *  Nexus card in one. The glyph and "Nexus event · The 2012 Loki escapes",
 *  the sentence, "Avengers: Endgame → Loki", the naming line where there is
 *  one, and how to follow it ("Click to follow", "Tap to follow" on phones;
 *  none where nothing follows, as in the turning point's card). */
export function NexusCard({ ev, go = null, clip = true, className }: { ev: NexusEvent; go?: 'click' | 'tap' | null; clip?: boolean; className?: string }) {
  window.useI18n();
  // Its Video Snippet, full bleed above the card (snippet.tsx; Notion "Video
  // Snippets", approved 2026-12-14), where the moment has official footage.
  // No sound or full screen button here: the bridge card follows the pointer
  // and takes no clicks. The tap card (a click on desktop, a tap on phones)
  // puts the clip above its follow button itself, with both buttons, and
  // passes clip={false} (Andre, 2026-12-14: "Yes, add them").
  const snip = clip ? NEXUS_SNIPPETS[ev.id] : undefined;
  return (
    <>
    {snip && <VideoSnippet snip={snip}/>}
    <div className={cn('nexus-card flex gap-3', className)} data-nexus={ev.id}>
      <Posters ids={[ev.id, ev.to]}/>
      <span className="flex min-w-0 flex-col gap-1.5">
        <span className="nexus-card-head flex items-start gap-2 text-label font-semibold text-foreground">
          <span className="mt-[3px] flex" style={{ color: laneColor(ev.lane) }}><NexusGlyph/></span>
          {tr('nexus.head', { label: cap(tr(ev.label)) })}
        </span>
        <span className="text-label leading-[1.4] text-foreground/85">{tr(ev.about)}</span>
        <span className="text-caption leading-[1.4] text-muted-foreground">{nameOf(ev.id)} → {nameOf(ev.to)}</span>
        {ev.named && <span className="text-caption leading-[1.4] text-muted-foreground">{tr(ev.named)}</span>}
        {go && <span className="text-caption font-semibold" style={{ color: laneColor(ev.lane) }}>{tr(go === 'tap' ? 'nexus.tap' : 'lanes.bridgeGo')}</span>}
      </span>
    </div>
    </>
  );
}

/** What If…?'s lane note, in the same card look. */
export function LaneNoteCard({ className }: { className?: string }) {
  window.useI18n();
  return (
    <div className={cn('nexus-card nexus-lane-note flex gap-3', className)}>
      <Posters ids={['what-if', 'what-if-s2']}/>
      <span className="flex min-w-0 flex-col gap-1.5">
        <span className="nexus-card-head flex items-start gap-2 text-label font-semibold text-foreground">
          <span className="mt-[3px] flex" style={{ color: laneColor('whatif') }}><NexusGlyph/></span>
          {tr('nexus.lane.head', { name: tr('reality.whatif') })}
        </span>
        <span className="text-label leading-[1.4] text-foreground/85">{tr('nexus.lane.about')}</span>
        <span className="text-caption leading-[1.4] text-muted-foreground">{tr('nexus.lane.which')}</span>
      </span>
    </div>
  );
}

/** One row of Details' list of moments: a turning point, a Nexus event, or
 *  both at once (the multiverse opens, Loki season 1). `go` is the title the
 *  trip lands on, as search's pick of the same moment (search-suggest.tsx). */
type Moment = { key: string; turn: number | null; ev: NexusEvent | null; year: number; name: string; meta: string; snip?: Snippet; go: Title };

function momentsOf(title: Title): Moment[] {
  const SE = window.MCU_storyEras;
  const byStory = (window.TITLES as Title[]).slice().sort((a, b) => a.chronOrder - b.chronOrder);
  const ev = nexusOf(title.id);
  const out: Moment[] = [];
  let merged = false;
  STORY_TURNS.forEach((ids, n) => {
    const y = TURN_YEARS[n];
    if (!ids || !ids.includes(title.id)) return;
    const both = ev && y && ev.year === y ? ev : null;
    if (both) merged = true;
    const after = (SE && byStory.find((t) => SE.eraOfTitle(t) >= n)) || title;
    out.push({ key: 't' + n, turn: n, ev: both, year: y, name: tr('era.turn.' + n), meta: turnKindWith(tr, n, !!both), snip: TURN_SNIPPETS[n], go: after });
  });
  if (ev && !merged) {
    out.push({ key: 'n' + ev.id, turn: null, ev, year: ev.year, name: cap(tr(ev.label)), meta: tr('nexus.rowLeads', { year: ev.year, title: nameOf(ev.to) }), snip: NEXUS_SNIPPETS[ev.id], go: title });
  }
  return out.sort((a, b) => (a.year || Infinity) - (b.year || Infinity));
}

/** Desktop only: a mouse to hover with (Tailwind's hover: is gated the same way). */
const canHover = () => !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);

function MomentRow({ m }: { m: Moment }) {
  const vid = React.useRef<HTMLVideoElement>(null);
  // The loop's file is asked for on the first hover only (preload none).
  const [loop, setLoop] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);
  const over = React.useRef(false);
  const lane = m.ev ? laneColor(m.ev.lane) : undefined;
  const start = () => {
    if (!m.snip || !canHover() || motionReduced()) return;
    over.current = true;
    setLoop(true);
    const v = vid.current;
    if (v) { v.currentTime = 0; v.play().catch(() => {}); }
  };
  const stop = () => {
    over.current = false;
    const v = vid.current;
    if (v) { v.pause(); v.currentTime = 0; }
    setPlaying(false);
  };
  // The first hover mounts the video: play it once it's there.
  React.useEffect(() => {
    const v = vid.current;
    if (loop && v && v.paused && over.current) v.play().catch(() => {});
  }, [loop]);
  const go = () => {
    if (window.MCU_searchGo) window.MCU_searchGo({ kind: 'moment', turn: m.turn, nexus: m.ev ? m.ev.id : null, title: m.go });
  };
  return (
    <button type="button" className="td-moment group flex w-full cursor-pointer items-center gap-3 rounded-sm py-1.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      data-moment={m.key} data-snippet={m.snip ? m.snip.id : undefined}
      onPointerEnter={start} onPointerLeave={stop} onFocus={start} onBlur={stop} onClick={go}>
      <span className="td-moment-tile relative flex h-9 w-16 flex-none items-center justify-center overflow-hidden rounded-[4px] bg-muted" aria-hidden="true">
        {m.snip ? (
          <>
            <img className="size-full object-cover" src={m.snip.still} alt="" draggable={false}/>
            {loop && (
              <video ref={vid} className={cn('td-moment-loop absolute inset-0 size-full object-cover opacity-0', playing && 'opacity-100')}
                src={m.snip.loop} poster={m.snip.still} muted loop playsInline preload="none" disablePictureInPicture
                onPlaying={() => setPlaying(true)}/>
            )}
          </>
        ) : m.ev ? (
          <span className="flex" style={{ color: lane }}><NexusGlyph size={14}/></span>
        ) : (
          <span className="size-1.5 rounded-full bg-foreground"/>
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="td-moment-name text-label font-semibold text-foreground group-hover:underline group-focus-visible:underline">{m.name}</span>
        {/* The mark sits on the first line when the meta wraps (a 375-wide
            phone: "… · leads to Loki"). */}
        <span className="td-moment-meta flex items-start gap-1.5 text-caption text-muted-foreground">
          <span className="flex h-[1lh] flex-none items-center" style={{ color: lane }}>
            {m.ev ? <NexusGlyph/> : <span className="size-1.5 rounded-full bg-foreground"/>}
          </span>
          <span>{m.meta}</span>
        </span>
      </span>
      <ChevronRightIcon className="size-3 flex-none text-muted-foreground" aria-hidden="true"/>
    </button>
  );
}

/** Details (panel and sheet), right after the synopsis: the title's turning
 *  points and its Nexus event, one list in story-year order (Notion "Turning
 *  points in Details", A with the hover preview, approved 2026-12-14). It
 *  takes the place of the Nexus row (approved 2026-12-12), whose sentence
 *  is on its card. A row takes the same trip as the moment picked in search
 *  (app.tsx MCU_searchGo), which closes Details. What If…?'s seasons keep
 *  their lane note, with no link. */
export function MomentsList({ title, className }: { title: Title; className?: string }) {
  window.useI18n();
  if (LANE_NOTE_TITLES.includes(title.id)) {
    return (
      <div className={cn('td-nexus flex flex-col gap-1', className)} data-nexus="whatif">
        <span className="flex items-center gap-1.5 text-label font-semibold text-foreground">
          <span className="flex" style={{ color: laneColor('whatif') }}><NexusGlyph/></span>
          {tr('nexus.label')}
        </span>
        <span className="text-body leading-[1.45] text-muted-foreground">{tr('nexus.lane.about')}</span>
      </div>
    );
  }
  const rows = momentsOf(title);
  if (!rows.length) return null;
  return (
    <div className={cn('td-moments flex flex-col gap-0.5', className)}>
      {rows.map((m) => <MomentRow key={m.key} m={m}/>)}
    </div>
  );
}

window.MCU_nexus = { events: NEXUS, of: nexusOf, laneNote: LANE_NOTE_TITLES };
Object.assign(window, { NexusSeal, PosterSeal, NexusCard, MomentsList });
