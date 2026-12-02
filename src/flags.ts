// The V6 switch (Notion "Realities switch: V6 behind a flag in version/5.0", Andre,
// 2026-11-30: "Flag, one branch"). V6 is Realities and what comes after it:
// the Multiverse view and its lanes, the reality tag and marks, Filters'
// Where, and neutral phases. With the switch off the app is V5 as it was,
// phase colors included.
//
// How it is decided (vite.config.js defines the two build values):
//   - __REALITIES_DEFAULT__: on for the production build (`main`,
//     redthread.tv) and `version/6.0`, off for `version/5.0` and every other
//     preview (V6 release, 2026-12-02); on for local builds and the dev
//     server, unless the build runs with REALITIES=0 (the QA runner does: its
//     REALITIES=1 checks, and the full regression with REALITIES=1, check what
//     production gets).
//   - __REALITIES_OVERRIDE__: false on the production build only. Elsewhere
//     `?realities=0` or `?realities=1` turns it off or on for the rest of the
//     tab's session (sessionStorage `mcu.realities`), and a check can set that
//     key before the page loads.
// Read it as window.MCU_REALITIES (or import REALITIES). It is fixed for the
// page's life: switching takes a reload, like a different build.
declare const __REALITIES_DEFAULT__: boolean;
declare const __REALITIES_OVERRIDE__: boolean;

const KEY = 'mcu.realities';

function decide(): boolean {
  let on = __REALITIES_DEFAULT__;
  if (!__REALITIES_OVERRIDE__) return on;
  try {
    const q = new URLSearchParams(window.location.search).get('realities');
    if (q === '0' || q === '1') sessionStorage.setItem(KEY, q);
    const s = sessionStorage.getItem(KEY);
    if (s === '0') on = false;
    else if (s === '1') on = true;
  } catch (e) { /* storage off: the build's default */ }
  return on;
}

export const REALITIES = decide();
window.MCU_REALITIES = REALITIES;
// For styles that differ (none yet) and for anyone checking the page.
document.documentElement.dataset.realities = REALITIES ? 'on' : 'off';

/** A phase's color, V5 only: null behind the V6 switch, where phases are
 *  neutral and color always means a reality (Notion "Neutral phases"). */
export const phaseColor = (n: number): string | null => (REALITIES ? null : `var(--phase-${n})`);
window.MCU_phaseColor = phaseColor;
