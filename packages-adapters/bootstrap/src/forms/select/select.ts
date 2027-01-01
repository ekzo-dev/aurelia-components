import template from './select.html';

import { coerceBoolean, coerceNumber, Iterable } from '@ekzo-dev/toolkit';
import { bindable, BindingMode, customElement, watch } from 'aurelia';

import { Size } from '../../types';
import { BaseField } from '../base-field';
import { matchChanged } from '../native-choice';
import { normalizeOptions } from '../options';

export interface ISelectOption<T = unknown> {
  value: T;
  text: string;
  disabled?: boolean;
  group?: string;
}

@customElement({
  name: 'bs-select',
  template,
  dependencies: [Iterable],
})
@watch('matcher', matchChanged)
export class BsSelect<
  TControl extends HTMLSelectElement | HTMLInputElement = HTMLSelectElement,
> extends BaseField<TControl> {
  @bindable({ mode: BindingMode.twoWay })
  value!: unknown | unknown[];

  @bindable()
  options: Array<ISelectOption> | Array<readonly [unknown, string]> | Record<string, string> = [];

  @bindable(coerceBoolean)
  multiple: boolean = false;

  @bindable(coerceBoolean)
  floatingLabel: boolean = this.config.floatingLabels;

  @bindable(coerceNumber)
  size?: number;

  @bindable()
  bsSize?: Size;

  @bindable()
  autocomplete?: string;

  @bindable()
  matcher?: (a: unknown, b: unknown) => boolean;

  #optionChanges?: MutationObserver;

  @watch((field: BsSelect<TControl>) => field.multiple && Array.isArray(field.value) && field.value.slice())
  selectionChanged(): void {
    // A native multi-select updates the same array in place.
    this.refreshValidation();
  }

  override attaching(): void {
    super.attaching();
    if (this.control.tagName !== 'SELECT') return;

    // RC updates selection after the repeated options mount. A valid key
    // can remain equal, so a value callback isn't a reliable validity signal.
    this.#optionChanges = new MutationObserver(() => this.refreshValidation());
    this.#optionChanges.observe(this.control, { childList: true, subtree: true, characterData: true });
  }

  override detaching(): void {
    this.#optionChanges?.disconnect();
    this.#optionChanges = undefined;
    super.detaching();
  }

  getValue(key: unknown): string | undefined {
    return key == null || key === '' ? '' : undefined;
  }

  protected get normalizedOptions(): ISelectOption[] {
    return normalizeOptions(this.options);
  }

  get groupedOptions(): Map<string, ISelectOption[]> {
    const groups = new Map<string, ISelectOption[]>();

    for (const option of this.normalizedOptions) {
      if (!option.group) continue;
      const group = groups.get(option.group);

      if (group) group.push(option);
      else groups.set(option.group, [option]);
    }

    return groups;
  }

  get ungroupedOptions(): ISelectOption[] {
    return this.normalizedOptions.filter(({ group }) => !group);
  }
}
