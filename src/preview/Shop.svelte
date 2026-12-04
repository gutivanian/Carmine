<script lang="ts">
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import CircleCheck from '@lucide/svelte/icons/circle-check';
  import CircleX from '@lucide/svelte/icons/circle-x';
  import Check from '@lucide/svelte/icons/check';
  import Info from '@lucide/svelte/icons/info';
  import ShoppingBag from '@lucide/svelte/icons/shopping-bag';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import Art from './Art.svelte';

  type Status = 'success' | 'warning' | 'error' | 'info';

  const products = [
    { kind: 'bowl', name: 'Low tide bowl', glaze: 'Celadon over iron', price: 48, badge: ['New', 'accent'] },
    { kind: 'mug', name: 'Harbour mug', glaze: 'Matte oat, speckled', price: 34, badge: ['Low stock', 'warning'] },
    { kind: 'vase', name: 'Bud vase', glaze: 'Shino, carbon trap', price: 62, badge: null },
    { kind: 'plate', name: 'Supper plate', glaze: 'Tenmoku rim', price: 40, badge: ['Back in May', 'info'] },
  ] as const;

  const classes: { name: string; date: string; length: string; spots: string; price: string; status: [string, Status] }[] = [
    { name: 'Wheel basics', date: 'Sat 12 Apr', length: '3 h', spots: '2 of 8', price: '$85', status: ['Few spots', 'warning'] },
    { name: 'Glaze lab', date: 'Tue 15 Apr', length: '2 h', spots: '6 of 10', price: '$60', status: ['Open', 'success'] },
    { name: 'Hand-building for families', date: 'Sun 20 Apr', length: '2 h', spots: '0 of 12', price: '$45', status: ['Full', 'error'] },
    { name: 'Raku evening', date: 'Fri 25 Apr', length: '4 h', spots: '—', price: '$120', status: ['Waitlist', 'info'] },
    { name: 'Open studio', date: 'Every Wed', length: '3 h', spots: '9 of 14', price: '$30', status: ['Open', 'success'] },
  ];

  const plans = [
    {
      name: 'Drop-in',
      price: '$30',
      per: 'a session',
      lede: 'Wheel time with a tutor on hand. Bring your own clay or buy a bag at the door.',
      perks: ['Three hours of wheel time', 'Tools and apron included', 'One bisque firing'],
      cta: 'Book a session',
      featured: false,
    },
    {
      name: 'Four-week course',
      price: '$280',
      per: 'per course',
      lede: 'From centring to glazing, one evening a week, eight people at most.',
      perks: ['12 kg of stoneware clay', 'All glaze and kiln firings', 'Take home six finished pieces', 'Recorded technique notes'],
      cta: 'Join the May course',
      featured: true,
    },
    {
      name: 'Studio pass',
      price: '$140',
      per: 'a month',
      lede: 'For potters who already throw. Book any open-studio slot, any week.',
      perks: ['Unlimited open studio', 'A shelf of your own', 'Members’ glaze recipes'],
      cta: 'Get a pass',
      featured: false,
    },
  ];

  const alerts: { tone: Status; title: string; body: string; icon: typeof Info }[] = [
    { tone: 'success', title: 'Seat booked', body: 'Glaze lab, Tue 15 Apr. A confirmation is on its way to your inbox.', icon: CircleCheck },
    { tone: 'warning', title: 'Two spots left', body: 'Wheel basics on Saturday fills up most weeks.', icon: TriangleAlert },
    { tone: 'error', title: 'Check your email address', body: 'It’s missing an @ — we need it to send the confirmation.', icon: CircleX },
    { tone: 'info', title: 'Good to know', body: 'Classes run in English. Tools and aprons are provided.', icon: Info },
  ];

  let reminders = $state(true);
  let experience = $state('new');
</script>

