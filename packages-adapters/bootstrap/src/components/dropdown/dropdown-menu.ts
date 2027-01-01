import template from './dropdown-menu.html';

import type { BsDropdown } from './dropdown';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, CustomAttribute, customElement, ICustomElementViewModel, resolve, watch } from 'aurelia';
import Menu, { type MenuConfig } from 'bootstrap/js/dist/menu.js';

export type DropdownAlign = 'end' | 'sm-start' | 'md-start' | 'lg-start' | 'xl-start' | 'xxl-start';

// Convert literal "false"/"true" without losing an "outside" policy or selector.
const booleanOption = { set: (value: unknown) => coerceBoolean.set(value) ?? value };

@customElement({ name: 'bs-dropdown-menu', template })
export class BsDropdownMenu implements ICustomElementViewModel {
  @bindable(booleanOption) autoClose: MenuConfig['autoClose'] = true;
  @bindable() boundary: MenuConfig['boundary'] = 'clippingParents';
  @bindable() display: 'dynamic' | 'static' = 'dynamic';
  @bindable() offset: MenuConfig['offset'] = [0, 2];
  @bindable() reference: MenuConfig['reference'] = 'toggle';
  @bindable() floatingConfig: MenuConfig['floatingConfig'] = null;
  @bindable(booleanOption) container: MenuConfig['container'] = false;
  @bindable() placement?: string;
  @bindable() strategy?: 'absolute' | 'fixed';
  @bindable() align?: DropdownAlign;
  @bindable() trigger?: HTMLElement;
  @bindable(coerceBoolean) dark = false;

  /** @deprecated Only the old positioning strategy is portable. Use strategy instead. */
  @bindable() popperConfig?: { strategy?: string } | (() => { strategy?: string });

  private readonly _element = resolve(HTMLElement);
  private _dropdown?: BsDropdown;
  private _connection?: { menu: Menu; trigger: HTMLElement };

  attached(): void {
    this._dropdown = CustomAttribute.closest<BsDropdown>(this._element, 'bs-dropdown')?.viewModel;
    this._connect();
  }

  detaching(): void {
    this._disconnect();
    this._dropdown = undefined;
  }

  propertyChanged(key: keyof this): void {
    if (key !== 'dark' && key !== 'placement' && key !== 'align') this._reconnect();
  }

  show(): Promise<void> {
    return this._connection?.menu.show() ?? Promise.resolve();
  }

  hide(): Promise<void> {
    return this._connection?.menu.hide() ?? Promise.resolve();
  }

  toggle(): Promise<void> {
    return this._connection?.menu.toggle() ?? Promise.resolve();
  }

  update(): void {
    this._connection?.menu.update();
  }

  // The host can change direction independently of the menu. Observe the
  // actual placement so an explicit override is not disturbed by host changes.
  private get _resolvedPlacement(): string {
    if (this.placement) return this.placement;
    const side = this._dropdown?.side ?? 'bottom';
    const align = this.align;

    if (align?.endsWith('-start')) {
      const breakpoint = align.split('-')[0].replace('xxl', '2xl');

      return `${side}-end ${breakpoint}:${side}-start`;
    }

    return this._dropdown?.center ? side : side + (align === 'end' ? '-end' : '-start');
  }

  @watch('_resolvedPlacement', { flush: 'sync' })
  private _reconnect(): void {
    if (!this._connection) return;
    this._disconnect();
    this._connect();
  }

  private _connect(): void {
    const parent = this._element.parentElement;
    // A disabled trigger still owns this menu when it is re-enabled.
    const trigger = this.trigger ?? parent?.querySelector<HTMLElement>(':scope > [data-bs-toggle="menu"]');

    if (!trigger || !parent) throw new Error('bs-dropdown-menu requires a sibling bs-dropdown-toggle or trigger.bind');

    const old = typeof this.popperConfig === 'function' ? this.popperConfig() : this.popperConfig;
    const strategy = this.strategy ?? old?.strategy ?? (parent.closest('dialog, .popover-body') ? 'fixed' : 'absolute');

    const menu = new Menu(trigger, {
      menu: this._element,
      autoClose: this.autoClose,
      boundary: this.boundary,
      container: this.container,
      display: this.display,
      offset: this.offset,
      placement: this._resolvedPlacement,
      reference: this.reference,
      strategy,
      floatingConfig: this.floatingConfig,
    });

    this._connection = { menu, trigger };
  }

  private _disconnect(): void {
    if (!this._connection) return;
    const { menu, trigger } = this._connection;

    this._connection = undefined;
    void menu.hide();
    menu.dispose();

    // A disabled trigger or canceled hide can leave .show behind even after
    // dispose. A later attachment must not inherit that dead instance's state.
    if (this._element.classList.contains('show')) {
      this._element.classList.remove('show');
      trigger.classList.remove('show');
      trigger.parentElement?.classList.remove('show');
      if (trigger.hasAttribute('aria-expanded')) trigger.setAttribute('aria-expanded', 'false');
    }

    this._element.removeAttribute('data-bs-placement');
    this._element.removeAttribute('data-bs-display');
  }
}
