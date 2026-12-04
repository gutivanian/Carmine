<script lang="ts">
  import Lock from '@lucide/svelte/icons/lock';
  import LockOpen from '@lucide/svelte/icons/lock-open';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import {
    DEFAULT_TYPE,
    fontById,
    fontStack,
    headingWeight,
    LIMITS,
    PAIRINGS,
    RATIOS,
    sameType,
    scale,
    suggestBodies,
    type FontRole,
    type TypeInput,
  } from '../../shared/type.ts';
  import { checkType, gstaticDir, weightGrade, type Grade } from '../../shared/typecheck.ts';
  import { ensureFontName, nameFamily } from '../lib/fonts.ts';
  import { studio } from '../lib/studio.svelte.ts';
  import FontPicker from './FontPicker.svelte';

  const ROLES: [FontRole, string][] = [
    ['display', 'Headings'],
    ['body', 'Body'],
    ['mono', 'Code'],
  ];

  const t = $derived(studio.type);
  const ramp = $derived(scale(t));
  const display = $derived(fontById(t.display));
  const fixedWeight = $derived(display.weights[0] === display.weights[1]);
  const isDefault = $derived(sameType(t, DEFAULT_TYPE));
  const ideas = $derived(suggestBodies(t.display).map(fontById));

  $effect(() => {
    for (const f of ideas) ensureFontName(f);
  });

  const checks = $derived(checkType(t));

  // What the three families actually cost, from Resource Timing (gstatic sends Timing-Allow-Origin).
  let kb = $state<number | null>(null);
  $effect(() => {
    const dirs = new Set([t.display, t.body, t.mono].map((id) => gstaticDir(fontById(id).family)));
    const measure = () => {
      let bytes = 0;
      for (const e of performance.getEntriesByType('resource') as PerformanceResourceTiming[]) {
        const m = /^https:\/\/fonts\.gstatic\.com\/s\/([^/]+)\//.exec(e.name);
        if (m && dirs.has(m[1])) bytes += e.encodedBodySize || e.transferSize;
      }
      kb = bytes ? Math.round(bytes / 1024) : null;
    };
    // Fonts arrive after their stylesheets, and only once text uses them: measure now and again
    // whenever another font file finishes.
    measure();
    const observer = new PerformanceObserver((list) => {
      if (list.getEntries().some((e) => e.name.startsWith('https://fonts.gstatic.com/s/'))) measure();
    });
    observer.observe({ type: 'resource' });
    return () => observer.disconnect();
  });
  const GRADE_LABEL: Record<Grade, string> = { pass: 'OK', warn: 'Check', fail: 'Fix' };

  type Slider = { key: 'base' | 'weight' | 'leading' | 'track'; label: string; step: number; show: (v: number) => string };
  const SLIDERS: Slider[] = [
    { key: 'base', label: 'Size', step: 1, show: (v) => `${v}px` },
    { key: 'weight', label: 'Weight', step: 50, show: (v) => String(v) },
    { key: 'track', label: 'Tracking', step: 5, show: (v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${(Math.abs(v) / 1000).toFixed(3)}em` },
    { key: 'leading', label: 'Leading', step: 0.05, show: (v) => v.toFixed(2) },
  ];

  function slide(key: Slider['key'], raw: string) {
    const v = Number(raw);
    studio.setType({ [key]: key === 'leading' ? Math.round(v * 100) / 100 : v } as Partial<TypeInput>);
  }
</script>

<section class="type" aria-labelledby="h-type">
  <div class="head">
    <h2 id="h-type">Type</h2>
    <button
      type="button"
      class="act"
      class:on={studio.typeLocked}
      aria-pressed={studio.typeLocked}
      title={studio.typeLocked ? 'Unlock — Mix will change the fonts' : 'Lock — Mix keeps the fonts'}
      onclick={() => (studio.typeLocked = !studio.typeLocked)}
    >
      {#if studio.typeLocked}<Lock size={13} strokeWidth={2} />{:else}<LockOpen size={13} strokeWidth={2} />{/if}
      <span>{studio.typeLocked ? 'Locked' : 'Lock'}</span>
    </button>
    <button type="button" class="act" title="Reset type" disabled={isDefault} onclick={() => studio.resetType()}>
      <RotateCcw size={13} strokeWidth={2} /><span class="sr-only">Reset type</span>
    </button>
  </div>

  <div class="specimen" aria-hidden="true">
    <span class="sp-head" style:font-family={fontStack(display)} style:font-weight={headingWeight(t)}>Ag</span>
    <span class="sp-body" style:font-family={fontStack(fontById(t.body))}>{fontById(t.body).family}</span>
    <span class="sp-mono" style:font-family={fontStack(fontById(t.mono))}>{fontById(t.mono).family}</span>
  </div>

  <label class="row">
    <span>Pairing</span>
    <select value={studio.pairing?.id ?? ''} onchange={(e) => studio.setPairing(e.currentTarget.value)}>
      {#if !studio.pairing}<option value="" disabled>Custom</option>{/if}
      {#each PAIRINGS as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
    </select>
  </label>

  {#each ROLES as [role, label] (role)}
    <FontPicker {role} {label} />
    {#if role === 'display'}
      <div class="ideas" role="group" aria-label="Body fonts that pair with {display.family}">
        <span>Pairs with</span>
        <div>
          {#each ideas as f (f.id)}
            <button
              type="button"
              aria-pressed={t.body === f.id}
              style:font-family="'{nameFamily(f)}', {fontStack(f)}"
              onclick={() => studio.setFont('body', f.id)}>{f.family}</button
            >
          {/each}
        </div>
      </div>
    {/if}
  {/each}

  <label class="row">
    <span>Scale</span>
    <select value={t.ratio} onchange={(e) => studio.setRatio(Number(e.currentTarget.value))}>
      {#each RATIOS as r (r.value)}<option value={r.value}>{r.value} · {r.label}</option>{/each}
    </select>
  </label>

  <ol class="ramp" aria-label="Type scale in px">
    {#each ramp as s (s.name)}<li class:base={s.name === 'base'}>{Math.round(s.px)}</li>{/each}
  </ol>

  {#each SLIDERS as s (s.key)}
    {@const value = s.key === 'weight' ? headingWeight(t) : t[s.key]}
    {@const off = s.key === 'weight' && fixedWeight}
    <label class="slider" class:off>
      <span>{s.label} <output>{s.show(value)}</output></span>
      <input
        type="range"
        min={LIMITS[s.key][0]}
        max={LIMITS[s.key][1]}
        step={s.step}
        value={s.key === 'weight' ? t.weight : value}
        disabled={off}
        title={off ? `${display.family} comes in one weight` : undefined}
        onpointerdown={() => studio.beginEdit()}
        onkeydown={() => studio.beginEdit()}
        oninput={(e) => slide(s.key, e.currentTarget.value)}
        onchange={() => studio.endEdit()}
      />
    </label>
  {/each}

  <ul class="checks" aria-label="Type checks">
    {#each checks as c (c.id)}
      <li class={c.grade}>
        <span>{c.label}</span><output>{c.value}</output><b>{GRADE_LABEL[c.grade]}</b>
      </li>
    {/each}
    <li class={kb === null ? 'pending' : weightGrade(kb)} data-check="weight">
      <span>Font download</span><output>{kb === null ? '…' : `${kb} KB`}</output><b>{kb === null ? '' : GRADE_LABEL[weightGrade(kb)]}</b>
    </li>
  </ul>
</section>

<style>
  .type {
    display: grid;
    gap: 10px;
  }
  .head {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .head h2 {
    margin-right: auto;
  }
  .act {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 26px;
    padding: 0 8px;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-pill);
    background: var(--ui-paper);
    color: var(--ui-muted);
    font-size: var(--text-2xs);
    font-weight: 600;
  }
  .act:hover:not(:disabled) {
    border-color: var(--ui-rule-strong);
    color: var(--ui-ink);
  }
  .act:disabled {
    opacity: 0.4;
  }
  .act.on {
    border-color: var(--ui-ink);
    background: var(--ui-ink);
    color: var(--ui-on-ink);
  }

  .specimen {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-rows: auto auto;
    column-gap: 12px;
    align-items: center;
    padding: 10px 12px;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-md);
    background: var(--ui-paper-2);
  }
  .sp-head {
    grid-row: span 2;
    font-size: 2.25rem;
    line-height: 1;
    letter-spacing: -0.02em;
  }
  .sp-body,
  .sp-mono {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .sp-body {
    font-size: var(--text-sm);
  }
  .sp-mono {
    font-size: var(--text-2xs);
    color: var(--ui-muted);
  }

  .ideas {
    display: grid;
    grid-template-columns: 76px minmax(0, 1fr);
    align-items: start;
    gap: 10px;
    margin-top: -4px;
  }
  .ideas > span {
    padding-top: 5px;
    font-size: var(--text-2xs);
    color: var(--ui-muted);
  }
  .ideas > div {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .ideas button {
    height: 26px;
    padding: 0 9px;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-pill);
    background: var(--ui-paper);
    color: var(--ui-ink);
    font-size: var(--text-xs);
  }
  .ideas button:hover {
    border-color: var(--ui-rule-strong);
  }
  .ideas button[aria-pressed='true'] {
    border-color: var(--ui-ink);
    box-shadow: inset 0 0 0 1px var(--ui-ink);
  }
  .row {
    display: grid;
    grid-template-columns: 76px minmax(0, 1fr);
    align-items: center;
    gap: 10px;
    font-size: var(--text-xs);
    font-weight: 600;
  }
  .row select {
    height: 32px;
    min-width: 0;
    padding: 0 8px;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-sm);
    background: var(--ui-paper);
    font-size: var(--text-xs);
  }

  .ramp {
    display: flex;
    justify-content: space-between;
    margin: 0;
    padding: 0;
    list-style: none;
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--ui-muted);
  }
  .ramp .base {
    color: var(--ui-ink);
    font-weight: 600;
  }

  .checks {
    display: grid;
    gap: 2px;
    margin: 4px 0 0;
    padding: 8px 0 0;
    border-top: 1px solid var(--ui-rule);
    list-style: none;
    font-size: var(--text-xs);
  }
  .checks li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto 44px;
    align-items: center;
    gap: 8px;
    min-height: 24px;
  }
  .checks output {
    font-family: var(--font-mono);
    font-size: var(--text-2xs);
    color: var(--ui-muted);
  }
  .checks b {
    justify-self: end;
    padding: 1px 7px;
    border-radius: var(--radius-pill);
    font-size: var(--text-2xs);
  }
  .checks .pass b {
    background: var(--ui-ok-soft);
    color: var(--ui-ok);
  }
  .checks .warn b {
    background: color-mix(in oklch, var(--ui-warn) 14%, var(--ui-paper));
    color: var(--ui-warn);
  }
  .checks .fail b {
    background: var(--ui-bad-soft);
    color: var(--ui-bad);
  }
  .slider {
    display: grid;
    gap: 4px;
    font-size: var(--text-xs);
    font-weight: 600;
  }
  .slider span {
    display: flex;
    justify-content: space-between;
  }
  .slider output {
    font-family: var(--font-mono);
    font-weight: 400;
    color: var(--ui-muted);
  }
  .slider input {
    width: 100%;
    accent-color: var(--ui-ink);
  }
  .slider.off {
    opacity: 0.45;
  }
</style>
