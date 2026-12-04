// Loads Google Fonts families for the preview on demand, one stylesheet per family so a
// family that fails to load can't take the others down with it.

import { fontHref, fontNameHref, type Font } from '../../shared/type.ts';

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

const named = new Set<string>();

/** Family name a picker row uses to show a font's name in that font. */
export const nameFamily = (font: Font) => `cm-name-${font.id}`;

/**
 * Loads only the glyphs of a family's own name, under a private family name so the subset
 * never stands in for the full font on the preview page.
 */
export async function ensureFontName(font: Font) {
  if (named.has(font.id) || loaded.has(font.id) || typeof document === 'undefined') return;
  named.add(font.id);
  try {
    const css = await (await fetch(fontNameHref(font))).text();
    const style = document.createElement('style');
    style.dataset.fontName = font.id;
    style.textContent = css.replace(/font-family:\s*'[^']*'/g, `font-family: '${nameFamily(font)}'`);
    document.head.append(style);
  } catch {
    named.delete(font.id); // offline or blocked: the row keeps its fallback face
  }
}
