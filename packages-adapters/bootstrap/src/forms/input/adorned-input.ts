import { bindable, customElement } from 'aurelia';

import { BsInput } from './input';
import { adorned } from './templates';

const types = ['text', 'search', 'email', 'tel', 'url', 'password', 'number'] as const;

type AdornedType = (typeof types)[number];

function textType(value: unknown): AdornedType {
  const name = value == null || value === '' ? 'text' : String(value).toLowerCase();
  const type = types.find((candidate) => candidate === name);

  if (!type) throw new TypeError(`bs-adorned-input does not support type="${name}". Use bs-input instead.`);

  return type;
}

@customElement({
  name: 'bs-adorned-input',
  template: adorned,
})
export class BsAdornedInput extends BsInput {
  @bindable({ set: textType })
  override type: AdornedType = 'text';

  override get classes(): string {
    return this.validityClass ? `form-ghost ${this.validityClass}` : 'form-ghost';
  }

  focusInput(event: MouseEvent): void {
    // A click can land on the common ancestor after a drag off a button.
    // Only the start of a primary press on the field itself belongs to us.
    if (event.target !== event.currentTarget || event.button !== 0 || this.control.disabled) return;
    event.preventDefault();
    this.control.focus();
  }
}
