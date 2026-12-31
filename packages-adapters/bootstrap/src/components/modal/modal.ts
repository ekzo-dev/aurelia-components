import template from './modal.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement, ICustomElementViewModel } from 'aurelia';
import Dialog from 'bootstrap/js/dist/dialog.js';

import { coerceBooleanOrString } from '../../utils';
import { BsCloseButton } from '../close-button';

export type ModalSize = 'sm' | 'lg' | 'xl';
export type ModalFullscreen = 'always' | 'sm-down' | 'md-down' | 'lg-down' | 'xl-down' | 'xxl-down';

export function modalClasses(options: {
  size?: ModalSize;
  fullscreen?: ModalFullscreen;
  scrollable?: boolean;
  animation?: boolean;
}): string {
  const { size, fullscreen, scrollable, animation } = options;

  return [
    'dialog',
    animation === false ? 'dialog-instant' : '',
    size ? 'dialog-' + size : '',
    scrollable ? 'dialog-scrollable' : 'au-dialog-scroll-whole',
    fullscreen === 'always'
      ? 'dialog-fullscreen'
      : fullscreen
        ? fullscreen.replace('xxl', '2xl') + ':dialog-fullscreen'
        : '',
  ]
    .filter(Boolean)
    .join(' ');
}

@customElement({
  name: 'bs-modal',
  template,
  dependencies: [BsCloseButton],
})
export class BsModal implements ICustomElementViewModel {
  @bindable()
  title?: string;

  @bindable(coerceBoolean)
  animation: boolean = true;

  @bindable(coerceBoolean)
  centered: boolean = false;

  @bindable(coerceBoolean)
  scrollable: boolean = false;

  @bindable()
  size?: ModalSize;

  @bindable()
  fullscreen?: ModalFullscreen;

  @bindable(coerceBooleanOrString('static'))
  backdrop: boolean | 'static' = true;

  @bindable(coerceBoolean)
  keyboard: boolean = true;

  @bindable(coerceBoolean)
  focus: boolean = true;

  @bindable() closeLabel = 'Close';
  private root!: HTMLDialogElement;
  private instance?: Dialog;

  get classes(): string {
    return modalClasses(this);
  }

  show(): Promise<void> {
    if (!this.root?.isConnected) return Promise.resolve();

    if (!this.root.open) {
      this.instance?.dispose();
      this.instance = new Dialog(this.root, {
        backdrop: this.backdrop,
        keyboard: this.keyboard,
      });
    }

    return this.instance?.show() ?? Promise.resolve();
  }

  hide(): Promise<void> {
    return this.instance?.hide() ?? Promise.resolve();
  }

  toggle(): Promise<void> {
    return this.root?.open ? this.hide() : this.show();
  }

  detaching(): void {
    this.instance?.dispose();
    this.instance = undefined;
  }
}
