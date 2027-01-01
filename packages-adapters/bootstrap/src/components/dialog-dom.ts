import type { IDialogController, IDialogDom } from '@aurelia/dialog';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, ICustomElementViewModel } from 'aurelia';

import { coerceBooleanOrString, isControllerActive, uniqueId } from '../utils';

export interface DialogOptions {
  title?: string;
  closeLabel?: string;
  /** Use 'static' to keep the dialog open on a backdrop press. */
  backdrop?: boolean | 'static';
  /** Allow Escape to request dismissal. */
  keyboard?: boolean;
}

interface DialogInstance {
  show(): Promise<void>;
  hide(): Promise<void>;
  dispose(): void;
}

/** Standalone elements own a reusable native dialog, not a DialogService result. */
export abstract class DialogElement implements ICustomElementViewModel, DialogOptions {
  @bindable() title?: string;
  @bindable() closeLabel = 'Close';
  @bindable(coerceBooleanOrString('static')) backdrop: boolean | 'static' = true;
  @bindable(coerceBoolean) keyboard = true;

  readonly titleId = uniqueId();
  private _root!: HTMLDialogElement;
  private _instance?: DialogInstance;

  protected abstract _create(root: HTMLDialogElement): DialogInstance;

  show(): Promise<void> {
    if (!isControllerActive(this) || !this._root?.isConnected || this._root.open) return Promise.resolve();

    // Bootstrap reads interaction options at construction. Sample the latest
    // bindings on each opening, never replace a plugin while it owns focus.
    this._instance?.dispose();
    this._instance = this._create(this._root);

    return this._instance.show();
  }

  hide(): Promise<void> {
    return this._instance?.hide() ?? Promise.resolve();
  }

  toggle(): Promise<void> {
    return this._root?.open ? this.hide() : this.show();
  }

  detaching(): void {
    this._instance?.dispose();
    this._instance = undefined;
  }
}

interface DialogView {
  kind: 'dialog' | 'drawer';
  classes: string;
  create(root: HTMLDialogElement): DialogInstance;
}

/**
 * Aurelia owns the result and may refuse a dismissal asynchronously. Bootstrap
 * owns the native dialog, focus, scroll lock and transition. No second showModal.
 */
export class DialogDom implements IDialogDom, EventListenerObject {
  readonly contentHost: HTMLElement;
  readonly #root: HTMLDialogElement;
  readonly #close: HTMLButtonElement;
  readonly #hideEvent: string;
  #phase: 'ready' | 'cancelling' | 'closing' | 'disposed' = 'ready';
  #instance?: DialogInstance;

  constructor(
    host: HTMLElement,
    private readonly _controller: IDialogController,
    { title, closeLabel }: DialogOptions,
    private readonly _view: DialogView
  ) {
    const doc = host.ownerDocument;
    const { kind, classes } = _view;
    const root = doc.createElement('dialog');
    const header = root.appendChild(doc.createElement('div'));

    this.#root = root;
    root.className = classes;
    header.className = kind + '-header';
    this.#hideEvent = 'hide.bs.' + kind;

    if (title) {
      const heading = header.appendChild(doc.createElement('h2'));

      heading.className = kind + '-title';
      heading.textContent = title;
      heading.id = uniqueId();
      root.setAttribute('aria-labelledby', heading.id);
    }

    this.#close = header.appendChild(doc.createElement('button'));
    this.#close.type = 'button';
    this.#close.className = 'btn-close';
    this.#close.setAttribute('aria-label', closeLabel ?? 'Close');
    this.contentHost = root.appendChild(doc.createElement('div'));
    this.contentHost.className = kind + '-body';
    host.appendChild(root);
  }

  async show(): Promise<void> {
    if (this.#phase !== 'ready') return;

    try {
      // RC renders before canActivate. A rejected activation needs only
      // the content host, not a live plugin or a cancellation listener.
      this.#instance ??= this._view.create(this.#root);
      this.#root.addEventListener(this.#hideEvent, this);
      this.#close.addEventListener('click', this);
      await this.#instance.show();

      if (!this.#root.open && this.#phase === 'ready') throw new Error('Dialog could not open');
    } catch (error) {
      this.dispose();
      throw error;
    }
  }

  async hide(): Promise<void> {
    if (this.#phase === 'disposed') return;
    this.#phase = 'closing';
    await this.#instance?.hide();

    if (this.#phase === 'closing' && this.#root.open) {
      this.#phase = 'ready';
      throw new Error('Bootstrap hide was prevented after dialog deactivation');
    }
  }

  handleEvent(event: Event): void {
    if (this.#phase === 'closing' || this.#phase === 'disposed' || event.defaultPrevented) return;

    if (event.type === this.#hideEvent) {
      if (event.target !== this.#root) return;
      event.preventDefault();
    }

    if (this.#phase === 'ready') {
      this.#phase = 'cancelling';
      // Leave the cancellable Bootstrap event before a synchronous
      // controller can authorize a second hide.
      void Promise.resolve().then(() => this.#requestCancel());
    }
  }

  dispose(): void {
    if (this.#phase === 'disposed') return;
    this.#phase = 'disposed';
    this.#close.removeEventListener('click', this);
    this.#root.removeEventListener(this.#hideEvent, this);
    this.#instance?.dispose();
    this.#instance = undefined;
    this.#root.remove();
  }

  async #requestCancel(): Promise<void> {
    if (this.#phase !== 'cancelling') return;

    try {
      await this._controller.cancel();
    } catch (error) {
      if (!(error as { wasCancelled?: boolean })?.wasCancelled) throw error;
    } finally {
      // A veto leaves the same dialog interactive. An approved dismissal
      // has already advanced to hide or dispose.
      if (this.#phase === 'cancelling') this.#phase = 'ready';
    }
  }
}
