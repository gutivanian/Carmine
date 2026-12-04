<script lang="ts">
  import ArrowDownLeft from '@lucide/svelte/icons/arrow-down-left';
  import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
  import Bell from '@lucide/svelte/icons/bell';
  import ChartPie from '@lucide/svelte/icons/chart-pie';
  import CreditCard from '@lucide/svelte/icons/credit-card';
  import House from '@lucide/svelte/icons/house';
  import PiggyBank from '@lucide/svelte/icons/piggy-bank';
  import Plus from '@lucide/svelte/icons/plus';
  import Send from '@lucide/svelte/icons/send';
  import User from '@lucide/svelte/icons/user';

  // Spending split for the donut: [label, share, paint class]
  const SPEND = [
    ['Home', 0.42, 'f-p'],
    ['Food', 0.26, 'f-s'],
    ['Travel', 0.18, 'f-a'],
    ['Other', 0.14, 'f-border-strong'],
  ] as const;
  const R = 46;
  const CIRC = 2 * Math.PI * R;
  const arcs = SPEND.map(([label, share, cls], i) => ({
    label,
    share,
    cls,
    offset: -SPEND.slice(0, i).reduce((sum, s) => sum + s[1], 0) * CIRC,
  }));

  const txns = [
    { who: 'Salary · Okapi Ltd', when: 'Today', amount: 3200, cat: 'Income' },
    { who: 'Harbour Market', when: 'Today', amount: -46.2, cat: 'Food' },
    { who: 'City Rail', when: 'Yesterday', amount: -12.8, cat: 'Travel' },
    { who: 'Rent · Wharf Lane', when: '1 Oct', amount: -1150, cat: 'Home' },
    { who: 'Refund · Tidewater', when: '30 Sep', amount: 34, cat: 'Other' },
  ];
  const goals = [
    { name: 'Japan trip', saved: 2140, target: 3500 },
    { name: 'New bike', saved: 610, target: 900 },
  ];
  const money = (n: number) =>
    `${n < 0 ? '−' : '+'}£${Math.abs(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  let tab = $state('home');
</script>

<div class="app">
  <header class="bar" data-role="background">
    <div>
      <p class="small muted">Good evening</p>
      <p class="hello">Sam Okoro</p>
    </div>
    <button type="button" class="round" aria-label="Notifications, 2 unread">
      <Bell size={18} strokeWidth={1.75} /><span class="dot" data-role="accent" aria-hidden="true"></span>
    </button>
  </header>

  <div class="grid">
    <div class="col">
      <section class="balance" data-role="primary" aria-label="Current account">
        <p class="small">Current account · •• 4821</p>
        <p class="amount num">£8,412<span>.60</span></p>
        <p class="small">+£1,240 this month</p>
        <div class="actions">
          {#each [[Send, 'Send'], [ArrowDownLeft, 'Request'], [Plus, 'Top up'], [CreditCard, 'Cards']] as const as [Icon, label] (label)}
            <button type="button"><span class="ic"><Icon size={18} strokeWidth={1.75} /></span>{label}</button>
          {/each}
        </div>
      </section>

      <section class="card" aria-labelledby="pv-spend">
        <div class="card-head">
          <h2 id="pv-spend">Spending in October</h2>
          <span class="badge warning">78% of budget</span>
        </div>
        <div class="spend">
          <svg viewBox="0 0 120 120" role="img" aria-label="Spending by category: {SPEND.map(([l, s]) => `${l} ${Math.round(s * 100)}%`).join(', ')}">
            <circle cx="60" cy="60" r={R} fill="none" stroke-width="16" class="s-border" />
            {#each arcs as a (a.label)}
              <circle
                cx="60"
                cy="60"
                r={R}
                fill="none"
                stroke-width="16"
                class={a.cls.replace('f-', 's-')}
                stroke-dasharray="{a.share * CIRC - 2} {CIRC}"
                stroke-dashoffset={a.offset}
                transform="rotate(-90 60 60)"
              />
            {/each}
            <text x="60" y="58" text-anchor="middle" class="donut-n">£1,982</text>
            <text x="60" y="74" text-anchor="middle" class="donut-l">spent</text>
          </svg>
          <ul class="legend">
            {#each arcs as a (a.label)}
              <li><span class="key {a.cls}-bg"></span>{a.label}<span class="num muted">{Math.round(a.share * 100)}%</span></li>
            {/each}
          </ul>
        </div>
      </section>
    </div>

    <div class="col">
      <section class="card" aria-labelledby="pv-txns">
        <div class="card-head">
          <h2 id="pv-txns">Recent</h2>
          <a href="#pv-txns" class="small">See all</a>
        </div>
        <ul class="txns">
          {#each txns as t (t.who)}
            <li>
              <span class="ic-round" class:in={t.amount > 0}>
                {#if t.amount > 0}<ArrowDownLeft size={16} strokeWidth={2} />{:else}<ArrowUpRight size={16} strokeWidth={2} />{/if}
              </span>
              <span class="who"><strong>{t.who}</strong><span class="muted small">{t.when} · {t.cat}</span></span>
              <span class="amt num" class:in={t.amount > 0}>{money(t.amount)}</span>
            </li>
          {/each}
        </ul>
      </section>

      <section class="card" aria-labelledby="pv-goals">
        <div class="card-head">
          <h2 id="pv-goals">Savings pots</h2>
          <button type="button" class="pbtn secondary sm"><PiggyBank size={15} strokeWidth={1.75} />New pot</button>
        </div>
        {#each goals as g (g.name)}
          {@const pct = Math.round((g.saved / g.target) * 100)}
          <div class="goal">
            <div class="goal-row"><strong>{g.name}</strong><span class="num small muted">£{g.saved.toLocaleString('en-GB')} of £{g.target.toLocaleString('en-GB')}</span></div>
            <div class="bar-track" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" aria-label={g.name}>
              <span style:width="{pct}%"></span>
            </div>
          </div>
        {/each}
        <p class="alert small"><span class="badge success">On track</span> You’ll reach Japan trip by March at this rate.</p>
      </section>
    </div>
  </div>

  <nav class="tabs" aria-label="Sample app tabs">
    {#each [['home', House, 'Home'], ['spend', ChartPie, 'Spending'], ['pay', Send, 'Payments'], ['me', User, 'Profile']] as const as [id, Icon, label] (id)}
      <button type="button" class:on={tab === id} aria-current={tab === id ? 'page' : undefined} onclick={() => (tab = id)}>
        <Icon size={20} strokeWidth={1.75} /><span>{label}</span>
      </button>
    {/each}
  </nav>
</div>

<style>
  .app {
    max-width: 1080px;
    margin: 0 auto;
    padding: 16px clamp(14px, 3cqi, 32px) 0;
  }
  .small {
    font-size: calc(13px * var(--fs-b));
  }
  .bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: calc(8px * var(--pv-d)) 0 calc(18px * var(--pv-d));
  }
  .hello {
    font-family: var(--pv-display);
    font-size: calc(24px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.11), 1.8));
    font-weight: calc(600 + var(--pv-wshift));
    letter-spacing: calc(-0.02em + var(--pv-track));
  }
  .round {
    position: relative;
    display: grid;
    place-items: center;
    width: calc(42px * var(--pv-d));
    height: calc(42px * var(--pv-d));
    border: var(--pv-bw) solid var(--c-border);
    border-radius: 999px;
    background: var(--c-surface);
    color: var(--c-fg);
    cursor: pointer;
  }
  .dot {
    position: absolute;
    top: 9px;
    right: 10px;
    width: 8px;
    height: 8px;
    border-radius: 999px;
    background: var(--c-accent);
    box-shadow: 0 0 0 2px var(--c-surface);
  }

  .grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: calc(16px * var(--pv-d));
  }
  .col {
    display: grid;
    gap: calc(16px * var(--pv-d));
    align-content: start;
  }
  .balance {
    display: grid;
    gap: calc(4px * var(--pv-d));
    padding: calc(22px * var(--pv-d));
    border-radius: calc(20px * var(--pv-rk));
    background: var(--c-primary-solid);
    color: var(--c-primary-fg);
  }
  .amount {
    font-family: var(--pv-display);
    font-size: calc(clamp(40px, 6cqi, 52px) * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    font-weight: calc(600 + var(--pv-wshift));
    letter-spacing: calc(-0.04em + var(--pv-track));
    line-height: 1.1;
  }
  .amount span {
    font-size: 0.5em;
    opacity: 0.8;
  }
  .actions {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: calc(8px * var(--pv-d));
    margin-top: calc(16px * var(--pv-d));
  }
  .actions button {
    display: grid;
    justify-items: center;
    gap: calc(6px * var(--pv-d));
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-size: calc(12px * var(--fs-b));
    cursor: pointer;
  }
  .ic {
    display: grid;
    place-items: center;
    width: calc(46px * var(--pv-d));
    height: calc(46px * var(--pv-d));
    border-radius: 999px;
    background: var(--c-primary-hover);
  }

  .card {
    display: grid;
    gap: calc(14px * var(--pv-d));
    padding: calc(18px * var(--pv-d));
    border: var(--pv-bw) solid var(--c-border);
    border-radius: calc(18px * var(--pv-rk));
    background: var(--c-surface);
    box-shadow: var(--pv-shadow);
  }
  .card-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: calc(10px * var(--pv-d));
  }
  h2 {
    font-family: var(--pv-body);
    font-size: calc(16px * var(--fs-b));
    font-weight: 650;
    letter-spacing: -0.01em;
  }
  .spend {
    display: grid;
    grid-template-columns: 140px minmax(0, 1fr);
    gap: calc(20px * var(--pv-d));
    align-items: center;
  }
  .spend svg {
    width: 100%;
    height: auto;
  }
  .donut-n {
    font-family: var(--pv-display);
    font-size: calc(15px * var(--fs-b));
    font-weight: calc(600 + var(--pv-wshift));
    fill: var(--c-fg);
  }
  .donut-l {
    font-size: calc(9px * var(--fs-b));
    fill: var(--c-muted);
  }
  .legend {
    display: grid;
    gap: calc(8px * var(--pv-d));
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: calc(14px * var(--fs-b));
  }
  .legend li {
    display: flex;
    align-items: center;
    gap: calc(8px * var(--pv-d));
  }
  .legend .num {
    margin-left: auto;
  }
  .key {
    width: 10px;
    height: 10px;
    border-radius: calc(3px * var(--pv-rk) + var(--pv-pill));
  }
  .f-p-bg {
    background: var(--c-primary);
  }
  .f-s-bg {
    background: var(--c-secondary);
  }
  .f-a-bg {
    background: var(--c-accent);
  }
  .f-border-strong-bg {
    background: var(--c-border-strong);
  }

  .txns {
    display: grid;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .txns li {
    display: grid;
    grid-template-columns: 36px minmax(0, 1fr) auto;
    align-items: center;
    gap: calc(12px * var(--pv-d));
    padding: calc(10px * var(--pv-d)) 0;
    border-top: 1px solid var(--c-border);
  }
  .txns li:first-child {
    border-top: 0;
  }
  .ic-round {
    display: grid;
    place-items: center;
    width: calc(36px * var(--pv-d));
    height: calc(36px * var(--pv-d));
    border-radius: 999px;
    background: var(--c-raised);
    color: var(--c-muted);
  }
  .ic-round.in {
    background: var(--c-success-soft);
    color: var(--c-success);
  }
  .who {
    display: grid;
    min-width: 0;
    font-size: calc(14px * var(--fs-b));
  }
  .who strong {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .amt {
    font-weight: 600;
  }
  .amt.in {
    color: var(--c-success);
  }

  .goal {
    display: grid;
    gap: calc(6px * var(--pv-d));
  }
  .goal-row {
    display: flex;
    justify-content: space-between;
    gap: calc(8px * var(--pv-d));
    font-size: calc(14px * var(--fs-b));
  }
  .bar-track {
    height: 8px;
    border-radius: 999px;
    background: var(--c-raised);
    overflow: hidden;
  }
  .bar-track span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--c-accent);
  }
  .alert {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: calc(8px * var(--pv-d));
  }

  .tabs {
    position: sticky;
    bottom: 0;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    margin: 20px calc(-1 * clamp(14px, 3cqi, 32px)) 0;
    padding: calc(8px * var(--pv-d)) calc(8px * var(--pv-d)) calc(12px * var(--pv-d));
    border-top: 1px solid var(--c-border);
    background: var(--c-bg);
  }
  .tabs button {
    display: grid;
    justify-items: center;
    gap: calc(3px * var(--pv-d));
    padding: calc(6px * var(--pv-d)) 0;
    border: 0;
    background: none;
    color: var(--c-muted);
    font: inherit;
    font-size: calc(11px * var(--fs-b));
    cursor: pointer;
  }
  .tabs button.on {
    color: var(--c-primary-text);
    font-weight: 600;
  }

  @container (max-width: 760px) {
    .grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  @container (max-width: 380px) {
    .spend {
      grid-template-columns: minmax(0, 1fr);
      justify-items: center;
    }
    .spend svg {
      max-width: 160px;
    }
    .legend {
      width: 100%;
    }
  }
</style>
