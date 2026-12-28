// The phone's folded sheets (Notion "Findability 18"): a grabber on the
// guide's dock and the Character card, and the Unfold motion that grows the
// stepper into its sheet. The sheet shares the other sheets' Back handling
// (mobile.tsx's sheetHistory).
import React from 'react';
import ReactDOM from 'react-dom';
import { sheetHistory } from './mobile';

// The stepper's grabber (Notion "Findability 18", Guide A v3 and Character A
// v3): the guide's dock and the Character card are their sheet folded down.
// A tap or an upward drag opens it (UnfoldSheet, below).
export function Grabber({ label, onOpen }: { label: string; onOpen: () => void }) {
  return (
    <button type="button" className="m-grabber absolute top-0 left-1/2 z-2 flex h-5 w-14 -translate-x-1/2 cursor-pointer items-start justify-center rounded-b-md pt-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      aria-label={label} aria-haspopup="dialog" onClick={(e) => { e.stopPropagation(); onOpen(); }}>
      <span className="h-1 w-9 rounded-full bg-muted-foreground/40" aria-hidden="true"/>
    </button>
  );
}

// A · Unfold (approved 2026-12-02; the spec card "A · Unfold"): the stepper
// is the sheet folded down, so opening is that one surface growing, not a
// second sheet sliding over it. Its edges go from the stepper's to the
// screen's (insets 12 → 0, top corners 12 → 20, bottom corners 12 → 0) while
// the scrim comes up (0 → 32%); the stepper row fades out and rises 16 px
// over the first 20% of the travel, and the content fades in and rises 16 px
// from 20% to 60%. It follows the finger from the grabber or the stepper's
// body (not its buttons or title); released past a third of the travel, or
// flicked up faster than 0.6 px/ms (the sheets' rule), it opens in 320 ms on
// the app's curve, else folds back. A tap on the grabber plays the whole
// travel in 360 ms; × , a drag down from its top or Back folds it in 280 ms.
// Reduce motion: a 150 ms cross-fade. `dock` finds the stepper; while the
// sheet is out the stepper hides and a copy of its row rides the surface.
const EASE = (() => {
  // cubic-bezier(.2,.8,.2,1)
  const x1 = 0.2, y1 = 0.8, x2 = 0.2, y2 = 1;
  const bz = (t: number, a: number, b: number) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  return (x: number) => {
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; if (bz(t, x1, x2) < x) lo = t; else hi = t; }
    return bz(t, y1, y2);
  };
})();
const SHEET_TOP = 56;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export function UnfoldSheet({ open, onOpen, onClose, dock, label, labelledBy, children }: {
  open: boolean; onOpen: () => void; onClose: () => void;
  /** A selector for the stepper this sheet folds into. */
  dock: string;
  label?: string; labelledBy?: string; children: React.ReactNode;
}) {
  const [shown, setShown] = React.useState(open);
  const surfRef = React.useRef<HTMLDivElement | null>(null);
  const scrimRef = React.useRef<HTMLDivElement | null>(null);
  const rowRef = React.useRef<HTMLDivElement | null>(null);
  const bodyRef = React.useRef<HTMLDivElement | null>(null);
  const geo = React.useRef({ travel: 400, left: 12, right: 12, dockH: 120, h: 600 });
  const pRef = React.useRef(open ? 1 : 0);
  const anim = React.useRef(0);
  const reduce = () => window.MCU_MOTION.reduced();
  const dockEl = () => document.querySelector<HTMLElement>(dock);
  const measure = () => {
    const d = dockEl();
    const h = innerHeight - SHEET_TOP;
    if (!d) { geo.current = { travel: h * 0.6, left: 12, right: 12, dockH: 120, h }; return; }
    const card = (d.querySelector<HTMLElement>('.g-dock-card') || d);
    const r = card.getBoundingClientRect();
    geo.current = { travel: Math.max(0, r.top - SHEET_TOP), left: r.left, right: innerWidth - r.right, dockH: r.height, h };
    // The stepper's row rides the surface while it moves: a copy, since the
    // stepper itself hides.
    const row = rowRef.current;
    if (row) {
      row.replaceChildren(card.cloneNode(true));
      row.querySelectorAll('.m-grabber').forEach((g) => g.remove());
      // A picture only: nothing in the copy takes focus or a tap.
      row.inert = true;
      row.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
      row.style.left = r.left + 'px';
      row.style.width = r.width + 'px';
    }
  };
  const paint = (p: number) => {
    pRef.current = p;
    const surf = surfRef.current, scrim = scrimRef.current, row = rowRef.current, body = bodyRef.current;
    if (!surf) return;
    const g = geo.current, q = 1 - p;
    surf.style.transform = `translateY(${q * g.travel}px)`;
    const rt = 12 + 8 * p, rb = 12 * q;
    surf.style.clipPath = `inset(0px ${q * g.right}px ${q * Math.max(0, g.h - g.dockH)}px ${q * g.left}px round ${rt}px ${rt}px ${rb}px ${rb}px)`;
    if (scrim) scrim.style.opacity = String(0.32 * p);
    if (row) { const a = clamp01(p / 0.2); row.style.opacity = String(1 - a); row.style.transform = `translateY(${-16 * a}px)`; }
    if (body) { const b = clamp01((p - 0.2) / 0.4); body.style.opacity = String(b); body.style.transform = `translateY(${16 * (1 - b)}px)`; }
    const d = dockEl();
    if (d) d.style.visibility = p > 0 ? 'hidden' : '';
  };
  const run = (to: number, ms: number, done?: () => void) => {
    cancelAnimationFrame(anim.current);
    const from = pRef.current;
    if (reduce()) {
      // A cross-fade in place of the travel.
      const surf = surfRef.current;
      paint(1);
      if (surf) {
        surf.style.transition = 'opacity 150ms linear';
        surf.style.opacity = to ? '0' : '1';
        if (scrimRef.current) { scrimRef.current.style.transition = 'opacity 150ms linear'; scrimRef.current.style.opacity = to ? '0' : '0.32'; }
        // Read the layout so the start values apply before the end ones.
        void surf.offsetHeight;
        surf.style.opacity = to ? '1' : '0';
        if (scrimRef.current) scrimRef.current.style.opacity = to ? '0.32' : '0';
      }
      setTimeout(() => { if (!to) paint(0); if (done) done(); }, 150);
      return;
    }
    const t0 = performance.now();
    const dur = ms * Math.abs(to - from) / (from === 0 || from === 1 ? 1 : Math.max(0.2, Math.abs(to - from)));
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / Math.max(1, dur));
      // The last frame lands exactly on the end (the curve's solver is off
      // by a hair at 1, which would leave the stepper hidden).
      paint(k >= 1 ? to : from + (to - from) * EASE(k));
      if (k < 1) anim.current = requestAnimationFrame(step);
      else if (done) done();
    };
    anim.current = requestAnimationFrame(step);
  };
  // Opened or closed from outside (the grabber, ×, Back, the app).
  React.useEffect(() => {
    if (open) {
      setShown(true);
      return;
    }
    if (!shown) return;
    run(0, 280, () => { setShown(false); const d = dockEl(); if (d) d.style.visibility = ''; });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  React.useLayoutEffect(() => {
    if (!shown) return;
    measure();
    paint(pRef.current);
    if (open && pRef.current < 1 && !dragging.current) run(1, pRef.current > 0 ? 320 : 360);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);
  // Back folds it: the sheet keeps its one history entry, as the others do.
  const closeRef = React.useRef(onClose);
  closeRef.current = onClose;
  React.useEffect(() => {
    if (!open) return undefined;
    const entry = sheetHistory.open(() => closeRef.current());
    const keys = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); closeRef.current(); } };
    document.addEventListener('keydown', keys);
    // The title takes focus, unless something in the sheet already has it: a
    // search answer that landed first, on a slow phone.
    const t = setTimeout(() => {
      const surf = surfRef.current, h = surf && surf.querySelector<HTMLElement>('h1, h2');
      if (h && !surf.contains(document.activeElement)) h.focus({ preventScroll: true });
    }, 50);
    return () => { sheetHistory.close(entry); document.removeEventListener('keydown', keys); clearTimeout(t); };
  }, [open]);
  React.useEffect(() => () => { cancelAnimationFrame(anim.current); const d = dockEl(); if (d) d.style.visibility = ''; }, []);
  // Dragging: up from the stepper (its grabber or body, not its buttons or
  // title), down from the open sheet's top or its content scrolled to the top.
  const dragging = React.useRef(false);
  // The gesture lives in a ref: the drag's first move shows the sheet, which
  // runs this effect again mid-gesture, and the rest of it must carry on.
  type Gesture = { y: number; t: number; from: number; drag: boolean; up: boolean; lastY: number; lastT: number; v: number };
  const gesture = React.useRef<Gesture | null>(null);
  React.useEffect(() => {
    const startOn = (e: TouchEvent, up: boolean) => {
      if (e.touches.length !== 1) return;
      const y = e.touches[0].clientY;
      gesture.current = { y, t: performance.now(), from: pRef.current, drag: false, up, lastY: y, lastT: performance.now(), v: 0 };
    };
    const onDockStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement;
      if (open || (target.closest('button, a, [role="button"]') && !target.closest('.m-grabber'))) return;
      startOn(e, true);
    };
    const onSurfStart = (e: TouchEvent) => {
      const surf = surfRef.current, body = bodyRef.current;
      if (!surf || !open) return;
      const top = surf.getBoundingClientRect().top;
      const y = e.touches[0] && e.touches[0].clientY;
      if (!(y - top < 64 || (body && body.scrollTop <= 0))) return;
      startOn(e, false);
    };
    const move = (e: TouchEvent) => {
      const s = gesture.current;
      if (!s) return;
      const y = e.touches[0].clientY, dy = y - s.y, now = performance.now();
      if (!s.drag) {
        if (s.up ? dy > -8 : dy < 8) { if (s.up ? dy > 6 : dy < -6) gesture.current = null; return; }
        s.drag = true;
        dragging.current = true;
        cancelAnimationFrame(anim.current);
        if (!shown) { measure(); setShown(true); }
      }
      e.preventDefault();
      s.v = (y - s.lastY) / Math.max(1, now - s.lastT);
      s.lastY = y; s.lastT = now;
      paint(clamp01(s.from - dy / Math.max(1, geo.current.travel)));
    };
    const end = () => {
      const d = gesture.current;
      gesture.current = null;
      if (!d || !d.drag) return;
      dragging.current = false;
      const p = pRef.current;
      if (d.up) {
        if (p > 1 / 3 || d.v < -0.6) { run(1, 320); onOpen(); }
        else run(0, 280, () => setShown(false));
      } else if (1 - p > 1 / 3 || d.v > 0.6) { run(0, 280, () => setShown(false)); onClose(); }
      else run(1, 320);
    };
    const d = dockEl(), surf = surfRef.current;
    const els: [HTMLElement, (e: TouchEvent) => void][] = [];
    if (d && !open) els.push([d, onDockStart]);
    if (surf && open) els.push([surf, onSurfStart]);
    els.forEach(([el, fn]) => {
      el.addEventListener('touchstart', fn, { passive: true });
      el.addEventListener('touchmove', move, { passive: false });
      el.addEventListener('touchend', end);
      el.addEventListener('touchcancel', end);
    });
    return () => els.forEach(([el, fn]) => {
      el.removeEventListener('touchstart', fn);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', end);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, shown, dock]);
  if (!shown) return null;
  const host = document.querySelector('.app') || document.body;
  return ReactDOM.createPortal(
    <div className="m-unfold fixed inset-0 z-70" onClick={(e) => { if (e.target === e.currentTarget || e.target === scrimRef.current) onClose(); }}>
      <div ref={scrimRef} className="m-unfold-scrim absolute inset-0 bg-black" style={{ opacity: 0 }}/>
      <div ref={surfRef} role="dialog" aria-modal="true" aria-label={label} aria-labelledby={labelledBy}
        className="m-unfold-surface absolute right-0 bottom-0 left-0 flex flex-col bg-background text-foreground will-change-transform"
        style={{ top: SHEET_TOP, clipPath: 'inset(0 0 100% 0)' }}>
        <div ref={rowRef} className="m-unfold-row pointer-events-none absolute top-0" aria-hidden="true"/>
        <div className="relative z-1 flex h-6 flex-none justify-center pt-2" aria-hidden="true"><span className="h-1 w-9 rounded-full bg-muted-foreground/40"/></div>
        <button type="button" onClick={onClose} aria-label={window.MCU_I18N.tr('details.close')}
          className="absolute top-5 right-4 z-2 flex size-10 cursor-pointer items-center justify-center rounded-md text-title leading-none text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50">×</button>
        <div ref={bodyRef} className="m-unfold-body min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]" style={{ opacity: 0 }}>{children}</div>
      </div>
    </div>,
    host,
  );
}
