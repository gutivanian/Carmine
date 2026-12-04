<script lang="ts">
  import { barPath, linePath, scale, ticks } from './charts.ts';

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];

  // Monthly revenue by channel (€k) — three series → legend + direct end labels.
  const CHANNELS = [
    { name: 'Online', values: [182, 190, 205, 214, 230, 241, 255, 262, 280] },
    { name: 'Retail', values: [160, 158, 166, 162, 170, 168, 175, 171, 178] },
    { name: 'Wholesale', values: [92, 98, 95, 110, 118, 115, 126, 134, 141] },
  ];

  const KPIS = [
    { label: 'Revenue', value: '€599k', delta: '+6.2%', good: true, spark: [434, 446, 466, 486, 518, 524, 556, 567, 599] },
    { label: 'Orders', value: '8,412', delta: '+3.8%', good: true, spark: [7100, 7240, 7400, 7520, 7810, 7900, 8120, 8260, 8412] },
    { label: 'Avg order value', value: '€71.20', delta: '+2.3%', good: true, spark: [61, 62, 63, 64, 66, 66, 68, 69, 71] },
    { label: 'Return rate', value: '4.9%', delta: '+0.6 pt', good: false, spark: [4.1, 4.0, 4.2, 4.3, 4.2, 4.5, 4.6, 4.7, 4.9] },
  ];

  // Product mix by region (share of revenue), four categories, 100% stacked.
  const MIX_CATS = ['Coffee', 'Tea', 'Equipment', 'Subscriptions'];
  const MIX = [
    { region: 'North', parts: [0.42, 0.18, 0.25, 0.15] },
    { region: 'Central', parts: [0.36, 0.24, 0.22, 0.18] },
    { region: 'South', parts: [0.31, 0.2, 0.3, 0.19] },
    { region: 'Coast', parts: [0.28, 0.26, 0.19, 0.27] },
  ];

  // Variance to target by region (%), diverging around zero.
  const VARIANCE = [
    ['North', 7.4],
    ['Central', -4.1],
    ['South', 3.2],
    ['Coast', 11.6],
    ['Online', 5.5],
    ['Partners', -8.3],
  ] as const;

  // Orders by weekday × time block — sequential heatmap.
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const BLOCKS = ['6–9', '9–12', '12–15', '15–18', '18–21', '21–24'];
  const HEAT = DAYS.map((_, d) => BLOCKS.map((_, b) => Math.round(20 + 60 * Math.sin(((b + 1) / 7) * Math.PI) * (d >= 5 ? 1.25 : 1) + ((d * 7 + b * 3) % 11))));
  const HEAT_MIN = Math.min(...HEAT.flat());
  const HEAT_MAX = Math.max(...HEAT.flat());

  const PRODUCTS = [
    { name: 'Single-origin beans 1 kg', units: 1840, revenue: 51.5, margin: 'ok' },
    { name: 'Pour-over kit', units: 920, revenue: 41.4, margin: 'ok' },
    { name: 'Monthly subscription', units: 1310, revenue: 38.0, margin: 'ok' },
    { name: 'Loose-leaf sampler', units: 760, revenue: 17.5, margin: 'watch' },
    { name: 'Grinder, burr', units: 140, revenue: 15.4, margin: 'low' },
  ] as const;
  const REV_MAX = Math.max(...PRODUCTS.map((p) => p.revenue));

  let range = $state('YTD');

  // line chart geometry
  const LW = 560;
  const LH = 230;
  const LP = { l: 44, r: 118, t: 12, b: 26 };
  const lx = scale(0, MONTHS.length - 1, LP.l, LW - LP.r);
  const ly = scale(0, 300, LH - LP.b, LP.t);
  const spark = (vals: readonly number[]) => {
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const sx = scale(0, vals.length - 1, 1, 79);
    const sy = scale(min, max, 25, 3);
    return linePath(vals.map((v, i) => [sx(i), sy(v)]));
  };

  // variance geometry
  const VW = 360;
  const VROW = 26;
  const vx = scale(-12, 12, 96, VW - 52);
  // Spread the data's own range across the 7 steps, so the quiet hours and the rush read apart.
  const heatStep = (v: number) => 1 + Math.min(6, Math.floor(((v - HEAT_MIN) / (HEAT_MAX - HEAT_MIN)) * 7));
