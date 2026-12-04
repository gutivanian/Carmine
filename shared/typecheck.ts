// Type checks, the typographic counterpart of the contrast report. Each returns a short value
// and a grade; the thresholds follow common web guidance (WCAG 1.4.12 spacing, 15–16px body,
// 1.4–1.8 leading, a phone-sized hero, a modest font budget).

import { fontById, headingWeight, scale, type TypeInput } from './type.ts';

export type Grade = 'pass' | 'warn' | 'fail';
export type TypeCheck = { id: string; label: string; value: string; grade: Grade };

/** Faces built for headlines: tall, condensed or heavy. Fine as headings, tiring as paragraphs. */
const DISPLAYISH = new Set([
  'oswald', 'anton', 'bebas-neue', 'teko', 'archivo-black', 'big-shoulders', 'fjalla-one', 'league-gothic',
  'staatliches', 'alfa-slab-one', 'passion-one', 'black-ops-one', 'bungee', 'russo-one', 'squada-one',
  'six-caps', 'antonio', 'pathway-gothic-one', 'saira-condensed', 'barlow-condensed', 'roboto-condensed',
]);
const DISPLAY_NAME = /\b(Condensed|Narrow|Compressed|Extra ?Condensed|Black|Display|Poster|Stencil|Shadow|Inline|Outline)\b/;

export function bodyIsDisplayish(id: string): boolean {
  const f = fontById(id);
  return DISPLAYISH.has(f.id) || DISPLAY_NAME.test(f.family);
}

export function checkType(t: TypeInput): TypeCheck[] {
  const steps = scale(t);
  const hero = steps.at(-1)!.px;
  const sameFamily = t.display === t.body;
  const weightGap = headingWeight(t) - 400;
  return [
    {
      id: 'size',
      label: 'Body size',
      value: `${t.base}px`,
      grade: t.base >= 15 ? 'pass' : t.base === 14 ? 'warn' : 'fail',
    },
    {
      id: 'leading',
      label: 'Line height',
      value: t.leading.toFixed(2),
      grade: t.leading >= 1.4 && t.leading <= 1.8 ? 'pass' : t.leading >= 1.3 ? 'warn' : 'fail',
    },
    {
      id: 'body-face',
      label: 'Body face',
      value: bodyIsDisplayish(t.body) ? 'headline cut' : 'text face',
      grade: bodyIsDisplayish(t.body) ? 'warn' : 'pass',
    },
    {
      id: 'hierarchy',
      label: 'Heading contrast',
      value: sameFamily ? `+${weightGap} weight` : 'two families',
      grade: !sameFamily || weightGap >= 200 ? 'pass' : weightGap >= 100 ? 'warn' : 'fail',
    },
    {
      id: 'hero',
      label: 'Hero on phones',
      value: `${Math.round(hero)}px`,
      // A 360px phone fits roughly 8–9 characters a line at 56px+.
      grade: hero <= 56 ? 'pass' : hero <= 72 ? 'warn' : 'fail',
    },
  ];
}

/** Grade for the fonts actually downloaded, in KB. */
export function weightGrade(kb: number): Grade {
  return kb <= 200 ? 'pass' : kb <= 400 ? 'warn' : 'fail';
}

/** gstatic serves each family under /s/<name without spaces or punctuation>/. */
export const gstaticDir = (family: string) => family.toLowerCase().replace(/[^a-z0-9]/g, '');
