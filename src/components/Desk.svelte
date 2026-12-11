<script lang="ts">
  import Globe from '@lucide/svelte/icons/globe';
  import ImageUp from '@lucide/svelte/icons/image-up';
  import Library from '@lucide/svelte/icons/library';
  import { importImage } from '../lib/import.ts';
  import PanelRightClose from '@lucide/svelte/icons/panel-right-close';
  import { HARMONIES, type HarmonyChoice, type RoleKey, type SchemeName } from '../../shared/palette.ts';
  import { studio } from '../lib/studio.svelte.ts';
  import Balance from './Balance.svelte';
  import Chip from './Chip.svelte';
  import DataColors from './DataColors.svelte';
  import Legibility from './Legibility.svelte';
  import Segmented from './Segmented.svelte';
  import TypePanel from './TypePanel.svelte';
  import ShapePanel from './ShapePanel.svelte';
  import MotionPanel from './MotionPanel.svelte';

  let { onlibrary, onsite }: { onlibrary: () => void; onsite: () => void } = $props();

  const toggle = (r: RoleKey) => (studio.activeChip = studio.activeChip === r ? null : r);

  const FIVE: [RoleKey, string][] = [
    ['background', 'Background'],
    ['text', 'Text'],
    ['primary', 'Primary'],
    ['secondary', 'Secondary'],
    ['accent', 'Accent'],
  ];
  const STATUS: [RoleKey, string][] = [
    ['success', 'Success'],
    ['warning', 'Warning'],
    ['error', 'Error'],
    ['info', 'Info'],
  ];
  const SETS: { value: SchemeName; label: string; hint: string }[] = [
    { value: 'single', label: 'Single', hint: 'You set primary. Background, text, secondary and accent are mixed from it.' },
    { value: 'pair', label: 'Pair', hint: 'You set background, text, primary and accent. Secondary is mixed from primary.' },
    { value: 'trio', label: 'Trio', hint: 'You set all five pigments yourself.' },
    { value: 'full', label: 'Full', hint: 'All five, plus success, warning, error and info for alerts and badges.' },
  ];
  const setHint = $derived(SETS.find((s) => s.value === studio.schemeName)?.hint ?? 'A custom mix of pigments you set by hand.');
  const mixHint = $derived(
    studio.mixable.length === 0
      ? studio.flags.single
        ? 'Primary is locked, and in Single everything else follows it — unlock primary or pick Pair to mix.'
        : 'Every pigment you set is locked. Unlock one to mix.'
      : studio.lockedCount
        ? `Mix changes ${studio.mixable.length} pigment${studio.mixable.length > 1 ? 's' : ''}; ${studio.lockedCount} locked stay${studio.lockedCount > 1 ? '' : 's'} put.`
        : 'Mix (top bar, or Space) changes every pigment you set. Lock the ones you want to keep.',
  );
  const RULES: Record<HarmonyChoice, string> = {
    auto: 'Surprise me',
    analogous: 'Neighbours (analogous)',
    complementary: 'Opposites (complementary)',
    split: 'Split opposites',
    triadic: 'Triangle (triadic)',
    monochrome: 'One hue (monochrome)',
  };
</script>

