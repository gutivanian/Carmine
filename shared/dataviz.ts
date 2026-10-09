// Chart colours derived from the pigments: an 8-slot categorical theme, a one-hue sequential
// ramp and a two-pole diverging ramp, per scheme. Built to pass the computable data-viz checks:
//
//   categorical  OKLCH L inside the mode's band, C ≥ 0.10, ≥ 3:1 against the chart surface,
//                adjacent pairs ΔE ≥ 8 under protan/deutan simulation and ≥ 15 for typical vision
//                (ΔE = OKLab distance ×100, CVD via Machado 2009 at severity 1.0)
//   sequential   one hue, monotone lightness, adjacent ΔL ≥ 0.06, light end ≥ 2:1 on the surface
//   diverging    two opposing hues, a neutral grey midpoint, equal steps per arm

import { clamp, deltaE, hexToOklch, oklchToHex, simulateCvd, toGamut, wcagRatio, type Oklch } from './color.ts';
import type { Roles, Scheme } from './palette.ts';

export const CAT_SLOTS = 8;
export const SEQ_STEPS = 7;
export const DIV_STEPS = 7;

const BAND: Record<Scheme, [number, number]> = { light: [0.43, 0.77], dark: [0.48, 0.67] };
const CHROMA_FLOOR = 0.1;
const CVD_TARGET = 8;
const NORMAL_FLOOR = 15;

export type CatReport = {
  /** Worst adjacent pair under protan/deutan simulation (ΔE ×100). */
  cvd: number;
  /** Worst adjacent pair for typical colour vision (ΔE ×100). */
  normal: number;
  /** Slots below 3:1 against the chart surface. */
  lowContrast: number;
  pass: boolean;
};

export type DataPalette = {
  categorical: string[];
  sequential: string[];
  diverging: string[];
  report: CatReport;
};

// Candidate hexes repeat across every recompute (they're a fixed grid), so cache their simulations.
const simCache = new Map<string, [string, string]>();
function sims(hex: string): [string, string] {
  let v = simCache.get(hex);
  if (!v) {
    v = [simulateCvd(hex, 'protan'), simulateCvd(hex, 'deutan')];
    if (simCache.size > 4000) simCache.clear();
    simCache.set(hex, v);
  }
  return v;
}
const cvdDistance = (a: string, b: string) => {
  const [pa, da] = sims(a);
  const [pb, db] = sims(b);
  return Math.min(deltaE(pa, pb), deltaE(da, db));
};

/** Pull a colour into the categorical band for this mode and lift its chroma to the floor. */
function snap(hex: string, scheme: Scheme, surface: string): string | null {
  const o = hexToOklch(hex);
  const [lo, hi] = BAND[scheme];
  // Walk lightness inside the band (starting from the colour's own) until it clears 3:1.
  const start = clamp(o.l, lo + 0.01, hi - 0.01);
  const dir = scheme === 'light' ? -1 : 1;
  for (const d of [dir, -dir]) {
    for (let l = start; l >= lo && l <= hi; l += d * 0.01) {
      const c = toGamut({ l, c: Math.max(o.c, 0.13), h: o.h });
      if (c.c < CHROMA_FLOOR) continue;
      const out = oklchToHex(c);
      if (wcagRatio(out, surface) >= 3) return out;
    }
  }
  return null;
}

function candidates(scheme: Scheme, surface: string, chroma: number): string[] {
  const [lo, hi] = BAND[scheme];
  const out: string[] = [];
  for (let h = 0; h < 360; h += 10) {
    for (let l = lo + 0.03; l <= hi - 0.02; l += 0.06) {
      const c = toGamut({ l, c: chroma, h });
      if (c.c < CHROMA_FLOOR) continue;
      const hex = oklchToHex(c);
      if (wcagRatio(hex, surface) >= 3) out.push(hex);
    }
  }
  return out;
}

const fits = (prev: string, next: string) => deltaE(prev, next) >= NORMAL_FLOOR && cvdDistance(prev, next) >= CVD_TARGET;

