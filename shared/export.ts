// Turns a built palette into copy-paste formats: an AI prompt, plain CSS, Tailwind v4, shadcn/ui, DTCG JSON.

import { colorName, cssOklch, oklchToHex, round } from './color.ts';
import type { DataPalette } from './dataviz.ts';
import { runChecks, TOKEN_KEYS, type Palette, type Tokens } from './palette.ts';
import {
  DEFAULT_TYPE,
  fontById,
  fontsHref,
  fontStack,
  headingWeight,
  pairingOf,
  RATIOS,
  scale,
  type TypeInput,
} from './type.ts';
import { styleOf } from './styles.ts';
import { checkType } from './typecheck.ts';
import { DEFAULT_MOTION, durations, EASINGS, motionPresetOf, motionTokens, type MotionInput } from './motion.ts';
import { DEFAULT_SHAPE, shapePresetOf, shapeTokens, type ShapeInput } from './shape.ts';

export const FORMATS = ['prompt', 'css', 'tailwind', 'shadcn', 'json'] as const;
export type Format = (typeof FORMATS)[number];

export type FormatInfo = {
  label: string;
  file: string;
  mime: string;
  /** Short "where does this go" line shown above the output. */
  howTo: string;
};

export const FORMAT_INFO: Record<Format, FormatInfo> = {
  prompt: {
    label: 'AI prompt',
    file: 'carmine-prompt.md',
    mime: 'text/markdown',
    howTo: 'Paste into Claude, ChatGPT, Cursor or v0 before asking for UI. It carries the colour, type, shape and motion tokens, how to use them, chart colours and the contrast results.',
  },
  css: {
    label: 'CSS',
    file: 'carmine.css',
    mime: 'text/css',
    howTo: 'Custom properties for type, shape, motion, light and dark, chart colours included. Toggle with data-theme="dark" on <html>.',
  },
  tailwind: {
    label: 'Tailwind',
    file: 'carmine-tailwind.css',
    mime: 'text/css',
    howTo: 'Tailwind v4: the variables plus @theme blocks, so bg-primary-solid, font-display, text-2xl, rounded-lg, ease-standard and fill-cat-1 work.',
  },
  shadcn: {
    label: 'shadcn',
    file: 'carmine-shadcn.css',
    mime: 'text/css',
    howTo: 'shadcn/ui variables for :root and .dark — chart-1…5 are the categorical chart colours, fonts go in @theme inline. Paste over globals.css.',
  },
  json: {
    label: 'JSON',
    file: 'carmine.tokens.json',
    mime: 'application/json',
    howTo: 'W3C design-tokens JSON (hex values, OKLCH in $extensions) for Style Dictionary, Figma plugins and the like.',
  },
};

const ROLE_LABELS = [
  ['text', 'Text'],
  ['background', 'Background'],
  ['primary', 'Primary'],
  ['secondary', 'Secondary'],
  ['accent', 'Accent'],
  ['success', 'Success'],
  ['warning', 'Warning'],
  ['error', 'Error'],
  ['info', 'Info'],
] as const;

const hexOf = (t: Tokens, k: keyof Tokens) => oklchToHex(t[k]);

// ---------- web ----------

function dataVars(d: DataPalette): string[] {
  return [
    ...d.categorical.map((h, i) => `  --c-cat-${i + 1}: ${h};`),
    ...d.sequential.map((h, i) => `  --c-seq-${i + 1}: ${h};`),
    ...d.diverging.map((h, i) => `  --c-div-${i + 1}: ${h};`),
  ];
}

function block(selector: string, tokens: Tokens, data: DataPalette, hexComments: boolean): string {
  const width = Math.max(...TOKEN_KEYS.map((k) => k.length)) + 4;
  const lines = TOKEN_KEYS.map((k) => {
    const decl = `  --c-${k}:`.padEnd(width + 3);
    const note = hexComments ? ` /* ${hexOf(tokens, k)} */` : '';
    return `${decl} ${cssOklch(tokens[k])};${note}`;
  });
  return `${selector} {\n${lines.join('\n')}\n\n  /* charts: categorical (in order), sequential, diverging */\n${dataVars(data).join('\n')}\n}`;
}

