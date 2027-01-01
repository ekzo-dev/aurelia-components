# Select Dropdown

An enhanced select component with improved styling and functionality, extending the base `BsSelect` component.

Use this field for typed choices, multiple selection and local search. See the package README for registration and styles.

## Basic Usage

```html
<bs-select-dropdown value.bind="selectedValue" options.bind="countries" label="Country"></bs-select-dropdown>
```

```typescript
export class MyComponent {
  selectedValue = 'us';

  countries = [
    { value: 'us', text: 'United States' },
    { value: 'uk', text: 'United Kingdom' },
    { value: 'ca', text: 'Canada' },
  ];
}
```

## Examples

### Options as Array

```typescript
export class MyComponent {
  options = [
    { value: 1, text: 'Option 1' },
    { value: 2, text: 'Option 2', disabled: true },
    { value: 3, text: 'Option 3' },
  ];
}
```

### Options as Object

```typescript
export class MyComponent {
  options = {
    '1': 'Option 1',
    '2': 'Option 2',
    '3': 'Option 3',
  };
}
```

### Options as Entries

```typescript
export class MyComponent {
  options = [
    ['us', 'United States'],
    ['uk', 'United Kingdom'],
    ['ca', 'Canada'],
  ];
}
```

### Multi-Select

```html
<bs-select-dropdown
  value.bind="selectedValues"
  options.bind="colors"
  label="Favorite Colors"
  multiple.bind="true"
></bs-select-dropdown>
```

```typescript
export class MyComponent {
  selectedValues = ['red', 'blue'];

  colors = [
    { value: 'red', text: 'Red' },
    { value: 'blue', text: 'Blue' },
    { value: 'green', text: 'Green' },
  ];
}
```

### With Floating Label

```html
<bs-select-dropdown
  value.bind="selectedValue"
  options.bind="options"
  label="Select Option"
  floating-label.bind="true"
  bs-size="lg"
></bs-select-dropdown>
```

### With Validation

```html
<bs-select-dropdown
  value.bind="selectedCountry"
  options.bind="countries"
  label="Country"
  required.bind="true"
  valid.bind="isValid"
  invalid-feedback="Please select a country"
></bs-select-dropdown>
```

### With Grouped Options

```typescript
export class MyComponent {
  options = [
    { value: 'usa', text: 'United States', group: 'North America' },
    { value: 'can', text: 'Canada', group: 'North America' },
    { value: 'mex', text: 'Mexico', group: 'North America' },
    { value: 'uk', text: 'United Kingdom', group: 'Europe' },
    { value: 'de', text: 'Germany', group: 'Europe' },
  ];
}
```

### Large dataset

```html
<bs-select-dropdown value.bind="selectedId" options.bind="largeDataset" label="Select Item"></bs-select-dropdown>
```

```typescript
export class MyComponent {
  largeDataset = Array.from({ length: 1000 }, (_, i) => ({
    value: i,
    text: `Item ${i + 1}`,
  }));
}
```

### With Custom Matcher

```html
<bs-select-dropdown
  value.bind="selectedUser"
  options.bind="users"
  matcher.bind="userMatcher"
  label="Select User"
></bs-select-dropdown>
```

```typescript
export class MyComponent {
  selectedUser = { id: 1, name: 'John' };

  users = [
    { value: { id: 1, name: 'John' }, text: 'John Doe' },
    { value: { id: 2, name: 'Jane' }, text: 'Jane Smith' },
  ];

  userMatcher = (a, b) => a?.id === b?.id;
}
```

### With Empty Value

```html
<bs-select-dropdown
  value.bind="selectedValue"
  options.bind="options"
  empty-value.bind="null"
  label="Select Option"
></bs-select-dropdown>
```

## Bindable Properties

| Property                   | Type                                                           | Default | Description                                                    |
| -------------------------- | -------------------------------------------------------------- | ------- | -------------------------------------------------------------- |
| `value`                    | `any \| any[]`                                                 | -       | Selected value(s), array for multiple mode                     |
| `options`                  | `ISelectOption[] \| [any, string][] \| Record<string, string>` | `[]`    | Options as array of objects, entries, or key-value object      |
| `multiple`                 | `boolean`                                                      | `false` | Enable multi-select mode                                       |
| `floatingLabel`            | `boolean`                                                      | `false` | Enable floating label style                                    |
| `size`                     | `number`                                                       | -       | Inherited from the native select; does not limit dropdown rows |
| `bsSize`                   | `'sm' \| 'lg'`                                                 | -       | Bootstrap size variant                                         |
| `autocomplete`             | `string`                                                       | -       | Autocomplete attribute value                                   |
| `matcher`                  | `(a: any, b: any) => boolean`                                  | -       | Custom function to compare values                              |
| `emptyValue`               | `any`                                                          | `null`  | Value to use when no option is selected                        |
| `preserveMissingSelection` | `boolean`                                                      | `false` | Keep a single selection when no option matches it              |

