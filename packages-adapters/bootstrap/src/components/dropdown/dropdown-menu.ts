import template from './dropdown-menu.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement, ICustomElementViewModel, resolve } from 'aurelia';
import Menu, { type MenuConfig } from 'bootstrap/js/dist/menu.js';

export type DropdownAlign = 'end' | 'sm-start' | 'md-start' | 'lg-start' | 'xl-start' | 'xxl-start';

@customElement({ name: 'bs-dropdown-menu', template })
export class BsDropdownMenu implements ICustomElementViewModel {
  @bindable() autoClose: MenuConfig['autoClose'] = true;
  @bindable() boundary: MenuConfig['boundary'] = 'clippingParents';
  @bindable() display: 'dynamic' | 'static' = 'dynamic';
  @bindable() offset: MenuConfig['offset'] = [0, 2];
  @bindable() reference: MenuConfig['reference'] = 'toggle';
  @bindable() floatingConfig: MenuConfig['floatingConfig'] = null;
  @bindable() container: MenuConfig['container'] = false;
  @bindable() placement?: string;
  @bindable() strategy?: 'absolute' | 'fixed';
  @bindable() align?: DropdownAlign;
  @bindable() trigger?: HTMLElement;
  @bindable(coerceBoolean) dark = false;

  /** @deprecated Only the old positioning strategy is portable. Use strategy instead. */
  @bindable() popperConfig?: { strategy?: string } | (() => { strategy?: string });

  private readonly element = resolve(HTMLElement);
  private menu?: Menu;

  attached(): void {
    this.connect();
  }

  detaching(): void {
    this.disconnect();
  }

  propertyChanged(key: keyof this): void {
    if (!this.menu || key === 'dark') return;
    this.disconnect();
    this.connect();
  }

  show(): Promise<void> {
    return this.menu?.show() ?? Promise.resolve();
  }

  hide(): Promise<void> {
    return this.menu?.hide() ?? Promise.resolve();
  }

  toggle(): Promise<void> {
    return this.menu?.toggle() ?? Promise.resolve();
  }

  update(): void {
    this.menu?.update();
  }

  private connect(): void {
    const parent = this.element.parentElement;
    // A disabled trigger still owns this menu when it is re-enabled.
    const trigger = this.trigger ?? parent?.querySelector<HTMLElement>(':scope > [data-bs-toggle="menu"]');

    if (!trigger || !parent) throw new Error('bs-dropdown-menu requires a sibling bs-dropdown-toggle or trigger.bind');

    const old = typeof this.popperConfig === 'function' ? this.popperConfig() : this.popperConfig;
    const strategy = this.strategy ?? old?.strategy ?? (parent.closest('dialog, .popover-body') ? 'fixed' : 'absolute');
    const direction = parent.closest<HTMLElement>('[data-menu-side]');
    const side = direction?.dataset.menuSide ?? 'bottom';
    const align = this.align;
    const placement = align?.endsWith('-start')
      ? side + '-end ' + align.split('-')[0].replace('xxl', '2xl') + ':' + side + '-start'
      : side + (direction?.hasAttribute('data-menu-center') ? '' : align === 'end' ? '-end' : '-start');

    this.menu = new Menu(trigger, {
      menu: this.element,
      autoClose: this.autoClose,
      boundary: this.boundary,
      container: this.container,
      display: this.display,
      offset: this.offset,
      placement: this.placement ?? placement,
      reference: this.reference,
      strategy,
      floatingConfig: this.floatingConfig,
    });
  }

  private disconnect(): void {
    if (!this.menu) return;
    // hide synchronously resets the trigger and aria-expanded; dispose releases
    // observer subscriptions, restores moved content and cancels pending work.
    void this.menu.hide();
    this.menu.dispose();
    this.menu = undefined;
  }
}
