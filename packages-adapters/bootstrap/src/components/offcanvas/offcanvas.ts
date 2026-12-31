import template from './offcanvas.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement, ICustomElementViewModel } from 'aurelia';
import Drawer from 'bootstrap/js/dist/drawer.js';

import { Breakpoint } from '../../types';
import { coerceBooleanOrString } from '../../utils';
import { BsCloseButton } from '../close-button';

export type OffcanvasPlacement = 'start' | 'end' | 'top' | 'bottom';

export function drawerClasses(options: { responsive?: Breakpoint; placement?: OffcanvasPlacement }): string {
  const prefix = options.responsive ? options.responsive.replace('xxl', '2xl') + ':' : '';

  return prefix + 'drawer drawer-' + (options.placement ?? 'start');
}

@customElement({
  name: 'bs-offcanvas',
  template,
  dependencies: [BsCloseButton],
})
export class BsOffcanvas implements ICustomElementViewModel {
  @bindable()
  title?: string;

  @bindable(coerceBoolean)
  scroll: boolean = false;

  @bindable(coerceBooleanOrString('static'))
  backdrop: boolean | 'static' = true;

  @bindable(coerceBoolean)
  keyboard: boolean = true;

  @bindable()
  responsive?: Breakpoint;

  @bindable()
  placement?: OffcanvasPlacement = 'start';

  @bindable() closeLabel = 'Close';
  private root!: HTMLDialogElement;
  private instance?: Drawer;

  get classes(): string {
    return drawerClasses(this);
  }

  show(): Promise<void> {
    if (!this.root?.isConnected) return Promise.resolve();

    if (!this.root.open) {
      this.instance?.dispose();
      this.instance = new Drawer(this.root, {
        backdrop: this.backdrop,
        keyboard: this.keyboard,
        scroll: this.scroll,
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
