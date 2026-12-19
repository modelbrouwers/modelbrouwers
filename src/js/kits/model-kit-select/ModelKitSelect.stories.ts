import type {Meta, StoryObj} from '@storybook/react-webpack5';

import {DEFAULT_KITS, mockGetKitBrands, mockGetKitScales} from '@/kits/mocks';

import ModelKitSelect from './ModelKitSelect';

const meta = {
  title: 'Kits / ModelKitSelect / ModelKitSelect',
  component: ModelKitSelect,
  args: {
    htmlName: 'kit',
    label: 'Kit',
    selected: [],
    allowMultiple: false,
  },
  parameters: {
    msw: {
      handlers: {
        kitBrands: [mockGetKitBrands()],
        kitScales: [mockGetKitScales()],
        kits: [],
      },
    },
  },
} satisfies Meta<typeof ModelKitSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Single: Story = {
  args: {
    allowMultiple: false,
    label: 'Kit',
  },
};

export const Multiple: Story = {
  args: {
    allowMultiple: true,
    label: 'Kits',
  },
};

export const WithSelectedKit: Story = {
  args: {
    selected: [2],
  },
};
