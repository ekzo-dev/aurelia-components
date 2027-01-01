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

  constructor(protected readonly element: HTMLElement = resolve(HTMLElement)) {}

  detaching() {
    // Bootstrap removes the node and disposes itself after closing. Aurelia
    // can also detach it mid-transition and reuse that same node later.
    Alert.getInstance(this.element)?.dispose();
    this.element.classList.remove('hiding');
  }

  close(): void {
    if (!this.dismissible || !this.element.isConnected || this.element.classList.contains('hiding')) return;
    void Alert.getOrCreateInstance(this.element).close();
  }
}
