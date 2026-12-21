import {HttpResponse, http} from 'msw';

import {API_ROOT} from '@/constants';
import type {ListBrandData} from '@/data/kits/brand';
import type {
  CreateKitData,
  CreateKitResponseData,
  ListResponseData,
  ModelKitData,
} from '@/data/kits/modelkit';
import {ScaleData} from '@/data/kits/scale';

const BRANDS: ListBrandData[] = [
  {
    id: 1,
    name: 'Revell',
    is_active: true,
  },
  {
    id: 2,
    name: 'Airfix',
    is_active: true,
  },
];

export const mockGetKitBrands = () =>
  http.get(`${API_ROOT}api/v1/kits/brand/`, () => HttpResponse.json<ListBrandData[]>(BRANDS));

const SCALES: ScaleData[] = [
  {
    id: 1,
    scale: 48,
    __str__: '1/48',
  },
  {
    id: 2,
    scale: 72,
    __str__: '1/72',
  },
];

export const mockGetKitScales = () =>
  http.get(`${API_ROOT}api/v1/kits/scale/`, () => HttpResponse.json<ScaleData[]>(SCALES));

export const DEFAULT_KITS: ModelKitData[] = [
  {
    id: 1,
    name: "32' Ford Rat Roaster",
    brand: {
      ...BRANDS[0],
      logo: {small: ''},
    },
    scale: SCALES[0],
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
      ...BRANDS[0],
      logo: {small: ''},
    },
    scale: SCALES[1],
    kit_number: '12345',
    difficulty: 40,
    box_image: {
      small: 'https://modelbrouwers.nl/media/cache/82/8e/828eac2388e301bd48d72c3ac82ea204.jpg',
    },
  },
  {
    id: 3,
    name: 'Fokker Friendship',
    brand: {
      ...BRANDS[1],
      logo: {small: ''},
    },
    scale: SCALES[1],
    kit_number: 'A05003',
    difficulty: 30,
    box_image: {
      small: 'https://modelbrouwers.nl/media/cache/22/5e/225ee199e06e191deb5bae8263bcbfd0.jpg',
    },
  },
  {
    id: 4,
    name: 'Supermarine Spitfire Mk.IXc',
    brand: {
      ...BRANDS[1],
      logo: {small: ''},
    },
    scale: SCALES[1],
    kit_number: '',
    difficulty: 20,
    box_image: {
      small: 'https://modelbrouwers.nl/media/cache/17/dc/17dcd7e5833b064629f2a4a30f9e6047.jpg',
    },
  },
];

export const mockGetKit = (kits: ModelKitData[] = DEFAULT_KITS) =>
  http.get<{id: string}>(`${API_ROOT}api/v1/kits/kit/:id/`, ({params}) => {
    const lookupId = parseInt(params.id);
    const kit = kits.find(kit => kit.id === lookupId);
    if (!kit) throw new Error(`No kit with ID ${lookupId} defined`);
    return HttpResponse.json<ModelKitData>(kit);
  });

export const mockListKits = (kits: ModelKitData[] = DEFAULT_KITS, delay: number = 0) =>
  http.get(`${API_ROOT}api/v1/kits/kit/`, async ({request}) => {
    const PAGE_SIZE = 2;

    const url = new URL(request.url);
    const brand = url.searchParams.get('brand');
    const brandId = brand ? parseInt(brand) : null;
    const scale = url.searchParams.get('scale');
    const scaleId = scale ? parseInt(scale) : null;
    const name = url.searchParams.get('name');
    const page = parseInt(url.searchParams.get('page') ?? '1');

    const nextUrl = new URL(request.url);
    nextUrl.searchParams.set('page', (page + 1).toString());

    const filteredKits = kits.filter(kit => {
      if (brandId && kit.brand.id !== brandId) return false;
      if (scaleId && kit.scale.id !== scaleId) return false;
      if (name && !kit.name.toLowerCase().includes(name.toLowerCase())) return false;
      return true;
    });

    // apply pagination
    const start = (page - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    const paginatedKits = filteredKits.slice(start, end);
    const hasMorePages = filteredKits.length > page * PAGE_SIZE;

    await new Promise(r => setTimeout(r, delay));
    return HttpResponse.json<ListResponseData>({
      count: paginatedKits.length,
      paginate_by: PAGE_SIZE,
      previous: null,
      next: hasMorePages ? nextUrl.toString() : null,
      results: paginatedKits,
    });
  });

export const mockPostKit = () =>
  http.post<{}, CreateKitData>(`${API_ROOT}api/v1/kits/kit/`, async ({request}) => {
    const body = await request.json();
    const kitResponse: CreateKitResponseData = {
      id: 67,
      name: body.name,
      brand: {...BRANDS.find(brand => brand.id === body.brand)!, logo: {small: ''}},
      scale: SCALES.find(scale => scale.id === body.scale)!,
      kit_number: body.kit_number,
      difficulty: body.difficulty, // TODO: parse to int
      box_image: {small: ''}, // TODO
      url_kitreviews: '#kitreviews',
    };
    return HttpResponse.json<CreateKitResponseData>(kitResponse);
  });
