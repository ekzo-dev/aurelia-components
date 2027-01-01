import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customAttribute } from 'aurelia';

import { BaseAttribute } from '../base-attribute';

export type BsDropdownItemType = 'item' | 'divider' | 'text' | 'header';

@customAttribute({
  name: 'bs-dropdown-item',
  defaultProperty: 'type',
})
export class BsDropdownItem extends BaseAttribute {
  @bindable({
    set: (value: unknown) => (value === 'divider' || value === 'text' || value === 'header' ? value : 'item'),
  })
  type: BsDropdownItemType = 'item';

  @bindable(coerceBoolean)
  override disabled?: boolean = undefined;

  @bindable(coerceBoolean)
  active: boolean = false;

  typeChanged(value: BsDropdownItemType, previous: BsDropdownItemType): void {
    this.setClass(`menu-${previous}`, false);
    this.setClass(`menu-${value}`);
  }

  get classes(): string[] {
    return [`menu-${this.type}`, this.active ? 'active' : ''].filter(Boolean);
  }
}
