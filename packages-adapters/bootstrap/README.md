# @ekzo-dev/bootstrap

Aurelia 2 resources for Bootstrap 6. Use ordinary HTML for static markup;
register the adapter for two-way field binding, managed plugins and dialog
renderers.

## Start with one field

This version targets Bootstrap `6.0.0-alpha.2` and Aurelia + `@aurelia/dialog`
`2.0.0-rc.0`. Install one copy of each, plus Bootstrap's peers
`@floating-ui/dom` and `vanilla-calendar-pro`. To try the current checkout,
run `npm ci` and `npm run example:bootstrap` from the repository root.
The standalone app and its browser checks live in `examples/bootstrap/`.

```ts
import 'bootstrap/dist/css/bootstrap.min.css';
import '@ekzo-dev/bootstrap/styles.css';

import { BootstrapOptions, BsInput } from '@ekzo-dev/bootstrap/fields';
import Aurelia, { customElement } from 'aurelia';

@customElement({
  name: 'name-entry',
  dependencies: [BsInput],
  template: `<bs-input label="Name" value.bind="name"></bs-input><output>\${name}</output>`,
})
class NameEntry {
  name = '';
}

void Aurelia.register(BootstrapOptions).app(NameEntry).start();
```

Mount with `<name-entry></name-entry>`. Use a browser ESM bundler and
standard decorators. With Vite 7 set `esbuild.target` to `'es2022'` for
development; in TypeScript use ES2022, ESNext modules and bundler resolution.

## Add an icon, unit or action

Use `bs-input` for a plain field. Use `bs-adorned-input` for the same
binding and validation with content at either end of the native input.
With `BootstrapConfiguration`, a search field can use the built-in sprite:

```html
<bs-adorned-input type="search" aria-label="Search rooms" value.bind="query">
  <bs-icon au-slot="start" class="form-adorn-icon" name="search" aria-hidden="true"></bs-icon>
</bs-adorned-input>
```

For the smaller setup above, import `BsAdornedInput` from
`@ekzo-dev/bootstrap/fields` and add it to the component's `dependencies`.
Use your own SVG inside `<span au-slot="start" class="form-adorn-icon" aria-hidden="true">`
or use text. The fields entry point doesn't load an icon set.

```html
<bs-adorned-input type="number" label="Distance (km)" min="0" value.bind="distance">
  <span au-slot="end" class="form-adorn-text" aria-hidden="true">km</span>
</bs-adorned-input>
```

- Prefer `label`. Both inputs forward `aria-label` to the native control
  when there's no visible label. Put a meaningful unit in the label or
  help text, not just in a decorative suffix.
- `start` and `end` follow writing direction. Use `if.bind` on projected
  content to change it without replacing the input. A button belongs to
  the caller: give it `type="button"`, a name, its own `click.trigger`
  and, when needed, `disabled.bind`. Bootstrap's `btn-icon` fits at the end.
  Disabling the input alone doesn't disable a separate button.
- Supported types: `text` (default), `search`, `email`, `tel`, `url`,
  `password` and `number`. Other types are rejected; keep file, color,
  range and date controls on `bs-input`. This isn't a select or textarea.
  `bs-size` sizes the shell; `size` still belongs to the native input.
  With `floating-label`, the label stays raised so it clears the adornment.

Try **Compare rooms** on the standalone fields page. Press F2 in the first
search to change only its icon color. The button inside the second field
swaps the edits; only **Compare** submits.

## Registration

- Import `BootstrapConfiguration` from `@ekzo-dev/bootstrap` for the full
  catalog, including `BsIcon`. The bundler must support SVG URL imports.
  Set `iconsSpritePath` to use your own sprite.
- For smaller graphs, register `BootstrapOptions` once and only the resources
  you need. Use `/fields` for form fields, `/menu` for dropdowns and close
  buttons, and `/dialog` for modal and drawer resources and configurations.
  `registerComponents: false` skips registration but still loads the root module.
- Each `customize` call returns a new configuration. Later calls override only
  the options you pass. Register the resulting configuration once per app.
- Import the Bootstrap stylesheet once per document, then the adapter stylesheet.
  Don't also import `bootstrap.bundle.js` or initialize another plugin on the same element.

## DialogService

```ts
import { DialogConfigurationBootstrapModal } from '@ekzo-dev/bootstrap/dialog';

// Register this alongside BootstrapOptions or BootstrapConfiguration.
const renderer = DialogConfigurationBootstrapModal.customize((settings) => {
  settings.options.size = 'lg';
});
```

