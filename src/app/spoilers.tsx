// First watch and Rewatching (Notion "Spoilers: a first-watch mode for Guides,
// Explainers and Settings"; docs/STANDARDS.md, "The two mindsets"). Design:
// Explorations "🚧 32 · Spoilers", Round 3.
//
// One mode for the whole app, kept with the other synced preferences
// (settings.tsx, mcu.spoilers.v1): unset until the visitor answers, and read
// as First watch until then. In First watch a text that gives titles away
// (its `spoils`) shows its spoiler-free version until every one of those
// titles is marked Seen; Rewatching shows the full text everywhere. Nothing is
// folded: the text swaps in place (Andre, 2026-12-16).
//
// Here: the hook every surface asks, the two icons, the card (desktop guide,
// both Explainer layouts), and the phone guide's quiet row with its sheet.

import React from 'react';
import { RepeatIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { MCU_PREFS, type SpoilerMode } from './settings';
import type { Title } from '../types/catalog';

const tr = (key: string, vars?: Record<string, unknown>) => window.MCU_I18N.tr(key, vars);
const FOCUS = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

const useMode = (): SpoilerMode | null => React.useSyncExternalStore(MCU_PREFS.subscribe, MCU_PREFS.spoilers);

export type Spoilers = {
  mode: SpoilerMode | null;
  /** The visitor has chosen a mode (the card stops asking). */
  answered: boolean;
  rewatch: boolean;
  /** The full text may show: Rewatching, or every listed title Seen. */
  open: (spoils?: string[] | null) => boolean;
  /** The full version, or the First watch one while `spoils` isn't open. */
  pick: <T>(full: T, first: T | null | undefined, spoils?: string[] | null) => T;
  /** The titles in `ids` not marked Seen, in order. */
  unseen: (ids: string[]) => string[];
  /** Every one of `ids` is marked Seen, or was asked for here with "Show it":
   *  what waits in Rewatching too (explainers-data.ts, `until`). */
  seen: (ids: string[]) => boolean;
  set: (mode: SpoilerMode) => void;
};

/** The titles a visitor asked to see about here, with "Show it" or "Show this
 *  chapter" (Andre, 2026-12-26: "Yes to all five"). Inside this provider they
 *  count as Seen for what may show, on this visit only: the setting, the marks
 *  and the Spoilers card stay as they are. */
export const ShownTitles = React.createContext<readonly string[]>([]);
/** Shows what waits for these titles, here; null where nothing offers it. */
export const ShowHere = React.createContext<((ids: string[]) => void) | null>(null);

export function useSpoilers(): Spoilers {
  const mode = useMode();
  const shown = React.useContext(ShownTitles);
  // tracking.tsx's context isn't typed past its shape; isSeen is (id) => boolean.
  const { isSeen } = window.useCollection() as unknown as { isSeen: (id: string) => boolean };
  return React.useMemo(() => {
    const open = (spoils?: string[] | null) => mode === 'rewatch' || !spoils || !spoils.length || spoils.every((id) => isSeen(id) || shown.includes(id));
    return {
      mode, answered: mode !== null, rewatch: mode === 'rewatch', open,
      pick: (full, first, spoils) => (first != null && !open(spoils) ? first : full),
      unseen: (ids) => ids.filter((id) => !isSeen(id)),
      seen: (ids) => ids.every((id) => isSeen(id) || shown.includes(id)),
      set: (m) => MCU_PREFS.setSpoilers(m),
    };
  }, [mode, isSeen, shown]);
}

// ---------------------------------------------------------------------------
// Icons: First watch is an eye with a sparkle in its corner (Round 3, icon A,
// Andre: "A · Eye, sparkle in the corner"); Rewatching is Lucide's repeat.
// Neither is the Seen check or the Unseen ring.
// ---------------------------------------------------------------------------

export function FirstWatchIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" className={cn('size-4 shrink-0', className)}>
      {/* Exported from the Explorations component (1034:13629). */}
      <path d="M20.543 9.649C21.04 10.349 21.526 11.131 22 12C19 17.5 15.5 19.5 12 19.5C8.5 19.5 5 17.5 2 12C5 6.5 8.5 4.5 12 4.5C12.791 4.5 13.582 4.602 14.367 4.824"/>
      <circle cx="12" cy="12" r="3"/>
      <path d="M20 .4c.648 2.952.648 2.952 3.6 3.6-2.952.648-2.952.648-3.6 3.6-.648-2.952-.648-2.952-3.6-3.6 2.952-.648 2.952-.648 3.6-3.6Z" fill="currentColor" stroke="none"/>
    </svg>
  );
}

export function RewatchIcon({ className = '' }: { className?: string }) {
  return <RepeatIcon aria-hidden="true" className={cn('size-4 shrink-0', className)}/>;
}

export const ModeIcon = ({ mode, className }: { mode: SpoilerMode; className?: string }) =>
  mode === 'rewatch' ? <RewatchIcon className={className}/> : <FirstWatchIcon className={className}/>;

