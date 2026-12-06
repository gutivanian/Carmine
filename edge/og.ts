// GET /api/og?<share params> → the 1200×630 PNG a share link unfurls with.
import { ImageResponse } from '@vercel/og';
import { cardFor, cardTree, OG_SIZE } from '../shared/og.ts';
import type { Font } from '../shared/type.ts';

/** Google Fonts picks the file format from the user agent; a non-browser one gets TrueType. */
const UA = { 'User-Agent': 'carmine-og/1.0' };

/** satori reads TrueType and OpenType, not WOFF2. */
function isSfnt(buf: ArrayBuffer): boolean {
  const tag = new DataView(buf).getUint32(0);
  return tag === 0x00010000 || tag === 0x4f54544f /* OTTO */ || tag === 0x74727565 /* true */;
}

/** One weight of a family, subset to the glyphs drawn. */
async function loadFont(f: Font, weight: number, text: string): Promise<ArrayBuffer | null> {
  const base = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.family)}`;
  const subset = `&text=${encodeURIComponent(text)}`;
  // Static families only have some weights; fall back to the family's default.
  for (const url of [`${base}:wght@${weight}${subset}`, `${base}${subset}`]) {
    try {
      const css = await fetch(url, { headers: UA }).then((r) => (r.ok ? r.text() : ''));
      const src = /src:\s*url\(([^)]+)\)/.exec(css)?.[1];
      if (!src) continue;
      const buf = await fetch(src, { headers: UA }).then((r) => (r.ok ? r.arrayBuffer() : null));
      if (buf && buf.byteLength > 4 && isSfnt(buf)) return buf;
    } catch {
      /* try the next URL */
    }
  }
  return null;
}

/** Node runtime: the edge build of @vercel/og can't load its WebAssembly in a non-Next function. */
export async function GET(req: Request): Promise<Response> {
  const card = cardFor(new URL(req.url).searchParams);
  const [display, body] = await Promise.all([
    loadFont(card.display, card.weight, card.text.display),
    loadFont(card.body, 400, card.text.body),
  ]);
  // Without our faces, both roles fall back to whichever one loaded (satori needs at least one).
  const any = display ?? body;
  const fonts = any
    ? [
        { name: 'Display', data: display ?? any, weight: card.weight as 400, style: 'normal' as const },
        { name: 'Body', data: body ?? any, weight: 400 as const, style: 'normal' as const },
      ]
    : undefined;
  const status = `display=${display ? 'ok' : 'missing'}; body=${body ? 'ok' : 'missing'}`;
  return new ImageResponse(cardTree(card) as never, {
    ...OG_SIZE,
    fonts,
    headers: {
      'x-og-fonts': status,
      // Only cache long when the card came out as designed.
      'Cache-Control': display && body ? 'public, max-age=86400, s-maxage=31536000, immutable' : 'public, max-age=60',
    },
  });
}
