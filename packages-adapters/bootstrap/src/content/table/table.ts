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

  table!: HTMLTableElement;

  readonly element = resolve(HTMLElement);

  attached() {
    this.table = this.element.querySelector('table')!;

    this.table.classList.add('table');
    Object.keys((this as ICustomElementViewModel).$controller!.definition.bindables).forEach((name) => {
      this.propertyChanged(name as keyof this, this[name as keyof this]);
    });
  }

  propertyChanged(name: keyof this, value: unknown, previous?: unknown): void {
    switch (name) {
      case 'size':
        this.toggleClass('sm', value === 'sm');
        break;

      case 'variant':
        if (previous) this.table.classList.remove(theme(String(previous)));
        if (value) this.table.classList.add(theme(String(value)));
        break;

      case 'responsive':
        break;

      default:
        this.toggleClass(name === 'stripedColumns' ? 'striped-columns' : name.toString(), Boolean(value));
    }
  }

  get classes(): string {
    return responsiveClass('table-responsive', this.responsive);
  }

  private toggleClass(name: string, force?: boolean): void {
    this.table.classList.toggle(`table-${name}`, force);
  }
}