// ---------- type ----------

const rem = (px: number) => `${Math.round((px / 16) * 10000) / 10000}rem`;
/** The templates' headings sit at −0.02em; the type's tracking is an offset from that. */
const headingTracking = (t: TypeInput) => `${Math.round((-0.02 + t.track / 1000) * 1000) / 1000}em`;
const fontsOf = (t: TypeInput) => [fontById(t.display), fontById(t.body), fontById(t.mono)];

export function fontLink(t: TypeInput): string {
  return `<link rel="stylesheet" href="${fontsHref(fontsOf(t))}" />`;
}

function typeBlock(t: TypeInput): string {
  const lines = [
    `  --font-display: ${fontStack(fontById(t.display))};`,
    `  --font-body: ${fontStack(fontById(t.body))};`,
    `  --font-mono: ${fontStack(fontById(t.mono))};`,
    '',
    `  /* scale: ${t.base}px × ${t.ratio} */`,
    ...scale(t).map((s) => `  --text-${s.name}: ${rem(s.px)};`),
    '',
    `  --leading-body: ${t.leading};`,
    `  --leading-heading: 1.1;`,
    `  --weight-heading: ${headingWeight(t)};`,
    `  --tracking-heading: ${headingTracking(t)};`,
  ];
  return `/* Fonts: ${fontLink(t)} */\n:root {\n${lines.join('\n')}\n}`;
}

// ---------- shape ----------

function shapeBlock(s: ShapeInput): string {
  const t = shapeTokens(s);
  const lines = [
    ...Object.entries(t.radius).map(([k, v]) => `  --radius-${k}: ${v};`),
    '',
    `  /* 4px grid × density ${s.density} */`,
    ...t.space.map((x) => `  --space-${x.name}: ${x.px}px;`),
    '',
    `  --control-height: ${t.controlHeight}px;`,
    `  --border-width: ${t.border};`,
    `  --shadow-card: ${t.shadow};`,
  ];
  return `:root {\n${lines.join('\n')}\n}`;
}

function motionBlock(m: MotionInput): string {
  const x = motionTokens(m);
  return [
    ':root {',
    ...Object.entries(x.duration).map(([k, v]) => `  --duration-${k}: ${v};`),
    `  --ease-standard: ${x.ease.standard};`,
    `  --ease-exit: ${x.ease.exit};`,
    '}',
    '@media (prefers-reduced-motion: reduce) {',
    '  :root {',
    ...Object.keys(x.duration).map((k) => `    --duration-${k}: 0ms;`),
    '  }',
    '}',
  ].join('\n');
}

export function toCss(p: Palette, hexComments = true, type?: TypeInput, shape?: ShapeInput, motion?: MotionInput): string {
  return [
    `/* Carmine palette · light is the default, dark under [data-theme="dark"] */`,
    ...(type ? [typeBlock(type)] : []),
    ...(shape ? [shapeBlock(shape)] : []),
    ...(motion ? [motionBlock(motion)] : []),
    block(':root', p.light, p.data.light, hexComments),
    block('[data-theme="dark"]', p.dark, p.data.dark, hexComments),
  ].join('\n\n');
}

