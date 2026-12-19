import type {Meta, StoryObj} from '@storybook/react-webpack5';

import {fn} from 'storybook/test';

import {mockGetKitBrands, mockGetKitScales} from '@/kits/mocks';

import KitPreviews from './KitPreview';

const meta = {
  title: 'Kits / ModelKitSelect / KitPreviews',
  component: KitPreviews,
  args: {
    htmlName: 'kit',
    inputType: 'radio',
    selected: [],
    kits: [
      {
        id: 1,
        name: "32' Ford Rat Roaster",
        brand: {
          id: 1,
          name: 'Revell',
          logo: {
            small: '',
          },
          is_active: true,
        },
        scale: {
          id: 1,
          __str__: '1/12',
          scale: 12,
        },
        kit_number: '',
        difficulty: 30,
        box_image: {
          small: 'https://modelbrouwers.nl/media/cache/58/b5/58b5bbd31eb9cb5d503480765c0cd42e.jpg',
        },
      },
      {
        id: 2,
        name: 'Phantom II',
        brand: {
          id: 1,
          name: 'Revell',
          logo: {small: ''},
          is_active: true,
        },
        scale: {
          id: 2,
          __str__: '1/72',
          scale: 72,
        },
        kit_number: '12345',
        difficulty: 40,
        box_image: {
          small: 'https://modelbrouwers.nl/media/cache/82/8e/828eac2388e301bd48d72c3ac82ea204.jpg',
        },
      },
    ],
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
