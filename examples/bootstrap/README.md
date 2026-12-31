# Room booking with Aurelia and Bootstrap

From the repository root, with Node 22.22+ and npm 11:

```sh
npm run example:bootstrap
```

Follow the printed `cd` and `npm start` commands, then open the local URL.
Enter **Alex**, choose **Garden** and click **Preview booking**. The result
should be **Alex: Garden (ID 0)**. The preview runs entirely in the browser.

The setup script packs both packages from this checkout, copies the app to
a new temporary directory and installs the two archives there. It checks
their integrity against the install lock, then type-checks and builds the app.
The directory includes `bootstrap.tgz` and `bootstrap-addons.tgz` so you can
copy it and run `npm ci` without the original checkout.
No workspace links or path aliases. Other dependencies, including the public
`@ekzo-dev/toolkit`, come from npm. Re-run setup after changing package source;
the installed copy is a snapshot.

## What to look at

- [main.ts](src/main.ts) registers the adapter and the Addons field on the
  same Aurelia app. The typed lookup deliberately distinguishes `0` from
  `undefined`. The form reads the bound key, not the displayed caption.
- [booking.html](src/booking.html) uses an ordinary `bs-input`, a
  `bs-select-dropdown` and a native submit button with `bs-button`.
- [Vite config](vite.config.mjs) and [template types](src/resources.d.ts)
  handle the TypeScript, HTML, Sass and SVG shipped by the 5.x packages.
  Bootstrap Reboot supplies the base styles; the adapter imports the component
  styles and JavaScript. No second Bootstrap bundle is needed.

## Browser checks

In the generated app directory, not the repository root:

```sh
npx playwright install chromium firefox
npm test
```

This rebuilds the app and runs [the same interaction](booking.spec.mjs)
against Vite dev and production preview on loopback ports 5174 and 4174.
To inspect the production build yourself, use `npm run preview`.
