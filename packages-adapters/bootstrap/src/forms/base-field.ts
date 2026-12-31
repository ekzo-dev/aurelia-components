import './common.scss';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, ICustomElementViewModel, queueTask, resolve } from 'aurelia';

import { IBootstrapOptions } from '../configuration';
import { uniqueId } from '../utils';

const constraints = ['min', 'max', 'step', 'minlength', 'maxlength', 'pattern'];
const stringProperties = new Set<string>([
  ...constraints,
  'name',
  'form',
  'title',
  'autocomplete',
  'placeholder',
  'type',
  'size',
  'accept',
  'inputmode',
  'rows',
]);
const booleanProperties = new Set<string>(['disabled', 'required', 'readonly', 'multiple']);
const allProperties = [...stringProperties, ...booleanProperties];
const constraintAttributes = new Set([...constraints, ...booleanProperties]);
const validationProperties = new Set([
  ...constraintAttributes,
  'type',
  'value',
  'checked',
  'options',
  'valid',
  'invalidFeedback',
]);
const describedBy = 'aria-describedby';

export class BaseField implements ICustomElementViewModel {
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

  readonly control!: HTMLInputElement;

  readonly host = resolve(HTMLElement);

  readonly id = uniqueId();

  protected readonly config = resolve(IBootstrapOptions);

  private _validationMessage?: string;
  private _invalidFeedback?: string;

  #textElement?: HTMLElement;
  #pendingValidation?: object;

  bound() {
    this.#pendingValidation = undefined;

    for (const prop of allProperties) {
      const value = this[prop as keyof this];

      if (value != null) {
        this.propertyChanged(prop, value);
      } else if (constraintAttributes.has(prop)) {
        // A cached view can still carry a constraint from its previous binding.
        this.control?.removeAttribute(prop);
      }
    }

    if (this.control) this.#refreshValidation();
  }

  attaching() {
    this.textChanged(this.text);
  }

  textChanged(value?: string | HTMLElement) {
    const element = this.#textElement;

    if (value && !element) {
      this.#textElement = this.#createElement('div', { class: 'form-text', id: this.id + '-help' }, value);
    } else if (value && element) {
      this.#setElementContent(element, value);
    } else if (!value && element) {
      element.remove();
      this.#textElement = undefined;
    }

    this.#updateDescription();
  }

  propertyChanged(key: PropertyKey, newValue: unknown, oldValue?: unknown) {
    const { control } = this;
    const prop = key.toString();

    if (!control) return;

    if (stringProperties.has(prop)) {
      const isEmpty = newValue == null || newValue === '';

      if (isEmpty && oldValue != null) {
        control.removeAttribute(prop);
      } else if (!isEmpty) {
        control.setAttribute(prop, newValue.toString());
      }
    } else if (booleanProperties.has(prop)) {
      if (newValue) {
        control.setAttribute(prop, '');
      } else {
        control.removeAttribute(prop);
      }
    }

    if (validationProperties.has(prop)) this.#queueValidation(control);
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

  #queueValidation(control: HTMLInputElement): void {
    if (this.#pendingValidation) return;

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

  #createElement(name: string, attributes: Record<string, string>, content: string | HTMLElement) {
    const elem = document.createElement(name);

    Object.entries(attributes).forEach(([key, value]) => {
      elem.setAttribute(key, value);
    });

    this.#setElementContent(elem, content);

    return this.host.appendChild(elem);
  }

  #setElementContent(elem: HTMLElement, content: string | HTMLElement) {
    if (typeof content === 'string') {
      elem.innerText = content;
    } else {
      elem.replaceChildren(content);
    }
  }
}
