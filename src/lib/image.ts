// Reads an image file into a small canvas and hands its pixels to the extractor.

import { clusterPixels, pigmentsFrom } from '../../shared/extract.ts';
import type { Five } from '../../shared/palette.ts';

const SIDE = 96;

function load(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('unreadable'));
    };
    img.src = url;
  });
}

/** Five pigments from an image (PNG, JPEG, WebP, GIF, SVG…), or null if it has no usable pixels. */
export async function paletteFromFile(file: File): Promise<Five | null> {
  const img = await load(file);
  const w0 = img.naturalWidth || SIDE;
  const h0 = img.naturalHeight || SIDE;
  const k = Math.min(1, SIDE / Math.max(w0, h0));
  const w = Math.max(1, Math.round(w0 * k));
  const h = Math.max(1, Math.round(h0 * k));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);
  return pigmentsFrom(clusterPixels(ctx.getImageData(0, 0, w, h).data, 8));
}
