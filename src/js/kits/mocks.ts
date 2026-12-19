import {HttpResponse, http} from 'msw';

import {API_ROOT} from '@/constants';
import {ModelKitData} from '@/data/kits/modelkit';

export const mockGetKitBrands = () =>
  http.get(`${API_ROOT}api/v1/kits/brand/`, () =>
    HttpResponse.json([
      {
        id: 1,
        name: 'Revell',
        is_active: true,
      },
    ]),
  );

export const mockGetKitScales = () =>
  http.get(`${API_ROOT}api/v1/kits/scale/`, () =>
    HttpResponse.json([
      {
        id: 1,
        scale: 48,
        __str__: '1/48',
      },
    ]),
  );

export const DEFAULT_KITS: ModelKitData[] = [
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
];
