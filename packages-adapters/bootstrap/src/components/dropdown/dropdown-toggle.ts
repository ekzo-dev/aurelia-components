import { bindable, customAttribute } from 'aurelia';

import { TOGGLE } from '../../constants';
import { BaseAttribute } from '../base-attribute';

@customAttribute('bs-dropdown-toggle')
export class BsDropdownToggle extends BaseAttribute {
  // TODO: Aurelia bug, set to "" when not explicitly defined (treated as primary attribute)
  // @bindable(coerceBoolean)
  @bindable()
  split: boolean = false;

  @bindable()
  arrow: boolean = true;

  attaching() {
    super.attaching();
    this.element.setAttribute(TOGGLE, 'menu');
    this.element.setAttribute('aria-expanded', 'false');
  }

  detaching() {
    super.detaching();
    this.element.removeAttribute(TOGGLE);
    this.element.removeAttribute('aria-expanded');
  }

  propertyChanged(name: keyof this, newValue: boolean): void {
    this.setClass(`menu-toggle${name === 'split' ? '-split' : ''}`, newValue);
  }

  get classes(): string[] {
    return [this.arrow ? 'menu-toggle' : '', this.split ? 'menu-toggle-split' : ''].filter(Boolean);
  }
}
