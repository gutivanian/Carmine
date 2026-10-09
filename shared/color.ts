// Colour math: sRGB <-> OKLab/OKLCH, gamut mapping, WCAG 2 and APCA contrast.
// Pure functions, no dependencies — shared by the Svelte client and the Express API.

export type Oklch = { l: number; c: number; h: number };
type Rgb = [number, number, number]; // gamma-encoded sRGB, 0..1

const HEX_RE = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

export function isHex(value: string): boolean {
  return HEX_RE.test(value.trim());
}

export function normalizeHex(value: string): string {
  const m = HEX_RE.exec(value.trim());
  if (!m) throw new Error(`Not a hex colour: ${value}`);
  let h = m[1].toLowerCase();
  if (h.length === 3) h = h.split('').map((ch) => ch + ch).join('');
  return `#${h}`;
}

function hexToRgb(hex: string): Rgb {
  const h = normalizeHex(hex).slice(1);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as Rgb;
}

function rgbToHex(rgb: Rgb): string {
  return (
    '#' +
    rgb
      .map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0'))
      .join('')
  );
}

const toLinear = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
const toGamma = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.sign(x) * Math.abs(x) ** (1 / 2.4) - 0.055);

function rgbToOklch([r8, g8, b8]: Rgb): Oklch {
  const r = toLinear(r8);
  const g = toLinear(g8);
  const b = toLinear(b8);
  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const c = Math.hypot(A, B);
  let h = (Math.atan2(B, A) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c, h: c < 1e-4 ? 0 : h };
}

function oklchToLinear({ l, c, h }: Oklch): Rgb {
  const rad = (h * Math.PI) / 180;
  const A = c * Math.cos(rad);
  const B = c * Math.sin(rad);
  const l_ = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m_ = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s_ = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

const EPS = 1e-6;
const inGamut = (lin: Rgb) => lin.every((v) => v >= -EPS && v <= 1 + EPS);

/** Reduce chroma (keeping L and H) until the colour fits in sRGB. */
export function toGamut(color: Oklch): Oklch {
  const l = clamp(color.l, 0, 1);
  const h = ((color.h % 360) + 360) % 360;
  if (inGamut(oklchToLinear({ l, c: color.c, h }))) return { l, c: color.c, h };
  let lo = 0;
  let hi = color.c;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklchToLinear({ l, c: mid, h }))) lo = mid;
    else hi = mid;
  }
  return { l, c: lo, h };
}

export function hexToOklch(hex: string): Oklch {
  return rgbToOklch(hexToRgb(hex));
}

export function oklchToHex(color: Oklch): string {
  return rgbToHex(oklchToLinear(toGamut(color)).map(toGamma) as Rgb);
}

/** Round-trip through hex so every token is a real, displayable sRGB colour. */
export function settle(color: Oklch): Oklch {
  return hexToOklch(oklchToHex(color));
}

export function cssOklch({ l, c, h }: Oklch): string {
  return `oklch(${round(l, 4)} ${round(c, 4)} ${round(h, 2)})`;
}

export function mix(a: Oklch, b: Oklch, t: number): Oklch {
  // Interpolate in OKLab so greys stay grey and hue doesn't swing.
  const ra = (a.h * Math.PI) / 180;
  const rb = (b.h * Math.PI) / 180;
  const A = a.c * Math.cos(ra) * (1 - t) + b.c * Math.cos(rb) * t;
  const B = a.c * Math.sin(ra) * (1 - t) + b.c * Math.sin(rb) * t;
  let h = (Math.atan2(B, A) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: a.l + (b.l - a.l) * t, c: Math.hypot(A, B), h };
}

