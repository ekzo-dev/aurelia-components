import 'bootstrap/dist/css/bootstrap.min.css';
import '@ekzo-dev/bootstrap/styles.css';
import '@ekzo-dev/bootstrap-addons/styles.css';

import { BootstrapOptions, BsInput } from '@ekzo-dev/bootstrap/fields';
import { BsDurationInput } from '@ekzo-dev/bootstrap-addons/duration-input';
import Aurelia, { customElement } from 'aurelia';

@customElement({
  name: 'travel-time',
  dependencies: [BsInput, BsDurationInput],
  template: `<h1>Travel time</h1>
    <form class="d-grid gap-3" data-bs-validate novalidate submit.trigger="save($event)">
      <bs-input name="code" label="Code" required pattern="[A-Z]+" text="Use capital letters." value.bind="code"></bs-input>
      <bs-duration-input name="delay" label="Delay" text="Include setup time" required value.bind="delay"></bs-duration-input>
      <button type="submit" class="btn-solid theme-primary">Save</button>
    </form>
    <output>\${result}</output>
    <div class="d-flex flex-wrap gap-2 mt-3">
      <button type="button" class="btn-outline theme-secondary" repeat.for="sample of samples"
        click.trigger="delay = sample">Load \${sample}</button>
    </div>`,
})
class TravelTime {
  code = 'OK';
  delay = 'P1DT2M';
  samples = ['P1DT2M', 'PT1.5S', 'PT0.5S', 'P1W', 'P1DT2.000000001S', 'PT0S'];
  result = '';

  save(event: SubmitEvent): void {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;

    this.result = form.checkValidity() ? `Saved ${this.code}: ${this.delay}` : 'Check the highlighted fields.';
  }
}

void Aurelia.register(BootstrapOptions).app(TravelTime).start();
