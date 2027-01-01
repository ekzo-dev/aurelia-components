import template from './radio-group.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, BindingMode, children, customElement, watch } from 'aurelia';

import { ButtonVariant } from '../../components';
import { Size } from '../../types';
import { uniqueId } from '../../utils';
import { BaseField } from '../base-field';
import { normalizeOptions } from '../options';

import { BsRadio } from './radio';

export interface IRadioOption<T = unknown> {
  value: T;
  text: string;
  disabled?: boolean;
}

@customElement({
  name: 'bs-radio-group',
  template,
  dependencies: [BsRadio],
})
export class BsRadioGroup extends BaseField {
  @bindable({ mode: BindingMode.twoWay })
  checked!: unknown;

  @bindable()
  options: Array<IRadioOption> | Array<readonly [unknown, string]> | Record<string, string> = [];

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

  @children('bs-radio')
  private readonly _radios!: readonly BsRadio[];

  // Watch the option keys, not DOM mutations: a surviving radio can become
  // invalid when a peer changes even if the checked value stays the same.
  @watch((group: BsRadioGroup) => group.required && group.radioOptions.map((option) => option.value))
  membershipChanged(): void {
    // Repeated rows may move; let each bound field recheck after rendering.
    for (const radio of this._radios) radio.refreshValidation();
  }

  binding() {
    this.name ??= uniqueId();
  }

  get radioOptions(): IRadioOption[] {
    return normalizeOptions(this.options);
  }

  // Show one message, at the end of the group. A disabled radio has no
  // native validation message, even when the group requires a selection.
  get feedbackIndex(): number {
    const options = this.radioOptions;
    let index = options.length - 1;

    while (index >= 0 && options[index].disabled) index--;

    return index < 0 ? options.length - 1 : index;
  }
}
