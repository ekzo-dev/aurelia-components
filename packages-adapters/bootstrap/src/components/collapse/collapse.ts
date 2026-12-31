import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customAttribute } from 'aurelia';
import Collapse from 'bootstrap/js/dist/collapse.js';

import { BaseAttribute } from '../base-attribute';

@customAttribute({
  name: 'bs-collapse',
  defaultProperty: 'collapsed',
})
export class BsCollapse extends BaseAttribute {
  @bindable(coerceBoolean)
  collapsed: boolean = true;

  @bindable(coerceBoolean)
  horizontal: boolean = false;

  @bindable()
  parent?: string | Element;

  @bindable()
  toggle: boolean = false;

  attaching() {
    super.attaching();

    // add initial open class
    if (!this.collapsed) {
      this.element.classList.add('show');
    }

    if (this.toggle) void this.#createCollapse().toggle();
  }

  attached() {
    if (this.element.parentElement?.parentElement?.nodeName === 'BS-NAVBAR') {
      this.element.classList.add('navbar-collapse');
      // An initially open disclosure needs true aria-expanded before the
      // first click. Bootstrap initializes associated triggers from .show.
      if (!this.collapsed) this.#createCollapse();
    }
  }

  detaching() {
    super.detaching();
    this.#destroyCollapse();
  }

  collapsedChanged() {
    const collapse = this.#createCollapse();

    void (this.collapsed ? collapse.hide() : collapse.show());
  }

  parentChanged() {
    this.#destroyCollapse();
    this.#createCollapse();
  }

  #createCollapse() {
    return Collapse.getOrCreateInstance(this.element, {
      parent: this.parent,
    });
  }

  #destroyCollapse() {
    Collapse.getInstance(this.element)?.dispose();
  }

  protected get classes(): string[] {
    return ['collapse', this.horizontal ? 'collapse-horizontal' : ''].filter(Boolean);
  }
}
