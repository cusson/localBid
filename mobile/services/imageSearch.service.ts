import { ENDPOINTS } from '@/constants/api';
import { api, normalizeCollection, unwrapResponse } from '@/services/api';
import type { ImageSearchResult, LocationCoords, Product } from '@/types';

export const imageSearchService = {
  search: async (imageUri: string, location?: LocationCoords | null) => {
    const formData = new FormData();

    formData.append('image', {
      uri: imageUri,
      name: 'image-search.jpg',
      type: 'image/jpeg',
    } as unknown as Blob);

    if (location) {
      formData.append('lat', String(location.lat));
      formData.append('lng', String(location.lng));
    }

    const response = await api.post(ENDPOINTS.IMAGE_SEARCH, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    const data = unwrapResponse<{
      image_search_id: number;
      labels: string[];
      products: Product[] | { data: Product[] };
      expires_at: string;
    }>(response);

    return {
      imageSearchId: data.image_search_id,
      labels: data.labels,
      products: normalizeCollection<Product>(data.products),
      expiresAt: data.expires_at,
    } as ImageSearchResult;
  },
};
