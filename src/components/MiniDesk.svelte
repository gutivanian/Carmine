<script lang="ts">
  import PanelRightOpen from '@lucide/svelte/icons/panel-right-open';
  import type { RoleKey } from '../../shared/palette.ts';
  import { studio } from '../lib/studio.svelte.ts';

  const ROLES: [RoleKey, string][] = [
    ['background', 'Background'],
    ['text', 'Text'],
    ['primary', 'Primary'],
    ['secondary', 'Secondary'],
    ['accent', 'Accent'],
  ];
  const STATUS: [RoleKey, string][] = [
    ['success', 'Success'],
    ['warning', 'Warning'],
    ['error', 'Error'],
    ['info', 'Info'],
  ];
  const shown = $derived(studio.flags.status ? [...ROLES, ...STATUS] : ROLES);
</script>

<div class="mini">
  <button type="button" class="tool" title="Show pigments (P)" onclick={() => studio.setDesk(true)}>
    <PanelRightOpen size={18} strokeWidth={1.75} /><span class="sr-only">Show pigments</span>
  </button>

  <ul aria-label="Pigments">
    {#each shown as [role, label] (role)}
      <li>
        <button
          type="button"
          class="drop"
          class:derived={!studio.owns(role)}
          class:small={STATUS.some(([r]) => r === role)}
          style:background={studio.roles[role]}
          title="{label} {studio.roles[role].toUpperCase()}{studio.owns(role) ? '' : ' · follows primary'}"
          onclick={() => studio.editChip(role)}
          onmouseenter={() => (studio.spotlight = role)}
          onmouseleave={() => (studio.spotlight = null)}
          onfocus={() => (studio.spotlight = role)}
          onblur={() => (studio.spotlight = null)}
        >
          <span class="sr-only">Edit {label}</span>
        </button>
      </li>
    {/each}
  </ul>

  <span class="rule" aria-hidden="true"></span>

  <button
    type="button"
    class="score"
    class:bad={studio.failing > 0}
    title={studio.failing ? `${studio.failing} pairs below target — open the desk to fix` : 'Every pair is legible'}
    onclick={() => studio.setDesk(true)}
  >
    {studio.checks.length - studio.failing}<span>/{studio.checks.length}</span>
  </button>
</div>

<style>
  .mini {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 12px 0 16px;
  }
  ul {
    display: grid;
    gap: 8px;
    margin: 4px 0 0;
    padding: 0;
    list-style: none;
    justify-items: center;
  }
  .drop {
    position: relative;
    display: block;
    width: 34px;
    height: 34px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    box-shadow: inset 0 0 0 1px var(--ui-swatch-edge);
    transition: transform var(--dur-short) var(--ease-out);
  }
  .drop.small {
    width: 24px;
    height: 24px;
  }
  .drop:hover {
    transform: scale(1.08);
  }
  .drop.derived::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: repeating-linear-gradient(-45deg, transparent 0 5px, var(--ui-hatch) 5px 6px);
  }
  .rule {
    width: 24px;
    height: 1px;
    background: var(--ui-rule);
  }
  .tool {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    padding: 0;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-sm);
    background: var(--ui-paper);
    color: var(--ui-ink);
    transition:
      background-color var(--dur-short) var(--ease-out),
      border-color var(--dur-short) var(--ease-out);
  }
  .tool:hover {
    background: var(--ui-paper-2);
    border-color: var(--ui-rule-strong);
  }
  .score {
    padding: 2px 6px;
    border: 0;
    border-radius: var(--radius-pill);
    background: var(--ui-ok-soft);
    color: var(--ui-ok);
    font-size: var(--text-xs);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .score span {
    font-weight: 400;
    opacity: 0.8;
  }
  .score.bad {
    background: var(--ui-bad-soft);
    color: var(--ui-bad);
  }
</style>
