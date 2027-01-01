import './tooltip.stories.scss';

import { BsTooltip } from '@ekzo-dev/bootstrap';

import { TOOLTIP_PLACEMENTS, TOOLTIP_TRIGGERS } from '../../constants';

const defaultTrigger = 'hover focus';

const meta = {
  title: 'Bootstrap / Components / Tooltip',
  component: BsTooltip,
  render: () => ({
    template: `<button type="button" bs-button
      bs-tooltip="title.bind: title; placement.bind: placement; trigger.bind: trigger; html.bind: html">
      Hover or focus for a hint
    </button>`,
  }),
  parameters: {
    actions: {
      handles: ['show.bs.tooltip', 'shown.bs.tooltip', 'hide.bs.tooltip', 'hidden.bs.tooltip', 'inserted.bs.tooltip'],
    },
  },
  argTypes: {
    title: { control: 'text' },
    placement: {
      control: 'select',
      options: TOOLTIP_PLACEMENTS,
    },
    trigger: {
      control: 'select',
      options: TOOLTIP_TRIGGERS,
    },
    html: { control: 'boolean' },
  },
};

export default meta;

export const Overview = {
  args: {
    title: 'Default tooltip',
    placement: 'top',
    trigger: defaultTrigger,
    html: false,
  },
};

export const HtmlDefaultTooltip = {
  args: {
    title: 'Allow <em><u>HTML</u> <strong>in the tooltip</strong></em>',
    placement: 'top',
    trigger: defaultTrigger,
    html: true,
  },
};

export const CustomTooltip = {
  render: () => ({
    template: `<button type="button" bs-button
      bs-tooltip="title.bind: title; placement.bind: placement; trigger.bind: trigger; template.bind: template">
      Hover or focus for a custom hint
    </button>`,
  }),
  args: {
    title: 'Default tooltip',
    placement: 'top',
    trigger: defaultTrigger,
    template: '<div class="tooltip tooltip-example" role="tooltip"><div class="tooltip-inner"></div></div>',
  },
  argTypes: {
    template: { control: 'text' },
  },
};
