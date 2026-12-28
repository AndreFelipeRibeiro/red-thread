// Every Earth in Marvel's films and series (Notion "Every Earth", V7 Batch 6):
// the parts of an explainer page only this one draws. Design: Explorations
// "Every Earth · Round 2", approved by Andre on 2026-12-23. The words and the
// shapes are src/data/every-earth-data.ts; explainer.tsx draws the hero, the
// Spoilers card and More explainers, as on every explainer, and calls:
//
// - EarthTiles: the hero's six pictures ("The six the MCU follows").
// - EarthsArticle: "In this explainer" with each chapter's Earths as pills
//   (index option A), then the chapters: the number over a wide picture, the
//   picture beside the text, cards, the ways across beside a clip that stays
//   in place, Incursion, the variants, the fall, the other studios by year, the
//   stand-alone Earths, and where to start.
// - ChapterGuide: where you are on the page. Desktop, marks at the right edge
//   that open the list; phones, a pill over the bottom that opens a sheet.
//
// First watch: a piece that gives an unseen title away shows its First watch
// version or stays out (the data says which). Earth-1438 is folded in both
// modes until Avengers: Doomsday is Seen, or "Show it" is pressed.
//
// explainer.tsx and this file import each other. Only functions called while
// drawing cross over, never a value read when the file loads.
import React from 'react';
import { PreviewCard } from '@base-ui/react/preview-card';
import { ArrowRightIcon, ChevronDownIcon, ChevronUpIcon, EyeOffIcon, SearchIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Explainer, ExplainerBlock, ExplainerChapter, ExplainerStop, Loc } from '@/data/explainers-data';
import {
  EARTH_PREVIEWS, EARTH_TILES, chapterPlaces, rowId,
  type ChapterPlace, type EarthFact, type EarthPlace, type EarthRow, type EarthWay, type EarthsBlock, type NumberKind, type VariantGroup,
} from '@/data/every-earth-data';
import { snippetById } from '@/data/snippets-data';
import { matchText } from '@/lib/search-match';
import { thingPath } from '../share-card/addresses';
import { appearancesOf } from '../share-card/char-intro';
import { AnyPoster, CAPITALS, countLine, EYEBROW, EarthTag, HeldPeople, LIFT, MoreAfter, MoreAfterFact, PullQuote, WaitRow, Waits, earthTitles, goToPart, keepHyphens, leaveForChar, openOutsideWork, outsideWork, placeWaits, titleById, withEarths, type ExplainerHandlers } from './explainer';
import { VideoSnippet } from './snippet';
import { useSpoilers, ShowHere, ShownTitles, type Spoilers } from './spoilers';
import { realityBg } from './title-details';

const tr = (key: string, vars?: Record<string, unknown>) => window.MCU_I18N.tr(key, vars);
const loc = (l: Loc) => l[window.MCU_I18N.lang === 'pt-BR' ? 'pt-BR' : 'en'];
const FOCUS = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';
const READ = 'm-0 text-read text-pretty text-muted-foreground';
/** A picture's frame: rounded, with the light shadow the posters have. */
const FRAME = 'relative block overflow-hidden rounded-[14px] bg-muted shadow-card';
/** The dark foot under a number set on a picture. */
const SHADE = 'pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-(--on-image-ground) to-transparent';

const FILES = import.meta.glob<string>('../assets/earths/*.{jpg,webp}', { eager: true, query: '?url', import: 'default' });
/** The URL of a picture in src/assets/earths/, by its file name. */
export const earthPicture = (file: string): string => FILES['../assets/earths/' + file] || '';

const still = () => !!window.MCU_MOTION && window.MCU_MOTION.reduced();

/** Scroll the page (never the app's frame) to a place on it, and put the
 *  focus on its heading, so a screen reader reads on from there. */
const goTo = (id: string) => goToPart(document.getElementById(id));

