# Rathkit site design

The look is a precision manual: matte graphite, flat grids, 1px hairlines, one acid volt accent and a cyan second.
The site keeps the products' promise: no animation library, no component kit, no client router.

## Color

Tokens live in `src/styles/brand.css`. `src/styles/docs.css` maps them onto Starlight's `--sl-*` variables, and
`src/styles/code-themes.mjs` colors the code blocks. Components use the tokens, never their own hex values.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--rk-bg` | `#F4F4F2` | `#141517` | page |
| `--rk-panel` | `#EAEAE6` | `#101113` | header, sidebar, command boxes |
| `--rk-surface` | `#FAFAF8` | `#1C1E22` | raised cells |
| `--rk-line` | `#D4D4CE` | `#27292D` | hairlines |
| `--rk-fg`, `--rk-muted` | `#141517`, `#52525B` | `#F4F4F5`, `#9CA3AF` | text |
| `--rk-cyan` | `#0369A1` | `#38BDF8` | links, types, versions, active states |
| `--rk-volt` | `#C4F82A` | `#C4F82A` | the main button and small marks |
| `--rk-cta-border` | `#141517` | `#C4F82A` | the edge that makes volt visible |

- Volt is never text on a light surface, and on light it always has the ink border.
- One solid volt fill per screen, besides the logo: the main button.
- `pnpm check` fails when text or link color drops under 4.5:1 on any surface.
- The theme follows the visitor's system until they pick one.

## Type and shape

- Geist for text and headings: headings at 600, tracking `-0.03em`. JetBrains Mono for package names, commands and versions.
- Corners are 2px (`--rk-radius`). Nothing is over 4px.
- Related cells share their hairlines (`.cells` and `.cell` in `src/layouts/Site.astro`), with a cross where lines meet.

## Logo and social images

- One tile and one R everywhere: header, favicon, app icon and profile picture. The R always fills the same share of the
  tile, and the tile has no outline and no extra marks.
- The wordmark always ends in the cyan dot.
- Every social image has the same parts in the same order: lockup and address, cyan label, title, volt rule, a short
  description. The wide profile banner leaves out the label.

## Motion

All of it sits behind `prefers-reduced-motion: no-preference`, and the page is complete without it.

- The status label in the home page panel settles out of random characters once, in 280ms.
- Copy buttons slide Copy to Copied and draw a check.
- Cards take the volt edge and a corner square, and the arrow moves 4px.
- RTE's layers come apart on the button.
- Pages change with the browser's own view transitions, in CSS.

## Not allowed

Gradients (except a mask that fades content running under a control, such as the tabs of a live example), drop shadows, round pills, purple, indigo or amber accents, and Starlight's default hero.
`tests/brand.test.mjs` checks the first three and stray hex values.
