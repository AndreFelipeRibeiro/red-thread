// Explainers (Notion "A multiverse explainer guide", V6 Batch 16): the long
// reads on the Guides page. Design: Explorations "✅ Multiverse explainer ·
// approved"; App Screens "Explainer · The Multiverse, explained" (desktop
// 580:26465, phone 585:18027) and "Guides · with Explainers" (572:24438,
// 575:16841); library on the Design System's Guides & Up next page.
//
// - ExplainerPage: Back link, the hero (kicker, title, intro, Open the
//   Multiverse map, Share, the Earth index: posters on desktop, a list on
//   phones; an explainer about one character, Every Spider-Man, follows their
//   steps instead and indexes their titles by Earth), "In this explainer",
//   then the chapters. A chapter is made of
//   blocks (explainers-data.ts): paragraphs, the Era spine, a pull quote, an
//   aside, Earth entries, groups of Earth glimpses, the posters of Marvel
//   films outside the MCU, and the stops to start with. More explainers
//   closes the page when there is another explainer to show.
// - ExplainerTile: the Guides page's Explainers shelf (Explainer tile).
// - ExplainerPromo: the Explainer promo (B2), the Guides hero slot taken by an
//   explainer. Built, switched off (EXPLAINER_PROMO.on) until a few weeks
//   after Avengers: Doomsday (Andre, 2026-12-14).
//
// The words are the data file's, in the language on screen; Earth, era,
// turning point, title and character names come from the locales and the
// catalog, and every count is counted from the catalog. A title opens its
// details, a character their Character panel (app.tsx's handlers).
import React from 'react';
import { cn } from '@/lib/utils';
import { ChevronDownIcon, EyeOffIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Title } from '../types/catalog';
import {
  EXPLAINERS, EXPLAINER_PROMO, explainerById, type Explainer, type Loc, type EarthEntry, type EarthGlimpse,
  type GlimpseGroup, type OutsideFilm, type ExplainerBlock, type WhoCard, STUDIO_LINES, OUTSIDE_MCU, COMPLETE_GUIDE,
} from '@/data/explainers-data';
import type { ExplainerStop, ExplainerChapter } from '@/data/explainers-data';
import { TURN_YEARS } from '@/data/eras-data';
import { useSpoilers, SpoilerCard } from './spoilers';
import { realityText } from './title-details';
import { portraitURL } from './portraits';
import { EARTHS } from '@/data/earths-data';

const tr = (key: string, vars?: Record<string, unknown>) => window.MCU_I18N.tr(key, vars);
const loc = (l: Loc) => l[window.MCU_I18N.lang === 'pt-BR' ? 'pt-BR' : 'en'];
const FOCUS = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';
/** A poster that opens something lifts on hover, as the app's other cards
 *  do (Andre, 2026-12-14: "more clear hover states" on posters); the parent
 *  carries `group`. Still under Reduce motion, where only the shadow shows. */
const LIFT = 'transition-[translate,box-shadow] duration-200 ease-out group-hover:-translate-y-1 group-hover:shadow-card-hover group-focus-visible:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-focus-visible:translate-y-0 [:root.reduce-motion_&]:transition-none [:root.reduce-motion_&]:group-hover:translate-y-0 [:root.reduce-motion_&]:group-focus-visible:translate-y-0';

export type ExplainerHandlers = {
  /** A catalog title: its details. */
  onTitle: (id: string) => void;
  /** A character: their Character panel. */
  onChar: (id: string) => void;
  /** Open the Multiverse map (Connections). */
  onMap: () => void;
  /** Another explainer. */
  onExplainer: (id: string) => void;
  /** Back to the Guides page (the Back link's handler): where the complete
   *  guide banner leads until the guide has a page of its own. */
  onGuides?: () => void;
};

// ---- Counting from the catalog -------------------------------------------

const titleById = (id: string): Title | null => window.TITLES.find(t => t.id === id) || null;

/** An Earth entry or glimpse in the visitor's mode: its First watch name,
 *  blurb and KEY CHARACTERS until the titles it gives away are Seen. */
function useFirstItem<T extends EarthEntry | EarthGlimpse>(item: T): T {
  const sp = useSpoilers();
  if (sp.open(item.spoils)) return item;
  return { ...item, name: item.nameFirst || item.name, blurb: item.blurbFirst || item.blurb, chars: item.charsFirst || item.chars };
}
const earthOf = (t: Title) => t.reality || '616';
/** "62 films and shows", "2 shows", "1 film". */
function countLine(titles: Title[]) {
  const films = titles.filter(t => t.type === 'film').length;
  const shows = titles.length - films;
  if (films && shows) return tr('explainer.filmsShows', { n: titles.length });
  return films ? tr('explainer.films', { n: films }) : tr('explainer.shows', { n: shows });
}
const earthTitles = (earth: string) => window.TITLES.filter(t => earthOf(t) === earth);
/** An Earth's titles as this explainer counts them: every title on it, or,
 *  in an explainer about one character (Every Spider-Man), only theirs. */
const exTitles = (ex: Explainer, earth: string) => {
  const all = earthTitles(earth);
  return ex.subject ? all.filter(t => t.cast.includes(ex.subject!.char)) : all;
};
const charTitles = (id: string) => window.TITLES.filter(t => t.cast.includes(id));
/** An Earth's name: the locales' reality name, the Sacred Timeline's number. */
const earthName = (earth: string) => tr('reality.' + earth);

// ---- Small parts ----------------------------------------------------------

/** Rounded poster: the catalog poster, 8 px corners and a hairline edge (DS
 *  "Rounded poster", with its 1 px border inside). */
const ROUNDED = 'relative block overflow-hidden rounded-lg bg-muted after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-border [&>:first-child]:block [&>:first-child]:size-full [&>:first-child_img]:size-full [&>:first-child_img]:object-cover [&>:first-child_svg]:size-full';
function RoundedPoster({ id, className = '' }: { id: string; className?: string }) {
  const t = titleById(id);
  if (!t) return null;
  return <span className={cn(ROUNDED, 'aspect-[2/3]', className)}><window.PosterArt title={t}/></span>;
}
/** A poster that opens its title, named for screen readers. */
function PosterButton({ id, className = '', onTitle }: { id: string; className?: string; onTitle: (id: string) => void }) {
  const t = titleById(id);
  if (!t) return null;
  return (
    <button type="button" className={cn('ex-poster group flex-none cursor-pointer rounded-lg', FOCUS, className)} onClick={() => onTitle(id)}
      aria-label={tr('details.openTitle', { title: window.MCU_I18N.titleName(t) })} title={window.MCU_I18N.titleName(t)}>
      <RoundedPoster id={id} className={cn('w-full', LIFT)}/>
    </button>
  );
}

/** The Back link: ‹ Guides. */
export function BackLink({ label, onBack }: { label: string; onBack: () => void }) {
  return (
    <button type="button" className={cn('ex-back inline-flex cursor-pointer items-center gap-1 self-start rounded-sm py-1 text-label font-medium text-foreground hover:text-(--brand-text)', FOCUS)} onClick={onBack}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-(--brand)" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
      {label}
    </button>
  );
}

/** Character link: the portrait ringed in the character's color (Andre,
 *  2026-12-14: "characters should have their portraits in"), the name and
 *  their count; the initials stand in where there is no portrait. */
