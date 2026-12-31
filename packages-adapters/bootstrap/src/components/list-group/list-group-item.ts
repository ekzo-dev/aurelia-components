import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customAttribute } from 'aurelia';

import { Variant } from '../../types';
import { theme } from '../../variants';
import { BaseAttribute } from '../base-attribute';

const prefix = (name: string) => `list-group-item-${name}`;

@customAttribute({
  name: 'bs-list-group-item',
  defaultProperty: 'variant',
})
export class BsListGroupItem extends BaseAttribute {
  @bindable()
  variant?: Variant;

  @bindable(coerceBoolean)
  action: boolean = false;

  @bindable(coerceBoolean)
  disabled: boolean = false;

  @bindable(coerceBoolean)
  active: boolean = false;

  propertyChanged(name: keyof this, newValue?: string | boolean, oldValue?: string | boolean) {
    switch (name) {
      case 'variant':
        if (oldValue) this.setClass(theme(String(oldValue)), false);
        if (newValue) this.setClass(theme(String(newValue)));
        break;

      case 'action':
        this.setClass(prefix('action'), newValue as boolean);
    }
  }

  get classes(): string[] {
    return [
      'list-group-item',
      this.disabled ? 'disabled' : '',
      this.active ? 'active' : '',
      this.action ? prefix('action') : '',
      this.variant ? theme(this.variant) : '',
    ].filter(Boolean);
  }
}
