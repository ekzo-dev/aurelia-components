import template from './progress.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement } from 'aurelia';

import { Background } from '../../types';
import { theme } from '../../variants';

@customElement({
  name: 'bs-progress',
  template,
})
export class BsProgress {
  @bindable()
  value: number = 0;

  @bindable()
  label: string = '';

  @bindable()
  background?: Background;

  @bindable(coerceBoolean)
  striped: boolean = false;

  @bindable(coerceBoolean)
  animated: boolean = false;

  get percent(): number {
    return Math.max(0, Math.min(100, Number(this.value) || 0));
  }

  get barClass(): string {
    const { background } = this;

    if (!background) return '';
    if (background === 'white' || background === 'transparent') return 'bg-' + background;

    return theme(background);
  }
}
