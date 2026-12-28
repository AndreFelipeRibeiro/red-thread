// The controls the desktop toolbar and the phone header share (Notion "shadcn
// pass 1/5: toolbar, header and filters"): the Sort menu, the Filters panel,
// and the status pills (Seen, Watchlist) with "Mark what you've seen".
//
// Moved out of mobile.tsx and tracking.tsx so they can be built on the design
// system: this file is listed with `@source` in src/index.css. Same
// controls, same places, same labels as before; only the building blocks
// changed.
//
// Class names the QA checks and the Escape ladder read are kept as hooks
// (`sort-menu*`; `sort-order`, `sort-order-trigger`, `sort-order-pop` on the
// View menu; `view-menu`;
// `status-counts`, `coll-count`, `data-coll`);
// they carry no V3 styling any more.
//
// Fitting steps: the row each control sits in measures itself (useFitSteps,
// mobile.tsx) by setting `data-fit` on the row and checking for overflow, with
// no render in between, so the compact steps are CSS keyed on the row:
// `group/sortrow` (the desktop sort row) and `group/toolrow` (the phone toolbar row).
import { SORT_BY_KEY, useKeysEnabled } from './shortcuts';
import React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { Button, buttonVariants } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { InfoIcon } from 'lucide-react';
import { VideoSnippet } from './snippet';
import { TURN_SNIPPETS } from '../data/snippets-data';
import { turnLabelWith } from '../data/eras-data';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from '@/components/ui/select';

const tr = (key: string, vars?: Record<string, unknown>) => window.MCU_I18N.tr(key, vars);

// Sort (Notion "Rethink the Sort menu", option A, Andre 2026-11-16; Figma
// "6. Sort menu", frames "A · Desktop" and "A · Phone"): one row per sort
// (six, not twelve), each with a radio, its name and a line on what it is
// for, then an Order switch whose labels follow the sort (Oldest first /
// Newest first, Highest first / Lowest first, A–Z / Z–A). Choosing a sort
// applies its usual direction and closes the menu; flipping Order applies at
// once and keeps it open. Desktop: shadcn's Popover. Phones: the app's bottom
// sheet, the Order switch at the bottom near the thumb.
// Hooks: `sort-menu`, `sort-menu-trigger`, `sort-menu-pop`; each sort row
// carries `data-sort` and `data-dir` (its usual direction), and the Order
// switch's options `data-order`.
// Each sort's single key (src/app/shortcuts.tsx): release R, chrono C, …
const KEY_OF_SORT: Record<string, string> = Object.fromEntries(Object.entries(SORT_BY_KEY).map(([k, v]) => [v, k.toUpperCase()]));
const MENU_KEYS = ['release', 'chrono', 'phase', 'imdb', 'rt', 'title'] as const;
export const DEFAULT_DIR: Record<string, 'asc' | 'desc'> = { release: 'asc', chrono: 'asc', phase: 'asc', title: 'asc', imdb: 'desc', rt: 'desc' };

/** A sort's direction in words ("Oldest first", "Phase 1 → 6", "A–Z"). */
export function sortDirLabel(sort: string, dir: string): string {
  if (sort === 'phase') {
    // Numbered phases only. Phase 7 is numbered since Story eras
    // (2026-12-12), so the range reads "Phase 1 → 7".
    const phases = (window.TITLES as { phase: number }[]).map((t) => t.phase).filter((n) => tr('phase.label', { n }).indexOf(String(n)) !== -1);
    const low = Math.min(...phases), high = Math.max(...phases);
    return dir === 'desc' ? tr('sortmenu.phase', { from: high, to: low }) : tr('sortmenu.phase', { from: low, to: high });
  }
  return tr('sortmenu.dir.' + sort + '.' + dir);
}

/** Story order is "The Multiverse" where its lanes are, desktop Connections
 *  (Realities Round 8, Andre, 2026-11-30); the list and phones keep "Story
 *  order", which is what they show. app.tsx sets MCU_lanesView each render. */
const sortKey = (sort: string) => (sort === 'chrono' && window.MCU_lanesView ? 'multiverse' : sort);
export const sortName = (sort: string) => tr('sortmenu.name.' + sortKey(sort));

/** The sort and its direction: "Release date · Oldest first". */
export function sortPhrase(sort: string, dir: string): string {
  return sortName(sort) + ' · ' + sortDirLabel(sort, dir);
}

// The parts the Sort and Filters menus share (Notion "Rethink the Filters
// menu": the same family): a section label, and a two- or three-way switch.
export const MENU_HEAD = cn('menu-head px-2 py-1.5 font-semibold tracking-[.04em] text-muted-foreground uppercase', 'text-caption leading-[1.4]');

