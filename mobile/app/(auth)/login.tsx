import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { colors } from '@/constants/colors';
import { authService } from '@/services/auth.service';
import { extractErrorMessage } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import type { UserRole } from '@/types';

export default function LoginScreen() {
  const setAuth = useAuthStore((state) => state.setAuth);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('customer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await authService.login({ phone, password, role });
      setAuth(response.user, response.token, response.user.role);
      router.replace(response.user.role === 'vendor' ? '/(vendor)/dashboard' : '/(customer)');
    } catch (loginError) {
      const message = extractErrorMessage(loginError, 'Unable to log you in right now.');
      setError(message);
      Alert.alert('Login failed', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card>
        <View style={styles.header}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to continue shopping or managing products.</Text>
        </View>

        <View style={styles.roleRow}>
          {(['customer', 'vendor'] as UserRole[]).map((currentRole) => (
            <Pressable
              key={currentRole}
              onPress={() => setRole(currentRole)}
              style={[styles.roleChip, role === currentRole && styles.roleChipActive]}>
              <Text style={[styles.roleChipText, role === currentRole && styles.roleChipTextActive]}>
                {currentRole === 'customer' ? 'Customer' : 'Vendor'}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.form}>
          <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+1234567890" />
          <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="Enter password" />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title="Login" onPress={handleLogin} loading={loading} />
        </View>

        <Pressable onPress={() => router.push('/(auth)/register')}>
          <Text style={styles.link}>Need an account? Register</Text>
        </Pressable>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    gap: 6,
    marginBottom: 20,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  roleRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  roleChip: {
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  roleChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  roleChipText: {
    color: colors.text,
    fontWeight: '600',
  },
  roleChipTextActive: {
    color: colors.surface,
  },
  form: {
    gap: 14,
    marginBottom: 20,
  },
  link: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  error: {
    color: colors.danger,
  },
});
