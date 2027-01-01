import { AdornExample } from '../../../../../examples/bootstrap/src/adorn';

const meta = {
  title: 'Bootstrap / Forms / Adorn',
  component: AdornExample,
  argTypes: {
    width: {
      name: 'Available width',
      control: 'inline-radio',
      options: ['280px', '320px', '480px', 'Full'],
      mapping: { Full: '100%' },
    },
  },
};

export default meta;

export const EditInPlace = {
  args: { width: '320px' },
  render: () => ({
    template: '<adorn-example class="d-block" max-width.style="width"></adorn-example>',
  }),
};
