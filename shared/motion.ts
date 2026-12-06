// Motion: how long transitions take and how they ease. Three durations (fast / base / slow)
// scale from one base value; the easing is one of a few named curves. Duration 0 means still.

export const EASINGS = [
  { id: 'standard', name: 'Standard', css: 'cubic-bezier(0.2, 0, 0, 1)' },
  { id: 'gentle', name: 'Gentle', css: 'cubic-bezier(0.4, 0, 0.2, 1)' },
  { id: 'snappy', name: 'Snappy', css: 'cubic-bezier(0.5, 0, 0.1, 1)' },
  { id: 'bouncy', name: 'Bouncy', css: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
  { id: 'linear', name: 'Linear', css: 'linear' },
] as const;
export type Easing = (typeof EASINGS)[number]['id'];

/** Exits accelerate away instead of settling in. */
const EXIT = 'cubic-bezier(0.4, 0, 1, 1)';

export type MotionInput = {
  /** Base duration in ms; fast and slow derive from it. 0 = no motion. */
  duration: number;
  easing: Easing;
};

export const MOTION_LIMITS = { duration: [0, 500] } as const;

export const DEFAULT_MOTION: MotionInput = { duration: 200, easing: 'standard' };

export type MotionPreset = { id: string; name: string; motion: MotionInput };

export const MOTION_PRESETS: MotionPreset[] = [
  { id: 'standard', name: 'Standard', motion: DEFAULT_MOTION },
  { id: 'calm', name: 'Calm', motion: { duration: 320, easing: 'gentle' } },
  { id: 'snappy', name: 'Snappy', motion: { duration: 120, easing: 'snappy' } },
  { id: 'bouncy', name: 'Bouncy', motion: { duration: 260, easing: 'bouncy' } },
  { id: 'mechanical', name: 'Mechanical', motion: { duration: 100, easing: 'linear' } },
  { id: 'still', name: 'Still', motion: { duration: 0, easing: 'standard' } },
];

export const sameMotion = (a: MotionInput, b: MotionInput) => a.duration === b.duration && a.easing === b.easing;
export const motionPresetOf = (m: MotionInput) => MOTION_PRESETS.find((p) => sameMotion(p.motion, m)) ?? null;
export const easingCss = (e: Easing) => EASINGS.find((x) => x.id === e)?.css ?? EASINGS[0].css;

export function durations(m: MotionInput) {
  return { fast: Math.round(m.duration * 0.6), base: m.duration, slow: Math.round(m.duration * 1.6) };
}

export function sanitizeMotion(v: unknown): MotionInput | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const [lo, hi] = MOTION_LIMITS.duration;
  const d = typeof o.duration === 'number' && Number.isFinite(o.duration) ? Math.min(hi, Math.max(lo, o.duration)) : DEFAULT_MOTION.duration;
  return {
    duration: Math.round(d / 10) * 10,
    easing: EASINGS.some((x) => x.id === o.easing) ? (o.easing as Easing) : DEFAULT_MOTION.easing,
  };
}

// ---------- CSS ----------

/** Custom properties the preview reads. */
export function motionToStyle(m: MotionInput): string {
  const d = durations(m);
  return [`--pv-dur-fast: ${d.fast}ms`, `--pv-dur: ${d.base}ms`, `--pv-dur-slow: ${d.slow}ms`, `--pv-ease: ${easingCss(m.easing)}`].join('; ');
}

/** Tokens for exports. */
export function motionTokens(m: MotionInput) {
  const d = durations(m);
  return {
    duration: { fast: `${d.fast}ms`, base: `${d.base}ms`, slow: `${d.slow}ms` },
    ease: { standard: easingCss(m.easing), exit: m.easing === 'linear' ? 'linear' : EXIT },
  };
}

// ---------- shuffle ----------

export function shuffleMotion(m: MotionInput, rand: () => number = Math.random): MotionInput {
  const current = motionPresetOf(m)?.id;
  // Mix never lands on "still": it's a deliberate choice, not a look.
  const pool = MOTION_PRESETS.filter((p) => p.id !== current && p.id !== 'still');
  return { ...pool[Math.floor(rand() * pool.length)].motion };
}

// ---------- URL ----------

/** `mo=duration.easing`, omitted when default. */
export function encodeMotion(m: MotionInput, q: URLSearchParams) {
  if (sameMotion(m, DEFAULT_MOTION)) return;
  q.set('mo', `${m.duration}.${m.easing}`);
}

export function decodeMotion(q: URLSearchParams): MotionInput | undefined {
  const raw = q.get('mo');
  if (!raw) return undefined;
  const [d, easing] = raw.split('.');
  const duration = d?.trim() === '' || Number.isNaN(Number(d)) ? undefined : Number(d);
  return sanitizeMotion({ duration, easing }) ?? undefined;
}
