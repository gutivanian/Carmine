<script lang="ts">
  import { tick } from 'svelte';
  import { fontById, FONT_ROLES } from '../../shared/type.ts';
  import { measureCoverage } from '../lib/coverage.ts';
  import { ensureFont } from '../lib/fonts.ts';
  import { SPOT_SELECTORS } from '../lib/spots.ts';
  import { studio } from '../lib/studio.svelte.ts';
  import Page from './Page.svelte';

  let stage: HTMLDivElement;
  let base = $state<HTMLDivElement>();
  let wipe = $state(50);
  let dragging = $state(false);

  const look = $derived(studio.compareLook);
  const baseScheme = $derived(studio.split && !look ? 'light' : studio.scheme);

  // ---------- balance (coverage) ----------

  let frame = 0;
  function remeasure() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (!stage) return;
      const top = document.querySelector('header.top')?.getBoundingClientRect().bottom ?? 0;
      studio.coverage = measureCoverage(stage, top);
    });
  }

  $effect(() => {
    // Re-measure when anything that changes what's painted changes.
    void studio.template;
    void studio.palette;
    void studio.typeStyle;
    void studio.shapeStyle;
    void look;
    void studio.split;
    void studio.deskOpen;
    tick().then(remeasure);
  });

  $effect(() => {
    window.addEventListener('scroll', remeasure, { passive: true });
    window.addEventListener('resize', remeasure);
    return () => {
      window.removeEventListener('scroll', remeasure);
      window.removeEventListener('resize', remeasure);
      cancelAnimationFrame(frame);
    };
  });

  $effect(() => {
    for (const role of FONT_ROLES) {
      ensureFont(fontById(studio.type[role]));
      if (look) ensureFont(fontById(look.fonts[role]));
    }
    // Web fonts change line wraps and so what's painted: measure again once they're in.
    document.fonts.ready.then(remeasure);
  });

  // ---------- trace: outline every element using the hovered pigment ----------

  $effect(() => {
    const role = studio.spotlight;
    if (!role || !base) return;
    const els = [...base.querySelectorAll(SPOT_SELECTORS[role])];
    if (role === 'background') els.push(base);
    els.forEach((el) => el.classList.add('is-spot'));
    return () => els.forEach((el) => el.classList.remove('is-spot'));
  });

  // ---------- wipe ----------

  function moveTo(clientX: number) {
    const r = stage.getBoundingClientRect();
    wipe = Math.min(97, Math.max(3, ((clientX - r.left) / r.width) * 100));
  }

  function onpointerdown(e: PointerEvent) {
    dragging = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    moveTo(e.clientX);
  }

  function onkeydown(e: KeyboardEvent) {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft') wipe = Math.max(3, wipe - step);
    else if (e.key === 'ArrowRight') wipe = Math.min(97, wipe + step);
    else if (e.key === 'Home') wipe = 3;
    else if (e.key === 'End') wipe = 97;
    else return;
    e.preventDefault();
    e.stopPropagation();
  }
</script>

<!-- Colour-vision filters (Machado / Viénot matrices), applied to the whole preview. -->
<svg class="defs" aria-hidden="true" focusable="false">
  <filter id="cv-protan" color-interpolation-filters="linearRGB">
    <feColorMatrix type="matrix" values="0.152 1.053 -0.205 0 0  0.115 0.786 0.099 0 0  -0.004 -0.048 1.052 0 0  0 0 0 1 0" />
  </filter>
  <filter id="cv-deutan" color-interpolation-filters="linearRGB">
    <feColorMatrix type="matrix" values="0.367 0.861 -0.228 0 0  0.280 0.673 0.047 0 0  -0.012 0.043 0.969 0 0  0 0 0 1 0" />
  </filter>
  <filter id="cv-tritan" color-interpolation-filters="linearRGB">
    <feColorMatrix type="matrix" values="1.256 -0.077 -0.179 0 0  -0.078 0.931 0.148 0 0  0.005 0.691 0.304 0 0  0 0 0 1 0" />
  </filter>
  <filter id="cv-achroma" color-interpolation-filters="linearRGB">
    <feColorMatrix type="saturate" values="0" />
  </filter>
