import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
  page.on('pageerror', (error) => {
    throw error;
  });
});

test('the fields entry binds and clears a native control', async ({ page }) => {
  await page.goto('/basic.html');
  await page.getByLabel('Name').fill('Alex');
  await expect(page.locator('output')).toHaveText('Alex');
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(page.getByLabel('Name')).toHaveValue('');
  await expect(page.getByLabel('Name')).toHaveCSS('display', 'flex');
});

test('typing is not selection and Enter cannot confirm the prior choice', async ({ page }) => {
  await page.goto('/choices.html');
  const opener = page.getByRole('button', { name: 'Choose room' });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Book a room' });
  const control = dialog.getByLabel('Room', { exact: true });
  const search = dialog.getByRole('searchbox');
  await dialog.getByRole('button', { name: 'Confirm' }).click();
  await expect(dialog.getByText('Choose a room')).toBeVisible();
  await control.click();
  await dialog.getByRole('button', { name: 'Harbour' }).click();
  await expect(control).toHaveValue('Harbour');
  await control.click();
  await search.fill('Absent');
  await search.press('Enter');
  await expect(dialog.getByText('No results')).toBeVisible();
  await expect(control).toHaveValue('Harbour');
  await search.fill('South');
  await search.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(control).toHaveValue('South');
  await expect(dialog).toBeVisible();
  await dialog.getByLabel('Note').fill('Afternoon');
  await dialog.getByLabel('Note').press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('South (11) Afternoon');
  await expect(opener).toBeFocused();
});

test('Enter in search never chooses a result, even a unique match', async ({ page }) => {
  await page.goto('/choices.html');
  await page.getByRole('button', { name: 'Choose room' }).click();
  const room = page.getByRole('combobox', { name: 'Room' });
  const search = page.getByRole('searchbox');
  await room.click();
  await page.getByRole('button', { name: 'River' }).click();
  await expect(room).toHaveValue('River');
  const events = await room.evaluateHandle((control) => {
    const log = [];
    const field = control.closest('bs-select-dropdown');
    for (const type of ['input', 'change']) field.addEventListener(type, () => log.push(type));
    control.form.addEventListener('submit', () => log.push('submit'));
    return log;
  });
  await room.click();
  await search.fill('r');
  const retired = await page.getByRole('button', { name: 'River' }).elementHandle();
  await search.press('Enter');
  await expect(search).toBeFocused();
  await expect(room).toHaveValue('River');

  await search.fill('Harbour');
  await search.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('Harbour');
  await expect(room).toHaveValue('River');
  expect(await retired.evaluate((button) => button.isConnected)).toBe(false);
  // An old click target cannot publish after its result was filtered out.
  await retired.evaluate((button) => button.click());
  expect(await events.jsonValue()).toEqual([]);
  await search.press('Escape');
  await expect(room).toBeFocused();
  await expect(room).toHaveValue('River');
  expect(await events.jsonValue()).toEqual([]);

  await room.press('Enter');
  await search.fill('Harbour');
  await search.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(room).toHaveValue('Harbour');
  expect(await events.jsonValue()).toEqual(['input', 'change']);
  await page.getByLabel('Note').press('Enter');
  await expect(page.getByRole('status')).toHaveText('Harbour (0)');
});

test('a range keeps its native keyboard behavior and Bootstrap track', async ({ page }) => {
  await page.goto('/controls.html');
  const range = page.getByRole('slider', { name: 'Volume' });
  const track = await range.evaluate((el) => getComputedStyle(el).getPropertyValue('--bs-range-track-height'));
  expect(parseFloat(track)).toBeGreaterThan(0);
  await range.press('ArrowRight');
  await expect(range).toHaveValue('5');
});

test('searching multiple choices does not toggle the first checkbox', async ({ page }) => {
  await page.goto('/controls.html');
  const seats = page.getByRole('combobox', { name: 'Seats' });
  await seats.click();
  const search = page.getByRole('searchbox');
  await search.fill('Seat 12');
  await search.press('Enter');
  const seat = page.getByRole('checkbox', { name: 'Seat 12' });
  await expect(seat).not.toBeChecked();
  await expect(search).toBeFocused();
  await search.press('ArrowDown');
  await expect(seat).toBeFocused();
  await page.keyboard.press('Space');
  await expect(seat).toBeChecked();
  await expect(seats).toHaveValue('Seat 12');
  await page.keyboard.press('Escape');
  await expect(seats).toBeFocused();
  await expect(seats).toHaveValue('Seat 12');
});

