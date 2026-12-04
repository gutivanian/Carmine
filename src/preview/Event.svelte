<script lang="ts">
  import Check from '@lucide/svelte/icons/check';
  import MapPin from '@lucide/svelte/icons/map-pin';
  import Ticket from '@lucide/svelte/icons/ticket';

  const speakers = [
    { initials: 'MO', name: 'Mira Osei', talk: 'Designing for slow internet', tone: 'primary' },
    { initials: 'TV', name: 'Tomas Varga', talk: 'Type systems for small teams', tone: 'secondary' },
    { initials: 'HN', name: 'Hana Nakamura', talk: 'Accessibility as a craft', tone: 'accent' },
    { initials: 'DB', name: 'Dele Bello', talk: 'What we learned shipping offline-first', tone: 'neutral' },
  ];

  const DAYS = {
    'Thu 12 Mar': [
      ['09:00', 'Doors and coffee', null, null],
      ['10:00', 'Designing for slow internet', 'Mira Osei', 'Main hall'],
      ['11:15', 'Type systems for small teams', 'Tomas Varga', 'Studio'],
      ['13:30', 'Workshop: colour in OKLCH', 'Hosted', 'Workshop room'],
      ['16:00', 'Lightning talks', 'Eight speakers', 'Main hall'],
    ],
    'Fri 13 Mar': [
      ['09:30', 'Accessibility as a craft', 'Hana Nakamura', 'Main hall'],
      ['11:00', 'What we learned shipping offline-first', 'Dele Bello', 'Studio'],
      ['14:00', 'Panel: the next ten years of the web', 'Four guests', 'Main hall'],
      ['17:00', 'Closing party', null, 'Roof terrace'],
    ],
  } as const;
  type Day = keyof typeof DAYS;
  let day = $state<Day>('Thu 12 Mar');

  const trackTone = (room: string | null) =>
    room === 'Main hall' ? 'primary' : room === 'Studio' ? 'secondary' : room === 'Workshop room' ? 'accent' : '';
</script>

