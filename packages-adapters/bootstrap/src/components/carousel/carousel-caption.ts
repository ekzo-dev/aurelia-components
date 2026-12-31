import { customAttribute } from 'aurelia';

import { BaseAttribute } from '../base-attribute';

@customAttribute('bs-carousel-caption')
export class BsCarouselCaption extends BaseAttribute {
  get classes() {
    return ['position-absolute', 'bottom-0', 'start-0', 'end-0', 'p-3', 'text-center'];
  }
}
