import { CardField, useStripe } from '@stripe/stripe-react-native';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { colors } from '@/constants/colors';
import { subscriptionService } from '@/services/subscription.service';
import { extractErrorMessage } from '@/services/api';
import type { Subscription } from '@/types';

const PLANS = [
  { label: 'Monthly', value: 'price_monthly' },
  { label: 'Annual', value: 'price_annual' },
];

export default function CustomerSubscriptionScreen() {
  const { createPaymentMethod } = useStripe();
  const [status, setStatus] = useState<Subscription | null>(null);
  const [selectedPlan, setSelectedPlan] = useState(PLANS[0].value);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cardComplete, setCardComplete] = useState(false);

  const loadStatus = async () => {
    setLoading(true);

    try {
      setStatus(await subscriptionService.getStatus());
      setError(null);
    } catch (statusError) {
      setError(extractErrorMessage(statusError, 'Unable to load subscription details.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadStatus();
  }, []);

  const handleSubscribe = async () => {
    setSubmitting(true);

    try {
      const paymentMethod = await createPaymentMethod({ paymentMethodType: 'Card' });

      if (paymentMethod.error || !paymentMethod.paymentMethod?.id) {
        throw new Error(paymentMethod.error?.message ?? 'Unable to create payment method.');
      }

      await subscriptionService.subscribe(selectedPlan, paymentMethod.paymentMethod.id);
      await loadStatus();
      Alert.alert('Subscription updated', 'Your subscription is active.');
    } catch (subscribeError) {
      Alert.alert('Subscription failed', extractErrorMessage(subscribeError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    setSubmitting(true);

    try {
      await subscriptionService.unsubscribe();
      await loadStatus();
      Alert.alert('Subscription cancelled', 'Your current plan will end at the end of the billing period.');
    } catch (cancelError) {
      Alert.alert('Unable to cancel subscription', extractErrorMessage(cancelError));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading subscription..." />;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card>
        <Text style={styles.title}>Current plan</Text>
        <Text style={styles.detail}>{status?.active ? `Active: ${status.plan ?? 'Subscribed'}` : 'No active subscription'}</Text>
        {status?.ends_at ? <Text style={styles.detail}>Ends at: {new Date(status.ends_at).toLocaleDateString()}</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </Card>

      <Card>
        <Text style={styles.title}>Choose a plan</Text>
        <View style={styles.planList}>
          {PLANS.map((plan) => (
            <Button
              key={plan.value}
              title={plan.label}
              variant={selectedPlan === plan.value ? 'primary' : 'outline'}
              onPress={() => setSelectedPlan(plan.value)}
            />
          ))}
        </View>
        <Text style={styles.detail}>Enter your card details to start or change your subscription.</Text>
        <CardField
          postalCodeEnabled={false}
          placeholders={{ number: '4242 4242 4242 4242' }}
          style={styles.cardField}
          onCardChange={(details) => setCardComplete(Boolean(details.complete))}
        />
        <Button title="Subscribe" onPress={handleSubscribe} loading={submitting} disabled={!cardComplete} />
        {status?.active ? <Button title="Cancel subscription" variant="danger" onPress={handleCancel} loading={submitting} /> : null}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    padding: 16,
    paddingBottom: 120,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 10,
  },
  detail: {
    color: colors.textSecondary,
    marginBottom: 10,
  },
  planList: {
    gap: 10,
    marginBottom: 14,
  },
  cardField: {
    height: 50,
    marginBottom: 16,
    width: '100%',
  },
  error: {
    color: colors.danger,
  },
});
