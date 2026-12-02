// The V6 switch's build default (src/flags.ts), shared by vite.config.js and
// the link previews (scripts/og-previews.js) so the app and its share images
// agree. Since the V6 release (Notion "V6 release: the switch on in
// production", Andre, 2026-12-02: "only https://red-thread-git-version-60…
// and redthread.tv should include the v6 features"): on for the production
// build (`main`, VERCEL_ENV=production) and for `version/6.0`, off for
// `version/5.0` and any other preview; on for local builds unless REALITIES=0
// (the QA runner's build); REALITIES=1 forces it on. Each build reads its own
// VERCEL_ENV and branch, so `main` and `version/5.0` on one commit still build
// apart.
export function realitiesDefault(env = process.env) {
  if (env.REALITIES === '0') return false;
  if (env.REALITIES === '1') return true;
  if (!env.VERCEL) return true;
  return env.VERCEL_ENV === 'production' || env.VERCEL_GIT_COMMIT_REF === 'version/6.0';
}
// ?realities= and the session key work everywhere but the production build.
export function realitiesOverridable(env = process.env) {
  return env.VERCEL_ENV !== 'production';
}
