import React from 'react';
import { cn } from '@/lib/utils';
import { XIcon, ChevronRightIcon } from 'lucide-react';
import { WhatsNew, RELEASES, releaseMonth } from './whats-new';
import { Button } from '@/components/ui/button';
import type { Guide, Title } from '@/types/catalog';
import { homePath, stateParams } from '@/share-card/addresses';
import welcomeLoop from '@/assets/first-visit/welcome-scene.mp4?url';
import welcomeLoopAv1 from '@/assets/first-visit/welcome-scene.av1.mp4?url';

// About Red Thread: what the app is, what's new, sharing,
// and credits (TMDB requires its notice in an About or Credits section).
// Desktop shows it as a centered dialog; phones reuse the bottom Sheet.
// Opened from the account menu/sheet footer and Settings. First-time visitors see the
// welcome instead (WelcomeContent below, Notion "First visit", 2026-11-27).

// Welcome: shown once per browser to visitors with no history here (no saved
// preferences, language, collection or sign-in). Decided when this file loads,
// before the app writes anything. "?welcome" in the address forces it, for
// testing (an incognito window also counts as a first visit).
const WELCOME_KEY = 'mcu.welcome.v1';
const RETURNING_KEYS = ['mcu.prefs.v1', 'mcu.lang.v1', 'mcu.collection.v1', 'mcu.auth.v1'];
// A returning visitor: this browser has been here before (the welcome was
// already decided on an earlier visit, or it holds earlier history). Guide
// promotions are for them only, never for a first visit.
let returningVisit = false;
// A first visit that opened on another page (Guides, Titles): the welcome is
// for Connections only (Andre, 2026-12-26: "Yes to all five"), so it waits
// for the first time Red Thread opens there with still no history.
const WAITING = 'waiting';
function opensOnConnections(url: URL) {
  const path = url.pathname.replace(/\/+$/, '') || '/';
  return [homePath('en'), homePath('pt-BR'), '/index.html'].includes(path)
    && !['guides', 'list', 'grid'].includes(url.searchParams.get('view') || '');
}
function decideWelcome() {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('welcome')) {
      url.searchParams.delete('welcome');
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
      return true;
    }
    const ls = window.localStorage;
    const before = ls.getItem(WELCOME_KEY);
    if (before && before !== WAITING) { returningVisit = true; return false; }
    const returning = RETURNING_KEYS.some(k => ls.getItem(k) !== null);
    // A shared link (a guide, a title or a character) lands on what it points
    // to: no welcome over it, and none on the next visit either (it is
    // recorded as decided; About keeps it reachable). Promotions still wait
    // for a returning visit (Notion "Shared links: the welcome no longer
    // covers the guide or title a first-time visitor came for"). So does a
    // link to the Guides page's Explainers shelf, /guides#explainers (Notion
    // "Guides page: a #explainers link opens the page at the Explainers shelf").
    const shared = ['guide', 'title', 'char'].some(k => stateParams(url.pathname, url.search).has(k))
      || url.hash === '#explainers';
    const here = opensOnConnections(url);
    ls.setItem(WELCOME_KEY, returning ? 'returning' : shared ? 'shared' : here ? 'shown' : WAITING);
    returningVisit = returning || before === WAITING;
    return !returning && !shared && here;
  } catch (e) {
    // No storage: it couldn't be remembered, so don't show it on every visit.
    return false;
  }
}
window.MCU_WELCOME = decideWelcome();
window.MCU_RETURNING = returningVisit;

/** The recipes the small dialogs share (About, the sign-in reminder, the
 *  bulk confirmation, the picker's leave prompt): body, heading row, title,
 *  lead paragraph, the stacked actions and their two buttons. */
export const DIALOG = {
  body: 'about text-body text-foreground',
  head: 'about-head flex items-center gap-3.5 pr-10',
  title: 'about-title text-title leading-tight font-semibold tracking-tight',
  lead: 'about-lead mt-[18px] text-body leading-[1.6] text-pretty text-muted-foreground',
  ic: 'about-ic inline-flex size-[34px] flex-[0_0_34px] items-center justify-center rounded-md bg-muted text-foreground',
  actions: 'about-cta-row mt-5 flex flex-col items-stretch gap-2',
  primary: 'about-cta h-auto min-h-10',
  secondary: 'nudge-later h-auto min-h-10',
};

