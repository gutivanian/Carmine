// Type system: three families (headings, body, code) plus a modular scale, heading weight,
// heading tracking and body leading. Families come from the Google Fonts catalogue in
// fonts.json (rebuilt by `npm run fonts`): every Latin family that isn't an icon, symbol,
// colour or brand font.

import catalogue from './fonts.json' with { type: 'json' };

export const FONT_CATEGORIES = ['sans', 'serif', 'slab', 'display', 'hand', 'mono'] as const;
export type FontCategory = (typeof FONT_CATEGORIES)[number];

export type Font = {
  id: string;
  family: string;
  category: FontCategory;
  /** css2 wght value: "100..900" for variable families, "400;700" for static ones. */
  wght: string;
  /** Weights the family can actually render; headings snap to the nearest one. */
  weights: [min: number, max: number];
  /** Position in the catalogue, most popular first. */
  rank: number;
};

const FALLBACK: Record<FontCategory, string> = {
  sans: 'ui-sans-serif, system-ui, sans-serif',
  serif: 'ui-serif, Georgia, serif',
  slab: 'ui-serif, Georgia, serif',
  display: 'ui-sans-serif, system-ui, sans-serif',
  hand: 'cursive',
  mono: 'ui-monospace, monospace',
};

export const fontSlug = (family: string) => family.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const FONTS: Font[] = (catalogue as [string, string, string][]).map(([family, category, wght], rank) => {
  const nums = wght.split(/\.\.|;/).map(Number);
  return {
    id: fontSlug(family),
    family,
    category: category as FontCategory,
    wght,
    weights: [Math.min(...nums), Math.max(...nums)],
    rank,
  };
});

/**
 * Ids used before the full catalogue, kept so older share links and saved palettes still resolve.
 * (The old `playfair` now names Google's newer Playfair family, the same design's successor.)
 */
const ALIASES: Record<string, string> = {
  'plex-sans': 'ibm-plex-sans',
  jakarta: 'plus-jakarta-sans',
  'source-sans': 'source-sans-3',
  bricolage: 'bricolage-grotesque',
  'source-serif': 'source-serif-4',
  crimson: 'crimson-pro',
  garamond: 'eb-garamond',
  'dm-serif': 'dm-serif-display',
  bebas: 'bebas-neue',
  jetbrains: 'jetbrains-mono',
  'plex-mono': 'ibm-plex-mono',
  'source-code': 'source-code-pro',
};

const BY_ID = new Map(FONTS.map((x) => [x.id, x]));
const lookup = (id: string) => BY_ID.get(id) ?? BY_ID.get(ALIASES[id] ?? '');
/** The catalogue id for an id or a legacy alias, or undefined when unknown. */
export const resolveFontId = (id: string) => lookup(id)?.id;
export const fontById = (id: string): Font => lookup(id) ?? BY_ID.get('geist')!;

export const FONT_ROLES = ['display', 'body', 'mono'] as const;
export type FontRole = (typeof FONT_ROLES)[number];

/** Which families make sense in each slot. */
export function fontsFor(role: FontRole): Font[] {
  if (role === 'mono') return FONTS.filter((x) => x.category === 'mono');
  if (role === 'body') return FONTS.filter((x) => x.category === 'sans' || x.category === 'serif' || x.category === 'slab');
  // Headings can be anything but monospace — display and handwriting faces included.
  return FONTS.filter((x) => x.category !== 'mono');
}

export const fontStack = (font: Font) => `'${font.family}', ${FALLBACK[font.category]}`;

const familyParam = (font: Font, wght = font.wght) => `family=${font.family.replaceAll(' ', '+')}:wght@${wght}`;

export function fontHref(font: Font): string {
  return `https://fonts.googleapis.com/css2?${familyParam(font)}&display=swap`;
}

/** Just the glyphs of the family's own name at its regular weight: for previews in a picker. */
export function fontNameHref(font: Font, text = font.family): string {
  const [lo, hi] = font.weights;
  const regular = font.wght.includes('..')
    ? Math.min(hi, Math.max(lo, 400))
    : font.wght.split(';').map(Number).reduce((a, b) => (Math.abs(b - 400) < Math.abs(a - 400) ? b : a));
  return `https://fonts.googleapis.com/css2?${familyParam(font, String(regular))}&text=${encodeURIComponent(text)}&display=swap`;
}

