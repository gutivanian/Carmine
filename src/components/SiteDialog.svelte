<script lang="ts">
  import Globe from '@lucide/svelte/icons/globe';
  import X from '@lucide/svelte/icons/x';
  import { importSite } from '../lib/site.ts';

  let { open = $bindable(false) }: { open: boolean } = $props();

  let dialog: HTMLDialogElement;
  let input = $state<HTMLInputElement>();
  let url = $state('');
  let busy = $state(false);
  let error = $state('');

  $effect(() => {
    if (open && !dialog.open) {
      dialog.showModal();
      error = '';
      queueMicrotask(() => input?.select());
    }
    if (!open && dialog.open) dialog.close();
  });

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (!url.trim() || busy) return;
    busy = true;
    error = '';
    const problem = await importSite(url);
    busy = false;
    if (problem) error = problem;
    else open = false;
  }
</script>

<dialog
  bind:this={dialog}
  aria-labelledby="site-title"
  onclose={() => (open = false)}
  onclick={(e) => {
    if (e.target === dialog) open = false;
  }}
>
  <form class="sheet" onsubmit={submit}>
    <header>
      <h2 id="site-title">From a website</h2>
      <button type="button" class="btn btn-icon" onclick={() => (open = false)}><X strokeWidth={1.75} /><span class="sr-only">Close</span></button>
    </header>
    <div class="field">
      <Globe size={16} strokeWidth={1.75} aria-hidden="true" />
      <input
        bind:this={input}
        bind:value={url}
        name="url"
        type="text"
        inputmode="url"
        autocomplete="url"
        spellcheck="false"
        placeholder="example.com"
        aria-label="Website address"
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? 'site-error' : undefined}
        disabled={busy}
      />
      <button type="submit" class="btn btn-ink" disabled={busy || !url.trim()}>{busy ? 'Reading…' : 'Mix'}</button>
    </div>
    {#if error}<p id="site-error" class="error" role="alert">{error}</p>{/if}
  </form>
</dialog>

<style>
  dialog {
    width: min(480px, calc(100% - 32px));
    padding: 0;
    border: 1px solid var(--ui-rule);
    border-radius: var(--radius-lg);
    background: var(--ui-paper);
    color: var(--ui-ink);
    box-shadow: var(--ui-shadow);
  }
  dialog::backdrop {
    background: var(--ui-scrim);
  }
  .sheet {
    display: grid;
    gap: 12px;
    padding: 16px 18px 18px;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .field {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-left: 10px;
    border: 1px solid var(--ui-rule-strong);
    border-radius: var(--radius-md);
    color: var(--ui-muted);
  }
  .field:focus-within {
    outline: 2px solid var(--ui-focus);
    outline-offset: 1px;
  }
  .field input {
    flex: 1;
    min-width: 0;
    height: 40px;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--ui-ink);
    font: inherit;
  }
  .field .btn {
    margin: 3px;
  }
  .error {
    margin: 0;
    color: var(--ui-warn);
    font-size: var(--text-xs);
  }
</style>
