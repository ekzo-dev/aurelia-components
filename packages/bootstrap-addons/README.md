# @ekzo-dev/bootstrap-addons

Typed choices and duration editing for Aurelia 2. Install the matching
`@ekzo-dev/bootstrap` version. Use Bootstrap `6.0.0-alpha.2` with
`@floating-ui/dom` and `vanilla-calendar-pro`, and keep `aurelia` and
`@aurelia/dialog` together at `2.0.0-rc.0`.

```ts
import 'bootstrap/dist/css/bootstrap.min.css';
import '@ekzo-dev/bootstrap/styles.css';
import '@ekzo-dev/bootstrap-addons/styles.css';

import { BootstrapOptions } from '@ekzo-dev/bootstrap/fields';
import { BsSelectDropdown } from '@ekzo-dev/bootstrap-addons/select-dropdown';
import Aurelia from 'aurelia';
import { MyApp } from './my-app';

void Aurelia.register(BootstrapOptions, BsSelectDropdown).app(MyApp).start();
```

If the app already registers `BootstrapConfiguration`, add `BsSelectDropdown`
to the same registration instead of also registering `BootstrapOptions`.

```html
<bs-select-dropdown
  label="Room"
  options.bind="rooms"
  value.bind="roomId"
  empty-value.bind="undefined"
  preserve-missing-selection
></bs-select-dropdown>
```

The bound value is the selected key, not the visible caption. If submitting
with `FormData`, serialize typed keys yourself. Supply an empty option for
Clear. Enter in a search field does not select or submit; move to an option
first, then press Enter (Space for a checkbox).

- [BsSelectDropdown](src/forms/select-dropdown/README.md): typed options, search and multiple selection.
- [BsDurationInput](src/forms/duration-input/README.md): ISO 8601 durations.
  Import from `@ekzo-dev/bootstrap-addons/duration-input`. Use a browser with
  `Intl.NumberFormat` unit support. Importing both fields from the package root
  also loads the Temporal polyfill.

Run `npm ci` and `npm run example:bootstrap` from the repository root to
try both packages in a standalone Vite app.

## License

MIT © [Ekzo](https://github.com/ekzo-dev)
