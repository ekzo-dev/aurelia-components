import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.goto('/fields.html');
});

test('the first search changes appearance without changing either edit', async ({ page }) => {
  const example = page.locator('adorn-example');
  const first = example.getByRole('searchbox', { name: 'First room' });
  const second = example.getByRole('searchbox', { name: 'Second room' });
  const icons = example.locator('.form-adorn-icon svg');
  const strokes = () => icons.evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).stroke));

  await first.pressSequentially('Library');
  const control = await first.elementHandle();
  const original = await strokes();

  expect(original).toHaveLength(2);
  expect(original[0]).toBe(original[1]);
  await first.evaluate((input) => input.setSelectionRange(1, 4, 'backward'));
  await first.press('F2');
  await expect.poll(async () => (await strokes())[0]).not.toBe(original[0]);
  expect((await strokes())[1]).toBe(original[1]);
  expect(
    await control.evaluate((input) => [
      input === document.activeElement,
      input.value,
      input.selectionStart,
      input.selectionEnd,
      input.selectionDirection,
    ])
  ).toEqual([true, 'Library', 1, 4, 'backward']);
  await expect(second).toHaveValue('Garden');
  await first.press('F2');
  await expect.poll(strokes).toEqual(original);
  await expect(example.locator('output')).toHaveText('No comparison yet.');
});

test('swap edits, Compare submits, and a refused edit leaves the last result', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const example = page.locator('adorn-example');
  const first = example.getByRole('searchbox', { name: 'First room' });
  const second = example.getByRole('searchbox', { name: 'Second room' });
  const distance = example.getByRole('spinbutton', { name: 'Maximum walking distance (km)' });
  const swap = example.getByRole('button', { name: 'Swap rooms' });
  const submit = example.getByRole('button', { name: 'Compare', exact: true });
  const result = example.locator('output');

  await first.fill('Library');
  await second.focus();
  await page.keyboard.press('Tab');
  await expect(swap).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(first).toHaveValue('Garden');
  await expect(second).toHaveValue('Library');
  await expect(result).toHaveText('No comparison yet.');
  await distance.fill('2.5');
  await submit.click();
  await expect(result).toHaveText('Last comparison: Garden and Library within 2.5 km');

  await first.fill('');
  await submit.click();
  await expect(first).toBeFocused();
  await expect(first).toHaveAccessibleDescription('Enter a room.');
  await expect(example.getByText('Enter a room.')).toBeVisible();
  await expect(result).toHaveText('Last comparison: Garden and Library within 2.5 km');

  await first.fill('West');
  await submit.click();
  await expect(result).toHaveText('Last comparison: West and Library within 2.5 km');
  await expect(first).not.toHaveAttribute('aria-describedby', /.+/);
});

test('leading icon and trailing action follow direction and keep distinct pointer targets', async ({ page }) => {
  const example = page.locator('adorn-example');
  const second = example.getByRole('searchbox', { name: 'Second room' });
  const icon = example.locator('.form-adorn-icon').last();
  const swap = example.getByRole('button', { name: 'Swap rooms' });

  for (const dir of ['ltr', 'rtl']) {
    await example.evaluate((host, direction) => {
      host.dir = direction;
    }, dir);
    await second.scrollIntoViewIfNeeded();
    const [start, field, end] = await Promise.all([icon, second, swap].map((el) => el.boundingBox()));

    if (dir === 'ltr') {
      expect(start.x + start.width).toBeLessThanOrEqual(field.x);
      expect(field.x + field.width).toBeLessThanOrEqual(end.x);
    } else {
      expect(end.x + end.width).toBeLessThanOrEqual(field.x);
      expect(field.x + field.width).toBeLessThanOrEqual(start.x);
    }
    await page.mouse.click(start.x + start.width / 2, start.y + start.height / 2);
    await expect(second).toBeFocused();
    await page.mouse.click(end.x + end.width / 2, end.y + end.height / 2);
    await expect(swap).toBeFocused();
    await expect(example.locator('output')).toHaveText('No comparison yet.');
  }
});

test('dragging off Swap does not turn the next Enter into a form submission', async ({ page }) => {
  const example = page.locator('adorn-example');
  const first = example.getByRole('searchbox', { name: 'First room' });
  const second = example.getByRole('searchbox', { name: 'Second room' });
  const swap = example.getByRole('button', { name: 'Swap rooms' });
  const result = example.locator('output');

  for (const resize of [false, true]) {
    await page.setViewportSize({ width: resize ? 320 : 350, height: 330 });
    await first.fill('West');
    await second.fill('Garden');
    await swap.scrollIntoViewIfNeeded();
    const box = await swap.boundingBox();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;

    await page.mouse.move(x, y);
    await page.mouse.down();
    await expect(swap).toBeFocused();
    if (resize) {
      await page.setViewportSize({ width: 350, height: 330 });
    } else {
      await page.mouse.move(box.x - 2, y);
    }
    const release = await second.evaluate(
      (input, point) => document.elementFromPoint(point.x, point.y) === (point.resize ? input : input.parentElement),
      { x: resize ? x : box.x - 2, y, resize }
    );

    await page.mouse.up();
    expect(release).toBe(true);
    await expect(swap).toBeFocused();
    await expect(first).toHaveValue('West');
    await expect(second).toHaveValue('Garden');
    await page.keyboard.press('Enter');
    await expect(first).toHaveValue('Garden');
    await expect(second).toHaveValue('West');
    await expect(result).toHaveText('No comparison yet.');
  }
});
