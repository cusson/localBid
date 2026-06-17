import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { router } from 'expo-router';

import { API_URL } from '@/constants/api';
import { useAuthStore } from '@/store/auth.store';
import type { ApiResponse, ResourceCollection } from '@/types';

const AUTH_TOKEN_KEY = 'auth_token';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  const token = useAuthStore.getState().token ?? (await SecureStore.getItemAsync(AUTH_TOKEN_KEY));

  if (token) {
    config.headers.Authorization = 'Bearer ' + token;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      useAuthStore.getState().clearAuth();
      router.replace('/(auth)/login');
    }

    return Promise.reject(error);
  },
);

export const extractErrorMessage = (error: unknown, fallback = 'Something went wrong. Please try again.') => {
  if (axios.isAxiosError(error)) {
    const apiMessage = error.response?.data?.message;

    if (typeof apiMessage === 'string' && apiMessage.trim().length > 0) {
      return apiMessage;
    }

    const errors = error.response?.data?.errors ?? error.response?.data?.data;

    if (errors && typeof errors === 'object') {
      const firstError = Object.values(errors as Record<string, unknown>).flat().find(Boolean);

      if (typeof firstError === 'string') {
        return firstError;
      }
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};

export const unwrapResponse = <T>(response: { data: ApiResponse<T> }) => response.data.data;

export const normalizeCollection = <T>(payload: ResourceCollection<T> | T[] | { products?: ResourceCollection<T> | T[] }) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray((payload as ResourceCollection<T>)?.data)) {
    return (payload as ResourceCollection<T>).data;
  }

  const nestedProducts = (payload as { products?: ResourceCollection<T> | T[] }).products;

  if (Array.isArray(nestedProducts)) {
    return nestedProducts;
  }

  if (nestedProducts && Array.isArray((nestedProducts as ResourceCollection<T>).data)) {
    return (nestedProducts as ResourceCollection<T>).data;
  }

  return [] as T[];
};
