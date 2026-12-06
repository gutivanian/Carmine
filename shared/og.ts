// The share-card picture (1200 × 630) for a Carmine link: the light canvas, the heading face as a
// big "Aa", the look's name, the two families and the five pigments as swatches. Pure: it returns
// a satori element tree, and the caller supplies the font files and renders it.

import { decodeState } from './codec.ts';
import { colorName, oklchToHex } from './color.ts';
import { DEFAULT_MOTION } from './motion.ts';
import { buildPalette, DEFAULT_STATUS, FIVE, pairFromFive, SCHEME_FLAGS, type PaletteInput } from './palette.ts';
import { PRESETS } from './presets.ts';
import { DEFAULT_SHAPE } from './shape.ts';
import { styleOf } from './styles.ts';
import { DEFAULT_TYPE, fontById, headingWeight, type Font } from './type.ts';

export const OG_SIZE = { width: 1200, height: 630 } as const;

/** Share params worth a picture: a link without a palette is just the home page. */
export const isShareQuery = (q: URLSearchParams) => q.has('l') && q.has('d');

export type Card = {
  title: string;
  display: Font;
  body: Font;
  weight: number;
  radius: number;
  colors: { bg: string; fg: string; muted: string; border: string; swatches: string[] };
  /** Glyphs each face must cover, for Google Fonts' `text=` subsetting. */
  text: { display: string; body: string };
};

export function cardFor(q: URLSearchParams): Card {
  const url = decodeState(q);
  const start = pairFromFive(PRESETS[0].roles);
  const input: PaletteInput = {
    flags: url.flags ?? { ...SCHEME_FLAGS.trio },
    light: url.light ?? start.light,
    dark: url.dark ?? start.dark,
    status: url.status ?? { ...DEFAULT_STATUS },
    harmony: url.harmony ?? 'analogous',
    tint: url.tint ?? 0.006,
  };
  const type = url.type ?? DEFAULT_TYPE;
  const shape = url.shape ?? DEFAULT_SHAPE;
  const p = buildPalette(input);
  const roles = p.roles.light;
  const title = styleOf(roles, type, shape, url.motion ?? DEFAULT_MOTION)?.name ?? colorName(roles.primary);
  const display = fontById(type.display);
  const body = fontById(type.body);
  const fonts = display.id === body.id ? display.family : `${display.family} · ${body.family}`;
  return {
    title,
    display,
    body,
    weight: headingWeight(type),
    radius: Math.min(shape.radius * 1.5, 40),
    colors: {
      bg: roles.background,
      fg: roles.text,
      muted: oklchToHex(p.light.muted),
      border: oklchToHex(p.light.border),
      swatches: FIVE.map((k) => roles[k]),
    },
    text: { display: `Aa${title}`, body: `${fonts}Carmine` },
  };
}

type El = { type: string; props: { style?: Record<string, unknown>; children?: unknown } };
const h = (style: Record<string, unknown>, children?: unknown): El => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

export function cardTree(c: Card): El {
  const fonts = c.display.id === c.body.id ? c.display.family : `${c.display.family} · ${c.body.family}`;
  return h(
    { width: '100%', height: '100%', flexDirection: 'column', justifyContent: 'space-between', padding: 64, background: c.colors.bg, color: c.colors.fg },
    [
      h({ alignItems: 'center', gap: 48 }, [
        h({ fontFamily: 'Display', fontWeight: c.weight, fontSize: 200, lineHeight: 1, letterSpacing: '-0.03em' }, 'Aa'),
        h({ flexDirection: 'column', gap: 14, flex: 1, minWidth: 0 }, [
          h({ fontFamily: 'Display', fontWeight: c.weight, fontSize: 64, lineHeight: 1.05, letterSpacing: '-0.02em' }, c.title),
          h({ fontFamily: 'Body', fontSize: 30, color: c.colors.muted }, fonts),
        ]),
      ]),
      h({ flexDirection: 'column', gap: 20 }, [
        h(
          { gap: 16 },
          c.colors.swatches.map((hex, i) =>
            h({ flex: 1, height: 150, borderRadius: c.radius, background: hex, border: i === 1 ? `2px solid ${c.colors.border}` : 'none' }),
          ),
        ),
        h({ justifyContent: 'flex-end', fontFamily: 'Body', fontSize: 24, color: c.colors.muted }, 'Carmine'),
      ]),
    ],
  );
}
