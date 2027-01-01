import template from './select-dropdown.html';

import { BsSelect, type ISelectOption } from '@ekzo-dev/bootstrap/fields';
import { BsCloseButton, BsDropdownItem, BsDropdownMenu, BsDropdownToggle } from '@ekzo-dev/bootstrap/menu';
import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement, ICustomElementViewModel, queueTask, watch } from 'aurelia';

import { ChoiceViewport } from './choice-viewport';
import { Filter, matchesFilter } from './filter';

@customElement({
  name: 'bs-select-dropdown',
  template,
  dependencies: [BsDropdownMenu, BsDropdownToggle, BsDropdownItem, Filter, BsCloseButton],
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

  // Don't remove an active filter if a refresh brings the list below the search threshold.
  searching = false;

  readonly panel!: HTMLElement;
  readonly search?: HTMLInputElement;

  readonly menu!: BsDropdownMenu;

  private readonly _searchHeader?: HTMLElement;
  private _viewport?: ChoiceViewport;
  private _binding?: { pending: boolean };

  binding(): void {
    this._binding = { pending: false };
    if (this.multiple && !Array.isArray(this.value)) this.value = [];
  }

  bound(): void {
    super.bound();
    // RC watchers track their initial value without invoking the callback.
    this._queueReconciliation();
  }

  unbinding(): void {
    this._binding = undefined;
  }

  attached(): void {
    this.control.addEventListener('shown.bs.menu', this._opened);
    this.control.addEventListener('hide.bs.menu', this._closing);
  }

  detaching(): void {
    super.detaching();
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

  disabledChanged(disabled: boolean): void {
    // RC invokes the named callback before BaseField reflects disabled.
    // Hide can be vetoed; the rows honor disabled independently.
    if (disabled) void this.menu?.hide();
  }

  get noResults(): boolean {
    if (!this.filter) return false;
    const query = this.filter.toLowerCase();
    const empty = this.emptyOption;

    return !this.normalizedOptions.some((option) => matchesFilter(option, query, empty));
  }

  /** The trigger participates in native validation but its text is a caption, not an edit. */
  onKey(event: KeyboardEvent): void {
    const { target, key } = event;

    if (this.disabled || event.defaultPrevented || !(target instanceof HTMLElement)) return;

    if (event.isComposing || event.keyCode === 229) {
      event.stopPropagation();

      return;
    }

    const activate = key === ' ' || (key === 'Enter' && target instanceof HTMLButtonElement);

    if (
      activate &&
      target.closest('.menu-item') &&
      (event.repeat || this._viewport?.revealBeforeActivation(target, this._searchHeader))
    ) {
      event.preventDefault();
      event.stopPropagation();

      return;
    }

    // Bootstrap Menu handles result buttons but deliberately skips input navigation.
    if (!(target instanceof HTMLInputElement)) return;
    const trigger = target === this.control;

    if (trigger && this._handleTrigger(event)) return;
    this._navigate(event, target);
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

  // RC synchronizes a checkbox when its model or array changes, but not
  // on a matcher-only change. Give every row the same editable snapshot.
  get checkboxState() {
    if (!this.multiple) return undefined;

    return { matcher: this.matcher, keys: Array.isArray(this.value) ? this.value.slice() : [] };
  }

  publishSelection(event: Event, keys?: unknown[]): void {
    const { target } = event;

    if (!(target instanceof HTMLInputElement) || target.type !== 'checkbox' || target.disabled) return;

    // Publish once, after checked.bind has updated the snapshot. Let the
    // native change bubble; the caller's previous array is untouched.
    if (this._binding && !this.disabled && this.multiple && keys) this.value = keys.slice();
  }

  get valueText(): string {
    if (this.multiple) return this._multipleValueText;

    const { selectedOption, emptyOption } = this;

    return emptyOption && emptyOption.value === selectedOption?.value
      ? ''
      : `${selectedOption?.group ? selectedOption.group + ' / ' : ''}${selectedOption?.text ?? ''}`;
  }

  private get _multipleValueText(): string {
    const { value } = this;

    if (!Array.isArray(value) || !value.length) return '';

    const choices = this.normalizedOptions;
    const labels: string[] = [];

    for (const selected of value) {
      const match = this._findChoice(selected, choices);

      if (match) labels.push(match.text);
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
  private _valueTextChanged(): void {
    // The input validates the caption, which can change after the selected key.
    this.refreshValidation();
  }

  // A new key may still have the same caption or still be missing. Observe
  // identity, not display text. Resolve the real key outside RC's tracking
  // proxy, from the latest options, before publishing it to the caller.
  @watch((field: BsSelectDropdown) =>
    field.multiple
      ? Array.isArray(field.value)
      : [field.value, field.selectedOption?.value, field.preserveMissingSelection]
  )
  private _queueReconciliation(): void {
    const owner = this._binding;

    if (!owner || owner.pending) return;
    owner.pending = true;
    // Let pending options, mode or policy changes land before deciding
    // whether a missing value is a reset. Never commit from a retired view.
    queueTask(() => {
      if (this._binding !== owner) return;
      owner.pending = false;
      this._reconcile();
    });
  }

  private _reconcile(): void {
    if (this.multiple) {
      if (!Array.isArray(this.value)) this.value = [];

      return;
    }

    const option = this._findChoice(this.value);

    if (!option && this.preserveMissingSelection) return;
    if (!Object.is(option?.value, this.value)) this.value = option?.value;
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

  private _handleTrigger(event: KeyboardEvent): boolean {
    const { key } = event;

    if (key === 'Escape' && this.panel.classList.contains('show')) {
      event.preventDefault();
      event.stopPropagation();
      void this.menu.hide();

      return true;
    }

    if (this.search && key.length === 1 && key !== ' ' && !event.altKey && !event.metaKey && !event.ctrlKey) {
      void this.menu.show();
      if (this.panel?.classList.contains('show')) this.search.focus({ preventScroll: true });
      else event.preventDefault();

      return true;
    }

    return false;
  }

  private _navigate(event: KeyboardEvent, target: HTMLInputElement): void {
    const { key } = event;
    const trigger = target === this.control;

    // Navigation keys belong to this field, not the enclosing form. Leave
    // Space on a checkbox and ordinary editing keys to the browser.
    const arrow = key === 'ArrowDown' || key === 'ArrowUp';
    const edge = target.type === 'checkbox' && (key === 'Home' || key === 'End');

    if (!arrow && !edge && key !== 'Enter' && !(trigger && key === ' ')) return;
    event.preventDefault();
    event.stopPropagation();
    if (trigger ? event.repeat : key === 'Enter') return;
    if (trigger) void this.menu.show();
    if (this.panel?.classList.contains('show')) this._focusChoice(target, key);
  }

  private _focusChoice(target: HTMLInputElement, key: string): void {
    const arrow = key === 'ArrowDown' || key === 'ArrowUp';
    const options = this.panel.querySelectorAll<HTMLElement>('button.menu-item:enabled, input[type=checkbox]:enabled');

    if (target.type === 'checkbox' && arrow) {
      const current = Array.from(options).indexOf(target);

      options[current + (key === 'ArrowDown' ? 1 : -1)]?.focus();
    } else if (key === 'ArrowUp' || key === 'End') {
      options[options.length - 1]?.focus();
    } else if (arrow || key === 'Home') {
      options[0]?.focus();
    } else {
      (this.search ?? options[0])?.focus();
    }
  }

  private _resetSearch(): void {
    this._viewport?.dispose();
    this._viewport = undefined;
    this.filter = '';
    this.searching = false;
    this.panel.scrollTop = 0;
  }

  private _startSearch(text: string): void {
    if (!this.search || this.disabled) return;
    void this.menu.show();
    if (!this.panel?.classList.contains('show')) return;
    this.search.focus({ preventScroll: true });
    this.filter = text;
  }

  private _findChoice(value: unknown, choices = this.normalizedOptions): ISelectOption | undefined {
    const { matcher } = this;

    return choices.find((item) => (matcher ? matcher(value, item.value) : value === item.value));
  }

  get optionsCount(): number {
    const { options } = this;

    if (!options) return 0;

    return Array.isArray(options) ? options.length : Object.keys(options).length;
  }

  get emptyOption(): ISelectOption | undefined {
    if (this.multiple) return;

    return this.normalizedOptions.find((item) => item.value === this.emptyValue);
  }

  get selectedOption(): ISelectOption | undefined {
    return this.multiple ? undefined : this._findChoice(this.value);
  }
}