export function toTailwind(p: Palette, t: TypeInput = DEFAULT_TYPE, s: ShapeInput = DEFAULT_SHAPE, m: MotionInput = DEFAULT_MOTION): string {
  const names = [
    ...TOKEN_KEYS,
    ...p.data.light.categorical.map((_, i) => `cat-${i + 1}`),
    ...p.data.light.sequential.map((_, i) => `seq-${i + 1}`),
    ...p.data.light.diverging.map((_, i) => `div-${i + 1}`),
  ];
  return [
    '@import "tailwindcss";',
    '@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));',
    '',
    toCss(p, false, undefined, s, m),
    '',
    '/* Utilities: bg-bg, text-fg, bg-primary-solid, text-primary-fg, border-border, fill-cat-1 … */',
    `@theme inline {\n${names.map((n) => `  --color-${n}: var(--c-${n});`).join('\n')}\n}`,
    '',
    `/* Fonts: ${fontLink(t)}\n   Utilities: font-display, font-sans, font-mono, text-xs … text-4xl */`,
    `@theme {\n${[
      `  --font-display: ${fontStack(fontById(t.display))};`,
      `  --font-sans: ${fontStack(fontById(t.body))};`,
      `  --font-mono: ${fontStack(fontById(t.mono))};`,
      ...scale(t).map((s) => `  --text-${s.name}: ${rem(s.px)};`),
      `  --leading-normal: ${t.leading};`,
      `  --tracking-tight: ${headingTracking(t)};`,
      `  --spacing: ${Math.round(0.25 * s.density * 10000) / 10000}rem;`,
      ...Object.entries(shapeTokens(s).radius).filter(([k]) => k !== 'pill').map(([k, v]) => `  --radius-${k}: ${v};`),
      `  --shadow-card: ${shapeTokens(s).shadow};`,
      `  --ease-standard: ${motionTokens(m).ease.standard};`,
      `  --ease-exit: ${motionTokens(m).ease.exit};`,
      `  --default-transition-duration: var(--duration-base);`,
      `  --default-transition-timing-function: var(--ease-standard);`,
    ].join('\n')}\n}`,
  ].join('\n');
}

export function toJson(p: Palette, t: TypeInput = DEFAULT_TYPE, s: ShapeInput = DEFAULT_SHAPE, m: MotionInput = DEFAULT_MOTION): string {
  const color = (hex: string, oklch?: string) => ({ $type: 'color', $value: hex, ...(oklch ? { $extensions: { oklch } } : {}) });
  const group = (t: Tokens) => Object.fromEntries(TOKEN_KEYS.map((k) => [k, color(hexOf(t, k), cssOklch(t[k]))]));
  const chart = (d: DataPalette) => ({
    categorical: Object.fromEntries(d.categorical.map((h, i) => [String(i + 1), color(h)])),
    sequential: Object.fromEntries(d.sequential.map((h, i) => [String(i + 1), color(h)])),
    diverging: Object.fromEntries(d.diverging.map((h, i) => [String(i + 1), color(h)])),
  });
  return JSON.stringify(
    {
      $description: 'Carmine palette (W3C design tokens format)',
      roles: {
        light: Object.fromEntries(ROLE_LABELS.map(([k]) => [k, color(p.roles.light[k])])),
        dark: Object.fromEntries(ROLE_LABELS.map(([k]) => [k, color(p.roles.dark[k])])),
      },
      light: { ...group(p.light), chart: chart(p.data.light) },
      dark: { ...group(p.dark), chart: chart(p.data.dark) },
      typography: {
        fontFamily: Object.fromEntries(
          (['display', 'body', 'mono'] as const).map((k) => [k, { $type: 'fontFamily', $value: fontStack(fontById(t[k])).split(', ').map((x) => x.replaceAll("'", '')) }]),
        ),
        fontSize: Object.fromEntries(scale(t).map((s) => [s.name, { $type: 'dimension', $value: rem(s.px) }])),
        headingWeight: { $type: 'fontWeight', $value: headingWeight(t) },
        headingTracking: { $type: 'dimension', $value: headingTracking(t) },
        bodyLineHeight: { $type: 'number', $value: t.leading },
        $extensions: { carmine: { base: t.base, ratio: t.ratio, stylesheet: fontsHref(fontsOf(t)) } },
      },
      shape: (() => {
        const x = shapeTokens(s);
        return {
          radius: Object.fromEntries(Object.entries(x.radius).map(([k, v]) => [k, { $type: 'dimension', $value: v }])),
          space: Object.fromEntries(x.space.map((v) => [v.name, { $type: 'dimension', $value: `${v.px}px` }])),
          borderWidth: { $type: 'dimension', $value: x.border },
          controlHeight: { $type: 'dimension', $value: `${x.controlHeight}px` },
          shadowCard: { $type: 'shadow', $value: x.shadow },
        };
      })(),
      motion: (() => {
        const d = durations(m);
        const bezier = (css: string) => (css === 'linear' ? [0, 0, 1, 1] : css.slice(13, -1).split(',').map(Number));
        const x = motionTokens(m);
        return {
          duration: Object.fromEntries(Object.entries(d).map(([k, v]) => [k, { $type: 'duration', $value: `${v}ms` }])),
          easing: {
            standard: { $type: 'cubicBezier', $value: bezier(x.ease.standard) },
            exit: { $type: 'cubicBezier', $value: bezier(x.ease.exit) },
          },
        };
      })(),
    },
    null,
    2,
  );
}

