import {get, post} from '@/data/api-client';

import type {BrandData} from './brand';
import type {ScaleData} from './scale';

export interface ListQueryParameters {
  /**
   * ID of the brand.
   */
  brand?: number;
  /**
   * ID of the scale.
   */
  scale?: number;
  /**
   * Partial (case insensitive) name search term.
   */
  name?: string;
  /**
   * Page number, 1-indexed.
   */
  page?: number;
}

export interface ModelKitData {
  id: number;
  name: string;
  brand: BrandData;
  scale: ScaleData;
  kit_number: string;
  difficulty: 10 | 20 | 30 | 40 | 50 | '10' | '20' | '30' | '40' | '50';
  box_image: {
    small: string;
  };
}

export const getModelKit = async (id: number): Promise<ModelKitData> => {
  const kit = await get<ModelKitData>(`kits/kit/${id}/`);
  return kit!;
};

export interface ListResponseData {
  count: number;
  paginate_by: number;
  previous: string | null;
  next: string | null;
  results: ModelKitData[];
}

export const listModelKits = async (query: ListQueryParameters): Promise<ListResponseData> => {
  const params = Object.entries(query).map((entry: [string, string | number]): [string, string] => {
    const [key, value] = entry;
    return [key, value.toString()];
  });
  const responseData = await get<ListResponseData>('kits/kit/', params);
  return responseData!;
};

export interface CreateKitData extends Pick<ModelKitData, 'name' | 'kit_number' | 'difficulty'> {
  brand: number;
  scale: number;
  box_image_uuid: string | null;
}

export interface CreateKitResponseData extends ModelKitData {
  url_kitreviews: string;
}

export const createModelKit = async (data: CreateKitData): Promise<CreateKitResponseData> => {
  const kit = await post<CreateKitResponseData, CreateKitData>('kits/kit/', data);
  return kit!;
};
