import { ENDPOINTS } from '@/constants/api';
import { api, normalizeCollection, unwrapResponse } from '@/services/api';
import type { ContactDetails, Offer } from '@/types';

export const offerService = {
  makeOffer: async (data: { product_id: number; offer_price: number }) => {
    const response = await api.post(ENDPOINTS.OFFERS.BASE, data);
    return unwrapResponse<Offer>(response);
  },
  counterOffer: async (id: number, counter_price: number) => {
    const response = await api.put(ENDPOINTS.OFFERS.COUNTER(id), { counter_price });
    return unwrapResponse<Offer>(response);
  },
  acceptOffer: async (id: number) => {
    const response = await api.put(ENDPOINTS.OFFERS.ACCEPT(id));
    return unwrapResponse<Offer>(response);
  },
  declineOffer: async (id: number) => {
    const response = await api.put(ENDPOINTS.OFFERS.DECLINE(id));
    return unwrapResponse<Offer>(response);
  },
  getOffers: async () => {
    const response = await api.get(ENDPOINTS.OFFERS.BASE);
    return normalizeCollection<Offer>(unwrapResponse(response));
  },
  getContact: async (id: number) => {
    const response = await api.get(ENDPOINTS.OFFERS.CONTACT(id));
    const data = unwrapResponse<{
      phone?: string;
      vendor_phone?: string;
      lat: number;
      lng: number;
      vendor_name?: string;
      product_name?: string;
    }>(response);

    return {
      phone: data.phone ?? data.vendor_phone ?? '',
      lat: Number(data.lat),
      lng: Number(data.lng),
      vendorName: data.vendor_name,
      productName: data.product_name,
    } as ContactDetails;
  },
};
