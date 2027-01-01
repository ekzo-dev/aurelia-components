import { BsModal } from '@ekzo-dev/bootstrap';

const sizeOptions = ['sm', 'lg', 'xl'];
const fullscreenOptions = ['always', 'sm-down', 'md-down', 'lg-down', 'xl-down', 'xxl-down'];

const meta = {
  title: 'Bootstrap / Components / Modal',
  component: BsModal,
  render: () => ({
    template: `<div>
    <button type="button" bs-button click.trigger="modal.show()">Open modal</button>
    <bs-modal component.ref="modal"
      title.bind="title"
      animation.bind="animation"
      scrollable.bind="scrollable"
      size.bind="size"
      fullscreen.bind="fullscreen"
      backdrop.bind="backdrop"
      keyboard.bind="keyboard"
    >
      Modal body
    </bs-modal>
</div>`,
  }),
  parameters: {
    actions: {
      handles: ['hide.bs.dialog', 'hidden.bs.dialog', 'hidePrevented.bs.dialog', 'show.bs.dialog', 'shown.bs.dialog'],
    },
  },
  argTypes: {
    title: { control: 'text' },
    animation: { control: 'boolean' },
    scrollable: { control: 'boolean' },
    size: {
      control: 'select',
      options: sizeOptions,
    },
    fullscreen: {
      control: 'select',
      options: fullscreenOptions,
    },
    backdrop: {
      control: 'select',
      options: [true, false, 'static'],
    },
    keyboard: { control: 'boolean' },
  },
};

export default meta;

export const Overview = {
  args: {
    title: 'Modal title',
    animation: true,
    scrollable: false,
    size: undefined,
    fullscreen: undefined,
    backdrop: true,
    keyboard: true,
  },
};
