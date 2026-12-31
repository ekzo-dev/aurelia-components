import { expect, test } from '@playwright/test';

test('a guest can choose a room with a numeric ID of zero', async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.goto('/');

  const guest = page.getByLabel('Guest name');
  const room = page.getByLabel('Room', { exact: true });
  const preview = page.getByRole('button', { name: 'Preview booking' });

  await expect(preview).toBeDisabled();
  await expect(guest).toHaveCSS('display', 'flex');
  await guest.fill('Alex');
  await expect(preview).toBeEnabled();
  await expect(room).toHaveAttribute('placeholder', 'Choose a room');
  await room.click();
  await page.getByRole('button', { name: 'Garden' }).click();
  await expect(room).toHaveValue('Garden');
  await preview.click();
  await expect(page.getByRole('status')).toHaveText('Alex: Garden (ID 0)');

  await room.click();
  await page.getByRole('button', { name: 'Harbour' }).click();
  await expect(page.locator('output')).toBeEmpty();
  await guest.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Alex: Harbour (ID 1)');

  await page.getByRole('button', { name: 'Clear selection' }).click();
  await expect(room).toHaveValue('');
  await preview.click();
  const feedback = page.locator('bs-select-dropdown .invalid-feedback');
  await expect(feedback).toBeVisible();
  await expect(room).toHaveAccessibleDescription(await feedback.innerText());
});
