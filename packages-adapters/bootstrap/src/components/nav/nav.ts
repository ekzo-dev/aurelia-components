import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customAttribute } from 'aurelia';

import { BaseAttribute } from '../base-attribute';

export type NavType = 'tabs' | 'pills';
export type NavFill = 'fill' | 'justified';

@customAttribute({ name: 'bs-nav', defaultProperty: 'type' })
export class BsNav extends BaseAttribute {
  @bindable()
  type?: NavType;

  @bindable()
  fill?: NavFill;

  propertyChanged(key: keyof this, value?: NavType | NavFill, previous?: NavType | NavFill): void {
    if (key !== 'type' && key !== 'fill') return;
    if (previous) this.setClass(`nav-${previous}`, false);
    if (value) this.setClass(`nav-${value}`);
  }

  get classes(): string[] {
    return ['nav', this.type ? `nav-${this.type}` : '', this.fill ? `nav-${this.fill}` : ''].filter(Boolean);
  }
}

@customAttribute('bs-nav-item')
export class BsNavItem extends BaseAttribute {
  get classes(): string[] {
    return ['nav-item'];
  }
}

@customAttribute('bs-nav-link')
export class BsNavLink extends BaseAttribute {
  @bindable(coerceBoolean)
  active: boolean = false;

  @bindable(coerceBoolean)
  override disabled?: boolean = undefined;

  get classes(): string[] {
    return ['nav-link', this.active ? 'active' : ''].filter(Boolean);
  }
}
