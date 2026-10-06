// Builds the favicon / app-icon set from brand/Carmine_Icon.png.
// The source has wide transparent margins, so trim it and re-square it first.
// Run with: npm run icons

import sharp from 'sharp';

const SRC = 'brand/Carmine_Icon.png';
const OUT = 'public/icons';
// 256-colour palette PNGs with light dithering: ~75% smaller and visually identical at icon sizes.
const PNG = { palette: true, quality: 90, effort: 10, compressionLevel: 9 };

const trimmed = await sharp(SRC).trim({ threshold: 10 }).toBuffer({ resolveWithObject: true });
const side = Math.max(trimmed.info.width, trimmed.info.height);
const square = await sharp(trimmed.data)
  .extend({
    top: Math.floor((side - trimmed.info.height) / 2),
    bottom: Math.ceil((side - trimmed.info.height) / 2),
    left: Math.floor((side - trimmed.info.width) / 2),
    right: Math.ceil((side - trimmed.info.width) / 2),
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  })
  .png()
  .toBuffer();

const sizes = { 'icon-32.png': 32, 'icon-64.png': 64, 'icon-192.png': 192, 'icon-512.png': 512 };
for (const [name, size] of Object.entries(sizes)) {
  await sharp(square).resize(size, size).png(PNG).toFile(`${OUT}/${name}`);
}
// iOS ignores transparency and fills it with black, so give the touch icon a light backdrop.
await sharp(square)
  .resize(160, 160)
  .extend({ top: 10, bottom: 10, left: 10, right: 10, background: '#f7f1ef' })
  .flatten({ background: '#f7f1ef' })
  .png(PNG)
  .toFile(`${OUT}/apple-touch-icon.png`);

// Wordmark for the top bar. The source text is deep carmine, which disappears on a dark UI,
// so the dark variant repaints the text (everything right of the icon) in a pale rose.
const LOGO = 'brand/Carmine_Icon_With_Text.png';
const logo = await sharp(LOGO).trim({ threshold: 10 }).raw().toBuffer({ resolveWithObject: true });
const { width: lw, height: lh } = logo.info;
// First fully transparent column after the icon marks where the wordmark text starts.
let textStart = 0;
for (let x = 0; x < lw && !textStart; x++) {
  let empty = true;
  for (let y = 0; y < lh && empty; y++) if (logo.data[(y * lw + x) * 4 + 3] > 40) empty = false;
  if (empty && x > lh * 0.5) textStart = x;
}
const dark = Buffer.from(logo.data);
for (let y = 0; y < lh; y++) {
  for (let x = textStart; x < lw; x++) {
    const i = (y * lw + x) * 4;
    dark[i] = 0xf6;
    dark[i + 1] = 0xe4;
    dark[i + 2] = 0xe8;
  }
}
const LOGO_H = 96; // 3× the 32px display height
await sharp(logo.data, { raw: logo.info }).resize({ height: LOGO_H }).png(PNG).toFile(`${OUT}/logo-light.png`);
await sharp(dark, { raw: logo.info }).resize({ height: LOGO_H }).png(PNG).toFile(`${OUT}/logo-dark.png`);
console.log(`logo ${lw}×${lh}, text starts at x=${textStart}`);

console.log(`icons written to ${OUT}/ (source ${trimmed.info.width}×${trimmed.info.height} → ${side}² square)`);
