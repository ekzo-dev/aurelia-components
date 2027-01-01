import template from './checkbox.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, BindingMode, customElement, watch } from 'aurelia';

import { type ButtonVariant } from '../../components';
import { Size } from '../../types';
import { buttonClasses } from '../../variants';
import { BaseField } from '../base-field';
import { matchChanged } from '../native-choice';

@customElement({
  name: 'bs-checkbox',
  template,
})
@watch('matcher', matchChanged)
export class BsCheckbox extends BaseField {
  get buttonStyle(): string {
    return buttonClasses(this.buttonVariant || 'primary').join(' ');
  }

  get labelClasses(): string {
    if (this.mode === 'button') {
      const size = this.buttonSize ? ` btn-${this.buttonSize}` : '';

      return `btn-check ${this.buttonStyle}${size}`;
    }

    if (this.mode === 'switch') return 'switch';

    return this.reverse ? 'form-field d-flex flex-row-reverse' : 'form-field';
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

  // Aurelia mutates a bound array in place. The normal checked callback
  // won't run when an item is added, removed or replaced.
  @watch((field: BsCheckbox) => (field.required && Array.isArray(field.checked) ? field.checked.slice() : undefined))
  selectionChanged() {
    this.refreshValidation();
  }

  get classes(): string {
    return [
      this.mode === 'button' ? '' : 'form-field',
      this.inline ? 'd-inline-grid' : '',
      this.mode === 'switch' && this.reverse ? 'switch-reverse' : '',
    ]
      .filter(Boolean)
      .join(' ');
  }
}
