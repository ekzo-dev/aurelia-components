import { tasksSettled } from '@aurelia/runtime';
import { BootstrapConfiguration } from '@ekzo-dev/bootstrap';
import { queueTask, valueConverter } from 'aurelia';

import { createFixture } from '@aurelia/testing';

import { BsSelectDropdown } from '../src/forms/select-dropdown';

const clearSelector = '.btn-close';
const searchSelector = 'input[type=search]';

type StoppableFixture = {
  stop(dispose?: boolean): void | Promise<void>;
};

class Host {
  value: unknown = 'b';

  disabled: boolean = false;

  multiple: boolean = false;

  preserveMissingSelection: boolean = false;

  dropdown!: BsSelectDropdown;

  matcher?: BsSelectDropdown['matcher'];

  options: BsSelectDropdown['options'] = [
    { value: 'a', text: 'Alpha' },
    { value: 'b', text: 'Bravo' },
    { value: 'c', text: 'Charlie' },
  ];

  changes: unknown[] = [];

  /** Records the pick, the way a form does. */
  onChange = (): void => {
    this.changes.push(this.value);
  };
}

const invalidFeedback = '.invalid-feedback';
const fixtures: StoppableFixture[] = [];

async function mountSelect(configure?: (host: Host) => void) {
  const host = new Host();

  configure?.(host);

  const fixture = createFixture(
    `<bs-select-dropdown
      component.ref="dropdown"
      value.bind="value"
      options.bind="options"
      multiple.bind="multiple"
      preserve-missing-selection.bind="preserveMissingSelection"
      matcher.bind="matcher"
      disabled.bind="disabled"
      change.trigger="onChange()"
    ></bs-select-dropdown>`,
    host,
    [BootstrapConfiguration, BsSelectDropdown]
  );

  fixtures.push(fixture);
  await fixture.started;
  await tasksSettled();

  return fixture;
}

function control(appHost: HTMLElement): HTMLInputElement {
  return appHost.querySelector('input[role="combobox"]') as HTMLInputElement;
}

function menu(appHost: HTMLElement): HTMLElement {
  return appHost.querySelector('.menu') as HTMLElement;
}

function items(appHost: HTMLElement): HTMLElement[] {
  return Array.from(appHost.querySelectorAll('.menu .menu-item'));
}

/** Opens the menu the way a user does, and asserts it really is open. */
async function open(appHost: HTMLElement): Promise<void> {
  control(appHost).click();
  await tasksSettled();

  expect(control(appHost).classList.contains('show')).toBe(true);
  expect(menu(appHost).classList.contains('show')).toBe(true);
}

afterEach(async () => {
  await Promise.all(fixtures.splice(0).map((fixture) => fixture.stop(true)));
});

