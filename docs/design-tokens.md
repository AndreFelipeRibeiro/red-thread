# Design tokens → Figma variables

The map the Figma foundations are built from (Notion "Build the Figma
foundations: color, type, radius, spacing and shadow variables"). The values
live in one place, `src/index.css`; this file says what each token becomes in
the [**Red Thread – Design System**](https://www.figma.com/design/P92ZRC9X0R6WoCmoB8MG8P)
Figma file (AFR team; its Foundations page holds a Light/Dark test), so building the foundations is
a transcription and a later change can be checked both ways. Written with
Notion "Token cleanup before the Figma foundations" (2026-11-16), which first
removed the tokens nothing used and named every shadow and stray color.

## Naming

- **A Figma variable is named exactly like its token, without the `--`**:
  `--background` is `background`, `--reality-828` is `reality-828`,
  `--elevation-card` is `elevation-card`. No renaming, no slash paths that the
  code doesn't have, so an agent reading a frame finds the token by name.
- **Every variable's code syntax (Web) is the CSS variable**:
  `var(--background)`. That is what Dev Mode and the Figma MCP hand an agent.
- **Collections group them** (below), and each collection's modes match the
  code's: `Light` and `Dark` for color and elevation, one mode for the rest.
- Tailwind's aliases (`--color-*`, `--shadow-*`, `--text-*` and `--radius-*`
  in `@theme inline`) are how utilities reach the tokens. They are **not**
  separate variables: `bg-card` is the `card` variable.

## Collections

### Primitives (one mode: Value)

The `@primitives` block at the top of `src/index.css`: every color in the
app, named by hue family and OKLCH lightness × 100 (`red-55` is L 0.55;
`-aNN` is that color at NN% opacity): `neutral-*`, `slate-*`, `red-*`
(three: `red-50`, `red-55`, `red-68`), `rose-*`, `crimson-53`, `tomato-*`,
`yellow-84`, `gold-*`, `green-*`, `blue-*`, `purple-*`, `teal-*` (`teal-52`, `teal-68`: Earth-828, 2026-11-29); 40 in all (the
2026-11-17 merges folded `red-70`, `red-58`, `red-52` and `coral-68` into
their neighbors; on 2026-11-18 the light canvas moved from `slate-97` and
`slate-95`, a faint blue, to `neutral-97` and the new `neutral-95`, and the
slate pair was retired; `neutral-24`, #1f1f1f, came on 2026-11-27 for the Dark
`surface-raised`). In Figma they're hidden from the pickers
(no scopes): designers pick the semantic colors below. Components never use a
primitive directly, in code or in Figma.

### Color (modes: Light, Dark)

The `:root` block is Light, `.dark` is Dark. Every value is an alias of a
primitive (or of another color token: `progress` and `ring` are `brand`,
the Dark canvas is `background`); only
`canvas-dot`, which mixes a color with transparency in
code, hold computed values per mode. `thread-rest` (the resting threads'
opacity, 42% / 55%) lives here too, as a number, and so do the Multiverse's
merged lines (one gray line per pair of titles at rest, Realities Round 8,
2026-11-30): `thread-merged` (`muted-foreground` in both modes) and
`thread-merged-rest` (its resting opacity, 40% / 45%).

| Group | Tokens |
| --- | --- |
| Surfaces and text | `background`, `foreground`, `card`, `card-foreground`, `popover`, `popover-foreground`, `surface-raised` (Light: `popover`; Dark: `neutral-24`, #1f1f1f, lighter than `card` so the first visit's welcome, tour card, finish and drawing panels stand off the dark canvas; 2026-11-27), `secondary`, `secondary-foreground`, `muted`, `muted-foreground`, `accent`, `accent-foreground`, `border`, `input` |
| Accent (red) | `brand`, `primary`, `primary-foreground`, `ring`, `destructive`, `logo` |
| Progress | `progress` (the track still ahead is `brand-tint-strong`; complete progress is `seen`) |
| Collection status | `seen`, `seen-foreground`, `seen-text`, `status-watch`, `on-color` (ink on any solid color fill: phase, Watchlist, brand) |
| Phases | none in the app: retired 2026-11-30 (Notion "Neutral phases: color means reality, everywhere"). Phases keep their names and numbers in ink; color means a reality. The tokens `phase-1` … `phase-6` stay, in code and Figma (`gold-55` / `gold-74`, `blue-50` / `blue-64`, `red-50` / `red-68`, `purple-49` / `purple-60`, `green-50` / `green-66`, `rose-50` / `rose-67`), for the design preview and the theme lab only; components never use them. |
| Realities (Notion "Realities" and "Reality marks across the app", 2026-11-29) | `reality-616` (`foreground`), `reality-tva` (`gold-55` / `gold-74`), `reality-whatif` (`purple-49` / `purple-60`), `reality-828` (`teal-52` / `teal-68`), `reality-10005` (`red-50` / `red-68`), `reality-86445` (`blue-50` / `blue-64`; rose until 2026-11-30, when it read as Earth-10005's red), `reality-visited` (`muted-foreground`: a reality a story only visits). The dot and the name of the reality mark, the lanes and bridges; AA as text on the background in both themes. An unseen dash in the character card is the color at layer opacity, not a translucent token |
| On artwork (same in both modes) | `on-image`, `on-image-dim`, `on-image-muted`, `on-image-ground`, `on-image-base` |
| Score marks (same in both modes) | `imdb`, `rt`, `rt-text` |
| Connections canvas | `canvas-top`, `canvas-bottom` (Light: `neutral-97` to `neutral-95`), `canvas-dot` |
| First visit dims (black, the alpha in the token) | `spotlight-dim` (40% Light, 70% Dark: the tour's spotlight), `welcome-scrim` (10% Light, 50% Dark: behind the welcome and finish) |
| Controls (shadcn at rest) | `field`, `button-outline`, `destructive-tint`, `switch-track`, `switch-thumb`, `invalid-border`, `invalid-ring` |
| Mixed roles | `dim`, `brand-tint`, `brand-tint-strong`, `seen-tint`, `seen-tint-strong`, `neutral-tint`, `veil`, `veil-light`, `border-strong`, `seen-border`, `seen-line`, `brand-border`, `status-watch-border`, `destructive-border`, `field-hover`, `segment-on`, `brand-text`, `status-watch-text`, `status-watch-tint`, `status-watch-tint-strong`, `seen-hover`, `secondary-hover`, `guide-current`, `highlight-border`, `control-surface`, `chip`, `chip-imdb`, `chip-rt`, `chip-muted` |

**Translucent colors** (2026-11-18, Notion "Library: translucent strokes
and fills render solid outside the library"): a paint bound to a variable
keeps only the variable's own alpha in other Figma files, so a color the
code writes as a token at an opacity (a Tailwind modifier) is a Figma color
token carrying that alpha, per mode: `popover-ring` (`ring-foreground/10`),
`border-soft` (`border-border/70`; 7% in Dark, 70% of its 10%),
`background-glass` (`bg-background/95`, the floating cards over the Connections
canvas that cards can pan under; the app bars and band labels are solid
`background` since 2026-11-26, because nothing scrolls under them),
`seen-foreground-soft`
(`seen-foreground` at 90%), `foreground-strong` (`foreground` at 85%) and
`muted-soft` (`muted` at 50%), and since 2026-11-22 `muted-foreground-soft`
(`muted-foreground` at 60%, the Guide destination poster's dashed border). The
code keeps the modifiers; these exist so
the Screens file renders them as the app does.

**Controls** (2026-11-17, Notion "Build the Red Thread component library in
Figma"): shadcn writes some resting colors as a token in Light and another
token at an opacity in Dark (`bg-transparent dark:bg-input/30`). One Figma
variable can't follow a class like that, so those colors are tokens with a
value per theme, the same colors as the classes gave (checked element by
element in both themes). Aliases where a theme's value is a token; computed
values where it is a mix, as for `destructive-tint`. Hover, focus and pressed
states stay classes.

`progress`, `ring` and the Dark canvas
values point at other tokens in code; in Figma they are aliases of those
variables, not copies.

**Same values, kept apart** (Andre, 2026-11-26, Notion "Tokens: consolidate
the ten color aliases"): ten groups of roles had the same Light and Dark
values. Four were duplicates and are merged: `brand-foreground` into
`on-color`, `progress-done` into `seen`, `button-outline-border` into
`input` (the outline button's edge is the fields' edge in both themes), and
`switch-thumb-off` into `switch-thumb` (one thumb color, on or off). A
second pass the same day merged three near-duplicates, each approved on a
side-by-side: `progress-track` (brand at 22%) into `brand-tint-strong` (20%),
`on-image-veil` (`on-image-base` at 78%, the connections count on a card's
poster) into `on-image-ground` (82%), and `chip-border` into `input` (Dark
went from 14% to 15% white). The
rest stay separate on purpose: shadcn's own roles (`card` and `popover`;
`secondary`, `muted` and `accent`; the foregrounds), which its components
reference; and ideas that only match today (`gold-55` behind `status-watch` and `reality-tva`;
`brand`, `progress`, `destructive` and `ring`). Don't merge those in passing.

### Elevation (modes: Light, Dark) → effect styles

Figma variables can't hold a shadow, so these are **effect styles** named
like the tokens (`elevation-card`). Where the value differs by theme there is
one per theme, in `Light/` and `Dark/` folders (`Light/elevation-card`,
`Dark/elevation-card`); each style's description names its utility and token.

| Token | Role | Differs by mode |
| --- | --- | --- |
| `elevation-mark` | a check or badge on a small poster | no |
| `elevation-mark-lg` | a mark on a canvas card | no |
| `elevation-card` | a card at rest | yes |
| `elevation-card-hover` | the same, hovered | yes |
| `elevation-float` | a panel floating over the canvas | yes |
| `elevation-pop` | posters standing out of a band | no |
| `elevation-lift` | a card lifted off the canvas | no |

The shadcn components keep Tailwind's own `shadow-xs`, `shadow-sm`,
`shadow-md` and `shadow-lg`; they are effect styles `tailwind/shadow-xs` …
`tailwind/shadow-lg` with Tailwind's values. Dark `elevation-card` has the
same value as `shadow-sm`. It stays written out in `src/index.css`, because
Tailwind doesn't expose `--shadow-sm` at runtime: its utilities inline the
value, so `var(--shadow-sm)` would be empty. Use the named shadows
(`shadow-mark` and the rest), never a raw `shadow-[…]` for a shadow one of
them already gives (2026-11-26, Notion "Tokens: second consolidation pass").

### Type (one mode) → number variables + text styles

- Sizes: `fs-display`, `fs-display-sm` (30px since 2026-11-27, was 28: the welcome headline and the About and What's new titles), `fs-title`, `fs-heading`, `fs-body`, `fs-label`,
  `fs-caption`, `fs-numeral`, `fs-ticker` (the guide countdown, 30px; rem in code, px in Figma at the default text
  size; phones use the smaller display and body sizes declared beside them).
- The Type collection has two modes, **Desktop** and **Phone**: phones use
  14px body, 24px display and a 56px countdown; the guide countdown
  (`fs-ticker`) stays 30px on both (1.6875rem at the phone root). `font-sans` (Inter) and
  `font-display` (Instrument Serif: the Explainers' titles, chapter titles and
  pull quotes, and the poster fallback's initials) are string variables.
  Every other headline in the live app is Inter.
- **Typeface** collection (Notion "Headline fonts: try stylish headline and
  body pairings"): `headline-family` and `headline-style` (text-display,
  text-title, other 20px+ titles, and every title's name: List and phone
  rows, phase headings, Spatial cards, Up next, guide and thread stops),
  `headline-medium` (the same, for names drawn in Inter Medium), `body-family`
  and `body-regular`, `-medium`, `-semibold`, `-bold` (everything else). One
  mode, **Live · Inter**. The text styles and the components' text bind to
  these. The five headline pairings it used to hold as modes (Instrument
  Serif + Inter, Fraunces + Instrument Sans, Playfair Display + Source Sans 3,
  DM Serif Display + DM Sans, Bodoni Moda + Manrope) were archived on
  2026-11-25 (Notion "Foundations reboot"): the Design System's page "Archive ·
  Foundations explorations · 2026-11-25" keeps the Headline pairings frame,
  baked to literal fonts, and each mode's values. In the app, the dev-only
  Theme lab (`?lab`) still offers the same faces on the same places, each
  scaled by a measured size step (`DISPLAY_ADJUST` in
  `src/app/theme-lab.tsx`; Instrument Serif 1.24×).
- **Text styles**, one per type role, named like the utility: `text-display`,
  `text-display-sm` (added 2026-11-21 with its `fs-display-sm` variable),
  `text-title`, `text-heading`, `text-body`, `text-label`, `text-caption`,
  each with its line height from `@theme inline`, its size bound to the
  `fs-*` variable and its family and weight to the Typeface collection. The code sets weight per use,
  not per role; the styles take the weight each role mostly has (Semi Bold
  for display, title and heading; Regular for body, label and caption).
- Art sizes stay fixed px and are text styles in an `art/` folder:
  `text-card-title` (`-lg`, `-pop`, `-ov`), `text-card-meta` (`-lg`, `-pop`),
  `text-card-micro`, `text-tag`, `text-numeral`, `text-numeral-word`,
  `text-ticker` (the guide countdown's numbers and release-day line, size
  bound to `fs-ticker`) and `text-ticker-unit` (the unit after each number,
  0.5 × `fs-ticker`).
- **Editorial sizes** (Notion "A multiverse explainer guide", V6 Batch 16):
  the explainer page and its tile and promo, set in `font-display` as the
  App Screens frames draw them (Instrument Serif, self-hosted from
  `@fontsource/instrument-serif`, regular and italic). Each is an `fs-*` variable in `:root` with a
  phone value under 900px, and a `--text-*` role in `@theme`:
  `text-explainer` (the page title, 80px / 48px phone, line height 0.96),
  `text-chapter` (a chapter's title, 48 / 40, 1), `text-pullquote` (36 / 28,
  1.2, italic in use), `text-tile` (an explainer tile's title, 30 / 22,
  1.1; on phones the Guides page's tiles take `text-pullquote`'s 28 at 1.1,
  upright, 2026-12-28), `text-promo` (the Explainer promo's title, 56 / 40, 1.05),
  `text-banner` (the complete guide banner's title after an explainer's
  studio lines, 52 / 40, 1.05; 2026-12-17),
  `text-feature` (a name on the Explainers page at full width, and the newest
  one on phones, 56 / 44, 1.05) and `text-feature-half` (the ones side by
  side, and the rest on phones, 44 / 34, 1.05; both 2026-12-29, in Figma as
  `fs-feature` and `fs-feature-half`),
  `text-dek` (the standfirst under a title, in Inter, 20 / 16, 1.3 / 1.45) and
  `text-read` (the article's running text, in Inter, 17 / 15, 1.6 / 1.55).
  `text-earth` (an Earth's number over a wide picture, 180 / 112, 0.85),
  `text-earth-card` (over a card's picture, and a chapter's number, 96 / 94,
  0.88) and `text-place` (an Earth's name beside its picture, 72 / 52, 1) are
  Every Earth's (2026-12-23), with `fs-earth`, `fs-earth-card` and `fs-place`
  in Figma's Type collection.
  In Figma since 2026-12-21: `fs-explainer`, `fs-chapter`, `fs-pullquote`,
  `fs-tile`, `fs-promo`, `fs-banner`, `fs-dek` and `fs-read` in the Type
  collection (Desktop and Phone), each with a text style of the role's name.
  `lh-dek` and `lh-read` are there for reference only: Figma reads a bound
  line height as pixels, so the two styles carry the desktop line height, and
  the phone parts bind the size and set 145% and 155% by hand.

### Radius, spacing and sizes (one mode)

- `radius` (0.625rem), and the scale derived from it: `radius-xs` (4px,
  since 2026-11-26), `radius-sm`, `radius-md`, `radius-lg`, `radius-xl`,
  `radius-2xl`, `radius-3xl`, `radius-4xl` (as Figma variables with the
  computed px; 2xl and 3xl are unused today).
- **Corners use the named sizes, never a one-off `rounded-[Npx]`**
  (2026-11-26, Notion "Tokens: second consolidation pass"; Andre approved
  each step on a side-by-side): 14px is `rounded-xl`, 10px `rounded-lg`, 7px
  `rounded-md`, and 5, 4 and 3px `rounded-xs`; a pill or circle is
  `rounded-full`. The named sizes are rem-based, so they follow the text
  size: at the phone's Default (112.5%) `rounded-lg` is 11.25px, which is
  fine (Andre). Left as px: the 1 and 2px radii of thin bars and marks.
  Phone components in Figma are drawn at 112.5%, so their radii are the
  scaled values (4.5, 9, 11.25, 15.75) and aren't bound to the one-mode
  radius variables; desktop components bind them.
- **Which corner: three steps, by role** (Andre, 2026-12-06: "please go
  ahead and incorporate those rule onto the design system"; drawn on
  Foundations › Layout, Corners). Pick the step by what the thing is, not
  by its size (desktop / phone):
  - **Detail**, `radius-xs`, 4 / 4.5: things inside a card (posters in rows
    and cards, chips, small marks).
  - **Object**, `radius-md`, 8 / 9: controls, and anything that floats over
    the canvas (buttons, Up next, the Character card, the Guide dock, the
    count pill, Minimap tip and other tooltips, the time bar's window).
  - **Surface**, `radius-xl`, 14 / 15.75: sheets, dialogs, menus, panels
    and the Guides page's cards.
  - **Full**, `rounded-full`: round things only (circular icon buttons,
    photos, dots).
  - Nesting: an inner corner is the outer one minus the inset, never below
    xs. `radius-lg` stays on the Spatial title cards only; `radius-sm`,
    `2xl`, `3xl` and `4xl` aren't used for new work.
  - The library moved to it in DS · 2026-12-06 · Corners and the phone
    count pill (Up next, Phone Up next, Character card and Guide dock were
    `lg`; Minimap tip was `xl`; the phone count pill was full). The code
    still draws the old corners until a build ticket moves it, except the
    count pill: `radius-md` on desktop and phones since Multiverse (Mobile)
    build 5/5 (Andre, 2026-12-07: "Let's follow the desktop closer"), and
    since DS · 2026-12-07 · Count pill follows desktop the phone variants
    bind it too (8, drawn at 9 on phones' 18px root).
- `spacing`, the 4px unit every padding and gap multiplies, plus Figma-only
  steps for binding (`spacing-0_5` … `spacing-16`; a dot can't go in a Figma
  name) whose code syntax is the real expression, `calc(var(--spacing) * 2.5)`.
- The radius steps' code syntax is their expression too
  (`calc(var(--radius) * 0.6)`): Tailwind inlines them, so no `--radius-sm`
  exists at run time.
- The desktop size steps, a collection of their own (**Size steps**) with modes `Regular` and
  `Large`: `step-gap`, `step-poster-w`, `step-poster-h`, `step-row-h`,
  `step-head-h`, `step-title`, `step-meta`, `step-figure`, `step-group`,
  `step-group-pt`, `step-chip-h`, `step-control-h`, `step-button`,
  `step-icon`.

### Grid (modes: Phone, Tablet, Desktop, Extra wide)

The layout grid (Notion "Define a layout grid", 2026-11-17). In code, CSS
variables in `src/index.css` that change with the window; in Figma, the
**Grid** collection, one mode per range.

| Range | Mode | `grid-columns` | `grid-gutter` | `grid-margin` |
| --- | --- | --- | --- | --- |
| below 600 | Phone | 4 | 16 | 16 |
| 600–899 | Tablet | 8 | 24 | 24 |
| 900–1599 | Desktop | 12 | 24 | 24 |
| 1600 and up | Extra wide | 12 | 24 | 32 |

- `content-max` 1128: reading pages (Guides, a guide). 12 columns of 72;
  a Guide card spans 3 (264), a Continue card 6 (552).
- `list-max` 1488: lists (Titles). 12 columns of 102.
- Breakpoints, named once in `@theme`: `tab` 600, `desk` 900, `wide` 1280,
  `xwide` 1600 (`wide:in-[.app.drawer-open]:…`). Older one-off widths
  (1000, 1100, 1560 …) stay where a component needs them.
- `layout-grid`: a 12-column row (`grid-template-columns` from
  `--grid-columns`, gap `--grid-gutter`); place children with `col-span-*`.
- The details drawer (380, 440 from 1600) sits outside the grid; the grid
  fills the room to its left. The Connections canvas is free-form, and the
  cards that float over a view (Up next, the title count, zoom) keep their
  own 16px inset on Connections and Titles alike.
- Figma grid styles: **Grid/Columns** (bound to the three variables, so it
  follows the frame's Grid mode), **Grid/Reading 1128**, **Grid/List 1488**.
  Set a frame's Grid mode like its Color mode. The App bar and Character
  banner bind their side padding to `grid-margin` (Desktop mode).
- Phones keep their own 14–16px insets for now; moving them onto the 16
  margin is a follow-up.

### Motion (one mode)

One motion language since the motion pass (Notion "Motion pass: a landing
intro and one motion language across the app", approved by Andre
2026-12-13). In code they are `@theme static` properties in `src/index.css`
(so Tailwind classes can read them, e.g. `duration-(--motion-base)`,
`ease-standard`) and the same numbers in `window.MCU_MOTION`
(`src/app/settings.tsx`) for scripted motion. Figma has no motion variables:
they are documented on the Design System's **Motion** page
(`872:712`), in the Motion frame (`810:708`), with the eight rules for how
they combine into a sequence.

| Token | Value | For |
|---|---|---|
| `motion-instant` | 100ms | Press feedback, a color change on a tab |
| `motion-fast` | 160ms | Exits: a toast, a dialog, a card a filter takes away, the startup screen |
| `motion-base` | 240ms | Entrances: a toast, a dialog, a section, a poster arriving; a panel or sheet leaving |
| `motion-slow` | 360ms | A panel or drawer coming in, and the Titles list gliding beside it |
| `motion-draw` | 520ms | Threads drawing; the welcome and the tour finish rising; in the intro, the era dividers drawing down, then Up next sliding in and its red ring drawing round its title |
| `motion-move` | 600ms | Layout moves (cards to new places, and the camera with them into a selected title's circle), the lanes drawing |
| `motion-zoom` | 700ms | Camera glides |
| `ease-standard` | `cubic-bezier(.2,.8,.2,1)` | Everything that arrives or moves |
| `ease-exit` | `cubic-bezier(.4,0,1,1)` | Everything that leaves |
| `ease-zoom` | `cubic-bezier(.45,0,.25,1)` | Camera glides |
| `ease-pop` | `cubic-bezier(.2,1.5,.4,1)` | Only counts and status icons (the Seen mark popping in) |
| `stagger-step` | 40ms | The gap between items that come in one after another |
| `hold-intro` | 1750ms | The landing's hold on the fully built bird's-eye before it glides in |

The segmented pill keeps its 300ms on the standard curve, and the camera's
2.0 s hold for a return to the Multiverse (`MCU_BIRDS_EYE_HOLD`) stays.
Reduce motion (the Settings choice, or the system setting under Auto) puts
`reduce-motion` on `<html>`, which cuts every transition and animation.

## Not variables, on purpose

- **The poster fallback's colors**: generated per title from its poster's
  hue (`--mh`), not a palette.
- **Confetti**: the brand red, ink, muted ink, the Seen green and white,
  resolved at run time (no phase colors since 2026-11-30).
- **Google's sign-in logo colors** (`account.tsx`): Google's own mark.
- **A guide's default color** (`#4a6da3`, in `guides-ui.tsx`) and the art
  under a guide's cover: data, not interface.
- **The dev-only Theme lab** (`theme-lab.tsx`): its presets are candidate
  values for comparing directions; they can become extra modes of the Color
  collection when a direction is chosen.

## Decided (Andre, 2026-11-16)

1. **Primitives in both places.** The code gets a primitive palette that the
   semantic tokens point at, and Figma mirrors the same two layers: a
   **Primitives** collection (one mode) that the Color collection's Light and
   Dark modes alias. Nothing exists on only one side.
2. **The file**: a new **Red Thread – Design System** design file in the AFR
   team.

## Checking Figma against the code

"Check tokens against Figma" (report only) and "sync tokens from Figma"
compare every variable, effect style and text style in the Design System
with `src/index.css` and with this file, mode by mode, and list each
difference with the edit that fixes it: the `figma-tokens` skill
(`.claude/skills/figma-tokens/SKILL.md`), with `tools/figma/tokens-dump.js`
and `tools/figma/tokens-check.mjs`. A new variable or token isn't done
until it comes back clean, including its row here.

## The component library

[figma-library.md](figma-library.md) maps every Figma component to its code.
The components are generated from the running app with `tools/figma/`
(README there), so a component is bound to these variables wherever the code
uses a token.

## Still open

- **Data colors** stay raw on purpose (see above). Shadows that mix a color
  in (the selected and highlighted cards' rings) are effect styles, not
  color tokens.

- **The visual direction** (Notion "Choose a visual direction on three key
  screens"). The foundations mirror today's values and can start now; the
  component library waits for it, as its ticket says.
