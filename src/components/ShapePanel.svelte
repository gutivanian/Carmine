<script lang="ts">
  import Lock from '@lucide/svelte/icons/lock';
  import LockOpen from '@lucide/svelte/icons/lock-open';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import {
    DEFAULT_SHAPE,
    sameShape,
    SHAPE_LIMITS,
    SHAPE_PRESETS,
    shadowCss,
    type Shadow,
    type ShapeInput,
  } from '../../shared/shape.ts';
  import { studio } from '../lib/studio.svelte.ts';
  import Segmented from './Segmented.svelte';

  const s = $derived(studio.shape);
  const isDefault = $derived(sameShape(s, DEFAULT_SHAPE));
  const small = $derived(s.pill ? '999px' : `${Math.round((8 * s.radius) / 14)}px`);

  type Slider = { key: 'radius' | 'density' | 'border'; label: string; step: number; show: (v: number) => string };
  const SLIDERS: Slider[] = [
    { key: 'radius', label: 'Radius', step: 1, show: (v) => `${v}px` },
    { key: 'density', label: 'Density', step: 0.05, show: (v) => `${Math.round(v * 100)}%` },
    { key: 'border', label: 'Border', step: 1, show: (v) => `${v}px` },
  ];

  function slide(key: Slider['key'], raw: string) {
    const v = Number(raw);
    studio.setShape({ [key]: key === 'density' ? Math.round(v * 20) / 20 : v } as Partial<ShapeInput>);
  }
</script>

<section class="shape" aria-labelledby="h-shape">
  <div class="head">
    <h2 id="h-shape">Shape</h2>
    <button
      type="button"
      class="act"
      class:on={studio.shapeLocked}
      aria-pressed={studio.shapeLocked}
      title={studio.shapeLocked ? 'Unlock — Mix will change the shape' : 'Lock — Mix keeps the shape'}
      onclick={() => (studio.shapeLocked = !studio.shapeLocked)}
    >
      {#if studio.shapeLocked}<Lock size={13} strokeWidth={2} />{:else}<LockOpen size={13} strokeWidth={2} />{/if}
      <span>{studio.shapeLocked ? 'Locked' : 'Lock'}</span>
    </button>
    <button type="button" class="act" title="Reset shape" disabled={isDefault} onclick={() => studio.setShapePreset('soft')}>
      <RotateCcw size={13} strokeWidth={2} /><span class="sr-only">Reset shape</span>
    </button>
  </div>

  <div class="specimen" aria-hidden="true">
    <div
      class="sp-card"
      style:border-radius="{s.radius}px"
      style:border-width="{s.border}px"
      style:box-shadow={shadowCss(s.shadow)}
      style:padding="{Math.round(14 * s.density)}px"
      style:gap="{Math.round(8 * s.density)}px"
    >
      <span class="sp-line"></span>
      <span class="sp-row">
        <span class="sp-btn" style:border-radius={small} style:height="{Math.round(28 * s.density)}px"></span>
        <span class="sp-badge" style:border-radius={s.pill ? '999px' : `${Math.round((6 * s.radius) / 14)}px`}></span>
      </span>
    </div>
  </div>

  <label class="row">
    <span>Preset</span>
    <select value={studio.shapePreset?.id ?? ''} onchange={(e) => studio.setShapePreset(e.currentTarget.value)}>
      {#if !studio.shapePreset}<option value="" disabled>Custom</option>{/if}
      {#each SHAPE_PRESETS as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
    </select>
  </label>

  <div class="row">
    <span>Elevation</span>
    <Segmented
      label="Elevation"
      value={s.shadow}
      onchange={(v: Shadow) => studio.commitShape({ shadow: v })}
      options={[
        { value: 'none', label: 'Flat' },
        { value: 'soft', label: 'Soft' },
        { value: 'lifted', label: 'Lifted' },
        { value: 'hard', label: 'Hard' },
      ]}
      stretch
    />
  </div>

  <label class="check">
    <input type="checkbox" checked={s.pill} onchange={(e) => studio.commitShape({ pill: e.currentTarget.checked })} />
    <span>Pill controls</span>
  </label>

  {#each SLIDERS as sl (sl.key)}
    <label class="slider">
      <span>{sl.label} <output>{sl.show(s[sl.key])}</output></span>
      <input
        type="range"
        min={SHAPE_LIMITS[sl.key][0]}
        max={SHAPE_LIMITS[sl.key][1]}
        step={sl.step}
        value={s[sl.key]}
        onpointerdown={() => studio.beginEdit()}
        onkeydown={() => studio.beginEdit()}
        oninput={(e) => slide(sl.key, e.currentTarget.value)}
        onchange={() => studio.endEdit()}
      />
    </label>
  {/each}
</section>

<style>
  .shape {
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
    /* shadowCss reads the preview's colour tokens; point them at the chrome's */
    --c-fg: var(--ui-ink);
    --c-primary: var(--ui-carmine);
    display: grid;
    place-items: center;
    padding: 18px 12px;
    border-radius: var(--radius-md);
    background: var(--ui-paper-2);
  }
  .sp-card {
    display: grid;
    width: min(100%, 200px);
    border: 0 solid var(--ui-rule-strong);
    background: var(--ui-paper);
    transition: all var(--dur-short) var(--ease-out);
  }
  .sp-line {
    height: 8px;
    width: 70%;
    border-radius: 4px;
    background: var(--ui-paper-3);
  }
  .sp-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .sp-btn {
    width: 72px;
    background: var(--ui-carmine);
  }
  .sp-badge {
    width: 40px;
    height: 16px;
    background: var(--ui-carmine-soft);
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
  .check {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: var(--text-xs);
    font-weight: 600;
  }
  .check input {
    accent-color: var(--ui-ink);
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
</style>
