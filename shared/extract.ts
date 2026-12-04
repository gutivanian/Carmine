// Palette from an image: cluster its pixels in OKLab, then cast the clusters as pigments.
// Pure — the caller hands over RGBA pixels (a downscaled canvas), so it runs anywhere.

import { clamp, hexToOklch, oklchToHex, type Oklch } from './color.ts';
import type { Five } from './palette.ts';

type Lab = { L: number; a: number; b: number };
export type Cluster = { hex: string; lch: Oklch; weight: number };

const toLab = ({ l, c, h }: Oklch): Lab => ({ L: l, a: c * Math.cos((h * Math.PI) / 180), b: c * Math.sin((h * Math.PI) / 180) });
const fromLab = ({ L, a, b }: Lab): Oklch => {
  const c = Math.hypot(a, b);
  let h = (Math.atan2(b, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c, h: c < 1e-4 ? 0 : h };
};
const dist2 = (p: Lab, q: Lab) => (p.L - q.L) ** 2 + (p.a - q.a) ** 2 + (p.b - q.b) ** 2;
const hueGap = (x: number, y: number) => {
  const d = Math.abs(x - y) % 360;
  return d > 180 ? 360 - d : d;
};

/** Weighted k-means over 5-bit-per-channel colour buckets. Deterministic (farthest-point seeding). */
export function clusterPixels(rgba: Uint8ClampedArray | number[], k = 8): Cluster[] {
  const buckets = new Map<number, { lab: Lab; n: number }>();
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] < 128) continue; // transparent: not part of the picture
    const key = ((rgba[i] >> 3) << 10) | ((rgba[i + 1] >> 3) << 5) | (rgba[i + 2] >> 3);
    const b = buckets.get(key);
    if (b) b.n++;
    else {
      const hex = '#' + [rgba[i], rgba[i + 1], rgba[i + 2]].map((v) => ((v >> 3) * 8 + 4).toString(16).padStart(2, '0')).join('');
      buckets.set(key, { lab: toLab(hexToOklch(hex)), n: 1 });
    }
  }
  const points = [...buckets.values()];
  if (!points.length) return [];
  const total = points.reduce((s, p) => s + p.n, 0);

  // Seeds: the heaviest bucket, then repeatedly the point farthest (weighted) from every seed.
  const seeds: Lab[] = [points.reduce((a, b) => (b.n > a.n ? b : a)).lab];
  while (seeds.length < Math.min(k, points.length)) {
    let best = points[0];
    let bestScore = -1;
    for (const p of points) {
      const d = Math.min(...seeds.map((s) => dist2(p.lab, s)));
      const score = d * Math.sqrt(p.n);
      if (score > bestScore) [best, bestScore] = [p, score];
    }
    if (bestScore <= 0) break;
    seeds.push(best.lab);
  }

  let centres = seeds;
  let assign: number[] = [];
  for (let iter = 0; iter < 12; iter++) {
    assign = points.map((p) => {
      let bi = 0;
      let bd = Infinity;
      centres.forEach((c, i) => {
        const d = dist2(p.lab, c);
        if (d < bd) [bi, bd] = [i, d];
      });
      return bi;
    });
    centres = centres.map((c, i) => {
      let w = 0;
      const sum = { L: 0, a: 0, b: 0 };
      points.forEach((p, j) => {
        if (assign[j] !== i) return;
        w += p.n;
        sum.L += p.lab.L * p.n;
        sum.a += p.lab.a * p.n;
        sum.b += p.lab.b * p.n;
      });
      return w ? { L: sum.L / w, a: sum.a / w, b: sum.b / w } : c;
    });
  }
  const weights = centres.map((_, i) => points.reduce((s, p, j) => s + (assign[j] === i ? p.n : 0), 0) / total);

  // One colour split across two clusters (a gradient, anti-aliasing) counts as one.
  const merged: { lab: Lab; w: number }[] = [];
  centres
    .map((lab, i) => ({ lab, w: weights[i] }))
    .filter((c) => c.w > 0)
    .sort((a, b) => b.w - a.w)
    .forEach((c) => {
      const near = merged.find((m) => dist2(m.lab, c.lab) < 0.045 ** 2);
      if (!near) return void merged.push({ ...c });
      const w = near.w + c.w;
      near.lab = { L: (near.lab.L * near.w + c.lab.L * c.w) / w, a: (near.lab.a * near.w + c.lab.a * c.w) / w, b: (near.lab.b * near.w + c.lab.b * c.w) / w };
      near.w = w;
    });
  return merged
    .map((c) => {
      const lch = fromLab(c.lab);
      return { lch, hex: oklchToHex(lch), weight: c.w };
    })
    .sort((a, b) => b.weight - a.weight);
}

