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
import { ChevronDownIcon, ChevronRightIcon, EyeOffIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Title } from '../types/catalog';
import {
  EXPLAINERS, EXPLAINER_PROMO, explainerById, type Explainer, type Loc, type EarthEntry, type EarthGlimpse,
  type GlimpseGroup, type OutsideFilm, type ExplainerBlock, type WhoCard, type KindCard, STUDIO_LINES, JOIN_LEGENDS, OUTSIDE_MCU, COMPLETE_GUIDE,
  type StudioLine, LANE_POSTERS, LINE_JOINS, COMING_SOON, type ComingSoon, type Profile, type EarthPerson, chapterSpoils,
} from '@/data/explainers-data';
import type { ExplainerStop, ExplainerChapter, GuideLink } from '@/data/explainers-data';
import { placeSpoils } from '../data/every-earth-data';
import { STUDIO_LINE_TEXT } from '@/data/studio-line-text';
import { TURN_YEARS, turnLabelWith } from '@/data/eras-data';
import { useSpoilers, SpoilerCard, ShowHere, ShownTitles, type Spoilers } from './spoilers';
import { VideoSnippet } from './snippet';
import { noteBefore, playOpening, type Before } from './explainer-open';
import { snippetById } from '@/data/snippets-data';
import { realityText } from './title-details';
import { portraitURL } from './portraits';
import { EARTHS } from '@/data/earths-data';
import { EarthPeek } from './earth-card';
import { explainersFor, relatedExplainers, type LinkCatalog, type LinkPage } from '@/lib/explainer-links';
import { COLUMN, CharName, ChapterMarks, ChapterOpening, ChapterPill, EarthTiles, EarthsArticle, LONG_CHAPTER, ShownInChapters, StartPosters, earthPicture, useFold } from './explainer-earths';

const tr = (key: string, vars?: Record<string, unknown>) => window.MCU_I18N.tr(key, vars);
const loc = (l: Loc) => l[window.MCU_I18N.lang === 'pt-BR' ? 'pt-BR' : 'en'];
const FOCUS = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';
/** A poster that opens something lifts on hover, as the app's other cards
 *  do (Andre, 2026-12-14: "more clear hover states" on posters); the parent
 *  carries `group`. Still under Reduce motion, where only the shadow shows. */
export const LIFT = 'transition-[translate,box-shadow] duration-200 ease-out group-hover:-translate-y-1 group-hover:shadow-card-hover group-focus-visible:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-focus-visible:translate-y-0 [:root.reduce-motion_&]:transition-none [:root.reduce-motion_&]:group-hover:translate-y-0 [:root.reduce-motion_&]:group-focus-visible:translate-y-0';

export type ExplainerHandlers = {
  /** A catalog title: its details. */
  onTitle: (id: string) => void;
  /** A character: their Character panel. */
  onChar: (id: string) => void;
  /** Open the Multiverse map (Connections). */
  onMap: () => void;
  /** A guide, by id: its own page. */
  onGuide?: (id: string) => void;
  /** Another explainer. */
  onExplainer: (id: string) => void;
  /** Back to the Guides page (the Back link's handler). */
  onGuides?: () => void;
};

// ---- Counting from the catalog -------------------------------------------

export const titleById = (id: string): Title | null => window.TITLES.find(t => t.id === id) || null;

/** An Earth entry or glimpse in the visitor's mode: its First watch name,
 *  blurb and KEY CHARACTERS until the titles it gives away are Seen. */
function useFirstItem<T extends EarthEntry | EarthGlimpse>(item: T): T {
  const sp = useSpoilers();
  if (sp.open(item.spoils)) return item;
  return { ...item, name: item.nameFirst || item.name, blurb: item.blurbFirst || item.blurb, chars: item.charsFirst || item.chars };
}
const earthOf = (t: Title) => t.reality || '616';
/** "62 films and shows", "2 shows", "1 film". */
export function countLine(titles: Title[]) {
  const films = titles.filter(t => t.type === 'film').length;
  const shows = titles.length - films;
  if (films && shows) return tr('explainer.filmsShows', { n: titles.length });
  return films ? tr('explainer.films', { n: films }) : tr('explainer.shows', { n: shows });
}
export const earthTitles = (earth: string) => window.TITLES.filter(t => earthOf(t) === earth);
/** An Earth's titles as this explainer counts them: every title on it, or,
 *  in an explainer about one character (Every Spider-Man), only theirs. */
const exTitles = (ex: Explainer, earth: string) => {
  const named = ex.index.find(it => it.earth === earth)?.titles;
  if (named) return named.flatMap(id => titleById(id) || []);
  const all = earthTitles(earth);
  return ex.subject ? all.filter(t => t.cast.includes(ex.subject!.char)) : all;
};
const charTitles = (id: string) => window.TITLES.filter(t => t.cast.includes(id));
/** An Earth's name: the locales' reality name, the Sacred Timeline's number. */
const earthName = (earth: string) => tr('reality.' + earth);

/** A headline whose hyphenated names stay whole: "Spider-Man" never breaks
 *  at its hyphen, which balanced lines would otherwise pick, and a
 *  title ending in "in the MCU" that needs a second line breaks right before
 *  it (Andre, 2026-12-28). In Portuguese "do MCU" and "no MCU" stay
 *  together. */
export const keepHyphens = (s: string): React.ReactNode => {
  const whole = (t: string) => t.split(/(\S+-\S+|\b(?:do|no) MCU\b)/).map((w, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{w}</span> : w));
  const end = s.match(/^(.+) (in the MCU)$/);
  return end ? <><span className="inline-block">{whole(end[1])}</span> <span className="inline-block">{end[2]}</span></> : whole(s);
};

/** The day an explainer came out: "December 21, 2026" in the hero, "Dec 21,
 *  2026" on its tile and cards; in Portuguese "21 de dezembro de 2026" and
 *  the app's short release day, "21 Dez. 2026" (i18n.js release). */
function dayLong(iso: string) {
  return new Intl.DateTimeFormat(document.documentElement.lang || 'en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));
}
function dayShort(iso: string) {
  const f = new Intl.DateTimeFormat(document.documentElement.lang || 'en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const day = new Date(iso + 'T00:00:00Z');
  if (window.MCU_I18N.lang !== 'pt-BR') return f.format(day);
  const parts = f.formatToParts(day);
  const part = (type: string) => (parts.find(p => p.type === type) || { value: '' }).value;
  const month = part('month');
  return [part('day'), month.charAt(0).toUpperCase() + month.slice(1), part('year')].join(' ');
}
/** "6 min read · Dec 21, 2026", over a tile's and a card's title. */
export const readAndDay = (ex: Explainer) => tr('explainer.minutesDate', { n: ex.minutes, date: dayShort(ex.published) });

// ---- Small parts ----------------------------------------------------------

/** Rounded poster: the catalog poster, 8 px corners and a hairline edge (DS
 *  "Rounded poster", with its 1 px border inside). */
const ROUNDED = 'relative block overflow-hidden rounded-lg bg-muted after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-border [&>:first-child]:block [&>:first-child]:size-full [&>:first-child_img]:size-full [&>:first-child_img]:object-cover [&>:first-child_svg]:size-full';
function RoundedPoster({ id, className = '', large = false }: { id: string; className?: string; large?: boolean }) {
  const t = titleById(id);
  if (!t) return null;
  return <span className={cn(ROUNDED, 'aspect-[2/3]', className)}><window.PosterArt title={t} large={large}/></span>;
}
/** A picture for an explainer's tile or card: a file in
 *  src/assets/portraits/, cropped to a poster's shape, or a catalog title. */
function CoverArt({ art, className = '' }: { art: string; className?: string }) {
  if (titleById(art)) return <RoundedPoster id={art} className={className} large/>;
  if (!art.endsWith('.jpg')) return <AnyPoster id={art} className={className}/>;
  return <span className={cn(ROUNDED, 'aspect-[2/3]', className)}><img src={portraitURL(art)} alt="" loading="lazy" className="object-cover object-top"/></span>;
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
    <button type="button" data-char={id} onClick={e => leaveForChar(e.currentTarget, id, onChar)}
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
// be clickable"). Pressing one shows its card first (earth-card.tsx), and the
// card's link is what goes there.

type EarthDest = { go: (from: HTMLElement | null) => void; label: string };

/** The explainer and the section a link was pressed in, for the way back. */
function leaving(el: HTMLElement): { ex: string; at: string | null } | null {
  const ex = el.closest<HTMLElement>('[data-explainer]');
  if (!ex || !ex.dataset.explainer) return null;
  const at = el.closest<HTMLElement>('article[id], section[id]');
  return { ex: ex.dataset.explainer, at: at ? at.id : null };
}

/** Scroll the page to a part of it, under the part's own scroll margin. Only
 *  the page moves: scrollIntoView moves the app's frame too, and takes the
 *  toolbar off the screen (Notion "Explainers: clicking a chapter in the
 *  contents list pushes the toolbar off the screen"). */
export function scrollToPart(el: HTMLElement, smooth = true) {
  const page = el.closest<HTMLElement>('.ex-page');
  if (!page) return;
  const room = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const still = !smooth || (!!window.MCU_MOTION && window.MCU_MOTION.reduced());
  page.scrollTo({ top: page.scrollTop + el.getBoundingClientRect().top - page.getBoundingClientRect().top - room, behavior: still ? 'auto' : 'smooth' });
}

/** Jump to a part of the page: it scrolls there, and the focus goes to the
 *  part's heading, so keyboard and screen reader users go on from there. Every
 *  link down an Explainer uses this one. */
export function goToPart(el: HTMLElement | null) {
  if (!el) return;
  scrollToPart(el);
  const head = el.querySelector<HTMLElement>('h2, h3, h4') || el;
  if (!head.hasAttribute('tabindex')) head.tabIndex = -1;
  head.style.outline = 'none';
  head.focus({ preventScroll: true });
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
    scrollToPart(el, false);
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
    icon: <span className="block size-8 overflow-hidden rounded-md"><AnyPoster id={ex.art[0]} className="w-8"/></span>,
    action: { label: tr('toast.backToExplainer'), aria: tr('toast.backToExplainerAria', { name }), run: () => backTo(from.ex, from.at) },
  });
}
/** Open a character from an Explainer: their panel, and the toast with the way
 *  back to the part `el` is in. The panel shows over another view, so without
 *  it there is no return to the page. */
export function leaveForChar(el: HTMLElement | null, id: string, onChar: (id: string) => void) {
  const from = el && leaving(el);
  onChar(id);
  if (from) backToast(from);
}
function earthDest(id: string, onTitle: (id: string) => void): EarthDest | null {
  const e = EARTHS.find(x => x.id === id);
  if (!e) return null;
  if (e.lane) {
    const go = window.MCU_searchGo as unknown as ((item: { kind: 'earth'; earth: typeof e }) => boolean) | undefined;
    return go ? {
      go: (el) => { const from = el && leaving(el); go({ kind: 'earth', earth: e }); if (from) backToast(from); },
      label: tr('explainer.earths.openIn', { place: tr('nav.explore') }),
    } : null;
  }
  const own = e.screen ? titleById(e.screen.title)
    : window.TITLES.slice().sort((a, b) => a.chronOrder - b.chronOrder).find(t => (t.crossings || []).some(c => c.reality === id)) || null;
  return own ? { go: () => onTitle(own.id), label: tr('explainer.earths.openTitle', { title: window.MCU_I18N.titleName(own) }) } : null;
}

/** The tap area grows to 32 px tall without moving the text (phones). */
const TAP = 'relative after:absolute after:inset-x-0 after:-inset-y-2 after:content-[""]';

const EARTH_LINK = 'ex-earth-link inline-flex max-w-full min-w-0 flex-none cursor-pointer rounded-sm text-left [&_.reality-name]:decoration-1 [&_.reality-name]:underline-offset-[3px] hover:[&_.reality-name]:underline';

/** An Earth's Reality tag, as before, now a link: the name underlines on
 *  hover, the focus ring is the app's. An Earth with nowhere to go stays a
 *  plain tag. */
export function EarthTag({ earth, onTitle, className = '' }: { earth: string; onTitle: (id: string) => void; className?: string }) {
  const d = earthDest(earth, onTitle);
  const tag = <window.RealityTag reality={earth} always className={className}/>;
  if (!d) return tag;
  return (
    <EarthPeek earth={earth} label={d.label} go={d.go} className={cn(EARTH_LINK, TAP, FOCUS)}>
      {tag}
    </EarthPeek>
  );
}

/** Reading text with its Earths as links: the first mention of each MCU
 *  Earth by number ("Earth-838", "Terra-838") in the text; the words around
 *  it stay as they are. */
export function withEarths(text: string, onTitle: (id: string) => void): React.ReactNode {
  const prefix = earthName('838').replace(/\d+$/, '');
  const hits = EARTHS.filter(e => e.number).flatMap(e => {
    const name = prefix + e.number;
    let at = text.indexOf(name);
    while (at >= 0 && /\d/.test(text.charAt(at + name.length))) at = text.indexOf(name, at + 1);
    const d = at >= 0 ? earthDest(e.id, onTitle) : null;
    return d ? [{ id: e.id, at, name, d }] : [];
  }).sort((a, b) => a.at - b.at);
  if (!hits.length) return text;
  const out: React.ReactNode[] = [];
  let i = 0;
  for (const x of hits) {
    out.push(text.slice(i, x.at));
    out.push(
      <EarthPeek key={x.id} earth={x.id} label={x.d.label} go={x.d.go}
        className={cn('ex-earth-word inline cursor-pointer rounded-sm p-0 text-left text-inherit underline decoration-current/40 decoration-1 underline-offset-[3px] hover:decoration-current', FOCUS)}>
        {x.name}
      </EarthPeek>,
    );
    i = x.at + x.name.length;
  }
  out.push(text.slice(i));
  return out;
}

/** A paragraph that names a guide: the name opens it. */
function withGuide(text: string, link: GuideLink, h: ExplainerHandlers): React.ReactNode {
  const name = loc(link.text), at = text.indexOf(name);
  const guide = 'guide' in link ? link.guide : undefined;
  if (at < 0 || (guide && !h.onGuide)) return text;
  return <>{text.slice(0, at)}<button type="button" data-guide={guide} data-explainer-word={'explainer' in link ? link.explainer : undefined} onClick={() => ('guide' in link ? h.onGuide!(link.guide) : h.onExplainer(link.explainer))}
    className={cn('ex-guide-word inline cursor-pointer rounded-sm p-0 text-left text-inherit underline decoration-current/40 decoration-1 underline-offset-[3px] hover:decoration-current', FOCUS)}>{name}</button>{text.slice(at + name.length)}</>;
}

/** The pull quote, the same on every explainer: italic, against a brand line. */
export function PullQuote({ text, phone, className }: { text: string; phone: boolean; className?: string }) {
  return (
    <blockquote className={cn('ex-quote m-0 border-l-2 border-(--brand)', phone ? 'my-6 mr-6 py-1.5 pl-5' : 'my-10 max-w-[34rem] py-2 pl-7', className)}>
      <p className="m-0 font-display text-pullquote text-foreground italic">{text}</p>
    </blockquote>
  );
}

/** Small labels are in capitals on every Explainer ("In this explainer",
 *  "Comes from", "Key characters"); titles, captions and the chapter line stay
 *  in sentence case (Andre, 2026-12-28: "Let's go with capitals everywhere"). */
export const CAPITALS = 'tracking-[.04em] uppercase';
export const EYEBROW = cn('m-0 text-caption font-semibold text-muted-foreground', CAPITALS);
/** The reading text, in the intro's gray rather than black (Andre,
 *  2026-12-15: "a dark grey as opposed to the current black"). */
// Reading paragraphs wrap naturally; everything shorter on the page is
// balanced (text-balance on the page's root, below).
const READ = 'm-0 text-read text-pretty text-muted-foreground';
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
  const turns = TURN_YEARS.map((_, i) => (i ? turnLabelWith(tr, i) : ''));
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
      {/* The last era's name may wrap, so a longer one (Portuguese: "Depois
          de Guerras Secretas") stays inside the figure instead of making it
          scroll sideways; there's room for two lines above the branches. */}
      {eras.map((e, i) => {
        const last = i === eras.length - 1;
        return (
        <div key={i} className="absolute top-[4.75rem] flex flex-col"
          style={{ left: i ? `calc(${pct(ERA_X[i])} + 10px)` : 0, ...(last && i ? { maxWidth: `calc(100% - ${pct(ERA_X[i])} - 10px)` } : {}) }}>
          <span className={cn('text-label font-semibold text-foreground', !last && 'whitespace-nowrap')}>{e.name}</span>
          <span className="text-caption whitespace-nowrap text-muted-foreground">{e.years}</span>
        </div>
        );
      })}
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
  const e = useFirstItem(full), wait = React.useContext(Waits).get(full);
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
            : e.note && <p className="m-0 text-body text-pretty text-muted-foreground">{loc(e.note)}</p>}
        </div>
        {wait && <MoreAfter ids={wait.ids} about={e.name ? loc(e.name) : earthName(e.earth)} h={h} className="pt-4"/>}
      </div>
      <div className={cn('flex flex-none gap-2', phone ? '' : 'w-[15.5rem]')}>
        {e.posters.map(id => <PosterButton key={id} id={id} onTitle={h.onTitle} className={phone ? 'w-16' : 'w-[4.75rem]'}/>)}
      </div>
    </article>
  );
}

