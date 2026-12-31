import type { IDialogController, IDialogDom } from '@aurelia/dialog';

import { uniqueId } from '../utils';

/**
 * Aurelia owns the result and may refuse a dismissal asynchronously. Bootstrap
 * owns the native dialog, focus, scroll lock and transition. No second showModal.
 */
export function renderDialog(
  host: HTMLElement,
  controller: IDialogController,
  kind: 'dialog' | 'drawer',
  classes: string,
  title: string | undefined,
  closeLabel: string,
  create: (root: HTMLDialogElement) => { show(): Promise<void>; hide(): Promise<void>; dispose(): void }
): IDialogDom {
  const doc = host.ownerDocument;
  const root = doc.createElement('dialog');

  root.className = classes;
  const header = root.appendChild(doc.createElement('div'));

  header.className = kind + '-header';

  if (title) {
    const heading = header.appendChild(doc.createElement('h2'));

    heading.className = kind + '-title';
    heading.textContent = title;
    heading.id = uniqueId();
    root.setAttribute('aria-labelledby', heading.id);
  }

  const close = header.appendChild(doc.createElement('button'));

  close.type = 'button';
  close.className = 'btn-close';
  close.setAttribute('aria-label', closeLabel);
  const contentHost = root.appendChild(doc.createElement('div'));

  contentHost.className = kind + '-body';
  host.appendChild(root);

  let approved = false;
  let disposed = false;
  let pending = false;
  const instance = create(root);
  const hideEvent = 'hide.bs.' + kind;

  function cancel(): void {
    if (pending || approved || disposed) return;
    pending = true;
    // Leave the cancellable hide event before a synchronous controller can
    // authorize a second hide. A veto leaves the same dialog fully interactive.
    void Promise.resolve().then(async () => {
      try {
        if (!disposed && !approved) await controller.cancel();
      } catch (error) {
        if (!(error as { wasCancelled?: boolean })?.wasCancelled) throw error;
      } finally {
        pending = false;
      }
    });
  }

  function beforeHide(event: Event): void {
    if (event.target !== root || approved || event.defaultPrevented) return;
    event.preventDefault();
    cancel();
  }

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    close.removeEventListener('click', cancel);
    root.removeEventListener(hideEvent, beforeHide);
    instance.dispose();
    root.remove();
  }

  root.addEventListener(hideEvent, beforeHide);
  close.addEventListener('click', cancel);

  return {
    contentHost,
    async show() {
      try {
        await instance.show();
        if (!root.open && !approved && !disposed) throw new Error('Dialog could not open');
      } catch (error) {
        dispose();
        throw error;
      }
    },
    async hide() {
      if (disposed) return;
      approved = true;
      await instance.hide();

      if (root.open && !disposed) {
        approved = false;
        throw new Error('Bootstrap hide was prevented after dialog deactivation');
      }
    },
    dispose,
  };
}