describe('bs-select-dropdown', () => {
  it('shows the text of the bound value', async () => {
    const fixture = await mountSelect();

    expect(control(fixture.appHost).value).toBe('Bravo');
    expect(items(fixture.appHost).map((item) => item.textContent.trim())).toStrictEqual(['Alpha', 'Bravo', 'Charlie']);
  });

  it('keeps native select-only attributes off the caption and restores its own autocomplete default', async () => {
    const { component, appHost } = await mountSelect();
    const { dropdown } = component;
    const input = control(appHost);

    dropdown.size = 3;
    dropdown.multiple = true;
    dropdown.autocomplete = 'country';
    await tasksSettled();
    expect(input.autocomplete).toBe('country');
    expect(input.hasAttribute('size')).toBe(false);
    expect(input.multiple).toBe(false);
    dropdown.autocomplete = undefined;
    await tasksSettled();
    expect(input.autocomplete).toBe('off');
  });

  it.each([false, true])('keeps empty group names and current option availability (multiple=%s)', async (multiple) => {
    const option = { value: 'a', text: 'Alpha', group: '', disabled: false };
    const grouped = { value: 'b', text: 'Bravo', group: 'Other', disabled: true };
    const { appHost, component } = await mountSelect((host) => {
      host.multiple = multiple;
      host.value = multiple ? ['a'] : 'a';
      host.options = [option, grouped];
    });

    await open(appHost);
    const choices = () =>
      Array.from(
        menu(appHost).querySelectorAll<HTMLButtonElement | HTMLInputElement>('button.menu-item, input[type=checkbox]')
      );

    expect(control(appHost).value).toBe('Alpha');
    expect(choices().map((choice) => choice.disabled)).toStrictEqual([false, true]);
    option.disabled = true;
    grouped.disabled = false;
    await tasksSettled();
    expect(choices().map((choice) => choice.disabled)).toStrictEqual([true, false]);
    choices()[0].click();
    expect(component.changes).toStrictEqual([]);
    choices()[1].click();
    await tasksSettled();
    expect(component.value).toStrictEqual(multiple ? ['a', 'b'] : 'b');
    expect(component.changes).toHaveLength(1);
  });

  it.each([
    { empty: undefined, choice: null },
    { empty: null, choice: undefined },
  ])('lets the user select $choice and clear back to $empty', async ({ empty, choice }) => {
    const binding = empty === undefined ? 'empty-value.bind="undefined"' : '';
    const host = {
      value: empty,
      options: [
        { value: empty, text: 'All' },
        { value: choice, text: 'Unassigned' },
      ],
    };
    const fixture = createFixture(
      `<bs-select-dropdown value.bind="value" options.bind="options" ${binding}></bs-select-dropdown>`,
      host,
      [BootstrapConfiguration, BsSelectDropdown]
    );

    fixtures.push(fixture);
    await fixture.started;
    await tasksSettled();

    const { appHost } = fixture;
    const input = control(appHost);

    expect(input.placeholder).toBe('All');
    await open(appHost);
    expect(items(appHost).map((item) => item.textContent.trim())).toStrictEqual(['Unassigned']);
    items(appHost)[0].click();
    await tasksSettled();
    expect(host.value).toBe(choice);
    expect(input.value).toBe('Unassigned');
    expect(items(appHost)[0].classList.contains('active')).toBe(true);

    const [clear] = appHost.querySelectorAll<HTMLButtonElement>(clearSelector);

    clear.click();
    await tasksSettled();
    expect(host.value).toBe(empty);
    expect(input.value).toBe('');
    expect(input.placeholder).toBe('All');
    expect(items(appHost)[0].classList.contains('active')).toBe(false);
  });

  it('finds the empty option even when it follows the selected value', async () => {
    const { component, appHost } = await mountSelect((host) => {
      host.value = undefined;
      host.options = [
        [undefined, 'Unassigned'],
        [null, 'All'],
      ];
    });

    expect(control(appHost).value).toBe('Unassigned');
    expect(control(appHost).placeholder).toBe('All');
    component.dropdown.clear();
    await tasksSettled();
    expect(component.value).toBeNull();
  });

  it('keeps an undefined option searchable without highlighting it for a missing selection', async () => {
    const { component, appHost } = await mountSelect((host) => {
      host.preserveMissingSelection = true;
      host.options = [
        { value: undefined, text: 'Unassigned', group: 'Other' },
        ...Array.from({ length: 10 }, (_, value) => ({ value, text: String(value) })),
      ];
    });

    await open(appHost);
    component.dropdown.filter = 'Unassigned';
    await tasksSettled();
    expect(items(appHost)).toHaveLength(1);
    expect(menu(appHost).querySelector('[role="status"]')).toBeNull();
    expect(items(appHost)[0].classList.contains('active')).toBe(false);

    items(appHost)[0].click();
    await tasksSettled();
    expect(component.value).toBeUndefined();
    expect(control(appHost).value).toBe('Other / Unassigned');
  });

  it('tracks required feedback when the caption changes after a pick or Clear', async () => {
    const { component, appHost } = await mountSelect((host) => {
      host.value = null;
      host.options = [
        { value: null, text: 'Choose' },
        { value: 'a', text: 'Alpha' },
      ];
    });
    const { dropdown } = component;

    dropdown.required = true;
    await tasksSettled();
    expect(dropdown.control.validity.valueMissing).toBe(true);

    await open(appHost);
    items(appHost)[0].click();
    await tasksSettled();
    expect(dropdown.control.validity.valid).toBe(true);
    expect(appHost.querySelector(invalidFeedback)).toBeNull();
    expect(dropdown.control.hasAttribute('aria-describedby')).toBe(false);

    dropdown.clear();
    await tasksSettled();
    expect(dropdown.control.validity.valueMissing).toBe(true);
    expect(appHost.querySelector(invalidFeedback)?.textContent).toBe(dropdown.control.validationMessage);
    expect(dropdown.control.getAttribute('aria-describedby')).toBe(appHost.querySelector(invalidFeedback)?.id);
  });

  it('refreshes required feedback when options arrive without a value change', async () => {
    const { component, appHost } = await mountSelect((host) => {
      host.value = 0;
      host.preserveMissingSelection = true;
      host.options = [];
    });

    component.dropdown.required = true;
    await tasksSettled();
    expect(control(appHost).validity.valueMissing).toBe(true);
    expect(appHost.querySelector(invalidFeedback)?.textContent).toBe(control(appHost).validationMessage);

    component.options = [{ value: 0, text: 'Zero' }];
    await tasksSettled();
    expect(component.value).toBe(0);
    expect(control(appHost).value).toBe('Zero');
    expect(appHost.querySelector(invalidFeedback)).toBeNull();
    expect(component.changes).toStrictEqual([]);
  });

  it('clears an unmatched single value by default', async () => {
    const { component } = await mountSelect((host) => {
      host.options = [];
    });

    expect(component.value).toBeUndefined();
  });

  it('keeps a missing value until a matching option supplies its value and label', async () => {
    const saved = { id: 0, name: 'Old' };
    const current = { id: 0, name: 'New' };
    const { component, appHost } = await mountSelect((host) => {
      host.preserveMissingSelection = true;
      host.value = saved;
      host.options = [];
      host.matcher = (a, b) => (a as typeof saved).id === (b as typeof saved).id;
    });

    expect(component.value).toBe(saved);
    expect(control(appHost).value).toBe('');

    component.options = [{ value: current, text: 'Current option' }];
    await tasksSettled();
    expect(component.value).toBe(current);
    expect(control(appHost).value).toBe('Current option');
    expect(component.changes).toStrictEqual([]);
  });

  it('honors an opt-in after a missing-value reset has been queued', async () => {
    const { component } = await mountSelect();

    component.dropdown.value = 'late';
    expect(component.dropdown.selectedOption).toBeUndefined();
    component.preserveMissingSelection = true;
    await tasksSettled();
    expect(component.value).toBe('late');

    component.preserveMissingSelection = false;
    await tasksSettled();
    expect(component.value).toBeUndefined();
  });

  it('reconciles consecutive missing keys even when the caption never changes', async () => {
    const { component } = await mountSelect();

    for (const key of ['first', 'second']) {
      component.value = key;
      await tasksSettled();
      expect(component.value).toBeUndefined();
    }

    expect(component.changes).toEqual([]);
  });

  it('reconciles a new key in the same option without a render read or a caption change', async () => {
    const option = { value: { id: 1 }, text: 'Same' };
    const { component } = await mountSelect((host) => {
      host.value = option.value;
      host.options = [option];
      host.matcher = (a, b) => (a as { id: number }).id === (b as { id: number }).id;
    });

    const next = { id: 1 };

    option.value = next;
    await tasksSettled();
    expect(component.value).toBe(next);
    expect(component.changes).toEqual([]);
  });

  it('switching a single choice to multiple starts with an array, even without a new value', async () => {
    const { component } = await mountSelect();

    component.multiple = true;
    await tasksSettled();
    expect(component.value).toEqual([]);
    expect(component.changes).toEqual([]);
  });

  it('tracks a retained checkbox row when its key changes, without editing the selection', async () => {
    const option = { value: 0, text: 'Berth' };
    const { appHost, component } = await mountSelect((host) => {
      host.multiple = true;
      host.value = [0];
      host.options = [option];
    });
    const checkbox = menu(appHost).querySelector<HTMLInputElement>('input[type=checkbox]');

    expect(checkbox?.checked).toBe(true);
    option.value = 1;
    await tasksSettled();
    expect(checkbox?.checked).toBe(false);
    expect(component.value).toEqual([0]);
    expect(component.changes).toEqual([]);
  });

  it.each(['options', 'preserve', 'multiple'])(
    'waits for a queued %s update before publishing a reset',
    async (step) => {
      const { component, appHost, observerLocator } = await mountSelect();
      const observer = observerLocator.getObserver(component, 'value');
      const writes: unknown[] = [];
      const subscriber = { handleChange: (value: unknown) => writes.push(value) };

      observer.subscribe(subscriber);

      try {
        const desired = step === 'multiple' ? ['a'] : 'new';

        component.value = desired;
        queueTask(() => {
          if (step === 'options') component.options = [{ value: desired, text: 'New' }];
          if (step === 'preserve') component.preserveMissingSelection = true;
          if (step === 'multiple') component.multiple = true;
        });
        await tasksSettled();
        expect(component.value).toBe(desired);
        expect(writes).toStrictEqual([desired]);
        expect(control(appHost).value).toBe(step === 'options' ? 'New' : step === 'multiple' ? 'Alpha' : '');
      } finally {
        observer.unsubscribe(subscriber);
      }
    }
  );

  it('still lets the user pick and clear when preserving a missing selection', async () => {
    const { component, appHost } = await mountSelect((host) => {
      host.preserveMissingSelection = true;
      host.options = [
        { value: null, text: 'None' },
        { value: 'a', text: 'Alpha' },
      ];
    });

    await open(appHost);
    items(appHost)[0].click();
    await tasksSettled();
    expect(component.value).toBe('a');

    const [clear] = appHost.querySelectorAll<HTMLButtonElement>(clearSelector);

    clear.click();
    await tasksSettled();
    expect(component.value).toBeNull();
    expect(component.changes).toStrictEqual(['a', null]);
  });

  it.each([false, true])('does not undo a later pick or Clear (preserve=%s)', async (preserve) => {
    const { component, appHost } = await mountSelect((host) => {
      host.preserveMissingSelection = preserve;
      host.matcher = (value, option) => String(value).toLowerCase() === option;
    });
    const { dropdown } = component;

    dropdown.value = 'B';
    expect(dropdown.selectedOption?.text).toBe('Bravo');
    dropdown.selectOption({ value: 'c', text: 'Charlie' });
    await tasksSettled();
    expect(component.value).toBe('c');
    expect(control(appHost).value).toBe('Charlie');

    dropdown.value = 'B';
    expect(dropdown.selectedOption?.text).toBe('Bravo');
    dropdown.clear();
    await tasksSettled();
    expect(component.value).toBeUndefined();
    expect(control(appHost).value).toBe('');
  });

  it.each([false, true])('never writes a replaced option, even temporarily (in place=%s)', async (inPlace) => {
    const options: [string, string][] = [['1', 'Old']];
    const { component, observerLocator } = await mountSelect((host) => {
      host.value = '1';
      host.options = options;
      host.matcher = (value, option) => Number(value) === Number(option);
    });
    const { dropdown } = component;

    dropdown.value = 1;
    expect(dropdown.selectedOption?.text).toBe('Old');

    const observer = observerLocator.getObserver(component, 'value');
    const writes: unknown[] = [];
    const subscriber = { handleChange: (value: unknown) => writes.push(value) };

    observer.subscribe(subscriber);

    try {
      if (inPlace) options.splice(0, 1, ['01', 'New']);
      else dropdown.options = [['01', 'New']];
      expect(dropdown.selectedOption?.text).toBe('New');
      await tasksSettled();
      expect(writes).toStrictEqual(['01']);
    } finally {
      observer.unsubscribe(subscriber);
    }
  });

  it('discards a pending empty option when switching to multiple selection', async () => {
    const { component } = await mountSelect();
    const { dropdown } = component;

    dropdown.options = [
      [null, 'None'],
      ['b', 'Bravo'],
    ];
    expect(dropdown.selectedOption?.text).toBe('Bravo');
    dropdown.multiple = true;
    await tasksSettled();
    expect(dropdown.emptyOption).toBeUndefined();
  });

  it('does not keep a single-select placeholder or Clear button after switching to an empty list', async () => {
    const { component, appHost } = await mountSelect((host) => {
      host.options = [
        [null, 'All'],
        ['b', 'Bravo'],
      ];
    });

    expect(control(appHost).placeholder).toBe('All');
    expect(appHost.querySelector(clearSelector)).not.toBeNull();
    component.multiple = true;
    component.value = [];
    await tasksSettled();
    expect(control(appHost).placeholder).toBe('');
    expect(appHost.querySelector(clearSelector)).toBeNull();
  });

  it('discards a pending reset on unbind and resumes updates on rebind', async () => {
    const fixture = await mountSelect();
    const { dropdown } = fixture.component;

    dropdown.value = 'missing';
    expect(dropdown.selectedOption).toBeUndefined();
    await fixture.stop();
    await tasksSettled();
    expect(dropdown.value).toBe('missing');

    fixture.component.value = 'also missing';
    await fixture.au.start();
    await tasksSettled();
    expect(fixture.component.dropdown).toBe(dropdown);
    expect(fixture.component.value).toBeUndefined();
  });

  it('uses the matcher for multi-select labels in selection order', async () => {
    const fixture = await mountSelect((host) => {
      host.multiple = true;
      host.options = [
        { value: { id: 1 }, text: 'Alpha' },
        { value: { id: 2 }, text: 'Bravo', group: 'Other' },
      ];
      host.value = [{ id: 2 }, { id: 1 }];
      host.matcher = (a, b) => (a as { id: number }).id === (b as { id: number }).id;
    });

    expect(control(fixture.appHost).value).toBe('Bravo, Alpha');
    expect(fixture.appHost.querySelectorAll('input:checked')).toHaveLength(2);
  });

  it('skips missing labels without dropping selections or coercing keys', async () => {
    const fixture = await mountSelect((host) => {
      host.multiple = true;
      host.options = [
        { value: '1', text: 'String' },
        { value: 2, text: 'Two' },
      ];
      host.value = [1, 2];
    });

    expect(control(fixture.appHost).value).toBe('Two');
    expect(fixture.component.value).toStrictEqual([1, 2]);

    fixture.component.options = [
      [1, 'One'],
      [2, 'Two'],
    ];
    await tasksSettled();

    expect(control(fixture.appHost).value).toBe('One, Two');
    expect(fixture.component.changes).toStrictEqual([]);
  });

  it('passes the selected value before the option key to the matcher', async () => {
    const fixture = await mountSelect((host) => {
      host.multiple = true;
      host.options = { a: 'Alpha', b: 'Bravo' };
      host.value = [{ code: 'b' }];
      host.matcher = (selected, key) => (selected as { code: string }).code === key;
    });

    expect(control(fixture.appHost).value).toBe('Bravo');
    expect(fixture.appHost.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')[1].checked).toBe(true);
  });

  it('matches retained checkboxes again when only the matcher changes', async () => {
    const before = [{ id: 1 }];
    const { appHost, component } = await mountSelect((host) => {
      host.multiple = true;
      host.value = before;
      host.options = [{ value: { id: 1 }, text: 'Cabin' }];
      host.matcher = (a, b) => (a as { id: number }).id === (b as { id: number }).id;
    });
    const checkbox = menu(appHost).querySelector('input');

    expect(checkbox?.checked).toBe(true);
    component.matcher = undefined;
    await tasksSettled();
    expect(control(appHost).value).toBe('');
    expect(checkbox?.checked).toBe(false);
    expect(component.value).toBe(before);
    expect(component.changes).toEqual([]);
  });

  it('publishes the original key objects without mutating a caller-owned selection', async () => {
    const a = { id: 0 };
    const b = { id: 1 };
    const before = [a];
    const { appHost, component } = await mountSelect((host) => {
      host.multiple = true;
      host.value = before;
      host.options = [
        [a, 'First'],
        [b, 'Second'],
      ];
    });
    const [first, second] = menu(appHost).querySelectorAll('input');

    expect(first.checked).toBe(true);
    second.click();
    await tasksSettled();
    expect(before).toEqual([a]);
    const after = component.value as unknown[];

    expect(after[0]).toBe(a);
    expect(after[1]).toBe(b);
    expect(component.changes).toHaveLength(1);
    after.shift();
    await tasksSettled();
    expect(first.checked).toBe(false);
    expect(second.checked).toBe(true);
  });

  it('updates the bound string once per checkbox edit', async () => {
    @valueConverter('csv')
    class Csv {
      toView(value: string): string[] {
        return value ? value.split(',') : [];
      }

      fromView(values: string[]): string {
        return values.join(',');
      }
    }

    const writes: string[] = [];
    const host = {
      selection: 'a',
      get value(): string {
        return this.selection;
      },
      set value(value: string) {
        writes.push(value);
        this.selection = value;
      },
      options: [
        { value: 'a', text: 'Alpha' },
        { value: 'b', text: 'Bravo', group: 'Other' },
      ],
      changed: jest.fn(),
    };
    const fixture = createFixture(
      `<bs-select-dropdown multiple value.bind="value | csv" options.bind="options"
        change.trigger="changed($event.target)"></bs-select-dropdown>`,
      host,
      [BootstrapConfiguration, BsSelectDropdown, Csv]
    );

    fixtures.push(fixture);
    await fixture.started;
    await tasksSettled();
    await open(fixture.appHost);

    const [alpha, bravo] = fixture.appHost.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');

    bravo.click();
    await tasksSettled();
    expect(host.value).toBe('a,b');
    expect(control(fixture.appHost).value).toBe('Alpha, Bravo');

    alpha.click();
    await tasksSettled();
    expect(host.value).toBe('b');
    expect(writes).toStrictEqual(['a,b', 'b']);
    expect(host.changed.mock.calls).toStrictEqual([[bravo], [alpha]]);
  });

  it('does not replace the selection when the search field changes', async () => {
    const fixture = await mountSelect((host) => {
      host.multiple = true;
      host.value = [0];
      host.options = Array.from({ length: 11 }, (_, value) => ({ value, text: String(value) }));
    });
    const before = fixture.component.value;
    const [search] = menu(fixture.appHost).querySelectorAll('input[type="search"]');

    search.dispatchEvent(new Event('change', { bubbles: true }));
    await tasksSettled();
    expect(fixture.component.value).toBe(before);
  });

  it('does not publish filtering as a selection change', async () => {
    const { component, appHost } = await mountSelect((host) => {
      host.options = Array.from({ length: 11 }, (_, i) => ({ value: i, text: String(i) }));
      host.value = 0;
    });

    await open(appHost);
    const [search] = appHost.querySelectorAll<HTMLInputElement>('input[type="search"]');

    search.value = '10';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    search.dispatchEvent(new Event('change', { bubbles: true }));
    await tasksSettled();
    expect(component.changes).toStrictEqual([]);
    expect(component.value).toBe(0);
    expect(items(appHost)).toHaveLength(1);
    items(appHost)[0].click();
    await tasksSettled();
    expect(component.changes).toStrictEqual([10]);
  });

  it('keeps a filter editable when a refresh drops below the search threshold', async () => {
    const { component, appHost } = await mountSelect((host) => {
      host.options = Array.from({ length: 11 }, (_, i) => ({ value: i, text: String(i) }));
      host.value = 0;
    });

    await open(appHost);
    const [search] = menu(appHost).querySelectorAll<HTMLInputElement>(searchSelector);

    search.focus();
    search.value = '10';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await tasksSettled();
    component.options = [{ value: 0, text: 'Zero' }];
    await tasksSettled();
    expect(menu(appHost).contains(search)).toBe(true);
    expect(menu(appHost).querySelector('[role=status]')?.textContent).toBe('No results');
    search.value = '';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await tasksSettled();
    expect(items(appHost)[0].textContent.trim()).toBe('Zero');
    await component.dropdown.menu.hide();
    await tasksSettled();
    expect(menu(appHost).querySelector(searchSelector)).toBeNull();
    expect(component.changes).toStrictEqual([]);
  });

  it('marks the option of the bound value as active', async () => {
    const fixture = await mountSelect();

    expect(items(fixture.appHost).map((item) => item.classList.contains('active'))).toStrictEqual([false, true, false]);
  });

  it('picks an option, reports the change and closes the menu', async () => {
    const fixture = await mountSelect();

    await open(fixture.appHost);

    items(fixture.appHost)[2].click();
    await tasksSettled();

    expect(fixture.component.value).toBe('c');
    expect(fixture.component.changes).toStrictEqual(['c']);
    expect(control(fixture.appHost).value).toBe('Charlie');
    expect(control(fixture.appHost).classList.contains('show')).toBe(false);
    expect(menu(fixture.appHost).classList.contains('show')).toBe(false);
  });

  it('disables the control from its binding', async () => {
    const fixture = await mountSelect((host) => {
      host.disabled = true;
    });

    expect(control(fixture.appHost).disabled).toBe(true);
  });

  it('closes an open menu when the control is disabled', async () => {
    const fixture = await mountSelect();

    await open(fixture.appHost);

    fixture.component.disabled = true;
    await tasksSettled();

    // Bootstrap skips disabled toggles when it closes menus, and refuses to hide one itself, so a
    // menu still open at this point would stay on screen for good.
    expect(control(fixture.appHost).disabled).toBe(true);
    expect(control(fixture.appHost).classList.contains('show')).toBe(false);
    expect(menu(fixture.appHost).classList.contains('show')).toBe(false);
  });

  it('closes the menu when the pick itself disables the control', async () => {
    const fixture = await mountSelect();

    fixture.component.onChange = () => {
      fixture.component.changes.push(fixture.component.value);
      fixture.component.disabled = true;
    };

    await open(fixture.appHost);

    items(fixture.appHost)[0].click();
    await tasksSettled();

    expect(fixture.component.changes).toStrictEqual(['a']);
    expect(control(fixture.appHost).disabled).toBe(true);
    expect(control(fixture.appHost).classList.contains('show')).toBe(false);
    expect(menu(fixture.appHost).classList.contains('show')).toBe(false);
  });

  it.each([false, true])('disables a menu whose hide was vetoed (multiple=%s)', async (multiple) => {
    const { component, appHost } = await mountSelect((host) => {
      host.multiple = multiple;
      host.value = multiple ? [1] : 1;
      host.options = [
        { value: null, text: 'All' },
        ...Array.from({ length: 10 }, (_, i) => ({
          value: i + 1,
          text: `Seat ${i + 1}`,
          group: i ? 'Back' : undefined,
          disabled: i === 2,
        })),
      ];
    });

    await open(appHost);
    const search = menu(appHost).querySelector<HTMLInputElement>(searchSelector);

    if (!search) throw new Error('Missing search input');
    const veto = jest.fn((event: Event) => event.preventDefault());

    search.value = 'Seat';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    await tasksSettled();
    control(appHost).addEventListener('hide.bs.menu', veto, { once: true });
    component.disabled = true;
    await tasksSettled();

    expect(veto).toHaveBeenCalledTimes(1);
    expect(menu(appHost).classList.contains('show')).toBe(true);
    expect(search.disabled).toBe(true);
    expect(appHost.querySelector(clearSelector)).toBeNull();
    const [first, second, unavailable] = menu(appHost).querySelectorAll<HTMLButtonElement | HTMLInputElement>(
      'button.menu-item, input[type=checkbox]'
    );

    expect(first.disabled).toBe(true);
    expect(second.disabled).toBe(true);
    first.click();
    second.click();
    component.dropdown.clear();
    await tasksSettled();
    expect(component.value).toStrictEqual(multiple ? [1] : 1);
    expect(component.changes).toStrictEqual([]);

    component.disabled = false;
    await tasksSettled();
    expect(search.disabled).toBe(false);
    expect(search.value).toBe('Seat');
    expect(first.disabled).toBe(false);
    expect(second.disabled).toBe(false);
    expect(unavailable.disabled).toBe(true);
    search.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'ArrowDown' }));
    expect(document.activeElement).toBe(first);
    second.click();
    await tasksSettled();
    expect(component.value).toStrictEqual(multiple ? [1, 2] : 2);
    expect(component.changes).toHaveLength(1);
  });

  it('survives being disabled while the menu was never opened', async () => {
    const fixture = await mountSelect();

    fixture.component.disabled = true;
    await tasksSettled();

    expect(control(fixture.appHost).disabled).toBe(true);
    expect(menu(fixture.appHost).classList.contains('show')).toBe(false);
  });
});
