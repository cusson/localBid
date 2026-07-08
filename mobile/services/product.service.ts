import { ENDPOINTS } from '@/constants/api';
import { api, normalizeCollection, unwrapResponse } from '@/services/api';
import type { Product } from '@/types';

export const productService = {
  search: async (params: { search?: string; lat?: number; lng?: number }) => {
    const response = await api.get(ENDPOINTS.PRODUCTS.BASE, {
      params: {
        search: params.search,
        keyword: params.search,
        lat: params.lat,
        lng: params.lng,
      },
    });

    return normalizeCollection<Product>(unwrapResponse(response));
  },
  create: async (formData: FormData) => {
    const response = await api.post(ENDPOINTS.PRODUCTS.BASE, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return unwrapResponse<Product>(response);
  },
  update: async (id: number, formData: FormData) => {
    const response = await api.put(ENDPOINTS.PRODUCTS.BY_ID(id), formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return unwrapResponse<Product>(response);
  },
  remove: async (id: number) => {
    await api.delete(ENDPOINTS.PRODUCTS.BY_ID(id));
  },
};
