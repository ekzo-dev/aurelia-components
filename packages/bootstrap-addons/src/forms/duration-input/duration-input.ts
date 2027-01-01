import template from './duration-input.html';

import { BaseField, Size } from '@ekzo-dev/bootstrap/fields';
import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, BindingMode, customElement, queueTask, watch } from 'aurelia';

import { durationKeys, type DurationUnit, formatUnits, readDuration, readLiteral } from './duration';

type DurationLabels = Partial<Record<DurationUnit, string>>;
const formatError = 'Enter an ISO 8601 duration, for example PT30M.';

@customElement({
  name: 'bs-duration-input',
  template,
})
export class BsDurationInput extends BaseField implements EventListenerObject {
  @bindable({ mode: BindingMode.twoWay })
  get value(): string {
    return this.unitValue ?? this._draft.value;
  }
  set value(value: unknown) {
    const text = value == null ? '' : String(value);

    // An echo from a two-way binding must not swap the editor mid-keystroke.
    if (this.literal !== text) this._draft = readDuration(text);
  }

  @bindable()
  invalidDurationMessage = formatError;

  @bindable()
  bsSize?: Size;

  @bindable(coerceBoolean)
  floatingLabel: boolean = this.config.floatingLabels;

  readonly units = durationKeys;
  readonly unitNames = this.#getLabels('long');
  labels = this.#getLabels('narrow');

  private _draft = readDuration('');
  #customError = '';

  get duration() {
    return this._draft.kind === 'units' ? this._draft.units : undefined;
  }

  get literal(): string | undefined {
    return this._draft.kind === 'literal' ? this._draft.value : undefined;
  }

  get controls(): NodeListOf<HTMLInputElement> {
    return this.host.querySelectorAll('fieldset input[type=number]');
  }

  get classes(): string {
    return [
      'form-control',
      this.bsSize ? `form-control-${this.bsSize}` : null,
      this.valid === true ? 'is-valid' : null,
      this.valid === false ? 'is-invalid' : null,
    ]
      .filter(Boolean)
      .join(' ');
  }

  get unitValue(): string | undefined {
    return this.duration && formatUnits(this.duration);
  }

  get malformed(): boolean {
    return this._draft.kind === 'literal' ? this._draft.malformed : this.unitValue === undefined;
  }

  // An out-of-range edit isn't a clear. Keep the last accepted value
  // until the units are corrected or explicitly emptied.
  @watch('unitValue')
  rememberUnits(value: unknown): void {
    if (this._draft.kind === 'units' && typeof value === 'string') this._draft.value = value;
  }

  @watch((field: BsDurationInput) => field.malformed && field.invalidDurationMessage)
  updateValidity(): void {
    // An empty localization must not clear a real format error.
    const message = this.malformed ? this.invalidDurationMessage || formatError : '';

    super.setCustomValidity(this.#customError || message);
  }

  bound(): void {
    super.bound();
    this.updateValidity();
  }

  override setCustomValidity(error: string): void {
    this.#customError = error;
    this.updateValidity();
  }

  editLiteral(): void {
    if (this.literal === undefined || this.disabled) return;
    this._draft = readLiteral(this.control.value);
    this.updateValidity();
  }

  handleEvent(event: KeyboardEvent | ClipboardEvent): void {
    if (this.disabled) return;

    if (event instanceof KeyboardEvent) {
      if (event.key.length === 1 && !/^\d$/.test(event.key)) event.preventDefault();
    } else {
      this.#paste(event);
    }
  }

  focus(): void {
    if (this.literal === undefined) this.controls.item(0)?.focus();
    else this.control?.focus();
  }

  #paste(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text/plain') ?? '';

    if (/^\d+$/.test(text)) return;
    event.preventDefault();
    if (!/^[+-]?p/i.test(text)) return;
    const draft = readDuration(text);

    if (draft.kind === 'literal' && draft.malformed) return;

    // An explicit paste replaces even an invalid unit whose last accepted
    // value is equal to the paste. A bindable setter can skip equal values.
    const doc = this.host.ownerDocument;
    const focused = doc.activeElement;

    this._draft = draft;

    if (draft.kind === 'literal' && this.host.contains(focused)) {
      queueTask(() => {
        if (doc.activeElement !== focused && doc.activeElement !== doc.body) return;
        if (this._draft === draft && this.control?.isConnected && !this.disabled) this.control.focus();
      });
    }
  }

  #getLabels(unitDisplay: 'long' | 'narrow'): DurationLabels {
    const labels: DurationLabels = {};

    for (const key of durationKeys) {
      const unit = key.slice(0, -1);
      const format = new Intl.NumberFormat(navigator.language, { style: 'unit', unit, unitDisplay });

      labels[key] = format.formatToParts(1).find((part) => part.type === 'unit')?.value ?? unit;
    }

    return labels;
  }
}
