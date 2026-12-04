// Whole looks: a palette, a type pairing and a shape preset applied in one step.

import { DEFAULT_STATUS, type Roles } from './palette.ts';
import { SHAPE_PRESETS, type ShapeInput } from './shape.ts';
import { PAIRINGS, type Pairing } from './type.ts';

export type Style = { id: string; name: string; roles: Roles; pairing: Pairing; shape: ShapeInput };

type Five = [background: string, text: string, primary: string, secondary: string, accent: string];

function make(id: string, name: string, [background, text, primary, secondary, accent]: Five, pairing: string, shape: string): Style {
  const p = PAIRINGS.find((x) => x.id === pairing);
  const s = SHAPE_PRESETS.find((x) => x.id === shape);
  if (!p || !s) throw new Error(`style ${id}: unknown pairing ${pairing} or shape ${shape}`);
  return { id, name, roles: { background, text, primary, secondary, accent, ...DEFAULT_STATUS }, pairing: p, shape: s.shape };
}

export const STYLES: Style[] = [
  make('editorial', 'Editorial', ['#f5f3ee', '#18171a', '#222b45', '#5b5e6b', '#d6452f'], 'editorial', 'sharp'),
  make('fintech', 'Fintech', ['#f5f7fb', '#0f1729', '#2f3fd0', '#1b2280', '#12b886'], 'ledger', 'crisp'),
  make('brutalist', 'Brutalist', ['#fffdf5', '#111111', '#ff4f00', '#1a1a1a', '#ffd400'], 'block', 'brutalist'),
  make('playful', 'Playful', ['#fff8f1', '#2a1b3d', '#ff5d8f', '#6c4ab6', '#ffc93c'], 'friendly', 'pill'),
  make('luxury', 'Luxury', ['#f7f3ec', '#1b1712', '#8a6a2f', '#2b241c', '#b23a48'], 'couture', 'sharp'),
  make('startup', 'Startup', ['#f8fafc', '#0b1220', '#6d28d9', '#1e1b4b', '#14b8a6'], 'launch', 'round'),
  make('newspaper', 'Newspaper', ['#f4f1ea', '#161616', '#1f1f1f', '#4a4a4a', '#c1121f'], 'gazette', 'sharp'),
  make('garden', 'Garden', ['#f5f4ec', '#1e2419', '#4d6b2f', '#2f4021', '#b8862b'], 'bookshop', 'soft'),
  make('terminal', 'Terminal', ['#0f1117', '#e6e8ee', '#7aa2f7', '#2a3350', '#9ece6a'], 'engineer', 'compact'),
  make('elevated', 'Elevated', ['#f7f7fb', '#1c1b1f', '#6750a4', '#625b71', '#7d5260'], 'product', 'material'),
  make('riso', 'Riso', ['#fbf6f3', '#1d1a2b', '#e8408f', '#0067a5', '#ffb000'], 'zine', 'crisp'),
  make('calm', 'Calm', ['#f3f6f4', '#1d2a24', '#3f7d65', '#2d4a3e', '#e3a87a'], 'gallery', 'airy'),
];
