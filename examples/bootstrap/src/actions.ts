import 'bootstrap/dist/css/bootstrap.min.css';
import '@ekzo-dev/bootstrap/styles.css';

import { BootstrapConfiguration } from '@ekzo-dev/bootstrap';
import Aurelia, { customElement } from 'aurelia';

@customElement({
  name: 'album-example',
  template: `<main class="container py-4">
    <h1>Photo album</h1>
    <div class="d-flex flex-wrap align-items-center gap-2 mb-3">
      <button type="button" bs-button click.trigger="tools = !tools">Tools</button>
      <a bs-button="disabled.bind: locked" href="#album" tabindex="0" aria-disabled="false">View album</a>
      <bs-button-group if.bind="tools" aria-label="Album actions">
        <button type="button" bs-button="toggle-state.bind: true" disabled.bind="locked">Pin</button>
        <button type="button" bs-button="outline-secondary" click.trigger="locked = !locked">\${locked ? 'Unlock' : 'Lock'}</button>
      </bs-button-group>
      <button if.bind="tools" type="button" bs-close-button="white: false"
        aria-label="Close tools" click.trigger="tools = false"></button>
    </div>
    <form id="album" submit.trigger="submit($event)">
      <bs-pagination role="group" aria-label="Albums">
        <bs-pagination-item label="Previous album" disabled.bind="album === 1" click.trigger="go(album - 1)">
          <span aria-hidden="true">←</span>
        </bs-pagination-item>
        <bs-pagination-item repeat.for="number of [1, 2]" active.bind="album === number"
          click.trigger="go(number)">\${number}</bs-pagination-item>
      </bs-pagination>
      <output>Album \${album} · \${visits} visits · \${submits} submits</output>
    </form>

    <bs-accordion class="my-3">
      <bs-accordion-item header="Details" lazy>
        <label>Title <input class="form-control" /></label>
      </bs-accordion-item>
      <bs-accordion-item header="Credits">Community archive</bs-accordion-item>
    </bs-accordion>

    <label><input type="checkbox" checked.bind="loop" /> Loop</label>
    <label><input type="checkbox" checked.bind="auto" /> Autoplay</label>
    <label><input type="checkbox" checked.bind="more" /> Extra photo</label>
    <bs-carousel class="my-3" role="region" aria-label="Gallery" component.ref="gallery"
      controls indicators interval="30000" wrap.bind="loop" ride.bind="auto">
      <div bs-carousel-item class="p-5 bg-2 text-center">Cliff</div>
      <div bs-carousel-item class="p-5 bg-2 text-center">Bay</div>
      <div bs-carousel-item class="p-5 bg-2 text-center" if.bind="more">Pier</div>
    </bs-carousel>
    <bs-button-group aria-label="Slideshow timer">
      <button type="button" bs-button="outline-primary" click.trigger="gallery.cycle()">Start timer</button>
      <button type="button" bs-button="outline-primary" click.trigger="gallery.pauseCycle()">Stop timer</button>
    </bs-button-group>
  </main>`,
})
class AlbumExample {
  tools = false;
  locked = false;
  album = 1;
  visits = 0;
  submits = 0;
  loop = false;
  auto = false;
  more = false;

  go(number: number): void {
    this.album = number;
    this.visits++;
  }

  submit(event: Event): void {
    event.preventDefault();
    this.submits++;
  }
}

void Aurelia.register(BootstrapConfiguration).app(AlbumExample).start();
