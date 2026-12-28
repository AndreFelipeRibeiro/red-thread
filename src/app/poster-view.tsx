// The poster at the top of the Details panel, and the larger view it opens
// (Notion "Details panel: press the poster to see it larger", Andre
// 2026-12-28). MCU titles (title-details.tsx) and films and series outside the
// MCU (outside-panel.tsx) share both parts.
//   - Pressing the poster shows it in the middle of the screen, over a dark
//     scrim. The panel under it stays open.
//   - The expand icon shows on hover and on keyboard focus. Phones have no
//     hover, so they show none (Andre: "no need to display on mobile"); a tap
//     still opens it.
//   - ×, Escape, the scrim, or Back on a phone closes it, one layer per press.
//   - Nothing new is told: the same poster is already on the panel, so First
//     watch and Rewatching see the same.
import React from 'react';
import { Maximize2Icon } from 'lucide-react';
import { cn } from '@/lib/utils';

const tr = (key: string, vars?: Record<string, unknown>) => window.MCU_I18N.tr(key, vars);

interface PosterRequest {
  name: string;
  /** The poster's file on TMDB ("/abc.jpg"), or a whole address. */
  path: string;
  /** What the panel had already loaded: shown at once, under the sharp one. */
  preview: string;
  key: number;
}

let current: PosterRequest | null = null;
let seq = 0;
const readers = new Set<() => void>();
const publish = (next: PosterRequest | null) => { current = next; readers.forEach((f) => f()); };
const subscribe = (f: () => void) => { readers.add(f); return () => { readers.delete(f); }; };
const close = () => publish(null);

/** An MCU title's own poster file, or '' where it only has the drawn one. */
export function posterPath(id: string): string {
  const media = window.MEDIA;
  return (media && ((media.local_posters && media.local_posters[id]) || (media.posters && media.posters[id]))) || '';
}

/** The panel's poster. `children` is the picture; without a `path` there is
 *  nothing larger to show, so it is only the picture. */
export function PanelPoster({ name, path, className, children }: { name: string; path: string; className?: string; children: React.ReactNode }) {
  const open = (e: React.MouseEvent<HTMLButtonElement>) => {
    const button = e.currentTarget;
    const img = button.parentElement!.querySelector('img');
    // Safari leaves the focus alone on a click, and closing returns it here.
    button.focus({ preventScroll: true });
    publish({ name, path, preview: img && img.naturalWidth ? img.currentSrc : '', key: ++seq });
  };
  return (
    <div className={cn('td-thumb group/poster relative h-[99px] w-[66px] flex-[0_0_66px] rounded-lg bg-muted', className)}>
      <span className="block size-full overflow-hidden rounded-[inherit] [&_img]:block [&_img]:size-full [&_img]:object-cover" aria-hidden="true">{children}</span>
      {path && (
        <button type="button" aria-haspopup="dialog" aria-label={tr('details.posterLarger')} onClick={open}
          className="td-poster-open absolute inset-0 flex cursor-zoom-in items-center justify-center rounded-[inherit] border-0 bg-transparent p-0 text-white outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <span aria-hidden="true" className="td-poster-icon absolute inset-0 flex items-center justify-center rounded-[inherit] bg-black/50 opacity-0 transition-opacity duration-(--motion-fast) ease-standard group-hover/poster:opacity-100 group-has-focus-visible/poster:opacity-100">
            <Maximize2Icon className="size-5"/>
          </span>
        </button>
      )}
    </div>
  );
}

// As large as the screen allows, up to 560px wide: 24px at the sides, and 56px
// above and below, which leaves room for ×. The last value is that height at
// 2:3, (100dvh - 112px) * 2 / 3, written out for Tailwind.
const SIZE = 'w-[min(560px,calc(100vw-48px),calc(66.6dvh-75px))]';

function PosterView({ req, touch }: { req: PosterRequest; touch: boolean }) {
  const [state, setState] = React.useState<'loading' | 'loaded' | 'failed'>('loading');
  // Back on a phone closes the poster and keeps the sheet under it: one
  // history step of its own, on top of the sheet's (mobile.tsx, sheetHistory),
  // whose token it carries, so that sheet doesn't take the step for its own.
  // Desktop adds no step; Back there leaves the title, and the poster with it.
  React.useEffect(() => {
    const token = 'p' + req.key + '-' + Date.now();
    let own = false;
    if (touch) { try { window.history.pushState({ ...(window.history.state || {}), mcuPoster: token }, ''); own = true; } catch (e) { /* it still opens */ } }
    const onPop = (e: PopStateEvent) => {
      if (own) e.stopImmediatePropagation();
      own = false;
      close();
    };
    window.addEventListener('popstate', onPop, true);
    return () => {
      window.removeEventListener('popstate', onPop, true);
      if (!own || !window.history.state || window.history.state.mcuPoster !== token) return;
      // Closed another way: step back over it, unseen by the other listeners.
      window.addEventListener('popstate', (e) => e.stopImmediatePropagation(), { capture: true, once: true });
      window.history.back();
    };
  }, []);

  const ModalDialog = window.ModalDialog;
  const base = window.MEDIA ? window.MEDIA.poster_base : '';
  const tmdb = req.path.startsWith('/') && base.endsWith('/w342');
  const at = (w: number) => `${base.slice(0, -4)}w${w}${req.path}`;
  return (
    <ModalDialog onClose={close} labelledBy="poster-view-title" scrimClassName="bg-black/70"
      className={cn('poster-view max-h-none overflow-visible bg-transparent p-0 shadow-none ring-0', SIZE,
        '[&>.about-x]:-top-12 [&>.about-x]:right-0 [&>.about-x]:size-10 [&>.about-x]:text-white [&>.about-x]:hover:bg-white/15 [&>.about-x]:hover:text-white')}>
      <h2 id="poster-view-title" className="sr-only">{tr('details.posterOf', { title: req.name })}</h2>
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-muted shadow-lg">
        {req.preview && <img src={req.preview} alt="" aria-hidden="true" className="absolute inset-0 size-full object-cover"/>}
        {state !== 'failed' && (
          <img src={tmdb ? at(780) : req.path} srcSet={tmdb ? [342, 500, 780].map((w) => `${at(w)} ${w}w`).join(', ') : undefined}
            sizes={tmdb ? 'min(560px, 100vw - 48px, (100vh - 112px) * 2 / 3)' : undefined}
            alt="" data-state={state} onLoad={() => setState('loaded')} onError={() => setState('failed')}
            className={cn('poster-view-img absolute inset-0 size-full object-cover transition-opacity duration-(--motion-base) ease-standard', state === 'loaded' ? 'opacity-100' : 'opacity-0')}/>
        )}
      </div>
    </ModalDialog>
  );
}

/** Rendered once by the app, beside the share card's dialog. */
export function PosterViewHost({ touch }: { touch: boolean }) {
  const req = React.useSyncExternalStore(subscribe, () => current);
  return req ? <PosterView key={req.key} req={req} touch={touch}/> : null;
}

Object.assign(window, { PosterViewHost });
