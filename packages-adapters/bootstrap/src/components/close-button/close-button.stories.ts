import { BsCloseButton } from '@ekzo-dev/bootstrap';

const meta = {
  title: 'Bootstrap / Components / Close button',
  component: BsCloseButton,
  render: () => ({
    template: `<div class="d-inline-flex p-2" bg-black.class="white">
      <button type="button" aria-label="Close" bs-close-button.bind="white"></button>
    </div>`,
  }),
  parameters: {
    actions: {
      handles: ['click'],
    },
  },
  argTypes: {
    white: { control: 'boolean' },
  },
};

export default meta;

export const Overview = {
  args: {
    white: false,
  },
};
