import { BrowserPlatform } from '@aurelia/platform-browser';
import { tasksSettled } from '@aurelia/runtime';

import { createFixture, setPlatform } from '@aurelia/testing';

import { BsAccordion, BsAccordionItem } from '../src/components/accordion';
import { BsBreadcrumb, BsBreadcrumbItem } from '../src/components/breadcrumb';
import { BsListGroup, BsListGroupItem } from '../src/components/list-group';
import { BsPlaceholder } from '../src/components/placeholder';
import { BsProgress } from '../src/components/progress';
import { BsTable } from '../src/content/table';
import { BootstrapOptions } from '../src/fields';
import { BsIcon } from '../src/icon';

// In the browser build Vite supplies a URL, not the sprite's XML.
jest.mock('bootstrap-icons/bootstrap-icons.svg', () => '/assets/default.svg');

setPlatform(BrowserPlatform.getOrCreate(window));

const fixtures: Array<{ stop(dispose?: boolean): void | Promise<void> }> = [];

function find(root: Element, selector: string): HTMLElement {
  const match = root.querySelector<HTMLElement>(selector);

  if (!match) throw new Error(`Missing ${selector} inside ${root.localName}`);

  return match;
}

async function mount(template: string, model: object) {
  const fixture = createFixture(template, model, [
    BootstrapOptions.customize({ iconsSpritePath: '/images/icons.svg' }),
    BsAccordion,
    BsAccordionItem,
    BsBreadcrumb,
    BsBreadcrumbItem,
    BsIcon,
    BsListGroup,
    BsListGroupItem,
    BsPlaceholder,
    BsProgress,
    BsTable,
  ]);

  fixtures.push(fixture);
  await fixture.started;
  await tasksSettled();

  return fixture.appHost;
}

afterEach(async () => {
  await Promise.all(fixtures.splice(0).map((fixture) => fixture.stop(true)));
});

it('keeps the namespaced sprite reference when an icon changes or returns from cache', async () => {
  const model = { name: 'x', visible: true };
  const root = await mount('<bs-icon if.bind="visible" name.bind="name"></bs-icon>', model);
  const xlink = 'http://www.w3.org/1999/xlink';
  const use = find(root, 'use');

  expect(use.getAttribute('xlink:href')).toBe('/images/icons.svg#x');
  model.name = 'list';
  await tasksSettled();
  expect(use.getAttributeNS(xlink, 'href')).toBe('/images/icons.svg#list');
  model.visible = false;
  await tasksSettled();
  expect(root.querySelector('use')).toBeNull();
  model.name = 'check';
  model.visible = true;
  await tasksSettled();
  expect(find(root, 'use').getAttributeNS(xlink, 'href')).toBe('/images/icons.svg#check');
});

it('keeps expanded items when leaving always-open mode until another item opens', async () => {
  const model = { independent: true, rows: [{ closed: false }, { closed: true }, { closed: true }] };
  const root = await mount(
    `<bs-accordion always-open.bind="independent">
       <bs-accordion-item repeat.for="row of rows" collapsed.bind="row.closed"></bs-accordion-item>
     </bs-accordion>`,
    model
  );
  const [, second, third] = root.querySelectorAll('button');
  const states = () => model.rows.map((row) => row.closed);

  second.click();
  await tasksSettled();
  expect(states()).toEqual([false, false, true]);
  model.independent = false;
  await tasksSettled();
  expect(states()).toEqual([false, false, true]);
  third.click();
  await tasksSettled();
  expect(states()).toEqual([true, true, false]);
});

