import 'bootstrap/dist/css/bootstrap.min.css';
import '@ekzo-dev/bootstrap/styles.css';

import { BootstrapOptions, BsInput } from '@ekzo-dev/bootstrap/fields';
import Aurelia, { customElement } from 'aurelia';

@customElement({
  name: 'name-entry',
  dependencies: [BsInput],
  template: `<bs-input label="Name" value.bind="name"></bs-input>
    <button class="btn-solid theme-primary" type="button" click.trigger="name = ''">Clear</button>
    <output>\${name}</output>`,
})
class NameEntry {
  name = '';
}

void Aurelia.register(BootstrapOptions).app(NameEntry).start();
