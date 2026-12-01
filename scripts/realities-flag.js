// The V6 switch's build default (src/flags.ts), shared by vite.config.js and
// the link previews (scripts/og-previews.js) so the app and its share images
// agree. On when Vercel builds `version/6.0`, off on every other Vercel build
// (`main`, `version/5.0`); on for local builds unless REALITIES=0 (the QA
// runner's build); REALITIES=1 forces it on.
export function realitiesDefault(env = process.env) {
  if (env.REALITIES === '0') return false;
  if (env.REALITIES === '1') return true;
  return env.VERCEL ? env.VERCEL_GIT_COMMIT_REF === 'version/6.0' : true;
}
// ?realities= and the session key work everywhere but the production build.
export function realitiesOverridable(env = process.env) {
  return env.VERCEL_ENV !== 'production';
}
