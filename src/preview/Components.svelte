<script lang="ts">
  import AlertTriangle from '@lucide/svelte/icons/alert-triangle';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import CheckCircle from '@lucide/svelte/icons/check-circle-2';
  import Info from '@lucide/svelte/icons/info';
  import Plus from '@lucide/svelte/icons/plus';
  import XCircle from '@lucide/svelte/icons/x-circle';
  import X from '@lucide/svelte/icons/x';

  let on = $state(true);
  let off = $state(false);
  let tab = $state('overview');

  const rows = [
    { id: 'INV-0142', client: 'Fernhill Studio', amount: '$4,720.00', status: 'success', label: 'Paid' },
    { id: 'INV-0141', client: 'Okapi & Co', amount: '$1,980.00', status: 'warning', label: 'Due in 3 days' },
    { id: 'INV-0139', client: 'Brightwater', amount: '$860.00', status: 'error', label: 'Overdue' },
    { id: 'INV-0138', client: 'Lumen Press', amount: '$2,310.00', status: 'info', label: 'Sent' },
  ] as const;

  const alerts = [
    { kind: 'success', icon: CheckCircle, title: 'Invoice sent', body: 'Fernhill Studio will get it in a minute.' },
    { kind: 'warning', icon: AlertTriangle, title: 'Card expires soon', body: 'Update it before 30 November to keep paying.' },
    { kind: 'error', icon: XCircle, title: 'Payment failed', body: 'The bank declined the charge. Try another card.' },
    { kind: 'info', icon: Info, title: 'New: recurring invoices', body: 'Send the same invoice every month, automatically.' },
  ] as const;

  const VARIANTS = ['primary', 'secondary', 'accent', 'ghost'] as const;
  const STATES = ['Rest', 'Hover', 'Pressed', 'Focus', 'Disabled'] as const;
</script>

