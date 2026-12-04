<script lang="ts">
  import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
  import Art from './Art.svelte';

  const work = [
    { art: 'work-arch', title: 'Ferrow Hotels', what: 'Identity, signage', year: '2026', size: 'wide' },
    { art: 'work-orbit', title: 'Orbit Coffee', what: 'Packaging', year: '2025', size: 'tall' },
    { art: 'work-grid', title: 'Tessel Tiles', what: 'Website, catalogue', year: '2025', size: 'tall' },
    { art: 'work-wave', title: 'Field Notes Radio', what: 'Brand, motion', year: '2024', size: 'wide' },
  ] as const;

  const services = [
    { name: 'Brand identity', body: 'Naming, logo systems, type and colour, with a guide your team will actually open.', tags: ['Strategy', 'Logo', 'Guidelines'] },
    { name: 'Websites', body: 'Designed and built in-house, fast on a phone, and easy for you to edit after launch.', tags: ['Design', 'Development', 'CMS'] },
    { name: 'Packaging', body: 'From dielines to the printer’s proof. We’ve shipped boxes, bottles, bags and tins.', tags: ['Structure', 'Print', 'Production'] },
    { name: 'Campaigns', body: 'Launch kits, posters and social work that stays on brand when you’re not in the room.', tags: ['Art direction', 'Motion', 'Social'] },
  ];

  const process = [
    ['Weeks 1–2', 'Listen', 'Interviews with your team and customers. We leave with a one-page brief everyone signs.'],
    ['Weeks 3–5', 'Explore', 'Three directions, shown in context — on your shopfront, your packaging, your homepage.'],
    ['Weeks 6–9', 'Refine', 'One direction, every detail. Weekly reviews, shared files, no surprise invoices.'],
    ['Week 10', 'Hand over', 'Source files, guidelines and a training call so your team can carry it on.'],
  ];

  const team = [
    { initials: 'EH', name: 'Elin Halden', role: 'Creative director', tone: 'primary' },
    { initials: 'JM', name: 'Jonah Moss', role: 'Design lead', tone: 'secondary' },
    { initials: 'RK', name: 'Ravi Kumar', role: 'Developer', tone: 'accent' },
    { initials: 'SO', name: 'Sade Ogun', role: 'Producer', tone: 'neutral' },
  ];

  let budget = $state('15-30');
</script>