/**
 * Cast clusters as the five pigments. The canvas comes from the biggest quiet colour, the
 * primary from the strongest colour that covers a fair share, the accent from the colourful
 * cluster furthest round the wheel from it, the secondary from one near it (or a deeper primary).
 */
export function pigmentsFrom(clusters: Cluster[]): Five | null {
  if (!clusters.length) return null;
  const avgL = clusters.reduce((s, c) => s + c.lch.l * c.weight, 0);
  const dark = avgL < 0.45;
  const colourful = clusters.filter((c) => c.lch.c >= 0.05 && c.lch.l > 0.2 && c.lch.l < 0.92);

  // Area matters more than raw chroma: a logo's brand colour usually covers more than its spark.
  const score = (c: Cluster) => c.lch.c * c.weight ** 0.75;
  const primaryC = colourful.length > 0 ? colourful.reduce((a, b) => (score(b) > score(a) ? b : a)) : null;
  const hue = primaryC?.lch.h ?? clusters[0].lch.h;

  const quiet = clusters.filter((c) => c.lch.c < 0.06 && (dark ? c.lch.l < 0.35 : c.lch.l > 0.75));
  const canvas = quiet[0]?.lch ?? { l: dark ? 0.18 : 0.97, c: 0.012, h: hue };
  const background: Oklch = dark
    ? { l: clamp(canvas.l, 0.14, 0.22), c: Math.min(canvas.c, 0.025), h: canvas.h }
    : { l: clamp(canvas.l, 0.95, 0.985), c: Math.min(canvas.c, 0.025), h: canvas.h };
  // A truly grey canvas keeps text grey too; otherwise text carries a trace of the canvas hue.
  const tint = background.c < 0.008 ? 0 : 1;
  const text: Oklch = dark ? { l: 0.94, c: 0.012 * tint, h: background.h } : { l: 0.2, c: 0.015 * tint, h: background.h };

  const settleBrand = (c: Oklch): Oklch => ({ l: clamp(c.l, 0.42, 0.7), c: Math.max(c.c, 0.08), h: c.h });
  // A colourless picture gets an ink primary rather than an invented hue.
  const primary: Oklch = primaryC ? settleBrand(primaryC.lch) : dark ? { l: 0.78, c: 0.015 * tint, h: hue } : { l: 0.32, c: 0.015 * tint, h: hue };

  const others = colourful.filter((c) => c !== primaryC);
  const accentC = others
    .filter((c) => hueGap(c.lch.h, primary.h) >= 40)
    .reduce<Cluster | null>((a, b) => (!a || hueGap(b.lch.h, primary.h) * b.lch.c > hueGap(a.lch.h, primary.h) * a.lch.c ? b : a), null);
  const accent: Oklch = accentC
    ? settleBrand(accentC.lch)
    : primaryC
      ? { l: 0.64, c: Math.max(primary.c, 0.13), h: (primary.h + 180) % 360 }
      : { l: 0.6, c: 0.13, h: 250 };

  const secondaryC = others.find((c) => c !== accentC && hueGap(c.lch.h, primary.h) < 40 && Math.abs(c.lch.l - primary.l) > 0.06);
  const secondary: Oklch = secondaryC
    ? settleBrand(secondaryC.lch)
    : primaryC
      ? { l: clamp(primary.l - 0.13, 0.3, 0.6), c: primary.c * 0.85, h: primary.h }
      : { l: dark ? 0.6 : 0.5, c: 0.01 * tint, h: hue };

  return {
    background: oklchToHex(background),
    text: oklchToHex(text),
    primary: oklchToHex(primary),
    secondary: oklchToHex(secondary),
    accent: oklchToHex(accent),
  };
}
