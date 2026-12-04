<script lang="ts">
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import { tick } from 'svelte';
  import { FONT_CATEGORIES, fontById, fontsFor, fontStack, type Font, type FontCategory, type FontRole } from '../../shared/type.ts';
  import { ensureFontName, nameFamily } from '../lib/fonts.ts';
  import { studio } from '../lib/studio.svelte.ts';

  let { role, label }: { role: FontRole; label: string } = $props();

  const CAT_LABEL: Record<FontCategory, string> = {
    sans: 'Sans',
    serif: 'Serif',
    slab: 'Slab',
    display: 'Display',
    hand: 'Hand',
    mono: 'Mono',
  };

  let open = $state(false);
  let query = $state('');
  let cat = $state<FontCategory | 'all'>('all');
  let active = $state(0);
  let root: HTMLDivElement;
  let trigger = $state<HTMLButtonElement>();
  let list = $state<HTMLDivElement>();

  const all = $derived(fontsFor(role));
  const cats = $derived(FONT_CATEGORIES.filter((c) => all.some((f) => f.category === c)));
  const current = $derived(fontById(studio.type[role]));
  const results = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return all.filter((f) => (cat === 'all' || f.category === cat) && (!q || f.family.toLowerCase().includes(q)));
  });

  $effect(() => {
    void results;
    active = 0;
  });

  async function show() {
    open = true;
    query = '';
    cat = 'all';
    await tick();
    root.querySelector<HTMLInputElement>('input')?.focus();
    // Start the list at the current family.
    const i = results.findIndex((f) => f.id === current.id);
    if (i >= 0) {
      active = i;
      await tick();
      list?.querySelector('.active')?.scrollIntoView({ block: 'center' });
    }
  }

  function close(refocus = true) {
    open = false;
    if (refocus) trigger?.focus();
  }

  function pick(font: Font) {
    if (font.id !== current.id) studio.setFont(role, font.id);
    close();
  }

  async function onkeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!results.length) return;
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
      await tick();
      list?.querySelector('.active')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[active]) pick(results[active]);
    }
  }

  function onwindowdown(e: PointerEvent) {
    if (open && !root.contains(e.target as Node)) close(false);
  }

  /** Fetch a row's name glyphs once it scrolls into view. */
  function lazyName(node: HTMLElement, font: Font) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((x) => x.isIntersecting)) {
          ensureFontName(font);
          io.disconnect();
        }
      },
      { root: list, rootMargin: '120px 0px' },
    );
    io.observe(node);
    return { destroy: () => io.disconnect() };
  }
</script>

<svelte:window onpointerdown={onwindowdown} />

<div class="picker" bind:this={root}>
  <span class="lab" id="fp-{role}">{label}</span>
  <button
    type="button"
    class="current"
    aria-haspopup="listbox"
    aria-expanded={open}
    aria-labelledby="fp-{role} fp-{role}-value"
    bind:this={trigger}
    onclick={() => (open ? close() : show())}
  >
    <span id="fp-{role}-value" style:font-family={fontStack(current)}>{current.family}</span>
    <ChevronDown size={14} strokeWidth={2} aria-hidden="true" />
  </button>

  {#if open}
    <div class="pop">
      <input
        type="search"
        placeholder="Search {all.length}"
        aria-label="Search {label.toLowerCase()} fonts"
        aria-controls="fp-{role}-list"
        aria-activedescendant={results[active] ? `fp-${role}-${results[active].id}` : undefined}
        autocomplete="off"
        spellcheck="false"
        bind:value={query}
        {onkeydown}
      />
      {#if cats.length > 1}
        <div class="cats" role="group" aria-label="Category">
          <button type="button" class:on={cat === 'all'} aria-pressed={cat === 'all'} onclick={() => (cat = 'all')}>All</button>
          {#each cats as c (c)}
            <button type="button" class:on={cat === c} aria-pressed={cat === c} onclick={() => (cat = c)}>{CAT_LABEL[c]}</button>
          {/each}
        </div>
      {/if}
      <div class="list" role="listbox" id="fp-{role}-list" aria-label="{label} fonts" bind:this={list}>
        {#each results as font, i (font.id)}
          <button
            type="button"
            role="option"
            id="fp-{role}-{font.id}"
            tabindex="-1"
            class:active={i === active}
            aria-selected={font.id === current.id}
            style:font-family="'{nameFamily(font)}', {fontStack(font)}"
            use:lazyName={font}
            onpointermove={() => (active = i)}
            onclick={() => pick(font)}
          >
            <span class="name">{font.family}</span>
            <span class="cat">{CAT_LABEL[font.category]}</span>
          </button>
        {:else}
          <p class="none">No match</p>
        {/each}
      </div>
    </div>
  {/if}
</div>

<style>
  .picker {
    display: grid;
    grid-template-columns: 76px minmax(0, 1fr);
    align-items: center;
    gap: 10px;
  }
  .lab {
    font-size: var(--text-xs);
    font-weight: 600;
  }
  .current {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    height: 32px;
    min-width: 0;
    padding: 0 8px;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-sm);
    background: var(--ui-paper);
    color: var(--ui-ink);
    font-size: var(--text-sm);
    text-align: left;
  }
  .current:hover,
  .current[aria-expanded='true'] {
    border-color: var(--ui-rule-strong);
  }
  .current span {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .current :global(svg) {
    flex: none;
    color: var(--ui-muted);
  }

  .pop {
    grid-column: 1 / -1;
    display: grid;
    gap: 8px;
    padding: 8px;
    border: 1px solid var(--ui-rule-strong);
    border-radius: var(--radius-md);
    background: var(--ui-paper);
    box-shadow: var(--ui-shadow);
  }
  input {
    height: 32px;
    padding: 0 10px;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-sm);
    background: var(--ui-paper-2);
    font-size: var(--text-sm);
  }
  .cats {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .cats button {
    height: 24px;
    padding: 0 9px;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-pill);
    background: var(--ui-paper);
    color: var(--ui-muted);
    font-size: var(--text-2xs);
    font-weight: 600;
  }
  .cats button.on {
    border-color: var(--ui-ink);
    background: var(--ui-ink);
    color: var(--ui-on-ink);
  }
  .list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    max-height: 288px;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
  }
  [role='option'] {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    min-width: 0;
    min-height: 36px;
    padding: 6px 8px;
    border: 0;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--ui-ink);
    font-size: 1.0625rem;
    text-align: left;
  }
  [role='option'].active {
    background: var(--ui-paper-3);
  }
  [role='option'][aria-selected='true'] {
    box-shadow: inset 3px 0 0 var(--ui-carmine);
  }
  .name {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .cat {
    flex: none;
    font-family: var(--font-ui);
    font-size: var(--text-2xs);
    color: var(--ui-muted);
  }
  .none {
    margin: 0;
    padding: 10px 8px;
    font-size: var(--text-xs);
    color: var(--ui-muted);
  }
</style>
