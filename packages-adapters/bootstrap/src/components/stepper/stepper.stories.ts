import { customElement, queueTask } from 'aurelia';

// The ordered list reports progress. Only this form decides when to move.
@customElement({
  name: 'room-booking-example',
  template: `
    <ol class="stepper sm:stepper-horizontal w-100 theme-inverse" aria-label="Room booking">
      <li repeat.for="name of steps" class="stepper-item" active.class="$index <= position"
        aria-current.bind="$index === position ? 'step' : null & attr">
        <span>\${name}<strong if.bind="$index === position" aria-hidden="true"> (current)</strong></span>
      </li>
    </ol>

    <h2 tabindex="-1" ref="heading">Step \${position + 1} of \${steps.length}: \${steps[position]}</h2>
    <form class="d-grid gap-3" data-bs-validate submit.trigger="move(1, $event)">
      <template if.bind="position === 0">
        <bs-input label="Room name (required)" value.bind="room" required invalid-feedback="Enter a room name."></bs-input>
        <bs-checkbox label="Include microphones" checked.bind="includeMics"></bs-checkbox>
      </template>
      <bs-input if.bind="position === 1 && includeMics" type="number" label="Microphones (1–4)"
        value.bind="microphones" min="1" max="4" step="1" required
        invalid-feedback="Enter a whole number from 1 to 4."></bs-input>
      <div if.bind="position === steps.length - 1" class="text-break">
        <p>Room: \${room}</p>
        <p>Microphones: \${includeMics ? microphones : 'None'}</p>
        <p>Preview only. No booking has been made.</p>
      </div>
      <div class="d-flex gap-2">
        <button if.bind="position > 0" type="button" class="btn-outline theme-secondary" click.trigger="move(-1)">Back</button>
        <button if.bind="position < steps.length - 1" type="submit" class="btn-solid theme-inverse">Next</button>
      </div>
    </form>
  `,
})
class BookingExample {
  heading!: HTMLHeadingElement;
  position = 0;
  room = '';
  includeMics = true;
  microphones = '';

  get steps(): string[] {
    return this.includeMics ? ['Room', 'Equipment', 'Review'] : ['Room', 'Review'];
  }

  move(direction: -1 | 1, event?: SubmitEvent): void {
    event?.preventDefault();
    const next = this.position + direction;

    if (next < 0 || next >= this.steps.length) return;
    this.position = next;
    queueTask(() => this.heading.focus());
  }
}

const meta = {
  title: 'Bootstrap / Components / Stepper',
  component: BookingExample,
  argTypes: {
    width: {
      name: 'Available width',
      control: 'inline-radio',
      options: ['280px', '320px', '640px', 'Full'],
      mapping: { Full: '100%' },
    },
  },
};

export default meta;

export const RoomBooking = {
  args: { width: '320px' },
  render: () => ({
    template: '<room-booking-example class="d-block contains-inline" max-width.style="width"></room-booking-example>',
  }),
};
