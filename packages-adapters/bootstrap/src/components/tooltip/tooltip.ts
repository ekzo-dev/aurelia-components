import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customAttribute, ICustomAttributeViewModel, resolve } from 'aurelia';
import Tooltip, { type TooltipConfig } from 'bootstrap/js/dist/tooltip.js';

import { getOpening, trackOpening } from './opening';

const AttachedTooltip = trackOpening(Tooltip);
const optionNames = Object.keys(Tooltip.Default) as (keyof TooltipConfig)[];

type TipContent = Parameters<Tooltip['setContent']>[0];

export type TooltipTrigger =
  | 'click'
  | 'hover'
  | 'focus'
  | 'manual'
  | 'click hover'
  | 'click focus'
  | 'hover focus'
  | 'click hover focus';

@customAttribute({
  name: 'bs-tooltip',
  defaultProperty: 'title',
})
export class BsTooltip implements ICustomAttributeViewModel, Partial<TooltipConfig> {
  @bindable(coerceBoolean)
  animation: boolean = true;

  @bindable()
  allowList?: TooltipConfig['allowList'];

  @bindable()
  boundary: TooltipConfig['boundary'] = 'clippingParents';

  @bindable()
  container: string | Element | false = false;

  @bindable()
  customClass?: string | (() => string) | undefined;

  @bindable({ set: (value: unknown) => (typeof value === 'string' ? Number(value) : value) })
  delay: TooltipConfig['delay'] = 0;

  @bindable()
  fallbackPlacements: string[] = ['top', 'right', 'bottom', 'left'];

  @bindable(coerceBoolean)
  html: boolean = false;

  @bindable()
  offset: TooltipConfig['offset'] = [0, 6];

  @bindable()
  placement: TooltipConfig['placement'] = 'top';

  @bindable()
  floatingConfig: TooltipConfig['floatingConfig'] = null;

  @bindable(coerceBoolean)
  sanitize: boolean = true;

  @bindable()
  sanitizeFn?: TooltipConfig['sanitizeFn'];

  @bindable()
  selector: string | false = false;

  @bindable()
  template: string = Tooltip.Default.template;

  @bindable()
  title: string | Element | ((this: HTMLElement) => string | Element) = '';

  @bindable()
  trigger: TooltipTrigger = 'hover focus';

  protected tooltip?: Tooltip;

  constructor(protected readonly element: HTMLElement = resolve(HTMLElement)) {}

  attaching() {
    this.tooltip = this.createTooltip();
  }

  detaching() {
    const tooltip = this.tooltip;
    const opening = getOpening(tooltip);

    if (!tooltip) return;
    this.tooltip = undefined;

    if (opening) {
      opening.replace = undefined;
      opening.content = undefined;
      tooltip.disable();
      if (tooltip.tip) tooltip.tip.hidden = true;

      // A failed show belongs to its caller. Disposal must still complete.
      const dispose = () => this.#dispose(tooltip);

      return opening.ready.then(dispose, dispose);
    }

    this.#dispose(tooltip);
  }

  propertyChanged(name: keyof this) {
    if (!this.tooltip) return;

    if (name === 'title' && this.title) {
      this.setContent({ '.tooltip-inner': this.contentEntry(this.title) });

      return;
    }

    // Bootstrap also consults its initial title when deciding whether to show.
    // Clearing the last content must not leave an empty floating shell.
    const opening = getOpening(this.tooltip);

    if (opening) opening.replace = () => this.#reconfigure();
    else this.#reconfigure();
  }

  toggle(): Promise<void> | undefined {
    const opening = getOpening(this.tooltip);

    if (opening) return opening.ready.then(() => this.toggle());

    return this.tooltip?.toggle();
  }

  show() {
    return this.tooltip?.show();
  }

  hide(): Promise<void> | undefined {
    const opening = getOpening(this.tooltip);

    if (opening) return opening.ready.then(() => this.hide());

    return this.tooltip?.hide();
  }

  enable() {
    return this.tooltip?.enable();
  }

  disable() {
    return this.tooltip?.disable();
  }

  toggleEnabled() {
    return this.tooltip?.toggleEnabled();
  }

  update() {
    return this.tooltip?.update();
  }

  setContent(content: TipContent = {}) {
    const opening = getOpening(this.tooltip);

    if (opening) opening.content = content;
    else this.tooltip?.setContent(content);
  }

  protected createTooltip() {
    return new AttachedTooltip(this.element, this.getOptions());
  }

  protected contentEntry(value: BsTooltip['title']) {
    // TemplateFactory invokes setContent callbacks without the trigger context.
    return typeof value === 'function' ? value.bind(this.element) : (value ?? null);
  }

  protected getOptions(): Partial<TooltipConfig> {
    const options: Partial<TooltipConfig> = {};

    optionNames.forEach(<K extends keyof TooltipConfig>(key: K) => {
      if (this[key] !== undefined) options[key] = this[key];
    });

    return options;
  }

  #reconfigure() {
    if (this.tooltip) this.#dispose(this.tooltip);
    this.tooltip = this.createTooltip();
  }

  #dispose(tooltip: Tooltip) {
    const tip = tooltip.tip;

    if (tip && this.element.getAttribute('aria-describedby') === tip.id) {
      this.element.removeAttribute('aria-describedby');
    }

    tooltip.dispose();
  }
}
