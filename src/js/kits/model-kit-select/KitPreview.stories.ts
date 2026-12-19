import type {Meta, StoryObj} from '@storybook/react-webpack5';

import {fn} from 'storybook/test';

import {DEFAULT_KITS, mockGetKitBrands, mockGetKitScales} from '@/kits/mocks';

import KitPreviews from './KitPreview';

const meta = {
  title: 'Kits / ModelKitSelect / KitPreviews',
  component: KitPreviews,
  args: {
    htmlName: 'kit',
    inputType: 'radio',
    selected: [],
    kits: DEFAULT_KITS,
    onToggle: fn(),
  },
  parameters: {
    msw: {
      handlers: {
        kitBrands: [mockGetKitBrands()],
        kitScales: [mockGetKitScales()],
      },
    },
  },
} satisfies Meta<typeof KitPreviews>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Radio: Story = {
  args: {
    inputType: 'radio',
  },
};

export const Checkbox: Story = {
  args: {
    inputType: 'checkbox',
  },
};

export const WithSelectedKit: Story = {
  args: {
    selected: [2],
  },
};
