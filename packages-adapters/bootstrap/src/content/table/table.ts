import template from './table.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement, ICustomElementViewModel, resolve } from 'aurelia';

import { Breakpoint, Variant } from '../../types';
import { responsiveClass, theme } from '../../variants';

@customElement({
  name: 'bs-table',
  template,
})
export class BsTable implements ICustomElementViewModel {
  @bindable(coerceBoolean)
  bordered: boolean = false;

  @bindable(coerceBoolean)
  striped: boolean = false;

  @bindable(coerceBoolean)
  stripedColumns: boolean = false;

  @bindable(coerceBoolean)
  hover: boolean = false;

  @bindable(coerceBoolean)
  borderless: boolean = false;

  @bindable()
  size?: 'sm';

  @bindable()
  variant?: Variant;

  @bindable()
  responsive?: Breakpoint | 'always';

  table: HTMLTableElement | null = null;

  readonly element = resolve(HTMLElement);

  private _applied: string[] = [];

  attached(): void {
    this.syncTable();
  }

  detaching(): void {
    this._removeClasses();
    this.table = null;
  }

  get classes(): string {
    return responsiveClass('table-responsive', this.responsive);
  }

  syncTable(): void {
    this._removeClasses();
    this.table = this.element.querySelector('table');
    this.propertyChanged();
  }

  propertyChanged(): void {
    const table = this.table;

    if (!table) return;

    // Keep classes supplied by the projected table, including Bootstrap utilities.
    this._removeClasses();
    this._applied = [
      'table',
      this.bordered ? 'table-bordered' : '',
      this.striped ? 'table-striped' : '',
      this.stripedColumns ? 'table-striped-columns' : '',
      this.hover ? 'table-hover' : '',
      this.borderless ? 'table-borderless' : '',
      this.size === 'sm' ? 'table-sm' : '',
      this.variant ? theme(this.variant) : '',
    ].filter((token) => token && !table.classList.contains(token));
    table.classList.add(...this._applied);
  }

  private _removeClasses(): void {
    if (!this._applied.length) return;

    this.table?.classList.remove(...this._applied);
    this._applied = [];
  }
}
