import { create } from 'zustand';

import type { LocationCoords, Product } from '@/types';

interface ProductState {
  products: Product[];
  selectedProduct: Product | null;
  searchQuery: string;
  userLocation: LocationCoords | null;
  isLoading: boolean;
  setProducts: (products: Product[]) => void;
  setSelectedProduct: (product: Product | null) => void;
  setSearchQuery: (query: string) => void;
  setUserLocation: (location: LocationCoords | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useProductStore = create<ProductState>((set) => ({
  products: [],
  selectedProduct: null,
  searchQuery: '',
  userLocation: null,
  isLoading: false,
  setProducts: (products) => set({ products }),
  setSelectedProduct: (selectedProduct) => set({ selectedProduct }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setUserLocation: (userLocation) => set({ userLocation }),
  setLoading: (isLoading) => set({ isLoading }),
}));
