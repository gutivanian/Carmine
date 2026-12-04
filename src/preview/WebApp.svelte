<script lang="ts">
  import Bell from '@lucide/svelte/icons/bell';
  import Calendar from '@lucide/svelte/icons/calendar';
  import ChartColumn from '@lucide/svelte/icons/chart-column';
  import Flame from '@lucide/svelte/icons/flame';
  import House from '@lucide/svelte/icons/house';
  import Package from '@lucide/svelte/icons/package';
  import Plus from '@lucide/svelte/icons/plus';
  import Search from '@lucide/svelte/icons/search';
  import Settings from '@lucide/svelte/icons/settings';
  import Users from '@lucide/svelte/icons/users';

  const nav = [
    { label: 'Overview', icon: House, active: true },
    { label: 'Orders', icon: Package, count: 7 },
    { label: 'Classes', icon: Calendar },
    { label: 'Firings', icon: Flame },
    { label: 'Customers', icon: Users },
    { label: 'Reports', icon: ChartColumn },
    { label: 'Settings', icon: Settings },
  ];

  const stats = [
    { label: 'Revenue this week', value: '$4,820', delta: '+12% vs last week', tone: 'up' },
    { label: 'Orders', value: '63', delta: '+5', tone: 'up' },
    { label: 'Class seats sold', value: '41 / 52', delta: '79% full', tone: 'flat' },
    { label: 'Low-stock pieces', value: '5', delta: 'Reorder clay', tone: 'down' },
  ];

  // Weekly sales in $k: shop and classes.
  const weeks = [
    ['W1', 2.1, 0.9],
    ['W2', 2.6, 1.1],
    ['W3', 2.2, 1.4],
    ['W4', 3.1, 1.2],
    ['W5', 2.8, 1.6],
    ['W6', 3.4, 1.5],
    ['W7', 3.0, 1.9],
    ['W8', 3.6, 1.7],
  ] as const;
  const MAX = 4;
  const CH = 180;

  type Status = 'success' | 'warning' | 'error' | 'neutral';
  const orders: { id: string; who: string; items: string; total: string; status: [string, Status]; when: string }[] = [
    { id: '#1048', who: 'Priya Raman', items: '2 × Harbour mug', total: '$68.00', status: ['Paid', 'success'], when: 'Today, 09:12' },
    { id: '#1047', who: 'Tomás Ferreira', items: 'Low tide bowl', total: '$48.00', status: ['Pending', 'warning'], when: 'Today, 08:40' },
    { id: '#1046', who: 'Hana Sato', items: 'Four-week course', total: '$280.00', status: ['Paid', 'success'], when: 'Yesterday' },
    { id: '#1045', who: 'Leon Brandt', items: 'Bud vase, Supper plate', total: '$102.00', status: ['Refunded', 'neutral'], when: 'Yesterday' },
    { id: '#1044', who: 'Amara Nwosu', items: 'Studio pass', total: '$140.00', status: ['Card declined', 'error'], when: 'Mon 7 Apr' },
  ];

  const firings = [
    { name: 'Bisque · kiln 1', detail: 'Cooling, opens 14:00', progress: 86 },
    { name: 'Glaze · kiln 2', detail: 'Loading, 31 of 44 shelves', progress: 70 },
    { name: 'Raku · outdoor', detail: 'Booked for Fri 25 Apr', progress: 0 },
  ];

  let range = $state('30d');
  let settings = $state({ autoEmail: true, lowStock: true, publicCalendar: false });
</script>

