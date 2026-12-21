import type {Meta, StoryObj} from '@storybook/react-webpack5';

import {fn} from 'storybook/test';

import {mockGetKitBrands, mockGetKitScales} from '@/kits/mocks';

import FilterForm from './FilterForm';

const meta = {
  title: 'Kits / ModelKitSelect / FilterForm',
  component: FilterForm,
  args: {
    labelId: 'kit',
    onChange: fn(),
  },
  parameters: {
    msw: {
      handlers: {
        kitBrands: [mockGetKitBrands()],
        kitScales: [mockGetKitScales()],
      },
    },
  },
} satisfies Meta<typeof FilterForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
