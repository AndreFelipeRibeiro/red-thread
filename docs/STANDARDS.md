# Standards: how Red Thread's code, design and Figma work

The reference half of the rulebook (Notion "Slim AGENTS.md", 2026-11-21).
[AGENTS.md](../AGENTS.md) is the core every session reads; this file holds
the standards for the code, the interface and Figma. **Read it before
writing app code, changing the interface, or working in Figma**, and follow
it as you would AGENTS.md. Moved here verbatim from AGENTS.md; links that
pointed inside AGENTS.md now point here or to the skill that took the step.

## Stack and layout

- **V4 has a build step.** Vite 8.3.5 with `@vitejs/plugin-react` 6.1.2 builds
  the app; React and ReactDOM 18.3.1 come from npm, exactly pinned, and Vercel
  runs the build (`vercel.json`). Supabase (Postgres + Google OAuth) stores
  signed-in collections; supabase-js 2.112.2 is still the one script loaded
  from unpkg, with `crossorigin` and an SRI hash. V3's no-build rule is gone,
  along with in-browser Babel and the CDN React — see docs/V4-PLAN.md and the
  2026-10-31 rows in docs/decisions.md.
- **Every dependency is pinned exactly** in `package.json` (no `^`, no `~`), so
  a build is reproducible. Keep it that way: the shadcn CLI loosens pins when
  it adds a component, so re-pin after running it.
- **TypeScript, at full `strict`.** `npm run typecheck` must be green before
  you hand work over. The conversion is partial on purpose: the data layer, the
  shared `window` surface, the shadcn components and the design preview are
  typed, and the V3 app files not yet done carry a `// @ts-nocheck` header
  saying how many errors each still has. **Never add `any` or a new
  `@ts-nocheck` to reach green** — type the thing, or leave the existing header
  in place and say so. Deleting one of those headers, and the errors behind it,
  is a welcome change on its own.
- **Where the types live:** `src/types/catalog.ts` holds the shapes the catalog
  publishes (`Title`, `Character`, `Guide`, `Media`, `WatchData`, the Up next
  result), and `src/types/globals.d.ts` types the whole shared `window`
  surface. That file takes component signatures straight from the modules with
  `typeof import(...)` rather than restating them, so a changed prop is an
  error at every use site. Add to those two rather than re-describing a shape
  locally.
- **Exception: `qa/`** is development-only tooling with its own `package.json`
  (Playwright, axe-core). Nothing in the app may load from `qa/`; Vercel does not
  deploy it (`.vercelignore`) and its installs stay out of Git (`.gitignore`).
- The app is one bundle, entered at `src/main.ts`, which imports the data layer
  and then every view in the order `index.html` used to load them, `app.tsx`
  last because it mounts the app. Keep that order.
- **The files still talk to each other through `window.*`.** The bundle changed
  how the app is delivered, not how its pieces are shared: each file keeps
  publishing its components on `window` and its readers keep picking them up
  from there. That is deliberate — it is also the surface 15 QA checks read
  (docs/V4-PLAN.md §5.3). Replacing it with real imports is a later ticket, not
  something to do in passing.
- **Two downloads** (Notion "Speed: the first visit on a mid-range phone",
  2026-12-27). The app is `main-*.js`; the Explainers, everything outside the
  MCU and the typed search questions are `later-*.js` (`src/app/later.ts`),
  asked for once the page has drawn, or at once by a page that is about one of
  them. Code in the first reaches the second through `onLater`, `useLater` or
  a slot like `src/app/explainer-slot.tsx`, never an import: one import puts
  it all back. `qa/test-later.js` holds the first download under a limit;
  raise it on purpose, with a reason. Portuguese (`locales/pt-BR.js`) comes
  with the page only for someone reading in it.
- `index.html` still loads four things as plain classic scripts, each for its
  own reason, listed in `LEGACY` in `vite.config.js`: `boot.js` and
  `locales/*.js` + `i18n.js` (the startup screen has to speak the visitor's
  language before the bundle arrives) and `watch-data.js` (a QA check replaces
  it over the network, so it must keep its own URL).
