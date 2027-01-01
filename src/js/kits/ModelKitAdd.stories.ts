import type {Meta, StoryObj} from '@storybook/react-webpack5';

import {fn} from 'storybook/test';

import {mockGetKitBrands, mockGetKitScales} from '@/kits/mocks';

import ModelKitAdd from './ModelKitAdd';

const meta = {
  title: 'Kits / ModelKitAdd',
  component: ModelKitAdd,
  args: {
    formId: 'add-kit',
    onKitAdded: fn(),
  },
  parameters: {
    msw: {
      handlers: {
        kitBrands: [mockGetKitBrands()],
        kitScales: [mockGetKitScales()],
      },
    },
  },
} satisfies Meta<typeof ModelKitAdd>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Blank: Story = {};

export const WithInitialValues: Story = {
  args: {
    initialValues: {
      brand: {
        id: 1,
        name: 'Revell',
        is_active: true,
      },
      scale: {
        id: 1,
        scale: 48,
        __str__: '1/48',
      },
      name: 'Example kit name',
      difficulty: '',
      kit_number: '',
      boxartUUID: null,
    },
  },
};
