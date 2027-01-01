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
  template: `<bs-navbar if.bind="showNavigation" expand="md" role="navigation" aria-label="Main">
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
    <div class="form-field">
      <label for="threshold">Expand tools at</label>
      <select id="threshold" class="form-control" value.bind="threshold">
        <option value="">Never</option>
        <option repeat.for="size of sizes" value.bind="size">\${size}</option>
      </select>
    </div>
    <bs-navbar if.bind="showNavigation" expand.bind="threshold" role="navigation" aria-label="Tools">
      <bs-navbar-toggler label="Toggle tools" target="#tools"></bs-navbar-toggler>
      <div bs-collapse.bind="false" id="tools"><a href="#help">Help</a></div>
    </bs-navbar>
    <label class="form-field"><input type="checkbox" class="check" checked.bind="showNavigation"> Show navigation examples</label>

    <h2 class="mt-4" id="booking">Bookings</h2>
    <label class="form-field"><input type="checkbox" class="check" checked.bind="locked"> Read only</label>
    <label class="form-field"><input type="checkbox" class="check" checked.bind="above"> Open above</label>
    <div bs-dropdown="direction.bind: above ? 'up' : 'down'" class="my-2">
      <button type="button" bs-button bs-dropdown-toggle>Booking actions</button>
      <bs-dropdown-menu container.bind="true" auto-close="false">
        <button type="button" bs-dropdown-item disabled.bind="locked" click.trigger="guests = guests + 1">Add guest</button>
        <button type="button" bs-dropdown-item="disabled.bind: locked" click.trigger="guests = 0">Clear guests</button>
        <a bs-dropdown-item href="#booking">View booking</a>
      </bs-dropdown-menu>
      <output>Guests: \${guests}</output>
    </div>
    <button type="button" bs-button="outline-primary" click.trigger="showTabs = !showTabs">Booking sections</button>
    <section if.bind="showTabs">
      <div bs-nav="tabs" aria-label="Booking details">
        <button type="button" bs-nav-link="active: true" id="summary">Summary</button>
        <button type="button" bs-nav-link disabled.bind="locked" id="guests">Guests</button>
        <button type="button" bs-nav-link="disabled.bind: locked" id="billing">Billing</button>
        <button type="button" bs-nav-link id="notes">Notes</button>
      </div>
      <div bs-tab-content>
        <div bs-tab-pane="summary" id="summary-panel">Booking summary</div>
        <div bs-tab-pane="guests">Guest list</div>
        <div bs-tab-pane="billing">Invoice</div>
        <div bs-tab-pane="notes">Arrival notes</div>
      </div>
    </section>

    <div id="guides" class="mt-4">
      <button type="button" bs-button data-bs-toggle="collapse" data-bs-target="#arrival"
        aria-controls="arrival" aria-expanded="false">Arrival</button>
      <button type="button" bs-button data-bs-toggle="collapse" data-bs-target="#departure"
        aria-controls="departure" aria-expanded="false">Departure</button>
      <div id="arrival" bs-collapse="parent: #guides">Check in at the desk.</div>
      <div id="departure" bs-collapse="parent: #guides">Return your key.</div>
    </div>
  </main>`,
})
class NavigationExample {
  showNavigation = true;
  threshold = 'md';
  guests = 0;
  locked = true;
  above = false;
  showTabs = false;
  readonly sizes = ['sm', 'md', 'lg', 'xl', 'xxl', 'always'];
}

void Aurelia.register(BootstrapConfiguration).app(NavigationExample).start();
