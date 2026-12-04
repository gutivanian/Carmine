<script lang="ts">
  import Clock from '@lucide/svelte/icons/clock';
  import MapPin from '@lucide/svelte/icons/map-pin';
  import Art from './Art.svelte';

  const MENU = {
    Small: [
      { name: 'Charred leeks', note: 'hazelnut, brown butter, sorrel', price: 14, tags: ['V'] },
      { name: 'Smoked mackerel', note: 'pickled cucumber, rye crumb', price: 16, tags: [] },
      { name: 'Fire-roasted carrots', note: 'whipped feta, dukkah, honey', price: 13, tags: ['V', 'GF'] },
    ],
    Large: [
      { name: 'Lamb shoulder', note: 'slow coals, white beans, salsa verde', price: 34, tags: ['GF'] },
      { name: 'Whole flounder', note: 'brown shrimp, capers, lemon', price: 31, tags: ['GF'] },
      { name: 'Wild mushroom orzo', note: 'aged parmesan, thyme', price: 24, tags: ['V'] },
    ],
    Sweet: [
      { name: 'Burnt honey tart', note: 'crème fraîche', price: 10, tags: ['V'] },
      { name: 'Rhubarb and ginger', note: 'oat crumble, custard', price: 9, tags: ['V'] },
    ],
  } as const;
  type Course = keyof typeof MENU;

  let course = $state<Course>('Small');
  let guests = $state(2);
  let time = $state('19:30');
  const TIMES = [
    ['18:00', true],
    ['18:30', true],
    ['19:00', false],
    ['19:30', true],
    ['20:00', true],
    ['20:30', false],
    ['21:00', true],
  ] as const;
</script>

