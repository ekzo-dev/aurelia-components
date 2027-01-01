import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customAttribute } from 'aurelia';

import { BaseAttribute } from '../base-attribute';

export type BsDropdownDirection = 'down' | 'up' | 'end' | 'start';

@customAttribute({
  name: 'bs-dropdown',
  defaultProperty: 'direction',
})
export class BsDropdown extends BaseAttribute {
  @bindable({ set: (value: unknown) => (value === 'up' || value === 'end' || value === 'start' ? value : 'down') })
  direction: BsDropdownDirection = 'down';

  @bindable(coerceBoolean)
  center: boolean = false;

  get side(): string {
    return this.direction === 'down' ? 'bottom' : this.direction === 'up' ? 'top' : this.direction;
  }

  get classes(): string[] {
    return ['position-relative'];
  }
}
