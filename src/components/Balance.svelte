<script lang="ts">
  import { oklchToHex } from '../../shared/color.ts';
  import { studio, type Coverage } from '../lib/studio.svelte.ts';

  const SEGMENTS: { key: keyof Coverage; label: string; token: 'surface' | 'primary' | 'secondary' | 'accent' | 'warning' }[] = [
    { key: 'neutral', label: 'Neutrals', token: 'surface' },
    { key: 'primary', label: 'Primary', token: 'primary' },
    { key: 'secondary', label: 'Secondary', token: 'secondary' },
    { key: 'accent', label: 'Accent', token: 'accent' },
    { key: 'status', label: 'Status', token: 'warning' },
  ];

  const pct = (v: number) => `${Math.round(v * 100)}%`;

  const verdict = $derived.by(() => {
    const cov = studio.coverage;
    if (!cov) return null;
    const colour = 1 - cov.neutral;
    if (cov.accent > 0.12) return { ok: false, text: `Accent covers ${pct(cov.accent)} of this view. It reads best as a highlight, around 10% or less.` };
    if (colour > 0.45) return { ok: false, text: `Colour covers ${pct(colour)} of this view — busy. Let neutrals carry more of it.` };
    return { ok: true, text: `Neutrals carry ${pct(cov.neutral)} of this view, colour ${pct(colour)}. Close to the 60-30-10 rhythm.` };
  });
</script>

<section aria-labelledby="h-balance">
  <div class="head">
    <h2 id="h-balance">Balance</h2>
    <span class="live">measured on screen</span>
  </div>

  {#if studio.coverage}
    {@const cov = studio.coverage}
    <div class="bar" role="img" aria-label={SEGMENTS.map((s) => `${s.label} ${pct(cov[s.key])}`).join(', ')}>
      {#each SEGMENTS as s (s.key)}
        {#if cov[s.key] > 0.004}
          <span style:width="{cov[s.key] * 100}%" style:background={oklchToHex(studio.tokens[s.token])}></span>
        {/if}
      {/each}
    </div>
    <ul class="legend">
      {#each SEGMENTS as s (s.key)}
        {#if s.key !== 'status' || cov.status > 0}
          <li>
            <span class="key" style:background={oklchToHex(studio.tokens[s.token])}></span>
            {s.label}
            <span class="v">{pct(cov[s.key])}</span>
          </li>
        {/if}
      {/each}
    </ul>
    {#if verdict}<p class="verdict" class:warn={!verdict.ok}>{verdict.text}</p>{/if}
  {:else}
    <p class="verdict">Scroll the preview into view to measure.</p>
  {/if}
</section>

<style>
  .head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  .live {
    font-size: var(--text-2xs);
    color: var(--ui-muted);
  }
  .bar {
    display: flex;
    height: 12px;
    margin-top: 10px;
    border-radius: 999px;
    overflow: hidden;
    box-shadow: inset 0 0 0 1px var(--ui-swatch-edge);
  }
  .bar span {
    transition: width var(--dur-med) var(--ease-out);
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
    font-size: var(--text-xs);
  }
  .legend li {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .key {
    width: 9px;
    height: 9px;
    border-radius: 3px;
    box-shadow: inset 0 0 0 1px var(--ui-swatch-edge);
  }
  .v {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--ui-muted);
  }
  .verdict {
    margin: 8px 0 0;
    font-size: var(--text-xs);
    color: var(--ui-muted);
  }
  .verdict.warn {
    color: var(--ui-warn);
  }
</style>
