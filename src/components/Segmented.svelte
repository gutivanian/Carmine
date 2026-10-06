<script lang="ts" generics="T extends string">
  import type { Component } from 'svelte';

  type Option = { value: T; label: string; icon?: Component; hint?: string };

  let {
    options,
    value,
    label,
    onchange,
    iconOnly = false,
    stretch = false,
  }: {
    options: Option[];
    value: T;
    label: string;
    onchange: (v: T) => void;
    iconOnly?: boolean;
    stretch?: boolean;
  } = $props();

  let root: HTMLDivElement;

  function onkeydown(e: KeyboardEvent) {
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const i = options.findIndex((o) => o.value === value);
    const n = options.length;
    const next =
      e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (i - 1 + n) % n : (i + 1) % n;
    onchange(options[next].value);
    queueMicrotask(() => root.querySelectorAll<HTMLButtonElement>('[role=radio]')[next]?.focus());
  }
</script>

<!-- Arrow-key handling lives on the group; focus sits on the checked radio (roving tabindex). -->
<!-- svelte-ignore a11y_interactive_supports_focus -->
<div class="seg" class:stretch role="radiogroup" aria-label={label} bind:this={root} {onkeydown}>
  {#each options as o (o.value)}
    {@const on = o.value === value}
    <button
      type="button"
      role="radio"
      aria-checked={on}
      tabindex={on ? 0 : -1}
      title={o.hint ?? (iconOnly ? o.label : undefined)}
      class:on
      onclick={() => onchange(o.value)}
    >
      {#if o.icon}<o.icon size={15} strokeWidth={1.75} aria-hidden="true" />{/if}
      {#if iconOnly}<span class="sr-only">{o.label}</span>{:else}<span>{o.label}</span>{/if}
    </button>
  {/each}
</div>

<style>
  .seg {
    display: inline-flex;
    padding: 3px;
    gap: 2px;
    border-radius: var(--radius-sm);
    background: var(--ui-paper-3);
    min-width: 0;
  }
  .seg.stretch {
    display: flex;
  }
  .stretch button {
    flex: 1 1 0;
  }
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 28px;
    padding: 0 10px;
    border: 0;
    border-radius: 4px;
    background: transparent;
    color: var(--ui-muted);
    font-size: var(--text-sm);
    font-weight: 500;
    white-space: nowrap;
    min-width: 0;
    transition:
      background-color var(--dur-short) var(--ease-out),
      color var(--dur-short) var(--ease-out);
  }
  button:hover {
    color: var(--ui-ink);
  }
  button.on {
    background: var(--ui-paper);
    color: var(--ui-ink);
    box-shadow: var(--ui-shadow-sm);
  }
  button:focus-visible {
    outline-offset: 0;
  }
</style>
