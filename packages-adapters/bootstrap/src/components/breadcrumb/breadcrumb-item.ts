import template from './breadcrumb-item.html';

import { coerceBoolean } from '@ekzo-dev/toolkit';
import { bindable, customElement, ICustomElementViewModel, optional, resolve } from 'aurelia';

import { BsBreadcrumb } from './breadcrumb';

@customElement({
  name: 'bs-breadcrumb-item',
  template,
  processContent(element, platform) {
    // Keep Bootstrap's padding on the actual link. Plain text needs its own wrapper.
    let link = element.querySelector(':scope > a');

    if (!link) {
      link = platform.document.createElement('span');
      link.append(...Array.from(element.childNodes));
      element.append(link);
    }
    link.classList.add('breadcrumb-link');
    if (!link.hasAttribute('active.class')) link.setAttribute('active.class', '$host.active');
  },
})
export class BsBreadcrumbItem implements ICustomElementViewModel {
  @bindable(coerceBoolean)
  active: boolean = false;

  readonly breadcrumb = resolve(optional(BsBreadcrumb));
}
