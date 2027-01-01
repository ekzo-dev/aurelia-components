import template from './radio.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, BindingMode, customElement, watch } from 'aurelia';

import { ButtonVariant } from '../../components';
import { Size } from '../../types';
import { buttonClasses } from '../../variants';
import { BaseField } from '../base-field';
import { matchChanged } from '../native-choice';

@customElement({
  name: 'bs-radio',
  template,
})
@watch('matcher', matchChanged)
export class BsRadio extends BaseField {
  get buttonStyle(): string {
    return buttonClasses(this.buttonVariant || 'primary').join(' ');
  }

  @bindable({ mode: BindingMode.twoWay })
  checked!: unknown;

  @bindable()
  value?: unknown;

  @bindable()
  matcher?: (a: unknown, b: unknown) => boolean;

  @bindable(coerceBoolean)
  inline: boolean = false;

  @bindable({ type: String })
  mode?: 'button';

  @bindable({ type: String })
  buttonSize?: Size;

  @bindable()
  buttonVariant: ButtonVariant = 'primary';
}
