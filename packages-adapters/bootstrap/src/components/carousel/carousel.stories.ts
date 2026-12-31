import './carousel.stories.scss';

import { BsCarousel } from '@ekzo-dev/bootstrap';

const meta = {
  title: 'Bootstrap / Components / Carousel',
  component: BsCarousel,
  render: () => ({
    template: `<bs-carousel
      ride.bind="ride"
      fade.bind="fade"
      interval.bind="interval"
      keyboard.bind="keyboard"
      pause.bind="pause"
      wrap.bind="wrap"
      touch.bind="touch"
      indicators.bind="indicators"
      controls.bind="controls"
      dark.bind="dark"
    >
<div bs-carousel-item>
  <svg class="bd-placeholder-img-lg d-block w-100" width="800" height="400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Placeholder: First slide" preserveAspectRatio="xMidYMid slice" focusable="false">
      <title>Placeholder</title>
      <rect width="100%" height="100%" fill="#777"></rect>
      <text x="50%" y="50%" fill="#555" dy=".3em">First slide</text>
  </svg>
</div>
<div bs-carousel-item>
  <svg class="bd-placeholder-img-lg d-block w-100" width="800" height="400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Placeholder: Second slide" preserveAspectRatio="xMidYMid slice" focusable="false">
      <title>Placeholder</title>
      <rect width="100%" height="100%" fill="#666"></rect>
      <text x="50%" y="50%" fill="#444" dy=".3em">Second slide</text>
  </svg>
</div>
<div bs-carousel-item>
  <svg class="bd-placeholder-img-lg d-block w-100" width="800" height="400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Placeholder: Third slide" preserveAspectRatio="xMidYMid slice" focusable="false">
      <title>Placeholder</title>
      <rect width="100%" height="100%" fill="#555"></rect>
      <text x="50%" y="50%" fill="#333" dy=".3em">Third slide</text>
  </svg>
</div>
</bs-carousel>`,
  }),
  parameters: {
    actions: {
      handles: ['slid.bs.carousel', 'slide.bs.carousel'],
    },
  },
  argTypes: {
    ride: {
      control: 'select',
      options: [false, true, 'carousel'],
    },
    fade: { control: 'boolean' },
    interval: { control: 'number' },
    keyboard: { control: 'boolean' },
    pause: {
      control: 'select',
      options: [false, 'hover'],
    },
    wrap: { control: 'boolean' },
    touch: { control: 'boolean' },
    indicators: { control: 'boolean' },
    controls: { control: 'boolean' },
    dark: { control: 'boolean' },
  },
};

export default meta;

export const Overview = {
  args: {
    ride: false,
    fade: false,
    interval: 5000,
    keyboard: true,
    pause: 'hover',
    wrap: true,
    touch: true,
    indicators: true,
    controls: true,
    dark: false,
  },
};

export const withCaptions = {
  render: () => ({
    template: `<bs-carousel
      ride.bind="ride"
      fade.bind="fade"
      interval.bind="interval"
      keyboard.bind="keyboard"
      pause.bind="pause"
      wrap.bind="wrap"
      touch.bind="touch"
      indicators.bind="indicators"
      controls.bind="controls"
      dark.bind="dark"
    >
<div bs-carousel-item>
  <svg class="bd-placeholder-img-lg d-block w-100" width="800" height="400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Placeholder: First slide" preserveAspectRatio="xMidYMid slice" focusable="false">
      <title>Placeholder</title>
      <rect width="100%" height="100%" fill="#777"></rect>
      <text x="50%" y="50%" fill="#555" dy=".3em">First slide</text>
  </svg>
  <div bs-carousel-caption class="d-none d-md-block">
      <h5>First slide label</h5>
      <p>Some representative placeholder content for the first slide.</p>
</div>
</div>
<div bs-carousel-item>
  <svg class="bd-placeholder-img-lg d-block w-100" width="800" height="400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Placeholder: Second slide" preserveAspectRatio="xMidYMid slice" focusable="false">
      <title>Placeholder</title>
      <rect width="100%" height="100%" fill="#666"></rect>
      <text x="50%" y="50%" fill="#444" dy=".3em">Second slide</text>
  </svg>
  <div bs-carousel-caption class="d-none d-md-block">
      <h5>Second slide label</h5>
      <p>Some representative placeholder content for the second slide.</p>
  </div>
</div>
<div bs-carousel-item>
  <svg class="bd-placeholder-img-lg d-block w-100" width="800" height="400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Placeholder: Third slide" preserveAspectRatio="xMidYMid slice" focusable="false">
      <title>Placeholder</title>
      <rect width="100%" height="100%" fill="#555"></rect>
      <text x="50%" y="50%" fill="#333" dy=".3em">Third slide</text>
  </svg>
  <div bs-carousel-caption class="d-none d-md-block">
      <h5>Third slide label</h5>
      <p>Some representative placeholder content for the third slide.</p>
  </div>
</div>
</bs-carousel>`,
  }),
  args: {
    ride: false,
    fade: false,
    interval: 5000,
    keyboard: true,
    pause: 'hover',
    wrap: true,
    touch: true,
    indicators: true,
    controls: true,
    dark: false,
  },
};
