<script lang="ts" generics="T extends string">
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import type { Component } from 'svelte';

  type Option = { value: T; label: string; group?: string; note?: string };

  let {
    label,
    value,
    options,
    icon: Icon,
    onchange,
  }: { label: string; value: T; options: readonly Option[]; icon?: Component; onchange: (v: T) => void } = $props();

  const groups = $derived.by(() => {
    const out: { name: string | undefined; items: Option[] }[] = [];
    for (const o of options) {
      const last = out.at(-1);
      if (last && last.name === o.group) last.items.push(o);
      else out.push({ name: o.group, items: [o] });
    }
    return out;
  });
</script>

<label class="pick" title={label}>
  {#if Icon}<Icon size={15} strokeWidth={1.75} aria-hidden="true" />{/if}
  <span class="sr-only">{label}</span>
  <select {value} class:with-icon={!!Icon} onchange={(e) => onchange(e.currentTarget.value as T)}>
    {#each groups as g, i (g.name ?? i)}
      {#if g.name}
        <optgroup label={g.name}>
          {#each g.items as o (o.value)}<option value={o.value}>{o.label}{o.note ? ` · ${o.note}` : ''}</option>{/each}
        </optgroup>
      {:else}
        {#each g.items as o (o.value)}<option value={o.value}>{o.label}{o.note ? ` · ${o.note}` : ''}</option>{/each}
      {/if}
    {/each}
  </select>
  <span class="chev" aria-hidden="true"><ChevronDown size={14} strokeWidth={2} /></span>
</label>

<style>
  .pick {
    position: relative;
    display: inline-flex;
    align-items: center;
    min-width: 0;
    color: var(--ui-muted);
  }
  .pick > :global(svg) {
    position: absolute;
    left: 10px;
    pointer-events: none;
  }
  select {
    appearance: none;
    max-width: 100%;
    height: 34px;
    padding: 0 30px 0 12px;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-sm);
    background: var(--ui-paper);
    color: var(--ui-ink);
    font-size: var(--text-sm);
    font-weight: 600;
    text-overflow: ellipsis;
    cursor: pointer;
    transition: border-color var(--dur-short) var(--ease-out);
  }
  select.with-icon {
    padding-left: 32px;
  }
  select:hover {
    border-color: var(--ui-rule-strong);
  }
  .chev {
    position: absolute;
    right: 10px;
    display: grid;
    pointer-events: none;
  }
</style>