// shadcn/ui reads these names; values map onto Carmine's tokens.
const SHADCN: [string, keyof Tokens][] = [
  ['background', 'bg'],
  ['foreground', 'fg'],
  ['card', 'surface'],
  ['card-foreground', 'fg'],
  ['popover', 'raised'],
  ['popover-foreground', 'fg'],
  ['primary', 'primary-solid'],
  ['primary-foreground', 'primary-fg'],
  ['secondary', 'secondary-solid'],
  ['secondary-foreground', 'secondary-fg'],
  ['muted', 'surface'],
  ['muted-foreground', 'muted'],
  ['accent', 'accent-solid'],
  ['accent-foreground', 'accent-fg'],
  ['destructive', 'error'],
  ['border', 'border'],
  ['input', 'border-strong'],
  ['ring', 'ring'],
];

export function toShadcn(p: Palette, t: TypeInput = DEFAULT_TYPE, s: ShapeInput = DEFAULT_SHAPE, m: MotionInput = DEFAULT_MOTION): string {
  const body = (t: Tokens, d: DataPalette) =>
    [
      ...SHADCN.map(([name, key]) => `  --${name}: ${cssOklch(t[key])};`),
      ...d.categorical.slice(0, 5).map((h, i) => `  --chart-${i + 1}: ${h};`),
    ].join('\n');
  return [
    '/* Carmine palette for shadcn/ui (Tailwind v4). Replace the :root and .dark blocks in globals.css. */',
    `:root {\n  --radius: ${s.pill ? '999px' : `${Math.round((s.radius / 14) * 0.625 * 1000) / 1000}rem`};\n${body(p.light, p.data.light)}\n}`,
    `.dark {\n${body(p.dark, p.data.dark)}\n}`,
    `/* Fonts: ${fontLink(t)} */\n@theme inline {\n  --font-sans: ${fontStack(fontById(t.body))};\n  --font-serif: ${fontStack(fontById(t.display))};\n  --font-mono: ${fontStack(fontById(t.mono))};\n}`,
    `/* Motion */\n${motionBlock(m)}\n@theme inline {\n  --default-transition-duration: var(--duration-base);\n  --default-transition-timing-function: var(--ease-standard);\n}`,
  ].join('\n\n');
}

// ---------- AI prompt ----------

function contrastTable(p: Palette): string {
  const light = runChecks(p.light);
  const dark = runChecks(p.dark);
  const cell = (r: (typeof light)[number]) => `${round(r.ratio, 1)}:1 · Lc ${Math.round(Math.abs(r.lc))}${r.pass ? '' : ' ⚠'}`;
  const rows = light.map((r, i) => `| ${r.label} | \`${r.fg}\` on \`${r.bg}\` | ${cell(r)} | ${cell(dark[i])} |`);
  return ['| Pair | Tokens | Light | Dark |', '| --- | --- | --- | --- |', ...rows].join('\n');
}

function chartTable(p: Palette): string {
  const row = (label: string, a: string[], b: string[]) => `| ${label} | ${a.join(' ')} | ${b.join(' ')} |`;
  return [
    '| Scale | Light | Dark |',
    '| --- | --- | --- |',
    row('Categorical (series 1 → 8)', p.data.light.categorical, p.data.dark.categorical),
    row('Sequential (low → high)', p.data.light.sequential, p.data.dark.sequential),
    row('Diverging (negative → neutral → positive)', p.data.light.diverging, p.data.dark.diverging),
  ].join('\n');
}