it('keeps projected breadcrumb links and updates the divider and current page', async () => {
  const model = { divider: '/', current: true };
  const root = await mount(
    `<bs-breadcrumb divider.bind="divider">
       <bs-breadcrumb-item><a href="/home">Home</a></bs-breadcrumb-item>
       <bs-breadcrumb-item active.bind="current">Inbox</bs-breadcrumb-item>
     </bs-breadcrumb>`,
    model
  );
  const list = find(root, '.breadcrumb');
  const current = find(list, '[aria-current="page"]');

  expect(list.querySelector('a.breadcrumb-link')?.getAttribute('href')).toBe('/home');
  expect(current.querySelector('.breadcrumb-link.active')?.textContent).toBe('Inbox');
  expect(current.querySelector('.breadcrumb-divider')?.textContent).toBe('/');

  model.divider = '<svg xmlns="http://www.w3.org/2000/svg"><path fill="#fff"/></svg>';
  model.current = false;
  await tasksSettled();
  expect(list.style.getPropertyValue('--bs-breadcrumb-divider-icon')).toContain('%23fff');
  expect(current.querySelector('.breadcrumb-divider:empty')).not.toBeNull();
  expect(list.querySelector('[aria-current], .active')).toBeNull();

  model.divider = '';
  await tasksSettled();
  expect(list.querySelector('.breadcrumb-divider')).toBeNull();
  expect(list.style.getPropertyValue('--bs-breadcrumb-divider-icon')).toBe('');
});

it('updates list layout without overriding native or re-enabled buttons', async () => {
  const model = { horizontal: 'xxl', locked: true };
  const root = await mount(
    `<div bs-list-group="horizontal.bind: horizontal; numbered.bind: locked; flush.bind: !locked">
       <button bs-list-group-item disabled></button>
       <button bs-list-group-item="disabled.bind: locked; action: true"></button>
     </div>`,
    model
  );
  const list = find(root, '.list-group');
  const [native, item] = Array.from(list.querySelectorAll('button'));

  expect(list.classList.contains('2xl:list-group-horizontal')).toBe(true);
  expect(item.disabled).toBe(true);
  model.horizontal = 'always';
  model.locked = false;
  await tasksSettled();
  expect(native.disabled).toBe(true);
  expect(item.matches(':disabled, .disabled')).toBe(false);
  expect(list.matches('.list-group-horizontal.list-group-flush')).toBe(true);
  expect(list.classList.contains('2xl:list-group-horizontal')).toBe(false);
  expect(list.classList.contains('list-group-numbered')).toBe(false);
});

it('releases placeholder animations only after the last sibling, leaving authored classes alone', async () => {
  const model = { first: 'wave', second: true };
  const root = await mount(
    `<div class="placeholder-glow">
       <span bs-placeholder.bind="first"></span>
       <span if.bind="second" bs-placeholder="wave"></span>
     </div>`,
    model
  );
  const parent = find(root, 'div');

  model.first = 'glow';
  await tasksSettled();
  expect(parent.classList.contains('placeholder-wave')).toBe(true);
  model.second = false;
  model.first = '';
  await tasksSettled();
  expect(parent.className).toBe('placeholder-glow');
});

it('reports the same bounded progress on the named host as it paints', async () => {
  const model = { percent: 40 };
  const root = await mount('<bs-progress aria-label="Upload" value.bind="percent" animated></bs-progress>', model);
  const progress = find(root, '[role="progressbar"][aria-label="Upload"]');
  const bar = find(progress, '.progress-bar-striped.progress-bar-animated');

  expect(progress.getAttribute('aria-valuenow')).toBe('40');
  expect(bar.style.width).toBe('40%');
  model.percent = 110;
  await tasksSettled();
  expect(progress.getAttribute('aria-valuenow')).toBe('100');
  expect(bar.style.width).toBe('100%');
});

it('styles a late projected table without taking ownership of its existing classes', async () => {
  const model = { visible: false, variant: 'success', responsive: '' };
  const root = await mount(
    `<bs-table variant.bind="variant" responsive.bind="responsive" striped-columns>
       <table if.bind="visible" class="table-hover"></table>
     </bs-table>`,
    model
  );
  const host = find(root, 'bs-table');

  expect(host.classList.contains('table-responsive')).toBe(false);
  model.visible = true;
  await tasksSettled();
  const table = find(host, 'table');

  expect(table.matches('.table.table-striped-columns.table-hover.theme-success')).toBe(true);

  model.variant = 'danger';
  model.responsive = 'always';
  await tasksSettled();
  expect(host.classList.contains('table-responsive')).toBe(true);
  expect(table.classList.contains('theme-success')).toBe(false);
  expect(table.classList.contains('theme-danger')).toBe(true);
  model.visible = false;
  await tasksSettled();
  expect(table.className).toBe('table-hover');
});
