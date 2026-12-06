// Palette model: a light and a dark set of five roles -> per-scheme design tokens -> contrast report.

import {
  apcaLc,
  clamp,
  ensureContrast,
  hexToOklch,
  mix,
  oklchToHex,
  settle,
  toGamut,
  wcagRatio,
  type ContrastTarget,
  type Oklch,
} from './color.ts';
import { buildDataPalette, type DataPalette } from './dataviz.ts';

// ---------- roles ----------

export const FIVE = ['text', 'background', 'primary', 'secondary', 'accent'] as const;
export type FiveKey = (typeof FIVE)[number];
export type Five = Record<FiveKey, string>;

export const STATUS_KEYS = ['success', 'warning', 'error', 'info'] as const;
export type StatusKey = (typeof STATUS_KEYS)[number];
export type Status = Record<StatusKey, string>;

export const ROLE_KEYS = [...FIVE, ...STATUS_KEYS] as const;
export type RoleKey = FiveKey | StatusKey;
export type Roles = Five & Status;

export type Scheme = 'light' | 'dark';

/**
 * Which roles the user owns. Everything else is derived.
 * - single: only primary; text, background, secondary and accent follow from it.
 * - secondary / accent: off means "derive it from primary with the harmony rule".
 * - status: success / warning / error / info are set by hand.
 */
export type Flags = { single: boolean; secondary: boolean; accent: boolean; status: boolean };

/** The four named presets of `Flags`, shown as Single / Pair / Trio / Full set. */
export const SCHEMES = ['single', 'pair', 'trio', 'full'] as const;
export type SchemeName = (typeof SCHEMES)[number];
export const SCHEME_FLAGS: Record<SchemeName, Flags> = {
  single: { single: true, secondary: false, accent: false, status: false },
  pair: { single: false, secondary: false, accent: true, status: false },
  trio: { single: false, secondary: true, accent: true, status: false },
  full: { single: false, secondary: true, accent: true, status: true },
};

export function schemeOf(f: Flags): SchemeName | null {
  return SCHEMES.find((s) => FLAG_KEYS.every((k) => SCHEME_FLAGS[s][k] === f[k])) ?? null;
}
const FLAG_KEYS = ['single', 'secondary', 'accent', 'status'] as const;

export function ownsRole(flags: Flags, role: RoleKey): boolean {
  if ((STATUS_KEYS as readonly string[]).includes(role)) return flags.status;
  if (role === 'primary') return true;
  if (flags.single) return false;
  if (role === 'secondary') return flags.secondary;
  if (role === 'accent') return flags.accent;
  return true; // text, background
}

export const HARMONIES = ['analogous', 'complementary', 'split', 'triadic', 'monochrome'] as const;
export type Harmony = (typeof HARMONIES)[number];
export type HarmonyChoice = Harmony | 'auto';

export type PaletteInput = {
  flags: Flags;
  light: Five;
  dark: Five;
  status: Status;
  harmony: Harmony;
  /** Chroma of derived neutrals in One-colour mode, 0–0.03. */
  tint: number;
};

export const DEFAULT_STATUS: Status = {
  success: oklchToHex({ l: 0.62, c: 0.15, h: 150 }),
  warning: oklchToHex({ l: 0.72, c: 0.15, h: 75 }),
  error: oklchToHex({ l: 0.58, c: 0.19, h: 27 }),
  info: oklchToHex({ l: 0.6, c: 0.13, h: 245 }),
};

// ---------- harmony ----------

