import React from 'react';
import { XIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import * as B from './banners';
import { appearancesOf, charIntro, sharesMost } from '../share-card/char-intro';
import type { SharePayload } from './share';
import { PosterSeal } from './nexus';
import { ExplainerLinks } from './explainer-slot';

// The pinned character's card (Notion "Connections with a character pinned:
// bring the banner and the selected card in line with the new widgets",
// 2026-11-18). A third kind of progress card, beside All titles and a guide's:
// the same recipes (B.WIDGET, B.W_*), the same place (top right on desktop,
// docked above the bottom bar on phones) and the same sizes. It replaced the
// full-width banner (desktop) and the pill (phones).
//
// - Row: the current title's poster with the character's photo as a badge on
//   its corner, "Thor · 2 of 11" over the title's name, and × in the corner.
//   Before the first step it reads "Thor · 11 titles" over the first title in
//   the current order, so › starts the walk.
// - Foot: one segment per title in their run (seen ones filled, the current
//   one outlined) with ‹ › at its end; a segment pressed jumps to its title.
// - The poster and the title open the title's details.
// - No ⋯ on either platform (Notion "Character lens on desktop", approved
//   2026-12-07, after Multiverse (Mobile) on phones). On desktop the photo
//   and the character's name open their Character panel in the drawer, which
//   holds the performer line, their guides and Share; Show all titles is
//   gone, so a pin always narrows. On phones the photo opens their trail.
//
// Hook classes kept for the app and the QA checks: `char-card`, `pinned`,
// `cb-step`, `cb-pos` (the kicker's count), `cb-close`, `cb-photo`.

type Title = import('../types/catalog').Title;

const THUMB = 'overflow-hidden bg-muted [&>:first-child]:block [&>:first-child]:size-full [&>:first-child_svg]:size-full [&>:first-child_img]:size-full [&>:first-child_img]:object-cover';
const FOCUS = 'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

export function CharCard({ touch, inList = false, color, photo, initials, name, performer, titles, stepIndex,
  onPrev, onNext, onJump, onOpen, onTrail, onClose, grabber = null, compact = false }: {
  touch: boolean;
  /** Desktop Titles: the list places the card itself. */
  inList?: boolean;
  color: string; photo: string | null; initials: string;
  /** The kicker's name: the character, or the performer for a performer pin. */
  name: string;
  /** Who plays them here, or the performer's characters: screen readers hear
   *  it with the name. */
  performer: string;
  /** Their titles in the current order, which the stepper walks. */
  titles: Title[];
  stepIndex: number;
  onPrev: () => void; onNext: () => void;
  /** A dash pressed: step straight to that title. */
  onJump: (id: string) => void;
  /** onTrail: the photo (and, on desktop, the name): the Character panel on
   *  desktop, their trail on phones. */
  onOpen: (id: string) => void; onTrail: () => void; onClose: () => void;
  /** Phones (Findability 18): the card is the character's sheet folded down. */
  grabber?: React.ReactNode;
  /** Short phones with the time bar (Andre, 2026-12-07): one row, the
   *  poster, the kicker over the title (up to two lines), ‹ › under × in the
   *  corner; no reality line and no dashes (the bar's dots are the same
   *  titles). */
  compact?: boolean;
}) {
  const { tr } = window.useI18n();
  // tracking.tsx is not typed yet: the part of the collection used here.
  const { statusOf } = window.useCollection() as unknown as { statusOf: (id: string) => string };
  const I18N = window.MCU_I18N;
  const n = titles.length;
  const stepping = stepIndex >= 0 && stepIndex < n;
  const shown = stepping ? titles[stepIndex] : titles[0] || null;
  const where = stepping ? tr('highlight.position', { i: stepIndex + 1, n }) : tr('header.count', { n });
  // The realities their titles happen in (Notion "Reality marks across the
  // app"): "in 3 realities" when they cross, and the dashes in each title's
  // reality color outside the Sacred Timeline.
  const realityCount = new Set(titles.map(t => t.reality).filter(Boolean)).size;
  const otherReality = (t: Title) => window.isOtherReality(t);
  // Phones dock it over the bottom of the main area, so the list and the
  // canvas keep their last row clear of it (--dock-h, as a guide's dock).
  const ref = React.useRef<HTMLElement | null>(null);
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
  // Clicks and drags on the card never reach the canvas behind it.
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();
  const open = () => { if (shown) onOpen(shown.id); };
  return (
    <section ref={ref} aria-label={tr('charcard.region', { name })} onMouseDown={stop} onClick={stop} onWheel={stop} onTouchStart={stop} onTouchEnd={stop}
      style={{ '--char-color': color } as React.CSSProperties}
      className={cn('char-card pinned pointer-events-auto z-40 cursor-default',
        // Phones: the dock card (Multiverse (Mobile)), as Up next and a guide.
        touch
          ? cn(B.DOCK, 'animate-[mrise_220ms_cubic-bezier(.2,.8,.2,1)] motion-reduce:animate-none')
          : cn(B.WIDGET, inList ? 'w-[340px]'
          : 'absolute top-3.5 right-[18px] w-[340px] max-w-[calc(100%-36px)] in-[.app:not(.touch).drawer-open]:right-[calc(var(--drawer-w)+18px)]'),
        !touch && grabber && 'pt-5')}>
      {grabber}
      {touch && compact ? (
        // Dock titles B v2 (Andre, 2026-12-07; Figma Explorations 24): the
        // kicker (who, and where you are) over the title, which gets two
        // lines between the poster and ‹ ›; the arrows sit at the bottom
        // right under × in the card's corner, with no number between them
        // (as in every other stepper). ‹ › reach into the gap and the card's
        // padding (their glyphs keep their place) to give the title room.
        <div className="dock-head dock-compact flex min-h-11 min-w-0 items-center gap-2.5">
          <span className="relative flex-none">
            {shown
              ? <button type="button" tabIndex={-1} aria-hidden="true" className={cn('cc-poster block h-[2.625rem] w-7 flex-[0_0_1.75rem] cursor-pointer rounded-xs', THUMB)} onClick={open}><window.PosterArt title={shown}/></button>
              : <span className="block h-[2.625rem] w-7 rounded-xs bg-muted"/>}
            {/* A Nexus event's seal: bottom left, as the photo takes the
                bottom right (Nexus events, Round 2 · v3). */}
            {shown && <PosterSeal id={shown.id} corner="left" className="-bottom-1 -left-1.5"/>}
            <button type="button" className={cn(B.PHOTO, 'cc-badge absolute -right-1.5 -bottom-1 size-[18px] cursor-pointer', FOCUS)}
              style={{ background: color }} onClick={onTrail}
              aria-label={tr('charcard.trail', { name })} title={tr('charcard.trail', { name })}>
              <window.Portrait url={photo} alt="" initials={initials}/>
            </button>
          </span>
          <div className="flex min-w-0 flex-1 flex-col text-left">
            <span className={cn(B.W_KICKER, 'flex min-w-0 items-baseline gap-1')}>
              <span className="cb-who cc-name min-w-0 truncate"><b className="font-medium">{name}</b><span className="story-sr">, </span><span className="cb-sub story-sr">{performer}</span></span>
              <span aria-hidden="true">·</span>
              <span className={cn('cb-pos flex-none whitespace-nowrap tabular-nums', stepping && 'text-foreground')} aria-live="polite">{where}</span>
            </span>
            {shown && (
              <button type="button" className={cn('cc-title max-w-full cursor-pointer self-start rounded-sm text-left', FOCUS)} onClick={open}
                aria-label={tr('details.openTitle', { title: I18N.titleName(shown) })} title={I18N.titleName(shown)}><span className={B.DOCK_TITLE_2}>{I18N.titleName(shown)}</span></button>
            )}
            <span className="story-sr">{tr('charcard.seen', { seen: titles.filter(t => statusOf(t.id) === 'seen').length, n })}</span>
          </div>
          <div className={cn(B.DOCK_STEP, '-mr-1 -ml-1.5 self-end')}>
            <button type="button" className={cn(B.DOCK_STEP_BTN, 'size-8')} onClick={onPrev} aria-label={tr('highlight.prev')} disabled={!n}>‹</button>
            <button type="button" className={cn(B.DOCK_STEP_BTN, 'size-8')} onClick={onNext} aria-label={tr('highlight.next')} disabled={!n}>›</button>
          </div>
          <button type="button" className={cn(B.DOCK_CLOSE, 'absolute top-1 right-0.5')} aria-label={tr('highlight.clear')} title={tr('highlight.clear')} onClick={onClose}><XIcon aria-hidden="true"/></button>
        </div>
      ) : <>
      <div className={touch ? B.DOCK_HEAD : B.W_ROW}>
        {/* The poster opens the title; the photo on its corner opens the
            character's trail. */}
        <span className="relative flex-none">
          {shown
            ? <button type="button" tabIndex={-1} aria-hidden="true" className={cn('cc-poster block cursor-pointer', touch ? B.DOCK_POSTER : B.W_POSTER, THUMB)} onClick={open}><window.PosterArt title={shown}/></button>
            : <span className={cn('block', touch ? B.DOCK_POSTER : B.W_POSTER, 'bg-muted')}/>}
          {shown && <PosterSeal id={shown.id} corner="left" className="-bottom-1 -left-1.5"/>}
          <button type="button" className={cn(B.PHOTO, 'cc-badge absolute -right-1.5 -bottom-1 size-[22px] cursor-pointer', FOCUS)}
            style={{ background: color }} onClick={onTrail}
            aria-label={tr(touch ? 'charcard.trail' : 'charcard.sheetOpen', { name })} title={tr(touch ? 'charcard.trail' : 'charcard.sheetOpen', { name })}>
            <window.Portrait url={photo} alt="" initials={initials}/>
          </button>
        </span>
        <div className={touch ? B.DOCK_TEXT : B.W_TEXT}>
          <span className={cn(B.W_KICKER, 'flex min-w-0 items-baseline gap-1')}>
            {/* Who plays them is in the Character panel on screen; screen
                readers hear it with the name. On desktop the name opens the
                panel, as the photo does. */}
            {touch
              ? <span className="cb-who cc-name min-w-0 truncate"><b className="font-medium">{name}</b><span className="story-sr">, </span><span className="cb-sub story-sr">{performer}</span></span>
              : <button type="button" className={cn('cb-who cc-name min-w-0 cursor-pointer truncate rounded-sm text-left', FOCUS)} onClick={onTrail}
                  title={tr('charcard.sheetOpen', { name })}><b className="font-medium">{name}</b><span className="story-sr">, </span><span className="cb-sub story-sr">{performer}</span></button>}
            <span aria-hidden="true">·</span>
            <span className={cn('cb-pos flex-none whitespace-nowrap tabular-nums', stepping && 'text-foreground')} aria-live="polite">{where}</span>
          </span>
          {shown && (
            <button type="button" className={cn('cc-title max-w-full cursor-pointer self-start rounded-sm text-left', FOCUS)} onClick={open}
              aria-label={tr('details.openTitle', { title: I18N.titleName(shown) })} title={I18N.titleName(shown)}><span className={touch ? B.DOCK_TITLE_2 : B.W_TITLE_2}>{I18N.titleName(shown)}</span></button>
          )}
          {/* Under the title, where there is room (the kicker has none): how
              many realities their titles cross, and this one's reality. */}
          {shown && (realityCount > 1 || otherReality(shown)) && (
            <span className={cn('cc-reality-row flex min-w-0 items-center gap-1.5 text-label text-muted-foreground', touch && 'font-medium')}>
              {realityCount > 1 && <span className="cc-realities flex-none font-semibold text-foreground">{tr('reality.count', { n: realityCount })}</span>}
              <window.RealityTag title={shown} className="cc-reality"/>
            </span>
          )}
        </div>
        {/* No ⋯ (Multiverse (Mobile) on phones; Character lens on desktop):
            Share and the character's guides are in their panel or sheet. */}
        {touch
          ? <button type="button" className={B.DOCK_CLOSE} aria-label={tr('highlight.clear')} title={tr('highlight.clear')} onClick={onClose}><XIcon aria-hidden="true"/></button>
          : <button type="button" className={cn(B.W_CLOSE, '-ml-1.5')} aria-label={tr('highlight.clear')} title={tr('highlight.clear')} onClick={onClose}><XIcon aria-hidden="true"/></button>}
      </div>
      <div className={touch ? B.DOCK_FOOT : B.W_FOOT}>
        {/* The meter speaks as one line ("3 of 10 seen"); its dashes are
            press targets, so it can't be one image (nested controls). */}
        <span className="cc-meter min-w-0 flex-1">
          <span className="story-sr">{tr('charcard.seen', { seen: titles.filter(t => statusOf(t.id) === 'seen').length, n })}</span>
          <span className={cn('cc-segs', B.W_SEGS)} aria-hidden="true">
            {titles.map((t, i) => (
              <button key={t.id} type="button" tabIndex={-1} aria-hidden="true" className={B.W_SEG} title={I18N.titleName(t)} onClick={() => onJump(t.id)}>
                <i className={cn(B.W_SEG_BAR,
                  statusOf(t.id) === 'seen'
                    ? cn('on', otherReality(t) ? window.realityBg(t.reality) : 'bg-(--progress)')
                    : otherReality(t) ? window.realityTint(t.reality) : 'bg-(--brand-tint-strong)',
                  stepping && i === stepIndex && 'cur outline-1 outline-offset-2 outline-muted-foreground/70')}/>
              </button>
            ))}
          </span>
        </span>
        <div className={touch ? B.DOCK_STEP : B.W_STEP}>
          <button type="button" className={touch ? B.DOCK_STEP_BTN : B.W_STEP_BTN} onClick={onPrev} aria-label={tr('highlight.prev')} disabled={!n}>‹</button>
          <button type="button" className={touch ? B.DOCK_STEP_BTN : B.W_STEP_BTN} onClick={onNext} aria-label={tr('highlight.next')} disabled={!n}>›</button>
        </div>
      </div>
      </>}
    </section>
  );
}

// The character in the desktop drawer on Connections (Notion "Findability
// 18", Character B v2; the library's Character panel): a character link
// (/characters/<id>) pins them and opens the drawer on them. Portrait, who
// plays them, their titles and realities, About (the intro the page text
// also says, share-card/char-intro.ts), every appearance in release order,
// who they share the most titles with, and their guides. A title opens in the
// drawer; a person pins that person; a guide opens.
export function CharPanel({ id, actor, photo, headingRef = null, headingId = 'drawer-title', onOpenTitle, onPin, onOpenGuide, onLeave, sharePayload, shareLabel }: {
  id: string; actor: string; photo: string | null;
  headingRef?: React.Ref<HTMLHeadingElement> | null; headingId?: string;
  onOpenTitle: (id: string) => void; onPin: (id: string) => void; onOpenGuide: (id: string) => void;
  /** Closes the phone sheet when an Explainer opens. */
  onLeave?: () => void;
  /** The phone sheet (no layout difference since Share shows on desktop too). */
  phone?: boolean;
  /** Share under About, on both platforms. */
  sharePayload?: () => SharePayload; shareLabel?: string;
}) {
  const I = window.useI18n();
  const { tr } = I;
  const c = window.CHARACTERS[id];
  const prime = (x: string) => { const ch = window.CHARACTERS[x] as { prime?: string } | undefined; return (ch && ch.prime) || x; };
  const words = { tr: (k: string, v?: Record<string, string | number>) => tr(k, v), name: (t: { id: string }) => I.titleName(window.TITLES.find((x) => x.id === t.id) as Title), charName: (x: string) => I.charName(x), prime };
  const titles = window.TITLES.map((t) => ({ id: t.id, release: t.release, year: t.year, reality: t.reality, cast: t.cast }));
  const list = appearancesOf(titles, id, prime).map((t) => window.TITLES.find((x) => x.id === t.id) as Title);
  // The number column is as wide as the longest number (1ch a digit), then
  // 8 px to the poster, as in the Guide panel (Notion "Guide panel and sheet:
  // bring the poster closer to the stop number", A · v1; Andre, 2026-12-03:
  // "Yes, match it"; library: Panel row, Kind = Appearance).
  const numCol = ['w-[1ch]', 'w-[2ch]', 'w-[3ch]'][Math.min(3, String(Math.max(1, list.length)).length) - 1];
  const intro = charIntro(titles, id, actor, words);
  const shares = sharesMost(titles, id, words).slice(0, 6);
  const realities = new Set(list.map((t) => t.reality).filter(Boolean)).size;
  const guides = (window.GUIDES || []).filter((g) => g.kind === 'character' && !!g.character && prime(g.character) === prime(id));
  if (!c) return null;
  const name = I.charName(id);
  const h3 = 'm-0 text-body font-semibold text-foreground';
  const PosterArt = window.PosterArt;
  return (
    <div className="c-panel flex flex-col gap-6 px-6 pt-6 pb-8 min-[1600px]:px-7">
      <header className="flex items-center gap-5 pr-10">
        {/* The photo fills its circle and crops like every other portrait
            (the Character card's cb-photo, the cast rows' m-port). */}
        <span className={cn('c-panel-photo size-16 flex-none overflow-hidden rounded-full', THUMB)} style={{ background: c.color }} aria-hidden="true">
          {photo ? <img className="block size-full object-cover" src={photo} alt="" loading="lazy"/> : <span className="flex size-full items-center justify-center text-title font-semibold text-white">{c.initials}</span>}
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-label font-semibold tracking-[.04em] text-muted-foreground uppercase">{tr('char.kicker')}</span>
          <h1 id={headingId} ref={headingRef} tabIndex={-1} className="m-0 text-title leading-[1.25] font-semibold tracking-tight text-foreground outline-none">{name}</h1>
          <span className="text-label text-muted-foreground">{tr('char.playedBy', { actor })}</span>
          <span className="text-label text-muted-foreground tabular-nums">{[tr('header.count', { n: list.length }), realities > 1 && tr('char.realities', { n: realities })].filter(Boolean).join(' · ')}</span>
        </span>
      </header>
      {intro && (
        <section className="flex flex-col gap-2" aria-labelledby="c-panel-about">
          <h3 id="c-panel-about" className={h3}>{tr('char.about', { name })}</h3>
          <p className="m-0 text-body leading-[1.5] text-foreground">{intro}</p>
        </section>
      )}
      <ExplainerLinks page={{ kind: 'char', id }} onLeave={onLeave}/>
      {/* Share under About, full width (Multiverse (Mobile), approved
          2026-12-06, on phones; Character lens, approved 2026-12-07, on
          desktop; library: Character panel, both platforms). The card has
          no ⋯ menu, so this is where Share lives. */}
      {sharePayload && (
        <window.ShareButton className="c-share h-10 w-full px-2.5" label={shareLabel || tr('share.button')} payload={sharePayload}/>
      )}
      <section className="flex flex-col gap-1" aria-labelledby="c-panel-titles">
        <h3 id="c-panel-titles" className={cn(h3, 'mb-2')}>{tr('char.appearances')}</h3>
        <ol className="-mx-2 my-0 flex list-none flex-col gap-1 p-0">
          {list.map((t, i) => (
            <li key={t.id}>
              <button type="button" data-title={t.id} onClick={() => onOpenTitle(t.id)}
                className={cn('c-panel-title flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-accent', FOCUS)}>
                <span className={cn('c-panel-num flex-none text-left text-label font-semibold text-muted-foreground tabular-nums', numCol)}>{i + 1}</span>
                <span className={cn('relative h-12 w-8 flex-[0_0_32px] rounded-xs', THUMB)}><PosterArt title={t}/></span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-body leading-[1.3] font-semibold text-foreground">{I.titleName(t)}</span>
                  <span className="flex min-w-0 items-center gap-1.5 text-label text-muted-foreground tabular-nums"><window.TitleMetaLine title={t}/></span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>
      {shares.length > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="c-panel-shares">
          <h3 id="c-panel-shares" className={h3}>{tr('char.sharesMost')}</h3>
          <div className="flex flex-wrap gap-2">
            {shares.map((s) => (
              <button key={s.id} type="button" onClick={() => onPin(s.id)} aria-label={tr('char.sharesAria', { name: I.charName(s.id), n: s.n })}
                className={cn('c-panel-share inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border px-3 text-label text-foreground hover:bg-accent', FOCUS)}>
                {I.charName(s.id)}<span className="text-muted-foreground tabular-nums">{s.n}</span>
              </button>
            ))}
          </div>
        </section>
      )}
      {guides.length > 0 && (
        <section className="flex flex-col gap-2" aria-labelledby="c-panel-guides">
          <h3 id="c-panel-guides" className={h3}>{tr('char.inGuides')}</h3>
          {guides.map((g) => (
            <button key={g.id} type="button" onClick={() => onOpenGuide(g.id)}
              className={cn('c-panel-guide flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-lg border border-border px-3 py-2 text-left hover:bg-accent', FOCUS)}>
              <window.GuideArt guide={g} size={30}/>
              <span className="min-w-0 flex-1 truncate text-body font-medium text-foreground">{window.MCU_GUIDE.name(g)}</span>
              <span className="text-title text-muted-foreground" aria-hidden="true">›</span>
            </button>
          ))}
        </section>
      )}
    </div>
  );
}
