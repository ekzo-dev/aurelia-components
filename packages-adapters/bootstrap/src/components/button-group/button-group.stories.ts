import './button-group.stories.scss';

import { BsButtonGroup } from '@ekzo-dev/bootstrap';

import { SIZES } from '../../constants';

const meta = {
  title: 'Bootstrap / Components / Button group',
  component: BsButtonGroup,
  render: () => ({
    template: `<bs-button-group aria-label="Alignment" size.bind="size" vertical.bind="vertical">
  <button type="button" bs-button>Left</button>
  <button type="button" bs-button>Middle</button>
  <button type="button" bs-button>Right</button>
</bs-button-group>`,
  }),
  argTypes: {
    size: {
      control: 'select',
      options: ['', ...SIZES],
    },
    vertical: { control: 'boolean' },
  },
};

export default meta;

export const Overview = {
  args: {
    size: '',
    vertical: false,
  },
};

export const MixedStyles = {
  render: () => ({
    template: `<bs-button-group aria-label="Alignment" size.bind="size" vertical.bind="vertical">
  <button type="button" bs-button="danger">Left</button>
  <button type="button" bs-button="warning">Middle</button>
  <button type="button" bs-button="success">Right</button>
</bs-button-group>`,
  }),
  args: {
    size: '',
    vertical: false,
  },
};

export const ButtonToolbar = {
  render: () => ({
    template: `<div>
<bs-button-group aria-label="Pages 1–4" class="me-2" vertical.bind="vertical" size.bind="size">
  <button type="button" bs-button>1</button>
  <button type="button" bs-button>2</button>
  <button type="button" bs-button>3</button>
  <button type="button" bs-button>4</button>
</bs-button-group>

<bs-button-group aria-label="Pages 5–7" class="me-2" vertical.bind="vertical" size.bind="size">
  <button type="button" bs-button="secondary">5</button>
  <button type="button" bs-button="secondary">6</button>
  <button type="button" bs-button="secondary">7</button>
</bs-button-group>

<bs-button-group aria-label="Last page" vertical.bind="vertical" size.bind="size">
  <button type="button" bs-button="info">8</button>
</bs-button-group>
</div>`,
  }),
  args: {
    size: '',
    vertical: false,
  },
};

export const Nesting = {
  render: () => ({
    template: `<bs-button-group aria-label="Pages" size.bind="size" vertical.bind="vertical">
  <button type="button" bs-button>1</button>
  <button type="button" bs-button>2</button>
  <bs-button-group aria-label="More pages" size.bind="size" bs-dropdown>
    <button type="button" bs-button bs-dropdown-toggle>Dropdown</button>
    <bs-dropdown-menu>
      <button type="button" bs-dropdown-item>Page 3</button>
      <button type="button" bs-dropdown-item>Page 4</button>
    </bs-dropdown-menu>
  </bs-button-group>
</bs-button-group>`,
  }),
  args: {
    size: '',
    vertical: false,
  },
};
