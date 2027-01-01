import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customAttribute } from 'aurelia';
import Collapse from 'bootstrap/js/dist/collapse.js';

import { isControllerActive } from '../../utils';
import { BaseAttribute } from '../base-attribute';

const horizontalClass = 'collapse-horizontal';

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

  @bindable(coerceBoolean)
  toggle: boolean = false;

  #transition?: Collapse;

  attaching() {
    super.attaching();

    this.element.classList.toggle('show', !this.collapsed);
  }

  attached() {
    if (this.element.parentElement?.parentElement?.nodeName === 'BS-NAVBAR') {
      this.element.classList.add('navbar-collapse');
    }

    // Let the first click initialize ordinary closed panels. Grouped panels
    // need their parent configuration first, and open panels need trigger ARIA.
    if (this.toggle) void this.#createCollapse().toggle();
    else if (this.parent || !this.collapsed) this.#createCollapse();
  }

  override detaching(): void {
    // A parent can delay removal. Retire the plugin now, but keep the
    // live classes: removing .collapse would expose a closed panel.
    this.#destroyCollapse();
  }

  override unbinding(): void {
    super.unbinding();
    this.element.classList.remove('collapse', horizontalClass, 'show', 'navbar-collapse');
  }

  horizontalChanged(value: boolean): void {
    if (isControllerActive(this)) this.setClass(horizontalClass, value);
  }

  collapsedChanged() {
    // Bootstrap ignores commands during a transition. Reconcile only a
    // new binding value afterwards; don't retry a veto or undo a user click.
    if (!isControllerActive(this) || this.#transition) return;
    const collapse = this.#createCollapse();
    const collapsed = this.collapsed;

    this.#transition = collapse;
    void (collapsed ? collapse.hide() : collapse.show()).then(() => {
      if (this.#transition !== collapse) return;
      this.#transition = undefined;
      if (this.collapsed !== collapsed) this.collapsedChanged();
    });
  }

  parentChanged() {
    if (!isControllerActive(this)) return;
    this.#destroyCollapse();
    this.#createCollapse();
  }

  #createCollapse() {
    return Collapse.getOrCreateInstance(this.element, {
      parent: this.parent,
    });
  }

  #destroyCollapse() {
    this.#transition = undefined;
    Collapse.getInstance(this.element)?.dispose();
  }

  protected get classes(): string[] {
    return this.horizontal ? ['collapse', horizontalClass] : ['collapse'];
  }
}
