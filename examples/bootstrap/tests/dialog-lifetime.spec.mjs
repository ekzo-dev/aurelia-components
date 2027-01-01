import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.goto('/dialogs.html');
  await page.getByLabel('Full schedule').uncheck();
});

test('the projected title names the modal on each opening', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Use element' });
  const modal = page.getByRole('dialog', { name: 'Workshop schedule' });

  for (const close of ['Close', 'Close schedule']) {
    await trigger.click();
    await expect(modal).toBeVisible();
    await modal.getByRole('button', { name: close, exact: true }).click();
    await expect(modal).not.toBeVisible();
    await expect(trigger).toBeFocused();
  }
});

for (const opener of ['Use element', 'Edit notes']) {
  test(opener + ' reads optional dismissal settings on each opening', async ({ page }) => {
    await page.setViewportSize({ width: 480, height: 640 });
    const disabled = page.getByLabel('Disable Escape on elements');
    const trigger = page.getByRole('button', { name: opener });
    const surface = page.getByRole('dialog');

    await disabled.check();
    await trigger.click();
    await expect(surface).toHaveAttribute('closedby', 'none');
    await page.keyboard.press('Escape');
    await expect(surface).toBeVisible();
    await surface.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(surface).toHaveCount(0);

    await disabled.uncheck();
    await trigger.click();
    await expect(surface).toHaveAttribute('closedby', 'closerequest');
    await page.keyboard.press('Escape');
    await expect(surface).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(page.locator('html')).not.toHaveClass(/\bdialog-open\b/);
  });
}

test('a service drawer remains dismissible across a responsive breakpoint', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Use drawer' });
  const drawer = page.getByRole('dialog', { name: 'Workshop' });

  await page.setViewportSize({ width: 1280, height: 720 });
  await trigger.click();
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveClass(/\bdrawer-end\b/);
  await drawer.evaluate((el) => {
    el.addEventListener('hidePrevented.bs.drawer', () => (el.dataset.prevented = 'yes'), { once: true });
  });
  await page.mouse.click(20, 200);
  await expect(drawer).toHaveAttribute('data-prevented', 'yes');
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.drawer')).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(page.locator('html')).not.toHaveClass(/\bdialog-open\b/);

  await page.setViewportSize({ width: 480, height: 640 });
  await trigger.click();
  await expect(drawer).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 720 });
  await drawer.getByRole('button', { name: 'Save' }).click();
  await expect(page.locator('dialog.drawer')).toHaveCount(0);
  await expect(page.locator('output')).toHaveText('Saved room: 1');
});

test('a responsive element opens as an overlay only below its breakpoint', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Edit notes' });
  const notes = page.getByLabel('Notes', { exact: true });
  const panel = page.locator('bs-offcanvas dialog');

  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(notes).toBeVisible();
  await trigger.click();
  await expect(notes).toBeFocused();
  await expect(panel).toHaveJSProperty('open', false);
  await notes.fill('Bring paper');

  await page.setViewportSize({ width: 480, height: 640 });
  await expect(notes).not.toBeVisible();
  await trigger.click();
  await expect(page.getByRole('dialog', { name: 'Schedule notes' })).toBeVisible();
  await expect(notes).toBeFocused();
  await expect(page.locator('html')).toHaveClass(/\bdialog-open\b/);
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(panel).toHaveJSProperty('open', false);
  await expect(panel).toHaveAttribute('role', 'presentation');
  await expect(page.locator('html')).not.toHaveClass(/\bdialog-open\b/);
  await expect(notes).toBeVisible();
  await expect(notes).toHaveValue('Bring paper');
});