type Rule = (p: Oklch) => Oklch;
const HARMONY_RULES: Record<Harmony, { secondary: Rule; accent: Rule }> = {
  analogous: {
    secondary: (p) => ({ l: p.l - 0.1, c: p.c * 0.95, h: p.h - 12 }),
    accent: (p) => ({ l: clamp(p.l - 0.02, 0.5, 0.68), c: Math.max(p.c, 0.15), h: p.h - 40 }),
  },
  complementary: {
    secondary: (p) => ({ l: p.l - 0.13, c: p.c * 0.9, h: p.h }),
    accent: (p) => ({ l: 0.62, c: Math.max(p.c, 0.13), h: p.h + 180 }),
  },
  split: {
    secondary: (p) => ({ l: clamp(p.l - 0.08, 0.35, 0.6), c: p.c * 0.8, h: p.h + 150 }),
    accent: (p) => ({ l: 0.63, c: Math.max(p.c, 0.14), h: p.h + 210 }),
  },
  triadic: {
    secondary: (p) => ({ l: clamp(p.l - 0.05, 0.4, 0.58), c: p.c * 0.85, h: p.h + 120 }),
    accent: (p) => ({ l: 0.64, c: Math.max(p.c, 0.14), h: p.h + 240 }),
  },
  monochrome: {
    secondary: (p) => ({ l: p.l - 0.17, c: p.c * 0.8, h: p.h }),
    accent: (p) => ({ l: clamp(p.l + 0.15, 0, 0.86), c: p.c * 0.7, h: p.h + 8 }),
  },
};

export function deriveRole(role: 'secondary' | 'accent', primary: string, harmony: Harmony): string {
  return oklchToHex(HARMONY_RULES[harmony][role](hexToOklch(primary)));
}

// ---------- light <-> dark ----------

/** Translate one light-scheme role into its dark-scheme counterpart (and back). */
export function convertRole(role: FiveKey, hex: string, to: Scheme, background?: string): string {
  const c = hexToOklch(hex);
  const bg = background ? hexToOklch(background) : c;
  if (role === 'background') {
    return oklchToHex(to === 'dark' ? { l: 0.18, c: Math.min(c.c, 0.02), h: c.h } : { l: 0.977, c: Math.min(c.c, 0.02), h: c.h });
  }
  if (role === 'text') {
    return oklchToHex(
      to === 'dark'
        ? { l: 0.945, c: Math.min(Math.max(bg.c * 1.6, 0.004), 0.02), h: bg.h }
        : { l: 0.21, c: Math.min(c.c, 0.02), h: c.h },
    );
  }
  // Brand colours: lift on dark so they still read, settle back down on light.
  return oklchToHex(
    to === 'dark'
      ? { l: clamp(c.l + 0.07, 0.62, 0.82), c: c.c * 0.95, h: c.h }
      : { l: clamp(c.l - 0.07, 0.42, 0.68), c: c.c, h: c.h },
  );
}

export function convertFive(five: Five, to: Scheme): Five {
  return Object.fromEntries(FIVE.map((k) => [k, convertRole(k, five[k], to, five.background)])) as Five;
}

/** Build a light + dark pair from one set of five, whichever scheme its background belongs to. */
export function pairFromFive(five: Five): { light: Five; dark: Five } {
  return hexToOklch(five.background).l < 0.5
    ? { light: convertFive(five, 'light'), dark: { ...five } }
    : { light: { ...five }, dark: convertFive(five, 'dark') };
}

// ---------- input -> full roles per scheme ----------

export function resolveRoles(input: PaletteInput, scheme: Scheme): Roles {
  const { flags, harmony, tint } = input;
  const set = { ...input[scheme] };
  const own = (r: RoleKey) => ownsRole(flags, r);

  for (const role of ['secondary', 'accent'] as const) {
    if (own(role)) continue;
    const light = deriveRole(role, input.light.primary, harmony);
    set[role] = scheme === 'light' ? light : convertRole(role, light, 'dark');
  }
  if (!own('background') || !own('text')) {
    const h = hexToOklch(set.primary).h;
    const dark = scheme === 'dark';
    if (!own('background')) set.background = oklchToHex({ l: dark ? 0.18 : 0.977, c: dark ? Math.min(tint, 0.02) : tint, h });
    if (!own('text')) set.text = oklchToHex({ l: dark ? 0.945 : 0.216, c: Math.min(tint, 0.02), h });
  }
  return { ...set, ...(flags.status ? input.status : DEFAULT_STATUS) };
}

