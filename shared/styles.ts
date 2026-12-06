// Whole looks: a palette, a type pairing, a shape preset and a motion preset applied in one step.

import { DEFAULT_STATUS, FIVE, pairFromFive, type Roles } from './palette.ts';
import { MOTION_PRESETS, sameMotion, type MotionInput } from './motion.ts';
import { sameShape, SHAPE_PRESETS, type ShapeInput } from './shape.ts';
import { pairingOf, PAIRINGS, type Pairing, type TypeInput } from './type.ts';

export type Style = { id: string; name: string; mood: string; roles: Roles; pairing: Pairing; shape: ShapeInput; motion: MotionInput };

type Five = [background: string, text: string, primary: string, secondary: string, accent: string];

function make(id: string, name: string, [background, text, primary, secondary, accent]: Five, pairing: string, shape: string, motion: string): Style {
  const p = PAIRINGS.find((x) => x.id === pairing);
  const s = SHAPE_PRESETS.find((x) => x.id === shape);
  const m = MOTION_PRESETS.find((x) => x.id === motion);
  if (!p || !s || !m) throw new Error(`style ${id}: unknown pairing ${pairing} shape ${shape} or motion ${motion}`);
  return { id, name, mood: MOODS[id] ?? '', roles: { background, text, primary, secondary, accent, ...DEFAULT_STATUS }, pairing: p, shape: s.shape, motion: m.motion };
}

/** One line on the feel each style is after; the AI prompt quotes it. */
const MOODS: Record<string, string> = {
  editorial: 'a magazine voice — serif headlines, sharp corners, a single red spark.',
  fintech: 'calm, precise and trustworthy — crisp corners, dense tables, green for gains.',
  brutalist: 'loud and raw — hard offset shadows, thick outlines, no softness.',
  playful: 'friendly and bouncy — pill buttons, warm colours, generous rounding.',
  luxury: 'quiet and expensive — fine serifs, sharp edges, lots of space, gold restraint.',
  startup: 'confident product marketing — rounded cards, a bold violet, clean sans.',
  newspaper: 'print-like and serious — black ink, hairlines, one red for urgency.',
  garden: 'earthy and soft — olive greens, warm ochre, gentle corners.',
  terminal: 'a developer tool — dark canvas, monospace accents, compact spacing.',
  elevated: 'layered app UI — tonal surfaces with soft shadows and rounded cards.',
  riso: 'risograph zine — overprinted pink, blue and yellow, crisp and graphic.',
  calm: 'quiet wellness — sage greens, airy spacing, nothing shouting.',
};

export const STYLES: Style[] = [
  make('editorial', 'Editorial', ['#f5f3ee', '#18171a', '#222b45', '#5b5e6b', '#d6452f'], 'editorial', 'sharp', 'calm'),
  make('fintech', 'Fintech', ['#f5f7fb', '#0f1729', '#2f3fd0', '#1b2280', '#12b886'], 'ledger', 'crisp', 'snappy'),
  make('brutalist', 'Brutalist', ['#fffdf5', '#111111', '#ff4f00', '#1a1a1a', '#ffd400'], 'block', 'brutalist', 'mechanical'),
  make('playful', 'Playful', ['#fff8f1', '#2a1b3d', '#ff5d8f', '#6c4ab6', '#ffc93c'], 'friendly', 'pill', 'bouncy'),
  make('luxury', 'Luxury', ['#f7f3ec', '#1b1712', '#8a6a2f', '#2b241c', '#b23a48'], 'couture', 'sharp', 'calm'),
  make('startup', 'Startup', ['#f8fafc', '#0b1220', '#6d28d9', '#1e1b4b', '#14b8a6'], 'launch', 'round', 'standard'),
  make('newspaper', 'Newspaper', ['#f4f1ea', '#161616', '#1f1f1f', '#4a4a4a', '#c1121f'], 'gazette', 'sharp', 'snappy'),
  make('garden', 'Garden', ['#f5f4ec', '#1e2419', '#4d6b2f', '#2f4021', '#b8862b'], 'bookshop', 'soft', 'calm'),
  make('terminal', 'Terminal', ['#0f1117', '#e6e8ee', '#7aa2f7', '#2a3350', '#9ece6a'], 'engineer', 'compact', 'mechanical'),
  make('elevated', 'Elevated', ['#f7f7fb', '#1c1b1f', '#6750a4', '#625b71', '#7d5260'], 'product', 'material', 'standard'),
  make('riso', 'Riso', ['#fbf6f3', '#1d1a2b', '#e8408f', '#0067a5', '#ffb000'], 'zine', 'crisp', 'bouncy'),
  make('calm', 'Calm', ['#f3f6f4', '#1d2a24', '#3f7d65', '#2d4a3e', '#e3a87a'], 'gallery', 'airy', 'calm'),
];

/** The style these choices still match exactly, if any: same light pigments, pairing and shape. */
export function styleOf(light: Partial<Roles>, t: TypeInput, s: ShapeInput, m?: MotionInput): Style | null {
  const pairing = pairingOf(t)?.id;
  return (
    STYLES.find((st) => {
      if (st.pairing.id !== pairing || !sameShape(st.shape, s) || (m && !sameMotion(st.motion, m))) return false;
      const want = pairFromFive(st.roles).light;
      return FIVE.every((k) => want[k].toLowerCase() === light[k]?.toLowerCase());
    }) ?? null
  );
}
