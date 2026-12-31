import template from './card.html';

import { bindable, customElement } from 'aurelia';

import { Variant } from '../../types';
import { theme } from '../../variants';

@customElement({
  name: 'bs-card-group',
  template: '<template class="card-group"><au-slot></au-slot></template>',
})
export class BsCardGroup {}

@customElement({
  name: 'bs-card-header',
  template: '<template class="card-header"><au-slot></au-slot></template>',
})
export class BsCardHeader {}

@customElement({
  name: 'bs-card-body',
  template: '<template class="card-body"><au-slot></au-slot></template>',
})
export class BsCardBody {}

@customElement({
  name: 'bs-card-footer',
  template: '<template class="card-footer"><au-slot></au-slot></template>',
})
export class BsCardFooter {}

@customElement({
  name: 'bs-card-overlay',
  template: '<template class="card-img-overlay"><au-slot></au-slot></template>',
})
export class BsCardOverlay {}

@customElement({
  name: 'bs-card',
  template,
})
export class BsCard {
  @bindable()
  variant?: Variant;

  get variantClasses(): string {
    if (!this.variant) return '';

    return theme(this.variant) + (this.variant === 'light' ? ' theme-muted' : ' theme-contrast');
  }
}
