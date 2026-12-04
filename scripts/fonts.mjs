// Rebuilds shared/fonts.json from the Google Fonts catalogue: `npm run fonts`.
//
// Keeps families that cover Latin, aren't icon, symbol, colour or brand fonts, and records
// each one as [family, category, weights], most popular first. `weights` is the css2 wght
// value: a range ("100..900") for variable fonts, a list ("400;700") for static ones.

import { writeFileSync } from 'node:fs';

const res = await fetch('https://fonts.google.com/metadata/fonts');
if (!res.ok) throw new Error(`metadata: HTTP ${res.status}`);
const text = await res.text();
const { familyMetadataList: list } = JSON.parse(text.slice(text.indexOf('{')));

const CATEGORY = { 'Sans Serif': 'sans', Serif: 'serif', Display: 'display', Handwriting: 'hand', Monospace: 'mono' };

const keep = list.filter(
  (f) =>
    CATEGORY[f.category] &&
    f.subsets.includes('latin') &&
    (!f.primaryScript || f.primaryScript === 'Latn') &&
    !f.isBrandFont &&
    !f.colorCapabilities?.length &&
    !f.classifications?.includes('Symbols') &&
    !/\b(Icons|Symbols)\b/.test(f.family),
);

const rows = keep
  .sort((a, b) => a.popularity - b.popularity)
  .map((f) => {
    const cat = f.category === 'Serif' && f.stroke === 'Slab Serif' ? 'slab' : CATEGORY[f.category];
    const axis = f.axes?.find((a) => a.tag === 'wght');
    const upright = [...new Set(Object.keys(f.fonts).filter((k) => /^\d+$/.test(k)))].map(Number).sort((a, b) => a - b);
    const weights = axis ? `${Math.round(axis.min)}..${Math.round(axis.max)}` : (upright.length ? upright : [400]).join(';');
    return [f.family, cat, weights];
  });

writeFileSync(new URL('../shared/fonts.json', import.meta.url), JSON.stringify(rows) + '\n');
console.log(`${rows.length} families`);
