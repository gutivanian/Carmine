// Type system: three families (headings, body, code) plus a modular scale, heading weight,
// heading tracking and body leading. Fonts come from Google Fonts; every spec below was checked
// against the css2 API, since one bad axis range makes the whole stylesheet request fail.

export const FONT_CATEGORIES = ['sans', 'serif', 'slab', 'display', 'mono'] as const;
export type FontCategory = (typeof FONT_CATEGORIES)[number];

export type Font = {
  id: string;
  family: string;
  category: FontCategory;
  /** css2 axis spec after the family name, e.g. `wght@100..900`. */
  spec: string;
  /** Weights the family can actually render; headings snap to the nearest one. */
  weights: [min: number, max: number];
};

const FALLBACK: Record<FontCategory, string> = {
  sans: 'ui-sans-serif, system-ui, sans-serif',
  serif: 'ui-serif, Georgia, serif',
  slab: 'ui-serif, Georgia, serif',
  display: 'ui-sans-serif, system-ui, sans-serif',
  mono: 'ui-monospace, monospace',
};

const f = (id: string, family: string, category: FontCategory, spec: string, weights: [number, number]): Font => ({
  id,
  family,
  category,
  spec,
  weights,
});

export const FONTS: Font[] = [
  f('geist', 'Geist', 'sans', 'wght@100..900', [100, 900]),
  f('inter', 'Inter', 'sans', 'wght@100..900', [100, 900]),
  f('plex-sans', 'IBM Plex Sans', 'sans', 'wght@100..700', [100, 700]),
  f('dm-sans', 'DM Sans', 'sans', 'wght@100..1000', [100, 1000]),
  f('manrope', 'Manrope', 'sans', 'wght@200..800', [200, 800]),
  f('jakarta', 'Plus Jakarta Sans', 'sans', 'wght@200..800', [200, 800]),
  f('work-sans', 'Work Sans', 'sans', 'wght@100..900', [100, 900]),
  f('space-grotesk', 'Space Grotesk', 'sans', 'wght@300..700', [300, 700]),
  f('outfit', 'Outfit', 'sans', 'wght@100..900', [100, 900]),
  f('source-sans', 'Source Sans 3', 'sans', 'wght@200..900', [200, 900]),
  f('figtree', 'Figtree', 'sans', 'wght@300..900', [300, 900]),
  f('public-sans', 'Public Sans', 'sans', 'wght@100..900', [100, 900]),
  f('sora', 'Sora', 'sans', 'wght@100..800', [100, 800]),
  f('instrument-sans', 'Instrument Sans', 'sans', 'wght@400..700', [400, 700]),
  f('bricolage', 'Bricolage Grotesque', 'sans', 'wght@200..800', [200, 800]),
  f('archivo', 'Archivo', 'sans', 'wght@100..900', [100, 900]),
  f('fraunces', 'Fraunces', 'serif', 'opsz,wght@9..144,100..900', [100, 900]),
  f('playfair', 'Playfair Display', 'serif', 'wght@400..900', [400, 900]),
  f('source-serif', 'Source Serif 4', 'serif', 'wght@200..900', [200, 900]),
  f('newsreader', 'Newsreader', 'serif', 'wght@200..800', [200, 800]),
  f('lora', 'Lora', 'serif', 'wght@400..700', [400, 700]),
  f('crimson', 'Crimson Pro', 'serif', 'wght@200..900', [200, 900]),
  f('garamond', 'EB Garamond', 'serif', 'wght@400..800', [400, 800]),
  f('literata', 'Literata', 'serif', 'wght@200..900', [200, 900]),
  f('instrument-serif', 'Instrument Serif', 'serif', 'wght@400', [400, 400]),
  f('dm-serif', 'DM Serif Display', 'serif', 'wght@400', [400, 400]),
  f('young-serif', 'Young Serif', 'serif', 'wght@400', [400, 400]),
  f('roboto-slab', 'Roboto Slab', 'slab', 'wght@100..900', [100, 900]),
  f('syne', 'Syne', 'display', 'wght@400..800', [400, 800]),
  f('unbounded', 'Unbounded', 'display', 'wght@200..900', [200, 900]),
  f('bebas', 'Bebas Neue', 'display', 'wght@400', [400, 400]),
  f('geist-mono', 'Geist Mono', 'mono', 'wght@100..900', [100, 900]),
  f('jetbrains', 'JetBrains Mono', 'mono', 'wght@100..800', [100, 800]),
  f('plex-mono', 'IBM Plex Mono', 'mono', 'wght@100;200;300;400;500;600;700', [100, 700]),
  f('space-mono', 'Space Mono', 'mono', 'wght@400;700', [400, 700]),
  f('fira-code', 'Fira Code', 'mono', 'wght@300..700', [300, 700]),
  f('dm-mono', 'DM Mono', 'mono', 'wght@300;400;500', [300, 500]),
  f('source-code', 'Source Code Pro', 'mono', 'wght@200..900', [200, 900]),
];

