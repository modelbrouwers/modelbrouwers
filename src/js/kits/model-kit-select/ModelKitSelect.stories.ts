import type {Meta, StoryObj} from '@storybook/react-webpack5';

import {expect, userEvent, within} from 'storybook/test';

import {
  DEFAULT_KITS,
  mockGetKit,
  mockGetKitBrands,
  mockGetKitScales,
  mockListKits,
  mockPostKit,
} from '@/kits/mocks';

import ModelKitSelect from './ModelKitSelect';

const meta = {
  title: 'Kits / ModelKitSelect / ModelKitSelect',
  component: ModelKitSelect,
  args: {
    htmlName: 'kit',
    label: 'Kit',
    initialSelectedIDs: [],
    allowMultiple: false,
  },
  parameters: {
    msw: {
      handlers: {
        kitBrands: [mockGetKitBrands()],
        kitScales: [mockGetKitScales()],
        kits: [mockGetKit(DEFAULT_KITS), mockListKits(DEFAULT_KITS), mockPostKit()],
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
    initialSelectedIDs: [2],
  },
};

export const Loading: Story = {
  parameters: {
    msw: {
      handlers: {
        kits: [mockListKits(DEFAULT_KITS, 1000 * 2, true), mockPostKit()], // load for 2s
      },
    },
  },
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText('filter by name'), 'some query');
    await expect(await canvas.findByRole('status')).toBeVisible();
    await expect(
      await canvas.findByRole('link', {name: /or add a new kit/}, {timeout: 3000}),
    ).toBeVisible();
  },
};
