import template from './navbar.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement, ICustomElementViewModel } from 'aurelia';

import { Breakpoint } from '../../types';
import { responsiveClass } from '../../variants';

export type NavbarExpand = Breakpoint | 'always';

@customElement({
  name: 'bs-navbar',
  template,
})
export class BsNavbar implements ICustomElementViewModel {
  @bindable({ type: String })
  expand?: NavbarExpand;

  @bindable(coerceBoolean)
  dark: boolean = false;

  get classes(): string {
    return ['navbar', responsiveClass('navbar-expand', this.expand)].filter(Boolean).join(' ');
  }
}
