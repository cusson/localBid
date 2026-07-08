import { Redirect, Stack } from 'expo-router';

import { useAuthStore } from '@/store/auth.store';

export default function VendorLayout() {
  const { isAuthenticated, role } = useAuthStore((state) => ({
    isAuthenticated: state.isAuthenticated,
    role: state.role,
  }));

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  if (role !== 'vendor') {
    return <Redirect href="/(customer)" />;
  }

  return (
    <Stack>
      <Stack.Screen name="dashboard" options={{ title: 'Dashboard' }} />
      <Stack.Screen name="my-products" options={{ title: 'My products' }} />
      <Stack.Screen name="add-product" options={{ title: 'Add product' }} />
      <Stack.Screen name="edit-product" options={{ title: 'Edit product' }} />
      <Stack.Screen name="offers" options={{ title: 'Offers' }} />
      <Stack.Screen name="subscription" options={{ title: 'Subscription' }} />
      <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
    </Stack>
  );
}
