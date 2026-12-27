// The Details panel for Marvel's films and series made outside the MCU, and
// for the people in them (Notion "Films outside the MCU", build 2; Figma
// Explorations 🚧 36, the approved section, Round 3's frames). It fills the
// shipped panel's own slots rather than adding blocks:
//   - the eyebrow carries the studio line ("Fox's X-Men · Film", as
//     "Phase 1 · Film"), the story slot says "Not on the MCU timeline", and
//     the Earth goes in the crossing line;
//   - "Where it meets the MCU" takes Where it fits' place, one Panel row per
//     MCU title, its kinds in the meta line;
//   - the studio line's button takes Follow the thread's place and opens the
//     line's vertical thread, as Follow the thread does (Andre, 2026-12-19);
//   - no Seen or Watchlist: these aren't in the catalog;
//   - First watch swaps the text in place, as shipped ("Nothing is folded"),
//     and a gray held row only stands in when a whole item goes.
// The desktop drawer (CastDrawer's subject) and the phone sheet render the
// same bodies; app.tsx opens them (window.MCU_openOutside).
import React from 'react';
import { EyeOffIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Title } from '../types/catalog';
import { OUTSIDE_WORKS, OUTSIDE_CHARACTERS, OUTSIDE_EARTHS, MADE_FOR_MCU, type OutsideWork, type OutsideCharacter, type OutsideMeet } from '../data/outside-data';
import { STUDIO_LINES, type Loc, type StudioLine } from '../data/explainers-data';
import { thingPath, type AddressLang } from '../share-card/addresses';
import { useSpoilers, SpoilerRow } from './spoilers';
import { Hourglass, ReleaseLine, RuntimeLine } from './title-details';

const tr = (key: string, vars?: Record<string, unknown>) => window.MCU_I18N.tr(key, vars);
const DIM = 'text-(--dim)';
const THUMB = 'overflow-hidden bg-muted [&>:first-child]:block [&>:first-child]:size-full [&>:first-child_svg]:size-full [&>:first-child_img]:size-full [&>:first-child_img]:object-cover';
const FOCUS = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

// ---------------------------------------------------------------------------
// The data, by id
// ---------------------------------------------------------------------------

export const OUTSIDE_WORK = new Map(OUTSIDE_WORKS.map((w) => [w.id, w]));
export const OUTSIDE_CHAR = new Map(OUTSIDE_CHARACTERS.map((c) => [c.id, c]));
const EARTH = new Map(OUTSIDE_EARTHS.map((e) => [e.id, e]));

export type OutsideKind = 'work' | 'char' | 'line';
export type OutsideSubject = { kind: OutsideKind; id: string; from?: OutsideFrom | null };
/** Where an outside panel was opened from, for its ‹ back: another outside
 *  panel, or an MCU title's own. */
export type OutsideFrom = OutsideSubject | { kind: 'mcu'; id: string };

/** True for an outside work, an outside character with a panel of its own
 *  (not the MCU's own person, who opens the MCU character), or a studio line. */
export function isOutside(kind: string, id: string): boolean {
  if (kind === 'work') return OUTSIDE_WORK.has(id);
  if (kind === 'char') { const c = OUTSIDE_CHAR.get(id); return !!c && c.same !== 'same'; }
  if (kind === 'line') return STUDIO_LINES.some((l) => l.id === id);
  return false;
}

const lang = (): 'en' | 'pt-BR' => (window.MCU_I18N && window.MCU_I18N.lang === 'pt-BR' ? 'pt-BR' : 'en');
const loc = (l: Loc | undefined) => (l ? l[lang()] || l.en : '');
const lineOf = (id: StudioLine | string) => STUDIO_LINES.find((l) => l.id === id);
export const lineName = (id: StudioLine | string) => loc(lineOf(id) && lineOf(id)!.name);
export const workName = (w: OutsideWork) => loc(w.name);
/** "Laura", or "Pyro" where the character goes by a hero or villain name. */
const charLabel = (c: OutsideCharacter) => (c.aka ? loc(c.aka) : c.name);
const posterURL = (path: string | undefined) => (path ? (window.MEDIA ? window.MEDIA.poster_base : '') + path : '');
const portraitURL = (path: string | undefined) => (path ? (window.MEDIA ? window.MEDIA.profile_base : '') + path : '');
const mcuTitle = (id: string) => window.TITLES.find((t) => t.id === id) || null;
const listOf = (names: string[]) => {
  try { return new Intl.ListFormat(lang(), { style: 'long', type: 'conjunction' }).format(names); } catch (e) { return names.join(', '); }
};
/** The line's works, in release order. */
export const lineWorks = (line: StudioLine | string) => OUTSIDE_WORKS.filter((w) => w.line === line)
  .sort((a, b) => a.released.localeCompare(b.released));

/** "Earth-10005", "Terra-1610". */
function earthName(id: string): string {
  const e = EARTH.get(id);
  if (e && e.name) return loc(e.name);
  const key = 'reality.' + id;
  const known = tr(key);
  if (known && known !== key) return known;
  const num = e && e.number ? e.number : id;
  return (lang() === 'pt-BR' ? 'Terra-' : 'Earth-') + num;
}

/** The kind word for the eyebrow: "Film", "Series", "Animated film". */
function kindWord(w: OutsideWork): string {
  const line = lineOf(w.line);
  if (line && line.animated) return tr(w.kind === 'series' ? 'outside.animatedSeries' : 'outside.animatedFilm');
  return tr('type.' + w.kind + '.one');
}

/** "13 films", "6 films and 1 series", "2 animated films". */
function countWords(works: OutsideWork[]): string {
  const films = works.filter((w) => w.kind === 'film').length;
  const series = works.length - films;
  if (!series) return tr('explainer.films', { n: films });
  if (!films) return tr('explainer.seriesCount', { n: series });
  return tr('explainer.filmsAndSeries', { films: tr('explainer.films', { n: films }), series: tr('explainer.seriesCount', { n: series }) });
}

/** A stand-in Title for the shared release and runtime lines. */
function asTitle(w: OutsideWork): Title {
  return { id: w.id, title: w.name.en, year: w.year, type: w.kind === 'series' ? 'series' : 'film', release: w.released, runtime: w.runtime, episodes: w.episodes, cast: [] } as unknown as Title;
}

// ---------------------------------------------------------------------------
// Where it meets the MCU: one row per MCU title
// ---------------------------------------------------------------------------

