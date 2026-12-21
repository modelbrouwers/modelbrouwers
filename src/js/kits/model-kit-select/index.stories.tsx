import type {Meta, StoryObj} from '@storybook/react-webpack5';
import {useAsync} from 'react-use';

import {expect, within} from 'storybook/test';

import {
  DEFAULT_KITS,
  mockGetKit,
  mockGetKitBrands,
  mockGetKitScales,
  mockListKits,
  mockPostKit,
} from '@/kits/mocks';

import {init} from './index';

interface Args {}

const RenderPage: React.FC = () => {
  useAsync(init, []);
  return null;
};

const meta = {
  title: 'Kits / ModelKitSelect / Index',
  render: () => <RenderPage />,
  decorators: [
    Story => (
      <>
        <div
          className="model-kit-select"
          data-label="Select kits"
          data-allow-multiple="true"
          data-htmlname="kits"
          data-selected=""
        />
        <div id="add-kit-modal" />
        <Story />
      </>
    ),
  ],
  parameters: {
    msw: {
      handlers: {
        kitBrands: [mockGetKitBrands()],
        kitScales: [mockGetKitScales()],
        kits: [mockGetKit(DEFAULT_KITS), mockListKits(DEFAULT_KITS), mockPostKit()],
      },
    },
  },
} satisfies Meta<Args>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Index: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement);

    const filterFields = await canvas.findByRole('group', {name: 'Select kits'});
    await expect(filterFields).toBeVisible();
  },
};