/** One request for every family in use (for exports; the preview loads them one by one). */
export function fontsHref(fonts: Font[]): string {
  const unique = [...new Map(fonts.map((x) => [x.id, x])).values()];
  return `https://fonts.googleapis.com/css2?${unique.map((x) => familyParam(x)).join('&')}&display=swap`;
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
  { id: 'swiss', name: 'Swiss', display: 'inter', body: 'inter', mono: 'jetbrains-mono', weight: 650, track: -5 },
  { id: 'editorial', name: 'Editorial', display: 'playfair-display', body: 'source-serif-4', mono: 'ibm-plex-mono' },
  { id: 'newsroom', name: 'Newsroom', display: 'newsreader', body: 'public-sans', mono: 'ibm-plex-mono', weight: 550 },
  { id: 'studio', name: 'Studio', display: 'space-grotesk', body: 'inter', mono: 'space-mono', weight: 550 },
  { id: 'ledger', name: 'Ledger', display: 'manrope', body: 'manrope', mono: 'jetbrains-mono', weight: 700 },
  { id: 'friendly', name: 'Friendly', display: 'bricolage-grotesque', body: 'figtree', mono: 'dm-mono', weight: 650 },
  { id: 'literary', name: 'Literary', display: 'eb-garamond', body: 'literata', mono: 'source-code-pro', weight: 500, track: 10 },
  { id: 'launch', name: 'Launch', display: 'plus-jakarta-sans', body: 'dm-sans', mono: 'fira-code', weight: 700 },
  { id: 'poster', name: 'Poster', display: 'bebas-neue', body: 'work-sans', mono: 'space-mono', weight: 400, track: 30 },
  { id: 'gallery', name: 'Gallery', display: 'instrument-serif', body: 'instrument-sans', mono: 'geist-mono', weight: 400, track: 10 },
  { id: 'block', name: 'Block', display: 'unbounded', body: 'archivo', mono: 'jetbrains-mono', weight: 600, track: -10 },
  { id: 'classic', name: 'Classic', display: 'lora', body: 'source-sans-3', mono: 'source-code-pro' },
  { id: 'engineer', name: 'Engineer', display: 'ibm-plex-sans', body: 'ibm-plex-sans', mono: 'ibm-plex-mono' },
  { id: 'showcase', name: 'Showcase', display: 'dm-serif-display', body: 'dm-sans', mono: 'dm-mono', weight: 400, track: 10 },
  { id: 'orbit', name: 'Orbit', display: 'sora', body: 'outfit', mono: 'fira-code' },
  { id: 'press', name: 'Press', display: 'roboto-slab', body: 'work-sans', mono: 'source-code-pro', weight: 650 },
  { id: 'avant', name: 'Avant', display: 'syne', body: 'manrope', mono: 'space-mono', weight: 700, track: 0 },
  { id: 'bookshop', name: 'Bookshop', display: 'young-serif', body: 'figtree', mono: 'dm-mono', weight: 400, track: 10 },
  { id: 'atelier', name: 'Atelier', display: 'cormorant-garamond', body: 'proza-libre', mono: 'ibm-plex-mono', weight: 500 },
  { id: 'archive', name: 'Archive', display: 'libre-baskerville', body: 'source-sans-3', mono: 'source-code-pro', weight: 700 },
  { id: 'quarterly', name: 'Quarterly', display: 'spectral', body: 'karla', mono: 'dm-mono' },
  { id: 'folio', name: 'Folio', display: 'alegreya', body: 'alegreya-sans', mono: 'fira-code', weight: 700 },
  { id: 'daily', name: 'Daily', display: 'merriweather', body: 'inter', mono: 'roboto-mono', weight: 700 },
  { id: 'agency', name: 'Agency', display: 'montserrat', body: 'merriweather', mono: 'roboto-mono', weight: 700, track: -10 },
  { id: 'headline', name: 'Headline', display: 'oswald', body: 'lato', mono: 'roboto-mono', weight: 600, track: 20 },
  { id: 'couture', name: 'Couture', display: 'bodoni-moda', body: 'jost', mono: 'dm-mono', weight: 500 },
  { id: 'deco', name: 'Deco', display: 'josefin-sans', body: 'libre-baskerville', mono: 'space-mono', weight: 600, track: 10 },
  { id: 'signage', name: 'Signage', display: 'archivo-black', body: 'work-sans', mono: 'jetbrains-mono', weight: 400 },
  { id: 'soft', name: 'Soft', display: 'nunito', body: 'nunito-sans', mono: 'fira-code', weight: 800 },
  { id: 'product', name: 'Product', display: 'poppins', body: 'inter', mono: 'jetbrains-mono' },
  { id: 'readable', name: 'Readable', display: 'lexend', body: 'atkinson-hyperlegible', mono: 'ibm-plex-mono' },
  { id: 'system', name: 'System', display: 'red-hat-display', body: 'red-hat-text', mono: 'red-hat-mono', weight: 700 },
  { id: 'memo', name: 'Memo', display: 'ibm-plex-serif', body: 'ibm-plex-sans', mono: 'ibm-plex-mono' },
  { id: 'global', name: 'Global', display: 'noto-serif-display', body: 'noto-sans', mono: 'noto-sans-mono' },
  { id: 'bauhaus', name: 'Bauhaus', display: 'jost', body: 'karla', mono: 'space-mono' },
  { id: 'ticket', name: 'Ticket', display: 'chivo', body: 'chivo', mono: 'chivo-mono', weight: 800, track: -10 },
  { id: 'cafe', name: 'Café', display: 'fraunces', body: 'inter', mono: 'jetbrains-mono', weight: 700 },
  { id: 'notebook', name: 'Notebook', display: 'caveat', body: 'nunito', mono: 'dm-mono', weight: 700, track: 20 },
  { id: 'zine', name: 'Zine', display: 'permanent-marker', body: 'work-sans', mono: 'space-mono', weight: 400, track: 20 },
  { id: 'stadium', name: 'Stadium', display: 'anton', body: 'roboto', mono: 'roboto-mono', weight: 400, track: 20 },
  { id: 'industrial', name: 'Industrial', display: 'big-shoulders', body: 'barlow', mono: 'ibm-plex-mono', weight: 800 },
  { id: 'heritage', name: 'Heritage', display: 'cinzel', body: 'lato', mono: 'source-code-pro', track: 30 },
  { id: 'gazette', name: 'Gazette', display: 'libre-franklin', body: 'libre-baskerville', mono: 'courier-prime', weight: 800 },
  { id: 'source', name: 'Source', display: 'source-serif-4', body: 'source-sans-3', mono: 'source-code-pro' },
  { id: 'scholar', name: 'Scholar', display: 'crimson-pro', body: 'work-sans', mono: 'ibm-plex-mono' },
  { id: 'clean', name: 'Clean', display: 'urbanist', body: 'inter', mono: 'geist-mono', weight: 700 },
  { id: 'field', name: 'Field', display: 'zilla-slab', body: 'fira-sans', mono: 'fira-code', weight: 700 },
  { id: 'typewriter', name: 'Typewriter', display: 'special-elite', body: 'courier-prime', mono: 'courier-prime', weight: 400 },
  { id: 'broadsheet', name: 'Broadsheet', display: 'gloock', body: 'schibsted-grotesk', mono: 'jetbrains-mono', weight: 400 },
  { id: 'almanac', name: 'Almanac', display: 'vollkorn', body: 'pt-sans', mono: 'pt-mono' },
  { id: 'bangkok', name: 'Bangkok', display: 'kanit', body: 'sarabun', mono: 'ibm-plex-mono' },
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

// Bodies that hold up in long text, by kind. Suggestions draw from these so a suggestion is
// always a safe paragraph face, never another display font.
const SANS_BODIES = ['inter', 'dm-sans', 'source-sans-3', 'work-sans', 'figtree', 'ibm-plex-sans', 'karla', 'public-sans', 'lato', 'nunito-sans'];
const SERIF_BODIES = ['source-serif-4', 'lora', 'literata', 'newsreader', 'merriweather', 'crimson-pro', 'libre-baskerville', 'ibm-plex-serif'];

/**
 * Body families that suit a heading family: first the bodies curated pairings give it, then
 * the usual contrast rule — serif, slab, display and handwritten headings over a plain sans;
 * sans headings over a serif or another sans.
 */
export function suggestBodies(displayId: string, count = 4): string[] {
  const display = fontById(displayId);
  const curated = PAIRINGS.filter((p) => p.display === display.id).map((p) => p.body);
  const ruled =
    display.category === 'sans'
      ? SERIF_BODIES.flatMap((serif, i) => [serif, SANS_BODIES[i]].filter(Boolean))
      : SANS_BODIES;
  const out: string[] = [];
  for (const id of [...curated, ...ruled]) {
    if (out.length === count) break;
    if (!out.includes(id) && (id !== display.id || curated.includes(id)) && resolveFontId(id)) out.push(id);
  }
  return out;
}

export function pairingOf(t: TypeInput): Pairing | null {
  return PAIRINGS.find((p) => p.display === t.display && p.body === t.body && p.mono === t.mono) ?? null;
}

const clampTo = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v));

/** Bring any partial or hand-edited input back into range. */
export function sanitizeType(v: unknown): TypeInput | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const fam = (k: FontRole) => (typeof o[k] === 'string' && resolveFontId(o[k] as string)) || DEFAULT_TYPE[k];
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

/** Below the base, a steep ratio would shrink captions past legibility: xs stays ≥ 12px, sm ≥ 13px. */
const SMALL_FLOOR: Record<number, number> = { [-2]: 12, [-1]: 13 };

export function scale(t: TypeInput): { name: string; px: number }[] {
  return STEPS.map(({ name, step }) => {
    const px = t.base * t.ratio ** step;
    return { name, px: Math.round(Math.max(px, Math.min(SMALL_FLOOR[step] ?? 0, t.base)) * 10) / 10 };
  });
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
