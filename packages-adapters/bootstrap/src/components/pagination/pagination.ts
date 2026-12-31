import template from './pagination.html';

import { bindable, customElement } from 'aurelia';

@customElement({
  name: 'bs-pagination',
  template,
})
export class BsPagination {
  @bindable()
  size?: 'sm' | 'lg';
}
