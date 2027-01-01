import { BrowserPlatform } from '@aurelia/platform-browser';
import { tasksSettled } from '@aurelia/runtime';

import { createFixture, setPlatform } from '@aurelia/testing';

import { createConfiguration } from '../src/configuration';
import { BsCheckbox, BsInput, BsRadio, BsRadioGroup, BsSelect } from '../src/forms';

setPlatform(BrowserPlatform.getOrCreate(window));

const radioGroup = 'bs-radio-group';
const describedBy = 'aria-describedby';
const byText = (a: unknown, b: unknown) => String(a) === String(b);
const byType = (a: unknown, b: unknown) => a === b;
const fixtures: Array<{ stop(dispose?: boolean): void | Promise<void> }> = [];

class Host {
  matcher = byText;
  selection = 0;
  multiple = [0];
  rows = [
    { value: '0', text: 'Morning' },
    { value: '1', text: 'Evening' },
  ];
  hint: string | HTMLElement = 'Choose a time';
  visible = true;
  changed = jest.fn();
}

async function mount(template: string) {
  const fixture = createFixture(template, new Host(), [
    createConfiguration({}, [BsRadioGroup, BsRadio, BsCheckbox, BsInput, BsSelect]),
  ]);

  fixtures.push(fixture);
  await fixture.started;
  await tasksSettled();

  return fixture;
}

afterEach(async () => {
  await Promise.all(fixtures.splice(0).map((f) => f.stop(true)));
});

it.each([radioGroup, 'bs-radio', 'bs-checkbox'])(
  'refreshes %s when only the matcher changes, without publishing an edit',
  async (tag) => {
    const binding = tag === radioGroup ? 'options.bind="rows"' : 'value="0"';
    const checked = tag === 'bs-checkbox' ? 'multiple' : 'selection';
    const fixture = await mount(
      `<form change.trigger="changed()"><${tag} ${binding} matcher.bind="matcher" checked.bind="${checked}" required></${tag}></form>`
    );
    const { appHost, component } = fixture;
    const form = appHost.querySelector('form');
    const input = appHost.querySelector('input');

    if (!form || !input) throw new Error('Missing native control');
    const before = component.multiple;

    expect(input.checked).toBe(true);
    input.focus();
    component.matcher = byType;
    await tasksSettled();
    expect(appHost.querySelector('input')).toBe(input);
    expect(document.activeElement).toBe(input);
    expect(input.checked).toBe(false);
    expect(form.checkValidity()).toBe(false);
    expect(form.querySelectorAll('.invalid-feedback')).toHaveLength(1);
    component.matcher = byText;
    await tasksSettled();
    expect(input.checked).toBe(true);
    expect(form.checkValidity()).toBe(true);
    expect(form.querySelector('.invalid-feedback')).toBeNull();
    expect(component.selection).toBe(0);
    expect(component.multiple).toBe(before);
    expect(before).toEqual([0]);
    expect(component.changed).not.toHaveBeenCalled();
  }
);

// Single-line implicit selection uses browser behavior; see the fields browser tests.
it('resynchronizes a native listbox without replacing its selection', async () => {
  const { appHost, component } = await mount(
    `<bs-select label="Time" size="3" matcher.bind="matcher" value.bind="selection" options.bind="rows" required></bs-select>`
  );
  const input = appHost.querySelector('select');

  if (!input) throw new Error('Missing listbox');
  component.selection = 0;
  await tasksSettled();
  expect(input.selectedIndex).toBe(0);
  component.matcher = byType;
  await tasksSettled();
  expect(input.selectedIndex).toBe(-1);
  expect(input.validity.valueMissing).toBe(true);
  component.matcher = byText;
  await tasksSettled();
  expect(input.selectedIndex).toBe(0);
  expect(input.validity.valid).toBe(true);
  expect(component.selection).toBe(0);
});

it.each(['bs-input', radioGroup])('keeps %s help after the controls across a cached remount', async (tag) => {
  const fixture = await mount(
    `<${tag} if.bind="visible" label="Question" text.bind="hint" options.bind="rows"></${tag}>`
  );
  const { component, appHost } = fixture;
  const host = appHost.querySelector(tag);
  const help = host?.querySelector('.form-text');

  if (!host || !help) throw new Error('Missing help');
  const id = help.id;

  expect(host.lastElementChild).toBe(help);
  component.visible = false;
  await tasksSettled();
  component.hint = document.createElement('span');
  component.visible = true;
  await tasksSettled();
  expect(appHost.querySelector(tag)).toBe(host);
  expect(host.lastElementChild?.id).toBe(id);
  expect(host.lastElementChild?.firstElementChild).toBe(component.hint);
});

it('tracks the active description after a multi-select array changes in place', async () => {
  const { appHost, component } = await mount(
    '<bs-select required multiple value.bind="multiple" options.bind="[[0, \'Morning\'], [1, \'Evening\']]" text="Hint"></bs-select>'
  );
  const input = appHost.querySelector('select');

  if (!input) throw new Error('Missing multi-select');
  const help = input.getAttribute(describedBy);

  expect(input.validity.valid).toBe(true);
  component.multiple.splice(0, 1);
  await tasksSettled();
  expect(input.validity.valueMissing).toBe(true);
  expect(input.getAttribute(describedBy)).toContain('-error');
  component.multiple.push(1);
  await tasksSettled();
  expect(input.validity.valid).toBe(true);
  expect(input.getAttribute(describedBy)).toBe(help);
});