Bootstrap owns the native dialog, focus, scroll lock and transitions.
Close via the Aurelia controller, not native `close()` or `method="dialog"`.
Escape, backdrop and Close request cancellation. An asynchronous
`canDeactivate` veto leaves the dialog interactive.

A long dialog scrolls as a whole by default. Choose `<bs-modal scrollable>`
or `options: { scrollable: true }` to scroll the body under a fixed header.
`DialogConfigurationBootstrapOffcanvas` uses a Bootstrap drawer instead.

## Responsive inline navigation

```html
<bs-navbar expand="md" role="navigation" aria-label="Main">
  <a bs-navbar-brand href="/">Home</a>
  <bs-navbar-toggler target="#primary" label="Toggle navigation"></bs-navbar-toggler>
  <div bs-collapse id="primary">
    <ul bs-navbar-nav>
      <li bs-nav-item><a bs-nav-link href="/calendar">Calendar</a></li>
    </ul>
  </div>
</bs-navbar>
```

Project the toggler and collapse directly into the navbar. Give each panel a
unique ID and target it with a CSS selector. Bootstrap Collapse owns the
button and compact state. The same panel expands at the chosen **container**
width and returns to its prior state when narrowed. `xxl` maps to `2xl`.
This is inline navigation; use a drawer for a modal overlay.

## Migrating from 5.x

- Replace deep source imports and Sass partials with the entry points and
  styles above. Packages now ship compiled ESM, embedded templates, declarations
  and structural CSS. Consumers need no Sass pipeline, Popper or `@types/bootstrap`.
- `bs-button` maps its variants to appearance and theme classes. Give buttons
  in an input group the `input-group-btn` class to keep the focus outline visible.
  Use native buttons for actions that must be disabled.
- `bs-input`, `bs-select` and `bs-textarea` put `form-field` on their hosts.
  Bootstrap supplies the grid and gap. Remove extra label margins or display
  overrides that defeat that layout. For required markers, target the direct
  field label rather than every label inside a compound field.
- `bs-select` uses Aurelia's native select binding. Supply the complete set of
  choices when binding multiple values: the native binding can drop values
  that have no matching option. For typed keys, submit the bound model;
  browser `FormData` can contain the displayed label instead.
- A toast keeps its timing settings until dismissed. Changes to `autohide`
  and `delay` apply when the next notification opens.
- Use `<button type="button" bs-dropdown-item>` for commands and anchors with
  `href` for links. Pagination items render their own buttons; project text or
  an icon, not another button or link. Set `label` for icon-only actions.
- Accordion toggles are `button.accordion-header` inside a heading. Update
  drag handles and selectors that assumed `h2.accordion-header`.
- `bs-dropdown-menu` locates a sibling `bs-dropdown-toggle` or accepts
  `trigger.bind`. [Menu events](https://getbootstrap.com/docs/6.0/components/menu/)
  bubble from the trigger, e.g. `shown.bs.menu`. Use `placement`, `strategy`,
  `container` and `floating-config`. Only `strategy` carries over from
  `popper-config`. Close a command menu before disabling its trigger.
- Dialogs and drawers use `dialog.dialog` and `dialog.drawer` with
  `.dialog-body` and `.drawer-body`. Listen for v6 dialog/drawer events.
  Native modals manage focus and centering. Use `animation.bind="false"`
  for instant transitions. DialogService drawers stay overlays regardless of
  screen width. Use `<bs-offcanvas responsive="md">` for content that becomes inline.
- For interaction-based feedback use `data-bs-validate` instead of
  `.was-validated`. `checkValidity()` alone doesn't force `:user-invalid`.
  Use `valid` for explicit presentation and `setCustomValidity(message)`
  for native submission blocking. Clear with an empty string.
  When an input or textarea loses focus during a pointer press, a validation
  message can move the intended target. The field keeps its height through
  that press. The browser still decides whether to click and the form still
  decides whether to submit.
- Carousel touch handling belongs to Bootstrap. Use `rootMargin` for
  scrollspy instead of the old `offset` and `method` settings.
- A responsive horizontal list group needs an enclosing query container
  such as `<div class="contains-inline">`. Responsive tables still use
  the viewport, and tables remain non-responsive unless requested.

See the [Bootstrap migration guide](https://getbootstrap.com/docs/6.0/guides/migration/)
for upstream markup, utility and browser changes.
