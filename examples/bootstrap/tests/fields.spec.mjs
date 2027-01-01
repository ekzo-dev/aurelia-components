import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.goto('/fields.html');
});

test('ordinary fields keep labels, controls and messages aligned in the Bootstrap grid', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const form = page.locator('#reservation');
  const room = form.getByLabel('Room');

  await expect(form.locator('output')).toHaveText('Room: 0');
  await expect(room.getByRole('option', { name: 'Suite' })).toBeDisabled();
  await room.selectOption({ label: 'Courtyard' });
  await expect(form.locator('output')).toHaveText('Room: 1');
  await form.getByRole('button', { name: 'Check booking' }).click();
  await expect(form.getByLabel('Guest')).toBeFocused();
  await expect(form.getByText('Enter your name.')).toBeVisible();
  for (const tag of ['bs-input', 'bs-textarea', 'bs-select', 'bs-input.form-range']) {
    const host = form.locator(tag).first();
    await expect(host).toHaveClass(/\bform-field\b/);
    await expect(host).toHaveCSS('display', 'grid');
    const layout = await host.evaluate((element) => {
      const gap = parseFloat(getComputedStyle(element).rowGap);
      const rows = [...element.children].filter((child) => child.getClientRects().length);
      const rects = rows.map((row) => row.getBoundingClientRect());

      return {
        spaced: gap > 0 && rects.slice(1).every((rect, i) => rect.top >= rects[i].bottom + gap - 1),
        fits: element.scrollWidth <= element.clientWidth,
      };
    });
    expect(layout).toEqual({ spaced: true, fits: true });
  }
});

test('floating labels follow the current mode, not the initial mode', async ({ page }) => {
  const form = page.locator('#reservation');
  await form.getByRole('button', { name: 'Check booking' }).click();
  await expect(form.locator('.invalid-feedback')).toBeVisible();
  await form.getByLabel('Float labels').check();
  for (const name of ['Guest', 'Requests']) {
    const control = form.getByLabel(name);
    await expect(control).toHaveAttribute('placeholder', ' ');
    expect(await control.evaluate((el) => el.matches(':placeholder-shown'))).toBe(true);
    // Help and feedback add rows, but must not move an empty label down.
    expect(await control.evaluate((el) => el.labels[0].offsetHeight)).toBe(
      await control.evaluate((el) => el.offsetHeight)
    );
    await control.fill('Ada');
    await expect(control).toHaveValue('Ada');
  }
  await expect(form.locator('.form-floating.form-field')).toHaveCount(3);
  await form.getByLabel('Float labels').uncheck();
  await expect(form.getByLabel('Guest')).not.toHaveAttribute('placeholder');
  await expect(form.getByLabel('Guest')).toHaveValue('Ada');
});

test('group sizing reaches the native control and button', async ({ page }) => {
  const group = page.locator('bs-input-group');
  const resize = group.getByRole('button', { name: 'Resize' });
  const sizes = () =>
    group
      .locator('bs-input-group-text, input, button')
      .evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).fontSize)));
  const small = await sizes();
  expect(small).toHaveLength(3);
  expect(new Set(small).size).toBe(1);
  await resize.click();
  const large = await sizes();
  expect(new Set(large).size).toBe(1);
  expect(large[0]).toBeGreaterThan(small[0]);
});

test('a retained radio respects the new comparison rule on the very next Save', async ({ page }) => {
  const form = page.locator('#imported');
  const radio = form.getByRole('radio', { name: 'Morning' });
  const strict = form.getByLabel('Match by type');
  const save = form.getByRole('button', { name: 'Save details' });
  const result = form.locator('output');
  const original = await radio.elementHandle();

  await expect(radio).toBeChecked();
  await strict.check();
  await save.click();
  await expect(result).toHaveText('Check the booking');
  await expect(radio).not.toBeChecked();
  await expect(form.locator('.invalid-feedback:visible')).toHaveCount(1);
  await strict.uncheck();
  await save.click();
  await expect(result).toHaveText('Accepted number 0');
  await expect(radio).toBeChecked();
  expect(await original.evaluate((el) => el.isConnected)).toBe(true);
  await strict.check();
  await radio.check();
  await save.click();
  await expect(result).toHaveText('Accepted string 0');
});

test('a cached listbox and fields retain only the current descriptions below their controls', async ({ page }) => {
  const form = page.locator('#imported');
  const toggle = page.getByRole('button', { name: 'Toggle details' });
  const route = form.getByRole('listbox', { name: 'Route' });
  const original = await route.elementHandle();

  for (let visit = 0; visit < 3; visit++) {
    if (visit) {
      await toggle.click();
      await expect(form).toHaveCount(0);
      await toggle.click();
    }
    await expect(route).toHaveValue('Coast');
    await expect(route).toHaveAccessibleDescription('Choose a route');
    await expect(form.getByLabel('Reference')).toHaveAccessibleDescription('From the invitation');
    await expect(form.getByRole('radiogroup')).toHaveAccessibleDescription('Choose a time');
    expect(await original.evaluate((el) => el.isConnected && el.validity.valid && !el.validationMessage)).toBe(true);
    for (const name of ['bs-input', 'bs-radio-group', 'bs-select:has(.form-text)']) {
      expect(
        await form.locator(name).evaluate((host) => {
          const label = host.querySelector(':scope > label').getBoundingClientRect();
          const help = host.querySelector(':scope > .form-text').getBoundingClientRect();
          return [...host.querySelectorAll('input,select')].every((control) => {
            const box = control.getBoundingClientRect();
            return label.bottom <= box.top && box.bottom <= help.top;
          });
        })
      ).toBe(true);
    }
  }
});

test('a single-line select does not fall back to the first option when the matcher stops matching', async ({
  page,
}) => {
  const form = page.locator('#imported');
  const backup = form.getByLabel('Backup slot');
  const strict = form.getByLabel('Match by type');

  await expect(backup).toHaveValue('Evening');
  await form.getByRole('button', { name: 'Copy saved slot' }).click();
  await expect(backup).toHaveValue('Morning');
  await strict.check();
  await expect(backup).toHaveJSProperty('selectedIndex', -1);
  expect(await backup.evaluate((el) => el.validity.valueMissing)).toBe(true);
  await strict.uncheck();
  await expect(backup).toHaveValue('Morning');
});
