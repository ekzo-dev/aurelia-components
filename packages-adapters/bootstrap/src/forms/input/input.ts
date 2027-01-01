import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, BindingMode, customElement } from 'aurelia';

import { Size } from '../../types';
import { uniqueId } from '../../utils';
import { BaseField } from '../base-field';

import { plain } from './templates';

type HTMLInputBase = Partial<Omit<HTMLInputElement, 'form' | 'autocomplete'> & { form: string; autocomplete: string }>;

@customElement({
  name: 'bs-input',
  template: plain,
})
export class BsInput extends BaseField implements HTMLInputBase {
  @bindable()
  ariaLabel?: string;

  @bindable()
  type: string = 'text';

  @bindable()
  inputmode?: string;

  @bindable({ mode: BindingMode.twoWay })
  value!: string;

  @bindable({ mode: BindingMode.twoWay })
  files?: FileList;

  @bindable()
  minlength?: number;

  @bindable()
  maxlength?: number;

  @bindable()
  min?: string;

  @bindable()
  max?: string;

  @bindable()
  step?: string;

  @bindable(coerceBoolean)
  multiple: boolean = false;

  @bindable()
  pattern?: string;

  @bindable()
  accept?: string;

  @bindable(coerceBoolean)
  floatingLabel: boolean = this.config.floatingLabels;

  @bindable()
  placeholder?: string;

  @bindable(coerceBoolean)
  readonly: boolean = false;

  @bindable()
  size?: number;

  @bindable()
  bsSize?: Size;

  @bindable()
  datalist?: string[];

  @bindable()
  autocomplete?: string;

  readonly datalistId: string = uniqueId();

  valueChanged(): void {
    if (this.control?.type === 'file') {
      this.files = this.control.files ?? undefined;
    }
  }

  get classes(): string {
    return [this.shellClasses, this.validityClass].filter(Boolean).join(' ');
  }

  get shellClasses(): string {
    const base = this.type === 'range' ? 'form-range-input' : `form-control${this.readonly ? '-plaintext' : ''}`;

    return this.bsSize ? `${base} form-control-${this.bsSize}` : base;
  }

  protected get validityClass(): string {
    return this.valid === false ? 'is-invalid' : this.valid === true ? 'is-valid' : '';
  }
}