<div class="site">
  <nav class="nav" aria-label="Sample site">
    <span class="logo">Halden &amp; Moss</span>
    <ul class="links">
      <li><a href="#work" aria-current="page">Work</a></li>
      <li><a href="#services">Services</a></li>
      <li><a href="#process">Studio</a></li>
      <li><a href="#contact">Journal</a></li>
    </ul>
    <button type="button" class="pbtn primary sm">Start a project</button>
  </nav>

  <header class="hero" data-role="background">
    <h1>We design brands people <span class="mark-word" data-role="accent">come back</span> to.</h1>
    <div class="hero-side">
      <p>
        A twelve-person studio in Rotterdam working with independent hotels, food makers and cultural places. We do the strategy,
        the identity and the website, under one roof.
      </p>
      <span class="badge info">Booking projects from June</span>
    </div>
  </header>

  <section class="work" id="work" aria-labelledby="pv-work">
    <div class="head">
      <h2 id="pv-work">Selected work</h2>
      <a href="#work">All projects</a>
    </div>
    <ul class="work-grid">
      {#each work as w (w.title)}
        <li class={w.size}>
          <a href="#work" class="tile" data-role="text">
            <span class="tile-art"><Art kind={w.art} label="Abstract artwork for {w.title}" /></span>
            <span class="tile-meta">
              <span class="tile-title">{w.title} <ArrowUpRight size={18} strokeWidth={1.75} /></span>
              <span class="muted small">{w.what} · {w.year}</span>
            </span>
          </a>
        </li>
      {/each}
    </ul>
  </section>

  <section class="services" id="services" aria-labelledby="pv-services">
    <h2 id="pv-services">What we do</h2>
    <ul>
      {#each services as s (s.name)}
        <li>
          <h3>{s.name}</h3>
          <p class="muted">{s.body}</p>
          <span class="tags">{#each s.tags as t (t)}<span class="badge">{t}</span>{/each}</span>
        </li>
      {/each}
    </ul>
  </section>

  <section class="process" id="process" data-role="background">
    <div class="process-intro">
      <h2>Ten weeks, start to finish</h2>
      <p class="muted">Most identity projects follow the same rhythm. Bigger ones repeat the middle.</p>
      <button type="button" class="pbtn secondary">Read our process</button>
    </div>
    <ol>
      {#each process as [when, title, body] (title)}
        <li>
          <span class="when small">{when}</span>
          <h3>{title}</h3>
          <p class="muted">{body}</p>
        </li>
      {/each}
    </ol>
  </section>

  <section class="team" aria-labelledby="pv-team">
    <h2 id="pv-team">The people you’ll work with</h2>
    <ul>
      {#each team as p (p.name)}
        <li>
          <span class="portrait {p.tone}" data-role={p.tone === 'neutral' ? undefined : p.tone} aria-hidden="true">{p.initials}</span>
          <strong>{p.name}</strong>
          <span class="muted small">{p.role}</span>
        </li>
      {/each}
    </ul>
  </section>

  <section class="contact" id="contact" data-role="background">
    <div class="contact-copy">
      <h2>Tell us what you’re making.</h2>
      <p class="muted">We reply within two working days, usually with a few questions and a rough timeline.</p>
      <p class="small">
        <a href="#contact">hello@haldenmoss.studio</a><br />
        <span class="muted">Wijnhaven 61, Rotterdam</span>
      </p>
    </div>
    <form onsubmit={(e) => e.preventDefault()}>
      <div class="pair">
        <label class="field">Name <input class="input" placeholder="Your name" /></label>
        <label class="field">Email <input class="input" type="email" placeholder="you@company.com" /></label>
      </div>
      <fieldset>
        <legend>Budget</legend>
        <div class="chips">
          {#each [['under-15', 'Under €15k'], ['15-30', '€15–30k'], ['30-60', '€30–60k'], ['60+', '€60k+']] as [v, label] (v)}
            <label class="chip" class:on={budget === v}>
              <input type="radio" name="pv-budget" value={v} bind:group={budget} class="sr-only" />{label}
            </label>
          {/each}
        </div>
      </fieldset>
      <label class="field">About the project <textarea class="input" placeholder="What it is, who it’s for, and when it needs to launch"></textarea></label>
      <div class="actions">
        <button type="submit" class="pbtn primary">Send enquiry</button>
        <span class="muted small">Or book a 20-minute call</span>
      </div>
    </form>
  </section>

  <footer class="foot">
    <p class="statement">Let’s make something worth keeping.</p>
    <div class="foot-row small">
      <span>Halden &amp; Moss</span>
      <span class="muted">Design studio, Rotterdam</span>
      <span class="foot-links"><a href="#work">Instagram</a><a href="#work">LinkedIn</a><a href="#contact">Newsletter</a></span>
    </div>
  </footer>
</div>

<style>
  .site {
    --gutter: clamp(20px, 5cqi, 72px);
  }
  .small {
    font-size: calc(13px * var(--fs-b));
  }

  .nav {
    display: flex;
    align-items: center;
    gap: calc(32px * var(--pv-d));
    padding: 22px var(--gutter);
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
    gap: calc(26px * var(--pv-d));
    margin: 0 0 0 auto;
    padding: 0;
    list-style: none;
    font-size: calc(14px * var(--fs-b));
  }
  .links a {
    color: var(--c-fg);
    text-decoration: none;
  }
  .links a[aria-current='page'] {
    text-decoration: underline;
    text-decoration-color: var(--c-accent);
    text-decoration-thickness: 2px;
    text-underline-offset: 6px;
  }

  .hero {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) minmax(0, 0.8fr);
    gap: clamp(28px, 5cqi, 80px);
    align-items: end;
    padding: clamp(48px, 9cqi, 140px) var(--gutter) clamp(48px, 7cqi, 96px);
  }
  h1 {
    font-size: calc(clamp(44px, 7.6cqi, 112px) * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    line-height: 0.98;
    letter-spacing: -0.045em;
    font-weight: 600;
  }
  .mark-word {
    background-image: linear-gradient(var(--c-accent), var(--c-accent));
    background-size: 100% 0.14em;
    background-position: 0 92%;
    background-repeat: no-repeat;
  }
  .hero-side {
    display: grid;
    gap: calc(18px * var(--pv-d));
    justify-items: start;
    max-width: 38ch;
  }

  .work,
  .services,
  .team {
    padding: clamp(40px, 6cqi, 88px) var(--gutter);
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: end;
    gap: calc(16px * var(--pv-d));
    margin-bottom: calc(28px * var(--pv-d));
  }
  h2 {
    font-size: calc(clamp(28px, 3.8cqi, 46px) * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    letter-spacing: -0.03em;
  }
  .work-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: calc(20px * var(--pv-d));
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .wide {
    grid-column: span 3;
  }
  .tall {
    grid-column: span 2;
  }
  .tile {
    display: grid;
    gap: calc(14px * var(--pv-d));
    color: var(--c-fg);
    text-decoration: none;
  }
  .tile-art {
    display: block;
    border-radius: calc(12px * var(--pv-rk));
    overflow: hidden;
    aspect-ratio: 4 / 3;
  }
  .tall .tile-art {
    aspect-ratio: 1 / 1;
  }
  .wide .tile-art {
    aspect-ratio: 16 / 10.5;
  }
  .tile-art :global(svg) {
    width: 100%;
    height: 100%;
    transition: transform var(--dur-med) var(--ease-out);
  }
  .tile:hover .tile-art :global(svg) {
    transform: scale(1.02);
  }
  .tile-meta {
    display: grid;
    gap: 2px;
  }
  .tile-title {
    display: inline-flex;
    align-items: center;
    gap: calc(6px * var(--pv-d));
    font-family: var(--pv-display);
    font-size: calc(22px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.72), 1.8));
    font-weight: calc(560 + var(--pv-wshift));
    letter-spacing: calc(-0.02em + var(--pv-track));
  }

  .services {
    border-top: 1px solid var(--c-border);
  }
  .services ul {
    margin: calc(28px * var(--pv-d)) 0 0;
    padding: 0;
    list-style: none;
  }
  .services li {
    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr) auto;
    gap: calc(24px * var(--pv-d));
    align-items: baseline;
    padding: calc(24px * var(--pv-d)) 0;
    border-top: 1px solid var(--c-border);
  }
  .services h3 {
    font-size: calc(clamp(22px, 2.4cqi, 28px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.29), 1.8));
  }
  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: calc(6px * var(--pv-d));
    justify-content: end;
  }

  .process {
    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    gap: clamp(28px, 5cqi, 72px);
    padding: clamp(48px, 7cqi, 104px) var(--gutter);
    background: var(--c-surface);
  }
  .process-intro {
    display: grid;
    gap: calc(16px * var(--pv-d));
    align-content: start;
    justify-items: start;
  }
  .process ol {
    display: grid;
    gap: 0;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .process li {
    display: grid;
    grid-template-columns: 110px minmax(0, 1fr);
    grid-template-rows: auto auto;
    column-gap: calc(20px * var(--pv-d));
    row-gap: calc(4px * var(--pv-d));
    padding: calc(20px * var(--pv-d)) 0;
    border-bottom: 1px solid var(--c-border-strong);
  }
  .process li:first-child {
    padding-top: 0;
  }
  .when {
    grid-row: span 2;
    color: var(--c-secondary-text);
    font-weight: 600;
  }
  .process h3 {
    font-size: calc(22px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.72), 1.8));
  }

  .team ul {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: calc(20px * var(--pv-d));
    margin: calc(28px * var(--pv-d)) 0 0;
    padding: 0;
    list-style: none;
  }
  .team li {
    display: grid;
    gap: 2px;
  }
  .portrait {
    display: grid;
    place-items: center;
    aspect-ratio: 4 / 5;
    margin-bottom: calc(12px * var(--pv-d));
    border-radius: calc(12px * var(--pv-rk));
    font-family: var(--pv-display);
    font-size: calc(clamp(28px, 4cqi, 48px) * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    font-weight: calc(600 + var(--pv-wshift));
    letter-spacing: calc(-0.03em + var(--pv-track));
  }
  .portrait.primary {
    background: var(--c-primary-solid);
    color: var(--c-primary-fg);
  }
  .portrait.secondary {
    background: var(--c-secondary-solid);
    color: var(--c-secondary-fg);
  }
  .portrait.accent {
    background: var(--c-accent-solid);
    color: var(--c-accent-fg);
  }
  .portrait.neutral {
    background: var(--c-raised);
    color: var(--c-fg);
  }

  .contact {
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    gap: clamp(28px, 5cqi, 72px);
    padding: clamp(48px, 7cqi, 104px) var(--gutter);
    border-top: 1px solid var(--c-border);
  }
  .contact-copy {
    display: grid;
    gap: calc(16px * var(--pv-d));
    align-content: start;
  }
  form {
    display: grid;
    gap: calc(18px * var(--pv-d));
  }
  .pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: calc(14px * var(--pv-d));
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
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: calc(8px * var(--pv-d));
  }
  .chip {
    display: inline-flex;
    align-items: center;
    height: calc(36px * var(--pv-d));
    padding: 0 calc(14px * var(--pv-d));
    border: var(--pv-bw) solid var(--c-border-strong);
    border-radius: 999px;
    font-size: calc(14px * var(--fs-b));
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color var(--dur-short) var(--ease-out),
      border-color var(--dur-short) var(--ease-out);
  }
  .chip:hover {
    background: var(--c-surface);
  }
  .chip.on {
    background: var(--c-fg);
    border-color: var(--c-fg);
    color: var(--c-bg);
  }
  .chip:has(:focus-visible) {
    outline: 2px solid var(--c-ring);
    outline-offset: 2px;
  }
  .actions {
    display: flex;
    align-items: center;
    gap: calc(16px * var(--pv-d));
    flex-wrap: wrap;
  }

  .foot {
    padding: clamp(40px, 6cqi, 80px) var(--gutter) 28px;
    background: var(--c-surface);
  }
  .statement {
    font-family: var(--pv-display);
    font-size: calc(clamp(32px, 6cqi, 84px) * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    line-height: 1;
    letter-spacing: calc(-0.04em + var(--pv-track));
    font-weight: calc(600 + var(--pv-wshift));
    max-width: 14ch;
  }
  .foot-row {
    display: flex;
    flex-wrap: wrap;
    gap: calc(8px * var(--pv-d)) calc(20px * var(--pv-d));
    margin-top: calc(40px * var(--pv-d));
    padding-top: calc(20px * var(--pv-d));
    border-top: 1px solid var(--c-border);
  }
  .foot-links {
    display: flex;
    gap: calc(18px * var(--pv-d));
    margin-left: auto;
  }

  @container (max-width: 960px) {
    .hero,
    .process,
    .contact {
      grid-template-columns: minmax(0, 1fr);
    }
    .services li {
      grid-template-columns: minmax(0, 1fr);
      gap: calc(8px * var(--pv-d));
    }
    .tags {
      justify-content: start;
    }
    .team ul {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @container (max-width: 760px) {
    .links {
      display: none;
    }
    .nav .pbtn {
      margin-left: auto;
    }
    .work-grid {
      grid-template-columns: minmax(0, 1fr);
    }
    .wide,
    .tall {
      grid-column: auto;
    }
    .tall .tile-art,
    .wide .tile-art {
      aspect-ratio: 4 / 3;
    }
  }
  @container (max-width: 520px) {
    .pair {
      grid-template-columns: minmax(0, 1fr);
    }
    .process li {
      grid-template-columns: minmax(0, 1fr);
    }
    .when {
      grid-row: auto;
    }
    .foot-links {
      margin-left: 0;
    }
    .head {
      flex-direction: column;
      align-items: start;
    }
  }
</style>
