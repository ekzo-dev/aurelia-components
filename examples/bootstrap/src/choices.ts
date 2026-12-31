import 'bootstrap/dist/css/bootstrap.min.css';
import '@ekzo-dev/bootstrap/styles.css';
import '@ekzo-dev/bootstrap-addons/styles.css';

import { DialogService, IDialogController } from '@aurelia/dialog';
import { BootstrapConfiguration, DialogConfigurationBootstrapModal, type ISelectOption } from '@ekzo-dev/bootstrap';
import { BsSelectDropdown } from '@ekzo-dev/bootstrap-addons/select-dropdown';
import Aurelia, { customElement, resolve } from 'aurelia';

const names = [
  'Harbour',
  'Lake',
  'Summit',
  'River',
  'Garden',
  'Orchard above the main entrance (step-free access)',
  'Bay',
  'Grove',
  'North',
  'Bridge',
  'East',
  'South',
];

@customElement({
  name: 'choose-room',
  template: `<form submit.trigger="confirm($event)" data-bs-validate>
    <bs-select-dropdown label="Room" required options.bind="rooms" value.bind="room" empty-value.bind="undefined"
      preserve-missing-selection.bind="true" invalid-feedback="Choose a room"></bs-select-dropdown>
    <bs-input class="my-3" label="Note" value.bind="note"></bs-input>
    <button type="submit" class="btn-solid theme-primary">Confirm</button>
    <button type="button" class="btn-outline" click.trigger="dialog.cancel()">Cancel</button>
    <div if.bind="decision" class="mt-3" role="group" aria-label="Discard changes?">
      <p>Discard changes?</p>
      <button type="button" class="btn-outline" click.trigger="decide(false)">Keep editing</button>
      <button type="button" class="btn-solid theme-danger" click.trigger="decide(true)">Discard</button>
    </div>
  </form>`,
})
class ChooseRoom {
  readonly dialog = resolve(IDialogController);
  readonly rooms: ISelectOption[] = [{ value: undefined, text: '' }, ...names.map((text, value) => ({ text, value }))];
  room?: number;
  note = '';
  decision?: (discard: boolean) => void;

  confirm(event: SubmitEvent): void {
    event.preventDefault();
    if (this.room !== undefined) void this.dialog.ok({ room: this.room, note: this.note });
  }

  canDeactivate(result: { status: string }): boolean | Promise<boolean> {
    if (result.status !== 'cancel') return true;

    return new Promise((resolve) => {
      this.decision = resolve;
    });
  }

  decide(discard: boolean): void {
    this.decision?.(discard);
    this.decision = undefined;
  }
}

@customElement({
  name: 'booking-desk',
  template: `<h1>Room booking</h1>
    <p role="status">\${booking}</p>
    <button type="button" bs-button click.trigger="open()">Choose room</button>`,
})
class BookingDesk {
  booking = 'No booking';
  private readonly _dialogs = resolve(DialogService);

  async open(): Promise<void> {
    const { dialog, wasCancelled } = await this._dialogs.open({
      component: () => ChooseRoom,
      rejectOnCancel: false,
      options: { title: 'Book a room' },
    });

    if (wasCancelled) return;
    const result = await dialog.closed;

    if (result.status === 'ok') {
      const { room, note } = result.value as { room: number; note: string };

      this.booking = `${names[room]} (${room}) ${note}`;
    }
  }
}

void Aurelia.register(BootstrapConfiguration, DialogConfigurationBootstrapModal, BsSelectDropdown)
  .app(BookingDesk)
  .start();