// The guide a first visit is offered (Notion "Welcome: offer to start the
// Doomsday guide"): MCU_GUIDE.promotion's pick, an event guide within 60 days
// or else an evergreen one, so the welcome stays right after Doomsday.
export type WelcomeGuide = { guide: Guide; title: Title | null; days: number | null };

// About (Notion "About: the new style, after the first-visit tour", design
// B · v3, 2026-11-27; library: About dialog, Kind = About). The logo; the
// welcome's drawing beside what Red Thread is; one list of equal rows,
// each led by its own drawing (What's new, Share); credits as
// a source list, then the TMDB notice and the fan-project line.
const SOURCES = ['posters', 'watch', 'ratings', 'synopses'];

function AboutContent({ titleId, phone, onNews, newsRef, onTour }: {
  titleId?: string; phone?: boolean; onNews?: () => void; newsRef?: React.Ref<HTMLButtonElement>; onTour?: () => void;
}) {
  // Subscribed, so it redraws when Settings switches the language.
  const { tr, lang } = window.useI18n();
  const Drawing = window.Drawing;
  const rows: { key: string; drawing: string; title: string; text: string; go?: () => void; ref?: React.Ref<HTMLButtonElement> }[] = [];
  if (onTour) rows.push({ key: 'tour', drawing: 'take-the-tour', title: tr('about.tourTitle'), text: tr('about.tourText', { n: 5 }), go: onTour });
  if (onNews) rows.push({ key: 'news', drawing: 'whats-new', title: tr('news.title'), go: onNews, ref: newsRef,
    text: tr('news.version', { n: RELEASES[0].version }) + ' · ' + releaseMonth(RELEASES[0].month, lang) });
  rows.push({ key: 'share', drawing: 'share', title: tr('share.appLabel'), text: tr('about.shareText'),
    go: () => { window.MCU_SHARE.share({ text: tr('share.appText') }); } });
  return (
    <div className="about text-body text-foreground">
      <div className={cn('about-head flex items-center gap-2', phone ? 'pt-1' : 'pt-[19px] pr-14 pl-8')}>
        <span className={cn('logo-mark flex-none', phone ? 'h-6 w-[13px]' : 'h-[26px] w-[14px]')} aria-hidden="true"/>
        <span className={cn('logo-word flex-none', phone ? 'h-[21px] w-[112px]' : 'h-[23px] w-[123px]')} aria-hidden="true"/>
        <span className="sr-only">{tr('about.title')}</span>
      </div>
      <div className={cn('about-body flex flex-col', phone ? 'gap-5 pt-3 pb-1.5' : 'gap-6 px-8 pt-[22px] pb-7')}>
        <div className={cn('about-intro flex items-center', phone ? 'gap-3.5' : 'gap-6')}>
          <span className={cn('block flex-none overflow-hidden', phone ? 'h-[62px] w-[120px] rounded-sm' : 'h-[109px] w-[210px] rounded-md')}><Drawing name="about"/></span>
          <div className={cn('flex min-w-0 flex-1 flex-col', phone ? 'gap-1' : 'gap-2')}>
            <h2 id={titleId} className={cn('about-title font-semibold tracking-tight text-pretty text-foreground', phone ? 'text-heading' : 'text-title')}>{tr('about.descriptor')}</h2>
            <p className={cn('about-line text-pretty text-muted-foreground', phone ? 'text-label' : 'text-body')}>{tr('about.line')}</p>
          </div>
        </div>
        {/* One list of equal rows; each whole row is the button. */}
        <ul className="about-rows flex flex-col">
          {rows.map((r, i) => (
            <li key={r.key} className={cn('border-t', i === rows.length - 1 && 'border-b')}>
              <button type="button" ref={r.ref} onClick={r.go} data-row={r.key}
                className={cn('about-' + r.key, 'about-row group flex w-full cursor-pointer items-center text-left outline-none transition-colors duration-150 hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset motion-reduce:transition-none',
                  phone ? 'gap-3 py-2.5' : 'gap-4 py-3')}>
                <span className={cn('block flex-none overflow-hidden rounded-sm', phone ? 'h-[52px] w-[72px]' : 'h-[60px] w-[88px]')}>
                  <Drawing name={r.drawing}/>
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-body font-medium text-foreground">{r.title}</span>
                  <span className="text-label text-muted-foreground">{r.text}</span>
                </span>
                <ChevronRightIcon className="size-3.5 flex-none text-muted-foreground [&_path]:[stroke-width:1.5]" aria-hidden="true"/>
              </button>
            </li>
          ))}
        </ul>
        {/* Credits, small print: the sources, then the TMDB notice it
            requires and the fan-project line. */}
        <div className="about-credits flex flex-col gap-2.5 text-caption">
          <h3 className="font-semibold text-muted-foreground">{tr('about.creditsTitle')}</h3>
          <dl className={cn('about-sources grid gap-x-3 gap-y-1 pb-3.5', phone ? 'grid-cols-[max-content_minmax(0,1fr)] gap-x-5' : 'grid-cols-[128px_minmax(0,1fr)]')}>
            {SOURCES.map(k => (
              <React.Fragment key={k}>
                <dt className="text-muted-foreground">{tr('about.src.' + k)}</dt>
                <dd className="font-medium text-foreground">{tr('about.src.' + k + 'From')}</dd>
              </React.Fragment>
            ))}
          </dl>
          <p className="about-notice text-pretty text-muted-foreground">{tr('about.tmdbNotice')} {tr('about.fan')}</p>
        </div>
      </div>
    </div>
  );
}

