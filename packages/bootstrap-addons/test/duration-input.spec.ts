import { tasksSettled } from '@aurelia/runtime';
import { BootstrapConfiguration } from '@ekzo-dev/bootstrap';

import { createFixture } from '@aurelia/testing';

import { BsDurationInput } from '../src/forms/duration-input';

const mixedDuration = 'P1W2DT1.000000001S';

class Host {
  message = 'Invalid duration';
  field!: BsDurationInput;

  constructor(public delay: string) {}
}

const fixtures: Array<{ stop(dispose?: boolean): void | Promise<void> }> = [];

afterEach(async () => {
  await Promise.all(fixtures.splice(0).map((fixture) => fixture.stop(true)));
});

async function mount(value: string) {
  const fixture = createFixture(
    `<form>
       <bs-duration-input name="delay" required component.ref="field" invalid-duration-message.bind="message"
         value.bind="delay"></bs-duration-input>
       <button type="button">Next</button>
     </form>`,
    new Host(value),
    [BootstrapConfiguration, BsDurationInput]
  );

  fixtures.push(fixture);
  await fixture.started;
  await tasksSettled();

  return fixture;
}

function paste(input: HTMLInputElement, text: string) {
  const event = new Event('paste', { bubbles: true, cancelable: true });

  Object.defineProperty(event, 'clipboardData', { value: { getData: () => text } });
  input.dispatchEvent(event);
}

it('retains the exact spelling of mixed, signed and noncanonical durations', async () => {
  const fixture = await mount('PT0S');
  const { component } = fixture;

  for (const text of [mixedDuration, '-PT1S', '+PT2H', 'PT60.00S', 'PT1.5H']) {
    component.delay = text;
    await tasksSettled();
    expect(component.field.controls).toHaveLength(0);
    expect(component.field.control.value).toBe(text);
    expect(component.field.control.validity.valid).toBe(true);
    expect(component.delay).toBe(text);
  }
});

it('keeps the format error current without overriding a caller error', async () => {
  const fixture = await mount('PTbad');
  const { field } = fixture.component;

  expect(field.control.validationMessage).toBe('Invalid duration');
  fixture.component.message = 'Use ISO';
  await tasksSettled();
  expect(field.control.validationMessage).toBe('Use ISO');
  field.setCustomValidity('Unavailable');
  fixture.component.message = 'Try PT1H';
  await tasksSettled();
  expect(field.control.validationMessage).toBe('Unavailable');
  field.setCustomValidity('');
  expect(field.control.validationMessage).toBe('Try PT1H');
  fixture.component.message = '';
  await tasksSettled();
  expect(field.control.validity.customError).toBe(true);
  fixture.component.delay = 'PT1.500S';
  await tasksSettled();
  expect(field.control.validity.valid).toBe(true);
  expect(field.control.value).toBe('PT1.500S');
});

it('an explicit paste can replace an invalid draft with the last accepted value', async () => {
  const fixture = await mount('PT0S');
  const { field } = fixture.component;
  const years = field.controls.item(0);

  years.value = '4294967296';
  years.dispatchEvent(new Event('input', { bubbles: true }));
  await tasksSettled();
  expect(field.control.validity.customError).toBe(true);
  expect(fixture.component.delay).toBe('PT0S');
  paste(years, 'PT0S');
  await tasksSettled();
  expect(years.value).toBe('');
  expect(field.control.validity.valid).toBe(true);
  expect(fixture.component.delay).toBe('PT0S');
});

it('a paste that switches editors does not steal focus from a later action', async () => {
  const fixture = await mount('P1D');
  const { field } = fixture.component;
  const first = field.controls.item(0);
  const next = fixture.appHost.querySelector('button');

  first.focus();
  paste(first, mixedDuration);
  next?.focus();
  await tasksSettled();
  expect(field.control.value).toBe(mixedDuration);
  expect(document.activeElement).toBe(next);
});

it('preserves the literal and the accepted value across mode changes and reattachment', async () => {
  const fixture = await mount('PT60.00S');
  const { component } = fixture;
  const { field } = component;

  expect(field.control.value).toBe('PT60.00S');
  expect(field.controls).toHaveLength(0);
  field.focus();
  expect(document.activeElement).toBe(field.control);
  field.control.value = 'PT5S';
  field.control.dispatchEvent(new Event('input', { bubbles: true }));
  await tasksSettled();
  expect(component.delay).toBe('PT5S');
  expect(field.controls).toHaveLength(0);
  component.delay = 'P2Y';
  await tasksSettled();
  const years = field.controls.item(0);

  expect(years.value).toBe('2');
  field.focus();
  expect(document.activeElement).toBe(years);
  years.value = '3';
  years.dispatchEvent(new Event('input', { bubbles: true }));
  await tasksSettled();
  expect(component.delay).toBe('P3Y');
  years.value = '4294967296';
  years.dispatchEvent(new Event('input', { bubbles: true }));
  await tasksSettled();
  expect(field.control.validity.customError).toBe(true);
  expect(component.delay).toBe('P3Y');
  await fixture.stop();
  component.delay = '-PT0.000000001S';
  await fixture.au.start();
  await tasksSettled();
  expect(field.control.validity.valid).toBe(true);
  expect(field.control.value).toBe('-PT0.000000001S');
  expect(field.controls).toHaveLength(0);
});