const BY_ID = new Map(FONTS.map((x) => [x.id, x]));
export const fontById = (id: string): Font => BY_ID.get(id) ?? BY_ID.get('geist')!;

export const FONT_ROLES = ['display', 'body', 'mono'] as const;
export type FontRole = (typeof FONT_ROLES)[number];

/** Which families make sense in each slot. */
export function fontsFor(role: FontRole): Font[] {
  if (role === 'mono') return FONTS.filter((x) => x.category === 'mono');
  if (role === 'body') return FONTS.filter((x) => x.category === 'sans' || x.category === 'serif' || x.category === 'slab');
  return FONTS.filter((x) => x.category !== 'mono');
}

export const fontStack = (font: Font) => `'${font.family}', ${FALLBACK[font.category]}`;

export function fontHref(font: Font): string {
  return `https://fonts.googleapis.com/css2?family=${font.family.replaceAll(' ', '+')}:${font.spec}&display=swap`;
}

/** One request for every family in use (for exports; the preview loads them one by one). */
export function fontsHref(fonts: Font[]): string {
  const unique = [...new Map(fonts.map((x) => [x.id, x])).values()];
  return `https://fonts.googleapis.com/css2?${unique.map((x) => `family=${x.family.replaceAll(' ', '+')}:${x.spec}`).join('&')}&display=swap`;
}

// ---------- the type input ----------

export const RATIOS = [
  { value: 1.125, label: 'Major second' },
  { value: 1.2, label: 'Minor third' },
  { value: 1.25, label: 'Major third' },
  { value: 1.333, label: 'Perfect fourth' },
  { value: 1.414, label: 'Augmented fourth' },
  { value: 1.5, label: 'Perfect fifth' },
] as const;

export const LIMITS = {
  base: [13, 19],
  weight: [300, 800],
  leading: [1.3, 1.9],
  /** Heading tracking in thousandths of an em, added to each template's own setting. */
  track: [-40, 40],
} as const;

export type TypeInput = {
  display: string;
  body: string;
  mono: string;
  /** Body size in px. */
  base: number;
  ratio: number;
  /** Heading weight (the templates' 600 maps to this). */
  weight: number;
  /** Body line height. */
  leading: number;
  /** Heading tracking offset, thousandths of an em. */
  track: number;
};

export type Pairing = { id: string; name: string; display: string; body: string; mono: string; weight?: number; track?: number };

