import { StripeProvider } from '@stripe/stripe-react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { colors } from '@/constants/colors';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useAuthStore } from '@/store/auth.store';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const rehydrate = useAuthStore((state) => state.rehydrate);
  const [ready, setReady] = useState(false);

  usePushNotifications(ready);

  useEffect(() => {
    const prepare = async () => {
      await rehydrate();
      setReady(true);
      await SplashScreen.hideAsync();
    };

    void prepare();
  }, [rehydrate]);

  if (!ready) {
    return <LoadingSpinner fullScreen label="Loading LocalBid..." />;
  }

  return (
    <StripeProvider publishableKey={process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? 'pk_test_placeholder'}>
      <StatusBar style="dark" backgroundColor={colors.background} />
      <Stack screenOptions={{ contentStyle: { backgroundColor: colors.background }, headerBackTitle: 'Back' }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(customer)" options={{ headerShown: false }} />
        <Stack.Screen name="(vendor)" options={{ headerShown: false }} />
        <Stack.Screen name="offer" options={{ headerShown: false }} />
      </Stack>
    </StripeProvider>
  );
}
