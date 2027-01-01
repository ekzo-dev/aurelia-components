import { BrowserPlatform } from '@aurelia/platform-browser';
import { tasksSettled } from '@aurelia/runtime';
import { CustomAttribute } from 'aurelia';
import Collapse from 'bootstrap/js/dist/collapse.js';

import { createFixture, setPlatform } from '@aurelia/testing';

import { BsCollapse } from '../src/components/collapse';
import { BsNavLink } from '../src/components/nav';
import { BsNavbar, BsNavbarToggler } from '../src/components/navbar';

setPlatform(BrowserPlatform.getOrCreate(window));

const ariaDisabled = 'aria-disabled';
const ariaExpanded = 'aria-expanded';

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
