import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customAttribute } from 'aurelia';
import Tab from 'bootstrap/js/dist/tab.js';

import { TOGGLE } from '../../constants';
import { BaseAttribute } from '../base-attribute';

@customAttribute('bs-tab-pane')
export class BsTabPane extends BaseAttribute {
  @bindable()
  for!: string;

  @bindable(coerceBoolean)
  fade: boolean = true;

  private tab?: HTMLElement;

  attaching() {
    super.attaching();

    if (!this.element.id) {
      this.element.setAttribute('id', `${this.for}-pane`);
    }
  }

  attached() {
    this.createTab();
  }

  detaching() {
    super.detaching();
    this.destroyTab();
  }

  fadeChanged(newValue: boolean) {
    this.setClass('tab-pane-instant', !newValue);
  }

  show() {
    if (this.tab) void Tab.getOrCreateInstance(this.tab).show();
  }

  get classes(): string[] {
    return ['tab-pane', this.fade ? '' : 'tab-pane-instant'].filter(Boolean);
  }

  private createTab() {
    const tab = this.element.ownerDocument.getElementById(this.for);

    if (tab) {
      tab.setAttribute(TOGGLE, 'tab');
      tab.setAttribute('data-bs-target', `#${this.element.id}`);

      if (tab.classList.contains('active')) {
        this.setClass(['show', 'active']);
      }

      this.tab = tab;
    } else {
      console.error(`Tab nav-link #${this.for} not found for tab-pane`);
    }
  }

  private destroyTab() {
    this.tab?.removeAttribute(TOGGLE);
    if (this.tab) Tab.getInstance(this.tab)?.dispose();
    this.tab = undefined;
  }
}
