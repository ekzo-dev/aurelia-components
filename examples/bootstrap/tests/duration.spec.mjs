import { expect, test } from '@playwright/test';

test.use({ locale: 'en-US' });

test('duration has six named steps and submits one value, including zero', async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.goto('/controls.html');
  const timing = page.getByRole('button', { name: 'Timing' });
  await timing.click();
  const duration = page.locator('bs-duration-input');
  const group = duration.getByRole('group', { name: 'Duration' });
  const unit = (name) => group.getByRole('spinbutton', { name, exact: true });
  const submitted = () => duration.evaluate((host) => [...new FormData(host.closest('form'))]);

  await expect(group).toHaveAccessibleDescription('Include setup time');
  await expect(unit('hour')).toHaveValue('2');
  await unit('year').focus();
  await page.keyboard.press('Shift+Tab');
  await expect(timing).toBeFocused();
  for (const name of ['year', 'month', 'day', 'hour', 'minute', 'second']) {
    await page.keyboard.press('Tab');
    await expect(unit(name)).toBeFocused();
  }
  await unit('hour').selectText();
  await page.keyboard.type('3');
  await expect.poll(submitted).toEqual([['duration', 'PT3H']]);

  await unit('hour').fill('');
  await page.getByRole('button', { name: 'Check duration' }).click();
  await expect(duration.locator('.invalid-feedback')).toBeVisible();
  await expect(unit('year')).toBeFocused();
  await expect.poll(submitted).toEqual([['duration', '']]);
  await page.getByRole('button', { name: 'Set zero' }).click();
  await expect(unit('second')).toHaveValue('0');
  await expect.poll(submitted).toEqual([['duration', 'PT0S']]);
  await expect(duration.locator('.invalid-feedback')).toBeHidden();
  await unit('minute').evaluate((input) => {
    const paste = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: new DataTransfer() });
    paste.clipboardData.setData('text/plain', 'P1DT2M');
    input.dispatchEvent(paste);
  });
  await expect.poll(submitted).toEqual([['duration', 'P1DT2M']]);
  await page.getByRole('button', { name: 'Lock' }).click();
  await expect(unit('hour')).toBeDisabled();
  await expect.poll(submitted).toEqual([]);
});

test('a narrow floating duration keeps the last unit above its help', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/controls.html');
  await page.getByRole('button', { name: 'Timing' }).click();
  const duration = page.locator('bs-duration-input');
  const last = duration.getByRole('spinbutton', { name: 'second' });
  await last.click();
  await expect(last).toBeFocused();
  const bounds = await last.boundingBox();
  const help = await duration.locator('.form-text').boundingBox();
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(help.y);
});
