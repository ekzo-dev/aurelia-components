import template from './select-dropdown.html';

import { BsSelect, type ISelectOption } from '@ekzo-dev/bootstrap/fields';
import { BsCloseButton, BsDropdown, BsDropdownItem, BsDropdownMenu, BsDropdownToggle } from '@ekzo-dev/bootstrap/menu';
import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement, ICustomElementViewModel, queueTask, watch } from 'aurelia';

import { ChoiceViewport } from './choice-viewport';
import { Filter, matchesFilter } from './filter';

const selectionInputs = new Set<PropertyKey>(['value', 'options', 'matcher', 'multiple', 'emptyValue']);

@customElement({
  name: 'bs-select-dropdown',
  template,
  dependencies: [BsDropdown, BsDropdownMenu, BsDropdownToggle, BsDropdownItem, Filter, BsCloseButton],
})
export class BsSelectDropdown extends BsSelect<HTMLInputElement> implements ICustomElementViewModel {
  @bindable()
  emptyValue?: unknown = null;

  @bindable(coerceBoolean)
  preserveMissingSelection: boolean = false;

  @bindable() optionsLabel = 'Options';
  @bindable() searchLabel = 'Filter options';
  @bindable() clearLabel = 'Clear selection';
  @bindable() noResultsLabel = 'No results';

  filter = '';
  emptyOption?: ISelectOption;

  readonly panel!: HTMLElement;
  readonly search?: HTMLInputElement;

  readonly menu!: BsDropdownMenu;

  private readonly _searchHeader?: HTMLElement;
  private _viewport?: ChoiceViewport;
  private _selectionRevision = 0;
  private _binding?: object;

  binding() {
    this._binding = {};

    if (this.multiple && !Array.isArray(this.value)) {
      this.value = [];
    }
  }

  unbinding() {
    this._binding = undefined;
    this._selectionRevision++;
  }

  attached(): void {
    this.control.addEventListener('shown.bs.menu', this._opened);
    this.control.addEventListener('hide.bs.menu', this._closing);
  }

  detaching(): void {
    this.control.removeEventListener('shown.bs.menu', this._opened);
    this.control.removeEventListener('hide.bs.menu', this._closing);
    this._resetSearch();
  }

  revealChoice(event: FocusEvent): void {
    // Arrow keys may enter the results before the opening transition ends.
    if (!this.panel.classList.contains('show')) return;
    this._viewport ??= new ChoiceViewport(this.control, this.panel);
    this._viewport.follow(event.target as HTMLElement, this._searchHeader);
  }

  valueChanged(value: unknown) {
    if (this.multiple && !Array.isArray(value)) {
      this.value = [];
    }
  }

  propertyChanged(key: PropertyKey, newValue: unknown, oldValue?: unknown) {
    if (selectionInputs.has(key)) this._selectionRevision++;

    // Bootstrap ignores hide() on an already disabled trigger.
    if (key === 'disabled' && newValue) void this.menu?.hide();

    super.propertyChanged(key, newValue, oldValue);
    // Keep the caption input single-line and its disclosure caret visible.
    if (key === 'multiple' || key === 'size') this.control?.removeAttribute(key);
  }

  get noResults(): boolean {
    if (!this.filter) return false;
    const query = this.filter.toLowerCase();
    const empty = this.multiple ? undefined : this.emptyOption;

    return !this._choices.some((option) => matchesFilter(option, query, empty));
  }

  /** The trigger participates in native validation but its text is a caption, not an edit. */
  onKey(event: KeyboardEvent): void {
    if (event.defaultPrevented) return;

    if (event.isComposing || event.keyCode === 229) {
      event.stopPropagation();

      return;
    }

    const trigger = event.target === this.control;
    const { key } = event;

    if (key === 'Escape' && trigger && this.panel.classList.contains('show')) {
      event.preventDefault();
      event.stopPropagation();
      void this.menu.hide();

      return;
    }

    if (
      trigger &&
      this.search &&
      key.length === 1 &&
      key !== ' ' &&
      !event.altKey &&
      !event.metaKey &&
      !event.ctrlKey
    ) {
      void this.menu.show();
      this.search.focus({ preventScroll: true });

      return;
    }

    const arrow = key === 'ArrowDown' || key === 'ArrowUp';

    if (!arrow && key !== 'Enter' && !(trigger && key === ' ')) return;
    event.preventDefault();
    event.stopPropagation();
    // Enter in the filter is neither a selection nor a form submission.
    // Only an explicitly focused result gets native keyboard activation.
    if (event.repeat || (!trigger && !arrow)) return;
    if (trigger) void this.menu.show();
    const options = this.panel.querySelectorAll<HTMLElement>('button.menu-item:enabled, input[type=checkbox]:enabled');
    const next = key === 'ArrowUp' ? options[options.length - 1] : arrow ? options[0] : (this.search ?? options[0]);

    next?.focus();
  }

