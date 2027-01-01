import template from './breadcrumb.html';

import { bindable, customElement, ICustomElementViewModel } from 'aurelia';

@customElement({
  name: 'bs-breadcrumb',
  template,
})
export class BsBreadcrumb implements ICustomElementViewModel {
  @bindable()
  divider?: string;

  get dividerText(): string | undefined {
    return this.divider?.trimStart().startsWith('<svg') ? undefined : this.divider;
  }

  get dividerConfig(): Record<string, string> {
    if (!this.divider || this.dividerText !== undefined) return {};

    return {
      '--bs-breadcrumb-divider-icon': `url("data:image/svg+xml,${encodeURIComponent(this.divider)}")`,
      '--bs-breadcrumb-divider-width': '1em',
    };
  }
}
