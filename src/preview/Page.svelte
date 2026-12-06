<script lang="ts">
  import type { Scheme } from '../../shared/palette.ts';
  import { studio } from '../lib/studio.svelte.ts';
  import Banking from './Banking.svelte';
  import Components from './Components.svelte';
  import BiReport from './BiReport.svelte';
  import Report from './Report.svelte';
  import Slides from './Slides.svelte';
  import Docs from './Docs.svelte';
  import EventPage from './Event.svelte';
  import Magazine from './Magazine.svelte';
  import Portfolio from './Portfolio.svelte';
  import Product from './Product.svelte';
  import Restaurant from './Restaurant.svelte';
  import Shop from './Shop.svelte';
  import Studio from './Studio.svelte';
  import WebApp from './WebApp.svelte';
  import type { Component } from 'svelte';
  import type { Look, Template } from '../lib/studio.svelte.ts';

  const PAGES: Record<Template, Component> = {
    product: Product,
    studio: Studio,
    event: EventPage,
    restaurant: Restaurant,
    shop: Shop,
    magazine: Magazine,
    docs: Docs,
    portfolio: Portfolio,
    app: WebApp,
    banking: Banking,
    slides: Slides,
    bi: BiReport,
    report: Report,
    components: Components,
  };
  const Current = $derived(PAGES[studio.template]);

  let { scheme, look = null, root = $bindable() }: { scheme: Scheme; look?: Look | null; root?: HTMLDivElement } = $props();
  const colours = $derived(look ? (scheme === 'dark' ? look.dark : look.light) : scheme === 'dark' ? studio.darkStyle : studio.lightStyle);
</script>

<div
  class="pv"
  style="{colours}; {look?.type ?? studio.typeStyle}; {look?.shape ?? studio.shapeStyle}; {look?.motion ?? studio.motionStyle}"
  data-scheme={scheme}
  data-role="background"
  bind:this={root}
  onclickcapture={(e) => {
    // Sample-site links are decoration: keep them from replacing the palette state in the URL hash.
    if ((e.target as Element).closest('a[href^="#"]')) e.preventDefault();
  }}
>
  <Current />
</div>

