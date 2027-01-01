import type { ICustomAttributeViewModel, ICustomElementViewModel } from 'aurelia';

import { coerceBoolean } from '@ekzo-dev/toolkit';

/**
 * Generate unique identifier
 */
export function uniqueId(): string {
  return 'id' + Math.random().toString(36).substring(2, 9);
}

/**
 * Coerce value to a boolean if it does not match a provided string
 * @param str
 */
export const coerceBooleanOrString = (str: string) => ({
  set: (value: unknown): string | boolean | undefined => (value === str ? str : coerceBoolean.set(value)),
});

// An element can still be connected and its bindings can still change
// while an ancestor waits for asynchronous detaching hooks.
export function isControllerActive(vm: ICustomAttributeViewModel | ICustomElementViewModel): boolean {
  return vm.$controller?.isActive === true;
}