// ---------------------------------------------------------------------------
// The copy: titles named in it are links to their details (Andre, 2026-12-16:
// "underline the titles mentioned on the Spoiler blurb, so you can visit their
// detail panel").
// ---------------------------------------------------------------------------

const titleById = (id: string): Title | null => (window.TITLES || []).find((t: Title) => t.id === id) || null;

/** `tail` is the mark that follows the last title. A title and the mark after
 *  it stay on one line, so no line of the card opens with a comma. */
function TitleList({ ids, tail, onTitle }: { ids: string[]; tail: string; onTitle?: (id: string) => void }) {
  const parts: React.ReactNode[] = [];
  ids.forEach((id, i) => {
    if (i > 0) parts.push(i === ids.length - 1 ? ` ${tr('spoilers.and')} ` : ' ');
    const t = titleById(id);
    const name = t ? window.MCU_I18N.titleName(t) : id;
    const mark = i === ids.length - 1 ? tail : i === ids.length - 2 ? '' : ',';
    const link = onTitle
      ? <button type="button" data-title={id} onClick={() => onTitle(id)}
          className={cn('sp-title text-left', mark ? 'max-w-[calc(100%-0.5em)]' : 'max-w-full', 'cursor-pointer rounded-sm whitespace-normal font-medium text-foreground underline decoration-foreground/40 underline-offset-2 transition-colors hover:decoration-foreground', FOCUS)}>{name}</button>
      : <span data-title={id} className="sp-title whitespace-normal font-medium text-foreground">{name}</span>;
    parts.push(<span key={id} className={mark ? 'whitespace-nowrap' : undefined}>{link}{mark}</span>);
  });
  return <>{parts}</>;
}

/** A sentence with `{titles}` in it, the titles as links. */
function Sentence({ k, ids, onTitle }: { k: string; ids: string[]; onTitle?: (id: string) => void }) {
  const MARK = '\u0000';
  const [before, rest = ''] = tr(k, { titles: MARK, n: ids.length }).split(MARK);
  // A last title that ends in its own mark ("What If…?") takes no period
  // after it: "What If…? Choose…", not "What If…?. Choose…".
  const last = ids.length ? titleById(ids[ids.length - 1]) : null;
  const lastName = last ? window.MCU_I18N.titleName(last) : '';
  const after = /[?!.…]$/.test(lastName) && rest.startsWith('.') ? rest.slice(1) : rest;
  const tail = (/^[.,]/.exec(after) || [''])[0];
  return <>{before}<TitleList ids={ids} tail={tail} onTitle={onTitle}/>{after.slice(tail.length)}</>;
}

/** A series named once: a later season stays out of the card's sentence while
 *  an earlier one is in it ("Loki and What If…?", not "What If…? and What
 *  If…? Season 2"; Every Loki, approved 2026-12-20). */
const seriesOf = (id: string) => id.replace(/-s\d+$/, '');
const oncePerSeries = (ids: string[]) => ids.filter((id, i) => ids.findIndex((x) => seriesOf(x) === seriesOf(id)) === i);

type Kind = 'guide' | 'explainer';
type State = 'ask' | 'first' | 'rewatch' | 'seen';

const stateOf = (sp: Spoilers, unseen: string[]): State => (!unseen.length ? 'seen' : !sp.answered ? 'ask' : sp.rewatch ? 'rewatch' : 'first');

function Copy({ kind, state, unseen, folded = false, onTitle }: { kind: Kind; state: State; unseen: string[]; folded?: boolean; onTitle?: (id: string) => void }) {
  if (state === 'seen') return <>{tr(`spoilers.${kind}.seen`)}</>;
  return <Sentence k={`spoilers.${kind}.${state}${folded && state === 'rewatch' ? 'Fold' : ''}`} ids={unseen} onTitle={onTitle}/>;
}

/** The switch. Before the visitor answers, two outline buttons ask; after,
 *  a radio track with the chosen option as a raised white pill (Andre,
 *  2026-12-16, on the darker selected state: "feels a bit confusing"). */
function ModeSwitch({ sp, big = false }: { sp: Spoilers; big?: boolean }) {
  const opts: SpoilerMode[] = ['first', 'rewatch'];
  const label = (m: SpoilerMode) => tr(m === 'first' ? 'spoilers.first' : 'spoilers.rewatch');
  if (!sp.answered) {
    return (
      <div className="sp-ask grid grid-cols-2 gap-2" role="group" aria-label={tr('spoilers.question')}>
        {opts.map((m) => (
          <Button key={m} type="button" variant="outline" data-mode={m} onClick={() => sp.set(m)}
            className={cn('sp-opt w-full gap-1.5', big ? 'h-11' : 'h-9')}>
            <ModeIcon mode={m}/>{label(m)}
          </Button>
        ))}
      </div>
    );
  }
  const current: SpoilerMode = sp.rewatch ? 'rewatch' : 'first';
  const onKey = (e: React.KeyboardEvent) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      const group = e.currentTarget as HTMLElement;
      const next = current === 'first' ? 'rewatch' : 'first';
      sp.set(next);
      requestAnimationFrame(() => (group.querySelector(`[data-mode="${next}"]`) as HTMLElement | null)?.focus());
    }
  };
  return (
    <div className="sp-switch grid grid-cols-2 gap-1 rounded-xl bg-(--switch-track) p-1" role="radiogroup"
      aria-label={tr('spoilers.question')} onKeyDown={onKey}>
      {opts.map((m) => {
        const on = m === current;
        return (
          <button key={m} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} data-mode={m}
            onClick={() => sp.set(m)}
            className={cn('sp-opt flex cursor-pointer items-center justify-center gap-1.5 rounded-lg text-label font-medium text-foreground transition-[background-color,box-shadow]',
              big ? 'h-11' : 'h-9', on ? 'on bg-(--segment-on) shadow-sm' : 'hover:bg-(--segment-on)/50', FOCUS)}>
            <ModeIcon mode={m}/>{label(m)}
          </button>
        );
      })}
    </div>
  );
}

