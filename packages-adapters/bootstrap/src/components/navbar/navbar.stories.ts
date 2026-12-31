import { BsNavbar } from '@ekzo-dev/bootstrap';

import { BREAKPOINTS, VARIANTS } from '../../constants';

const dropdown = () => `
      <li bs-nav-item bs-dropdown>
        <a bs-nav-link bs-dropdown-toggle href="#">Dropdown</a>
        <bs-dropdown-menu>
          <a bs-dropdown-item href="#">Action</a>
          <a bs-dropdown-item href="#">Another action</a>
          <hr bs-dropdown-item="divider">
          <a bs-dropdown-item href="#">Something else here</a>
        </bs-dropdown-menu>
      </li>
`;

const meta = {
  title: 'Bootstrap / Components / Navbar',
  component: BsNavbar,
  render: () => ({
    template: `<bs-navbar expand.bind="expand" dark.bind="dark" class="bg-1">
  <a bs-navbar-brand href="#">Navbar</a>
  <bs-navbar-toggler target="#navbarTogglerDemo01"></bs-navbar-toggler>
  <div bs-collapse id="navbarTogglerDemo01">
    <ul bs-navbar-nav="scroll.bind: scroll" class="me-auto mb-2 lg:mb-0">
      <li bs-nav-item>
        <a bs-nav-link="active: true" href="#">Home</a>
      </li>
      <li bs-nav-item>
        <a bs-nav-link href="#">Link</a>
      </li>
      <li bs-nav-item bs-dropdown>
        <a bs-nav-link bs-dropdown-toggle href="#">Dropdown</a>
        <bs-dropdown-menu>
          <a bs-dropdown-item href="#">Action</a>
          <a bs-dropdown-item href="#">Another action</a>
          <hr bs-dropdown-item="divider">
          <a bs-dropdown-item href="#">Something else here</a>
        </bs-dropdown-menu>
      </li>
      <li bs-nav-item>
        <a bs-nav-link="disabled: true">Disabled</a>
      </li>
    </ul>
    <form class="d-flex" role="search">
      <bs-input type="search" placeholder="Search" class="me-2"></bs-input>
      <button bs-button="outline-success" type="button">Search</button>
    </form>
  </div>
</bs-navbar>`,
  }),
  argTypes: {
    expand: {
      control: 'select',
      options: ['', ...BREAKPOINTS, 'always'],
    },
    dark: { control: 'boolean' },
    scroll: { control: 'boolean' },
  },
};

export default meta;

export const Overview = {
  args: {
    expand: 'lg',
    dark: false,
    scroll: false,
  },
};

export const ColorSchemes = {
  render: () => ({
    template: `<bs-navbar expand.bind="expand" dark.bind="dark" class="bg-\${background === 'dark' ? 'inverse' : background === 'light' ? '1' : background}">
  <a bs-navbar-brand href="#">Navbar</a>
  <ul bs-navbar-nav class="me-auto mb-2 mb-lg-0">
    <a bs-nav-link="active: true" href="#">Home</a>
    <a bs-nav-link href="#">Features</a>
    <a bs-nav-link href="#">Pricing</a>
    <a bs-nav-link href="#">About</a>
  </ul>
  <form class="d-flex" role="search">
    <bs-input type="search" placeholder="Search" class="me-2"></bs-input>
    <button bs-button="outline-light" type="button">Search</button>
  </form>
</bs-navbar>`,
  }),
  args: {
    expand: 'lg',
    dark: true,
    background: 'dark',
    scroll: false,
  },
  argTypes: {
    background: {
      ...{
        control: 'select',
        options: VARIANTS,
      },
      table: {
        category: 'Story controls',
      },
    },
  },
};

export const Text = {
  render: () => ({
    template: `<bs-navbar expand.bind="expand" dark.bind="dark" class="bg-1">
  <span bs-navbar-text>Navbar text with an inline element</span>
</bs-navbar>`,
  }),
  args: {
    expand: 'lg',
    dark: false,
  },
};

export const Offcanvas = {
  render: () => ({
    template: `<bs-navbar dark.bind="dark" class="bg-1 fixed-top">
  <a bs-navbar-brand href="#">Offcanvas navbar</a>
  <button type="button" class="btn-icon navbar-toggler" aria-label="Open navigation" click.trigger="drawer.show()">
    <span class="navbar-toggler-icon"></span>
  </button>
  <bs-offcanvas component.ref="drawer" title="Offcanvas" placement="end">
    <ul bs-navbar-nav class="justify-content-end flex-grow-1 pe-3 mb-3">
      <li bs-nav-item>
        <a bs-nav-link="active: true" href="#">Home</a>
      </li>
      <li bs-nav-item>
        <a bs-nav-link href="#">Link</a>
      </li>
      <li bs-nav-item bs-dropdown>
        <a bs-nav-link bs-dropdown-toggle href="#">Dropdown</a>
        <bs-dropdown-menu>
          <a bs-dropdown-item href="#">Action</a>
          <a bs-dropdown-item href="#">Another action</a>
          <hr bs-dropdown-item="divider">
          <a bs-dropdown-item href="#">Something else here</a>
        </bs-dropdown-menu>
      </li>
    </ul>
    <form class="d-flex" role="search">
      <bs-input type="search" placeholder="Search" class="me-2"></bs-input>
      <button bs-button="outline-success" type="button">Search</button>
    </form>
  </bs-offcanvas>
</bs-navbar>`,
  }),
  args: {
    dark: false,
  },
};
