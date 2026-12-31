import template from './badge.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement } from 'aurelia';

import { Variant } from '../../types';
import { theme } from '../../variants';

@customElement({
  name: 'bs-badge',
  template,
})
export class BsBadge {
  @bindable()
  variant: Variant = 'primary';

  @bindable(coerceBoolean)
  pill: boolean = false;

  readonly theme = theme;
}