### Inherited from BaseField

| Property          | Type                    | Default | Description              |
| ----------------- | ----------------------- | ------- | ------------------------ |
| `name`            | `string`                | -       | Input name attribute     |
| `label`           | `string`                | -       | Label text               |
| `title`           | `string`                | -       | Title attribute          |
| `disabled`        | `boolean`               | `false` | Disable the select       |
| `required`        | `boolean`               | `false` | Mark as required         |
| `valid`           | `boolean`               | -       | Validation state         |
| `validFeedback`   | `string`                | -       | Valid feedback message   |
| `invalidFeedback` | `string`                | -       | Invalid feedback message |
| `form`            | `string`                | -       | Associated form id       |
| `text`            | `string \| HTMLElement` | -       | Helper text              |

## ISelectOption Interface

```typescript
interface ISelectOption<T = unknown> {
  value: T; // The actual value
  text: string; // Display text
  disabled?: boolean; // Whether option is disabled
  group?: string; // Optional group name
}
```

## Value Matching

By default, values are compared using strict equality (`===`). For complex objects, provide a custom `matcher` function:

```typescript
// Match by ID
matcher = (a, b) => a?.id === b?.id;

// Match by multiple properties
matcher = (a, b) => a?.type === b?.type && a?.id === b?.id;

// Deep equality (use with caution for performance)
matcher = (a, b) => JSON.stringify(a) === JSON.stringify(b);
```

### Loading options after the value

By default, the dropdown resets an unmatched single value to `undefined`.
Use `preserve-missing-selection` when the value can arrive before the options:

```html
<bs-select-dropdown value.bind="country" options.bind="countries" preserve-missing-selection></bs-select-dropdown>
```

The dropdown keeps the value without a label. Once an option matches, the dropdown uses its value and label as usual.

## Multi-Select Mode

When `multiple` is true:

- A checkbox edit publishes a new array without mutating the caller's previous
  array. The matcher receives the selected value first and the option key second.
- Unmatched keys remain in the array but have no caption. If the options are
  partial, the visible labels alone do not describe the complete selection.
- Toggle individual checkboxes. Shift-click does not select a range.

```typescript
export class MyComponent {
  selectedValues: string[] = ['option1', 'option2'];
}
```

## Empty Value Handling

The empty option is matched by strict equality, independently of `matcher`.
To let users select `null`, set `empty-value.bind="undefined"` and include an
option with value `undefined` for the placeholder and Clear button.

```html
<!-- Use null for empty -->
<bs-select-dropdown empty-value.bind="null"></bs-select-dropdown>

<!-- Use undefined for empty -->
<bs-select-dropdown empty-value.bind="undefined"></bs-select-dropdown>

<!-- Use empty string for empty -->
<bs-select-dropdown empty-value.bind="''"></bs-select-dropdown>
```

## Styling

The component uses standard Bootstrap form classes and can be styled using Bootstrap utilities:

```html
<bs-select-dropdown
  value.bind="value"
  options.bind="options"
  label="Select"
  class="mb-3"
  bs-size="sm"
></bs-select-dropdown>
```

## Interaction and limits

Above ten options a search field filters labels immediately. If options
change while searching, the filter stays editable until the menu closes. Localize
`optionsLabel` (popup name), `searchLabel`, `clearLabel` and `noResultsLabel`.
Enter in the search keeps the query open without choosing or submitting,
even with one result. Use ArrowDown/ArrowUp from the trigger or search to
focus a result. Use Home/End to reach the first or last available result.
Press Enter on a choice button or Space on a checkbox. Enter on a checkbox
does not submit the form.
Escape closes the menu; Tab moves on.
The caption input stays in the form for native validity; don't
make it readonly. Search is not a second selection. Single choice and
Clear dispatch bubbling input then change. Multiple checkbox edits
publish a fresh array and let the existing change bubble.

While a keyboard-focused result owns the open menu, a resize keeps that
same result in view. Pointer presses and wheel scrolling take precedence.
If you scroll the focused result out of view, the first Enter (or Space)
reveals it without changing the selection. Press again to choose it, or
click a visible result directly.
Closing the menu drops the search, not the current selection.

Options are not virtualized. For very large lists limit results at the
source and supply appropriate status, labels and validity. The field
uses a Bootstrap 6 Menu, not a second Combobox instance. Use the same
browser support policy as Bootstrap 6 and test keyboard, assistive
technology and mobile input with your actual form.
