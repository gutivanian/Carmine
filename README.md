# Carmine

A palette and type studio built around a pigment desk. Mix one to nine pigments, tune each in OKLCH, pair three font families on a modular scale, and judge them on fourteen samples — product landing, design studio, conference, restaurant, shop, magazine, developer docs, portfolio, admin dashboard, banking app, a presentation deck, a BI dashboard, a report document and a component sheet — at any screen size, in light, dark, or both at once with a draggable wipe. Every derived colour is checked against WCAG 2 and APCA, the preview can simulate colour-vision deficiencies, and a live *Balance* meter shows how much of the screen each colour actually covers.

## Run it

```bash
npm install
npm run dev        # http://localhost:5224
```

Carmine is a fully static app — no server, no database. Everything (palette maths, contrast checks, exports, saved palettes) runs in the browser.

```bash
npm run build      # writes dist/
npm run preview    # serves dist/ on http://localhost:3005
```

`npm run check` runs `svelte-check` and `tsc`. `npm run fonts` refreshes `shared/fonts.json` from the Google Fonts catalogue. `npm run icons` rebuilds `public/icons/` from the PNGs in `brand/`: favicon, touch and manifest icons from `Carmine_Icon.png`, and the top-bar wordmark (plus a dark-UI variant with pale text) from `Carmine_Icon_With_Text.png`.

## Deploying

Upload `dist/` to any static host — Cloudflare Pages, Netlify, Vercel, GitHub Pages, S3, or plain nginx. All state lives in the URL hash, so no rewrites or SPA fallback are needed.

- **Headers.** `public/_headers` (copied into `dist/`) sets a CSP, the usual security headers, immutable caching for `/assets/*` and `no-cache` for `index.html`. Cloudflare Pages and Netlify read it as-is; on other hosts, set the same headers in their config (for nginx, `add_header` in the `server` block).
- **Saved palettes** are kept in each visitor's `localStorage` (up to 100). They don't sync between browsers or devices and are gone if the visitor clears site data — the Library says so.

## Testing

```bash
npx playwright install chromium                  # once per machine
npm run build && npm run preview                 # in one terminal
npm run test:e2e                                 # in another (BASE=… to test a deployed URL)
```

`npm run test:site` checks the website reader on fixtures and a local fixture site; `npm run test:unit` mounts components in happy-dom (no browser). The end-to-end suite drives every feature in Chromium — all fourteen templates, all eight screen sizes, the four pigment sets, Mix / locks / undo, the OKLCH editor, light / dark / split, vision filters, legibility fixes, balance, library save / undo-delete / reload, prompt and every export format, chart-token painting, share links, the hidden desk and a 390 px phone — and writes screenshots to `test-results/`.

## What it does

