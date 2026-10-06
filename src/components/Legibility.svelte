<script lang="ts">
  import { oklchToHex } from '../../shared/color.ts';
  import { studio } from '../lib/studio.svelte.ts';

  let showAll = $state(false);
  const failing = $derived(studio.checks.filter((c) => !c.pass));
  const shown = $derived(showAll ? studio.checks : failing);
</script>

<section aria-labelledby="h-legibility">
  <div class="head">
    <h2 id="h-legibility">Legibility</h2>
    <span class="score" class:bad={failing.length > 0}>
      <strong>{studio.checks.length - failing.length}</strong>/{studio.checks.length} pairs
    </span>
  </div>
  <p class="lede">
    {failing.length === 0
      ? `Every text and UI pair in ${studio.scheme} clears WCAG 2 and APCA.`
      : 'Some of your own colours fall short. Derived ones are corrected automatically.'}
  </p>

  {#if shown.length}
    <ul>
      {#each shown as c (c.label)}
        <li class:fail={!c.pass}>
          <span class="sample" style:background={oklchToHex(studio.tokens[c.bg])} style:color={oklchToHex(studio.tokens[c.fg])} aria-hidden="true">Ag</span>
          <span class="label">{c.label}</span>
          <span class="nums">{c.ratio.toFixed(1)} · Lc {Math.round(Math.abs(c.lc))}</span>
          {#if !c.pass && c.fix}
            <button type="button" class="fix" onclick={() => studio.fixTextContrast()}>Fix</button>
          {:else}
            <span class="mark" class:bad={!c.pass}>{c.pass ? c.grade : 'low'}</span>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
  <button type="button" class="more" onclick={() => (showAll = !showAll)}>
    {showAll ? 'Only show problems' : `Show all ${studio.checks.length} pairs`}
  </button>
</section>

<style>
  .head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
  }
  .score {
    font-size: var(--text-xs);
    color: var(--ui-ok);
    font-variant-numeric: tabular-nums;
  }
  .score strong {
    font-size: var(--text-md);
  }
  .score.bad {
    color: var(--ui-bad);
  }
  .lede {
    margin: 4px 0 0;
    font-size: var(--text-xs);
    color: var(--ui-muted);
  }
  ul {
    display: grid;
    gap: 2px;
    margin: 10px 0 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: grid;
    grid-template-columns: 34px minmax(0, 1fr) auto 42px;
    align-items: center;
    gap: 8px;
    padding: 4px 0;
    font-size: var(--text-xs);
  }
  .sample {
    display: grid;
    place-items: center;
    height: 24px;
    border-radius: 5px;
    box-shadow: inset 0 0 0 1px var(--ui-rule);
    font-weight: 700;
  }
  .label {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .fail .label {
    color: var(--ui-bad);
    font-weight: 600;
  }
  .nums {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--ui-muted);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .mark {
    justify-self: end;
    font-size: var(--text-2xs);
    font-weight: 700;
    color: var(--ui-ok);
  }
  .mark.bad {
    color: var(--ui-bad);
  }
  .fix {
    justify-self: end;
    height: 24px;
    padding: 0 9px;
    border: 1px solid var(--ui-bad);
    border-radius: var(--radius-pill);
    background: transparent;
    color: var(--ui-bad);
    font-size: var(--text-2xs);
    font-weight: 700;
  }
  .fix:hover {
    background: var(--ui-bad-soft);
  }
  .more {
    margin-top: 8px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--ui-muted);
    font-size: var(--text-xs);
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .more:hover {
    color: var(--ui-ink);
  }
</style>