function CharLink({ id, onChar }: { id: string; onChar: (id: string) => void }) {
  const c = window.CHARACTERS[id];
  if (!c) return null;
  const name = window.MCU_I18N.charName(id);
  const media = window.MEDIA;
  const path = media && media.actors && media.actors[id];
  const url = path ? (window.mediaURL('a', id, media.profile_base + path) || null) : null;
  const count = countLine(charTitles(id));
  return (
    <button type="button" data-char={id} onClick={() => onChar(id)}
      className={cn('ex-char inline-flex h-[2.375rem] max-w-full min-w-0 cursor-pointer items-center gap-2 rounded-full border bg-card py-1 pr-3 pl-1 text-left text-label shadow-xs hover:bg-accent', FOCUS)}
      style={{ '--match-color': c.color } as React.CSSProperties}
      aria-label={tr('explainer.charAria', { name, count })}>
      <span className="flex size-7 flex-none items-center justify-center overflow-hidden rounded-full text-tag font-bold text-(--on-color) shadow-[0_0_0_2px_var(--match-color)] [&_img]:block [&_img]:size-full [&_img]:object-cover"
        style={{ background: c.color }} aria-hidden="true">
        <window.Portrait url={url} alt="" initials={c.initials}/>
      </span>
      <span className="truncate font-semibold text-foreground" aria-hidden="true">{name}</span>
      <span className="flex-none text-muted-foreground tabular-nums" aria-hidden="true">{count}</span>
    </button>
  );
}

/** A round picture from src/assets/portraits/ (Explorations "✅ 35 ·
 *  Spider-Man actor photos"): an Earth entry's is ringed in its Earth's
 *  color, a glimpse's isn't. Decorative: the heading beside it names who. */
function Face({ file, earth, className }: { file: string; earth?: string; className: string }) {
  return (
    <span className={cn('block flex-none overflow-hidden rounded-full bg-muted', earth && cn('border-2 border-current', realityText(earth)), className)} aria-hidden="true">
      <img src={portraitURL(file)} alt="" loading="lazy" className="block size-full object-cover"/>
    </span>
  );
}

// ---- Earth links -------------------------------------------------------------
//
// An Earth goes where search takes it (Batch 18): an Earth with a lane opens
// the Multiverse at that lane; one without opens the one title it's in
// (Earth-838: Doctor Strange in the Multiverse of Madness). Earths outside
// the MCU aren't in EARTHS and stay text (Notion "Explainers: make the Earths
// clickable"; Andre, 2026-12-17: "I just want the existing earth labels to
// be clickable").

type EarthDest = { go: (ev: React.MouseEvent<HTMLElement>) => void; aria: string };

/** The explainer and the section a link was pressed in, for the way back. */
function leaving(el: HTMLElement): { ex: string; at: string | null } | null {
  const ex = el.closest<HTMLElement>('[data-explainer]');
  if (!ex || !ex.dataset.explainer) return null;
  const at = el.closest<HTMLElement>('article[id], section[id]');
  return { ex: ex.dataset.explainer, at: at ? at.id : null };
}

/** Back from the Multiverse to the explainer, at the section the link was in:
 *  its page on Guides, then the section once it's drawn. */
function backTo(exId: string, at: string | null) {
  const open = (window as unknown as { MCU_openExplainer?: (id: string) => void }).MCU_openExplainer;
  if (!open) return;
  open(exId);
  if (!at) return;
  let tries = 0;
  const find = () => {
    const el = document.getElementById(at);
    if (!el) { if (tries++ < 40) setTimeout(find, 50); return; }
    el.scrollIntoView({ block: 'start' });
    const head = el.querySelector<HTMLElement>('h2, h3, h4') || el;
    if (!head.hasAttribute('tabindex')) head.setAttribute('tabindex', '-1');
    head.focus({ preventScroll: true });
    history.replaceState(history.state, '', '#' + at);
  };
  setTimeout(find, 50);
}

/** An Earth link that left for the Multiverse leaves a toast with the way
 *  back (Andre, 2026-12-17: "can we have a toast there that says 'Back to
 *  the explainer' […] It should link back to the section you came from
 *  too"), as leaving a guide from search does. */
function backToast(from: { ex: string; at: string | null }) {
  type Toast = { kind: string; head: string; sub?: string; icon: React.ReactNode; action: { label: string; aria?: string; run: () => void } };
  const show = (window as unknown as { MCU_showToast?: (t: Toast) => void }).MCU_showToast;
  const ex = explainerById(from.ex);
  if (!ex || !show) return;
  const name = loc(ex.title);
  show({
    kind: 'left-explainer',
    // The name on its own line, which wraps: "Left The Multiverse,
    // explained" in the head was cut at the toast's 460 px.
    head: tr('toast.leftExplainer'),
    sub: name,
    icon: <span className="block size-8 overflow-hidden rounded-md"><RoundedPoster id={ex.art[0]} className="w-8"/></span>,
    action: { label: tr('toast.backToExplainer'), aria: tr('toast.backToExplainerAria', { name }), run: () => backTo(from.ex, from.at) },
  });
}
function earthDest(id: string, onTitle: (id: string) => void, shown?: string): EarthDest | null {
  const e = EARTHS.find(x => x.id === id);
  if (!e) return null;
  const earth = shown || earthName(id);
  if (e.lane) {
    const go = window.MCU_searchGo as unknown as ((item: { kind: 'earth'; earth: typeof e }) => boolean) | undefined;
    return go ? {
      go: (ev) => { const from = leaving(ev.currentTarget); go({ kind: 'earth', earth: e }); if (from) backToast(from); },
      aria: tr('explainer.earthAria.lane', { earth }),
    } : null;
  }
  const own = e.screen ? titleById(e.screen.title)
    : window.TITLES.slice().sort((a, b) => a.chronOrder - b.chronOrder).find(t => (t.crossings || []).some(c => c.reality === id)) || null;
  return own ? { go: () => onTitle(own.id), aria: tr('explainer.earthAria.title', { earth, title: window.MCU_I18N.titleName(own) }) } : null;
}

/** The tap area grows to 32 px tall without moving the text (phones). */
const TAP = 'relative after:absolute after:inset-x-0 after:-inset-y-2 after:content-[""]';

const EARTH_LINK = 'ex-earth-link inline-flex max-w-full min-w-0 flex-none cursor-pointer rounded-sm text-left [&_.reality-name]:decoration-1 [&_.reality-name]:underline-offset-[3px] hover:[&_.reality-name]:underline';

/** An Earth's Reality tag, as before, now a link: the name underlines on
 *  hover, the focus ring is the app's. An Earth with nowhere to go stays a
 *  plain tag. */
function EarthTag({ earth, onTitle, className = '' }: { earth: string; onTitle: (id: string) => void; className?: string }) {
  const d = earthDest(earth, onTitle);
  const tag = <window.RealityTag reality={earth} always className={className}/>;
  if (!d) return tag;
  return (
    <button type="button" onClick={d.go} aria-label={d.aria} data-earth-link={earth}
      className={cn(EARTH_LINK, TAP, FOCUS)}>
      {tag}
    </button>
  );
}

/** Reading text with its Earths as links: the first mention of each MCU
 *  Earth by number ("Earth-838", "Terra-838") in the text; the words around
 *  it stay as they are. */
function withEarths(text: string, onTitle: (id: string) => void): React.ReactNode {
  const prefix = earthName('838').replace(/\d+$/, '');
  const hits = EARTHS.filter(e => e.number).flatMap(e => {
    const name = prefix + e.number;
    let at = text.indexOf(name);
    while (at >= 0 && /\d/.test(text.charAt(at + name.length))) at = text.indexOf(name, at + 1);
    const d = at >= 0 ? earthDest(e.id, onTitle, name) : null;
    return d ? [{ id: e.id, at, name, d }] : [];
  }).sort((a, b) => a.at - b.at);
  if (!hits.length) return text;
  const out: React.ReactNode[] = [];
  let i = 0;
  for (const x of hits) {
    out.push(text.slice(i, x.at));
    out.push(
      <button key={x.id} type="button" onClick={x.d.go} aria-label={x.d.aria} data-earth-link={x.id}
        className={cn('ex-earth-word inline cursor-pointer rounded-sm p-0 text-left text-inherit underline decoration-current/40 decoration-1 underline-offset-[3px] hover:decoration-current', FOCUS)}>
        {x.name}
      </button>,
    );
    i = x.at + x.name.length;
  }
  out.push(text.slice(i));
  return out;
}

const EYEBROW = 'm-0 text-caption font-semibold tracking-[.04em] text-muted-foreground uppercase';
/** The reading text, in the intro's gray rather than black (Andre,
 *  2026-12-15: "a dark grey as opposed to the current black"). */
