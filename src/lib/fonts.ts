// Loads Google Fonts families for the preview on demand, one stylesheet per family so a
// family that fails to load can't take the others down with it.

import { fontHref, type Font } from '../../shared/type.ts';

const loaded = new Set<string>();

export function ensureFont(font: Font) {
  if (loaded.has(font.id) || typeof document === 'undefined') return;
  loaded.add(font.id);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = fontHref(font);
  link.dataset.font = font.id;
  document.head.append(link);
}
