import { expect, test } from '@playwright/test';

const button = (page, name) => page.getByRole('button', { name, exact: true });

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort()
  );
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.goto('/actions.html');
});

test('a late toggle advertises its state and respects a native disabled binding', async ({ page }) => {
  const pin = button(page, 'Pin');
  await button(page, 'Tools').click();
  await expect(pin).toHaveAttribute('aria-pressed', 'false');
  await pin.press('Space');
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  await expect(pin).toHaveClass(/\bactive\b/);
  await button(page, 'Lock').click();
  await expect(pin).toBeDisabled();
  const close = button(page, 'Close tools');
  await expect(close).not.toHaveClass(/fg-white/);
  await close.click();
  await button(page, 'Tools').click();
  await expect(pin).toBeDisabled();
  await expect(pin).toHaveAttribute('aria-pressed', 'false');
  await button(page, 'Unlock').click();
  await expect(pin).toBeEnabled();
});

test('a disabled link cannot be activated and regains its original tab stop', async ({ page }) => {
  const link = page.getByRole('link', { name: 'View album' });
  await button(page, 'Tools').click();
  await button(page, 'Lock').click();
  await expect(link).toHaveAttribute('aria-disabled', 'true');
  await expect(link).toHaveAttribute('tabindex', '-1');
  await button(page, 'Tools').focus();
  await page.keyboard.press('Tab');
  await expect(button(page, 'Unlock')).toBeFocused();
  await link.focus();
  await page.keyboard.press('Enter');
  await link.evaluate((a) => a.click());
  await expect(page).not.toHaveURL(/#album$/);
  await button(page, 'Unlock').click();
  await expect(link).toHaveAttribute('tabindex', '0');
  await expect(link).toHaveAttribute('aria-disabled', 'false');
  await link.press('Enter');
  await expect(page).toHaveURL(/#album$/);
});

test('pagination emits one host click per action, none when disabled, without submitting', async ({ page }) => {
  const previous = button(page, 'Previous album');
  const output = page.locator('output');
  await expect(previous).toBeDisabled();
  const box = await previous.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await previous.evaluate((el) => el.parentElement.click());
  await expect(output).toHaveText('Album 1 · 0 visits · 0 submits');
  await page.getByRole('link', { name: 'View album' }).focus();
  await page.keyboard.press('Tab');
  await expect(button(page, '1')).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(button(page, '2')).toHaveAttribute('aria-current', 'page');
  await expect(output).toHaveText('Album 2 · 1 visits · 0 submits');
  await previous.click();
  await expect(output).toHaveText('Album 1 · 2 visits · 0 submits');
});

test('lazy panels retain edits and a header switch during expansion wins', async ({ page }) => {
  const details = button(page, 'Details');
  const credits = button(page, 'Credits');
  const title = page.getByLabel('Title');
  await expect(title).toHaveCount(0);
  await expect(details.locator('svg.accordion-icon path')).toBeVisible();
  await details.click();
  const panel = page.locator('.accordion-collapse').first();
  await expect(panel).toHaveClass(/\bshow\b/);
  await expect(details).toHaveAttribute('aria-controls', await panel.getAttribute('id'));
  await title.fill('North');
  await details.click();
  await expect(panel).toBeHidden();

  // Reverse once the second disclosure is opening, before Bootstrap completes its transition.
  const second = page.locator('.accordion-collapse').last();
  await second.evaluate((panel) => {
    const first = panel.closest('bs-accordion').querySelector('.accordion-header');
    panel.addEventListener('show.bs.collapse', () => queueMicrotask(() => first.click()), { once: true });
  });
  await credits.click();
  await expect(details).toHaveAttribute('aria-expanded', 'true');
  await expect(credits).toHaveAttribute('aria-expanded', 'false');
  await expect(second).not.toHaveClass(/\bshow\b/);
  await expect(second).toBeHidden();
  await expect(title).toBeVisible();
  await expect(title).toHaveValue('North');
});

test('slide veto, keyboard and later photos agree on the active page and end controls', async ({ page }) => {
  const gallery = page.getByRole('region', { name: 'Gallery' });
  const next = button(page, 'Next');
  const previous = button(page, 'Previous');
  const current = gallery.locator('.carousel-indicators .active[aria-current="true"]');
  await expect(previous).toBeDisabled();
  await gallery.evaluate((el) => {
    el.addEventListener('slide.bs.carousel', (event) => event.preventDefault(), { once: true });
  });
  await next.click();
  await expect(current).toHaveAccessibleName('Slide 1');
  await expect(gallery.locator('.carousel-item.active')).toHaveText('Cliff');
  await next.press('ArrowRight');
  await expect(current).toHaveAccessibleName('Slide 2');
  await expect(next).toBeDisabled();
  await page.getByLabel('Extra photo').check();
  await expect(next).toBeEnabled();
  await button(page, 'Slide 3').click();
  await expect(gallery.locator('.carousel-item.active')).toHaveText('Pier');
  await expect(current).toHaveAccessibleName('Slide 3');
  await expect(next).toBeDisabled();
  await page.getByLabel('Loop').check();
  await expect(next).toBeEnabled();
});

test('manual carousel navigation stops autoplay until explicitly restarted', async ({ page }) => {
  await page.getByLabel('Autoplay').check();
  await expect(button(page, 'Pause')).toBeVisible();
  await button(page, 'Next').click();
  await expect(button(page, 'Play')).toBeVisible();
  await page.getByLabel('Loop').check();
  await expect(button(page, 'Play')).toBeVisible();
  await button(page, 'Play').click();
  await expect(button(page, 'Pause')).toBeVisible();
});

test('timer commands work alone and stay in sync with autoplay controls', async ({ page }) => {
  const gallery = page.getByRole('region', { name: 'Gallery' });
  const start = button(page, 'Start timer');
  const stop = button(page, 'Stop timer');
  const playing = /\bcarousel-playing\b/;
  await start.click();
  await expect(gallery).toHaveClass(playing);
  await stop.click();
  await expect(gallery).not.toHaveClass(playing);

  await page.getByLabel('Autoplay').check();
  await stop.click();
  await expect(button(page, 'Play')).toBeVisible();
  await page.getByLabel('Loop').check();
  await expect(gallery).not.toHaveClass(playing);
  await start.click();
  await expect(button(page, 'Pause')).toBeVisible();
  await button(page, 'Pause').click();
  await start.click();
  await expect(button(page, 'Pause')).toBeVisible();
  await expect(gallery).toHaveClass(playing);
});
