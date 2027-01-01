# @ekzo-dev/bs-stepper (deprecated)

This Aurelia adapter for [Johann-S/bs-stepper](https://github.com/Johann-S/bs-stepper)
is deprecated. For new work, use the [Bootstrap 6 Stepper](https://getbootstrap.com/docs/6.0/components/stepper/)
to **show progress**. Your application decides when to change steps.

## Migrating an Aurelia view

Load Bootstrap's stylesheet once. In Bootstrap 6.0.0-alpha.2 the Stepper
is CSS and markup. There is no Stepper JavaScript plugin to import or
Aurelia resource to register.

For example, with `steps = ['Guest', 'Room', 'Review']` and `current = 1`
in your view model, **Room** is the current step:

```html
<ol class="stepper stepper-horizontal" aria-label="Booking progress">
  <li
    repeat.for="step of steps"
    class="stepper-item"
    active.class="current >= $index"
    fw-semibold.class="current === $index"
    aria-current.bind="current === $index ? 'step' : null & attr"
  >
    ${step}
  </li>
</ol>
```

- Bootstrap numbers the items in document order. Render only the steps
  that apply, and derive the current position from that list. If editing
  skips Guest, Room is now at index 0 and displays **1**.
- Apply `.active` to **every item through the current one** so the track
  connects them. Give only the current item `aria-current="step"` and a
  visible distinction. The filled track doesn't mean a form was saved.
- Omit `stepper-horizontal` for a vertical list. For a responsive layout,
  use `sm:stepper-horizontal` instead, inside an inline-size container.

The list doesn't switch panels, guard navigation or submit a form.
Keep Back and Next in the screen that owns the draft. Check that the
move is allowed **before** changing the current step. On refusal, keep
the current panel and focus the problem. On success, update the list
and panel together and move focus to a visible heading or field.
Use real buttons or links for any steps users can revisit.

## Keeping an existing wizard working

`BsStepper`, `BsStepperStep` and `IBsStepperEventDetail` still refer to the
legacy adapter. It loads its own script and styles. Remove its imports,
registrations and dependency once the last wizard has migrated.

- `<bs-stepper>` defaults to `linear` on, `animation` and `vertical` off.
  Linear mode restricts header navigation; it does not validate form data.
  Each `<bs-stepper-step>` takes a `label` and displays the supplied `number`.
- With `component.ref="stepper"`, `next()`, `previous()` and `reset()`
  navigate the legacy panels. **`to(2)` opens the second panel**, not the
  third. The method is one-based; event positions are zero-based.
- Listen on the stepper itself. For the move from the first to the second
  panel, `show.bs-stepper` carries `{ from: 0, to: 1, indexStep: 1 }` in
  `event.detail`. Call `event.preventDefault()` there to veto the move.
  `shown.bs-stepper` reports the change. Bootstrap 6's list emits neither
  event, so move those checks into the application's navigation logic.

## License

MIT © [Ekzo](https://github.com/ekzo-dev)
