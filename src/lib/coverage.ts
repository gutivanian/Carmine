// Measures how much of the visible preview each colour family paints, by sampling a grid of
// points and asking which element is on top there. Cheap enough to run on every scroll frame.

import type { Coverage } from './studio.svelte.ts';
import { SPOT_SELECTORS } from './spots.ts';

const FAMILIES = [
  ['accent', SPOT_SELECTORS.accent],
  ['secondary', SPOT_SELECTORS.secondary],
  ['primary', SPOT_SELECTORS.primary],
  ['status', [SPOT_SELECTORS.success, SPOT_SELECTORS.warning, SPOT_SELECTORS.error, SPOT_SELECTORS.info].join(', ')],
] as const;

const COLS = 28;
const ROWS = 18;

export function measureCoverage(stage: HTMLElement, topInset: number): Coverage | null {
  const rect = stage.getBoundingClientRect();
  const top = Math.max(rect.top, topInset);
  const bottom = Math.min(rect.bottom, window.innerHeight);
  const left = Math.max(rect.left, 0);
  const right = Math.min(rect.right, window.innerWidth);
  if (bottom - top < 40 || right - left < 40) return null;

  const tally: Coverage = { neutral: 0, primary: 0, secondary: 0, accent: 0, status: 0 };
  let total = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = left + ((c + 0.5) / COLS) * (right - left);
      const y = top + ((r + 0.5) / ROWS) * (bottom - top);
      const el = document.elementFromPoint(x, y);
      if (!el || !stage.contains(el)) continue;
      total++;
      const family = FAMILIES.find(([, sel]) => el.closest(sel) && stage.contains(el.closest(sel)))?.[0];
      tally[family ?? 'neutral']++;
    }
  }
  if (!total) return null;
  for (const k of Object.keys(tally) as (keyof Coverage)[]) tally[k] = tally[k] / total;
  return tally;
}
