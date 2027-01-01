import type { Breakpoint } from '../../types';

import { createDialogConfiguration, IDialogController, IDialogDom, IDialogDomRenderer } from '@aurelia/dialog';
import { noop } from 'aurelia';

import { DialogDom, type DialogOptions } from '../dialog-dom';

import { createDrawer, drawerClasses, OffcanvasPlacement } from './offcanvas';

export type DialogOptionsBootstrapOffcanvas = DialogOptions & {
  /**
   * Allow body scrolling while the offcanvas is open
   */
  scroll?: boolean;

  /**
   * @deprecated Ignored. DialogService always opens an overlay.
   * Use a responsive bs-offcanvas element for inline content.
   */
  responsive?: Breakpoint;

  /**
   * Placement of the offcanvas
   */
  placement?: OffcanvasPlacement;
};

export class DialogRendererBootstrapOffcanvas implements IDialogDomRenderer<DialogOptionsBootstrapOffcanvas> {
  render(host: HTMLElement, requestor: IDialogController, options: DialogOptionsBootstrapOffcanvas = {}): IDialogDom {
    return new DialogDom(host, requestor, options, {
      kind: 'drawer',
      // Bootstrap won't open an inline drawer. A service dialog must remain
      // dismissible at every width, including after a resize.
      classes: drawerClasses({ placement: options.placement }),
      create: (root) => createDrawer(root, options),
    });
  }
}

export const DialogConfigurationBootstrapOffcanvas = createDialogConfiguration<DialogOptionsBootstrapOffcanvas>(
  noop,
  class {
    renderer = DialogRendererBootstrapOffcanvas;
    options: DialogOptionsBootstrapOffcanvas = {};
  }
);
