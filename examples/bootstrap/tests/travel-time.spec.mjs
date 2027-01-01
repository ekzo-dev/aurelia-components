import { expect, test } from '@playwright/test';

test.use({ locale: 'en-US' });

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.goto('/travel-time.html');
  await page.getByRole('button', { name: 'Save' }).waitFor();
});

const code = (page) => page.getByLabel('Code');
const save = (page) => page.getByRole('button', { name: 'Save', exact: true });
const delay = (page) => page.locator('[name=delay]');
const load = (page, text) => page.getByRole('button', { name: 'Load ' + text, exact: true }).click();

async function paste(unit, value) {
  await unit.focus();
  await unit.evaluate((input, text) => {
    const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: new DataTransfer() });
    event.clipboardData.setData('text/plain', text);
    input.dispatchEvent(event);
  }, value);
}

async function expectSaved(page, value, name = 'OK') {
  await save(page).click();
  await expect(page.locator('output')).toHaveText(`Saved ${name}: ${value}`);
  const native = await page.locator('form').evaluate((form) => new FormData(form).getAll('delay'));
  expect(native).toEqual([value]);
}

test('restoring and saving untouched durations never drops weeks or fractional seconds', async ({ page }) => {
  for (const value of ['P1DT2M', 'PT1.5S', 'PT0.5S', 'P1W', 'P1DT2.000000001S', 'PT0S']) {
    await load(page, value);
    if (value.includes('.') || value.includes('W')) {
      await expect(page.getByRole('textbox', { name: 'Delay' })).toHaveValue(value);
      await expect(page.getByRole('spinbutton')).toHaveCount(0);
    } else {
      await expect(page.getByRole('spinbutton')).toHaveCount(6);
    }
    await expectSaved(page, value);
  }
  await expect(page.getByRole('spinbutton', { name: 'second' })).toHaveValue('0');
});

test('pasting precise ISO text, correcting it, and returning to whole units', async ({ page }) => {
  const minute = page.getByRole('spinbutton', { name: 'minute' });
  await paste(minute, 'P1.5W');
  await expectSaved(page, 'P1DT2M');
  await paste(minute, 'PT1.5S');
  await expect(delay(page)).toBeFocused();
  await expectSaved(page, 'PT1.5S');
  await delay(page).fill('PT');
  await save(page).click();
  await expect(page.locator('output')).toHaveText('Check the highlighted fields.');
  expect(await delay(page).evaluate((input) => input.validity.customError)).toBe(true);
  await delay(page).fill('PT1.125S');
  await expectSaved(page, 'PT1.125S');
  await delay(page).fill('PT4S');
  await expect(delay(page)).toBeFocused();
  await expectSaved(page, 'PT4S');
  await load(page, 'P1DT2M');
  await minute.fill('3');
  await expectSaved(page, 'P1DT3M');
});

async function watchPress(page) {
  await page.evaluate(() => {
    window.trace = [];
    for (const type of ['pointerdown', 'pointerup', 'click', 'submit']) {
      document.addEventListener(type, (event) => window.trace.push([type, event.target.tagName]), true);
    }
  });
}

test('feedback on blur keeps a held press on Save; correction succeeds on the first attempt', async ({ page }) => {
  await code(page).fill('abc');
  await watchPress(page);
  const box = await save(page).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  // Hold through the blur and multiple paints. A one-frame deferral is not enough.
  await page.waitForTimeout(300);
  expect((await save(page).boundingBox()).y).toBe(box.y);
  await page.mouse.up();
  expect(await page.evaluate(() => window.trace)).toEqual([
    ['pointerdown', 'BUTTON'],
    ['pointerup', 'BUTTON'],
    ['click', 'BUTTON'],
    ['submit', 'FORM'],
  ]);
  await expect(page.locator('output')).toHaveText('Check the highlighted fields.');
  await expect(page.locator('bs-input .invalid-feedback')).toBeVisible();
  await expect.poll(async () => (await save(page).boundingBox()).y).toBeGreaterThan(box.y);
  await code(page).fill('ABC');
  await expectSaved(page, 'P1DT2M', 'ABC');
  expect(await page.evaluate(() => window.trace.filter(([type]) => type === 'submit').length)).toBe(2);
});

test('dragging off Save never replays a command, and Enter still submits', async ({ page }) => {
  await code(page).fill('abc');
  const box = await save(page).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(2, 2);
  await page.mouse.up();
  await expect(page.locator('bs-input .invalid-feedback')).toBeVisible();
  await expect(page.locator('output')).toBeEmpty();
  await code(page).fill('ABC');
  await code(page).press('Enter');
  await expect(page.locator('output')).toHaveText('Saved ABC: P1DT2M');
});

test('a pending correction can remove wrapped feedback without losing Save in a scrolled pane', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 440 });
  await page.addStyleTag({
    content: `
    form { max-height: 12rem; overflow: auto; }
    bs-input .invalid-feedback { max-width: 13ch; }
  `,
  });
  const field = code(page);
  await field.fill('abc');
  await save(page).click();
  await expect(page.locator('bs-input .invalid-feedback')).toBeVisible();

  // An application validates a draft on input and accepts it on change.
  await field.evaluate((input) => {
    input.addEventListener('input', () => input.setCustomValidity('The corrected code is awaiting review.'), {
      once: true,
      capture: true,
    });
    input.addEventListener('change', () => input.setCustomValidity(''), { once: true });
  });
  await field.fill('ABC');
  await save(page).scrollIntoViewIfNeeded();
  await expect(page.locator('bs-input .invalid-feedback')).toBeVisible();
  expect(await page.locator('form').evaluate((form) => form.scrollTop)).toBeGreaterThan(0);
  await watchPress(page);
  await expectSaved(page, 'P1DT2M', 'ABC');
  await expect(page.locator('bs-input .invalid-feedback')).toBeHidden();
  expect(await page.evaluate(() => window.trace.filter(([type]) => type === 'submit').length)).toBe(1);
});

test('native constraint validation still blocks an invalid form', async ({ page }) => {
  await page.locator('form').evaluate((form) => (form.noValidate = false));
  await code(page).fill('abc');
  await watchPress(page);
  await save(page).click();
  await expect(code(page)).toBeFocused();
  await expect(page.locator('bs-input .invalid-feedback')).toBeVisible();
  expect(await page.evaluate(() => window.trace)).toEqual([
    ['pointerdown', 'BUTTON'],
    ['pointerup', 'BUTTON'],
    ['click', 'BUTTON'],
  ]);
  await code(page).fill('ABC');
  await expectSaved(page, 'P1DT2M', 'ABC');
});

test('an out-of-range edit blocks submission without clearing the last accepted duration', async ({ page }) => {
  const year = page.getByRole('spinbutton', { name: 'year' });
  await year.fill('1');
  await expectSaved(page, 'P1Y1DT2M');
  await year.fill('4294967296');
  await save(page).click();
  await expect(page.locator('output')).toHaveText('Check the highlighted fields.');
  await expect(delay(page)).toHaveValue('P1Y1DT2M');
  await year.fill('2');
  await expectSaved(page, 'P2Y1DT2M');
  await year.fill('');
  await page.getByRole('spinbutton', { name: 'day' }).fill('');
  await page.getByRole('spinbutton', { name: 'minute' }).fill('');
  await expect(delay(page)).toHaveValue('');
  await save(page).click();
  await expect(page.locator('output')).toHaveText('Check the highlighted fields.');
});