- Main files, all under `src/app/` unless said otherwise: `app.tsx` (app shell,
  desktop Spatial canvas, toolbar, details drawer, state), `mobile.tsx` (phone
  views, sheets, `Highlight`, `Portrait` users), `desktop-list.tsx` (desktop
  List), `poster.tsx` (`PosterArt`, `Portrait`, image fallbacks), `search-suggest.tsx`,
  `tracking.tsx` (Seen/Watchlist + sync, the Up next rule), `upnext.tsx`
  (the Up next card, strip, meter row and chip), `watch.tsx` (Where to watch
  in the details, the region picker), `guides.js` (curated guides and the
  continuity marker; content needs the user's approval) + `guides-ui.tsx`
  (the guide menu, views, banner, pill and "Part of"), `picker.tsx` ("What
  have you seen?", the poster-grid picker), `account.tsx`, `about.tsx`
  (`ModalDialog`), `celebrate.tsx` (counters, confetti, sign-in reminder),
  `share.tsx` (the one share helper and Share button: system share sheet on
  phones, copy the link elsewhere, links always to production),
  `share-image.tsx` (the share card dialog: progress and finished guides as an
  image), `src/share-card/` (the image templates: the share card in
  `cards.ts`, the build's link previews in `link-cards.ts`; colors come from
  `src/index.css`),
  `scripts/og-previews.js` (renders every link preview at build time; not in
  `tools/`, which Vercel's build doesn't get), `middleware.ts` (at the root:
  serves a shared link its own preview page),
  `settings.tsx` (Settings: theme, language, region, motion, celebrations,
  device actions, and their sync to the account; a v4 surface built from the
  shadcn components), `boot.js` (startup screen, at the root), `i18n.js` + `locales/*.js` (root),
  `src/data/data.ts` (catalog; permanent title ids), `src/data/guides.ts`,
  `src/data/media-data.ts` (TMDB paths), `src/config.ts` (public Supabase URL +
  publishable key), `src/main.ts` (the bundle entry), `schema.sql`,
  `src/index.css` (tokens, the Tailwind entry and the few page-level rules;
  V3's `styles.css` and `styles-mobile.css` were deleted with the shadcn pass,
  2026-11-14), `src/app/shell.tsx` and `src/app/banners.tsx` (class recipes
  for the app frame, the pinned character and the guide's module, used by
  `app.tsx` and `mobile.tsx`). The README's "Project structure" table is the full list.
- Docs: `README.md` (features, setup, deploy), `CHANGELOG.md`, `docs/` (handoff,
  decisions, catalog audit and sources, privacy review, V3 verification log).

## Design, accessibility and interaction standards

These are the V3 standards and still describe the app. The V4 design system
(shadcn/ui, Vega style; see "Design system (V4)") replaces the visual tokens
and type below as it lands (Figma first, then code); the accessibility,
keyboard, focus, Escape, phone-history, reduced-motion and Spatial performance
rules carry over unchanged.

- **Phones get layouts of their own, not a shrunken desktop** (Andre; moved
  from chat memory into the repo on 2026-11-21): a phone screen is designed
  for the phone, rather than the desktop layout scaled down to fit.
- V3's colour tokens (`--v3-*`) are gone with V3's stylesheets (Notion
  "shadcn pass 6", 2026-11-14). Write styles with the design system's tokens,
  never a raw colour. `PHASE_COLORS` in `app.tsx` (and `MPHASE_COLORS`) hold
  `var(--phase-N)`; code that paints on a canvas resolves them first.
- Text on the dark overlays that sit on posters uses `--on-image` (fixed light
  values): the overlay stays dark in both themes because it sits on an image.
- **Font sizes are the type roles** (Notion "Set a real type system"):
  `text-display` (36px, phones 24), `text-display-sm` (28, the welcome's
  heading), `text-title` (20), `text-heading` (16),
  `text-body` (15, phones 14), `text-label` (13) and `text-caption` (12),
  declared in `src/index.css` (`@theme`, on the `--fs-*` sizes, in rem) so
  all text follows the browser's default font size and Settings' Text size.
  Pick by job, not by pixel: a page's one big heading, a sheet or panel
  title, an item's title, running text, a control or secondary line, small
  print. Numbers take their context's role with `tabular-nums`. Tailwind's
  own scale (`text-xs` … `text-9xl`) is cleared, so it renders nothing.
  Never write a size into a class or a style. The only other sizes are the
  **art sizes**, fixed compositions that keep px: the Spatial cards
  (`text-card-title`, `-meta`, `-micro` and their `-lg` / `-pop` steps, plus
  `text-card-title-ov`, the phone overview's title-only card; the
  shared pieces a card borrows are pinned to them inside `.card`), poster
  tags (`text-tag`) and the promo countdown (`text-numeral`,
  `text-numeral-word`). A new size is a new token in `src/index.css` and in
  `TEXT_SIZES` (`src/lib/utils.ts`), which tells `cn()` it is a size: merged
  next to an unknown `text-*`, a size is otherwise taken for a color and
  dropped. Import `cn` from `@/lib/utils`, not from `cn`. No informative text
  under 12px at the default size outside the art sizes.
  `qa/test-typescale.js` keeps all of this; `qa/test-textsize.js` holds the
  12px floor.
- **Control sizes grow with the text, never shrink:** a control's height (and
  a square icon button's width) is `max(Npx, N/16 rem)`, and Tailwind's
  spacing unit is `max(0.25rem, 4px)`. At Large everything grows in step; at
  Small nothing gets smaller than its default, so touch targets keep their
  size. Thumbnails, avatars, icons and the Spatial canvas stay in px.
- **Desktop surfaces that size to their room use the size steps**: one set
  of sizes in two steps, Regular and Large (from 84rem of the surface's own
  container), as `--step-*` tokens under the `step-sizes` class in
  `src/index.css` (poster, row height, title, meta, figures, group heading,
  chips, controls, icon buttons, gap). Put `step-sizes` inside the surface's
  `@container` and read the tokens; keep only layout that is the surface's
  own (a list's columns) local.
- **A row of controls that can run out of room fits by measuring**
  (`window.useFitSteps`, `src/app/mobile.tsx`): its stylesheet keys more
  compact steps on `data-fit`, and the hook keeps the first that fits, on
  resize, language, font load and Text size. Use it rather than a width
  breakpoint for anything holding words: breakpoints can't know a
  translation's length or the text size. `test-fit` fails when something
  doesn't fit.
- Type: the design system's Inter (`--font-sans`, served with the bundle)
  everywhere, numbers included: no monospace is left in the UI, and figures
  that need to line up (counts, ratings, budgets, table columns) use tabular
  figures (`tabular-nums`) instead (Andre's decision, 2026-11-14, replacing
  the system monospace of 2026-11-01). The poster fallback's initials use
  the display face, `--font-display` (Instrument Serif; the first serif in
  the default theme). Logo: two SVG files, each drawn as a CSS mask so the next
  version is a file swap. `src/assets/logo-mark.svg` is the mark (today the
  work-in-progress push pin), painted with `--logo` (the designer's red, the
  same in both themes; `.logo-mark` in `src/index.css`) everywhere the mark
  appears, including the share cards and link previews;
  `src/assets/logo-wordmark.svg` is the lettering, painted with
  `--foreground` (`.logo-word`) beside the mark in the toolbar and the phone
  app bar, where the name stays as text for screen readers. **On black or
  dark footage** (promo videos, end cards, social images) the pin stays
  the logo red and only the wordmark turns white: never an all-white logo
  (Andre, 2026-11-19).
  `node tools/make-icons.js` redraws the favicons (`favicon.png`, `favicon-96.png`,
  `favicon.ico`; Google's results want a multiple of 48px) and `apple-touch-icon.png`
  from the mark.
- Contrast: informative text meets WCAG AA (4.5:1 for normal text) against its
  real background. Both halves of that run: `qa/a11y-scan.js` (axe) and
  `qa/test-contrast.js` (the calculation). They do not overlap — axe returns
  text whose background it cannot resolve as *incomplete* and the scan passes
  it, so the second check measures those against the pixels actually painted.
  Making text bigger is not a contrast fix. RT tag `#cc2a0a`, IMDb tag
  `#f5c518`.
- Structure: one `<h1>` (the app name), toolbar and app bar are the banner, the
  canvas/List/phone main area is `main`; columns and icon-only controls have
  accessible names (visually hidden text uses `.story-sr`).
- Focus and keyboard:
  - Focus rings use `:focus-visible`.
  - Scripts move focus only after keyboard input (the `lastInput` tracker in
    `app.tsx`), so mouse and touch users never see a ring they didn't cause.
  - Escape closes the nearest layer first: search suggestions, then menus and
    popovers, then dialogs and phone sheets, then the pair view, then the
    details, then the pinned character or performer. Never close two layers
    with one press. The details and the pin share one listener for that reason:
    two listeners both see the same press, and React re-renders between them,
    so the second acts on state the first just cleared.
  - The desktop details drawer is modeless (no focus trap). Phone sheets and
    dialogs trap focus and restore it to their opener.
  - Every Spatial card is reachable with Tab (an invisible first button) and
    opens with Enter or Space.
- Phones: each sheet owns one history entry, so the browser Back button closes
  it. Respect `prefers-reduced-motion`, and the visitor's Reduce motion
  setting: scripts ask `window.MCU_MOTION.reduced()` rather than the media
  query, and the setting (or the system's, under Auto) puts `reduce-motion`
  on `<html>`, which `src/index.css` answers by cutting every transition and
  animation.
- Motion: use the motion tokens ([design-tokens.md](design-tokens.md),
  "Motion"), never a raw duration or curve: things arrive on
  `ease-standard` and leave on `ease-exit` (quicker than they came), the
  camera glides on `ease-zoom`, and only counts and status icons pop. Layout
  moves are `motion-move` (600ms); the sliding selection in segmented groups
  (`src/app/seg-pill.tsx`) keeps 300ms on the standard curve. A new segmented
  group gets `<window.SegPill value={…}/>` as its first child. Something React
  removes at once leaves through `window.MCU_MOTION.leaveCopy` (or
  `exitRef`), an inert copy that plays the exit, so the real element is gone
  for focus, screen readers and the QA checks.
- Spatial canvas performance: no per-card GPU layers (no `will-change` or 3D
  transforms on cards) and no `backdrop-filter` inside the canvas. The canvas is
  composited only at 30% zoom and above (`LAYER_MIN_SCALE`). These rules keep
  iOS Safari from running out of memory when zoomed out.
- Images: posters and portraits go through `PosterArt` / `Portrait`, which fall
  back to generated art or initials and remember failed addresses per session.
- A group of titles is drawn as a poster stack, never as one poster (Andre,
  2026-12-20, on the studio lines: "Let's have that as a rule — that we
  always show a stack when talking about a given studio (except on these
  accordions)"). Wherever a row, header or card stands for a studio line
  (or a reality, as the Reality card already does), its picture is the
  Reality card's stack: the group's first works, each a step to the right
  of the one before and the later one on top, a 0.75 px ring in
  `background`, up to four (`RealityCard` in `header-controls.tsx`: 30 × 45
  stepping 10; larger stacks keep about a third of a poster's width as the
  step). One poster means one title, and it opens that title. The one
  exception is the explainers' studio line accordions (`AccordionRow` in
  `explainer.tsx`), which keep their strip of six thumbnails and "+N".
- Search uses one normalisation, `MCU_I18N.fold()` (case and accents), for
  filtering, suggestions and highlights.

## Figma

Red Thread's look (V4's re-skin, and V5's look and feel and branding work) is
designed in Figma and brought into code through the Figma MCP
server (remote, `https://mcp.figma.com/mcp`). `.mcp.json` in the repository
root registers it for Claude Code in this folder; each person authenticates
once (`/mcp`, then figma, then Authenticate). Codex adds it with
`codex mcp add figma --url https://mcp.figma.com/mcp`.

- Figma is the source of truth for the design: variables (colour, type,
  spacing, radius, motion) and components. [docs/design-tokens.md](design-tokens.md)
  maps every token in `src/index.css` to its Figma collection, variable or
  style (same name without the `--`, code syntax `var(--name)`); a new token
  gets its row there in the same change. Code mirrors the variables as
  design tokens in one place, with the same names; components use tokens,
  never raw values copied from a frame.
- **Figma leads** (Notion "Connect Figma to code and make Figma the source of
  truth", 2026-11-17). The [Red Thread – Design System](https://www.figma.com/design/P92ZRC9X0R6WoCmoB8MG8P)
  file holds the variables, icons and a component for everything the app
  draws; [docs/figma-library.md](figma-library.md) maps each component
  to its code (Code Connect needs an Organization plan; AFR is on Pro, so the
  map lives there and in each component's description).
  - A change to the look starts in Figma: a variable, a style, a component,
    or a frame built from the library's instances. The code follows.
  - Before changing a component's code, read its Figma component with the
    MCP (link from the map). After, the two agree: when a code change alters
    how something looks (a fix, a new state, a new component), update or add
    the Figma component in the same ticket with `tools/figma/` (README
    there), and say so on the ticket.
  - A new or changed token gets the same name in `src/index.css`, the Figma
    variable (code syntax `var(--name)`) and its row in
    [docs/design-tokens.md](design-tokens.md), in the same change.
  - **"Check tokens against Figma"** (report only) and **"sync tokens from
    Figma"** (report, then bring Figma's changes into the code on a yes)
    are one procedure: [.claude/skills/figma-tokens/SKILL.md](../.claude/skills/figma-tokens/SKILL.md).
    Claude Code loads it as a skill; Codex and any other agent follow the
    same file. It dumps the Design System's variables and styles with
    `tools/figma/tokens-dump.js` and compares them with
    `node tools/figma/tokens-check.mjs <dump>`. Run it at the start of a
    build whose approved design changed a variable, and at the Figma gate
    before every push.
  - **"Check components against the app"** (report only) compares the
    library's components and the App Screens frames with the running app:
    [.claude/skills/figma-components/SKILL.md](../.claude/skills/figma-components/SKILL.md)
    (`tools/figma/components.json` and `screens.json` say what it covers).
    **"Check Figma against the code"** runs both skills, tokens first. Run it
    at Reconcile, when a ticket that changed the look closes, and before a
    batch with such tickets.
  - All Red Thread Figma files live in the AFR team folder
    https://www.figma.com/files/folder/683084303; create new ones there
    (the MCP's `create_new_file` with project `683084303` and plan
    `team::1006581453897187942`, the AFR team's Pro plan), not in drafts. The MCP can't move a file: ask
    Andre to move strays.
  - **Work pages are numbered, newest on top** (Andre, 2026-11-28), in
    every Red Thread Figma file: Explorations, Social, promo and any file
    made later. A page that holds a piece of work (a ticket's
    explorations, a round, a draft, a campaign) is named `NN · <name>`
    (`07 · Fewer labels`), numbered in the order the pages were made, two
    digits, and a new one takes the next number and goes to the top of the
    page list. Archived pages stay below the `--- Archive ---` divider,
    newest first, with their `Archive · …` names: only pages with no
    approved direction. An approved Explorations page keeps its number
    and ✅ after it ships (Andre, 2026-12-07). The library's own
    structure keeps its order and its names: the Design System's
    Foundations and component pages, App Screens' Desktop and Phone, and
    each file's Changelog. A file that groups its pages into sections
    under divider or header pages (Promo Videos: the animation tests, then
    the storyboards; Explorations: the feature rounds, then the explainers
    under `EXPLAINERS`, since 2026-12-14) keeps its sections, and the
    newest page is on top within each section (Andre, 2026-11-28: "Keep
    its sections"); a piece of work spread over several pages (a storyboard's 16:9 and 9:16) shares
    one number. That order is the page list's only: inside a page, the
    boards run left to right, newest first
    ([WORKFLOW.md](WORKFLOW.md), "How a page is laid out").
  - **Every new explainer is drawn where people find it** (Andre,
    2026-12-17: "For every new explainer, can we please make sure to
    explore also how they would look like on the guides page"). Its rounds
    include its tile on the Guides page's Explainers shelf and its card
    under More explainers at the end of another explainer, on desktop and
    phone, before it's approved for build. When an explainer reaches past
    the catalog (the complete guide, Every Earth), the round also explores
    its thumbnail, since one catalog poster would undersell it. It also
    needs a link preview picture (`EXPLAINER_PICTURES` in
    `src/share-card/explainer-pages.ts`; the build fails without one), and a
    wide picture for the Explainers page (`wide`, in its data; since
    2026-12-29): designed art with one strong idea, not a plain film still. An
    explainer about one character takes the three pictures on the red thread
    (Andre, 2026-12-21: "for consistency").
  - **Mockup frames are outlined and their text is kept clear** (Andre,
    2026-12-06), in every exploration and design page. The rule exists so
    the layout doesn't blend into the section's background and the text
    stays off the mockup:
    - Every mockup frame (a phone or desktop screen, a storyboard frame)
      gets a 1 px stroke, solid black at 10% opacity, aligned Inside. The
      stroke isn't bound to a variable, so it reads the same in Light and
      Dark sections. Note cards keep their own border.
    - Any text above a frame (its title, a caption, a row heading) ends
      at least 96 px above the frame's top, so Figma's own frame-name
      label gets its own line instead of printing over the text (Andre,
      2026-12-20: "The labels and page titles are overlapping, let's
      space them out more"; his example, ✅ 18's Round 1, leaves about
      92 px). The label keeps the same size on screen as you zoom out,
      so a smaller gap overlaps on an overview. 48 px, the earlier
      rule, wasn't enough.
    - A row heading sits about 90 px above the captions under it.
    - Its caption starts 32 px below the frame's bottom.
    - When a title wraps to two lines, it grows upward, not into the frame.
- Work from links, not descriptions: a design ticket's **Figma** field links
  the frame(s). Read the frame with the MCP (design context, variables, a
  screenshot) before coding, and compare the result against the frame in a
  real browser at desktop and phone sizes, in English and Portuguese.
- **Exact links, and behavior as annotations** (Notion "Tickets link exact
  Figma frames, with behavior notes as Dev Mode annotations", 2026-11-17):
  - The **Figma** field links the exact frame or component: a `node-id`
    link (Figma's "Copy link to selection"), never just the file. Several
    frames go in the page body as a list, one link each, with what each shows
    (Light, Dark, phone, a state).
  - What a frame can't show is a **Dev Mode annotation** on the frame or
    layer it is about: what a click or tap does, hover and focus, empty,
    loading and error states, keyboard, what changes on phones or in
    Portuguese. The ticket body says only what is not in the annotations.
  - Agents read the annotations with the frame: `get_design_context` returns
    them with the design, so read it for every linked node (not only
    `get_metadata` or a screenshot), and treat an annotation like a line of
    the ticket. Where an annotation and the ticket disagree, ask on the
    ticket.
  - Writing a design ticket (from chat or from an audit), link the frame the
    same way, or say "no frame yet" so the ticket isn't mistaken for a
    code-only one.
- When a frame and the rules here disagree (accessibility, keyboard, contrast,
  localisation), the rules win: flag the difference on the ticket instead of
  silently copying the frame.
- **Phase 4's first pass has no frames** (Andre's decision, 2026-11-01): it
  applies shadcn/ui's Vega defaults to each surface as they stand, so the look
  can be seen and reacted to before any art direction. The rules above apply to
  the customising pass that follows, once frames exist.
- **Keeping the library whole** (Andre, 2026-11-19): screens use only
  library instances, an approved design is promoted to the library and App
  Screens before its code ships, retired components move to a Retired
  section, and explorations are archived once a direction ships. The steps
  are the `promote-design` skill
  ([.claude/skills/promote-design/SKILL.md](../.claude/skills/promote-design/SKILL.md));
  [figma-library.md](figma-library.md), "Upkeep", has the details.
- **Phone screenshots sit in a device frame** (Andre, 2026-11-26). In any
  design, promo or marketing file, a phone screenshot never fills a
  rounded-corner shape on its own, where the corners cut into the app.
  - It goes inside a device frame, with a band above the screenshot and a
    band with the home bar below it, so the whole screen stays clear of the
    corners.
  - The model is 1. Social Post's phone (Social file): 364 px wide, 36 px
    above the screen, 26 px below it, corner radius 43, a 116 × 4 home bar at
    30% black. Scale every measure with the device's width.
  - A device that runs off the edge of an image may lose the band on the
    edge that is cut, never on an edge that shows.
- Do not write to the user's Figma files (create or change frames, variables
  or components) unless the ticket or the user asks for it.
- Never put Figma access tokens or other credentials in the repository,
  Notion or chat; the MCP signs in through the browser.

## Design system (V4)

- Decided 2026-10-31 (docs/decisions.md; Notion ticket "Design system:
  shadcn/ui on Base UI, Vega style (dark + light)"): V4's component base is
  shadcn/ui on Base UI, starting from shadcn's Vega style with the Neutral base
  colour and theme, default radius, Inter and lucide icons (shadcn preset
  `base-vega`). Light and dark themes from day one.
- `--font-sans` and `--spacing` are declared in a plain `@theme` block, not
  `@theme inline`, so the utilities read them as variables: the dev-only Theme
  lab (`src/app/theme-lab.tsx`, development and `*.vercel.app` previews only)
  tries other typefaces and densities by setting them. Keep them that way.
- Start from the library defaults; V4's art direction arrives later through
  Figma variables. Do not carry V3's colours (`--v3-bg`, `--v3-accent`, …) in
  as a starting point.
- Setup landed on 2026-10-31: Tailwind CSS v4.3.3, shadcn on Base UI 1.9.0,
  `components.json`, the token stylesheet `src/index.css`, eight components in
  `src/components/ui/` and the preview page `design.html`. Wired into the app
  on 2026-11-01 (Notion "Phase 4 — wire the design system into the app"):
  `src/main.ts` loads `src/index.css` and starts the theme, with no visible
  change, because V3's stylesheets still paint every surface. Putting the
  components into the app is Phase 4, one ticket per surface.
- **Every surface is on the design system** since the shadcn pass (Notion
  epic "shadcn pass", 2026-11-14): V3's stylesheets, its first re-skin pass,
  the `.v4` opt-in class and the scoped reset are gone, and Tailwind's own
  preflight applies to the whole page.
- **Tailwind generates classes only from the files listed with `@source` in
  `src/index.css`** (`source(none)` on the utilities import). A file that
  writes Tailwind classes must be listed. `app.tsx` and `mobile.tsx` are
  deliberately not: they hold many old class names that are also Tailwind
  utilities, so they take their classes from recipe files that are listed
  (`src/app/shell.tsx`, `banners.tsx`, `list-parts.tsx`). Class names the app
  and the QA checks read stay on the markup as hooks (`dl-row`, `m-lrow`,
  `g-stop`, `cb-step`…) beside the utilities.
- Styles go on the components, with the tokens: no new stylesheet. The only
  hand-written CSS is in `src/index.css` (tokens, keyframes, and a few
  page-level rules: the page background, search highlights, the logo masks,
  `.story-sr`, the Reduce motion rule). `qa/test-v4scope.js` checks that no
  V3 stylesheet or `--v3-` token comes back and that the reset and theme are
  wired.
- Install and add components with the shadcn CLI pinned to an exact version
  (`npx shadcn@<version> init --base base --preset vega` — the CLI's preset is
  `vega`, and `--base base` makes the style it records `base-vega`); commit
  `components.json`. Components live in `src/components/ui/` and are our code:
  restyle and fix them there instead of wrapping them to override styles.
- Tokens: shadcn's CSS variables (`--background`, `--foreground`, `--primary`,
  `--border`, `--ring`, `--radius`, …) in one stylesheet with a light `:root`
  block and a `.dark` block are the token file V4-PLAN.md §6 describes; names
  match the Figma variables. Phase colours became tokens there (`--phase-1`
  … `--phase-6`; retired 2026-11-30, when phases went neutral and color came
  to mean a reality), and so do collection status (`--status-seen`,
  `--status-seen-text`, `--status-watch`) and `--on-color`, the ink for text on
  a phase or status fill, which turns light in the light theme because those
  fills turn dark.
- Theme: class `dark` on `<html>`, following `prefers-color-scheme` until the
  user overrides it. The mechanism is `src/theme.ts` (`window.MCU_THEME`,
  `useTheme()`, the override in `localStorage` under `mcu.theme`, cleared to
  go back to following the system); every page gets the class before first
  paint from a copy of the rule that Vite injects into its `<head>`
  (`THEME_PREPAINT` in `vite.config.js`). The visitor overrides it in
  Settings (`src/app/settings.tsx`). The app starts it in `src/main.ts`, but the class
  reaches a surface only once that surface is on the tokens: V3's stylesheets
  are dark whatever class `<html>` carries.
- Both themes meet WCAG AA, and `qa/test-contrast.js` is what says so. Where a
  shortfall is accepted it goes in that check's `KNOWN` with the ratio it was
  accepted at and why, not into a comment nobody runs.
- The interaction rules in "Design, accessibility and interaction standards"
  win over library defaults: Base UI dialogs and popovers join the one Escape
  ladder, the desktop drawer stays modeless, phone sheets trap focus and own a
  history entry, focus rings appear only after keyboard input, and nothing
  inside the Spatial canvas uses `backdrop-filter` (keep Vega's default solid
  menus).

## A shared pattern changes everywhere at once

Andre, 2026-12-27: "Let's make sure that these types of change are incorporate
into the DS and are cascade throughout the site." When a pattern that more than
one page uses changes, the same ticket covers all of it:

1. **The shared code**, not a copy on one page.
2. **Every page that uses it**, in both languages, First watch and Rewatching,
   desktop and phone, with a check that would notice one left behind.
3. **The Design System**, then the App Screens that show it once Andre has
   published ([figma-library.md](figma-library.md), "Upkeep").
4. **The rule**, here or in [decisions.md](decisions.md).

A page that has to differ says why in the ticket.

## The two mindsets: First watch and Rewatching

Andre, 2026-12-16: "Lets use these two personas or mindsets as our lenses for
all the features and content we produce moving forward." Notion "Two mindsets,
First watch and Rewatching: a lens for every feature and piece of writing".

Every visitor comes to a title in one of two mindsets:

- **First watch**: they haven't seen it yet, often a newcomer catching up
  before a release. They want to know what to watch, in what order and why it
  matters, without anything that would spoil the watching.
- **Rewatching**: they've seen it and want the full context: what happens, how
  it connects, who comes back.

Check every feature and every piece of visitor-facing writing (guide stops,
Explainers, synopses, turning points, search results, share text, promo copy)
through both, and say in its ticket what each one sees:

- **Spoilers first.** Text a First watch visitor reads names no death, twist,
  identity reveal or ending of a title they haven't seen. Where the full
  version is worth having, write two: a spoiler-free one and a full one. The
  visitor's Seen marks unlock the full one, title by title (Notion "Spoilers:
  a first-watch mode for Guides, Explainers and Settings").
- **Then everything else.** Order, density, what's suggested next, what a
  feature assumes the visitor already knows: a First watch visitor needs the
  way in, a Rewatching one the connections.
- Where something can't avoid spoiling (an Explainer is about what happens),
  say so up front and name the titles it spoils.

The names are in [glossary.md](glossary.md): First watch / Primeira vez and
Rewatching / Revendo.

**What an Explainer holds back, and "Show it"** (Andre, 2026-12-27: a "show it"
that "feels more contextual to the module and content it will affect"; "I like
A"). One behavior for every Explainer, drawn by `placeWaits` in
`src/app/explainer.tsx`, so a new page gets it by using the shared modules:

- **It sits on what it opens.** A card, a variant or a reworded note carries
  "More after" and the title in its footer. A person or an Earth carries it as
  the last row of its facts. Something left out altogether (a clip, a photo, a
  person, a note) has a slim row in its own place, named by what it is, never
  by what happens in it.
- **Each title is offered once in a chapter**, on the first thing it opens.
- **It always has the crossed-out eye**, and says which title to mark as Seen.
- **It opens in place**: the page stays where it is, what's new fades in, and
  reworded text is lit for a moment. With Reduce motion it's simply there.
- "Show this chapter" is only for a chapter whose opening text is all that
  waits. Nothing held back is ever without a button.

**One look for every Explainer, and two lengths** (Andre, 2026-12-28; Explorations
"Explainer parts · Round 2"). The shared parts carry it, so a new page gets it by
using them; `qa/test-explainer.js` checks it on all of them.

- **Small labels are in capitals** (`CAPITALS`, `EYEBROW`: "In this explainer",
  "Comes from", "Key characters"). Titles, a note's title, captions, "Chapter 1",
  "Seen in" and "More after" on a card stay in sentence case.
- **Notes, clips and large pictures have 14 px corners**, on phones too
  (`rounded-[14px]`; `rounded-xl` grows with the phone's text). Posters, small
  cards, chips and buttons keep theirs.
- **A long page** (Marvel's Earths, How magic works) opens each chapter with a
  line and its large number (`ChapterOpening`), shows Where to start as large
  posters (`StartPosters`), and has the section jumper. A short one has the
  small "Chapter 1" and rows.
- **A person's name opens their Character panel**, and hovering it shows their
  card (`CharName`). A profile gets both by naming its `char`; `qa/test-magic.js`
  checks it. A title that would give something away in First watch goes in
  `useTitlesLine`'s `quiet` list.

## Search questions

Andre, 2026-12-23: "can we have a system in place that creates new possible
questions based on new content and/or features launched. That should also
update the results to the predicted questions we'd already have in place."
Notion "Search: keep the questions current as content and features change".

Search answers questions from a written list, `src/data/search-questions.ts`.
It doesn't grow by itself, so whatever adds content or a feature adds to it:

- **A new Explainer or watch guide** brings at least one question it answers,
  in English and Portuguese, that First watch may show. An Explainer's
  question opens at the chapter that answers it, or at the top when the whole
  Explainer does. A guide's is a `watchQuestion` and names the subject
  ("before Doomsday"), never a title that changes by date ("Catch up before
  Avengers: Doomsday").
- **A new feature visitors see** lists the questions it answers on its ticket.
  If it answers none, the ticket says so.
- **Every question** says which titles must be Seen before First watch shows it
  (`needs`), when its answer is held back.
- **The agent drafts, Andre approves**: the wording in both languages, and any
  change to what a question opens.

`node tools/question-check.cjs` checks it. It only reads, takes a few seconds
and needs no network. It compares the site with production; `--since <commit>`
compares it with another commit. It exits 1 on the first two:

1. **Missing or broken**: an Explainer or guide with no question, or a question
   that opens something that's gone. `qa/test-searchask.js` runs this part, so
   the regression fails on it.
2. **Better matches**: a question whose words now fit another page better than
   the one it opens. The tool counts words, so it can be wrong. Read both
   pages, then propose the change to Andre, or add the question to `SETTLED` in
   the script with the reason it stays.
3. **Changed answers** and **New questions**: what each question led to before
   and leads to now. Give Andre these lists; they don't fail the check.

A real question people type that search should answer goes in
`qa/search-questions.json`, so every later run checks it too. Run the tool when
titles change (the `catalog-change` skill) and before a push that adds content
or a feature (the `ship-batch` skill).

## Translated text

Moved verbatim from AGENTS.md ("Language"); the naming rules stay there.

User-facing text is translated: never hard-code UI strings in components. Add a
key to `locales/en.js` (the complete base), translate it in every other
`locales/*.js`, and read it with `tr()` (app.tsx), `mtr()` (mobile.tsx) or
`window.MCU_I18N.tr()`. Show titles and character names through
`MCU_I18N.titleName()` / `charName()`; search keeps matching every language's
names. New catalog titles need an official local title and a short,
spoiler-light synopsis per locale; write synopses rather than copying studio or
TMDB text. Preserve permanent title ids and the spatial-filter invariants
described in V3-SPEC.md §7.1 (marking a title never reflows the Spatial
canvas; since 2026-11-17 the Seen, Unseen and Watchlist filters pack their
titles into a lens, taken when the filter changes: decisions.md).

### Text that doesn't fit

Portuguese runs longer than English, and some titles are long in both
("Your Friendly Neighborhood Spider-Man", "Seu Amigão da Vizinhança:
Homem-Aranha"). Text never runs past its card, row, button or panel, and is
never cut without "…" (Notion "Portuguese copy pass", 2026-11-25).

- **Names** (a title's or a character's name, as the thing a row or card is
  about): up to **two lines, then "…"**, with the full name as a tooltip
  (`title`). Andre, 2026-11-24. `W_TITLE_2` in `src/app/banners.tsx` for the
  floating cards; `line-clamp-2` with `[overflow-wrap:anywhere]` elsewhere.
  A button around a name needs `max-w-full`: a button sizes to its text.
- **Labels and meta lines** (a kicker, a count, "2008 · via Tony Stark,
  Pepper Potts", a menu's sub-line): one line, then "…", as they are:
  "Todos os…" in a narrow card is fine, with no shorter string (Andre,
  2026-11-25). Never a smaller font to make a label fit.
- **Running text** (synopses, a guide stop's reason): its own line clamp with
  a "See more" where the full text matters.
- **Dates in tight chips**: the compact form, day and month only ("17 dez",
  "Dec 18"; `MCU_GUIDE.targetDate(g, true)`).
- **A release day in Portuguese** is short, "Lançado em 24 Set. 2025": the
  day, the short month capitalized, the year (Andre, 2026-11-29: "Lançado
  em 24 de setembro de 2025" took two lines in the phone details). English
  keeps the full month; a month alone keeps its full name in both ("março
  de 2027"). The `releaseDateStyle` of a locale's `meta`
  (locales/pt-BR.js), read by `MCU_I18N.release`.

`qa/test-overflow.js` fails on text that runs past or is cut without "…"
(English and Portuguese, 1440px and 375px); `qa/overflow-audit.js` is the
full sweep, with 1024px and 320px, and lists every "…" for review.

## Released versions

Moved verbatim from AGENTS.md ("Branches, deploys and approvals"). Each shipped state has a tag; create and push a tag only with the user's approval.

  - `version/6.0` (tag `v6-final`), frozen at the V7 split (2026-12-20):
    Batch 14 plus Batch 15 (Video Snippets and turning points), before the
    Explainers and Beyond the MCU; `https://red-thread-v6.vercel.app/`.
  - `version/5.0`, frozen at `c40db5e`, the V6 release's staging commit
    (2026-12-03), preview
    `https://red-thread-git-version-50-afr-bfcd.vercel.app/`.
  - `version/4.0` (tag `v4-final`), preview
    `https://red-thread-git-version-40-afr-bfcd.vercel.app/`.
  - `version/3.0` (tag `v3-final`), preview
    `https://red-thread-git-version-30-afr-bfcd.vercel.app/` (rebuilt
    2026-12-05; the pre-rename address answers 410).
  - Keeping old versions up: Vercel deletes builds after one week (Andre set
    it for every project on 2026-12-21, after the Hobby plan's 10 GB of
    Deployment Storage filled up; it was 30 days). While the team is over
    10 GB, older builds go at once and new deploys can be blocked. Vercel
    always keeps the live production build, the last 3 deployments, the last
    3 ready production ones, and the latest ready build of a Git branch that
    has a domain. So each frozen branch has one (Vercel → Domains,
    added 2026-12-05): `red-thread-v3.vercel.app` → `version/3.0`,
    `red-thread-v4.vercel.app` → `version/4.0`, `red-thread-v5.vercel.app` →
    `version/5.0`; the early versions have them too: `red-thread-v2.vercel.app`
    → `version/2.0`, `red-thread-v1b-claude.vercel.app` → `version/1b_Claude`,
    `red-thread-v1a-codex.vercel.app` → `version/1a_Codex`, and since the
    V7 split (2026-12-20) `red-thread-v6.vercel.app` → `version/6.0` (frozen,
    tag `v6-final`) and `red-thread-v7.vercel.app` → `version/7.0` (V7
    staging). They're there to
    protect the builds; share the
    `git-version-…` addresses. Every address of a past version answers
    noindex: each frozen branch carries one commit after its release
    (`5a66f2f` on V3, `ff0d05d` on V4, `81c2b99` on V5; the early
    branches have it in the commit that set them up: `6cfc410` on V2,
    `50c163f` on V1b, `da2585e` on V1a) whose
    `vercel.json` sends `X-Robots-Tag: noindex` on `/(.*)`. (`/:path*`
    misses the home page, which is why V5's own rule didn't cover it.) A
    future frozen version gets the same: the domain and the noindex
    commit (V6's is its restore commit, tagged `v6-final`).
