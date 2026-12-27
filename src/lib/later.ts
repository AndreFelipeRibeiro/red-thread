// Loads the second download, src/app/later.ts, and says when it's here.
//
// A module that reads it at any time keeps its names in `let`s and fills them
// with `onLater`; a component that shows any of it calls `useLater()`, which
// draws it again once it arrives. Nothing else may import src/app/later.ts or
// what it holds, or it all moves back into the first download
// (qa/test-later.js checks the build).
import { useSyncExternalStore } from 'react';

export type Later = typeof import('../app/later');

let here: Later | null = null;
let asked: Promise<Later> | null = null;
const fills: ((m: Later) => void)[] = [];
const watchers = new Set<() => void>();

const wait = (ms: number) => new Promise<void>((done) => { setTimeout(done, ms); });

/** Asks for it, once. A dropped connection gets two more tries. */
export function loadLater(): Promise<Later> {
  if (!asked) {
    const get = () => import('../app/later');
    asked = get().catch(() => wait(1500).then(get)).catch(() => wait(5000).then(get)).then((m) => {
      here = m;
      fills.forEach((fn) => fn(m));
      watchers.forEach((fn) => fn());
      return m;
    });
    // The next call starts over, so a page opened back online still gets it.
    asked.catch((e) => { asked = null; console.warn('[mcu] the second download failed', e); });
  }
  return asked;
}

/** Runs `fn` with it, now or as soon as it's here, before anything redraws. */
export function onLater(fn: (m: Later) => void): void {
  if (here) fn(here); else fills.push(fn);
}

const subscribe = (fn: () => void) => { watchers.add(fn); return () => { watchers.delete(fn); }; };
/** It, or null until it's here. The component draws again when it arrives. */
export function useLater(): Later | null {
  return useSyncExternalStore(subscribe, () => here);
}
