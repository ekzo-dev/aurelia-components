import { createDialogConfiguration, IDialogController, IDialogDom, IDialogDomRenderer } from '@aurelia/dialog';
import { noop } from 'aurelia';
import Dialog from 'bootstrap/js/dist/dialog.js';

import { renderDialog } from '../dialog-dom';

import { modalClasses, ModalFullscreen, ModalSize } from './modal';

export type DialogOptionsBootstrapModal = {
  /**
   * Title of the modal
   */
  title?: string;
  closeLabel?: string;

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

  /**
   * Includes a modal-backdrop element. Alternatively, specify static for a backdrop which doesn’t close the modal when clicked
   */
  backdrop?: boolean | 'static';

  /**
   * Close the modal when escape key is pressed
   */
  keyboard?: boolean;

  /** @deprecated Native modal dialogs always manage focus. */
  focus?: boolean;
};

export class DialogRendererBootstrapModal implements IDialogDomRenderer<DialogOptionsBootstrapModal> {
  render(host: HTMLElement, requestor: IDialogController, options: DialogOptionsBootstrapModal = {}): IDialogDom {
    return renderDialog(
      host,
      requestor,
      'dialog',
      modalClasses(options),
      options.title,
      options.closeLabel ?? 'Close',
      (root) =>
        new Dialog(root, {
          backdrop: options.backdrop ?? true,
          keyboard: options.keyboard ?? true,
        })
    );
  }
}

export const DialogConfigurationBootstrapModal = createDialogConfiguration<DialogOptionsBootstrapModal>(
  noop,
  class {
    renderer = DialogRendererBootstrapModal;
    options: DialogOptionsBootstrapModal = {};
  }
);
