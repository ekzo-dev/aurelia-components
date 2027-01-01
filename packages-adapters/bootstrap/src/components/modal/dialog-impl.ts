import { createDialogConfiguration, IDialogController, IDialogDom, IDialogDomRenderer } from '@aurelia/dialog';
import { noop } from 'aurelia';

import { DialogDom, type DialogOptions } from '../dialog-dom';

import { createModal, modalClasses, ModalFullscreen, ModalSize } from './modal';

export type DialogOptionsBootstrapModal = DialogOptions & {
  /**
   * Should modal appear/hide with animation?
   */
  animation?: boolean;

  /**
   * @deprecated Native dialogs are centered by default.
   */
  centered?: boolean;

  /**
   * Scroll only the body, keeping the header in view. By default the whole dialog scrolls.
   */
  scrollable?: boolean;

  /**
   * Size of the modal
   */
  size?: ModalSize;

  /**
   * Configure breakpoint when modal must be open full screen
   */
  fullscreen?: ModalFullscreen;

  /** @deprecated Native modal dialogs always manage focus. */
  focus?: boolean;
};

export class DialogRendererBootstrapModal implements IDialogDomRenderer<DialogOptionsBootstrapModal> {
  render(host: HTMLElement, requestor: IDialogController, options: DialogOptionsBootstrapModal = {}): IDialogDom {
    return new DialogDom(host, requestor, options, {
      kind: 'dialog',
      classes: modalClasses(options),
      create: (root) => createModal(root, options),
    });
  }
}

export const DialogConfigurationBootstrapModal = createDialogConfiguration<DialogOptionsBootstrapModal>(
  noop,
  class {
    renderer = DialogRendererBootstrapModal;
    options: DialogOptionsBootstrapModal = {};
  }
);
