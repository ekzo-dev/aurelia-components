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

Open **Bootstrap → Components → Stepper → Room Booking** for a [native Aurelia example](packages-adapters/bootstrap/src/components/stepper/stepper.stories.ts).
Enter a room name, then try five microphones. Correct the number to two and continue.
Go back and clear **Include microphones** to take the shorter path. Try 320px and 640px in Controls.
Bootstrap styles the progress list; the form owns validation, navigation and focus.
**Legacy → BS stepper** shows the old adapter, not a dependency of this example.

#### Versioning policy

Adapter packages must have the same major and minor versions as wrapped package.
