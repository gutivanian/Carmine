<script lang="ts">
  import Lock from '@lucide/svelte/icons/lock';
  import LockOpen from '@lucide/svelte/icons/lock-open';
  import { colorName, hexToOklch, wcagRatio } from '../../shared/color.ts';
  import { STATUS_KEYS, type FiveKey, type RoleKey } from '../../shared/palette.ts';
  import { studio } from '../lib/studio.svelte.ts';
  import OklchEditor from './OklchEditor.svelte';

  let {
    role,
    label,
    open,
    ontoggle,
    compact = false,
  }: { role: RoleKey; label: string; open: boolean; ontoggle: () => void; compact?: boolean } = $props();

  let traceTimer: ReturnType<typeof setTimeout> | undefined;
  let el: HTMLDivElement;

  // When a chip is opened from elsewhere (the slim strip), bring it into view.
  $effect(() => {
    if (open) el?.scrollIntoView({ block: 'nearest' });
  });

  const value = $derived(studio.roles[role]);
  const owned = $derived(studio.owns(role));
  const lch = $derived(hexToOklch(value));
  const inkLight = $derived(wcagRatio('#ffffff', value) >= wcagRatio('#161616', value));
  const isStatus = $derived((STATUS_KEYS as readonly string[]).includes(role));
  const five = $derived(isStatus ? null : (role as FiveKey));
  const locked = $derived(five ? !!studio.locks[five] : false);

  function trace(on: boolean) {
    clearTimeout(traceTimer);
    if (!on) studio.spotlight = null;
    else traceTimer = setTimeout(() => (studio.spotlight = role), 300);
  }

  /** Take a derived pigment into your own hands. */
  function own() {
    if (role === 'secondary' || role === 'accent') {
      if (studio.flags.single) studio.setScheme('trio');
      else studio.toggleRole(role);
    } else studio.setScheme('pair');
    if (!open) ontoggle();
  }
</script>

<div
  bind:this={el}
  class="chip"
  class:compact
  class:derived={!owned}
  class:open
  class:locked
  role="group"
  aria-label="{label} pigment"
  onmouseenter={() => trace(true)}
  onmouseleave={() => trace(false)}
>
  <button
    type="button"
    class="face"
    class:ink-light={inkLight}
    style:background={value}
    aria-expanded={owned ? open : undefined}
    title={owned ? `Adjust ${label.toLowerCase()} for the ${studio.scheme} theme` : `${label} follows your primary`}
    onclick={() => (owned ? ontoggle() : own())}
    onfocus={() => (studio.spotlight = role)}
    onblur={() => (studio.spotlight = null)}
  >
    {#if !compact}<span class="pname">{colorName(value)}</span>{/if}
    {#if locked}<span class="lock-badge" aria-hidden="true"><Lock size={11} strokeWidth={2.5} />Locked</span>{/if}
    <span class="phex">{value.slice(1).toUpperCase()}</span>
  </button>

  <div class="meta">
    <span class="role">{label}</span>
    {#if !compact}
      <span class="lch" title="OKLCH lightness, chroma, hue">
        {(lch.l * 100).toFixed(0)} · {lch.c.toFixed(2)} · {Math.round(lch.h)}°
      </span>
    {/if}
    <span class="acts">
      {#if !owned}
        <button type="button" class="act text" onclick={own}>Set by hand</button>
      {:else}
        {#if (role === 'secondary' || role === 'accent') && !studio.flags.single}
          <button type="button" class="act text" title="Derive {label.toLowerCase()} from primary again" onclick={() => studio.toggleRole(role as 'secondary')}>Follow</button>
        {/if}
        {#if five}
          <button
            type="button"
            class="act"
            class:on={locked}
            aria-pressed={locked}
            title={locked ? `Unlock — Mix will change ${label.toLowerCase()}` : `Lock — Mix keeps ${label.toLowerCase()}`}
            onclick={() => studio.toggleLock(five)}
          >
            {#if locked}<Lock size={13} strokeWidth={2} />{:else}<LockOpen size={13} strokeWidth={2} />{/if}
            <span class="act-label">{locked ? 'Locked' : 'Lock'}</span>
          </button>
        {/if}
      {/if}
    </span>
  </div>

  {#if open && owned}
    <OklchEditor {role} />
  {/if}
</div>

<style>
  .chip {
    overflow: hidden;
    border: 1px solid var(--ui-rule);
    border-radius: 10px;
    background: var(--ui-paper);
    transition: border-color var(--dur-short) var(--ease-out);
  }
  .chip:hover,
  .chip.open {
    border-color: var(--ui-rule-strong);
  }
  .chip.locked {
    border-color: var(--ui-carmine);
    box-shadow: 0 0 0 1px var(--ui-carmine);
  }
  .lock-badge {
    position: absolute;
    top: 7px;
    right: 8px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 7px;
    border-radius: var(--radius-pill);
    background: var(--ui-paper);
    color: var(--ui-ink);
    font-size: var(--text-2xs);
    font-weight: 700;
    box-shadow: var(--ui-shadow-sm);
  }
  .face {
    position: relative;
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    height: 58px;
    padding: 8px 10px;
    border: 0;
    border-radius: 0;
    color: var(--ui-swatch-ink-dark);
    text-align: left;
  }
  .face.ink-light {
    color: var(--ui-swatch-ink-light);
  }
  .derived .face::after {
    content: '';
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(-45deg, transparent 0 7px, var(--ui-hatch) 7px 8px);
  }
  .pname {
    font-family: var(--font-mark);
    font-size: 1.0625rem;
    font-weight: 600;
    letter-spacing: -0.015em;
    line-height: 1.1;
    font-variation-settings: 'opsz' 24;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .phex {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    opacity: 0.8;
  }
  .meta {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 34px;
    padding: 4px 6px 4px 10px;
  }
  .role {
    font-size: var(--text-xs);
    font-weight: 700;
  }
  .lch {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--ui-muted);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .derived .role::after {
    content: ' · follows primary';
    font-weight: 400;
    color: var(--ui-muted);
  }
  .acts {
    display: flex;
    gap: 2px;
    margin-left: auto;
  }
  .act {
    display: inline-grid;
    place-items: center;
    min-width: 26px;
    height: 26px;
    padding: 0 6px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--ui-muted);
    font-size: var(--text-2xs);
    font-weight: 600;
    white-space: nowrap;
  }
  .act:hover {
    background: var(--ui-paper-3);
    color: var(--ui-ink);
  }
  .act.on {
    color: var(--ui-carmine);
  }
  .act:has(.act-label) {
    display: inline-flex;
    gap: 4px;
  }
  .act.text {
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .compact.open {
    grid-column: 1 / -1;
  }
  .compact .face {
    height: 40px;
    padding: 6px 8px;
  }
  .compact .meta {
    min-height: 28px;
    padding: 2px 6px 2px 8px;
  }
</style>
