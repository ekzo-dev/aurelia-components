# @ekzo-dev/bootstrap

Bootstrap 5 components and attributes for Aurelia 2. Register
`BootstrapConfiguration` once on the same Aurelia instance that starts the app:

```ts
import 'bootstrap/dist/css/bootstrap-reboot.min.css';
import { BootstrapConfiguration } from '@ekzo-dev/bootstrap';
import Aurelia from 'aurelia';
import { MyApp } from './my-app';

void Aurelia.register(BootstrapConfiguration).app(MyApp).start();
```

```html
<form submit.trigger="submit($event)">
  <bs-input label="Guest name" value.bind="guest" required></bs-input>
  <button type="submit" bs-button>Continue</button>
</form>
```

The 5.x packages ship TypeScript source. Use a browser bundler that handles
standard decorators, HTML imports as unmodified template strings, Sass and SVG
URLs. Keep Aurelia and `@aurelia/dialog` on the same version. The adapter
loads Bootstrap's JavaScript and component styles; don't add a second bundle.

For a working Vite setup, run `npm run example:bootstrap` from the root of
[Aurelia Components](https://github.com/ekzo-dev/aurelia-components) at this
revision. See `examples/bootstrap/` for the configuration and TypeScript
declarations. The example also uses the optional `@ekzo-dev/bootstrap-addons`
package for a typed dropdown.

[MIT license](LICENSE).
