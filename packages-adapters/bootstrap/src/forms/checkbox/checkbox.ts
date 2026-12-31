import template from './checkbox.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, BindingMode, customElement } from 'aurelia';

import { type ButtonVariant } from '../../components';
import { Size } from '../../types';
import { buttonClasses } from '../../variants';
import { BaseField } from '../base-field';

@customElement({
  name: 'bs-checkbox',
  template,
})
export class BsCheckbox extends BaseField {
  get buttonStyle(): string {
    return buttonClasses(this.buttonVariant).join(' ');
  }

  @bindable({ mode: BindingMode.twoWay })
  checked!: boolean | unknown[];

  @bindable()
  value?: unknown;

  @bindable()
  matcher?: (a: unknown, b: unknown) => boolean;

  @bindable(coerceBoolean)
  inline: boolean = false;

  @bindable({ type: String })
  mode?: 'switch' | 'button';

  @bindable({ type: String })
  buttonSize?: Size;

  @bindable()
  buttonVariant: ButtonVariant = 'primary';

  @bindable(coerceBoolean)
  indeterminate: boolean = false;

  @bindable(coerceBoolean)
  reverse: boolean = false;

  bound() {
    super.bound();
    this.indeterminateChanged();
  }

  indeterminateChanged() {
    this.control.indeterminate = this.indeterminate;
  }

  get classes(): string {
    return [
      this.mode === 'button' ? '' : 'form-field',
      this.inline ? 'd-inline-flex' : '',
      this.reverse ? 'flex-row-reverse' : '',
    ]
      .filter(Boolean)
      .join(' ');
  }
}
