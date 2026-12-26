// The welcome-back pop-up's short bar on phones: a very light tint of the
// poster's own stored color (Notion "Welcome-back pop-up: build the new
// design (A · v3)", Andre, 2026-12-25: "a super lighter version of the
// predominant color of the poster"). Only the hue and a little of the
// strength come from the poster; the lightness is fixed per theme, so every
// release's bar sits as quietly behind its poster. A light red is the baby
// pink Andre turned down, and more than a third of the posters are mostly
// red, so those get a warm off-white instead.

const LIGHT = { l: 0.95, c: 0.021, warm: 0.018 };
const DARK = { l: 0.31, c: 0.045, warm: 0.025 };
const WARM_HUE = 75;

/** The chroma and hue (OKLCH) of a `#rrggbb` color; null for anything else. */
function chromaHue(hex: string): { c: number; h: number } | null {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return null;
  const [r, g, b] = [m[1], m[2], m[3]].map((v) => {
    const x = parseInt(v, 16) / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const n = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * n + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * n - 0.808675766 * s;
  return { c: Math.hypot(A, B), h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

/** The bar's color in each theme, for a poster whose main color is `hex`. */
export function posterTint(hex: string): { light: string; dark: string } {
  const p = chromaHue(hex);
  const red = !p || p.h >= 330 || p.h < 45;
  const tint = (t: typeof LIGHT) => (red
    ? `oklch(${t.l} ${t.warm} ${WARM_HUE})`
    : `oklch(${t.l} ${Math.min(p.c, t.c).toFixed(3)} ${p.h.toFixed(1)})`);
  return { light: tint(LIGHT), dark: tint(DARK) };
}
