/**
 * One open choice panel. Bootstrap owns placement and keyboard navigation;
 * keep its direct items and scroll only the part hidden by the sticky filter
 * or by a smaller allocation. There is no selection or focus assignment here.
 */
export class ChoiceViewport {
  private _sizing?: ResizeObserver;
  private _choice?: { target: HTMLElement; row: HTMLElement; header?: HTMLElement };

  constructor(
    private readonly _control: HTMLElement,
    private readonly _panel: HTMLElement
  ) {
    if (typeof ResizeObserver !== 'undefined') {
      this._sizing = new ResizeObserver((entries, observer) => {
        if (observer !== this._sizing || !this._panel.isConnected || !this._panel.classList.contains('show')) return;
        if (entries.some((entry) => entry.target === this._control)) this._matchWidth();
        this._reveal();
      });
      this._sizing.observe(this._control);
    }

    this._matchWidth();
  }

  follow(target: HTMLElement, header?: HTMLElement): void {
    this._release();
    if (!target.matches(':focus-visible') || target.matches(':active')) return;
    const row = target.closest<HTMLElement>('.menu-item');

    if (!row) return;

    this._choice = { target, row, header };
    target.addEventListener('blur', this._release);
    // Intent may change without a blur, e.g. scrolling to a different result.
    this._panel.addEventListener('pointerdown', this._release, true);
    this._panel.addEventListener('wheel', this._release, { capture: true, passive: true });
    this._sizing?.observe(this._panel);
    this._sizing?.observe(row);
    if (header) this._sizing?.observe(header);
    this._reveal();
  }

  dispose(): void {
    this._release();
    this._sizing?.disconnect();
    this._sizing = undefined;
  }

  // Wheel browsing can leave focus on a result outside the viewport.
  // Return true when this key was needed to show it, not to choose it.
  revealBeforeActivation(target: HTMLElement, header?: HTMLElement): boolean {
    const row = target.closest<HTMLElement>('.menu-item');

    return !!row && this._panel.contains(row) && this._scrollToRow(row, header);
  }

  private _matchWidth(): void {
    this._panel.style.setProperty('--choice-width', `${this._control.getBoundingClientRect().width}px`);
  }

  private _reveal(): void {
    if (!this._choice) return;
    const { target, row, header } = this._choice;
    const menu = this._panel;

    if (!menu.contains(target) || !row.contains(target) || !target.matches(':focus-visible')) {
      this._release();

      return;
    }

    this._scrollToRow(row, header);
  }

  private _scrollToRow(row: HTMLElement, header?: HTMLElement): boolean {
    const menu = this._panel;
    const bounds = menu.getBoundingClientRect();
    const top = (header?.isConnected ? header.getBoundingClientRect().bottom : bounds.top) + menu.clientTop;
    const bottom = bounds.bottom - menu.clientTop;
    const item = row.getBoundingClientRect();

    // Fractional pixels can remain at the scroll limit. For a row taller
    // than the available space, align its start rather than oscillating.
    const distance = item.top < top || item.height > bottom - top ? item.top - top : Math.max(0, item.bottom - bottom);

    if (Math.abs(distance) < 1) return false;
    menu.scrollTop += Math.sign(distance) * Math.ceil(Math.abs(distance));

    return true;
  }

  private readonly _release = (): void => {
    if (!this._choice) return;
    const { target, row, header } = this._choice;

    this._choice = undefined;
    target.removeEventListener('blur', this._release);
    this._panel.removeEventListener('pointerdown', this._release, true);
    this._panel.removeEventListener('wheel', this._release, true);
    this._sizing?.unobserve(this._panel);
    this._sizing?.unobserve(row);
    if (header) this._sizing?.unobserve(header);
  };
}
