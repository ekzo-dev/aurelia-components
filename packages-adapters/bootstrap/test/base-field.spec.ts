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
  attrs: { name?: string; form?: string; type?: string; list?: string[] } = {
    name: 'contact',
    form: 'external',
    type: 'email',
    list: ['guest@example.org'],
  };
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
  it('distinguishes native sizes from the visual textarea variant', async () => {
    const { appHost } = await mount(
      '<bs-input type="email" multiple size="8"></bs-input><bs-select size="3"></bs-select><bs-textarea size="sm"></bs-textarea>'
    );
    const input = appHost.querySelector('input');
    const textarea = appHost.querySelector('textarea');

    expect(input?.multiple).toBe(true);
    expect(input?.size).toBe(8);
    expect(appHost.querySelector('select')?.size).toBe(3);
    expect(textarea?.classList.contains('form-control-sm')).toBe(true);
    expect(textarea?.hasAttribute('size')).toBe(false);
  });

  it('applies initial constraints without reporting synthetic changes to a subclass', async () => {
    const changed = jest.spyOn(BsInput.prototype, 'propertyChanged');

    try {
      const { component } = await mount('<bs-input component.ref="field" required minlength="2"></bs-input>');

      expect(component.field.control.required).toBe(true);
      expect(component.field.control.minLength).toBe(2);
      // The resulting validation message is a real change, the initial
      // required and minlength bindings are not.
      const keys = changed.mock.calls.map(([key]) => key);

      expect(keys).not.toContain('required');
      expect(keys).not.toContain('minlength');
    } finally {
      changed.mockRestore();
    }
  });

  it('returns a cached control to its enclosing form without stale attributes', async () => {
    const fixture = await mount(
      '<form id="external"></form><form id="local"><bs-input component.ref="field" ' +
        'name.bind="attrs.name" form.bind="attrs.form" type.bind="attrs.type" datalist.bind="attrs.list"></bs-input></form>'
    );
    const { control } = fixture.component.field;

    expect(control.form?.id).toBe('external');
    expect(control.type).toBe('email');
    expect(control.list?.options).toHaveLength(1);
    await fixture.stop();
    fixture.component.attrs = {};
    await fixture.au.start();
    await tasksSettled();
    expect(fixture.component.field.control).toBe(control);
    expect(control.form?.id).toBe('local');
    expect(control.name).toBe('');
    expect(control.type).toBe('text');
    expect(control.hasAttribute('list')).toBe(false);
  });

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