<style>
  /* ---------- preview base: everything below reads only --c-* tokens ---------- */
  .pv {
    --pv-display: 'Fraunces', ui-serif, Georgia, serif;
    --pv-body: 'Geist', ui-sans-serif, system-ui, sans-serif;
    --pv-mono: 'Geist Mono', ui-monospace, monospace;
    /* type controls: factors and offsets from the defaults the templates were drawn at */
    --fs-b: 1;
    --fs-k: 1;
    --pv-wshift: 0;
    --pv-track: 0em;
    --pv-lshift: 0;
    --pv-radius: calc(10px * var(--pv-rk));
    /* shape controls: factors and offsets from the defaults the templates were drawn at */
    --pv-rk: 1;
    --pv-pill: 0px;
    --pv-d: 1;
    --pv-shadow: none;
    --pv-bw: 1px;
    /* motion controls; the shared --dur-* / --ease-out the templates use follow them */
    --pv-dur-fast: 120ms;
    --pv-dur: 200ms;
    --pv-dur-slow: 320ms;
    --pv-ease: cubic-bezier(0.2, 0, 0, 1);
    --dur-short: var(--pv-dur-fast);
    --dur-med: var(--pv-dur);
    --ease-out: var(--pv-ease);
    container-type: inline-size;
    min-height: 100dvh;
    background: var(--c-bg);
    color: var(--c-fg);
    font-family: var(--pv-body);
    font-size: calc(15px * var(--fs-b));
    line-height: calc(1.6 + var(--pv-lshift));
    transition:
      background-color var(--dur-med) var(--ease-out),
      color var(--dur-med) var(--ease-out);
  }
  :where(.pv) :global(h1),
  :where(.pv) :global(h2),
  :where(.pv) :global(h3),
  :where(.pv) :global(h4) {
    margin: 0;
    font-family: var(--pv-display);
    font-style: normal;
    font-weight: calc(560 + var(--pv-wshift));
    letter-spacing: calc(-0.02em + var(--pv-track));
    line-height: 1.1;
    color: var(--c-fg);
    text-wrap: balance;
    overflow-wrap: anywhere;
    min-width: 0;
  }
  :where(.pv) :global(p) {
    margin: 0;
    text-wrap: pretty;
  }
  :where(.pv) :global(a) {
    color: var(--c-primary-text);
    text-decoration-thickness: 1px;
    text-underline-offset: 3px;
  }
  :where(.pv) :global(a:hover) {
    text-decoration-thickness: 2px;
  }
  :where(.pv) :global(:focus-visible) {
    outline: 2px solid var(--c-ring);
    outline-offset: 2px;
  }
  :where(.pv) :global(.muted) {
    color: var(--c-muted);
  }
  :where(.pv) :global(.num) {
    font-variant-numeric: tabular-nums;
  }
  :where(.pv) :global(.sr-only) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }

  /* trace: outline whatever uses the hovered pigment */
  .pv:global(.is-spot) {
    outline: 3px dashed var(--c-fg);
    outline-offset: -3px;
  }
  :where(.pv) :global(.is-spot) {
    outline: 2px dashed var(--c-fg) !important;
    outline-offset: 3px;
  }
  :where(.pv) :global(svg .is-spot) {
    stroke: var(--c-fg);
    stroke-width: 3;
    stroke-dasharray: 6 4;
    paint-order: stroke;
  }

  /* buttons */
  :where(.pv) :global(.pbtn) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: calc(8px * var(--pv-d));
    height: calc(42px * var(--pv-d));
    padding: 0 calc(18px * var(--pv-d));
    border: var(--pv-bw) solid transparent;
    border-radius: calc(8px * var(--pv-rk) + var(--pv-pill));
    font: inherit;
    font-size: calc(14px * var(--fs-b));
    font-weight: 550;
    white-space: nowrap;
    cursor: pointer;
    text-decoration: none;
    transition:
      background-color var(--dur-short) var(--ease-out),
      border-color var(--dur-short) var(--ease-out),
      transform var(--pv-dur-fast) var(--ease-out);
  }
  :where(.pv) :global(.pbtn:active) {
    transform: translateY(1px);
  }
  :where(.pv) :global(.pbtn.sm) {
    height: calc(34px * var(--pv-d));
    padding: 0 calc(12px * var(--pv-d));
    font-size: calc(13px * var(--fs-b));
  }
  :where(.pv) :global(.pbtn.primary) {
    background: var(--c-primary-solid);
    color: var(--c-primary-fg);
  }
  :where(.pv) :global(.pbtn.primary:hover),
  :where(.pv) :global(.pbtn.primary.is-hover) {
    background: var(--c-primary-hover);
  }
  :where(.pv) :global(.pbtn.primary:active),
  :where(.pv) :global(.pbtn.primary.is-pressed) {
    background: var(--c-primary-pressed);
  }
  :where(.pv) :global(.pbtn.secondary) {
    background: var(--c-secondary-solid);
    color: var(--c-secondary-fg);
  }
  :where(.pv) :global(.pbtn.secondary:hover),
  :where(.pv) :global(.pbtn.secondary.is-hover) {
    background: var(--c-secondary-hover);
  }
  :where(.pv) :global(.pbtn.secondary:active),
  :where(.pv) :global(.pbtn.secondary.is-pressed) {
    background: var(--c-secondary-pressed);
  }
  :where(.pv) :global(.pbtn.accent) {
    background: var(--c-accent-solid);
    color: var(--c-accent-fg);
  }
  :where(.pv) :global(.pbtn.accent:hover),
  :where(.pv) :global(.pbtn.accent.is-hover) {
    background: var(--c-accent-hover);
  }
  :where(.pv) :global(.pbtn.accent:active),
  :where(.pv) :global(.pbtn.accent.is-pressed) {
    background: var(--c-accent-pressed);
  }
  :where(.pv) :global(.pbtn.ghost) {
    background: transparent;
    border-color: var(--c-border-strong);
    color: var(--c-fg);
  }
  :where(.pv) :global(.pbtn.ghost:hover),
  :where(.pv) :global(.pbtn.ghost.is-hover) {
    background: var(--c-hover);
  }
  :where(.pv) :global(.pbtn.ghost:active),
  :where(.pv) :global(.pbtn.ghost.is-pressed) {
    background: var(--c-pressed);
  }
  :where(.pv) :global(.pbtn.is-pressed) {
    transform: translateY(1px);
  }
  :where(.pv) :global(.is-focus) {
    outline: 2px solid var(--c-ring);
    outline-offset: 2px;
  }
  :where(.pv) :global(.pbtn:disabled) {
    background: var(--c-disabled);
    color: var(--c-disabled-fg);
    border-color: transparent;
    cursor: not-allowed;
    transform: none;
  }

  /* badges */
  :where(.pv) :global(.badge) {
    display: inline-flex;
    align-items: center;
    gap: calc(5px * var(--pv-d));
    height: calc(24px * var(--pv-d));
    padding: 0 calc(9px * var(--pv-d));
    border-radius: 999px;
    font-size: calc(12px * var(--fs-b));
    font-weight: 550;
    white-space: nowrap;
    background: var(--c-surface);
    color: var(--c-muted);
  }
  :where(.pv) :global(.badge.success) {
    background: var(--c-success-soft);
    color: var(--c-success);
  }
  :where(.pv) :global(.badge.warning) {
    background: var(--c-warning-soft);
    color: var(--c-warning);
  }
  :where(.pv) :global(.badge.error) {
    background: var(--c-error-soft);
    color: var(--c-error);
  }
  :where(.pv) :global(.badge.info) {
    background: var(--c-info-soft);
    color: var(--c-info);
  }
  :where(.pv) :global(.badge.accent) {
    background: var(--c-accent-solid);
    color: var(--c-accent-fg);
  }
  :where(.pv) :global(.badge.primary) {
    background: var(--c-primary-solid);
    color: var(--c-primary-fg);
  }
  :where(.pv) :global(.badge.secondary) {
    background: var(--c-secondary-solid);
    color: var(--c-secondary-fg);
  }

  /* form controls */
  :where(.pv) :global(.field) {
    display: grid;
    gap: calc(6px * var(--pv-d));
    font-size: calc(13px * var(--fs-b));
    font-weight: 550;
  }
  :where(.pv) :global(.input) {
    width: 100%;
    height: calc(42px * var(--pv-d));
    padding: 0 calc(12px * var(--pv-d));
    border: var(--pv-bw) solid var(--c-border-strong);
    border-radius: calc(8px * var(--pv-rk) + var(--pv-pill));
    background: var(--c-bg);
    color: var(--c-fg);
    font: inherit;
    font-size: calc(14px * var(--fs-b));
    font-weight: 400;
  }
  :where(.pv) :global(textarea.input) {
    height: auto;
    min-height: 92px;
    padding: calc(10px * var(--pv-d)) calc(12px * var(--pv-d));
    resize: vertical;
  }
  :where(.pv) :global(.input::placeholder) {
    color: var(--c-muted);
  }
  :where(.pv) :global(.input:hover) {
    border-color: var(--c-fg);
  }
  :where(.pv) :global(.input:focus),
  :where(.pv) :global(.input.is-focus) {
    outline: 2px solid var(--c-ring);
    outline-offset: 0;
    border-color: var(--c-ring);
  }
  :where(.pv) :global(.input[aria-invalid='true']) {
    border-color: var(--c-error-border);
  }
  :where(.pv) :global(.input:disabled) {
    background: var(--c-disabled);
    color: var(--c-disabled-fg);
    border-color: transparent;
    cursor: not-allowed;
  }

  /* list items: menus, nav, selectable rows */
  :where(.pv) :global(.item) {
    display: flex;
    align-items: center;
    gap: calc(10px * var(--pv-d));
    padding: calc(8px * var(--pv-d)) calc(10px * var(--pv-d));
    border-radius: calc(6px * var(--pv-rk) + var(--pv-pill));
    color: var(--c-fg);
    transition: background-color var(--dur-short) var(--ease-out);
  }
  :where(.pv) :global(.item:hover),
  :where(.pv) :global(.item.is-hover) {
    background: var(--c-hover);
  }
  :where(.pv) :global(.item.is-pressed) {
    background: var(--c-pressed);
  }
  :where(.pv) :global(.item[aria-selected='true']),
  :where(.pv) :global(.item[aria-current]) {
    background: var(--c-selected);
    color: var(--c-selected-fg);
    font-weight: 600;
  }
  :where(.pv) :global(.item[aria-disabled='true']) {
    background: none;
    color: var(--c-disabled-fg);
  }
  :where(.pv) :global(input[type='checkbox']),
  :where(.pv) :global(input[type='radio']) {
    accent-color: var(--c-primary-solid);
    width: 16px;
    height: 16px;
  }

  /* switch */
  :where(.pv) :global(.switch) {
    position: relative;
    width: 36px;
    height: 20px;
    flex: none;
    border: 0;
    border-radius: 999px;
    background: var(--c-border-strong);
    cursor: pointer;
    transition: background-color var(--dur-short) var(--ease-out);
  }
  :where(.pv) :global(.switch::after) {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    width: 16px;
    height: 16px;
    border-radius: 999px;
    background: var(--c-bg);
    transition: transform var(--dur-short) var(--ease-out);
  }
  :where(.pv) :global(.switch[aria-checked='true']) {
    background: var(--c-primary-solid);
  }
  :where(.pv) :global(.switch[aria-checked='true']::after) {
    transform: translateX(16px);
    background: var(--c-primary-fg);
  }

  /* svg paint classes, used by Art.svelte and the charts */
  :where(.pv) :global(.f-bg) { fill: var(--c-bg); }
  :where(.pv) :global(.f-surface) { fill: var(--c-surface); }
  :where(.pv) :global(.f-raised) { fill: var(--c-raised); }
  :where(.pv) :global(.f-fg) { fill: var(--c-fg); }
  :where(.pv) :global(.f-muted) { fill: var(--c-muted); }
  :where(.pv) :global(.f-border) { fill: var(--c-border); }
  :where(.pv) :global(.f-border-strong) { fill: var(--c-border-strong); }
  :where(.pv) :global(.f-p) { fill: var(--c-primary); }
  :where(.pv) :global(.f-ps) { fill: var(--c-primary-solid); }
  :where(.pv) :global(.f-ph) { fill: var(--c-primary-hover); }
  :where(.pv) :global(.f-s) { fill: var(--c-secondary); }
  :where(.pv) :global(.f-ss) { fill: var(--c-secondary-solid); }
  :where(.pv) :global(.f-a) { fill: var(--c-accent); }
  :where(.pv) :global(.f-as) { fill: var(--c-accent-solid); }
  :where(.pv) :global(.s-fg) { stroke: var(--c-fg); }
  :where(.pv) :global(.s-border) { stroke: var(--c-border); }
  :where(.pv) :global(.s-border-strong) { stroke: var(--c-border-strong); }
  :where(.pv) :global(.s-p) { stroke: var(--c-primary); }
  :where(.pv) :global(.s-s) { stroke: var(--c-secondary); }
  :where(.pv) :global(.s-a) { stroke: var(--c-accent); }
  :where(.pv) :global(.s-bg) { stroke: var(--c-bg); }
</style>