const pigmentTable = (p: Palette) =>
  ['| Role | Light | Dark |', '| --- | --- | --- |', ...ROLE_LABELS.map(([k, label]) => `| ${label} | ${p.roles.light[k]} | ${p.roles.dark[k]} |`)].join('\n');

const CHART_RULES = `- Categorical colours are assigned to series in the order listed, and stay with their series when filters change. More than eight series: fold the rest into "Other".
- Magnitude (heatmaps, choropleths, conditional formatting) uses the sequential scale; values around a baseline or target use the diverging scale, grey in the middle.
- Success / warning / error mean status only — never "series 4" — and always come with an icon or label.
- Never use two y-axes. Two measures of different scale get two charts.
- Thin bars with a small gap between them, 2px lines, hairline grid. Labels, values and legends use the text colours, not the series colour.
- A legend whenever there are two or more series; label the one series that matters directly.`;

function typeSection(t: TypeInput): string {
  const ratio = RATIOS.find((r) => r.value === t.ratio)?.label.toLowerCase();
  const pairing = pairingOf(t);
  return `## Typography

${pairing ? `Pairing: ${pairing.name}. ` : ''}Load the fonts in \`<head>\`:

\`\`\`html
${fontLink(t)}
\`\`\`

| Role | Family | Token | Used for |
| --- | --- | --- | --- |
| Headings | ${fontById(t.display).family} | \`--font-display\` | h1–h4, hero lines, big numbers in stat cards |
| Body | ${fontById(t.body).family} | \`--font-body\` | paragraphs, UI labels, buttons, inputs, tables |
| Code | ${fontById(t.mono).family} | \`--font-mono\` | code, keyboard keys, IDs and hashes |

Scale: ${t.base}px body, ratio ${t.ratio}${ratio ? ` (${ratio})` : ''}.

| Token | Size | Typical use |
| --- | --- | --- |
${scale(t)
  .map((s) => `| \`--text-${s.name}\` | ${rem(s.px)} (${Math.round(s.px)}px) | ${SCALE_USE[s.name]} |`)
  .join('\n')}

1. Only these three families, and only sizes from the scale — no in-between values.
2. Headings: \`--font-display\`, weight ${headingWeight(t)}, tracking ${headingTracking(t)}, line height 1.1; balance their wrapping (\`text-wrap: balance\`).
3. Body: line height ${t.leading}, lines 60–75 characters wide (\`max-width: 68ch\`).
4. Tabular numbers (\`font-variant-numeric: tabular-nums\`) wherever figures line up in columns.
5. Weight and size carry hierarchy; don't add colour to do the same job.${typeWatch(t)}`;
}

/** What to do about each type check that didn't pass, so the brief carries the caveat. */
const TYPE_ADVICE: Record<string, string> = {
  size: 'Body text is under 15px: keep long reading at `--text-base` or larger and use smaller steps only for labels.',
  leading: 'Body line height is outside 1.4–1.8: paragraphs need at least 1.5 (WCAG 1.4.12).',
  'body-face': 'The body family is a headline cut: use it for short UI text, and set long reading in a calmer text face.',
  hierarchy: 'Headings and body share one family with little weight difference: lean on size and spacing to separate them.',
  hero: 'The largest step is big for phones: below 640px, cap hero lines at `--text-3xl`.',
};

function typeWatch(t: TypeInput): string {
  const notes = checkType(t)
    .filter((c) => c.grade !== 'pass')
    .map((c) => `- ${c.label} (${c.value}, ${c.grade === 'fail' ? 'fails' : 'borderline'}): ${TYPE_ADVICE[c.id]}`);
  return notes.length ? `\n\nWatch:\n\n${notes.join('\n')}` : '';
}

const SCALE_USE: Record<string, string> = {
  xs: 'captions, badges, table footnotes',
  sm: 'labels, buttons, secondary text',
  base: 'body text',
  lg: 'lead paragraphs, card titles',
  xl: 'h4, section labels',
  '2xl': 'h3',
  '3xl': 'h2',
  '4xl': 'h1, hero',
};

