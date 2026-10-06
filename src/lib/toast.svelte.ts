// Toasts are reserved for failures and undo offers — successful actions stay silent.

export type Toast = { id: number; message: string; action?: { label: string; run: () => void }; tone: 'neutral' | 'error' };

let nextId = 1;

export type ToastHost = 'page' | 'library' | 'export';

class Toasts {
  items = $state<Toast[]>([]);
  /**
   * Where toasts render. A modal <dialog> makes the rest of the page inert, so while one is
   * open its toasts (and their Undo buttons) have to live inside it to stay clickable.
   */
  host = $state<ToastHost>('page');

  show(message: string, opts: { action?: Toast['action']; tone?: Toast['tone']; ms?: number } = {}) {
    const id = nextId++;
    this.items = [...this.items, { id, message, action: opts.action, tone: opts.tone ?? 'neutral' }];
    setTimeout(() => this.dismiss(id), opts.ms ?? 6000);
    return id;
  }

  dismiss(id: number) {
    this.items = this.items.filter((t) => t.id !== id);
  }
}

export const toasts = new Toasts();
