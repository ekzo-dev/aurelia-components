import template from './offcanvas.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement } from 'aurelia';
import Drawer from 'bootstrap/js/dist/drawer.js';

import { Breakpoint } from '../../types';
import { BsCloseButton } from '../close-button';
import { DialogElement, type DialogOptions } from '../dialog-dom';

export type OffcanvasPlacement = 'start' | 'end' | 'top' | 'bottom';

export function createDrawer(root: HTMLDialogElement, options: DialogOptions & { scroll?: boolean }): Drawer {
  return new Drawer(root, {
    backdrop: options.backdrop ?? true,
    keyboard: options.keyboard ?? true,
    scroll: options.scroll ?? false,
  });
}

export function drawerClasses(options: { responsive?: Breakpoint; placement?: OffcanvasPlacement }): string {
  const prefix = options.responsive ? options.responsive.replace('xxl', '2xl') + ':' : '';

  return prefix + 'drawer drawer-' + (options.placement ?? 'start');
}

@customElement({
  name: 'bs-offcanvas',
  template,
  dependencies: [BsCloseButton],
})
export class BsOffcanvas extends DialogElement {
  @bindable(coerceBoolean)
  scroll: boolean = false;

  @bindable()
  responsive?: Breakpoint;

  @bindable()
  placement?: OffcanvasPlacement = 'start';

  get classes(): string {
    return drawerClasses(this);
  }

  protected _create(root: HTMLDialogElement): Drawer {
    return createDrawer(root, this);
  }
}
