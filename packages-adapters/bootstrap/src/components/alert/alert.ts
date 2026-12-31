import template from './alert.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement, ICustomElementViewModel, resolve } from 'aurelia';
import Alert from 'bootstrap/js/dist/alert.js';

import { Variant } from '../../types';
import { theme } from '../../variants';
import { BsCloseButton } from '../close-button';

@customElement({
  name: 'bs-alert',
  template,
  dependencies: [BsCloseButton],
})
export class BsAlert implements ICustomElementViewModel {
  @bindable()
  variant: Variant = 'primary';

  @bindable(coerceBoolean)
  dismissible: boolean = false;

  readonly theme = theme;

  #alert?: Alert;

  constructor(protected readonly element: HTMLElement = resolve(HTMLElement)) {}

  attaching() {
    this.#createAlert();
  }

  detaching() {
    this.#destroyAlert();
  }

  dismissibleChanged() {
    this.#destroyAlert();
    this.#createAlert();
  }

  close(): void {
    void this.#alert?.close();
  }

  #createAlert() {
    if (this.dismissible) {
      this.#alert = new Alert(this.element);
    }
  }

  #destroyAlert() {
    if (this.#alert) {
      this.#alert.dispose();
      this.#alert = undefined;
    }
  }
}
