import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.goto('/fields.html');
});

test('reverse moves the control, not help text; clicking the caption toggles it once', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  const form = page.locator('#checks');

  for (const [name, selector] of [
    ['Notify', '.check'],
    ['Share', '.switch'],
  ]) {
    const caption = form.getByText(name, { exact: true });
    const input = form.getByRole('checkbox', { name });

    await expect(caption).toBeVisible();
    const { x, width } = await caption.boundingBox();
    const control = await form.locator(selector).boundingBox();

    expect(control.x).toBeGreaterThanOrEqual(x + width);
    await caption.click();
    await expect(input).toBeChecked();
    await input.press('Space');
    await expect(input).not.toBeChecked();
  }

  const hint = await form.getByText('Updates').boundingBox();
  const check = await form.locator('.check').boundingBox();

  expect(hint.y).toBeGreaterThanOrEqual(check.y + check.height);
});

test('one message per failed choice and keyboard selection of a zero-valued radio', async ({ page }) => {
  const form = page.locator('#checks');
  const group = form.getByRole('radiogroup', { name: 'Time' });
  const reserve = form.getByRole('checkbox', { name: 'Reserve' });

  await expect(group).toHaveAccessibleDescription('Choose a slot');
  await expect(group.getByRole('radio', { name: 'Full' })).toBeDisabled();
  await expect(form.locator('.invalid-feedback:visible')).toHaveCount(0);
  await form.getByRole('button', { name: 'Continue' }).click();
  await expect(form.locator('bs-checkbox .invalid-feedback:visible')).toHaveCount(1);
  await expect(group.locator('.invalid-feedback:visible')).toHaveCount(1);
  await reserve.press('Space');
  await expect(reserve).toBeChecked();
  await group.getByRole('radio', { name: 'Now' }).press('Space');
  await expect(form.locator('output')).toHaveText('0');
  await expect(form.locator('.invalid-feedback:visible')).toHaveCount(0);
});