// ---------- contrast ----------

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function wcagRatio(fg: string, bg: string): number {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** APCA-W3 0.0.98G-4g lightness contrast (Lc). Positive = dark text on light bg. */
export function apcaLc(text: string, background: string): number {
  const y = (hex: string) => {
    const [r, g, b] = hexToRgb(hex);
    let Y = 0.2126729 * r ** 2.4 + 0.7151522 * g ** 2.4 + 0.072175 * b ** 2.4;
    if (Y < 0.022) Y += (0.022 - Y) ** 1.414;
    return Y;
  };
  const Yt = y(text);
  const Yb = y(background);
  if (Math.abs(Yb - Yt) < 0.0005) return 0;
  if (Yb > Yt) {
    const sapc = (Yb ** 0.56 - Yt ** 0.57) * 1.14;
    return sapc < 0.1 ? 0 : (sapc - 0.027) * 100;
  }
  const sapc = (Yb ** 0.65 - Yt ** 0.62) * 1.14;
  return sapc > -0.1 ? 0 : (sapc + 0.027) * 100;
}

export type ContrastTarget = {
  /** Minimum WCAG 2 ratio. */
  wcag: number;
  /** Minimum absolute APCA Lc (0 = don't check). */
  apca?: number;
  /** Whether `color` is the text (default) or the background of the pair. */
  as?: 'text' | 'background';
};

export function meetsContrast(color: string, other: string, target: ContrastTarget): boolean {
  if (wcagRatio(color, other) < target.wcag) return false;
  if (!target.apca) return true;
  const lc = target.as === 'background' ? apcaLc(other, color) : apcaLc(color, other);
  return Math.abs(lc) >= target.apca;
}

/**
 * Move `color` in lightness, away from `other`, until the pair meets `target`.
 * Hue and chroma are kept (chroma only shrinks if the gamut forces it).
 */
export function ensureContrast(color: Oklch, other: Oklch, target: ContrastTarget): Oklch {
  const otherHex = oklchToHex(other);
  if (meetsContrast(oklchToHex(color), otherHex, target)) return color;
  const dir = other.l > 0.6 ? -1 : 1;
  for (const d of [dir, -dir]) {
    for (let l = color.l; l >= 0 && l <= 1; l += d * 0.005) {
      const next = toGamut({ ...color, l });
      if (meetsContrast(oklchToHex(next), otherHex, target)) return next;
    }
  }
  return other.l > 0.5 ? { l: 0.15, c: Math.min(color.c, 0.03), h: color.h } : { l: 0.97, c: Math.min(color.c, 0.02), h: color.h };
}

// ---------- naming ----------

const HUE_NAMES: [number, string][] = [
  [20, 'Carmine'], [35, 'Vermilion'], [50, 'Terracotta'], [66, 'Amber'], [85, 'Ochre'],
  [100, 'Citron'], [125, 'Chartreuse'], [150, 'Fern'], [170, 'Jade'], [190, 'Teal'],
  [215, 'Cyan'], [240, 'Azure'], [262, 'Cobalt'], [285, 'Indigo'], [305, 'Violet'],
  [325, 'Orchid'], [345, 'Magenta'], [360, 'Carmine'],
];

/** A short, human name for a colour — used to label saved palettes. */
export function colorName(hex: string): string {
  const { l, c, h } = hexToOklch(hex);
  if (c < 0.03) return l > 0.7 ? 'Chalk' : l > 0.4 ? 'Slate' : 'Graphite';
  const base = HUE_NAMES.find(([edge]) => h <= edge)?.[1] ?? 'Carmine';
  if (l < 0.42) return `Deep ${base}`;
  if (l > 0.82) return `Pale ${base}`;
  return base;
}

// ---------- utils ----------

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

export function round(v: number, digits: number): number {
  const f = 10 ** digits;
  return Math.round(v * f) / f;
}

// ---------- data-viz helpers ----------

const labCache = new Map<string, [number, number, number]>();
function hexToOklab(hex: string): [number, number, number] {
  let v = labCache.get(hex);
  if (!v) {
    const { l, c, h } = hexToOklch(hex);
    const rad = (h * Math.PI) / 180;
    v = [l, c * Math.cos(rad), c * Math.sin(rad)];
    if (labCache.size > 8000) labCache.clear();
    labCache.set(hex, v);
  }
  return v;
}

/** Euclidean OKLab distance ×100 — the ΔE scale the chart-palette thresholds are written in. */
export function deltaE(a: string, b: string): number {
  const [l1, a1, b1] = hexToOklab(a);
  const [l2, a2, b2] = hexToOklab(b);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2) * 100;
}

// Machado, Oliveira & Fernandes (2009), severity 1.0, applied in linear RGB.
const CVD_MATRICES = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
} as const;
export type Cvd = keyof typeof CVD_MATRICES;

/** How `hex` looks to someone with full protanopia, deuteranopia or tritanopia. */
export function simulateCvd(hex: string, type: Cvd): string {
  const lin = hexToRgb(hex).map(toLinear);
  const m = CVD_MATRICES[type];
  const out = m.map((row) => row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2]);
  return rgbToHex(out.map((v) => toGamma(Math.min(1, Math.max(0, v)))) as Rgb);
}
