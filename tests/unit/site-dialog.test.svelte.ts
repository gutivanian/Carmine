// The website dialog in happy-dom: type an address, submit, and the palette and fonts change in one
// undoable step; a refused site leaves the dialog open with the address intact and the reason shown.
// (DOM only: layout and the real network aren't covered here; tests/site.mjs covers the reader.)
import { flushSync, mount, tick, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SiteDialog from '../../src/components/SiteDialog.svelte';
import { studio } from '../../src/lib/studio.svelte.ts';
import { toasts } from '../../src/lib/toast.svelte.ts';

// happy-dom's <dialog> lacks showModal in some versions
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.setAttribute('open', '');
};

const props = $state({ open: true });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function type(input: HTMLInputElement, text: string) {
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  flushSync();
}

afterEach(() => vi.unstubAllGlobals());

describe('SiteDialog', () => {
  it('mixes from a website', async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({
        host: 'acme.test',
        title: 'Acme',
        five: { background: '#fffaf0', text: '#1c1917', primary: '#b91c1c', secondary: '#7f1d1d', accent: '#0e7490' },
        fonts: { display: { family: 'DM Serif Display', id: 'dm-serif-display', source: 'h1' }, body: { family: 'Söhne', id: null, source: 'body' } },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const target = document.createElement('div');
    document.body.append(target);
    const before = { primary: studio.light.primary, body: studio.type.body };
    const app = mount(SiteDialog, { target, props });
    await tick();

    const input = target.querySelector('input[name=url]') as HTMLInputElement;
    const submit = target.querySelector('button[type=submit]') as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
    type(input, 'acme.test');
    expect(submit.disabled).toBe(false);
    await wait(1500); // nothing re-renders the field while you wait
    expect(input.value).toBe('acme.test');

    submit.click();
    await vi.waitFor(() => expect(props.open).toBe(false));
    expect(fetchMock).toHaveBeenCalledWith('/api/site?url=acme.test');
    expect(studio.light.primary).toBe('#b91c1c');
    expect(studio.type.display).toBe('dm-serif-display');
    expect(studio.type.body).toBe(before.body); // Söhne isn't in the catalogue: body kept
    expect(toasts.items.at(-1)?.message).toBe('Mixed from acme.test. Söhne isn’t on Google Fonts.');

    studio.undo();
    expect(studio.light.primary).toBe(before.primary);
    unmount(app);
    target.remove();
  });

  it('keeps the address and shows why when a site is refused', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ error: 'That address is private.' }, { status: 400 })));
    props.open = true;
    const target = document.createElement('div');
    document.body.append(target);
    const app = mount(SiteDialog, { target, props });
    await tick();
    const input = target.querySelector('input[name=url]') as HTMLInputElement;
    type(input, 'localhost:3000');
    (target.querySelector('form') as HTMLFormElement).requestSubmit();
    await vi.waitFor(() => expect(target.querySelector('[role=alert]')?.textContent).toBe('That address is private.'));
    expect(props.open).toBe(true);
    expect(input.value).toBe('localhost:3000');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    unmount(app);
    target.remove();
  });
});
