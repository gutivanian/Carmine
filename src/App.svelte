<script lang="ts">
  import Check from '@lucide/svelte/icons/check';
  import Columns2 from '@lucide/svelte/icons/columns-2';
  import Copy from '@lucide/svelte/icons/copy';
  import Eye from '@lucide/svelte/icons/eye';
  import Globe from '@lucide/svelte/icons/globe';
  import ImageUp from '@lucide/svelte/icons/image-up';
  import GitCompare from '@lucide/svelte/icons/git-compare';
  import LayoutTemplate from '@lucide/svelte/icons/layout-template';
  import MonitorSmartphone from '@lucide/svelte/icons/monitor-smartphone';
  import Moon from '@lucide/svelte/icons/moon';
  import Palette from '@lucide/svelte/icons/palette';
  import Redo2 from '@lucide/svelte/icons/redo-2';
  import ShuffleIcon from '@lucide/svelte/icons/shuffle';
  import Undo2 from '@lucide/svelte/icons/undo-2';
  import Sun from '@lucide/svelte/icons/sun';
  import { onMount } from 'svelte';
  import { toPrompt } from '../shared/export.ts';
  import Desk from './components/Desk.svelte';
  import MiniDesk from './components/MiniDesk.svelte';
  import Pick from './components/Pick.svelte';
  import ExportDialog from './components/ExportDialog.svelte';
  import LibraryDialog from './components/LibraryDialog.svelte';
  import SiteDialog from './components/SiteDialog.svelte';
  import Segmented from './components/Segmented.svelte';
  import Toasts from './components/Toasts.svelte';
  import { copyText } from './lib/clipboard.ts';
  import { importImage } from './lib/import.ts';
  import { DEVICES, studio, TEMPLATES, VISIONS, type Device, type Template, type Vision } from './lib/studio.svelte.ts';
  import { toasts } from './lib/toast.svelte.ts';
  import Preview from './preview/Preview.svelte';

  let exportOpen = $state(false);
  let libraryOpen = $state(false);
  let siteOpen = $state(false);
  let sheetOpen = $state(false);
  let copied = $state(false);
  let copiedTimer: ReturnType<typeof setTimeout>;

  type ViewMode = 'light' | 'dark' | 'split';

  // Device frames: render the page at the real width, scaled down if the window is narrower.
  const deviceWidth = $derived(DEVICES.find((d) => d.id === studio.device)?.width ?? null);
  // Comparing puts two pages side by side, each at the device width.
  const frameWidth = $derived(deviceWidth && studio.compare ? deviceWidth * 2 + 2 : deviceWidth);
  let availWidth = $state(0);
  let frameHeight = $state(0);
  const scale = $derived(frameWidth && availWidth ? Math.min(1, availWidth / frameWidth) : 1);
  const view = $derived<ViewMode>(studio.split ? 'split' : studio.scheme);

  onMount(() => {
    studio.loadSaved();
  });

  // The hash always holds the full state, so any palette can be shared or bookmarked.
  $effect(() => {
    history.replaceState(null, '', `${location.pathname}#${studio.hash}`);
  });

  function setViewMode(v: ViewMode) {
    if (v === 'split') {
      studio.endCompare();
      studio.split = true;
    }
    else studio.setView(v);
  }

  function toggleCompare() {
    if (studio.compare) studio.endCompare();
    else studio.pinCompare();
  }

  async function copyPrompt() {
    if (!(await copyText(toPrompt(studio.palette, studio.type, studio.shape, studio.motion)))) {
      toasts.show('Copy failed — your browser blocked clipboard access. Use Export instead.', { tone: 'error' });
      return;
    }
    copied = true;
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => (copied = false), 1800);
  }

  // Drop an image anywhere to mix a palette from it.
  let dropping = $state(false);
  const hasFile = (e: DragEvent) => [...(e.dataTransfer?.types ?? [])].includes('Files');
  function ondragover(e: DragEvent) {
    if (!hasFile(e)) return;
    e.preventDefault();
    dropping = true;
  }
  function ondragleave(e: DragEvent) {
    if (!e.relatedTarget) dropping = false;
  }
  function ondrop(e: DragEvent) {
    if (!hasFile(e)) return;
    e.preventDefault();
    dropping = false;
    const file = e.dataTransfer?.files[0];
    if (file) importImage(file);
  }

  let swallowSpaceUp = false;
  // The control most recently focused by a pointer. :focus-visible can't tell us this at
  // keydown time, because Chrome flips it on as soon as a key is pressed.
  let mouseFocused: Element | null = null;
  function onpointerdown(e: PointerEvent) {
    mouseFocused = (e.target as Element).closest('button, a, summary, [role=radio], [role=slider]');
  }
  function onfocusin(e: FocusEvent) {
    if (e.target !== mouseFocused) mouseFocused = null;
  }
  function onkeyup(e: KeyboardEvent) {
    if (e.key === ' ' && swallowSpaceUp) {
      e.preventDefault();
      swallowSpaceUp = false;
    }
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && sheetOpen) {
      sheetOpen = false;
      return;
    }
    const t = e.target as HTMLElement;
    if (exportOpen || libraryOpen || siteOpen || t.closest('input, textarea, select, [contenteditable]')) return;
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) studio.redo();
      else studio.undo();
      return;
    }
    if (mod || e.altKey) return;
    const key = e.key.toLowerCase();
    // Space mixes — unless a control was reached with the keyboard, where Space must activate it.
    // A button just clicked with the mouse keeps focus, so a click on a lock followed by Space
    // should mix rather than toggle the lock straight back.
    const control = t.closest('button, a, summary, [role=radio], [role=slider]');
    if (e.key === ' ' && (!control || (control.tagName === 'BUTTON' && control === mouseFocused))) {
      e.preventDefault();
      // Buttons fire their click on Space *keyup*, so swallow that too.
      swallowSpaceUp = true;
      studio.shuffle();
    } else if (key === 'd') {
      const next = studio.scheme === 'dark' ? 'light' : 'dark';
      if (studio.split) studio.setEditing(next);
      else studio.setView(next);
    } else if (key === 'p') {
      studio.setDesk(!studio.deskOpen);
    } else if (key === 's') {
      setViewMode(studio.split ? studio.scheme : 'split');
    } else if (key === 'c') {
      toggleCompare();
    }
  }
