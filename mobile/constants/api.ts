export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';

export const ENDPOINTS = {
  AUTH: {
    REGISTER: '/api/register',
    LOGIN: '/api/login',
    LOGOUT: '/api/logout',
    FCM_TOKEN: '/api/user/fcm-token',
  },
  PRODUCTS: {
    BASE: '/api/products',
    BY_ID: (id: number) => `/api/products/${id}`,
  },
  OFFERS: {
    BASE: '/api/offers',
    BY_ID: (id: number) => `/api/offers/${id}`,
    COUNTER: (id: number) => `/api/offers/${id}/counter`,
    ACCEPT: (id: number) => `/api/offers/${id}/accept`,
    DECLINE: (id: number) => `/api/offers/${id}/decline`,
    CONTACT: (id: number) => `/api/offers/${id}/contact`,
  },
  IMAGE_SEARCH: '/api/image-search',
  SUBSCRIPTION: {
    BASE: '/api/subscribe',
    UNSUBSCRIBE: '/api/unsubscribe',
    STATUS: '/api/subscription/status',
  },
};