// The first visit's welcome (Notion "First visit", design B · v5; library:
// First visit welcome, Device: Desktop dialog, Phone sheet): the logo in white
// on a picture of the idea, the descriptor as the headline, then its two
// ways in: Connections, or the Guides page. Shown once per browser (decideWelcome above), never over a shared
// link; Settings' "Show the welcome again" brings it back. The buttons, ×, Escape
// or the scrim close it, and the canvas hint follows as before.

// The picture, and over it the same scene as an 8-second silent loop (Notion
// "New illustrations", 2026-12-26: the papers drift, the trees sway, the glow
// pulses). The still shows until the loop plays, and stays with Reduce motion
// or the browser's data saver on, or if the loop can't play. Its top left
// corner is plain sky, so the white logo needs no tint.
function WelcomePicture() {
  const Drawing = window.Drawing;
  const video = React.useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = React.useState(false);
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const moves = !window.MCU_MOTION.reduced() && !saveData;
  // React sets `muted` as a property only, after the browser may have decided
  // against autoplay: start it by hand too.
  React.useEffect(() => { video.current?.play().catch(() => {}); }, [moves]);
  return (
    <>
      <Drawing name="welcome"/>
      {moves && (
        <video ref={video} muted loop playsInline autoPlay preload="auto" aria-hidden="true" tabIndex={-1} disablePictureInPicture disableRemotePlayback
          onPlaying={() => setPlaying(true)}
          className={cn('welcome-loop pointer-events-none absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-(--motion-base) ease-standard', playing && 'opacity-100')}>
          <source src={welcomeLoopAv1} type={'video/mp4; codecs="av01.0.05M.08"'}/>
          <source src={welcomeLoop} type="video/mp4"/>
        </video>
      )}
    </>
  );
}

function WelcomeContent({ titleId, phone, onExplore, onGuides }: {
  titleId?: string; phone?: boolean; onExplore: () => void; onGuides: () => void;
}) {
  const { tr } = window.useI18n();
  // Phones: the sheet's × stays put while its content scrolls (short screens,
  // large text), so it is white only while the picture is under it.
  const hero = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const sheet = hero.current?.closest<HTMLElement>('.m-sheet');
    const x = sheet?.querySelector<HTMLElement>('.m-sheet-x');
    if (!sheet || !x || !hero.current) return undefined;
    // Past it once the picture's bottom edge reaches the middle of the ×.
    const middle = Math.round(x.offsetTop + x.offsetHeight / 2);
    const io = new IntersectionObserver(([e]) => { sheet.toggleAttribute('data-past-picture', !e.isIntersecting); }, { root: sheet, rootMargin: `-${middle}px 0px 0px 0px` });
    io.observe(hero.current);
    return () => io.disconnect();
  }, []);
  return (
    <div className="welcome relative text-body text-foreground">
      <div ref={hero} className={cn('welcome-hero relative overflow-hidden', phone ? '-mx-[18px] h-[300px] [@media(max-height:700px)]:h-[232px]' : 'h-[381px]')}>
        <WelcomePicture/>
      </div>
      <div className={cn('welcome-head absolute top-0 left-0 flex items-center', phone ? 'gap-2.5 pt-[27px]' : 'gap-[9px] pt-6 pl-7')}>
        <span className={cn('logo-mark flex-none bg-white', phone ? 'h-[30px] w-4' : 'h-8 w-[17px]')} aria-hidden="true"/>
        <span className={cn('logo-word flex-none bg-white', phone ? 'h-[26px] w-[139px]' : 'h-7 w-[150px]')} aria-hidden="true"/>
        <span className="sr-only">{tr('app.name')}</span>
      </div>
      <div className={cn('welcome-body flex flex-col', phone ? 'gap-4 pt-4' : 'gap-3.5 px-12 pt-7 pb-9')}>
        <h2 id={titleId} className={cn('about-title welcome-title font-semibold tracking-tight text-pretty text-foreground', phone ? 'text-title' : 'text-display-sm')}>{tr('welcome.headline')}</h2>
        <p className="welcome-lead text-body text-pretty text-muted-foreground">{tr('welcome.lead')}</p>
        <div className={cn('welcome-actions flex flex-col items-stretch', phone ? 'gap-2 pt-2' : 'gap-2 pt-[18px]')}>
          <Button size="lg" className="welcome-start h-auto min-h-10" onClick={onExplore}>{tr('welcome.explore')}</Button>
          <Button size="lg" variant="outline" className="welcome-guides h-auto min-h-10" onClick={onGuides}>{tr('welcome.guides')}</Button>
        </div>
      </div>
    </div>
  );
}

