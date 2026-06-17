import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { colors } from '@/constants/colors';
import { useAuthStore } from '@/store/auth.store';

export default function RegisterScreen() {
  const setPendingRegistration = useAuthStore((state) => state.setPendingRegistration);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');

  const handleContinue = () => {
    if (!name || !phone || !password || !passwordConfirmation) {
      Alert.alert('Missing details', 'Please complete every field before continuing.');
      return;
    }

    if (password !== passwordConfirmation) {
      Alert.alert('Passwords do not match', 'Please confirm your password again.');
      return;
    }

    setPendingRegistration({
      name,
      phone,
      password,
      password_confirmation: passwordConfirmation,
    });

    router.push('/(auth)/role-select');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card>
        <View style={styles.header}>
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>We’ll ask for your role on the next screen.</Text>
        </View>

        <View style={styles.form}>
          <Input label="Name" value={name} onChangeText={setName} placeholder="Jane Doe" />
          <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+1234567890" />
          <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="Create password" />
          <Input
            label="Confirm password"
            value={passwordConfirmation}
            onChangeText={setPasswordConfirmation}
            secureTextEntry
            placeholder="Repeat password"
          />
          <Button title="Continue" onPress={handleContinue} />
        </View>

        <Pressable onPress={() => router.back()}>
          <Text style={styles.link}>Already have an account? Sign in</Text>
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
  },
  form: {
    gap: 14,
  },
  link: {
    color: colors.primary,
    fontWeight: '600',
    marginTop: 18,
    textAlign: 'center',
  },
});
