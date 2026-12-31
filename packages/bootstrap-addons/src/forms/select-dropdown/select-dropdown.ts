import template from './select-dropdown.html';

import './select-dropdown.scss';

import type { Options } from '@popperjs/core';
import type { Tooltip } from 'bootstrap';

import {
  BsCloseButton,
  BsDropdown,
  BsDropdownItem,
  BsDropdownMenu,
  BsDropdownToggle,
  BsSelect,
  ISelectOption,
} from '@ekzo-dev/bootstrap';
import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement, ICustomElementViewModel, queueTask } from 'aurelia';

import { Filter } from './filter';

const selectionInputs = new Set<PropertyKey>(['value', 'options', 'matcher', 'multiple', 'emptyValue']);

@customElement({
  name: 'bs-select-dropdown',
  template,
  dependencies: [BsDropdown, BsDropdownMenu, BsDropdownToggle, BsDropdownItem, Filter, BsCloseButton],
})
export class BsSelectDropdown extends BsSelect implements ICustomElementViewModel {
  @bindable()
  emptyValue?: unknown = null;

  @bindable(coerceBoolean)
  preserveMissingSelection: boolean = false;

  filter: string = '';

  emptyOption?: ISelectOption;

  popperConfig: Partial<Options> | Tooltip.PopperConfigFunction | null = null;

  readonly menu!: BsDropdownMenu;

  private _selectionRevision = 0;
  private _selectionActive = false;

  binding() {
    this._selectionActive = true;

    if (this.multiple && !Array.isArray(this.value)) {
      this.value = [];
    }
  }

  unbinding() {
    this._selectionActive = false;
    this._selectionRevision++;
  }

  attached() {
    this.setPopperConfig();
  }

  valueChanged(value: unknown) {
    if (this.multiple && !Array.isArray(value)) {
      this.value = [];
    }
  }

  propertyChanged(key: PropertyKey, newValue: unknown, oldValue?: unknown) {
    if (selectionInputs.has(key)) this._selectionRevision++;

    // an open menu has to be closed before the control takes the disabled attribute: Bootstrap
    // closes menus from a document click listener that skips disabled toggles, and its own hide()
    // is a no-op on one, so a menu left open at that point stays open for good
    if (key === 'disabled' && newValue) {
      this.menu?.hide();
    }

    super.propertyChanged(key, newValue, oldValue);
    // multiple must not be set on control
    this.control.removeAttribute('multiple');
  }

  setPopperConfig() {
    const { host } = this;
    const parentModal = host.closest('.modal-body,.popover-body,.offcanvas-body');
    const dropdownMenu: HTMLElement = host.querySelector('.dropdown-menu')!;

    if (parentModal != null) {
      this.popperConfig = {
        strategy: 'fixed',
      };
      dropdownMenu.style.minWidth = `${host.offsetWidth}px`;
    } else {
      this.popperConfig = null;
      dropdownMenu.style.minWidth = '';
    }
  }

  optionId(index: number, parentIndex?: number): string {
    return `${this.id}${parentIndex != null ? '-g' + parentIndex.toString() : ''}-${index}`;
  }

  selectOption(option?: ISelectOption) {
    this.value = option?.value;
    this.#dispatchEvents();
  }

  publishSelection(event: Event): void {
    const { target } = event;

    if (!(target instanceof HTMLInputElement) || target.type !== 'checkbox') return;

    // checked.bind mutates the array in place. Give two-way bindings a new
    // reference and let the original change event bubble.
    if (this.multiple && Array.isArray(this.value)) {
      this.value = this.value.slice();
    }
  }

  get valueText(): string {
    if (this.multiple) return this._multipleValueText;

    const { selectedOption, emptyOption } = this;

    return emptyOption && emptyOption.value === selectedOption?.value
      ? ''
      : `${selectedOption?.group ? selectedOption.group + ' / ' : ''}${selectedOption?.text ?? ''}`;
  }

  private get _multipleValueText(): string {
    const { options, value, matcher } = this;

    if (!Array.isArray(value) || !value.length) return '';

    const choices = Array.isArray(options) ? options : Object.entries(options);
    const labels: string[] = [];

    for (const selected of value) {
      const match = choices.find((option) => {
        const key = 'value' in option ? option.value : option[0];

        return matcher ? matcher(selected, key) : selected === key;
      });

      if (match) labels.push('text' in match ? match.text : match[1]);
    }

    return labels.join(', ');
  }

  get showClear(): boolean {
    return (
      !this.disabled &&
      ((this.emptyOption && this.selectedOption?.value !== this.emptyOption.value) ||
        (this.multiple && Array.isArray(this.value) && this.value.length > 0))
    );
  }

  clear() {
    this.selectOption(this.multiple ? { value: [], text: '' } : this.emptyOption);
  }

  private _queueValueUpdate(option?: ISelectOption): void {
    const foundValue = option?.value;
    const shouldUpdate = () => option !== undefined || !this.preserveMissingSelection;

    if (!shouldUpdate()) return;

    this._queueSelectionUpdate(() => {
      // The binding can opt in after a reset has been queued.
      if (shouldUpdate()) this.value = foundValue;
    });
  }

  private _queueSelectionUpdate(update: () => void): void {
    if (!this._selectionActive) return;

    // The value can change and return to the same key before this task runs.
    const revision = this._selectionRevision;

    queueTask(() => {
      if (revision === this._selectionRevision) update();
    });
  }

  #dispatchEvents() {
    const change = new Event('change', { bubbles: true });
    const input = new Event('input', { bubbles: true });

    this.control.dispatchEvent(input);
    this.control.dispatchEvent(change);
  }

  get optionsCount(): number {
    const { options } = this;
    const isObj = options instanceof Object && options.constructor === Object;

    return isObj ? Object.keys(options).length : (options as []).length;
  }

  get selectedOption(): ISelectOption | undefined {
    if (this.multiple) return;

    const { value, emptyValue, matcher } = this;
    let { options } = this;
    let emptyOption: ISelectOption;

    if (options instanceof Object && options.constructor === Object) {
      options = Object.entries(options);
    }

    // @ts-ignore
    const isEntries = Array.isArray(options[0]);
    let option = (options as Array<ISelectOption | readonly [unknown, string]>).find((option) => {
      // @ts-ignore
      const optionValue: unknown = isEntries ? option[0] : (option as ISelectOption).value;

      if (optionValue == emptyValue) {
        emptyOption = {
          value: optionValue,
          // @ts-ignore
          text: isEntries ? (option[1] as string) : (option as ISelectOption).text,
        } as ISelectOption;
      }

      return matcher ? matcher(value, optionValue) : value === optionValue;
    });

    option =
      // @ts-ignore
      isEntries && option !== undefined ? { value: option[0], text: option[1] as string } : (option as ISelectOption);

    if (option?.value !== value) this._queueValueUpdate(option);

    // update empty option next tick
    // TODO: investigate if next tick is still needed
    this._queueSelectionUpdate(() => (this.emptyOption = emptyOption));

    return option;
  }
}
