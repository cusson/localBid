import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect } from 'react';

import { notificationService } from '@/services/notification.service';
import { useAuthStore } from '@/store/auth.store';
import { useNotificationStore } from '@/store/notification.store';
import type { NotificationType } from '@/types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const routeNotification = (type?: string, offerId?: string | number) => {
  if (type === 'offer' && offerId) {
    router.push(`/offer/${offerId}`);
    return;
  }

  if (type === 'search_match') {
    router.push('/(vendor)/notifications');
    return;
  }

  if (type === 'image_search') {
    router.push('/(customer)/image-search');
    return;
  }

  router.push('/(customer)/notifications');
};

export const usePushNotifications = (enabled = true) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const addNotification = useNotificationStore((state) => state.addNotification);

  useEffect(() => {
    if (!enabled || !isAuthenticated) {
      return;
    }

    const register = async () => {
      if (!Device.isDevice) {
        return;
      }

      const permissions = await Notifications.getPermissionsAsync();
      let finalStatus = permissions.status;

      if (finalStatus !== 'granted') {
        const request = await Notifications.requestPermissionsAsync();
        finalStatus = request.status;
      }

      if (finalStatus !== 'granted') {
        return;
      }

      const nativeToken = await Notifications.getDevicePushTokenAsync();
      const fallbackToken = await Notifications.getExpoPushTokenAsync({
        projectId: Constants.expoConfig?.extra?.eas?.projectId,
      }).catch(() => null);
      const token = String(nativeToken.data ?? fallbackToken?.data ?? '');

      if (token) {
        await notificationService.registerToken(token);
      }
    };

    void register();

    const foregroundSubscription = Notifications.addNotificationReceivedListener((event) => {
      const type = (event.request.content.data?.type as NotificationType | undefined) ?? 'system';
      addNotification({
        id: event.request.identifier,
        title: event.request.content.title ?? 'LocalBid update',
        body: event.request.content.body ?? '',
        type,
        data: Object.fromEntries(
          Object.entries(event.request.content.data ?? {}).map(([key, value]) => [key, String(value)]),
        ),
        read: false,
        createdAt: new Date().toISOString(),
      });
    });

    const responseSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data ?? {};
      routeNotification(String(data.type ?? ''), data.offer_id as string | number | undefined);
    });

    return () => {
      foregroundSubscription.remove();
      responseSubscription.remove();
    };
  }, [addNotification, enabled, isAuthenticated]);
};
