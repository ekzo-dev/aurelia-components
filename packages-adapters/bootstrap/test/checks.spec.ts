import { BrowserPlatform } from '@aurelia/platform-browser';
import { tasksSettled } from '@aurelia/runtime';

import { createFixture, setPlatform } from '@aurelia/testing';

import { createConfiguration } from '../src/configuration';
import { BsCheckbox, BsRadioGroup } from '../src/forms';

setPlatform(BrowserPlatform.getOrCreate(window));

const fixtures: Array<{ stop(dispose?: boolean): void | Promise<void> }> = [];
const error = '.invalid-feedback';
const describedBy = 'aria-describedby';

async function mount<T extends object>(template: string, host: T) {
  const fixture = createFixture(template, host, [createConfiguration({}, [BsCheckbox, BsRadioGroup])]);

  fixtures.push(fixture);
  await fixture.started;
  await tasksSettled();

  return fixture;
}

afterEach(async () => {
  await Promise.all(fixtures.splice(0).map((fixture) => fixture.stop(true)));
});

it('rechecks a retained checkbox when its model key changes', async () => {
  const { appHost, component } = await mount(
    '<bs-checkbox required value.bind="key" checked.bind="selected"></bs-checkbox>',
    { key: 0, selected: [0] }
  );
  const input = appHost.querySelector('input');

  expect(input?.checked).toBe(true);
  component.key = 1;
  await tasksSettled();
  expect(input?.checked).toBe(false);
  expect(input?.validity.valueMissing).toBe(true);
  expect(appHost.querySelector(error)).not.toBeNull();
  expect(component.selected).toEqual([0]);
});

it('keeps array identity and refreshes required feedback after native and in-place edits', async () => {
  const selected: number[] = [];
  const { appHost } = await mount(
    '<bs-checkbox required value.bind="0" checked.bind="selected" label="Early"></bs-checkbox>',
    { selected }
  );
  const control = appHost.querySelector('input');

  if (!control) throw new Error('Missing checkbox');
  const onChange = jest.fn();

  appHost.addEventListener('change', onChange);
  expect(control.getAttribute(describedBy)).toBe(appHost.querySelector(error)?.id);
  control.click();
  await tasksSettled();
  expect(selected).toEqual([0]);
  expect(control.hasAttribute(describedBy)).toBe(false);
  expect(appHost.querySelector(error)).toBeNull();

  selected.splice(0, 1, 1);
  await tasksSettled();
  expect(control.checked).toBe(false);
  expect(appHost.querySelector(error)?.textContent).toBe(control.validationMessage);
  expect(onChange).toHaveBeenCalledTimes(1);
});

it('keeps one native checkbox across modes and restores the current state when rebound', async () => {
  const fixture = await mount(
    '<bs-checkbox mode.bind="mode" button-variant.bind="variant" indeterminate.bind="partial" disabled.bind="locked"></bs-checkbox>',
    { mode: 'switch', variant: undefined, partial: true, locked: true }
  );
  const { appHost, component } = fixture;
  const control = appHost.querySelector('input');

  if (!control) throw new Error('Missing checkbox');

  expect(control.indeterminate).toBe(true);
  expect(control.disabled).toBe(true);
  component.mode = 'button';
  await tasksSettled();
  expect(appHost.querySelector('.btn-check.theme-primary > input')).toBe(control);
  expect(appHost.querySelector('.switch')).toBeNull();

  await fixture.stop();
  component.partial = false;
  component.locked = false;
  await fixture.au.start();
  await tasksSettled();
  expect(appHost.querySelector('input')).toBe(control);
  expect(control.indeterminate).toBe(false);
  expect(control.disabled).toBe(false);
});

it('renders one native message even when the last radio is disabled', async () => {
  const { appHost, component } = await mount(
    '<bs-radio-group label="Time" required options.bind="options" checked.bind="time"></bs-radio-group>',
    {
      time: undefined as number | undefined,
      options: [
        { value: 0, text: 'Now' },
        { value: 1, text: 'Later' },
        { value: 2, text: 'Full', disabled: true },
      ],
    }
  );
  const [first, second, last] = appHost.querySelectorAll('input');

  expect(first.type).toBe('radio');
  expect(first.name).toBeTruthy();
  expect(second.name).toBe(first.name);
  expect(last.disabled).toBe(true);
  expect(appHost.querySelectorAll(error)).toHaveLength(1);
  expect(second.getAttribute(describedBy)).toBe(appHost.querySelector(error)?.id);

  first.click();
  await tasksSettled();
  expect(component.time).toBe(0);
  expect(appHost.querySelector(error)).toBeNull();
  expect(second.hasAttribute(describedBy)).toBe(false);
});

