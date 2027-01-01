import { BrowserPlatform } from '@aurelia/platform-browser';
import { tasksSettled } from '@aurelia/runtime';
import { CustomAttribute } from 'aurelia';
import Collapse from 'bootstrap/js/dist/collapse.js';

import { createFixture, setPlatform } from '@aurelia/testing';

import { BsButton } from '../src/components/button';
import { BsCollapse } from '../src/components/collapse';
import { BsModal } from '../src/components/modal';
import { BsNavLink } from '../src/components/nav';
import { BsNavbar, BsNavbarToggler } from '../src/components/navbar';
import { BsOffcanvas } from '../src/components/offcanvas';
import { BsToast } from '../src/components/toast';
import { BsTooltip } from '../src/components/tooltip';

setPlatform(BrowserPlatform.getOrCreate(window));

const ariaDisabled = 'aria-disabled';
const ariaExpanded = 'aria-expanded';

it('does not recreate plugins or event listeners after detaching starts', async () => {
  let finish!: () => void;
  const stopped = new Promise<void>((resolve) => {
    finish = resolve;
  });
  const fixture = createFixture(
    '<div bs-collapse="horizontal: true"></div><a href="#next" bs-button>Next</a><bs-modal component.ref="modal"></bs-modal>',
    { detaching: () => stopped, modal: undefined as BsModal | undefined },
    [BsCollapse, BsButton, BsModal]
  );

  await fixture.started;
  const panel = fixture.appHost.querySelector('div');

  const link = fixture.appHost.querySelector('a');

  if (!panel || !link) throw new Error('Missing disclosure or action');
  const vm = CustomAttribute.for<BsCollapse>(panel, 'bs-collapse')?.viewModel;
  const button = CustomAttribute.for<BsButton>(link, 'bs-button')?.viewModel;
  const { modal } = fixture.component;

  if (!vm || !button || !modal) throw new Error('Missing component');
  const show = jest.fn((e: Event) => e.preventDefault());

  fixture.appHost.addEventListener('show.bs.dialog', show);
  const stopping = fixture.stop();

  try {
    vm.collapsed = false;
    vm.horizontal = false;
    vm.parent = fixture.appHost;
    expect(panel.matches('.collapse.collapse-horizontal:not(.show)')).toBe(true);
    button.disabled = true;
    button.toggleState = true;
    expect(link.hasAttribute(ariaDisabled)).toBe(false);
    expect(link.hasAttribute('data-bs-toggle')).toBe(false);
    expect(Collapse.getInstance(panel)).toBeNull();
    await modal.show();
    expect(show).not.toHaveBeenCalled();
  } finally {
    finish();
    await stopping;
  }

  expect(panel.matches('.collapse, .collapse-horizontal, .show')).toBe(false);
  await fixture.au.start();
  expect(panel.classList.contains('show')).toBe(true);
  expect(panel.classList.contains('collapse-horizontal')).toBe(false);
  expect(link.getAttribute(ariaDisabled)).toBe('true');
  expect(link.getAttribute('data-bs-toggle')).toBe('button');
  await fixture.stop(true);
});

it.each([true, false])('keeps disabled actions guarded during navbar exit (closed: %s)', async (closed) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  const take = jest.fn((event: Event) => event.preventDefault());
  const fixture = createFixture(
    `<bs-navbar>
       <bs-navbar-toggler target="#panel"></bs-navbar-toggler>
       <div id="panel" bs-collapse.bind="closed">
         <a href="#work" tabindex="0" aria-disabled="false" bs-nav-link="disabled.bind: locked" click.trigger="take($event)">Work</a>
         <button bs-nav-link="disabled.bind: locked" click.trigger="take($event)">Queue</button>
       </div>
     </bs-navbar>`,
    { closed, locked: true, take, detaching: () => held },
    [BsNavbar, BsNavbarToggler, BsCollapse, BsNavLink]
  );

  await fixture.started;
  const panel = fixture.appHost.querySelector<HTMLElement>('#panel');
  const toggle = fixture.appHost.querySelector<HTMLButtonElement>('.navbar-toggler');
  const link = panel?.querySelector('a');
  const action = panel?.querySelector('button');

  if (!panel || !toggle || !link || !action) throw new Error('Missing navbar');
  if (closed) toggle.click();
  await tasksSettled();
  expect(panel.classList.contains('show')).toBe(true);
  const stopping = fixture.stop();

  try {
    expect(panel.isConnected).toBe(true);
    expect(panel.matches('.collapse.navbar-collapse.show')).toBe(true);
    expect(Collapse.getInstance(panel)).toBeNull();
    toggle.click();
    link.click();
    action.click();
    expect(Collapse.getInstance(panel)).toBeNull();
    expect(link.tabIndex).toBe(-1);
    expect(link.getAttribute(ariaDisabled)).toBe('true');
    expect(action.disabled).toBe(true);
    expect(take).not.toHaveBeenCalled();
  } finally {
    release();
    await stopping;
  }

  expect(panel.isConnected).toBe(false);
  expect(link.tabIndex).toBe(0);
  expect(link.getAttribute(ariaDisabled)).toBe('false');
  expect(action.disabled).toBe(false);
  await fixture.au.start();

  try {
    expect(toggle.getAttribute(ariaExpanded)).toBe(String(!closed));
    if (closed) toggle.click();
    expect(panel.classList.contains('show')).toBe(true);
    link.click();
    expect(take).not.toHaveBeenCalled();
    fixture.component.locked = false;
    await tasksSettled();
    link.click();
    expect(take).toHaveBeenCalledTimes(1);
  } finally {
    await fixture.stop(true);
  }
});