function shapeSection(s: ShapeInput): string {
  const x = shapeTokens(s);
  const preset = shapePresetOf(s);
  const shadowRule =
    s.shadow === 'none'
      ? 'Surfaces are flat: separate them with `--border-width` outlines and the surface colours, no shadows.'
      : s.shadow === 'hard'
        ? 'Cards and popovers take `--shadow-card`, a hard offset shadow in the text colour; pair it with solid outlines.'
        : 'Cards, menus and popovers take `--shadow-card`; nothing else casts a shadow.';
  return `## Shape

${preset ? `Preset: ${preset.name}. ` : ''}Radius ${s.radius}px on cards, density ${Math.round(s.density * 100)}%, ${s.border}px borders, ${s.shadow === 'none' ? 'flat' : s.shadow} elevation.

| Token | Value | Use |
| --- | --- | --- |
| \`--radius-sm\` | ${x.radius.sm} | badges, tags, checkboxes |
| \`--radius-md\` | ${x.radius.md} | buttons, inputs, selects |
| \`--radius-lg\` | ${x.radius.lg} | cards, panels, menus |
| \`--radius-xl\` | ${x.radius.xl} | dialogs, hero media |
| \`--control-height\` | ${x.controlHeight}px | buttons and inputs (small: 80%) |
| \`--space-1…16\` | ${x.space.map((v) => v.px).join(' / ')}px | padding and gaps, on the 4px grid |

1. Spacing comes only from \`--space-*\`; radius only from \`--radius-*\`.${s.pill ? '\n2. Buttons, inputs and badges are fully rounded (pills); cards keep `--radius-lg`.' : ''}
${s.pill ? '3' : '2'}. ${shadowRule}
${s.pill ? '4' : '3'}. Nested corners shrink: an element inside a padded card uses a radius no larger than the card's minus the padding.`;
}

function motionSection(m: MotionInput): string {
  const preset = motionPresetOf(m);
  const x = motionTokens(m);
  if (m.duration === 0)
    return `## Motion

${preset ? `Preset: ${preset.name}. ` : ''}No motion: state changes are instant. Don't add transitions or animations; \`--duration-*\` are all 0ms so anything already using them stays still.`;
  return `## Motion

${preset ? `Preset: ${preset.name}. ` : ''}${EASINGS.find((e) => e.id === m.easing)?.name} easing, ${m.duration}ms base.

| Token | Value | Use |
| --- | --- | --- |
| \`--duration-fast\` | ${x.duration.fast} | hover and press feedback, colour changes, toggles |
| \`--duration-base\` | ${x.duration.base} | menus, tooltips, tabs, small panels appearing |
| \`--duration-slow\` | ${x.duration.slow} | dialogs, drawers, page-level transitions |
| \`--ease-standard\` | \`${x.ease.standard}\` | anything entering or changing in place |
| \`--ease-exit\` | \`${x.ease.exit}\` | anything leaving the screen |

1. Every transition and animation takes its duration and easing from these tokens — no literal \`ms\` or \`ease\` values.
2. Animate only \`opacity\`, \`transform\`, colours and shadows; never width, height, top or left.
3. Exits are faster than entrances: use \`--duration-fast\` with \`--ease-exit\`.
4. Honour \`prefers-reduced-motion\`: the tokens drop to 0ms there, so nothing may animate with hard-coded timings.${m.easing === 'bouncy' ? '\n5. The overshoot curve suits small things (toggles, badges, buttons); move large panels with a plain ease-out instead.' : ''}`;
}

