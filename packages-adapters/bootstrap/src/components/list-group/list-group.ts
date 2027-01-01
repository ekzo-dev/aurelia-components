import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customAttribute } from 'aurelia';

import { Breakpoint } from '../../types';
import { responsiveClass } from '../../variants';
import { BaseAttribute } from '../base-attribute';

export type BsListGroupHorizontal = Breakpoint | 'always';

const horizontalClass = 'list-group-horizontal';

const prefix = (name: string) => `list-group-${name}`;

@customAttribute('bs-list-group')
export class BsListGroup extends BaseAttribute {
  @bindable({ type: String })
  horizontal?: BsListGroupHorizontal;

  @bindable(coerceBoolean)
  flush: boolean = false;

  @bindable(coerceBoolean)
  numbered: boolean = false;

  horizontalChanged(value?: BsListGroupHorizontal, previous?: BsListGroupHorizontal): void {
    if (previous) this.setClass(responsiveClass(horizontalClass, previous), false);
    if (value) this.setClass(responsiveClass(horizontalClass, value));
  }

  flushChanged(value = false): void {
    this.setClass(prefix('flush'), value);
  }

  numberedChanged(value = false): void {
    this.setClass(prefix('numbered'), value);
  }

  protected get classes(): string[] {
    return [
      'list-group',
      this.flush ? prefix('flush') : '',
      this.numbered ? prefix('numbered') : '',
      responsiveClass(horizontalClass, this.horizontal),
    ].filter(Boolean);
  }
}