test('checkbox navigation skips unavailable seats and Enter does not reserve them', async ({ page }) => {
  await page.goto('/controls.html');
  const form = page.locator('form').filter({ hasText: 'Reserve seats' });
  const seats = form.getByRole('combobox', { name: 'Seats' });
  const seat = (n) => form.getByRole('checkbox', { name: 'Seat ' + n, exact: true });
  await expect(form.locator('bs-select-dropdown.form-field')).toHaveCSS('display', 'grid');
  await seats.press('ArrowDown');
  await expect(seat(1)).toBeFocused();
  await expect(seat(2)).toBeDisabled();
  await page.keyboard.press('ArrowDown');
  await expect(seat(3)).toBeFocused();
  await page.keyboard.press('Space');
  await page.keyboard.press('Enter');
  await expect(form.getByRole('status')).toBeEmpty();
  await expect(seats).toHaveValue('Seat 3');
  await page.keyboard.press('ArrowUp');
  await expect(seat(1)).toBeFocused();
  await page.keyboard.press('End');
  await expect(seat(12)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(seat(1)).toBeFocused();
  // The entire highlighted row, not just its text, activates the checkbox.
  await page.evaluate(async () => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
  const box = await seat(1).locator('..').boundingBox();
  await page.mouse.click(box.x + box.width - 6, box.y + box.height / 2);
  await expect(seats).toHaveValue('Seat 3, Seat 1');
  await page.keyboard.press('Escape');
  await form.getByRole('button', { name: 'Reserve seats' }).click();
  await expect(form.getByRole('status')).toHaveText('Reserved: 3, 1');
});

test('menu consumes Escape first, pending cancellation may be refused, then reopened', async ({ page }) => {
  await page.goto('/choices.html');
  const opener = page.getByRole('button', { name: 'Choose room' });
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Book a room' });
  const note = dialog.getByLabel('Note');
  await note.fill('Keep this');
  await dialog.getByLabel('Room', { exact: true }).click();
  const search = dialog.getByRole('searchbox');
  await search.fill('Harbour');
  await search.press('Escape');
  await expect(search).not.toBeVisible();
  await expect(page.getByText('Discard changes?')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.getByText('Discard changes?')).toBeVisible();
  await page.keyboard.press('Escape');
  await dialog.getByRole('button', { name: 'Keep editing' }).click();
  await expect(note).toHaveValue('Keep this');
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await dialog.getByRole('button', { name: 'Discard' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  await opener.click();
  await expect(dialog).toHaveCount(1);
  await expect(note).toHaveValue('');
});

test('dismiss while opening with real motion; veto leaves required input intact', async ({ page }) => {
  await page.goto('/choices.html');
  await page.addStyleTag({ content: 'dialog.dialog { --bs-dialog-transition-duration: 2s; }' });
  await page.evaluate(() => {
    document.addEventListener('shown.bs.dialog', () => (document.body.dataset.shown = 'true'));
    document.addEventListener(
      'hide.bs.dialog',
      () => {
        document.body.dataset.dismissed = document.body.dataset.shown ?? 'entering';
      },
      { once: true }
    );
  });
  const opener = page.getByRole('button', { name: 'Choose room' });
  await opener.click();
  await page.locator('dialog[open]').waitFor({ state: 'attached' });
  await page.keyboard.press('Escape');
  await expect(page.getByText('Discard changes?')).toBeVisible();
  await expect(page.locator('body')).toHaveAttribute('data-dismissed', 'entering');
  await page.getByRole('button', { name: 'Keep editing' }).click();
  await expect(page.getByLabel('Room', { exact: true })).toHaveJSProperty('required', true);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Discard' }).click();
  await expect(page.locator('dialog')).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test('grouped typed values, disable on pick, fresh attachment and native fields', async ({ page }) => {
  await page.goto('/controls.html');
  const area = page.getByLabel('Area', { exact: true });
  const button = (name) => page.getByRole('button', { name, exact: true });
  await expect(page.locator('output')).toHaveText('2');
  await expect(area).toHaveValue('');
  await button('Load').click();
  await expect(area).toHaveValue('East / Garden');
  for (const field of [area, page.getByLabel('Size')]) {
    await expect
      .poll(() => field.evaluate((control) => getComputedStyle(control.labels[0]).transform !== 'none'))
      .toBe(true);
  }
  await area.click();
  await button('Garden').first().click();
  await expect(area).toBeDisabled();
  await expect(area).toHaveValue('West / Garden');
  await expect(page.locator('output')).toHaveText('1');
  await expect(area).toHaveAttribute('aria-expanded', 'false');
  await button('Lock').click();
  await area.click();
  await expect(button('Garden').first()).toBeVisible();
  await button('Toggle fields').evaluate((element) => element.click());
  await expect(area).toHaveCount(0);
  await button('Toggle fields').click();
  await expect(area).toHaveValue('West / Garden');
  await button('Clear selection').click();
  await expect(page.locator('output')).toHaveText('none');
  await page.getByLabel('Size').selectOption({ label: 'Large' });
  await page.getByLabel('Projector').check();
  await button('Timing').click();
  await expect(page.getByRole('spinbutton').nth(3)).toHaveValue('2');
  await button('Actions').click();
  await button('Summary').click();
  const drawer = page.getByRole('dialog', { name: 'Summary' });
  await expect(drawer).toContainText('Size: 2, projector: true');
  await page.keyboard.press('Escape');
  await expect(drawer).not.toBeVisible();
});

for (const density of ['regular', 'roomy']) {
  test('reverse travel keeps the exact target exposed: ' + density, async ({ page }) => {
    await page.setViewportSize({ width: 644, height: 414 });
    await page.goto('/choices.html');
    if (density === 'roomy') {
      await page.addStyleTag({
        content: ':root { --bs-btn-input-font-size: 18px; --bs-btn-input-padding-y: 11px; --bs-body-font-size: 18px; }',
      });
    }
    await page.getByRole('button', { name: 'Choose room' }).click();
    const room = page.getByRole('combobox', { name: 'Room' });
    await expect(room).toHaveAttribute('aria-expanded', 'false');
    await room.focus();
    await page.keyboard.press('ArrowDown');
    await expect(room).toHaveAttribute('aria-expanded', 'true');
    await page.evaluate(async () => Promise.allSettled(document.getAnimations().map((a) => a.finished)));

    // No locator actions on the options: those would scroll the target into view for us.
    for (const [index, name] of ['South', 'East', 'Bridge', 'North', 'Grove', 'Bay'].entries()) {
      await page.keyboard.press(index ? 'ArrowUp' : 'End');
      await expect
        .poll(() =>
          page.evaluate(() => {
            const row = document.activeElement;
            const rect = row.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const clear = [rect.top + 2, rect.top + rect.height / 2, rect.bottom - 2].every((y) =>
              row.contains(document.elementFromPoint(x, y))
            );
            return clear ? row.textContent.trim() : 'obscured';
          })
        )
        .toBe(name);
    }
    // A longer reverse run exercises partially obscured rows as well.
    for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowUp');
    await expect(page.getByRole('button', { name: 'Harbour' })).toBeFocused();
    await page.keyboard.press('End');
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await expect(room).toHaveValue('Bay');
    await expect(room).toBeFocused();
    await page.getByLabel('Note').press('Enter');
    await expect(page.getByRole('status')).toHaveText('Bay (6)');
  });
}

test('caret and Clear remain separate targets even with validation feedback', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/choices.html');
  await page.getByRole('button', { name: 'Choose room' }).click();
  const room = page.getByRole('combobox', { name: 'Room' });
  const clear = page.getByRole('button', { name: 'Clear selection' });

  async function caret() {
    await expect(room).toBeVisible();
    const rect = await room.boundingBox();
    expect(rect.x).toBeGreaterThanOrEqual(0);
    expect(rect.x + rect.width).toBeLessThanOrEqual(360);
    expect(await room.evaluate((input) => getComputedStyle(input).backgroundImage)).not.toBe('none');
    return { x: rect.x + rect.width - 18, y: rect.y + rect.height / 2 };
  }

  await caret();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('Choose a room')).toBeVisible();
  const point = await caret();
  await page.mouse.click(point.x, point.y);
  await page.getByRole('button', { name: 'Harbour' }).click();
  await expect(room).toHaveValue('Harbour');
  const next = await caret();
  const box = await clear.boundingBox();
  expect(box.x + box.width).toBeLessThan(next.x - 8);
  expect(Math.abs(box.y + box.height / 2 - next.y)).toBeLessThan(2);
  await page.mouse.click(next.x, next.y);
  await expect(room).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(room).toHaveValue('Harbour');
  await clear.click();
  await expect(room).toHaveValue('');
  await expect(room).toHaveAttribute('aria-expanded', 'false');
});

test('pressing the exposed option does not move it under the pointer', async ({ page }) => {
  await page.setViewportSize({ width: 644, height: 414 });
  await page.goto('/choices.html');
  await page.getByRole('button', { name: 'Choose room' }).click();
  const room = page.getByRole('combobox', { name: 'Room' });
  await room.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('End');
  await page.evaluate(async () => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
  const target = page.getByRole('button', { name: 'North' });
  const box = await target.boundingBox();
  const point = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(...point);
  await page.mouse.down();
  expect(await target.boundingBox()).toEqual(box);
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y).textContent, point)).toContain('North');
  await page.mouse.up();
  await expect(room).toHaveValue('North');
});