<div class="site">
  <nav class="nav" aria-label="Sample site">
    <span class="logo">Common Ground <span class="yr" data-role="accent">26</span></span>
    <ul>
      <li><a href="#speakers">Speakers</a></li>
      <li><a href="#schedule">Schedule</a></li>
      <li><a href="#tickets">Tickets</a></li>
    </ul>
    <button type="button" class="pbtn primary sm"><Ticket size={15} strokeWidth={1.75} />Get tickets</button>
  </nav>

  <header class="hero" data-role="background">
    <p class="when"><span class="badge accent">12–13 March 2026</span><span class="small muted"><MapPin size={14} strokeWidth={1.75} /> Old Tram Depot, Lisbon</span></p>
    <h1>Two days on building a web that works for everyone.</h1>
    <div class="hero-row">
      <p class="lede">Twenty talks, four workshops and one long lunch, for designers and developers who care about how things are made.</p>
      <div class="count" aria-label="Time until the conference">
        {#each [['118', 'days'], ['14', 'hours'], ['32', 'min']] as [n, unit] (unit)}
          <span class="cell"><strong class="num">{n}</strong><span class="small muted">{unit}</span></span>
        {/each}
      </div>
    </div>
  </header>

  <section class="speakers" id="speakers">
    <div class="head">
      <h2>Speakers</h2>
      <a href="#speakers">All 24 speakers</a>
    </div>
    <ul>
      {#each speakers as s (s.name)}
        <li>
          <span class="face {s.tone}" data-role={s.tone === 'neutral' ? undefined : s.tone} aria-hidden="true">{s.initials}</span>
          <strong>{s.name}</strong>
          <span class="muted small">{s.talk}</span>
        </li>
      {/each}
    </ul>
  </section>

  <section class="schedule" id="schedule" data-role="background">
    <div class="head">
      <h2>Schedule</h2>
      <div class="days" role="tablist" aria-label="Conference day">
        {#each Object.keys(DAYS) as Day[] as d (d)}
          <button type="button" role="tab" aria-selected={day === d} class:on={day === d} onclick={() => (day = d)}>{d}</button>
        {/each}
      </div>
    </div>
    <ol class="slots">
      {#each DAYS[day] as [time, title, who, room] (time)}
        <li>
          <span class="time num">{time}</span>
          <span class="what">
            <strong>{title}</strong>
            {#if who}<span class="muted small">{who}</span>{/if}
          </span>
          {#if room}<span class="badge {trackTone(room)}">{room}</span>{/if}
        </li>
      {/each}
    </ol>
  </section>

  <section class="tickets" id="tickets">
    <h2>Tickets</h2>
    <div class="tiers">
      <div class="tier">
        <h3>Student</h3>
        <p class="price num">€90</p>
        <ul><li><Check size={15} strokeWidth={2} />Both days</li><li><Check size={15} strokeWidth={2} />Lunch and coffee</li></ul>
        <button type="button" class="pbtn ghost">Choose</button>
      </div>
      <div class="tier featured">
        <h3>Standard <span class="badge warning">40 left</span></h3>
        <p class="price num">€340</p>
        <ul>
          <li><Check size={15} strokeWidth={2} />Both days and the party</li>
          <li><Check size={15} strokeWidth={2} />One workshop</li>
          <li><Check size={15} strokeWidth={2} />Talk recordings</li>
        </ul>
        <button type="button" class="pbtn primary">Choose Standard</button>
      </div>
      <div class="tier">
        <h3>Team of five</h3>
        <p class="price num">€1,450</p>
        <ul><li><Check size={15} strokeWidth={2} />Everything in Standard</li><li><Check size={15} strokeWidth={2} />Reserved table</li></ul>
        <button type="button" class="pbtn secondary">Choose</button>
      </div>
    </div>
    <p class="small muted">Sold out last year. <span class="badge error">Early bird closed</span></p>
  </section>

  <footer class="foot small">
    <span class="logo">Common Ground</span>
    <span class="muted">Old Tram Depot, Lisbon · Code of conduct · hello@commonground.events</span>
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
    border-bottom: 1px solid var(--c-border);
  }
  .logo {
    font-family: var(--pv-display);
    font-size: calc(21px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.51), 1.8));
    font-weight: calc(600 + var(--pv-wshift));
    letter-spacing: calc(-0.02em + var(--pv-track));
    white-space: nowrap;
  }
  .yr {
    color: var(--c-accent-text);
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
  }

  .hero {
    display: grid;
    gap: calc(22px * var(--pv-d));
    padding: clamp(40px, 7cqi, 112px) var(--gutter) clamp(36px, 5cqi, 72px);
  }
  .when {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: calc(8px * var(--pv-d)) calc(16px * var(--pv-d));
  }
  .when .small {
    display: inline-flex;
    align-items: center;
    gap: calc(5px * var(--pv-d));
  }
  h1 {
    font-size: calc(clamp(40px, 7cqi, 96px) * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    line-height: 0.98;
    letter-spacing: -0.045em;
    max-width: 16ch;
  }
  .hero-row {
    display: flex;
    justify-content: space-between;
    align-items: end;
    flex-wrap: wrap;
    gap: calc(24px * var(--pv-d));
  }
  .lede {
    max-width: 46ch;
    font-size: calc(17px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.56), 1.8));
  }
  .count {
    display: flex;
    gap: calc(8px * var(--pv-d));
  }
  .cell {
    display: grid;
    justify-items: center;
    min-width: 76px;
    padding: calc(10px * var(--pv-d)) calc(12px * var(--pv-d));
    border-radius: calc(10px * var(--pv-rk));
    background: var(--c-secondary-solid);
    color: var(--c-secondary-fg);
  }
  .cell strong {
    font-family: var(--pv-display);
    font-size: calc(30px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.11), 1.8));
    line-height: 1;
  }
  .cell .muted {
    color: inherit;
    opacity: 0.85;
  }

  .speakers,
  .schedule,
  .tickets {
    padding: clamp(40px, 6cqi, 80px) var(--gutter);
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: end;
    flex-wrap: wrap;
    gap: calc(16px * var(--pv-d));
    margin-bottom: calc(24px * var(--pv-d));
  }
  h2 {
    font-size: calc(clamp(28px, 3.6cqi, 42px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.8), 1.8));
  }
  .speakers ul {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: calc(20px * var(--pv-d));
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .speakers li {
    display: grid;
    gap: 2px;
  }
  .face {
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    margin-bottom: calc(10px * var(--pv-d));
    border-radius: 999px;
    font-family: var(--pv-display);
    font-size: calc(clamp(28px, 4cqi, 44px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.92), 1.8));
    font-weight: calc(600 + var(--pv-wshift));
  }
  .face.primary {
    background: var(--c-primary-solid);
    color: var(--c-primary-fg);
  }
  .face.secondary {
    background: var(--c-secondary-solid);
    color: var(--c-secondary-fg);
  }
  .face.accent {
    background: var(--c-accent-solid);
    color: var(--c-accent-fg);
  }
  .face.neutral {
    background: var(--c-raised);
    color: var(--c-fg);
  }

  .schedule {
    background: var(--c-surface);
  }
  .days {
    display: flex;
    gap: calc(4px * var(--pv-d));
    padding: calc(4px * var(--pv-d));
    border-radius: calc(10px * var(--pv-rk));
    background: var(--c-raised);
    box-shadow: var(--pv-shadow);
  }
  .days button {
    height: calc(34px * var(--pv-d));
    padding: 0 calc(14px * var(--pv-d));
    border: 0;
    border-radius: calc(7px * var(--pv-rk) + var(--pv-pill));
    background: transparent;
    color: var(--c-muted);
    font: inherit;
    font-size: calc(14px * var(--fs-b));
    font-weight: 550;
    cursor: pointer;
  }
  .days button.on {
    background: var(--c-bg);
    color: var(--c-fg);
  }
  .slots {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .slots li {
    display: grid;
    grid-template-columns: 70px minmax(0, 1fr) auto;
    align-items: center;
    gap: calc(16px * var(--pv-d));
    padding: calc(16px * var(--pv-d)) 0;
    border-top: 1px solid var(--c-border);
  }
  .time {
    font-family: var(--pv-mono);
    font-size: calc(14px * var(--fs-b));
    color: var(--c-muted);
  }
  .what {
    display: grid;
  }

  .tiers {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: calc(16px * var(--pv-d));
    margin: calc(24px * var(--pv-d)) 0 calc(16px * var(--pv-d));
  }
  .tier {
    display: grid;
    grid-template-rows: auto auto 1fr auto;
    gap: calc(12px * var(--pv-d));
    padding: calc(24px * var(--pv-d));
    border: var(--pv-bw) solid var(--c-border);
    border-radius: calc(14px * var(--pv-rk));
  }
  .tier.featured {
    border: calc(var(--pv-bw) * 2) solid var(--c-primary-solid);
    padding: calc(23px * var(--pv-d));
    background: var(--c-surface);
  }
  .tier h3 {
    display: flex;
    align-items: center;
    gap: calc(8px * var(--pv-d));
    flex-wrap: wrap;
    font-size: calc(20px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.29), 1.8));
  }
  .price {
    font-family: var(--pv-display);
    font-size: calc(38px * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    font-weight: calc(600 + var(--pv-wshift));
    letter-spacing: calc(-0.03em + var(--pv-track));
  }
  .tier ul {
    display: grid;
    gap: calc(8px * var(--pv-d));
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: calc(14px * var(--fs-b));
    align-content: start;
  }
  .tier li {
    display: flex;
    gap: calc(8px * var(--pv-d));
  }
  .tier li :global(svg) {
    margin-top: calc(3px * var(--pv-d));
    color: var(--c-primary-text);
    flex: none;
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: calc(6px * var(--pv-d)) calc(18px * var(--pv-d));
    padding: 24px var(--gutter) 28px;
    border-top: 1px solid var(--c-border);
  }
  .foot .logo {
    font-size: calc(17px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.56), 1.8));
  }

  @container (max-width: 860px) {
    .speakers ul {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .tiers {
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
    .slots li {
      grid-template-columns: 56px minmax(0, 1fr);
    }
    .slots .badge {
      grid-column: 2;
      justify-self: start;
    }
    .cell {
      min-width: 64px;
    }
  }
</style>
