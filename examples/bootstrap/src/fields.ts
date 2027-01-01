import 'bootstrap/dist/css/bootstrap.min.css';
import '@ekzo-dev/bootstrap/styles.css';

import { BootstrapConfiguration } from '@ekzo-dev/bootstrap';
import Aurelia, { customElement } from 'aurelia';

import { AdornExample } from './adorn';

@customElement({
  name: 'reservation-fields',
  dependencies: [AdornExample],
  template: `<h1>Reservation</h1>
  <form id="reservation" class="d-grid gap-3" data-bs-validate submit.trigger="false">
    <bs-input label="Guest" name="guest" text="Use the name on the booking." required
      invalid-feedback="Enter your name." floating-label.bind="floating"></bs-input>
    <bs-textarea label="Requests" name="notes" floating-label.bind="floating" text="Optional"></bs-textarea>
    <bs-select label="Room" options.bind="rooms" value.bind="room" floating-label.bind="floating"></bs-select>
    <output>Room: \${room}</output>
    <bs-input label="Party size" type="range" min="1" max="10" value.bind="party"></bs-input>
    <label><input type="checkbox" checked.bind="floating" /> Float labels</label>
    <bs-input-group size.bind="large ? 'lg' : 'sm'">
      <bs-input-group-text>Code</bs-input-group-text>
      <bs-input title="Voucher code"></bs-input>
      <button type="button" class="input-group-btn" bs-button="outline-secondary"
        click.trigger="large = !large">Resize</button>
    </bs-input-group>
    <button type="submit" class="btn-solid theme-primary">Check booking</button>
  </form>
  <form id="checks" class="d-grid gap-3 mt-4" data-bs-validate submit.trigger="false">
    <bs-checkbox label="Notify" reverse inline text="Updates"></bs-checkbox>
    <bs-checkbox label="Share" reverse mode="switch"></bs-checkbox>
    <bs-checkbox label="Reserve" mode="button" required></bs-checkbox>
    <bs-radio-group label="Time" required options.bind="times" checked.bind="time" text="Choose a slot"></bs-radio-group>
    <output>\${time}</output>
    <button type="submit" class="btn-solid theme-primary">Continue</button>
  </form>
  <adorn-example class="d-block mt-4"></adorn-example>
  <h2 class="mt-4">Imported booking</h2>
  <p>The saved slot is the number 0. The available slot codes are strings.</p>
  <button type="button" class="btn-outline theme-secondary" click.trigger="visible = !visible">Toggle details</button>
  <form id="imported" if.bind="visible" class="d-grid gap-3 mt-3" data-bs-validate novalidate submit.trigger="confirm($event)">
    <label><input type="checkbox" checked.bind="strict" /> Match by type</label>
    <bs-radio-group label="Slot" options.bind="slots" checked.bind="slot" matcher.bind="strict ? exact : byText"
      required text="Choose a time"></bs-radio-group>
    <bs-select label="Backup slot" value.bind="backup" options.bind="slots" matcher.bind="strict ? exact : byText" required></bs-select>
    <button class="btn-outline theme-secondary" type="button" click.trigger="backup = slot">Copy saved slot</button>
    <bs-input label="Reference" text="From the invitation"></bs-input>
    <bs-select label="Route" size="3" required options.bind="routes" value.bind="route" text="Choose a route"></bs-select>
    <button type="submit" class="btn-solid theme-primary">Save details</button>
    <output>\${result}</output>
  </form>`,
})
class ReservationFields {
  visible = true;
  strict = false;
  slot: string | number = 0;
  backup: string | number = '1';
  route = 0;
  slots = [
    ['0', 'Morning'],
    ['1', 'Evening'],
  ];
  routes = [
    [0, 'Coast'],
    [1, 'Hill'],
  ];
  result = '';

  floating = false;
  large = false;
  room = 0;
  party = '2';
  time?: number;
  rooms = [
    { value: 0, text: 'Any', group: '' },
    { value: 1, text: 'Courtyard', group: 'Ground floor' },
    { value: 2, text: 'Suite', group: 'Ground floor', disabled: true },
  ];
  times = [
    { value: 0, text: 'Now' },
    { value: 1, text: 'Later' },
    { value: 2, text: 'Full', disabled: true },
  ];

  byText = (a: unknown, b: unknown) => String(a) === String(b);
  exact = (a: unknown, b: unknown) => a === b;

  confirm(event: SubmitEvent): void {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;

    this.result = form.checkValidity() ? `Accepted ${typeof this.slot} ${this.slot}` : 'Check the booking';
  }
}

void Aurelia.register(BootstrapConfiguration).app(ReservationFields).start();
