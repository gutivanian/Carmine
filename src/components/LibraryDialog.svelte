<script lang="ts">
  import X from '@lucide/svelte/icons/x';
  import { colorName } from '../../shared/color.ts';
  import { pairFromFive, resolveRoles } from '../../shared/palette.ts';
  import { PRESETS } from '../../shared/presets.ts';
  import { shadowCss } from '../../shared/shape.ts';
  import { STYLES, type Style } from '../../shared/styles.ts';
  import { fontById, fontStack } from '../../shared/type.ts';
  import { ensureFontSample, sampleFamily } from '../lib/fonts.ts';
  import { studio, type SavedPalette } from '../lib/studio.svelte.ts';
  import { toasts } from '../lib/toast.svelte.ts';
  import Segmented from './Segmented.svelte';
  import Toasts from './Toasts.svelte';

  let { open = $bindable(false) }: { open: boolean } = $props();

  let dialog: HTMLDialogElement;
  let tab = $state<'styles' | 'collection' | 'saved'>('collection');

  $effect(() => {
    if (open && tab === 'styles') for (const st of STYLES) ensureFontSample(fontById(st.pairing.display));
  });

  function pickStyle(st: Style) {
    studio.applyStyle(st);
    open = false;
  }
  let name = $state('');

  const ORDER = ['background', 'text', 'primary', 'secondary', 'accent'] as const;

  $effect(() => {
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    toasts.host = open ? 'library' : 'page';
  });

  function pick(p: (typeof PRESETS)[number] | SavedPalette) {
    studio.applyPreset(p);
    open = false;
  }

  function save(e: SubmitEvent) {
    e.preventDefault();
    try {
      studio.save(name);
      name = '';
    } catch (err) {
      toasts.show(err instanceof Error ? err.message : 'Couldn’t save the palette.', { tone: 'error' });
    }
  }

  function remove(s: SavedPalette) {
    const undo = studio.removeSaved(s.id, (msg) => toasts.show(msg, { tone: 'error' }));
    toasts.show(`Removed “${s.name}”.`, { action: { label: 'Undo', run: undo } });
  }
</script>

<dialog
  bind:this={dialog}
  aria-labelledby="library-title"
  onclose={() => (open = false)}
  onclick={(e) => {
    if (e.target === dialog) open = false;
  }}
