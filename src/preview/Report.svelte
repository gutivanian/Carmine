<script lang="ts">
  import { columnPath, scale, ticks } from './charts.ts';

  // Emissions by source, 2024–2026 (kt CO₂e) — one series per year.
  const SOURCES = ['Fleet', 'Buildings', 'Packaging', 'Travel'];
  const YEARS = ['2024', '2025', '2026'];
  const DATA = [
    [18.2, 15.6, 12.1],
    [9.4, 8.8, 7.0],
    [6.1, 5.2, 4.6],
    [2.8, 2.1, 1.9],
  ];
  const W = 520;
  const H = 210;
  const P = { l: 40, r: 8, t: 10, b: 28 };
  const MAX = 20;
  const y = scale(0, MAX, H - P.b, P.t);
  const gw = (W - P.l - P.r) / SOURCES.length;
  const BAR = 20;

  const TABLE = [
    ['Scope 1 · direct', '27.6', '23.2', '18.4', -20.7],
    ['Scope 2 · energy', '9.4', '8.8', '7.0', -20.5],
    ['Scope 3 · supply chain', '61.0', '58.3', '55.9', -4.1],
  ] as const;
</script>

<div class="doc">
  <!-- cover -->
  <article class="page" aria-label="Page 1: cover" data-role="background">
   <div class="inner cover">
    <span class="band" data-role="primary" aria-hidden="true"></span>
    <p class="org">Fernway Logistics</p>
    <div class="cover-title">
      <h1>Sustainability report 2026</h1>
      <p class="sub">Progress on our 2030 targets, measured and independently assured.</p>
    </div>
    <dl class="facts">
      <div><dt>Emissions vs 2024</dt><dd>−24%</dd></div>
      <div><dt>Electric vans</dt><dd>312</dd></div>
      <div><dt>Recycled packaging</dt><dd>81%</dd></div>
    </dl>
    <p class="foot">Published October 2026 · fernway.example/sustainability</p>
   </div>
  </article>

  <!-- body -->
  <article class="page" aria-label="Page 2">
   <div class="inner body">
    <header class="running"><span>Sustainability report 2026</span><span>2</span></header>

    <h2>1. Where our emissions come from</h2>
    <p>
      Most of our footprint still comes from the vans. Replacing a third of the fleet with electric vehicles is the single
      biggest reason total emissions fell, and the effect compounds: the newest depots run on their own solar arrays, so each
      electric van charged there is close to zero at the point of use.
    </p>

    <figure class="fig">
      <svg viewBox="0 0 {W} {H}" role="img" aria-label="Clustered column chart of emissions by source for 2024 to 2026">
        {#each ticks(MAX, 4) as t (t)}
          <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} class="grid" />
          <text x={P.l - 6} y={y(t) + 3.5} text-anchor="end" class="axis">{t}</text>
        {/each}
        {#each SOURCES as s, si (s)}
          {@const x0 = P.l + si * gw + (gw - (BAR * 3 + 4)) / 2}
          {#each DATA[si] as v, yi (yi)}
            <path d={columnPath(x0 + yi * (BAR + 2), y(0), BAR, y(0) - y(v))} style:fill="var(--c-cat-{yi + 1})">
              <title>{s} {YEARS[yi]}: {v} kt</title>
            </path>
          {/each}
          <text x={P.l + si * gw + gw / 2} y={H - 9} text-anchor="middle" class="cat">{s}</text>
        {/each}
        <line x1={P.l} x2={W - P.r} y1={y(0)} y2={y(0)} class="base" />
      </svg>
      <figcaption>
        <span class="legend">
          {#each YEARS as yr, i (yr)}<span><i style:background="var(--c-cat-{i + 1})"></i>{yr}</span>{/each}
        </span>
        <span><strong>Figure 1.</strong> Emissions by source, kilotonnes CO₂e.</span>
      </figcaption>
    </figure>

    <blockquote>
      “The fleet change paid for itself in fuel savings within three years. The emissions drop came free.”
      <cite>Tomasz Wilk, Head of Operations</cite>
    </blockquote>

    <h2>2. Progress against targets</h2>
    <table>
      <thead>
        <tr><th scope="col">Scope</th><th scope="col" class="r">2024</th><th scope="col" class="r">2025</th><th scope="col" class="r">2026</th><th scope="col" class="r">Change</th></tr>
      </thead>
      <tbody>
        {#each TABLE as [scope, a, b, c, chg] (scope)}
          <tr>
            <th scope="row">{scope}</th>
            <td class="r num">{a}</td>
            <td class="r num">{b}</td>
            <td class="r num">{c}</td>
            <td class="r num chg" class:good={chg < -10}>{chg}%</td>
          </tr>
        {/each}
      </tbody>
    </table>

    <aside class="callout">
      <strong>Assurance.</strong> Figures for scopes 1 and 2 were assured by an independent auditor to ISAE 3410. Scope 3 is
      estimated from supplier data and spend, and carries a wider margin of error.
    </aside>

    <p class="note">¹ All figures in kilotonnes of CO₂ equivalent. 2024 is the baseline year. See page 14 for method.</p>
   </div>
  </article>
</div>

<style>
  .doc {
    display: grid;
    gap: calc(28px * var(--pv-d));
    justify-items: center;
    padding: 32px clamp(12px, 4cqi, 48px) 48px;
    background: var(--c-raised);
  }
  .page {
    position: relative;
    width: 100%;
    max-width: 760px;
    aspect-ratio: 1 / 1.414;
    container-type: inline-size;
    overflow: hidden;
    background: var(--c-bg);
    box-shadow: 0 1px 2px color-mix(in oklch, var(--c-fg) 12%, transparent), 0 10px 30px -12px color-mix(in oklch, var(--c-fg) 22%, transparent);
  }
  /* cqi inside .inner resolves against the page, not the preview — so type scales with the sheet. */
  .inner {
    height: 100%;
    padding: 9cqi 9cqi 7cqi;
    font-size: calc(1.7cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.56), 1.8));
    line-height: calc(1.55 + var(--pv-lshift));
  }

  /* cover */
  .cover {
    display: grid;
    grid-template-rows: auto 1fr auto auto;
    gap: 6cqi;
  }
  .band {
    position: absolute;
    inset: 0 0 auto 0;
    height: 2.2cqi;
    background: var(--c-primary-solid);
  }
  .org {
    font-weight: 650;
    font-size: calc(2.2cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.72), 1.8));
    color: var(--c-primary-text);
  }
  .cover-title {
    align-self: center;
  }
  .cover h1 {
    font-size: calc(8.4cqi * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    line-height: 1;
    letter-spacing: -0.04em;
    max-width: 10ch;
  }
  .sub {
    margin-top: 3cqi;
    font-size: calc(2.8cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.8), 1.8));
    max-width: 30ch;
    color: var(--c-muted);
  }
  .facts {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 3cqi;
    margin: 0;
    padding-top: 4cqi;
    border-top: 0.25cqi solid var(--c-border-strong);
  }
  .facts dt {
    font-size: calc(1.7cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.56), 1.8));
    color: var(--c-muted);
  }
  .facts dd {
    margin: 0;
    font-size: calc(6cqi * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    font-weight: 650;
    letter-spacing: -0.04em;
    line-height: 1.1;
  }
  .facts div:first-child dd {
    color: var(--c-primary-text);
  }
  .foot {
    font-size: calc(1.6cqi * var(--fs-b));
    color: var(--c-muted);
  }

  /* body */
  .body {
    display: flex;
    flex-direction: column;
    gap: 2.2cqi;
  }
  .running {
    display: flex;
    justify-content: space-between;
    margin-bottom: 1cqi;
    padding-bottom: 1.4cqi;
    border-bottom: 0.2cqi solid var(--c-border);
    font-size: calc(1.5cqi * var(--fs-b));
    color: var(--c-muted);
  }
  .body h2 {
    margin-top: 1.4cqi;
    font-size: calc(3.4cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.67), 1.8));
  }
  .fig {
    margin: 0;
  }
  .fig svg {
    display: block;
    width: 100%;
    height: auto;
  }
  .grid {
    stroke: var(--c-border);
  }
  .base {
    stroke: var(--c-border-strong);
  }
  .axis,
  .cat {
    font-size: calc(10px * var(--fs-b));
    fill: var(--c-muted);
    font-variant-numeric: tabular-nums;
  }
  .cat {
    fill: var(--c-fg);
    font-size: calc(11px * var(--fs-b));
  }
  figcaption {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 1cqi 3cqi;
    margin-top: 1.2cqi;
    font-size: calc(1.55cqi * var(--fs-b));
    color: var(--c-muted);
  }
  .legend {
    display: inline-flex;
    gap: 2.4cqi;
  }
  .legend span {
    display: inline-flex;
    align-items: center;
    gap: 0.8cqi;
  }
  .legend i {
    width: 1.4cqi;
    height: 1.4cqi;
    border-radius: calc(0.3cqi * var(--pv-rk));
  }
  blockquote {
    margin: 0;
    padding: 2.4cqi 0;
    border-block: 0.2cqi solid var(--c-border);
    font-family: var(--pv-display);
    font-size: calc(2.8cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.8), 1.8));
    line-height: 1.3;
    color: var(--c-secondary-text);
  }
  cite {
    display: block;
    margin-top: 1.2cqi;
    font-family: var(--pv-body);
    font-size: calc(1.6cqi * var(--fs-b));
    font-style: normal;
    color: var(--c-muted);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: calc(1.75cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.69), 1.8));
  }
  th,
  td {
    padding: 1.2cqi 1.4cqi;
    text-align: left;
    border-bottom: 0.15cqi solid var(--c-border);
    font-weight: 400;
  }
  thead th {
    background: var(--c-surface);
    font-weight: 600;
  }
  tbody th {
    font-weight: 550;
  }
  .r {
    text-align: right;
  }
  .chg.good {
    color: var(--c-success);
    font-weight: 600;
  }
  .callout {
    padding: 2cqi 2.4cqi;
    border-radius: calc(1cqi * var(--pv-rk));
    background: var(--c-info-soft);
    font-size: calc(1.75cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.69), 1.8));
  }
  .callout strong {
    color: var(--c-info);
  }
  .note {
    margin-top: auto;
    font-size: calc(1.45cqi * var(--fs-b));
    color: var(--c-muted);
  }
</style>
