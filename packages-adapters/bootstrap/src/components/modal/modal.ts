import template from './modal.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement } from 'aurelia';
import Dialog from 'bootstrap/js/dist/dialog.js';

import { BsCloseButton } from '../close-button';
import { DialogElement, type DialogOptions } from '../dialog-dom';

export type ModalSize = 'sm' | 'lg' | 'xl';
export type ModalFullscreen = 'always' | 'sm-down' | 'md-down' | 'lg-down' | 'xl-down' | 'xxl-down';

export function createModal(root: HTMLDialogElement, options: DialogOptions): Dialog {
  return new Dialog(root, {
    backdrop: options.backdrop ?? true,
    keyboard: options.keyboard ?? true,
  });
}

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
export class BsModal extends DialogElement {
  @bindable(coerceBoolean)
  animation: boolean = true;

  /** @deprecated Native dialogs are centered by default. */
  @bindable(coerceBoolean)
  centered: boolean = false;

  @bindable(coerceBoolean)
  scrollable: boolean = false;

  @bindable()
  size?: ModalSize;

  @bindable()
  fullscreen?: ModalFullscreen;

  /** @deprecated Native modal dialogs always manage focus. */
  @bindable(coerceBoolean)
  focus: boolean = true;

  get classes(): string {
    return modalClasses(this);
  }

  protected _create(root: HTMLDialogElement): Dialog {
    return createModal(root, this);
  }
}
