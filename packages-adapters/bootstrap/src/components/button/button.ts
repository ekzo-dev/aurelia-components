import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customAttribute } from 'aurelia';
import Button from 'bootstrap/js/dist/button.js';

import { TOGGLE } from '../../constants';
import { Size, Variant } from '../../types';
import { isControllerActive } from '../../utils';
import { buttonClasses } from '../../variants';
import { BaseAttribute } from '../base-attribute';

export type ButtonVariant =
  | Variant
  | 'link'
  | 'outline-primary'
  | 'outline-secondary'
  | 'outline-success'
  | 'outline-danger'
  | 'outline-warning'
  | 'outline-info'
  | 'outline-light'
  | 'outline-dark';

const ariaPressed = 'aria-pressed';

const prefix = (name: string) => `btn-${name}`;

@customAttribute({
  name: 'bs-button',
  defaultProperty: 'variant',
})
export class BsButton extends BaseAttribute {
  @bindable()
  variant: ButtonVariant = 'primary';

  @bindable({ type: String })
  size?: Size;

  @bindable(coerceBoolean)
  // Leave native disabled bindings alone unless the attribute supplies a value.
  override disabled?: boolean = undefined;

  @bindable(coerceBoolean)
  active: boolean = false;

  @bindable(coerceBoolean)
  toggleState: boolean = false;

  binding() {
    // The primary property of a bare bs-button receives an empty string.
    if (!this.variant) this.variant = 'primary';
  }

  attaching() {
    super.attaching();
    if (this.toggleState) this.toggleStateChanged(true);
  }

  detaching() {
    if (this.toggleState) this.toggleStateChanged(false);
    super.detaching();
    Button.getInstance(this.element)?.dispose();
  }

  override activeChanged(active: boolean): void {
    super.activeChanged(Boolean(active));
    if (isControllerActive(this) && this.toggleState) this.element.setAttribute(ariaPressed, String(Boolean(active)));
  }

  toggleStateChanged(enabled: boolean): void {
    if (enabled && !isControllerActive(this)) return;

    if (enabled) {
      // Bootstrap's initial aria-pressed pass runs only at DOMContentLoaded.
      this.element.setAttribute(TOGGLE, 'button');
      this.element.setAttribute(ariaPressed, String(this.element.classList.contains('active')));
    } else if (this.element.getAttribute(TOGGLE) === 'button') {
      this.element.removeAttribute(TOGGLE);
      this.element.removeAttribute(ariaPressed);
      this.setClass('active', Boolean(this.active));
    }
  }

  propertyChanged(name: keyof this, newValue?: string | boolean, oldValue?: string | boolean) {
    switch (name) {
      case 'variant':
        this.setClass(buttonClasses(String(oldValue || 'primary')), false);
        this.setClass(buttonClasses(String(newValue || 'primary')));
        break;

      case 'size':
        if (oldValue) this.setClass(prefix(oldValue as string), false);
        if (newValue) this.setClass(prefix(newValue as string));
    }
  }

  toggle() {
    if (isControllerActive(this)) Button.getOrCreateInstance(this.element).toggle();
  }

  get classes(): string[] {
    return [
      ...buttonClasses(this.variant || 'primary'),
      this.size ? prefix(this.size) : '',
      this.active ? 'active' : '',
    ].filter(Boolean);
  }
}
