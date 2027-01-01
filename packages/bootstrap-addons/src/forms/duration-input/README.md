# Duration Input

A form control for entering time durations in ISO 8601 format.

## Overview

Enter years, months, days, hours, minutes and seconds separately, or paste a duration such as `P5DT1H` into any unit. The six fields submit one ISO 8601 value when you supply a `name`. An empty editor yields `''`; an explicit zero yields `PT0S`.

The unit boxes edit nonnegative whole units. A value they cannot reproduce
exactly, such as `PT1.5S` or `P1W`, appears in the same named input as editable
ISO text. Saving an untouched value preserves its spelling. The input stays
in text mode while you type; loading a new whole-unit duration restores the
boxes. A malformed full-duration paste into a box leaves its value alone.

Invalid ISO text and out-of-range unit edits fail native validation. Correct
the draft before submitting. Set `invalid-duration-message` to localize the
format error. A caller's `setCustomValidity` message takes precedence.

## Features

- ISO 8601 duration format support
- Localized unit labels and accessible names
- Integration with Bootstrap form validation
- Floating label support
- Size variants (sm, lg)
- Full Bootstrap styling
- Inherits all BaseField functionality

## Basic Usage

```html
<bs-duration-input value.bind="duration" label="Duration"></bs-duration-input>
```

```typescript
export class MyComponent {
  duration = 'P5DT1H30M'; // 5 days, 1 hour, 30 minutes
}
```

## Examples

### With Validation

```html
<form data-bs-validate submit.trigger="$event.preventDefault()">
  <bs-duration-input
    name="duration"
    value.bind="duration"
    label="Task Duration"
    required
    invalid-feedback="Please enter a duration"
  ></bs-duration-input>
  <button type="submit">Validate</button>
</form>
```

### With Floating Label

```html
<bs-duration-input value.bind="duration" label="Duration" floating-label.bind="true" bs-size="lg"></bs-duration-input>
```

### Custom Validation

```html
<bs-duration-input
  value.bind="duration"
  label="Duration"
  valid.bind="isValid"
  valid-feedback="Duration is valid"
  invalid-feedback="Duration must be at least 1 hour"
></bs-duration-input>
```

```typescript
export class MyComponent {
  duration = '';

  get isValid() {
    if (!this.duration) return undefined;
    // Check if duration is at least 1 hour
    const match = this.duration.match(/PT(\d+)H/);
    return match && parseInt(match[1]) >= 1;
  }
}
```

## Bindable Properties

| Property        | Type           | Default | Description                                                |
| --------------- | -------------- | ------- | ---------------------------------------------------------- |
| `value`         | `string`       | -       | Two-way bound ISO 8601 duration string (e.g., `P5DT1H30M`) |
| `bsSize`        | `'sm' \| 'lg'` | -       | Bootstrap size variant                                     |
| `floatingLabel` | `boolean`      | `false` | Enable floating label style                                |

### Inherited from BaseField

| Property          | Type                    | Default | Description                                                                 |
| ----------------- | ----------------------- | ------- | --------------------------------------------------------------------------- |
| `name`            | `string`                | -       | Input name attribute                                                        |
| `label`           | `string`                | -       | Label text                                                                  |
| `title`           | `string`                | -       | Title attribute                                                             |
| `disabled`        | `boolean`               | `false` | Disable the input                                                           |
| `required`        | `boolean`               | `false` | Mark as required                                                            |
| `valid`           | `boolean`               | -       | Validation state (undefined = not validated, true = valid, false = invalid) |
| `validFeedback`   | `string`                | -       | Valid feedback message                                                      |
| `invalidFeedback` | `string`                | -       | Invalid feedback message                                                    |
| `form`            | `string`                | -       | Associated form id                                                          |
| `text`            | `string \| HTMLElement` | -       | Helper text displayed below the input                                       |

## ISO 8601 Duration Format

The component uses ISO 8601 duration format:

- `P` - Period designator (required)
- `nY` - Number of years
- `nM` - Number of months (before `T`)
- `nD` - Number of days
- `T` - Time designator (required if hours/minutes/seconds are present)
- `nH` - Number of hours
- `nM` - Number of minutes
- `nS` - Number of seconds

### Examples

- `P5D` - 5 days
- `PT2H` - 2 hours
- `PT30M` - 30 minutes
- `P1DT6H30M` - 1 day, 6 hours, 30 minutes
- `PT1H30M45S` - 1 hour, 30 minutes, 45 seconds

## Styling

The component uses standard Bootstrap form control classes and can be styled using Bootstrap utilities:

```html
<bs-duration-input value.bind="duration" label="Duration" class="mb-3" bs-size="sm"></bs-duration-input>
```

## Environment

The duration editor uses the Temporal polyfill and the browser's `Intl.NumberFormat` unit labels.
