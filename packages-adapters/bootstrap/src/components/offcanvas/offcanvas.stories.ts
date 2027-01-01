import { BsOffcanvas } from '@ekzo-dev/bootstrap';

import { BREAKPOINTS, PLACEMENTS } from '../../constants';

const meta = {
  title: 'Bootstrap / Components / Offcanvas',
  component: BsOffcanvas,
  render: () => ({
    template: `<div>
    <button type="button" bs-button click.trigger="offcanvas.show()">Open offcanvas</button>
    <bs-offcanvas component.ref="offcanvas"
      title.bind="title"
      scroll.bind="scroll"
      responsive.bind="responsive"
      backdrop.bind="backdrop"
      placement.bind="placement"
      keyboard.bind="keyboard"
    >
      <p>Set a responsive breakpoint to show this content inline on wider screens.</p>
      <button type="button" bs-button="secondary" bs-dropdown-toggle>Hide this way</button>
      <bs-dropdown-menu dark>
        <button type="button" bs-dropdown-item click.trigger="offcanvas.hide()">Hide</button>
        <button type="button" bs-dropdown-item="disabled.bind: true">Disabled action</button>
      </bs-dropdown-menu>
    </bs-offcanvas>
</div>`,
  }),
  parameters: {
    actions: {
      handles: ['hide.bs.drawer', 'hidden.bs.drawer', 'show.bs.drawer', 'shown.bs.drawer'],
    },
  },
  argTypes: {
    title: { control: 'text' },
    scroll: { control: 'boolean' },
    responsive: {
      control: 'select',
      options: ['', ...BREAKPOINTS],
    },
    backdrop: {
      control: 'select',
      options: [true, false, 'static'],
    },
    placement: {
      control: 'select',
      options: PLACEMENTS,
    },
    keyboard: { control: 'boolean' },
  },
};

export default meta;

export const Overview = {
  args: {
    title: 'Offcanvas title',
    scroll: false,
    responsive: '',
    backdrop: true,
    placement: 'start',
    keyboard: true,
  },
};
