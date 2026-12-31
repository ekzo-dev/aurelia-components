import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customAttribute } from 'aurelia';

import { BaseAttribute } from '../base-attribute';

@customAttribute('bs-navbar-nav')
export class BsNavbarNav extends BaseAttribute {
  @bindable(coerceBoolean)
  scroll: boolean = false;

  scrollChanged(value: boolean): void {
    this.setClass('au-navbar-scroll', value);
  }

  get classes(): string[] {
    return this.scroll ? ['navbar-nav', 'au-navbar-scroll'] : ['navbar-nav'];
  }
}