/** A title in a card's footer: its poster, a small line over it ("Seen in"),
 *  and its name; it opens the title's page. */
function SeenButton({ id, label, name, className, h }: { id: string; label: React.ReactNode; name: string; className?: string; h: ExplainerHandlers }) {
  return (
    <button type="button" className={cn('ex-seen group flex cursor-pointer items-center gap-2.5 rounded-md text-left', FOCUS, className)} onClick={() => h.onTitle(id)}>
      <RoundedPoster id={id} className={cn('w-7 flex-none', LIFT)}/>
      <span className="flex min-w-0 flex-col">
        <span className="text-caption text-muted-foreground">{label}</span>
        <span className="text-caption font-semibold text-foreground group-hover:text-(--brand-text)">{name}</span>
      </span>
    </button>
  );
}

/** The footer of a card or a note that says more once a title is Seen
 *  (Explorations "Show it · Round 1", option A): the title, and "Show it". */
export function MoreAfter({ ids, about, note, h, className }: { ids: string[]; about: string; note?: Loc; h: ExplainerHandlers; className?: string }) {
  return (
    <div className={cn('ex-more-after mt-auto flex items-center gap-3 pt-1', className)}>
      <SeenButton id={ids[0]} h={h} className="min-w-0 flex-1" name={waitNames(ids) + (note ? ' ' + loc(note) : '')}
        label={<span className="flex items-center gap-1"><EyeOffIcon className="size-3.25 flex-none" aria-hidden="true"/>{tr('explainer.moreAfter')}</span>}/>
      <ShowButton needs={ids} label={moreAbout(about)}/>
    </div>
  );
}

const HOW_KEY: Record<string, string> = { visited: 'explainer.how.visited', visitors: 'explainer.how.visitors', screen: 'explainer.how.screen', outside: 'explainer.how.outside' };
function Glimpse({ g: full, phone, h }: { g: EarthGlimpse; phone: boolean; h: ExplainerHandlers }) {
  const sp = useSpoilers();
  const g = useFirstItem(full);
  const how = sp.pick(g.how, g.howFirst, g.spoils);
  const seenIn = sp.pick(g.seenIn, g.seenInFirst, g.spoils);
  const seen = seenIn ? titleById(seenIn) : null;
  const wait = React.useContext(Waits).get(full);
  const name = g.name ? loc(g.name) : g.earth ? earthName(g.earth) : '';
  const head = (
    <>
      <p className={EYEBROW}>{typeof how === 'string' ? tr(HOW_KEY[how]) : loc(how)}</p>
      <h4 className="m-0 text-heading font-semibold text-foreground">{name}</h4>
    </>
  );
  return (
    <article id={g.earth ? 'ex-glimpse-' + g.earth : undefined} className="ex-glimpse flex min-w-0 scroll-mt-6 flex-col gap-2 rounded-[14px] bg-muted p-4">
      {g.portrait ? (
        <div className="ex-glimpse-who flex items-center gap-3">
          <Face file={g.portrait} className={phone ? 'size-14' : 'size-16'}/>
          <div className="flex min-w-0 flex-1 flex-col gap-1">{head}</div>
        </div>
      ) : head}
      <p className="m-0 text-body text-pretty text-muted-foreground">{withEarths(loc(g.blurb), h.onTitle)}</p>
      {g.chars && <div className="flex flex-wrap gap-2">{g.chars.map(id => <CharLink key={id} id={id} onChar={h.onChar}/>)}</div>}
      {wait ? <MoreAfter ids={wait.ids} about={name} note={wait.ids[0] === g.seenIn ? g.seenNote : undefined} h={h}/>
        : seen && <SeenButton id={seen.id} label={tr('explainer.seenIn')} name={window.MCU_I18N.titleName(seen) + (g.seenNote ? ' ' + loc(g.seenNote) : '')} className="mt-auto pt-1" h={h}/>}
    </article>
  );
}

