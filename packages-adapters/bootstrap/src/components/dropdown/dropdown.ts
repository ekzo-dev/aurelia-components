import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customAttribute } from 'aurelia';

import { BaseAttribute } from '../base-attribute';

export type BsDropdownDirection = 'down' | 'up' | 'end' | 'start';

@customAttribute({
  name: 'bs-dropdown',
  defaultProperty: 'direction',
})
export class BsDropdown extends BaseAttribute {
  @bindable()
  direction: BsDropdownDirection = 'down';

  @bindable(coerceBoolean)
  center: boolean = false;

  binding() {
    // set default variant because primary attribute has "" default value
    if (!this.direction) this.direction = 'down';
  }

  attaching(): void {
    super.attaching();
    this.centerChanged(this.center);
    this.directionChanged(this.direction);
  }

  detaching(): void {
    this.element.removeAttribute('data-menu-center');
    this.element.removeAttribute('data-menu-side');
    super.detaching();
  }

  centerChanged(value: boolean): void {
    this.element.toggleAttribute('data-menu-center', value);
  }

  directionChanged(value: BsDropdownDirection): void {
    this.element.dataset.menuSide = value === 'down' ? 'bottom' : value === 'up' ? 'top' : value;
  }

  get classes(): string[] {
    return ['position-relative'];
  }
}
