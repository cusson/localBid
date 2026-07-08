import { ENDPOINTS } from '@/constants/api';
import { api, unwrapResponse } from '@/services/api';
import type { AuthPayload, UserRole } from '@/types';

export const authService = {
  register: async (data: {
    name: string;
    phone: string;
    password: string;
    password_confirmation: string;
    role: UserRole;
  }) => {
    const response = await api.post(ENDPOINTS.AUTH.REGISTER, data);
    return unwrapResponse<AuthPayload>(response);
  },
  login: async (data: { phone: string; password: string; role: UserRole }) => {
    const response = await api.post(ENDPOINTS.AUTH.LOGIN, data);
    return unwrapResponse<AuthPayload>(response);
  },
  logout: async () => {
    await api.post(ENDPOINTS.AUTH.LOGOUT);
  },
  updateFcmToken: async (fcm_token: string) => {
    await api.patch(ENDPOINTS.AUTH.FCM_TOKEN, { fcm_token });
  },
};