<div class="dash">
  <aside class="side">
    <div class="brand"><span class="logo">Tidewater</span><span class="badge">Studio</span></div>
    <nav aria-label="Sample dashboard">
      <ul>
        {#each nav as item (item.label)}
          <li>
            <a href="#overview" class:active={item.active} aria-current={item.active ? 'page' : undefined}>
              <item.icon size={17} strokeWidth={1.75} />
              <span>{item.label}</span>
              {#if item.count}<span class="count num">{item.count}</span>{/if}
            </a>
          </li>
        {/each}
      </ul>
    </nav>
    <div class="me">
      <span class="avatar" aria-hidden="true">ML</span>
      <span><strong>Mara Lindqvist</strong><span class="muted">Owner</span></span>
    </div>
  </aside>

  <div class="main" id="overview" data-role="background">
    <div class="topbar">
      <label class="search">
        <Search size={16} strokeWidth={1.75} />
        <span class="sr-only">Search</span>
        <input class="input" placeholder="Search orders, customers, pieces…" />
      </label>
      <button type="button" class="pbtn ghost sm icon" aria-label="Notifications"><Bell size={16} strokeWidth={1.75} /></button>
      <button type="button" class="pbtn primary sm"><Plus size={16} strokeWidth={2} /><span>New order</span></button>
    </div>

    <div class="title-row">
      <div>
        <h1>Good morning, Mara</h1>
        <p class="muted">Three firings in progress and seven orders to pack.</p>
      </div>
      <div class="range" role="radiogroup" aria-label="Date range">
        {#each ['7d', '30d', '90d'] as r (r)}
          <button type="button" role="radio" aria-checked={range === r} class:on={range === r} onclick={() => (range = r)}>{r}</button>
        {/each}
      </div>
    </div>

    <ul class="stats">
      {#each stats as s (s.label)}
        <li>
          <span class="muted small">{s.label}</span>
          <strong class="num">{s.value}</strong>
          <span class="delta {s.tone}">{s.delta}</span>
        </li>
      {/each}
    </ul>

    <div class="grid">
      <section class="panel chart" aria-labelledby="pv-sales">
        <div class="panel-head">
          <h2 id="pv-sales">Sales by week</h2>
          <div class="legend small">
            <span><i class="key f-key-p"></i>Shop</span>
            <span><i class="key f-key-a"></i>Classes</span>
          </div>
        </div>
        <svg viewBox="0 0 560 220" role="img" aria-label="Bar chart of weekly sales for the shop and classes over eight weeks">
          {#each [0, 1, 2, 3, 4] as g (g)}
            <line x1="36" x2="556" y1={10 + (CH / 4) * g} y2={10 + (CH / 4) * g} class="s-border" stroke-width="1" />
            <text x="28" y={14 + (CH / 4) * g} text-anchor="end" class="axis">${MAX - g}k</text>
          {/each}
          {#each weeks as [label, shop, cls], i (label)}
            {@const x = 52 + i * 63}
            <rect x={x} y={10 + CH - (shop / MAX) * CH} width="22" height={(shop / MAX) * CH} rx="3" class="f-p" />
            <rect x={x + 25} y={10 + CH - (cls / MAX) * CH} width="22" height={(cls / MAX) * CH} rx="3" class="f-a" />
            <text x={x + 23} y="212" text-anchor="middle" class="axis">{label}</text>
          {/each}
        </svg>
      </section>

      <section class="panel" aria-labelledby="pv-firings">
        <div class="panel-head">
          <h2 id="pv-firings">Firings</h2>
          <a href="#overview" class="small">Schedule</a>
        </div>
        <ul class="firings">
          {#each firings as f (f.name)}
            <li>
              <div class="f-row">
                <strong>{f.name}</strong>
                {#if f.progress === 0}<span class="badge info">Booked</span>{:else}<span class="num small muted">{f.progress}%</span>{/if}
              </div>
              <span class="muted small">{f.detail}</span>
              <div class="bar" role="progressbar" aria-valuenow={f.progress} aria-valuemin="0" aria-valuemax="100" aria-label={f.name}>
                <span style:width="{f.progress}%"></span>
              </div>
            </li>
          {/each}
        </ul>
      </section>

      <section class="panel orders" aria-labelledby="pv-orders">
        <div class="panel-head">
          <h2 id="pv-orders">Recent orders</h2>
          <button type="button" class="pbtn ghost sm">Export CSV</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Order</th>
                <th scope="col">Customer</th>
                <th scope="col">Items</th>
                <th scope="col" class="r">Total</th>
                <th scope="col">Status</th>
                <th scope="col">Placed</th>
              </tr>
            </thead>
            <tbody>
              {#each orders as o (o.id)}
                <tr>
                  <td class="num mono">{o.id}</td>
                  <th scope="row">{o.who}</th>
                  <td class="muted">{o.items}</td>
                  <td class="r num">{o.total}</td>
                  <td><span class="badge {o.status[1] === 'neutral' ? '' : o.status[1]}">{o.status[0]}</span></td>
                  <td class="muted">{o.when}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
        <div class="pager small">
          <span class="muted">Showing 1–5 of 63</span>
          <span class="pages">
            <button type="button" class="pbtn ghost sm" disabled>Previous</button>
            <button type="button" class="pbtn ghost sm">Next</button>
          </span>
        </div>
      </section>

      <section class="panel" aria-labelledby="pv-settings">
        <div class="panel-head"><h2 id="pv-settings">Shop settings</h2></div>
        <ul class="toggles">
          <li>
            <span><strong>Order emails</strong><span class="muted small">Send a receipt when an order is paid.</span></span>
            <button type="button" class="switch" role="switch" aria-label="Order emails" aria-checked={settings.autoEmail} onclick={() => (settings.autoEmail = !settings.autoEmail)}></button>
          </li>
          <li>
            <span><strong>Low-stock alerts</strong><span class="muted small">Warn me under three pieces.</span></span>
            <button type="button" class="switch" role="switch" aria-label="Low-stock alerts" aria-checked={settings.lowStock} onclick={() => (settings.lowStock = !settings.lowStock)}></button>
          </li>
          <li>
            <span><strong>Public class calendar</strong><span class="muted small">Show the schedule on the website.</span></span>
            <button type="button" class="switch" role="switch" aria-label="Public class calendar" aria-checked={settings.publicCalendar} onclick={() => (settings.publicCalendar = !settings.publicCalendar)}></button>
          </li>
        </ul>
        <div class="actions">
          <button type="button" class="pbtn secondary sm">Save changes</button>
          <button type="button" class="pbtn accent sm">Run a sale</button>
        </div>
      </section>
    </div>
  </div>
</div>

<style>
  .dash {
    display: grid;
    grid-template-columns: 228px minmax(0, 1fr);
    min-height: 760px;
    font-size: calc(14px * var(--fs-b));
  }
  .small {
    font-size: calc(13px * var(--fs-b));
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }

  /* sidebar */
  .side {
    display: flex;
    flex-direction: column;
    gap: calc(24px * var(--pv-d));
    padding: calc(20px * var(--pv-d)) calc(14px * var(--pv-d));
    background: var(--c-surface);
    border-right: 1px solid var(--c-border);
  }
  .brand {
    display: flex;
    align-items: center;
    gap: calc(8px * var(--pv-d));
    padding: 0 calc(8px * var(--pv-d));
  }
  .logo {
    font-family: var(--pv-display);
    font-size: calc(20px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.29), 1.8));
    font-weight: calc(600 + var(--pv-wshift));
    letter-spacing: calc(-0.02em + var(--pv-track));
  }
  .side ul {
    display: grid;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .side a {
    display: flex;
    align-items: center;
    gap: calc(10px * var(--pv-d));
    padding: calc(8px * var(--pv-d)) calc(10px * var(--pv-d));
    border-radius: calc(8px * var(--pv-rk) + var(--pv-pill));
    color: var(--c-muted);
    text-decoration: none;
    white-space: nowrap;
    transition: background-color var(--dur-short) var(--ease-out);
  }
  .side a:hover {
    background: var(--c-raised);
    color: var(--c-fg);
  }
  .side a.active {
    background: var(--c-bg);
    color: var(--c-fg);
    font-weight: 550;
  }
  .side a.active :global(svg) {
    color: var(--c-primary-text);
  }
  .count {
    margin-left: auto;
    min-width: 22px;
    padding: 0 calc(6px * var(--pv-d));
    border-radius: 999px;
    background: var(--c-primary-solid);
    color: var(--c-primary-fg);
    font-size: calc(12px * var(--fs-b));
    font-weight: 600;
    text-align: center;
  }
  .me {
    display: flex;
    align-items: center;
    gap: calc(10px * var(--pv-d));
    margin-top: auto;
    padding: calc(10px * var(--pv-d)) calc(8px * var(--pv-d)) 0;
    border-top: 1px solid var(--c-border);
  }
  .me > span:last-child {
    display: grid;
    line-height: calc(1.3 + var(--pv-lshift));
    font-size: calc(13px * var(--fs-b));
  }
  .avatar {
    display: grid;
    place-items: center;
    width: calc(34px * var(--pv-d));
    height: calc(34px * var(--pv-d));
    border-radius: 999px;
    background: var(--c-secondary-solid);
    color: var(--c-secondary-fg);
    font-size: calc(12px * var(--fs-b));
    font-weight: 600;
    flex: none;
  }

  /* main */
  .main {
    display: grid;
    gap: calc(22px * var(--pv-d));
    align-content: start;
    padding: 18px clamp(16px, 3cqi, 32px) 32px;
    min-width: 0;
  }
  .topbar {
    display: flex;
    gap: calc(8px * var(--pv-d));
    align-items: center;
  }
  .search {
    position: relative;
    flex: 1;
    max-width: 420px;
    color: var(--c-muted);
  }
  .search :global(svg) {
    position: absolute;
    left: 12px;
    top: 12px;
  }
  .search .input {
    padding-left: calc(36px * var(--pv-d));
    height: calc(40px * var(--pv-d));
  }
  .topbar .pbtn:first-of-type {
    margin-left: auto;
  }
  .pbtn.icon {
    width: 32px;
    padding: 0;
  }
  .title-row {
    display: flex;
    justify-content: space-between;
    align-items: end;
    gap: calc(16px * var(--pv-d));
    flex-wrap: wrap;
  }
  h1 {
    font-size: calc(clamp(26px, 3.2cqi, 34px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.11), 1.8));
  }
  .range {
    display: inline-flex;
    padding: calc(3px * var(--pv-d));
    gap: 2px;
    border-radius: calc(8px * var(--pv-rk) + var(--pv-pill));
    background: var(--c-surface);
    border: var(--pv-bw) solid var(--c-border);
  }
  .range button {
    height: calc(28px * var(--pv-d));
    padding: 0 calc(12px * var(--pv-d));
    border: 0;
    border-radius: calc(6px * var(--pv-rk) + var(--pv-pill));
    background: transparent;
    color: var(--c-muted);
    font: inherit;
    font-size: calc(13px * var(--fs-b));
    font-weight: 550;
    cursor: pointer;
  }
  .range button.on {
    background: var(--c-bg);
    color: var(--c-fg);
  }

  .stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    margin: 0;
    padding: 0;
    list-style: none;
    border: var(--pv-bw) solid var(--c-border);
    border-radius: var(--pv-radius);
  }
  .stats li {
    display: grid;
    gap: calc(4px * var(--pv-d));
    padding: calc(16px * var(--pv-d)) calc(18px * var(--pv-d));
  }
  .stats li + li {
    border-left: 1px solid var(--c-border);
  }
  .stats strong {
    font-family: var(--pv-display);
    font-size: calc(30px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.11), 1.8));
    font-weight: calc(600 + var(--pv-wshift));
    letter-spacing: calc(-0.03em + var(--pv-track));
    line-height: 1.1;
  }
  .delta {
    font-size: calc(13px * var(--fs-b));
    font-weight: 550;
  }
  .delta.up {
    color: var(--c-success);
  }
  .delta.flat {
    color: var(--c-muted);
  }
  .delta.down {
    color: var(--c-warning);
  }

  .grid {
    display: grid;
    grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr);
    gap: calc(16px * var(--pv-d));
  }
  .panel {
    display: grid;
    gap: calc(14px * var(--pv-d));
    align-content: start;
    padding: calc(18px * var(--pv-d));
    border: var(--pv-bw) solid var(--c-border);
    border-radius: var(--pv-radius);
    background: var(--c-bg);
  }
  .panel-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: calc(12px * var(--pv-d));
  }
  h2 {
    font-size: calc(19px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.06), 1.8));
  }
  .legend {
    display: flex;
    gap: calc(14px * var(--pv-d));
    color: var(--c-muted);
  }
  .legend span {
    display: inline-flex;
    align-items: center;
    gap: calc(6px * var(--pv-d));
  }
  .key {
    width: 10px;
    height: 10px;
    border-radius: calc(3px * var(--pv-rk) + var(--pv-pill));
  }
  .f-key-p {
    background: var(--c-primary);
  }
  .f-key-a {
    background: var(--c-accent);
  }
  .chart svg {
    width: 100%;
    height: auto;
    display: block;
  }
  .axis {
    font-size: calc(11px * var(--fs-b));
    fill: var(--c-muted);
    font-family: var(--pv-mono);
  }

  .firings {
    display: grid;
    gap: calc(16px * var(--pv-d));
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .firings li {
    display: grid;
    gap: calc(4px * var(--pv-d));
  }
  .f-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: calc(8px * var(--pv-d));
  }
  .bar {
    height: 6px;
    margin-top: calc(4px * var(--pv-d));
    border-radius: 999px;
    background: var(--c-raised);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    background: var(--c-primary);
    border-radius: inherit;
  }

  .orders {
    grid-column: 1 / -1;
  }
  .table-wrap {
    overflow-x: auto;
    margin: 0 calc(-18px * var(--pv-d));
  }
  table {
    width: 100%;
    min-width: 680px;
    border-collapse: collapse;
  }
  th,
  td {
    padding: calc(11px * var(--pv-d)) calc(18px * var(--pv-d));
    text-align: left;
    white-space: nowrap;
    border-bottom: 1px solid var(--c-border);
  }
  thead th {
    background: var(--c-surface);
    color: var(--c-muted);
    font-weight: 550;
    font-size: calc(13px * var(--fs-b));
  }
  tbody th {
    font-weight: 550;
  }
  tbody tr:hover {
    background: var(--c-surface);
  }
  .mono {
    font-family: var(--pv-mono);
    font-size: calc(13px * var(--fs-b));
  }
  .r {
    text-align: right;
  }
  .pager {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: calc(12px * var(--pv-d));
  }
  .pages {
    display: flex;
    gap: calc(6px * var(--pv-d));
  }

  .toggles {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .toggles li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: calc(16px * var(--pv-d));
    padding: calc(12px * var(--pv-d)) 0;
    border-bottom: 1px solid var(--c-border);
  }
  .toggles li > span {
    display: grid;
  }
  .actions {
    display: flex;
    gap: calc(8px * var(--pv-d));
    flex-wrap: wrap;
  }

  @container (max-width: 980px) {
    .grid {
      grid-template-columns: minmax(0, 1fr);
    }
    .stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .stats li:nth-child(3) {
      border-left: 0;
    }
    .stats li:nth-child(n + 3) {
      border-top: 1px solid var(--c-border);
    }
  }
  @container (max-width: 760px) {
    .dash {
      grid-template-columns: minmax(0, 1fr);
    }
    .side {
      flex-direction: row;
      align-items: center;
      gap: calc(12px * var(--pv-d));
      padding: calc(12px * var(--pv-d)) calc(16px * var(--pv-d));
      border-right: 0;
      border-bottom: 1px solid var(--c-border);
      overflow-x: auto;
    }
    .side ul {
      display: flex;
    }
    .side a span:not(.count) {
      display: none;
    }
    .me,
    .brand .badge {
      display: none;
    }
  }
  @container (max-width: 520px) {
    .topbar .primary span {
      display: none;
    }
    .stats strong {
      font-size: calc(24px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.11), 1.8));
    }
    .pager {
      flex-direction: column;
      align-items: start;
    }
  }
</style>