// ---------- roles -> tokens ----------

export const TOKEN_KEYS = [
  'bg', 'surface', 'raised', 'fg', 'muted', 'border', 'border-strong', 'ring',
  'hover', 'pressed', 'selected', 'selected-fg', 'disabled', 'disabled-fg',
  'primary', 'primary-solid', 'primary-fg', 'primary-hover', 'primary-pressed', 'primary-text',
  'secondary', 'secondary-solid', 'secondary-fg', 'secondary-hover', 'secondary-pressed', 'secondary-text',
  'accent', 'accent-solid', 'accent-fg', 'accent-hover', 'accent-pressed', 'accent-text',
  'success', 'success-soft', 'warning', 'warning-soft', 'error', 'error-soft', 'error-border', 'info', 'info-soft',
] as const;
export type TokenKey = (typeof TOKEN_KEYS)[number];
export type Tokens = Record<TokenKey, Oklch>;

/** Small text and button labels: WCAG AA plus APCA Lc 60 (the APCA floor for content text). */
const TEXT: ContrastTarget = { wcag: 4.5, apca: 60 };
const LABEL: ContrastTarget = { ...TEXT, as: 'background' };
/** Non-text UI (input outlines, focus rings): WCAG 1.4.11 plus APCA Lc 30. */
const UI: ContrastTarget = { wcag: 3, apca: 30 };

function brandTokens(hex: string, bg: Oklch) {
  const raw = hexToOklch(hex);
  const lightInk: Oklch = { l: 0.99, c: 0.006, h: raw.h };
  const darkInk: Oklch = { l: 0.2, c: Math.min(raw.c, 0.03), h: raw.h };
  // Pick the label colour that needs the smaller lightness shift to pass,
  // so the button stays as close to the chosen colour as possible.
  const onLight = ensureContrast(raw, lightInk, LABEL);
  const onDark = ensureContrast(raw, darkInk, LABEL);
  const useLight = Math.abs(onLight.l - raw.l) <= Math.abs(onDark.l - raw.l) + 0.02;
  const solid = useLight ? onLight : onDark;
  const fg = useLight ? lightInk : darkInk;
  // Hover and pressed move away from the label colour, so the label only gets more legible.
  const hover = toGamut({ ...solid, l: solid.l + (useLight ? -0.06 : 0.06) });
  const pressed = toGamut({ ...solid, l: solid.l + (useLight ? -0.11 : 0.11) });
  return { raw, solid, fg, hover, pressed, text: ensureContrast(raw, bg, TEXT) };
}

