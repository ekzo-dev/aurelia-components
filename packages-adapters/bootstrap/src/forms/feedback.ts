// Blur can reveal a validation message, or flush an edit that removes one.
// Keep the edited field's footprint until a press elsewhere finishes. The
// browser still decides whether that press is a click, a drag or a cancel.
export function trackFeedback(host: HTMLElement, control: HTMLElement): () => void {
  const view = host.ownerDocument.defaultView ?? window;
  const editing = new AbortController();
  let release: (() => void) | undefined;

  function onPress(event: PointerEvent): void {
    if (!event.isPrimary || event.button !== 0 || event.composedPath().includes(host)) return;
    if (!host.querySelector(':scope > :is(.invalid-feedback, .valid-feedback)') && !control.matches(':invalid')) return;

    release?.();
    const press = new AbortController();
    const options = { capture: true, passive: true, signal: press.signal };

    host.style.setProperty('--field-press-size', view.getComputedStyle(host).blockSize);
    host.classList.add('field-press');

    function finish(end: PointerEvent): void {
      if (end.pointerId !== event.pointerId) return;
      if (end.type === 'pointercancel') clear();
      else view.requestAnimationFrame(clear);
    }

    function clear(): void {
      if (press.signal.aborted) return;
      press.abort();
      host.classList.remove('field-press');
      host.style.removeProperty('--field-press-size');
      release = undefined;
    }

    release = clear;
    view.addEventListener('pointerup', finish, options);
    view.addEventListener('pointercancel', finish, options);
    view.addEventListener('blur', clear, { signal: press.signal });
  }

  control.addEventListener('blur', () => editing.abort(), { signal: editing.signal });
  view.addEventListener('pointerdown', onPress, { capture: true, passive: true, signal: editing.signal });

  return () => {
    editing.abort();
    release?.();
  };
}
