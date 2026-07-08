import { authService } from '@/services/auth.service';

export const notificationService = {
  registerToken: async (fcm_token: string) => authService.updateFcmToken(fcm_token),
};
