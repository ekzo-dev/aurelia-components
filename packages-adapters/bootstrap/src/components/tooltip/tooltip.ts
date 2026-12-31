import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customAttribute, ICustomAttributeViewModel, resolve } from 'aurelia';
import Tooltip, { type TooltipConfig } from 'bootstrap/js/dist/tooltip.js';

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
export class BsTooltip implements ICustomAttributeViewModel {
  @bindable(coerceBoolean)
  animation: boolean = true;

  @bindable()
  allowList?: Record<keyof HTMLElementTagNameMap | '*', Array<string | RegExp>>;

  @bindable()
  boundary: TooltipConfig['boundary'] = 'clippingParents';

  @bindable()
  container: string | Element | false = false;

  @bindable()
  customClass?: string | (() => string) | undefined;

  @bindable()
  delay: number | { show: number; hide: number } = 0;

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
  template: string = `<div class="tooltip" role="tooltip">
    <div class="tooltip-arrow"></div>
    <div class="tooltip-inner"></div>
  </div>`;

  @bindable()
  title: string | Element | ((this: HTMLElement) => string | Element) = '';

  @bindable()
  trigger: TooltipTrigger = 'hover focus';

  protected tooltip?: Tooltip;

  constructor(protected readonly element: HTMLElement = resolve(HTMLElement)) {}

  attaching() {
    this.createTooltip();
  }

  detaching() {
    this.destroyTooltip();
  }

  propertyChanged(name: keyof this, value: never) {
    if (name === 'title') {
      this.tooltip?.setContent({
        '.tooltip-inner': value,
      });
    } else {
      this.destroyTooltip();
      this.createTooltip();
    }
  }

  toggle() {
    return this.tooltip?.toggle();
  }

  show() {
    return this.tooltip?.show();
  }

  hide() {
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

  setContent(content: Parameters<Tooltip['setContent']>[0] = {}) {
    return this.tooltip?.setContent(content);
  }

  protected createTooltip() {
    this.tooltip = new Tooltip(this.element, this.getOptions());
  }

  protected destroyTooltip() {
    this.tooltip?.dispose();
    this.tooltip = undefined;
  }

  protected getOptions(): Partial<TooltipConfig> {
    const options: Partial<TooltipConfig> = {};

    Object.keys((this as ICustomAttributeViewModel).$controller!.definition.bindables).forEach((name) => {
      if (this[name as keyof this] !== undefined) {
        // @ts-ignore
        options[name] = this[name as keyof this];
      }
    });

    return options;
  }
}
