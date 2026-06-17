import { Redirect } from 'expo-router';

import { useAuthStore } from '@/store/auth.store';

export default function IndexScreen() {
  const { isAuthenticated, role } = useAuthStore((state) => ({
    isAuthenticated: state.isAuthenticated,
    role: state.role,
  }));

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  if (role === 'vendor') {
    return <Redirect href="/(vendor)/dashboard" />;
  }

  return <Redirect href="/(customer)" />;
}