const KIND_ORDER: OutsideMeet['how'][] = ['earth', 'brought', 'in', 'out', 'variant', 'echo'];

/** The kinds that give the MCU title away: who turns up in it. */
const givesAway = (k: OutsideMeet['how']) => k === 'in' || k === 'variant';

type MeetRow = { title: Title; kinds: OutsideMeet['how'][]; earth: string | null; chars: string[]; mcuChars: string[] };

/** A work's meetings, grouped by MCU title, in release order. */
export function meetRows(w: OutsideWork): MeetRow[] {
  const by = new Map<string, MeetRow>();
  w.meets.forEach((m) => {
    const t = mcuTitle(m.title);
    if (!t) return;
    let row = by.get(t.id);
    if (!row) { row = { title: t, kinds: [], earth: null, chars: [], mcuChars: [] }; by.set(t.id, row); }
    if (row.kinds.indexOf(m.how) === -1) row.kinds.push(m.how);
    if (m.earth) row.earth = m.earth;
    (m.chars || []).forEach((c) => { if (row!.chars.indexOf(c) === -1) row!.chars.push(c); });
    (m.mcuChars || []).forEach((c) => { if (row!.mcuChars.indexOf(c) === -1) row!.mcuChars.push(c); });
  });
  return [...by.values()].map((r) => ({ ...r, kinds: KIND_ORDER.filter((k) => r.kinds.indexOf(k) !== -1) }))
    .sort((a, b) => String(a.title.release || '').localeCompare(String(b.title.release || '')));
}

/** In First watch, before the MCU title is Seen: what of a row may stay. A
 *  crossing into the MCU title is its surprise (who turns up in it), so the
 *  "in" and "variant" kinds and every name go; that it becomes an Earth, carries the work
 *  on, takes people from it or nods to it stays, as Andre kept X2's "Becomes
 *  an Earth" (2026-12-18). Null when nothing is left. */
function firstWatchRow(r: MeetRow): MeetRow | null {
  const kinds = r.kinds.filter((k) => !givesAway(k));
  if (!kinds.length) return null;
  return { ...r, kinds, chars: [], mcuChars: [] };
}

function names(r: MeetRow): string[] {
  const out: string[] = [];
  r.chars.forEach((id) => { const c = OUTSIDE_CHAR.get(id); if (c) out.push(charLabel(c)); else if (window.CHARACTERS[id]) out.push(window.MCU_I18N.charName(id)); });
  r.mcuChars.forEach((id) => { if (window.CHARACTERS[id]) { const n = window.MCU_I18N.charName(id); if (out.indexOf(n) === -1) out.push(n); } });
  return out;
}

/** The row's note: what happens, in a sentence or two. */
function meetNote(r: MeetRow, work: OutsideWork, open: boolean): string {
  const title = window.MCU_I18N.titleName(r.title);
  const who = names(r);
  const parts: string[] = [];
  if (r.kinds.indexOf('earth') !== -1 && r.earth) parts.push(tr(open ? 'outside.note.earth' : 'outside.note.earthFirst', { title, earth: earthName(r.earth) }));
  if (r.kinds.indexOf('brought') !== -1) parts.push(who.length ? tr('outside.note.broughtWho', { title, names: listOf(who) }) : tr('outside.note.brought', { title, work: workName(work) }));
  if (r.kinds.indexOf('in') !== -1 && who.length) parts.push(tr('outside.note.in', { title, names: listOf(who), n: who.length }));
  if (r.kinds.indexOf('out') !== -1) parts.push(who.length && open ? tr('outside.note.outWho', { title, names: listOf(who), n: who.length }) : tr('outside.note.out', { title }));
  if (r.kinds.indexOf('variant') !== -1 && who.length) parts.push(tr('outside.note.variant', { title, names: listOf(who) }));
  if (r.kinds.indexOf('echo') !== -1) parts.push(tr('outside.note.echo', { title }));
  return parts.join(' ');
}

const hopLink = (id: string, onTitle: (id: string) => void) => (e: React.MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  onTitle(id);
};

/** A Panel row (library "Panel row", Kind = Stop, number off): the MCU
 *  title's poster, its name, the kinds and year, the note. */
function MeetRowView({ row, note, onTitle }: { row: MeetRow; note: string; onTitle: (id: string) => void }) {
  const PosterArt = window.PosterArt;
  const I = window.MCU_I18N;
  const meta = [...row.kinds.map((k) => tr('outside.how.' + k)), String(row.title.year)].join(' · ');
  const l: AddressLang = lang();
  return (
    <li>
      <a href={thingPath('title', row.title.id, l)} data-title={row.title.id} onClick={hopLink(row.title.id, onTitle)}
        className={cn('o-meet -mx-2 flex items-start gap-3 rounded-lg px-2 py-2 text-left no-underline hover:bg-accent', FOCUS)}>
        <span className={cn('relative h-12 w-8 flex-[0_0_32px] rounded-xs', THUMB)} aria-hidden="true"><PosterArt title={row.title}/></span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-body leading-[1.3] font-semibold text-foreground">{I.titleName(row.title)}</span>
          <span className="text-label text-muted-foreground tabular-nums">{meta}</span>
          {note && <span className="o-meet-note text-label leading-[1.45] text-foreground">{note}</span>}
        </span>
      </a>
    </li>
  );
}

/** The gray row that stands in for a whole item First watch takes away
 *  (Explorations 🚧 36, "Part · Held in First watch row"; Design System
 *  "Held row", 1013:910): an eye-off icon on a muted tile, the title in
 *  full color, and a short note. */
function HeldRow({ label, gives, count }: { label: string; gives: Title[]; count?: number }) {
  const I = window.MCU_I18N;
  return (
    <li className="o-held -mx-2 flex items-start gap-3 rounded-lg px-2 py-2" data-held="first-watch">
      <span className="o-held-tile flex h-12 w-8 flex-[0_0_32px] items-center justify-center rounded-md bg-muted" aria-hidden="true">
        <EyeOffIcon className="size-4 text-muted-foreground"/>
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-body leading-[1.3] font-medium text-foreground">{label}</span>
        <span className="text-label leading-[1.45] text-muted-foreground">{tr('outside.held.note', { titles: listOf(gives.map((t) => I.titleName(t))), n: count != null ? count : gives.length })}</span>
      </span>
    </li>
  );
}

