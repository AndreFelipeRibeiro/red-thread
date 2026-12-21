import React from 'react';
import { cn } from '@/lib/utils';
import { Maximize2Icon, Volume2Icon, VolumeXIcon } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { Snippet } from '../data/snippets-data';

// Video Snippets (Notion "Video Snippets: build the official clips on the
// turning point and Nexus event cards"; the design ticket's Round 2
// direction, approved 2026-12-14; the clips: src/data/snippets-data.ts).
//
// Full bleed: a 16:9 window edge to edge across the top of the card, clipped
// by the card's own corners (the `in-[…]` classes undo the card's padding
// where it sits). No Play button: the moment's still is the cover. Once the
// card has been open 300 ms (a pointer passing over a turning point opens its
// card at 120 ms and must not load anything), the clip loads behind the cover,
// muted, and the cover fades once it plays. It loops (Andre, 2026-12-14: our
// own cuts, up to 15 s, looping, muted until the sound button is turned on;
// they replaced the YouTube embeds, whose overlays were "really distracting").
//
// Reduce motion (the setting or the system): the cover only, and the clip
// never loads. A clip that can't play: the cover stays, with no message. The
// video takes no pointer events and no focus; the sound and full screen
// buttons are its controls, where the card can take a click.
//
// Full screen (Notion "Video Snippets: a full screen button on the clip",
// approved 2026-12-14): a button at the clip's bottom right, with the sound
// button. It plays the 1080p cut of the same moment, from the same time point,
// in the system's own full screen player with its controls (the card keeps its
// 960 × 540 cut): a player of its own on the page where the browser has full
// screen for elements, so the card can close under it; on iPhone, its own
// player, with the card's video swapped to the 1080p cut. The sound turns on
// (Andre: "Sound on"); leaving full screen goes back to the card at the same
// moment, with the sound the sound button had.

const tr = (key: string, vars?: Record<string, unknown>) => window.MCU_I18N.tr(key, vars);

/** How long a card stays open before its clip loads. */
const DWELL_MS = 300;

/** A clip is in full screen, in its own player or (iPhone) the card's: its
 *  card stays open underneath (spatial-chrome.tsx). */
export function snippetFull(): boolean {
  return !!document.querySelector('.video-snippet-fullscreen, .video-snippet-video[data-full]');
}

/** iPhone's Safari has no full screen for elements, only its own player. */
type FsVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