function GlimpseGroups({ groups, phone, h }: { groups: GlimpseGroup[]; phone: boolean; h: ExplainerHandlers }) {
  const sp = useSpoilers(), waits = React.useContext(Waits);
  return (
    <>
      {groups.map((gr, i) => {
        // A group whose subject is the spoiler shows only its First watch
        // heading and line, without its items, until its titles are Seen.
        const first = !sp.open(gr.spoils);
        const items = gr.items.filter(g => sp.open(g.needs));
        const sub = first ? gr.subFirst : items.length < gr.items.length ? gr.subHeld : undefined;
        return (
          <section key={i} className={cn('flex scroll-mt-6 flex-col gap-3', phone ? 'pt-6' : 'pt-8')} data-first={first || undefined}
            id={gr.items.some(g => g.earth) ? 'ex-group-' + gr.items.find(g => g.earth)!.earth : undefined}
            data-group-earths={gr.items.map(g => g.earth).filter(Boolean).join(' ') || undefined}>
            <h3 className="m-0 text-heading font-semibold text-foreground">{loc(first && gr.titleFirst ? gr.titleFirst : gr.title)}</h3>
            <p className="m-0 text-body text-pretty text-muted-foreground">{loc(sub || gr.sub)}</p>
            {!first && gr.clip && <div className={phone ? 'pb-1' : 'pb-3'}><Clip id={gr.clip.id} caption={loc(gr.clip.caption)}/></div>}
            {!first && (
              <div className={cn('grid gap-6', phone ? 'grid-cols-1 gap-3' : 'grid-cols-2')}>
                {items.map(g => <Glimpse key={gr.items.indexOf(g)} g={g} phone={phone} h={h}/>)}
              </div>
            )}
            {waits.has(gr) && <WaitRow wait={waits.get(gr)!}/>}
            {gr.items.filter(g => !items.includes(g) && waits.has(g)).map(g => <WaitRow key={gr.items.indexOf(g)} wait={waits.get(g)!}/>)}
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
// ---- Posters from either list ---------------------------------------------

const OUT_BY_ID = new Map(OUTSIDE_MCU.map(f => [f.id, f]));
/** A Marvel film or series outside the MCU, by id. */
export const outsideWork = (id: string): OutsideFilm | null => OUT_BY_ID.get(id) || null;
const posterBase = () => (window.MEDIA ? window.MEDIA.poster_base : '');

/** A rounded poster for a catalog title or an outside work, by id. */
export function AnyPoster({ id, className = '' }: { id: string; className?: string }) {
  if (titleById(id)) return <RoundedPoster id={id} className={className}/>;
  const f = OUT_BY_ID.get(id);
  return (
    <span className={cn(ROUNDED, 'aspect-[2/3]', className)}>
      <img src={posterBase() + (f ? f.poster : '')} alt="" loading="lazy" className="object-cover"/>
    </span>
  );
}

/** A bare poster image (no frame) for a catalog title or an outside work. */
function PosterImg({ id, className = '', style }: { id: string; className?: string; style?: React.CSSProperties }) {
  const t = titleById(id);
  if (t) return <span className={cn('block overflow-hidden bg-muted [&>*]:block [&>*]:size-full [&_img]:size-full [&_img]:object-cover', className)} style={style}><window.PosterArt title={t}/></span>;
  const f = OUT_BY_ID.get(id);
  return <img src={posterBase() + (f ? f.poster : '')} alt="" loading="lazy" className={cn('block object-cover', className)} style={style}/>;
}

/** A studio line's name, for the skyline's hover card. */
const lineName = (id: string) => { const l = STUDIO_LINES.find(x => x.id === id); return l ? loc(l.name) : ''; };

/** A title's kind, on the charts' hover cards. */
const kindWord = (k: string) => tr(k === 'film' || k === 'series' ? (k === 'series' ? 'explainer.kindSeries' : 'explainer.kindFilm') : 'type.' + k + '.one');

const todayISO = () => new Date().toISOString().slice(0, 10);

// ---- Accordion rows (studio lines, eras) -----------------------------------

/** One row of a list that opens in place (library "Studio line row"): the
 *  name and its line of facts, up to six thumbnails with "+N" before them,
 *  and a chevron; open, the row's grid (`children`). The complete guide's
 *  studio lines add a sentence on what the line is about (`line`), and bring
 *  their own open part, text and posters together (`body`). */
function AccordionRow({ id, name, line, meta, thumbs, open, onToggle, phone, kind, body, children }: {
  id: string; name: string; line?: string; meta: string; body?: React.ReactNode; thumbs: string[]; open: boolean; onToggle: () => void; phone: boolean;
  kind: 'line' | 'era'; children?: React.ReactNode;
}) {
  const n = thumbs.length;
  const text = (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="text-heading font-semibold text-foreground">{name}</span>
      {line && <span className="ex-line-about text-label text-pretty text-foreground">{line}</span>}
      <span className="text-label text-muted-foreground">{meta}</span>
    </span>
  );
  const chevron = <ChevronDownIcon aria-hidden="true" className={cn('size-5 flex-none text-muted-foreground transition-transform motion-reduce:transition-none', open && 'rotate-180')}/>;
  const strip = !open && (
    <span className="flex items-center gap-1" aria-hidden="true">
      {/* +N before the thumbnails on desktop, where they line up on the
          right; after them on phones, where they start on the left. */}
      {n > 6 && !phone && <span className="pr-0.5 text-caption text-muted-foreground tabular-nums">+{n - 6}</span>}
      {thumbs.slice(0, 6).map(t => (
        <span key={t} className={cn('relative block flex-none overflow-hidden rounded-xs bg-muted after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-border', phone ? 'h-[45px] w-[30px]' : 'h-12 w-8')}>
          <PosterImg id={t} className="size-full"/>
        </span>
      ))}
      {n > 6 && phone && <span className="pl-1 text-caption text-muted-foreground tabular-nums">+{n - 6}</span>}
    </span>
  );
  const listId = (kind === 'line' ? 'ex-outside-' : 'ex-era-') + id;
  return (
    <div className={cn(kind === 'line' ? 'ex-outside-line' : 'ex-era-row', 'scroll-mt-6 border-b border-border')} data-line={kind === 'line' ? id : undefined}
      data-era={kind === 'era' ? id : undefined} data-count={n} data-open={open || undefined}>
      <button type="button" aria-expanded={open} aria-controls={listId} onClick={onToggle}
        className={cn('ex-outside-row flex w-full cursor-pointer text-left', phone ? 'flex-col items-start gap-2.5 py-3.5' : 'items-center gap-4 py-4', FOCUS)}>
        {phone ? <span className="flex w-full items-center gap-3">{text}{chevron}</span> : <>{text}{strip}{chevron}</>}
        {phone && strip}
      </button>
      {open && body && <div id={listId} role="group" aria-label={name} className="flex flex-col gap-6 pt-2 pb-8">{body}</div>}
      {open && !body && (
        <ul id={listId} aria-label={name} className={cn(OUTSIDE_GRID, 'pt-2 pb-6', outsideColumns(phone))}>
          {children}
        </ul>
      )}
    </div>
  );
}

/** How a studio line counts its works: "13 films", "6 series", "6 films and
 *  1 series", "14 animated films". */
function lineWorks(films: OutsideFilm[], animated?: boolean) {
  const n = films.length;
  const nSeries = films.filter(f => f.kind === 'series').length;
  return animated ? tr('explainer.animatedFilms', { n })
    : nSeries === n ? tr('explainer.seriesCount', { n })
    : nSeries ? tr('explainer.filmsAndSeries', { films: tr('explainer.films', { n: n - nSeries }), series: tr('explainer.seriesCount', { n: nSeries }) })
    : tr('explainer.films', { n });
}
/** "57 films and series", or "16 films" when there are no series. */
const worksCount = (films: OutsideFilm[]) => (films.some(f => f.kind === 'series') ? tr('explainer.filmsSeries', { n: films.length }) : tr('explainer.films', { n: films.length }));

/** The lanes chart opens a line's row here (and scrolls to it). */
const OPEN_LINE = 'ex-open-line';

/** An outside work's own Details panel (Notion "Films outside the MCU",
 *  build 2; app.tsx's window.MCU_openOutside). */
export const openOutsideWork = (id: string) => { if (window.MCU_openOutside) window.MCU_openOutside('work', id); };

/** A work outside the MCU in a grid: its poster, name, studio and year. It
 *  opens its own Details panel (Notion "Films outside the MCU", build 2).
 *  `small` is the narrow one beside a story's text, with the year alone. */
function OutsideCard({ f, small, phone }: { f: OutsideFilm; small?: boolean; phone?: boolean }) {
  return (
    <li className={cn('ex-outside min-w-0', small && (phone ? 'w-[71px]' : 'w-24'))} data-film={f.id}>
      <button type="button" onClick={() => openOutsideWork(f.id)}
        className="group/o flex w-full min-w-0 cursor-pointer flex-col gap-2 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        <span className={cn(ROUNDED, 'aspect-[2/3] w-full transition-shadow group-hover/o:shadow-card-hover')}>
          <img src={posterBase() + f.poster} alt="" loading="lazy"/>
        </span>
        <span className="flex flex-col">
          <span className="text-caption font-semibold text-foreground max-[429px]:[:lang(pt)_&_.whitespace-nowrap]:whitespace-normal group-hover/o:text-(--brand-text)">{keepHyphens(loc(f.name))}</span>
          <span className="text-caption text-muted-foreground">{small ? f.year : f.studio + ' · ' + f.year}</span>
        </span>
      </button>
    </li>
  );
}

/** The grid of a studio line's works, open or on its own. */
const OUTSIDE_GRID = 'm-0 grid list-none gap-y-6 p-0';
const outsideColumns = (phone: boolean) => (phone ? 'grid-cols-3 gap-x-[17px]' : 'grid-cols-4 gap-x-4');

/** Works outside the MCU as one grid under a heading (Every Spider-Man). */
function OutsideGrid({ films, title, phone }: { films: OutsideFilm[]; title: string; phone: boolean }) {
  return (
    <section className={cn('ex-outside-grid flex flex-col gap-4', phone ? 'pt-2' : 'pt-3')} aria-labelledby="ex-outside">
      <h3 id="ex-outside" className={EYEBROW}>{title}</h3>
      <ul className={cn(OUTSIDE_GRID, outsideColumns(phone))}>{films.map(f => <OutsideCard key={f.id} f={f}/>)}</ul>
    </section>
  );
}

/** An open studio line on the complete guide (Explorations "Beyond the MCU",
 *  Round 5, layout B): what the line is about, then its posters. A line with
 *  several stories keeps each one's posters beside its text: one or two as
 *  small posters on the right, more as a grid under it. */
function LineBody({ id, films, phone }: {
  id: StudioLine; films: OutsideFilm[]; phone: boolean;
}) {
  const about = STUDIO_LINE_TEXT[id];
  const para = (p: Loc, i: number) => <p key={i} className="m-0 max-w-[68ch] text-body text-pretty text-foreground">{loc(p)}</p>;
  const grid = (fs: OutsideFilm[]) => (
    <ul className={cn(OUTSIDE_GRID, outsideColumns(phone))}>{fs.map(f => <OutsideCard key={f.id} f={f}/>)}</ul>
  );
  return (
    <>
      {about.intro && <div className="flex flex-col gap-3">{about.intro.map(para)}</div>}
      {about.stories ? about.stories.map(s => {
        const fs = s.works.map(w => films.find(f => f.id === w)).filter((f): f is OutsideFilm => !!f);
        const small = fs.length < 3;
        const text = (
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h4 className="m-0 text-body font-semibold text-pretty text-foreground">{loc(s.name)}</h4>
            {para(s.text, 0)}
          </div>
        );
        return (
          <section key={s.works[0]} className={cn('ex-line-story flex', small ? 'items-start gap-6' : 'flex-col gap-4')}>
            {text}
            {small ? <ul className={cn('m-0 flex flex-none list-none p-0', phone ? 'flex-col gap-4' : 'gap-4')}>{fs.map(f => <OutsideCard key={f.id} f={f} small phone={phone}/>)}</ul> : grid(fs)}
          </section>
        );
      }) : grid(films)}
      {about.outro && <div className="flex flex-col gap-3">{about.outro.map(para)}</div>}
    </>
  );
}
function OutsideRows({ films, lines: lineWord, grouped, phone }: { films: OutsideFilm[]; lines?: 'studio' | 'sony'; grouped?: boolean; phone: boolean }) {
  const lines = STUDIO_LINES.map(l => ({ ...l, films: films.filter(f => f.line === l.id) })).filter(l => l.films.length);
  const [open, setOpen] = React.useState<string | null>(null);
  const ref = React.useRef<HTMLElement>(null);
  React.useEffect(() => {
    const on = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (!lines.some(l => l.id === id)) return;
      setOpen(id);
      requestAnimationFrame(() => {
        const row = ref.current && ref.current.querySelector<HTMLElement>('[data-line="' + id + '"]');
        if (row) {
          scrollToPart(row);
          const b = row.querySelector<HTMLElement>('button');
          if (b) b.focus({ preventScroll: true });
        }
      });
    };
    window.addEventListener(OPEN_LINE, on);
    return () => window.removeEventListener(OPEN_LINE, on);
  });
  const row = (l: typeof lines[number]) => (
    <AccordionRow key={l.id} id={l.id} kind="line" name={loc(l.name)} line={grouped ? loc(STUDIO_LINE_TEXT[l.id].line) : undefined}
      meta={lineWorks(l.films, l.animated) + ' · ' + loc(l.studio)}
      thumbs={l.films.map(f => f.id)} open={open === l.id} onToggle={() => setOpen(open === l.id ? null : l.id)} phone={phone}
      body={grouped ? <LineBody id={l.id} films={l.films} phone={phone}/> : undefined}>
      {l.films.map(f => <OutsideCard key={f.id} f={f}/>)}
    </AccordionRow>
  );
  if (grouped) {
    // The complete guide: live action, then animated (Andre, 2026-12-17).
    const groups = [lines.filter(l => !l.animated), lines.filter(l => l.animated)].filter(g => g.length);
    return (
      <section ref={ref} className={cn('ex-outside-all flex flex-col', phone ? 'mt-4' : 'mt-6')} aria-labelledby="ex-outside">
        <h3 id="ex-outside" className={EYEBROW}>{tr('explainer.allLines', { n: films.length })}</h3>
        {groups.map((g, i) => {
          const gf = g.flatMap(l => l.films);
          const label = tr(g[0].animated ? 'explainer.groupAnimated' : 'explainer.groupLive', { lines: tr('explainer.linesCount', { n: g.length }), works: worksCount(gf) });
          return (
            <div key={i} className="ex-outside-group flex flex-col" role="group" aria-label={label}>
              <p className={cn(EYEBROW, 'border-b border-border pt-4 pb-3')}>{label}</p>
              {g.map(row)}
            </div>
          );
        })}
      </section>
    );
  }
  const count = tr(lineWord === 'sony' ? 'explainer.outsideSonyLines' : 'explainer.outsideLines', { n: lines.length }) + ' · ' + worksCount(films);
  return (
    <section ref={ref} className={cn('flex flex-col', phone ? 'mt-4' : 'mt-6')} aria-labelledby="ex-outside">
      <h3 id="ex-outside" className={cn(EYEBROW, 'border-b border-border pb-3')}>{count}</h3>
      {lines.map(row)}
    </section>
  );
}

// ---- The complete guide: seven eras ----------------------------------------

/** The MCU's titles by story era (window.MCU_storyEras), each era a row with
 *  how many you've seen; open, its posters open their details. */
function EraRows({ phone, h }: { phone: boolean; h: ExplainerHandlers }) {
  const { isSeen } = window.useCollection() as unknown as { isSeen: (id: string) => boolean };
  const [open, setOpen] = React.useState<number | null>(null);
  const E = window.MCU_storyEras;
  const eraOf = E.eraOf(window.TITLES);
  const byEra = E.eras.map((_, i) => window.TITLES.filter(t => eraOf[t.id] === i).sort((a, b) => a.chronOrder - b.chronOrder));
  return (
    <section id="ex-eras" className={cn('ex-eras flex scroll-mt-6 flex-col', phone ? 'mt-2' : 'mt-1')} aria-labelledby="ex-eras-title">
      <h3 id="ex-eras-title" className={cn(EYEBROW, 'pb-1')}>{tr('explainer.erasTitle', { n: byEra.length, works: tr('explainer.titlesCount', { n: window.TITLES.length }) })}</h3>
      {byEra.map((titles, i) => {
        const seen = titles.filter(t => isSeen(t.id)).length;
        const meta = [tr('explainer.titlesCount', { n: titles.length }), E.years(i), tr('explainer.seenOf', { seen, n: titles.length })].filter(Boolean).join(' · ');
        return (
          <AccordionRow key={i} id={String(i)} kind="era" name={E.name(i)} meta={meta} thumbs={titles.map(t => t.id)}
            open={open === i} onToggle={() => setOpen(open === i ? null : i)} phone={phone}>
            {titles.map(t => (
              <li key={t.id} className="ex-era-title flex min-w-0 flex-col gap-2" data-title={t.id}>
                <PosterButton id={t.id} onTitle={h.onTitle} className="w-full"/>
                <span className="flex flex-col">
                  <span className="text-caption font-semibold text-foreground">{window.MCU_I18N.titleName(t)}</span>
                  <span className="text-caption text-muted-foreground">{t.year}</span>
                </span>
              </li>
            ))}
          </AccordionRow>
        );
      })}
    </section>
  );
}

// ---- The complete guide: the poster skyline --------------------------------

/** Measures an element's width (the charts draw to it). */
function useWidth<T extends HTMLElement>(): [React.RefObject<T>, number] {
  const ref = React.useRef<T>(null);
  const [w, setW] = React.useState(0);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref as React.RefObject<T>, w];
}

/** The year span both charts draw: the first outside work to the last MCU
 *  title, and the first year from which everything is still to come. */
function chartYears() {
  const today = todayISO();
  const from = Math.min(...OUTSIDE_MCU.map(f => f.year), ...window.TITLES.map(t => t.year));
  const to = Math.max(...OUTSIDE_MCU.map(f => f.year), ...window.TITLES.map(t => t.year));
  let upcoming = to + 1;
  for (let y = to; y >= from; y--) {
    const ts = window.TITLES.filter(t => t.year === y);
    if (ts.length && ts.every(t => (t.release || '') > today)) upcoming = y; else break;
  }
  return { from, to, upcoming, today };
}
/** The years under both charts: the decades, less any that would touch the
 *  first or the last year. */
const YEAR_TICKS = (from: number, to: number) => [from, ...[1980, 1990, 2000, 2010, 2020].filter(y => y > from + 4 && y < to - 2), to];

/** The hero's poster skyline (the approved board, "hero figure · poster
 *  skyline"): one column per release year, the MCU's posters stacked above
 *  the line, the outside works below. On desktop a poster grows on hover,
 *  pushing its neighbors aside, with its name; the side you point at stays
 *  sharp and the other fades to 30%. A catalog poster opens its details. */
/** On phones the whole span would leave each poster a few pixels wide, so the
 *  chart keeps this column width and scrolls sideways, opening on the newest
 *  years, with its two labels above and below it. 28px a year leaves posters
 *  24 × 36, easy to tap without filling the screen (Andre, 2026-12-17: "The
 *  titles are still small and hard to click", at 28 × 42 "Maybe a bit too
 *  big now?", then at 20 × 30 "slightly bigger… Something in between"). Two pills name the halves at the
 *  left edge while the years scroll by ("I am missing the labels MCU vs
 *  outside. Maybe that's a persistent pill somehow?"). */
const SKY_PHONE_STEP = 28;
function Skyline({ phone, h }: { phone: boolean; h: ExplainerHandlers }) {
  const [ref, measured] = useWidth<HTMLDivElement>();
  const scroller = React.useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = React.useState(false);
  const [side, setSide] = React.useState<'mcu' | 'out' | null>(null);
  const [pt, setPt] = React.useState<{ x: number; y: number } | null>(null);
  const { from, to, upcoming, today } = chartYears();
  const years = to - from + 1;
  const W = phone ? years * SKY_PHONE_STEP : measured;
  const step = W / years;
  // Desktop posters stop growing at 26px wide, so a wide screen spreads the
  // years out rather than making the chart much taller.
  const pw = Math.max(4, phone ? step - 4 : Math.min(step - 6, 26));
  const ph = pw * 1.5;
  const vg = 2;
  const big = { w: 52, h: 78 };
  const mcu = window.TITLES.slice().sort((a, b) => (a.release || '').localeCompare(b.release || ''));
  const laneOrder = lanesOrder();
  const out = OUTSIDE_MCU.slice().sort((a, b) => a.year - b.year || laneOrder.indexOf(a.line) - laneOrder.indexOf(b.line));
  const cols = Array.from({ length: years }, (_, i) => ({
    year: from + i,
    mcu: mcu.filter(t => t.year === from + i),
    out: out.filter(f => f.year === from + i),
  }));
  const maxUp = Math.max(...cols.map(c => c.mcu.length));
  const maxDown = Math.max(...cols.map(c => c.out.length));
  const above = maxUp * (ph + vg);
  // Phones pin a pill on each side of the line, a legend that stays at the
  // left edge as the years scroll: "The MCU" above it, clear of the posters,
  // and "Outside the MCU" below it. The year ticks run down past that pill
  // to the years, and the outside posters start under them (Andre,
  // 2026-12-17, drawn as "( THE MCU ) / ---|--- / ( OUTSIDE MCU ) / | /
  // 2000"; "the mcu doesn't have to be so close to the middle line either").
  // Desktop has the same pills, each with its count beside it, in place of
  // the two labels in the chart's far corners (Andre, 2026-12-17: "these
  // labels here floating on the opposite ends of the graph with all that
  // white space isn't really working").
  // On phones "The MCU" sits 12px from the line to the lower pill's 8: its
  // shadow falls toward the line and eats about 4px, so the two gaps look
  // even (Andre, 2026-12-17: at 8 it looked "too close", at 16 "too far
  // from the line, uneven visual gap compared to the bottom pill").
  // No visible eyebrow: at the figure's top it floated, and over the legend
  // it crowded it (Andre, 2026-12-17: "too crowded, lets remove it"); the
  // years on the line say what it said, and screen readers still get it as
  // the figure's caption.
  const PILL = { h: 24, gap: 8, up: phone ? 12 : 8, clear: phone ? 16 : 8 };
  const TICK = PILL.gap + PILL.h + 10;
  const YEARS = TICK + 2;
  const gapUp = PILL.up + PILL.h + PILL.clear;
  const gapDown = YEARS + 18 + 10;
  const below = maxDown * (ph + vg);
  // "Upcoming", under the last years, goes below any outside posters its 62px
  // would touch (the columns narrowed when the chart started in 1977).
  const inTheWay = Math.max(0, ...cols.filter((_, i) => (years - i) * step < 62 + step).map(c => c.out.length));
  const axisY = above + gapUp;
  const height = axisY + gapDown + below;
  const reduced = !!(window.MCU_MOTION && window.MCU_MOTION.reduced());
  const fade = (s: 'mcu' | 'out') => side && side !== s ? 'opacity-30' : '';
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phone || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - r.top;
    setSide(y < axisY + gapDown / 2 ? 'mcu' : 'out');
    setPt({ x: e.clientX - r.left, y });
  };
  // The magnifier, on desktop with a mouse (Andre, 2026-12-17: "when you're
  // getting closer to the other card, it slowly grows like a magnet
  // (something similar to the Magnifying effect on the iOS icon bar)", and
  // the hover "loses its effect when the cursor crosses the gap between
  // posters"). The pointer drives it, not a poster: each poster on its side
  // of the line grows with its closeness to it, up to the size a hovered
  // poster had, its column widening to fit while the rest narrow a little so
  // the chart keeps its width. As in the dock, closeness is measured on the
  // posters' resting grid, so a poster pushed along by its growing
  // neighbors doesn't run from the pointer; and the grid has no gaps, so the
  // poster whose slot the pointer is in stays the hovered one between
  // posters too. With reduced motion only the hovered poster grows.
  const M = big.w / pw;
  const SX = step * 1.3, SY = (ph + vg) * 0.75;
  let scale = new Map<string, number>();
  let widths = cols.map(() => step);
  let hover: string | null = null;
  if (!phone && pt && side) {
    const onMcu = side === 'mcu';
    const restY = (k: number) => onMcu ? above - ph / 2 - k * (ph + vg) : axisY + gapDown + ph / 2 + k * (ph + vg);
    const w: number[] = [];
    let best = Infinity;
    cols.forEach((c, i) => {
      const ids = onMcu ? c.mcu.map(t => t.id) : c.out.map(f => f.id);
      const dx = (i + 0.5) * step - pt.x;
      const fx = Math.exp(-((dx / SX) ** 2));
      let top = 1;
      ids.forEach((id, k) => {
        const dy = restY(k) - pt.y;
        const v = reduced ? 1 : 1 + (M - 1) * fx * Math.exp(-((dy / SY) ** 2));
        scale.set(id, v); top = Math.max(top, v);
        // Its slot: the column's width, a row's height, and the top poster's
        // slot reaches on to where its growth takes it.
        const reach = (ph + vg) / 2 + (k === ids.length - 1 ? ph * (M - 1) : 0);
        const away = onMcu ? dy : -dy; // > 0: the pointer is past its center, away from the line
        if (Math.abs(dx) <= step / 2 && (away >= 0 ? away <= reach : -away <= (ph + vg) / 2) && dx * dx + dy * dy < best) { best = dx * dx + dy * dy; hover = id; }
      });
      w.push(step + pw * (top - 1));
    });
    if (reduced && hover) {
      const h0: string = hover;
      scale = new Map([[h0, M]]);
      w.splice(0, w.length, ...cols.map(c => step + (c.mcu.some(t => t.id === h0) || c.out.some(f => f.id === h0) ? pw * (M - 1) : 0)));
    }
    const k = W / w.reduce((x0, y0) => x0 + y0, 0);
    widths = w.map(v => v * k);
  }
  const hoverMcu = !!hover && !!titleById(hover);
  const n = window.TITLES.length;
  const mcuFrom = Math.min(...window.TITLES.map(t => t.year));
  // The hover card, the Connections time bar's (Andre, 2026-12-17: "On
  // the hovers, can we add the posters?"): the poster, then the name and two
  // lines. It opens on the poster's left in the right part of the chart.
  const tip = (id: string, name: string, lines: string[], flip: boolean) => (
    <span className={cn('pointer-events-none absolute top-1/2 z-20 flex w-max max-w-[360px] -translate-y-1/2 items-center gap-2.5 rounded-xl border border-border bg-popover py-2.5 pr-3.5 pl-2 text-popover-foreground shadow-md', flip ? 'right-full mr-2' : 'left-full ml-2')}>
      <PosterImg id={id} className="flex-none rounded-[4px]" style={{ width: 28, height: 42 }}/>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-label font-semibold text-foreground">{name}</span>
        {lines.map(l => <span key={l} className="text-caption text-muted-foreground">{l}</span>)}
      </span>
    </span>
  );
  const poster = (id: string, isMcu: boolean, name: string, lines: string[], soon: boolean, col: number) => {
    const on = hover === id;
    const v = scale.get(id) ?? 1;
    const style = { width: pw * v, height: ph * v, transition: reduced ? 'none' : 'width 90ms ease-out, height 90ms ease-out, opacity 150ms' };
    const img = <PosterImg id={id} className="size-full rounded-[2px]"/>;
    const common = {
      'data-sky': id, style,
      className: cn('relative block flex-none rounded-[2px] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-border', soon && !on && 'opacity-50', on && 'z-10 shadow-card-hover'),
    };
    const card = on && tip(id, name, lines, (col + 0.5) / cols.length > 0.6);
    return isMcu
      ? <button key={id} type="button" tabIndex={-1} {...common} className={cn(common.className, 'cursor-pointer')} onClick={() => h.onTitle(id)}>{img}{card}</button>
      : <button key={id} type="button" tabIndex={-1} {...common} data-sky-out="" className={cn(common.className, 'cursor-pointer')} onClick={() => openOutsideWork(id)}>{img}{card}</button>;
  };
  const x = (year: number) => (year - from + 0.5) * step;
  // Phones open on the newest years; earlier ones are a swipe to the left.
  React.useLayoutEffect(() => {
    const el = scroller.current;
    if (phone && el) el.scrollLeft = el.scrollWidth;
  }, [phone]);
  const outTo = Math.max(...OUTSIDE_MCU.map(f => f.year));
  // Each pill has its count beside it, shorter on phones, where the two
  // labels above and below the chart used to say it (Andre, 2026-12-17:
  // the labels on opposite sides "also needs to be fixed on mobile").
  const pills = (W > 0 ? [
    ['mcu', 'explainer.skyMcu', { top: axisY - PILL.up - PILL.h }, tr(phone ? 'explainer.skyMcuCountShort' : 'explainer.skyMcuCount', { n, from: mcuFrom })],
    ['out', 'explainer.skyOut', { top: axisY + PILL.gap }, tr(phone ? 'explainer.skyOutCountShort' : 'explainer.skyOutCount', { n: OUTSIDE_MCU.length, lines: STUDIO_LINES.length, from, to: outTo })],
  ] as const : []).map(([k, key, pos, count]) => (
    <span key={k} data-sky-pill={k} aria-hidden="true" style={pos}
      className={cn('pointer-events-none absolute flex items-center gap-2.5', phone ? 'left-4' : 'left-0 transition-opacity duration-150 motion-reduce:transition-none', !phone && fade(k))}>
      <span className="ex-sky-pill flex h-6 flex-none items-center gap-1.5 rounded-full border border-border bg-background pr-2.5 pl-2 text-caption font-semibold whitespace-nowrap text-foreground shadow-sm">
        {/* Red for the MCU, the muted gray of everything outside it. */}
        <span className={cn('size-2 flex-none rounded-full', k === 'mcu' ? 'bg-(--brand)' : 'bg-muted-foreground')}/>
        {tr(key)}
      </span>
      <span className="-ml-1 bg-background px-1 text-caption whitespace-nowrap text-muted-foreground">{count}</span>
    </span>
  ));
  const chart = (
      <div ref={ref} className={cn('relative select-none', phone ? 'flex-none' : 'w-full', hover && 'cursor-pointer')} style={{ height: W ? height : 580, width: phone ? W : undefined }}
        onPointerMove={onMove} onPointerLeave={() => { setSide(null); setPt(null); }}
        // A click in the gap beside a poster opens the one the card is for.
        onClick={e => { if (hover && !(e.target as Element).closest('button[data-sky]')) { if (hoverMcu) h.onTitle(hover); else openOutsideWork(hover); } }}>
        {W > 0 && <>
          {/* The line, its ticks and years; dashed where everything is still to come. */}
          <div aria-hidden="true">
            <span className="absolute left-0 h-px bg-foreground" style={{ top: axisY, width: (upcoming - from) * step }}/>
            {upcoming <= to && <span className="absolute h-0 border-t border-dashed border-foreground" style={{ top: axisY, left: (upcoming - from) * step, right: 0 }}/>}
            {YEAR_TICKS(from, to).map(y => (
              <React.Fragment key={y}>
                <span className="absolute w-px bg-foreground" style={{ top: axisY, left: x(y), height: TICK }}/>
                <span className="absolute text-caption font-medium text-muted-foreground tabular-nums"
                  style={{ top: axisY + YEARS, left: y === to ? undefined : x(y), right: y === to ? 0 : undefined, transform: y === from || y === to ? undefined : 'translateX(-50%)' }}>{y}</span>
              </React.Fragment>
            ))}
            {upcoming <= to && !phone && <span className="absolute right-0 text-caption text-muted-foreground" style={{ top: axisY + gapDown + 4 + inTheWay * (ph + vg) }}>{tr('explainer.upcoming')}</span>}
          </div>
          {/* Desktop's legend: a pill on each side of the line, at its left
              end, over the ticks (phones pin theirs over the scroller). */}
          {!phone && pills}
          {/* The columns, each as wide as the magnifier makes it. */}
          <div className="absolute inset-x-0 top-0 flex" aria-hidden="true">
            {cols.map((c, i) => (
              <div key={c.year} className="flex flex-none flex-col items-center" data-year={c.year}
                style={{ width: widths[i], transition: reduced ? 'none' : 'width 90ms ease-out' }}>
                <div className={cn('flex flex-col-reverse items-center transition-opacity duration-150 motion-reduce:transition-none', fade('mcu'))} style={{ height: above, gap: vg }}>
                  {c.mcu.map(t => poster(t.id, true, window.MCU_I18N.titleName(t), [t.year + ' · ' + kindWord(t.type), tr('explainer.skyDetails')], (t.release || '') > today, i))}
                </div>
                <div style={{ height: gapUp + gapDown }}/>
                <div className={cn('flex flex-col items-center transition-opacity duration-150 motion-reduce:transition-none', fade('out'))} style={{ gap: vg }}>
                  {c.out.map(f => poster(f.id, false, loc(f.name), [f.year + ' · ' + kindWord(f.kind), lineName(f.line)], false, i))}
                </div>
              </div>
            ))}
          </div>
        </>}
      </div>
  );
  return (
    // On desktop the figure is wider than the page's 1128px column, up to
    // 1600px, centered, the page margin kept at each side, its caption moving
    // out with it (Andre, 2026-12-17: "Could the skyline graph grow wider and
    // go further left and right, on larger screens?").
    <figure className={cn('ex-skyline m-0 flex flex-col', phone ? 'gap-3 pt-2' : 'ex-sky-wide relative left-1/2 w-[min(100rem,calc(100vw-2*var(--grid-margin)))] -translate-x-1/2 gap-4 pt-4')}>
      {/* Read out only; the years on the line show it. */}
      <figcaption className="sr-only">{tr('explainer.skyTitle', { from, to })}</figcaption>
      <p className="sr-only">{tr('explainer.skyAria', { n, outside: OUTSIDE_MCU.length, from, to })}</p>
      {phone ? <>
        {/* Edge to edge, the left side fading once there is more to the left;
            the pills stay put over it, and taps go through them. */}
        <div className="relative -mx-4">
          <div ref={scroller} className={cn('ex-sky-scroll flex overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
            scrolled && '[mask-image:linear-gradient(to_right,transparent,black_32px)]')}
            onScroll={e => setScrolled(e.currentTarget.scrollLeft > 4)}>
            {chart}
          </div>
          {pills}
        </div>
      </> : chart}
    </figure>
  );
}

// ---- The complete guide: every studio line's lane --------------------------

/** The lanes' order: each line by its first release (ties keep STUDIO_LINES'
 *  order), the MCU apart on top. */
function lanesOrder(): string[] {
  const first = (id: string) => Math.min(...OUTSIDE_MCU.filter(f => f.line === id).map(f => f.year));
  return STUDIO_LINES.map((l, i) => ({ id: l.id, y: first(l.id), i })).sort((a, b) => a.y - b.y || a.i - b.i).map(l => l.id);
}

/** Every studio line by release year (the approved board, "figure · studio
 *  line lanes"): the MCU on top, then each line from its first film to its
 *  last, a dot per year, bigger for more titles. A line's name opens its row
 *  below. The crossings into the MCU (`spoils`) show in Rewatching. */
function StudioLanes({ phone, spoils }: { phone: boolean; spoils: string[] }) {
  const sp = useSpoilers();
  const [ref, W] = useWidth<HTMLDivElement>();
  const { from, to, upcoming, today } = chartYears();
  const crossings = sp.open(spoils);
  const ids = lanesOrder();
  const lines = ids.map(id => {
    const l = STUDIO_LINES.find(s => s.id === id)!;
    return { id, name: loc(l.name), films: OUTSIDE_MCU.filter(f => f.line === id) };
  });
  // Geometry: desktop names on the left, the plot to their right; phones put
  // each name above its lane, full width.
  const x0 = phone ? 6 : 278;
  const x1 = Math.max(x0 + 10, W - (phone ? 8 : 10));
  const step = (x1 - x0) / (to - from);
  const x = (y: number) => x0 + (y - from) * step;
  const mcuY = phone ? 32 : 18;
  const divider = phone ? 50 : 46;
  const rowY = (i: number) => (phone ? 90 + i * 46 : 74 + i * 36);
  const axisY = rowY(lines.length - 1) + (phone ? 26 : 24);
  const height = axisY + 26;
  // A ring grows with that year's titles but never past the year's own slot (one year's
  // width less a 1.5px gap), so neighbors no longer pile up (Andre, 2026-12-17: "do we
  // need all these dots heavily overlapping?"). On phones a year is ~8px, so every ring there is the same size.
  const dot = (n: number, mcu: boolean) => Math.max(4, Math.min((mcu ? 5.4 : 4.4) + 1.6 * n, step - 1.5));
  const perYear = (ys: number[]) => {
    const m = new Map<number, number>();
    ys.forEach(y => m.set(y, (m.get(y) || 0) + 1));
    return [...m.entries()].sort((a, b) => a[0] - b[0]);
  };
  const mcuYears = perYear(window.TITLES.map(t => t.year));
  const mcuSoon = (y: number) => window.TITLES.filter(t => t.year === y).every(t => (t.release || '') > today);
  const open = (id: string) => window.dispatchEvent(new CustomEvent(OPEN_LINE, { detail: id }));
  const toEras = () => goToPart(document.getElementById('ex-eras'));
  // Desktop, mouse or keyboard: a bubble listing every title in the studio line under the
  // pointer (Andre, 2026-12-19: "a hover bubble that shows all the titles for each studio
  // line. Clicking the link would still shoot you down to the accordion section"). The whole
  // row is the target, name to last ring; a click anywhere on it opens that line's accordion.
  // Phones keep the tap straight to the accordion, which lists the same titles.
  const [tipLine, setTipLine] = React.useState<{ i: number; px: number } | null>(null);
  // The line under the pointer darkens and the rest of the chart steps back (Andre,
  // 2026-12-28: "maybe that gets darker, or the other ones fade away a bit?"). Names keep
  // their full strength, so they stay readable while you move down the list.
  const hot = !phone && tipLine ? lines[tipLine.i].id : null;
  const ease = 'transition-[opacity,stroke] duration-150 motion-reduce:transition-none';
  const fade = (id: string) => cn(ease, hot && hot !== id && 'opacity-25');
  const rowAt = (y: number) => {
    const i = Math.round((y - rowY(0)) / (rowY(1) - rowY(0)));
    return i >= 0 && i < lines.length && Math.abs(y - rowY(i)) <= (rowY(1) - rowY(0)) / 2 ? i : -1;
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phone || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const i = rowAt(e.clientY - r.top);
    setTipLine(i < 0 ? null : { i, px: e.clientX - r.left });
  };
  const onRowClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (phone || !tipLine || (e.target as HTMLElement).closest('button')) return;
    open(lines[tipLine.i].id);
  };
  const lineCard = (i: number, px: number) => {
    const l = lines[i];
    const films = [...l.films].sort((a, b) => a.year - b.year);
    const two = films.length > 7;
    const w = two ? 580 : 300;
    const left = Math.max(x0, Math.min(px + 16, W - w));
    const below = i < lines.length / 2;
    const place = below ? { top: rowY(i) + 18 } : { bottom: height - (rowY(i) - 18) };
    return (
      <div data-lane-card={l.id} aria-hidden="true"
        className="pointer-events-none absolute z-20 flex flex-col gap-2.5 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-md"
        style={{ left, width: w, ...place }}>
        <p className="m-0 flex items-baseline gap-2">
          <span className="text-label font-semibold text-foreground">{l.name}</span>
          <span className="text-caption text-muted-foreground tabular-nums">{films.length}</span>
        </p>
        <ul className={cn('m-0 grid list-none gap-x-4 gap-y-2 p-0', two ? 'grid-flow-col grid-cols-2' : 'grid-cols-1')}
          style={two ? { gridTemplateRows: `repeat(${Math.ceil(films.length / 2)}, auto)` } : undefined}>
          {films.map(f => (
            <li key={f.id} className="flex min-w-0 items-center gap-2.5">
              <PosterImg id={f.id} className="flex-none rounded-[2px]" style={{ width: 20, height: 30 }}/>
              <span className="flex min-w-0 flex-col">
                <span className="text-caption font-medium text-balance text-foreground">{loc(f.name)}</span>
                <span className="text-caption text-muted-foreground tabular-nums">{f.year} · {kindWord(f.kind)}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  };
  const label = (id: string, name: string, count: number, top: number, onClick: () => void, mcu: boolean, i = -1) => {
    const posters = LANE_POSTERS[id as keyof typeof LANE_POSTERS] || [];
    return (
      <div key={id} className="absolute left-0 flex items-center" style={{ top, width: phone ? '100%' : 252, height: 27 }}>
        <span className="relative mr-2.5 flex-none" style={{ width: 18 + (posters.length - 1) * 9, height: 27 }} aria-hidden="true">
          {posters.map((p, i) => (
            <span key={p} className="absolute top-0 overflow-hidden rounded-[2px] ring-1 ring-background" style={{ left: i * 9, width: 18, height: 27 }}>
              <PosterImg id={p} className="size-full"/>
            </span>
          ))}
        </span>
        <button type="button" onClick={onClick} data-lane={id}
          onFocus={() => { if (!phone && i >= 0) setTipLine({ i, px: 236 }); }} onBlur={() => setTipLine(null)}
          className={cn('ex-lane-link min-w-0 cursor-pointer truncate rounded-sm text-left text-label font-medium text-foreground underline decoration-1 underline-offset-[3px] hover:text-(--brand-text)', mcu && 'font-semibold', phone && 'bg-background', FOCUS)}>
          {phone ? name + ' · ' + count : name}
        </button>
        {!phone && <span className="ml-auto pl-3 text-label text-muted-foreground tabular-nums">{count}</span>}
      </div>
    );
  };
  // A line's crossing into the MCU, and its dot there. Several share a path, so they fade
  // as one group (each fading alone would add up where they meet) and the hovered line's
  // own is drawn again on top.
  const joinPath = (j: typeof LINE_JOINS[number], onTop = false) => {
    const li = lines.findIndex(l => l.id === j.line);
    const t = titleById(j.title);
    if (li < 0 || !t) return null;
    // From the line's last title, or its own lane where it runs past the crossing.
    const last = Math.min(t.year, Math.max(...lines[li].films.map(f => f.year)));
    const y = rowY(li);
    const dash = j.visit ? '3 3' : undefined;
    return (
      <g key={j.line} data-join={onTop ? undefined : j.line} data-join-hot={onTop ? j.line : undefined} stroke={`var(${j.color})`} strokeWidth={1.5} fill="none">
        <line x1={x(last)} x2={x(t.year)} y1={y} y2={y} strokeDasharray={dash}/>
        <line x1={x(t.year)} x2={x(t.year)} y1={y} y2={mcuY} strokeDasharray={dash}/>
      </g>
    );
  };
  const joinDot = (j: typeof LINE_JOINS[number]) => {
    const t = titleById(j.title);
    return t ? <circle key={j.line} cx={x(t.year)} cy={mcuY} r={3.5} fill={`var(${j.color})`}/> : null;
  };
  return (
    <figure className={cn('ex-lanes relative m-0 flex flex-col', phone ? 'my-4 gap-3' : 'left-1/2 my-8 w-[min(70rem,calc(100vw-2*var(--grid-margin)))] -translate-x-1/2 gap-4')}>
      <figcaption className={EYEBROW}>{tr('explainer.lanesTitle')}</figcaption>
      <div ref={ref} className={cn('relative w-full', tipLine && 'cursor-pointer')} style={{ height }}
        onPointerMove={onMove} onPointerLeave={() => setTipLine(null)} onClick={onRowClick}>
        {W > 0 && <>
          <svg className="pointer-events-none absolute inset-0" width={W} height={height} aria-hidden="true" overflow="visible">
            <line x1={0} x2={W} y1={divider + 0.5} y2={divider + 0.5} stroke="var(--border)" strokeWidth={1}/>
            {/* Joins first, so the dots sit on top. */}
            {crossings && <g className={fade('joins')}>{LINE_JOINS.map(j => joinPath(j))}</g>}
            {crossings && LINE_JOINS.filter(j => j.line === hot).map(j => joinPath(j, true))}
            <g data-lane-line="mcu" className={fade('mcu')}>
            {/* The MCU: thick, solid to the last year with a release, then dashed. */}
            <line x1={x(mcuYears[0][0])} x2={x(Math.min(upcoming - 1, to))} y1={mcuY} y2={mcuY} stroke="var(--foreground)" strokeWidth={1.5}/>
            {upcoming <= to && <line x1={x(upcoming - 1)} x2={x(to)} y1={mcuY} y2={mcuY} stroke="var(--foreground)" strokeWidth={1.5} strokeDasharray="3 3"/>}
            {/* Same 1.5 stroke as the studio lanes: the heavier 3/2 read as clunky (Andre, 2026-12-17: "thicker than the ones below, making them feel heavier and less refined"); the MCU still leads by color and bigger rings. */}
            {mcuYears.map(([y, n]) => (
              <circle key={y} cx={x(y)} cy={mcuY} r={dot(n, true) / 2} fill="var(--background)" stroke="var(--foreground)" strokeWidth={1.5} opacity={mcuSoon(y) ? 0.5 : 1}/>
            ))}
            </g>
            {crossings && <g className={fade('joins')}>{LINE_JOINS.map(joinDot)}</g>}
            {crossings && LINE_JOINS.filter(j => j.line === hot).map(joinDot)}
            {lines.map((l, i) => {
              const ys = perYear(l.films.map(f => f.year));
              const y = rowY(i);
              const ink = hot === l.id ? 'var(--foreground)' : 'var(--muted-foreground)';
              return (
                <g key={l.id} data-lane-line={l.id} className={fade(l.id)}>
                  {ys.length > 1 && <line x1={x(ys[0][0])} x2={x(ys[ys.length - 1][0])} y1={y} y2={y} className={ease} stroke={ink} strokeWidth={1.5}/>}
                  {ys.map(([yr, n]) => <circle key={yr} cx={x(yr)} cy={y} r={dot(n, false) / 2} fill="var(--background)" className={ease} stroke={ink} strokeWidth={1.5}/>)}
                </g>
              );
            })}
            <line x1={phone ? 0 : x0 - 10} x2={x(upcoming - 0.5)} y1={axisY + 0.5} y2={axisY + 0.5} stroke="var(--border)" strokeWidth={1}/>
            <line x1={x(upcoming - 0.5)} x2={W} y1={axisY + 0.5} y2={axisY + 0.5} stroke="var(--border)" strokeWidth={1} strokeDasharray="3 3"/>
          </svg>
          {label('mcu', tr('explainer.skyMcu'), window.TITLES.length, phone ? 0 : mcuY - 13.5, toEras, true)}
          {lines.map((l, i) => label(l.id, l.name, l.films.length, phone ? rowY(i) - 34 : rowY(i) - 13.5, () => open(l.id), false, i))}
          {!phone && tipLine && lineCard(tipLine.i, tipLine.px)}
          {YEAR_TICKS(from, to).map(y => (
            <span key={y} aria-hidden="true" className="absolute text-caption text-muted-foreground tabular-nums"
              style={{ top: axisY + 6, left: y === to ? undefined : y === from ? x(y) - (phone ? 6 : 10) : x(y), right: y === to ? 0 : undefined, transform: y === from || y === to ? undefined : 'translateX(-50%)' }}>{y}</span>
          ))}
        </>}
      </div>
      <div className="ex-lanes-legend flex flex-col gap-1.5">
        {crossings && JOIN_LEGENDS.map(k => LINE_JOINS.find(j => j.legend === k)!).map(j => (
          <p key={j.legend} className="m-0 flex items-start gap-2 text-label text-muted-foreground" data-legend={j.legend}>
            <svg width="20" height="18" viewBox="0 0 20 18" className="flex-none" aria-hidden="true">
              <line x1="0" x2="20" y1="9" y2="9" stroke={`var(${j.color})`} strokeWidth="1.5" strokeDasharray={j.visit ? '3 3' : undefined}/>
            </svg>
            <span>{tr('explainer.legend.' + j.legend)}</span>
          </p>
        ))}
        <p className="m-0 text-label text-muted-foreground">{(crossings ? tr('explainer.legend.dashed') + ' ' : '') + tr('explainer.legend.note')}</p>
      </div>
    </figure>
  );
}

// ---- Banners at the end of a chapter ---------------------------------------

/** Library "Part · Marvel on screen banner": six posters (four on phones),
 *  a kicker, the title, one line and a button. */
function MarvelBanner({ phone, cls, labelId, posters, kicker, title, blurb, action, onAction }: {
  phone: boolean; cls: string; labelId: string; posters: string[]; kicker: string; title: string; blurb: string; action: string; onAction: () => void;
}) {
  return (
    <div role="note" className={cn(cls, 'flex flex-col rounded-[14px] bg-muted', phone ? 'mt-6 gap-5 p-5' : 'mt-8 gap-7 p-8')} aria-labelledby={labelId}>
      <span className="flex gap-2" aria-hidden="true">
        {posters.map(id => <AnyPoster key={id} id={id} className={cn('min-w-0 flex-1', phone ? 'max-w-[73px]' : 'max-w-24')}/>)}
      </span>
      <span className="flex flex-col items-start gap-3">
        <span className="text-label font-semibold tracking-[0.5px] text-(--brand-text) uppercase">{kicker}</span>
        <h3 id={labelId} className="m-0 font-display text-banner font-normal text-balance text-foreground">{title}</h3>
        <p className="m-0 text-body text-pretty text-muted-foreground">{blurb}</p>
        <Button size="lg" className="mt-1" onClick={onAction}>{action}</Button>
      </span>
    </div>
  );
}

/** The complete guide banner, the "see all" after an explainer's studio line
 *  rows (🚧 33, Round 5): it opens the complete guide. */
function GuideBanner({ phone, onExplainer }: { phone: boolean; onExplainer: (id: string) => void }) {
  const mcu = window.TITLES.length;
  return (
    <MarvelBanner phone={phone} cls="ex-guide-banner" labelId="ex-guide-banner" posters={phone ? COMPLETE_GUIDE.phonePosters : COMPLETE_GUIDE.posters}
      kicker={tr('explainer.guideKicker', { n: mcu + COMPLETE_GUIDE.outside })} title={tr('explainer.guideTitle')}
      blurb={tr('explainer.guideBlurb', { mcu, outside: COMPLETE_GUIDE.outside, lines: COMPLETE_GUIDE.lines })}
      action={tr('explainer.guideOpen')} onAction={() => onExplainer(COMPLETE_GUIDE.id)}/>
  );
}

/** Another explainer's banner, closing a page (the complete guide's last
 *  chapter leads to The Multiverse, explained). */
function ExplainerBanner({ id, posters, phone, onExplainer }: { id: string; posters: string[]; phone: boolean; onExplainer: (id: string) => void }) {
  const sp = useSpoilers();
  const ex = explainerById(id);
  if (!ex) return null;
  return (
    <MarvelBanner phone={phone} cls="ex-next-banner" labelId={'ex-next-' + id} posters={phone ? posters.slice(0, 4) : posters}
      kicker={tr('explainer.kicker', { n: ex.minutes })} title={loc(ex.title)} blurb={loc(sp.pick(ex.dek, ex.dekFirst, ex.dekSpoils))}
      action={tr('explainer.read')} onAction={() => onExplainer(id)}/>
  );
}

// ---- More explainers: Explainer cards ---------------------------------------

/** Library "Explainer card" (Large; Small on phones): three whole posters on a
 *  muted band, then the reading time and day (or "Coming soon"), title and
 *  one line; small, one poster beside the words.
 *  A coming-soon card opens nothing. */
function ExplainerCard({ ex, soon, phone, onOpen }: { ex?: Explainer; soon?: ComingSoon; phone: boolean; onOpen: (id: string) => void }) {
  const sp = useSpoilers();
  const item = ex || soon;
  if (!item) return null;
  const title = loc(item.title);
  const dek = ex ? loc(sp.pick(ex.dek, ex.dekFirst, ex.dekSpoils)) : loc(item.dek);
  const kicker = ex ? readAndDay(ex) : tr('explainer.comingSoon');
  const pics = ex && ex.pictures;
  const open = (
    ex
      ? <button type="button" className="ex-card-open cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-[14px] focus-visible:after:ring-3 focus-visible:after:ring-ring/50" onClick={() => onOpen(ex.id)}>{title}</button>
      : title
  );
  // Phones (Every Loki's board, Round 4): one poster beside the words, level
  // with their first line (Andre, 2026-12-27).
  if (phone) {
    return (
      <article className="ex-card group relative flex min-w-0 items-start gap-3.5 rounded-[14px] border bg-card p-3.5" data-card={item.id} data-soon={soon ? '' : undefined}>
        <span className="w-12 flex-none" aria-hidden="true"><CoverArt art={pics ? pics.small || sp.pick(pics.cover, pics.coverFirst, pics.spoils) : item.art[0]} className="w-full"/></span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="ex-card-kicker m-0 text-caption font-semibold text-(--brand-text)">{kicker}</p>
          <h3 className="m-0 text-heading font-semibold text-balance text-foreground">{open}</h3>
          <p className="m-0 text-caption text-balance text-muted-foreground">{dek}</p>
        </div>
        {!soon && <ChevronRightIcon className="size-4 flex-none self-center text-foreground" aria-hidden="true"/>}
      </article>
    );
  }
  return (
    <article className={cn('ex-card group relative flex min-w-0 flex-col overflow-hidden rounded-[14px] border bg-card', !soon && 'transition-shadow hover:shadow-card-hover')} data-card={item.id} data-soon={soon ? '' : undefined}>
      <span className="flex justify-center gap-3 bg-muted p-6" aria-hidden="true">
        {(pics ? sp.pick(pics.card, pics.cardFirst, pics.spoils) : item.art).map(id => <CoverArt key={id} art={id} className="w-28"/>)}
      </span>
      <div className="flex flex-col gap-2 px-6 pt-5 pb-6">
        <p className="ex-card-kicker m-0 text-label font-semibold text-(--brand-text)">{kicker}</p>
        <h3 className={cn('m-0 font-display text-display font-normal text-foreground', !soon && 'group-hover:text-(--brand-text)')}>{open}</h3>
        <p className="m-0 text-body text-pretty text-muted-foreground">{dek}</p>
      </div>
    </article>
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
    if ('p' in b) { if (!placed) { out.push({ p: c.summaryFirst, link: b.link }); placed = true; } }
    else out.push(b);
  }
  return out;
}
const chapterTitle = (c: ExplainerChapter, open: boolean) => loc(!open && c.titleFirst ? c.titleFirst : c.title);

/** Every title the page gives away (the hero's intro, the chapters, the
 *  stops): what its Spoilers card names. The dek and promo live elsewhere. */
const pageSpoils = (ex: Explainer): string[] => [...new Set([...ex.introSpoils, ...chapterSpoils(ex)])];

// ---- A page about people: profiles, clips and stills -----------------------

/** An Earth's Reality tag that starts a line: "The Void", not "the Void". */
const TAG_LINE = 'text-label [&_.reality-name]:first-letter:uppercase';

/** "episode 7" and "season 3" stay on one line. */
const withNumbers = (s: string) => s.replace(/(seasons?|episodes?|episódios?) (?=\d)/g, '$1\u00a0');

// Notes, clips and large pictures share one corner on every Explainer, 14 px
// on desktop and phones; `rounded-xl` grows with the text on phones. Posters,
// chips and buttons keep theirs (Andre, 2026-12-28).

/** A line under a clip or a still. */
const CAPTION = 'm-0 text-label text-balance text-muted-foreground';

/** A film clip on the page (Every Loki, Round 4): the Video Snippet, playing
 *  once it's on screen, with its sound and full screen buttons. */
function Clip({ id, caption }: { id: string; caption: string }) {
  const snip = snippetById(id);
  if (!snip) return null;
  return (
    <figure className="ex-clip m-0 flex flex-col gap-2.5" data-clip={id}>
      <VideoSnippet snip={snip} sound inView className="mb-0 rounded-[14px]"/>
      <figcaption className={CAPTION}>{keepHyphens(caption)}</figcaption>
    </figure>
  );
}

/** One person: the picture, their Reality tag, name and who plays them, a
 *  paragraph, and rows of facts. With a Character panel (`char`), the name
 *  shows their card on hover and opens the panel, on every Explainer. On phones the name sits beside the picture
 *  and the words run under both. `rule`: a line above, for every profile but
 *  the first shown; the first after a clip keeps more room instead. */
function ProfileBlock({ p, rule, room, phone, h }: { p: Profile; rule: boolean; room: boolean; phone: boolean; h: ExplainerHandlers }) {
  const sp = useSpoilers();
  const open = sp.open(p.spoils);
  const facts = p.facts.filter(f => open || !f.hold);
  const wait = React.useContext(Waits).get(p);
  const name = (
    <div className="flex min-w-0 flex-col gap-1">
      {p.earth && <window.RealityTag reality={p.earth} always className={TAG_LINE}/>}
      <h3 className="m-0 text-title font-semibold text-balance text-foreground max-[429px]:[:lang(pt)_&_.whitespace-nowrap]:whitespace-normal">{p.char && (open || !p.nameFirst) ? <CharName id={p.char} words={loc(p.name)} about={window.MCU_I18N.charName(p.char)} h={h}/> : keepHyphens(loc(!open && p.nameFirst ? p.nameFirst : p.name))}</h3>
      <p className="m-0 text-label text-muted-foreground">{loc(p.by)}</p>
    </div>
  );
  const picture = <span className={cn('ex-profile-picture relative block aspect-[4/5] flex-none overflow-hidden rounded-[14px] bg-muted', phone ? 'w-30' : 'w-50')}><img src={portraitURL(!open && p.pictureFirst ? p.pictureFirst : p.picture)} alt="" loading="lazy" className="block size-full object-cover"/></span>;
  const words = (
    <>
      <p className={READ}>{withEarths(loc(!open && p.textFirst ? p.textFirst : p.text), h.onTitle)}</p>
      {(facts.length > 0 || wait) && <dl className={cn('m-0 flex flex-col', phone ? 'pt-1.5' : 'pt-3')}>
        {facts.map((f, i) => (
          <div key={f.label.en} className={cn('ex-fact flex gap-4 py-2.5', i > 0 && 'border-t border-border/70')}>
            <dt className={cn('w-32 flex-none text-label leading-[1.45] font-semibold text-balance text-foreground', CAPITALS)}>{loc(f.label)}</dt>
            <dd className="m-0 min-w-0 flex-1 text-body text-balance text-muted-foreground">{keepHyphens(withNumbers(loc(!open && f.first ? f.first : f.value)))}</dd>
          </div>
        ))}
        {wait && <MoreAfterFact wait={wait} about={loc(!open && p.nameFirst ? p.nameFirst : p.name)} phone={phone} first={!facts.length}/>}
      </dl>}
      {p.titles && <TitleRows rows={p.titles} phone={phone} onTitle={h.onTitle}/>}
    </>
  );
  return (
    <article id={'ex-person-' + p.id} data-person={p.id}
      className={cn('ex-profile flex scroll-mt-6 flex-col', phone ? 'gap-4' : '', rule && (phone ? 'border-t pt-7' : 'border-t pt-9'), room && (phone ? 'pt-9' : 'pt-11'))}>
      {phone
        ? <><div className="flex items-center gap-4">{picture}{name}</div>{words}</>
        : <div className="flex items-start gap-8">{picture}<div className="flex min-w-0 flex-1 flex-col gap-3">{name}{words}</div></div>}
    </article>
  );
}

/** Where a person appears, under their facts: a label over a row of small
 *  posters, and a line between two rows (Every Spider-Man, Round 4). Seven
 *  posters fit the column; on a narrower phone they shrink to fit. */
function TitleRows({ rows, phone, onTitle }: { rows: NonNullable<Profile['titles']>; phone: boolean; onTitle: (id: string) => void }) {
  return (
    <div className={cn('ex-titles flex', phone ? 'gap-4 pt-0.5' : 'gap-5 pt-1')}>
      {rows.map((r, i) => (
        <section key={r.label.en} aria-label={loc(r.label)} className={cn('flex min-w-0 flex-col gap-2', i > 0 && cn('border-l border-border/70', phone ? 'pl-4' : 'pl-5'))}>
          <p className={cn(EYEBROW, 'text-balance')} aria-hidden="true">{loc(r.label)}</p>
          <div className="mt-auto flex gap-2">
            {r.ids.map(id => titleById(id)
              ? <PosterButton key={id} id={id} onTitle={onTitle} className={cn('min-w-0 shrink', phone ? 'w-11' : 'w-14.25')}/>
              : <OutsidePoster key={id} id={id} className={cn('min-w-0 shrink', phone ? 'w-11' : 'w-14.25')}/>)}
          </div>
        </section>
      ))}
    </div>
  );
}

/** A small poster of a film outside the MCU: opens its own Details panel. */
function OutsidePoster({ id, className }: { id: string; className?: string }) {
  const f = outsideWork(id);
  if (!f) return null;
  return (
    <button type="button" data-outside={id} className={cn('ex-poster group flex-none cursor-pointer rounded-lg', FOCUS, className)} onClick={() => openOutsideWork(id)}
      aria-label={tr('details.openTitle', { title: loc(f.name) })} title={loc(f.name)}>
      <AnyPoster id={id} className={cn('w-full', LIFT)}/>
    </button>
  );
}

/** People with a card but no profile, four across (a strip on phones): each
 *  opens their Earth on Marvel's Earths (Every Spider-Man, Round 4). */
function EarthPeople({ people, phone }: { people: EarthPerson[]; phone: boolean }) {
  const open = (earth: string) => (window as unknown as { MCU_openExplainer?: (id: string, chapter?: number, places?: string[]) => void }).MCU_openExplainer?.('marvels-earths', undefined, ['#ex-earth-' + earth]);
  return (
    <ul className={cn('ex-earth-people relative m-0 list-none p-0', phone ? '-mr-4 flex items-start gap-3 overflow-x-auto pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden' : 'grid grid-cols-4 gap-x-3.25 gap-y-7')}>
      {people.map(p => (
        <li key={p.earth} className={cn('ex-earth-person', phone && 'w-31 flex-none')} data-earth={p.earth}>
          <button type="button" onClick={() => open(p.earth)} className={cn('group flex w-full cursor-pointer flex-col items-start gap-1.5 rounded-lg text-left', FOCUS)}>
            <span className={cn(ROUNDED, 'mb-0.5 aspect-[4/5] w-full', LIFT)}><img src={earthPicture(p.picture)} alt="" loading="lazy" className="object-cover"/></span>
            <span className="text-body font-semibold text-foreground group-hover:text-(--brand-text)">{p.name}</span>
            <span className="text-caption text-muted-foreground">{loc(p.from)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The last of a person's or an Earth's facts, when a title says more about
 *  them: which, and "Show it". `stacked`: the label over the words. */
export function MoreAfterFact({ wait, about, phone, stacked = false, first = false }: { wait: Wait; about: string; phone: boolean; stacked?: boolean; first?: boolean }) {
  const over = phone || stacked;
  return (
    <div className={cn('ex-fact ex-more-after flex', stacked ? 'flex-col gap-1' : cn('gap-4 py-2.5', !first && 'border-t border-border/70', !phone && 'items-center'))}>
      <dt className={cn('flex flex-none gap-1.5 font-semibold text-foreground', CAPITALS, stacked ? 'items-center text-caption' : cn('w-32 text-label leading-[1.45]', !phone && 'items-center'))}>
        <EyeOffIcon className={cn('size-3.5 flex-none text-muted-foreground', phone && !stacked && 'mt-0.5')} aria-hidden="true"/>{tr('explainer.moreAfter')}
      </dt>
      <dd className={cn('m-0 flex min-w-0 flex-1 gap-3 text-balance text-muted-foreground', stacked ? 'text-label' : 'text-body', over ? 'flex-col items-start' : 'items-center justify-between')}>
        <span>{keepHyphens(waitNames(wait.ids))}</span><ShowButton needs={wait.ids} label={moreAbout(about)}/>
      </dd>
    </div>
  );
}

/** What First watch holds back, in a row of its own (library "Held row").
 *  With `needs`, "Show it" shows it in this chapter, on this visit. */
export function HeldPeople({ name, note, needs }: { name: string; note: string; needs?: string[] }) {
  const show = React.useContext(ShowHere);
  const row = (
    <div className="ex-held flex items-center gap-3 rounded-lg px-2 py-2.5" data-held="first-watch">
      <span className="flex h-12 w-8 flex-none items-center justify-center rounded-md bg-muted" aria-hidden="true"><EyeOffIcon className="size-4 text-muted-foreground"/></span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-body leading-[1.3] font-medium text-foreground">{name}</span>
        <span className="text-label text-pretty text-muted-foreground">{keepHyphens(note)}</span>
      </span>
    </div>
  );
  if (!show || !needs) return row;
  return (
    <div className="ex-held-show flex items-center justify-between gap-x-6 gap-y-2 in-[.app.touch]:flex-col in-[.app.touch]:items-start">
      {row}
      <ShowButton needs={needs} label={showAria(name)} className="in-[.app.touch]:ml-13"/>
    </div>
  );
}

/** "Show one more person": a row's name, mid-sentence. */
const showAria = (name: string) => tr('explainer.earths.showAria', { name: name[0].toLowerCase() + name.slice(1) });

/** "Show it": shows what waits for these titles in this chapter, on this visit. */
function ShowButton({ needs, label, className }: { needs: string[]; label: string; className?: string }) {
  const show = React.useContext(ShowHere);
  if (!show) return null;
  return (
    <Button variant="outline" size="sm" className={cn('ex-show flex-none text-foreground in-[.app.touch]:h-11 in-[.app.touch]:px-4', className)}
      data-needs={needs.join(' ')} aria-label={label} onClick={() => show(needs)}>{tr('explainer.earths.show')}</Button>
  );
}

// ---- "Show it" on the thing it opens ---------------------------------------
// Every Explainer (Andre, 2026-12-27, on "Show it · Round 1": "I like A", then
// "make sure that these types of change … cascade throughout the site"). A
// chapter offers each title it waits for once, on the first thing that title
// opens, so whatever else opens is still ahead of the reader: a card, a person,
// an Earth or a note takes it in its own last line, and what is left out
// altogether has a row in its place, by what it is. "Show this chapter" is for
// a chapter whose own text is all that waits.

/** The titles something waits for, and what its row is called. */
type Wait = { ids: string[]; name: string };
/** Where a chapter's "Show it" buttons go, by the block, person or card. */
export const Waits = React.createContext<ReadonlyMap<object, Wait>>(new Map());

/** A series is named by its season: "Loki, season 1". */
const waitName = (id: string) => {
  const season = /-s(\d+)$/.exec(id), series = id.replace(/-s\d+$/, '');
  const t = (season && (titleById(series + '-s1') || titleById(series))) || titleById(id), said = t ? window.MCU_I18N.titleName(t) : id;
  return season ? tr('explainer.earths.season', { title: said, n: season[1] }) : said;
};
/** "a, b and c". British English leaves the last comma out, as the page does. */
const listed = (names: string[]) => new Intl.ListFormat(window.MCU_I18N.lang === 'pt-BR' ? 'pt-BR' : 'en-GB', { type: 'conjunction' }).format(names);
const waitNames = (ids: string[]) => listed(ids.map(waitName));
/** Mid-sentence, a name's article is lower case: "the Hood", "o Capuz". */
const moreAbout = (name: string) => tr('explainer.moreAboutAria', { name: name.replace(/^(The|O|A|Os|As)(?= )/, m => m.toLowerCase()) });

export function placeWaits(c: ExplainerChapter, sp: Spoilers): Map<object, Wait> {
  /** `what`: what it is, by how many of `from`'s wait with it, when it's left
   *  out rather than reworded. */
  const pieces: { at: object; ids: string[]; what?: (n: number) => string; from: object; text?: true }[] = [];
  const add = (at: object, needs: string[] | undefined, spoils: string[] | undefined, what?: (n: number) => string, from: object = at) => {
    const gone = !sp.open(needs);
    const ids = [...new Set((gone ? needs : sp.open(spoils) ? [] : spoils) || [])].filter(id => !sp.seen([id]));
    if (ids.length) pieces.push({ at, ids, what: gone ? what : undefined, from, text: what ? undefined : true });
  };
  const said = (key: string, own?: Loc) => () => own ? loc(own) : tr('explainer.opens.' + key);
  const counted = (key: string, own?: Loc[]) => (n: number) => own ? loc(own[Math.min(n, own.length) - 1]) : tr('explainer.opens.' + key);
  // The chapter's own summary opens with the last of its titles, so a note
  // that would open with it leaves the button to "Show this chapter".
  const whole = (ids: string[] | undefined) => !!c.summaryFirst && !sp.open(c.spoils) && (c.spoils || []).every(id => sp.seen([id]) || (ids || []).includes(id));
  for (const b of c.blocks) {
    if ('until' in b && b.until) continue;
    if ('p' in b) add(b, b.needs, b.pFirst && b.spoils);
    else if ('read' in b) b.read.forEach(r => add(r, undefined, r.spoils));
    else if ('quote' in b || 'lanes' in b) add(b, undefined, b.spoils);
    else if ('clip' in b) add(b, b.needs, undefined, said('clip'));
    else if ('still' in b) add(b, b.needs, undefined, said('photo'));
    else if ('moment' in b) add(b, b.needs, undefined, said('clip'));
    else if ('callout' in b) add(b, b.needs, undefined, said('note'));
    else if ('aside' in b) {
      const spoils = [...(b.spoils || []), ...(b.aside.parts || []).filter(x => !sp.open(x.needs)).flatMap(x => x.needs)];
      if (b.needs || !whole(spoils)) add(b, b.needs, spoils, said('note', b.oneMore));
    }
    else if ('profiles' in b) b.profiles.forEach(p => add(p, p.needs, p.spoils, p.wait ? said('person', p.wait.name) : counted('person', b.more), p.wait ? p : b));
    else if ('ways' in b) b.ways.forEach(w => add(w, w.needs, undefined, counted('note', b.more), b));
    else if ('variants' in b) b.variants.forEach(v => add(v, v.needs, v.spoils, said('note', v.oneMore)));
    else if ('entries' in b) b.entries.forEach(e => add(e, undefined, e.spoils, said('note')));
    else if ('places' in b) {
      if (!sp.open(b.needs)) add(b, b.needs, undefined, said('note', b.oneMore));
      else b.places.forEach(p => add(p, undefined, placeSpoils(p), said('note')));
    } else if ('groups' in b) {
      b.groups.forEach(g => {
        if (!sp.open(g.spoils)) add(g, g.spoils, undefined, said('person', g.oneMore));
        else g.items.forEach(it => add(it, it.needs, it.spoils, counted('person'), it));
      });
    }
  }
  const out = new Map<object, Wait>(), offered = new Set<string>();
  // Text has nowhere to put a button, so it only gets a row for a title that
  // opens nothing else in the chapter.
  for (const x of [...pieces.filter(p => !p.text), ...pieces.filter(p => p.text)]) {
    if (x.ids.every(id => offered.has(id))) continue;
    let name = tr('explainer.opens.text');
    if (x.what) {
      // Everything this press brings in that no earlier one would.
      const with_ = pieces.filter(p => p.what && p.ids.every(id => x.ids.includes(id)) && !p.ids.every(id => offered.has(id)));
      name = listed([...new Set(with_.map(p => p.from))].map(f => { const own = with_.filter(p => p.from === f); return own[0].what!(own.length); }));
    }
    if (x.what && c.row) name = loc(c.row);
    x.ids.forEach(id => offered.add(id));
    out.set(x.at, { ids: x.ids, name: name[0].toUpperCase() + name.slice(1) });
  }
  return out;
}

/** The row in the place of something that's left out. */
export const WaitRow = ({ wait, note }: { wait: Wait; note?: string }) => <HeldPeople name={wait.name} note={note || heldNote(wait.ids)} needs={wait.ids}/>;
/** The line under a row that has its own name, which already says the title. */
const ownNote = (p: Profile) => p.wait && (p.wait.note ? loc(p.wait.note) : tr('explainer.opens.it'));

/** A note that waits in Rewatching too, closed: its own box, without its
 *  words, and with its title when it has one to show (`title`). */
function ClosedNote({ until, title, phone, className }: { until: string[]; title?: string; phone: boolean; className?: string }) {
  const name = title || tr('explainer.opens.oneFrom', { title: waitNames(until) });
  return (
    <div role="note" className={cn('ex-aside ex-more-after flex items-center gap-3.5 rounded-[14px] bg-muted py-5', phone ? 'px-4' : 'px-6', className)}>
      <EyeOffIcon className="size-4 flex-none text-muted-foreground" aria-hidden="true"/>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h3 className="m-0 text-label font-semibold text-foreground">{name}</h3>
        <p className="m-0 text-body text-pretty text-muted-foreground">{title ? heldNote(until) : tr('explainer.opens.it')}</p>
      </div>
      <ShowButton needs={until} label={showAria(name)}/>
    </div>
  );
}
/** Whether a note shows closed. In First watch it isn't mentioned at all,
 *  unless its title may show. */
const isClosed = (b: ExplainerBlock, sp: Spoilers) => 'aside' in b && !!b.until && (sp.rewatch || !!b.named) && !sp.seen(b.until);

/** "Show this chapter", under the summary a chapter shows in First watch. */
function ShowChapter({ c, phone }: { c: ExplainerChapter; phone: boolean }) {
  const show = React.useContext(ShowHere);
  if (!show || !c.spoils || !c.summaryFirst) return null;
  return <Button variant="outline" className={cn('ex-reveal self-start', phone && 'w-full')} onClick={() => show(c.spoils!)}>{tr('explainer.showChapter')}</Button>;
}

const NONE: readonly string[] = [];

/** Whether a block shows now, for the visitor's mode and what they've seen. */
function showsNow(b: ExplainerBlock, sp: Spoilers): boolean {
  if ('held' in b) return !sp.seen(b.until);
  // A paragraph that waits has its own words until then.
  if (!('p' in b) && !('fold' in b) && 'until' in b && b.until && !sp.seen(b.until)) return false;
  return 'needs' in b ? sp.open(b.needs) : true;
}

/** A paragraph in the visitor's mode. */
const paragraph = (b: Extract<ExplainerBlock, { p: Loc }>, sp: Spoilers) =>
  loc(b.pFirst && !(sp.open(b.spoils) && (!b.until || sp.seen(b.until))) ? b.pFirst : b.p);

/** What a gray row waits for, by name, when it doesn't say so itself. */
const heldNote = (ids: string[]) => ids.length === 1 ? tr('explainer.opens.one', { title: waitName(ids[0]) }) : tr('explainer.opens.more', { titles: waitNames(ids) });

const hasProfiles = (c: ExplainerChapter) => c.blocks.some(b => 'profiles' in b);
/** Whether a page is told person by person (Every Loki): its chapters take
 *  the board's wider spacing, and its text the page's full width on phones.
 *  A page of Earth entries with one chapter of profiles (The Multiverse)
 *  isn't; only that chapter is drawn this way. */
const byPerson = (ex: Explainer) => ex.chapters.some(hasProfiles) && !ex.chapters.some(c => c.blocks.some(b => 'entries' in b));

/** A long page told person by person: How magic works. */
const isLong = (ex: Explainer) => ex.layout === 'kinds';
const peopleGap = (phone: boolean) => (phone ? 'gap-7' : 'gap-9');

/** A chapter of a page told person by person: the heading and its text as
 *  one group, then each block, held-back ones left out so they leave no gap.
 *  `long` (How magic works; Andre, 2026-12-28): the large opening, everything
 *  under it in the reading column, and Where to start as posters. */
function PeopleChapter({ c, i, open, ex, phone, h }: { c: ExplainerChapter; i: number; open: boolean; ex: Explainer; phone: boolean; h: ExplainerHandlers }) {
  const sp = useSpoilers();
  const waits = React.useMemo(() => placeWaits(c, sp), [c, sp]);
  const blocks = chapterBlocks(c, open);
  const text = blocks.filter(b => 'p' in b && showsNow(b, sp));
  const long = isLong(ex);
  const posters = blocks.flatMap(b => (long && 'stops' in b ? [b.stops] : []));
  const rest = blocks.filter(b => !('p' in b) && !(long && 'stops' in b) && (showsNow(b, sp) || waits.has(b) || isClosed(b, sp)));
  const opening = (
    <>
      {text.map((b, j) => 'p' in b && <p key={j} className={READ}>{b.link ? withGuide(paragraph(b, sp), b.link, h) : withEarths(paragraph(b, sp), h.onTitle)}</p>)}
      {!open && !waits.size && <ShowChapter c={c} phone={phone}/>}
      {blocks.filter(b => 'p' in b && waits.has(b)).map(b => <WaitRow key={'p' + c.blocks.indexOf(b)} wait={waits.get(b)!}/>)}
    </>
  );
  const body = (
    <>
      {rest.map((b, n) => {
        // Its place in the chapter, so what's already there stays put when
        // something above it opens.
        const j = c.blocks.indexOf(b);
        const media = n > 0 && 'clip' in rest[n - 1] && showsNow(rest[n - 1], sp);
        if (!showsNow(b, sp)) return waits.has(b) ? <WaitRow key={'w' + j} wait={waits.get(b)!}/> : 'aside' in b && <ClosedNote key={'w' + j} until={b.until!} phone={phone}/>;
        if ('clip' in b) return <Clip key={j} id={b.clip} caption={loc(b.caption)}/>;
        if ('still' in b) {
          return (
            <figure key={j} className={cn('ex-still m-0 flex flex-col gap-2.5', phone ? 'pt-9' : 'pt-11')}>
              <img src={portraitURL(b.still)} alt="" loading="lazy" className="block aspect-video w-full rounded-[14px] bg-muted object-cover"/>
              <figcaption className={CAPTION}>{loc(b.caption)}</figcaption>
            </figure>
          );
        }
        if ('held' in b) return <HeldPeople key={j} name={loc(sp.rewatch || !b.held.nameFirst ? b.held.name : b.held.nameFirst)} note={sp.rewatch && b.held.note ? loc(b.held.note) : b.held.nameFirst ? tr('explainer.opens.it') : heldNote(b.until)} needs={b.until}/>;
        if ('profiles' in b) {
          const first = b.profiles.find(p => sp.open(p.needs));
          // What opens later under other profiles takes their line above it.
          const under = !!b.until && n > 0 && 'profiles' in rest[n - 1];
          return <React.Fragment key={j}>{b.profiles.map(p => sp.open(p.needs) ? <ProfileBlock key={p.id} p={p} rule={p !== first || under} room={p === first && media} phone={phone} h={h}/>
            : waits.has(p) && <WaitRow key={'w-' + p.id} wait={waits.get(p)!} note={ownNote(p)}/>)}</React.Fragment>;
        }
        if ('stops' in b) return <div key={j} className="[&>ol]:mt-0"><Stops stops={b.stops} h={h}/></div>;
        return <Block key={j} b={b} ex={ex} phone={phone} h={h}/>;
      })}
    </>
  );
  return (
    <Waits.Provider value={waits}>
      {long ? (
        <>
          <ChapterOpening n={i + 1} title={chapterTitle(c, open)} phone={phone}>{opening}</ChapterOpening>
          {rest.length > 0 && <div className={cn('flex flex-col', peopleGap(phone), !phone && COLUMN)}>{body}</div>}
          {posters.map((stops, j) => <StartPosters key={j} stops={stops} phone={phone} h={h}/>)}
        </>
      ) : (
        <>
          <div className={cn('flex flex-col', phone ? 'gap-3.5' : 'gap-4.5')}>
            <p className="m-0 text-caption font-semibold text-(--brand-text)">{tr('explainer.chapter', { n: i + 1 })}</p>
            <h2 id={'ex-ch-title-' + (i + 1)} className={cn(CHAPTER_TITLE, 'text-balance')}>{chapterTitle(c, open)}</h2>
            {opening}
          </div>
          {body}
        </>
      )}
    </Waits.Provider>
  );
}

/** A chapter of any other page: its text, with each block at its own place. */
function PlainChapter({ c, i, open, ex, phone, h }: { c: ExplainerChapter; i: number; open: boolean; ex: Explainer; phone: boolean; h: ExplainerHandlers }) {
  const sp = useSpoilers();
  const waits = React.useMemo(() => placeWaits(c, sp), [c, sp]);
  return (
    <Waits.Provider value={waits}>
      <p className="m-0 text-caption font-semibold text-(--brand-text)">{tr('explainer.chapter', { n: i + 1 })}</p>
      <h2 id={'ex-ch-title-' + (i + 1)} className={cn(CHAPTER_TITLE, phone && PHONE_INSET)}>{chapterTitle(c, open)}</h2>
      {chapterBlocks(c, open).map((b, j) => 'until' in b && !showsNow(b, sp) ? (
        isClosed(b, sp) && 'aside' in b && <ClosedNote key={j} until={b.until!} title={b.named && loc(b.aside.title)} phone={phone} className={phone ? 'mt-2' : 'mt-8'}/>
      ) : (
        <React.Fragment key={j}>
          <Block b={b} ex={ex} phone={phone} h={h}/>
          {!open && !waits.size && 'p' in b && b.p === c.summaryFirst && <ShowChapter c={c} phone={phone}/>}
        </React.Fragment>
      ))}
    </Waits.Provider>
  );
}

function Block({ b, ex, phone, h }: { b: ExplainerBlock; ex: Explainer; phone: boolean; h: ExplainerHandlers }) {
  const sp = useSpoilers(), wait = React.useContext(Waits).get(b);
  if ('p' in b) return <p className={cn(READ, phone && PHONE_INSET)}>{b.link ? withGuide(loc(b.p), b.link, h) : withEarths(loc(b.p), h.onTitle)}</p>;
  if ('spine' in b) {
    // Desktop: the figure scrolls sideways only when the window is narrower
    // than it, never up and down (overflow-x alone would make it a vertical
    // scroll box too, Notion "the simplified timeline gets its own small
    // vertical scroll"); pb-8 leaves room for a Saga name on three lines.
    return (
      <div className={cn('ex-figure', phone ? 'my-6 py-2' : 'relative left-1/2 mt-16 mb-10 w-[min(70rem,calc(100vw-2*var(--grid-margin)))] -translate-x-1/2 overflow-x-auto overflow-y-hidden pt-6 pb-8')}>
        <EraSpine ex={ex} phone={phone}/>
      </div>
    );
  }
  if ('quote' in b) return <><PullQuote text={loc(sp.pick(b.quote, b.quoteFirst, b.spoils))} phone={phone}/>{wait && <WaitRow wait={wait}/>}</>;
  if ('aside' in b) {
    return (
      <div role="note" className={cn('ex-aside flex flex-col gap-1.5 rounded-[14px] bg-muted', byPerson(ex) ? cn('py-5', phone ? 'px-4' : 'px-6') : phone ? 'mt-2 p-4' : 'mt-8 px-6 py-5')}>
        <h3 className="m-0 text-label font-semibold text-foreground">{loc(sp.pick(b.aside.title, b.aside.titleFirst, b.spoils))}</h3>
        {/* On phones the aside's lines open up to the reading text's (Andre, 2026-12-15). */}
        <p className={cn('m-0 text-body text-pretty text-muted-foreground', phone && 'leading-[var(--lh-read)]')}>{withEarths([sp.pick(b.aside.body, b.aside.bodyFirst, b.spoils), ...(b.aside.parts || []).filter(x => sp.open(x.needs)).map(x => x.text)].map(loc).join(' '), h.onTitle)}</p>
        {b.aside.link && (
          <button type="button" onClick={() => h.onExplainer(b.aside.link!.explainer)}
            className={cn('ex-aside-link mt-1 cursor-pointer self-start rounded-sm text-left text-body font-semibold text-foreground underline decoration-1 underline-offset-4 hover:text-(--brand-text)', FOCUS)}>
            {loc(b.aside.link.label)}
          </button>
        )}
        {wait && <MoreAfter ids={wait.ids} about={loc(b.aside.title)} h={h}/>}
      </div>
    );
  }
  if ('entries' in b) return <div className={cn('flex flex-col', phone ? 'mt-3' : 'mt-4')}>{b.entries.map(e => <EarthEntryBlock key={e.earth} ex={ex} e={e} phone={phone} h={h}/>)}</div>;
  if ('groups' in b) return <GlimpseGroups groups={b.groups} phone={phone} h={h}/>;
  // Every explainer's studio line rows end with the complete guide banner,
  // but the guide's own.
  if ('outside' in b) return <>{b.title ? <OutsideGrid films={b.outside} title={loc(b.title)} phone={phone}/> : <OutsideRows films={b.outside} lines={b.lines} grouped={b.grouped} phone={phone}/>}{COMPLETE_GUIDE.on && ex.id !== COMPLETE_GUIDE.id && <GuideBanner phone={phone} onExplainer={h.onExplainer}/>}</>;
  if ('earthPeople' in b) return <EarthPeople people={b.earthPeople} phone={phone}/>;
  if ('eras' in b) return <EraRows phone={phone} h={h}/>;
  if ('lanes' in b) return <><StudioLanes phone={phone} spoils={b.spoils}/>{wait && <WaitRow wait={wait}/>}</>;
  if ('banner' in b) return <ExplainerBanner id={b.banner} posters={b.posters} phone={phone} onExplainer={h.onExplainer}/>;
  if ('stops' in b) return <Stops stops={b.stops} h={h}/>;
  // Every Earth's own blocks are explainer-earths.tsx's.
  return null;
}

// ---- The page --------------------------------------------------------------

const goEarth = (earth: string) => goToPart(document.getElementById('ex-earth-' + earth));

/** The hero's index in an explainer about one character (Every Spider-Man,
 *  the approved Option C): all their films and shows, grouped by Earth, each
 *  group named by its Reality tag and count. A poster opens its title; the
 *  name goes to the Earth's entry. Desktop keeps one row, the posters 88 px
 *  wide and smaller when the row doesn't fit (65 px at 900, the board's
 *  "C1"); phones scroll the row sideways, 64 px posters, out to the screen's
 *  edge. An explainer that names its own titles (Every Loki) says who they
 *  are of, counts its series in seasons, and takes its board's sizes: 80 px,
 *  72 px on phones. A name with no entry on the page is no button. */
function TitleIndex({ ex, phone, h }: { ex: Explainer; phone: boolean; h: ExplainerHandlers }) {
  const groups = ex.index.map(it => ({ earth: it.earth, titles: exTitles(ex, it.earth) })).filter(g => g.titles.length);
  const n = groups.reduce((a, g) => a + g.titles.length, 0);
  // Desktop: every gap is fixed (8 between posters, 32 between Earths), the
  // posters share what's left of the content width, up to 88 px.
  const named = ex.index.some(it => it.titles);
  const fixed = (n - groups.length) * 8 + (groups.length - 1) * (named ? 24 : 32);
  const style = phone ? undefined : { '--ex-pw': `min(${named ? '5rem' : '5.5rem'}, calc((min(100cqw, var(--content-max)) - ${fixed}px) / ${n}))` } as React.CSSProperties;
  return (
    <section className={cn('ex-index flex flex-col', phone ? 'gap-2.5' : 'gap-3')} aria-labelledby="ex-index-title">
      <h2 id="ex-index-title" className={EYEBROW}>{named ? tr('explainer.indexTitleOf', { name: loc(ex.subject!.name), n }) : tr('explainer.indexTitle', { earths: tr('explainer.earthsWord.' + groups.length), n })}</h2>
      <ul style={style} className={cn('m-0 flex list-none p-0',
        phone ? cn('-mr-4 overflow-x-auto pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden', named ? 'gap-4' : 'gap-5') : named ? 'gap-6' : 'gap-8')}>
        {groups.map(g => {
          const count = named && g.titles.every(t => t.type !== 'film') ? tr('explainer.seasons', { n: g.titles.length }) : countLine(g.titles);
          const label = (
            <>
              <window.RealityTag reality={g.earth} always className="text-caption"/>
              <span className="text-caption text-muted-foreground tabular-nums group-hover:text-foreground" aria-hidden="true">{count}</span>
            </>
          );
          return (
            <li key={g.earth} className="ex-index-group flex flex-none flex-col gap-1.5">
              <div className={cn('flex', phone && !named ? 'gap-1.5' : 'gap-2')}>
                {g.titles.map(t => <PosterButton key={t.id} id={t.id} onTitle={h.onTitle} className={phone ? (named ? 'w-18' : 'w-16') : 'w-(--ex-pw)'}/>)}
              </div>
              {earthChapter(ex, g.earth) < 0 ? <div className="ex-index-item mt-1 flex flex-col items-start gap-1.5">{label}</div> : <button type="button" onClick={() => goEarth(g.earth)} aria-label={tr('explainer.indexAria', { name: earthName(g.earth), count })}
                className={cn('ex-index-item group mt-1 flex cursor-pointer flex-col items-start gap-1.5 self-start rounded-sm text-left', FOCUS)}>
                {label}
              </button>}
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

/** Where a who's-who card goes: the kind's chapter (How magic works), the
 *  person's profile (Every Loki), or their
 *  Earth entry or glimpse, or, when
 *  First watch keeps the chapter to its summary, the chapter. */
function goWho(ex: Explainer, c: WhoCard | KindCard) {
  if ('chapter' in c) return goChapter(c.chapter);
  goToPart(c.at ? document.getElementById('ex-person-' + c.at) : earthPlace(ex, c.earth));
}

/** A chapter, by its place (0-based). */
const goChapter = (i: number) => goToPart(document.getElementById('ex-ch-' + (i + 1)));

/** A spine Earth's trip down the page (Andre, 2026-12-17: "Maybe these
 *  should just link down the page as opposed to the Canvas view, that felt a
 *  bit disorienting"): a smooth scroll to its place, the focus on that
 *  place's heading, its address in the URL's hash. */
function goEarthOnPage(ex: Explainer, earth: string) {
  const el = earthPlace(ex, earth);
  if (!el) return;
  goToPart(el);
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
 *  animated Peter that the picture is art and the name is a voice. */
function WhoLine({ c }: { c: WhoCard | KindCard }) {
  const sp = useSpoilers();
  if ('chapter' in c) return <span className="text-caption text-muted-foreground">{loc(sp.pick(c.line, c.first?.line, c.first?.needs))}</span>;
  return (
    <>
      <window.RealityTag reality={c.earth} always className={cn('max-w-full items-start [&_.reality-dot]:mt-[calc((1lh-6px)/2)] [&_.reality-name]:whitespace-normal', c.at ? TAG_LINE : 'text-caption')}/>
      {c.by && <span className="text-caption text-muted-foreground">{loc(c.by)}</span>}
      {c.role === 'voice' && <span className="text-caption text-muted-foreground">{tr('explainer.who.voice')}</span>}
    </>
  );
}

/** The hero's who's who (Explorations "✅ 35 · Spider-Man actor photos",
 *  the approved board, 2026-12-17): a card per person, 160 px on desktop,
 *  124 px in a sideways strip on phones. Each goes to its Earth entry or
 *  glimpse. First watch leaves out the cards that spoil an unseen title and
 *  says so in a card of its own. A strip wider than the page scrolls sideways
 *  on both (Every Loki's eleven). */
function WhoStrip({ ex, phone }: { ex: Explainer; phone: boolean }) {
  const sp = useSpoilers();
  const who = ex.who;
  if (!who) return null;
  const spoilsOf = (c: WhoCard | KindCard) => ('chapter' in c ? [] : c.spoils || []);
  const shown = who.cards.filter(c => sp.open(spoilsOf(c)));
  const held = shown.length < who.cards.length ? who.held : undefined;
  const out = who.cards.length - shown.length;
  // Some shown, some still held: how many are left, and which series they
  // wait for.
  const waits = held?.left && shown.some(c => spoilsOf(c).length)
    ? [...new Set(who.cards.filter(c => !shown.includes(c)).flatMap(spoilsOf))].filter(id => !sp.open([id])) : null;
  const left = waits ? held!.left!.bodies.find(b => waits.every(id => b.spoils.includes(id))) : null;
  const long = who.cards.length > 6;
  const width = phone ? 'w-31' : 'w-40';
  return (
    <section className="ex-who flex flex-col gap-3" aria-labelledby="ex-who-title">
      <h2 id="ex-who-title" className={EYEBROW}>{loc(held && who.titleFirst ? who.titleFirst : who.title)}</h2>
      {/* `relative` keeps the tags' screen reader text inside the scroll box. */}
      <ul className={cn('relative m-0 flex list-none items-start p-0',
        phone ? '-mr-4 gap-3 overflow-x-auto pr-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          // Room above and at the left for the lift and the focus ring, which
          // a scroll box would clip.
          : long ? '-mx-1.5 -my-2 gap-4 overflow-x-auto px-1.5 py-2 [scrollbar-width:thin]' : 'gap-4')}>
        {shown.map(c => {
          const kind = 'chapter' in c;
          return (
          <li key={kind ? c.chapter : c.at || c.earth} className={cn('ex-who-card flex-none', width)} data-earth={kind ? undefined : c.earth} data-person={kind ? undefined : c.at} data-kind={kind ? c.chapter + 1 : undefined}>
            <button type="button" onClick={() => goWho(ex, c)}
              className={cn('group flex w-full cursor-pointer flex-col items-start gap-1.5 rounded-lg text-left', FOCUS)}>
              <span className={cn(ROUNDED, 'mb-0.5 aspect-[4/5] w-full', LIFT)}><img src={portraitURL(kind ? sp.pick(c.card, c.first?.card, c.first?.needs) : c.card)} alt="" loading="lazy"/></span>
              <span className="text-body font-semibold text-foreground group-hover:text-(--brand-text)">{typeof c.name === 'string' ? c.name : loc(c.name)}</span>
              <WhoLine c={c}/>
            </button>
          </li>
          );
        })}
        {held && (
          <li className={cn('ex-who-held flex flex-none flex-col items-start gap-1.5', width)}>
            <span className="mb-0.5 flex aspect-[4/5] w-full flex-col justify-center gap-2.5 rounded-lg bg-muted px-3.5 py-1">
              <EyeOffIcon className="size-6 text-muted-foreground" aria-hidden="true"/>
              <span className="text-caption text-muted-foreground">{loc(left ? left.body : held.body)}</span>
            </span>
            <span className="text-body font-semibold text-foreground">{loc((left && held.left!.names[out]) || held.name)}</span>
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
    <section className={cn('ex-index flex flex-col', phone ? 'gap-2.5' : 'gap-3')} aria-labelledby="ex-index-title">
      <h2 id="ex-index-title" className={EYEBROW}>{tr('explainer.indexTitle', { earths: words, n: total })}</h2>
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
  // First watch: the titles each chapter was asked to show ("Show it", "Show
  // this chapter"), on this visit. It opens that chapter and no other.
  const [shownIn, setShownIn] = React.useState<Record<number, string[]>>({});
  const asked = React.useRef<Before | null>(null);
  const showIn = (i: number, ids: string[]) => {
    asked.current = noteBefore(i);
    setShownIn(s => ({ ...s, [i]: [...new Set([...(s[i] || []), ...ids])] }));
  };
  // The button leaves with what it held, so the focus goes to what opened, or
  // to the chapter's heading when the whole chapter did. The page stays put.
  React.useLayoutEffect(() => {
    const a = asked.current;
    if (!a) return;
    asked.current = null;
    playOpening(a);
  }, [shownIn]);
  // Every Earth: whether Earth-1438 is unfolded.
  const [fold, showFold] = useFold();
  React.useLayoutEffect(() => { if (pageRef.current) pageRef.current.scrollTop = 0; setShownIn({}); }, [id]);
  const opensNow = (i: number) => { const c = ex!.chapters[i]; return sp.open(c.spoils) || (c.spoils || []).every(t => !sp.unseen([t]).length || (shownIn[i] || []).includes(t)); };
  if (!ex) return null;
  const title = loc(ex.title);
  const go = goChapter;
  // More explainers: the two that share the most pages with this one, but the
  // one its last banner names (lib/explainer-links.ts), then what's coming
  // soon, two in all (the approved board).
  const others = relatedExplainers(ex, EXPLAINERS, linkCatalog());
  const soon = COMING_SOON.slice(0, Math.max(0, 2 - others.length));
  // Every Earth's card names the four titles that matter most while one of
  // them is unseen, then the rest (the approved board).
  const earths = ex.layout === 'earths';
  const kinds = ex.layout === 'kinds';
  const guide = earths || kinds;
  const all = pageSpoils(ex);
  const spoils = ex.notice && sp.unseen(ex.notice).length ? ex.notice : all;
  const people = byPerson(ex);
  const opens = ex.chapters.map((_, i) => opensNow(i));
  // The Spoilers card (Round 3): at the right on desktop, level with the
  // headline's capitals when it fits; under the intro on phones.
  const card = <SpoilerCard kind="explainer" spoils={spoils} folded={guide && !fold} onTitle={h.onTitle} big={phone} className={phone ? 'ex-spoilers rounded-[14px]' : 'ex-spoilers w-[21rem]'}/>;
  return (
    <div ref={pageRef} className="ex-page @container min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-(--grid-margin) pb-[72px] text-balance in-[.app.touch]:px-4 in-[.app.touch]:pb-6"
      role={inMain ? 'region' : 'main'} aria-labelledby="ex-title" data-explainer={ex.id}>
      {guide && !phone && <ChapterMarks key={ex.id} ex={ex}/>}
      <div className="mx-auto flex max-w-(--content-max) flex-col">
        {/* The hero every explainer shares (Every Loki's board, Round 4,
            approved 2026-12-20): the day it came out under the kicker, the
            intro in full color, and the buttons under the films and shows. */}
        <div className={cn('ex-hero flex flex-col', phone ? 'gap-5 pt-5.5 pb-8.5' : 'gap-8 pt-10 pb-14')}>
          {/* Desktop: the Spoilers card at the right. The empty box above it
              takes the room left beside the intro, up to the headline, so a
              tall card stays higher and never moves what's below (Andre,
              2026-12-25, "Build option C"; it was level with the Back link).
              Phones: under the intro. */}
          <div className={cn(!phone && !ex.skyline && spoils.length > 0 && 'flex flex-wrap items-start justify-between gap-x-12 gap-y-5')}>
            <div className={cn('flex flex-col gap-3.5', !phone && 'min-w-[min(100%,24rem)] flex-1')}>
              <BackLink label={tr('guide.menuTitle')} onBack={onBack}/>
              <div className="flex flex-col gap-1">
                <p className="ex-kicker m-0 text-label font-semibold text-muted-foreground">{tr('explainer.kicker', { n: ex.minutes })}</p>
                <p className="ex-published m-0 text-label text-muted-foreground"><time dateTime={ex.published}>{tr('explainer.published', { date: dayLong(ex.published) })}</time>
                  {ex.updated && <> · <time className="ex-updated" dateTime={ex.updated}>{tr('page.updated', { date: dayLong(ex.updated) })}</time></>}</p>
              </div>
              <h1 id="ex-title" className={cn('max-[359px]:[&_.whitespace-nowrap]:whitespace-normal m-0 font-display text-explainer font-normal text-balance text-foreground', phone && !people && PHONE_INSET)}>{keepHyphens(title)}</h1>
              <p className={cn('ex-intro m-0 max-w-[47.5rem] text-dek text-pretty text-foreground', phone && !people && PHONE_INSET)}>{loc(sp.pick(ex.intro, ex.introFirst, ex.introSpoils))}</p>
            </div>
            {!phone && !ex.skyline && spoils.length > 0 && (
              <div className="ex-spoilers-side flex flex-col self-stretch">
                <div className="max-h-[6.4375rem] flex-1 basis-0" aria-hidden="true"/>
                {card}
              </div>
            )}
          </div>
          {phone && !ex.skyline && card}
          {ex.who && <WhoStrip ex={ex} phone={phone}/>}
          {kinds || ex.subject?.noIndex ? null : ex.skyline ? <Skyline phone={phone} h={h}/> : ex.subject ? <TitleIndex ex={ex} phone={phone} h={h}/> : earths ? <EarthTiles phone={phone}/> : <EarthIndex ex={ex} phone={phone}/>}
          <div className="ex-actions flex flex-wrap gap-3">
            {kinds ? null : ex.skyline
              ? <Button variant="outline" size="lg" className={cn('ex-skip px-5', phone && 'w-full')} onClick={() => go(ex.skyline!.skipTo)}>{tr('explainer.skipTo', { name: chapterTitle(ex.chapters[ex.skyline.skipTo], opens[ex.skyline.skipTo]) })}</Button>
              : ex.subject
              ? <Button variant="outline" size="lg" className={cn('ex-follow px-5', phone && 'w-full')} onClick={() => { h.onMap(); h.onChar(ex.subject!.char); }}>{tr('trail.pin', { name: loc(ex.subject.name) })}</Button>
              : <Button variant="outline" size="lg" className={cn('ex-map gap-1.5 px-5', phone && (earths ? 'px-3.5' : 'w-full'))} onClick={h.onMap}>{!(phone && earths) && <MapIcon/>}{tr('explainer.openMap')}</Button>}
            <window.ShareButton className={cn('ex-share h-10 px-5', phone && (earths ? 'px-3.5' : !kinds && 'w-full'))} label={tr('share.guideLabel', { name: title })}
              payload={() => ({ params: { guide: ex.id }, text: tr('share.explainerText', { name: title }) })}/>
          </div>
        </div>
        {earths ? <EarthsArticle ex={ex} phone={phone} h={h} fold={fold} onShow={showFold} shownIn={shownIn} showIn={showIn}/> : <article className={cn('ex-article flex w-full flex-col', isLong(ex) ? (phone ? 'pt-2 pb-14' : 'pb-24') : cn('mx-auto max-w-[42.5rem] gap-5 pb-10', phone ? 'pt-8' : 'pt-10'))}>
          <nav className={cn('ex-contents flex flex-col', isLong(ex) && !phone && COLUMN)} aria-labelledby="ex-contents">
            <h2 id="ex-contents" className={cn(EYEBROW, 'pb-1')}>{tr('explainer.contents')}</h2>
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
            <section key={i} id={'ex-ch-' + (i + 1)} data-first={!opens[i] || undefined}
              className={isLong(ex) ? cn(LONG_CHAPTER, peopleGap(phone), phone ? 'mt-18 pt-6' : 'mt-22 pt-7')
                : cn('ex-chapter flex scroll-mt-6 flex-col', people ? cn(peopleGap(phone), phone ? 'pt-9' : 'pt-17') : cn(hasProfiles(c) ? peopleGap(phone) : 'gap-5', phone ? 'pt-12' : 'pt-14'))} aria-labelledby={'ex-ch-title-' + (i + 1)}>
              <ShowHere.Provider value={ids => showIn(i, ids)}><ShownTitles.Provider value={shownIn[i] || NONE}>
              {React.createElement(people || hasProfiles(c) ? PeopleChapter : PlainChapter, { c, i, open: opens[i], ex, phone, h: { ...h, onGuides: onBack } })}
              </ShownTitles.Provider></ShowHere.Provider>
            </section>
          ))}
        </article>}
        {others.length + soon.length > 0 && (
          <section className={cn('ex-more flex flex-col border-t', phone ? 'gap-3 pt-10 pb-8' : 'gap-5 py-20')} aria-labelledby="ex-more">
            <div className="flex items-center justify-between gap-3">
              <h2 id="ex-more" className={EYEBROW}>{tr('explainer.more')}</h2>
              <Button variant="ghost" size="xs" className="ex-more-all" onClick={() => h.onExplainer('explainers')}>{tr('explainer.seeAll')}</Button>
            </div>
            <div className={cn('grid items-start', phone ? 'grid-cols-1 gap-3' : 'grid-cols-2 gap-6')}>
              {others.slice(0, 2).map(o => <ExplainerCard key={o.id} ex={o} phone={phone} onOpen={h.onExplainer}/>)}
              {soon.map(c => <ExplainerCard key={c.id} soon={c} phone={phone} onOpen={h.onExplainer}/>)}
            </div>
          </section>
        )}
      </div>
      {guide && phone && <ShownInChapters.Provider value={shownIn}><ChapterPill key={ex.id} ex={ex} fold={fold}/></ShownInChapters.Provider>}
    </div>
  );
}

/** Explainer tile: one poster (or a picture of who it's about), the read time
 *  and day, the title, its longer line. On phones the title is larger and the
 *  text runs the tile's full width (Andre, 2026-12-28). */
export function ExplainerTile({ ex, onOpen }: { ex: Explainer; onOpen: (id: string) => void }) {
  window.useI18n();
  const sp = useSpoilers();
  return (
    <article className="ex-tile group relative flex min-w-0 flex-col gap-2">
      {ex.tileArt
        ? <span className={cn(ROUNDED, 'grid aspect-[2/3] w-full grid-cols-2 grid-rows-2 [&>:first-child]:size-auto', LIFT)} data-tile-art="">
            {ex.tileArt.map(id => <PosterImg key={id} id={id} className="size-full min-h-0"/>)}
          </span>
        : ex.pictures
        ? <CoverArt art={sp.pick(ex.pictures.cover, ex.pictures.coverFirst, ex.pictures.spoils)} className={cn('w-full', LIFT)}/>
        : <AnyPoster id={ex.art[0]} className={cn('w-full', LIFT)}/>}
      <span className="h-1" aria-hidden="true"/>
      <div className="flex flex-col gap-1.5 pr-4 text-balance in-[.app.touch]:pr-0">
        <p className="m-0 text-caption font-semibold text-(--brand-text)">{readAndDay(ex)}</p>
        <h3 className="m-0 font-display text-tile font-normal text-foreground in-[.app.touch]:text-pullquote in-[.app.touch]:leading-[1.1] group-hover:text-(--brand-text)">
          <button type="button" className="ex-tile-open cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-3 focus-visible:after:ring-ring/50" onClick={() => onOpen(ex.id)}>{keepHyphens(loc(ex.title))}</button>
        </h3>
        <p className="m-0 text-caption text-muted-foreground in-[.app.touch]:text-pretty">{keepHyphens(loc(sp.pick(ex.promo, ex.promoFirst, ex.promoSpoils)))}</p>
      </div>
    </article>
  );
}

const linkCatalog = (): LinkCatalog => ({ titles: window.TITLES, characters: window.CHARACTERS, guides: window.GUIDES || [] });

/** The Explainers that cover a title, a character or a guide, one row each:
 *  the cover, the name and what it is (Explorations "46 · Explainer links", A,
 *  approved 2026-12-26; which ones, src/lib/explainer-links.ts). Under the plot
 *  in Details, under About in the Character and Guide panels and on a guide's
 *  page. Nothing when none covers it. `wide`: side by side, on a page.
 *  `onLeave` closes what the row sits in, where opening a page doesn't. */
export function ExplainerLinks({ page, wide = false, onLeave, className = '' }: { page: LinkPage; wide?: boolean; onLeave?: () => void; className?: string }) {
  window.useI18n();
  const sp = useSpoilers();
  const list = explainersFor(page, EXPLAINERS, linkCatalog(), sp.open);
  if (!list.length) return null;
  const go = (id: string) => {
    if (onLeave) onLeave();
    // 0, the top of its page, its heading focused.
    (window as unknown as { MCU_openExplainer?: (id: string, chapter?: number) => void }).MCU_openExplainer?.(id, 0);
  };
  return (
    <div className={cn('ex-links flex', wide ? 'flex-wrap gap-x-10' : 'flex-col', className)}>
      {list.map(ex => (
        <button key={ex.id} type="button" data-explainer-link={ex.id} onClick={() => go(ex.id)}
          className={cn('ex-link group flex min-w-0 cursor-pointer items-center gap-3 rounded-sm py-1.5 text-left', wide ? 'w-80 max-w-full' : 'w-full', FOCUS)}>
          <span className="w-8 flex-none" aria-hidden="true"><CoverArt art={ex.pictures ? ex.pictures.small || sp.pick(ex.pictures.cover, ex.pictures.coverFirst, ex.pictures.spoils) : ex.art[0]} className="w-full rounded-xs"/></span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-label font-semibold text-foreground group-hover:underline group-focus-visible:underline">{loc(ex.title)}</span>
            <span className="text-caption text-muted-foreground">{tr('explainer.one')}</span>
          </span>
          <ChevronRightIcon className="size-3 flex-none text-foreground" aria-hidden="true"/>
        </button>
      ))}
    </div>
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
        <p className="m-0 text-body text-pretty text-muted-foreground">{loc(sp.pick(ex.promo, ex.promoFirst, ex.promoSpoils))}</p>
        <span className="h-1" aria-hidden="true"/>
        <Button size="lg" className={cn('px-6', phone ? 'w-full' : 'self-start')} onClick={() => onOpen(ex.id)}>{tr('explainer.read')}</Button>
      </div>
      <div className={cn('flex flex-none gap-2.5', phone ? '' : 'gap-3')} aria-hidden="true">
        {ex.art.map(id => <AnyPoster key={id} id={id} className={phone ? 'w-[6.125rem]' : 'w-[10.75rem]'}/>)}
      </div>
    </section>
  );
}

Object.assign(window, { ExplainerPage, ExplainerTile, ExplainerPromo, BackLink, MCU_EXPLAINERS: EXPLAINERS, MCU_EXPLAINER_PROMO: EXPLAINER_PROMO });
