import type {Meta, StoryObj} from '@storybook/react-webpack5';
import {useEffect} from 'react';

import {expect, userEvent, within} from 'storybook/test';

import {mockGetKitBrands, mockGetKitScales} from '@/kits/mocks';

import Page from './index';

interface Args {}

const RenderPage: React.FC = () => {
  useEffect(() => {
    Page.initKitCreate();
  }, []);
  return null;
};

const meta = {
  title: 'Kitreviews / Index',
  render: () => <RenderPage />,
  decorators: [
    Story => (
      <>
        <div id="find-kit-form__button-add-kit" />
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
      },
    },
  },
} satisfies Meta<Args>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OpenAddKitModal: Story = {
  play: async ({canvasElement}) => {
    const canvas = within(canvasElement);
    const button = await canvas.findByRole('button', {name: 'Add new kit'});
    expect(button).toBeVisible();

    await userEvent.click(button);
  },
};
