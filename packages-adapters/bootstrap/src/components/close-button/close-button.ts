import { bindable, customAttribute } from 'aurelia';

import { BaseAttribute } from '../base-attribute';

@customAttribute({ name: 'bs-close-button', defaultProperty: 'white' })
export class BsCloseButton extends BaseAttribute {
  // A bare bs-close-button supplies an empty string, not an opt-in to white.
  @bindable({ set: (value: unknown) => value === true || value === 'true' })
  white: boolean = false;

  whiteChanged(value: boolean): void {
    this.setClass('fg-white', value);
  }

  get classes(): string[] {
    return this.white ? ['btn-close', 'fg-white'] : ['btn-close'];
  }
}
