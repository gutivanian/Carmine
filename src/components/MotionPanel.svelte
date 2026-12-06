<script lang="ts">
  import Lock from '@lucide/svelte/icons/lock';
  import LockOpen from '@lucide/svelte/icons/lock-open';
  import Play from '@lucide/svelte/icons/play';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import { DEFAULT_MOTION, durations, EASINGS, easingCss, MOTION_LIMITS, MOTION_PRESETS, sameMotion, type Easing } from '../../shared/motion.ts';
  import { untrack } from 'svelte';
  import { studio } from '../lib/studio.svelte.ts';

  const m = $derived(studio.motion);
  const d = $derived(durations(m));
  const isDefault = $derived(sameMotion(m, DEFAULT_MOTION));

  // The specimen flips between two states; every change of motion plays it once.
  let on = $state(false);
  const play = () => (on = !on);
  let first = true;
  $effect(() => {
    void m.duration;
    void m.easing;
    if (first) return void (first = false);
    untrack(play);
  });
</script>

<section class="motion" aria-labelledby="h-motion">
  <div class="head">
    <h2 id="h-motion">Motion</h2>
    <button
      type="button"
      class="act"
      class:on={studio.motionLocked}
      aria-pressed={studio.motionLocked}
      title={studio.motionLocked ? 'Unlock — Mix will change the motion' : 'Lock — Mix keeps the motion'}
      onclick={() => (studio.motionLocked = !studio.motionLocked)}
    >
      {#if studio.motionLocked}<Lock size={13} strokeWidth={2} />{:else}<LockOpen size={13} strokeWidth={2} />{/if}
      <span>{studio.motionLocked ? 'Locked' : 'Lock'}</span>
    </button>
    <button type="button" class="act" title="Reset motion" disabled={isDefault} onclick={() => studio.setMotionPreset('standard')}>
      <RotateCcw size={13} strokeWidth={2} /><span class="sr-only">Reset motion</span>
    </button>
  </div>

  <button
    type="button"
    class="specimen"
    class:on
    title="Play"
    style:--sp-dur="{d.base}ms"
    style:--sp-fast="{d.fast}ms"
    style:--sp-slow="{d.slow}ms"
    style:--sp-ease={easingCss(m.easing)}
    onclick={play}
  >
    <span class="sp-track"><span class="sp-dot"></span></span>
    <span class="sp-row">
      <span class="sp-switch"><span></span></span>
      <span class="sp-card"></span>
    </span>
    <span class="sp-play"><Play size={12} strokeWidth={2} /><span class="sr-only">Play</span></span>
  </button>

  <label class="row">
    <span>Preset</span>
    <select value={studio.motionPreset?.id ?? ''} onchange={(e) => studio.setMotionPreset(e.currentTarget.value)}>
      {#if !studio.motionPreset}<option value="" disabled>Custom</option>{/if}
      {#each MOTION_PRESETS as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
    </select>
  </label>

  <label class="row">
    <span>Easing</span>
    <select value={m.easing} onchange={(e) => studio.commitMotion({ easing: e.currentTarget.value as Easing })}>
      {#each EASINGS as e (e.id)}<option value={e.id}>{e.name}</option>{/each}
    </select>
  </label>

  <label class="slider">
    <span>Duration <output>{m.duration ? `${d.fast} / ${d.base} / ${d.slow} ms` : 'Still'}</output></span>
    <input
      type="range"
      min={MOTION_LIMITS.duration[0]}
      max={MOTION_LIMITS.duration[1]}
      step={10}
      value={m.duration}
      onpointerdown={() => studio.beginEdit()}
      onkeydown={() => studio.beginEdit()}
      oninput={(e) => studio.setMotion({ duration: Number(e.currentTarget.value) })}
      onchange={() => studio.endEdit()}
    />
  </label>
</section>

<style>
  .motion {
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
    position: relative;
    display: grid;
    gap: 12px;
    padding: 16px 14px;
    border: 0;
    border-radius: var(--radius-md);
    background: var(--ui-paper-2);
    text-align: left;
    cursor: pointer;
  }
  .sp-track {
    position: relative;
    height: 14px;
    border-radius: 999px;
    background: var(--ui-paper-3);
  }
  .sp-dot {
    position: absolute;
    top: 0;
    left: 0;
    width: 14px;
    height: 14px;
    border-radius: 999px;
    background: var(--ui-carmine);
    transition: left var(--sp-slow) var(--sp-ease);
  }
  .on .sp-dot {
    left: calc(100% - 14px);
  }
  .sp-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .sp-switch {
    position: relative;
    width: 32px;
    height: 18px;
    border-radius: 999px;
    background: var(--ui-rule-strong);
    transition: background-color var(--sp-fast) var(--sp-ease);
  }
  .sp-switch span {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 14px;
    height: 14px;
    border-radius: 999px;
    background: var(--ui-paper);
    transition: transform var(--sp-fast) var(--sp-ease);
  }
  .on .sp-switch {
    background: var(--ui-carmine);
  }
  .on .sp-switch span {
    transform: translateX(14px);
  }
  .sp-card {
    width: 64px;
    height: 22px;
    border-radius: 6px;
    background: var(--ui-paper);
    box-shadow: var(--ui-shadow);
    opacity: 0.25;
    transform: translateY(6px) scale(0.92);
    transition:
      opacity var(--sp-dur) var(--sp-ease),
      transform var(--sp-dur) var(--sp-ease);
  }
  .on .sp-card {
    opacity: 1;
    transform: none;
  }
  .sp-play {
    position: absolute;
    right: 10px;
    bottom: 10px;
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 999px;
    background: var(--ui-paper);
    color: var(--ui-muted);
  }
  .specimen:hover .sp-play {
    color: var(--ui-ink);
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
