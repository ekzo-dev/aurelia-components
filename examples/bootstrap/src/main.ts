import 'bootstrap/dist/css/bootstrap.min.css';
import '@ekzo-dev/bootstrap/styles.css';
import '@ekzo-dev/bootstrap-addons/styles.css';

import { BootstrapConfiguration, type ISelectOption } from '@ekzo-dev/bootstrap';
import { BsSelectDropdown } from '@ekzo-dev/bootstrap-addons/select-dropdown';
import Aurelia, { customElement } from 'aurelia';

import template from './booking.html?raw'; // eslint-disable-line node/no-missing-import -- Vite raw import

@customElement({ name: 'room-booking', template })
class RoomBooking {
  guest = '';
  roomId?: number;
  summary = '';
  readonly rooms: ISelectOption<number | undefined>[] = [
    { value: undefined, text: 'Choose a room' },
    { value: 0, text: 'Garden' },
    { value: 1, text: 'Harbour' },
  ];

  preview(event: SubmitEvent): void {
    event.preventDefault();
    const room = this.rooms.find((option) => option.value === this.roomId);

    if (room?.value !== undefined) {
      this.summary = `${this.guest.trim()}: ${room.text} (ID ${room.value})`;
    }
  }
}

void Aurelia.register(BootstrapConfiguration, BsSelectDropdown).app(RoomBooking).start();
