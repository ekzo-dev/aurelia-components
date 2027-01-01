import { bindable, customAttribute } from 'aurelia';

import { Size } from '../../types';
import { isControllerActive } from '../../utils';
import { BaseAttribute } from '../base-attribute';

export type BsPlaceholderSize = Size | 'xs';
export type BsPlaceholderAnimation = 'glow' | 'wave';

const prefix = (name: string) => `placeholder-${name}`;

// Bootstrap animates the parent. Siblings can share a mask, and an existing
// class supplied by the host is not ours to remove.
const animations = new WeakMap<HTMLElement, Map<string, number>>();

function animate(parent: HTMLElement, token: string): (() => void) | undefined {
  const counts = animations.get(parent) ?? new Map<string, number>();
  const count = counts.get(token) ?? 0;

  if (!count && parent.classList.contains(token)) return;

  animations.set(parent, counts);
  counts.set(token, count + 1);
  parent.classList.add(token);

  return () => {
    const remaining = (counts.get(token) ?? 1) - 1;

    if (remaining) {
      counts.set(token, remaining);
    } else {
      counts.delete(token);
      parent.classList.remove(token);
    }
  };
}

@customAttribute({
  name: 'bs-placeholder',
  defaultProperty: 'animation',
})
export class BsPlaceholder extends BaseAttribute {
  @bindable()
  animation?: BsPlaceholderAnimation;

  @bindable({ type: String })
  size?: BsPlaceholderSize;

  private _release?: () => void;

  attached() {
    this.animationChanged(this.animation);
  }

  override detaching(): void {
    this._release?.();
    this._release = undefined;
    super.detaching();
  }

  sizeChanged(newValue?: BsPlaceholderSize, oldValue?: BsPlaceholderSize) {
    if (oldValue) this.setClass(prefix(oldValue), false);
    if (newValue) this.setClass(prefix(newValue));
  }

  animationChanged(newValue?: BsPlaceholderAnimation): void {
    if (!isControllerActive(this)) return;
    this._release?.();
    const parent = this.element.parentElement;

    this._release = parent && newValue ? animate(parent, prefix(newValue)) : undefined;
  }

  get classes(): string[] {
    return ['placeholder', this.size ? prefix(this.size) : ''].filter(Boolean);
  }
}
