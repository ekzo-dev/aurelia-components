import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customAttribute } from 'aurelia';
import Tab from 'bootstrap/js/dist/tab.js';

import { TOGGLE } from '../../constants';
import { BaseAttribute } from '../base-attribute';

@customAttribute({ name: 'bs-tab-pane', defaultProperty: 'for' })
export class BsTabPane extends BaseAttribute {
  @bindable()
  for!: string;

  @bindable(coerceBoolean)
  fade: boolean = true;

  private _tab?: HTMLElement;
  private _initiallyActive = false;

  attaching() {
    super.attaching();

    if (!this.element.id) {
      this.element.setAttribute('id', `${this.for}-pane`);
    }
  }

  attached() {
    this._createTab();
  }

  detaching() {
    this._destroyTab();
    super.detaching();
  }

  fadeChanged(newValue: boolean) {
    this.setClass('tab-pane-instant', !newValue);
  }

  show() {
    if (this._tab) void Tab.getOrCreateInstance(this._tab).show();
  }

  get classes(): string[] {
    return ['tab-pane', this.fade ? '' : 'tab-pane-instant'].filter(Boolean);
  }

  private _createTab() {
    const tab = this.element.ownerDocument.getElementById(this.for);

    if (tab) {
      tab.setAttribute(TOGGLE, 'tab');
      tab.setAttribute('data-bs-target', `#${this.element.id}`);
      tab.setAttribute('aria-controls', this.element.id);

      this._initiallyActive = tab.classList.contains('active');
      this.setClass(['show', 'active'], this._initiallyActive);

      // The data API's window.load scan misses panes mounted by the router.
      // Initialize keyboard navigation and ARIA before the first interaction.
      Tab.getOrCreateInstance(tab);
      this._tab = tab;
    } else {
      console.error(`Tab nav-link #${this.for} not found for tab-pane`);
    }
  }

  private _destroyTab() {
    if (!this._tab) return;
    Tab.getInstance(this._tab)?.dispose();
    this._tab.removeAttribute(TOGGLE);
    this._tab.removeAttribute('data-bs-target');
    this._tab.removeAttribute('aria-controls');
    // A cached view re-applies its initial active binding. Don't leave a
    // second selected trigger or the previous tab's roving tabindex behind.
    this._tab.classList.toggle('active', this._initiallyActive);
    this._tab.removeAttribute('tabindex');
    this._tab.removeAttribute('aria-selected');
    this.setClass(['show', 'active'], false);
    this._tab = undefined;
  }
}