export function toPrompt(p: Palette, t: TypeInput = DEFAULT_TYPE, s: ShapeInput = DEFAULT_SHAPE, m: MotionInput = DEFAULT_MOTION): string {
  const failing = [...runChecks(p.light), ...runChecks(p.dark)].filter((r) => !r.pass).length;
  const style = styleOf(p.roles.light, t, s, m);
  return `# Design system: ${style ? `${style.name} — ` : ''}${colorName(p.roles.light.primary)}

You're helping me build UI for my project. Take every colour, type, shape and motion decision from the system below — it's an OKLCH palette from Carmine, with each text and UI pair verified against WCAG 2 and APCA, chart colours checked for colour-blind separation, and a type scale, shape and motion to match.${style ? ` It starts from Carmine's ${style.name} style: ${style.mood}` : ''}

## Pigments

${pigmentTable(p)}

## Tokens

Add these custom properties to the global stylesheet. Light is the default; dark applies when \`<html>\` has \`data-theme="dark"\`.

\`\`\`css
${toCss(p, false, t, s, m)}
\`\`\`

${typeSection(t)}

${shapeSection(s)}

${motionSection(m)}

## Where each token goes

| Use | Token |
| --- | --- |
| Page canvas | \`--c-bg\` |
| Cards, panels, table headers | \`--c-surface\` |
| Menus, popovers | \`--c-raised\` |
| Body text and headings | \`--c-fg\` |
| Captions, metadata, placeholders | \`--c-muted\` |
| Dividers, card outlines | \`--c-border\` |
| Input and checkbox outlines | \`--c-border-strong\` |
| Focus outline (2px, offset 2px) | \`--c-ring\` |
| Main button | \`--c-primary-solid\`, label \`--c-primary-fg\`, hover \`--c-primary-hover\`, pressed \`--c-primary-pressed\` |
| Links, inline emphasis | \`--c-primary-text\` |
| Secondary button, tags | \`--c-secondary-solid\` + \`--c-secondary-fg\`; hover / pressed \`--c-secondary-hover\` / \`--c-secondary-pressed\` |
| Ghost buttons, rows, menu items | hover \`--c-hover\`, pressed \`--c-pressed\` |
| Selected row, current nav item, chosen option | \`--c-selected\` with \`--c-selected-fg\` |
| Disabled controls | \`--c-disabled\` with \`--c-disabled-fg\`, no border, \`cursor: not-allowed\` |
| Invalid input outline | \`--c-error-border\`, message in \`--c-error\` |
| Highlights, badges | \`--c-accent-solid\` + \`--c-accent-fg\`; as text \`--c-accent-text\` |
| Charts | \`--c-cat-1…8\` for series, \`--c-seq-1…7\` for magnitude, \`--c-div-1…7\` around a baseline |
| Status text and icons | \`--c-success\` / \`--c-warning\` / \`--c-error\` / \`--c-info\` on the matching \`-soft\` background |

## Constraints

1. No colour, font, radius, spacing or timing literals in components — they all go through a token.
2. Neutrals carry most of each screen. Keep colour to about a third of it and the accent to roughly a tenth.
3. One primary button per view; everything else is secondary or a plain link.
4. Respect \`prefers-color-scheme\` until the user picks a theme, then store their choice.
5. Only pair foregrounds and backgrounds the way the contrast table does — those are the verified ones.
6. Every interactive element has all of its states: rest, hover, pressed, focus-visible (2px \`--c-ring\` outline, offset 2px), disabled; inputs also invalid. Hover and pressed never change size or layout.

## Charts

${chartTable(p)}

${CHART_RULES}

## Verified contrast (WCAG 2 ratio · APCA Lc)

${contrastTable(p)}
${failing ? `\n⚠ ${failing} pair(s) miss their target. Avoid them for small text, or use the \`-text\` / \`-solid\` variant instead.\n` : ''}`;
}

// ---------- dispatch ----------

export function exportPalette(
  p: Palette,
  format: Format,
  t: TypeInput = DEFAULT_TYPE,
  s: ShapeInput = DEFAULT_SHAPE,
  m: MotionInput = DEFAULT_MOTION,
): string {
  switch (format) {
    case 'prompt':
      return toPrompt(p, t, s, m);
    case 'css':
      return toCss(p, true, t, s, m);
    case 'tailwind':
      return toTailwind(p, t, s, m);
    case 'shadcn':
      return toShadcn(p, t, s, m);
    case 'json':
      return toJson(p, t, s, m);
  }
}
