import template from './pagination-item.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement } from 'aurelia';

@customElement({
  name: 'bs-pagination-item',
  template,
})
export class BsPaginationItem {
  /** Accessible name when the projected content is an icon. */
  @bindable()
  label?: string;

  @bindable(coerceBoolean)
  disabled: boolean = false;

  @bindable(coerceBoolean)
  active: boolean = false;
}