it.each([true, false])(
  'keeps the live panel state until removal, then restores its binding (initially open: %s)',
  async (initiallyOpen) => {
    let release!: () => void;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    const fixture = createFixture(
      `<bs-navbar expand="md">
       <bs-navbar-toggler target="#panel"></bs-navbar-toggler>
       <div id="panel" bs-collapse.bind="closed"><a href="#work">Work</a></div>
     </bs-navbar>`,
      { closed: !initiallyOpen, detaching: () => held },
      [BsNavbar, BsNavbarToggler, BsCollapse]
    );

    await fixture.started;
    const panel = fixture.appHost.querySelector<HTMLElement>('#panel');
    const toggle = fixture.appHost.querySelector<HTMLButtonElement>('.navbar-toggler');

    if (!panel || !toggle) throw new Error('Missing navbar');
    // A delegated click changes Bootstrap's live state, not the initial binding.
    toggle.click();
    await tasksSettled();
    const open = panel.classList.contains('show');

    expect(open).not.toBe(initiallyOpen);
    expect(fixture.component.closed).toBe(!initiallyOpen);
    const stopping = fixture.stop();

    try {
      expect(panel.isConnected).toBe(true);
      expect(Collapse.getInstance(panel)).toBeNull();
      toggle.click();
      expect(panel.matches('.collapse.navbar-collapse')).toBe(true);
      expect(panel.classList.contains('show')).toBe(open);
      expect(toggle.getAttribute(ariaExpanded)).toBe(String(open));
      expect(Collapse.getInstance(panel)).toBeNull();
    } finally {
      release();
      await stopping;
    }

    expect(panel.matches('.collapse, .navbar-collapse, .show')).toBe(false);
    await fixture.au.start();

    try {
      expect(fixture.appHost.querySelector('#panel')).toBe(panel);
      expect(panel.classList.contains('show')).toBe(initiallyOpen);
      expect(toggle.getAttribute(ariaExpanded)).toBe(String(initiallyOpen));
      toggle.click();
      expect(panel.classList.contains('show')).toBe(open);
    } finally {
      await fixture.stop(true);
    }
  }
);

it('keeps a failed tooltip show with its caller, not application teardown', async () => {
  const fixture = createFixture('<button bs-tooltip="Hint" style="display:none"></button>', {}, [BsTooltip]);

  await fixture.started;
  const button = fixture.appHost.querySelector('button');
  const tooltip = button && CustomAttribute.for<BsTooltip>(button, 'bs-tooltip')?.viewModel;

  if (!tooltip) throw new Error('Missing tooltip');
  const failedShow = expect(tooltip.show()).rejects.toThrow('visible');

  await fixture.stop(true);
  await failedShow;
});

it.each([false, true])('keeps the dialog bindables separate (drawer first: %s)', async (drawerFirst) => {
  const modal = '<bs-modal component.ref="modal" size="xl" scrollable keyboard.bind="false"></bs-modal>';
  const drawer = '<bs-offcanvas component.ref="drawer" placement="end" scroll></bs-offcanvas>';
  const fixture = createFixture(
    drawerFirst ? drawer + modal : modal + drawer,
    class {
      modal!: BsModal;
      drawer!: BsOffcanvas;
    },
    [BsModal, BsOffcanvas]
  );

  await fixture.started;

  try {
    expect(fixture.component.modal).toMatchObject({ keyboard: false, size: 'xl', scrollable: true });
    expect(fixture.component.drawer).toMatchObject({ keyboard: true, placement: 'end', scroll: true });
  } finally {
    await fixture.stop(true);
  }
});

it('applies new toast options on the next opening without dismissing the current notice', async () => {
  const fixture = createFixture(
    '<bs-toast component.ref="notice">Saved</bs-toast>',
    class {
      notice!: BsToast;
    },
    [BsToast]
  );

  await fixture.started;
  const { notice } = fixture.component;
  const hide = jest.fn();

  fixture.appHost.addEventListener('hide.bs.toast', hide);

  try {
    await notice.show();
    notice.delay = 1;
    notice.autohide = true;
    await tasksSettled();
    expect(notice.isShown()).toBe(true);
    expect(hide).not.toHaveBeenCalled();
    await notice.hide();
    expect(hide).toHaveBeenCalledTimes(1);
    const hidden = new Promise<void>((resolve) =>
      fixture.appHost.addEventListener('hidden.bs.toast', () => resolve(), { once: true })
    );

    await notice.show();
    await hidden;
    expect(notice.isShown()).toBe(false);
  } finally {
    await fixture.stop(true);
  }
});
