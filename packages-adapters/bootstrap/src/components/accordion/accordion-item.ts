import template from './accordion-item.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, BindingMode, customElement, ICustomElementViewModel } from 'aurelia';

import { uniqueId } from '../../utils';
import { BsCollapse } from '../collapse';

@customElement({
  name: 'bs-accordion-item',
  template,
  dependencies: [BsCollapse],
})
export class BsAccordionItem implements ICustomElementViewModel {
  @bindable()
  header?: string;

  @bindable({ ...coerceBoolean, mode: BindingMode.twoWay })
  collapsed: boolean = true;

  @bindable(coerceBoolean)
  lazy: boolean = false;

  readonly panelId = uniqueId();

  render: boolean = true;

  binding() {
    this.render = !this.lazy || !this.collapsed;
  }

  collapsedChanged(value: boolean): void {
    if (!value) this.render = true;
  }

  lazyChanged() {
    if (!this.render) {
      this.render = !this.lazy || !this.collapsed;
    }
  }

  onHeaderClick() {
    this.render = true;
    this.collapsed = !this.collapsed;
  }
}
