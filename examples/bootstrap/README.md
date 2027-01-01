# Room booking with Aurelia and Bootstrap

From the repository root, with Node 22.22+ and npm 11:

```sh
npm ci
npm run example:bootstrap
```

Follow the printed `cd` and `npm start` commands, then open the local URL.
Enter **Alex**, choose **Garden** and click **Preview booking**. The result
should be **Alex: Garden (ID 0)**. The preview runs entirely in the browser.

The setup script builds the adapter, then Addons, packs both packages from this checkout, copies the app to
a new temporary directory and installs the two archives there. It checks
their integrity against the install lock, then type-checks and builds the app.
The directory includes `bootstrap.tgz` and `bootstrap-addons.tgz` so you can
copy it and run `npm ci` without the original checkout.
No workspace links or path aliases. Bootstrap and the Aurelia runtime come from npm.
The packages already contain their binding helpers and templates. Re-run setup after changing package source;
the installed copy is a snapshot.

## What to look at

- [main.ts](src/main.ts) registers the adapter and the Addons field on the
  same Aurelia app. The typed lookup deliberately distinguishes `0` from
  `undefined`. The form reads the bound key, not the displayed caption.
- [booking.html](src/booking.html) uses an ordinary `bs-input`, a
  `bs-select-dropdown` and a native submit button with `bs-button`.
- [Vite](vite.config.mjs) compiles the application's own decorators. The
  adapter and Addons ship JavaScript, declarations and stylesheets.
  Import Bootstrap's base CSS once, followed by those two stylesheets.

## Try Form Adorn

Open `/fields.html` and scroll to **Compare rooms**. Enter `Library` in
the first field. Select a few characters and press F2. Only the first
icon changes color; the selection stays in place. Press F2 to switch back.
Tab from the second field to **Swap rooms**. Swapping edits the inputs;
**Compare** updates the last comparison. Empty a required field and try
again to see why it wasn't accepted.

[AdornExample](src/adorn.ts) uses `BsAdornedInput` from the fields entry
point, a decorative SVG, a separate button and a unit in the label.
It doesn't create its own application or require a custom stylesheet.
See the [browser checks](tests/adorn.spec.mjs) for keyboard and RTL use.

## Other examples

Follow the links below the booking form:

- **Basic field** imports only the fields entry point.
- **Form fields** compares ordinary and floating labels, grouped controls,
  required choices and validation feedback.
- **Photo album** combines a toolbar, pagination, collapsible panels and a carousel.
- **Travel time** shows how to submit a duration without losing fractional seconds or weeks.
- **Search and confirm** shows keyboard selection and a dialog that can refuse cancellation.
- **Field lifetimes** starts with a saved value. Load the options, select a room,
  unlock the field, then try the timing accordion and summary drawer.
- **Navigation** compares inline navbars with an ordinary disclosure. Try resizing
  while the compact menu is open.
- **Long dialogs** compares the renderer and the standalone element. Switch
  between whole-dialog and body scrolling, then turn off the full schedule.

## Browser checks

In the generated app directory, not the repository root:

```sh
npx playwright install chromium firefox
npm test
```

This rebuilds the app and runs [the booking test](booking.spec.mjs) and the [other examples](tests/)
against Vite dev and production preview on loopback ports 5174 and 4174.
To inspect the production build yourself, use `npm run preview`.
