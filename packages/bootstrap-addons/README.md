# @ekzo-dev/bootstrap-addons

Additional Bootstrap 5 fields for Aurelia 2. Register the fields you use
alongside `BootstrapConfiguration`:

```ts
import 'bootstrap/dist/css/bootstrap-reboot.min.css';
import { BootstrapConfiguration } from '@ekzo-dev/bootstrap';
import { BsSelectDropdown } from '@ekzo-dev/bootstrap-addons';
import Aurelia from 'aurelia';
import { MyApp } from './my-app';

void Aurelia.register(BootstrapConfiguration, BsSelectDropdown).app(MyApp).start();
```

```html
<bs-select-dropdown
  label="Room"
  options.bind="rooms"
  value.bind="roomId"
  empty-value.bind="undefined"
></bs-select-dropdown>
```

- [BsSelectDropdown](src/forms/select-dropdown/README.md): typed options, search and multiple selection.
- [BsDurationInput](src/forms/duration-input/README.md): ISO 8601 durations. Register `BsDurationInput`
  and use a browser with `Intl.DurationFormat` support.

Keep one copy of the adapter and its Aurelia runtime. Use Bootstrap 5.3
and `@popperjs/core` 2 with the 5.x packages. Like the adapter, Addons
ships TypeScript, HTML and Sass source.

For the standalone Vite app, run `npm run example:bootstrap` from the root of
[Aurelia Components](https://github.com/ekzo-dev/aurelia-components) at this
revision. The app and its browser checks are in `examples/bootstrap/`.

MIT © [Ekzo](https://github.com/ekzo-dev). See [LICENSE](LICENSE).