<div class="site">
  <nav class="nav" aria-label="Sample site">
    <span class="logo">Saltbush</span>
    <ul>
      <li><a href="#menu">Menu</a></li>
      <li><a href="#book">Private dining</a></li>
      <li><a href="#visit">Visit</a></li>
    </ul>
    <button type="button" class="pbtn primary sm">Book a table</button>
  </nav>

  <header class="hero" data-role="background">
    <div class="hero-copy">
      <h1>Cooked over open fire, served to share.</h1>
      <p class="lede">A small kitchen on the harbour wall. The menu follows what the boats and the farms bring in, so it changes most days.</p>
      <div class="facts small">
        <span><Clock size={15} strokeWidth={1.75} /> Wed–Sun · 17:30 till late</span>
        <span><MapPin size={15} strokeWidth={1.75} /> 4 Quay Steps</span>
      </div>
      <div class="cta">
        <button type="button" class="pbtn primary">Reserve</button>
        <button type="button" class="pbtn ghost">See tonight’s menu</button>
      </div>
    </div>
    <div class="plates" aria-hidden="true">
      <div class="plate p1"><Art kind="plate" label="" /></div>
      <div class="plate p2"><Art kind="bowl" label="" /></div>
    </div>
  </header>

  <section class="menu" id="menu">
    <div class="menu-head">
      <h2>Tonight</h2>
      <div class="courses" role="tablist" aria-label="Courses">
        {#each Object.keys(MENU) as Course[] as c (c)}
          <button type="button" role="tab" aria-selected={course === c} class:on={course === c} onclick={() => (course = c)}>{c}</button>
        {/each}
      </div>
    </div>
    <ul class="dishes">
      {#each MENU[course] as d (d.name)}
        <li>
          <div class="dish-line">
            <h3>{d.name}</h3>
            <span class="leader" aria-hidden="true"></span>
            <span class="price num">£{d.price}</span>
          </div>
          <p class="muted">{d.note}</p>
          {#if d.tags.length}
            <span class="tags">{#each d.tags as t (t)}<span class="badge {t === 'V' ? 'success' : 'info'}">{t === 'V' ? 'Vegetarian' : 'Gluten-free'}</span>{/each}</span>
          {/if}
        </li>
      {/each}
    </ul>
    <p class="note small muted">Tell us about allergies when you book — most dishes can be adapted.</p>
  </section>

  <section class="book" id="book" data-role="background">
    <div>
      <h2>Book a table</h2>
      <p class="muted">We hold a few tables each night for walk-ins.</p>
    </div>
    <form onsubmit={(e) => e.preventDefault()}>
      <div class="row">
        <label class="field">Date <input class="input" type="text" value="Friday 17 October" /></label>
        <label class="field">
          Guests
          <select class="input" bind:value={guests}>
            {#each [1, 2, 3, 4, 5, 6] as n (n)}<option value={n}>{n} {n === 1 ? 'guest' : 'guests'}</option>{/each}
          </select>
        </label>
      </div>
      <fieldset>
        <legend>Time</legend>
        <div class="times">
          {#each TIMES as [t, free] (t)}
            <button type="button" class="time" class:on={time === t} disabled={!free} aria-pressed={time === t} onclick={() => (time = t)}>{t}</button>
          {/each}
        </div>
      </fieldset>
      <div class="confirm">
        <span class="small">{guests} {guests === 1 ? 'guest' : 'guests'} at <strong>{time}</strong></span>
        <button type="submit" class="pbtn primary">Confirm booking</button>
      </div>
    </form>
  </section>

  <section class="visit" id="visit">
    <div>
      <h2>Finding us</h2>
      <p class="muted">At the end of the harbour wall, past the lifeboat station. Street parking after 6pm.</p>
    </div>
    <table>
      <tbody>
        <tr><th scope="row">Wednesday – Thursday</th><td class="num">17:30 – 22:00</td></tr>
        <tr><th scope="row">Friday – Saturday</th><td class="num">17:30 – 23:00</td></tr>
        <tr><th scope="row">Sunday lunch</th><td class="num">12:00 – 16:00</td></tr>
        <tr><th scope="row">Monday – Tuesday</th><td><span class="badge">Closed</span></td></tr>
      </tbody>
    </table>
  </section>

  <footer class="foot small">
    <span class="logo">Saltbush</span>
    <span class="muted">4 Quay Steps · hello@saltbush.kitchen</span>
  </footer>
</div>

<style>
  .site {
    --gutter: clamp(18px, 5cqi, 72px);
  }
  .small {
    font-size: calc(13px * var(--fs-b));
  }
  .nav {
    display: flex;
    align-items: center;
    gap: calc(28px * var(--pv-d));
    padding: 18px var(--gutter);
  }
  .logo {
    font-family: var(--pv-display);
    font-size: calc(24px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.11), 1.8));
    font-weight: calc(600 + var(--pv-wshift));
    letter-spacing: calc(-0.03em + var(--pv-track));
  }
  .nav ul {
    display: flex;
    gap: calc(22px * var(--pv-d));
    margin: 0 0 0 auto;
    padding: 0;
    list-style: none;
    font-size: calc(14px * var(--fs-b));
  }
  .nav a {
    color: var(--c-fg);
    text-decoration: none;
    white-space: nowrap;
  }

  .hero {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    gap: clamp(24px, 5cqi, 72px);
    align-items: center;
    padding: clamp(32px, 6cqi, 88px) var(--gutter);
    background: var(--c-surface);
  }
  .hero-copy {
    display: grid;
    gap: calc(18px * var(--pv-d));
    justify-items: start;
  }
  h1 {
    font-size: calc(clamp(36px, 5.6cqi, 70px) * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    line-height: 1;
    letter-spacing: -0.035em;
    max-width: 12ch;
  }
  .lede {
    max-width: 44ch;
    font-size: calc(17px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.56), 1.8));
  }
  .facts {
    display: flex;
    flex-wrap: wrap;
    gap: calc(6px * var(--pv-d)) calc(18px * var(--pv-d));
    color: var(--c-muted);
  }
  .facts span {
    display: inline-flex;
    align-items: center;
    gap: calc(6px * var(--pv-d));
  }
  .facts :global(svg) {
    color: var(--c-primary-text);
  }
  .cta {
    display: flex;
    flex-wrap: wrap;
    gap: calc(10px * var(--pv-d));
  }
  .plates {
    position: relative;
    aspect-ratio: 1 / 0.85;
  }
  .plate {
    position: absolute;
    border-radius: 999px;
    overflow: hidden;
    box-shadow: 0 0 0 10px var(--c-bg);
  }
  .p1 {
    width: 72%;
    aspect-ratio: 1;
    top: 0;
    left: 0;
  }
  .p2 {
    width: 50%;
    aspect-ratio: 1;
    right: 0;
    bottom: 0;
  }
  .plate :global(svg) {
    width: 100%;
    height: 100%;
    transform: scale(1.35);
  }

  .menu,
  .visit {
    padding: clamp(40px, 6cqi, 80px) var(--gutter);
  }
  .menu-head {
    display: flex;
    justify-content: space-between;
    align-items: end;
    flex-wrap: wrap;
    gap: calc(16px * var(--pv-d));
    margin-bottom: calc(20px * var(--pv-d));
  }
  h2 {
    font-size: calc(clamp(28px, 3.6cqi, 42px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.8), 1.8));
  }
  .courses {
    display: flex;
    gap: calc(4px * var(--pv-d));
  }
  .courses button {
    height: calc(36px * var(--pv-d));
    padding: 0 calc(16px * var(--pv-d));
    border: var(--pv-bw) solid var(--c-border-strong);
    border-radius: 999px;
    background: transparent;
    color: var(--c-fg);
    font: inherit;
    font-size: calc(14px * var(--fs-b));
    cursor: pointer;
  }
  .courses button.on {
    background: var(--c-secondary-solid);
    border-color: var(--c-secondary-solid);
    color: var(--c-secondary-fg);
  }
  .dishes {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: calc(26px * var(--pv-d)) calc(48px * var(--pv-d));
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .dishes li {
    display: grid;
    gap: calc(4px * var(--pv-d));
    justify-items: start;
  }
  .dish-line {
    display: flex;
    align-items: baseline;
    gap: calc(10px * var(--pv-d));
    width: 100%;
  }
  .dish-line h3 {
    font-size: calc(20px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.29), 1.8));
  }
  .leader {
    flex: 1;
    border-bottom: 2px dotted var(--c-border-strong);
    transform: translateY(-4px);
  }
  .price {
    font-weight: 600;
  }
  .tags {
    display: flex;
    gap: calc(6px * var(--pv-d));
    margin-top: calc(4px * var(--pv-d));
  }
  .note {
    margin-top: calc(24px * var(--pv-d));
  }

  .book {
    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    gap: clamp(24px, 5cqi, 64px);
    padding: clamp(40px, 6cqi, 80px) var(--gutter);
    border-block: 1px solid var(--c-border);
  }
  form {
    display: grid;
    gap: calc(18px * var(--pv-d));
    padding: calc(24px * var(--pv-d));
    border-radius: calc(14px * var(--pv-rk));
    background: var(--c-surface);
    box-shadow: var(--pv-shadow);
  }
  .row {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: calc(12px * var(--pv-d));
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
  .times {
    display: flex;
    flex-wrap: wrap;
    gap: calc(6px * var(--pv-d));
  }
  .time {
    height: calc(36px * var(--pv-d));
    padding: 0 calc(12px * var(--pv-d));
    border: var(--pv-bw) solid var(--c-border-strong);
    border-radius: calc(8px * var(--pv-rk) + var(--pv-pill));
    background: var(--c-bg);
    color: var(--c-fg);
    font: inherit;
    font-size: calc(14px * var(--fs-b));
    font-variant-numeric: tabular-nums;
    cursor: pointer;
  }
  .time.on {
    background: var(--c-primary-solid);
    border-color: var(--c-primary-solid);
    color: var(--c-primary-fg);
  }
  .time:disabled {
    color: var(--c-muted);
    border-style: dashed;
    text-decoration: line-through;
    cursor: not-allowed;
  }
  .confirm {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: calc(12px * var(--pv-d));
  }

  .visit {
    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    gap: clamp(24px, 5cqi, 64px);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: calc(15px * var(--fs-b));
  }
  th,
  td {
    padding: calc(12px * var(--pv-d)) 0;
    border-bottom: 1px solid var(--c-border);
    text-align: left;
    font-weight: 400;
  }
  td {
    text-align: right;
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: calc(6px * var(--pv-d)) calc(18px * var(--pv-d));
    padding: 24px var(--gutter) 28px;
    background: var(--c-surface);
  }
  .foot .logo {
    font-size: calc(18px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.82), 1.8));
  }

  @container (max-width: 860px) {
    .hero,
    .book,
    .visit {
      grid-template-columns: minmax(0, 1fr);
    }
    .plates {
      max-width: 420px;
    }
    .dishes {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  @container (max-width: 560px) {
    .nav ul {
      display: none;
    }
    .nav .pbtn {
      margin-left: auto;
    }
    .row {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
