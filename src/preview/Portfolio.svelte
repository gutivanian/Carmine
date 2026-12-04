<script lang="ts">
  import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
  import Art from './Art.svelte';

  const projects = [
    { art: 'work-grid', name: 'Tessel', role: 'Product design, 2025', blurb: 'A tile-ordering tool for architects. Cut quote time from a week to an afternoon.' },
    { art: 'work-wave', name: 'Field Notes Radio', role: 'Brand and app, 2024', blurb: 'Identity and listening app for a community station run by forty volunteers.' },
    { art: 'work-arch', name: 'Ferrow Hotels', role: 'Booking flow, 2024', blurb: 'Rebuilt the booking flow for four independent hotels on one shared system.' },
  ] as const;

  const career = [
    ['2023 —', 'Independent', 'Product and brand design for small companies'],
    ['2019 — 2023', 'Lead designer, Okapi', 'Grew the design team from two to nine'],
    ['2016 — 2019', 'Designer, Brightwater', 'Design system and marketing site'],
  ];
</script>

<div class="site">
  <nav class="nav" aria-label="Sample site">
    <span class="name">Aiko Tanaka</span>
    <span class="links small"><a href="#work">Work</a><a href="#about">About</a><a href="#contact">Contact</a></span>
  </nav>

  <header class="hero" data-role="background">
    <span class="badge success"><span class="pulse" aria-hidden="true"></span>Available from November</span>
    <h1>I design calm software for <span class="hl" data-role="primary">busy people</span>.</h1>
    <p class="lede">Product designer in Osaka. Ten years of making tools that get out of the way — booking systems, internal dashboards and the odd brand.</p>
  </header>

  <section class="work" id="work" aria-label="Selected projects">
    {#each projects as p, i (p.name)}
      <article class="project" class:flip={i % 2 === 1}>
        <a href="#work" class="thumb"><Art kind={p.art} label="Artwork for {p.name}" /></a>
        <div class="copy">
          <p class="small muted">{p.role}</p>
          <h2><a href="#work">{p.name}<ArrowUpRight size={22} strokeWidth={1.75} /></a></h2>
          <p>{p.blurb}</p>
          <span class="badge secondary">Case study</span>
        </div>
      </article>
    {/each}
  </section>

  <section class="about" id="about" data-role="background">
    <div>
      <h2>About</h2>
      <p>
        I start every project by sitting next to the people who’ll use the thing. Most of my best ideas come from watching
        someone work around a tool they don’t like. I write front-end code too, which helps the handover.
      </p>
    </div>
    <ul class="career">
      {#each career as [when, what, note] (when)}
        <li>
          <span class="when small muted">{when}</span>
          <span><strong>{what}</strong><span class="muted small">{note}</span></span>
        </li>
      {/each}
    </ul>
  </section>

  <section class="contact" id="contact">
    <h2>Have something in mind?</h2>
    <p><a href="#contact" class="mail">aiko@tanaka.design</a></p>
    <div class="cta">
      <button type="button" class="pbtn primary">Book an intro call</button>
      <button type="button" class="pbtn accent">Download CV</button>
    </div>
  </section>
</div>

<style>
  .site {
    --gutter: clamp(18px, 6cqi, 96px);
  }
  .small {
    font-size: calc(13px * var(--fs-b));
  }
  .nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 22px var(--gutter);
  }
  .name {
    font-weight: 650;
    letter-spacing: -0.01em;
  }
  .links {
    display: flex;
    gap: calc(20px * var(--pv-d));
  }
  .links a {
    color: var(--c-fg);
    text-decoration: none;
  }

  .hero {
    display: grid;
    gap: calc(22px * var(--pv-d));
    justify-items: start;
    padding: clamp(40px, 8cqi, 128px) var(--gutter) clamp(40px, 6cqi, 88px);
  }
  .pulse {
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: currentColor;
  }
  h1 {
    font-size: calc(clamp(38px, 6.6cqi, 92px) * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    line-height: 1;
    letter-spacing: -0.04em;
    max-width: 14ch;
  }
  .hl {
    color: var(--c-primary-text);
  }
  .lede {
    max-width: 52ch;
    font-size: calc(18px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.82), 1.8));
    color: var(--c-muted);
  }

  .work {
    display: grid;
    gap: clamp(40px, 6cqi, 88px);
    padding: 0 var(--gutter) clamp(48px, 7cqi, 104px);
  }
  .project {
    display: grid;
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
    gap: clamp(20px, 4cqi, 56px);
    align-items: center;
  }
  .project.flip .thumb {
    order: 2;
  }
  .thumb {
    display: block;
    border-radius: calc(16px * var(--pv-rk));
    overflow: hidden;
    aspect-ratio: 16 / 11;
  }
  .thumb :global(svg) {
    width: 100%;
    height: 100%;
  }
  .copy {
    display: grid;
    gap: calc(12px * var(--pv-d));
    justify-items: start;
  }
  .copy h2 {
    font-size: calc(clamp(26px, 3.4cqi, 40px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.53), 1.8));
  }
  .copy h2 a {
    display: inline-flex;
    align-items: center;
    gap: calc(6px * var(--pv-d));
    color: var(--c-fg);
    text-decoration: none;
  }

  .about {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: clamp(24px, 5cqi, 72px);
    padding: clamp(40px, 6cqi, 88px) var(--gutter);
    background: var(--c-surface);
  }
  .about h2 {
    font-size: calc(30px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 3.11), 1.8));
    margin-bottom: calc(14px * var(--pv-d));
  }
  .about p {
    max-width: 52ch;
    font-size: calc(16px * var(--fs-b));
  }
  .career {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .career li {
    display: grid;
    grid-template-columns: 110px minmax(0, 1fr);
    gap: calc(16px * var(--pv-d));
    padding: calc(14px * var(--pv-d)) 0;
    border-bottom: 1px solid var(--c-border-strong);
  }
  .career li > span:last-child {
    display: grid;
  }

  .contact {
    display: grid;
    gap: calc(16px * var(--pv-d));
    justify-items: start;
    padding: clamp(48px, 8cqi, 120px) var(--gutter);
  }
  .contact h2 {
    font-size: calc(clamp(30px, 5cqi, 64px) * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    letter-spacing: -0.035em;
  }
  .mail {
    font-family: var(--pv-display);
    font-size: calc(clamp(22px, 3cqi, 34px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.8), 1.8));
  }
  .cta {
    display: flex;
    flex-wrap: wrap;
    gap: calc(10px * var(--pv-d));
  }

  @container (max-width: 760px) {
    .project,
    .about {
      grid-template-columns: minmax(0, 1fr);
    }
    .project.flip .thumb {
      order: 0;
    }
  }
  @container (max-width: 480px) {
    .career li {
      grid-template-columns: minmax(0, 1fr);
      gap: 2px;
    }
  }
</style>