export function categorical(roles: Roles, scheme: Scheme, surface: string): string[] {
  const brand = [roles.primary, roles.accent, roles.secondary];
  const chroma = clamp(Math.max(...brand.map((h) => hexToOklch(h).c)), 0.12, 0.18);
  const slots: string[] = [];

  // Brand colours open the theme, in order, as long as each still separates from its neighbour.
  for (const hex of brand) {
    const s = snap(hex, scheme, surface);
    if (!s) continue;
    const prev = slots.at(-1);
    if (!prev || (fits(prev, s) && slots.every((x) => deltaE(x, s) >= NORMAL_FLOOR))) slots.push(s);
  }

  // Fill the rest greedily: the neighbour must clear the gates, and among those we take the
  // candidate furthest from everything already chosen (a hedge for scatter/legend use).
  // If no candidate clears the full gates, relax them step by step rather than leave a slot
  // empty — the report then says which floor was missed.
  const pool = candidates(scheme, surface, chroma);
  const fallbackPool = pool.length >= CAT_SLOTS ? pool : candidates(scheme, surface, 0.11).concat(pool);
  const LADDER: [normal: number, cvd: number][] = [
    [NORMAL_FLOOR, CVD_TARGET],
    [NORMAL_FLOOR, 6],
    [12, 6],
    [8, 4],
    [0, 0],
  ];
  while (slots.length < CAT_SLOTS) {
    const prev = slots.at(-1);
    let best: string | null = null;
    for (const [nFloor, cFloor] of LADDER) {
      let bestScore = -Infinity;
      for (const c of fallbackPool) {
        if (slots.includes(c)) continue;
        if (prev && (deltaE(prev, c) < nFloor || cvdDistance(prev, c) < cFloor)) continue;
        const score = slots.length
          ? Math.min(...slots.map((s) => Math.min(deltaE(s, c) / NORMAL_FLOOR, cvdDistance(s, c) / CVD_TARGET)))
          : 0;
        if (score > bestScore) {
          bestScore = score;
          best = c;
        }
      }
      if (best) break;
    }
    if (!best) break; // only possible with an empty candidate pool
    slots.push(best);
  }
  return slots;
}

export function reportCategorical(slots: string[], surface: string): CatReport {
  let cvd = Infinity;
  let normal = Infinity;
  for (let i = 1; i < slots.length; i++) {
    cvd = Math.min(cvd, cvdDistance(slots[i - 1], slots[i]));
    normal = Math.min(normal, deltaE(slots[i - 1], slots[i]));
  }
  const lowContrast = slots.filter((s) => wcagRatio(s, surface) < 3).length;
  return {
    cvd,
    normal,
    lowContrast,
    pass: slots.length === CAT_SLOTS && cvd >= CVD_TARGET && normal >= NORMAL_FLOOR && lowContrast === 0,
  };
}

/**
 * Magnitude: one hue (primary), light → dark on light surfaces and dark → light on dark ones.
 * The faint end is pushed just far enough from the surface to clear 2:1, so the lowest bucket
 * still reads as "a little" rather than disappearing into the card.
 */
export function sequential(primary: string, scheme: Scheme, surface: string): string[] {
  const p = hexToOklch(primary);
  const peak = clamp(p.c, 0.1, 0.18);
  const chromaAt = (magnitude: number) => peak * (0.35 + 0.65 * Math.sin(Math.min(1, magnitude * 1.15) * (Math.PI / 2)));
  const light = scheme === 'light';
  const faintHex = (l: number) => oklchToHex(toGamut({ l, c: chromaAt(0), h: p.h }));
  let faint = light ? 0.84 : 0.4;
  // Bounded walk: light mode darkens the faint end down to 0.6 at most, dark mode lifts it to 0.6.
  while ((light ? faint > 0.6 : faint < 0.6) && wcagRatio(faintHex(faint), surface) < 2.05) {
    faint += light ? -0.01 : 0.01;
  }
  const strong = light ? Math.min(0.3, faint - 0.4) : Math.max(0.92, faint + 0.4);
  return Array.from({ length: SEQ_STEPS }, (_, i) => {
    const t = i / (SEQ_STEPS - 1);
    return oklchToHex(toGamut({ l: faint + (strong - faint) * t, c: chromaAt(t), h: p.h }));
  });
}

/** Polarity: primary on the positive arm, an opposing hue on the negative arm, grey in the middle. */
export function diverging(primary: string, opposite: string, scheme: Scheme): string[] {
  const p = hexToOklch(primary);
  let q = hexToOklch(opposite).h;
  const gap = Math.abs(((q - p.h + 540) % 360) - 180);
  if (180 - gap < 90) q = (p.h + 180) % 360; // too close to read as opposite → use the complement
  const arm = DIV_STEPS >> 1;
  const mid: Oklch = scheme === 'light' ? { l: 0.92, c: 0.004, h: p.h } : { l: 0.36, c: 0.004, h: p.h };
  const ends = scheme === 'light' ? [0.8, 0.64, 0.46] : [0.5, 0.65, 0.8];
  const chroma = [0.07, 0.12, 0.15];
  const side = (h: number) => Array.from({ length: arm }, (_, i) => oklchToHex(toGamut({ l: ends[i], c: chroma[i], h })));
  return [...side(q).reverse(), oklchToHex(mid), ...side(p.h)];
}

export function buildDataPalette(roles: Roles, surface: string, scheme: Scheme): DataPalette {
  const cats = categorical(roles, scheme, surface);
  return {
    categorical: cats,
    sequential: sequential(roles.primary, scheme, surface),
    diverging: diverging(roles.primary, cats[1] ?? roles.accent, scheme),
    report: reportCategorical(cats, surface),
  };
}
