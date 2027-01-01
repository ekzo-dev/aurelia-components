import template from './textarea.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, BindingMode, customElement } from 'aurelia';

import { Size } from '../../types';
import { BaseField } from '../base-field';

@customElement({
  name: 'bs-textarea',
  template,
})
export class BsTextarea extends BaseField<HTMLTextAreaElement> {
  @bindable({ mode: BindingMode.twoWay })
  value!: string;

  @bindable()
  rows: number = 3;

  @bindable(coerceBoolean)
  floatingLabel: boolean = this.config.floatingLabels;

  @bindable()
  placeholder?: string;

  @bindable()
  maxlength?: number;

  @bindable()
  minlength?: number;

  @bindable()
  size?: Size;

  @bindable()
  autocomplete?: string;
}