| | |
| --- | --- |
| **Pigment desk** | The right-hand rail holds a paint chip per role, named by hue (“Deep Carmine”, “Pale Amber”) with its OKLCH values. Click a chip for the OKLCH editor: L / C / H sliders on live gradient tracks, a hex field, out-of-gamut warning and contrast against the background. Hovering a chip traces where it's used on the page. |
| **Type** | Headings, body and code families from the whole Google Fonts catalogue — 1,400+ families with a fully designed Latin, searchable and filterable by sans, serif, slab, display, handwriting and mono, each name shown in its own face — or one of 52 curated pairings. Under the heading font, *Pairs with* suggests four body faces: the ones curated pairings give it, then the usual contrast rule (serif, slab, display and handwritten headings over a plain sans; sans headings over a serif or a sans). Body size, scale ratio (major second → perfect fifth), heading weight, heading tracking and body leading. Every template's sizes follow the scale; large display sizes are bounded so heroes keep their layout. Mix swaps the pairing too unless the type is locked. |
| **Type checks** | Under the type controls: body size, line height, whether the body face is a headline cut (condensed, black, display), heading contrast when one family does both jobs, the hero size on phones, and the fonts actually downloaded (KB, from Resource Timing). |
| **Shape** | Card radius (smaller corners scale with it), pill controls, density (padding, gaps and control heights, 80–125%), elevation (flat, soft, lifted, hard — shadows tinted toward the primary) and border weight. Nine presets from Sharp to Brutalist; Mix swaps the preset unless the shape is locked. |
| **Motion** | Base duration (fast / base / slow at 0.6× / 1× / 1.6×, 0 = still) and easing (standard, gentle, snappy, bouncy, linear). Six presets; the preview's hovers, presses and switches follow it, and a specimen plays each change. Exports add `--duration-*` and `--ease-*` that drop to 0ms under `prefers-reduced-motion`. |
| **Sample site** | Dropdown of fourteen templates grouped as Marketing, Commerce, Content, Apps, Slides, BI & documents, and Design system — a component sheet with every button, field, badge, alert, tab, table and card, plus a *States* grid (rest, hover, pressed, focus, disabled for each button; focus, invalid and disabled fields; hovered, selected and disabled items). |
| **Chart colours** | An 8-colour categorical theme, a 7-step sequential and a 7-step diverging scale, mixed from your pigments per theme, so the deck, BI and report samples (and any chart you build) stay on-palette. Categorical slots stay in the lightness band, keep chroma ≥ 0.10, clear 3:1 on the card, and keep neighbours ΔE ≥ 8 under protan/deutan simulation and ≥ 15 for typical vision (OKLab ×100, Machado 2009). The desk shows the scales and the verdict. |
| **Screen size** | Fit to window, or a real width — desktop 1440, laptop 1280, tablet 1024/768, phone 430/390/360. Wider frames are scaled down to fit and say so. |
| **Hide the desk** | The panel button (or `P`) folds the desk into a slim strip of pigment drops, so the preview gets the full width. Click a drop to jump straight back into its editor. |
| **Single / Pair / Trio / Full** | *Single*: primary only, the rest is mixed from it. *Pair*: background, text, primary, accent. *Trio*: all five. *Full*: plus success, warning, error, info. Any derived chip can be taken over with *Set by hand*, and secondary/accent can be handed back with *Follow*. |
| **Mix** | The Mix button in the top bar (or `Space`) re-rolls unlocked pigments using a mixing rule (neighbours, opposites, split, triangle, one hue, or surprise me). |
| **Light / Dark / Split** | Each theme has its own pigments; light edits carry to dark until you edit dark by hand. *Split* shows both with a draggable wipe (`S`); `D` flips the theme you're editing. |
| **Compare** | Pin the current look as A and keep editing B, side by side on the same sample site (`C`). *Swap* makes A current again (one undo step), *Pin B* re-pins; device frames show both at full width. |
| **Vision** | Simulates protanopia, deuteranopia, tritanopia and greyscale across the whole preview. |
| **Legibility** | Every text and UI pair with its WCAG ratio and APCA Lc, problems first, with *Fix* for your own text colour. |
| **State tokens** | Besides hover, every brand colour has a pressed shade; neutral `--c-hover` / `--c-pressed` for ghost buttons and rows, `--c-selected` + `--c-selected-fg` for selections (checked for contrast), `--c-disabled` + `--c-disabled-fg`, and `--c-error-border` for invalid inputs (checked as UI contrast). All exports and the prompt carry them. |
| **Balance** | Samples what's on screen and shows the split between neutrals, primary, secondary, accent and status — with a nudge when colour takes over. |
| **Image** | Choose an image (or drop one anywhere on the page) to mix a palette from it: pixels are clustered in OKLab on your device, the biggest quiet colour becomes the canvas, the strongest colour primary and the one furthest round the wheel the accent. Nothing is uploaded; undo restores the previous palette. |
| **Site** | Type a website address to mix from its colours and fonts. `api/site.js` fetches the page and up to 20 stylesheets (one level of `@import`, size and time limits, private addresses refused even after redirects) and reads them without rendering: design-token custom properties first (`--background`, `--primary`, `--font-heading` …, shadcn-style channel triplets, `oklch()` / `lch()` / `lab()` included), then the body, heading, button and link rules, then how often each colour appears. Fonts are matched to the Google Fonts catalogue; ones that aren't there are named in the toast and left as they were. Sites that draw everything with JavaScript, or block bots, read partly or not at all. |
| **Library** | 16 curated palettes, 12 *Styles* — whole looks that set the palette, a type pairing, a shape preset and a motion preset in one undoable step — plus *Your palettes*, saved in this browser with their type and shape. |
| **Prompt / Export** | *Prompt* copies a Markdown brief for your AI tool (pigment table, tokens, typography with the font link and scale, where each token goes, chart colours, constraints, verified contrast). *Export* adds CSS, Tailwind v4, shadcn/ui and design-token JSON — chart colours included as `--c-cat-*`, `--c-seq-*`, `--c-div-*`, type as `--font-*` and `--text-xs…4xl`, shape as `--radius-*`, `--space-*`, `--control-height`, `--border-width` and `--shadow-card`. |
| **Share** | The URL hash holds everything: `#t=product&v=split&set=trio&l=<30 hex>&d=<30 hex>&h=analogous&n=6`, plus `f=<display>.<body>.<mono>` and `ty=<size>.<ratio×1000>.<weight>.<leading×100>.<tracking>` when the type isn't the default, `sh=<radius>.<pill>.<density×100>.<shadow>.<border>` for the shape and `mo=<ms>.<easing>` for motion. |
| **Link previews** | *Copy share link* gives `/?<same params>`: on Vercel, `middleware.js` gives such links their own title and an `og:image` from `api/og.js` (both bundled from `edge/*.ts` by `scripts/edge.mjs` during `npm run build`, and committed), a 1200×630 card (heading face as “Aa”, the look's name, both families, the five pigments) drawn with `@vercel/og` from Google Fonts subsets. In the browser an inline script moves the query to the hash, so the app itself stays static. |

### How tokens are built

Roles (`background`, `text`, `primary`, …) become 31 tokens per scheme: `bg`, `surface`, `raised`, `fg`, `muted`, `border`, `border-strong`, `ring`, and for each of primary / secondary / accent a raw colour plus `-solid`, `-fg`, `-hover`, `-text`, and a text + `-soft` background pair for each status colour.

All maths is in OKLCH. When a pair misses its target, the foreground's lightness moves (hue and chroma kept, chroma only reduced to stay in sRGB) until it passes:

- text and button labels: WCAG 4.5:1 **and** APCA Lc 60
- input borders and focus rings: WCAG 3:1 and APCA Lc 30

Button labels pick whichever of near-white or near-black needs the smaller shift, so buttons stay as close to the colour you chose as possible.

## Layout

```
shared/   colour maths, palette model, chart palettes (dataviz.ts), type system (type.ts), exporters, presets, URL codec
src/      Svelte 5 app (runes); src/preview/ holds the fourteen sample sites and the split/vision stage
public/   icons, manifest and host headers, copied into dist/ as-is
brand/    source logos for `npm run icons`
tests/    Playwright end-to-end suite
```

The app chrome uses its own `--ui-*` tokens (`src/styles/tokens.css`); the preview reads only the generated `--c-*` tokens, so nothing in the chrome leaks into what you're judging.

Preview type works the same way. The templates were drawn at 15px body, a 1.25 scale, 600 headings and 1.6 leading; every size is written as `calc(<size> * var(--fs-b))` (text) or `calc(<size> * clamp(lo, var(--fs-b) * pow(var(--fs-k), <step>), hi))` (headings), and heading weight, tracking and body leading as offsets (`--pv-wshift`, `--pv-track`, `--pv-lshift`). The default type sets every factor to 1 and every offset to 0, so it reproduces the templates exactly. Shape follows the same rule: radii are `calc(<r> * var(--pv-rk))` (plus `var(--pv-pill)` for corners ≤ 8px), padding, gaps and control heights are `calc(<n> * var(--pv-d))`, box borders use `var(--pv-bw)`, and surface cards take `box-shadow: var(--pv-shadow)`.
