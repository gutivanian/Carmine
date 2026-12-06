// GET /api/og?<share params> → the 1200×630 PNG a share link unfurls with.
import { ImageResponse } from '@vercel/og';
import { cardFor, cardTree, OG_SIZE } from '../shared/og.ts';
import type { Font } from '../shared/type.ts';

export const config = { runtime: 'edge' };

/** One weight of a family, subset to the glyphs drawn. Google serves TTF to non-browser clients. */
async function loadFont(f: Font, weight: number, text: string): Promise<ArrayBuffer | null> {
  const base = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.family)}`;
  const subset = `&text=${encodeURIComponent(text)}`;
  // Static families only have some weights; fall back to the family's default.
  for (const url of [`${base}:wght@${weight}${subset}`, `${base}${subset}`]) {
    const css = await fetch(url).then((r) => (r.ok ? r.text() : ''));
    const src = /src:\s*url\(([^)]+)\)/.exec(css)?.[1];
    if (src) return fetch(src).then((r) => (r.ok ? r.arrayBuffer() : null));
  }
  return null;
}

export default async function handler(req: Request): Promise<Response> {
  const card = cardFor(new URL(req.url).searchParams);
  const [display, body] = await Promise.all([
    loadFont(card.display, card.weight, card.text.display),
    loadFont(card.body, 400, card.text.body),
  ]);
  const fonts = [
    ...(display ? [{ name: 'Display', data: display, weight: card.weight as 400, style: 'normal' as const }] : []),
    ...(body ? [{ name: 'Body', data: body, weight: 400 as const, style: 'normal' as const }] : []),
  ];
  return new ImageResponse(cardTree(card) as never, {
    ...OG_SIZE,
    fonts,
    headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=31536000, immutable' },
  });
}
