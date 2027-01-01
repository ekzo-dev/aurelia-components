import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, ICustomElementViewModel, queueTask, resolve } from 'aurelia';

import { IBootstrapOptions } from '../configuration';
import { uniqueId } from '../utils';

import { trackFeedback } from './feedback';

const constraints = ['min', 'max', 'step', 'minlength', 'maxlength', 'pattern'];
const stringProperties = new Set<string>([
  ...constraints,
  'name',
  'form',
  'title',
  'type',
  'accept',
  'inputmode',
  'rows',
]);
const booleanProperties = new Set<string>(['disabled', 'required', 'readonly']);
const allProperties = [...stringProperties, ...booleanProperties];
const validationProperties = new Set([
  ...constraints,
  ...booleanProperties,
  'type',
  'size',
  'multiple',
  'value',
  'checked',
  'options',
  'valid',
  'invalidFeedback',
]);
const describedBy = 'aria-describedby';

type FieldControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export class BaseField<TControl extends FieldControl = HTMLInputElement> implements ICustomElementViewModel {
  @bindable()
  name?: string;

  @bindable()
  label?: string;

  @bindable()
  title?: string;

  @bindable(coerceBoolean)
  disabled: boolean = false;

  @bindable(coerceBoolean)
  required: boolean = false;

  @bindable(coerceBoolean)
  valid?: boolean;

  @bindable()
  validFeedback?: string;

  @bindable()
  get invalidFeedback(): string | undefined {
    return this._invalidFeedback ?? this._validationMessage;
  }
  set invalidFeedback(value: string) {
    this._invalidFeedback = value;
  }

  @bindable()
  form?: string;

  @bindable()
  text?: string | HTMLElement;

  readonly control!: TControl;

  readonly host = resolve(HTMLElement);

  readonly id = uniqueId();

  protected readonly config = resolve(IBootstrapOptions);

  private _validationMessage?: string;
  private _invalidFeedback?: string;

  #textElement?: HTMLElement;
  #pendingValidation?: object;
  #stopTracking?: () => void;
  readonly #writtenAttributes = new Set<string>();

  bound() {
    this.#pendingValidation = undefined;

    if (!this.control) return;

    // Apply the initial state directly. Bindable callbacks are for changes,
    // not initialization, especially when a child also owns a plugin.
    for (const prop of allProperties) {
      this.#reflect(prop, this[prop as keyof this]);
    }

    this.#refreshValidation();
  }

  attaching() {
    this.textChanged(this.text);
  }

  editing(): void {
    this.#stopTracking?.();
    this.#stopTracking = trackFeedback(this.host, this.control);
  }

  detaching(): void {
    this.#stopTracking?.();
    this.#stopTracking = undefined;
  }

  textChanged(value?: string | HTMLElement): void {
    if (!value) {
      this.#textElement?.remove();
      this.#textElement = undefined;
    } else {
      if (!this.#textElement) {
        const help = this.host.ownerDocument.createElement('div');

        help.id = this.id + '-help';
        help.className = 'form-text';
        this.#textElement = help;
      }

      // Cached templates can be inserted after an existing help node.
      if (this.host.lastChild !== this.#textElement) this.host.appendChild(this.#textElement);
      if (typeof value === 'string') this.#textElement.innerText = value;
      else this.#textElement.replaceChildren(value);
    }

    this.#updateDescription();
  }

  propertyChanged(key: PropertyKey, value: unknown, previous?: unknown): void {
    if (!this.control || typeof key !== 'string') return;
    if (stringProperties.has(key) || booleanProperties.has(key)) this.#reflect(key, value, previous);
    if (validationProperties.has(key)) this.refreshValidation();
  }

  /**
   * Set a custom validity message for the element
   * @param error
   */
  setCustomValidity(error: string) {
    this.control?.setCustomValidity(error);
    this._validationMessage = error || (this.config.htmlValidationMessages ? this.control?.validationMessage : '');
    this.#updateDescription();
  }

  /** Recheck after a change to the native control or its group, once bindings settle. */
  refreshValidation(): void {
    const { control } = this;

    if (!control || this.#pendingValidation) return;

    // Let bindings write to the control first. The ref is released on unbind,
    // and a cached view can bind the same node again before this task runs.
    const pending = {};

    this.#pendingValidation = pending;

    queueTask(() => {
      if (this.#pendingValidation !== pending) return;
      this.#pendingValidation = undefined;
      if (this.control === control) this.#refreshValidation();
    });
  }

  #refreshValidation(): void {
    if (this.config.htmlValidationMessages) this._validationMessage = this.control.validationMessage;
    this.#updateDescription();
  }

  #updateDescription(): void {
    const { control } = this;

    if (!control) return;

    const helpId = this.id + '-help';
    const errorId = this.id + '-error';
    const current = control.getAttribute(describedBy) ?? '';
    const ids = current.split(/\s+/).filter((id) => id && id !== helpId && id !== errorId);

    if (this.#textElement) ids.push(helpId);

    if (this.invalidFeedback && (this.valid === false || (control.willValidate && !control.validity.valid))) {
      ids.push(errorId);
    }

    const description = ids.join(' ');

    if (description === current) return;
    if (description) control.setAttribute(describedBy, description);
    else control.removeAttribute(describedBy);
  }

  // Forward the common native attributes without installing a binding for
  // each optional constraint. Never clear a template-owned type on rebind.
  #reflect(name: string, value: unknown, previous?: unknown): void {
    const boolean = booleanProperties.has(name);

    if (boolean ? value : value != null && value !== '') {
      this.control.setAttribute(name, boolean ? '' : String(value));
      this.#writtenAttributes.add(name);
    } else if (this.#writtenAttributes.delete(name) || previous != null) {
      this.control.removeAttribute(name);
    }
  }
}
