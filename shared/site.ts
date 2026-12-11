// Read a website's colours and fonts from its HTML and CSS, without rendering it. Pure: the caller
// fetches the page and its stylesheets. Heuristics, in order of trust: design-token custom
// properties (--primary, --font-heading …), then the rules for body / headings / buttons / links,
// then how often each colour appears.

import { clamp, hexToOklch, oklchToHex, type Oklch } from './color.ts';
import type { Five } from './palette.ts';
import { FONTS, type Font } from './type.ts';

// ---------- HTML ----------

const attrOf = (tag: string, name: string) =>
  new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag)?.slice(1).find((v) => v !== undefined);

export type PageParts = { title: string; stylesheets: string[]; inlineCss: string[]; themeColor?: string };

/** Stylesheet links (resolved against the page URL), inline <style> blocks, title and theme-color. */
export function pageParts(html: string, pageUrl: string): PageParts {
  const stylesheets: string[] = [];
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0];
    const rel = (attrOf(tag, 'rel') ?? '').toLowerCase();
    const href = attrOf(tag, 'href');
    const as = (attrOf(tag, 'as') ?? '').toLowerCase();
    if (!href || !(rel.split(/\s+/).includes('stylesheet') || (rel.includes('preload') && as === 'style'))) continue;
    try {
      stylesheets.push(new URL(href.replaceAll('&amp;', '&'), pageUrl).href);
    } catch {
      /* not a URL */
    }
  }
  const inlineCss = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
  // style="" attributes on <html> / <body> often carry the theme's variables
  for (const m of html.matchAll(/<(html|body)\b[^>]*>/gi)) {
    const style = attrOf(m[0], 'style');
    if (style) inlineCss.push(`${m[1]}{${style}}`);
  }
  const title = (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '').replace(/\s+/g, ' ').trim();
  const meta = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]).find((t) => /name\s*=\s*["']?theme-color/i.test(t));
  return { title, stylesheets: [...new Set(stylesheets)], inlineCss, themeColor: meta ? attrOf(meta, 'content') : undefined };
}

/** @import url(...) targets in a stylesheet, resolved against it. */
export function cssImports(css: string, base: string): string[] {
  const out: string[] = [];
  for (const m of css.matchAll(/@import\s+(?:url\(\s*)?["']?([^"')\s;]+)["']?\s*\)?[^;]*;/gi)) {
    try {
      out.push(new URL(m[1], base).href);
    } catch {
      /* skip */
    }
  }
  return out;
}

// ---------- CSS ----------

type Rule = { selector: string; decls: Record<string, string> };

/** Flat list of style rules; at-rule wrappers (@media, @layer, @supports) are unwrapped. */
export function parseCss(css: string): Rule[] {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules: Rule[] = [];
  const stack: string[] = [];
  let buf = '';
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') {
      stack.push(buf.trim());
      buf = '';
    } else if (ch === '}') {
      const selector = stack.pop() ?? '';
      if (selector && !selector.startsWith('@')) {
        const decls: Record<string, string> = {};
        for (const part of buf.split(';')) {
          const at = part.indexOf(':');
          if (at < 1) continue;
          const prop = part.slice(0, at).trim();
          const value = part.slice(at + 1).replace(/!important/i, '').trim();
          if (prop && value) decls[prop.startsWith('--') ? prop : prop.toLowerCase()] = value;
        }
        if (Object.keys(decls).length) rules.push({ selector, decls });
      }
      buf = '';
    } else if (ch === ';' && stack.length === 0) {
      buf = ''; // top-level @charset / @import
    } else buf += ch;
  }
  return rules;
}

// ---------- colours ----------

const NAMED: Record<string, string> = { white: '#ffffff', black: '#000000' };

const hex2 = (n: number) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0');
const rgbHex = (r: number, g: number, b: number) => `#${hex2(r)}${hex2(g)}${hex2(b)}`;

function hslHex(h: number, s: number, l: number): string {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return rgbHex(f(0) * 255, f(8) * 255, f(4) * 255);
}