  onBeforeInput(event: InputEvent): void {
    event.preventDefault();
    if (!event.cancelable || event.isComposing || !event.data) return;
    this._startSearch(event.data);
  }

  onInput(event: Event): void {
    if (!(event instanceof InputEvent)) return; // picks dispatch ordinary Events
    event.stopPropagation();
    this.control.value = this.valueText;
    if (!event.isComposing && event.data) this._startSearch(event.data);
  }

  optionId(index: number, parentIndex?: number): string {
    return `${this.id}${parentIndex != null ? '-g' + parentIndex.toString() : ''}-${index}`;
  }

  selectOption(option?: ISelectOption): void {
    if (!this._binding || this.disabled || option?.disabled) return;

    const { control, host, _binding: binding } = this;
    const { ownerDocument } = host;
    const focused = ownerDocument.activeElement;

    if (!this.multiple) void this.menu?.hide();
    this.value = option?.value;
    if (this._binding !== binding) return;

    control.dispatchEvent(new Event('input', { bubbles: true }));
    if (this._binding !== binding) return;
    control.dispatchEvent(new Event('change', { bubbles: true }));

    // A listener can disable or remove this field, or move focus elsewhere.
    if (this._binding !== binding || this.disabled || !control.isConnected) return;

    if (
      focused &&
      host.contains(focused) &&
      (ownerDocument.activeElement === focused || ownerDocument.activeElement === ownerDocument.body)
    ) {
      control.focus({ preventScroll: true });
    }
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

  @watch('valueText')
  private _valueTextChanged(value: unknown, previous: unknown): void {
    // The input validates the caption, which can change after the selected key.
    super.propertyChanged('value', value, previous);
  }

  private readonly _opened = (): void => {
    this._viewport ??= new ChoiceViewport(this.control, this.panel);
    if (this.host.ownerDocument.activeElement === this.control) this.search?.focus({ preventScroll: true });
  };

  private readonly _closing = (event: Event): void => {
    // A rapid reopen can supersede Bootstrap's hidden event. Observe the
    // synchronous hide decision after every listener had a chance to veto.
    const owner = this._binding;

    void Promise.resolve().then(() => {
      if (owner && this._binding === owner && !event.defaultPrevented && !this.panel?.classList.contains('show')) {
        this._resetSearch();
      }
    });
  };

  private _resetSearch(): void {
    this._viewport?.dispose();
    this._viewport = undefined;
    this.filter = '';
    this.panel.scrollTop = 0;
  }

  private _startSearch(text: string): void {
    if (!this.search || this.disabled) return;
    void this.menu.show();
    this.search.focus({ preventScroll: true });
    this.filter = text;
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
    if (!this._binding) return;

    // The value can change and return to the same key before this task runs.
    const revision = this._selectionRevision;

    queueTask(() => {
      if (revision === this._selectionRevision) update();
    });
  }

  get optionsCount(): number {
    const { options } = this;
    const isObj = options instanceof Object && options.constructor === Object;

    return isObj ? Object.keys(options).length : (options as []).length;
  }

  private get _choices(): ISelectOption[] {
    // Preserve grouped option order; normalize tuples and records like the native select.
    const { options } = this;

    return Array.isArray(options) && !Array.isArray(options[0]) ? (options as ISelectOption[]) : this.ungroupedOptions;
  }

  get selectedOption(): ISelectOption | undefined {
    if (this.multiple) return;

    const { value, emptyValue, matcher } = this;
    const choices = this._choices;
    const option = choices.find((item) => (matcher ? matcher(value, item.value) : value === item.value));
    const emptyOption = choices.find((item) => item.value === emptyValue);

    if (option?.value !== value) this._queueValueUpdate(option);

    this._queueSelectionUpdate(() => (this.emptyOption = emptyOption));

    return option;
  }
}