const READ = 'm-0 text-read text-muted-foreground';
const CHAPTER_TITLE = 'm-0 font-display text-chapter font-normal text-foreground';
/** Phones: the running text ends 24 px in from the page's edge (Andre,
 *  2026-12-15, on the Every Spider-Man board: headlines and body "getting
 *  too close to the right edge"): the title, the intro, chapter titles and
 *  chapter paragraphs. Entries, cards and the pull quote keep their own. */
const PHONE_INSET = 'pr-6';

// ---- The Era spine ---------------------------------------------------------

// Where each era starts along the desktop spine, out of 1120 (the board's
// Era spine, Device = Desktop): five equal eras, The Multiverse twice as
// wide and more, then After Secret Wars.
const ERA_X = [0, 128, 256, 384, 512, 640, 960, 1120];
const pct = (x: number) => (x / 1120 * 100) + '%';
// The Sagas' bars by release year, 2008 to 2030 across the width.
const SAGA_SPAN: [number, number][] = [[2008, 2019], [2021, 2027], [2028, 2030]];
const sagaX = (y: number) => (y - 2008) / (2030 - 2008) * 100;
const BRANCH_ROW = 30;
const NODE = 'absolute size-[9px] rounded-full border-2 border-foreground bg-background';

function Branch({ earth, small }: { earth: string; small?: boolean }) {
  const w = small ? 30 : 54, h = small ? 14 : 16, r = small ? 14 : 16;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" className={cn('flex-none', realityText(earth))} aria-hidden="true">
      <path d={`M1 0 C 1 ${r * 0.66} ${r / 3} ${r - 1} ${r} ${h - 1} L ${w} ${h - 1}`} stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

function EraSpine({ ex, phone }: { ex: Explainer; phone: boolean }) {
  const E = window.MCU_storyEras;
  const eras = E.eras.map((_, i) => ({ name: E.name(i), years: E.years(i) }));
  const turns = TURN_YEARS.map((year, i) => (i ? tr('era.turnLabel', { name: tr('era.turn.' + i), year }) : ''));
  // First watch: a note that gives a title away reads its noteFirst.
  const sp = useSpoilers();
  const notes = ex.spineNotes.map(n => ({ ...n, note: sp.pick(n.note, n.noteFirst, n.spoils) }));
  const branches = notes.filter(n => n.earth !== '616');
  const home = notes.find(n => n.earth === '616');
  const sagas = ex.sagas.map(loc);
  const label = tr('explainer.spineAria');
  if (phone) {
    // Phones (Device = Phone): one column, the spine down the left; the
    // Earths branch off where the multiverse opens.
    return (
      <figure className="ex-spine relative m-0 flex flex-col gap-0 py-2" aria-label={label}>
        {/* One rhythm (Andre, 2026-12-14: "some items feel spaced out, some
            quite close"): every era and every turning point is a row of the
            same height, and each branch a shorter row of its own. */}
        <div className="relative flex flex-col pl-7">
          <span className="absolute top-4 bottom-4 left-2 w-0.5 -translate-x-1/2 bg-foreground" aria-hidden="true"/>
          {eras.map((e, i) => (
            <React.Fragment key={i}>
              {i > 0 && (
                <div className="relative flex min-h-9 items-center text-caption text-muted-foreground">
                  <span className={cn(NODE, 'top-1/2 -left-[24.5px] -translate-y-1/2')} aria-hidden="true"/>
                  {turns[i]}
                </div>
              )}
              {i === 5 && (
                <ul className="m-0 -ml-5 flex list-none flex-col p-0 pb-1">
                  {branches.map(b => (
                    <li key={b.earth} className="flex min-h-7 items-end gap-1.5">
                      <Branch earth={b.visited ? 'visited' : b.earth} small/>
                      <SpineEarth ex={ex} earth={b.earth} className="text-caption"/>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex min-h-9 items-center gap-2">
                <span className="text-label font-semibold text-foreground">{e.name}</span>
                <span className="text-caption text-muted-foreground">{e.years}</span>
              </div>
            </React.Fragment>
          ))}
        </div>
        <p className="m-0 mt-8 text-caption text-muted-foreground">{tr('explainer.sagas')}</p>
        <ul className="m-0 mt-3 flex list-none flex-col gap-2.5 p-0">
          {sagas.map((s, i) => (
            <li key={i} className="flex items-center gap-3.5 text-caption text-foreground">
              <span className="h-1 w-3.5 flex-none rounded-full bg-(--border-strong)" aria-hidden="true"/>{s}
            </li>
          ))}
        </ul>
      </figure>
    );
  }
  // Desktop (Device = Desktop): the eras along one line, the turning points
  // above it (alternating heights), the Earths branching down from The
  // multiverse opens, and the Sagas under it all.
  const trunkX = pct(ERA_X[5]);
  const trunkTop = 70, branchTop = 143;
  const trunkH = branchTop + (branches.length - 1) * BRANCH_ROW + 16 - trunkTop - 4;
  return (
    <figure className="ex-spine relative m-0 h-[29rem] min-w-[60rem]" aria-label={label}>
      {/* The line: the Sacred Timeline, then the stretch ahead. */}
      <span className="absolute top-16 left-0 h-0.5 w-full -translate-y-1/2 bg-foreground" aria-hidden="true"/>
      <span className="absolute top-16 -left-[3px] size-1.5 -translate-y-1/2 rounded-full bg-foreground" aria-hidden="true"/>
      {eras.map((e, i) => (
        <div key={i} className="absolute top-[4.75rem] flex flex-col" style={{ left: i ? `calc(${pct(ERA_X[i])} + 10px)` : 0 }}>
          <span className="text-label font-semibold whitespace-nowrap text-foreground">{e.name}</span>
          <span className="text-caption whitespace-nowrap text-muted-foreground">{e.years}</span>
        </div>
      ))}
      {turns.map((t, i) => {
        if (!i) return null;
        const high = i % 2 === 1;
        return (
          <React.Fragment key={i}>
            <span className={cn('absolute -translate-x-1/2 text-caption font-semibold whitespace-nowrap text-foreground', high ? 'top-0' : 'top-[26px]')}
              style={{ left: `clamp(5.5rem, ${pct(ERA_X[i])}, calc(100% - 3.5rem))` }}>{t}</span>
            <span className={cn('absolute w-px bg-(--border-strong)', high ? 'top-5 h-[38px]' : 'top-[46px] h-3')} style={{ left: pct(ERA_X[i]) }} aria-hidden="true"/>
            <span className={cn(NODE, 'top-[60px] -translate-x-1/2')} style={{ left: pct(ERA_X[i]) }} aria-hidden="true"/>
          </React.Fragment>
        );
      })}
      {home && (
        <div className="absolute top-[134px] left-0 flex flex-col gap-2">
          <span className="flex"><SpineEarth ex={ex} earth="616" className="text-caption"/></span>
          <span className="text-caption text-muted-foreground">{loc(home.note)}</span>
        </div>
      )}
      {/* The trunk down from The multiverse opens, and a branch to each Earth. */}
      <span className="absolute w-[1.5px] bg-(--border-strong)" style={{ left: trunkX, top: trunkTop, height: trunkH }} aria-hidden="true"/>
      <ul className="absolute right-0 m-0 flex list-none flex-col p-0" style={{ left: trunkX, top: branchTop }}>
        {branches.map(b => (
          <li key={b.earth} className="flex h-[30px] items-start gap-1.5">
            <Branch earth={b.visited ? 'visited' : b.earth}/>
            <span className="mt-[7px] flex min-w-0 items-center gap-2.5">
              <SpineEarth ex={ex} earth={b.earth} className="text-caption"/>
              <span className="truncate text-caption text-muted-foreground">{loc(b.note)}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="absolute top-[404px] left-0 m-0 text-caption text-muted-foreground">{tr('explainer.sagas')}</p>
      {sagas.map((s, i) => {
        const [a, b] = SAGA_SPAN[i];
        const last = i === sagas.length - 1;
        return (
          <React.Fragment key={i}>
            <span className="absolute top-[430px] h-1 rounded-full bg-(--border-strong)" style={{ left: sagaX(a) + '%', width: (sagaX(b) - sagaX(a)) + '%' }} aria-hidden="true"/>
            {/* Kept to its bar's width, so neighbors never run together on a
                narrower screen: a long name wraps under itself instead. */}
            <span className={cn('ex-saga absolute top-[442px] pr-3 text-caption font-semibold text-foreground', last && 'right-0 pr-0 text-right')}
              style={last ? { width: (sagaX(b) - sagaX(a) + 4) + '%' } : { left: sagaX(a) + '%', width: (sagaX(b) - sagaX(a)) + '%' }}>{s}</span>
          </React.Fragment>
        );
      })}
    </figure>
  );
}

// ---- Earths ----------------------------------------------------------------

function EntryHead({ ex, earth, name, onTitle }: { ex: Explainer; earth: string; name: string; onTitle: (id: string) => void }) {
  return (
    <>
      <span className="flex items-center gap-2">
        <EarthTag earth={earth} onTitle={onTitle} className="text-caption"/>
        <span className="text-caption text-muted-foreground tabular-nums">{countLine(exTitles(ex, earth))}</span>
      </span>
      <h3 className="m-0 text-title font-semibold text-foreground">{name}</h3>
    </>
  );
}

function EarthEntryBlock({ ex, e: full, phone, h }: { ex: Explainer; e: EarthEntry; phone: boolean; h: ExplainerHandlers }) {
  const e = useFirstItem(full);
  const head = (
    <>
      <EntryHead ex={ex} earth={e.earth} name={e.name ? loc(e.name) : earthName(e.earth)} onTitle={h.onTitle}/>
      <p className="m-0 text-caption text-muted-foreground">{loc(e.studio)}</p>
      {e.films && <p className="ex-entry-films m-0 text-caption text-muted-foreground">{loc(e.films)}</p>}
      {e.portraitNote && <p className="ex-entry-pictured m-0 text-caption text-muted-foreground">{loc(e.portraitNote)}</p>}
    </>
  );
  return (
    <article id={'ex-earth-' + e.earth} className={cn('ex-entry flex scroll-mt-6 border-t', phone ? 'flex-col gap-5 py-8' : 'items-start gap-8 py-10')}>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {e.portrait ? (
          <div className={cn('ex-entry-who flex items-center', phone ? 'gap-3.5' : 'gap-4.5')}>
            <Face file={e.portrait} earth={e.earth} className={phone ? 'size-18' : 'size-22'}/>
            <div className="flex min-w-0 flex-1 flex-col gap-2">{head}</div>
          </div>
        ) : head}
        <p className={READ}>{withEarths(loc(e.blurb), h.onTitle)}</p>
        <div className="flex flex-col gap-2.5 pt-3">
          <h4 className={EYEBROW}>{tr('explainer.keyChars')}</h4>
          {e.chars
            ? <div className="flex flex-wrap gap-2">{e.chars.map(id => <CharLink key={id} id={id} onChar={h.onChar}/>)}</div>
            : e.note && <p className="m-0 text-body text-muted-foreground">{loc(e.note)}</p>}
        </div>
      </div>
      <div className={cn('flex flex-none gap-2', phone ? '' : 'w-[15.5rem]')}>
        {e.posters.map(id => <PosterButton key={id} id={id} onTitle={h.onTitle} className={phone ? 'w-16' : 'w-[4.75rem]'}/>)}
      </div>
    </article>
  );
}

const HOW_KEY: Record<string, string> = { visited: 'explainer.how.visited', visitors: 'explainer.how.visitors', screen: 'explainer.how.screen', outside: 'explainer.how.outside' };
function Glimpse({ g: full, phone, h }: { g: EarthGlimpse; phone: boolean; h: ExplainerHandlers }) {
  const g = useFirstItem(full);
  const seen = g.seenIn ? titleById(g.seenIn) : null;
  const name = g.name ? loc(g.name) : g.earth ? earthName(g.earth) : '';
  const head = (
    <>
      <p className={EYEBROW}>{tr(HOW_KEY[g.how])}</p>
      <h4 className="m-0 text-heading font-semibold text-foreground">{name}</h4>
    </>
  );
  return (
    <article id={g.earth ? 'ex-glimpse-' + g.earth : undefined} className="ex-glimpse flex min-w-0 scroll-mt-6 flex-col gap-2 rounded-[10px] bg-muted p-4">
      {g.portrait ? (
        <div className="ex-glimpse-who flex items-center gap-3">
          <Face file={g.portrait} className={phone ? 'size-14' : 'size-16'}/>
          <div className="flex min-w-0 flex-1 flex-col gap-1">{head}</div>
        </div>
      ) : head}
      <p className="m-0 text-body text-muted-foreground">{withEarths(loc(g.blurb), h.onTitle)}</p>
      {g.chars && <div className="flex flex-wrap gap-2">{g.chars.map(id => <CharLink key={id} id={id} onChar={h.onChar}/>)}</div>}
      {seen && (
        <button type="button" className={cn('ex-seen group mt-auto flex cursor-pointer items-center gap-2.5 rounded-md pt-1 text-left', FOCUS)} onClick={() => h.onTitle(seen.id)}>
          <RoundedPoster id={seen.id} className={cn('w-7 flex-none', LIFT)}/>
          <span className="flex min-w-0 flex-col">
            <span className="text-caption text-muted-foreground">{tr('explainer.seenIn')}</span>
            <span className="text-caption font-semibold text-foreground group-hover:text-(--brand-text)">{window.MCU_I18N.titleName(seen)}{g.seenNote ? ' ' + loc(g.seenNote) : ''}</span>
          </span>
        </button>
      )}
    </article>
  );
}

function GlimpseGroups({ groups, phone, h }: { groups: GlimpseGroup[]; phone: boolean; h: ExplainerHandlers }) {
  const sp = useSpoilers();
  return (
    <>
      {groups.map((gr, i) => {
        // A group whose subject is the spoiler shows only its First watch
        // heading and line, without its items, until its titles are Seen.
        const first = !sp.open(gr.spoils);
        return (
          <section key={i} className={cn('flex scroll-mt-6 flex-col gap-3', phone ? 'pt-6' : 'pt-8')} data-first={first || undefined}
            id={gr.items.some(g => g.earth) ? 'ex-group-' + gr.items.find(g => g.earth)!.earth : undefined}
            data-group-earths={gr.items.map(g => g.earth).filter(Boolean).join(' ') || undefined}>
            <h3 className="m-0 text-heading font-semibold text-foreground">{loc(first && gr.titleFirst ? gr.titleFirst : gr.title)}</h3>
            <p className="m-0 text-body text-muted-foreground">{loc(first && gr.subFirst ? gr.subFirst : gr.sub)}</p>
            {!first && (
              <div className={cn('grid gap-6', phone ? 'grid-cols-1 gap-3' : 'grid-cols-2')}>
                {gr.items.map((g, j) => <Glimpse key={j} g={g} phone={phone} h={h}/>)}
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}

/** Marvel films outside the MCU (Explorations 🚧 33, Round 5): a count line,
 *  then one row per studio line this explainer names, each with a strip of
 *  up to six posters. One row opens at a time, to its poster grid. TMDB's
 *  posters, not links (they aren't in the catalog). */
function OutsideRows({ films, lines: lineWord, phone }: { films: OutsideFilm[]; lines?: 'studio' | 'sony'; phone: boolean }) {
  const base = window.MEDIA ? window.MEDIA.poster_base : '';
  const lines = STUDIO_LINES.map(l => ({ ...l, films: films.filter(f => f.line === l.id) })).filter(l => l.films.length);
  const [open, setOpen] = React.useState<string | null>(null);
  const series = films.filter(f => f.kind === 'series').length;
  const works = series ? tr('explainer.filmsSeries', { n: films.length }) : tr('explainer.films', { n: films.length });
  const count = tr(lineWord === 'sony' ? 'explainer.outsideSonyLines' : 'explainer.outsideLines', { n: lines.length }) + ' · ' + works;
  return (
    <section className={cn('flex flex-col', phone ? 'mt-4' : 'mt-6')} aria-labelledby="ex-outside">
      <h3 id="ex-outside" className={cn(EYEBROW, 'border-b border-border pb-3')}>{count}</h3>
      {lines.map(l => {
        const isOpen = open === l.id;
        const n = l.films.length;
        // "6 films and 1 series" when a line mixes them (🚧 33, Round 5).
        const nSeries = l.films.filter(f => f.kind === 'series').length;
        const works = l.animated ? tr('explainer.animatedFilms', { n })
          : nSeries === n ? tr('explainer.seriesCount', { n })
          : nSeries ? tr('explainer.filmsAndSeries', { films: tr('explainer.films', { n: n - nSeries }), series: tr('explainer.seriesCount', { n: nSeries }) })
          : tr('explainer.films', { n });
        const meta = works + ' · ' + loc(l.studio);
        const text = (
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-heading font-semibold text-foreground">{loc(l.name)}</span>
            <span className="text-label text-muted-foreground">{meta}</span>
          </span>
        );
        const chevron = <ChevronDownIcon aria-hidden="true" className={cn('size-5 flex-none text-muted-foreground transition-transform motion-reduce:transition-none', isOpen && 'rotate-180')}/>;
        const strip = !isOpen && (
          <span className="flex items-center gap-1" aria-hidden="true">
            {/* +N before the thumbnails, so the posters line up on the right. */}
            {n > 6 && <span className="pr-0.5 text-caption text-muted-foreground tabular-nums">+{n - 6}</span>}
            {l.films.slice(0, 6).map(f => (
              <span key={f.id} className={cn('relative block flex-none overflow-hidden rounded-xs bg-muted after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-border', phone ? 'h-[45px] w-[30px]' : 'h-12 w-8')}>
                <img src={base + f.poster} alt="" loading="lazy" className="block size-full object-cover"/>
              </span>
            ))}
          </span>
        );
        return (
          <div key={l.id} className="ex-outside-line border-b border-border" data-line={l.id} data-count={n} data-open={isOpen || undefined}>
            <button type="button" aria-expanded={isOpen} aria-controls={'ex-outside-' + l.id} onClick={() => setOpen(isOpen ? null : l.id)}
              className={cn('ex-outside-row flex w-full cursor-pointer text-left', phone ? 'flex-col items-start gap-2.5 py-3.5' : 'items-center gap-4 py-4', FOCUS)}>
              {phone ? <span className="flex w-full items-center gap-3">{text}{chevron}</span> : <>{text}{strip}{chevron}</>}
              {phone && strip}
            </button>
            {isOpen && (
              <ul id={'ex-outside-' + l.id} aria-label={loc(l.name)} className={cn('m-0 grid list-none gap-y-6 p-0 pt-2 pb-6', phone ? 'grid-cols-3 gap-x-[17px]' : 'grid-cols-4 gap-x-4')}>
                {l.films.map(f => (
                  <li key={f.id} className="ex-outside flex min-w-0 flex-col gap-2" data-film={f.id}>
                    <span className={cn(ROUNDED, 'aspect-[2/3] w-full')}>
                      <img src={base + f.poster} alt="" loading="lazy"/>
                    </span>
                    <span className="flex flex-col">
                      <span className="text-caption font-semibold text-foreground">{loc(f.name)}</span>
                      <span className="text-caption text-muted-foreground">{f.studio} · {f.year}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </section>
  );
}

/** The complete guide banner, the "see all" after the rows (🚧 33, Round 5;
 *  library "Part · Marvel on screen banner"). Switched off with
 *  COMPLETE_GUIDE.on until the complete guide page ships. */
// "Open the guide" opens the Guides page until the complete guide has a page
// of its own (Andre, 2026-12-17: "Open Guides page"); the guide's build
// points it at window.MCU_openGuide(COMPLETE_GUIDE.id).
function GuideBanner({ phone, onGuides }: { phone: boolean; onGuides?: () => void }) {
  const base = window.MEDIA ? window.MEDIA.poster_base : '';
  const poster = (id: string) => COMPLETE_GUIDE.morePosters[id] || (OUTSIDE_MCU.find(f => f.id === id) || { poster: '' }).poster;
  const mcu = window.TITLES.length;
  const ids = phone ? COMPLETE_GUIDE.phonePosters : COMPLETE_GUIDE.posters;
  return (
    <aside className={cn('ex-guide-banner flex flex-col rounded-[14px] bg-muted', phone ? 'mt-6 gap-5 p-5' : 'mt-8 gap-7 p-8')} aria-labelledby="ex-guide-banner">
      <span className="flex gap-2" aria-hidden="true">
        {ids.map(id => (
          <span key={id} className={cn(ROUNDED, 'aspect-[2/3] min-w-0 flex-1', phone ? 'max-w-[73px]' : 'max-w-24')}>
            <img src={base + poster(id)} alt="" loading="lazy"/>
          </span>
        ))}
      </span>
      <span className="flex flex-col items-start gap-3">
        <span className="text-label font-semibold tracking-[0.5px] text-(--brand-text) uppercase">{tr('explainer.guideKicker', { n: mcu + COMPLETE_GUIDE.outside })}</span>
        <h3 id="ex-guide-banner" className={cn('m-0 font-display text-banner font-normal text-pretty text-foreground')}>{tr('explainer.guideTitle')}</h3>
        <p className="m-0 text-body text-muted-foreground">{tr('explainer.guideBlurb', { mcu, outside: COMPLETE_GUIDE.outside, lines: COMPLETE_GUIDE.lines })}</p>
        <Button size="lg" className="mt-1" onClick={() => onGuides && onGuides()}>{tr('explainer.guideOpen')}</Button>
      </span>
    </aside>
  );
}

function Stops({ stops, h }: { stops: ExplainerStop[]; h: ExplainerHandlers }) {
  const sp = useSpoilers();
  return (
    <ol className="-mx-2 mt-2 mb-0 flex list-none flex-col gap-1 p-0">
      {stops.map((s, i) => {
        const t = titleById(s.title);
        if (!t) return null;
        return (
          <li key={s.title}>
            <button type="button" onClick={() => h.onTitle(t.id)} data-title={t.id}
              className={cn('ex-stop flex w-full cursor-pointer items-start gap-2 rounded-lg px-2 py-2.5 text-left hover:bg-accent', FOCUS)}>
              <span className="w-[1ch] flex-none pt-0.5 text-label font-semibold text-muted-foreground tabular-nums">{i + 1}</span>
              <span className="relative block h-12 w-8 flex-[0_0_32px] overflow-hidden rounded-xs bg-muted [&>:first-child]:block [&>:first-child]:size-full [&>:first-child_img]:size-full [&>:first-child_img]:object-cover [&>:first-child_svg]:size-full">
                <window.PosterArt title={t}/>
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-body leading-[1.3] font-semibold text-foreground">{window.MCU_I18N.titleName(t)}</span>
                <span className="flex min-w-0 items-center gap-1.5 text-label text-muted-foreground tabular-nums"><window.TitleMetaLine title={t}/></span>
                <span className="mt-0.5 text-label leading-[1.4] text-foreground">{loc(sp.pick(s.why, s.whyFirst, s.spoils))}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** A chapter in First watch, until its titles are Seen: its spoiler-free
 *  summary stands where its paragraphs were (one paragraph, at the first
 *  one's place) and its First watch heading, where it has one. Nothing is
 *  folded (Andre, 2026-12-16: "Swap to safe wording"). */
function chapterBlocks(c: ExplainerChapter, open: boolean): ExplainerBlock[] {
  if (open || !c.summaryFirst) return c.blocks;
  const out: ExplainerBlock[] = [];
  let placed = false;
  for (const b of c.blocks) {
    if ('p' in b) { if (!placed) { out.push({ p: c.summaryFirst }); placed = true; } }
    else out.push(b);
  }
  return out;
}
const chapterTitle = (c: ExplainerChapter, open: boolean) => loc(!open && c.titleFirst ? c.titleFirst : c.title);

/** Every title the page gives away (the hero's intro, the chapters, the
 *  stops): what its Spoilers card names. The dek and promo live elsewhere. */
const pageSpoils = (ex: Explainer): string[] => {
  const all = [...ex.introSpoils];
  for (const c of ex.chapters) {
    all.push(...(c.spoils || []));
    for (const b of c.blocks) if ('stops' in b) for (const st of b.stops) all.push(...st.spoils);
  }
  return [...new Set(all)];
};

function Block({ b, ex, phone, h }: { b: ExplainerBlock; ex: Explainer; phone: boolean; h: ExplainerHandlers }) {
  const sp = useSpoilers();
  if ('p' in b) return <p className={cn(READ, phone && PHONE_INSET)}>{withEarths(loc(b.p), h.onTitle)}</p>;
  if ('spine' in b) {
    return (
      <div className={cn('ex-figure', phone ? 'my-6 py-2' : 'relative left-1/2 mt-16 mb-10 w-[min(70rem,calc(100vw-2*var(--grid-margin)))] -translate-x-1/2 overflow-x-auto pt-6 pb-2')}>
        <EraSpine ex={ex} phone={phone}/>
      </div>
    );
  }
  if ('quote' in b) {
    return (
      <blockquote className={cn('ex-quote m-0 border-l-2 border-(--brand)', phone ? 'my-6 mr-6 py-1.5 pl-5' : 'my-10 max-w-[34rem] py-2 pl-7')}>
        <p className="m-0 font-display text-pullquote text-foreground italic">{loc(sp.pick(b.quote, b.quoteFirst, b.spoils))}</p>
      </blockquote>
    );
  }
  if ('aside' in b) {
    return (
      <aside className={cn('ex-aside flex flex-col gap-1.5 rounded-[14px] bg-muted', phone ? 'mt-2 p-4' : 'mt-8 px-6 py-5')}>
        <h3 className="m-0 text-label font-semibold text-foreground">{loc(sp.pick(b.aside.title, b.aside.titleFirst, b.spoils))}</h3>
        {/* On phones the aside's lines open up to the reading text's (Andre, 2026-12-15). */}
        <p className={cn('m-0 text-body text-muted-foreground', phone && 'leading-[var(--lh-read)]')}>{withEarths(loc(sp.pick(b.aside.body, b.aside.bodyFirst, b.spoils)), h.onTitle)}</p>
      </aside>
    );
  }
  if ('entries' in b) return <div className={cn('flex flex-col', phone ? 'mt-3' : 'mt-4')}>{b.entries.map(e => <EarthEntryBlock key={e.earth} ex={ex} e={e} phone={phone} h={h}/>)}</div>;
  if ('groups' in b) return <GlimpseGroups groups={b.groups} phone={phone} h={h}/>;
  if ('outside' in b) return <><OutsideRows films={b.outside} lines={b.lines} phone={phone}/>{COMPLETE_GUIDE.on && <GuideBanner phone={phone} onGuides={h.onGuides}/>}</>;
  if ('stops' in b) return <Stops stops={b.stops} h={h}/>;
  return null;
}

// ---- The page --------------------------------------------------------------

const goEarth = (earth: string) => {
  const el = document.getElementById('ex-earth-' + earth);
  if (el) el.scrollIntoView({ behavior: window.MCU_MOTION && window.MCU_MOTION.reduced() ? 'auto' : 'smooth', block: 'start' });
};

/** The hero's index in an explainer about one character (Every Spider-Man,
 *  the approved Option C): all their films and shows, grouped by Earth, each
 *  group named by its Reality tag and count. A poster opens its title; the
 *  name goes to the Earth's entry. Desktop keeps one row, the posters 88 px
 *  wide and smaller when the row doesn't fit (65 px at 900, the board's
 *  "C1"); phones scroll the row sideways, 64 px posters, out to the screen's
 *  edge. */
function TitleIndex({ ex, phone, h }: { ex: Explainer; phone: boolean; h: ExplainerHandlers }) {
  const groups = ex.index.map(it => ({ earth: it.earth, titles: exTitles(ex, it.earth) })).filter(g => g.titles.length);
  const n = groups.reduce((a, g) => a + g.titles.length, 0);
  // Desktop: every gap is fixed (8 between posters, 32 between Earths), the
  // posters share what's left of the content width, up to 88 px.
  const fixed = (n - groups.length) * 8 + (groups.length - 1) * 32;
  const style = phone ? undefined : { '--ex-pw': `min(5.5rem, calc((min(100cqw, var(--content-max)) - ${fixed}px) / ${n}))` } as React.CSSProperties;
  return (
    <section className={cn('ex-index flex flex-col', phone ? 'gap-2.5 pt-2' : 'gap-3 pt-4')} aria-labelledby="ex-index-title">
      <h2 id="ex-index-title" className="m-0 text-label font-semibold text-muted-foreground">{tr('explainer.indexTitle', { earths: tr('explainer.earthsWord.' + groups.length), n })}</h2>
      <ul style={style} className={cn('m-0 flex list-none p-0',
        phone ? '-mr-4 gap-5 overflow-x-auto pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden' : 'gap-8')}>
        {groups.map(g => {
          const count = countLine(g.titles);
          return (
            <li key={g.earth} className="ex-index-group flex flex-none flex-col gap-1.5">
              <div className={cn('flex', phone ? 'gap-1.5' : 'gap-2')}>
                {g.titles.map(t => <PosterButton key={t.id} id={t.id} onTitle={h.onTitle} className={phone ? 'w-16' : 'w-(--ex-pw)'}/>)}
              </div>
              <button type="button" onClick={() => goEarth(g.earth)} aria-label={tr('explainer.indexAria', { name: earthName(g.earth), count })}
                className={cn('ex-index-item group mt-1 flex cursor-pointer flex-col items-start gap-1.5 self-start rounded-sm text-left', FOCUS)}>
                <window.RealityTag reality={g.earth} always className="text-caption"/>
                <span className="text-caption text-muted-foreground tabular-nums group-hover:text-foreground" aria-hidden="true">{count}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** The chapter that tells an Earth's story: its entry or its glimpse; -1
 *  when the page has neither. */
const earthChapter = (ex: Explainer, earth: string) => ex.chapters.findIndex(c => c.blocks.some(b =>
  ('entries' in b && b.entries.some(e => e.earth === earth)) || ('groups' in b && b.groups.some(g => g.items.some(i => i.earth === earth)))));

/** An Earth's place on the page: its entry or glimpse; in First watch, when
 *  its group keeps to its heading, the group, and when the chapter keeps to
 *  its summary, the chapter (so the spoiler stays hidden). */
function earthPlace(ex: Explainer, earth: string): HTMLElement | null {
  return document.getElementById('ex-earth-' + earth) || document.getElementById('ex-glimpse-' + earth)
    || document.querySelector<HTMLElement>(`[data-group-earths~="${earth}"]`) || document.getElementById('ex-ch-' + (earthChapter(ex, earth) + 1));
}

/** Where a who's-who card goes: the person's Earth entry or glimpse, or, when
 *  First watch keeps the chapter to its summary, the chapter. */
function goWho(ex: Explainer, earth: string) {
  const el = earthPlace(ex, earth);
  if (el) el.scrollIntoView({ behavior: window.MCU_MOTION && window.MCU_MOTION.reduced() ? 'auto' : 'smooth', block: 'start' });
}

/** A spine Earth's trip down the page (Andre, 2026-12-17: "Maybe these
 *  should just link down the page as opposed to the Canvas view, that felt a
 *  bit disorienting"): a smooth scroll to its place, the focus on that
 *  place's heading, its address in the URL's hash. */
function goEarthOnPage(ex: Explainer, earth: string) {
  const el = earthPlace(ex, earth);
  if (!el) return;
  el.scrollIntoView({ behavior: window.MCU_MOTION && window.MCU_MOTION.reduced() ? 'auto' : 'smooth', block: 'start' });
  const head = el.querySelector<HTMLElement>('h2, h3, h4') || el;
  if (!head.hasAttribute('tabindex')) head.setAttribute('tabindex', '-1');
  head.focus({ preventScroll: true });
  if (el.id) history.replaceState(history.state, '', '#' + el.id);
}

/** An Earth on the spine: its Reality tag as a link down the page to its
 *  entry or glimpse. An Earth the page has no entry for stays a plain tag. */
function SpineEarth({ ex, earth, className = '' }: { ex: Explainer; earth: string; className?: string }) {
  const tag = <window.RealityTag reality={earth} always className={className}/>;
  if (earthChapter(ex, earth) < 0) return tag;
  return (
    <button type="button" onClick={() => goEarthOnPage(ex, earth)} aria-label={tr('explainer.earthAria.page', { earth: earthName(earth) })} data-earth-link={earth}
      className={cn(EARTH_LINK, TAP, FOCUS)}>
      {tag}
    </button>
  );
}

/** The line under a who's-who name: the Earth's Reality tag, and for an
 *  animated Peter that the picture is art and the name is a voice; a visitor
 *  names their Earth in plain text. */
function WhoLine({ c }: { c: WhoCard }) {
  if (c.role === 'visitor') return <span className="text-caption text-muted-foreground">{tr('explainer.who.visitor', { earth: earthName(c.earth) })}</span>;
  return (
    <>
      <window.RealityTag reality={c.earth} always className="text-caption"/>
      {c.role === 'voice' && <span className="text-caption text-muted-foreground">{tr('explainer.who.voice')}</span>}
    </>
  );
}

/** The hero's who's who (Explorations "✅ 35 · Spider-Man actor photos",
 *  the approved board, 2026-12-17): a card per person, 160 px on desktop,
 *  124 px in a sideways strip on phones. Each goes to its Earth entry or
 *  glimpse. First watch leaves out the cards that spoil an unseen title and
 *  says so in a card of its own. */
function WhoStrip({ ex, phone }: { ex: Explainer; phone: boolean }) {
  const sp = useSpoilers();
  const who = ex.who;
  if (!who) return null;
  const shown = who.cards.filter(c => sp.open(c.spoils));
  const held = shown.length < who.cards.length ? who.held : undefined;
  const width = phone ? 'w-31' : 'w-40';
  return (
    <section className="ex-who flex flex-col gap-3" aria-labelledby="ex-who-title">
      <h2 id="ex-who-title" className={EYEBROW}>{loc(held && who.titleFirst ? who.titleFirst : who.title)}</h2>
      <ul className={cn('m-0 flex list-none items-start p-0',
        phone ? '-mr-4 gap-3 overflow-x-auto pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden' : 'gap-4')}>
        {shown.map(c => (
          <li key={c.earth} className={cn('ex-who-card flex-none', width)} data-earth={c.earth}>
            <button type="button" onClick={() => goWho(ex, c.earth)}
              className={cn('group flex w-full cursor-pointer flex-col items-start gap-1.5 rounded-lg text-left', FOCUS)}>
              <span className={cn(ROUNDED, 'mb-0.5 aspect-[4/5] w-full', LIFT)}><img src={portraitURL(c.card)} alt="" loading="lazy"/></span>
              <span className="text-body font-semibold text-foreground group-hover:text-(--brand-text)">{c.name}</span>
              <WhoLine c={c}/>
            </button>
          </li>
        ))}
        {held && (
          <li className={cn('ex-who-held flex flex-none flex-col items-start gap-1.5', width)}>
            <span className="mb-0.5 flex aspect-[4/5] w-full flex-col justify-center gap-2.5 rounded-lg bg-muted px-3.5">
              <EyeOffIcon className="size-6 text-muted-foreground" aria-hidden="true"/>
              <span className="text-caption text-muted-foreground">{loc(held.body)}</span>
            </span>
            <span className="text-body font-semibold text-foreground">{loc(held.name)}</span>
            <span className="text-caption text-muted-foreground">{loc(held.note)}</span>
          </li>
        )}
      </ul>
    </section>
  );
}

/** The hero's Earth index: desktop, a row of posters; phones, a list. Each
 *  goes to its Earth entry. */
function EarthIndex({ ex, phone }: { ex: Explainer; phone: boolean }) {
  const total = window.TITLES.length;
  const go = goEarth;
  const words = tr('explainer.earthsWord.' + ex.index.length);
  return (
    <section className={cn('ex-index flex flex-col', phone ? 'gap-2.5 pt-2' : 'gap-3 pt-4')} aria-labelledby="ex-index-title">
      <h2 id="ex-index-title" className="m-0 text-label font-semibold text-muted-foreground">{tr('explainer.indexTitle', { earths: words, n: total })}</h2>
      <ul className={cn('m-0 list-none p-0', phone ? 'flex flex-col' : 'flex gap-4')}>
        {ex.index.map(it => {
          const count = countLine(earthTitles(it.earth));
          const aria = tr('explainer.indexAria', { name: earthName(it.earth), count });
          return (
            <li key={it.earth} className={phone ? 'border-b last:border-b-0' : 'w-[9.5rem] min-w-0'}>
              <button type="button" onClick={() => go(it.earth)} aria-label={aria}
                className={cn('ex-index-item group flex w-full cursor-pointer text-left', FOCUS, phone ? 'items-center gap-3 rounded-md py-2' : 'flex-col gap-2 rounded-lg')}>
                <RoundedPoster id={it.poster} className={phone ? 'w-9 flex-none' : cn('w-full', LIFT)}/>
                <span className={cn('flex min-w-0 flex-col', phone ? 'flex-1 gap-0.5' : 'gap-2')} aria-hidden="true">
                  <window.RealityTag reality={it.earth} always className="text-caption"/>
                  <span className="text-caption text-muted-foreground tabular-nums">{count}</span>
                </span>
                {phone && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-none text-foreground" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const MapIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M7 7.5 10.5 16M17 7.5 13.5 16M7.5 6h9"/>
  </svg>
);

export function ExplainerPage({ id, phone = false, inMain = false, onBack, ...h }: ExplainerHandlers & { id: string; phone?: boolean; inMain?: boolean; onBack: () => void }) {
  window.useI18n();
  const sp = useSpoilers();
  const ex = explainerById(id);
  const pageRef = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => { if (pageRef.current) pageRef.current.scrollTop = 0; }, [id]);
  if (!ex) return null;
  const title = loc(ex.title);
  const go = (i: number) => {
    const el = document.getElementById('ex-ch-' + (i + 1));
    if (el) el.scrollIntoView({ behavior: window.MCU_MOTION && window.MCU_MOTION.reduced() ? 'auto' : 'smooth', block: 'start' });
  };
  const others = EXPLAINERS.filter(e => e.id !== ex.id);
  const spoils = pageSpoils(ex);
  const opens = ex.chapters.map(c => sp.open(c.spoils));
  // The Spoilers card (Round 3): right of the headline on desktop, its top
  // on the headline's (Andre, 2026-12-17); under the lede on phones.
  const card = <SpoilerCard kind="explainer" spoils={spoils} onTitle={h.onTitle} big={phone} className={phone ? 'ex-spoilers' : 'ex-spoilers w-[21rem]'}/>;
  return (
    <div ref={pageRef} className="ex-page @container min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-(--grid-margin) pb-[72px] in-[.app.touch]:px-4 in-[.app.touch]:pb-6"
      role={inMain ? 'region' : 'main'} aria-labelledby="ex-title" data-explainer={ex.id}>
      <div className="mx-auto flex max-w-(--content-max) flex-col">
        <header className={cn('ex-hero flex flex-col', phone ? 'gap-4 pt-3 pb-7' : 'gap-5 pt-14 pb-10')}>
          <BackLink label={tr('guide.menuTitle')} onBack={onBack}/>
          <p className="ex-kicker m-0 text-label font-semibold text-muted-foreground">{tr('explainer.kicker', { n: ex.minutes })}</p>
          {/* Desktop: the card right of the headline and lede, its top on the
              headline's; phones: under the lede. */}
          <div className={cn(!phone && spoils.length > 0 && 'flex flex-wrap items-start justify-between gap-x-10 gap-y-5')}>
            <div className={cn('flex flex-col', phone ? 'gap-4' : 'min-w-[min(100%,24rem)] flex-1 gap-5')}>
              <h1 id="ex-title" className={cn('m-0 font-display text-explainer font-normal text-foreground', phone && PHONE_INSET)}>{title}</h1>
              <p className={cn('ex-intro m-0 max-w-[47.5rem] text-dek text-muted-foreground', phone && PHONE_INSET)}>{loc(sp.pick(ex.intro, ex.introFirst, ex.introSpoils))}</p>
            </div>
            {!phone && card}
          </div>
          {phone && card}
          {ex.who && <WhoStrip ex={ex} phone={phone}/>}
          <div className={cn('ex-actions flex flex-wrap gap-3', phone ? 'pt-1' : 'pt-4')}>
            {ex.subject
              ? <Button variant="outline" size="lg" className={cn('ex-follow px-5', phone && 'w-full')} onClick={() => { h.onMap(); h.onChar(ex.subject!.char); }}>{tr('trail.pin', { name: loc(ex.subject.name) })}</Button>
              : <Button variant="outline" size="lg" className={cn('ex-map gap-1.5 px-5', phone && 'w-full')} onClick={h.onMap}><MapIcon/>{tr('explainer.openMap')}</Button>}
            {!phone && <window.ShareButton className="ex-share h-10 px-5" label={tr('share.guideLabel', { name: title })}
              payload={() => ({ params: { guide: ex.id }, text: tr('share.explainerText', { name: title }) })}/>}
          </div>
          {ex.subject ? <TitleIndex ex={ex} phone={phone} h={h}/> : <EarthIndex ex={ex} phone={phone}/>}
        </header>
        <article className={cn('ex-article mx-auto flex w-full max-w-[42.5rem] flex-col', phone ? 'gap-5 pt-8 pb-10' : 'gap-5 pt-10 pb-10')}>
          <nav className="ex-contents flex flex-col" aria-labelledby="ex-contents">
            <h2 id="ex-contents" className="m-0 pb-1 text-caption font-normal text-muted-foreground">{tr('explainer.contents')}</h2>
            <ol className="m-0 list-none p-0">
              {ex.chapters.map((c, i) => (
                <li key={i} className="border-b py-1 last:border-b-0">
                  <button type="button" onClick={() => go(i)}
                    className={cn('ex-contents-row group flex cursor-pointer items-baseline rounded-md text-left font-semibold transition-colors hover:bg-muted', FOCUS,
                      phone ? 'w-full gap-3 py-2.5 pr-10 text-body' : '-mx-3 w-[calc(100%+1.5rem)] gap-4 px-3 py-3 text-heading')}>
                    <span className="text-muted-foreground tabular-nums group-hover:text-(--brand-text)">{i + 1}</span>
                    <span className="text-foreground group-hover:text-(--brand-text)">{chapterTitle(c, opens[i])}</span>
                    {!phone && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-auto flex-none self-center text-(--brand-text) opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          {ex.chapters.map((c, i) => (
            <section key={i} id={'ex-ch-' + (i + 1)} data-first={!opens[i] || undefined} className={cn('ex-chapter flex scroll-mt-6 flex-col gap-5', phone ? 'pt-12' : 'pt-14')} aria-labelledby={'ex-ch-title-' + (i + 1)}>
              <p className="m-0 text-caption font-semibold text-(--brand-text)">{tr('explainer.chapter', { n: i + 1 })}</p>
              <h2 id={'ex-ch-title-' + (i + 1)} className={cn(CHAPTER_TITLE, phone && PHONE_INSET)}>{chapterTitle(c, opens[i])}</h2>
              {chapterBlocks(c, opens[i]).map((b, j) => <Block key={j} b={b} ex={ex} phone={phone} h={{ ...h, onGuides: onBack }}/>)}
            </section>
          ))}
        </article>
        {others.length > 0 && (
          <section className={cn('ex-more flex flex-col border-t', phone ? 'gap-3 pt-10 pb-8' : 'gap-5 py-20')} aria-labelledby="ex-more">
            <h2 id="ex-more" className="m-0 text-label font-semibold tracking-[.04em] text-muted-foreground uppercase">{tr('explainer.more')}</h2>
            <div className={cn('grid', phone ? 'grid-cols-2 gap-x-4 gap-y-7' : 'grid-cols-4 gap-6')}>
              {others.map(o => <ExplainerTile key={o.id} ex={o} onOpen={h.onExplainer}/>)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

/** Explainer tile: one poster, the read time, the title, its one line. */
export function ExplainerTile({ ex, onOpen }: { ex: Explainer; onOpen: (id: string) => void }) {
  window.useI18n();
  const sp = useSpoilers();
  return (
    <article className="ex-tile group relative flex min-w-0 flex-col gap-2">
      <RoundedPoster id={ex.art[0]} className={cn('w-full', LIFT)}/>
      <span className="h-1" aria-hidden="true"/>
      <div className="flex flex-col gap-1.5 pr-4">
        <p className="m-0 text-caption font-semibold text-(--brand-text)">{tr('explainer.minutes', { n: ex.minutes })}</p>
        <h3 className="m-0 font-display text-tile font-normal text-foreground group-hover:text-(--brand-text)">
          <button type="button" className="ex-tile-open cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-3 focus-visible:after:ring-ring/50" onClick={() => onOpen(ex.id)}>{loc(ex.title)}</button>
        </h3>
        <p className="m-0 text-caption text-muted-foreground">{loc(sp.pick(ex.dek, ex.dekFirst, ex.dekSpoils))}</p>
      </div>
    </article>
  );
}

/** The Explainer promo (B2): in the Guides hero slot, when switched on. */
export function ExplainerPromo({ ex, phone = false, onOpen }: { ex: Explainer; phone?: boolean; onOpen: (id: string) => void }) {
  window.useI18n();
  const sp = useSpoilers();
  return (
    <section className={cn('ex-promo flex rounded-[14px] bg-muted', phone ? 'flex-col-reverse gap-5 px-5 py-9' : 'items-center gap-12 px-12 py-16')} aria-labelledby="ex-promo-title">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <p className="m-0 text-label font-semibold tracking-[.04em] text-(--brand-text) uppercase">{tr('explainer.promoKicker', { n: ex.minutes })}</p>
        <h2 id="ex-promo-title" className="m-0 font-display text-promo font-normal text-foreground">{loc(ex.title)}</h2>
        <p className="m-0 text-body text-muted-foreground">{loc(sp.pick(ex.promo, ex.promoFirst, ex.promoSpoils))}</p>
        <span className="h-1" aria-hidden="true"/>
        <Button size="lg" className={cn('px-6', phone ? 'w-full' : 'self-start')} onClick={() => onOpen(ex.id)}>{tr('explainer.read')}</Button>
      </div>
      <div className={cn('flex flex-none gap-2.5', phone ? '' : 'gap-3')} aria-hidden="true">
        {ex.art.map(id => <RoundedPoster key={id} id={id} className={phone ? 'w-[6.125rem]' : 'w-[10.75rem]'}/>)}
      </div>
    </section>
  );
}

Object.assign(window, { ExplainerPage, ExplainerTile, ExplainerPromo, BackLink, MCU_EXPLAINERS: EXPLAINERS, MCU_EXPLAINER_PROMO: EXPLAINER_PROMO });
