import template from './toast.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement, ICustomElementViewModel, resolve } from 'aurelia';
import Toast from 'bootstrap/js/dist/toast.js';

import { Variant } from '../../types';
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

  @bindable()
  delay: number = 2000;

  readonly theme = theme;

  private toast?: Toast;

  constructor(private readonly element: HTMLElement = resolve(HTMLElement)) {}

  attaching() {
    this.createToast();
  }

  detaching() {
    this.destroyToast();
  }

  show(): Promise<void> {
    return this.toast?.show() ?? Promise.resolve();
  }

  hide(): Promise<void> {
    return this.toast?.hide() ?? Promise.resolve();
  }

  isShown(): boolean | undefined {
    return this.toast?.isShown();
  }

  propertyChanged(name: keyof this): void {
    switch (name) {
      case 'animation':

      case 'autohide':

      case 'delay':
        this.destroyToast();
        this.createToast();
    }
  }

  private createToast(): void {
    this.toast = new Toast(this.element, {
      autohide: this.autohide,
      delay: this.delay,
    });
  }

  private destroyToast(): void {
    this.toast?.dispose();
    this.toast = undefined;
  }
}
