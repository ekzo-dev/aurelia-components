import template from './accordion.html';

import type { BsAccordionItem } from '.';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, children, customElement, ICustomElementViewModel, watch } from 'aurelia';

@customElement({
  name: 'bs-accordion',
  template,
})
@watch(
  (self: BsAccordion) => (self.alwaysOpen ? [] : self.items.map((item) => item.collapsed)),
  (current, previous, self) => self.itemExpanded(current, previous)
)
export class BsAccordion implements ICustomElementViewModel {
  @bindable(coerceBoolean)
  flush: boolean = false;

  @bindable(coerceBoolean)
  alwaysOpen: boolean = false;

  @children('bs-accordion-item')
  items!: BsAccordionItem[];

  itemExpanded(newValue: boolean[], oldValue: boolean[]) {
    // On first bind or leaving always-open mode, keep the current panels
    // until the user opens a different one.
    if (oldValue.length === 0) return;

    const expanded = newValue.findIndex((v, i) => !v && v !== oldValue[i]);

    if (expanded >= 0) {
      this.items.forEach((item, i) => {
        if (i !== expanded) item.collapsed = true;
      });
    }
  }
}
