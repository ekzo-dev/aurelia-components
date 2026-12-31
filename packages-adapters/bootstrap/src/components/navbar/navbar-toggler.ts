import template from './navbar-toggler.html';

import { bindable, customElement, ICustomElementViewModel } from 'aurelia';

@customElement({
  name: 'bs-navbar-toggler',
  template,
})
export class BsNavbarToggler implements ICustomElementViewModel {
  @bindable()
  target?: string;

  @bindable()
  label = 'Toggle navigation';

  // Bootstrap takes a CSS selector. ARIA takes a bare ID, never a selector.
  get controls(): string | null {
    return this.target && /^#[\w-]+$/.test(this.target) ? this.target.slice(1) : null;
  }
}