/** A two- or three-way switch: the chosen option raised on a muted track. */
// An option with an icon shows only the icon until it is picked, then the icon
// and its word (Andre, 2026-11-16: four words truncated on a phone); the
// picked option takes the room it needs and the others share the rest.
// Options share the width equally; one whose word doesn't fit in its share
// keeps its full width and the others give up the room (min-w-max; Notion
// "Filters and sorting: audit every combination", Q3, Andre, 2026-12-15:
// "Coming so…" and "Especiai…" at 375px). Five options sit closer together,
// so Type keeps its words there with Shorts in it. Only when the words can't all fit
// (the sort menu's "Mais recentes primeiro") do they shrink and truncate.
export function MenuSwitch({ options, value, onChange, label, tall = false, className }: {
  options: { value: string; label: string; icon?: React.ReactNode; iconClass?: string; attrs?: Record<string, string> }[];
  value: string;
  onChange: (v: string) => void;
  label: string;
  tall?: boolean;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [fit, setFit] = React.useState(true);
  const sig = options.map((o) => o.label).join('|') + '|' + value;
  React.useLayoutEffect(() => { setFit(true); }, [sig]);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (el && fit && el.scrollWidth > el.clientWidth + 1) setFit(false);
  });
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let w = el.clientWidth;
    const ro = new ResizeObserver(() => { if (el.clientWidth !== w) { w = el.clientWidth; setFit(true); } });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} role="radiogroup" aria-label={label} data-fit={fit ? undefined : 'tight'} className={cn('menu-switch flex gap-0.5 rounded-lg bg-muted p-[3px]', className)}>
      {options.map((o) => {
        const on = o.value === value;
        const iconOnly = !!o.icon && !on;
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} {...o.attrs} title={iconOnly ? o.label : undefined}
            className={cn('flex cursor-pointer items-center justify-center gap-1.5 rounded-lg text-label whitespace-nowrap outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4 [&_svg]:flex-none',
              options.length > 4 ? 'px-1' : 'px-2',
              o.icon && on ? 'flex-[1_0_auto] px-3' : fit ? 'flex-1' : 'flex-[1_1_auto]', fit ? 'min-w-max' : 'min-w-0',
              tall ? 'h-[max(40px,2.5rem)]' : 'h-[max(32px,2rem)]',
              on ? 'on bg-(--segment-on) font-semibold text-foreground shadow-sm' : 'font-medium text-muted-foreground hover:text-foreground')}
            onClick={() => { if (!on) onChange(o.value); }}>
            {o.icon && <span aria-hidden="true" className={cn('inline-flex', on && o.iconClass)}>{o.icon}</span>}
            <span className={iconOnly ? 'story-sr' : 'truncate'}>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// The score tags on the IMDb and Tomatometer rows, as on the scores.
const SORT_TAG: Record<string, [string, string]> = {
  imdb: ['IMDb', 'bg-(--imdb) text-black'],
  rt: ['RT', 'bg-(--rt) text-white'],
};

function SortList({ sort, sortDir, onPick, onFlip, phone }: {
  sort: string; sortDir: string; onPick: (k: string) => void; onFlip: (d: 'asc' | 'desc') => void; phone: boolean;
}) {
  const first = DEFAULT_DIR[sort] || 'asc', second: 'asc' | 'desc' = first === 'asc' ? 'desc' : 'asc';
  const keysOn = useKeysEnabled();
  return (
    <>
      <div className={MENU_HEAD}>{tr('sortmenu.title')}</div>
      <div role="radiogroup" aria-label={tr('sortmenu.title')} className="flex flex-col gap-1">
        {/* The Multiverse comes first where it's the view Connections opens on. */}
        {(window.MCU_lanesView ? ['chrono', ...MENU_KEYS.filter((k) => k !== 'chrono')] : [...MENU_KEYS]).map((key) => {
          const on = sort === key;
          const tag = SORT_TAG[key];
          return (
            <button key={key} type="button" role="radio" aria-checked={on} aria-pressed={on} data-sort={key} data-dir={DEFAULT_DIR[key]}
              className={cn('sort-row flex w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 text-left outline-none transition-colors hover:bg-muted/70 focus-visible:ring-3 focus-visible:ring-ring/50',
                phone ? 'min-h-[max(58px,3.625rem)] py-2' : 'min-h-[max(50px,3.125rem)] py-1.5', on && 'on bg-muted hover:bg-muted')}
              onClick={() => onPick(key)}>
              {/* The radio: the accent fill with a light dot once chosen. */}
              <span aria-hidden="true" className={cn('inline-flex size-[18px] flex-[0_0_18px] items-center justify-center rounded-full',
                on ? 'bg-primary' : 'border-[1.5px] border-input dark:border-muted-foreground/40')}>
                {on && <span className="size-1.5 rounded-full bg-primary-foreground"/>}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className={cn('flex items-center gap-1.5 text-label text-foreground', on ? 'font-semibold' : 'font-medium')}>
                  {tag && <span aria-hidden="true" className={cn('rounded-xs px-[5px] py-px leading-[1.2] font-bold', XS_TAG, tag[1])}>{tag[0]}</span>}
                  <span className="truncate">{sortName(key)}</span>
                </span>
                <span className="truncate text-caption leading-[1.4] text-muted-foreground">{tr('sortmenu.desc.' + sortKey(key))}</span>
              </span>
              {/* Its key (Notion "Keyboard shortcuts"), while the keys are on. */}
              {!phone && keysOn && <kbd aria-hidden="true" className="sort-key inline-flex h-5 min-w-5 flex-none items-center justify-center rounded-xs border border-b-2 bg-background px-1 font-sans text-caption font-medium text-muted-foreground">{KEY_OF_SORT[key]}</kbd>}
            </button>
          );
        })}
      </div>
      <div className="my-1 h-px bg-border" role="presentation"/>
      <div className={MENU_HEAD}>{tr('sortmenu.order')}</div>
      <MenuSwitch label={tr('sortmenu.order')} value={sortDir} tall={phone} onChange={(d) => onFlip(d as 'asc' | 'desc')}
        options={[first, second].map((d) => ({ value: d, label: sortDirLabel(sort, d), attrs: { 'data-order': d } }))}/>
    </>
  );
}
const XS_TAG = 'text-caption';

export function SortMenu({ sort, sortDir, onChange, mobile = false }: {
  sort: string;
  sortDir: string;
  onChange: (sort: string, dir: 'asc' | 'desc') => void;
  mobile?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  // The first visit's tour opens the desktop menu on its step 4 and closes it
  // after (app.tsx, Notion "First visit").
  React.useEffect(() => {
    if (mobile) return undefined;
    const f = (e: Event) => setOpen(!!(e as CustomEvent<boolean>).detail);
    window.addEventListener('mcu:sort-menu', f);
    return () => window.removeEventListener('mcu:sort-menu', f);
  }, [mobile]);
  // …and is told when the visitor opens it themselves (on phones the menu
  // is a sheet over the page, and the tour steps aside for it).
  React.useEffect(() => { window.dispatchEvent(new CustomEvent('mcu:sort-menu-open', { detail: { open, mobile } })); }, [open, mobile]);
  const current = sortPhrase(sort, sortDir);
  const short = tr('sortmenu.short.' + sortKey(sort));
  const pick = (k: string) => { onChange(k, DEFAULT_DIR[k] || 'asc'); setOpen(false); };
  const flip = (d: 'asc' | 'desc') => onChange(sort, d);
  const triggerCls = cn(buttonVariants({ variant: 'outline' }), 'sort-menu-trigger h-11 min-w-0 gap-2 px-3 text-label');
  const icon = (
    <svg className="block size-3.5 flex-[0_0_14px] text-muted-foreground" width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4v16M3 16l4 4 4-4M14 6h7M14 12h5M14 18h3"/>
    </svg>
  );
  const chevron = (
    <svg className="block size-3 flex-[0_0_12px]" width="12" height="12" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6"/>
    </svg>
  );
  if (mobile) {
    // Phones: the short name and the direction as an arrow ("Release ↑"),
    // and the menu in a bottom sheet. Where the short name doesn't fit (a
    // 375px phone: "Story order", "Tomatometer", "Lançamento"), the toolbar
    // row's step 4 swaps in a shorter word ("Story", "RT", "Estreia") before
    // a later step drops the name altogether (Andre, 2026-12-02).
    return (
      <div className="sort-menu mobile-sort relative shrink-0">
        <button type="button" className={cn(triggerCls, 'h-10')} aria-haspopup="dialog" aria-expanded={open}
          aria-label={tr('sortmenu.aria', { label: current })} title={tr('sortmenu.aria', { label: current })} onClick={() => setOpen(true)}>
          {icon}
          <span className="sort-menu-label truncate group-data-[fit=4]/toolrow:hidden">{short}</span>
          <span className="sort-menu-label sort-menu-tiny hidden truncate group-data-[fit=4]/toolrow:inline">{tr('sortmenu.tiny.' + sortKey(sort))}</span>
          <span className="sort-menu-dir flex-none text-muted-foreground" aria-hidden="true">{sortDir === 'desc' ? '↓' : '↑'}</span>
        </button>
        {/* In the app root, not the header: the header is a containing
            block, so a fixed sheet inside it would sit at its top. */}
        {open && createPortal(
          <window.Sheet onClose={() => setOpen(false)} label={tr('sortmenu.title')} className="sort-menu-pop">
            <div className="pb-1"><SortList sort={sort} sortDir={sortDir} onPick={pick} onFlip={flip} phone/></div>
          </window.Sheet>,
          document.querySelector('.app') || document.body)}
      </div>
    );
  }
  return (
    <div className="sort-menu relative shrink-0">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className={triggerCls} aria-label={tr('sortmenu.aria', { label: current })} title={tr('sortmenu.aria', { label: current })}>
          {icon}
          {/* The sort and its direction from 1440px, the short name below, so
              the one header row fits (the status pills joined it); the
              tightest step (Portuguese at Large text, 900px) keeps the icon. */}
          <span className="sort-menu-label truncate max-[1440px]:hidden group-data-[fit=1]/toprow:hidden group-data-[fit=2]/toprow:hidden group-data-[fit=3]/toprow:hidden group-data-[fit=4]/toprow:hidden">{current}</span>
          <span className="sort-menu-label truncate min-[1440px]:hidden group-data-[fit=4]/toprow:hidden! min-[1440px]:group-data-[fit=1]/toprow:inline min-[1440px]:group-data-[fit=2]/toprow:inline min-[1440px]:group-data-[fit=3]/toprow:inline">{short}</span>
          {chevron}
        </PopoverTrigger>
        {/* Opening puts focus on the current sort. */}
        <PopoverContent align="start" sideOffset={8}
          initialFocus={() => document.querySelector<HTMLElement>('.sort-menu-pop [aria-pressed="true"]')}
          className="sort-menu-pop max-h-[min(80vh,600px)] w-[320px] max-w-[calc(100vw-24px)] gap-1 overflow-y-auto rounded-xl p-2" aria-label={tr('sortmenu.title')}>
          <SortList sort={sort} sortDir={sortDir} onPick={pick} onFlip={flip} phone={false}/>
        </PopoverContent>
      </Popover>
    </div>
  );
}

// Filters (Notion "Filters: When, Where, What", Realities Round 6, Andre
// approved 2026-11-29; Figma Explorations "10 · Realities", R6-8): Status on
// top, then three questions. When: a compact 1–6 phase picker (numbers only:
// phases carry no color, which only ever means a reality) and All /
// Out now / Coming soon. Where: the six realities, each with its color dot and
// an (i) that opens a light card (its posters, what it is, its titles, its
// best-known faces). What: type and budget. 420px wide, 24px between sections
// and no rules; Clear in the header. Filters apply as you choose them; the
// footer counts what matches, and on the phone it is the button that closes
// the sheet ("Show 11 titles"). The desktop popover (toolbar.tsx FiltersMenu)
// and the phone sheet (phone-header.tsx FilterSheet) both show this panel.
// Hooks kept for the QA checks: `filters-panel`, `data-phase`, `data-type`,
// `data-budget`, `data-release` (all, released, coming), `f-match`, `data-reality`.
export interface FilterValues {
  /** Status (All / Unseen / Watchlist / Seen): the header pills are shortcuts
   *  to two of its values. */
  collectionFilter?: string; setCollectionFilter?: (v: string) => void;
  phaseFilter: string; setPhaseFilter: (v: string) => void;
  typeFilter: string; setTypeFilter: (v: string) => void;
  budgetFilter: string; setBudgetFilter: (v: string) => void;
  releaseFilter: string; setReleaseFilter: (v: string) => void;
  realityFilter?: string; setRealityFilter?: (v: string) => void;
}
/** How many filters are on; Phase and Where count once however many are chosen. */
export function activeFilterCount(f: Pick<FilterValues, 'collectionFilter' | 'phaseFilter' | 'typeFilter' | 'budgetFilter' | 'releaseFilter' | 'realityFilter'>): number {
  return (f.collectionFilter && f.collectionFilter !== 'all' ? 1 : 0) + (f.phaseFilter !== 'all' ? 1 : 0) + (f.typeFilter !== 'all' ? 1 : 0) + (f.budgetFilter !== 'all' ? 1 : 0) + (f.releaseFilter !== 'all' ? 1 : 0)
    + (f.realityFilter && f.realityFilter !== 'all' ? 1 : 0);
}
const PHASES = ['1', '2', '3', '4', '5', '6', '7'];
const REALITIES = ['616', 'tva', 'whatif', '828', '10005', '86445'];
// The picked status's icon in its own color.
const STATUS_ICON_ON: Record<string, string> = { seen: 'text-(--seen-text)', watchlist: 'text-(--status-watch)' };
const BUDGETS = ['low', 'mid', 'high', 'mega'];
const FCHIP = 'f-chip inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 text-label whitespace-nowrap outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50';
const fchipOn = (on: boolean) => on ? 'on border-foreground bg-foreground font-semibold text-background' : 'border-border bg-background font-medium text-foreground hover:bg-muted';
const realityColor = (k: string) => `var(--reality-${k})`;

/** A reality's light card, from the (i) in its Filters pill and on hover
 *  in the count pill menu: its posters (a stack
 *  capped at four, then "+N"), what it is, its titles in one line and its
 *  best-known faces, four names and "and N more". */
export function RealityCard({ id }: { id: string }) {
  const I18N = window.MCU_I18N;
  const titles = (window.TITLES as import('../types/catalog').Title[]).filter((t) => (t.reality || '616') === id)
    .sort((a, b) => a.chronOrder - b.chronOrder);
  const counts: Record<string, number> = {};
  titles.forEach((t) => (t.cast || []).forEach((c) => { counts[c] = (counts[c] || 0) + 1; }));
  const faces = Object.keys(counts).filter((c) => window.CHARACTERS[c]).sort((a, b) => counts[b] - counts[a]);
  const shown = faces.slice(0, 4).map((c) => I18N.charName(c));
  const who = faces.length > 4 ? tr('filters.where.whoMore', { names: shown.join(', '), n: faces.length - 4 }) : shown.join(', ');
  const titleLine = titles.length <= 2 ? titles.map((t) => I18N.titleName(t)).join(', ')
    : tr('filters.where.titlesMany', { n: titles.length, first: I18N.titleName(titles[0]), last: I18N.titleName(titles[titles.length - 1]) });
  const stack = titles.slice(0, 4);
  return (
    <div className="reality-card flex gap-3">
      <span className="relative flex-none" style={{ width: 30 + (stack.length - 1) * 10, height: titles.length > 4 ? 60 : 45 }}>
        {stack.map((t, i) => (
          <span key={t.id} className="absolute top-0 block h-[45px] w-[30px] overflow-hidden rounded-[4px] ring-[0.75px] ring-background [&>*]:size-full [&_img]:size-full [&_img]:object-cover [&_.poster-mono-year]:hidden" style={{ left: i * 10 }}>
            <window.PosterArt title={t}/>
          </span>
        ))}
        {titles.length > 4 && <span className="absolute bottom-0 left-0 w-full text-center text-caption font-semibold text-muted-foreground">+{titles.length - 4}</span>}
      </span>
      <span className="flex min-w-0 flex-col gap-1.5">
        <span className="flex items-center gap-2 text-label font-semibold text-foreground">
          <span className="size-2 rounded-full" style={{ background: realityColor(id) }}/>{tr('reality.' + id)}
        </span>
        <span className="text-label leading-[1.4] text-foreground/85">{tr('reality.about.' + id)}</span>
        <span className="text-caption leading-[1.4] text-muted-foreground">{tr('filters.where.titles', { list: titleLine })}</span>
        {who && <span className="text-caption leading-[1.4] text-muted-foreground">{tr('filters.where.who', { list: who })}</span>}
      </span>
    </div>
  );
}

/** A turning point's card (Story eras, approved 2026-12-12): The Snap's
 *  (i) on the Multiverse opens it, the Reality card's look at 8px corners
 *  (radius-md, as the Earth tips). Its titles' posters, its name and year,
 *  what happened, its titles and who's in them. `n` is the turn (era.turn.N,
 *  between era N-1 and era N). A moment with official footage gets its Video
 *  Snippet above (Notion "Video Snippets", approved 2026-12-14). */
export function TurnCard({ n }: { n: number }) {
  const I18N = window.MCU_I18N;
  const ids = (window.MCU_storyEras.turns[n] || []);
  const titles = ids.map((id) => (window.TITLES as import('../types/catalog').Title[]).find((t) => t.id === id)).filter(Boolean) as import('../types/catalog').Title[];
  const counts: Record<string, number> = {};
  titles.forEach((t) => (t.cast || []).forEach((c) => { counts[c] = (counts[c] || 0) + 1; }));
  // Ties go to who reaches the most titles overall (Thanos and Tony Stark
  // before Wong).
  const reach: Record<string, number> = {};
  (window.TITLES as import('../types/catalog').Title[]).forEach((t) => (t.cast || []).forEach((c) => { reach[c] = (reach[c] || 0) + 1; }));
  const faces = Object.keys(counts).filter((c) => window.CHARACTERS[c]).sort((a, b) => counts[b] - counts[a] || (reach[b] || 0) - (reach[a] || 0));
  const shown = faces.slice(0, 4).map((c) => I18N.charName(c));
  const who = faces.length > 4 ? tr('filters.where.whoMore', { names: shown.join(', '), n: faces.length - 4 }) : shown.join(', ');
  // Its Video Snippet, full bleed above the card (snippet.tsx), where the
  // moment has official footage.
  const snip = TURN_SNIPPETS[n];
  return (
    <>
    {snip && <VideoSnippet snip={snip} sound/>}
    <div className="turn-card reality-card flex gap-3">
      <span className="relative flex-none" style={{ width: 30 + (titles.length - 1) * 10, height: 45 }}>
        {titles.map((t, i) => (
          <span key={t.id} className="absolute top-0 block h-[45px] w-[30px] overflow-hidden rounded-[4px] ring-[0.75px] ring-background [&>*]:size-full [&_img]:size-full [&_img]:object-cover [&_.poster-mono-year]:hidden" style={{ left: i * 10 }}>
            <window.PosterArt title={t}/>
          </span>
        ))}
      </span>
      <span className="flex min-w-0 flex-col gap-1.5">
        <span className="flex items-center gap-2 text-label font-semibold text-foreground">
          <span className="size-2 rounded-full bg-foreground"/>{turnLabelWith(tr, n)}
        </span>
        <span className="text-label leading-[1.4] text-foreground/85">{tr('era.turnAbout.' + n)}</span>
        <span className="text-caption leading-[1.4] text-muted-foreground">{tr('filters.where.titles', { list: titles.map((t) => I18N.titleName(t)).join(', ') })}</span>
        {who && <span className="text-caption leading-[1.4] text-muted-foreground">{tr('filters.where.who', { list: who })}</span>}
      </span>
    </div>
    </>
  );
}

export function FiltersPanel({ f, phone = false, showing, onDone, focus = null }: {
  f: FilterValues;
  phone?: boolean;
  /** How many titles the view will show, as its count pill says: the
   *  phone's button and the desktop footer (Watchlist + Phase 1 read "0 of
   *  72" in the pill and "6 of 72 titles match" here). */
  showing?: number;
  onDone?: () => void;
  /** Phones, V6: 'where' when the count pill opened the sheet. */
  focus?: 'where' | null;
}) {
  window.useI18n();
  // The phone count pill opens Filters at Where (Notion "Phone: the count
  // pill gets a chevron and opens Filters at Where", Andre, 2026-12-02): the
  // sheet opens scrolled so Where sits at the top, and its heading flashes
  // once so the jump reads as intentional. When and What stay in the sheet.
  const rootRef = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    if (focus !== 'where' || !rootRef.current) return;
    const sec = rootRef.current.querySelector('.f-where') as HTMLElement | null;
    const scroller = rootRef.current.closest('.m-sheet-body') as HTMLElement | null;
    if (!sec || !scroller) return;
    scroller.scrollTop += sec.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 6;
  }, [focus]);
  const n = activeFilterCount(f);
  const total = window.TITLES.length;
  const match = window.TITLES.filter((t) => window.MCU_filterMatches(t, { phase: f.phaseFilter, type: f.typeFilter, budget: f.budgetFilter, release: f.releaseFilter, reality: f.realityFilter || 'all' })).length;
  // When holds the phases and the era in one value (Story eras, approved
  // 2026-12-12): "3,4,e3" is Phases 3 and 4 in The Blip; phases are
  // pick-one-or-more, the era one at a time (app.tsx phaseMatches).
  const tokens = f.phaseFilter === 'all' ? [] : f.phaseFilter.split(',');
  const chosen = tokens.filter((x) => x[0] !== 'e');
  const eraTok = tokens.find((x) => x[0] === 'e') || null;
  const setWhen = (phases: string[], era: string | null) => {
    const next = phases.slice().sort().concat(era ? [era] : []);
    f.setPhaseFilter(next.length ? next.join(',') : 'all');
  };
  const SE = window.MCU_storyEras;
  // Each phase's release years, for the menu ("2008–2012"; the last, "2028 on").
  const phaseYears = (p: string) => {
    const ys = window.TITLES.filter((t) => String(t.phase) === p).map((t) => t.year);
    if (!ys.length) return '';
    const a = Math.min(...ys), b = Math.max(...ys);
    return p === PHASES[PHASES.length - 1] ? tr('era.on', { year: a }) : a === b ? String(a) : `${a}–${b}`;
  };
  // reality=none (every reality turned off in the count pill's menu) has
  // no reality picked here: picking one starts from it.
  const where = !f.realityFilter || f.realityFilter === 'all' || f.realityFilter === 'none' ? [] : f.realityFilter.split(',');
  const toggleWhere = (k: string) => {
    if (!f.setRealityFilter) return;
    const next = where.indexOf(k) === -1 ? where.concat(k) : where.filter((x) => x !== k);
    f.setRealityFilter(next.length ? next.sort().join(',') : 'all');
  };
  const clearAll = () => { if (f.setCollectionFilter) f.setCollectionFilter('all'); f.setPhaseFilter('all'); f.setTypeFilter('all'); f.setBudgetFilter('all'); f.setReleaseFilter('all'); if (f.setRealityFilter) f.setRealityFilter('all'); };
  const chipH = phone ? 'min-h-[max(40px,2.5rem)]' : 'min-h-[max(36px,2.25rem)]';
  const section = (title: string, hint: string, children: React.ReactNode, key: string) => (
    <section className={cn('f-section flex flex-col gap-3', 'f-' + key)} aria-label={title}>
      <div className={cn('flex items-baseline gap-2 leading-[1.3]', focus === key && 'f-flash -mx-2 -my-1 rounded-md px-2 py-1 animate-[f-flash_1.4s_ease-out_0.25s_both] motion-reduce:animate-none')}>
        <span className="text-body font-semibold text-foreground">{title}</span>
        <span className="text-caption text-muted-foreground">{hint}</span>
      </div>
      {children}
    </section>
  );
  return (
    <div ref={rootRef} className="filters-panel flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <div className="flex-1 text-heading leading-[1.3] font-semibold text-foreground">{tr('filters.title')}</div>
        {n > 0 && <button type="button" className="pop-clear cursor-pointer rounded-md text-label font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50" onClick={clearAll}>{tr('filters.clearPanel')}</button>}
      </div>
      {f.setCollectionFilter && (
        <MenuSwitch label={tr('filters.status')} value={f.collectionFilter || 'all'} tall onChange={f.setCollectionFilter} className="-mt-2"
          options={['all', 'unseen', 'watchlist', 'seen'].map((v) => ({ value: v, label: tr(v === 'watchlist' ? 'collection.watchlistShort' : 'collection.' + v), attrs: { 'data-status': v },
            icon: v === 'all' ? undefined : <window.CollectionIcon kind={v}/>, iconClass: STATUS_ICON_ON[v] }))}/>
      )}
      {section(tr('filters.when'), tr('filters.whenHint'), <>
        {/* Every switch in the panel is one height: Status's 40px buttons in 3px
            of track (Andre, 2026-11-29: they read as three sizes). */}
        {/* Phase and era as two menus, stacked (Story eras, approved
            2026-12-12; they replace the row of phase buttons): Phases grouped
            by Saga with their release years, pick one or more; the eras in
            story order with their years, one at a time. */}
        <div className="f-when-menus flex flex-col gap-2">
          <Select multiple value={chosen.length ? chosen : ['any']}
            onValueChange={(v) => {
              const next = (Array.isArray(v) ? v : []) as string[];
              // Any phase clears the picks; a phase picked drops Any phase.
              const any = next.includes('any') && chosen.length > 0;
              setWhen(any ? [] : next.filter((x) => x !== 'any'), eraTok);
            }}>
            <SelectTrigger className="f-phase-menu w-full rounded-lg text-label data-[size=default]:h-[max(46px,2.875rem)]" aria-label={tr('filters.phase')}>
              <SelectValue className="min-w-0 truncate">{() => (chosen.length ? chosen.map((n) => tr('phase.label', { n })).join(', ') : tr('phase.any'))}</SelectValue>
            </SelectTrigger>
            <SelectContent className="f-phase-list" alignItemWithTrigger={false} align="start" sideOffset={6}>
              <SelectGroup>
                <SelectItem value="any" data-phase="any" className="text-label">{tr('phase.any')}</SelectItem>
              </SelectGroup>
              {[['1', '2', '3'], ['4', '5', '6'], ['7']].map((ps, gi) => (
                <React.Fragment key={gi}>
                  <SelectSeparator/>
                  <SelectGroup>
                    <SelectLabel className="text-caption font-semibold">{tr('saga.' + (gi + 1))}</SelectLabel>
                    {ps.map((p) => (
                      <SelectItem key={p} value={p} data-phase={p} className="pr-3 text-label data-[selected]:pr-8">
                        <span className="flex-1">{tr('phase.label', { n: p })}</span>
                        <span className="text-caption text-muted-foreground tabular-nums">{phaseYears(p)}</span>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </React.Fragment>
              ))}
            </SelectContent>
          </Select>
          <Select value={eraTok || 'any'} onValueChange={(v) => setWhen(chosen, typeof v === 'string' && v !== 'any' ? v : null)}>
            <SelectTrigger className="f-era-menu w-full rounded-lg text-label data-[size=default]:h-[max(46px,2.875rem)]" aria-label={tr('era.label')}>
              <SelectValue className="min-w-0 truncate">{() => (eraTok && SE ? SE.name(Number(eraTok.slice(1))) : tr('era.any'))}</SelectValue>
            </SelectTrigger>
            <SelectContent className="f-era-list" alignItemWithTrigger={false} align="start" sideOffset={6}>
              <SelectItem value="any" data-era="any" className="text-label">{tr('era.any')}</SelectItem>
              {SE && SE.eras.map((_, i) => (
                <SelectItem key={i} value={'e' + i} data-era={i} className="pr-3 text-label data-[selected]:pr-8">
                  <span className="flex-1">{SE.name(i)}</span>
                  <span className="text-caption text-muted-foreground tabular-nums">{SE.years(i)}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <MenuSwitch label={tr('filters.release')} value={f.releaseFilter} tall onChange={f.setReleaseFilter}
          options={[['all', 'filter.release.all'], ['released', 'filter.release.released'], ['coming', 'filter.release.coming']].map(([v, k]) => ({ value: v, label: tr(k),
            attrs: { 'data-release': v } }))}/>
      </>, 'when')}
      {f.setRealityFilter && section(tr('filters.where'), tr('filters.whereHint'), (
        <div role="group" aria-label={tr('filters.where')} className="f-realities flex flex-wrap gap-2">
          {REALITIES.map((k) => {
            const on = where.indexOf(k) !== -1;
            return (
              <span key={k} data-reality={k} className={cn(FCHIP, chipH, 'gap-0 p-0', fchipOn(on))}>
                <button type="button" aria-pressed={on} className="inline-flex h-full cursor-pointer items-center gap-2 rounded-l-full py-1 pr-1 pl-3 outline-none" onClick={() => toggleWhere(k)}>
                  <span aria-hidden="true" className="size-2 flex-none rounded-full" style={{ background: realityColor(k) }}/>{tr('reality.' + k)}
                </button>
                <Popover>
                  <PopoverTrigger openOnHover={!phone} delay={120} aria-label={tr('filters.where.about', { reality: tr('reality.' + k) })}
                    className={cn('f-info inline-flex cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50', phone ? 'mr-1 size-7' : 'mr-1.5 size-6')}>
                    <InfoIcon aria-hidden="true" className={cn('size-3.5', on ? 'text-background/80' : 'text-foreground/55')}/>
                  </PopoverTrigger>
                  <PopoverContent side={phone ? 'bottom' : 'right'} align="start" sideOffset={12} className="reality-pop w-[340px] max-w-[calc(100vw-24px)] rounded-xl p-3.5">
                    <RealityCard id={k}/>
                  </PopoverContent>
                </Popover>
              </span>
            );
          })}
        </div>
      ), 'where')}
      {section(tr('filters.what'), tr('filters.whatHint'), <>
        <MenuSwitch label={tr('filters.type')} value={f.typeFilter} tall onChange={f.setTypeFilter}
          options={[['all', 'type.all'], ['film', 'type.films'], ['series', 'type.series'], ['special', 'type.specials'], ['short', 'type.shorts']].map(([v, k]) => ({ value: v, label: tr(k), attrs: { 'data-type': v } }))}/>
        <div role="group" aria-label={tr('filters.budget')} className="flex flex-wrap gap-2">
          {BUDGETS.map((b) => {
            const on = f.budgetFilter === b;
            return (
              <button key={b} type="button" aria-pressed={on} data-budget={b} className={cn(FCHIP, chipH, fchipOn(on))} onClick={() => f.setBudgetFilter(on ? 'all' : b)}>
                {tr('budget.' + b)}
              </button>
            );
          })}
        </div>
      </>, 'what')}
      {phone
        ? <Button className="m-apply h-auto min-h-[max(44px,2.75rem)] w-full" onClick={onDone}>{tr('filters.show', { n: showing != null ? showing : match })}</Button>
        : (
          <div className="flex items-center gap-2.5 text-caption leading-[1.4]">
            <span className="f-match flex-1 font-medium text-muted-foreground tabular-nums" role="status">{tr('filters.match', { n: showing != null ? showing : match, total })}</span>
            <span className="text-muted-foreground/80">{tr('filters.applied')}</span>
          </div>
        )}
    </div>
  );
}

// The Seen and Watchlist pills in the header, in every section (Notion
// "Universal status pills", Andre 2026-11-16): the status icon and the same
// count pill as before, and a tap filters where you are (Titles narrows the
// list, Connections dims the rest); tapping the chosen one again returns to
// All. Unseen lives in the Filters panel's Status section. Hooks:
// `status-counts`, `data-coll`, `aria-pressed`.
// `keepOn`: where there is nothing to filter (Guides), a press always asks
// for that status, never All, and the app takes it to Titles (Notion "Seen
// and Watchlist pills on Guides open Titles, filtered", Andre 2026-11-16).
export function StatusCounts({ value, onChange, phone = false, keepOn = false }: { value: string; onChange: (v: string) => void; phone?: boolean; keepOn?: boolean }) {
  window.useI18n();
  const { progress, loading } = window.useCollection() as unknown as { progress: { seenTotal: number; watchlist: number }; loading: boolean };
  // Counts from the previous render, so a count that just appeared pops in.
  const last = React.useRef<Record<string, number> | null>(null);
  const before = last.current;
  const counts: Record<string, number> | null = loading ? null : { seen: progress.seenTotal, watchlist: progress.watchlist };
  React.useEffect(() => { last.current = counts; });
  const Icon = window.CollectionIcon;
  const items: [string, string][] = [['seen', 'counts.seenAria'], ['watchlist', 'counts.watchAria']];
  return (
    <div className={cn('status-counts flex flex-none items-center', phone ? 'ml-auto gap-1.5 group-data-[fit=3]/toolrow:gap-1 group-data-[fit=4]/toolrow:gap-1 group-data-[fit=5]/toolrow:gap-1 group-data-[fit=6]/toolrow:gap-1' : 'gap-1.5')}>
      {items.map(([kind, aria]) => {
        const on = value === kind;
        const n = counts ? counts[kind] : null;
        return (
          <button key={kind} type="button" data-coll={kind} aria-pressed={on} title={tr(aria, { n: n == null ? '…' : n })} aria-label={tr(aria, { n: n == null ? '…' : n })}
            className={cn(buttonVariants({ variant: 'outline' }), 'gap-1.5 px-2.5 text-label font-medium [&_svg:not([class*=\'size-\'])]:size-[13px]',
              on ? 'on border-foreground/25 bg-(--field-hover) text-foreground' : 'text-muted-foreground hover:text-foreground',
              // The phone row drops the check and bookmark first (step 1), so
              // a long sort label stays whole (Andre, 2026-12-06); its tightest
              // steps (320px, Large text) narrow the pills too. The icon stays
              // in the name. The desktop header drops them below 1100px, where
              // the row runs out of room.
              phone ? 'h-10 group-data-[fit=3]/toolrow:px-1.5 group-data-[fit=4]/toolrow:px-1.5 group-data-[fit=5]/toolrow:px-1.5 group-data-[fit=6]/toolrow:px-1 [&_.sc-icon]:group-data-[fit=1]/toolrow:hidden [&_.sc-icon]:group-data-[fit=2]/toolrow:hidden [&_.sc-icon]:group-data-[fit=3]/toolrow:hidden [&_.sc-icon]:group-data-[fit=4]/toolrow:hidden [&_.sc-icon]:group-data-[fit=5]/toolrow:hidden [&_.sc-icon]:group-data-[fit=6]/toolrow:hidden' : 'h-10 max-[1100px]:px-2 max-[1100px]:[&_.sc-icon]:hidden group-data-[fit=2]/toprow:px-2 group-data-[fit=3]/toprow:px-2 group-data-[fit=4]/toprow:px-2 [&_.sc-icon]:group-data-[fit=2]/toprow:hidden [&_.sc-icon]:group-data-[fit=3]/toprow:hidden [&_.sc-icon]:group-data-[fit=4]/toprow:hidden')}
            onClick={() => onChange(on && !keepOn ? 'all' : kind)}>
            <span className="sc-icon inline-flex size-[13px] flex-[0_0_13px]" aria-hidden="true"><Icon kind={kind}/></span>
            {n != null && <CountBadge n={n} kind={kind} on={on} appeared={!!before && !before[kind] && n > 0}/>}
          </button>
        );
      })}
    </div>
  );
}

/** "Mark what you've seen" (the picker), as an icon button in the header of
 *  every section (it was in Titles' second row). */
export function PickerButton({ phone = false }: { phone?: boolean }) {
  window.useI18n();
  if (!window.MCU_openPicker) return null;
  return (
    <button type="button" className={cn(buttonVariants({ variant: 'outline' }), 'pick-btn flex-none p-0 text-(--seen-text) hover:text-(--seen-text)', phone ? 'm-pick size-11' : 'ml-pick size-10')}
      onClick={() => window.MCU_openPicker && window.MCU_openPicker()} title={tr('picker.open')} aria-label={tr('picker.open')}>
      {/* A stack with a check: many titles marked at once (Andre, 2026-11-16:
          the grid with a check read as a layout control). */}
      <svg className="size-4" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 15 2 2 4-4"/><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
    </button>
  );
}

// Count badge on Seen and Watchlist. Hidden at zero; pops in when it first
// appears and rolls up or down when the number changes. The direction is
// kept until the bump ends (Notion V4 Tasks, "Micro-interaction: the Seen
// check pops in and the counters tick"): worked out afresh on every render,
// it was gone with the next one (the toast, sync) about 20ms in, which cut
// the bump and the roll short. The keyframes are in src/index.css.
// A tab's count as a soft pill, on every tab so none looks singled out; only
// Watchlist and Seen carry their status colour, as a tint (the quiet seen
// mark's language), and the selected tab's pill is a step stronger.
const PILL_TONE: Record<string, [string, string]> = {
  all: ['bg-(--neutral-tint) text-(--dim)', 'bg-(--neutral-tint) text-foreground'],
  seen: ['bg-(--seen-tint) text-(--seen-text)', 'bg-(--seen-tint-strong) text-(--seen-text)'],
  watchlist: ['bg-(--status-watch-tint) text-(--status-watch-text)', 'bg-(--status-watch-tint-strong) text-(--status-watch-text)'],
};
function CountBadge({ n, kind, appeared, on = false }: { n: number; kind: string; appeared: boolean; on?: boolean }) {
  const [tick, setTick] = React.useState({ n, dir: '' });
  if (tick.n !== n) setTick({ n, dir: n > tick.n ? 'up' : 'down' });
  const dir = tick.n === n ? tick.dir : '';
  // It still bumps when the number changes.
  const tone = PILL_TONE[kind] || PILL_TONE.all;
  return (
    <span key={n} aria-hidden="true"
      className={cn('coll-count pointer-events-none inline-flex h-[max(18px,1.125rem)] min-w-[max(18px,1.125rem)] items-center justify-center overflow-hidden rounded-full px-1.5 text-label leading-none font-medium tabular-nums',
        kind, on ? tone[1] : tone[0],
        appeared && 'new animate-[count-appear_460ms_cubic-bezier(.2,1.5,.4,1)]',
        dir && dir + ' animate-[count-bump_420ms_cubic-bezier(.2,1.5,.4,1)]',
        'motion-reduce:animate-none')}
      onAnimationEnd={(e) => { if (e.animationName === 'count-bump') setTick((t) => (t.dir ? { n: t.n, dir: '' } : t)); }}>
      <span className={cn('coll-num block motion-reduce:animate-none', dir === 'up' && 'animate-[count-num-up_320ms_ease-out]', dir === 'down' && 'animate-[count-num-down_320ms_ease-out]')}>{n}</span>
    </span>
  );
}

Object.assign(window, { SortMenu, sortPhrase, sortName, sortDirLabel, MenuSwitch, FiltersPanel, RealityCard, TurnCard, activeFilterCount, StatusCounts, PickerButton });
