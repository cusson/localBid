import { create } from 'zustand';

import type { Offer } from '@/types';

interface OfferState {
  offers: Offer[];
  selectedOffer: Offer | null;
  setOffers: (offers: Offer[]) => void;
  setSelectedOffer: (offer: Offer | null) => void;
  updateOffer: (id: number, updates: Partial<Offer>) => void;
}

export const useOfferStore = create<OfferState>((set) => ({
  offers: [],
  selectedOffer: null,
  setOffers: (offers) => set({ offers }),
  setSelectedOffer: (selectedOffer) => set({ selectedOffer }),
  updateOffer: (id, updates) =>
    set((state) => ({
      offers: state.offers.map((offer) => (offer.id === id ? { ...offer, ...updates } : offer)),
      selectedOffer:
        state.selectedOffer?.id === id
          ? { ...state.selectedOffer, ...updates }
          : state.selectedOffer,
    })),
}));
