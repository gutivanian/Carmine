// Tiny SVG geometry helpers shared by the chart-heavy sample pages.
// Mark specs: bars ≤ 24px with a 4px rounded data end and a square baseline, 2px lines,
// 2px surface gaps between touching marks.

/** A vertical bar growing up from `baseline`, rounded only at the top. */
export function columnPath(x: number, baseline: number, width: number, height: number, r = 4): string {
  if (height <= 0) return '';
  const rr = Math.min(r, width / 2, height);
  const top = baseline - height;
  return `M${x},${baseline} V${top + rr} Q${x},${top} ${x + rr},${top} H${x + width - rr} Q${x + width},${top} ${x + width},${top + rr} V${baseline} Z`;
}

/** A horizontal bar growing right (or left, for negative widths) from `baseline`, rounded at its far end. */
export function barPath(baseline: number, y: number, length: number, height: number, r = 4): string {
  if (length === 0) return '';
  const dir = Math.sign(length);
  const end = baseline + length;
  const rr = Math.min(r, Math.abs(length), height / 2);
  return `M${baseline},${y} H${end - dir * rr} Q${end},${y} ${end},${y + rr} V${y + height - rr} Q${end},${y + height} ${end - dir * rr},${y + height} H${baseline} Z`;
}

export function linePath(points: [number, number][]): string {
  return points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

/** Map a value range onto a pixel range. */
export const scale = (d0: number, d1: number, r0: number, r1: number) => (v: number) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);

/** Round numbers for axis ticks. */
export function ticks(max: number, count = 4): number[] {
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  return Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => +(i * step).toFixed(6));
}