function MeetsSection({ work, onTitle }: { work: OutsideWork; onTitle: (id: string) => void }) {
  const sp = useSpoilers();
  const rows = meetRows(work);
  const DetailSection = window.DetailSection;
  const shown: { row: MeetRow; note: string }[] = [];
  const held: Title[] = [];
  rows.forEach((r) => {
    const open = sp.open([r.title.id]);
    const row = open ? r : firstWatchRow(r);
    if (!row) { held.push(r.title); return; }
    shown.push({ row, note: meetNote(row, work, open) });
  });
  return (
    <section className="td-slot td-slot-meets mt-3.5">
      <DetailSection id="meets" className="td-meets border-t pt-3" labelClass="p-0 text-label font-medium text-muted-foreground" bodyClass="pt-1.5"
        label={tr('outside.meets')}>
        {!rows.length ? (
          <p className="o-separate m-0 text-body text-foreground">{MADE_FOR_MCU.has(work.id) ? tr('outsidePage.aboutTv', { title: workName(work) }) : tr('outside.separate')}</p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {shown.map(({ row, note }) => <MeetRowView key={row.title.id} row={row} note={note} onTitle={onTitle}/>)}
            {held.length > 0 && <HeldRow label={tr('outside.held.titles', { n: held.length })} gives={held}/>}
          </ul>
        )}
      </DetailSection>
    </section>
  );
}

/** Every MCU title an outside work's panel could give away. */
export function workSpoils(w: OutsideWork): string[] {
  const ids = new Set<string>();
  w.meets.forEach((m) => ids.add(m.title));
  w.earths.forEach((e) => { const x = EARTH.get(e); (x && x.spoils || []).forEach((id) => ids.add(id)); });
  return [...ids].filter((id) => !!mcuTitle(id));
}

// ---------------------------------------------------------------------------
// The hero lines
// ---------------------------------------------------------------------------

/** "On Earth-10005 (said on screen in Deadpool & Wolverine)", "On Earth-1610,
 *  Miles Morales's Earth (the name Marvel's wiki and fans use)". */
function EarthLine({ work }: { work: OutsideWork }) {
  if (!work.earths.length) return null;
  // Its own Earth, the first (Explorations 🚧 36: Into the Spider-Verse
  // names Earth-1610 only; Gwen's Earth-65 is a visitor's).
  const lines = work.earths.slice(0, 1).map((id) => {
    const e = EARTH.get(id);
    const nick = e && e.nickname ? loc(e.nickname) : '';
    const how = e ? loc(e.numberLine) : '';
    const source = how ? how.charAt(0).toLowerCase() + how.slice(1) : '';
    return tr(nick ? 'outside.onEarthNick' : e && e.named === 'on-screen' ? 'outside.onEarthSaid' : 'outside.onEarth', { earth: earthName(id), nick, source });
  });
  return <span className={cn('o-earth block text-label leading-[1.3]', DIM)}>{lines.join(' · ')}</span>;
}

function NotOnTimeline() {
  return (
    <span className={cn('story-year detail flex min-w-0 items-start gap-1 text-label leading-[1.3]', DIM, '[&>svg]:mt-[calc((1.3em-11px)/2)] [&>svg]:flex-none [&>svg]:opacity-75')}>
      <Hourglass/><span>{tr('outside.notOnTimeline')}</span>
    </span>
  );
}

function PosterThumb({ path, className = '', style }: { path: string; className?: string; style?: React.CSSProperties }) {
  const [failed, setFailed] = React.useState(false);
  return (
    <span className={cn('block', THUMB, className)} style={style} aria-hidden="true">
      {path && !failed ? <img src={posterURL(path)} alt="" loading="lazy" onError={() => setFailed(true)}/> : <span className="block size-full bg-muted"/>}
    </span>
  );
}

// A studio line is drawn as a poster stack, never as one poster
// (docs/STANDARDS.md, "A group of titles is drawn as a poster stack"; Design
// System "Reality card"): the line's first works, each a step to the right of
// the one before and the later one on top, a 0.75px ring in background.
type StackSize = { w: number; step: number; r: number; max: number };
const STACK_ROW: StackSize = { w: 30, step: 10, r: 4, max: 4 };
/** The thread header's four levels (Explorations 36, Round 6): the header
 *  starts at the first and steps down until the line's name fits. */
const STACK_LEVELS: StackSize[] = [
  { w: 72, step: 24, r: 6, max: 4 },
  { w: 64, step: 20, r: 5, max: 3 },
  { w: 56, step: 18, r: 5, max: 3 },
  { w: 48, step: 16, r: 4, max: 2 },
];

function PosterStack({ works, size, className = '' }: { works: OutsideWork[]; size: StackSize; className?: string }) {
  const shown = works.slice(0, size.max);
  if (!shown.length) return null;
  return (
    <span className={cn('o-stack relative block flex-none', className)} aria-hidden="true" data-cards={shown.length}
      style={{ width: size.w + (shown.length - 1) * size.step, height: size.w * 1.5 }}>
      {shown.map((w, i) => (
        <PosterThumb key={w.id} path={w.poster} className="absolute top-0 ring-[0.75px] ring-background"
          style={{ left: i * size.step, width: size.w, height: size.w * 1.5, borderRadius: size.r }}/>
      ))}
    </span>
  );
}

// A short joining word stays with the word after it, and a name never breaks
// at its hyphen (Andre, 2026-12-20, Round 6 v2: "and" goes down with
// Elektra, "da" with Sony). Each unit is kept whole; the spaces between units
// are where the title may wrap.
const GLUE = new Set(['and', 'of', 'the', 'a', 'an', 'da', 'do', 'das', 'dos', 'de', 'e', 'o', 'os', 'as', 'na', 'no', 'em']);
function NameUnits({ text }: { text: string }) {
  const units: string[] = [];
  let carry = '';
  text.split(' ').forEach((w, i, all) => {
    carry = carry ? carry + '\u00a0' + w : w;
    if (!GLUE.has(w.toLowerCase()) || i === all.length - 1) { units.push(carry); carry = ''; }
  });
  return <>{units.map((u, i) => <React.Fragment key={i}>{i ? ' ' : ''}<span className="whitespace-nowrap">{u}</span></React.Fragment>)}</>;
}

function OutsideBadge() {
  return <Badge variant="secondary" className="o-badge h-auto rounded-full px-2.5 py-1 text-label font-medium">{tr('outside.badge')}</Badge>;
}

