import template from './toast.html';

import { coerceBoolean, coerceNumber } from '@ekzo-dev/toolkit';
import { bindable, customElement, ICustomElementViewModel, resolve } from 'aurelia';
import Toast from 'bootstrap/js/dist/toast.js';

import { Variant } from '../../types';
import { isControllerActive } from '../../utils';
import { theme } from '../../variants';
import { BsCloseButton } from '../close-button';

@customElement({
  name: 'bs-toast',
  template,
  dependencies: [BsCloseButton],
})
export class BsToast implements ICustomElementViewModel {
  @bindable()
  header?: string;

  @bindable(coerceBoolean)
  animation: boolean = false;

  @bindable()
  variant?: Variant;

  @bindable(coerceBoolean)
  autohide: boolean = false;

  @bindable(coerceNumber)
  delay: number = 2000;

  readonly theme = theme;

  #toast?: Toast;

  constructor(private readonly _element: HTMLElement = resolve(HTMLElement)) {}

  detaching(): void {
    this.#toast?.dispose();
    this.#toast = undefined;
  }

  show(): Promise<void> {
    if (!isControllerActive(this)) return Promise.resolve();

    // Bootstrap reads timing options at construction. Disposing a visible
    // toast would remove it without a hide request, bypassing any veto.
    if (!this.#toast?.isShown()) {
      this.#toast?.dispose();
      this.#toast = new Toast(this._element, {
        autohide: this.autohide ?? false,
        delay: this.delay ?? 2000,
      });
    }

    return this.#toast.show();
  }

  hide(): Promise<void> {
    return this.#toast?.hide() ?? Promise.resolve();
  }

  isShown(): boolean | undefined {
    return isControllerActive(this) ? (this.#toast?.isShown() ?? false) : undefined;
  }
}
