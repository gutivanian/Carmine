// Loads Google Fonts families for the preview on demand, one stylesheet per family so a
// family that fails to load can't take the others down with it.

import { fontHref, fontNameHref, type Font } from '../../shared/type.ts';

const loaded = new Set<string>();

export async function ensureFont(font: Font) {
  if (loaded.has(font.id) || typeof document === 'undefined') return;
  loaded.add(font.id);
  // Fetched and inlined rather than linked: Chrome leaves font files requested by a cross-origin
  // stylesheet out of Resource Timing, and the type checks measure downloads from there.
  try {
    const css = await (await fetch(fontHref(font))).text();
    const style = document.createElement('style');
    style.dataset.font = font.id;
    style.textContent = css;
    document.head.append(style);
  } catch {
    loaded.delete(font.id); // offline or blocked: the preview keeps its fallback faces
  }
}

const named = new Set<string>();

/** Family name a picker row uses to show a font's name in that font. */
export const nameFamily = (font: Font) => `cm-name-${font.id}`;
/** Family name a style card uses for its "Aa". */
export const sampleFamily = (font: Font) => `cm-aa-${font.id}`;

/**
 * Loads only the glyphs of some text in a family, under a private family name so the subset
 * never stands in for the full font on the preview page.
 */
async function ensureFontText(font: Font, text: string, alias: string) {
  if (named.has(alias) || typeof document === 'undefined') return;
  named.add(alias);
  try {
    const css = await (await fetch(fontNameHref(font, text))).text();
    const style = document.createElement('style');
    style.dataset.fontName = alias;
    style.textContent = css.replace(/font-family:\s*'[^']*'/g, `font-family: '${alias}'`);
    document.head.append(style);
  } catch {
    named.delete(alias); // offline or blocked: the text keeps its fallback face
  }
}

/** The family's own name, for picker rows. */
export function ensureFontName(font: Font) {
  if (!loaded.has(font.id)) ensureFontText(font, font.family, nameFamily(font));
}

/** "Aa", for style cards. */
export function ensureFontSample(font: Font) {
  ensureFontText(font, 'Aa', sampleFamily(font));
}
