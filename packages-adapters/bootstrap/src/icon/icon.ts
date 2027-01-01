import template from './icon.html';

import { bindable, customElement, resolve } from 'aurelia';
import iconsUrl from 'bootstrap-icons/bootstrap-icons.svg';

import { IBootstrapOptions } from '../configuration';

@customElement({
  name: 'bs-icon',
  template,
})
export class BsIcon {
  @bindable()
  name!: string;

  use!: SVGUseElement;

  private readonly _options = resolve(IBootstrapOptions);

  // The static xlink:href seeds the SVG namespace. The .attr command
  // updates that exact attribute without an SVG analyzer.
  get href(): string {
    return `${this._options.iconsSpritePath ?? iconsUrl}#${this.name}`;
  }
}