export function buildTokens(roles: Roles, scheme: Scheme): Tokens {
  let bg = hexToOklch(roles.background);
  let fg = hexToOklch(roles.text);
  // A dark set with a light background (or the reverse) gets a background that fits the scheme.
  if ((scheme === 'dark') !== bg.l < 0.5) {
    bg = hexToOklch(convertRole('background', roles.background, scheme));
    fg = hexToOklch(convertRole('text', roles.text, scheme, oklchToHex(bg)));
  }

  // Elevation: lighter surfaces on dark, slightly darker ones on light.
  const up = bg.l < 0.5 ? 1 : -1;
  const surface = toGamut({ ...bg, l: bg.l + up * 0.035 });
  const raised = toGamut({ ...bg, l: bg.l + up * 0.065 });

  const p = brandTokens(roles.primary, bg);
  const s = brandTokens(roles.secondary, bg);
  const a = brandTokens(roles.accent, bg);

  const status = (hex: string) => {
    const soft = mix(bg, hexToOklch(hex), bg.l < 0.5 ? 0.2 : 0.14);
    return [ensureContrast(hexToOklch(hex), soft, TEXT), soft] as const;
  };
  const [success, successSoft] = status(roles.success);
  const [warning, warningSoft] = status(roles.warning);
  const [error, errorSoft] = status(roles.error);
  const [info, infoSoft] = status(roles.info);

  // Interaction states for neutral things (ghost buttons, rows, menu items) and selections.
  const selected = mix(bg, p.raw, bg.l < 0.5 ? 0.22 : 0.13);

  const tokens: Tokens = {
    bg,
    surface,
    raised,
    fg,
    muted: ensureContrast(mix(fg, bg, 0.42), surface, TEXT),
    border: mix(bg, fg, 0.13),
    'border-strong': ensureContrast(mix(bg, fg, 0.3), bg, UI),
    ring: ensureContrast(p.raw, bg, UI),
    hover: mix(bg, fg, 0.06),
    pressed: mix(bg, fg, 0.11),
    selected,
    'selected-fg': ensureContrast(p.text, selected, TEXT),
    // Disabled is exempt from contrast minimums (WCAG 1.4.3) and should read as unavailable.
    disabled: mix(bg, fg, 0.07),
    'disabled-fg': mix(fg, bg, 0.58),
    primary: p.raw,
    'primary-solid': p.solid,
    'primary-fg': p.fg,
    'primary-hover': p.hover,
    'primary-pressed': p.pressed,
    'primary-text': p.text,
    secondary: s.raw,
    'secondary-solid': s.solid,
    'secondary-fg': s.fg,
    'secondary-hover': s.hover,
    'secondary-pressed': s.pressed,
    'secondary-text': s.text,
    accent: a.raw,
    'accent-solid': a.solid,
    'accent-fg': a.fg,
    'accent-hover': a.hover,
    'accent-pressed': a.pressed,
    'accent-text': a.text,
    success,
    'success-soft': successSoft,
    warning,
    'warning-soft': warningSoft,
    error,
    'error-soft': errorSoft,
    'error-border': ensureContrast(error, bg, UI),
    info,
    'info-soft': infoSoft,
  };
  for (const k of TOKEN_KEYS) tokens[k] = settle(tokens[k]);
  return tokens;
}

// ---------- contrast report ----------

export type CheckDef = {
  label: string;
  fg: TokenKey;
  bg: TokenKey;
  min: number;
  minLc: number;
  /** The role the "Fix" button adjusts, when the pair depends directly on a user colour. */
  fix?: FiveKey;
};
export type Grade = 'AAA' | 'AA' | 'AA large' | 'Fail';
export type CheckResult = CheckDef & { ratio: number; lc: number; grade: Grade; pass: boolean };

export const CHECKS: CheckDef[] = [
  { label: 'Body text', fg: 'fg', bg: 'bg', min: 4.5, minLc: 75, fix: 'text' },
  { label: 'Text on cards', fg: 'fg', bg: 'surface', min: 4.5, minLc: 60, fix: 'text' },
  { label: 'Muted text', fg: 'muted', bg: 'bg', min: 4.5, minLc: 60 },
  { label: 'Muted on cards', fg: 'muted', bg: 'surface', min: 4.5, minLc: 60 },
  { label: 'Primary button', fg: 'primary-fg', bg: 'primary-solid', min: 4.5, minLc: 60 },
  { label: 'Secondary button', fg: 'secondary-fg', bg: 'secondary-solid', min: 4.5, minLc: 60 },
  { label: 'Accent button', fg: 'accent-fg', bg: 'accent-solid', min: 4.5, minLc: 60 },
  { label: 'Primary link', fg: 'primary-text', bg: 'bg', min: 4.5, minLc: 60 },
  { label: 'Accent text', fg: 'accent-text', bg: 'bg', min: 4.5, minLc: 60 },
  { label: 'Error message', fg: 'error', bg: 'error-soft', min: 4.5, minLc: 60 },
  { label: 'Selected item', fg: 'selected-fg', bg: 'selected', min: 4.5, minLc: 60 },
  { label: 'Input border', fg: 'border-strong', bg: 'bg', min: 3, minLc: 30 },
  { label: 'Invalid input border', fg: 'error-border', bg: 'bg', min: 3, minLc: 30 },
  { label: 'Focus ring', fg: 'ring', bg: 'bg', min: 3, minLc: 30 },
];

