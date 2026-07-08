import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { colors } from '@/constants/colors';
import { authService } from '@/services/auth.service';
import { extractErrorMessage } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import type { UserRole } from '@/types';

export default function RoleSelectScreen() {
  const { pendingRegistration, setPendingRegistration, setAuth } = useAuthStore((state) => ({
    pendingRegistration: state.pendingRegistration,
    setPendingRegistration: state.setPendingRegistration,
    setAuth: state.setAuth,
  }));
  const [selectedRole, setSelectedRole] = useState<UserRole>('customer');
  const [loading, setLoading] = useState(false);

  if (!pendingRegistration) {
    router.replace('/(auth)/register');
    return null;
  }

  const handleRegister = async () => {
    setLoading(true);

    try {
      const response = await authService.register({ ...pendingRegistration, role: selectedRole });
      setPendingRegistration(null);
      setAuth(response.user, response.token, response.user.role);
      router.replace(response.user.role === 'vendor' ? '/(vendor)/dashboard' : '/(customer)');
    } catch (registerError) {
      Alert.alert('Registration failed', extractErrorMessage(registerError, 'Unable to create your account right now.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Choose your role</Text>
        <Text style={styles.subtitle}>This helps us tailor the LocalBid experience for you.</Text>
      </View>

      {([
        { role: 'customer', title: "I'm a Customer", description: 'Search nearby listings, make offers, and use image search.' },
        { role: 'vendor', title: "I'm a Vendor / Business", description: 'Create products, respond to offers, and manage subscriptions.' },
      ] as { role: UserRole; title: string; description: string }[]).map((option) => (
        <Pressable key={option.role} onPress={() => setSelectedRole(option.role)}>
          <Card>
            <View style={[styles.option, selectedRole === option.role && styles.optionActive]}>
              <Text style={styles.optionTitle}>{option.title}</Text>
              <Text style={styles.optionDescription}>{option.description}</Text>
            </View>
          </Card>
        </Pressable>
      ))}

      <Button title="Create account" onPress={handleRegister} loading={loading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    gap: 16,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    gap: 6,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textSecondary,
  },
  option: {
    borderColor: 'transparent',
    borderRadius: 12,
    borderWidth: 2,
    gap: 8,
  },
  optionActive: {
    borderColor: colors.primary,
    padding: 4,
  },
  optionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
  },
  optionDescription: {
    color: colors.textSecondary,
    fontSize: 14,
  },
});
