<script lang="ts">
  import { CAT_SLOTS } from '../../shared/dataviz.ts';
  import { studio } from '../lib/studio.svelte.ts';

  const d = $derived(studio.data);
  const r = $derived(d.report);
</script>

<section aria-labelledby="h-data">
  <div class="head">
    <h2 id="h-data">Chart colours</h2>
    <span class="score" class:bad={!r.pass}>{r.pass ? 'colour-blind safe' : 'check'}</span>
  </div>
  <p class="lede">
    Mixed from your pigments for charts, slides and BI. Series use them in this order; the theme follows the {studio.scheme}
    surface.
  </p>

  <p class="label">Categorical · series 1–{d.categorical.length}</p>
  <ol class="cats">
    {#each d.categorical as hex, i (i)}
      <li title="Series {i + 1} · {hex.toUpperCase()}">
        <span class="sw" style:background={hex}></span>
        <span class="n">{i + 1}</span>
      </li>
    {/each}
  </ol>

  <p class="label">Sequential · low → high</p>
  <div class="ramp" role="img" aria-label="Sequential scale, {d.sequential.length} steps">
    {#each d.sequential as hex, i (i)}<span style:background={hex} title={hex.toUpperCase()}></span>{/each}
  </div>

  <p class="label">Diverging · below → baseline → above</p>
  <div class="ramp" role="img" aria-label="Diverging scale, {d.diverging.length} steps">
    {#each d.diverging as hex, i (i)}<span style:background={hex} title={hex.toUpperCase()}></span>{/each}
  </div>

  <p class="verdict" class:warn={!r.pass}>
    {#if r.pass}
      Neighbouring series stay apart for red–green colour blindness (worst ΔE {r.cvd.toFixed(1)}, target 8) and typical
      vision (ΔE {r.normal.toFixed(1)}, floor 15), all at 3:1 on the card.
    {:else if d.categorical.length < CAT_SLOTS}
      Only {d.categorical.length} distinct series colours fit these pigments — fold extra series into “Other”.
    {:else}
      Closest neighbours: ΔE {r.cvd.toFixed(1)} colour-blind / {r.normal.toFixed(1)} typical{r.lowContrast
        ? `, ${r.lowContrast} below 3:1`
        : ''}. Add direct labels when you use more than a few series.
    {/if}
  </p>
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
    font-weight: 600;
    color: var(--ui-ok);
  }
  .score.bad {
    color: var(--ui-warn);
  }
  .lede {
    margin: 4px 0 0;
    font-size: var(--text-xs);
    color: var(--ui-muted);
  }
  .label {
    margin: 12px 0 6px;
    font-size: var(--text-2xs);
    font-weight: 600;
    color: var(--ui-muted);
  }
  .cats {
    display: grid;
    grid-template-columns: repeat(8, minmax(0, 1fr));
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .cats li {
    display: grid;
    gap: 3px;
    justify-items: center;
  }
  .sw {
    width: 100%;
    aspect-ratio: 1;
    border-radius: 6px;
    box-shadow: inset 0 0 0 1px var(--ui-swatch-edge);
  }
  .n {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--ui-muted);
  }
  .ramp {
    display: flex;
    height: 18px;
    border-radius: 5px;
    overflow: hidden;
    box-shadow: inset 0 0 0 1px var(--ui-swatch-edge);
  }
  .ramp span {
    flex: 1;
  }
  .verdict {
    margin: 10px 0 0;
    font-size: var(--text-xs);
    color: var(--ui-muted);
    line-height: 1.45;
  }
  .verdict.warn {
    color: var(--ui-warn);
  }
</style>
