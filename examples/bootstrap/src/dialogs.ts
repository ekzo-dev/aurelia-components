import 'bootstrap/dist/css/bootstrap.min.css';
import '@ekzo-dev/bootstrap/styles.css';
import '@ekzo-dev/bootstrap-addons/styles.css';

import { DialogService, IDialogController } from '@aurelia/dialog';
import {
  BootstrapConfiguration,
  type BsModal,
  type BsOffcanvas,
  DialogConfigurationBootstrapModal,
  type DialogOptionsBootstrapOffcanvas,
  DialogRendererBootstrapOffcanvas,
} from '@ekzo-dev/bootstrap';
import { BsSelectDropdown } from '@ekzo-dev/bootstrap-addons/select-dropdown';
import Aurelia, { bindable, customElement, resolve } from 'aurelia';

const drawer = {
  renderer: DialogRendererBootstrapOffcanvas,
  options: {
    title: 'Workshop',
    placement: 'end',
    backdrop: 'static',
    // Old settings may include a breakpoint. Only a bs-offcanvas element can become inline.
    responsive: 'md',
  } satisfies DialogOptionsBootstrapOffcanvas,
};

@customElement({
  name: 'workshop-plan',
  template: `<ol if.bind="full">
      <li repeat.for="week of 24" class="py-2">Week \${week + 1}: \${topics[week % topics.length]}</li>
    </ol>
    <bs-select-dropdown label="Room" options.bind="rooms" value.bind="room"></bs-select-dropdown>`,
})
class WorkshopPlan {
  @bindable full = true;
  readonly topics = ['Sketching', 'Printmaking', 'Painting', 'Open studio'];
  readonly rooms = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, text: `Room ${i + 1}` }));
  room = 1;
}

@customElement({
  name: 'schedule-review',
  template: `<workshop-plan full.bind="full" component.ref="plan"></workshop-plan>
    <button type="button" class="mt-3" bs-button click.trigger="dialog.ok(plan.room)">Save</button>`,
})
class ScheduleReview {
  readonly dialog = resolve(IDialogController);
  full = true;

  activate(full: boolean): void {
    this.full = full;
  }
}

@customElement({
  name: 'workshop-desk',
  template: `<h1>Workshop schedule</h1>
    <label><input type="checkbox" checked.bind="full"> Full schedule</label>
    <label><input type="checkbox" checked.bind="bodyOnly"> Scroll body only</label>
    <label><input type="checkbox" checked.bind="disableEscape"> Disable Escape on elements</label>
    <p>
      <button type="button" bs-button click.trigger="open()">Use renderer</button>
      <button type="button" bs-button click.trigger="modal.show()">Use element</button>
      <button type="button" bs-button click.trigger="open(true)">Use drawer</button>
    </p>
    <output>Saved room: \${saved}</output>
    <button type="button" bs-button="outline-secondary" click.trigger="editNotes(notes, draft)">Edit notes</button>
    <bs-offcanvas component.ref="notes" responsive="md" title="Schedule notes" keyboard.bind="keyboard">
      <div class="form-field">
        <label for="notes">Notes</label>
        <textarea id="notes" ref="draft" class="form-control"></textarea>
      </div>
    </bs-offcanvas>
    <bs-modal component.ref="modal" scrollable.bind="bodyOnly" keyboard.bind="keyboard">
      <span au-slot="title">Workshop schedule</span>
      <workshop-plan full.bind="full" component.ref="plan"></workshop-plan>
      <button type="button" class="mt-3" bs-button click.trigger="save(plan.room, modal)">Save</button>
      <button au-slot="footer" type="button" bs-button="outline-secondary" click.trigger="modal.hide()">Close schedule</button>
    </bs-modal>`,
})
class WorkshopDesk {
  full = true;
  bodyOnly = false;
  disableEscape = false;
  saved = 0;
  private readonly _dialogs = resolve(DialogService);

  get keyboard(): boolean | undefined {
    // Let the component supply its own default when the override is cleared.
    return this.disableEscape ? false : undefined;
  }

  async editNotes(notes: BsOffcanvas, draft: HTMLTextAreaElement): Promise<void> {
    await notes.show();
    draft.focus();
  }

  save(room: number, modal: BsModal): void {
    this.saved = room;
    void modal.hide();
  }

  async open(useDrawer = false): Promise<void> {
    const modal = { options: { title: 'Workshop', size: 'xl', scrollable: this.bodyOnly || undefined } } as const;
    const { dialog, wasCancelled } = await this._dialogs.open({
      component: () => ScheduleReview,
      model: this.full,
      rejectOnCancel: false,
      ...(useDrawer ? drawer : modal),
    });

    if (wasCancelled) return;
    const result = await dialog.closed;

    if (result.status === 'ok') this.saved = result.value as number;
  }
}

void Aurelia.register(BootstrapConfiguration, DialogConfigurationBootstrapModal, BsSelectDropdown, WorkshopPlan)
  .app(WorkshopDesk)
  .start();
