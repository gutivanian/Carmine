<script lang="ts">
  import Search from '@lucide/svelte/icons/search';
  import Art from './Art.svelte';

  const stories = [
    { art: 'work-orbit', tag: 'Science', tone: 'secondary', title: 'What the night sky looked like before streetlights', by: 'Noor Haddad', mins: 9 },
    { art: 'work-grid', tag: 'Design', tone: 'accent', title: 'The quiet return of the tiled kitchen', by: 'Felix Brandt', mins: 6 },
    { art: 'work-arch', tag: 'Places', tone: 'primary', title: 'Three days walking the old salt road', by: 'Lucía Ortega', mins: 14 },
  ] as const;

  const mostRead = [
    'Why every town used to have a rope walk',
    'A field guide to the lichens on your garden wall',
    'The bakers who still proof by hand',
    'Notes from a lighthouse keeper’s logbook',
  ];
</script>

<div class="site">
  <header class="mast" data-role="background">
    <div class="mast-top small">
      <span class="muted">Issue 41 · Autumn</span>
      <span class="mast-actions">
        <button type="button" class="pbtn ghost sm icon" aria-label="Search"><Search size={15} strokeWidth={1.75} /></button>
        <button type="button" class="pbtn primary sm">Subscribe</button>
      </span>
    </div>
    <p class="title">The Long Field</p>
    <nav aria-label="Sample sections">
      {#each ['Nature', 'Places', 'Design', 'Science', 'Food', 'Letters'] as s, i (s)}
        <a href="#lead" aria-current={i === 0 ? 'page' : undefined}>{s}</a>
      {/each}
    </nav>
  </header>

  <section class="lead" id="lead">
    <div class="lead-art"><Art kind="work-wave" label="Abstract artwork of waves under a low sun" /></div>
    <div class="lead-copy">
      <span class="badge primary">Cover story</span>
      <h1>The coast is moving, and the people who live on it are moving with it</h1>
      <p class="lede">
        Along a forty-mile stretch of eroding shoreline, villages are rebuilding inland one house at a time. We spent a winter
        with the families deciding what to carry and what to leave to the sea.
      </p>
      <p class="byline small"><strong>Words by Ellis Marr</strong> <span class="muted">· Photographs by Ana Pires · 22 min read</span></p>
    </div>
  </section>

  <div class="columns">
    <section class="stories" aria-label="Latest stories">
      {#each stories as s (s.title)}
        <article class="story">
          <div class="story-art"><Art kind={s.art} label="Illustration for {s.title}" /></div>
          <div>
            <span class="badge {s.tone}">{s.tag}</span>
            <h2><a href="#lead">{s.title}</a></h2>
            <p class="muted small">{s.by} · {s.mins} min read</p>
          </div>
        </article>
      {/each}
    </section>

    <aside class="side">
      <h2 class="side-title">Most read this week</h2>
      <ol>
        {#each mostRead as t, i (t)}
          <li><span class="n" data-role="accent">{i + 1}</span><a href="#lead">{t}</a></li>
        {/each}
      </ol>
    </aside>
  </div>

  <section class="excerpt" data-role="background">
    <h2>From the archive</h2>
    <div class="excerpt-body">
      <p>
        The rope walk was once the longest building in any harbour town — a narrow shed, sometimes a quarter of a mile long,
        where hemp was twisted into the lines that held every ship to its mooring. Workers walked backwards down its length all
        day, feeding fibre from bundles tied around their waists.
      </p>
      <p>
        Most have gone now, but you can still find them if you know how to look: <a href="#lead">a street that runs dead
        straight for no reason</a>, a row of houses built on an unusually long plot, a pub called The Ropemakers with no
        ropemaker for a hundred miles.
      </p>
      <blockquote>“They walked to Australia and back without leaving the shed.”</blockquote>
    </div>
  </section>

  <section class="letter">
    <div>
      <h2>A letter every Sunday</h2>
      <p class="muted">One long read, three short ones, and something we found in the archive. No ads.</p>
    </div>
    <form onsubmit={(e) => e.preventDefault()}>
      <label class="sr-only" for="pv-mag-email">Email</label>
      <input id="pv-mag-email" class="input" type="email" placeholder="you@example.com" />
      <button type="submit" class="pbtn secondary">Sign up</button>
    </form>
  </section>

  <footer class="foot small">
    <span class="foot-title">The Long Field</span>
    <span class="muted">Independent, reader-funded, printed quarterly.</span>
    <span class="links"><a href="#lead">About</a><a href="#lead">Pitch us</a><a href="#lead">Back issues</a></span>
  </footer>
</div>

<style>
  .site {
    --gutter: clamp(18px, 5cqi, 72px);
  }
  .small {
    font-size: calc(13px * var(--fs-b));
  }
  .mast {
    padding: 14px var(--gutter) 0;
    border-bottom: 3px double var(--c-border-strong);
    text-align: center;
  }
  .mast-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .mast-actions {
    display: flex;
    gap: calc(6px * var(--pv-d));
  }
  .pbtn.icon {
    width: 34px;
    padding: 0;
  }
  .title {
    margin: calc(10px * var(--pv-d)) 0 calc(6px * var(--pv-d));
    font-family: var(--pv-display);
    font-size: calc(clamp(40px, 9cqi, 112px) * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    font-weight: calc(600 + var(--pv-wshift));
    line-height: 1;
    letter-spacing: calc(-0.045em + var(--pv-track));
  }
  nav {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: calc(4px * var(--pv-d)) calc(24px * var(--pv-d));
    padding: calc(12px * var(--pv-d)) 0;
    border-top: 1px solid var(--c-border);
    font-size: calc(14px * var(--fs-b));
  }
  nav a {
    color: var(--c-fg);
    text-decoration: none;
  }
  nav a[aria-current='page'] {
    color: var(--c-primary-text);
    font-weight: 600;
  }

  .lead {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    gap: clamp(24px, 4cqi, 56px);
    align-items: center;
    padding: clamp(28px, 5cqi, 64px) var(--gutter);
  }
  .lead-art {
    border-radius: calc(6px * var(--pv-rk) + var(--pv-pill));
    overflow: hidden;
  }
  .lead-copy {
    display: grid;
    gap: calc(16px * var(--pv-d));
    justify-items: start;
  }
  h1 {
    font-size: calc(clamp(30px, 4.4cqi, 54px) * clamp(0.75, var(--fs-b) * pow(var(--fs-k), 4), 1.35));
    line-height: 1.05;
    letter-spacing: -0.03em;
  }
  .lede {
    font-size: calc(17px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.56), 1.8));
  }

  .columns {
    display: grid;
    grid-template-columns: minmax(0, 2.2fr) minmax(0, 1fr);
    gap: clamp(24px, 4cqi, 56px);
    padding: 8px var(--gutter) clamp(40px, 6cqi, 72px);
  }
  .stories {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: calc(24px * var(--pv-d));
  }
  .story {
    display: grid;
    gap: calc(12px * var(--pv-d));
    align-content: start;
  }
  .story-art {
    border-radius: calc(6px * var(--pv-rk) + var(--pv-pill));
    overflow: hidden;
    aspect-ratio: 4 / 3;
  }
  .story-art :global(svg) {
    width: 100%;
    height: 100%;
  }
  .story h2 {
    margin: calc(10px * var(--pv-d)) 0 calc(6px * var(--pv-d));
    font-size: calc(20px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 1.29), 1.8));
    line-height: 1.15;
  }
  .story h2 a {
    color: var(--c-fg);
    text-decoration: none;
  }
  .story h2 a:hover {
    text-decoration: underline;
  }
  .side {
    padding-left: calc(24px * var(--pv-d));
    border-left: 1px solid var(--c-border);
  }
  .side-title {
    font-size: calc(18px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.82), 1.8));
    margin-bottom: calc(12px * var(--pv-d));
  }
  .side ol {
    display: grid;
    gap: calc(14px * var(--pv-d));
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .side li {
    display: grid;
    grid-template-columns: 28px minmax(0, 1fr);
    gap: calc(8px * var(--pv-d));
    font-size: calc(15px * var(--fs-b));
    line-height: calc(1.35 + var(--pv-lshift));
  }
  .side li a {
    color: var(--c-fg);
    text-decoration: none;
  }
  .n {
    font-family: var(--pv-display);
    font-size: calc(24px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.11), 1.8));
    font-weight: calc(600 + var(--pv-wshift));
    line-height: 1;
    color: var(--c-accent-text);
  }

  .excerpt {
    display: grid;
    grid-template-columns: minmax(0, 0.6fr) minmax(0, 1.4fr);
    gap: clamp(24px, 4cqi, 56px);
    padding: clamp(40px, 6cqi, 80px) var(--gutter);
    background: var(--c-surface);
  }
  .excerpt h2 {
    font-size: calc(clamp(24px, 3cqi, 34px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.95), 1.8));
  }
  .excerpt-body {
    display: grid;
    gap: calc(16px * var(--pv-d));
    max-width: 62ch;
    font-size: calc(17px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.56), 1.8));
    line-height: calc(1.7 + var(--pv-lshift));
  }
  blockquote {
    margin: calc(8px * var(--pv-d)) 0 0;
    padding-top: calc(16px * var(--pv-d));
    border-top: 1px solid var(--c-border-strong);
    font-family: var(--pv-display);
    font-size: calc(clamp(22px, 2.6cqi, 30px) * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.46), 1.8));
    line-height: 1.2;
    color: var(--c-secondary-text);
  }

  .letter {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: calc(20px * var(--pv-d));
    padding: clamp(32px, 5cqi, 56px) var(--gutter);
  }
  .letter h2 {
    font-size: calc(26px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 2.46), 1.8));
  }
  .letter form {
    display: flex;
    gap: calc(8px * var(--pv-d));
    flex: 0 1 420px;
  }

  .foot {
    display: flex;
    flex-wrap: wrap;
    gap: calc(6px * var(--pv-d)) calc(18px * var(--pv-d));
    align-items: baseline;
    padding: 22px var(--gutter) 28px;
    border-top: 1px solid var(--c-border);
  }
  .foot-title {
    font-family: var(--pv-display);
    font-size: calc(18px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.82), 1.8));
    font-weight: calc(600 + var(--pv-wshift));
  }
  .links {
    display: flex;
    gap: calc(16px * var(--pv-d));
    margin-left: auto;
  }

  @container (max-width: 960px) {
    .columns {
      grid-template-columns: minmax(0, 1fr);
    }
    .side {
      padding: calc(20px * var(--pv-d)) 0 0;
      border-left: 0;
      border-top: 1px solid var(--c-border);
    }
  }
  @container (max-width: 760px) {
    .lead,
    .excerpt {
      grid-template-columns: minmax(0, 1fr);
    }
    .stories {
      grid-template-columns: minmax(0, 1fr);
    }
    .story {
      grid-template-columns: 120px minmax(0, 1fr);
      gap: calc(14px * var(--pv-d));
    }
    .story h2 {
      font-size: calc(17px * clamp(0.6, var(--fs-b) * pow(var(--fs-k), 0.56), 1.8));
    }
  }
  @container (max-width: 520px) {
    .letter form {
      flex-basis: 100%;
    }
    .links {
      margin-left: 0;
    }
  }
</style>
