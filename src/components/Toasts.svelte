<script lang="ts">
  import { toasts, type ToastHost } from '../lib/toast.svelte.ts';

  let { host = 'page' }: { host?: ToastHost } = $props();
</script>

{#if toasts.host === host}
<div class="stack" role="status" aria-live="polite">
  {#each toasts.items as t (t.id)}
    <div class="toast" class:error={t.tone === 'error'}>
      <span>{t.message}</span>
      {#if t.action}
        {@const action = t.action}
        <button
          type="button"
          onclick={() => {
            action.run();
            toasts.dismiss(t.id);
          }}>{action.label}</button
        >
      {/if}
    </div>
  {/each}
</div>
{/if}

<style>
  .stack {
    position: fixed;
    left: var(--space-md);
    bottom: var(--space-md);
    z-index: var(--z-toast);
    display: grid;
    gap: var(--space-xs);
    max-width: min(420px, calc(100% - 32px));
    pointer-events: none;
  }
  .toast {
    display: flex;
    align-items: center;
    gap: var(--space-md);
    padding: 10px 12px 10px 14px;
    border-radius: var(--radius-md);
    background: var(--ui-ink);
    color: var(--ui-on-ink);
    font-size: var(--text-sm);
    box-shadow: var(--ui-shadow);
    pointer-events: auto;
    animation: in var(--dur-med) var(--ease-out);
  }
  .toast.error {
    background: var(--ui-bad);
  }
  @keyframes in {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
  }
  button {
    margin-left: auto;
    padding: 4px 8px;
    border: 0;
    border-radius: var(--radius-sm);
    background: transparent;
    color: inherit;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  button:hover {
    text-decoration-thickness: 2px;
  }
</style>