/** CIE Lab (D50) → sRGB hex, via XYZ and the Bradford D50→D65 adaptation. */
function labHex(L: number, a: number, b: number): string {
  const fy = (L + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const inv = (t: number) => (t ** 3 > 0.008856 ? t ** 3 : (116 * t - 16) / 903.3);
  const [X, Y, Z] = [0.96422 * inv(fx), L > 8 ? fy ** 3 : L / 903.3, 0.82521 * inv(fz)];
  const x = 0.9555766 * X - 0.0230393 * Y + 0.0631636 * Z;
  const y = -0.0282895 * X + 1.0099416 * Y + 0.0210077 * Z;
  const z = 0.0122982 * X - 0.020483 * Y + 1.3299098 * Z;
  const lin = [3.2404542 * x - 1.5371385 * y - 0.4985314 * z, -0.969266 * x + 1.8760108 * y + 0.041556 * z, 0.0556434 * x - 0.2040259 * y + 1.0572252 * z];
  const enc = (v: number) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - 0.055);
  return rgbHex(enc(lin[0]), enc(lin[1]), enc(lin[2]));
}

const num = (s: string, scale = 1) => (s.endsWith('%') ? (parseFloat(s) / 100) * scale : parseFloat(s));

/** One CSS colour value → hex, or null for transparent / translucent / unknown. */
export function cssColorToHex(value: string): string | null {
  const v = value.trim().toLowerCase();
  if (NAMED[v]) return NAMED[v];
  let m = /^#([0-9a-f]{3,8})$/.exec(v);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    if (h.length === 8 && parseInt(h.slice(6), 16) < 128) return null;
    return h.length >= 6 ? `#${h.slice(0, 6)}` : null;
  }
  const srgb = /^color\(\s*srgb\s+([\d.]+%?)\s+([\d.]+%?)\s+([\d.]+%?)\s*(?:\/\s*([\d.]+%?))?\)$/.exec(v);
  if (srgb) return srgb[4] !== undefined && num(srgb[4], 1) < 0.5 ? null : rgbHex(num(srgb[1], 1) * 255, num(srgb[2], 1) * 255, num(srgb[3], 1) * 255);
  m = /^(rgba?|hsla?|oklch|oklab|lch|lab|hwb)\(([^)]*)\)$/.exec(v);
  // Bare channel triplets, as design tokens often store them: "37 99 235" or "222 47% 11%".
  const bare = /^(-?[\d.]+%?)\s+(-?[\d.]+%?)\s+(-?[\d.]+%?)$/.exec(v);
  const fn = m?.[1] ?? (bare ? (bare[2].endsWith('%') ? 'hsl' : 'rgb') : null);
  const body = m?.[2] ?? bare?.[0];
  if (!fn || !body) return null;
  const parts = body.replace(/\//g, ' / ').split(/[\s,]+/).filter(Boolean);
  const slash = parts.indexOf('/');
  const alpha = slash >= 0 ? parts[slash + 1] : parts.length > 3 ? parts[3] : undefined;
  if (alpha !== undefined && num(alpha, 1) < 0.5) return null;
  const [a, b, c] = parts.filter((p) => p !== '/');
  if (c === undefined || [a, b, c].some((p) => p.includes('var('))) return null;
  if (fn.startsWith('rgb')) return rgbHex(num(a, 255), num(b, 255), num(c, 255));
  if (fn.startsWith('hsl')) return hslHex(parseFloat(a), num(b, 1), num(c, 1));
  const okL = num(a, 1) > 1 ? num(a, 1) / 100 : num(a, 1);
  if (fn === 'oklch') return oklchToHex({ l: okL, c: num(b, 0.4), h: parseFloat(c) || 0 });
  if (fn === 'oklab') {
    const [x, y] = [num(b, 0.4), num(c, 0.4)];
    return oklchToHex({ l: okL, c: Math.hypot(x, y), h: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360 });
  }
  const labL = num(a, 100);
  if (fn === 'lab') return labHex(labL, num(b, 125), num(c, 125));
  if (fn === 'lch') {
    const [C, H] = [num(b, 150), ((parseFloat(c) || 0) * Math.PI) / 180];
    return labHex(labL, C * Math.cos(H), C * Math.sin(H));
  }
  return null;
}

// ---------- the read ----------

export type FontPick = { family: string; font: Font | null; source: string };
export type SiteRead = {
  title: string;
  five: Five | null;
  colors: { role: string; hex: string; source: string }[];
  fonts: { display?: FontPick; body?: FontPick; mono?: FontPick };
};

