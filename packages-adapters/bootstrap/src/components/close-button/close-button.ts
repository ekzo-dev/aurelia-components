import { bindable, customAttribute } from 'aurelia';

import { BaseAttribute } from '../base-attribute';

@customAttribute('bs-close-button')
export class BsCloseButton extends BaseAttribute {
  @bindable()
  white: boolean = false;

  whiteChanged(value: boolean): void {
    this.setClass('fg-white', value);
  }

  get classes(): string[] {
    return this.white ? ['btn-close', 'fg-white'] : ['btn-close'];
  }
}