>
  <div class="sheet">
    <header>
      <div>
        <h2 id="library-title">Library</h2>
        <p>Pick a palette as a starting point — every pigment stays editable afterwards.</p>
      </div>
      <button type="button" class="btn btn-icon" onclick={() => (open = false)}>
        <X strokeWidth={1.75} /><span class="sr-only">Close</span>
      </button>
    </header>

    <div class="tabs">
      <Segmented
        label="Library section"
        value={tab}
        onchange={(v) => (tab = v)}
        options={[
          { value: 'collection', label: 'Collection' },
          { value: 'styles', label: 'Styles' },
          { value: 'saved', label: `Your palettes${studio.saved.length ? ` · ${studio.saved.length}` : ''}` },
        ]}
      />
    </div>

    <div class="body">
      {#if tab === 'styles'}
        <ul class="grid">
          {#each STYLES as st (st.id)}
            {@const set = pairFromFive(st.roles)[studio.scheme]}
            {@const display = fontById(st.pairing.display)}
            <li>
              <button type="button" class="card" onclick={() => pickStyle(st)}>
                <span
                  class="sheet-art style-art"
                  style:background={set.background}
                  style:border-radius="{Math.min(st.shape.radius, 18)}px"
                  style:box-shadow={shadowCss(st.shape.shadow)}
                  style:outline="{st.shape.border}px solid color-mix(in oklch, {set.text} 22%, transparent)"
                  style:--c-fg={set.text}
                  style:--c-primary={set.primary}
                  aria-hidden="true"
                >
                  <span class="title" style:color={set.text} style:font-family="'{sampleFamily(display)}', {fontStack(display)}">Aa</span>
                  <span class="style-btn" style:background={set.primary} style:border-radius={st.shape.pill ? '999px' : `${Math.round((8 * st.shape.radius) / 14)}px`}></span>
                  <span class="drops">
                    {#each ['secondary', 'accent'] as const as k (k)}<span style:background={set[k]}></span>{/each}
                  </span>
                </span>
                <span class="name">{st.name}</span>
                <span class="meta">{display.family} · {fontById(st.pairing.body).family}</span>
              </button>
            </li>
          {/each}
        </ul>
      {:else if tab === 'collection'}
        <ul class="grid">
          {#each PRESETS as p (p.id)}
            {@const set = pairFromFive(p.roles)[studio.scheme]}
            <li>
              <button type="button" class="card" onclick={() => pick(p)}>
                <span class="sheet-art" style:background={set.background} aria-hidden="true">
                  <span class="title" style:color={set.text}>Aa</span>
                  <span class="drops">
                    {#each ['primary', 'secondary', 'accent'] as const as k (k)}<span style:background={set[k]}></span>{/each}
                  </span>
                </span>
                <span class="name">{p.name}</span>
              </button>
            </li>
          {/each}
        </ul>
      {:else}
        <form class="save" onsubmit={save}>
          <label class="sr-only" for="save-name">Name</label>
          <input id="save-name" class="text" placeholder={colorName(studio.light.primary)} bind:value={name} maxlength="60" />
          <button type="submit" class="btn btn-ink">Save current palette</button>
        </form>
        {#if !studio.savedLoaded}
          <p class="empty">Loading…</p>
        {:else if studio.saved.length === 0}
          <p class="empty">No palettes saved yet. They’re kept in this browser, so they’ll be here next time you open Carmine here.</p>
        {:else}
          <ul class="grid">
            {#each studio.saved as s (s.id)}
              {@const r = resolveRoles(s, studio.scheme)}
              <li class="saved">
                <button type="button" class="card" onclick={() => pick(s)}>
                  <span class="sheet-art" style:background={r.background} aria-hidden="true">
                    <span class="title" style:color={r.text}>Aa</span>
                    <span class="drops">
                      {#each ORDER.slice(2) as k (k)}<span style:background={r[k]}></span>{/each}
                    </span>
                  </span>
                  <span class="name">{s.name}</span>
                </button>
                <button type="button" class="remove" title="Remove {s.name}" onclick={() => remove(s)}>
                  <X size={12} strokeWidth={2.25} /><span class="sr-only">Remove {s.name}</span>
                </button>
              </li>
            {/each}
          </ul>
        {/if}
      {/if}
    </div>
  </div>
  <Toasts host="library" />
</dialog>

<style>
  dialog {
    width: min(820px, calc(100% - 32px));
    max-height: min(760px, calc(100dvh - 32px));
    padding: 0;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-lg);
    background: var(--ui-paper);
    color: var(--ui-ink);
    box-shadow: var(--ui-shadow);
    overflow: hidden;
  }
  dialog::backdrop {
    background: var(--ui-scrim);
  }
  dialog[open] {
    animation: rise var(--dur-med) var(--ease-out);
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  .sheet {
    display: grid;
    grid-template-rows: auto auto minmax(0, 1fr);
    max-height: min(760px, calc(100dvh - 32px));
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--space-md);
    padding: var(--space-lg) var(--space-lg) var(--space-sm);
  }
  h2 {
    margin: 0;
    font-family: var(--font-mark);
    font-size: 1.5rem;
    font-weight: 600;
    letter-spacing: -0.02em;
  }
  header p {
    margin: 4px 0 0;
    font-size: var(--text-sm);
    color: var(--ui-muted);
  }
  .tabs {
    padding: 0 var(--space-lg) var(--space-sm);
  }
  .body {
    overflow-y: auto;
    padding: var(--space-xs) var(--space-lg) var(--space-lg);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--space-sm);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  @media (max-width: 640px) {
    .grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  .card {
    display: grid;
    gap: 8px;
    width: 100%;
    padding: 0;
    border: 0;
    background: none;
    text-align: left;
  }
  .sheet-art {
    position: relative;
    display: block;
    aspect-ratio: 4 / 3;
    border-radius: var(--radius-md);
    box-shadow: inset 0 0 0 1px var(--ui-swatch-edge);
    transition: transform var(--dur-short) var(--ease-out);
  }
  .card:hover .sheet-art {
    transform: translateY(-2px);
  }
  .title {
    position: absolute;
    left: 12px;
    top: 8px;
    font-family: var(--font-mark);
    font-size: 1.75rem;
    font-weight: 600;
    letter-spacing: -0.03em;
  }
  .drops {
    position: absolute;
    left: 12px;
    bottom: 12px;
    display: flex;
  }
  .drops span {
    width: 26px;
    height: 26px;
    margin-right: -7px;
    border-radius: 999px;
    box-shadow: 0 0 0 2px var(--ui-swatch-edge);
  }
  .name {
    font-size: var(--text-sm);
    font-weight: 600;
  }
  .style-art {
    outline-offset: -1px;
  }
  .style-art .title {
    /* the "Aa" subset is the family's regular cut; don't fake a bold */
    font-weight: 400;
    letter-spacing: 0;
  }
  .style-btn {
    position: absolute;
    right: 12px;
    bottom: 15px;
    width: 46px;
    height: 20px;
  }
  .meta {
    margin-top: -6px;
    overflow: hidden;
    font-size: var(--text-2xs);
    color: var(--ui-muted);
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .saved {
    position: relative;
  }
  .remove {
    position: absolute;
    top: 6px;
    right: 6px;
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-pill);
    background: var(--ui-paper);
    color: var(--ui-ink);
  }
  .save {
    display: flex;
    gap: var(--space-xs);
    margin-bottom: var(--space-md);
    flex-wrap: wrap;
  }
  .text {
    flex: 1 1 200px;
    height: 34px;
    padding: 0 10px;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-sm);
    background: var(--ui-paper);
    font-size: var(--text-sm);
  }
  .text:focus {
    outline: 2px solid var(--ui-focus);
    outline-offset: 0;
  }
  .empty {
    margin: 0;
    padding: var(--space-md);
    border: 1px dashed var(--ui-rule);
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    color: var(--ui-muted);
  }
</style>
