import type { TooltipConfig } from 'bootstrap/js/dist/tooltip.js';

import { bindable, customAttribute } from 'aurelia';
import Popover from 'bootstrap/js/dist/popover.js';

import { BsTooltip, TooltipTrigger } from '../tooltip';
import { trackOpening } from '../tooltip/opening';

const AttachedPopover = trackOpening(Popover);

@customAttribute({ name: 'bs-popover', defaultProperty: 'content' })
export class BsPopover extends BsTooltip {
  @bindable()
  content: string | Element | ((this: HTMLElement) => string | Element) = '';

  @bindable()
  offset: TooltipConfig['offset'] = [0, 8];

  @bindable()
  placement: TooltipConfig['placement'] = 'right';

  @bindable()
  template: string = Popover.Default.template;

  @bindable()
  trigger: TooltipTrigger = 'click';

  propertyChanged(name: keyof this) {
    if ((name === 'title' || name === 'content') && (this.title || this.content)) {
      // Before first show, Bootstrap uses this map instead of the initial options.
      this.setContent({
        '.popover-header': this.contentEntry(this.title),
        '.popover-body': this.contentEntry(this.content),
      });
    } else {
      super.propertyChanged(name);
    }
  }

  protected createTooltip() {
    const options = Object.assign(this.getOptions(), { content: this.content ?? '' });

    return new AttachedPopover(this.element, options);
  }
}
