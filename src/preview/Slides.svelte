<script lang="ts">
  import Art from './Art.svelte';
  import { columnPath, scale, ticks } from './charts.ts';

  // Revenue by region, three quarters (€m) — a clustered column chart, three series.
  const REGIONS = ['North', 'Central', 'South', 'Coast'];
  const QUARTERS = ['Q1', 'Q2', 'Q3'];
  const REVENUE = [
    [4.2, 4.6, 5.3],
    [3.1, 3.4, 3.2],
    [2.4, 2.9, 3.6],
    [1.8, 2.2, 2.9],
  ];
  const W = 640;
  const H = 300;
  const PAD = { l: 44, r: 12, t: 14, b: 34 };
  const MAX = 6;
  const y = scale(0, MAX, H - PAD.b, PAD.t);
  const groupW = (W - PAD.l - PAD.r) / REGIONS.length;
  const BAR = 22;
  const GAP = 2;

  const slides = ['Title', 'Section', 'Content', 'Chart', 'Figure', 'Close'];
</script>

<div class="deck">
  <p class="deck-note">Harbourline · Q3 business review · {slides.length} slides, 16:9</p>

  <!-- 1 · title -->
  <section class="slide title" aria-label="Slide 1: title" data-role="background">
    <div class="title-copy">
      <p class="kicker">Harbourline</p>
      <h1>Q3 business review</h1>
      <p class="sub">Growth, retention and what we change for Q4</p>
      <p class="meta">Leadership offsite · 14 October 2026 · Imani Clarke, COO</p>
    </div>
    <div class="title-art" aria-hidden="true"><Art kind="work-arch" label="" /></div>
    <span class="bar-accent" data-role="accent" aria-hidden="true"></span>
  </section>

  <!-- 2 · section divider -->
  <section class="slide section" aria-label="Slide 2: section divider" data-role="primary">
    <p class="section-n">02</p>
    <h2>What changed this quarter</h2>
    <p class="section-sub">Three shifts that explain most of the numbers that follow.</p>
  </section>

  <!-- 3 · content -->
  <section class="slide content" aria-label="Slide 3: content">
    <div>
      <h2>Coast region finally took off</h2>
      <ul class="points">
        <li><strong>Two new depots</strong> opened in July, cutting delivery times from four days to two.</li>
        <li><strong>Repeat orders</strong> rose for the first time in a year, led by hospitality accounts.</li>
        <li><strong>Field sales</strong> moved to a territory model — fewer accounts each, deeper relationships.</li>
      </ul>
      <p class="source">Source: CRM export, 30 September 2026</p>
    </div>
    <figure class="content-art"><Art kind="work-grid" label="Abstract illustration" /></figure>
  </section>

  <!-- 4 · chart -->
  <section class="slide chart" aria-label="Slide 4: chart">
    <div class="chart-head">
      <h2>Revenue by region</h2>
      <p class="takeaway">South and Coast grew every quarter; Central slipped in Q3.</p>
    </div>
    <ul class="legend" aria-label="Legend">
      {#each QUARTERS as q, i (q)}<li><span class="key" style:background="var(--c-cat-{i + 1})"></span>{q} 2026</li>{/each}
    </ul>
    <svg viewBox="0 0 {W} {H}" role="img" aria-label="Clustered column chart of revenue by region for Q1 to Q3">
      {#each ticks(MAX, 3) as t (t)}
        <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} class="grid" />
        <text x={PAD.l - 8} y={y(t) + 4} text-anchor="end" class="axis">€{t}m</text>
      {/each}
      {#each REGIONS as region, ri (region)}
        {@const x0 = PAD.l + ri * groupW + (groupW - (BAR * 3 + GAP * 2)) / 2}
        {#each REVENUE[ri] as v, qi (qi)}
          <path d={columnPath(x0 + qi * (BAR + GAP), y(0), BAR, y(0) - y(v))} style:fill="var(--c-cat-{qi + 1})">
            <title>{region} · {QUARTERS[qi]}: €{v}m</title>
          </path>
        {/each}
        <text x={PAD.l + ri * groupW + groupW / 2} y={H - 12} text-anchor="middle" class="cat">{region}</text>
        {#if ri === 3}<text x={x0 + 2 * (BAR + GAP) + BAR / 2} y={y(REVENUE[ri][2]) - 8} text-anchor="middle" class="direct">€2.9m</text>{/if}
      {/each}
      <line x1={PAD.l} x2={W - PAD.r} y1={y(0)} y2={y(0)} class="baseline" />
    </svg>
  </section>

  <!-- 5 · big figure -->
  <section class="slide figure" aria-label="Slide 5: key figure">
    <div class="hero">
      <p class="hero-n">+18%</p>
      <p class="hero-l">revenue growth year on year</p>
    </div>
    <ul class="tiles">
      <li><span class="tile-n">94%</span><span class="tile-l">on-time deliveries</span></li>
      <li><span class="tile-n">2.1 d</span><span class="tile-l">average delivery time</span></li>
      <li><span class="tile-n">41</span><span class="tile-l">new hospitality accounts</span></li>
    </ul>
  </section>

  <!-- 6 · close -->
  <section class="slide close" aria-label="Slide 6: closing" data-role="secondary">
    <h2>Questions, then Q4 priorities</h2>
    <p>Deck and data: harbourline.example/q3</p>
  </section>
</div>

<style>
  .deck {
    display: grid;
    gap: calc(28px * var(--pv-d));
    justify-items: center;
    padding: 32px clamp(12px, 4cqi, 48px) 48px;
    background: var(--c-raised);
  }
  .deck-note {
    font-size: calc(13px * var(--fs-b));
    color: var(--c-muted);
  }
  .slide {
    position: relative;
    width: 100%;
    max-width: 1040px;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    container-type: inline-size;
    border-radius: calc(6px * var(--pv-rk) + var(--pv-pill));
    background: var(--c-bg);
    box-shadow: 0 1px 2px color-mix(in oklch, var(--c-fg) 12%, transparent), 0 10px 30px -12px color-mix(in oklch, var(--c-fg) 22%, transparent);
    padding: 6cqi 7cqi;
  }
  h1,
  h2 {
    letter-spacing: -0.03em;
  }

  /* 1 · title */
  .title {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    gap: 5cqi;
    align-items: center;
  }
  .title-copy {
    display: grid;
    gap: 1.6cqi;
  }
  .kicker {
    font-size: calc(1.8cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.82), 1.8));
    font-weight: 600;
    color: var(--c-primary-text);
  }
  .title h1 {
    font-size: calc(6.4cqi * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    line-height: 1;
  }
  .sub {
    font-size: calc(2.3cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.92), 1.8));
    color: var(--c-fg);
  }
  .meta {
    margin-top: 2cqi;
    font-size: calc(1.5cqi * var(--fs-b));
    color: var(--c-muted);
  }
  .title-art {
    height: 100%;
    border-radius: calc(1.2cqi * var(--pv-rk));
    overflow: hidden;
  }
  .title-art :global(svg) {
    width: 100%;
    height: 100%;
  }
  .bar-accent {
    position: absolute;
    left: 7cqi;
    bottom: 5cqi;
    width: 8cqi;
    height: 0.8cqi;
    border-radius: 99px;
    background: var(--c-accent);
  }

  /* 2 · section */
  .section {
    display: grid;
    align-content: center;
    gap: 1.6cqi;
    background: var(--c-primary-solid);
    color: var(--c-primary-fg);
  }
  .section h2 {
    font-size: calc(5.6cqi * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    line-height: 1.05;
    max-width: 16ch;
    color: var(--c-primary-fg);
  }
  .section-n {
    font-family: var(--pv-mono);
    font-size: calc(1.8cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.82), 1.8));
    opacity: 0.85;
  }
  .section-sub {
    font-size: calc(2.2cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.72), 1.8));
    max-width: 44ch;
    opacity: 0.92;
  }

  /* 3 · content */
  .content {
    display: grid;
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
    gap: 5cqi;
    align-items: center;
  }
  .content h2 {
    font-size: calc(4cqi * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    line-height: 1.08;
    margin-bottom: 3cqi;
  }
  .points {
    display: grid;
    gap: 2cqi;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: calc(2cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.29), 1.8));
    line-height: calc(1.4 + var(--pv-lshift));
  }
  .points li {
    position: relative;
    padding-left: 2.6cqi;
  }
  .points li::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0.75cqi;
    width: 0.9cqi;
    height: 0.9cqi;
    border-radius: calc(0.2cqi * var(--pv-rk));
    background: var(--c-primary);
  }
  .points strong {
    color: var(--c-primary-text);
  }
  .source {
    margin-top: 3cqi;
    font-size: calc(1.3cqi * var(--fs-b));
    color: var(--c-muted);
  }
  .content-art {
    margin: 0;
    aspect-ratio: 1;
    border-radius: calc(1.2cqi * var(--pv-rk));
    overflow: hidden;
  }
  .content-art :global(svg) {
    width: 100%;
    height: 100%;
  }

  /* 4 · chart */
  .chart {
    display: grid;
    grid-template-rows: auto auto minmax(0, 1fr);
    gap: 1.6cqi;
  }
  .chart-head h2 {
    font-size: calc(3.6cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.92), 1.8));
  }
  .takeaway {
    margin-top: 0.8cqi;
    font-size: calc(1.9cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.06), 1.8));
    color: var(--c-muted);
  }
  .legend {
    display: flex;
    gap: 2.4cqi;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: calc(1.5cqi * var(--fs-b));
  }
  .legend li {
    display: inline-flex;
    align-items: center;
    gap: 0.8cqi;
  }
  .key {
    width: 1.3cqi;
    height: 1.3cqi;
    border-radius: calc(0.3cqi * var(--pv-rk));
  }
  .chart svg {
    width: 100%;
    height: 100%;
    min-height: 0;
  }
  .grid {
    stroke: var(--c-border);
    stroke-width: 1;
  }
  .baseline {
    stroke: var(--c-border-strong);
    stroke-width: 1;
  }
  .axis,
  .cat,
  .direct {
    font-family: var(--pv-body);
    font-size: calc(12px * var(--fs-b));
    fill: var(--c-muted);
    font-variant-numeric: tabular-nums;
  }
  .cat {
    fill: var(--c-fg);
    font-size: calc(13px * var(--fs-b));
  }
  .direct {
    fill: var(--c-fg);
    font-weight: 600;
  }

  /* 5 · figure — hero numbers use the sans, proportional figures */
  .figure {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    gap: 5cqi;
    align-items: center;
    background: var(--c-surface);
  }
  .hero-n {
    font-family: var(--pv-body);
    font-size: calc(16cqi * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    font-weight: 650;
    letter-spacing: -0.05em;
    line-height: 0.95;
    color: var(--c-primary-text);
  }
  .hero-l {
    margin-top: 1.4cqi;
    font-size: calc(2.4cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.11), 1.8));
  }
  .tiles {
    display: grid;
    gap: 1.6cqi;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .tiles li {
    display: grid;
    padding: 1.8cqi 2.2cqi;
    border-radius: calc(1cqi * var(--pv-rk));
    background: var(--c-bg);
  }
  .tile-n {
    font-size: calc(3.6cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.92), 1.8));
    font-weight: 650;
    letter-spacing: -0.03em;
    line-height: 1.1;
  }
  .tile-l {
    font-size: calc(1.6cqi * var(--fs-b));
    color: var(--c-muted);
  }

  /* 6 · close */
  .close {
    display: grid;
    align-content: center;
    justify-items: start;
    gap: 2cqi;
    background: var(--c-secondary-solid);
    color: var(--c-secondary-fg);
  }
  .close h2 {
    font-size: calc(5cqi * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    max-width: 14ch;
    color: var(--c-secondary-fg);
  }
  .close p {
    font-size: calc(2cqi * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.29), 1.8));
    opacity: 0.9;
  }
</style>
