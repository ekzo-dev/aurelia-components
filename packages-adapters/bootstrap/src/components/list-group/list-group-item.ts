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
  override disabled?: boolean = undefined;

  @bindable(coerceBoolean)
  active: boolean = false;

  variantChanged(value?: Variant, previous?: Variant): void {
    if (previous) this.setClass(theme(previous), false);
    if (value) this.setClass(theme(value));
  }

  actionChanged(value = false): void {
    this.setClass(prefix('action'), value);
  }

  get classes(): string[] {
    return [
      'list-group-item',
      this.active ? 'active' : '',
      this.action ? prefix('action') : '',
      this.variant ? theme(this.variant) : '',
    ].filter(Boolean);
  }
}