const GENERIC = new Set([
  'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-sans-serif', 'ui-serif', 'ui-monospace', 'ui-rounded',
  '-apple-system', 'blinkmacsystemfont', 'segoe ui', 'helvetica neue', 'helvetica', 'arial', 'sans', 'inherit', 'initial',
  'unset', 'emoji', 'math', 'apple color emoji', 'segoe ui emoji', 'segoe ui symbol', 'noto color emoji', 'menlo', 'monaco',
  'consolas', 'courier new', 'courier', 'sf mono', 'sfmono-regular', 'liberation mono', 'georgia', 'times new roman', 'times',
  'cambria', 'ubuntu', 'cantarell', 'oxygen', 'tahoma', 'verdana', 'lucida grande', 'liberation sans', 'arial nova',
]);

/** The family list at the end of a `font` shorthand: everything after the size (and / line-height). */
export function shorthandFamilies(value: string): string {
  const [head, ...rest] = value.split(',');
  const tokens = head.replace(/\s*\/\s*/g, ' / ').trim().split(/\s+/);
  let last = -1;
  tokens.forEach((t, i) => {
    if (/^[\d.]+(px|rem|em|%|pt|vw|vh|ch|ex)?$|^\/$|^(normal|small|medium|large|x-large|xx-large|smaller|larger)$/i.test(t)) last = i;
  });
  return [tokens.slice(last + 1).join(' '), ...rest].join(',');
}