function Picture({ file, focus, className, children }: { file: string; focus?: string; className: string; children?: React.ReactNode }) {
  return (
    <span className={cn(FRAME, className)}>
      <img src={earthPicture(file)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" style={{ objectPosition: focus }}/>
      {children}
    </span>
  );
}

// ---- The hero's six pictures ------------------------------------------------

export function EarthTiles({ phone }: { phone: boolean }) {
  return (
    <section className={cn('ex-index flex flex-col', phone ? 'gap-2.5' : 'gap-3')} aria-labelledby="ex-index-title">
      <h2 id="ex-index-title" className={EYEBROW}>{tr('explainer.earths.index')}</h2>
      <ul className={cn('m-0 grid list-none p-0', phone ? 'grid-cols-3 gap-2' : 'grid-cols-6 gap-3')}>
        {EARTH_TILES.map(t => (
          <li key={t.id} className="min-w-0">
            <button type="button" onClick={() => goTo('ex-earth-' + t.id)} data-earth={t.earth}
              className={cn('ex-index-item group block w-full cursor-pointer rounded-lg text-left', FOCUS)}>
              <Picture file={t.picture} focus={t.focus} className={cn('w-full rounded-lg', phone ? 'aspect-[114/164]' : 'aspect-[177/232]', LIFT)}>
                <span className={SHADE}/>
                <span className={cn('absolute inset-x-0 bottom-0 flex flex-col gap-1 text-(--on-image)', phone ? 'p-2 max-[340px]:p-1.5' : 'p-3')}>
                  <span className={cn('font-display', t.word ? 'text-tile' : 'text-pullquote')}>{t.n}</span>
                  <span className="text-caption leading-[1.25] text-wrap"><span className={cn('mr-1.5 inline-block size-1.5 -translate-y-px rounded-full ring-1 ring-(--on-image)/40', realityBg(t.earth))} aria-hidden="true"/>{loc(t.name)}</span>
                </span>
              </Picture>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---- Small parts ------------------------------------------------------------

const MARK: Record<NumberKind, string> = { screen: '●', makers: '◆', books: '■', none: '–' };

/** Where a number comes from: "● On screen". */
function KindTag({ kind }: { kind: NumberKind }) {
  return (
    <span className="ex-kind inline-flex flex-none items-center gap-1.5 rounded-full bg-muted px-2 py-0.5 text-caption font-medium text-muted-foreground" data-kind={kind}>
      <span aria-hidden="true">{MARK[kind]}</span>{tr('explainer.earths.kind.' + kind)}
    </span>
  );
}

const seasonOf = (id: string) => Number((/-s(\d+)$/.exec(id) || [])[1] || 1);
const listed = (items: (string | number)[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${tr('spoilers.and')} ${items[items.length - 1]}`);

/** A card names this many titles. Someone in more gets their count, "9 films
 *  and shows", so the card stays small. The count is the one their panel
 *  gives, every title included: a number gives nothing away. */
const NAMED_TITLES = 3;

/** "Loki, seasons 1 and 2": what a character is in, a series named once. In
 *  First watch an unseen appearance that is itself a spoiler stays out, and
 *  Avengers: Doomsday stays out in both modes until it's Seen. */
function useTitlesLine(id: string): string {
  const sp = useSpoilers();
  const quiet: Record<string, string[]> = {
    xavier: ['multiverse-madness'], 'captain-carter': ['multiverse-madness'],
    agatha: ['wandavision'],
    'peter-raimi': ['no-way-home'], 'peter-webb': ['no-way-home'],
  };
  const all = appearancesOf(window.TITLES, id, x => window.CHARACTERS[x]?.prime || x);
  const series = (t: { id: string }) => t.id.replace(/-s\d+$/, '');
  if (new Set(all.map(series)).size > NAMED_TITLES) return countLine(all);
  const own = all.filter(t => t.id !== 'doomsday' || !sp.unseen(['doomsday']).length)
    .filter(t => !(quiet[id] || []).includes(t.id) || sp.open([t.id]));
  const groups = new Map<string, typeof own>();
  for (const t of own) {
    const key = series(t);
    groups.set(key, [...(groups.get(key) || []), t]);
  }
  return listed([...groups.values()].map(g => {
    const first = titleById(g[0].id.replace(/-s\d+$/, '-s1')) || titleById(g[0].id.replace(/-s\d+$/, '')) || g[0];
    const seasons = g.map(t => seasonOf(t.id));
    const name = window.MCU_I18N.titleName(first);
    return g[0].type === 'film' || (g.length === 1 && seasons[0] === 1) ? name
      : tr(g.length > 1 ? 'explainer.earths.seasons' : 'explainer.earths.season', { title: name, n: listed(seasons) });
  }));
}

/** A person's name, in the facts or over their profile. It opens their Character panel; with a mouse
 *  it shows who they are first, in a card that stays while the pointer moves
 *  into it (Andre's comment on Round 2) and closes with Escape. */
export function CharName({ id, words, about = words, h }: { id: string; words: string; about?: string; h: ExplainerHandlers }) {
  const line = useTitlesLine(id);
  const at = React.useRef<HTMLAnchorElement>(null);
  const open = () => leaveForChar(at.current, id, h.onChar);
  const c = window.CHARACTERS[id];
  if (!c) return <>{words}</>;
  const name = window.MCU_I18N.charName(id);
  const path = window.MEDIA && window.MEDIA.actors && window.MEDIA.actors[id];
  const url = path ? (window.mediaURL('a', id, window.MEDIA.profile_base + path) || null) : null;
  return (
    <PreviewCard.Root>
      <PreviewCard.Trigger delay={250} closeDelay={250} render={
        // A link, not a button: a long name wraps like the words around it.
        <a ref={at} href={thingPath('char', id, window.MCU_I18N.lang === 'pt-BR' ? 'pt-BR' : 'en')} data-char={id}
          onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); open(); }}
          className={cn('ex-char-name rounded-sm text-inherit underline decoration-current/40 decoration-1 underline-offset-[3px] hover:text-foreground hover:decoration-current', FOCUS)}/>
      }>{keepHyphens(words)}</PreviewCard.Trigger>
      <PreviewCard.Portal>
        <PreviewCard.Positioner side="top" align="start" sideOffset={6} className="isolate z-50">
          <PreviewCard.Popup className="ex-char-card flex w-69 origin-(--transform-origin) flex-col rounded-xl bg-popover text-popover-foreground shadow-float ring-1 ring-foreground/10 transition-opacity duration-(--motion-instant) data-ending-style:opacity-0 data-starting-style:opacity-0">
            <span className="flex items-center gap-3 p-3.5">
              <span className="flex size-16 flex-none items-center justify-center overflow-hidden rounded-full text-label font-bold text-(--on-color) [&_img]:block [&_img]:size-full [&_img]:object-cover" style={{ background: c.color }} aria-hidden="true">
                <window.Portrait url={url} alt="" initials={c.initials}/>
              </span>
              <span className="flex min-w-0 flex-col gap-0.5 text-caption text-muted-foreground">
                <span className="text-body leading-[1.3] font-semibold text-foreground">{name}</span>
                <span>{c.actor}</span>
                {EARTH_PREVIEWS[id] && <span>{loc(EARTH_PREVIEWS[id])}</span>}
                {line && <span className="text-balance">{line}</span>}
              </span>
            </span>
            <button type="button" onClick={open}
              className={cn('mx-3.5 flex cursor-pointer items-center justify-between gap-2 border-t py-3 text-left text-label font-semibold text-foreground hover:text-(--brand-text)', FOCUS)}>
              {tr('explainer.earths.moreAbout', { name: about })}<ArrowRightIcon className="size-4 flex-none" aria-hidden="true"/>
            </button>
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  );
}

/** A fact's words, its people as names you can press. */
function FactWords({ f, text, h }: { f: EarthFact; text: string; h: ExplainerHandlers }) {
  const hits = (f.chars || []).map(c => ({ id: c.id, name: loc(c.name), at: text.indexOf(loc(c.name)) })).filter(c => c.at >= 0).sort((a, b) => a.at - b.at);
  if (!hits.length) return <>{text}</>;
  const out: React.ReactNode[] = [];
  let i = 0;
  for (const c of hits) {
    out.push(text.slice(i, c.at), <CharName key={c.id} id={c.id} words={c.name} h={h}/>);
    i = c.at + c.name.length;
  }
  return <>{out}{text.slice(i)}</>;
}

/** Who lives there, where to see it, where the number comes from. `stacked`:
 *  the label over the words (three cards in a row). */
function Facts({ facts, p, stacked = false, phone, h }: { facts: EarthFact[]; p?: EarthPlace; stacked?: boolean; phone: boolean; h: ExplainerHandlers }) {
  const sp = useSpoilers();
  const rows = facts.flatMap(f => {
    const v = sp.open(f.spoils) ? f.v : f.first;
    return v ? [{ f, text: loc(v) }] : [];
  });
  const wait = React.useContext(Waits).get(p || facts);
  if (!rows.length && !wait) return null;
  return (
    <dl className={cn('ex-facts m-0 flex flex-col', stacked && 'gap-3')}>
      {rows.map(({ f, text }, i) => (
        <div key={f.k} className={cn('ex-fact flex', stacked ? 'flex-col gap-0.5' : cn('gap-4 py-2.5', i > 0 && 'border-t border-border/70'))} data-fact={f.k}>
          <dt className={cn('flex-none font-semibold text-balance text-foreground', CAPITALS, stacked ? 'text-caption' : 'w-32 text-label leading-[1.45]')}>{tr('explainer.earths.fact.' + f.k)}</dt>
          <dd className={cn('m-0 min-w-0 flex-1 text-pretty text-muted-foreground', stacked ? 'text-label' : 'text-body')}><FactWords f={f} text={text} h={h}/></dd>
        </div>
      ))}
      {wait && <MoreAfterFact wait={wait} about={loc(p!.name || p!.short.name || p!.short.n)} phone={phone} stacked={stacked} first={!rows.length}/>}
    </dl>
  );
}

const NO_FACTS: EarthFact[] = [];

/** Phones, chapters 6 and 7: the facts wait behind a row (Andre, 2026-12-20:
 *  "Yes, close them"). */
function Details({ p, children }: { p: EarthPlace; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  // "Show it" opens it too, or what comes in would stay behind the row.
  const waits = React.useContext(Waits).has(p), [waited, setWaited] = React.useState(waits);
  if (waits !== waited) { setWaited(waits); if (waited) setOpen(true); }
  const id = React.useId();
  return (
    <div className="ex-details border-t border-border/70">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}
        className={cn('flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-sm text-left text-body font-medium text-foreground', FOCUS)}>
        {tr('explainer.earths.details')}<ChevronDownIcon aria-hidden="true" className={cn('size-4 flex-none transition-transform motion-reduce:transition-none', open && 'rotate-180')}/>
      </button>
      <div id={id} hidden={!open} className="pb-2">{children}</div>
    </div>
  );
}

/** A small poster: a catalog title opens its details, another studio's film
 *  its own panel. */
function Poster({ id, className, h }: { id: string; className: string; h: ExplainerHandlers }) {
  const t = titleById(id);
  const out = t ? null : outsideWork(id);
  if (!t && !out) return null;
  const name = t ? window.MCU_I18N.titleName(t) : loc(out!.name);
  return (
    <button type="button" onClick={() => (t ? h.onTitle(id) : openOutsideWork(id))} data-title={id} title={name} aria-label={tr('details.openTitle', { title: name })}
      className={cn('ex-poster group flex-none cursor-pointer rounded-lg', FOCUS, className)}>
      <AnyPoster id={id} className={cn('w-full shadow-card', LIFT)}/>
    </button>
  );
}

function Posters({ p, small = false, h }: { p: EarthPlace; small?: boolean; h: ExplainerHandlers }) {
  const sp = useSpoilers();
  const shown = p.posters.flatMap(x => (typeof x === 'string' ? [x] : sp.open(x.spoils) ? [x.id] : []));
  if (!shown.length) return null;
  const all = p.of === 'catalog' ? earthTitles(p.earth || p.id).length : p.of || 0;
  return (
    <div className="ex-posters flex flex-wrap items-center gap-2 max-[420px]:gap-1.5">
      {shown.map(id => <Poster key={id} id={id} h={h} className={small ? 'w-14 max-[420px]:w-11' : 'w-18 max-[420px]:w-11'}/>)}
      {all > shown.length && <span className="pl-1 text-caption text-muted-foreground tabular-nums">{tr('explainer.earths.more', { n: all - shown.length })}</span>}
    </div>
  );
}

function Tags({ p, h }: { p: EarthPlace; h: ExplainerHandlers }) {
  return (
    <div className="ex-tags flex flex-wrap items-center gap-x-3 gap-y-1.5">
      {p.earth && <EarthTag earth={p.earth} onTitle={h.onTitle} className="text-label [&_.reality-name]:first-letter:uppercase"/>}
      <KindTag kind={p.kind}/>
    </div>
  );
}

/** The number set on its picture: "Earth" over "616". It is the heading. */
function OnPicture({ n, card = false }: { n: string; card?: boolean }) {
  return (
    <>
      <span className={SHADE}/>
      <h3 className={cn('absolute bottom-0 left-0 m-0 flex flex-col font-normal text-(--on-image)', card ? 'p-5' : 'px-9 py-6 max-[899px]:p-5')}>
        <span className={cn('font-medium', card ? 'text-heading' : 'text-title')}>{tr('explainer.earths.earth')} </span>
        <span className={cn('font-display', card ? 'text-earth-card' : 'text-earth')}>{n}</span>
      </h3>
    </>
  );
}

function ClipFigure({ id, caption, className }: { id: string; caption?: string; className?: string }) {
  const snip = snippetById(id);
  if (!snip) return null;
  return (
    <figure className={cn('ex-clip m-0 flex flex-col gap-2.5', className)} data-clip={id}>
      <VideoSnippet snip={snip} sound inView className="mb-0 rounded-[14px] shadow-card"/>
      {caption && <figcaption className="m-0 text-label text-balance text-muted-foreground">{caption}</figcaption>}
    </figure>
  );
}

// ---- An Earth's entry -------------------------------------------------------

type PlaceProps = { p: EarthPlace; phone: boolean; h: ExplainerHandlers };

function placeText(p: EarthPlace, open: boolean, h: ExplainerHandlers) {
  return withEarths(loc(!open && p.textFirst ? p.textFirst : p.text), h.onTitle);
}

/** A picture across the page, the number on it. */
function WidePlace({ p, phone, h }: PlaceProps) {
  const sp = useSpoilers();
  const facts = <Facts facts={p.facts} p={p} phone={phone} h={h}/>;
  const words = (
    <div className={cn('flex min-w-0 flex-col', phone ? 'gap-3.5' : 'flex-[616] gap-4')}>
      <Tags p={p} h={h}/>
      {p.name && <p className="m-0 font-display text-tile text-foreground">{keepHyphens(loc(p.name))}</p>}
      <p className={READ}>{placeText(p, sp.open(p.spoils), h)}</p>
      <Posters p={p} h={h}/>
    </div>
  );
  return (
    <article id={'ex-earth-' + p.id} className={cn('ex-place flex scroll-mt-6 flex-col', phone ? 'gap-4' : 'gap-7')} data-place={p.id}>
      <Picture file={p.picture!} focus={p.focus} className={phone ? 'aspect-[358/400]' : 'aspect-[1120/540]'}><OnPicture n={p.number!}/></Picture>
      {phone ? <>{words}{facts}</> : <div className="flex items-start gap-14">{words}<div className="min-w-0 flex-[448]">{facts}</div></div>}
    </article>
  );
}

const PLACE_TITLE = 'm-0 font-display font-normal text-balance text-foreground';

/** The picture (or a clip) beside everything else. */
function SplitPlace({ p, phone, h, titleRef }: PlaceProps & { titleRef?: React.Ref<HTMLHeadingElement> }) {
  const sp = useSpoilers();
  const name = loc(p.name!);
  const media = p.clip
    ? <ClipFigure id={p.clip} caption={p.caption && loc(p.caption)}/>
    : (
      <figure className="m-0 flex flex-col gap-2.5">
        <Picture file={p.picture!} focus={p.focus} className="aspect-[3/2]"/>
        {p.caption && <figcaption className="m-0 text-label text-balance text-muted-foreground">{loc(p.caption)}</figcaption>}
      </figure>
    );
  return (
    <article id={'ex-earth-' + p.id} className={cn('ex-place flex scroll-mt-6', phone ? 'flex-col gap-4' : cn('items-center gap-12', p.right && 'flex-row-reverse'))} data-place={p.id}>
      <div className={cn('min-w-0', !phone && 'flex-[600]')}>{media}</div>
      <div className={cn('flex min-w-0 flex-col', phone ? 'gap-3.5' : 'flex-[472] gap-4')}>
        <Tags p={p} h={h}/>
        <h3 ref={titleRef} className={cn(PLACE_TITLE, name.length > 14 ? 'text-banner' : 'text-place')}>{keepHyphens(name)}</h3>
        <p className={READ}>{placeText(p, sp.open(p.spoils), h)}</p>
        <Facts facts={p.facts} p={p} phone={phone} h={h}/>
        <Posters p={p} h={h}/>
      </div>
    </article>
  );
}

/** One of two or three in a row. */
function CardPlace({ p, phone, wide, h }: PlaceProps & { wide: boolean }) {
  const sp = useSpoilers();
  const folds = phone && !wide;
  const facts = <Facts facts={p.facts} p={folds ? undefined : p} stacked={!wide && !phone} phone={phone} h={h}/>;
  return (
    <article id={'ex-earth-' + p.id} className="ex-place flex min-w-0 scroll-mt-6 flex-col gap-4" data-place={p.id}>
      <Picture file={p.picture!} focus={p.focus} className={phone ? (wide ? 'aspect-[358/300]' : 'aspect-[358/260]') : wide ? 'aspect-[552/400]' : 'aspect-[363/300]'}><OnPicture n={p.number!} card/></Picture>
      <Tags p={p} h={h}/>
      {p.name && <p className={cn(PLACE_TITLE, phone ? 'text-tile' : 'text-pullquote')}>{keepHyphens(loc(p.name))}</p>}
      <p className={wide ? READ : 'm-0 text-body leading-[1.6] text-pretty text-muted-foreground'}>{placeText(p, sp.open(p.spoils), h)}</p>
      {folds ? <><Details p={p}>{facts}</Details><Facts facts={NO_FACTS} p={p} phone h={h}/></> : facts}
      <Posters p={p} h={h}/>
    </article>
  );
}

/** Another studio's Earth, by its first film's year. */
function LinePlace({ p, phone, h }: PlaceProps) {
  const sp = useSpoilers();
  const year = <p className="ex-year m-0 font-display text-pullquote text-muted-foreground/60 tabular-nums">{p.year}</p>;
  const picture = <Picture file={p.picture!} focus={p.focus} className="aspect-[5/3]"/>;
  const words = (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className={cn(PLACE_TITLE, 'text-pullquote')}>{keepHyphens(loc(p.name!))}</h3>
        <KindTag kind={p.kind}/>
      </div>
      {p.whose && <p className="m-0 text-title font-semibold text-foreground">{keepHyphens(loc(p.whose))}</p>}
      <p className="m-0 text-body leading-[1.6] text-pretty text-muted-foreground">{placeText(p, sp.open(p.spoils), h)}</p>
    </>
  );
  const facts = <Facts facts={p.facts} p={phone ? undefined : p} phone={phone} h={h}/>;
  return (
    <article id={'ex-earth-' + p.id} className={cn('ex-place ex-line scroll-mt-6 border-t', phone ? 'flex flex-col gap-3 pt-7' : 'grid grid-cols-[5.5rem_minmax(0,440fr)_minmax(0,528fr)] gap-8 py-9')} data-place={p.id}>
      {phone
        ? <>{year}{picture}<Posters p={p} small h={h}/>{words}<Details p={p}>{facts}</Details><Facts facts={NO_FACTS} p={p} phone h={h}/></>
        : <>{year}<div className="flex min-w-0 flex-col gap-3">{picture}<Posters p={p} small h={h}/></div><div className="flex min-w-0 flex-col gap-2.5">{words}{facts}</div></>}
    </article>
  );
}

function Places({ places, phone, h }: { places: EarthPlace[]; phone: boolean; h: ExplainerHandlers }) {
  if (places[0].look === 'card') {
    return (
      <div className={cn('grid', phone ? 'grid-cols-1 gap-12' : places.length === 2 ? 'grid-cols-2 gap-4' : 'grid-cols-3 gap-x-4 gap-y-16')}>
        {places.map(p => <CardPlace key={p.id} p={p} phone={phone} wide={places.length === 2} h={h}/>)}
      </div>
    );
  }
  const line = places[0].look === 'line';
  return (
    <div className={cn('flex flex-col', line ? (phone ? 'gap-10' : '') : phone ? 'gap-18' : 'gap-32')}>
      {places.map(p => (p.look === 'wide' ? <WidePlace key={p.id} p={p} phone={phone} h={h}/> : p.look === 'line' ? <LinePlace key={p.id} p={p} phone={phone} h={h}/> : <SplitPlace key={p.id} p={p} phone={phone} h={h}/>))}
    </div>
  );
}

/** Earth-1438, folded so it doesn't give Avengers: Doomsday away. "Show it"
 *  opens it here, on this visit, and leaves the settings alone. */
function Fold({ b, open, onShow, phone, h }: { b: Extract<EarthsBlock, { fold: EarthPlace }>; open: boolean; onShow: () => void; phone: boolean; h: ExplainerHandlers }) {
  const sp = useSpoilers();
  const pressed = React.useRef(false);
  const head = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => {
    if (!open || !pressed.current || !head.current) return;
    head.current.tabIndex = -1;
    head.current.style.outline = 'none';
    head.current.focus({ preventScroll: true });
  }, [open]);
  const show = <Button variant="outline" size="sm" className={cn('ex-show self-start', phone && 'h-11 px-4')} aria-label={tr('explainer.earths.showAria', { name: loc(b.fold.name!) })} onClick={() => { pressed.current = true; onShow(); }}>{tr('explainer.earths.show')}</Button>;
  if (open) return <SplitPlace p={b.fold} phone={phone} h={h} titleRef={head}/>;
  if (!sp.rewatch) {
    return (
      <div id={'ex-earth-' + b.fold.id} className={cn('ex-fold flex scroll-mt-6 gap-x-6 gap-y-2', phone ? 'flex-col' : 'max-w-[42.5rem] items-center justify-between')} data-fold={b.fold.id}>
        <HeldPeople name={loc(b.fold.name!)} note={loc(b.noteFirst)}/>
        <div className={phone ? 'pl-[3.25rem]' : ''}>{show}</div>
      </div>
    );
  }
  return (
    <article id={'ex-earth-' + b.fold.id} className={cn('ex-fold flex scroll-mt-6', phone ? 'flex-col gap-4' : 'items-center gap-12')} data-fold={b.fold.id}>
      <div className={cn('flex flex-col items-center justify-center gap-2.5 rounded-[14px] bg-muted p-6 text-center text-muted-foreground', phone ? 'aspect-[358/200]' : 'aspect-[600/380] min-w-0 flex-[600]')}>
        <EyeOffIcon className="size-7" aria-hidden="true"/><span className="text-label">{loc(b.from)}</span>
      </div>
      <div className={cn('flex min-w-0 flex-col gap-4', !phone && 'flex-[472]')}>
        <h3 className={cn(PLACE_TITLE, 'text-place')}>{keepHyphens(loc(b.fold.name!))}</h3>
        <p className={READ}>{loc(b.note)}</p>
        {show}
      </div>
    </article>
  );
}

// ---- The ways across --------------------------------------------------------

/** How far you scroll for each way, in screens. */
const WAY_SCROLL = { desk: 0.7, phone: 0.6 };

/** The ways across. The clip and its words hold still together while the page
 *  scrolls: the words fade from one way to the next, and each dash fills as
 *  its way goes by. One player for all of them, so the sound carries on.
 *  Where the two don't fit on the screen at once (a phone on its side, very
 *  large text), a plain list, a clip over each way. */
function Ways({ ways, phone, h }: { ways: EarthWay[]; phone: boolean; h: ExplainerHandlers }) {
  const [now, setNow] = React.useState(0);
  const [before, setBefore] = React.useState(0);
  const [top, setTop] = React.useState<number | null>(0);
  const ref = React.useRef<HTMLDivElement>(null);
  const stage = React.useRef<HTMLDivElement>(null);
  const n = ways.length;
  const active = Math.min(now, n - 1);
  const pinned = top !== null;
  /** The page size it last didn't fit in: another one is worth a try. */
  const tight = React.useRef('');

  React.useLayoutEffect(() => {
    const page = ref.current?.closest<HTMLElement>('.ex-page');
    if (!page) return undefined;
    // The phone's chapter button floats over the bottom of the page.
    const spare = phone ? 60 : 0;
    const measure = () => {
      const now = `${page.clientWidth} ${page.clientHeight}`;
      if (!stage.current) { if (tight.current !== now) setTop(0); return; }
      const room = page.clientHeight - spare - stage.current.offsetHeight;
      if (room < 8) tight.current = now;
      setTop(room >= 8 ? Math.round(room / 2) : null);
    };
    const size = new ResizeObserver(measure);
    size.observe(page);
    if (stage.current) size.observe(stage.current);
    return () => size.disconnect();
  }, [phone, pinned, n]);

  React.useEffect(() => {
    const box = ref.current;
    const page = box?.closest<HTMLElement>('.ex-page');
    if (!box || !page || !pinned) return undefined;
    const dashes = [...box.querySelectorAll<HTMLElement>('[data-dash]')];
    let frame = 0;
    let last = -1;
    const read = () => {
      frame = 0;
      const gone = page.getBoundingClientRect().top + (top || 0) - box.getBoundingClientRect().top;
      const all = box.offsetHeight - (stage.current?.offsetHeight || 0);
      const at = all > 0 ? Math.min(1, Math.max(0, gone / all)) * n : 0;
      dashes.forEach((d, i) => { d.style.scale = `${Math.min(1, Math.max(0, at - i))} 1`; });
      const i = Math.min(n - 1, Math.floor(at));
      if (i !== last) { if (last >= 0) setBefore(last); last = i; setNow(i); }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    page.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(frame); page.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [pinned, top, n]);

  /** A link of a way that isn't showing, reached with the keyboard. */
  const bring = (i: number) => {
    const box = ref.current;
    const page = box?.closest<HTMLElement>('.ex-page');
    if (!box || !page || !pinned || i === active) return;
    const start = box.getBoundingClientRect().top - page.getBoundingClientRect().top + page.scrollTop - (top || 0);
    page.scrollTo({ top: start + (box.offsetHeight - (stage.current?.offsetHeight || 0)) * (i + 0.5) / n, behavior: 'auto' });
  };

  const title = cn(PLACE_TITLE, phone ? 'text-pullquote' : 'text-promo');
  const words = (w: EarthWay) => (
    <>
      <h3 className={title}>{keepHyphens(loc(w.title))}</h3>
      <p className={READ}>{withEarths(loc(w.text), h.onTitle)}</p>
      <button type="button" onClick={() => h.onTitle(w.from.title)} data-title={w.from.title}
        className={cn('cursor-pointer self-start rounded-sm text-left text-label font-semibold text-foreground underline-offset-4 hover:text-(--brand-text) hover:underline', FOCUS)}>{loc(w.from.label)}</button>
    </>
  );
  if (!pinned) {
    return (
      <div ref={ref} className="ex-ways">
        <ol className="m-0 flex list-none flex-col gap-12 p-0">
          {ways.map(w => <li key={w.id} data-way={w.id} className="ex-way flex flex-col gap-3"><ClipFigure id={w.clip} className="max-w-160"/>{words(w)}</li>)}
        </ol>
      </div>
    );
  }
  const snip = snippetById(ways[active].clip);
  const under = snippetById((ways[before] || ways[active]).clip);
  return (
    <div ref={ref} className="ex-ways" data-now={ways[active].id}>
      <div ref={stage} className={cn('ex-ways-stage sticky', phone ? 'flex flex-col gap-5' : 'grid grid-cols-[minmax(0,640fr)_minmax(0,408fr)] items-center gap-18')} style={{ top: top || 0 }}>
        <div className={cn('relative w-full overflow-hidden rounded-[14px] bg-muted shadow-card', phone ? 'aspect-video max-h-[max(7.5rem,24dvh)]' : 'aspect-[16/10]')}>
          {/* Pinned to the box, not 100% of it: on phones Safari takes that
              from the 16:9 shape, not max-h, and cuts off the buttons. */}
          {snip && <VideoSnippet snip={snip} sound inView className="absolute inset-0 mb-0 aspect-auto"/>}
          {/* The way before, fading out over the new one. */}
          {under && under !== snip && <img key={`${under.id}-${active}`} src={under.still} alt="" className="pointer-events-none absolute inset-0 z-10 size-full object-cover animate-[m-fade-away_var(--motion-slow)_var(--ease-standard)_both] motion-reduce:hidden"/>}
        </div>
        <div className={cn('flex min-w-0 flex-col', phone ? 'gap-4' : 'gap-5')}>
          {n > 1 && (
            <span className="ex-ways-dashes flex gap-1.5" aria-hidden="true">
              {ways.map(w => <span key={w.id} className="h-[3px] w-10 overflow-hidden rounded-full bg-border"><span data-dash={w.id} className="block size-full origin-left scale-x-0 rounded-full bg-foreground"/></span>)}
            </span>
          )}
          <ol className="m-0 grid list-none p-0">
            {ways.map((w, i) => (
              <li key={w.id} data-way={w.id} data-on={i === active || undefined} onFocus={() => bring(i)}
                className={cn('ex-way col-start-1 row-start-1 flex flex-col ease-standard transition-opacity motion-reduce:transition-none', phone ? 'gap-3' : 'gap-4',
                  // The words leaving go first, so the two are never read at once.
                  i === active ? 'opacity-100 duration-(--motion-slow) delay-(--motion-fast)' : 'pointer-events-none opacity-0 duration-(--motion-fast)')}>
                {words(w)}
              </li>
            ))}
          </ol>
        </div>
      </div>
      {n > 1 && <div aria-hidden="true" style={{ height: `${n * (phone ? WAY_SCROLL.phone : WAY_SCROLL.desk) * 100}dvh` }}/>}
    </div>
  );
}

/** A text with one of its words in bold. */
function strong(text: string, word?: string) {
  const at = word ? text.lastIndexOf(word) : -1;
  return at < 0 ? keepHyphens(text) : <>{keepHyphens(text.slice(0, at))}<strong className="font-semibold text-foreground">{word}</strong>{keepHyphens(text.slice(at + word!.length))}</>;
}

function Variant({ v, phone, h }: { v: VariantGroup; phone: boolean; h: ExplainerHandlers }) {
  const sp = useSpoilers(), wait = React.useContext(Waits).get(v);
  return (
    <article className="ex-variant flex min-w-0 flex-col gap-3.5" data-variant={v.id}>
      <Picture file={v.picture} focus={v.focus} className="aspect-video"/>
      <h3 className={cn(PLACE_TITLE, phone ? 'text-tile' : 'text-pullquote')}>{keepHyphens(loc(v.title))}</h3>
      <p className={READ}>{withEarths(loc(sp.pick(v.text, v.textFirst, v.spoils)), h.onTitle)}</p>
      {wait && <MoreAfter ids={wait.ids} about={loc(v.title)} h={h}/>}
    </article>
  );
}

function Row({ r, h }: { r: EarthRow; h: ExplainerHandlers }) {
  return (
    <li id={'ex-earth-' + rowId(r.poster)} className="ex-row flex scroll-mt-6 break-inside-avoid items-start gap-5 border-t py-4" data-row={r.poster}>
      <Poster id={r.poster} className="w-18 max-[420px]:w-16" h={h}/>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h4 className="m-0 font-display text-tile font-normal text-foreground">{loc(r.n)}</h4>
          {r.kind !== 'none' && <KindTag kind={r.kind}/>}
        </div>
        <p className="m-0 text-body text-pretty text-muted-foreground">{loc(r.text)}</p>
        <p className="m-0 text-label font-semibold text-foreground">{keepHyphens(loc(r.film))}</p>
      </div>
    </li>
  );
}

// ---- A chapter --------------------------------------------------------------

/** The column the reading text keeps to on desktop, under the chapter title. */
export const COLUMN = 'ml-[min(13.75rem,20cqw)] max-w-[42.5rem]';

/** A chapter's opening on the long pages (Marvel's Earths, How magic works):
 *  a line above, the large number in its own column on desktop and "Chapter 1"
 *  over the heading on phones, then the heading and its text. */
export const LONG_CHAPTER = 'ex-chapter flex scroll-mt-0 flex-col border-t border-foreground/60';
export function ChapterOpening({ n, title, phone, children }: { n: number; title: string; phone: boolean; children?: React.ReactNode }) {
  return (
    <div className={phone ? 'flex flex-col gap-3' : 'flex items-start'}>
      {phone
        ? <p className="m-0 text-caption font-semibold text-(--brand-text)">{tr('explainer.chapter', { n })}</p>
        : <p className="m-0 flex w-[min(13.75rem,20cqw)] flex-none flex-col gap-1 text-caption font-semibold text-(--brand-text)">{tr('explainer.earths.chapter')} <span className="font-display text-earth-card font-normal text-foreground">{n}</span></p>}
      <div className={cn('flex min-w-0 flex-col gap-4.5', !phone && 'max-w-[42.5rem] flex-1')}>
        <h2 id={'ex-ch-title-' + n} className={cn('m-0 font-display font-normal text-balance text-foreground', phone ? 'text-chapter' : 'text-promo')}>{keepHyphens(title)}</h2>
        {children}
      </div>
    </div>
  );
}

/** Where to start on the long pages: large posters, each with its number. */
export function StartPosters({ stops, phone, h }: { stops: ExplainerStop[]; phone: boolean; h: ExplainerHandlers }) {
  const sp = useSpoilers();
  return (
    <ol className={cn('ex-stops m-0 grid list-none p-0', phone ? 'grid-cols-2 gap-x-4 gap-y-8' : 'grid-cols-4 gap-6')}>
      {stops.map((s, i) => {
        const t = titleById(s.title);
        if (!t) return null;
        return (
          <li key={s.title} className="min-w-0">
            <button type="button" onClick={() => h.onTitle(t.id)} data-title={t.id} className={cn('ex-stop group flex w-full cursor-pointer flex-col gap-3 rounded-[10px] text-left', FOCUS)}>
              <AnyPoster id={t.id} className={cn('w-full rounded-[10px] shadow-card', LIFT)}/>
              <span className="flex items-start gap-2.5">
                <span className="flex-none font-display text-pullquote leading-[.9] text-(--brand-text)" aria-hidden="true">{i + 1}</span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="text-heading leading-[1.3] font-semibold text-foreground group-hover:text-(--brand-text)">{window.MCU_I18N.titleName(t)}</span>
                  <span className="text-label text-muted-foreground">{loc(sp.pick(s.why, s.whyFirst, s.spoils))}</span>
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** "Outside the MCU." opens the chapters about other studios. */
const OUTSIDE = () => <><strong className="font-semibold text-foreground">{tr('outside.badge')}.</strong> </>;

function EarthsBlockView({ b, phone, h, fold, onShow }: { b: ExplainerBlock; phone: boolean; h: ExplainerHandlers; fold: boolean; onShow: () => void }) {
  const sp = useSpoilers(), waits = React.useContext(Waits);
  const column = phone ? '' : COLUMN;
  const wait = waits.get(b);
  if ('needs' in b && b.needs && !sp.open(b.needs)) return wait ? <div className={column}><WaitRow wait={wait}/></div> : null;
  /** The rows for what a list leaves out, under it. */
  const rows = (items: object[], after: boolean) => {
    const left = items.flatMap(x => waits.get(x) || []);
    return left.length > 0 && <div className={cn('ex-held-rows flex flex-col', column, after && 'pt-8')}>{left.map(w => <WaitRow key={w.ids.join()} wait={w}/>)}</div>;
  };
  if ('numberKey' in b) {
    return (
      <div className={cn('ex-number-key flex flex-col', column)}>
        <p className={cn(READ, 'pb-4')}>{loc(b.numberKey.lead)}</p>
        <dl className="m-0 flex flex-col">
          {b.numberKey.rows.map(r => (
            <div key={r.kind} className={cn('flex border-t py-3', phone ? 'flex-col gap-1.5' : 'items-baseline gap-4')}>
              <dt className={phone ? '' : 'w-40 flex-none'}><KindTag kind={r.kind}/></dt>
              <dd className="m-0 text-body text-pretty text-muted-foreground">{loc(r.text)}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }
  if ('quote' in b) return <div className={column}><PullQuote text={loc(sp.pick(b.quote, b.quoteFirst, b.spoils))} phone={phone} className="my-0"/></div>;
  if ('aside' in b) {
    return (
      <div role="note" className={cn('ex-aside flex flex-col gap-1.5 rounded-[14px] bg-muted', phone ? 'p-5' : cn(column, 'px-6 py-5'))}>
        <h3 className="m-0 text-label font-semibold text-foreground">{loc(sp.pick(b.aside.title, b.aside.titleFirst, b.spoils))}</h3>
        <p className="m-0 text-body leading-[1.6] text-pretty text-muted-foreground">{withEarths(loc(sp.pick(b.aside.body, b.aside.bodyFirst, b.spoils)), h.onTitle)}</p>
      </div>
    );
  }
  if ('places' in b) return <Places places={b.places} phone={phone} h={h}/>;
  if ('fold' in b) return <Fold b={b} open={fold} onShow={onShow} phone={phone} h={h}/>;
  if ('ways' in b) {
    const open = b.ways.filter(w => sp.open(w.needs));
    return <>{open.length > 0 && <Ways ways={open} phone={phone} h={h}/>}{rows(b.ways.filter(w => !open.includes(w)), open.length > 0)}</>;
  }
  if ('callout' in b) {
    const c = b.callout;
    return (
      <section className={cn('ex-callout flex rounded-[14px] bg-muted', phone ? 'flex-col gap-5 p-5' : 'items-center gap-14 p-5')}>
        <Picture file={c.picture} focus={c.focus} className={cn('aspect-video min-w-0', !phone && 'flex-[560]')}/>
        <div className={cn('flex min-w-0 flex-col gap-3', !phone && 'flex-[464] pr-9')}>
          <h3 className={cn(PLACE_TITLE, 'text-place')}>{loc(c.title)}</h3>
          <p className={READ}>{strong(loc(c.text), c.strong && loc(c.strong))}</p>
        </div>
      </section>
    );
  }
  if ('variants' in b) {
    const open = b.variants.filter(v => sp.open(v.needs));
    return (
      <>
        <div className={cn('grid', phone ? 'grid-cols-1 gap-10' : 'grid-cols-2 gap-x-6 gap-y-14')}>
          {open.map(v => <Variant key={v.id} v={v} phone={phone} h={h}/>)}
        </div>
        {rows(b.variants.filter(v => !open.includes(v)), true)}
      </>
    );
  }
  if ('moment' in b) {
    const m = b.moment;
    return (
      <section className={cn('ex-moment flex', phone ? 'flex-col gap-4' : 'flex-row-reverse items-center gap-14')}>
        <ClipFigure id={m.clip} caption={loc(m.caption)} className={cn('min-w-0', !phone && 'flex-[600]')}/>
        <div className={cn('flex min-w-0 flex-col gap-4', !phone && 'flex-[464]')}>
          <h3 className={cn(PLACE_TITLE, phone ? 'text-pullquote' : 'text-banner')}>{keepHyphens(loc(m.title))}</h3>
          {m.text.map((t, i) => <p key={i} className={READ}>{withEarths(loc(t), h.onTitle)}</p>)}
        </div>
      </section>
    );
  }
  if ('wideStill' in b) return <Picture file={b.wideStill} focus="50% 30%" className={phone ? 'aspect-[3/2]' : 'aspect-[1120/520]'}/>;
  if ('rows' in b) {
    return (
      <div className={cn('flex flex-col', phone ? 'gap-12' : 'gap-20')}>
        {b.rows.map(g => (
          <section key={g.title.en} className="flex flex-col gap-3">
            <h3 className="m-0 font-display text-tile font-normal text-foreground">{loc(g.title)}</h3>
            <ul className={cn('m-0 list-none p-0', !phone && 'columns-2 gap-6')}>{g.items.map(r => <Row key={r.poster} r={r} h={h}/>)}</ul>
          </section>
        ))}
      </div>
    );
  }
  if ('stops' in b) return <StartPosters stops={b.stops} phone={phone} h={h}/>;
  return null;
}

/** Whether a block has anything to show in this mode: an empty one would
 *  leave a gap. */
function useShown() {
  const sp = useSpoilers();
  return (b: ExplainerBlock): boolean => {
    if ('read' in b) return false;
    if ('needs' in b && b.needs && !sp.open(b.needs)) return false;
    if ('ways' in b) return b.ways.some(w => sp.open(w.needs));
    return true;
  };
}

/** Pieces that belong together sit closer than the rest. */
const small = (b: ExplainerBlock, sp: Spoilers) => 'aside' in b || ('needs' in b && !!b.needs && !sp.open(b.needs));

function Chapter({ c, i, phone, h, fold, onShow }: { c: ExplainerChapter; i: number; phone: boolean; h: ExplainerHandlers; fold: boolean; onShow: () => void }) {
  const sp = useSpoilers();
  const shown = useShown();
  const waits = React.useMemo(() => placeWaits(c, sp), [c, sp]);
  const texts = c.blocks.flatMap(b => ('read' in b ? b.read : []));
  const read = texts.flatMap(r => { const v = sp.open(r.spoils) ? r.full : r.first; return v ? [loc(v)] : []; });
  const rest = c.blocks.filter(b => shown(b) || waits.has(b) || ('ways' in b && b.ways.some(w => waits.has(w))));
  return (
    <Waits.Provider value={waits}><section id={'ex-ch-' + (i + 1)} className={cn(LONG_CHAPTER, phone ? 'mt-18 pt-6' : 'mt-36 pt-7')} aria-labelledby={'ex-ch-title-' + (i + 1)}>
      <ChapterOpening n={i + 1} title={loc(c.title)} phone={phone}>
        {read.map((p, j) => <p key={j} className={READ}>{j === 0 && c.outside && <OUTSIDE/>}{withEarths(p, h.onTitle)}</p>)}
        {texts.map((r, j) => waits.has(r) && <WaitRow key={'w' + j} wait={waits.get(r)!}/>)}
      </ChapterOpening>
      {rest.map((b, j) => (
        <div key={c.blocks.indexOf(b)} className={small(b, sp) && j > 0 && small(rest[j - 1], sp) ? 'pt-4' : 'numberKey' in b ? (phone ? 'pt-9' : 'pt-14') : phone ? 'pt-14' : 'pt-24'}>
          <EarthsBlockView b={b} phone={phone} h={h} fold={fold} onShow={onShow}/>
        </div>
      ))}
    </section></Waits.Provider>
  );
}

// ---- In this explainer ------------------------------------------------------

/** What each chapter was asked to show ("Show it"), for the lists of places
 *  outside the chapters. */
export const ShownInChapters = React.createContext<Record<number, string[]>>({});

/** The places of a chapter that can be named now. */
function useOpenPlaces(fold: boolean) {
  const sp = useSpoilers();
  const shownIn = React.useContext(ShownInChapters);
  const open = (needs: string[] | undefined, i: number) => sp.open(needs) || needs!.every(t => !sp.unseen([t]).length || (shownIn[i] || []).includes(t));
  return (c: ExplainerChapter, i: number): ChapterPlace[] => chapterPlaces(c.blocks).filter(p => open(p.needs, i) && (p.at !== '1438' || fold));
}
const countOf = (c: ExplainerChapter) => {
  const n = chapterPlaces(c.blocks).length;
  return n ? tr(c.count === 'places' ? 'explainer.earths.places' : 'explainer.earths.count', { n }) : '';
};

function PlacePills({ places, onGo }: { places: ChapterPlace[]; onGo: (at: string) => void }) {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
      {places.map(p => (
        <li key={p.at} className="max-w-full">
          <button type="button" onClick={() => onGo(p.at)} data-go={p.at}
            className={cn('ex-pill inline-flex min-h-9 max-w-full cursor-pointer items-center gap-2 rounded-full border bg-card px-3.5 py-1 text-left text-label hover:bg-accent in-[.app.touch]:min-h-11', FOCUS)}>
            <span className="flex-none font-semibold text-foreground">{loc(p.n)}</span>
            {p.name && <span className="min-w-0 truncate text-muted-foreground">{loc(p.name)}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Contents({ ex, phone, fold }: { ex: Explainer; phone: boolean; fold: boolean }) {
  const placesOf = useOpenPlaces(fold);
  const [open, setOpen] = React.useState<number[]>([]);
  return (
    <nav className="ex-contents flex flex-col" aria-labelledby="ex-contents">
      <h2 id="ex-contents" className={cn(EYEBROW, 'pb-2')}>{tr('explainer.contents')}</h2>
      <ol className="m-0 list-none border-t p-0">
        {ex.chapters.map((c, i) => {
          const count = countOf(c);
          const places = placesOf(c, i);
          const on = open.includes(i);
          const list = 'ex-contents-list-' + (i + 1);
          return (
            <li key={i} className="border-b">
              <div className="flex items-stretch gap-3">
                <button type="button" onClick={() => goTo('ex-ch-' + (i + 1))}
                  className={cn('ex-contents-row group flex min-w-0 flex-1 cursor-pointer items-center rounded-md text-left', FOCUS, phone ? 'min-h-12 gap-3 py-2.5' : 'min-h-14 py-3')}>
                  <span className={cn('flex-none font-display text-tile text-muted-foreground tabular-nums group-hover:text-(--brand-text)', phone ? 'w-5' : 'w-11')}>{i + 1}</span>
                  <span className={cn('font-medium text-foreground group-hover:text-(--brand-text)', phone ? 'text-body' : 'text-heading')}>{loc(c.title)}</span>
                </button>
                {count && places.length > 0 && (
                  <button type="button" aria-expanded={on} aria-controls={list} aria-label={`${loc(c.title)}: ${count}`} onClick={() => setOpen(on ? open.filter(x => x !== i) : [...open, i])}
                    className={cn('ex-contents-more flex min-w-11 flex-none cursor-pointer items-center gap-2 rounded-md text-label text-muted-foreground tabular-nums hover:text-foreground', FOCUS)}>
                    {!phone && i === 1 && <span className="flex gap-1.5 pr-1" aria-hidden="true">{EARTH_TILES.map(t => <span key={t.id} className={cn('size-1.5 rounded-full', realityBg(t.earth))}/>)}</span>}
                    {count}<ChevronDownIcon aria-hidden="true" className={cn('size-4 flex-none transition-transform motion-reduce:transition-none', on && 'rotate-180')}/>
                  </button>
                )}
              </div>
              {on && <div id={list} className={cn('pt-1 pb-5', phone ? 'pl-8' : 'pl-11')}><PlacePills places={places} onGo={at => goTo('ex-earth-' + at)}/></div>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

const NONE: readonly string[] = [];

export function EarthsArticle({ ex, phone, h, fold, onShow, shownIn, showIn }: { ex: Explainer; phone: boolean; h: ExplainerHandlers; fold: boolean; onShow: () => void; shownIn: Record<number, string[]>; showIn: (i: number, ids: string[]) => void }) {
  return (
    <article className={cn('ex-article ex-earths flex w-full flex-col', phone ? 'pt-3 pb-14' : 'pt-6 pb-24')}>
      <ShownInChapters.Provider value={shownIn}><Contents ex={ex} phone={phone} fold={fold}/></ShownInChapters.Provider>
      {ex.chapters.map((c, i) => (
        <ShowHere.Provider key={i} value={ids => showIn(i, ids)}><ShownTitles.Provider value={shownIn[i] || NONE}>
          <Chapter c={c} i={i} phone={phone} h={h} fold={fold} onShow={onShow}/>
        </ShownTitles.Provider></ShowHere.Provider>
      ))}
    </article>
  );
}

/** Whether Earth-1438 shows: Avengers: Doomsday is Seen, or "Show it" was
 *  pressed on this visit. */
export function useFold(): [boolean, () => void] {
  const sp = useSpoilers();
  const [shown, setShown] = React.useState(false);
  return [shown || !sp.unseen(['doomsday']).length, () => setShown(true)];
}

// ---- The chapter guide ------------------------------------------------------

/** The chapter being read, counted from 1; 0 above the first. */
function useChapterNow(ref: React.RefObject<HTMLElement | null>, n: number): number {
  const [now, setNow] = React.useState(0);
  React.useEffect(() => {
    const page = ref.current && ref.current.closest<HTMLElement>('.ex-page');
    if (!page) return undefined;
    let raf = 0;
    const read = () => {
      raf = 0;
      const box = page.getBoundingClientRect();
      const line = box.top + box.height * 0.4;
      let at = 0;
      for (let i = 1; i <= n; i++) { const el = page.querySelector('#ex-ch-' + i); if (el && el.getBoundingClientRect().top <= line) at = i; }
      setNow(at);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    page.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    read();
    return () => { page.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [ref, n]);
  return now;
}

function GuideRows({ ex, now, onGo }: { ex: Explainer; now: number; onGo: (id: string) => void }) {
  return (
    <ol className="m-0 flex list-none flex-col p-0">
      {ex.chapters.map((c, i) => (
        <li key={i}>
          <button type="button" onClick={() => onGo('ex-ch-' + (i + 1))} aria-current={now === i + 1 ? 'location' : undefined}
            className={cn('ex-guide-row flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-1.5 text-left text-body text-foreground hover:bg-muted in-[.m-sheet]:min-h-12', FOCUS, now === i + 1 && 'bg-muted font-semibold')}>
            <span className="w-4 flex-none font-display text-title font-normal text-muted-foreground tabular-nums">{i + 1}</span>{loc(c.title)}
          </button>
        </li>
      ))}
    </ol>
  );
}

/** Desktop: marks at the page's right edge, the current chapter's longer and
 *  dark; the pointer, the keyboard or a press opens the list. */
export function ChapterMarks({ ex }: { ex: Explainer }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const now = useChapterNow(ref, ex.chapters.length);
  const [open, setOpen] = React.useState(false);
  return (
    <div ref={ref} className="ex-guide sticky top-1/2 z-20 h-0" data-now={now}>
      {now > 0 && (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger openOnHover delay={80} closeDelay={200} aria-label={tr('explainer.earths.guideAria', { n: now, name: loc(ex.chapters[now - 1].title) })}
            className={cn('absolute top-0 right-[calc(4px-var(--grid-margin))] flex -translate-y-1/2 cursor-pointer flex-col items-end gap-2.5 rounded-md p-2 @max-[77rem]:right-[calc(-1*var(--grid-margin))] @max-[77rem]:px-1 animate-[m-fade-in_var(--motion-base)_var(--ease-standard)]', FOCUS)}>
            {ex.chapters.map((c, i) => <span key={i} aria-hidden="true" className={cn('block h-0.5 rounded-full transition-[width,background-color] duration-(--motion-fast) ease-standard', i + 1 === now ? 'w-7 bg-foreground @max-[77rem]:w-4' : 'w-4 bg-border @max-[77rem]:w-2.5')}/>)}
          </PopoverTrigger>
          <PopoverContent side="left" sideOffset={8} className="ex-guide-list w-96 gap-1.5 rounded-xl p-3 shadow-float" aria-label={tr('explainer.contents')}>
            <p className={cn(EYEBROW, 'px-3 pt-1')}>{tr('explainer.contents')}</p>
            <GuideRows ex={ex} now={now} onGo={id => { setOpen(false); goTo(id); }}/>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

/** What a search in the Earths tab can find a place by: its number or name,
 *  whose it is, and the titles set there, in English and Portuguese. */
function useFinds() {
  const sp = useSpoilers();
  return (p: ChapterPlace): string[] => {
    const shown = (p.films || []).flatMap(x => (typeof x === 'string' ? [x] : sp.open(x.spoils) ? [x.id] : []));
    const titles = p.of === 'catalog' ? earthTitles(p.earth || p.at) : shown.flatMap(id => titleById(id) || []);
    const outside = shown.flatMap(id => outsideWork(id) || []);
    const said = [p.n, ...(p.name ? [p.name] : []), ...(p.also || []), ...outside.map(o => o.name)].flatMap(l => [l.en, l['pt-BR']]);
    const number = /^\d/.test(p.n.en) ? ['Earth-' + p.n.en, 'Terra-' + p.n.en] : [];
    return [...said, ...number, ...titles.flatMap(t => [window.MCU_I18N.titleName(t), t.title])];
  };
}

/** The sheet's Earths tab: a search over every Earth on the page, by chapter. */
function EarthsTab({ ex, fold, onGo }: { ex: Explainer; fold: boolean; onGo: (at: string) => void }) {
  const placesOf = useOpenPlaces(fold);
  const finds = useFinds();
  const [query, setQuery] = React.useState('');
  const q = query.trim();
  const all = ex.chapters.map((c, i) => ({ title: loc(c.title), places: placesOf(c, i) }));
  const search = (near: boolean) => all.map(c => (matchText(c.title, q) ? c
    : { ...c, places: c.places.filter(p => finds(p).some(x => matchText(x, q, near))) }));
  const some = (list: typeof all) => list.some(c => c.places.length > 0);
  let shown = q ? search(false) : all;
  // A near match (a typo) only once nothing matches as typed.
  if (q && !some(shown)) shown = search(true);
  return (
    <div className="ex-earths-tab flex min-h-[70dvh] flex-col gap-6">
      <label className="ex-earths-find sticky top-0 z-10 -mx-1 block bg-popover px-1 pt-1 pb-1.5">
        <span className="story-sr">{tr('explainer.earths.find')}</span>
        <SearchIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"/>
        <Input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={tr('explainer.earths.find')} enterKeyHint="search" autoComplete="off" className="h-11 rounded-lg pl-9"/>
      </label>
      <p role="status" className={cn('m-0 text-center text-body text-muted-foreground', some(shown) ? 'story-sr' : 'py-6')}>{q && !some(shown) ? tr('explainer.earths.findNone', { q }) : ''}</p>
      {shown.map((c, i) => c.places.length > 0 && (
        <section key={i} className="flex flex-col gap-2.5 px-1">
          <h3 className="m-0 text-label font-semibold text-foreground">{c.title}</h3>
          <PlacePills places={c.places} onGo={onGo}/>
        </section>
      ))}
    </div>
  );
}

/** Phones: a small pill over the bottom of the page, and its sheet with the
 *  chapters and, on Every Earth, the Earths. */
export function ChapterPill({ ex, fold }: { ex: Explainer; fold: boolean }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const n = ex.chapters.length;
  const now = useChapterNow(ref, n);
  const [open, setOpen] = React.useState(false);
  const c = now > 0 ? ex.chapters[now - 1] : null;
  // After the sheet is gone, so its closing can't take the focus back.
  const go = (id: string) => { setOpen(false); setTimeout(() => goTo(id), 60); };
  const around = 2 * Math.PI * 7;
  const Sheet = window.Sheet;
  return (
    <>
      <div ref={ref} className="ex-guide sticky -bottom-3 z-20 h-0" data-now={now}>
        {c && (
          <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={tr('explainer.earths.guideAria', { n: now, name: loc(c.title) })}
            className={cn('ex-guide-pill absolute bottom-0 left-1/2 flex h-11 max-w-full -translate-x-1/2 cursor-pointer items-center gap-2.5 rounded-full border bg-popover px-4 text-label font-semibold whitespace-nowrap text-foreground shadow-float animate-[m-fade-in_var(--motion-base)_var(--ease-standard)]', FOCUS)}>
            <svg viewBox="0 0 18 18" className="size-4.5 flex-none -rotate-90" fill="none" strokeWidth="2.5" aria-hidden="true">
              <circle cx="9" cy="9" r="7" className="stroke-border"/><circle cx="9" cy="9" r="7" className="stroke-foreground" strokeLinecap="round" strokeDasharray={`${around * now / n} ${around}`}/>
            </svg>
            {loc(c.short || c.title)}<ChevronUpIcon className="size-4 flex-none text-muted-foreground" aria-hidden="true"/>
          </button>
        )}
      </div>
      {open && Sheet && (
        <Sheet onClose={() => setOpen(false)} tall labelledBy="ex-guide-title" className="ex-guide-sheet">
          <div className="m-sheet-body flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 pt-1 pb-5">
            <h2 id="ex-guide-title" className="m-0 px-1 font-display text-display font-normal text-foreground">{tr('explainer.contents')}</h2>
            {ex.layout !== 'earths' ? <GuideRows ex={ex} now={now} onGo={go}/> : <Tabs defaultValue="chapters" className="gap-3">
              <TabsList className="h-11! w-full"><TabsTrigger value="chapters">{tr('explainer.earths.tabChapters')}</TabsTrigger><TabsTrigger value="earths">{tr('explainer.earths.tabEarths')}</TabsTrigger></TabsList>
              <TabsContent value="chapters"><GuideRows ex={ex} now={now} onGo={go}/></TabsContent>
              <TabsContent value="earths"><EarthsTab ex={ex} fold={fold} onGo={at => go('ex-earth-' + at)}/></TabsContent>
            </Tabs>}
          </div>
        </Sheet>
      )}
    </>
  );
}
