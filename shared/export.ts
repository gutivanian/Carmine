// Turns a built palette into copy-paste formats: an AI prompt, plain CSS, Tailwind v4, DTCG JSON.

import { colorName, cssOklch, oklchToHex, round } from './color.ts';
import { runChecks, TOKEN_KEYS, type Palette, type Tokens } from './palette.ts';

export const FORMATS = ['prompt', 'css', 'tailwind', 'shadcn', 'json'] as const;
export type Format = (typeof FORMATS)[number];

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

function block(selector: string, tokens: Tokens, hexComments: boolean): string {
  const width = Math.max(...TOKEN_KEYS.map((k) => k.length)) + 4;
  const lines = TOKEN_KEYS.map((k) => {
    const decl = `  --c-${k}:`.padEnd(width + 3);
    const note = hexComments ? ` /* ${oklchToHex(tokens[k])} */` : '';
    return `${decl} ${cssOklch(tokens[k])};${note}`;
  });
  return `${selector} {\n${lines.join('\n')}\n}`;
}

export function toCss(p: Palette, hexComments = true): string {
  return [
    `/* Carmine palette · light is the default, dark under [data-theme="dark"] */`,
    block(':root', p.light, hexComments),
    block('[data-theme="dark"]', p.dark, hexComments),
  ].join('\n\n');
}

export function toTailwind(p: Palette): string {
  const theme = TOKEN_KEYS.map((k) => `  --color-${k}: var(--c-${k});`).join('\n');
  return [
    '@import "tailwindcss";',
    '@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));',
    '',
    toCss(p, false),
    '',
    '/* Utilities: bg-bg, text-fg, bg-primary-solid, text-primary-fg, border-border … */',
    `@theme inline {\n${theme}\n}`,
  ].join('\n');
}

export function toJson(p: Palette): string {
  const group = (t: Tokens) =>
    Object.fromEntries(
      TOKEN_KEYS.map((k) => [
        k,
        { $type: 'color', $value: oklchToHex(t[k]), $extensions: { oklch: cssOklch(t[k]) } },
      ]),
    );
  return JSON.stringify(
    {
      $description: 'Carmine palette (W3C design tokens format)',
      roles: {
        light: Object.fromEntries(ROLE_LABELS.map(([k]) => [k, { $type: 'color', $value: p.roles.light[k] }])),
        dark: Object.fromEntries(ROLE_LABELS.map(([k]) => [k, { $type: 'color', $value: p.roles.dark[k] }])),
      },
      light: group(p.light),
      dark: group(p.dark),
    },
    null,
    2,
  );
}

function contrastTable(p: Palette): string {
  const light = runChecks(p.light);
  const dark = runChecks(p.dark);
  const cell = (r: (typeof light)[number]) =>
    `${round(r.ratio, 1)}:1 · Lc ${Math.round(Math.abs(r.lc))}${r.pass ? '' : ' ⚠'}`;
  const rows = light.map((r, i) => `| ${r.label} | \`${r.fg}\` on \`${r.bg}\` | ${cell(r)} | ${cell(dark[i])} |`);
  return ['| Pair | Tokens | Light | Dark |', '| --- | --- | --- | --- |', ...rows].join('\n');
}

export function toPrompt(p: Palette): string {
  const name = colorName(p.roles.light.primary);
  const swatches = ROLE_LABELS.map(([k, label]) => `| ${label} | ${p.roles.light[k]} | ${p.roles.dark[k]} |`).join('\n');
  const failing = [...runChecks(p.light), ...runChecks(p.dark)].filter((r) => !r.pass).length;

  return `# Colour system: ${name}

You're helping me build UI for my project. Take every colour decision from the system below — it's an OKLCH palette from Carmine, with each text and UI pair verified against WCAG 2 and APCA in both themes.

## Pigments

| Role | Light | Dark |
| --- | --- | --- |
${swatches}

## Tokens

Add these custom properties to the global stylesheet. Light is the default; dark applies when \`<html>\` has \`data-theme="dark"\`.

\`\`\`css
${toCss(p, false)}
\`\`\`

## Where each token goes

| Use | Token |
| --- | --- |
| Page canvas | \`--c-bg\` |
| Cards, panels, table headers | \`--c-surface\` |
| Menus, popovers, hovered rows | \`--c-raised\` |
| Body text and headings | \`--c-fg\` |
| Captions, metadata, placeholders | \`--c-muted\` |
| Dividers, card outlines | \`--c-border\` |
| Input and checkbox outlines | \`--c-border-strong\` |
| Focus outline (2px, offset 2px) | \`--c-ring\` |
| Main button | \`--c-primary-solid\`, label \`--c-primary-fg\`, hover \`--c-primary-hover\` |
| Links, inline emphasis | \`--c-primary-text\` |
| Secondary button, tags | \`--c-secondary-solid\` + \`--c-secondary-fg\` |
| Highlights, badges, one chart series | \`--c-accent-solid\` + \`--c-accent-fg\`; as text \`--c-accent-text\` |
| Illustrations, chart fills | raw \`--c-primary\`, \`--c-secondary\`, \`--c-accent\` (never small text) |
| Status text and icons | \`--c-success\` / \`--c-warning\` / \`--c-error\` / \`--c-info\` on the matching \`-soft\` background |

## Constraints

1. No colour literals in components — hex, rgb and named colours all go through a token.
2. Neutrals carry most of each screen. Keep colour to about a third of it and the accent to roughly a tenth.
3. One primary button per view; everything else is secondary or a plain link.
4. Respect \`prefers-color-scheme\` until the user picks a theme, then store their choice.
5. Only pair foregrounds and backgrounds the way the table above does — those are the verified ones.

## Verified contrast (WCAG 2 ratio · APCA Lc)

${contrastTable(p)}
${failing ? `\n⚠ ${failing} pair(s) miss their target. Avoid them for small text, or use the \`-text\` / \`-solid\` variant instead.\n` : ''}`;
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
  ['chart-1', 'primary'],
  ['chart-2', 'accent'],
  ['chart-3', 'secondary'],
  ['chart-4', 'success'],
  ['chart-5', 'warning'],
];

export function toShadcn(p: Palette): string {
  const body = (t: Tokens) => SHADCN.map(([name, key]) => `  --${name}: ${cssOklch(t[key])};`).join('\n');
  return [
    '/* Carmine palette for shadcn/ui (Tailwind v4). Replace the :root and .dark blocks in globals.css. */',
    `:root {\n  --radius: 0.625rem;\n${body(p.light)}\n}`,
    `.dark {\n${body(p.dark)}\n}`,
  ].join('\n\n');
}

export function exportPalette(p: Palette, format: Format): string {
  switch (format) {
    case 'prompt':
      return toPrompt(p);
    case 'css':
      return toCss(p);
    case 'tailwind':
      return toTailwind(p);
    case 'shadcn':
      return toShadcn(p);
    case 'json':
      return toJson(p);
  }
}
