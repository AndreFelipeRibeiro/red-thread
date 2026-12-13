import React from 'react';
import { cn } from '@/lib/utils';
import type { Title } from '../types/catalog';
import { NEXUS, LANE_NOTE_TITLES, nexusOf, type NexusEvent } from '../data/nexus-data';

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
// - Details: a "Nexus event" row after the synopsis (NexusRow).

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
export function NexusCard({ ev, go = null, className }: { ev: NexusEvent; go?: 'click' | 'tap' | null; className?: string }) {
  window.useI18n();
  return (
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

/** Details (panel and sheet): the "Nexus event" row after the synopsis. The
 *  glyph and "Nexus event · 2012", the sentence, and "Leads to Loki ›", which
 *  goes to that title on Connections (app.tsx MCU_nexusGo). What If…?'s
 *  seasons get the lane note instead, with no link. */
export function NexusRow({ title, className }: { title: Title; className?: string }) {
  window.useI18n();
  const ev = nexusOf(title.id);
  const note = !ev && LANE_NOTE_TITLES.includes(title.id);
  if (!ev && !note) return null;
  const lane = ev ? ev.lane : 'whatif';
  return (
    <div className={cn('td-nexus flex flex-col gap-1', className)} data-nexus={ev ? ev.id : 'whatif'}>
      <span className="flex items-center gap-1.5 text-label font-semibold text-foreground">
        <span className="flex" style={{ color: laneColor(lane) }}><NexusGlyph/></span>
        {ev ? tr('nexus.row', { year: ev.year }) : tr('nexus.label')}
      </span>
      <span className="text-body leading-[1.45] text-muted-foreground">{tr(ev ? ev.about : 'nexus.lane.about')}</span>
      {ev && window.MCU_nexusGo && (
        <button type="button" className="td-nexus-go -ml-0.5 inline-flex min-h-8 w-fit cursor-pointer items-center rounded-sm px-0.5 text-label font-medium outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          style={{ color: laneColor(lane) }} onClick={() => window.MCU_nexusGo!(ev.to)}>
          {tr('nexus.leadsTo', { title: nameOf(ev.to) })} ›
        </button>
      )}
    </div>
  );
}

window.MCU_nexus = { events: NEXUS, of: nexusOf, laneNote: LANE_NOTE_TITLES };
Object.assign(window, { NexusSeal, PosterSeal, NexusCard, NexusRow });