function Note({ kind, state }: { kind: Kind; state: State }) {
  if (state === 'seen') return null;
  return <p className="sp-note m-0 text-caption text-muted-foreground">{tr(state === 'ask' ? `spoilers.${kind}.noteAsk` : 'spoilers.noteSaved')}</p>;
}

/** The Spoilers card: right of the title on desktop (its top on the
 *  headline's; on an Explainer, when it fits), under the lede on an Explainer
 *  on phones. `spoils` is every
 *  title the page gives away; the card names the ones not marked Seen. Shows
 *  nothing when the page gives nothing away. `folded`: something on the page
 *  stays folded in Rewatching too (Every Earth's Earth-1438), and the card
 *  says so. */
export function SpoilerCard({ kind, spoils, folded = false, onTitle, big = false, className = '' }: {
  kind: Kind; spoils: string[]; folded?: boolean; onTitle?: (id: string) => void; big?: boolean; className?: string;
}) {
  const sp = useSpoilers();
  const id = React.useId();
  if (!spoils.length) return null;
  const all = sp.unseen(spoils);
  const unseen = kind === 'explainer' ? oncePerSeries(all) : all;
  const state = stateOf(sp, unseen);
  return (
    <section className={cn('sp-card flex flex-col gap-3 rounded-xl border border-border bg-muted p-4', className)}
      data-state={state} aria-labelledby={id}>
      <h2 id={id} className="m-0 text-label font-semibold text-foreground">{tr('spoilers.title')}</h2>
      <p className="sp-copy m-0 text-label leading-[1.6] text-foreground">
        <Copy kind={kind} state={state} unseen={unseen} folded={folded} onTitle={onTitle}/>
      </p>
      {state !== 'seen' && <ModeSwitch sp={sp} big={big}/>}
      <Note kind={kind} state={state}/>
    </section>
  );
}

/** The phone guide's one quiet row (Round 3, Option 1, Andre: "Approved"):
 *  the mode and a Change button that opens a sheet with the card's copy and
 *  the switch. Nothing when no title it names is left unseen. */
export function SpoilerRow({ spoils, onTitle }: { spoils: string[]; onTitle?: (id: string) => void }) {
  const sp = useSpoilers();
  const [open, setOpen] = React.useState(false);
  if (!spoils.length) return null;
  const unseen = sp.unseen(spoils);
  if (!unseen.length) return null;
  const state = stateOf(sp, unseen);
  const mode: SpoilerMode = sp.rewatch ? 'rewatch' : 'first';
  const Sheet = window.Sheet;
  return (
    <>
      <div className="sp-row flex min-h-12 items-center gap-2 rounded-xl border border-border bg-muted py-1 pr-1 pl-3" data-state={state}>
        <ModeIcon mode={mode}/>
        <p className="m-0 min-w-0 flex-1 text-label">
          <span className="font-medium text-foreground">{tr(mode === 'first' ? 'spoilers.first' : 'spoilers.rewatch')}</span>
          <span className="text-muted-foreground"> · {tr(mode === 'first' ? 'spoilers.rowFirst' : 'spoilers.rowRewatch')}</span>
        </p>
        <Button type="button" variant="ghost" className="sp-change h-11 px-3 underline underline-offset-2" onClick={() => setOpen(true)}
          aria-haspopup="dialog">{tr('spoilers.change')}</Button>
      </div>
      {open && Sheet && (
        <Sheet onClose={() => setOpen(false)} labelledBy="sp-sheet-title" className="sp-sheet">
          <div className="flex flex-col gap-4 px-4 pt-2 pb-4">
            <h2 id="sp-sheet-title" className="m-0 text-heading font-semibold text-foreground">{tr('spoilers.title')}</h2>
            <p className="sp-copy m-0 text-body text-foreground"><Copy kind="guide" state={state} unseen={unseen} onTitle={onTitle ? (id) => { setOpen(false); onTitle(id); } : undefined}/></p>
            <ModeSwitch sp={sp} big/>
            <Note kind="guide" state={state}/>
          </div>
        </Sheet>
      )}
    </>
  );
}
