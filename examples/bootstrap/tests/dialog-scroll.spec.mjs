import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.goto('/dialogs.html');
});

// Locator clicks can scroll on our behalf. Check the actual paint and click
// where a person would, without allowing the test runner to move the target.
function exposed(target) {
  return target.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const x = box.left + box.width / 2;
    return (
      box.top >= 0 &&
      box.bottom <= innerHeight &&
      box.height > 4 &&
      [box.top + 2, box.bottom - 2].every((y) => el.contains(document.elementFromPoint(x, y)))
    );
  });
}

async function pressAtCenter(page, target) {
  await expect.poll(() => exposed(target)).toBe(true);
  const box = await target.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

async function settle(page) {
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
}

for (const kind of ['renderer', 'element']) {
  for (const bodyOnly of [false, true]) {
    const mode = kind + (bodyOnly ? ' / body only' : ' / whole dialog');

    test('wheel reaches the last action: ' + mode, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });
      if (bodyOnly) await page.getByLabel('Scroll body only').check();
      await page.getByText('Use ' + kind).click();
      const dialog = page.locator('dialog[open]');
      const room = dialog.getByRole('combobox');
      const save = dialog.getByRole('button', { name: 'Save' });
      await expect(dialog).toBeVisible();
      await settle(page);
      expect(await exposed(dialog.getByText('Week 1:'))).toBe(true);
      expect(await exposed(save)).toBe(false);
      await page.mouse.move(640, 350);
      await page.mouse.wheel(0, 1800);
      await expect.poll(() => exposed(save)).toBe(true);
      expect(await exposed(dialog.getByText('Week 24:'))).toBe(true);
      expect(await exposed(dialog.getByRole('heading'))).toBe(bodyOnly);
      if (kind === 'element') expect(await exposed(dialog.getByText('Close schedule'))).toBe(true);
      expect(
        await dialog.evaluate((el) => [
          el.scrollTop > 0,
          el.querySelector('.dialog-body').scrollTop > 0,
          window.scrollY,
        ])
      ).toEqual([!bodyOnly, bodyOnly, 0]);

      await pressAtCenter(page, room);
      await expect(dialog.getByRole('searchbox')).toBeVisible();
      await settle(page);
      await pressAtCenter(page, dialog.getByRole('button', { name: 'Room 2', exact: true }));
      await expect(room).toHaveValue('Room 2');
      await pressAtCenter(page, save);
      await expect(dialog).toHaveCount(0);
      await expect(page.locator('output')).toHaveText('Saved room: 2');
    });

    test('keyboard reaches the end at reduced height: ' + mode, async ({ page }) => {
      await page.setViewportSize({ width: 644, height: 360 });
      if (bodyOnly) await page.getByLabel('Scroll body only').check();
      await page.getByText('Use ' + kind).click();
      const dialog = page.locator('dialog[open]');
      const room = dialog.getByRole('combobox');
      const save = dialog.getByRole('button', { name: 'Save' });
      await expect(dialog).toBeVisible();
      await settle(page);
      for (const week of [1, 2, 3]) expect(await exposed(dialog.getByText('Week ' + week + ':'))).toBe(true);
      await page.keyboard.press('Tab');
      // Firefox includes the native scrolling region in its tab order.
      if (bodyOnly && (await dialog.locator('.dialog-body:focus').count())) await page.keyboard.press('Tab');
      await expect(room).toBeFocused();
      await expect.poll(() => exposed(room)).toBe(true);
      await page.keyboard.press('ArrowDown');
      await settle(page);
      await page.keyboard.press('End');
      const last = dialog.getByRole('button', { name: 'Room 12' });
      await expect(last).toBeFocused();
      await expect.poll(() => exposed(last)).toBe(true);
      await page.keyboard.press('Enter');
      await expect(room).toHaveValue('Room 12');
      await page.keyboard.press('Tab');
      await expect(save).toBeFocused();
      await expect.poll(() => exposed(save)).toBe(true);
      await page.keyboard.press('Enter');
      await expect(dialog).toHaveCount(0);
      await expect(page.locator('output')).toHaveText('Saved room: 12');
    });

    test('short menu can extend beyond the surface: ' + mode, async ({ page }) => {
      await page.setViewportSize({ width: 644, height: 414 });
      await page.getByLabel('Full schedule').uncheck();
      if (bodyOnly) await page.getByLabel('Scroll body only').check();
      await page.getByText('Use ' + kind).click();
      const dialog = page.locator('dialog[open]');
      await expect(dialog).toBeVisible();
      await settle(page);
      const room = dialog.getByRole('combobox');
      await pressAtCenter(page, room);
      await expect(dialog.getByRole('searchbox')).toBeVisible();
      await settle(page);
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('End');
      const last = dialog.getByRole('button', { name: 'Room 12' });
      await expect(last).toBeFocused();
      await expect.poll(() => exposed(last)).toBe(true);
      const row = await last.boundingBox();
      const surface = await dialog.boundingBox();
      expect(row.y + row.height).toBeGreaterThan(surface.y + surface.height);
      await pressAtCenter(page, last);
      await expect(room).toHaveValue('Room 12');
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
    });
  }
}
