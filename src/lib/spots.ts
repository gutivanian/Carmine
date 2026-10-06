// Where each role shows up in the preview. Used to trace a pigment on the page while its chip
// is hovered, and to measure how much of the screen each colour family covers.

import type { RoleKey } from '../../shared/palette.ts';

export const SPOT_SELECTORS: Record<RoleKey, string> = {
  text: 'h1, h2, h3, h4, [data-role~="text"]',
  background: '[data-role~="background"]',
  primary:
    '.pbtn.primary, .badge.primary, .f-p, .f-ps, .f-ph, .s-p, a:not(.pbtn):not([data-role]), [data-role~="primary"]',
  secondary: '.pbtn.secondary, .badge.secondary, .f-s, .f-ss, .s-s, [data-role~="secondary"]',
  accent: '.pbtn.accent, .badge.accent, .f-a, .f-as, .s-a, [data-role~="accent"]',
  success: '.badge.success, .alert.success, [data-role~="success"]',
  warning: '.badge.warning, .alert.warning, [data-role~="warning"]',
  error: '.badge.error, .alert.error, .err, [data-role~="error"]',
  info: '.badge.info, .alert.info, [data-role~="info"]',
};

export function countSpots(root: ParentNode): Partial<Record<RoleKey, number>> {
  return Object.fromEntries(
    (Object.keys(SPOT_SELECTORS) as RoleKey[]).map((role) => [role, root.querySelectorAll(SPOT_SELECTORS[role]).length]),
  );
}
