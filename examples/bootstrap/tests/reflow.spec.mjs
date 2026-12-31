import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
  page.on('pageerror', (error) => {
    throw error;
  });
});

async function settle(page) {
  await page.evaluate(async () => {
    const paint = () => new Promise((resolve) => requestAnimationFrame(resolve));
    await paint();
    await Promise.allSettled(document.getAnimations().map((a) => a.finished));
    await paint();
    await paint();
  });
}

async function open(page, mode) {
  await page.setViewportSize({ width: 644, height: mode === 'short' ? 354 : 414 });
  await page.goto('/choices.html');
  if (mode === 'density')
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '20px';
    });
  await page.getByRole('button', { name: 'Choose room' }).click();
  await settle(page);
  const room = page.getByRole('combobox', { name: 'Room' });
  await room.focus();
  await page.keyboard.press('ArrowDown');
  await settle(page);
  await page.keyboard.press('End');
  if (mode === 'density') {
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowUp');
  }
  await settle(page);
  return room;
}

// Holding the actual node defeats both a lost focus and a same-caption
// replacement. Never let a locator scroll the option into view for the test.
async function exposed(target) {
  await expect
    .poll(() =>
      target.evaluate((row) => {
        if (row !== document.activeElement || !row.isConnected) return false;
        const rect = row.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        return [rect.top + 2, rect.top + rect.height / 2, rect.bottom - 2].every((y) =>
          row.contains(document.elementFromPoint(x, y))
        );
      })
    )
    .toBe(true);
}

for (const mode of ['height', 'short', 'width', 'density']) {
  test('keyboard choice stays exposed through ' + mode, async ({ page }) => {
    const room = await open(page, mode);
    const target = await page.evaluateHandle(() => document.activeElement);
    const expected = mode === 'density' ? 'Bay' : 'South';
    await exposed(target);
    expect(await target.evaluate((el) => el.textContent.trim())).toBe(expected);

    if (mode === 'height') await page.setViewportSize({ width: 644, height: 354 });
    if (mode === 'width') await page.setViewportSize({ width: 320, height: 414 });
    if (mode === 'density')
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '16px';
      });
    await settle(page);
    await exposed(target);
    await expect(room).toHaveValue('');
    await page.keyboard.press('Enter');
    await expect(room).toHaveValue(expected);
    await expect(room).toBeFocused();
    await page.getByLabel('Note').press('Enter');
    await expect(page.getByRole('status')).toHaveText(mode === 'density' ? 'Bay (6)' : 'South (11)');
  });
}

test('a later wheel wins; a new keyboard visit has its own focus and query', async ({ page }) => {
  const room = await open(page, 'height');
  const menu = page.getByRole('dialog', { name: 'Options' });
  const box = await menu.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.75);
  // Engines may limit one wheel action to less than a page.
  const end = await menu.evaluate((el) => el.scrollTop);
  await page.mouse.wheel(0, -600);
  await expect.poll(() => menu.evaluate((el) => el.scrollTop)).toBeLessThan(end);
  await page.mouse.wheel(0, -600);
  await expect.poll(() => menu.evaluate((el) => el.scrollTop)).toBe(0);
  await page.setViewportSize({ width: 644, height: 354 });
  await settle(page);
  expect(await menu.evaluate((el) => el.scrollTop)).toBe(0);
  await page.keyboard.press('Escape');
  await expect(room).toBeFocused();
  await room.click();
  const search = page.getByRole('searchbox');
  await search.fill('South');
  await search.press('Escape');
  await page.keyboard.press('ArrowDown');
  await expect(search).toHaveValue('');
  await expect(page.getByRole('button', { name: 'Harbour' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(room).toHaveValue('Harbour');
});
