<script lang="ts">
  import Check from '@lucide/svelte/icons/check';
  import Copy from '@lucide/svelte/icons/copy';
  import Download from '@lucide/svelte/icons/download';
  import Link from '@lucide/svelte/icons/link';
  import X from '@lucide/svelte/icons/x';
  import { exportPalette, type Format } from '../../shared/export.ts';
  import { copyText, download } from '../lib/clipboard.ts';
  import { studio } from '../lib/studio.svelte.ts';
  import { toasts } from '../lib/toast.svelte.ts';
  import Segmented from './Segmented.svelte';
  import Toasts from './Toasts.svelte';

  let { open = $bindable(false) }: { open: boolean } = $props();

  let dialog: HTMLDialogElement;
  let format = $state<Format>('prompt');
  let copied = $state<'text' | 'link' | null>(null);
  let copiedTimer: ReturnType<typeof setTimeout>;

  const FILES: Record<Format, [name: string, type: string]> = {
    prompt: ['carmine-prompt.md', 'text/markdown'],
    css: ['carmine.css', 'text/css'],
    tailwind: ['carmine-tailwind.css', 'text/css'],
    shadcn: ['carmine-shadcn.css', 'text/css'],
    json: ['carmine.tokens.json', 'application/json'],
  };

  const DESCRIPTIONS: Record<Format, string> = {
    prompt: 'Paste into Claude, ChatGPT, Cursor or v0 before asking for UI. It carries the tokens, how to use them and the contrast results.',
    css: 'Custom properties for light and dark. Toggle with data-theme="dark" on <html>.',
    tailwind: 'Tailwind v4: the variables plus an @theme block, so bg-primary-solid, text-muted and friends work.',
    shadcn: 'shadcn/ui variables (background, primary, muted-foreground…) for light and .dark. Paste over the blocks in globals.css.',
    json: 'W3C design-tokens format (hex values, OKLCH in $extensions) for Style Dictionary, Figma plugins and the like.',
  };

  const text = $derived(open ? exportPalette(studio.palette, format) : '');

  $effect(() => {
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    toasts.host = open ? 'export' : 'page';
  });

  async function copy(kind: 'text' | 'link') {
    const ok = await copyText(kind === 'text' ? text : location.href);
    if (!ok) {
      toasts.show('Copy failed — your browser blocked clipboard access. Select the text and copy it manually.', {
        tone: 'error',
      });
      return;
    }
    copied = kind;
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => (copied = null), 1600);
  }
</script>

<dialog
  bind:this={dialog}
  aria-labelledby="export-title"
  onclose={() => (open = false)}
  onclick={(e) => {
    if (e.target === dialog) open = false;
  }}
>
  <div class="sheet">
    <header>
      <div>
        <h2 id="export-title">Export palette</h2>
        <p>{DESCRIPTIONS[format]}</p>
      </div>
      <button type="button" class="btn btn-icon" onclick={() => (open = false)}>
        <X strokeWidth={1.75} /><span class="sr-only">Close</span>
      </button>
    </header>

    <div class="bar">
      <Segmented
        label="Export format"
        value={format}
        onchange={(f) => (format = f)}
        options={[
          { value: 'prompt', label: 'AI prompt' },
          { value: 'css', label: 'CSS' },
          { value: 'tailwind', label: 'Tailwind' },
          { value: 'shadcn', label: 'shadcn' },
          { value: 'json', label: 'JSON' },
        ]}
      />
      <div class="actions">
        <button type="button" class="btn" onclick={() => download(FILES[format][0], text, FILES[format][1])}>
          <Download strokeWidth={1.75} />Download
        </button>
        <button type="button" class="btn btn-ink copy" onclick={() => copy('text')}>
          {#if copied === 'text'}<Check strokeWidth={2} />Copied{:else}<Copy strokeWidth={1.75} />Copy{/if}
        </button>
      </div>
    </div>

    <!-- Focusable so keyboard users can scroll long output. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" aria-label="{format} output"><code>{text}</code></pre>

    <footer>
      <button type="button" class="btn" onclick={() => copy('link')}>
        {#if copied === 'link'}<Check strokeWidth={2} />Link copied{:else}<Link strokeWidth={1.75} />Copy share link{/if}
      </button>
    </footer>
  </div>
  <Toasts host="export" />
</dialog>

<style>
  dialog {
    width: min(860px, calc(100% - 32px));
    max-height: min(820px, calc(100dvh - 32px));
    padding: 0;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-lg);
    background: var(--ui-paper);
    color: var(--ui-ink);
    box-shadow: var(--ui-shadow);
    overflow: hidden;
  }
  dialog::backdrop {
    background: var(--ui-scrim);
  }
  dialog[open] {
    animation: rise var(--dur-med) var(--ease-out);
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  .sheet {
    display: grid;
    grid-template-rows: auto auto minmax(0, 1fr) auto;
    max-height: min(820px, calc(100dvh - 32px));
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--space-md);
    padding: var(--space-lg) var(--space-lg) var(--space-sm);
  }
  h2 {
    margin: 0;
    font-size: var(--text-lg);
    font-weight: 600;
    letter-spacing: -0.015em;
  }
  header p {
    margin: 4px 0 0;
    max-width: 62ch;
    font-size: var(--text-sm);
    color: var(--ui-muted);
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--space-sm);
    padding: var(--space-xs) var(--space-lg) var(--space-sm);
  }
  .actions {
    display: flex;
    gap: var(--space-xs);
  }
  .copy {
    min-width: 92px;
  }
  pre {
    margin: 0 var(--space-lg);
    padding: var(--space-md);
    overflow: auto;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-md);
    background: var(--ui-paper-2);
    font-family: var(--font-mono);
    font-size: 12.5px;
    line-height: 1.6;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    min-height: 240px;
  }
  footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-sm);
    padding: var(--space-md) var(--space-lg) var(--space-lg);
  }
</style>