</script>

<svelte:window {onkeydown} {onkeyup} {onpointerdown} {onfocusin} {ondragover} {ondragleave} {ondrop} />

{#if dropping}<div class="drop" aria-hidden="true"><span>Drop to mix</span></div>{/if}

<header class="top">
  <a class="mark" href="/" aria-label="Carmine, start over">
    <img class="logo logo-light" src="/icons/logo-light.png" width="125" height="32" alt="Carmine" />
    <img class="logo logo-dark" src="/icons/logo-dark.png" width="125" height="32" alt="" />
  </a>

  <div class="picks">
    <Pick
      label="Sample site"
      icon={LayoutTemplate}
      value={studio.template}
      options={TEMPLATES.map((t) => ({ value: t.id, label: t.label, group: t.group }))}
      onchange={(t: Template) => studio.setTemplate(t)}
    />
    <Pick
      label="Screen size"
      icon={MonitorSmartphone}
      value={studio.device}
      options={DEVICES.map((d) => ({ value: d.id, label: d.label, note: d.width ? `${d.width}px` : undefined }))}
      onchange={(d: Device) => studio.setDevice(d)}
    />
  </div>

  <div class="mixer" role="group" aria-label="Mix">
    <button
      type="button"
      class="btn btn-ink mix"
      disabled={!studio.canMix}
      title={studio.canMix ? 'Mix — locked pigments, type, shape and motion stay (Space)' : 'Everything is locked'}
      onclick={() => studio.shuffle()}
    >
      <ShuffleIcon strokeWidth={1.75} /><span class="mix-label">Mix</span><span class="kbd on-ink">Space</span>
    </button>
    <button type="button" class="btn btn-icon" title="Undo (Ctrl+Z)" disabled={!studio.canUndo} onclick={() => studio.undo()}>
      <Undo2 strokeWidth={1.75} /><span class="sr-only">Undo</span>
    </button>
    <button type="button" class="btn btn-icon" title="Redo (Ctrl+Shift+Z)" disabled={!studio.canRedo} onclick={() => studio.redo()}>
      <Redo2 strokeWidth={1.75} /><span class="sr-only">Redo</span>
    </button>
    <span class="sep" aria-hidden="true"></span>
    <label class="btn btn-icon from-image" title="Mix from an image (or drop one on the page)">
      <ImageUp strokeWidth={1.75} /><span class="sr-only">Mix from an image</span>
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
    <button type="button" class="btn btn-icon from-site" title="Mix from a website's colours and fonts" onclick={() => (siteOpen = true)}>
      <Globe strokeWidth={1.75} /><span class="sr-only">Mix from a website</span>
    </button>
  </div>

  <div class="right">
    <Segmented
      label="Preview theme"
      value={view}
      onchange={setViewMode}
      options={[
        { value: 'light', label: 'Light', icon: Sun, hint: 'Light theme (D)' },
        { value: 'dark', label: 'Dark', icon: Moon, hint: 'Dark theme (D)' },
        { value: 'split', label: 'Split', icon: Columns2, hint: 'Light and dark side by side (S)' },
      ]}
    />

    <button
      type="button"
      class="btn btn-icon compare-toggle"
      aria-pressed={!!studio.compare}
      title={studio.compare ? 'Stop comparing (C)' : 'Compare — pin this look as A, keep editing B (C)'}
      onclick={toggleCompare}
    >
      <GitCompare strokeWidth={1.75} /><span class="sr-only">Compare</span>
    </button>

    <label class="vision" class:active={studio.vision !== 'none'} title="Simulate colour-vision deficiency">
      <Eye size={15} strokeWidth={1.75} aria-hidden="true" />
      <span class="sr-only">Vision simulation</span>
      <select value={studio.vision} onchange={(e) => (studio.vision = e.currentTarget.value as Vision)}>
        {#each VISIONS as v (v.id)}<option value={v.id}>{v.label}</option>{/each}
      </select>
    </label>

    <button type="button" class="btn copy" class:done={copied} onclick={copyPrompt} title="Copy a ready-to-paste prompt for your AI tool">
      {#if copied}<Check strokeWidth={2} />Copied{:else}<Copy strokeWidth={1.75} />Prompt{/if}
    </button>
    <button type="button" class="btn btn-ink" onclick={() => (exportOpen = true)}>Export</button>
  </div>
</header>

<div class="work" class:collapsed={!studio.deskOpen}>
  <main aria-label="Live preview">
    {#if studio.vision !== 'none'}
      <p class="vision-flag">
        <Eye size={14} strokeWidth={1.75} aria-hidden="true" />
        Simulating {VISIONS.find((v) => v.id === studio.vision)?.label.toLowerCase()} across the preview.
        <button type="button" onclick={() => (studio.vision = 'none')}>Turn off</button>
      </p>
    {/if}
    {#if studio.compare}
      <div class="vision-flag compare-bar" role="group" aria-label="Compare">
        <GitCompare size={14} strokeWidth={1.75} aria-hidden="true" />
        <span><b>A</b> pinned · <b>B</b> editing</span>
        <button type="button" title="Make A the current look and pin B" onclick={() => studio.swapCompare()}>Swap</button>
        <button type="button" title="Pin the current look as A" onclick={() => studio.pinCompare()}>Pin B</button>
        <button type="button" class="end" onclick={() => studio.endCompare()}>Done</button>
      </div>
    {/if}
    {#if frameWidth}
      <div class="viewport" bind:clientWidth={availWidth}>
        <p class="frame-note">
          {DEVICES.find((d) => d.id === studio.device)?.label} · {frameWidth}px{scale < 1 ? ` · shown at ${Math.round(scale * 100)}%` : ''}
        </p>
        <div class="frame-box" style:height={frameHeight ? `${frameHeight * scale}px` : null}>
          <div class="frame" style:width="{frameWidth}px" style:transform={scale < 1 ? `scale(${scale})` : null} bind:offsetHeight={frameHeight}>
            <Preview />
          </div>
        </div>
      </div>
    {:else}
      <Preview />
    {/if}
  </main>

  <aside class="rail" class:open={sheetOpen} aria-label="Palette controls">
    {#if studio.deskOpen || sheetOpen}
      <Desk onlibrary={() => (libraryOpen = true)} />
    {:else}
      <MiniDesk />
    {/if}
  </aside>
</div>

<button type="button" class="sheet-toggle btn btn-ink" aria-expanded={sheetOpen} onclick={() => (sheetOpen = !sheetOpen)}>
  <Palette strokeWidth={1.75} />{sheetOpen ? 'Close' : 'Pigments'}
</button>

<ExportDialog bind:open={exportOpen} />
<LibraryDialog bind:open={libraryOpen} />
<SiteDialog bind:open={siteOpen} />
<Toasts />

<style>
  .drop {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: grid;
    place-items: center;
    background: var(--ui-scrim);
    pointer-events: none;
  }
  .drop span {
    padding: 14px 22px;
    border: 2px dashed var(--ui-on-ink);
    border-radius: var(--radius-lg);
    background: var(--ui-ink);
    color: var(--ui-on-ink);
    font-family: var(--font-mark);
    font-size: 1.25rem;
  }
  .top {
    position: sticky;
    top: 0;
    z-index: var(--z-sticky);
    display: flex;
    align-items: center;
    gap: var(--space-md);
    min-height: 56px;
    padding: 8px var(--space-md);
    border-bottom: 1px solid var(--ui-rule);
    background: var(--ui-paper);
  }
  .mark {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    color: var(--ui-ink);
    text-decoration: none;
    font-family: var(--font-mark);
    font-size: 1.375rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    font-variation-settings: 'opsz' 48;
    white-space: nowrap;
  }
  .logo {
    display: block;
    height: 32px;
    width: auto;
  }
  .logo-dark,
  :global(:root[data-ui='dark']) .logo-light {
    display: none;
  }
  :global(:root[data-ui='dark']) .logo-dark {
    display: block;
  }
  .mixer {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .sep {
    width: 1px;
    height: 24px;
    margin: 0 4px;
    background: var(--ui-rule);
  }
  .from-image {
    cursor: pointer;
  }
  .from-image:focus-within {
    outline: 2px solid var(--ui-focus);
    outline-offset: 2px;
  }
  .mix .kbd.on-ink {
    border-color: currentColor;
    color: inherit;
    opacity: 0.7;
  }
  .picks {
    display: flex;
    gap: var(--space-xs);
    min-width: 0;
  }
  .viewport {
    padding: var(--space-md) var(--space-md) var(--space-xl);
    background: var(--ui-paper-2);
    min-height: calc(100dvh - 56px);
  }
  .frame-note {
    margin: 0 0 var(--space-sm);
    font-size: var(--text-xs);
    color: var(--ui-muted);
    text-align: center;
  }
  .frame-box {
    display: flex;
    justify-content: center;
    /* Don't stretch the frame to the box: the box height is derived from the frame's. */
    align-items: flex-start;
    overflow: hidden;
  }
  .frame {
    flex: none;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-md);
    overflow: clip;
    transform-origin: top center;
    box-shadow: var(--ui-shadow);
  }
  .right {
    display: flex;
    align-items: center;
    gap: var(--space-xs);
    margin-left: auto;
  }
  .vision {
    position: relative;
    display: inline-flex;
    align-items: center;
    color: var(--ui-muted);
  }
  .vision :global(svg) {
    position: absolute;
    left: 9px;
    pointer-events: none;
  }
  .vision select {
    appearance: none;
    width: 34px;
    height: 34px;
    padding: 0 0 0 34px;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-sm);
    background: var(--ui-paper);
    color: transparent;
    cursor: pointer;
  }
  .vision select option {
    color: var(--ui-ink);
  }
  .vision select:hover {
    border-color: var(--ui-rule-strong);
  }
  .vision.active select {
    border-color: var(--ui-carmine);
  }
  .vision.active {
    color: var(--ui-carmine);
  }
  .copy.done {
    border-color: var(--ui-ok);
    color: var(--ui-ok);
  }

  .work {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 352px;
    align-items: start;
  }
  .work.collapsed {
    grid-template-columns: minmax(0, 1fr) 60px;
  }
  main {
    position: relative;
    min-width: 0;
  }
  .vision-flag {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding: 6px var(--space-md);
    background: var(--ui-ink);
    color: var(--ui-on-ink);
    font-size: var(--text-xs);
  }
  .compare-bar {
    position: sticky;
    top: 56px;
    z-index: 4;
  }
  .compare-bar > button:first-of-type {
    margin-left: auto;
  }
  .compare-bar > button:not(:first-of-type) {
    margin-left: 0;
  }
  .compare-toggle[aria-pressed='true'] {
    background: var(--ui-ink);
    color: var(--ui-on-ink);
  }
  .vision-flag button {
    margin-left: auto;
    padding: 2px 8px;
    border: 1px solid currentColor;
    border-radius: var(--radius-pill);
    background: transparent;
    color: inherit;
    font-size: var(--text-xs);
    font-weight: 600;
  }
  .rail {
    position: sticky;
    top: 56px;
    height: calc(100dvh - 56px);
    overflow-y: auto;
    border-left: 1px solid var(--ui-rule);
    background: var(--ui-paper);
    scrollbar-width: thin;
  }
  .sheet-toggle {
    display: none;
  }

  @media (max-width: 1320px) {
    .mix .kbd {
      display: none;
    }
  }
  @media (max-width: 1180px) {
    .copy {
      width: 34px;
      padding: 0;
      font-size: 0;
      gap: 0;
    }
  }

  @media (max-width: 960px) {
    .top {
      flex-wrap: wrap;
      row-gap: 8px;
    }
    .picks {
      order: 3;
      flex-basis: 100%;
    }
    .work,
    .work.collapsed {
      grid-template-columns: minmax(0, 1fr);
    }
    .rail {
      position: fixed;
      left: 0;
      right: 0;
      top: auto;
      bottom: 0;
      z-index: var(--z-dock);
      height: auto;
      max-height: 78dvh;
      border-left: 0;
      border-top: 1px solid var(--ui-rule);
      border-radius: 16px 16px 0 0;
      box-shadow: var(--ui-shadow-dock);
      transform: translateY(105%);
      visibility: hidden;
      transition:
        transform var(--dur-med) var(--ease-out),
        visibility 0s linear var(--dur-med);
    }
    .rail.open {
      transform: none;
      visibility: visible;
      transition: transform var(--dur-med) var(--ease-out);
    }
    .sheet-toggle {
      display: inline-flex;
      position: fixed;
      right: 12px;
      bottom: 12px;
      z-index: calc(var(--z-dock) + 1);
      height: 42px;
      padding: 0 16px;
      border-radius: var(--radius-pill);
      box-shadow: var(--ui-shadow);
    }
    .rail.open {
      padding-bottom: 64px;
    }
  }

  @media (max-width: 600px) {
    .picks :global(.pick:last-child) {
      display: none;
    }
    .picks :global(.pick) {
      flex: 1;
    }
    .picks :global(select) {
      width: 100%;
    }
  }

  @media (max-width: 560px) {
    .mark {
      font-size: 1.15rem;
    }
    .right :global([role='radiogroup'] button span:not(.sr-only)) {
      display: none;
    }
  }
</style>
