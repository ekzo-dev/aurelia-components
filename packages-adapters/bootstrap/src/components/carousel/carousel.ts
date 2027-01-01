import template from './carousel.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement, ICustomElementViewModel, resolve, slotted } from 'aurelia';
import Carousel from 'bootstrap/js/dist/carousel.js';

import { coerceBooleanOrString, uniqueId } from '../../utils';

@customElement({
  name: 'bs-carousel',
  template,
})
export class BsCarousel implements ICustomElementViewModel, EventListenerObject {
  @bindable(coerceBooleanOrString('carousel'))
  ride: boolean | 'carousel' = false;

  @bindable(coerceBoolean)
  fade: boolean = false;

  @bindable({ set: Number })
  interval: number = 5000;

  @bindable(coerceBoolean)
  keyboard: boolean = true;

  @bindable(coerceBooleanOrString('hover'))
  pause: false | 'hover' = 'hover';

  @bindable(coerceBoolean)
  wrap: boolean = true;

  /** @deprecated Scrolling and touch gestures are native in Bootstrap 6. */
  @bindable(coerceBoolean)
  touch: boolean = true;

  @bindable(coerceBoolean)
  indicators: boolean = false;

  @bindable(coerceBoolean)
  controls: boolean = false;

  @bindable(coerceBoolean)
  dark: boolean = false;

  @slotted('.carousel-item:not(.carousel-item-clone)')
  items!: HTMLElement[];

  readonly carouselId = uniqueId();
  readonly target = `[data-carousel-id="${this.carouselId}"]`;

  activeSlide: number = 0;

  #carousel?: Carousel;

  constructor(protected readonly element: HTMLElement = resolve(HTMLElement)) {}

  attached() {
    this.element.addEventListener('slid.bs.carousel', this);
    this.#createCarousel(Boolean(this.ride));
  }

  detaching() {
    this.element.removeEventListener('slid.bs.carousel', this);
    this.#destroyCarousel();
  }

  itemsChanged(items: HTMLElement[]) {
    const active = items.findIndex((item) => item.classList.contains('active'));

    this.activeSlide = Math.max(0, active);
    // Bootstrap observes only the slides that existed at construction.
    if (this.#carousel) this.#createCarousel();
  }

  propertiesChanged(changes: Record<string, unknown>) {
    const options = ['controls', 'fade', 'indicators', 'interval', 'keyboard', 'pause', 'ride', 'wrap'];

    if (this.#carousel && options.some((key) => key in changes)) {
      this.#createCarousel('ride' in changes ? Boolean(this.ride) : this.#autoplay);
    }
  }

  prev(): void {
    return this.#carousel?.prev();
  }

  next(): void {
    return this.#carousel?.next();
  }

  nextWhenVisible(): void {
    return this.#carousel?.nextWhenVisible();
  }

  to(index: number): void {
    return this.#carousel?.to(index);
  }

  cycle(): void {
    this.#setCycling(true);
  }

  pauseCycle(): void {
    this.#setCycling(false);
  }

  handleEvent(event: Event) {
    if (event.target === this.element && 'to' in event && typeof event.to === 'number') {
      this.activeSlide = event.to;
    }
  }

  get #autoplay(): boolean {
    // Hover temporarily stops the timer; only the control records a lasting pause.
    return Boolean(this.ride && !this.element.querySelector('.carousel-control-play-pause.paused'));
  }

  #setCycling(playing: boolean): void {
    if (!this.#carousel) return;

    // Bootstrap's cycle/pause only affect the timer. Changing the control's
    // intent requires the autoplay option, not a synthetic click.
    if (this.ride && playing !== this.#autoplay) {
      this.#createCarousel(playing);
    } else if (playing) {
      this.#carousel.cycle();
    } else {
      this.#carousel.pause();
    }
  }

  #createCarousel(autoplay = this.#autoplay) {
    this.#destroyCarousel();

    if (this.wrap) {
      // Leaving stop mode: Bootstrap only writes disabled in stop mode.
      const buttons = `[data-bs-slide][data-bs-target='${this.target}']`;

      for (const control of this.element.querySelectorAll<HTMLButtonElement>(buttons)) {
        control.disabled = false;
      }
    }

    this.#carousel = new Carousel(this.element, {
      interval: this.interval,
      keyboard: this.keyboard,
      ends: this.wrap ? 'loop' : 'stop',
      pause: this.pause,
      autoplay,
    });
  }

  #destroyCarousel() {
    this.#carousel?.pause();
    this.#carousel?.dispose();
    this.#carousel = undefined;
  }
}
