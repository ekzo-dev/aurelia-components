import { expect, test } from '@playwright/test';

const button = (page, name) => page.getByRole('button', { name, exact: true });

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.goto('/controls.html');
});

test('a popover keeps both slots before first show and during updates', async ({ page }) => {
  const trigger = button(page, 'Show details');
  const change = button(page, 'Change message');
  const tip = page.getByRole('tooltip');

  await change.click();
  await trigger.click();
  await expect(tip.locator('.popover-header')).toHaveText('Details');
  await expect(tip.locator('.popover-body')).toHaveText('New details');
  await change.click();
  await expect(tip.locator('.popover-header')).toHaveText('Details');
  await expect(tip.locator('.popover-body')).toHaveText('More information');
  await page.keyboard.press('Escape');
  await expect(tip).toHaveCount(0);
});

test('another update or detach during popover positioning does not lose content or leak the tip', async ({ page }) => {
  const trigger = button(page, 'Show details');
  const change = button(page, 'Change message');
  const toggle = button(page, 'Toggle notifications');
  const body = page.locator('.popover-body');

  await trigger.click();
  await expect(body).toHaveText('More information');

  // Use Bootstrap's insertion event, not a timeout, to make the second
  // change while the new tip is still waiting for its first position.
  async function duringUpdate(action) {
    const intermediate = await trigger.evaluate(
      (el, { change, action }) =>
        new Promise((resolve) => {
          el.addEventListener(
            'inserted.bs.popover',
            () => {
              const text = document.querySelector('.popover-body').textContent;
              queueMicrotask(() => {
                action.click();
                resolve(text);
              });
            },
            { once: true }
          );
          change.click();
        }),
      { change: await change.elementHandle(), action: await action.elementHandle() }
    );
    expect(intermediate).toBe('New details');
  }

  await duringUpdate(change);
  await expect(body).toHaveText('More information');
  await duringUpdate(toggle);
  await expect(trigger).toHaveCount(0);
  await expect(body).toHaveCount(0);
  await toggle.click();
  await trigger.click();
  await expect(body).toHaveText('New details');
});

test('a stopped shown event cannot strand the popover or hold up detaching', async ({ page }) => {
  const trigger = button(page, 'Show details');
  const toggle = button(page, 'Toggle notifications');
  const body = page.locator('.popover-body');

  // The host can consume the notification before it reaches the trigger.
  await page.evaluate(() => {
    document.addEventListener('shown.bs.popover', (event) => event.stopPropagation(), { capture: true });
  });
  await trigger.click();
  await expect(body).toHaveText('More information');
  await button(page, 'Change message').click();
  await expect(body).toHaveText('New details');
  await toggle.click();
  await expect(trigger).toHaveCount(0);
  await expect(body).toHaveCount(0);
  await toggle.click();
  await trigger.click();
  await expect(body).toHaveText('New details');
});

test('a focused tooltip cleans up when its trigger is detached and reused', async ({ page }) => {
  const trigger = button(page, 'Help');
  const toggle = button(page, 'Toggle notifications');
  const tip = page.getByRole('tooltip');
  await trigger.focus();
  await expect(tip).toHaveText('Hint');
  await expect(trigger).toHaveAccessibleDescription('Hint');
  // Detach without a preceding focusout or outside pointer event.
  await toggle.evaluate((el) => el.click());
  await expect(tip).toHaveCount(0);
  await toggle.click();
  await expect(trigger).not.toHaveAttribute('aria-describedby');
  await trigger.focus();
  await expect(trigger).toHaveAccessibleDescription('Hint');
  await page.keyboard.press('Escape');
  await expect(tip).toHaveCount(0);
});

test('changing toast motion does not dismiss a visible notification', async ({ page }) => {
  const toast = page.locator('bs-toast');
  await button(page, 'Show notice').click();
  await expect(toast).toBeVisible();
  await button(page, 'Change message').click();
  await expect(toast).not.toHaveClass(/toast-instant/);
  await expect(toast).toBeVisible();
  await toast.getByRole('button', { name: 'Close' }).click();
  await expect(toast).toBeHidden();
});

test('a narrow alert keeps content stacked beside Close, even after reattachment', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  const alert = page.getByRole('alert');
  const toggle = button(page, 'Toggle notifications');
  const close = alert.getByRole('button', { name: 'Close' });
  await close.scrollIntoViewIfNeeded();
  const heading = await alert.getByRole('heading').boundingBox();
  const message = await alert.getByText('Review your booking.').boundingBox();
  const control = await close.boundingBox();
  expect(message.y).toBeGreaterThanOrEqual(heading.y + heading.height);
  expect(control.x).toBeGreaterThanOrEqual(message.x + message.width);
  expect(control.x + control.width).toBeLessThanOrEqual(320);
  await close.click();
  await expect(alert).toHaveCount(0);
  await toggle.click();
  await toggle.click();
  await expect(alert).toHaveCSS('opacity', '1');
  await close.click();
  await expect(alert).toHaveCount(0);
});