export const PAIRINGS: Pairing[] = [
  { id: 'carmine', name: 'Carmine', display: 'fraunces', body: 'geist', mono: 'geist-mono' },
  { id: 'swiss', name: 'Swiss', display: 'inter', body: 'inter', mono: 'jetbrains', weight: 650, track: -5 },
  { id: 'editorial', name: 'Editorial', display: 'playfair', body: 'source-serif', mono: 'plex-mono' },
  { id: 'newsroom', name: 'Newsroom', display: 'newsreader', body: 'public-sans', mono: 'plex-mono', weight: 550 },
  { id: 'studio', name: 'Studio', display: 'space-grotesk', body: 'inter', mono: 'space-mono', weight: 550 },
  { id: 'ledger', name: 'Ledger', display: 'manrope', body: 'manrope', mono: 'jetbrains', weight: 700 },
  { id: 'friendly', name: 'Friendly', display: 'bricolage', body: 'figtree', mono: 'dm-mono', weight: 650 },
  { id: 'literary', name: 'Literary', display: 'garamond', body: 'literata', mono: 'source-code', weight: 500, track: 10 },
  { id: 'launch', name: 'Launch', display: 'jakarta', body: 'dm-sans', mono: 'fira-code', weight: 700 },
  { id: 'poster', name: 'Poster', display: 'bebas', body: 'work-sans', mono: 'space-mono', weight: 400, track: 30 },
  { id: 'gallery', name: 'Gallery', display: 'instrument-serif', body: 'instrument-sans', mono: 'geist-mono', weight: 400, track: 10 },
  { id: 'block', name: 'Block', display: 'unbounded', body: 'archivo', mono: 'jetbrains', weight: 600, track: -10 },
  { id: 'classic', name: 'Classic', display: 'lora', body: 'source-sans', mono: 'source-code' },
  { id: 'engineer', name: 'Engineer', display: 'plex-sans', body: 'plex-sans', mono: 'plex-mono' },
  { id: 'showcase', name: 'Showcase', display: 'dm-serif', body: 'dm-sans', mono: 'dm-mono', weight: 400, track: 10 },
  { id: 'orbit', name: 'Orbit', display: 'sora', body: 'outfit', mono: 'fira-code' },
  { id: 'press', name: 'Press', display: 'roboto-slab', body: 'work-sans', mono: 'source-code', weight: 650 },
  { id: 'avant', name: 'Avant', display: 'syne', body: 'manrope', mono: 'space-mono', weight: 700, track: 0 },
  { id: 'bookshop', name: 'Bookshop', display: 'young-serif', body: 'figtree', mono: 'dm-mono', weight: 400, track: 10 },
];

export const DEFAULT_TYPE: TypeInput = {
  display: 'fraunces',
  body: 'geist',
  mono: 'geist-mono',
  base: 15,
  ratio: 1.25,
  weight: 600,
  leading: 1.6,
  track: 0,
};

export function applyPairing(t: TypeInput, p: Pairing): TypeInput {
  return { ...t, display: p.display, body: p.body, mono: p.mono, weight: p.weight ?? 600, track: p.track ?? 0 };
}

export function pairingOf(t: TypeInput): Pairing | null {
  return PAIRINGS.find((p) => p.display === t.display && p.body === t.body && p.mono === t.mono) ?? null;
}

const clampTo = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v));

/** Bring any partial or hand-edited input back into range. */
export function sanitizeType(v: unknown): TypeInput | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const fam = (k: FontRole) => (typeof o[k] === 'string' && BY_ID.has(o[k] as string) ? (o[k] as string) : DEFAULT_TYPE[k]);
  const num = (k: keyof typeof LIMITS, fallback: number) =>
    typeof o[k] === 'number' && Number.isFinite(o[k]) ? clampTo(o[k] as number, LIMITS[k]) : fallback;
  const ratio = RATIOS.find((r) => r.value === o.ratio)?.value ?? DEFAULT_TYPE.ratio;
  return {
    display: fam('display'),
    body: fam('body'),
    mono: fam('mono'),
    base: Math.round(num('base', DEFAULT_TYPE.base)),
    ratio,
    weight: Math.round(num('weight', DEFAULT_TYPE.weight) / 50) * 50,
    leading: Math.round(num('leading', DEFAULT_TYPE.leading) * 100) / 100,
    track: Math.round(num('track', DEFAULT_TYPE.track) / 5) * 5,
  };
}