// Desktop dialog shell, shared by About, the sign-in reminder, the picker and
// the share card: scrim, focus kept inside, Escape or × closes, focus returns
// to whatever opened it. shadcn's Dialog look (the popover surface, a ring,
// the dimmed and blurred overlay); not Base UI's Dialog, because the shell's
// own focus handling and Escape (one layer per press) are what AGENTS.md's
// interaction rules ask for.
function ModalDialog({ onClose, labelledBy, describedBy, className = '', scrimClassName = '', leaving = false, children }: {
  onClose: () => void; labelledBy?: string; describedBy?: string;
  className?: string; children: React.ReactNode;
  /** The first visit's welcome and finish dim harder in Dark (welcome-scrim). */
  scrimClassName?: string;
  /** Fading out before it unmounts (the first visit's welcome and finish). */
  leaving?: boolean;
}) {
  const tr = window.MCU_I18N.tr;
  const ref = React.useRef<HTMLDivElement>(null);
  const closeRef = React.useRef(onClose);
  closeRef.current = onClose;
  React.useEffect(() => {
    const box = ref.current!;
    const opener = document.activeElement as HTMLElement | null;
    const siblings = Array.from(box.parentElement!.children).filter(el => el !== box && !el.classList.contains('about-scrim')) as HTMLElement[];
    const previous = siblings.map(el => [el, el.inert] as const);
    previous.forEach(([el]) => { el.inert = true; });
    const focusable = () => Array.from(box.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], [tabindex="0"]')).filter(el => el.getClientRects().length && !el.closest('[inert]'));
    // Focus the dialog itself (announced by screen readers, no ring on a
    // control the visitor didn't choose); Tab moves into it.
    box.focus();
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current(); return; }
      if (e.key !== 'Tab') return;
      const items = focusable();
      const first = items[0] || box, last = items[items.length - 1] || box;
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', keys);
    return () => {
      document.removeEventListener('keydown', keys);
      previous.forEach(([el, inert]) => { el.inert = inert; });
      // Opened from the account menu, which closed behind it: return to its button.
      const back = opener && opener !== document.body && opener.isConnected ? opener : document.querySelector<HTMLElement>('.acct-pill');
      if (back) back.focus();
    };
  }, []);
  // Closing fades the dialog and drops it 8px, and fades the scrim (Notion
  // "Motion pass", M4: dialogs vanished): a copy plays it as the dialog goes.
  // Not after its own exit (`leaving`: the welcome and the tour finish).
  const leavingRef = React.useRef(leaving);
  leavingRef.current = leaving;
  React.useLayoutEffect(() => {
    const box = ref.current;
    return () => {
      if (!box || leavingRef.current) return;
      const M = window.MCU_MOTION, scrim = box.previousElementSibling;
      M.leaveCopy(box, [{ opacity: 1, transform: 'translate(-50%, -50%)' }, { opacity: 0, transform: 'translate(-50%, calc(-50% + 8px))' }]);
      if (scrim && scrim.classList.contains('about-scrim')) M.leaveCopy(scrim, [{ opacity: 1 }, { opacity: 0 }]);
    };
  }, []);
  return (
    <>
      <div className={cn('about-scrim fixed inset-0 z-110 animate-[about-fade_var(--motion-base)_var(--ease-standard)] bg-black/10 backdrop-blur-xs motion-reduce:animate-none', scrimClassName, leaving && 'pointer-events-none animate-[welcome-out_200ms_ease_both]')} onClick={onClose} aria-hidden="true"/>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={labelledBy} aria-describedby={describedBy} tabIndex={-1}
        className={cn('about-dialog fixed top-1/2 left-1/2 z-111 max-h-[calc(100vh-64px)] w-[min(560px,calc(100vw-48px))] overflow-y-auto rounded-xl bg-popover px-[30px] pt-7 pb-[26px] text-popover-foreground shadow-lg ring-1 ring-foreground/10 outline-none [transform:translate(-50%,-50%)] animate-[about-rise_var(--motion-base)_var(--ease-standard)] motion-reduce:animate-none', className, leaving && 'pointer-events-none animate-[welcome-sink_200ms_ease_both]')}>
        <Button variant="ghost" size="icon-sm" className="about-x absolute top-3.5 right-3.5 z-2 text-muted-foreground" onClick={onClose} aria-label={tr('details.close')} title={tr('details.close')}><XIcon/></Button>
        {children}
      </div>
    </>
  );
}

