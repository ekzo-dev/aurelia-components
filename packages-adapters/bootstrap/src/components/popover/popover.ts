import type { TooltipConfig } from 'bootstrap/js/dist/tooltip.js';

import { bindable, customAttribute } from 'aurelia';
import Popover from 'bootstrap/js/dist/popover.js';

import { BsTooltip, TooltipTrigger } from '../tooltip';

@customAttribute('bs-popover')
export class BsPopover extends BsTooltip {
  @bindable()
  content: string | Element | ((this: HTMLElement) => string | Element) = '';

  @bindable()
  offset: TooltipConfig['offset'] = [0, 8];

  @bindable()
  placement: TooltipConfig['placement'] = 'right';

  @bindable()
  template: string = `<div class="popover" role="tooltip">
    <div class="popover-arrow"></div>
    <h3 class="popover-header"></h3>
    <div class="popover-body"></div>
  </div>`;

  @bindable()
  trigger: TooltipTrigger = 'click';

  protected tooltip?: Popover;

  propertyChanged(name: keyof this, value: never) {
    if (name === 'title') {
      this.tooltip?.setContent({
        '.popover-header': value,
      });
    } else if (name === 'content') {
      this.tooltip?.setContent({
        '.popover-body': value,
      });
    } else {
      super.propertyChanged(name, value);
    }
  }

  protected createTooltip() {
    this.tooltip = new Popover(this.element, this.getOptions());
  }
}
