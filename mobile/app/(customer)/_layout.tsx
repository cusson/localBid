import { Redirect, Stack } from 'expo-router';

import { useAuthStore } from '@/store/auth.store';

export default function CustomerLayout() {
  const { isAuthenticated, role } = useAuthStore((state) => ({
    isAuthenticated: state.isAuthenticated,
    role: state.role,
  }));

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  if (role !== 'customer') {
    return <Redirect href="/(vendor)/dashboard" />;
  }

  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Discover' }} />
      <Stack.Screen name="search-results" options={{ title: 'Search results' }} />
      <Stack.Screen name="product-detail" options={{ title: 'Product details' }} />
      <Stack.Screen name="offers" options={{ title: 'My offers' }} />
      <Stack.Screen name="image-search" options={{ title: 'Image search' }} />
      <Stack.Screen name="subscription" options={{ title: 'Subscription' }} />
      <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
    </Stack>
  );
}