/** First real family in a font-family list. Next.js-style names (__Inter_d65c78) are unwrapped. */
export function firstFamily(list: string): string | null {
  for (const raw of list.split(',')) {
    let f = raw.trim().replace(/^["']|["']$/g, '').trim();
    if (!f || f.startsWith('var(')) continue;
    const next = /^__(.+?)(?:_Fallback)?_[0-9a-f]{5,8}$/i.exec(f);
    if (next) {
      if (/_Fallback_/i.test(f)) continue;
      f = next[1].replace(/_/g, ' ');
    }
    if (/fallback$/i.test(f) || GENERIC.has(f.toLowerCase())) continue;
    return f;
  }
  return null;
}

const BY_NAME = new Map(FONTS.map((f) => [f.family.toLowerCase(), f]));
/** The catalogue family for a name, tolerating "Inter Variable", "Inter Tight Display" style suffixes. */
export function findFont(family: string): Font | null {
  const name = family.toLowerCase().replace(/\s+/g, ' ').trim();
  return BY_NAME.get(name) ?? BY_NAME.get(name.replace(/\s+(variable|vf|var|web|text|display|pro|regular)$/, '')) ?? null;
}

const chroma = (hex: string) => hexToOklch(hex).c;
const hueGap = (x: number, y: number) => {
  const d = Math.abs(x - y) % 360;
  return d > 180 ? 360 - d : d;
};

export function readSite(cssTexts: string[], parts: Pick<PageParts, 'title' | 'themeColor'>, googleFamilies: string[] = []): SiteRead {
  const rules = cssTexts.flatMap(parseCss);

  // Custom properties: later and more specific (:root) declarations win, like the cascade roughly would.
  const vars = new Map<string, string>();
  const darkScoped = /(\.dark|\[data-theme=["']?dark|prefers-color-scheme)/i;
  for (const r of rules) {
    if (darkScoped.test(r.selector)) continue;
    for (const [k, v] of Object.entries(r.decls)) if (k.startsWith('--') && (!vars.has(k) || /:root|html|body/.test(r.selector))) vars.set(k, v);
  }
  const resolve = (value: string, depth = 0): string =>
    depth > 6 ? value : value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\))?[^()]*))?\)/g, (_, name: string, fallback?: string) => resolve(vars.get(name) ?? fallback ?? '', depth + 1));
  const colorOf = (value: string | undefined, strict = false) => {
    if (!value) return null;
    const v = resolve(value);
    // Strict: only things that are unmistakably colours (no bare "0 0 0" channel triplets).
    if (strict && !/#|\(|^(white|black)$/i.test(v.trim())) return null;
    // background shorthand: take the first colour-looking token
    return cssColorToHex(v) ?? v.match(/#[0-9a-f]{3,8}\b|(?:rgba?|hsla?|oklch|oklab|lch|lab|color)\([^)]*\)/gi)?.map(cssColorToHex).find(Boolean) ?? null;
  };

  const sel = (r: Rule, re: RegExp) => r.selector.split(',').some((s) => re.test(s.trim()));
  const ruleValue = (re: RegExp, props: string[]) => {
    let found: { value: string; selector: string; prop: string } | null = null;
    for (const r of rules) {
      if (darkScoped.test(r.selector) || !sel(r, re)) continue;
      for (const p of props) if (r.decls[p]) found = { value: r.decls[p], selector: r.selector, prop: p };
    }
    return found;
  };
  const tokenColor = (re: RegExp) => {
    for (const [k, v] of vars) if (re.test(k)) {
      const hex = colorOf(v);
      if (hex) return { hex, source: k };
    }
    return null;
  };

  const colors: SiteRead['colors'] = [];
  const pickColor = (role: string, ...tries: (() => { hex: string; source: string } | null)[]) => {
    for (const t of tries) {
      const got = t();
      if (got) {
        colors.push({ role, ...got });
        return got.hex;
      }
    }
    return null;
  };
  const fromRule = (re: RegExp, props: string[]) => () => {
    const r = ruleValue(re, props);
    const hex = r && colorOf(r.value);
    return hex ? { hex, source: `${r.selector.split(',')[0].trim()} { ${props[0]} }` } : null;
  };

  // How often each chromatic colour shows up, for when tokens and rules don't say.
  const freq = new Map<string, number>();
  for (const r of rules)
    for (const [k, v] of Object.entries(r.decls)) {
      if (!/color|background|fill|stroke|border|^--/.test(k)) continue;
      const hex = colorOf(v, true);
      if (hex && chroma(hex) >= 0.06) freq.set(hex, (freq.get(hex) ?? 0) + 1);
    }
  const frequent = [...freq.entries()].sort((a, b) => b[1] - a[1]).map(([hex]) => hex);
  // Neutrals by where they're used, for monochrome or CSS-in-JS sites with no tokens or body rules.
  const neutral = { bg: new Map<string, number>(), fg: new Map<string, number>() };
  for (const r of rules)
    for (const [k, v] of Object.entries(r.decls)) {
      const into = /^background(-color)?$/.test(k) ? neutral.bg : k === 'color' ? neutral.fg : null;
      const hex = into && colorOf(v, true);
      if (hex) into.set(hex, (into.get(hex) ?? 0) + 1);
    }
  const mostUsed = (m: Map<string, number>, keep: (l: number) => boolean) =>
    [...m.entries()].filter(([h]) => keep(hexToOklch(h).l)).sort((a, b) => b[1] - a[1])[0]?.[0];

  const background = pickColor(
    'background',
    () => tokenColor(/^--(colou?r-)?(background|bg|body-bg|page-bg|canvas|base-100|surface-0)(-colou?r|-default|-primary|-base|-body)?$|^--bgcolor-default$|^--color-canvas-default$/i),
    fromRule(/^(html|body|:root)$/i, ['background-color', 'background']),
    () => {
      const hex = mostUsed(neutral.bg, (l) => l > 0.93) ?? mostUsed(neutral.bg, (l) => l < 0.25);
      return hex ? { hex, source: 'most used background' } : null;
    },
  );
  const bgDark = background ? hexToOklch(background).l < 0.5 : false;
  const text = pickColor(
    'text',
    () => tokenColor(/^--(colou?r-)?(foreground|fg|text|ink|body-color|text-primary|base-content)(-colou?r|-default|-primary|-base|-body)?$|^--fgcolor-default$|^--color-fg-default$/i),
    fromRule(/^(html|body|:root)$/i, ['color']),
    () => {
      const hex = mostUsed(neutral.fg, (l) => (bgDark ? l > 0.75 : l < 0.4));
      return hex ? { hex, source: 'most used text colour' } : null;
    },
  );
  const chromatic = (got: { hex: string; source: string } | null) => (got && chroma(got.hex) >= 0.04 ? got : null);
  const primary = pickColor(
    'primary',
    () => chromatic(tokenColor(/^--(color-)?(primary|brand|brand-primary|accent-primary|main|theme)(-500|-600|-color|-base)?$/i)),
    () => chromatic(fromRule(/^(button|\.btn|\.button|\.btn-primary|\.button--primary|\[type=["']?submit)/i, ['background-color', 'background'])()),
    () => chromatic(fromRule(/^a(:link)?$/i, ['color'])()),
    () => (parts.themeColor && cssColorToHex(parts.themeColor) && chroma(cssColorToHex(parts.themeColor)!) >= 0.04 ? { hex: cssColorToHex(parts.themeColor)!, source: 'meta theme-color' } : null),
    () => (frequent[0] ? { hex: frequent[0], source: 'most used colour' } : null),
  );
  const pH = primary ? hexToOklch(primary).h : 0;
  const accent = pickColor(
    'accent',
    () => chromatic(tokenColor(/^--(color-)?(accent|highlight|brand-secondary|tertiary)(-500|-color|-base)?$/i)),
    () => {
      const hex = frequent.find((h) => h !== primary && hueGap(hexToOklch(h).h, pH) >= 40);
      return hex ? { hex, source: 'second most used colour' } : null;
    },
  );
  const secondary = pickColor('secondary', () => chromatic(tokenColor(/^--(color-)?secondary(-500|-color|-base)?$/i)));

  // ---------- fonts ----------
  const fonts: SiteRead['fonts'] = {};
  const fontToken = (re: RegExp) => {
    for (const [k, v] of vars) if (re.test(k)) {
      const fam = firstFamily(resolve(v));
      if (fam) return { family: fam, source: k };
    }
    return null;
  };
  const fontRule = (re: RegExp) => {
    const r = ruleValue(re, ['font-family', 'font']);
    if (!r) return null;
    // `font` shorthand: the family list comes after the size
    const value = resolve(r.value);
    const fam = firstFamily(r.prop === 'font-family' ? value : shorthandFamilies(value));
    return fam ? { family: fam, source: `${r.selector.split(',')[0].trim()} { font-family }` } : null;
  };
  const pickFont = (...tries: (() => { family: string; source: string } | null)[]): FontPick | undefined => {
    for (const t of tries) {
      const got = t();
      if (got) return { ...got, font: findFont(got.family) };
    }
    return undefined;
  };
  fonts.body = pickFont(
    () => fontToken(/^--font-(body|sans|base|text|primary|default)(-family)?$|^--font-family(-base|-sans|-body)?$|^--(body|base|text)-font(-family)?$/i),
    () => fontRule(/^(body|html|:root)$/i),
  );
  fonts.display = pickFont(
    () => fontToken(/^--font-(heading|headings|display|title|headline|serif)(-family)?$|^--font-family-(heading|display)$|^--(heading|headings|display|title)-font(-family)?$/i),
    () => fontRule(/^(h1|h2|\.h1|\.heading|\.title|\.display|\.hero[\w-]*\s*h1|h1\s*,)/i),
    () => {
      const g = googleFamilies.find((f) => f.toLowerCase() !== fonts.body?.family.toLowerCase());
      return g ? { family: g, source: 'Google Fonts link' } : null;
    },
  );
  fonts.mono = pickFont(
    () => fontToken(/^--font-(mono|code|monospace)(-family)?$|^--font-family-(mono|code)$|^--(mono|code)-font(-family)?$/i),
    () => fontRule(/^(code|pre|kbd|samp)$/i),
  );
  if (!fonts.body) {
    // A page that only links Google Fonts: the first family went to the heading, the next one is the body.
    const g = googleFamilies.find((f) => f.toLowerCase() !== fonts.display?.family.toLowerCase()) ?? googleFamilies[0];
    if (g) fonts.body = { family: g, source: 'Google Fonts link', font: findFont(g) };
  }

  return { title: parts.title, five: fiveFrom({ background, text, primary, secondary, accent }), colors, fonts };
}

/** Families named in Google Fonts stylesheet URLs (css and css2). */
export function googleFamilies(urls: string[]): string[] {
  const out: string[] = [];
  for (const u of urls) {
    if (!/fonts\.googleapis\.com\/css/.test(u)) continue;
    const q = new URL(u).searchParams;
    for (const fam of q.getAll('family')) for (const one of fam.split('|')) out.push(one.split(':')[0].replace(/\+/g, ' ').trim());
  }
  return [...new Set(out.filter(Boolean))];
}

/** Fill the gaps the way a designer would: a readable text on the canvas, a deeper primary as secondary. */
function fiveFrom(c: { background: string | null; text: string | null; primary: string | null; secondary: string | null; accent: string | null }): Five | null {
  if (!c.background && !c.text && !c.primary) return null;
  const bg = c.background ?? '#ffffff';
  const dark = hexToOklch(bg).l < 0.5;
  const text = c.text ?? (dark ? '#ededed' : '#171717');
  const p = c.primary ?? text;
  const pl = hexToOklch(p);
  const secondary = c.secondary ?? oklchToHex({ l: clamp(pl.l - 0.13, 0.25, 0.7), c: pl.c * 0.85, h: pl.h });
  const accent = c.accent ?? oklchToHex({ l: 0.64, c: Math.max(pl.c, 0.13), h: (pl.h + 180) % 360 } satisfies Oklch);
  return { background: bg, text, primary: p, secondary, accent };
}