// What's new opens in place of About's content; Escape, × and Back step back
// to About first (one layer per press), and focus returns to its row.
function useNewsView(onClose: () => void) {
  const [news, setNews] = React.useState(false);
  const newsRef = React.useRef<HTMLButtonElement>(null);
  const back = React.useRef(false);
  React.useEffect(() => { if (!news && back.current) { back.current = false; newsRef.current?.focus(); } }, [news]);
  const leave = () => { back.current = true; setNews(false); };
  const close = (): void | boolean => { if (news) { leave(); return false; } onClose(); };
  return { news, open: () => setNews(true), leave, close, newsRef };
}

// The welcome's entrance (app.tsx shows it once the map is drawn and a beat
// has passed): the map blurs and dims in while the welcome rises; leaving, both fade out before the welcome
// unmounts (so the map or Guides follows without a jump).
export const WELCOME_IN = {
  scrim: 'bg-(--welcome-scrim) animate-[welcome-scrim-in_500ms_ease-out_both]',
  dialog: 'animate-[welcome-rise_var(--motion-draw)_var(--ease-standard)_150ms_both]',
  sheet: 'animate-[welcome-sheet-rise_var(--motion-draw)_var(--ease-standard)_150ms_both]',
};
export const LEAVE_MS = 200;
export function useLeaving() {
  const [leaving, setLeaving] = React.useState(false);
  const leave = (then: () => void) => () => {
    if (window.MCU_MOTION.reduced()) { then(); return; }
    setLeaving(true); window.setTimeout(then, LEAVE_MS);
  };
  return { leaving, leave };
}

// The × over the welcome's picture is white like the logo, with a light hover.
const WELCOME_DIALOG = 'welcome-dialog w-[min(600px,calc(100vw-48px))] bg-(--surface-raised) p-0 [&>.about-x]:text-white [&>.about-x:hover]:bg-white/15';
// Phones: the picture runs to the sheet's top edge, under the handle and the ×.
const WELCOME_SHEET = 'welcome-sheet overflow-hidden border-t-0 bg-(--surface-raised) [&_.m-grab]:absolute [&_.m-grab]:top-0 [&_.m-grab]:left-1/2 [&_.m-grab]:z-2 [&_.m-grab]:m-0 [&_.m-grab]:-translate-x-1/2 [&_.m-grab]:after:top-2.5 [&_.m-sheet-body]:pt-0 [&_.m-sheet-x]:top-[22px] [&_.m-sheet-x]:right-3.5'
  + ' [&:not([data-past-picture])_.m-grab]:after:bg-white/45 [&:not([data-past-picture])_.m-sheet-x]:text-white [&:not([data-past-picture])_.m-sheet-x:active]:bg-white/15';

// `welcome` with its two ways in: `onExplore` (Connections) and `onGuides`
// (the Guides page); × and Escape only close it. `onTour` adds About's row
// that starts the tour again (off: first-visit.tsx TOUR_ON).
type AboutProps = { onClose: () => void; welcome?: boolean; onExplore?: () => void; onGuides?: () => void; onTour?: () => void };