/** The ‹ back row, as the shipped panel draws it after a hop. */
function BackRow({ label, onBack }: { label: string; onBack: () => void }) {
  return (
    <button type="button" onClick={onBack} aria-label={tr('details.backTo', { title: label })}
      className="td-back -mt-1 -ml-1.5 mb-2 inline-flex h-9 max-w-[calc(100%-40px)] cursor-pointer items-center gap-1 rounded-md px-1.5 text-body font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4 [&_svg]:flex-none">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
      <span className="truncate">{label}</span>
    </button>
  );
}

export type OutsideNav = {
  /** An MCU title: its own Details panel. */
  onTitle: (id: string) => void;
  /** Another outside work, character or studio line, pushed on the back stack. */
  onOutside: (kind: OutsideKind, id: string) => void;
  /** An MCU character (the MCU's own person). */
  onMcuChar: (id: string) => void;
  back?: { label: string; onBack: () => void } | null;
};

/** Who an outside subject is, for the ‹ back label. */
export function outsideLabel(s: OutsideFrom): string {
  if (s.kind === 'mcu') { const t = mcuTitle(s.id); return t ? window.MCU_I18N.titleName(t) : ''; }
  if (s.kind === 'work') { const w = OUTSIDE_WORK.get(s.id); return w ? workName(w) : ''; }
  if (s.kind === 'char') { const c = OUTSIDE_CHAR.get(s.id); return c ? c.name : ''; }
  return lineName(s.id);
}

/** What an outside work's or person's own page calls itself, for the tab
 *  title: the same words as its built page (src/share-card/outside-pages.ts). */
export function outsidePageName(s: OutsideFrom): string | null {
  if (s.kind === 'work') { const w = OUTSIDE_WORK.get(s.id); return w ? tr('outsidePage.pageName', { title: workName(w), year: w.year }) : null; }
  if (s.kind === 'char') { const c = OUTSIDE_CHAR.get(s.id); return c ? tr('outsidePage.charPageName', { name: c.name, actor: c.actor }) : null; }
  return null;
}

// ---------------------------------------------------------------------------
// A work's panel
// ---------------------------------------------------------------------------

