/**
 * One open choice panel. Bootstrap owns placement and keyboard navigation;
 * keep its direct items and scroll only the part hidden by the sticky filter
 * or by a smaller allocation. There is no selection or focus assignment here.
 */
export class ChoiceViewport {
  private sizing?: ResizeObserver;
  private choice?: { target: HTMLElement; row: HTMLElement; header?: HTMLElement };

  constructor(
    private readonly control: HTMLElement,
    private readonly panel: HTMLElement
  ) {
    if (typeof ResizeObserver !== 'undefined') {
      this.sizing = new ResizeObserver((entries, observer) => {
        if (observer !== this.sizing || !panel.isConnected || !panel.classList.contains('show')) return;
        if (entries.some((entry) => entry.target === control)) this.matchWidth();
        this.reveal();
      });
      this.sizing.observe(control);
    }

    this.matchWidth();
  }

  follow(target: HTMLElement, header?: HTMLElement): void {
    this.release();
    if (!target.matches(':focus-visible') || target.matches(':active')) return;
    const row = target.closest<HTMLElement>('.menu-item');

    if (!row) return;

    this.choice = { target, row, header };
    target.addEventListener('blur', this.release);
    // Intent may change without a blur, e.g. scrolling to a different result.
    this.panel.addEventListener('pointerdown', this.release, true);
    this.panel.addEventListener('wheel', this.release, { capture: true, passive: true });
    this.sizing?.observe(this.panel);
    this.sizing?.observe(row);
    if (header) this.sizing?.observe(header);
    this.reveal();
  }

  dispose(): void {
    this.release();
    this.sizing?.disconnect();
    this.sizing = undefined;
  }

  private matchWidth(): void {
    this.panel.style.setProperty('--choice-width', `${this.control.getBoundingClientRect().width}px`);
  }

  private reveal(): void {
    if (!this.choice) return;
    const { target, row, header } = this.choice;
    const menu = this.panel;

    if (!menu.contains(target) || !row.contains(target) || !target.matches(':focus-visible')) {
      this.release();

      return;
    }

    const bounds = menu.getBoundingClientRect();
    const top = (header?.isConnected ? header.getBoundingClientRect().bottom : bounds.top) + menu.clientTop;
    const bottom = bounds.bottom - menu.clientTop;
    const item = row.getBoundingClientRect();

    if (item.top < top || item.height > bottom - top) menu.scrollTop += Math.floor(item.top - top);
    else if (item.bottom > bottom) menu.scrollTop += Math.ceil(item.bottom - bottom);
  }

  private readonly release = (): void => {
    if (!this.choice) return;
    const { target, row, header } = this.choice;

    this.choice = undefined;
    target.removeEventListener('blur', this.release);
    this.panel.removeEventListener('pointerdown', this.release, true);
    this.panel.removeEventListener('wheel', this.release, true);
    this.sizing?.unobserve(this.panel);
    this.sizing?.unobserve(row);
    if (header) this.sizing?.unobserve(header);
  };
}