<div class="desk">
  <section aria-labelledby="h-pigments">
    <div class="head">
      <h2 id="h-pigments">Pigments</h2>
      {#if studio.split}
        <Segmented
          label="Which theme you're editing"
          value={studio.scheme}
          onchange={(s) => studio.setEditing(s)}
          options={[
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]}
        />
      {:else}
        <span class="aside">{studio.scheme} theme</span>
      {/if}
      <button type="button" class="hide" title="Hide pigments (P)" onclick={() => studio.setDesk(false)}>
        <PanelRightClose size={17} strokeWidth={1.75} /><span class="sr-only">Hide pigments</span>
      </button>
    </div>

    <Segmented
      label="How many pigments you set by hand"
      value={studio.schemeName ?? 'trio'}
      onchange={(s) => studio.setScheme(s)}
      options={SETS}
      stretch
    />
    <p class="set-hint">{setHint} Hatched chips follow primary.</p>

    <div class="chips">
      {#each FIVE as [role, label] (role)}
        <Chip {role} {label} open={studio.activeChip === role} ontoggle={() => toggle(role)} />
      {/each}
    </div>
    {#if studio.flags.status}
      <div class="status">
        {#each STATUS as [role, label] (role)}
          <Chip {role} {label} compact open={studio.activeChip === role} ontoggle={() => toggle(role)} />
        {/each}
      </div>
    {/if}
  </section>

  <section class="mix" aria-label="Mix">
    <div class="mix-head">
      <h2>Mixing</h2>
      <span class="mix-acts">
        <label class="btn" title="Mix a palette from an image (or drop one on the page)">
          <ImageUp strokeWidth={1.75} />Image
          <input
            class="sr-only"
            type="file"
            accept="image/*"
            onchange={(e) => {
              const f = e.currentTarget.files?.[0];
              if (f) importImage(f);
              e.currentTarget.value = '';
            }}
          />
        </label>
        <button type="button" class="btn" title="Mix from a website's colours and fonts" onclick={onsite}><Globe strokeWidth={1.75} />Site</button>
        <button type="button" class="btn" onclick={onlibrary}><Library strokeWidth={1.75} />Library</button>
      </span>
    </div>
    <p class="mix-hint" class:stuck={studio.mixable.length === 0}>{mixHint}</p>
    <label class="rule">
      <span>Mixing rule</span>
      <select value={studio.harmonyChoice} onchange={(e) => studio.setHarmony(e.currentTarget.value as HarmonyChoice)}>
        {#each ['auto', ...HARMONIES] as const as h (h)}<option value={h}>{RULES[h]}</option>{/each}
      </select>
    </label>
    {#if studio.harmonyChoice === 'auto'}<p class="note">Last mix used {RULES[studio.harmony].toLowerCase()}. Locked pigments stay put.</p>{/if}
    {#if studio.flags.single}
      <label class="tint">
        <span>Neutral tint <output>{Math.round(studio.tint * 1000)}</output></span>
        <input
          type="range"
          min="0"
          max="30"
          step="1"
          value={Math.round(studio.tint * 1000)}
          onpointerdown={() => studio.beginEdit()}
          onkeydown={() => studio.beginEdit()}
          oninput={(e) => studio.setTint(Number(e.currentTarget.value) / 1000)}
          onchange={() => studio.endEdit()}
        />
      </label>
    {/if}
  </section>

  <TypePanel />
  <ShapePanel />
  <MotionPanel />
  <Legibility />
  <DataColors />
  <Balance />
</div>

<style>
  .desk {
    display: grid;
    align-content: start;
  }
  .desk > :global(section) {
    padding: var(--space-md);
    border-bottom: 1px solid var(--ui-rule);
  }
  .desk :global(h2) {
    margin: 0;
    font-family: var(--font-mark);
    font-size: 1.125rem;
    font-weight: 600;
    letter-spacing: -0.015em;
  }
  .head {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    margin-bottom: var(--space-sm);
  }
  .aside {
    margin-left: auto;
    font-size: var(--text-xs);
    color: var(--ui-muted);
  }
  .head > :global([role='radiogroup']) {
    margin-left: auto;
  }
  .hide {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    padding: 0;
    border: 0;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--ui-muted);
  }
  .hide:hover {
    background: var(--ui-paper-3);
    color: var(--ui-ink);
  }
  @media (max-width: 960px) {
    .hide {
      display: none;
    }
  }
  .set-hint {
    margin: 8px 0 0;
    font-size: var(--text-xs);
    color: var(--ui-muted);
    line-height: 1.45;
  }
  .mix-hint {
    margin: -2px 0 0;
    font-size: var(--text-xs);
    color: var(--ui-muted);
  }
  .mix-hint.stuck {
    color: var(--ui-warn);
  }
  .chips {
    display: grid;
    gap: 8px;
    margin-top: var(--space-sm);
  }
  .status {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-top: 8px;
  }

  .mix {
    display: grid;
    gap: 10px;
  }
  .mix-acts {
    display: flex;
    gap: 6px;
  }
  .mix-acts label {
    cursor: pointer;
  }
  .mix-acts label:focus-within {
    outline: 2px solid var(--ui-focus);
    outline-offset: 2px;
  }
  .mix-head {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    justify-content: space-between;
    align-items: center;
  }
  .rule {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 10px;
    font-size: var(--text-xs);
    font-weight: 600;
  }
  .rule select {
    height: 32px;
    padding: 0 8px;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-sm);
    background: var(--ui-paper);
    font-size: var(--text-xs);
    min-width: 0;
  }
  .note {
    margin: -4px 0 0;
    font-size: var(--text-2xs);
    color: var(--ui-muted);
  }
  .tint {
    display: grid;
    gap: 4px;
    font-size: var(--text-xs);
    font-weight: 600;
  }
  .tint span {
    display: flex;
    justify-content: space-between;
  }
  .tint output {
    font-family: var(--font-mono);
    font-weight: 400;
    color: var(--ui-muted);
  }
  .tint input {
    width: 100%;
    accent-color: var(--ui-ink);
  }
</style>
