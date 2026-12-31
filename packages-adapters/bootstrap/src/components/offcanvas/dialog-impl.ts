import type { Breakpoint } from '../../types';

import { createDialogConfiguration, IDialogController, IDialogDom, IDialogDomRenderer } from '@aurelia/dialog';
import { noop } from 'aurelia';
import Drawer from 'bootstrap/js/dist/drawer.js';

import { renderDialog } from '../dialog-dom';

import { drawerClasses, OffcanvasPlacement } from './offcanvas';

export type DialogOptionsBootstrapOffcanvas = {
  /**
   * Title of the offcanvas
   */
  title?: string;
  closeLabel?: string;

  /**
   * Allow body scrolling while the offcanvas is open
   */
  scroll?: boolean;

  /**
   * Apply a backdrop on the body while offcanvas is open.
   * Alternatively, specify static for a backdrop which doesn’t close the offcanvas when clicked
   */
  backdrop?: boolean;

  /**
   * Closes the offcanvas when an escape key is pressed
   */
  keyboard?: boolean;

  /**
   * Responsive breakpoint for the offcanvas
   */
  responsive?: Breakpoint;

  /**
   * Placement of the offcanvas
   */
  placement?: OffcanvasPlacement;
};

export class DialogRendererBootstrapOffcanvas implements IDialogDomRenderer<DialogOptionsBootstrapOffcanvas> {
  render(host: HTMLElement, requestor: IDialogController, options: DialogOptionsBootstrapOffcanvas = {}): IDialogDom {
    return renderDialog(
      host,
      requestor,
      'drawer',
      drawerClasses(options),
      options.title,
      options.closeLabel ?? 'Close',
      (root) =>
        new Drawer(root, {
          backdrop: options.backdrop ?? true,
          keyboard: options.keyboard ?? true,
          scroll: options.scroll ?? false,
        })
    );
  }
}

export const DialogConfigurationBootstrapOffcanvas = createDialogConfiguration<DialogOptionsBootstrapOffcanvas>(
  noop,
  class {
    renderer = DialogRendererBootstrapOffcanvas;
    options: DialogOptionsBootstrapOffcanvas = {};
  }
);
