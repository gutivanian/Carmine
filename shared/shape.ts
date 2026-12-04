// Shape: corner radius, control pills, density, elevation and border weight. Like type, every
// value is a factor or an offset from what the templates were drawn at (14px card radius,
// 1px borders, flat surfaces, density 1), so the default shape reproduces them exactly.

export const SHADOWS = ['none', 'soft', 'lifted', 'hard'] as const;
export type Shadow = (typeof SHADOWS)[number];

export type ShapeInput = {
  /** Card radius in px; smaller corners scale with it. */
  radius: number;
  /** Buttons, inputs and badges fully rounded. */
  pill: boolean;
  /** Padding, gaps and control heights. */
  density: number;
  shadow: Shadow;
  /** Border width in px. */
  border: number;
};

export const SHAPE_LIMITS = {
  radius: [0, 32],
  density: [0.8, 1.25],
  border: [0, 3],
} as const;

export const DEFAULT_SHAPE: ShapeInput = { radius: 14, pill: false, density: 1, shadow: 'none', border: 1 };

export type ShapePreset = { id: string; name: string; shape: ShapeInput };

export const SHAPE_PRESETS: ShapePreset[] = [
  { id: 'soft', name: 'Soft', shape: DEFAULT_SHAPE },
  { id: 'sharp', name: 'Sharp', shape: { radius: 0, pill: false, density: 1, shadow: 'none', border: 1 } },
  { id: 'crisp', name: 'Crisp', shape: { radius: 6, pill: false, density: 0.9, shadow: 'none', border: 1 } },
  { id: 'round', name: 'Round', shape: { radius: 22, pill: false, density: 1.1, shadow: 'soft', border: 1 } },
  { id: 'pill', name: 'Pill', shape: { radius: 20, pill: true, density: 1.05, shadow: 'soft', border: 1 } },
  { id: 'material', name: 'Elevated', shape: { radius: 12, pill: false, density: 1, shadow: 'lifted', border: 0 } },
  { id: 'brutalist', name: 'Brutalist', shape: { radius: 0, pill: false, density: 1.05, shadow: 'hard', border: 2 } },
  { id: 'compact', name: 'Compact', shape: { radius: 8, pill: false, density: 0.8, shadow: 'none', border: 1 } },
  { id: 'airy', name: 'Airy', shape: { radius: 16, pill: false, density: 1.25, shadow: 'soft', border: 1 } },
];

export const sameShape = (a: ShapeInput, b: ShapeInput) =>
  (Object.keys(DEFAULT_SHAPE) as (keyof ShapeInput)[]).every((k) => a[k] === b[k]);

export const shapePresetOf = (s: ShapeInput) => SHAPE_PRESETS.find((p) => sameShape(p.shape, s)) ?? null;

const clampTo = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v));

export function sanitizeShape(v: unknown): ShapeInput | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const num = (k: keyof typeof SHAPE_LIMITS) =>
    typeof o[k] === 'number' && Number.isFinite(o[k]) ? clampTo(o[k] as number, SHAPE_LIMITS[k]) : DEFAULT_SHAPE[k];
  return {
    radius: Math.round(num('radius')),
    pill: o.pill === true,
    density: Math.round(num('density') * 20) / 20,
    shadow: (SHADOWS as readonly unknown[]).includes(o.shadow) ? (o.shadow as Shadow) : DEFAULT_SHAPE.shadow,
    border: Math.round(num('border')),
  };
}

// ---------- CSS ----------

/** Shadow colour leans toward the primary pigment rather than plain black. */
const ink = (pct: number) => `color-mix(in oklch, color-mix(in oklch, var(--c-fg), var(--c-primary) 22%) ${pct}%, transparent)`;

export function shadowCss(shadow: Shadow): string {
  switch (shadow) {
    case 'none':
      return 'none';
    case 'soft':
      return `0 1px 2px ${ink(8)}, 0 8px 24px -12px ${ink(22)}`;
    case 'lifted':
      return `0 2px 4px ${ink(10)}, 0 18px 40px -16px ${ink(34)}`;
    case 'hard':
      return `4px 4px 0 var(--c-fg)`;
  }
}

/** Custom properties the preview reads (see the codemodded template CSS). */
export function shapeToStyle(s: ShapeInput): string {
  return [
    `--pv-rk: ${s.radius / 14}`,
    `--pv-pill: ${s.pill ? '999px' : '0px'}`,
    `--pv-d: ${s.density}`,
    `--pv-shadow: ${shadowCss(s.shadow)}`,
    `--pv-bw: ${s.border}px`,
  ].join('; ');
}

/** Radius and spacing steps for exports, derived from the shape. */
export function shapeTokens(s: ShapeInput) {
  const k = s.radius / 14;
  const r = (px: number) => `${Math.round(px * k * 10) / 10}px`;
  return {
    radius: {
      sm: s.pill ? '999px' : r(6),
      md: s.pill ? '999px' : r(8),
      lg: r(14),
      xl: r(20),
      pill: '999px',
    },
    /** 4px grid scaled by density. */
    space: [1, 2, 3, 4, 6, 8, 12, 16].map((n) => ({ name: String(n), px: Math.round(n * 4 * s.density) })),
    shadow: shadowCss(s.shadow),
    border: `${s.border}px`,
    controlHeight: Math.round(40 * s.density),
  };
}

// ---------- shuffle ----------

export function shuffleShape(s: ShapeInput, rand: () => number = Math.random): ShapeInput {
  const current = shapePresetOf(s)?.id;
  const pool = SHAPE_PRESETS.filter((p) => p.id !== current);
  return { ...pool[Math.floor(rand() * pool.length)].shape };
}

// ---------- URL ----------

/** `sh=radius.pill.density×100.shadow.border`, omitted when default. */
export function encodeShape(s: ShapeInput, q: URLSearchParams) {
  if (sameShape(s, DEFAULT_SHAPE)) return;
  q.set('sh', [s.radius, s.pill ? 1 : 0, Math.round(s.density * 100), s.shadow, s.border].join('.'));
}

export function decodeShape(q: URLSearchParams): ShapeInput | undefined {
  const raw = q.get('sh');
  if (!raw) return undefined;
  const [radius, pill, density, shadow, border] = raw.split('.');
  const n = (x: string | undefined) => (x === undefined || x.trim() === '' || Number.isNaN(Number(x)) ? undefined : Number(x));
  return (
    sanitizeShape({
      radius: n(radius),
      pill: pill === '1',
      density: n(density) !== undefined ? n(density)! / 100 : undefined,
      shadow,
      border: n(border),
    }) ?? undefined
  );
}
