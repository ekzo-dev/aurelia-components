import { expect, test } from '@playwright/test';

const widths = [360, 640, 767, 768, 980, 1280];
const nav = (page) => page.getByRole('navigation', { name: 'Main' });
const opener = (page) => nav(page).getByRole('button', { name: 'Toggle navigation' });
const account = (page) => nav(page).getByRole('button', { name: 'My account' });
const link = (page, name) => nav(page).getByRole('link', { name, exact: true });

async function settle(page) {
  await page.evaluate(async () => {
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await Promise.allSettled(document.getAnimations().map((animation) => animation.finished));
  });
}

async function usable(locator) {
  await expect(locator).toBeVisible();
  await expect
    .poll(() =>
      locator.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        const x = rect.x + rect.width / 2;
        const y = rect.y + rect.height / 2;
        return (
          rect.width > 0 &&
          rect.height > 0 &&
          rect.left >= 0 &&
          rect.right <= innerWidth &&
          el.contains(document.elementFromPoint(x, y))
        );
      })
    )
    .toBe(true);
}

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.goto('/navigation.html');
  await expect(link(page, 'Harbour desk')).toBeVisible();
});

test('one Collapse owns the compact choice through closed and open resizes', async ({ page }) => {
  const panel = page.locator('#primary');
  const toggle = nav(page).locator('bs-navbar-toggler button');
  const resize = async (width) => {
    await page.setViewportSize({ width, height: 640 });
    await settle(page);
  };
  await panel.evaluate((el) => {
    for (const type of ['show', 'hide', 'shown', 'hidden']) {
      el.addEventListener(type + '.bs.collapse', () => {
        el.dataset.events = (el.dataset.events || '') + type + ' ';
      });
    }
  });
  const details = page.getByRole('button', { name: 'Details' });
  await expect(page.locator('#details')).toBeHidden();
  await details.click();
  await settle(page);
  for (const width of widths) {
    await resize(width);
    if (width < 768) {
      await usable(opener(page));
      await expect(toggle).toHaveAttribute('aria-controls', 'primary');
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(panel).toBeHidden();
    } else {
      await expect(toggle).toBeHidden();
      await expect(nav(page).locator('bs-navbar-toggler')).toHaveCSS('display', 'contents');
      await expect(toggle).not.toBeInViewport();
      await usable(account(page));
      await usable(link(page, 'Calendar'));
    }
    await expect(page.locator('#details')).toBeVisible();
  }
  await resize(640);
  await expect(panel).toBeHidden();
  await opener(page).press('Enter');
  await settle(page);
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await usable(account(page));
  await resize(980);
  await usable(account(page));
  await resize(767);
  await usable(account(page));
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await opener(page).press('Space');
  await settle(page);
  await expect(panel).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(panel).toHaveAttribute('data-events', 'show shown hide hidden ');
  await expect(page.locator('#details')).toBeVisible();
  await details.click();
  await settle(page);
  await expect(page.locator('#details')).toBeHidden();
});

for (const width of widths) {
  test('projected links and account remain operable at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await settle(page);
    if (width < 768) {
      await expect(page.locator('#primary')).toBeHidden();
      await opener(page).click();
      await settle(page);
    } else {
      await expect(nav(page).locator('bs-navbar-toggler button')).toBeHidden();
    }
    for (const name of ['Harbour desk', 'Work', 'Calendar', 'Bookings', 'People', 'Requests', 'Reports']) {
      await usable(link(page, name));
    }
    await usable(account(page));
    await link(page, 'Bookings').click();
    await expect(page).toHaveURL(/#bookings$/);
    await link(page, 'Work').press('Enter');
    await usable(link(page, 'Arrivals'));
    await link(page, 'Work').press('ArrowDown');
    await expect(link(page, 'Arrivals')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(link(page, 'Work')).toBeFocused();
    await link(page, 'Reports').click();
    await usable(link(page, 'This year'));
    await link(page, 'This year').click();
    await expect(page).toHaveURL(/#year$/);
    await account(page).click();
    await usable(link(page, 'Profile'));
    await expect(nav(page).locator('.menu.show')).toHaveCount(1);
    await link(page, 'Profile').click();
    await expect(page).toHaveURL(/#profile$/);
    await expect(nav(page).locator('.menu.show')).toHaveCount(0);
    await expect(page.locator('#primary')).toBeVisible();
  });
}

test('the allocated container, not the viewport, chooses expansion including xxl', async ({ page }) => {
  await page.setViewportSize({ width: 1800, height: 760 });
  const region = page.getByRole('navigation', { name: 'Tools' });
  const toggle = region.getByRole('button', { name: 'Toggle tools' });
  const width = async (size) => {
    await region.evaluate((el, px) => {
      el.style.width = px + 'px';
    }, size);
    await settle(page);
  };
  await width(640);
  await expect(toggle).toHaveAttribute('aria-controls', 'tools');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await toggle.click();
  await settle(page);
  for (const [name, min] of [
    ['sm', 576],
    ['md', 768],
    ['lg', 1024],
    ['xl', 1280],
    ['xxl', 1536],
  ]) {
    await page.getByLabel('Expand tools at').selectOption(name);
    await width(min - 1);
    await expect(toggle).toBeVisible();
    await expect(page.locator('#tools')).toBeHidden();
    await width(min);
    await expect(toggle).toBeHidden();
    await expect(page.locator('#tools')).toBeVisible();
  }
  await width(320);
  await page.getByLabel('Expand tools at').selectOption('always');
  await expect(toggle).toBeHidden();
  await expect(page.locator('#tools')).toBeVisible();
  await page.getByLabel('Expand tools at').selectOption({ label: 'Never' });
  await expect(toggle).toBeVisible();
  await expect(page.locator('#tools')).toBeHidden();
});

test('short compact navigation can be traversed without a pointer', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 320 });
  await link(page, 'Harbour desk').focus();
  await page.keyboard.press('Tab');
  await expect(opener(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await settle(page);
  for (const name of ['Work', 'Calendar', 'Bookings', 'People', 'Requests', 'Reports']) {
    await page.keyboard.press('Tab');
    // A scrollable panel itself can participate in native tab order. Only
    // allow that stop at the entrance and only for an overflowing region.
    if (name === 'Work' && (await page.locator('#primary').evaluate((el) => el === document.activeElement))) {
      expect(await page.locator('#primary').evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
      await page.keyboard.press('Tab');
    }
    await expect(link(page, name)).toBeFocused();
    await usable(link(page, name));
  }
  await page.keyboard.press('Tab');
  await expect(account(page)).toBeFocused();
  await usable(account(page));
  await page.keyboard.press('ArrowDown');
  await expect(link(page, 'Profile')).toBeFocused();
  await usable(link(page, 'Profile'));
  await page.keyboard.press('Escape');
  await expect(account(page)).toBeFocused();
  await opener(page).press('Space');
  await settle(page);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Details' })).toBeFocused();
});