it.each([false, true])('revalidates surviving radios on removal and return (in place: %s)', async (inPlace) => {
  const selected = { value: 0, text: 'Now' };
  const other = { value: 1, text: 'Later' };
  const { appHost, component } = await mount(
    '<bs-radio-group required options.bind="options" checked.bind="time"></bs-radio-group>',
    { time: 0, options: [selected, other] }
  );
  const [first, survivor] = appHost.querySelectorAll('input');

  expect(first.checked).toBe(true);
  expect(appHost.querySelector(error)).toBeNull();
  if (inPlace) component.options.shift();
  else component.options = [other];
  await tasksSettled();
  expect(appHost.querySelector('input')).toBe(survivor);
  expect(component.time).toBe(0);
  expect(survivor.validity.valueMissing).toBe(true);
  expect(appHost.querySelector(error)?.textContent).toBe(survivor.validationMessage);
  expect(survivor.getAttribute(describedBy)).toBe(appHost.querySelector(error)?.id);

  if (inPlace) component.options.unshift(selected);
  else component.options = [selected, other];
  await tasksSettled();
  expect(appHost.querySelectorAll('input')[1]).toBe(survivor);
  expect(appHost.querySelector('input')?.checked).toBe(true);
  expect(survivor.validity.valid).toBe(true);
  expect(appHost.querySelector(error)).toBeNull();
  expect(survivor.hasAttribute(describedBy)).toBe(false);
});

it('keeps the feedback owner current when a peer changes identity or availability', async () => {
  const { appHost, component } = await mount(
    '<bs-radio-group required label="Time" options.bind="options" checked.bind="time"></bs-radio-group>',
    {
      time: 0,
      options: [
        { value: 0, text: 'Now', disabled: false },
        { value: 1, text: 'Later', disabled: false },
      ],
    }
  );
  const [first, second] = appHost.querySelectorAll('input');

  expect(first.checked).toBe(true);
  component.options[0].value = 2;
  await tasksSettled();
  expect(first.checked).toBe(false);
  expect(second.validity.valueMissing).toBe(true);
  expect(appHost.querySelectorAll(error)).toHaveLength(1);
  expect(second.getAttribute(describedBy)).toBe(appHost.querySelector(error)?.id);

  component.options[1].disabled = true;
  await tasksSettled();
  expect(second.disabled).toBe(true);
  expect(second.hasAttribute(describedBy)).toBe(false);
  expect(appHost.querySelectorAll(error)).toHaveLength(1);
  expect(first.getAttribute(describedBy)).toBe(appHost.querySelector(error)?.id);

  component.options[0].value = 0;
  await tasksSettled();
  expect(first.checked).toBe(true);
  expect(first.hasAttribute(describedBy)).toBe(false);
  expect(appHost.querySelector(error)).toBeNull();
  expect(component.time).toBe(0);
});

it('rebinds the required group to its current peers without touching other groups', async () => {
  const selected = { value: 0, text: 'Now' };
  const other = { value: 1, text: 'Later' };
  const fixture = await mount(
    '<bs-radio-group label="Start" required checked.bind="start" options.bind="options"></bs-radio-group>' +
      '<bs-radio-group label="End" required checked.bind="end" options.bind="options"></bs-radio-group>',
    { start: 0, end: 1, options: [selected, other] }
  );
  const { appHost, component } = fixture;
  const [start, end] = appHost.querySelectorAll('bs-radio-group');

  expect(start.querySelector('input')?.name).not.toBe(end.querySelector('input')?.name);
  expect(appHost.querySelector(error)).toBeNull();
  await fixture.stop();
  component.options = [other];
  await fixture.au.start();
  await tasksSettled();
  expect(start.querySelectorAll(error)).toHaveLength(1);
  expect(end.querySelector(error)).toBeNull();

  component.options.unshift(selected);
  await tasksSettled();
  expect(appHost.querySelector(error)).toBeNull();
  expect(start.querySelector('input')?.checked).toBe(true);
  expect(end.querySelector('input')?.checked).toBe(false);
  component.options.reverse();
  await tasksSettled();
  expect(start.querySelector('input')?.checked).toBe(false);
  expect(end.querySelector('input')?.checked).toBe(true);
  component.options.pop();
  await tasksSettled();
  expect(start.querySelectorAll(error)).toHaveLength(1);
  expect(end.querySelector(error)).toBeNull();
});

it.each(['tuple', 'object'])(
  'matches a detached selection and publishes the chosen object when %s options arrive',
  async (shape) => {
    const keys = [{ id: 0 }, { id: 1 }];
    const { appHost, component } = await mount(
      '<bs-radio-group matcher.bind="byId" checked.bind="selection" options.bind="options"></bs-radio-group>',
      {
        byId: (a: { id: number }, b: { id: number }) => a.id === b.id,
        selection: { id: 1 },
        options: undefined as BsRadioGroup['options'] | undefined,
      }
    );

    expect(appHost.querySelector('input')).toBeNull();
    component.options =
      shape === 'tuple'
        ? [
            [keys[0], 'Now'],
            [keys[1], 'Later'],
          ]
        : [
            { value: keys[0], text: 'Now' },
            { value: keys[1], text: 'Later' },
          ];
    await tasksSettled();
    const [first, second] = appHost.querySelectorAll('input');

    expect(second.checked).toBe(true);
    first.click();
    await tasksSettled();
    expect(component.selection).toBe(keys[0]);
  }
);