function AboutDialog({ onClose, welcome, onExplore, onGuides, onTour }: AboutProps) {
  const v = useNewsView(onClose);
  const w = useLeaving();
  if (welcome && onExplore && onGuides) return (
    <ModalDialog onClose={w.leave(onClose)} labelledBy="about-title" scrimClassName={WELCOME_IN.scrim} leaving={w.leaving}
      className={cn(WELCOME_DIALOG, WELCOME_IN.dialog)}>
      <WelcomeContent titleId="about-title" onExplore={w.leave(onExplore)} onGuides={w.leave(onGuides)}/>
    </ModalDialog>
  );
  return (
    <ModalDialog onClose={v.close} labelledBy="about-title" scrimClassName="bg-(--welcome-scrim)"
      className={v.news ? '' : 'about-v3 w-[min(560px,calc(100vw-48px))] bg-(--surface-raised) p-0 [&>.about-x]:top-4 [&>.about-x]:right-4'}>
      {v.news ? <WhatsNew titleId="about-title" onBack={v.leave}/>
        : <AboutContent titleId="about-title" onNews={v.open} newsRef={v.newsRef} onTour={onTour}/>}
    </ModalDialog>
  );
}

// The phone sheet as designed: a short handle, then the logo row with the
// sheet's × beside it.
const ABOUT_SHEET = 'about-sheet bg-(--surface-raised) [&_.m-grab]:mb-0 [&_.m-grab]:h-3 [&_.m-grab]:after:top-0 [&_.m-sheet-x]:top-[22px]';

function AboutSheet({ onClose, welcome, onExplore, onGuides, onTour }: AboutProps) {
  const Sheet = window.Sheet;
  const v = useNewsView(onClose);
  const w = useLeaving();
  if (welcome && onExplore && onGuides) return (
    <Sheet onClose={w.leave(onClose)} label={window.MCU_I18N.tr('about.welcomeTitle')}
      className={cn(WELCOME_SHEET, WELCOME_IN.sheet, w.leaving && 'pointer-events-none animate-[welcome-sheet-sink_200ms_ease_both]')}
      scrimClassName={cn(WELCOME_IN.scrim, w.leaving && 'pointer-events-none animate-[welcome-out_200ms_ease_both]')}>
      <WelcomeContent titleId="about-sheet-title" phone onExplore={w.leave(onExplore)} onGuides={w.leave(onGuides)}/>
    </Sheet>
  );
  return (
    <Sheet onClose={v.close} tall label={window.MCU_I18N.tr(v.news ? 'news.title' : 'about.title')} className={v.news ? '' : ABOUT_SHEET}
      scrimClassName="bg-(--welcome-scrim)">
      {v.news ? <WhatsNew titleId="about-sheet-title" onBack={v.leave}/>
        : <AboutContent titleId="about-sheet-title" phone onNews={v.open} newsRef={v.newsRef} onTour={onTour}/>}
    </Sheet>
  );
}

/** An address nothing on the site answers (/titles/avengers-endgame): says so
 *  over the page, with the two lists to look in (Andre, 2026-12-26). */
function WrongAddress({ touch, onGuides, onTitles, onClose }: { touch?: boolean; onGuides: () => void; onTitles: () => void; onClose: () => void }) {
  const { tr } = window.MCU_I18N;
  const titleId = touch ? 'lost-sheet-title' : 'lost-title';
  const body = (
    <div className={cn(DIALOG.body, 'lost')}>
      <h2 id={titleId} className={cn(DIALOG.title, 'pr-10')}>{tr('lost.title')}</h2>
      <p className={DIALOG.lead}>{tr('lost.text')}</p>
      <div className={DIALOG.actions}>
        <Button className={cn(DIALOG.primary, 'lost-guides')} onClick={onGuides}>{tr('nav.guides')}</Button>
        <Button variant="outline" className={cn(DIALOG.secondary, 'lost-titles')} onClick={onTitles}>{tr('nav.mylist')}</Button>
      </div>
    </div>
  );
  if (touch) return <window.Sheet onClose={onClose} label={tr('lost.title')}>{body}</window.Sheet>;
  return <ModalDialog onClose={onClose} labelledBy={titleId} className="lost-dialog w-[min(440px,calc(100vw-48px))]">{body}</ModalDialog>;
}

Object.assign(window, { AboutDialog, AboutSheet, ModalDialog, WrongAddress });

// Exported so the shared `window` surface can be typed from the real
// implementations rather than a second, drifting copy of their signatures
// (src/types/globals.d.ts). The window publication above stays: it is what
// every reader and 15 of the QA checks still use. docs/V4-PLAN.md §5.3.
export { AboutDialog, AboutSheet, ModalDialog, WrongAddress,
  returningVisit as MCU_RETURNING };