<div class="site">
  <header class="intro" data-role="background">
    <p class="kicker muted">Component sheet</p>
    <h1>Every part, every state</h1>
    <p class="lede">Buttons, fields, feedback and data in one place, so the palette, type and shape can be judged on the pieces a product is actually built from.</p>
  </header>

  <section class="block" aria-labelledby="cs-type">
    <h2 id="cs-type" class="label">Type</h2>
    <div class="specimen">
      <h1>Display heading</h1>
      <h2>Section heading</h2>
      <h3>Card heading</h3>
      <h4>Small heading</h4>
      <p class="body">
        Body text sits here, long enough to wrap so the line height and measure can be judged. Links look
        <a href="#cs-type">like this</a>, and <code>inline code</code> uses the code face.
      </p>
      <p class="small muted">Caption and metadata · 3 minutes ago</p>
      <pre class="codeblock"><code>const total = invoices
  .filter((i) =&gt; i.status === 'paid')
  .reduce((sum, i) =&gt; sum + i.amount, 0);</code></pre>
    </div>
  </section>

  <section class="block" aria-labelledby="cs-buttons">
    <h2 id="cs-buttons" class="label">Buttons</h2>
    <div class="grid">
      <div class="card stack">
        <p class="small muted">Variants</p>
        <div class="row">
          <button type="button" class="pbtn primary">Primary</button>
          <button type="button" class="pbtn secondary">Secondary</button>
          <button type="button" class="pbtn accent">Accent</button>
          <button type="button" class="pbtn ghost">Ghost</button>
        </div>
      </div>
      <div class="card stack">
        <p class="small muted">Sizes and states</p>
        <div class="row">
          <button type="button" class="pbtn primary"><Plus size={16} strokeWidth={2} />New invoice</button>
          <button type="button" class="pbtn primary sm">Small</button>
          <button type="button" class="pbtn primary" disabled>Disabled</button>
          <button type="button" class="pbtn ghost sm">Learn more<ArrowRight size={14} strokeWidth={2} /></button>
        </div>
      </div>
    </div>
  </section>

  <section class="block" aria-labelledby="cs-states">
    <h2 id="cs-states" class="label">States</h2>
    <div class="card states" role="table" aria-label="Button states">
      <div class="st-row st-head" role="row">
        <span role="columnheader"></span>
        {#each STATES as st (st)}<span role="columnheader" class="small muted">{st}</span>{/each}
      </div>
      {#each VARIANTS as v (v)}
        <div class="st-row" role="row">
          <span role="rowheader" class="small muted">{v[0].toUpperCase() + v.slice(1)}</span>
          {#each STATES as st (st)}
            <span role="cell">
              <button
                type="button"
                tabindex="-1"
                class="pbtn sm {v}"
                class:is-hover={st === 'Hover'}
                class:is-pressed={st === 'Pressed'}
                class:is-focus={st === 'Focus'}
                disabled={st === 'Disabled'}>Save</button
              >
            </span>
          {/each}
        </div>
      {/each}
    </div>
    <div class="grid">
      <div class="card stack">
        <p class="small muted">Fields</p>
        <input class="input" tabindex="-1" value="Rest" aria-label="Rest" />
        <input class="input is-focus" tabindex="-1" value="Focus" aria-label="Focus" />
        <input class="input" tabindex="-1" value="Invalid" aria-label="Invalid" aria-invalid="true" />
        <input class="input" tabindex="-1" value="Disabled" aria-label="Disabled" disabled />
      </div>
      <div class="card stack">
        <p class="small muted">Items</p>
        <div class="items" role="listbox" aria-label="Item states">
          <div class="item" role="option" aria-selected="false">Rest</div>
          <div class="item is-hover" role="option" aria-selected="false">Hover</div>
          <div class="item is-pressed" role="option" aria-selected="false">Pressed</div>
          <div class="item" role="option" aria-selected="true">Selected</div>
          <div class="item" role="option" aria-selected="false" aria-disabled="true">Disabled</div>
        </div>
      </div>
    </div>
  </section>

  <section class="block" aria-labelledby="cs-forms">
    <h2 id="cs-forms" class="label">Forms</h2>
    <div class="grid">
      <div class="card stack">
        <label class="field">Client name <input class="input" value="Fernhill Studio" /></label>
        <label class="field">Email <input class="input" placeholder="you@example.com" /></label>
        <label class="field">
          Amount
          <input class="input" value="-40" aria-invalid="true" />
          <span class="err small" data-role="error">Enter an amount above zero.</span>
        </label>
        <label class="field">Reference <input class="input" value="Locked by your admin" disabled /></label>
      </div>
      <div class="card stack">
        <label class="field">
          Currency
          <select class="input">
            <option>EUR — Euro</option>
            <option>USD — US dollar</option>
          </select>
        </label>
        <label class="field">Note <textarea class="input" rows="3">Thanks for the quick turnaround.</textarea></label>
        <div class="choices">
          <label><input type="checkbox" checked /> Send a copy to me</label>
          <label><input type="checkbox" /> Attach the PDF</label>
          <label><input type="radio" name="cs-due" checked /> Due on receipt</label>
          <label><input type="radio" name="cs-due" /> Due in 30 days</label>
        </div>
        <div class="toggles">
          <span class="toggle">
            <button type="button" class="switch" role="switch" aria-checked={on} aria-label="Reminders" onclick={() => (on = !on)}></button>
            Reminders
          </span>
          <span class="toggle">
            <button type="button" class="switch" role="switch" aria-checked={off} aria-label="Late fees" onclick={() => (off = !off)}></button>
            Late fees
          </span>
        </div>
      </div>
    </div>
  </section>

  <section class="block" aria-labelledby="cs-feedback">
    <h2 id="cs-feedback" class="label">Feedback</h2>
    <div class="row badges">
      <span class="badge primary">Primary</span>
      <span class="badge secondary">Secondary</span>
      <span class="badge accent">Accent</span>
      <span class="badge success">Paid</span>
      <span class="badge warning">Due soon</span>
      <span class="badge error">Overdue</span>
      <span class="badge info">Draft</span>
    </div>
    <div class="grid alerts">
      {#each alerts as a (a.kind)}
        <div class="alert {a.kind}" role="status">
          <a.icon size={18} strokeWidth={2} />
          <div>
            <strong>{a.title}</strong>
            <p class="small">{a.body}</p>
          </div>
        </div>
      {/each}
    </div>
    <div class="grid">
      <div class="card stack">
        <p class="small muted">Progress</p>
        <div class="progress" role="progressbar" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" aria-label="Paid this month">
          <span data-role="primary" style:width="64%"></span>
        </div>
        <p class="small"><strong class="num">64%</strong> of this month’s invoices paid</p>
      </div>
      <div class="toast" role="status">
        <CheckCircle size={18} strokeWidth={2} />
        <span>Saved. Reminders go out on Monday.</span>
        <button type="button" class="pbtn ghost sm">Undo</button>
        <button type="button" class="close" aria-label="Dismiss"><X size={16} strokeWidth={2} /></button>
      </div>
    </div>
  </section>

  <section class="block" aria-labelledby="cs-nav">
    <h2 id="cs-nav" class="label">Navigation</h2>
    <div class="tabs" role="tablist" aria-label="Invoice sections">
      {#each ['overview', 'payments', 'activity'] as t (t)}
        <button type="button" role="tab" aria-selected={tab === t} onclick={() => (tab = t)}>{t[0].toUpperCase() + t.slice(1)}</button>
      {/each}
    </div>
    <nav class="crumbs small" aria-label="Breadcrumb">
      <a href="#cs-nav">Invoices</a><span class="muted">/</span><a href="#cs-nav">2026</a><span class="muted">/</span><span>INV-0142</span>
    </nav>
  </section>

  <section class="block" aria-labelledby="cs-data">
    <h2 id="cs-data" class="label">Data</h2>
    <div class="card table-card">
      <table>
        <thead>
          <tr><th>Invoice</th><th>Client</th><th class="right">Amount</th><th>Status</th></tr>
        </thead>
        <tbody>
          {#each rows as r (r.id)}
            <tr>
              <td class="mono">{r.id}</td>
              <td>{r.client}</td>
              <td class="right num">{r.amount}</td>
              <td><span class="badge {r.status}">{r.label}</span></td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <div class="grid">
      <article class="card stack profile">
        <div class="who">
          <span class="avatar" data-role="secondary">AT</span>
          <div>
            <h3>Aiko Tanaka</h3>
            <p class="small muted">Owner · Osaka</p>
          </div>
        </div>
        <p>Twelve invoices this quarter, all on time. Prefers a PDF copy.</p>
        <div class="row">
          <button type="button" class="pbtn primary sm">Message</button>
          <button type="button" class="pbtn ghost sm">View history</button>
        </div>
      </article>
      <article class="card stack stat">
        <p class="small muted">Outstanding</p>
        <p class="figure num">$5,150</p>
        <p class="small"><span class="badge success">−12%</span> vs last month</p>
      </article>
    </div>
  </section>
</div>

<style>
  .site {
    max-width: 1080px;
    margin: 0 auto;
    padding: calc(40px * var(--pv-d)) calc(32px * var(--pv-d)) calc(64px * var(--pv-d));
  }
  .intro {
    display: grid;
    gap: calc(12px * var(--pv-d));
    padding-bottom: calc(32px * var(--pv-d));
    border-bottom: 1px solid var(--c-border);
  }
  .kicker {
    font-size: calc(13px * var(--fs-b));
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .intro h1 {
    font-size: calc(44px * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
  }
  .lede {
    max-width: 60ch;
    font-size: calc(17px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.56), 1.8));
    color: var(--c-muted);
  }

  .block {
    display: grid;
    gap: calc(16px * var(--pv-d));
    padding: calc(32px * var(--pv-d)) 0;
    border-bottom: 1px solid var(--c-border);
  }
  .label {
    font-family: var(--pv-body);
    font-size: calc(13px * var(--fs-b));
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--c-muted);
  }
  .states {
    display: grid;
    gap: calc(10px * var(--pv-d));
    margin-bottom: calc(16px * var(--pv-d));
    overflow-x: auto;
  }
  .st-row {
    display: grid;
    grid-template-columns: 88px repeat(5, minmax(84px, 1fr));
    align-items: center;
    gap: calc(10px * var(--pv-d));
  }
  .st-head {
    padding-bottom: calc(4px * var(--pv-d));
    border-bottom: 1px solid var(--c-border);
  }
  .items {
    display: grid;
    gap: 2px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: calc(16px * var(--pv-d));
  }
  .card {
    padding: calc(20px * var(--pv-d));
    border: var(--pv-bw) solid var(--c-border);
    border-radius: calc(14px * var(--pv-rk));
    background: var(--c-surface);
    box-shadow: var(--pv-shadow);
  }
  .stack {
    display: grid;
    align-content: start;
    gap: calc(12px * var(--pv-d));
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: calc(8px * var(--pv-d));
  }
  .small {
    font-size: calc(13px * var(--fs-b));
  }

  .specimen {
    display: grid;
    gap: calc(12px * var(--pv-d));
  }
  .specimen h1 {
    font-size: calc(40px * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
  }
  .specimen h2 {
    font-size: calc(28px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.8), 1.8));
  }
  .specimen h3 {
    font-size: calc(21px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.51), 1.8));
  }
  .specimen h4 {
    font-size: calc(17px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.56), 1.8));
  }
  .body {
    max-width: 68ch;
  }
  code,
  .mono {
    font-family: var(--pv-mono);
    font-size: calc(13px * var(--fs-b));
  }
  .body code {
    padding: 2px calc(6px * var(--pv-d));
    border-radius: calc(4px * var(--pv-rk) + var(--pv-pill));
    background: var(--c-surface);
  }
  .codeblock {
    margin: 0;
    padding: calc(16px * var(--pv-d));
    overflow-x: auto;
    border: var(--pv-bw) solid var(--c-border);
    border-radius: calc(10px * var(--pv-rk));
    background: var(--c-surface);
    line-height: calc(1.6 + var(--pv-lshift));
    box-shadow: var(--pv-shadow);
  }

  .err {
    color: var(--c-error);
  }
  .choices {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: calc(8px * var(--pv-d));
    font-size: calc(14px * var(--fs-b));
  }
  .choices label {
    display: flex;
    align-items: center;
    gap: calc(8px * var(--pv-d));
  }
  .toggles {
    display: flex;
    flex-wrap: wrap;
    gap: calc(20px * var(--pv-d));
    font-size: calc(14px * var(--fs-b));
  }
  .toggle {
    display: inline-flex;
    align-items: center;
    gap: calc(10px * var(--pv-d));
  }

  .badges {
    gap: calc(6px * var(--pv-d));
  }
  .alerts {
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  }
  .alert {
    display: flex;
    gap: calc(10px * var(--pv-d));
    padding: calc(14px * var(--pv-d));
    border-radius: calc(10px * var(--pv-rk));
  }
  .alert p {
    margin-top: 2px;
    color: var(--c-fg);
  }
  .alert.success {
    background: var(--c-success-soft);
    color: var(--c-success);
  }
  .alert.warning {
    background: var(--c-warning-soft);
    color: var(--c-warning);
  }
  .alert.error {
    background: var(--c-error-soft);
    color: var(--c-error);
  }
  .alert.info {
    background: var(--c-info-soft);
    color: var(--c-info);
  }
  .alert strong {
    font-size: calc(14px * var(--fs-b));
  }
  .progress {
    height: 8px;
    overflow: hidden;
    border-radius: 999px;
    background: var(--c-raised);
  }
  .progress span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--c-primary-solid);
  }
  .toast {
    display: flex;
    align-items: center;
    align-self: start;
    gap: calc(10px * var(--pv-d));
    padding: calc(12px * var(--pv-d)) calc(12px * var(--pv-d)) calc(12px * var(--pv-d)) calc(16px * var(--pv-d));
    border-radius: calc(12px * var(--pv-rk));
    background: var(--c-fg);
    color: var(--c-bg);
    font-size: calc(14px * var(--fs-b));
  }
  .toast span {
    flex: 1;
  }
  .toast .pbtn.ghost {
    color: inherit;
  }
  .close {
    display: grid;
    place-items: center;
    width: calc(28px * var(--pv-d));
    height: calc(28px * var(--pv-d));
    padding: 0;
    border: 0;
    border-radius: calc(6px * var(--pv-rk) + var(--pv-pill));
    background: transparent;
    color: inherit;
    opacity: 0.7;
  }

  .tabs {
    display: flex;
    gap: calc(4px * var(--pv-d));
    border-bottom: 1px solid var(--c-border);
  }
  .tabs button {
    padding: calc(10px * var(--pv-d)) calc(14px * var(--pv-d));
    border: 0;
    border-bottom: 2px solid transparent;
    background: transparent;
    color: var(--c-muted);
    font: inherit;
    font-size: calc(14px * var(--fs-b));
    font-weight: 550;
    cursor: pointer;
  }
  .tabs button[aria-selected='true'] {
    border-bottom-color: var(--c-primary-solid);
    color: var(--c-fg);
  }
  .crumbs {
    display: flex;
    gap: calc(8px * var(--pv-d));
  }

  .table-card {
    padding: 0;
    overflow-x: auto;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: calc(14px * var(--fs-b));
  }
  th,
  td {
    padding: calc(12px * var(--pv-d)) calc(16px * var(--pv-d));
    text-align: left;
    border-bottom: 1px solid var(--c-border);
  }
  th {
    font-size: calc(12px * var(--fs-b));
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--c-muted);
    background: var(--c-surface);
  }
  tbody tr:last-child td {
    border-bottom: 0;
  }
  tbody tr:hover {
    background: var(--c-raised);
  }
  .right {
    text-align: right;
  }
  .who {
    display: flex;
    align-items: center;
    gap: calc(12px * var(--pv-d));
  }
  .avatar {
    display: grid;
    place-items: center;
    width: calc(44px * var(--pv-d));
    height: calc(44px * var(--pv-d));
    border-radius: 999px;
    background: var(--c-secondary-solid);
    color: var(--c-secondary-fg);
    font-weight: 600;
  }
  .profile h3 {
    font-size: calc(18px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.82), 1.8));
  }
  .figure {
    font-family: var(--pv-display);
    font-size: calc(40px * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    font-weight: calc(600 + var(--pv-wshift));
    line-height: 1;
    letter-spacing: calc(-0.02em + var(--pv-track));
  }

  @container (max-width: 560px) {
    .site {
      padding: calc(28px * var(--pv-d)) calc(18px * var(--pv-d)) calc(48px * var(--pv-d));
    }
    .intro h1 {
      font-size: calc(32px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.4), 1.8));
    }
    .choices {
      grid-template-columns: 1fr;
    }
  }
</style>
