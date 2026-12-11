// Mix from a website: ask /api/site to read its colours and fonts, then apply them as one step.

import type { Five } from '../../shared/palette.ts';
import type { FontRole } from '../../shared/type.ts';
import { studio } from './studio.svelte.ts';
import { toasts } from './toast.svelte.ts';

type SiteFont = { family: string; id: string | null; source: string } | undefined;
export type SiteResult = { host: string; title: string; five: Five; fonts: Partial<Record<FontRole, SiteFont>> };

/** Resolves to null on success, or a short error to show next to the field. */
export async function importSite(url: string): Promise<string | null> {
  let res: Response;
  try {
    res = await fetch(`/api/site?url=${encodeURIComponent(url.trim())}`);
  } catch {
    return 'Couldn’t reach Carmine’s reader.';
  }
  const body = (await res.json().catch(() => null)) as (SiteResult & { error?: string }) | null;
  if (!res.ok || !body?.five) return body?.error ?? 'Couldn’t read that site.';
  const ids = Object.fromEntries(Object.entries(body.fonts).map(([role, f]) => [role, f?.id ?? null])) as Partial<Record<FontRole, string | null>>;
  studio.applySite(body.five, ids);
  const missing = [...new Set(Object.values(body.fonts).filter((f) => f && !f.id).map((f) => f!.family))];
  toasts.show(`Mixed from ${body.host}.${missing.length ? ` ${missing.join(', ')} ${missing.length > 1 ? 'aren’t' : 'isn’t'} on Google Fonts.` : ''}`, {
    action: { label: 'Undo', run: () => studio.undo() },
  });
  return null;
}
