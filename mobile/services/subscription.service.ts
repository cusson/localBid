import { ENDPOINTS } from '@/constants/api';
import { api, unwrapResponse } from '@/services/api';
import type { Subscription } from '@/types';

export const subscriptionService = {
  subscribe: async (plan: string, paymentMethod = 'pm_card_visa') => {
    const response = await api.post(ENDPOINTS.SUBSCRIPTION.BASE, {
      plan,
      payment_method: paymentMethod,
    });

    return unwrapResponse(response);
  },
  unsubscribe: async () => {
    await api.post(ENDPOINTS.SUBSCRIPTION.UNSUBSCRIBE);
  },
  getStatus: async () => {
    const response = await api.get(ENDPOINTS.SUBSCRIPTION.STATUS);
    const data = unwrapResponse<{
      active?: boolean;
      subscribed?: boolean;
      status?: string | null;
      plan?: string | null;
      ends_at?: string | null;
    }>(response);

    return {
      active: Boolean(data.active ?? data.subscribed),
      plan: data.plan ?? undefined,
      ends_at: data.ends_at ?? null,
      status: data.status ?? null,
    } as Subscription;
  },
};