</svg>

<div
  class="stage"
  class:dragging
  bind:this={stage}
  style:filter={studio.vision === 'none' ? null : `url(#cv-${studio.vision})`}
>
  {#if look}
    <div class="compare">
      <section class="side" aria-label="A, pinned look" inert>
        <div class="pin" aria-hidden="true"><span class="side-tag">A</span></div>
        <Page scheme={baseScheme} {look} />
      </section>
      <section class="side" aria-label="B, current look">
        <div class="pin" aria-hidden="true"><span class="side-tag side-b">B</span></div>
        <Page scheme={baseScheme} bind:root={base} />
      </section>
    </div>
  {:else}
    <Page scheme={baseScheme} bind:root={base} />
  {/if}

  {#if studio.split && !look}
    <div class="layer" style:clip-path="inset(0 0 0 {wipe}%)" aria-hidden="true" inert>
      <Page scheme="dark" />
    </div>
    <div class="wipe" style:left="{wipe}%">
      <div class="handle">
        <span class="tag tag-l" aria-hidden="true">Light</span>
        <button
          type="button"
          class="knob"
          role="slider"
          aria-label="Light and dark divider"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={Math.round(wipe)}
          aria-valuetext="{Math.round(wipe)}% light"
          {onpointerdown}
          onpointermove={(e) => dragging && moveTo(e.clientX)}
          onpointerup={() => (dragging = false)}
          onpointercancel={() => (dragging = false)}
          {onkeydown}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4 2 8l4 4M10 4l4 4-4 4" /></svg>
        </button>
        <span class="tag tag-d" aria-hidden="true">Dark</span>
      </div>
    </div>
  {/if}
</div>

<style>
  .defs {
    position: absolute;
    width: 0;
    height: 0;
  }
  .stage {
    position: relative;
    isolation: isolate;
  }
  .stage.dragging {
    user-select: none;
    cursor: ew-resize;
  }
  .compare {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2px;
    background: var(--ui-ink);
  }
  .side {
    position: relative;
    min-width: 0;
  }
  /* a zero-height sticky rail so the letter rides along under the top bar */
  .pin {
    position: sticky;
    top: 86px; /* under the top bar and the compare bar */
    z-index: 3;
    height: 0;
    pointer-events: none;
  }
  .side-tag {
    position: absolute;
    top: 8px;
    left: 12px;
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    border-radius: 999px;
    background: var(--ui-ink);
    color: var(--ui-on-ink);
    font-size: var(--text-xs);
    font-weight: 700;
    box-shadow: var(--ui-shadow);
  }
  .side-b {
    background: var(--ui-carmine);
  }
  .layer {
    position: absolute;
    inset: 0;
    z-index: 1;
  }
  .wipe {
    position: absolute;
    top: 0;
    bottom: 0;
    z-index: 2;
    width: 0;
    border-left: 2px solid var(--ui-ink);
    pointer-events: none;
  }
  .handle {
    position: sticky;
    top: calc(50dvh - 22px);
    width: 0;
    height: calc(44px * var(--pv-d));
  }
  .knob {
    position: absolute;
    top: 0;
    left: -23px;
    display: grid;
    place-items: center;
    width: calc(44px * var(--pv-d));
    height: calc(44px * var(--pv-d));
    padding: 0;
    border: calc(var(--pv-bw) * 2) solid var(--ui-ink);
    border-radius: 999px;
    background: var(--ui-paper);
    color: var(--ui-ink);
    box-shadow: var(--ui-shadow);
    cursor: ew-resize;
    pointer-events: auto;
    touch-action: none;
  }
  .knob svg {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .tag {
    position: absolute;
    top: 12px;
    padding: calc(3px * var(--pv-d)) calc(9px * var(--pv-d));
    border-radius: 999px;
    background: var(--ui-ink);
    color: var(--ui-on-ink);
    font-size: var(--text-2xs);
    font-weight: 600;
    white-space: nowrap;
  }
  .tag-l {
    right: 32px;
  }
  .tag-d {
    left: 32px;
  }
</style>
