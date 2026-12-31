import 'bootstrap/dist/css/bootstrap.min.css';
import '@ekzo-dev/bootstrap/styles.css';

import { BootstrapConfiguration } from '@ekzo-dev/bootstrap';
import Aurelia, { customElement } from 'aurelia';

@customElement({
  name: 'account-menu',
  template: `<template bs-dropdown>
    <button type="button" bs-button="light" bs-dropdown-toggle>My account</button>
    <bs-dropdown-menu align="end">
      <a bs-dropdown-item href="#profile">Profile</a>
      <button bs-dropdown-item type="button" click.trigger="view = 'Preferences'">Preferences</button>
    </bs-dropdown-menu>
    <output>\${view}</output>
  </template>`,
})
class AccountMenu {
  view = '';
}

@customElement({
  name: 'navigation-example',
  dependencies: [AccountMenu],
  template: `<bs-navbar expand="md" role="navigation" aria-label="Main">
    <a bs-navbar-brand href="#home">Harbour desk</a>
    <bs-navbar-toggler target="#primary"></bs-navbar-toggler>
    <div bs-collapse id="primary">
      <ul bs-navbar-nav class="me-auto">
        <li bs-nav-item bs-dropdown>
          <a bs-nav-link bs-dropdown-toggle href="#">Work</a>
          <bs-dropdown-menu>
            <a bs-dropdown-item href="#arrivals">Arrivals</a>
            <a bs-dropdown-item href="#departures">Departures</a>
          </bs-dropdown-menu>
        </li>
        <li bs-nav-item><a bs-nav-link href="#calendar">Calendar</a></li>
        <li bs-nav-item><a bs-nav-link href="#bookings">Bookings</a></li>
        <li bs-nav-item><a bs-nav-link href="#people">People</a></li>
        <li bs-nav-item><a bs-nav-link href="#requests">Requests</a></li>
        <li bs-nav-item bs-dropdown>
          <a bs-nav-link bs-dropdown-toggle href="#">Reports</a>
          <bs-dropdown-menu>
            <a bs-dropdown-item href="#week">This week</a>
            <a bs-dropdown-item href="#year">This year</a>
          </bs-dropdown-menu>
        </li>
      </ul>
      <account-menu></account-menu>
    </div>
  </bs-navbar>

  <main class="container py-4">
    <button type="button" class="btn-outline" data-bs-toggle="collapse" data-bs-target="#details"
      aria-controls="details" aria-expanded="false">Details</button>
    <div bs-collapse id="details"><div>Independent disclosure</div></div>
    <h2 class="mt-4">Embedded navigation</h2>
    <label>Expand tools at
      <select class="form-control" value.bind="threshold">
        <option value="">Never</option>
        <option repeat.for="size of sizes" value.bind="size">\${size}</option>
      </select>
    </label>
    <bs-navbar expand.bind="threshold" role="navigation" aria-label="Tools">
      <bs-navbar-toggler label="Toggle tools" target="#tools"></bs-navbar-toggler>
      <div bs-collapse.bind="false" id="tools"><a href="#help">Help</a></div>
    </bs-navbar>
  </main>`,
})
class NavigationExample {
  threshold = 'md';
  readonly sizes = ['sm', 'md', 'lg', 'xl', 'xxl', 'always'];
}

void Aurelia.register(BootstrapConfiguration).app(NavigationExample).start();
