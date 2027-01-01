import { BrowserPlatform } from '@aurelia/platform-browser';
import { tasksSettled } from '@aurelia/runtime';

import { createFixture, setPlatform } from '@aurelia/testing';

import { createConfiguration } from '../src/configuration';
import { BsAdornedInput, BsInput } from '../src/forms';

setPlatform(BrowserPlatform.getOrCreate(window));

const fields = createConfiguration({}, [BsInput, BsAdornedInput]);
const accessibleName = 'aria-label';

it('projects both ends in the caller scope without changing the native field or submitting', async () => {
  const fixture = createFixture(
    `<form submit.trigger="submitted = true">
      <bs-adorned-input type="search" aria-label="Room" name="room" value.bind="room">
        <span au-slot="start" if.bind="visible" class="form-adorn-icon" aria-hidden="true">#</span>
        <button au-slot="end" type="button" class="btn-icon" click.trigger="room = 'Garden'">Try</button>
      </bs-adorned-input>
    </form>`,
    { room: '', visible: true, submitted: false },
    [fields]
  );

  try {
    await fixture.started;
    const { component } = fixture;
    const input = fixture.getBy('input');

    expect(input.parentElement?.classList.contains('form-adorn')).toBe(true);
    expect(input.previousElementSibling?.textContent).toBe('#');
    fixture.getBy('button').click();
    await tasksSettled();
    expect(input.value).toBe('Garden');
    expect(component.submitted).toBe(false);
    expect(new FormData(fixture.getBy('form')).getAll('room')).toEqual(['Garden']);

    input.focus();
    input.setSelectionRange(1, 4);
    component.visible = false;
    await tasksSettled();
    expect(input.previousElementSibling).toBeNull();
    component.visible = true;
    await tasksSettled();
    expect(input.previousElementSibling?.textContent).toBe('#');
    expect(document.activeElement).toBe(input);
    expect([input.selectionStart, input.selectionEnd]).toEqual([1, 4]);
  } finally {
    await fixture.stop(true);
  }
});

it.each(['bs-input', 'bs-adorned-input'])('%s keeps its native name when captions change', async (tag) => {
  const fixture = createFixture(
    `<${tag} type="search" aria-label.bind="name" label.bind="caption"></${tag}>`,
    { name: 'Search', caption: '' },
    [fields]
  );

  try {
    await fixture.started;
    const input = fixture.getBy('input');

    expect(input.hasAttribute('placeholder')).toBe(false);
    expect(input.getAttribute(accessibleName)).toBe('Search');
    fixture.component.caption = 'Find a room';
    fixture.component.name = 'Lookup';
    await tasksSettled();
    expect(input.hasAttribute(accessibleName)).toBe(false);
    expect(input.labels?.[0]?.textContent).toBe('Find a room');
    fixture.component.caption = '';
    await tasksSettled();
    expect(input.labels?.length).toBe(0);
    expect(input.getAttribute(accessibleName)).toBe('Lookup');
    expect(fixture.appHost.querySelector('input')).toBe(input);
  } finally {
    await fixture.stop(true);
  }
});

it('binds both native controls before attachment and restores the same nodes with fresh constraints', async () => {
  const observer = jest.spyOn(BsInput.prototype, 'bound');
  const bound = observer.getMockImplementation();
  const states: unknown[][] = [];

  observer.mockImplementation(function (this: BsInput) {
    bound?.call(this);
    const { control } = this;

    states.push([control.type, control.name, control.value, control.required, control.validity.valueMissing]);
  });
  const fixture = createFixture(
    `<bs-input type="search" name="plain" value.bind="value" required.bind="required"></bs-input>
     <bs-adorned-input type="search" name="decorated" value.bind="value" required.bind="required" text="Hint">
       <span au-slot="end" class="form-adorn-text">#</span>
     </bs-adorned-input>`,
    { value: '', required: true },
    [fields]
  );

  try {
    await fixture.started;
    const [plain, adorned] = fixture.appHost.querySelectorAll('input');
    const help = adorned.id + '-help';

    expect(plain.parentElement?.tagName).toBe('BS-INPUT');
    expect(adorned.getAttribute('aria-describedby')).toBe(help + ' ' + adorned.id + '-error');
    await fixture.stop();
    fixture.component.value = 'Garden';
    fixture.component.required = false;
    await fixture.au.start();
    await tasksSettled();
    expect(fixture.appHost.querySelector('bs-input > input')).toBe(plain);
    expect(fixture.appHost.querySelector('.form-adorn > input')).toBe(adorned);
    expect(adorned.getAttribute('aria-describedby')).toBe(help);
    expect(states).toEqual([
      ['search', 'plain', '', true, true],
      ['search', 'decorated', '', true, true],
      ['search', 'plain', 'Garden', false, false],
      ['search', 'decorated', 'Garden', false, false],
    ]);
  } finally {
    observer.mockRestore();
    await fixture.stop(true);
  }
});

it.each(['range', 'file', 'color'])('rejects %s instead of disguising it as a text control', async (type) => {
  await expect(async () => {
    const fixture = createFixture(`<bs-adorned-input type="${type}"></bs-adorned-input>`, {}, [fields]);

    try {
      await fixture.started;
    } finally {
      await fixture.stop(true);
    }
  }).rejects.toThrow('bs-adorned-input does not support');
});
