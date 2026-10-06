import { DEFAULT_STATUS, type Roles } from './palette.ts';

export type Preset = { id: string; name: string; roles: Roles };

type Five = [background: string, text: string, primary: string, secondary: string, accent: string];

const make = (id: string, name: string, [background, text, primary, secondary, accent]: Five): Preset => ({
  id,
  name,
  roles: { background, text, primary, secondary, accent, ...DEFAULT_STATUS },
});

export const PRESETS: Preset[] = [
  make('amber-kiln', 'Amber Kiln', ['#faf7f3', '#1c1917', '#d97706', '#b45309', '#e11d48']),
  make('carmine-press', 'Carmine Press', ['#f8f4f1', '#1f1416', '#a4161a', '#3d2c2e', '#e0a526']),
  make('harbor-fog', 'Harbor Fog', ['#f3f5f6', '#15202b', '#2b5f75', '#18394a', '#e07a5f']),
  make('moss-brass', 'Moss & Brass', ['#f5f4ec', '#1e2419', '#4d6b2f', '#2f4021', '#b8862b']),
  make('riso-pink', 'Riso Pink', ['#fbf6f3', '#1d1a2b', '#e8408f', '#0067a5', '#ffb000']),
  make('night-ferry', 'Night Ferry', ['#12151c', '#e8eaf0', '#7aa2f7', '#2f3b57', '#f7b267']),
  make('chili-lime', 'Chili & Lime', ['#faf8f2', '#1c1a14', '#c8341c', '#7a2214', '#6f9e00']),
  make('glacier', 'Glacier', ['#f2f7f8', '#0f2229', '#1f8a99', '#145566', '#ff7a59']),
  make('plum-orchard', 'Plum Orchard', ['#f8f4f6', '#221520', '#7b2d6b', '#4a1d44', '#e9a03b']),
  make('copper-tram', 'Copper Tram', ['#f6f2ee', '#1f1a17', '#b5562b', '#2e4a52', '#3f8f7a']),
  make('sage-ledger', 'Sage Ledger', ['#f4f5f0', '#1a201c', '#5a7d6a', '#34493d', '#c75c3a']),
  make('ink-paper', 'Ink & Paper', ['#f5f3ee', '#18171a', '#222b45', '#5b5e6b', '#d6452f']),
  make('lagoon', 'Lagoon', ['#0f1a1c', '#dcecea', '#3fc1b0', '#1e4f53', '#ffc857']),
  make('ultramarine', 'Ultramarine Studio', ['#f5f6fb', '#14162b', '#2f3fd0', '#1b2280', '#f25f3a']),
  make('marigold', 'Marigold', ['#fdf8ec', '#262016', '#e09a00', '#2a6f97', '#d1495b']),
  make('graphite-lab', 'Graphite Lab', ['#161618', '#ececef', '#e5484d', '#3a3a40', '#46a758']),
];
