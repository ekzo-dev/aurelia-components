import { ICustomAttributeViewModel, resolve } from 'aurelia';

import { isControllerActive } from '../utils';

const ariaDisabledAttribute = 'aria-disabled';

function preventActivation(event: Event): void {
  event.preventDefault();
  event.stopImmediatePropagation();
}

export abstract class BaseAttribute implements ICustomAttributeViewModel {
  disabled?: boolean;

  protected readonly element: HTMLElement = resolve(HTMLElement);

  #restoreDisabled?: () => void;

  attaching(): void {
    this.setClass(this.classes);

    // apply disabled to set initial attributes for button/input
    if (this.disabled !== undefined) {
      this.disabledChanged(this.disabled);
    }
  }

  detaching(): void {
    this.setClass(this.classes, false);
  }

  unbinding(): void {
    // An ancestor may delay removal. Keep disabled controls guarded while
    // their nodes and the caller's action bindings are still live.
    this.#restoreDisabled?.();
    this.#restoreDisabled = undefined;
  }

  disabledChanged(disabled?: boolean): void {
    if (!isControllerActive(this)) return;
    this.#restoreDisabled?.();
    this.#restoreDisabled = undefined;
    if (disabled === undefined) return;

    const el = this.element;

    if (el.tagName === 'BUTTON' || el.tagName === 'INPUT') {
      const previous = el.hasAttribute('disabled');

      el.toggleAttribute('disabled', disabled);
      this.#restoreDisabled = () => el.toggleAttribute('disabled', previous);

      return;
    }

    if (!disabled) return;
    const hadClass = el.classList.contains('disabled');

    el.classList.add('disabled');

    if (el.tagName !== 'A') {
      this.#restoreDisabled = () => el.classList.toggle('disabled', hadClass);

      return;
    }

    // Links have no native disabled state. A class alone leaves Enter and
    // programmatic clicks live. Keep the destination and restore caller ARIA.
    const tabIndex = el.getAttribute('tabindex');
    const ariaDisabled = el.getAttribute(ariaDisabledAttribute);

    el.tabIndex = -1;
    el.setAttribute(ariaDisabledAttribute, 'true');
    el.addEventListener('click', preventActivation, true);
    el.addEventListener('auxclick', preventActivation, true);

    this.#restoreDisabled = () => {
      el.classList.toggle('disabled', hadClass);
      el.removeEventListener('click', preventActivation, true);
      el.removeEventListener('auxclick', preventActivation, true);
      if (tabIndex === null) el.removeAttribute('tabindex');
      else el.setAttribute('tabindex', tabIndex);
      if (ariaDisabled === null) el.removeAttribute(ariaDisabledAttribute);
      else el.setAttribute(ariaDisabledAttribute, ariaDisabled);
    };
  }

  activeChanged(newValue: boolean) {
    this.setClass('active', Boolean(newValue));
  }

  protected abstract get classes(): string[];

  protected setClass(tokens: string | string[], add: boolean = true) {
    if (add && !isControllerActive(this)) return;
    this.element.classList[add ? 'add' : 'remove'](...(Array.isArray(tokens) ? tokens : [tokens]));
  }
}
