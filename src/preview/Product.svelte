<script lang="ts">
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import Check from '@lucide/svelte/icons/check';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import Clock from '@lucide/svelte/icons/clock';
  import CreditCard from '@lucide/svelte/icons/credit-card';
  import Repeat from '@lucide/svelte/icons/repeat';
  import Users from '@lucide/svelte/icons/users';

  let yearly = $state(true);

  const lines = [
    { item: 'Brand workshop', qty: '1', amount: '1,200.00' },
    { item: 'Identity design · 24 h', qty: '24', amount: '2,880.00' },
    { item: 'Print production', qty: '1', amount: '640.00' },
  ];
  const hours = [6, 7.5, 4, 8, 6.5, 3, 7];

  const plans = [
    { name: 'Solo', monthly: 9, blurb: 'For freelancers billing a handful of clients.', perks: ['Unlimited invoices', 'Time tracking', 'Card and bank payments'] },
    {
      name: 'Studio',
      monthly: 29,
      blurb: 'For small teams who share clients and timesheets.',
      perks: ['Everything in Solo', 'Up to 10 people', 'Recurring invoices', 'Client portal'],
      featured: true,
    },
    { name: 'Agency', monthly: 79, blurb: 'For agencies with retainers and approvals.', perks: ['Everything in Studio', 'Unlimited people', 'Approval flows', 'Priority support'] },
  ];

  const faqs = [
    ['Can I import my clients from a spreadsheet?', 'Yes. Upload a CSV with names and emails and Marlow matches the columns for you. Existing invoices come across as PDFs.'],
    ['Which payment methods do clients get?', 'Cards, bank transfer and Apple Pay out of the box. Payouts land in your account two working days later.'],
    ['What happens when my trial ends?', 'Nothing is charged automatically. Pick a plan when you’re ready, or export everything and leave.'],
    ['Do you handle sales tax?', 'Marlow adds the right rate for your region and keeps a report you can hand to your accountant.'],
  ];
</script>

