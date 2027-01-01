import { BsAdornedInput } from '@ekzo-dev/bootstrap/fields';
import { customElement } from 'aurelia';

const searchIcon = `<span au-slot="start" class="form-adorn-icon" aria-hidden="true">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <circle cx="10" cy="10" r="7"></circle>
    <path d="m15 15 6 6"></path>
  </svg>
</span>`;

@customElement({
  name: 'adorn-example',
  dependencies: [BsAdornedInput],
  template: `
    <form class="d-grid gap-3" data-bs-validate submit.trigger="compare($event)">
      <h2 class="mb-0">Compare rooms</h2>
      <p class="mb-0">First room: F2 changes icon color.</p>
      <div>
        <button type="button" class="btn-outline theme-secondary" aria-pressed.bind="accent"
          click.trigger="accent = !accent">Accent first icon</button>
      </div>

      <bs-adorned-input type="search" aria-label="First room" placeholder="First room" name="first"
        value.bind="first" required invalid-feedback="Enter a room."
        keydown.trigger="toggleAccent($event)" style="--bs-fg-2: \${accent ? 'var(--bs-primary-fg)' : 'inherit'}">
        ${searchIcon}
      </bs-adorned-input>

      <bs-adorned-input type="search" label="Second room" name="second" value.bind="second" required
        invalid-feedback="Enter another room.">
        ${searchIcon}
        <button au-slot="end" type="button" class="btn-icon" aria-label="Swap rooms" title="Swap rooms"
          click.trigger="swap()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" aria-hidden="true">
            <path d="M3 7h17m-5-5 5 5-5 5M21 17H4m5 5-5-5 5-5"></path>
          </svg>
        </button>
      </bs-adorned-input>

      <bs-adorned-input type="number" label="Maximum walking distance (km)" min="0" step="0.1" value.bind="distance">
        <span au-slot="end" class="form-adorn-text" aria-hidden="true">km</span>
      </bs-adorned-input>

      <div><button type="submit" class="btn-solid theme-primary">Compare</button></div>
      <output>\${result ? 'Last comparison: ' + result : 'No comparison yet.'}</output>
    </form>
  `,
})
export class AdornExample {
  first = '';
  second = 'Garden';
  distance = '';
  accent = false;
  result = '';

  toggleAccent(event: KeyboardEvent): void {
    if (event.key !== 'F2' || event.repeat || event.isComposing) return;
    event.preventDefault();
    this.accent = !this.accent;
  }

  swap(): void {
    [this.first, this.second] = [this.second, this.first];
  }

  compare(event: SubmitEvent): void {
    event.preventDefault();
    this.result = `${this.first} and ${this.second}${this.distance ? ' within ' + this.distance + ' km' : ''}`;
  }
}