export function runChecks(tokens: Tokens): CheckResult[] {
  return CHECKS.map((check) => {
    const fg = oklchToHex(tokens[check.fg]);
    const bg = oklchToHex(tokens[check.bg]);
    const ratio = wcagRatio(fg, bg);
    const grade: Grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA large' : 'Fail';
    const lc = apcaLc(fg, bg);
    return { ...check, ratio, lc, grade, pass: ratio >= check.min && Math.abs(lc) >= check.minLc };
  });
}

/** Move the text colour until body text reaches AAA / APCA Lc 90 on its background. */
export function fixText(text: string, background: string): string {
  return oklchToHex(ensureContrast(hexToOklch(text), hexToOklch(background), { wcag: 7, apca: 90 }));
}

// ---------- full build ----------

export type Palette = {
  input: PaletteInput;
  roles: Record<Scheme, Roles>;
  light: Tokens;
  dark: Tokens;
  /** Chart colours (categorical / sequential / diverging) per scheme. */
  data: Record<Scheme, DataPalette>;
};

export function buildPalette(input: PaletteInput): Palette {
  const roles = { light: resolveRoles(input, 'light'), dark: resolveRoles(input, 'dark') };
  const light = buildTokens(roles.light, 'light');
  const dark = buildTokens(roles.dark, 'dark');
  return {
    input,
    roles,
    light,
    dark,
    data: {
      light: buildDataPalette(roles.light, oklchToHex(light.surface), 'light'),
      dark: buildDataPalette(roles.dark, oklchToHex(dark.surface), 'dark'),
    },
  };
}

// ---------- randomness ----------

const jitter = (rand: () => number, size: number) => (rand() * 2 - 1) * size;

export function randomPrimary(rand: () => number): string {
  return oklchToHex({ l: 0.5 + rand() * 0.2, c: 0.11 + rand() * 0.1, h: rand() * 360 });
}

export type ShuffleInput = Pick<PaletteInput, 'light' | 'dark' | 'tint'> & {
  locks: Partial<Record<FiveKey, boolean>>;
  harmonyChoice: HarmonyChoice;
};

/**
 * Re-roll every unlocked role. The light set is generated first, the dark set follows from it;
 * locked roles keep both their light and dark values.
 */
export function shuffle(input: ShuffleInput, rand: () => number = Math.random): { light: Five; dark: Five; harmony: Harmony } {
  const harmony =
    input.harmonyChoice === 'auto' ? HARMONIES[Math.floor(rand() * HARMONIES.length)] : input.harmonyChoice;
  const free = (k: FiveKey) => !input.locks[k];
  const light = { ...input.light };

  if (free('primary')) light.primary = randomPrimary(rand);
  for (const k of ['secondary', 'accent'] as const) {
    if (!free(k)) continue;
    const c = HARMONY_RULES[harmony][k](hexToOklch(light.primary));
    light[k] = oklchToHex({ l: c.l + jitter(rand, 0.04), c: c.c, h: c.h + jitter(rand, 10) });
  }
  const h = hexToOklch(light.primary).h + jitter(rand, 25);
  const tint = clamp(input.tint + jitter(rand, 0.006), 0, 0.03);
  if (free('background')) light.background = oklchToHex({ l: 0.965 + rand() * 0.02, c: tint, h });
  if (free('text')) light.text = oklchToHex({ l: 0.18 + rand() * 0.06, c: Math.min(tint * 1.4, 0.03), h });

  const converted = convertFive(light, 'dark');
  const dark = Object.fromEntries(FIVE.map((k) => [k, free(k) ? converted[k] : input.dark[k]])) as Five;
  return { light, dark, harmony };
}
