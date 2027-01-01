## Ekzo platform Aurelia basic component

Run `npm ci` and `npm run example:bootstrap` for a [standalone Aurelia app](examples/bootstrap/README.md)
using the Bootstrap 6 adapter and Addons from this checkout. See the [5.x migration notes](packages-adapters/bootstrap/README.md#migrating-from-5x).

#### To run Storybook

From the repository root with Node 22.22+ and npm 11:

```sh
npm ci
npm run storybook
```

Open **Bootstrap → Forms → Adorn → Edit In Place** for the [room comparison](examples/bootstrap/src/adorn.ts).
Type in **First room**, select part of the text and press **F2**. Only the first icon changes color;
keep typing to replace the selection. You can also use **Accent first icon**.
Change **Available width** in Controls to check the same draft at a different width.

#### Versioning policy

Adapter packages must have the same major and minor versions as wrapped package.