<div class="site">
  <nav class="nav" aria-label="Sample site">
    <span class="logo">Tidewater</span>
    <ul class="links">
      <li><a href="#shop" aria-current="page">Shop</a></li>
      <li><a href="#classes">Classes</a></li>
      <li><a href="#journal">Journal</a></li>
      <li><a href="#visit">Visit</a></li>
    </ul>
    <div class="nav-actions">
      <button type="button" class="pbtn ghost sm bag"><ShoppingBag size={15} strokeWidth={1.75} /><span>Bag · 2</span></button>
      <button type="button" class="pbtn primary sm">Book a class</button>
    </div>
  </nav>

  <header class="hero" data-role="background">
    <div class="hero-copy">
      <div class="tags">
        <span class="badge accent">Spring batch is out</span>
        <span class="badge">Free studio pickup</span>
      </div>
      <h1>Stoneware for slow mornings.</h1>
      <p class="lede">
        Bowls, mugs and vases thrown and glazed in a small harbour-side studio. Every piece is food-safe, oven-safe and a little
        different from the one before it.
      </p>
      <div class="cta">
        <button type="button" class="pbtn primary">Shop the spring batch</button>
        <button type="button" class="pbtn ghost">See classes <ArrowRight size={16} strokeWidth={1.75} /></button>
      </div>
      <p class="small muted">Fired every Thursday · Ships in recycled paper · Returns within 30 days</p>
    </div>
    <div class="hero-art">
      <Art kind="hero" label="Illustration of a vase with branches, a bowl and a mug on a shelf in front of an arched window" />
    </div>
  </header>

  <section class="shop" id="shop">
    <div class="section-head">
      <h2>From the spring batch</h2>
      <a href="#shop">View all pieces</a>
    </div>
    <ul class="products">
      {#each products as p (p.name)}
        <li class="product">
          <div class="product-art">
            <Art kind={p.kind} label="{p.name} in {p.glaze.toLowerCase()} glaze" />
            {#if p.badge}<span class="badge {p.badge[1]} on-art">{p.badge[0]}</span>{/if}
          </div>
          <div class="product-meta">
            <div>
              <h3>{p.name}</h3>
              <p class="muted small">{p.glaze}</p>
            </div>
            <span class="price num">${p.price}</span>
          </div>
          <button type="button" class="pbtn secondary sm" disabled={p.kind === 'plate'}>
            {p.kind === 'plate' ? 'Sold out' : 'Add to bag'}
          </button>
        </li>
      {/each}
    </ul>
  </section>

  <section class="journal" id="journal" data-role="background">
    <article>
      <h2>Why we fire to cone&nbsp;6</h2>
      <p class="muted small">Journal · 6 min read</p>
      <p>
        Most of our work goes through the kiln twice. The first, slower firing turns dry clay into bisque — porous, pale and
        ready to take glaze. The second one is where the colour happens, and where we make the decision that shapes everything
        on our shelves: <strong>how hot to go</strong>.
      </p>
      <p>
        Cone 6 sits around 1,220&nbsp;°C. It’s hot enough to vitrify stoneware so a mug won’t weep on your table, and cool
        enough that glazes keep their depth instead of running off the pot. It also uses noticeably less electricity than a
        high-fire schedule, which matters when you’re running a kiln every week. You can read the full firing log in our
        <a href="#journal">open notebook</a>.
      </p>
      <blockquote>
        <p>A glaze is a recipe you only half control. The kiln writes the rest.</p>
        <footer class="muted small">Mara Lindqvist, head potter</footer>
      </blockquote>
      <p>
        That half-control is the point. Two bowls dipped in the same bucket come out different: thicker on one rim, a carbon
        freckle on the other. We keep the ones that surprise us in a good way and recycle the ones that don’t.
      </p>
    </article>
    <figure>
      <Art kind="kiln" label="Illustration of a brick kiln with flames in its arched opening" />
      <figcaption class="muted small">The electric kiln at the back of the studio. Glaze firings run overnight and cool for a day.</figcaption>
    </figure>
  </section>

  <section class="schedule" id="classes">
    <div class="section-head">
      <div>
        <h2>Class schedule</h2>
        <p class="muted">April at the studio. Prices include clay, glazes and firing.</p>
      </div>
      <button type="button" class="pbtn ghost sm">Download calendar</button>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">Class</th>
            <th scope="col">Date</th>
            <th scope="col" class="r">Length</th>
            <th scope="col" class="r">Spots left</th>
            <th scope="col" class="r">Price</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {#each classes as c (c.name)}
            <tr>
              <th scope="row">{c.name}</th>
              <td>{c.date}</td>
              <td class="r num">{c.length}</td>
              <td class="r num">{c.spots}</td>
              <td class="r num">{c.price}</td>
              <td><span class="badge {c.status[1]}">{c.status[0]}</span></td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>

  <section class="plans" aria-labelledby="pv-plans">
    <h2 id="pv-plans">Ways to get on the wheel</h2>
    <div class="plan-grid">
      {#each plans as plan (plan.name)}
        <div class="plan" class:featured={plan.featured}>
          <div class="plan-top">
            <h3>{plan.name}</h3>
            {#if plan.featured}<span class="badge primary">Starts 5 May</span>{/if}
          </div>
          <p class="plan-price"><span class="num">{plan.price}</span> <span class="muted small">{plan.per}</span></p>
          <p class="muted small">{plan.lede}</p>
          <ul>
            {#each plan.perks as perk (perk)}
              <li><Check size={16} strokeWidth={2} />{perk}</li>
            {/each}
          </ul>
          <button type="button" class="pbtn {plan.featured ? 'primary' : 'ghost'}">{plan.cta}</button>
        </div>
      {/each}
    </div>
  </section>

  <section class="book" id="visit" data-role="background">
    <form class="form" onsubmit={(e) => e.preventDefault()}>
      <h2>Book a class</h2>
      <p class="muted">We’ll hold your seat for 24 hours while you pay.</p>
      <div class="pair">
        <label class="field">Name <input class="input" placeholder="Ada Okafor" /></label>
        <label class="field">
          Email
          <input class="input" value="ada.okafor.mail" aria-invalid="true" aria-describedby="pv-email-err" />
          <span id="pv-email-err" class="err">Add an @ and a domain.</span>
        </label>
      </div>
      <label class="field">
        Class
        <select class="input">
          {#each classes as c (c.name)}<option>{c.name} — {c.date}</option>{/each}
        </select>
      </label>
      <fieldset>
        <legend>Experience</legend>
        <div class="radios">
          {#each [['new', 'New to clay'], ['some', 'Some wheel time'], ['confident', 'Confident']] as [value, text] (value)}
            <label><input type="radio" name="pv-exp" {value} bind:group={experience} />{text}</label>
          {/each}
        </div>
      </fieldset>
      <label class="field">Anything we should know? <textarea class="input" placeholder="Allergies, access needs, a friend you’re booking with…"></textarea></label>
      <div class="toggle-row">
        <button type="button" class="switch" role="switch" aria-checked={reminders} aria-label="Email me when a new batch drops" onclick={() => (reminders = !reminders)}></button>
        <span>Email me when a new batch drops</span>
      </div>
      <div class="cta">
        <button type="submit" class="pbtn primary">Hold my seat</button>
        <button type="button" class="pbtn ghost">Ask a question</button>
      </div>
    </form>

    <div class="alerts" aria-label="Sample notices">
      {#each alerts as a (a.tone)}
        <div class="alert {a.tone}">
          <a.icon size={18} strokeWidth={1.75} />
          <div>
            <strong>{a.title}</strong>
            <p>{a.body}</p>
          </div>
        </div>
      {/each}
      <div class="kiln-load">
        <div class="kiln-row"><span>This week’s kiln load</span><span class="num">68%</span></div>
        <div class="bar"><span style:width="68%"></span></div>
        <p class="muted small">Glaze firing on Thursday night. Pieces ready to collect Saturday.</p>
      </div>
    </div>
  </section>

  <footer class="foot">
    <span class="logo">Tidewater</span>
    <span class="muted small">12 Wharf Lane · Open Wednesday to Sunday, 10–5</span>
    <span class="foot-links small"><a href="#journal">Journal</a><a href="#visit">Newsletter</a></span>
  </footer>
</div>

<style>
  .site {
    --gutter: clamp(20px, 5cqi, 64px);
  }
  .small {
    font-size: calc(13px * var(--fs-b));
  }

  /* nav */
  .nav {
    display: flex;
    align-items: center;
    gap: calc(32px * var(--pv-d));
    padding: 18px var(--gutter);
    border-bottom: 1px solid var(--c-border);
  }
  .logo {
    font-family: var(--pv-display);
    font-size: calc(22px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.72), 1.8));
    font-weight: calc(600 + var(--pv-wshift));
    letter-spacing: calc(-0.02em + var(--pv-track));
    white-space: nowrap;
  }
  .links {
    display: flex;
    gap: calc(22px * var(--pv-d));
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: calc(14px * var(--fs-b));
  }
  .links a {
    color: var(--c-muted);
    text-decoration: none;
    white-space: nowrap;
  }
  .links a:hover,
  .links a[aria-current='page'] {
    color: var(--c-fg);
  }
  .links a[aria-current='page'] {
    text-decoration: underline;
    text-decoration-color: var(--c-accent);
    text-decoration-thickness: 2px;
    text-underline-offset: 6px;
  }
  .nav-actions {
    display: flex;
    gap: calc(8px * var(--pv-d));
    margin-left: auto;
  }

  /* hero */
  .hero {
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
    gap: clamp(28px, 5cqi, 72px);
    align-items: center;
    padding: clamp(36px, 6cqi, 88px) var(--gutter) clamp(40px, 6cqi, 80px);
  }
  .hero-copy {
    display: grid;
    gap: calc(22px * var(--pv-d));
    justify-items: start;
  }
  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: calc(8px * var(--pv-d));
  }
  h1 {
    font-size: calc(clamp(38px, 6.4cqi, 76px) * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    line-height: 1.02;
    letter-spacing: -0.035em;
    font-weight: 600;
    max-width: 12ch;
  }
  .lede {
    font-size: calc(clamp(16px, 1.6cqi, 18px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.56), 1.8));
    max-width: 46ch;
  }
  .cta {
    display: flex;
    flex-wrap: wrap;
    gap: calc(10px * var(--pv-d));
  }

  /* shop */
  .shop,
  .schedule,
  .plans {
    padding: clamp(40px, 6cqi, 72px) var(--gutter);
  }
  .shop {
    background: var(--c-surface);
  }
  .section-head {
    display: flex;
    justify-content: space-between;
    align-items: end;
    gap: calc(16px * var(--pv-d));
    margin-bottom: calc(28px * var(--pv-d));
  }
  h2 {
    font-size: calc(clamp(26px, 3.4cqi, 38px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.4), 1.8));
  }
  .section-head a {
    white-space: nowrap;
    font-size: calc(14px * var(--fs-b));
  }
  .products {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: calc(20px * var(--pv-d));
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .product {
    display: grid;
    gap: calc(12px * var(--pv-d));
    align-content: start;
  }
  .product-art {
    position: relative;
    border-radius: var(--pv-radius);
    overflow: hidden;
  }
  .on-art {
    position: absolute;
    top: 10px;
    left: 10px;
  }
  .product-meta {
    display: flex;
    justify-content: space-between;
    gap: calc(12px * var(--pv-d));
  }
  .product h3 {
    font-size: calc(18px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.82), 1.8));
  }
  .price {
    font-weight: 600;
  }
  .product .pbtn {
    justify-self: start;
  }

  /* journal */
  .journal {
    display: grid;
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
    gap: clamp(28px, 5cqi, 72px);
    padding: clamp(48px, 7cqi, 96px) var(--gutter);
    align-items: start;
  }
  article {
    display: grid;
    gap: calc(16px * var(--pv-d));
    max-width: 64ch;
  }
  article h2 {
    margin-bottom: calc(-8px * var(--pv-d));
  }
  blockquote {
    margin: calc(12px * var(--pv-d)) 0;
    padding: calc(20px * var(--pv-d)) 0;
    border-top: 1px solid var(--c-border-strong);
    border-bottom: 1px solid var(--c-border);
  }
  blockquote p {
    font-family: var(--pv-display);
    font-size: calc(clamp(22px, 2.6cqi, 28px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.29), 1.8));
    line-height: 1.25;
    letter-spacing: calc(-0.015em + var(--pv-track));
    color: var(--c-secondary-text);
  }
  blockquote footer {
    margin-top: calc(10px * var(--pv-d));
  }
  figure {
    margin: 0;
    display: grid;
    gap: calc(10px * var(--pv-d));
    position: sticky;
    top: 16px;
  }
  figure :global(svg) {
    border-radius: var(--pv-radius);
  }

  /* table */
  .schedule {
    border-top: 1px solid var(--c-border);
  }
  .table-wrap {
    overflow-x: auto;
    border: var(--pv-bw) solid var(--c-border);
    border-radius: var(--pv-radius);
  }
  table {
    width: 100%;
    min-width: 640px;
    border-collapse: collapse;
    font-size: calc(14px * var(--fs-b));
  }
  thead {
    background: var(--c-surface);
  }
  thead th {
    font-weight: 550;
    color: var(--c-muted);
    font-size: calc(13px * var(--fs-b));
  }
  th,
  td {
    padding: calc(12px * var(--pv-d)) calc(16px * var(--pv-d));
    text-align: left;
    border-bottom: 1px solid var(--c-border);
    white-space: nowrap;
  }
  tbody th {
    font-weight: 550;
  }
  tbody tr:last-child > * {
    border-bottom: 0;
  }
  tbody tr:hover {
    background: var(--c-raised);
  }
  .r {
    text-align: right;
  }

  /* plans */
  .plans {
    background: var(--c-surface);
  }
  .plans h2 {
    margin-bottom: calc(28px * var(--pv-d));
  }
  .plan-grid {
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.2fr) minmax(0, 0.9fr);
    gap: calc(16px * var(--pv-d));
    align-items: stretch;
  }
  .plan {
    display: grid;
    grid-template-rows: auto auto auto 1fr auto;
    gap: calc(12px * var(--pv-d));
    padding: calc(24px * var(--pv-d));
    border: var(--pv-bw) solid var(--c-border);
    border-radius: var(--pv-radius);
    background: var(--c-bg);
  }
  .plan.featured {
    border: calc(var(--pv-bw) * 2) solid var(--c-primary-solid);
    padding: calc(23px * var(--pv-d));
  }
  .plan-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: calc(8px * var(--pv-d));
    flex-wrap: wrap;
  }
  .plan h3 {
    font-size: calc(20px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.29), 1.8));
  }
  .plan-price .num {
    font-family: var(--pv-display);
    font-size: calc(36px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.92), 1.8));
    font-weight: calc(600 + var(--pv-wshift));
    letter-spacing: calc(-0.03em + var(--pv-track));
  }
  .plan ul {
    display: grid;
    gap: calc(8px * var(--pv-d));
    margin: calc(4px * var(--pv-d)) 0 calc(8px * var(--pv-d));
    padding: 0;
    list-style: none;
    font-size: calc(14px * var(--fs-b));
    align-content: start;
  }
  .plan li {
    display: flex;
    gap: calc(8px * var(--pv-d));
    align-items: flex-start;
  }
  .plan li :global(svg) {
    color: var(--c-primary-text);
    flex: none;
    margin-top: calc(3px * var(--pv-d));
  }

  /* booking */
  .book {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    gap: clamp(28px, 5cqi, 64px);
    padding: clamp(48px, 7cqi, 88px) var(--gutter);
    align-items: start;
  }
  .form {
    display: grid;
    gap: calc(18px * var(--pv-d));
  }
  .form > .muted {
    margin-top: calc(-10px * var(--pv-d));
  }
  .pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: calc(14px * var(--pv-d));
  }
  .err {
    color: var(--c-error);
    font-size: calc(12px * var(--fs-b));
    font-weight: 500;
  }
  fieldset {
    margin: 0;
    padding: 0;
    border: 0;
  }
  legend {
    margin-bottom: calc(8px * var(--pv-d));
    font-size: calc(13px * var(--fs-b));
    font-weight: 550;
  }
  .radios {
    display: flex;
    flex-wrap: wrap;
    gap: calc(8px * var(--pv-d)) calc(18px * var(--pv-d));
    font-size: calc(14px * var(--fs-b));
  }
  .radios label {
    display: inline-flex;
    gap: calc(8px * var(--pv-d));
    align-items: center;
    white-space: nowrap;
  }
  .toggle-row {
    display: flex;
    align-items: center;
    gap: calc(12px * var(--pv-d));
    font-size: calc(14px * var(--fs-b));
  }

  .alerts {
    display: grid;
    gap: calc(12px * var(--pv-d));
  }
  .alert {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: calc(12px * var(--pv-d));
    padding: calc(14px * var(--pv-d)) calc(16px * var(--pv-d));
    border-radius: var(--pv-radius);
    font-size: calc(14px * var(--fs-b));
  }
  .alert p {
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
  .alert :global(svg) {
    margin-top: 2px;
  }
  .kiln-load {
    display: grid;
    gap: calc(8px * var(--pv-d));
    margin-top: calc(8px * var(--pv-d));
    padding: calc(16px * var(--pv-d));
    border: var(--pv-bw) solid var(--c-border);
    border-radius: var(--pv-radius);
  }
  .kiln-row {
    display: flex;
    justify-content: space-between;
    font-size: calc(14px * var(--fs-b));
    font-weight: 550;
  }
  .bar {
    height: 8px;
    border-radius: 999px;
    background: var(--c-raised);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--c-primary);
  }

  /* footer */
  .foot {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: calc(8px * var(--pv-d)) calc(20px * var(--pv-d));
    padding: 24px var(--gutter) 28px;
    border-top: 1px solid var(--c-border);
  }
  .foot .logo {
    font-size: calc(18px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.82), 1.8));
  }
  .foot-links {
    display: flex;
    gap: calc(16px * var(--pv-d));
    margin-left: auto;
  }

  /* ---------- container breakpoints (the preview can be any width) ---------- */
  @container (max-width: 900px) {
    .products {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .plan-grid {
      grid-template-columns: minmax(0, 1fr);
    }
    .journal,
    .book {
      grid-template-columns: minmax(0, 1fr);
    }
    figure {
      position: static;
    }
  }
  @container (max-width: 760px) {
    .links {
      display: none;
    }
    .hero {
      grid-template-columns: minmax(0, 1fr);
    }
    .hero-art {
      max-width: 520px;
    }
  }
  @container (max-width: 520px) {
    .nav {
      gap: calc(12px * var(--pv-d));
    }
    .bag span {
      display: none;
    }
    .section-head {
      flex-direction: column;
      align-items: start;
    }
    .pair {
      grid-template-columns: minmax(0, 1fr);
    }
    .products {
      gap: calc(14px * var(--pv-d));
    }
    .product-meta {
      flex-direction: column;
      gap: 2px;
    }
    .foot-links {
      margin-left: 0;
    }
  }
</style>
