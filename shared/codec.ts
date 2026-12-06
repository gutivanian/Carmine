// Palette state <-> URL params, used for share links (location.hash).
//
//   l   = light set: text, background, primary, secondary, accent as 30 hex digits
//   d   = dark set, same layout
//   set = single | pair | trio | full   (or own = flag letters: o single, s secondary, a accent, x status)
//   st  = success, warning, error, info as 24 hex digits (only when set by hand)
//   h   = harmony, n = neutral tint × 1000
//   v   = light | dark | split, t = preview template
//   f, ty = type (see type.ts), sh = shape (see shape.ts), mo = motion (see motion.ts), only when not the default

import { isHex, normalizeHex } from './color.ts';
import {
  FIVE,
  HARMONIES,
  SCHEME_FLAGS,
  SCHEMES,
  STATUS_KEYS,
  schemeOf,
  type Five,
  type Flags,
  type Harmony,
  type PaletteInput,
  type Scheme,
  type SchemeName,
  type Status,
} from './palette.ts';
import { decodeMotion, encodeMotion, type MotionInput } from './motion.ts';
import { decodeShape, encodeShape, type ShapeInput } from './shape.ts';
import { decodeType, encodeType, type TypeInput } from './type.ts';

export type View = Scheme | 'split';
export type UrlState = Partial<PaletteInput> & { view?: View; template?: string; type?: TypeInput; shape?: ShapeInput; motion?: MotionInput };

const pack = (values: string[]) => values.map((v) => v.slice(1)).join('');

function unpack<K extends string>(raw: string | null, keys: readonly K[]): Record<K, string> | undefined {
  if (!raw || raw.length !== keys.length * 6) return undefined;
  const parts = keys.map((_, i) => raw.slice(i * 6, i * 6 + 6));
  if (!parts.every(isHex)) return undefined;
  return Object.fromEntries(keys.map((k, i) => [k, normalizeHex(parts[i])])) as Record<K, string>;
}

export function encodeState(input: PaletteInput, extra: { view?: View; template?: string; type?: TypeInput; shape?: ShapeInput; motion?: MotionInput } = {}): string {
  const q = new URLSearchParams();
  if (extra.template) q.set('t', extra.template);
  if (extra.view) q.set('v', extra.view);
  const named = schemeOf(input.flags);
  if (named) q.set('set', named);
  else {
    const f = input.flags;
    q.set('own', `${f.single ? 'o' : ''}${f.secondary ? 's' : ''}${f.accent ? 'a' : ''}${f.status ? 'x' : ''}`);
  }
  q.set('l', pack(FIVE.map((k) => input.light[k])));
  q.set('d', pack(FIVE.map((k) => input.dark[k])));
  if (input.flags.status) q.set('st', pack(STATUS_KEYS.map((k) => input.status[k])));
  q.set('h', input.harmony);
  q.set('n', String(Math.round(input.tint * 1000)));
  if (extra.type) encodeType(extra.type, q);
  if (extra.shape) encodeShape(extra.shape, q);
  if (extra.motion) encodeMotion(extra.motion, q);
  return q.toString();
}

/** Lenient decode: returns only the fields that are present and valid. */
export function decodeState(query: string | URLSearchParams): UrlState {
  const q = typeof query === 'string' ? new URLSearchParams(query.replace(/^[#?]/, '')) : query;
  const out: UrlState = {};

  const light = unpack(q.get('l'), FIVE);
  const dark = unpack(q.get('d'), FIVE);
  if (light && dark) {
    out.light = light as Five;
    out.dark = dark as Five;
  }

  const set = q.get('set');
  if (set && (SCHEMES as readonly string[]).includes(set)) out.flags = { ...SCHEME_FLAGS[set as SchemeName] };
  const own = q.get('own');
  if (!out.flags && own !== null) {
    out.flags = { single: own.includes('o'), secondary: own.includes('s'), accent: own.includes('a'), status: own.includes('x') } satisfies Flags;
  }

  const status = unpack(q.get('st'), STATUS_KEYS);
  if (status) out.status = status as Status;

  const h = q.get('h');
  if (h && (HARMONIES as readonly string[]).includes(h)) out.harmony = h as Harmony;
  const n = Number(q.get('n'));
  if (q.has('n') && Number.isFinite(n)) out.tint = Math.min(30, Math.max(0, n)) / 1000;

  const v = q.get('v');
  if (v === 'light' || v === 'dark' || v === 'split') out.view = v;
  const t = q.get('t');
  if (t && /^[a-z-]{2,20}$/.test(t)) out.template = t;
  const type = decodeType(q);
  if (type) out.type = type;
  const shape = decodeShape(q);
  if (shape) out.shape = shape;
  const motion = decodeMotion(q);
  if (motion) out.motion = motion;
  return out;
}
