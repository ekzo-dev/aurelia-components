import { type ICustomElementViewModel, IObserverLocator, queueTask } from 'aurelia';

interface Choice extends ICustomElementViewModel {
  readonly control: HTMLSelectElement | HTMLInputElement;
  refreshValidation(): void;
}

// RC.0 doesn't invalidate a retained checked/value binding when only
// the matcher changes. Defer until matcher.bind has updated the native element.
// Both native observers expose a model-to-view refresh. Never call
// syncValue(), which can rewrite the caller's selection.
export function matchChanged(this: Choice): void {
  const { control } = this;

  queueTask(() => {
    if (this.control === control) syncNativeChoice(this);
  });
}

function syncNativeChoice(field: Choice): void {
  const { control, $controller } = field;

  if (!control || !$controller?.isActive) return;
  if (control.tagName !== 'SELECT' && control.type !== 'radio' && control.type !== 'checkbox') return;
  const property = 'selectedIndex' in control ? 'value' : 'checked';
  const observer = $controller.container.get(IObserverLocator).getObserver(control, property);

  if ('handleCollectionChange' in observer && typeof observer.handleCollectionChange === 'function') {
    // Deselecting the last matching option in a drop-down can implicitly
    // select the first row. Start from no selection before RC reapplies it.
    if ('selectedIndex' in control && !control.multiple && control.size <= 1) control.selectedIndex = -1;
    observer.handleCollectionChange();
    field.refreshValidation();
  }
}