export const sameType = (a: TypeInput, b: TypeInput) =>
  (Object.keys(DEFAULT_TYPE) as (keyof TypeInput)[]).every((k) => a[k] === b[k]);

// ---------- scale ----------

export const STEPS = [
  { name: 'xs', step: -2 },
  { name: 'sm', step: -1 },
  { name: 'base', step: 0 },
  { name: 'lg', step: 1 },
  { name: 'xl', step: 2 },
  { name: '2xl', step: 3 },
  { name: '3xl', step: 4 },
  { name: '4xl', step: 5 },
] as const;

export function scale(t: TypeInput): { name: string; px: number }[] {
  return STEPS.map(({ name, step }) => ({ name, px: Math.round(t.base * t.ratio ** step * 10) / 10 }));
}

/** The weight headings actually render at, given what the family ships. */
export function headingWeight(t: TypeInput): number {
  const [lo, hi] = fontById(t.display).weights;
  return clampTo(t.weight, [lo, hi]);
}

/**
 * Custom properties the preview reads. Templates are written against Carmine's defaults
 * (15px body, a 1.25 scale, 600 headings, 1.6 leading), so everything here is a factor or an
 * offset from those: the default type input reproduces the templates exactly.
 */
export function typeToStyle(t: TypeInput): string {
  return [
    `--pv-display: ${fontStack(fontById(t.display))}`,
    `--pv-body: ${fontStack(fontById(t.body))}`,
    `--pv-mono: ${fontStack(fontById(t.mono))}`,
    `--fs-b: ${t.base / 15}`,
    `--fs-k: ${t.ratio / 1.25}`,
    `--pv-wshift: ${headingWeight(t) - 600}`,
    `--pv-track: ${t.track / 1000}em`,
    `--pv-lshift: ${Math.round((t.leading - 1.6) * 100) / 100}`,
  ].join('; ');
}

// ---------- shuffle ----------

export function shuffleType(t: TypeInput, rand: () => number = Math.random): TypeInput {
  const current = pairingOf(t)?.id;
  const pool = PAIRINGS.filter((p) => p.id !== current);
  return applyPairing(t, pool[Math.floor(rand() * pool.length)]);
}

// ---------- URL ----------

/** `f=display.body.mono` and `ty=base.ratio×1000.weight.leading×100.track`; omitted when default. */
export function encodeType(t: TypeInput, q: URLSearchParams) {
  if (t.display !== DEFAULT_TYPE.display || t.body !== DEFAULT_TYPE.body || t.mono !== DEFAULT_TYPE.mono) {
    q.set('f', `${t.display}.${t.body}.${t.mono}`);
  }
  const d = DEFAULT_TYPE;
  if (t.base !== d.base || t.ratio !== d.ratio || t.weight !== d.weight || t.leading !== d.leading || t.track !== d.track) {
    q.set('ty', [t.base, Math.round(t.ratio * 1000), t.weight, Math.round(t.leading * 100), t.track].join('.'));
  }
}

export function decodeType(q: URLSearchParams): TypeInput | undefined {
  if (!q.has('f') && !q.has('ty')) return undefined;
  const [display, body, mono] = (q.get('f') ?? '').split('.');
  const [base, ratio, weight, leading, track] = (q.get('ty') ?? '')
    .split('.')
    .map((s) => (s.trim() === '' ? undefined : Number(s)));
  const num = (n: number | undefined) => (n === undefined || Number.isNaN(n) ? undefined : n);
  return (
    sanitizeType({
      display,
      body,
      mono,
      base: num(base),
      ratio: ratio ? Math.round(ratio) / 1000 : undefined,
      weight: num(weight),
      leading: leading ? leading / 100 : undefined,
      track: num(track),
    }) ?? undefined
  );
}