export function OutsideWorkBody({ id, surface, headingRef, headingId, nav }: {
  id: string; surface: 'drawer' | 'sheet'; headingRef?: React.Ref<HTMLHeadingElement>; headingId?: string; nav: OutsideNav;
}) {
  window.useI18n();
  const w = OUTSIDE_WORK.get(id);
  if (!w) return null;
  const drawer = surface === 'drawer';
  const t = asTitle(w);
  const name = workName(w);
  const slots = (window.MCU_detailSlots || {}) as Record<string, (React.FC<{ title: Title }> & { has?: (t: Title) => boolean }) | undefined>;
  const Watch = slots.watch;
  const W = (window as unknown as { WATCH?: { titles?: Record<string, unknown> } }).WATCH;
  const hasWatch = !!(Watch && W && W.titles && W.titles[w.id]);
  const cast = w.cast.map((c) => OUTSIDE_CHAR.get(c)).filter((c): c is OutsideCharacter => !!c);
  return (
    <div className={cn('o-panel o-work', drawer ? '' : '')} data-outside={w.id}>
      <div className={cn('td-head', `td-${surface}`, drawer ? 'drawer-header border-b border-border px-6 pt-6 pb-[18px]' : 'm-cast-hero-wrap mb-[18px]')}>
        {nav.back && <BackRow label={nav.back.label} onBack={nav.back.onBack}/>}
        <div className={cn('td-hero flex items-start gap-3.5', drawer ? 'pr-[34px]' : 'gap-[13px]')}>
          <PosterThumb path={w.poster} className="td-thumb h-[99px] w-[66px] flex-[0_0_66px] rounded-lg"/>
          <div className="td-hero-text min-w-0">
            <div className={cn('td-eyebrow text-label font-medium text-muted-foreground', drawer ? 'drawer-eyebrow mb-[7px]' : 'm-eyebrow')}>{lineName(w.line)} · {kindWord(w)}</div>
            <h2 className={cn('td-title m-0 mb-1.5 leading-[1.2] font-semibold tracking-tight text-pretty text-title rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50', drawer ? 'drawer-title' : 'm-dtitle mt-1.5')}
              id={headingId} ref={headingRef} tabIndex={headingRef ? -1 : undefined}>{name}</h2>
            <ReleaseLine title={t} className={cn('td-release flex mt-0.5 mb-1', drawer ? 'drawer-release' : 'm-hero-release')}/>
            {w.kind === 'series' && w.seasons
              ? <span className={cn('td-runtime block text-label tabular-nums', DIM)}>{tr('outside.seasons', { n: w.seasons })}{w.episodes ? ' · ' + tr('runtime.episodes', { n: w.episodes }) : ''}</span>
              : <RuntimeLine title={t} className="block"/>}
            <div className="mt-2"><NotOnTimeline/></div>
            <EarthLine work={w}/>
          </div>
        </div>
        <div className="td-actrow mt-3.5 flex flex-wrap items-center justify-between gap-1.5">
          <OutsideBadge/>
          <window.ShareButton iconOnly className="td-share size-[max(40px,2.5rem)] px-0 [&_svg]:size-4" label={tr('share.titleLabel', { title: name })}
            payload={() => ({ params: { title: w.id }, text: tr('share.titleText', { title: name, year: w.year }) })}/>
        </div>
        <p className="o-synopsis td-synopsis mt-3.5 mb-0 text-body leading-[1.5] text-pretty text-muted-foreground">{loc(w.synopsis)}</p>
        {hasWatch && Watch && <section className="td-slot td-slot-watch mt-3.5"><Watch title={t}/></section>}
        <MeetsSection work={w} onTitle={nav.onTitle}/>
        <div className="mt-3.5"><SpoilerRow spoils={workSpoils(w)} onTitle={nav.onTitle}/></div>
        {cast.length > 0 && (
          <section className="o-cast mt-3.5 border-t pt-3" aria-labelledby={`o-cast-${surface}`}>
            <h3 id={`o-cast-${surface}`} className="m-0 mb-1.5 text-label font-medium text-muted-foreground">{tr('outside.cast')}</h3>
            <ul className="-mx-2 m-0 flex list-none flex-col p-0">
              {cast.map((c) => (
                <li key={c.id}>
                  <a href={thingPath('char', c.same === 'same' ? c.id : c.id, lang())} data-char={c.id}
                    onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); if (c.same === 'same') nav.onMcuChar(c.id); else nav.onOutside('char', c.id); }}
                    className={cn('o-cast-row flex items-center gap-3 rounded-lg px-2 py-1.5 no-underline hover:bg-accent', FOCUS)}>
                    <Portrait c={c} className="size-9"/>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-body font-medium text-foreground">{c.name}{c.aka ? <span className="font-normal text-muted-foreground"> · {loc(c.aka)}</span> : null}</span>
                      <span className="truncate text-label text-muted-foreground">{c.actor}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <div className={cn('td-thread-wrap', drawer ? 'px-6 pb-6' : '')}>
        {/* The line's name alone: its count is on the thread this opens, and
            both together ran past the button on phones. A name that still
            doesn't fit wraps. */}
        <Button className="o-line-btn td-thread mt-4 h-auto min-h-[max(48px,3rem)] w-full gap-1.5 py-2 text-body leading-snug font-semibold whitespace-normal [&_svg]:size-4 [&_svg]:flex-none" onClick={() => nav.onOutside('line', w.line)}>
          <span className="min-w-0 text-balance">{lineName(w.line)}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
        </Button>
      </div>
    </div>
  );
}

function Portrait({ c, className = '' }: { c: OutsideCharacter; className?: string }) {
  const [failed, setFailed] = React.useState(false);
  const initials = c.name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('');
  return (
    <span className={cn('flex-none overflow-hidden rounded-full bg-muted', className)} aria-hidden="true">
      {c.portrait && !failed
        ? <img className="block size-full object-cover" src={portraitURL(c.portrait)} alt="" loading="lazy" onError={() => setFailed(true)}/>
        : <span className="flex size-full items-center justify-center text-label font-semibold text-muted-foreground">{initials}</span>}
    </span>
  );
}

// ---------------------------------------------------------------------------
// A character's panel
// ---------------------------------------------------------------------------

/** The MCU titles a character appears in, from their works' meetings: the
 *  ones they cross into (or that carry them on), and the ones they come from. */
export function charCrossings(c: OutsideCharacter): Title[] {
  return [...charMcu(c, ['in', 'brought']), ...charOrigins(c)];
}

function charMcu(c: OutsideCharacter, hows: OutsideMeet['how'][]): Title[] {
  const ids = new Set<string>();
  c.works.forEach((wid) => {
    const w = OUTSIDE_WORK.get(wid);
    if (w) w.meets.forEach((m) => { if (hows.indexOf(m.how) !== -1 && (m.chars || []).indexOf(c.id) !== -1) ids.add(m.title); });
  });
  return [...ids].map(mcuTitle).filter((t): t is Title => !!t);
}

/** The MCU titles they come from (Agents of S.H.I.E.L.D.'s Coulson, from The
 *  Avengers), but for one they also cross into (Tom Hardy's Eddie Brock). */
const charOrigins = (c: OutsideCharacter): Title[] => {
  const into = charMcu(c, ['in', 'brought']);
  return charMcu(c, ['out']).filter((t) => into.indexOf(t) === -1);
};

type Appearance = { kind: 'work'; work: OutsideWork; date: string } | { kind: 'mcu'; title: Title; date: string };

export function OutsideCharBody({ id, surface, headingRef, headingId, nav }: {
  id: string; surface: 'drawer' | 'sheet'; headingRef?: React.Ref<HTMLHeadingElement>; headingId?: string; nav: OutsideNav;
}) {
  window.useI18n();
  const sp = useSpoilers();
  const c = OUTSIDE_CHAR.get(id);
  if (!c) return null;
  const works = c.works.map((w) => OUTSIDE_WORK.get(w)).filter((w): w is OutsideWork => !!w);
  const crossings = charCrossings(c);
  const shownMcu = crossings.filter((t) => sp.open([t.id]));
  const heldMcu = crossings.filter((t) => !sp.open([t.id]));
  const origins = charOrigins(c);
  const shownFrom = shownMcu.filter((t) => origins.indexOf(t) !== -1);
  const shownInto = shownMcu.filter((t) => origins.indexOf(t) === -1);
  const list: Appearance[] = [
    ...works.map((w) => ({ kind: 'work' as const, work: w, date: w.released })),
    ...shownMcu.map((t) => ({ kind: 'mcu' as const, title: t, date: String(t.release || '') })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const total = works.length + crossings.length;
  const first = works[0];
  const PosterArt = window.PosterArt;
  const I = window.MCU_I18N;
  const drawer = surface === 'drawer';
  const h3 = 'm-0 text-body font-semibold text-foreground';
  // About: who plays them and where they first appear; the MCU title they
  // cross into only once it can't give that title away.
  const about = [
    first ? tr('outside.charAbout', { name: c.name, actor: c.actor, work: workName(first), line: lineName(first.line), year: first.year }) : '',
    shownFrom.length ? tr('outside.charFrom', { name: c.name, titles: listOf(shownFrom.map((t) => I.titleName(t))) }) : '',
    shownInto.length ? tr('outside.charCrosses', { name: c.name, titles: listOf(shownInto.map((t) => I.titleName(t))) }) : '',
  ].filter(Boolean).join(' ');
  const counts = [tr('header.count', { n: total }), crossings.length ? tr('outside.inMcu', { n: crossings.length }) : null].filter(Boolean).join(' · ');
  const numCol = ['w-[1ch]', 'w-[2ch]', 'w-[3ch]'][Math.min(3, String(Math.max(1, list.length)).length) - 1];
  return (
    <div className={cn('o-panel o-char c-panel flex flex-col gap-6', drawer ? 'px-6 pt-6 pb-8 min-[1600px]:px-7' : 'pb-2')} data-outside-char={c.id}>
      <div>
        {nav.back && <BackRow label={nav.back.label} onBack={nav.back.onBack}/>}
        <header className="flex items-center gap-5 pr-10">
          <Portrait c={c} className="c-panel-photo size-16"/>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-label font-semibold tracking-[.04em] text-muted-foreground uppercase">{tr('outside.badge')}</span>
            <h2 id={headingId} ref={headingRef} tabIndex={-1} className="m-0 text-title leading-[1.25] font-semibold tracking-tight text-foreground outline-none">{c.name}</h2>
            {c.aka && <span className="text-label text-muted-foreground">{loc(c.aka)}</span>}
            <span className="text-label text-muted-foreground">{tr('char.playedBy', { actor: c.actor })}{c.actorNote ? ' · ' + loc(c.actorNote) : ''}</span>
            <span className="text-label text-muted-foreground tabular-nums">{counts}</span>
          </span>
        </header>
      </div>
      {about && (
        <section className="flex flex-col gap-2" aria-labelledby={`o-about-${surface}`}>
          <h3 id={`o-about-${surface}`} className={h3}>{tr('char.about', { name: c.name })}</h3>
          <p className="m-0 text-body leading-[1.5] text-foreground">{about}</p>
          {c.mcu && window.CHARACTERS[c.mcu] && sp.open(crossings.map((t) => t.id)) && (
            <p className="m-0 text-label text-muted-foreground">
              {tr('outside.mcuSelf.' + (c.same || 'identity'), { name: I.charName(c.mcu) })}{' '}
              <button type="button" onClick={() => nav.onMcuChar(c.mcu!)} className={cn('cursor-pointer rounded-sm font-medium text-foreground underline underline-offset-4 hover:decoration-2', FOCUS)}>{tr('outside.openMcuChar', { name: I.charName(c.mcu) })}</button>
            </p>
          )}
        </section>
      )}
      <window.ShareButton className="c-share h-10 w-full px-2.5" label={tr('share.charLabel', { name: c.name })}
        payload={() => ({ params: { char: c.id }, text: tr('share.charText', { name: c.name, n: total }) })}/>
      <section className="flex flex-col gap-1" aria-labelledby={`o-titles-${surface}`}>
        <h3 id={`o-titles-${surface}`} className={cn(h3, 'mb-2')}>{tr('char.appearances')}</h3>
        <ol className="-mx-2 my-0 flex list-none flex-col gap-1 p-0">
          {list.map((a, i) => (
            <li key={a.kind === 'work' ? a.work.id : a.title.id}>
              <a href={a.kind === 'work' ? thingPath('title', a.work.id, lang()) : thingPath('title', a.title.id, lang())}
                data-title={a.kind === 'mcu' ? a.title.id : undefined} data-outside={a.kind === 'work' ? a.work.id : undefined}
                onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); if (a.kind === 'work') nav.onOutside('work', a.work.id); else nav.onTitle(a.title.id); }}
                className={cn('c-panel-title flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-left no-underline hover:bg-accent', FOCUS)}>
                <span className={cn('c-panel-num flex-none text-left text-label font-semibold text-muted-foreground tabular-nums', numCol)}>{i + 1}</span>
                {a.kind === 'work'
                  ? <PosterThumb path={a.work.poster} className="relative h-12 w-8 flex-[0_0_32px] rounded-xs"/>
                  : <span className={cn('relative h-12 w-8 flex-[0_0_32px] rounded-xs', THUMB)}><PosterArt title={a.title}/></span>}
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-body leading-[1.3] font-semibold text-foreground">{a.kind === 'work' ? workName(a.work) : I.titleName(a.title)}</span>
                  <span className="text-label text-muted-foreground tabular-nums">{a.kind === 'work' ? `${a.work.year} · ${lineName(a.work.line)}` : `${a.title.year} · ${tr('phase.label', { n: a.title.phase })}`}</span>
                </span>
              </a>
            </li>
          ))}
          {heldMcu.length > 0 && <HeldRow label={tr('outside.held.appearances', { n: heldMcu.length })} gives={heldMcu}/>}
        </ol>
      </section>
      <SpoilerRow spoils={crossings.map((t) => t.id)} onTitle={nav.onTitle}/>
    </div>
  );
}

// ---------------------------------------------------------------------------
// A studio line's thread: its works on one red line, by release date
// ---------------------------------------------------------------------------

export function OutsideLineView({ id, from, surface, headingRef, headingId, nav }: {
  id: string; from?: string | null; surface: 'drawer' | 'sheet'; headingRef?: React.Ref<HTMLHeadingElement>; headingId?: string; nav: OutsideNav;
}) {
  window.useI18n();
  const line = lineOf(id);
  const listRef = React.useRef<HTMLOListElement>(null);
  React.useEffect(() => {
    const scroller = listRef.current && listRef.current.closest('.drawer-scroll, .m-sheet-body');
    if (scroller) scroller.scrollTop = 0;
  }, [id]);
  // The header's fit (Explorations 36, Round 6 v2): start at level 1 and
  // step down while the name has a word wider than its column or runs past
  // three lines. Back to level 1 when the line, the language, the panel's
  // width or the text size changes.
  const lng = lang();
  const [level, setLevel] = React.useState(0);
  const [fitRun, setFitRun] = React.useState(0);
  const heroRef = React.useRef<HTMLDivElement>(null);
  const titleRef = React.useRef<HTMLHeadingElement | null>(null);
  const setTitle = React.useCallback((el: HTMLHeadingElement | null) => {
    titleRef.current = el;
    if (typeof headingRef === 'function') headingRef(el);
    else if (headingRef) (headingRef as React.MutableRefObject<HTMLHeadingElement | null>).current = el;
  }, [headingRef]);
  React.useEffect(() => {
    const hero = heroRef.current;
    if (!hero || typeof ResizeObserver === 'undefined') return;
    let last = '';
    const ro = new ResizeObserver(() => {
      const key = Math.round(hero.clientWidth) + '/' + getComputedStyle(document.documentElement).fontSize;
      if (last && key !== last) setFitRun((n) => n + 1);
      last = key;
    });
    ro.observe(hero);
    return () => ro.disconnect();
  }, [id]);
  const fitKey = id + '|' + lng + '|' + fitRun;
  const fitFor = React.useRef(fitKey);
  React.useLayoutEffect(() => {
    if (fitFor.current !== fitKey) {
      fitFor.current = fitKey;
      if (level !== 0) { setLevel(0); return; }
    }
    const t = titleRef.current;
    if (!t || !t.offsetParent || level >= STACK_LEVELS.length - 1) return;
    const lh = parseFloat(getComputedStyle(t).lineHeight) || 1;
    if (t.scrollWidth > t.clientWidth + 1 || Math.round(t.offsetHeight / lh) > 3) setLevel(level + 1);
  }, [level, fitKey]);
  if (!line) return null;
  const works = lineWorks(id);
  const drawer = surface === 'drawer';
  return (
    <div className={cn('ex-thread o-line', drawer ? 'pt-[18px]' : '')} data-line={id}>
      <div className={cn('ex-top border-b border-border pb-4', drawer ? 'px-6' : '')}>
        <div className="ex-head flex min-h-9 items-center gap-2 pr-11 in-[.m-sheet]:pr-8">
          {nav.back && (
            <button type="button" className="ex-back -ml-1.5 inline-flex h-9 min-w-9 max-w-full cursor-pointer items-center gap-1 rounded-md px-1.5 text-body font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4 [&_svg]:flex-none"
              onClick={nav.back.onBack} aria-label={tr('details.backTo', { title: nav.back.label })}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
              <span className="truncate">{tr('thread.back')}</span>
            </button>
          )}
        </div>
        <div ref={heroRef} data-fit={level + 1} className={cn('ex-hero mt-3 flex items-start', level < 2 ? 'gap-3.5' : 'gap-3')}>
          <PosterStack works={works} size={STACK_LEVELS[level]}/>
          <div className="min-w-0 flex-1">
            <div className="text-label font-medium text-muted-foreground">{tr('outside.badge')}</div>
            <h2 id={headingId} ref={setTitle} tabIndex={headingRef ? -1 : undefined}
              className={cn('ex-title m-0 leading-[1.12] font-semibold tracking-tight text-balance text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm',
                level < 2 ? 'text-display' : level === 2 && drawer ? 'text-display-sm' : 'text-title')}><NameUnits text={loc(line.name)}/></h2>
            <div className="ex-meta mt-1 text-label text-muted-foreground">{loc(line.studio)}</div>
            <div className="ex-count mt-2.5 text-body font-semibold text-(--brand) tabular-nums">{countWords(works)}</div>
          </div>
        </div>
      </div>
      <ol ref={listRef} aria-label={tr('outside.lineList', { line: loc(line.name) })}
        className={cn('ex-list relative m-0 list-none pb-6', drawer ? 'px-3' : '-mx-[18px] px-1.5')}>
        {works.map((w) => {
          const here = w.id === from;
          const meets = meetRows(w).length;
          return (
            <li key={w.id}>
              <a href={thingPath('title', w.id, lang())} data-outside={w.id}
                onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); nav.onOutside('work', w.id); }}
                className="ex-row relative flex w-full cursor-pointer items-center gap-3 rounded-md py-1.5 pr-2 pl-9 text-left no-underline outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                aria-current={here ? 'true' : undefined}>
                <span className="absolute inset-y-0 left-[13px] w-3.5" aria-hidden="true">
                  <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-(--brand)"/>
                  <span className={cn('absolute top-1/2 left-0 size-3.5 -translate-y-1/2 rounded-full border-2 border-(--brand)', here ? 'bg-(--brand)' : 'bg-popover')}/>
                </span>
                <PosterThumb path={w.poster} className="h-[60px] w-10 flex-none rounded-xs"/>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-body font-semibold text-foreground [overflow-wrap:anywhere]">{workName(w)}</span>
                  <span className={cn('mt-0.5 block text-label text-pretty tabular-nums', here ? 'text-(--brand)' : 'text-muted-foreground')}>
                    {w.year} · {kindWord(w)}{meets ? ' · ' + tr('outside.meetsCount', { n: meets }) : ''}{here ? ' · ' + tr('trail.here') : ''}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** The whole outside subject, as the drawer and the sheet show it. */
export function OutsideBody({ subject, surface, headingRef, headingId, nav }: {
  subject: OutsideSubject; surface: 'drawer' | 'sheet'; headingRef?: React.Ref<HTMLHeadingElement>; headingId?: string; nav: OutsideNav;
}) {
  if (subject.kind === 'work') return <OutsideWorkBody id={subject.id} surface={surface} headingRef={headingRef} headingId={headingId} nav={nav}/>;
  if (subject.kind === 'char') return <OutsideCharBody id={subject.id} surface={surface} headingRef={headingRef} headingId={headingId} nav={nav}/>;
  const from = subject.from && subject.from.kind === 'work' ? subject.from.id : null;
  return <OutsideLineView id={subject.id} from={from} surface={surface} headingRef={headingRef} headingId={headingId} nav={nav}/>;
}

/** The MCU titles an outside subject touches, for the canvas's rings. */
export function outsideTouches(s: OutsideSubject | null): string[] {
  if (!s) return [];
  if (s.kind === 'work') { const w = OUTSIDE_WORK.get(s.id); return w ? meetRows(w).map((r) => r.title.id) : []; }
  if (s.kind === 'char') { const c = OUTSIDE_CHAR.get(s.id); return c ? charCrossings(c).map((t) => t.id) : []; }
  // A studio line: every MCU title its works meet, in release order.
  const ids = new Set<string>();
  lineWorks(s.id).forEach((w) => meetRows(w).forEach((r) => ids.add(r.title.id)));
  return [...ids];
}

// ---------------------------------------------------------------------------
// The way back: "Outside the MCU" on an MCU title's own panel (Explorations
// 🚧 36, Round 4; Andre, 2026-12-19: the name "Outside the MCU", "Closed
// everywhere"). One Panel row per studio line, not per work: the line's
// poster and name, how it meets this title and how many of its works do, and
// who crosses. A row opens the line's vertical thread (one target; the films
// open from there). Only on the MCU titles outside works meet.
// ---------------------------------------------------------------------------

type LineMeet = { line: StudioLine; works: OutsideWork[]; all: number; kinds: OutsideMeet['how'][]; earth: string | null; chars: string[]; mcuChars: string[] };

/** The studio lines that meet an MCU title, in STUDIO_LINES order. */
export function mcuOutsideLines(titleId: string): LineMeet[] {
  const by = new Map<StudioLine, LineMeet>();
  OUTSIDE_WORKS.forEach((w) => {
    w.meets.forEach((m) => {
      if (m.title !== titleId) return;
      let row = by.get(w.line);
      if (!row) { row = { line: w.line, works: [], all: lineWorks(w.line).length, kinds: [], earth: null, chars: [], mcuChars: [] }; by.set(w.line, row); }
      if (row.works.indexOf(w) === -1) row.works.push(w);
      if (row.kinds.indexOf(m.how) === -1) row.kinds.push(m.how);
      if (m.earth) row.earth = m.earth;
      (m.chars || []).forEach((c) => { if (row!.chars.indexOf(c) === -1) row!.chars.push(c); });
      (m.mcuChars || []).forEach((c) => { if (row!.mcuChars.indexOf(c) === -1) row!.mcuChars.push(c); });
    });
  });
  const order = STUDIO_LINES.map((l) => l.id);
  return [...by.values()]
    .map((r) => ({ ...r, kinds: KIND_ORDER.filter((k) => r.kinds.indexOf(k) !== -1), works: r.works.sort((a, b) => a.released.localeCompare(b.released)) }))
    .sort((a, b) => order.indexOf(a.line) - order.indexOf(b.line));
}

function lineNote(r: LineMeet, title: Title, open: boolean): string {
  const name = window.MCU_I18N.titleName(title);
  const who = names({ title, kinds: r.kinds, earth: r.earth, chars: r.chars, mcuChars: r.mcuChars });
  const works = listOf(r.works.map(workName));
  const parts: string[] = [];
  if (r.kinds.indexOf('earth') !== -1 && r.earth) parts.push(tr('outside.rev.earth', { title: name, earth: earthName(r.earth) }));
  if (r.kinds.indexOf('brought') !== -1) parts.push(who.length && open ? tr('outside.rev.broughtWho', { title: name, names: listOf(who), works }) : tr('outside.rev.brought', { title: name, works }));
  if (open && r.kinds.indexOf('in') !== -1 && who.length) {
    // The MCU's own people (Ryan Reynolds's Wade) go last; one or two are
    // named with their actor and where they come from, as Round 4 writes it.
    const own = r.chars.map((id) => OUTSIDE_CHAR.get(id)).filter((c): c is OutsideCharacter => !!c);
    const ranked = [...own.filter((c) => c.same !== 'same'), ...own.filter((c) => c.same === 'same')];
    if (ranked.length && ranked.length <= 2 && !r.mcuChars.length) {
      const from = listOf(r.works.filter((w) => w.meets.some((m) => m.title === title.id && m.how === 'in' && (m.chars || []).some((c) => ranked.some((x) => x.id === c)))).map(workName));
      parts.push(tr('outside.rev.inActor', { names: listOf(ranked.map((c) => tr('outside.actorName', { actor: c.actor, name: charLabel(c) }))), works: from, n: ranked.length }));
    } else {
      const shown = ranked.length ? ranked.map(charLabel) : who;
      parts.push(shown.length > 5
        ? tr('outside.rev.inMany', { names: listOf(shown.slice(0, 5)), n: who.length })
        : tr('outside.rev.in', { names: listOf(shown), n: shown.length }));
    }
  }
  if (r.kinds.indexOf('out') !== -1) parts.push(tr('outside.rev.out', { title: name, works }));
  if (open && r.kinds.indexOf('variant') !== -1 && who.length) parts.push(tr('outside.note.variant', { title: name, names: listOf(who) }));
  if (r.kinds.indexOf('echo') !== -1) parts.push(tr('outside.rev.echo', { title: name, works }));
  return parts.join(' ');
}

function LineMeetRow({ r, title, open }: { r: LineMeet; title: Title; open: boolean }) {
  const kinds = open ? r.kinds : r.kinds.filter((k) => !givesAway(k));
  const shownRow = { ...r, kinds, chars: open ? r.chars : [], mcuChars: open ? r.mcuChars : [] };
  const count = r.works.length === r.all ? countWords(r.works) : tr('outside.rev.someOf', { n: r.works.length, all: countWords(lineWorks(r.line)) });
  const meta = [...kinds.map((k) => tr(k === 'earth' ? 'outside.rev.how.earth' : 'outside.how.' + k)), count].join(' · ');
  const note = lineNote(shownRow, title, open);
  // One target (Explorations 36, Round 5): the whole row opens the line's
  // thread, and the films open from there.
  return (
    <li className="o-line-meet -mx-2 rounded-lg hover:bg-accent" data-line={r.line}>
      <button type="button" onClick={() => { if (window.MCU_openOutside) window.MCU_openOutside('line', r.line, title.id); }}
        className={cn('flex w-full cursor-pointer items-start gap-3 rounded-lg px-2 py-2 text-left', FOCUS)}>
        {/* A fixed slot as wide as a full stack, so every line's name lines up. */}
        <span className="flex-none" style={{ width: STACK_ROW.w + (STACK_ROW.max - 1) * STACK_ROW.step }}><PosterStack works={lineWorks(r.line)} size={STACK_ROW}/></span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-body leading-[1.3] font-semibold text-foreground">{lineName(r.line)}</span>
          <span className="text-label text-muted-foreground tabular-nums">{meta}</span>
          {note && <span className="text-label leading-[1.45] text-foreground">{note}</span>}
        </span>
      </button>
    </li>
  );
}

/** The section itself: window.MCU_detailSlots.outside (TitleDetailsBody puts
 *  it after Where it fits), closed to start like its neighbors. */
function OutsideMcuSection({ title }: { title: Title }) {
  window.useI18n();
  const sp = useSpoilers();
  const rows = mcuOutsideLines(title.id);
  if (!rows.length) return null;
  const open = sp.open([title.id]);
  const shown = rows.filter((r) => open || r.kinds.some((k) => !givesAway(k)));
  const held = rows.length - shown.length;
  const works = new Set<OutsideWork>();
  rows.forEach((r) => r.works.forEach((w) => works.add(w)));
  const DetailSection = window.DetailSection;
  return (
    <DetailSection id="outside" className="td-outside border-t pt-3" labelClass="p-0 text-label font-medium text-muted-foreground" bodyClass="pt-1.5"
      label={tr('outside.rev.label', { lines: tr('explainer.outsideLines', { n: rows.length }), count: countWords([...works]) })}>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {shown.map((r) => <LineMeetRow key={r.line} r={r} title={title} open={open}/>)}
        {held > 0 && <HeldRow label={tr('outside.held.lines', { n: held })} gives={[title]} count={held}/>}
      </ul>
      <div className="mt-2 empty:hidden"><SpoilerRow spoils={[title.id]}/></div>
    </DetailSection>
  );
}
const outsideSlot = Object.assign(OutsideMcuSection, { has: (t: Title) => mcuOutsideLines(t.id).length > 0 });
window.MCU_detailSlots = Object.assign(window.MCU_detailSlots || {}, { outside: outsideSlot });
