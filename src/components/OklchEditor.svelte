<script lang="ts">
  import { apcaLc, hexToOklch, isHex, normalizeHex, oklchToHex, toGamut, wcagRatio } from '../../shared/color.ts';
  import type { RoleKey } from '../../shared/palette.ts';
  import { studio } from '../lib/studio.svelte.ts';

  let { role }: { role: RoleKey } = $props();

  const value = $derived(studio.roles[role]);

  // Slider positions are kept locally while dragging: rounding through hex would make them twitch.
  let l = $state(0);
  let c = $state(0);
  let h = $state(0);
  let dragging = false;
  $effect(() => {
    const o = hexToOklch(value);
    if (dragging) return;
    l = o.l;
    c = o.c;
    if (o.c > 0.002) h = o.h;
  });

  const clipped = $derived(toGamut({ l, c, h }).c < c - 0.004);
  const stops = (f: (t: number) => string, n: number) =>
    `linear-gradient(90deg, ${Array.from({ length: n }, (_, i) => f(i / (n - 1))).join(', ')})`;
  const lTrack = $derived(stops((t) => oklchToHex({ l: t, c, h }), 9));
  const cTrack = $derived(stops((t) => oklchToHex({ l, c: t * 0.37, h }), 9));
  const hTrack = $derived(stops((t) => oklchToHex({ l, c: Math.max(c, 0.08), h: t * 360 }), 13));

  // What this colour gets measured against in the legibility report.
  const against = $derived(role === 'background' ? studio.roles.text : studio.roles.background);
  const ratio = $derived(wcagRatio(value, against));
  const lc = $derived(Math.abs(apcaLc(role === 'background' ? against : value, role === 'background' ? value : against)));

  function apply() {
    studio.beginEdit();
    studio.setRole(role, oklchToHex({ l, c, h }));
  }

  function start() {
    dragging = true;
    studio.beginEdit();
  }

  function end() {
    dragging = false;
    studio.endEdit();
  }

  let draft = $state<string | null>(null);
  const invalid = $derived(draft !== null && draft.length > 0 && !isHex(draft));

  function commitHex() {
    if (draft !== null && isHex(draft)) {
      const hex = normalizeHex(draft);
      if (hex !== value) studio.commit(() => studio.setRole(role, hex));
    }
    draft = null;
  }
</script>

<div class="editor">
  <label class="axis">
    <span class="axis-name" title="Lightness, 0 is black and 100 is white">L</span>
    <input
      type="range"
      min="0"
      max="1"
      step="0.001"
      value={l}
      style:--track={lTrack}
      onpointerdown={start}
      onkeydown={start}
      oninput={(e) => {
        l = Number(e.currentTarget.value);
        apply();
      }}
      onchange={end}
    />
    <output>{(l * 100).toFixed(1)}</output>
  </label>
  <label class="axis">
    <span class="axis-name" title="Chroma, how colourful it is">C</span>
    <input
      type="range"
      min="0"
      max="0.37"
      step="0.001"
      value={c}
      style:--track={cTrack}
      onpointerdown={start}
      onkeydown={start}
      oninput={(e) => {
        c = Number(e.currentTarget.value);
        apply();
      }}
      onchange={end}
    />
    <output>{c.toFixed(3)}</output>
  </label>
  <label class="axis">
    <span class="axis-name" title="Hue angle in degrees">H</span>
    <input
      type="range"
      min="0"
      max="360"
      step="0.5"
      value={h}
      style:--track={hTrack}
      onpointerdown={start}
      onkeydown={start}
      oninput={(e) => {
        h = Number(e.currentTarget.value);
        apply();
      }}
      onchange={end}
    />
    <output>{Math.round(h)}°</output>
  </label>

  <div class="foot">
    <label class="hex" class:invalid>
      <span aria-hidden="true">#</span>
      <span class="sr-only">Hex value</span>
      <input
        type="text"
        spellcheck="false"
        autocomplete="off"
        maxlength="7"
        value={draft ?? value.slice(1).toUpperCase()}
        aria-invalid={invalid}
        onfocus={(e) => {
          draft = value.slice(1).toUpperCase();
          e.currentTarget.select();
        }}
        oninput={(e) => (draft = e.currentTarget.value.replace('#', ''))}
        onblur={commitHex}
        onkeydown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') {
            draft = null;
            e.currentTarget.blur();
          }
        }}
      />
    </label>
    <span class="contrast">
      {role === 'background' ? 'Text on it' : 'On background'}
      <strong>{ratio.toFixed(1)}:1</strong> · Lc {Math.round(lc)}
    </span>
  </div>
  {#if clipped}
    <p class="note">Outside sRGB — screens show it at chroma {toGamut({ l, c, h }).c.toFixed(3)}.</p>
  {/if}
</div>

<style>
  .editor {
    display: grid;
    gap: 8px;
    padding: 12px 12px 10px;
    border-top: 1px solid var(--ui-rule);
    background: var(--ui-paper-2);
  }
  .axis {
    display: grid;
    grid-template-columns: 14px minmax(0, 1fr) 44px;
    align-items: center;
    gap: 10px;
  }
  .axis-name {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 500;
    color: var(--ui-muted);
  }
  output {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  input[type='range'] {
    appearance: none;
    width: 100%;
    height: 14px;
    margin: 0;
    border-radius: 999px;
    background: var(--track);
    box-shadow: inset 0 0 0 1px var(--ui-swatch-edge);
    cursor: pointer;
  }
  input[type='range']::-webkit-slider-thumb {
    appearance: none;
    width: 18px;
    height: 18px;
    border: 3px solid var(--ui-paper);
    border-radius: 999px;
    background: transparent;
    box-shadow:
      0 0 0 1px var(--ui-ink),
      var(--ui-shadow-sm);
  }
  input[type='range']::-moz-range-thumb {
    width: 12px;
    height: 12px;
    border: 3px solid var(--ui-paper);
    border-radius: 999px;
    background: transparent;
    box-shadow: 0 0 0 1px var(--ui-ink);
  }
  input[type='range']:focus-visible {
    outline: 2px solid var(--ui-focus);
    outline-offset: 3px;
  }

  .foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-top: 2px;
  }
  .hex {
    display: flex;
    align-items: center;
    width: 104px;
    height: 30px;
    padding: 0 8px;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-sm);
    background: var(--ui-paper);
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    color: var(--ui-muted);
  }
  .hex:focus-within {
    border-color: var(--ui-ink);
  }
  .hex.invalid {
    border-color: var(--ui-bad);
  }
  .hex input {
    width: 100%;
    min-width: 0;
    border: 0;
    padding: 0 0 0 2px;
    background: transparent;
    color: var(--ui-ink);
    text-transform: uppercase;
  }
  .hex input:focus {
    outline: none;
  }
  .contrast {
    font-size: var(--text-xs);
    color: var(--ui-muted);
    white-space: nowrap;
  }
  .contrast strong {
    color: var(--ui-ink);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .note {
    margin: 0;
    font-size: var(--text-2xs);
    color: var(--ui-warn);
  }
</style>
