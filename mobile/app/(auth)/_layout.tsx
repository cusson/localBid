import { Redirect, Stack } from 'expo-router';

import { useAuthStore } from '@/store/auth.store';

export default function AuthLayout() {
  const { isAuthenticated, role } = useAuthStore((state) => ({
    isAuthenticated: state.isAuthenticated,
    role: state.role,
  }));

  if (isAuthenticated) {
    return <Redirect href={role === 'vendor' ? '/(vendor)/dashboard' : '/(customer)'} />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
