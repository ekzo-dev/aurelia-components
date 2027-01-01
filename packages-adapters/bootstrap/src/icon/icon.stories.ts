import { BsIcon } from '@ekzo-dev/bootstrap';
import icons from 'bootstrap-icons/font/bootstrap-icons.json';

const iconsList = Object.keys(icons).sort();

const meta = {
  title: 'Bootstrap / Icons',
  component: BsIcon,
  render: () => ({
    template: `<bs-icon name.bind='name'></bs-icon>`,
  }),
  argTypes: {
    name: {
      control: 'select',
      options: iconsList,
    },
  },
};

export default meta;

export const Overview = {
  args: {
    name: 'alarm',
  },
};

export const AllIcons = {
  render: () => ({
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(8rem, 100%), 1fr)); gap: 1.5rem; overflow-wrap: anywhere">
      <div repeat.for="icon of iconsList">
        <bs-icon name.one-time="icon" style='font-size: 200%'></bs-icon>
        <div style='font-size: 80%; color: var(--bs-fg-2)'>\${icon}</div>
      </div>
    </div>`,
  }),
  argTypes: {
    name: { control: false },
  },
  args: {
    iconsList,
  },
};