<div class="site">
  <nav class="nav" aria-label="Sample site">
    <span class="logo"><span class="mark" data-role="primary" aria-hidden="true"></span>Marlow</span>
    <ul class="links">
      <li><a href="#product" aria-current="page">Product</a></li>
      <li><a href="#pricing">Pricing</a></li>
      <li><a href="#faq">Customers</a></li>
      <li><a href="#faq">Changelog</a></li>
    </ul>
    <div class="nav-actions">
      <a href="#pricing" class="signin">Sign in</a>
      <button type="button" class="pbtn primary sm">Start free</button>
    </div>
  </nav>

  <header class="hero" id="product" data-role="background">
    <div class="hero-copy">
      <span class="badge accent">New · Recurring invoices</span>
      <h1>Send the invoice before the coffee cools.</h1>
      <p class="lede">
        Marlow turns tracked hours into a finished invoice in two clicks, chases late payers for you, and shows every client what
        they owe in one tidy portal.
      </p>
      <div class="cta">
        <button type="button" class="pbtn primary">Start free for 30 days</button>
        <button type="button" class="pbtn ghost">Take the tour <ArrowRight size={16} strokeWidth={1.75} /></button>
      </div>
      <p class="small muted">No card needed · Cancel any time · Import from a spreadsheet</p>
    </div>

    <div class="mock" aria-label="Sample invoice in the Marlow app">
      <div class="inv">
        <div class="inv-head">
          <div>
            <p class="small muted">Invoice 0142</p>
            <h3>Fernhill Studio</h3>
          </div>
          <span class="badge success">Paid</span>
        </div>
        <table>
          <tbody>
            {#each lines as l (l.item)}
              <tr>
                <td>{l.item}</td>
                <td class="num muted r">{l.qty}</td>
                <td class="num r">${l.amount}</td>
              </tr>
            {/each}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colspan="2">Total</th>
              <td class="num r total">$4,720.00</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div class="hours">
        <div class="hours-head">
          <span class="small">This week</span>
          <strong class="num">42.5 h</strong>
        </div>
        <svg viewBox="0 0 210 80" role="img" aria-label="Hours tracked per day this week">
          {#each hours as h, i (i)}
            <rect x={6 + i * 29} y={76 - h * 9} width="20" height={h * 9} rx="4" class={i === 3 ? 'f-a' : 'f-p'} />
          {/each}
        </svg>
      </div>
    </div>
  </header>

  <section class="logos" aria-label="Sample customers">
    <p class="small muted">Studios already billing with Marlow</p>
    <ul>
      {#each ['Fernhill', 'Okapi & Co', 'Brightwater', 'Lumen Press', 'Halden'] as name (name)}
        <li>{name}</li>
      {/each}
    </ul>
  </section>

  <section class="features" data-role="background">
    <h2>Everything between “done” and “paid”.</h2>
    <div class="bento">
      <article class="card big">
        <h3><Clock size={20} strokeWidth={1.75} />Time that bills itself</h3>
        <p class="muted">Start a timer from the browser, your phone or Slack. Marlow groups entries by project and turns them into line items.</p>
        <div class="timeline" aria-hidden="true">
          {#each [['Discovery', 'p', 30], ['Design', 's', 46], ['Review', 'a', 18]] as [label, tone, w] (label)}
            <div class="tl-row">
              <span class="small muted">{label}</span>
              <span class="tl-track"><span class="tl-bar {tone}" style:width="{w}%"></span></span>
            </div>
          {/each}
        </div>
      </article>
      <article class="card">
        <h3><Repeat size={20} strokeWidth={1.75} />Retainers on repeat</h3>
        <p class="muted">Set a monthly invoice once. Marlow sends it on the first and nudges anyone who forgets.</p>
      </article>
      <article class="card">
        <h3><Users size={20} strokeWidth={1.75} />A portal for clients</h3>
        <p class="muted">Clients see open invoices, past receipts and approvals without another password to remember.</p>
      </article>
      <article class="card wide">
        <div>
          <h3><CreditCard size={20} strokeWidth={1.75} />Get paid the way they like to pay</h3>
          <p class="muted">Cards, bank transfer and wallets, with payouts in two working days.</p>
        </div>
        <ul class="methods">
          <li><span class="badge secondary">Card</span></li>
          <li><span class="badge">Bank transfer</span></li>
          <li><span class="badge">Apple Pay</span></li>
          <li><span class="badge info">Instant payout · beta</span></li>
        </ul>
      </article>
    </div>
  </section>

  <section class="steps" aria-labelledby="pv-steps">
    <h2 id="pv-steps">From timer to payout in three steps</h2>
    <ol>
      <li>
        <span class="step-n" data-role="secondary">1</span>
        <h3>Track</h3>
        <p class="muted">Log hours against a project as you work, or add them after the fact.</p>
      </li>
      <li>
        <span class="step-n" data-role="secondary">2</span>
        <h3>Invoice</h3>
        <p class="muted">Pick a date range. Marlow drafts the invoice with your rates and tax.</p>
      </li>
      <li>
        <span class="step-n" data-role="secondary">3</span>
        <h3>Get paid</h3>
        <p class="muted">Clients pay from the email. Reminders go out on day 7 and day 14.</p>
      </li>
    </ol>
  </section>

  <section class="quote" data-role="background">
    <blockquote>
      <p>We used to lose a Friday a month to invoicing. Now it’s a ten-minute job and clients pay faster than they ever did.</p>
      <footer>
        <span class="avatar" data-role="secondary" aria-hidden="true">IA</span>
        <span><strong>Ines Alvarado</strong><span class="muted small">Founder, Brightwater</span></span>
      </footer>
    </blockquote>
  </section>

  <section class="pricing" id="pricing">
    <div class="pricing-head">
      <h2>Simple pricing</h2>
      <div class="period" role="radiogroup" aria-label="Billing period">
        <button type="button" role="radio" aria-checked={!yearly} class:on={!yearly} onclick={() => (yearly = false)}>Monthly</button>
        <button type="button" role="radio" aria-checked={yearly} class:on={yearly} onclick={() => (yearly = true)}>Yearly <span class="badge accent">2 months free</span></button>
      </div>
    </div>
    <div class="plans">
      {#each plans as plan (plan.name)}
        <div class="plan" class:featured={plan.featured}>
          <div class="plan-top">
            <h3>{plan.name}</h3>
            {#if plan.featured}<span class="badge primary">Most teams pick this</span>{/if}
          </div>
          <p class="price">
            <span class="num">${yearly ? Math.round((plan.monthly * 10) / 12) : plan.monthly}</span>
            <span class="muted small">per month{yearly ? ', billed yearly' : ''}</span>
          </p>
          <p class="muted small">{plan.blurb}</p>
          <ul>
            {#each plan.perks as perk (perk)}<li><Check size={16} strokeWidth={2} />{perk}</li>{/each}
          </ul>
          <button type="button" class="pbtn {plan.featured ? 'primary' : 'ghost'}">Start with {plan.name}</button>
        </div>
      {/each}
    </div>
  </section>

  <section class="faq" id="faq" data-role="background">
    <h2>Questions people ask first</h2>
    <div class="faq-list">
      {#each faqs as [q, a], i (q)}
        <details open={i === 0}>
          <summary>{q}<ChevronDown size={18} strokeWidth={1.75} /></summary>
          <p class="muted">{a}</p>
        </details>
      {/each}
    </div>
  </section>

  <section class="cta-band">
    <div>
      <h2>Your next invoice could already be sent.</h2>
      <p class="muted">Thirty days free, then from $9 a month.</p>
    </div>
    <div class="cta">
      <button type="button" class="pbtn primary">Start free</button>
      <button type="button" class="pbtn secondary">Talk to us</button>
    </div>
  </section>

  <footer class="foot">
    <span class="logo"><span class="mark" aria-hidden="true"></span>Marlow</span>
    <span class="small muted">Invoicing and time tracking for small studios.</span>
    <span class="foot-links small"><a href="#pricing">Pricing</a><a href="#faq">Help</a><a href="#product">Status</a></span>
  </footer>
</div>

<style>
  .site {
    --gutter: clamp(20px, 5cqi, 72px);
  }
  .small {
    font-size: calc(13px * var(--fs-b));
  }
  .r {
    text-align: right;
  }

  .nav {
    display: flex;
    align-items: center;
    gap: 36px;
    padding: 18px var(--gutter);
    border-bottom: 1px solid var(--c-border);
  }
  .logo {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    font-family: var(--pv-display);
    font-size: calc(21px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.51), 1.8));
    font-weight: calc(600 + var(--pv-wshift));
    letter-spacing: calc(-0.02em + var(--pv-track));
  }
  .mark {
    width: 18px;
    height: 18px;
    border-radius: 5px;
    background: var(--c-primary);
    box-shadow: inset -6px -6px 0 var(--c-accent);
  }
  .links {
    display: flex;
    gap: 24px;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: calc(14px * var(--fs-b));
  }
  .links a,
  .signin {
    color: var(--c-muted);
    text-decoration: none;
    white-space: nowrap;
  }
  .links a:hover,
  .signin:hover,
  .links a[aria-current='page'] {
    color: var(--c-fg);
  }
  .nav-actions {
    display: flex;
    align-items: center;
    gap: 18px;
    margin-left: auto;
    font-size: calc(14px * var(--fs-b));
  }

  .hero {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: clamp(32px, 5cqi, 80px);
    align-items: center;
    padding: clamp(40px, 7cqi, 104px) var(--gutter) clamp(40px, 6cqi, 88px);
  }
  .hero-copy {
    display: grid;
    gap: 22px;
    justify-items: start;
  }
  h1 {
    font-size: calc(clamp(38px, 5.8cqi, 72px) * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    line-height: 1.02;
    letter-spacing: -0.035em;
    font-weight: 600;
    max-width: 13ch;
  }
  .lede {
    font-size: calc(clamp(16px, 1.5cqi, 18px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.56), 1.8));
    max-width: 48ch;
  }
  .cta {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .mock {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 190px;
    gap: 14px;
    align-items: start;
  }
  .inv,
  .hours {
    padding: 20px;
    border: 1px solid var(--c-border);
    border-radius: 14px;
    background: var(--c-surface);
  }
  .inv-head {
    display: flex;
    justify-content: space-between;
    align-items: start;
    gap: 12px;
    margin-bottom: 14px;
  }
  .inv h3 {
    font-size: calc(20px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.29), 1.8));
  }
  .inv table {
    width: 100%;
    border-collapse: collapse;
    font-size: calc(13.5px * var(--fs-b));
  }
  .inv td,
  .inv th {
    padding: 9px 0;
    border-top: 1px solid var(--c-border);
    text-align: left;
    font-weight: 400;
  }
  .inv td + td {
    padding-left: 12px;
  }
  .inv tfoot th,
  .total {
    font-weight: 600;
    border-top: 1px solid var(--c-border-strong);
  }
  .hours {
    display: grid;
    gap: 10px;
    margin-top: 48px;
    background: var(--c-raised);
  }
  .hours-head {
    display: grid;
  }
  .hours strong {
    font-family: var(--pv-display);
    font-size: calc(28px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.8), 1.8));
    letter-spacing: calc(-0.03em + var(--pv-track));
  }
  .hours svg {
    width: 100%;
    height: auto;
  }

  .logos {
    display: flex;
    align-items: center;
    gap: 16px 40px;
    flex-wrap: wrap;
    padding: 26px var(--gutter);
    border-block: 1px solid var(--c-border);
  }
  .logos ul {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 36px;
    margin: 0;
    padding: 0;
    list-style: none;
    font-family: var(--pv-display);
    font-size: calc(20px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.29), 1.8));
    font-weight: calc(600 + var(--pv-wshift));
    letter-spacing: calc(-0.02em + var(--pv-track));
    color: var(--c-muted);
  }

  .features,
  .steps,
  .pricing,
  .faq {
    padding: clamp(48px, 7cqi, 96px) var(--gutter);
  }
  h2 {
    font-size: calc(clamp(28px, 3.6cqi, 42px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.8), 1.8));
    max-width: 20ch;
  }
  .features h2 {
    margin-bottom: 32px;
  }
  .bento {
    display: grid;
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
    grid-template-rows: auto auto auto;
    gap: 16px;
  }
  .card {
    display: grid;
    gap: 10px;
    align-content: start;
    padding: 24px;
    border-radius: 14px;
    background: var(--c-surface);
  }
  .card h3 {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: calc(20px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.29), 1.8));
  }
  .card h3 :global(svg) {
    color: var(--c-primary-text);
    flex: none;
  }
  .big {
    grid-row: span 2;
  }
  .wide {
    grid-column: 1 / -1;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 20px;
  }
  .timeline {
    display: grid;
    gap: 12px;
    margin-top: 16px;
    padding: 18px;
    border-radius: 10px;
    background: var(--c-bg);
  }
  .tl-row {
    display: grid;
    grid-template-columns: 80px minmax(0, 1fr);
    align-items: center;
    gap: 12px;
  }
  .tl-track {
    height: 14px;
    border-radius: 999px;
    background: var(--c-raised);
  }
  .tl-bar {
    display: block;
    height: 100%;
    border-radius: inherit;
  }
  .tl-bar.p {
    background: var(--c-primary);
  }
  .tl-bar.s {
    background: var(--c-secondary);
  }
  .tl-bar.a {
    background: var(--c-accent);
  }
  .methods {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .steps {
    background: var(--c-surface);
  }
  .steps ol {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 32px;
    margin: 36px 0 0;
    padding: 0;
    list-style: none;
  }
  .steps li {
    display: grid;
    gap: 10px;
    padding-top: 18px;
    border-top: 2px solid var(--c-border-strong);
  }
  .step-n {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: 999px;
    background: var(--c-secondary-solid);
    color: var(--c-secondary-fg);
    font-weight: 600;
  }
  .steps h3 {
    font-size: calc(22px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.72), 1.8));
  }

  .quote {
    padding: clamp(56px, 8cqi, 112px) var(--gutter);
  }
  blockquote {
    margin: 0;
    max-width: 30ch;
  }
  blockquote p {
    font-family: var(--pv-display);
    font-size: calc(clamp(26px, 3.6cqi, 44px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.8), 1.8));
    line-height: 1.15;
    letter-spacing: calc(-0.025em + var(--pv-track));
  }
  blockquote footer {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 24px;
  }
  blockquote footer > span:last-child {
    display: grid;
    line-height: calc(1.35 + var(--pv-lshift));
  }
  .avatar {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 999px;
    background: var(--c-secondary-solid);
    color: var(--c-secondary-fg);
    font-weight: 600;
    font-size: calc(14px * var(--fs-b));
  }

  .pricing {
    background: var(--c-surface);
  }
  .pricing-head {
    display: flex;
    justify-content: space-between;
    align-items: end;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 32px;
  }
  .period {
    display: inline-flex;
    gap: 2px;
    padding: 4px;
    border-radius: 10px;
    background: var(--c-raised);
  }
  .period button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 34px;
    padding: 0 14px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: var(--c-muted);
    font: inherit;
    font-size: calc(14px * var(--fs-b));
    font-weight: 550;
    white-space: nowrap;
    cursor: pointer;
  }
  .period button.on {
    background: var(--c-bg);
    color: var(--c-fg);
  }
  .plans {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
  }
  .plan {
    display: grid;
    grid-template-rows: auto auto auto 1fr auto;
    gap: 12px;
    padding: 26px;
    border: 1px solid var(--c-border);
    border-radius: 14px;
    background: var(--c-bg);
  }
  .plan.featured {
    border: 2px solid var(--c-primary-solid);
    padding: 25px;
  }
  .plan-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }
  .plan h3 {
    font-size: calc(21px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.51), 1.8));
  }
  .price .num {
    font-family: var(--pv-display);
    font-size: calc(42px * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    font-weight: calc(600 + var(--pv-wshift));
    letter-spacing: calc(-0.03em + var(--pv-track));
  }
  .plan ul {
    display: grid;
    gap: 8px;
    margin: 6px 0 10px;
    padding: 0;
    list-style: none;
    font-size: calc(14px * var(--fs-b));
    align-content: start;
  }
  .plan li {
    display: flex;
    gap: 8px;
  }
  .plan li :global(svg) {
    flex: none;
    margin-top: 3px;
    color: var(--c-primary-text);
  }

  .faq {
    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    gap: 40px;
    align-items: start;
  }
  .faq-list {
    border-top: 1px solid var(--c-border);
  }
  details {
    border-bottom: 1px solid var(--c-border);
  }
  summary {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    padding: 18px 0;
    font-size: calc(16px * var(--fs-b));
    font-weight: 550;
    cursor: pointer;
    list-style: none;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary :global(svg) {
    flex: none;
    color: var(--c-muted);
    transition: transform var(--dur-short) var(--ease-out);
  }
  details[open] summary :global(svg) {
    transform: rotate(180deg);
  }
  details p {
    padding-bottom: 18px;
    max-width: 60ch;
  }

  .cta-band {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 24px;
    flex-wrap: wrap;
    margin: 0 var(--gutter) clamp(48px, 6cqi, 80px);
    padding: clamp(28px, 4cqi, 48px);
    border-radius: 18px;
    background: var(--c-raised);
  }
  .cta-band h2 {
    font-size: calc(clamp(24px, 3cqi, 34px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.95), 1.8));
  }
  .cta-band p {
    margin-top: 8px;
  }

  .foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 20px;
    padding: 24px var(--gutter) 28px;
    border-top: 1px solid var(--c-border);
  }
  .foot .logo {
    font-size: calc(17px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.56), 1.8));
  }
  .foot .mark {
    width: 14px;
    height: 14px;
  }
  .foot-links {
    display: flex;
    gap: 18px;
    margin-left: auto;
  }

  @container (max-width: 960px) {
    .hero,
    .faq {
      grid-template-columns: minmax(0, 1fr);
    }
    .plans {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  @container (max-width: 760px) {
    .links {
      display: none;
    }
    .bento {
      grid-template-columns: minmax(0, 1fr);
    }
    .big {
      grid-row: auto;
    }
    .wide {
      grid-template-columns: minmax(0, 1fr);
    }
    .steps ol {
      grid-template-columns: minmax(0, 1fr);
      gap: 24px;
    }
  }
  @container (max-width: 520px) {
    .nav {
      gap: 12px;
    }
    .signin {
      display: none;
    }
    .mock {
      grid-template-columns: minmax(0, 1fr);
    }
    .hours {
      margin-top: 0;
    }
    .foot-links {
      margin-left: 0;
    }
  }
</style>