export function motionReduced(): boolean {
  return document.documentElement.classList.contains('reduce-motion')
    || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

/** A moment's clip, full bleed at the top of its card. `sound`: show the sound
 *  and full screen buttons (only where the card can take a click: the turning
 *  point's popover, the phone's turning point card and the Nexus tap card,
 *  whose clip sits above its follow button; not the bridge card at the
 *  pointer).
 *  `inView`: on a page rather than a card (an explainer's clip), it loads
 *  once it's on screen and pauses while it's off it. */
export function VideoSnippet({ snip, sound = false, inView = false, className }: { snip: Snippet; sound?: boolean; inView?: boolean; className?: string }) {
  window.useI18n();
  const boxRef = React.useRef<HTMLDivElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [load, setLoad] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);
  const [muted, setMuted] = React.useState(true);
  /** iPhone only: its own player has the card's video, swapped to 1080p. */
  const [full, setFull] = React.useState(false);
  /** Where to pick up after a swap between the card's cut and the 1080p one. */
  const resumeAt = React.useRef<number | null>(null);
  /** The sound the card had before full screen. */
  const mutedBefore = React.useRef(true);

  React.useEffect(() => {
    if (motionReduced()) return;
    let wait = 0;
    if (!inView || !boxRef.current) {
      wait = window.setTimeout(() => setLoad(true), DWELL_MS);
      return () => window.clearTimeout(wait);
    }
    const seen = new IntersectionObserver(([e]) => {
      window.clearTimeout(wait);
      if (e.isIntersecting) wait = window.setTimeout(() => { setLoad(true); videoRef.current?.play().catch(() => {}); }, DWELL_MS);
      else if (!snippetFull()) videoRef.current?.pause();
    }, { threshold: 0.25 });
    seen.observe(boxRef.current);
    return () => { window.clearTimeout(wait); seen.disconnect(); };
  }, [snip, inView]);

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !muted;
    setMuted(!muted);
  };

  const enterFull = () => {
    const v = videoRef.current as FsVideo | null;
    if (!v) return;
    const at = v.currentTime;
    // Browsers with full screen for elements (desktop, Android, iPad): a
    // player of its own, on the page, not in the card. The card is a popover
    // or a tap card that can close or redraw under it (entering full screen
    // resizes the page), which would end full screen with it.
    if (document.fullscreenEnabled && typeof v.requestFullscreen === 'function') {
      const fv = document.createElement('video');
      fv.className = 'video-snippet-fullscreen fixed inset-0 z-200 size-full bg-black object-contain';
      fv.src = snip.full;
      fv.controls = true;
      fv.loop = true;
      fv.playsInline = true;
      fv.disablePictureInPicture = true;
      fv.setAttribute('aria-label', tr('snippet.fullScreen'));
      fv.addEventListener('loadedmetadata', () => {
        fv.currentTime = Math.min(at, Math.max(0, fv.duration - 0.1));
        fv.play().catch(() => {});
      }, { once: true });
      const close = () => {
        document.removeEventListener('fullscreenchange', change);
        const t = fv.currentTime;
        fv.pause();
        fv.removeAttribute('src');
        fv.load();
        fv.remove();
        // Back to the card, if it's still open: the same moment, its own sound.
        const card = videoRef.current;
        if (card && card.isConnected) {
          if (t) card.currentTime = Math.min(t, Math.max(0, card.duration - 0.1) || t);
          card.play().catch(() => {});
        }
      };
      const change = () => { if (document.fullscreenElement !== fv) close(); };
      document.body.appendChild(fv);
      v.pause();
      // In the press itself: browsers allow full screen only from one.
      fv.requestFullscreen().then(() => document.addEventListener('fullscreenchange', change), close);
      return;
    }
    // iPhone: only its own player, and only for a video that has loaded, so
    // the card's video goes, swapped to the 1080p cut at the same moment.
    if (typeof v.webkitEnterFullscreen !== 'function') return;
    mutedBefore.current = v.muted;
    resumeAt.current = at;
    v.muted = false;
    setMuted(false);
    v.webkitEnterFullscreen();
    setFull(true);
  };
  // Leaving iPhone's player (Done, or a swipe down).
  React.useEffect(() => {
    if (!full) return;
    const v = videoRef.current;
    const leave = () => {
      if (v) { resumeAt.current = v.currentTime; v.muted = mutedBefore.current; }
      setMuted(mutedBefore.current);
      setFull(false);
    };
    v?.addEventListener('webkitendfullscreen', leave);
    return () => v?.removeEventListener('webkitendfullscreen', leave);
  }, [full]);
  // After a swap, the same moment in the other cut.
  const resume = () => {
    const v = videoRef.current;
    if (!v || resumeAt.current == null) return;
    v.currentTime = Math.min(resumeAt.current, Math.max(0, v.duration - 0.1) || 0);
    resumeAt.current = null;
    v.play().catch(() => {});
  };
  return (
    <div ref={boxRef} data-snippet={snip.id} data-phase={playing ? 'playing' : 'cover'}
      className={cn('video-snippet relative isolate mb-3 aspect-video flex-none overflow-hidden bg-muted',
        // Full bleed: undo the card's padding, and take its corners.
        'in-[.turn-pop]:-mx-3.5 in-[.turn-pop]:-mt-3.5 in-[.turn-pop]:mb-[-2px] in-[.turn-pop]:rounded-t-md',
        'in-[.bridge-card]:-mx-3.5 in-[.bridge-card]:-mt-3 in-[.bridge-card]:rounded-t-xl',
        // The phone's turning point card keeps 44px on the right for its
        // close button.
        'in-[.turn-tap-card]:-ml-3.5 in-[.turn-tap-card]:-mr-11 in-[.turn-tap-card]:-mt-3 in-[.turn-tap-card]:rounded-t-xl',
        // The Nexus tap card has no padding: the clip sits above its follow
        // button, edge to edge already.
        '[.nexus-tap-card:not(.turn-tap-card)>&]:mb-0 [.nexus-tap-card:not(.turn-tap-card)>&]:rounded-t-xl',
        // That close button (spatial-chrome.tsx's .nexus-tap-x) then sits on
        // the picture: on-image ink on its ground.
        '[.nexus-tap-card:has(&)_.nexus-tap-x]:bg-(--on-image-ground) [.nexus-tap-card:has(&)_.nexus-tap-x]:text-(--on-image)',
        className)}>
      {load && (
        <video ref={videoRef} src={full ? snip.full : snip.video} muted={muted} loop playsInline autoPlay preload="auto"
          aria-hidden={full ? undefined : 'true'} tabIndex={full ? 0 : -1} controls={full} disablePictureInPicture disableRemotePlayback
          onPlaying={() => setPlaying(true)} onLoadedMetadata={resume}
          data-full={full ? '' : undefined}
          className="video-snippet-video pointer-events-none absolute inset-0 size-full object-cover data-full:pointer-events-auto data-full:bg-black data-full:object-contain"/>
      )}
      <img src={snip.still} alt="" draggable={false}
        className={cn('video-snippet-cover absolute inset-0 z-1 size-full object-cover transition-opacity duration-(--motion-base) ease-standard', playing && 'opacity-0')}/>
      {sound && playing && (
        <button type="button" onClick={toggleSound} aria-pressed={!muted}
          aria-label={tr(muted ? 'snippet.turnOn' : 'snippet.turnOff')}
          className="video-snippet-sound absolute bottom-2.5 left-2.5 z-2 inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-full bg-(--on-image-ground) px-2.5 text-caption font-semibold text-(--on-image) outline-none animate-[m-fade-in_var(--motion-base)_var(--ease-standard)] focus-visible:ring-3 focus-visible:ring-ring/50">
          {muted ? <VolumeXIcon aria-hidden="true" className="size-3.5"/> : <Volume2Icon aria-hidden="true" className="size-3.5"/>}
          {tr(muted ? 'snippet.soundOff' : 'snippet.soundOn')}
        </button>
      )}
      {sound && playing && (
        // 24px on the picture, a 44px target for a finger.
        <Tooltip>
          <TooltipTrigger delay={400} render={
            <button type="button" onClick={enterFull} aria-label={tr('snippet.fullScreen')}
              className="video-snippet-full absolute right-2.5 bottom-2.5 z-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-full bg-(--on-image-ground) text-(--on-image) outline-none animate-[m-fade-in_var(--motion-base)_var(--ease-standard)] before:absolute before:-inset-2.5 before:content-[''] focus-visible:ring-3 focus-visible:ring-ring/50"/>
          }>
            <Maximize2Icon aria-hidden="true" className="size-3.5"/>
          </TooltipTrigger>
          <TooltipContent side="top" positionerClassName="z-130">{tr('snippet.fullScreen')}</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
