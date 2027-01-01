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

test('cached navigation restores the initial panel and toggle state on each attachment', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 640 });
  const tools = page.getByRole('button', { name: 'Toggle tools' });
  const visible = page.getByLabel('Show navigation examples');
  await opener(page).click();
  await tools.click();
  await settle(page);
  await expect(opener(page)).toHaveAttribute('aria-expanded', 'true');
  await expect(tools).toHaveAttribute('aria-expanded', 'false');

  await visible.uncheck();
  await expect(page.locator('#primary, #tools')).toHaveCount(0);
  await visible.check();
  await expect(page.locator('#primary')).toBeHidden();
  await expect(opener(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#tools')).toBeVisible();
  await expect(tools).toHaveAttribute('aria-expanded', 'true');
  await opener(page).press('Enter');
  await expect(opener(page)).toHaveAttribute('aria-expanded', 'true');
  await expect(account(page)).toBeVisible();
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

test('late mounted tabs are keyboard-ready and leave ordinary links alone', async ({ page }) => {
  const details = page.getByRole('button', { name: 'Booking sections' });
  const tab = (name) => page.getByRole('tab', { name });
  await details.click();
  await expect(link(page, 'Calendar')).toHaveAttribute('href', '#calendar');
  await expect(page.getByRole('tablist', { name: 'Booking details' })).toHaveClass(/\bnav-tabs\b/);
  await expect(tab('Summary')).toHaveAttribute('aria-controls', 'summary-panel');
  await expect(tab('Notes')).toHaveAttribute('aria-controls', 'notes-pane');
  await expect(page.getByRole('tabpanel', { name: 'Summary' })).toBeVisible();
  await expect(tab('Guests')).toBeDisabled();
  await expect(tab('Billing')).toBeDisabled();
  await tab('Summary').press('ArrowRight');
  await expect(tab('Notes')).toBeFocused();
  await expect(page.getByRole('tabpanel', { name: 'Notes' })).toBeVisible();
  await page.getByLabel('Read only').uncheck();
  await tab('Billing').click();
  await expect(page.getByRole('tabpanel', { name: 'Billing' })).toBeVisible();
  await details.click();
  await details.click();
  await expect(page.getByRole('tabpanel')).toHaveCount(1);
  await expect(page.getByRole('tabpanel', { name: 'Summary' })).toBeVisible();
  await expect(tab('Summary')).toHaveJSProperty('tabIndex', 0);
});

test('menu bindings respect disabled buttons and follow direction changes through a portal', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Booking actions' });
  const menu = page.locator('body > bs-dropdown-menu');
  await trigger.press('ArrowDown');
  await expect(menu).toHaveAttribute('data-bs-placement', 'bottom-start');
  await expect(page.getByRole('button', { name: 'Add guest' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Clear guests' })).toBeDisabled();
  await expect(page.getByRole('link', { name: 'View booking' })).toBeFocused();
  await page.getByLabel('Read only').uncheck();
  await expect(page.getByRole('button', { name: 'Clear guests' })).toBeEnabled();
  // Cancel an ordinary hide; replacing the menu must still retire this instance.
  await trigger.evaluate((el) =>
    el.addEventListener('hide.bs.menu', (event) => event.preventDefault(), { once: true })
  );
  await page.getByLabel('Open above').check();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toHaveCount(0);
  await trigger.press('ArrowDown');
  await expect(menu).toHaveAttribute('data-bs-placement', 'top-start');
  await expect(page.getByRole('button', { name: 'Add guest' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Guests: 1')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(menu).toHaveCount(0);
});

test('grouped disclosures honor their parent on the first click', async ({ page }) => {
  await page.getByRole('button', { name: 'Arrival', exact: true }).click();
  await settle(page);
  await expect(page.locator('#arrival')).toBeVisible();
  await page.getByRole('button', { name: 'Departure', exact: true }).click();
  await settle(page);
  await expect(page.locator('#departure')).toBeVisible();
  await expect(page.locator('#arrival')).toBeHidden();
});