</script>

<div class="bi">
  <header class="top" data-role="background">
    <div>
      <h1>Sales performance</h1>
      <p class="muted small">Brewhouse Supply Co · refreshed today 07:00</p>
    </div>
    <nav class="pages" aria-label="Report pages">
      {#each ['Overview', 'Regions', 'Products', 'Customers'] as p, i (p)}
        <a href="#bi" class:on={i === 0} aria-current={i === 0 ? 'page' : undefined}>{p}</a>
      {/each}
    </nav>
  </header>

  <div class="filters" role="group" aria-label="Filters">
    <div class="seg" role="radiogroup" aria-label="Date range">
      {#each ['MTD', 'QTD', 'YTD', '12M'] as r (r)}
        <button type="button" role="radio" aria-checked={range === r} class:on={range === r} onclick={() => (range = r)}>{r}</button>
      {/each}
    </div>
    <label class="slicer">Region <select class="input"><option>All regions</option><option>North</option><option>Coast</option></select></label>
    <label class="slicer">Channel <select class="input"><option>All channels</option><option>Online</option></select></label>
    <span class="badge info">Comparing to same period last year</span>
  </div>

  <ul class="kpis" id="bi">
    {#each KPIS as k (k.label)}
      <li class="card kpi">
        <span class="muted small">{k.label}</span>
        <span class="kpi-v">{k.value}</span>
        <span class="kpi-d" class:good={k.good} class:bad={!k.good}>▲ {k.delta}<span class="sr-only">{k.good ? ', better' : ', worse'}</span></span>
        <svg viewBox="0 0 80 28" class="spark" aria-hidden="true"><path d={spark(k.spark)} /></svg>
      </li>
    {/each}
  </ul>

  <div class="grid">
    <section class="card" aria-labelledby="bi-line">
      <div class="card-head">
        <h2 id="bi-line">Revenue by channel</h2>
        <ul class="legend">
          {#each CHANNELS as c, i (c.name)}<li><span class="key" style:background="var(--c-cat-{i + 1})"></span>{c.name}</li>{/each}
        </ul>
      </div>
      <svg viewBox="0 0 {LW} {LH}" role="img" aria-label="Line chart of monthly revenue for online, retail and wholesale">
        {#each ticks(300, 3) as t (t)}
          <line x1={LP.l} x2={LW - LP.r} y1={ly(t)} y2={ly(t)} class="grid-line" />
          <text x={LP.l - 8} y={ly(t) + 4} text-anchor="end" class="axis">€{t}k</text>
        {/each}
        {#each MONTHS as m, i (m)}<text x={lx(i)} y={LH - 6} text-anchor="middle" class="axis">{m}</text>{/each}
        {#each CHANNELS as c, ci (c.name)}
          <path d={linePath(c.values.map((v, i) => [lx(i), ly(v)]))} class="series" style:stroke="var(--c-cat-{ci + 1})" />
          {#each c.values as v, i (i)}
            <circle cx={lx(i)} cy={ly(v)} r="10" class="hit"><title>{c.name} · {MONTHS[i]}: €{v}k</title></circle>
          {/each}
          <circle cx={lx(8)} cy={ly(c.values[8])} r="4" class="end" style:fill="var(--c-cat-{ci + 1})" />
          <text x={lx(8) + 10} y={ly(c.values[8]) + 4} class="end-label">{c.name} €{c.values[8]}k</text>
        {/each}
      </svg>
    </section>

    <section class="card" aria-labelledby="bi-var">
      <div class="card-head"><h2 id="bi-var">Variance to target</h2></div>
      <svg viewBox="0 0 {VW} {VARIANCE.length * VROW + 22}" role="img" aria-label="Diverging bar chart of variance to target by segment">
        <line x1={vx(0)} x2={vx(0)} y1="0" y2={VARIANCE.length * VROW} class="zero" />
        {#each VARIANCE as [name, v], i (name)}
          {@const step = Math.min(3, Math.ceil(Math.abs(v) / 4))}
          <text x="0" y={i * VROW + 17} class="cat">{name}</text>
          <path d={barPath(vx(0) + (v > 0 ? 1 : -1), i * VROW + 5, vx(v) - vx(0), 16)} style:fill="var(--c-div-{v > 0 ? 4 + step : 4 - step})">
            <title>{name}: {v > 0 ? '+' : ''}{v}% vs target</title>
          </path>
          <text x={v > 0 ? vx(v) + 6 : vx(v) - 6} y={i * VROW + 17} text-anchor={v > 0 ? 'start' : 'end'} class="val">{v > 0 ? '+' : ''}{v}%</text>
        {/each}
        <text x={vx(-12)} y={VARIANCE.length * VROW + 18} class="axis">below target</text>
        <text x={VW} y={VARIANCE.length * VROW + 18} text-anchor="end" class="axis">above target</text>
      </svg>
    </section>

    <section class="card" aria-labelledby="bi-mix">
      <div class="card-head">
        <h2 id="bi-mix">Product mix by region</h2>
      </div>
      <ul class="legend">
        {#each MIX_CATS as c, i (c)}<li><span class="key" style:background="var(--c-cat-{i + 1})"></span>{c}</li>{/each}
      </ul>
      <div class="stacks">
        {#each MIX as row (row.region)}
          <div class="stack-row">
            <span class="cat-label">{row.region}</span>
            <div class="stack">
              {#each row.parts as part, i (i)}
                <span class="seg-fill" style:flex-grow={part} style:background="var(--c-cat-{i + 1})" title="{row.region} · {MIX_CATS[i]}: {Math.round(part * 100)}%">
                  {#if part >= 0.22}<span class="in-label">{Math.round(part * 100)}%</span>{/if}
                </span>
              {/each}
            </div>
          </div>
        {/each}
      </div>
    </section>

    <section class="card" aria-labelledby="bi-heat">
      <div class="card-head">
        <h2 id="bi-heat">Orders by day and time</h2>
      </div>
      <div class="heat" role="table" aria-label="Orders by weekday and time block">
        <span></span>
        {#each BLOCKS as b (b)}<span class="axis-h" role="columnheader">{b}</span>{/each}
        {#each DAYS as d, di (d)}
          <span class="axis-h" role="rowheader">{d}</span>
          {#each HEAT[di] as v, bi (bi)}
            <span class="cell" role="cell" style:background="var(--c-seq-{heatStep(v)})" title="{d} {BLOCKS[bi]}: {v} orders"><span class="sr-only">{v}</span></span>
          {/each}
        {/each}
      </div>
      <div class="scale" aria-hidden="true">
        <span class="muted small">{HEAT_MIN} orders</span>
        {#each [1, 2, 3, 4, 5, 6, 7] as s (s)}<span class="scale-step" style:background="var(--c-seq-{s})"></span>{/each}
        <span class="muted small">{HEAT_MAX}</span>
      </div>
    </section>

    <section class="card full" aria-labelledby="bi-table">
      <div class="card-head">
        <h2 id="bi-table">Top products</h2>
        <button type="button" class="pbtn ghost sm">Export data</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th scope="col">Product</th><th scope="col" class="r">Units</th><th scope="col">Revenue</th><th scope="col">Margin</th></tr>
          </thead>
          <tbody>
            {#each PRODUCTS as p (p.name)}
              <tr>
                <th scope="row">{p.name}</th>
                <td class="r num">{p.units.toLocaleString('en-GB')}</td>
                <td>
                  <span class="databar"><span style:width="{(p.revenue / REV_MAX) * 100}%"></span></span>
                  <span class="num">€{p.revenue.toFixed(1)}k</span>
                </td>
                <td>
                  <span class="badge {p.margin === 'ok' ? 'success' : p.margin === 'watch' ? 'warning' : 'error'}">
                    {p.margin === 'ok' ? '● Healthy' : p.margin === 'watch' ? '◆ Watch' : '▲ Low'}
                  </span>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>
  </div>
</div>

<style>
  .bi {
    display: grid;
    gap: calc(16px * var(--pv-d));
    padding: 18px clamp(14px, 3cqi, 28px) 32px;
    background: var(--c-bg);
    font-size: calc(14px * var(--fs-b));
  }
  .small {
    font-size: calc(12.5px * var(--fs-b));
  }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: end;
    gap: calc(16px * var(--pv-d));
    flex-wrap: wrap;
  }
  h1 {
    font-family: var(--pv-body);
    font-size: calc(22px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.72), 1.8));
    font-weight: 650;
    letter-spacing: -0.02em;
  }
  .pages {
    display: flex;
    gap: 2px;
    border-bottom: 1px solid var(--c-border);
  }
  .pages a {
    padding: calc(8px * var(--pv-d)) calc(12px * var(--pv-d));
    color: var(--c-muted);
    text-decoration: none;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
  }
  .pages a.on {
    color: var(--c-fg);
    font-weight: 600;
    border-bottom-color: var(--c-primary-solid);
  }

  .filters {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: calc(10px * var(--pv-d)) calc(14px * var(--pv-d));
    padding: calc(12px * var(--pv-d));
    border: var(--pv-bw) solid var(--c-border);
    border-radius: calc(10px * var(--pv-rk));
    background: var(--c-surface);
    box-shadow: var(--pv-shadow);
  }
  .seg {
    display: inline-flex;
    padding: calc(3px * var(--pv-d));
    gap: 2px;
    border-radius: calc(8px * var(--pv-rk) + var(--pv-pill));
    background: var(--c-raised);
  }
  .seg button {
    height: calc(30px * var(--pv-d));
    padding: 0 calc(12px * var(--pv-d));
    border: 0;
    border-radius: calc(6px * var(--pv-rk) + var(--pv-pill));
    background: transparent;
    color: var(--c-muted);
    font: inherit;
    font-size: calc(13px * var(--fs-b));
    font-weight: 600;
    cursor: pointer;
  }
  .seg button.on {
    background: var(--c-primary-solid);
    color: var(--c-primary-fg);
  }
  .slicer {
    display: grid;
    gap: calc(3px * var(--pv-d));
    font-size: calc(12px * var(--fs-b));
    color: var(--c-muted);
  }
  .slicer .input {
    height: calc(34px * var(--pv-d));
    min-width: 140px;
    color: var(--c-fg);
  }

  .card {
    border: var(--pv-bw) solid var(--c-border);
    border-radius: calc(10px * var(--pv-rk));
    background: var(--c-surface);
    padding: calc(16px * var(--pv-d));
    min-width: 0;
    box-shadow: var(--pv-shadow);
  }
  .kpis {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: calc(12px * var(--pv-d));
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .kpi {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 80px;
    grid-template-rows: auto auto auto;
    column-gap: calc(10px * var(--pv-d));
  }
  .kpi-v {
    font-family: var(--pv-body);
    font-size: calc(26px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.46), 1.8));
    font-weight: 650;
    letter-spacing: -0.03em;
  }
  .kpi-d {
    font-size: calc(12.5px * var(--fs-b));
    font-weight: 600;
  }
  .kpi-d.good {
    color: var(--c-success);
  }
  .kpi-d.bad {
    color: var(--c-error);
  }
  .spark {
    grid-column: 2;
    grid-row: 1 / 4;
    align-self: center;
    width: 80px;
    height: calc(28px * var(--pv-d));
  }
  .spark path {
    fill: none;
    stroke: var(--c-cat-1);
    stroke-width: 2;
    stroke-linejoin: round;
    stroke-linecap: round;
  }

  .grid {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
    gap: calc(12px * var(--pv-d));
  }
  .full {
    grid-column: 1 / -1;
  }
  .card-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: calc(8px * var(--pv-d)) calc(14px * var(--pv-d));
    margin-bottom: calc(10px * var(--pv-d));
  }
  h2 {
    font-family: var(--pv-body);
    font-size: calc(15px * var(--fs-b));
    font-weight: 650;
    letter-spacing: -0.01em;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: calc(4px * var(--pv-d)) calc(14px * var(--pv-d));
    margin: 0 0 calc(8px * var(--pv-d));
    padding: 0;
    list-style: none;
    font-size: calc(12.5px * var(--fs-b));
    color: var(--c-muted);
  }
  .card-head .legend {
    margin: 0;
  }
  .legend li {
    display: inline-flex;
    align-items: center;
    gap: calc(6px * var(--pv-d));
  }
  .key {
    width: 10px;
    height: 10px;
    border-radius: calc(3px * var(--pv-rk) + var(--pv-pill));
  }
  svg {
    display: block;
    width: 100%;
    height: auto;
  }
  .grid-line {
    stroke: var(--c-border);
  }
  .zero {
    stroke: var(--c-border-strong);
  }
  .axis {
    font-size: calc(11px * var(--fs-b));
    fill: var(--c-muted);
    font-variant-numeric: tabular-nums;
  }
  .series {
    fill: none;
    stroke-width: 2;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .hit {
    fill: transparent;
  }
  .end {
    stroke: var(--c-surface);
    stroke-width: 2;
  }
  .end-label,
  .val,
  .cat {
    font-size: calc(11.5px * var(--fs-b));
    fill: var(--c-fg);
    font-variant-numeric: tabular-nums;
  }

  .stacks {
    display: grid;
    gap: calc(8px * var(--pv-d));
  }
  .stack-row {
    display: grid;
    grid-template-columns: 64px minmax(0, 1fr);
    align-items: center;
    gap: calc(8px * var(--pv-d));
  }
  .cat-label {
    font-size: calc(12.5px * var(--fs-b));
  }
  .stack {
    display: flex;
    gap: 2px;
    height: calc(22px * var(--pv-d));
  }
  .seg-fill {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 0;
    flex-basis: 0;
  }
  .seg-fill:first-child {
    border-radius: calc(4px * var(--pv-rk) + var(--pv-pill)) 0 0 calc(4px * var(--pv-rk) + var(--pv-pill));
  }
  .seg-fill:last-child {
    border-radius: 0 calc(4px * var(--pv-rk) + var(--pv-pill)) calc(4px * var(--pv-rk) + var(--pv-pill)) 0;
  }
  .in-label {
    padding: 0 calc(4px * var(--pv-d));
    border-radius: calc(4px * var(--pv-rk) + var(--pv-pill));
    background: color-mix(in oklch, var(--c-surface) 82%, transparent);
    color: var(--c-fg);
    font-size: calc(11px * var(--fs-b));
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .heat {
    display: grid;
    grid-template-columns: 34px repeat(6, minmax(0, 1fr));
    gap: 2px;
  }
  .axis-h {
    font-size: calc(11px * var(--fs-b));
    color: var(--c-muted);
    text-align: center;
    align-self: center;
  }
  .cell {
    height: calc(22px * var(--pv-d));
    border-radius: calc(3px * var(--pv-rk) + var(--pv-pill));
  }
  .scale {
    display: flex;
    align-items: center;
    gap: 2px;
    margin-top: calc(10px * var(--pv-d));
  }
  .scale span:first-child {
    margin-right: calc(6px * var(--pv-d));
  }
  .scale span:last-child {
    margin-left: calc(6px * var(--pv-d));
  }
  .scale-step {
    width: 22px;
    height: 10px;
  }

  .table-wrap {
    overflow-x: auto;
  }
  table {
    width: 100%;
    min-width: 480px;
    border-collapse: collapse;
  }
  th,
  td {
    padding: calc(9px * var(--pv-d)) calc(10px * var(--pv-d));
    text-align: left;
    border-bottom: 1px solid var(--c-border);
    font-weight: 400;
    white-space: nowrap;
  }
  thead th {
    font-size: calc(12px * var(--fs-b));
    font-weight: 600;
    color: var(--c-muted);
  }
  tbody th {
    font-weight: 550;
  }
  .r {
    text-align: right;
  }
  .databar {
    display: inline-block;
    width: 90px;
    height: 8px;
    margin-right: calc(8px * var(--pv-d));
    border-radius: 99px;
    background: var(--c-raised);
    vertical-align: middle;
    overflow: hidden;
  }
  .databar span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--c-seq-5);
  }

  @container (max-width: 980px) {
    .grid {
      grid-template-columns: minmax(0, 1fr);
    }
    .kpis {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @container (max-width: 520px) {
    .kpis {
      grid-template-columns: minmax(0, 1fr);
    }
    .filters .badge {
      display: none;
    }
  }
</style>
