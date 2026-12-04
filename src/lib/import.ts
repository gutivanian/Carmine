// Turns a dropped or chosen image into a palette, with a toast either way.

import { paletteFromFile } from './image.ts';
import { studio } from './studio.svelte.ts';
import { toasts } from './toast.svelte.ts';

export async function importImage(file: File) {
  if (!file.type.startsWith('image/')) {
    toasts.show('That isn’t an image.', { tone: 'error' });
    return;
  }
  try {
    const five = await paletteFromFile(file);
    if (!five) throw new Error('empty');
    studio.applyFive(five, file.name);
    toasts.show(`Mixed from ${file.name}.`, { action: { label: 'Undo', run: () => studio.undo() } });
  } catch {
    toasts.show('Couldn’t read that image.', { tone: 'error' });
  }
}
