import { BrowserPlatform } from '@aurelia/platform-browser';
import { tasksSettled } from '@aurelia/runtime';

import { createFixture, setPlatform } from '@aurelia/testing';

import { createConfiguration } from '../src/configuration';
import { BaseField, BsCheckbox, BsInput, BsRadio, BsSelect, BsTextarea } from '../src/forms';

setPlatform(BrowserPlatform.getOrCreate(window));

const invalidFeedback = '.invalid-feedback';
const describedBy = 'aria-describedby';
const fixtures: Array<{ stop(dispose?: boolean): void | Promise<void> }> = [];

class Host {
  field!: BaseField;
  minimum?: number = 0;
}

async function mount(template = '<bs-input component.ref="field"></bs-input>', htmlValidationMessages = true) {
  const config = createConfiguration({ htmlValidationMessages }, [BsInput, BsTextarea, BsSelect, BsCheckbox, BsRadio]);
  const fixture = createFixture(template, new Host(), [config]);

  fixtures.push(fixture);
  await fixture.started;
  await tasksSettled();

  return fixture;
}

afterEach(async () => {
  await Promise.all(fixtures.splice(0).map((fixture) => fixture.stop(true)));
});

describe('field validation', () => {
  it('restores the native error when a custom error is cleared', async () => {
    const { component, appHost } = await mount('<bs-input component.ref="field" required></bs-input>');
    const { field } = component;
    const native = field.control.validationMessage;

    expect(native).not.toBe('');
    field.setCustomValidity('Unavailable');
    await tasksSettled();
    expect(field.control.validity.customError).toBe(true);
    expect(appHost.querySelector(invalidFeedback)?.textContent).toBe('Unavailable');

    field.setCustomValidity('');
    await tasksSettled();
    expect(field.control.validity.customError).toBe(false);
    expect(field.control.validity.valueMissing).toBe(true);
    expect(appHost.querySelector(invalidFeedback)?.textContent).toBe(native);
  });

  it('does not re-enable native messages when clearing a custom error', async () => {
    const { component, appHost } = await mount('<bs-input component.ref="field" required></bs-input>', false);

    component.field.setCustomValidity('Unavailable');
    await tasksSettled();
    expect(appHost.querySelector(invalidFeedback)?.textContent).toBe('Unavailable');
    component.field.setCustomValidity('');
    await tasksSettled();
    expect(component.field.control.validity.valueMissing).toBe(true);
    expect(appHost.querySelector(invalidFeedback)).toBeNull();
  });

  it.each(['bs-input', 'bs-select', 'bs-textarea', 'bs-checkbox', 'bs-radio'])(
    'keeps help and active feedback linked to the native %s control',
    async (tag) => {
      const { component, appHost } = await mount(
        `<${tag} component.ref="field" text="Hint" invalid-feedback="Try again"></${tag}>`
      );
      const { field } = component;
      const help = appHost.querySelector('.form-text');
      const error = appHost.querySelector(invalidFeedback);

      expect(field.control.getAttribute(describedBy)).toBe(help?.id);
      field.setCustomValidity('Rejected');
      await tasksSettled();
      expect(error?.textContent).toBe('Try again');
      expect(error?.id).toBeTruthy();
      expect(field.control.getAttribute(describedBy)).toBe([help?.id, error?.id].join(' '));

      field.text = undefined;
      await tasksSettled();
      expect(field.control.getAttribute(describedBy)).toBe(error?.id);
      field.setCustomValidity('');
      await tasksSettled();
      expect(field.control.hasAttribute(describedBy)).toBe(false);
    }
  );

  it('keeps other descriptions when explicit feedback or help changes', async () => {
    const { component } = await mount(
      '<p id="external">Instructions</p><bs-input component.ref="field" text="Hint"></bs-input>'
    );
    const { field } = component;

    field.control.setAttribute(describedBy, `external ${field.id}-help`);
    field.valid = false;
    field.invalidFeedback = 'Try again';
    await tasksSettled();
    expect(field.control.getAttribute(describedBy)).toBe(`external ${field.id}-help ${field.id}-error`);
    field.text = undefined;
    field.invalidFeedback = '';
    await tasksSettled();
    expect(field.control.getAttribute(describedBy)).toBe('external');
  });

  it('replaces help content without changing its description ID', async () => {
    const { component, appHost } = await mount();
    const { field } = component;

    field.text = document.createElement('span');
    const id = field.control.getAttribute(describedBy);

    field.text = document.createElement('strong');
    await tasksSettled();
    const help = appHost.querySelector('.form-text');

    expect(id).toBeTruthy();
    expect(field.control.getAttribute(describedBy)).toBe(id);
    expect(help?.childElementCount).toBe(1);
    expect(help?.firstElementChild).toBe(field.text);
  });

  it('uses the final native value when the constraint and value both change', async () => {
    const { component, appHost } = await mount();
    const field = component.field as BsInput;

    field.required = true;
    field.value = 'present';
    await tasksSettled();
    expect(field.control.validity.valid).toBe(true);
    expect(appHost.querySelector(invalidFeedback)).toBeNull();

    field.value = '';
    await tasksSettled();
    expect(field.control.validity.valueMissing).toBe(true);
    expect(appHost.querySelector(invalidFeedback)?.textContent).toBe(field.control.validationMessage);
    field.required = false;
    await tasksSettled();
    expect(appHost.querySelector(invalidFeedback)).toBeNull();
  });

  it('updates native feedback when a required checkbox is checked', async () => {
    const { component, appHost } = await mount('<bs-checkbox component.ref="field" required></bs-checkbox>');
    const { field } = component;

    expect(field.control.validity.valueMissing).toBe(true);
    field.control.click();
    await tasksSettled();
    expect(field.control.validity.valid).toBe(true);
    expect(appHost.querySelector(invalidFeedback)).toBeNull();
    expect(field.control.hasAttribute(describedBy)).toBe(false);
  });

  it.each([false, true])('removes a zero minimum and its error (rebind=%s)', async (rebind) => {
    const fixture = await mount(
      '<bs-input component.ref="field" type="number" value="-1" min.bind="minimum"></bs-input>'
    );
    const { component, appHost } = fixture;
    const { control } = component.field;

    expect(control.validity.rangeUnderflow).toBe(true);
    if (rebind) await fixture.stop();
    component.minimum = undefined;
    if (rebind) await fixture.au.start();
    await tasksSettled();
    expect(component.field.control).toBe(control);
    expect(control.hasAttribute('min')).toBe(false);
    expect(control.validity.valid).toBe(true);
    expect(appHost.querySelector(invalidFeedback)).toBeNull();
  });

  it('does not read a retired control from a queued validation update', async () => {
    const fixture = await mount();
    const field = fixture.component.field as BsInput;
    const read = jest.spyOn(field.control, 'validationMessage', 'get');

    field.value = 'new';
    await fixture.stop();
    await tasksSettled();
    expect(read).not.toHaveBeenCalled();
    read.mockRestore();
  });
});
