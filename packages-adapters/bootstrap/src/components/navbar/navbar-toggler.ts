import template from './navbar-toggler.html';

import { bindable, customElement, ICustomElementViewModel } from 'aurelia';

import { TOGGLE } from '../../constants';

@customElement({
  name: 'bs-navbar-toggler',
  template,
})
export class BsNavbarToggler implements ICustomElementViewModel {
  @bindable()
  target?: string;

  @bindable()
  label = 'Toggle navigation';

  private readonly _button!: HTMLButtonElement;

  attaching(): void {
    this._button.setAttribute(TOGGLE, 'collapse');
  }

  detaching(): void {
    // Bootstrap delegates clicks from document. A retiring button can still
    // receive a click after the panel has disposed its Collapse instance.
    this._button.removeAttribute(TOGGLE);
  }

  // Bootstrap takes a CSS selector. ARIA takes a bare ID, never a selector.
  get controls(): string | null {
    return this.target && /^#[\w-]+$/.test(this.target) ? this.target.slice(1) : null;
  }
}
