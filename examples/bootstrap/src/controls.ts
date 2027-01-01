import 'bootstrap/dist/css/bootstrap.min.css';
import '@ekzo-dev/bootstrap/styles.css';
import '@ekzo-dev/bootstrap-addons/styles.css';

import { BootstrapConfiguration, type ISelectOption } from '@ekzo-dev/bootstrap';
import { BsDurationInput, BsSelectDropdown } from '@ekzo-dev/bootstrap-addons';
import Aurelia, { customElement } from 'aurelia';

@customElement({
  name: 'field-sample',
  template: `<h1>Field lifetimes</h1>
    <div class="d-flex flex-wrap gap-2">
      <button type="button" bs-button="outline-primary" click.trigger="load()">Load</button>
      <button type="button" bs-button="outline-secondary" click.trigger="locked = !locked">Lock</button>
      <button type="button" bs-button="outline-secondary" click.trigger="visible = !visible">Toggle fields</button>
    </div>
    <output>\${chosen ? chosen.id : 'none'}</output>
    <section if.bind="visible" class="d-grid gap-3 mb-3">
      <bs-select-dropdown label="Area" value.bind="chosen" options.bind="areas" disabled.bind="locked"
        empty-value.bind="undefined" preserve-missing-selection.bind="true" matcher.bind="sameArea"
        change.trigger="locked = true" floating-label></bs-select-dropdown>
      <bs-select floating-label label="Size" value.bind="size" options.bind="sizes"></bs-select>
      <bs-input type="range" min="0" max="10" label="Volume" value.bind="volume"></bs-input>
      <bs-checkbox label="Projector" checked.bind="projector"></bs-checkbox>
      <form class="d-grid gap-2" submit.trigger="reserve($event)">
        <bs-select-dropdown label="Seats" multiple options.bind="seats" value.bind="selectedSeats"></bs-select-dropdown>
        <button type="submit" bs-button="outline-primary">Reserve seats</button>
        <span role="status">\${reservation}</span>
      </form>
      <bs-accordion>
        <bs-accordion-item header="Timing" lazy>
          <form class="d-grid gap-2" data-bs-validate submit.trigger="$event.preventDefault()">
            <bs-duration-input label="Duration" name="duration" value.bind="duration" floating-label
              text="Include setup time" required disabled.bind="locked"></bs-duration-input>
            <button type="submit" bs-button>Check duration</button>
            <button type="button" bs-button="outline-secondary" click.trigger="duration = 'PT0S'">Set zero</button>
          </form>
        </bs-accordion-item>
      </bs-accordion>
    </section>
    <div bs-dropdown>
      <button type="button" bs-button bs-dropdown-toggle>Actions</button>
      <bs-dropdown-menu align="end">
        <button type="button" bs-dropdown-item click.trigger="drawer.show()">Summary</button>
      </bs-dropdown-menu>
    </div>
    <bs-offcanvas component.ref="drawer" placement="end">
      <span au-slot="title">Summary</span>
      Size: \${size}, projector: \${projector}
    </bs-offcanvas>
    <section class="mt-4">
      <h2>Notifications</h2>
      <div class="d-flex flex-wrap gap-2 mb-2">
        <button type="button" bs-button="outline-secondary" click.trigger="visibleHints = !visibleHints">Toggle notifications</button>
        <button type="button" bs-button="outline-secondary" click.trigger="updated = !updated">Change message</button>
      </div>
      <div if.bind="visibleHints" class="d-flex flex-wrap gap-2 mb-3">
        <button type="button" bs-button="light" bs-tooltip="title.bind: updated ? 'New hint' : 'Hint'; delay: 0">
          Help
        </button>
        <button type="button" bs-button="light" bs-popover="title: Details; placement: bottom; content.bind: updated ? 'New details' : 'More information'">
          Show details
        </button>
        <button type="button" bs-button="light" click.trigger="notice.show()">Show notice</button>
        <div aria-live="polite" aria-atomic="true">
          <bs-toast component.ref="notice" animation.bind="updated" delay="1500" header="Notice">Saved</bs-toast>
        </div>
      </div>
      <bs-alert if.bind="visibleHints" dismissible>
        <h3 class="alert-heading">Reminder</h3>
        <p class="mb-0">Review your booking.</p>
      </bs-alert>
    </section>`,
})
class FieldSample {
  chosen?: { id: number } = { id: 2 };
  areas: ISelectOption[] = [];
  locked = false;
  visible = true;
  visibleHints = true;
  updated = false;
  duration = 'PT2H';
  projector = false;
  readonly seats = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, text: `Seat ${i + 1}`, disabled: i === 1 }));
  selectedSeats: number[] = [];
  reservation = '';
  sizes = [
    [1, 'Small'],
    [2, 'Large'],
  ];
  size = 1;
  volume = '4';

  reserve(event: SubmitEvent): void {
    event.preventDefault();
    this.reservation = this.selectedSeats.length ? 'Reserved: ' + this.selectedSeats.join(', ') : 'Choose a seat';
  }

  sameArea(a?: { id: number }, b?: { id: number }): boolean {
    return a?.id === b?.id;
  }

  load(): void {
    this.areas = [
      { value: undefined, text: '' },
      { value: { id: 1 }, text: 'Garden', group: 'West' },
      { value: { id: 2 }, text: 'Garden', group: 'East' },
    ];
  }
}

void Aurelia.register(BootstrapConfiguration, BsSelectDropdown, BsDurationInput).app(FieldSample).start();
